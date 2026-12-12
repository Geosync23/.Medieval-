'use strict';
/*
 * The four story battles (hd/war.html#1..#4).  combat.js runs the king, his twelve weapons and the bodies;
 * this file scripts everything else through the WAR hooks there:
 *   War.attach(api)   once, before the bake           War.spawn()        build both armies (deployment)
 *   War.think(dt)     every step: regiments, morale, the battle's script, the ending
 *   War.ai(f, dt)     per soldier, before the stock troop AI (true = handled)
 *   War.clamp(f)      keep a body on the field         War.onDeath(f, by) War.dmgMul(o, f, spec)
 *   War.hud()         the count line                   War.sprites(DL, t) standards, engines, stones, smoke
 * The page: opening card -> deployment (three lines, tap two slots to swap; weapon; which knights ride with
 * the king) -> the horns -> two or three beats -> outcome card with numbers -> Game.battleDone(n, outcome, detail).
 * Test hooks: War.quick({ weapon, knights, allies }), War.state(), War.order('advance' | 'hold').
 */
const War = {};
(function () {
  const $ = id => document.getElementById(id), rnd = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = 6.28318;
  const Q = (location.search || '') + '&', FREE = !window.Game || /[?&]free[&=]/.test(Q);       // free: every weapon, ally toggles, no report
  const N = clamp(parseInt((location.hash || '').slice(1), 10) || (window.Game && !FREE && Game.battleNo ? Game.battleNo() : 1), 1, 4);
  const BF = WarFields.make(N), HARROW = WarFields.HARROW, DROSSEN = WarFields.DROSSEN;
  War.n = N; War.field = BF; War.free = FREE;
  const CB = (!FREE && Game.combat) ? Game.combat() : { dmg: 1, hp: 1, knights: 1, morale: 1 };
  const snd = k => { try { if (window.Snd && Snd.sfx) Snd.sfx(k); } catch (e) { } };

  /* ---------- liveries ---------- */
  const wool = c => { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; if (Math.abs(r - g) < 16 && b - g < 26 && b >= g - 4 && g > 0x56 && g < 0xb0) return ((r * 0.98) << 16) | ((g * 0.86) << 8) | ((b * 0.64) | 0); if (c === 0xe8c84a) return 0x8a6a48; if (c === 0xc9a030) return 0x6a4c34; };
  const iron = c => { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; if (Math.abs(r - g) < 16 && b >= g - 4 && b - g < 26 && g > 0x56 && g < 0xe0) return ((r * 0.6) << 16) | ((g * 0.6) << 8) | ((b * 0.66) | 0); };
  const boards = (x, y, sp, C) => { for (let r = 1; r < 10; r++) sp(x + 4, y - r, 0x4a3626); sp(x + 4, y - 4, 0xc8ced8); sp(x + 3, y - 4, 0x9aa0ac); sp(x + 5, y - 4, 0x6a707c); };
  const bars = (x, y, sp, C) => { for (const r of [2, 5]) for (let i = 1; i < 8; i++) sp(x + i, y - r, i < 7 ? 0xc8302c : 0x8e2026); };
  const chev = (x, y, sp, C) => { for (let i = 0; i < 4; i++) { sp(x + 1 + i, y - 2 - i, 0xe8c84a); sp(x + 7 - i, y - 2 - i, 0xc9a030); } };
  Troops.livery('skarn', { main: 0xb9aa88, light: 0xd2c6a4, dark: 0x8c7e62, hood: 0x6e5e48, cap: 0x7c6a52, base: 0, xbow: false, axe: true, wild: true, bill: true, dev: boards, map: wool });
  Troops.livery('salt', { main: 0x2f9a8a, light: 0x52c2ac, dark: 0x1f6c66, hood: 0x1f5a5a, cap: 0xe8e0c0, base: 1, xbow: true });
  Troops.livery('vale', { main: 0xa98c3c, light: 0xc6aa54, dark: 0x7a6228, hood: 0x5a4a2a, cap: 0x8a7a4a, base: 0, xbow: false, bill: true, dev: boards });
  Troops.livery('dross', { main: 0x2c2832, light: 0x4c4654, dark: 0x18161c, hood: 0x8e2026, cap: 0xc8302c, base: 1, xbow: true, dev: bars, map: { 0xe8c84a: 0xc8302c, 0xc9a030: 0x8e2026 } });
  Troops.livery('iron', { main: 0x1e1c24, light: 0x3c3844, dark: 0x101014, hood: 0x8e2026, cap: 0xc8302c, base: 1, xbow: true, dev: bars, map: iron });
  Troops.livery('lord', { main: 0x8e2026, light: 0xc8302c, dark: 0x5a1218, base: 1, xbow: true, dev: chev });
  Troops.livery('aur', { main: 0x2a56c6, light: 0x4a7ce4, dark: 0x1e3a90, hood: 0x24387c, cap: 0xd8cfb0, base: 1, xbow: false });
  Troops.livery('hk', { main: 0xf0e8d2, light: 0xffffff, dark: 0xb8ae96, hood: 0xc8302c, cap: 0xc8302c, base: 0, xbow: false, dev: chev });
  const COLS = { harrow: HARROW, skarn: { main: 0xb9aa88, trim: 0x5a4a3a, alt: 0x8c7e62, finial: 0x8a6a48 }, salt: { main: 0x2f9a8a, trim: 0xf4efe0, alt: 0xe8c84a }, vale: { main: 0xa98c3c, trim: 0x5a4a2a, alt: 0x7a6228 }, dross: DROSSEN, iron: { main: 0x16141a, trim: 0xe8c84a, alt: 0xc8302c }, aur: { main: 0x2a56c6, trim: 0xe8c84a, alt: 0xf4efe0 }, white: { main: 0xe8e4d8, trim: 0xb8b4a8, alt: 0xb8b4a8, finial: 0x9a9488 } };

  /* ---------- soldier types ----------
   * base: the stock kind combat.js builds (its AI keys on 'bow'); spec replaces the stock numbers.
   * mor: starting morale; k: how hard each loss hits it; adv: the regiment's marching speed. */
  const A = (wind, reach, arc, dmg, pd, rec, cd) => ({ wind, reach, arc, dmg, pd, rec, cd });
  const TY = {
    hsword: { base: 'sword', cols: 'harrow', dev: 0, mor: 100, k: 1.25, spec: { hp: 60, speed: 2.0, poise: 45, r: 0.3, atk: A(0.45, 1.15, 1.4, 12, 16, 0.5, 1.4) } },
    hspear: { base: 'spear', cols: 'harrow', dev: 1, mor: 100, k: 1.25, spec: { hp: 55, speed: 1.85, poise: 50, r: 0.3, atk: A(0.55, 1.7, 0.9, 13, 20, 0.6, 1.7) } },
    hbow: { base: 'bow', cols: 'harrow', dev: 2, mor: 85, k: 1.5, spec: { hp: 36, speed: 2.0, poise: 28, r: 0.3, atk: A(0.45, 1.0, 1.4, 6, 8, 0.5, 1.5) } },
    caxe: { base: 'sword', liv: 'skarn', cols: 'skarn', dev: 4, mor: 64, k: 1.3, adv: 2.0, loose: 1, spec: { hp: 44, speed: 2.45, poise: 40, r: 0.3, atk: A(0.42, 1.12, 1.5, 13, 16, 0.5, 1.35) } },
    cspear: { base: 'spear', liv: 'skarn', cols: 'skarn', dev: 4, mor: 60, k: 1.3, adv: 1.9, loose: 1, spec: { hp: 40, speed: 2.3, poise: 40, r: 0.3, atk: A(0.5, 1.6, 0.9, 11, 16, 0.6, 1.6) } },
    cbow: { base: 'bow', liv: 'skarn', cols: 'skarn', dev: 4, mor: 50, k: 1.4, adv: 1.8, loose: 1, spec: { hp: 30, speed: 2.3, poise: 22, r: 0.3, atk: A(0.45, 1.0, 1.4, 6, 8, 0.5, 1.5) } },
    spike: { casc: 0.7, base: 'spear', liv: 'salt', cols: 'salt', dev: 6, mor: 96, k: 1.3, spec: { hp: 58, speed: 1.85, poise: 52, r: 0.3, atk: A(0.55, 1.75, 0.9, 13, 20, 0.6, 1.7) } },
    ssword: { casc: 0.7, base: 'sword', liv: 'salt', cols: 'salt', dev: 6, mor: 96, k: 1.3, spec: { hp: 60, speed: 2.0, poise: 46, r: 0.3, atk: A(0.45, 1.15, 1.4, 12, 16, 0.5, 1.4) } },
    sxbow: { casc: 0.7, base: 'bow', liv: 'salt', cols: 'salt', dev: 6, mor: 88, k: 1.5, salvo: 5.4, pav: 1, spec: { hp: 48, speed: 1.9, poise: 30, r: 0.3, atk: A(0.45, 1.0, 1.4, 7, 8, 0.5, 1.5) } },
    eng: { base: 'sword', liv: 'dross', cols: 'dross', dev: 3, mor: 80, k: 1.6, spec: { hp: 50, speed: 1.9, poise: 36, r: 0.3, atk: A(0.5, 1.1, 1.4, 9, 12, 0.5, 1.5) } },
    vspear: { base: 'spear', liv: 'vale', cols: 'vale', dev: 0, mor: 54, k: 1.45, spec: { hp: 44, speed: 1.8, poise: 34, r: 0.3, atk: A(0.6, 1.65, 0.9, 10, 16, 0.6, 1.8) } },
    vbow: { base: 'bow', liv: 'vale', cols: 'vale', dev: 0, mor: 50, k: 1.5, spec: { hp: 30, speed: 1.9, poise: 22, r: 0.3, atk: A(0.45, 1.0, 1.4, 5, 8, 0.5, 1.5) } },
    dsword: { casc: 0.4, base: 'sword', liv: 'dross', cols: 'dross', dev: 3, mor: 112, k: 1.15, spec: { hp: 64, speed: 1.95, poise: 50, r: 0.3, atk: A(0.45, 1.15, 1.4, 13, 17, 0.5, 1.4) } },
    dspear: { casc: 0.4, base: 'spear', liv: 'dross', cols: 'dross', dev: 3, mor: 112, k: 1.15, spec: { hp: 58, speed: 1.85, poise: 54, r: 0.3, atk: A(0.55, 1.75, 0.9, 13, 20, 0.6, 1.7) } },
    dxbow: { casc: 0.4, base: 'bow', liv: 'dross', cols: 'dross', dev: 3, mor: 96, k: 1.4, salvo: 5.8, spec: { hp: 40, speed: 1.9, poise: 30, r: 0.3, atk: A(0.45, 1.0, 1.4, 7, 8, 0.5, 1.5) } },
    guard: { casc: 0, base: 'sword', liv: 'iron', cols: 'iron', dev: 5, mor: 400, k: 0.6, spec: { hp: 115, speed: 1.8, poise: 90, r: 0.32, atk: A(0.5, 1.25, 1.5, 17, 24, 0.5, 1.5) } },
    aknight: { base: 'sword', liv: 'aur', cols: 'aur', dev: 1, mor: 140, k: 0.9, adv: 1.9, spec: { hp: 92, speed: 2.3, poise: 70, r: 0.3, atk: A(0.4, 1.2, 1.5, 16, 22, 0.5, 1.3) } },
  };
  const LORD = { hp: 520, speed: 1.9, poise: 150, r: 0.36, atk: { wind: 0.62, reach: 1.5, arc: 1.8, dmg: 21, pd: 30, rec: 0.6, cd: 1.7 } };
  const KN = [
    { id: 'bryn', name: 'Ser Bryn', full: 'Ser Bryn Oakes', sk: 'sword', hp: 190, blk: 0.42, atk: A(0.34, 1.35, 1.5, 15, 20, 0.5, 1.15) },
    { id: 'isolde', name: 'Ser Isolde', full: 'Ser Isolde Marrin', sk: 'sword', hp: 140, blk: 0.3, speed: 2.9, atk: A(0.24, 1.35, 1.6, 17, 18, 0.35, 0.85) },
    { id: 'wat', name: 'Ser Wat', full: 'Ser Wat Dunmore', sk: 'spear', hp: 300, blk: 0.62, speed: 2.2, poise: 160, atk: A(0.5, 1.6, 1.3, 18, 34, 0.55, 1.5) },
    { id: 'corwin', name: 'Ser Corwin', full: 'Ser Corwin Hale', sk: 'bow', hp: 130, blk: 0.25, atk: A(0.4, 1.1, 1.4, 9, 10, 0.5, 1.3) },
  ];
  const WNAMES = ['moment', 'hammer', 'horde', 'drum', 'flail', 'hook', 'bow', 'whirl', 'pots', 'lode', 'leap', 'bat'];

  /* ---------- the four battles ---------- */
  const SW = n => ['sword', n], SP = n => ['spear', n], BW = n => ['bow', n];
  const BATTLES = {
    1: { day: 7, title: 'The Clans at the Wall', place: 'Harrow Keep, the east wall', foe: 'The clans', def: true, limit: 480, stance: 'hold', sc: 2,
      own: { a0: 3.4, gap: 4.8, slotW: 6.4, files: 6, regs: [[SP(27), 2, 0], [SW(27), 2, 1], [SP(27), 2, 2], [BW(21), 1, 0], [SW(27), 1, 1], [BW(21), 1, 2]] },
      foes: [['caxe', 32, 9, -6.5, 8, { name: 'Brannoc\'s Axes' }], ['caxe', 32, 10, 0, 8, { name: 'The Greywall Kin' }], ['cspear', 30, 9, 6.5, 8, { name: 'Sons of the Pass' }], ['cbow', 22, 15.5, 8.2, 8, { name: 'Hill Bows', wait: 6 }], ['cspear', 34, 13.6, -2.5, 9, { name: 'The Men of the High Fold', wait: 26 }],
        ['cspear', 44, 16.2, 4, 8, { name: 'The Sheep Lords', at: 85, say: ['More of them on the hill road', 'Ser Bryn: "The Sheep Lords, late and unwilling. Hold the line where it stands."'] }],
        ['caxe', 48, 16.2, -3.4, 8, { name: 'The Wolf Hearth', goal: 'gate', at: 165, say: ['A warband makes for the gate', 'Ser Wat: "They are going round us. The gate, sire. Someone must stand in it."'] }],
        ['caxe', 52, 16.4, 1, 9, { name: 'The Thane\'s Hearth-band', mor: 16, at: 245, say: ['The Thane\'s own band comes down', 'Ser Bryn: "That is the last of them. Break these and the hill goes home."'] }]],
      open: ['Day 7. Dawn under the east wall.', 'The Skarn clans have come down from the Greywall with Drossen silver in their purses and no love for the errand. They mean to rush the wall before Underwall is awake.', 'Hold the line before the gate. They do not want to be here: break their nerve and they will go home.'],
      quip: ['Ser Bryn', 'They would rather be stealing our sheep. Let us remind them why they do not.'],
      won: ['The clans break', 'They go back up the hill road, and no one is sent after them. Underwall opens its shutters. The horns sound from the gatehouse; on the wall the town is cheering the Host, and the Host is cheering its king.'],
      held: ['The wall holds', 'The clans draw off as the light goes, unbeaten. The banners still fly from the gatehouse, and the Host stands where it stood at dawn.'],
      lost: ['The gate is forced', 'The Host falls back into the keep and bars the inner ward. The east street of Underwall burns until morning. The clans take what they can carry and go. The king walks the street at first light.'] },
    2: { day: 14, title: 'The Hired Siege', place: 'Harrow Keep, the east wall', foe: 'The companies', def: true, limit: 560, stance: 'hold', sc: 2,
      own: { a0: 3.4, gap: 5.2, slotW: 7.4, files: 8, regs: [[SP(44), 2, 0], [SW(44), 2, 1], [SP(44), 2, 2], [BW(37), 1, 0], [SW(44), 1, 1], [BW(37), 1, 2]] },
      foes: [['sxbow', 34, 1.4, -6.4, 9, { name: 'The Tide Company', stance: 'hold' }], ['sxbow', 34, 1.4, 6.4, 9, { name: 'Ilse\'s Marksmen', stance: 'hold' }], ['spike', 40, 8.5, -7.2, 8, { name: 'The Salt Pikes', wait: 56 }], ['ssword', 40, 8.5, 0, 8, { name: 'The Free Blades', wait: 50 }], ['spike', 40, 8.5, 7.2, 8, { name: 'The Harbour Watch', wait: 62 }], ['ssword', 30, 16.6, 0, 8, { name: 'The Paymaster\'s Guard', at: 190, say: ['The Paymaster commits his guard', 'Ser Corwin: "Fresh blades on the road. They mean to finish it before dark."'] }], ['spike', 26, 16.6, -4, 8, { name: 'The Night Company', at: 300, say: ['One more company, out of the dusk', 'Ser Bryn: "That is everything they were paid to bring. Hold, and it is done."'] }], ['eng', 16, 15.6, 0.4, 16, { name: 'Drossen Engineers', stance: 'hold', trig: 5 }]],
      open: ['Day 14. The east wall, again.', 'Saltmere\'s free companies have been bought, and Drossen\'s engineers have come with them. Three engines stand beyond the meadow and they are patient.', 'Hold the wall line. Sally and burn the engines, or the gate will not last the day.'],
      quip: ['Ser Corwin', 'Crossbows behind boards. I have never trusted a man who brings his own wall.'],
      won: ['The siege is broken', 'The companies withdraw in good order and send a herald to ask for their dead. The engines burn through the night, and Underwall watches from its roofs. The red and gold still flies over the east gate.'],
      held: ['The wall stands', 'Night ends it. The gate is splintered and standing, and so is the Host. The companies make their camp outside the meadow and wait for morning.'],
      lost: ['The gate is down', 'The Host holds the inner ward. The companies hold the east wall and half of Underwall. Harrow Keep has not fallen, and the king is still in it.'] },
    3: { day: 21, title: 'Fenwick', place: 'The common before Fenwick', foe: 'Varrow\'s line', def: false, limit: 840, stance: 'advance', sc: 2.55,
      own: { a0: 3.2, gap: 6.2, slotW: 7.4, files: 7, regs: [[SW(42), 2, 0], [SP(42), 2, 1], [SW(42), 2, 2], [SP(42), 1, 0], [SW(42), 1, 1], [SP(42), 1, 2], [BW(33), 0, 0], [BW(33), 0, 1], [BW(33), 0, 2]] },
      foes: [['vspear', 40, 6.6, -7.4, 8, { name: 'Vale Levy of the North Bank', stance: 'hold', trig: 6.5 }], ['vspear', 40, 6.6, 0, 8, { name: 'Vale Levy of Mere', stance: 'hold', trig: 6.5 }], ['vspear', 40, 6.6, 7.4, 8, { name: 'Vale Levy of Three Fords', stance: 'hold', trig: 6.5 }], ['vbow', 28, 10.9, 3.6, 14, { name: 'Vale Bowmen', stance: 'hold' }],
        ['dsword', 54, 16.4, -6.6, 9, { name: 'The Second Column', stance: 'hold', trig: 5.5 }], ['dspear', 54, 16.4, 0.6, 9, { name: 'The Fourth Column', stance: 'hold', trig: 5.5 }], ['dsword', 54, 16.4, 7.4, 9, { name: 'The Seventh Column', stance: 'hold', trig: 5.5 }],
        ['dxbow', 30, 19.6, -3.6, 12, { name: 'Drossen Crossbows', stance: 'hold' }], ['dxbow', 30, 19.6, 5, 12, { name: 'Drossen Crossbows', stance: 'hold' }], ['guard', 20, 22.6, 0.2, 8, { name: 'The Marshal\'s Guard', stance: 'hold', trig: 6, lord: 'varrow' }],
        ['dsword', 50, 24.6, 1, 10, { name: 'The Town Column', at: 340, say: ['A fresh column from the town', 'Ser Isolde: "He kept a reserve in the streets. Of course he did."'] }], ['dspear', 46, 24.6, -3, 10, { name: 'The Bridge Column', at: 500, say: ['Drossen spears from the bridge', 'Ser Wat: "More of them. Close up, and keep going forward."'] }]],
      open: ['Day 21. The common before Fenwick.', 'Marshal Varrow holds the town with Drossen\'s regulars. He has put the Vale March levies in front of his stakes, where they will be killed first. Three years ago they were Harrowmark\'s neighbours.', 'Cross the common and take the gaps in the palisade. Varrow is behind it, and can be reached.'],
      quip: ['Ser Isolde', 'Their flag is on the Tally House. I should like to be the one who takes it down.'],
      won: ['Fenwick is free', 'The bells of Fenwick ring for the first time in three weeks. Drossen\'s flag comes down from the Tally House and the red and gold goes up. The townsfolk come out into the street to see their king.'],
      held: ['The common is taken; the town is not', 'The Host sleeps on the ash of the common, within sight of the stakes. Fenwick\'s bells do not ring yet.'],
      lost: ['The assault fails', 'The Host goes back across the common, carrying its wounded. Behind the stakes, Drossen\'s drums beat the hour. Fenwick will have to wait.'] },
    4: { day: 28, title: 'The Black Field', place: 'Before Vane\'s Gate', foe: 'Drossen', def: false, limit: 900, stance: 'advance', sc: 2.4,
      own: { a0: 3.0, gap: 6.2, slotW: 9.4, files: 10, regs: [[SW(60), 2, 0], [SP(60), 2, 1], [SW(60), 2, 2], [SP(60), 1, 0], [SW(60), 1, 1], [SP(60), 1, 2], [BW(48), 0, 0], [BW(48), 0, 1], [BW(48), 0, 2]] },
      foes: [['dspear', 60, 8, -9.4, 10, { name: 'The First Column' }], ['dsword', 60, 8, 0, 10, { name: 'The Second Column' }], ['dspear', 60, 8, 9.4, 10, { name: 'The Third Column' }],
        ['dsword', 60, 14.6, -9.4, 10, { name: 'The Fourth Column', wait: 22 }], ['dspear', 60, 14.6, 0, 10, { name: 'The Fifth Column', wait: 28 }], ['dsword', 60, 14.6, 9.4, 10, { name: 'The Sixth Column', wait: 22 }],
        ['dxbow', 48, 21.2, -9.4, 12, { name: 'The Seventh Column' }], ['dsword', 56, 21.4, 0, 10, { name: 'The Eighth Column', wait: 60 }], ['dxbow', 48, 21.2, 9.4, 12, { name: 'The Ninth Column' }],
        ['dsword', 60, 15, -12.2, 10, { name: 'The Tenth Column', at: 150, edge: 1, say: ['The gates of Drossen open', 'Ser Bryn: "A fresh column, in step. He has men to spend, sire."'] }], ['dspear', 60, 15, -12.2, 10, { name: 'The Eleventh Column', at: 270, edge: 1, say: ['Another column from the gate', 'Ser Isolde: "And another. Break the centre before the next one forms."'] }]],
      open: ['Day 28. The Black Field, before the gates of Drossen.', 'Osric Vane\'s whole army stands on it in ruled lines, and has not moved since dawn. Harrowmark has come farther than anyone believed it could. The Host knows it, and is looking at its king.', 'Break the line. When Osric comes out, meet him.'],
      quip: ['Ser Bryn', 'Twenty years I have followed you into worse ideas than this. Not many.'],
      won: ['The Black Field is won', 'Osric Vane gives up his sword on the road before his own gate. "Then it falls to you," he says. "I did try to be in time." He seems relieved. Behind the king, the Host of Harrowmark is cheering loud enough to be heard on the walls.'],
      held: ['Night on the Black Field', 'Neither line has broken. The fires of two armies burn a bowshot apart, and heralds ride between them. Harrowmark is still on the field.'],
      lost: ['The Host is broken', 'What is left of it goes home by the Greywall road, in order, with its banners. Osric does not pursue.'] },
  };
  const BT = BATTLES[N]; War.def = BT; const SCALE = +((/[?&]scale=([\d.]+)/.exec(Q) || [])[1] || 1);   // ?scale=2 doubles every regiment (a test switch)
  const ARMY = clamp(+CB.army || +(CB.host && CB.host.strength) || 1, 0.85, 1.15); War.hostNote = (CB.host && CB.host.note) || '';           // the realm's muster (Game.combat().army) swells or thins every Host regiment
  const HPX = { 1: 1.5, 2: 1.7, 3: 2.0, 4: 2.2 }[N];      // soldiers are hardier on the bigger fields (see PACE)
  const OWN_NAMES = { sword: ['The King\'s Own', 'Hollin Blades', 'The Red Company', 'The Gate Wardens'], spear: ['Greywall Spears', 'The Harrow Hedge', 'The Barley Pikes', 'The Weir Men'], bow: ['The Long Yews', 'Corwin\'s Marks', 'The Fletchers'] };

  /* ---------- state ---------- */
  let api = null, ph = 'intro', T0 = 0, tb = 0, outcome = null, endT = 0, kingOut = false, order = BT.stance, ended = false;
  let scene = null, sceneT = 0, objT = '', RS = null, speech = -1, kingK = 0, keen = 1;
  let slots = [], KR = null, HR = null, knights = [], lords = {}, engines = [], wrecks = [], stones = [], pulses = [], pavs = [], beats = {}, gateHP = 100, gateMax = 100;
  let choice = { weapon: 'whirl', ride: { bryn: true, isolde: true, wat: false, corwin: false }, allies: { skarn: true, saltmere: true, aurenne: true } };
  const tally = { own0: 0, foe0: 0, dead: [0, 0], fled: [0, 0], sent: [0, 0] };
  let chk = 0, hordeT = 0, lastCombo = 0, drumMode = false, fast = 0, varrow = 'escaped', enginesLeft = 0, pendingFoes = 0, waveQ = [], frameN = 0;
  const flag = k => FREE ? !!choice.allies[k.replace('ally_', '')] : (BT.allies || ['skarn', 'saltmere', 'aurenne']).indexOf(k.replace('ally_', '')) >= 0;   // one story: the allies who come are written, not earned
  const music = k => { try { if (window.Snd && Snd.music) Snd.music(k); } catch (e) { } };
  const say = (a, b, ms, sfxk) => { api.say(a, b || '', ms || 3200); if (sfxk) { api.sfx('wave'); snd(sfxk); } };
  const fa = () => BF.ax, side = t => t ? -1 : 1;

  /* ---------- building regiments ---------- */
  function mkUnit(R, base, spec, i) {
    const u = api.mk(base, 0, 0, R.team, i); if (HPX !== 1 && !spec.hx) { spec = Object.assign({}, spec, { poise: spec.poise * HPX, hx: 1 }); } u.spec = spec; u.hp = u.max = Math.round(spec.hp * HPX); u.poise = spec.poise; u.r = spec.r; if (R.liv) u.liv = R.liv; if (R.sk) u.sk = R.sk;
    u.reg = R; u.free = false; u.noT = 0; u.melee = false; u.think = rnd() * 0.4; u.cd = 0.5 + rnd() * 2; u.imp = 0; return u;
  }
  function seat(R, snapTo) {                               // formation offsets; snapTo puts the men on their marks at once
    const sp = R.loose ? 0.8 : 0.66, files = R.files; let i = 0;
    for (const u of R.units) { if (u.cap || u.lord) { u.ox = u.lord ? -1.2 : 0.95; u.oy = 0; } else { u.ox = -((i / files) | 0) * sp + (R.loose ? (rnd() - 0.5) * 0.5 : 0); u.oy = (i % files - (files - 1) / 2) * sp + (R.loose ? (rnd() - 0.5) * 0.5 : 0); i++; }
      if (snapTo) { u.x = R.ax + R.fw[0] * u.ox + R.sd[0] * u.oy; u.y = R.ay + R.fw[1] * u.ox + R.sd[1] * u.oy; u.face = Math.atan2(R.fw[1], R.fw[0]); u.kx = u.ky = 0; } }
  }
  function mkReg(team, ty, n, a, c, files, o) {
    o = o || {}; { const k = SCALE * (BT.sc || 1) * (team === 0 && !o.ally ? ARMY : 1); if (k !== 1) { n = Math.round(n * k); files = Math.round(files * Math.sqrt(k)); } } const t = TY[ty], s = side(team), p = BF.P(a, c), fw = [BF.ax[0] * s, BF.ax[1] * s];
    const R = { team, kind: t.base, ty, units: [], ax: p[0], ay: p[1], fw, sd: [-fw[1], fw[0]], tgt: null, t: rnd() * 0.5, n, cx: p[0], cy: p[1], inRange: false, freeFrac: 0,
      name: o.name || ty, liv: o.liv || t.liv, cols: COLS[o.cols || t.cols], dev: o.dev === undefined ? t.dev : o.dev, files, loose: !!t.loose, n0: n, mor: (t.mor + (o.mor || 0)) * (team ? 1 : CB.morale), k: t.k, adv: t.adv || 1.45,
      stance: o.stance || (team ? 'advance' : order), trig: o.trig || 7.5, home: [p[0], p[1]], wait: o.wait || 0, goal: o.goal || null, salvo: t.salvo || 0, salvoT: 2 + rnd() * 3, pav: !!t.pav, planted: false,
      routed: false, gone: false, dead: 0, dead0: 0, fled: 0, shock: 0, insp: 0, charging: false, chargeId: 0, aura: false, ally: !!o.ally };
    R.morMax = R.mor;
    for (let i = 0; i < n; i++) { const u = mkUnit(R, t.base, t.spec, i); R.units.push(u); api.F().push(u); }
    seat(R, true); api.REG().push(R); tally.sent[team] += n; return R;
  }
  function addLord(R, id, name, hp) {
    const u = mkUnit(R, 'sword', Object.assign({}, LORD, { hp }), 0); u.liv = 'lord'; u.lord = id; u.name = name; u.seed = 2; R.units.push(u); api.F().push(u); R.n0++; R.n++; lords[id] = u; R.lordU = u; seat(R, true); tally.sent[1]++; return u;
  }
  function slotPos(line, j) { const o = BT.own; return [-BF.len + o.a0 + line * o.gap, (j - 1) * o.slotW]; }
  function placeSlot(s) { if (!s.R) return; const q = slotPos(s.line, s.j), p = BF.P(q[0], q[1]); s.R.ax = p[0]; s.R.ay = p[1]; s.R.home = [p[0], p[1]]; s.R.cx = p[0]; s.R.cy = p[1]; seat(s.R, true); }
  function companyReg(name) {                              // a loose band that keeps station on the king
    const K = api.K(), R = { team: 0, kind: 'sword', ty: 'co', units: [], ax: K.x, ay: K.y, fw: [BF.ax[0], BF.ax[1]], sd: [-BF.ax[1], BF.ax[0]], tgt: null, t: 9, n: 0, cx: K.x, cy: K.y, inRange: false, freeFrac: 0, name, company: true, n0: 0, mor: 999, morMax: 999, k: 0, routed: false, dead: 0, dead0: 0, fled: 0, shock: 0, insp: 0, stance: 'hold', home: [K.x, K.y], cols: HARROW, dev: 0 };
    api.REG().push(R); return R;
  }
  function moveTo(u, R) { const o = u.reg; if (o === R) return; if (o) { const i = o.units.indexOf(u); if (i >= 0) o.units.splice(i, 1); } u.reg = R; R.units.push(u); u.free = false; u.tgt = null; }
  function ringSeats(R, r0) { R.units.forEach((u, i) => { const ring = (i / 8) | 0, a = Math.PI + (i % 8 - 3.5) * 0.42 + ring * 0.2, r = r0 + ring * 0.8; u.ox = Math.cos(a) * r; u.oy = Math.sin(a) * r; }); }

  /* ---------- War.spawn: both armies at their marks, deployment state ---------- */
  War.spawn = function () {
    const K = api.K(), KD = api.KINDS; ph = ended ? ph : (ph === 'intro' ? 'intro' : 'deploy');
    Troops.prep(['skarn', 'salt', 'vale', 'dross', 'iron', 'lord', 'aur', 'hk'].filter(l => l === 'hk' || (N === 1 && l === 'skarn') || (N === 2 && (l === 'salt' || l === 'dross')) || (N === 3 && (l === 'vale' || l === 'dross' || l === 'iron' || l === 'lord')) || N === 4));
    K.hp = K.max = Math.round(260 * CB.hp); K.x = BF.king[0]; K.y = BF.king[1]; K.face = Math.atan2(BF.ax[1], BF.ax[0]);
    slots = []; knights = []; lords = {}; engines = []; wrecks = []; stones = []; pulses = []; pavs = []; beats = {}; waveQ = []; outcome = null; kingOut = false; ended = false; tb = 0; gateHP = gateMax = 100; varrow = 'escaped';
    tally.dead = [0, 0]; tally.fled = [0, 0]; tally.sent = [0, 0];
    // Harrowmark on its three lines
    const cnt = { sword: 0, spear: 0, bow: 0 };
    for (let line = 0; line < 3; line++) for (let j = 0; j < 3; j++) slots.push({ line, j, R: null });
    for (const r of BT.own.regs) { const kind = r[0][0], s = slots[r[1] * 3 + r[2]], q = slotPos(s.line, s.j); s.R = mkReg(0, 'h' + kind, r[0][1], q[0], q[1], BT.own.files + (kind === 'bow' ? 1 : 0), { name: OWN_NAMES[kind][cnt[kind]++ % OWN_NAMES[kind].length] }); }
    // the enemy
    for (const f of BT.foes) { if (f[5].at) { waveQ.push(f); continue; } const R = mkReg(1, f[0], f[1], f[2], f[3], f[4], f[5]); if (f[5].lord === 'varrow') addLord(R, 'varrow', 'Marshal Varrow', 700); }
    // engines (battle 2): bodies the king and the Host can attack, immovable
    if (BF.spots.engines) for (const e of BF.spots.engines) { const u = api.mk('sword', e[0], e[1], 1, 0); u.spec = { hp: 420, speed: 0, poise: 1e9, r: 0.95, atk: A(9, 0, 0, 0, 0, 9, 99) }; u.hp = u.max = 420; u.poise = 1e9; u.r = 0.95; u.eng = true; u.hx = e[0]; u.hy = e[1]; u.custom = drawEngine; u.cdS = 4 + engines.length * 2.3; u.arm = 0; u.name = 'engine'; engines.push(u); api.F().push(u); }
    enginesLeft = engines.length;
    // the household knights
    KR = companyReg('The King\'s Company'); HR = companyReg('The King\'s Following');
    KN.forEach((d, i) => { const u = api.mk('knight', K.x, K.y, 0, i); u.spec = Object.assign({}, KD.knight, { hp: Math.round(d.hp * CB.knights * HPX), speed: d.speed || 2.6, poise: d.poise || 90, blk: d.blk, atk: Object.assign({}, d.atk, { dmg: d.atk.dmg * CB.knights }) }); u.hp = u.max = u.spec.hp; u.poise = u.spec.poise; u.liv = 'hk'; u.sk = d.sk; u.kn = d.id; u.p.name = d.name; u.seed = i * 5 + 2; u.free = false; u.noT = 0; u.melee = true; u.think = 0; u.imp = 0; u.reg = null; knights.push(u); api.F().push(u); });
    assignKnights(); api.allies();
    try { if (!FREE && typeof Wardrobe !== 'undefined' && Game.S.outfit && K.p) Wardrobe.dress(K.p); } catch (e) { console.error(e); }   // the king takes the field in what he put on this morning
    tally.own0 = tally.sent[0]; tally.foe0 = tally.sent[1];
    if (window.__warCard) window.__warCard();
  };
  /* ---------- the royal standard, its bearer, and Ambrose Thistlewood ----------
   * None of the three is a fighter (they are not in the fighter list), so nothing on the field can hurt them: the
   * bearer falls and Ambrose takes the staff only when the story says so (battle 4, when the Iron Guard comes out). */
  const AMBL = { 1: ['Ambrose Thistlewood is at the gate', 'He is sending arrows and water out to the line. The standard flies beside the king'],
    2: ['Ambrose has the water barrels', 'Prince Tam keeps the tally beside him. Every bucket on the wall has a hand on it'],
    3: ['The wagons are up', 'Ambrose waits with the train, and blankets for four hundred. Reach the Tally House'],
    4: ['Ambrose is with the baggage, counting', '"Somebody ought to see how it comes out." The royal standard goes forward beside the king'] };
  function hostFw() { const s = side(0); return [BF.ax[0] * s, BF.ax[1] * s]; }
  function stdInit() { const K = api.K(), f = hostFw(), b = BF.P(-BF.len + 1.4, BF.wid * 0.5); RS = { x: K.x - f[0] * 1.5, y: K.y - f[1] * 1.5, holder: 'bearer', bd: false, bx: 0, by: 0, t: 0, amb: { x: b[0], y: b[1], st: 'baggage' } }; RS.bx = RS.x; RS.by = RS.y; }
  function stepTo(o, tx, ty, v, dt) { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d < 0.05) return d; const m = Math.min(d, v * dt); o.x += dx / d * m; o.y += dy / d * m; return d - m; }
  function stdThink(dt) {
    if (!RS) return; const K = api.K(), f = hostFw(), A = RS.amb; RS.t += dt;
    const tx = K.x - f[0] * 1.6 - f[1] * 0.7, ty = K.y - f[1] * 1.6 + f[0] * 0.7;
    if (RS.holder === 'bearer') { const d = Math.hypot(tx - RS.x, ty - RS.y); if (d > 0.5) stepTo(RS, tx, ty, d > 5 ? 4.6 : 3, dt); RS.bx = RS.x; RS.by = RS.y; }
    else if (A.st === 'hold') { const d = Math.hypot(tx - RS.x, ty - RS.y); if (d > 1.2) stepTo(RS, tx, ty, 2.2, dt); A.x = RS.x; A.y = RS.y; }
    if (N === 4 && beats.osricT && A.st === 'baggage' && tb > beats.osricT + 7) { A.st = 'run'; say('The Iron Guard goes for the standard', 'Ser Wat: "The banner! They are on the banner!"', 3400, 'alarm'); }
    if (A.st === 'run' && stepTo(A, RS.x, RS.y, 5.2, dt) < 0.6) {
      A.st = 'hold'; RS.holder = 'ambrose'; RS.bd = true; RS.bx = RS.x - 0.5; RS.by = RS.y + 0.4;
      scene = { x: RS.x, y: RS.y }; sceneT = tb + 4.5;   // the view goes to him for a few seconds; the king is still the player's
      say('The standard does not fall', 'The bearer is down. Ambrose Thistlewood has the staff in both hands. Stand by him, and bring down Osric', 6000, 'horn');
      for (const R of api.REG()) if (R.team === 0 && !R.company) { if (R.routed && R.n >= 3) rally(R); R.mor = Math.min(R.morMax, R.mor + 30); R.fb = 0; } pulse(RS.x, RS.y, 60, 0); }
    if (frameN % 30 === 0) for (const R of api.REG()) if (R.team === 0 && !R.company && !R.routed && R.n && Math.hypot(R.cx - RS.x, R.cy - RS.y) < 7.5) R.mor = Math.min(R.morMax, R.mor + (RS.holder === 'ambrose' ? 1.4 : 0.7));
  }
  function applySpeech() {                                  // what the king said to the Host at dawn
    const REG = api.REG(), K = api.K();
    if (speech === 0) for (const R of REG) { if (R.team === 0 && !R.company) { R.morMax += 8; R.mor = Math.min(R.morMax, R.mor + 12); } }
    else if (speech === 1) for (const R of REG) { if (R.team === 0 && !R.company) R.mor = Math.min(R.morMax, R.mor + 6); if (R.team === 1 && !R.company) R.mor -= 6; }
    else if (speech === 2) { for (const u of knights) { u.max = Math.round(u.max * 1.2); u.hp = u.max; } K.max = Math.round(K.max * 1.08); K.hp = K.max; }
  }
  /* ---------- the line: before the horns the king walks where he likes along his own host, speaks if he will, and gives the word ---------- */
  const CHEER = ['THE KING!', 'HARROWMARK!', 'GOD KEEP YOU, SIRE', 'WE ARE WITH YOU', 'FOR THE KING!', 'HE IS ON HIS FEET!', 'LOOK, LADS!'];
  let cheered = null, spoken = false;
  War.toLine = function () { if (ph !== 'deploy' && ph !== 'intro') return; ph = 'line'; cheered = new Set(); spoken = false; music('muster'); say('The host is drawn up', 'Walk down the line. Speak to them if you will. They go when you say', 5200); };
  function lineTick() {
    const K = api.K(); let i = 0;
    for (const R of api.REG()) { if (R.team !== 0 || R.company || !R.n) continue; i++; if (cheered.has(R) || Math.hypot(R.cx - K.x, R.cy - K.y) > 5.5) continue; cheered.add(R);
      const u = (R.units || []).find(q => q.alive) || K; api.pop(u, CHEER[(i + cheered.size) % CHEER.length], 'good'); R.mor = Math.min(R.morMax, R.mor + 3); snd('cheer'); }
  }
  War.speak = function (i) { speech = i; spoken = true; const RG = api.REG().filter(R => R.team === 0 && !R.company && R.n); RG.forEach((R, j) => setTimeout(() => { if (ph !== 'line' && ph !== 'fight') return; const u = (R.units || []).find(q => q.alive); if (u) api.pop(u, CHEER[j % CHEER.length], 'good'); }, 500 + j * 260)); snd('cheer'); };
  War.spoken = () => spoken; War.walked = () => cheered ? cheered.size : 0;
  War.speech = i => { speech = i; }; War.std = () => RS;
  function fig(x, y, d, rows, k) { k = k || 1; for (const r of rows) api.rectS(Math.round(x + r[0] * k), Math.round(y + r[1] * k), Math.ceil(r[2] * k), Math.ceil(r[3] * k), d, r[4]); }
  function drawAmb(A, time) {
    const X = Math.round(E.sx(A.x, A.y)), Y = Math.round(E.sy(A.x, A.y, 0)), d = A.x + A.y + 0.6, b = A.st === 'run' ? (Math.floor(time * 9) & 1) : 0, k = A.st === 'baggage' ? 1.15 : 1.5;
    if (A.st === 'down') fig(X, Y, d, [[-7, -13, 14, 13, 0x1b1520], [-6, -12, 12, 11, 0x6a4a32], [-6, -5, 12, 2, 0x4a3424], [-4, -21, 8, 9, 0x1b1520], [-3, -20, 6, 7, 0xe0b08a], [-3, -20, 6, 2, 0xb8b0a8], [3, -9, 4, 5, 0x7a2a22], [-8, -3, 5, 2, 0xe8c84a]], k);
    else fig(X, Y - b, d, [[-5, -19, 10, 19, 0x1b1520], [-4, -18, 8, 17, 0x6a4a32], [-4, -10, 8, 2, 0x4a3424], [-4, -27, 8, 9, 0x1b1520], [-3, -26, 6, 7, 0xe0b08a], [-3, -26, 6, 2, 0xb8b0a8], [3, -15, 4, 5, 0x7a2a22], [-5, -9, 2, 3, 0xe8c84a], [-4, 0 + b, 3, 2, 0x2a1c10], [1, 0 - b, 3, 2, 0x2a1c10]], k);
  }
  function drawBearer(x, y, down, time) {
    const X = Math.round(E.sx(x, y)), Y = Math.round(E.sy(x, y, 0)), d = x + y + 0.55;
    if (down) fig(X, Y, d, [[-10, -7, 20, 7, 0x1b1520], [-9, -6, 12, 5, 0xb8323a], [-9, -4, 12, 1, 0xe8c84a], [3, -6, 6, 5, 0x9aa0a8]], 1.5);
    else fig(X, Y, d, [[-5, -19, 10, 19, 0x1b1520], [-4, -18, 8, 17, 0xb8323a], [-4, -12, 8, 2, 0xe8c84a], [-4, -27, 8, 9, 0x1b1520], [-3, -26, 6, 7, 0x9aa0a8], [-2, -22, 4, 2, 0xe0b08a], [-4, 0, 3, 2, 0x2a1c10], [1, 0, 3, 2, 0x2a1c10]], 1.15);
  }
  // where the view rests: on the Host while it is being drawn up, on the king once the horns have sounded
  War.scene = function (x, y) { scene = x === null || x === undefined ? null : { x, y }; };
  War.cam = function (K) { if (scene && sceneT && ph === 'fight' && !ended && tb > sceneT) { scene = null; sceneT = 0; } if (scene) return scene; if (ph === 'fight' || ph === 'line' || ended || !slots.length) return K; const q = slotPos(1, 1), p = BF.P(q[0] + 1.5, q[1]); return { x: p[0], y: p[1] }; };
  function assignKnights() {                               // riders stand with the king; the rest captain the foremost regiments
    const front = slots.filter(s => s.R).sort((a, b) => b.line - a.line || Math.abs(a.j - 1) - Math.abs(b.j - 1)); let ci = 0;
    for (const s of slots) if (s.R) { s.R.cap = null; }
    for (const u of knights) { if (!u.alive) continue; u.cap = false;
      if (choice.ride[u.kn] || !front.length) moveTo(u, KR); else { const R = front[ci++ % front.length].R; moveTo(u, R); u.cap = true; R.cap = u; } }
    ringSeats(KR, 1.25); KR.units.forEach(u => { const K = api.K(); u.x = K.x + KR.fw[0] * u.ox + KR.sd[0] * u.oy; u.y = K.y + KR.fw[1] * u.ox + KR.sd[1] * u.oy; u.face = K.face; });
    for (const s of slots) if (s.R) seat(s.R, true);
  }
  War.slots = () => slots; War.choice = choice;
  War.swap = function (i, j) { const a = slots[i], b = slots[j], t = a.R; a.R = b.R; b.R = t; placeSlot(a); placeSlot(b); assignKnights(); };
  War.setRide = function (id, on) { choice.ride[id] = on; assignKnights(); };
  War.weapons = function () { const all = WNAMES.filter(k => api.MODES[k]); if (FREE) return all; const L = Game.S.learned || [], out = all.filter(k => L.indexOf(api.MODES[k].name) >= 0); return out.length ? out : ['whirl']; };

  /* ---------- the horns ---------- */
  War.begin = function () {
    if (ph === 'fight' || ended) return; ph = 'fight'; tb = 0; T0 = api.time(); music('battle');
    api.setMode(api.MODES[choice.weapon] ? choice.weapon : 'whirl'); api.fight(); drumMode = choice.weapon === 'drum'; lastCombo = 0;
    for (const R of api.REG()) if (R.team === 0 && !R.company) R.stance = order;
        setTimeout(() => { const h = $('help'); if (h) h.classList.add('min'); }, 6500);
    document.body.classList.add('fighting'); try { if (!FREE && Game.S.flags && Game.S.flags.keen_edge) { keen = 1.1; delete Game.S.flags.keen_edge; if (Game.save) Game.save(); setTimeout(() => api.pop(api.K(), 'A KEEN EDGE', 'good'), 900); } } catch (e) { console.error(e); }   // the town smith's whetstone: one battle
    say(BT.title, BT.def ? 'The serjeant: "Stand fast. Let them come to us."' : 'Ser Bryn: "Forward, at the walk. Keep your dressing."', 3000, 'horn'); syncOrder(); applySpeech();
  };
  War.order = function (o) { order = o || (order === 'hold' ? 'advance' : 'hold'); for (const R of api.REG()) if (R.team === 0 && !R.company && !R.ally) R.stance = order; syncOrder(); if (ph === 'fight') { api.pop(api.K(), order === 'hold' ? 'HOLD THE LINE' : 'ADVANCE!', 'good'); snd('horn'); } };
  function syncOrder() { const b = $('order'); if (b) { b.textContent = order === 'hold' ? 'Sound the advance' : 'Hold the line'; b.className = order === 'hold' ? 'on' : ''; } }

  /* ---------- morale ---------- */
  function shockAll(team, v, why) { for (const R of api.REG()) if (R.team === team && !R.routed && !R.company && R.n) R.mor -= v; }
  function rout(R) {
    if (R.routed || R.company) return; R.routed = true; R.charging = false; R.fb = 0; if (R.tgt) R.tgt.onMe = Math.max(0, (R.tgt.onMe || 0) - 1); R.tgt = null;
    for (const u of R.units) if (u.alive) { u.tgt = null; u.free = false; u.orb = rnd(); if (u.kn) { u.cap = false; moveTo(u, KR); ringSeats(KR, 1.25); } }
    if (R.cap) R.cap = null;
    for (const Q of api.REG()) if (Q.team === R.team && !Q.routed && Q.n && !Q.company && Math.hypot(Q.cx - R.cx, Q.cy - R.cy) < 13) Q.mor -= (R.team ? 6 : 5) * (TY[Q.ty].casc === undefined ? 1 : TY[Q.ty].casc);
    const K = api.K(), near = Math.hypot(R.cx - K.x, R.cy - K.y) < 16;
    if (near && R.units.length) { const u = R.units.find(q => q.alive); if (u) api.pop(u, R.team ? R.name + ' break!' : R.name + ' are running!', R.team ? 'good' : 'hurt'); }
    snd(R.team ? 'cheer' : 'groan');
  }
  function rally(R) { R.routed = false; R.mor = Math.max(R.mor, 38); R.ax = R.cx; R.ay = R.cy; const s = side(R.team); R.fw = [BF.ax[0] * s, BF.ax[1] * s]; R.sd = [-R.fw[1], R.fw[0]]; const u = R.units.find(q => q.alive); if (u) api.pop(u, R.name + ' rally!', 'good'); snd('cheer'); }

  /* ---------- War.think ---------- */
  War.think = function (dt) {
    if (!api) return; const K = api.K(), REG = api.REG(); frameN++;
    { const cvs = $('view'), zf = cvs ? cvs.height / E.H : 0; if (zf > api.zoom()) api.zoom(zf); }   // a tall phone: the field always fills the screen (no dark strip)
    KR.ax = HR.ax = K.x; KR.ay = HR.ay = K.y; if (K.alive) { const fx = Math.cos(K.face), fy = Math.sin(K.face); KR.fw = HR.fw = [fx, fy]; KR.sd = HR.sd = [-fy, fx]; }
    if (ph !== 'fight' || ended) { if (ended) { endT -= dt; } return; }
    tb += dt; kb = Math.min(5, kb + 3.4 * dt); stdThink(dt);
    // the Host fights for a king it can see fighting: if he has not struck a blow for a while and the enemy is on the field, its heart goes
    if (frameN % 30 === 0 && !kingOut && tb > 40 && tb - lastBlow > 22 && strength(1) > 0) { for (const R of REG) if (R.team === 0 && !R.company && !R.routed && R.n) R.mor -= 1.1; if (!beats.seeK || tb - beats.seeK > 45) { beats.seeK = tb; say('The Host looks for its king', 'Ser Bryn: "They need to see you strike, sire. Go to them."', 3600, 'alarm'); } }
    if (kingOut && api.mode().id !== 'watch') api.setMode('watch');
    // the king's presence, and the drum
    if (drumMode && K.alive) { const m = api.mode().meter ? Math.round(api.mode().meter() * 8) : 0; if (m > lastCombo) pulse(K.x, K.y, 5 + m * 0.7, 3 + m); lastCombo = m; }
    for (const p of pulses) p.t += dt; if (pulses.length && pulses[0].t > 0.9) pulses.shift();
    for (const R of REG) {
      if (R.company || R.gone) continue;
      if (!R.n) { R.gone = true; continue; }
      const dk = Math.hypot(R.cx - K.x, R.cy - K.y); R.aura = R.team === 0 && K.alive && dk < 8.5;
      // losses bite; the king's eye halves them
      const d = R.dead - R.dead0; if (d || R.shock) { R.mor -= (d * 100 * R.k / R.n0 + R.shock * 1.6) * (R.aura ? 0.5 : 1) * (R.cap && R.cap.alive ? 0.8 : 1); R.dead0 = R.dead; R.shock = 0; }
      if (R.insp > 0) R.insp -= dt;
      if (R.routed) {
        if (R.aura) R.mor += 9 * dt;
        if (R.team === 0 && R.mor > 30 && R.n >= R.n0 * 0.25) rally(R);
        continue;
      }
      R.mor = Math.min(R.morMax, R.mor + (R.aura ? 3.2 : R.fb > 0 ? 4.5 : R.freeFrac < 0.15 ? 1.2 : 0.25) * dt);
      // a shaken regiment gives ground and re-forms behind its line instead of dissolving
      if (R.fb > 0) { R.fb -= dt; if (R.fb <= 0) { R.fbT = tb + 22; R.stance = R.fbS; if (R.fbS === 'hold' && R.fbH) R.home = R.fbH; } }
      else if (R.mor < R.morMax * 0.3 && R.mor > 0 && tb > (R.fbT || 0) && R.n > 8 && !R.lordU && R.freeFrac > 0.2) {
        R.fb = 9; R.fbS = R.stance; R.fbH = R.home; R.stance = 'hold'; const s = side(R.team), q = BF.AC(R.cx, R.cy), a = clamp(q[0] - s * 5.5, -BF.len + 2, BF.len - 2), p = BF.P(a, q[1]); R.ax = p[0]; R.ay = p[1]; R.home = [p[0], p[1]]; R.fw = [BF.ax[0] * s, BF.ax[1] * s]; R.sd = [-R.fw[1], R.fw[0]]; R.charging = false;
        if (dk < 16) { const u = R.units.find(q2 => q2.alive); if (u) api.pop(u, R.name + ' give ground', R.team ? 'good' : 'hurt'); } }
      if ((R.mor <= 0 || (R.n < 4 && R.n0 > 12)) && !(R.lordU && R.lordU.alive)) { rout(R); continue; }   // a lord's guard does not run while he stands
      regThink(R, dt, REG);
    }
    for (const e of engines) engineThink(e, dt);
    stoneThink(dt);
    script(dt);
    hordeT -= dt; if (hordeT <= 0) { hordeT = 0.5; hordeThink(); }
    chk -= dt; if (chk <= 0) { chk = 0.5; check(REG); }
  };
  function regThink(R, dt, REG) {
    if (R.wait > 0) { R.wait -= dt; if (R.stance !== 'hold') { R.hold0 = R.stance; R.stance = 'hold'; R.waiting = true; } }
    else if (R.waiting) { R.waiting = false; R.stance = R.hold0 || 'advance'; }
    R.t -= dt;
    if (R.t <= 0 || !R.tgt || !R.tgt.n || R.tgt.gone) {
      R.t = 0.6; let b = null, bd = 1e9;
      for (const Q of REG) if (Q.team !== R.team && Q.n && !Q.gone) { const d = Math.hypot(Q.cx - R.cx, Q.cy - R.cy) + Math.abs((Q.cx - R.cx) * BF.sd[0] + (Q.cy - R.cy) * BF.sd[1]) * 0.9 + (Q !== R.tgt ? (Q.onMe || 0) * 5 : Math.max(0, (Q.onMe || 1) - 1) * 5) + (Q.kind === 'bow' && R.kind !== 'bow' ? 4 : 0) + (Q.routed ? 9 : 0) + (Q.company ? 5 : 0); if (d < bd) { bd = d; b = Q; } }
      if (R.tgt && R.tgt !== b) R.tgt.onMe = Math.max(0, (R.tgt.onMe || 0) - 1); if (b && R.tgt !== b) b.onMe = (b.onMe || 0) + 1; R.tgt = b; R.tgtD = bd;
    }
    if (R.salvo) { R.salvoT -= dt; if (R.salvoT <= 0) { R.salvoT = R.salvo; if (R.inRange) for (const u of R.units) if (u.alive && u.cd < 6) u.cd = rnd() * 0.3; } else if (R.salvoT > 0.6) for (let i = (frameN & 7); i < R.units.length; i += 8) { const u = R.units[i]; if (u.cd < 0.5 && u.state === 'idle' && !u.free) u.cd = 0.5; } }
    const T = R.tgt; if (!T) { R.inRange = false; R.charging = false; return; }
    let gx = T.cx, gy = T.cy, hasGoal = false;
    if (R.goal && R.freeFrac < 0.3) { const g = BF.spots[R.goal]; if (g && Math.hypot(T.cx - R.cx, T.cy - R.cy) > 5.5) { gx = g[0]; gy = g[1]; hasGoal = true; } }
    const dx = gx - R.ax, dy = gy - R.ay, d = Math.hypot(dx, dy) || 1, dT = Math.hypot(T.cx - R.ax, T.cy - R.ay), stopD = hasGoal ? 1.0 : R.kind === 'bow' ? 13 : 1.2;
    R.inRange = dT < 15.5;
    let go = R.stance !== 'hold' || (dT < R.trig && !T.routed && Math.hypot(R.ax - R.home[0], R.ay - R.home[1]) < 7.5);
    if (R.stance === 'hold' && R.kind === 'bow') go = false;
    if (R.pav && R.inRange && !R.planted && dT < 14) plant(R);
    if (R.freeFrac > 0.5 && !(R.stance === 'hold' && Math.hypot(R.cx - R.home[0], R.cy - R.home[1]) > 6.5)) { R.ax += (R.cx - R.ax) * dt; R.ay += (R.cy - R.ay) * dt; R.charging = false; }
    else if (go && d > stopD) {
      const melee = R.kind !== 'bow', ch = melee && !hasGoal && dT < 7.5; if (ch && !R.charging && !(R.chT > tb)) { R.chargeId++; R.chT = tb + 14; } R.charging = ch;
      const sp = R.adv * (ch ? 1.32 : 1); R.ax += dx / d * sp * dt; R.ay += dy / d * sp * dt;
      const a = Math.atan2(dy, dx), ca = Math.atan2(R.fw[1], R.fw[0]); let df = a - ca; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU; const na = ca + clamp(df, -0.5 * dt, 0.5 * dt); R.fw = [Math.cos(na), Math.sin(na)]; R.sd = [-R.fw[1], R.fw[0]];
    } else {
      R.charging = false;
      if (R.stance === 'hold' && !go) { const hx = R.home[0] - R.ax, hy = R.home[1] - R.ay, hd = Math.hypot(hx, hy); if (hd > 0.3) { R.ax += hx / hd * 1.2 * dt; R.ay += hy / hd * 1.2 * dt; } }
    }
  }
  function plant(R) { R.planted = true; const f = R.fw; for (const u of R.units) if (u.alive && u.ox > -0.5) pavs.push({ x: R.ax + f[0] * 0.5 + R.sd[0] * u.oy, y: R.ay + f[1] * 0.5 + R.sd[1] * u.oy, R }); }
  function pulse(x, y, r, v) {
    pulses.push({ x, y, r, t: 0 });
    for (const R of api.REG()) if (R.team === 0 && !R.company && R.n && Math.hypot(R.cx - x, R.cy - y) < r + 3) { R.mor = Math.min(R.morMax, R.mor + v); R.insp = 2.6; }
  }
  function hordeThink() {                                  // Horde: the nearest men of the Host fall in behind the king
    const K = api.K(), on = api.mode().id === 'horde' && K.alive;
    if (!on) { if (HR.units.length) { for (const u of HR.units.slice()) if (u.home) { moveTo(u, u.home); u.home = null; } HR.units.length = 0; } return; }
    const cap = Math.min(44, 12 + api.kills()); HR.units = HR.units.filter(u => u.alive);
    if (HR.units.length < cap) {
      let best = null, bd = 36;
      for (const R of api.REG()) { if (R.team !== 0 || R.company || !R.n || Math.hypot(R.cx - K.x, R.cy - K.y) > 12) continue;
        for (const u of R.units) if (u.alive && !u.kn && !u.lord) { const d = (u.x - K.x) * (u.x - K.x) + (u.y - K.y) * (u.y - K.y); if (d < bd) { bd = d; best = u; } } }
      if (best) { const R = best.reg; best.home = R; if (R.routed) R.mor += 2; moveTo(best, HR); best.melee = true; ringSeats(HR, 1.5); if (HR.units.length % 6 === 1) api.pop(best, 'with the king!', 'good'); }
    }
    pulse(K.x, K.y, 4.5, 0.8); pulses.pop();
  }

  /* ---------- engines and their stones (battle 2) ---------- */
  function engineThink(e, dt) {
    if (!e.alive) return; e.arm = Math.max(0, e.arm - dt * 0.5); e.cdS -= dt; if (e.cdS > 0) return; e.cdS = 7.5 + rnd() * 2.5;
    // target: the gate, or a standing regiment of the Host
    let tx, ty; const own = api.REG().filter(R => R.team === 0 && !R.company && R.n && !R.routed && R.freeFrac < 0.4);
    if (rnd() < 0.42 || !own.length) { const g = BF.spots.gate; tx = g[0] - 0.9 + rnd() * 0.6; ty = g[1] + (rnd() - 0.5) * 3; }
    else { const R = own[(rnd() * own.length) | 0]; tx = R.cx + (rnd() - 0.5) * 3.4; ty = R.cy + (rnd() - 0.5) * 3.4; }
    const d = Math.hypot(tx - e.x, ty - e.y); stones.push({ sx: e.x, sy: e.y, tx, ty, t: 0, T: 1.5 + d * 0.035, h: 5 + d * 0.1 }); e.arm = 1; snd('thump');
    if (!beats.stone) { beats.stone = 1; say('The engines are loosing', 'Ser Isolde: "Three engines beyond the meadow. Burn them, or the gate will not last."', 3000); }
  }
  function stoneThink(dt) {
    for (const s of stones) {
      s.t += dt; if (s.t < s.T) continue; s.dead = true; api.dust(s.tx, s.ty, 14); const K = api.K(), g = BF.spots.gate;
      if (Math.hypot(s.tx - K.x, s.ty - K.y) < 9) { api.shake(5); api.sfx('boom'); }
      if (g && Math.hypot(s.tx - g[0], s.ty - g[1]) < 2.6) { gateHP -= 2.4; wrecks.push({ x: s.tx, y: s.ty, t: 0, crater: true }); continue; }
      let n = 0; for (const o of api.F()) { if (!o.alive || o.eng || n > 6) continue; const dd = Math.hypot(o.x - s.tx, o.y - s.ty); if (dd < 1.5) { n++; api.hit(o, { x: s.tx, y: s.ty, team: 1 - o.team }, { dmg: o === K ? 26 : 44, pd: 60, push: 4 }); if (o.reg) o.reg.shock += 0.6; } }
    }
    if (stones.length && stones.some(s => s.dead)) stones = stones.filter(s => !s.dead);
  }

  /* ---------- the script: timed beats, waves, allies ---------- */
  function addWave(R) { R.stance = 'advance'; }
  function script(dt) {
    if (waveQ.length && tb > 20 && strength(1) === 0) {       // the field is clear before the next wave: a lull. The Host re-forms; the wave may come a little early, never at once
      const w = waveQ[0][5]; if (w.at0 === undefined) w.at0 = w.at;
      if (!beats['lull' + waveQ.length]) { beats['lull' + waveQ.length] = 1; say('The field is quiet', 'The serjeant: "Dress the line! Get your breath. They will come again."', 3600); for (const R of api.REG()) if (R.team === 0 && !R.company) { if (R.routed && R.n >= 3) rally(R); R.mor = Math.min(R.morMax, R.mor + 22); R.fb = 0; } }
      if (w.at > tb + 12 && tb + 12 >= w.at0 * 0.6) w.at = tb + 12;
    }
    while (waveQ.length && tb >= waveQ[0][5].at) { const f = waveQ.shift(); const R = mkReg(1, f[0], f[1], f[2], f[3], f[4], Object.assign({ stance: 'advance' }, f[5])); if (f[5].edge) edgeIn(R, [0, 1]); for (const u of R.units) BF.clamp(u); if (f[5].say) say(f[5].say[0], f[5].say[1], 3200, 'alarm'); }
    const K = api.K(), REG = api.REG(), foes = REG.filter(R => R.team === 1 && !R.company), broken = foes.filter(R => R.routed || R.gone || !R.n).length;
    if (!beats.amb && tb > 26) { beats.amb = 1; const L = AMBL[N]; say(L[0], L[1], 4200); }
    objT = N === 1 ? (waveQ.length ? 'Hold the gate: more are coming down the hill' : 'Break the last warband') : N === 2 ? (enginesLeft ? 'Hold the wall, then sally and burn the engines' : 'Break the companies') : N === 3 ? (!beats.levy ? 'Break the Vale levies' : !beats.through ? 'Through the stakes' : lords.varrow && lords.varrow.alive ? 'Take Marshal Varrow' : 'Clear the town') : !beats.osric ? (waveQ.length ? 'Break the ruled lines' : 'Break the centre') : RS && RS.holder === 'ambrose' ? 'Stand by the standard. Bring down Osric' : 'Osric Vane is on the field';
    if (N === 1) {
      if (!beats.gate && gateHP < 80) { beats.gate = 1; say('The gate is threatened!', 'Ser Wat: "They are at the timbers. To the gate, sire!"', 3200, 'alarm'); }
      if (!beats.nerve && broken >= 3) { beats.nerve = 1; say('Their nerve is going', 'Ser Bryn: "Three warbands running. Keep the line where it is, and let them go."', 3000, 'cheer'); shockAll(1, 10); }
    } else if (N === 2) {
      if (!beats.come && tb > 42) { beats.come = 1; say('The companies come on', 'Ser Bryn: "Pikes and blades, in step. Hold them here, then go for the engines."', 3000, 'horn'); }
      if (!beats.gate && gateHP < 55) { beats.gate = 1; say('The gate is failing!', 'The serjeant: "It will not take much more. The engines, sire!"', 3200, 'alarm'); }
      const left = engines.filter(e => e.alive).length;
      if (left < enginesLeft) { enginesLeft = left; if (left) say('An engine burns!', left + (left === 1 ? ' engine is' : ' engines are') + ' still loosing', 2800, 'cheer'); else { say('The engines are burning', 'The companies have seen it, and their lines waver', 4200, 'cheer'); shockAll(1, 40); } }
    } else if (N === 3) {
      const lev = foes.filter(R => R.ty === 'vspear' || R.ty === 'vbow');
      if (!beats.levy && lev.length && lev.every(R => R.routed || R.gone || !R.n)) { beats.levy = 1; say('The Vale levies throw down their bills', 'Ser Isolde: "They were never Drossen\'s men. Now the stakes, and the grey line behind them."', 3200, 'cheer'); }
      if (!beats.through && BF.AC(K.x, K.y)[0] > BF.spots.pal + 2.2 && K.alive) { beats.through = 1; say('Through the stakes!', 'Ser Wat: "We are inside. The Tally House is ahead, and Varrow before it."', 2800, 'cheer'); pulse(K.x, K.y, 14, 12); }
      const v = lords.varrow;
      if (v && v.alive && !beats.varrow && (v.tgt || (v.reg && v.reg.freeFrac > 0.2) || tb > 150)) { beats.varrow = 1; say('Marshal Varrow takes the field', 'Ser Bryn: "His guard stands before the Tally House. Take him, and the grey line has no head."', 3600, 'horn'); if (v.reg) v.reg.trig = 14; }
    } else {
      if (!beats.a1 && (tb > 100 || (broken >= 2 && tb > 70))) { beats.a1 = 1; if (flag('ally_skarn')) { const R = mkReg(0, 'caxe', 55, 1.5, BF.wid - 1.2, 8, { name: 'Thane Brannoc\'s Clansmen', ally: true, stance: 'advance', mor: 60 }); edgeIn(R, [0, -1]); say('The clans! Thane Brannoc keeps his word', 'They come in on the flank, and the Host cheers them', 3800, 'horn'); pulse(K.x, K.y, 60, 8); } else beats.alone = (beats.alone || 0) + 1; }
      if (!beats.a2 && (tb > 180 || (broken >= 4 && tb > 140))) { beats.a2 = 1; if (flag('ally_saltmere')) { mkReg(0, 'sxbow', 50, -BF.len + 12, -BF.wid + 3, 10, { name: 'Saltmere Marksmen', ally: true, stance: 'advance', mor: 20 }); say('Saltmere\'s crossbows take the field', 'Green banners on the right, and a steady volley', 3600, 'horn'); pulse(K.x, K.y, 60, 6); } else beats.alone = (beats.alone || 0) + 1; }
      if (!beats.osric && (tb > 400 || (broken >= 10 && tb > 320) || (tb > 320 && !waveQ.length && strength(1) === 0))) {
        beats.osric = 1; const ga = BF.spots.gateA || 15, R = mkReg(1, 'guard', 46, ga, -BF.wid + 2.2, 8, { name: 'The Iron Guard', stance: 'advance' }); edgeIn(R, [0, 1]); addLord(R, 'osric', 'King Osric Vane', 640);
        const R2 = mkReg(1, 'dsword', 50, ga + 8, -BF.wid + 2.6, 10, { name: 'The Gate Column', stance: 'advance' }); edgeIn(R2, [0, 1]);
        for (const Q of foes) if (!Q.routed && Q.n) Q.mor = Math.min(Q.morMax, Q.mor + 30);
        say('Osric Vane takes the field', 'Ser Bryn: "The Iron Guard, and the king himself. Knights, to the standard!"', 4600, 'horn');
        for (const u of knights) if (u.alive && u.reg !== KR) { if (u.reg && u.reg.cap === u) u.reg.cap = null; u.cap = false; moveTo(u, KR); } ringSeats(KR, 1.25);
      }
      if (!beats.a3 && beats.osric && (tb > beats.osricT + 22)) { beats.a3 = 1; if (flag('ally_aurenne')) { const R = mkReg(0, 'aknight', 50, 7, BF.wid - 1.2, 10, { name: 'The Knights of Aurenne', ally: true, stance: 'advance' }); edgeIn(R, [0, -1]); say('Aurenne! The blue and gold', 'The knights of the south ride in under their banners', 3800, 'horn'); pulse(K.x, K.y, 60, 14); } else if ((beats.alone || 0) >= 2) say('No one is coming', 'The Host fights alone, and knows it, and holds', 3600); }
      if (beats.osric && !beats.osricT) beats.osricT = tb;
    }
  }
  function edgeIn(R, dir) { const f = [BF.sd[0] * dir[1], BF.sd[1] * dir[1]]; R.fw = f; R.sd = [-f[1], f[0]]; seat(R, true); for (const u of R.units) BF.clamp(u); }

  /* ---------- the ending ---------- */
  function strength(team) { let n = 0; for (const R of api.REG()) if (R.team === team && !R.company && !R.routed && !R.gone) n += R.n; return n; }
  function check(REG) {
    if (ended) return; const K = api.K(), g = BF.spots.gate;
    if (BT.def && g) { let n = 0; for (const R of REG) if (R.team === 1 && !R.routed && R.n && Math.hypot(R.cx - g[0], R.cy - g[1]) < 9) for (const u of R.units) if (u.alive && Math.hypot(u.x - g[0], u.y - g[1]) < 2.4) n++; if (n) gateHP -= Math.min(6, n * 0.55); }
    const own = strength(0), foe = strength(1), pending = (N === 4 && !beats.osric) || waveQ.length > 0;
    if (N === 4 && lords.osric && !lords.osric.alive && !beats.fall) { beats.fall = 1; for (const R of REG) if (R.team === 1 && !R.routed) rout(R); }
    if (BT.def && gateHP <= 0) return finish('lost', 'gate');
    if (foe === 0 && !pending) return finish('won');
    if (own === 0) return finish('lost');
    if (tb > BT.limit) return finish('held', 'time');
  }
  function finish(o, why) {
    if (ended) return; ended = true; outcome = o; endT = 1.6; ph = 'end';
    const secs = Math.round(tb), detail = { losses: tally.dead[0], fled: tally.fled[0], kills: tally.dead[1], routed: tally.fled[1], kingKills: kingK, seconds: secs, kingFell: kingOut, knightsDown: knights.filter(k => !k.alive).map(k => k.kn), why: why || '' };
    if (N === 3) { if (o === 'won' && varrow === 'escaped' && lords.varrow && lords.varrow.alive) varrow = 'escaped'; detail.varrow = varrow; } if (N === 2) detail.engines = engines.length - enginesLeft; if (N === 4) detail.osric = lords.osric ? (lords.osric.alive ? 'standing' : 'yielded') : 'unseen';
    War.result = { n: N, outcome: o, detail }; music(o === 'won' ? 'hope' : 'lament');
    say(o === 'won' ? 'Victory' : o === 'held' ? 'The horns sound the recall' : 'The line gives way', '', 2400, o === 'won' ? 'cheer' : 'horn');
    api.finish(); document.body.classList.remove('fighting');
    if (N === 4 && o !== 'lost') detail.ambrose = 'fell';
    if (N === 4 && o !== 'lost' && RS) { if (RS.holder !== 'ambrose') { RS.bd = true; RS.holder = 'ambrose'; RS.amb.x = RS.x + 0.3; RS.amb.y = RS.y; } RS.amb.st = 'down'; }
    if (!FREE && o !== 'lost') try { Game.battleDone(N, o, detail); } catch (e) { console.error(e); }   // one story: a lost field is fought again (Stand again), never reported
    setTimeout(() => { if (window.__warCard) window.__warCard(); }, 1700);
  }
  War.state = () => ({ n: N, phase: ph, outcome, t: Math.round(tb), own: api ? strength(0) : 0, foe: api ? strength(1) : 0, field: api ? api.F().filter(f => f.alive).length : 0, dead: tally.dead.slice(), fled: tally.fled.slice(), sent: tally.sent.slice(), gate: Math.round(gateHP), kingOut, order, beats: Object.keys(beats), engines: enginesLeft });
  War.texts = () => BT;
  War.varrow = () => varrow;

  /* ---------- hooks from combat.js ---------- */
  War.attach = function (a) {
    api = a; War.api = a;
    a.MODES.watch = { id: 'watch', name: 'Watch', tokens: 0, title: 'The king has been carried from the field', help: ['Hold to move the view'], down(g) { this.h = [g.wx, g.wy]; }, move(g) { this.h = [g.wx, g.wy]; }, up() { this.h = null; },
      init() { const K = api.K(); K.state = 'dead'; K.st = 5; K.fade = 1; K.hold = K.dest = null; },
      kmove(dt) { const K = api.K(); let t = this.h; if (!t) { let sx = 0, sy = 0, n = 0; for (const R of api.REG()) if (R.team === 0 && !R.company && R.n && !R.routed) { sx += R.cx * R.n; sy += R.cy * R.n; n += R.n; } if (n) t = [sx / n, sy / n]; } if (t) { const k = Math.min(1, dt * (this.h ? 2.2 : 0.8)); K.x += (t[0] - K.x) * k; K.y += (t[1] - K.y) * k; } }, meter() { return 0; } };
    const td = Troops.draw; Troops.draw = function (u, t) { if (u.custom) return u.custom(u, t); return td(u, t); };
  };
  War.clamp = function (f) {
    BF.clamp(f);
    if (N === 3 && f.alive && !f.eng && f !== api.K()) {    // men pressed against the palisade slide along it to the nearest gap
      const pa = BF.spots.pal, dx = f.x - BF.org[0], dy = f.y - BF.org[1], a = dx * BF.ax[0] + dy * BF.ax[1];
      if (a > pa - 1.5 && a < pa + 2.1) {
        const mv = f.mx * BF.ax[0] + f.my * BF.ax[1]; if ((mv > 0.3 && a < pa + 0.9) || (mv < -0.3 && a > pa - 0.3)) {
          const c = dx * BF.sd[0] + dy * BF.sd[1]; let best = 0, bd = 1e9; for (const g of GAPC) { const d = Math.abs(g - c); if (d < bd) { bd = d; best = g; } }
          if (bd > 0.7) { const s = best > c ? 0.045 : -0.045; f.x += BF.sd[0] * s; f.y += BF.sd[1] * s; }
        }
      }
    }
  };
  let GAPC = [], kb = 5; const KDEF = { 1: 0.75, 2: 0.85, 3: 0.7, 4: 0.6 }[N]; let lastBlow = 0;   // the press is thicker on the big fields; the king's harness is the same
  // pace: [rank and file against each other, the king's weapons] per battle. The bigger the field, the slower men fall, so that a battle of a thousand lasts minutes and not seconds.
  const PACE = { 1: [0.17, 1, 1.8], 2: [0.15, 1.1, 1.6], 3: [0.085, 1.4, 2.3], 4: [0.12, 1.65, 2.3] };   // second: how much hardier every soldier is than in the sandbox;   // third: the edge the enemy's rank and file have over the Host (the king has to make up the difference)
  War.dmgMul = function (o, f, spec) {
    const K = api.K(); let m = 1;
    // men shoved into each other in the press (combat.js calls it a slam, and counts it as the king's): away from the king it is only a bruise
    if (f.byK && f !== K && Math.abs(f.x - o.x - o.kx) < 1e-6 && Math.abs(f.y - o.y - o.ky) < 1e-6 && Math.hypot(o.x - K.x, o.y - K.y) > 5) { o.kwT = -1; return PACE[N][0] * 0.6; }
    if (f === K || f.byK) m *= CB.dmg * keen;
    if (o.eng) { m *= spec.arrow ? 0.08 : (f === K || f.byK) ? (api.mode().id === 'pots' ? 2.4 : 1.25) : 0.75; return m; }
    const kw = f === K || f.byK || (f.team === 0 && f.kind === undefined && !spec.arrow);   // the king's own weapons (some strike from a bare point)
    o.kwT = kw ? tb : -1; if (kw || f === K) lastBlow = tb;
    if (kw && f !== K && !f.byK) m *= CB.dmg;
    if (kw && !o.eng) { const wh = api.mode().id === 'whirl'; m *= o.lord ? (wh ? 0.5 : 0.8) : (wh ? 0.6 : 0.8);
      // one arm: the king lands three or four telling blows a second however many men are packed around him; the rest of a sweep only bruises
      if (!o.lord) { if (kb >= 1) kb -= 1; else { m *= 0.25; o.poise += (spec.pd || 10) * 0.75; } } }   // bodies flung into a packed regiment would otherwise fell a rank each                      // one man, even this one, does not unmake an army in a minute
    const hero = kw || f.kn || f.lord; if (!hero && o !== K) m *= (spec.arrow ? 1.25 : 1) * PACE[N][0] * (f.team === 1 ? PACE[N][2] : 1);   // rank and file wear each other down slowly: the day is decided by nerve
    if (!kw && o.state === 'stag') m *= 0.625;                  // a man knocked off his feet by the king is not simply butchered by the ranks behind
    if (f.kn) m *= 0.75;
    const R = o.reg;
    if (f.reg && f.reg.insp > 0) m *= 1.2;
    if (o.lord && !(kw || f.kn)) m *= o.reg && o.reg.n > 1 ? 0.45 : 2.5;       // a marshal is not felled by the rank and file
    if (o === K) m *= kingOut ? 0 : KDEF;
    return m;
  };
  War.onDeath = function (f, by) {
    const K = api.K();
    if (f === K) {                                          // the king is not killed: he is carried from the field
      kingOut = true; say('The king is down!', 'He is carried from the field. The battle goes on without him', 4200, 'groan'); shockAll(0, 22);
      for (const u of HR.units.slice()) if (u.home) { moveTo(u, u.home); u.home = null; } HR.units.length = 0;
      const b = $('ffwd'); if (b) b.style.display = ''; return;
    }
    if (f.eng) { wrecks.push({ x: f.hx, y: f.hy, t: 0 }); B.flames.push({ x: f.hx, y: f.hy, z: 0.5, s: 3.4 }); B.flames.push({ x: f.hx + 0.4, y: f.hy - 0.3, z: 1.5, s: 2.4 }); try { E.lights().push({ x: f.hx, y: f.hy, z: 1, r: 7, col: [1, 0.55, 0.22], p: 1.6 }); } catch (e) { } BF.smokes.push([f.hx, f.hy, 1.6, 1]); api.sfx('boom'); api.shake(6); return; }
    tally.dead[f.team]++;
    if (f.team === 1 && f.kwT === tb) kingK++;   // the king's own blows only (War.dmgMul marks them), not men crushed in the press far from him
    const R = f.reg; if (R) { R.dead++; }
    if (f.kn) { api.allies(); api.pop(f, f.p.name + ' is down', 'hurt'); if (R && R.cap === f) { R.cap = null; R.mor -= 14; } shockAll(0, 3); }
    if (f.lord) {
      if (f.lord === 'varrow') { varrow = 'taken'; say('Varrow yields his sword', 'Ser Isolde: "He is ours, sire, and living. The grey line has lost its head."', 3800, 'cheer'); shockAll(1, 45); }
      else { say('Osric Vane yields', 'The king of Drossen gives up his sword', 4200, 'cheer'); }
    }
  };
  War.ai = function (f, dt) {
    if (f.eng) { f.x = f.hx; f.y = f.hy; f.kx = f.ky = 0; f.air = 0; return true; }
    const R = f.reg; if (!R) return true;
    if (R.routed) {                                         // run: no fighting back
      if (f.state !== 'idle') return true; const s = f.team ? 1 : -1, sp = f.spec.speed * 1.55, w = (f.orb - 0.5) * 0.7;
      f.mx = (BF.ax[0] * s + BF.sd[0] * w) * sp; f.my = (BF.ax[1] * s + BF.sd[1] * w) * sp; f.face = Math.atan2(f.my, f.mx); f.tgt = null;
      const a = (f.x - BF.org[0]) * BF.ax[0] + (f.y - BF.org[1]) * BF.ax[1];
      if (s * a > BF.len - 0.8) { f.alive = false; f.state = 'dead'; f.st = 99; f.fade = 1; f.mx = f.my = 0; R.fled++; tally.fled[f.team]++; }
      return true;
    }
    if (ph !== 'fight') return false;
    if (f.free && !f.kn && !f.lord) {                       // men who have lost their man fall back into their ranks; a held line does not run after a beaten enemy
      if (f.tgt && f.tgt.alive) f.lostT = 0; else if ((f.lostT = (f.lostT || 0) + dt) > 1.1) { f.free = false; f.lostT = 0; }
      if (R.stance === 'hold' && !R.company && (f.x - R.home[0]) * (f.x - R.home[0]) + (f.y - R.home[1]) * (f.y - R.home[1]) > 90) { f.free = false; f.tgt = null; f.think = 1.4; }
    }
    if (R.fb > 0) { f.free = false; f.tgt = null; f.think = 0.5; }   // falling back: break off and walk to the new line
    if (R.insp > 0) f.cd -= dt * 0.45;
    if (R.charging && f.imp !== R.chargeId) {              // the shock of a charge going home
      const t = f.tgt; if (t && t.alive) { const dx = t.x - f.x, dy = t.y - f.y; if (dx * dx + dy * dy < 2.2) { f.imp = R.chargeId; const TR = t.reg, braced = TR && TR.kind === 'spear' && !TR.charging && !TR.routed && TR.freeFrac < 0.6;
        if (braced) { api.hit(f, t, { dmg: 5, pd: 14 }); R.shock += 0.4; } else { api.hit(t, f, { dmg: 4, pd: 16, push: 1.2 }); if (TR) TR.shock += 0.5; if (rnd() < 0.3) api.dust(t.x, t.y, 2); } } }
    }
    if (f.kn === 'corwin' && f.cd <= 0 && f.state === 'idle' && (!f.tgt || !f.tgt.alive || Math.hypot(f.tgt.x - f.x, f.tgt.y - f.y) > 2.2)) {      // Ser Corwin keeps count
      let best = null, bd = 13; for (const Q of api.REG()) if (Q.team === 1 && Q.n && !Q.gone) { const d = Math.hypot(Q.cx - f.x, Q.cy - f.y); if (d < bd) { bd = d; best = Q; } }
      if (best) { const o = best.units[(rnd() * best.units.length) | 0]; if (o && o.alive) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < 15) { api.volley({ sx: f.x, sy: f.y, tx: o.x + o.mx * 0.6, ty: o.y + o.my * 0.6, t: 0, T: Math.max(0.35, d / 15), h: d * 0.1, team: 0 }); f.face = Math.atan2(o.y - f.y, o.x - f.x); f.state = 'rec'; f.st = 0.35; f.swingT = 0; f.cd = 1.25; return true; } } }
      f.cd = 0.4;
    }
    return false;
  };
  War.hud = function (counts, kills) {
    if (!api) return; const o = strength(0), f = strength(1), w = $('wave');
    if (w) w.innerHTML = '<b class="h">Harrowmark ' + o + '</b> &middot; <b class="d">' + BT.foe + ' ' + f + '</b>' + (ph === 'fight' ? ' &middot; ' + fmt(Math.max(0, BT.limit - tb)) : '');
    const b = $('army'); if (b) b.firstChild.style.width = (o / Math.max(1, o + f) * 100) + '%';
    const ob = $('obj'); if (ob) { let t = ''; if (BT.def) t = 'Gate <i style="width:' + Math.max(0, gateHP) * 0.6 + 'px"></i>' + (N === 2 ? ' &middot; engines ' + enginesLeft : ''); else if (N === 3) t = lords.varrow && lords.varrow.alive ? 'Varrow holds the Tally House' : 'Varrow is ' + (varrow === 'taken' ? 'taken' : 'down'); else t = lords.osric ? (lords.osric.alive ? 'Osric Vane is on the field' : 'Osric has yielded') : 'Break the line'; ob.innerHTML = (objT && ph === 'fight' ? '<b style="color:#ffe27a">' + objT + '</b><br>' : '') + t + ' &middot; felled by the king ' + kingK; }
  };
  const fmt = s => Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2);

  /* ---------- drawing ---------- */
  function px(x, y, d, c) { E.px(x, y, d, c); }
  function drawEngine(u, time) {                           // a counterweight engine, drawn with the fighter list so men sort around it
    const sx = Math.round(E.sx(u.x, u.y)), sy = Math.round(E.sy(u.x, u.y, 0)), d = u.x + u.y + 0.2; u.scrX = sx; u.scrY = sy - 30; u.scrTop = sy - 74;
    if (!u.alive) return; const S = api.sline, Rr = api.rectS, W1 = 0x7a5a40, W2 = 0x5a4030, W3 = 0x8a6a48;
    for (let i = -26; i <= 26; i++) for (let j = 0; j < 4; j++) if (((i + j * 2 + 40) % 4)) E.dark(sx + i, sy + 3 + j - (Math.abs(i) >> 3), d - 0.4, 0.7);
    S(sx - 24, sy + 2, sx + 22, sy - 8, d, W1, W2, 3); S(sx - 20, sy + 8, sx + 26, sy - 2, d + 0.3, W3, W2, 3);                 // sills
    S(sx - 8, sy - 1, sx + 1, sy - 52, d + 0.1, W1, W2, 3); S(sx + 12, sy - 5, sx + 3, sy - 52, d + 0.1, W3, W2, 3); S(sx - 4, sy + 6, sx + 2, sy - 52, d + 0.4, W3, W2, 2);   // the trestle
    Rr(sx - 1, sy - 55, 6, 5, d + 0.5, 0x4a4452);
    const sw = u.arm > 0.75 ? 1.3 - (1 - u.arm) / 0.25 * 2.2 : -0.9 + (0.75 - u.arm) / 0.75 * 2.2;       // the throw, then the long wind back down
    const a = clamp(sw, -0.9, 1.3), ca = Math.cos(a), sa = Math.sin(a), ax0 = sx + 2 + Math.round(ca * 14), ay0 = sy - 53 + Math.round(sa * 14), ax1 = sx + 2 - Math.round(ca * 40), ay1 = sy - 53 - Math.round(sa * 40);
    S(ax0, ay0, ax1, ay1, d + 0.6, 0x9a7a50, 0x6a4c30, 3); Rr(ax0 - 5, ay0, 11, 11, d + 0.7, 0x3a3640); Rr(ax0 - 4, ay0 + 1, 3, 9, d + 0.8, 0x5a5660); Rr(ax0 - 5, ay0 + 4, 11, 2, d + 0.8, 0xc8302c);
    if (a > 0.2) { S(ax1, ay1, ax1 + 4, ay1 + 13, d + 0.6, 0xd8d0c0, 0, 1); Rr(ax1 + 2, ay1 + 12, 5, 5, d + 0.7, 0x8a8478); }
    const w = 34, x0 = sx - 17; Rr(x0 - 1, sy - 82, w + 2, 5, d + 3, 0x1b1520); Rr(x0, sy - 81, Math.max(0, Math.round(w * u.hp / u.max)), 3, d + 3, 0xe8a03a);
    if (u.flash > 0.3) for (let i = 0; i < 14; i++) px(sx - 20 + ((i * 37) % 44), sy - 6 - ((i * 53) % 46), d + 1, 0xffffff);
  }
  function drawWreck(w, time) {
    const sx = Math.round(E.sx(w.x, w.y)), sy = Math.round(E.sy(w.x, w.y, 0)), d = w.x + w.y + 0.2, S = api.sline;
    if (w.crater) return;
    S(sx - 24, sy + 2, sx + 22, sy - 8, d, 0x2a2624, 0x1e1c1c, 3); S(sx - 20, sy + 8, sx + 26, sy - 2, d + 0.3, 0x3a3230, 0x1e1c1c, 3); S(sx - 8, sy - 1, sx - 3, sy - 30, d + 0.1, 0x2a2624, 0x1e1c1c, 3); S(sx + 12, sy - 5, sx + 20, sy - 22, d + 0.1, 0x3a3230, 0x1e1c1c, 3); S(sx - 16, sy - 4, sx + 14, sy - 12, d + 0.5, 0x2e2a28, 0x1e1c1c, 2);
    for (let i = 0; i < 6; i++) if (((time * 8 + i * 5) | 0) % 3 === 0) px(sx - 14 + i * 6, sy - 8 - (i * 7) % 12, d + 1, 0xf0a03a);
  }
  function smokeCol(m, s, t, vw) {
    const x0 = E.sx(m[0], m[1]), y0 = E.sy(m[0], m[1], m[2]); if (x0 < vw[0] - 70 || x0 > vw[2] + 70 || y0 < vw[1] - 20 || y0 > vw[3] + 190) return;
    const col = m[3] ? 0x4a4648 : 0xdcd6d0, col2 = m[3] ? 0x38343a : 0xbeb8b4;
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.13 + i / 7 + s * 0.13) % 1, z = m[2] + u * 3.6, x = m[0] + u * u * 1.5 + Math.sin(t * 0.7 + i) * 0.1, y = m[1] - u * u * 0.8;
      const sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z)), r = (3 + u * 9) * (u > 0.75 ? (1 - u) * 4 : 1), d = x + y + z + 1, dens = 1 - u;
      for (let dy = -Math.ceil(r); dy <= r; dy++) for (let dx = -Math.ceil(r); dx <= r; dx++) { const dd = dx * dx + dy * dy; if (dd > r * r) continue; if (dd > r * r * 0.45 && (((sx + dx) >> 1) + ((sy + dy) >> 1) & 1) && dens < 0.75) continue; if (dd > r * r * 0.8 && dens < 0.45) continue; E.px(sx + dx, sy + dy, d, (dx + dy) < 0 ? col : col2); }
    }
  }
  const MORC = [0xd8414f, 0xe8a03a, 0xe8c84a, 0x8fc04a, 0x6ab04a];
  function drawStd(R, time) {
    const x = R.cx, y = R.cy - 0.4, sx = Math.round(E.sx(x, y)), d = x + y + 3;
    if (R.routed) { Troops.standard(x, y, COLS.white, time, 0, 0, 1.5); return; }
    Troops.standard(x, y, R.cols, time, R.dev, 0, R.cap && R.cap.alive ? 2.7 : 2.3);
    const top = Math.round(E.sy(x, y, R.cap && R.cap.alive ? 2.7 : 2.3)), m = clamp(R.mor / R.morMax, 0, 1), n = Math.max(1, Math.ceil(m * 5)), c = MORC[n - 1];
    api.rectS(sx - 8, top - 8, 17, 4, d, 0x1b1520); for (let i = 0; i < n; i++) api.rectS(sx - 7 + i * 3, top - 7, 2, 2, d, c);
    if (R.aura || R.insp > 0) { const b = Math.floor(time * 6) & 1; api.rectS(sx - 2, top - 14 - b, 5, 2, d, 0xffe27a); api.rectS(sx - 2, top - 16 - b, 1, 2, d, 0xffe27a); api.rectS(sx, top - 17 - b, 1, 3, d, 0xffe27a); api.rectS(sx + 2, top - 16 - b, 1, 2, d, 0xffe27a); }
  }
  function drawLordMark(u, time, col) {
    if (!u.alive || u.scrX === undefined) return; const sx = u.scrX, top = u.scrTop, d = u.x + u.y + 3, w = 26, x0 = sx - 13;
    api.rectS(x0 - 1, top - 8, w + 2, 5, d, 0x1b1520); api.rectS(x0, top - 7, Math.max(0, Math.round(w * u.hp / u.max)), 3, d, col);
    const b = Math.floor(time * 4) & 1; api.rectS(sx - 3, top - 13 - b, 7, 2, d, 0xe8c84a); for (const i of [-3, 0, 3]) api.rectS(sx + i, top - 16 - b, 1, 3, d, 0xe8c84a);
  }
  /* The whole bake is some 3,300 x 1,200 pixels, and sending all of it to the canvas every frame is most of a phone's frame.
   * Only the part in view goes through a small canvas of its own (it grows in steps, never shrinks). */
  let sepN = 0; War.sepSkip = () => api.F().length > 1100 && (sepN++ & 1) === 1;   // a very full field: men are pushed apart every second step
  let pc = null, pcx = null;
  War.present = function (ctx, cv, img, dx0, dy0, dw, dh, x0, y0, zoom) {
    if (dw <= 0 || dh <= 0) return false;
    if (!pc) { pc = document.createElement('canvas'); pc.width = pc.height = 0; }
    if (pc.width < dw || pc.height < dh) { pc.width = Math.ceil((dw + 8) / 64) * 64; pc.height = Math.ceil((dh + 8) / 64) * 64; pcx = pc.getContext('2d'); }
    pcx.putImageData(img, -dx0, -dy0, dx0, dy0, dw, dh);
    const X = Math.round((dx0 - x0) * zoom), Y = Math.round((dy0 - y0) * zoom), w = dw * zoom, h = dh * zoom;
    ctx.fillStyle = '#14111a'; if (Y > 0) ctx.fillRect(0, 0, cv.width, Y); if (X > 0) ctx.fillRect(0, 0, X, cv.height); if (Y + h < cv.height - 1.5) ctx.fillRect(0, Y + h - 1, cv.width, cv.height - Y - h + 1); if (X + w < cv.width - 1.5) ctx.fillRect(X + w - 1, 0, cv.width - X - w + 1, cv.height);   // only the bands the field does not cover
    ctx.imageSmoothingEnabled = zoom < 1; ctx.drawImage(pc, 0, 0, dw, dh, X, Y, w, h); return true;
  };
  War.sprites = function (DL, time) {
    if (ph === 'line') lineTick();
    const vw = api.view(), REG = api.REG(), K = api.K(), vis = (x, y, m) => { const sx = E.sx(x, y), sy = E.sy(x, y, 0); return sx > vw[0] - m && sx < vw[2] + m && sy > vw[1] - m && sy < vw[3] + m + 60; };
    // men outside the view are not drawn at all: with a thousand on the field this is most of the frame on a phone
    { let w = 0; const x0 = vw[0] - 40, x1 = vw[2] + 40, y0 = vw[1] - 30, y1 = vw[3] + 80;
      for (let i = 0; i < DL.length; i++) { const e = DL[i], f = e.f; if (f && f !== K && !f.eng) { const sx = E.sx(f.x, f.y), sy = E.sy(f.x, f.y, 0); if (sx < x0 || sx > x1 || sy < y0 || sy > y1) { f.scrX = undefined; continue; } } DL[w++] = e; }
      DL.length = w; War.drawn = w; }
    for (const R of REG) if (!R.company && R.n > 0 && !R.gone && vis(R.cx, R.cy, 60)) DL.push({ k: R.cx + R.cy - 0.4, draw() { drawStd(R, time); } });
    for (const q of BF.stds) if (vis(q.x, q.y, 120 + q.z * 40)) DL.push({ k: q.x + q.y + 50, draw() { Troops.standard(q.x, q.y, q.cols, time, q.dev, q.z, q.pole, q.big); } });
    if (!RS && api && KR) stdInit();
    if (RS) { const A = RS.amb; DL.push({ k: RS.x + RS.y + 0.2, draw() { Troops.standard(RS.x, RS.y, COLS.harrow, time, 0, 0, 3.4, true); } });
      if (RS.holder === 'bearer' || RS.bd) DL.push({ k: RS.bx + RS.by + 0.1, draw() { drawBearer(RS.bx, RS.by, RS.bd, time); } });
      DL.push({ k: A.x + A.y + 0.15, draw() { drawAmb(A, time); } }); }
    for (const w of wrecks) DL.push({ k: w.x + w.y, draw() { drawWreck(w, time); } });
    for (const p of pavs) if (vis(p.x, p.y, 30)) DL.push({ k: p.x + p.y, draw() { const sx = Math.round(E.sx(p.x, p.y)), sy = Math.round(E.sy(p.x, p.y, 0)), d = p.x + p.y + 0.3; for (let j = 0; j < 14; j++) { const w = j > 11 ? 5 : 7; for (let i = 0; i < w; i++) E.px(sx - (w >> 1) + i, sy - j, d, j === 13 || i === 0 ? 0xf4efe0 : i === w - 1 ? 0x1f6c66 : (j > 4 && j < 8) ? 0xe8e0c0 : 0x2f9a8a); } } });
    // ground rings: the drum's call
    for (const p of pulses) DL.push({ k: -1e5, draw() { api.sector(p.x, p.y, 0, 0.6 + p.t / 0.9 * p.r, 7, 0xffe27a, 0.55 * (1 - p.t / 0.9), 0.22); } });
    if (K.alive && ph === 'fight') DL.push({ k: -1e5 + 1, draw() { const r = 8.5, n = 72; for (let i = 0; i < n; i++) { if ((i + ((time * 3) | 0)) % 3) continue; const a = i / n * TAU, x = K.x + Math.cos(a) * r, y = K.y + Math.sin(a) * r; E.px(Math.round(E.sx(x, y)), Math.round(E.sy(x, y, 0)), x + y + 0.03, 0xe8c84a); } } });
    DL.push({ k: 1e6, draw() {
      for (const id in lords) drawLordMark(lords[id], time, 0xc8302c);
      for (const u of knights) if (u.alive && u.scrX !== undefined) { const d = u.x + u.y + 3; api.rectS(u.scrX - 1, u.scrTop - 6, 3, 3, d, 0xe8c84a); api.rectS(u.scrX, u.scrTop - 3, 1, 2, d, 0xe8c84a); }
      for (const u of HR.units) if (u.alive && u.scrX !== undefined) api.rectS(u.scrX, u.scrTop - 4, 2, 2, u.x + u.y + 3, 0xffe27a);
      for (const s of stones) { const u = s.t / s.T, x = s.sx + (s.tx - s.sx) * u, y = s.sy + (s.ty - s.sy) * u, z = 1.4 + 4 * s.h * u * (1 - u) - 1.4 * u, X = Math.round(E.sx(x, y)), Y = Math.round(E.sy(x, y, z)), d = x + y + z + 2; api.rectS(X - 3, Y - 3, 6, 6, d, 0x6e6a64); api.rectS(X - 2, Y - 3, 3, 2, d, 0xa39c8c); api.rectS(X - 3, Y + 1, 6, 2, d, 0x4a4648);
        const gx = Math.round(E.sx(x, y)), gy = Math.round(E.sy(x, y, 0)); for (let i = -3; i <= 3; i++) { E.dark(gx + i, gy, x + y, 0.6); E.dark(gx + i, gy + 1, x + y, 0.7); }
        if (u > 0.55) api.sector(s.tx, s.ty, 0, 1.5, 7, 0xff5a3a, 0.25 + 0.4 * (u - 0.55), 0.14); }
      BF.smokes.forEach((m, i) => smokeCol(m, i, time, vw));
      if (B.smokes) B.smokes.forEach((m, i) => smokeCol([m[0], m[1], m[2], 0], i + 9, time, vw));
    } });
  };

  /* ---------- quick start for the bot ---------- */
  War.quick = function (o) { o = o || {}; if (o.weapon) choice.weapon = o.weapon; if (o.knights) for (const k of KN) choice.ride[k.id] = o.knights.indexOf(k.id) >= 0; if (o.allies) Object.assign(choice.allies, o.allies); assignKnights(); document.body.classList.remove('carded'); const c = $('card'); if (c) c.className = ''; War.begin(); };
  War.fast = v => { fast = v; }; War._end = (o, why) => finish(o, why); War._t = v => { tb = v; lastBlow = v; };   // test hook: end the battle now
  War.tickFast = function () { if (fast && ph === 'fight' && !ended) for (let i = 0; i < fast; i++) api.sim(1 / 45); };
  War.ready = () => { if (api && KR && !RS) stdInit(); return !!api && !!KR; };
  War.KN = KN; War.toDeploy = () => { if (ph === 'intro') ph = 'deploy'; }; War.phase = () => ph;
  const _build = BF.build; BF.build = function () { _build(); if (BF.spots.gaps) GAPC = BF.spots.gaps.map(g => BF.AC(g[0], g[1])[1]); };
  window.War = War;
})();
const Battlefield = War.field;
