'use strict';
/*
 * The household of Harrow Keep (docs/DESIGN.md, sections 2, 4.6 and 5): one roster of named people, each of
 * whom exists exactly once in the whole castle.  Everyone has a bed, posts, and a timetable by the hour.
 *
 *   PLACES    named spots in master-plan coordinates: somewhere to stand, a seat, or a bed.
 *   ROSTER    who('Name', role, look, job, bed, 'hour place what they are doing | hour place ...').
 *             An hour ending in ! means "be there by then" (they set off early); otherwise they set off then.
 *   WHERE     where somebody is, is a pure function of the clock: the place of the current entry, or part of
 *             the way along the walk to it from the previous one, through the real doors and stairs
 *             (Site.DOORS / Site.STAIRS).  So people in areas the king cannot see cost nothing, and entering
 *             any area at any hour shows the right people in the right places, some of them mid-journey.
 *   SPRITES   only the people in the area on screen are sprites.  They chase their timetable: walk to the
 *             door they leave by and vanish, arrive through the door they come in by, sit, stand or lie down.
 *
 * The rooms' own anonymous figures are switched off, except petitioners, prisoners and visitors.
 * On top of the timetable: the page who follows the king with the red box, the page who announces dinner,
 * the server who comes to him in the hall, sentries who turn to face him, and the day's event, for which
 * the household actually gathers (game_events.js).
 *
 * Public surface kept from the first version: GameStaff.block(), .VIP, .boost, .refresh().
 * For tools: GameStaff.roster, .places, .where(name, hour), .sprite(name), .event().
 */
const GameStaff = (function () {
  const api = () => Castle.api, S = () => Game.S;
  const RAIL = () => !!(Game.railroad && Game.railroad());      // the row of phases (docs/DESIGN.md 21): no page chasing the king with the red box or the dinner call
  const MPS = 960 / 1800, SPEED = 1.15, CORNER = 1.25;        // game minutes per real second; walking pace; allowance for corners off screen
  const BLOCKS = ['dawn', 'court', 'midday', 'afternoon', 'dinner', 'evening', 'night'];
  const block = h => h < 6 ? 6 : h < 8 ? 0 : h < 11 ? 1 : h < 13 ? 2 : h < 17.5 ? 3 : h < 20 ? 4 : h < 22 ? 5 : 6;
  const pick = a => a[(Math.random() * a.length) | 0];

  /* =====================================================================================
   * Places
   * ===================================================================================== */
  const PL = {};
  const at = (k, a, x, y, z, fx, fy) => { PL[k] = { k, a, x, y, z: z || 0, fx: fx === undefined ? 0.4 : fx, fy: fy === undefined ? 0.9 : fy }; };
  const seat = (k, a, x, y, z, sit, fx, fy, ax, ay) => { PL[k] = { k, a, x, y, z, sit, fx, fy, ax, ay }; };
  const bed = (k, a, x, y, z, lie, hx, hy, roll) => { PL[k] = { k, a, x, y, z, lie, hx: hx || 0, hy: hy === undefined ? -1 : hy, roll: !!roll, fx: 0, fy: 1 }; };   // (hx, hy) points from the middle of the bed to the pillow

  { // royal apartments
    const a = 'N2', z = 6.4;
    bed('b.queen', a, 28.2, 5.53, z, 6.78); bed('b.tam', a, 38.88, 5.34, z, 6.66); bed('b.wren', a, 37.78, 5.34, z, 6.66); bed('b.alys', a, 17.99, 5.38, z, 6.67); bed('b.ottilie', a, 39.03, 8.14, z, 6.655);
    bed('b.king', a, 22.08, 5.69, z, 6.82);
    at('n2.wardrobe', a, 24.15, 5.5, z, 0, -1); at('n2.bedside', a, 23.5, 6.1, z, -1, -0.3); at('n2.fire', a, 20.9, 5.7, z, 0, -1); at('n2.ante', a, 17.3, 7.4, z, 0.6, 0.6);
    seat('n2.dress', a, 29.85, 5.4, z, 6.69, 0, -1, 29.85, 5.8); seat('n2.qchair', a, 28.6, 9.78, z, 6.72, 0, -1, 28.6, 9.35); seat('n2.loom', a, 32.41, 8.05, z, 6.66, 1, 0, 32.05, 8.05);
    for (let i = 0; i < 4; i++) { seat('n2.g' + i, a, 26.85 + i * 0.5, 14.08, z, 6.69, 0, -1, 26.85 + i * 0.5, 13.65); seat('n2.g' + (4 + i), a, 33.65 + i * 0.5, 14.08, z, 6.69, 0, -1, 33.65 + i * 0.5, 13.65); }
    seat('n2.play0', a, 34.87, 9.67, z, 6.69, -0.71, -0.71, 35.15, 9.95); seat('n2.play1', a, 33.93, 8.73, z, 6.69, 0.71, 0.71, 33.65, 8.45);
    at('n2.cradle', a, 36.15, 5.7, z, -1, -0.2); at('n2.quoits', a, 36.4, 9.4, z, 0, -1); at('n2.nurs', a, 35.5, 7.6, z, 0.5, 0.5); at('n2.qward', a, 31.1, 5.5, z, 0, -1); at('n2.gal1', a, 24, 12.6, z, 1, 0.2); at('n2.gal2', a, 30, 12.6, z, -1, 0.2);
  }
  { // council and library
    const a = 'N1', z = 3.2;
    bed('b.finch', a, 25.93, 5.45, z, 3.5); bed('b.crowe', a, 16.93, 5.45, z, 3.5); bed('b.gault', a, 38.28, 13.65, z, 3.5); bed('b.oswin', a, 39.13, 13.65, z, 3.5);
    for (let i = 0; i < 3; i++) { seat('n1.c' + i, a, 20.7 + i * 0.6, 8.42, 3.4, 3.72, 0, 1, 20.7 + i * 0.6, 8.85); seat('n1.c' + (3 + i), a, 20.7 + i * 0.6, 10.38, 3.4, 3.72, 0, -1, 20.7 + i * 0.6, 9.95); }
    for (let i = 0; i < 4; i++) seat('n1.d' + i, a, 28.2 + i * 2.6, 13, z, 3.52, 0, -1, 28.2 + i * 2.6, 12.57);
    for (let i = 0; i < 7; i++) at('n1.shelf' + i, a, 27.75 + i * 1.78, 5.4, z, 0, -1);
    at('n1.lectern', a, 37.65, 7.9, z, 0, -1); at('n1.teach', a, 29.5, 11.4, z, 0, 1); at('n1.map', a, 22.68, 9.4, 3.4, -1, 0); at('n1.fire', a, 22.6, 5.6, z, 0, -1); at('n1.sweep', a, 17.6, 12.4, z, 1, 0);
  }
  { // staff quarters
    const a = 'N0';
    bed('b.pike', a, 17.18, 5.4, 0, 0.3); for (let i = 0; i < 6; i++) bed('b.d' + i, a, 22.33 + i * 1.45, 5.4, 0, 0.3);
    bed('b.pip', a, 29.63, 7.43, 0, 0.08); bed('b.rowan', a, 30.43, 7.43, 0, 0.08); bed('b.joss', a, 36.93, 6.58, 0, 0.08); bed('b.edda', a, 37.73, 6.58, 0, 0.08); bed('b.mun', a, 38.53, 6.58, 0, 0.08);
    seat('n0.desk', a, 17.74, 7.32, 0, 0.29, 0, -1, 17.74, 6.93);
    for (let i = 0; i < 7; i++) { seat('n0.e' + i, a, 17.03 + i * 0.556, 11.68, 0, 0.29, 0, 1, 17.03 + i * 0.556, 11.25); seat('n0.e' + (7 + i), a, 17.03 + i * 0.556, 12.92, 0, 0.29, 0, -1, 17.03 + i * 0.556, 13.35); }
    seat('n0.dice0', a, 23.9, 11.73, 0, 0.25, 0, 1, 23.9, 11.39); seat('n0.dice1', a, 23.9, 12.66, 0, 0.25, 0, -1, 23.9, 13);
    for (let i = 0; i < 3; i++) seat('n0.lob' + i, a, 28.38, 11.27 + i * 0.53, 0, 0.29, -1, 0, 27.95, 11.27 + i * 0.53);
    at('n0.wash0', a, 30.1, 12.1, 0, 0, -1); at('n0.wash1', a, 31.84, 11.45, 0, 0, -1); at('n0.copper', a, 34.2, 12.4, 0, 0, -1); seat('n0.loom', a, 35.9, 11.47, 0, 0.29, 0, -1, 35.9, 11.87); at('n0.spin', a, 37.6, 11.7, 0, 0, -1);
    at('n0.store0', a, 32, 5.3, 0, 0, -1); at('n0.store1', a, 33.5, 5.3, 0, 0, -1); at('n0.corr1', a, 20, 9.6, 0, 1, 0.2); at('n0.corr2', a, 33, 9.6, 0, -1, 0.2); at('n0.dorm', a, 26, 7.3, 0, 0, -1); at('n0.fire', a, 22, 12.7, 0, 0.6, 0.8); at('n0.wait', a, 19.2, 7.7, 0, -1, -0.3);
  }
  { // great hall and kitchens
    const a = 'W0';
    seat('w0.hk', a, 5.45, 21.7, 0.2, 0.6, 1, 0, 6, 21.7); seat('w0.hq', a, 5.45, 22.7, 0.2, 0.6, 1, 0, 6, 22.7); seat('w0.h2', a, 5.52, 19.4, 0.2, 0.52, 1, 0, 5.95, 19.4); seat('w0.h3', a, 5.52, 24.8, 0.2, 0.52, 1, 0, 5.95, 24.8);
    [['A', 8.68, 1, 8.25], ['B', 9.92, -1, 10.35], ['C', 12.08, 1, 11.65], ['D', 13.32, -1, 13.75]].forEach(c => { for (let i = 0; i < 10; i++) seat('w0.' + c[0] + i, a, c[1], 19.01 + i * 0.51, 0, 0.29, c[2], 0, c[3], 19.01 + i * 0.51); });
    at('w0.pike', a, 5.2, 20.5, 0.2, 1, 0.1); at('w0.pour', a, 7.95, 19.8, 0, -1, 0); at('w0.serve1', a, 7.95, 21, 0, -1, 0); at('w0.serve2', a, 11, 24.7, 0, 0, -1); at('w0.serve3', a, 11, 18.1, 0, 0, 1); at('w0.serveH', a, 7.95, 23.2, 0, -1, 0); at('w0.door', a, 13.4, 24.6, 0, -1, 0.3);
    at('w0.k0', a, 11.9, 32.05, 0, 0, -1); at('w0.k1', a, 8.2, 34.2, 0, 0, -1); at('w0.k2', a, 10.75, 34.95, 0, 0, -1); at('w0.k3', a, 12.2, 33.8, 0, 1, 0); at('w0.k4', a, 8.1, 31.3, 0, 0, -1); at('w0.k5', a, 12.83, 35.8, 0, 0, 1); at('w0.k6', a, 7.4, 37.3, 0, 0, -1);
    at('w0.pass', a, 9.6, 31.4, 0, 0, -1); at('w0.pass2', a, 9.4, 32.4, 0, 0, -1);
    seat('w0.harp', a, 11.42, 28.72, 0, 0.29, -1, 0, 11.82, 28.72);
    bed('b.hilde', a, 14.08, 31.45, 0, 0.3); bed('b.tobin', a, 9.2, 32.3, 0, 0.03, 0, -1, true); bed('b.marta', a, 10, 32.3, 0, 0.03, 0, -1, true);
    bed('b.isolde', a, 6.5, 26.5, 0, 0.03, 1, 0, true); bed('b.wat', a, 6.5, 27.3, 0, 0.03, 1, 0, true); bed('b.corwin', a, 6.5, 28.1, 0, 0.03, 1, 0, true);
  }
  { // throne room
    const a = 'W1', z = 3.2;
    seat('w1.queen', a, 7.8, 18.85, 3.6, 4.02, 0.3, 1, 7.8, 19.6); at('w1.finch', a, 11.1, 20, 3.6, -0.2, 1); at('w1.herald', a, 8.2, 22.5, z, 0.2, 1);
    [[5.6, 23.2], [13.4, 23.2], [7.6, 26.5], [11.4, 26.5], [7.6, 31.5], [11.4, 31.5], [13.5, 29.9], [13.5, 32.6]].forEach((g, i) => at('w1.g' + i, a, g[0], g[1], z, g[0] < 9.5 ? 1 : -1, 0.5));
    [[6.7, 24.5], [12.1, 24.4], [6.7, 28.5], [12.1, 27.2], [6.7, 32.5], [12.1, 34.2], [6.7, 35.5]].forEach((g, i) => at('w1.s' + i, a, g[0], g[1], z, g[0] < 9.5 ? 1 : -1, -0.3));
  }
  { // great tower
    at('t1.desk', 'T1', 8.5, 9.74, 3.2, -1, 0); at('t1.rolls', 'T1', 12.5, 11.55, 3.2, 1, 0);
    bed('b.reed', 'T3', 12.99, 9.48, 9.6, 9.87); seat('t3.desk', 'T3', 9.04, 9.32, 9.6, 9.89, 0, -1, 9.04, 8.93); at('t3.alch', 'T3', 7.9, 12.35, 9.6, 0, 1); at('t3.scope', 'T3', 11.33, 12.4, 9.8, 1, 0);
    seat('t0.s0', 'T0', 8.64, 11.04, 0, 0.29, -0.71, -0.71, 8.92, 11.32); seat('t0.s1', 'T0', 7.37, 10.7, 0, 0.29, 0.97, -0.26, 6.98, 10.8);
  }
  { // undercroft
    const a = 'W-1', z = -3.2;
    bed('b.perrin', a, 7.63, 25, z, -2.9); bed('b.maud', a, 14.03, 23.05, z, -2.9);
    for (let i = 0; i < 3; i++) at('u.cells' + i, a, 6.17 + i * 3.33, 19.4, z, 0, -1);
    seat('u.t0', a, 12.14, 22.14, z, -2.91, -0.71, -0.71, 12.42, 22.42); seat('u.t1', a, 10.87, 21.8, z, -2.91, 0.97, -0.26, 10.48, 21.9); seat('u.b0', a, 14.08, 19.67, z, -2.91, -1, 0, 13.65, 19.67);
    for (let i = 0; i < 4; i++) at('u.cask' + i, a, 6.15, 24.9 + i * 1.12, z, -1, 0);
    at('u.rack', a, 11.8, 24.96, z, 0, -1); at('u.rack2', a, 13.2, 25.1, z, 0, -1); at('u.store0', a, 6.95, 31.3, z, 0, -1); at('u.store1', a, 11.75, 31.3, z, 0, -1); at('u.well', a, 10.6, 35.1, z, 0, -1); at('u.keys', a, 5.4, 20.4, z, -1, 0);
  }
  { // barracks
    const a = 'BK0';
    [[56.15, 18.03, 0], [57.95, 18.03, 0], [59.75, 18.03, 0], [55.43, 20.45, 1], [55.1, 18.03, 0], [55.43, 19.45, 1], [55.43, 21.45, 1]].forEach((b, i) => { bed('bk.b' + i * 2, a, b[0], b[1], 0, 0.31, b[2] ? -1 : 0, b[2] ? 0 : -1); bed('bk.b' + (i * 2 + 1), a, b[0], b[1], 0, 1.01, b[2] ? -1 : 0, b[2] ? 0 : -1); });
    bed('b.bryn', a, 75.04, 20.08, 0, 0.27); seat('bk.desk', a, 73.14, 20.12, 0, 0.29, 0, -1, 73.14, 19.73);
    at('bk.ring0', a, 66.95, 18.9, 0, 1, 0.2); at('bk.ring1', a, 67.85, 19.1, 0, -1, -0.2); at('bk.dummy0', a, 70.2, 18.7, 0, 0, -1); at('bk.dummy1', a, 70.6, 20.3, 0, 0, -1); at('bk.weights', a, 69.81, 21.88, 0, 0, -1); at('bk.butt', a, 67.9, 23.05, 0, 1, 0); at('bk.teach', a, 68.9, 20.7, 0, -0.8, -0.6);
    for (let i = 0; i < 4; i++) { seat('bk.s' + i, a, 55.3 + i * 0.6, 24.68, 0, 0.29, 0, -1, 55.3 + i * 0.6, 24.25); seat('bk.s' + (4 + i), a, 64.3 + i * 0.6, 24.68, 0, 0.29, 0, -1, 64.3 + i * 0.6, 24.25); }
    seat('bk.d0', a, 58.1, 23.9, 0, 0.29, -0.71, -0.71, 58.39, 24.18); seat('bk.d1', a, 56.91, 23.58, 0, 0.29, 0.97, -0.26, 56.53, 23.69); seat('bk.d2', a, 57.78, 22.71, 0, 0.29, -0.26, 0.97, 57.89, 22.33);
    at('bk.arm0', a, 62, 17.96, 0, 0, -1); at('bk.arm1', a, 63.65, 17.96, 0, 0, -1); at('bk.grind', a, 63.94, 21.9, 0, 0, -1); at('bk.door', a, 58.8, 24.1, 0, 0.3, 1); at('bk.kit', a, 62.4, 20.9, 0, 0.5, -0.8);
  }
  { // lower bailey
    const a = 'bailey';
    at('ba.gateN', a, 86.3, 26.2, 0, -1, 0.3); at('ba.gateS', a, 86.3, 29.8, 0, -1, -0.3); at('ba.wall0', a, 60, 42.75, 4, 0, -1); at('ba.wall1', a, 74, 42.75, 4, 0, -1); at('ba.wall2', a, 67, 42.75, 4, 0, -1); at('ba.gate', a, 84.6, 28, 0, 1, 0);
    [[55.35, 32.5, 1, 0.2], [56.25, 32.7, -1, -0.2], [51.2, 37, 0, -1], [51.2, 34.4, 0, -1], [60.6, 36.9, 0, -1], [64.85, 35.7, 0, -1], [67.85, 35.5, 0, -1], [70.85, 35.7, 0, -1]].forEach((p, i) => at('ba.dr' + i, a, p[0], p[1], 0, p[2], p[3]));
    for (let i = 0; i < 12; i++) at('ba.rank' + i, a, i < 8 ? 54 + i * 1.6 : 55 + (i - 8) * 1.6, i < 8 ? 38 : 39.4, 0, 0, -1);
    at('ba.master', a, 56.4, 36.3, 0, 0, 1); at('ba.hob', a, 58.6, 27.4, 0, 0.2, 1); at('ba.watch', a, 57, 30.3, 0, 0, 1);
    at('ba.anvil', a, 47.12, 17.35, 0, 0, -1); at('ba.forge', a, 49.35, 17.45, 0, 0, -1); at('ba.grind', a, 45.6, 18.25, 0, 0, -1); at('ba.well', a, 49, 23.65, 0, 0, -1);
    at('ba.st0', a, 80.75, 17.2, 0, 0, -1); at('ba.st1', a, 83.4, 16.35, 0, 0, -1); at('ba.st2', a, 81.2, 16.2, 0, 0, -1); at('ba.st3', a, 84.8, 16.2, 0, 0, -1); at('ba.stall1', a, 81.05, 14.6, 0, 0, -1); at('ba.stall3', a, 84.65, 14.6, 0, 0, -1); at('ba.cart', a, 80.6, 23.6, 0, 0.3, -1); at('ba.horses', a, 52.6, 30.8, 0, -1, -0.4);
    bed('b.garrick', a, 49.9, 18.7, 0, 0.03, -1, 0, true); bed('b.dunstan', a, 76.9, 14.1, 0, 0.03, -1, 0, true); bed('b.kit', a, 76.9, 15, 0, 0.03, -1, 0, true); bed('b.rafe', a, 76.9, 15.9, 0, 0.03, -1, 0, true);
  }
  { // great court
    const a = 'court';
    at('co.n0', a, 26, 16.4, 0, 0.2, 1); at('co.n1', a, 28, 16.4, 0, -0.2, 1); at('co.h0', a, 16.2, 24.9, 0, 1, 0.2); at('co.h1', a, 16.2, 27.1, 0, 1, -0.2); at('co.gate0', a, 41.2, 26.6, 0, -1, 0.3); at('co.gate1', a, 41.2, 29.4, 0, -1, -0.3);
    seat('co.bn0', a, 27.85, 21.13, 0, 0.32, 0, 1, 27.85, 21.61); seat('co.bn1', a, 28.55, 21.13, 0, 0.32, 0, 1, 28.55, 21.61); seat('co.bw0', a, 21.13, 27.85, 0, 0.32, 1, 0, 21.61, 27.85); seat('co.bw1', a, 21.13, 28.55, 0, 0.32, 1, 0, 21.61, 28.55);
    at('co.fount0', a, 27.33, 27.33, 0, 0.71, 0.71); at('co.fount1', a, 29.67, 29.67, 0, -0.71, -0.71); at('co.well', a, 37.5, 22.05, 0, 0, -1); at('co.fl0', a, 25, 33.6, 0, 0, -1); at('co.fl1', a, 32, 26.7, 0, 0, -1); at('co.cry', a, 24.2, 23.2, 0, 0.5, 0.8);
  }
  { // garden terrace
    const a = 'garden';
    [[7.15, 66.15], [10.45, 66.15], [13.75, 66.15], [17.05, 69.55]].forEach((p, i) => at('ga.orch' + i, a, p[0], p[1], 0, -0.7, -0.7));
    [[24.4, 61.1, 0, -1], [22.3, 59.7, 1, 0], [24.4, 64.1, 0, -1], [22.3, 62.7, 1, 0]].forEach((p, i) => at('ga.veg' + i, a, p[0], p[1], 0, p[2], p[3]));
    at('ga.hives', a, 22.9, 65.7, 0, 0, -1); at('ga.pond', a, 40.8, 53.3, 0, 0, -1); at('ga.pav', a, 41, 46.6, 0.22, -1, 0.2); at('ga.line0', a, 39.1, 56.6, 0, 0, -1); at('ga.line1', a, 40.28, 55.95, 0, 0, -1);
    seat('ga.b0', a, 26.95, 58.03, 0, 0.32, 0, 1, 26.95, 58.51); seat('ga.b1', a, 27.65, 58.03, 0, 0.32, 0, 1, 27.65, 58.51);
    at('ga.walk0', a, 30, 56.8, 0, -1, 0.2); at('ga.walk1', a, 18.6, 50, 0, 1, 0); at('ga.cloister', a, 18.4, 53, 0, -1, 0); at('ga.maze', a, 30.5, 58, 0, 0.3, 1); at('ga.queen', a, 28.9, 46.7, 0, -1, -0.6);
  }
  { // chapel
    const a = 'CH0';
    at('ch.altar', a, 11, 46.8, 0.4, 0, -1); at('ch.lectern', a, 8.85, 49.7, 0.2, 0, -1); at('ch.v0', a, 13.9, 46.1, 0, 0, -1); at('ch.v1', a, 14.2, 49, 0, 0.5, -0.5); at('ch.font', a, 13.6, 61, 0, 0, -1); at('ch.tomb', a, 8.3, 59.2, 0, -1, 0);
    for (let r = 0; r < 9; r++) for (let i = 0; i < 5; i++) { const L = r < 4, rr = L ? r : r - 4, x = (L ? 7.48 : 12.38) + i * 0.56, y = 50.96 + rr * 1.7; seat('ch.p' + (r * 5 + i), a, x, y, 0, 0.3, 0, -1, x, y - 0.66); }
    bed('b.anselm', a, 15.13, 48.15, 0, 0.3); bed('b.luke', a, 13.8, 46.9, 0, 0.03, 0, -1, true); bed('b.benet', a, 8.9, 60.6, 0, 0.03, 0, -1, true);
  }
  { // bath house and games hall
    const a = 'RC0';
    at('rc.tub0', a, 22.5, 53.4, 0, 0, -1); at('rc.tub1', a, 24.3, 53.7, 0, 0, -1); at('rc.pool', a, 24.5, 51.2, 0, 0, -1); at('rc.wash', a, 27.3, 45.6, 0.2, 1, 0);
    at('rc.bil0', a, 31.5, 49.85, 0, 0, -1); at('rc.bil1', a, 31.5, 47.75, 0, 0, 1); at('rc.darts', a, 30.6, 47.1, 0, 0, -1); at('rc.cask', a, 29.08, 46.55, 0, 0, -1); at('rc.fire', a, 33.5, 46.3, 0, 0, -1);
    seat('rc.c0', a, 35.18, 50.08, 0, 0.29, -0.71, -0.71, 35.46, 50.36); seat('rc.c1', a, 34.04, 49.78, 0, 0.29, 0.97, -0.26, 33.66, 49.88); seat('rc.c2', a, 34.88, 48.94, 0, 0.29, -0.26, 0.97, 34.98, 48.56);
    seat('rc.g0', a, 30.54, 53.11, 0, 0.26, 1, 0, 30.18, 53.11); seat('rc.g1', a, 31.53, 53.11, 0, 0.26, -1, 0, 31.89, 53.11); seat('rc.harp', a, 35.62, 52.92, 0, 0.29, -1, 0, 36.02, 52.92);
    for (let i = 0; i < 4; i++) seat('rc.be' + i, a, 36.08, 46.25 + i * 0.5, 0, 0.29, -1, 0, 35.65, 46.25 + i * 0.5);
    bed('b.greta', a, 27.98, 51.98, 0, 0.08);
  }
  at('town', 'town', 104, 28, 0);                              // out of the east gate and away (the town runs its own people)
  { // the chamberlain (game_advisor.js).  Until the lodging rooms publish GameBeds he sleeps on a campaign roll in the council chamber.
    bed('b.ambrose', 'N1', 22.6, 13.5, 3.2, 3.23, 1, 0, true); at('amb.desk', 'N1', 24.6, 13.3, 3.2, 0, -1);
    at('amb.kitchen', 'W0', 9.6, 36.3, 0, 0, -1); at('amb.dine', 'W0', 5.3, 23.7, 0.2, 1, 0); at('amb.court', 'W1', 12.3, 21.6, 3.2, -0.6, 0.8);
    at('amb.gate', 'bailey', 83.2, 25.4, 0, 1, 0.3); at('amb.garden', 'garden', 33.5, 56.6, 0, -0.5, 0.8);
    at('n2.sick', 'N2', 37.3, 6.6, 6.4, 0.5, -0.8);
    for (let i = 0; i < 3; i++) seat('fam.' + i, 'N2', 33.65 + i * 0.5, 14.08, 6.4, 6.69, 0, -1, 33.65 + i * 0.5, 13.65);      // a family supper, until there is a solar
  }

  /* =====================================================================================
   * The roster
   * ===================================================================================== */
  const ROS = [], BY = {}, VIP = {};
  function who(name, role, look, job, bedK, sched, vip) { const R = { name, role, look: look || {}, job, bed: bedK, raw: sched, i: ROS.length, on: false }; ROS.push(R); BY[name] = R; if (vip) VIP[name] = { job, role }; return R; }
  const F = true, M = false;
  const loop = (t0, t1, step, a, b) => { const out = []; for (let t = t0, i = 0; t < t1 - 0.01; t += step, i++) out.push(t.toFixed(2) + ' ' + (i & 1 ? b : a)); return out.join(' | '); };

  // the family
  who('Queen Elinor', 'noble', { fem: F, top: 0x6a3a8a }, 'the queen', 'b.queen', '6.2 n2.dress at her dressing table | 7.15 w0.hq at breakfast | 7.85! w1.queen at court | 11.05 ga.b0 taking the air in the garden | 12.4 w0.hq at the midday meal | 13.2 n2.qchair with the children | 15.5 n2.g1 at her letters in the privy gallery | 17.6 w0.hq at dinner | 19.6 n2.g2 in the privy gallery | 21.2 n2.dress at her dressing table | 21.8 @ asleep', 1);
  who('Prince Tam', 'noble', { fem: M, top: 0x8a2a3a, child: 1 }, 'the prince, aged eleven', 'b.tam', '6.6 n2.quoits playing quoits | 7.15 w0.h3 at breakfast | 7.9 n1.d1 at his lessons | 11.05 ba.watch watching the drill | 12.4 w0.h3 at the midday meal | 13.3 n2.quoits playing | 14.6 ba.watch watching the soldiers | 16.6 ga.walk0 running in the garden | 17.6 w0.h3 at dinner | 19.5 n2.play0 playing | 20.4 @ asleep', 1);
  who('Princess Wren', 'noble', { fem: F, top: 0x3f6a8a, child: 1 }, 'the princess, aged nine', 'b.wren', '6.6 n2.play1 reading | 7.15 w0.h2 at breakfast | 7.9 n1.d0 at her lessons | 11.05 n1.shelf2 choosing a book | 12.4 w0.h2 at the midday meal | 13.3 n2.play1 reading to the baby | 14.6 n1.d0 reading the treaty rolls | 17.6 w0.h2 at dinner | 19.5 n2.g0 reading | 20.5 @ asleep', 1);
  // the court
  who('Lord Aldous Finch', 'monk', { fem: M }, 'chancellor', 'b.finch', '5.6 ch.p20 at prime | 7.15 w0.A0 at breakfast | 7.85! w1.finch at court | 11.05 n1.c0 in council | 12.4 w0.A0 at the midday meal | 13.2 n1.d2 at his letters | 17.6 w0.A0 at dinner | 19.6 rc.g0 at chess | 21.6 @ asleep', 1);
  who('Ser Humphrey Gault', 'noble', { fem: M, top: 0x2a4a3a }, 'treasurer', 'b.gault', '5.9 t1.desk counting | 7.15 w0.B0 at breakfast | 7.85! w1.s1 at court | 11.05 n1.c1 in council | 12.4 w0.B0 at the midday meal | 13.2 t1.desk at the ledgers | 17.6 w0.B0 at dinner | 19.6 rc.g1 at chess, losing | 21.6 @ asleep', 1);
  who('Lady Sabine Crowe', 'noble', { fem: F, top: 0x2a2a3a }, 'keeper of the seal', 'b.crowe', '6.2 co.bn0 reading a letter | 7.15 w0.A1 at breakfast | 7.85! w1.s0 at court | 11.05 n1.c3 in council | 12.4 w0.A1 at the midday meal | 13.2 t1.rolls at the seal | 15.5 co.bw0 listening to the court | 17.6 w0.A1 at dinner | 19.6 rc.be0 listening | 22.2 @ asleep', 1);
  who('Father Anselm', 'monk', { fem: M }, 'chaplain', 'b.anselm', '5.5 ch.altar saying prime | 7.15 w0.B1 at breakfast | 8 ch.lectern at his prayers | 9.4 u.cells1 visiting the cells | 11 town giving alms in Underwall | 13 ga.walk1 walking in the garden | 16.9 ch.altar saying vespers | 18.1 w0.B1 at dinner | 19.7 ch.lectern at compline | 21.4 @ asleep', 1);
  who('Master Lorcan Reed', 'noble', { fem: M, top: 0x4a5a4a }, 'physician', 'b.reed', '6.5 t3.alch mixing something | 7.15 w0.A2 at breakfast | 8 t3.desk writing up his cases | 10 n0.corr2 on his rounds of the staff | 11.3 bk.kit looking at bruises | 12.4 w0.A2 at the midday meal | 13.2 t3.desk reading | 15.5 n2.nurs seeing to the baby | 16.4 t3.alch mixing something | 17.6 w0.A2 at dinner | 19.6 t3.scope at the telescope | 22.3 @ asleep');
  who('Rowan Tuck', 'villager', { fem: M, top: 0xa82a2e, hat: 2 }, 'herald', 'b.rowan', '6 n0.corr1 polishing his staff | 7 n0.e10 at breakfast | 7.8! w1.herald announcing the court | 11.05 co.cry crying the hour | 12 n0.e10 at the midday meal | 12.7 co.fl1 practising announcements | 15 n0.lob0 resting his voice | 17.3 w0.door announcing dinner | 18 w0.B3 at dinner | 19.6 n0.dice0 at dice | 21.6 @ asleep');
  who('Pip', 'villager', { fem: M, top: 0xb8863a, hat: 2 }, 'the fool', 'b.pip', '7 n0.e11 at breakfast | 7.8! w1.s2 at court, taking notes | 11.05 co.bw1 composing | 12 n0.e11 at the midday meal | 12.7 ga.pav rehearsing | 15 co.fount1 juggling | 17.6 w0.A3 at dinner | 18.7 w0.harp singing for the hall | 19.6 rc.harp singing | 22.2 @ asleep', 1);
  who('Ambrose Thistlewood', 'noble', { fem: M, top: 0x2f5a52, hair: 0x9a9a9a, hat: 0, ledger: 1 }, 'the king\'s chamberlain', 'b.ambrose', '5.4 amb.desk at his ledgers | 6.3 amb.kitchen counting the bread with Mistress Brask | 7.15 amb.dine at breakfast, standing, as quartermasters do | 7.9! amb.court at court, where he can see the door | 11.05 amb.desk writing up the morning | 12.4 amb.dine at the midday meal | 13.2 amb.gate seeing a wagon in at the gate | 15 amb.desk at his ledgers | 16.4 amb.garden walking the garden with a list | 17.6 amb.dine at dinner, on his feet | 19.6 rc.fire by the games hall fire, with his boots off | 21 amb.desk closing the day\'s ledger | 22.3 @ asleep', 1);
  // the household knights
  who('Ser Bryn Oakes', 'guard', { fem: M }, 'captain of the guard', 'b.bryn', '5.2 ba.wall2 inspecting the watch | 6.3 co.gate0 inspecting the watch | 7 bk.desk at his desk | 7.9! w1.g6 at court, by the door | 11.05 ba.master drilling the garrison | 12.4 w0.B2 at the midday meal | 13.4 bk.teach in the training room | 17.6 w0.B2 at dinner | 19.6 co.gate1 on his rounds | 20.3 ba.gate on his rounds | 21 bk.desk writing the day\'s report | 22.2 @ asleep', 1);
  who('Ser Isolde Marrin', 'guard', { fem: F }, 'household knight', 'b.isolde', '5.6 bk.ring0 at the pells | 7.15 w0.A4 at breakfast | 7.9! w1.g0 at court | 11.05 ba.rank8 at drill | 12.4 w0.A4 at the midday meal | 13.4 bk.ring0 sparring | 17.6 w0.A4 at dinner | 19.6 rc.bil0 at billiards | 21.8 @ asleep', 1);
  who('Ser Wat Dunmore', 'guard', { fem: M }, 'household knight, "the Wall"', 'b.wat', '6 bk.weights lifting | 7.15 w0.B4 at breakfast | 7.9! w1.g1 at court | 11.05 ba.rank9 at drill | 12.4 w0.B4 at the midday meal | 13.4 co.h0 guarding the hall door | 17.6 w0.B4 at dinner | 19.6 rc.be1 watching the billiards | 21.8 @ asleep', 1);
  who('Ser Corwin Hale', 'guard', { fem: M }, 'household knight, bowman', 'b.corwin', '6 ba.dr5 at the butts | 7.15 w0.A5 at breakfast | 8 ba.dr5 at the butts | 11.05 ba.rank10 at drill | 12.4 w0.A5 at the midday meal | 13.4 bk.butt at the butts | 15.5 ba.wall1 walking the wall | 17.6 w0.A5 at dinner | 19.6 rc.c0 at cards | 22 @ asleep', 1);
  // service
  who('Master Godwin Pike', 'noble', { fem: M, top: 0x3a3a4a }, 'steward', 'b.pike', '5.3 n0.corr1 on his rounds | 5.8 w0.k4 inspecting the kitchen | 6.5 n0.corr2 on his rounds | 7 n0.e6 at breakfast, presiding | 8 n0.desk at the accounts | 11 n0.dorm on his rounds | 11.6 w0.serve2 on his rounds | 12.2 n0.desk at the accounts | 13 n0.store0 counting the stores | 14.5 u.rack2 in the cellar with Perrin | 16.5 w0.pass inspecting the kitchen | 17.5 w0.pike standing behind the king\'s chair | 19.6 n0.desk at the accounts | 20.3 w0.k3 arguing with the cook | 21 n0.desk at the accounts | 22.2 @ asleep', 1);
  who('Mistress Hilde Brask', 'villager', { fem: F, top: 0x8a5a3a, apron: 1, hat: 3 }, 'head cook', 'b.hilde', '4.8 w0.k0 lighting the fires | 5.6 w0.k5 drawing the small ale | 7 w0.k1 sending up breakfast | 8.2 w0.k0 cooking | 9 n0.store1 choosing from the stores | 10.4 w0.k0 cooking | 12 w0.k1 sending up the midday meal | 13.2 w0.k3 cooking | 15 w0.k0 roasting | 17.4 w0.k0 sending up dinner | 19 w0.C0 at dinner, at last | 19.8 w0.k2 scouring | 20.3 w0.k0 arguing with the steward | 21.5 @ asleep');
  who('Tobin', 'villager', { fem: M, top: 0x8a6a3a, apron: 1 }, 'under-cook', 'b.tobin', '5 w0.k6 fetching water | 6.2 n0.e0 at breakfast | 6.9 w0.k2 chopping | 9 u.store0 fetching from the stores | 9.8 w0.k2 chopping | 12 w0.serve2 serving the midday meal | 12.8 w0.k6 eating by the water butt | 13.3 w0.k2 chopping | 16 u.well drawing water | 16.7 w0.k2 chopping | ' + loop(17.5, 19.3, 0.2, 'w0.pass carrying dishes', 'w0.serve1 serving at table') + ' | 19.4 w0.k2 eating in the kitchen | 20 w0.k5 racking the cups | 21.6 @ asleep');
  who('Marta', 'villager', { fem: F, top: 0x9a3a34, apron: 1 }, 'under-cook', 'b.marta', '5 w0.k3 kneading | 6.2 n0.e1 at breakfast | 6.9 w0.k3 baking | 10 w0.k1 stirring | 12 w0.serve3 serving the midday meal | 12.8 w0.k5 eating by the casks | 13.3 w0.k1 stirring | ' + loop(17.6, 19.3, 0.2, 'w0.serve2 serving at table', 'w0.pass2 carrying dishes') + ' | 19.4 w0.k3 eating in the kitchen | 20 w0.k1 scrubbing pots | 21.6 @ asleep');
  who('Jess', 'villager', { fem: F, top: 0x4f7a48, apron: 1 }, 'scullion', 'b.d0', '5.2 w0.k4 washing | 6.2 n0.e2 at breakfast | 6.9 w0.k4 scouring pots | 9.5 ga.veg0 picking for the pot | 10.6 w0.k4 scouring pots | 12 n0.e2 at the midday meal | 12.6 w0.k4 scouring pots | 15 w0.k5 drawing ale | 16 w0.k4 washing | 18 w0.C1 at dinner | 19.5 w0.k4 washing up | 20.5 n0.dice1 at dice | 21.6 @ asleep');
  who('Old Perrin', 'villager', { fem: M, top: 0x5a4636, apron: 1, hair: 0x9a9a9a }, 'cellarer and butler', 'b.perrin', '5.5 u.cask0 tapping the day\'s ale | 6.2 n0.e11 at breakfast | 6.9 u.rack counting bottles | 9 w0.k5 at the buttery | 11 u.cask2 racking wine | 12.2 w0.serve1 pouring | 13 u.cask1 eating among the casks | 14.5 u.rack in the cellar with Pike | 16.5 w0.k5 drawing wine for dinner | 17.5 w0.pour pouring | 18.6 w0.D0 at dinner | 19.6 u.cask3 making sure of the Aurenne red | 21.3 @ asleep');
  who('Alys Fenn', 'villager', { fem: F, top: 0x4a6a8a }, 'the king\'s body servant', 'b.alys', '5.4 n2.wardrobe laying out the king\'s clothes | 5.85 n2.bedside waking the king | 6.6 n2.wardrobe tidying the bedchamber | 7 n0.e0 at breakfast | 7.6 n2.bedside making the king\'s bed | 8.6 n0.dorm with the linen | 11 n2.wardrobe at the wardrobe | 13 rc.tub0 seeing to the bath | 14.5 n2.qward at the queen\'s wardrobe | 16.5 n2.wardrobe laying out evening clothes | 18 w0.B6 at dinner | 19.5 n2.bedside turning down the bed | 20.2 n2.fire banking the fire | 21 n2.ante waiting up | 22.2 @ asleep', 1);
  who('Dame Ottilie', 'noble', { fem: F, top: 0x5a5a7a }, 'the queen\'s lady and the children\'s governess', 'b.ottilie', '5.8 n2.cradle with the baby | 6.5 n2.nurs dressing the children | 7.2 n2.cradle feeding the baby | 7.9 n1.d3 at the children\'s lessons | 11.05 n2.cradle with the baby | 13.3 n2.play0 sewing | 15.5 n2.cradle rocking the cradle | 18 w0.B5 at dinner | 19.4 n2.nurs putting the children to bed | 20.8 n2.cradle with the baby | 21.5 @ asleep');
  who('Nan Rudd', 'villager', { fem: F, top: 0x3a3a4a, apron: 1 }, 'chambermaid and housekeeper', 'b.d1', '5.5 n0.corr2 lighting the lamps | 6.2 n0.e7 at breakfast | 6.9 n2.qward in the queen\'s chamber | 7.9 n2.cradle minding the baby | 11.1 n1.shelf0 dusting | 12 n0.e7 at the midday meal | 12.6 n2.gal1 sweeping the gallery | 14.5 n0.dorm making beds | 16 n2.gal2 sweeping the gallery | 18 w0.D1 at dinner | 19.5 n0.lob0 mending | 21.6 @ asleep');
  who('Bess', 'villager', { fem: F, top: 0xa85a3a, apron: 1 }, 'laundress', 'b.d2', '5.6 n0.copper heating the copper | 6.2 n0.e8 at breakfast | 6.9 n0.wash0 at the wash | 10 ga.line0 hanging out linen | 12 n0.e8 at the midday meal | 12.6 n0.wash0 at the wash | 15 ga.line0 bringing in the linen | 16.5 n0.wash1 folding | 18 w0.C2 at dinner | 19.5 n0.lob1 gossiping | 21.6 @ asleep');
  who('Clary', 'villager', { fem: F, top: 0x6a4a7a, apron: 1 }, 'laundress and chambermaid', 'b.d3', '5.6 n0.wash1 scrubbing | 6.2 n0.e9 at breakfast | 6.9 n0.wash1 scrubbing | 9 n1.sweep sweeping the council chamber | 10.5 ga.line1 hanging out linen | 12 n0.e9 at the midday meal | 12.6 n0.loom at the loom | 15 n0.spin spinning | 16.5 w0.serve1 laying the tables | 17.4 n0.spin spinning | 18 w0.D2 at dinner | 19.5 n0.lob2 gossiping | 21.6 @ asleep');
  who('Wilf', 'villager', { fem: M, top: 0x34508f, child: 1 }, 'page', 'b.d4', '5.2 co.well fetching water | 5.8 n1.fire lighting the council fire | 6.2 n0.e3 at breakfast | 6.9 w0.serveH carrying dishes | 7.85! w1.s5 at court, running messages | 11 n0.wait waiting on the steward | 12 n0.e3 at the midday meal | 12.7 co.fl0 on an errand | 13.6 n1.map on an errand | 14.6 bk.door on an errand | 15.6 n0.corr1 on an errand | 16.6 w0.pass2 learning the bill of fare | ' + loop(17.5, 19.3, 0.2, 'w0.serveH serving the high table', 'w0.pass carrying dishes') + ' | 19.4 w0.k1 eating in the kitchen | 20 rc.darts at darts | 21.2 @ asleep');
  who('Col', 'villager', { fem: M, top: 0x4f7a48, child: 1 }, 'page', 'b.d5', '5.2 n0.fire carrying coals | 6.2 n0.e4 at breakfast | 6.9 w0.serve2 carrying dishes | 7.85! w1.s4 at court, running messages | 11.05 n1.map tidying the council table | 12 n0.e4 at the midday meal | 12.7 ga.walk0 on an errand | 13.6 co.n1 on an errand | 14.6 t1.rolls on an errand | 15.6 co.fl1 on an errand | 16.6 w0.k6 learning the bill of fare | ' + loop(17.6, 19.3, 0.2, 'w0.pass2 carrying dishes', 'w0.serve3 serving at table') + ' | 19.4 w0.k6 eating in the kitchen | 20 rc.bil1 watching the billiards | 21.2 @ asleep');
  who('Brother Tam Oswin', 'monk', { fem: M }, 'librarian and scribe', 'b.oswin', '5.6 ch.p21 at prime | 7.15 w0.A6 at breakfast | 7.9 n1.teach teaching the children | 11.05 n1.shelf4 shelving | 12.4 w0.A6 at the midday meal | 13.2 n1.d1 copying | 17.6 w0.A6 at dinner | 19.6 n1.d1 copying by candle | 21.6 @ asleep');
  who('Joss Harrow', 'villager', { fem: M, top: 0x4f7a48, apron: 1, hat: 1 }, 'head gardener', 'b.joss', '5.6 ga.veg0 watering | 7 n0.e1 at breakfast | 7.6 ga.walk0 pruning the roses | 10 co.fl0 weeding the court beds | 12 n0.e1 at the midday meal | 12.6 ga.orch0 in the orchard | 15 ga.hives at the hives | 16.5 ga.veg1 in the kitchen garden | 18 w0.C3 at dinner | 19.5 n0.fire by the staff hall fire | 21.2 @ asleep');
  who('Edda', 'villager', { fem: F, top: 0x8a6a3a, apron: 1, hat: 1 }, 'under-gardener', 'b.edda', '5.8 ga.veg1 watering | 7 n0.e2 at breakfast | 7.6 ga.veg2 hoeing | 10 ga.orch1 picking apples | 12 n0.e5 at the midday meal | 12.6 ga.pond clearing the pond | 15 co.fl1 tending the court beds | 17 ga.veg2 hoeing | 18 w0.D3 at dinner | 19.5 n0.e0 in the staff hall | 21.2 @ asleep');
  who('Mun', 'villager', { fem: M, top: 0x7a7a6a, apron: 1, hat: 1 }, 'under-gardener', 'b.mun', '5.8 ga.orch2 digging | 7 n0.e3 at breakfast | 7.6 ga.orch2 digging | 10 ga.maze clipping the maze | 12 n0.e12 at the midday meal | 12.6 ga.veg3 in the kitchen garden | 15 ga.orch3 in the orchard | 18 w0.C4 at dinner | 19.5 n0.e1 in the staff hall | 21.2 @ asleep');
  who('Hale Garrick', 'villager', { fem: M, top: 0x4a3a2e, apron: 1 }, 'blacksmith of the keep', 'b.garrick', '5.5 ba.forge blowing up the forge | 7 n0.e9 at breakfast | 7.7 ba.anvil at the anvil | 10 ba.grind at the grindstone | 11 ba.anvil at the anvil | 12.2 ba.well eating by the well | 12.8 ba.anvil at the anvil | 15 bk.grind in the armoury | 16.2 ba.forge at the forge | 18 w0.A9 at dinner | 19.6 bk.d1 drinking with the garrison | 21.4 @ asleep');
  who('Dunstan Reeve', 'villager', { fem: M, top: 0x6a4a34, hat: 1 }, 'stable master', 'b.dunstan', '5.2 ba.st0 feeding the horses | 7 n0.e8 at breakfast | 7.7 ba.st1 grooming | 10 ba.cart mending harness | 12.2 ba.st2 eating in the stable | 12.8 ba.horses holding the horses ready | 15 ba.st1 grooming | 18 w0.B9 at dinner | 19.6 ba.st0 bedding the horses down | 20.5 bk.d2 drinking with the garrison | 21.3 @ asleep');
  who('Kit', 'villager', { fem: M, top: 0x8a6a3a, hat: 1 }, 'groom', 'b.kit', '5.2 ba.stall1 mucking out | 7 n0.e4 at breakfast | 7.7 ba.stall1 mucking out | 10 ba.well drawing water | 10.6 ba.st2 watering the horses | 12 n0.e13 at the midday meal | 12.9 ba.st0 cleaning tack | 15 ba.stall3 mucking out | 18 w0.D4 at dinner | 19.5 ba.st2 bedding the horses down | 20.3 n0.e7 in the staff hall | 21.3 @ asleep');
  who('Rafe', 'villager', { fem: M, top: 0x3f5f8a, hat: 1 }, 'groom', 'b.rafe', '5.3 ba.stall3 mucking out | 7 n0.e7 at breakfast | 7.7 ba.st3 grooming | 12 n0.e0 at the midday meal | 12.9 ba.cart greasing the cart | 15 ba.st0 cleaning tack | 18 w0.C5 at dinner | 19.5 ba.st3 bedding the horses down | 20.3 n0.e8 in the staff hall | 21.3 @ asleep');
  who('Greta Voss', 'villager', { fem: F, top: 0x4a7a7a, apron: 1 }, 'bath-house keeper', 'b.greta', '5 rc.tub1 lighting the boilers | 6.2 n0.e10 at breakfast | 6.9 rc.tub0 keeping the baths: staff hours | 11 n0.copper helping with the laundry | 13 rc.pool keeping the baths: the court | 17 rc.tub1 scrubbing | 18 w0.A7 at dinner | 19.4 rc.tub0 heating the king\'s bath | 21.6 @ asleep');
  who('Brother Luke', 'monk', { fem: M }, 'brother of the chapel', 'b.luke', '5.3 ch.p22 singing prime | 6.5 ch.v0 in the vestry | 7.2 ch.font sweeping | 9 ga.cloister walking the cloister | 10 ch.p22 singing terce | 12 ch.v1 eating in the vestry | 13 ga.orch1 in the orchard | 15 ch.font sweeping | 16.9 ch.p22 singing vespers | 18.1 w0.B7 at dinner | 19.7 ch.p22 singing compline | 21.3 @ asleep');
  who('Brother Benet', 'monk', { fem: M }, 'brother of the chapel', 'b.benet', '5.3 ch.p23 singing prime | 6.5 ch.tomb trimming the tomb candles | 8 n1.shelf5 copying in the library | 11.5 ch.p23 singing sext | 12 ch.v0 eating in the vestry | 13 ch.font polishing | 15 ga.cloister walking the cloister | 16.9 ch.p23 singing vespers | 18.1 w0.A8 at dinner | 19.7 ch.p23 singing compline | 21.3 @ asleep');
  who('Maud Kettle', 'guard', { fem: F }, 'gaoler', 'b.maud', '5.6 u.cells0 counting the prisoners | 6.4 u.t0 eating | 7 u.keys at the keys | 9 u.cells2 minding the cells | 12 u.t0 eating | 13 u.cells0 minding the cells | 15 u.b0 resting her feet | 16 u.cells2 minding the cells | 18 w0.D5 at dinner | 19.6 u.cells1 locking up | 20.3 u.t1 at her post | 21.5 @ asleep');
  who('Serjeant Hob Carter', 'guard', { fem: M }, 'serjeant of the garrison', 'bk.b12', '5.3 bk.door calling the watch | 6.1 ba.hob posting the watch | 7 bk.d0 at breakfast | 7.6 ba.hob minding the bailey | 11.05 ba.rank11 at drill | 13 bk.d0 eating | 13.6 ba.hob changing the watch | 16 t0.s0 in the tower guardroom | 18 w0.B8 at dinner | 19.6 bk.d0 drinking | 21.4 bk.door setting the night watch | 22.15 @ asleep');
  // the garrison: twelve men-at-arms on three watches of four (gate, gate, wall, court)
  const MEN = ['Adam Thorn', 'Gil Wainwright', 'Rafe Cotter', 'Hugh Fenner', 'Oswin Pell', 'Tom Hackett', 'Jon Sutter', 'Edd Marsh', 'Will Garth', 'Ned Hallow', 'Bran Dyer', 'Simm Carter'];
  function watch(j, t0, t1) {
    if (j === 0) return t0 + '! ba.gateN on watch at the east gate'; if (j === 1) return t0 + '! ba.gateS on watch at the east gate';
    const keys = j === 2 ? ['ba.wall0', 'ba.wall1'] : ['co.gate0', 'co.n0', 'co.h1', 'co.gate1'], act = j === 2 ? 'on watch on the wall' : 'on watch in the court', out = [];
    for (let t = t0, i = 0; t < t1 - 0.01; t += j === 2 ? 0.5 : 0.75, i++) out.push((t % 24) + (i ? '' : '!') + ' ' + keys[i % keys.length] + ' ' + act); return out.join(' | ');
  }
  MEN.forEach((name, i) => { const w = (i / 4) | 0, j = i % 4, DIN = ['C6', 'D6', 'C7', 'D7', 'C8', 'D8', 'C9', 'D9'];
    const s = w === 0 ? '5.1 bk.s' + j + ' at breakfast | ' + watch(j, 6, 14) + ' | 13.98 bk.s' + j + ' eating | 15 ' + ['bk.dummy0', 'bk.dummy1', 'bk.ring1', 'bk.weights'][j] + ' in the training room | 17 bk.s' + j + ' off duty | 17.7 w0.' + DIN[j] + ' at dinner | 19.5 ' + ['rc.c1 at cards', 'rc.c2 at cards', 'bk.s2 mending a strap', 'bk.s3 dozing'][j] + ' | 21 @ asleep'
      : w === 1 ? '6.5 bk.s' + j + ' at breakfast | 7.9! w1.g' + (2 + j) + ' at court | 11.05 ba.rank' + j + ' at drill | 13 bk.s' + j + ' eating | ' + watch(j, 14, 22) + ' | 21.98 @ asleep'
        : '5.98 bk.s' + (4 + j) + ' at breakfast | 6.8 @ asleep | 13.5 bk.s' + (4 + j) + ' eating | 14.3 ba.dr' + [0, 1, 4, 7][j] + ' at practice | 16.5 ' + ['bk.arm0', 'bk.arm1', 'bk.grind', 'bk.kit'][j] + ' cleaning kit | 17.7 w0.' + DIN[4 + j] + ' at dinner | 19.5 bk.s' + (4 + j) + ' resting before the watch | ' + watch(j, 22, 30);
    who(name, 'guard', { fem: M }, 'man-at-arms, ' + ['first', 'second', 'night'][w] + ' watch', 'bk.b' + i, s); });

  // things people say that game_data.js has no line for
  const LINES = {
    'Master Lorcan Reed': ['Rest, broth, and not doing that again. I prescribe it to everyone and nobody takes it.', 'You look tired, Your Grace. I say so as a physician. As a subject I say nothing.'],
    'Rowan Tuck': ['OYEZ. Forgive me, Your Grace. It is hard to stop once one has begun.', 'I announced a goose yesterday, Your Grace. With full ceremony. One has one\'s standards.'],
    'Ser Isolde Marrin': ['Give me the left of the line, Your Grace, and I\'ll give you the day. Ser Bryn says I\'m to stop saying that.', 'I was up at four. The pells don\'t hit themselves.'],
    'Ser Wat Dunmore': ['Ser Bryn said to hold the door. So I am holding it, Your Grace. It has not moved.', 'They call me the Wall. I asked why. They said, look at you. So I did.'],
    'Ser Corwin Hale': ['Forty-one at the butts this morning, Your Grace. I keep count. Somebody ought to.', 'I shoot better sitting down. Everyone does. Nobody admits it.'],
    'Master Godwin Pike': ['Eleven candles were drawn on Tewsday, Your Grace. I mention it only for completeness.', 'The household runs, Your Grace. It runs because I walk behind it with a list.'],
    'Mistress Hilde Brask': ['Three kings fed and none poisoned. I\'d thank you to eat what\'s put before you and keep it that way.', 'Tell Master Pike the butter was eaten. That is what butter is for.'],
    'Tobin': ['Mistress Brask says I\'m to say the bill of fare slowly, Your Grace. Pottage. Bread. That\'s all I can do slowly.', 'I\'m not to run in the hall, Your Grace. I was walking fast.'],
    'Marta': ['First baking\'s the best, Your Grace. I keep a loaf back. Don\'t tell her.', 'Flour\'s dear again. I only say what the miller says.'],
    'Jess': ['I do the pots, Your Grace. All of them. There are more pots than people, I\'ve counted.', 'Oh! Your Grace. I\'ve gone and curtsied with a ladle.'],
    'Old Perrin': ['The Aurenne red is sound, Your Grace. I make sure of it nightly.', 'Forty years of keys, Your Grace. I could find the hock in the dark. I often do.'],
    'Dame Ottilie': null,
    'Nan Rudd': ['Mind the wet floor, Your Grace. And the dry one, I\'ve only just done it.', 'The princess leaves books in the beds. I make the beds round them now.'],
    'Bess': ['Linen\'s on the line, Your Grace, if it doesn\'t rain. It\'ll rain.', 'There was pond in your good hose again, Your Grace. I don\'t ask. Alys says not to ask.'],
    'Clary': ['I swept the council chamber, Your Grace. They\'d left a whole kingdom on the table. I dusted round it.', 'Bess says it\'ll rain. Bess always says it\'ll rain.'],
    'Wilf': ['Master Pike says I\'m not to run, Your Grace. I\'m only quick.', 'I carried the red box all the way up the tower once and you were in the bath house.'],
    'Col': ['I know the whole bill of fare by heart, Your Grace. Do you want it? It\'s mostly mutton.', 'Wilf gets the box. I get the dishes. It isn\'t fair but it\'s nearer the kitchen.'],
    'Joss Harrow': ['Roses want cutting back hard, Your Grace. So do most things.', 'The maze has been here longer than the kingdom. I only keep it honest.'],
    'Edda': ['The pond had a boot in it this morning, Your Grace. A good one. I\'ve put it by.', 'Apples are early. That means a hard winter, or it means nothing. Joss says nothing.'],
    'Mun': ['I dig, Your Grace. Joss says where.', 'Found a coin in the orchard with a king on it nobody knows. I put it back. Seemed his.'],
    'Dunstan Reeve': ['Say the word and they\'re at the gate, Your Grace. Saddled before you\'ve finished saying it.', 'The grey\'s lame and sulking. The bay is only sulking.'],
    'Kit': ['I\'m to muck out before I talk, Your Grace. Dunstan\'s rule.', 'The black one bites, Your Grace. Not you. He knows.'],
    'Rafe': ['Tack\'s clean, Your Grace. You could eat off it. Kit did, for a wager.', 'I greased the cart. It still squeaks. I think it likes to.'],
    'Greta Voss': ['The water\'s hot whenever you are, Your Grace. I had a feeling.', 'A bath house keeps no secrets, Your Grace, and I keep all of them.'],
    'Maud Kettle': ['Three cells, two guests, one key. I count them every hour, in that order.', 'The man in the third cell says nothing, Your Grace. He says it very carefully.'],
    'Brother Luke': ['We sing the hours, Your Grace. The founder likes to be kept informed.', 'Peace, Your Grace. I am told it has lasted forty years. We have sung at it daily.'],
    'Brother Benet': ['I trim the tomb candles, Your Grace. The founder has not complained.', 'The princess corrected my Latin on Tewsday. She was right. I have confessed it.'],
    'Pip': ['Nuncle! A king walks into a great hall. That\'s all of it. They laugh at anything if you\'re the fool.', 'I\'ve a new song about the treasurer. It has nine verses and one bean.'],
  };
  const SLEEP = ['Asleep. Even kings should let people sleep.', 'Fast asleep. It will keep until morning.', 'Asleep, and frowning at something in a dream.', 'Snoring, with great sincerity.'];
  const SERVE = { am: ['Small ale and the first baking, Your Grace. Mistress Brask says sit down to it.', 'Cold beef, Your Grace? It\'s cut already.'], noon: ['Bread and the hard cheese, Your Grace. I\'m to see it eaten.', 'Something from the kitchen, Your Grace? It won\'t take a moment.'], eve: ['Wine, Your Grace? Old Perrin has made sure of it.', 'They\'re holding the first remove for you, Your Grace.'] };

  /* =====================================================================================
   * The plan of the castle as a graph of areas, and walks through it
   * ===================================================================================== */
  let ADJ = null, RC = {};
  const OUT = { court: 1, bailey: 1, garden: 1 };
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * CORNER + Math.abs((p[2] || 0) - (q[2] || 0)) * 1.6;
  function graph() {
    ADJ = {}; const link = (a, b, n, ta, ea, tb, eb) => { (ADJ[a] = ADJ[a] || []).push({ to: b, n, t: ta, e: eb }); (ADJ[b] = ADJ[b] || []).push({ to: a, n, t: tb, e: ea }); };
    Site.DOORS.forEach((d, i) => { const mk = o => d[5] === 'x' ? [d[2] + o, d[3], d[4]] : [d[2], d[3] + o, d[4]]; link(d[0], d[1], 'd' + i, mk(d[8] || 1.5), mk(2.65), mk(-0.9), mk(-2.1)); });
    Site.STAIRS.forEach((s, i) => { if (s[1] === 'court') return; const x = s[2], y = s[3], w = s[4], d = s[5], dir = s[6], z1 = s[8], ax = dir[1], up = dir[0] === '+';
      const topX = ax === 'x' ? (up ? x + w - 0.35 : x + 0.35) : x + w / 2, topY = ax === 'y' ? (up ? y + d - 0.35 : y + 0.35) : y + d / 2, offX = ax === 'x' ? (up ? x + w + 0.7 : x - 0.7) : x + w / 2, offY = ax === 'y' ? (up ? y + d + 0.7 : y - 0.7) : y + d / 2;
      link(s[0], s[1], 's' + i, [topX, topY, z1 - 0.1], [topX, topY, z1 - 0.1], [offX, offY, z1], [offX + (ax === 'y' ? 1.25 : 0), offY + (ax === 'x' ? 1.25 : 0), z1]); });
    if (typeof Village !== 'undefined' && Village.GATE) { const G = Village.GATE; link('bailey', 'town', 'gate', [G.bailey[0], G.bailey[1], 0], [G.baileyArr[0], G.baileyArr[1], 0], [G.town[0], G.town[1], 0], [G.townArr[0], G.townArr[1], 0]); }
    else link('bailey', 'town', 'gate', [86.7, 28, 0], [85.2, 28, 0], [92, 28, 0], [93.7, 28, 0]);
  }
  const dirOf = d => Array.isArray(d) ? d : ({ 'x': [1, 0], '+x': [1, 0], '-x': [-1, 0], 'y': [0, 1], '+y': [0, 1], '-y': [0, -1], E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] })[d] || [0, -1];
  const pt = P => [P.ax === undefined ? P.x : P.ax, P.ay === undefined ? P.y : P.ay, P.z];
  // the walk from place ka to place kb: legs = [{ a, x0, y0, z0, x1, y1, z1, pin, pout, dur (game minutes) }]
  function route(ka, kb) {
    const key = ka + '>' + kb; if (RC[key] !== undefined) return RC[key]; if (!ADJ) graph();
    const A = PL[ka], Bq = PL[kb], p1 = pt(Bq); let best = null, bc = 1e9;
    const leg = (a, p, q, pin, pout) => ({ a, x0: p[0], y0: p[1], z0: p[2], x1: q[0], y1: q[1], z1: q[2], pin, pout, dur: Math.max(0.2, dist(p, q) / SPEED * MPS) });
    (function walk(a, p, pin, legs, cost, seen) {
      if (cost >= bc) return;
      if (a === Bq.a) { const c = cost + dist(p, p1); if (c < bc) { bc = c; best = legs.concat([leg(a, p, p1, pin, null)]); } return; }
      if (legs.length > 8) return;
      for (const e of ADJ[a] || []) { if (seen.indexOf(e.to) >= 0) continue; walk(e.to, e.e, e.n, legs.concat([leg(a, p, e.t, pin, e.n)]), cost + dist(p, e.t) + 1, seen.concat([e.to])); }
    })(A.a, pt(A), null, [], 0, [A.a]);
    const r = best ? { legs: best, total: best.reduce((s, l) => s + l.dur, 0) } : null; RC[key] = r; return r;
  }

  /* ---------- timetables ---------- */
  let ready = false;
  function init() {
    if (ready) return; ready = true; graph();
    // lodgings published by the rooms (GameBeds[name] = { area, x, y, z, dir, lie, roll, desk: [x, y, z] }) replace the bed here
    const GB = typeof window !== 'undefined' && window.GameBeds;
    if (GB) for (const R of ROS) { const g = GB[R.name]; if (!g || !Castle.areas[g.area] || typeof g.x !== 'number') continue; const d = dirOf(g.dir), z = g.z || 0;
      R.bed = 'gb.' + R.i; bed(R.bed, g.area, g.x, g.y, z, g.lie === undefined ? z + (g.roll ? 0.03 : 0.3) : g.lie, d[0], d[1], !!g.roll);
      if (g.ownChair && R.name === 'Ambrose Thistlewood') { const c = g.ownChair; seat('amb.chair', g.area, c[0], c[1], c[2], c[2] + 0.32, -1, 0, c[0] + 0.52, c[1]); R.raw = R.raw.replace('rc.fire by the games hall fire, with his boots off', 'amb.chair by his own fire, with his boots off'); for (const q of R.sched || []) if (q.k === 'rc.fire') { q.k = 'amb.chair'; q.act = 'by his own fire, with his boots off'; } }
      if (g.desk) { const k = R.name === 'Ambrose Thistlewood' ? 'amb.desk' : 'gd.' + R.i; at(k, g.deskArea || g.area, g.desk[0], g.desk[1], g.desk[2] === undefined ? z : g.desk[2], 0, -1); R.desk = k; } }
    for (const R of ROS) {
      const sc = R.raw.split('|').map(s => { const m = s.trim().match(/^(\S+)\s+(\S+)\s+(.*)$/); if (!m) throw new Error('GameStaff: bad timetable entry "' + s + '" for ' + R.name); const by = m[1].slice(-1) === '!', k = m[2] === '@' ? R.bed : m[2]; if (!PL[k]) throw new Error('GameStaff: no place ' + k + ' (' + R.name + ')'); return { t: parseFloat(m[1]), k, act: m[3], by }; });
      sc.forEach((e, i) => { if (e.by) { const r = route(sc[(i + sc.length - 1) % sc.length].k, e.k); if (r) e.t = (e.t - (r.total + 1) / 60 + 24) % 24; } });
      sc.sort((p, q) => p.t - q.t); R.sched = sc; R.fem = !!R.look.fem;
      for (const e of sc) if (/dinner/.test(e.act) && e.k.indexOf('w0.') === 0 && PL[e.k].sit !== undefined) R.din = e.k;
    }
  }
  const segI = (R, h) => { const sc = R.sched; let i = sc.length - 1; for (let k = 0; k < sc.length; k++) { if (sc[k].t <= h) i = k; else break; } return i; };

  /* ---------- the day's event: the household gathers (docs/DESIGN.md 4.7) ---------- */
  let EV = null, evDay = -1;
  const EVWHO = { 3: ['Brother Tam Oswin', 'Princess Wren', 'Prince Tam', 'Dame Ottilie'], 12: ['Princess Wren', 'Prince Tam', 'Dame Ottilie', 'Queen Elinor'], 18: ['Queen Elinor'],
    26: ['Brother Tam Oswin', 'Princess Wren', 'Brother Luke', 'Brother Benet', 'Serjeant Hob Carter', 'Adam Thorn', 'Gil Wainwright', 'Rafe Cotter', 'Hugh Fenner', 'Will Garth', 'Ned Hallow', 'Bran Dyer', 'Simm Carter', 'Ser Wat Dunmore'] };
  const EVFIX = { 3: { 'Princess Wren': 'n1.d0', 'Prince Tam': 'n1.d1', 'Brother Tam Oswin': 'n1.teach', 'Dame Ottilie': 'n1.d3' }, 12: { 'Princess Wren': 'n2.play1', 'Prince Tam': 'n2.play0', 'Dame Ottilie': 'n2.cradle', 'Queen Elinor': 'n2.nurs' }, 18: { 'Queen Elinor': 'ga.queen' },
    26: { 'Brother Tam Oswin': 'n1.d1', 'Princess Wren': 'n1.d0', 'Brother Luke': 'n1.d2', 'Brother Benet': 'n1.d3' } };
  function evCentre(e) { const a = Castle.areas[e.area], sp = a.spawn || [(a.bounds[0] + a.bounds[2]) / 2, (a.bounds[1] + a.bounds[3]) / 2, 0]; return e.area === 'W0' ? [7.6, 22.6, 0] : e.area === 'N2' ? [36, 8.2, 6.4] : e.area === 'N1' ? [31, 10.6, 3.2] : e.area === 'CH0' ? [11, 57, 0] : [sp[0], sp[1], sp[2] || 0]; }
  function evBuild() {
    const day = S().day; evDay = day; const old = EV; EV = null;
    const e = typeof GameEvents !== 'undefined' ? GameEvents.EVENTS.find(q => q.day === day) : null;
    for (const k in PL) if (k.indexOf('ev.') === 0) delete PL[k]; for (const k in RC) if (k.indexOf('ev.') >= 0) delete RC[k];
    if (!e || !Castle.areas[e.area] || GameUI.isTown(e.area)) return;
    const c = evCentre(e), list = EVWHO[day], fix = EVFIX[day] || {}, map = {}; let n = 0, pew = 0;
    const stand = (x, y) => { const k = 'ev.' + n; let fx = c[0] - x, fy = c[1] - y; const d = Math.hypot(fx, fy) || 1; at(k, e.area, x, y, c[2], fx / d, fy / d); return k; };
    for (const R of ROS) {
      if (list && list.indexOf(R.name) < 0) continue;
      const base = R.sched[segI(R, e.from)]; if (/^on watch|^asleep/.test(base.act) || R.name === 'Maud Kettle' || AWAY[R.name]) continue;
      let k = fix[R.name];
      if (!k && e.area === 'W0') k = R.din || stand(10.6 + (n % 4) * 0.8, 25.6 + ((n / 4) | 0) * 0.7);
      else if (!k && e.area === 'CH0') k = pew < 45 ? 'ch.p' + pew++ : stand(8 + (n % 7) * 0.9, 59.4 + ((n / 7) | 0) % 2 * 0.8);
      else if (!k && e.area === 'court') k = stand(21 + (n % 11) * 1.05, 21.6 - ((n / 11) | 0) * 1.05);                      // drawn up by rank in front of the north range
      else if (!k && e.area === 'N1') k = stand(28 + (n % 9) * 0.9, 10.9 - ((n / 9) | 0) * 0.9);
      else if (!k) { let r = 3.2, i = n; for (;;) { const m = Math.floor(6.283 * r / 1.05); if (i < m) { const an = i / m * 6.283 + r; k = stand(c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r); break; } i -= m; r += 1.05; } }   // a ring round the middle
      map[R.name] = k; n++;
    }
    const nm = e.name.charAt(0).toLowerCase() + e.name.slice(1);
    EV = { day, e, map, t0: e.from - 0.35, t1: old && old.e === e ? old.t1 : e.to, act: 'at ' + (/^the |^a /i.test(nm) ? nm : 'the ' + nm), n };
  }
  function evCheck(h) { if (!ready) return; if (S().day !== evDay) evBuild(); if (EV && EV.t1 > h && h >= EV.t0 && S().seen['ev:' + EV.day]) EV.t1 = h; }

  /* ---------- where somebody is at hour h ---------- */
  const OV = {}, AWAY = {};                                    // OV[name] = { day, t0, t1, k, act }: a change to one day's timetable; AWAY[name]: not in the castle at all
  const laidTill = n => { try { return typeof Squad !== 'undefined' && Squad.laid ? Squad.laid(n) : 0; } catch (e) { return 0; } };
  const MEND = ['Reed says three days. I said two. We settled on his.', 'Do not look at me like that, sire. It is a scratch with opinions.', 'I can hear the yard from here. They are doing it wrong.', 'Go on, Your Grace. I am counting the beams. There are still eleven.'];
  function state(R, h) {
    const sc = R.sched, i = segI(R, h), cur = sc[i]; let k = cur.k, act = cur.act, t0 = cur.t, prev = sc[(i + sc.length - 1) % sc.length].k;
    const ek = EV && EV.map[R.name];
    const over = (ok, a0, a1, ac) => { if (h >= a0 && h < a1) { prev = sc[segI(R, a0)].k; k = ok; act = ac; t0 = a0; } else if (h >= a1 && h < a1 + 1.5 && ((h - cur.t + 24) % 24) > h - a1) { prev = ok; t0 = a1; } };
    if (ek) over(ek, EV.t0, EV.t1, EV.act);
    const ov = OV[R.name]; if (ov && ov.day === S().day && PL[ov.k]) over(ov.k, ov.t0, ov.t1, ov.act);
    const lu = laidTill(R.name); if (lu && PL[R.bed]) { k = prev = R.bed; act = 'laid up, mending'; }      // carried home from a ride: in bed, all day, until fit
    const st = { a: PL[k].a, k, act, t0, leg: null, li: 0, f: 0 };
    if (prev === k) return st;
    const rt = route(prev, k), el = ((h - t0 + 24) % 24) * 60; if (!rt || el >= rt.total) return st;
    let acc = 0; for (let li = 0; li < rt.legs.length; li++) { const L = rt.legs[li]; if (el < acc + L.dur) { st.a = L.a; st.leg = L; st.li = li; st.f = (el - acc) / L.dur; st.rt = rt; return st; } acc += L.dur; }
    return st;
  }

  /* =====================================================================================
   * Sprites: the people in the area on screen
   * ===================================================================================== */
  const hourNow = () => S().min / 60;
  function mk(R) {
    const L = R.look, p = api().look({ role: R.role, name: R.name, fem: !!L.fem, top: L.top, hat: L.hat || 0, apron: !!L.apron }, 61 + R.i * 3);
    p.name = R.name; if (L.child) p.child = true; if (L.hair) p.hair = L.hair; p.hatc &= ~1; if (L.ledger) p.ledger = true;
    R.speed = SPEED * (0.94 + (R.i % 5) * 0.03) * (L.child ? 1.12 : 1);
    R.m = { o: { name: R.name }, p, x: 0, y: 0, z: 0, path: null, wait: 0, speed: R.speed, poi: null, doing: '', ctl: true, rost: R, canon: R.name, job: R.job };
    return R.m;
  }
  const put = (m, x, y, z, r) => { const n = api().nearest(x, y, z, r || 2.5) || [x, y, z]; m.x = n[0]; m.y = n[1]; m.z = n[2]; m.path = null; m.p.moving = false; };
  function add(R) { const st = api().staff(); if (st.indexOf(R.m) < 0) st.push(R.m); R.on = true; R.m.off = false; R.m.fixed = false; R.m.wait = 0; R.m.speed = R.speed; }
  function drop(R) { const st = api().staff(), i = st.indexOf(R.m); if (i >= 0) st.splice(i, 1); R.on = false; R.mode = null; R.tk = null; R.view = false; R.need = false; const m = R.m; m.path = null; m.p.sit = false; m.p.lie = null; m.fixed = false; R.pose = null; }
  function pose(R, P) {
    const m = R.m, p = m.p; m.path = null; p.moving = false; R.pose = P; R.mode = 'at';
    if (P.sit !== undefined) { m.x = P.x; m.y = P.y; m.z = P.sit; p.sit = true; p.lie = null; m.fixed = true; p.fx = P.fx; p.fy = P.fy; }
    else if (P.lie !== undefined) { m.x = P.x; m.y = P.y; m.z = P.lie; p.sit = false; p.lie = { hx: P.hx, hy: P.hy, roll: P.roll, c: BLANKET[R.i % BLANKET.length] }; m.fixed = true; }
    else { put(m, P.x, P.y, P.z, 1.6); p.sit = false; p.lie = null; m.fixed = false; p.fx = P.fx; p.fy = P.fy; }
  }
  function unpose(R) { const m = R.m, P = R.pose; if ((m.p.sit || m.p.lie) && P) put(m, P.ax === undefined ? P.x : P.ax, P.ay === undefined ? P.y : P.ay, P.z, 1.9); m.p.sit = false; m.p.lie = null; m.fixed = false; R.pose = null; }
  const BLANKET = [0x8a8272, 0x9a6a6a, 0x6a7a8a, 0x6a6a5a, 0x7a5a6a, 0x5a6a7a];
  const WORD = st => st.leg ? (st.act === 'asleep' ? 'going to bed' : 'on the way') : st.act;
  function label(R, st) { const m = R.m; m.job = R.job + ' · ' + (R.err ? R.err.act : WORD(st)); if (R.role === 'villager' && !R.look.child) { if (/carrying|serving|pouring/.test(st.act) && !st.leg) m.p.hatc |= 1; else m.p.hatc &= ~1; } }

  function sync(R, h, snap) {
    const a = api(), cur = a.cur(), id = cur.id, st = state(R, h), m = R.m || mk(R); R.st = st;
    if (AWAY[R.name]) { if (R.err) { R.err = null; m.p.box = false; } if (R.on) drop(R); return; }
    if (R.err) { label(R, st); return; }                       // on an errand for the king: see errands()
    let here = st.a === id, view = false;
    if (!here && !st.leg && OUT[id] && OUT[st.a]) { const P = PL[st.k], b = cur.bounds; if (P.x > b[0] + 0.5 && P.x < b[2] - 0.5 && P.y > b[1] + 0.5 && P.y < b[3] - 0.5) here = view = true; }   // the three yards overlap at their edges
    if (!here) { if (R.on) { if (snap || R.view) drop(R); else if (R.mode !== 'exit') leave(R, st); } R.gone = null; return; }
    const tk = st.leg ? st.li + '>' + st.k + '@' + st.t0 : st.k;
    if (snap && R.on) drop(R);
    if (R.on && R.view !== view) drop(R);
    if (!R.on) {
      if (R.gone === tk) return;                               // already walked out through this leg's door; the clock will catch up
      add(R); R.view = view; R.gone = null; R.tk = null; R.mode = 'walk';
      if (st.leg) { const L = st.leg; put(m, L.x0, L.y0, L.z0, 2); if (snap && st.f > 0.04) { const n1 = a.nearest(L.x1, L.y1, L.z1, 1.9), pp = n1 && a.findPath(m.x, m.y, n1[0], n1[1]); if (pp && pp.length) { const q = pp[Math.min(pp.length - 1, (st.f * pp.length) | 0)], z = a.zAt(q[0], q[1]); if (z === z) { m.x = q[0]; m.y = q[1]; m.z = z; } } } const dx = L.x1 - L.x0, dy = L.y1 - L.y0, d = Math.hypot(dx, dy) || 1; m.p.fx = dx / d; m.p.fy = dy / d; }
      else { pose(R, PL[st.k]); R.tk = tk; }
    } else if (R.mode === 'exit') { R.mode = 'walk'; R.tk = null; }
    if (R.tk !== tk) { R.tk = tk; unpose(R); R.goal = st.leg ? { x: st.leg.x1, y: st.leg.y1, z: st.leg.z1, out: !!st.leg.pout } : { pl: PL[st.k] }; R.mode = 'walk'; R.need = true; }
    label(R, st);
  }
  // somebody the timetable has moved on: walk out through the door that leads the right way
  function leave(R, st) {
    const id = api().cur().id; let t = null;
    if (st.rt) for (const L of st.rt.legs) if (L.a === id && L.pout) t = [L.x1, L.y1, L.z1];
    if (!t) { if (!ADJ) graph(); const seen = { [id]: 1 }; let q = (ADJ[id] || []).map(e => ({ e, first: e })); for (const e of ADJ[id] || []) seen[e.to] = 1;
      while (q.length && !t) { const nq = []; for (const o of q) { if (o.e.to === st.a) { t = o.first.t; break; } for (const e of ADJ[o.e.to] || []) if (!seen[e.to]) { seen[e.to] = 1; nq.push({ e, first: o.first }); } } q = nq; } }
    if (!t) { drop(R); return; }
    unpose(R); R.goal = { x: t[0], y: t[1], z: t[2], out: true }; R.mode = 'exit'; R.exitT = 40; R.need = true; R.tk = null;
  }
  const goalPt = g => g.pl ? pt(g.pl) : [g.x, g.y, g.z];
  function go(R) {
    const a = api(), m = R.m, g = goalPt(R.goal), n = a.nearest(g[0], g[1], g[2], 1.9); R.need = false; R.gp = n;
    if (!n) { m.path = null; return; }
    const p = a.findPath(m.x, m.y, n[0], n[1]);
    if (p && p.length) m.path = p; else { m.path = null; if (!p && !a.findPath(n[0], n[1], m.x, m.y)) { m.x = n[0]; m.y = n[1]; m.z = n[2]; } }
  }
  function arrive(R) {
    const m = R.m, g = R.goal, n = R.gp;
    if (n && Math.hypot(m.x - n[0], m.y - n[1]) > 0.7) { R.need = true; return; }       // stopped on the way (a word with somebody): set off again
    if (g.pl) pose(R, g.pl); else if (g.out) { const tk = R.tk; drop(R); R.gone = tk; } else R.mode = 'at';
  }
  function syncAll(snap) { const a = api(); if (!a || !a.cur() || GameUI.isTown(a.cur().id)) return; init(); const h = hourNow(); evCheck(h); for (const R of ROS) sync(R, h, snap); natives(); }

  /* ---------- the rooms' own figures: only petitioners, prisoners and visitors remain ---------- */
  const VN = ['Goodman Harl', 'Widow Sarn', 'Jem Alder', 'Agnes Thorne', 'Ned Crumb', 'Old Wyn', 'Marn the drover', 'Tibb Sedge', 'Hew the miller\'s man', 'Goody Pell', 'Osric Tanner', 'Sib Marsh'];
  function visitor(m, id, h) {
    const o = m.o, kinds = o.kinds || [], role = m.p.role;
    if (id === 'W1' && kinds.indexOf('court') >= 0) return h >= 7.6 && h < 12.5 && !S().today.court ? (role === 'noble' ? 'courtier' : 'petitioner') : null;
    if (id === 'W-1' && o.fixed && role === 'villager') return 'prisoner';
    if (id === 'CH0' && kinds.indexOf('pray') >= 0 && role !== 'monk') return h >= 16.7 && h < 18.2 ? 'at vespers' : null;
    if ((id === 'court' || id === 'garden') && (o.name === 'Courtier' || o.name === 'Lady of the court')) return h >= 9 && h < 17 ? 'visiting courtier' : null;
    if (id === 'RC0' && role === 'noble') return h >= 13 && h < 20.5 ? 'guest of the court' : null;
    return null;
  }
  function natives() {
    const st = api().staff(), id = api().cur().id, h = hourNow(); let n = 0;
    for (const m of st) { if (m.rost || m.cit || m.esc) continue; const v = visitor(m, id, h), on = !!v; n++;
      if (!on && m.poi) { m.poi.busy = false; m.poi = null; m.path = null; m.p.sit = false; }
      if (on && m.vis !== v) { m.vis = v; m.job = v; if (m.p.role === 'villager' || m.o.name === 'Prisoner') { m.canon = id === 'W-1' ? (m.o.name === 'Poacher' ? 'Tam of nowhere much' : 'The man in the third cell') : VN[(n + id.length * 5) % VN.length]; m.p.name = m.canon; } }
      m.off = !on; }
  }

  /* ---------- errands for the king: the red box, the call to dinner, a server in the hall ---------- */
  let entry = null, dinDay = -1, serveT = 0, served = false, errClock = 0;
  const bubbles = [];
  function say(m, text, secs) { for (const b of bubbles) if (b.m === m) { b.el.textContent = text; b.t = secs; return; } const el = document.createElement('div'); el.style.cssText = 'position:fixed;z-index:3;transform:translate(-50%,-100%);max-width:200px;background:#fff8e6;color:#2a1c10;border:2px solid #1b1520;box-shadow:0 2px 0 #0b090e;padding:4px 7px;font-size:11px;line-height:1.3;pointer-events:none'; el.textContent = text; document.body.appendChild(el); bubbles.push({ m, el, t: secs }); }
  function clearBubbles() { for (const b of bubbles) b.el.remove(); bubbles.length = 0; }
  function send(R, kind, act) { if (R.err) return; if (!R.m) mk(R); R.err = { kind, act, delay: R.on ? 0 : 2.2, rp: 0, hold: 0 }; if (R.on) { unpose(R); R.mode = 'follow'; R.view = false; } R.m.p.box = kind === 'box'; R.tk = null; }
  function recall(R) { if (!R.err) return; R.err = null; R.m.p.box = false; R.m.speed = R.speed; R.tk = null; if (R.on) { R.mode = 'idle'; R.m.path = null; clock = 0; if (GameUI.isTown(api().cur().id)) townLeave(R); } }   // the next sync sends him back to his timetable
  function townLeave(R) { const m = R.m; let b = null, bd = 1e9; for (const q of api().cur().portals) { const d = Math.hypot(q.x - m.x, q.y - m.y) + (q.name === 'gate' ? -30 : 0); if (d < bd) { bd = d; b = q; } } if (!b) { drop(R); return; } R.goal = { x: b.x, y: b.y, z: b.z, out: true }; R.mode = 'exit'; R.exitT = 25; R.need = true; }

  /* ---------- companions: people who walk with the king because he asked (game_advisor.js decides who) ----------
   * attach(name, { kind: 'adv' | 'esc', act, slot, delay (seconds before he appears), from (portal name), at: [x, y, z] })
   * They keep a polite distance behind him, stay off the doors, wait outside the bath and the bedchamber, and
   * come through the door he came through a moment after him, in the castle and in the town. */
  const PRIVY = [{ name: 'bedchamber', a: 'N2', x0: 18.5, y0: 4.5, x1: 26.5, y1: 10.6, w: [[17.3, 9.3, 6.4], [22.4, 11.8, 6.4]] }, { name: 'bath', a: 'RC0', x0: 21.5, y0: 45.1, x1: 28.4, y1: 54.1, w: [[29.7, 51.8, 0]] }];
  const privy = (K, id) => { for (const z of PRIVY) if (z.a === id && K.x > z.x0 && K.x < z.x1 && K.y > z.y0 && K.y < z.y1) return z; return null; };
  const nearPortal = (x, y, z, pad) => { for (const q of api().cur().portals) if (Math.abs(q.z - z) < 1 && Math.hypot(q.x - x, q.y - y) < q.r + pad) return true; return false; };
  function attach(name, o) {
    const R = BY[name]; if (!R || AWAY[name]) return null; init(); if (!R.m) mk(R); if (R.err && R.err.kind !== o.kind) recall(R);
    if (!R.err) { R.err = { kind: o.kind, act: o.act || 'attending the king', keep: true, delay: R.on ? 0 : 0.8, rp: 0, slot: o.slot || 0, zone: null, lead: null }; if (R.on) { unpose(R); R.mode = 'follow'; R.view = false; R.need = false; } R.tk = null; }
    const e = R.err; e.slot = o.slot || 0; e.gap = o.kind === 'adv' ? 1.3 : 2.1 + (e.slot >> 1) * 0.9; e.side = o.kind === 'adv' ? 0.5 : (e.slot & 1 ? 0.6 : -0.6);
    if (!R.on) { if (o.delay !== undefined) e.delay = o.delay; e.from = o.from || null; e.at = o.at || null; }
    return R;
  }
  function slotFor(e, K) {
    const a = api(), fl = Math.hypot(K.p.fx || 0, K.p.fy || 0) || 1, ux = (K.p.fx || 0) / fl, uy = (K.p.fy || 0) / fl;
    for (const [b, sd] of [[-1, e.side], [-1, -e.side], [-0.3, e.side * 2.4], [-0.3, -e.side * 2.4], [0.9, e.side * 2.2], [0.9, -e.side * 2.2]]) {
      const n = a.nearest(K.x + ux * b * e.gap - uy * sd, K.y + uy * b * e.gap + ux * sd, K.z, 0.5);
      if (n && Math.abs(n[2] - K.z) < 0.6 && !nearPortal(n[0], n[1], n[2], 0.8) && Math.hypot(n[0] - K.x, n[1] - K.y) > 0.7) return n; }
    return a.nearest(K.x - ux * 0.9, K.y - uy * 0.9, K.z, 1.6);
  }
  function tail(R, e, dt) {
    const a = api(), K = a.K(), m = R.m, id = a.cur().id, d = Math.hypot(K.x - m.x, K.y - m.y), dz = Math.abs(K.z - m.z), still = !K.path && !K.hold && !K.p.moving;
    const face = () => { if (!m.path && d > 0.05) { m.p.fx = (K.x - m.x) / d; m.p.fy = (K.y - m.y) / d; } };
    m.fixed = false; const zone = privy(K, id); if (zone !== e.zone) { e.zone = zone; e.rp = 0; e.zt = 0; } if (zone) e.zt += dt;
    e.rp -= dt; if (e.rp > 0) return; e.rp = 0.4; let t = null;
    if (zone) { let w = null, bd = 1e9; for (const q of zone.w) { const dd = Math.hypot(q[0] - m.x, q[1] - m.y); if (dd < bd) { bd = dd; w = q; } } const n = a.nearest(w[0] + (e.kind === 'adv' ? 0 : 0.7 + (e.slot & 1) * 0.7), w[1] + (e.kind === 'adv' ? 0 : (e.slot >> 1) * 0.7 - 0.5), w[2], 1.2); m.speed = 2.3; if (n && Math.hypot(n[0] - m.x, n[1] - m.y) > 0.6) t = n; else face(); e.wait = !t; }
    else if (e.lead) {                                           // walking ahead to show the way: never far in front, and he stops short of the door
      const wp = e.lead(); if (!wp) { e.lead = null; return; }
      const dk = Math.hypot(wp[0] - K.x, wp[1] - K.y), dm = Math.hypot(wp[0] - m.x, wp[1] - m.y), ahead = dm < dk;
      if (ahead && (d > 3.4 || dz > 1.2)) { m.path = null; m.p.moving = false; face(); return; }
      m.speed = ahead ? 2.65 : 3.3; const n = a.nearest(wp[0], wp[1], wp[2], 1.8), p = n && a.findPath(m.x, m.y, n[0], n[1]);
      if (p) { if (wp[3]) while (p.length && Math.hypot(p[p.length - 1][0] - wp[0], p[p.length - 1][1] - wp[1]) < 1.25) p.pop(); else while (p.length && Math.hypot(p[p.length - 1][0] - wp[0], p[p.length - 1][1] - wp[1]) < 0.9) p.pop(); if (p.length) m.path = p; else { m.path = null; face(); } }
      else if (d > 9 || dz > 1.5) t = slotFor(e, K);
      if (!t) return; }
    else { m.speed = d > 4.5 ? 3.3 : d > 2.2 ? 2.75 : 2.3;
      const near = d < e.gap + (still ? 1.6 : 0.5) && dz < 1, crowd = d < 0.65 || nearPortal(m.x, m.y, m.z, 0.8);
      if (!near || (still && crowd && !m.path)) t = slotFor(e, K); else if (still) face(); }
    if (!t) return; const p = a.findPath(m.x, m.y, t[0], t[1]);
    if (p && p.length) m.path = p; else if (!p && (d > 7 || dz > 1.5 || zone)) { m.x = t[0]; m.y = t[1]; m.z = t[2]; m.path = null; }
  }
  function errands(dt, town) {
    const a = api(), K = a.K(), s = S(), h = hourNow(), id = a.cur().id;
    errClock -= dt; if (errClock <= 0 && !town) { errClock = 0.5;
      const box = BY['Wilf'], din = BY['Col'];
      if (!RAIL() && s.today.court && !s.today.box && h < 21) send(box, 'box', 'carrying the red box'); else if (box.err && box.err.kind === 'box') recall(box);
      if (!RAIL() && h >= 17 && h < 18.4 && dinDay !== s.day && !din.err) { dinDay = s.day; send(din, 'dinner', 'looking for the king'); }
      if (din.err && din.err.kind === 'dinner' && h >= 18.6) recall(din);
    }
    // a server comes to the king in the great hall at a meal hour
    const meal = h < 10.5 ? 'am' : h >= 11 && h < 15.5 ? 'noon' : h >= 17.5 && h < 21.5 ? 'eve' : null;
    if (!town && id === 'W0' && meal && !served && K.y < 30 && !K.path && !K.hold) { serveT += dt; if (serveT > 1.6) { let best = null, bd = 1e9; for (const n of ['Tobin', 'Marta', 'Jess', 'Col', 'Wilf', 'Old Perrin']) { const R = BY[n]; if (!R.on || R.err || R.m.p.lie || R.mode === 'exit') continue; const d = Math.hypot(R.m.x - K.x, R.m.y - K.y); if (d < bd) { bd = d; best = R; } } if (best) { served = true; send(best, 'serve', 'serving the king'); best.err.line = pick(SERVE[meal]); } else serveT = 0; } } else serveT = 0;
    for (const R of ROS) { const e = R.err; if (!e) continue; const m = R.m; if (town && e.kind === 'esc') continue;      // in the town the escort is the town's to draw
      if (!R.on) { e.delay -= dt; if (e.delay > 0) continue; add(R); R.mode = 'follow'; R.need = false; const st = R.st || state(R, h), fp = e.from && a.cur().portals.find(q => q.name === e.from);
        if (e.at) put(m, e.at[0], e.at[1], e.at[2], 2); else if (fp) put(m, fp.ex === undefined ? fp.x : fp.ex, fp.ey === undefined ? fp.y : fp.ey, fp.z, 2);
        else if (st.a === id && !st.leg && !e.keep) put(m, PL[st.k].x, PL[st.k].y, PL[st.k].z, 2); else { let b = null, bd = 1e9; for (const q of a.cur().portals) { const ex = q.ex === undefined ? q.x : q.ex, ey = q.ey === undefined ? q.y : q.ey, d = entry ? Math.hypot(ex - entry[0], ey - entry[1]) + Math.abs(q.z - entry[2]) * 3 : Math.hypot(ex - K.x, ey - K.y); if (d < bd) { bd = d; b = [ex, ey, q.z]; } } if (b) put(m, b[0], b[1], b[2], 2); else put(m, K.x, K.y, K.z, 2); } }
      e.at = e.from = null;
      if (e.keep) { tail(R, e, dt); continue; }
      { m.speed = e.kind === 'serve' ? 1.7 : 2.35; m.fixed = false;
      const d = Math.hypot(K.x - m.x, K.y - m.y), near = d < 1.9 && Math.abs(K.z - m.z) < 1;
      e.rp -= dt; e.life = (e.life || 0) + dt; if (e.kind === 'serve' && e.life > 25) { recall(R); continue; }
      if (!near && e.rp <= 0) { e.rp = 0.45; const n = a.nearest(K.x - (K.p.fx || 0) * 0.9, K.y - (K.p.fy || 0) * 0.9, K.z, 1.6); const p = n && a.findPath(m.x, m.y, n[0], n[1]); if (p && p.length) m.path = p; else if (n && (!p || d > 9)) { m.x = n[0]; m.y = n[1]; m.z = n[2]; m.path = null; } }
      if (near) { if (!m.path) { m.p.fx = (K.x - m.x) / (d || 1); m.p.fy = (K.y - m.y) / (d || 1); }
        if (!e.said) { e.said = true; e.hold = 5; m.path = null;
          if (e.kind === 'box') say(m, 'The red box, Your Grace. Three for your hand.', 4.5);
          else if (e.kind === 'dinner') say(m, h < 18 ? 'Dinner at six, Your Grace. Mistress Brask says please.' : 'They are sitting down to dinner, Your Grace.', 5);
          else say(m, e.line, 5); }
        if (e.kind !== 'box') { e.hold -= dt; if (e.hold <= 0) recall(R); } }
      }
    }
  }
  // sentries turn to face the king as he passes
  let salClock = 0;
  function salutes(dt) {
    salClock -= dt; if (salClock > 0) return; salClock = 0.25; const K = api().K();
    for (const R of ROS) { if (!R.on || R.err || !R.st || R.st.leg || R.mode !== 'at' || R.st.act.indexOf('on watch') !== 0) continue; const m = R.m, d = Math.hypot(K.x - m.x, K.y - m.y);
      if (d < 3.8 && Math.abs(K.z - m.z) < 2.5) { m.p.fx = (K.x - m.x) / (d || 1); m.p.fy = (K.y - m.y) / (d || 1); if (!R.sal) { R.sal = true; say(m, 'Your Grace.', 1.8); } }
      else if (R.sal && d > 5.5) { R.sal = false; const P = PL[R.st.k]; m.p.fx = P.fx; m.p.fy = P.fy; } }
  }

  /* ---------- drawing: people lying down, the red box, and the king at table or in bed ---------- */
  if (typeof Sim !== 'undefined' && Sim.drawPerson && !Sim.drawPerson.staff) {
    const dp = Sim.drawPerson, HW = E.HW, HH = E.HH, ZS = E.ZS;
    const lying = p => {
      const L = p.lie, x = p.x, y = p.y, z = p.z || 0, sx = E.sx(x, y), lt = E.lightAt(x, y, z), hx = L.hx, hy = L.hy, key = x + ',' + y + ',' + z + ',' + lt[0] + ',' + lt[1] + ',' + lt[2] + ',' + sx;
      if (L.key === key) { const q = L.px; for (let i = 0; i < q.length; i += 4) E.px(q[i], q[i + 1], q[i + 2], q[i + 3]); return; }   // a sleeper does not move: the pixels are worked out once
      const q = L.px = []; L.key = key;
      const l0 = Math.min(1.12, lt[0]), l1 = Math.min(1.05, lt[1]), l2 = Math.min(1, lt[2]), sh = (c, k) => { const r = Math.min(255, (c >> 16 & 255) * l0 * k), g = Math.min(255, (c >> 8 & 255) * l1 * k), b = Math.min(255, (c & 255) * l2 * k); return (r << 16) | (g << 8) | (b | 0); };
      const layer = (dz, fn) => { const sy = E.sy(x, y, z + dz), R = 30; for (let iy = Math.floor(sy - R * 0.6); iy <= sy + R * 0.6; iy++) for (let ix = Math.floor(sx - R); ix <= sx + R; ix++) { const u = (ix + 0.5 - sx) / HW, v = (iy + 0.5 - sy) / HH, dx = (v + u) / 2, dy = (v - u) / 2, c = fn(dx * hx + dy * hy, dy * hx - dx * hy); if (c >= 0) { const d = x + dx + y + dy + z + dz + 0.3; q.push(ix, iy, d, c); E.px(ix, iy, d, c); } } };
      const c = L.c || 0x8a8272, hair = p.role === 'monk' ? 0x6a4a30 : p.hair;
      if (L.roll) layer(0.02, (al, ac) => al > -0.7 && al < 0.64 && Math.abs(ac) < 0.3 ? sh((Math.floor(al * 16) + Math.floor(ac * 16)) & 1 ? 0x8a7444 : 0x7a663a, Math.abs(ac) > 0.26 || al < -0.66 || al > 0.6 ? 0.55 : 1) : -1);
      layer(0.07, (al, ac) => al > -0.6 && al < 0.24 && Math.abs(ac) < 0.23 ? sh(c, 0.62) : -1);
      layer(0.17, (al, ac) => { if (al < -0.56 || al > 0.3 || Math.abs(ac) > 0.2) return -1; if (al > 0.22) return sh(0xe8e0cc, 1); return sh(c, Math.abs(ac) > 0.17 || al < -0.53 ? 0.5 : Math.abs(ac) > 0.13 ? 0.82 : (Math.floor(al * 14) & 3) === 0 ? 0.92 : 1.05); });
      layer(0.2, (al, ac) => { const d = Math.hypot(al - 0.44, ac); if (d > 0.125) return -1; return al > 0.5 || (p.fem && Math.abs(ac) > 0.07) ? sh(hair, 1) : sh(p.skin, d > 0.09 ? 0.85 : 1); });
    };
    Sim.drawPerson = function (p, time) {
      if (p.lie) return lying(p);
      dp(p, time);
      if (p.ledger && p.scrX !== undefined && !p.sit) { const d = p.x + p.y + (p.z || 0) + 0.7, x0 = p.scrX - 8, y0 = p.scrY + (p.child ? 9 : 3); for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) E.px(x0 + i, y0 + j, d, i === 4 ? 0xe8dcb0 : j === 0 || i === 0 ? 0x8a5a34 : j === 6 ? 0x4a2c18 : j === 3 && i === 2 ? 0xf0d480 : 0x6a4026); E.px(x0 + 7, y0 + 8, d, 0xf0d480); E.px(x0 + 8, y0 + 9, d, 0xc9a04a); E.px(x0 + 7, y0 + 10, d, 0xf0d480); }
      if (p.box && p.scrX !== undefined) { const d = p.x + p.y + (p.z || 0) + 0.7, x0 = p.scrX + 3, y0 = p.scrY + (p.child ? 8 : 4); for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) E.px(x0 + i, y0 + j, d, j === 0 || i === 0 ? 0xd85a5a : j === 2 && i === 3 ? 0xf0d480 : j === 4 || i === 6 ? 0x7a1c22 : 0xb8323a); }
    };
    Sim.drawPerson.staff = true;
  }
  // the king sits at the high table while he is fed, and lies in his own bed to sleep
  let kingPose = null;
  function kingSeat() {
    const a = api(); if (!a || !a.cur()) return; const K = a.K(), id = a.cur().id, open = GameUI.isOpen();
    if (!kingPose) { if (!open) return; const ck = document.querySelector('#card.on .ckick'), ct = document.querySelector('#card.on .ctitle'), kick = ck ? ck.textContent : '', title = ct ? ct.textContent : '';
      if (id === 'W0' && (kick.indexOf('The great hall') === 0 || kick === 'The high table') && Math.hypot(K.x - 7, K.y - 21.8) < 3.5) { const P = PL['w0.hk']; kingPose = { id, x: K.x, y: K.y, z: K.z }; K.path = null; K.x = P.x; K.y = P.y; K.z = P.sit; K.p.sit = true; K.p.fx = 1; K.p.fy = 0; K.p.moving = false; }
      else if (id === 'N2' && (title === 'The king sleeps' || title === 'You sleep') && Math.hypot(K.x - 22.3, K.y - 7.3) < 4) { const P = PL['b.king']; kingPose = { id, x: K.x, y: K.y, z: K.z }; K.path = null; K.x = P.x; K.y = P.y; K.z = P.lie; K.p.sit = false; K.p.lie = { hx: 0, hy: -1, c: 0x8a1e2a }; K.p.moving = false; }
      return; }
    if (!open || id !== kingPose.id) { if (id === kingPose.id) { const n = a.nearest(kingPose.x, kingPose.y, kingPose.z, 2); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } } K.p.sit = false; K.p.lie = null; kingPose = null; }
  }

  /* =====================================================================================
   * Wiring
   * ===================================================================================== */
  let lastMin = -1, lastDay = -1, clock = 0, natClock = 0;
  Castle.on('enter', a => {
    const st = api().staff(); for (let i = st.length - 1; i >= 0; i--) if (st[i].rost) st.splice(i, 1);
    const wasOn = ROS.filter(R => R.on && R.err);
    for (const R of ROS) { R.on = false; R.mode = null; R.tk = null; R.gone = null; R.sal = false; if (R.m) { R.m.path = null; R.m.p.sit = false; R.m.p.lie = null; R.m.fixed = false; } if (R.err) { const e = R.err; if (e.keep) { e.delay = wasOn.indexOf(R) >= 0 || !(e.delay > 0) ? 0.7 + e.slot * 0.25 + (e.kind === 'esc' ? 0.3 : 0) : Math.max(e.delay, 0.7); if (wasOn.indexOf(R) >= 0) e.from = e.at = null; e.zone = null; e.rp = 0; } else { e.delay = 2.2; e.said = false; if (e.kind === 'serve') recall(R); } } }
    clearBubbles(); served = false; serveT = 0; kingPose = null; const K = api().K(); K.p.lie = null; entry = [K.x, K.y, K.z];
    if (GameUI.isTown(a.id)) { for (const R of ROS) if (R.err && !R.err.keep) recall(R); return; }
    lastMin = S().min; lastDay = S().day; clock = 0.4; syncAll(true);
  });
  Castle.on('update', dt => {
    const a = api(); if (!a || !a.cur()) return; init(); const town = GameUI.isTown(a.cur().id);
    const s = S(), jump = s.day !== lastDay || Math.abs(s.min - lastMin) > 3; lastMin = s.min; lastDay = s.day;
    if (town) { /* the town keeps its own people; only the king's companions are ours here */ } else if (jump) { for (const R of ROS) if (R.err && R.err.kind === 'serve') recall(R); syncAll(true); clock = 0.4; } else { clock -= dt; if (clock <= 0) { clock = 0.4; syncAll(false); } }
    let budget = 5;
    for (const R of ROS) { if (!R.on) continue; const m = R.m;
      if (m.wait > 0) { m.wait -= dt; continue; }
      if (R.err) continue;
      if (R.need) { if (budget > 0) { budget--; go(R); } continue; }
      if (R.mode === 'walk' && !m.path) arrive(R);
      else if (R.mode === 'exit') { R.exitT -= dt; if (!m.path || R.exitT <= 0) { if (m.path || !R.gp || Math.hypot(m.x - R.gp[0], m.y - R.gp[1]) < 0.9 || R.exitT <= 0) drop(R); else R.need = true; } } }
    errands(dt, town); if (!town) salutes(dt);
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= dt; if (b.t <= 0 || b.m.off || !b.m.rost || !b.m.rost.on) { b.el.remove(); bubbles.splice(i, 1); } }
  });
  Castle.on('draw', () => { kingSeat(); if (!bubbles.length) return; const a = api(); for (const b of bubbles) { const p = a.toScreen(b.m.x, b.m.y, b.m.z + 1.75); b.el.style.left = p[0] + 'px'; b.el.style.top = p[1] + 'px'; } });
  // what a tapped member of the household has to say for himself (game_ui.js shows it): { done } | { line, sub } | null
  function tap(m) {
    const R = m.rost; if (!R) return null;
    { const lu = laidTill(R.name); if (lu && m.p.lie) return { line: MEND[(R.i + S().day) % MEND.length], sub: R.job + ' · laid up until day ' + lu, asleep: true }; }
    if (m.p.lie) return { line: SLEEP[R.i % SLEEP.length], sub: R.job + ' · asleep', asleep: true };
    if (R.err && R.err.kind === 'box') { GameUI.redBox(); return { done: true }; }       // the page carries the red box: tapping him opens it
    if (R.err && R.err.kind === 'esc') return { line: pick(ESCORT[R.name] || ESCORT.any), sub: R.job + ' · at your back' };
    const own = LINES[R.name], has = typeof GameData !== 'undefined' && GameData.WHO[R.name];
    return own && (!has || Math.random() < 0.35) ? { line: pick(own) } : {};
  }
  const ESCORT = { 'Ser Bryn Oakes': ['Two paces back and to your left, Your Grace. Where I have always been.', 'I\'d sooner walk behind you here than explain to the queen why I didn\'t.'], 'Ser Isolde Marrin': ['I can do this and watch the doors. I am watching four.', 'If anything jumps out, Your Grace, I should like it noted that I asked for the left.'], 'Ser Wat Dunmore': ['I am being unobtrusive, Your Grace. Ser Bryn showed me how.', 'I\'ll stand wherever you say. I\'m told I improve a doorway.'], 'Ser Corwin Hale': ['I count exits, Your Grace. Habit. This room has three, and a window I don\'t like.', 'Walking escort. It is like the butts, but the target is nothing, all day.'], any: ['At your back, Your Grace.'] };

  /* ---------- orders: a planned supper, walk with me, go home, take the afternoon off ---------- */
  const FAMILY = ['Queen Elinor', 'Prince Tam', 'Princess Wren'];
  let tonightKind = null, tonightDay = -1;
  // the family at their own table in the morning (day 1's breakfast in the solar): the queen and the two elder children, until half past ten
  function breakfast(on) {
    init(); const day = S().day, sol = window.GameBeds && window.GameBeds.solar, seats = sol && (sol.chairs || sol.seats); let ch = false;
    FAMILY.forEach((n, i) => { const cur = OV[n] && OV[n].bfast;
      if (!on) { if (cur) { delete OV[n]; ch = true; } return; } if (OV[n] && OV[n].day === day && !OV[n].supper) return;      // (an evening override set early gives way to breakfast; Life sends the evening again afterwards)
      let k = 'fam.' + i; const q = Array.isArray(seats) && seats[i + 1]; if (q && Castle.areas[sol.area]) { const g = Array.isArray(q) ? { x: q[0], y: q[1], z: q[2] } : q; k = 'solb.' + i; if (g.sit !== undefined) seat(k, sol.area, g.x, g.y, g.z || 0, g.sit, g.fx || 0, g.fy === undefined ? -1 : g.fy, g.ax === undefined ? g.x : g.ax, g.ay === undefined ? g.y + 0.45 : g.ay); else at(k, sol.area, g.x, g.y, g.z || 0); }
      OV[n] = { day, t0: 5.6, t1: 10.4, k, act: 'at breakfast in the solar', bfast: true }; ch = true; });      // (laid before the king is up, so they are at table however quickly he comes)
    if (ch && api() && api().cur() && !GameUI.isTown(api().cur().id)) syncAll(false);
  }
  function tonight(kind) {
    init(); const day = S().day; for (const n of FAMILY) if (OV[n] && OV[n].supper) delete OV[n]; tonightKind = kind; tonightDay = day;
    if (kind === 'family' && FAMILY.some(n => OV[n] && OV[n].bfast && OV[n].day === day && hourNow() < OV[n].t1)) return kind;      // they are still at breakfast: the evening is laid later
    if (kind === 'family') { const sol = window.GameBeds && window.GameBeds.solar, seats = sol && (sol.chairs || sol.seats || sol);
      FAMILY.forEach((n, i) => { let k = 'fam.' + i; const q = Array.isArray(seats) && seats[i]; if (q && Castle.areas[sol.area || q.area]) { const g = Array.isArray(q) ? { x: q[0], y: q[1], z: q[2] } : q; k = 'sol.' + i; if (g.sit !== undefined) seat(k, sol.area || q.area, g.x, g.y, g.z || 0, g.sit, g.fx || 0, g.fy === undefined ? -1 : g.fy, g.ax === undefined ? g.x : g.ax, g.ay === undefined ? g.y + 0.45 : g.ay); else at(k, sol.area || q.area, g.x, g.y, g.z || 0); }
        for (const rk in RC) if (rk.indexOf('sol.') >= 0) delete RC[rk]; OV[n] = { day, t0: RAIL() ? 18.2 /* the clock stands at 19:00 for the whole supper phase: at 18.9 they stood for ever on the stairs, six minutes into the walk */ : 17.5, t1: RAIL() ? 20.6 : 19.5, k, act: 'at the family supper', supper: true }; }); }
    if (kind === 'great' && !EV) { /* the whole household already dines in the hall; a great dinner keeps them at table an hour longer */ for (const R of ROS) if (R.din && !OV[R.name]) OV[R.name] = { day, t0: 17.6, t1: 20.6, k: R.din, act: 'at the great dinner', supper: true }; }
    if (kind !== 'great') for (const n in OV) if (OV[n].supper && FAMILY.indexOf(n) < 0) delete OV[n];
    if (api() && api().cur() && !GameUI.isTown(api().cur().id)) syncAll(false); return kind;
  }
  function ask(name, verb) {
    init(); const R = BY[name]; if (!R || AWAY[name]) return false;
    if (verb === 'walk' || verb === 'follow') { const n = ROS.filter(q => q.err && q.err.kind === 'esc').length; return !!attach(name, { kind: R.err && R.err.kind === 'adv' ? 'adv' : 'esc', slot: n, act: 'walking with the king' }); }
    if (verb === 'home' || verb === 'dismiss') { if (R.err && R.err.keep) recall(R); return true; }
    if (verb === 'rest' || verb === 'off') { if (R.err && R.err.keep) recall(R); const h = hourNow(); OV[name] = { day: S().day, t0: h, t1: Math.max(h + 1, 17.4), k: R.bed, act: 'taking the afternoon off, by royal command' }; if (api() && api().cur() && !GameUI.isTown(api().cur().id)) syncAll(false); return true; }
    return false;
  }
  if (Game.on) Game.on('day', () => { lastDay = -1; });

  return {
    block: () => BLOCKS[block(Game.hour())], VIP, boost: {}, refresh: () => { if (!api() || !api().cur()) return; init(); evBuild(); syncAll(false); },
    get roster() { init(); return ROS; }, places: PL,
    where: (name, h) => { init(); const R = BY[name]; if (!R) return null; if (AWAY[name]) return { a: 'away', k: null, act: 'away', moving: false }; if (h === undefined) { h = hourNow(); evCheck(h); } const st = state(R, h); return R.err && h === hourNow() ? { a: api().cur().id, k: null, act: R.err.act, follow: true, moving: true } : { a: st.a, k: st.k, act: st.act, moving: !!st.leg }; },
    sprite: name => BY[name] && BY[name].on ? BY[name].m : null, event: () => EV, route,
    over: (name, o) => { if (o) OV[name] = Object.assign({ day: S().day }, o); else delete OV[name]; },
    breakfast, tap, attach, detach: name => { const R = BY[name]; if (R && R.err && R.err.keep) recall(R); }, errand: name => (BY[name] && BY[name].err) || null, tonight, ask, privy,
    away: (name, on) => { if (!!AWAY[name] === !!on) return; if (on) AWAY[name] = true; else delete AWAY[name]; lastDay = -1; }, prop: (name, k, v) => { const R = BY[name]; if (!R) return; R.look[k] = v; if (R.m) R.m.p[k] = v; },
    adj: () => { if (!ADJ) graph(); return ADJ; }, say: (name, text, secs) => { const R = BY[name]; if (R && R.on) say(R.m, text, secs || 4); return !!(R && R.on); },
  };
})();
