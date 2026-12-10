'use strict';
/*
 * Adventure zones: small hand-shaped places, each built for a mission.
 *
 * Every zone is a diagonal band of the world (d = x - y runs along the screen, s = x + y into it),
 * like the Clifftop and Deepwood trails.  The king walks on flat ground at z = 0; the walkable
 * area is a chain of circles (zone.paths, world units) and everything dramatic is scenery around
 * it: cliffs and cave walls behind (low s), drops and low things in front (high s).
 *
 *   zone = { id, name, view, bounds, light, wall, paths, start, exit, spots, build(obst), locate(x, y) }
 */
const AdvZones = {};
(function () {
  const h2 = E.h2, Q = E.quad, mul = T.mul, mix = T.mix, U = 32, V = 40, TAU = 6.28318, R2 = Math.SQRT2;
  const NOAO = E.F_NOAO << 24, FWA = E.F_WATER << 24, FE = E.F_EMIS << 24;
  const W2 = (d, s) => [(s + d) / 2, (s - d) / 2];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  AdvZones.W2 = W2;

  /* ---------- shared geometry helpers ---------- */
  // walkable region: polylines of [x, y, r]; returns the nearest circle of the chain for a point
  function locator(paths) {
    const out = [0, 0, 1, 0];
    return function (x, y) {
      let best = 1e9;
      for (const P of paths) for (let i = 0; i < Math.max(1, P.length - 1); i++) {
        const a = P[i], b = P[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
        const u = L > 0 ? clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1) : 0, qx = a[0] + dx * u, qy = a[1] + dy * u, r = a[2] + (b[2] - a[2]) * u, m = Math.hypot(x - qx, y - qy) - r;
        if (m < best) { best = m; out[0] = qx; out[1] = qy; out[2] = r; }
      }
      out[3] = best; return out;
    };
  }
  const toWorld = P => P.map(p => { const w = W2(p[0], p[1]); return [w[0], w[1], p[2]]; });
  // s and radius of a d-monotone (d, s, r) path at d
  function along(P, d) {
    if (d <= P[0][0]) return [P[0][1], P[0][2]];
    for (let i = 1; i < P.length; i++) if (d <= P[i][0]) { const a = P[i - 1], b = P[i], u = (d - a[0]) / (b[0] - a[0]), v = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]; }
    const l = P[P.length - 1]; return [l[1], l[2]];
  }
  function bandBounds(D0, D1, S0, S1, z0, z1) {
    const pts = []; for (const d of [D0, D1]) for (const s of [S0, S1]) for (const z of [z0, z1]) pts.push([(s + d) / 2, (s - d) / 2, z]);
    return Object.assign([(S0 + D0) / 2, (S0 - D1) / 2, (S1 + D1) / 2, (S1 - D0) / 2, z1], { pts, sms: 26 });
  }
  // one big ground quad covering the band
  function groundQuad(D0, D1, S0, S1, z, tex, opt) {
    const x0 = (S0 + D0) / 2 - 1, y0 = (S0 - D1) / 2 - 1, x1 = (S1 + D1) / 2 + 1, y1 = (S1 - D0) / 2 + 1;
    Q([x0, y0, z], [x1 - x0, 0, 0], [0, y1 - y0, 0], (s, t) => tex(s + x0, t + y0), Object.assign({ n: [0, 0, 1] }, opt || {}));
  }
  // land in half-unit columns from far behind the view up to a jagged edge s = edge(d): top at z1, faces down to z0
  function shelf(o) {
    const cols = [];
    for (let x = o.x0; x < o.x1; x += 0.5) {
      const xc = x + 0.25, solve = fn => { let lo = o.sBack - xc, hi = o.sFront - xc; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (xc + m < fn(xc - m)) lo = m; else hi = m; } return lo; };
      const lo = solve(o.edge), yT = o.behind ? Math.max(o.sBack - xc, Math.floor(solve(o.behind) * 4) / 4 - 1.5) : o.sBack - xc;      // no need to build what the next tier back will cover
      const yc = Math.round(lo * 4) / 4; cols.push([x, yc]); if (yc <= yT + 0.1) continue;
      const z1 = typeof o.z1 === 'function' ? o.z1(xc - yc, x) : o.z1, z0 = typeof o.z0 === 'function' ? o.z0(xc - yc, x) : o.z0;
      if (z1 <= z0) continue;
      B.box(x, yT, z0, 0.5, yc - yT, z1 - z0, { side: o.side, ty: (s, t, q) => o.side(s + x, t, q), tx: (s, t, q) => o.side(s + yc, t, q), P: { seed: o.seed || 0 }, top: (s, t) => o.top(x + s, yT + t), noShadow: o.noShadow });
    }
    return cols;
  }
  const fallTex = (s, t) => { const r = h2(Math.floor(s * U), Math.floor(t * V) >> 3); return (r < 0.3 ? 0xd8f4f8 : r < 0.65 ? 0xa8e0ea : 0x7fc8d8) | NOAO; };
  function fall(x0, x1, y, z0, z1, dim) { Q([x0, y, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], dim ? (s, t) => mul(fallTex(s, t) & 0xffffff, dim) | NOAO : fallTex, { n: [0, 1, 0], noShadow: true }); B.falls.push({ x0, x1, y: y + 0.02, z0, z1 }); }
  const canvasTex = c => (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * 34); return mul(c, (X % 16 === 0 ? 0.82 : 0.96) + h2(X >> 2, Y >> 2) * 0.08 - (Y < 3 ? 0.15 : 0)); };
  const tentFront = c => (s, t, q, a, b) => { const Ht = q.vl * V, Y = t * V, top = (1 - Math.abs(2 * a - 1)) * Ht; if (Y > top) return -1; if (Math.abs(2 * a - 1) < 0.5 * (1 - b * 1.25)) return Y < 3 ? 0x3a3038 : 0x221c24; return mul(c, top - Y < 3 ? 0.75 : 0.92 + h2(Math.floor(s * U) >> 2, 2) * 0.08); };
  function tent(x, y, w, d, rise, axis, c) { B.gable(x, y, 0, w, d, rise, axis, { tex: canvasTex(c), gtex: tentFront(c), P: {}, GP: {}, ov: 0.06 }); }
  function campfire(obst, cx, cy, s, light) {
    const F = B.flora;
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; E.blob([cx + Math.cos(a) * 0.36, cy + Math.sin(a) * 0.36, 0.05], 0.1, F.boulderTex(900 + i), { f: E.F_NOAO }); }
    B.box(cx - 0.25, cy - 0.05, 0, 0.5, 0.1, 0.1, { side: F.bark(0x4a3626) }); B.box(cx - 0.05, cy - 0.25, 0.06, 0.1, 0.5, 0.1, { side: F.bark(0x3a2a1e) });
    B.flames.push({ x: cx, y: cy, z: 0.16, s: s || 2.2 }); E.addLight(cx, cy, 0.7, light || 7, [1.0, 0.6, 0.25], 1.6); obst.push({ x: cx, y: cy, r: 0.5, fire: true });
  }
  function torch(x, y, z, r, p) {      // a brand on a short post or wall bracket
    B.box(x - 0.04, y - 0.04, z - 0.5, 0.08, 0.08, 0.5, { side: T.flat(0x4a3626), noShadow: true });
    B.flames.push({ x, y, z, s: 0.9 }); E.addLight(x + 0.25, y + 0.25, z + 0.1, r || 6, [1.0, 0.62, 0.28], p || 1.5);
  }
  function post(x, y, h, r, c, point) { B.cyl(x, y, 0, r, h, 6, B.flora.bark(c), { top: T.flat(mul(c, 1.25)) }); if (point) B.cone(x, y, h, r, r * 2.2, 6, T.flat(mul(c, 1.15)), {}); }
  function rockBlob(x, y, z, r, sd, dark) { const tex = B.flora.boulderTex(sd); E.blob([x, y, z], r, dark ? (a, b, c, d) => mul(tex(a, b + 0.6, c, d), dark) : tex, { f: E.F_NOAO }); }

  // bedded, fractured rock: long runs of colour, broken bedding lines, vertical cracks that shift from bed to bed
  function strata(PAL, bh, extra) {
    return function (s, t, q) {
      const X = Math.floor(s * U) + ((q.P && q.P.seed) | 0) * 37, Y = Math.floor(t * V), yy = Y + T.vn(X * 0.03, 3) * 14 + X * 0.1, band = Math.floor(yy / bh), ly = yy - band * bh;
      let c = PAL[(h2(band, Math.floor(X / 90 + band * 0.37)) * PAL.length) | 0], f = 0.8 + T.fbm(X * 0.02 + band * 3.1, Y * 0.02) * 0.36 + h2(X, Y) * 0.08;
      if (ly < 1.3 && h2(band, X >> 4) < 0.75) f *= 0.6; else if (ly < 2.7 && h2(band, X >> 4) < 0.75) f *= 0.84; else if (ly > bh - 1.7) f *= 1.12;
      const cr = T.vn((X + T.vn(Y * 0.05, band * 0.7) * 5) * 0.16, band * 1.7 + 5); if (cr > 0.87) f *= 0.6; else if (cr > 0.81) f *= 0.86; else if (cr < 0.1) f *= 1.08;
      if (extra) { const e = extra(X, Y, c, q); if (e !== undefined) { if (e < 0 || e > 0xffffff) return e; c = e; } }
      return mul(c, f);
    };
  }

  /* =====================================================================
   *  1. The Greenwood: a trail past an old shrine, over a brook, to a palisaded camp
   * ===================================================================== */
  AdvZones.greenwood = (function () {
    const D0 = -34, D1 = 24, S0 = 40, S1 = 69, ZT = 9.5;
    const TR = [[-31.5, 58.2, 1.9], [-25, 57.2, 1.9], [-16, 55.4, 4.1], [-8.5, 57.2, 1.8], [-4, 57.8, 1.6], [0.5, 57, 1.8], [4.2, 55.9, 1.7]];
    const CAMP = [12.2, 54.6, 5.7], SHR = [-16, 55.4], BRD = -4;
    const trail = toWorld(TR), camp = toWorld([CAMP]), paths = [trail, camp], locate = locator(paths), locT = locator([trail]);
    const [cx, cy] = W2(CAMP[0], CAMP[1]), [hx, hy] = W2(SHR[0], SHR[1]), gate = W2(4.6, 55.8);
    const brookD = s => BRD + Math.sin(s * 0.5) * 0.4, PAL = CAMP[2] + 0.5;
    function ground(x, y) {
      const s = x + y, d = x - y, F = B.flora; if (s < S0 - 8.5) return -1;
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.6, y * 0.6);
      const bd = Math.abs(d - brookD(s));
      if (bd < 0.7) { if (bd < 0.46 + (n - 0.5) * 0.2) return (T.fbm(x * 2, y * 2) > 0.5 ? 0x3f9494 : 0x2f7c86) | FWA; return h2(tx >> 1, ty >> 1) < 0.35 ? 0x8a8478 : mul(0x5e5040, 0.85 + h2(tx, ty) * 0.25); }
      const dc = Math.hypot(x - cx, y - cy);
      if (dc < PAL - 0.1 + n * 0.3) { const c = T.dirt(x, y); if (dc < 1.1) return mul(c, 0.66); if (T.fbm(x * 1.7 + 5, y * 1.7) > 0.68) return h2(tx >> 1, ty) < 0.5 ? 0xc9b070 : 0xb89c58; if (dc > PAL - 1.0 && h2(tx >> 1, ty >> 1) < (dc - PAL + 1.0) * 0.9) return F.floorTex(x, y); return mul(c, 0.9 + (h2(tx >> 2, ty >> 2) < 0.1 ? -0.1 : 0)); }
      const dsh = Math.hypot(x - hx, y - hy); if (dsh < 2.5 + n * 0.5) { if (T.fbm(x * 1.3, y * 1.3) > 0.54) return F.floorTex(x, y); return mul(T.radial(x, y, hx, hy), 0.92); }
      const q = locT(x, y), w = 0.75 + n * 0.35, dt = q[3] + q[2];
      if (dt < w) { const c = T.dirt(x, y); if (Math.abs(dt - 0.34) < 0.06) return mul(c, 0.82); if (dt > w - 0.24 && h2(tx >> 1, ty >> 1) < 0.5) return F.deepFloor(x, y); return mul(c, 0.92); }
      if (dsh < 4.6 && T.fbm(x * 0.9 + 3, y * 0.9) > 0.5) return F.floorTex(x, y);
      return F.deepFloor(x, y);
    }
    function build(obst) {
      const F = B.flora, ob = (x, y, r, extra) => obst.push(Object.assign({ x, y, r }, extra || {}));
      groundQuad(D0, D1, S0 - 8, S1, 0, ground);
      /* trailhead: way-stone and a felled tree */
      { const [x, y] = W2(-31.5, 55.6); B.box(x - 0.2, y - 0.15, 0, 0.4, 0.3, 1.0, { side: F.rockTex, P: { seed: 2 }, top: T.flat(0x6a8a44) }); const p = W2(-27, 60.4); F.log(p[0], p[1], 2.2); F.stump(p[0] - 1.1, p[1] + 0.3); }
      /* the old shrine: a broken ring of pale columns round an altar */
      { const pale = (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V); return mul(0xb4ad9e, (X % 4 === 0 ? 0.8 : 1) * (0.92 + h2(X, Y >> 3) * 0.12)); };
        const hts = [2.9, 2.4, 0.45, 0.3, 0.5, 1.3, 2.7, 3.1];
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 3.5, px = hx + Math.cos(a) * 2.35, py = hy + Math.sin(a) * 2.35, hh = hts[i];
          B.cyl(px, py, 0, 0.34, 0.18, 8, pale, { top: pale }); B.cyl(px, py, 0.18, 0.25, hh, 8, pale, { top: T.flat(0x8f8a80) });
          if (hh > 2.6) B.cyl(px, py, 0.18 + hh, 0.34, 0.16, 8, pale, { top: pale });
          if (hh > 1) B.ivy('y', px, py + 0.25, Math.min(hh, 1.9), 40 + i, 0.2);
          ob(px, py, 0.36); }
        B.box(hx + 1.2, hy + 2.2, 0, 1.0, 0.32, 0.3, { side: pale, top: pale }); B.box(hx - 2.9, hy + 1.2, 0, 0.34, 0.9, 0.3, { side: pale, top: pale });
        B.box(hx - 0.55, hy - 0.55, 0, 1.1, 1.1, 0.22, { side: T.facade, P: { mat: 'stone', seed: 71, tint: 0xa8a294 }, top: (s, t) => mul(T.stoneAt(Math.floor(s * 32), Math.floor(t * 32), 3, 0xa8a294), 1.05) });
        B.box(hx - 0.36, hy - 0.36, 0.22, 0.72, 0.72, 0.62, { side: T.facade, P: { mat: 'stone', seed: 77, tint: 0xb4ad9e, band: 30 }, top: (s, t) => { const X = Math.floor(s * U) - 11, Y = Math.floor(t * U) - 11, d = Math.hypot(X, Y); return Math.abs(d - 8) < 1.1 || (Math.abs(X) < 1.1 && Math.abs(Y) < 6) || (Math.abs(Y) < 1.1 && Math.abs(X) < 6) ? 0x6e695f : 0xa39c8e; } });
        ob(hx, hy, 0.62); for (let i = 0; i < 6; i++) F.fern(hx + Math.cos(i * 1.3 + 4) * 3.2, hy + Math.sin(i * 1.3 + 4) * 3.2, 0.7);
        F.mushroom(hx + 0.75, hy + 0.5, 1.1); F.mushroom(hx + 0.9, hy + 0.3, 0.8); }
      /* brook and a plank bridge */
      { const [bx, by] = W2(BRD + Math.sin(57.75 * 0.5) * 0.4, 57.75);
        B.box(bx - 1.05, by - 1.05, 0, 2.1, 2.1, 0.13, { side: T.wood, P: { c: 0x5a4030 }, top: (s, t) => T.planks(s, t, 0x7a5c40) });
        for (let i = 0; i < 16; i++) { const ss = S0 + 1 + i * 1.8, p = W2(brookD(ss) + (h2(i, 5) - 0.5) * 0.7, ss); if (Math.abs(ss - 57.75) > 2.4) rockBlob(p[0], p[1], 0.02, 0.12 + h2(i, 6) * 0.12, i); }
        for (let i = 0; i < 18; i++) { const ss = S0 + 1 + h2(i, 7) * 27, p = W2(brookD(ss) + (i & 1 ? 1.1 : -1.1), ss); if (Math.abs(ss - 57.75) > 2.6) F.fern(p[0], p[1], 0.5 + h2(i, 8) * 0.4); } }
      /* the camp */
      { const stake = 0x5c4432;
        for (let i = 0; i < 150; i++) {       // palisade: tall at the back and sides, a low bank of stakes toward the camera
          const a = i / 150 * TAU, px = cx + Math.cos(a) * PAL, py = cy + Math.sin(a) * PAL; if (Math.hypot(px - gate[0], py - gate[1]) < 1.75) continue;
          const front = Math.cos(a) + Math.sin(a), hh = front > 0.55 ? 0.34 + h2(i, 3) * 0.14 : front > 0.25 ? 0.6 + (0.55 - front) * 3 : 1.5 + h2(i, 4) * 0.3;
          if (front > 0.55 && i % 2) continue;
          post(px, py, hh, 0.13, mul(stake, 0.9 + h2(i, 5) * 0.25), true);
        }
        for (const sg of [-1, 1]) { const a = Math.atan2(gate[1] - cy, gate[0] - cx) + sg * 0.3, px = cx + Math.cos(a) * PAL, py = cy + Math.sin(a) * PAL; post(px, py, 2.3, 0.17, 0x4a3626, true); ob(px, py, 0.3); torch(px + 0.2, py + 0.2, 1.7, 4.5, 1.1); }
        campfire(obst, cx, cy, 2.4, 8);
        B.box(cx - 0.7, cy + 1.05, 0, 1.4, 0.32, 0.26, { side: F.bark(0x5c4432), top: F.bark(0x6a5038) }); ob(cx, cy + 1.2, 0.5);
        B.box(cx + 1.05, cy - 0.5, 0, 0.32, 1.2, 0.26, { side: F.bark(0x5c4432), top: F.bark(0x6a5038) }); ob(cx + 1.2, cy + 0.1, 0.5);
        tent(cx - 1.4, cy - 4.9, 2.0, 2.2, 1.35, 'y', 0xcdbd94); ob(cx - 0.4, cy - 3.8, 1.25);
        tent(cx - 4.9, cy - 1.7, 2.2, 1.9, 1.25, 'x', 0x7a8aa0); ob(cx - 3.8, cy - 0.75, 1.2);
        tent(cx - 4.0, cy - 4.2, 2.3, 2.3, 1.7, 'y', 0xa8504a); ob(cx - 2.85, cy - 3.05, 1.35);       // the chief's
        tent(cx + 1.5, cy - 4.4, 1.7, 1.9, 1.15, 'y', 0xb8a070); ob(cx + 2.35, cy - 3.45, 1.05);
        B.crate(cx + 3.1, cy - 2.4); B.crate(cx + 3.15, cy - 2.35, 0.45, 0.4); B.barrel(cx + 3.9, cy - 2.0); B.barrel(cx + 3.6, cy - 1.4); B.sack(cx + 2.9, cy - 1.6); B.sack(cx + 4.2, cy - 1.2, 0, 0xb89a6a); ob(cx + 3.5, cy - 2.0, 0.85);
        B.cart(cx - 4.6, cy + 1.4); ob(cx - 3.9, cy + 1.8, 0.95);
        // weapon rack and a spit
        B.box(cx + 0.4, cy - 2.5, 0, 0.08, 0.08, 1.0, { side: T.flat(0x5a4030) }); B.box(cx + 1.3, cy - 2.5, 0, 0.08, 0.08, 1.0, { side: T.flat(0x5a4030) }); B.box(cx + 0.4, cy - 2.48, 0.86, 0.98, 0.05, 0.07, { side: T.flat(0x6a4c36) });
        for (let i = 0; i < 4; i++) { B.box(cx + 0.55 + i * 0.2, cy - 2.42, 0, 0.04, 0.04, 1.15 + (i & 1) * 0.15, { side: T.flat(i & 1 ? 0xa8aeb8 : 0x7a5636), noShadow: true }); }
        // the cage where prisoners are kept
        const kx = cx + 2.6, ky = cy + 2.3; B.box(kx - 0.6, ky - 0.6, 0, 1.2, 1.2, 0.08, { side: T.flat(0x4a3626), top: (s, t) => T.planks(s, t, 0x6a5038) });
        for (const p of [[-0.6, -0.6], [0.52, -0.6], [-0.6, 0.52], [0.52, 0.52]]) B.box(kx + p[0], ky + p[1], 0.08, 0.08, 0.08, 1.2, { side: T.flat(0x4a3626) });
        for (let i = 1; i < 5; i++) { B.box(kx - 0.6 + i * 0.224, ky - 0.6, 0.08, 0.04, 0.04, 1.2, { side: T.flat(0x3a2a1e), noShadow: true }); B.box(kx - 0.6, ky - 0.6 + i * 0.224, 0.08, 0.04, 0.04, 1.2, { side: T.flat(0x3a2a1e), noShadow: true }); }
        B.box(kx - 0.64, ky - 0.64, 1.28, 1.28, 1.28, 0.07, { side: T.flat(0x4a3626), top: T.flat(0x5c4432) }); ob(kx, ky, 0.78);
        for (let i = 0; i < 26; i++) B.flies.push([cx - 5 + h2(i, 41) * 10, cy - 5 + h2(i, 42) * 10, 0.5 + h2(i, 43) * 1.6, i]);
      }
      /* a rock outcrop behind the camp */
      { const [x, y] = W2(17.5, 45.5), ledge = (a, b, w, dd, hh, sd) => B.box(a, b, 0, w, dd, hh, { side: F.rockTex, P: { seed: sd }, top: (s, t) => F.deepFloor(s + a, t + b) });
        ledge(x - 2.6, y - 2.6, 5.2, 2.8, 2.6, 11); ledge(x - 1.7, y - 3.6, 3.4, 1.8, 4.0, 12); ledge(x + 2.6, y - 2.2, 1.5, 1.8, 1.3, 13); ledge(x - 3.8, y - 2.0, 1.2, 1.6, 1.0, 14);
        F.pine(x - 1.5, y - 1.3, 2.6, 0.8); F.pine(x + 0.6, y - 2.9, 4.0, 0.85); F.pine(x + 3.2, y - 1.4, 1.3, 0.7); }
      /* the forest: packed behind the trail, tall-trunked giants only on the near side */
      const KO = [[-16, 4.6], [12.2, 6.6], [BRD, 1.6], [-31, 3]];
      const keep = (x, y) => locate(x, y)[3] < 1.0 || Math.abs((x - y) - brookD(x + y)) < 1.1 || Math.hypot(x - cx, y - cy) < PAL + 0.9 || Math.hypot(x - hx, y - hy) < 4.3;
      const hides = (x, y, hgt) => { for (let k = 1.2; k < hgt; k += 0.6) if (locate(x - k, y - k)[3] < 0.5 || Math.hypot(x - k - cx, y - k - cy) < PAL || Math.hypot(x - k - hx, y - k - hy) < 3.4) return true; return false; };
      const placed = [];
      for (const g of [[-28.5, 63.6, 1.05], [-7.4, 63.4, 1.0]]) { const [x, y] = W2(g[0], g[1]); placed.push([x, y, 1.5]); F.giant(x, y, g[2]); }
      for (let i = 0; i < 2600; i++) {
        const d = D0 + 0.5 + h2(i, 811) * (D1 - D0 - 1), s = S0 - 7 + h2(i, 812) * (S1 - S0 + 5), [x, y] = W2(d, s), r = h2(i, 813);
        if (keep(x, y)) continue;
        const kind = r < 0.2 ? 0 : r < 0.5 ? 1 : r < 0.85 ? 2 : 3, hgt = kind === 0 ? 0 : kind === 1 ? 5.6 : 4.9;
        if (kind && hides(x, y, hgt)) continue; if (!kind && locate(x, y)[3] < 1.6) continue;
        if (!kind && s > along(TR, d)[0] - 3) continue;
        if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + (kind ? 0.95 : 1.5))) continue;
        placed.push([x, y, kind ? 0.95 : 1.5]);
        if (kind === 0) F.giant(x, y, 0.85 + h2(i, 814) * 0.3); else if (kind === 1) F.pine(x, y, 0, 1.0 + h2(i, 814) * 0.5);
        else if (kind === 2) B.tree(x, y, { s: 1.3 + h2(i, 814) * 0.55, pal: [T.LEAF_D, T.LEAF_G, T.LEAF_D, T.LEAF_Y][i & 3], flowers: null, n: 10 }); else F.birch(x, y, 1.0 + h2(i, 814) * 0.3);
      }
      for (let i = 0; i < 520; i++) {
        const d = D0 + 0.6 + h2(i, 831) * (D1 - D0 - 1.2), s = S0 + 0.6 + h2(i, 832) * (S1 - S0 - 1), [x, y] = W2(d, s), r = h2(i, 833);
        if (locate(x, y)[3] < 0.35 || Math.abs(d - brookD(s)) < 0.9 || Math.hypot(x - cx, y - cy) < PAL + 0.4 || Math.hypot(x - hx, y - hy) < 3.0 || placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 0.7)) continue;
        if (r < 0.5) F.fern(x, y, 0.55 + h2(i, 834) * 0.55); else if (r < 0.66) B.bush(x, y, { s: 0.8 + h2(i, 834) * 0.5, pal: T.LEAF_D, fp: 0.1, noBlock: true });
        else if (r < 0.78) F.boulder(x, y, 0.15 + h2(i, 834) * 0.28); else if (r < 0.9) { F.mushroom(x, y, 1.2); F.mushroom(x + 0.16, y + 0.07, 0.8); }
        else if (r < 0.93) { F.glowshroom(x, y, 1.1); F.glowshroom(x + 0.15, y + 0.1, 0.8); } else if (r < 0.97) F.stump(x, y); else B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.2);
      }
      // cover on the trail
      for (const p of [[-21, 56.4, 0.42], [-11, 53.4, 0.5], [-13.5, 58.8, 0.4]]) { const [x, y] = W2(p[0], p[1]); F.boulder(x, y, p[2]); ob(x, y, p[2] * 0.95); }
      for (let i = 0; i < 50; i++) { const d = D0 + 2 + h2(i, 841) * (D1 - D0 - 4), [x, y] = W2(d, along(TR, d)[0] + (h2(i, 842) - 0.5) * 9); B.flies.push([x, y, 0.5 + h2(i, 843) * 1.8, i]); }
    }
    const st = W2(-30.5, 58.1);
    return { id: 'greenwood', name: 'The Greenwood', wall: 'INTO THE TREES', view: { d0: D0, d1: D1, s0: S0, s1: S1, z: ZT }, bounds: bandBounds(D0, D1, S0 - 8, S1, 0, ZT),
      light: { amb: [0.4, 0.47, 0.53], sun: [1.0, 0.88, 0.55] }, paths, locate, build, start: [st[0], st[1], -0.5], exit: [st[0], st[1], 1.5],
      spots: { trail: W2(-24, 57), shrine: [hx, hy], bridge: W2(-4, 57.8), gate: W2(2.5, 56.4), camp: [cx, cy], cage: [cx + 2.6, cy + 2.3], campBack: [cx - 1.5, cy - 2.2], cageDoor: [cx + 1.5, cy + 2.6] } };
  })();

  /* =====================================================================
   *  2. Greywall Pass: a ledge path under the cliffs, a tarn and its waterfall, an old beacon
   * ===================================================================== */
  AdvZones.pass = (function () {
    const D0 = -32, D1 = 25, S0 = 38, S1 = 73, ZT = 9.5, ZB = -6;
    const TR = [[-30, 62.4, 1.7], [-23, 61.4, 1.6], [-15, 59.6, 3.5], [-8, 58.8, 1.5], [-2.4, 57.8, 1.45], [3, 57.2, 1.6], [12, 55.2, 4.9]];
    const TARN = [-2.4, 52.0, 1.55], BEACON = [15.2, 50.2];
    const paths = [toWorld(TR)], locate = locator(paths);
    const [tx0, ty0] = W2(TARN[0], TARN[1]), [bx, by] = W2(BEACON[0], BEACON[1]);
    const front = d => { const p = along(TR, d); return p[0] + (p[1] + 0.55) * R2 + T.vn(d * 0.7, 3) * 0.9 + 0.4 * Math.sin(d * 0.9); };
    const back = d => { const p = along(TR, d); return p[0] - (p[1] + 0.5) * R2 - T.vn(d * 0.5, 7) * 0.9 - 4.6 * Math.exp(-(((d - TARN[0]) / 6.5) ** 2)); };
    const ROCK = T.pal(['#8c8a86', '#7d7c7a', '#9a9892', '#6f6e6e', '#a6a39a', '#84807a']);
    const ALP = T.pal(['#5f7a44', '#6c8748', '#7a9450', '#8a9c58', '#98a462']), SCREE = T.pal(['#8f8a80', '#9c968a', '#7e7a72', '#a8a294']);
    const rock = strata(ROCK, 13, (X, Y, c) => { const m = T.fbm(X * 0.05, Y * 0.05); if (m > 0.66 && h2(X >> 1, Y >> 1) < (m - 0.64) * 4) return mix(c, h2(X, Y) < 0.5 ? 0x9aa05a : 0xb8a86a, 0.6); });         // cold grey beds, lichen instead of moss
    function alp(x, y) {
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.45, y * 0.45), r = h2(tx, ty >> 1);
      const st = T.fbm(x * 1.1 + 13, y * 1.1); if (st > 0.6 && h2(tx >> 1, ty >> 1) < (st - 0.56) * 2.6) return SCREE[(r * 4) | 0];
      if (h2(tx >> 1, (ty >> 1) + 77) < 0.005) return (tx & 1) === (ty & 1) ? 0xf4ecd6 : 0xb99be4;
      return ALP[clamp((n * 4.8 + (h2(tx >> 1, ty >> 2) - 0.5) * 1.6) | 0, 0, 4)];
    }
    function snow(x, y) {
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.7, y * 0.7);
      if (n < 0.36 && h2(tx >> 1, ty >> 1) < (0.4 - n) * 5) return ROCK[(h2(tx >> 2, ty >> 2) * 6) | 0];
      return n > 0.6 ? 0xf6f8fc : h2(tx >> 1, ty >> 2) < 0.2 ? 0xd4dcea : 0xe8eef6;
    }
    function ground(x, y) {
      const s = x + y, d = x - y, tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.6, y * 0.6);
      const dtn = Math.hypot(x - tx0, y - ty0) - TARN[2] + (n - 0.5) * 0.3;
      if (dtn < 0) { const w = T.fbm(x * 1.6, y * 1.6); return (dtn > -0.2 ? 0x8fc4cc : dtn > -0.6 ? (w > 0.55 ? 0x4a9aa6 : 0x3f8c9c) : (w > 0.55 ? 0x2f7488 : 0x286a80)) | FWA; }
      const bd = Math.abs(d - TARN[0] - Math.sin(s * 0.8) * 0.2);
      if (bd < 0.6 && s > TARN[1]) { if (bd < 0.36 + (n - 0.5) * 0.16) return (T.fbm(x * 2, y * 2) > 0.5 ? 0x5aa8b4 : 0x3f8c9c) | FWA; return SCREE[(h2(tx >> 1, ty >> 1) * 4) | 0]; }
      if (dtn < 0.35) return SCREE[(h2(tx >> 1, ty >> 1) * 4) | 0];
      const q = locate(x, y), dt = q[3] + q[2], w = 0.8 + n * 0.4;
      if (q[2] < 2.4 || dt < 1.3) { if (dt < w) { const c = mul(T.dirt(x, y), 0.9); if (h2(tx >> 1, ty >> 1) < 0.1) return SCREE[(h2(tx, ty) * 4) | 0]; return Math.abs(dt - 0.36) < 0.06 ? mul(c, 0.84) : c; } }
      if (q[3] < 0 && q[2] >= 2.4) { const k = T.fbm(x * 1.2 + 4, y * 1.2); if (k > 0.62) return SCREE[(h2(tx >> 1, ty >> 1) * 4) | 0]; if (k < 0.36) return mul(T.dirt(x, y), 0.88); }
      const fe = front(d) - s; if (fe < 0.5 + n * 0.5 && h2(tx >> 1, ty >> 1) > fe * 0.9) return mul(ROCK[(h2(tx >> 2, ty >> 2) * 6) | 0], 0.92 + h2(tx, ty) * 0.14);
      return alp(x, y);
    }
    function valley(x, y) {          // far below: a river through dark pines, mist against the cliff foot
      const s = x + y, d = x - y, tx = Math.floor(x * U), ty = Math.floor(y * U), fe = s - front(d), n = T.fbm(x * 0.5, y * 0.5);
      const rv = Math.abs(fe - 9 - Math.sin(d * 0.22) * 1.6 - Math.sin(d * 0.6) * 0.5);
      if (rv < 0.9 + n * 0.5) return (rv < 0.25 ? 0x8fc8d4 : T.fbm(x * 2, y * 2) > 0.5 ? 0x4a9ab0 : 0x3a86a0) | (h2(tx >> 1, ty >> 1) < 0.2 ? FWA : 0);
      if (rv < 1.3 + n * 0.5) return SCREE[(h2(tx >> 1, ty >> 1) * 4) | 0];
      const c = [0x2a4a34, 0x31563a, 0x3a6240, 0x466e46][clamp((n * 4 + h2(tx >> 1, ty >> 2) * 1.2) | 0, 0, 3)];
      return fe < 1.6 && h2(tx >> 2, ty >> 1) < (1.6 - fe) * 0.5 ? 0xaab8c4 : c;
    }
    function build(obst) {
      const F = B.flora, ob = (x, y, r, extra) => obst.push(Object.assign({ x, y, r }, extra || {}));
      const X0 = Math.floor((S0 - 10 + D0) / 2) - 1, X1 = Math.ceil((S1 + D1) / 2) + 1;
      groundQuad(D0, D1, S0, S1 + 8, ZB, valley, { noShadow: true });
      const cols = shelf({ x0: X0, x1: X1, sBack: S0 - 12, sFront: S1, edge: front, behind: back, z1: 0, z0: ZB, side: rock, top: ground, seed: 1 });
      const TIERS = [[0, 0, 1.9, alp, 3, 0], [2.0, 1.4, 3.8, alp, 5, 1.6], [5.2, 3.2, 5.9, snow, 7, 2.2], [9.0, 5, 7.9, snow, 9, 2.6], [13.5, 7, 9.6, snow, 11, 3]];
      const tEdge = (k, d) => back(d) - k[0] - (k[5] ? T.vn(d * 0.33 + k[4], 5) * k[5] : 0), tZ = (k, x) => k[2] + Math.round((T.vn(Math.floor((Math.floor(x * 2) / 2) / 1.5) * 0.7 + k[4], 9) - 0.5) * 3) * 0.4;
      TIERS.forEach((k, i) => shelf({ x0: X0, x1: X1, sBack: S0 - 12, sFront: S1, edge: d => tEdge(k, d), behind: TIERS[i + 1] ? d => tEdge(TIERS[i + 1], d) : null, z0: k[1], z1: (d, x) => tZ(k, x), side: rock, top: k[3], seed: k[4] }));
      const onTier = (x, y) => { for (let i = TIERS.length - 1; i >= 0; i--) if (x + y < tEdge(TIERS[i], x - y) - 0.45) return [i, tZ(TIERS[i], x)]; return null; };
      /* the tarn's waterfall: two leaps down a buttress behind the pool */
      { const fy = ty0 - TARN[2] - 0.1;
        B.box(tx0 - 1.5, fy - 2.4, 0, 3.0, 2.4, 3.5, { side: rock, P: { seed: 21 }, top: (s, t) => alp(s + tx0, t + fy) });
        B.box(tx0 - 1.1, fy - 4.0, 0, 2.3, 2.0, 6.0, { side: rock, P: { seed: 23 }, top: (s, t) => snow(s + tx0, t + fy) });
        fall(tx0 - 0.5, tx0 + 0.5, fy + 0.02, 0, 3.5); Q([tx0 - 0.5, fy - 2.0, 3.515], [1.0, 0, 0], [0, 2.0, 0], (s, t) => T.water(s + 3, t), { n: [0, 0, 1], noShadow: true });
        fall(tx0 - 0.42, tx0 + 0.42, fy - 1.98, 3.5, 6.0); Q([tx0 - 0.42, fy - 4.0, 6.015], [0.84, 0, 0], [0, 2.0, 0], (s, t) => T.water(s + 9, t), { n: [0, 0, 1], noShadow: true });
        rockBlob(tx0 - 1.3, ty0 + 1.2, 0.1, 0.34, 5); rockBlob(tx0 + 1.5, ty0 + 0.6, 0.08, 0.26, 6); rockBlob(tx0 + 0.9, ty0 + 1.5, 0.05, 0.18, 7); }
      /* the outflow: under a slab bridge and off the edge to the valley */
      { const sb = along(TR, TARN[0])[0], [x, y] = W2(TARN[0] + Math.sin(sb * 0.8) * 0.2, sb);
        B.box(x - 0.95, y - 0.95, 0, 1.9, 1.9, 0.14, { side: T.flat(0x7e7a72), top: (s, t) => mul(T.stoneAt(Math.floor(s * 32), Math.floor(t * 32), 3, 0x9c968a), 1.05) });
        const sf = front(TARN[0]), [fx, fyy] = W2(TARN[0], sf), ci = cols.find(c => Math.abs(c[0] + 0.25 - fx) < 0.26) || [fx, fyy];
        B.box(ci[0] - 0.3, ci[1] - 0.3, ZB, 1.1, 0.62, -ZB - 0.02, { side: rock, P: { seed: 31 }, top: T.flat(0x3f8c9c) });
        fall(ci[0] - 0.12, ci[0] + 0.62, ci[1] + 0.34, ZB, -0.05);
        for (let i = 0; i < 7; i++) rockBlob(fx + 1.6 + (h2(i, 3) - 0.5) * 2.6, fyy + 1.6 + (h2(i, 4) - 0.5) * 2.6, ZB + 0.1, 0.25 + h2(i, 5) * 0.3, i + 40); }
      /* pines far below, and a few clinging to the terraces */
      for (let i = 0; i < 120; i++) { const d = D0 + h2(i, 51) * (D1 - D0), s = front(d) + 2.2 + h2(i, 52) * 12, [x, y] = W2(d, s); if (Math.abs(s - front(d) - 9 - Math.sin(d * 0.22) * 1.6) < 2.3) continue; F.pine(x, y, ZB, 0.75 + h2(i, 53) * 0.5); }
      for (let i = 0; i < 420; i++) { const d = D0 + 1 + h2(i, 61) * (D1 - D0 - 2), s = back(d) - 0.6 - h2(i, 62) * 19, [x, y] = W2(d, s), t = onTier(x, y), r = h2(i, 64); if (!t || Math.hypot(x - tx0, y - (ty0 - 3)) < 2.6) continue;
        const up = onTier(x - 0.6, y - 0.6), dn = onTier(x + 0.6, y + 0.6); if (!up || !dn || up[1] !== t[1] || dn[1] !== t[1]) continue;      // keep off the lips
        if (t[0] < 2) { if (r < 0.3) F.pine(x, y, t[1], 0.6 + h2(i, 65) * 0.4); else if (r < 0.6) B.bush(x, y, { z: t[1], s: 0.7 + h2(i, 65) * 0.4, n: 3, pal: T.LEAF_D, flowers: null, noBlock: true }); else if (r < 0.8) rockBlob(x, y, t[1] + 0.08, 0.16 + h2(i, 65) * 0.3, i); }
        else if (r < 0.55) { const rr = 0.22 + h2(i, 65) * 0.5; rockBlob(x, y, t[1] + rr * 0.3, rr, i, 0.95); E.blob([x - 0.06, y - 0.06, t[1] + rr * 0.72], rr * 0.74, (dx, dy, ix, iy) => h2(ix >> 1, iy >> 1) < 0.14 ? 0xd4dcea : 0xf4f6fa, { f: E.F_NOAO }); }
        else if (r < 0.66 && t[0] === 2) F.pine(x, y, t[1], 0.5 + h2(i, 65) * 0.3); }
      /* the trailhead */
      { const [x, y] = W2(-29.6, 60.2); B.box(x - 0.05, y - 0.05, 0, 0.1, 0.1, 1.6, { side: T.wood, P: { c: 0x6a4a34 } }); B.box(x - 0.1, y - 0.03, 1.2, 0.75, 0.06, 0.22, { side: T.flat(0x9a7a50), noShadow: true }); const p = W2(-26.5, 60.0); F.cairn && F.cairn(p[0], p[1]); }
      /* a rope rail along the narrow ledges */
      { let prev = null; for (let d = -27; d < 6.5; d += 1.5) { const p = along(TR, d); if (p[1] > 2.2) { prev = null; continue; } const [x, y] = W2(d, p[0] + (p[1] + 0.12) * R2);
          B.box(x - 0.05, y - 0.05, 0, 0.1, 0.1, 0.7, { side: T.flat(0x5c4432) }); if (prev) { const n = 6; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, sag = 0.56 - 0.12 * Math.sin(u * Math.PI); E.blob([prev[0] + (x - prev[0]) * u, prev[1] + (y - prev[1]) * u, sag], 0.035, () => 0xc9b48a, { f: E.F_NOAO, noShadow: true }); } } prev = [x, y]; } }
      /* first shelf: a drystone sheepfold the wolves have taken */
      { const [x, y] = W2(-15, 57.2); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (a > 0.3 && a < 1.3) continue; const px = x + Math.cos(a) * 1.5, py = y + Math.sin(a) * 1.5, hh = 0.3 + h2(i, 7) * 0.22; B.box(px - 0.22, py - 0.22, 0, 0.44, 0.44, hh, { side: rock, P: { seed: i }, top: T.flat(ROCK[i % 6]) }); ob(px, py, 0.3); }
        rockBlob(x + 0.2, y + 0.1, 0.04, 0.1, 3, 1.5); for (let i = 0; i < 5; i++) B.box(x - 0.4 + i * 0.16, y + 0.3 + (i & 1) * 0.1, 0, 0.26, 0.04, 0.04, { side: T.flat(0xe8e0cc), noShadow: true });
        const p = W2(-18.6, 61.4); F.boulder(p[0], p[1], 0.5); ob(p[0], p[1], 0.48); const p2 = W2(-11.5, 61.6); F.boulder(p2[0], p2[1], 0.4); ob(p2[0], p2[1], 0.38); F.windTree && F.windTree(...W2(-19.5, 56.6), 0, 1.0); }
      /* the plateau: the old beacon tower, a fallen wall, a shepherd's cairn */
      { const st = { mat: 'stone', seed: 61, tint: 0x9a968e };
        B.cyl(bx, by, 0, 1.25, 2.7, 14, T.facade, { P: st, top: T.flat(0x4a4640), inner: 0.78 });
        for (let i = 0; i < 9; i++) { const a = 1.2 + i * 0.5, hh = 0.3 + h2(i, 9) * 1.3; B.box(bx + Math.cos(a) * 1.07 - 0.22, by + Math.sin(a) * 1.07 - 0.22, 2.7, 0.44, 0.44, hh, { side: T.facade, P: st }); }
        B.cyl(bx, by, 2.7, 0.42, 0.9, 8, T.flat(0x3a3a44), { top: T.flat(0x2a2428) }); B.cyl(bx, by, 3.6, 0.56, 0.14, 8, T.flat(0x4a4a56), { top: T.flat(0x2a2428), inner: 0.6 });
        B.ivy('y', bx - 0.2, by + 1.22, 1.8, 71, 0.5); ob(bx, by, 1.38);
        const steps = (s, t) => mul(T.stoneAt(Math.floor(s * 32), Math.floor(t * 32), 5, 0x9a968e), 1.0); for (let i = 0; i < 3; i++) B.box(bx + 0.5 - i * 0.05, by + 1.2 + i * 0.3, 0, 0.9, 0.32, 0.36 - i * 0.12, { side: T.facade, P: st, top: steps });
        const [wx, wy] = W2(8.5, 50.6); for (let i = 0; i < 7; i++) { const hh = [1.5, 1.2, 0.5, 0.9, 0.35, 0.3, 0.6][i]; B.box(wx + i * 0.62, wy - 0.25, 0, 0.6, 0.5, hh, { side: T.facade, P: { mat: 'stone', seed: 80 + i, tint: 0x9a968e }, top: T.flat(0x8a867e) }); if (hh > 0.4) ob(wx + i * 0.62 + 0.3, wy, 0.36); }
        for (const p of [[8.2, 58.6, 0.5], [16.5, 57.6, 0.44], [12.4, 60.6, 0.36]]) { const [x, y] = W2(p[0], p[1]); F.boulder(x, y, p[2]); ob(x, y, p[2] * 0.95); }
        const c = W2(19.2, 56.5); F.cairn && F.cairn(c[0], c[1]); F.windTree && F.windTree(...W2(19.8, 52.6), 0, 1.15); }
      /* alpine scrub wherever nobody walks */
      const HEATH = T.pal(['#9a6ab8', '#b88ad0', '#7a4a9a', '#c9a0dc']);
      for (let i = 0; i < 260; i++) {
        const d = D0 + 1 + h2(i, 601) * (D1 - D0 - 2), s = back(d) + 0.4 + h2(i, 602) * (front(d) - back(d) - 0.9), [x, y] = W2(d, s), r = h2(i, 603), m = locate(x, y)[3];
        if (m < 0.3 || Math.hypot(x - tx0, y - ty0) < TARN[2] + 0.5 || (Math.abs(d - TARN[0]) < 0.9 && s > TARN[1]) || Math.hypot(x - bx, y - by) < 1.8) continue;
        if (r < 0.4) B.bush(x, y, { s: 0.55 + h2(i, 604) * 0.4, n: 3, pal: T.LEAF_D, flowers: HEATH, fp: 0.3, noBlock: true }); else if (r < 0.7) rockBlob(x, y, 0.06, 0.12 + h2(i, 604) * 0.22, i);
        else if (r < 0.9) B.bush(x, y, { s: 0.5 + h2(i, 604) * 0.3, n: 3, pal: ALP, flowers: null, noBlock: true }); else B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 5, i, 1.1);
      }
    }
    const st = W2(-29, 62.3);
    return { id: 'pass', name: 'Greywall Pass', wall: 'INTO THE ROCK', view: { d0: D0, d1: D1, s0: S0, s1: S1, z: ZT, zmin: ZB }, bounds: bandBounds(D0, D1, S0 - 12, S1 + 8, ZB, ZT),
      light: { L: [-0.62, 0.5, 0.62], amb: [0.5, 0.56, 0.7], sun: [0.95, 0.84, 0.66], fill: [0.12, 0.13, 0.16], bg: [26, 30, 44] }, paths, locate, build, start: [st[0], st[1], -0.6], exit: [st[0], st[1], 1.5],
      spots: { trail: W2(-23, 61.4), fold: W2(-15, 59.8), ledge: W2(-8, 58.8), bridge: W2(-2.4, 57.8), plateau: W2(12, 55.4), beacon: [bx + 0.9, by + 1.9], beaconTop: [bx, by, 3.7], far: W2(17, 55) } };
  })();

  /* =====================================================================
   *  3. The Old Workings: an old silver mine, cut open like a doll's house.  Rock stands behind, the near side is open.
   * ===================================================================== */
  AdvZones.mine = (function () {
    const D0 = -31, D1 = 25, S0 = 42, S1 = 68, ZT = 7.6, ZB = -1.5;
    const TR = [[-28.5, 60.2, 1.7], [-22, 59.4, 1.8], [-14, 57.8, 3.9], [-7, 58.6, 1.5], [-2.2, 58.9, 1.45], [3, 58, 1.6], [12, 55.8, 5.0]];
    const STR = -2.2, HALL = [12, 55.8], GAL = [-14, 57.8];
    const paths = [toWorld(TR)], locate = locator(paths);
    const [gx, gy] = W2(GAL[0], GAL[1]), [hx, hy] = W2(HALL[0], HALL[1]);
    const front = d => { const p = along(TR, d); return p[0] + (p[1] + 0.6) * R2 + T.vn(d * 0.8, 3) * 0.8; };
    const back = d => { const p = along(TR, d); return p[0] - (p[1] + 0.45) * R2 - T.vn(d * 0.6, 7) * 0.7; };
    const CAVE = T.pal(['#6e6a72', '#625e68', '#7a757c', '#56525e', '#847e80', '#686270']), FLOORC = T.pal(['#5a5660', '#625e66', '#6c6870', '#77727a', '#827c82']);
    const rock = strata(CAVE, 12, (X, Y, c) => {
      const v = T.fbm(X * 0.025 + 9, Y * 0.08 + X * 0.02); if (Math.abs(v - 0.5) < 0.006 && T.fbm(X * 0.01, Y * 0.01 + 4) > 0.5) return h2(X, Y) < 0.25 ? (0xe8f0ff | FE) : 0xa8b0c0;     // a seam of silver
      if (Y < 14 && h2(X >> 1, Y >> 1) < 0.5 - Y * 0.035) return mix(c, 0x3a4640, 0.5); });
    function floor(x, y) {
      const s = x + y, d = x - y, tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.7, y * 0.7), r = h2(tx, ty >> 1);
      const bd = Math.abs(d - STR - Math.sin(s * 0.7) * 0.25);
      if (bd < 0.62) { if (bd < 0.4 + (n - 0.5) * 0.16) return (T.fbm(x * 2, y * 2) > 0.5 ? 0x3a8a96 : 0x2a6a7c) | FWA; return mul(0x4a464e, 0.85 + h2(tx, ty) * 0.25); }
      if (d < -24.5) { const k = (-24.5 - d) / 3 + (n - 0.5) * 0.8; if (k > 0.5 || h2(tx >> 1, ty >> 1) < k) return B.flora.floorTex(x, y); }     // daylight end: turf creeping in
      const dg = Math.hypot(x - gx, y - gy), dh = Math.hypot(x - hx, y - hy);
      if (dh < 4.3) { const X = Math.floor(x * 16), Y = Math.floor(y * 16), fx = ((X % 18) + 18) % 18, fy = ((Y % 18) + 18) % 18; if (T.fbm(x * 1.5, y * 1.5) < 0.6) { if (fx === 0 || fy === 0) return 0x4a4650; return mul(0x8a8580, 0.86 + h2(Math.floor(X / 18), Math.floor(Y / 18)) * 0.2 + (h2(tx, ty) < 0.08 ? -0.1 : 0)); } }
      const q = locate(x, y), dt = q[3] + q[2];
      if (d > -22 && d < -7 && dt < 0.62) { const u = Math.abs(dt - 0.3); if (u < 0.045) return (tx + ty) & 3 ? 0x8a8e98 : 0x5a5e68; if ((Math.floor((x - y) * 3.2) & 1) === 0 && dt < 0.5 && Math.abs(((x - y) * 3.2) % 1) < 0.3) return 0x5c4432; }
      if (dt < 0.8 + n * 0.3) return mul(FLOORC[clamp((n * 5 + r) | 0, 0, 4)], 1.08);
      if (dg < 3.5 && T.fbm(x * 1.6 + 7, y * 1.6) > 0.64) return h2(tx >> 1, ty) < 0.5 ? 0xb8a468 : 0xa89458;        // straw
      if (h2(tx >> 1, ty >> 1) < 0.03) return 0x8a8690;
      const pd = T.fbm(x * 1.1 + 31, y * 1.1); if (pd > 0.7) return (pd > 0.74 ? 0x2f5a68 : 0x3a6a74) | FWA;
      return FLOORC[clamp((n * 4.4 + (r - 0.5) * 1.4) | 0, 0, 4)];
    }
    function spike(x, y, h, r, sd) { B.cone(x, y, 0, r, h, 7, (s, t, q) => mul(CAVE[(h2(Math.floor(s * 9) + sd, Math.floor(t * 12)) * 6) | 0], 0.9 + t / h * 0.35), {}); rockBlob(x + r * 0.6, y + r * 0.4, 0.02, r * 0.5, sd, 0.8); }
    function timber(x, y, w, h, axis) {      // pit prop frame: two posts and a cap
      const c = 0x5c4432, bk = B.flora.bark(c);
      if (axis === 'x') { B.box(x, y, 0, 0.16, 0.16, h, { side: bk }); B.box(x + w - 0.16, y, 0, 0.16, 0.16, h, { side: bk }); B.box(x - 0.12, y - 0.02, h, w + 0.24, 0.2, 0.18, { side: bk, top: T.flat(0x6a5038) }); }
      else { B.box(x, y, 0, 0.16, 0.16, h, { side: bk }); B.box(x, y + w - 0.16, 0, 0.16, 0.16, h, { side: bk }); B.box(x - 0.02, y - 0.12, h, 0.2, w + 0.24, 0.18, { side: bk, top: T.flat(0x6a5038) }); }
    }
    function build(obst) {
      const F = B.flora, ob = (x, y, r, extra) => obst.push(Object.assign({ x, y, r }, extra || {}));
      const X0 = Math.floor((S0 - 10 + D0) / 2) - 1, X1 = Math.ceil((S1 + D1) / 2) + 1;
      shelf({ x0: X0, x1: X1, sBack: S0 - 12, sFront: S1, edge: front, behind: back, z1: 0, z0: ZB, side: (s, t, q) => mul(rock(s, t + 3, q), 0.62), top: floor, seed: 1 });
      const wall = (off, zlo, zhi, seed, wob, dmin, nx) => shelf({ x0: X0, x1: X1, sBack: S0 - 12, sFront: S1, behind: nx ? d => back(d) - nx[0] - T.vn(d * 0.4 + nx[1], 5) * nx[2] : null, edge: d => d < dmin ? S0 - 30 : back(d) - off - (wob ? T.vn(d * 0.4 + seed, 5) * wob : 0), z0: zlo,
        z1: (d, x) => zhi + Math.round((T.vn(Math.floor(x / 1.5) * 0.9 + seed, 9) - 0.5) * 4) * 0.35 - Math.max(0, (dmin + 3.5 - d)) * 0.75, side: rock, top: (x, y) => mul(FLOORC[(h2(Math.floor(x * 8), Math.floor(y * 8)) * 5) | 0], 0.55), seed });
      wall(0, 0, 3.4, 3, 0, -27.5, [1.6, 5, 1.2]); wall(1.6, 2.6, 5.2, 5, 1.2, -26.5, [4.2, 7, 1.8]); wall(4.2, 4.4, 7.2, 7, 1.8, -25.5);
      /* the mouth: daylight, turf and a fern or two */
      { const [x, y] = W2(-29.5, 58.5); E.addLight(x, y, 2.2, 10, [0.78, 0.88, 1.0], 1.15); E.addLight(x + 2.6, y + 0.6, 1.0, 6, [0.78, 0.88, 1.0], 0.9);
        for (let i = 0; i < 9; i++) { const p = W2(-30.5 + h2(i, 3) * 4.5, 54.5 + h2(i, 4) * 9); if (locate(p[0], p[1])[3] > 0.3) F.fern(p[0], p[1], 0.6 + h2(i, 5) * 0.4); }
        const p = W2(-29.2, 55.4); B.tree(p[0], p[1], { s: 1.2, pal: T.LEAF_G, flowers: null, n: 9 }); const q = W2(-26.2, 56.2); timber(q[0] - 0.4, q[1] - 0.6, 2.6, 2.3, 'y'); }
      /* the gallery: tubs on a rail, pit props, the smugglers' fire and stores */
      { const [tx, ty] = W2(-14.5, 52.6);          // a worked heading in the back wall
        const mouth = (s, t, q) => { const ex = (s - q.ul * 0.5) / 0.85, ey = (t - 0.05) / 1.7; if (ex * ex + ey * ey < 1) return t < 0.1 ? 0x221c24 : ex * ex + ey * ey > 0.82 ? 0x1c1820 : 0x0c0a10; return rock(s, t, q); };
        B.box(tx - 1.5, ty - 2.2, 0, 3.0, 2.2, 3.3, { side: rock, ty: mouth, P: { seed: 41 }, top: T.flat(0x3a3640) }); timber(tx - 1.05, ty + 0.02, 2.1, 1.85, 'x');
        const tub = (x, y) => { B.box(x - 0.42, y - 0.3, 0.16, 0.84, 0.6, 0.46, { side: T.wood, P: { c: 0x5a4636 }, top: T.flat(0x3a3640) }); for (let i = 0; i < 5; i++) rockBlob(x - 0.25 + h2(i, 2) * 0.5, y - 0.12 + h2(i, 3) * 0.25, 0.62, 0.13, i + 60, 0.9); B.box(x - 0.34, y + 0.3, 0, 0.16, 0.04, 0.2, { side: T.flat(0x2a2428), noShadow: true }); B.box(x + 0.18, y + 0.3, 0, 0.16, 0.04, 0.2, { side: T.flat(0x2a2428), noShadow: true }); ob(x, y, 0.5); };
        const t1 = W2(-17.5, 57.4); tub(t1[0], t1[1]); const t2 = W2(-10.2, 59.5); tub(t2[0], t2[1]);
        campfire(obst, gx + 0.6, gy - 0.9, 2.0, 7.5);
        B.crate(gx - 2.2, gy - 2.5); B.crate(gx - 1.65, gy - 2.55, 0, 0.44); B.crate(gx - 2.1, gy - 2.45, 0.45, 0.4); B.barrel(gx - 2.9, gy - 1.9); B.barrel(gx - 1.0, gy - 2.8); B.sack(gx - 2.9, gy - 1.2); ob(gx - 2.1, gy - 2.2, 1.05);
        B.box(gx + 1.5, gy - 2.6, 0, 1.3, 0.6, 0.12, { side: T.flat(0x6a5a44), top: T.flat(0x9a8a64) }); B.box(gx - 0.6, gy + 0.7, 0, 1.2, 0.3, 0.26, { side: F.bark(0x5c4432), top: F.bark(0x6a5038) }); ob(gx, gy + 0.85, 0.45);
        const pk = W2(-9.2, 54.6); B.box(pk[0], pk[1], 0, 0.05, 0.05, 0.9, { side: T.flat(0x7a5636), noShadow: true }); B.box(pk[0] - 0.2, pk[1], 0.85, 0.45, 0.05, 0.07, { side: T.flat(0x8a8e98), noShadow: true }); }
      /* the stream: out of the wall, across the floor, over the lip into the dark */
      { const sb = back(STR), [x, y] = W2(STR, sb - 0.2); B.box(x - 0.9, y - 1.6, 0, 1.8, 1.7, 2.6, { side: rock, P: { seed: 51 }, top: T.flat(0x3a3640) }); fall(x - 0.36, x + 0.36, y + 0.12, 0, 2.2, 0.5);
        const ps = along(TR, STR)[0], [px, py] = W2(STR + Math.sin(ps * 0.7) * 0.25, ps); B.box(px - 0.85, py - 0.85, 0, 1.7, 1.7, 0.12, { side: T.wood, P: { c: 0x4a3828 }, top: (s, t) => T.planks(s, t, 0x6a5038) });
        const sf = front(STR), [fx, fy] = W2(STR, sf); B.box(fx - 0.45, fy - 0.5, ZB, 0.9, 0.6, -ZB - 0.02, { side: (s, t, q) => mul(rock(s, t, q), 0.62), P: { seed: 53 }, top: T.flat(0x2a6a7c) }); fall(fx - 0.3, fx + 0.3, fy + 0.12, ZB, -0.05, 0.5);
        E.addLight(x, y + 1.2, 0.6, 4.5, [0.35, 0.8, 0.9], 0.9); }
      /* the barrow hall: carved pillars round a dais, the old king's tomb */
      { const pale = (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V); return mul(0x9a968e, (X % 5 === 0 ? 0.78 : 1) * (0.9 + h2(X, Y >> 3) * 0.14) * (Y % 24 < 2 ? 0.7 : 1)); };
        const hts = [3.4, 3.4, 3.0, 3.4, 3.4, 1.1, 0.5];
        for (let i = 0; i < 7; i++) { const a = 3.0 + i * 0.56, R = 4.35, px = hx + Math.cos(a) * R, py = hy + Math.sin(a) * R * 0.92, hh = hts[i]; if (locate(px, py)[3] < -0.5 && i < 5) continue;
          B.box(px - 0.4, py - 0.4, 0, 0.8, 0.8, 0.22, { side: pale, top: pale }); B.cyl(px, py, 0.22, 0.3, hh, 10, pale, { top: T.flat(0x7a7670) }); if (hh > 2.5) B.box(px - 0.42, py - 0.42, 0.22 + hh, 0.84, 0.84, 0.2, { side: pale, top: pale }); ob(px, py, 0.42); }
        const dx = hx - 2.0, dy = hy - 2.6;
        B.box(dx - 1.3, dy - 1.0, 0, 2.6, 2.0, 0.2, { side: pale, top: (s, t) => mul(T.stoneAt(Math.floor(s * 32), Math.floor(t * 32), 3, 0x8a8680), 1.05) });
        B.box(dx - 0.8, dy - 0.42, 0.2, 1.6, 0.84, 0.56, { side: T.facade, P: { mat: 'stone', seed: 91, tint: 0x9a968e, band: 26 }, top: (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * U), e = Math.min(X, Y, 50 - X, 26 - Y); if (e < 2) return 0x6e6a64; if (Math.abs(Y - 13) < 2 && X > 8 && X < 44) return 0x77736c; if (Math.abs(X - 14) < 2 && Math.abs(Y - 13) < 7) return 0x77736c; return 0xa29c92; } });
        ob(dx, dy, 1.0);
        for (const sg of [-1, 1]) { const px = dx + sg * 1.5, py = dy + 0.55; B.cyl(px, py, 0, 0.16, 0.8, 6, T.flat(0x3a3a44), {}); B.cyl(px, py, 0.8, 0.26, 0.12, 8, T.flat(0x4a4a56), { top: T.flat(0x2a2428) }); B.flames.push({ x: px, y: py, z: 0.95, s: 1.3 }); E.addLight(px + 0.2, py + 0.3, 1.2, 6.5, [1.0, 0.62, 0.28], 1.5); ob(px, py, 0.26); }
        for (const p of [[2.6, 0.8], [3.1, -1.2], [-0.4, 3.2]]) { B.box(hx + p[0], hy + p[1], 0, 0.5, 0.36, 0.3, { side: pale, top: pale }); }
        for (const p of [[18.5, 58.8], [6.6, 60.4]]) { const [x, y] = W2(p[0], p[1]); spike(x, y, 1.0, 0.36, 3); ob(x, y, 0.4); } }
      /* torches along the back wall, glowing fungi in the damp, stalagmites off the path */
      for (const d of [-22.5, -18.2, -10.2, -6, 1.5, 6.5, 16.8, 21.6]) { const [x, y] = W2(d, back(d) + 0.3); torch(x, y, 1.95, 7, 1.6); }
      for (let i = 0; i < 60; i++) { const d = -23 + h2(i, 71) * 46, s = back(d) + 0.3 + h2(i, 72) * (front(d) - back(d) - 0.6), [x, y] = W2(d, s), m = locate(x, y)[3], r = h2(i, 73);
        if (m < 0.25 || Math.abs(d - STR) < 1.0) continue;
        if (r < 0.4) { const nearF = s > along(TR, d)[0]; spike(x, y, nearF ? 0.35 + h2(i, 74) * 0.5 : 0.8 + h2(i, 74) * 1.5, nearF ? 0.16 + h2(i, 75) * 0.1 : 0.24 + h2(i, 75) * 0.16, i); }
        else if (r < 0.62) { F.glowshroom(x, y, 1.2); F.glowshroom(x + 0.16, y + 0.08, 0.9); F.glowshroom(x - 0.08, y + 0.17, 1.0); if (i % 3 === 0) E.addLight(x, y, 0.4, 3.0, [0.3, 0.85, 0.8], 0.9); }
        else rockBlob(x, y, 0.05, 0.12 + h2(i, 74) * 0.2, i, 0.85); }
    }
    const st = W2(-27.4, 60.1);
    return { id: 'mine', name: 'The Old Workings', wall: 'INTO THE ROCK', dark: true, view: { d0: D0, d1: D1, s0: S0, s1: S1, z: ZT, zmin: ZB }, bounds: bandBounds(D0, D1, S0 - 12, S1, ZB, ZT),
      light: { amb: [0.27, 0.29, 0.38], sun: [0, 0, 0], fill: [0.1, 0.1, 0.12], lamp: 0.58, bg: [9, 8, 13] }, paths, locate, build, start: [st[0], st[1], -0.6], exit: [st[0], st[1], 1.5],
      spots: { mouth: W2(-22, 59.4), gallery: [gx, gy], passage: W2(-7, 58.6), bridge: W2(-2.2, 58.9), hall: [hx, hy], tomb: [hx - 2.0, hy - 2.6], hallBack: [hx - 0.2, hy - 1.2] } };
  })();

  /* =====================================================================
   *  4. The drill ground of Harrow Keep
   * ===================================================================== */
  AdvZones.yard = (function () {
    const D0 = -14, D1 = 14, S0 = 40, S1 = 69, ZT = 8;
    const [cx, cy] = W2(0, 56), R = 6.4, paths = [[[cx, cy, R]]], locate = locator(paths), WX = cx - 7.7, WY = cy - 7.7;
    const SAND = T.pal(['#c9b382', '#d2bd8c', '#bfa878', '#dcc898', '#b89e6e']);
    function ground(x, y) {
      const tx = Math.floor(x * U), ty = Math.floor(y * U), d = Math.hypot(x - cx, y - cy), n = T.fbm(x * 0.7, y * 0.7);
      if (x < WX || y < WY) return -1;
      if (d < R + 0.25) { if (d > R - 0.05) return (Math.floor(Math.atan2(y - cy, x - cx) * 14) & 1) ? 0x6a5a48 : 0x7a6a54;
        const rake = Math.sin((x + y * 0.3) * 9 + T.vn(x * 0.7, y * 0.7) * 3); let c = SAND[clamp((n * 4 + h2(tx, ty >> 1) * 1.3) | 0, 0, 4)]; if (rake > 0.92) c = mul(c, 0.9); if (h2(tx >> 1, ty >> 1) < 0.012) c = 0x9a8a64; return c; }
      if (d < R + 0.9 && h2(tx >> 1, ty >> 1) < (R + 0.9 - d) * 0.9) return SAND[4];
      return T.cobble(x, y);
    }
    function build(obst) {
      const F = B.flora, ob = (x, y, r) => obst.push({ x, y, r }), st = { mat: 'stone', seed: 5, tint: 0x9e988c }, L = 17.5, HH = 4.2;
      groundQuad(D0, D1, S0 - 4, S1, 0, ground);
      // the curtain wall round two sides, with a wall-walk and merlons, and the corner tower
      B.box(WX - 1.2, WY - 1.2, 0, L + 1.2, 1.2, HH, { side: T.facade, P: st, Py: Object.assign({ feats: [{ k: 'door', x: 0.62, w: 22, h: 50, trim: 0xa8a294 }] }, st), top: T.cobble });
      B.box(WX - 1.2, WY, 0, 1.2, L, HH, { side: T.facade, P: Object.assign({}, st, { seed: 9 }), top: T.cobble });
      for (let i = 0; i < 20; i++) { if (i % 2) continue; B.box(WX + 0.4 + i * 0.86, WY - 0.3, HH, 0.86, 0.3, 0.55, { side: T.facade, P: st }); B.box(WX - 0.3, WY + 0.4 + i * 0.86, HH, 0.3, 0.86, 0.55, { side: T.facade, P: st }); }
      B.cyl(WX - 0.4, WY - 0.4, 0, 1.7, HH + 1.5, 16, T.facade, { P: Object.assign({}, st, { seed: 13 }), top: T.cobble });
      for (let i = 0; i < 12; i++) { if (i % 2) continue; const a = i / 12 * TAU; B.box(WX - 0.4 + Math.cos(a) * 1.5 - 0.2, WY - 0.4 + Math.sin(a) * 1.5 - 0.2, HH + 1.5, 0.4, 0.4, 0.5, { side: T.facade, P: st }); }
      // banners of Harrowmark: blue with a gold bar
      const banner = (c, c2) => (s, t, q) => { const X = Math.floor(s * U), Y = Math.floor(t * V), Ht = Math.round(q.vl * V), Wt = Math.round(q.ul * U); if (Y < 6 && Math.abs(X - Wt / 2) > Y * Wt / 12) return -1; if (Y > Ht - 3) return 0x5a4030; return mul(Math.abs(Y - Ht * 0.6) < 4 ? c2 : c, 0.92 + h2(X >> 2, Y >> 2) * 0.1 - (X % 9 === 0 ? 0.08 : 0)); };
      for (const u of [3.2, 8.2, 13.2]) { Q([WX + u, WY + 0.03, 1.5], [0.9, 0, 0], [0, 0, 2.1], banner(0x3a4f9a, 0xe8c84a), { n: [0, 1, 0], cut: true, noShadow: true }); Q([WX + 0.03, WY + u + 0.9, 1.5], [0, -0.9, 0], [0, 0, 2.1], banner(0x3a4f9a, 0xe8c84a), { n: [1, 0, 0], cut: true, noShadow: true }); }
      for (const u of [5.7, 10.7]) { B.lantern && B.lantern('y', WX + u, WY, 2.4); E.addLight(WX + u, WY + 0.6, 2.2, 4, [1, 0.72, 0.36], 0.8); }
      // weapon racks along the back wall
      const rack = (x, y, axis, seed) => { const w = 1.7, dx = axis === 'x' ? 1 : 0, dy = 1 - dx;
        B.box(x, y, 0, 0.09, 0.09, 1.25, { side: T.flat(0x5a4030) }); B.box(x + dx * w, y + dy * w, 0, 0.09, 0.09, 1.25, { side: T.flat(0x5a4030) });
        B.box(x, y, 1.05, dx * w + 0.09, dy * w + 0.09, 0.08, { side: T.flat(0x6a4c36), top: T.flat(0x7a5a40) }); B.box(x, y, 0.3, dx * w + 0.09, dy * w + 0.09, 0.07, { side: T.flat(0x6a4c36), top: T.flat(0x7a5a40) });
        for (let i = 0; i < 6; i++) { const k = 0.2 + i * 0.26, hh = 1.3 + h2(i, seed) * 0.5, kind = (i + seed) % 3, px = x + dx * k + dy * 0.12, py = y + dy * k + dx * 0.12;
          B.box(px, py, 0.05, 0.045, 0.045, hh, { side: T.flat(kind === 0 ? 0xb8bec8 : 0x7a5636), noShadow: true });
          if (kind === 1) B.box(px - 0.05, py - 0.05, hh - 0.1, 0.15, 0.15, 0.22, { side: T.flat(0x8a8e98), noShadow: true }); else if (kind === 2) E.blob([px + 0.02, py + 0.02, hh + 0.08], 0.09, () => 0x55555e, { f: E.F_NOAO }); else B.box(px - 0.06, py, 0.36, 0.17, 0.045, 0.05, { side: T.flat(0xe8c84a), noShadow: true }); } };
      rack(WX + 1.6, WY + 0.25, 'x', 1); rack(WX + 4.1, WY + 0.25, 'x', 2); rack(WX + 0.25, WY + 2.2, 'y', 3); rack(WX + 0.25, WY + 4.7, 'y', 4);
      // shields on the wall
      const shield = (c, c2) => (s, t, q, a, b) => { const X = (a - 0.5) * 2, Y = b; if (Y > 0.45 ? Math.abs(X) > 0.95 : Math.abs(X) > 0.95 * Math.sqrt(Math.max(0, Y / 0.45)) * 1.0 + 0.02) return -1; const e = Y > 0.9 || Math.abs(X) > 0.8; return e ? 0xe8c84a : Math.abs(X) < 0.16 || Math.abs(Y - 0.6) < 0.08 ? c2 : c; };
      [[6.7, 0x3a4f9a, 0xf4efe0], [7.5, 0xa8322e, 0xe8c84a], [11.8, 0x2e6a4a, 0xf4efe0]].forEach((p, i) => Q([WX + p[0], WY + 0.04, 1.2], [0.56, 0, 0], [0, 0, 0.7], shield(p[1], p[2]), { n: [0, 1, 0], cut: true, noShadow: true }));
      // the quintain: a post with a pivoting arm, shield one end, sandbag the other
      { const x = cx - 4.9, y = cy + 2.6; B.cyl(x, y, 0, 0.14, 2.1, 7, F.bark(0x5c4432), { top: T.flat(0x6a5038) }); B.box(x - 1.0, y - 0.05, 2.0, 2.0, 0.1, 0.1, { side: T.flat(0x6a4c36), top: T.flat(0x7a5a40) });
        Q([x + 0.7, y + 0.07, 1.35], [0.5, 0, 0], [0, 0, 0.66], shield(0xa8322e, 0xf4efe0), { n: [0, 1, 0], cut: true }); B.box(x - 0.95, y - 0.02, 1.4, 0.03, 0.03, 0.6, { side: T.flat(0xc9b48a), noShadow: true }); B.sack(x - 0.94, y, 1.05); ob(x, y, 0.3); }
      // archery butts in a row on the right
      for (let i = 0; i < 3; i++) { const x = cx + 4.6 - i * 1.5, y = cy - 5.6 + i * 0.5; const butt = (s, t, q, a, b) => { const d = Math.hypot(a - 0.5, b - 0.5) * 2; if (d > 1) return -1; return d > 0.94 ? 0x8a6a3c : d > 0.72 ? 0xf4efe0 : d > 0.5 ? 0x2a2a34 : d > 0.3 ? 0x4a8ac8 : d > 0.12 ? 0xd8414f : 0xe8c84a; };
        B.cyl(x, y, 0, 0.5, 0.22, 10, (s, t) => ((Math.floor(s * 32) + Math.floor(t * 40)) & 3) === 0 ? 0xb89a54 : 0xd2b66c, { top: T.flat(0xc9aa60) });
        Q([x - 0.52, y + 0.12, 0.22], [1.04, 0, 0], [0, -0.3, 1.0], butt, { cut: true }); B.box(x - 0.05, y - 0.42, 0, 0.1, 0.1, 1.1, { side: T.flat(0x5a4030) }); if (Math.hypot(x - cx, y - cy) < R + 0.4) ob(x, y, 0.5); }
      // hay, a trough, barrels and a bench for the unlucky
      const hay = (x, y, z) => B.box(x, y, z || 0, 1.0, 0.6, 0.5, { side: (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V); return Y === 8 || Y === 9 ? 0x8a6a3c : mul(0xd2b45c, 0.86 + h2(X, Y >> 1) * 0.22); }, top: (s, t) => mul(0xdcc070, 0.88 + h2(Math.floor(s * U), Math.floor(t * U) >> 1) * 0.2) });
      hay(WX + 7.4, WY + 0.5); hay(WX + 8.5, WY + 0.5); hay(WX + 7.9, WY + 0.5, 0.5); hay(WX + 0.5, WY + 8.6); B.barrel(WX + 10.4, WY + 0.7); B.barrel(WX + 11.0, WY + 0.9); B.crate(WX + 0.5, WY + 10.2);
      B.box(WX + 0.5, WY + 12.0, 0, 0.6, 1.5, 0.42, { side: T.wood, P: { c: 0x6a4a34 }, top: (s, t) => (s > 0.08 && s < 0.52 && t > 0.08 && t < 1.42 ? T.water(s, t) : 0x7a5a40) });
      B.bench(cx + 5.6, cy + 4.6, 'y'); B.bench(cx + 3.4, cy + 6.6, 'x');
      const p = [cx + 6.9, cy - 0.5]; B.lamp && B.lamp(p[0], p[1], 2.2);
      for (let i = 0; i < 12; i++) { const a = h2(i, 5) * TAU, rr = R + 1.2 + h2(i, 6) * 2.5, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; if (x < WX + 1.5 || y < WY + 1.5 || x + y < cx + cy + 3) continue; if (i % 3 === 0) B.barrel(x, y); else if (i % 3 === 1) B.sack(x, y); else rockBlob(x, y, 0.03, 0.1, i); }
    }
    return { id: 'yard', name: 'The Drill Ground, Harrow Keep', wall: 'INTO THE FENCE', view: { d0: D0, d1: D1, s0: S0, s1: S1, z: ZT }, bounds: bandBounds(D0, D1, S0 - 4, S1, 0, ZT),
      light: { amb: [0.46, 0.5, 0.6], sun: [0.96, 0.84, 0.58], lamp: 0.2 }, paths, locate, build, start: [cx + 1.2, cy + 2.6, -2.3], exit: [cx, cy, 0.1],
      spots: { centre: [cx, cy], bryn: [cx - 3.9, cy - 4.4], R } };
  })();
})();
