// Plays days 1 to 3 of hd/king.html (and, with "battle", day 7) through every phase of the railroad (docs/DESIGN.md 21,
// hd/js/game_phase.js) on a phone-sized screen, and checks the things the owner asked for:
//   * the phases come in the order of Phase.row(), none skipped, none twice;
//   * one objective at a time: the strip always has exactly one line, the old nags (red box button, bell badge, waiting
//     markers) are gone, and whenever the line names a place the navigation arrow has a target;
//   * the clock moves only when a phase begins (Game.S.min is read at every step);
//   * moving on is asked ("ready?"), free periods open with the chooser, day 2 has no dawn summons and no nursery errand,
//     and the family is at breakfast in the Great Hall on day 2.
// Usage: node tools/phase-check.js [outdir] [days, default "1,2,3"; add 7 for a battle day]
// By real taps (touchscreen): every card button, every scene line and choice, the whole staged court.
// NOT by taps: walking. The king is put in the area the arrow leads to and his walk to the place is fast-forwarded
// (the phase must then begin by itself on arrival). The lesson, the rides and the battle are not played: the lesson and
// the ride are reported home the way the adventure page reports them (Game.S.seen.drillBack, Game.missionDone) and the
// battle through Game.battleDone, after the tool has checked that the gate really opens the right page.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', days = (process.argv[3] || '1,2,3').split(',').map(Number), b = await chromium.launch(), problems = []; let ne = 0;
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
  // every change of phase is written down by the page itself (Phase.on), with the day and the household minute it was made at
  await p.addInitScript(() => { window.addEventListener('DOMContentLoaded', () => { try { if (typeof Phase === 'undefined' || !Phase.on) return; Phase.on(id => { try { const L = JSON.parse(localStorage.getItem('phasecheck') || '[]'); L.push([Game.S.day, id, Game.S.min]); localStorage.setItem('phasecheck', JSON.stringify(L)); } catch (e) { } }); } catch (e) { } }); });
  p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const wait = ms => p.waitForTimeout(ms), bad = m => { if (problems.indexOf(m) < 0) problems.push(m); console.log('  !! ' + m); }, shots = {};
  const shot = async n => { if (shots[n]) return; shots[n] = 1; await wait(500); await p.screenshot({ path: out + '/phase-' + n + '.png' }); };
  const king = () => p.url().indexOf('king.html') >= 0;
  const look = () => p.evaluate(() => { const q = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.textContent : ''; }, n = Advisor.now() || {}, vis = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0; };
    return { day: Game.S.day, ph: Phase.cur(), st: Game.S.phase.st || '', min: Game.S.min, clock: Game.clock(), hday: q('#hday'), now: q('#hnow'), to: n.to ? (typeof n.to === 'string' ? n.to : JSON.stringify(n.to)) : '', act: !!n.act, card: q('#card.on .ctitle'), ops: [...document.querySelectorAll('#card.on .cop:not(.off)')].map(e => e.textContent), scene: GameUI.inScene() ? GameUI.sceneNow() || '?' : '', court: !!(window.Court && Court.state && (Court.state().active || Court.state().waiting)), open: GameUI.isOpen(), area: __cs.cur().id, busy: __cs.busy(),
      bbox: vis('bbox'), badge: q('#bellb'), scwait: vis('scwait'), wp: !!Advisor._wp(), guide: Advisor.guideOn(), rack: typeof Drill !== 'undefined' && Drill.state().phase === 'pick', fight: typeof Drill !== 'undefined' ? Drill.state().fight : null, prep: typeof Prep !== 'undefined' && Prep.active() ? Prep.state().step : '', title: (() => { const t = document.getElementById('titlescreen'); return !!t && t.classList.contains('on'); })() }; });
  // the invariants, read at every step
  const seq = []; let last = null;
  const check = async where => { if (!king()) return null; const s = await look().catch(() => null); if (!s) return null;
    if (!last || last.ph !== s.ph || last.day !== s.day) { seq.push(s.day + ':' + s.ph); console.log('-- day ' + s.day + ' · ' + s.ph + ' · ' + s.hday + ' · "' + s.now + '"' + (s.to ? '  -> ' + s.to : '')); }
    else if (last.min !== s.min) bad('day ' + s.day + ' ' + s.ph + ': the clock moved within a phase (' + last.min + ' -> ' + s.min + ') at ' + where);
    if (!s.open && !s.title && !s.fight) { if (!s.now) bad('day ' + s.day + ' ' + s.ph + ': the strip has no line (' + where + ')');
      if (s.bbox) bad('day ' + s.day + ' ' + s.ph + ': the red box button is showing'); if (s.badge && s.badge !== '1') bad('day ' + s.day + ' ' + s.ph + ': the bell has a badge of ' + s.badge);
      if (s.scwait && !(s.day === 1 && s.ph === 'wake')) bad('day ' + s.day + ' ' + s.ph + ': a second marker (someone waiting) is showing');
      if (s.to && !s.guide && !s.wp && !s.busy && !s.atGoal) { const near = await p.evaluate(() => { const n = Advisor.now(), t = n && n.to && Advisor.resolve(n.to); if (!t) return false; if (t.dyn) Object.assign(t, t.dyn() || {}); const K = __cs.K(); return __cs.cur().id === t.a && (t.x === undefined || Math.hypot(K.x - t.x, K.y - t.y) < 3); }); if (!near) bad('day ' + s.day + ' ' + s.ph + ': the line names a place (' + s.to + ') but the arrow has no target'); }
      if (!/^Day \d+ · /.test(s.hday) || s.hday.indexOf(await p.evaluate(() => Phase.name(Phase.cur()))) < 0) bad('the strip does not name the phase: ' + s.hday); }
    last = s; return s; };
  const tapEl = async (sel, text) => { const r = await p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && (!text || e.textContent.indexOf(text) >= 0)); if (!e) return null; const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y); return { x, y, ok: !!at && (at === e || e.contains(at)), t: e.textContent.slice(0, 60) }; }, [sel, text || '']);
    if (!r) return null; if (!r.ok) await p.evaluate(([sel, text]) => [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && (!text || e.textContent.indexOf(text) >= 0)).click(), [sel, text || '']); else await p.touchscreen.tap(r.x, r.y); return r.t; };
  const pump = n => p.evaluate(n => { for (let i = 0; i < n && !GameUI.isOpen(); i++) __cs.update(1 / 30); }, n || 30);
  // one scene, tap by tap; pick(ops) chooses; returns what was said
  const playScene = async (pick, shotName) => { const said = [], ids = []; said.ids = ids; let n = 0, run = 0, worst = 0;
    while (n++ < 80 && king() && await p.evaluate(() => GameUI.inScene()).catch(() => false)) {
      const s = await p.evaluate(() => { const e = document.querySelector('.sbub.on:not(#cbub)'), sc = document.getElementById('scene'); return { id: GameUI.sceneNow(), bub: e ? e.textContent : '', panel: sc.classList.contains('on') && !sc.classList.contains('gone') ? ((sc.querySelector('.swho') || {}).textContent || '') + ': ' + ((sc.querySelector('.ssay') || {}).textContent || '') : '', ops: [...sc.querySelectorAll('.sop')].filter(q => q.getClientRects().length > 0).map(q => q.textContent) }; });
      if (s.id && ids.indexOf(s.id) < 0) ids.push(s.id); const text = s.bub ? '(bubble) ' + s.bub.replace('▾', ': ') : '(panel) ' + s.panel; if (said[said.length - 1] !== text) said.push(text);
      if (shotName && (s.ops.length || n > 2)) { await shot(shotName); shotName = null; }
      if (s.ops.length) { const k = Math.max(0, Math.min(typeof pick === 'function' ? pick(s.ops) : pick || 0, s.ops.length - 1)); said.push('   > ' + s.ops[k]); await tapEl('#scene .sop', s.ops[k].slice(0, 28)); worst = Math.max(worst, run + 1); run = 0; await wait(350); } else { run++; await p.touchscreen.tap(195, 470 + (n % 3) * 30); }
      await wait(260); }
    if (Math.max(worst, run) > 7) bad('a scene ran ' + Math.max(worst, run) + ' taps without a choice: ' + (said[0] || '').slice(0, 60));
    return said; };
  const playCourt = async () => { let n = 0, last = '', lastTap = '', stuck = 0, rulings = 0;
    if (await p.evaluate(() => Court.state().waiting)) { bad('the court made the king wait for eight o\'clock'); await tapEl('#cpanel .sop'); }
    while (n++ < 320 && king()) { const s = await p.evaluate(() => { const q = sel => { const e = document.querySelector(sel); return e ? e.textContent : ''; }; return { st: Court.state(), scene: GameUI.inScene(), card: q('#card.on .ctitle'), who: q('#cpanel.on .swho'), text: q('#cpanel.on .ssay'), ops: [...document.querySelectorAll('#cpanel.on:not(.bub) .sop:not(.off)')].map(e => e.textContent), held: !!Game.S.today.court }; });
      if (s.card) break; if (s.scene) { await playScene(0); continue; } if (!s.st.active) { if (s.held) break; await wait(250); continue; }
      const key = s.who + '|' + s.text; if (s.ops.length) { if (/^The king rules/.test(s.who)) { rulings++; await wait(700); } await tapEl('#cpanel .sop:not(.off)'); } else if (key !== lastTap) { lastTap = key; await p.touchscreen.tap(200, 300 + (n % 3) * 40); } else if (++stuck % 8 === 0) await p.touchscreen.tap(200, 300);
      last = key; await wait(240); }
    return rulings; };
  // walk to where the arrow leads: the area by the door (fast), the place on foot (fast-forwarded), and then stand still
  const walk = async () => { const t = await p.evaluate(() => { const n = Advisor.now(), t = n && n.to && Advisor.resolve(n.to); if (!t) return null; if (t.dyn) { const q = t.dyn(); if (!q) return null; Object.assign(t, q); } return { a: t.a, x: t.x, y: t.y, z: t.z || 0, here: __cs.cur().id }; });
    if (!t) return false;
    if (t.here !== t.a) { await p.evaluate(a => __cs.enter(a, null), t.a); await p.waitForFunction(a => !__cs.busy() && __cs.cur().id === a, t.a, { timeout: 90000 }); await wait(700); await pump(20); await wait(200); }
    if (t.x !== undefined) { const ok = await p.evaluate(t => { const n0 = Advisor.now(), r = n0 && n0.to && Advisor.resolve(n0.to); if (r && r.dyn) Object.assign(r, r.dyn() || {}); const g = r && r.x !== undefined ? r : t, A = Castle.api, K = A.K(), n = A.nearest(g.x, g.y, g.z || 0, 2.5) || [g.x, g.y, g.z || 0]; if (!A.walkTo(n[0], n[1], n[2])) return false; let k = 0; while (K.path && k++ < 6000 && !GameUI.isOpen()) __cs.update(1 / 30); return true; }, t); if (!ok) bad('could not walk to ' + JSON.stringify(t)); }
    await pump(40); await wait(350); return true; };

  // what to take from the chooser, by day and period (nothing listed: straight on)
  const PLAN = { '1:freeA': ['greatsword'], '1:freeB': ['bath'], '2:freeA': ['red box'], '2:freeB': ['bath'], '3:freeA': ['Wren'], '3:freeB': [] };
  const taken = {}, facts = { asked: [], choosers: [], hallFamily: null, d2wake: '', d2roll: null, said: {} };
  const onAdventure = async () => {      // the lesson and the ride are not played here: reported home as the adventure page reports them
    await wait(1500); const u = p.url(), h = u.split('#')[1] || '';
    if (/^drill-/.test(h)) { console.log('   (the lesson opened on the adventure page: ' + h + '; reported as passed)'); await p.evaluate(h => { const id = h.slice(6); Game.S.seen.drillBack = { id, name: 'Greatsword', passed: true, day: Game.S.day }; Game.S.seen.drill1 = Game.S.seen.drill1 || Game.S.day; Game.save(); try { localStorage.removeItem('harrowmark.drill'); } catch (e) { } }, h); await p.goto(ROOT + 'hd/king.html#BK0'); }
    else if (u.indexOf('war.html') >= 0) { console.log('   (the gate opened the battle: war.html#' + h + '; reported as won)'); facts.war = h; await p.waitForFunction(() => window.Game && Game.battleDone, null, { timeout: 60000 }); await p.evaluate(n => { Game.battleDone(+n, 'won'); }, h); await p.goto(ROOT + 'hd/king.html'); }
    else { console.log('   (the gate opened the ride: adventure.html#' + h + '; reported as a success)'); facts['ride' + (await p.evaluate(() => Game.S.day))] = h; await p.waitForFunction(() => window.Game && Game.missionDone, null, { timeout: 60000 }); await p.evaluate(h => { Game.missionDone(h, 'success', {}); }, h); await p.goto(ROOT + 'hd/king.html#bailey'); }
    await p.waitForFunction(() => typeof Phase !== 'undefined' && window.__cs && __cs.cur() && !__cs.busy(), null, { timeout: 90000 }); await wait(1500);
    if (await p.evaluate(() => { const t = document.getElementById('titlescreen'); return !!t && t.classList.contains('on'); })) { await tapEl('#tgo'); await wait(800); }
  };
  // one step of play; returns false when there was nothing to do
  const step = async () => {
    if (!king()) { await onAdventure(); return true; }
    const s = await check('step'); if (!s) { await wait(500); return true; } const key = s.day + ':' + s.ph;
    if (s.court) { await shot('court-d' + s.day); const r = await playCourt(); console.log('   court: ' + r + ' rulings'); await wait(900); return true; }
    if (s.scene) { const ask = s.scene === 'ph_ready', nm = s.scene === 'ph_ready' && !shots['ready'] ? 'ready' : s.scene === 'ph_breakfast' && s.day === 2 ? 'd2-breakfast' : s.scene === 'ph_brief' || (s.scene === 'ph_ready' && s.ph === 'brief') ? 'brief-d' + s.day : s.scene === 'ph_debrief' ? 'debrief-d' + s.day : null;
      if (s.scene === 'ph_breakfast' && s.day === 2) facts.hallFamily = await p.evaluate(() => ({ area: __cs.cur().id, seated: ['Queen Elinor', 'Prince Tam'].filter(n => { const m = GameStaff.sprite(n); return m && !m.off && m.p.sit; }).length, wren: !!(GameStaff.sprite('Princess Wren') && !GameStaff.sprite('Princess Wren').off) }));
      const said = await playScene(ops => { const i = ops.findIndex(o => /^(To |Ready|Tell me|Make ready|Arm me|Go on)/.test(o)); return i >= 0 ? i : 0; }, nm);
      (facts.said[key] = facts.said[key] || []).push(...said); if (ask || said.ids.indexOf('ph_ready') >= 0) facts.asked.push(key + '>' + (said.filter(l => /^   > /.test(l)).pop() || '').slice(5)); console.log(said.map(l => '      ' + l.slice(0, 170)).join('\n')); await wait(400); return true; }
    if (s.fight) { if (!s.fight.live) { await wait(500); return true; } await shot('lesson'); console.log('   (the lesson is fought in the hall: the straw men are knocked down by the tool, not by gestures)');
      for (let i = 0; i < 8; i++) { const st = await p.evaluate(() => { const c = window.__ct, f = c.F().find(f => f.team === 1 && f.alive); if (f) { f.hp = 0; c.die(f); } const d = Drill.state().fight; return d && d.passed; }); await wait(400); if (st) break; }
      await wait(600); await p.evaluate(() => Drill.stop()); await wait(900); return true; }
    if (/^(weapons|squad|horses|leave)$/.test(s.prep)) { await shot('prep-' + s.prep + '-d' + s.day); (facts.prep = facts.prep || []).push(s.day + ':' + s.prep);
      if (s.prep === 'horses') { await tapEl('#prep button[data-id^="h:"]'); await wait(300); } if (!(await tapEl('#prep button[data-id="ok"]'))) bad('day ' + s.day + ': making ready (' + s.prep + ') has no way on'); await wait(900); return true; }
    if (s.rack) { await shot('rack'); if (!(await tapEl('#drack button'))) bad('the rack is open with nothing on it'); await wait(600); await playScene(0); await wait(1200); return true; }
    if (s.card) { const t = s.card, ops = s.ops;
      if (/^(Free time|Before bed)$/.test(t)) { facts.choosers.push(key + ' [' + ops.join(' | ') + ']'); console.log('   chooser: ' + ops.join(' | ')); await shot('chooser-d' + s.day + '-' + s.ph); if (ops.length > 6) bad(key + ': the chooser has ' + (ops.length - 2) + ' offers');
        const want = (PLAN[key] || []).find(w => !(taken[key + w]) && ops.some(o => o.toLowerCase().indexOf(w.toLowerCase()) >= 0));
        if (want) { taken[key + want] = 1; await tapEl('#card.on .cop:not(.off)', ops.find(o => o.toLowerCase().indexOf(want.toLowerCase()) >= 0).slice(0, 14)); } else if (!(await tapEl('#card.on .cop:not(.off)', 'Straight to')) && !(await tapEl('#card.on .cop:not(.off)', 'On to the evening')) && !(await tapEl('#card.on .cop:not(.off)', 'To bed'))) bad(key + ': the chooser has no way on'); }
      else if (/Dunstan has the horses|The Host is drawn up/.test(t)) { await shot('gate-d' + s.day); if (ops.length !== 2) bad(key + ': the gate offers ' + ops.length + ' things: ' + ops.join(' | ')); await tapEl('#card.on .cop:not(.off)', /Host/.test(t) ? 'Take the field' : 'Ride out'); await wait(1200); }
      else if (/End the day/.test(t)) await tapEl('#card.on .cop:not(.off)', 'To bed');
      else if (/Into Underwall/.test(t)) await tapEl('#card.on .cop:not(.off)', 'No knights');
      else { if (/The court has risen|morning word/i.test(t)) bad(key + ': an old card opened: ' + t); if (t === 'Before six' && s.day === 2) facts.d2wake = 'Before six'; if (/middle of the night/i.test(t)) bad('day 2 opened with the dawn summons'); await tapEl('#card.on .cop:not(.off)'); }
      await wait(350); return true; }
    if (s.open || s.busy) { await wait(400); return true; }
    if (s.day === 1 && s.ph === 'wake' && /bell|Tap Ambrose/.test(s.now)) { await tapEl('#bell'); await wait(1200); await pump(60); await wait(400); return true; }
    if (s.act && /tap here/.test(s.now)) { await tapEl('#hnow'); await wait(500); return true; }
    if (s.to) { if (key === '2:court' && !facts.d2roll) facts.d2roll = await p.evaluate(() => GameUI.buildDocket().map(it => typeof it === 'string' ? it : 'scene:' + it.scene));
      if (s.ph === 'breakfast' && s.day === 2) { await walk(); await shot('d2-hall'); } else await walk();
      await check('after walking'); return true; }
    // a prompt in the world (Alys at the bedside): take its first verb; in the town: walk home
    if (await tapEl('.wprompt .wverb')) { await wait(500); return true; }
    if (await p.evaluate(() => GameUI.isTown(__cs.cur().id))) { await shot('town'); await p.evaluate(() => __cs.enter('bailey', null)); await p.waitForFunction(() => !__cs.busy() && __cs.cur().id === 'bailey', null, { timeout: 90000 }); await wait(600); return true; }
    await pump(30); await wait(300); return false; };

  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(5000);
  const first = days[0];
  if (first > 1) { await p.evaluate(d => { const S = Game.S; while (S.day < d) { S.today.court = true; S.today.meals = 2; Game.endDay(); } Game.save(); }, first); await p.reload(); await wait(5000); }
  await tapEl('#tgo'); await wait(700);
  for (const d of days) {
    if (await p.evaluate(() => Game.S.day) !== d) { bad('expected day ' + d + ', found day ' + await p.evaluate(() => Game.S.day)); break; }
    const row = await p.evaluate(() => Phase.row()); let idle = 0, n = 0; console.log('==== day ' + d + ' · row: ' + row.join(' > '));
    while (n++ < 900) { const day = king() ? await p.evaluate(() => Game.S.day).catch(() => d) : d; if (day !== d) break; const did = await step(); idle = did ? 0 : idle + 1;
      if (idle === 12) { const s = await look(); await p.screenshot({ path: out + '/phase-stuck-d' + d + '.png' }); bad('day ' + d + ': stuck in ' + s.ph + ' (' + s.st + ') "' + s.now + '" in ' + s.area); break; } }
    const L = await p.evaluate(() => JSON.parse(localStorage.getItem('phasecheck') || '[]')), got = L.filter(e => e[0] === d).map(e => e[1]).filter((x, i, a) => x !== a[i - 1]), row2 = row;
    { const at = {}; for (const e of L.filter(e => e[0] === d)) { if (at[e[1]] !== undefined && at[e[1]] !== e[2]) bad('day ' + d + ' ' + e[1] + ' began at two different times'); at[e[1]] = e[2]; } let prev = -1; for (const id of got) { if (at[id] < prev) bad('day ' + d + ': the clock went backwards into ' + id); prev = at[id]; } }
    console.log('   the page\'s own record: ' + got.join(' > '));
    if (got.join() !== row2.join()) bad('day ' + d + ': phases ' + got.join(' > ') + ' but the row is ' + row2.join(' > '));
    if (problems.some(x => /stuck/.test(x))) break;
  }
  await check('end'); await shot('next-morning');
  // what the days must have had in them
  const need = (c, m) => { if (!c) bad(m); };
  if (days.indexOf(1) >= 0) { const s1 = Object.keys(facts.said).filter(k => k.indexOf('1:') === 0).map(k => facts.said[k].join(' ')).join(' ');
    need(/same shape/.test(s1), 'day 1: the Chamberlain does not explain the shape of the day'); need(facts.choosers.some(c => c.indexOf('1:freeA') === 0), 'day 1 has no first free period'); need(facts.choosers.some(c => c.indexOf('1:freeB') === 0), 'day 1 has no evening free period');
    need(/lesson done/.test(s1), 'day 1: after the lesson he does not say it is done'); need(/Appleby/.test((facts.said['1:brief'] || []).join(' ') + (facts.said['1:freeA'] || []).join(' ')), 'day 1 has no brief for Appleby'); need(facts.ride1 === 'orchard-boar', 'day 1 rode ' + facts.ride1); }
  if (days.indexOf(2) >= 0) { need(facts.d2wake === 'Before six', 'day 2 did not open at six'); need(facts.hallFamily && facts.hallFamily.area === 'W0' && facts.hallFamily.seated === 2, 'day 2: the family is not at the high table in the Great Hall: ' + JSON.stringify(facts.hallFamily)); need(facts.hallFamily && !facts.hallFamily.wren, 'day 2: Wren is at breakfast');
    need(/fever/i.test((facts.said['2:breakfast'] || []).join(' ')), 'day 2: the fever is not told at breakfast'); need(facts.d2roll && facts.d2roll.indexOf('scene:sickroom') < 0, 'day 2: the sickroom is on the court roll: ' + facts.d2roll); need(/feverwort/i.test((facts.said['2:brief'] || []).join(' ')), 'day 2: the brief does not ask for the feverwort'); need(facts.ride2 === 'wrens-fever', 'day 2 rode ' + facts.ride2);
    need(/free/i.test((facts.said['2:freeA'] || []).join(' ')), 'day 2: he does not say the hour is free'); }
  if (days.indexOf(7) >= 0) need(facts.war === '1', 'day 7: the gate did not open the first battle (' + facts.war + ')');
  for (const d of days) for (const k of ['court', 'supper']) need(k === 'supper' || facts.asked.some(a => a.indexOf(d + ':') === 0 && /court|council/i.test(a)), 'day ' + d + ': nobody asked "ready?" before ' + k);
  console.log('asked "ready?" in: ' + facts.asked.join(', ')); console.log('choosers:\n  ' + facts.choosers.join('\n  ')); console.log('phases: ' + seq.join(' > '));
  console.log('problems: ' + (problems.length ? '\n  ' + problems.join('\n  ') : 'none')); console.log('page errors: ' + ne);
  await b.close(); process.exit(ne || problems.length ? 1 : 0);
})();
