// Plays whole days of hd/king.html through the railroad (docs/DESIGN.md 21, hd/js/game_phase.js) on a phone-sized screen
// (390x844, touch), by real taps, and checks what the owner asked for: "I never am questioning what I'm supposed to do next".
//
// Usage: node tools/phase-check.js [outdir] [days "1,2,3"] [key=value ...]
//   mode=mix (default)   takes a different mix of offers each day (PLAN below), so that every kind is exercised
//   mode=ff              takes nothing: "Straight to the ride", "Straight to supper", "To bed"
//   lose=4,6             the ride of those days is reported home as lost, with a companion carried in
//   load=file.json       begin from a save written by an earlier run (out/save-d<N>.json is written every morning)
//   plan='{"3:freeB":["event"]}'   overrides PLAN for those periods
//   pace=1               lines that go on by themselves take their full reading time (default 0.15, to keep the run short)
//   shots=prefix         screenshot prefix (default "phase-"); previews use "play-"
// Without load=, a first day above 1 is reached by ending days in code (forced state: nothing of those days is played).
//
// WHAT IS PLAYED BY REAL TAPS: every card button, every scene line and choice, the whole staged court, the chooser, the
// people at a dressed event (a tap on the figure) and its Leave button, the armoury wall, the companions, the horses, the
// party at the gate, the mini-game's buttons, the bed, the morning.
// WHAT IS NOT: walking (the king is put in the area the arrow leads to and his walk to the place is fast-forwarded: the
// business of the place must then begin by itself); the inside of a mini-game (driven through Minis._in / Minis._step, or
// left with its own "Leave it" button); the lesson's straw men (knocked down by the tool); the ride and the battle (the
// tool checks that the gate opens the right page, then reports home the way that page does: Game.missionDone /
// Squad.report / Game.battleDone).
//
// WHAT IS ASSERTED, at every step:
//   * the phases come in the order of Phase.row(), none skipped, none twice;
//   * the strip has exactly one line: no note under it, no red-box button, no Town button unless the target is in the
//     town, no badge on the bell, no second marker;
//   * whenever the line names a place, the arrow (or the marker) has a target;
//   * nothing is left open: after a scene, a preparation or an event, the page is not left paused, with the scene's
//     camera, or with the bell and arrow hidden (body.inscene);
//   * there is never a state in which nothing progresses for 20 seconds;
//   * the clock moves only when a phase begins;
//   * evening events are lit as dusk or night; no beat runs more than four taps without a choice; no page errors.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const fs = require('fs');
const { chromium } = require('playwright');

// what to take from the chooser, by day and period: tags (see classify below), each taken once, in this order
const PLAN = {
  '1:freeA': ['lesson'], '1:freeB': ['bath', 'mini:play'], '1:night': ['night'],
  '2:freeA': ['appt', 'teach'], '2:freeB': ['walk', 'bath', 'town'], '2:night': ['night'],
  '3:freeA': ['scene', 'redbox'], '3:freeB': ['oldevent', 'appt', 'family'], '3:night': ['night'],                 // the great supper is the supper phase itself
  '4:freeA': ['appt', 'redbox', 'practice'], '4:freeB': ['event', 'appt'], '4:night': [],
  '5:freeA': ['scene', 'appt'], '5:freeB': ['event:some', 'bath', 'town'], '5:night': ['night'],
  '6:freeA': ['read', 'redbox', 'practice'], '6:freeB': ['event', 'scene', 'bath', 'town', 'practice', 'map', 'mini:play'], '6:night': ['night'],
  '7:night': ['night'],
  '8:freeA': ['oldevent', 'appt'], '8:freeB': ['bath', 'town', 'practice', 'map', 'mini:quit'], '8:night': ['night'],
};

(async () => {
  const out = process.argv[2] || '.', days = (process.argv[3] || '1,2,3').split(',').map(Number), opt = {};
  for (const a of process.argv.slice(4)) { const i = a.indexOf('='); if (i > 0) opt[a.slice(0, i)] = a.slice(i + 1); }
  const FF = opt.mode === 'ff', lose = (opt.lose || '').split(',').filter(Boolean).map(Number), PRE = opt.shots || 'phase-', loseB = (opt.loseBattle || '').split(',').filter(Boolean).map(Number);      // loseBattle=3: the third battle is reported home as lost
  if (opt.plan) Object.assign(PLAN, JSON.parse(opt.plan));
  const b = await chromium.launch(), problems = [], notes = []; let ne = 0;
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
  // every change of phase is written down by the page itself (Phase.on), with the day and the household minute it was made at
  await p.addInitScript(pace => { window.SCENE_PACE = pace; }, opt.pace === undefined ? 0.15 : +opt.pace);      // lines that go on by themselves are waited for, not tapped; at a seventh of the reading time unless pace=1
  await p.addInitScript(() => { window.addEventListener('DOMContentLoaded', () => { try { if (typeof Phase === 'undefined' || !Phase.on) return; Phase.on(id => { try { const L = JSON.parse(localStorage.getItem('phasecheck') || '[]'); L.push([Game.S.day, id, Game.S.min]); localStorage.setItem('phasecheck', JSON.stringify(L)); } catch (e) { } }); } catch (e) { } }); });
  p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) { console.log('[console.error]', m.text().slice(0, 300)); notes.push('console.error: ' + m.text().slice(0, 160)); } });
  const wait = ms => p.waitForTimeout(ms), shots = {};
  const bad = m => { if (problems.indexOf(m) < 0) { problems.push(m); console.log('  !! ' + m); } };
  const note = m => { if (notes.indexOf(m) < 0) { notes.push(m); console.log('  .. ' + m); } };
  const shot = async (n, force) => { if (shots[n] && !force) return; shots[n] = 1; await wait(450); await p.screenshot({ path: out + '/' + PRE + n + '.png' }); };
  const king = () => p.url().indexOf('king.html') >= 0;

  const look = () => p.evaluate(() => {
    const q = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.textContent : ''; }, n = Advisor.now() || {};
    const vis = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length > 0; };
    const K = __cs.K(), P = Game.S.phase, arm = typeof Stories !== 'undefined' && Stories.armed ? Stories.armed() : null, pr = typeof Prep !== 'undefined' && Prep.active() ? Prep.state() : null;
    let tgt = null; try { const t = n.to && Advisor.resolve(n.to); if (t) { if (t.dyn) Object.assign(t, t.dyn() || {}); tgt = { a: t.a, x: t.x, y: t.y, z: t.z || 0 }; } } catch (e) { }
    return { day: Game.S.day, ph: Phase.cur(), st: P.st || '', min: Game.S.min, clock: Game.clock(), hday: q('#hday'), now: q('#hnow'), to: n.to ? (typeof n.to === 'string' ? n.to : JSON.stringify(n.to)) : '', tgt, act: !!n.act,
      card: q('#card.on .ctitle'), ops: [...document.querySelectorAll('#card.on .cop:not(.off)')].map(e => e.textContent), scene: GameUI.inScene() ? GameUI.sceneNow() || '?' : '',
      court: !!(window.Court && Court.state && (Court.state().active || Court.state().waiting)), open: GameUI.isOpen(), area: __cs.cur().id, busy: __cs.busy(), inTown: GameUI.isTown(__cs.cur().id),
      bbox: vis('bbox'), badge: q('#bellb'), scwait: vis('scwait'), hnote: vis('hnote') ? q('#hnote') : '', townBtn: vis('bledger'), wp: !!Advisor._wp(), guide: Advisor.guideOn(),
      rack: typeof Drill !== 'undefined' && Drill.state().phase === 'pick', fight: typeof Drill !== 'undefined' ? Drill.state().fight : null,
      prep: pr ? pr.step : '', prepSt: pr, mini: !!(window.Minis && Minis.open), miniId: window.Minis && Minis.open && Minis._g() ? document.getElementById('mtitle').textContent : '', miniOver: !!(window.Minis && Minis.open && Minis._g() && Minis._g().over),
      armed: arm, leave: vis('stleave') ? q('#stleave') : '', pact: P.act ? P.act.id + ':' + P.act.st : '', inscene: document.body.classList.contains('inscene'), paused: !!Castle.paused, cam: !!Castle.look, K: [Math.round(K.x * 2) / 2, Math.round(K.y * 2) / 2, Math.round(K.z)],
      told: arm ? Object.keys(((Game.S.stories || {}).ev || {})[arm.id] || {}).length : 0, wprompt: !!document.querySelector('.wprompt .wverb'),
      title: (() => { const t = document.getElementById('titlescreen'); return !!t && t.classList.contains('on'); })() };
  });
  const tod = () => p.evaluate(() => Castle.api.tod());

  // ---------------- the invariants, read at every step ----------------
  const seq = []; let last = null, cleanT = 0;
  const check = async where => {
    if (!king()) return null; const s = await look().catch(() => null); if (!s) return null;
    if (!last || last.ph !== s.ph || last.day !== s.day) { seq.push(s.day + ':' + s.ph); if (!s.open || s.scene) try { const sv = await p.evaluate(() => { Game.save(); const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== 'phasecheck') o[k] = localStorage.getItem(k); } return o; }); fs.writeFileSync(out + '/save-d' + s.day + '-' + s.ph + (FF ? '-ff' : '') + '.json', JSON.stringify(sv)); } catch (e) { } console.log('-- day ' + s.day + ' · ' + s.ph + ' · ' + s.hday + ' · "' + s.now + '"' + (s.to ? '  -> ' + s.to : '')); }
    else if (last.min !== s.min) bad('day ' + s.day + ' ' + s.ph + ': the clock moved within a phase (' + last.min + ' -> ' + s.min + ') at ' + where);
    const idle = !s.open && !s.title && !s.fight && !/^(weapons|squad|horses|leave)$/.test(s.prep) && !s.mini && !s.busy;
    if (idle) {
      const tag = 'day ' + s.day + ' ' + s.ph + (s.pact ? ' (' + s.pact + ')' : '') + ': ';
      if (!s.now) bad(tag + 'the strip has no line (' + where + ')');
      if (s.bbox) bad(tag + 'the red box button is showing');
      if (s.badge && s.badge !== '1') bad(tag + 'the bell has a badge of ' + s.badge);
      if (s.scwait && !(s.day === 1 && s.ph === 'wake')) bad(tag + 'a second marker (someone waiting) is showing');
      if (s.hnote && !/^The bell/.test(s.hnote)) bad(tag + 'a note under the strip: ' + s.hnote.slice(0, 70));
      if (s.townBtn && !s.inTown && !(s.tgt && await p.evaluate(a => GameUI.isTown(a), s.tgt.a))) bad(tag + 'a Town button is in the strip');
      if (s.to && !s.guide && !s.wp) { const near = !s.tgt ? false : (s.area === s.tgt.a || (s.tgt.a === 'market' && s.inTown)) && (s.tgt.x === undefined || Math.hypot(s.K[0] - s.tgt.x, s.K[1] - s.tgt.y) < 3.2); if (!near) bad(tag + 'the line names a place (' + s.to + ') but the arrow has no target'); }
      if (!/^Day \d+ · /.test(s.hday) || s.hday.indexOf(await p.evaluate(() => Phase.name(Phase.cur()))) < 0) bad('the strip does not name the phase: ' + s.hday);
      // nothing left open behind a scene, a preparation or an event (two looks running, so that a closing animation is not blamed)
      const left = (s.inscene ? 'the bell and arrow are hidden (body.inscene)' : '') + (s.paused ? ' the castle is paused' : '') + (s.cam && !s.prep ? ' the scene camera is still held' : '');
      if (left && !s.prep && !(s.armed && s.armed.phase !== 'go')) { if (++cleanT >= 3) bad(tag + 'left open with nothing on the screen: ' + left.trim()); } else cleanT = 0;
    } else cleanT = 0;
    last = s; return s;
  };
  const tapEl = async (sel, text) => {
    const probe = () => p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && !e.disabled && (!text || e.textContent.indexOf(text) >= 0)); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y); return { x, y, ok: !!at && (at === e || e.contains(at)), t: e.textContent.slice(0, 60), on: x >= 0 && x <= innerWidth && y >= 0 && y <= innerHeight, over: at ? (at.id || at.className || at.tagName) + '' : '' }; }, [sel, text || '']);
    let r = await probe(); if (!r) return null;
    if (!r.ok) { await wait(700); r = await probe(); if (!r) return null; }      // (a scene's tap layer takes a moment to go)
    if (!r.ok) { bad('a button cannot be reached by a finger (' + (r.on ? 'under "' + r.over + '"' : 'it is off the screen') + '): ' + sel + ' "' + r.t + '"'); await p.evaluate(([sel, text]) => [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && (!text || e.textContent.indexOf(text) >= 0)).click(), [sel, text || '']); }
    else await p.touchscreen.tap(r.x, r.y);
    return r.t;
  };
  const pump = n => p.evaluate(n => { for (let i = 0; i < n && !GameUI.isOpen(); i++) __cs.update(1 / 30); }, n || 30);

  // ---------------- one scene, tap by tap ----------------
  const chains = [];
  const runs = [];      // [scene id, first line, longest run of taps without a choice]
  const playScene = async (pick, shotName) => {
    const said = [], ids = []; said.ids = ids; let n = 0, run = 0, worst = 0, lastKey = '', same = 0, inst = -1, chain = 0, first = '';
    while (n++ < 90 && king() && await p.evaluate(() => GameUI.inScene()).catch(() => false)) {
      const s = await p.evaluate(() => { const e = document.querySelector('.sbub.on:not(#cbub)'), sc = document.getElementById('scene'); return { n: GameUI.sceneN ? GameUI.sceneN() : 0, id: GameUI.sceneNow(), bub: e ? e.textContent : '', panel: sc.classList.contains('on') && !sc.classList.contains('gone') ? ((sc.querySelector('.swho') || {}).textContent || '') + ': ' + ((sc.querySelector('.ssay') || {}).textContent || '') : '', ops: [...sc.querySelectorAll('.sop')].filter(q => q.getClientRects().length > 0).map(q => q.textContent), auto: !!(GameUI.sceneAuto && GameUI.sceneAuto()) }; });
      if (s.id && ids.indexOf(s.id) < 0) ids.push(s.id);
      // a beat ends with a choice or with the end of its scene (as tools/day-one.js counts); scenes that follow one another without a choice are also added up, as a chain
      if (s.n !== inst) { if (inst >= 0) { runs.push([ids[ids.length - (s.id ? 2 : 1)] || '?', first, run]); worst = Math.max(worst, run); run = 0; } inst = s.n; first = ''; }
      const text = s.bub ? '(bubble) ' + s.bub.replace('▾', ': ') : '(panel) ' + s.panel; if (said[said.length - 1] !== text) said.push(text);
      if (!first) first = text.slice(0, 70);
      const key = text + '|' + s.ops.length; if (key === lastKey) { if (++same > 14) { bad('a scene does not go on when tapped: ' + text.slice(0, 80)); break; } } else same = 0;
      if (shotName && (s.ops.length || n > 2)) { await shot(shotName); shotName = null; }
      if (s.ops.length) { const k = Math.max(0, Math.min(typeof pick === 'function' ? pick(s.ops) : pick || 0, s.ops.length - 1)); if (said[said.length - 1] !== '   > ' + s.ops[k]) said.push('   > ' + s.ops[k]); await wait(230); await tapEl('#scene .sop', s.ops[k].slice(0, 28)); worst = Math.max(worst, run); run = 0; chain = 0; await wait(350); }
      else if (s.auto) { await wait(300); }                       // a line that goes on by itself: nothing to tap
      else { if (key !== lastKey) { run++; chain++; said.chain = Math.max(said.chain || 0, chain); } await p.touchscreen.tap(195, 470 + (n % 3) * 30); }
      lastKey = key; await wait(260);
    }
    worst = Math.max(worst, run); said.worst = worst; runs.push([ids[ids.length - 1] || '?', first, run]); if ((said.chain || 0) > 6) chains.push([said.chain, (said[0] || '').slice(0, 70)]);
    return said;
  };
  const playCourt = async () => {
    let n = 0, lastTap = '', stuck = 0, rulings = 0;
    if (await p.evaluate(() => Court.state().waiting)) { bad('the court made the king wait for eight o\'clock'); await tapEl('#cpanel .sop'); }
    while (n++ < 400 && king()) {
      const s = await p.evaluate(() => { const q = sel => { const e = document.querySelector(sel); return e ? e.textContent : ''; }; return { st: Court.state(), scene: GameUI.inScene(), card: q('#card.on .ctitle'), who: q('#cpanel.on .swho'), text: q('#cpanel.on .ssay'), ops: [...document.querySelectorAll('#cpanel.on:not(.bub) .sop:not(.off)')].map(e => e.textContent), held: !!Game.S.today.court }; });
      if (s.card) break; if (s.scene) { await playScene(0); continue; } if (!s.st.active) { if (s.held) break; await wait(250); continue; }
      const key = s.who + '|' + s.text;
      if (s.ops.length) { if (/^The king rules/.test(s.who)) { rulings++; await wait(700); } await tapEl('#cpanel .sop:not(.off)'); } else if (key !== lastTap) { lastTap = key; await p.touchscreen.tap(200, 300 + (n % 3) * 40); } else if (++stuck % 8 === 0) await p.touchscreen.tap(200, 300);
      await wait(240);
    }
    return rulings;
  };
  // walk to where the arrow leads: the area by the door (fast), the place on foot (fast-forwarded), and then stand still
  const enter = async a => { await p.evaluate(a => __cs.enter(a, null), a); await p.waitForFunction(a => !__cs.busy() && __cs.cur().id === a, a, { timeout: 120000 }); await wait(700); await pump(20); await wait(200); };
  const walkTo = async (x, y, z, r) => p.evaluate(([x, y, z, r]) => { const A = Castle.api, K = A.K(), n = A.nearest(x, y, z || 0, r || 2.5) || [x, y, z || 0]; if (!A.walkTo(n[0], n[1], n[2])) return false; let k = 0; while (K.path && k++ < 6000 && !GameUI.isOpen()) __cs.update(1 / 30); return true; }, [x, y, z, r]);
  const walk = async () => {
    const t = await p.evaluate(() => { const n = Advisor.now(), t = n && n.to && Advisor.resolve(n.to); if (!t) return null; if (t.dyn) { const q = t.dyn(); if (!q) return null; Object.assign(t, q); } return { a: t.a, x: t.x, y: t.y, z: t.z || 0, here: __cs.cur().id, town: GameUI.isTown(__cs.cur().id) }; });
    if (!t) return false;
    if (t.here !== t.a && !(t.a === 'market' && t.town && t.x === undefined)) await enter(t.a);
    if (t.x !== undefined) { const ok = await p.evaluate(t => { const n0 = Advisor.now(), r = n0 && n0.to && Advisor.resolve(n0.to); if (r && r.dyn) Object.assign(r, r.dyn() || {}); const g = r && r.x !== undefined ? r : t, A = Castle.api, K = A.K(), n = A.nearest(g.x, g.y, g.z || 0, 2.5) || [g.x, g.y, g.z || 0]; if (Math.hypot(K.x - n[0], K.y - n[1]) < 0.3) return true; if (!A.walkTo(n[0], n[1], n[2])) return false; let k = 0; while (K.path && k++ < 6000 && !GameUI.isOpen()) __cs.update(1 / 30); return true; }, t); if (!ok) bad('could not walk to ' + JSON.stringify(t)); }
    await pump(40); await wait(350); return true;
  };

  // ---------------- the chooser ----------------
  // what each offer is, so that the plan can ask for kinds: event, mini, walk, sit, teach, read, stand, appt (a side plot's
  // sitting), scene (a story scene that used to wait with a marker), family, people, night, and the standing ones by name
  const classify = period => p.evaluate(period => Phase.offers(period).map(o => {
    const st = typeof Stories !== 'undefined' ? Stories : null, s = st && st.SITS[o.id], ev = st && st.EVENTS.find(e => e.id === o.id), tags = [];
    if (ev) tags.push('event'); if (o.supper) tags.push('feast'); if (o.mini || (s && s.mini)) tags.push('mini');
    if (s) { tags.push(s.kind); if (s.seats && s.seats['The King'] && s.kind !== 'sit') tags.push('sit'); if (s.tier === 'plot') tags.push('appt'); tags.push(s.tier); if (period === 'night') tags.push('night'); }
    if (/^sc:/.test(o.id)) tags.push('scene'); if (/^ev:/.test(o.id)) tags.push('oldevent'); if (o.id === 'lesson1') tags.push('lesson'); if (o.id === 'practice') tags.push('practice'); if (/^bath:/.test(o.id)) tags.push('bath'); if (o.id === 'town') tags.push('town'); if (o.id === 'redbox') tags.push('redbox'); if (o.id === 'map') tags.push('map'); if (/^mini:/.test(o.id)) tags.push('mini');
    if (!tags.length) tags.push('other:' + o.tier);
    return { id: o.id, title: o.title, tier: o.tier, tags, mini: o.mini || (s && s.mini) || null };
  }), period);
  const taken = {}, cover = {}, facts = { asked: [], choosers: [], hallFamily: null, d2wake: '', d2roll: null, said: {}, table: {}, events: {}, prep: [] };
  let miniHow = 'play', evHow = 'all';
  const tally = (d, t) => { (facts.table[d] = facts.table[d] || []).push(t); };
  // days with no plan of their own (9 onwards): a mix that turns with the day, a dressed event first whenever there is one
  const MIX = [['appt', 'mini:play', 'any'], ['scene', 'family', 'redbox'], ['people', 'mini:quit', 'practice'], ['appt', 'walk', 'bath'], ['family', 'oldevent', 'town'], ['any', 'any', 'map']];
  const defPlan = (d, ph) => ph === 'night' ? (d % 3 ? ['night'] : []) : ['event'].concat(MIX[(d + (ph === 'freeB' ? 3 : 0)) % MIX.length]);
  const chooser = async (s, key) => {
    const offers = await classify(s.ph); facts.choosers.push(key + ' [' + offers.map(o => o.title + ' {' + o.tags.join(',') + '}').join(' | ') + ']'); console.log('   chooser: ' + offers.map(o => o.title + ' {' + o.tags.join(',') + '}').join(' | '));
    await shot('chooser-d' + s.day + '-' + s.ph);
    if (offers.length > 4) bad(key + ': the chooser has ' + offers.length + ' offers');
    if (s.ops.length !== offers.length + 2) bad(key + ': the card has ' + s.ops.length + ' buttons for ' + offers.length + ' offers');
    const done = taken[key] = taken[key] || { n: 0, ids: {}, want: (PLAN[key] || defPlan(s.day, s.ph)).slice() }; let pickI = -1, why = '';
    // once (day 5, the morning): "Let me walk about first"; the strip must then say how to get the list back
    if (!FF && key === '5:freeA' && !facts.walkabout) { facts.walkabout = 1; console.log('   "Let me walk about first"'); await tapEl('#card.on .cop:not(.off)', 'Let me walk about first'); await wait(500); const q = await look(); if (!/tap here/.test(q.now) || !q.act) bad(key + ': after "Let me walk about first" the strip says "' + q.now + '"'); return; }
    if (!FF) while (done.want.length && pickI < 0) { const w = done.want[0], base = w.split(':')[0]; pickI = offers.findIndex(o => !done.ids[o.id] && (base === 'any' || o.tags.indexOf(base) >= 0)); if (pickI < 0) { done.want.shift(); if (PLAN[key]) note(key + ': nothing of the kind "' + w + '" was on offer'); } else { why = w; done.want.shift(); } }
    if (pickI >= 0) { const o = offers[pickI]; done.ids[o.id] = 1; done.n++; for (const t of o.tags) cover[t] = (cover[t] || 0) + 1; miniHow = /:quit/.test(why) ? 'quit' : 'play'; evHow = /:some/.test(why) ? 'some' : 'all'; tally(s.day, s.ph + ': ' + o.title + ' {' + o.tags.join(',') + '}'); console.log('   takes: ' + o.title);
      await p.evaluate(i => { const e = [...document.querySelectorAll('#card.on .cop:not(.off)')][i]; e.setAttribute('data-pick', '1'); }, pickI); await tapEl('#card.on .cop[data-pick="1"]'); return; }
    const ffs = ['Straight to', 'On to the evening', 'To bed']; let t = null; for (const f of ffs) if (!t) t = s.ops.find(o => o.indexOf(f) === 0);
    if (!t) return bad(key + ': the chooser has no way on');
    tally(s.day, s.ph + ': ' + t.replace(/(ride|supper|bed|evening).*$/, '$1')); await tapEl('#card.on .cop:not(.off)', t.slice(0, 12));
    facts.ffKey = key; facts.ffT = Date.now();
  };

  // ---------------- a mini-game: its inside is driven through the hooks, its buttons are tapped ----------------
  const playMini = async s => {
    await shot('mini-' + s.miniId.replace(/\W+/g, '-').toLowerCase());
    if (s.miniOver) { await shot('mini-end'); if (!(await tapEl('#mdone'))) bad('the mini-game is over and has no button'); await wait(500); return; }
    if (miniHow === 'quit') { console.log('   mini-game "' + s.miniId + '": left with its own button'); tally(s.day, '   (mini-game left: ' + s.miniId + ')'); await tapEl('#mquit'); await wait(500); return; }
    console.log('   mini-game "' + s.miniId + '": played through Minis._in / Minis._step');
    for (let i = 0; i < 40; i++) { const r = await p.evaluate(() => { const I = Minis._in, st = n => Minis._step(n, 1 / 60), g0 = Minis._g(); if (!g0) return null; const id = Object.keys(g0).length && (g0.arrows ? 'archery' : g0.heat !== undefined ? 'forge' : g0.casts !== undefined ? 'fishing' : g0.seq ? 'bread' : g0.sx !== undefined ? 'horseshoes' : g0.birds ? 'falconry' : g0.row ? 'bellringing' : 'conkers');
      for (let f = 0; f < 240; f++) { const g = Minis._g(); if (!g || g.over) break;
        if (id === 'archery') { if (!g.arrows.length && g.left > 0 && !g.aim) { I('down', 100, 70); I('move', 60, 70 + 14 + Math.random() * 8); st(4); I('up', 0, 0); } }
        else if (id === 'forge') { if (g.heat < 0.5) I('down', 20, 100); else if (g.swing <= 0 && g.left > 0 && Math.abs(g.pos - g.spot) < 0.045) I('down', 100, 60); }
        else if (id === 'fishing') { if (g.ph === 'ready' && g.casts > 0) { I('down', 90, 60); st(45); I('up', 90, 60); } else if (g.ph === 'wait' && g.bite > 0) I('down', 90, 60); else if (g.ph === 'reel') { if (g.ten < 0.5 && !g.hold) I('down', 90, 60); else if (g.ten > 0.62 && g.hold) I('up', 90, 60); } }
        else if (id === 'bread') { const q = g.seq.find(q => !q.hit && Math.abs(q.t - g.t) < 0.05); if (q) { I('down', 90, 90); I('up', 90 + (q.d === 0 ? -30 : q.d === 2 ? 30 : 0), 90 + (q.d === 1 ? -30 : 0)); } }
        else if (id === 'horseshoes') { if (!g.shoe && g.left > 0 && !g.sw) { I('down', 90, 118); st(6); const dx = g.sx - 90, dy = g.sy - 118, k = 0.31 + Math.random() * 0.06; I('up', 90 + dx * k, 118 + dy * k); } }
        else if (id === 'conkers') { if (g.ph === 'aim' && g.left > 0 && !g.drag && Math.abs(Math.sin(g.t * 2.1)) < 0.15) { I('down', 60, 90); I('move', 4, 40); I('up', 4, 40); } }
        else if (id === 'falconry') { const bd = g.birds[0]; if (bd) { if (!g.hold) I('down', bd.x, bd.y); I('move', bd.x + bd.vx * 0.3, bd.y); } else if (g.home) { if (!g.hold) I('down', 34, 96); I('move', 34, 96); } }
        else if (id === 'bellringing') { if (g.ph === 'play' && f % 12 === 0) I('down', 45 + g.row[g.i] * 30, 80); }
        st(1); }
      const g = Minis._g(); return g ? { over: g.over, stars: g.stars, id } : null; });
      if (i === 0) { await wait(150); await shot('mini-play', true); }
      if (!r || r.over) { tally(s.day, '   (mini-game played: ' + s.miniId + (r ? ', ' + r.stars + ' stars' : '') + ')'); break; } if (i === 39) { bad('the mini-game ' + s.miniId + ' did not finish; left'); await tapEl('#mquit'); } }
    await wait(400);
  };

  // ---------------- a dressed event: a tap on each person, then the Leave button ----------------
  const playEvent = async s => {
    const id = s.armed.id, E = facts.events[id] = facts.events[id] || { told: [], forced: [], tod: '' };
    if (!E.tod) { E.tod = await tod(); E.ph = s.ph; console.log('   event ' + id + ': light is "' + E.tod + '"; ' + s.leave); if (/freeB|supper/.test(s.ph) && E.tod === 'day') bad('day ' + s.day + ': the evening event ' + id + ' is lit as day'); await shot('event-' + id); }
    const who = await p.evaluate(() => { const A = Stories.armed(), ev = Stories.EVENTS.find(e => e.id === A.id), told = ((Game.S.stories || {}).ev || {})[A.id] || {}, K = Castle.api.K(); return A.guests.filter(n => ev.cast.some(c => c.who === n) && !told[n]).map(n => { const m = GameUI.figOf(n); return m ? { n, x: m.x, y: m.y, z: m.z, d: Math.hypot(m.x - K.x, m.y - K.y) } : { n }; }).sort((a, b) => (a.d || 99) - (b.d || 99)); });
    const limit = evHow === 'some' ? 2 : 99;
    if (!who.length || E.told.length >= limit) {
      if (!s.leave) return bad('day ' + s.day + ': the event ' + id + ' has no Leave button');
      console.log('   event ' + id + ': ' + s.leave + ' (tapped)'); E.left = s.leave; await shot('event-leave-' + id); await tapEl('#stleave'); await wait(600); return;
    }
    await wait(350);      // (the scene before has just shut)
    const w = who[0]; E.tries = E.tries || {}; E.tries[w.n] = (E.tries[w.n] || 0) + 1;
    if (E.tries[w.n] > 2) { if (E.tries[w.n] > 4) return bad('event ' + id + ': ' + w.n + ' will not speak'); E.forced.push(w.n); note('event ' + id + ': a finger on ' + w.n + ' reaches somebody else; spoken to through Stories.talkTo'); await p.evaluate(n => { const K = Castle.api.K(), m = GameUI.figOf(n); K.x = m.x + 0.9; K.y = m.y + 0.6; Stories.talkTo(n); }, w.n); await wait(500); if (await p.evaluate(() => GameUI.inScene())) { E.told.push(w.n); await playScene(0); } return; }
    if (w.x === undefined) { bad('event ' + id + ': ' + w.n + ' is in the cast but has no figure'); await p.evaluate(n => Stories.talkTo(n), w.n); return; }
    // a finger on the figure: walk nearer first if he is far off or off the screen, as a player would
    for (let tries = 0; tries < 3; tries++) {
      const at = await p.evaluate(w => { const m = GameUI.figOf(w.n), s = Castle.api.toScreen(m.x, m.y, m.z + 0.9), e = document.elementFromPoint(s[0], s[1]); return { x: s[0], y: s[1], on: s[0] > 12 && s[0] < innerWidth - 12 && s[1] > 150 && s[1] < innerHeight - 70, el: e ? (e.id || e.tagName) : '' }; }, w);
      if (at.on && /^(view|CANVAS|cv)$/i.test(at.el)) { await p.touchscreen.tap(at.x, at.y); await wait(250); await p.evaluate(() => { const K = Castle.api.K(); let k = 0; while (K.path && k++ < 3000 && !GameUI.isOpen()) __cs.update(1 / 30); for (let i = 0; i < 20 && !GameUI.isOpen(); i++) __cs.update(1 / 30); }); await wait(250);
        if (await p.evaluate(() => GameUI.inScene())) break; }
      else if (tries === 0 && !at.on) note('event ' + id + ': ' + w.n + ' was off the screen from where the king stood (walked nearer)');
      else if (!at.on || !/^(view|CANVAS|cv)$/i.test(at.el)) note('event ' + id + ': ' + w.n + ' is under "' + at.el + '" on the screen');
      await p.evaluate(w => { const A = Castle.api, K = A.K(), n = A.nearest(w.x + 1.1, w.y + 0.9, K.z, 3) || A.nearest(w.x, w.y, K.z, 4); if (n && A.walkTo(n[0], n[1], n[2])) { let k = 0; while (K.path && k++ < 4000 && !GameUI.isOpen()) __cs.update(1 / 30); } }, w); await pump(10); await wait(300);
    }
    if (!(await p.evaluate(() => GameUI.inScene()))) { E.forced.push(w.n); note('event ' + id + ': ' + w.n + ' could not be reached with a finger; spoken to through Stories.talkTo'); await p.evaluate(n => { const K = Castle.api.K(), m = GameUI.figOf(n); K.x = m.x + 0.9; K.y = m.y + 0.6; Stories.talkTo(n); }, w.n); await wait(300); }
    if (await p.evaluate(() => GameUI.inScene())) { E.told.push(w.n); const said = await playScene(E.told.length % 3); console.log(said.map(l => '      ' + l.slice(0, 170)).join('\n')); }
    else bad('event ' + id + ': ' + w.n + ' will not speak');
  };

  // ---------------- making ready ----------------
  const prepStep = async s => {
    const st = s.prepSt, d = s.day; await shot('prep-' + s.prep + '-d' + d); facts.prep.push(d + ':' + s.prep);
    if (s.prep === 'weapons') { const have = await p.evaluate(() => [...document.querySelectorAll('#prep button[data-id]')].filter(e => !/^(ok|no|back)$/.test(e.dataset.id)).map(e => [e.dataset.id, e.classList.contains('sel'), e.textContent]));
      if (!have.length) bad('day ' + d + ': the armoury wall has nothing on it');
      // take a different one each day, and on even days a second
      const sel = id => p.evaluate(id => document.querySelector('#prep button[data-id="' + id + '"]').classList.contains('sel'), id), tapW = async id => { await tapEl('#prep button[data-id="' + id + '"]'); await wait(250); };
      const newest = have[have.length - 1][0], other = have[d % Math.max(1, have.length - 1)][0];
      if (d % 2) { if (!(await sel(newest))) await tapW(newest); }                                        // odd days: the newest on the wall (with whatever else is still chosen)
      else { for (const h of have) if (h[1] && h[0] !== other) await tapW(h[0]); if (!(await sel(other))) await tapW(other); }      // even days: one weapon only, a different one each time
      await shot('prep-weapons-chosen-d' + d);
      const ok = await p.evaluate(() => { const e = document.querySelector('#prep button[data-id="ok"]'); return e ? [e.textContent, e.disabled] : null; }); if (!ok || ok[1]) bad('day ' + d + ': the armoury will not let him go on: ' + JSON.stringify(ok)); else tally(d, 'armoury: ' + ok[0]);
      await tapEl('#prep button[data-id="ok"]'); await wait(900); return; }
    if (s.prep === 'squad') { const who = await p.evaluate(() => [...document.querySelectorAll('#prep button.who')].map(e => [e.dataset.id, e.classList.contains('sel'), e.classList.contains('fixed')]));
      const free = who.filter(w => !w[2]); if (free.length && d % 3 !== 0) { const w = free[d % free.length]; if (!w[1]) { await tapEl('#prep button.who[data-id="' + w[0] + '"]'); await wait(300); } if (d % 2 === 0 && free.length > 1) { const w2 = free[(d + 1) % free.length]; await tapEl('#prep button.who[data-id="' + w2[0] + '"]'); await wait(300); } }
      await shot('prep-squad-chosen-d' + d); const ok = await p.evaluate(() => document.querySelector('#prep button[data-id="ok"]').textContent); tally(d, 'companions: ' + ok);
      if (d === 5 && !facts.backed) { facts.backed = 1; await tapEl('#prep button[data-id="back"]'); await wait(500); const b2 = await p.evaluate(() => Prep.state().step); if (b2 !== 'weapons') bad('"Back to the wall" did not go back to the weapons'); return; }
      await tapEl('#prep button[data-id="ok"]'); await wait(900); return; }
    if (s.prep === 'horses') { const hs = await p.evaluate(() => [...document.querySelectorAll('#prep button[data-id^="h:"]')].map(e => e.dataset.id)); if (!hs.length) bad('day ' + d + ': no horses to choose'); await tapEl('#prep button[data-id="' + hs[d % hs.length] + '"]'); await wait(400); await shot('prep-horses-chosen-d' + d); tally(d, 'horse: ' + hs[d % hs.length].slice(2)); if (!(await tapEl('#prep button[data-id="ok"]'))) bad('day ' + d + ': the horses have no way on'); await wait(900); return; }
    if (s.prep === 'leave') { if (d === 4 && !facts.notyet) { facts.notyet = 1; await tapEl('#prep button[data-id="no"]'); await wait(600); console.log('   the gate: "Not yet" (then walked off and back)'); const q = await look(); if (q.prep !== 'gate') bad('"Not yet" at the gate left the step at ' + q.prep); await walkTo(q.K[0] - 6, q.K[1], 0, 2.5); await pump(160); await wait(300); return; }
      tally(d, 'the gate: ' + await p.evaluate(() => (document.querySelector('#prep .ptop') || {}).textContent || '')); await tapEl('#prep button[data-id="ok"]'); await wait(1200); return; }
  };

  // the lesson, the ride and the battle are not played here: reported home as those pages report them
  const onAdventure = async () => {
    await wait(1500); const u = p.url(), h = u.split('#')[1] || '';
    if (/^drill-/.test(h)) { console.log('   (the lesson opened on the adventure page: ' + h + '; reported as passed)'); await p.evaluate(h => { const id = h.slice(6); Game.S.seen.drillBack = { id, name: 'Greatsword', passed: true, day: Game.S.day }; Game.S.seen.drill1 = Game.S.seen.drill1 || Game.S.day; Game.save(); try { localStorage.removeItem('harrowmark.drill'); } catch (e) { } }, h); await p.goto(ROOT + 'hd/king.html#BK0'); }
    else if (u.indexOf('war.html') >= 0) { facts.war = h; await p.waitForFunction(() => window.Game && Game.battleDone, null, { timeout: 60000 }); const res = loseB.indexOf(+h) >= 0 ? 'lost' : 'won', d = await p.evaluate(([n, r]) => { Game.battleDone(+n, r); return Game.S.day; }, [h, res]); console.log('   (the gate opened the battle: war.html#' + h + '; reported as ' + res + ')'); tally(d, 'the battle: war.html#' + h + ' opened; reported as ' + res); await p.goto(ROOT + 'hd/king.html'); }
    else { await p.waitForFunction(() => window.Game && Game.missionDone, null, { timeout: 60000 }); const d = await p.evaluate(() => Game.S.day), lost = lose.indexOf(d) >= 0;
      const r = await p.evaluate(([h, lost]) => { let sq = null; try { sq = Squad; } catch (e) { } const ride = sq && sq.ride ? sq.ride() : null, party = ride ? ride.party || [] : [], down = lost ? party.slice(0, 1) : [];
        if (sq && sq.report) sq.report({ id: h, outcome: lost ? 'failure' : 'success', knightsDown: down, party, weapons: ride ? ride.weapons || [] : [] });
        Game.missionDone(h, lost ? 'failure' : 'success', {}); return { ride, down }; }, [h, lost]);
      console.log('   (the gate opened the ride: adventure.html#' + h + '; carried ' + JSON.stringify(r.ride && [r.ride.weapons, r.ride.party, r.ride.mounted, r.ride.horse]) + '; reported as ' + (lost ? 'LOST, with ' + (r.down[0] || 'nobody') + ' carried home' : 'won') + ')');
      facts['ride' + d] = h; tally(d, 'the ride: ' + h + (r.ride && r.ride.mounted ? ' (mounted)' : '') + ', reported ' + (lost ? 'lost' : 'won')); if (!r.ride) bad('day ' + d + ': the adventure page was not told what was carried (Squad.ride() is empty)');
      await p.goto(ROOT + 'hd/king.html#bailey'); }
    await p.waitForFunction(() => typeof Phase !== 'undefined' && window.__cs && __cs.cur() && !__cs.busy(), null, { timeout: 120000 }); await wait(1500);
    if (await p.evaluate(() => { const t = document.getElementById('titlescreen'); return !!t && t.classList.contains('on'); })) { await tapEl('#tgo'); await wait(800); }
  };

  // ---------------- one step of play; returns false when there was nothing to do ----------------
  const sceneShots = { ph_ready: 'ready', ph_free: 'free-intro' };
  const step = async () => {
    if (!king()) { await onAdventure(); return true; }
    const s = await check('step'); if (!s) { await wait(500); return true; } const key = s.day + ':' + s.ph;
    if (s.title) { await tapEl('#tgo'); await wait(800); return true; }
    // the last page (game_ending.js): it must come at the bedside on day 31, and not before
    if (await p.evaluate(() => !!document.getElementById('theend'))) { await wait(2000); await shot('ending'); const t = await p.evaluate(() => document.getElementById('theend').innerText.replace(/\s+/g, ' ').slice(0, 400));
      console.log('   THE ENDING (day ' + s.day + ', ' + s.ph + '): ' + t); facts.ending = s.day + ':' + s.ph; if (s.day !== 31 || s.ph !== 'sleep') bad('the ending came up on day ' + s.day + ' in ' + s.ph + ', not at the bedside on day 31');
      await tapEl('#endnew'); await wait(400); const sure = await p.evaluate(() => document.getElementById('endnew').textContent); if (!/AGAIN/.test(sure)) bad('"A new reign" does not ask twice: ' + sure);
      await tapEl('#endgo'); await wait(1200); if (await p.evaluate(() => !!document.getElementById('theend') || Castle.paused)) bad('"Continue the reign" left the last page up, or the castle paused'); tally(s.day, 'the ending: shown at the bedside; continued the reign'); return true; }
    if (s.mini) { await playMini(s); return true; }
    if (s.court) { await shot('court-d' + s.day); const r = await playCourt(); console.log('   court: ' + r + ' rulings'); tally(s.day, s.ph + ': ' + r + ' rulings'); await wait(900); return true; }
    if (s.scene) {
      const sit = s.armed && s.armed.phase !== 'go' && !/^ev_/.test(s.armed.id) ? s.armed.id : '';
      const nm = sit ? 'sitting-' + sit : s.scene === 'ph_breakfast' && s.day === 2 ? 'd2-breakfast' : s.scene === 'ph_brief' ? 'brief-d' + s.day : s.scene === 'ph_debrief' ? 'debrief-d' + s.day : /^council/.test(s.scene) ? 'council' : /^after/.test(s.scene) ? 'aftermath' : sceneShots[s.scene] && !shots[sceneShots[s.scene]] ? sceneShots[s.scene] : (s.ph === 'brief' ? 'brief-d' + s.day : s.ph === 'debrief' ? 'debrief-d' + s.day : s.ph === 'supper' ? 'supper-d' + s.day : null);
      if (s.scene === 'ph_breakfast' && s.day === 2) facts.hallFamily = await p.evaluate(() => ({ area: __cs.cur().id, seated: ['Queen Elinor', 'Prince Tam'].filter(n => { const m = GameStaff.sprite(n); return m && !m.off && m.p.sit; }).length, wren: !!(GameStaff.sprite('Princess Wren') && !GameStaff.sprite('Princess Wren').off) }));
      const ask = s.scene === 'ph_ready', k0 = s.day % 3;
      // once on days 3 and 6 the answer to "ready?" is "A moment": the strip must then say how to go on, and a tap on it must ask again
      const said = await playScene(ops => { const i = ops.findIndex(o => /^(To |Ready|Tell me|Make ready|Arm me|Go on|Read it)/.test(o)), m = ops.findIndex(o => /^A moment/.test(o)); if (i >= 0 && m >= 0 && (s.day === 3 || s.day === 6) && !facts['moment' + s.day + s.ph]) { facts['moment' + s.day + s.ph] = 1; facts.moments = (facts.moments || 0) + 1; return m; } return i >= 0 ? i : Math.min(k0, ops.length - 1); }, nm);
      (facts.said[key] = facts.said[key] || []).push(...said); if (ask || said.ids.indexOf('ph_ready') >= 0) facts.asked.push(key + '>' + (said.filter(l => /^   > /.test(l)).pop() || '').slice(5));
      console.log('   [' + said.ids.join(',') + (sit ? ' · sitting ' + sit : '') + '] longest run ' + said.worst + (said.chain > said.worst ? ', chain ' + said.chain : '') + '\n' + said.map(l => '      ' + l.slice(0, 170)).join('\n')); await wait(400); return true; }
    if (s.fight) { if (!s.fight.live) { await wait(500); return true; } await shot('lesson'); console.log('   (the lesson is fought in the hall: the straw men are knocked down by the tool, not by gestures)');
      for (let i = 0; i < 8; i++) { const st = await p.evaluate(() => { const c = window.__ct, f = c.F().find(f => f.team === 1 && f.alive); if (f) { f.hp = 0; c.die(f); } const d = Drill.state().fight; return d && d.passed; }); await wait(400); if (st) break; }
      await wait(600); await p.evaluate(() => Drill.stop()); await wait(900); return true; }
    if (/^(weapons|squad|horses|leave)$/.test(s.prep)) { await prepStep(s); return true; }
    if (s.rack) { await shot('rack'); if (!(await tapEl('#drack button'))) bad('the rack is open with nothing on it'); await wait(600); await playScene(0); await wait(1200); return true; }
    if (s.card) { const t = s.card, ops = s.ops;
      if (/^(Free time|Before bed)$/.test(t)) await chooser(s, key);
      else if (/Dunstan has the horses|The Host is drawn up/.test(t)) { await shot('gate-d' + s.day); if (ops.length !== 2) bad(key + ': the gate offers ' + ops.length + ' things: ' + ops.join(' | ')); await tapEl('#card.on .cop:not(.off)', /Host/.test(t) ? 'Take the field' : 'Ride out'); await wait(1200); }
      else if (/End the day/.test(t)) { await shot('bed-d' + s.day); await tapEl('#card.on .cop:not(.off)', 'To bed'); }
      else if (/Into Underwall/.test(t)) await tapEl('#card.on .cop:not(.off)', 'No knights');
      else { if (/The court has risen|morning word/i.test(t)) bad(key + ': an old card opened: ' + t); if (t === 'Before six' && s.day === 2) facts.d2wake = 'Before six'; if (/middle of the night/i.test(t)) bad('day 2 opened with the dawn summons');
        (facts.cards = facts.cards || {})[t] = (facts.cards[t] || 0) + 1; if (facts.cards[t] === 1) { console.log('   card: "' + t + '" [' + ops.map(o => o.slice(0, 40)).join(' | ') + ']'); if (/map|neighbour|supper|dinner|bath|red box|writ/i.test(t + s.pact)) await shot('card-' + t.replace(/\W+/g, '-').toLowerCase().slice(0, 24)); }
        // the map table and the like: the way out is the last button; everything else, the first
        if (/^map:/.test(s.pact) || facts.cards[t] > 12) await p.evaluate(() => { const e = [...document.querySelectorAll('#card.on .cop:not(.off)')]; e[e.length - 1].setAttribute('data-pick', '2'); }).then(() => tapEl('#card.on .cop[data-pick="2"]')); else await tapEl('#card.on .cop:not(.off)'); }
      await wait(350); return true; }
    if (s.open || s.busy) { await wait(400); return true; }
    if (s.armed && s.armed.phase === 'live') { await playEvent(s); return true; }
    if (s.day === 1 && s.ph === 'wake' && /bell|Tap Ambrose/.test(s.now)) { await tapEl('#bell'); await wait(1200); await pump(60); await wait(400); return true; }
    if (s.act && /tap here/.test(s.now)) { await tapEl('#hnow'); await wait(500); return true; }
    if (s.pact === 'town:in' && s.inTown) { await shot('town'); console.log('   (walked about the town; home by the east gate)'); await enter('bailey'); await pump(30); return true; }
    if (s.to) {
      if (key === '2:court' && !facts.d2roll) facts.d2roll = await p.evaluate(() => GameUI.buildDocket().map(it => typeof it === 'string' ? it : 'scene:' + it.scene));
      if (facts.ffKey && Date.now() - facts.ffT < 60000) { console.log('   after "' + (facts.table[s.day] || []).slice(-1)[0] + '": the strip says "' + s.now + '"'); facts.ffKey = null; }
      await walk(); if (s.ph === 'breakfast' && s.day === 2) await shot('d2-hall');
      if (s.pact && /:go$/.test(s.pact)) await shot('walk-' + s.pact.replace(/\W+/g, '-'));
      await check('after walking'); return true; }
    // a prompt in the world (Alys at the bedside): take its first verb; in the town: walk home
    if (await tapEl('.wprompt .wverb')) { await wait(500); return true; }
    if (s.inTown) { await shot('town'); await enter('bailey'); return true; }
    await pump(30); await wait(300); return false;
  };

  // ---------------- the run ----------------
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear());
  if (opt.load) { const sv = JSON.parse(fs.readFileSync(opt.load, 'utf8')); await p.evaluate(sv => { for (const k in sv) if (k !== 'phasecheck') localStorage.setItem(k, sv[k]); }, sv); }
  await p.reload(); await wait(5000);
  const first = days[0];
  if (!opt.load && first > 1) { console.log('(days 1 to ' + (first - 1) + ' are not played: ended in code)'); await p.evaluate(d => { const S = Game.S; while (S.day < d) { S.today.court = true; S.today.meals = 2; Game.endDay(); } Game.save(); }, first); await p.reload(); await wait(5000); }
  await tapEl('#tgo'); await wait(700);
  const sigOf = s => s ? [s.day, s.ph, s.st, s.scene, s.card, s.ops.length, s.area, s.prep, s.mini, s.armed && s.armed.phase, s.told, s.K.join(','), s.now, s.court, s.fight && s.fight.live, s.rack, s.pact, s.wprompt, s.leave].join('|') : 'x';
  for (const d of days) {
    if (await p.evaluate(() => Game.S.day) !== d) { bad('expected day ' + d + ', found day ' + await p.evaluate(() => Game.S.day)); break; }
    try { const sv = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }); fs.writeFileSync(out + '/save-d' + d + (FF ? '-ff' : '') + '.json', JSON.stringify(sv)); } catch (e) { }
    const row = await p.evaluate(() => Phase.row()); let n = 0, sig = '', stale = 0, t0 = Date.now(); console.log('==== day ' + d + ' · row: ' + row.join(' > '));
    while (n++ < 1500) {
      const day = king() ? await p.evaluate(() => Game.S.day).catch(() => d) : d; if (day !== d) break;
      const tA = Date.now(); await step(); const s2 = king() ? await look().catch(() => null) : null, g = king() ? sigOf(s2) : 'away' + n;
      if (g !== sig) { sig = g; stale = 0; } else stale += Date.now() - tA;
      if (stale > 20000) { await p.screenshot({ path: out + '/' + PRE + 'stuck-d' + d + '.png' }); bad('day ' + d + ': nothing moved for 20 seconds in ' + s2.ph + ' (' + s2.st + (s2.pact ? ', ' + s2.pact : '') + ') "' + s2.now + '" in ' + s2.area + (s2.card ? ', card "' + s2.card + '"' : '') + (s2.scene ? ', scene ' + s2.scene : '') + (s2.prep ? ', prep ' + s2.prep : '') + (s2.armed ? ', story ' + JSON.stringify(s2.armed) : '')); break; }
    }
    const L = await p.evaluate(() => JSON.parse(localStorage.getItem('phasecheck') || '[]')), got = L.filter(e => e[0] === d).map(e => e[1]).filter((x, i, a) => x !== a[i - 1]);
    { const at = {}; for (const e of L.filter(e => e[0] === d)) { if (at[e[1]] !== undefined && at[e[1]] !== e[2]) bad('day ' + d + ' ' + e[1] + ' began at two different times'); at[e[1]] = e[2]; } let prev = -1; for (const id of got) { if (at[id] < prev) bad('day ' + d + ': the clock went backwards into ' + id); prev = at[id]; } }
    const row2 = await p.evaluate(() => Game.S.day).catch(() => 0) === d ? await p.evaluate(() => Phase.row()) : row;
    console.log('   the page\'s own record: ' + got.join(' > ') + '   (' + Math.round((Date.now() - t0) / 1000) + ' s)');
    if (opt.load && d === days[0] && got.length < row.length && row.slice(row.length - got.length).join() === got.join()) got.unshift(...row.slice(0, row.length - got.length));      // a loaded save begins part of the way through its day
    if (got.join() !== row.join() && got.join() !== row2.join()) bad('day ' + d + ': phases ' + got.join(' > ') + ' but the row is ' + row.join(' > '));
    if (problems.some(x => /nothing moved/.test(x))) break;
  }
  // into the next morning: the day after the last must begin
  if (!problems.some(x => /nothing moved/.test(x))) { for (let i = 0; i < 40; i++) { const s = await look().catch(() => null); if (s && !s.open && !s.busy && !s.wprompt && s.ph !== 'sleep' && s.now) break; await step(); } await check('end'); await shot('next-morning'); }

  // what the days must have had in them
  const need = (c, m) => { if (!c) bad(m); };
  if (days.indexOf(1) >= 0) { const s1 = Object.keys(facts.said).filter(k => k.indexOf('1:') === 0).map(k => facts.said[k].join(' ')).join(' ');
    need(/same shape/.test(s1), 'day 1: the Chamberlain does not explain the shape of the day'); need(facts.choosers.some(c => c.indexOf('1:freeA') === 0), 'day 1 has no first free period'); need(facts.choosers.some(c => c.indexOf('1:freeB') === 0), 'day 1 has no evening free period');
    if (!FF) need(/lesson done/.test(s1), 'day 1: after the lesson he does not say it is done'); need(/Appleby/.test((facts.said['1:brief'] || []).join(' ') + (facts.said['1:freeA'] || []).join(' ')), 'day 1 has no brief for Appleby'); need(facts.ride1 === 'orchard-boar', 'day 1 rode ' + facts.ride1); }
  if (days.indexOf(2) >= 0) { need(facts.d2wake === 'Before six' || opt.load, 'day 2 did not open at six'); need(facts.hallFamily && facts.hallFamily.area === 'W0' && facts.hallFamily.seated === 2, 'day 2: the family is not at the high table in the Great Hall: ' + JSON.stringify(facts.hallFamily)); need(facts.hallFamily && !facts.hallFamily.wren, 'day 2: Wren is at breakfast');
    need(/fever/i.test((facts.said['2:breakfast'] || []).join(' ')), 'day 2: the fever is not told at breakfast'); need(facts.d2roll && facts.d2roll.indexOf('scene:sickroom') < 0, 'day 2: the sickroom is on the court roll: ' + facts.d2roll); need(/feverwort/i.test((facts.said['2:brief'] || []).join(' ')), 'day 2: the brief does not ask for the feverwort'); need(facts.ride2 === 'wrens-fever', 'day 2 rode ' + facts.ride2);
    need(/free/i.test((facts.said['2:freeA'] || []).join(' ')), 'day 2: he does not say the hour is free'); }
  if (days.indexOf(7) >= 0) need(facts.war === '1', 'day 7: the gate did not open the first battle (' + facts.war + ')');
  if (days.indexOf(31) >= 0) need(!!facts.ending, 'day 31: the ending never came up');
  for (const d of days) need(facts.asked.some(a => a.indexOf(d + ':') === 0 && (/court|council/i.test(a) || /:breakfast>Ready, Wilf/.test(a))), 'day ' + d + ': nobody asked "ready?" before court');
  for (const r of runs) if (r[2] > 4) bad('a beat ran ' + r[2] + ' taps without a choice: [' + r[0] + '] ' + r[1]);
  for (const c of chains) note('scenes that follow one another ran ' + c[0] + ' taps before the player did anything: ' + c[1]);
  console.log('\nasked "ready?" in: ' + facts.asked.join(', ')); console.log('choosers:\n  ' + facts.choosers.join('\n  '));
  console.log('events: ' + JSON.stringify(facts.events)); console.log('making ready: ' + facts.prep.join(' '));
  console.log('kinds of offer taken: ' + Object.keys(cover).sort().map(k => k + ' x' + cover[k]).join(', '));
  console.log('\nDAY BY DAY'); for (const d of days) console.log('  day ' + d + '\n    ' + (facts.table[d] || []).join('\n    '));
  console.log('\nphases: ' + seq.join(' > '));
  console.log('notes: ' + (notes.length ? '\n  ' + notes.join('\n  ') : 'none'));
  console.log('problems: ' + (problems.length ? '\n  ' + problems.join('\n  ') : 'none')); console.log('page errors: ' + ne);
  await b.close(); process.exit(ne || problems.length ? 1 : 0);
})();
