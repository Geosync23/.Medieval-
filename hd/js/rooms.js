'use strict';
/* Room contents for castle layout 3: Rooms[key] = { name, blurb, wallX, wallY, build(c) }.  See site.js.
 * Everything is in WORLD coordinates, standing on c.z.  site.js draws the outer walls, doors, stairs and portals;
 * this file lays the floors, divides each storey into bays with low partitions, and furnishes and staffs it. */
(function () {
  const h2 = E.h2, mul = T.mul, STONE = Kit.STONE, BLD = Site.BLD;
  const RED = 0xa82a2e, BLUE = 0x34508f, GREEN = 0x3f7a46, PURPLE = 0x6a3a8a, GOLD = 0xd9a83a, CREAM = 0xe8dcc0;
  const flags = Kit.flags(), dark = Kit.flags(0x6e6a70), mossy = Kit.flags(0x66706a), oak = Kit.planks(0x8a6846), pine = Kit.planks(0xa07a4e), walnut = Kit.planks(0x6e5038);
  const terra = Kit.tiles(20, 0xa8674a, 0x96583f), chk = Kit.diag(40, 0xcfc6b2, 0x6f6a78), marble = Kit.tiles(26, 0xd8d0be, 0xbcb4a6), slate = Kit.tiles(22, 0x7c8494, 0x687080), pale = Kit.tiles(18, 0xcfd6d2, 0xa8c0c0);
  const sand = (x, y) => mul(0xc8b088, 0.9 + T.fbm(x * 0.7, y * 0.7) * 0.2 - (h2(Math.floor(x * 32), Math.floor(y * 32)) < 0.05 ? 0.1 : 0));
  /* wall features by WORLD position along a building's back walls */
  const onX = (id, y, f) => Object.assign({ k: 'awin', y: 44, w: 18, h: 46, frame: 0x4a4038, sill: 0xc4bcaa }, f || {}, { x: (BLD[id].y1 - y) / (BLD[id].y1 - BLD[id].y0) });
  const onY = (id, x, f) => Object.assign({ k: 'awin', y: 44, w: 18, h: 46, frame: 0x4a4038, sill: 0xc4bcaa }, f || {}, { x: (x - BLD[id].x0 - 0.5) / (BLD[id].x1 - BLD[id].x0 - 0.5) });
  const GL = { k: 'glass', y: 36, w: 18, h: 70 };
  /* per-room helpers bound to the storey's floor height */
  function kit(c) {
    const z = c.z;
    return { z,
      F: (n, x, y, o, dz) => Fz[n](x, y, z + (dz || 0), o),
      P: (role, name, kinds, x, y, o) => Kit.person(Object.assign({ role, name, kinds, at: [x, y, z + ((o && o.dz) || 0)] }, o || {})),
      fl: (x0, y0, x1, y1, tex) => Kit.floor(x0, y0, x1, y1, tex, z),
      part: (axis, cc, a0, a1, o) => Kit.part(axis, cc, a0, a1, z, o),
      dais: (x0, y0, x1, y1, hh, tex, tint) => { B.box(x0, y0, z, x1 - x0, y1 - y0, hh, { side: T.facade, P: STONE(74, { band: 0, tint: tint || 0xc8c0ae }), top: (s, t) => tex(s + x0, t + y0) }); Kit.walk(x0, y0, x1, y1, z + hh); },
    };
  }

  /* small things the furniture library does not have */
  const WD = 0x6e4c34, flat = T.flat;
  // a pile of n ledgers or books
  const pile = (x, y, z, n, seed) => { for (let i = 0; i < n; i++) { const c = [0x7a2a2a, 0x2f5a52, 0x6a4a2a, 0x2c4078, 0x4a3a2e, 0x8a6a3a][(h2(seed, i) * 6) | 0], ox = (h2(seed + 3, i) - 0.5) * 0.05, oy = (h2(seed + 5, i) - 0.5) * 0.04; B.box(x + ox, y + oy, z + i * 0.05, 0.22, 0.16, 0.05, { side: (s, t) => (Math.floor(t * 40) === 0 ? mul(c, 0.7) : 0xe8dcc0), tx: flat(c), top: flat(mul(c, 1.12)), noShadow: true }); } };
  // a wooden clothes stand (a post and a cross-bar at shoulder height); ax = the way the bar runs
  const clothesStand = (x, y, z, ax) => { B.box(x - 0.14, y - 0.14, z, 0.28, 0.28, 0.04, { side: flat(mul(WD, 0.8)), top: flat(WD), noShadow: true }); B.box(x - 0.025, y - 0.025, z + 0.04, 0.05, 0.05, 1.34, { side: flat(WD), noShadow: true });
    if (ax === 'y') B.box(x - 0.025, y - 0.23, z + 1.28, 0.05, 0.46, 0.05, { side: flat(mul(WD, 1.15)), top: flat(mul(WD, 1.3)), noShadow: true }); else B.box(x - 0.23, y - 0.025, z + 1.28, 0.46, 0.05, 0.05, { side: flat(mul(WD, 1.15)), top: flat(mul(WD, 1.3)), noShadow: true });
    E.blob([x, y, z + 1.44], 0.065, () => mul(WD, 1.25), { noShadow: true }); B.block(x - 0.12, y - 0.12, 0.24, 0.24, z); };
  const glassT = (s, t, q) => { const X = Math.floor(s * 32), Y = Math.floor(t * 40), Wt = Math.round(q.ul * 32), Ht = Math.round(q.vl * 40), e = Math.min(X, Y, Wt - 1 - X, Ht - 1 - Y); if (e < 2) return e ? 0xd9a83a : 0x8a6a22; const k = (X + Y) % 14; return k < 2 ? 0xeef4f8 : k < 5 ? 0xb8c8d4 : mul(0x8fa4b4, 0.92 + Y / Ht * 0.2); };
  // a tall looking-glass on the wall x = const (it looks toward +x), or on the wall y = const
  const mirror = (x, y, z, face) => { if (face === 'x') B.box(x, y - 0.3, z + 0.22, 0.06, 0.6, 1.75, { side: flat(0x8a6a22), tx: glassT, top: flat(0xd9a83a), noShadow: true }); else B.box(x - 0.3, y, z + 0.22, 0.6, 0.06, 1.75, { side: flat(0x8a6a22), ty: glassT, top: flat(0xd9a83a), noShadow: true }); };
  // a rail of pegs along a back wall, from a0 to a1
  const pegs = (face, c, a0, a1, z) => { const n = Math.max(2, Math.round((a1 - a0) / 0.26)); if (face === 'x') { B.box(c, a0, z, 0.04, a1 - a0, 0.07, { side: flat(WD), top: flat(mul(WD, 1.2)), noShadow: true }); for (let i = 0; i < n; i++) B.box(c + 0.04, a0 + (i + 0.5) * (a1 - a0) / n - 0.02, z + 0.02, 0.07, 0.04, 0.04, { side: flat(0x3a2c22), top: flat(0x5a4030), noShadow: true }); }
    else { B.box(a0, c, z, a1 - a0, 0.04, 0.07, { side: flat(WD), top: flat(mul(WD, 1.2)), noShadow: true }); for (let i = 0; i < n; i++) B.box(a0 + (i + 0.5) * (a1 - a0) / n - 0.02, c + 0.04, z + 0.02, 0.04, 0.07, 0.04, { side: flat(0x3a2c22), top: flat(0x5a4030), noShadow: true }); } };
  const bootRack = (x, y, z, w) => { B.box(x, y, z, w, 0.28, 0.07, { side: flat(mul(WD, 0.8)), top: flat(WD), noShadow: true }); B.box(x, y, z + 0.3, w, 0.28, 0.05, { side: flat(mul(WD, 0.9)), top: flat(mul(WD, 1.15)) }); for (const e of [x, x + w - 0.05]) B.box(e, y, z, 0.05, 0.28, 0.3, { side: flat(mul(WD, 0.7)), noShadow: true });
    const n = Math.floor(w / 0.2); for (let i = 0; i < n; i++) for (const zz of [0.07, 0.35]) { const c = [0x3a2a20, 0x5a3a24, 0x2a2428, 0x6a2a2a][(i + (zz > 0.2 ? 2 : 0)) % 4], bx = x + 0.07 + i * 0.2; B.box(bx, y + 0.06, z + zz, 0.09, 0.2, 0.07, { side: flat(c), top: flat(mul(c, 1.2)), noShadow: true }); B.box(bx, y + 0.06, z + zz + 0.07, 0.09, 0.09, zz > 0.2 ? 0.2 : 0.14, { side: flat(c), top: flat(mul(c, 0.7)), noShadow: true }); } B.block(x, y, w, 0.28, z); };
  // what the royal children left behind: a horse on wheels, a few blocks and a wooden sword
  const toys = (x, y, z) => { const hc = 0xb8863a; B.box(x, y, z + 0.1, 0.26, 0.09, 0.12, { side: flat(hc), top: flat(mul(hc, 1.2)), noShadow: true }); B.box(x + 0.2, y + 0.01, z + 0.2, 0.08, 0.07, 0.14, { side: flat(hc), top: flat(mul(hc, 1.2)), noShadow: true }); B.box(x + 0.25, y + 0.01, z + 0.28, 0.09, 0.07, 0.06, { side: flat(mul(hc, 0.9)), top: flat(hc), noShadow: true });
    B.box(x - 0.03, y + 0.02, z + 0.16, 0.04, 0.04, 0.1, { side: flat(0x5a3a24), noShadow: true }); B.box(x - 0.02, y - 0.02, z + 0.04, 0.3, 0.13, 0.03, { side: flat(0x7a2a2a), top: flat(0xa82a2e), noShadow: true });
    for (const w of [[0.02, -0.03], [0.2, -0.03], [0.02, 0.09], [0.2, 0.09]]) E.blob([x + w[0] + 0.02, y + w[1] + 0.02, z + 0.035], 0.04, () => 0x3a2c22, { noShadow: true });
    [[0.5, 0.1, 0xb8323a], [0.6, 0.02, 0x34508f], [0.54, 0.05, 0xd9a83a, 0.08], [0.42, -0.2, 0x3f7a46]].forEach(b => B.box(x + b[0], y + b[1], z + (b[3] || 0), 0.08, 0.08, 0.08, { side: flat(mul(b[2], 0.8)), top: flat(b[2]), noShadow: true }));
    B.box(x - 0.1, y - 0.42, z, 0.5, 0.04, 0.03, { side: flat(0xa07a4e), top: flat(0xc09a6a), noShadow: true }); B.box(x - 0.02, y - 0.48, z, 0.04, 0.16, 0.03, { side: flat(0x6e4c34), top: flat(0x8a6644), noShadow: true }); };
  // a chart or a map pinned to the wall y = const
  const wallMap = (x, y, z, w, hh, seed) => B.box(x, y, z, w, 0.04, hh, { side: flat(0x6e4c34), ty: (s, t, q) => { const X = Math.floor(s * 32), Y = Math.floor(t * 40), Wt = Math.round(q.ul * 32), Ht = Math.round(q.vl * 40), e = Math.min(X, Y, Wt - 1 - X, Ht - 1 - Y); if (e < 1) return 0x6e4c34; const n = T.fbm(X * 0.11 + seed, Y * 0.11); if (Math.abs(n - 0.52) < 0.018) return 0x5a4630; if (n > 0.52) return (X + Y * 3) % 17 === 0 ? 0x7a9a5a : mul(0xd8c89a, 0.94 + h2(X >> 1, Y >> 1) * 0.1); if (h2(X + seed, Y) < 0.012) return 0xa82a2e; return mul(0xb8c4b8, 0.95 + h2(X >> 2, Y >> 2) * 0.08); }, noShadow: true });

  /* =====================================================================
   *  GREAT TOWER  (7.8 x 7.8; the stair hugs the north wall on T0 / T2 and the west wall on T1 / T3)
   * ===================================================================== */
  Rooms.T0 = { name: 'Great Tower: Guardroom', blurb: 'The foot of the great tower: the guard on the stair, with arms to hand.',
    wallX: [onX('T', 12.2, { y: 60, w: 12, h: 30 })], wallY: [],
    build(c) { const { F, P, fl } = kit(c);
      fl(c.x0, c.y0, c.x1, c.y1, flags);
      F('weaponRack', 5.72, 7.7, { face: 'x', w: 1.5 }); F('shieldWall', 5.6, 10.4, { face: 'x', n: 3, h: 2.1 }); F('armour', 6.25, 12.75, { face: 'x' }); F('torch', 5.6, 11.8, { face: 'x', h: 1.7 });
      F('roundTable', 8.1, 10.5, { r: 0.5, stools: 3, kind: 'sit', food: true, seed: 3 }); F('brazier', 12.7, 12.7); F('stack', 12.0, 7.3, { kind: 'barrels', s: 0.7 }); F('chest', 11.0, 12.8, { s: 0.9 }); F('rug', 10.4, 8.4, { w: 1.6, d: 2.4, pat: 'stripe', c: 0x6a3a34, face: 'y' });
      P('guard', 'Tower guard', null, 12.3, 10.6, { fixed: [-1, 0.2] }); P('guard', 'Tower guard', ['sit', 'work'], 9, 9); P('guard', 'Sergeant of the tower', ['sit', 'work'], 10.5, 11.5);
    } };
  Rooms.T1 = { name: 'Great Tower: Treasury', blurb: 'The muniment room and strongroom, one stair above the guard.',
    wallX: [], wallY: [onY('T', 12.6, { y: 60, w: 12, h: 30 })],
    build(c) { const { F, P, fl } = kit(c);
      fl(c.x0, c.y0, c.x1, c.y1, slate);
      F('banner', 8.2, 5.6, { h: 2.8, len: 1.7 }); F('torch', 10.4, 5.6, { h: 1.8 }); F('shieldWall', 9.3, 5.6, { h: 2.2, n: 1, spears: false });
      F('treasure', 10.5, 8.5, { r: 0.6, seed: 3 }); F('chest', 7.3, 12.85, { open: true, face: '-y' }); F('chest', 10.9, 12.85, { face: '-y' }); F('chest', 11.9, 12.85, { open: true, face: '-y' }); F('desk', 7.6, 9.2, { chair: false, face: 'x', s: 0.9 });
      F('scrollRack', 12.9, 10.9, { face: '-x', w: 1.3, h: 1.0 }); F('candelabra', 12.8, 7.9, { n: 3 }); F('candelabra', 8.3, 12.2, { iron: true, n: 3 }); F('armourStand', 12.8, 12.8, { plume: 0xd9a83a, s: 0.9 });
      P('noble', 'Keeper of the rolls', ['work'], 9, 10.5, { fem: false, top: 0x2a4a7a }); P('guard', 'Treasury guard', null, 11.6, 10.6, { fixed: [-0.6, 1] });
    } };
  Rooms.T2 = { name: "Great Tower: King's Solar", blurb: "The king's private room and oratory, above the treasury, with the table where the family sups alone.",
    wallX: [], wallY: [],
    build(c) { const { F, P, fl } = kit(c);
      fl(c.x0, c.y0, c.x1, c.y1, walnut);
      F('rug', 8, 8, { w: 4, d: 3.6, c: 0x7a1c22 }); F('throne', 9.3, 7.5, { s: 0.85 }); F('roundTable', 10.0, 10.4, { r: 0.6, stools: 5, cloth: 0x7a1c22, food: true, seed: 6, kind: 'eat' });   /* the family supper table: five places (GameBeds.solar) */ F('harp', 8.2, 10.4);
      F('statue', 12.7, 12.7, { kind: 'angel', gilt: true, c: 0xd8d2c8, face: '-x' }); F('lectern', 11.4, 12.4, { face: 'x' }); F('candelabra', 12.8, 11.3); F('vase', 6.1, 12.95, { stand: true }); F('chest', 9.3, 12.85, { face: '-y' }); F('globe', 12.8, 7.6);
      F('torch', 5.6, 6.2, { face: 'x', h: 1.9 }); F('chandelier', 9.9, 9.9, { h: 2.4, drop: 0.5, r: 0.5, n: 6, gold: true });
      P('monk', "The king's confessor", ['read', 'sit', 'play'], 10, 11.4); P('villager', 'Page', ['sit', 'play', 'work'], 9, 10, { fem: false, top: 0x34508f });
    } };
  const chart = seed => (s, t, q) => { const X = Math.floor(s * 32), Y = Math.floor(t * 40), Wt = Math.round(q.ul * 32), Ht = Math.round(q.vl * 40), e = Math.min(X, Y, Wt - 1 - X, Ht - 1 - Y), dx = X - Wt / 2, dy = (Y - Ht / 2) * 0.8, d = Math.hypot(dx, dy), r = h2(X + seed * 9, Y); if (e < 2) return e ? 0xd9a83a : 0x8a6a22; if (Math.abs(d - Ht * 0.3) < 0.6 || Math.abs(d - Ht * 0.16) < 0.6 || (Math.abs(dx) < 0.6 && d < Ht * 0.3) || (Math.abs(dy) < 0.5 && d < Ht * 0.3)) return 0x6a84c0; if (r < 0.05) return r < 0.012 ? 0xfff6c0 | (E.F_EMIS << 24) : 0xe8e2d4; return mul(0x1a2448, 0.9 + h2(X >> 2, Y >> 2) * 0.25); };
  Rooms.T3 = { name: "Great Tower: Astronomer's Study", blurb: 'Top of the tower: the telescope, the alchemist\'s bench and star charts. The stair goes on to the roof.',
    wallX: [], wallY: [onY('T', 12.6, { y: 50, w: 16, h: 44 })],
    build(c) { const { z, F, P, fl, dais } = kit(c);
      fl(c.x0, c.y0, c.x1, c.y1, walnut);
      B.box(7.6, 5.6, z + 1.2, 1.7, 0.05, 1.4, { side: T.flat(0x8a6a22), ty: chart(1), noShadow: true }); B.box(9.6, 5.6, z + 1.2, 1.5, 0.05, 1.4, { side: T.flat(0x8a6a22), ty: chart(4), noShadow: true }); F('sconce', 11.6, 5.6, { h: 1.8 });
      dais(10.6, 10.6, 13.4, 13.4, 0.2, oak, 0x8a6a4a); F('telescope', 12.2, 12.2, { s: 1.4, face: '-x' }, 0.2); F('stool', 11.2, 12.8, {}, 0.2);
      F('alchemy', 7.2, 12.75, { face: '-y' }); F('rug', 7.9, 8.1, { w: 3.2, d: 2.8, c: 0x2a2a5a, c2: 0xd9c070, c3: 0x14143a }); F('desk', 8.5, 8.6, { chair: true, s: 0.9 }); F('globe', 12.9, 12.95, {}, 0.2); F('cot', 12.7, 8.8, { c: 0x2a3a6a, s: 0.9 });
      F('scrollRack', 9.2, 12.95, { face: '-y', w: 1.2, h: 0.9 }); F('candelabra', 7.4, 11.9, { n: 3 }); F('chandelier', 9.6, 10, { h: 2.4, drop: 0.5, r: 0.5, n: 6 });
      P('monk', 'The Astronomer', ['work', 'read', 'sleep'], 9.5, 10.5); P('villager', 'Apprentice', ['work', 'read', 'sit'], 10.2, 8.2, { fem: false, top: 0x34508f, hat: 0 });
    } };

  /* =====================================================================
   *  NORTH RANGE  (inside 15.5..39.5 x 4.5..14.5): bays open onto a central passage
   * ===================================================================== */
  Rooms.N0 = { name: 'North Range: Staff Quarters', blurb: 'The household\'s own floor: the steward, the servants\' dormitory, stores, their hall and the laundry.',
    wallX: [onX('N', 6.4, GL), onX('N', 12.6, GL)], wallY: [onY('N', 16.6), onY('N', 26.2), onY('N', 30.2), onY('N', 35.2)],
    build(c) { const { F, P, fl, part } = kit(c);
      fl(15.5, 4.5, 21.5, 8.6, walnut); fl(21.5, 4.5, 31, 8.6, pine); fl(31, 4.5, 39.5, 8.6, dark); fl(15.5, 8.6, 39.5, 10.6, flags); fl(15.5, 10.6, 25, 14.5, oak); fl(25, 10.6, 29, 14.5, flags); fl(29, 10.6, 39.5, 14.5, slate);
      part('y', 21.5, 4.5, 8.4); part('y', 31, 4.5, 8.4, { seed: 24 }); part('y', 25, 10.8, 14.5, { seed: 25 }); part('y', 29, 10.8, 14.5, { seed: 26 });
      F('runner', 17.6, 9, { face: 'x', len: 21.4, w: 1.2, c: 0x3f5a46, c2: 0xd9c070, c3: 0x1e3024 }); F('torch', 15.5, 7.9, { face: 'x', h: 1.8 }); F('torch', 15.5, 11.2, { face: 'x', h: 1.8 });
      // steward's office
      F('fireplace', 18.6, 4.5, { w: 1.7, h: 2.9, seed: 5 }); F('bookcase', 20, 4.6, { w: 1.3, seed: 8 }); F('desk', 17.2, 6.6, { s: 0.9 }); F('chest', 15.7, 5, { face: 'x', open: true }); F('rug', 16.8, 6.1, { w: 2.4, d: 1.8 }); F('scrollRack', 15.65, 6.4, { face: 'x', w: 1.1, h: 1.1 });
      // servants' dormitory
      for (let i = 0; i < 6; i++) { F('cot', 22 + i * 1.45, 4.65, { c: [0x8a8272, 0x9a6a6a, 0x6a7a8a, 0x6a6a5a][i % 4] }); if (i % 2 === 0) F('chest', 22.05 + i * 1.45, 6.2, { s: 0.7 }); } F('rug', 23, 7, { w: 6, d: 1.3, pat: 'stripe', c: 0x8a5a6a }); F('washstand', 30.3, 4.65);
      // stores
      F('shelves', 31.3, 4.6, { w: 1.4, seed: 9 }); F('shelves', 32.8, 4.6, { w: 1.4, seed: 2 }); F('cask', 34.6, 4.65, { s: 0.8 }); F('cask', 35.6, 4.65, { s: 0.8 }); F('stack', 37.9, 4.8, { kind: 'sacks' }); F('stack', 31.4, 7.2, { kind: 'crates', s: 0.8 }); F('hangRack', 35, 7.4, { len: 2.2, h: 1.5 }); F('candelabra', 38.9, 8.1, { iron: true, n: 3 });
      // servants' hall
      F('feastTable', 16.6, 11.5, { len: 4.2, food: true, seed: 5, c: 0x7a5a3c }); F('dishShelf', 22.2, 10.75, { w: 1.2 }); F('waterBarrel', 24.3, 13.8); F('brazier', 22.6, 13.5); F('gameTable', 23.6, 11.6, { game: 'dice', s: 0.85 }); F('chandelier', 19, 12.4, { h: 2.4, drop: 0.5, r: 0.6 });
      // lobby by the court door
      F('rug', 26.1, 11, { w: 1.8, d: 2.6, pat: 'diamond', face: 'y' }); F('plant', 25.5, 11.1, { kind: 'tree' }); F('bench', 28.2, 11, { face: '-x', len: 1.6 });
      // laundry and sewing
      F('laundry', 29.6, 10.8, { len: 3.2 }); F('cauldron', 34.2, 11.6); F('bathTub', 30.4, 13.5, { s: 0.75 }); F('loom', 35.4, 10.75); F('spinningWheel', 37, 10.9); F('stack', 37.9, 13.2, { kind: 'sacks', s: 0.8 }); F('waterBarrel', 33, 13.9); F('chandelier', 33.6, 12.6, { h: 2.4, drop: 0.5, r: 0.5, n: 6 });
      P('noble', 'The Steward', ['work', 'read'], 18, 8, { fem: false }); P('villager', 'Housekeeper', ['work', 'sit'], 26, 9.6, { fem: true, apron: true, top: 0x3a3a4a });
      for (let i = 0; i < 2; i++) P('villager', 'Laundress', ['work', 'cook'], 32 + i, 12.6, { fem: true, apron: true }); P('villager', 'Weaver', ['work'], 36, 12.4, { fem: true });
      for (let i = 0; i < 4; i++) P('villager', ['Footman', 'Maid', 'Groom', 'Kitchen boy'][i], ['eat', 'sit', 'play', 'drink', 'sleep'], 19 + i * 2, 9.6, { fem: i === 1 });
      // beds for the household roster (game_staff.js): the steward's cot, two pallets at the end of the dormitory, three in the stores for the gardeners
      F('cot', 16.85, 4.65, { c: 0x3a3a4a }); F('pallet', 29.3, 6.75); F('pallet', 30.1, 6.75); for (let i = 0; i < 3; i++) F('pallet', 36.6 + i * 0.8, 5.9);
    } };
  Rooms.N1 = { name: 'North Range: Council & Library', blurb: 'Above the staff: the council chamber, and the library with its scriptorium.',
    wallX: [onX('N', 6.2, GL), onX('N', 12.8, GL)], wallY: [onY('N', 16.8), onY('N', 25)],
    build(c) { const { F, P, fl, part, dais } = kit(c);
      fl(15.5, 4.5, 26.5, 14.5, chk); fl(26.5, 4.5, 39.5, 14.5, walnut);
      part('y', 26.5, 4.5, 14.5, { gaps: [[8.8, 10.2]] });
      // council chamber
      dais(18.6, 6.6, 25.4, 12.4, 0.2, marble); F('rug', 19, 7, { w: 6, d: 5, c: 0x2c4078, c2: GOLD, c3: 0x1a2040 }, 0.2); F('mapTable', 20.4, 8.8, { s: 1.2, seed: 7 }, 0.2);
      F('throne', 23.6, 9, { face: '-x', grand: true, s: 0.8 }, 0.2); for (let i = 0; i < 3; i++) { F('chair', 20.5 + i * 0.6, 8.2, { cushion: RED, c: 0x5c3f2c }, 0.2); F('chair', 20.5 + i * 0.6, 10.2, { face: '-y', cushion: BLUE, c: 0x5c3f2c }, 0.2); }
      F('fireplace', 21.6, 4.5, { w: 2, h: 2.9, seed: 2 }); ['lion', 'eagle', 'tower'].forEach((d, i) => F('banner', [18.6, 23.6, 25.6][i], 4.5, { h: 2.85, len: 1.9, dev: d, c: [RED, BLUE, GREEN][i] })); F('candelabra', 15.9, 5); F('armour', 16.1, 13.8, { face: 'x' }); F('armour', 25.9, 13.8, { face: '-x', plume: 0x4a70c0 });
      F('chandelier', 22, 9.6, { h: 2.5, drop: 0.5, r: 0.8, n: 10, gold: true }); F('painting', 15.5, 12.4, { face: 'x', h: 1.2, hh: 0.8, w: 0.7, seed: 3 }); F('bench', 18, 13.9, { len: 2.2, face: '-y', back: true });
      // library and scriptorium
      for (let i = 0; i < 7; i++) F('bookcase', 26.9 + i * 1.78, 4.6, { w: 1.7, seed: 10 + i, h: 2.2 });
      for (const x of [28.6, 33]) { F('bookcase', x, 8, { w: 2.6, seed: x | 0 }); F('bookcase', x, 7.64, { w: 2.6, seed: 3 + (x | 0), face: '-y' }); }
      F('lectern', 37.4, 7, {}); F('globe', 38.6, 9.4, { s: 1.1 }); F('scrollRack', 38.95, 10.6, { face: '-x', w: 1.5 }); F('rug', 28, 9.8, { w: 9, d: 2.2, pat: 'stripe', c: 0x5a4a3a }); for (let i = 0; i < 4; i++) F('desk', 27.6 + i * 2.6, 12.2, { c: i % 2 ? 0x6a4a34 : 0x7a5a3c });
      F('chandelier', 31.8, 10.6, { h: 2.5, drop: 0.5, r: 0.6, gold: true }); F('chandelier', 36.4, 10.6, { h: 2.5, drop: 0.5, r: 0.6, gold: true }); F('candelabra', 27, 11, { n: 3 });
      P('monk', 'The Chancellor', ['sit', 'work'], 22, 12, { dz: 0.2 }); for (let i = 0; i < 3; i++) P('noble', ['Lord Treasurer', 'Lord Marshal', 'Lady Justice'][i], ['sit', 'work', 'read'], 17 + i * 0.8, 8 + i, { fem: i === 2 });
      P('guard', 'Council guard', null, 17.4, 8.4, { fixed: [0.5, 1] }); P('monk', 'Librarian', ['read', 'work'], 30, 10.6); P('noble', 'Scholar', ['read'], 35, 9.6, { fem: true }); for (let i = 0; i < 3; i++) P('villager', 'Scribe', ['work'], 28.4 + i * 2.6, 11.4, { fem: i === 1, hat: 0, top: 0x4a4a5a });
      // (the council's four cots are gone: the lords and the librarian have chambers in the Lodgings now)
      F('plant', 25.95, 5.0, { kind: 'fern', pot: 0x4a6a8a }); F('chest', 16.3, 4.65, { c: 0x5c3f2c }); F('bench', 37.7, 13.9, { len: 1.7, face: '-y', back: true }); F('candelabra', 39.1, 12.9, { n: 3 });
    } };
  // the king's wardrobe: where each clothes stand is (x, y, and which way its bar runs) and where the glass hangs.  game_beds.js publishes the same numbers.
  const WARD = { stands: [[15.85, 4.76, 0, 'x'], [16.38, 4.76, 0, 'x'], [17.42, 4.76, 0, 'x'], [15.76, 5.3, 0, 'y'], [15.76, 5.82, 0, 'y'], [15.76, 6.34, 0, 'y'], [15.76, 7.62, 0, 'y'], [15.9, 8.0, 0, 'x'], [16.45, 8.0, 0, 'x'], [17.0, 8.0, 0, 'x'], [17.44, 5.4, 0, 'y'], [17.44, 6.0, 0, 'y']], mirror: [15.56, 6.95, 0] };
  Rooms.N2 = { name: 'North Range: Royal Apartments', blurb: 'The top floor: the king\'s bedchamber and his wardrobe, the Chamberlain\'s chamber by the tower door, the queen\'s chamber, the nursery and the privy gallery.',
    wallX: [onX('N', 13.95, GL)], wallY: [onY('N', 16.9), onY('N', 26), onY('N', 33.9, { w: 14 })],
    build(c) { const { z, F, P, fl, part } = kit(c);
      fl(15.5, 4.5, 18.5, 8.4, Kit.planks(0x9a7448)); fl(15.5, 8.4, 18.5, 10.6, chk); fl(18.5, 9.2, 21.4, 10.6, chk); fl(18.5, 4.5, 26.5, 9.2, walnut); fl(26.5, 4.5, 33.5, 10.6, oak); fl(33.5, 4.5, 39.5, 10.6, pine);
      fl(21.4, 9.2, 26.5, 10.6, flags); fl(21.4, 10.6, 39.5, 14.5, flags); fl(15.5, 10.6, 21.4, 14.5, oak);
      part('y', 18.5, 4.5, 9.2, { gaps: [[6.4, 7.8]] }); part('x', 8.4, 15.5, 18.5, { seed: 27 }); part('x', 9.2, 18.5, 26.5, { gaps: [[21.8, 23.2]], seed: 26 }); part('y', 26.5, 4.5, 10.6, { seed: 24 }); part('y', 33.5, 4.5, 10.6, { seed: 25 });
      part('x', 10.6, 26.5, 39.5, { gaps: [[29, 30.6], [35.8, 37.4]], seed: 26 }); part('x', 10.6, 15.5, 21.4, { gaps: [[17.7, 18.9]], seed: 28 }); part('y', 21.4, 10.6, 14.5, { seed: 29 });
      // the lobby inside the tower door, and the short passage between the king's door and the Chamberlain's
      F('rug', 16.1, 8.8, { w: 1.9, d: 1.5, pat: 'diamond' }); F('chandelier', 17, 9.6, { h: 2.5, drop: 0.5, r: 0.5, n: 6, gold: true }); F('runner', 18.7, 9.45, { face: 'x', len: 2.6, w: 0.9, c: 0x2c4078, c2: GOLD, c3: 0x1a2040 });
      // the king's wardrobe, opening off his bedchamber: stands and pegs round the walls, the glass, chests and boots (GameBeds.wardrobe)
      for (const s of WARD.stands) clothesStand(s[0], s[1], z, s[3]);
      mirror(15.5, WARD.mirror[1], z, 'x'); pegs('x', 15.5, 4.9, 6.5, z + 1.72); pegs('x', 15.5, 7.35, 8.2, z + 1.72); pegs('y', 4.5, 15.65, 16.55, z + 1.72); pegs('y', 4.5, 17.25, 17.65, z + 1.72);
      F('chest', 16.65, 4.56, { s: 0.75, c: 0x7a2a2a }); F('chest', 17.72, 6.03, { s: 0.75, c: 0x4a6a8a }); bootRack(17.4, 7.95, z, 0.9); F('stool', 16.95, 7.45, { c: 0xb8863a }); F('rug', 16.1, 5.55, { w: 1.15, d: 2.2, pat: 'diamond', c: 0x7a1c22, face: 'y' });
      F('sconce', 15.5, 4.92, { face: 'x', h: 2.2 }); F('chandelier', 16.8, 6.5, { h: 2.4, drop: 0.4, r: 0.4, n: 6, gold: true });
      F('cot', 17.7, 4.7, { c: 0x4a6a8a, s: 0.9 });                 // bed (game_staff.js): the body servant sleeps in the wardrobe, by the king's door
      // king's bedchamber
      F('fireplace', 20, 4.5, { w: 1.8, h: 2.9, seed: 1 }); F('royalBed', 21.6, 4.65); F('wardrobe', 23.45, 4.6, { w: 1.4, c: 0x6a3f2a }); mirror(25.12, 4.5, z, 'y');      /* the king's own tall wardrobe and its glass: the usable place "Wardrobe" (wardrobe.js) stands before it */ F('banner', 25.6, 4.5, { h: 2.85, len: 1.7 }); F('chest', 22.05, 6.8); F('rug', 20, 7.45, { w: 5, d: 1.5, c: 0x7a1c22 }); F('desk', 24.8, 7.4, { face: '-x', s: 0.9 }); F('candelabra', 21.2, 5.2); F('armourStand', 19.15, 8.55, { plume: 0xc8372f, s: 0.9 });
      // the Chamberlain's chamber (GameBeds['Ambrose Thistlewood']): the hearth with his chair and the king's, the key board, a desk buried in ledgers, a soldier's cot and campaign chest
      F('fireplace', 15.5, 12.25, { face: 'x', w: 1.6, h: 2.9, seed: 4 }); F('keyRack', 15.5, 11.05, { face: 'x', h: 1.5 }); F('keyRack', 15.5, 13.4, { face: 'x', h: 1.5 });
      F('rug', 16.25, 11.35, { w: 1.5, d: 1.9, c: 0x2f5a52, c2: 0xd9c070, c3: 0x1e3024, face: 'y' }); F('chair', 16.55, 11.6, { face: '-x', cushion: 0x2f5a52, c: 0x6a4a34 }); F('chair', 16.55, 12.55, { face: '-x', cushion: RED, c: 0x5c3f2c }); pile(16.6, 12.12, z, 3, 2);
      F('bookcase', 19.95, 10.76, { w: 1.3, h: 1.25, seed: 5 }); pile(20.1, 10.85, z + 1.25, 2, 9); pile(20.75, 10.84, z + 1.25, 3, 11);
      F('cot', 19.1, 10.8, { c: 0x2f5a52 }); F('chest', 16.7, 10.76, { c: 0x4a5a3a }); B.box(16.78, 10.84, z + 0.46, 0.5, 0.3, 0.05, { side: T.flat(0x8a7444), top: T.flat(0x9a8454), noShadow: true });   // the bedroll from the soldiering years, still strapped to the campaign chest
      F('desk', 17.9, 12.6, { chair: false }); F('desk', 19.12, 12.6, { chair: false, c: 0x6a4a34 }); pile(17.95, 12.66, z + 0.5, 4, 1); pile(18.9, 12.9, z + 0.5, 6, 3); pile(19.2, 12.64, z + 0.5, 3, 5); pile(20.02, 12.92, z + 0.5, 5, 7); pile(17.62, 13.3, z, 5, 13); pile(20.45, 13.25, z, 4, 15); pile(20.7, 13.4, z, 2, 17);
      toys(20.3, 14.05, z); F('armourStand', 17.25, 14.1, { plume: 0x2f5a52, s: 0.9 }); F('plant', 15.85, 14.15, { kind: 'fern', pot: 0x4a6a8a }); F('candelabra', 21.0, 12.95, { n: 3 }); F('chandelier', 18.8, 12.3, { h: 2.4, drop: 0.5, r: 0.45, n: 6 });
      // queen's chamber
      F('nobleBed', 27.6, 4.65, { c: 0x6a3a8a }); F('tapestry', 28.2, 4.5, { w: 1.9, hh: 1.0, h: 1.75, scene: 'unicorn', c: 0x3a5a3a }); F('dressingTable', 29.4, 4.65); F('wardrobe', 30.6, 4.6, { c: 0x8a6444 }); F('bookcase', 31.8, 4.6, { w: 1.4, seed: 2, h: 1.6 }); F('rug', 27.4, 7.4, { w: 4.6, d: 2.6, c: 0x4a2a6a, c2: 0xe8c8d8, c3: 0x2a1a40 });
      F('loom', 32.2, 7.6, { face: '-x', s: 0.9 }); F('screen', 26.8, 9.8, { len: 1.6, c: 0x7a2a3a }); F('chair', 28.4, 9.6, { cushion: PURPLE, face: '-y' }); F('candelabra', 27.1, 5.2);
      // nursery and wardrobe
      F('wardrobe', 33.8, 4.6, { c: 0x9a7448 }); F('cradle', 35.4, 5); F('cot', 38.6, 4.7, { c: 0x9ab0d0, s: 0.85 }); F('cot', 37.5, 4.7, { c: 0xe8a0b0, s: 0.85 }); F('rug', 34.4, 7, { w: 4, d: 2.4, pat: 'stripe', c: 0xd9a83a, c2: 0x4a70c0 }); F('quoits', 36.4, 8.2, { range: 1.2 }); F('chest', 38.6, 9.8, { c: 0x4a6a8a }); F('roundTable', 34.4, 9.2, { r: 0.4, stools: 2, kind: 'play' });
      // privy gallery along the court side
      F('runner', 22.4, 11.9, { face: 'x', len: 16.4, w: 1.3, c: 0x2c4078, c2: GOLD, c3: 0x1a2040 }); for (const x of [25.4, 32, 38.6]) F('statue', x, 10.95 + 0.4, { kind: ['king', 'knight', 'maiden', 'angel'][(x | 0) % 4], s: 0.8, gilt: true }); F('bench', 26.6, 13.9, { len: 2, face: '-y', back: true }); F('bench', 33.4, 13.9, { len: 2, face: '-y', back: true });
      F('plant', 21.95, 14, { kind: 'tree' }); F('plant', 39, 14, { kind: 'fern', pot: 0x4a6a8a }); F('vase', 30.8, 14, { stand: true, seed: 3 }); F('chandelier', 24, 12.6, { h: 2.5, drop: 0.5, r: 0.5, n: 6, gold: true }); F('chandelier', 34.6, 12.6, { h: 2.5, drop: 0.5, r: 0.5, n: 6, gold: true });
      P('guard', 'Chamber guard', null, 18.05, 8.9, { fixed: [-0.6, 0.6] }); P('guard', 'Chamber guard', null, 21.9, 9.9, { fixed: [0.4, 1] }); P('noble', 'The Queen\'s lady', ['sit', 'read', 'work', 'play'], 29, 8.6, { fem: true }); P('noble', 'The Prince', ['play', 'sit'], 36, 9, { fem: false, top: 0x8a2a3a });
      P('villager', 'Royal nurse', ['work', 'play'], 35.4, 6.4, { fem: true, apron: true }); P('villager', 'Chambermaid', ['work', 'sleep'], 23, 8.6, { fem: true, apron: true }); P('villager', 'Valet', ['work', 'read'], 24, 12.6, { fem: false, top: 0x3a3a4a, hat: 0 }); P('noble', 'Courtier', ['sit'], 30, 12.6);
      P('noble', 'The Chamberlain', ['work', 'read', 'sit'], 19, 13.6, { fem: false, top: 0x2f5a52, hat: 0 });
      // bed (game_staff.js): the governess's cot in the nursery
      F('cot', 38.75, 7.5, { c: 0x7a6a8a, s: 0.85 });
    } };

  /* =====================================================================
   *  WEST RANGE  (inside 4.5..14.5 x 15.5..37.5)
   * ===================================================================== */
  Rooms['W-1'] = { name: 'Undercroft', blurb: 'Under the great hall: three cells and a guard post, the wine cellar, and the stores by the kitchen stair.',
    wallX: [], wallY: [],
    build(c) { const { F, P, fl, part } = kit(c);
      fl(4.5, 15.5, 14.5, 24, dark); fl(4.5, 24, 14.5, 30.4, (x, y) => (h2(Math.floor(x * 3), Math.floor(y * 3)) < 0.5 ? Kit.earth(x, y) : dark(x, y))); fl(4.5, 30.4, 14.5, 37.5, mossy);
      part('x', 24, 4.5, 14.5, { gaps: [[8.6, 10.2]], tint: 0x77737a }); part('x', 30.4, 6, 14.5, { gaps: [[9, 10.6]], tint: 0x77737a, seed: 24 });
      // prison
      for (let i = 0; i < 3; i++) { const x = 4.5 + i * 3.33; F('cellFront', x + 0.04, 18.6, { len: 3.26, door: 1.63, dw: 0.9, open: i === 1, h: 2.2 }); if (i) part('y', x, 15.5, 18.6, { h: 1.5, tint: 0x6e6a72, seed: 30 + i });
        F('pallet', x + 0.3, 15.8, { kind: 'pris', s: 0.9 }); F('shackles', x + 2.4, 15.5, { h: 1.2 }); if (i !== 1) F('ratHole', x + 1.4, 15.5); }
      F('skeleton', 9.4, 16.1, {}); P('villager', 'Prisoner', null, 6.9, 15.9, { fixed: [0, 1], top: 0x7a7468, hat: 0, fem: false }); P('villager', 'Poacher', null, 13.6, 15.9, { fixed: [-0.2, 1], top: 0x8a7a60, hat: 0 });
      // guard post
      F('weaponRack', 4.62, 19.6, { face: 'x', w: 1.4 }); F('keyRack', 4.5, 22, { face: 'x', h: 1.4 }); F('torch', 4.5, 23, { face: 'x', h: 1.8 }); F('roundTable', 11.6, 21.6, { r: 0.5, stools: 3, kind: 'sit', food: true }); F('brazier', 7.2, 22.4); F('bench', 13.9, 19.4, { face: '-x', len: 1.6 });
      // wine cellar
      for (let i = 0; i < 4; i++) F('cask', 4.65, 24.4 + i * 1.12, { face: 'x', c: i % 2 ? 0x7a4a34 : 0x8a5a3a }); F('wineRack', 11, 24.2, { w: 1.6 }); F('wineRack', 12.7, 24.2, { w: 1.5, seed: 7 }); F('stack', 12.8, 28.4, { kind: 'barrels', s: 0.9 }); F('candelabra', 7.6, 29.4, { iron: true, n: 3 }); F('roundTable', 10.4, 27.6, { r: 0.4 });
      // stores at the foot of the stair
      F('shelves', 6.3, 30.55, { w: 1.3, seed: 3, h: 1.0 }); F('shelves', 11, 30.55, { w: 1.5, seed: 5 }); F('stack', 12.9, 31.2, { kind: 'sacks', s: 0.9 }); F('stack', 12.9, 35.8, { kind: 'crates' }); F('well', 10.6, 34.2, { r: 0.5, c: 0x8a9088 }); F('hangRack', 7.6, 36.6, { len: 2.4, h: 1.5, seed: 3 }); F('brazier', 7, 32.6); F('torch', 4.5, 36.5, { face: 'x', h: 1.8 });
      P('guard', 'Gaoler', ['guard', 'sit'], 9, 21); P('guard', 'Turnkey', ['guard', 'sit'], 8, 19.6); P('villager', 'Cellarer', ['drink', 'work'], 9, 27, { apron: true, fem: false }); P('villager', 'Scullion', ['work', 'drink'], 9, 33, { apron: true });
      // beds (game_staff.js): the cellarer among his casks, the gaoler at her post
      F('cot', 7.3, 24.25, { c: 0x6a4a34 }); F('cot', 13.7, 22.3, { c: 0x4a4a5a });
    } };
  Rooms.W0 = { name: 'Great Hall', blurb: 'The dining hall of the keep, with the kitchens at its south end. The stair in the kitchen goes down to the undercroft.',
    wallX: [onX('W', 16.9, GL), onX('W', 29.6, GL), onX('W', 36.6, { y: 60, w: 12, h: 30 })], wallY: [onY('W', 6.6, { y: 50, h: 40 }), onY('W', 12.6, { y: 50, h: 40 })],
    build(c) { const { F, P, fl, part, dais } = kit(c);
      fl(4.5, 15.5, 14.5, 30.4, (x, y) => (x > 10.2 && x < 11.4 ? chk(x, y) : flags(x, y))); fl(4.5, 30.4, 14.5, 37.5, terra);
      part('x', 30.4, 7.4, 14.5, { gaps: [[8.8, 10.4]] });
      // high table on a dais along the west wall
      dais(4.5, 18.4, 7.6, 25.2, 0.2, marble); F('feastTable', 6.2, 19, { face: 'x', len: 5.6, benches: false, cloth: RED, seed: 2 }, 0.2);
      F('throne', 5, 21.3, { face: 'x', kind: 'eat' }, 0.2); F('throne', 5, 22.3, { face: 'x', c: BLUE, kind: 'eat' }, 0.2); for (const y of [19.2, 24.6]) F('chair', 5.3, y, { face: 'x', cushion: y < 22 ? RED : BLUE, kind: 'eat', c: 0x5c3f2c }, 0.2);
      F('tapestry', 4.5, 21.8, { face: 'x', w: 3.4, h: 1.75, hh: 1.1 }); F('banner', 4.5, 18.9, { face: 'x', h: 2.85, len: 1.6 }); F('banner', 4.5, 24.7, { face: 'x', h: 2.85, len: 1.6, c: BLUE, dev: 'eagle' }); F('candelabra', 8, 25.6); F('candelabra', 8, 18);
      F('fireplace', 4.5, 27.2, { face: 'x', w: 2, h: 2.9 }); F('torch', 4.5, 16.3, { face: 'x', h: 1.8 }); F('stagHead', 7, 15.5, { h: 2.1 }); F('crossedSwords', 12.2, 15.5, { h: 1.3, seed: 2 }); F('banner', 11, 15.5, { h: 2.85, len: 1.6, c: GREEN, dev: 'tower' });
      // feast tables
      F('feastTable', 8.5, 18.6, { face: 'x', len: 5.4, seed: 4 }); F('feastTable', 11.9, 18.6, { face: 'x', len: 5.4, seed: 9 }); F('chandelier', 10.8, 21, { h: 2.5, drop: 0.5, r: 0.8, n: 10, tiers: 2 }); F('chandelier', 9.6, 27.6, { h: 2.5, drop: 0.5, r: 0.7 });
      F('brazier', 13.8, 24.6); F('brazier', 13.8, 27.4); F('armour', 5.2, 16.2, { face: 'x' }); F('plant', 13.9, 16.1, { kind: 'tree' });
      // minstrels
      F('rug', 10.4, 27.6, { w: 3, d: 2.4, pat: 'diamond', c: 0x2c4078, c2: CREAM, c3: 0x1a2040 }); F('harp', 11.2, 28.6); F('lute', 12.9, 28.2); F('drum', 12.4, 29.5); F('stool', 11.4, 29.6, { kind: 'play', look: [-0.5, -1] });
      // kitchen and buttery
      F('hearth', 10.7, 30.55, { w: 2.4, h: 1.9 }); F('dishShelf', 7.5, 30.55, { w: 1.2 }); F('cauldron', 8.2, 33.4); F('butcherBlock', 10.4, 34); F('breadTable', 12.6, 33.2, { face: '-x' }); F('hangRack', 9.4, 36.7, { len: 2.4, h: 1.5 });
      for (let i = 0; i < 2; i++) F('cask', 12.4 + i * 1.05, 36.2, { face: '-y', s: 0.85 }); F('waterBarrel', 7.4, 36.8); F('stack', 5.9, 35.9, { kind: 'sacks', s: 0.8 }); F('chandelier', 9.6, 33, { h: 2.4, drop: 0.5, r: 0.5, n: 6 });
      P('guard', 'Hall guard', null, 13.6, 24.9, { fixed: [-1, 0.3] }); P('noble', 'The Steward', ['eat', 'drink'], 10.8, 25); for (let i = 0; i < 4; i++) P('noble', null, ['eat'], 10.8, 17 + i * 2, { fem: i % 2 === 0 });
      P('villager', 'Harper', ['play'], 11.6, 27.9, { top: 0x6a3a7a, hat: 2 }); for (let i = 0; i < 3; i++) P('villager', ['Head cook', 'Cook', 'Baker'][i], ['cook'], 8 + i * 1.5, 32, { apron: true, hat: i ? 0 : 3 }); P('villager', 'Butler', ['drink', 'cook'], 11.6, 35.4, { top: 0x3a3a4a }); for (let i = 0; i < 2; i++) P('villager', 'Server', ['eat', 'drink'], 9.4, 26 + i, { apron: true });
      // bed (game_staff.js): the head cook sleeps by her hearth
      F('cot', 13.75, 30.7, { c: 0x8a5a3a });
    } };

  /* =====================================================================
   *  BARRACKS  (inside 54.5..75.5 x 17.1..25.1)
   * ===================================================================== */
  /* The barracks was deepened southward (site.js) for the game's preparation and training:
   *   north band (y 17.1..22):  dormitory | THE ARMOURY (61..71.5, racks on the back wall) | captain's office
   *   passage    (y 22..25.1)
   *   south      (y 25.3..30.7): THE TRAINING HALL, 21 units long, sand underfoot; the door from the bailey opens into it.
   * Rooms.BK0.spots publishes the places the game layer uses (game_prep.js, game_drill.js). */
  const BKS = { rack: [54.9, 27.6], garrick: [56.3, 27.3], bryn: [56.6, 29.4], king: [58.0, 28.3], arena: [61.6, 25.75, 75.2, 30.45],
    wall: [[61.9, 17.5], [63.5, 17.5], [65.1, 17.5], [66.7, 17.5], [68.3, 17.5], [69.9, 17.5]], armoury: [66.2, 20.2], ready: [[62.6, 20.9], [64.4, 21.2], [67.9, 21.2], [69.7, 20.9], [70.7, 19.6]], stands: [[61.5, 19.3], [61.5, 20.5], [71.0, 18.2]] };
  Rooms.BK0 = { name: 'Barracks, Armoury & Training Hall', blurb: 'The garrison\'s dormitory, the armoury with the king\'s weapons on its wall, the captain\'s office, and the long training hall inside the door.',
    spots: BKS,
    wallX: [onX('BK', 23.4, GL), onX('BK', 28, { k: 'glass', y: 30, w: 18, h: 60 })], wallY: [onY('BK', 74.6, { w: 12 })],
    build(c) { const { z, F, P, fl, part } = kit(c), y0 = 17.1;
      fl(54.5, y0, 61, 22, pine); fl(61, y0, 71.5, 22, slate); fl(71.5, y0, 75.5, 22, walnut); fl(54.5, 22, 75.5, 25.2, flags); fl(54.5, 25.2, 75.5, 30.7, sand);
      part('y', 61, y0, 22); part('y', 71.5, y0, 22, { seed: 25 });
      part('x', 25.2, 54.5, 75.5, { seed: 26, h: 0.9, gaps: [[59.2, 60.8], [66.4, 68.0], [72.4, 73.8]] });
      // dormitory
      for (let i = 0; i < 3; i++) F('bunk', 55.8 + i * 1.8, y0 + 0.15, { c: i % 2 ? 0x6a3a34 : 0x3a4a6a }); F('bunk', 54.65, 20.1, { face: 'x' }); F('chest', 58.8, 19.2, { s: 0.8 }); F('rug', 56.6, 20.2, { w: 3.6, d: 1.5, pat: 'stripe', c: 0x6a3a34 }); F('torch', 54.5, 18.6, { face: 'x', h: 1.8 });
      // the armoury: six racks along the back wall (the king's twelve weapons hang here, two to a rack), shields above, harness on stands
      BKS.wall.forEach((q, i) => F('weaponRack', q[0] - 0.65, y0 + 0.08, { w: 1.3, kind: ['swords', 'spears', 'axes', 'swords', 'spears', 'swords'][i], shields: false, seed: 3 + i }));
      F('shieldWall', 63.5, y0, { n: 3, h: 2.3, seed: 2, spears: false }); F('shieldWall', 68.3, y0, { n: 3, h: 2.3, seed: 5, spears: false }); F('banner', 66.0, y0, { h: 3.0, len: 1.3, c: RED, c2: GOLD }); F('torch', 64.3, y0, { h: 1.9 }); F('torch', 67.5, y0, { h: 1.9 });
      F('armourStand', BKS.stands[0][0], BKS.stands[0][1]); F('armourStand', BKS.stands[1][0], BKS.stands[1][1], { plume: 0xc8372f }); F('armour', BKS.stands[2][0], BKS.stands[2][1], { face: '-x' }); F('armourStand', 70.9, 21.2, { plume: 0x34508f });
      F('grindstone', 63.6, 21.2, { s: 0.85 }); F('chest', 65.6, 21.3, { s: 0.8 }); F('rug', 64.4, 19.0, { w: 4.4, d: 1.6, pat: 'stripe', c: 0x34508f }); F('chandelier', 66.2, 19.8, { h: 2.6, drop: 0.5, r: 0.6 });
      // captain's office
      F('fireplace', 72.8, y0, { w: 1.6, h: 3.0, seed: 3 }); F('bookcase', 74.2, y0 + 0.1, { w: 1.2, seed: 6 }); F('desk', 72.6, 19.4, { s: 0.9 }); F('chest', 71.75, 21.2, { face: 'x' }); F('banner', 71.9, y0, { h: 3.0, len: 1.5 }); F('cot', 74.75, 19.4, { c: 0x34508f, s: 0.9 });
      // passage
      F('runner', 61.6, 23, { face: 'x', len: 13, w: 1.1, c: 0x6a3a34 }); F('bench', 55, 24.5, { len: 2.4, face: '-y', back: true }); F('roundTable', 57.6, 23.4, { r: 0.45, stools: 3, kind: 'drink', food: true }); F('brazier', 62.4, 24.5); F('waterBarrel', 75, 24.5); F('archeryButt', 74.9, 22.6, { face: '-x', range: 7 }); F('bench', 64, 24.5, { len: 2.4, face: '-y', back: true }); F('candelabra', 70, 24.6, { iron: true });
      // the training hall: Garrick's rack on the west wall, the long sand, and nothing standing on it but straw
      F('weaponRack', 54.6, 26.9, { w: 1.4, face: 'x', kind: 'swords', shields: false, seed: 9 }); F('banner', 54.5, 29.6, { face: 'x', h: 3.0, len: 1.4, c: BLUE, c2: GOLD }); F('torch', 54.5, 25.9, { face: 'x', h: 1.9 }); F('torch', 54.5, 28.8, { face: 'x', h: 1.9 });
      F('weights', 73.9, 25.45, { s: 0.9 }); F('armourStand', 62.0, 25.75, { plume: 0xd9a83a }); F('waterBarrel', 55.0, 30.2); F('bench', 55.6, 25.45, { len: 2.0, face: 'y', back: true });
      for (const x of [64.6, 70.2]) F('chandelier', x, 28.0, { h: 2.7, drop: 0.5, r: 0.7 });
      // the ring marked on the sand (paint, not rope: the whole floor is for fighting on)
      E.quad([61.4, 25.6, z + 0.012], [14, 0, 0], [0, 5.0, 0], (s, t) => { const u = s - 7, v = (t - 2.5) * 1.6, d = Math.hypot(Math.max(0, Math.abs(u) - 4.2), v); return Math.abs(d - 3.6) < 0.05 || (Math.abs(u) < 0.03 && Math.abs(v) < 3.6) ? 0xe8dcc0 : -1; }, { n: [0, 0, 1], noShadow: true, cut: true });
      P('guard', 'The Captain', ['work', 'read'], 73.4, 21); P('villager', 'Armourer', ['work'], 63, 21.6, { apron: true, fem: false }); for (let i = 0; i < 3; i++) P('guard', 'Guard in training', ['train'], 66 + i * 2.2, 27.6); for (let i = 0; i < 3; i++) P('guard', 'Off-duty guard', ['drink', 'sleep', 'sit'], 56 + i, 22.6);
      P('guard', 'Door guard', null, 61.6, 29.9, { fixed: [-0.3, 1] });
      B.pois.push({ x: 66.5, y: 27.2, z, kind: 'train', fx: 1, fy: 0.2 }, { x: 70.6, y: 28.6, z, kind: 'train', fx: -1, fy: -0.2 }, { x: 73.6, y: 26.3, z, kind: 'train', fx: 0, fy: -1 });
      // beds (game_staff.js): three more bunks, so that every man of the garrison has his own
      F('bunk', 54.75, y0 + 0.15, { c: 0x3a4a6a }); F('bunk', 54.65, 19.1, { face: 'x', c: 0x6a3a34 }); F('bunk', 54.65, 21.1, { face: 'x' });
    } };

  /* =====================================================================
   *  CHAPEL  (inside 6.5..15.5 x 45.1..62.1; altar at the north end)
   * ===================================================================== */
  const cg = (o) => Object.assign({ k: 'glass', y: 50, w: 22, h: 110 }, o || {});
  Rooms.CH0 = { name: 'Chapel', blurb: 'Nave and chancel under stained glass, with the vestry on one side of the altar, the brothers\' cell on the other, and the founder\'s tomb in the side chapel.',
    wallX: [48, 51.4, 54.8, 58.2].map(y => onX('CH', y, cg())).concat([onX('CH', 61, cg({ w: 14, h: 80 }))]), wallY: [onY('CH', 11, cg({ y: 76, w: 36, h: 96 })), onY('CH', 8, cg({ w: 16, h: 90 }))],
    build(c) { const { z, F, P, fl, part, dais } = kit(c), y0 = 45.1;
      fl(6.5, y0, 15.5, 62.1, (x, y) => (x > 10.2 && x < 11.8 ? chk(x, y) : flags(x, y)));
      dais(6.5, y0, 13, 49.6, 0.2, marble); dais(8.4, y0, 13, 48.4, 0.4, marble); Kit.rug(10, 47, 12, 48.4, z + 0.4); Kit.rug(10, 48.4, 12, 49.6, z + 0.2, RED, RED, 0x7a1c22);
      F('altar', 10.25, 45.5, {}, 0.4); F('candelabra', 9.82, 45.75, {}, 0.4); F('statue', 8.98, 45.72, { kind: 'angel', gilt: true, c: 0xd8d2c8, s: 0.9 }, 0.4); F('lectern', 8.6, 48.8, {}, 0.2); F('banner', 9.3, y0, { h: 4.4, len: 2, c: 0xe8e2d4, c2: GOLD, dev: 'cross' }); F('banner', 12.7, y0, { h: 4.4, len: 2, c: 0xe8e2d4, c2: GOLD, dev: 'cross' });
      // vestry beside the altar
      part('y', 13.13, y0, 49.6, { gaps: [[47.6, 49]] }); Kit.floor(13.26, y0, 15.5, 49.6, oak, z + 0.012, { noWalk: true }); F('wardrobe', 13.4, y0 + 0.1, { w: 1.0 }); F('chest', 14.7, 46.2, { face: '-x' }); F('sconce', 14.9, y0, { h: 1.6 }); F('shelves', 14.5, y0 + 0.1, { w: 0.9, h: 1.2, seed: 3 });
      // the brothers' cell, across the chancel from the vestry (GameBeds: Brother Luke, Brother Benet): two cots under the west window
      Kit.part('y', 8.37, y0, 49.6, z + 0.2, { gaps: [[46.9, 48.1]], seed: 27, h: 0.5 }); Kit.rug(7.38, 45.3, 8.2, 49.3, z + 0.2, 0x5a4a3a, 0x8a7a5a, 0x3a2e24);
      F('cot', 6.65, 45.25, { c: 0x7a5638 }, 0.2); F('cot', 6.65, 47.75, { c: 0x6a5a48 }, 0.2); F('chest', 6.62, 46.85, { s: 0.75, c: 0x5c3f2c }, 0.2); F('stool', 6.85, 47.45, {}, 0.2); F('sconce', 6.5, 47.2, { face: 'x', h: 1.7 }, 0.2); pile(6.72, 46.95, z + 0.2 + 0.34, 2, 21);
      // nave
      F('runner', 10.4, 49.8, { len: 12.2, w: 1.2 }); for (let r = 0; r < 4; r++) F('pew', 7.2, 50.6 + r * 1.7, { len: 2.8, face: '-y' }); for (let r = 0; r < 5; r++) F('pew', 12.1, 50.6 + r * 1.7, { len: 2.8, face: '-y' });
      F('chandelier', 11, 52.4, { h: 3.2, drop: 1.2, r: 0.7, n: 8, gold: true }); F('chandelier', 11, 57.6, { h: 3.2, drop: 1.2, r: 0.7, n: 8, gold: true }); F('torch', 6.5, 49.7, { face: 'x', h: 1.9 }); F('torch', 6.5, 56.5, { face: 'x', h: 1.9 });
      // side chapel with the founder's tomb, font by the door
      part('x', 57.6, 6.5, 9.9, { gaps: [[8.4, 9.77]], seed: 24 }); F('sarcophagus', 6.75, 58.2, { face: 'x', c: 0xc0bab0 }); F('candelabra', 6.9, 59.6, { n: 3 }); F('statue', 7.2, 61.3, { kind: 'knight', c: 0xa8a49c, s: 0.9, face: 'x' }); F('vase', 9.4, 61.6, { stand: true, c: 0xf0ece0 });
      F('font', 13.6, 60.4); F('candelabra', 14.9, 61.5, { iron: true }); F('stoneBench', 14.9, 58.2, { face: '-x', len: 1.6 });
      P('monk', 'The Chaplain', ['pray', 'work', 'read'], 11, 49, { dz: 0.2 }); for (let i = 0; i < 2; i++) P('monk', null, ['pray', 'read'], 10.6 + i * 0.8, 50.4); P('villager', 'Sexton', ['work', 'pray'], 14.3, 48.4, { fem: false, top: 0x4a4a52 });
      for (let i = 0; i < 5; i++) P(i % 3 === 0 ? 'noble' : 'villager', i % 3 === 0 ? null : 'Worshipper', ['pray'], 11, 52 + i * 1.6);
      // bed (game_staff.js): the chaplain's cot in the vestry
      F('cot', 14.8, 47.4, { c: 0x7a5638 });
    } };

  /* =====================================================================
   *  BATH HOUSE & GAMES HALL  (inside 21.5..36.5 x 45.1..54.1)
   * ===================================================================== */
  Rooms.RC0 = { name: 'Bath House & Games Hall', blurb: 'The baths, with a raised pool, and next door the games hall: tables, cards, darts and music.',
    wallX: [onX('RC', 47.6, GL), onX('RC', 52.2, GL)], wallY: [onY('RC', 29.6, { y: 50, h: 40 }), onY('RC', 35.6, { y: 50, h: 40, w: 14 })],
    build(c) { const { z, F, P, fl, part, dais } = kit(c), y0 = 45.1;
      fl(21.5, y0, 28.4, 54.1, pale); fl(28.4, y0, 36.5, 54.1, oak);
      part('y', 28.4, y0, 51, {});
      // baths: a pool raised two steps in the back corner
      dais(21.5, y0, 27.4, 50.6, 0.2, pale, 0xb8c4c0);
      for (const r of [[21.5, y0, 5.3, 0.8], [21.5, 49.2, 5.3, 0.8], [21.5, 45.9, 0.8, 3.3], [26, 45.9, 0.8, 3.3]]) { B.box(r[0], r[1], z + 0.2, r[2], r[3], 0.2, { side: T.facade, P: STONE(76, { band: 0, tint: 0xc8d0cc }), top: (s, t) => marble(s + r[0], t + r[1]) }); Kit.walk(r[0], r[1], r[0] + r[2], r[1] + r[3], z + 0.4); }
      E.quad([22.3, 45.9, z + 0.34], [3.7, 0, 0], [0, 3.3, 0], (s, t) => T.water(s + 22, t + 45), { n: [0, 0, 1], noShadow: true }); B.blocks.push([22.3, 45.9, 3.7, 3.3, z + 0.2]); E.addLight(24.2, 47.6, z + 1, 4, [0.5, 0.8, 0.9], 0.5);
      F('statue', 26.4, 45.6, { kind: 'urn', ph: 0.3, s: 0.7, c: 0xd0cabc }, 0.4); F('brazier', 26.4, 49.6, { s: 0.8 }, 0.4); F('sconce', 24.2, y0, { h: 2.0 }); F('torch', 21.5, 50.4, { face: 'x', h: 1.9 });
      F('bathTub', 22.5, 52.6, { s: 0.9 }); F('bathTub', 24.3, 52.9, { s: 0.9 }); F('washstand', 27.75, 45.3, { face: '-x' }); F('screen', 25.4, 51.5, { len: 1.6 }); F('bench', 27.9, 47.4, { face: '-x', len: 2, back: true }); F('plant', 27.8, 50.2, { kind: 'fern', pot: 0x4a6a8a });
      // games hall
      F('fireplace', 32.6, y0, { w: 1.9, h: 3.0, seed: 6 }); F('dartBoard', 30.6, y0, { range: 1.9, h: 1.3 }); F('stagHead', 34.6, y0, { h: 2.6 });
      B.box(30.4, 48.2, z, 2.2, 1.2, 0.5, { side: T.wood, P: { c: 0x5c3f2c }, top: (s, t, q, a, b) => { const e = Math.min(a * 2.2, (1 - a) * 2.2, b * 1.2, (1 - b) * 1.2); return e < 0.08 ? 0x7a5a3c : e < 0.1 ? 0x1a3020 : mul(0x2f7a48, 0.94 + h2(Math.floor(s * 32) >> 1, Math.floor(t * 32) >> 1) * 0.1); } }); B.blocks.push([30.4, 48.2, 2.2, 1.2, z]);
      [[30.9, 48.6, 0xe8e2d4], [31.6, 48.9, 0xc8372f], [31.9, 48.6, 0xe0b040], [32.1, 49.1, 0x2a2630]].forEach(p => E.blob([p[0], p[1], z + 0.54], 0.045, () => p[2], { noShadow: true, f: E.F_NOAO }));
      B.pois.push({ x: 31.5, y: 49.75, z, kind: 'play', fx: 0, fy: -1 }, { x: 31.5, y: 47.85, z, kind: 'play', fx: 0, fy: 1 });
      F('cardTable', 34.7, 49.6); F('gameTable', 30.4, 52.8, { face: 'x', s: 0.9 }); F('harp', 35.4, 52.8); F('lute', 34.2, 53.4); F('drum', 33, 53.2, { s: 0.9 }); F('bench', 35.9, 46, { face: '-x', len: 2, back: true });
      F('rug', 33.2, 48.2, { w: 3, d: 2.9, pat: 'diamond', c: 0x2f6a44, c2: 0xe8c890, c3: 0x1a3020 }); F('chandelier', 32.4, 49.6, { h: 2.6, drop: 0.5, r: 0.7 }); F('cask', 28.7, 45.3, { s: 0.75 }); F('candelabra', 36, 53.5);
      for (let i = 0; i < 2; i++) P('villager', 'Bath attendant', ['bathe', 'drink'], 25 + i, 51.6, { apron: true }); P('noble', null, ['bathe', 'sit'], 27, 52.4, { fem: true });
      for (let i = 0; i < 3; i++) P('noble', null, ['play', 'sit', 'drink'], 31 + i, 51, { fem: i === 1 }); P('villager', 'Minstrel', ['play'], 34.4, 52.4, { top: 0x8a2a6a, hat: 2 }); P('guard', 'Off-duty guard', ['play', 'drink', 'sit'], 30, 50.4);
      // bed (game_staff.js): the bath keeper's pallet behind the screen
      F('pallet', 27.65, 51.3);
    } };

  /* =====================================================================
   *  THE LODGINGS  (an L: the range inside 52.9..79.7 x 12.0..16.1, the wing inside 76.5..79.7 x 16.1..20.1)
   *  Bays 2.9 deep open off a passage along the court side; the stair climbs the north wall; the east end and the wing are one big room.
   * ===================================================================== */
  const LB = BLD.LG, lgY = (x, f) => Object.assign({ k: 'awin', y: 44, w: 18, h: 46, frame: 0x4a4038, sill: 0xc4bcaa }, f || {}, { x: (x - LB.x0 - 0.5) / (LB.x1 - LB.x0 - 0.5) }), lgX = (y, f) => Object.assign({ k: 'awin', y: 44, w: 18, h: 46, frame: 0x4a4038, sill: 0xc4bcaa }, f || {}, { x: (LB.ry1 - y) / (LB.ry1 - LB.y0) });
  const LGBED = { cots: [53.1, 54.15, 55.2, 56.25, 57.3, 58.35], bunks: [59.5, 60.3], knights: [61.1, 63.7, 66.3] };
  Rooms.LG0 = { name: 'The Lodgings: Hall & Dormitory', blurb: 'The ground floor: the common room with its hearth inside the door, the household knights\' three chambers, and the dormitory for the kitchen, the forge and the stables.',
    wallX: [], wallY: [],
    build(c) { const { z, F, P, fl, part } = kit(c);
      fl(52.9, 12, 61.1, 16.1, pine); fl(61.1, 12, 68.9, 14.9, oak); fl(61.1, 14.9, 68.9, 16.1, flags); fl(68.9, 12, 79.7, 16.1, terra); fl(76.5, 16.1, 79.7, 20.1, flags);
      for (const x of [61.1, 63.7, 66.3, 68.9]) part('y', x, 12, 14.9, { seed: 23 + (x | 0) % 4 });
      part('x', 14.9, 61.1, 68.9, { gaps: LGBED.knights.map(x => [x + 1.25, x + 2.45]), seed: 27 });
      // servants' dormitory: six cots and two bunks for whoever comes next
      LGBED.cots.forEach((x, i) => { F('cot', x, 12.1, { c: [0x9a3a34, 0x8a6a3a, 0x4a3a2e, 0x6a4a34, 0x8a6a3a, 0x3f5f8a][i] }); F('chest', x + 0.08, 13.62, { s: 0.7, c: i % 2 ? 0x6a4a34 : 0x7a5636 }); });
      F('screen', 53.8, 12.15, { face: 'x', len: 1.4, c: 0x7a5a6a }); for (const x of LGBED.bunks) F('bunk', x, 12.1, { c: x > 60 ? 0x3a4a6a : 0x6a3a34 });
      F('rug', 53.5, 14.25, { w: 6.2, d: 1.2, pat: 'stripe', c: 0x8a5a6a }); F('washstand', 52.95, 14.5, { face: 'x' }); F('brazier', 60.4, 14.5, { s: 0.9 }); F('torch', 52.9, 13.3, { face: 'x', h: 1.8 }); pegs('y', 12.0, 53.2, 59.0, z + 1.75);
      F('chandelier', 56.6, 14.4, { h: 2.5, drop: 0.5, r: 0.5, n: 6 });
      // the household knights: Ser Isolde (the pell and her practice swords), Ser Wat (the lifting stones and a wall of shields), Ser Corwin (the target and the tally)
      LGBED.knights.forEach((x, i) => { F('cot', x + 0.2, 12.1, { c: [0x34508f, 0x6a3a34, 0x3f7a46][i] }); F('chest', x + 0.22, 13.65, { s: 0.8, c: 0x5c3f2c }); F('armourStand', x + 2.18, 12.4, { plume: [0x4a70c0, 0xc8372f, 0x4f9a54][i], s: 0.9 }); F('sconce', x + 0.52, 12.0, { h: 1.95 });
        F('rug', x + 1.0, 13.0, { w: 1.2, d: 1.5, pat: i === 1 ? 'stripe' : 'diamond', c: [0x2c4078, 0x6a3a34, 0x2f6a44][i], face: 'y' }); });
      F('weaponRack', 62.05, 12.05, { w: 0.9, kind: 'swords', shields: false, seed: 4 }); F('dummy', 63.2, 14.25, { s: 0.8 }); F('banner', 62.5, 12.0, { h: 2.9, len: 0.9, c: BLUE, dev: 'sun' });
      F('shieldWall', 65.15, 12.0, { n: 2, h: 2.2, seed: 5, spears: false }); F('weights', 64.65, 12.35, { s: 0.85 });
      F('dartBoard', 67.75, 12.0, { range: 1.3, h: 1.45 }); F('stagHead', 67.2, 12.0, { h: 2.35 }); F('stool', 68.35, 13.2, {}); pile(68.5, 14.5, z, 3, 31);
      F('runner', 54.2, 15.05, { face: 'x', len: 14.4, w: 0.9, c: 0x6a3a34 }); F('chandelier', 65, 15.4, { h: 2.5, drop: 0.5, r: 0.4, n: 6 });
      // the common room: hearth, settle, dice, the ale cask under the stair head; the door from the bailey is at the south end of the wing
      F('fireplace', 78.1, 12.0, { w: 1.8, h: 2.9, seed: 8 }); F('rug', 77.2, 12.95, { w: 1.8, d: 1.0, pat: 'stripe', c: 0x7a3a2a }); F('bench', 77.2, 14.1, { len: 1.8, face: '-y', back: true }); F('chair', 76.72, 13.2, { face: 'x', cushion: 0x3f7a46 }); F('stool', 79.25, 13.5, {});
      F('cask', 75.3, 12.1, { s: 0.75 }); F('gameTable', 71.5, 13.45, { game: 'dice', s: 0.9 }); F('bench', 73.0, 13.28, { len: 2.0, back: true }); F('sconce', 69.6, 12.0, { h: 1.95 }); F('stagHead', 76.75, 12.0, { h: 2.3 });
      F('runner', 77.6, 16.4, { len: 3.5, w: 1.0, c: 0x3f5a46, c2: 0xd9c070, c3: 0x1e3024 }); F('bench', 76.6, 16.6, { face: 'x', len: 2.0 }); pegs('x', 76.5, 16.7, 18.5, z + 1.0); F('waterBarrel', 79.3, 16.55); F('chest', 79.2, 17.3, { face: '-x', c: 0x5c3f2c }); F('candelabra', 76.9, 19.65, { iron: true, n: 3 });
      F('chandelier', 78.1, 14.9, { h: 2.5, drop: 0.5, r: 0.6 }); F('chandelier', 72.6, 14.7, { h: 2.5, drop: 0.5, r: 0.5, n: 6 });
      P('guard', 'Household knight', ['sit', 'sleep', 'play'], 77.6, 15.2); P('villager', 'Groom', ['sit', 'sleep', 'play'], 58, 15.4, { fem: false }); P('villager', 'Under-cook', ['sit', 'sleep', 'play'], 72, 15.4, { apron: true });
    } };
  Rooms.LG1 = { name: 'The Lodgings: Lords\' Chambers', blurb: 'Upstairs: the treasurer among his ledgers, the keeper of the seal with her maps, the librarian\'s cell, a guest chamber, and the chancellor\'s long room over the door with forty years of treaties.',
    wallX: [lgX(15.5, GL)], wallY: [lgY(55.35), lgY(64.65, { w: 14 }), lgY(67.15), lgY(75.45)],
    build(c) { const { z, F, P, fl, part } = kit(c);
      fl(52.9, 12, 57.5, 14.9, walnut); fl(57.5, 12, 62.1, 14.9, slate); fl(62.1, 12, 65.1, 14.9, pine); fl(65.1, 12, 68.9, 14.9, oak); fl(52.9, 14.9, 68.9, 16.1, pine); fl(68.9, 12, 76.5, 16.1, pine); fl(76.5, 12, 79.7, 20.1, walnut);
      for (const x of [57.5, 62.1, 65.1, 68.9]) part('y', x, 12, 14.9, { seed: 23 + (x | 0) % 4 });
      part('x', 14.9, 52.9, 68.9, { gaps: [[55.6, 56.9], [60.2, 61.5], [63.3, 64.5], [66.6, 67.9]], seed: 27 }); part('y', 76.5, 12, 16.1, { gaps: [[14.75, 15.95]], seed: 28 });
      // Ser Humphrey Gault, treasurer: ledgers, the strongbox, and a fire he counts the logs for
      F('fireplace', 52.9, 13.4, { face: 'x', w: 1.4, h: 2.9, seed: 3 }); F('bookcase', 53.6, 12.05, { w: 1.2, h: 2.0, seed: 4, c: 0x5c3f2c }); F('chest', 55.02, 12.12, { c: 0x3a3a44 }); F('chest', 53.05, 12.15, { s: 0.7, open: true });
      F('nobleBed', 55.95, 12.1, { c: 0x2a4a3a }); F('desk', 54.15, 13.25, { s: 0.95, c: 0x5c3f2c }); pile(54.2, 13.3, z + 0.48, 4, 41); pile(55.05, 13.32, z + 0.48, 2, 43); pile(53.75, 14.3, z, 5, 45); F('rug', 55.6, 13.95, { w: 1.6, d: 0.9, c: 0x2a4a3a, c2: 0xd9c070, c3: 0x16281e }); F('candelabra', 57.1, 14.5, { n: 3 });
      // Lady Sabine Crowe, keeper of the seal: maps on the wall and the table, and a cabinet nobody else has the key to
      F('nobleBed', 57.8, 12.1, { c: 0x2a2a3a, wood: 0x3a2c22 }); wallMap(59.2, 12.0, z + 1.15, 1.5, 1.05, 3); F('wardrobe', 60.9, 12.05, { w: 1.0, c: 0x2e2620 }); B.box(61.34, 12.55, z + 0.95, 0.12, 0.03, 0.16, { side: T.flat(0x8a8f9c), ty: T.flat(0xb0b6c2), noShadow: true });
      F('mapTable', 59.25, 13.2, { s: 0.9, seed: 2 }); F('globe', 61.65, 13.6, { s: 0.9 }); F('brazier', 58.05, 14.35, { s: 0.85 }); F('scrollRack', 59.3, 12.05, { w: 0.9, h: 0.95 }); F('rug', 57.9, 13.0, { w: 1.2, d: 1.1, pat: 'plain', c: 0x3a2a4a });
      // Brother Tam Oswin, librarian: a cell with more books than floor
      F('cot', 62.3, 12.1, { c: 0x7a5638 }); F('bookcase', 63.2, 12.05, { w: 1.0, h: 1.6, seed: 7 }); F('lectern', 64.5, 12.2, {}); F('desk', 63.45, 12.78, { chair: false, s: 0.85, c: 0x7a5a3c }); F('stool', 63.95, 13.55, {}); pile(62.4, 13.75, z, 5, 51); pile(62.7, 13.85, z, 3, 53); pile(64.6, 14.3, z, 6, 55); F('candelabra', 62.45, 14.45, { n: 3 });
      // guest chamber: two spare beds
      F('nobleBed', 65.4, 12.1, { c: 0x6a8a5a }); F('washstand', 66.9, 12.1); F('cot', 67.9, 12.1, { c: 0x9ab0d0 }); F('chest', 65.45, 13.95, { c: 0x6a4a34 }); F('rug', 66.2, 13.4, { w: 1.7, d: 1.2, pat: 'diamond', c: 0x4a6a8a, c2: CREAM, c3: 0x1a2040 }); F('sconce', 67.55, 12.0, { h: 2.0 });
      // passage and stair head
      F('runner', 54.0, 15.05, { face: 'x', len: 14.6, w: 0.9, c: 0x2c4078, c2: GOLD, c3: 0x1a2040 }); F('torch', 52.9, 14.6, { face: 'x', h: 1.8 }); F('chandelier', 60, 15.4, { h: 2.5, drop: 0.5, r: 0.4, n: 6 }); F('chandelier', 66.5, 15.4, { h: 2.5, drop: 0.5, r: 0.4, n: 6 });
      F('armour', 69.6, 12.5, {}); F('tapestry', 72.7, 12.0, { w: 3.2, h: 1.55, hh: 1.1, scene: 'hunt' }); F('bench', 71.2, 13.32, { len: 2.4, back: true }); F('plant', 74.4, 13.55, { kind: 'tree' }); F('rug', 71.6, 14.3, { w: 3.0, d: 1.4, pat: 'diamond', c: 0x6a3a34 }); F('chandelier', 73, 14.9, { h: 2.5, drop: 0.5, r: 0.5, n: 6, gold: true });
      // Lord Aldous Finch, chancellor: the long room over the door, with forty years of treaties in racks and chests
      F('fireplace', 78.1, 12.0, { w: 1.8, h: 2.9, seed: 2 }); F('scrollRack', 76.65, 12.05, { w: 0.5, h: 1.9 }); F('scrollRack', 79.12, 12.05, { w: 0.55, h: 1.9 });
      F('rug', 77.25, 12.95, { w: 1.7, d: 1.1, c: 0x5a2a3a }); F('chair', 77.65, 13.7, { face: '-y', cushion: 0x5a2a3a, c: 0x5c3f2c }); F('desk', 78.3, 14.6, { c: 0x5c3f2c }); pile(78.35, 14.65, z + 0.5, 3, 61); F('lectern', 79.15, 16.35, { face: '-x' });
      F('nobleBed', 76.7, 16.7, { face: 'x', c: 0x5a2a3a }); F('scrollRack', 76.66, 18.05, { face: 'x', w: 2.0, h: 1.12 }); F('chest', 78.0, 19.55, { c: 0x6a4a34, open: true, gold: false, face: '-y' }); F('roundTable', 78.75, 19.0, { r: 0.45 }); pile(78.55, 18.9, z + 0.5, 2, 63); pile(78.85, 19.05, z + 0.5, 3, 65);
      F('rug', 77.6, 17.9, { w: 1.9, d: 1.5, c: 0x2c4078, c2: GOLD, c3: 0x1a2040 }); F('candelabra', 79.3, 17.6); F('chandelier', 78.1, 15.6, { h: 2.5, drop: 0.5, r: 0.55, n: 8, gold: true });
      P('noble', 'Lord of the council', ['read', 'work', 'sit', 'sleep'], 78, 15.6, { fem: false }); P('noble', 'Lady of the council', ['read', 'work', 'sit', 'sleep'], 60.5, 14.2, { fem: true, top: 0x2a2a3a }); P('monk', 'Brother librarian', ['read', 'work', 'sleep'], 63.8, 14.3);
    } };
})();
