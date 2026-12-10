'use strict';
/*
 * Underwall: the town that grew up under the east wall of Harrow Keep.
 *
 * It lives in the same master-plan coordinates as the castle (site.js), east and south-east of the lower
 * bailey, as three linked outdoor areas of the Castle runtime:
 *
 *   market    Market Square   under the curtain wall and the east gatehouse (x 88..130, y 8..50)
 *   smithrow  Smith's Row     the craftsmen's street east of the square     (x 128..170, y 6..48)
 *   mill      Mill Lane       stream, mill, granary and fields to the south  (x 88..130, y 48..90)
 *
 * Village.define() must be called AFTER Site.define().  It registers the three areas and opens the
 * gatehouse: a portal is added to the bailey from here, so hd/castle.html (which does not load this
 * file) keeps its closed gate.
 *
 * Everything townfolk.js needs to know about the town is plain data, available before anything is baked:
 *   Village.B[id]      buildings: { id, area, kind, name, x, y, w, d, face, door: [x, y], cap, fl }
 *   Village.SPOTS[key] { area, pts: [[x, y, fx, fy], ...], loose }   places to stand out of doors
 *   Village.STALLS     the market stalls: { id, name, kind, keeper: [x, y, fx, fy], cust: [[x, y, fx, fy], ...] }
 *   Village.LINKS      the roads between the areas
 */
const Village = { B: {}, SPOTS: {}, STALLS: [], LINKS: [], AREAS: ['market', 'smithrow', 'mill'] };
(function () {
  const h2 = E.h2, Q = E.quad, norm = E.norm, mul = T.mul, CS = Kit.CS, F = Site.feat, use = Site.use;
  const RED = 0xc8503c, CREAM = 0xeadfc4, BLUE = 0x4a6a9a, GREEN = 0x5a8a4a, GOLD = 0xd9a83a, PURP = 0x8a5aa0, STN = 0xb0a898, WD = 0x6a4a36;
  const win = (x, o) => F.win(x, o), door = (x, o) => F.door(x, o);
  const THATCH = T.pal(['#c9ad62', '#b89a54', '#d4b96e', '#a88a48', '#c2a45c', '#b39450', '#ccb268']);
  const PLASTER = [0xe6d3a6, 0xe9c9a0, 0xe2d6b8, 0xead9b0, 0xf0dcae, 0xdccfb0], SHUT = [0x4f7a52, 0x4a6688, 0x8a4038, 0x7a6a3a], ROOFS = [T.ROOF_RED, T.ROOF_BROWN, T.ROOF_RED, T.ROOF_SLATE];

  /* =====================================================================================
   * The plan, as data
   * ===================================================================================== */
  // [id, area, kind, name, x, y, w, d, face, door position along the front 0..1, upper floors, sleeps]
  const TABLE = [
    // --- Market Square: under the wall
    ['u1', 'market', 'house', 'the wall cottage by the shrine', 90.4, 13.6, 5.0, 4.6, 'x', 0.5, 1, 4],
    ['u2', 'market', 'house', 'the wall cottage by the gate', 90.4, 18.8, 4.6, 4.4, 'x', 0.45, 1, 4],
    ['u3', 'market', 'house', 'the house under the south tower', 90.4, 35.6, 4.8, 4.6, 'x', 0.5, 1, 4],
    // --- Market Square: north side
    ['shrine', 'market', 'shrine', "St Osric's shrine", 96.8, 8.6, 6.0, 7.2, 'y', 0.5, 0, 2],
    ['tavern', 'market', 'tavern', "the Boar's Regret", 104.2, 9.0, 7.4, 6.4, 'y', 0.5, 2, 6],
    ['bakery', 'market', 'bakery', 'the bakery', 112.8, 9.4, 5.6, 5.6, 'y', 0.84, 1, 5],
    ['n3', 'market', 'house', 'the tall house on the square', 119.4, 9.2, 5.0, 5.4, 'y', 0.3, 2, 6],
    ['n4', 'market', 'cottage', 'the corner cottage', 125.2, 10.2, 4.2, 4.4, 'y', 0.5, 0, 3],
    // --- Market Square: low cottages on the near sides
    ['c1', 'market', 'cottage', 'the cottage by the south road', 98.6, 43.2, 5.0, 4.2, 'y', 0.3, 0, 4],
    ['c2', 'market', 'cottage', 'the middle cottage, south side', 111.4, 43.4, 4.8, 4.0, 'y', 0.6, 0, 3],
    ['c3', 'market', 'cottage', 'the end cottage, south side', 117.6, 43.0, 5.2, 4.4, 'y', 0.4, 0, 4],
    ['e1', 'market', 'cottage', 'the cottage by the east road', 124.8, 17.6, 4.2, 4.4, 'y', 0.5, 0, 3],
    ['e2', 'market', 'cottage', 'the cottage with the pear tree', 124.8, 33.6, 4.4, 4.4, 'y', 0.5, 0, 4],
    // --- Smith's Row: west side
    ['tailor', 'smithrow', 'tailor', "the weavers' house", 129.2, 8.4, 5.4, 5.4, 'x', 0.5, 2, 5],
    ['w2', 'smithrow', 'house', "the cobbler's", 129.2, 14.4, 5.2, 5.0, 'x', 0.4, 1, 4],
    ['w3', 'smithrow', 'house', 'the house by the town road', 129.2, 20.0, 5.0, 4.6, 'x', 0.55, 1, 4],
    ['s1', 'smithrow', 'cottage', 'the low cottage on the Row', 129.2, 34.6, 4.6, 4.4, 'x', 0.5, 0, 3],
    ['s2', 'smithrow', 'cottage', 'the cottage with the bean rows', 129.2, 40.2, 4.6, 4.4, 'x', 0.5, 0, 3],
    // --- Smith's Row: north side
    ['smithy', 'smithrow', 'smithy', 'the smithy', 136.2, 7.2, 7.0, 5.2, 'y', 0.84, 1, 5],
    ['carpenter', 'smithrow', 'carpenter', "the carpenter's shop", 144.4, 7.4, 6.0, 5.4, 'y', 0.78, 1, 5],
    ['r3', 'smithrow', 'house', 'the tall house on the Row', 151.4, 7.2, 5.2, 5.6, 'y', 0.5, 2, 6],
    ['r4', 'smithrow', 'house', "the potter's", 157.6, 7.6, 5.0, 5.2, 'y', 0.3, 1, 4],
    ['r5', 'smithrow', 'house', 'the last house on the Row', 163.6, 8.0, 4.6, 4.8, 'y', 0.5, 1, 4],
    // --- Smith's Row: cottages
    ['k1', 'smithrow', 'cottage', 'the cottage by the green', 140.0, 38.4, 4.6, 4.2, 'y', 0.5, 0, 3],
    ['k2', 'smithrow', 'cottage', 'the cottage behind the hedge', 147.6, 40.0, 4.6, 4.2, 'y', 0.4, 0, 3],
    ['k3', 'smithrow', 'cottage', 'the cottage with the hens', 155.2, 38.6, 4.8, 4.2, 'y', 0.6, 0, 4],
    ['k4', 'smithrow', 'cottage', 'the cottage at the town end', 162.4, 33.0, 4.4, 4.4, 'y', 0.5, 0, 3],
    ['k5', 'smithrow', 'cottage', 'the cottage by the east well', 163.4, 19.6, 4.4, 4.6, 'y', 0.5, 0, 3],
    // --- Mill Lane
    ['granary', 'mill', 'granary', 'the tithe barn', 90.6, 49.4, 8.6, 6.2, 'y', 0.5, 0, 0],
    ['reeve', 'mill', 'house', "the reeve's house", 100.2, 49.6, 4.8, 5.0, 'y', 0.5, 1, 4],
    ['l1', 'mill', 'house', 'the house at the lane head', 114.8, 49.4, 5.0, 5.2, 'y', 0.4, 1, 4],
    ['l2', 'mill', 'house', 'the tall house on Mill Lane', 120.6, 49.6, 5.0, 5.0, 'y', 0.55, 2, 6],
    ['l3', 'mill', 'house', 'the house above the mill', 88.8, 56.4, 4.8, 4.6, 'x', 0.5, 1, 4],
    ['millhouse', 'mill', 'mill', 'the mill', 88.8, 62.0, 6.0, 6.2, 'x', 0.5, 1, 5],
    ['f1', 'mill', 'cottage', 'the cottage by the brook', 99.2, 62.4, 4.6, 4.2, 'y', 0.5, 0, 3],
    ['f2', 'mill', 'cottage', 'the cottage past the bridge', 111.6, 77.4, 4.6, 4.2, 'y', 0.5, 0, 4],
    ['f3', 'mill', 'cottage', 'the far cottage', 120.4, 80.0, 4.8, 4.2, 'y', 0.4, 0, 4],
    ['f4', 'mill', 'cottage', 'the cottage over the water', 93.6, 77.6, 4.6, 4.2, 'y', 0.6, 0, 4],
  ];
  TABLE.forEach((r, i) => {
    const b = { id: r[0], area: r[1], kind: r[2], name: r[3], x: r[4], y: r[5], w: r[6], d: r[7], face: r[8], dx: r[9], fl: r[10], cap: r[11], seed: i * 7 + 3 };
    b.door = b.face === 'y' ? [b.x + b.dx * b.w, b.y + b.d + 0.9, 0, -1] : [b.x + b.w + 0.9, b.y + b.d - b.dx * b.d, -1, 0];
    Village.B[b.id] = b;
  });
  // ways out of town: people who work elsewhere leave by these and are not seen until they come back
  for (const o of [['out_keep', 'market', 'Harrow Keep', 93.0, 28.0], ['out_east', 'smithrow', 'the Harrow road', 169.3, 27.6], ['out_south', 'mill', 'the south fields', 107.5, 89.3]]) Village.B[o[0]] = { id: o[0], area: o[1], kind: 'out', name: o[2], door: [o[3], o[4], 0, 1], cap: 0 };
  const BB = Village.B;

  // market stalls: [id, name, kind, x, y, face, awning colours]
  const MX = 111, MY = 29;                                           // the market cross
  const STALLS = [
    ['bread', "the baker's stall", 'bread', 105.0, 22.0, 'y', GOLD, CREAM], ['meat', "the butcher's stall", 'meat', 108.9, 21.6, 'y', RED, CREAM],
    ['fish', "the fishmonger's stall", 'fish', 112.8, 21.6, 'y', BLUE, CREAM], ['greens', "the greengrocer's stall", 'greens', 116.7, 22.0, 'y', GREEN, CREAM],
    ['cheese', "the cheesemonger's stall", 'cheese', 103.0, 30.8, 'x', GOLD, RED], ['pies', 'the pie stall', 'pies', 103.0, 34.6, 'x', RED, 0xe8c070],
    ['eggs', "the poulterer's stall", 'eggs', 108.6, 35.0, 'y', PURP, CREAM], ['wares', "the chandler's stall", 'wares', 112.6, 35.0, 'y', BLUE, GOLD],
  ];
  const SW = 2.6, SD = 1.3;
  for (const s of STALLS) {
    const [id, name, kind, x, y, face] = s, st = { id, name, kind, x, y, face, a: s[6], b: s[7], area: 'market' };
    if (face === 'y') { st.keeper = [x + SW + 0.55, y + SD * 0.75, -1, 0.3]; st.cust = [[x + 0.7, y + SD + 0.75, 0, -1], [x + 1.9, y + SD + 0.8, 0, -1], [x + 1.3, y + SD + 1.5, 0, -1]]; }
    else { st.keeper = [x + SD * 0.75, y + SW + 0.55, 0.3, -1]; st.cust = [[x + SD + 0.75, y + 0.7, -1, 0], [x + SD + 0.8, y + 1.9, -1, 0], [x + SD + 1.5, y + 1.3, -1, 0]]; }
    Village.STALLS.push(st);
  }

  const SP = Village.SPOTS, spots = (key, area, pts, loose) => { SP[key] = { area, pts, loose: loose === true ? 0.7 : loose || 0 }; };    // loose = how far people may stand from the exact spot
  // ---- market
  spots('m_browse', 'market', [].concat(...Village.STALLS.map(s => s.cust)), true);
  spots('m_cross', 'market', [[MX + 2.2, MY + 0.4, -1, 0], [MX + 0.4, MY + 2.3, 0, -1], [MX - 2.3, MY - 0.2, 1, 0], [MX + 1.8, MY + 1.8, -1, -1], [MX - 1.6, MY + 1.9, 1, -1], [MX + 0.2, MY - 2.4, 0, 1], [MX + 2.6, MY - 1.4, -1, 0.4]], true);
  spots('m_crier', 'market', [[MX + 1.9, MY + 1.2, 1, 1]]);
  spots('m_well', 'market', [[100.2, 24.5, -0.2, -1], [101.2, 23.4, -1, 0], [98.6, 24.3, 1, -0.6], [100.9, 22.0, -0.7, 0.7]], true);
  spots('m_bench', 'market', [[119.6, 27.2, -1, 0], [119.6, 28.2, -1, 0], [119.6, 31.4, -1, 0], [117.2, 39.2, 0, -1], [118.2, 39.2, 0, -1], [100.4, 39.4, 0, -1]]);
  spots('tavern_out', 'market', [[104.9, 18.4, 0, -1], [106.2, 18.5, 0, -1], [109.4, 18.4, 0, -1], [110.6, 18.5, 0, -1], [107.3, 17.0, 0.6, 1], [108.4, 17.2, -0.6, 1], [103.9, 17.2, 1, 0], [111.8, 17.3, -1, 0.3], [107.9, 19.3, 0, -1], [105.6, 19.6, 0.4, -1]]);
  spots('tavern_serve', 'market', [[107.9, 16.6, 0, 1], [106.9, 18.9, 0, -1], [109.9, 19.0, -0.4, -1]]);
  spots('shrine_out', 'market', [[99.8, 17.4, 0, -1], [98.8, 18.0, 0.3, -1], [101.0, 18.0, -0.3, -1], [99.4, 19.0, 0, -1], [100.8, 19.2, 0, -1], [98.2, 16.9, 0.4, -1], [102.2, 19.6, -0.4, -1], [100.0, 20.4, 0, -1], [102.4, 17.6, -0.5, -1], [101.6, 21.0, -0.3, -1], [103.2, 20.2, -0.6, -1], [99.0, 21.4, 0.2, -1]], 1.1);
  spots('shrine_step', 'market', [[101.9, 16.7, 0.5, 1]]);
  spots('m_play', 'market', [[114.5, 27.5, 1, 0], [115.5, 30.5, 0, 1], [108.0, 31.6, 1, 1], [107.0, 26.0, -1, 0], [120.5, 24.5, 1, 1], [121.5, 34.5, 0, 1], [113.0, 39.5, 1, 0], [106.0, 40.0, -1, 1], [98.5, 28.0, 1, 0]], true);
  spots('m_patrol', 'market', [[95.0, 28.0, 1, 0], [103.0, 27.4, 1, 0], [MX + 3.0, MY - 3.4, 0, 1], [121.5, 28.2, 1, 0], [115.0, 39.6, 0, -1], [106.6, 31.0, -1, 0], [99.0, 20.6, 0, 1]]);
  spots('m_gate', 'market', [[93.6, 30.2, 1, -0.4], [94.6, 25.8, 1, 0.5], [96.0, 30.6, 0.2, -1]], true);
  spots('m_cart', 'market', [[122.2, 23.0, -1, 0], [121.2, 21.2, 0, 1]]);
  spots('bakery_front', 'market', [[116.0, 16.2, 0, 1], [114.0, 16.6, 0, -1]]);
  spots('barber', 'market', [[96.7, 14.5, 0.3, 1]]);
  spots('m_garden', 'market', [[93.0, 46.8, 0, -1], [121.0, 48.6, 0, -1], [102.0, 48.6, 0, -1], [128.0, 39.4, -1, 0]], true);
  // ---- smith's row
  spots('forge', 'smithrow', [[138.9, 14.5, -0.3, -1], [140.6, 15.3, -1, -0.2], [137.4, 16.4, 0.4, -1], [141.9, 13.5, -1, 0.3]]);
  spots('woodyard', 'smithrow', [[146.2, 14.4, 0.2, -1], [148.6, 15.6, -1, 0], [147.2, 17.0, -0.6, -1]]);
  spots('cooper', 'smithrow', [[150.6, 14.6, 1, 0.3]]);
  spots('weave', 'smithrow', [[136.2, 10.0, -1, 0], [136.3, 12.2, -1, 0], [137.2, 13.6, 0, -1]]);
  spots('dye', 'smithrow', [[136.6, 21.4, 0, -1], [138.4, 22.6, -1, 0]]);
  spots('cobbler', 'smithrow', [[135.6, 17.6, 1, 0.3]]);
  spots('potter', 'smithrow', [[158.2, 14.4, 0.3, 1], [160.0, 14.6, -0.4, 1]]);
  spots('s_green', 'smithrow', [[147.4, 29.4, 1, -0.6], [150.6, 28.4, -1, -0.2], [149.2, 31.0, 0, -1], [146.8, 26.6, 1, 0.6], [151.0, 30.6, -1, -1], [148.6, 24.6, 0.2, 1]], true);
  spots('s_well', 'smithrow', [[155.2, 21.4, -0.3, -1], [156.0, 20.2, -1, 0], [153.6, 21.0, 1, -0.6]], true);
  spots('s_play', 'smithrow', [[144.0, 30.0, 1, 0], [152.4, 33.6, 0, 1], [157.0, 27.4, 1, 1], [141.0, 25.6, -1, 0], [146.0, 34.0, 1, 0], [159.4, 30.6, 0, 1], [138.6, 30.6, 1, 0]], true);
  spots('s_patrol', 'smithrow', [[132.6, 28.2, 1, 0], [143.0, 21.0, 0, 1], [152.0, 16.4, 1, 0], [161.0, 16.2, 1, 0], [166.2, 28.6, -1, 0], [156.0, 31.2, -1, 0], [141.4, 32.4, -1, 0]]);
  spots('s_stocks', 'smithrow', [[142.6, 23.9, 0.2, -1], [144.0, 24.1, -0.2, -1]], true);
  spots('s_garden', 'smithrow', [[135.4, 36.6, -1, 0], [136.9, 42.0, -1, 0], [143.4, 44.2, 0, -1], [151.2, 45.6, 0, -1], [158.6, 44.6, 0, -1], [165.6, 39.0, 0, -1], [160.6, 22.0, 1, 0]], true);
  spots('s_trough', 'smithrow', [[143.2, 17.4, -1, -0.3], [144.2, 19.2, -0.5, -1]]);
  spots('tollbar', 'smithrow', [[167.2, 26.6, -1, 0.2]]);
  // ---- mill lane
  spots('millyard', 'mill', [[96.2, 64.2, -1, 0], [96.6, 66.4, -1, 0.3], [97.6, 62.6, 0.4, 1]]);
  spots('barn', 'mill', [[94.4, 56.6, 0, -1], [96.6, 57.0, -0.3, -1], [95.4, 58.2, 0.3, 1]]);
  spots('fields', 'mill', [[100.6, 78.6, 1, 0], [102.6, 81.4, 0, 1], [100.2, 84.6, 1, 0.4], [103.6, 86.6, -1, 0], [98.6, 87.6, 1, 0], [115.6, 84.6, 0, 1], [117.6, 86.8, 1, 0], [113.0, 87.4, -1, 0], [121.6, 86.6, 0, 1], [125.6, 84.0, -1, 0.3], [126.6, 87.6, 0, 1], [105.0, 83.0, 1, 1], [90.6, 84.6, 1, 0], [92.6, 87.2, 0, 1]], 1.8);
  spots('stream', 'mill', [[100.6, 70.5, 0, 1], [102.2, 70.7, 0, 1], [103.8, 70.8, 0, 1], [111.6, 70.3, 0, 1], [113.4, 70.1, 0, 1]]);
  spots('bridge', 'mill', [[106.6, 71.8, -1, 0], [108.4, 72.8, 1, 0]]);
  spots('orchard', 'mill', [[114.6, 60.2, 1, 0], [117.8, 62.6, 0, 1], [121.2, 60.0, -1, 0], [118.6, 65.6, 0, -1], [123.6, 64.2, -1, 0]], true);
  spots('l_play', 'mill', [[108.6, 62.0, 1, 0], [104.6, 65.6, 0, 1], [110.6, 66.4, 1, 1], [106.0, 57.6, -1, 0], [112.2, 56.6, 1, 0], [107.6, 76.6, 0, 1]], true);
  spots('l_patrol', 'mill', [[107.5, 52.6, 0, 1], [107.4, 63.0, 0, 1], [107.5, 76.2, 0, 1], [116.0, 76.0, 1, 0], [101.0, 76.0, -1, 0], [98.0, 57.0, -1, 0], [118.0, 56.6, 1, 0]]);
  spots('hives', 'mill', [[125.0, 58.6, 1, 0]]);
  spots('l_garden', 'mill', [[105.0, 65.2, 0, -1], [114.2, 83.0, 0, -1], [123.2, 85.6, 0, -1], [96.2, 83.2, 0, -1], [124.6, 56.8, 0, 1]], true);

  // the roads between the areas: [areaA, portal in A [x, y], arrival in A [x, y], areaB, portal in B, arrival in B, names]
  Village.LINKS = [
    { a: 'market', pa: [129.3, 28.0], aa: [127.9, 28.0], b: 'smithrow', pb: [129.3, 28.0], ab: [130.9, 28.0], name: 'east' },
    { a: 'market', pa: [107.5, 49.3], aa: [107.5, 47.9], b: 'mill', pb: [107.5, 49.3], ab: [107.5, 50.8], name: 'south' },
  ];
  Village.GATE = { bailey: [86.7, 28], baileyArr: [85.2, 28], town: [92.0, 28], townArr: [93.7, 28] };

  /* =====================================================================================
   * Builders
   * ===================================================================================== */
  const flat = T.flat;
  const fence = (x0, y0, x1, y1, o) => {                               // post-and-rail, axis-aligned; o.gap: [from, to] along it
    o = o || {}; const alongX = Math.abs(x1 - x0) > Math.abs(y1 - y0), a0 = alongX ? x0 : y0, a1 = alongX ? x1 : y1, c = alongX ? y0 : x0, wd = { side: T.wood, P: { c: o.c || 0x7a5a3c } };
    const seg = (s0, s1) => { if (s1 - s0 < 0.3) return; for (let a = s0; a <= s1 + 0.01; a += (s1 - s0) / Math.max(1, Math.round((s1 - s0) / 0.9))) { if (alongX) B.box(a - 0.05, c - 0.05, 0, 0.1, 0.1, 0.62, wd); else B.box(c - 0.05, a - 0.05, 0, 0.1, 0.1, 0.62, wd); }
      for (const z of [0.22, 0.46]) { if (alongX) B.box(s0, c - 0.025, z, s1 - s0, 0.05, 0.07, Object.assign({ noShadow: true }, wd)); else B.box(c - 0.025, s0, z, 0.05, s1 - s0, 0.07, Object.assign({ noShadow: true }, wd)); }
      if (alongX) B.block(s0, c - 0.06, s1 - s0, 0.12); else B.block(c - 0.06, s0, 0.12, s1 - s0); };
    if (o.gap) { seg(a0, o.gap[0]); seg(o.gap[1], a1); } else seg(a0, a1);
  };
  const hedge = (x, y, w, d, o) => { if (w >= d) use('hedge', x, y, 0, Object.assign({ len: w, w: d, h: 0.7 }, o || {})); else use('hedge', x, y, 0, Object.assign({ len: d, w: w, h: 0.7, face: 'x' }, o || {})); };
  const lamp = (x, y) => B.lamp(x, y);
  const tree = (x, y, o) => B.tree(x, y, o);
  const oak = (x, y, s) => B.tree(x, y, { s: s || 1.5, pal: T.LEAF_D, flowers: null, n: 11 });
  const thatch = (s, t, q) => { const X = Math.floor(s * 32), Y = Math.floor(t * 28), top = Math.round(q.vl * 28), sd = (q.P && q.P.seed) | 0; if (Y >= top - 3) return mul(0x8a7038, (X + sd) % 5 === 0 ? 0.7 : 1); if (Y < 2) return mul(0x9a8246, 0.75 + h2(X, sd) * 0.2);
    const row = Math.floor((Y + (h2(X >> 1, sd) * 3 | 0)) / 9), c = THATCH[(h2(X >> 1, row + sd) * THATCH.length) | 0]; let f = 0.86 + T.fbm(X * 0.05 + sd, Y * 0.05) * 0.22; if ((Y + (h2(X >> 1, sd) * 3 | 0)) % 9 === 0) f *= 0.72; if (h2(X, Y + sd) < 0.12) f *= 0.84; return mul(c, f); };

  // an ordinary house or cottage from the table
  function house(b, o) {
    o = o || {}; const sd = b.seed, cot = b.fl === 0, len = b.face === 'y' ? b.w : b.d, oth = b.face === 'y' ? b.d : b.w;
    const cand = len > 5.1 ? [0.16, 0.5, 0.84] : [0.2, 0.8], front = [door(b.dx, { trim: cot ? WD : STN })].concat(cand.filter(p => Math.abs(p - b.dx) > 0.21).map(p => win(p)));
    const side = oth > 4.8 ? [win(0.28), win(0.72)] : [win(0.5)];
    const axis = o.axis || (cot ? (b.w >= b.d ? 'x' : 'y') : (sd & 1) ? 'x' : 'y'), span = axis === 'x' ? b.d : b.w;
    const s = Object.assign({ x: b.x, y: b.y, w: b.w, d: b.d, floors: b.fl, h0: cot ? 1.9 : 1.8, seed: sd, plaster: PLASTER[sd % 6], shutter: SHUT[sd % 4], roof: ROOFS[(sd >> 1) % 4], axis, base: cot ? 'timber' : (sd % 3 ? 'stone' : 'timber'),
      fx: b.face === 'x' ? front : side, fy: b.face === 'y' ? front : side, dormer: b.fl === 2 && (sd & 1) ? [0.5] : undefined }, o);
    if (!cot) return B.house(s);
    // cottage: one storey under thatch
    s.floors = 0; s.jetty = 0; s.chimney = false; s.rise = 0.01; const realGable = B.gable; let z;
    B.gable = () => { }; try { z = B.house(s); } finally { B.gable = realGable; }
    const rise = span * 0.52, GP = { mat: 'timber', seed: sd + 7, plaster: s.plaster, beam: 0x4d3528, deco: false };
    B.gable(b.x, b.y, z, b.w, b.d, rise, axis, { P: { seed: sd }, tex: thatch, GP, ov: 0.34 });
    const cx = axis === 'x' ? b.x + b.w * (0.25 + h2(sd, 1) * 0.4) : b.x + b.w * 0.5 + 0.3, cy = axis === 'x' ? b.y + b.d * 0.5 + 0.3 : b.y + b.d * (0.25 + h2(sd, 2) * 0.4);
    B.box(cx, cy, z, 0.46, 0.46, rise + 0.3, { side: T.facade, P: { mat: 'stone', seed: sd + 5, tint: 0x9a8a7a } }); B.smokes.push([cx + 0.23, cy + 0.23, z + rise + 0.5]);
    return z;
  }
  const inArea = (id, skip) => Object.keys(BB).map(k => BB[k]).filter(b => b.area === id && (b.kind === 'house' || b.kind === 'cottage') && !(skip && skip.indexOf(b.id) >= 0));

  // goods on a stall counter. u runs along the counter, v across it; top of the counter is z = 0.6
  function goods(kind, P, L, seed) {
    const blob = (u, v, z, r, c, c2) => E.blob(P(u, v, z), r, (dx, dy) => (dx + dy < -0.4 ? (c2 || mul(c, 1.2)) : c), { f: E.F_NOAO }), cyl = (u, v, z, r, h, c, ct) => { const p = P(u, v, z); B.cyl(p[0], p[1], p[2], r, h, 8, flat(c), { top: flat(ct || mul(c, 1.15)), noShadow: true }); };
    const n = Math.floor((L - 0.3) / 0.36);
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
      const u = 0.3 + i * 0.36, v = 0.26 + j * 0.36, r = h2(seed + i, j);
      if (kind === 'bread') { if ((i + j) % 3 === 0) { const p = P(u, v, 0.6); B.basket(p[0], p[1], 0.6, 3, 0.15); } else { blob(u - 0.06, v, 0.66, 0.085, 0xc98a3a, 0xe0b060); blob(u + 0.07, v + 0.02, 0.66, 0.08, 0xd9a441, 0xf0cc7a); if (r < 0.5) blob(u, v, 0.74, 0.07, 0xb87a30, 0xd9a85a); } }
      else if (kind === 'meat') { blob(u, v, 0.67, 0.1, r < 0.5 ? 0xa8323a : 0xc0505a, 0xe0a0a0); if (r > 0.4) blob(u + 0.1, v - 0.04, 0.65, 0.06, 0x8a2a30, 0xb85a5a); if (j === 0 && i % 2) for (let k = 0; k < 3; k++) blob(u - 0.1 + k * 0.07, v + 0.12, 0.63, 0.04, 0x9a4a3a); }
      else if (kind === 'fish') { for (let k = 0; k < 3; k++) { blob(u - 0.1 + k * 0.1, v + (k & 1) * 0.06, 0.63, 0.055, k & 1 ? 0x8aa0b4 : 0xa8bccb, 0xe0ecf2); } if (r < 0.3) blob(u, v, 0.66, 0.06, 0xd87a5a, 0xf0b090); }
      else if (kind === 'greens') { const p = P(u, v, 0.6); B.basket(p[0], p[1], 0.6, [2, 0, 4, 5, 7, 2][(seed + i * 2 + j) % 6], 0.16); }
      else if (kind === 'cheese') { cyl(u, v, 0.6, 0.14, 0.1, 0xd9b04a, 0xf0d070); if (r < 0.55) cyl(u, v, 0.7, 0.12, 0.09, r < 0.25 ? 0xe8dcb0 : 0xc99a3a, 0xf4e8b8); if (r < 0.2) cyl(u, v, 0.79, 0.1, 0.08, 0xd9b04a, 0xf0d070); }
      else if (kind === 'pies') { cyl(u - 0.07, v, 0.6, 0.075, 0.06, 0xc9924a, 0xe8b868); cyl(u + 0.09, v + 0.04, 0.6, 0.075, 0.06, 0xb8823e, 0xd9a85a); if (r < 0.5) cyl(u, v - 0.1, 0.6, 0.06, 0.05, 0xc9924a, 0x8a3a2a); }
      else if (kind === 'eggs') { if (j === 0) { const p = P(u, v, 0.6); B.basket(p[0], p[1], 0.6, 6, 0.15); } else if (i % 2) { const p = P(u - 0.16, v - 0.12, 0.6); B.box(p[0], p[1], 0.6, 0.3, 0.26, 0.24, { side: (s, t) => (Math.floor(s * 32) % 3 === 0 ? 0x7a5a3c : 0x3a2c22), top: flat(0x8a6846), noShadow: true }); blob(u, v, 0.7, 0.07, 0xe8e0d0, 0xb86a3a); } else { blob(u, v, 0.66, 0.08, 0xe0d0b0, 0xf4ecd8); blob(u + 0.06, v + 0.02, 0.72, 0.035, 0xc8503c); } }
      else { if ((i + j) % 2) { cyl(u, v, 0.6, 0.07, 0.16, [0xa8604a, 0x7a8a9a, 0x8a8478, 0xb8863a][(seed + i) % 4]); } else for (let k = 0; k < 3; k++) cyl(u - 0.09 + k * 0.09, v + (k & 1) * 0.07, 0.6, 0.022, 0.2 + (k & 1) * 0.05, 0xf0e6c8, 0xffe08a); }
    }
  }
  function stall(s) {
    const { x, y, face, a, b } = s, L = SW, D = SD, P = face === 'y' ? (u, v, z) => [x + u, y + v, z || 0] : (u, v, z) => [x + v, y + u, z || 0];
    const bx = (u, v, z, lu, lv, h, o) => { if (face === 'y') B.box(x + u, y + v, z, lu, lv, h, o); else B.box(x + v, y + u, z, lv, lu, h, o); };
    const wd = { side: T.wood, P: { c: 0x6a4a34 } };
    bx(0, 0, 0, 0.1, 0.1, 2.0, wd); bx(L - 0.1, 0, 0, 0.1, 0.1, 2.0, wd); bx(0, D - 0.1, 0, 0.1, 0.1, 1.5, wd); bx(L - 0.1, D - 0.1, 0, 0.1, 0.1, 1.5, wd);
    bx(0.05, D * 0.3, 0, L - 0.1, D * 0.7, 0.6, { side: T.wood, P: { c: 0x8a6444 }, top: T.woodTop });
    goods(s.kind, (u, v, z) => P(u, D * 0.3 + v, z), L, s.x | 0);
    const cloth = { a, b, w: 9 }, clothV = { a, b, w: 9, scallop: true };
    if (face === 'y') { Q([x - 0.2, y + D + 0.4, 1.42], [L + 0.4, 0, 0], [0, -(D + 0.55), 0.62], T.stripe, { P: cloth, n: norm([0, 0.62, D + 0.55]) }); Q([x - 0.2, y + D + 0.4, 1.22], [L + 0.4, 0, 0], [0, 0, 0.2], T.stripe, { P: clothV, n: [0, 1, 0], cut: true, noShadow: true }); B.block(x, y, L, D); }
    else { Q([x + D + 0.4, y + L + 0.2, 1.42], [0, -(L + 0.4), 0], [-(D + 0.55), 0, 0.62], T.stripe, { P: cloth, n: norm([0.62, 0, D + 0.55]) }); Q([x + D + 0.4, y + L + 0.2, 1.22], [0, -(L + 0.4), 0], [0, 0, 0.2], T.stripe, { P: clothV, n: [1, 0, 0], cut: true, noShadow: true }); B.block(x, y, D, L); }
  }
  const road = (x, y, pts, w) => { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy))); m = Math.min(m, Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t)); } return m < w + (T.fbm(x * 0.9, y * 0.9) - 0.5) * 0.9; };
  const linksOf = (id) => { for (const l of Village.LINKS) { if (l.a === id) Kit.portal(l.pa[0], l.pa[1], 0, { to: l.b, at: l.name, name: l.name, label: Castle.areas[l.b].short, r: 0.6, ex: l.aa[0], ey: l.aa[1] }); if (l.b === id) Kit.portal(l.pb[0], l.pb[1], 0, { to: l.a, at: l.name, name: l.name, label: Castle.areas[l.a].short, r: 0.6, ex: l.ab[0], ey: l.ab[1] }); } };
  const stook = (x, y, s) => { s = s || 1; B.cone(x, y, 0, 0.34 * s, 0.85 * s, 8, (u, v) => mul(0xd4b45a, 0.8 + h2(Math.floor(u * 40), Math.floor(v * 30)) * 0.3), {}); B.blockC(x, y, 0.3 * s); };
  const headstone = (x, y, sd) => { B.box(x, y, 0, 0.36, 0.12, 0.4 + h2(sd, 1) * 0.2, { side: flat(mul(0x9a968c, 0.9 + h2(sd, 2) * 0.2)), top: flat(0xb4b0a4) }); B.block(x, y, 0.36, 0.12); };
  const woodpile = (x, y, n, face) => { for (let r = 0; r < 3; r++) for (let i = 0; i < n - r; i++) { const u = i * 0.2 + r * 0.1; if (face === 'x') B.cyl(x + 0.5, y + u + 0.1, 0.1 + r * 0.17, 0.1, 0.02, 6, flat(0x6a4a34), {}); E.blob(face === 'x' ? [x + 0.3, y + u + 0.1, 0.1 + r * 0.17] : [x + u + 0.1, y + 0.3, 0.1 + r * 0.17], 0.105, (dx, dy) => (dx + dy > 0.3 ? 0xd9b888 : 0x7a5638)); } if (face === 'x') B.block(x, y, 0.6, n * 0.2); else B.block(x, y, n * 0.2, 0.6); };

  // every area is its town plan (INNER) plus a margin of woodland; the roads out run through the margin
  const INNER = Village.INNER = { market: [88.4, 8, 130, 50], smithrow: [128.6, 6, 170, 48], mill: [88, 48.6, 130, 90], highst: [170, 6, 212, 48], quay: [130, 48, 172, 90], church: [170, -36, 212, 6], green: [170, 48, 212, 90] };
  const waysOf = (id) => { const I = INNER[id], out = [], add = (x, y) => { const d = [x - I[0], y - I[1], I[2] - x, I[3] - y], k = d.indexOf(Math.min(d[0], d[1], d[2], d[3])); out.push(k & 1 ? { ax: 'y', c: x, dir: k === 3 ? 1 : -1 } : { ax: 'x', c: y, dir: k === 2 ? 1 : -1 }); };
    for (const l of Village.LINKS) { if (l.a === id) add(l.pa[0], l.pa[1]); if (l.b === id) add(l.pb[0], l.pb[1]); } for (const k in BB) if (BB[k].kind === 'out' && BB[k].area === id && k !== 'out_keep') add(BB[k].door[0], BB[k].door[1]); return out; };
  const onWay = (ways, I, x, y, w) => ways.some(q => Math.abs((q.ax === 'x' ? y : x) - q.c) < w && (q.ax === 'x' ? (q.dir > 0 ? x > I[2] - 1 : x < I[0] + 1) : (q.dir > 0 ? y > I[3] - 1 : y < I[1] + 1)));
  function ground(a, fn) {
    const b = a.bounds, I = INNER[a.id], ways = waysOf(a.id);
    Kit.floor(b[0], b[1], b[2], b[3], (x, y) => { if (x < I[0] || y < I[1] || x > I[2] || y > I[3]) return onWay(ways, I, x, y, 1.25 + (T.fbm(x * 0.9, y * 0.9) - 0.5) * 0.7) ? T.dirt(x, y) : T.grass(x, y); return fn(x, y); }, 0);
  }
  function fringe(a, o) {
    o = o || {}; const b = a.bounds, I = INNER[a.id], ways = waysOf(a.id), sd = a.id.length * 7 + a.id.charCodeAt(0), skip = (x, y) => onWay(ways, I, x, y, 1.6) || (o.skip && o.skip(x, y));
    if (I[1] > b[1]) Site.belt(b[0], b[1], b[2], I[1] - 0.1, { seed: sd + 1, skip, step: 1.2 });                       // north and west are the far sides: tall trees
    if (I[0] > b[0]) Site.belt(b[0], I[1] - 0.1, I[0] - 0.1, b[3], { seed: sd + 2, skip, step: 1.2 });
    if (b[3] > I[3]) Site.belt(I[0], I[3] + 0.1, b[2], b[3], { seed: sd + 3, tall: false, skip });                     // south and east are the near sides: scrub
    if (b[2] > I[2]) Site.belt(I[2] + 0.1, I[1], b[2], I[3] + 0.1, { seed: sd + 4, tall: false, skip });
  }

  /* ---------------- Market Square ---------------- */
  function market(a) {
    ground(a, (x, y) => {
      const n = T.fbm(x * 0.6, y * 0.6), e = (n - 0.5) * 1.6;
      if (x < 90.1) return T.dirt(x, y);
      if (Math.hypot(x - MX, y - MY) < 3.3) return T.radial(x, y, MX, MY);
      if (x > 95.6 + e && x < 123.6 + e && y > 15.2 && y < 41.6 + e) return T.cobble(x, y);          // the square
      if (y < 16.6 && x > 95.6 + e && x < 125) return T.cobble(x, y);
      if (x < 96 && y > 23.4 + e && y < 32.6 + e) return T.cobble(x, y);                              // before the gate
      if (road(x, y, [[123, 28], [131, 28]], 1.7) || road(x, y, [[107.5, 41], [107.5, 51]], 1.7)) return T.dirt(x, y);
      if (x < 96.4 + e && y > 12 && y < 41) return n > 0.56 ? T.cobble(x, y) : T.dirt(x, y);        // the lane under the wall
      if (road(x, y, [[96, 48.4], [124, 48.6], [128.6, 44], [128.4, 30]], 0.7) || road(x, y, [[128.6, 12], [128.4, 26]], 0.7)) return T.dirt(x, y);
      return T.grass(x, y);
    });
    fringe(a);

    // Harrow Keep: the east curtain, its two towers and the gatehouse (same numbers as site_out.js)
    const slit = (x, y) => F.slit(x, y || 60);
    Kit.curtain('y', 88.5, 10, 43.5, 4.0, 1.5, { seed: 59, feats: [slit(0.15), slit(0.85), slit(0.3), slit(0.7)] });
    Kit.tower(89.2, 10.8, 2.1, 6.6, { seed: 21, n: 12, roof: T.ROOF_SLATE, flag: 0x34508f, levels: [120, 210] });
    Kit.tower(89.2, 42.8, 2.1, 3.5, { seed: 10, flag: 0x34508f, n: 14 });
    Kit.block(87.4, 24.4, 3.8, 7.2, 6.2, { seed: 44, fx: [F.arch(0.5, 48, 96, false), slit(0.14, 170), slit(0.86, 170)], fy: [slit(0.5, 150)] });
    B.flags.push({ x: 89.3, y: 28, z: 6.2, c: 0xb8323a, pole: 2.2 });
    use('banner', 91.22, 25.5, 0, { h: 5.2, face: 'x', c: 0xb8323a, len: 2.4, dev: 'tower' }); use('banner', 91.22, 30.5, 0, { h: 5.2, face: 'x', c: 0xb8323a, len: 2.4, dev: 'tower' });
    use('torch', 91.22, 26.4, 0, { h: 1.9, face: 'x' }); use('torch', 91.22, 29.6, 0, { h: 1.9, face: 'x' });
    Kit.portal(Village.GATE.town[0], Village.GATE.town[1], 0, { to: 'bailey', at: 'gate', name: 'gate', label: 'Harrow Keep', r: 0.55, ex: Village.GATE.townArr[0], ey: Village.GATE.townArr[1] });
    for (const g of [[92.1, 26.3, 0], [92.1, 29.7, 0], [89.25, 18, 4], [89.25, 37, 4], [89.3, 26, 6.2]]) Kit.person({ role: 'guard', name: 'Gate guard', at: g, fixed: [1, 0.25] });
    B.ivy('x', 33.4, 90.0, 3.2, 7, 0.7); B.ivy('x', 24.0, 90.0, 2.6, 9, 0.4);

    // houses
    for (const h of inArea('market')) house(h);
    for (const [id, y] of [['u1', 15.9], ['u2', 21.0], ['u3', 37.9]]) { const h = BB[id]; B.pot(h.x + h.w + 0.45, y - 1.7, 0xa8604a); }
    woodpile(90.3, 32.0, 6, 'x'); B.barrel(91.4, 33.6); B.barrel(91.0, 34.2); B.crate(91.9, 34.3); B.sack(92.4, 33.2);
    B.bench(95.7, 19.6, 'y'); B.barrel(95.7, 13.9); use('stool', 97.3, 15.3, 0, {}); B.sign('x', 14.2, 95.4, 1.6, 0xe8e0d0, 2); B.cart(92.2, 41.4);

    // St Osric's shrine: a small stone chapel with a bell turret
    { const s = BB.shrine, ST = { mat: 'stone', seed: 140, tint: 0xb6b0a4, band: 0, quoin: true }, g = x => ({ k: 'glass', x, y: 40, w: 14, h: 76 });
      B.box(s.x, s.y, 0, s.w, s.d, 3.8, { side: T.facade, noTop: true, Px: Object.assign({}, ST, { feats: [g(0.22), g(0.5), g(0.78)] }), Py: Object.assign({}, ST, { seed: 141, feats: [F.arch(0.5, 28, 62), g(0.15), g(0.85)] }) });
      B.gable(s.x, s.y, 3.8, s.w, s.d, 3.3, 'y', { P: { pal: T.ROOF_SLATE, seed: 6 }, GP: Object.assign({}, ST, { gfeat: { k: 'glass', w: 22, h: 44, y: 8 } }), ov: 0.3 });
      const TW = Object.assign({}, ST, { seed: 142, feats: [{ k: 'awin', x: 0.5, y: 60, w: 12, h: 26, frame: 0x4a4038, sill: 0xc4bcaa, box: false }, { k: 'awin', x: 0.5, y: 220, w: 16, h: 40, frame: 0x4a4038, lit: false, sill: 0xc4bcaa, box: false }] });
      B.box(s.x - 2.5, s.y + 0.2, 0, 2.4, 2.4, 7.2, { side: T.facade, noTop: true, P: TW }); B.box(s.x - 2.62, s.y + 0.08, 7.2, 2.64, 2.64, 0.24, { side: flat(0xbdb5a4) }); B.pyramid(s.x - 2.5, s.y + 0.2, 7.44, 2.4, 2.4, 2.6, { P: { pal: T.ROOF_SLATE, seed: 8 }, ov: 0.1 });
      E.blob([s.x - 1.3, s.y + 1.4, 10.2], 0.12, () => 0xd9b04a);
      B.block(s.x, s.y, s.w + 0.1, s.d + 0.1); B.block(s.x - 2.6, s.y + 0.1, 2.6, 2.6); B.box(s.x + s.w / 2 - 1.0, s.y + s.d, 0, 2.0, 0.5, 0.1, { side: T.facade, P: { mat: 'stone', seed: 5, tint: 0xa8a294 } });
      B.lantern('y', s.x + s.w / 2 + 0.9, s.y + s.d, 1.5); B.ivy('y', s.x + 0.6, s.y + s.d, 3.0, 31, 0.5);
      for (let i = 0; i < 5; i++) headstone(96.2 + (i % 3) * 0.9, 19.8 + ((i / 3) | 0) * 1.1 + (i % 3) * 0.15, i);
      use('statue', 103.4, 16.6, 0, { kind: 'angel' }); tree(96.9, 22.0, { s: 0.95, pal: T.LEAF_D, flowers: null }); }

    // The Boar's Regret (named for the late king)
    { const s = BB.tavern;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 2, axis: 'x', seed: 53, plaster: 0xe9d2a2, shutter: 0x8a4038, dormer: [0.25, 0.75], roof: T.ROOF_RED, jetty: 0.15, allWin: true,
        fy: [win(0.12), { k: 'open', x: 0.3, w: 26, h: 48, trim: STN, lit: true, lamp: false }, door(0.5, { trim: WD }), win(0.72), win(0.9)], fx: [win(0.25), win(0.7)] });
      B.sign('y', s.x + s.w * 0.64, s.y + s.d, 1.6, 0x8a3a3a, 1); B.ivy('y', s.x + s.w - 0.5, s.y + s.d, 3.4, 13, 0.45);
      use('feastTable', 104.3, 16.4, 0, { len: 2.3, food: true }); use('feastTable', 108.9, 16.4, 0, { len: 2.3, food: true });
      B.barrel(111.9, 16.0); B.barrel(112.3, 16.5); B.barrel(112.0, 15.75, 0.64);
      B.bunting(s.x + 0.2, s.y + s.d + 0.2, 3.3, s.x + s.w, s.y + s.d + 0.2, 3.3, [RED, CREAM, GOLD], 0.5); }

    // the bakery: shop front, awning, oven chimney
    { const s = BB.bakery;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 1, axis: 'y', seed: 61, plaster: 0xf0dcae, shutter: 0x7a6a3a, roof: T.ROOF_BROWN,
        fy: [{ k: 'shop', x: 0.38, w: 58, h: 48, trim: WD, lit: true, lamp: false }, door(0.84, { trim: WD })], fx: [win(0.3), win(0.72)] });
      B.awning(s.x + 0.5, s.y + s.d, 2.05, 3.3, 1.1, 'y', GOLD, CREAM); B.sign('y', s.x + s.w * 0.68, s.y + s.d, 1.6, 0xb8863a, 0);
      B.box(s.x + s.w - 1.5, s.y - 0.1, 0, 1.3, 1.3, 6.6, { side: T.facade, P: { mat: 'stone', seed: 66, tint: 0x9a6a58 } }); B.smokes.push([s.x + s.w - 0.85, s.y + 0.55, 6.9]);
      use('breadTable', 113.4, 16.3, 0, {}); B.sack(115.4, 15.9); B.sack(115.8, 16.2, 0, 0xb89a6a); B.basket(115.2, 16.6, 0, 3, 0.2); }

    // the market: cross, well, stalls
    { const stone = (s, t) => mul(T.stoneAt(Math.floor(s * 32), Math.floor(t * 40) + 3, 22, 0xc4bdb0), 1.04);
      B.cyl(MX, MY, 0, 1.5, 0.16, 8, stone, { top: Kit.paving }); B.cyl(MX, MY, 0.16, 1.1, 0.16, 8, stone, { top: Kit.paving }); B.cyl(MX, MY, 0.32, 0.7, 0.16, 8, stone, { top: Kit.paving });
      B.box(MX - 0.3, MY - 0.3, 0.48, 0.6, 0.6, 0.6, { side: T.facade, P: { mat: 'stone', seed: 23, tint: 0xb8b0a2 }, top: flat(0xc4bdb0) });
      B.cyl(MX, MY, 1.08, 0.13, 2.3, 8, stone, {}); B.box(MX - 0.2, MY - 0.2, 3.38, 0.4, 0.4, 0.16, { side: flat(0xc4bdb0) }); B.box(MX - 0.08, MY - 0.08, 3.54, 0.16, 0.16, 0.6, { side: flat(0xbdb5a4) }); B.box(MX - 0.34, MY - 0.07, 3.82, 0.68, 0.14, 0.14, { side: flat(0xc4bdb0) });
      B.blockC(MX, MY, 1.45); }
    use('wellRoofed', 99.9, 23.1, 0, {});
    for (const s of Village.STALLS) stall(s);
    use('hangRack', 109.2, 20.9, 0, { len: 2.0 }); B.barrel(115.7, 22.2); B.barrel(116.0, 21.7); use('cauldron', 102.9, 38.2, 0, {});
    B.crate(104.3, 21.9); B.sack(104.5, 22.9); B.crate(120.0, 22.3); B.basket(119.8, 23.2, 0, 0, 0.2); B.basket(120.3, 23.5, 0, 4, 0.2);
    B.crate(102.3, 30.6, 0, 0.45); B.barrel(102.5, 33.9); B.crate(111.7, 35.2); B.crate(116.0, 35.3, 0, 0.45); B.sack(116.2, 36.0); B.barrel(107.9, 35.4);
    B.cart(121.2, 22.4); use('hayBale', 123.0, 20.6, 0, { n: 2 });
    B.bench(120.0, 26.8, 'y'); B.bench(120.0, 30.8, 'y'); B.bench(117.0, 39.7, 'x'); B.bench(100.0, 39.9, 'x');
    for (const p of [[97.0, 17.6], [103.4, 26.2], [103.4, 29.9], [113.8, 17.2], [122.6, 26.0], [122.6, 30.2], [106.0, 41.4], [109.2, 41.4], [121.4, 39.6], [97.2, 34.0]]) lamp(p[0], p[1]);
    B.bunting(103.4, 26.2, 2.5, MX, MY, 3.5, [RED, GOLD, BLUE, CREAM, GREEN], 0.5); B.bunting(MX, MY, 3.5, 122.6, 26.0, 2.5, [RED, GOLD, BLUE, CREAM, GREEN], 0.5); B.bunting(MX, MY, 3.5, 109.2, 41.4, 2.5, [BLUE, CREAM, GOLD], 0.6);
    for (const p of [[96.6, 41.0], [123.0, 16.6], [118.8, 16.4]]) B.pot(p[0], p[1], 0xa8604a, 1.1);

    // the near sides: gardens, trees, the roads out
    oak(93.4, 48.0, 1.5); use('vegPatch', 89.2, 46.2, 0, { w: 2.6, d: 1.8 }); tree(97.0, 46.2, { s: 1.0, flowers: T.APPLE, fp: 0.04 });
    fence(98.4, 49.4, 104.4, 49.4); fence(110.8, 49.4, 123.2, 49.4); use('vegPatch', 100.0, 47.9, 0, { w: 2.4, d: 1.1 }); use('vegPatch', 111.2, 47.9, 0, { w: 1.8, d: 1.1 }); use('flowerbed', 119.4, 47.9, 0, { w: 2.2, d: 0.9, kind: 'mixed', edge: 'wood' });
    tree(125.4, 41.6, { s: 1.2 }); tree(127.6, 46.6, { s: 1.35, pal: T.LEAF_Y, flowers: null }); use('orchardTree', 126.6, 31.6, 0, { kind: 'pear', seed: 3 }); tree(122.8, 13.6, { s: 1.0, flowers: T.BLOSSOM });
    tree(128.8, 23.2, { s: 1.1 }); tree(124.0, 47.6, { s: 0.9, flowers: T.APPLE, fp: 0.04 }); use('laundry', 125.4, 23.0, 0, { len: 2.2 }); use('vegPatch', 126.2, 39.9, 0, { w: 2.4, d: 1.2 });
    hedge(124.2, 31.4, 0.5, 6.4); hedge(124.2, 16.0, 0.5, 9.0);
    for (let i = 0; i < 14; i++) B.bush(90.6 + h2(i, 11) * 5, 44.6 + h2(i, 12) * 1.6, { s: 0.8 + h2(i, 13) * 0.5, noBlock: true });
    linksOf('market');
  }

  /* ---------------- Smith's Row ---------------- */
  function smithrow(a) {
    const b = a.bounds, RD = [[127, 28], [140, 28.4], [150, 21.6], [158, 22.4], [171, 27.6]], RD2 = [[140, 28.4], [146, 34], [160, 35], [171, 27.6]];
    ground(a, (x, y) => {
      const n = T.fbm(x * 0.6, y * 0.6), e = (n - 0.5) * 1.6;
      if (y < 19.2 + e && x > 134 && x < 169) return n > 0.62 ? T.dirt(x, y) : T.cobble(x, y);          // the Row itself, before the workshops
      if (x < 136.6 + e && y < 26) return n > 0.6 ? T.dirt(x, y) : T.cobble(x, y);
      if (road(x, y, RD, 1.6) || road(x, y, RD2, 1.1)) return T.dirt(x, y);
      if (road(x, y, [[135.6, 30], [135.6, 46], [165, 45.6]], 0.6) || road(x, y, [[160.6, 20], [160.6, 35]], 0.55)) return T.dirt(x, y);
      return T.grass(x, y);
    });
    fringe(a);
    for (const h of inArea('smithrow')) house(h);

    // the weavers' house: looms and dye yard
    { const s = BB.tailor;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 2, axis: 'y', seed: 71, plaster: 0xe2d6b8, shutter: 0x4a6688, roof: T.ROOF_SLATE, jetty: 0.14,
        fx: [win(0.16), door(0.5, { trim: WD }), { k: 'shop', x: 0.8, w: 40, h: 46, trim: WD, lit: true, lamp: false }], fy: [win(0.3), win(0.72)] });
      B.sign('x', s.y + s.d * 0.3, s.x + s.w, 1.6, 0x6a4a7a, 3); B.awning(s.x + s.w, s.y + 0.2, 2.05, 2.0, 0.9, 'x', PURP, CREAM);
      use('loom', 137.0, 9.4, 0, { face: 'x', c: 0x8a3a5a }); use('loom', 137.0, 11.6, 0, { face: 'x', c: 0x3a6a8a }); use('spinningWheel', 137.6, 13.9, 0, {});
      // dye vats and drying cloth
      for (const [vx, vy, c] of [[137.2, 20.2, 0x7a2a4a], [138.2, 20.0, 0x2a4a7a], [139.0, 20.8, 0xb8863a]]) { B.cyl(vx, vy, 0, 0.36, 0.5, 10, T.barrel, { P: { c: 0x7a5a3c }, top: flat(c), inner: 0 }); B.blockC(vx, vy, 0.36); }
      use('laundry', 137.4, 23.2, 0, { len: 2.6, seed: 4 }); }
    // the cobbler's bench
    use('bench', 134.9, 16.0, 0, { len: 1.0, face: 'x' }); B.crate(134.9, 18.2, 0, 0.45); B.sign('x', 17.4, 134.4, 1.6, 0x7a5a3a, 3);

    // the smithy: stone forge, open front, everything dragged out into the yard
    { const s = BB.smithy;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 1, h0: 2.3, base: 'stone', axis: 'x', roof: T.ROOF_BROWN, seed: 88, tint: 0x8a7a6a, plaster: 0xdccfb0,
        fy: [{ k: 'open', x: 0.3, w: 44, h: 54, trim: 0x6a5a4a, lit: true, lamp: false }, win(0.6, { box: false }), door(0.84, { trim: WD })], fx: [win(0.5, { box: false })] });
      B.sign('y', s.x + s.w * 0.7, s.y + s.d, 1.7, 0x4a4a52, 2);
      use('forge', 139.6, 12.9, 0, { face: 'y' }); use('anvil', 138.0, 15.2, 0, {}); use('anvil', 140.9, 16.0, 0, {}); use('grindstone', 136.4, 17.0, 0, {}); use('waterBarrel', 141.9, 14.6, 0, {});
      use('weaponRack', 136.4, 12.6, 0, { kind: 'swords' }); use('weaponRack', 142.6, 16.6, 0, { face: 'x', kind: 'spears', shields: true }); use('armourStand', 136.9, 14.4, 0, {}); use('armour', 142.9, 13.0, 0, {});
      use('shieldWall', 137.0, 12.42, 0, { n: 2, h: 1.9, face: 'y' }); B.sack(141.6, 12.8, 0, 0x4a4648); B.sack(142.0, 13.3, 0, 0x4a4648); B.crate(136.5, 18.6, 0, 0.45);
      use('trough', 143.6, 18.4, 0, { face: 'x' }); fence(143.4, 20.4, 146.6, 20.4); use('horse', 144.6, 19.2, 0, { coat: 'bay', face: '-y' }); use('horse', 145.8, 19.2, 0, { coat: 'grey', face: '-y' }); }

    // the carpenter and the cooper share a yard
    { const s = BB.carpenter;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 1, axis: 'x', seed: 93, plaster: 0xe6d3a6, shutter: 0x4f7a52, roof: T.ROOF_RED, base: 'timber',
        fy: [{ k: 'open', x: 0.28, w: 36, h: 50, trim: WD, lit: true, lamp: false }, win(0.56), door(0.78, { trim: WD })], fx: [win(0.5)] });
      const plank = (x, y, len, n) => { for (let i = 0; i < n; i++) B.box(x + i * 0.02, y + (i % 2) * 0.03, i * 0.07, len, 0.5, 0.06, { side: flat(mul(0xb8935e, 0.8)), top: (u, v) => mul(0xcaa672, 0.9 + h2(Math.floor(u * 32) >> 3, i) * 0.15), noShadow: i > 0 }); B.block(x, y, len, 0.5); };
      plank(144.6, 13.4, 2.2, 5); plank(147.6, 13.2, 1.8, 3);
      // sawhorse with a beam, a half-made wheel, barrels in every state
      B.box(146.6, 16.0, 0.4, 1.6, 0.16, 0.14, { side: flat(0xb8935e), top: flat(0xcaa672) }); for (const u of [146.8, 148.0]) { B.box(u, 15.86, 0, 0.08, 0.08, 0.42, { side: flat(0x6a4a34) }); B.box(u, 16.22, 0, 0.08, 0.08, 0.42, { side: flat(0x6a4a34) }); } B.block(146.6, 15.9, 1.6, 0.4);
      B.barrel(150.0, 13.4); B.barrel(150.6, 13.2); B.barrel(150.3, 13.3, 0.64); B.barrel(151.2, 14.0, 0, 0xa07848); use('cask', 149.4, 15.4, 0, {}); B.crate(149.9, 17.0);
      for (let i = 0; i < 5; i++) B.cyl(151.4 + (i % 2) * 0.3, 15.4 + i * 0.12, 0, 0.3, 0.05 + i * 0.05, 10, flat(0x8a6846), { top: flat(0x6a4c2c), inner: 0.8, noShadow: true }); B.blockC(151.5, 15.6, 0.4); }
    // the potter
    for (let i = 0; i < 7; i++) { const px = 158.6 + (i % 4) * 0.42, py = 13.4 + ((i / 4) | 0) * 0.42; B.cyl(px, py, 0, 0.14, 0.22 + h2(i, 4) * 0.14, 8, flat([0xa8604a, 0x9a5440, 0xb87a5a][i % 3]), { top: flat(0x5a3a2a) }); } B.block(158.4, 13.2, 1.7, 0.9);
    use('shelves', 161.0, 12.9, 0, { w: 1.0 });

    // the green: the old oak, the stocks, the well
    oak(149.2, 28.2, 1.9); use('stoneBench', 147.0, 30.0, 0, {}); use('stoneBench', 150.6, 29.2, 0, { face: 'x' });
    use('stocks', 142.8, 23.1, 0, {}); use('wellRoofed', 154.8, 20.2, 0, {});
    B.cart(155.0, 26.2); use('hayBale', 157.4, 25.4, 0, { n: 3 });
    for (const p of [[135.4, 26.2], [135.4, 30.2], [143.6, 13.0], [152.6, 13.6], [146.4, 23.6], [157.4, 31.6], [165.4, 14.2], [152.6, 36.8]]) lamp(p[0], p[1]);

    // cottage gardens
    use('vegPatch', 134.6, 40.2, 0, { w: 1.6, d: 2.6 }); use('vegPatch', 134.4, 35.0, 0, { w: 1.4, d: 2.0 }); hedge(134.2, 32.8, 3.0, 0.5); tree(131.4, 31.8, { s: 0.75, flowers: T.APPLE, fp: 0.04 });
    use('vegPatch', 141.2, 43.4, 0, { w: 2.4, d: 1.3 }); use('beehive', 145.4, 43.6, 0, {}); use('flowerbed', 148.4, 45.0, 0, { w: 2.2, d: 0.9, kind: 'mixed', edge: 'wood' }); hedge(146.4, 38.6, 0.5, 5.6);
    use('vegPatch', 154.6, 44.6, 0, { w: 2.2, d: 1.3 }); fence(153.6, 46.4, 161.4, 46.4); fence(161.4, 38.2, 161.4, 46.4);
    for (let i = 0; i < 6; i++) { const hx = 159.2 + h2(i, 31) * 1.6, hy = 39.4 + h2(i, 32) * 3; E.blob([hx, hy, 0.1], 0.1, () => [0xe8e0d0, 0x8a5a3c, 0xc98a4a][i % 3]); E.blob([hx + 0.07, hy + 0.05, 0.2], 0.05, () => [0xe8e0d0, 0x8a5a3c, 0xc98a4a][i % 3]); E.blob([hx + 0.1, hy + 0.08, 0.24], 0.022, () => 0xc8322a); }
    use('vegPatch', 163.2, 38.4, 0, { w: 2.4, d: 1.4 }); use('laundry', 163.0, 25.4, 0, { len: 2.2, seed: 9 }); use('wellRoofed', 161.6, 26.6, 0, { r: 0.45 });
    tree(167.6, 32.0, { s: 1.3 }); tree(168.4, 38.6, { s: 1.5, pal: T.LEAF_D, flowers: null, n: 10 }); tree(166.0, 44.6, { s: 1.2, pal: T.LEAF_Y, flowers: null }); tree(138.6, 46.2, { s: 1.2 }); tree(153.2, 46.9, { s: 1.0, flowers: T.BLOSSOM });
    tree(168.6, 14.6, { s: 1.2 }); tree(168.4, 21.0, { s: 1.0, flowers: T.APPLE, fp: 0.04 }); tree(133.2, 46.4, { s: 1.0, flowers: T.BLOSSOM });
    // the toll bar where the Harrow road leaves town
    fence(167.6, 22.6, 167.6, 26.0); fence(167.6, 29.4, 167.6, 32.2); B.box(167.5, 25.9, 0, 0.2, 0.2, 1.1, { side: T.wood, P: { c: 0x6a4a34 } }); B.box(167.55, 26.0, 0.9, 0.1, 3.4, 0.1, { side: (s, t) => (Math.floor(t * 32 / 13) & 1 ? 0xc8503c : 0xeadfc4), noShadow: true });
    for (let i = 0; i < 12; i++) B.bush(136 + h2(i, 21) * 30, 46.6 + h2(i, 22) * 1.0, { s: 0.8 + h2(i, 23) * 0.5, noBlock: true });
    linksOf('smithrow');
  }

  /* ---------------- Mill Lane ---------------- */
  const SY = x => 70.6 + 1.7 * Math.sin((x - 92) * 0.12), BR = [106.1, 108.9];                 // the stream's centre line; the bridge
  const FIELDS = [[97.6, 77.4, 106.6, 89.2], [110.4, 83.4, 129.6, 89.6], [88.6, 83.6, 96.6, 89.6]];
  function mill(a) {
    const b = INNER.mill;
    ground(a, (x, y) => {
      const n = T.fbm(x * 0.6, y * 0.6), ds = Math.abs(y - SY(x)), wob = (T.vn(x * 1.3, y * 0.4) - 0.5) * 0.3;
      if (ds < 1.15 + wob) return ds > 0.95 + wob ? mul(0x4a8a86, 0.9) : T.water(x, y * 0.7);
      if (ds < 1.5 + wob) return (h2(Math.floor(x * 32) >> 1, Math.floor(y * 32) >> 1) < 0.25) ? 0x8f8a84 : T.dirt(x, y);
      if (road(x, y, [[107.5, 47], [107.5, 60], [107.5, 91]], 1.45) || road(x, y, [[107.5, 56.6], [96, 57.6], [95.6, 66]], 1.0) || road(x, y, [[107.5, 76.2], [126, 78.6]], 0.7) || road(x, y, [[107.5, 76.2], [96, 82.6]], 0.6) || road(x, y, [[107.5, 56.4], [124, 56.2]], 0.7)) return T.dirt(x, y);
      if (y < 57.4 && x < 100.4 + (n - 0.5)) return n > 0.5 ? T.dirt(x, y) : T.cobble(x, y);            // the barn yard
      for (const f of FIELDS) if (x > f[0] && x < f[2] && y > f[1] && y < f[3]) { const row = Math.floor(x * 32 / 6), k = Math.floor(x * 32) % 6; if (k === 0) return mul(0x8e7352, 0.9); return mul([0xd9b858, 0xcfae4e, 0xe2c466][(h2(row, Math.floor(y * 16)) * 3) | 0], 0.9 + h2(Math.floor(x * 32), Math.floor(y * 32)) * 0.14); }
      return T.grass(x, y);
    });
    fringe(a);
    for (let x = b[0]; x < b[2]; x += 0.5) { if (x + 0.5 > BR[0] && x < BR[1]) continue; B.block(x, SY(x + 0.25) - 1.0, 0.5, 2.0); }
    // the bridge
    B.box(BR[0], SY(107.5) - 1.9, 0, BR[1] - BR[0], 3.8, 0.07, { side: flat(0x6a4a34), top: (s, t) => T.planks(t, s, 0x9a7650), noShadow: true });
    for (const x of [BR[0] - 0.2, BR[1]]) { B.box(x, SY(107.5) - 1.9, 0, 0.2, 3.8, 0.55, { side: T.facade, P: CS(33, { band: 0 }), top: flat(0xb4ad9e) }); B.block(x, SY(107.5) - 1.9, 0.2, 3.8); }

    for (const h of inArea('mill')) house(h);
    // the tithe barn
    { const s = BB.granary, P0 = { mat: 'stone', seed: 150, tint: 0x9a9082, band: 0, quoin: true };
      B.box(s.x, s.y, 0, s.w, s.d, 2.8, { side: T.facade, noTop: true, Px: Object.assign({}, P0, { feats: [F.slit(0.3, 50), F.slit(0.7, 50)] }), Py: Object.assign({}, P0, { seed: 151, feats: [{ k: 'door', x: 0.5, w: 44, h: 72, trim: 0x8a8070 }, F.slit(0.14, 60), F.slit(0.86, 60)] }) });
      B.gable(s.x, s.y, 2.8, s.w, s.d, 3.6, 'x', { P: { seed: 15 }, tex: thatch, GP: { mat: 'timber', seed: 152, plaster: 0xdccfb0, beam: 0x4d3528, deco: true }, ov: 0.4 });
      B.block(s.x - 0.1, s.y - 0.1, s.w + 0.3, s.d + 0.3);
      use('stack', 96.4, 55.8, 0, { kind: 'sacks' }); use('stack', 91.0, 55.9, 0, { kind: 'sacks', seed: 3 }); B.cart(97.6, 57.6); B.barrel(99.6, 55.4); use('hayBale', 98.4, 55.4, 0, { n: 3 }); }
    // the watermill
    { const s = BB.millhouse, Y1 = s.y + s.d;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 1, h0: 2.9, base: 'stone', axis: 'x', seed: 97, tint: 0x9a9488, plaster: 0xe2d6b8, roof: T.ROOF_BROWN, jetty: 0.1,
        fx: [win(0.2, { box: false }), { k: 'door', x: 0.5, w: 22, h: 50, trim: STN }, win(0.82, { box: false })], fy: [F.slit(0.18, 60), F.slit(0.9, 60)] });
      const R = 1.7, wx = s.x + 3.2, wz = 1.55;
      const wheel = (u, v, q, ua, va) => { const dx = ua - 0.5, dy = va - 0.5, d = Math.hypot(dx, dy) * 2; if (d > 1) return -1; if (d > 0.86) return (Math.floor(Math.atan2(dy, dx) / 0.2618 + 40) & 1) ? 0x5a4030 : 0x7a5a3c; if (d > 0.78) return 0x4a3426; if (d < 0.14) return 0x3a2c22; const an = Math.atan2(dy, dx) / 0.7854; return Math.abs(an - Math.round(an)) * d < 0.05 ? 0x6a4a34 : -1; };
      Q([wx - R, Y1 + 0.5, wz - R], [2 * R, 0, 0], [0, 0, 2 * R], wheel, { n: [0, 1, 0], cut: true }); Q([wx - R, Y1 + 0.9, wz - R], [2 * R, 0, 0], [0, 0, 2 * R], wheel, { n: [0, 1, 0], cut: true });
      for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283, px = wx + Math.cos(an) * R * 0.93, pz = wz + Math.sin(an) * R * 0.93; if (pz < 0.05) continue; B.box(px - 0.06, Y1 + 0.5, pz - 0.05, 0.12, 0.4, 0.1, { side: flat(0x7a5a3c), top: flat(0x9a7650), noShadow: true }); }
      B.box(wx - 0.12, Y1, wz - 0.12, 0.24, 1.0, 0.24, { side: flat(0x4a3426), noShadow: true });
      Village.wheel = { x: wx, y: Y1 + 1.0, z: 0.1 };
      use('stack', 95.2, 62.3, 0, { kind: 'sacks', face: 'x' }); B.sack(95.3, 65.0); B.sack(95.5, 65.5, 0, 0xb89a6a); B.barrel(95.3, 67.4);
      // millstone leaning by the door
      B.cyl(95.4, 66.4, 0, 0.5, 0.16, 12, flat(0x9a968c), { top: (u, v, q, ua, va) => (Math.hypot(ua - 0.5, va - 0.5) < 0.1 ? 0x3a3438 : mul(0xb4b0a4, 0.9 + h2(Math.floor(ua * 16), Math.floor(va * 16)) * 0.15)) }); B.blockC(95.4, 66.4, 0.5); }

    // washing place, orchard, bees, pond
    use('laundry', 96.8, 68.3, 0, { len: 2.2, seed: 2 }); use('laundry', 110.6, 67.6, 0, { len: 2.2, seed: 6 }); B.basket(102.9, 69.0, 0, 6, 0.2); B.basket(101.5, 68.6, 0, 6, 0.2);
    for (let i = 0; i < 8; i++) { const x = 113.6 + (i % 4) * 3.3, y = 59.6 + ((i / 4) | 0) * 4.0; if (!use('orchardTree', x, y, 0, { seed: i + 2, kind: ['apple', 'pear', 'plum', 'apple'][i % 4], blossom: i % 3 === 0 })) tree(x, y, { s: 0.9, flowers: T.APPLE, fp: 0.04 }); }
    fence(111.6, 57.6, 128.4, 57.6, { gap: [117.0, 118.6] }); fence(111.6, 57.6, 111.6, 66.8);
    use('beehive', 126.2, 58.6, 0, {}); use('beehive', 126.6, 59.9, 0, {}); use('beehive', 126.0, 61.2, 0, {});
    use('pond', 101.8, 58.8, 0, { w: 3.2, d: 2.2 }); use('vegPatch', 104.2, 63.0, 0, { w: 1.4, d: 2.4 }); use('dovecote', 105.4, 60.4, 0, {});
    // across the water: strips of wheat, stooks, a scarecrow
    for (const p of [[99.6, 80.2], [101.8, 83.4], [104.4, 79.4], [100.8, 86.6], [104.6, 85.4], [112.6, 85.2], [116.4, 87.6], [119.6, 85.0], [124.2, 87.8], [127.6, 85.4], [90.2, 86.4], [94.2, 85.2]]) stook(p[0], p[1], 0.9 + h2(p[0] | 0, 3) * 0.3);
    use('dummy', 122.4, 86.4, 0, {}); use('hayBale', 109.6, 80.6, 0, { n: 3 }); B.cart(110.0, 86.0);
    use('vegPatch', 113.4, 82.0, 0, { w: 2.2, d: 1.2 }); use('vegPatch', 121.0, 84.6, 0, { w: 2.2, d: 1.0 }); use('vegPatch', 94.6, 82.2, 0, { w: 2.2, d: 1.0 });
    fence(110.4, 82.8, 110.4, 89.6); fence(97.2, 77.2, 97.2, 82.0);
    oak(123.6, 74.0, 1.6); tree(127.4, 78.4, { s: 1.2 }); tree(90.0, 74.6, { s: 1.3, pal: T.LEAF_Y, flowers: null }); tree(103.6, 74.6, { s: 1.0, flowers: T.BLOSSOM }); tree(128.0, 66.0, { s: 1.3, pal: T.LEAF_D, flowers: null, n: 10 });
    tree(126.4, 51.0, { s: 1.2 }); tree(110.6, 52.0, { s: 0.85, flowers: T.APPLE, fp: 0.04 }); tree(115.8, 73.0, { s: 1.0 }); tree(128.4, 89.0, { s: 1.2 });
    for (let i = 0; i < 26; i++) { const x = 89 + h2(i, 41) * 40, y = SY(x) + (i & 1 ? 1.5 : -1.5) + (h2(i, 42) - 0.5) * 0.3; if (x > BR[0] - 0.8 && x < BR[1] + 0.8) continue; if (x < 96 && !(i & 1)) continue; B.bush(x, y, { s: 0.6 + h2(i, 43) * 0.4, noBlock: true, pal: i % 3 ? T.LEAF_G : T.LEAF_Y, flowers: i % 4 ? null : undefined }); }
    for (const p of [[106.0, 51.6], [109.2, 57.6], [105.6, 69.6], [109.4, 75.0], [97.4, 61.2], [118.0, 56.4]]) lamp(p[0], p[1]);
    linksOf('mill');
  }

  /* =====================================================================================
   * Areas, the gate, and the bits of animation the castle runtime does not do (smoke, flags, mill race)
   * ===================================================================================== */
  Village.define = function () {
    const add = (id, name, short, blurb, bounds, spawn, build) => Castle.add(id, { name, short, blurb, bounds, spawn, village: true, open: null, light: null, shadow: { sms: 20 }, build });
    add('market', 'Underwall · Market Square', 'Market Square', 'The town under the east wall of Harrow Keep. Stalls round the market cross, the Boar\'s Regret, the bakery and St Osric\'s shrine.', [88.4, 6, 132, 52, 12.4], [95, 28, 0], market);
    add('smithrow', "Underwall · Smith's Row", "Smith's Row", 'Where things get made: the smithy, the carpenter and cooper, the weavers, and the green with its oak and its stocks.', [126.6, 4, 172, 50, 9.4], [132, 28, 0], smithrow);
    add('mill', 'Underwall · Mill Lane', 'Mill Lane', 'The tithe barn, the mill on the Harrow brook, the washing place, the orchard, and the wheat strips over the bridge.', [86, 46.6, 132, 92, 9.4], [107.5, 52, 0], mill);
    // open the east gatehouse: the bailey gets a portal only when the town is loaded
    const bl = Castle.areas.bailey;
    if (bl && !bl._town) { const ob = bl.build, G = Village.GATE; bl._town = true; bl.build = function (a) { ob(a); Kit.portal(G.bailey[0], G.bailey[1], 0, { to: 'market', at: 'gate', name: 'gate', label: 'Underwall', r: 0.55, ex: G.baileyArr[0], ey: G.baileyArr[1] }); }; }
    Castle.on('draw', fx);
  };
  function fx(t) {
    const api = Castle.api, a = api && api.cur(); if (!a || !a.village) return;
    const night = E.light.night && E.light.lampScale > 0.8, col = night ? 0x4a4a62 : 0xdcd6d0, col2 = night ? 0x3a3a52 : 0xbeb8b4;
    for (let s = 0; s < B.smokes.length; s++) { const m = B.smokes[s];
      for (let i = 0; i < 6; i++) { const u = (t * 0.14 + i / 6 + s * 0.13) % 1, z = m[2] + u * 3.0, x = m[0] + u * u * 1.6 + Math.sin(t * 0.7 + i) * 0.1, y = m[1] - u * u * 0.8, sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z)), r = (3 + u * 8) * (u > 0.75 ? (1 - u) * 4 : 1), d = x + y + z + 1, dens = 1 - u;
        for (let dy = -Math.ceil(r); dy <= r; dy++) for (let dx = -Math.ceil(r); dx <= r; dx++) { const dd = dx * dx + dy * dy; if (dd > r * r) continue; if (dd > r * r * 0.45 && (((sx + dx) >> 1) + ((sy + dy) >> 1) & 1) && dens < 0.75) continue; if (dd > r * r * 0.8 && dens < 0.45) continue; E.px(sx + dx, sy + dy, d, (dx + dy) < 0 ? col : col2); } } }
    for (const f of B.flags) { const pole = f.pole || 0.8, sx = Math.round(E.sx(f.x, f.y)), syB = Math.round(E.sy(f.x, f.y, f.z)), syT = Math.round(E.sy(f.x, f.y, f.z + pole)), d = f.x + f.y + f.z + 1, L = E.lightAt(f.x, f.y, f.z);
      for (let y = syT; y <= syB; y++) { E.px(sx, y, d, 0x5a5058); E.px(sx + 1, y, d, 0x3a3038); }
      for (let c = 2; c <= 25; c++) { const ph = t * 5 - c * 0.32 + f.x, off = Math.round(Math.sin(ph) * 2.6 * c / 25), sl = Math.cos(ph), hgt = c > 19 ? 14 - (c - 19) : 14;
        for (let r = 0; r < hgt; r++) { let cc = (r === 6 || r === 7 || c === 10 || c === 11) ? (f.c2 || 0xf4e8c0) : f.c; cc = mul(cc, (sl > 0.3 ? 1.12 : sl < -0.3 ? 0.78 : 0.95)); E.px(sx + c, syT + r + off + (c > 19 ? (c - 19) >> 1 : 0), d, (Math.min(255, (cc >> 16 & 255) * L[0]) << 16) | (Math.min(255, (cc >> 8 & 255) * L[1]) << 8) | (Math.min(255, (cc & 255) * L[2]) | 0)); } } }
    if (a.id === 'mill' && Village.wheel) { const w = Village.wheel, c1 = night ? 0x9ab8e0 : 0xffffff, c2 = night ? 0x6a8ac0 : 0xcfeef6, fl = Math.floor(t * 9);
      for (let i = 0; i < 46; i++) { const x = w.x - 1.2 + h2(i, fl) * 2.6, y = w.y - 0.5 + h2(i + 9, fl) * 0.9, z = w.z + h2(i + 5, fl) * 0.3, sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z)); E.px(sx, sy, x + y + z + 0.4, c1); if (i & 1) E.px(sx + 1, sy, x + y + z + 0.4, c2); } }
  }
})();
