'use strict';
/*
 * The railroad (docs/DESIGN.md 21): the king's day is a row of phases, one thing at a time.  Global `Phase`.
 *
 *   wake 06:00 · breakfast 07:00 · court 08:00 · freeA 10:30 · brief 13:00 · prepare 13:00 · ride 13:30 ·
 *   debrief 17:00 · freeB 17:30 · supper 19:00 · night 21:00 · sleep 22:00
 *   A battle day is: wake, breakfast, court (the council of war), prepare (arming), ride (the march, to war.html),
 *   debrief, supper, night, sleep.  A day with no ride leaves out brief, prepare, ride and debrief.
 *
 * The clock does not run.  It is set when a phase begins (Game.setClock) and stays there; needs do not decay.
 * At the end of a phase the Chamberlain (Wilf, once Ambrose is gone) asks "ready?" in a bubble; a yes begins the next
 * phase, whose one line on the strip says where to walk, and the arrow (Advisor.now().to) points there.  Arriving and
 * standing still begins the phase's business: the old systems (Alys, the family table, the staged court, the gate
 * card, the bed) are the bodies of the phases, unchanged.
 *
 * FOR OTHER FILES
 *   Phase.cur()                     the id of the phase now
 *   Phase.day()                     the day
 *   Phase.row()                     today's phases, in order
 *   Phase.next()                    begin the next phase now (no question asked)
 *   Phase.go(id)                    begin a named phase now
 *   Phase.on(fn(id, prev))          told whenever a phase begins
 *   Phase.provide(fn(period, day))  offers for a free period: period is 'freeA' | 'freeB' | 'night'; return an array of
 *                                   { id, tier: 'plot'|'family'|'people'|'event'|'activity', title, who, where, blurb, run(done) }
 *                                   Extras, all optional:
 *                                     where     a place the arrow can lead to ({ area, x, y, z, label }, x y z optional; or 'train', 'bath', 'map', 'town', 'area:N2',
 *                                               'person:Queen Elinor', { a, x, y, z, r, label }) or plain words.  With a
 *                                               place, the king walks there and run(done) is called when he arrives;
 *                                               with plain words (or nothing) run(done) is called at once.
 *                                     at        the place, when `where` is to stay plain words
 *                                     line      the strip's line while it runs (text, or a function)
 *                                     resume(done)  called instead of run when the page was reloaded in the middle
 *                                               (a lesson or a ride on another page); without it the offer just ends
 *                                     keep      true: finishing it does not strike it off for the day
 *                                   done(false) ends it without striking it off.  Each offer is taken once a day.
 *   Phase.brief(fn(day))            the news before the ride.  Return null, or lines [[who, text, extras], ...], or a scene
 *                                   { who, nodes }, or the id of a GameData.SCENES scene, or { lines | scene, mission: id },
 *                                   or { run(done), mission }.  `mission` names today's ride (else the newest promise at
 *                                   court, else the table below).  The first provider to answer wins.
 *   Phase.debrief(fn(day, result))  the same, for coming home: result is { mission, outcome } or { battle, outcome }
 *   Phase.mealTalk(fn(meal, day))   lines for the family table: meal is 'breakfast' (supper is Life.supper)
 *   Phase.mission()                 today's ride (an id), once the brief has named it
 *   Phase.doing(id)                 true while that offer is the one in hand
 *   Phase.active()                  false when window.PHASE_OFF is set: the old life-sim flow, kept on standby
 *
 * State: Game.S.phase = { id, done: {}, st, day, battle, mission, rode, act, shown }.
 */
const Phase = (function () {
  const AMB = 'Ambrose Thistlewood', REED = 'Master Lorcan Reed', Q = 'Queen Elinor', TAM = 'Prince Tam', WREN = 'Princess Wren';
  const S = () => Game.S, api = () => Castle.api, UI = GameUI, D = GameData;
  const active = () => Game.railroad();
  const ADV = () => (typeof Advisor !== 'undefined' && Advisor.ready ? Advisor : null);
  const LIFE = () => { try { return Life; } catch (e) { return null; } }, STAFF = () => { try { return GameStaff; } catch (e) { return null; } };
  const PREP = () => { try { return Prep; } catch (e) { return null; } }, DRILL = () => { try { return Drill; } catch (e) { return null; } };
  const gone = () => { const a = ADV(); return !!(a && a.gone()); };
  const CH = () => gone() ? 'Wilf' : AMB;
  const has = id => !!(D.SCENES && D.SCENES[id]);

  /* ---------------- the row ---------------- */
  const DEF = {
    wake: { name: 'Morning', shown: '06:00', min: 360 },
    breakfast: { name: 'Breakfast', shown: '07:00', min: 444 },          // (the household's own clock stands a little later than the one shown, so that the hall is at table)
    court: { name: 'Court', shown: '08:00', min: 495 },
    freeA: { name: 'Free time', shown: '10:30', min: 666 },
    brief: { name: 'The news', shown: '13:00', min: 780 },
    prepare: { name: 'Making ready', shown: '13:00', min: 786 },
    ride: { name: 'The ride', shown: '13:30', min: 810 },
    debrief: { name: 'Home', shown: '17:00', min: 1020 },
    freeB: { name: 'Free time', shown: '17:30', min: 1032 },
    supper: { name: 'Supper', shown: '19:00', min: 1140 },
    night: { name: 'Night', shown: '21:00', min: 1260 },
    sleep: { name: 'Bed', shown: '22:00', min: 1320 },
  };
  const ROW = ['wake', 'breakfast', 'court', 'freeA', 'brief', 'prepare', 'ride', 'debrief', 'freeB', 'supper', 'night', 'sleep'];
  const BATTLE = ['wake', 'breakfast', 'court', 'prepare', 'ride', 'debrief', 'supper', 'night', 'sleep'];
  const NORIDE = ['wake', 'breakfast', 'court', 'freeA', 'freeB', 'supper', 'night', 'sleep'];
  const P = () => { const s = S(); if (!s.phase || !s.phase.id || !DEF[s.phase.id]) s.phase = { id: 'wake', done: {} }; if (!s.phase.done) s.phase.done = {}; return s.phase; };
  const row = () => { const p = P(); return p.battle ? BATTLE : p.noride ? NORIDE : ROW; };
  const idx = id => ROW.indexOf(id);
  const name = id => { const p = P(); return p.battle ? ({ court: 'Council of war', prepare: 'Arming', ride: 'The march', debrief: 'After the battle' })[id] || DEF[id].name : DEF[id].name; };
  const subs = [], offerers = [], briefers = [], debriefers = [], talkers = [];
  const emit = (id, prev) => { for (const f of subs) try { f(id, prev); } catch (e) { console.error(e); } };
  let latch = false, running = null, prepOn = false, watch = null, posed = null, lastTap = 0;

  // the rides of the month, for a day on which neither the story nor the court has named one (ids of adventure.js)
  const RIDES = { 1: ['orchard-boar', 'Pigs in the orchard at Appleby', 'Goodwife Annet of Appleby'], 2: ['wrens-fever', 'Feverwort for the princess', 'Master Reed, physician'], 3: ['matter-of-honour', 'A matter of honour, apparently', 'Ser Lambert Vane, of the eastern marches'],
    4: ['fold-wolves', 'Wolves in the fold', 'Old Hob, shepherd of Harrow Moor'], 5: ['ford-toll', 'The men at the ford', 'Wat Millward, miller'], 6: ['wool-cart', 'Twelve bales to Underwall', 'the Weavers\' Guild of Underwall'],
    8: ['thanes-hunt', 'The Thane\'s hunt', 'Thane Brannoc of the Skarn, by custom'], 9: ['tally-at-thornby', 'The Tally comes to Thornby', 'a boy from Thornby, who ran all night'], 10: ['saltmere-ford', 'Sea-green at the ford', 'Ser Corwin Hale, who counted them'],
    11: ['night-watch', 'The Broken Watch', 'Ser Bryn Oakes'], 12: ['survey-party', 'The survey party', 'Edith Colley, of the mine cottages'], 13: ['quarry-brands', 'The branding iron', 'a stonecutter\'s wife, at the postern gate'],
    15: ['thornby-burning', 'Thornby burning', 'the beacon at Thornby'], 16: ['princes-first-ride', 'The prince\'s first ride', 'Prince Tam, at breakfast, at length'], 17: ['fen-column', 'The Fen road', 'the warden of the eastern fens'],
    18: ['bear-at-mill', 'The miller\'s new tenant', 'Wat Millward, miller, from up a tree'], 19: ['granary', 'The granary at Appleby', 'Goodwife Annet, by lantern'], 20: ['league-champion', 'The champion of the League', 'a herald in grey, under a flag of truce'],
    22: ['snow-on-greywall', 'Snow on Greywall', 'the drovers of the Rest'], 23: ['the-prince-and-the-boar', 'The prince and the boar', 'Prince Tam, who has been practising'], 24: ['tally-ledger', 'The ledger', 'Osbert Pell, collector of taxes, of all people'],
    25: ['wards-road', 'The wards\' road', 'the ledger'], 26: ['back-to-back', 'Back to back', 'Ser Isolde Marrin, slightly out of breath'], 27: ['seized-grain', 'What the workings hold', 'Gilda Marsh, charcoal burner'],
    29: ['royal-hart', 'The hart in the snow', 'the cooks of Harrow Keep'], 30: ['holt-at-the-ford', 'The line at the ford', 'the council, standing'] };
  const rideOf = id => { for (const d in RIDES) if (RIDES[d][0] === id) return RIDES[d]; return null; };
  const title = id => { const n = UI.missionName(id), r = rideOf(id); return n !== id.replace(/-/g, ' ') ? n : r ? r[1] : n.charAt(0).toUpperCase() + n.slice(1); };

  /* ---------------- beginning a phase ---------------- */
  function go(id) {
    if (!DEF[id]) return; const p = P(), prev = p.id; p.id = id; p.st = ''; delete p.ask; latch = false; watch = null;
    if (id === 'supper') p.meals0 = S().today.meals;
    if (id === 'court' && !p.battle && !window.COURT_FULL) Game.setClock(450, '07:30');      // the hall is still empty: he sits and watches it fill (game_court.js moves the clock to eight)
    else Game.setClock(DEF[id].min, DEF[id].shown);
    family(); refresh();
    Game.save(); emit(id, prev); if (UI.music) UI.music(); UI.hud();
  }
  const refresh = () => { const st = STAFF(); try { if (st && st.refresh && api() && api().cur() && !UI.isTown(api().cur().id)) st.refresh(); } catch (e) { console.error(e); } };
  function next() { const p = P(), r = row(); let i = r.indexOf(p.id); if (i < 0) { i = -1; for (let k = 0; k < r.length; k++) if (idx(r[k]) <= idx(p.id)) i = k; } go(r[Math.min(i + 1, r.length - 1)]); }
  function startDay() {
    const p = P(), s = S(), d = s.day, n = Game.battleNo(); p.day = d; p.st = '';
    p.battle = d % 7 === 0 && d <= 28 && !s.flags['battle' + n] ? n : 0;
    if (p.battle) try { const q = SQ(); if (q && q.laidUp) for (const l of q.laidUp()) q.heal(l.id); } catch (e) { console.error(e); }      // nobody lies abed on the day of a battle: the council and the line want them (Master Reed is overruled)
    if (p.id === 'wake') Game.setClock(DEF.wake.min, DEF.wake.shown); else if (!p.shown) Game.setClock(DEF[p.id].min, DEF[p.id].shown);
    family(); Game.save(); emit(p.id, 'sleep');
  }

  /* ---------------- the family at table ---------------- */
  const HALL_DAYS = { 2: 1, 9: 1, 16: 1, 23: 1 };
  const bfHall = () => { const p = P(), d = S().day; return !!(p.battle || HALL_DAYS[d]) && !(d === 1 && has('breakfast1')); };
  const wrenIll = () => { const d = S().day; return d === 2 || (d === 3 && has('feverbreaks') && !UI.sceneSeen('feverbreaks')); };
  const bfDone = () => { const d = S().day; return d === 1 && has('breakfast1') ? UI.sceneSeen('breakfast1') : !!P().done.breakfast; };
  function family() {
    const st = STAFF(); if (!st || !st.over || !api() || !api().cur()) return; const p = P(), bf = (p.id === 'wake' || p.id === 'breakfast') && !bfDone();
    try {
      const a = ADV(); if (a && a.restage) a.restage();              // the sick princess keeps her bed first, so that nobody lays her a place
      if (bf && !bfHall()) st.breakfast(true); else st.breakfast(false);
      if (bf && bfHall()) { const seats = [[Q, 'w0.hq'], [TAM, 'w0.h3'], [WREN, 'w0.h2']]; for (const [n, k] of seats) if (!(n === WREN && wrenIll()) && st.places[k]) st.over(n, { t0: 5.6, t1: 8.2, k, act: 'at breakfast at the high table', bfast: true }); }
    } catch (e) { console.error(e); }
  }
  function sit(hall, chair) {
    const K = api().K(), sol = window.GameBeds && window.GameBeds.solar, st = STAFF(), q = hall ? st && st.places['w0.hk'] : sol && api().cur().id === sol.area && sol.chairs && (sol.chairs[chair || 0] || sol.chairs[0]); if (!q) return;
    K.path = null; K.hold = null; posed = { x: K.x, y: K.y, z: K.z }; K.x = q.x; K.y = q.y; K.z = q.sit; K.p.sit = true; K.p.fx = q.fx; K.p.fy = q.fy; K.p.moving = false;
  }
  function stand() { if (!posed) return; const K = api().K(), q = posed; posed = null; K.p.sit = false; const n = api().nearest(q.x, q.y, q.z, 2); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } }
  const TALK = [
    [[TAM, 'Ser Wat says a soldier eats whatever is put in front of him. So I am eating Wren\'s egg.'], [WREN, 'It was put in front of me. That is the whole of my case.'], [Q, 'Give your sister her egg, and your father his peace. He has a court to face.']],
    [[WREN, 'Brother Oswin let me read the roll for today. It is mostly geese again.'], [TAM, 'I would rule for the geese.'], [Q, 'Then it is as well your father has the chair. Eat, Edric. The geese will keep.']],
    [[Q, 'Ada slept the whole night through.'], [TAM, 'I did not. Somebody was singing to her at four.'], [Q, 'That was your father. We do not mention his singing. We are grateful for it and we do not mention it.']],
    [[TAM, 'Can I come to court? I would stand very still.'], [WREN, 'You have never stood still. I have kept a record.'], [Q, 'Lessons first, both of you. The kingdom will still be there at noon. It always is.']],
    [[WREN, 'I counted the steps from the nursery to this table. A hundred and four.'], [TAM, 'A hundred and one. I jump the last three.'], [Q, 'And your father takes them one at a time, like a king. More bread, my love?']],
    [[Q, 'You were talking in your sleep again. Marching orders.'], [TAM, 'Did anybody march?'], [Q, 'Alys says the laundry very nearly did. Eat your porridge, both of you.']],
  ];
  function tableTalk(d, hall) {
    for (const f of talkers) { let r = null; try { r = f('breakfast', d); } catch (e) { console.error(e); } if (r && r.length) return r; }
    const p = P();
    if (p.battle) return [['', hall ? 'The high table. Below it the hall eats fast and quietly, in harness.' : 'The round table, and nobody saying the word.'], [Q, 'Eat. All of it. I will not send you to a battle on an empty stomach; I have that much say in the war.'], [TAM, 'I polished your helmet. Alys said I might. Mostly I polished it.'], [Q, 'Come back, Edric. That is the whole of my counsel of war.']];
    if (d === 2) return [['', 'The high table, and the household below it pretending not to watch. Wren\'s place is laid, and empty.'],
      [Q, 'Wren has a fever. It came on in the night. Master Reed is with her, and Dame Ottilie, and so was I until an hour ago.'], [TAM, 'She told me to guard her bread. I am guarding it.'],
      [Q, 'Reed says it is the river fever, the same that had you. He is trying willow bark. Hold your court, Edric. If he needs you he will say so.', { options: [
        { t: 'I will go up to her now.', tone: 'kind', to: { speaker: Q, say: 'She is asleep at last, and you would wake her to feel better yourself. Eat. Then be king for a morning.', to: 'bf_end' } },
        { t: 'Then Reed has whatever he asks for.', tone: 'soldierly', to: { speaker: Q, say: 'He knows. I told him so before you could. Eat, my love.', to: 'bf_end' } },
        { t: 'How bad is it?', tone: 'fair', to: { speaker: Q, say: 'Hot, and cross, and asking for the treaty rolls. I am taking the last part as a good sign.', to: 'bf_end' } }] }],
      ['', 'You eat, because twenty years taught you to eat when there is food. Tam finishes the guarded bread, for safekeeping.', { key: 'bf_end' }]];
    if (d === 3 && wrenIll()) return [['', 'The round table, laid for five. One stool is still empty.'], [Q, 'The fever broke before dawn. She is asleep: properly asleep, with her mouth open. Reed has not left her.'], [TAM, 'I am to say she wants her book. I am not to say which. She says you will know.'], [Q, 'Go and sit with her when the court is done. This morning she will sleep through a father.']];
    const ex = TALK[(d * 3 + 1) % TALK.length];
    return [['', hall ? 'The high table, with the household at the trestles below. The family has kept your chair.' : 'The round table in the solar, laid for five. No herald, no steward.']].concat(ex);
  }
  // breakfast with the family, where it is laid (from day 2; day 1 is the story's own scene, breakfast1)
  function meal() {
    const p = P(), s = S(), d = s.day; if (p.id !== 'breakfast' || bfDone() || UI.isOpen()) return false;
    if (d === 1 && has('breakfast1')) { UI.scene('breakfast1'); return true; }
    const hall = bfHall(); sit(hall); p.st = 'in';
    const L = tableTalk(d, hall), nodes = {}; L.forEach((q, i) => { const ex = q[2] || {}, k = ex.key || (i ? 'l' + i : 'start'), nx = L[i + 1]; nodes[k] = Object.assign({ speaker: q[0] || '', say: q[1], to: nx ? (nx[2] && nx[2].key) || 'l' + (i + 1) : undefined }, ex); });
    UI.scene('ph_breakfast', () => {
      stand(); Game.apply({ hunger: 45, spirits: 6, xp: 3 }); s.today.meals++; const lf = LIFE(); try { if (lf) lf.state().today.breakfast = 'eaten'; } catch (e) { }
      if (d === 2) { s.flags.wren_fever = true; s.seen['sc:sickroom'] = d; s.seen['sc:wren_night'] = d; }      // the dawn summons and the nursery errand are kept on standby: the news is told here
      p.done.breakfast = 1; p.st = ''; UI.react('meal', { title: 'Breakfast' }); family(); refresh(); Game.save(); UI.hud();
    }, { who: Q, nodes });
    return true;
  }

  /* ---------------- "ready?" ---------------- */
  const pickOf = (a, k) => a[(S().day * 3 + (k || 0)) % a.length];
  function ready(nx) {
    const p = P(), d = S().day, g = gone(), hall = bfHall(), kind = tonight();
    const W = t => ({ text: 'He wrote it down for every day, Your Grace. It says: ' + t + ' And then it says I\'m to ask if you\'re ready.', yes: 'Ready, Wilf', no: 'A moment', short: '' });
    if (nx === 'breakfast') { if (g) return Object.assign(W('breakfast, with the family.'), { short: 'breakfast' });
      const day = p.battle ? 'There were horns before light. Eat first: I never knew a battle that would not wait for an egg.' : d === 2 ? 'The Queen was up half the night. She will tell you why herself.' : pickOf(['Nothing is on fire. I looked.', 'The bread is warm and so, for once, is the keep.', 'The roll is short and the eggs are not.', 'A quiet night. I distrust it, and I am enjoying it.']);
      return { text: 'Good morning, sire. ' + day + ' Breakfast is ' + (hall ? 'in the Great Hall today, the family at the high table' : 'laid in the solar, with the family') + '. Shall we?', yes: 'To breakfast', no: 'A moment, Brose', short: 'breakfast' }; }
    if (nx === 'court') { if (g) return Object.assign(W(p.battle ? 'the council of war, in the throne room.' : 'court, in the throne room.'), { short: p.battle ? 'the council of war' : 'court' });
      return p.battle ? { text: 'The captains are gathering in the throne room, sire. No petitioners today: only the muster. Ready for the council of war?', yes: 'To the council', no: 'A moment', short: 'the council of war' }
        : d === 1 ? { text: 'Now the chair, sire. Three small quarrels, to get the feel of it again. Ready for court?', yes: 'To court', no: 'A moment, Brose', short: 'court' }
        : { text: pickOf(['Fed, and nobody spilled anything on a treaty.', 'That is the best part of the day done. Now the loudest.', 'Well eaten.']) + ' Lord Finch has the roll in the throne room. Ready for court, sire?', yes: 'To court', no: 'A moment', short: 'court' }; }
    if (nx === 'brief') { if (g) return Object.assign(W('there is news, and he is to hear it standing.'), { short: 'the news', yes: 'Read it, Wilf' });
      return d === 1 ? { text: 'Next I tell you what is wrong at Appleby. Then the armoury, then the horses at the gate. Shall I?', yes: 'Tell me about Appleby', no: 'A moment, Brose', short: 'the news' }
        : { text: 'That is the morning spent, and well. There is news, sire, and it wants you rather than a letter. Shall I tell it?', yes: 'Tell me', no: 'A moment', short: 'the news' }; }
    if (nx === 'prepare') { if (g) return Object.assign(W(p.battle ? 'the harness, and then the Host.' : 'the armoury, then the horses.'), { short: p.battle ? 'arming' : 'making ready' });
      return p.battle ? { text: 'The Host is drawn up, sire, and Alys has your harness on its stand. Shall we arm?', yes: 'Arm me', no: 'A moment', short: 'arming' }
        : { text: 'It wants the king himself. The armoury first, then the horses at the bailey gate. Ready, sire?', yes: 'Make ready', no: 'A moment', short: 'making ready' }; }
    if (nx === 'ride') return g ? Object.assign(W('the bailey gate.'), { short: 'the gate' }) : { text: 'Then the gate, sire. Dunstan has them saddled.', yes: 'To the gate', no: 'A moment', short: 'the gate' };
    if (nx === 'freeB') return g ? Object.assign(W('the evening is his own.'), { short: 'the evening' }) : { text: 'The evening is yours, sire. Shall I say what there is?', yes: 'Go on', no: 'A moment', short: 'the evening' };
    if (nx === 'supper') { if (g) { const fe = feastOf(); return Object.assign(W(fe && !fe.done && !p.battle ? 'supper: ' + fe.e.title.charAt(0).toLowerCase() + fe.e.title.slice(1) + '.' : 'supper, with the family.'), { short: 'supper' }); }
      const where = kind === 'family' ? 'in the solar' : 'in the Great Hall, at the high table';
      const fe = feastOf(); if (fe && !fe.done && !p.battle) { const t = 'No family table tonight, sire. ' + (fe.e.blurb || fe.e.title + '.') + ' Shall we go?'; return { text: t.length <= 190 ? t : 'No family table tonight, sire: supper is ' + fe.e.title.charAt(0).toLowerCase() + fe.e.title.slice(1) + '. Shall we go?', yes: 'To supper', no: 'A moment', short: 'supper' }; }
      return p.battle ? { text: 'Bath, bread, bed, sire, and I shall not be particular about the order. Supper is quiet tonight: the family, ' + where + '. Ready?', yes: 'To supper', no: 'A moment', short: 'supper' }
        : { text: pickOf(['Supper, sire? The family is ' + where + ', and Tam has been guarding your chair.', 'The table is laid ' + where + ', and the family with it. Shall we go up to supper?', 'That is the day\'s work, sire. Supper is ' + where + ', with the family. Ready?'], 1), yes: 'To supper', no: 'A moment', short: 'supper' }; }
    if (nx === 'sleep') return g ? Object.assign(W('bed. He underlined it.'), { short: 'bed' })
      : { text: d === 1 ? 'Bed, sire. You have been upright a whole day, and I have won a shilling by it. Ready?' : pickOf(['Bed, sire. I shall see the keep locked; I always do. Ready?', 'That is a day. Bed, sire, before it thinks of something else?', 'To bed, sire? Tomorrow has the same shape, and I shall have it ready at six.'], 2), yes: 'To bed', no: 'A moment', short: 'bed' };
    return { text: 'Shall we go on, sire?', yes: 'Go on', no: 'A moment', short: name(nx).toLowerCase() };
  }
  function ask(nx, pre) {
    const p = P(), r = ready(nx), who = CH(); let yes = false; p.st = 'asking';
    const list = (pre || []).concat([[who, r.text, { options: [{ t: r.yes, on: () => { yes = true; } }, { t: r.no || 'A moment' }] }]]);
    UI.lines('ph_ready', list, () => { if (yes) go(nx); else { p.st = 'ask'; p.ask = nx; Game.save(); UI.hud(); } });
  }

  /* ---------------- where things are ---------------- */
  const PLACE = /^(area:|person:|sc:)/;
  const spot = id => UI.SPOTS.find(q => q.id === id);
  const isPlace = w => !!w && (typeof w === 'object' || PLACE.test(w) || w === 'town' || w === 'event' || !!spot(w));
  const norm = w => w && typeof w === 'object' && w.area && !w.a ? { a: w.area, x: w.x, y: w.y, z: w.z, r: w.r || 2, label: w.label } : w;      // { area, x, y, z, label } is the lead's spelling; x, y, z may be left out
  const targetOf = o => norm(o.at) || (isPlace(o.where) ? norm(o.where) : null);
  function resolved(t) { const a = ADV(); if (!a || !t) return null; const r = a.resolve(t); if (!r) return null; if (r.dyn) { const q = r.dyn(); if (!q) return null; Object.assign(r, q); } return r; }
  function arrived(t) {
    const A = api(), cur = A.cur(), K = A.K(), r = resolved(t); if (!r || !cur) return false;
    if (r.a === 'market' ? !UI.isTown(cur.id) : cur.id !== r.a) return false; if (r.x === undefined) return true; if (K.path || K.hold) return false;
    const n = r.spot ? (A.nearest(r.x, r.y, r.z, 2.5) || [r.x, r.y, r.z]) : [r.x, r.y, r.z || 0];
    return Math.hypot(K.x - n[0], K.y - n[1]) < (r.spot ? r.spot.r : r.r || 2.4) && Math.abs(K.z - n[2]) < 1.3;
  }
  // arriving and standing still begins the business of the place, once; walking off and coming back begins it again
  function onArrive(t, fn) { if (!arrived(t)) { latch = false; return; } if (latch) return; latch = true; fn(); }
  const whereOf = o => { if (o.whereText) return o.whereText; const t = targetOf(o); if (!t) return typeof o.where === 'string' ? o.where : ''; const sp = typeof t === 'string' && spot(t); if (sp) return sp.where || sp.name || ''; const r = resolved(t), ar = r && Castle.areas[r.a], an = ar ? String(ar.short || ar.name || '').replace(/^.*?: /, '') : ''; return r ? (r.label && r.label !== o.title ? r.label : an) : ''; };

  /* ---------------- free periods ---------------- */
  const TIER = { plot: 'the war', family: 'family', people: 'the people', event: 'today', activity: '' }, ORDER = ['event', 'plot', 'family', 'people', 'activity'];
  function all(period) {
    const d = S().day; let out = [];
    for (const f of offerers) { let r = null; try { r = f(period, d); } catch (e) { console.error(e); } for (const o of [].concat(r || [])) if (o && o.id && !out.some(q => q.id === o.id)) out.push(o); }
    if (d === 1 && period === 'freeA') out = out.filter(o => o.id === 'lesson1');      // the first morning has one thing in it
    out = out.filter(o => !o.supper);                                                  // an event that is the evening's meal is the supper phase itself (feastOf), not something to do before supper as well
    { const st = STOR(); if (st && st.EVENTS && st.EVENTS.some(e => e.day === d && e.period === period && !e.supper)) out = out.filter(o => !/^ev:/.test(o.id)); }      // one event to an hour: the dressed one (Stories) stands in for the old card of the same day (game_events.js), before and after it is taken
    return out;
  }
  function collect(period) {
    const p = P(), list = all(period).filter(o => !p.done[o.id]).sort((a, b) => ORDER.indexOf(a.tier || 'activity') - ORDER.indexOf(b.tier || 'activity'));
    const main = list.filter(o => (o.tier || 'activity') !== 'activity').slice(0, 4), acts = list.filter(o => (o.tier || 'activity') === 'activity');
    // four at most.  One standing activity; two when a mini-game is due this hour (game_minis.js), the mini beside the bath or the
    // practice and not behind them; all standing ones when nothing else is on
    const mini = acts.find(o => /^mini:/.test(o.id)), other = acts.find(o => o !== mini), two = mini && other ? [other, mini] : acts.slice(0, 1);
    return main.length ? main.slice(0, 4 - two.length).concat(two) : (mini ? [mini] : []).concat(acts.filter(o => o !== mini)).slice(0, 4);

  }
  const hasRide = () => { const p = P(); return !p.battle && !p.noride && !!todayRide(false); };
  const after = period => period === 'freeA' ? (hasRide() ? 'brief' : 'freeB') : period === 'freeB' ? 'supper' : 'sleep';
  const INTRO = (period, d) => {
    if (gone()) return [period === 'night' ? 'He left a page for the evenings, Your Grace. It is short.' : 'It says the hour is your own, Your Grace, and that I am not to hover. I am to read you the list and then stop.'];
    if (period === 'freeA') return d === 1 ? [((ADV() && ADV().DAY1) || {}).court || 'Three rulings, and nobody threw anything. Now the training room, sire: Garrick has been sharpening things at me since dawn.', 'This hour is your own, sire. There is one like it every morning after court, and another before supper. I say what there is; you take what you like, or nothing.']
      : [pickOf(['Court is risen, sire, and this hour is free. Truly free: nothing I am about to say is owed.', 'That is the kingdom dealt with until noon. The hour is your own, sire. Here is what there is.', 'Free time, sire. Nothing below is a duty. All of it is pleasant, which I arranged.'])];
    if (period === 'freeB') return d === 1 ? ['The evening hour, sire: the second of the two I promised. Nothing is owed. Supper is after, upstairs.'] : [pickOf(['The afternoon is done and supper is not yet. This hour is yours, sire.', 'Free until supper, sire. Here is what the evening holds.', 'Nothing is due before supper, sire. I checked, and then I made sure.'], 1)];
    return [pickOf(['Before bed, sire. One or two things worth staying up for.', 'The keep is going quiet. There is this, if you want it, and bed if you do not.'], 2)];
  };
  function present(period) {
    const p = P(), d = S().day, who = CH(), key = 'intro:' + period, offers = collect(period);
    if (period === 'night' && !offers.length) return ask('sleep');
    if (!offers.length && p.done[key]) {      // everything taken: he says so, and asks
      const nx = after(period), pre = d === 1 && period === 'freeA' && !gone() ? [[who, 'That is the lesson done, sire, and the morning with it. You may go: nobody is kept after school in this keep.']] : null;
      return nx === 'freeB' ? go('freeB') : ask(nx, pre); }
    if (!p.done[key]) { p.done[key] = 1; p.st = 'asking'; Game.save(); return UI.lines('ph_free', INTRO(period, d).map(t => [who, t]), () => chooser(period, true)); }
    chooser(period, false);
  }
  function chooser(period, first) {
    const p = P(), offers = collect(period), nx = after(period), g = gone(), who = g ? 'Wilf' : 'Ambrose'; p.st = 'idle'; p.act = null; running = null; watch = null;
    if (!offers.length) { p.st = 'present'; return; }
    const ff = nx === 'brief' ? { t: 'Straight to the ride', note: 'the news first, then the armoury and the gate' } : nx === 'supper' ? { t: 'Straight to supper', note: (() => { const fe = feastOf(); return fe && !fe.done ? fe.e.title.charAt(0).toLowerCase() + fe.e.title.slice(1) : 'with the family'; })() } : nx === 'freeB' ? { t: 'On to the evening', note: 'nothing wants a king on a horse today' } : { t: 'To bed', note: 'the day is done' };
    const line = first ? (g ? 'That is all of it, Your Grace. Or none of it: he wrote that too.' : offers.length === 1 ? 'One thing today, sire. Take it, or tell me to get on.' : 'Any of them, in any order, or none. Say when you have had enough.')
      : (g ? 'Anything else, Your Grace? Or shall we get on?' : nx === 'brief' ? 'Anything else, sire, or shall we see about the ride?' : nx === 'supper' ? 'Anything else, sire, or shall we go up to supper?' : nx === 'sleep' ? 'Anything else, sire, or bed?' : 'Anything else, sire, or shall we get on?');
    UI.card({ kicker: 'Day ' + S().day + ' · ' + (period === 'freeA' ? 'the morning is yours' : period === 'freeB' ? 'the evening is yours' : 'before bed'), title: period === 'night' ? 'Before bed' : 'Free time', cls: 'ledger', advice: [[who, line]],
      options: offers.map(o => ({ t: o.title, note: [Array.isArray(o.who) ? o.who.slice(0, 3).join(', ') + (o.who.length > 3 ? ' and others' : '') : o.who, whereOf(o), o.blurb].filter((x, i, l) => x && l.indexOf(x) === i).join(' · '), badge: TIER[o.tier] || '', on: () => take(o) }))
        .concat([{ t: ff.t, note: ff.note, on: () => { if (nx === 'brief' || nx === 'freeB') go(nx); else if (nx === 'supper') go('supper'); else go('sleep'); } }, { t: 'Let me walk about first', quiet: true, on: () => { UI.hud(); } }]) });
  }
  function take(o) { const p = P(); p.act = { id: o.id, st: 'go', period: p.id }; p.st = 'act'; latch = false; Game.save(); UI.hud(); if (!targetOf(o)) begin(o); }
  function begin(o) {
    const p = P(); if (!p.act) return; p.act.st = 'in'; running = o.id; Game.save(); UI.hud();
    try { o.run(ok => finish(o, ok)); } catch (e) { console.error(e); finish(o, false); }
  }
  function finish(o, ok) { const p = P(); if (!p.act || p.act.id !== o.id) return; if (ok !== false && !o.keep) p.done[o.id] = 1; p.act = null; running = null; watch = null; p.st = 'present'; Game.save(); UI.hud(); }
  const offerNow = () => { const p = P(); return p.act ? all(p.act.period || p.id).find(o => o.id === p.act.id) || null : null; };
  // "done when the cards are shut": for the bodies that are a card or two (the bath, the red box, the map)
  const whenShut = (done, cond) => { let n = 0; watch = () => { if (cond && !cond()) { n = 0; return; } if (++n >= 3) { watch = null; done(); } }; };

  /* the standing activities, so that an hour is never empty (docs/DESIGN.md 21.2, tier 7); the stories add theirs through the same door */
  const writs = () => (D.WRITS || []).filter(w => !S().seen['w:' + w.id]).length;
  const drillIdle = () => { const dr = DRILL(); try { return !dr || !dr.state || !dr.state().phase; } catch (e) { return true; } };
  function trainOffer(id, ttl, who, blurb, okFn) {
    const end = done => whenShut(() => done(okFn ? okFn() : true), () => drillIdle() && !S().seen.drillBack);
    return { id, tier: 'activity', title: ttl, who, where: 'train', blurb, line: 'The training room · Garrick has the rack', run: done => { UI.useSpot('train'); end(done); }, resume: done => end(done) };
  }
  offerers.push((period, d) => {
    if (period === 'night') return []; const s = S(), out = [], g = gone();
    if (d === 1 && period === 'freeA') return [trainOffer('lesson1', 'A turn with the greatsword', 'Hale Garrick and Ser Bryn', 'Garrick has your sword down from the rack', () => !!s.seen.drill1)];
    const practice = trainOffer('practice', 'Weapons practice', 'Hale Garrick', 'a lesson at the rack');
    const bath = { id: 'bath:' + period, tier: 'activity', title: 'A bath', who: 'Greta Voss', where: 'bath', blurb: s.needs.clean < 45 ? 'the court would thank you' : 'the water is hot', run: done => { UI.useSpot('bath'); whenShut(done); } };
    const town = { id: 'town', tier: 'activity', title: 'A walk in the town', who: 'Underwall', where: 'town', blurb: 'out by the east gate', line: 'Walk about Underwall as long as you like · the east gate takes you home', run: done => { whenShut(done, () => !UI.isTown(api().cur().id)); } };
    const box = { id: 'redbox', tier: 'activity', title: 'The red box', who: g ? 'Wilf' : 'Wilf, the page', whereText: 'here, on the nearest flat thing', blurb: writs() + ' for your hand', run: done => { UI.redBox(); whenShut(done); } };
    const map = { id: 'map', tier: 'activity', title: 'The map table', who: 'the neighbours', where: 'map', blurb: 'a letter, a gift or an envoy', run: done => { UI.useSpot('map'); whenShut(done); } };
    if (period === 'freeA') { if (d >= 2 && writs() && !s.today.box) out.push(box); out.push(practice); if (d >= 2) out.push(town); if (d >= 4) out.push(map); out.push(bath); }
    else { if (d > 1 || s.needs.clean < 60) out.push(bath); if (d >= 2) out.push(town); if (d > 1) out.push(practice); if (d >= 4) out.push(map); if (d === 1 && !out.length) out.push(bath); }
    return out;
  });
  /* the story's scenes that used to wait about the castle with a marker (GameData.SCENE_AT): each is now an offer in a free hour */
  const HELD = { breakfast1: 1, sickroom: 1, wren_night: 1, wren_sickroom: 1, supper4: 1 };      // (supper4 is the family supper of day 4 itself: suppScene)
  offerers.push((period, d) => {
    const out = [], s = S();
    for (const q of D.SCENE_AT || []) { if (q.day !== d || HELD[q.id] || !has(q.id) || UI.sceneSeen(q.id) || (q.when && !q.when(s))) continue;
      const per = (q.from || 0) >= 20 ? 'night' : (q.from || 0) >= 13 ? 'freeB' : 'freeA'; if (per !== period) continue;
      if (q.person && SQ() && SQ().laid && SQ().laid(q.person)) continue;      // carried home from a ride: no words on the wall until fit
      const fam = q.id === 'feverbreaks', who = q.person || '', to = q.person ? 'person:' + q.person : q.area ? (q.x === undefined ? 'area:' + q.area : { a: q.area, x: q.x, y: q.y, z: q.z, r: 2.4, label: q.label || 'A word' }) : null;
      out.push({ id: 'sc:' + q.id, tier: fam ? 'family' : 'plot', title: fam ? 'Sit with Wren' : q.label || (who ? 'A word with ' + who.replace(/^(Lord|Lady|Master|Mistress|Father|Brother|Ser|Dame) /, '') : 'Someone would have a word'), who: fam ? 'the nursery' : who, at: to, whereText: q.area && Castle.areas[q.area] ? (Castle.areas[q.area].short || Castle.areas[q.area].name).replace(/^.*?: /, '') : '', run: done => { if (!UI.scene(q.id, () => done())) done(false); } }); }
    return out;
  });

  /* ---------------- the ride: which, the news of it, and coming home ---------------- */
  function todayRide(set) {
    const p = P(), s = S(); if (p.mission) return p.mission; if (p.battle) return null;
    // the day's own ride first (a provider's, then the table: docs/DESIGN.md 21.5); a ride promised at court only when the day has none left
    const done = id => !!(s.missions && s.missions[id]); let m = null, tb = null;
    for (const src of ['Rides', 'Stories']) { try { const o = src === 'Rides' ? Rides : Stories; if (!tb && o && src === 'Rides' && o.missionFor) tb = o.missionFor(s.day); if (!tb && o && o.rideOf) tb = o.rideOf(s.day);      /* Rides is the one table of which ride belongs to which day */ } catch (e) { } }
    if (tb && !done(tb)) m = tb; else if (RIDES[s.day] && !done(RIDES[s.day][0])) m = RIDES[s.day][0]; else if (s.open.length) m = s.open[s.open.length - 1];
    if (set && m) p.mission = m; return m;
  }
  function play(sc, id, done) {
    if (!sc) return done(); if (typeof sc === 'string') return UI.scene(sc, done) || done(); if (Array.isArray(sc)) return UI.lines(id, sc, done);
    if (sc.run) return sc.run(done); if (sc.lines) return UI.lines(id, sc.lines, done); if (sc.scene) return play(sc.scene, id, done); if (sc.nodes) return UI.scene(id, done, sc); done();
  }
  const first = (list, a, b) => { for (const f of list) { let r = null; try { r = f(a, b); } catch (e) { console.error(e); } if (r) return r; } return null; };
  const chop = (t, max) => { const out = []; let cur = ''; for (const sn of String(t).split(/(?<=[.!?])\s+/)) { if (cur && (cur + ' ' + sn).length > max) { out.push(cur); cur = sn; } else cur = cur ? cur + ' ' + sn : sn; } if (cur) out.push(cur); return out; };
  function runBrief() {
    const p = P(), s = S(), d = s.day, who = CH(), g = gone(), sc = first(briefers, d); p.st = 'asking';
    if (sc && sc.mission) p.mission = sc.mission; const m = todayRide(true);
    if (!m) { p.noride = 1; Game.save(); return UI.lines('ph_brief', [[who, g ? 'Nothing is written for the afternoon, Your Grace. He has put: let him be.' : 'Nothing wants a king on a horse today, sire. I checked twice, and then I asked Bryn, who was disappointed.']], () => go('freeB')); }
    if (d === 2 && m === 'wrens-fever') { s.flags.wren_fever = true; s.flags.r_fever = true; }
    if (s.open.indexOf(m) < 0) Game.choose({ mission: m }); Game.save();
    if (sc) return play(sc, 'ph_brief', () => ask('prepare'));
    const W = (D.MISSION_WHY || {})[m] || (D.MISSION_WHY || {})[Game.missionPage(m)] || {}, r = rideOf(m); let pre;
    if (d === 1 && m === 'orchard-boar') pre = [[who, 'Appleby, sire. Goodwife Annet\'s orchard has pigs in it: wild ones, with tusks, and a temper about the windfalls.'], [who, 'A small matter. A king is mostly small matters, attended to. Ser Bryn rides with you, and has promised me in writing that you will be home for supper.']];
    else if (m === 'wrens-fever') pre = [[who, 'Master Reed has been to me, sire. The willow bark has not held. He will not say he is worried, so I shall say it for him.'], [who, 'One thing breaks the river fever: white feverwort, picked and steeped the same day. It grows among the stones by the Broken Watch, on the high moor.'], [who, 'Nobody rides faster than a father. Ser Wat goes with you; he asked before I could tell him to.']];
    else { pre = [[who, g ? 'A rider came, Your Grace. I\'m to read it out and not have opinions.' : 'News, sire' + (W.asks ? ', by way of ' + String(W.asks).replace(/[.;]\s*$/, '').replace(/^[A-Z]/, c => /^(A|The|An) /.test(W.asks) ? c.toLowerCase() : c) : r ? ', by way of ' + r[2] : '') + '. ' + title(m) + '.']];
      for (const t of chop(W.why || '', 185).slice(0, 3)) pre.push([who, t]); }
    ask('prepare', pre);
  }
  function runDebrief() {
    const p = P(), s = S(), d = s.day, who = CH(), res = p.rode || {}, a = ADV(), end = () => { p.done.home = 1; if (remedy()) { p.st = ''; latch = false; Game.save(); UI.hud(); return; } p.done.debrief = 1; Game.save(); if (p.battle) ask('supper'); else go('freeB'); }; p.st = 'asking';
    // whoever was carried home is named before the evening begins (Prep.back(): told once)
    const then = () => { let l = null, sq = null; try { l = PREP() && PREP().back ? PREP().back() : null; sq = Squad; } catch (e) { }
      const down = l && l.down && sq ? l.down.map(id => { const r = sq.all().find(q => q.id === id); return r && r.until ? r : null; }).filter(Boolean) : []; if (!down.length) return end();
      const names = down.map(r => r.name).join(' and '), n = Math.max(1, down[0].until - d), till = n <= 1 ? 'morning' : n === 2 ? 'the day after tomorrow' : 'day ' + down[0].until;
      UI.lines('ph_laid', [[who, gone() ? names + (down.length > 1 ? ' were' : ' was') + ' carried in, Your Grace. Master Reed says not before ' + till + '.' : names + (down.length > 1 ? ' were' : ' was') + ' carried in, sire. Master Reed has ' + (down.length > 1 ? 'them' : 'the patient') + ' and will not let go before ' + till + '. Nobody dies of a ride in this keep.']], end); };
    const sc = first(debriefers, d, res); if (sc) return play(sc, 'ph_debrief', then);
    let lines;
    if (res.battle) { const l = a ? a.lead('battle') : ['Ambrose', 'You are home.']; lines = [[/Wilf/.test(l[0]) ? 'Wilf' : /Pike/.test(l[0]) ? 'Master Godwin Pike' : who, l[1]]]; }
    else if (d === 1 && !gone() && a && a.DAY1) lines = [[who, a.DAY1.mission]];
    else { const l = a ? a.lead('mission') : ['Ambrose', 'Home, and in one piece.'], W = (D.MISSION_WHY || {})[res.mission] || (D.MISSION_WHY || {})[Game.missionPage(res.mission || '')] || {}, aft = W.after && (res.outcome === 'success' ? W.after.success : W.after.fail);
      lines = [[/Wilf/.test(l[0]) ? 'Wilf' : who, l[1]]]; if (aft) for (const t of chop(aft, 185).slice(0, 2)) lines.push(['', t]); }
    UI.lines('ph_debrief', lines, then);
  }
  const remedy = () => { const p = P(), r = p.rode || {}; return S().day === 2 && r.mission === 'wrens-fever' && r.outcome === 'success' && has('wren_remedy') && !UI.sceneSeen('wren_remedy'); };      // the feverwort is home: he carries it up himself
  // an event that is the evening's meal (the great supper of day 3, the kitchen wedding): it takes the place of the family table
  const SQ = () => { try { return typeof Squad !== 'undefined' ? Squad : null; } catch (e) { return null; } };
  let endShown = false;
  const endDue = () => { const s = S(); return !!(s.flags.ending && !s.seen.ended && window.GameEnding && window.GameEnding.show && !document.getElementById('theend')); };
  const STOR = () => { try { return typeof Stories !== 'undefined' ? Stories : null; } catch (e) { return null; } };
  function feastOf() { const st = STOR(), d = S().day; if (!st || !st.EVENTS) return null; const e = st.EVENTS.find(q => q.day === d && q.supper); if (!e) return null;
    return { e, done: !!((S().stories || {}).done || {})[e.id], at: { a: e.area, x: e.at[0], y: e.at[1], z: e.at[2] || 0, r: 3, label: e.title } }; }
  function feasted() { const p = P(); if (p.feast) return; p.feast = 1; S().today.meals = (S().today.meals || 0) + 1; Game.apply({ hunger: 45, spirits: 6 }); Game.save(); }
  // a written scene that is the family supper of its day (GameData.SCENES['supper' + day]): played at the table, in place of the card
  const suppScene = () => { const d = S().day, id = 'supper' + d; return d > 1 && has(id) && !UI.sceneSeen(id) && tonight() === 'family' ? id : null; };
  function suppDone() { const s = S(), lf = LIFE(); s.today.meals = (s.today.meals || 0) + 1; try { if (lf) { lf.state().today.supper = 'family'; } } catch (e) { } Game.apply({ hunger: 45, spirits: 14, rest: 3, xp: 6 }); Game.save(); }
  const tonight = () => { const lf = LIFE(); try { return lf ? lf.tonight() : 'family'; } catch (e) { return 'family'; } };
  const supped = () => { const p = P(), lf = LIFE(); let s = false; try { s = !!(lf && lf.state().today.supper); } catch (e) { } return s || S().today.meals > (p.meals0 === undefined ? 99 : p.meals0); };
  const wakeDone = () => { const lf = LIFE(); try { return !lf || (lf.state().woke === S().day && !lf.morning); } catch (e) { return true; } };

  /* ---------------- the line on the strip: one thing ---------------- */
  function now() {
    const p = P(), s = S(), d = s.day, g = gone();
    if (p.st === 'ask' && p.ask) { const r = ready(p.ask); return { t: 'When you are ready for ' + (r.short || name(p.ask).toLowerCase()) + ': tap here' + (g ? '' : ', or Ambrose'), act: () => poke() }; }
    if (p.act) { const o = offerNow(); if (o) { const ln = typeof o.line === 'function' ? o.line() : o.line; return p.act.st === 'go' ? { t: o.title + (whereOf(o) ? ' · ' + whereOf(o) : ''), to: targetOf(o) } : { t: ln || o.title }; } }
    switch (p.id) {
      case 'wake': return { t: wakeDone() ? (g ? 'Wilf is at the door with the ledger' : 'Ambrose is at the door with the day') : 'Six o\'clock · Alys is at the shutters' };
      case 'breakfast': return d === 1 && has('breakfast1') ? { t: 'Breakfast with the family · the solar, through the tower door', to: 'sc:breakfast1' } : bfHall() ? { t: 'Breakfast with the family · the high table, great hall', to: 'table' } : { t: 'Breakfast with the family · the solar, top of the great tower', to: 'supper' };
      case 'court': return p.battle ? { t: 'The council of war · throne room, west range, upper floor', to: 'throne' } : d === 1 ? { t: 'Court: three small quarrels, to get the feel of the chair again · throne room', to: 'throne' } : { t: 'Hold court · throne room, west range, upper floor', to: 'throne' };
      case 'freeA': case 'freeB': case 'night': return p.st === 'idle' ? { t: (p.id === 'night' ? 'Before bed' : 'Free time') + ' · tap here' + (g ? '' : ', or Ambrose,') + ' to choose what to do', act: () => poke() } : { t: p.id === 'night' ? 'Before bed' : 'Free time: the hour is yours' };
      case 'brief': return { t: g ? 'Wilf has news' : 'Ambrose has news' };
      case 'prepare': { const pr = PREP(); let t = null; try { t = pr && pr.target ? pr.target() : null; } catch (e) { } return t ? { t: (p.battle ? 'Arm for the field' : p.mission ? title(p.mission) : 'The ride') + ' · ' + (t.label || 'make ready').toLowerCase(), to: norm(t) } : { t: p.battle ? 'Arming' : 'Making ready for the ride' }; }
      case 'ride': return p.battle ? { t: 'The Host is drawn up and wants its king · the bailey gate', to: 'gate' } : { t: (p.mission ? title(p.mission) : 'The ride') + ' · the horses are at the bailey gate', to: 'gate' };
      case 'debrief': return remedy() && p.done.home ? { t: 'Take it up to her yourself · the nursery, royal apartments', to: 'person:' + REED } : { t: 'Home' };
      case 'supper': { const fe = feastOf(); if (fe && !fe.done) { let live = false; try { const A = STOR().armed(); live = !!A && A.id === fe.e.id && A.phase === 'live'; } catch (e) { } return live ? { t: fe.e.title + ' · a word with whom you like, then Leave' } : { t: fe.e.title + ' · supper is there tonight', to: fe.at }; } const k = tonight(); return k === 'family' ? { t: 'Supper with the family · the solar, top of the great tower', to: 'supper' } : { t: (k === 'great' ? 'The great dinner' : 'Supper with the family') + ' · the high table, great hall', to: 'table' }; }
      case 'sleep': return { t: 'To bed · the royal apartments, top of the north range', to: 'bed' };
    }
    return { t: name(p.id) };
  }
  // the strip's line, or the Chamberlain, tapped: ask again, or lay the choices out again
  function poke() {
    const p = P(); if (UI.isOpen() || !active()) return false;
    if (p.st === 'ask' && p.ask) { ask(p.ask); return true; }
    if ((p.id === 'freeA' || p.id === 'freeB' || p.id === 'night') && (p.st === 'idle' || (p.act && p.act.st === 'go'))) { p.act = null; chooser(p.id, false); if (P().st === 'present') present(p.id); return true; }
    return false;
  }

  /* ---------------- the turn of the wheel: what has been done, and what follows ---------------- */
  let booted = false, stale = 0;
  function tick() {
    const p = P(), s = S(), d = s.day, A = api(); if (!A || !A.cur() || UI.isOpen() || A.busy()) return;
    if (p.day !== d) startDay();
    if (watch) { watch(); if (UI.isOpen()) return; }
    if (p.rode && idx(p.id) <= idx('ride') && (p.id !== 'wake')) return go('debrief');
    // 'asking': he is speaking, or about to (a bubble may wait for him to walk up).  Left behind by a reload, or by a scene shut from outside, it begins again.
    if (p.st === 'asking') { if (booted && ++stale < 60) return; p.st = p.ask ? 'ask' : ''; } booted = true; stale = 0;
    if (p.st === 'ask') return;
    if (p.act) { const o = offerNow(); if (!o) { p.act = null; p.st = 'present'; return; }
      if (p.act.st === 'go') { const t = targetOf(o); if (!t) return begin(o); return onArrive(t, () => begin(o)); }
      if (running !== o.id) { running = o.id; if (o.resume) { try { o.resume(ok => finish(o, ok)); } catch (e) { console.error(e); finish(o, false); } } else finish(o); }
      return; }
    switch (p.id) {
      case 'wake': {
        const lf = LIFE(); if (lf && lf.state().woke !== d) return UI.morning(); if (!wakeDone()) return;
        const a = ADV(); if (a && a.objective()) return;                       // day 1: the door, the bell and the ledger come first, as they always did
        if (d === 1 && !gone()) return ask('breakfast', [[AMB, 'One thing before the eggs, sire. Every day in this keep has the same shape, and I keep it.'], [AMB, 'Breakfast with the family. Court. An hour that is yours. After noon, whatever wants a king on a horse.'], [AMB, 'Then home, another hour of your own, supper, and bed. Nothing begins until you say so.']]);
        return ask('breakfast'); }
      case 'breakfast': if (bfDone()) return ask('court'); return onArrive(now().to, () => { if (d === 1 && has('breakfast1')) { UI.useSpot('sc:breakfast1'); if (UI.inScene()) { sit(false); sat1 = true; } } else meal(); });      /* (day 1: he takes his stool for the story's own scene too) */
      case 'court': if (s.today.court) return p.battle ? ask('prepare') : go('freeA'); return onArrive('throne', () => { let c = null; try { c = p.battle && !p.done.council && STOR() && STOR().council ? STOR().council(p.battle) : null; } catch (e) { console.error(e); }
          if (c && c.play) { p.done.council = 1; Game.save(); return c.play(() => UI.useSpot('throne')); } UI.useSpot('throne'); });      /* a battle morning: the captains speak first (Stories.council), then the sitting */
      case 'freeA': case 'freeB': case 'night': if (p.st === '' || p.st === 'present') return present(p.id); return;
      case 'brief': return runBrief();
      case 'prepare': {
        if (p.st === 'in' && prepOn) return; p.st = 'in'; prepOn = true; const pr = PREP(), done = ch => { prepOn = false; if (P().id !== 'prepare') return; if (ch === null) { P().st = 'ask'; P().ask = 'prepare'; Game.save(); return; } go('ride'); };
        if (p.battle) { if (pr && pr.arming) { try { return pr.arming(p.battle, done); } catch (e) { console.error(e); } }
          return UI.lines('ph_arm', [[gone() ? 'Wilf' : AMB, gone() ? 'Alys has it all laid out, Your Grace. She says stand still.' : 'Harness, sire. Alys has checked every strap twice, and I have checked Alys.'], ['', 'The breastplate, the gorget, the old sword. It all still fits. That is either very good news or very bad.']], done); }
        if (pr && pr.begin) { try { if (pr.active && pr.active() && pr.state().mission === p.mission) return; return pr.begin(p.mission, done); } catch (e) { console.error(e); } }
        return done(); }
      case 'ride': return onArrive('gate', () => UI.useSpot('gate'));
      case 'debrief': if (p.done.debrief) return p.battle ? ask('supper') : go('freeB'); if (!p.done.home) return runDebrief(); if (remedy()) return onArrive('person:' + REED, () => { p.st = 'asking'; UI.scene('wren_remedy', () => { p.done.debrief = 1; Game.save(); go('freeB'); }); }); p.done.debrief = 1; Game.save(); return;
      case 'supper': { const fe = feastOf(); if (fe && fe.done) { feasted(); return go('night'); } if (fe && !supped()) return onArrive(fe.at, () => { p.st = 'in'; STOR().run(fe.e.id, ok => { if (ok === false) { latch = false; return; } feasted(); if (P().id === 'supper') go('night'); }); }); }
        if (supped()) return go('night');
        { const ss = suppScene(); if (ss) return onArrive(now().to, () => { p.st = 'in'; sit(false, 4); if (!UI.scene(ss, () => { stand(); suppDone(); P().st = ''; })) { stand(); p.st = ''; UI.useSpot('supper'); } }); }
        return onArrive(now().to, () => UI.useSpot(tonight() === 'family' ? 'supper' : 'table'));
      case 'sleep':
        // the month ends where its days do: when the reckoning has been spoken (flag `ending`, the court of day 31) the last page
        // comes up at the bedside that night, not in the middle of the morning (game_ending.js waits for the row of phases)
        if (endShown && S().seen.ended) { endShown = false; latch = false; }      // "Continue the reign": now he may sleep
        if (endDue()) return onArrive('bed', () => { endShown = true; try { window.GameEnding.show(); } catch (e) { console.error(e); UI.useSpot('bed'); } });
        return onArrive('bed', () => UI.useSpot('bed'));
    }
  }
  let tk = 0, sat1 = false;
  Castle.on('update', dt => { if (sat1 && !UI.isOpen()) { sat1 = false; stand(); } if (!active()) return; tk -= dt; if (tk > 0) return; tk = 0.25; try { tick(); } catch (e) { if (!tick.err) { tick.err = 1; console.error('Phase', e); } } });
  UI.hook('enter', () => { if (active()) { family(); latch = false; } });
  Game.on('day', () => { if (active()) startDay(); });

  /* ---------------- what the other layers ask ---------------- */
  // the gate, in the ride phase: one ride, one button (or the Host).  null leaves the old card.
  function gate() {
    const p = P(), s = S(), n = Game.battleNo(), g = gone();
    if (p.id !== 'ride') return { kicker: 'The bailey gate', title: 'Nothing is saddled', body: ['Dunstan Reeve touches his cap. "Not yet, Your Grace. ' + (g ? 'Wilf has the hour written down, and it is not this one' : 'Master Thistlewood says when, and he has not said') + '."'], options: [{ t: 'Very well' }] };
    if (p.battle) return { kicker: 'The bailey gate', title: 'The Host is drawn up', body: ['Seven hundred men, and every one of them has found a reason to be looking at the gate.', '<b>They are waiting for their king.</b> On the field you walk the line as you like, say what you have to say, and give the word when you choose.'], options: [{ t: '⚔ Take the field', on: () => { Game.save(); location.href = 'war.html#' + n; } }, { t: 'Not yet', quiet: true }] };
    const id = p.mission || s.open[0]; if (!id) return null; if (s.day === 1 && s.open.length === 1) return null;      // the first day's own card
    return { kicker: 'The bailey gate', title: 'Dunstan has the horses', body: ['The horses are saddled, and whoever rides with you is already up.', '<b>' + UI.esc(title(id)) + '.</b> Home before supper.'], options: [{ t: 'Ride out', on: () => { Game.save(); location.href = 'adventure.html#' + Game.missionPage(id); } }, { t: 'Not yet', quiet: true }] };
  }
  // the ledger's page: the shape of the day
  function page(back) {
    const p = P(), r = row(), i = r.indexOf(p.id), n = now(), a = ADV();
    UI.card({ kicker: 'Day ' + S().day + ' · ' + Game.weekday(), title: 'The shape of the day', cls: 'ledger',
      body: [r.map((id, k) => (k < i ? '✓ ' : k === i ? '<b>▸ ' : '○ ') + name(id) + (k === i ? '</b>' : '')).join(' &nbsp; '), '<i>One thing at a time. Nothing begins until you say so, and nothing is timed.</i>'], advice: [[gone() ? 'Wilf, reading' : 'Ambrose', 'Now: ' + n.t + '.']],
      options: (n.to && a ? [{ t: 'Take me there', on: () => a.guide(n.to, { lead: true }) }] : n.act ? [{ t: 'Now, then', on: n.act }] : []).concat(back ? [back] : [{ t: 'That is all', quiet: true }]) });
  }
  // Ambrose tapped: he asks again, or lays the choices out again; false leaves the tap to the ledger
  const tapped = () => { if (!active()) return false; const t = performance.now(); if (t - lastTap < 300) return true; lastTap = t; return poke(); };
  const spotLabel = id => {      // which white tags the railroad allows, and what they say (undefined: not mine to say)
    const p = P(), d = S().day;
    if (id === 'throne') return p.id === 'court' && !S().today.court ? (p.battle ? 'Council of war' : 'Hold court') : null;
    if (id === 'gate') return p.id === 'ride' ? (p.battle ? 'To battle' : 'Ride out') : null;
    if (id === 'table') return p.id === 'breakfast' && bfHall() && !bfDone() ? 'Breakfast with the family' : p.id === 'supper' && tonight() !== 'family' && !supped() ? (tonight() === 'great' ? 'The great dinner' : 'Supper with the family') : 'Ask for food';
    if (id === 'supper') return p.id === 'breakfast' && !bfHall() && !bfDone() && !(d === 1 && has('breakfast1')) ? 'Breakfast with the family' : p.id === 'supper' && tonight() === 'family' && !supped() ? 'Family supper' : null;
    if (id === 'bed') return p.id === 'sleep' || p.id === 'night' ? 'To bed' : 'Rest';
    return undefined;
  };

  return { active, cur: () => P().id, day: () => S().day, row: () => row().slice(), name, next, go, now, ask, poke, tapped, gate, page, meal, spotLabel, family, DEF, RIDES, title,
    on: fn => { subs.push(fn); }, provide: fn => { offerers.push(fn); }, brief: fn => { briefers.push(fn); }, debrief: fn => { debriefers.push(fn); }, mealTalk: fn => { talkers.push(fn); },
    mission: () => P().mission || null, doing: id => { const p = P(); return !!(p.act && p.act.id === id); }, offers: period => collect(period || P().id), state: P, breakfastAt: () => bfHall() ? 'hall' : 'solar',
    holdsEnding: () => active() && P().id !== 'sleep',      // game_ending.js: under the railroad the last page waits for bed
    live: id => active() && id === 'breakfast1' && S().day === 1 && P().id === 'breakfast', sleeping: () => P().id === 'sleep' || P().id === 'night' };
})();
window.Phase = Phase;
