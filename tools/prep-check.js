// The preparation for a ride and the lesson in the training hall, at phone size (390x844), by real taps.
//   Usage: node tools/prep-check.js [outdir]
// 1. Day 1: only the Greatsword and the Ball & chain exist (Squad.arms, the rack in the hall); the lesson is fought in the
//    hall itself (no page load, no card), and afterwards Garrick says the king is done.
// 2. Day 8 (a save made for the purpose): Prep.begin -> walk to the armoury -> two weapons off the wall -> two companions
//    (each answers in a bubble) -> a mounted ride sends him to the stable -> the east gate, the party assembled -> the ride
//    opens with those weapons and those companions, mounted, with no card.
// 3. On the ride a companion goes down: dragged clear; home again that companion is laid up and cannot be chosen.
// Walking is fast-forwarded (__cs.update); taps on tags and buttons are real touches.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', b = await chromium.launch(), problems = []; let ne = 0;
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
  await p.addInitScript(() => { if (!window.__WITH_PHASE) window.PHASE_OFF = 1; });      // parts 1 to 3 try the preparation by itself; part 4 turns the railroad on
  p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const wait = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: out + '/prep-' + n + '.png' }), bad = m => { problems.push(m); console.log('  !! ' + m); };
  const tapEl = async (sel, text) => { const r = await p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && (!text || e.textContent.indexOf(text) >= 0)); if (!e) return null; const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y); return { x, y, ok: !!at && (at === e || e.contains(at)) && x > 0 && x < innerWidth && y > 0 && y < innerHeight, t: e.textContent }; }, [sel, text || '']);
    if (!r) { bad('nothing to tap: ' + sel + ' ' + (text || '')); return null; } if (!r.ok) bad('"' + r.t + '" (' + sel + ') is off the screen or under something at ' + Math.round(r.x) + ',' + Math.round(r.y)); await p.touchscreen.tap(Math.max(2, Math.min(388, r.x)), Math.max(2, Math.min(842, r.y))); await wait(350); return r.t; };
  const enter = async (a, port) => { await p.evaluate(([a, port]) => __cs.enter(a, port || null), [a, port]); await p.waitForFunction(a => !__cs.busy() && __cs.cur().id === a, a, { timeout: 60000 }); await wait(900); };
  const walkTo = (x, y, z) => p.evaluate(([x, y, z]) => { const c = __cs, K = c.K(), n = Castle.api.nearest(x, y, z, 2); if (!n || !Castle.api.walkTo(n[0], n[1], n[2])) return false; let k = 0; while (K.path && k++ < 6000 && !Castle.paused) c.update(1 / 30); for (let i = 0; i < 20 && !Castle.paused; i++) c.update(1 / 30); return true; }, [x, y, z || 0]);
  const scene = async () => { const said = []; for (let i = 0; i < 12 && !(await p.evaluate(() => GameUI.inScene())); i++) await wait(150); let n = 0;
    while (n++ < 40 && await p.evaluate(() => GameUI.inScene())) { const t = await p.evaluate(() => { const e = document.querySelector('.sbub.on:not(#cbub)'), sc = document.getElementById('scene'); return e ? '(bubble) ' + e.textContent : '(panel) ' + ((sc.querySelector('.swho') || {}).textContent || '') + ' ' + ((sc.querySelector('.ssay') || sc).textContent || ''); }); if (said[said.length - 1] !== t) said.push(t); await p.touchscreen.tap(195, 500); await wait(320); }
    return said; };
  const boot = async (save) => { await p.goto(ROOT + 'hd/king.html'); await p.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('soldierking.v1', s); }, save || null); await p.reload(); await wait(5000); await p.evaluate(() => { window.COURT_PLAIN = 1; }); await p.touchscreen.tap(195, 600); const g = await p.evaluate(() => { const e = document.getElementById('tgo'); if (e && e.getClientRects().length) { e.click(); return 1; } return 0; }); await wait(1200);
    for (let i = 0; i < 6; i++) { if (await p.evaluate(() => !!document.querySelector('#card.on'))) { await p.evaluate(() => { GameUI.close && GameUI.close(); }); await wait(300); } if (await p.evaluate(() => GameUI.inScene())) await scene(); } };

  /* ---------- 1. day 1: two weapons, and a lesson in the hall ---------- */
  console.log('== day 1: the rack and the lesson');
  await boot(null);
  let a = await p.evaluate(() => ({ arms: Squad.arms(), learned: Game.S.learned.slice(), rack: Drill.learnable(), hosted: Drill.hosted(), max: Squad.max(), day: Game.S.day })); console.log('  ' + JSON.stringify(a));
  if (a.arms.join() !== 'whirl,flail') bad('day 1 arms are ' + a.arms); if (a.rack.join() !== 'whirl,flail') bad('day 1 rack is ' + a.rack); if (!a.hosted) bad('the lesson cannot be hosted on the castle page');
  await p.evaluate(() => { Game.S.today.court = true; if (typeof Phase !== 'undefined' && Phase.active && Phase.active()) Phase.go('freeA'); else Game.S.min = 11 * 60; if (Game.hour() < 8) (Game.setClock ? Game.setClock(630) : (Game.S.min = 630)); GameStaff.refresh(); }); await wait(600); for (let i = 0; i < 4; i++) if (await p.evaluate(() => GameUI.inScene())) await scene(); await enter('BK0', 'd8'); await wait(1200);
  await p.evaluate(() => { for (let i = 0; i < 400; i++) __cs.update(1 / 30); }); await shot('1-hall');
  console.log('  Garrick in the hall: ' + await p.evaluate(() => { const m = GameStaff.sprite('Hale Garrick'); return (m ? m.x.toFixed(1) + ',' + m.y.toFixed(1) + (m.off ? ' off' : '') : 'absent') + ' ' + JSON.stringify(GameStaff.where('Hale Garrick')) + ' h ' + Game.hour(); }));
  await p.evaluate(() => { const sp = GameUI.SPOTS.find(q => q.id === 'train'); Castle.api.walkTo(sp.x, sp.y, 0); const K = __cs.K(); let k = 0; while (K.path && k++ < 3000) __cs.update(1 / 30); GameUI.useSpot('train'); }); await wait(500);
  let said = await scene(); console.log(said.map(s => '    ' + s.slice(0, 150)).join('\n')); if (!said.some(s => /ball and chain/i.test(s))) bad('Garrick does not introduce the ball and chain on day 1');
  await wait(500); a = await p.evaluate(() => ({ st: Drill.state(), tags: [...document.querySelectorAll('#drack button[data-w]')].map(e => e.textContent) })); console.log('  rack: ' + JSON.stringify(a)); await shot('2-rack');
  if (a.st.tags.join() !== 'whirl,flail') bad('the day-1 rack shows ' + a.st.tags);
  await tapEl('#drack button[data-w="flail"]'); said = await scene(); console.log(said.map(s => '    ' + s.slice(0, 150)).join('\n'));
  await p.waitForFunction(() => Drill.state().fight && Drill.state().fight.live, null, { timeout: 15000 }).catch(() => bad('the lesson did not start in the hall'));
  await wait(1500); a = await p.evaluate(() => ({ url: location.href.split('/').pop(), area: __cs.cur().id, fight: Drill.state().fight, lesson: Adventure.state().lesson, dummies: __ct.F().filter(f => f.team === 1 && f.alive).length, card: !!document.querySelector('#card.on'), k: [__ct.K().x.toFixed(1), __ct.K().y.toFixed(1)], hud: document.getElementById('cb_wave').textContent })); console.log('  in the hall: ' + JSON.stringify(a)); await shot('3-lesson');
  if (!/king\.html/.test(a.url) || a.area !== 'BK0') bad('the lesson left the training hall'); if (a.card) bad('a card opened for the lesson'); if (a.dummies < 3) bad('no straw men on the sand');
  // real gestures: hold toward the nearest straw man so that the whirling ball reaches it
  for (let i = 0; i < 70; i++) { const q = await p.evaluate(() => { const c = __ct, K = c.K(), st = Adventure.state().lesson, d = c.F().filter(f => f.team === 1 && f.alive).sort((a, b) => Math.hypot(a.x - K.x, a.y - K.y) - Math.hypot(b.x - K.x, b.y - K.y))[0]; return { st, at: d ? c.scr(d.x, d.y, 0.3) : null, k: c.kscreen() }; }); if (!q.st || q.st.passed) break; if (!q.at) { await wait(300); continue; }
    const sd = i % 2 ? 46 : -46, x = Math.max(12, Math.min(378, q.at[0] + sd)), y = Math.max(140, Math.min(760, q.at[1] + sd * 0.4)); await p.mouse.move(x, y); await p.mouse.down(); await wait(650); await p.mouse.move(x + 3, y + 2); await wait(250); await p.mouse.up(); await wait(80); }
  a = await p.evaluate(() => Adventure.state().lesson); console.log('  by gestures: ' + JSON.stringify(a)); await shot('4-lesson-end');
  if (a && !a.passed) { bad('the gestures did not pass the lesson (' + a.broken + '/' + a.need + '); finished by script'); await p.evaluate(() => { const c = __ct; for (let k = 0; k < 6; k++) { const d = c.F().find(f => f.team === 1 && f.alive); if (d) c.die(d, c.K()); } }); }
  await p.waitForFunction(() => !Drill.state().fight, null, { timeout: 15000 }).catch(() => bad('the lesson did not end')); await p.evaluate(() => { for (let i = 0; i < 300 && __cs.K().path; i++) __cs.update(1 / 30); }); await wait(900);
  said = await scene(); console.log(said.map(s => '    ' + s.slice(0, 150)).join('\n')); if (!said.some(s => /Garrick.*(DONE|may go|free to go)/i.test(s))) bad('Garrick does not say the lesson is done');
  a = await p.evaluate(() => ({ url: location.href.split('/').pop(), drill1: Game.S.seen.drill1, drilled: Game.S.arms.flail.drilled, k: [__cs.K().x.toFixed(1), __cs.K().y.toFixed(1), __cs.K().z], paused: Castle.paused, infight: document.body.classList.contains('infight') })); console.log('  after: ' + JSON.stringify(a)); await shot('5-after-lesson');
  if (!a.drill1 || !a.drilled) bad('the lesson was not recorded'); if (a.paused || a.infight || a.k[2] !== 0) bad('the castle was not given back after the lesson');

  // day 1 at the armoury wall: two tags that do not overlap, the ride called what the strip calls it, Ser Bryn settled
  await p.evaluate(() => { Game.S.open = ['orchard-boar']; Prep.begin('orchard-boar'); }); await wait(300); await walkTo(66.2, 20.4); await wait(1500);
  if (await p.evaluate(() => GameUI.inScene())) { said = await scene(); console.log(said.map(s => '    ' + s.slice(0, 150)).join('\n')); await wait(900); a = await p.evaluate(() => typeof Wardrobe !== 'undefined' && Wardrobe.armed && Wardrobe.armed() && Wardrobe.worn()); console.log('  after Garrick\'s gift the king wears: ' + a); if (a !== 'lion') bad('Garrick\'s gift on day 1 did not put the king in the lion surcoat'); }   // (wardrobe.js: the first battle dress)
  await shot('5b-day1-armoury');
  a = await p.evaluate(() => { const bs = [...document.querySelectorAll('#prep button[data-id]')].filter(e => e.dataset.id === 'whirl' || e.dataset.id === 'flail').map(e => e.getBoundingClientRect()), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; return { st: Prep.state(), top: document.querySelector('#prep .ptop').textContent, n: bs.length, overlap: bs.length === 2 && hit(bs[0], bs[1]), off: bs.some(r => r.left < 0 || r.right > innerWidth) }; }); console.log('  day 1 wall: ' + JSON.stringify(a));
  if (a.n !== 2 || a.overlap || a.off) bad('the two day-1 weapon tags overlap or leave the screen'); if (!/Pigs in the orchard/i.test(a.top)) bad('the armoury does not call the ride what the strip calls it: ' + a.top);
  await tapEl('#prep .pbot button[data-id="ok"]'); await wait(900); await shot('5c-day1-squad');
  a = await p.evaluate(() => [...document.querySelectorAll('.pbub')].map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.slice(0, 40), l: Math.round(r.left), r: Math.round(r.right) }; })); console.log('  bubbles: ' + JSON.stringify(a)); if (a.some(q => q.l < 0 || q.r > 390)) bad('a bubble at the armoury runs off the screen');
  await p.evaluate(() => Prep.cancel(true));

  /* ---------- 2. day 4: armoury, companions, stable, gate ---------- */
  console.log('== day 8: preparing for a mounted ride');
  const save = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('soldierking.v1')); s.day = 8; s.min = 13 * 60; s.today = { court: true, box: true, meals: 2, bath: false, start: 1 }; s.open = ['wool-cart']; s.arms = null; s.squad = null; s.flags.met_family = true; return JSON.stringify(s); });
  await boot(save);
  a = await p.evaluate(() => ({ day: Game.S.day, arms: Squad.arms(), fit: Squad.fit().map(r => r.id), max: Squad.max(), mounted: Squad.mounted('wool-cart') })); console.log('  ' + JSON.stringify(a));
  if (a.arms.join() !== 'whirl,flail,bow,hammer,moment,hook') bad('day 8 arms are ' + a.arms);
  await p.evaluate(() => { window.__done = null; Prep.begin('wool-cart', r => { window.__done = r; }); }); await wait(400);
  a = await p.evaluate(() => ({ t: Prep.target(), st: Prep.state() })); console.log('  target: ' + JSON.stringify(a.t)); if (!a.t || a.t.area !== 'BK0') bad('the first target is not the armoury');
  await enter('BK0', 'd8'); await p.evaluate(() => { for (let i = 0; i < 300; i++) __cs.update(1 / 30); }); await walkTo(66.2, 20.4); await wait(700);
  a = await p.evaluate(() => Prep.state()); console.log('  at the armoury: ' + JSON.stringify(a)); await wait(600); await shot('6-armoury-weapons');
  if (a.step !== 'weapons') bad('arriving at the armoury did not open the wall'); if (a.tags.join() !== 'whirl,flail,bow,hammer,moment,hook') bad('the wall shows ' + a.tags);
  console.log('  knights standing ready: ' + await p.evaluate(() => Squad.fit().filter(r => { const m = GameStaff.sprite(r.name); return m && !m.off && Math.abs(m.y - 21) < 1.2 && m.x > 61 && m.x < 71.5; }).map(r => r.id).join(',')));
  await tapEl('#prep button[data-id="whirl"]'); await tapEl('#prep button[data-id="hammer"]'); await tapEl('#prep button[data-id="flail"]');
  a = await p.evaluate(() => Prep.state()); if (a.weapons.join() !== 'hammer,flail') bad('three taps should leave the last two weapons, not ' + a.weapons); console.log('  carrying: ' + a.weapons);
  await tapEl('#prep .pbot button[data-id="ok"]'); await wait(900); await shot('7-armoury-squad');
  a = await p.evaluate(() => Prep.state().party); console.log('  the story sends: ' + (a.join(',') || 'nobody')); for (const k of a) { await tapEl('#prep button[data-id="' + k + '"]'); await wait(200); }      // (the day's lead is chosen beforehand: put him back on the list first)
  await tapEl('#prep button[data-id="isolde"]'); await wait(500); let bub = await p.evaluate(() => [...document.querySelectorAll('.pbub')].map(e => e.textContent)); console.log('  ' + JSON.stringify(bub)); if (!bub.some(t => /Isolde/.test(t))) bad('Isolde said nothing when chosen'); await shot('8-chosen');
  await tapEl('#prep button[data-id="hob"]'); await wait(700); await shot('8b-two');
  a = await p.evaluate(() => Prep.state()); console.log('  party: ' + a.party + ' (max ' + a.maxN + ')'); if (a.party.length !== 2) bad('the party is ' + a.party);
  const party = a.party.slice(), weapons = a.weapons.slice();
  await tapEl('#prep .pbot button[data-id="ok"]'); await wait(900);
  for (let i = 0; i < 3; i++) { const g = await p.evaluate(() => Prep.state().gear); if (!g) break; console.log('  gear screen: ' + g); await shot('8c-gear-' + g); await tapEl('#prep .pbot button[data-id="ok"]'); await wait(900); }   // (what the king wears, what they carry: tapped straight through)
  a = await p.evaluate(() => ({ st: Prep.state(), t: Prep.target(), paused: Castle.paused })); console.log('  then: ' + JSON.stringify(a)); if (a.st.step !== 'stable' || a.t.label !== 'The horses') bad('a mounted ride did not send him to the stable'); if (a.paused) bad('the castle stayed paused after the armoury');
  await enter('bailey', 'd8'); await p.evaluate(() => { for (let i = 0; i < 200; i++) __cs.update(1 / 30); }); await walkTo(79.5, 26.7); await wait(800); await shot('9-stable');
  a = await p.evaluate(() => Prep.state()); if (a.step !== 'horses') bad('the stable did not open: ' + a.step);
  await tapEl('#prep button[data-id="h:Pepper"]'); await wait(300); await tapEl('#prep .pbot button[data-id="ok"]'); await wait(500);
  await p.evaluate(() => { for (let i = 0; i < 500; i++) __cs.update(1 / 30); }); await walkTo(82.5, 29.5); await wait(900); await shot('10-gate');
  a = await p.evaluate(() => ({ st: Prep.state(), at: Squad.picked().map(id => { const m = GameStaff.sprite(Squad.get(id).name); return m && !m.off ? [id, m.x.toFixed(1), m.y.toFixed(1)] : [id, 'absent']; }) })); console.log('  at the gate: ' + JSON.stringify(a));
  if (a.st.step !== 'leave') bad('the gate did not gather the party: ' + a.st.step); if (a.at.some(q => q[1] === 'absent' || Math.hypot(q[1] - 82.5, q[2] - 29.5) > 3)) bad('the party is not assembled at the gate');
  await tapEl('#prep .pbot button[data-id="ok"]');
  await p.waitForURL(/adventure\.html#wool-cart/, { timeout: 20000 }).catch(() => bad('the gate did not open the ride'));
  await p.waitForFunction(() => window.__ct && typeof Adventure !== 'undefined' && Adventure.state().mission && !Adventure.state().paused, null, { timeout: 60000 }).catch(() => bad('the ride did not begin without cards'));
  await wait(2500); a = await p.evaluate(() => ({ st: Adventure.state(), card: document.getElementById('card').classList.contains('on'), ride: Squad.ride(), mounted: !!__ct.K().mounted, mode: __ct.mode().id, swap: document.getElementById('swap').style.display, kn: __ct.F().filter(f => f.kind === 'knight').map(f => f.kid) })); console.log('  the ride: ' + JSON.stringify({ mission: a.st.mission, party: a.st.party, weapon: a.st.weapon, card: a.card, mounted: a.mounted, mode: a.mode, kn: a.kn })); await shot('11-ride-mounted');
  if (a.card) bad('a card is open on the ride'); if (a.st.party.join() !== party.join()) bad('the ride has ' + a.st.party + ', not ' + party); if (weapons.indexOf(a.st.weapon) < 0) bad('the ride carries ' + a.st.weapon); if (!a.mounted || a.mode !== 'ride') bad('the ride is not mounted');
  // ride a little (hold), get down (tap the king), change hands, mount again
  const k0 = await p.evaluate(() => [__ct.K().x, __ct.K().y]); await p.mouse.move(300, 300); await p.mouse.down(); await wait(1500); await p.mouse.up(); await wait(200);
  const k1 = await p.evaluate(() => [__ct.K().x, __ct.K().y]); console.log('  rode ' + Math.hypot(k1[0] - k0[0], k1[1] - k0[1]).toFixed(1) + ' units in 1.5 s'); if (Math.hypot(k1[0] - k0[0], k1[1] - k0[1]) < 2) bad('holding did not ride');
  let ks = await p.evaluate(() => __ct.kscreen()); await p.touchscreen.tap(ks[0], ks[1]); await wait(500);
  a = await p.evaluate(() => ({ mounted: !!__ct.K().mounted, mode: __ct.mode().id, swap: document.getElementById('swap').style.display, txt: document.getElementById('swap').textContent })); console.log('  after a tap on the king: ' + JSON.stringify(a)); await shot('12-dismounted'); if (a.mounted) bad('a tap on the king did not dismount'); if (a.swap !== 'block') bad('no button to change weapons');
  await tapEl('#swap'); a = await p.evaluate(() => ({ mode: __ct.mode().id, w: Adventure.state().weapon })); console.log('  changed hands: ' + JSON.stringify(a)); if (a.mode !== weapons[1]) bad('the second weapon was not taken up');

  /* ---------- 3. a companion goes down ---------- */
  console.log('== a companion goes down');
  await p.evaluate(() => { const c = __ct, k = c.F().find(f => f.kid === 'isolde'); if (k) c.die(k, null); }); await wait(2600); await shot('13-dragged');
  await p.evaluate(() => { const c = __ct; c.die(c.K(), null); }); await wait(4200); await shot('14-result');
  a = await p.evaluate(() => ({ down: Game.S.squad.down, day: Game.S.day, card: (document.querySelector('#card .panel') || {}).textContent || '', ride: Squad.ride() })); console.log('  ' + JSON.stringify({ down: a.down, day: a.day, ride: a.ride }) + '\n  card: ' + a.card.slice(0, 220));
  if (!(a.down.isolde > a.day)) bad('the fallen companion was not laid up'); if (!/laid up until day/.test(a.card)) bad('the result does not say who is laid up');
  await tapEl('#card button.go'); await p.waitForURL(/king\.html/, { timeout: 20000 }).catch(() => bad('no way back to the keep')); await wait(6000);
  a = await p.evaluate(() => ({ fit: Squad.fit().map(r => r.id), laid: Squad.laidUp(), pick: Squad.pick(['isolde', 'wat']) })); console.log('  home: ' + JSON.stringify(a));
  if (a.fit.indexOf('isolde') >= 0 || a.pick.indexOf('isolde') >= 0) bad('a laid-up companion can still be chosen');
  /* ---------- 4. with the railroad: the phase 'prepare' begins the preparation by itself ---------- */
  console.log('== with the phases on');
  const save2 = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('soldierking.v1')); s.day = 9; s.open = ['wool-cart']; s.today = { court: true, box: true, meals: 1, bath: false, start: 1 }; delete s.phase; if (s.squad) delete s.squad.prep; return JSON.stringify(s); });
  await p.addInitScript(() => { window.__WITH_PHASE = 1; delete window.PHASE_OFF; });
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(s => { localStorage.setItem('soldierking.v1', s); }, save2); await p.reload(); await wait(5000);
  await p.evaluate(() => { const e = document.getElementById('tgo'); if (e && e.getClientRects().length) e.click(); }); await wait(1200);
  a = await p.evaluate(() => { if (typeof Phase === 'undefined' || !Phase.active()) return null; try { Phase.go('prepare'); } catch (e) { return { err: String(e) }; } return 1; }); await wait(2500); if (a) a = await p.evaluate(() => { return { cur: Phase.cur(), prep: Prep.state(), target: Prep.target(), now: typeof Advisor !== 'undefined' && Advisor.now ? Advisor.now() : null }; });
  console.log('  ' + JSON.stringify(a)); if (!a) console.log('  (no phase machine on this page: skipped)'); else if (a.err || !a.prep || a.prep.step !== 'armoury') bad('the phase "prepare" did not begin the preparation');
  /* ---------- 5. a battle day: Prep.arming ---------- */
  console.log('== arming for a battle');
  await p.evaluate(() => { Prep.cancel(true); window.__arm = 0; Prep.arming(2, ch => { window.__arm = ch; }); }); await wait(300);
  for (let i = 0; i < 6; i++) { if (await p.evaluate(() => !!document.querySelector('#card.on'))) { await p.evaluate(() => { GameUI.close && GameUI.close(); }); await wait(300); } if (await p.evaluate(() => GameUI.inScene())) await scene(); }
  await enter('BK0', 'd8'); await p.evaluate(() => { for (let i = 0; i < 200; i++) __cs.update(1 / 30); }); await walkTo(66.2, 20.4); await wait(1200); await shot('15-arming');
  a = await p.evaluate(() => Prep.state()); console.log('  ' + JSON.stringify(a)); if (a.step !== 'weapons' || !a.battle) bad('arming did not open the wall');
  await tapEl('#prep .pbot button[data-id="ok"]'); await wait(900);
  for (let i = 0; i < 3; i++) { const g = await p.evaluate(() => Prep.state().gear); if (!g) break; console.log('  gear screen: ' + g); await shot('16-arming-gear-' + g); await tapEl('#prep .pbot button[data-id="ok"]'); await wait(900); }   // (what the king wears, what they carry: tapped straight through)
  a = await p.evaluate(() => ({ arm: window.__arm, active: Prep.active(), carried: Squad.carried(), paused: Castle.paused, url: location.href.split('/').pop() })); console.log('  ' + JSON.stringify(a)); if (!a.arm || a.arm.battle !== 2 || !a.arm.weapons.length || a.active || !/king\.html/.test(a.url)) bad('arming did not report back');
  console.log(problems.length ? '\nPROBLEMS (' + problems.length + '):\n  ' + problems.join('\n  ') : '\nprep-check: all good'); console.log('page errors ' + ne); await b.close(); process.exit(problems.length || ne ? 1 : 0);
})();
