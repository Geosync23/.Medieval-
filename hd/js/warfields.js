'use strict';
/* The four story battlefields of hd/war.html.  Each is an object with the same shape as Battlefield
 * (battlefield.js) so combat.js can bake it, plus a field frame used by war.js:
 *   org, ax, sd        origin and unit axes of the field: a runs along the advance (Harrowmark attacks toward +a),
 *                      c across it (toward the camera for the band fields)
 *   len, wid           half-length and half-width in world units
 *   P(a, c) -> [x, y]  AC(x, y) -> [a, c]      clamp(f)      inside(x, y, pad)
 *   stds               fixed standards: { x, y, z, pole, cols, dev, big }
 *   spots              named places used by the battle script (gate, engines, gaps, ...)
 *   smokes             [x, y, z, dark] columns of smoke drawn by war.js
 * Rules of the engine respected here: only +x, +y and +z faces are visible, so everything tall stands behind the
 * far edge (low s) or beyond a band field's two ends; what lies between the camera and the men is kept low.
 *   1, 2  Harrow Keep's east wall and the edge of Underwall: a diamond field, the wall along y facing +x
 *   3     Fenwick: a band field, burnt common, zigzag palisade, the town and its Tally House beyond
 *   4     The Black Field: a wide band under the square towers of Drossen */
const WarFields = {};
(function () {
  const h2 = E.h2, Q = E.quad, mul = T.mul, mix = T.mix, U = 32, V = 40, R2 = Math.SQRT1_2, TAU = 6.28318;
  const FL = () => B.flora;
  const HARROW = { main: 0xc8302c, trim: 0xe8c84a, alt: 0xf4efe0 }, DROSSEN = { main: 0x26222c, trim: 0xc8302c, alt: 0x8e2026, finial: 0x9aa0ac };
  WarFields.HARROW = HARROW; WarFields.DROSSEN = DROSSEN;

  /* ---------- the field frame ---------- */
  function frame(o) {
    const F = { org: o.org, ax: o.ax, sd: [-o.ax[1], o.ax[0]], len: o.len, wid: o.wid, obst: [], flags: [], stds: [], smokes: [], spots: {}, fires: [] };
    if (o.sd) F.sd = o.sd;
    F.P = (a, c) => [F.org[0] + F.ax[0] * a + F.sd[0] * c, F.org[1] + F.ax[1] * a + F.sd[1] * c];
    F.AC = (x, y) => { const dx = x - F.org[0], dy = y - F.org[1]; return [dx * F.ax[0] + dy * F.ax[1], dx * F.sd[0] + dy * F.sd[1]]; };
    const cut = o.cut || null;                             // optional extra limits in d and s (clipped diamond corners)
    F.clamp = function (f) {
      const dx = f.x - F.org[0], dy = f.y - F.org[1]; let a = dx * F.ax[0] + dy * F.ax[1], c = dx * F.sd[0] + dy * F.sd[1], ch = false;
      if (a < -F.len) { a = -F.len; ch = true; } else if (a > F.len) { a = F.len; ch = true; }
      if (c < -F.wid) { c = -F.wid; ch = true; } else if (c > F.wid) { c = F.wid; ch = true; }
      if (ch) { f.x = F.org[0] + F.ax[0] * a + F.sd[0] * c; f.y = F.org[1] + F.ax[1] * a + F.sd[1] * c; }
      if (cut) { let d = f.x - f.y, s = f.x + f.y, c2 = false; if (d > cut.d1) { d = cut.d1; c2 = true; } if (s > cut.s1) { s = cut.s1; c2 = true; } if (c2) { f.x = (s + d) / 2; f.y = (s - d) / 2; } }
    };
    F.inside = function (x, y, pad) {
      pad = pad || 0; const q = F.AC(x, y); if (Math.abs(q[0]) > F.len - pad || Math.abs(q[1]) > F.wid - pad) return false;
      if (cut && (x - y > cut.d1 - pad || x + y > cut.s1 - pad)) return false;
      for (let i = 0; i < F.obst.length; i++) { const ob = F.obst[i], ex = x - ob.x, ey = y - ob.y, r = ob.r + pad; if (ex * ex + ey * ey < r * r) return false; }
      return true;
    };
    const v = o.view; F.view = v; F.field = { d0: v.d0, d1: v.d1, s0: v.s0, s1: v.s1 };
    const pts = []; for (const d of [v.d0 - 2, v.d1 + 2]) for (const s of [v.s0 - 12, v.s1 + 1]) for (const z of [0, v.z + 1.5]) pts.push([(s + d) / 2, (s - d) / 2, z]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    F.bounds = Object.assign([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), v.z + 1.5], { pts, sms: o.sms || 22 });
    F.W2 = (d, s) => [(s + d) / 2, (s - d) / 2];
    F.groundQuad = tex => { const b = F.bounds; Q([b[0], b[1], 0], [b[2] - b[0], 0, 0], [0, b[3] - b[1], 0], (u, w) => tex(u + b[0], w + b[1]), { n: [0, 0, 1], noShadow: true }); };
    return F;
  }

  /* ---------- shared ground ---------- */
  const GRASS = T.pal(['#487f38', '#538d3c', '#5f9a42', '#6ca648', '#7ab250']), DRY = T.pal(['#a8a458', '#b6b060', '#98984e']);
  const WHEAT = T.pal(['#d9b44e', '#e4c25a', '#c9a344', '#edd06c']), STUB = T.pal(['#c9b77a', '#d4c388', '#bba868', '#b09a5c']), CLOVER = T.pal(['#4f8f44', '#5a9c48', '#468640']);
  const ROCK = T.pal(['#8a8478', '#7c776e', '#989284', '#6e6a64', '#a39c8c', '#847c70']);
  const ASH = T.pal(['#3a3634', '#46413e', '#2e2b2a', '#524c48', '#5e5852']), SCORCH = T.pal(['#6a5f4a', '#5a5040', '#746a52', '#4c4438']);
  const SLATE = T.pal(['#5c5a5e', '#646268', '#54525a', '#6c6a70', '#4c4a52', '#74727a']);
  function meadow(x, y, flowers) {
    const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.35, y * 0.35), r = h2(tx, ty >> 1);
    let i = Math.min(4, Math.max(0, (n * 4.8 + (h2(tx >> 1, ty >> 2) - 0.5) * 1.6) | 0));
    const dry = T.fbm(x * 0.8 + 9, y * 0.8); if (dry > 0.64 && h2(tx >> 1, ty >> 1) < (dry - 0.62) * 2.4) return DRY[(r * 3) | 0];
    const fl = T.fbm(x * 0.5 + 40, y * 0.5 + 13);
    if (flowers !== 0 && fl > 0.56 && h2(tx >> 1, (ty >> 1) + 5) < (fl - 0.56) * 0.45 * (flowers || 1)) { const k = T.vn(x * 0.22 + 3, y * 0.22); return (tx & 1) === (ty & 1) ? (k < 0.4 ? 0xe8698a : k < 0.7 ? 0xf4efe0 : 0xeccb4c) : (k < 0.4 ? 0xd8414f : 0xe6d870); }
    if (r < 0.08) i = Math.min(4, i + 1); else if (r > 0.94) i = Math.max(0, i - 1);
    return GRASS[i];
  }
  function plotTex(k, tx, ty) {
    if (k === 0) { const row = ((tx % 5) + 5) % 5, c = WHEAT[(h2(tx >> 1, ty >> 2) * 4) | 0]; if (h2(tx, (ty >> 1) + 31) < 0.004) return 0xe07a4a; return row === 0 ? mul(c, 0.74) : row === 1 ? mul(c, 0.9) : (h2(tx, ty) < 0.12 ? mul(c, 1.1) : c); }
    if (k === 1) { const row = ((ty % 6) + 6) % 6, c = STUB[(h2(tx >> 2, ty >> 1) * 4) | 0]; return row === 0 ? (tx & 1 ? 0x8f7c4a : mul(c, 0.8)) : (h2(tx, ty) < 0.06 ? 0x9a8a54 : c); }
    const c = CLOVER[(h2(tx >> 1, ty >> 1) * 3) | 0]; if (h2(tx >> 1, (ty >> 1) + 9) < 0.09) return (tx & 1) === (ty & 1) ? (h2(tx >> 3, ty >> 3) < 0.5 ? 0xc98ad8 : 0xf0c4e0) : 0xa56be0; return c;
  }
  function plots(P, x, y) {         // P: [[cx, cy, hx, hy, kind]...]; returns a colour or -2
    for (let i = 0; i < P.length; i++) {
      const p = P[i], ex = p[2] - Math.abs(x - p[0]) + (T.vn(y * 1.3, i) - 0.5) * 0.3, ey = p[3] - Math.abs(y - p[1]) + (T.vn(x * 1.3, i + 9) - 0.5) * 0.3, e = Math.min(ex, ey);
      if (e > 0) { if (e < 0.14) return h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5 ? 0x6a5a3c : GRASS[0]; return plotTex(p[4], Math.floor(x * U), Math.floor(y * U)); }
    }
    return -2;
  }

  /* ---------- shared textures and parts ---------- */
  const CS = (seed, tint, o) => Object.assign({ mat: 'stone', seed, tint: tint || 0xa8a49c, band: 60, quoin: false }, o || {});
  const flag = (x, y) => { const tx = Math.floor(x * U), ty = Math.floor(y * U), cx = tx >> 4, cy = ty >> 4, lx = tx & 15, ly = ty & 15; return lx === 0 || ly === 0 ? 0x8a857a : mul(0xb4ad9e, 0.92 + h2(cx, cy) * 0.14 + h2(tx, ty) * 0.04); };
  function merlons(axis, c, a0, a1, z, t, tint, top) {
    for (let a = a0 + 0.08; a < a1 - 0.3; a += 0.66) { if (axis === 'x') B.box(a, c, z, 0.36, t, 0.42, { side: T.facade, P: CS(4, tint, { band: 0 }), top: T.flat(top || 0xb4ad9e) }); else B.box(c, a, z, t, 0.36, 0.42, { side: T.facade, P: CS(5, tint, { band: 0 }), top: T.flat(top || 0xb4ad9e) }); }
  }
  function curtain(axis, c, a0, a1, h, th, o) {      // axis 'y': runs along y, the visible face looks +x
    o = o || {}; const P = CS(o.seed || 31, o.tint, { feats: o.feats, band: o.band === undefined ? 60 : o.band }), top = o.walk || flag;
    if (axis === 'x') { B.box(a0, c, 0, a1 - a0, th, h, { side: T.facade, Py: P, Px: CS(32, o.tint), top: (s, t) => top(s + a0, t + c) }); merlons('x', c + th - 0.22, a0, a1, h, 0.22, o.tint, o.cap); merlons('x', c, a0, a1, h, 0.22, o.tint, o.cap); }
    else { B.box(c, a0, 0, th, a1 - a0, h, { side: T.facade, Px: P, Py: CS(34, o.tint), top: (s, t) => top(s + c, t + a0) }); merlons('y', c + th - 0.22, a0, a1, h, 0.22, o.tint, o.cap); merlons('y', c, a0, a1, h, 0.22, o.tint, o.cap); }
  }
  const slit = (X, Y) => (Y >= 0 && Y < 18 && Math.abs(X) < 2) ? 0x1d1924 : (Y >= -2 && Y < 20 && Math.abs(X) < 4) ? 0xb0a898 : -2;
  function towerTex(seed, levels, tint) {
    return function (s, t, q) {
      const X = Math.floor(s * U), Y = Math.floor(t * V), Ht = Math.round(q.vl * V), cell = Math.floor(X / 52), lx = X - cell * 52 - 26;
      for (const ly of levels) { if (h2(cell + seed, ly) >= 0.6) continue; const c = slit(lx, Y - ly); if (c !== -2) return c; }
      if (Y >= Ht - 4) return mul(mix(0xb9b1a0, tint, 0.5), Y === Ht - 1 ? 1.1 : 0.9);
      return mul(T.stoneAt(X, Y, seed, tint), 1 - 0.2 * Math.max(0, 1 - Y / 16));
    };
  }
  function roundTower(cx, cy, r, h, o) {
    o = o || {}; const n = 16, seed = o.seed || 7, tint = o.tint || 0xa8a49c;
    B.cyl(cx, cy, 0, r, h, n, towerTex(seed, o.levels || [56, 136, 216], tint), {});
    B.cyl(cx, cy, h, r + 0.2, 0.5, n, towerTex(seed + 1, [], tint), { top: (s, t) => flag(s + cx, t + cy) });
    if (o.roof) { B.cyl(cx, cy, h + 0.5, r - 0.05, 0.5, n, towerTex(seed + 2, [4], tint), {}); B.cone(cx, cy, h + 1.0, r + 0.35, o.roofH || r * 2.2, n, T.roof, { P: { pal: o.roof, seed } }); return h + 1.0 + (o.roofH || r * 2.2); }
    const m = Math.round(n * 0.75); for (let i = 0; i < m; i++) { const a = i / m * TAU + 0.2, rr = r + 0.04; B.box(cx + Math.cos(a) * rr - 0.17, cy + Math.sin(a) * rr - 0.17, h + 0.5, 0.34, 0.34, 0.42, { side: T.facade, P: CS(6, tint, { band: 0 }), top: T.flat(0xb4ad9e) }); }
    return h + 0.5;
  }
  function block(x, y, w, d, h, o) {                 // square stone building with a parapet
    o = o || {}; const seed = o.seed || 60, tint = o.tint;
    B.box(x, y, 0, w, d, h, { side: T.facade, Px: CS(seed, tint, { feats: o.fx, quoin: o.quoin !== false, band: o.band || 64 }), Py: CS(seed + 1, tint, { feats: o.fy, quoin: o.quoin !== false, band: o.band || 64 }), top: (s, t) => (o.walk || flag)(s + x, t + y) });
    merlons('x', y + d - 0.22, x, x + w, h, 0.22, tint, o.cap); merlons('x', y, x, x + w, h, 0.22, tint, o.cap); merlons('y', x + w - 0.22, y, y + d, h, 0.22, tint, o.cap); merlons('y', x, y, y + d, h, 0.22, tint, o.cap);
  }
  const dryStone = (s, t, q) => {
    const X = Math.floor(s * U) + ((q.P && q.P.seed) | 0) * 13, Y = Math.floor(t * V), row = Math.floor(Y / 5), ly = Y - row * 5, off = (h2(row, 7) * 9) | 0, wd = 6 + ((h2(row, 3) * 4) | 0);
    const col = Math.floor((X + off) / wd), lx = X + off - col * wd; let f = 0.94 + h2(X, Y) * 0.1;
    if (ly === 0 || lx === 0) f *= 0.56; else if (ly === 4) f *= 1.12; else if (lx === wd - 1) f *= 0.84;
    let c = ROCK[(h2(col, row + 40) * ROCK.length) | 0]; if (h2(col + 5, row) < 0.12 && ly > 1) c = mix(c, 0x5f8a3e, 0.7);
    return mul(c, f);
  };
  const capStone = (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * U), col = Math.floor((X + (Y >> 2)) / 8), lx = (X + (Y >> 2)) - col * 8; const c = ROCK[(h2(col, 91) * ROCK.length) | 0]; return mul(c, lx === 0 ? 0.62 : 1.02 + h2(X, Y) * 0.1); };
  const STRAW = T.pal(['#d9b85a', '#c9a548', '#e6c868', '#b8943e', '#eed47a']);
  const strawTex = sd => (dx, dy, ix, iy) => { const r = h2((ix + sd) >> 1, (iy * 3 + ix) >> 3); let c = STRAW[(r * 5) | 0]; if (((iy + (ix >> 1) + sd) % 6) === 0) c = mul(c, 0.72); if (dy > 0.55) c = mul(c, 0.8); return c; };
  let sdc = 1, CUR = null;
  function haystack(x, y, sc, solid) {
    sc = sc || 1; const k = sdc++ * 7;
    E.blob([x, y, 0.3 * sc], 0.52 * sc, strawTex(k)); E.blob([x + 0.02, y + 0.02, 0.6 * sc], 0.36 * sc, strawTex(k + 3)); E.blob([x, y, 0.82 * sc], 0.17 * sc, strawTex(k + 5));
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + k; E.blob([x + Math.cos(a) * 0.5 * sc, y + Math.sin(a) * 0.5 * sc, 0.07], 0.13 * sc, strawTex(k + i), { f: E.F_NOAO }); }
    if (solid) CUR.obst.push({ x, y, r: 0.62 * sc });
  }
  function fieldWall(x, y, len, axis, seed, solid) {      // dry-stone wall, 0.46 high
    const w = axis === 'x' ? len : 0.36, dd = axis === 'x' ? 0.36 : len, bt = FL().boulderTex;
    B.box(x, y, 0, w, dd, 0.46, { side: dryStone, P: { seed }, top: capStone });
    for (let i = 0; i < len / 0.42; i++) { const u = 0.1 + i * 0.42 + h2(i, seed) * 0.1; if (u > len - 0.1) break; E.blob(axis === 'x' ? [x + u, y + 0.18, 0.47] : [x + 0.18, y + u, 0.47], 0.13 + h2(i, seed + 1) * 0.04, bt(seed * 9 + i), { f: E.F_NOAO }); }
    if (solid === false) return; const n = Math.max(2, Math.round((len + 0.4) / 0.85));
    for (let i = 0; i < n; i++) { const u = -0.2 + (len + 0.4) * (i + 0.5) / n; CUR.obst.push(axis === 'x' ? { x: x + u, y: y + 0.18, r: 0.5 } : { x: x + 0.18, y: y + u, r: 0.5 }); }
  }
  function railFence(x0, y0, x1, y1, col) {              // low two-rail fence between two points
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 1.4)), rail = c => (u, v) => mul(c, 0.86 + h2(Math.floor(u * U) >> 2, Math.floor(v * V)) * 0.22), c0 = col || 0x7a5a40;
    for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, ya = y0 + (y1 - y0) * i / n, ex = (x1 - x0) / n, ey = (y1 - y0) / n;
      Q([xa, ya, 0.2], [ex, ey, 0], [0, 0, 0.07], rail(c0), {}); Q([xa, ya, 0.4], [ex, ey, 0], [0, 0, 0.07], rail(mul(c0, 1.1)), {});
      B.box(xa - 0.05, ya - 0.05, 0, 0.1, 0.1, 0.56, { side: T.flat(mul(c0, 0.75)), top: T.flat(c0) }); }
    B.box(x1 - 0.05, y1 - 0.05, 0, 0.1, 0.1, 0.56, { side: T.flat(mul(c0, 0.75)), top: T.flat(c0) });
  }
  function campfire(x, y, glow) {
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; E.blob([x + Math.cos(a) * 0.36, y + Math.sin(a) * 0.36, 0.05], 0.1, FL().boulderTex(900 + i), { f: E.F_NOAO }); }
    B.box(x - 0.25, y - 0.05, 0, 0.5, 0.1, 0.1, { side: FL().bark(0x4a3626) }); B.box(x - 0.05, y - 0.25, 0.06, 0.1, 0.5, 0.1, { side: FL().bark(0x3a2a1e) });
    B.flames.push({ x, y, z: 0.16, s: 2.2 }); E.addLight(x, y, 0.7, glow || 7, [1.0, 0.6, 0.25], 1.6); CUR.smokes.push([x, y, 0.9, 0]);
    CUR.obst.push({ x, y, r: 0.5, fire: true });
  }
  function brazier(x, y, z, glow) {                      // iron basket of coals on a tripod, or on a wall top when z > 0
    z = z || 0; if (!z) { for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; Q([x + Math.cos(a) * 0.22, y + Math.sin(a) * 0.22, 0], [0.04, 0, 0], [-Math.cos(a) * 0.2, -Math.sin(a) * 0.2, 0.7], T.flat(0x2a2630), { noShadow: true }); } }
    B.cyl(x, y, z + (z ? 0 : 0.66), 0.2, 0.2, 8, (s, t) => (Math.floor(s * 32) & 1) ? 0x2a2630 : 0x4a4452, { top: T.emis(0xe86a2a) });
    B.flames.push({ x, y, z: z + (z ? 0.25 : 0.9), s: 1.7 }); E.addLight(x, y, z + 1.0, glow || 6, [1.0, 0.5, 0.22], 1.5);
    if (!z) CUR.obst.push({ x, y, r: 0.32, fire: true });
  }
  function tent(x, y, w, dd, rise, axis, a, b) {
    const canvasTex = (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * 34), st = Math.floor(X / 10) & 1; return mul(st ? a : b, (X % 10 === 0 ? 0.84 : 0.97) + h2(X >> 2, Y >> 2) * 0.06 - (Y < 3 ? 0.14 : 0)); };
    const front = (s, t, q, u, v) => { const Ht = q.vl * V, Y = t * V, top = (1 - Math.abs(2 * u - 1)) * Ht; if (Y > top) return -1; if (Math.abs(2 * u - 1) < 0.5 * (1 - v * 1.25)) return Y < 3 ? 0x3a3038 : 0x221c24; if (top - Y < 3) return mul(a, 0.8); return mul(b, 0.92 + h2(Math.floor(s * U) >> 2, 2) * 0.08); };
    B.gable(x, y, 0, w, dd, rise, axis, { tex: canvasTex, gtex: front, P: {}, GP: {}, ov: 0.06 });
  }
  function burntTree(x, y, s, solid) {                    // a fire-killed tree: tapered black trunk and bare limbs
    const bk = FL().bark(0x2a2624), top = 2.4 * s;
    B.taper(x, y, 0, 0.26 * s, x, y, 0.5 * s, 0.15 * s, 7, bk); B.taper(x, y, 0.5 * s, 0.15 * s, x + 0.08 * s, y - 0.04 * s, top, 0.05 * s, 7, bk);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + h2(sdc, i) * 2, z0 = (1.0 + i * 0.32) * s, L = (0.8 - i * 0.12) * s; B.taper(x, y, z0, 0.06 * s, x + Math.cos(a) * L, y + Math.sin(a) * L, z0 + L * 0.7, 0.02 * s, 5, bk); }
    sdc++; if (solid) CUR.obst.push({ x, y, r: 0.34 });
  }
  function stakes(x, y, n, ex, ey, lean) {               // a row of low sharpened stakes (never taller than a man's knee to chest)
    for (let i = 0; i < n; i++) { const px = x + ex * i, py = y + ey * i; Q([px, py, 0], [0.07, 0, 0], [lean[0], lean[1], 0.62], T.flat(i & 1 ? 0x6a4c34 : 0x7a5a40), {}); Q([px, py + 0.07, 0], [0, -0.07, 0], [lean[0], lean[1], 0.62], T.flat(0x5a4030), { noShadow: true }); }
  }
  function house(x, y, w, d, o) {
    o = o || {}; const seed = o.seed || 1, pl = [0xe6d3a6, 0xe2d2a8, 0xd9c8a0, 0xeadcb8, 0xdccfa8][seed % 5], sh = [0x4f7a52, 0x8a3a32, 0x3a5a8a, 0x6a5a3a][seed % 4];
    return B.house({ x, y, w, d, floors: o.floors === undefined ? 1 : o.floors, axis: o.axis || 'x', seed, plaster: o.plaster || pl, shutter: sh, roof: o.roof || [T.ROOF_RED, T.ROOF_BROWN, T.ROOF_RED, T.ROOF_SLATE][seed % 4], rise: o.rise || 1.5, chimney: o.chimney,
      fy: o.fy || [{ k: 'door', x: 0.3, w: 18, h: 44, trim: 0xa8a294, lamp: false }, { k: 'win', x: 0.74, y: 24, w: 14, h: 22, sill: 0xb8ae9c, frame: 0x4d3528, curtain: 0xa84a3a }],
      fx: o.fx || [{ k: 'win', x: 0.5, y: 24, w: 14, h: 22, sill: 0xb8ae9c, frame: 0x4d3528, curtain: 0xd9c070 }] });
  }
  function clutter(F, n, seedBase, fn) {                  // tiny ground clutter inside the field; fn(x, y) false = skip
    for (let i = 0; i < n; i++) {
      const a = (h2(i, seedBase) * 2 - 1) * F.len, c = (h2(i, seedBase + 1) * 2 - 1) * F.wid, p = F.P(a, c), r = h2(i, seedBase + 2);
      if (!F.inside(p[0], p[1], 0.5) || (fn && fn(p[0], p[1], r, i) === false)) continue;
      if (r < 0.3) E.blob([p[0], p[1], 0.03], 0.07 + h2(i, seedBase + 3) * 0.06, FL().boulderTex(i), { f: E.F_NOAO });
      else if (r < 0.75) for (let j = 0; j < 3; j++) { const fx = p[0] + (h2(i, 905 + j) - 0.5) * 0.5, fy = p[1] + (h2(i, 915 + j) - 0.5) * 0.5; B.flowers(fx, fy, fx + 0.01, fy + 0.01, 0.01, 1, i + j, 0.8); }
      else B.bush(p[0], p[1], { s: 0.34 + h2(i, seedBase + 3) * 0.14, n: 2, pal: T.LEAF_G, flowers: null, noBlock: true });
    }
  }

  /* =====================================================================================================
   * 1 and 2: Harrow Keep's east wall.  The wall runs along y at x = X0 and looks east (+x) over the field;
   * the keep's roofs stand behind it, Underwall's houses along the far edge.  siege = true dresses it for
   * the second battle: trampled ground, craters, engine platforms.
   * ===================================================================================================== */
  function keepWall(siege) {
    const X0 = 20, OY = 40, len = siege ? 22 : 18, wid = siege ? 11 : 10, x0 = X0 + 1.2, x1 = x0 + 2 * len, yT = OY - wid, yB = OY + wid;
    const cut = { d1: x1 - yT - 7, s1: x1 + yB - 7 };
    const F = frame({ org: [x0 + len, OY], ax: [1, 0], sd: [0, 1], len, wid, cut, view: { d0: X0 - yB - 6, d1: cut.d1 + 2.5, s0: X0 + yT - 9.5, s1: cut.s1 + 2.2, z: 8.2 } });
    const roadY = x => OY + 1.1 * Math.sin((x - X0) * 0.13) + (x - X0) * 0.02;
    const PL = [[x1 + 5.2, OY - 5, 2.6, 3.6, 0], [x1 + 5.4, OY + 5.5, 2.4, 3.0, 2], [x0 + 9, yB + 4.6, 4.2, 2.2, 1], [x0 + 22, yB + 4.2, 4.6, 2.0, 0], [x0 + 33, yB + 4.4, 3.4, 2.1, 2]];
    const ENG = siege ? [F.P(len - 4.6, -6.2), F.P(len - 3.4, 0.6), F.P(len - 4.8, 7.0)] : [];
    const CRAT = siege ? [[x0 + 3.2, OY - 6.4, 0.9], [x0 + 5.6, OY + 4.4, 0.8], [x0 + 1.8, OY + 7.6, 0.7], [x0 + 8.4, OY - 2.2, 0.75], [x0 + 2.6, OY - 1.2, 0.6], [x0 + 11.5, OY + 8.2, 0.7]] : [];
    function ground(x, y) {
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.6, y * 0.6), hh = h2(tx >> 1, ty >> 1);
      if (x < X0 - 1.5) return n > 0.7 ? T.dirt(x, y) : T.cobble(x, y);                       // inside the keep
      if (x < X0 + 0.5 + n * 0.5) return mul(T.dirt(x, y), 0.8);                              // foot of the wall
      // Underwall: the lane and yards beyond the far edge
      if (y < yT - 0.7 && x < x1 - 3 + n * 2) { if (y > yT - 2.3 + n * 0.5) return hh < 0.2 ? meadow(x, y, 0) : T.dirt(x, y); return n > 0.62 ? T.dirt(x, y) : T.cobble(x, y); }
      const dr = Math.abs(y - roadY(x)), rw = 1.15 + n * 0.5;
      if (dr < rw && x < x1 + 9) { if (dr > rw - 0.34 && hh < 0.5) return meadow(x, y); const c = T.dirt(x, y); if (Math.abs(dr - 0.5) < 0.1) return mul(c, 0.82); if (dr < 0.2 && hh < 0.2) return GRASS[1]; return c; }
      for (const c of CRAT) { const d = Math.hypot(x - c[0], y - c[1]) - c[2] - (n - 0.5) * 0.4; if (d < 0) return mul(T.dirt(x, y), d < -0.35 ? 0.5 : 0.68); if (d < 0.3 && hh < 0.6) return mul(T.dirt(x, y), 0.9); }
      for (const e of ENG) { const d = Math.hypot(x - e[0], y - e[1]) - 2.3 - (n - 0.5) * 0.8; if (d < 0) return hh < 0.12 ? meadow(x, y, 0) : mul(T.dirt(x, y), 0.9); }
      const p = plots(PL, x, y); if (p !== -2) return p;
      if (siege) {      // a fortnight of camp and assault: the grass is going
        const mud = T.fbm(x * 0.45 + 31, y * 0.45 + 7) + Math.exp(-Math.pow((x - x0 - 5) / 7, 2)) * 0.22 + Math.exp(-Math.pow((x - x1 + 6) / 8, 2)) * 0.2;
        if (mud > 0.66 && hh < (mud - 0.64) * 3.2) return mul(T.dirt(x, y), 0.9);
        return meadow(x, y, 0.25);
      }
      const wear = Math.exp(-Math.pow((x - (x0 + len)) / 7, 2)) * (0.22 + T.fbm(x * 0.5 + 70, y * 0.5 + 3)); if (wear > 0.62 && hh < (wear - 0.62) * 2.4) return mul(T.dirt(x, y), 0.94);
      return meadow(x, y, 1.3);
    }
    F.build = function () {
      CUR = F; F.obst.length = 0; F.stds.length = 0; F.smokes.length = 0; sdc = 1;
      F.groundQuad(ground);
      const WT = 0xb2ab9c, yW0 = yT - 9, yW1 = yB + 14, H = 4.2;
      /* --- the keep behind the wall --- */
      B.house({ x: 10.6, y: OY - 10, w: 5.6, d: 15, floors: 0, h0: 4.4, base: 'stone', roof: T.ROOF_SLATE, rise: 2.3, axis: 'y', seed: 41, chimney: false, tint: WT, gmat: 'stone', gfeat: { k: 'glass', w: 16, h: 26, y: 10 }, fy: [], fx: [] });   // the north range
      block(4.4, OY - 7.4, 5.2, 5.2, 8.2, { seed: 61, tint: 0xaea79a, fx: [{ k: 'awin', x: 0.5, y: 250, w: 12, h: 26, frame: 0x4a4038 }, { k: 'awin', x: 0.5, y: 150, w: 12, h: 26, frame: 0x4a4038 }], fy: [{ k: 'awin', x: 0.5, y: 250, w: 12, h: 26, frame: 0x4a4038 }, { k: 'awin', x: 0.5, y: 150, w: 12, h: 26, frame: 0x4a4038 }] });   // the great tower
      roundTower(4.6, OY - 2.0, 0.9, 9.4, { seed: 9, tint: 0xaea79a, roof: T.ROOF_RED, roofH: 2.0, levels: [300] });
      F.stds.push({ x: 7, y: OY - 4.8, z: 8.6, pole: 2.6, cols: HARROW, dev: 2, big: true });
      roundTower(13.4, OY + 9.5, 1.5, 6.4, { seed: 12, tint: WT, roof: T.ROOF_RED, roofH: 3.0 });
      B.house({ x: 9.5, y: OY + 12.5, w: 4.4, d: 7, floors: 0, h0: 3.2, base: 'stone', roof: T.ROOF_SLATE, rise: 1.9, axis: 'y', seed: 47, chimney: false, tint: WT, gmat: 'stone', gfeat: { k: 'glass', w: 12, h: 20, y: 8 }, fy: [], fx: [] });     // the chapel
      for (let i = 0; i < 8; i++) { const tx = 12.2 + (i % 2) * 3.4 + h2(i, 3), ty = yW0 + 1.2 + i * 5.2; if (Math.abs(ty - OY) < 12 || ty > yB + 11) continue; B.tree(tx, ty, { s: 1.2 + h2(i, 4) * 0.4, pal: i & 1 ? T.LEAF_G : T.LEAF_D, flowers: i % 3 ? null : T.BLOSSOM, n: 9 }); }
      /* --- the east wall, its towers and the gatehouse --- */
      curtain('y', X0 - 1.6, yW0, OY - 2.4, H, 1.6, { seed: 31, tint: WT }); curtain('y', X0 - 1.6, OY + 2.4, yW1, H, 1.6, { seed: 35, tint: WT });
      const gy = 0.5, GH = 5.9;
      block(X0 - 2.6, OY - 2.4, 3.4, 4.8, GH, { seed: 71, tint: 0xb8b1a2, fx: [{ k: 'gothic', x: 0.5, w: 56, h: 88, trim: 0xc8c0ae, door: 0x5a3e28, lamp: false }, { k: 'awin', x: 0.22, y: 150, w: 8, h: 24, frame: 0x4a4038, lit: false }, { k: 'awin', x: 0.78, y: 150, w: 8, h: 24, frame: 0x4a4038, lit: false }] });
      for (const sg of [-1, 1]) { const ty = OY + sg * 2.4, top = roundTower(X0 + 0.8, ty, 0.82, GH + 0.8, { seed: 20 + sg, tint: 0xb8b1a2, roof: T.ROOF_RED, roofH: 2.1, levels: [120, 200] }); F.stds.push({ x: X0 + 0.8, y: ty, z: top - 0.1, pole: 1.5, cols: HARROW, dev: sg < 0 ? 0 : 1 }); }
      // the portcullis teeth and a hoarding over the gate
      B.box(X0 + 0.8, OY - 1.3, 3.5, 0.5, 2.6, 0.9, { side: T.wood, P: { c: 0x6a4a34 }, top: T.woodTop, Ptop: { c: 0x7a5a40 } });
      F.stds.push({ x: X0 - 0.9, y: OY, z: GH + 0.4, pole: 3.0, cols: HARROW, dev: 0, big: true });
      const tyA = yT - 4.6, tyB = yB + 5.2;
      roundTower(X0 - 0.6, tyA, 1.7, 5.9, { seed: 14, tint: WT, roof: T.ROOF_RED, roofH: 3.3 }); roundTower(X0 - 0.6, tyB, 1.7, 5.9, { seed: 17, tint: WT });
      F.stds.push({ x: X0 - 0.6, y: tyB, z: 6.4, pole: 2.2, cols: HARROW, dev: 2 });
      if (siege) {      // where the stones have been landing
        for (const p of [[X0 + 0.5, OY - 7.4], [X0 + 0.7, OY + 5.2], [X0 + 0.6, OY + 9.3]]) { for (let i = 0; i < 6; i++) E.blob([p[0] + h2(i, p[1] | 0) * 1.1, p[1] + (h2(i, 7) - 0.5) * 1.6, 0.1 + h2(i, 9) * 0.1], 0.16 + h2(i, 5) * 0.16, FL().boulderTex(300 + i), { f: i > 2 ? E.F_NOAO : 0 }); }
        Q([X0 + 0.02, OY - 6.0, 2.2], [0, -2.4, 0], [0, 0, 1.6], (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V), d = Math.hypot(X - 38, (Y - 30) * 1.2) + h2(X >> 2, Y >> 2) * 9; return d < 15 ? 0x3a3438 : d < 22 ? mul(0x8a8478, 0.8) : -1; }, { n: [1, 0, 0], cut: true, noShadow: true });
        Q([X0 + 0.02, OY + 9.4, 1.2], [0, -2.0, 0], [0, 0, 1.5], (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V), d = Math.hypot(X - 30, (Y - 30) * 1.1) + h2(X >> 2, Y >> 2) * 8; return d < 12 ? 0x3a3438 : d < 18 ? mul(0x8a8478, 0.8) : -1; }, { n: [1, 0, 0], cut: true, noShadow: true });
      }
      /* --- Underwall along the far edge --- */
      const ROW = [[x0 + 1.4, 3.3, 2.8, 1], [x0 + 5.6, 3.0, 2.6, 4], [x0 + 9.5, 3.6, 2.9, 6], [x0 + 14.2, 3.1, 2.7, 9], [x0 + 18.4, 3.4, 2.8, 11], [x0 + 22.9, 3.0, 2.6, 14], [x0 + 26.8, 3.5, 2.8, 16]];
      ROW.forEach((h, i) => { house(h[0], yT - 2.3 - h[2], h[1], h[2], { seed: h[3], floors: i % 3 === 1 ? 2 : 1, rise: 1.4 + (i % 2) * 0.25 }); });
      const ROW2 = [[x0 + 0.2, 3.6, 3.0, 21], [x0 + 4.6, 3.4, 2.9, 23], [x0 + 12.0, 3.8, 3.0, 26], [x0 + 16.6, 3.2, 2.8, 28], [x0 + 21.0, 3.6, 3.0, 31], [x0 + 25.6, 3.4, 2.8, 34]];
      ROW2.forEach((h, i) => { house(h[0], yT - 7.4 - h[2], h[1], h[2], { seed: h[3], floors: 2, axis: i & 1 ? 'y' : 'x' }); });
      { const cx = x0 + 8.6, cy = yT - 9.6, st = CS(75, 0xb4ad9e, { feats: [{ k: 'awin', x: 0.5, y: 150, w: 10, h: 22, frame: 0x4a4038, lit: false }] });      // the church of Underwall
        B.box(cx, cy, 0, 1.5, 1.5, 5.4, { side: T.facade, P: st, noTop: true }); B.box(cx - 0.06, cy - 0.06, 5.4, 1.62, 1.62, 0.12, { side: T.flat(0x9a948a) }); B.pyramid(cx, cy, 5.52, 1.5, 1.5, 1.9, { P: { pal: T.ROOF_SLATE, seed: 9 }, ov: 0.1 }); }
      // the town's edge, hastily closed: carts, barrels, a trestle
      for (const p of [[x0 + 4.4, 0], [x0 + 12.8, 1], [x0 + 21.8, 0], [x0 + 30.5, 1]]) { const y = yT - 1.6; if (p[1]) { B.cart(p[0], y - 0.3); } else { B.barrel(p[0], y); B.barrel(p[0] + 0.62, y + 0.1); B.crate(p[0] + 1.25, y - 0.2); B.sack(p[0] + 0.3, y + 0.6); } }
      for (let i = 0; i < 5; i++) { const x = x0 + 1 + i * 6.9; railFence(x, yT - 1.0, x + 2.6, yT - 1.0, 0x86664a); }
      F.stds.push({ x: x0 + 11.4, y: yT - 1.3, z: 0, pole: 2.2, cols: HARROW, dev: 1 });
      // woods past the last house, and behind the town
      const placed = [];
      for (let i = 0; i < 700; i++) {
        const x = x0 + 30 + h2(i, 811) * (2 * len - 20), y = yT - 1.6 - h2(i, 812) * 13, r = h2(i, 813);
        if (x - y > F.view.d1 + 2 || (x < x0 + 31.5 && y > yT - 6)) continue; if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 1.15)) continue; placed.push([x, y]);
        if (r < 0.5) B.tree(x, y, { s: 1.2 + h2(i, 814) * 0.55, pal: [T.LEAF_D, T.LEAF_G, T.LEAF_D, T.LEAF_Y, T.LEAF_G][i % 5], flowers: null, n: 10 }); else if (r < 0.82) FL().pine(x, y, 0, 0.95 + h2(i, 814) * 0.45); else FL().birch(x, y, 0.95 + h2(i, 814) * 0.3);
      }
      for (let i = 0; i < 26; i++) { const x = x0 - 0.5 + i * 1.35, y = yT - 13.6 - h2(i, 77) * 2.4; if (h2(i, 5) < 0.75) FL().pine(x, y, 0, 1.1 + h2(i, 6) * 0.4); }
      /* --- on the field: low cover only --- */
      if (!siege) {
        haystack(x0 + 15.5, OY - 6.2, 1, true); haystack(x0 + 20.5, OY + 6.6, 0.95, true); haystack(x0 + 27, OY - 2.8, 1.05, true);
        fieldWall(x0 + 13, OY + 3.4, 2.6, 'y', 3); fieldWall(x0 + 23.4, OY - 7.8, 2.4, 'x', 5);
        B.cart(x0 + 9.2, OY + 7.4); F.obst.push({ x: x0 + 9.9, y: OY + 7.8, r: 0.9 });
      } else {
        fieldWall(x0 + 12.4, OY - 6.5, 2.2, 'y', 3); fieldWall(x0 + 12.6, OY + 4.6, 2.2, 'y', 5);
        for (const e of ENG) { for (let i = 0; i < 5; i++) { const a = i * 1.3 + e[0]; E.blob([e[0] + 1.6 + Math.cos(a) * 0.5, e[1] + Math.sin(a) * 0.9, 0.12], 0.15 + h2(i, 3) * 0.06, FL().boulderTex(500 + i), {}); } stakes(e[0] - 2.6, e[1] - 1.6, 7, 0, 0.5, [-0.3, 0, 0]); }
        // the besiegers' camp beyond the end of the field: low tents in Saltmere green
        for (const p of [[x1 + 2.6, OY - 7.5], [x1 + 3.2, OY - 1.5], [x1 + 2.8, OY + 4.5]]) tent(p[0], p[1], 1.8, 2.1, 1.15, 'y', 0x2f9a8a, 0xe8e0c8);
      }
      clutter(F, siege ? 60 : 130, 901, (x, y) => Math.abs(y - roadY(x)) > 1.6 && !ENG.some(e => Math.hypot(x - e[0], y - e[1]) < 3));
      /* --- near edge and the enemy's end: only low things --- */
      railFence(x0 + 1, yB + 1.4, x0 + 16, yB + 1.4); railFence(x0 + 18.4, yB + 1.4, x1 - 6, yB + 1.4);
      for (let i = 0; i < 150; i++) {
        const near = i < 95, x = near ? x0 - 0.5 + h2(i, 601) * (2 * len + 2) : x1 + 0.9 + h2(i, 601) * 7.5, y = near ? yB + 1.9 + h2(i, 602) * 5 : yT + h2(i, 602) * 2 * wid, r = h2(i, 603);
        if (plots(PL, x, y) !== -2 || Math.abs(y - roadY(x)) < 1.6) continue;
        if (r < 0.34) B.bush(x, y, { s: 0.55 + h2(i, 604) * 0.45, n: 3, pal: T.LEAF_D, flowers: i % 3 ? null : T.FLOWERS, fp: 0.14, noBlock: true });
        else if (r < 0.5) FL().fern(x, y, 0.5 + h2(i, 604) * 0.4); else if (r < 0.64) FL().boulder(x, y, 0.12 + h2(i, 604) * 0.2);
        else if (r < 0.9) for (let j = 0; j < 5; j++) { const fx = x + (h2(i, 905 + j) - 0.5) * 0.7, fy = y + (h2(i, 915 + j) - 0.5) * 0.7; B.flowers(fx, fy, fx + 0.01, fy + 0.01, 0.01, 1, i + j, 0.9); }
        else FL().stump(x, y);
      }
      haystack(x1 + 3.4, OY + 9.5, 0.9); haystack(x1 + 4.6, OY - 9.4, 0.85);
    };
    F.king = F.P(-len + 3.2, 0.4);
    F.spots = { gate: [X0 + 1.3, OY], engines: ENG, wallX: X0 };
    F.light = siege ? { L: [0.28, 0.52, 0.8], sun: [0.78, 0.76, 0.7], amb: [0.5, 0.52, 0.6], fill: [0.14, 0.14, 0.14], lamp: 0.3 }
      : { L: [0.6, 0.22, 0.76], sun: [1.0, 0.88, 0.62], amb: [0.47, 0.5, 0.6], fill: [0.15, 0.13, 0.1], lamp: 0.2 };
    return F;
  }

  /* =====================================================================================================
   * 3: Fenwick.  A band field: Harrowmark comes on from the left across the burnt common toward the
   * palisade (a zigzag, so both of its faces show) and the occupied town at the right end.
   * ===================================================================================================== */
  function fenwick() {
    const len = 27, wid = 11.5, SC = 62, org = [SC / 2, SC / 2];
    const F = frame({ org, ax: [R2, -R2], sd: [R2, R2], len, wid, view: { d0: -(len * 1.4142 + 5.5), d1: len * 1.4142 + 7.5, s0: SC - wid * 1.4142 - 10.5, s1: SC + wid * 1.4142 + 2.6, z: 7.6 } });
    const PA = 12.5;                                        // the palisade's line (a)
    const burn = (x, y) => { const q = F.AC(x, y); return (T.fbm(x * 0.3 + 5, y * 0.3) - 0.42) * 2.4 + Math.exp(-Math.pow((q[0] - 1) / 13, 2)) * 0.9 - (q[0] > PA ? (q[0] - PA) * 0.5 : 0) - (q[0] < -len + 6 ? (-len + 6 - q[0]) * 0.25 : 0); };
    const laneC = a => -1 + 1.6 * Math.sin(a * 0.12 + 1);   // the road across the common into the town
    function ground(x, y) {
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.6, y * 0.6), hh = h2(tx >> 1, ty >> 1), q = F.AC(x, y), a = q[0], c = q[1];
      if (a > PA + 3.5 + n * 1.5 && (c < -wid + 1 || a > len - 1.5 || c < -wid + 3.5 + n)) return n > 0.66 ? T.dirt(x, y) : T.cobble(x, y);      // the town's streets
      const dr = Math.abs(c - laneC(a)), rw = 1.15 + n * 0.5;
      if (dr < rw) { const cc = T.dirt(x, y); if (dr > rw - 0.34 && hh < 0.5) return burn(x, y) > 0.7 ? ASH[(hh * 5) | 0] : meadow(x, y, 0); if (Math.abs(dr - 0.5) < 0.1) return mul(cc, 0.8); return mul(cc, 0.94); }
      if (a > PA - 2.2 && a < PA + 0.5 && Math.abs(Math.abs(c) - 5.9) > 1.4 && Math.abs(c) > 1.4 && c > -wid + 0.5) { if (hh < 0.75) return mul(T.dirt(x, y), a > PA - 1.6 && a < PA - 0.5 ? 0.6 : 0.82); }     // the ditch before the stakes
      const b = burn(x, y);
      if (b > 0.9) { const k = h2(tx >> 1, (ty >> 1) + 3); if (k < 0.012) return (tx & 1) ? 0xe86a2a : 0xf0a03a; return ASH[Math.min(4, (hh * 3 + n * 2.4) | 0)]; }
      if (b > 0.45) { if (hh < (b - 0.45) * 2.2) return ASH[(hh * 9) % 5 | 0]; return SCORCH[(h2(tx >> 1, ty >> 2) * 4) | 0]; }
      if (b > 0.2 && hh < 0.5) return SCORCH[(hh * 8) | 0];
      return meadow(x, y, a < -len + 8 ? 1 : 0.2);
    }
    // palisade trace: from the far edge to the near edge in steps of +y then +x, with three gaps
    const SEG = []; { let p = F.P(PA + 0.2, -wid - 0.4); const step = 2.9; let i = 0; while (F.AC(p[0], p[1])[1] < wid + 0.6 && i < 20) { const q = i & 1 ? [p[0] + step, p[1]] : [p[0], p[1] + step]; SEG.push([p, q, i & 1 ? 'x' : 'y']); p = q; i++; } }
    const GAPS = [1, 5, 9].filter(i => i < SEG.length);
    const logs = (s, t, q) => { const X = Math.floor(s * U), Y = Math.floor(t * V), Ht = Math.round(q.vl * V), col = Math.floor(X / 7), lx = X - col * 7, top = Ht - 9 + Math.abs(lx - 3) * 3 - ((h2(col, 3) * 5) | 0); if (Y > top) return -1; const c = [0x7a5a40, 0x6a4c34, 0x86664a, 0x705238][(h2(col, 9) * 4) | 0]; if (Y > top - 3) return mul(0xc9b48a, 0.9); if (Math.abs(Y - 30) < 2 || Math.abs(Y - 12) < 2) return mul(0x4a3626, lx === 3 ? 1.2 : 1); return mul(c, (lx === 0 ? 0.6 : lx === 1 ? 0.85 : lx === 5 ? 1.12 : 1) + h2(X, Y >> 2) * 0.08); };
    F.build = function () {
      CUR = F; F.obst.length = 0; F.stds.length = 0; F.smokes.length = 0; sdc = 1;
      F.groundQuad(ground);
      const at = F.P;
      /* --- the palisade --- */
      SEG.forEach((sg, i) => {
        if (GAPS.indexOf(i) >= 0) { for (const e of [sg[0], sg[1]]) { B.cyl(e[0], e[1], 0, 0.2, 1.9, 7, FL().bark(0x5a4030), { top: T.flat(0x8a6a48) }); F.obst.push({ x: e[0], y: e[1], r: 0.3 }); } return; }
        const p = sg[0], q = sg[1], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (sg[2] === 'y') B.box(p[0] - 0.14, p[1], 0, 0.28, L, 1.75, { side: logs, cut: true, noTop: true }); else B.box(p[0], p[1] - 0.14, 0, L, 0.28, 1.75, { side: logs, cut: true, noTop: true });
        const n = Math.ceil(L / 0.62); for (let k = 0; k <= n; k++) F.obst.push({ x: p[0] + (q[0] - p[0]) * k / n, y: p[1] + (q[1] - p[1]) * k / n, r: 0.42 });
        // a fighting step and low stakes outside
        if (sg[2] === 'x') stakes(p[0] + 0.2, p[1] + 0.9, 6, 0.46, 0, [0, 0.28, 0]);
      });
      F.spots.gaps = GAPS.map(i => { const sg = SEG[i]; return [(sg[0][0] + sg[1][0]) / 2, (sg[0][1] + sg[1][1]) / 2]; });
      /* --- Fenwick behind it: the right end and the far edge --- */
      const TH = at(PA + 9.5, -wid - 4.6);                  // the Tally House: stone hall with a clock-less tower, Drossen's colours on it
      B.house({ x: TH[0] - 2.6, y: TH[1] - 2.2, w: 5.6, d: 4.2, floors: 1, h0: 2.6, base: 'stone', roof: T.ROOF_SLATE, rise: 2.1, axis: 'x', seed: 83, tint: 0xb0a898, plaster: 0xe2d6b4,
        fy: [{ k: 'gothic', x: 0.5, w: 26, h: 56, trim: 0xb8b0a0, door: 0x4a3424, lamp: false }, { k: 'awin', x: 0.16, y: 30, w: 12, h: 28, frame: 0x4a4038, sill: 0xa8a294, box: false }, { k: 'awin', x: 0.84, y: 30, w: 12, h: 28, frame: 0x4a4038, sill: 0xa8a294, box: false }], fx: [{ k: 'awin', x: 0.5, y: 30, w: 12, h: 28, frame: 0x4a4038, sill: 0xa8a294, box: false }] });
      block(TH[0] + 3.0, TH[1] - 2.6, 1.9, 1.9, 6.6, { seed: 85, tint: 0xb0a898, fx: [{ k: 'awin', x: 0.5, y: 200, w: 10, h: 24, frame: 0x4a4038 }], fy: [{ k: 'awin', x: 0.5, y: 200, w: 10, h: 24, frame: 0x4a4038 }] });
      F.stds.push({ x: TH[0] + 3.95, y: TH[1] - 1.65, z: 7.0, pole: 2.6, cols: DROSSEN, dev: 3, big: true });
      for (const k of [0.25, 0.75]) Q([TH[0] - 2.6 + 5.6 * k - 0.3, TH[1] + 2.03, 1.3], [0.6, 0, 0], [0, 0, 2.4], (s, t) => { const Y = Math.floor(t * V); return Y < 3 ? -1 : (Math.floor(s * U) % 19 < 2 || Y % 30 < 3) ? 0xc8302c : 0x26222c; }, { n: [0, 1, 0], cut: true, noShadow: true });       // hanging banners in ruled black and red
      F.spots.tally = [TH[0], TH[1] + 3.4];
      // houses along the far edge behind the palisade, and round the right end
      let hs = 0; for (let a = PA + 3.5; a < len + 9; a += 4.3) { const p = at(a, -wid - 3.2 - (hs & 1) * 1.2); if (Math.hypot(p[0] - TH[0], p[1] - TH[1]) < 6.5) { hs++; continue; } house(p[0] - 1.6, p[1] - 2.9, 3.2, 2.8, { seed: 40 + hs * 3, floors: hs % 3 ? 1 : 2, axis: hs & 1 ? 'y' : 'x' }); hs++; }
      for (let i = 0; i < 9; i++) { const p = at(PA + 2 + i * 3.6, -wid - 8.5 - (i & 1) * 1.5); house(p[0] - 1.7, p[1] - 3, 3.4, 3.0, { seed: 60 + i * 2, floors: 2, axis: i & 1 ? 'x' : 'y' }); }
      for (let i = 0; i < 7; i++) { const c = -wid + 2.5 + i * 3.5, p = at(len + 3.6 + (i & 1) * 2.6, c); house(p[0] - 1.6, p[1] - 1.4, 3.2, 2.8, { seed: 90 + i * 3, floors: i % 3 === 0 ? 2 : 1, axis: i & 1 ? 'x' : 'y' }); }
      for (let i = 0; i < 6; i++) { const p = at(len + 8.5 + (i & 1) * 2, -wid + 4 + i * 3.9); house(p[0] - 1.6, p[1] - 1.4, 3.3, 2.9, { seed: 120 + i * 3, floors: 2, axis: i & 1 ? 'y' : 'x' }); }
      // inside the palisade: watch fires, stacked stores, the enemy's tents (low)
      { const p = at(PA + 6, -4.5); campfire(p[0], p[1]); } { const p = at(PA + 7, 6.2); campfire(p[0], p[1]); }
      for (const q of [[PA + 9, 8.6], [PA + 11.5, 3.2], [PA + 10, -7.6]]) { const p = at(q[0], q[1]); tent(p[0] - 0.9, p[1] - 1.0, 1.8, 2.0, 1.1, 'y', 0x26222c, 0x8a8a92); }
      { const p = at(PA + 4.2, 9.6); B.barrel(p[0], p[1]); B.crate(p[0] + 0.6, p[1] - 0.4); B.sack(p[0] - 0.4, p[1] + 0.5); F.obst.push({ x: p[0] + 0.3, y: p[1], r: 0.7 }); }
      F.stds.push((() => { const p = at(PA + 5.2, 0.4); return { x: p[0], y: p[1], z: 0, pole: 2.6, cols: DROSSEN, dev: 3 }; })());
      /* --- the burnt common --- */
      for (const q of [[-9, -6.5, 1.0], [-2.5, 7.4, 0.9], [4.6, -3.2, 1.1], [7.5, 8.6, 0.85], [-14.5, 3.4, 0.95]]) { const p = at(q[0], q[1]); burntTree(p[0], p[1], q[2], true); }
      for (let i = 0; i < 10; i++) { const p = at(-12 + h2(i, 41) * 22, (h2(i, 42) * 2 - 1) * (wid - 1)); if (!F.inside(p[0], p[1], 0.8)) continue; B.cyl(p[0], p[1], 0, 0.22, 0.22 + h2(i, 43) * 0.2, 7, FL().bark(0x2a2624), { top: T.flat(0x1e1c1c) }); }
      { const p = at(-5.5, -1.8); B.box(p[0], p[1], 0.1, 1.3, 0.75, 0.08, { side: T.flat(0x2a2624), top: T.flat(0x3a3432) }); B.box(p[0], p[1], 0.18, 1.3, 0.06, 0.22, { side: T.flat(0x2e2a28) }); E.blob([p[0] + 0.3, p[1] + 0.9, 0.2], 0.3, () => 0x2a2624, {}); F.obst.push({ x: p[0] + 0.65, y: p[1] + 0.4, r: 0.85 }); F.smokes.push([p[0] + 0.6, p[1] + 0.4, 0.4, 1]); }   // a burnt-out cart
      for (const q of [[-1, -8.5], [2.5, 4], [-10, 9], [8.5, -8]]) { const p = at(q[0], q[1]); F.smokes.push([p[0], p[1], 0.1, 1]); }
      // charred lengths of the common's fence
      for (const q of [[-17, -4, 3], [-16.6, 5.5, 2.2], [-7.4, 2.6, 1.6]]) { const p = at(q[0], q[1]); railFence(p[0], p[1], p[0] + q[2] * 0.4, p[1] + q[2], 0x3a3230); }
      clutter(F, 90, 931, (x, y, r) => burn(x, y) < 0.3 && F.AC(x, y)[0] < PA - 3);
      /* --- Harrowmark's end: green, living country --- */
      for (const q of [[-len - 3.2, -6, 0], [-len - 3.4, 2.5, 1], [-len - 3.0, 9, 0]]) { const p = at(q[0], q[1]); tent(p[0] - 0.9, p[1] - 1.0, 1.8, 2.1, 1.2, q[2] ? 'x' : 'y', 0xc23a32, 0xeadfc4); }
      F.stds.push((() => { const p = at(-len - 1.4, -1.5); return { x: p[0], y: p[1], z: 0, pole: 2.6, cols: HARROW, dev: 2 }; })());
      const placed = [];
      for (let i = 0; i < 1700; i++) {
        const a = -len - 8 + h2(i, 811) * (len + PA + 9), c = -wid - 1.6 - h2(i, 812) * 9.5, r = h2(i, 813), p = at(a, c);
        if (a > PA - 2 - (c + wid) * 0.4) continue; if (placed.some(o => Math.hypot(o[0] - p[0], o[1] - p[1]) < (r < 0.5 ? 1.25 : 1.0))) continue; placed.push(p);
        const dead = burn(p[0], p[1]) > 0.5 && a > -8;
        if (dead) { burntTree(p[0], p[1], 0.9 + h2(i, 814) * 0.5); continue; }
        if (r < 0.5) B.tree(p[0], p[1], { s: 1.25 + h2(i, 814) * 0.55, pal: [T.LEAF_D, T.LEAF_G, T.LEAF_Y, T.LEAF_D, T.LEAF_G][i % 5], flowers: null, n: 10 }); else if (r < 0.8) FL().pine(p[0], p[1], 0, 0.95 + h2(i, 814) * 0.45); else FL().birch(p[0], p[1], 0.95 + h2(i, 814) * 0.3);
      }
      for (let i = 0; i < 5; i++) { const p = at(-len - 4.6 - (i & 1), -wid + 1.5 + i * 5.2); if (i & 1) FL().birch(p[0], p[1], 1.05); else B.tree(p[0], p[1], { s: 1.35, pal: T.LEAF_G, flowers: null, n: 10 }); }
      /* --- near edge: low --- */
      for (let i = 0; i < 150; i++) {
        const a = -len - 5 + h2(i, 601) * (2 * len + 8), c = wid + 0.9 + h2(i, 602) * 2.6, p = at(a, c), r = h2(i, 603), b = burn(p[0], p[1]) > 0.45;
        if (Math.abs(c - laneC(a)) < 1.6) continue;
        if (b) { if (r < 0.3) B.cyl(p[0], p[1], 0, 0.16, 0.2, 6, FL().bark(0x2a2624), { top: T.flat(0x1e1c1c) }); else if (r < 0.5) FL().boulder(p[0], p[1], 0.14 + h2(i, 604) * 0.16); continue; }
        if (r < 0.36) B.bush(p[0], p[1], { s: 0.55 + h2(i, 604) * 0.45, n: 3, pal: T.LEAF_D, flowers: i % 3 ? null : T.FLOWERS, fp: 0.14, noBlock: true });
        else if (r < 0.52) FL().fern(p[0], p[1], 0.5 + h2(i, 604) * 0.4); else if (r < 0.66) FL().boulder(p[0], p[1], 0.12 + h2(i, 604) * 0.2); else if (r < 0.8) FL().stump(p[0], p[1]);
      }
      { const p0 = at(-len - 2, wid + 0.7), p1 = at(-4, wid + 0.7); railFence(p0[0], p0[1], p1[0], p1[1]); }
    };
    F.king = F.P(-len + 5.2, 0.5);
    F.spots.varrow = F.P(PA + 5.6, 0.2); F.spots.pal = PA;
    F.light = { L: [-0.5, 0.62, 0.72], sun: [0.9, 0.74, 0.5], amb: [0.47, 0.49, 0.58], fill: [0.14, 0.13, 0.12], lamp: 0.45 };
    return F;
  }

  /* =====================================================================================================
   * 4: The Black Field.  A wide grey plain ruled with roads and ditches, under the square towers of
   * Drossen along the far edge.  Harrowmark's camp, in colour, at the left end.
   * ===================================================================================================== */
  function blackField() {
    const len = 33, wid = 14.5, SC = 70, org = [SC / 2, SC / 2];
    const F = frame({ org, ax: [R2, -R2], sd: [R2, R2], len, wid, view: { d0: -(len * 1.4142 + 5.5), d1: len * 1.4142 + 5.5, s0: SC - wid * 1.4142 - 9.5, s1: SC + wid * 1.4142 + 2.4, z: 8.0 }, sms: 20 });
    const GA = 15;                                          // the gate's position along the field
    function ground(x, y) {
      const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.5, y * 0.5), hh = h2(tx >> 1, ty >> 1), q = F.AC(x, y), a = q[0], c = q[1];
      // the ruled plain: a paved road under the wall, a road out of the gate, ditches at measured intervals
      if (c < -wid - 0.2 && c > -wid - 2.4) { const k = ((Math.floor(a * 8) % 8) + 8) % 8, j = ((Math.floor(c * 8) % 6) + 6) % 6; return k === 0 || j === 0 ? 0x3e3c42 : SLATE[(h2(Math.floor(a), Math.floor(c * 1.33)) * 6) | 0]; }
      if (Math.abs(a - GA) < 1.5 && c < 2.5 + n) { const k = ((Math.floor(c * 8) % 8) + 8) % 8, j = ((Math.floor(a * 8) % 6) + 6) % 6; if (Math.abs(a - GA) > 1.35) return 0x36343a; return k === 0 || j === 0 ? 0x3e3c42 : SLATE[(h2(Math.floor(c), Math.floor(a * 1.33)) * 6) | 0]; }
      const da = ((a + 100) % 11) - 5.5; if (Math.abs(da) < 0.16 && a > -len + 9 && hh < 0.9) return Math.abs(da) < 0.07 ? 0x2c2a2e : 0x47443f;
      const g = T.fbm(x * 0.33 + 11, y * 0.33 + 4), wear = Math.exp(-Math.pow(a / 12, 2)) * 0.2;
      if (a < -len + 7 + n * 3) return g > 0.5 ? meadow(x, y, 0.5) : mul(meadow(x, y, 0), 0.9);                 // the last green, where the Host camped
      if (g + wear > 0.66) { return mul(ASH[Math.min(4, 1 + ((hh * 2.4 + n * 2) | 0))], 1.05); }
      if (g < 0.36 && hh < 0.5) return mul(DRY[(hh * 5) % 3 | 0], 0.6);
      const c0 = SLATE[(h2(tx >> 2, ty >> 1) * 6) | 0]; return mul(mix(c0, 0x6a6250, 0.45), 0.84 + n * 0.22 + (hh < 0.06 ? 0.12 : 0));
    }
    F.build = function () {
      CUR = F; F.obst.length = 0; F.stds.length = 0; F.smokes.length = 0; sdc = 1;
      F.groundQuad(ground);
      const at = F.P, BT = 0x5a5660, BT2 = 0x4c4852, CAP = 0x6c6872;
      const dark = (x, y) => { const tx = Math.floor(x * U), ty = Math.floor(y * U); return (tx & 15) === 0 || (ty & 15) === 0 ? 0x34323a : mul(0x4e4c56, 0.92 + h2(tx >> 4, ty >> 4) * 0.14); };
      /* --- Drossen: square towers at a measured interval, recessed curtain between, the gate tower in the line --- */
      const TW = 3.6, STEP = 5.4, cT = -wid - 5.6, HT = 7.2, HC = 4.9;
      const banner = (s, t) => { const X = Math.floor(s * U), Y = Math.floor(t * V); if (Y < 4 && Math.abs(X - 10) > 2 + Y * 2) return -1; return X < 2 || X > 17 ? 0x8e2026 : (Y % 24 < 3) ? 0x26222c : X > 7 && X < 12 ? 0x26222c : 0xc8302c; };
      let ti = 0;
      for (let a = -len + 16; a < len + 10; a += STEP * 1.4142, ti++) {
        const p = at(a, cT), gate = Math.abs(a - GA) < STEP * 0.72, w = gate ? 4.6 : TW, h = gate ? HT + 1.2 : HT, x = p[0] - w / 2, y = p[1] - w / 2;
        const win = { k: 'awin', x: 0.5, y: h * V - 86, w: 8, h: 26, frame: 0x2a2630, lit: ti % 2 === 0 };
        block(x, y, w, w, h, { seed: 200 + ti, tint: BT, cap: CAP, walk: dark, band: 40, fx: gate ? [{ k: 'gothic', x: 0.5, w: 54, h: 92, trim: 0x77737c, door: 0x2a2228, lamp: false }, win] : [win], fy: gate ? [{ k: 'gothic', x: 0.5, w: 54, h: 92, trim: 0x77737c, door: 0x2a2228, lamp: false }, win] : [win] });
        // long banners in ruled black and red on both visible faces
        Q([x + w * 0.5 - 0.3, y + w + 0.02, h - 4.1], [0.6, 0, 0], [0, 0, 3.4], banner, { n: [0, 1, 0], cut: true, noShadow: true }); Q([x + w + 0.02, y + w * 0.5 + 0.3, h - 4.1], [0, -0.6, 0], [0, 0, 3.4], banner, { n: [1, 0, 0], cut: true, noShadow: true });
        brazier(x + w - 0.5, y + w - 0.5, h + 0.02, 7);
        if (ti % 2 === 0 || gate) F.stds.push({ x: p[0], y: p[1], z: h + 0.4, pole: gate ? 3.2 : 2.2, cols: DROSSEN, dev: gate ? 5 : 3, big: gate });
        if (gate) { F.spots.gate = at(a, -wid - 1.2); F.spots.gateA = a; }
        // curtain to the next tower: back along y, then along x (a recess, so the towers stand proud)
        const q = at(a + STEP * 1.4142, cT); if (a + STEP * 1.4142 < len + 10) { curtain('y', p[0] + 0.3, q[1] - 0.2, p[1] - w / 2 + 0.1, HC, 1.2, { seed: 230 + ti, tint: BT2, cap: CAP, walk: dark, band: 40 }); curtain('x', p[1] - STEP - 0.4, p[0] + 0.3, q[0] - TW / 2 + 0.3, HC, 1.2, { seed: 260 + ti, tint: BT2, cap: CAP, walk: dark, band: 40 }); }
      }
      // the keep behind the line: one great square mass, mostly beyond the picture
      { const p = at(GA + 3, cT - 9.5); block(p[0] - 4, p[1] - 4, 8, 8, 10.5, { seed: 290, tint: 0x524e58, cap: CAP, walk: dark, band: 40, fx: [{ k: 'awin', x: 0.3, y: 330, w: 10, h: 30, frame: 0x2a2630 }, { k: 'awin', x: 0.7, y: 330, w: 10, h: 30, frame: 0x2a2630 }], fy: [{ k: 'awin', x: 0.3, y: 330, w: 10, h: 30, frame: 0x2a2630 }, { k: 'awin', x: 0.7, y: 330, w: 10, h: 30, frame: 0x2a2630 }] }); }
      /* --- the plain: ruled rows of stakes, milestones, braziers by the road; nothing taller than a man --- */
      for (let a = -len + 20; a < len - 1; a += 11) { for (const c of [-wid + 1.2, wid - 1.4]) { const p = at(a + 5.5, c); B.box(p[0] - 0.14, p[1] - 0.14, 0, 0.28, 0.28, 0.6, { side: T.flat(0x4a4852), top: T.flat(0x6c6872) }); B.box(p[0] - 0.1, p[1] - 0.1, 0.6, 0.2, 0.2, 0.1, { side: T.flat(0x8e2026), top: T.flat(0xc8302c) }); F.obst.push({ x: p[0], y: p[1], r: 0.3 }); } }
      for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { const p = at(GA + sg * 2.4, -wid + 1.6 + i * 4.2); brazier(p[0], p[1], 0, 7); }
      for (let i = 0; i < 4; i++) { const p = at(len - 3.2, -wid + 4 + i * 7); brazier(p[0], p[1], 0, 6); }
      for (let k = 0; k < 2; k++) { const p = at(len - 9 + k * 4, wid + 0.9); stakes(p[0], p[1], 8, 0.33, -0.33, [-0.2, 0.2, 0]); }
      for (let i = 0; i < 60; i++) { const a = -len + 10 + h2(i, 901) * (2 * len - 12), c = (h2(i, 902) * 2 - 1) * wid, p = at(a, c); if (!F.inside(p[0], p[1], 0.6) || Math.abs(a - GA) < 2.5) continue; if (h2(i, 903) < 0.6) E.blob([p[0], p[1], 0.03], 0.07 + h2(i, 904) * 0.07, FL().boulderTex(i), { f: E.F_NOAO }); else B.cyl(p[0], p[1], 0, 0.05, 0.3 + h2(i, 905) * 0.2, 4, T.flat(0x3a3634), { noShadow: true }); }
      // dead thorn and the odd killed tree behind the far road, between the towers and the field's left end
      for (let i = 0; i < 36; i++) { const a = -len - 6 + h2(i, 811) * 24, c = -wid - 2.8 - h2(i, 812) * 8, p = at(a, c); if (a > -len + 13 && c < -wid - 3) continue; if (a < -len + 6) { if (h2(i, 813) < 0.5) B.tree(p[0], p[1], { s: 1.2 + h2(i, 814) * 0.5, pal: i & 1 ? T.LEAF_G : T.LEAF_D, flowers: null, n: 10 }); else FL().pine(p[0], p[1], 0, 1 + h2(i, 814) * 0.4); } else burntTree(p[0], p[1], 0.9 + h2(i, 814) * 0.6); }
      /* --- Harrowmark's end: the camp, in colour --- */
      for (const q of [[-len - 3.0, -9.5, 0], [-len - 3.3, -3, 1], [-len - 3.0, 3.6, 0], [-len - 3.3, 10, 1]]) { const p = at(q[0], q[1]); tent(p[0] - 0.9, p[1] - 1.0, 1.9, 2.1, 1.25, q[2] ? 'x' : 'y', 0xc23a32, 0xeadfc4); }
      for (const q of [[-len - 1.2, -6.5, 2], [-len - 1.2, 0.4, 0], [-len - 1.2, 7, 1]]) { const p = at(q[0], q[1]); F.stds.push({ x: p[0], y: p[1], z: 0, pole: 2.8, cols: HARROW, dev: q[2], big: q[2] === 0 }); }
      { const p = at(-len - 1.8, 12.6); campfire(p[0], p[1]); } { const p = at(-len - 1.8, -12.4); campfire(p[0], p[1]); }
      /* --- near edge: low --- */
      for (let i = 0; i < 170; i++) {
        const a = -len - 5 + h2(i, 601) * (2 * len + 9), c = wid + 0.8 + h2(i, 602) * 2.2, p = at(a, c), r = h2(i, 603);
        if (a < -len + 8) { if (r < 0.4) B.bush(p[0], p[1], { s: 0.55 + h2(i, 604) * 0.4, n: 3, pal: T.LEAF_D, flowers: i % 3 ? null : T.FLOWERS, fp: 0.14, noBlock: true }); else if (r < 0.7) for (let j = 0; j < 4; j++) { const fx = p[0] + (h2(i, 905 + j) - 0.5) * 0.7, fy = p[1] + (h2(i, 915 + j) - 0.5) * 0.7; B.flowers(fx, fy, fx + 0.01, fy + 0.01, 0.01, 1, i + j, 0.9); } continue; }
        if (r < 0.3) FL().boulder(p[0], p[1], 0.12 + h2(i, 604) * 0.2); else if (r < 0.42) B.cyl(p[0], p[1], 0, 0.05, 0.3 + h2(i, 605) * 0.25, 4, T.flat(0x3a3634), { noShadow: true }); else if (r < 0.5) B.bush(p[0], p[1], { s: 0.4 + h2(i, 604) * 0.3, n: 2, pal: T.pal(['#4a4a3a', '#56543e', '#3e3e34']), flowers: null, noBlock: true });
      }
    };
    F.king = F.P(-len + 6.2, 0.5);
    F.light = { L: [-0.52, 0.58, 0.7], sun: [0.86, 0.8, 0.74], amb: [0.42, 0.44, 0.52], fill: [0.13, 0.13, 0.14], lamp: 0.7 };
    return F;
  }

  WarFields.make = function (n) { const F = n === 1 ? keepWall(false) : n === 2 ? keepWall(true) : n === 3 ? fenwick() : blackField(); F.n = n; return F; };
})();
