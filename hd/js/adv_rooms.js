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

  /* What lies past an interior (window.ADV_DIORAMA = 1 leaves it out).  A room used to be a slab of floor hanging in a flat colour.  Now:
   *   'vault'  (the cellar)   the two back walls are a yard thick and run on past the corners; behind them is the earth the vault is dug
   *                           into; in front, over the stubs of the two walls that are cut away, the paving goes on into the next bays
   *   'house'  (the halls)    the same thick walls running on and the floor of the next rooms, without the earth
   *   'camp'   (the tents)    trodden earth and grass all round, the front walls rolled up along the ground, poles and guy ropes
   * and in every case the far part is not ended with an edge: it breaks up into the dark (or the weather) by dither.  Nothing out there
   * is an obstacle or stands where it could cover the floor: whatever is taller than a hand stands further out than it is high. */
  const WIDE = !window.ADV_DIORAMA, EON = 7.5;
  const dissolve = (c, f, x, y, dim) => { if (c < 0 || f <= 0) return c; if (f >= 1) return -1; const g = f * f * (3 - 2 * f), tx = Math.floor(x * U), ty = Math.floor(y * U); return g * 1.25 - 0.2 > h2(tx, ty) * 0.7 + ((tx + ty) & 1) * 0.3 ? -1 : mul(c, 1 - (dim === undefined ? 0.55 : dim) * g); };
  // a fire that costs no light: an iron basket with a flame; the glow is painted on the ground round it (beyondOf's `glows`)
  function ember(x, y, z) { z = z || 0; for (const [a, b] of [[-0.16, -0.1], [0.16, -0.1], [0, 0.18]]) B.box(x + a - 0.025, y + b - 0.025, z, 0.05, 0.05, 0.5, { side: T.flat(0x2a2428), noShadow: true });
    B.cyl(x, y, z + 0.5, 0.25, 0.16, 8, T.flat(0x2e2a30), { top: () => 0xe8702a | (E.F_EMIS << 24) }); B.flames.push({ x, y, z: z + 0.7, s: 1.0 }); }
  const PAGE = [20, 17, 26];      // the colour the page is cleared to (combat.js): what a room under a roof dissolves into, whatever the sky
  function beyondOf(o, W, D, H, Pw, wall, capc) {
    const kind = o.out || 'house', camp = kind === 'camp', st = o.start, gapU = W - st[0] <= D - st[1], g0 = (gapU ? st[1] : st[0]) - 0.8, g1 = g0 + 1.6;
    const capTex = (x, y) => { const u = x - X0, v = y - Y0, X = Math.floor((u + 50) * U), Y = Math.floor((v + 50) * U), al = (u < 0 && v >= 0) || (v > D && u < 0.6) ? Y : X, ac = al === Y ? X : Y; return mul(capc, (al % 22 === 0 || ac % 18 === 0 ? 0.78 : 1) + h2(X >> 2, Y >> 2) * 0.1); };
    const far = (u, v) => Math.hypot(Math.max(u - W, 0), Math.max(v - D, 0), Math.max(-u, 0), Math.max(-v, 0));
    const glows = [], FE = E.F_EMIS << 24, lit = (c, x, y) => { if (c < 0) return c; for (const g of glows) { const dd = Math.hypot(x - g[0], y - g[1]) / g[2]; if (dd >= 1) continue; const k = (1 - dd) * (1 - dd), tx = Math.floor(x * U), ty = Math.floor(y * U);
      c = mix(c & 0xffffff, 0xd88a44, k * 0.4); if (g[3] && h2(tx, ty) * 0.75 + ((tx + ty) & 1) * 0.25 < k * 1.1) return mul(mix(c, 0xf0a050, 0.3 + k * 0.3), 0.75 + k * 0.4) | FE; } return c; };
    const B_ = {
      kind, capTex, front: 19, back: camp ? 9 : 7, side: 6, glows,
      // the ground at floor level, outside the room
      ground(u, v, x, y, c) { const n = (T.fbm(x * 0.7, y * 0.7) - 0.5) * 2.2;
        if (camp) {      // real ground to the edge of the picture: trodden earth round the tent, ways worn between the tents, grass going dim with distance
          const d = far(u, v), m = d - 1.6 + n, way = Math.abs(T.vn(x * 0.16 + 7, y * 0.16) - 0.5), worn = m < 0 || way < 0.02 || (way < 0.04 && h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5);
          const g = worn ? mul(T.dirt(x, y), 0.86) : m < 0.5 && h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5 ? mul(T.dirt(x, y), 0.8) : mul(T.grass(x, y), 0.76 - (T.fbm(x * 0.5, y * 0.5 + 3) > 0.55 ? 0.08 : 0));
          return lit(mul(g, 1 - 0.38 * Math.min(1, Math.max(0, (d - 2.5) / 9))), x, y); }
        if (u < 0 || v < 0) return -1; const d = far(u, v); return lit(dissolve(mul(o.floor(u, v, x, y), 0.84), (d + n * 0.7 - 0.8) / (EON - 1), x, y), x, y); },
      build(c, P) {
        if (camp) {      // poles at the corners, the front walls rolled up, ropes pegged out
          const cv = T.flat(mul(o.tint, 0.92)), rp = T.flat(0xc9b48a), pole = 0x6a5038;
          for (const [u, v] of [[-0.2, -0.2], [W + 0.1, -0.2], [-0.2, D + 0.1]]) K.post(X0 + u, Y0 + v, H + 0.35, 0.09, pole);
          B.taper(X0 + W + 0.2, Y0 + 0.2, 0.13, 0.13, X0 + W + 0.2, Y0 + D + 0.2, 0.13, 0.13, 6, cv, { noShadow: true }); B.taper(X0 + 0.2, Y0 + D + 0.2, 0.13, 0.13, X0 + W + 0.2, Y0 + D + 0.2, 0.13, 0.13, 6, cv, { noShadow: true });
          for (const [u, v, du, dv] of [[W + 0.1, -0.2, 1.7, -0.3], [W + 0.1, -0.2, 1.0, 1.3], [-0.2, D + 0.1, -0.3, 1.7], [-0.2, D + 0.1, 1.3, 1.0], [W * 0.5, -0.3, 0.3, -1.6], [-0.3, D * 0.5, -1.6, 0.3]]) {
            B.taper(X0 + u, Y0 + v, H + 0.1, 0.02, X0 + u + du, Y0 + v + dv, 0.1, 0.02, 4, rp, { noShadow: true }); B.box(X0 + u + du - 0.04, Y0 + v + dv - 0.04, 0, 0.08, 0.08, 0.2, { side: T.flat(pole), noShadow: true }); }
        } else {
          // the back walls run on at their full height past both ends of the room, and lose themselves
          const run = rev => (s, t, q, a, b) => q.ul < 1 ? -1 : dissolve(wall(s, t, q, a, b), ((rev ? q.ul - s : s) - 0.6) / (EON - 0.6), s, t * 1.25), Pr = Object.assign({}, Pw, { feats: [], seed: (Pw.seed | 0) + 3 });
          B.box(X0 + W, Y0 - 0.4, 0, EON, 0.4, H, { side: run(false), P: Pr, noTop: true, noShadow: true }); B.box(X0 - 0.4, Y0 + D, 0, 0.4, EON, H, { side: run(true), P: Pr, noTop: true, noShadow: true });
          // the plane the room is cut at: the full thickness of the walls, and behind them (a vault) the ground it is dug into
          const BK = 8.5, TH = 1.15, vault = kind === 'vault';
          Q([X0 - BK, Y0 - BK, H], [W + BK + EON, 0, 0], [0, D + BK + EON, 0], (s, t) => { const x = s + X0 - BK, y = t + Y0 - BK, u = x - X0, v = y - Y0;
            if (!(u < -0.4 || v < -0.4 || (u > W && v < 0) || (v > D && u < 0))) return -1; const on = Math.max(u - W, v - D, 0), bk = Math.max(-TH - u, -TH - v);
            if (bk <= 0) return dissolve(capTex(x, y), (on - 0.6) / (EON - 0.6), x, y); if (!vault) return -1;
            const tx = Math.floor(x * U), ty = Math.floor(y * U), n = T.fbm(x * 0.8, y * 0.8), e = h2(tx >> 2, ty >> 2) < 0.07 ? 0x55525a : h2(tx >> 1, ty >> 3) < 0.05 ? 0x2e241c : mul(T.dirt(x, y), 0.4 + n * 0.14);
            return dissolve(bk < 0.12 ? mul(e, 0.6) : e, (Math.hypot(bk, on) + (n - 0.5) * 2 - 0.4) / 5.2, x, y, 0.7); }, { n: [0, 0, 1], noShadow: true });
          // the stubs of the two walls that are cut away, with the doorway he came in by
          const stub = (x, y, w, d) => { if (w > 0.05 && d > 0.05) B.box(x, y, 0, w, d, 0.14, { side: wall, P: Pr, top: (s, t) => capTex(s + x, t + y), noShadow: true }); }, TW = 0.55;
          if (gapU) { stub(X0 + W, Y0, TW, g0); stub(X0 + W, Y0 + g1, TW, D - g1 + TW); stub(X0, Y0 + D, W, TW); } else { stub(X0, Y0 + D, g0, TW); stub(X0 + g1, Y0 + D, W - g1 + TW, TW); stub(X0 + W, Y0, TW, D); }
          for (const g of [g0 - 0.16, g1]) { const jx = gapU ? X0 + W : X0 + g, jy = gapU ? Y0 + g : Y0 + D; B.box(jx, jy, 0, gapU ? TW : 0.16, gapU ? 0.16 : TW, 0.5, { side: wall, P: Pr, top: (s, t) => capTex(s + jx, t + jy), noShadow: true }); }
        }
        const n0 = B.blocks.length; glows.length = 0; if (o.outBuild) o.outBuild(c, P, { gapU, g0, g1, mid: (g0 + g1) / 2, glow: (x, y, r) => glows.push([x, y, r, !camp || /night|dusk|dawn/.test(c.sky || '')]), ember: (x, y, r) => { ember(x, y); glows.push([x, y, r || 2.2, !camp || /night|dusk|dawn/.test(c.sky || '')]); } }); B.blocks.length = n0;      // nothing out there is in anybody's way
      } };
    return B_;
  }

  function room(o) {
    const W = o.w, D = o.d, H = o.h || 3.2, ds = (u, v) => [(X0 + u) - (Y0 + v), X0 + u + Y0 + v], spots = {}, fy = (o.featsY || []).slice(), fx = (o.featsX || []).slice();
    for (const k in o.spots) spots[k] = ds(o.spots[k][0], o.spots[k][1]);
    for (const dr of o.doors || []) { const k = dr.kind || 'door';
      if (dr.wall === 'y') { fy.push({ k, x: (dr.at + 0.4) / (W + 0.4), w: 22, h: 46, grate: dr.grate }); spots[dr.name] = ds(dr.at, 0.95); }
      else { fx.push({ k, x: 1 - dr.at / D, w: 22, h: 46, grate: dr.grate }); spots[dr.name] = ds(0.95, dr.at); } }
    const paths = o.paths.map(P => P.map(p => { const q = ds(p[0], p[1]); return [q[0], q[1], p[2]]; })), st = ds(o.start[0], o.start[1]);
    const wall = o.wallTex || T.facade, Pw = Object.assign({ mat: 'stone', seed: o.seed || 3, tint: o.tint || 0x8e887c }, o.P || {}), capc = mul(Pw.tint || 0x8e887c, 0.5), BY = WIDE ? beyondOf(o, W, D, H, Pw, wall, capc) : null, NL = E.F_NOLINE << 24;
    const z = K.place({ id: o.id, name: o.name, wide: BY && { side: BY.side, back: BY.back, front: BY.front, trees: 0, low: 0, floor: c => c }, wall: o.wallWord || 'INTO THE WALL', D0: -D - 1.5, D1: W + 1.5, S0: X0 + Y0 - 0.5, S1: X0 + Y0 + W + D + 1.6, ZT: H + 0.8,
      light: o.light || { L: [-0.5, 0.62, 0.6], amb: [0.36, 0.36, 0.42], sun: [0.86, 0.76, 0.6], bg: [14, 12, 18], lamp: 0.9 },
      paths: paths.map(P => P.map(p => p.slice())), start: [st[0], st[1], o.face === undefined ? -2.35 : o.face], exit: st, spots,
      ground(x, y, c) { const u = x - X0, v = y - Y0; if (u < -0.02 || v < -0.02 || u > W || v > D) return BY ? BY.ground(u, v, x, y, c) : -1; const f = o.floor(u, v, x, y); return BY && c && c.snow && f > 0 ? f | NL : f; },      // (the flag only keeps place() from snowing on a floor that has a roof over it)
      build(c) {
        const cap = T.flat(capc), top = BY && BY.kind !== 'camp' ? (bx, by) => (s, t) => BY.capTex(s + bx, t + by) : () => cap;
        B.box(X0 - 0.4, Y0 - 0.4, 0, W + 0.4, 0.4, H, { side: wall, Py: Object.assign({}, Pw, { feats: fy }), Px: Pw, top: top(X0 - 0.4, Y0 - 0.4) });
        B.box(X0 - 0.4, Y0, 0, 0.4, D, H, { side: wall, Px: Object.assign({}, Pw, { feats: fx, seed: (Pw.seed | 0) + 7 }), Py: Pw, top: top(X0 - 0.4, Y0) });
        B.box(X0, Y0, -0.55, W, D, 0.55, { side: T.facade, P: { mat: 'stone', seed: 9, tint: mul(Pw.tint || 0x8e887c, 0.6) }, noTop: true, noShadow: true });
        const n0 = B.blocks.length, P = { u: u => X0 + u, v: v => Y0 + v, W, D, H,
          torchY: u => Fz.torch(X0 + u, Y0, 0, { face: 'y', h: 1.7 }), torchX: v => Fz.torch(X0, Y0 + v, 0, { face: 'x', h: 1.7 }) };
        o.build(c, P); blocks(c, n0); if (BY) BY.build(c, P);
      } });
    /* The sky a ride is under (adventure.js skyZone) must not show round a room: a vault keeps its own light altogether, a house takes the
     * sky's light through its windows but dissolves into the dark (and it neither rains nor snows in either); only a tent stands under the sky.  (build runs before the light is read.) */
    if (BY) { const b0 = z.build, L0 = z.light; z.build = function (obst) { if (BY.kind !== 'camp') this.sky = ''; b0.call(this, obst); if (BY.kind !== 'camp') this.light = Object.assign({}, BY.kind === 'vault' ? L0 : this.light, { bg: PAGE }); }; }
    z.indoor = true; if (o.dark) z.dark = true; z.small = true; AdvZones[o.id] = z; return z;
  }

  /* ---------- 1. a hall: long tables, a fire, a door at the far end ---------- */
  function hallOf(id, name, th) {
    room({ id, name, w: 13, d: 9, h: 3.5, seed: th.seed, tint: th.tint, floor: th.floor, start: [11.6, 6.6], face: -2.6, outBuild: th.out,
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
    },
    out(c, P, g) {      // the screens passage beyond the doorway: benches under the wall, a fire basket for those kept waiting; the buttery end the other way
      const W = P.W, D = P.D; Fz.bench(P.u(W + 1.1), P.v(0.06), 0, { len: 2.0 }); Fz.bench(P.u(W + 3.5), P.v(0.06), 0, { len: 1.6 }); B.barrel(P.u(W + 5.5), P.v(0.5)); g.ember(P.u(W + 2.6), P.v(g.mid - 2.6), 2.4);
      Fz.stoneBench ? Fz.bench(P.u(W + 2.0), P.v(g.mid + 1.5), 0, { len: 1.6 }) : 0; Fz.stack(P.u(W + 4.0), P.v(2.2), 0, { seed: 6, kind: 'crates' });
      Fz.weaponRack(P.u(0.1), P.v(D + 1.3), 0, { face: 'x', kind: 'spears', w: 1.4 }); Fz.feastTable(P.u(3.6), P.v(D + 2.3), 0, { len: 3.0 }); B.barrel(P.u(0.6), P.v(D + 3.6)); B.barrel(P.u(0.5), P.v(D + 4.3)); B.crate(P.u(8.6), P.v(D + 1.5), 0, 0.6); B.crate(P.u(9.3), P.v(D + 1.7), 0, 0.5);
    } });
  hallOf('tallyhall', 'The Counting Room of the Tally', { seed: 23, tint: 0x9a968e, floor: boards(0x7a6a54), grate: true,
    build(c, P) {
      for (const u of [1.4, 4.4, 7.4]) Fz.bookcase(P.u(u), P.v(0.02), 0, { w: 1.6, h: 2.4, seed: u * 7 | 0 }); Fz.scrollRack(P.u(0.02), P.v(1.2), 0, { face: 'x', w: 1.4, h: 2.2 }); Fz.scrollRack(P.u(0.02), P.v(6.6), 0, { face: 'x', w: 1.4, h: 2.2 });
      Fz.torch(P.u(3.4), P.v(0), 0, { face: 'y', h: 2.7 }); Fz.torch(P.u(6.4), P.v(0), 0, { face: 'y', h: 2.7 }); Fz.torch(P.u(9.2), P.v(0), 0, { face: 'y', h: 1.8 }); P.torchX(3.0); P.torchX(6.0);
      // the clerks' desks, in ranks, each with its candle
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) Fz.desk(P.u(3.4 + i * 3.6), P.v(1.9 + j * 4.1), 0, { chair: true });
      Fz.lectern(P.u(1.3), P.v(4.3), 0, { face: 'x' }); Fz.chest(P.u(0.5), P.v(3.0), 0, { face: 'x' }); Fz.banner(P.u(11.9), P.v(0), 0, { face: 'y', c: 0x2e2e36, c2: GREY2, dev: 'bars', h: 2.9 });
      Fz.stack(P.u(11.4), P.v(1.0), 0, { seed: 9, kind: 'crates' });
    },
    out(c, P, g) {      // more of the Tally: shelves along the wall that runs on, the next rank of desks, chests waiting to be counted
      const W = P.W, D = P.D; for (const u of [W + 1.0, W + 2.9]) Fz.bookcase(P.u(u), P.v(0.02), 0, { w: 1.6, h: 2.4, seed: u * 5 | 0 }); Fz.chest(P.u(W + 1.4), P.v(g.mid - 3.4), 0, {}); Fz.stack(P.u(W + 3.4), P.v(2.4), 0, { seed: 4, kind: 'crates' }); Fz.bench(P.u(W + 1.2), P.v(g.mid + 1.4), 0, { len: 1.8 });
      Fz.scrollRack(P.u(0.02), P.v(D + 1.2), 0, { face: 'x', w: 1.4, h: 2.2 }); Fz.feastTable(P.u(3.0), P.v(D + 2.0), 0, { len: 2.4, benches: false }); Fz.bench(P.u(3.2), P.v(D + 1.4), 0, { len: 1.8 }); Fz.lectern(P.u(7.6), P.v(D + 1.8), 0, { face: 'x' }); Fz.chest(P.u(0.5), P.v(D + 3.2), 0, { face: 'x' }); B.crate(P.u(10.2), P.v(D + 1.4), 0, 0.6);
    } });

  /* ---------- 2. a cellar: casks, cells, the dark ---------- */
  room({ id: 'cellar', name: 'The Cellar', out: 'vault',
    outBuild(c, P, g) {      // the next bays of the undercroft: the row of casks goes on under the wall, the piers go on, stores stand about
      const W = P.W, D = P.D; for (const u of [W + 0.9, W + 2.2, W + 3.5]) Fz.cask(P.u(u), P.v(0.1), 0, {}); Fz.wineRack(P.u(W + 5.0), P.v(0.02), 0, { w: 1.4, h: 2.0 });
      Fz.column(P.u(W + 4.2), P.v(3.2), 0, { h: 2.7, r: 0.26, square: true }); Fz.column(P.u(4.2), P.v(D + 3.7), 0, { h: 2.7, r: 0.26, square: true }); Fz.column(P.u(8.2), P.v(D + 3.7), 0, { h: 2.7, r: 0.26, square: true });
      Fz.stack(P.u(W + 1.3), P.v(g.mid - 3.6), 0, { seed: 7, kind: 'sacks' }); B.barrel(P.u(W + 2.6), P.v(g.mid + 1.5)); B.barrel(P.u(W + 3.3), P.v(g.mid + 1.7)); B.crate(P.u(W + 2.0), P.v(g.mid + 2.2), 0, 0.6);
      Fz.wineRack(P.u(0.02), P.v(D + 1.0), 0, { face: 'x', w: 1.4, h: 2.0 }); Fz.cask(P.u(1.6), P.v(D + 1.5), 0, {}); Fz.cask(P.u(2.9), P.v(D + 1.5), 0, {}); Fz.cask(P.u(5.6), P.v(D + 1.5), 0, {}); Fz.stack(P.u(9.6), P.v(D + 1.6), 0, { seed: 11, kind: 'sacks' }); B.barrel(P.u(0.6), P.v(D + 3.4));
    }, w: 12, d: 8.4, h: 2.7, dark: true, seed: 31, tint: 0x6e6a66, floor: flags(0x5e5a58), start: [10.8, 6.4], face: -2.6,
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
    room({ id, name, out: 'camp', w: 9.6, d: 8.6, h: 3.0,
      outBuild(c, P, g) {      // the rest of the camp: the lines of tents, a picket's fire by the way in, arms stacked, stores, the horse rope
        const W = P.W, D = P.D, tc = [th.c, mul(th.c, 0.9), mix(th.c, 0x9a8a6a, 0.4)], bake = (u, v, m) => { const d = u - v, s = u + v; return d > -D - 7.5 + m && d < W + 7.5 - m && s > -9 && s < W + D + 19; };
        [[1.2, -5.6, 'x'], [6.6, -6.0, 'x'], [-6.0, 0.6, 'y'], [-6.4, 5.8, 'y'], [W + 4.6, -3.4, 'y'], [-3.4, D + 4.4, 'x'], [W + 5.2, D + 2.6, 'y'], [W + 1.0, D + 6.4, 'x'], [W + 6.4, D + 7.6, 'x'], [3.2, D + 9.0, 'y'], [W - 2.0, D + 11.4, 'x'], [W + 9.5, D + 4.0, 'y'], [5.5, D + 14, 'x']].forEach((t, i) => {
          if (!bake(t[0] + 1.3, t[1] + 1.3, 1.5)) return; const w = t[2] === 'x' ? 2.7 : 2.3, d = t[2] === 'x' ? 2.3 : 2.7; K.tent(P.u(t[0]), P.v(t[1]), w, d, 1.5 + h2(i, 3) * 0.3, t[2], tc[i % 3]); });
        const f = [P.u(W + 2.4), P.v(g.mid - 2.9)]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; E.blob([f[0] + Math.cos(a) * 0.32, f[1] + Math.sin(a) * 0.32, 0.05], 0.09, B.flora.boulderTex(700 + i), { f: E.F_NOAO }); }
        B.box(f[0] - 0.22, f[1] - 0.05, 0, 0.44, 0.1, 0.1, { side: B.flora.bark(0x4a3626), noShadow: true }); B.box(f[0] - 0.05, f[1] - 0.2, 0.05, 0.1, 0.4, 0.1, { side: B.flora.bark(0x3a2a1e), noShadow: true }); B.flames.push({ x: f[0], y: f[1], z: 0.16, s: 1.5 }); g.glow(f[0], f[1], 2.6);
        B.box(f[0] + 0.9, f[1] - 0.6, 0, 0.3, 1.2, 0.22, { side: B.flora.bark(0x5c4432), top: B.flora.bark(0x6a5038) }); arms(P.u(W + 1.2), P.v(g.mid + 1.6)); arms(P.u(W + 4.2), P.v(1.4));
        B.barrel(P.u(W + 1.3), P.v(0.6)); B.barrel(P.u(W + 2.0), P.v(0.4)); B.crate(P.u(W + 1.5), P.v(1.3), 0, 0.6); K.hay(P.u(1.0), P.v(D + 2.2)); K.hay(P.u(2.2), P.v(D + 2.4)); B.crate(P.u(6.2), P.v(D + 2.0), 0, 0.6); B.barrel(P.u(7.1), P.v(D + 2.3));
        // the horse rope: posts and a line
        { const a = [P.u(4.0), P.v(D + 5.2)], b = [P.u(9.0), P.v(D + 4.2)]; for (let k = 0; k <= 2; k++) K.post(a[0] + (b[0] - a[0]) * k / 2, a[1] + (b[1] - a[1]) * k / 2, 1.0, 0.07, 0x6a5038); B.taper(a[0], a[1], 0.95, 0.02, b[0], b[1], 0.95, 0.02, 4, T.flat(0xc9b48a), { noShadow: true }); }
      }, wallTex: canvas(th.c), tint: th.c, wallWord: 'INTO THE CANVAS', floor: (u, v, x, y) => { const r = Math.hypot(u - 4.4, v - 4.6); return r < 2.6 ? mul(th.rug, ((Math.floor(u * 8) + Math.floor(v * 8)) & 1 ? 0.9 : 1) * (Math.abs(r - 2.2) < 0.12 ? 1.3 : 1)) : mul(T.dirt(x, y), 0.9); },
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
  /* The surround (place({ wide }) in adv_zones.js): each place is baked well past the ground that is played on, and what lies out there
   * is that place's own country: the stakes and the road run on out of the picture, the camp goes on in rows of tents, the stream comes
   * out of the wood and goes back into it, the fen is water and reed to the edge.  Nothing of it can be walked or fought on, and every
   * tall thing passes place()'s `tall` test first.  window.ADV_DIORAMA = 1 gives the old frame. */
  const S1F = 66.5;
  const shade = (c, k, dap, a) => mul(c, 1 - k * (a === undefined ? 1 : a) * (dap > 0.56 ? 0.1 : dap > 0.47 ? 0.3 : 0.42));
  // a road that runs on past both ends of a path (place() itself only carries on an end that already reaches the old frame)
  const runOn = (P, w, e) => WIDE ? K.locator([K.toWorld([[-31, P[0][1] + (w === undefined ? 0.8 : w), P[0][2]]].concat(P, [[32, P[P.length - 1][1] + (e === undefined ? 0.8 : e), P[P.length - 1][2]]]))]) : null;
  const onRoad = (rt, x, y, h, w) => { if (!rt) return false; for (let k = 0; k <= (h || 0); k += 0.5) { const q = rt(x - k, y - k); if (q[3] + q[2] < (k ? 1.25 : w || 1.5)) return true; } return false; };
  const inBake = (S, x, y, m) => { const d = x - y, s = x + y; return d > S.VD0 - (m || 1) && d < S.VD1 + (m || 1) && s > S.VS0 - 8 && s < S.VS1 + 1.5; };
  // small things to dress a camp with: none of them is an obstacle, they all stand where nobody walks
  function fire(x, y, s, r, p) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; E.blob([x + Math.cos(a) * 0.32, y + Math.sin(a) * 0.32, 0.05], 0.09, B.flora.boulderTex(700 + i), { f: E.F_NOAO }); }
    B.box(x - 0.22, y - 0.05, 0, 0.44, 0.1, 0.1, { side: B.flora.bark(0x4a3626), noShadow: true }); B.flames.push({ x, y, z: 0.16, s: s || 1.3 }); E.addLight(x, y, 0.7, r || 4.5, [1.0, 0.6, 0.25], p || 1.2); }
  function arms(x, y) { const bk = T.flat(0x7a6040); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; B.taper(x + Math.cos(a) * 0.34, y + Math.sin(a) * 0.34, 0, 0.03, x, y, 1.75, 0.025, 4, bk, { noShadow: true }); B.cone(x - Math.cos(a) * 0.05, y - Math.sin(a) * 0.05, 1.72, 0.04, 0.2, 4, T.flat(0xa8aab4), {}); } }
  function logPile(x, y, n, len, ax) { const F = B.flora; for (let i = 0; i < n; i++) { const o = i * 0.24, c = mul(0x6a5038, 0.9 + h2(i, 31) * 0.2), j = (h2(i, 33) - 0.5) * 0.3; if (ax === 'x') B.taper(x + j, y + o, 0.11, 0.11, x + len + j, y + o, 0.11, 0.08, 6, F.bark(c)); else B.taper(x + o, y + j, 0.11, 0.11, x + o, y + len + j, 0.11, 0.08, 6, F.bark(c)); }
    for (let i = 0; i < n - 1; i++) { const o = 0.12 + i * 0.24; if (ax === 'x') B.taper(x + 0.1, y + o, 0.31, 0.1, x + len - 0.1, y + o, 0.31, 0.075, 6, F.bark(0x5c4432)); else B.taper(x + o, y + 0.1, 0.31, 0.1, x + o, y + len - 0.1, 0.31, 0.075, 6, F.bark(0x5c4432)); } }
  function shot(x, y, n) { for (let l = 0; l < n; l++) for (let i = 0; i < n - l; i++) for (let j = 0; j < n - l; j++) E.blob([x + (i + l * 0.5) * 0.27, y + (j + l * 0.5) * 0.27, 0.13 + l * 0.2], 0.15, B.flora.boulderTex(40 + i * 3 + j + l * 7), { f: E.F_NOAO }); }
  // a great tree long down: the trunk along d, the root plate at one end, moss and fern on it
  function windfall(x, y, len, r, sd) { const F = B.flora, bk = F.bark(0x6e5c4a), ux = 0.7071, uy = -0.7071, x1 = x + ux * len, y1 = y + uy * len, moss = T.leaves(T.pal(['#4a9a3c', '#5cae46', '#3c8a36']), null, 0);
    B.taper(x, y, r * 0.9, r, x1, y1, r * 0.7, r * 0.55, 10, bk); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; B.taper(x, y, r * 0.9, r * 0.3, x - ux * 0.5 + Math.cos(a) * 0.2, y - uy * 0.5 + Math.sin(a) * 0.2, r * 0.9 + Math.sin(a * 1.7 + sd) * r * 1.4, 0.05, 5, bk, { noShadow: true }); }
    E.blob([x - ux * 0.15, y - uy * 0.15, r * 0.9], r * 1.5, (a, b, c, d) => h2(c >> 1, d >> 1) < 0.16 ? 0x8a7a66 : mul(0x4a3a2c, 0.8 + h2(c, d) * 0.3), { seed: sd });      // the root plate, torn up, with pale roots in it
    Q([x1 + 0.02, y1 + 0.02 - r * 0.55, r * 0.15], [0, r * 1.1, 0], [0, 0, r * 1.1], (s, t, q, a, b) => { const dd = Math.hypot(a - 0.5, b - 0.5); return dd > 0.5 ? -1 : dd > 0.42 ? 0x5a4a3a : mul(0xc9a878, (Math.floor(dd * 16) & 1) ? 0.84 : 1); }, { n: [0.7071, -0.7071, 0], cut: true, noShadow: true });
    for (let i = 0; i < 9; i++) { const t = 0.12 + h2(sd, i) * 0.8; E.blob([x + ux * len * t, y + uy * len * t, r * 1.7 - t * r * 0.3], 0.16 + h2(sd + 1, i) * 0.14, moss, { seed: sd + i }); }
    B.taper(x + ux * len * 0.55, y + uy * len * 0.55, r * 1.3, 0.09, x + ux * len * 0.62 + 0.3, y + uy * len * 0.62 + 0.5, r * 1.3 + 1.1, 0.03, 5, bk, { noShadow: true }); F.fern(x + 0.5, y + 0.7, 0.8); F.fern(x1 + 0.2, y1 + 0.6, 0.7); F.mushroom(x + ux * 1.2 + 0.4, y + uy * 1.2 + 0.55, 1.3); }
  /* the countries */
  const GORSE = T.pal(['#e9c64c', '#f4e27a', '#d8b03a']), HEATHER = T.pal(['#9a5ea8', '#b070b8', '#7a4a8a', '#c08ac8']);
  const gorse = (x, y, s) => B.bush(x, y, { s, pal: T.LEAF_D, flowers: GORSE, fp: 0.22, noBlock: true });
  // the old wood of the Hollow: great trees, fern, fungus, fireflies at dusk
  const DEEP = { trees: 1250, hgt: f => f ? 10 : 8,
    tree(x, y, q) { const F = B.flora, r = q.r, k = q.k, pal = [T.LEAF_D, T.LEAF_D, T.LEAF_G, T.LEAF_D, T.LEAF_Y][q.i % 5];
      if (q.front) { if (r < 0.3) F.giant(x, y, 0.95 + k * 0.3); else if (r < 0.46) F.pine(x, y, 0, 1.4 + k * 0.5); else B.tree(x, y, { s: 1.8 + k * 0.8, pal, flowers: null, n: 12 }); }
      else if (q.back) { if (r < 0.4) F.giant(x, y, 0.85 + k * 0.35); else if (r < 0.66) F.pine(x, y, 0, 1.2 + k * 0.6); else B.tree(x, y, { s: 1.5 + k * 0.7, pal, flowers: null, n: 11 }); }
      else if (r < 0.26) F.giant(x, y, 0.8 + k * 0.3); else if (r < 0.48) F.pine(x, y, 0, 1.0 + k * 0.6); else if (r < 0.56) F.birch(x, y, 1.0 + k * 0.35); else B.tree(x, y, { s: 1.35 + k * 0.7, pal, flowers: null, n: 10 }); },
    under(x, y, q) { const F = B.flora, r = q.r; if (r < 0.46) F.fern(x, y, 0.6 + r); else if (r < 0.6) B.bush(x, y, { s: 0.8 + r * 0.6, pal: T.LEAF_D, flowers: null, noBlock: true }); else if (r < 0.7) F.boulder(x, y, 0.18 + r * 0.2); else if (r < 0.79) F.mushroom(x, y, 1.2); else if (r < 0.86) F.glowshroom(x, y, 1.0); else return false; },
    floor: (c, k, dap) => shade(c, k, dap, 1.12) };
  // the sea road: heath and gorse, pines and trees the wind has bent, the light let in
  const SCRUB = { dense: 0.62,
    tree(x, y, q) { const F = B.flora, r = q.r, k = q.k;
      if (q.front) { if (r < 0.42) F.pine(x, y, 0, 1.35 + k * 0.5); else if (r < 0.8) F.windTree(x, y, 0, 1.6 + k * 0.7); else B.tree(x, y, { s: 1.5 + k * 0.5, pal: T.LEAF_Y, flowers: null, n: 10 }); }
      else if (r < 0.36) F.windTree(x, y, 0, 1.0 + k * 0.7); else if (r < 0.6) F.pine(x, y, 0, 0.9 + k * 0.6); else if (r < 0.7) F.birch(x, y, 0.9 + k * 0.3); else { gorse(x, y, 1.5 + k * 0.6); gorse(x + 0.6, y - 0.3, 1.2 + k * 0.4); gorse(x - 0.2, y + 0.6, 1.1); } },
    under(x, y, q) { const r = q.r; if (r < 0.34) gorse(x, y, 0.8 + r); else if (r < 0.56) B.bush(x, y, { s: 0.6 + r * 0.4, n: 3, pal: T.LEAF_D, flowers: HEATHER, fp: 0.3, noBlock: true }); else if (r < 0.7) B.flora.boulder(x, y, 0.16 + r * 0.2); else if (r < 0.8) K.reeds(x, y, 0.5, 0.45 + r * 0.3, q.i); else return false; },
    floor(c, k, dap, x, y) { return mul(mix(c, B.flora.moor(x, y), Math.min(0.85, k * 1.5)), 1 - k * (dap > 0.5 ? 0.03 : 0.16)); } };
  const stake = 0x5c4432;
  // a palisade along the world x or y axis from a to b, pointed posts, with an optional gap
  function palisade(c, axis, fixed, a, b, gap, h) { for (let t = a; t <= b + 0.01; t += 0.46) { if (gap && t > gap[0] && t < gap[1]) continue; const x = axis === 'x' ? t : fixed, y = axis === 'x' ? fixed : t, hh = (h || 1.9) + h2(t * 10 | 0, 3) * 0.3; K.post(x, y, hh, 0.2, mul(stake, 0.9 + h2(t * 10 | 0, 5) * 0.2), true); if (c.locate(x, y)[3] < 0.5) c.ob(x, y, 0.3); } }
  function gateTower(c, x, y, col, col2) { for (const [dx, dy] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) K.post(x + dx, y + dy, 3.2, 0.13, stake); B.box(x - 0.7, y - 0.7, 2.5, 1.4, 1.4, 0.12, { side: T.wood, P: { c: 0x6a5038 }, top: (s, t) => T.planks(s, t, 0x7a5c40) });
    B.box(x - 0.7, y + 0.62, 2.62, 1.4, 0.08, 0.5, { side: T.wood, P: { c: 0x5c4432 } }); B.box(x + 0.62, y - 0.7, 2.62, 0.08, 1.4, 0.5, { side: T.wood, P: { c: 0x5c4432 } }); K.pennon(x - 0.5, y - 0.5, 4.6, col, col2); c.ob(x, y, 0.85); }
  const wild = (x, y, c, w, rt) => { const F = B.flora, q = (rt || c.locT)(x, y), r = K.road(x, y, q, w || 0.9); if (r) return mul(r, 0.92); const m = c.locate(x, y)[3]; if (m < 0.2 + T.fbm(x * 0.8, y * 0.8) * 0.8) return T.fbm(x * 1.1 + 3, y * 1.1) > 0.62 ? mul(T.dirt(x, y), 0.95) : mul(T.grass(x, y), 0.94); return F.deepFloor(x, y); };

  /* 4. the palisade: a lane, pickets, a gate with a watch platform either side */
  function palisadeOf(id, name, col, col2, land) {
    const P0 = [[-16, 57.6, 1.8], [-9, 57, 2.2], [-1.5, 56.2, 4.2], [5.5, 56.4, 3.0], [9.4, 56.4, 1.7]], G = W2(9.3, 56.4), GX = G[0] + 0.9, rt = runOn(P0, 0.8, 0.9);
    /* past the old frame: the stakes run on out of the picture both ways, the road goes on through the gate, and behind the fence is the
     * strip they felled to build it (stumps, a stack of trimmed poles, the watch's own fire).  Then the country closes in. */
    const wide = WIDE && Object.assign({ front: 15, back: 9, side: 8 }, land, {
      keep: (x, y, d, s, low) => Math.abs(x - GX) < (low ? 0.5 : 1.1) || (!low && x > GX && x < GX + 4.6) || onRoad(rt, x, y, low ? 0 : 8),
      after(c, S) { const F = B.flora, y0 = G[1] - 9.5, yn = y0 + 42 * 0.46; let a = y0, b = yn;
        while (inBake(S, GX, a - 0.46)) a -= 0.46; while (inBake(S, GX, b + 0.46)) b += 0.46;
        palisade(c, 'y', GX, a, y0 - 0.4, null, 2.0); palisade(c, 'y', GX, yn, b, null, 2.0);
        for (let yy = a + 0.8; yy < b; yy += 1.5) { if (yy > y0 + 0.4 && yy < y0 + 18.2) continue; B.taper(GX - 0.6, yy, 0, 0.07, GX - 1.5, yy + 0.2, 0.9, 0.02, 5, F.bark(stake)); }
        // the felled strip
        for (let i = 0; i < 60; i++) { const y = a + h2(i, 71) * (b - a), x = GX + 1.3 + h2(i, 72) * 3.1, r = h2(i, 73); if (onRoad(rt, x, y, 0, 1.9) || Math.hypot(x - GX - 2.9, y - G[1] + 4.2) < 2.5 || Math.hypot(x - GX - 2.4, y - G[1] - 4.2) < 1.6) continue;
          if (r < 0.56) F.stump(x, y); else if (r < 0.66) F.log(x, y, 1.2 + r); else if (r < 0.8) F.boulder(x, y, 0.16 + r * 0.14); else if (land === SCRUB) gorse(x, y, 0.7 + r * 0.5); else F.fern(x, y, 0.5 + r * 0.5); }
        logPile(GX + 1.5, G[1] + 3.4, 5, 2.1, 'y');
        // the watch off duty, the other side of the gate
        { const x = GX + 2.3, y = G[1] - 4.4, tc = mix(col, 0x8a7a58, 0.6); K.tent(x - 0.4, y - 1.5, 1.7, 1.9, 1.0, 'y', tc); fire(x + 0.4, y + 1.2, 1.2, 4.5, 1.1); F.log(x + 1.1, y + 1.9, 1.3); arms(x + 1.9, y + 0.4);
          if (land === SCRUB) { K.tent(x + 1.9, y - 2.4, 1.7, 1.9, 1.0, 'x', mul(tc, 1.08)); K.pennon(x + 1.6, y - 0.2, 3.0, col, col2); B.cart(GX + 2.3, G[1] + 1.8); B.barrel(GX + 4.2, G[1] + 2.0); B.barrel(GX + 4.5, G[1] + 2.6); } }
      } });
    AdvZones[id] = K.place({ id, name, wide, wall: 'INTO THE STAKES', light: { amb: [0.42, 0.47, 0.54], sun: [1.0, 0.86, 0.56] },
      paths: [P0], start: [-15, 57.6], exit: [-15, 57.6],
      spots: { west: [-13.5, 57.5], lane: [-9, 57], mid: [-1.5, 56.2], green: [-1.5, 56.2], picket: [-1.5, 56.2], fore: [5.2, 56.4], gate: [9.3, 56.4], north: [-2, 52.8], south: [-1, 59.8], east: [8.6, 56.4], fire: [-2.6, 54.6] },
      ground: (x, y, c) => wild(x, y, c, 1.0, rt),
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
  palisadeOf('palisade', 'The Palisade', GREY, GREY2, {}); palisadeOf('saltgate', 'The Saltmere Picket', SEA, SEA2, SCRUB);

  /* 5. the camp yard: inside the stakes. Tents along the back, a fire, wagons, a command tent at the far end */
  function yardOf(id, name, col, col2, land) {
    /* past the old frame: the two runs of stakes go on out of the picture, and inside them the camp goes on: rows of tents, wagons, stores,
     * stacked arms and cooking fires, as far as the wood the company has not yet cut. */
    const C0 = W2(0, 47.8), BX = C0[0] - 6.5, BY = C0[1] - 6.5, inYard = (x, y) => x > BX + 0.7 && y > BY + 0.7, belt = (x, y) => inYard(x, y) && x + y < S1F + 12, tc = mix(col, 0x8a7a58, 0.55);
    const wide = WIDE && Object.assign({ front: 15, back: 9, side: 8 }, land, {
      keep: (x, y, d, s, low) => (Math.abs(x - BX) < 0.6 && y > BY - 0.6) || (Math.abs(y - BY) < 0.6 && x > BX - 0.6) || (!low && (belt(x, y) || (s > S1F - 3 && Math.sin(d * 0.33 + 0.6) > -0.3))),
      floor: (c, k, dap, x, y) => belt(x, y) ? mul(c, 1 - k * 0.1) : land.floor ? land.floor(c, k, dap, x, y) : shade(c, k, dap),
      under(x, y, q, c) { if (!belt(x, y)) return land.under ? land.under(x, y, q, c) : false; const r = q.r; if (q.i % 3) return; if (r < 0.2) B.barrel(x, y); else if (r < 0.36) B.crate(x, y, 0, 0.5); else if (r < 0.5) B.sack(x, y); else if (r < 0.62) B.flora.stump(x, y); else if (r < 0.8) B.bush(x, y, { s: 0.6 + r * 0.3, pal: T.LEAF_D, flowers: null, noBlock: true }); },
      after(c, S) { const F = B.flora; let a = BX + 19, b = BY + 19; while (inBake(S, a + 0.46, BY)) a += 0.46; while (inBake(S, BX, b + 0.46)) b += 0.46;
        palisade(c, 'x', BY, BX + 42 * 0.46, a, null, 2.1); palisade(c, 'y', BX, BY + 42 * 0.46, b, null, 2.1);
        // the lines: a staggered grid over the camp, and at each place a tent, or now and then what a camp keeps between its tents
        let n = 0; for (let s = 59.5; s < S1F + 11.6; s += 3.1) for (let d = -24.5 + ((n++ & 1) ? 1.8 : 0); d < 25; d += 3.7) { const i = Math.round(s * 7 + d * 3), w = W2(d + (h2(i, 81) - 0.5) * 0.8, s + (h2(i, 82) - 0.5) * 0.7), x = w[0], y = w[1], r = h2(i, 83);
          if (!inYard(x - 1.2, y - 1.2) || S.edgeOf(d, s) <= 0.03 || c.locate(x, y)[3] < 2.4 || S.tall(x, y, 2.4)) continue;
          if (r < 0.58) K.tent(x - 0.9, y - 1.0, 1.8, 2.0, 1.1, i & 1 ? 'x' : 'y', mul(tc, 0.94 + h2(i, 84) * 0.2));
          else if (r < 0.68) { B.cart(x - 0.7, y - 0.4); B.barrel(x + 1.3, y - 0.5); }
          else if (r < 0.78) { K.hay(x - 0.5, y - 0.3); K.hay(x + 0.55, y - 0.3); K.hay(x, y - 0.3, 0.5); B.crate(x - 1.1, y + 0.4, 0, 0.6); B.sack(x + 0.2, y + 0.6); }
          else if (r < 0.9) { fire(x, y, 1.3, 4.6, c.night ? 1.5 : 1.0); F.log(x - 0.6, y + 0.9, 1.3); arms(x + 1.1, y - 0.5); }
          else { arms(x - 0.4, y); arms(x + 0.6, y - 0.3); K.pennon(x + 0.2, y + 0.7, 3.0, col, col2); } }
      } });
    AdvZones[id] = K.place({ id, name, wide, wall: 'INTO THE STAKES', light: { amb: [0.42, 0.47, 0.54], sun: [1.0, 0.86, 0.56] },
      paths: [[[-12.5, 57.2, 2.0], [-6.5, 56.4, 3.6], [0, 56, 4.8], [6.5, 56.2, 3.6], [11, 56.2, 2.2]]], start: [-12, 57.2], exit: [-12, 57.2],
      spots: { west: [-11, 57], gate: [-11.6, 57.2], mid: [0, 56], green: [0, 56], fire: [0.4, 56.6], tents: [-5.5, 54.4], wagons: [5.5, 58.2], cage: [4.2, 53.0], cageDoor: [4.6, 54.1], pen: [4.2, 53.0], east: [10.6, 56.2], tent: [11.2, 56.0], north: [0.5, 52.2], south: [0, 60.2], stores: [-4.6, 58.8] },
      ground: (x, y, c) => { const m = c.locate(x, y)[3]; if (m < 1.2 + T.fbm(x * 0.7, y * 0.7) * 0.6) { const cl = T.dirt(x, y); return T.fbm(x * 1.7 + 5, y * 1.7) > 0.7 ? 0xb89c58 : mul(cl, 0.9 + (h2(Math.floor(x * 8), Math.floor(y * 8)) < 0.1 ? -0.1 : 0)); }
        if (WIDE && m > 2.6 && inYard(x, y) && T.fbm(x * 0.5 + 11, y * 0.5) > 0.5 + Math.max(0, 4.2 - m) * 0.1) return mul(T.dirt(x, y), 0.86);      // trodden lanes between the tents
        return mul(T.grass(x, y), 0.9); },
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
  yardOf('campyard', 'The Camp', GREY, GREY2, {}); yardOf('saltyard', 'The Saltmere Camp', SEA, SEA2, SCRUB);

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
  /* past the old frame: old woodland at dusk.  Great trees close in on every side, one of them long down in the fern; the League's supply
   * carts are drawn up under the trees by the road in, with the shot for the engines stacked beside them; lanterns, and fireflies. */
  const parkWide = WIDE && Object.assign({ front: 16, back: 9, side: 8 }, DEEP, {
    keep: (x, y, d, s, low) => !low && s > 68.6 && d > -13.6 && d < -2.6,      // no big timber in front of the fallen tree: it is there to be seen
    after(c, S) { const F = B.flora, at = (d, s, h, fn) => { const w = W2(d, s); if (!S.tall(w[0], w[1], h) && c.locate(w[0], w[1])[3] > 1.6) fn(w[0], w[1]); };
      at(-12.5, 69.6, 1.6, (x, y) => windfall(x, y, 6.4, 0.68, 5)); at(9.5, 71.5, 1.3, (x, y) => { for (let i = 0; i < 5; i++) K.rockBlob(x + h2(i, 51) * 2.2, y + h2(i, 52) * 1.6, 0.1, 0.4 + h2(i, 53) * 0.45, 60 + i, 0.85); F.fern(x + 0.6, y + 1.5, 0.9); F.fern(x + 2.0, y + 0.9, 0.8); });
      at(-3.4, 67.6, 1.2, (x, y) => shot(x, y, 3)); at(4.6, 68.4, 1.2, (x, y) => { shot(x, y, 3); shot(x + 1.3, y - 0.9, 2); });
      // the carts by the road in, north of it, and their lantern
      at(-21.5, 54.2, 2.2, (x, y) => { B.cart(x, y); B.cart(x - 2.3, y + 0.5); shot(x + 2.0, y - 0.3, 3); B.barrel(x + 0.4, y + 1.6); B.barrel(x + 1.0, y + 1.9); K.torch(x + 2.9, y + 1.2, 1.7, 5.5, 1.3); B.box(x + 2.86, y + 1.16, 0, 0.08, 0.08, 1.25, { side: T.flat(0x4a3626), noShadow: true }); });
      at(-20.5, 61.4, 1.4, (x, y) => { logPile(x, y, 4, 2.0, 'x'); F.stump(x + 2.6, y + 0.4); F.stump(x + 1.6, y + 1.5); });
      at(19.5, 60.5, 1.6, (x, y) => { K.tent(x - 0.9, y - 1.0, 1.8, 2.0, 1.1, 'y', 0x7e8a84); K.tent(x + 1.5, y - 1.8, 1.8, 2.0, 1.1, 'x', 0x76827c); fire(x + 0.2, y + 1.6, 1.2, 4.5, 1.2); arms(x + 1.6, y + 1.0); });
      for (let i = 0; i < 70; i++) { const d = S.VD0 + h2(i, 61) * (S.VD1 - S.VD0), s = S.VS0 + 4 + h2(i, 62) * (S.VS1 - S.VS0 - 4), w = W2(d, s); if (S.edgeOf(d, s) > 0.05) B.flies.push([w[0], w[1], 0.5 + h2(i, 63) * 2.2, 100 + i]); }
    } });
  AdvZones.park = K.place({ id: 'park', name: 'The Wagon Park, Hart\'s Hollow', wide: parkWide, wall: 'INTO THE TREES', sky: 'dusk', light: { L: [-0.2, 0.86, 0.46], amb: [0.42, 0.38, 0.54], sun: [1.0, 0.6, 0.36], bg: [52, 34, 48] },
    paths: [[[-16, 57, 1.8], [-10.5, 56.6, 2.4], [-1.2, 56.3, 6.4], [8.6, 56.4, 3.2], [13, 56.2, 2.0]]], start: [-15, 57], exit: [-15, 57],
    spots: { west: [-13.5, 57], lane: [-10.5, 56.6], mid: [-1.2, 56.3], green: [-1.2, 56.3], north: [-1.5, 51], south: [-1, 61.6], east: [9, 56.4], tent: [12.6, 56.2], crews: [6.6, 56.2], ne: [5.5, 52.6], se: [6, 60],
      e1: [0, 0], e2: [0, 0], e3: [0, 0], e4: [0, 0], e5: [0, 0], e6: [0, 0], E1: [0, 0], E2: [0, 0], E3: [0, 0], E4: [0, 0], E5: [0, 0], E6: [0, 0] },
    ground: (x, y, c) => { return wild(x, y, c, 0.9); },
    build(c) { const F = B.flora; ENG.forEach((e, i) => engine(c, e[0], e[1], i));
      { const t = c.sp.tent; K.tent(t[0] + 0.4, t[1] - 2.6, 2.6, 3.0, 1.6, 'y', 0x7e8a84); c.ob(t[0] + 1.7, t[1] - 1.1, 1.5); K.pennon(t[0] + 0.2, t[1] + 1.2, 3.2, SEA, SEA2); B.flames.push({ x: t[0] + 0.1, y: t[1] - 1.5, z: 1.5, s: 0.6 }); E.addLight(t[0] + 0.3, t[1] - 1.0, 1.3, 5, [1.0, 0.75, 0.4], 1.3); }
      { const p = c.sp.crews; K.campfire(c.obst, p[0], p[1] - 2.4, 1.6, 6); for (let i = 0; i < 3; i++) { const q = W2(7 + i * 1.3, 59.4 + (i & 1) * 0.5); B.barrel(q[0], q[1]); } c.ob(W2(8.3, 59.6)[0], W2(8.3, 59.6)[1], 0.9); }
      c.woods(640, 2301, 'deep', 1.5); c.low(220, 2311, (x, y, r, i) => { if (r < 0.5) F.fern(x, y, 0.55 + r * 0.6); else if (r < 0.62) B.bush(x, y, { s: 0.8 + r * 0.4, pal: T.LEAF_D, noBlock: true }); else if (r < 0.72) F.boulder(x, y, 0.15 + r * 0.2); else if (r < 0.8) F.mushroom(x, y, 1.2); });
    } });

  /* 7. the stream: a narrow way out under the trees, to the ford stones */
  { const sd = d => 58.6 + Math.sin(d * 0.35) * 0.9, FWA = E.F_WATER << 24, SW = 3.5;      // SW: how far the water reaches from the near bank (it was 1.7: a thread; the near bank, by the played ground, has not moved)
    /* past the old frame: the water comes out of the wood on one side and goes back into it on the other, stones and reed along both
     * banks; a great tree lies across it upstream; over the ford stones a footpath climbs away between the trees on the far bank. */
    const fordT = WIDE ? K.locator([K.toWorld([[14.3, 61.0, 0.4], [15.6, 63.4, 0.4], [18.4, 66.8, 0.4], [20.6, 72.5, 0.4], [22.5, 83, 0.4]])]) : null, wet = (d, s, m) => { const bd = s - sd(d); return bd > -0.7 - (m || 0) && bd < SW + 0.8 + (m || 0); };
    const streamWide = WIDE && Object.assign({ front: 15, back: 9, side: 8 }, DEEP, {
      keep: (x, y, d, s, low) => wet(d, s, low ? -0.2 : 0.5) || onRoad(fordT, x, y, low ? 0 : 8, 1.0),
      // in front the trees are kept smaller than in the park, so that their crowns stop short of the water
      tree(x, y, q, c) { if (!q.front) return DEEP.tree(x, y, q, c); if (q.r < 0.3) B.flora.pine(x, y, 0, 1.25 + q.k * 0.4); else B.tree(x, y, { s: 1.45 + q.k * 0.55, pal: [T.LEAF_D, T.LEAF_D, T.LEAF_G, T.LEAF_Y][q.i & 3], flowers: null, n: 11 }); },
      under(x, y, q, c) { const bd = q.s - sd(q.d); if (bd > -1.6 && bd < SW + 1.7) { if (q.r < 0.5) K.reeds(x, y, 0.6, 0.6 + q.r * 0.6, q.i); else if (q.r < 0.8) K.rockBlob(x, y, 0.02, 0.14 + q.r * 0.14, q.i); else B.flora.fern(x, y, 0.7); return; } return DEEP.under(x, y, q, c); },
      after(c, S) { const F = B.flora;
        for (let i = 0; i < 44; i++) { const d = i < 22 ? S.VD0 - 1 + i * 0.42 : 16.6 + (i - 22) * 0.42, p = W2(d + h2(i, 4), sd(d) + (i & 1 ? -0.3 : SW + 0.3)); K.rockBlob(p[0], p[1], 0.02, 0.14 + h2(i, 6) * 0.2, i + 30); if (i % 3 === 0) K.reeds(p[0] + 0.3, p[1] + 0.3, 0.6, 0.8, i); }
        for (const d of [-21.6, -19.2, 19.4, 22.8]) { const p = W2(d, sd(d) + 0.5 + h2(d | 0, 9) * (SW - 1.0)); K.rockBlob(p[0], p[1], 0.04, 0.3 + h2(d | 0, 7) * 0.16, 90 + (d | 0)); K.rockBlob(p[0] + 0.5, p[1] - 0.2, 0.02, 0.18, 95 + (d | 0)); }
        { const p = W2(-23.2, sd(-23.2) - 1.3), bk = F.bark(0x4a372b), q = W2(-21.4, sd(-21.4) + SW + 1.6); B.taper(p[0], p[1], 0.5, 0.36, q[0], q[1], 0.62, 0.24, 9, bk); E.blob([p[0], p[1], 0.5], 0.62, (a, b, cc, dd) => mul(0x4a3a2c, 0.8 + h2(cc, dd) * 0.3), { seed: 4 });
          for (let i = 0; i < 7; i++) { const t = 0.15 + i * 0.12; E.blob([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 0.9], 0.15 + h2(i, 3) * 0.1, T.leaves(T.pal(['#4a9a3c', '#5cae46', '#3c8a36']), null, 0), { seed: i }); } }
        { const p = W2(-7, 68.8); if (!S.tall(p[0], p[1], 1.6)) windfall(p[0], p[1], 4.4, 0.42, 11); const q = W2(6.5, 67.6); if (!S.tall(q[0], q[1], 1.4)) { for (let i = 0; i < 4; i++) K.rockBlob(q[0] + h2(i, 51) * 1.8, q[1] + h2(i, 52) * 1.4, 0.1, 0.36 + h2(i, 53) * 0.4, 70 + i, 0.85); for (let i = 0; i < 5; i++) F.glowshroom(q[0] + 0.3 + h2(i, 54) * 1.6, q[1] + 1.3 + h2(i, 55) * 0.6, 1.1); } }
        for (let i = 0; i < 80; i++) { const d = S.VD0 + h2(i, 61) * (S.VD1 - S.VD0), s = S.VS0 + 4 + h2(i, 62) * (S.VS1 - S.VS0 - 4), w = W2(d, s); if (S.edgeOf(d, s) > 0.05) B.flies.push([w[0], w[1], 0.5 + h2(i, 63) * 1.8, 100 + i]); }
      } });
    AdvZones.stream = K.place({ id: 'stream', name: 'The Stream below the Hollow', wide: streamWide, wall: 'INTO THE BANK', sky: 'dusk', light: { L: [-0.2, 0.86, 0.46], amb: [0.4, 0.37, 0.54], sun: [0.9, 0.56, 0.36], bg: [44, 30, 46] },
      paths: [[[-16, 56.4, 1.7], [-10, 56.0, 1.8], [-4, 56.6, 2.1], [2, 56.0, 1.8], [8, 56.6, 2.0], [13.4, 57.4, 2.4]]], start: [-15, 56.4], exit: [-15, 56.4],
      spots: { west: [-14, 56.4], a: [-10, 56], mid: [-4, 56.6], green: [-4, 56.6], b: [2, 56], c: [8, 56.6], east: [13.2, 57.4], ford: [13.4, 57.6], north: [-4, 53.4], south: [2, 58.4], behind: [-15, 56.4] },
      ground: (x, y, c) => { const d = x - y, s = x + y, bd = s - sd(d), n = T.fbm(x * 0.9, y * 0.9); if (bd > -0.1 + n * 0.3 && bd < SW + n * 0.4) { if (d > 11.6 && d < 16.5 && h2(Math.floor(x * 3), Math.floor(y * 3)) < 0.5 && T.fbm(x * 2.2, y * 2.2) > 0.42) return 0x8a8478; if (bd > SW - 0.5 || bd < 0.35) return (h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.5 ? 0x4a9ca0 : 0x3c8890) | FWA;      // shallows over the gravel at each bank
          return (T.vn(d * 0.8 + 2, bd * 3.2) > 0.82 ? 0x8cc8cc : T.fbm(x * 2, y * 2 + 4) > 0.5 ? 0x469aa2 : bd > 1.2 && bd < SW - 1.1 ? 0x2a6a78 : 0x327c86) | FWA; }
        if (Math.abs(bd + 0.2) < 0.4 || Math.abs(bd - SW - 0.2) < 0.35) return h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.4 ? 0x8a8478 : mul(0x5e5040, 0.9);
        if (fordT) { const q = fordT(x, y); if (q[3] + q[2] < 0.42 + n * 0.3) return mul(T.dirt(x, y), h2(Math.floor(x * 16), Math.floor(y * 16)) < 0.2 ? 0.7 : 0.82); }
        return wild(x, y, c, 0.6); },
      build(c) { const F = B.flora; for (let i = 0; i < 26; i++) { const d = -16 + i * 1.25, p = W2(d + h2(i, 4), sd(d) + (i & 1 ? -0.3 : SW + 0.3)); K.rockBlob(p[0], p[1], 0.02, 0.14 + h2(i, 6) * 0.16, i); if (i % 3 === 0) K.reeds(p[0] + 0.3, p[1] + 0.3, 0.6, 0.7, i); }
        { const f = c.sp.ford; for (let i = 0; i < 9; i++) { const q = W2(13.0 + i * 0.25, 58.4 + i * 0.55); B.cyl(q[0], q[1], 0, 0.3, 0.12, 7, T.flat(0x8f8a80), { top: T.flat(0xa8a294) }); } F.log(f[0] - 2.4, f[1] - 1.6, 1.8); }
        c.woods(760, 2401, 'deep', 1.25, (x, y, d, s) => { const bd = s - sd(d); return bd > -0.6 && bd < SW + 0.7; }); c.low(260, 2411, (x, y, r, i, d, s) => { const bd = s - sd(d); if (bd > -0.4 && bd < SW + 0.5) return; if (r < 0.55) F.fern(x, y, 0.55 + r * 0.6); else if (r < 0.66) B.bush(x, y, { s: 0.8, pal: T.LEAF_D, noBlock: true }); else if (r < 0.74) F.glowshroom(x, y, 1.0); });
        for (let i = 0; i < 30; i++) B.flies.push([c.sp.mid[0] - 9 + h2(i, 41) * 18, c.sp.mid[1] - 9 + h2(i, 42) * 18, 0.5 + h2(i, 43) * 1.6, i]); } }); }

  /* 8. the border stones: the fen road in sunlight, two standing stones, a folding desk */
  { const FWA = E.F_WATER << 24, PS = [[-16, 57, 1.6], [-9, 57.6, 1.6], [-2, 56.6, 2.2], [6, 56.2, 4.4], [13, 56.6, 2.0]], rt = runOn(PS, 0.6, 0.5);
    /* past the old frame: no wood at all.  The fen goes on to the edge of the picture as open water, reed beds and small islands with a
     * willow or a drowned tree on them; the causeway runs on both ways; and the border itself can be seen, a line of old stones, each
     * on its own hump, marching away across the water behind the two at the road and on toward the viewer in front of them. */
    const MARK = [[6.9, 46.6, 2.3, 3], [5.6, 40.0, 2.0, 5], [6.6, 33.4, 2.4, 8], [5.9, 27.5, 1.9, 2], [5.4, 67.4, 2.2, 7], [6.6, 73.6, 1.9, 4], [5.7, 79.8, 2.3, 9]].map(m => { const w = W2(m[0], m[1]); return [w[0], w[1], m[2], m[3]]; });
    const hump = (x, y) => { if (!WIDE) return false; for (const m of MARK) if (Math.hypot(x - m[0], y - m[1]) < 1.15 + T.fbm(x * 1.3, y * 1.3) * 0.5) return true; return false; };
    const fen = (x, y, c) => { const q = (rt || c.locT)(x, y), dt = q[3], n = T.fbm(x * 0.7, y * 0.7), tx = Math.floor(x * U), ty = Math.floor(y * U); if (dt < -0.25 + n * 0.3) { const r = K.road(x, y, q, 0.8); return r ? mul(r, 1.02) : mul(T.grass(x, y), 1.02); }
      if (dt < 0.3 + n * 0.3) return h2(tx >> 1, ty >> 1) < 0.5 ? 0x5a7a40 : 0x6a6a44; if (T.fbm(x * 0.33 + 7, y * 0.33) > 0.6 || hump(x, y)) return mul(T.grass(x, y), 0.95); if (h2(tx >> 2, ty >> 1) < 0.03) return 0x8aa85e; return (T.fbm(x * 1.5, y * 1.5 + 4) > 0.55 ? 0x4a8a94 : 0x3a7a88) | FWA; };
    const dry = (x, y, c) => fen(x, y, c) <= 0xffffff, pale = () => K.strata(T.pal(['#b0aa9c', '#a09a8c', '#bcb6a8', '#948e82']), 14);
    const reedBed = (x, y, n, h, sd) => { for (let i = 0; i < n; i++) K.reeds(x + (h2(sd, i) - 0.5) * 1.5, y + (h2(sd + 1, i) - 0.5) * 1.5, 0.5 + h2(sd + 2, i) * 0.4, h * (0.7 + h2(sd + 3, i) * 0.5), sd + i); };
    const willow = (x, y, s, sd) => { const bk = B.flora.bark(0x5a4a38), tex = T.leaves(T.LEAF_Y, null, 0), tex2 = T.leaves(T.pal(['#7a9a48', '#8aa850', '#6a8a40']), null, 0);      // a pollard: a short thick bole and a mop of withies
      B.taper(x, y, 0, 0.34 * s, x + 0.08 * s, y - 0.04 * s, 1.5 * s, 0.26 * s, 8, bk); E.blob([x + 0.08 * s, y - 0.04 * s, 1.6 * s], 0.36 * s, (a, b, cc, dd) => mul(0x5a4a38, 0.8 + h2(cc, dd) * 0.3), { seed: sd });
      for (let i = 0; i < 16; i++) { const a = h2(sd, i) * TAU, rr = (0.25 + h2(sd + 1, i) * 0.95) * s, hh = (2.5 - rr / s * 0.9 + h2(sd + 2, i) * 0.5) * s; E.blob([x + Math.cos(a) * rr, y + Math.sin(a) * rr, hh], (0.36 + h2(sd + 3, i) * 0.2) * s, i % 3 ? tex : tex2, { seed: sd + i }); } };
    const stonesWide = WIDE && { front: 14, back: 9, side: 8, trees: 900, low: 1100,
      hgt: f => f ? 7 : 5, floor: (c, k) => mul(c, 1 - k * 0.07),
      keep: (x, y, d, s, low) => onRoad(rt, x, y, low ? 0 : 6, 2.6),
      tree(x, y, q, c) { const r = q.r, k = q.k; if (!dry(x, y, c)) { if (r < 0.62) reedBed(x, y, 5 + (k * 4 | 0), q.front ? 1.5 : 1.1, q.i); else if (r < 0.74) K.deadTree(x, y, 0.9 + k * 0.6, q.i); return; }
        if (r < (q.front ? 0.6 : 0.34)) willow(x, y, (q.front ? 1.45 : 1.0) + k * 0.5, q.i * 7); else if (r < 0.5) B.tree(x, y, { s: 1.1 + k * 0.4, pal: T.LEAF_Y, flowers: null, n: 8 }); else if (r < 0.62) K.deadTree(x, y, 1.0 + k * 0.7, q.i); else reedBed(x, y, 6, 1.2, q.i); },
      under(x, y, q, c) { const r = q.r; if (!dry(x, y, c)) { if (r < 0.55) K.reeds(x, y, 0.4 + r * 0.5, 0.5 + h2(q.i, 9) * 0.7, q.i); else if (r < 0.62) K.rockBlob(x, y, 0.02, 0.14 + r * 0.1, q.i); return; }
        if (r < 0.4) K.reeds(x, y, 0.5, 0.5 + r, q.i); else if (r < 0.6) B.flowers(x - 0.3, y, x + 0.3, y + 0.2, 0.02, 6, q.i, 1.2); else if (r < 0.74) B.bush(x, y, { s: 0.6 + r * 0.5, pal: T.LEAF_Y, flowers: null, noBlock: true }); else if (r < 0.8) K.rockBlob(x, y, 0.02, 0.16, q.i); },
      after(c, S) { const P = pale(); MARK.forEach((m, i) => { const x = m[0], y = m[1], h = m[2], lean = (h2(i, 5) - 0.5) * 0.5; if (S.tall(x, y, h + 0.4)) return;
          if (i % 3 === 2) B.box(x - 0.5, y - 0.2, 0, 1.3, 0.5, 0.42, { side: P, P: { seed: m[3] }, top: T.flat(0x8a9a64) });      // one in three has fallen
          else { B.taper(x, y, 0, 0.36, x + lean, y - lean * 0.6, h, 0.24, 5, P, { P: { seed: m[3] } }); E.blob([x + lean, y - lean * 0.6, h], 0.22, (a, b, cc, dd) => mul(0x7a9a54, 0.85 + h2(cc, dd) * 0.25), { seed: i }); }
          K.reeds(x - 0.9, y + 0.4, 0.6, 0.8, i); K.rockBlob(x + 0.7, y + 0.5, 0.02, 0.2, i + 3); }); } };
    AdvZones.stones = K.place({ id: 'stones', name: 'The Border Stones', wide: stonesWide, wall: 'INTO THE REEDS', light: { L: [-0.45, 0.7, 0.75], amb: [0.5, 0.55, 0.6], sun: [1.0, 0.92, 0.7], bg: [96, 132, 150] },
      paths: [PS], start: [-15, 57], exit: [-15, 57],
      spots: { west: [-14, 57], road: [-9, 57.6], mid: [-2, 56.6], green: [6, 56.2], stone: [6.4, 55.2], stones: [6, 56.2], desk: [8.6, 54.9], east: [12.6, 56.6], north: [5, 53.4], south: [6, 59.2], aside: [3.4, 58.2] },
      ground: fen,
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
