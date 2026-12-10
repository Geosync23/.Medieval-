'use strict';
/*
 * Underwall: the hill town under the east wall of Harrow Keep.  (The flat town it replaced is kept as
 * village_v1.js / townfolk_v1.js / village_v1.html.)
 *
 * THE PLAN
 * The castle stands on the crown of the hill, at the back of the view (low x and y); the town steps down from
 * its east gate to the river Harrow.  In this map x runs down the page and y across it; on the screen the eye
 * looks from the bottom right corner of it toward the keep (v marks a road between two districts):
 *
 *             y -38 .. 6                 y 6 .. 48                      y 48 .. 90
 *                                 +------------------------+     +----------------------+
 *   x  88                         | MARKET SQUARE  (top)   |     | MILL LANE            |
 *      ..       HARROW KEEP  ===gate  wall walk z 3.2      |--v--| tithe barn    z 3.2  |
 *      130      (bailey)          | tavern terrace z 1.6   |     | mill, wheel   z 1.6  |
 *                                 | square, cross  z 0     |     | brook, fields z 0    |
 *                                 +-----------v------------+     +----------v-----------+
 *   x 130                         | SMITH'S ROW            |     | TANNERS' ROW, QUAY   |
 *      ..                         | weavers' bank  z 3.2   |     | tanners' row  z 3.2  |
 *      170                        | the Row        z 1.6   |     | pits, ropewalk z 1.6 |
 *                                 | green, stocks  z 0     |     | quay, river   z 0    |
 *        +--------------------+   +-----------v------------+     +----------------------+
 *   x 170| ALL HALLOWS        |   | HIGH STREET            |     | FAIR GREEN           |
 *      ..| church      z 3.6  |-v-| Guildhall row  z 4.8   |--v--| windmill knoll z 3.2 |
 *      212| back lane  z 1.8  |   | shops          z 3.2   |     | Longacre farm  z 1.6 |
 *        | churchyard  z 0    |   | cheap, conduit z 1.6   |     | fair field     z 0   |
 *        +--------------------+   | East Gate, river z 0   |     +----------------------+
 *                                 +------------------------+
 *
 * So the town is not a block: it is an L of three steps from the castle gate (Market, Smith's Row, High Street)
 * with two arms falling away to the water (Mill Lane to the Quay; the Fair Green), and All Hallows on its own
 * height behind the High Street.  Every district is a polygon (TERR[id].out), never a rectangle: woodland fills
 * what the outline leaves, behind and beside it at the height of the nearest terrace.
 *
 * Height is real.  Each district has two to four terraces 1.6 apart (All Hallows 1.8), held by retaining walls
 * and joined only by flights of steps (TERR[id].tiers and .stairs); the nav grid of castle.js carries the
 * heights, so the king and the citizens climb them.  The engine shows only faces that look toward +x, +y and
 * up, so the ground may only fall toward +x and +y: high at the back, low in front.  Things are placed in
 * plan and lifted afterwards to the terrace they stand on (onHill / lift, below).
 *
 * Seven outdoor areas of the Castle runtime, in the castle's own coordinates (site.js):
 *   market 5.9M px   smithrow 5.8M   mill 5.8M   highst 6.0M   quay 5.9M   church 6.1M   green 5.9M
 * (town_life.js adds an eighth, the inside of the Boar's Regret, on the tavern's own footprint.)
 *
 * Village.define() must be called AFTER Site.define().  It registers the areas and opens the gatehouse: a
 * portal is added to the bailey from here, so hd/castle.html (which does not load this file) keeps its gate.
 *
 * Everything townfolk.js needs to know about the town is plain data, available before anything is baked:
 *   Village.B[id]      buildings: { id, area, kind, name, x, y, w, d, face, door: [x, y], cap, fl }
 *   Village.SPOTS[key] { area, pts: [[x, y, fx, fy], ...], loose }   places to stand out of doors
 *   Village.STALLS     the market stalls: { id, name, kind, keeper: [x, y, fx, fy], cust: [[x, y, fx, fy], ...] }
 *   Village.LINKS      the roads between the areas
 *   Village.TERR[id]   the hill: outline, terraces, flights of steps      Village.height(id, x, y)
 *   Village.look       how the realm fares (set by Village.dress in town_life.js); only the smoke is read here
 *
 * Note: lift() has to learn which engine primitives a builder made, and engine.js keeps that list private, so
 * it watches Array.prototype.push for the length of the call and restores it. An E.prims() accessor in
 * engine.js would let this go.
 */
const Village = { B: {}, SPOTS: {}, STALLS: [], LINKS: [], AREAS: ['market', 'smithrow', 'mill', 'highst', 'quay', 'church', 'green'] };
(function () {
  const h2 = E.h2, norm = E.norm, mul = T.mul, CS = Kit.CS, F = Site.feat;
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
    // --- High Street: the north side, the low shops opposite, Cheap Lane behind
    ['guildhall', 'highst', 'hall', 'the Guildhall', 171.2, 11.2, 8.0, 6.8, 'y', 0.5, 2, 2],
    ['apoth', 'highst', 'shop', "the apothecary's", 180.0, 12.2, 5.4, 5.8, 'y', 0.3, 2, 4],
    ['draper', 'highst', 'shop', "the draper's house", 190.0, 11.6, 5.6, 6.4, 'y', 0.7, 3, 6],
    ['packhorse', 'highst', 'tavern', 'the Packhorse', 196.4, 11.0, 7.0, 7.0, 'y', 0.5, 2, 6],
    ['saddler', 'highst', 'lowshop', "the saddler's", 172.4, 25.8, 4.6, 4.8, 'x', 0.5, 0, 4],
    ['goldsmith', 'highst', 'lowshop', "the goldsmith's", 179.0, 25.8, 4.4, 4.8, 'x', 0.5, 0, 3],
    ['shambles', 'highst', 'lowshop', 'the shambles', 191.0, 25.8, 4.6, 4.8, 'x', 0.5, 0, 4],
    ['hc1', 'highst', 'cottage', 'the cottage on Cheap Lane', 173.0, 39.6, 4.6, 4.2, 'y', 0.5, 0, 4],
    ['hc2', 'highst', 'cottage', "the candle-maker's cottage", 180.2, 40.6, 4.6, 4.2, 'y', 0.4, 0, 4],
    ['lodge', 'highst', 'house', 'the gate lodge', 196.6, 38.4, 4.6, 4.6, 'x', 0.5, 1, 4],
    // --- Tanners' Row and the quay
    ['tannery', 'quay', 'tannery', 'the tannery', 131.6, 50.2, 6.6, 5.4, 'y', 0.7, 1, 5],
    ['currier', 'quay', 'house', "the currier's", 139.4, 50.4, 4.8, 5.0, 'y', 0.4, 1, 4],
    ['q1', 'quay', 'house', "the tall house on Tanners' Row", 145.6, 50.2, 4.8, 5.2, 'y', 0.5, 2, 6],
    ['ropewalk', 'quay', 'ropewalk', 'the ropewalk', 154.2, 50.4, 11.6, 3.4, 'y', 0.12, 0, 2],
    ['q2', 'quay', 'cottage', "the netmaker's cottage", 166.6, 58.4, 4.4, 4.2, 'y', 0.5, 0, 4],
    ['warehouse', 'quay', 'warehouse', 'the wool warehouse', 155.0, 62.4, 8.4, 6.0, 'y', 0.5, 1, 0],
    ['eelpot', 'quay', 'tavern', 'the Eel Pot', 165.0, 67.4, 5.4, 5.0, 'y', 0.4, 1, 4],
    ['q3', 'quay', 'cottage', "the fisherman's cottage", 131.2, 72.2, 4.4, 4.0, 'y', 0.5, 0, 4],
    ['q4', 'quay', 'cottage', 'the cottage by the brook mouth', 137.2, 72.8, 4.2, 3.6, 'y', 0.5, 0, 4],
    ['q5', 'quay', 'cottage', 'the cottage on the quay', 147.4, 70.6, 3.6, 3.8, 'y', 0.5, 0, 3],
    // --- All Hallows and the Back Lanes
    ['church', 'church', 'church', "All Hallows' church", 175.0, -30.0, 7.6, 15.0, 'y', 0.5, 0, 0],
    ['vicarage', 'church', 'house', 'the rectory', 186.6, -33.6, 5.4, 5.4, 'y', 0.5, 1, 3],
    ['almshouse', 'church', 'almshouse', 'the almshouse', 193.2, -33.4, 12.0, 4.6, 'y', 0.5, 0, 6],
    ['sexhut', 'church', 'cottage', "the gravedigger's hut", 171.6, -3.6, 3.4, 3.2, 'x', 0.5, 0, 2],
    ['b1', 'church', 'cottage', 'the first hovel on Back Lane', 192.6, -21.4, 3.8, 3.6, 'y', 0.5, 0, 4],
    ['b2', 'church', 'cottage', 'the hovel with the patched roof', 197.4, -21.8, 3.8, 3.6, 'y', 0.5, 0, 4],
    ['b3', 'church', 'cottage', 'the last hovel on Back Lane', 202.4, -21.2, 3.8, 3.6, 'y', 0.5, 0, 3],
    ['b4', 'church', 'cottage', 'the leaning cottage', 193.6, -13.2, 3.8, 3.6, 'y', 0.5, 0, 4],
    ['b5', 'church', 'cottage', 'the cottage behind the midden', 198.8, -12.8, 4.0, 3.6, 'y', 0.5, 0, 3],
    // --- the Fair Green and the farms
    ['windmill', 'green', 'mill', 'the windmill', 174.2, 52.0, 2.8, 2.8, 'y', 0.5, 0, 2],
    ['farm1', 'green', 'house', 'Longacre farm', 197.0, 50.0, 6.0, 5.4, 'y', 0.4, 1, 6],
    ['barn1', 'green', 'barn', 'the great barn at Longacre', 204.4, 50.2, 6.6, 6.6, 'y', 0.5, 0, 0],
    ['farm2', 'green', 'house', 'Brook End farm', 171.4, 60.6, 5.4, 5.6, 'x', 0.5, 1, 6],
    ['byre', 'green', 'barn', 'the byre at Brook End', 171.4, 67.6, 5.0, 4.4, 'x', 0.5, 0, 0],
    ['g1', 'green', 'cottage', "the shepherd's cottage", 175.4, 80.6, 4.4, 4.0, 'y', 0.5, 0, 4],
    ['g2', 'green', 'cottage', "the hayward's cottage", 205.0, 71.4, 4.4, 4.0, 'y', 0.5, 0, 4],
    ['g3', 'green', 'cottage', 'the cottage by the fair field', 196.4, 82.0, 4.4, 4.0, 'y', 0.5, 0, 4],
  ];
  TABLE.forEach((r, i) => {
    const b = { id: r[0], area: r[1], kind: r[2], name: r[3], x: r[4], y: r[5], w: r[6], d: r[7], face: r[8], dx: r[9], fl: r[10], cap: r[11], seed: i * 7 + 3 };
    b.door = b.face === 'y' ? [b.x + b.dx * b.w, b.y + b.d + 0.9, 0, -1] : [b.x + b.w + 0.9, b.y + b.d - b.dx * b.d, -1, 0];
    Village.B[b.id] = b;
  });
  // ways out of town: people who work elsewhere leave by these and are not seen until they come back
  for (const o of [['out_keep', 'market', 'Harrow Keep', 93.0, 28.0], ['out_east', 'highst', 'the Harrow road', 211.2, 22.0], ['out_south', 'mill', 'the south fields', 107.5, 89.3]]) Village.B[o[0]] = { id: o[0], area: o[1], kind: 'out', name: o[2], door: [o[3], o[4], 0, 1], cap: 0 };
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

  const SP = Village.SPOTS, spots = (key, area, pts, loose) => { SP[key] = { area, pts, loose: loose === true ? 0.7 : loose || 0 }; };
  // once the outlines are known, anything left standing outside its district is walked back in (Village.settle, below)    // loose = how far people may stand from the exact spot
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
  spots('m_garden', 'market', [[93.0, 46.8, 0, -1], [124.0, 44.2, -1, 0], [102.0, 48.6, 0, -1], [128.0, 39.4, -1, 0]], true);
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

  // ---- high street
  spots('hall_front', 'highst', [[174.0, 19.2, 0, 1], [176.4, 19.3, 0, 1]]);
  spots('apoth_front', 'highst', [[183.6, 19.0, 0, 1], [181.0, 19.4, 0, -1]]);
  spots('draper_front', 'highst', [[191.6, 19.9, 0, 1], [194.6, 19.2, 0, -1]]);
  spots('pack_out', 'highst', [[197.2, 20.8, 0, -1], [198.4, 20.8, 0, -1], [201.0, 20.8, 0, -1], [202.0, 20.9, 0, -1], [199.6, 20.0, 0.5, 1], [199.9, 21.7, 0, -1]]);
  spots('pack_serve', 'highst', [[199.5, 18.5, 0, 1], [199.7, 22.0, 0, -1]]);
  spots('saddle', 'highst', [[178.3, 26.7, -1, 0.3], [178.2, 29.6, -1, -0.2]]);
  spots('gold_front', 'highst', [[184.7, 26.9, -1, 0.3]]);
  spots('shambles_front', 'highst', [[196.6, 26.9, -1, 0], [196.7, 29.3, -1, 0]]);
  spots('ostler', 'highst', [[200.9, 27.0, 0, 1], [201.0, 29.3, -1, 0]]);
  spots('candle', 'highst', [[183.3, 46.7, 1, -0.3]]);
  spots('eastgate', 'highst', [[202.5, 20.7, -1, 0.2], [202.5, 23.4, -1, -0.2]]);
  spots('h_green', 'highst', [[182.3, 22.6, -1, 0], [180.4, 24.1, 0, -1], [178.9, 22.2, 1, 0], [181.8, 20.9, -0.6, 0.7], [179.4, 23.8, 0.7, -0.7]], 0.5);
  spots('h_well', 'highst', [[182.1, 23.5, -1, -0.4], [179.0, 21.3, 1, 0.5], [180.6, 20.7, 0, 1]], 0.4);
  spots('h_bench', 'highst', [[185.2, 19.5, 0, 1], [185.9, 19.5, 0, 1], [175.8, 24.3, 0, -1], [176.8, 24.3, 0, -1], [192.8, 24.3, 0, -1], [186.0, 24.2, 0, -1]]);
  spots('h_play', 'highst', [[184.0, 22.0, 1, 0], [190.6, 21.6, 0, 1], [176.6, 21.4, 1, 1], [195.0, 23.0, -1, 0], [188.0, 31.0, 0, 1], [188.2, 37.6, 1, 0], [178.0, 35.6, 1, 0], [194.0, 35.4, -1, 0]], true);
  spots('h_garden', 'highst', [[176.6, 46.6, 0, -1], [185.8, 44.6, -1, 0], [193.4, 46.6, 0, -1], [189.8, 44.0, 1, 0], [199.6, 45.6, 0, -1]], true);
  spots('h_patrol', 'highst', [[173.0, 22.4, 1, 0], [184.0, 23.2, 1, 0], [192.0, 21.4, 1, 0], [201.4, 22.0, 1, 0], [188.0, 30.0, 0, 1], [188.0, 40.0, 0, 1], [180.0, 35.6, -1, 0], [197.0, 35.4, 1, 0]]);
  spots('h_browse', 'highst', [[182.6, 20.0, 0, -1], [192.6, 20.4, 0, -1], [185.0, 28.0, -1, 0], [197.0, 28.0, -1, 0], [178.4, 28.2, -1, 0], [175.2, 19.8, 0, -1]], 0.5);
  // ---- the quay
  spots('tanpits', 'quay', [[134.1, 60.3, -0.5, -0.7], [136.3, 60.3, 0.5, 0.7], [138.6, 60.4, -1, 0.2], [134.1, 62.9, 0, -1]]);
  spots('hides', 'quay', [[133.3, 66.1, 0, -1], [136.6, 66.5, 0, -1], [139.9, 66.1, 0, -1]]);
  spots('ropewalk', 'quay', [[156.4, 56.6, 0, -1], [162.6, 56.8, 0, -1], [167.6, 56.9, 0, -1]]);
  spots('nets', 'quay', [[158.5, 75.7, 0, -1], [161.7, 75.9, 0, -1], [167.2, 65.8, 0, -1]]);
  spots('jetty', 'quay', [[153.7, 85.9, 0, 1], [163.1, 84.9, 0, 1], [153.7, 83.6, 1, 0], [163.1, 83.0, -1, 0]]);
  spots('crane', 'quay', [[157.7, 78.9, 0.5, 1], [159.8, 79.3, -0.5, 1]]);
  spots('ware_front', 'quay', [[158.2, 70.0, 0.3, 1], [160.4, 70.2, -0.3, -1], [158.8, 71.0, 0, -1]]);
  spots('eel_out', 'quay', [[165.6, 76.7, 0, -1], [166.8, 76.7, 0, -1], [168.2, 75.0, -1, 0], [164.3, 75.0, 1, 0]]);
  spots('eel_serve', 'quay', [[168.6, 73.4, 0, 1]]);
  spots('smoke', 'quay', [[149.9, 64.6, -1, 0]]);
  spots('q_wash', 'quay', [[134.0, 71.1, 0, -1], [135.6, 71.2, 0, -1], [136.9, 71.5, 0, -1]]);
  spots('q_green', 'quay', [[149.6, 78.0, 0, 1], [154.6, 78.2, 0, 1], [163.6, 78.6, 0, 1], [167.6, 78.8, 0, 1], [160.2, 77.4, -1, 0], [151.6, 76.2, 1, 0]], 0.6);
  spots('q_well', 'quay', [[151.2, 68.0, -1, 0], [149.9, 69.0, 0, -1], [148.8, 67.6, 1, 0]], 0.3);
  spots('q_bench', 'quay', [[150.4, 81.1, 0, 1], [155.3, 81.1, 0, 1], [167.2, 81.1, 0, 1], [169.6, 81.1, 0, 1]]);
  spots('q_play', 'quay', [[142.0, 78.4, 1, 0], [149.0, 76.0, 0, 1], [155.6, 76.4, 1, 1], [163.6, 78.0, -1, 0], [152.2, 64.0, 0, 1], [152.2, 57.4, 0, 1], [144.4, 66.0, 1, 0], [134.6, 78.0, 1, 0]], true);
  spots('q_garden', 'quay', [[130.9, 78.2, 0, -1], [142.4, 76.6, -1, 0], [168.6, 65.0, 0, -1], [164.8, 61.0, 1, 0], [144.6, 57.8, 0, -1], [170.6, 76.0, 0, -1]], true);
  spots('q_patrol', 'quay', [[133.0, 78.6, 1, 0], [143.0, 78.7, 1, 0], [150.0, 79.0, 1, 0], [160.0, 78.4, 1, 0], [168.0, 79.2, -1, 0], [152.2, 70.0, 0, -1], [152.2, 60.0, 0, -1], [152.2, 52.6, 0, 1]]);
  // ---- All Hallows
  spots('church_out', 'church', [[178.8, -12.6, 0, -1], [177.4, -12.0, 0.2, -1], [180.2, -12.0, -0.2, -1], [178.2, -10.8, 0, -1], [179.8, -10.6, 0, -1], [176.4, -11.0, 0.4, -1], [181.6, -10.8, -0.4, -1], [178.8, -9.4, 0, -1], [183.0, -12.4, -0.6, -1], [182.4, -9.6, -0.5, -1], [176.0, -12.8, 0.5, -1], [180.8, -8.8, -0.2, -1]], 1.0);
  spots('church_step', 'church', [[180.3, -13.5, -0.4, 1]]);
  spots('graves', 'church', [[176.4, -5.9, 0, -1], [183.4, -3.5, 0, -1], [178.4, -1.1, 0, -1], [183.6, 1.3, 0, -1]]);
  spots('vic_front', 'church', [[190.4, -26.4, -0.5, 1]]);
  spots('alms_front', 'church', [[195.2, -27.3, 0, 1], [197.0, -27.3, 0, 1], [201.8, -27.3, 0, 1], [203.6, -27.3, 0, 1], [198.0, -26.6, 0, 1]]);
  spots('backlane', 'church', [[195.8, -15.9, 0, 1], [200.4, -16.2, 0, -1], [205.6, -15.8, -1, 0], [197.2, -7.4, 0, 1], [203.4, -7.6, 0, -1], [208.6, -10.6, -1, 0]], 0.5);
  spots('midden', 'church', [[208.2, -5.4, 1, 0.3]]);
  spots('c_gate', 'church', [[187.0, 4.5, 1, 0.3]]);
  spots('c_well', 'church', [[191.9, -12.2, -1, 0], [190.4, -11.2, 0, -1], [189.6, -13.7, 0.6, 0.7]], 0.3);
  spots('c_green', 'church', [[182.6, -5.9, -1, 0.5], [181.0, -3.4, 0, -1], [179.4, -5.9, 1, 0.5], [182.4, -3.6, -0.7, -0.7]]);
  spots('c_bench', 'church', [[184.4, -8.6, -1, 0.3], [176.2, -8.6, 0.4, -1], [191.8, -3.0, -1, 0], [186.0, -12.2, -1, 0.2]]);
  spots('c_play', 'church', [[188.4, -6.0, 0, 1], [190.6, -17.6, 1, 0], [200.0, -16.4, 1, 0], [196.6, -8.0, -1, 0], [204.0, -8.0, 1, 0], [188.2, 0.6, 0, 1], [193.6, -0.8, 1, 0]], true);
  spots('c_garden', 'church', [[193.2, -24.6, 0, -1], [204.0, -24.4, 0, -1], [207.6, -27.0, -1, 0], [198.0, 0.8, 0, 1], [203.0, 1.2, 0, 1]], 0.5);
  spots('c_patrol', 'church', [[188.0, 2.0, 0, -1], [188.4, -8.0, 0, -1], [189.2, -20.0, 0, -1], [196.0, -27.0, 1, 0], [204.0, -27.2, 1, 0], [200.0, -16.2, 1, 0], [206.0, -7.8, 1, 0], [181.0, -11.4, -1, 0]]);
  // ---- the fair green
  const BCUST = [[181.4, 60.2], [185.2, 59.8], [190.9, 59.8], [194.6, 60.2]];
  spots('booths', 'green', [].concat(...BCUST.map(b => [[b[0] + 0.7, b[1] + SD + 0.75, 0, -1], [b[0] + 1.9, b[1] + SD + 0.8, 0, -1], [b[0] + 1.3, b[1] + SD + 1.5, 0, -1]])), 0.5);
  spots('booth_keep', 'green', BCUST.map(b => [b[0] + SW + 0.55, b[1] + SD * 0.75, -1, 0.3]));
  spots('stage', 'green', [[182.7, 73.6, 0, 1]]);
  spots('stage_see', 'green', [[181.6, 74.6, 0.3, -1], [182.8, 74.9, 0, -1], [184.0, 74.6, -0.3, -1], [183.4, 75.6, 0, -1]], 0.5);
  spots('butts', 'green', [[199.85, 69.4, 0, -1], [202.05, 69.2, 0, -1]]);
  spots('pens', 'green', [[182.3, 81.2, 0, -1], [186.4, 78.2, -1, 0]]);
  spots('fold', 'green', [[202.2, 80.6, 1, 0], [206.0, 84.2, 0, -1]]);
  spots('windmill', 'green', [[177.8, 56.9, -1, -0.6], [174.4, 56.6, 0.4, -1]]);
  spots('farmyard1', 'green', [[198.6, 57.4, 0.5, 1], [202.4, 57.2, -0.5, 1], [206.0, 58.8, 0.5, -1]]);
  spots('farmyard2', 'green', [[178.4, 64.8, -1, 0], [178.6, 68.6, -1, 0.2]]);
  spots('g_fields', 'green', [[188.4, 84.4, 1, 0], [191.6, 86.2, 0, 1], [193.6, 83.6, -1, 0], [204.6, 86.4, 1, 0], [208.6, 87.8, 0, 1], [181.0, 51.8, 1, 0], [183.6, 54.2, 0, 1], [180.0, 53.6, -1, 0], [206.6, 88.4, 1, 0], [189.8, 88.2, 0, 1], [172.4, 77.0, 1, 0]], 1.2);
  spots('g_green', 'green', [0, 1, 2, 3, 4, 5].map(i => [188 + Math.cos(i * 1.047 + 0.3) * 2.0, 66.6 + Math.sin(i * 1.047 + 0.3) * 2.0, -Math.cos(i * 1.047 + 0.3), -Math.sin(i * 1.047 + 0.3)]), 0.6);
  spots('g_well', 'green', [[180.3, 74.4, -1, 0], [177.8, 76.3, 0, -1], [175.5, 74.4, 1, 0]], 0.3);
  spots('g_bench', 'green', [[186.6, 72.5, 0, -1], [190.4, 64.3, 0, -1], [185.6, 64.5, 0, -1]]);
  spots('g_play', 'green', [[188.0, 62.6, 0, 1], [184.6, 66.6, 1, 0], [191.6, 66.6, -1, 0], [188.0, 71.6, 0, -1], [196.6, 74.6, 1, 0], [186.6, 75.0, -1, 0], [194.0, 58.2, 1, 0], [181.6, 58.2, -1, 0]], true);
  spots('g_garden', 'green', [[196.2, 52.6, -1, 0], [181.6, 86.0, 0, -1], [201.0, 85.4, 0, -1], [208.0, 76.8, 0, -1], [180.0, 59.8, 0, -1]], 0.5);
  spots('g_patrol', 'green', [[188.0, 52.0, 0, 1], [188.0, 62.8, 0, 1], [184.4, 66.6, -1, 0], [191.8, 66.8, 1, 0], [188.6, 76.0, 0, 1], [198.0, 76.8, 1, 0], [180.4, 69.4, -1, 0], [200.0, 60.6, 1, 0]]);

  // the roads between the areas: [areaA, portal in A [x, y], arrival in A [x, y], areaB, portal in B, arrival in B, names]
  Village.LINKS = [
    { a: 'market', pa: [129.3, 28.0], aa: [127.9, 28.0], b: 'smithrow', pb: [129.3, 28.0], ab: [130.9, 28.0], name: 'east' },
    { a: 'market', pa: [107.5, 49.3], aa: [107.5, 47.9], b: 'mill', pb: [107.5, 49.3], ab: [107.5, 50.8], name: 'south' },
    { a: 'smithrow', pa: [169.3, 27.6], aa: [167.9, 27.6], b: 'highst', pb: [170.7, 27.6], ab: [172.1, 27.6], name: 'high' },
    { a: 'highst', pa: [188.0, 6.7], aa: [188.0, 8.1], b: 'church', pb: [188.0, 5.3], ab: [188.0, 3.9], name: 'church' },
    { a: 'highst', pa: [188.0, 47.3], aa: [188.0, 45.9], b: 'green', pb: [188.0, 48.7], ab: [188.0, 50.1], name: 'green' },
    { a: 'mill', pa: [129.3, 78.6], aa: [127.9, 78.6], b: 'quay', pb: [130.7, 78.6], ab: [132.1, 78.6], name: 'quay' },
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
  // street lamps: Village.look.lamps (0..1) of them are lit; the rest stand dark until the district is next baked
  const lamp = (x, y) => { const L = E.lights(), n0 = L.length, lk = Village.look; B.lamp(x, y); if (lk && lk.lamps < 1 && h2(Math.round(x * 7), Math.round(y * 7)) > lk.lamps) { L.length = n0; if (Village.dark[Village._bid]) Village.dark[Village._bid].push([x, y]); } };
  Village.dark = {};      // per district: the lamps left unlit at its last bake (town_life.js draws their glass dark)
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
    const blob = (u, v, z, r, c, c2) => EB(P(u, v, z), r, (dx, dy) => (dx + dy < -0.4 ? (c2 || mul(c, 1.2)) : c), { f: E.F_NOAO }), cyl = (u, v, z, r, h, c, ct) => { const p = P(u, v, z); B.cyl(p[0], p[1], p[2], r, h, 8, flat(c), { top: flat(ct || mul(c, 1.15)), noShadow: true }); };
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
  const woodpile = (x, y, n, face) => { for (let r = 0; r < 3; r++) for (let i = 0; i < n - r; i++) { const u = i * 0.2 + r * 0.1; if (face === 'x') B.cyl(x + 0.5, y + u + 0.1, 0.1 + r * 0.17, 0.1, 0.02, 6, flat(0x6a4a34), {}); EB(face === 'x' ? [x + 0.3, y + u + 0.1, 0.1 + r * 0.17] : [x + u + 0.1, y + 0.3, 0.1 + r * 0.17], 0.105, (dx, dy) => (dx + dy > 0.3 ? 0xd9b888 : 0x7a5638)); } if (face === 'x') B.block(x, y, 0.6, n * 0.2); else B.block(x, y, n * 0.2, 0.6); };

  // every area is its town plan (INNER) plus a margin of woodland; the roads out run through the margin
  const INNER = Village.INNER = { market: [88.4, 8, 130, 50], smithrow: [128.6, 6, 170, 48], mill: [88, 48.6, 130, 90], highst: [170, 6, 212, 48], quay: [130, 48, 172, 90], church: [170, -36, 212, 6], green: [170, 48, 212, 90] };
  const waysOf = (id) => { const I = INNER[id], out = [], add = (x, y) => { const d = [x - I[0], y - I[1], I[2] - x, I[3] - y], k = d.indexOf(Math.min(d[0], d[1], d[2], d[3])); out.push(k & 1 ? { ax: 'y', c: x, dir: k === 3 ? 1 : -1 } : { ax: 'x', c: y, dir: k === 2 ? 1 : -1 }); };
    for (const l of Village.LINKS) { if (l.a === id) add(l.pa[0], l.pa[1]); if (l.b === id) add(l.pb[0], l.pb[1]); } for (const k in BB) if (BB[k].kind === 'out' && BB[k].area === id && k !== 'out_keep') add(BB[k].door[0], BB[k].door[1]); return out; };
  const onWay = (ways, I, x, y, w) => ways.some(q => Math.abs((q.ax === 'x' ? y : x) - q.c) < w && (q.ax === 'x' ? (q.dir > 0 ? x > I[2] - 1 : x < I[0] + 1) : (q.dir > 0 ? y > I[3] - 1 : y < I[1] + 1)));
  /* =====================================================================================
   * The hill.  Every area has an outline (a polygon, not a box) and terraces: rectangles of ground at a
   * height, later ones over earlier ones.  Heights never rise toward the viewer (+x, +y), so each tier
   * is seen above the one in front of it, held up by a retaining wall with steps where a street climbs.
   * Builders go on placing things at z = 0: whatever they make is lifted afterwards onto the terrace
   * under it (lift), so a house, its lamp, its smoke and the block it makes in the nav grid all move together.
   * ===================================================================================== */
  const CELL = 0.5, BAND = 2.2, TERR = Village.TERR = {};
  let TG = null, depth = 0;
  Village.settle = function () { for (const k in SP) { const g = SP[k], t = TERR[g.area]; if (!t || !t.out) continue; let cx = 0, cy = 0; for (const q of t.out) { cx += q[0] / t.out.length; cy += q[1] / t.out.length; }
    for (const q of g.pts) { let n = 0; while ((!pip(t.out, q[0], q[1]) || pdist(t.out, q[0], q[1]) < 1.1 + g.loose * 0.5) && n++ < 40) { const dx = cx - q[0], dy = cy - q[1], d = Math.hypot(dx, dy) || 1; q[0] += dx / d * 0.4; q[1] += dy / d * 0.4; } } } };
  // Each entry: out = the outline; tiers = [x0, y0, x1, y1, height]; stairs = [x, y, w, d, way up, z0, z1]; wet = where water runs.
  // --- Market Square: the gate terrace under the castle wall, the upper row (shrine, Regret, bakery), the square below
  TERR.market = {
    out: [[88.4, 8], [130, 8], [130, 38.5], [125.5, 44], [124.5, 50], [97.4, 50], [96.4, 45.5], [88.4, 44.6]],
    tiers: [[96.9, 6, 123.9, 16.5, 1.6], [97.9, 16.5, 123.9, 20, 1.6], [123.9, 6, 132, 16.5, 1.6], [88.4, 6, 96.9, 16.5, 3.2], [88.4, 16.5, 97.9, 52, 3.2]],
    stairs: [[97.9, 26.4, 4.0, 3.2, '-x', 0, 3.2], [97.9, 17.0, 2.2, 2.2, '-x', 1.6, 3.2], [101.4, 20.0, 2.4, 2.2, '-y', 0, 1.6], [118.4, 20.0, 3.2, 1.2, '-x', 0, 1.6]],
  };
  // --- Smith's Row: the weavers' terrace on the west, the workshops' yard along the north, the green below
  TERR.smithrow = {
    out: [[128.6, 6], [170, 6], [170, 14], [166.8, 16], [167, 18.6], [170, 20.5], [170, 27], [168.2, 29], [168.4, 31], [170, 33], [170, 39.5], [166, 44], [162.8, 48], [155, 48], [153.6, 46.7], [147, 48], [136, 48], [134.4, 46.4], [128.6, 46.4]],
    tiers: [[136.1, 4, 152.6, 19.5, 1.6], [152.6, 4, 172, 17.5, 1.6], [126.6, 4, 136.1, 25.5, 3.2]],
    stairs: [[136.1, 15.0, 2.2, 2.0, '-x', 1.6, 3.2], [133.0, 25.5, 2.2, 3.0, '-y', 0, 3.2], [147.5, 19.5, 2.4, 2.2, '-y', 0, 1.6], [157.0, 17.5, 2.4, 2.2, '-y', 0, 1.6]],
  };
  // --- Mill Lane: the barn and the reeve at the top, the mill and the orchard on the shelf above the brook, the fields beyond it
  TERR.mill = {
    out: [[88, 48.6], [130, 48.6], [130, 83], [125, 90], [96, 90], [88, 84]],
    tiers: [[86, 46.6, 104.1, 68.6, 1.6], [104.1, 46.6, 132, 67.6, 1.6], [86, 46.6, 94.1, 56.1, 3.2], [94.1, 46.6, 132, 57.1, 3.2]],
    stairs: [[106.3, 57.1, 2.4, 2.4, '-y', 1.6, 3.2], [96.0, 57.1, 2.2, 2.2, '-y', 1.6, 3.2], [106.3, 67.6, 2.4, 2.2, '-y', 0, 1.6]],
  };
  // --- High Street: the back lane up to the church, the great houses, the street, and Cheap Lane below; the Harrow comes down in weirs
  TERR.highst = {
    out: [[170, 10.5], [175, 6], [212, 6], [212, 42], [206, 48], [170, 48]],
    tiers: [[168, 4, 214, 33, 1.6], [168, 4, 214, 20, 3.2], [168, 4, 214, 11, 4.8], [203.5, 17.5, 214, 20, 1.6]],
    stairs: [[186.8, 11, 2.4, 2.2, '-y', 3.2, 4.8], [173.6, 20, 2.2, 2.2, '-y', 1.6, 3.2], [186.8, 20, 2.4, 2.2, '-y', 1.6, 3.2], [192.6, 20, 2.2, 2.2, '-y', 1.6, 3.2], [197.8, 20, 2.0, 2.2, '-y', 1.6, 3.2], [186.9, 33, 2.4, 2.2, '-y', 0, 1.6], [176.0, 33, 2.2, 2.2, '-y', 0, 1.6]],
    wet: (x, y) => Math.abs(x - 208.2) < 1.5,
  };
  // --- the Quay: Tanners' Row at the top, the tan yard on its shelf, the waterside
  TERR.quay = {
    out: [[130, 48], [165, 48], [172, 55.5], [172, 90], [152, 90], [147, 87.6], [139, 90], [130, 86]],
    tiers: [[128, 46, 153, 68.5, 1.6], [153, 46, 165.5, 62, 1.6], [128, 46, 174, 57.5, 3.2]],
    stairs: [[151.1, 57.5, 2.4, 2.4, '-y', 1.6, 3.2], [151.3, 68.5, 2.2, 2.4, '-y', 0, 1.6], [162.6, 62, 2.4, 2.2, '-y', 0, 1.6]],
    wet: (x, y) => qWet(x, y) && x > 131 && x < 133.4,      // the mill brook comes out of a culvert under Tanners' Row
  };
  // --- All Hallows: the church and the almshouse on the height, the forecourt and Back Lane below them, the graves and hovels at the bottom
  TERR.church = {
    out: [[170, -27], [176, -36], [205, -36], [212, -29], [212, 6], [170, 6]],
    tiers: [[168, -38, 186.5, -8, 1.8], [186.5, -38, 214, -14, 1.8], [168, -38, 186.5, -13, 3.6], [186.5, -38, 214, -24.5, 3.6]],
    stairs: [[177.3, -13, 3.0, 2.4, '-y', 1.8, 3.6], [179.5, -8, 2.4, 2.4, '-y', 0, 1.8], [187.3, -14, 2.2, 2.4, '-y', 0, 1.8], [187.6, -24.5, 2.2, 2.4, '-y', 1.8, 3.6]],
  };
  // --- the Fair Green: the windmill on its knoll, the farms along the top, the fair ground below
  TERR.green = {
    out: [[170, 48], [212, 48], [212, 60], [209.6, 64], [212, 69], [212, 79], [207, 82], [205, 90], [195, 90], [192.4, 87.4], [186, 90], [178, 90], [173, 86.5], [170, 82], [171.6, 75.6], [170, 73]],
    tiers: [[168, 46, 214, 59.5, 1.6], [168, 46, 178.5, 58, 3.2]],
    stairs: [[188.1, 59.5, 2.0, 2.2, '-y', 0, 1.6], [178.5, 55.8, 2.2, 2.0, '-x', 1.6, 3.2], [205.0, 59.5, 2.4, 2.2, '-y', 0, 1.6]],
  };
  const pip = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const pdist = (P, x, y) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1))); m = Math.min(m, Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t)); } return m; };
  // mode: 0 town, 1 woodland behind the town (as high as the tier in front of it), 2 woodland before or beside it (valley floor), 3 nothing
  function terrGrid(id, b) {
    const t = TERR[id] || {}, I = INNER[id], P = t.out || [[I[0], I[1]], [I[2], I[1]], [I[2], I[3]], [I[0], I[3]]], nx = Math.round((b[2] - b[0]) / CELL), ny = Math.round((b[3] - b[1]) / CELL);
    const g = { id, b, nx, ny, P, t, mode: new Uint8Array(nx * ny), z: new Float32Array(nx * ny), sd: new Float32Array(nx * ny), stairs: t.stairs || [], gaps: (t.gaps || []).concat((t.stairs || []).map(q => [q[0] - 0.3, q[1] - 0.3, q[0] + q[2] + 0.3, q[1] + q[3] + 0.3])) };
    const tz = (x, y) => { let h = 0; for (const r of t.tiers || []) if (x >= r[0] && x < r[2] && y >= r[1] && y < r[3]) h = r[4]; return h; };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = b[0] + (i + 0.5) * CELL, y = b[1] + (j + 0.5) * CELL, k = j * nx + i, ins = pip(P, x, y), d = pdist(P, x, y);
      g.sd[k] = ins ? -d : d;
      if (ins) { g.z[k] = tz(x, y); continue; }
      let far = 0; for (let s = 0.25; s <= (d > BAND ? 16 : 4.5); s += 0.25) if (pip(P, x + s, y + s)) { far = 1; g.z[k] = tz(x + s, y + s); break; }
      if (d > BAND) { g.mode[k] = 3; g.sd[k] = far ? -9 : d; g.z[k] = 0; } else g.mode[k] = far ? 1 : 2;
    }
    g.zmax = 0; for (let k = 0; k < nx * ny; k++) if (g.z[k] > g.zmax) g.zmax = g.z[k];
    return g;
  }
  const cellAt = (g, x, y) => { const i = Math.floor((x - g.b[0]) / CELL), j = Math.floor((y - g.b[1]) / CELL); return i < 0 || j < 0 || i >= g.nx || j >= g.ny ? -1 : j * g.nx + i; };
  const hAt = (x, y) => { if (!TG) return 0; const k = cellAt(TG, x, y); return k < 0 ? 0 : TG.z[k]; };
  const sdAt = (g, x, y) => {                                         // signed distance to the outline, smoothed between cells
    const fx = (x - g.b[0]) / CELL - 0.5, fy = (y - g.b[1]) / CELL - 0.5, i = Math.max(0, Math.min(g.nx - 2, Math.floor(fx))), j = Math.max(0, Math.min(g.ny - 2, Math.floor(fy))), u = Math.max(0, Math.min(1, fx - i)), v = Math.max(0, Math.min(1, fy - j)), k = j * g.nx + i;
    return (g.sd[k] * (1 - u) + g.sd[k + 1] * u) * (1 - v) + (g.sd[k + g.nx] * (1 - u) + g.sd[k + g.nx + 1] * u) * v; };
  Village.height = (id, x, y) => { const a = Castle.areas[id], g = a && a._tg; if (!g) return 0; const k = cellAt(g, x, y); return k < 0 ? 0 : g.z[k]; };
  // Run fn, then raise everything it made by z.  The engine keeps its scene list to itself, so the new
  // quads and blobs are caught as they are pushed onto it (Array.prototype.push is watched only for the
  // length of this call); an E.prims() accessor in engine.js would let this be done plainly.
  function lift(z, fn) {
    if (!z) { depth++; try { return fn(); } finally { depth--; } }
    const A = Kit.area(), li = E.lights(), n = [0, li.length, B.blocks.length, B.smokes.length, B.flags.length, B.flames.length, B.jets.length, A.floors.length, A.ramps.length, A.portals.length, A.roster.length], seen = new Set();
    const AP = Array.prototype, op = AP.push, pr = [];
    AP.push = function () { for (let i = 0; i < arguments.length; i++) { const q = arguments[i]; if (q && typeof q === 'object' && typeof q.tex === 'function' && (q.k === 0 || q.k === 1)) op.call(pr, q); } return op.apply(this, arguments); };
    depth++; let r; try { r = fn(); } finally { depth--; AP.push = op; }
    for (let i = 0; i < pr.length; i++) { const q = pr[i], o = q.k === 1 ? q.c : q.o; if (o && !seen.has(o)) { seen.add(o); o[2] += z; } }
    for (let i = n[1]; i < li.length; i++) li[i].z += z;
    for (let i = n[2]; i < B.blocks.length; i++) B.blocks[i][4] = (B.blocks[i][4] || 0) + z;
    for (let i = n[3]; i < B.smokes.length; i++) B.smokes[i][2] += z;
    for (const L of [[B.flags, n[4]], [B.flames, n[5]], [B.jets, n[6]]]) for (let i = L[1]; i < L[0].length; i++) if (L[0][i] && typeof L[0][i].z === 'number') L[0][i].z += z;
    for (let i = n[7]; i < A.floors.length; i++) A.floors[i][4] += z;
    for (let i = n[8]; i < A.ramps.length; i++) { A.ramps[i].z0 += z; A.ramps[i].z1 += z; }
    for (let i = n[9]; i < A.portals.length; i++) A.portals[i].z += z;
    for (let i = n[10]; i < A.roster.length; i++) { const at = A.roster[i].at; if (at) A.roster[i].at = [at[0], at[1], (at[2] || 0) + z]; }
    return r;
  }
  const raw = fn => { depth++; try { return fn(); } finally { depth--; } };
  // wrap a maker so that, called from an area builder, its work lands on the terrace under its anchor point
  const anchor = a => (typeof a[0] === 'number' && typeof a[1] === 'number' ? [a[0], a[1]] : a[0] && typeof a[0] === 'object' && typeof a[0].x === 'number' ? [a[0].x + (a[0].w || 0) / 2, a[0].y + (a[0].d || 0) / 2] : Array.isArray(a[0]) ? [a[0][0], a[0][1]] : typeof a[1] === 'number' && typeof a[2] === 'number' ? (a[0] === 'x' ? [a[2], a[1]] : [a[1], a[2]]) : a[0] && a[0].at ? [a[0].at[0], a[0].at[1]] : null);
  const inStair = (x, y) => TG.stairs.some(q => x > q[0] - 0.15 && x < q[0] + q[2] + 0.15 && y > q[1] - 0.15 && y < q[1] + q[3] + 0.15);
  const onHill = (fn, keep) => function () { if (!TG || depth) return fn.apply(this, arguments); const p = anchor(arguments), args = arguments, self = this;
    if (p && !keep) { const k = cellAt(TG, p[0] + 0.01, p[1] + 0.01); if (k < 0 || TG.mode[k] === 3 || inStair(p[0], p[1])) return undefined; }      // nothing stands on the steps, or out in the air
    return lift(p ? hAt(p[0] + 0.01, p[1] + 0.01) : 0, () => fn.apply(self, args)); };
  for (const k in B) if (typeof B[k] === 'function' && ['reset', 'block', 'blockC', 'poi'].indexOf(k) < 0) B[k] = onHill(B[k]);
  if (B.flora) for (const k in B.flora) if (typeof B.flora[k] === 'function' && !/Tex$|^bark$|^rings$|Floor$|^moor$/.test(k)) B.flora[k] = onHill(B.flora[k]);
  for (const k of ['floor', 'walk', 'rug', 'wallX', 'wallY', 'stub', 'stairs', 'portal', 'person', 'curtain', 'tower', 'block', 'part']) if (Kit[k]) Kit[k] = onHill(Kit[k], true);
  { const b0 = B.block, c0 = B.blockC; B.block = (x, y, w, d, z) => { if (TG && !depth && inStair(x + w / 2, y + d / 2)) return; b0(x, y, w, d, (z || 0) + (TG && !depth ? hAt(x + w / 2, y + d / 2) : 0)); }; B.blockC = (x, y, r, z) => { if (TG && !depth && inStair(x, y)) return; c0(x, y, r, (z || 0) + (TG && !depth ? hAt(x, y) : 0)); }; }
  const Q = onHill(E.quad), EB = onHill(E.blob), use = onHill(Site.use), light = (x, y, z, r, c, p) => E.addLight(x, y, z + (depth ? 0 : hAt(x, y)), r, c, p);

  function ground(a, fn, mfn) {                                        // mfn: what runs on through the woodland (a river)
    const g = TG, b = a.bounds, I = INNER[a.id], ways = waysOf(a.id), nx = g.nx;
    const wood = (x, y) => { const m = mfn ? mfn(x, y) : null; if (m !== null && m !== undefined) return m; return onWay(ways, I, x, y, 1.25 + (T.fbm(x * 0.9, y * 0.9) - 0.5) * 0.7) ? T.dirt(x, y) : T.grass(x, y); };
    const town = (x, y) => { if ((x < I[0] || y < I[1] || x > I[2] || y > I[3] || sdAt(g, x, y) > -0.7 + (T.fbm(x * 0.8, y * 0.8) - 0.5) * 0.9) && !onWay(ways, I, x, y, 1.3)) return wood(x, y); return fn(x, y); };
    raw(() => {
      for (let j = 0; j < g.ny; j++) for (let i = 0; i < nx;) { const k = j * nx + i, m = g.mode[k], z = g.z[k]; let e = i + 1; while (e < nx && g.mode[j * nx + e] === m && g.z[j * nx + e] === z) e++;
        if (m !== 3) { const x0 = b[0] + i * CELL, y0 = b[1] + j * CELL; Kit.floor(x0, y0, b[0] + e * CELL, y0 + CELL, m ? wood : town, z, { noWalk: m !== 0 }); } i = e; }
      // retaining walls (stone between two parts of the town, rock and earth against the woods) on the faces that can be seen
      const rock = B.flora && B.flora.rockTex, PS = CS(71, { band: 0 }), cope = () => 0xc2baa8, zc = k => (g.mode[k] === 3 ? 0 : g.z[k]);
      const wetF = (x, y) => !!(g.t.wet && g.t.wet(x, y));
      const gap = (x, y) => g.gaps.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]);
      const fall = c => (s, t) => { const X = Math.floor((s + c) * 32), Y = Math.floor(t * 40), r = h2(X >> 1, 3); return mul(T.water(s + c, t * 0.35 + r * 3), r < 0.3 ? 1.5 : r < 0.6 ? 1.2 : 1.0 + ((Y + X) % 7 === 0 ? 0.3 : 0)); };
      const face = (ax, c, a0, a1, zl, zh, stone, wet) => { const len = a1 - a0, h = zh - zl;
        if (wet) { if (ax === 'x') E.quad([c, a1, zl], [0, -len, 0], [0, 0, h], fall(a1), { n: [1, 0, 0], noShadow: true }); else E.quad([a0, c, zl], [len, 0, 0], [0, 0, h], fall(a0), { n: [0, 1, 0], noShadow: true }); return; }
        if (ax === 'x') E.quad([c, a1, zl], [0, -len, 0], [0, 0, h], stone ? T.facade : (s, t, q) => rock(s + a1 + c * 3, t, q), { P: stone ? PS : { seed: 7 }, n: [1, 0, 0] });
        else E.quad([a0, c, zl], [len, 0, 0], [0, 0, h], stone ? T.facade : (s, t, q) => rock(s + a0 + c * 3, t, q), { P: stone ? PS : { seed: 9 }, n: [0, 1, 0] });
        if (stone) for (let u = a0; u < a1 - 0.01; u += CELL) { const mx = ax === 'x' ? c - 0.1 : u + 0.25, my = ax === 'x' ? u + 0.25 : c - 0.1; if (gap(mx, my) || gap(ax === 'x' ? c + 0.3 : mx, ax === 'x' ? my : c + 0.3)) continue;
          if (ax === 'x') B.box(c - 0.2, u, zh, 0.2, CELL, 0.3, { side: T.facade, P: PS, top: cope, noShadow: true }); else B.box(u, c - 0.2, zh, CELL, 0.2, 0.3, { side: T.facade, P: PS, top: cope, noShadow: true }); } };
      for (let i = 0; i < nx; i++) { let run = null; for (let j = 0; j <= g.ny; j++) { const k = j * nx + i, kb = k + 1, zh = j < g.ny && g.mode[k] !== 3 ? g.z[k] : 0, zl = j < g.ny && i + 1 < nx ? zc(kb) : 0, st = j < g.ny && g.mode[k] === 0 && i + 1 < nx && g.mode[kb] === 0, ok = j < g.ny && zh > zl + 0.01, wt = ok && wetF(b[0] + (i + 1.5) * CELL, b[1] + (j + 0.5) * CELL);
          if (run && (!ok || run.zh !== zh || run.zl !== zl || run.st !== st || run.wt !== wt)) { face('x', b[0] + (i + 1) * CELL, b[1] + run.j * CELL, b[1] + j * CELL, run.zl, run.zh, run.st, run.wt); run = null; }
          if (ok && !run) run = { j, zh, zl, st, wt }; } }
      for (let j = 0; j < g.ny; j++) { let run = null; for (let i = 0; i <= nx; i++) { const k = j * nx + i, kb = k + nx, zh = i < nx && g.mode[k] !== 3 ? g.z[k] : 0, zl = i < nx && j + 1 < g.ny ? zc(kb) : 0, st = i < nx && g.mode[k] === 0 && j + 1 < g.ny && g.mode[kb] === 0, ok = i < nx && zh > zl + 0.01, wt = ok && wetF(b[0] + (i + 0.5) * CELL, b[1] + (j + 1.5) * CELL);
          if (run && (!ok || run.zh !== zh || run.zl !== zl || run.st !== st || run.wt !== wt)) { face('y', b[1] + (j + 1) * CELL, b[0] + run.i * CELL, b[0] + i * CELL, run.zl, run.zh, run.st, run.wt); run = null; }
          if (ok && !run) run = { i, zh, zl, st, wt }; } }
      for (const q of g.stairs) Kit.stairs(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]);
    });
  }
  function fringe(a, o) {                                              // the woods round the town: tall behind it, scrub before it
    o = o || {}; const g = TG, b = a.bounds, I = INNER[a.id], ways = waysOf(a.id), sd = a.id.length * 7 + a.id.charCodeAt(0), FL = B.flora || {}, step = 1.15; let row = 0;
    for (let yy = b[1] + 0.45; yy < b[3] - 0.2; yy += step, row++) for (let xx = b[0] + 0.45 + (row & 1 ? step / 2 : 0), i = 0; xx < b[2] - 0.2; xx += step, i++) {
      const k0 = i * 7 + row * 131 + sd * 17, r = h2(k0, 1), x = xx + (h2(k0, 2) - 0.5) * step * 0.6, y = yy + (h2(k0, 3) - 0.5) * step * 0.6, s = h2(k0, 4), k = cellAt(g, x, y); if (k < 0) continue;
      const m = g.mode[k]; if (m === 0 || m === 3 || g.sd[k] < 0.35 || onWay(ways, I, x, y, 1.6) || (o.skip && o.skip(x, y))) continue;
      if (m === 1) { if (r < 0.42 && FL.pine) FL.pine(x, y, 0, 1.0 + s * 0.55); else if (r < 0.86 || !FL.birch) B.tree(x, y, { s: 1.15 + s * 0.6, pal: r < 0.66 ? T.LEAF_D : T.LEAF_G, flowers: null, n: 9 }); else FL.birch(x, y, 1.0 + s * 0.4); }
      else if (r < 0.5) B.bush(x, y, { s: 0.8 + s * 0.7, pal: r < 0.3 ? T.LEAF_D : T.LEAF_G, flowers: null, noBlock: true });
      else if (r < 0.7 && FL.fern) FL.fern(x, y, 0.6 + s * 0.4);
      else if (r < 0.82) B.tree(x, y, { s: 0.5 + s * 0.25, pal: T.LEAF_D, flowers: null, n: 6 });
      else if (r < 0.89 && FL.boulder) FL.boulder(x, y, 0.2 + s * 0.2);
      else if (r < 0.94 && FL.stump) FL.stump(x, y);
    }
  }
  // The near edge of the picture follows the outline, not the bounds: beyond it the ground is trimmed back to
  // round clumps (site_out.js does the same along straight edges, which these areas switch off with noFringe).
  function trim(a) {
    const base = E.base, g = a && a._tg; if (!base || base._vcut || !g) return; base._vcut = true;
    const W = E.W, H = E.H, HW = E.HW, HH = E.HH, OX = E.OX, OY = E.OY, D = 0.75, S = 26;
    const edge = (wx, wy) => { const k = cellAt(g, wx, wy); return k < 0 || g.mode[k] === 1 || g.sd[k] === -9 ? -9 : sdAt(g, wx, wy) - BAND + D; };
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const i = py * W + px; if (!base[i]) continue;
      const u = (px - OX) / HW, v = (py - OY) / HH, e = edge((v + u) / 2, (v - u) / 2); if (e < -1.6) continue;
      if (e > 0.9) { base[i] = 0; continue; }
      let keep = false; const cx = Math.floor(px / S), cy = Math.floor(py / S);
      for (let oy = -1; oy <= 1 && !keep; oy++) for (let ox = -1; ox <= 1; ox++) { const qx = cx + ox, qy = cy + oy, mx = (qx + 0.2 + h2(qx, qy) * 0.6) * S, my = (qy + 0.2 + h2(qy + 7, qx) * 0.6) * S, r = 11 + h2(qx + 3, qy + 5) * 8, dx = px - mx, dy = (py - my) * 1.25;
        if (dx * dx + dy * dy < r * r) { const cu = (mx - OX) / HW, cw = (my - OY) / HH; if (edge((cw + cu) / 2, (cw - cu) / 2) <= -D) { keep = true; break; } } }
      if (!keep) base[i] = 0;
    }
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
      EB([s.x - 1.3, s.y + 1.4, 10.2], 0.12, () => 0xd9b04a);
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
    for (let i = 0; i < 6; i++) { const hx = 159.2 + h2(i, 31) * 1.6, hy = 39.4 + h2(i, 32) * 3; EB([hx, hy, 0.1], 0.1, () => [0xe8e0d0, 0x8a5a3c, 0xc98a4a][i % 3]); EB([hx + 0.07, hy + 0.05, 0.2], 0.05, () => [0xe8e0d0, 0x8a5a3c, 0xc98a4a][i % 3]); EB([hx + 0.1, hy + 0.08, 0.24], 0.022, () => 0xc8322a); }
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
      if (road(x, y, [[107.5, 47], [107.5, 60], [107.5, 91]], 1.45) || road(x, y, [[107.5, 56.6], [96, 57.6], [95.6, 66]], 1.0) || road(x, y, [[107.5, 76.2], [126, 78.6], [131, 78.6]], 0.8) || road(x, y, [[107.5, 76.2], [96, 82.6]], 0.6) || road(x, y, [[107.5, 56.4], [124, 56.2]], 0.7)) return T.dirt(x, y);
      if (y < 57.4 && x < 100.4 + (n - 0.5)) return n > 0.5 ? T.dirt(x, y) : T.cobble(x, y);            // the barn yard
      for (const f of FIELDS) if (x > f[0] && x < f[2] && y > f[1] && y < f[3]) { const row = Math.floor(x * 32 / 6), k = Math.floor(x * 32) % 6; if (k === 0) return mul(0x8e7352, 0.9); return mul([0xd9b858, 0xcfae4e, 0xe2c466][(h2(row, Math.floor(y * 16)) * 3) | 0], 0.9 + h2(Math.floor(x * 32), Math.floor(y * 32)) * 0.14); }
      return T.grass(x, y);
    }, (x, y) => { const ds = Math.abs(y - SY(x)); return ds < 1.15 ? T.water(x, y * 0.7) : ds < 1.5 ? T.dirt(x, y) : null; });
    fringe(a, { skip: (x, y) => Math.abs(y - SY(x)) < 1.9 });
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
    oak(123.6, 74.0, 1.6); tree(127.2, 82.0, { s: 1.2 }); tree(90.0, 74.6, { s: 1.3, pal: T.LEAF_Y, flowers: null }); tree(103.6, 74.6, { s: 1.0, flowers: T.BLOSSOM }); tree(128.0, 66.0, { s: 1.3, pal: T.LEAF_D, flowers: null, n: 10 });
    tree(126.4, 51.0, { s: 1.2 }); tree(110.6, 52.0, { s: 0.85, flowers: T.APPLE, fp: 0.04 }); tree(115.8, 73.0, { s: 1.0 }); tree(128.4, 89.0, { s: 1.2 });
    for (let i = 0; i < 26; i++) { const x = 89 + h2(i, 41) * 40, y = SY(x) + (i & 1 ? 1.5 : -1.5) + (h2(i, 42) - 0.5) * 0.3; if (x > BR[0] - 0.8 && x < BR[1] + 0.8) continue; if (x < 96 && !(i & 1)) continue; B.bush(x, y, { s: 0.6 + h2(i, 43) * 0.4, noBlock: true, pal: i % 3 ? T.LEAF_G : T.LEAF_Y, flowers: i % 4 ? null : undefined }); }
    for (const p of [[106.0, 51.6], [109.2, 57.6], [105.6, 69.6], [109.4, 75.0], [97.4, 61.2], [118.0, 56.4]]) lamp(p[0], p[1]);
    linksOf('mill');
  }

  /* =====================================================================================
   * The rest of the town: High Street, the quay, the churchyard and the fair green
   * ===================================================================================== */
  const pline = (x, y, pts) => { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy))); m = Math.min(m, Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t)); } return m; };
  const wob = (x, y) => (T.fbm(x * 0.9, y * 0.9) - 0.5) * 0.9;
  // close a body of water to walking: wet(x, y) -> true, on a half-unit grid, joined into runs
  const flood = (I, wet) => { for (let y = I[1]; y < I[3]; y += 0.5) { let s = null; for (let x = I[0]; x <= I[2] + 0.01; x += 0.5) { const w = x < I[2] && wet(x + 0.25, y + 0.25); if (w && s === null) s = x; if (!w && s !== null) { B.block(s, y, x - s, 0.5); s = null; } } } };
  // a single-storey tiled shop (lower than a house: it must not hide the street behind it)
  function lowshop(b, o) {
    o = o || {}; const sd = b.seed, front = [door(b.dx, { trim: WD })].concat([0.2, 0.8].filter(p => Math.abs(p - b.dx) > 0.22).map(p => (o.shop ? { k: 'shop', x: p, w: 40, h: 44, trim: WD, lit: true, lamp: false } : win(p)))), side = [win(0.5)];
    const axis = o.axis || (b.w >= b.d ? 'x' : 'y');
    return B.house(Object.assign({ x: b.x, y: b.y, w: b.w, d: b.d, floors: 0, h0: 2.1, rise: (axis === 'x' ? b.d : b.w) * 0.4, seed: sd, plaster: PLASTER[sd % 6], shutter: SHUT[sd % 4], roof: ROOFS[(sd >> 1) % 4], axis, base: 'stone', fx: b.face === 'x' ? front : side, fy: b.face === 'y' ? front : side }, o));
  }
  const post = (x, y, h, c, r) => B.cyl(x, y, 0, r || 0.07, h, 6, flat(c || 0x6a4a34), {});
  // hides, nets or cloth on a pole frame: a row of hanging slabs along x (or y)
  function frame(x, y, len, cols, ax, h) {
    h = h || 1.5; const n = Math.max(1, Math.round(len / 0.75));
    if (ax === 'y') { post(x, y, h); post(x, y + len, h); B.box(x - 0.03, y, h - 0.06, 0.06, len, 0.06, { side: flat(0x5a4030), noShadow: true }); for (let i = 0; i < n; i++) { const c = cols[i % cols.length]; B.box(x - 0.025, y + 0.12 + i * (len - 0.2) / n, h - 0.95 - h2(i, 7) * 0.15, 0.05, (len - 0.3) / n - 0.06, 0.9 + h2(i, 7) * 0.15, { side: (s, t) => mul(c, 0.86 + h2(Math.floor(s * 40) >> 1, Math.floor(t * 40) >> 1) * 0.22), noShadow: true }); } B.block(x - 0.1, y, 0.2, len); }
    else { post(x, y, h); post(x + len, y, h); B.box(x, y - 0.03, h - 0.06, len, 0.06, 0.06, { side: flat(0x5a4030), noShadow: true }); for (let i = 0; i < n; i++) { const c = cols[i % cols.length]; B.box(x + 0.12 + i * (len - 0.2) / n, y - 0.025, h - 0.95 - h2(i, 7) * 0.15, (len - 0.3) / n - 0.06, 0.05, 0.9 + h2(i, 7) * 0.15, { side: (s, t) => mul(c, 0.86 + h2(Math.floor(s * 40) >> 1, Math.floor(t * 40) >> 1) * 0.22), noShadow: true }); } B.block(x, y - 0.1, len, 0.2); }
  }
  const netTex = c => (s, t) => ((Math.floor(s * 32) + Math.floor(t * 40)) % 4 === 0 || (Math.floor(s * 32) - Math.floor(t * 40) + 400) % 4 === 0 ? c : -1);
  function boat(x, y, len, ax, c, o) {                                   // a small open boat lying along ax; on the water (z a little below the bank) or pulled up
    o = o || {}; const z = o.z === undefined ? -0.05 : o.z, w = 0.8, hull = { side: flat(mul(c, 0.8)), top: flat(mul(c, 0.5)), noShadow: !!o.afloat };
    const bx = (u, v, lu, lv, zz, h, oo) => { if (ax === 'x') B.box(x + u, y + v, zz, lu, lv, h, oo); else B.box(x + v, y + u, zz, lv, lu, h, oo); };
    bx(0.3, 0, len - 0.6, w, z, 0.34, hull); bx(0, 0.14, 0.3, w - 0.28, z + 0.06, 0.3, hull); bx(len - 0.3, 0.14, 0.3, w - 0.28, z + 0.06, 0.3, hull);
    bx(0.4, 0.1, len - 0.8, w - 0.2, z + 0.34, 0.02, { side: flat(0x3a2c22), top: (s, t) => T.planks(s, t, 0x8a6a48), noShadow: true });
    for (const u of [len * 0.35, len * 0.65]) bx(u, 0.06, 0.16, w - 0.12, z + 0.36, 0.05, { side: flat(0x6a4a34), top: flat(0xa8845a), noShadow: true });
    if (o.mast) { const mx = ax === 'x' ? x + len * 0.45 : x + w / 2, my = ax === 'x' ? y + w / 2 : y + len * 0.45; B.cyl(mx, my, z + 0.3, 0.05, 2.4, 6, flat(0x6a4a34), {}); bx(len * 0.2, w / 2 - 0.08, len * 0.5, 0.16, z + 2.2, 0.22, { side: flat(0xd9cfb4), top: flat(0xeadfc4), noShadow: true }); }
    if (o.block) { if (ax === 'x') B.block(x, y, len, w); else B.block(x, y, w, len); }
  }
  function sheep(x, y, sd) { const w = h2(sd, 1) < 0.8 ? 0xe8e2d2 : 0x5a5048; EB([x, y, 0.3], 0.24, (dx, dy) => mul(w, dx + dy < -0.3 ? 1.06 : 0.9)); EB([x + 0.12, y + 0.02, 0.33], 0.2, (dx, dy) => mul(w, dx + dy < -0.3 ? 1.06 : 0.9)); const a = h2(sd, 2) * 6.28; EB([x + Math.cos(a) * 0.26, y + Math.sin(a) * 0.26, 0.34], 0.1, () => 0x3a3432); B.blockC(x, y, 0.22); }
  function hens(x, y, n, sd) { for (let i = 0; i < n; i++) { const hx = x + h2(i, sd) * 1.8, hy = y + h2(i, sd + 1) * 1.8, c = [0xe8e0d0, 0x8a5a3c, 0xc98a4a][i % 3]; EB([hx, hy, 0.1], 0.1, () => c); EB([hx + 0.07, hy + 0.05, 0.2], 0.05, () => c); EB([hx + 0.1, hy + 0.08, 0.24], 0.022, () => 0xc8322a); } }
  const heap = (x, y, r, c) => { EB([x, y, r * 0.3], r, (dx, dy, ix, iy) => mul(c, 0.8 + h2(ix >> 1, iy >> 1) * 0.35)); EB([x + r * 0.5, y + r * 0.2, r * 0.2], r * 0.6, (dx, dy, ix, iy) => mul(c, 0.75 + h2(ix >> 1, iy >> 1) * 0.35)); B.blockC(x, y, r * 0.8); };
  const lowWall = (x0, y0, x1, y1, gap) => { const alongX = Math.abs(x1 - x0) > Math.abs(y1 - y0), a0 = alongX ? x0 : y0, a1 = alongX ? x1 : y1, c = alongX ? y0 : x0, P = CS(77, { band: 0, tint: 0xa8a294 });
    const seg = (s0, s1) => { if (s1 - s0 < 0.2) return; if (alongX) { B.box(s0, c, 0, s1 - s0, 0.3, 0.62, { side: T.facade, P, top: flat(0xb8b2a4) }); B.block(s0, c, s1 - s0, 0.3); } else { B.box(c, s0, 0, 0.3, s1 - s0, 0.62, { side: T.facade, P, top: flat(0xb8b2a4) }); B.block(c, s0, 0.3, s1 - s0); } };
    if (gap) { seg(a0, gap[0]); seg(gap[1], a1); for (const g of gap) { if (alongX) B.box(g - 0.2, c - 0.05, 0, 0.4, 0.4, 1.0, { side: T.facade, P, top: flat(0xc4bdb0) }); else B.box(c - 0.05, g - 0.2, 0, 0.4, 0.4, 1.0, { side: T.facade, P, top: flat(0xc4bdb0) }); } } else seg(a0, a1); };
  const wheat = (x, y) => { const row = Math.floor(x * 32 / 6), k = Math.floor(x * 32) % 6; if (k === 0) return mul(0x8e7352, 0.9); return mul([0xd9b858, 0xcfae4e, 0xe2c466][(h2(row, Math.floor(y * 16)) * 3) | 0], 0.9 + h2(Math.floor(x * 32), Math.floor(y * 32)) * 0.14); };
  const inRect = (r, x, y) => x > r[0] && x < r[2] && y > r[1] && y < r[3];

  /* ---------------- High Street ---------------- */
  const HGATE = [20.9, 23.1], HRIV = x => Math.abs(x - 208.2) < 1.5, HBR = [20.3, 23.7];
  function highst(a) {
    const I = INNER.highst;
    const river = (x, y) => { if (x < 205.4) return null; if (y > HBR[0] && y < HBR[1] && x < 212) return T.cobble(x, y); const d = Math.abs(x - 208.2 - Math.sin(y * 0.2) * 0.3); if (d < 1.35) return T.water(x * 0.7, y); if (d < 1.6) return mul(0x4a8a86, 0.9); if (d < 1.9) return T.dirt(x, y); return null; };
    ground(a, (x, y) => {
      const n = T.fbm(x * 0.6, y * 0.6), e = (n - 0.5) * 1.4, rv = river(x, y); if (rv !== null) return rv;
      if (y > 18.2 + e * 0.4 && y < 25.4 + e * 0.4 && x < 204.2) return T.cobble(x, y);                                   // the street
      if (x > 203.2 && y > HGATE[0] - 0.4 && y < HGATE[1] + 0.4) return T.cobble(x, y);
      if (road(x, y, [[168, 27.6], [172, 27.4], [176.4, 23.6]], 1.6)) return n > 0.6 ? T.dirt(x, y) : T.cobble(x, y);
      if (Math.abs(x - 188) < 1.5 + e * 0.5 && (y < 19 || y > 25)) return y < 19 ? (n > 0.55 ? T.dirt(x, y) : T.cobble(x, y)) : T.dirt(x, y);   // the lanes to the church and the green
      if (y > 25.2 && y < 31.2 && ((x > 176.8 && x < 179.2) || (x > 183.2 && x < 186.6) || (x > 195.4 && x < 197.2))) return n > 0.5 ? T.cobble(x, y) : T.dirt(x, y);   // alleys between the shops
      if (road(x, y, [[172, 35.6], [203, 35.4]], 0.9) || road(x, y, [[176, 36], [176, 46]], 0.5) || road(x, y, [[202.2, 36], [202.2, 41]], 0.5)) return T.dirt(x, y);
      if (x > 197.2 && x < 203.6 && y > 25.6 && y < 31.4) return T.dirt(x, y);                                            // the inn's stable yard
      return T.grass(x, y);
    }, river);
    fringe(a, { skip: (x, y) => Math.abs(x - 208.2) < 2.2 });
    flood([205.4, I[1], I[2], I[3]], (x, y) => HRIV(x) && !(y > HBR[0] && y < HBR[1]));

    // the East Gate: a wall across the end of the street, two drum towers, the bridge over the Harrow beyond
    // the town wall steps down the hill with the street: one length to each terrace
    Kit.curtain('y', 204, I[1], 11, 3.4, 1.2, { seed: 93, feats: [F.slit(0.5, 60)] }); Kit.curtain('y', 204, 11, 17.5, 3.4, 1.2, { seed: 95, feats: [F.slit(0.4, 60)] });
    Kit.curtain('y', 204, 17.5, 33, 3.4, 1.2, { seed: 91, gate: HGATE, feats: [F.arch((33 - 22) / (33 - 17.5), 44, 84, false), F.slit(0.78, 60)] }); Kit.curtain('y', 204, 33, I[3], 3.4, 1.2, { seed: 97, feats: [F.slit(0.3, 60), F.slit(0.7, 60)] });
    Kit.walk(203.9, HGATE[0] + 0.05, 205.5, HGATE[1] - 0.05, 0);                      // the way under the gate arch (the wall-walk above it is nobody's business)
    Kit.tower(204.6, 19.2, 1.45, 5.0, { seed: 31, n: 12, roof: T.ROOF_SLATE, flag: 0xb8323a, levels: [70, 150] }); Kit.tower(204.6, 24.8, 1.45, 5.0, { seed: 33, n: 12, roof: T.ROOF_SLATE, flag: 0xb8323a, levels: [70, 150] });
    use('banner', 205.22, 12.0, 0, { h: 3.0, face: 'x', c: 0xb8323a, len: 1.8 }); use('banner', 205.22, 34.0, 0, { h: 3.0, face: 'x', c: 0xb8323a, len: 1.8 });
    for (const g of [[204.6, 12, 3.4], [204.6, 36, 3.4]]) Kit.person({ role: 'guard', name: 'Gate guard', at: g, fixed: [1, 0.2] });
    B.box(206.4, HBR[0], 0, 3.6, HBR[1] - HBR[0], 0.08, { side: T.facade, P: CS(35, { band: 0 }), top: T.cobble, noShadow: true });
    for (const y of [HBR[0] - 0.25, HBR[1]]) { B.box(206.3, y, 0, 3.8, 0.25, 0.6, { side: T.facade, P: CS(36, { band: 0 }), top: flat(0xb4ad9e) }); B.block(206.3, y, 3.8, 0.25); }
    for (let i = 0; i < 16; i++) { const y = 7 + h2(i, 51) * 40, sd = i & 1 ? 1 : -1; if (y > HBR[0] - 1 && y < HBR[1] + 1) continue; B.bush(208.2 + sd * (1.9 + h2(i, 52) * 0.3), y, { s: 0.6 + h2(i, 53) * 0.4, noBlock: true, pal: i % 3 ? T.LEAF_G : T.LEAF_Y, flowers: null }); }
    tree(210.6, 14.0, { s: 1.2, pal: T.LEAF_Y, flowers: null }); tree(210.8, 31.0, { s: 1.3 }); tree(211.0, 40.6, { s: 1.1, pal: T.LEAF_D, flowers: null }); B.cart(210.2, 25.4);

    for (const h of inArea('highst')) house(h);
    // the Guildhall: stone below, two timber floors, a bell-cote
    { const s = BB.guildhall;
      const z = B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 2, axis: 'x', seed: 201, plaster: 0xeadfc4, shutter: 0x8a4038, roof: T.ROOF_SLATE, jetty: 0.14, allWin: true, dormer: [0.2, 0.8], tint: 0xb0a898,
        fy: [win(0.1), { k: 'open', x: 0.3, w: 30, h: 50, trim: STN, lit: true, lamp: false }, F.arch(0.5, 30, 62), { k: 'open', x: 0.7, w: 30, h: 50, trim: STN, lit: true, lamp: false }, win(0.9)], fx: [win(0.25), win(0.72)] });
      const rz = z + (s.d + 0.28) * 0.64; B.box(s.x + s.w / 2 - 0.45, s.y + s.d / 2 - 0.3, rz - 0.5, 0.9, 0.9, 1.3, { side: T.facade, P: { mat: 'timber', seed: 9, plaster: 0xeadfc4, beam: 0x4d3528, kinds: [0], feats: [{ k: 'awin', x: 0.5, y: 14, w: 12, h: 20, frame: 0x4a4038, lit: false, box: false }] }, noTop: true }); B.pyramid(s.x + s.w / 2 - 0.6, s.y + s.d / 2 - 0.45, rz + 0.8, 1.2, 1.2, 1.5, { P: { pal: T.ROOF_SLATE, seed: 8 }, ov: 0.05 });
      use('banner', s.x + 1.2, s.y + s.d + 0.02, 0, { h: 4.6, face: 'y', c: 0x34508f, len: 2.2 }); use('banner', s.x + s.w - 1.2, s.y + s.d + 0.02, 0, { h: 4.6, face: 'y', c: 0x34508f, len: 2.2 });
      B.box(s.x + s.w / 2 - 1.4, s.y + s.d, 0, 2.8, 0.6, 0.12, { side: T.facade, P: { mat: 'stone', seed: 5, tint: 0xa8a294 } }); use('stoneBench', 172.0, 18.4, 0, {}); use('stoneBench', 177.2, 18.4, 0, {}); }
    // the apothecary
    { const s = BB.apoth;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 2, axis: 'y', seed: 207, plaster: 0xe2d6b8, shutter: 0x4f7a52, roof: T.ROOF_RED, jetty: 0.16,
        fy: [door(0.3, { trim: WD }), { k: 'shop', x: 0.7, w: 44, h: 46, trim: WD, lit: true, lamp: false }], fx: [win(0.3), win(0.72)] });
      B.sign('y', s.x + s.w * 0.52, s.y + s.d, 1.7, 0x4a7a4a, 3); B.awning(s.x + s.w * 0.44, s.y + s.d, 2.05, 2.6, 0.9, 'y', GREEN, CREAM);
      for (let i = 0; i < 4; i++) B.pot(s.x + s.w + 0.5, s.y + 1.2 + i * 1.1, [0xa8604a, 0x8a5a4a][i & 1], 0.9); }
    // the draper's: the tallest house in the town
    { const s = BB.draper;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 3, axis: 'y', seed: 213, plaster: 0xf0dcae, shutter: 0x4a6688, roof: T.ROOF_RED, jetty: 0.15, allWin: true,
        fy: [{ k: 'shop', x: 0.3, w: 48, h: 46, trim: WD, lit: true, lamp: false }, door(0.7, { trim: STN })], fx: [win(0.2), win(0.5), win(0.8)] });
      B.sign('y', s.x + s.w * 0.5, s.y + s.d, 1.7, 0x6a4a7a, 3); frame(190.4, 18.9, 2.2, [0x8a3a5a, 0x3a6a8a, 0xd9c070, 0x4f7a52], 'x', 1.5); }
    // the Packhorse, where the carriers put up
    { const s = BB.packhorse;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 2, axis: 'x', seed: 219, plaster: 0xe9c9a0, shutter: 0x4f7a52, dormer: [0.3, 0.7], roof: T.ROOF_BROWN, jetty: 0.15, allWin: true,
        fy: [win(0.1), door(0.5, { trim: WD }), { k: 'open', x: 0.76, w: 30, h: 50, trim: STN, lit: true, lamp: false }], fx: [win(0.25), win(0.7)] });
      B.sign('y', s.x + s.w * 0.3, s.y + s.d, 1.7, 0x7a5a3a, 1); B.bunting(s.x + 0.2, s.y + s.d + 0.2, 3.3, s.x + s.w, s.y + s.d + 0.2, 3.3, [GREEN, CREAM, GOLD], 0.5);
      use('feastTable', 196.6, 18.7, 0, { len: 2.3, food: true }); use('feastTable', 200.4, 18.7, 0, { len: 2.3, food: true }); 
      // the stable yard across the street
      fence(197.4, 25.9, 203.5, 25.9, { gap: [199.6, 201.2] }); fence(197.4, 25.9, 197.4, 31.2); fence(197.4, 31.2, 203.5, 31.2);
      use('horse', 198.4, 28.0, 0, { coat: 'bay', face: 'y' }); use('horse', 199.8, 28.6, 0, { coat: 'dun', face: 'y' }); use('horse', 202.2, 27.6, 0, { coat: 'grey', face: '-y' });
      use('trough', 201.6, 30.2, 0, {}); use('hayBale', 198.0, 30.0, 0, { n: 2 }); use('saddleRack', 202.6, 32.0, 0, {}); }
    // the low shops on the south side of the street
    lowshop(BB.saddler, { roof: T.ROOF_BROWN, shop: true }); B.sign('x', 26.6, 177.0, 1.7, 0x8a5a3a, 2); use('saddleRack', 177.3, 30.6, 0, {});
    lowshop(BB.goldsmith, { roof: T.ROOF_SLATE, tint: 0xb6b0a4 }); B.sign('x', 26.6, 183.4, 1.7, 0xd9a83a, 0); B.lantern('x', 29.6, 183.4, 1.4);
    lowshop(BB.shambles, { roof: T.ROOF_RED, shop: true }); B.sign('x', 26.4, 195.6, 1.7, 0x8a3a34, 2); use('hangRack', 195.75, 30.0, 0, { len: 1.6, face: 'x' }); use('butcherBlock', 196.0, 25.4, 0, {});
    // the conduit: piped water, and the town's pride
    if (!use('fountain', 180.6, 22.4, 0, { r: 1.0, tiers: 2 })) B.cyl(180.6, 22.4, 0, 1.0, 0.5, 12, flat(0xb8b0a2), {});
    B.bench(185.0, 18.6, 'x'); for (const p of [[175.6, 24.9], [192.6, 24.9], [185.8, 24.8]]) B.bench(p[0], p[1], 'x');
    for (const p of [[171.6, 20.0], [179.6, 18.9], [186.6, 18.7], [189.7, 19.6], [196.0, 21.4], [202.2, 19.2], [202.2, 25.2], [184.0, 25.0], [190.4, 25.2], [188.9, 33.6], [176.9, 35.0], [198.6, 34.6]]) lamp(p[0], p[1]);
    B.bunting(179.6, 18.9, 2.5, 184.0, 25.0, 2.5, [RED, GOLD, BLUE, CREAM], 0.5); B.bunting(189.7, 19.6, 2.5, 190.4, 25.2, 2.5, [BLUE, CREAM, GOLD], 0.5); B.bunting(196.0, 21.4, 2.5, 202.2, 25.2, 2.5, [RED, CREAM, GREEN], 0.6);
    B.cart(193.6, 22.8); B.crate(192.2, 23.4); B.sack(192.6, 24.0); B.barrel(178.6, 19.2); B.crate(186.0, 26.2, 0, 0.45); use('stack', 173.6, 31.4, 0, { kind: 'crates' });
    // behind the street: yards, gardens, the gate lodge
    use('vegPatch', 173.0, 45.0, 0, { w: 2.4, d: 1.3 }); use('laundry', 178.4, 38.0, 0, { len: 2.2, seed: 5 }); hedge(172.0, 37.0, 5.6, 0.5); use('vegPatch', 185.2, 41.0, 0, { w: 1.4, d: 2.4 });
    use('flowerbed', 180.4, 46.2, 0, { w: 2.4, d: 0.9, kind: 'mixed', edge: 'wood' }); for (let i = 0; i < 5; i++) B.cyl(184.2 + (i % 3) * 0.3, 46.0 + ((i / 3) | 0) * 0.3, 0, 0.1, 0.34, 6, flat(0xf0e6c8), { top: flat(0xffe08a) });
    for (let i = 0; i < 6; i++) { const x = 190.8 + (i % 2) * 2.8, y = 38.4 + ((i / 2) | 0) * 3.2; if (!use('orchardTree', x, y, 0, { seed: i + 9, kind: ['apple', 'plum', 'pear'][i % 3], blossom: i % 2 === 0 })) tree(x, y, { s: 0.9, flowers: T.APPLE, fp: 0.04 }); }
    fence(189.8, 36.6, 195.6, 36.6, { gap: [192.0, 193.2] }); use('beehive', 195.0, 46.4, 0, {}); woodpile(197.0, 44.2, 5, 'x'); B.barrel(202.6, 38.6); use('weaponRack', 201.5, 43.4, 0, { kind: 'spears', shields: true });
    tree(172.2, 9.0, { s: 1.3, pal: T.LEAF_D, flowers: null, n: 10 }); tree(186.0, 9.4, { s: 1.0, flowers: T.BLOSSOM }); tree(190.0, 8.4, { s: 0.9 }); tree(171.6, 33.4, { s: 1.0, flowers: T.APPLE, fp: 0.04 }); oak(182.6, 32.6, 1.3);
    for (let i = 0; i < 12; i++) if (Math.abs(172 + h2(i, 61) * 30 - 188) > 2) B.bush(172 + h2(i, 61) * 30, 47.0 + h2(i, 62) * 0.8, { s: 0.8 + h2(i, 63) * 0.5, noBlock: true });
    linksOf('highst');
  }

  /* ---------------- Tanners' Row and the quay ---------------- */
  const QBK = [[126, 68.9], [138, 69.4], [143.2, 71.6], [145.6, 76], [146, 84]], QRIV = 82.0, QJ = [[153.0, 154.4, 86.6], [162.4, 163.8, 85.6]], QBR = [144.3, 147.5, 77.4, 80.4];
  const qWet = (x, y) => (y > QRIV || pline(x, y, QBK) < 0.95) && !inRect([QBR[0], QBR[2], QBR[1], QBR[3]], x, y) && !QJ.some(j => x > j[0] && x < j[1] && y < j[2]);
  function quay(a) {
    const I = INNER.quay;
    ground(a, (x, y) => {
      const n = T.fbm(x * 0.6, y * 0.6), e = (n - 0.5) * 1.4, db = pline(x, y, QBK), w2 = (T.vn(x * 1.3, y * 1.3) - 0.5) * 0.25;
      if (y > QRIV + (x < 147.6 ? w2 : 0)) return y < QRIV + 0.22 ? mul(0x4a8a86, 0.9) : T.water(x * 0.6, y);
      if (db < 0.95 + w2) return db > 0.78 + w2 ? mul(0x4a8a86, 0.9) : T.water(x, y * 0.7);
      if (x > 147.6 && y > QRIV - 0.42) return mul(T.stoneAt(Math.floor(x * 32), Math.floor(y * 40), 31, 0xb4ada0), 1.0);         // the quay wall
      if (db < 1.3 + w2) return (h2(Math.floor(x * 32) >> 1, Math.floor(y * 32) >> 1) < 0.25) ? 0x8f8a84 : T.dirt(x, y);
      if (x > 147.2 && y > 76.4 + e * 0.5) return n > 0.66 ? T.dirt(x, y) : T.cobble(x, y);                                        // the quay
      if (road(x, y, [[126, 78.6], [148, 78.9]], 1.4)) return T.dirt(x, y);
      if (Math.abs(x - 152.2) < 1.15 + e * 0.5 && y < 77) return T.dirt(x, y);                                                    // Tanners' Row
      if (x > 131 && x < 143.6 + e && y > 55.8 && y < 67.4 + e * 0.5) return mul(T.dirt(x, y), 0.88);                              // the tan yard
      if (road(x, y, [[152.2, 62], [143.4, 61.4]], 0.7) || road(x, y, [[152.2, 69.6], [165, 73.6]], 0.7) || road(x, y, [[152.2, 56], [170, 56.6]], 0.6) || road(x, y, [[133.4, 76.6], [133.4, 78.6]], 0.5)) return T.dirt(x, y);
      return T.grass(x, y);
    }, (x, y) => { const w2 = (T.vn(x * 1.3, y * 1.3) - 0.5) * 0.25; if (y > QRIV + w2) return y < QRIV + 0.22 ? mul(0x4a8a86, 0.9) : T.water(x * 0.6, y); const db = pline(x, y, QBK); return db < 0.95 ? T.water(x, y * 0.7) : db < 1.3 ? T.dirt(x, y) : null; });
    fringe(a, { skip: (x, y) => y > QRIV - 0.6 || pline(x, y, QBK) < 1.6 });
    flood([a.bounds[0], I[1], a.bounds[2], a.bounds[3]], qWet);
    // bridge, jetties, boats, the crane
    B.box(QBR[0], QBR[2], 0, QBR[1] - QBR[0], QBR[3] - QBR[2], 0.07, { side: flat(0x6a4a34), top: (s, t) => T.planks(s, t, 0x9a7650), noShadow: true });
    for (const y of [QBR[2] - 0.2, QBR[3]]) { B.box(QBR[0], y, 0, QBR[1] - QBR[0], 0.2, 0.55, { side: T.facade, P: CS(33, { band: 0 }), top: flat(0xb4ad9e) }); B.block(QBR[0], y, QBR[1] - QBR[0], 0.2); }
    for (const j of QJ) { B.box(j[0], QRIV - 0.5, 0, j[1] - j[0], j[2] - QRIV + 0.5, 0.07, { side: flat(0x4a3426), top: (s, t) => T.planks(t, s, 0x9a7650), noShadow: true }); for (let y = QRIV + 0.6; y < j[2]; y += 1.5) { post(j[0] - 0.02, y, 0.7, 0x4a3426, 0.09); post(j[1] + 0.02, y, 0.7, 0x4a3426, 0.09); } }
    boat(155.0, 83.0, 2.4, 'y', 0x7a5a3c, { afloat: true }); boat(160.8, 82.6, 2.2, 'y', 0x5a6a7a, { afloat: true }); boat(164.6, 82.8, 4.6, 'x', 0x6a4a34, { afloat: true, mast: true }); boat(149.0, 83.4, 2.2, 'x', 0x8a6a48, { afloat: true });
    boat(140.6, 79.9, 2.2, 'x', 0x7a5a3c, { z: 0, block: true }); boat(136.0, 80.2, 2.0, 'x', 0x5a6a7a, { z: 0, block: true });
    { const cx = 158.6, cy = 80.7; B.cyl(cx, cy, 0, 0.5, 0.3, 10, flat(0x8a857c), { top: flat(0x9a958a) }); B.cyl(cx, cy, 0.3, 0.13, 3.3, 8, flat(0x5a4030), {}); B.box(cx - 0.08, cy - 0.3, 3.4, 0.16, 2.6, 0.16, { side: flat(0x6a4a34), top: flat(0x8a6846), noShadow: true });
      B.box(cx - 0.015, cy + 2.1, 1.3, 0.03, 0.03, 2.1, { side: flat(0xc9b48a), noShadow: true }); B.box(cx - 0.25, cy + 1.85, 0.8, 0.5, 0.5, 0.5, { side: T.wood, P: { c: 0x9a7448, crate: true }, top: T.woodTop, noShadow: true }); B.blockC(cx, cy, 0.5); }
    use('stack', 156.2, 79.6, 0, { kind: 'barrels' }); use('stack', 160.6, 80.2, 0, { kind: 'crates', seed: 4 }); B.barrel(165.2, 80.6); B.barrel(165.8, 80.8); B.sack(151.2, 80.6); B.sack(151.6, 80.9, 0, 0xb89a6a); B.crate(168.6, 80.4); use('stack', 148.6, 80.0, 0, { kind: 'sacks', seed: 2 });
    for (const x of [150.0, 157.4, 161.4, 167.2, 170.4]) { B.cyl(x, QRIV - 0.2, 0, 0.11, 0.36, 6, flat(0x4a4038), { top: flat(0x6a6058) }); }

    for (const h of inArea('quay')) house(h);
    // the tannery: house, pits, hides
    { const s = BB.tannery;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 1, h0: 2.2, base: 'stone', axis: 'x', seed: 231, tint: 0x8a8274, plaster: 0xdccfb0, roof: T.ROOF_BROWN, fy: [{ k: 'open', x: 0.26, w: 40, h: 52, trim: 0x6a5a4a, lit: false, lamp: false }, win(0.52, { box: false }), door(0.7, { trim: WD })], fx: [win(0.5, { box: false })] });
      B.sign('y', s.x + s.w * 0.88, s.y + s.d, 1.7, 0x7a5a3a, 3);
      for (const [px, py, c] of [[133, 59, 0x4a3020], [135.2, 59, 0x5a3a22], [137.4, 59, 0x3a2a1c], [133, 61.6, 0x6a4426], [135.2, 61.6, 0x4a3020], [137.4, 61.6, 0x5a3a22], [140.4, 59.2, 0xd8d4c4]]) { B.cyl(px, py, 0, 0.72, 0.22, 12, T.facade, { P: CS(40, { band: 0, tint: 0x9a9284 }), top: (u, v, q, ua, va) => (Math.hypot(ua - 0.5, va - 0.5) > 0.4 ? 0xa39c90 : mul(c, 0.9 + h2(Math.floor(ua * 20), Math.floor(va * 20)) * 0.2)) }); B.blockC(px, py, 0.72); }
      frame(132.2, 64.8, 2.3, [0xb88a5a, 0x9a6a3c, 0xc9a070], 'x'); frame(135.5, 65.2, 2.3, [0x8a5a34, 0xb88a5a], 'x'); frame(138.8, 64.8, 2.3, [0xc9a070, 0x9a6a3c], 'x');
      heap(141.8, 62.8, 0.7, 0x6a4a2c); B.barrel(140.2, 56.6); B.barrel(140.9, 56.8, 0, 0x6a4a34); use('trough', 131.6, 56.6, 0, {}); woodpile(141.6, 65.6, 5, 'x'); }
    // the ropewalk: a long shed and the walk beside it
    { const s = BB.ropewalk;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 0, h0: 2.0, rise: 1.5, base: 'timber', axis: 'x', seed: 237, plaster: 0xdccfb0, roof: T.ROOF_BROWN, fy: [door(0.12, { trim: WD }), win(0.35, { box: false }), win(0.6, { box: false }), win(0.85, { box: false })], fx: [win(0.5, { box: false })] });
      for (const x of [154.8, 162.0, 169.2]) { post(x, 55.2, 1.0); post(x, 55.8, 1.0); B.box(x - 0.05, 55.15, 0.95, 0.1, 0.75, 0.08, { side: flat(0x6a4a34), noShadow: true }); B.blockC(x, 55.5, 0.3); }
      for (const y of [55.3, 55.5, 55.7]) B.box(154.8, y, 1.0, 14.4, 0.035, 0.035, { side: flat(0xc9b48a), top: flat(0xd9c8a0), noShadow: true });
      for (let i = 0; i < 4; i++) B.cyl(158.4 + i * 0.5, 54.4, 0, 0.2, 0.16 + (i & 1) * 0.12, 8, flat(0xc9b48a), { top: flat(0xb8a070), inner: 0.4 }); B.block(158.2, 54.2, 2.0, 0.4); }
    // the wool warehouse
    { const s = BB.warehouse;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 1, h0: 2.6, fh: 2.0, base: 'stone', axis: 'y', seed: 243, tint: 0x9a9082, plaster: 0xdccfb0, roof: T.ROOF_SLATE, jetty: 0.08, chimney: false,
        fy: [{ k: 'door', x: 0.5, w: 46, h: 76, trim: 0x8a8070 }, F.slit(0.14, 60), F.slit(0.86, 60)], fx: [F.slit(0.25, 60), F.slit(0.5, 60), F.slit(0.75, 60)], gfeat: { k: 'door', w: 18, h: 30, y: 4 } });
      B.box(s.x + s.w / 2 - 0.08, s.y + s.d, 6.0, 0.16, 1.1, 0.16, { side: flat(0x5a4030), noShadow: true }); B.box(s.x + s.w / 2 - 0.015, s.y + s.d + 0.95, 3.6, 0.03, 0.03, 2.4, { side: flat(0xc9b48a), noShadow: true });
      EB([s.x + s.w / 2, s.y + s.d + 0.97, 3.3], 0.34, (dx, dy, ix, iy) => mul(0xe8e0cc, ((ix + iy) & 3) === 0 ? 0.88 : 1));
      use('stack', 156.0, 69.0, 0, { kind: 'sacks' }); use('stack', 161.6, 69.0, 0, { kind: 'sacks', seed: 5 }); B.cart(153.6, 71.0); }
    // the Eel Pot
    { const s = BB.eelpot;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 1, axis: 'x', seed: 249, plaster: 0xe9d2a2, shutter: 0x4a6688, roof: T.ROOF_RED, jetty: 0.15, fy: [door(0.4, { trim: WD }), { k: 'open', x: 0.78, w: 26, h: 46, trim: STN, lit: true, lamp: false }], fx: [win(0.3), win(0.72)] });
      B.sign('y', s.x + s.w * 0.12, s.y + s.d, 1.6, 0x3f5f8a, 1); use('feastTable', 165.0, 74.4, 0, { len: 2.3, food: true }); B.barrel(169.9, 73.0); B.barrel(170.2, 73.7); }
    // smokehouse, nets, the well
    B.box(146.6, 63.2, 0, 2.6, 2.6, 2.0, { side: T.facade, noTop: true, Px: CS(52, { band: 0, tint: 0x8a8478, feats: [{ k: 'door', x: 0.5, w: 16, h: 40, trim: 0x6a5a4a }] }), Py: CS(53, { band: 0, tint: 0x8a8478 }) }); B.pyramid(146.5, 63.1, 2.0, 2.8, 2.8, 1.6, { P: { pal: T.ROOF_BROWN, seed: 4 }, ov: 0.1 }); B.block(146.6, 63.2, 2.7, 2.7); B.smokes.push([147.9, 64.5, 3.7]);
    frame(146.6, 67.0, 2.0, [0x9aaab4, 0x8a9aa6, 0xb8a078], 'x', 1.2);
    for (const p of [[157.4, 74.6], [160.6, 74.8]]) { post(p[0], p[1], 1.5); post(p[0] + 2.2, p[1], 1.5); Q([p[0], p[1], 0.3], [2.2, 0, 0], [0, 0, 1.2], netTex(0x8a7a5a), { n: [0, 1, 0], cut: true, noShadow: true }); B.block(p[0], p[1] - 0.1, 2.2, 0.2); }
    frame(166.2, 64.8, 2.0, [0x8a7a5a, 0x9a8a6a], 'x', 1.3); use('wellRoofed', 150.0, 67.8, 0, {});
    for (let i = 0; i < 5; i++) B.cyl(163.2 + (i % 3) * 0.34, 76.0 + ((i / 3) | 0) * 0.34, 0, 0.15, 0.3, 8, (s, t) => (Math.floor(t * 12) % 3 === 0 ? 0x6a5a3a : 0x9a8a5a), { top: flat(0x4a3a2a) }); B.block(163.0, 75.8, 1.1, 0.8);
    use('laundry', 135.8, 76.5, 0, { len: 1.9, seed: 8 }); use('vegPatch', 130.6, 76.6, 0, { w: 1.6, d: 1.4 }); use('vegPatch', 164.4, 64.0, 0, { w: 1.4, d: 2.0 }); use('vegPatch', 143.8, 56.4, 0, { w: 2.2, d: 1.2 }); hens(169.0, 74.6, 5, 71);
    for (const p of [[150.6, 77.4], [155.6, 77.0], [162.0, 77.6], [168.8, 77.6], [153.4, 69.0], [153.4, 58.6], [151.0, 52.4], [143.6, 77.0], [141.6, 77.4]]) lamp(p[0], p[1]);
    for (let i = 0; i < 26; i++) { const t = h2(i, 81), x = 130 + t * 14, y = (x < 138 ? 68.9 + (x - 126) * 0.042 : 69.4 + (x - 138) * 0.42) + (i & 1 ? 1.5 : -1.5); if (pline(x, y, QBK) < 1.25 || (x > 130.8 && x < 144 && y < 68)) continue; B.bush(x, y, { s: 0.6 + h2(i, 83) * 0.4, noBlock: true, pal: i % 3 ? T.LEAF_G : T.LEAF_Y, flowers: i % 4 ? null : undefined }); }
    for (let i = 0; i < 9; i++) B.bush(130.4 + h2(i, 85) * 13, QRIV - 0.5 + h2(i, 86) * 0.3, { s: 0.5 + h2(i, 87) * 0.4, noBlock: true, pal: T.LEAF_Y, flowers: null });
    tree(144.6, 68.4, { s: 1.0, pal: T.LEAF_Y, flowers: null }); tree(170.2, 51.6, { s: 1.2 }); tree(166.2, 49.6, { s: 1.0, flowers: T.BLOSSOM }); tree(171.0, 63.4, { s: 1.1 }); oak(165.2, 59.6, 1.2);
    linksOf('quay');
  }

  /* ---------------- All Hallows and the Back Lanes ---------------- */
  function church(a) {
    const PATH = [[188, 8], [188, -2], [188.8, -14], [189.4, -26.8]], YARD = [171, -14.6, 186.6, 3.4];
    ground(a, (x, y) => {
      const n = T.fbm(x * 0.6, y * 0.6);
      if (road(x, y, PATH, 1.1) || road(x, y, [[188.4, -8.6], [183.6, -10.2], [178.8, -13]], 0.9)) return n > 0.6 ? T.dirt(x, y) : gravelC(x, y);
      if (road(x, y, [[186, -27], [208, -27.2]], 0.8)) return gravelC(x, y);
      if (road(x, y, [[189.2, -16], [209.6, -16.2]], 1.0) || road(x, y, [[194, -8], [208.6, -7.6]], 0.9) || road(x, y, [[192, -16], [192, -8]], 0.7) || road(x, y, [[208.6, -16], [208.8, -6]], 0.7) || road(x, y, [[189, -1.2], [206, -0.6]], 0.6)) return mul(T.dirt(x, y), 0.9);
      if (x > 175.6 && x < 182 && y > -14.8 && y < -11.2) return gravelC(x, y);
      return T.grass(x, y);
    });
    fringe(a);
    // the church: nave, tower, porch
    { const s = BB.church, ST = { mat: 'stone', seed: 260, tint: 0xb0aaa0, band: 0, quoin: true }, g = (x, y, h) => ({ k: 'glass', x, y: y || 40, w: 16, h: h || 84 }), X1 = s.x + s.w, Y1 = s.y + s.d;
      B.box(s.x, s.y, 0, s.w, s.d, 4.2, { side: T.facade, noTop: true, Px: Object.assign({}, ST, { feats: [g(0.12), g(0.3), g(0.48), g(0.66), g(0.86)] }), Py: Object.assign({}, ST, { seed: 261, feats: [F.arch(0.5, 30, 66), g(0.14, 50, 60), g(0.86, 50, 60)] }) });
      B.gable(s.x, s.y, 4.2, s.w, s.d, 3.9, 'y', { P: { pal: T.ROOF_SLATE, seed: 16 }, GP: Object.assign({}, ST, { gfeat: { k: 'glass', w: 24, h: 50, y: 10 } }), ov: 0.3 });
      for (const f of [0.21, 0.39, 0.57, 0.76]) B.box(X1, Y1 - f * s.d - 0.25, 0, 0.45, 0.5, 3.2, { side: T.facade, P: CS(262, { band: 0, tint: 0xa8a298 }), top: flat(0xc4bdb0) });
      const tx = s.x + 0.8, ty = s.y - 5.2, TW = Object.assign({}, ST, { seed: 263, feats: [F.slit(0.5, 70), F.slit(0.5, 170), { k: 'awin', x: 0.5, y: 300, w: 18, h: 44, frame: 0x4a4038, lit: false, sill: 0xc4bcaa, box: false }] });
      B.box(tx, ty, 0, 6, 5.4, 9.4, { side: T.facade, noTop: true, P: TW }); B.box(tx - 0.14, ty - 0.14, 9.4, 6.28, 5.68, 0.3, { side: flat(0xbdb5a4) }); B.pyramid(tx + 0.3, ty + 0.3, 9.7, 5.4, 4.8, 4.4, { P: { pal: T.ROOF_SLATE, seed: 18 }, ov: 0.1 });
      EB([tx + 3, ty + 2.7, 14.3], 0.14, () => 0xd9b04a); B.box(tx + 2.96, ty + 2.66, 13.9, 0.08, 0.08, 0.5, { side: flat(0xd9b04a), noShadow: true });
      B.block(s.x, s.y, s.w + 0.5, s.d + 0.1); B.block(tx, ty, 6.1, 5.5);
      B.box(s.x + s.w / 2 - 1.2, Y1, 0, 2.4, 0.6, 0.12, { side: T.facade, P: { mat: 'stone', seed: 5, tint: 0xa8a294 } }); B.lantern('y', s.x + s.w / 2 + 1.1, Y1, 1.6); B.ivy('y', s.x + 0.7, Y1, 3.2, 41, 0.5); B.ivy('x', Y1 - 2.4, X1, 3.0, 43, 0.6); }
    // the churchyard
    lowWall(YARD[0], YARD[3], YARD[2] + 0.3, YARD[3]); lowWall(YARD[2], YARD[1] + 3.4, YARD[2], YARD[3], [-10.2, -8.3]);
    for (let i = 0; i < 34; i++) { const cx = 172.2 + (i % 7) * 1.9 + h2(i, 91) * 0.5, cy = -7.4 + ((i / 7) | 0) * 2.4 + h2(i, 92) * 0.5; if (Math.hypot(cx - 181, cy + 5) < 1.7 || (cx < 176.4 && cy > -5.2) || cx > 185.6 || pline(cx, cy, [[188.4, -8.6], [183.6, -10.2], [178.8, -13]]) < 1.4) continue; headstone(cx, cy, i + 20); }
    { const cx = 181, cy = -5; B.cyl(cx, cy, 0, 0.9, 0.16, 8, flat(0xb4ada0), { top: Kit.paving }); B.cyl(cx, cy, 0.16, 0.6, 0.16, 8, flat(0xb4ada0), { top: Kit.paving }); B.cyl(cx, cy, 0.32, 0.11, 2.0, 8, flat(0xbdb5a4), {}); B.box(cx - 0.3, cy - 0.06, 1.9, 0.6, 0.12, 0.12, { side: flat(0xc4bdb0) }); B.blockC(cx, cy, 0.9); }
    if (B.flora) { B.flora.pine(172.4, -12.6, 0, 1.0); B.flora.pine(184.8, -1.0, 0, 0.9); B.flora.pine(172.6, 1.6, 0, 0.85); B.flora.pine(184.6, -12.8, 0, 0.8); }
    use('sarcophagus', 173.6, -11.4, 0, {}); woodpile(172.0, 0.4, 4, 'x');
    for (const h of inArea('church')) house(h);
    // the vicarage
    use('flowerbed', 186.8, -27.6, 0, { w: 1.6, d: 0.8, kind: 'roses' }); use('flowerbed', 190.6, -27.6, 0, { w: 1.2, d: 0.8, kind: 'lavender' }); use('trellis', 187.6, -28.18, 0, { w: 1.2 });
    // the almshouse: one long roof, a door for every bedesman
    { const s = BB.almshouse;
      B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 0, h0: 2.2, rise: 2.2, base: 'stone', axis: 'x', seed: 271, tint: 0xa8a090, plaster: 0xe2d6b8, roof: T.ROOF_SLATE, chimney: false,
        fy: [0.08, 0.29, 0.5, 0.71, 0.92].map(x => door(x, { trim: STN, w: 16, h: 40 })).concat([0.185, 0.395, 0.605, 0.815].map(x => win(x))), fx: [win(0.5)] });
      for (const f of [0.18, 0.5, 0.82]) { const cx = s.x + s.w * f, cy = s.y + s.d * 0.5; B.box(cx, cy, 2.2, 0.5, 0.5, 3.0, { side: T.facade, P: { mat: 'stone', seed: 275, tint: 0x9a6a58 } }); B.smokes.push([cx + 0.25, cy + 0.25, 5.4]); }
      for (const x of [194.4, 196.2, 201.0, 202.8]) use('stool', x, -28.2, 0, {});
      use('vegPatch', 193.6, -25.6, 0, { w: 2.6, d: 1.2 }); use('vegPatch', 200.4, -25.6, 0, { w: 2.6, d: 1.2 }); use('beehive', 206.6, -25.4, 0, {}); hedge(193.2, -23.8, 12.6, 0.5, { h: 0.6 }); use('sundial', 198.4, -25.2, 0, {}); }
    // the Back Lanes
    use('wellRoofed', 190.6, -12.6, 0, {}); use('laundry', 196.6, -15.0, 0, { len: 2.4, seed: 3 }); use('laundry', 202.0, -6.6, 0, { len: 2.2, seed: 7 }); frame(204.2, -14.6, 2.0, [0x8a7a6a, 0x6a6a7a, 0x9a8a6a, 0x7a5a4a], 'x', 1.3);
    heap(209.6, -4.6, 0.9, 0x4a4030); heap(210.4, -6.2, 0.6, 0x5a4a34); fence(206.4, -3.4, 210.6, -3.4); fence(206.4, -3.4, 206.4, 0.4); fence(206.4, 0.4, 210.6, 0.4); heap(208.4, -1.4, 0.4, 0xd8a8a0); heap(209.4, -2.2, 0.36, 0xc89890);
    B.cart(192.6, -4.6); B.barrel(197.2, -9.0); B.crate(203.0, -16.9, 0, 0.45); B.sack(194.2, -17.2); hens(199.6, -9.4, 5, 93); hens(193.4, -1.6, 4, 95); use('vegPatch', 196.4, 1.6, 0, { w: 2.6, d: 1.3 }); use('vegPatch', 201.6, 2.0, 0, { w: 2.4, d: 1.3 }); use('vegPatch', 209.2, -12.6, 0, { w: 1.4, d: 2.2 });
    for (const p of [[189.4, -3.2], [187.0, -14.2], [190.6, -25.4], [199.2, -26.4], [206.6, -27.6], [193.6, -15.2], [201.0, -15.0], [198.0, -7.0], [205.4, -6.6]]) lamp(p[0], p[1]);
    oak(207.6, -32.4, 1.4); tree(190.2, -20.6, { s: 1.0, flowers: T.BLOSSOM }); tree(209.8, -22.6, { s: 1.1, pal: T.LEAF_Y, flowers: null }); tree(192.0, 3.4, { s: 1.0, flowers: T.APPLE, fp: 0.04 }); tree(208.6, 3.6, { s: 1.2 }); tree(184.0, -32.0, { s: 1.1, pal: T.LEAF_D, flowers: null }); tree(172.0, -18.0, { s: 1.2, pal: T.LEAF_D, flowers: null, n: 10 }); tree(172.6, -25.0, { s: 1.0 });
    linksOf('church');
  }
  const gravelC = (x, y) => (h2(Math.floor(x * 32) >> 1, Math.floor(y * 32) >> 1) < 0.5 ? 0xcfc4a8 : 0xbdb294);

  /* ---------------- the Fair Green and the farms ---------------- */
  const GFIELDS = [[178.6, 49.2, 185.6, 55.4], [186.6, 82.6, 195.4, 89.7], [201.6, 85.2, 211.7, 89.7], [170.4, 73.6, 174.4, 79.6]], MAY = [188, 66.6];
  const BOOTHS = [['b_ribbons', 'the ribbon booth', 'wares', 181.4, 60.2, 'y', PURP, CREAM], ['b_ale', 'the ale booth', 'pies', 185.2, 59.8, 'y', GOLD, RED], ['b_ginger', 'the gingerbread booth', 'bread', 190.9, 59.8, 'y', RED, CREAM], ['b_cheap', "the cheapjack's booth", 'cheese', 194.6, 60.2, 'y', BLUE, GOLD]];
  function green(a) {
    ground(a, (x, y) => {
      const n = T.fbm(x * 0.6, y * 0.6);
      for (const f of GFIELDS) if (inRect(f, x, y)) return wheat(x, y);
      if (road(x, y, [[188, 46], [188, 60]], 1.3) || road(x, y, [[188, 57.4], [200, 57.4], [208, 57.8]], 0.8) || road(x, y, [[188, 56.4], [177.4, 56.2]], 0.7) || road(x, y, [[185.6, 66.8], [178.4, 64.4]], 0.6) || road(x, y, [[188, 70], [190.4, 78.6], [198.6, 80.8]], 0.7) || road(x, y, [[187, 69.6], [181, 78.4], [177.6, 85.4]], 0.6) || road(x, y, [[198.6, 80.8], [207.2, 76.8]], 0.5)) return T.dirt(x, y);
      const dm = Math.hypot(x - MAY[0], y - MAY[1]); if (dm < 2.6 + (n - 0.5) * 1.2) return mul(T.dirt(x, y), 1.04);                // trodden bare round the maypole
      if (y > 57.6 && y < 63.4 && x > 180.6 && x < 198 && n > 0.52) return T.dirt(x, y);
      if (x > 196.6 && y > 55.6 && y < 60.6 + (n - 0.5)) return n > 0.56 ? T.cobble(x, y) : T.dirt(x, y);                           // Longacre's yard
      if (x < 180 && y > 60 && y < 72.6 && x > 176.6) return T.dirt(x, y);
      return T.grass(x, y);
    });
    fringe(a);
    for (const h of inArea('green')) house(h);
    // the windmill on its mound
    { const cx = 175.6, cy = 53.4; B.cyl(cx, cy, 0, 1.9, 0.5, 14, (s, t) => mul(0x5a9a48, 0.8 + h2(Math.floor(s * 60), Math.floor(t * 20)) * 0.2), { top: T.grass });
      B.cyl(cx, cy, 0.5, 1.25, 1.5, 12, T.facade, { P: CS(281, { band: 0, tint: 0xa8a294 }) }); B.cyl(cx, cy, 2.0, 0.22, 0.9, 8, flat(0x4a3426), {});
      const bx = cx - 1.4, by = cy - 1.4, wd = (s, t) => T.planks(t * 0.6, s, 0x8a6a48);
      B.box(bx, by, 2.5, 2.8, 2.8, 3.4, { side: wd, noTop: true }); B.gable(bx, by, 5.9, 2.8, 2.8, 1.5, 'y', { P: { pal: T.ROOF_BROWN, seed: 21 }, GP: { mat: 'timber', seed: 283, plaster: 0x8a6a48, beam: 0x4d3528 }, ov: 0.15 });
      B.box(cx - 0.3, by + 2.8, 2.5, 0.6, 0.04, 1.1, { side: flat(0x4a3426), noShadow: true }); B.box(cx - 0.08, by + 2.8, 4.75, 0.16, 0.7, 0.16, { side: flat(0x4a3426), noShadow: true });
      const R = 3.0, sail = (u, v, q, ua, va) => { const dx = (ua - 0.5) * 2, dy = (va - 0.5) * 2, c = 0.7071, px = dx * c - dy * c, py = dx * c + dy * c; for (const [p, q2] of [[px, py], [py, -px], [-px, -py], [-py, px]]) { if (p > 0.08 && p < 0.98 && q2 > -0.035 && q2 < 0.03) return 0x5a4030; if (p > 0.22 && p < 0.96 && q2 >= 0.03 && q2 < 0.26) { const gx = Math.floor(p * 26), gy = Math.floor(q2 * 26); return (gx % 3 === 0 || gy % 3 === 0) ? 0x7a5a3c : (h2(gx, gy) < 0.85 ? 0xe2d8c0 : -1); } } return Math.hypot(dx, dy) < 0.07 ? 0x3a2c22 : -1; };
      Q([cx - R, by + 3.5, 4.85 - R], [2 * R, 0, 0], [0, 0, 2 * R], sail, { n: [0, 1, 0], cut: true });
      B.blockC(cx, cy, 1.9); use('stack', 177.0, 54.4, 0, { kind: 'sacks', seed: 6 }); B.cart(171.0, 57.2); }
    // Longacre: farmhouse and great barn
    { const s = BB.barn1, P0 = { mat: 'timber', seed: 290, plaster: 0x8a6a48, beam: 0x4d3528, kinds: [1, 2, 3], feats: [{ k: 'door', x: 0.5, w: 46, h: 70, trim: 0x5a4030 }] };
      B.box(s.x, s.y, 0, s.w, s.d, 2.6, { side: T.facade, noTop: true, Py: P0, Px: Object.assign({}, P0, { seed: 291, feats: [] }) }); B.gable(s.x, s.y, 2.6, s.w, s.d, 3.6, 'y', { P: { seed: 23 }, tex: thatch, GP: { mat: 'timber', seed: 292, plaster: 0x8a6a48, beam: 0x4d3528, deco: true }, ov: 0.4 }); B.block(s.x - 0.1, s.y - 0.1, s.w + 0.3, s.d + 0.3);
      use('hayBale', 203.0, 57.8, 0, { n: 3 }); B.cart(200.6, 58.6); use('trough', 197.4, 58.8, 0, {}); hens(204.4, 59.0, 6, 97); heap(210.6, 58.4, 0.6, 0x5a4a30); use('stack', 209.0, 57.4, 0, { kind: 'sacks', seed: 9 });
      for (const p of [[207.6, 62.6], [209.8, 63.6], [208.2, 65.4]]) { stook(p[0], p[1], 1.9); } }
    // Brook End: farmhouse, byre, cows of a sort
    { const s = BB.byre; B.house({ x: s.x, y: s.y, w: s.w, d: s.d, floors: 0, h0: 2.0, rise: 1.8, base: 'timber', axis: 'x', seed: 297, plaster: 0xdccfb0, roof: T.ROOF_BROWN, chimney: false, fx: [{ k: 'open', x: 0.5, w: 40, h: 50, trim: 0x5a4030, lit: false, lamp: false }], fy: [win(0.5, { box: false })] });
      fence(177.0, 72.4, 180.2, 72.4); use('trough', 178.6, 71.2, 0, {}); use('hayBale', 178.6, 67.0, 0, { n: 2 }); heap(177.4, 59.4, 0.5, 0x5a4a30); use('vegPatch', 178.8, 58.0, 0, { w: 2.2, d: 1.2 }); }
    // the fair: maypole, booths, stage, wrestling ring, butts
    { B.cyl(MAY[0], MAY[1], 0, 0.09, 5.2, 8, (s, t) => (Math.floor((s * 4 + t * 26)) & 1 ? 0xc8503c : 0xeadfc4), {}); EB([MAY[0], MAY[1], 5.3], 0.3, T.leaves(T.LEAF_G, T.FLOWERS, 0.4)); B.blockC(MAY[0], MAY[1], 0.25);
      for (let i = 0; i < 6; i++) { const an = i / 6 * 6.283 + 0.4; B.bunting(MAY[0], MAY[1], 5.0, MAY[0] + Math.cos(an) * 3.4, MAY[1] + Math.sin(an) * 3.4, 0.3, [[RED, GOLD], [BLUE, CREAM], [GREEN, GOLD]][i % 3], 0.2); } }
    for (const s of BOOTHS) stall({ id: s[0], kind: s[2], x: s[3], y: s[4], face: s[5], a: s[6], b: s[7] });
    B.box(181.0, 70.8, 0, 3.4, 2.2, 0.5, { side: T.wood, P: { c: 0x7a5a3c }, top: (s, t) => T.planks(s, t, 0xa88254) }); B.block(181.0, 70.8, 3.4, 2.2);
    for (const x of [181.05, 184.3]) B.box(x, 70.85, 0.5, 0.1, 0.1, 2.3, { side: T.wood, P: { c: 0x6a4a34 } }); Q([181.1, 70.9, 0.9], [3.2, 0, 0], [0, 0, 1.8], T.stripe, { P: { a: RED, b: GOLD, w: 9 }, n: [0, 1, 0] }); B.bunting(181.1, 70.9, 2.8, 184.4, 73.0, 1.4, [RED, GOLD, BLUE], 0.3);
    use('drum', 182.0, 71.8, 0.5, {}); use('lute', 183.4, 71.6, 0.5, {});
    use('sparRing', 191.6, 70.4, 0, { w: 3.2, d: 3.0 }); use('archeryButt', 199.4, 64.0, 0, { face: 'y', range: 5 }); use('archeryButt', 201.6, 63.8, 0, { face: 'y', range: 5 }); use('skittles', 196.4, 66.4, 0, { len: 3.0 });
    if (B.flora && B.flora.log) { B.flora.log(186.2, 71.6, 1.4); B.flora.log(190.0, 63.4, 1.4); B.flora.log(185.2, 63.6, 1.3); }
    use('pond', 176.2, 73.4, 0, { w: 3.4, d: 2.2 }); use('hayBale', 196.6, 71.6, 0, { n: 2 });
    // beasts: the horse fair pen and the sheepfold
    fence(179.2, 76.2, 185.4, 76.2); fence(179.2, 76.2, 179.2, 80.2); fence(179.2, 80.2, 185.4, 80.2, { gap: [181.6, 183.0] }); fence(185.4, 76.2, 185.4, 80.2);
    use('horse', 180.6, 77.6, 0, { coat: 'chestnut', face: 'x' }); use('horse', 183.6, 78.0, 0, { coat: 'black', face: '-x', blaze: true }); use('horse', 182.2, 78.8, 0, { coat: 'white', face: 'y' });
    fence(203.0, 78.6, 209.4, 78.6, { gap: [205.4, 206.6] }); fence(203.0, 78.6, 203.0, 83.2); fence(203.0, 83.2, 209.4, 83.2); fence(209.4, 78.6, 209.4, 83.2);
    for (let i = 0; i < 9; i++) sheep(203.8 + h2(i, 101) * 4.8, 79.4 + h2(i, 102) * 3.2, i);
    for (let i = 0; i < 5; i++) sheep(197 + h2(i, 105) * 6, 75.6 + h2(i, 106) * 2.6, i + 30);
    for (const p of [[180.2, 50.6], [183.6, 53.2], [188.2, 85.0], [191.6, 87.8], [193.8, 84.2], [204.0, 87.0], [208.0, 86.6], [210.6, 88.8], [171.6, 75.4], [173.2, 78.4]]) stook(p[0], p[1], 0.9 + h2(p[0] | 0, 3) * 0.3);
    use('dummy', 190.0, 84.6, 0, {}); use('vegPatch', 190.6, 49.6, 0, { w: 2.6, d: 1.4 }); use('vegPatch', 190.6, 52.0, 0, { w: 2.6, d: 1.4 }); use('vegPatch', 194.2, 50.6, 0, { w: 1.4, d: 2.4 }); fence(186.2, 49.2, 186.2, 55.6); fence(178.4, 55.6, 186.2, 55.6, { gap: [181.4, 182.6] });
    use('vegPatch', 180.6, 84.2, 0, { w: 2.2, d: 1.2 }); use('beehive', 200.6, 87.6, 0, {}); use('laundry', 200.9, 83.7, 0, { len: 1.9, seed: 4 }); use('vegPatch', 210.0, 72.4, 0, { w: 1.4, d: 2.2 }); hens(172.4, 84.6, 4, 99);
    for (const p of [[189.4, 50.6], [186.6, 57.8], [189.6, 62.6], [185.0, 72.2], [192.4, 74.6], [199.0, 60.6]]) lamp(p[0], p[1]);
    oak(204.2, 68.4, 1.5); oak(172.6, 58.6, 1.3); tree(211.0, 67.6, { s: 1.2 }); tree(194.6, 78.6, { s: 1.0, flowers: T.BLOSSOM }); tree(171.6, 88.6, { s: 1.2, pal: T.LEAF_Y, flowers: null }); tree(186.2, 86.0, { s: 0.9, flowers: T.APPLE, fp: 0.04 }); tree(210.4, 80.6, { s: 1.1, pal: T.LEAF_D, flowers: null });
    linksOf('green');
  }

  /* =====================================================================================
   * Areas, the gate, and the bits of animation the castle runtime does not do (smoke, flags, mill race)
   * ===================================================================================== */
  Village.define = function () {
    Village.settle();
    const add = (id, name, short, blurb, bounds, spawn, fn) => { const g = terrGrid(id, bounds), ks = cellAt(g, spawn[0], spawn[1]); bounds[4] += g.zmax; spawn[2] = ks >= 0 ? g.z[ks] : 0;
      Castle.add(id, { name, short, blurb, bounds, spawn, village: true, noFringe: true, open: null, light: null, shadow: { sms: 20 }, _tg: g, build: a => { TG = g; depth = 0; Village._bid = id; Village.dark[id] = []; try { fn(a); if (Village.extra) Village.extra(a); } finally { TG = null; } } }); };
    add('market', 'Underwall · Market Square', 'Market Square', 'The town under the east wall of Harrow Keep. Stalls round the market cross, the Boar\'s Regret, the bakery and St Osric\'s shrine.', [88.4, 6, 132, 52, 12.4], [MX + 2.4, MY + 2.6, 0], market);
    add('smithrow', "Underwall · Smith's Row", "Smith's Row", 'Where things get made: the smithy, the carpenter and cooper, the weavers, and the green with its oak and its stocks.', [126.6, 4, 172, 50, 9.4], [132, 28, 0], smithrow);
    add('mill', 'Underwall · Mill Lane', 'Mill Lane', 'The tithe barn, the mill on the Harrow brook, the washing place, the orchard, and the wheat strips over the bridge.', [86, 46.6, 132, 92, 9.4], [107.5, 52, 0], mill);
    add('highst', 'Underwall · High Street', 'High Street', 'The Guildhall, the apothecary, the draper and the Packhorse inn; the conduit; and the East Gate, where the Harrow road leaves over the bridge.', [168, 4, 214, 50, 9.4], [173, 27.4, 0], highst);
    add('quay', "Underwall · Tanners' Row & the Quay", 'The Quay', 'Where the mill brook meets the Harrow: the tan pits, the ropewalk, the wool warehouse, the boats, and the Eel Pot.', [128, 46, 174, 92, 9.4], [132.4, 78.6, 0], quay);
    add('church', 'Underwall · All Hallows & the Back Lanes', 'All Hallows', 'The parish church and its yard, the rectory, the almshouse, and behind them the lanes nobody shows to visitors.', [168, -38, 214, 8, 10.8], [188, 3.6, 0], church);
    add('green', 'Underwall · the Fair Green', 'Fair Green', 'The maypole, the booths and the butts; the windmill; Longacre and Brook End farms and their fields.', [168, 46, 214, 92, 9.4], [188, 50.4, 0], green);
    // open the east gatehouse: the bailey gets a portal only when the town is loaded
    const bl = Castle.areas.bailey;
    if (bl && !bl._town) { const ob = bl.build, G = Village.GATE; bl._town = true; bl.build = function (a) { ob(a); Kit.portal(G.bailey[0], G.bailey[1], 0, { to: 'market', at: 'gate', name: 'gate', label: 'Underwall', r: 0.55, ex: G.baileyArr[0], ey: G.baileyArr[1] }); }; }
    Castle.on('draw', fx); Castle.on('enter', trim);
  };
  function fx(t) {
    const api = Castle.api, a = api && api.cur(); if (!a || !a.village) return; trim(a);
    const night = E.light.night && E.light.lampScale > 0.8, col = night ? 0x4a4a62 : 0xdcd6d0, col2 = night ? 0x3a3a52 : 0xbeb8b4;
    for (let s = 0; s < B.smokes.length; s++) { const m = B.smokes[s]; if (Village.look && Village.look.smoke < 1 && h2(s, 3) > Village.look.smoke) continue;      // cold hearths when the realm is low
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
