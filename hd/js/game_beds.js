'use strict';
/*
 * Where people sleep and a few other fixed spots, published by the rooms (hd/js/rooms.js) for the game layer.
 * Everything is in master-plan coordinates (the same as hd/js/site.js and the PLACES of game_staff.js).
 *
 *   GameBeds[name] = { area, x, y, z, lie, dir, post }
 *       x, y   the sleeper's position on the bed (what game_staff.js calls a bed's x, y)
 *       z      the floor the bed stands on;  lie = the absolute height the sleeper lies at (floor + mattress)
 *       dir    [hx, hy]: from the middle of the bed toward the pillow
 *       post   a clear place to stand beside the bed
 *   GameBeds.spare      beds nobody has yet (same fields, plus what kind of bed it is)
 *   GameBeds.wardrobe   the king's wardrobe, off his bedchamber: where he stands to dress, the clothes stands, the glass
 *   GameBeds.solar      the family supper table in the King's Solar (five stools)
 *
 * The furniture itself is drawn by rooms.js at the same numbers: if a bed moves there, move it here.
 */
const GameBeds = {
  // ---- the Lodgings, ground floor (LG0): the servants' dormitory and the three knights' chambers ----
  'Marta': { area: 'LG0', x: 53.425, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [53.95, 14.3, 0] },
  'Tobin': { area: 'LG0', x: 54.475, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [55.0, 14.3, 0] },
  'Hale Garrick': { area: 'LG0', x: 55.525, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [56.05, 14.3, 0] },
  'Dunstan Reeve': { area: 'LG0', x: 56.575, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [57.1, 14.3, 0] },
  'Kit': { area: 'LG0', x: 57.625, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [58.15, 14.3, 0] },
  'Rafe': { area: 'LG0', x: 58.675, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [59.2, 14.3, 0] },
  'Ser Isolde Marrin': { area: 'LG0', x: 61.625, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [62.5, 13.5, 0] },
  'Ser Wat Dunmore': { area: 'LG0', x: 64.225, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [65.1, 13.5, 0] },
  'Ser Corwin Hale': { area: 'LG0', x: 66.825, y: 12.854, z: 0, lie: 0.3, dir: [0, -1], post: [67.7, 13.5, 0] },
  // ---- the Lodgings, upper floor (LG1): the lords' chambers and the librarian's cell ----
  'Ser Humphrey Gault': { area: 'LG1', x: 56.55, y: 12.984, z: 3.2, lie: 3.58, dir: [0, -1], post: [55.55, 13.6, 3.2] },
  'Lady Sabine Crowe': { area: 'LG1', x: 58.4, y: 12.984, z: 3.2, lie: 3.58, dir: [0, -1], post: [59.3, 12.85, 3.2] },
  'Brother Tam Oswin': { area: 'LG1', x: 62.625, y: 12.854, z: 3.2, lie: 3.5, dir: [0, -1], post: [63.1, 12.75, 3.2] },
  'Lord Aldous Finch': { area: 'LG1', x: 77.584, y: 17.3, z: 3.2, lie: 3.58, dir: [-1, 0], post: [77.7, 18.25, 3.2] },
  // ---- the chapel (CH0): the brothers' cell beside the altar, across from the vestry ----
  'Brother Luke': { area: 'CH0', x: 6.975, y: 46.004, z: 0.2, lie: 0.5, dir: [0, -1], post: [7.65, 46.0, 0.2] },
  'Brother Benet': { area: 'CH0', x: 6.975, y: 48.504, z: 0.2, lie: 0.5, dir: [0, -1], post: [7.65, 48.5, 0.2] },
  // ---- the royal floor (N2): the Chamberlain's chamber, first door inside the tower door ----
  // desk = where he stands at his desk (facing north); chair = the king's chair by his fire; ownChair = his own; kingSeat = the king's chair as a seat
  'Ambrose Thistlewood': { area: 'N2', x: 20.825, y: 11.554, z: 6.4, lie: 6.7, dir: [0, -1], post: [20.15, 11.9, 6.4], desk: [19.1, 13.55, 6.4], chair: [16.73, 12.75, 6.4], ownChair: [16.73, 11.8, 6.4], kingSeat: { x: 16.73, y: 12.75, z: 6.4, sit: 6.72, fx: -1, fy: 0, ax: 17.25, ay: 12.75 } },

  // unused beds: two bunks (four beds) at the end of the dormitory, and the guest chamber upstairs
  spare: [
    { area: 'LG0', x: 59.85, y: 12.88, z: 0, lie: 0.31, dir: [0, -1], post: [59.85, 14.2, 0], kind: 'bunk, lower' }, { area: 'LG0', x: 59.85, y: 12.88, z: 0, lie: 1.01, dir: [0, -1], post: [59.85, 14.2, 0], kind: 'bunk, upper' },
    { area: 'LG0', x: 60.65, y: 12.88, z: 0, lie: 0.31, dir: [0, -1], post: [60.65, 14.2, 0], kind: 'bunk, lower' }, { area: 'LG0', x: 60.65, y: 12.88, z: 0, lie: 1.01, dir: [0, -1], post: [60.65, 14.2, 0], kind: 'bunk, upper' },
    { area: 'LG1', x: 66, y: 12.984, z: 3.2, lie: 3.58, dir: [0, -1], post: [66.9, 13.6, 3.2], kind: 'guest bed' }, { area: 'LG1', x: 68.225, y: 12.854, z: 3.2, lie: 3.5, dir: [0, -1], post: [67.6, 13.5, 3.2], kind: 'guest cot' },
  ],

  // the king's wardrobe (N2, the room west of his bedchamber, through the door beside the fire).
  // x, y, z: where the king stands to dress, facing the glass (west).  stands: the foot of each clothes stand; standFace: which way a garment hung on it faces.
  wardrobe: { area: 'N2', x: 16.55, y: 6.95, z: 6.4, face: [-1, 0], door: [18.5, 7.1, 6.4],
    stands: [[15.85, 4.76, 6.4], [16.38, 4.76, 6.4], [17.42, 4.76, 6.4], [15.76, 5.3, 6.4], [15.76, 5.82, 6.4], [15.76, 6.34, 6.4], [15.76, 7.62, 6.4], [15.9, 8.0, 6.4], [16.45, 8.0, 6.4], [17.0, 8.0, 6.4], [17.44, 5.4, 6.4], [17.44, 6.0, 6.4]],
    standFace: ['y', 'y', 'y', 'x', 'x', 'x', 'x', '-y', '-y', '-y', '-x', '-x'], standH: 1.33,
    mirror: [15.56, 6.95, 6.4], stool: [16.95, 7.45, 6.4], boots: [17.85, 8.09, 6.4], chests: [[16.85, 4.69, 6.4], [17.92, 6.16, 6.4]] },

  // the family supper table (T2, the King's Solar, through the tower door from the royal floor): a round table laid for five.
  // seats: the five stools as [x, y, z];  chairs: the same as seats to sit on ({ x, y, z, sit, fx, fy, ax, ay } as game_staff.js's seat()).
  solar: { area: 'T2', x: 10, y: 10.4, z: 6.4, r: 0.6,
    seats: [[10.61, 11.01, 6.4], [9.61, 11.17, 6.4], [9.15, 10.27, 6.4], [9.87, 9.55, 6.4], [10.77, 10.01, 6.4]],
    chairs: [{ x: 10.61, y: 11.01, z: 6.4, sit: 6.69, fx: -0.71, fy: -0.71, ax: 10.89, ay: 11.29 },
      { x: 9.61, y: 11.17, z: 6.4, sit: 6.69, fx: 0.45, fy: -0.89, ax: 9.43, ay: 11.52 },
      { x: 9.15, y: 10.27, z: 6.4, sit: 6.69, fx: 0.99, fy: 0.16, ax: 8.76, ay: 10.20 },
      { x: 9.87, y: 9.55, z: 6.4, sit: 6.69, fx: 0.16, fy: 0.99, ax: 9.80, ay: 9.16 },
      { x: 10.77, y: 10.01, z: 6.4, sit: 6.69, fx: -0.89, fy: 0.45, ax: 11.12, ay: 9.83 }] },
};
window.GameBeds = GameBeds;
