// Plays the whole of day 1 of hd/king.html from a fresh save on a phone-sized screen (390x844), in the order the
// day is meant to go: wake (Alys), the Chamberlain at the door, the bell and the short ledger, family breakfast,
// the staged court, the lesson that begins at the rack and is fought in the training hall itself, the
// ride to Appleby, the family supper, bed, and the second morning.
// The day runs on the railroad of phases (hd/js/game_phase.js, docs/DESIGN.md 21): between the beats the Chamberlain asks
// "ready?", after court and after the ride he lays out a free hour (here: the lesson, then straight to supper), the news of
// the ride comes before the armoury (game_prep.js), and day 2 opens at six with no summons and no nursery errand.
//   Usage: node tools/day-one.js [outdir]
// What is done by real taps (touchscreen): every card button, every scene line and choice, the bell, the ledger
// tile, place tags, the weapon tag on the rack, and the whole court sitting. Walking between areas is not: the king
// is put into each area with __cs.enter and his walk to a tapped place is fast-forwarded. The lesson is played with
// real pointer gestures; the ride is played by a bot through the page's own simulation, as tools/adventure-bot.js does.
// Checked: no page errors; the beats come in order; scenes with the speaker present are delivered as bubbles that
// stay on the screen, below the top strip, clear of the bell and off the speaker's body; no stretch of more than four
// taps without a choice or the end of the beat; the ledger shows at most four tiles on day 1.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', b = await chromium.launch(), problems = [], beats = []; let ne = 0;
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
  p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const wait = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: out + '/day1-' + n + '.png' }), bad = m => { problems.push(m); console.log('  !! ' + m); };
  const beat = n => { beats.push(n); console.log('== ' + n + ' · ' + (p.url().indexOf('king.html') >= 0 ? '' : '(adventure page)')); };
  const clock = () => p.evaluate(() => Game.clock());
  // a real tap on the middle of an element, only if the element is what a finger would reach there
  const tapEl = async (sel, text) => { const r = await p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && (!text || e.textContent.indexOf(text) >= 0)); if (!e) return null; const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y); return { x, y, ok: !!at && (at === e || e.contains(at)), t: e.textContent.slice(0, 60) }; }, [sel, text || '']);
    if (!r) return null; if (!r.ok) { bad('"' + r.t + '" (' + sel + ') is under something else at ' + Math.round(r.x) + ',' + Math.round(r.y)); await p.evaluate(([sel, text]) => [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && (!text || e.textContent.indexOf(text) >= 0)).click(), [sel, text || '']); } else await p.touchscreen.tap(r.x, r.y); return r.t; };
  const card = () => p.evaluate(() => { const e = document.querySelector('#card.on'); return e ? { title: (e.querySelector('.ctitle') || {}).textContent || '', ops: [...e.querySelectorAll('.cop:not(.off)')].map(q => q.textContent) } : null; });
  const cardTap = async text => { const t = await tapEl('#card.on .cop:not(.off)', text); await wait(260); return t; };
  // one scene, tap by tap: returns what was said and how
  const playScene = async (name, pick) => {
    let run = 0, worst = 0, n = 0, bub = 0, pan = 0, shotDone = false; const said = [];
    for (let i = 0; i < 20 && !(await p.evaluate(() => GameUI.inScene())); i++) await wait(150);
    if (!(await p.evaluate(() => GameUI.inScene()))) { bad(name + ': the scene did not start'); return { bub, pan, said }; }
    while (n++ < 90 && await p.evaluate(() => typeof GameUI !== 'undefined' && GameUI.inScene()).catch(() => false)) {
      const s = await p.evaluate(() => { const e = document.querySelector('.sbub.on:not(#cbub)'), sc = document.getElementById('scene'), R = q => { const r = q.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, bell = document.getElementById('bell'), hud = document.getElementById('hud');
        return { id: GameUI.sceneNow(), bub: e ? { r: R(e), text: e.textContent, at: GameUI.bubbleAt() } : null, panel: sc.classList.contains('on') && !sc.classList.contains('gone') ? (sc.querySelector('.ssay') || sc).textContent : '', who: (sc.querySelector('.swho') || {}).textContent || '', ops: [...sc.querySelectorAll('.sop')].filter(q => q.getClientRects().length > 0).map(q => q.textContent), bell: bell && bell.getClientRects().length > 0 && getComputedStyle(bell).display !== 'none' ? R(bell) : null, hud: hud.getBoundingClientRect().bottom, opR: [...sc.querySelectorAll('.sop')].filter(q => q.getClientRects().length > 0).map(R) }; }).catch(() => null);
      if (!s) break; const text = s.bub ? s.bub.text : s.panel;
      if (s.bub) { bub++; const r = s.bub.r; said.push('  (bubble) ' + text.replace('▾', ': ').slice(0, 150));
        if (r[0] < -1 || r[2] > 391 || r[1] < s.hud - 1 || r[3] > 844) bad(name + ': bubble off the screen or under the strip ' + r.map(Math.round) + ' "' + text.slice(0, 40) + '"');
        if (s.bell && r[0] < s.bell[2] && r[2] > s.bell[0] && r[1] < s.bell[3] && r[3] > s.bell[1]) bad(name + ': bubble over the bell "' + text.slice(0, 40) + '"');
        if (s.bub.at && s.bub.at[0] > r[0] && s.bub.at[0] < r[2] && s.bub.at[1] > r[1] && s.bub.at[1] < r[3]) bad(name + ': bubble covers its speaker "' + text.slice(0, 40) + '"');
        for (const o of s.opR) if (r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]) bad(name + ': bubble over a choice "' + text.slice(0, 40) + '"');
        if (text.length > 215) bad(name + ': a bubble of ' + text.length + ' characters'); }
      else { pan++; said.push('  (panel)  ' + (s.who ? s.who + ': ' : '') + text.slice(0, 150)); if (text.length > 200) bad(name + ': a paragraph of ' + text.length + ' characters: "' + text.slice(0, 50) + '"'); }
      if (!shotDone && (s.bub || n > 1)) { shotDone = true; await wait(700); await shot(name); }
      if (s.ops.length) { for (const o of s.opR) if (o[3] > 844 || o[0] < 0 || o[2] > 390) bad(name + ': a choice is off the screen'); if (s.ops.length > 4) bad(name + ': ' + s.ops.length + ' choices');
        if (await p.evaluate(() => !!document.querySelector('#scene .wdr-t'))) { const ts = await p.evaluate(() => [...document.querySelectorAll('#scene .wdr-t')].map(e => e.dataset.id)); said.push('     (outfits shown: ' + ts.join(', ') + ')'); if (ts.some(t => /armour|lion|harness|brig/.test(t))) bad(name + ': battle dress is offered at waking'); await tapEl('#scene .wdr-t[data-id="campaign"]'); await wait(500); await shot(name + '-outfits'); }
        const k = Math.max(0, Math.min(typeof pick === 'function' ? pick(s.ops) : pick || 0, s.ops.length - 1)); said.push('     > ' + s.ops[k] + '   [of ' + s.ops.length + ']'); await tapEl('#scene .sop', s.ops[k].slice(0, 30)); worst = Math.max(worst, run + 1); run = 0; }
      else { run++; await p.touchscreen.tap(195, 470 + (n % 3) * 30); }
      await wait(300);
    }
    worst = Math.max(worst, run);
    if (worst > 4) bad(name + ': ' + worst + ' taps in a row without a choice');
    console.log(said.join('\n')); console.log('  ' + name + ': ' + bub + ' bubbles, ' + pan + ' panels, longest run ' + worst + ' taps');
    return { bub, pan, said };
  };
  const enter = async (a, port) => { await p.evaluate(([a, port]) => __cs.enter(a, port || null), [a, port]); await p.waitForFunction(a => !__cs.busy() && __cs.cur().id === a, a, { timeout: 60000 }); await wait(900); };
  const walk = () => p.evaluate(() => { const c = __cs, K = c.K(); let n = 0; while (K.path && n++ < 5000) c.update(1 / 30); for (let i = 0; i < 4; i++) c.update(1 / 30); });
  const opened = () => p.evaluate(() => GameUI.isOpen() || !!(window.Court && Court.state && (Court.state().active || Court.state().waiting)) || !!(typeof Drill !== 'undefined' && Drill.state().phase));
  const useTag = async label => { for (let i = 0; i < 12; i++) { if (await opened()) { console.log('  ("' + label + '" began by itself on arrival: the phase does that)'); return true; } if (await p.evaluate(l => [...document.querySelectorAll('.slabel')].some(e => e.textContent === l && e.getClientRects().length > 0), label)) break; await wait(300); }
    const r = await p.evaluate(l => { const e = [...document.querySelectorAll('.slabel')].find(e => e.textContent === l && e.getClientRects().length > 0); if (!e) return null; const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y); return { x, y, ok: at === e && x > 0 && x < innerWidth && y > 0 && y < innerHeight }; }, label);
    if (!r) { bad('no place tagged "' + label + '" in ' + await p.evaluate(() => __cs.cur().id) + ' (tags: ' + await p.evaluate(() => [...document.querySelectorAll('.slabel')].filter(e => e.getClientRects().length > 0).map(e => e.textContent).join(', ')) + ')'); return false; }
    if (r.ok) await p.touchscreen.tap(r.x, r.y); else { console.log('  (the tag "' + label + '" is off the screen or under another; clicked instead of tapped)'); await p.evaluate(l => [...document.querySelectorAll('.slabel')].find(e => e.textContent === l && e.getClientRects().length > 0).click(), label); }
    await wait(200); await walk(); await wait(400); return true; };
  const toSpot = id => p.evaluate(id => { const sp = GameUI.SPOTS.find(q => q.id === id), c = __cs, K = c.K(); if (!sp) return false; const n = Castle.api.nearest(sp.x, sp.y, sp.z, 1.2) || [sp.x, sp.y, sp.z]; Castle.api.walkTo(n[0], n[1], n[2]); let k = 0; while (K.path && k++ < 5000) c.update(1 / 30); for (let i = 0; i < 6; i++) c.update(1 / 30); return Math.hypot(K.x - sp.x, K.y - sp.y) < 2.5; }, id).then(async ok => { await wait(500); return ok; });
  const now = () => p.evaluate(() => document.getElementById('hnow').textContent);
  const phase = () => p.evaluate(() => typeof Phase !== 'undefined' && Phase.active() ? Phase.cur() : '');
  // the railroad between two beats: his "ready?" (the first answer is always yes), and in a free hour the chooser (take `choose`, or go straight on)
  const rail = async (name, choose) => { const said = []; let idle = 0, took = false;
    for (let i = 0; i < 16 && idle < 3; i++) { await p.evaluate(() => { for (let k = 0; k < 24 && !GameUI.isOpen(); k++) __cs.update(1 / 30); }); await wait(350);
      if (await p.evaluate(() => GameUI.inScene())) { idle = 0; said.push(...(await playScene(name, 0)).said); continue; }
      const c = await card(); if (c && /^(Free time|Before bed)$/.test(c.title)) { idle = 0; console.log('  chooser: ' + c.ops.join(' | ')); await shot(name + '-chooser'); if (c.ops.length > 6) bad(name + ': the chooser offers ' + (c.ops.length - 2) + ' things');
        if (choose && !took) { took = true; if (!(await cardTap(choose))) bad(name + ': the chooser has no "' + choose + '"'); if (!/^(Straight|To bed|On to)/.test(choose)) break; } else if (!(await cardTap('Straight to')) && !(await cardTap('To bed')) && !(await cardTap('On to the evening'))) { bad(name + ': the chooser has no way on'); break; } continue; }
      if (c) break; idle++; }
    console.log('  ' + name + ': phase ' + await phase() + ' · what now: ' + await now()); return said; };

  // ---- a fresh reign ----
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(5000);
  await tapEl('#tgo'); await wait(500);
  beat('wake'); let c = await card(); console.log('  card: ' + (c && c.title) + ' · ' + await clock()); if (!c || c.title !== 'Before six') bad('no wake card'); await shot('0-dark'); await cardTap();
  let r = await playScene('1-alys', 0);   // (the outfits are tiles now: the campaign coat is tapped, then the one button)
  if (!r.bub) bad('Alys did not speak in bubbles'); if (!r.said.some(l => /fortnight/i.test(l))) bad('the fever is not mentioned at waking');
  console.log('  wearing: ' + await p.evaluate(() => Wardrobe.describe()) + ' · what now: ' + await now());
  if (await card()) bad('a card opened after Alys: ' + (await card()).title);

  beat('ambrose at the door');
  await p.evaluate(() => { const c = __cs; Castle.api.walkTo(17.6, 8.2, 6.4); let n = 0; while (!GameUI.inScene() && n++ < 1200) c.update(1 / 30); }); await wait(400);
  r = await playScene('2-ambrose', 1); if (!r.bub) bad('Ambrose did not speak in bubbles'); if (!r.said.some(l => /bell/i.test(l))) bad('Ambrose does not show the bell');
  console.log('  what now: ' + await now());
  beat('the bell and the ledger');
  await wait(600); if (!(await tapEl('#bell'))) bad('no bell to tap'); await wait(1600); await p.evaluate(() => { let n = 0; while (!document.querySelector('#card.on') && n++ < 900) __cs.update(1 / 30); }); await wait(500);
  c = await card(); console.log('  ledger: ' + (c ? c.title + ' · ' + c.ops.join(' | ') : 'did not open')); await shot('3-ledger');
  if (!c) bad('the bell did not bring the ledger'); else { if (c.ops.length > 5) bad('the day-1 ledger has ' + c.ops.length + ' buttons'); await cardTap('next'); }
  await wait(500); if (await card()) await cardTap(); console.log('  what now: ' + await now() + ' · guide ' + await p.evaluate(() => Advisor.guideOn()));
  { const sd = await rail('3b-shape'); if (!sd.some(l => /same shape/i.test(l))) bad('the Chamberlain does not explain the shape of the day'); if (await phase() !== 'breakfast') bad('after his explanation the phase is ' + await phase() + ', not breakfast'); }

  beat('family breakfast');
  await enter('T2'); await useTag('Breakfast with the family'); await wait(300);
  console.log('  family at table: ' + await p.evaluate(() => ['Queen Elinor', 'Prince Tam', 'Princess Wren'].filter(n => { const m = GameStaff.sprite(n); return m && m.p.sit; }).length));
  r = await playScene('4-breakfast', 0); if (r.bub < 6) bad('breakfast was not mostly bubbles (' + r.bub + ')');
  let st = await p.evaluate(() => ({ meals: Game.S.today.meals, fam: !!Game.S.flags.met_family, open: Game.S.open.slice(), clock: Game.clock() })); console.log('  after breakfast: ' + JSON.stringify(st) + ' · what now: ' + await now());
  if (!st.fam || st.meals < 1) bad('breakfast did not count'); if (st.open.indexOf('orchard-boar') < 0) bad('breakfast did not raise the ride to Appleby');
  await rail('4b-ready-court'); if (await phase() !== 'court') bad('after breakfast the phase is ' + await phase() + ', not court');

  beat('court');
  await p.evaluate(() => { if (Game.S.min < 7.7 * 60) Game.S.min = 7.7 * 60; }); await enter('W1', 'd2'); await wait(5000);
  await p.evaluate(() => { const K = Castle.api.K(); Castle.api.walkTo(9.5, 21.6, 3.2); let n = 0; while (K.path && n++ < 3000) __cs.update(1 / 30); }); await wait(1500);
  await useTag('Hold court'); await wait(1500);
  let cs = await p.evaluate(() => Court.state()); if (cs.waiting) { await tapEl('#cpanel .sop'); await p.waitForFunction(() => Court.state().active, null, { timeout: 90000 }).catch(() => bad('the court did not open at eight')); }
  { let n = 0, last = '', lastTap = '', stuck = 0, run = 0, worst = 0, cb = 0, cp = 0, shots = 0, adv = 0; const heard = [];
    while (n++ < 300) { const s = await p.evaluate(() => { const q = sel => { const e = document.querySelector(sel); return e ? e.textContent : ''; }, e = document.querySelector('#cbub.on'), bar = document.getElementById('hud').getBoundingClientRect().bottom; return { st: Court.state(), card: q('#card.on .ctitle'), scene: GameUI.inScene(), who: q('#cpanel.on .swho'), text: q('#cpanel.on .ssay'), bub: e ? e.textContent : '', r: e ? (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect()) : null, hud: bar, ops: [...document.querySelectorAll('#cpanel.on:not(.bub) .sop:not(.off)')].map(e => e.textContent) }; });
      if (s.card) break; if (s.scene) { await playScene('5-court-scene', 0); continue; } if (!s.st.active) { if (await p.evaluate(() => !!Game.S.today.court)) break; await wait(250); continue; }
      const key = s.who + '|' + s.text; if (key !== last) { last = key; if (s.bub) { cb++; if (s.r[0] < -1 || s.r[2] > 391 || s.r[1] < s.hud - 1 || s.r[3] > 844) bad('court: bubble off the screen ' + s.r.map(Math.round)); if (shots++ === 0) { await wait(900); await shot('5-court-bubble'); } } else { cp++; if (s.text.length > 200) bad('court: a paragraph of ' + s.text.length + ' characters: "' + s.text.slice(0, 50) + '"'); if (/^The king rules/.test(s.who) && shots++ < 3) { await wait(500); await shot('5-court-ruling'); } }
        heard.push((s.bub ? '  (bubble) ' : '  (panel)  ') + s.who + ': ' + (s.bub ? '' : s.text.slice(0, 120)) + (s.ops.length ? '  > ' + s.ops[0] : '')); }
      if (s.ops.length) { if (/^The king rules/.test(s.who)) { await wait(1300); if (adv++ === 0) await shot('5-court-advice'); if (!(await p.evaluate(() => !!document.querySelector('#cbub.on')))) console.log('  (no adviser bubble over this ruling)'); } await wait(150); await tapEl('#cpanel .sop:not(.off)'); worst = Math.max(worst, run); run = 0; } else if (key !== lastTap) { lastTap = key; run++; await p.touchscreen.tap(200, 300 + (n % 3) * 40); } else if (++stuck % 8 === 0) await p.touchscreen.tap(200, 300);
      await wait(280); }
    console.log(heard.join('\n')); console.log('  court: ' + cb + ' bubbles, ' + cp + ' panels, longest run without a choice ' + worst + ' taps'); if (!cb) bad('nobody at court spoke in a bubble'); if (worst > 4) bad('court: ' + worst + ' taps before a ruling');
    const lg = await p.evaluate(() => Court.log.map(l => l.id + ': ' + l.option + ' (advisers spoke ' + (l.advised || 0) + ' times over the ruling)')); console.log('  ' + lg.join('\n  ')); }
  await wait(1500); c = await card(); console.log('  risen at ' + await clock() + (c ? ' · card: ' + c.title : ' · no card, no red box: the Chamberlain speaks instead')); await shot('6-risen'); if (c) bad('day 1 should rise without a card (got "' + c.title + '")');
  await wait(400); await p.evaluate(() => { let n = 0; while (Court.hall() && n++ < 3000) __cs.update(1 / 30); }); await wait(400); while (await card()) await cardTap();
  await rail('6b-free-hour', 'greatsword'); if (await phase() !== 'freeA') bad('after court the phase is ' + await phase() + ', not the free hour');
  st = await p.evaluate(() => ({ court: Game.S.today.court, box: Game.S.today.box, clock: Game.clock() })); console.log('  after court: ' + JSON.stringify(st) + ' · what now: ' + await now()); if (!st.court) bad('court not held');
  if (!/train|Garrick|sword/i.test(await now())) bad('after court the strip does not point at the training room: ' + await now());

  beat('the training room');
  await enter('BK0'); await wait(1500); await p.evaluate(() => { for (let i = 0; i < 90; i++) __cs.update(1 / 30); }); await wait(600);
  console.log('  Garrick here: ' + await p.evaluate(() => { const m = GameStaff.sprite('Hale Garrick'); return !!m && !m.off; }) + ' · Bryn here: ' + await p.evaluate(() => { const m = GameStaff.sprite('Ser Bryn Oakes'); return !!m && !m.off; }));
  if (!(await toSpot('train'))) bad('could not walk to the training spot'); await shot('7-training-room'); await useTag('Training'); r = await playScene('7-garrick', 0); if (r.bub < 2) bad('the training room did not open in bubbles'); if (!r.said.some(l => /Garrick/i.test(l))) bad('Garrick does not speak');
  await wait(500); st = await p.evaluate(() => Drill.state()); console.log('  rack: ' + JSON.stringify(st)); await shot('8-rack'); if (st.phase !== 'pick' || st.tags.join() !== 'whirl,flail') bad('the rack should offer exactly the Greatsword and the Ball & chain on day 1');
  if (await card()) bad('a card opened in the training room');
  if (!(await tapEl('#drack button', 'Greatsword'))) bad('no Greatsword tag on the rack'); r = await playScene('9-take', 0);
  // the lesson is fought in the training hall itself now (game_drill.js hosts combat.js on the castle page): no page load
  await p.waitForFunction(() => Drill.state().fight && Drill.state().fight.live && typeof Adventure !== 'undefined' && Adventure.state().lesson, null, { timeout: 30000 }).catch(() => bad('the lesson did not start in the hall'));
  beat('the lesson'); if (!/king\.html/.test(p.url())) bad('the lesson left the castle page');
  await wait(1200); await shot('10-lesson'); console.log('  on the sand: ' + JSON.stringify(await p.evaluate(() => ({ area: __cs.cur().id, lesson: Adventure.state().lesson, cardOpen: !!document.querySelector('#card.on, .card.on') }))));
  { const look = () => p.evaluate(() => { const c = __ct, K = c.K(), k = c.kscreen(), d = c.F().filter(f => f.team === 1 && f.alive).map(f => ({ s: c.scr(f.x, f.y, 0.5), d: Math.hypot(f.x - K.x, f.y - K.y) })).sort((a, b) => a.d - b.d), st = Adventure.state(); return { k, d, les: st.lesson, on: !!Drill.state().fight }; }).catch(() => null);
    const toward = (k, t, L) => { const dx = t[0] - k[0], dy = t[1] - k[1], d = Math.hypot(dx, dy) || 1; return [k[0] + dx / d * L, k[1] + dy / d * L]; }, t0 = Date.now(), cl = q => [Math.max(8, Math.min(382, q[0])), Math.max(100, Math.min(770, q[1]))];
    while (Date.now() - t0 < 90000) { const s = await look(); if (!s || !s.on || !s.les || s.les.passed || !s.d.length) { await wait(300); if (!s || !s.on || !s.les || s.les.passed) break; continue; } const k = s.k, t = cl(s.d[0].s);
      try { for (let i = 0; i < 3; i++) { const e = cl(toward(k, t, 110)); await p.mouse.move(k[0], k[1]); await p.mouse.down(); await p.mouse.move((k[0] + e[0]) / 2, (k[1] + e[1]) / 2); await wait(20); await p.mouse.move(e[0], e[1]); await p.mouse.up(); await wait(120); } await p.mouse.move(t[0], t[1]); await p.mouse.down(); await wait(1200); await p.mouse.up(); } catch (e) { break; } }
    console.log('  lesson played for ' + Math.round((Date.now() - t0) / 1000) + ' s'); }
  await p.waitForFunction(() => !Drill.state().fight, null, { timeout: 30000 }).catch(() => bad('passing the lesson did not end it'));
  if (!/king\.html/.test(p.url()) || await p.evaluate(() => __cs.cur().id) !== 'BK0') bad('the king is not in the training hall after the lesson');
  await p.evaluate(() => { for (let i = 0; i < 300 && __cs.K().path; i++) __cs.update(1 / 30); });      // he walks back across the sand to Garrick
  beat('back in the training room'); await wait(1500);
  if (await p.evaluate(() => { const t = document.getElementById('titlescreen'); return !!t && t.classList.contains('on'); })) { console.log('  (title screen on the way back: tapped through)'); await tapEl('#tgo'); await wait(600); }
  r = await playScene('11-verdict', 0); if (!r.said.some(l => /five/i.test(l))) bad('no verdict on the lesson');
  { const sd = r.said.concat(await rail('11b-news')); if (!sd.some(l => /lesson (is )?(done|over)|you are DONE/i.test(l))) bad('nobody says the lesson is over'); if (!sd.some(l => /Appleby/.test(l))) bad('no news of Appleby before the ride'); if (await phase() !== 'prepare') bad('after the news the phase is ' + await phase() + ', not making ready'); }
  st = await p.evaluate(() => ({ drill1: Game.S.seen.drill1, back: !!Game.S.seen.drillBack, clock: Game.clock(), area: __cs.cur().id, learned: Game.S.learned.slice() })); console.log('  ' + JSON.stringify(st) + ' · what now: ' + await now());
  if (!st.drill1 || st.back) bad('the lesson was not recorded'); if (!/Appleby|pigs|gate/i.test(await now())) bad('after the lesson the strip does not point at the ride: ' + await now());

  beat('the gate');
  if (await p.evaluate(() => typeof Prep !== 'undefined' && Prep.active())) {      // making ready (game_prep.js): the armoury wall, who rides, the party at the east gate
    const seen = [];
    for (let i = 0; i < 16 && /king\.html/.test(p.url()); i++) { const stp = await p.evaluate(() => Prep.active() ? Prep.state().step : '').catch(() => ''); if (!stp) break; if (seen[seen.length - 1] !== stp) seen.push(stp);
      if (await p.evaluate(() => GameUI.inScene())) { const g = await playScene('12-garrick-gift', 0); console.log(g.said.join('\n')); if (!g.bub) bad('Garrick did not give the battle dress in bubbles'); if (!(await p.evaluate(() => Wardrobe.armed && Wardrobe.armed()))) bad('the king is not in battle dress after Garrick\'s gift'); continue; }
      if (/^(armoury|stable|gate)$/.test(stp)) { const t = await p.evaluate(() => Prep.target()); if (await p.evaluate(() => __cs.cur().id) !== t.area) await enter(t.area);
        await p.evaluate(t => { const A = Castle.api, K = A.K(), n = A.nearest(t.x, t.y, t.z || 0, 2.5) || [t.x, t.y, 0]; A.walkTo(n[0], n[1], n[2]); let k = 0; while (K.path && k++ < 6000) __cs.update(1 / 30); for (let q = 0; q < 40; q++) __cs.update(1 / 30); }, t); await wait(700); }
      else { await wait(500); await shot('12-ready-' + stp); if (stp === 'horses') { await tapEl('#prep button[data-id^="h:"]'); await wait(300); } if (!(await tapEl('#prep button[data-id="ok"]'))) { bad('making ready (' + stp + ') has no way on'); break; } await wait(900); } }
    console.log('  making ready: ' + seen.join(' > ')); if (seen.indexOf('weapons') < 0 || seen.indexOf('leave') < 0) bad('making ready did not go by the armoury wall and the gate: ' + seen.join(' > '));
  } else {
  await enter('bailey'); await toSpot('gate'); await useTag('Ride out'); await wait(300); c = await card(); console.log('  gate card: ' + (c ? c.title + ' · ' + c.ops.join(' | ') : 'none')); await shot('12-gate'); if (!c || c.ops.length !== 2) bad('the day-1 gate should offer one ride and a way out');
  await cardTap('Ride out'); }
   await p.waitForURL(/adventure\.html#orchard-boar/, { timeout: 20000 }).catch(() => bad('the gate did not open the ride'));
  // a ride made ready in the castle (weapons, companions and the gate: game_prep.js) begins by itself, with no card here;
  // a ride begun any other way still opens on its brief
  beat('the ride'); await p.waitForFunction(() => window.__ct && typeof Adventure !== 'undefined' && (!!document.querySelector('button.go') || (Adventure.state().mission && !Adventure.paused)), null, { timeout: 60000 }).catch(() => bad('the ride did not open'));
  await wait(600); await shot('13-brief'); if (await p.evaluate(() => !document.querySelector('#card.on button.go'))) console.log('  the ride began by itself (made ready in the castle): ' + JSON.stringify(await p.evaluate(() => typeof Squad !== 'undefined' ? Squad.ride() : null))); else console.log('  brief: ' + (await p.evaluate(() => document.querySelector('h2') ? document.querySelector('h2').textContent + ' · ' + [...document.querySelectorAll('p.sub')].map(e => e.textContent).join(' / ') : '')).slice(0, 260));
  for (let i = 0; i < 4 && await p.evaluate(() => Adventure.paused); i++) { await tapEl('button.go'); await wait(700); }
  st = await p.evaluate(() => ({ s: Adventure.state(), nofail: !!Adventure.missions.find(m => m.id === 'orchard-boar').nofail })); console.log('  riding: weapon ' + st.s.weapon + ' · with ' + st.s.party.join(',') + ' · cannot be lost ' + st.nofail); if (!st.nofail || st.s.party.join() !== 'bryn') bad('the day-1 ride should be Ser Bryn\'s, and safe');
  await wait(1500); await shot('14-ride');
  r = await p.evaluate(() => { const c = __ct, Z = Adventure.zone, route = [].concat(...Z.paths), wpn = Adventure.state().weapon, M = c.MODES[wpn]; let wp = 0, low = 1e9;
    for (let i = 0; i < 60 * 240; i++) { const K = c.K(), st = Adventure.state(); if (st.done) break; low = Math.min(low, K.hp);
      const en = c.F().filter(f => f.team === 1 && f.alive && !f.sleep).sort((x, y) => Math.hypot(x.x - K.x, x.y - K.y) - Math.hypot(y.x - K.x, y.y - K.y))[0];
      let t = route[Math.min(wp, route.length - 1)]; if (Math.hypot(t[0] - K.x, t[1] - K.y) < 1.0 && wp < route.length - 1) wp++; const hint = Adventure.hint && Adventure.hint(); if (hint && hint.go) t = hint.go; if (en) t = [en.x, en.y];
      if (wpn === 'whirl' && en && i % 25 === 0) M.up({ el: 0.1, dist: 60, holding: false, wx: t[0], wy: t[1], wx0: K.x, wy0: K.y, wdir: Math.atan2(t[1] - K.y, t[0] - K.x), onKing: false }); K.hold = [t[0], t[1]]; c.sim(1 / 60); if (i % 30 === 0) c.draw(); }
    return { done: Adventure.state().done, low: Math.round(low), hp: Math.round(c.K().hp), result: Adventure.results['orchard-boar'] || null }; });
  console.log('  ride: ' + JSON.stringify(r).slice(0, 300)); if (r.done !== 'success') bad('the ride was not won: ' + r.done);
  await p.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.dataset.v === 'keep' && b.getClientRects().length > 0), null, { timeout: 20000 }).catch(() => bad('no result card after the ride'));
  await wait(500); await shot('15-result'); await tapEl('button[data-v="keep"]'); await p.waitForURL(/king\.html/, { timeout: 20000 }).catch(() => bad('no way home from the ride'));
  beat('home'); if (p.url().indexOf('king.html') < 0) { console.log('  (still on the adventure page: going home by hand so that the rest can be checked)'); await p.evaluate(() => { Game.missionDone('orchard-boar', 'success', {}); }); await p.goto(ROOT + 'hd/king.html#bailey'); } await wait(5000); if (await p.evaluate(() => { const t = document.getElementById('titlescreen'); return !!t && t.classList.contains('on'); })) { await tapEl('#tgo'); await wait(600); }
  await rail('16-home', 'Straight to supper');
  st = await p.evaluate(() => ({ clock: Game.clock(), mission: Game.S.missions['orchard-boar'], needs: Object.fromEntries(Object.entries(Game.S.needs).map(([k, v]) => [k, Math.round(v)])) })); console.log('  ' + JSON.stringify(st) + ' · what now: ' + await now());
  if (st.mission !== 'success') bad('the ride was not reported home'); if (!/supper/i.test(await now())) bad('after the ride the strip does not point at supper: ' + await now());

  beat('family supper');
  await enter('T2'); await toSpot('supper'); await useTag('Family supper'); await wait(600); console.log('  family at table: ' + await p.evaluate(() => ['Queen Elinor', 'Prince Tam', 'Princess Wren'].filter(n => { const m = GameStaff.sprite(n); return m && m.p.sit; }).length)); r = await playScene('17-supper', 0); if (r.bub < 3) bad('supper was not in bubbles');
  await wait(1500); st = await p.evaluate(() => ({ clock: Game.clock(), supper: Life.state().today.supper, meals: Game.S.today.meals })); console.log('  ' + JSON.stringify(st) + ' · what now: ' + await now()); if (st.supper !== 'family') bad('supper did not count');
  await rail('17b-night'); while (await card()) await cardTap();

  beat('bed');
  await enter('N2'); await wait(2500); await toSpot('bed'); await useTag('To bed'); await wait(600);
  for (let i = 0; i < 8; i++) { if (await p.evaluate(() => GameUI.inScene())) { r = await playScene('18-bed', 0); } else { c = await card(); if (!c) { await wait(500); if (!(await card()) && !(await p.evaluate(() => GameUI.inScene()))) break; continue; } console.log('  card: ' + c.title + ' · ' + c.ops.join(' | ')); if (i === 0) await shot('18-bed'); if (/middle of the night|Before six/i.test(c.title)) break; await cardTap(); } await wait(500); }
  st = await p.evaluate(() => ({ day: Game.S.day, clock: Game.clock(), bedLine: (window.__lastBed || '') })); c = await card(); console.log('  day ' + st.day + ' · ' + st.clock + ' · card: ' + (c && c.title)); await shot('19-day2');
  if (st.day !== 2) bad('the day did not end');
  if (await p.evaluate(() => typeof Phase !== 'undefined' && Phase.active())) {      // the railroad: day 2 opens at six like any other, the fever is told at breakfast, and nothing is on the court roll but cases
    if (!c || c.title !== 'Before six') bad('day 2 does not open at six (card: ' + (c && c.title) + ')');
    const d2 = await p.evaluate(() => ({ roll: GameUI.buildDocket().map(it => typeof it === 'string' ? it : 'scene:' + it.scene), phase: Phase.cur(), row: Phase.row().join(' > '), hall: Phase.breakfastAt ? Phase.breakfastAt() : '' })); console.log('  day 2: phase ' + d2.phase + ' · breakfast ' + JSON.stringify(d2.hall) + ' · roll: ' + d2.roll.join(', '));
    if (d2.roll.indexOf('scene:sickroom') >= 0) bad('day 2 still has the sickroom on the court roll'); if (d2.phase !== 'wake') bad('day 2 does not begin with the wake phase');
  } else {
  if (!c || !/middle of the night/i.test(c.title)) bad('day 2 does not open with the night call for Wren\'s fever (card: ' + (c && c.title) + ')');
  if (c) { await cardTap(); const said = await p.waitForFunction(() => { const e = document.querySelector('.wprompt .wtext') || document.querySelector('#card.on'); return e && /fever/i.test(e.textContent) ? e.textContent : null; }, null, { timeout: 40000 }).then(h => h.jsonValue()).catch(() => null);
    console.log('  day 2, Alys: ' + (said || 'nothing about the fever').slice(0, 200)); if (!said) bad('day 2 does not open with Alys and the news of Wren\'s fever'); await shot('20-day2-alys');
    const d2 = await p.evaluate(() => ({ roll: GameUI.buildDocket().map(it => typeof it === 'string' ? it : 'scene:' + it.scene), now: document.getElementById('hnow').textContent })); console.log('  day 2 roll: ' + d2.roll.join(', ') + ' · what now: ' + d2.now); if (d2.roll[0] !== 'scene:sickroom' && !/nursery/i.test(d2.now)) bad('day 2 does not lead to the sickroom'); }
  }

  const order = ['wake', 'ambrose at the door', 'the bell and the ledger', 'family breakfast', 'court', 'the training room', 'the lesson', 'back in the training room', 'the gate', 'the ride', 'home', 'family supper', 'bed'];
  if (beats.join() !== order.join()) bad('beats out of order: ' + beats.join(' > '));
  console.log('beats: ' + beats.join(' > ')); console.log('problems: ' + (problems.length ? '\n  ' + problems.join('\n  ') : 'none')); console.log('page errors: ' + ne);
  await b.close(); process.exit(ne || problems.length ? 1 : 0);
})();
