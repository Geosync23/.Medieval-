/* Town rooms and goods. Loaded after town_life.js (it uses TownLife.kit).
 *
 *  1. Rooms          four more houses of Underwall can be entered, each cut open on the footprint of the building
 *                    that stands in the street: the smithy (area "smithy"), the bakery ("bakehouse"), All Hallows
 *                    ("hallows") and the Packhorse ("packhorse"). The people townfolk.js has put indoors there are
 *                    really there and at something: the smith at the anvil, the striker on the bellows, loaves
 *                    going into the oven, the sexton sweeping, the carriers at their table.
 *  2. Goods          things on shop fronts and stalls that the king can tap: a price bubble with Buy at the thing
 *                    itself (GameUI.prompt when the game layer is there, a bubble of our own when it is not). The
 *                    keeper answers (Talk.line(keeper, { kind: 'purchase' }) when there is one).
 *  3. Street talk    two idle neighbours near the king exchange a few lines now and then; Talk.between is given
 *                    the place (market, well, church, smithy, quay, green, tavern).
 *
 * TownRooms.ROOMS, TownRooms.GOODS and TownRooms.state() are for the test scripts.
 */
const TownRooms = (() => {
  const TF = Townfolk, api = () => Castle.api, VB = Village.B, KT = TownLife.kit, box = KT.box, dot = KT.dot, line = KT.line, puff = KT.puff, face = KT.face, walk = KT.walk, sprite = KT.sprite, hooded = KT.hooded, once = KT.once, snd = KT.snd, h2 = KT.h2;
  const use = (...a) => Site.use(...a), F = Site.feat, pick = a => a[Math.floor(Math.random() * a.length)];
  const GUI = () => (typeof GameUI !== 'undefined' && GameUI && GameUI.prompt ? GameUI : null);
  const say = (m, text, secs) => { if (m && TF.bubble && text) TF.bubble(m, text, secs || 3); };
  const plaster = (seed, feats, c) => ({ mat: 'timber', seed, plaster: c || 0xe6d3a6, beam: 0x4d3528, feats: feats || [] });
  const stone = (seed, feats) => Kit.CS(seed, { feats: feats || [], tint: 0xb0aca4 });

  /* ---------------- 1. rooms ---------------- */
  // what people do at their posts: drawn over the bake, every frame, at the person
  const ACT = {
    smith(o, t, Z) { const m = o.m, R = cur, c = t % 9, A = R.anvil, Fi = R.fire;
      if (c < 2.6) { face(m, Fi[0], Fi[1]); const g = 0.6 + 0.4 * Math.sin(t * 9); line([m.x + 0.1, m.y - 0.15, Z + 0.9], [Fi[0], Fi[1], Z + 0.72], g > 0.7 ? 0xffd070 : 0xff8a30, 2, true); if (Math.random() < 0.3) puff(Fi[0], Fi[1], Z + 0.8, 1, 0xffb040, { up: 1.4, g: 0.4, life: 0.5, sp: 0.5, raw: true }); }
      else if (c < 7.2) { face(m, A[0], A[1]); const k = Math.floor((c - 2.6) / 0.55), heat = 1 - (c - 2.6) / 4.6; line([A[0] - 0.22, A[1], Z + 0.62], [A[0] + 0.24, A[1], Z + 0.62], heat > 0.6 ? 0xffc050 : heat > 0.3 ? 0xff7a28 : 0xb04a28, 2, true);
        const sw = ((c - 2.6) % 0.55) / 0.55, hz = Z + 0.72 + Math.abs(Math.cos(sw * Math.PI)) * 0.55; line([m.x + (A[0] - m.x) * 0.45, m.y + (A[1] - m.y) * 0.45, Z + 1.0], [A[0], A[1], hz], 0x5a4030, 1); dot(A[0], A[1], hz, 0x3a3a44, 3);
        if (once('rsmith', k)) { puff(A[0], A[1], Z + 0.66, 9, 0xffe090, { sp: 2.6, up: 1.6, life: 0.45, raw: true }); snd('hit', A[0], A[1], 0.4); } }
      else { const W = R.trough; face(m, W[0], W[1]); line([m.x, m.y, Z + 0.9], [W[0], W[1], Z + 0.42], 0x70707c, 2); if (once('rquench', Math.floor(t / 9))) { puff(W[0], W[1], Z + 0.5, 16, 0xe8e8f0, { sp: 0.7, up: 1.2, g: -0.3, life: 1.3, s: 2 }); snd('splash', W[0], W[1], 2); } } },
    bellows(o, t, Z) { const m = o.m, Fi = cur.fire, s = Math.sin(t * 2.6); face(m, Fi[0], Fi[1]); line([m.x - 0.1, m.y, Z + 0.95 + s * 0.16], [m.x - 0.55, m.y, Z + 0.8 - s * 0.1], 0x6a4a2a, 2); line([m.x - 0.55, m.y, Z + 0.8 - s * 0.1], [Fi[0] + 0.3, Fi[1], Z + 0.66], 0x8a6a44, 2); if (s > 0.93 && once('rbel', Math.floor(t * 2.6 / 6.283))) puff(Fi[0], Fi[1], Z + 0.75, 5, 0xffc050, { sp: 0.8, up: 1.6, g: 0.5, life: 0.6, raw: true }); },
    grind(o, t, Z) { const m = o.m, G = cur.stone; face(m, G[0], G[1]); line([m.x, m.y - 0.1, Z + 0.92], [G[0], G[1], Z + 0.62], 0xd0d4dc, 2); if (Math.random() < 0.6) puff(G[0], G[1], Z + 0.62, 1, 0xffe090, { sp: 1.6, up: 0.7, life: 0.3, raw: true }); snd('scrape', G[0], G[1], 1.6); },
    knead(o, t, Z) { const m = o.m, s = Math.sin(t * 5), fy = m.p.fy >= 0 ? 1 : -1; for (const k of [-1, 1]) dot(m.x + k * 0.13, m.y + fy * (0.42 + k * s * 0.07), Z + 0.55 + Math.abs(s) * 0.05, 0xe6b88a, 3); box(m.x - 0.16, m.y + fy * 0.5 - 0.1, Z + 0.5, 0.32, 0.2, 0.06 + Math.abs(s) * 0.02, 0xead8b0); if (once('rflour', Math.floor(t / 3.2))) puff(m.x, m.y + fy * 0.45, Z + 0.6, 5, 0xf8f4ea, { sp: 0.6, up: 0.5, g: 1, life: 0.6 }); },
    oven(o, t, Z) { const m = o.m, O = cur.oven, c = t % 7, k = c < 3 ? c / 3 : c < 4 ? 1 : c < 6.5 ? 1 - (c - 4) / 2.5 : 0, ex = m.x + (O[0] - m.x) * (0.3 + 0.7 * k), ey = m.y + (O[1] - m.y) * (0.3 + 0.7 * k); face(m, O[0], O[1]); line([m.x, m.y, Z + 0.9], [ex, ey, Z + 0.72], 0xa8824a, 2); box(ex - 0.1, ey - 0.1, Z + 0.72, 0.2, 0.2, 0.03, 0xb89868); if (c >= 4 || c < 0.4) box(ex - 0.07, ey - 0.07, Z + 0.75, 0.14, 0.14, 0.08, c >= 4 ? 0xb9813f : 0xead8b0); if (c > 3 && c < 4 && Math.random() < 0.4) puff(O[0], O[1], Z + 0.9, 1, 0xffb040, { up: 0.8, g: 0.3, life: 0.4, sp: 0.4, raw: true }); },
    sweep(o, t, Z) { const m = o.m, s = Math.sin(t * 2.4), fx = m.p.fx || 0, fy = m.p.fy || 1; line([m.x + fx * 0.1, m.y + fy * 0.1, Z + 1.0], [m.x + fx * 0.55 - fy * s * 0.3, m.y + fy * 0.55 + fx * s * 0.3, Z + 0.03], 0x8a6a44, 1); box(m.x + fx * 0.55 - fy * s * 0.3 - 0.07, m.y + fy * 0.55 + fx * s * 0.3 - 0.07, Z, 0.14, 0.14, 0.1, 0xc8b070); if (Math.abs(s) > 0.95 && Math.random() < 0.3) puff(m.x + fx * 0.6, m.y + fy * 0.6, Z + 0.05, 1, 0xa8a08c, { sp: 0.3, up: 0.3, life: 0.5 }); },
    stir(o, t, Z) { const m = o.m, P = cur.pot; face(m, P[0], P[1]); box(P[0] - 0.18, P[1] - 0.18, Z + 0.34, 0.36, 0.36, 0.26, 0x2c2c34); line([m.x, m.y, Z + 0.95], [P[0] + Math.cos(t * 3) * 0.1, P[1] + Math.sin(t * 3) * 0.1, Z + 0.6], 0xa8824a, 1); if (Math.random() < 0.15) puff(P[0], P[1], Z + 0.62, 1, 0xe8e8f0, { sp: 0.2, up: 0.7, g: -0.2, life: 0.9 }); },
    lute(o, t, Z) { const m = o.m; line([m.x - 0.16, m.y + 0.06, Z + 0.8], [m.x + 0.2, m.y + 0.06, Z + 1.0], 0xa8703a, 2); dot(m.x - 0.16, m.y + 0.06, Z + 0.78, 0xc89a58, 4); if (once('rlute', Math.floor(t / 0.9))) puff(m.x + 0.1, m.y, Z + 1.5, 1, [0xffe090, 0xf4ecd8, 0xc8e0ff][Math.floor(t) % 3], { sp: 0.5, up: 0.7, g: -0.1, life: 1.1, s: 2, raw: true }); },
    read(o, t, Z) { const m = o.m; if (once('rpage', Math.floor(t / 5))) puff(m.x + (m.p.fx || 0) * 0.4, m.y + (m.p.fy || 1) * 0.4, Z + 1.05, 1, 0xf4ecd8, { sp: 0.2, up: 0.3, life: 0.4 }); },
    pray() { }, serve() { },
  };
  const flame = (x, y, z, t, k) => { dot(x, y, z + (Math.floor(t * 9 + k * 3) % 3) * 0.012, (Math.floor(t * 7 + k) & 1) ? 0xffe090 : 0xffb040, 2, true); };

  /* Each room: key = the building in Village.B whose footprint it is; takes = the jobs of that household that are
   * shown at work here during open hours even when townfolk.js has them just outside the door. */
  const ROOMS = [
    { id: 'smithy', key: 'smithy', parent: 'smithrow', name: 'Underwall · the smithy', short: 'The smithy', door: 'The smithy', place: 'smithy', hours: [6, 19.5], takes: /blacksmith|striker|armourer/, H: 2.8,
      blurb: "The forge on Smith's Row. The fire has not been out since the old king's time, and the smith mentions it.",
      fire: [138.35, 8.0], anvil: [138.75, 9.82], trough: [136.75, 10.5], stone: [140.65, 7.65],
      posts: [{ job: /blacksmith/, at: [137.95, 9.85], f: [1, 0], act: 'smith' }, { job: /striker/, at: [139.75, 8.05], f: [-1, 0], act: 'bellows' }, { job: /armourer/, at: [140.65, 8.3], f: [0, -1], act: 'grind' }, { at: [140.4, 10.6], f: [0.4, 1] }],
      cast: [{ post: 0, role: 'villager', name: 'The smith', o: { top: 0x5a4636, apron: 1 } }],
      furnish(Z, X0, Y0) { Kit.wallX(X0, Y0, Y0 + 5.2, Z, this.H, plaster(131, [F.win(0.7)], 0xd8c8a4), {}); Kit.wallY(Y0, X0, X0 + 7, Z, this.H, stone(133), {});
        use('forge', 137.6, 7.25, Z, { h: 2.6 }); use('anvil', 138.4, 9.6, Z); use('trough', 136.45, 9.9, Z, { len: 1.3, face: 'x' }); use('grindstone', 140.2, 7.4, Z); use('weaponRack', 141.6, 7.25, Z, { kind: 'swords', w: 1.3, seed: 3 });
        use('stack', 136.4, 11.25, Z, { kind: 'mixed' }); use('armourStand', 142.6, 9.4, Z); use('stool', 139.9, 11.6, Z, { look: [0.3, -1] }); use('stool', 141.0, 11.2, Z, { look: [-0.6, -0.8] }); use('waterBarrel', 142.75, 8.3, Z);
        E.addLight(138.4, 8.7, Z + 0.9, 6.5, [1, 0.55, 0.24], 1.5); E.addLight(141.6, 10.6, Z + 1.9, 4, [1, 0.8, 0.55], 0.5); },
      amb(t, Z) { box(137.85, 7.5, Z + 0.56, 0.7, 0.6, 0.04 + (Math.floor(t * 8) & 1) * 0.02, Math.floor(t * 6) & 1 ? 0xff9a30 : 0xffc050, true); if (Math.random() < 0.12) puff(138.2, 7.8, Z + 0.7, 1, 0xffb040, { up: 1.6, g: 0.2, life: 0.7, sp: 0.4, raw: true }); },
      shop: { id: 'smithy', xyz: [141.2, 10.2], name: 'The smith' }, greet: ['Sire. Mind the sparks; they do not know you.', 'Majesty. Stand clear of the anvil, if you please.', '...Mind the door.'],
      chat: [['Blow, lad. It wants to be straw-colour.', 'It is straw-colour.', 'It is the colour of straw you have not seen.'], ['Forty spearheads, the castle says.', 'The castle says a number. We say a month.'], ['That edge would not cut a cheese.', 'It is for a cheese. The cellarer sent it.']] },
    { id: 'bakehouse', key: 'bakery', parent: 'market', name: 'Underwall · the bakery', short: 'The bakery', door: 'The bakery', place: 'market', hours: [4.2, 19], takes: /baker|bakerboy|breadseller/, H: 2.7,
      blurb: 'The bakery on the Market Square. It has been warm in here since four in the morning, and smells like the best reason to get up.',
      oven: [114.3, 10.2],
      posts: [{ job: /^baker$/, at: [115.2, 11.55], f: [0, 1], act: 'knead' }, { job: /bakerboy/, at: [113.75, 11.0], f: [0.3, -1], act: 'oven' }, { job: /breadseller|goodwife/, at: [116.2, 13.55], f: [0.3, 1], act: 'serve' }, { at: [116.9, 10.6], f: [-0.5, 1] }],
      cast: [{ post: 0, role: 'villager', name: 'The baker', o: { top: 0xe8e0d0, apron: 1 }, hours: [4.2, 19] }],
      furnish(Z, X0, Y0) { Kit.wallX(X0, Y0, Y0 + 5.6, Z, this.H, plaster(41, [F.win(0.62)]), {}); Kit.wallY(Y0, X0, X0 + 5.6, Z, this.H, plaster(43, [F.win(0.82)]), {});
        use('hearth', 113.15, 9.45, Z, { w: 2.3, spit: false }); use('shelves', 116.9, 9.45, Z, { w: 1.2, seed: 5 }); use('breadTable', 114.6, 11.9, Z); use('breadTable', 115.6, 13.9, Z);
        use('stack', 112.95, 11.9, Z, { kind: 'sacks', face: 'x' }); use('waterBarrel', 113.25, 14.45, Z); use('stool', 113.4, 13.6, Z, { look: [1, 0.2] }); use('dishShelf', 117.95, 10.4, Z, { w: 1.1, face: '-x' });
        E.addLight(114.3, 10.6, Z + 0.8, 5.5, [1, 0.6, 0.3], 1.3); E.addLight(116.4, 13.2, Z + 1.9, 4, [1, 0.85, 0.6], 0.5); },
      amb(t, Z) { for (let i = 0; i < 4; i++) box(115.72 + i * 0.26, 14.05, Z + 0.5, 0.2, 0.32, 0.1, i & 1 ? 0xb9813f : 0xc8924a); if (Math.random() < 0.06) puff(114.3, 10.3, Z + 1.0, 1, 0xffb040, { up: 0.9, g: 0.2, life: 0.6, sp: 0.3, raw: true }); },
      shop: { id: 'bakery', xyz: [116.9, 14.6], name: 'The bakery counter' }, greet: ['Your Majesty! Still warm, sire, the whole batch.', 'Sire. You will excuse the flour.', 'Mind the peel.'],
      chat: [['How many for the castle?', 'Six dozen. They count them. Twice.'], ['Is it risen?', 'It has risen. Whether it has finished is its own affair.'], ['Wheat is up a penny.', 'Then the loaf is down an ounce. Say nothing. They weigh it at the cross.']] },
    { id: 'hallows', key: 'church', parent: 'church', name: "Underwall · All Hallows'", short: "All Hallows'", door: "All Hallows' church", place: 'church', hours: [0, 24], takes: /sexton|clerk/, H: 4.4,
      blurb: "The parish church of Underwall: a long cold nave, St Osric in his niche, and the front pew that nobody else has sat in for three reigns.",
      posts: [{ job: /rector/, at: [180.65, -28.95], f: [0, 1], act: 'read' }, { job: /gravedigger|sexton|clerk/, at: [179.9, -17.4], f: [-0.7, 0.7], act: 'sweep' }],
      cast: [{ post: 1, role: 'villager', name: 'The sexton', o: { top: 0x4a4438, hat: 1 }, hours: [6, 20] }, { seat: 5, role: 'villager', name: 'A widow at her prayers', o: { top: 0x2a2830, fem: true, hat: 3 }, hours: [7, 18.5] }],
      furnish(Z, X0, Y0) { const X1 = X0 + 7.6; Kit.wallX(X0, Y0, Y0 + 15, Z, this.H, stone(401, [F.tall(0.14), F.tall(0.38), F.tall(0.62), F.tall(0.86)]), { light: true }); Kit.wallY(Y0, X0, X1, Z, this.H, stone(403, [F.tall(0.5)]), {});
        Kit.floor(X0, Y0, X1, Y0 + 15, Kit.tiles(14, 0xb0a898, 0x8a8478), Z + 0.002, { noShadow: true }); Kit.rug(178.3, -28.6, 179.3, -15.5, Z, 0x7a2030, 0xc9a04a, 0x3a1820); Kit.rug(176.9, -29.3, 180.7, -28.5, Z, 0x3a5a8a, 0xc9a04a, 0x2a3a5a);
        use('altar', 178.05, -29.85, Z); use('candelabra', 177.45, -29.2, Z); use('candelabra', 180.15, -29.2, Z); use('statue', 175.75, -29.3, Z, { kind: 'king', ph: 0.7 }); use('candelabra', 176.55, -28.9, Z, { iron: true, n: 7, h: 0.95 }); use('lectern', 180.4, -28.6, Z);
        for (let i = 0; i < 6; i++) { const y = -26.6 + i * 1.5; use('pew', 175.55, y, Z, { len: 2.3, face: '-y', c: i ? 0x6a4a34 : 0x7a2a2a }); use('pew', 179.75, y, Z, { len: 2.3, face: '-y' }); }
        use('banner', X0, -26.3, Z, { face: 'x', c: 0x2e4a8a, c2: 0xd9a83a, dev: 'crown', len: 1.5, h: 3.1 }); use('font', 176.3, -16.4, Z); use('chest', 180.9, -16.3, Z, { c: 0x5a3a22 }); use('sconce', X0, -20.5, Z, { face: 'x', h: 1.9 }); use('sconce', X0, -23.5, Z, { face: 'x', h: 1.9 });
        E.addLight(178.8, -28.6, Z + 1.3, 7, [1, 0.8, 0.5], 1.2); E.addLight(176.5, -28.7, Z + 1.0, 3.5, [1, 0.7, 0.4], 0.8); E.addLight(178.8, -21, Z + 3.4, 8, [0.8, 0.85, 1], 0.35); },
      amb(t, Z) { for (let i = 0; i < Math.min(9, 2 + candles); i++) flame(176.3 + (i % 3) * 0.18, -28.75 + ((i / 3) | 0) * 0.14, Z + 1.0 + (i % 2) * 0.06, t, i); box(181.0, -16.15, Z + 0.3, 0.3, 0.12, 0.02, 0x2a2420); },
      shop: { id: 'church', xyz: [180.4, -17.1], name: 'The poor box' }, greet: ['Sire. Your pew has been dusted weekly, in hope.', 'Majesty. God sees you. So, now, does the parish.', '...'],
      chat: [['He has trimmed the wicks again.', 'He trims them when he is anxious. We have very short candles.'], ['Is that the king\'s pew?', 'It is. Do not sit in it. Nobody knows what happens.'], ['The roof wants lead.', 'The roof has wanted lead since my baptism. It was raining then too.']] },
    { id: 'packhorse', key: 'packhorse', parent: 'highst', name: 'Underwall · the Packhorse', short: 'The Packhorse', door: 'The Packhorse', place: 'tavern', hours: [8, 22.7], takes: /landlord|cook|ostler|player/, H: 2.9, mugs: true,
      blurb: "The carriers' inn by the East Gate: beds for travellers, Gascon wine for those who say they can tell, and news from every road that still has a bridge.",
      pot: [200.9, 11.75],
      posts: [{ job: /landlord/, at: [196.95, 13.7], f: [1, 0.2], act: 'serve' }, { job: /cook/, at: [200.3, 12.35], f: [0.6, -0.8], act: 'stir' }, { job: /player|minstrel/, at: [202.5, 13.0], f: [-0.5, 1], act: 'lute' }, { at: [198.9, 12.3], f: [0.4, 1] }],
      cast: [{ post: 0, role: 'villager', name: 'The landlord', o: { top: 0x6a4a34, apron: 1 } }],
      furnish(Z, X0, Y0) { Kit.wallX(X0, Y0, Y0 + 7, Z, this.H, plaster(291, [F.win(0.75)], 0xe2d6b8), {}); Kit.wallY(Y0, X0, X0 + 7, Z, this.H, plaster(293, [F.win(0.12)], 0xe2d6b8), {});
        use('fireplace', 200.9, Y0, Z, { w: 1.9 }); use('cask', 196.55, 11.1, Z); use('wineRack', 197.75, 11.05, Z, { w: 1.1 }); use('barCounter', 197.35, 12.4, Z, { len: 2.7, face: 'x', stools: false });
        use('feastTable', 199.6, 13.0, Z, { len: 2.4, food: true }); use('roundTable', 198.2, 16.9, Z, { r: 0.42, stools: true }); use('roundTable', 202.3, 16.7, Z, { r: 0.42, stools: true }); use('chest', 202.6, 11.9, Z, { face: '-x' }); use('stagHead', 198.9, Y0, Z, { h: 1.9 });
        use('chandelier', 200.0, 14.6, Z, { h: 2.5, r: 0.5 }); E.addLight(200.9, 11.9, Z + 0.8, 6.5, [1, 0.6, 0.3], 1.3); E.addLight(197.2, 13.4, Z + 1.6, 3.5, [1, 0.72, 0.4], 0.7); },
      amb(t, Z) { if (Math.random() < 0.1) puff(200.9, 11.45, Z + 0.5, 1, 0xffb040, { up: 1.2, g: 0.2, life: 0.6, sp: 0.5, raw: true }); },
      shop: { id: 'packhorse', xyz: [198.15, 13.8], name: 'The Packhorse counter' }, greet: ['The king! Clear the good table. Clear it, I said.', 'Sire. What is your pleasure?', 'Evening.'],
      chat: [['The north road?', 'Open as far as the ford. After the ford it is a matter of opinion.'], ['Gascon, he calls it.', 'It has been to Gascony. In the sense that the cask has.'], ['Two days from Marrow Cross with a lame mule.', 'And how is the mule?', 'Smug.']] },
  ];
  const byId = {}; for (const R of ROOMS) byId[R.id] = R;
  let cur = null, occ = [], rclock = 0, first = true, rq = [], rchat = 5, greetT = -1, ksit = null, candles = 0;
  const seatsOf = R => (Castle.areas[R.id] && Castle.areas[R.id].seats) || [];
  function put(o) { const m = o.m; m.path = null; if (o.seat) { const s = o.seat; m.x = s.x; m.y = s.y; m.z = s.sit; m.p.sit = true; m.p.fx = s.fx; m.p.fy = s.fy; } else { m.x = o.post.at[0]; m.y = o.post.at[1]; m.z = cur.Z; m.p.sit = false; m.p.fx = o.post.f[0]; m.p.fy = o.post.f[1]; } m.p.moving = false; o.st = 'at'; }
  function rsync() {
    const R = cur, st = api().staff(), h = TF.hour(), open = h >= R.hours[0] && h < R.hours[1], S = seatsOf(R);
    const want = TF.list.filter(c => c.at.in && c.at.place === R.key ? (c.home !== R.key || open) : open && R.takes && c.home === R.key && R.takes.test(c.job) && !c.at.in && c.at.area === R.parent && TF.atWork(c));
    occ = occ.filter(o => st.indexOf(o.m) >= 0); const have = new Set(occ.map(o => o.c));
    const free = c => { const up = new Set(occ.map(o => o.post)), us = new Set(occ.map(o => o.seat)); if (ksit) us.add(ksit); let post = c ? R.posts.find(q => !up.has(q) && q.job && q.job.test(c.job)) : null, seat = null; if (!post) { const fs = S.filter(s => !us.has(s) && s !== R.kpew); seat = fs.length ? fs[Math.floor(h2(c ? c.idx : 1, 7) * fs.length)] : null; if (!seat) post = R.posts.find(q => !up.has(q) && !q.job); } return post || seat ? { post, seat } : null; };
    for (const c of want) { if (have.has(c) || occ.length >= 14) continue; const f = free(c); if (!f) break; const t = f.post ? f.post.at : [f.seat.x, f.seat.y];
      const o = { c, post: f.post, seat: f.seat, st: 'walk', m: sprite(c, first ? t[0] : R.in[0], first ? t[1] : R.in[1], R.Z) }; if (first || !walk(o.m, t[0], t[1], R.Z)) put(o); occ.push(o); }
    for (const o of occ) if (o.c && o.st === 'leave' && !o.gone && want.indexOf(o.c) >= 0) { const t = o.post ? o.post.at : [o.seat.x, o.seat.y]; o.st = 'walk'; if (!walk(o.m, t[0], t[1], R.Z)) put(o); }      // changed his mind at the door
    for (const o of occ) if (o.c && want.indexOf(o.c) < 0 && o.st !== 'leave') { o.st = 'leave'; if (!walk(o.m, R.in[0], R.in[1], R.Z)) o.gone = true; }
    if (first) for (const q of R.cast || []) { if (q.hours ? h < q.hours[0] || h >= q.hours[1] : !open) continue; const post = q.post !== undefined ? R.posts[q.post] : null, seat = q.seat !== undefined ? S[q.seat % Math.max(1, S.length)] : null; if (post ? occ.some(o => o.post === post) : !seat || occ.some(o => o.seat === seat)) continue;
      const at = post ? post.at : [seat.x, seat.y], m = api().mkStaff(Object.assign({ role: q.role, name: q.name, at: [at[0], at[1], R.Z] }, q.o || {}), 700 + occ.length); m.ctl = true; m.inn = true; m.doing = ''; st.push(m); const o = { c: null, m, post, seat }; put(o); occ.push(o); }
    first = false;
  }
  function between(R, a, b) {
    try { if (a.c && b.c && typeof Talk !== 'undefined' && Talk && Talk.between) { const r = Talk.between(a.c, b.c, Object.assign({ place: R.place, hooded: hooded(), kingPresent: !hooded() }, TF.talkCtx ? TF.talkCtx(a.c) : {})); if (Array.isArray(r) && r.length) return r.map(l => typeof l === 'string' ? l : l && (l.text || l.line || l[1])).filter(Boolean); } } catch (e) { }
    return pick(R.chat);
  }
  function kingSit(s) { if (!s) return false; const K = api().K(); K.path = null; K.hold = null; K.x = s.x; K.y = s.y; K.z = s.sit; K.p.sit = true; K.p.fx = s.fx; K.p.fy = s.fy; K.p.moving = false; ksit = s; return true; }
  function kingStand() { if (!ksit || !cur) { ksit = null; return; } const K = api().K(), n = api().nearest(ksit.x, ksit.y, cur.Z, 1.8); ksit = null; K.p.sit = false; if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } }
  addEventListener('pointerdown', e => { if (ksit && e.target && e.target.tagName === 'CANVAS') kingStand(); }, true);
  function roomUpdate(dt) {
    const R = cur, K = api().K(); rclock -= dt; if (rclock <= 0) { rclock = 1; rsync(); }
    for (let i = occ.length - 1; i >= 0; i--) { const o = occ[i]; if (o.st === 'walk' && !o.m.path) put(o); else if (o.st === 'leave' && (!o.m.path || o.gone)) { const st = api().staff(), k = st.indexOf(o.m); if (k >= 0) st.splice(k, 1); occ.splice(i, 1); } }
    if (greetT >= 0) { greetT -= dt; if (greetT < 0 && !hooded() && occ.length) { const o = occ.find(q => q.post === R.posts[0]) || occ[0], t = o.c ? TF.tier(o.c) : 2; if (!o.post || !o.post.act || o.post.act === 'serve') face(o.m, K.x, K.y); say(o.m, R.greet[t >= 3 ? 0 : t === 2 ? 1 : 2], 3.4); rchat = 5; } }
    rchat -= dt; const at = occ.filter(o => o.st === 'at');
    if (rq.length) { if (rchat <= 0) { const q = rq.shift(); if (api().staff().indexOf(q.m) >= 0) say(q.m, q.text, 2.9); rchat = 2.8; } }
    else if (rchat <= 0) { rchat = 7 + Math.random() * 7; if (at.length >= 2) { const a = pick(at), b = at.filter(q => q !== a).sort((p, q) => Math.hypot(p.m.x - a.m.x, p.m.y - a.m.y) - Math.hypot(q.m.x - a.m.x, q.m.y - a.m.y))[0]; rq = between(R, a, b).map((l, i) => ({ m: i & 1 ? b.m : a.m, text: l })); rchat = 0.2; } }
    if (ksit && !K.p.sit) ksit = null;
  }
  function roomDraw(t) {
    const R = cur, Z = R.Z; if (R.amb) R.amb(t, Z);
    for (const o of occ) { if (o.st !== 'at') continue; if (o.post && o.post.act && ACT[o.post.act]) ACT[o.post.act](o, t, Z); else if (o.seat && R.mugs) { const s = o.seat; box(s.x + s.fx * 0.5 - 0.04, s.y + s.fy * 0.5 - 0.04, Z + 0.74, 0.09, 0.09, 0.11, 0xb8a078); } }
    if (ksit && R.mugs) box(ksit.x + ksit.fx * 0.5 - 0.04, ksit.y + ksit.fy * 0.5 - 0.04, Z + 0.74, 0.09, 0.09, 0.11, 0xc8b088);
  }
  function defineRooms() {
    for (const R of ROOMS) { const b = VB[R.key], P = Castle.areas[R.parent]; if (!b || !P || Castle.areas[R.id]) continue;
      const X0 = b.x, Y0 = b.y, X1 = b.x + b.w, Y1 = b.y + b.d, dx = b.door[0], Z = Village.height(R.parent, b.door[0], b.door[1]); R.Z = Z; R.in = [dx, Y1 - 0.7]; R.rect = [X0, Y0, X1, Y1];
      Castle.add(R.id, { name: R.name, short: R.short, blurb: R.blurb, bounds: [X0 - 2.5, Y0 - 2.5, X1 + 2.5, Y1 + 3.5, Z + R.H + 0.6], spawn: [dx, Y1 - 0.7, Z], z0: Z, village: true, interior: true, noFringe: true, room: true,
        build(a) {
          Kit.floor(X0, Y0, X1, Y1, Kit.planks(R.id === 'smithy' ? 0x6a5a48 : 0x7a5a3c), Z); Kit.floor(dx - 0.7, Y1, dx + 0.7, Y1 + 1.5, Kit.flags(), Z);
          Kit.stub(X0, Y0, X1, Y1, Z, { gapsY: [[dx - 0.6, dx + 0.6]] }); B.pois.length = 0; R.furnish(Z, X0, Y0);
          a.seats = B.pois.filter(q => q.sit !== undefined).map(q => ({ x: q.x, y: q.y, sit: q.sit, fx: q.fx || 0, fy: q.fy || 1 })); B.pois.length = 0;
          if (R.id === 'hallows') { a.seats.sort((p, q) => Math.hypot(p.x - 176.1, p.y + 26.4) - Math.hypot(q.x - 176.1, q.y + 26.4)); R.kpew = a.seats[0]; }
          Kit.portal(dx, Y1 + 1.2, Z, { to: R.parent, at: R.id, name: 'door', label: P.short || P.name, r: 0.55, ex: dx, ey: Y1 - 0.7 });
        } });
      const ob = P.build; P.build = function (a) { ob(a); Kit.portal(dx, Y1 + 0.8, Z, { to: R.id, at: 'door', name: R.id, label: R.door, r: 0.5, ex: dx, ey: Y1 + 1.9 }); };
      // the counter moves indoors with the door
      if (typeof TownShops !== 'undefined' && R.shop) { const p = TownShops.PLACES.find(q => q.id === R.shop.id); if (p) { p.a = R.id; p.xyz = [R.shop.xyz[0], R.shop.xyz[1], Z]; p.street = p.name; p.name = R.shop.name; p._p = null; } } }
    if (typeof TownShops !== 'undefined') TownShops.on((pl, it) => { const a = api().cur(), R = a && byId[a.id]; if (!R || !R.shop || R.shop.id !== pl.id) return;
      if (R.id === 'hallows') { if (/candle/i.test(it.t)) { candles++; const o = occ.find(q => !q.c); if (o) setTimeout(() => say(o.m, hooded() ? 'St Osric is obliged to you.' : 'St Osric is obliged, sire. He says so seldom.', 3), 600); } if (/pew/i.test(it.t)) kingSit(R.kpew); }
      if (R.id === 'packhorse') { if (it.once === 'round') { const s = occ.filter(q => q.st === 'at' && q.seat); if (s[0]) say(s[0].m, hooded() ? 'A health to the stranger!' : 'The king! And the roads he mends!', 3); } else { const us = new Set(occ.map(o => o.seat)), fs = seatsOf(R).filter(s => !us.has(s)); fs.sort((p, q) => Math.hypot(p.x - 200.9, p.y - 12.6) - Math.hypot(q.x - 200.9, q.y - 12.6)); kingSit(fs[0]); } } });
  }

  /* ---------------- 2. goods ---------------- */
  // goods are drawn half as big again as life, about the point they stand on: they have to be seen from across a street
  let GO = [0, 0, 0]; const GS = 1.55, gp = (x, y, z) => [GO[0] + (x - GO[0]) * GS, GO[1] + (y - GO[1]) * GS, GO[2] + (z - GO[2]) * GS];
  const sb = (x, y, z, w, d, h, c, raw) => { const p = gp(x, y, z); box(p[0], p[1], p[2], w * GS, d * GS, h * GS, c, raw); }, sd = (x, y, z, c, n, raw) => { const p = gp(x, y, z); dot(p[0], p[1], p[2], c, (n || 1) + 1, raw); }, sl = (a, b, c, w, raw) => line(gp(a[0], a[1], a[2]), gp(b[0], b[1], b[2]), c, (w || 1) + 1, raw);
  const SH = {
    loaf: (x, y, z) => { sb(x - 0.12, y - 0.07, z, 0.24, 0.14, 0.09, 0xb9813f); sd(x - 0.03, y, z + 0.1, 0xd8a860, 2); },
    ginger: (x, y, z) => { sb(x - 0.08, y - 0.08, z, 0.16, 0.16, 0.05, 0xd9a83a); sd(x, y, z + 0.06, 0xfff0a0, 2, true); },
    pie: (x, y, z) => { sb(x - 0.1, y - 0.1, z, 0.2, 0.2, 0.07, 0xc89a58); sb(x - 0.06, y - 0.06, z + 0.07, 0.12, 0.12, 0.03, 0xa87838); },
    knight: (x, y, z) => { sb(x - 0.04, y - 0.04, z, 0.08, 0.08, 0.2, 0xb0b4bc); sd(x, y, z + 0.24, 0xe6b88a, 2); sd(x, y, z + 0.29, 0xc83a2e, 2); sl([x + 0.07, y, z + 0.04], [x + 0.07, y, z + 0.34], 0x7a5a34, 1); },
    doll: (x, y, z) => { sb(x - 0.05, y - 0.04, z, 0.1, 0.08, 0.15, 0xb04a6a); sd(x, y, z + 0.19, 0xe8d0a0, 3); },
    knife: (x, y, z) => { sl([x - 0.16, y, z + 0.02], [x + 0.08, y, z + 0.02], 0xd8dce4, 2); sl([x + 0.08, y, z + 0.02], [x + 0.18, y, z + 0.02], 0xe8e0d0, 2); },
    sword: (x, y, z) => { sl([x - 0.2, y, z + 0.02], [x + 0.16, y, z + 0.02], 0xb8905a, 2); sl([x + 0.08, y - 0.07, z + 0.02], [x + 0.08, y + 0.07, z + 0.02], 0x8a6a3a, 2); },
    rattle: (x, y, z) => { sl([x - 0.1, y, z + 0.02], [x + 0.02, y, z + 0.05], 0xa8824a, 2); sd(x + 0.05, y, z + 0.08, 0xc83a2e, 4); },
    felt: (x, y, z) => { sb(x - 0.05, y - 0.05, z, 0.1, 0.1, 0.12, 0x9a7a52); sb(x - 0.13, y - 0.13, z + 0.12, 0.26, 0.26, 0.03, 0x2f5a3a); sb(x - 0.07, y - 0.07, z + 0.15, 0.14, 0.14, 0.1, 0x3a6a46); sd(x + 0.07, y, z + 0.3, 0xc83a2e, 2); },
    straw: (x, y, z) => { sb(x - 0.15, y - 0.15, z, 0.3, 0.3, 0.03, 0xd8c070); sb(x - 0.07, y - 0.07, z + 0.03, 0.14, 0.14, 0.09, 0xe4cc80); },
    cap: (x, y, z) => { sb(x - 0.08, y - 0.08, z, 0.16, 0.16, 0.09, 0x8a4038); },
    boots: (x, y, z) => { for (const k of [-0.07, 0.05]) { sb(x + k - 0.04, y - 0.05, z, 0.08, 0.1, 0.24, 0x4a3020); sb(x + k - 0.04, y + 0.05, z, 0.08, 0.07, 0.07, 0x3a2418); } },
    shoes: (x, y, z) => { for (const k of [-0.07, 0.05]) sb(x + k - 0.04, y - 0.07, z, 0.08, 0.16, 0.06, 0x6a4a2e); },
    hood: (x, y, z) => { sb(x - 0.09, y - 0.09, z, 0.18, 0.18, 0.17, 0x6a5a48); sd(x, y + 0.09, z + 0.08, 0x2a2420, 3); },
    bolt: (x, y, z) => { sb(x - 0.17, y - 0.07, z, 0.34, 0.14, 0.13, 0x2e5aa8); sb(x + 0.17, y - 0.05, z + 0.02, 0.02, 0.1, 0.09, 0xd8ccb0); },
    tunic: (x, y, z) => { sb(x - 0.13, y - 0.09, z, 0.26, 0.18, 0.05, 0xa85a3a); },
    bottle: (x, y, z) => { sb(x - 0.04, y - 0.04, z, 0.08, 0.08, 0.14, 0x3a7a4a); sd(x, y, z + 0.17, 0xd8c8a0, 2); },
    soap: (x, y, z) => { sb(x - 0.06, y - 0.05, z, 0.12, 0.1, 0.06, 0xe8e0c8); },
    silver: (x, y, z) => { sb(x - 0.11, y - 0.035, z, 0.22, 0.07, 0.05, 0xd8dce4); sd(x, y, z + 0.06, 0xffffff, 2, true); },
    sausage: (x, y, z) => { sb(x - 0.14, y - 0.1, z, 0.28, 0.2, 0.04, 0x2c2c34); sl([x - 0.09, y - 0.03, z + 0.05], [x + 0.09, y - 0.03, z + 0.05], 0x8a3a2a, 2); sl([x - 0.09, y + 0.04, z + 0.05], [x + 0.09, y + 0.04, z + 0.05], 0x9a4a30, 2); },
    tablet: (x, y, z) => { sb(x - 0.09, y - 0.07, z, 0.18, 0.14, 0.03, 0x6a4a2a); sb(x - 0.06, y - 0.045, z + 0.03, 0.12, 0.09, 0.01, 0xd8c060); },
    muff: (x, y, z) => { sb(x - 0.09, y - 0.07, z, 0.18, 0.14, 0.12, 0xb89a78); sd(x + 0.09, y, z + 0.06, 0x5a4636, 3); },
    gloves: (x, y, z) => { sb(x - 0.11, y - 0.05, z, 0.1, 0.12, 0.03, 0x8a6a48); sb(x + 0.02, y - 0.05, z, 0.1, 0.12, 0.03, 0x8a6a48); },
    book: (x, y, z) => { sb(x - 0.1, y - 0.08, z, 0.2, 0.16, 0.06, 0x7a2030); sl([x + 0.1, y - 0.07, z + 0.03], [x + 0.1, y + 0.07, z + 0.03], 0xf0e8d0, 1); sd(x, y, z + 0.07, 0xd9a83a, 2); },
    eel: (x, y, z) => { sl([x, y, z + 0.3], [x, y, z], 0x4a4a40, 2); sl([x + 0.08, y, z + 0.3], [x + 0.08, y, z + 0.04], 0x5a5648, 2); },
    ribbon: (x, y, z) => { sl([x - 0.1, y, z + 0.02], [x + 0.1, y, z + 0.02], 0x3a8a4a, 2); sl([x - 0.1, y + 0.06, z + 0.02], [x + 0.1, y + 0.06, z + 0.02], 0xd9a83a, 2); },
  };
  // [shop id, part of the item's name, shape, where]: where = 'front' (a board under the shop window), 'side' (a trestle by the place where the king stands; awnings hide a stall's own top), or [x, y, height above the ground]; then the district if it is not the shop's own, and an offset for the trestle
  const LIST = [
    ['bakery', 'loaf', 'loaf', [115.85, 14.25, 0.52], 'bakehouse'], ['bakery', 'gingerbread', 'ginger', [116.5, 14.25, 0.52], 'bakehouse'], ['smithy', 'hunting knife', 'knife', [141.9, 8.15, 0.62, 'b'], 'smithy'],
    ['carpenter', 'wooden sword', 'sword', 'front'], ['carpenter', 'rattle', 'rattle', 'front'], ['hatter', 'felt hat', 'felt', 'front'], ['hatter', 'straw hat', 'straw', 'front'], ['hatter', 'wool cap', 'cap', 'front'],
    ['cobbler', 'Riding boots', 'boots', 'front'], ['cobbler', 'Town shoes', 'shoes', 'front'], ['tailor', 'plain hood', 'hood', 'front'], ['draper', 'length of the blue', 'bolt', 'front'], ['draper', 'russet tunic', 'tunic', 'front'],
    ['apoth', 'cordial', 'bottle', 'front'], ['apoth', 'soap', 'soap', 'front'], ['goldsmith', 'pen-case', 'silver', 'front'], ['shambles', 'sausage', 'sausage', 'front'], ['chandler', 'wax tablet', 'tablet', 'front'],
    ['furrier', 'muff', 'muff', 'front'], ['furrier', 'Gloves', 'gloves', 'front'], ['scrivener', 'bestiary', 'book', 'front'],
    ['pies', 'mutton pie', 'pie', 'side', null, -0.2, 1.0], ['toys', 'knight', 'knight', 'side'], ['toys', 'rag doll', 'doll', 'side'],
    ['booths', 'gingerbread', 'ginger', 'side'], ['booths', 'Ribbons', 'ribbon', 'side'], ['smokehouse', 'smoked eel', 'eel', 'side'],
  ];
  const GOODS = []; let goodsFor = null, boards = [];
  function setGoods(a) {
    GOODS.length = 0; boards = []; goodsFor = a.id; if (typeof TownShops === 'undefined' || !(a._tg || a.room)) return; const perShop = {}, H = (x, y) => (a._tg ? Village.height(a.id, x, y) : a.z0 || 0);
    for (const L of LIST) { const p = TownShops.PLACES.find(q => q.id === L[0]); if (!p) continue; const b = VB[p.b || p.id], area = L[4] || p.a; if (area !== a.id) continue;
      const it = () => TownShops.things(p).find(q => q.t.indexOf(L[1]) >= 0); if (!it()) continue; const k = perShop[L[0]] = (perShop[L[0]] || 0) + 1; let x, y, z, zo = 0.6;
      if (L[3] === 'front') { if (!b || !b.door) continue; const alongX = Math.abs(b.door[3] || 0) > Math.abs(b.door[2] || 0), n = LIST.filter(q => q[0] === L[0] && q[3] === 'front').length;
        // to the right of the door as the king sees it: up and to the left is where the shop's own label hangs
        const c = (alongX ? b.door[0] : b.door[1]) + 1.2 + n * 0.25;
        const off = (k - (n + 1) / 2) * 0.5, wl = alongX ? b.y + b.d : b.x + b.w;
        x = alongX ? c + off : wl + 0.18; y = alongX ? wl + 0.18 : c + off; z = H(b.door[0], b.door[1]);
        if (k === 1) boards.push(alongX ? [c - n * 0.25 - 0.1, wl, z + zo - 0.05, n * 0.5 + 0.2, 0.36, 1] : [wl, c - n * 0.25 - 0.1, z + zo - 0.05, 0.36, n * 0.5 + 0.2, 1]); }
      else if (L[3] === 'side') { const q = TownShops.pos(p); x = q[0] + (L[5] === undefined ? 0.75 : L[5]) + (k - 1) * 0.5; y = q[1] + (L[6] === undefined ? -0.75 : L[6]); z = q[2]; zo = 0.62; if (k === 1) boards.push([x - 0.25, y - 0.18, z + zo - 0.05, 1.0, 0.36, 1]); }
      else { x = L[3][0]; y = L[3][1]; z = H(x, y); zo = L[3][2]; if (L[3][3]) boards.push([x - 0.3, y - 0.18, z + zo - 0.05, 0.6, 0.36, 1]); }
      GOODS.push({ p, it, x, y, z: z + zo, sh: SH[L[2]], key: L[0] + ':' + L[1] }); }
  }
  let pend = null, down = null, own = null, ownEl = null;
  const gone = g => { const it = g.it(); if (!it || !TownShops.isOpenNow(g.p)) return true; const w = TownShops.why(g.p, it); return !!w && w !== 'The purse will not stretch'; };
  function drawGoods(a, t) {
    if (goodsFor !== a.id) setGoods(a); if (!GOODS.length) return; const K = api().K(); const openB = {};
    for (const g of GOODS) if (TownShops.isOpenNow(g.p)) openB[g.p.id] = 1;
    for (const b of boards) { box(b[0], b[1], b[2], b[3], b[4], 0.05, 0x8a6a44); if (b[5]) { const ax = b[3] >= b[4]; for (const u of [0.06, (ax ? b[3] : b[4]) - 0.06]) { const lx = ax ? b[0] + u : b[0] + b[3] - 0.06, ly = ax ? b[1] + b[4] - 0.06 : b[1] + u; line([lx, ly, b[2] - 0.55], [lx, ly, b[2]], 0x6a4a2a, 2); } } }
    for (const g of GOODS) { if (gone(g)) continue; GO = [g.x, g.y, g.z]; g.sh(g.x, g.y, g.z); if (Math.hypot(K.x - g.x, K.y - g.y) < 7) { const bob = Math.sin(t * 3 + g.x * 5) * 0.04; dot(g.x, g.y, g.z + 0.62 + bob, 0xffd040, 3, true); dot(g.x, g.y, g.z + 0.64 + bob, 0xfff6c0, 1, true); } }
  }
  const KEEP = { hi: ['Thank you, sire. Tell the castle where you had it.', 'God keep Your Majesty. And his custom.', 'It was made for you, sire. We did not know it at the time.'], lo: ['Sire.', 'It is paid for. That is all I ask of anyone.'], hood: ['Thank you, master.', 'Mind how you go.', 'You have an honest face, what I can see of it.'] };
  function keeper(g) { let best = null, bd = 4.2; for (const m of api().staff()) { if (!m.cit || m.path) continue; const d = Math.hypot(m.x - g.x, m.y - g.y) - (m.cit.home === (g.p.b || g.p.id) ? 1.5 : 0); if (d < bd) { bd = d; best = m; } } return best; }
  function bought(g) {
    const it = g.it(), r = it && TownShops.take(g.p, it); if (!r) return; if (window.Snd && Snd.sfx) try { Snd.sfx('coin'); } catch (e) { }
    puff(g.x, g.y, g.z + 0.1, 6, 0xffe090, { sp: 0.8, up: 1.1, life: 0.5, raw: true });
    const m = keeper(g); let ln = null; if (m) { try { if (typeof Talk !== 'undefined' && Talk && Talk.line) ln = Talk.line(m.cit, Object.assign({ kind: 'purchase', item: it.t, cost: it.cost }, TF.talkCtx ? TF.talkCtx(m.cit) : {})); } catch (e) { } if (typeof ln !== 'string' || !ln) ln = pick(hooded() ? KEEP.hood : TF.tier(m.cit) >= 2 ? KEEP.hi : KEEP.lo); face(m, api().K().x, api().K().y); say(m, ln, 3.4); }
    const fxs = (r.moved || []).map(q => q[0] + (q[1] > 0 ? ' ▲' : ' ▼')).join('  '); show(g, [], { name: it.t, sub: fxs, text: String(r.out || '').split(/(?<=[.!?])\s/)[0], secs: 4.5 });
  }
  function show(g, verbs, o) {
    const anchor = { x: g.x, y: g.y, z: g.z - 0.7 }, ui = GUI();
    if (ui) { ui.prompt(anchor, verbs, o); return; }
    if (!ownEl) { const st = document.createElement('style'); st.textContent = '.tr-pr{position:fixed;z-index:6;transform:translate(-50%,-100%);max-width:min(240px,72vw);background:#fff8e6;color:#2a1c10;border:2px solid #1b1520;box-shadow:0 3px 0 #0b090e;padding:6px 8px 7px;font:12px/1.35 Georgia,serif}.tr-pr b{display:block;font-size:12.5px}.tr-pr i{color:#6a5a48;font-size:11px;margin-left:4px}.tr-pr button{margin:5px 4px 0 0;font:700 12px Georgia,serif;padding:5px 9px;background:#2f5a52;color:#fff8e6;border:2px solid #1b1520}.tr-pr button.off{background:#9a968c}'; document.head.appendChild(st); ownEl = document.createElement('div'); ownEl.className = 'tr-pr'; document.body.appendChild(ownEl); }
    ownEl.innerHTML = ''; const hd = document.createElement('b'); hd.textContent = o.name || ''; if (o.sub) { const s = document.createElement('i'); s.textContent = o.sub; hd.appendChild(s); } ownEl.appendChild(hd); if (o.text) { const d = document.createElement('div'); d.textContent = o.text; ownEl.appendChild(d); }
    for (const v of verbs) { const b = document.createElement('button'); b.textContent = v.t; if (v.off) b.className = 'off'; else b.onclick = e => { e.stopPropagation(); own = null; ownEl.style.display = 'none'; if (v.on) v.on(); }; ownEl.appendChild(b); }
    ownEl.style.display = ''; const K = api().K(); own = { anchor, t: o.secs || 14, kx: K.x, ky: K.y };
  }
  function offer(g) {
    const it = g.it(); if (!it) return; const why = TownShops.why(g.p, it), price = it.cost ? it.cost + (it.cost === 1 ? ' crown' : ' crowns') : 'free';
    show(g, [why ? { t: why, off: true } : { t: 'Buy · ' + price, on: () => bought(g) }, { t: 'What else?', on: () => TownShops.shop(g.p) }], { name: it.t, sub: g.p.street || g.p.name });
  }
  function hit(e) { let best = null, bd = 30; for (const g of GOODS) { if (gone(g)) continue; const s = api().toScreen(g.x, g.y, g.z + 0.08), d = Math.hypot(s[0] - e.clientX, s[1] - e.clientY); if (d < bd) { bd = d; best = g; } } return best; }
  addEventListener('pointerdown', e => { down = e.target && e.target.tagName === 'CANVAS' ? [e.clientX, e.clientY, performance.now()] : null; }, true);
  let claim = 0;      // a tap that lands on a good belongs to the good, whoever is standing next to it
  addEventListener('pointerup', e => { claim = 0; if (!down || !api() || !api().cur() || !GOODS.length || goodsFor !== api().cur().id || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return; if (TownShops.isOpen() || (GUI() && GUI().isOpen())) return; const g = hit(e); if (!g) return; const sc = api().toScreen(g.x, g.y, g.z + 0.08); if (Math.hypot(sc[0] - e.clientX, sc[1] - e.clientY) < 17) claim = performance.now(); }, true);
  addEventListener('pointerup', e => { const d = down; down = null; if (!d || !api() || !api().cur() || !GOODS.length || goodsFor !== api().cur().id) return; if (Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 12 || performance.now() - d[2] > 600) return;
    if (TownShops.isOpen() || (GUI() && GUI().isOpen())) return; const g = hit(e); if (!g) { pend = null; return; } const sc = api().toScreen(g.x, g.y, g.z + 0.08), close = Math.hypot(sc[0] - e.clientX, sc[1] - e.clientY) < 17;
    setTimeout(() => { const K = api().K(), talking = GUI() && GUI().speaking && GUI().speaking(); if (talking && !close) return;      // somebody standing by the board was meant, and has answered
      if (talking && GUI().closePrompt) GUI().closePrompt(); pend = { g, t: 0 }; if (!K.path && Math.hypot(K.x - g.x, K.y - g.y) > 3.4) api().walkTo(g.x, g.y, g.z - 0.6); }, 0); });
  function goodsUpdate(dt) {
    if (own) { const K = api().K(); own.t -= dt; if (own.t <= 0 || Math.hypot(K.x - own.kx, K.y - own.ky) > 3.2) { own = null; ownEl.style.display = 'none'; } else { const s = api().toScreen(own.anchor.x, own.anchor.y, own.anchor.z + 1.2); ownEl.style.left = Math.max(110, Math.min(innerWidth - 110, s[0])) + 'px'; ownEl.style.top = Math.max(90, s[1]) + 'px'; } }
    if (!pend) return; const K = api().K(); pend.t += dt; if (K.path || pend.t < 0.08) { if (pend.t > 25) pend = null; return; }
    const g = pend.g; pend = null; if (Math.hypot(K.x - g.x, K.y - g.y) < 3.6 && Math.abs(K.z - (g.z - 0.6)) < 1.4) { face(K, g.x, g.y); offer(g); }
  }

  /* ---------------- 3. street talk ---------------- */
  const STREET = {
    market: [['How much for the hen?', 'Fourpence.', 'I did not ask her opinion of herself.'], ['They have weighed the loaf again.', 'And?', 'It was a loaf. They seemed disappointed.']],
    well: [['The rope is fraying.', 'The rope has been fraying since the old king. It is very good at it.'], ['She has had the bucket a quarter hour.', 'She is not drawing water. She is drawing breath.']],
    church: [['Short sermon on Sunday.', 'He lost his place. I have never been so grateful to a draught.'], ['Whose is the new stone?', 'Old Hendry. He always said he would get a better place than the rest of us.']],
    smithy: [['He says Thursday.', 'He said Thursday on Monday, about last Thursday.'], ['Is that for the Host?', 'Everything is for the Host. My gate hinge is waiting for peace.']],
    quay: [['The river is low.', 'The river is where it was. It is the barge that has opinions.'], ['Eels?', 'Eels. If you have to ask, they are eels.']],
    green: [['He is no wrestler.', 'He is a fine wrestler. He is merely underneath at present.'], ['Is it a fair price?', 'It is a fair. Nobody said anything about the price.']],
    tavern: [['Is he open?', 'He is never shut. He is sometimes not looking.']],
    any: [['Mud again.', 'It is the same mud. It gets about.'], ['Fine morning.', 'It will not last. I have told it so.']],
  };
  let stT = 9, stQ = [], stGap = 0;
  function placeOf(a, m) { const s = m.cit.seg && m.cit.seg.at ? String(m.cit.seg.at) : ''; if (/well/.test(s)) return 'well'; if (/tavern|pack_out|eel_out/.test(s)) return 'tavern'; if (/church|^c_|grave|alms/.test(s) || a.id === 'church') return 'church'; if (/forge|smith/.test(s)) return 'smithy'; if (a.id === 'quay') return 'quay'; if (a.id === 'green') return 'green'; if (/stall|^m_|cross/.test(s) || a.id === 'market') return 'market'; if (a.id === 'smithrow' && /wood|cooper|weave|dye|cobbler|potter/.test(s)) return 'smithy'; return null; }
  function streetTalk(dt, a) {
    if (stQ.length) { stGap -= dt; if (stGap <= 0) { const q = stQ.shift(); if (api().staff().indexOf(q.m) >= 0 && !q.m.path) say(q.m, q.text, 2.9); else stQ = []; stGap = 2.8; } return; }
    stT -= dt; if (stT > 0) return; stT = 9 + Math.random() * 9; const K = api().K(), ui = GUI(); if (ui && (ui.isOpen() || (ui.speaking && ui.speaking()))) return;
    const near = api().staff().filter(m => m.cit && !m.path && !m.inn && m.cit.age !== 'child' && !(m.cit.busy > 0) && Math.hypot(m.x - K.x, m.y - K.y) < 9 && Math.abs(m.z - K.z) < 2.4);
    let A = null, Bm = null, bd = 2.3; for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) { const d = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y); if (d < bd && d > 0.3) { bd = d; A = near[i]; Bm = near[j]; } }
    if (!A) { stT = 4; return; } const place = placeOf(a, A), dK = Math.min(Math.hypot(A.x - K.x, A.y - K.y), Math.hypot(Bm.x - K.x, Bm.y - K.y)); let lines = null;
    try { if (typeof Talk !== 'undefined' && Talk && Talk.between) { const ctx = Object.assign({}, TF.talkCtx ? TF.talkCtx(A.cit) : {}, { hooded: hooded(), kingPresent: !hooded() && dK < 4.5 }); if (place) ctx.place = place; const r = Talk.between(A.cit, Bm.cit, ctx); if (Array.isArray(r) && r.length) lines = r.map(l => typeof l === 'string' ? l : l && (l.text || l.line || l[1])).filter(Boolean); } } catch (e) { }
    if (!lines && typeof Talk === 'undefined') lines = pick(STREET[place] || STREET.any); if (!lines || !lines.length) return;
    face(A, Bm.x, Bm.y); face(Bm, A.x, A.y); last = { place, n: lines.length, a: A.cit.name, b: Bm.cit.name }; stQ = lines.map((l, i) => ({ m: i & 1 ? Bm : A, text: l })); stGap = 0.1;
  }
  let last = null;

  /* ---------------- wiring ---------------- */
  Castle.on('update', dt => { const a = api() && api().cur(); if (!a || !a.village) return; if (cur && a.id === cur.id) roomUpdate(dt); else if (a._tg) streetTalk(dt, a); goodsUpdate(dt); });
  Castle.on('draw', () => { const a = api() && api().cur(); if (!a || !a.village) return; const t = api().time(); if (cur && a.id === cur.id) roomDraw(t); if (a._tg || a.room) drawGoods(a, t); });
  Castle.on('enter', a => { cur = byId[a.id] || null; occ = []; rq = []; first = true; rclock = 0; ksit = null; greetT = cur ? 0.8 : -1; rchat = 5; pend = null; stQ = []; stT = 6; goodsFor = null; GOODS.length = 0; if (own) { own = null; ownEl.style.display = 'none'; } });
  const vd = Village.define; Village.define = function () { vd.apply(this, arguments); defineRooms(); };

  return { ROOMS, GOODS, LIST, offer, bought, claimed: () => performance.now() - claim < 80, state: () => ({ room: cur ? cur.id : null, people: occ.length, at: occ.filter(o => o.st === 'at').length, acts: occ.filter(o => o.st === 'at' && o.post && o.post.act).map(o => o.post.act), who: occ.map(o => (o.c ? o.c.job : 'cast') + ':' + o.st + ':' + (o.post ? o.post.act || 'idle' : 'seat')), seats: cur ? seatsOf(cur).length : 0, kingSits: !!ksit, candles, goods: GOODS.length, shown: GOODS.filter(g => !gone(g)).length, pending: !!pend, talk: last, queue: stQ.length }), streetNow: () => { stT = 0; } };
})();
