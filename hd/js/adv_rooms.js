'use strict';
/*
 * Dungeon pieces: small places a ride is chained out of (adventure.js, "stretches").  Each is cheap to bake
 * (about a third to three quarters of a million pixels) so that walking through a door costs a second, not ten.
 *
 *   Interiors  hall, tallyhall, cellar, tentroom      a floor cut open, two back walls, the furniture library (Fz)
 *   Outdoors   palisade, campyard, park, stream, stones
 *
 * An interior is drawn the way the castle is: the two back walls stand, the two front ones are left out.
 * Authoring one:  room({ id, name, w, d, h, floor(u, v), doors: [{ wall: 'x' | 'y', at, name }], start: [u, v], spots: { name: [u, v] },
 *                        paths: [[[u, v, r], ...]], build(c, P) })  with (u, v) measured from the far corner along the two walls.
 * A door listed in `doors` is painted in the wall and gets a spot of its name one step inside it: use that spot as a stretch's `way`.
 */
(function () {
  if (!AdvZones.kit || typeof Fz === 'undefined') return;
  const K = AdvZones.kit, h2 = E.h2, mul = T.mul, mix = T.mix, U = 32, V = 40, TAU = 6.28318, W2 = AdvZones.W2, Q = E.quad;
  const X0 = 22, Y0 = 22;
  const GREY = 0x6c707a, GREY2 = 0x9a9ea8, SEA = 0x3a9a8a, SEA2 = 0x2e6a62;

  const flags = (c) => (u, v) => { const X = Math.floor(u * U), Y = Math.floor(v * U); return T.stoneAt(X, Y, 5, c); };
  const boards = (c) => (u, v) => T.planks(u, v, c);
  const earth = (f) => (u, v, x, y) => mul(T.dirt(x, y), f || 0.8);
  // rectangles the furniture registered, as the circles the fight uses
  function blocks(c, from) { for (let i = from; i < B.blocks.length; i++) { const b = B.blocks[i], w = b[2], d = b[3], r = Math.min(w, d) / 2, n = Math.max(1, Math.round(Math.max(w, d) / (r * 2 || 1)));
    for (let k = 0; k < n; k++) { const t = n === 1 ? 0.5 : k / (n - 1), x = w >= d ? b[0] + r + (w - 2 * r) * t : b[0] + w / 2, y = w >= d ? b[1] + d / 2 : b[1] + r + (d - 2 * r) * t; c.ob(x, y, Math.max(0.3, r * 1.1)); } } }

  function room(o) {
    const W = o.w, D = o.d, H = o.h || 3.2, ds = (u, v) => [(X0 + u) - (Y0 + v), X0 + u + Y0 + v], spots = {}, fy = (o.featsY || []).slice(), fx = (o.featsX || []).slice();
    for (const k in o.spots) spots[k] = ds(o.spots[k][0], o.spots[k][1]);
    for (const dr of o.doors || []) { const k = dr.kind || 'door';
      if (dr.wall === 'y') { fy.push({ k, x: (dr.at + 0.4) / (W + 0.4), w: 22, h: 46, grate: dr.grate }); spots[dr.name] = ds(dr.at, 0.95); }
      else { fx.push({ k, x: 1 - dr.at / D, w: 22, h: 46, grate: dr.grate }); spots[dr.name] = ds(0.95, dr.at); } }
    const paths = o.paths.map(P => P.map(p => { const q = ds(p[0], p[1]); return [q[0], q[1], p[2]]; })), st = ds(o.start[0], o.start[1]);
    const z = K.place({ id: o.id, name: o.name, wall: o.wallWord || 'INTO THE WALL', D0: -D - 1.5, D1: W + 1.5, S0: X0 + Y0 - 0.5, S1: X0 + Y0 + W + D + 1.6, ZT: H + 0.8,
      light: o.light || { L: [-0.5, 0.62, 0.6], amb: [0.36, 0.36, 0.42], sun: [0.86, 0.76, 0.6], bg: [14, 12, 18], lamp: 0.9 },
      paths: paths.map(P => P.map(p => p.slice())), start: [st[0], st[1], o.face === undefined ? -2.35 : o.face], exit: st, spots,
      ground(x, y) { const u = x - X0, v = y - Y0; if (u < -0.02 || v < -0.02 || u > W || v > D) return -1; return o.floor(u, v, x, y); },
      build(c) {
        const wall = o.wallTex || T.facade, Pw = Object.assign({ mat: 'stone', seed: o.seed || 3, tint: o.tint || 0x8e887c }, o.P || {}), cap = T.flat(mul(Pw.tint || 0x8e887c, 0.5));
        B.box(X0 - 0.4, Y0 - 0.4, 0, W + 0.4, 0.4, H, { side: wall, Py: Object.assign({}, Pw, { feats: fy }), Px: Pw, top: cap });
        B.box(X0 - 0.4, Y0, 0, 0.4, D, H, { side: wall, Px: Object.assign({}, Pw, { feats: fx, seed: (Pw.seed | 0) + 7 }), Py: Pw, top: cap });
        B.box(X0, Y0, -0.55, W, D, 0.55, { side: T.facade, P: { mat: 'stone', seed: 9, tint: mul(Pw.tint || 0x8e887c, 0.6) }, noTop: true, noShadow: true });
        const n0 = B.blocks.length, P = { u: u => X0 + u, v: v => Y0 + v, W, D, H,
          torchY: u => Fz.torch(X0 + u, Y0, 0, { face: 'y', h: 1.7 }), torchX: v => Fz.torch(X0, Y0 + v, 0, { face: 'x', h: 1.7 }) };
        o.build(c, P); blocks(c, n0);
      } });
    z.indoor = true; if (o.dark) z.dark = true; z.small = true; AdvZones[o.id] = z; return z;
  }

  /* ---------- 1. a hall: long tables, a fire, a door at the far end ---------- */
  function hallOf(id, name, th) {
    room({ id, name, w: 13, d: 9, h: 3.5, seed: th.seed, tint: th.tint, floor: th.floor, start: [11.6, 6.6], face: -2.6,
      doors: [{ wall: 'x', at: 4.6, name: 'inner' }, { wall: 'y', at: 10.6, name: 'side', grate: th.grate }],
      featsY: [{ k: 'awin', x: 0.2, y: 60, w: 14, h: 34 }, { k: 'awin', x: 0.55, y: 60, w: 14, h: 34 }],
      spots: { door: [11.6, 6.6], mid: [6.5, 4.6], west: [11, 6], east: [2.6, 4.6], dais: [2.4, 4.6], table: [6.4, 2.6], hearth: [6.6, 1.6], south: [6.5, 7.6], north: [8.5, 1.8], green: [6.5, 4.6], desk: [3.2, 2.4], far: [2.2, 6.6] },
      paths: [[[4.3, 4.6, 4.1], [8.7, 4.6, 4.1]]],
      build(c, P) { th.build(c, P); } });
  }
  hallOf('hall', 'The Hall', { seed: 11, tint: 0x8e887c, floor: flags(0x8a857c),
    build(c, P) {
      Fz.fireplace(P.u(4.6), P.v(0), 0, { face: 'y', w: 2.0 }); Fz.torch(P.u(1.6), P.v(0), 0, { face: 'y', h: 1.8 }); Fz.torch(P.u(8.6), P.v(0), 0, { face: 'y', h: 1.8 }); P.torchX(2.0); P.torchX(7.2);
      Fz.banner(P.u(2.9), P.v(0), 0, { face: 'y', c: GREY, c2: GREY2, dev: 'bars', h: 2.9 }); Fz.banner(P.u(6.9), P.v(0), 0, { face: 'y', c: GREY, c2: GREY2, dev: 'bars', h: 2.9 });
      Fz.feastTable(P.u(4.6), P.v(5.6), 0, { len: 3.4, food: true }); Fz.feastTable(P.u(8.4), P.v(1.2), 0, { len: 2.6, benches: false });
      Fz.weaponRack(P.u(0.1), P.v(6.6), 0, { face: 'x', kind: 'spears', w: 1.4 }); Fz.stack(P.u(0.2), P.v(0.3), 0, { seed: 3 }); Fz.runner(P.u(1.2), P.v(4.0), 0, { face: 'x', w: 1.2, len: 5, c: 0x4a4c56, c2: GREY2 });
      B.barrel(P.u(12.2), P.v(0.5)); B.barrel(P.u(12.3), P.v(1.2)); Fz.brazier(P.u(11.4), P.v(3.4), 0, {});
    } });
  hallOf('tallyhall', 'The Counting Room of the Tally', { seed: 23, tint: 0x9a968e, floor: boards(0x7a6a54), grate: true,
    build(c, P) {
      for (const u of [1.4, 4.4, 7.4]) Fz.bookcase(P.u(u), P.v(0.02), 0, { w: 1.6, h: 2.4, seed: u * 7 | 0 }); Fz.scrollRack(P.u(0.02), P.v(1.2), 0, { face: 'x', w: 1.4, h: 2.2 }); Fz.scrollRack(P.u(0.02), P.v(6.6), 0, { face: 'x', w: 1.4, h: 2.2 });
      Fz.torch(P.u(3.4), P.v(0), 0, { face: 'y', h: 2.7 }); Fz.torch(P.u(6.4), P.v(0), 0, { face: 'y', h: 2.7 }); Fz.torch(P.u(9.2), P.v(0), 0, { face: 'y', h: 1.8 }); P.torchX(3.0); P.torchX(6.0);
      // the clerks' desks, in ranks, each with its candle
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) Fz.desk(P.u(3.4 + i * 3.6), P.v(1.9 + j * 4.1), 0, { chair: true });
      Fz.lectern(P.u(1.3), P.v(4.3), 0, { face: 'x' }); Fz.chest(P.u(0.5), P.v(3.0), 0, { face: 'x' }); Fz.banner(P.u(11.9), P.v(0), 0, { face: 'y', c: 0x2e2e36, c2: GREY2, dev: 'bars', h: 2.9 });
      Fz.stack(P.u(11.4), P.v(1.0), 0, { seed: 9, kind: 'crates' });
    } });

  /* ---------- 2. a cellar: casks, cells, the dark ---------- */
  room({ id: 'cellar', name: 'The Cellar', w: 12, d: 8.4, h: 2.7, dark: true, seed: 31, tint: 0x6e6a66, floor: flags(0x5e5a58), start: [10.8, 6.4], face: -2.6,
    light: { L: [-0.5, 0.62, 0.6], amb: [0.2, 0.22, 0.3], sun: [0.4, 0.4, 0.5], fill: [0.05, 0.05, 0.08], night: true, lamp: 1.0, bg: [8, 8, 14] },
    doors: [{ wall: 'x', at: 6.4, name: 'inner', grate: true }, { wall: 'y', at: 10.4, name: 'stair' }],
    spots: { door: [10.8, 6.4], west: [10.4, 6], mid: [6, 4.4], green: [6, 4.4], east: [2.4, 4.4], cells: [2.6, 2.3], cage: [1.3, 1.1], cageDoor: [2.6, 2.4], chest: [1.2, 5.4], casks: [7, 2.2], south: [6, 7.2], north: [8.6, 1.9], far: [2.2, 6.8] },
    paths: [[[4.0, 4.3, 3.8], [8.0, 4.3, 3.8]]],
    build(c, P) {
      Fz.cellFront(P.u(0), P.v(2.0), 0, { len: 2.6, h: 2.3, door: 0.75 }); Fz.pallet(P.u(0.2), P.v(0.25), 0, {}); Fz.shackles(P.u(1.6), P.v(0), 0, { face: 'y', h: 1.3 });
      Fz.cask(P.u(4.2), P.v(0.1), 0, {}); Fz.cask(P.u(5.5), P.v(0.1), 0, {}); Fz.cask(P.u(6.8), P.v(0.1), 0, {}); Fz.wineRack(P.u(8.4), P.v(0.02), 0, { w: 1.4, h: 2.0 });
      Fz.torch(P.u(3.4), P.v(0), 0, { face: 'y', h: 1.7 }); Fz.torch(P.u(9.4), P.v(0), 0, { face: 'y', h: 1.7 }); P.torchX(4.4);
      Fz.stack(P.u(0.2), P.v(6.9), 0, { seed: 4, kind: 'sacks' }); Fz.chest(P.u(0.5), P.v(5.2), 0, { face: 'x' }); B.barrel(P.u(11.3), P.v(0.6)); B.barrel(P.u(11.4), P.v(1.3)); B.crate(P.u(10.4), P.v(0.3), 0, 0.6);
      Fz.column(P.u(4.2), P.v(3.2), 0, { h: 2.7, r: 0.26, square: true }); Fz.column(P.u(8.2), P.v(3.2), 0, { h: 2.7, r: 0.26, square: true });
    } });

  /* ---------- 3. the captain's room: canvas, a map table, his banner ---------- */
  const canvas = c => (s, t, q) => { const X = Math.floor(s * U), Y = Math.floor(t * V), Ht = q.vl * V; if (q.P && q.P.feats) for (const f of q.P.feats) { const xc = Math.round(f.x * q.ul * U); if (Math.abs(X - xc) < 11 && Y < 44) return Math.abs(X - xc) < 9 && Y < 42 ? (Y > 38 || Math.abs(X - xc) > 7 ? 0x3a3038 : 0x1e1a22) : mul(c, 0.6); }
    return mul(c, (X % 40 < 2 ? 0.8 : 0.96) + h2(X >> 2, Y >> 2) * 0.07 - (Y > Ht - 5 ? 0.2 : 0) - (Y < 3 ? 0.18 : 0) + Math.sin(X * 0.16) * 0.035); };
  function tentOf(id, name, th) {
    room({ id, name, w: 9.6, d: 8.6, h: 3.0, wallTex: canvas(th.c), tint: th.c, wallWord: 'INTO THE CANVAS', floor: (u, v, x, y) => { const r = Math.hypot(u - 4.4, v - 4.6); return r < 2.6 ? mul(th.rug, ((Math.floor(u * 8) + Math.floor(v * 8)) & 1 ? 0.9 : 1) * (Math.abs(r - 2.2) < 0.12 ? 1.3 : 1)) : mul(T.dirt(x, y), 0.9); },
      light: { L: [-0.5, 0.62, 0.6], amb: [0.4, 0.37, 0.36], sun: [0.95, 0.8, 0.56], bg: [14, 12, 18], lamp: 0.9 },
      start: [8.4, 6.6], face: -2.6, doors: [{ wall: 'x', at: 6.6, name: 'back' }],
      spots: { door: [8.4, 6.6], west: [8, 6.2], mid: [4.6, 4.5], green: [4.6, 4.5], table: [3.6, 2.9], desk: [3.6, 2.9], east: [2.2, 4.4], south: [4.6, 7.4], north: [6.6, 1.8], chest: [1.2, 5.6], far: [2.0, 6.8] },
      paths: [[[4.2, 4.3, 3.9], [5.4, 4.3, 3.9]]],
      build(c, P) { th.build(c, P); } });
  }
  tentOf('tentroom', 'The Captain\'s Tent', { c: 0x8a8478, rug: 0x5a5e68,
    build(c, P) { Fz.mapTable(P.u(2.8), P.v(1.0), 0, { seed: 4 }); Fz.banner(P.u(1.6), P.v(0), 0, { face: 'y', c: GREY, c2: GREY2, dev: 'bars', h: 2.6 }); Fz.banner(P.u(6.4), P.v(0), 0, { face: 'y', c: GREY, c2: GREY2, dev: 'bars', h: 2.6 });
      Fz.cot(P.u(0.2), P.v(0.3), 0, { c: 0x6c707a }); Fz.chest(P.u(0.4), P.v(5.4), 0, { face: 'x' }); Fz.armourStand(P.u(0.7), P.v(3.3), 0, {}); Fz.brazier(P.u(7.2), P.v(1.0), 0, {}); Fz.weaponRack(P.u(5.0), P.v(0.02), 0, { kind: 'spears', w: 1.2 });
      Fz.candelabra ? Fz.candelabra(P.u(4.9), P.v(1.2), 0, {}) : 0; } });
  tentOf('engtent', 'The Engineer\'s Tent', { c: 0x7e8a84, rug: 0x2e6a62,
    build(c, P) { Fz.mapTable(P.u(2.8), P.v(1.0), 0, { seed: 9 }); Fz.desk(P.u(5.6), P.v(0.2), 0, { chair: true }); Fz.scrollRack(P.u(0.02), P.v(1.0), 0, { face: 'x', w: 1.4, h: 2.0 }); Fz.banner(P.u(1.4), P.v(0), 0, { face: 'y', c: SEA, c2: SEA2, dev: 'chevron', h: 2.6 });
      Fz.chest(P.u(0.4), P.v(5.4), 0, { face: 'x' }); Fz.brazier(P.u(7.4), P.v(2.6), 0, {}); Fz.stack(P.u(0.2), P.v(3.2), 0, { seed: 2, kind: 'crates' });
      // the measuring rods and a small model of the arm
      for (let i = 0; i < 4; i++) B.box(P.u(7.9 + i * 0.16), P.v(0.02), 0, 0.05, 0.05, 2.1 - i * 0.2, { side: T.flat(i & 1 ? 0xc9b070 : 0x8a6a3c), noShadow: true }); } });

  /* ---------- outdoors ---------- */
  const stake = 0x5c4432;
  // a palisade along the world x or y axis from a to b, pointed posts, with an optional gap
  function palisade(c, axis, fixed, a, b, gap, h) { for (let t = a; t <= b + 0.01; t += 0.46) { if (gap && t > gap[0] && t < gap[1]) continue; const x = axis === 'x' ? t : fixed, y = axis === 'x' ? fixed : t, hh = (h || 1.9) + h2(t * 10 | 0, 3) * 0.3; K.post(x, y, hh, 0.2, mul(stake, 0.9 + h2(t * 10 | 0, 5) * 0.2), true); if (c.locate(x, y)[3] < 0.5) c.ob(x, y, 0.3); } }
  function gateTower(c, x, y, col, col2) { for (const [dx, dy] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) K.post(x + dx, y + dy, 3.2, 0.13, stake); B.box(x - 0.7, y - 0.7, 2.5, 1.4, 1.4, 0.12, { side: T.wood, P: { c: 0x6a5038 }, top: (s, t) => T.planks(s, t, 0x7a5c40) });
    B.box(x - 0.7, y + 0.62, 2.62, 1.4, 0.08, 0.5, { side: T.wood, P: { c: 0x5c4432 } }); B.box(x + 0.62, y - 0.7, 2.62, 0.08, 1.4, 0.5, { side: T.wood, P: { c: 0x5c4432 } }); K.pennon(x - 0.5, y - 0.5, 4.6, col, col2); c.ob(x, y, 0.85); }
  const wild = (x, y, c, w) => { const F = B.flora, q = c.locT(x, y), r = K.road(x, y, q, w || 0.9); if (r) return mul(r, 0.92); const m = c.locate(x, y)[3]; if (m < 0.2 + T.fbm(x * 0.8, y * 0.8) * 0.8) return T.fbm(x * 1.1 + 3, y * 1.1) > 0.62 ? mul(T.dirt(x, y), 0.95) : mul(T.grass(x, y), 0.94); return F.deepFloor(x, y); };

  /* 4. the palisade: a lane, pickets, a gate with a watch platform either side */
  function palisadeOf(id, name, col, col2) {
    AdvZones[id] = K.place({ id, name, wall: 'INTO THE STAKES', light: { amb: [0.42, 0.47, 0.54], sun: [1.0, 0.86, 0.56] },
      paths: [[[-16, 57.6, 1.8], [-9, 57, 2.2], [-1.5, 56.2, 4.2], [5.5, 56.4, 3.0], [9.4, 56.4, 1.7]]], start: [-15, 57.6], exit: [-15, 57.6],
      spots: { west: [-13.5, 57.5], lane: [-9, 57], mid: [-1.5, 56.2], green: [-1.5, 56.2], picket: [-1.5, 56.2], fore: [5.2, 56.4], gate: [9.3, 56.4], north: [-2, 52.8], south: [-1, 59.8], east: [8.6, 56.4], fire: [-2.6, 54.6] },
      ground: (x, y, c) => wild(x, y, c, 1.0),
      build(c) { const F = B.flora, g = c.sp.gate, gx = g[0] + 0.9;
        palisade(c, 'y', gx, g[1] - 9.5, g[1] + 9.5, [g[1] - 1.35, g[1] + 1.35], 2.0); gateTower(c, gx - 0.3, g[1] - 2.2, col, col2); gateTower(c, gx - 0.3, g[1] + 2.2, col, col2);
        B.box(gx - 0.12, g[1] - 1.5, 2.55, 0.24, 3.0, 0.22, { side: T.wood, P: { c: 0x5c4432 }, top: T.flat(0x7a5c40) });
        { const f = c.sp.fire; if (c.night) K.campfire(c.obst, f[0], f[1], 2.0, 7); else { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; E.blob([f[0] + Math.cos(a) * 0.36, f[1] + Math.sin(a) * 0.36, 0.05], 0.1, F.boulderTex(900 + i), { f: E.F_NOAO }); } B.flames.push({ x: f[0], y: f[1], z: 0.16, s: 1.2 }); E.addLight(f[0], f[1], 0.7, 4, [1.0, 0.6, 0.25], 1.0); c.ob(f[0], f[1], 0.45); }
          F.log(f[0] - 0.4, f[1] + 1.3, 1.6); K.tent(f[0] - 2.6, f[1] - 2.6, 1.7, 1.9, 1.0, 'y', mix(col, 0x8a7a58, 0.6)); c.ob(f[0] - 1.75, f[1] - 1.65, 1.05); }
        // sharpened stakes leaning outward before the wall, and a barrier pulled half across the lane
        for (let i = 0; i < 12; i++) { const yy = g[1] - 8.5 + i * 1.5; if (Math.abs(yy - g[1]) < 2.4) continue; B.taper(gx - 0.6, yy, 0, 0.07, gx - 1.5, yy + 0.2, 0.9, 0.02, 5, F.bark(stake)); }
        { const p = W2(4.2, 58.4); B.crate(p[0], p[1], 0, 0.55); B.barrel(p[0] + 0.8, p[1] - 0.3); c.ob(p[0] + 0.4, p[1], 0.6); const q = W2(-6.5, 55.0); B.cart(q[0], q[1]); c.ob(q[0] + 0.7, q[1] + 0.4, 0.9); }
        c.woods(520, 2101, 'mixed', 1.6, (x, y) => x > gx - 1.2); c.low(200, 2111, (x, y, r, i) => { if (x > gx - 0.8) return; if (r < 0.45) F.fern(x, y, 0.5 + r * 0.6); else if (r < 0.6) B.bush(x, y, { s: 0.8, pal: T.LEAF_D, noBlock: true }); else if (r < 0.7) F.boulder(x, y, 0.15 + r * 0.15); else if (r < 0.75) F.stump(x, y); });
      } });
  }
  palisadeOf('palisade', 'The Palisade', GREY, GREY2); palisadeOf('saltgate', 'The Saltmere Picket', SEA, SEA2);

  /* 5. the camp yard: inside the stakes. Tents along the back, a fire, wagons, a command tent at the far end */
  function yardOf(id, name, col, col2) {
    AdvZones[id] = K.place({ id, name, wall: 'INTO THE STAKES', light: { amb: [0.42, 0.47, 0.54], sun: [1.0, 0.86, 0.56] },
      paths: [[[-12.5, 57.2, 2.0], [-6.5, 56.4, 3.6], [0, 56, 4.8], [6.5, 56.2, 3.6], [11, 56.2, 2.2]]], start: [-12, 57.2], exit: [-12, 57.2],
      spots: { west: [-11, 57], gate: [-11.6, 57.2], mid: [0, 56], green: [0, 56], fire: [0.4, 56.6], tents: [-5.5, 54.4], wagons: [5.5, 58.2], cage: [4.2, 53.0], cageDoor: [4.6, 54.1], pen: [4.2, 53.0], east: [10.6, 56.2], tent: [11.2, 56.0], north: [0.5, 52.2], south: [0, 60.2], stores: [-4.6, 58.8] },
      ground: (x, y, c) => { const m = c.locate(x, y)[3]; if (m < 1.2 + T.fbm(x * 0.7, y * 0.7) * 0.6) { const cl = T.dirt(x, y); return T.fbm(x * 1.7 + 5, y * 1.7) > 0.7 ? 0xb89c58 : mul(cl, 0.9 + (h2(Math.floor(x * 8), Math.floor(y * 8)) < 0.1 ? -0.1 : 0)); } return mul(T.grass(x, y), 0.9); },
      build(c) { const F = B.flora, f = c.sp.fire, w = c.sp.west, e = c.sp.tent;
        // the stakes: two back runs meeting at the far corner, and the gate he came in by
        const bx = W2(0, 47.8)[0] - 6.5, by = W2(0, 47.8)[1] - 6.5; palisade(c, 'x', by, bx, bx + 19, null, 2.1); palisade(c, 'y', bx, by, by + 19, null, 2.1);
        K.campfire(c.obst, f[0], f[1], 2.4, 8); F.log(f[0] - 0.5, f[1] + 1.5, 1.8); c.ob(f[0] + 0.3, f[1] + 1.5, 0.5);
        const tc = mix(col, 0x8a7a58, 0.55); for (let i = 0; i < 4; i++) { const p = W2(-8.5 + i * 3.6, 51.6 - (i & 1) * 0.6); K.tent(p[0] - 0.9, p[1] - 1.0, 1.8, 2.0, 1.1, i & 1 ? 'x' : 'y', i === 2 ? mul(tc, 1.1) : tc); c.ob(p[0], p[1], 1.15); }
        // the command tent at the east end: bigger, with the banner
        K.tent(e[0] + 0.5, e[1] - 2.3, 2.6, 3.2, 1.7, 'y', mul(tc, 1.15)); c.ob(e[0] + 1.8, e[1] - 0.7, 1.5); K.pennon(e[0] + 0.3, e[1] + 1.2, 3.4, col, col2);
        { const p = c.sp.wagons; B.cart(p[0], p[1]); c.ob(p[0] + 0.7, p[1] + 0.4, 0.95); B.cart(p[0] - 2.4, p[1] + 1.4); c.ob(p[0] - 1.7, p[1] + 1.8, 0.95); B.barrel(p[0] + 2.0, p[1] - 0.4); B.barrel(p[0] + 2.5, p[1] + 0.2); }
        { const p = c.sp.stores; K.hay(p[0], p[1]); K.hay(p[0] + 1.05, p[1]); K.hay(p[0] + 0.5, p[1], 0.5); c.ob(p[0] + 1.0, p[1] + 0.3, 1.0); B.crate(p[0] - 1.0, p[1] + 0.2, 0, 0.6); }
        { const p = c.sp.pen; for (const s of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) K.fence(p[0] + s[0], p[1] + s[1], p[0] + s[2], p[1] + s[3], 0.9, 0x5c4432); }
        K.torch(w[0] + 0.2, w[1] - 1.8, 1.6, 5); K.torch(e[0] - 1.2, e[1] + 1.4, 1.6, 5);
        c.woods(380, 2201, 'mixed', 4.2, (x, y) => x > bx - 0.5 && y > by - 0.5); c.low(120, 2211, (x, y, r, i, d, s, m) => { if (m < 1.6) return; if (r < 0.4) B.bush(x, y, { s: 0.7 + r, pal: T.LEAF_D, noBlock: true }); else if (r < 0.5) F.boulder(x, y, 0.2); });
      } });
  }
  yardOf('campyard', 'The Camp', GREY, GREY2); yardOf('saltyard', 'The Saltmere Camp', SEA, SEA2);

  /* 6. the wagon park in Hart's Hollow: six stone-throwers hub to hub under canvas */
  const ENG = [[-5.2, 54.0], [-1.6, 53.4], [2.0, 54.0], [-4.2, 58.6], [-0.6, 59.2], [3.0, 58.6]];
  function engine(c, d, s, i) { const p = W2(d, s), x = p[0] - 1.0, y = p[1] - 0.6, wd = 0x6a5038, bk = B.flora.bark(0x5a4030);
    B.box(x, y, 0.42, 2.0, 1.2, 0.16, { side: T.wood, P: { c: 0x7a5636 }, top: (a, b) => T.planks(a, b, 0x6a5038) });
    const wheel = (a, b, q, u, v) => { const dx = u - 0.5, dy = v - 0.5, r = Math.sqrt(dx * dx + dy * dy); if (r > 0.5) return -1; if (r > 0.38) return r > 0.46 ? 0x3a3038 : 0x5a4030; if (r < 0.1) return 0x3a2c22; const an = Math.atan2(dy, dx) / 0.7854; return Math.abs(an - Math.round(an)) < 0.1 / r ? 0x6a4c36 : -1; };
    for (const wx of [0.1, 1.2]) Q([x + wx, y + 1.26, 0], [0.74, 0, 0], [0, 0, 0.74], wheel, { n: [0, 1, 0], cut: true });
    Q([x + 2.06, y + 0.2, 0], [0, 0.74, 0], [0, 0, 0.74], wheel, { n: [1, 0, 0], cut: true });
    // the frame and the long arm, half under its canvas
    B.taper(x + 0.5, y + 0.15, 0.58, 0.09, x + 1.0, y + 0.6, 2.3, 0.07, 5, bk); B.taper(x + 1.5, y + 0.15, 0.58, 0.09, x + 1.0, y + 0.6, 2.3, 0.07, 5, bk); B.taper(x + 0.5, y + 1.05, 0.58, 0.09, x + 1.0, y + 0.6, 2.3, 0.07, 5, bk); B.taper(x + 1.5, y + 1.05, 0.58, 0.09, x + 1.0, y + 0.6, 2.3, 0.07, 5, bk);
    B.taper(x - 0.9, y + 0.6, 0.9, 0.1, x + 2.5, y + 0.6, 3.3, 0.05, 6, B.flora.bark(wd)); B.box(x - 1.15, y + 0.35, 0.5, 0.5, 0.5, 0.55, { side: T.facade, P: { mat: 'stone', seed: i, tint: 0x7a766e }, top: T.flat(0x8a867e) });
    const cv = K.canvasTex(i & 1 ? 0xa89a7a : 0x9a9078); Q([x + 0.2, y + 1.22, 0.6], [1.6, 0, 0], [0, -0.55, 1.5], cv, { n: [0, 0.8, 0.6], noShadow: true }); Q([x + 1.82, y + 1.2, 0.6], [0, -1.2, 0], [-0.8, 0, 1.5], cv, { n: [0.8, 0, 0.6], noShadow: true });
    c.ob(p[0], p[1], 1.25); c.sp['e' + (i + 1)] = [p[0] + 1.75, p[1] + 1.35]; c.sp['E' + (i + 1)] = [p[0], p[1]];
  }
  AdvZones.park = K.place({ id: 'park', name: 'The Wagon Park, Hart\'s Hollow', wall: 'INTO THE TREES', sky: 'dusk', light: { L: [-0.2, 0.86, 0.46], amb: [0.42, 0.38, 0.54], sun: [1.0, 0.6, 0.36], bg: [52, 34, 48] },
    paths: [[[-16, 57, 1.8], [-10.5, 56.6, 2.4], [-1.2, 56.3, 6.4], [8.6, 56.4, 3.2], [13, 56.2, 2.0]]], start: [-15, 57], exit: [-15, 57],
    spots: { west: [-13.5, 57], lane: [-10.5, 56.6], mid: [-1.2, 56.3], green: [-1.2, 56.3], north: [-1.5, 51], south: [-1, 61.6], east: [9, 56.4], tent: [12.6, 56.2], crews: [6.6, 56.2], ne: [5.5, 52.6], se: [6, 60],
      e1: [0, 0], e2: [0, 0], e3: [0, 0], e4: [0, 0], e5: [0, 0], e6: [0, 0], E1: [0, 0], E2: [0, 0], E3: [0, 0], E4: [0, 0], E5: [0, 0], E6: [0, 0] },
    ground: (x, y, c) => { const m = c.locate(x, y)[3], d = x - y; if (m < 0.3 && Math.abs(((d + 40) % 3.6) - 1.8) < 0.14 && T.fbm(x * 2, y * 2) > 0.3) return mul(T.dirt(x, y), 0.7); return wild(x, y, c, 0.9); },
    build(c) { const F = B.flora; ENG.forEach((e, i) => engine(c, e[0], e[1], i));
      { const t = c.sp.tent; K.tent(t[0] + 0.4, t[1] - 2.6, 2.6, 3.0, 1.6, 'y', 0x7e8a84); c.ob(t[0] + 1.7, t[1] - 1.1, 1.5); K.pennon(t[0] + 0.2, t[1] + 1.2, 3.2, SEA, SEA2); B.flames.push({ x: t[0] + 0.1, y: t[1] - 1.5, z: 1.5, s: 0.6 }); E.addLight(t[0] + 0.3, t[1] - 1.0, 1.3, 5, [1.0, 0.75, 0.4], 1.3); }
      { const p = c.sp.crews; K.campfire(c.obst, p[0], p[1] - 2.4, 1.6, 6); for (let i = 0; i < 3; i++) { const q = W2(7 + i * 1.3, 59.4 + (i & 1) * 0.5); B.barrel(q[0], q[1]); } c.ob(W2(8.3, 59.6)[0], W2(8.3, 59.6)[1], 0.9); }
      c.woods(640, 2301, 'deep', 1.5); c.low(220, 2311, (x, y, r, i) => { if (r < 0.5) F.fern(x, y, 0.55 + r * 0.6); else if (r < 0.62) B.bush(x, y, { s: 0.8 + r * 0.4, pal: T.LEAF_D, noBlock: true }); else if (r < 0.72) F.boulder(x, y, 0.15 + r * 0.2); else if (r < 0.8) F.mushroom(x, y, 1.2); });
    } });

  /* 7. the stream: a narrow way out under the trees, to the ford stones */
  { const sd = d => 58.6 + Math.sin(d * 0.35) * 0.9, FWA = E.F_WATER << 24;
    AdvZones.stream = K.place({ id: 'stream', name: 'The Stream below the Hollow', wall: 'INTO THE BANK', sky: 'dusk', light: { L: [-0.2, 0.86, 0.46], amb: [0.4, 0.37, 0.54], sun: [0.9, 0.56, 0.36], bg: [44, 30, 46] },
      paths: [[[-16, 56.4, 1.7], [-10, 56.0, 1.8], [-4, 56.6, 2.1], [2, 56.0, 1.8], [8, 56.6, 2.0], [13.4, 57.4, 2.4]]], start: [-15, 56.4], exit: [-15, 56.4],
      spots: { west: [-14, 56.4], a: [-10, 56], mid: [-4, 56.6], green: [-4, 56.6], b: [2, 56], c: [8, 56.6], east: [13.2, 57.4], ford: [13.4, 57.6], north: [-4, 53.4], south: [2, 58.4], behind: [-15, 56.4] },
      ground: (x, y, c) => { const d = x - y, s = x + y, bd = s - sd(d), n = T.fbm(x * 0.9, y * 0.9); if (bd > -0.1 + n * 0.3 && bd < 1.7 + n * 0.4) { if (d > 11.6 && h2(Math.floor(x * 3), Math.floor(y * 3)) < 0.5 && T.fbm(x * 2.2, y * 2.2) > 0.42) return 0x8a8478; return (T.fbm(x * 2, y * 2 + 4) > 0.5 ? 0x3f8c94 : 0x2f747e) | FWA; }
        if (Math.abs(bd + 0.2) < 0.4 || Math.abs(bd - 1.9) < 0.35) return h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.4 ? 0x8a8478 : mul(0x5e5040, 0.9); return wild(x, y, c, 0.6); },
      build(c) { const F = B.flora; for (let i = 0; i < 26; i++) { const d = -16 + i * 1.25, p = W2(d + h2(i, 4), sd(d) + (i & 1 ? -0.3 : 2.0)); K.rockBlob(p[0], p[1], 0.02, 0.14 + h2(i, 6) * 0.16, i); if (i % 3 === 0) K.reeds(p[0] + 0.3, p[1] + 0.3, 0.6, 0.7, i); }
        { const f = c.sp.ford; for (let i = 0; i < 5; i++) { const q = W2(13.0 + i * 0.25, 58.4 + i * 0.55); B.cyl(q[0], q[1], 0, 0.3, 0.12, 7, T.flat(0x8f8a80), { top: T.flat(0xa8a294) }); } F.log(f[0] - 2.4, f[1] - 1.6, 1.8); }
        c.woods(760, 2401, 'deep', 1.25, (x, y, d, s) => { const bd = s - sd(d); return bd > -0.6 && bd < 2.4; }); c.low(260, 2411, (x, y, r, i, d, s) => { const bd = s - sd(d); if (bd > -0.4 && bd < 2.2) return; if (r < 0.55) F.fern(x, y, 0.55 + r * 0.6); else if (r < 0.66) B.bush(x, y, { s: 0.8, pal: T.LEAF_D, noBlock: true }); else if (r < 0.74) F.glowshroom(x, y, 1.0); });
        for (let i = 0; i < 30; i++) B.flies.push([c.sp.mid[0] - 9 + h2(i, 41) * 18, c.sp.mid[1] - 9 + h2(i, 42) * 18, 0.5 + h2(i, 43) * 1.6, i]); } }); }

  /* 8. the border stones: the fen road in sunlight, two standing stones, a folding desk */
  { const FWA = E.F_WATER << 24;
    AdvZones.stones = K.place({ id: 'stones', name: 'The Border Stones', wall: 'INTO THE REEDS', light: { L: [-0.45, 0.7, 0.75], amb: [0.5, 0.55, 0.6], sun: [1.0, 0.92, 0.7], bg: [96, 132, 150] },
      paths: [[[-16, 57, 1.6], [-9, 57.6, 1.6], [-2, 56.6, 2.2], [6, 56.2, 4.4], [13, 56.6, 2.0]]], start: [-15, 57], exit: [-15, 57],
      spots: { west: [-14, 57], road: [-9, 57.6], mid: [-2, 56.6], green: [6, 56.2], stone: [6.4, 55.2], stones: [6, 56.2], desk: [8.6, 54.9], east: [12.6, 56.6], north: [5, 53.4], south: [6, 59.2], aside: [3.4, 58.2] },
      ground: (x, y, c) => { const q = c.locT(x, y), dt = q[3], n = T.fbm(x * 0.7, y * 0.7), tx = Math.floor(x * U), ty = Math.floor(y * U); if (dt < -0.25 + n * 0.3) { const r = K.road(x, y, q, 0.8); return r ? mul(r, 1.02) : mul(T.grass(x, y), 1.02); }
        if (dt < 0.3 + n * 0.3) return h2(tx >> 1, ty >> 1) < 0.5 ? 0x5a7a40 : 0x6a6a44; if (T.fbm(x * 0.33 + 7, y * 0.33) > 0.6) return mul(T.grass(x, y), 0.95); if (h2(tx >> 2, ty >> 1) < 0.03) return 0x8aa85e; return (T.fbm(x * 1.5, y * 1.5 + 4) > 0.55 ? 0x4a8a94 : 0x3a7a88) | FWA; },
      build(c) { const F = B.flora, g = c.sp.stone, pale = K.strata(T.pal(['#b0aa9c', '#a09a8c', '#bcb6a8', '#948e82']), 14);
        // the two stones: one upright, one leaning, older than either kingdom
        B.box(g[0] - 1.5, g[1] - 1.9, 0, 0.7, 0.5, 3.1, { side: pale, P: { seed: 3 }, top: T.flat(0x7a9a54) }); B.ivy('y', g[0] - 1.15, g[1] - 1.4, 1.6, 12, 0.3); c.ob(g[0] - 1.15, g[1] - 1.65, 0.5);
        B.box(g[0] + 0.5, g[1] - 2.3, 0, 0.6, 0.55, 2.6, { side: pale, P: { seed: 8 }, top: T.flat(0x9c968a) }); c.ob(g[0] + 0.8, g[1] - 2.0, 0.5); B.box(g[0] - 0.7, g[1] - 2.0, 0, 1.1, 0.4, 0.34, { side: pale, P: { seed: 5 }, top: T.flat(0xa8a294) });
        // the last clerk's folding desk, his lamp, and the pole where the grey flag was
        { const d = c.sp.desk; B.box(d[0] - 0.55, d[1] - 0.95, 0.62, 1.1, 0.6, 0.06, { side: T.wood, P: { c: 0x6a5038 }, top: (s, t) => (s > 0.2 && s < 0.7 && t > 0.1 && t < 0.5 ? 0xe8e2d0 : T.planks(s, t, 0x7a5c40)) });
          for (const [dx, dy] of [[-0.5, -0.9], [0.45, -0.9], [-0.5, -0.4], [0.45, -0.4]]) B.box(d[0] + dx, d[1] + dy, 0, 0.06, 0.06, 0.62, { side: T.flat(0x5a4030), noShadow: true }); c.ob(d[0], d[1] - 0.65, 0.6);
          B.box(d[0] + 0.3, d[1] - 0.8, 0.68, 0.1, 0.1, 0.16, { side: T.flat(0x3a3038), top: T.flat(0xffd070) }); B.box(d[0] + 1.2, d[1] - 1.4, 0, 0.08, 0.08, 3.0, { side: T.flat(0x5a4030), noShadow: true }); c.ob(d[0] + 1.24, d[1] - 1.36, 0.25); B.crate(d[0] - 1.6, d[1] - 1.2, 0, 0.5); }
        c.scatter(240, 2511, (x, y, d, s, r, i, m) => { if (m < 0.2) return; if (r < 0.7) K.reeds(x, y, 0.4 + r * 0.5, 0.5 + h2(i, 9) * 0.6, i); else if (r < 0.8) K.rockBlob(x, y, 0.02, 0.14, i); else if (r < 0.9 && m > 1.4 && !c.hides(x, y, 3)) B.tree(x, y, { s: 1.1, pal: T.LEAF_Y, flowers: null, n: 8 }); });
        c.low(60, 2521, (x, y, r, i) => { if (r < 0.5) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, i, 1.2); });
      } }); }
})();
