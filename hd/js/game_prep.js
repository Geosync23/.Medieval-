'use strict';
/* game_prep.js — preparing for a ride, in the castle (global `Prep`).  Load after game_squad.js, game_ui.js and game_staff.js.
 * docs/DESIGN.md 21.3: nobody jumps into an adventure.  The king walks to the armoury in the barracks, takes one or two weapons
 * off the wall, names who rides with him, fetches horses from the stable when the ride is a mounted one, walks to the east
 * gate of the bailey where the party is waiting, and leaves from there.
 *
 *   Prep.begin(missionId, done)   start preparing for a ride.  done(choices | null) is called as the party leaves (or if it is called off)
 *   Prep.target()                 { area, x, y, z, label } where he should walk now, or null    (for the guide arrow)
 *   Prep.state()                  { mission, step: 'armoury' | 'weapons' | 'squad' | 'stable' | 'horses' | 'gate' | 'leave' | null, weapons, party, mounted, tags }
 *   Prep.active()                 a preparation is under way
 *   Prep.cancel()                 call it off
 *   For tools: Prep.open() (do what arriving at the present place does), Prep.tap(id) (what a tap on a tag does), Prep.onGo(url) -> false to stay.
 *   Places: Prep.PLACES { armoury, stable, gate }.
 */
const Prep = (function () {
  const api = () => Castle.api, S = () => Game.S, UI = typeof GameUI !== 'undefined' ? GameUI : null;
  let STAFF = null; try { STAFF = GameStaff; } catch (e) { }
  const BK = (typeof Rooms !== 'undefined' && Rooms.BK0 && Rooms.BK0.spots) || { armoury: [66.2, 20.2], wall: [[61.9, 17.5], [63.5, 17.5], [65.1, 17.5], [66.7, 17.5], [68.3, 17.5], [69.9, 17.5]], ready: [[62.6, 20.9], [64.4, 21.2], [67.9, 21.2], [69.7, 20.9], [70.7, 19.6]] };
  const PLACES = { armoury: { area: 'BK0', x: BK.armoury[0], y: BK.armoury[1], z: 0, r: 2.6, label: 'The armoury' }, stable: { area: 'bailey', x: 79.3, y: 27.0, z: 0, r: 2.2, label: 'The horses' }, gate: { area: 'bailey', x: 82.5, y: 29.4, z: 0, r: 2.0, label: 'The east gate' } };
  const ORDER = ['whirl', 'flail', 'bow', 'hammer', 'moment', 'hook', 'pots', 'drum', 'leap', 'horde', 'bat', 'lode'];
  const GAR = 'Hale Garrick', DUN = 'Dunstan Reeve';
  const YARD = [[78.0, 25.25, 1], [79.6, 25.3, -1], [81.0, 26.5, -1]];            // horses at the rail in the yard below the Lodgings: x, y, facing
  // (the east wall and the gatehouse hide the ground right under them: the party gathers on the open cobbles before the gatehouse, where it can be seen)
  const GATEK = [[81.3, 28.0, 0.6, 0.5], [81.5, 30.4, 0.5, -0.6], [83.4, 31.0, -0.2, -1]], GATEH = [[82.6, 27.7, -1], [80.3, 29.3, 1], [82.3, 31.9, 1], [80.6, 31.4, 1]];
  const SHORT = { bryn: 'once, when you are badly hurt, he steps in front', isolde: 'her first blow on anyone lands twice as hard', wat: 'near him, blows on you land a third lighter', corwin: 'shoots their archers first; stops a man mid-swing', hob: 'passes the flask: the party mends more' };
  const pickOf = a => a[(Math.random() * a.length) | 0];

  /* what Garrick shouts as the king arms, and at the gate */
  const G_ARM = ['SIRE! Take the heavy one! They are all the heavy one, I made them properly!', 'Mind the edges, sire! I did them this morning. And again after breakfast!', 'Pick what you like, sire, they all bite! I tested them on a ham!', 'Whatever you take, bring her back! Bent is fine! Bent I can mend!'];
  const G_ARM_SICK = ['Two at most, sire! A fortnight in bed and you want the whole wall? Two!', 'Easy on the arm, sire! It was wet string a week ago. Good string now. But string!', 'Take what feels light! Nothing I make is light! Take it anyway!'];
  const G_WAR = ['Every edge in that Host went over MY stone, sire! Go and show them what it was for!', 'Harness is sound, sire! I hit it myself this morning to be sure! Go on, they are waiting!', 'Come back with her notched, sire! A notched sword is a letter home!'];
  const G_GATE = ['BRING HER BACK SHARP, SIRE! Or blunt! Blunt means you used her!', 'Go on, sire! Hit them once from me! I cannot leave the forge, I have a kettle on!', 'Ride well, sire! If the edge turns, it was the other fellow\'s fault!', 'There he goes! That is MY sword on that saddle! Tell them who made it!'];
  const G_GATE_SICK = ['Not too far, sire! First week on your feet! Ser Bryn, you bring him back or I melt your helmet!', 'Look at him! Upright AND armed! I said so! I said a fever would not do it!'];
  const DUNSAY = ['They are fed and they are bored, Your Grace. Take your pick.', 'Saddled since noon, Your Grace. Mind Pepper. He has opinions.', 'Good legs on all of them, Your Grace. Better than mine.'];

  const css = document.createElement('style');
  css.textContent = '#prep{position:fixed;left:0;top:0;width:0;height:0;z-index:36;display:none}#prep.on{display:block}' +
    '#prep button{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;font:600 13px Georgia,serif;color:#2a1c10;background:#f0e2c0;border:2px solid #7a5a2c;border-radius:9px;padding:6px 9px;min-height:36px;box-shadow:0 3px 0 #5a4020,0 6px 14px rgba(0,0,0,.45);-webkit-tap-highlight-color:transparent}' +
    '#prep button.sel{background:#c9a04a;border-color:#3a2810;box-shadow:0 3px 0 #3a2810,0 0 0 3px rgba(255,226,122,.55)}#prep button.sel::after{content:" \\2713"}' +
    '#prep .pbot button.who{font-size:14px;padding:5px 12px;text-align:left;line-height:1.15;width:min(340px,92vw);min-height:42px;white-space:normal}#prep .pbot{gap:6px}#prep button.who i{display:block;font-style:normal;font-weight:400;font-size:11px;color:#6a4a20}#prep button.fixed{pointer-events:none}' +
    '#prep .lead{position:absolute;width:2px;background:rgba(240,226,192,.75);transform-origin:top center;pointer-events:none}' +
    '#prep .ptop{max-width:92vw;text-align:center;font:italic 14px Georgia,serif;color:#f4e8c8;text-shadow:0 1px 2px #000,0 0 8px #000;pointer-events:none}' +
    '#prep .ptop b{display:block;font:700 16px Georgia,serif;font-style:normal;letter-spacing:.3px}' +
    '#prep .pbot{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}' +
    '#prep .pbot button{position:static;transform:none;pointer-events:auto;font-size:16px;padding:11px 20px;min-height:46px;max-width:92vw;white-space:normal}#prep .pbot button.no{font-weight:400;font-size:13px;color:#e8dcc0;background:rgba(30,22,16,.86);border-color:#6a5a40;box-shadow:none;min-height:36px;padding:7px 14px}' +
    '#prep .pbot .note{font:13px Georgia,serif;color:#e8dcc0;text-shadow:0 1px 2px #000,0 0 6px #000;text-align:center;max-width:92vw}' +
    '.pbub{position:fixed;z-index:37;transform:translate(-50%,-100%);box-sizing:border-box;width:max-content;max-width:min(250px,70vw);background:#f4ecd4;color:#2a1c10;border:2px solid #3a2810;border-radius:12px;padding:7px 11px;font:14px/1.3 Georgia,serif;box-shadow:0 4px 12px rgba(0,0,0,.5);pointer-events:none}.pbub b{display:block;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#7a5a2a}.pbub.loud{font-weight:700;font-size:16px;border-width:3px}' +
    '#pnames{position:fixed;left:0;top:0;width:0;height:0;z-index:20}#pnames button{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;font:12px Georgia,serif;color:#f4e8c8;background:rgba(30,22,16,.78);border:1px solid #8a6a3a;border-radius:8px;padding:5px 9px;min-height:30px}body.inscene #pnames{display:none}body:has(#prep.on) #vcorner,body:has(#prep.on) #toast{display:none !important}' +
    /* gear (21.6): a row of named sets for each companion */
    '#prep .grow{display:flex;flex-wrap:wrap;gap:5px;align-items:stretch;justify-content:center;width:min(380px,96vw);pointer-events:none}#prep .grow b{flex:0 0 100%;text-align:center;font:700 13px Georgia,serif;color:#ffe9a8;text-shadow:0 1px 2px #000,0 0 6px #000}' +
    '#prep .pbot button.wdr-k{font-size:12.5px;padding:5px 9px;min-height:40px;line-height:1.15;text-align:left;max-width:47vw}#prep .pbot button.wdr-k i{display:block;font-style:normal;font-weight:400;font-size:10.5px;color:#6a4a20}#prep .pbot button.wdr-k.new{border-color:#b8323a}#prep .pbot button.wdr-k.new i::after{content:" · new";color:#b8323a;font-weight:700}';
  document.head.appendChild(css);
  const host = document.createElement('div'); host.id = 'prep'; document.body.appendChild(host);
  const names = document.createElement('div'); names.id = 'pnames'; document.body.appendChild(names);

  let P = null;            // { mission, step, weapons: [], party: [], mounted, horse, done, fixed: [ids] | null, solo, maxN }
  let tags = [], bubs = [], told = 0, myLook = false, staged = null, horseTags = [];
  const here = () => api() && api().cur() ? api().cur().id : null;
  const mission = id => { try { if (typeof Adventure !== 'undefined' && Adventure.missions) { const pg = Game.missionPage ? Game.missionPage(id) : id; return Adventure.missions.find(m => m.id === id || m.id === pg || (m.alias || []).indexOf(id) >= 0) || null; } } catch (e) { } return null; };
  const title = id => { if (!id) return 'The Host is drawn up'; try { if (UI && UI.missionName) { const n = UI.missionName(id); if (n && n !== id.replace(/-/g, ' ')) return n.charAt(0).toUpperCase() + n.slice(1); } } catch (e) { } const m = mission(id); if (m) return m.title;      // the strip's name for the ride first
    try { return UI && UI.missionName ? UI.missionName(id) : id; } catch (e) { return id; } };
  const sick = () => S().day <= 3;
  const toast = (who, line) => { try { if (UI && UI.toast) UI.toast(who || 'The ride', '', line); } catch (e) { } };
  const noToast = () => { const t = document.getElementById('toast'); if (t) t.classList.remove('on'); };
  const fig = n => { const m = STAFF && STAFF.sprite ? STAFF.sprite(n) : null; return m && !m.off ? m : null; };
  function mark(k, a, x, y, fx, fy) { if (STAFF && STAFF.places) STAFF.places[k] = { k, a, x, y, z: 0, fx: fx || 0, fy: fy === undefined ? 1 : fy }; }
  function send(name, k, act, hours) { try { if (!STAFF || !STAFF.over) return; const h = Game.hour(); STAFF.over(name, { t0: h - 2, t1: h + (hours || 3), k, act }); } catch (e) { console.error(e); } }
  const refresh = () => { try { if (STAFF && STAFF.refresh) STAFF.refresh(); } catch (e) { console.error(e); } };
  function release() { if (!staged || !STAFF || !STAFF.over) { staged = null; return; } for (const n of staged) try { STAFF.over(n, null); } catch (e) { } staged = null; refresh(); }

  /* ---- bubbles of our own: a line over a figure for a few seconds, no tap needed ---- */
  function say(who, text, at, loud) { for (const b of bubs) { b.el.remove(); b.t = 0; }      /* one voice at a time: two bubbles side by side cover each other on a phone */ const el = document.createElement('div'); el.className = 'pbub' + (loud ? ' loud' : ''); el.innerHTML = '<b>' + who + '</b>' + text; document.body.appendChild(el); bubs.push({ who, el, at, t: 3.2 + text.length * 0.035 }); bubs = bubs.filter(b => b.t > 0); placeBubs(); try { if (window.Snd) Snd.sfx('click'); } catch (e) { } }
  function placeBubs() { for (const b of bubs) { const a = typeof b.at === 'function' ? b.at() : b.at; if (!a) continue; const p = api().toScreen(a[0], a[1], (a[2] || 0) + 1.25); const hw = (b.el.offsetWidth || 220) / 2 + 6; b.el.style.left = Math.max(hw, Math.min(innerWidth - hw, p[0])) + 'px'; b.el.style.top = Math.max(150, Math.min(innerHeight * 0.55, p[1])) + 'px';
      // never on top of a tag (the horses stand close together): the bubble goes above the highest tag it would cover
      try { const r = b.el.getBoundingClientRect(); let top = 1e9; for (const t of (typeof tags !== 'undefined' && tags) || []) { const q = t.b && t.b.getBoundingClientRect(); if (q && q.width && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) top = Math.min(top, q.top); }
        if (top < 1e9) { const y = top - 8; b.el.style.top = (y - r.height > 118 ? y : Math.max(...((tags || []).map(t => t.b ? t.b.getBoundingClientRect().bottom : 0))) + 10 + r.height) + 'px'; } } catch (e) { } } }
  const posOf = (name, fb) => () => { const m = fig(name); return m && m.x !== undefined && here() === PLACES.armoury.area || m && P && P.step !== 'squad' ? [m.x, m.y, m.z] : fb; };

  /* ---- gear (docs/DESIGN.md 21.6): the king's battle dress and the companions' kit.  One screen each after the companions are named,
     skipped when there is nothing to choose.  While they are up P.step is 'gear', but Prep.state().step still reads 'squad' (or 'weapons' on a
     battle day) with .gear = 'king' | 'party', and the way on is still the button data-id="ok": whatever taps through the armoury gets through. ---- */
  const WDR = () => { try { return typeof Wardrobe !== 'undefined' && Wardrobe.outfits ? Wardrobe : null; } catch (e) { return null; } };
  const garAt = () => { const m = fig(GAR); return m && here() === 'BK0' ? [m.x, m.y, m.z] : [71.0, 20.6, 0]; };
  const kingChoice = () => { const w = WDR(); return !!w && w.outfits('battle').length > 1; };
  const partyChoice = () => !!P && !!Squad.kits && P.party.some(id => Squad.kits(id).length > 1);
  function news() { const out = [], w = WDR();      // what has come in since he was last at the wall, in Garrick's voice
    try { if (w) for (const id of w.fresh('battle')) { const q = w.outfit(id); if (q && q.line && !P.gifted) out.push(q.line); } if (Squad.kitFresh) for (const id of Squad.kitFresh()) { const k = Squad.kit(id); if (k && k.line) out.push(k.line); } } catch (e) { console.error(e); } return out; }
  function tellNews() { if (!P || !P.news || !P.news.length || here() !== 'BK0') return false; say(GAR, P.news.shift(), garAt, true); return true; }
  let kitted = false;
  function dressParty() { if (!P && !kitted) return; kitted = !!P; try { for (const r of Squad.ROSTER) { const m = STAFF && STAFF.sprite ? STAFF.sprite(r.name) : null; if (!m || !m.p) continue; if (!P) { delete m.p.outfit; delete m.p.kitId; continue; }
      const id = Squad.kitOf ? Squad.kitOf(r.id) : null; if (id && m.p.kitId !== id) { const lk = Squad.lookOf(r.id); if (lk) { m.p.outfit = lk; m.p.kitId = id; } }
      if (P.step === 'gear' && P.gear === 'party' && P.party.indexOf(r.id) >= 0) { m.p.fx = 0.7071; m.p.fy = 0.7071; } } } catch (e) { } }
  function openGear(which) { P.gear = which; setStep('gear'); const K = api().K();
    if (which === 'king') { K.p.fx = 0.7071; K.p.fy = 0.7071; if (myLook) Castle.look = { x: K.x, y: K.y, z: K.z + 0.75, w: 170, oy: -Math.round(innerHeight * 0.2) }; }
    else if (myLook) { let x = 0, y = 0, n = 0; for (const id of P.party) { const m = fig(Squad.get(id).name); if (m && here() === 'BK0') { x += m.x; y += m.y; n++; } } Castle.look = n ? { x: x / n, y: y / n, z: 0.8, w: n > 1 ? 300 : 220, oy: -Math.round(innerHeight * 0.22) } : { x: 66.4, y: 20.6, z: 0.9, w: 400, oy: -120 }; }
    for (const b of bubs) { b.el.remove(); b.t = 0; } bubs = [];      /* nothing said over the figure being looked at */
    draw(); }
  function endGear() { try { if (Squad.kitSeen) Squad.kitSeen(); const w = WDR(); if (w) w.markSeen('battle'); } catch (e) { console.error(e); } P.step = P.battle ? 'weapons' : 'squad'; return tap('ok'); }

  /* ---- the steps ---- */
  const hushAll = () => { try { if (UI && UI.closePrompt) UI.closePrompt(); } catch (e) { } };      // whatever bubble was up (the Chamberlain on the room) gives way to the wall, the horses, the gate
  function begin(id, done) {
    id = id || (S().open || [])[0]; if (!id) { if (done) try { done({}); } catch (e) { console.error(e); } return false; }      // nothing to ride to: nothing to prepare
    if (P) cancel(true); try { if (Squad.kitCheck) Squad.kitCheck(); } catch (e) { console.error(e); } const m = mission(id), d1 = S().day === 1;
    P = { mission: id, step: 'armoury', weapons: Squad.carried(), party: [], mounted: Squad.mounted(Game.missionPage ? Game.missionPage(id) : id), done: done || null,
      solo: !!(m && m.solo), fixed: m && m.with ? m.with.slice() : d1 ? ['bryn'] : null, prince: !!(m && m.prince) };
    P.maxN = P.solo ? 0 : P.prince ? Math.min(2, Squad.max()) : Squad.max(); if (P.fixed) P.party = P.fixed.filter(k => Squad.get(k)); else P.party = Squad.picked().filter(k => Squad.fit().some(r => r.id === k)).slice(0, P.maxN);
    // the knight the story sends today (story_rides.js) is in the party to begin with; the player may still change it
    try { if (!P.fixed && P.maxN > 0 && typeof Rides !== 'undefined' && Rides.lead) { const ln = Rides.lead(S().day), r = ln && Squad.fit().find(q => q.name === ln); if (r && P.party.indexOf(r.id) < 0) { P.party.unshift(r.id); P.party = P.party.slice(0, P.maxN); } } } catch (e) { console.error(e); }
    if (!P.weapons.length) P.weapons = Squad.arms().slice(0, 1);
    S().squad.prep = { mission: id, step: 'armoury' }; Game.save(); stageArmoury();
    toast('Arm yourself', 'To the armoury, in the barracks across the bailey: weapons off the wall, and who rides with you.');
    if (here() === PLACES.armoury.area) near();
    return true;
  }
  /* a battle day: the king arms at the wall (no companions to name: the Host is his company) and is sent on to the gate.
     done({ battle: n, weapons }) when armed, done(null) if he puts it off; nothing is navigated here: the caller marches him out. */
  function arming(n, done) {
    if (P) cancel(true); try { if (Squad.kitCheck) Squad.kitCheck(); } catch (e) { console.error(e); }
    P = { mission: null, battle: n || 1, step: 'armoury', weapons: Squad.carried(), party: [], mounted: false, done: done || null, solo: true, fixed: null, maxN: 0 };
    if (!P.weapons.length) P.weapons = Squad.arms().slice(0, 1);
    release(); staged = []; mark('ar.gar', 'BK0', 71.0, 20.6, -1, -0.2); send(GAR, 'ar.gar', 'laying out the king\'s harness in the armoury'); staged.push(GAR); refresh();
    toast('Arm yourself', 'To the armoury, in the barracks across the bailey. The Host is waiting on its king.');
    if (here() === PLACES.armoury.area) near();
    return true;
  }
  function cancel(quiet) { if (!P) return; const d = P.done; closeUI(); release(); P = null; try { const w = WDR(); if (w) w.disarm(); } catch (e) { console.error(e); } if (S().squad) delete S().squad.prep; Game.save(); if (!quiet && d) try { d(null); } catch (e) { console.error(e); } }
  function setStep(s) { P.step = s; if (S().squad) S().squad.prep = { mission: P.mission, step: s === 'weapons' || s === 'squad' || s === 'gear' ? 'armoury' : s === 'horses' ? 'stable' : s, weapons: P.weapons, party: P.party }; Game.save(); }

  function stageArmoury() {            // the fit companions stand ready below the racks; Garrick is at the wall, fussing
    release(); staged = []; const fit = Squad.fit(); let i = 0;
    for (const r of fit) { const q = BK.ready[i % BK.ready.length]; mark('ar.k' + i, 'BK0', q[0], q[1], 0, -1); send(r.name, 'ar.k' + i, 'standing ready in the armoury'); staged.push(r.name); i++; }
    mark('ar.gar', 'BK0', 71.0, 20.6, -1, -0.2); send(GAR, 'ar.gar', 'fussing over the racks in the armoury'); staged.push(GAR); refresh();
  }
  function stageGate() {
    release(); staged = []; P.party.forEach((id, i) => { const r = Squad.get(id), q = GATEK[i % GATEK.length]; mark('pg.k' + i, 'bailey', q[0], q[1], q[2], q[3]); send(r.name, 'pg.k' + i, 'waiting at the gate, ready to ride', 2); staged.push(r.name); });
    if (S().day <= 3 || (S().day * 7 + P.mission.length) % 3 === 0) { mark('pg.gar', 'bailey', 80.6, 26.9, 0.6, 0.8); send(GAR, 'pg.gar', 'come to the gate to see the king off', 2); staged.push(GAR); P.garGate = 1; }
    refresh();
  }

  function openArmoury() {
    if (!P || (P.step !== 'armoury' && P.step !== 'weapons' && P.step !== 'squad' && P.step !== 'gear')) return false;
    // day 1 (or whenever he has no battle dress yet): Hale Garrick hands it over before a weapon is touched, and he puts it on there and then
    const wd = WDR(); if (wd && !P.gifted && !wd.outfits('battle').length && UI && UI.lines) { P.gifted = 1; hushAll(); noToast(); api().K().path = null; const mg = fig(GAR), Kg = api().K(); if (mg && here() === 'BK0') { const d = Math.hypot(mg.x - Kg.x, mg.y - Kg.y) || 1; Kg.p.fx = (mg.x - Kg.x) / d; Kg.p.fy = (mg.y - Kg.y) / d; }
      UI.lines('garrick_dress', [[GAR, 'SIRE! Not one step nearer that wall in a COAT! Stand there! Arms out!', { loud: true }], [GAR, 'Your battle dress! Mail, the red, and a LION! I made it while you lay sick! Alys chose the lion! I chose the mail!', { loud: true }],
        ['The King', 'It fits, Hale.', { on: () => { try { wd.give('lion', true); wd.arm('lion'); wd.markSeen('battle'); const K = api().K(); K.p.fx = 0.7071; K.p.fy = 0.7071; if (window.Snd) Snd.sfx('click'); } catch (e) { console.error(e); } } }],
        [GAR, 'OF COURSE it fits! I measured you in your sleep! Twice! Now take a sword before I weep on it!', { loud: true }]], () => { try { if (!wd.got('lion')) { wd.give('lion', true); wd.arm('lion'); } } catch (e) { console.error(e); } if (P) { P.wait = 0; openArmoury(); } });
      return true; }
    if (wd) try { wd.arm(); } catch (e) { console.error(e); }
    if (!P.news) P.news = news();
    setStep('weapons'); Squad.seen();
    Castle.paused = true; document.body.classList.add('inscene'); hushAll(); if (!Castle.look) myLook = true; if (myLook) Castle.look = { x: 65.9, y: 18.6, z: 1.3, w: 560, oy: -60 }; noToast();
    const K = api().K(); K.path = null; K.p.fx = 0; K.p.fy = -1;
    draw(); tellNews(); return true;
  }
  function closeUI() { host.className = ''; host.innerHTML = ''; tags = []; for (const b of bubs) b.el.remove(); bubs = []; document.body.classList.remove('inscene'); if (myLook) { myLook = false; Castle.look = null; } Castle.paused = UI ? UI.isOpen() : false; }

  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  function draw() {
    host.innerHTML = ''; host.className = 'on'; tags = [];
    const top = el('div', 'ptop'), bot = el('div', 'pbot'); host.appendChild(bot); bot.appendChild(top);      // (the heading sits on the bottom panel: the top of the screen belongs to the strip and the Chamberlain)
    if (P.step === 'weapons') {
      const have = Squad.arms(); top.innerHTML = '<b>' + title(P.mission) + '</b>' + (have.length > 1 ? 'Take one or two weapons from the wall' : 'Take your weapon from the wall');
      ORDER.filter(k => have.indexOf(k) >= 0).forEach(k => { const i = ORDER.indexOf(k), w = BK.wall[(i / 2) | 0], b = el('button', P.weapons.indexOf(k) >= 0 ? 'sel' : '', Squad.name(k)); b.dataset.id = k; b.onclick = e => { e.stopPropagation(); tap(k); }; host.appendChild(b); tags.push({ id: k, b, at: [w[0] + (i % 2 ? 0.28 : -0.28), w[1], i % 2 ? 1.25 : 1.75], lead: el('div', 'lead') }); host.appendChild(tags[tags.length - 1].lead); });
      const n = P.weapons.length, go = el('button', '', n ? 'Carry the ' + P.weapons.map(Squad.name).join(' and the ') : 'Take a weapon first'); go.dataset.id = 'ok'; go.disabled = !n; go.onclick = e => { e.stopPropagation(); tap('ok'); }; bot.appendChild(go);
      const no = el('button', 'no', 'Not yet'); no.dataset.id = 'no'; no.onclick = e => { e.stopPropagation(); tap('no'); }; bot.appendChild(no);
    } else if (P.step === 'squad') {
      const all = Squad.all(), fit = all.filter(r => r.fit), laid = all.filter(r => r.until);
      top.innerHTML = '<b>Who rides with you?</b>' + (P.solo ? 'This one you go to alone.' : P.fixed ? 'It is settled who comes today.' : P.prince ? 'Prince Tam is coming. Up to ' + P.maxN + ' more.' : 'Up to ' + P.maxN + (P.maxN === 1 ? ' companion' : ' companions') + ', or none.');
      if (!P.solo) fit.forEach((r, i) => { if (P.fixed && P.fixed.indexOf(r.id) < 0) return; const b = el('button', 'who' + (P.party.indexOf(r.id) >= 0 ? ' sel' : '') + (P.fixed ? ' fixed' : ''), r.name + '<i>' + r.ability.name + ': ' + (SHORT[r.id] || r.role) + '</i>'); b.dataset.id = r.id; b.onclick = e => { e.stopPropagation(); tap(r.id); }; bot.appendChild(b); });      // a list, not tags over their heads: five people in a row overlap on a phone
      if (laid.length) bot.appendChild(el('div', 'note', laid.map(r => r.name + ' is laid up until day ' + r.until).join(' · ')));
      const sel = P.party.map(k => Squad.get(k).short), go = el('button', '', sel.length ? 'Ride with ' + sel.join(' and ') + (P.prince ? ', and the prince' : '') : P.prince ? 'Ride with the prince' : 'Ride alone'); go.dataset.id = 'ok'; go.onclick = e => { e.stopPropagation(); tap('ok'); }; bot.appendChild(go);
      const no = el('button', 'no', 'Back to the wall'); no.dataset.id = 'back'; no.onclick = e => { e.stopPropagation(); tap('back'); }; bot.appendChild(no);
    } else if (P.step === 'gear' && P.gear === 'king') {
      const w = WDR(), cur = w.outfit(w.rideId()); top.innerHTML = '<b>What the king wears</b>' + (P.battle ? 'To the field' : 'To ride') + ': tap one to see it on him';
      const blk = w.block(bot, { kind: 'battle', onPick: () => { draw(); } }); for (const b of blk.el.querySelectorAll('.wdr-t')) tags.push({ id: b.dataset.id, b, fixed: true });
      const go = el('button', '', (P.battle ? 'Take the field in ' : 'Ride in ') + cur.name.replace(/^The /, 'the ')); go.dataset.id = 'ok'; go.onclick = e => { e.stopPropagation(); tap('ok'); }; bot.appendChild(go);
      const no = el('button', 'no', P.battle ? 'Back to the wall' : 'Back'); no.dataset.id = 'back'; no.onclick = e => { e.stopPropagation(); tap('back'); }; bot.appendChild(no);
    } else if (P.step === 'gear') {
      top.innerHTML = '<b>What they carry</b>One plain difference each. As they stand is always sound.';
      for (const id of P.party) { const r = Squad.get(id), ks = Squad.kits(id); if (!r || !ks.length) continue; const row = el('div', 'grow'); row.appendChild(el('b', '', r.name)); for (const k of ks) { const b = el('button', 'wdr-k' + (k.sel ? ' sel' : '') + (k.isNew ? ' new' : ''), k.name + '<i>' + k.plain + '</i>'); b.dataset.id = 'k:' + k.id; b.onclick = e => { e.stopPropagation(); tap('k:' + k.id); }; row.appendChild(b); } bot.appendChild(row); }
      const go = el('button', '', 'They ride so'); go.dataset.id = 'ok'; go.onclick = e => { e.stopPropagation(); tap('ok'); }; bot.appendChild(go);
      const no = el('button', 'no', 'Back'); no.dataset.id = 'back'; no.onclick = e => { e.stopPropagation(); tap('back'); }; bot.appendChild(no);
    } else if (P.step === 'horses') {
      top.innerHTML = '<b>The horses</b>Which one today?';
      Squad.HORSES.slice(0, 3).forEach((h, i) => { const b = el('button', P.horse === h[0] ? 'sel' : '', h[0]); b.dataset.id = 'h:' + h[0]; b.onclick = e => { e.stopPropagation(); tap('h:' + h[0]); }; host.appendChild(b); tags.push({ id: 'h:' + h[0], b, at: [YARD[i][0], YARD[i][1], 1.55], lead: el('div', 'lead') }); host.appendChild(tags[tags.length - 1].lead); });
      const go = el('button', '', P.horse ? 'Take ' + P.horse + ' to the gate' : 'Choose a horse'); go.dataset.id = 'ok'; go.disabled = !P.horse; go.onclick = e => { e.stopPropagation(); tap('ok'); }; bot.appendChild(go);
    } else if (P.step === 'leave') {
      const sel = P.party.map(k => Squad.get(k).short); top.innerHTML = '<b>' + title(P.mission) + '</b>' + (sel.length ? sel.join(', ') + (sel.length > 1 ? ' are' : ' is') + ' ready' : 'You ride alone') + ' · ' + P.weapons.map(Squad.name).join(', ') + (P.mounted ? ' · mounted' : '');
      const go = el('button', '', 'Ride out'); go.dataset.id = 'ok'; go.onclick = e => { e.stopPropagation(); tap('ok'); }; bot.appendChild(go);
      const no = el('button', 'no', 'Not yet'); no.dataset.id = 'no'; no.onclick = e => { e.stopPropagation(); tap('no'); }; bot.appendChild(no);
    }
    place();
  }
  /* weapon tags stand in rows of three above the wall, each with a leader down to its own rack (twelve names cannot sit on six racks
     on a phone); the few horse tags float over their horses */
  function place() {
    if (!tags.length || tags[0].fixed) return; const L = tags.map(t => { const p = api().toScreen(t.at[0], t.at[1], t.at[2]); return { t, x: p[0], y: p[1] }; }).sort((a, b) => a.x - b.x);
    const grid = P && P.step === 'weapons', n = L.length, rows = Math.ceil(n / 3), cols = Math.ceil(n / rows), base = grid ? Math.max(150 + (rows - 1) * 46, Math.min(innerHeight * 0.5, Math.min.apply(null, L.map(q => q.y)) - 16)) : 0;
    L.forEach((q, i) => { let x, y; if (grid) { const c = (i / rows) | 0, r = rows - 1 - (i % rows); x = innerWidth * (c + 0.5) / cols; y = base - r * 46; } else { const hw = (q.t.b.offsetWidth || 90) / 2 + 4; x = Math.max(hw + 4, Math.min(innerWidth - hw - 4, q.x)); y = Math.max(128, q.y); }
      q.t.b.style.left = x + 'px'; q.t.b.style.top = y + 'px'; const ld = q.t.lead; if (ld) { const dx = q.x - x, dy = q.y + 4 - y, len = Math.hypot(dx, dy); ld.style.display = len > 12 ? 'block' : 'none'; ld.style.left = x + 'px'; ld.style.top = y + 'px'; ld.style.height = len + 'px'; ld.style.transform = 'rotate(' + (-Math.atan2(dx, dy)) + 'rad)'; } });
  }

  function tap(id) {
    if (!P) return false;
    if (P.step === 'gear') {
      if (id === 'back') { if (P.gear === 'party' && kingChoice()) { openGear('king'); return true; } P.geared = 0; setStep(P.battle ? 'weapons' : 'squad'); const K = api().K(); K.p.fx = 0; K.p.fy = -1; if (myLook) Castle.look = P.battle ? { x: 65.9, y: 18.6, z: 1.3, w: 560, oy: -60 } : { x: 66.4, y: 20.6, z: 0.9, w: 400, oy: -120 }; draw(); return true; }
      if (id === 'ok') { if (P.gear === 'king' && !P.battle && partyChoice()) { openGear('party'); return true; } return endGear(); }
      if (String(id).slice(0, 2) === 'k:') { const k = Squad.kit(String(id).slice(2)); if (!k || P.gear !== 'party' || !Squad.wearKit(k.who, k.id)) return false; try { if (window.Snd) Snd.sfx('click'); } catch (e) { } draw(); return true; }
      const w = WDR(); if (w && P.gear === 'king' && w.got(id) && w.outfit(id).kind === 'battle') { w.arm(id); draw(); return true; }
      return false;
    }
    if (P.step === 'weapons') {
      if (id === 'no') { setStep('armoury'); closeUI(); return true; }
      if (id === 'ok' && P.battle && !P.geared && kingChoice()) { if (!P.weapons.length) return false; P.weapons = Squad.take(P.weapons); P.geared = 1; openGear('king'); return true; }      // a battle day: his battle dress too
      if (id === 'ok' && P.battle) { if (!P.weapons.length) return false; const ch = { battle: P.battle, weapons: Squad.take(P.weapons) }, d = P.done, g = fig(GAR) && here() === 'BK0'; closeUI(); P = null; Game.save();
        if (g) say(GAR, pickOf(G_WAR), () => { const m = fig(GAR); return m ? [m.x, m.y, m.z] : null; }, true); setTimeout(release, 6000); toast('The bailey gate', 'Armed. The Host is drawn up at the gate.'); if (d) try { d(ch); } catch (e) { console.error(e); } return true; }
      if (id === 'ok') { if (!P.weapons.length) return false; P.weapons = Squad.take(P.weapons); setStep('squad'); if (tellNews()) P.garSaid = 1; if (fig(GAR) && here() === 'BK0' && !P.garSaid) { P.garSaid = 1; say(GAR, pickOf(sick() ? G_ARM_SICK : G_ARM), () => { const m = fig(GAR); return m ? [m.x, m.y, m.z] : null; }, true); } if (myLook) Castle.look = { x: 66.4, y: 20.6, z: 0.9, w: 400, oy: -120 }; draw(); return true; }
      if (!Squad.has(id)) return false; const i = P.weapons.indexOf(id); if (i >= 0) P.weapons.splice(i, 1); else { P.weapons.push(id); if (P.weapons.length > 2) P.weapons.shift(); }
      try { if (window.Snd) Snd.sfx('click'); } catch (e) { } draw(); return true;
    }
    if (P.step === 'squad') {
      if (id === 'back') { setStep('weapons'); draw(); return true; }
      if (id === 'ok' && !P.geared) { P.party = Squad.pick(P.party, Math.max(P.maxN, P.fixed ? P.fixed.length : 0)); if (kingChoice() || partyChoice()) { P.geared = 1; openGear(kingChoice() ? 'king' : 'party'); return true; } }      // gear: what he wears, what they carry
      if (id === 'ok') { try { if (Squad.kitSeen) Squad.kitSeen(); } catch (e) { } P.party = Squad.pick(P.party, Math.max(P.maxN, P.fixed ? P.fixed.length : 0)); closeUI(); if (P.mounted) { setStep('stable'); toast('Dunstan Reeve', 'This is a ride for horses, Your Grace. Dunstan has them at the rail in the yard, below the Lodgings door.'); } else { setStep('gate'); stageGate(); toast('The east gate', (P.party.length ? 'They will be waiting at the east gate of the bailey.' : 'To the east gate of the bailey, then.')); } return true; }
      const r = Squad.get(id); if (!r || !r.fit || P.fixed || P.solo) return false; const i = P.party.indexOf(id);
      if (i >= 0) P.party.splice(i, 1); else { if (P.party.length >= P.maxN) { if (P.maxN < 1) return false; P.party.shift(); } P.party.push(id); const q = BK.ready[Squad.fit().findIndex(x => x.id === id) % BK.ready.length]; say(r.name, pickOf(r.says), () => { const m = fig(r.name); return m && here() === 'BK0' ? [m.x, m.y, m.z] : [q[0], q[1], 0]; }); }
      draw(); return true;
    }
    if (P.step === 'horses') {
      if (id === 'ok') { if (!P.horse) return false; closeUI(); setStep('gate'); stageGate(); toast('The east gate', 'The others are waiting at the east gate.'); return true; }
      const h = Squad.HORSES.find(q => 'h:' + q[0] === id); if (!h) return false; P.horse = h[0]; const i = Squad.HORSES.indexOf(h); say(DUN, h[2], () => { const m = fig(DUN); return m && here() === 'bailey' ? [m.x, m.y, m.z] : [YARD[i][0], YARD[i][1], 0.4]; }); draw(); return true;
    }
    if (P.step === 'leave') { if (id === 'no') { setStep('gate'); closeUI(); P.wait = 4; return true; } if (id === 'ok') { leave(); return true; } }
    return false;
  }
  function openStable() { if (!P || P.step !== 'stable') return false; setStep('horses'); Castle.paused = true; document.body.classList.add('inscene'); hushAll(); if (!Castle.look) { myLook = true; Castle.look = { x: 79.6, y: 25.6, z: 0.8, w: 330, oy: 0 }; } noToast(); api().K().path = null;
    say(DUN, pickOf(DUNSAY), () => { const m = fig(DUN); return m && here() === 'bailey' ? [m.x, m.y, m.z] : [80.9, 24.1, 0]; }); draw(); return true; }
  function openGate() { if (!P || P.step !== 'gate') return false; setStep('leave'); Castle.paused = true; document.body.classList.add('inscene'); hushAll(); if (!Castle.look) { myLook = true; Castle.look = { x: 82.3, y: 29.8, z: 0.8, w: 330, oy: 0 }; } noToast(); api().K().path = null;
    const first = P.party[0] && Squad.get(P.party[0]);
    if (P.garGate && fig(GAR)) say(GAR, pickOf(sick() ? G_GATE_SICK : G_GATE), () => { const m = fig(GAR); return m ? [m.x, m.y, m.z] : [80.6, 26.9, 0]; }, true);
    else if (first) say(first.name, pickOf(first.says), () => { const m = fig(first.name); return m ? [m.x, m.y, m.z] : [GATEK[0][0], GATEK[0][1], 0]; });
    draw(); return true; }
  function leave() {
    const pg = Game.missionPage ? Game.missionPage(P.mission) : P.mission, ch = { mission: P.mission, page: pg, weapons: P.weapons.slice(), party: P.party.slice(), mounted: !!P.mounted, horse: P.horse || null };
    Squad.take(ch.weapons); Squad.pick(ch.party, 3); Squad.ride(ch); const d = P.done, url = 'adventure.html#' + pg; closeUI(); release(); P = null; delete S().squad.prep; Game.save();
    if (d) try { d(ch); } catch (e) { console.error(e); }
    if (api_.onGo && api_.onGo(url, ch) === false) return; location.href = url;
  }

  /* arriving somewhere: what the place does now */
  function near() {
    if (!P || (UI && UI.isOpen()) || api().busy()) return false; const K = api().K(), a = here(), at = q => a === q.area && Math.hypot(K.x - q.x, K.y - q.y) < q.r;
    if (P.step === 'armoury' && at(PLACES.armoury)) return openArmoury();
    if (P.step === 'stable' && at(PLACES.stable)) return openStable();
    if (P.step === 'gate' && at(PLACES.gate)) return openGate();
    return false;
  }
  function target() { if (!P) return null; const q = P.step === 'armoury' || P.step === 'weapons' || P.step === 'squad' || P.step === 'gear' ? PLACES.armoury : P.step === 'stable' || P.step === 'horses' ? PLACES.stable : PLACES.gate; return { area: q.area, x: q.x, y: q.y, z: q.z, label: q.label }; }

  /* ---- the horses at the rail, and their names ---- */
  function horseNames() { names.innerHTML = ''; horseTags = []; if (here() !== 'bailey') return; Squad.HORSES.slice(0, 3).forEach((h, i) => { const b = el('button', '', h[0]); b.onclick = e => { e.stopPropagation(); if (P && P.step === 'horses') return; say(h[0], h[2].replace(/^[^.]*\.\s*/, ''), [YARD[i][0], YARD[i][1], 0.5]); }; names.appendChild(b); horseTags.push({ b, i }); }); }
  function drawHorses(t) {
    if (here() !== 'bailey') return; const K = api().K();
    YARD.forEach((q, i) => { const h = Squad.HORSES[i]; if (P && (P.step === 'gate' || P.step === 'leave') && P.mounted && (i < 1 + P.party.length)) return; Squad.horse(q[0], q[1], 0, q[2], h[1], t + i * 1.7, { rein: true }); });
    if (P && (P.step === 'gate' || P.step === 'leave')) { const n = 1 + P.party.length; for (let i = 0; i < Math.min(n, GATEH.length); i++) { const q = GATEH[i], h = Squad.HORSES[P.mounted ? i : (i + 3) % 5]; Squad.horse(q[0], q[1], 0, q[2], P.mounted && i === 0 && P.horse ? (Squad.HORSES.find(x => x[0] === P.horse) || h)[1] : h[1], t + i * 2.3, { saddle: true, rein: true }); } }
    const show = Math.hypot(K.x - 79.6, K.y - 25.5) < 5.5; for (const ht of horseTags) { const q = YARD[ht.i], p = api().toScreen(q[0], q[1], 1.15); ht.b.style.display = show ? 'block' : 'none'; ht.b.style.left = p[0] + 'px'; ht.b.style.top = p[1] + 'px'; }
  }

  /* ---- wiring ---- */
  let tick = 0;
  Castle.on('update', dt => { tick -= dt; if (P && P.wait > 0) { P.wait -= dt; return; } if (tick > 0) return; tick = 0.3; if (P) near(); });
  Castle.on('draw', t => { try { drawHorses(t); } catch (e) { } dressParty(); if (tags.length) place(); if (bubs.length) { for (const b of bubs) { b.t -= 1 / 60; if (b.t <= 0) b.el.remove(); } bubs = bubs.filter(b => b.t > 0); placeBubs(); } });
  Castle.on('enter', a => { if (P && (P.step === 'weapons' || P.step === 'squad' || P.step === 'gear')) { closeUI(); P.geared = 0; setStep('armoury'); } if (P && P.step === 'horses') { closeUI(); setStep('stable'); } if (P && P.step === 'leave') { closeUI(); setStep('gate'); } horseNames(); if (P) { P.wait = 0.6; if (P.step === 'armoury') stageArmoury(); else if (P.step === 'gate') stageGate(); } });
  Castle.on('portal', p => { if (P && (P.step === 'gate' || P.step === 'leave') && p.name === 'gate' && here() === 'bailey') { if (P.step === 'gate') openGate(); return true; } });      // the party leaves together, not through the town on foot

  // the places, as tappable labels: the armoury always (to look, or to arm), the stable, the gate while preparing
  mark('ba.horses', 'bailey', 80.9, 24.0, -0.6, 0.8);      // where Dunstan holds the horses ready: at the rail now, not by the court gate
  if (UI && UI.addSpot) {
    UI.addSpot({ id: 'armoury', name: 'The armoury', where: 'barracks, lower bailey', why: 'The king\'s weapons hang on the wall here. Before a ride: take one or two, and say who comes.', a: 'BK0', x: PLACES.armoury.x, y: PLACES.armoury.y, z: 0, r: 2.4, label: () => P && (P.step === 'armoury') ? 'Arm yourself' : P ? null : 'The armoury',
      go: () => { if (P) return openArmoury(); const have = Squad.arms(), laid = Squad.laidUp(); UI.lines('armoury_look', [['', 'The armoury. On the wall: ' + have.map(Squad.name).join(', ') + '.' + (have.length < 12 ? ' The other pegs are empty yet.' : '')]].concat(laid.length ? [['', laid.map(r => r.name + ' is laid up until day ' + r.until).join('. ') + '.']] : []), () => { }); } });
    UI.addSpot({ id: 'stable', name: 'The horses', where: 'lower bailey, the rail below the Lodgings', why: 'Dunstan Reeve keeps the horses. Some rides are made on horseback.', a: 'bailey', x: PLACES.stable.x, y: PLACES.stable.y, z: 0, r: 2.0, label: () => P && P.step === 'stable' ? 'Choose a horse' : null, go: () => openStable() });
    UI.addSpot({ id: 'eastgate', name: 'The east gate', where: 'lower bailey', why: 'Where the party gathers and rides out.', a: 'bailey', x: PLACES.gate.x, y: PLACES.gate.y, z: 0, r: 1.9, label: () => P && P.step === 'gate' ? 'The party is waiting' : null, go: () => openGate() });
    // the old place where the horses waited: with no phase machine to send him, it starts the preparation; while preparing it points the way
    try { const g = UI.SPOTS.find(q => q.id === 'gate'), old = g && g.go; if (g) g.go = function () {
      if (P) { const t = target(); toast('Not here', P.step === 'gate' ? 'The party is waiting at the east gate, by the gatehouse.' : 'First: ' + t.label.toLowerCase() + '.'); return; }
      if (typeof Phase !== 'undefined' || (UI.battleDue && UI.battleDue()) || window.PREP_PLAIN) return old.apply(this, arguments);
      const s = S(); if (s.open && s.open.length) return begin(s.open[0]); return old.apply(this, arguments); }; } catch (e) { console.error(e); }
  }
  // a preparation that was under way when the page was left
  setTimeout(() => { try { const q = S().squad && S().squad.prep; if (q && q.mission && !P && S().open && S().open.indexOf(q.mission) >= 0) { begin(q.mission); if (q.weapons) P.weapons = q.weapons.filter(Squad.has); if (q.step === 'gate' || q.step === 'stable') { P.party = Squad.picked(); setStep(q.step); if (q.step === 'gate') stageGate(); } } } catch (e) { console.error(e); } }, 400);
  // home again: who was carried in
  function back() { const l = Squad.last(); if (!l || l.told || l.day !== S().day) return null; l.told = 1; Game.save(); return l; }

  const api_ = { begin, arming, cancel, target, active: () => !!P, state: () => P ? { mission: P.mission, battle: P.battle || 0, step: P.step === 'gear' ? (P.battle ? 'weapons' : 'squad') : P.step, gear: P.step === 'gear' ? P.gear : null, weapons: P.weapons.slice(), party: P.party.slice(), mounted: !!P.mounted, horse: P.horse || null, maxN: P.maxN, tags: tags.map(t => t.id).concat([...host.querySelectorAll('button.who')].map(e => e.dataset.id)) } : { step: null }, open: near, tap, back, PLACES, onGo: null, say };
  return api_;
})();
window.Prep = Prep;
