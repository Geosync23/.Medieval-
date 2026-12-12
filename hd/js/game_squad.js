'use strict';
/* game_squad.js — the king's companions and the weapons he may carry (global `Squad`). No rendering: load it after game.js
 * on every page that plays (king.html, adventure.html).  docs/DESIGN.md 21.3.
 *
 *   COMPANIONS.  Each has an id, a name, a character line, an ability in the fight (what adventure.js makes of it) and a state:
 *   a companion who goes down on a ride is dragged clear, never killed, and is laid up until a given day.
 *     Squad.all(day?)        [{ id, name, short, role, line, ability: { name, text }, plume, look, says, fit, until }]
 *     Squad.get(idOrName)    one of them
 *     Squad.fit(day?)        those who can ride today
 *     Squad.max(day?)        how many may ride with him (1 in the first days, then 2, then 3)
 *     Squad.pick(names)      choose who rides (ids or names; the laid-up and the surplus are dropped) -> the ids kept
 *     Squad.picked()         ids chosen
 *     Squad.down(name, days) laid up for `days` days from today (default 3) -> the day he or she is fit again
 *     Squad.heal(name)       fit again at once (for the story)
 *
 *   WEAPONS.  Game.S.arms = { weaponId: { day, how, drilled } }.  Day 1: Greatsword and Ball & chain only.  The rest arrive
 *   through the story with Squad.unlock(id, how); whatever the story has not granted by its day on SCHEDULE is hung on the
 *   rack by Garrick that morning, so that nothing is unreachable.
 *     Squad.arms(day?)       ids on the rack, in the order they came          Squad.has(id)
 *     Squad.unlock(id, how)  grant one now ('gift' | 'find' | 'lesson' | any words); false if he has it already
 *     Squad.fresh()          ids that came since the king last looked at the rack; Squad.seen() marks them looked at
 *     Squad.drilled(id)      note a lesson passed;  Squad.name(id), Squad.id(name), Squad.NAMES, Squad.SCHEDULE, Squad.HOW
 *     Squad.take(ids)        the one or two he carries on the next ride -> ids kept;  Squad.carried()
 *
 *   THE RIDE.  Squad.ride({ mission, mounted }) notes what is being ridden to with the present choices (read by adventure.html);
 *   Squad.ride() reads it, Squad.ride(null) clears it.  Squad.mounted(missionId) says whether that ride is on horseback.
 *   Squad.report(detail) is called when a ride ends: the fallen are laid up, the note is cleared.
 */
const Squad = (function () {
  const NAMES = { moment: 'Momentum', hammer: 'Hammer throw', horde: 'Horde', drum: 'War drum', flail: 'Ball & chain', hook: 'Chain hook', bow: 'Longbow', whirl: 'Greatsword', pots: 'Fire pots', lode: 'Lodestone', leap: 'Leap maul', bat: 'Launcher' };
  // the day each weapon is on the rack at the latest (the story may give it sooner)
  const SCHEDULE = { whirl: 1, flail: 1, bow: 3, hammer: 4, moment: 6, hook: 8, pots: 10, drum: 12, leap: 15, horde: 17, bat: 19, lode: 24 };
  const HOW = {
    whirl: 'What he carried for twenty years.', flail: 'Garrick finished it while the king lay sick: the flail, done properly.',
    bow: 'Ser Corwin strings it for him: five arrows, and he is to pick them up.', hammer: 'A war hammer on a thong, from the forge.',
    moment: 'Ser Isolde\'s trick: no blade, only speed.', hook: 'A boarding hook from the Saltmere wars, out of the undercroft.',
    pots: 'Clay pots of pitch. Master Gault has itemised each one.', drum: 'A drum, of all things: the Host fights in time with it.',
    leap: 'The Skarn maul, learned in the hills.', horde: 'The lads\' own blades: he walks, they cut.', bat: 'The siege engineer\'s toy.',
    lode: 'Nobody hung it there. It hums.',
  };
  // (rides that open with room to ride: the ones that begin in an ambush, or at a post that is held, are made on foot)
  const MOUNTED = ['wool-cart', 'skarn-bargain', 'fen-column', 'royal-hart', 'thanes-hunt', 'snow-on-greywall'];
  const ROSTER = [
    { id: 'bryn', name: 'Ser Bryn Oakes', short: 'Bryn', role: 'Captain of the guard', plume: 0x4a6ad8,
      line: 'Twenty years at the king\'s back. Disapproves of everything, and is usually right.',
      ability: { name: 'Stand fast', text: 'Once a ride, when the king is badly hurt, Bryn gets in front of him: the king gets his wind back and Bryn takes the next blows.' },
      look: { role: 'guard', fem: false, hair: 0x9a9a9a }, days: 3,
      says: ['I disapprove, Your Grace. I shall disapprove from beside you.', 'Somebody has to count the ways this goes wrong. I have a list.', 'As you say, sire. Behind me when it starts. You will not be, but I have said it.'] },
    { id: 'isolde', name: 'Ser Isolde Marrin', short: 'Isolde', role: 'Knight of the household', plume: 0xe8698a,
      line: 'Twenty-three, brilliant, reckless. Already halfway to the enemy.',
      ability: { name: 'First in', text: 'Her first blow on any enemy lands twice as hard. She is quick, lightly armoured, and goes down sooner than the others.' },
      look: { role: 'guard', fem: true, hair: 0x8a5a2c }, days: 2,
      says: ['Yes! I mean: I am at Your Grace\'s service. Yes!', 'I will be first in. Somebody ought to be, and it is always me.', 'Finally. I have sharpened the same sword four times this week.'] },
    { id: 'wat', name: 'Ser Wat Dunmore', short: 'Wat', role: '"The Wall"', plume: 0x8a8e98, scale: 1.25,
      line: 'Enormous, carries the big shield, takes everything literally.',
      ability: { name: 'The Wall', text: 'While Wat stands near the king, blows on the king land a third lighter. He is slow, and very hard to put down.' },
      look: { role: 'guard', fem: false, hair: 0x5a3a24 }, days: 4,
      says: ['I will stand in front, sire. It is what I am for.', 'I have brought the big shield. And the other big shield.', 'Yes, sire. Where shall I stand? I will stand there.'] },
    { id: 'corwin', name: 'Ser Corwin Hale', short: 'Corwin', role: 'Bowman', plume: 0x6ab04a,
      line: 'Sardonic. Shoots from the back and keeps count.',
      ability: { name: 'Marksman', text: 'Shoots from behind the king. His arrows find enemy archers first and stop a man in mid-swing.' },
      look: { role: 'guard', fem: false, hair: 0x3a2a20, hat: 2, hatc: 0x4f7a48 }, days: 3,
      says: ['A walk in the country, with murder. Lovely. I shall fetch my bow.', 'I will be at the back, sire. Where the sensible people are.', 'Very well. I have forty arrows and an opinion on each.'] },
    { id: 'hob', name: 'Serjeant Hob Carter', short: 'Hob', role: 'Serjeant of the garrison', plume: 0xc9a04a,
      line: 'Thirty years a spearman. Calls everybody lad, including the king, once, by accident.',
      ability: { name: 'Old soldier', text: 'Fights with a long spear that shoves men back. After every fight he passes the flask: the whole party mends more.' },
      look: { role: 'guard', fem: false, hair: 0x9a9a9a, hat: 1, hatc: 0x7a7a6a }, days: 3,
      says: ['Me, sire? Well. Somebody has to mind the horses and the young ones.', 'I will bring the long spear. And the flask. Mostly the flask.', 'Right you are, la... Your Grace. Right you are, Your Grace.'] },
  ];
  const game = () => { try { return typeof Game !== 'undefined' ? Game : window.Game || null; } catch (e) { return null; } };
  const LOCAL = { squad: null, arms: null, day: 1, flags: {}, learned: [] };            // a page without the saved game still works
  const S = () => { const G = game(); return G && G.S ? G.S : LOCAL; };
  const save = () => { const G = game(); if (G && G.save) G.save(); };
  const today = d => d || S().day || 1;
  function st() { const s = S(); if (!s.squad) s.squad = { down: {}, picked: [], carry: [], ride: null }; const q = s.squad; q.down = q.down || {}; q.picked = q.picked || []; q.carry = q.carry || []; return q; }
  const idOf = n => { if (!n) return null; if (ROSTER.some(r => r.id === n)) return n; const r = ROSTER.find(r => r.name === n || r.short === n); return r ? r.id : null; };
  const gone = r => r.id === 'bryn' && !!(S().flags && S().flags.bryn_fell);

  function view(r, day) { const u = st().down[r.id] || 0, d = today(day); return Object.assign({}, r, { fit: !(u > d) && !gone(r), until: u > d ? u : 0, gone: gone(r) }); }
  const all = day => ROSTER.map(r => view(r, day));
  const fit = day => all(day).filter(r => r.fit);
  const max = day => { const d = today(day); return d < 4 ? 1 : d < 10 ? 2 : 3; };
  function pick(names, n) { const q = st(), ok = fit().map(r => r.id), out = []; for (const x of names || []) { const id = idOf(x); if (id && ok.indexOf(id) >= 0 && out.indexOf(id) < 0 && out.length < (n || max())) out.push(id); } q.picked = out; save(); return out.slice(); }
  const picked = () => st().picked.slice();
  function down(name, days) { const id = idOf(name); if (!id) return 0; const r = ROSTER.find(r => r.id === id), q = st(), u = today() + Math.max(1, days || r.days || 3); q.down[id] = Math.max(q.down[id] || 0, u); q.picked = q.picked.filter(k => k !== id); save(); return q.down[id]; }
  function heal(name) { const id = idOf(name); if (id) { delete st().down[id]; save(); } }

  /* ---- weapons ---- */
  function arms(day) {
    const s = S(), d = today(day); if (!s.arms) s.arms = {}; let ch = false;
    for (const id in SCHEDULE) if (SCHEDULE[id] <= d && !s.arms[id]) { s.arms[id] = { day: SCHEDULE[id], how: SCHEDULE[id] <= 1 ? 'own' : 'rack', seen: SCHEDULE[id] <= 1 ? 1 : 0 }; ch = true; }
    const ids = Object.keys(s.arms).sort((a, b) => (s.arms[a].day - s.arms[b].day) || (SCHEDULE[a] - SCHEDULE[b]));
    // what the rest of the game calls "learned" is exactly what hangs on the rack
    if (s.learned) { const want = ids.map(k => NAMES[k]); if (want.join('|') !== s.learned.join('|')) { s.learned = want; ch = true; } }
    if (ch && s !== LOCAL) save();
    return ids;
  }
  const has = id => arms().indexOf(id) >= 0;
  function unlock(id, how) { id = NAMES[id] ? id : wid(id); if (!id) return false; const s = S(); arms(); if (s.arms[id]) return false; s.arms[id] = { day: today(), how: how || 'gift', seen: 0 }; arms(); save(); return true; }
  const fresh = () => arms().filter(k => !S().arms[k].seen);
  const seen = () => { for (const k of arms()) S().arms[k].seen = 1; save(); };
  const drilled = id => { arms(); const a = S().arms[id]; if (a) { a.drilled = today(); a.seen = 1; save(); } };
  function wid(name) { const n = String(name || '').toLowerCase(); return Object.keys(NAMES).find(k => k === n || NAMES[k].toLowerCase() === n) || null; }
  function take(ids) { const ok = arms(), out = []; for (const x of ids || []) { const id = NAMES[x] ? x : wid(x); if (id && ok.indexOf(id) >= 0 && out.indexOf(id) < 0 && out.length < 2) out.push(id); } st().carry = out; save(); return out.slice(); }
  const carried = () => { const ok = arms(); return st().carry.filter(k => ok.indexOf(k) >= 0); };

  /* ---- the ride ---- */
  // the plan of the rides (story_rides.js) says which days are ridden on horseback; without it, the list above
  const mounted = id => { try { if (typeof Rides !== 'undefined' && Rides.forDay) { const r = Rides.forDay(S().day); if (r && (r.mission === id || r.fallback === id || (Game.missionPage && Game.missionPage(id) === r.mission))) return !!r.mounted; const d = Rides.dayOf ? Rides.dayOf(id) : 0, q = d ? Rides.forDay(d) : null; if (q) return !!q.mounted; } } catch (e) { } return MOUNTED.indexOf(id) >= 0; };
  function ride(o) {
    const q = st(); if (o === undefined) return q.ride || null; if (o === null) { q.ride = null; save(); return null; }
    q.ride = Object.assign({ day: today(), weapons: carried(), party: picked(), mounted: mounted(o.mission) }, o); save(); return q.ride;
  }
  function report(detail) {
    const q = st(), out = []; if (detail) for (const id of detail.knightsDown || []) if (idOf(id)) out.push({ id, until: down(id) });
    q.ride = null; q.last = detail ? { id: detail.id, outcome: detail.outcome, day: today(), down: out.map(o => o.id), party: (detail.party || []).filter(idOf), weapons: detail.weapons || [] } : null; save(); return out;
  }
  // a line for the debrief: who is laid up and for how long
  // the day a named person is fit again, or 0: read by the timetable (bed), the stories and the offers
  const laid = (name, day) => { const id = idOf(name), u = id ? st().down[id] || 0 : 0; return u > today(day) ? u : 0; };
  function laidUp(day) { return all(day).filter(r => r.until).map(r => ({ id: r.id, name: r.name, until: r.until, days: r.until - today(day) })); }

  /* ---- a horse, drawn into the engine's frame (castle and rides alike).  (x, y, z) are its feet; dir = +1 looks right on screen, -1 left ---- */
  const COATS = { bay: [0x8a5a34, 0x2a1c14, 0], grey: [0xb8b4ac, 0x6a6660, 0], chestnut: [0xa8643a, 0x7a4424, 1], black: [0x3a3430, 0x1a1614, 1], dun: [0xc8a868, 0x4a3a28, 0], piebald: [0xe8e2d4, 0x2a1c14, 2] };
  const sh = (c, f) => { const r = Math.min(255, (c >> 16 & 255) * f) | 0, g = Math.min(255, (c >> 8 & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0; return r << 16 | g << 8 | b; };
  function horse(x, y, z, dir, coat, t, o) {
    o = o || {}; const C = COATS[coat] || COATS.bay, body = C[0], mane = C[1], sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z || 0)), d = x + y + (z || 0) + 0.35, D = dir < 0 ? -1 : 1;
    const R = (ax, ay, w, h, c, dd) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) E.px(sx + D * (ax + i) - (D < 0 ? 0 : 0), sy + ay + j, d + (dd || 0), c); };
    for (let i = -13; i <= 13; i++) for (let j = -2; j <= 2; j++) if (i * i / 169 + j * j / 6 < 1) E.dark(sx + i, sy + j, d - 0.3, 0.72);
    const mv = o.moving ? 1 : 0, ph = (t || 0) * (mv ? 9 : 0), bob = mv ? Math.round(Math.abs(Math.sin(ph)) * 1.5) : (Math.sin((t || 0) * 1.3 + x) > 0.96 ? 1 : 0), dk = sh(body, 0.72), lt = sh(body, 1.14);
    // legs (far pair darker), swinging when it moves
    [[-10, 0, 1], [-7, 3.14, 0], [6, 3.14, 1], [9, 0, 0]].forEach(q => { const k = mv ? Math.round(Math.sin(ph + q[1]) * 2) : 0, lift = mv && Math.sin(ph + q[1]) > 0.3 ? 1 : 0; R(q[0] + k, -9 - bob, 2, 9 - lift, q[2] ? dk : body); R(q[0] + k, -1 - lift, 2, 1, 0x2a2420); if (C[2] === 1 && !q[2]) R(q[0] + k, -3 - lift, 2, 2, 0xe8e2d4); });
    // barrel
    R(-12, -17 - bob, 23, 8, body); R(-11, -18 - bob, 21, 1, lt); R(-11, -9 - bob, 20, 1, dk); R(-12, -17 - bob, 1, 1, dk); if (C[2] === 2) { R(-6, -16 - bob, 6, 5, mane); R(4, -14 - bob, 4, 4, mane); }
    // tail
    const sw = Math.round(Math.sin((t || 0) * 2.2 + y) * 1.2); R(-14 + (sw > 0 ? 0 : -1), -16 - bob, 2, 9, mane); R(-15 + sw, -9 - bob, 2, 3, mane);
    // neck and head (the head nods down to graze now and then when it stands)
    const graze = !mv && !o.rider && Math.sin((t || 0) * 0.5 + x * 3) > 0.75 ? 1 : 0;
    for (let i = 0; i < 8; i++) { R(7 + Math.round(i * 0.7), -18 - bob - (graze ? Math.round(i * 0.4) : i), 5, 2, body); R(6 + Math.round(i * 0.7), -19 - bob - (graze ? Math.round(i * 0.4) : i), 2, 2, mane); }
    const hy = graze ? -22 - bob + 9 : -29 - bob, hx = graze ? 13 : 12;
    R(hx, hy, 7, 4, body); R(hx + 5, hy + 1, 3, 4, C[2] === 1 ? 0xe8e2d4 : lt); R(hx + 7, hy + 4, 1, 1, 0x2a2420); R(hx + 3, hy + 1, 1, 1, 0x1a1410); R(hx, hy - 2, 1, 2, body); R(hx + 2, hy - 2, 1, 2, dk); R(hx - 1, hy, 2, 2, mane);
    if (o.saddle || o.rider) { R(-4, -19 - bob, 9, 2, o.cloth || 0xa82a2e); R(-3, -20 - bob, 7, 1, 0x5a3a24); R(-5, -17 - bob, 11, 1, o.trim || 0xd9a83a); R(0, -17 - bob, 1, 5, 0x3a2a20); }
    if (o.rein || o.rider) for (let i = 0; i < 6; i++) R(5 + i, -20 - bob - Math.round(i * 0.9), 1, 1, 0x3a2a20, 0.05);
    return { top: sy - 30 - bob, seat: 0.62 + bob / 40 };
  }
  const HORSES = [['Barley', 'dun', 'Barley. Steady as a church, and about as fast.'], ['Pepper', 'grey', 'Pepper. Bites pages. Has never bitten a king, that anybody saw.'], ['Russet', 'chestnut', 'Russet. Ser Isolde\'s favourite, and knows it.'], ['Old Thunder', 'black', 'Old Thunder. Carried the king home from Harkness. Deaf as a post now.'], ['Magpie', 'piebald', 'Magpie. The prince feeds her apples she is not supposed to have.']];

  const api = { all, horse, HORSES, COATS, get: n => { const id = idOf(n), r = ROSTER.find(r => r.id === id); return r ? view(r) : null; }, fit, max, pick, picked, down, heal, laidUp, laid,
    arms, has, unlock, fresh, seen, drilled, take, carried, name: id => NAMES[id] || id, id: wid, NAMES, SCHEDULE, HOW, MOUNTED, ROSTER,
    mounted, ride, report, last: () => st().last || null };
  try { arms(); } catch (e) { }
  return api;
})();
window.Squad = Squad;
