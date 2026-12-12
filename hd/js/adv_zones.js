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
  // a log lying down: a round tube between two points (B.taper only makes upright ones: its rings are level).  o.cap(u, v): the sawn or broken end
  function hlog(x0, y0, z0, r0, x1, y1, z1, r1, n, tex, o) { o = o || {}; const ax = x1 - x0, ay = y1 - y0, L = Math.hypot(ax, ay) || 1e-6, sx = -ay / L, sy = ax / L, st = TAU / n, len = Math.hypot(ax, ay, z1 - z0), seg = 2 * r0 * Math.sin(Math.PI / n);
    const pt = (cx, cy, cz, r, a) => [cx + Math.cos(a) * sx * r, cy + Math.cos(a) * sy * r, cz + Math.sin(a) * r], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    for (let i = 0; i < n; i++) { const a = i * st, b = a + st, am = a + st / 2, nn = [Math.cos(am) * sx, Math.cos(am) * sy, Math.sin(am)], vis = nn[0] + nn[1] + nn[2] > -0.05; if (!vis && o.noShadow) continue;
      const b0 = pt(x0, y0, z0, r0, a), b1 = pt(x0, y0, z0, r0, b), t0 = pt(x1, y1, z1, r1, a), t1 = pt(x1, y1, z1, r1, b), op = { P: o.P, n: vis ? nn : undefined, tri: true, shadowOnly: !vis, noShadow: o.noShadow };
      Q(b0, sub(b1, b0), sub(t0, b0), (s, t, q, u, v) => tex((i + u) * seg, v * len, q, u, v), op); Q(t1, sub(t0, t1), sub(b1, t1), (s, t, q, u, v) => tex((i + 1 - u) * seg, (1 - v) * len, q, u, v), Object.assign({}, op)); }
    if (o.cap) for (const [cx, cy, cz, r, sg] of [[x1, y1, z1, r1, 1], [x0, y0, z0, r0, -1]]) { if ((ax + ay) * sg < 0.05 * L) continue; Q([cx - sx * r, cy - sy * r, cz - r], [sx * 2 * r, sy * 2 * r, 0], [0, 0, 2 * r], (s, t, q, u, v) => Math.hypot(u - 0.5, v - 0.5) > 0.5 ? -1 : o.cap(u, v), { n: [ax / L * sg, ay / L * sg, 0], cut: true, noShadow: true }); } }
  const heart = (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5); return r > 0.44 ? 0x4a3a2c : mul(0xb08e62, 0.8 + (Math.floor(r * 14) & 1) * 0.16); };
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
    /* The surround (see place() below for the idea): the wood is baked far past the old frame.  The picture is cut off low at the back,
     * through the crowns of a forest that goes on, and runs a long way forward into big timber.  window.ADV_DIORAMA = 1 gives the old frame. */
    const WIDE = !window.ADV_DIORAMA, VD0 = WIDE ? -38 : D0, VD1 = WIDE ? 25 : D1, VS0 = WIDE ? 26 : S0, VS1 = WIDE ? 91 : S1, VZ = WIDE ? 3.5 : ZT, GB = WIDE ? VS0 - 2.5 * VZ - 4 : S0 - 8;
    const TR = [[-31.5, 58.2, 1.9], [-25, 57.2, 1.9], [-16, 55.4, 4.1], [-8.5, 57.2, 1.8], [-4, 57.8, 1.6], [0.5, 57, 1.8], [4.2, 55.9, 1.7]];
    const CAMP = [12.2, 54.6, 5.7], SHR = [-16, 55.4], BRD = -4;
    const trail = toWorld(TR), camp = toWorld([CAMP]), paths = [trail, camp], locate = locator(paths), locT = locator([WIDE ? toWorld([[-50, 61.2, 1.9], [-42, 59.6, 1.9], [-36.5, 58.6, 1.9]].concat(TR)) : trail]);      // the track comes in from out of sight
    const POND = W2(BRD - 0.2, 74.5), depth = (d, s) => Math.max(0, (D0 + 1 - d) / 5, (d - D1 + 1) / 5, (34 - s) / 8, (s - along(TR, d)[0] - 4) / 9);      // how far into the surround
    const [cx, cy] = W2(CAMP[0], CAMP[1]), [hx, hy] = W2(SHR[0], SHR[1]), gate = W2(4.6, 55.8);
    const brookD = s => BRD + Math.sin(s * 0.5) * 0.4, PAL = CAMP[2] + 0.5;
    function ground(x, y) {
      const s = x + y, d = x - y, F = B.flora; if (s < GB - 0.5) return -1;
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.6, y * 0.6);
      if (WIDE) { const pd = Math.hypot(x - POND[0], y - POND[1]) - 2.1 + (n - 0.5) * 0.9; if (pd < 0) { const w = T.fbm(x * 1.6, y * 1.6); return (pd > -0.22 ? 0x4a9a98 : w > 0.55 ? 0x2f7f86 : 0x286e7a) | FWA; } if (pd < 0.3) return h2(tx >> 1, ty >> 1) < 0.3 ? 0x8a8478 : mul(0x5e5040, 0.85 + h2(tx, ty) * 0.25); }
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
      groundQuad(VD0, VD1, GB, VS1, 0, WIDE ? (x, y) => { const c = ground(x, y); if (c <= 0 || c > 0xffffff) return c; const e = depth(x - y, x + y); if (e <= 0) return c;      // under the trees: shade, with pools of light let through
        const dap = T.fbm(x * 0.55 + 3, y * 0.55), k = Math.min(1, e * 1.5); return mul(c, 1 - k * (dap > 0.57 ? 0.06 : dap > 0.48 ? 0.3 : 0.46)); } : ground);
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
      const CRAG = W2(-9, 34.5), keep = (x, y) => (WIDE && x > CRAG[0] - 8.4 && x < CRAG[0] + 8.4 && y > CRAG[1] - 7 && y < CRAG[1] + 4.5) || locate(x, y)[3] < 1.0 || Math.abs((x - y) - brookD(x + y)) < 1.1 || Math.hypot(x - cx, y - cy) < PAL + 0.9 || Math.hypot(x - hx, y - hy) < 4.3;
      const hides = (x, y, hgt) => { for (let k = 1.2; k < hgt; k += 0.6) if (locate(x - k, y - k)[3] < 0.5 || Math.hypot(x - k - cx, y - k - cy) < PAL || Math.hypot(x - k - hx, y - k - hy) < 3.4) return true; return false; };
      const placed = [];
      for (const g of [[-33.2, 66.5, 0.95]]) { const [x, y] = W2(g[0], g[1]); placed.push([x, y, 1.5]); F.giant(x, y, g[2]); }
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
      if (WIDE) wood(placed, keep);
      // cover on the trail
      for (const p of [[-21, 56.4, 0.42], [-11, 53.4, 0.5], [-13.5, 58.8, 0.4]]) { const [x, y] = W2(p[0], p[1]); F.boulder(x, y, p[2]); ob(x, y, p[2] * 0.95); }
      for (let i = 0; i < 50; i++) { const d = D0 + 2 + h2(i, 841) * (D1 - D0 - 4), [x, y] = W2(d, along(TR, d)[0] + (h2(i, 842) - 0.5) * 9); B.flies.push([x, y, 0.5 + h2(i, 843) * 1.8, i]); }
    }
    /* the wood beyond the frame: nothing here is walked on, and nothing may stand in front of the trail, the shrine or the camp */
    function wood(placed, keep) {
      const F = B.flora, pals = [T.LEAF_D, T.LEAF_G, T.LEAF_D, T.LEAF_Y, T.LEAF_G, T.LEAF_D], moss = T.leaves(T.LEAF_G, null, 0), near = (x, y, r) => placed.some(p => Math.hypot(p[0] - x, p[1] - y) < r);
      const GLADE = [[POND[0], POND[1], 2.2], W2(-21, 71.5).concat(2.4), W2(13.5, 73).concat(2.6)];      // openings the light comes down into
      const shows = (x, y) => { if (locate(x, y)[3] < 0.7 || Math.hypot(x - cx, y - cy) < PAL + 0.4 || Math.hypot(x - hx, y - hy) < 3.5) return true; const d = x - y, s = x + y;
        if (s > 59 && s < 78 && Math.abs(d - brookD(s)) < 0.8) return true;      // the brook is seen running away down the wood
        for (const g of GLADE) if (Math.hypot(x - g[0], y - g[1]) < g[2]) return true;
        if (d < D0 + 3) { const q = locT(x, y); if (q[3] + q[2] < 1.3) return true; } return false; };
      const over = (x, y, h, w) => { for (let k = 0.7; k < h; k += 0.45) { const px = x - k * 1.25, py = y - k * 1.25; for (let u = -1; u <= 1; u += 0.5) if (shows(px + w * u, py - w * u)) return true; } return false; };
      const trunk = (x, y, len, r, ax) => { const w = ax === 'x' ? len : r * 2, dd = ax === 'x' ? r * 2 : len, bk = F.bark(0x4a372b);      // a fallen giant, mossed over
        B.box(x, y, 0, w, dd, r * 1.7, { side: bk, top: (s, t) => T.fbm((s + x) * 2.2, (t + y) * 2.2) > 0.5 ? mul(0x5a8a3a, 0.85 + h2(Math.floor(s * U), Math.floor(t * U)) * 0.3) : bk(s, t), tx: (s, t, q, a, b) => { const c = F.rings(s, t, q, a, b); return c < 0 ? 0x4a372b : c; }, ty: ax === 'y' ? (s, t, q, a, b) => { const c = F.rings(s, t, q, a, b); return c < 0 ? 0x4a372b : c; } : undefined });
        for (let i = 0; i < len * 3; i++) { const u = h2(i, 61) * len; E.blob([x + (ax === 'x' ? u : r * (0.4 + h2(i, 62) * 1.2)), y + (ax === 'x' ? r * (0.4 + h2(i, 62) * 1.2) : u), r * 1.7], 0.14 + h2(i, 63) * 0.14, moss, { seed: i }); }
        for (let i = 0; i < 4; i++) { const u = 0.3 + h2(i, 64) * (len - 0.6); if (ax === 'x') F.mushroom(x + u, y + r * 2 + 0.1, 1.2); else F.mushroom(x + r * 2 + 0.1, y + u, 1.2); } };
      const drum = (x, y, hh, r) => { const pale = (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V); return mul(0xb4ad9e, (X % 4 === 0 ? 0.8 : 1) * (0.92 + h2(X, Y >> 3) * 0.12)); }; B.cyl(x, y, 0, r || 0.25, hh, 8, pale, { top: T.flat(0x8f8a80) }); };
      /* set pieces first, so that the trees grow round them */
      { const [x, y] = W2(-21, 71.5); trunk(x - 2.4, y - 0.45, 4.8, 0.45, 'x'); E.blob([x - 2.6, y, 0.7], 0.95, F.boulderTex(77), { f: E.F_NOAO }); for (let i = 0; i < 6; i++) F.fern(x - 2 + i * 0.8, y + 0.8 + h2(i, 3) * 0.5, 0.8); placed.push([x, y, 0], [x - 2, y, 0], [x + 2, y, 0]); F.stump(x + 3.4, y + 0.6); }
      { const [x, y] = POND;       // where the brook widens: a still pool, reeds, stepping stones
        for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.7, rr = 2.2 + h2(i, 5) * 0.5; reeds(x + Math.cos(a) * rr - 0.4, y + Math.sin(a) * rr, 0.8 + h2(i, 6) * 0.5, 0.8 + h2(i, 7) * 0.5, i + 3); }
        for (let i = 0; i < 5; i++) rockBlob(x - 1.4 + i * 0.7, y + 1.3 - i * 0.62, 0.02, 0.2 + h2(i, 8) * 0.08, i + 20); for (let i = 0; i < 7; i++) rockBlob(x + Math.cos(i * 0.9) * 2.5, y + Math.sin(i * 0.9) * 2.5, 0.05, 0.2 + h2(i, 9) * 0.25, i + 30);
        for (let k = -3; k <= 3; k++) placed.push([x + k * 0.6, y - k * 0.6, 0], [x + 1.2 + k * 0.5, y + 1.2 - k * 0.5, 0], [x - 1.2 + k * 0.5, y - 1.2 - k * 0.5, 0]); }
      { const [x, y] = W2(13.5, 73);        // a woodcutters' clearing: stumps, a stack of cordwood, light coming in
        for (const p of [[0, 0], [1.3, -0.9], [-1.2, 0.8], [0.4, 1.6], [2.2, 0.6], [-0.6, -1.5]]) { F.stump(x + p[0], y + p[1]); placed.push([x + p[0], y + p[1], 0]); }
        for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) B.box(x - 3.2 + j * 0.15, y - 1.6 + i * 0.36 + j * 0.18, j * 0.33, 1.5, 0.34, 0.33, { side: F.bark(i & 1 ? 0x5c4432 : 0x6a5038), top: F.bark(0x6a5038), tx: (s, t, q, a, b) => { const c = F.rings(s, t, q, a, b); return c < 0 ? 0x5c4432 : c; } });
        B.box(x - 0.03, y - 0.03, 0.32, 0.06, 0.06, 0.55, { side: T.flat(0x7a5636), noShadow: true }); B.box(x - 0.12, y - 0.03, 0.8, 0.26, 0.06, 0.12, { side: T.flat(0x9aa0aa), noShadow: true }); placed.push([x - 2.4, y - 1, 0], [x - 2.4, y, 0]); }
      { const [x, y] = W2(-36.6, 55.6);      // the shrine's outliers by the old road: a standing column and two fallen
        drum(x, y, 2.3, 0.26); B.ivy('y', x, y + 0.26, 1.7, 55, 0.2); drum(x + 0.9, y + 1.9, 0.5); drum(x - 1.4, y + 0.6, 0.35);
        const pale = (s, t) => mul(0xb4ad9e, 0.9 + h2(Math.floor(s * U) >> 2, Math.floor(t * V) >> 2) * 0.14); B.box(x + 1.5, y - 0.3, 0, 1.5, 0.5, 0.46, { side: pale, top: pale }); B.box(x - 0.6, y + 2.6, 0, 0.5, 1.3, 0.44, { side: pale, top: pale }); placed.push([x, y, 0], [x + 2, y, 0]); }
      { const [x, y] = W2(-9, 34.5), ledge = (a, b, w, dd, z0, hh, sd, top) => B.box(a, b, z0, w, dd, hh, { side: F.rockTex, P: { seed: sd }, top: (s, t) => (top || F.deepFloor)(s + a, t + b) });      // a grey crag standing out of the wood, and the brook's head falling from it
        ledge(x - 5, y - 4, 0, 10, 4.6, 3.6, 31); ledge(x - 3.6, y - 5.2, 0, 6.5, 3.4, 5.4, 32); ledge(x + 5, y - 3, 0, 2.6, 3.2, 2.2, 33); ledge(x - 7.4, y - 2.6, 0, 2.6, 3.0, 1.8, 34); ledge(x - 1.2, y - 6, 0, 3, 2.4, 6.6, 35);
        const fx = (BRD + 34.5) / 2 + 0.1; fall(fx - 0.45, fx + 0.45, y + 0.62, 0, 3.6, 0.9); Q([fx - 0.45, y - 1.8, 3.615], [0.9, 0, 0], [0, 2.4, 0], (s, t) => { const w = Math.abs(s - 0.45 - Math.sin(t * 2.6) * 0.1), wd = 0.24 + t * 0.07; if (w > wd) return w < wd + 0.07 && h2(Math.floor(s * 16), Math.floor(t * 16)) < 0.6 ? 0x6a665e : -1;      // a beck in its own bed across the shelf, white where it goes over (not a slab of water)
            return (t > 2.15 || (t < 0.25) || h2(Math.floor(s * U) >> 1, Math.floor(t * U - s * 8) >> 2) < 0.16 ? 0xb8e4ea : T.fbm(s * 3, t * 3) > 0.5 ? 0x3f8c90 : 0x2f7480) | FWA; }, { n: [0, 0, 1], noShadow: true });
        for (let i = 0; i < 9; i++) { const t = i / 8 * 2.3, sd = i & 1 ? 1 : -1; rockBlob(fx + sd * (0.42 + h2(i, 41) * 0.14) + Math.sin(t * 2.6) * 0.1, y - 1.75 + t, 3.62, 0.13 + h2(i, 42) * 0.1, 60 + i); } rockBlob(fx - 0.62, y + 0.75, 0.1, 0.3, 71); rockBlob(fx + 0.6, y + 0.8, 0.08, 0.24, 72); fall(fx - 0.4, fx + 0.4, y - 1.78, 3.6, 5.4, 0.9);
        F.pine(x - 3.6, y - 2.2, 3.6, 0.8); F.pine(x + 3.2, y - 1.6, 3.6, 0.9); F.pine(x - 2.2, y - 4.2, 5.4, 0.8); F.pine(x + 1.6, y - 3.6, 5.4, 0.7); F.pine(x + 0.4, y - 5.2, 6.6, 0.8); F.pine(x + 6, y - 2, 2.2, 0.8); F.pine(x - 6.4, y - 1.6, 1.8, 0.9);
        for (let i = -9; i <= 9; i++) for (let j = -7; j <= 1; j++) if (!(i & 1) && !(j & 1)) placed.push([x + i * 0.85, y + j * 0.85, 0]); }
      { const [x, y] = W2(27, 40), ledge = (a, b, w, dd, hh, sd) => B.box(a, b, 0, w, dd, hh, { side: F.rockTex, P: { seed: sd }, top: (s, t) => F.deepFloor(s + a, t + b) });      // the outcrop behind the camp is the end of a longer scar
        ledge(x - 3, y - 2.4, 5.4, 2.6, 3.2, 41); ledge(x - 1.6, y - 3.6, 3.2, 2, 4.8, 42); ledge(x - 5.2, y - 1.6, 2.4, 1.8, 1.6, 43); F.pine(x - 0.4, y - 2.8, 4.8, 0.9); F.pine(x - 2, y - 1.2, 3.2, 0.8); for (let i = -4; i <= 3; i++) placed.push([x + i * 0.9, y - 1.2, 0], [x + i * 0.9, y - 2.6, 0]); }
      /* the trees: the far wood packed, the near wood rising from brush through saplings to great trunks whose crowns come up into the picture */
      for (let i = 0; i < 4200; i++) {
        const d = VD0 - 2 + h2(i, 4001) * (VD1 - VD0 + 4), s = GB + h2(i, 4002) * (VS1 + 5 - GB), [x, y] = W2(d, s), r = h2(i, 4003), k = h2(i, 4004), tS = along(TR, d)[0];
        if (d > D0 + 0.5 && d < D1 - 0.5 && s > S0 - 7 && s < tS + 4) continue;      // the old frame has its trees already
        const e = depth(d, s); if (e <= 0.02 || h2(i, 4005) > 0.3 + e * 1.3 || keep(x, y) || locT(x, y)[3] < -0.2 || Math.abs(d - brookD(s)) < (s > 60 ? 1.5 : 1.1)) continue;
        const front = s > tS + 3, opts = front ? (r < 0.2 ? [['g', 0.92 + k * 0.3], ['t', 1.5 + k * 0.4], ['t', 0.9]] : r < 0.38 ? [['p', 1.35 + k * 0.5], ['p', 0.75 + k * 0.2]] : r < 0.47 ? [['b', 1.1 + k * 0.3]] : [['t', 1.7 + k * 0.75], ['t', 1.15 + k * 0.3], ['t', 0.78 + k * 0.1]])
          : s < S0 - 6 ? (r < 0.3 ? [['p', 1.15 + k * 0.6]] : r < 0.46 ? [['g', 0.85 + k * 0.35]] : r < 0.54 ? [['b', 1.1 + k * 0.3]] : [['t', 1.45 + k * 0.7]]) : (r < 0.26 ? [['p', 1.0 + k * 0.6]] : r < 0.38 ? [['b', 1.0 + k * 0.35]] : r < 0.46 ? [['g', 0.85 + k * 0.25]] : [['t', 1.3 + k * 0.7]]);
        for (const o of opts) { const kd = o[0], sc = o[1], h = (kd === 'g' ? 8.4 : kd === 'p' ? 5 : kd === 'b' ? 4.4 : 3.4) * sc, w = (kd === 'g' ? 2.3 : kd === 'p' ? 0.8 : kd === 'b' ? 0.8 : 1.1) * sc, sp = kd === 'g' ? 2.3 : 0.7 + w * 0.5;
          if (over(x, y, h, w) || near(x, y, sp)) continue; placed.push([x, y, 1]);
          if (kd === 'g') F.giant(x, y, sc); else if (kd === 'p') F.pine(x, y, 0, sc); else if (kd === 'b') F.birch(x, y, sc); else B.tree(x, y, { s: sc, pal: pals[i % 6], flowers: null, n: sc > 1.4 ? 12 : 9 }); break; } }
      /* the understorey: thick at the foot of the trees */
      for (let i = 0; i < 1700; i++) {
        const d = VD0 + h2(i, 4101) * (VD1 - VD0), s = GB + 2 + h2(i, 4102) * (VS1 - GB - 2), [x, y] = W2(d, s), r = h2(i, 4103);
        if (d > D0 + 0.6 && d < D1 - 0.6 && s > S0 + 0.6 && s < S1 - 0.4) continue; const e = depth(d, s);
        if (h2(i, 4105) > 0.45 + e || locT(x, y)[3] < -1.1 || locate(x, y)[3] < 0.5 || Math.abs(d - brookD(s)) < 0.9 || Math.hypot(x - POND[0], y - POND[1]) < 2.7 || near(x, y, 0.55)) continue;
        if (r < 0.36) F.fern(x, y, 0.55 + r * 1.2); else if (r < 0.62) B.bush(x, y, { s: 0.8 + h2(i, 4106) * 0.9, pal: pals[i % 6], flowers: i % 6 ? null : undefined, fp: 0.1, noBlock: true }); else if (r < 0.74) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.25);
        else if (r < 0.84) F.boulder(x, y, 0.16 + h2(i, 4106) * 0.3); else if (r < 0.9) { F.mushroom(x, y, 1.2); F.mushroom(x + 0.16, y + 0.07, 0.8); } else if (r < 0.94) { F.glowshroom(x, y, 1.1); F.glowshroom(x + 0.15, y + 0.1, 0.8); } else if (r < 0.98) F.stump(x, y); else if (!over(x, y, 0.8, 1.2)) F.log(x, y, 1.6 + h2(i, 4107));
      }
      for (let i = 0; i < 60; i++) { const d = VD0 + h2(i, 4201) * (VD1 - VD0), s = 62 + h2(i, 4202) * (VS1 - 64), [x, y] = W2(d, s); B.flies.push([x, y, 0.5 + h2(i, 4203) * 2.2, i + 100]); }
    }
    const st = W2(-30.5, 58.1);
    return { id: 'greenwood', name: 'The Greenwood', wall: 'INTO THE TREES', wide: WIDE, view: { d0: VD0, d1: VD1, s0: VS0, s1: VS1, z: VZ }, bounds: bandBounds(VD0, VD1, GB, VS1, 0, WIDE ? 11 : ZT),
      light: { amb: [0.4, 0.47, 0.53], sun: [1.0, 0.88, 0.55] }, paths, locate, build, start: [st[0], st[1], -0.5], exit: [st[0], st[1], 1.5],
      spots: { trail: W2(-24, 57), shrine: [hx, hy], bridge: W2(-4, 57.8), gate: W2(2.5, 56.4), camp: [cx, cy], cage: [cx + 2.6, cy + 2.3], campBack: [cx - 1.5, cy - 2.2], cageDoor: [cx + 1.5, cy + 2.6] } };
  })();

  /* =====================================================================
   *  2. Greywall Pass: a ledge path under the cliffs, a tarn and its waterfall, an old beacon
   * ===================================================================== */
  AdvZones.pass = (function () {
    const D0 = -32, D1 = 25, S0 = 38, S1 = 73, ZT = 9.5, ZB = -6;
    /* The surround.  The mountain already ran to the top and sides of this picture; what it lacked was the world below and the sense that the
     * road and the hill go on.  So: the valley is baked further out, with a hamlet, its fields and a bridge down by the river and cloud lying
     * in it; the drovers' track runs off the left edge; a bothy, a second fall and scree on the terraces; and when the sky is snow the lower
     * terraces, the ledge and the valley are white.  window.ADV_DIORAMA = 1 gives the old frame and the old build. */
    const WIDE = !window.ADV_DIORAMA, VS1 = WIDE ? 80.5 : S1, HAM = [10.5, 13.6]; let snowy = false;
    const TR = [[-30, 62.4, 1.7], [-23, 61.4, 1.6], [-15, 59.6, 3.5], [-8, 58.8, 1.5], [-2.4, 57.8, 1.45], [3, 57.2, 1.6], [12, 55.2, 4.9]];
    const TARN = [-2.4, 52.0, 1.55], BEACON = [15.2, 50.2];
    const paths = [toWorld(TR)], locate = locator(paths);
    const [tx0, ty0] = W2(TARN[0], TARN[1]), [bx, by] = W2(BEACON[0], BEACON[1]);
    const front = d => { const p = along(TR, d); return p[0] + (p[1] + 0.55) * R2 + T.vn(d * 0.7, 3) * 0.9 + 0.4 * Math.sin(d * 0.9); };
    const back = d => { const p = along(TR, d); return p[0] - (p[1] + 0.5) * R2 - T.vn(d * 0.5, 7) * 0.9 - 4.6 * Math.exp(-(((d - TARN[0]) / 6.5) ** 2)); };
    const ROCK = T.pal(['#8c8a86', '#7d7c7a', '#9a9892', '#6f6e6e', '#a6a39a', '#84807a']);
    const ALP = T.pal(['#5f7a44', '#6c8748', '#7a9450', '#8a9c58', '#98a462']), SCREE = T.pal(['#8f8a80', '#9c968a', '#7e7a72', '#a8a294']);
    const rock = grit({ pal: ROCK, cap: null });         // cold grey fell rock, massive and weathered, lichen instead of moss (it was strata(): beds and joints, which read as masonry)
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
    const TRX = locator([toWorld([[-44, 64.6, 1.7], [-36, 63.2, 1.7], [-30, 62.4, 1.7]])]), white = (x, y) => h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5 ? 0xe8eef6 : 0xdce4f0;
    function groundW(x, y) {      // the same ground, with the track running on out of the picture, and snow lying when it has snowed
      let c = ground(x, y); if (c > 0xffffff) return c; const d = x - y;
      if (d < -29.5) { const q = TRX(x, y), dt = q[3] + q[2], n = T.fbm(x * 0.6, y * 0.6); if (dt < 0.8 + n * 0.4) { c = mul(T.dirt(x, y), 0.9); if (Math.abs(dt - 0.36) < 0.06) c = mul(c, 0.84); } }
      if (snowy) { const q = locate(x, y), path = q[3] + q[2] < 1.2, k = T.fbm(x * 0.8 + 9, y * 0.8); if (k > (path ? 0.6 : 0.4)) return k > 0.66 ? 0xf6f8fc : white(x, y); }
      return c; }
    function valleyW(x, y) {      // strips of field round the hamlet; white under snow
      const c = valley(x, y); if (c > 0xffffff) return c; const d = x - y, fe = x + y - front(d), hd = Math.hypot((d - HAM[0]) * 0.6, fe - HAM[1] - 1.5);
      if (fe > 11.2 && hd < 4.2 + T.vn(d * 0.9, 3) * 0.8) { const st = Math.floor((d * 0.8 + fe * 0.25)), tx = Math.floor(x * U), ty = Math.floor(y * U), f = [0x8a9a48, 0xb8a85a, 0x6c8a40, 0xa08a50][((st % 4) + 4) % 4]; const fc = ((d * 0.8 + fe * 0.25) % 1 + 1) % 1 < 0.07 ? 0x4a5a34 : mul(f, 0.88 + h2(tx >> 1, ty) * 0.18); return snowy ? mix(fc, 0xe8eef6, 0.75) : fc; }
      if (snowy && T.fbm(x * 0.7 + 4, y * 0.7) > 0.36) return mix(c, white(x, y), 0.8); return c; }
    function build(obst) {
      const F = B.flora, ob = (x, y, r, extra) => obst.push(Object.assign({ x, y, r }, extra || {}));
      snowy = WIDE && /snow/.test(this.sky || ''); const alp0 = alp, alpS = snowy ? snow : alp0;
      const X0 = Math.floor((S0 - 10 + D0) / 2) - 1, X1 = Math.ceil((S1 + D1) / 2) + 1;
      groundQuad(D0, D1, S0, VS1 + 8, ZB, WIDE ? valleyW : valley, { noShadow: true });
      const cols = shelf({ x0: X0, x1: X1, sBack: S0 - 12, sFront: S1, edge: front, behind: back, z1: 0, z0: ZB, side: rock, top: WIDE ? groundW : ground, seed: 1 });
      const TIERS = [[0, 0, 1.9, alpS, 3, 0], [2.0, 1.4, 3.8, alpS, 5, 1.6], [5.2, 3.2, 5.9, snow, 7, 2.2], [9.0, 5, 7.9, snow, 9, 2.6], [13.5, 7, 9.6, snow, 11, 3]];
      const tEdge = (k, d) => back(d) - k[0] - (k[5] ? T.vn(d * 0.33 + k[4], 5) * k[5] : 0), tZ = (k, x) => k[2] + Math.round((T.vn(Math.floor((Math.floor(x * 2) / 2) / 1.5) * 0.7 + k[4], 9) - 0.5) * 3) * 0.4;
      TIERS.forEach((k, i) => shelf({ x0: X0, x1: X1, sBack: S0 - 12, sFront: S1, edge: d => tEdge(k, d), behind: TIERS[i + 1] ? d => tEdge(TIERS[i + 1], d) : null, z0: k[1], z1: (d, x) => tZ(k, x), side: rock, top: k[3], seed: k[4] }));
      const onTier = (x, y) => { for (let i = TIERS.length - 1; i >= 0; i--) if (x + y < tEdge(TIERS[i], x - y) - 0.45) return [i, tZ(TIERS[i], x)]; return null; };
      /* the tarn's waterfall: two leaps down a buttress behind the pool */
      { const fy = ty0 - TARN[2] - 0.1;
        B.box(tx0 - 1.5, fy - 2.4, 0, 3.0, 2.4, 3.5, { side: rock, P: { seed: 21 }, top: (s, t) => alpS(s + tx0, t + fy) });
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
      for (let i = 0; i < 120; i++) { const d = D0 + h2(i, 51) * (D1 - D0), s = front(d) + 2.2 + h2(i, 52) * 12, [x, y] = W2(d, s); if (Math.abs(s - front(d) - 9 - Math.sin(d * 0.22) * 1.6) < 2.3) continue; if (WIDE && Math.hypot((d - HAM[0]) * 0.6, s - front(d) - HAM[1] - 1.5) < 5) continue; F.pine(x, y, ZB, 0.75 + h2(i, 53) * 0.5); }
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
      if (WIDE) {
        /* the valley goes on: the wood beyond the river, a hamlet with its bridge, cloud lying below */
        for (let i = 0; i < 330; i++) { const d = D0 - 1 + h2(i, 151) * (D1 - D0 + 2), fe = 12.5 + h2(i, 152) * 16, s = front(d) + fe, [x, y] = W2(d, s); if (Math.hypot((d - HAM[0]) * 0.6, fe - HAM[1] - 1.5) < 5.2 || (Math.abs(d - HAM[0] - 1) < 6.5 && fe > 12)) continue; F.pine(x, y, ZB, 0.7 + h2(i, 153) * 0.6); }
        { const cot = (d, fe, w, dd, ax, sd, roof) => { const [x, y] = W2(d, front(d) + fe), P = { mat: 'timber', seed: sd, plaster: 0xe2d2a8, beam: 0x4d3528, kinds: [0], feats: [{ k: ax === 'x' ? 'door' : 'win', x: 0.5, y: 14, w: 12, h: ax === 'x' ? 30 : 16, box: false, lamp: false }] };
            B.box(x, y, ZB, w, dd, 1.45, { side: T.facade, P, noTop: true }); B.gable(x, y, ZB + 1.45, w, dd, 1.15, ax, { P: { pal: roof, seed: sd }, GP: { mat: 'timber', seed: sd + 1, plaster: 0xe2d2a8, beam: 0x4d3528 }, ov: 0.2 }); B.box(x + w * 0.6, y + dd * 0.3, ZB + 1.45, 0.34, 0.34, 1.3, { side: T.facade, P: { mat: 'stone', seed: sd + 2, tint: 0x8a8278 } }); };
          cot(8.4, 13.2, 2.6, 2.0, 'x', 301, T.ROOF_BROWN); cot(11.6, 14.6, 2.0, 2.6, 'y', 305, T.ROOF_RED); cot(13.2, 12.4, 2.4, 1.9, 'x', 309, T.ROOF_BROWN); cot(9.8, 16.6, 2.2, 1.8, 'x', 313, T.ROOF_BROWN);
          const fb = 9 + Math.sin(9.6 * 0.22) * 1.6 + Math.sin(9.6 * 0.6) * 0.5, [bx2, by2] = W2(9.6, front(9.6) + fb); B.box(bx2 - 1.5, by2 - 1.5, ZB, 3.0, 3.0, 0.2, { side: T.flat(0x5a4636), top: (s, t) => T.planks(s, t, 0x7a5c40) });
          for (let i = 0; i < 9; i++) { const [x, y] = W2(6.4 + i * 1.05, front(6.4 + i * 1.05) + 11.5 + (i & 1) * 0.1); B.box(x - 0.04, y - 0.04, ZB, 0.08, 0.08, 0.5, { side: T.flat(0x5a4030), noShadow: true }); }
          for (let i = 0; i < 5; i++) { const [x, y] = W2(7.4 + h2(i, 31) * 6.5, front(10) + 12.4 + h2(i, 32) * 4.6); E.blob([x, y, ZB + 0.22], 0.2, (a, b, ix, iy) => ((ix + iy) & 7) === 0 ? 0xc8c0b0 : 0xf0ece0, { f: E.F_NOAO }); E.blob([x + 0.22, y + 0.05, ZB + 0.3], 0.1, () => 0x3a3430, { f: E.F_NOAO }); } }      // sheep
        const cloud = (dx, dy, ix, iy) => { const r = h2(ix >> 1, iy >> 1); return dy < -0.25 ? (r < 0.3 ? 0xffffff : 0xf2f5fa) : dy < 0.2 ? (r < 0.25 ? 0xf2f5fa : 0xe2e8f2) : (r < 0.3 ? 0xe2e8f2 : 0xcdd6e6); };
        for (const b of [[-27, 86, 7], [-11, 90, 8], [25, 87, 5], [-20, 77, 3], [10, 93.5, 5]]) for (let i = 0; i < b[2] * 5; i++) { const a = h2(i, b[0] + 70), d = b[0] + (a - 0.5) * b[2] * 2.2, s = b[1] + (h2(i, b[0] + 71) - 0.5) * 3.2, [x, y] = W2(d, s); E.blob([x, y, -3.6 + h2(i, b[0] + 72) * 1.1 - Math.abs(a - 0.5) * 1.4], 0.9 + h2(i, b[0] + 73) * 1.1, cloud, { f: E.F_NOAO, noShadow: true, seed: i }); }
        /* up on the terraces: a drovers' bothy, a thread of water coming down, scree where the faces shed */
        { const d = -24.5, [x, y] = W2(d, tEdge(TIERS[1], d) - 1.9), t = onTier(x + 0.9, y + 0.7); if (t) { const z = t[1], P = { mat: 'stone', seed: 201, tint: 0x8f8c86, feats: [{ k: 'door', x: 0.5, w: 12, h: 30, lamp: false }] };
            B.box(x, y, z, 1.9, 1.5, 1.2, { side: T.facade, P, noTop: true }); B.gable(x, y, z + 1.2, 1.9, 1.5, 0.8, 'x', { tex: (s, tt) => snowy ? (h2(Math.floor(s * U) >> 1, Math.floor(tt * V) >> 1) < 0.15 ? 0xd4dcea : 0xf4f6fa) : mul(ALP[(h2(Math.floor(s * U) >> 1, Math.floor(tt * V) >> 2) * 5) | 0], 0.85), gtex: T.facade, P: {}, GP: { mat: 'stone', seed: 203, tint: 0x8f8c86 }, ov: 0.12 });
            for (let i = 0; i < 6; i++) B.box(x + 2.3 + i * 0.4, y + 1.3 - (i > 3 ? (i - 3) * 0.4 : 0), z, 0.36, 0.3, 0.3 + h2(i, 9) * 0.2, { side: rock, P: { seed: i }, top: T.flat(ROCK[i % 6]) }); } }
        { const d = 20.5, [x, y] = W2(d, tEdge(TIERS[2], d) + 0.1), t = onTier(x + 0.2, y + 1.2); if (t && t[0] === 1) { const z = t[1], hgt = 3.4;
            B.box(x - 0.9, y - 1.5, z, 1.8, 1.6, hgt, { side: rock, P: { seed: 61 }, top: (s, tt) => snow(s + x, tt + y) }); fall(x - 0.3, x + 0.3, y + 0.12, z, z + hgt); Q([x - 0.3, y - 1.4, z + hgt + 0.015], [0.6, 0, 0], [0, 1.5, 0], (s, tt) => T.water(s + 5, tt), { n: [0, 0, 1], noShadow: true });
            Q([x - 0.7, y + 0.1, z + 0.015], [1.4, 0, 0], [0, 1.0, 0], (s, tt) => { const r = Math.hypot(s - 0.7, (tt - 0.45) * 1.4); return r > 0.66 ? -1 : (r > 0.52 ? 0x8fc4cc : 0x3f8c9c) | FWA; }, { n: [0, 0, 1], cut: true, noShadow: true }); rockBlob(x - 0.8, y + 0.9, z + 0.08, 0.24, 8); rockBlob(x + 0.8, y + 0.7, z + 0.06, 0.2, 9); } }
        for (const sc of [[-27.5, 0, 14], [-9.5, 0, 12], [6.5, 0, 14], [22.5, 0, 10], [-18, 1, 12], [1, 2, 12], [13, 1, 10], [-4, 3, 10]]) for (let i = 0; i < sc[2]; i++) { const k = TIERS[sc[1]], d = sc[0] + (h2(i, sc[0] + 9) - 0.5) * 3.4, u = h2(i, sc[0] + 10), [x, y] = W2(d, (sc[1] ? tEdge(TIERS[sc[1] - 1], d) : back(d)) - 0.25 + u * u * 1.5), t = sc[1] ? onTier(x, y) : null, z = sc[1] ? (t ? t[1] : -1) : 0;
          if (z < 0 || (sc[1] && t[0] !== sc[1] - 1) || (!sc[1] && (locate(x, y)[3] < 0.45 || Math.hypot(x - tx0, y - ty0) < TARN[2] + 0.6 || x + y < back(x - y) + 0.1))) continue; rockBlob(x, y, z + 0.05, 0.08 + (1 - u) * 0.2, i + sc[0] * 7, 0.95); }
        if (snowy) for (let i = 0; i < 70; i++) { const d = D0 + 1 + h2(i, 171) * (D1 - D0 - 2), s = back(d) + 0.3 + h2(i, 172) * (front(d) - back(d) - 0.7), [x, y] = W2(d, s); if (locate(x, y)[3] < 0.5 || Math.hypot(x - tx0, y - ty0) < TARN[2] + 0.6) continue; E.blob([x, y, 0.02], 0.2 + h2(i, 173) * 0.3, (dx, dy, ix, iy) => h2(ix >> 1, iy >> 1) < 0.14 ? 0xd4dcea : 0xf4f6fa, { f: E.F_NOAO, noShadow: true }); }      // drifts
      }
      /* alpine scrub wherever nobody walks */
      const HEATH = snowy ? null : T.pal(['#9a6ab8', '#b88ad0', '#7a4a9a', '#c9a0dc']);
      for (let i = 0; i < 260; i++) {
        const d = D0 + 1 + h2(i, 601) * (D1 - D0 - 2), s = back(d) + 0.4 + h2(i, 602) * (front(d) - back(d) - 0.9), [x, y] = W2(d, s), r = h2(i, 603), m = locate(x, y)[3];
        if (m < 0.3 || Math.hypot(x - tx0, y - ty0) < TARN[2] + 0.5 || (Math.abs(d - TARN[0]) < 0.9 && s > TARN[1]) || Math.hypot(x - bx, y - by) < 1.8) continue;
        if (r < 0.4) B.bush(x, y, { s: 0.55 + h2(i, 604) * 0.4, n: 3, pal: T.LEAF_D, flowers: HEATH, fp: 0.3, noBlock: true }); else if (r < 0.7) rockBlob(x, y, 0.06, 0.12 + h2(i, 604) * 0.22, i);
        else if (r < 0.9) B.bush(x, y, { s: 0.5 + h2(i, 604) * 0.3, n: 3, pal: ALP, flowers: null, noBlock: true }); else if (!snowy) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 5, i, 1.1);
      }
    }
    const st = W2(-29, 62.3);
    return { id: 'pass', name: 'Greywall Pass', wall: 'INTO THE ROCK', wide: WIDE, view: { d0: D0, d1: D1, s0: S0, s1: VS1, z: ZT, zmin: ZB }, bounds: bandBounds(D0, D1, S0 - 12, VS1 + 8, ZB, ZT),
      light: { L: [-0.62, 0.5, 0.62], amb: [0.5, 0.56, 0.7], sun: [0.95, 0.84, 0.66], fill: [0.12, 0.13, 0.16], bg: [26, 30, 44] }, paths, locate, build, start: [st[0], st[1], -0.6], exit: [st[0], st[1], 1.5],
      spots: { trail: W2(-23, 61.4), fold: W2(-15, 59.8), ledge: W2(-8, 58.8), bridge: W2(-2.4, 57.8), plateau: W2(12, 55.4), beacon: [bx + 0.9, by + 1.9], beaconTop: [bx, by, 3.7], far: W2(17, 55) } };
  })();

  /* =====================================================================
   *  3. The Old Workings: an old silver mine, cut open like a doll's house.  Rock stands behind, the near side is open.
   * ===================================================================== */
  AdvZones.mine = (function () {
    const D0 = -31, D1 = 25, S0 = 42, S1 = 68, ZT = 7.6, ZB = -1.5;
    /* The surround: no black where the rock stops.  Behind, the face goes on up out of the picture, with an upper level of the workings on a ledge;
     * in front, across a drowned cut, the near rock is sliced flat like the wall of a doll's house, and galleries run away through it to the bottom
     * edge; at the adit end the hill, the lane and the daylight.  window.ADV_DIORAMA = 1 gives the old frame. */
    const WIDE = !window.ADV_DIORAMA, VD0 = WIDE ? -36 : D0, VD1 = WIDE ? 26 : D1, VS1 = WIDE ? 86.5 : S1, VZ = WIDE ? 12 : ZT;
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
      const X0 = Math.floor((S0 - 10 + VD0) / 2) - 1, X1 = Math.ceil((VS1 + VD1) / 2) + 1;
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
      if (WIDE) beyond(X0, X1, wall);
    }
    function beyond(X0, X1, wall) {
      const F = B.flora, bk = F.bark(0x5c4432), dim = k => (s, t, q) => { const c = rock(s, t, q); return c > 0xffffff ? c : mul(c, k); };
      const frame = (x, y, z, w, h, axis) => { if (axis === 'x') { B.box(x, y, z, 0.16, 0.16, h, { side: bk }); B.box(x + w - 0.16, y, z, 0.16, 0.16, h, { side: bk }); B.box(x - 0.12, y - 0.02, z + h, w + 0.24, 0.2, 0.18, { side: bk, top: T.flat(0x6a5038) }); } else { B.box(x, y, z, 0.16, 0.16, h, { side: bk }); B.box(x, y + w - 0.16, z, 0.16, 0.16, h, { side: bk }); B.box(x - 0.02, y - 0.12, z + h, 0.2, w + 0.24, 0.18, { side: bk, top: T.flat(0x6a5038) }); } };
      const lamp = (x, y, z, r, p) => { B.box(x - 0.04, y - 0.04, z, 0.08, 0.08, 1.2, { side: T.flat(0x4a3626), noShadow: true }); B.flames.push({ x, y, z: z + 1.3, s: 0.8 }); E.addLight(x + 0.2, y + 0.2, z + 1.4, r || 6, [1.0, 0.62, 0.28], p || 1.4); };
      const tubAt = (x, y, z) => { B.box(x - 0.42, y - 0.3, z + 0.16, 0.84, 0.6, 0.46, { side: T.wood, P: { c: 0x5a4636 }, top: T.flat(0x3a3640) }); for (let i = 0; i < 5; i++) rockBlob(x - 0.25 + h2(i, 2) * 0.5, y - 0.12 + h2(i, 3) * 0.25, z + 0.62, 0.13, i + 60, 0.9); };
      /* ---- behind: the face goes on up, and an upper level of the old workings runs along the ledge under it ---- */
      wall(6.0, 6.6, 26, 9, 2.0, -24.6);
      { const e3 = d => back(d) - 4.2 - T.vn(d * 0.4 + 7, 5) * 1.8, e4 = d => back(d) - 6.0 - T.vn(d * 0.4 + 9, 5) * 2.0, z3 = x => 7.2 + Math.round((T.vn(Math.floor(x / 1.5) * 0.9 + 7, 9) - 0.5) * 4) * 0.35;
        const mouth = (s, t, q) => { const ex = (s - q.ul * 0.5) / 0.8, ey = (t - 0.05) / 1.6; if (ex * ex + ey * ey < 1) return t < 0.1 ? 0x221c24 : ex * ex + ey * ey > 0.82 ? 0x1c1820 : 0x0c0a10; return rock(s, t, q); };
        [[-17.5, 1], [-4.5, 0], [7.5, 2], [20.5, 1]].forEach((g, i) => { const d = g[0], sa = e4(d), sb = e3(d); if (sb - sa < 1.6) return; const [x, y] = W2(d, sa + 0.9), z = z3(x);
          if (g[1] === 1) { B.box(x - 1.3, y - 1.9, z - 0.8, 2.6, 2.0, 3.6, { side: rock, ty: mouth, P: { seed: 43 + i }, top: T.flat(0x3a3640) }); frame(x - 0.95, y + 0.12, z, 1.9, 1.75, 'x'); lamp(x + 1.5, y + 0.3, z, 6.5, 1.5); }
          else if (g[1] === 2) { lamp(x - 0.2, y + 0.2, z, 7, 1.5); tubAt(x + 1.2, y + 0.3, z); B.box(x - 1.6, y + 0.05, z, 0.07, 0.07, 1.9, { side: bk, noShadow: true }); B.box(x - 1.1, y + 0.05, z, 0.07, 0.07, 1.9, { side: bk, noShadow: true }); for (let k = 0; k < 6; k++) B.box(x - 1.6, y + 0.06, z + 0.2 + k * 0.3, 0.57, 0.05, 0.05, { side: T.flat(0x6a5038), noShadow: true }); }
          else { lamp(x, y + 0.2, z, 6, 1.3); B.barrel(x + 0.8, y + 0.3, z); B.crate(x - 1.1, y + 0.1, z); frame(x - 2.4, y - 0.1, z, 1.6, 1.7, 'x'); } }); }
      /* ---- in front: the drowned cut, and the near rock sliced flat, with galleries running away through it ---- */
      const G = d => 7.2 + T.vn(d * 0.5, 11) * 1.4, CUT = 0.5, DL = -24.8, GW = 3.4;
      const A = W2(-6, front(-6) + G(-6) + 1.4), Bq = W2(7, front(7) + G(7) + 1.4), Cq = W2(21, front(21) + G(21) + 1.6);      // A and C run down-left (+y), B down-right (+x): B and C cross
      const gal = (x, y) => (x > A[0] && x < A[0] + GW && y > A[1]) || (x > Cq[0] && x < Cq[0] + GW && y > Cq[1]) ? 1 : (y > Bq[1] && y < Bq[1] + GW && x > Bq[0]) ? 2 : 0;
      const chan = (x, y) => { const tx = Math.floor(x * U), ty = Math.floor(y * U), g = gal(x, y);
        if (g) { const u = g === 1 ? (x > Cq[0] && y > Cq[1] && x < Cq[0] + GW ? x - Cq[0] : x - A[0]) - GW / 2 : y - Bq[1] - GW / 2, al = g === 1 ? y : x; if (Math.abs(Math.abs(u) - 0.42) < 0.05) return (tx + ty) & 3 ? 0x8a8e98 : 0x5a5e68; if (Math.abs(u) < 0.72 && ((al * 2.4) % 1 + 1) % 1 < 0.3) return 0x5c4432;
          return mul(FLOORC[clamp((T.fbm(x * 0.7, y * 0.7) * 5 + h2(tx, ty >> 1)) | 0, 0, 4)], 0.92); }
        const w = T.fbm(x * 1.6, y * 1.6); return (h2(tx >> 1, ty >> 2) < 0.012 ? 0x8fc4cc : w > 0.6 ? 0x2a6a7c : w > 0.45 ? 0x215868 : 0x1a4858) | FWA; };
      groundQuad(VD0, VD1, S0 + 12, VS1 + 4, ZB, chan, { noShadow: true });
      const FOSS = [W2(-15, 79).concat(0.95), W2(13.5, 81.5).concat(0.8), W2(-0.5, 84).concat(1.1), W2(-21, 73).concat(0.6)], SEC = { P: { seed: 4 } };
      const cutTex = (x, y) => { for (const f of FOSS) { const dx = x - f[0], dy = y - f[1], r = Math.hypot(dx, dy) / f[2]; if (r < 1) { const a = (Math.atan2(dy, dx) / TAU + 1) % 1, tt = (r * 3.2 - a + 4) % 1; if (tt < 0.2) return 0xb8b2b0; if (r > 0.2 && tt < 0.85 && ((a * 26 + r * 5) % 1) < 0.2) return 0x9a949a; return 0x56525e; } }
        const pk = T.fbm(x * 0.22 + 40, y * 0.22); if (pk > 0.68) { const r = h2(Math.floor(x * 5), Math.floor(y * 5)); return r < 0.12 ? 0x7a5c40 : mul(CAVE[(r * 6) | 0], 0.7 + h2(Math.floor(x * 16), Math.floor(y * 16)) * 0.2); }      // old stowed waste, packed in
        const c = rock((x - y) * 0.55 + 60, (x + y) * 0.5, SEC); return c > 0xffffff ? c : mul(c, 0.92); };
      const TRK = locator([toWorld([[-28.5, 60.2, 1], [-33, 61.6, 1], [-38, 64.6, 1], [-46, 72, 1]])]);
      const outTex = (x, y) => { const q = TRK(x, y), n = T.fbm(x * 0.6, y * 0.6), dt = q[3] + q[2]; if (dt < 0.85 + n * 0.4) return Math.abs(dt - 0.4) < 0.06 ? mul(T.dirt(x, y), 0.8) : mul(T.dirt(x, y), 0.95); return T.fbm(x * 0.9 + 3, y * 0.9) > 0.55 ? T.grass(x, y) : F.floorTex(x, y); };
      for (let x = X0 - 14; x < X1; x += 0.5) { const xc = x + 0.25, yEnd = VS1 + 4 - xc, bis = fn => { let lo = 30 - xc, hi = yEnd; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (xc + m < fn(xc - m)) lo = m; else hi = m; } return Math.round(lo * 4) / 4; };
        const yq = bis(d => front(d) + G(d)), yl = Math.round((xc - DL) * 4) / 4, y1 = Math.min(yEnd, yl); let segs = y1 > yq ? [[yq, y1]] : [];
        const cut = (a, b) => { const out = []; for (const s of segs) { if (b <= s[0] || a >= s[1]) out.push(s); else { if (a > s[0]) out.push([s[0], a]); if (b < s[1]) out.push([b, s[1]]); } } segs = out; };
        if (xc > A[0] && xc < A[0] + GW) cut(A[1], 1e9); if (xc > Cq[0] && xc < Cq[0] + GW) cut(Cq[1], 1e9); if (xc > Bq[0]) cut(Bq[1], Bq[1] + GW);
        for (const s of segs) B.box(x, s[0], ZB, 0.5, s[1] - s[0], CUT - ZB, { side: dim(0.9), ty: (u, t, q) => dim(0.9)(u + x, t, q), tx: (u, t, q) => dim(0.9)(u + s[0], t, q), P: { seed: 13 }, top: (u, t) => cutTex(x + u, s[0] + t) });
        const yo = Math.max(yl, bis(d => front(d) - 0.3)); if (yEnd > yo) B.box(x, yo, ZB, 0.5, yEnd - yo, -ZB - 0.02, { side: dim(0.8), P: { seed: 15 }, top: (u, t) => outTex(x + u, yo + t) }); }      // out of doors: the lane and the grass
      for (let k = 0; k < 9; k++) { const y = A[1] + 1.4 + k * 2.8; if (A[0] + y < VS1 + 3) frame(A[0] + 0.08, y, ZB, GW - 0.16, 1.85, 'x'); const yc = Cq[1] + 1.4 + k * 2.8; if (Cq[0] + yc < VS1 + 3 && (yc < Bq[1] - 0.4 || yc > Bq[1] + GW + 0.3)) frame(Cq[0] + 0.08, yc, ZB, GW - 0.16, 1.85, 'x');
        const xb = Bq[0] + 1.4 + k * 2.8; if (xb + Bq[1] < VS1 + 3 && (xb < Cq[0] - 0.4 || xb > Cq[0] + GW + 0.3)) frame(xb, Bq[1] + 0.08, ZB, GW - 0.16, 1.85, 'y'); }
      lamp(A[0] + 0.35, A[1] + 3.2, ZB, 6.5, 1.5); lamp(A[0] + 0.35, A[1] + 9.4, ZB, 6, 1.3); lamp(Bq[0] + 3.0, Bq[1] + 0.35, ZB, 6.5, 1.5); lamp(Cq[0] + 0.35, Bq[1] + GW + 2.2, ZB, 6, 1.4); lamp(Bq[0] + 9.2, Bq[1] + 0.35, ZB, 6, 1.3);
      tubAt(A[0] + GW / 2, A[1] + 5.2, ZB); tubAt(Bq[0] + 5.4, Bq[1] + GW / 2, ZB); B.barrel(A[0] + 0.5, A[1] + 0.6, ZB); B.crate(Bq[0] + 0.5, Bq[1] + 0.5, ZB); B.crate(Bq[0] + 1.1, Bq[1] + 0.45, ZB, 0.42);
      for (let i = 0; i < 26; i++) { const d = -23 + h2(i, 81) * 48, s = front(d) + 1 + h2(i, 82) * (G(d) - 2), [x, y] = W2(d, s); if (gal(x, y)) continue; if (i % 3) rockBlob(x, y, ZB + 0.08, 0.16 + h2(i, 83) * 0.3, i + 90, 0.8); else { F.glowshroom(x, y, 1.2); } }
      /* ---- the adit end: the hill over the mine, turf and pines, and the day coming in ---- */
      const HT = [[-0.3, ZB, -0.01, -25.4], [2.6, 0, 1.5, -25.9], [5.0, 1, 3.2, -24.2], [7.8, 2.6, 5.2, -23.2], [10.8, 4.6, 7.6, -22.6], [14.2, 7, 10.4, -22.4], [18, 9.8, 13.6, -22.4], [22, 13, 17.4, -22.4], [26.5, 16.8, 22, -22.4]];
      const hE = (i, d) => d > HT[i][3] ? S0 - 70 : back(d) - HT[i][0] - (i ? T.vn(d * 0.45 + i * 3, 5) * 1.5 : 0), hZ = (i, x) => HT[i][2] + (i ? Math.round((T.vn(Math.floor(x / 1.5) * 0.8 + i * 5, 9) - 0.5) * 3) * 0.3 : 0);
      const turf = (x, y) => { const c = T.fbm(x * 0.9 + 3, y * 0.9) > 0.5 ? T.grass(x, y) : F.floorTex(x, y); return c; }, earth = (s, t, q) => { const c = rock(s, t, q) & 0xffffff; return mix(c, t > q.vl - 0.16 ? 0x4a7a34 : 0x6e5c44, t > q.vl - 0.16 ? 0.7 : 0.4); };
      const hB = (i, d) => back(d) - HT[i][0] - (i ? T.vn(d * 0.45 + i * 3, 5) * 1.5 : 0);      // in one column of the plan, further back is further right: each terrace runs from its right-hand limit forward to its lip
      for (let x = X0 - 16; x < X1; x += 0.5) { const xc = x + 0.25, lip = i => { const yLo = xc - HT[i][3]; let lo = yLo, hi = S1 - xc; if (hi <= lo || xc + lo >= hB(i, xc - lo)) return [yLo, yLo]; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (xc + m < hB(i, xc - m)) lo = m; else hi = m; } return [yLo, Math.round(lo * 4) / 4]; };
        HT.forEach((h, i) => { const a = lip(i), n = HT[i + 1] ? lip(i + 1) : null, yT = n && n[1] > n[0] ? Math.max(a[0], n[1] - 1.5) : a[0], z1 = hZ(i, x); if (a[1] <= yT + 0.1 || z1 <= h[1]) return;
          B.box(x, yT, h[1], 0.5, a[1] - yT, z1 - h[1], { side: earth, ty: (s, t, q) => earth(s + x, t, q), tx: (s, t, q) => earth(s + a[1], t, q), P: { seed: 20 + i }, top: (s, t) => turf(x + s, yT + t) }); }); }
      for (let i = 0; i < 420; i++) { const d = VD0 - 2 + h2(i, 91) * 16, s = 6 + h2(i, 92) * 52, [x, y] = W2(d, s), r = h2(i, 93); let t = -1; for (let k = HT.length - 1; k > 0; k--) if (d < HT[k][3] - 0.6 && s < hE(k, d) - 0.55) { t = k; break; }
        if (t < 0 || (HT[t + 1] && s < hE(t + 1, d) + 0.7) || hZ(t, x - 0.4) !== hZ(t, x + 0.4)) continue; const z = hZ(t, x);
        if (r < 0.42) F.pine(x, y, z, 0.6 + h2(i, 94) * 0.55); else if (r < 0.75) B.bush(x, y, { z, s: 0.7 + h2(i, 94) * 0.6, n: 3, pal: i & 1 ? T.LEAF_G : T.LEAF_D, flowers: i % 4 ? null : undefined, noBlock: true }); else rockBlob(x, y, z + 0.08, 0.16 + h2(i, 94) * 0.3, i); }
      const hidesIt = (x, y, h) => { for (let k = 0.6; k < h; k += 0.4) for (let u = -1; u <= 1; u++) { const px = x - k * 1.25 + u, py = y - k * 1.25 - u; if (locate(px, py)[3] < 0.9 || (px - py > -30 && px + py < front(px - py) + 0.4 && px + py > back(px - py))) return true; const q = TRK(px, py); if (q[3] + q[2] < 1.2) return true; } return false; };
      for (let i = 0; i < 160; i++) { const d = VD0 - 2 + h2(i, 95) * 13.5, s = 57 + h2(i, 96) * 32, [x, y] = W2(d, s), r = h2(i, 97); if (d > DL - 1.2 || s < front(d) + 0.8) continue; const q = TRK(x, y); if (q[3] + q[2] < 1.5) continue;
        if (r < 0.3 && !hidesIt(x, y, 4.6)) B.tree(x, y, { s: 1.1 + h2(i, 98) * 0.5, pal: i & 1 ? T.LEAF_G : T.LEAF_Y, flowers: null, n: 9 }); else if (r < 0.42 && !hidesIt(x, y, 5.5)) F.pine(x, y, 0, 0.9 + h2(i, 98) * 0.4); else if (r < 0.7) F.fern(x, y, 0.6 + h2(i, 98) * 0.5); else if (r < 0.85) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.2); else F.boulder(x, y, 0.15 + h2(i, 98) * 0.2); }
      { const p = W2(-33.4, 63.4); B.cart(p[0], p[1]); const q = W2(-31.6, 59.2); B.box(q[0] - 0.05, q[1] - 0.05, 0, 0.1, 0.1, 1.5, { side: T.wood, P: { c: 0x6a4a34 } }); B.box(q[0] - 0.1, q[1] - 0.03, 1.1, 0.75, 0.06, 0.24, { side: T.flat(0x9a7a50), noShadow: true }); }
      for (const l of [[-32.5, 59, 3.5, 13, 0.62], [-33, 43, 11, 16, 0.74], [-34.5, 73, 3, 14, 0.62]]) { const w = W2(l[0], l[1]); E.addLight(w[0], w[1], l[2], l[3], [0.8, 0.9, 1.0], l[4]); }      // (three, not five: one over the hillside does the work of three)
    }
    const st = W2(-27.4, 60.1);
    return { id: 'mine', name: 'The Old Workings', wall: 'INTO THE ROCK', dark: true, wide: WIDE, view: { d0: VD0, d1: VD1, s0: S0, s1: VS1, z: VZ, zmin: WIDE ? 0 : ZB }, bounds: bandBounds(VD0, VD1, S0 - 12, VS1, ZB, WIDE ? 14 : ZT),
      light: { amb: [0.27, 0.29, 0.38], sun: [0, 0, 0], fill: [0.1, 0.1, 0.12], lamp: 0.58, bg: [9, 8, 13] }, paths, locate, build, start: [st[0], st[1], -0.6], exit: [st[0], st[1], 1.5],
      spots: { mouth: W2(-22, 59.4), gallery: [gx, gy], passage: W2(-7, 58.6), bridge: W2(-2.2, 58.9), hall: [hx, hy], tomb: [hx - 2.0, hy - 2.6], hallBack: [hx - 0.2, hy - 1.2] } };
  })();

  /* =====================================================================
   *  4. The drill ground of Harrow Keep
   * ===================================================================== */
  AdvZones.yard = (function () {
    const D0 = -14, D1 = 14, S0 = 40, S1 = 69, ZT = 8;
    const [cx, cy] = W2(0, 56), R = 6.4, paths = [[[cx, cy, R]]], locate = locator(paths), WX = cx - 7.7, WY = cy - 7.7;
    /* The surround: the drill ground is one corner of a ward of Harrow Keep.  The curtain runs on both ways to capped towers, the great court and the
     * north range stand beyond the west wall, the wood beyond the east; in front are the barracks, stables and smithy, the front curtain with its
     * corner tower, the moat and the wood again.  Nothing tall stands where it could come between the eye and the ring.  ADV_DIORAMA = 1: the old frame. */
    const WIDE = !window.ADV_DIORAMA, VD0 = WIDE ? -20 : D0, VD1 = WIDE ? 20 : D1, VS0 = WIDE ? 10 : S0, VS1 = WIDE ? 112 : S1, VZ = WIDE ? 1 : ZT, XF = WX + 30, YF = WY + 30, CT = [10.5, 26.5];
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
      groundQuad(VD0, VD1, WIDE ? VS0 - 6 : S0 - 4, VS1, 0, WIDE ? groundW : ground);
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
      if (WIDE) keep();
    }
    function groundW(x, y) {
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.5, y * 0.5);
      if (x >= WX && y >= WY && x <= XF + 1.2 && y <= YF + 1.2) {      // the ward: cobbles, trodden to earth away from the ring
        const d = Math.hypot(x - cx, y - cy); if (d < R + 3) return ground(x, y);
        if (T.fbm(x * 0.3 + 7, y * 0.3) > 0.5 + Math.max(0, R + 6 - d) * 0.12) return h2(tx >> 1, ty >> 1) < 0.06 ? T.cobble(x, y) : mul(T.dirt(x, y), 1.02); return T.cobble(x, y); }
      if (x > XF || y > YF) { const o = Math.max(x - XF, y - YF) - 1.2 + (n - 0.5) * 0.5;      // under the front curtain: a strip of bank, the moat, the wood
        if (o < 0.3) return mul(T.grass(x, y), 0.78); if (o < 2.9) return (o < 0.5 || o > 2.7 ? 0x4a9a98 : T.fbm(x * 1.6, y * 1.6) > 0.55 ? 0x2f7f86 : 0x286e7a) | FWA; return mul(B.flora.deepFloor(x, y), o < 3.6 ? 0.85 : 0.6); }
      if (x < WX && y > 18.4) {      // the great court: flags, a round of paving at the fountain, four lawns
        const ax = Math.abs(x - CT[0]), ay = Math.abs(y - CT[1]), dc = Math.hypot(x - CT[0], y - CT[1]);
        if (dc < 3.5) return mul(T.radial(x, y, CT[0], CT[1]), 1.02); if (ax > 0.9 && ay > 0.9 && ax < 7.2 && ay < 6.6 && dc > 4.1) return ax < 1.05 || ay < 1.05 || ax > 7.05 || ay > 6.45 ? 0x8a857c : T.grass(x, y);
        const X = Math.floor(x * 16), Y = Math.floor(y * 16), row = Math.floor(Y / 9), off = (h2(row, 5) * 14) | 0, lx = ((X + off) % 15 + 15) % 15, ly = ((Y % 9) + 9) % 9; if (lx === 0 || ly === 0) return 0x7e786e; return mul(0xa8a092, 0.9 + h2(Math.floor((X + off) / 15), row) * 0.16 + (h2(tx, ty) < 0.05 ? -0.08 : 0)); }
      const o = WY - 1.2 - y; if (o < 2.6 + n * 1.5 && x > WX - 1) return mul(T.grass(x, y), 0.9); return mul(B.flora.deepFloor(x, y), 0.62);
    }
    function keep() {
      const F = B.flora, tint = 0x9e988c, st = sd => ({ mat: 'stone', seed: sd, tint }), L = 17.5, HH = 4.2, E1 = 45, near = (x, y, r) => placed.some(p => Math.hypot(p[0] - x, p[1] - y) < r), placed = [];
      const mer = (axis, c, a0, a1) => { for (let a = a0; a < a1 - 0.5; a += 1.72) if (axis === 'x') B.box(a, c, HH, 0.86, 0.3, 0.55, { side: T.facade, P: st(5) }); else B.box(c, a, HH, 0.3, 0.86, 0.55, { side: T.facade, P: st(5) }); };
      const tower = (x, y, r, h, cap, sd) => { B.cyl(x, y, 0, r, h, 16, T.facade, { P: st(sd), top: T.cobble }); B.cyl(x, y, h, r + 0.2, 0.45, 16, T.facade, { P: st(sd + 1), top: T.cobble }); if (cap) { B.cone(x, y, h + 0.45, r + 0.42, cap, 16, T.roof, { P: { pal: T.ROOF_SLATE, seed: sd } }); B.box(x - 0.03, y - 0.03, h + 0.45 + cap - 0.1, 0.06, 0.06, 0.9, { side: T.flat(0x3a3a44), noShadow: true }); Q([x + 0.03, y, h + cap + 0.75], [0.8, 0, 0], [0, 0, 0.45], flagTex(0x3a4f9a, 0xe8c84a), { n: [0, 1, 0], cut: true, noShadow: true }); } };
      const banner = (c, c2) => (s, t, q) => { const X = Math.floor(s * U), Y = Math.floor(t * V), Ht = Math.round(q.vl * V), Wt = Math.round(q.ul * U); if (Y < 6 && Math.abs(X - Wt / 2) > Y * Wt / 12) return -1; if (Y > Ht - 3) return 0x5a4030; return mul(Math.abs(Y - Ht * 0.6) < 4 ? c2 : c, 0.92 + h2(X >> 2, Y >> 2) * 0.1 - (X % 9 === 0 ? 0.08 : 0)); };
      const win = (x, y, w, h) => ({ k: 'awin', x, y, w: w || 12, h: h || 22, lit: false, box: false });
      /* the curtain runs on, to a capped tower on each side */
      B.box(WX + L, WY - 1.2, 0, E1 - WX - L, 1.2, HH, { side: T.facade, P: st(15), top: T.cobble }); B.box(WX - 1.2, WY + L, 0, 1.2, E1 - WY - L, HH, { side: T.facade, P: st(17), top: T.cobble });
      mer('x', WY - 0.3, WX + 0.4 + 17.2, E1); mer('y', WX - 0.3, WY + 0.4 + 17.2, E1);
      tower(WX + 17.4, WY - 0.5, 1.8, HH + 1.6, 4.2, 21); tower(WX - 0.5, WY + 17.4, 1.8, HH + 1.6, 4.2, 23);
      for (const u of [20.4, 23.4]) { Q([WX + u, WY + 0.03, 1.5], [0.9, 0, 0], [0, 0, 2.1], banner(0x3a4f9a, 0xe8c84a), { n: [0, 1, 0], cut: true, noShadow: true }); Q([WX + 0.03, WY + u + 0.9, 1.5], [0, -0.9, 0], [0, 0, 2.1], banner(0x3a4f9a, 0xe8c84a), { n: [1, 0, 0], cut: true, noShadow: true }); }
      /* the front of the ward: curtain, gate, the corner tower whose cap comes up into the picture */
      B.box(XF, 28, 0, 1.2, YF + 1.2 - 28, HH, { side: T.facade, P: st(31), top: T.cobble });
      B.box(28, YF, 0, XF - 28, 1.2, HH, { side: T.facade, P: st(33), Py: Object.assign(st(33), { feats: [{ k: 'door', x: 0.42, w: 36, h: 70, trim: 0xa8a294 }] }), top: T.cobble });
      mer('y', XF + 0.9, 28.2, YF); mer('x', YF + 0.9, 28.2, XF); tower(XF + 0.5, YF + 0.5, 2.1, HH + 1.8, 4.8, 35);
      /* the barracks, east of the ring */
      { const x = 41.6, y = 24.4, w = 8.6, d = 6;
        B.box(x, y, 0, w, d, 3.4, { side: T.facade, Px: Object.assign(st(41), { feats: [win(0.25, 44), win(0.75, 44)] }), Py: Object.assign(st(43), { feats: [{ k: 'door', x: 0.3, w: 20, h: 46, trim: 0xa8a294 }, win(0.1, 60), win(0.55, 60), win(0.75, 60), win(0.93, 60)] }), noTop: true });
        B.gable(x, y, 3.4, w, d, 2.5, 'x', { P: { pal: T.ROOF_SLATE, seed: 4 }, GP: { mat: 'stone', seed: 44, tint }, ov: 0.3 });
        B.box(x + 5.6, y + 3.4, 3.4, 0.6, 0.6, 2.9, { side: T.facade, P: { mat: 'stone', seed: 46, tint: 0x8a8278 } });
        for (const u of [1.0, 5.6]) Q([x + u, y + d + 0.03, 1.2], [0.7, 0, 0], [0, 0, 1.7], banner(0x3a4f9a, 0xe8c84a), { n: [0, 1, 0], cut: true, noShadow: true });
        B.barrel(x + 0.5, y + d + 0.5); B.barrel(x + 1.1, y + d + 0.7); B.crate(x + 6.6, y + d + 0.3); B.bench(x + 3.6, y + d + 0.5, 'x'); B.lantern('y', x + 3.3, y + d, 2.0); E.addLight(x + 3.3, y + d + 0.6, 1.9, 4, [1, 0.72, 0.36], 0.8); }
      /* the stables, west of it: three open stalls under red tile */
      { const x = 24.4, y = 41.6, w = 6, d = 8.4;
        B.box(x, y, 0, w, d, 2.7, { side: T.facade, Px: { mat: 'timber', seed: 61, plaster: 0xd8c8a0, beam: 0x4d3528, kinds: [0], feats: [{ k: 'open', x: 0.18, w: 34, h: 60 }, { k: 'open', x: 0.5, w: 34, h: 60 }, { k: 'open', x: 0.82, w: 34, h: 60 }] }, Py: st(63), noTop: true });
        B.gable(x, y, 2.7, w, d, 2.0, 'y', { P: { pal: T.ROOF_RED, seed: 6 }, GP: { mat: 'timber', seed: 64, plaster: 0xd8c8a0, beam: 0x4d3528 }, ov: 0.35 });
        B.box(x + w + 0.4, y + 1.2, 0, 0.6, 1.6, 0.42, { side: T.wood, P: { c: 0x6a4a34 }, top: (s, t) => (s > 0.08 && s < 0.52 && t > 0.08 && t < 1.52 ? T.water(s, t) : 0x7a5a40) });
        hay(x + w + 0.3, y + 4.2); hay(x + w + 0.3, y + 4.9); hay(x + w + 0.35, y + 4.5, 0.5); B.barrel(x + w + 0.5, y + 6.6); B.sack(x + w + 0.9, y + 7.3); }
      /* the smithy, the well, the pells, a cart */
      { const x = 44.6, y = 38.2;
        B.box(x, y, 0, 4.2, 3.8, 2.5, { side: T.facade, Px: Object.assign(st(71), { feats: [{ k: 'open', x: 0.5, w: 44, h: 62 }] }), Py: Object.assign(st(73), { feats: [win(0.5, 50)] }), noTop: true });
        B.gable(x, y, 2.5, 4.2, 3.8, 1.6, 'x', { P: { pal: T.ROOF_RED, seed: 8 }, GP: { mat: 'stone', seed: 74, tint }, ov: 0.3 }); B.box(x + 0.5, y + 0.5, 2.5, 0.7, 0.7, 2.6, { side: T.facade, P: { mat: 'stone', seed: 76, tint: 0x8a8278 } });
        B.box(x + 4.9, y + 1.5, 0, 0.5, 0.3, 0.5, { side: T.flat(0x3a3a44), top: T.flat(0x55555e) }); B.box(x + 4.8, y + 1.4, 0.5, 0.7, 0.5, 0.14, { side: T.flat(0x4a4a56), top: T.flat(0x6a6a76) }); B.barrel(x + 4.7, y + 2.8, 0, 0x5a4636);
        B.flames.push({ x: x + 4.25, y: y + 1.9, z: 0.5, s: 1.1 }); E.addLight(x + 4.8, y + 1.9, 0.9, 5, [1.0, 0.55, 0.22], 1.3); }
      { const x = 38.0, y = 33.5, wd = T.flat(0x5a4030); B.cyl(x, y, 0, 0.72, 0.7, 12, T.facade, { P: st(81), top: T.flat(0x2a4a56), inner: 0.72 }); B.box(x - 0.78, y - 0.05, 0, 0.1, 0.1, 1.8, { side: wd }); B.box(x + 0.68, y - 0.05, 0, 0.1, 0.1, 1.8, { side: wd });
        B.gable(x - 0.95, y - 0.5, 1.8, 1.9, 1.0, 0.5, 'x', { P: { pal: T.ROOF_RED, seed: 9 }, GP: { mat: 'timber', seed: 82, plaster: 0x6a4c36, beam: 0x4d3528 }, ov: 0.1 }); B.box(x + 1.0, y + 0.5, 0, 0.34, 0.34, 0.36, { side: T.wood, P: { c: 0x7a5a40 }, top: T.flat(0x2a4a56) }); }
      for (let i = 0; i < 4; i++) { const x = 33.4 + i * 1.15, y = 41.2 - i * 1.15; B.cyl(x, y, 0, 0.1, 1.45, 6, F.bark(0x5c4432), { top: T.flat(0x6a5038) }); B.box(x - 0.4, y - 0.04, 1.05, 0.8, 0.08, 0.08, { side: T.flat(0x6a4c36), noShadow: true }); E.blob([x, y, 1.5], 0.16, () => 0xc9b070, { f: E.F_NOAO }); }
      B.cart(34.6, 44.2); B.lamp(37.4, 35.4, 2.2); B.lamp(35.4, 37.4, 2.2); E.addLight(37.4, 35.4, 2.0, 4, [1, 0.72, 0.36], 0.6);
      B.tree(33.2, 47, { s: 1.5, pal: T.LEAF_G, n: 11 }); B.tree(47.4, 34.2, { s: 1.3, pal: T.LEAF_G, flowers: null, n: 10 }); B.bench(46.4, 35.9, 'x');
      for (const p of [[39.5, 46.5], [40.2, 47.1], [46.5, 46.2], [30.5, 38.5], [43.6, 43.4]]) B.barrel(p[0], p[1]); B.crate(39.4, 47.4); B.crate(46.6, 47); B.sack(31.2, 38.9); hay(42.2, 47.6); hay(43.3, 47.6); hay(42.7, 47.6, 0.5);
      /* beyond the west wall: the great court, closed by the north range */
      { const x = -8, y = 9, w = 26.2, d = 9.4, fy = [], fx = [];
        for (let i = 0; i < 9; i++) { fy.push({ k: 'awin', x: 0.3 + i * 0.075, y: 150, w: 16, h: 50, lit: false, box: false }, win(0.3 + i * 0.075, 56, 12, 26)); }
        for (let i = 0; i < 3; i++) fx.push({ k: 'awin', x: 0.25 + i * 0.25, y: 150, w: 16, h: 50, lit: false, box: false }, win(0.25 + i * 0.25, 56, 12, 26));
        B.box(x, y, 0, w, d, 7.2, { side: T.facade, Px: Object.assign(st(51), { band: 52, feats: fx }), Py: Object.assign(st(53), { band: 52, feats: fy }), noTop: true });
        B.gable(x, y, 7.2, w, d, 3.4, 'x', { P: { pal: T.ROOF_SLATE, seed: 5 }, GP: { mat: 'stone', seed: 54, tint }, ov: 0.3 });
        for (const u of [9.5, 14, 18.5]) Q([x + u, y + d + 0.03, 2.4], [0.9, 0, 0], [0, 0, 2.6], banner(0xa8322e, 0xe8c84a), { n: [0, 1, 0], cut: true, noShadow: true });
        B.fountain(CT[0], CT[1]); B.tree(5.5, 22.2, { s: 1.3, n: 10 }); B.tree(16.2, 22.4, { s: 1.2, n: 10 }); B.tree(4.6, 31.4, { s: 1.35, n: 10 }); B.lamp(13.2, 23.6, 2.3); B.lamp(8, 30.6, 2.3); B.bench(12.6, 30.4, 'x');
        for (const p of [[6.5, 23.5], [14, 23.3], [6.2, 29.6], [14.2, 29.4]]) B.flowers(p[0] - 1.6, p[1] - 0.5, p[0] + 1.6, p[1] + 0.5, 0.02, 26, (p[0] * 7) | 0, 1.4); }
      /* the wood outside: light trees on the bank under the east wall, then the forest; and the same beyond the moat in front */
      for (let i = 0; i < 2600; i++) { const d = -26 + h2(i, 5001) * 50, s = -4 + h2(i, 5002) * 66, [x, y] = W2(d, s), r = h2(i, 5003), k = h2(i, 5004);
        if (!(y < 18.3 && (x > 18.9 || y < 8.3)) || s < VS0 - 16 || near(x, y, y > 14.5 ? 1.5 : 1.12)) continue; placed.push([x, y]);
        if (y > 14.5) B.tree(x, y, { s: 1.0 + k * 0.5, pal: r < 0.5 ? T.LEAF_G : T.LEAF_Y, flowers: null, n: 9 }); else if (r < 0.4) F.pine(x, y, 0, 1.1 + k * 0.7); else B.tree(x, y, { s: 1.4 + k * 0.7, pal: T.LEAF_D, flowers: null, n: 10 }); }
      for (let i = 0; i < 1500; i++) { const d = -24 + h2(i, 5101) * 48, s = 74 + h2(i, 5102) * 44, [x, y] = W2(d, s), r = h2(i, 5103), k = h2(i, 5104), o = Math.max(x - XF, y - YF);
        if (o < 5.2 || near(x, y, 1.15) || (o < 8 && h2(i, 5105) > (o - 5) * 0.3)) continue; placed.push([x, y]); const sm = o < 9 ? 0.7 : 1;
        if (r < 0.35) F.pine(x, y, 0, (1.1 + k * 0.7) * sm); else B.tree(x, y, { s: (1.3 + k * 0.8) * sm, pal: r < 0.5 ? T.LEAF_G : T.LEAF_D, flowers: null, n: 10 }); }
      for (let i = 0; i < 40; i++) { const u = h2(i, 5201) * 34, sd = i & 1, x = sd ? XF + 4.3 : 20 + u, y = sd ? 20 + u : YF + 4.3; if (x - y > 22 || y - x > 22) continue; reeds(x - 0.3, y, 0.7, 0.6 + h2(i, 5202) * 0.4, i); }
    }
    return { id: 'yard', name: 'The Drill Ground, Harrow Keep', wall: 'INTO THE FENCE', wide: WIDE, view: { d0: VD0, d1: VD1, s0: VS0, s1: VS1, z: VZ }, bounds: bandBounds(VD0, VD1, WIDE ? VS0 - 14 : S0 - 4, WIDE ? VS1 + 2 : S1, 0, WIDE ? 12 : ZT),
      light: { amb: [0.46, 0.5, 0.6], sun: [0.96, 0.84, 0.58], lamp: 0.2 }, paths, locate, build, start: [cx + 1.2, cy + 2.6, -2.3], exit: [cx, cy, 0.1],
      spots: { centre: [cx, cy], bryn: [cx - 3.9, cy - 4.4], R } };
  })();
  /* =====================================================================
   *  Small places: a road, a clearing, something to fight over. Cheap to bake.
   * ===================================================================== */
  function place(o) {
    const D0 = o.D0 || -17, D1 = o.D1 || 17, S0 = o.S0 || 43, S1 = o.S1 || 66.5, ZT = o.ZT || 7;
    const paths = o.paths.map(toWorld), locate = locator(paths), sp = {}, placed = [];
    for (const k in o.spots) sp[k] = W2(o.spots[k][0], o.spots[k][1]);
    const hides = (x, y, hgt) => { for (let k = 0.9; k < hgt; k += 0.5) if (locate(x - k, y - k)[3] < 0.4) return true; return false; };
    const ctx = { D0, D1, S0, S1, locate, paths, sp, hides, locT: locator([paths[0]]) };
    ctx.scatter = (n, seed, fn) => { for (let i = 0; i < n; i++) { const d = D0 + 0.5 + h2(i, seed) * (D1 - D0 - 1), s = S0 - 5 + h2(i, seed + 1) * (S1 - S0 + 4.5), w = W2(d, s); fn(w[0], w[1], d, s, h2(i, seed + 2), i, locate(w[0], w[1])[3]); } };
    // trees wherever they will not stand in front of the fighting
    ctx.woods = (n, seed, kind, clear, keep) => ctx.scatter(n, seed, (x, y, d, s, r, i, m) => {
      if (m < (clear || 1.2) || (keep && keep(x, y, d, s)) || hides(x, y, 5.2) || placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 1.25)) return; placed.push([x, y]);
      const F = B.flora, k = h2(i, seed + 5);
      if (kind === 'pine') F.pine(x, y, 0, 0.9 + k * 0.5); else if (kind === 'wind') F.windTree(x, y, 0, 0.9 + k * 0.5);
      else if (r < 0.3) F.pine(x, y, 0, 1.0 + k * 0.5); else if (r < 0.42) F.birch(x, y, 1.0 + k * 0.3); else if (r < 0.5 && kind === 'deep') F.giant(x, y, 0.8 + k * 0.25);
      else B.tree(x, y, { s: 1.25 + k * 0.5, pal: [T.LEAF_D, T.LEAF_G, T.LEAF_D, T.LEAF_Y][i & 3], flowers: null, n: 10 });
    });
    ctx.low = (n, seed, fn) => ctx.scatter(n, seed, (x, y, d, s, r, i, m) => { if (m < 0.3 || placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 0.6)) return; fn(x, y, r, i, d, s, m); });
    const st = W2(o.start[0], o.start[1]), ex = W2((o.exit || o.start)[0], (o.exit || o.start)[1]);
    /* The surround (o.wide): the place is baked well past the ground that is played on, so that the screen never shows where the world
     * stops.  Behind and to the sides the wood closes in; in front stand big trees whose crowns come up into the bottom of the picture;
     * the road runs on out of sight.  Nothing of it can be walked: the paths are the same.  window.ADV_DIORAMA = 1 keeps the old frame.
     * wide: true is a broadleaf wood.  Or an object, every field optional:
     *   side, back, front   margins in d / s units (8, 9, 15);  trees, low   how many points are tried (1150, 900);  dense   0..2 multiplier
     *   tree(x, y, { front, back, r, k, i, d, s, e }, ctx)   plant this place's own tall thing here (return false to have the default)
     *   under(x, y, { r, i, d, s, e }, ctx)                  the same for the understorey
     *   keep(x, y, d, s, low)                                true = leave this spot bare (a river running on, a field, a cliff)
     *   hgt(front)                                           how tall the tall things are, for the test that keeps them off the fighting
     *   floor(colour, k, dapple, x, y)                       the ground under the surround (k 0..1 how deep in; default shade and light pools)
     *   after(ctx, { tall, near, edgeOf, placed, VD0, VD1, VS0, VS1 })   set pieces, once the scatter is done
     *   before(ctx, { ..., clear(x, y, r) })                 set pieces before the scatter; clear() keeps the scatter off a circle
     *   water(colour, k, dapple, x, y)                       like floor, for ground that carries a flag (water), which floor never sees
     * The zone's own ground() and build() can read ctx.wide (true when the surround is baked), ctx.V = { D0, D1, S0, S1 } (the baked
     * band), ctx.edge(d, s) (the e below), ctx.sky and ctx.frost(colour, x, y) (the snow that the ground gets, for things off the ground).
     * e is how deep into the surround a point is (0 at the played ground, 1 at the edge of the bake).  o.ground is called for the whole
     * baked ground, so a river or a road written as a formula runs on by itself. */
    const WD = o.wide && !window.ADV_DIORAMA ? Object.assign({ side: 8, back: 9, front: 15, trees: 1150, low: 900 }, o.wide === true ? {} : o.wide) : null;
    const VD0 = D0 - (WD ? WD.side : 0), VD1 = D1 + (WD ? WD.side : 0), VS0 = S0 - (WD ? WD.back : 0), VS1 = S1 + (WD ? WD.front : 0);
    const edgeOf = (d, s) => WD ? Math.max(0, (D0 - d) / WD.side, (d - D1) / WD.side, (S0 - 4 - s) / (WD.back + 2), (s - S1 + 3) / (WD.front + 3)) : 0;
    if (WD) { const P0 = o.paths[0].slice(), a = P0[0], z = P0[P0.length - 1]; if (a[0] < D0 + 2.5) P0.unshift([VD0 - 3, a[1] + 0.8, a[2]]); if (z[0] > D1 - 2.5) P0.push([VD1 + 3, z[1] + 0.8, z[2]]); ctx.locT = locator([toWorld(P0)]); }
    ctx.wide = !!WD; ctx.V = { D0: VD0, D1: VD1, S0: VS0, S1: VS1 }; ctx.edge = edgeOf;
    ctx.frost = (c, x, y) => ctx.snow && c > 0 && c <= 0xffffff && T.fbm(x * 0.8 + 9, y * 0.8) > 0.44 ? mix(c, h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5 ? 0xb4bcc8 : 0xa8b0be, 0.86) : c;
    function surround() {
      const clears = [], cleared = (x, y) => clears.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2]);
      const F = B.flora, pals = [T.LEAF_D, T.LEAF_G, T.LEAF_D, T.LEAF_Y, T.LEAF_G, T.LEAF_D], near = (x, y, r) => placed.some(p => Math.hypot(p[0] - x, p[1] - y) < r);
      const overRoad = (x, y, h) => { for (let k = 0.6; k < h; k += 0.5) { const q = ctx.locT(x - k, y - k); if (q[3] + q[2] < 1.25) return true; } return false; };      // the road is seen running out of the picture
      const tall = (x, y, h) => hides(x, y, h) || hides(x + 1.1, y - 1.1, h) || hides(x - 1.1, y + 1.1, h) || overRoad(x, y, h * 0.8) || overRoad(x + 0.9, y - 0.9, h * 0.8) || overRoad(x - 0.9, y + 0.9, h * 0.8);
      const tools = { tall, near, edgeOf, placed, VD0, VD1, VS0, VS1, clear: (x, y, r) => clears.push([x, y, r]) }; if (WD.before) WD.before(ctx, tools);
      for (let i = 0; i < WD.trees; i++) { const d = VD0 - 1 + h2(i, 4001) * (VD1 - VD0 + 2), s = VS0 - 6 + h2(i, 4002) * (VS1 - VS0 + 8), e = edgeOf(d, s), w = W2(d, s), x = w[0], y = w[1], r = h2(i, 4003), k = h2(i, 4004);
        if (e <= 0.04 || h2(i, 4005) > (0.3 + e * 1.1) * (WD.dense === undefined ? 1 : WD.dense)) continue; const road = ctx.locT(x, y); if (road[3] < 1.5 || locate(x, y)[3] < 2.2 || (WD.keep && WD.keep(x, y, d, s))) continue;
        const front = s > S1 - 3, hgt = WD.hgt ? WD.hgt(front) : front ? 9 : 6.4; if (tall(x, y, hgt) || near(x, y, front ? 1.7 : 1.15) || cleared(x, y)) continue; placed.push([x, y]);
        if (WD.tree && WD.tree(x, y, { front, back: s < S0 - 3, r, k, i, d, s, e }, ctx) !== false) continue;
        if (front) { if (r < 0.16) F.pine(x, y, 0, 1.35 + k * 0.5); else B.tree(x, y, { s: 1.65 + k * 0.75, pal: pals[i % 6], flowers: null, n: 12 }); }
        else if (s < S0 - 3) { if (r < 0.34) F.pine(x, y, 0, 1.15 + k * 0.6); else if (r < 0.5) F.giant(x, y, 0.8 + k * 0.3); else if (r < 0.58) F.birch(x, y, 1.1 + k * 0.3); else B.tree(x, y, { s: 1.45 + k * 0.7, pal: pals[i % 6], flowers: null, n: 11 }); }
        else { if (r < 0.26) F.pine(x, y, 0, 1.0 + k * 0.6); else if (r < 0.38) F.birch(x, y, 1.0 + k * 0.35); else B.tree(x, y, { s: 1.3 + k * 0.7, pal: pals[i % 6], flowers: null, n: 10 }); } }
      // the understorey: fern, bush, flowers and stones, thick at the foot of the trees and thinning toward the open ground
      for (let i = 0; i < WD.low; i++) { const d = VD0 + h2(i, 4101) * (VD1 - VD0), s = VS0 + h2(i, 4102) * (VS1 - VS0), e = edgeOf(d, s), w = W2(d, s), x = w[0], y = w[1], r = h2(i, 4103);
        if (e <= 0 || h2(i, 4105) > 0.35 + e || ctx.locT(x, y)[3] < 0.35 || locate(x, y)[3] < 0.5 || near(x, y, 0.5) || cleared(x, y) || (WD.keep && WD.keep(x, y, d, s, true))) continue;
        if (WD.under && WD.under(x, y, { r, i, d, s, e }, ctx) !== false) continue;
        if (r < 0.36) F.fern(x, y, 0.55 + r); else if (r < 0.62) B.bush(x, y, { s: 0.75 + r * 0.9, pal: pals[i % 6], flowers: i % 5 ? null : undefined, noBlock: true }); else if (r < 0.84) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.25); else if (r < 0.93) F.boulder(x, y, 0.16 + r * 0.16); else F.stump(x, y); }
      if (WD.after) WD.after(ctx, tools);
    }
    return { id: o.id, name: o.name, wall: o.wall || 'INTO THE HEDGE', small: true, wide: !!WD, view: { d0: VD0, d1: VD1, s0: VS0, s1: VS1, z: ZT }, bounds: bandBounds(VD0, VD1, VS0 - 6, VS1, 0, ZT),
      light: o.light || { amb: [0.44, 0.5, 0.56], sun: [1.0, 0.88, 0.6] }, sky: o.sky, paths, locate, start: [st[0], st[1], o.start[2] === undefined ? -0.6 : o.start[2]], exit: [ex[0], ex[1], 1.5], spots: sp,
      build(obst) { placed.length = 0; ctx.obst = obst; ctx.ob = (x, y, r, e) => obst.push(Object.assign({ x, y, r }, e || {})); ctx.night = /night/.test(this.sky || ''); ctx.snow = /snow/.test(this.sky || ''); ctx.sky = this.sky || '';
        groundQuad(VD0, VD1, VS0 - (WD ? 22 : 6), VS1, 0, (x, y) => { if (!WD && x + y < S0 - 6.5) return -1; let c = o.ground(x, y, ctx);
          if (WD && c > 0 && c <= 0xffffff) { const e = edgeOf(x - y, x + y); if (e > 0) { const dap = T.fbm(x * 0.55 + 3, y * 0.55), k = Math.min(1, e * 1.6); c = WD.floor ? WD.floor(c, k, dap, x, y) : mul(c, 1 - k * (dap > 0.56 ? 0.1 : dap > 0.47 ? 0.3 : 0.42)); } }
          else if (WD && WD.water && c > 0xffffff) { const e = edgeOf(x - y, x + y); if (e > 0) c = WD.water(c, Math.min(1, e * 1.6), T.fbm(x * 0.55 + 3, y * 0.55), x, y); }      /* under the trees: shade, with pools of light let through */
          return ctx.frost(c, x, y); }); o.build(ctx); if (WD) surround(); } };
  }
  function road(x, y, q, w) { const dt = q[3] + q[2], ww = w + T.fbm(x * 0.6, y * 0.6) * 0.35; if (dt > ww) return 0; const c = T.dirt(x, y); return Math.abs(dt - w * 0.45) < 0.06 ? mul(c, 0.84) : dt > ww - 0.2 && h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5 ? 0 : mul(c, 0.94); }
  const reedTex = (s, t, q) => { const X = Math.floor(s * U), Y = Math.floor(t * V), Ht = q.vl * V, hh = Ht * (0.45 + h2(X, 7 + (q.P ? q.P.seed : 0)) * 0.55); if ((X + ((q.P ? q.P.seed : 0) | 0)) % 3 === 2 || Y > hh) return -1; return Y > hh - 4 && h2(X, 3) < 0.4 ? 0x6a4a30 : mul(h2(X, 1) < 0.5 ? 0x6a8a3e : 0x86a04a, 0.8 + Y / Ht * 0.3); };
  function reeds(x, y, w, h, seed, tex) { tex = tex || reedTex; Q([x, y, 0], [w, 0, 0], [0, 0, h], tex, { n: [0, 1, 0], cut: true, noShadow: true, P: { seed } }); Q([x + w * 0.5, y + 0.3, 0], [0, -w * 0.8, 0], [0, 0, h * 0.85], tex, { n: [1, 0, 0], cut: true, noShadow: true, P: { seed: seed + 3 } }); }
  function fence(x0, y0, x1, y1, h, c) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 1.1)); c = c || 0x6a5038;
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; B.box(x - 0.05, y - 0.05, 0, 0.1, 0.1, h, { side: T.flat(mul(c, 0.85)), noShadow: i % 2 === 1 });
      if (i < n) { const xb = x0 + (x1 - x0) * (i + 1) / n, yb = y0 + (y1 - y0) * (i + 1) / n; for (const zz of [h * 0.45, h * 0.82]) B.taper(x, y, zz, 0.035, xb, yb, zz + (h2(i, 3) - 0.5) * 0.06, 0.035, 4, T.flat(c), { noShadow: true }); } } }
  function hay(x, y, z) { B.box(x, y, z || 0, 1.0, 0.6, 0.5, { side: (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V); return Y === 8 || Y === 9 ? 0x8a6a3c : mul(0xd2b45c, 0.86 + h2(X, Y >> 1) * 0.22); }, top: (s, t) => mul(0xdcc070, 0.88 + h2(Math.floor(s * U), Math.floor(t * U) >> 1) * 0.2) }); }
  function deadTree(x, y, s, sd, bk) { bk = bk || B.flora.bark(0x5a5048); B.taper(x, y, 0, 0.24 * s, x + 0.1 * s, y - 0.05 * s, 1.5 * s, 0.13 * s, 7, bk); B.taper(x + 0.1 * s, y - 0.05 * s, 1.5 * s, 0.13 * s, x + 0.3 * s, y - 0.2 * s, 3.0 * s, 0.05 * s, 6, bk);
    for (let i = 0; i < 4; i++) { const a = h2(sd, i) * TAU, z0 = (1.2 + i * 0.4) * s, L = (0.6 + h2(sd, i + 9) * 0.7) * s; B.taper(x + 0.1 * s, y - 0.05 * s, z0, 0.07 * s, x + Math.cos(a) * L, y + Math.sin(a) * L, z0 + L * 0.7, 0.02 * s, 5, bk, { noShadow: true }); } }
  function cottage(ctx, d, s, w, dd, o) { const c = W2(d, s), x = c[0] - w / 2, y = c[1] - dd / 2;
    B.house(Object.assign({ x, y, w, d: dd, floors: 1, axis: 'x', seed: 3, jetty: 0.1, roof: T.ROOF_BROWN, fy: [{ k: 'door', x: 0.32, w: 15, h: 34 }, { k: 'win', x: 0.74, y: 18, w: 13, h: 16 }], fx: [{ k: 'win', x: 0.5, y: 18, w: 13, h: 16 }] }, o || {}));
    ctx.ob(c[0], c[1], Math.max(w, dd) * 0.62); return c; }
  const flagTex = (c, c2) => (s, t, q, a, b) => { if (a > 0.82 && Math.abs(b - 0.5) < (a - 0.82) * 2.6) return -1; return mul(Math.abs(b - 0.5) < 0.16 ? c2 : c, 0.9 + h2(Math.floor(s * U) >> 2, Math.floor(t * V) >> 2) * 0.12); };
  function pennon(x, y, h, c, c2) { B.box(x - 0.04, y - 0.04, 0, 0.08, 0.08, h, { side: T.flat(0x5a4030), noShadow: true }); Q([x + 0.04, y, h - 0.75], [0.95, 0, 0], [0, 0, 0.7], flagTex(c, c2), { n: [0, 1, 0], cut: true, noShadow: true }); }

  /* ---------- pieces for the surrounds: country that is seen and never walked ---------- */
  const fade = (tex, c, k) => k <= 0.01 ? tex : function () { const v = tex.apply(null, arguments); return v < 0 ? v : mix(v & 0xffffff, c, k) | (v & 0x7f000000); };      // into mist, into distance
  const WILLOW = T.pal(['#8aa860', '#9ab86a', '#7a9a58', '#a8c078', '#6e8e50']), HEDGE = T.pal(['#2f6238', '#356e3a', '#3d7a40', '#2a5a36', '#44763a']), GORSE = T.pal(['#e8c83a', '#f4dc5a', '#d9b02a']);
  const psd = (x, y) => ((x * 131 + y * 71) | 0) & 0xffff;
  // a pollard willow: a short fat bole, a knuckle, and a head of pale shoots that hang
  function willow(x, y, s, mc, mk) { const sd = psd(x, y), bk = fade(B.flora.bark(0x5a4a3a), mc, mk || 0), tex = fade(T.leaves(WILLOW, null, 0), mc, mk || 0), h = 1.2 * s, kx = x + 0.08 * s, ky = y - 0.05 * s, kc = mix(0x5a4a3a, mc || 0, mk || 0);
    B.taper(x, y, 0, 0.38 * s, kx, ky, h, 0.28 * s, 8, bk); E.blob([kx, ky, h + 0.05 * s], 0.4 * s, () => kc, { seed: sd });
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU * 2 + h2(sd, i) * 0.6, q = i < 9 ? h2(sd + 1, i) * 0.5 : 0.5 + h2(sd + 1, i) * 0.5, rr = (0.3 + q * 1.15) * s; E.blob([kx + Math.cos(a) * rr, ky + Math.sin(a) * rr, h + (0.95 - q * q * 1.5 + h2(sd + 2, i) * 0.2) * s], (0.42 - q * 0.14 + h2(sd + 3, i) * 0.1) * s, tex, { seed: sd + i * 3 }); }
    E.blob([kx, ky, h + 0.95 * s], 0.55 * s, tex, { seed: sd + 50 }); }
  function hedge(x0, y0, x1, y1, h, seed, pal, fl) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / (h * 0.5))), tex = T.leaves(pal || HEDGE, fl || null, fl ? 0.08 : 0);
    for (let i = 0; i <= n; i++) { const u = i / n, k = h2(i, seed); E.blob([x0 + (x1 - x0) * u + (k - 0.5) * 0.12, y0 + (y1 - y0) * u + (h2(i, seed + 1) - 0.5) * 0.12, h * (0.42 + k * 0.2)], h * (0.5 + h2(i, seed + 2) * 0.16), tex, { seed: seed * 7 + i }); } }
  function drystone(x0, y0, x1, y1, h, seed, z) { const F = B.flora, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 0.36));
    for (let i = 0; i <= n; i++) { const u = i / n, k = h2(i, seed), hh = h * (k < 0.08 ? 0.35 : 0.8 + k * 0.3); B.box(x0 + (x1 - x0) * u - 0.2, y0 + (y1 - y0) * u - 0.2, z || 0, 0.4, 0.4, hh, { side: F.rockTex, P: { seed: seed + i }, top: T.flat(k < 0.5 ? 0x8a857c : 0x7c776e), noShadow: (i & 1) === 1 }); } }
  /* Natural rock for moors and fells: massive weathered gritstone.  No courses: big soft patches of colour, a few wandering bedding
   * planes that start and stop, runnels, lichen.  o.cap(X, Y) is what grows (or lies) over the brow; o.sn puts snow on the ledges. */
  const GRIT = T.pal(['#8a8276', '#7c756a', '#989082', '#6e685e', '#a49a88', '#847a6c']), LICHEN = [0x9a9a5a, 0x7a8a4a, 0xa8a078];
  const capGreen = (X, Y) => h2(X >> 1, Y >> 1) < 0.5 ? 0x5a7a3a : h2(X, Y + 3) < 0.25 ? 0x8a54c0 : 0x4e6a34, capSnow = (X, Y) => h2(X >> 1, Y >> 1) < 0.62 ? 0xdfe6ee : 0xc4cedc;
  function grit(o) { o = o || {}; const PAL = o.pal || GRIT, cap = o.cap === undefined ? (o.sn ? capSnow : capGreen) : o.cap, cd = o.capDepth || 5, sn = o.sn;
    return function (s, t, q) {
      const sd = ((q.P && q.P.seed) | 0) * 37, X = Math.floor(s * U) + sd, Y = Math.floor(t * V), Ht = Math.round(q.vl * V);
      if (cap && Ht - Y - T.vn(X * 0.21, 9) * cd * 1.6 < cd * 0.5) return cap(X, Y);
      const n = T.fbm(X * 0.016, Y * 0.026 + sd); let c = PAL[Math.min(PAL.length - 1, Math.max(0, ((n * 1.5 - 0.25) * PAL.length) | 0))];
      let f = 0.9 + h2(X >> 1, Y >> 1) * 0.1 + (T.fbm(X * 0.07 + 5, Y * 0.07) - 0.5) * 0.3;
      const yy = Y + T.vn(X * 0.022, 3) * 16 + T.vn(X * 0.09, 8) * 4, bed = T.vn(7.3, yy * 0.11), on = T.vn(X * 0.03 + 11, Math.floor(yy * 0.11) * 3.7) > 0.3;
      if (on && bed > 0.8) f *= 0.58; else if (on && bed > 0.7) { if (sn) return capSnow(X, Y); f *= 0.84; } else if (bed < 0.16) f *= 1.1;
      const cr = T.vn((X + T.vn(Y * 0.045, 5) * 9) * 0.1, 17 + Math.floor(yy * 0.03)); if (cr > 0.9) f *= 0.6; else if (cr > 0.84) f *= 0.86;
      const m = T.fbm(X * 0.05 + 30, Y * 0.05); if (m > 0.62 && h2(X >> 1, Y >> 1) < (m - 0.6) * 3.5) c = mix(c, LICHEN[(h2(X >> 2, Y >> 2) * 3) | 0], 0.6);
      return mul(c, f * (0.76 + 0.24 * Math.min(1, Y / 14)));
    };
  }
  // the top of a rock: bare stone with turf and heather in the hollows, or snow
  const gritTop = sn => (x, y) => { const X = Math.floor(x * U), Y = Math.floor(y * U), n = T.fbm(x * 1.4 + 2, y * 1.4); if (sn) return n > 0.3 ? capSnow(X, Y) : 0x9a968e;
    return n > 0.52 && h2(X >> 1, Y >> 1) < (n - 0.48) * 6 ? capGreen(X, Y) : mul(GRIT[(T.fbm(x * 0.7, y * 0.7 + 4) * 5.9) | 0], 1.08 + h2(X >> 1, Y >> 1) * 0.08); };
  const gritBlob = (sd, sn) => (dx, dy, ix, iy) => { if (dy < -0.32 + (h2((ix + sd) >> 2, iy >> 2) - 0.5) * 0.5) { if (sn) return capSnow(ix, iy); if (sd & 1) return capGreen(ix, iy); }
    return mul(GRIT[(h2((ix + sd) >> 3, (iy + (ix >> 1)) >> 3) * GRIT.length) | 0], 0.95 + h2(ix >> 1, iy >> 1) * 0.1); };
  // a crag: one rounded, weathered mass.  An irregular many-sided prism that leans and narrows a little; o = { tex, top, n, tk, stretch }
  function crag(x, y, z, r, h, sd, o) { o = o || {}; const n = o.n || 9, tex = o.tex || grit(o), top = o.top || gritTop(o.sn), ex = 1 + (h2(sd, 77) - 0.5) * (o.stretch === undefined ? 0.7 : o.stretch), tk = o.tk || 0.8 + h2(sd, 78) * 0.14;
    const lx = (h2(sd, 79) - 0.5) * r * 0.3, ly = (h2(sd, 80) - 0.5) * r * 0.3, bs = [], ts = [], P = { seed: sd & 255 }; let s0 = 0, X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
    for (let i = 0; i < n; i++) { const a = 2.35619 - (i + (h2(sd, 40 + i) - 0.5) * 0.5) / n * TAU, rr = r * (0.74 + h2(sd, i) * 0.46), cx = Math.cos(a) * rr * ex, cy = Math.sin(a) * rr / ex; bs.push([x + cx, y + cy, z]);
      const p = [x + lx + cx * tk, y + ly + cy * tk, z + h]; ts.push(p); X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Y0 = Math.min(Y0, p[1]); Y1 = Math.max(Y1, p[1]); }
    for (let i = 0; i < n; i++) { const b0 = bs[i], b1 = bs[(i + 1) % n], t0 = ts[i], t1 = ts[(i + 1) % n], ux = b1[0] - b0[0], uy = b1[1] - b0[1], L = Math.hypot(ux, uy) || 1e-6, vis = (ux - uy) / L > -0.05, k = Math.hypot(h, r * (1 - tk));
      const op = { P, n: vis ? [-uy / L * h / k, ux / L * h / k, r * (1 - tk) / k] : undefined, tri: true, shadowOnly: !vis, noShadow: o.noShadow }, a0 = s0;
      Q(b0, [ux, uy, 0], [t0[0] - b0[0], t0[1] - b0[1], h], (s, t, q, u, v) => tex(a0 + u * L, v * h, q, u, v), op);
      Q(t1, [t0[0] - t1[0], t0[1] - t1[1], 0], [b1[0] - t1[0], b1[1] - t1[1], -h], (s, t, q, u, v) => tex(a0 + (1 - u) * L, (1 - v) * h, q, u, v), Object.assign({}, op)); s0 += L; }
    const inside = (px, py) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = ts[i], b = ts[j]; if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    Q([X0, Y0, z + h], [X1 - X0, 0, 0], [0, Y1 - Y0, 0], (s, t) => inside(X0 + s, Y0 + t) ? top(X0 + s, Y0 + t) : -1, { n: [0, 0, 1], cut: true, noShadow: o.noShadow }); }
  function menhir(x, y, z, h, sd, tex, sn) { const lx = (h2(sd, 1) - 0.5) * 0.3, r = 0.2 + h * 0.07; B.taper(x, y, z, r, x + lx, y - lx * 0.5, z + h, r * 0.62, 5, tex || grit({ cap: null }), { P: { seed: sd } }); E.blob([x + lx, y - lx * 0.5, z + h - r * 0.2], r * 0.66, tex ? () => tex(0.5, 0.5, { P: { seed: sd }, vl: 1 }) : gritBlob(sd, sn), { f: E.F_NOAO }); }
  // a tor: rounded slabs of weathered rock lying on one another, a shoulder beside them and fallen stones round the foot
  function tor(x, y, z, s, sd, sn) { const tex = grit({ cap: sn ? capSnow : null, capDepth: 3, sn }), top = gritTop(sn); let zz = z, cx = x, cy = y, r = 1.08 * s;
    { const a = h2(sd, 60) * TAU; crag(x + Math.cos(a) * 1.0 * s, y + Math.sin(a) * 1.0 * s, z, 0.66 * s, (0.28 + h2(sd, 61) * 0.22) * s, sd + 50, { tex, top, n: 7 }); }
    for (let i = 0; i < 4; i++) { const hh = (0.32 + h2(sd + 2, i) * 0.3) * s * (i ? 1 : 1.3); crag(cx, cy, zz, r, hh, sd + i * 7, { tex, top, tk: 0.84 + h2(sd, 90 + i) * 0.12, stretch: 0.5 }); zz += hh;
      const nr = r * (0.68 + h2(sd + 3, i) * 0.16), k = Math.max(0, r * 0.84 - nr) * 0.9; cx += (h2(sd + 4, i) - 0.5) * 2 * k; cy += (h2(sd + 5, i) - 0.5) * 2 * k; r = nr; }
    if (h2(sd, 62) < 0.6) E.blob([cx, cy, zz + r * 0.25], r * 0.62, gritBlob(sd, sn));
    for (let i = 0; i < 6; i++) { const a = h2(sd + 9, i) * TAU, rr = (1.05 + h2(sd + 8, i) * 0.6) * s, br = (0.16 + h2(sd + 7, i) * 0.2) * s; E.blob([x + Math.cos(a) * rr, y + Math.sin(a) * rr, z + br * 0.4], br, gritBlob(sd + i, sn)); } }
  /* a scarp: land at z1(d) from sBack up to the line s = edge(d), ending in a rock face that follows the line (true diagonal faces, not
   * columns), with a turfed bank at the foot.  o = { d0, d1, step, edge, z0, z1, back | behind, side, top, bank, seed } */
  function scarp(o) { const st = o.step || 0.5, n = Math.ceil((o.d1 - o.d0) / st), ed = [], runs = [], bank = o.bank || 0, bw = o.bankW || 0.45; let run = null, s0 = 0;
    for (let i = 0; i <= n; i++) ed.push(o.edge(o.d0 + i * st));
    for (let i = 0; i < n; i++) { const da = o.d0 + i * st, a = W2(da, ed[i]), b = W2(da + st, ed[i + 1]), z1 = o.z1(da + st / 2), z0 = o.z0(da + st / 2);
      if (z1 > z0) { const ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy), nx = -uy / L, ny = ux / L, bk = Math.min(bank, (z1 - z0) * 0.4);
        Q([a[0], a[1], z0 + bk], [ux, uy, 0], [0, 0, z1 - z0 - bk], o.side, { n: [nx, ny, 0], s0, P: { seed: o.seed || 0 } });
        if (bk > 0) { const k = Math.hypot(bk, bw); Q([a[0], a[1], z0 + bk], [ux, uy, 0], [nx * bw, ny * bw, -bk], (s, t, q, u, v) => o.top(a[0] + ux * u + nx * bw * v, a[1] + uy * u + ny * bw * v), { n: [nx * bk / k, ny * bk / k, bw / k], noShadow: true }); }
        s0 += L; }
      if (!run || run.z !== z1) { run = { z: z1, i0: i, i1: i + 1 }; runs.push(run); } else run.i1 = i + 1; }
    for (const r of runs) { if (r.z <= 0 && !o.flat) continue; let sF = -1e9, sB = o.back; for (let i = r.i0; i <= r.i1; i++) sF = Math.max(sF, ed[i]); if (o.behind) { sB = 1e9; for (let i = r.i0; i <= r.i1; i++) sB = Math.min(sB, o.behind(o.d0 + i * st)); sB = Math.max(o.back, sB - 2); }
      if (sF <= sB) continue; const dA = o.d0 + r.i0 * st, dd = (r.i1 - r.i0) * st, ds = sF - sB, p = W2(dA, sB);
      Q([p[0], p[1], r.z], [dd / 2, -dd / 2, 0], [ds / 2, ds / 2, 0], (s, t, q, u, v) => { const f = r.i0 + u * (r.i1 - r.i0), i = Math.min(r.i1 - 1, Math.floor(f)), e = ed[i] + (ed[i + 1] - ed[i]) * (f - i), sv = sB + v * ds; if (sv > e) return -1; const d = dA + u * dd; return o.top((sv + d) / 2, (sv - d) / 2); }, { n: [0, 0, 1], cut: true }); } }
  function sheep(x, y, sd) { const k = h2(sd, 3) < 0.5 ? 1 : -1, w = () => 0xe4dcc8; for (const l of [-0.14, 0.14]) B.box(x + l - 0.03, y - 0.03, 0, 0.06, 0.06, 0.16, { side: T.flat(0x2a2428), noShadow: true });
    E.blob([x - 0.1, y, 0.3], 0.19, w, {}); E.blob([x + 0.1, y, 0.3], 0.19, w, {}); E.blob([x + 0.28 * k, y + 0.1, 0.36], 0.09, () => 0x2a2428, { f: E.F_NOAO }); }
  function horse(x, y, c, sd) { const dk = mul(c, 0.7); for (const l of [0.06, 0.74]) for (const m of [0.02, 0.22]) B.box(x + l, y + m, 0, 0.08, 0.08, 0.48, { side: T.flat(dk), noShadow: true });
    B.box(x, y, 0.46, 0.9, 0.32, 0.36, { side: T.flat(c), top: T.flat(mul(c, 1.12)) }); B.box(x + 0.74, y + 0.06, 0.74, 0.2, 0.2, 0.42, { side: T.flat(c), top: T.flat(dk) }); B.box(x + 0.8, y + 0.06, 1.02, 0.4, 0.2, 0.17, { side: T.flat(c), top: T.flat(mul(c, 1.12)) }); B.box(x - 0.05, y + 0.12, 0.3, 0.06, 0.08, 0.46, { side: T.flat(sd & 1 ? 0x2a2428 : dk), noShadow: true }); }
  const STRAW = (s, t) => mul(0xd2b45c, 0.84 + h2(Math.floor(s * U), Math.floor(t * V) >> 2) * 0.26);
  function stook(x, y) { B.cone(x, y, 0, 0.24, 0.62, 6, STRAW, {}); }
  function rick(x, y, s) { B.cyl(x, y, 0, 0.8 * s, 0.8 * s, 10, STRAW, {}); B.cone(x, y, 0.8 * s, 0.92 * s, 0.9 * s, 10, (a, b) => mul(STRAW(a, b), 0.9), {}); }
  function shed(x, y, w, d, h, axis, c, roof, sd) { B.box(x, y, 0, w, d, h, { side: T.wood, P: { c: c || 0x7a5636 }, noTop: true }); B.gable(x, y, h, w, d, Math.min(w, d) * 0.5, axis, { P: { pal: roof || T.ROOF_BROWN, seed: sd || 5 }, GP: { mat: 'timber', seed: (sd || 5) + 1 }, ov: 0.2 }); }
  function spoil(x, y, r, h, tex, sd) { B.cone(x, y, 0, r, h, 9, tex, {}); for (let i = 0; i < 7; i++) { const a = h2(sd, i) * TAU, rr = r * (0.55 + h2(sd + 1, i) * 0.6); B.box(x + Math.cos(a) * rr - 0.12, y + Math.sin(a) * rr - 0.1, 0, 0.24 + h2(sd + 2, i) * 0.2, 0.2 + h2(sd + 3, i) * 0.16, 0.12 + h2(sd + 4, i) * 0.16, { side: tex, top: T.flat(0xc4beb0), noShadow: true }); } }

  // the helpers the dungeon pieces (adv_rooms.js) are built with
  AdvZones.kit = { hlog, heart, place, road, reeds, fence, hay, deadTree, cottage, pennon, tent, campfire, torch, post, rockBlob, strata, shelf, groundQuad, bandBounds, toWorld, locator, canvasTex, fall };

  /* ---- 5. Thornby: a hamlet on the east road ---- */
  /* The surround: farmland in front (a pasture, a ploughed strip, wheat half cut and a green crop, parted by hedges, with a lane going
   * down between them to a field gate), a cottage and a barn where the road leaves at either side, and the wood behind and beyond. */
  AdvZones.hamlet = (function () { const lane = s => -2 + Math.sin((s - 60) * 0.22) * 1.4, HG = [-13.5, 11.5], F0 = 63.9, F1 = 77.6, SIDE = [W2(-22.5, 52.6), W2(23, 52.2), W2(20, 73)];
    const fieldOf = (d, s) => s < F0 || s > F1 ? -1 : d < HG[0] ? 0 : d < lane(s) - 0.9 ? 1 : d < lane(s) + 0.9 ? 4 : d < HG[1] ? 2 : 3;
    const yard = (x, y) => Math.min(Math.hypot(x - SIDE[0][0], y - SIDE[0][1]), Math.hypot(x - SIDE[1][0], y - SIDE[1][1])) < 3.4;
  return place({ id: 'hamlet', name: 'Thornby, on the East Road', wall: 'INTO THE WALL',
    wide: { front: 18, trees: 1350, low: 1000, keep: (x, y, d, s, low) => (s > F0 - 0.4 && s < F1 + 0.5) || (low && s > F1 + 1.2 && Math.abs(d + 1) < 13 && h2(Math.floor(x * 3), Math.floor(y * 3)) < 0.85),
      tree: (x, y, t) => t.front && (t.r > 0.24 || Math.abs(t.d + 1) < 12.5),      // the middle of the foreground is left open: it is farmland, and a crown hides the fields behind it
      floor(c, k, dap, x, y) { const d = x - y, s = x + y, f = fieldOf(d, s), tx = Math.floor(x * U), ty = Math.floor(y * U), r = h2(tx, ty);
        if (f === 0) return mul(c, 1.05); if (f === 4) return c;
        if (f === 1) { const row = Math.floor((d + 60) * 3.4) % 3; return mul(row === 0 ? 0x4e3c2a : row === 1 ? 0x644e38 : 0x5a4632, 0.9 + r * 0.2); }
        if (f === 2) { const cut = s > 69.4 + Math.sin(d * 0.8) * 0.5; return cut ? mul(Math.floor((s + 60) * 3) % 2 ? 0xb49a52 : 0x9c8646, 0.9 + r * 0.2) : mul(Math.floor(d * 6 + s * 2) % 3 ? 0xd8b84e : 0xc4a23e, 0.86 + r * 0.26); }
        if (f === 3) { const row = Math.floor((s + 60) * 2.6) % 3; return row === 0 ? mul(0x5a4632, 0.9 + r * 0.2) : h2(tx >> 2, ty >> 2) < 0.6 ? 0x4a8a3a : 0x3e7a34; }
        if (s > F1 + 0.5 && Math.abs(d + 1) < 15) { const sw = Math.floor((s + d * 0.25) * 1.6) % 4; return mul(sw === 0 ? mix(c, 0xb8b060, 0.45) : c, (Math.abs(d + 1) > 12 ? 1 - (Math.abs(d + 1) - 12) * 0.1 : 1) * (0.94 + r * 0.1)); }      // the hay meadow below the bottom hedge, lying in swathes
        return yard(x, y) ? c : mul(c, 1 - k * (dap > 0.56 ? 0.1 : dap > 0.47 ? 0.3 : 0.42)); },
      before(c, tl) { const F = B.flora, V = c.V, L = (d0, s0, d1, s1, h, sd) => { const a = W2(d0, s0), b = W2(d1, s1); hedge(a[0], a[1], b[0], b[1], h, sd, HEDGE, sd % 3 ? null : T.pal(['#f4efe0', '#f2b8c6'])); };
        // hedges between the fields, and the gate at the foot of the lane
        L(HG[0], F0 + 0.2, HG[0], F1, 0.75, 11); L(HG[1], F0 + 0.2, HG[1], F1, 0.75, 12); L(V.D0 - 1, F1, lane(F1) - 1.0, F1, 0.8, 13); L(lane(F1) + 1.0, F1, V.D1 + 1, F1, 0.8, 14); L(V.D0 - 1, F0, -17.2, F0, 0.7, 15); L(17.2, F0, V.D1 + 1, F0, 0.7, 16);
        { const a = W2(lane(F1) - 0.95, F1), b = W2(lane(F1) + 0.95, F1); fence(a[0], a[1], b[0], b[1], 0.75, 0x8a6a46); B.taper(a[0], a[1], 0.12, 0.035, b[0], b[1], 0.66, 0.035, 4, T.flat(0x8a6a46), { noShadow: true }); }
        // the wheat: stooks where it is cut
        for (let s = 70.3; s < F1 - 0.6; s += 1.5) for (let d = lane(s) + 1.9 + (Math.round(s * 2) % 2) * 0.7; d < HG[1] - 0.9; d += 1.7) { const o = W2(d + (h2(d | 0, s | 0) - 0.5) * 0.4, s); stook(o[0], o[1]); }
        // sheep in the pasture, a scarecrow in the plough
        for (let i = 0; i < 8; i++) { const o = W2(V.D0 + 1 + h2(i, 21) * (HG[0] - V.D0 - 2.5), F0 + 1 + h2(i, 22) * (F1 - F0 - 2.5)); sheep(o[0], o[1], i); }
        { const o = W2(-8, 68.6); B.box(o[0] - 0.04, o[1] - 0.04, 0, 0.08, 0.08, 1.35, { side: T.flat(0x5a4030), noShadow: true }); B.box(o[0] - 0.5, o[1] - 0.03, 0.95, 1.0, 0.06, 0.07, { side: T.flat(0x5a4030), noShadow: true }); B.box(o[0] - 0.2, o[1] - 0.06, 0.6, 0.4, 0.14, 0.5, { side: T.flat(0x7a4a3a), top: T.flat(0x8a5a46) }); E.blob([o[0], o[1], 1.28], 0.14, () => 0xc9b070, { f: E.F_NOAO }); B.cone(o[0], o[1], 1.36, 0.22, 0.2, 6, T.flat(0x4a3a2c), {}); }
        // hedgerow trees along the bottom hedge
        for (const o of [W2(-6, F1 + 4.2), W2(5.5, F1 + 5.4)]) { tl.clear(o[0], o[1], 1.4); rick(o[0], o[1], 0.8); } for (let i = 0; i < 7; i++) { const o = W2(-9 + i * 2.6 + h2(i, 31), F1 + 2.2 + h2(i, 32) * 3.5); stook(o[0], o[1]); }
        for (const p of [[-20.5, 1.9, 0], [-12.5, 1.25, 3], [11.5, 1.2, 1], [18, 1.9, 2], [23.5, 1.9, 0]]) { const o = W2(p[0], F1 + 0.7); if (tl.tall(o[0], o[1], p[1] * 3.6)) continue; tl.clear(o[0], o[1], 1.6); B.tree(o[0], o[1], { s: p[1], pal: [T.LEAF_D, T.LEAF_G, T.LEAF_D, T.LEAF_Y][p[2]], flowers: null, n: 12 }); }
        // where the road leaves: a cottage to the west, a barn and its rick to the east, a field barn far down the hedge
        { const o = SIDE[0]; tl.clear(o[0], o[1], 3.3); B.house({ x: o[0] - 1.6, y: o[1] - 1.4, w: 3.2, d: 2.8, floors: 1, axis: 'y', seed: 27, jetty: 0.1, roof: T.ROOF_BROWN, plaster: 0xe2d6b8, fy: [{ k: 'door', x: 0.5, w: 15, h: 34 }], fx: [{ k: 'win', x: 0.5, y: 18, w: 13, h: 16 }] }); hay(o[0] + 2.0, o[1] + 0.6); hay(o[0] + 2.0, o[1] + 1.3); fence(o[0] - 1.8, o[1] + 2.6, o[0] + 2.6, o[1] + 2.6, 0.6); }
        { const o = SIDE[1]; tl.clear(o[0], o[1], 3.4); shed(o[0] - 1.8, o[1] - 1.4, 3.6, 2.8, 1.7, 'x', 0x7a5636, T.ROOF_BROWN, 15); Q([o[0] - 0.7, o[1] + 1.41, 0], [1.4, 0, 0], [0, 0, 1.4], (a, b) => b > 1.3 || Math.abs(a - 0.7) < 0.03 ? 0x3a2a1e : 0x5a4030, { n: [0, 1, 0], noShadow: true }); rick(o[0] + 2.9, o[1] + 1.3, 1.0); B.cart(o[0] - 1.6, o[1] + 2.0); }
        { const o = SIDE[2]; if (!tl.tall(o[0], o[1], 3)) { shed(o[0] - 1.3, o[1] - 1.0, 2.6, 2.0, 1.3, 'y', 0x6a5642, T.ROOF_RED, 19); rick(o[0] - 2.3, o[1] + 0.6, 0.8); } } } },
    paths: [[[-16, 57.5, 1.8], [-8, 57, 2.1], [0, 56.5, 4.3], [8, 57, 2.1], [16, 57.5, 1.8]]], start: [-15, 57.5], exit: [-15, 57.5],
    spots: { west: [-14, 57.5], east: [14.5, 57.5], green: [0, 56.5], south: [0.5, 60.2], h1: [-10.5, 55.6], h2: [-4.2, 54.0], h3: [4.4, 54.0], h4: [11, 55.6], well: [1.6, 55.2] },
    ground(x, y, c) { const q = c.locT(x, y), r = road(x, y, q, 1.2); if (r) return r; const g = W2(0, 56.5), dg = Math.hypot(x - g[0], y - g[1]); if (dg < 4.4 && T.fbm(x * 1.4, y * 1.4) > 0.5) return mul(T.dirt(x, y), 0.96);
      const s = x + y; if (s > 60.6 && s < 63.6 && (Math.floor((x - y) * 0.25) & 1) === 0) { const row = Math.floor((x - y + 40) * 3.2) % 3; return row === 0 ? mul(0x5a4632, 0.9 + h2(Math.floor(x * 32), Math.floor(y * 32)) * 0.2) : h2(Math.floor(x * 8), Math.floor(y * 8)) < 0.4 ? 0x4a8a3a : 0x6a5238; }
      if (c.wide && s > 60.5 && s < F1 + 6 && Math.abs(x - y - lane(s)) < 0.5 + T.fbm(x * 0.8, y * 0.8) * 0.25) return mul(T.dirt(x, y), 0.95);
      return T.grass(x, y); },
    build(c) { const F = B.flora, H = [[-10.5, 50.6, 0xe6d3a6, T.ROOF_BROWN, 3], [-4.2, 49.0, 0xe9c9a0, T.ROOF_RED, 8], [4.4, 49.0, 0xe2d6b8, T.ROOF_BROWN, 14], [11, 50.6, 0xdccbb0, T.ROOF_SLATE, 21]];
      H.forEach((h, i) => cottage(c, h[0], h[1], 3.3, 2.9, { plaster: h[2], roof: h[3], seed: h[4], axis: i & 1 ? 'y' : 'x' }));
      { const [x, y] = c.sp.well; B.cyl(x, y, 0, 0.55, 0.6, 12, T.facade, { P: { mat: 'stone', seed: 4, tint: 0x9e988c }, top: (s, t, q, a, b) => Math.hypot(a - 0.5, b - 0.5) < 0.33 ? 0x2a4a5a : 0x8a857c }); for (const sg of [-1, 1]) B.box(x + sg * 0.5 - 0.05, y - 0.05, 0.6, 0.1, 0.1, 1.0, { side: T.flat(0x5a4030) }); B.gable(x - 0.7, y - 0.35, 1.6, 1.4, 0.7, 0.4, 'x', { P: { pal: T.ROOF_BROWN, seed: 2 }, GP: { mat: 'timber', seed: 3 }, ov: 0.05 }); c.ob(x, y, 0.7); }
      { const p = W2(-7, 53.4); hay(p[0], p[1]); hay(p[0] + 0.3, p[1] + 0.7); hay(p[0] + 0.15, p[1] + 0.3, 0.5); c.ob(p[0] + 0.6, p[1] + 0.5, 0.8); const q = W2(7.6, 53.8); B.cart(q[0], q[1]); c.ob(q[0] + 0.7, q[1] + 0.4, 0.9); B.barrel(q[0] + 2.0, q[1] - 0.6); B.sack(q[0] + 2.4, q[1]); }
      for (let d = -16; d < 16; d += 4) { if (Math.abs(d + 1.5) < 2.5) continue; const a = W2(d, 60.4), b = W2(d + 3.2, 60.4); fence(a[0], a[1], b[0], b[1], 0.6); }
      c.woods(420, 1101, 'mixed', 3.4, (x, y, d, s) => s > 49.5); c.low(140, 1111, (x, y, r, i, d, s) => { if (s < 53 && s > 46) return; if (r < 0.45) B.bush(x, y, { s: 0.7 + r, pal: T.LEAF_G, noBlock: true }); else if (r < 0.7) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.2); else if (r < 0.8) F.boulder(x, y, 0.16 + r * 0.1); });
      const s1 = W2(-13.4, 59.6); pennon(s1[0], s1[1], 2.2, 0x3a4f9a, 0xe8c84a); } }); })();

  /* ---- 6. Appleby: an orchard and its farmstead ---- */
  AdvZones.orchard = place({ id: 'orchard', name: 'Appleby Orchard', wide: true,
    paths: [[[-16, 58, 1.8], [-9, 57.5, 2.3], [-1.5, 56, 5.0], [6, 57, 2.4], [11.2, 55.6, 3.5]]], start: [-15, 58], exit: [-15, 58],
    spots: { gate: [-13.5, 58], west: [-13.5, 58], trees: [-1.5, 56], rows: [-3, 53], yard: [11.2, 55.6], east: [13, 56.5], south: [-1, 60], pens: [9, 58], h1: [10.6, 53.6], h2: [4.6, 55.0], green: [-1.5, 56] },
    ground(x, y, c) { const q = c.locT(x, y), r = road(x, y, q, 0.8); if (r) return r; const s = x + y, tx = Math.floor(x * U), ty = Math.floor(y * U); const g = T.grass(x, y); if (s < 53.5 && h2(tx >> 1, ty >> 1) < 0.01) return 0xd93a3a; const yd = W2(11.2, 55.6); if (Math.hypot(x - yd[0], y - yd[1]) < 3.3 + T.fbm(x, y) * 0.5) return mul(T.dirt(x, y), 0.97); return mul(g, 1.04); },
    build(c) { const F = B.flora; cottage(c, 12.6, 49.2, 3.8, 3.0, { plaster: 0xe9d9b0, roof: T.ROOF_RED, seed: 31 }); { const p = W2(5.6, 50.6); B.box(p[0] - 1.2, p[1] - 1.0, 0, 2.4, 2.0, 1.5, { side: T.wood, P: { c: 0x7a5636 }, noTop: true }); B.gable(p[0] - 1.2, p[1] - 1.0, 1.5, 2.4, 2.0, 1.1, 'y', { P: { pal: T.ROOF_BROWN, seed: 5 }, GP: { mat: 'timber', seed: 6 }, ov: 0.2 }); c.ob(p[0], p[1], 1.6); }
      for (let s = 42; s <= 52.6; s += 2.6) for (let d = -16 + ((s * 10 | 0) % 2) * 1.3; d < 3.5; d += 2.6) { const [x, y] = W2(d + (h2(d | 0, s | 0) - 0.5) * 0.4, s); if (c.locate(x, y)[3] < 0.5 || c.hides(x, y, 2.6)) continue; B.tree(x, y, { s: 0.82 + h2(d | 0, 9) * 0.2, pal: T.LEAF_G, flowers: T.APPLE, fp: 0.13, n: 8 }); }
      for (const p of [[-6.5, 54.6], [2.6, 54.0], [-2, 59.6]]) { const [x, y] = W2(p[0], p[1]); B.basket ? B.basket(x, y, 0, 1, 0.3) : B.barrel(x, y); c.ob(x, y, 0.35); }
      { const p = W2(8.4, 53.2); hay(p[0], p[1]); hay(p[0] + 1.05, p[1]); hay(p[0] + 0.5, p[1], 0.5); c.ob(p[0] + 1.0, p[1] + 0.3, 1.0); const q = W2(14, 56.4); for (let i = 0; i < 3; i++) { B.box(q[0] + i * 0.55, q[1] - i * 0.55, 0, 0.4, 0.4, 0.5, { side: T.wood, P: { c: 0xc9b070 }, top: T.flat(0x8a6a3c) }); } c.ob(q[0] + 0.6, q[1] - 0.4, 0.9); }
      { const a = W2(-16, 60.8), b = W2(4, 60.8), m = W2(8, 61.4), e = W2(16, 60.2); fence(a[0], a[1], b[0], b[1], 0.62); fence(m[0], m[1], e[0], e[1], 0.62); const g1 = W2(6.2, 59.6), g2 = W2(11.6, 59.9); fence(g1[0], g1[1], g2[0], g2[1], 0.5, 0x7a6040); }
      c.woods(160, 1201, 'mixed', 4, (x, y, d, s) => s > 44.5 || d < 4); c.low(150, 1211, (x, y, r, i, d, s) => { if (r < 0.3) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.2); else if (r < 0.5 && s > 58) B.bush(x, y, { s: 0.7 + r, pal: T.LEAF_G, noBlock: true }); else if (r < 0.56) F.stump(x, y); }); } });

  /* ---- 7. Miller's Ford ---- */
  AdvZones.ford = (function () { const rd = s => Math.sin(s * 0.3) * 0.8 - 1;
    /* The surround: the river runs on out of the top and the bottom of the picture between wooded banks: willows and birch at the water,
     * reeds at its edge, a plank bridge and a fisher's hut upstream, a fish weir and a punt below the ford. */
    const bd = (x, y) => Math.abs(x - y - rd(x + y));
    return place({ id: 'ford', name: 'Miller\'s Ford', wall: 'INTO THE RIVER',
      wide: { trees: 1350, low: 1300, keep: (x, y, d, s, low) => bd(x, y) < (low ? 2.3 : 3.5),
        tree(x, y, t) { const b = bd(x, y); if (b > 6.4) return false; if (t.r < 0.5) willow(x, y, (t.front ? 1.5 : 1.0) + t.k * 0.6); else if (t.r < 0.72) B.flora.birch(x, y, 1.0 + t.k * 0.4); else return false; return true; },
        under(x, y, t) { if (bd(x, y) > 3.7) return false; if (t.r < 0.72) reeds(x, y, 0.45 + t.r * 0.5, 0.6 + h2(t.i, 9) * 0.7, t.i); else rockBlob(x, y, 0.02, 0.12 + t.r * 0.1, t.i); return true; },
        before(c, tl) { const F = B.flora, wd = F.bark(0x6a5038);
          // a plank bridge upstream
          { const sB = 37.2, a = W2(rd(sB) - 3.9, sB + 0.3), b = W2(rd(sB) + 3.9, sB - 0.3); tl.clear(a[0], a[1], 1.8); tl.clear(b[0], b[1], 1.8);
            for (const k of [-0.22, 0.22]) B.taper(a[0] + k, a[1] + k, 0.42, 0.2, b[0] + k, b[1] + k, 0.42, 0.2, 4, (p, q) => T.planks(q, p, 0x7a6a52), {});
            for (let i = 0; i <= 4; i++) { const u = i / 4, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; B.box(x - 0.42, y - 0.42, -0.1, 0.1, 0.1, 1.3, { side: T.flat(0x4a3626), noShadow: true }); B.box(x + 0.34, y + 0.34, -0.1, 0.1, 0.1, 0.56, { side: T.flat(0x4a3626), noShadow: true }); if (i < 4) { const x2 = a[0] + (b[0] - a[0]) * (u + 0.25), y2 = a[1] + (b[1] - a[1]) * (u + 0.25); B.taper(x - 0.37, y - 0.37, 1.1, 0.035, x2 - 0.37, y2 - 0.37, 1.1, 0.035, 4, T.flat(0x6a5038), { noShadow: true }); } } }
          // the fisher's hut on the far bank, with its drying rack
          { const o = W2(-9.5, 40.5); tl.clear(o[0], o[1], 2.8); shed(o[0] - 1.2, o[1] - 1.0, 2.4, 2.0, 1.3, 'x', 0x6a5642, T.ROOF_BROWN, 9); Q([o[0] - 0.3, o[1] + 1.01, 0], [0.6, 0, 0], [0, 0, 1.0], () => 0x2a2420, { n: [0, 1, 0], noShadow: true }); fence(o[0] + 1.6, o[1] + 1.4, o[0] + 3.4, o[1] + 1.4, 1.1, 0x7a6040); for (let i = 0; i < 4; i++) B.box(o[0] + 1.8 + i * 0.4, o[1] + 1.42, 0.45, 0.1, 0.03, 0.45, { side: T.flat(0xa8b0b8), noShadow: true }); B.barrel(o[0] + 1.7, o[1] - 0.4); }
          // the weir below the ford: a chevron of stakes and wattle
          for (let i = -6; i <= 6; i++) { const sS = 70.5 + Math.abs(i) * 0.5, o = W2(rd(sS) + i * 0.42, sS); B.box(o[0] - 0.05, o[1] - 0.05, -0.1, 0.1, 0.1, 0.75 + h2(i + 9, 4) * 0.2, { side: T.flat(0x4a3e32), noShadow: true }); if (i < 6) { const s2 = 70.5 + Math.abs(i + 1) * 0.5, q = W2(rd(s2) + (i + 1) * 0.42, s2); for (const z of [0.2, 0.4]) B.taper(o[0], o[1], z, 0.03, q[0], q[1], z, 0.03, 4, T.flat(0x7a6648), { noShadow: true }); } }
          { const sS = 65.5, o = W2(rd(sS) + 2.5, sS); tl.clear(o[0], o[1], 1.6); B.box(o[0] - 0.9, o[1] - 0.3, -0.1, 1.9, 0.7, 0.34, { side: T.wood, P: { c: 0x5a4a3a }, top: (p, q) => (p > 0.1 && p < 1.8 && q > 0.1 && q < 0.6 ? 0x3a3028 : 0x6a5a48) }); B.box(o[0] + 1.2, o[1] + 0.3, 0, 0.08, 0.08, 0.7, { side: T.flat(0x4a3626), noShadow: true }); }
          for (let i = 0; i < 46; i++) { const sS = (i < 20 ? 22 + i * 1.1 : 67 + (i - 20) * 0.6), o = W2(rd(sS) + (h2(i, 55) - 0.5) * 4.2, sS); rockBlob(o[0], o[1], 0.02, 0.1 + h2(i, 56) * 0.16, i); }
          // great willows over the water at the bottom of the picture
          for (const p of [[-5.2, 74.5, 2.0], [4.6, 77.5, 2.3], [4.4, 70, 1.6], [-6, 68.5, 1.5]]) { const o = W2(rd(p[1]) + p[0], p[1]); if (tl.tall(o[0], o[1], p[2] * 3)) continue; tl.clear(o[0], o[1], 2.2); willow(o[0], o[1], p[2]); } } },
      paths: [[[-16, 57, 1.9], [-7, 56.5, 2.2], [-1, 56.5, 2.3], [5, 56.5, 2.2], [10.5, 56, 3.7], [16, 57, 1.8]]], start: [-15, 57], exit: [-15, 57],
      spots: { west: [-14, 57], bank: [-6, 56.5], ford: [-1, 56.5], east: [10.5, 56], far: [15, 57], mill: [8.4, 54.2], h1: [8.4, 54.2], south: [10, 58.6], green: [10.5, 56] },
      ground(x, y, c) { const d = x - y, s = x + y, bd = Math.abs(d - rd(s)), q = c.locT(x, y), on = q[3] + q[2] < 1.7, tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.6, y * 0.6);
        if (bd < 2.7 + n * 0.5) { if (on) return h2(tx >> 2, ty >> 2) < 0.3 ? 0x9a9488 : (T.fbm(x * 2, y * 2) > 0.5 ? 0x6ab4b0 : 0x58a4a6) | FWA; if (bd > 2.3 + n * 0.5) return h2(tx >> 1, ty >> 1) < 0.4 ? 0x8a8478 : 0x6e6250; return (T.fbm(x * 1.6, y * 1.6 + s * 0.2) > 0.52 ? 0x3f8c94 : 0x2f747e) | FWA; }
        const r = road(x, y, q, 0.95); if (r) return r; const e = W2(10.5, 56); if (Math.hypot(x - e[0], y - e[1]) < 3.4 && T.fbm(x * 1.3, y * 1.3) > 0.45) return mul(T.dirt(x, y), 0.95); return T.grass(x, y); },
      build(c) { const F = B.flora; const m = cottage(c, 7.6, 49.4, 3.8, 3.2, { base: 'stone', plaster: 0xdcd0b4, roof: T.ROOF_SLATE, seed: 41, floors: 1 });
        { const w = W2(3.3, 50.8), wheel = (s, t, q, a, b) => { const X = a - 0.5, Y = b - 0.5, r = Math.hypot(X, Y) * 2, an = Math.atan2(Y, X); if (r > 1) return -1; if (r > 0.86) return 0x5a4030; if (r < 0.14) return 0x3a2a1e; const sp = Math.abs(((an / TAU * 8) % 1 + 1) % 1 - 0.5); return sp < 0.07 ? 0x6a4c36 : r > 0.72 && sp > 0.3 ? 0x7a5a40 : -1; };
          Q([w[0] - 1.15, w[1], -0.25], [2.3, 0, 0], [0, 0, 2.3], wheel, { n: [0, 1, 0], cut: true }); Q([w[0] - 1.15, w[1] - 0.4, -0.25], [2.3, 0, 0], [0, 0, 2.3], wheel, { n: [0, 1, 0], cut: true }); B.box(w[0] - 0.1, w[1] - 1.6, 0.8, 0.2, 1.6, 0.2, { side: T.flat(0x4a3626) }); B.falls.push({ x0: w[0] - 0.5, x1: w[0] + 0.5, y: w[1] + 0.05, z0: 0, z1: 0.5 }); }
        for (let i = 0; i < 46; i++) { const s = 44 + h2(i, 31) * 22, side = i & 1 ? 1 : -1, [x, y] = W2(rd(s) + side * (2.5 + h2(i, 32) * 0.7), s); if (c.locate(x, y)[3] < 0.5) continue; reeds(x, y, 0.5 + h2(i, 33) * 0.4, 0.7 + h2(i, 34) * 0.5, i); }
        for (let i = 0; i < 18; i++) { const s = 46 + i * 1.1, [x, y] = W2(rd(s) + (h2(i, 5) - 0.5) * 3.6, s); if (Math.abs(s - 56.5) < 2.6) rockBlob(x, y, 0.02, 0.1 + h2(i, 6) * 0.08, i); else if (i % 3 === 0) rockBlob(x, y, 0.02, 0.2, i); }
        { const p = W2(12.6, 53.2); B.sack(p[0], p[1]); B.sack(p[0] + 0.4, p[1] + 0.2, 0, 0xb89a6a); B.sack(p[0] + 0.2, p[1] + 0.1, 0.3); B.barrel(p[0] + 1.0, p[1] - 0.2); c.ob(p[0] + 0.4, p[1], 0.8); const g = W2(-9.5, 54.6); F.boulder(g[0], g[1], 0.5); c.ob(g[0], g[1], 0.5); const sg = W2(-12, 55); B.box(sg[0], sg[1], 0, 0.1, 0.1, 1.3, { side: T.flat(0x5a4030) }); B.box(sg[0] - 0.3, sg[1] + 0.1, 1.0, 0.8, 0.06, 0.25, { side: T.flat(0x8a6a46) }); }
        c.woods(260, 1301, 'mixed', 2.6, (x, y, d, s) => Math.abs(d - rd(s)) < 3.6 || (s > 46 && d > 3 && d < 12)); for (const p of [[-5.6, 50.5], [-6.4, 46.5], [4.4, 45.5]]) { const [x, y] = W2(p[0], p[1]); B.tree(x, y, { s: 1.5, pal: T.LEAF_Y, flowers: null, n: 12 }); }
        c.low(150, 1311, (x, y, r, i, d, s) => { if (Math.abs(d - rd(s)) < 3.2) return; if (r < 0.4) B.bush(x, y, { s: 0.7 + r, pal: T.LEAF_G, noBlock: true }); else if (r < 0.6) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.2); else if (r < 0.7) F.boulder(x, y, 0.15 + r * 0.1); }); } }); })();

  /* ---- 8. The Broken Watch, on Harrow Moor ---- */
  /* The surround: open heath, not a wood.  Behind, the moor climbs in gritstone edges (three shelves of uneven height) to a skyline with
   * a beacon on it; tors, standing stones, cairns, gorse and wind-bent trees stand about; in front a tarn, a sheepfold and a stone ring. */
  AdvZones.moor = (function () { const HAZE = 0x8f98a6, TURF = T.pal(['#5a7a3a', '#688a40', '#6a6a3a', '#7a7a44', '#4e6a34']);
    const eA = d => 35.2 + T.vn(d * 0.17, 21) * 2.4 + Math.max(0, Math.abs(d) - 19) * 1.5, eB = d => eA(d) - 3.0 - T.vn(d * 0.2, 31) * 2.2, eC = d => eB(d) - 3.2 - T.vn(d * 0.15, 41) * 2.4;
    const zA = d => T.vn(d * 0.07, 5) > 0.5 ? 1.0 : 0.65, zB = d => zA(d) + (T.vn(d * 0.06, 7) > 0.5 ? 1.25 : 0.9), zC = d => zB(d) + (T.vn(d * 0.05, 9) > 0.45 ? 1.4 : 1.0);
    const GORSE0 = GORSE, tiers = [], TARN = W2(-5.5, 73), tarn = (x, y) => Math.hypot(x - TARN[0], y - TARN[1]) / (2.5 + T.fbm(x * 0.7, y * 0.7) * 0.9);
    const hz = (x, y) => { for (const t of tiers) if (x + y < t.e(x - y)) return t.z(x - y); return 0; };
    const level = (x, y) => { const z = hz(x, y); return hz(x + 0.7, y) === z && hz(x - 0.7, y) === z && hz(x, y + 0.7) === z && hz(x, y - 0.7) === z ? z : -1; };
    const heath = T.leaves(T.LEAF_D, T.pal(['#a56be0', '#8a54c0', '#c98ae8']), 0.3), turf = T.leaves(TURF, null, 0);
  return place({ id: 'moor', name: 'The Broken Watch, Harrow Moor', wall: 'INTO THE STONES', light: { L: [-0.6, 0.55, 0.6], amb: [0.47, 0.5, 0.6], sun: [0.9, 0.8, 0.62] },
    wide: { side: 9, back: 12, front: 13, trees: 1700, low: 1700, dense: 0.8, hgt: f => f ? 4.8 : 3.4,
      keep: (x, y) => tarn(x, y) < 1.25,
      floor: (c, k, dap, x, y) => { const s = x + y; return s < 40 ? mix(c, HAZE, clamp((40 - s) / 50, 0, 0.4)) : dap > 0.5 ? mul(c, 1 - k * 0.14) : c; },
      tree(x, y, t, c) { const F = B.flora, z = level(x, y), GORSE = c.snow ? null : GORSE0; if (z < 0) return true;
        if (t.r < 0.11) F.windTree(x, y, z, 0.9 + t.k * 0.7); else if (t.r < 0.2) return true; else if (t.r < 0.28 && z === 0) tor(x, y, 0, t.front ? 0.9 + t.k * 0.7 : 0.5 + t.k * 0.5, t.i, c.snow);
        else if (t.r < 0.4) menhir(x, y, z, 0.9 + t.k * 1.1, t.i, null, c.snow); else if (t.r < 0.47 && z === 0) F.cairn(x, y);
        else if (t.r < 0.74) { B.bush(x, y, { z, s: 1.0 + t.k * 0.9, pal: T.LEAF_D, flowers: GORSE, fp: 0.22, noBlock: true }); B.bush(x + 0.5, y - 0.3, { z, s: 0.8 + t.k * 0.5, pal: T.LEAF_D, flowers: GORSE, fp: 0.18, noBlock: true }); }
        return true; },
      under(x, y, t, c) { const F = B.flora, z = level(x, y), r = t.r, GORSE = c.snow ? null : GORSE0; if (z < 0) return true;
        if (r < 0.55) E.blob([x, y, z + 0.1], 0.22 + r * 0.3, heath, { seed: t.i }); else if (r < 0.68) { { const br = 0.14 + r * 0.2; E.blob([x, y, z + br * 0.4], br, gritBlob(t.i, c.snow)); } }
        else if (r < 0.8) B.bush(x, y, { z, s: 0.6, n: 3, pal: TURF, flowers: null, noBlock: true }); else if (r < 0.92) B.bush(x, y, { z, s: 0.7, pal: T.LEAF_D, flowers: GORSE, fp: 0.2, noBlock: true });
        return true; },
      before(c, tl) { const F = B.flora, V = c.V, x0 = (V.S0 - 26 + V.D0) / 2 - 1, x1 = (54 + V.D1) / 2 + 1, top = (x, y) => c.frost(mix(F.moor(x, y), HAZE, clamp((40 - x - y) / 50, 0, 0.4)), x, y);
        tiers.length = 0; const rock = grit({ sn: c.snow, capDepth: 6 });
        for (const t of [[eC, zB, zC, null, 3], [eB, zA, zB, eC, 2], [eA, () => 0, zA, eB, 1]]) { scarp({ d0: V.D0 - 3, d1: V.D1 + 3, edge: t[0], z0: t[1], z1: t[2], behind: t[3], back: V.S0 - 26, side: rock, top, seed: t[4], bank: 0.3 }); tiers.push({ e: t[0], z: t[2] });
          for (let d = V.D0 - 2, i = 0; d < V.D1 + 2; d += 0.5, i++) { const e = t[0](d), z = t[2](d), z0 = t[1](d), p = W2(d, e - 0.1); if (!c.snow && h2(i, t[4] + 50) < 0.6) E.blob([p[0], p[1], z - 0.04], 0.2 + h2(i, t[4]) * 0.12, h2(i, 7) < 0.3 ? heath : turf, { seed: i });
            const r = h2(i, t[4] + 60);      // buttresses standing out of the face, and what has fallen from it
            if (r < 0.1) { const q = W2(d, e + 0.25); crag(q[0], q[1], z0, 0.55 + h2(i, 61) * 0.5, (z - z0) * (0.45 + h2(i, 62) * 0.5), i * 3 + t[4] * 100, { sn: c.snow, capDepth: 3 }); }
            else if (r < 0.42) { const q = W2(d + h2(i, 63) - 0.5, e + 0.5 + h2(i, 64) * 1.1), br = 0.14 + h2(i, 65) * 0.22; E.blob([q[0], q[1], z0 + br * 0.4], br, gritBlob(i + t[4], c.snow)); } } }
        // the stone ring
        { const o = W2(-20, 67.5); tl.clear(o[0], o[1], 3.2); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, x = o[0] + Math.cos(a) * 2.2, y = o[1] + Math.sin(a) * 2.2; if (i === 4) B.box(x - 0.6, y - 0.2, 0, 1.3, 0.4, 0.3, { side: F.rockTex, P: { seed: 3 }, top: T.flat(0x86827a) }); else if (!tl.tall(x, y, 1.9)) menhir(x, y, 0, 1.0 + h2(i, 91) * 0.8, 200 + i, null, c.snow); } F.cairn(o[0], o[1]); }
        // the fold, and the wall that runs from it over the hill
        { const o = W2(10.5, 69), R = 2.2; tl.clear(o[0], o[1], 3.3); for (let i = 0; i < 18; i++) { if (i === 12) continue; const a = i / 18 * TAU, b = (i + 1) / 18 * TAU; drystone(o[0] + Math.cos(a) * R, o[1] + Math.sin(a) * R, o[0] + Math.cos(b) * R, o[1] + Math.sin(b) * R, Math.cos(a) + Math.sin(a) > 0.3 ? 0.5 : 0.7, 300 + i * 9); }
          for (let i = 0; i < 6; i++) sheep(o[0] - 1.2 + h2(i, 61) * 2.4, o[1] - 1.2 + h2(i, 62) * 2.4, i); for (let i = 0; i < 5; i++) { const p = W2(1 + h2(i, 63) * 7, 64.5 + h2(i, 64) * 3); if (c.locate(p[0], p[1])[3] > 1) sheep(p[0], p[1], i + 9); }
          const a = W2(12.8, 69.2), b = W2(28, 65.5); drystone(a[0], a[1], b[0], b[1], 0.6, 500); for (let u = 0.15; u < 1; u += 0.2) tl.clear(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1.6); }
        // a shepherd's hut under the edge
        { const o = W2(23, 51.5); tl.clear(o[0], o[1], 2.6); B.box(o[0] - 1.1, o[1] - 0.9, 0, 2.2, 1.8, 1.2, { side: T.facade, P: { mat: 'stone', seed: 77, tint: 0x8e8a84, feats: [{ k: 'door', x: 0.5, w: 12, h: 30 }] }, noTop: true }); B.gable(o[0] - 1.1, o[1] - 0.9, 1.2, 2.2, 1.8, 0.8, 'x', { P: { pal: TURF, seed: 4 }, GP: { mat: 'stone', seed: 78, tint: 0x8e8a84 }, ov: 0.12 }); drystone(o[0] + 1.3, o[1] + 1.1, o[0] + 3.6, o[1] + 1.1, 0.6, 620); drystone(o[0] + 3.6, o[1] + 1.1, o[0] + 3.6, o[1] - 1.2, 0.6, 640); }
        // the beacon on the skyline
        { const d = -7, sB = eB(d) - 1.6, o = W2(d, sB), z = Math.max(0, hz(o[0], o[1])); tl.clear(o[0], o[1], 2.4); tor(o[0], o[1], z, 0.7, 41, c.snow); B.box(o[0] - 0.06, o[1] - 0.06, z + 1.4, 0.12, 0.12, 1.5, { side: T.flat(0x4a3626) }); B.cyl(o[0], o[1], z + 2.9, 0.34, 0.26, 8, T.flat(0x2a2428), { top: T.flat(c.night ? 0xe0521e : 0x3a3038) });
          if (c.night) { B.flames.push({ x: o[0], y: o[1], z: z + 3.2, s: 1.8 }); E.addLight(o[0], o[1], z + 3.4, 9, [1.0, 0.6, 0.25], 1.6); } }
        // the tarn
        { tl.clear(TARN[0], TARN[1], 3.6); for (let i = 0; i < 26; i++) { const a = h2(i, 71) * TAU, rr = 2.6 + h2(i, 72) * 1.0, x = TARN[0] + Math.cos(a) * rr, y = TARN[1] + Math.sin(a) * rr; if (tarn(x, y) > 0.8 && Math.cos(a) + Math.sin(a) < 0.9) reeds(x, y, 0.4 + h2(i, 73) * 0.4, 0.5 + h2(i, 74) * 0.5, i); } const p = [TARN[0] - 2.9, TARN[1] - 1.6]; F.windTree(p[0], p[1], 0, 1.5); F.boulder(TARN[0] + 2.2, TARN[1] - 2.6, 0.5); }
        // tors that stand up into the bottom of the picture, and one at each side
        for (const p of [[-13, 76, 2.0], [5, 78.5, 2.3], [19, 75.5, 1.9], [-24, 74.5, 2.2], [26, 60.5, 1.5], [-25.5, 53, 1.4], [0.5, 71.5, 1.0]]) { const o = W2(p[0], p[1]); if (tl.tall(o[0], o[1], p[2] * 1.9)) continue; tl.clear(o[0], o[1], p[2] * 1.5); tor(o[0], o[1], 0, p[2], (p[0] * 7 + 99) | 0, c.snow); F.windTree(o[0] - p[2] * 1.1, o[1] + 0.3, 0, 0.8 + p[2] * 0.25); } } },
    paths: [[[-16, 58, 1.8], [-8, 57, 2.2], [1, 55.6, 5.8], [10, 57.5, 2.1], [16, 58, 1.8]]], start: [-15, 58], exit: [-15, 58],
    spots: { west: [-14, 58], east: [14.5, 58], fire: [0.4, 56.4], camp: [1, 55.6], tower: [3.4, 52.2], north: [-3.6, 51.2], south: [1.5, 61.6], green: [1, 55.6], ne: [6, 52.6] },
    ground(x, y, c) { const q = c.locT(x, y), r = road(x, y, q, 0.7); if (r) return mul(r, 0.9); const g = W2(1, 55.6), dg = Math.hypot(x - g[0], y - g[1]); if (dg < 5.2 && T.fbm(x * 1.2, y * 1.2) > 0.56) return mul(T.dirt(x, y), 0.85);
      if (c.wide) { const t = tarn(x, y); if (t < 1) return (T.fbm(x * 1.7, y * 1.7 + 2) > 0.56 ? 0x3a6272 : t > 0.82 ? 0x34586a : 0x284a5c) | FWA; if (t < 1.14) return h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5 ? 0x4a4234 : 0x5a5038; }
      return B.flora.moor(x, y); },
    build(c) { const F = B.flora, st = { mat: 'stone', seed: 61, tint: 0x8e8a84 }, t = W2(3.6, 48.4);
      B.cyl(t[0], t[1], 0, 1.7, 2.2, 14, T.facade, { P: st, top: T.cobble }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, hh = [1.9, 1.4, 0.5, 0, 0, 0.3, 0.9, 1.6, 2.4, 2.8, 2.6, 1.2, 0.4, 1.0][i]; if (hh) B.box(t[0] + Math.cos(a) * 1.45 - 0.3, t[1] + Math.sin(a) * 1.45 - 0.3, 2.2, 0.6, 0.6, hh, { side: T.facade, P: Object.assign({}, st, { seed: 62 + i }), top: T.flat(0x7c7870) }); }
      B.ivy('y', t[0] - 0.4, t[1] + 1.7, 1.8, 7, 0.3); c.ob(t[0], t[1], 1.9); for (let i = 0; i < 7; i++) { const p = W2(4.5 + h2(i, 3) * 4.5, 50.4 + h2(i, 4) * 2.6); B.box(p[0], p[1], 0, 0.5 + h2(i, 5) * 0.4, 0.4, 0.2 + h2(i, 6) * 0.3, { side: T.facade, P: st, top: T.flat(0x86827a) }); }
      { const w0 = W2(-4.4, 50.2); for (let i = 0; i < 6; i++) B.box(w0[0] + i * 0.62, w0[1] - i * 0.1, 0, 0.62, 0.5, [1.3, 1.1, 0.5, 0.9, 0.3, 0.6][i], { side: T.facade, P: Object.assign({}, st, { seed: 70 + i }), top: T.flat(0x7c7870) }); c.ob(w0[0] + 1.0, w0[1], 0.9); c.ob(w0[0] + 2.6, w0[1] - 0.3, 0.8); }
      const g = c.sp.camp; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.4, R = 6.15, x = g[0] + Math.cos(a) * R, y = g[1] + Math.sin(a) * R, front = Math.cos(a) + Math.sin(a), hh = front > 0.4 ? 0.5 : 1.5 + h2(i, 8) * 0.9; if (Math.abs(a - 2.4) < 0.3 || Math.abs(a - 5.5) < 0.3) continue; menhir(x, y, 0, hh, 80 + i, null, c.snow); }
      { const f = c.sp.fire; if (c.night) campfire(c.obst, f[0], f[1], 2.6, 8.5); else { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; E.blob([f[0] + Math.cos(a) * 0.36, f[1] + Math.sin(a) * 0.36, 0.05], 0.1, F.boulderTex(900 + i), { f: E.F_NOAO }); } c.ob(f[0], f[1], 0.45); } B.box(f[0] - 1.5, f[1] + 0.6, 0, 0.34, 1.2, 0.24, { side: F.bark(0x5c4432), top: F.bark(0x6a5038) }); c.ob(f[0] - 1.35, f[1] + 1.2, 0.5); }
      c.woods(60, 1401, 'wind', 3.5); for (const p of [[-12, 54.6], [8.6, 60.6], [-6, 61], [13, 55]]) { const [x, y] = W2(p[0], p[1]); F.cairn(x, y); }
      c.low(220, 1411, (x, y, r, i) => { if (r < 0.5) E.blob([x, y, 0.1], 0.22 + r * 0.3, heath, { seed: i }); else if (r < 0.62) F.boulder(x, y, 0.14 + r * 0.2); else if (r < 0.7) F.fern(x, y, 0.5); }); } }); })();

  /* ---- 9. The Tourney Green, below Harrow Keep ---- */
  /* The surround: the green lies in an angle of the town wall of Underwall.  Two curtain walls come down from a round tower behind the
   * stands and run out of the picture to left and right, with towers, a gate, and the roofs of the town over them; in front is the
   * camp of the knights who came to ride (tents, a pavilion, horse lines), then meadow and trees. */
  AdvZones.ring = (function () { const WX = 16.5, WY = 17.5, WH = 4.2, town = (x, y) => x < WX || y < WY, G = [35.6, WY + 0.6], TRK = [[35.6, WY + 0.4], [36, 23.6], [33.7, 27.6]];
    const track = (x, y) => { let m = 9; for (let i = 0; i < 2; i++) { const a = TRK[i], b = TRK[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); m = Math.min(m, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u)); } return m; };
    const camp = (d, s) => s > 62.2 && s < 72.5 && Math.abs(d) < 16.5, CLOTH = [[0x3a4f9a, 0xe8c84a], [0xa8322e, 0xf4efe0], [0x2e6a4a, 0xe8c84a], [0xd8c890, 0xa8322e], [0x26262e, 0xe8c84a], [0x6a3a7a, 0xf4efe0]];
    const stone = sd => ({ mat: 'stone', seed: sd, tint: 0x9e988c });
    function merlons(x0, y0, x1, y1, z, sd) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 0.8); for (let i = 0; i < n; i++) { const u = (i + 0.25) / n; B.box(x0 + (x1 - x0) * u - (x1 === x0 ? 0.3 : 0), y0 + (y1 - y0) * u - (y1 === y0 ? 0.3 : 0), z, x1 === x0 ? 0.3 : 0.42, y1 === y0 ? 0.3 : 0.42, 0.42, { side: T.facade, P: stone(sd + i), top: T.flat(0x8a857c), noShadow: true }); } }
    function tower(x, y, w, d, h, sd, roof) { B.box(x, y, 0, w, d, h, { side: T.facade, P: stone(sd), top: T.cobble }); merlons(x, y + d, x + w, y + d, h, sd + 3); merlons(x + w, y, x + w, y + d, h, sd + 9); if (roof) B.pyramid(x + 0.25, y + 0.25, h + 0.1, w - 0.5, d - 0.5, 1.5, { P: { pal: roof, seed: sd }, ov: 0.1 }); }
    function pavilion(x, y, r, c, c2) { const st = (s, t) => mul(Math.floor(s * 2.4) & 1 ? c : c2, 0.9 + h2(Math.floor(s * U) >> 2, Math.floor(t * V) >> 2) * 0.1); B.cyl(x, y, 0, r, 0.95, 12, st, {}); B.cone(x, y, 0.95, r * 1.12, 1.15, 12, (s, t) => mul(c, 0.86 + h2(Math.floor(s * U) >> 2, 3) * 0.14), {}); B.box(x - 0.03, y - 0.03, 2.1, 0.06, 0.06, 0.6, { side: T.flat(0x5a4030), noShadow: true }); Q([x + 0.03, y, 2.35], [0.6, 0, 0], [0, 0, 0.32], flagTex(c2, c), { n: [0, 1, 0], cut: true, noShadow: true }); }
  return place({ id: 'ring', name: 'The Tourney Green, Underwall', wall: 'INTO THE RAIL', D0: -14, D1: 14,
    wide: { side: 9, back: 9, front: 15, trees: 1150, low: 900,
      keep: (x, y, d, s, low) => town(x - 1.4, y - 1.4) || track(x, y) < 1.2 || (!low && s < 75.6),
      under(x, y, t) { if (!camp(t.d, t.s)) return false; if (t.r < 0.3) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, t.i, 1.2); return true; },
      floor(c, k, dap, x, y) { const d = x - y, s = x + y; if (camp(d, s) || s < 62.2) return T.fbm(x * 0.9 + 5, y * 0.9) > 0.6 ? mul(T.dirt(x, y), 0.98) : c; return mul(c, 1 - k * (dap > 0.56 ? 0.1 : dap > 0.47 ? 0.3 : 0.42)); },
      before(c, tl) { const F = B.flora, V = c.V, lit = /dusk|night/.test(c.sky), XE = (V.S1 - 4 + V.D1) / 2, YE = XE;
        // the two curtain walls and their wall-walks
        B.box(WX, WY - 0.9, 0, XE - WX, 0.9, WH, { side: T.facade, P: stone(11), top: T.cobble }); merlons(WX + 1.6, WY, XE, WY, WH, 100);
        B.box(WX - 0.9, WY, 0, 0.9, YE - WY, WH, { side: T.facade, P: stone(12), top: T.cobble }); merlons(WX, WY + 1.6, WX, YE, WH, 200);
        // the corner tower, round, with a cap
        B.cyl(WX - 0.5, WY - 0.5, 0, 1.9, 5.7, 16, T.facade, { P: stone(13), top: T.cobble }); B.cone(WX - 0.5, WY - 0.5, 5.7, 2.15, 2.3, 16, T.roof, { P: { pal: T.ROOF_SLATE, seed: 4 } });
        for (const p of [[25.6, WY - 1.3, 2.3, 1.9, 21], [44.2, WY - 1.3, 2.3, 1.9, 23]]) tower(p[0], p[1], p[2], p[3], 5.4, p[4], T.ROOF_SLATE); for (const p of [[WX - 1.3, 26.6, 1.9, 2.3, 25], [WX - 1.3, 36.4, 1.9, 2.3, 27]]) tower(p[0], p[1], p[2], p[3], 5.4, p[4], T.ROOF_SLATE);
        // the gate: a tower with an arch, a track worn from it to the lists
        { tower(G[0] - 1.7, WY - 1.4, 3.4, 2.1, 5.9, 31); Q([G[0] - 0.85, WY + 0.71, 0], [1.7, 0, 0], [0, 0, 2.5], (s, t, q, a, b) => { const X = Math.abs(a - 0.5) * 2, top = b > 0.62 ? Math.sqrt(Math.max(0, 1 - X * X)) * 0.38 + 0.62 : 1; if (b > top) return -1; return X > 0.86 || b > top - 0.06 ? 0x6e6a62 : (Math.floor(a * 12) & 1 ? 0x2a2420 : 0x241e1c); }, { n: [0, 1, 0], cut: true, noShadow: true });
          for (const k of [-1.25, 1.25]) { pennon(G[0] + k, WY + 0.9, 3.4, 0xa8322e, 0xe8c84a); if (lit) torch(G[0] + k * 0.85, WY + 0.95, 2.2, 6, 1.5); } if (lit) for (const p of [[26.8, WY + 0.15], [WX + 0.15, 27.8], [WX + 1.6, WY + 1.6]]) torch(p[0], p[1], 2.4, 5, 1.2); }
        // the town over the wall: a row of houses close behind it, roofs beyond
        const RF = [T.ROOF_RED, T.ROOF_BROWN, T.ROOF_SLATE, T.ROOF_RED, T.ROOF_BROWN], PL = [0xe6d3a6, 0xe9c9a0, 0xe2d6b8, 0xdccbb0];
        for (let i = 0; i < 7; i++) { const x = 18.6 + i * 4.3, y = WY - 5.0 - h2(i, 3) * 0.6; if (x > XE) break; B.house({ x, y, w: 3.4, d: 3.0, floors: 1 + (h2(i, 5) < 0.45 ? 1 : 0), axis: i & 1 ? 'x' : 'y', seed: 40 + i, roof: RF[i % 5], plaster: PL[i & 3] }); B.gable(x - 0.4 + h2(i, 6), y - 5, 4.6 + h2(i, 7), 3.2, 3.2, 1.6, i & 1 ? 'y' : 'x', { P: { pal: RF[(i + 2) % 5], seed: 60 + i }, GP: { mat: 'timber', seed: 61 + i } }); }
        for (let i = 0; i < 7; i++) { const y = 19.4 + i * 4.3, x = WX - 5.0 - h2(i, 13) * 0.6; if (y > YE) break; B.house({ x, y, w: 3.0, d: 3.4, floors: 1 + (h2(i, 15) < 0.45 ? 1 : 0), axis: i & 1 ? 'y' : 'x', seed: 50 + i, roof: RF[(i + 1) % 5], plaster: PL[(i + 1) & 3] }); B.gable(x - 5, y - 0.4 + h2(i, 16), 4.6 + h2(i, 17), 3.2, 3.2, 1.6, i & 1 ? 'x' : 'y', { P: { pal: RF[(i + 3) % 5], seed: 70 + i }, GP: { mat: 'timber', seed: 71 + i } }); }
        // the camp
        const tents = [[-10, 64, 0, 'y'], [-5, 66.6, 3, 'x'], [4.2, 66.2, 2, 'y'], [10, 64.2, 1, 'x'], [-13, 68.6, 5, 'x'], [13.4, 68.8, 4, 'y'], [-8, 70.8, 1, 'y'], [7.6, 71, 0, 'x']];
        tents.forEach((p, i) => { const o = W2(p[0], p[1]); if (tl.tall(o[0], o[1], 2)) return; tl.clear(o[0], o[1], 1.9); tent(o[0] - 1.1, o[1] - 1.1, 2.2, 2.2, 1.55, p[3], CLOTH[p[2]][0]); pennon(o[0] + 1.3, o[1] + 1.3, 2.3 + (i & 1) * 0.4, CLOTH[p[2]][0], CLOTH[p[2]][1]); if (i % 3 === 0) { B.barrel(o[0] - 1.5, o[1] + 0.9); B.sack(o[0] - 1.4, o[1] + 1.4); } });
        { const o = W2(-0.5, 69.6); if (!tl.tall(o[0], o[1], 2.8)) { tl.clear(o[0], o[1], 2.4); pavilion(o[0], o[1], 1.5, 0xa8322e, 0xf4efe0); } const f = W2(-0.6, 65.2); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; E.blob([f[0] + Math.cos(a) * 0.36, f[1] + Math.sin(a) * 0.36, 0.05], 0.1, F.boulderTex(900 + i), { f: E.F_NOAO }); } B.box(f[0] - 0.25, f[1] - 0.05, 0, 0.5, 0.1, 0.1, { side: T.flat(0x2a2428) }); if (lit) { B.flames.push({ x: f[0], y: f[1], z: 0.16, s: 1.8 }); E.addLight(f[0], f[1], 0.7, 6, [1.0, 0.6, 0.25], 1.4); } F.log(f[0] - 1.0, f[1] + 1.0, 1.6); B.bench(f[0] + 0.9, f[1] - 0.4, 'y'); }
        // the horse lines, east of the lists
        { const a = W2(16.5, 60.5), b = W2(22.5, 58.5); for (let u = 0; u <= 1; u += 0.25) tl.clear(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1.7); fence(a[0], a[1], b[0], b[1], 0.8, 0x8a6a46); [0x6a4a30, 0x3a3030, 0xb8a888, 0x7a5a3a].forEach((cc, i) => { const u = 0.14 + i * 0.24; horse(a[0] + (b[0] - a[0]) * u - 1.0, a[1] + (b[1] - a[1]) * u + 0.35, cc, i); }); hay(a[0] - 0.6, a[1] + 1.6); hay(a[0] + 0.5, a[1] + 1.6); const q = W2(-19, 60.5); tl.clear(q[0] + 0.7, q[1] + 0.4, 1.6); B.cart(q[0], q[1]); B.barrel(q[0] + 2, q[1] + 0.2); B.barrel(q[0] + 2.2, q[1] + 0.8); } } },
    paths: [[[0, 56, 5.0]]], start: [-3.2, 57.2, -0.2], exit: [0, 56], spots: { centre: [0, 56], green: [0, 56], west: [-3.2, 57.2], east: [3.2, 54.8], north: [0, 51.5], south: [0, 60.5] },
    ground(x, y, c) { const g = W2(0, 56), d = Math.hypot(x - g[0], y - g[1]), tx = Math.floor(x * U), ty = Math.floor(y * U);
      if (c.wide) { if (town(x, y)) return mul(T.cobble(x, y), 0.8); if (d > 5.4 && track(x, y) < 0.5 + T.fbm(x * 0.8, y * 0.8) * 0.25) return mul(T.dirt(x, y), 0.96); }
      if (d < 5.25) { if (Math.abs(d - 3.2) < 0.05 || d < 0.12) return 0xe8e2d0; const n = T.fbm(x * 0.9, y * 0.9); return n > 0.5 ? mul(T.dirt(x, y), 1.02) : h2(tx >> 1, ty >> 1) < 0.5 ? mul(T.dirt(x, y), 0.95) : T.grass(x, y); } return T.grass(x, y); },
    build(c) { const F = B.flora, g = c.sp.centre, COL = [[0x3a4f9a, 0xe8c84a], [0xa8322e, 0xf4efe0], [0x2e6a4a, 0xe8c84a], [0x26262e, 0xa8322e]];
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, b = (i + 1) / 40 * TAU, R = 5.45, front = Math.cos(a) + Math.sin(a); fence(g[0] + Math.cos(a) * R, g[1] + Math.sin(a) * R, g[0] + Math.cos(b) * R, g[1] + Math.sin(b) * R, front > 0.3 ? 0.45 : 0.8, 0x8a6a46); }
      // the stands: two banks of benches meeting at the back corner, full of people who came for blood and will settle for gossip
      const crowd = (x, y, z, i) => { const col = [0x8a3a3a, 0x3a5a8a, 0x6a8a4a, 0xc9a04a, 0x6a4a6a, 0x4a6a6a, 0xa86a3a][(h2(i, 7) * 7) | 0]; B.box(x - 0.14, y - 0.14, z, 0.28, 0.28, 0.36, { side: T.flat(col), noShadow: true }); E.blob([x, y, z + 0.5], 0.13, () => [0xf0c8a0, 0xe6b88a, 0xd9a273][i % 3], { f: E.F_NOAO }); if (i % 4 === 0) E.blob([x, y, z + 0.6], 0.12, () => 0x5a3a24, { f: E.F_NOAO }); };
      for (let r = 0; r < 3; r++) { const z = 0.4 + r * 0.45, off = 6.4 + r * 0.6; B.box(g[0] - 4.6, g[1] - off - 0.6, 0, 6.2, 0.6, z, { side: T.wood, P: { c: 0x7a5636 }, top: T.woodTop }); B.box(g[0] - off - 0.6, g[1] - 4.6, 0, 0.6, 6.2, z, { side: T.wood, P: { c: 0x7a5636 }, top: T.woodTop });
        for (let k = 0; k < 11; k++) { if (h2(k, r) < 0.85) crowd(g[0] - 4.3 + k * 0.55, g[1] - off - 0.3, z, k + r * 20); if (h2(k, r + 5) < 0.85) crowd(g[0] - off - 0.3, g[1] - 4.3 + k * 0.55, z, k + r * 20 + 100); } }
      tent(g[0] + 2.6, g[1] - 8.8, 2.4, 2.4, 1.7, 'y', 0x3a4f9a); tent(g[0] - 8.8, g[1] + 2.6, 2.4, 2.4, 1.7, 'x', 0xa8322e); tent(g[0] + 5.4, g[1] - 7.4, 1.9, 1.9, 1.3, 'y', 0xd8c890);
      COL.forEach((p, i) => { const a = [3.6, 4.3, 5.0, 2.9][i], x = g[0] + Math.cos(a) * 6.2, y = g[1] + Math.sin(a) * 6.2; pennon(x, y, 3.0 + (i & 1) * 0.5, p[0], p[1]); });
      { const p = [g[0] + 4.6, g[1] + 4.9]; B.barrel(p[0], p[1]); B.bench(p[0] - 1.6, p[1] + 0.6, 'x'); const q = [g[0] - 6.3, g[1] + 6.0]; B.box(q[0], q[1], 0, 0.09, 0.09, 1.2, { side: T.flat(0x5a4030) }); B.box(q[0] + 1.4, q[1], 0, 0.09, 0.09, 1.2, { side: T.flat(0x5a4030) }); B.box(q[0], q[1], 1.0, 1.5, 0.09, 0.08, { side: T.flat(0x6a4c36) }); for (let i = 0; i < 5; i++) B.box(q[0] + 0.2 + i * 0.26, q[1] + 0.1, 0, 0.045, 0.045, 1.5, { side: T.flat(i & 1 ? 0xb8bec8 : 0x7a5636), noShadow: true }); }
      c.woods(120, 1501, 'mixed', 6.5, (x, y, d, s) => s > 47 || (c.wide && town(x - 2.2, y - 2.2))); c.low(90, 1511, (x, y, r, i, d, s, m) => { if (m < 1.0 || s < 53) return; if (r < 0.4) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.2); else if (r < 0.5) B.bush(x, y, { s: 0.7, pal: T.LEAF_G, noBlock: true }); }); } }); })();

  /* ---- 10. Greywall Quarry ---- */
  AdvZones.quarry = (function () { const EW = window.ADV_DIORAMA ? 1e9 : 17, LIME = T.pal(['#b8b2a4', '#a8a294', '#c4beb0', '#9c968a', '#b0a898']), rock = strata(LIME, 16), e1 = d => 49.3 - Math.abs(d) * 0.04 + Math.round(T.vn(d * 0.25, 3) * 3) * 0.5 + (d > 9 ? (Math.min(d, EW) - 9) * 0.7 + Math.max(0, d - EW) * 0.3 : 0) + (d < -10 ? (Math.min(-d, EW) - 10) * 0.9 + Math.max(0, -d - EW) * 0.15 : 0);      // past the played ground the bowl opens out again
    const dust = (x, y) => { const tx = Math.floor(x * U), ty = Math.floor(y * U); return mul(LIME[(T.fbm(x * 0.8, y * 0.8) * 4.9) | 0], (tx % 48 === 0 || ty % 40 === 0 ? 0.86 : 0.97) + h2(tx, ty) * 0.08); };
    const dust2 = (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V); return mul(LIME[(h2(X >> 2, Y >> 2) * 4.9) | 0], 0.9 + h2(X, Y) * 0.14); };
    /* The surround: the benches of the quarry run on round both sides and the pines along the top; in front, where the stone gives out,
     * spoil heaps, dressed blocks by the cart road, a masons' lodge, a lime kiln, and scrub of birch and pine instead of a wood. */
    const POOL = W2(11.5, 61.6);
    return place({ id: 'quarry', name: 'Greywall Quarry', wall: 'INTO THE ROCK FACE', ZT: 8.5,
      wide: { trees: 1300, low: 1200, hgt: f => f ? 9 : 6,
        keep: (x, y, d, s) => (s < e1(d) + 0.7 && s > e1(d) - 7.1) || Math.hypot(x - POOL[0], y - POOL[1]) < 2.8,
        floor: (c, k, dap, x, y) => x + y < 63 ? c : mul(c, 1 - k * (dap > 0.52 ? 0.06 : 0.3)),
        tree(x, y, t) { const F = B.flora, s = t.s, d = t.d;
          if (s < e1(d) - 7) { if (t.r < 0.78) F.pine(x, y, 5.3, 0.9 + t.k * 0.6); else B.bush(x, y, { z: 5.3, s: 1.2 + t.k, pal: T.LEAF_D, flowers: null, noBlock: true }); return true; }
          if (s < 62.2) { if (t.r < 0.3) spoil(x, y, 0.7 + t.k * 0.7, 0.4 + t.k * 0.5, dust2, t.i); else if (t.r < 0.5) B.box(x - 0.4, y - 0.3, 0, 0.7 + t.k * 0.4, 0.6, 0.45 + t.k * 0.3, { side: (a, b, q) => mul(rock(a, b, q), 1.08), P: { seed: t.i }, top: T.flat(0xc4beb0) }); return true; }
          if (t.r < 0.2) spoil(x, y, 0.9 + t.k * 1.1, 0.5 + t.k * 0.8, dust2, t.i); else if (t.r < 0.44) F.birch(x, y, (t.front ? 1.3 : 1.0) + t.k * 0.4); else if (t.r < 0.62 && (t.s > 71 || !t.front)) F.pine(x, y, 0, (t.front ? 1.25 : 0.9) + t.k * 0.5); else if (t.r < 0.82) { B.bush(x, y, { s: 1.4 + t.k, pal: T.LEAF_D, flowers: null, noBlock: true }); B.bush(x + 0.5, y + 0.2, { s: 1.0, pal: T.LEAF_Y, flowers: null, noBlock: true }); } else return !(t.s > 74);
          return true; },
        under(x, y, t) { const s = t.s, d = t.d; if (s < e1(d) - 7) { B.bush(x, y, { z: 5.3, s: 0.6 + t.r * 0.6, pal: t.i & 1 ? T.LEAF_D : T.LEAF_G, flowers: t.i % 4 ? null : undefined, noBlock: true }); return true; }
          if (s < 62.6) { if (t.r < 0.6) rockBlob(x, y, 0.03, 0.08 + t.r * 0.25, t.i); return true; }
          if (t.r < 0.3) rockBlob(x, y, 0.03, 0.1 + t.r * 0.4, t.i); else if (t.r < 0.5) B.bush(x, y, { s: 0.7 + t.r, pal: T.LEAF_D, flowers: null, noBlock: true }); else return false; return true; },
        before(c, tl) { const F = B.flora, blk = (x, y, z, w, d, h, sd) => B.box(x, y, z, w, d, h, { side: (a, b, q) => mul(rock(a, b, q), 1.1), P: { seed: sd }, top: T.flat(0xc4beb0) });
          // dressed stone stacked by the cart road, waiting for wagons
          { const o = W2(-21, 61.8); tl.clear(o[0], o[1], 2.2); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) blk(o[0] - 1.2 + i * 0.85, o[1] - 0.5 + j * 0.7, 0, 0.8, 0.62, 0.5, i * 3 + j); blk(o[0] - 0.8, o[1] - 0.2, 0.5, 0.8, 0.62, 0.5, 9); blk(o[0] + 0.1, o[1] - 0.3, 0.5, 0.8, 0.62, 0.5, 10); B.cart(o[0] + 1.9, o[1] - 0.2); }
          // the masons' lodge: an open-fronted shed, a banker with a block on it
          { const o = W2(-8.5, 67.8); if (!tl.tall(o[0], o[1], 2.6)) { tl.clear(o[0], o[1], 2.6); shed(o[0] - 1.5, o[1] - 1.0, 3.0, 2.0, 1.4, 'x', 0x6a5642, T.ROOF_BROWN, 23); Q([o[0] - 1.1, o[1] + 1.01, 0], [2.2, 0, 0], [0, 0, 1.15], () => 0x2a2420, { n: [0, 1, 0], noShadow: true }); B.box(o[0] + 1.9, o[1] + 0.2, 0, 0.9, 0.5, 0.5, { side: T.wood, P: { c: 0x6a4c36 }, top: T.woodTop }); blk(o[0] + 2.05, o[1] + 0.25, 0.5, 0.55, 0.4, 0.35, 14); for (let i = 0; i < 6; i++) rockBlob(o[0] + 1.6 + h2(i, 4) * 1.4, o[1] + 0.9 + h2(i, 5) * 0.6, 0.03, 0.08, i); } }
          // the big tip, with the barrow run up it
          { const o = W2(-18, 70.5); if (!tl.tall(o[0], o[1], 2)) { tl.clear(o[0], o[1], 3.4); spoil(o[0], o[1], 2.7, 1.7, dust2, 51); spoil(o[0] + 2.2, o[1] - 1.0, 1.6, 1.0, dust2, 52); B.taper(o[0] + 0.2, o[1] - 3.4, 0.05, 0.16, o[0] + 0.1, o[1] - 0.3, 1.62, 0.16, 4, (p, q) => T.planks(q, p, 0x7a6a52), {}); B.box(o[0] - 0.15, o[1] - 3.9, 0, 0.5, 0.36, 0.3, { side: T.wood, P: { c: 0x6a4c36 }, top: T.flat(0xb0a898) }); } }
          // the lime kiln
          { const o = W2(19.5, 65.5); if (!tl.tall(o[0], o[1], 2.4)) { tl.clear(o[0], o[1], 2.6); B.cyl(o[0], o[1], 0, 1.25, 1.9, 14, T.facade, { P: { mat: 'stone', seed: 91, tint: 0xa8a294 }, top: (p, q, qq, a, b) => Math.hypot(a - 0.5, b - 0.5) < 0.3 ? (c.night ? 0xe0521e | FE : 0x2a2428) : 0x9c968a });
              Q([o[0] - 0.4, o[1] + 1.22, 0], [0.8, 0, 0], [0, 0, 0.9], (p, q, qq, a, b) => Math.hypot(a - 0.5, b * 0.9) > 0.55 ? -1 : c.night && b < 0.4 ? 0xe0521e | FE : 0x1e1a1a, { n: [0, 1, 0], cut: true, noShadow: true }); if (c.night) { B.flames.push({ x: o[0], y: o[1], z: 2.0, s: 1.3 }); E.addLight(o[0], o[1] + 0.6, 1.6, 6, [1.0, 0.55, 0.22], 1.5); }
              spoil(o[0] - 2.2, o[1] + 0.4, 1.0, 0.6, (p, q) => mul(0xe4e0d4, 0.9 + h2(Math.floor(p * 32), Math.floor(q * 40)) * 0.12), 61); B.barrel(o[0] + 1.7, o[1] + 0.6); B.barrel(o[0] + 1.9, o[1] + 1.2); } } } }, light: { L: [-0.6, 0.5, 0.64], amb: [0.5, 0.52, 0.6], sun: [1.0, 0.9, 0.7] },
      paths: [[[-16, 58.5, 1.8], [-9, 57.8, 2.2], [-2.5, 56.4, 4.3], [5.5, 56, 4.2], [12, 57.4, 2.2]]], start: [-15, 58.5], exit: [-15, 58.5],
      spots: { gate: [-13.5, 58.5], west: [-13.5, 58.5], floor: [-2.5, 56.4], green: [-2.5, 56.4], brand: [5.5, 56], pen: [7.6, 53.6], east: [12, 57.4], north: [-2, 52.6], south: [2, 60.2], crane: [-5.5, 53.2] },
      ground(x, y, c) { const d = x - y, s = x + y; if (s < e1(d) - 1) return -1; const q = c.locate(x, y); if (q[3] < 0.6 || s < 62.5 + T.fbm(x * 0.5, y * 0.5) * 2) { const pl = W2(11.5, 61.6); if (Math.hypot(x - pl[0], y - pl[1]) < 1.9 + T.fbm(x, y) * 0.5) return (T.fbm(x * 2, y * 2) > 0.5 ? 0x4a8a7a : 0x3a7a6c) | FWA; return dust(x, y); } return T.grass(x, y); },
      build(c) { const F = B.flora, V = c.V, X0 = c.wide ? (V.S0 - 16 + V.D0) / 2 - 1 : (c.S0 - 6 + c.D0) / 2 - 1, X1 = (c.S1 + V.D1) / 2 + 1, top = (x, y) => dust(x, y), SB = (c.wide ? V.S0 : c.S0) - 14;
        shelf({ x0: X0, x1: X1, sBack: SB, sFront: c.S1, edge: e1, behind: d => e1(d) - 2.6, z0: 0, z1: 1.7, side: rock, top, seed: 1 });
        shelf({ x0: X0, x1: X1, sBack: SB, sFront: c.S1, edge: d => e1(d) - 2.6 + Math.round(T.vn(d * 0.3, 9) * 2) * 0.5, behind: d => e1(d) - 5.4, z0: 1.7, z1: 3.5, side: rock, top, seed: 2 });
        shelf({ x0: X0, x1: X1, sBack: SB, sFront: c.S1, edge: d => e1(d) - 5.4 + Math.round(T.vn(d * 0.3, 14) * 2) * 0.5, z0: 3.5, z1: 5.3, side: rock, top: (x, y) => { const k = c.wide ? Math.min(1, c.edge(x - y, x + y) * 1.6) : 0; return c.frost(k > 0 && T.fbm(x * 0.55 + 3, y * 0.55) < 0.5 ? mul(T.grass(x, y), 1 - k * 0.3) : T.grass(x, y), x, y); }, seed: 3 });
        for (let i = 0; i < 9; i++) { const d = -15 + i * 3.6 + h2(i, 3) * 1.5, [x, y] = W2(d, e1(d) - 7.6 - h2(i, 4) * 2); F.pine(x, y, 5.3, 0.8 + h2(i, 5) * 0.4); }
        const blk = (d, s, w, dd, hh, sd) => { const [x, y] = W2(d, s); B.box(x - w / 2, y - dd / 2, 0, w, dd, hh, { side: (a, b, q) => mul(rock(a, b, q), 1.08), P: { seed: sd }, top: T.flat(0xc4beb0) }); c.ob(x, y, Math.max(w, dd) * 0.6); };
        blk(-6.4, 55.2, 0.9, 0.7, 0.6, 3); blk(0.6, 53.2, 1.1, 0.8, 0.7, 4); blk(1.4, 59.4, 0.8, 0.8, 0.5, 5); blk(9.4, 58.6, 1.0, 0.7, 0.6, 6);
        { const p = c.sp.crane; B.box(p[0] - 0.08, p[1] - 0.08, 0, 0.16, 0.16, 3.2, { side: F.bark(0x5c4432) }); B.taper(p[0], p[1], 3.0, 0.07, p[0] + 1.7, p[1] + 1.1, 3.9, 0.05, 5, F.bark(0x6a5038)); B.taper(p[0], p[1], 1.2, 0.06, p[0] + 1.0, p[1] + 0.65, 3.45, 0.04, 5, F.bark(0x6a5038), { noShadow: true }); B.box(p[0] + 1.68, p[1] + 1.08, 1.3, 0.03, 0.03, 2.6, { side: T.flat(0xc9b48a), noShadow: true }); B.box(p[0] + 1.4, p[1] + 0.8, 0.75, 0.6, 0.6, 0.55, { side: (a, b, q) => mul(rock(a, b, q), 1.1), top: T.flat(0xc4beb0) }); c.ob(p[0], p[1], 0.35); c.ob(p[0] + 1.7, p[1] + 1.1, 0.5); }
        { const p = c.sp.pen; for (let i = 0; i < 4; i++) fence(p[0] - 1 + (i === 1 ? 2 : 0), p[1] - 1 + (i === 2 ? 2 : 0), p[0] - 1 + (i === 0 || i === 1 ? 2 : 0) * (i < 2 ? 1 : 0) + (i === 2 ? 2 : 0), p[1] - 1 + (i === 1 || i === 2 ? 2 : 0) + (i === 3 ? 2 : 0), 0.7, 0x5c4432); }
        { const b = W2(4.2, 54.6); B.cyl(b[0], b[1], 0, 0.1, 0.6, 6, T.flat(0x3a3038), {}); B.cyl(b[0], b[1], 0.6, 0.3, 0.2, 8, T.flat(0x2a2428), { top: T.flat(0xe0521e) }); B.flames.push({ x: b[0], y: b[1], z: 0.85, s: 1.2 }); E.addLight(b[0], b[1], 1.0, 4.5, [1.0, 0.6, 0.25], 1.2); c.ob(b[0], b[1], 0.35); }
        { const q = W2(-10.5, 55.6); B.cart(q[0], q[1]); c.ob(q[0] + 0.7, q[1] + 0.4, 0.9); const l = W2(3.4, 50.3); Q([l[0], l[1] + 0.05, 0], [0.5, 0, 0], [0, 0.5, 1.7], (s, t, qq, a, b) => (a < 0.14 || a > 0.86 || (Math.floor(b * 8) & 1 && b > 0.05) && Math.floor(b * 16) % 2 === 0) ? 0x7a5a40 : -1, { cut: true, noShadow: true }); }
        c.low(160, 1611, (x, y, r, i, d, s) => { if (s < e1(d) + 0.5) return; if (r < 0.45) rockBlob(x, y, 0.03, 0.08 + r * 0.25, i); else if (r < 0.55 && s > 62) B.bush(x, y, { s: 0.7, pal: T.LEAF_D, noBlock: true, flowers: null }); }); } }); })();

  /* ---- 11. The Fen Causeway ---- */
  /* The surround: no wall of trees.  Water, reed beds, islets with pollard willows and drowned snags run on, and everything (ground,
   * water, trees, reeds) is mixed toward the colour of the mist the further out it stands, so the fen has no edge to see. */
  AdvZones.fen = (function () { let MC = 0x8c9a98, MK = 0.85; const isl = (x, y) => T.fbm(x * 0.33 + 7, y * 0.33), THATCH = T.pal(['#a8924e', '#b8a25a', '#98823e', '#8a7438']);
    const mistOf = sky => { if (/clear/.test(sky)) { MC = 0x9ab4c0; MK = 0.5; } else if (/dawn/.test(sky)) { MC = 0x9c8e98; MK = 0.8; } else { MC = 0x8c9a98; MK = 0.85; } };
    const far = e => Math.min(0.74, e * e * 1.5) * MK / 0.85, bog = (c, k) => mix(c & 0xffffff, MC, k * k * MK) | (c & 0x7f000000);
  return place({ id: 'fen', name: 'The Fen Causeway', wall: 'INTO THE BOG', sky: 'mist', light: { L: [-0.5, 0.6, 0.62], amb: [0.5, 0.56, 0.58], sun: [0.62, 0.62, 0.56], bg: [44, 52, 54] },
    wide: { side: 8, back: 10, front: 14, trees: 1700, low: 2600, dense: 1.25, hgt: () => 4.4, floor: bog, water: bog,
      tree(x, y, t) { const F = B.flora, land = isl(x, y) > 0.63, mk = far(t.e);
        if (land) { if (t.r < 0.62) willow(x, y, (t.front ? 1.25 : 0.85) + t.k * 0.6, MC, mk); else deadTree(x, y, 0.8 + t.k * 0.7, t.i, fade(F.bark(0x5a5048), MC, mk)); }
        else if (t.r < 0.13) deadTree(x, y, 0.6 + t.k * 0.6, t.i, fade(F.bark(0x4e4840), MC, mk));
        else if (t.r < 0.3) { const tx = fade(reedTex, MC, mk); for (let j = 0; j < 5; j++) reeds(x + (h2(t.i, j) - 0.5) * 1.6, y + (h2(t.i, j + 9) - 0.5) * 1.6, 0.5 + h2(t.i, j + 3) * 0.5, (t.front ? 1.1 : 0.7) + h2(t.i, j + 5) * 0.6, t.i + j, tx); }
        return true; },
      under(x, y, t) { const mk = far(t.e), r = t.r; if (r < 0.74) reeds(x, y, 0.4 + r * 0.5, 0.45 + h2(t.i, 9) * 0.7, t.i, fade(reedTex, MC, mk)); else if (r < 0.82) rockBlob(x, y, 0.02, 0.14, t.i);
        else if (r < 0.9 && isl(x, y) > 0.64) B.bush(x, y, { s: 0.7, pal: WILLOW, flowers: null, noBlock: true }); return true; },
      before(c, tl) { const F = B.flora;
        // the fowler's hut on its stilts, and the plank walk out to it
        { const o = W2(-12.5, 70.5), wd = 0x5a4a3a; if (!tl.tall(o[0], o[1], 3.2)) { tl.clear(o[0], o[1], 2.6); for (const p of [[-1.0, -0.8], [1.0, -0.8], [-1.0, 0.8], [1.0, 0.8]]) B.box(o[0] + p[0] - 0.07, o[1] + p[1] - 0.07, 0, 0.14, 0.14, 1.0, { side: T.flat(0x3e342a) });
            B.box(o[0] - 1.25, o[1] - 1.05, 1.0, 2.5, 2.1, 0.12, { side: T.wood, P: { c: wd }, top: (a, b) => T.planks(b, a, 0x6a5a48) }); B.box(o[0] - 0.9, o[1] - 0.8, 1.12, 1.7, 1.4, 1.0, { side: T.wood, P: { c: 0x6a5642 }, noTop: true }); B.gable(o[0] - 0.9, o[1] - 0.8, 2.12, 1.7, 1.4, 0.8, 'x', { P: { pal: THATCH, seed: 3 }, GP: { mat: 'timber', seed: 4 }, ov: 0.18 });
            Q([o[0] - 0.3, o[1] + 0.61, 1.12], [0.5, 0, 0], [0, 0, 0.8], () => 0x2a2420, { n: [0, 1, 0], noShadow: true });
            const a = [o[0], o[1] + 1.3], b = W2(-10.4, 61.2); for (let i = 0; i < 12; i++) { const u = i / 11, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; if (c.locate(x, y)[3] < 0.2) break; B.box(x - 0.28, y - 0.28, 0.1 + (1 - u) * 0.5, 0.56, 0.56, 0.07, { side: T.flat(0x4a3e32), top: (p, q) => T.planks(q, p, 0x6a5a48), noShadow: true }); if (i % 3 === 0) B.box(x - 0.34, y + 0.2, 0, 0.08, 0.08, 0.5 + (1 - u) * 0.5, { side: T.flat(0x3e342a), noShadow: true }); } } }
        // eel stakes and a punt lying off them
        { const o = W2(7, 66.5); tl.clear(o[0], o[1], 2.6); for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.3, x = o[0] + Math.cos(a) * 2.0, y = o[1] + Math.sin(a) * 2.0; B.box(x - 0.04, y - 0.04, 0, 0.08, 0.08, 0.55 + h2(i, 4) * 0.4, { side: T.flat(0x4a4038), noShadow: true }); if (i % 2) B.cone(x + 0.2, y + 0.1, 0.02, 0.16, 0.34, 6, (p, q) => mul(0x8a7648, 0.8 + h2(Math.floor(p * 32), Math.floor(q * 40) >> 1) * 0.3), {}); }
          B.box(o[0] - 0.4, o[1] - 0.2, -0.1, 1.9, 0.7, 0.34, { side: T.wood, P: { c: 0x5a4a3a }, top: (p, q) => (p > 0.1 && p < 1.8 && q > 0.1 && q < 0.6 ? 0x3a3028 : 0x6a5a48) }); B.taper(o[0] + 0.2, o[1] + 0.2, 0.2, 0.03, o[0] + 1.2, o[1] - 0.6, 1.9, 0.025, 4, T.flat(0x7a6a50), { noShadow: true }); }
        // the old ward stones, going away into the mist
        for (let i = 0; i < 8; i++) { const d = -23 + i * 6.4 + h2(i, 81) * 2, sS = 41.5 - Math.abs(i - 3.5) * 0.9 + h2(i, 82) * 2.5, o = W2(d, sS), mk = far(c.edge(d, sS)); tl.clear(o[0], o[1], 1.3); menhir(o[0], o[1], 0, 1.5 + h2(i, 83) * 1.1, 700 + i, fade(F.rockTex, MC, mk)); for (let j = 0; j < 3; j++) reeds(o[0] + (h2(i, j + 20) - 0.5) * 1.3, o[1] + 0.3 + h2(i, j + 30) * 0.5, 0.5, 0.6, i * 5 + j, fade(reedTex, MC, mk)); }
        // great willows that hang into the bottom of the picture
        for (const p of [[-21, 75.5, 2.0], [-4, 78, 2.2], [9.5, 75.5, 1.9], [20.5, 73, 2.1], [-25, 62.5, 1.7], [25.5, 61.5, 1.6]]) { const o = W2(p[0], p[1]); if (tl.tall(o[0], o[1], p[2] * 3.2)) continue; tl.clear(o[0], o[1], 2.2); for (let j = 0; j < 22; j++) { const a = h2(j, p[0] | 0) * TAU, rr = 0.6 + h2(j, 5) * 2.2; if (Math.cos(a) + Math.sin(a) < 1.1) E.blob([o[0] + Math.cos(a) * rr, o[1] + Math.sin(a) * rr, 0.06], 0.3 + h2(j, 6) * 0.3, T.leaves(WILLOW, null, 0), { seed: j }); } willow(o[0], o[1], p[2], MC, far(c.edge(p[0], p[1])) * 0.5); }
        // marsh lights, far off
        for (const p of [[-18, 47], [14, 44.5], [22, 66], [-6, 72]]) { const o = W2(p[0], p[1]); E.blob([o[0], o[1], 0.6], 0.09, () => 0xc8ffe0 | FE, { f: E.F_NOAO }); E.addLight(o[0], o[1], 0.6, 2.6, [0.5, 0.95, 0.75], 0.7); } } },
    paths: [[[-16, 57, 1.5], [-9.5, 58.2, 1.5], [-4, 56.6, 1.6], [2, 56, 3.6], [8.5, 57.6, 1.5], [16, 56.6, 1.6]]], start: [-15, 57.2], exit: [-15, 57.2],
    spots: { west: [-14, 57.2], mid1: [-9.5, 58.2], isle: [2, 56], green: [2, 56], mid2: [8.5, 57.6], east: [14.5, 56.8], north: [1, 53.2], south: [3, 58.6] },
    ground(x, y, c) { const q = c.locT(x, y), dt = q[3], tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.7, y * 0.7), d = x - y; mistOf(c.sky);
      if (dt < -0.25 + n * 0.3) { if ((Math.abs(d + 6.8) < 0.9 || Math.abs(d - 11.6) < 0.9) && q[2] < 2) return T.planks(y, x, 0x6a5a48); return dt < -0.7 ? mul(T.dirt(x, y), 0.8) : mul(T.grass(x, y), 0.82); }
      if (dt < 0.25 + n * 0.3) return h2(tx >> 1, ty >> 1) < 0.5 ? 0x4a5a38 : 0x5a4e3a; const isl = T.fbm(x * 0.33 + 7, y * 0.33); if (isl > 0.64) return mul(T.grass(x, y), 0.78);
      if (h2(tx >> 2, ty >> 1) < 0.03) return 0x6a8a4e; return (T.fbm(x * 1.5, y * 1.5 + 4) > 0.55 ? 0x3a5c58 : 0x2e4c4c) | FWA; },
    build(c) { const F = B.flora;
      c.scatter(70, 1701, (x, y, d, s, r, i, m) => { if (m < 1.4 || c.hides(x, y, 3.6)) return; if (T.fbm(x * 0.33 + 7, y * 0.33) > 0.62 || r < 0.25) { if (r < 0.6) deadTree(x, y, 0.8 + r * 0.6, i); else B.tree(x, y, { s: 1.1, pal: T.LEAF_Y, flowers: null, n: 8 }); } });
      c.scatter(260, 1711, (x, y, d, s, r, i, m) => { if (m < 0.15) return; if (r < 0.7) reeds(x, y, 0.4 + r * 0.5, 0.5 + h2(i, 9) * 0.6, i); else if (r < 0.8) rockBlob(x, y, 0.02, 0.14, i); });
      { const g = c.sp.isle; deadTree(g[0] - 2.2, g[1] - 2.2, 1.3, 77); c.ob(g[0] - 2.2, g[1] - 2.2, 0.4); B.box(g[0] + 1.6, g[1] - 2.2, 0, 0.3, 0.3, 1.2, { side: F.rockTex, P: { seed: 5 }, top: T.flat(0x6a8a44) }); c.ob(g[0] + 1.75, g[1] - 2.05, 0.35); F.boulder(g[0] - 1.2, g[1] + 1.9, 0.4); c.ob(g[0] - 1.2, g[1] + 1.9, 0.4);
        const b = W2(6, 60.6); B.box(b[0], b[1], -0.1, 1.9, 0.7, 0.34, { side: T.wood, P: { c: 0x5a4a3a }, top: (s, t) => (s > 0.1 && s < 1.8 && t > 0.1 && t < 0.6 ? 0x3a3028 : 0x6a5a48) }); }
      for (const p of [[-12, 55.6], [6, 55.4], [12.5, 58.4]]) { const [x, y] = W2(p[0], p[1]); B.box(x - 0.05, y - 0.05, 0, 0.1, 0.1, 1.5, { side: T.flat(0x4a4038), noShadow: true }); B.flames.push({ x, y, z: 1.6, s: 0.6 }); E.addLight(x, y, 1.6, 3.5, [1.0, 0.7, 0.4], 0.9); }
      for (let i = 0; i < 30; i++) B.flies.push([c.sp.isle[0] - 8 + h2(i, 41) * 16, c.sp.isle[1] - 8 + h2(i, 42) * 16, 0.4 + h2(i, 43) * 1.2, i]); } }); })();

  /* ---- 12. Hart's Hollow: a glade, a cold fire, a way out the far side ---- */
  /* The surround: deep old wood.  More of the giants, a darker floor with few pools of light, fern, fungus and windfall; a spring pool
   * with its brook running away to the front, a fallen giant, the Hart Stone in its ring of pale caps. */
  AdvZones.hollow = (function () { let TL = null; const gap = (x, y) => { const d = x - y, s = x + y; return s > 70 && ((d > 2.6 && d < 11.4) || (d > -16.5 && d < -4.6)); };      // no big timber in front of the pool or the fallen giant: a crown hides twenty feet of ground behind it
    const POND = W2(7, 70.5), pond = (x, y) => Math.hypot(x - POND[0], y - POND[1]) / (2.0 + T.fbm(x * 0.8, y * 0.8) * 0.9), brook = (x, y) => { const s = x + y; return s < 71 ? 9 : Math.abs(x - y - 7 - Math.sin((s - 71) * 0.45) * 1.6 - (s - 71) * 0.25); };
  return place({ id: 'hollow', name: 'Hart\'s Hollow', wall: 'INTO THE TREES', light: { amb: [0.4, 0.47, 0.53], sun: [1.0, 0.88, 0.55] },
    wide: { trees: 1500, low: 1300, dense: 1.15, hgt: f => f ? 9 : 9.5, keep: (x, y, d, s, low) => pond(x, y) < (low ? 1.05 : 1.5) || brook(x, y) < (low ? 0.5 : 1.0) || (!low && gap(x, y)),
      floor: (c, k, dap, x, y) => mul(c, 1 - k * (gap(x, y) ? 0.5 : 1) * (dap > 0.6 ? 0.1 : dap > 0.52 ? 0.36 : 0.56)),
      tree(x, y, t) { const g = 0.9 + t.k * 0.45; if (t.r < 0.7 || (t.front && TL.tall(x, y, g * 8.6))) return false; B.flora.giant(x, y, g); return true; },
      under(x, y, t, c) { const F = B.flora, r = t.r; if (r < 0.4) F.fern(x, y, 0.7 + r * 1.2); else if (r < 0.48) { F.mushroom(x, y, 1.3); F.mushroom(x + 0.2, y + 0.1, 0.9); F.mushroom(x - 0.1, y + 0.2, 1.1); } else if (r < 0.53) { F.glowshroom(x, y, 1.2); F.glowshroom(x + 0.16, y + 0.1, 0.9); if (c.night && t.i % 3 === 0) E.addLight(x, y, 0.4, 2.4, [0.3, 0.85, 0.8], 0.7); }
        else if (r < 0.57 && t.s < c.S1 + 2) F.log(x, y, 1.3 + r); else return false; return true; },
      before(c, tl) { TL = tl; const F = B.flora, bk = F.bark(0x66523e), moss = T.leaves(T.pal(['#4a8a3a', '#5e9a44', '#3e7a34']), null, 0);
        // a giant come down, long ago
        { const o = W2(-13, 71.5), L = 6.4; if (!tl.tall(o[0] + 3, o[1], 1.6)) { for (let u = 0.5; u < L; u += 1.5) tl.clear(o[0] + u, o[1] + 0.5, 1.5); hlog(o[0], o[1] + 0.5, 0.6, 0.66, o[0] + L, o[1] + 0.5, 0.52, 0.5, 11, bk, { cap: heart });
            for (let i = 0; i < 16; i++) E.blob([o[0] + 0.3 + h2(i, 11) * (L - 0.6), o[1] + 0.25 + h2(i, 12) * 0.5, 1.12], 0.16 + h2(i, 13) * 0.14, moss, { seed: i }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; E.blob([o[0] - 0.1, o[1] + 0.5 + Math.cos(a) * 0.8, 0.7 + Math.sin(a) * 0.6], 0.3, (p, q, ix, iy) => h2(ix >> 1, iy >> 1) < 0.14 ? 0x8a7a66 : 0x3e2e24, { seed: i }); }
            for (let i = 0; i < 5; i++) F.mushroom(o[0] + 1 + i * 1.1, o[1] + 1.1, 1.2 + h2(i, 3)); F.fern(o[0] + 2.2, o[1] + 1.4, 1.2); F.fern(o[0] + 5, o[1] + 1.3, 1.0); B.taper(o[0] + 3.4, o[1] + 0.5, 1.0, 0.2, o[0] + 3.7, o[1] + 0.3, 2.5, 0.07, 6, bk); } }
        // the spring pool
        { tl.clear(POND[0], POND[1], 3.0); for (let i = 0; i < 9; i++) { const a = 2.2 + i * 0.42, x = POND[0] + Math.cos(a) * 2.6, y = POND[1] + Math.sin(a) * 2.6; if (i % 3 === 0) F.boulder(x, y, 0.32 + h2(i, 5) * 0.2); else F.fern(x, y, 0.9); } }
        // the Hart Stone
        { const o = W2(-21.5, 50.5); tl.clear(o[0], o[1], 2.4); menhir(o[0], o[1], 0, 2.6, 801); for (let i = 0; i < 9; i++) E.blob([o[0] + 0.05 + (h2(i, 3) - 0.5) * 0.4, o[1] + 0.25, 0.3 + i * 0.22], 0.14, moss, { seed: i }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; F.glowshroom(o[0] + Math.cos(a) * 1.3, o[1] + Math.sin(a) * 1.3, 0.9 + h2(i, 3) * 0.7); } E.addLight(o[0], o[1], 0.5, 3.2, [0.3, 0.85, 0.8], c.night ? 1.1 : 0.5); }
        { const o = W2(21, 62.5); tl.clear(o[0], o[1], 1.6); F.stump(o[0], o[1]); F.stump(o[0] + 0.9, o[1] - 0.5); F.log(o[0] - 0.4, o[1] + 0.9, 2.2); } } },
    paths: [[[-16, 57.5, 1.8], [-9, 57, 2.0], [-1, 56, 5.4], [6.5, 57, 2.0], [11.6, 56, 3.4], [16, 57, 1.8]]], start: [-15, 57.5], exit: [-15, 57.5],
    spots: { west: [-14, 57.5], fire: [-1.6, 56.6], glade: [-1, 56], green: [-1, 56], far: [11.6, 56], east: [14.8, 56.8], north: [-2.5, 51.6], south: [0, 60.6], ne: [3.4, 52.6] },
    ground(x, y, c) { const F = B.flora, q = c.locT(x, y), r = road(x, y, q, 0.6); if (r) return mul(r, 0.88); const m = c.locate(x, y)[3];
      if (c.wide && x + y > 66) { const p = pond(x, y), b = brook(x, y); if (p < 1 || b < 0.34) return (T.fbm(x * 1.8, y * 1.8 + 3) > 0.56 ? 0x35686a : 0x24484e) | FWA; if (p < 1.12 || b < 0.48) return h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.45 ? 0x6e6a5e : 0x3e3428; } if (m < -0.2 + T.fbm(x * 0.8, y * 0.8) * 0.9) return T.fbm(x * 1.1 + 3, y * 1.1) > 0.6 ? F.floorTex(x, y) : mul(T.grass(x, y), 0.95); return F.deepFloor(x, y); },
    build(c) { const F = B.flora, f = c.sp.fire, g = c.sp.glade;
      if (c.night) campfire(c.obst, f[0], f[1], 2.6, 9); else { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; E.blob([f[0] + Math.cos(a) * 0.36, f[1] + Math.sin(a) * 0.36, 0.05], 0.1, F.boulderTex(900 + i), { f: E.F_NOAO }); } B.box(f[0] - 0.25, f[1] - 0.05, 0, 0.5, 0.1, 0.1, { side: T.flat(0x2a2428) }); c.ob(f[0], f[1], 0.45); }
      F.log(f[0] - 0.6, f[1] + 1.5, 1.8); c.ob(f[0] + 0.2, f[1] + 1.5, 0.55); tent(g[0] - 2.2, g[1] - 4.6, 1.8, 2.0, 1.1, 'y', 0x8a7a58); c.ob(g[0] - 1.3, g[1] - 3.6, 1.1);
      { const o = [g[0] + 2.4, g[1] - 5.6]; F.giant(o[0], o[1], 1.15); c.ob(o[0], o[1], 0.7); const b = W2(11.6, 53.4); F.boulder(b[0], b[1], 0.7); c.ob(b[0], b[1], 0.7); F.stump(g[0] + 3.4, g[1] + 1.6); c.ob(g[0] + 3.4, g[1] + 1.6, 0.35); }
      c.woods(700, 1801, 'deep', 1.3); c.low(260, 1811, (x, y, r, i) => { if (r < 0.5) F.fern(x, y, 0.55 + r * 0.6); else if (r < 0.64) B.bush(x, y, { s: 0.8 + r * 0.4, pal: T.LEAF_D, fp: 0.1, noBlock: true }); else if (r < 0.74) F.boulder(x, y, 0.15 + r * 0.2); else if (r < 0.84) { F.mushroom(x, y, 1.2); } else if (r < 0.88) F.glowshroom(x, y, 1.1); });
      for (let i = 0; i < 40; i++) B.flies.push([g[0] - 9 + h2(i, 41) * 18, g[1] - 9 + h2(i, 42) * 18, 0.5 + h2(i, 43) * 1.6, i]); } }); })();
})();
