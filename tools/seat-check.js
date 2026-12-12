// Sitting down, getting up, lying down: every place in hd/king.html (and the plain hd/castle.html) where the king or
// somebody else takes a seat or a bed, at phone size (390x844).  For each case the game is put in that state, three
// frames are taken across the transition and one of the held pose (then one of getting up, where the case has it),
// and the king's pose and place are asserted: seated (or lying), on the seat, facing the right way, and the
// transition really was eased (the drawn figure was between the two states in the first frames).
//   Usage: node tools/seat-check.js [outdir] [cases "wake,breakfast1,..." or all]
// Writes <outdir>/seat-<case>-<n>.png, and a contact sheet of all cases to previews/seats-<k>.png (six cases a sheet).
// States are forced (Phase.go, Game.S, __cs.enter); walking between areas is not played.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', want = (process.argv[3] || 'all').split(','), problems = [], rows = []; let ne = 0;
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
  await p.addInitScript(() => { window.SCENE_PACE = 1; });
  p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) console.log('[console.error]', m.text().slice(0, 240)); });
  const wait = ms => p.waitForTimeout(ms), bad = m => { problems.push(m); console.log('  !! ' + m); };
  const ev = (fn, a) => p.evaluate(fn, a);
  const who = () => ev(() => { const K = window.__fig ? window.__fig() : Castle.api.K(); if (!K) return { an: null, none: true }; const v = K.pv || {}, c = v.c; return { area: Castle.api.cur().id, x: +K.x.toFixed(2), y: +K.y.toFixed(2), z: +K.z.toFixed(2), sit: !!K.p.sit, lie: !!K.p.lie, fx: +K.p.fx.toFixed(2), fy: +K.p.fy.toFixed(2), an: v.an ? +v.an.u.toFixed(2) : null, walk: !!(v.an && v.an.walk), vis: c ? [+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)] : null }; });
  // a picture of the king and what is round him, wherever the page's camera is
  const snap = async (name, i, at) => { const c = await ev(at => { const K = (window.__fig && window.__fig()) || Castle.api.K(), q = at || K; return Castle.api.toScreen(q.x, q.y, (q.z || 0) + 0.3); }, at || null), f = path.join(out, 'seat-' + name + '-' + i + '.png');
    await p.screenshot({ path: f, clip: { x: Math.max(0, Math.min(390 - 190, c[0] - 95)), y: Math.max(0, Math.min(844 - 190, c[1] - 105)), width: 190, height: 190 } }); return f; };
  const fresh = async (page, hash) => { await ev(() => { window.__fig = null; }).catch(() => 0); await p.goto('about:blank'); await p.goto(ROOT + 'hd/' + (page || 'king.html') + (hash ? '#' + hash : '')); if (page === 'castle.html' || page === 'village.html') { await wait(5000); return; } await ev(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(ROOT + 'hd/king.html'); await wait(4500); await p.touchscreen.tap(195, 600); await ev(() => { const e = document.getElementById('tgo'); if (e && e.getClientRects().length) e.click(); }); await wait(900); };
  const enter = async (a, port) => { await ev(([a, port]) => __cs.enter(a, port || null), [a, port]); await p.waitForFunction(a => !__cs.busy() && __cs.cur().id === a, a, { timeout: 60000 }); await wait(700); };
  const put = (x, y, z) => ev(([x, y, z]) => { const n = Castle.api.nearest(x, y, z, 2.5), K = Castle.api.K(); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; } }, [x, y, z]);
  const steps = n => ev(n => { const K = Castle.api.K(), s0 = !!K.p.sit, l0 = !!K.p.lie; for (let i = 0; i < n && !!K.p.sit === s0 && !!K.p.lie === l0; i++) __cs.update(1 / 30); }, n);      // (stops at once when the king's pose changes, so that the transition is seen)
  const shutCards = async () => { for (let i = 0; i < 6; i++) { if (!(await ev(() => { const e = document.querySelector('#card.on .cop:not(.off)'); if (e) { e.click(); return true; } return false; }))) break; await wait(250); } };
  const skipScene = async () => { for (let i = 0; i < 60; i++) { const st = await ev(() => GameUI.inScene() ? (document.querySelector('#scene .sop') ? 'op' : 'line') : ''); if (!st) { await wait(250); if (!(await ev(() => GameUI.inScene()))) return; continue; } if (st === 'op') await ev(() => document.querySelector('#scene .sop').click()); else await p.touchscreen.tap(195, 500); await wait(220); } };
  const day = d => ev(d => { const S = Game.S; while (S.day < d) { S.today.court = true; S.today.meals = 2; Game.endDay(); } try { if (typeof Life !== 'undefined') Life.state().woke = S.day; } catch (e) { } Game.save(); }, d);
  // frames: `go` starts the change; three frames across it, one held; `expect` is checked on the held state
  const record = async (name, title, go, expect, opt) => { opt = opt || {};
    const files = [], seen = []; if (opt.before) files.push(await snap(name, 'a', opt.at)); let failed = false;
    const gp = Promise.resolve(go()).then(r => { if (r === false) failed = true; }), t0 = Date.now(); let w = null;
    while (Date.now() - t0 < (opt.within || 15000) && !failed) { w = await who(); if (w.an !== null) break; await wait(25); }      // the frames are taken from the moment the transition begins
    if (failed) { await gp; bad(name + ': could not be started'); return; }
    for (let i = 0; i < 3; i++) { if (i || w.walk) await wait(opt.gap || 110); seen.push(await who()); files.push(await snap(name, i, opt.at)); }
    await gp; await wait(opt.hold || 1900); const h = await who(); files.push(await snap(name, 'held', opt.at));
    const eased = seen.some(s => s.an !== null); console.log('  ' + name + ': ' + JSON.stringify(h) + (eased ? ' · eased ' + seen.map(s => s.walk ? 'walk' : s.an).join(' > ') : ''));
    if (!eased && !opt.noEase) bad(name + ': no transition was played (the pose popped)');
    if (h.an !== null) bad(name + ': the transition has not ended after ' + (opt.hold || 1900) + ' ms');
    if (expect) { const e = expect(h); if (e) bad(name + ': ' + e); }
    rows.push({ name, title, files }); return h; };
  const seated = (x, y, f, tol) => h => !h.sit ? 'the king is not seated' : Math.hypot(h.x - x, h.y - y) > (tol || 0.2) ? 'seated at ' + h.x + ',' + h.y + ', not on the seat ' + x + ',' + y : f && (h.fx * f[0] + h.fy * f[1]) / (Math.hypot(h.fx, h.fy) || 1) / Math.hypot(f[0], f[1]) < 0.8 ? 'facing ' + h.fx + ',' + h.fy + ', not ' + f : '';
  const lying = (x, y) => h => !h.lie ? 'the king is not lying down' : Math.hypot(h.x - x, h.y - y) > 0.3 ? 'lying at ' + h.x + ',' + h.y + ', not in the bed ' + x + ',' + y : '';
  const standing = h => h.sit || h.lie ? 'the king is still ' + (h.sit ? 'seated' : 'lying') : '';
  const onSeat = async kind => ev(kind => { const K = Castle.api.K(), q = Castle.api.seatNear(K.x, K.y, 0.25, kind); return q ? { x: q.x, y: q.y, fx: q.fx, fy: q.fy } : null; }, kind || null);

  const CASES = {};
  // ---- the king ----
  CASES.wake = async () => {      // day 1: out of the bed (sit up, legs out, stand)
    await fresh(); const c0 = await who(); if (!c0.lie || c0.area !== 'N2') bad('wake: the king does not begin day 1 lying in his bed (' + JSON.stringify(c0) + ')');
    const bed = { x: c0.x, y: c0.y, z: c0.z };
    await record('wake', 'Day 1: out of bed', async () => { await shutCards(); await p.waitForFunction(() => !Castle.api.K().p.lie, null, { timeout: 8000 }).catch(() => 0); }, standing, { before: true, gap: 280, at: bed, hold: 1500 });
  };
  CASES.breakfast1 = async () => {      // day 1: the first breakfast, in the solar (the story's own scene)
    await fresh(); await shutCards(); await wait(2200); await skipScene(); await ev(() => { try { Life.state().woke = 1; } catch (e) { } Phase.go('breakfast'); }); await enter('T2'); await ev(() => { const sp = GameUI.SPOTS.find(q => q.id === 'sc:breakfast1'), K = Castle.api.K(), n = Castle.api.nearest(sp.x, sp.y, sp.z, 2.5); K.x = n[0]; K.y = n[1]; K.z = n[2]; });
    await record('breakfast1', 'Day 1: breakfast in the solar', async () => { await steps(40); await p.waitForFunction(() => Castle.api.K().p.sit, null, { timeout: 6000 }).catch(() => 0); }, seated(10.61, 11.01, [-0.7, -0.7]), { before: true, gap: 150 });
    console.log('  scene: ' + await ev(() => GameUI.sceneNow()));
    const fam = await ev(() => ['Queen Elinor', 'Prince Tam', 'Princess Wren'].map(n => { const m = GameStaff.sprite(n); return m && !m.off && m.p.sit ? 1 : 0; })); if (fam.reduce((a, b) => a + b, 0) < 3) bad('breakfast1: family seated ' + fam);
  };
  const atSpot = id => ev(id => { const sp = GameUI.SPOTS.find(q => q.id === id), K = Castle.api.K(), n = sp && Castle.api.nearest(sp.x, sp.y, sp.z, 2.5); if (!n) return false; K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; return true; }, id);
  const begun = async () => { await fresh(); await shutCards(); await wait(2200); await skipScene(); await ev(() => { try { Life.state().woke = Game.S.day; } catch (e) { } }); };
  const toDay = async d => { await begun(); await day(d); await p.reload(); await wait(4500); await ev(() => { const e = document.getElementById('tgo'); if (e && e.getClientRects().length) e.click(); }); await wait(900); await shutCards(); await wait(1500); await skipScene(); await shutCards(); await ev(() => { try { Life.state().woke = Game.S.day; } catch (e) { } }); };
  const untilSit = () => p.waitForFunction(() => Castle.api.K().p.sit, null, { timeout: 6000 }).catch(() => 0);
  const rise = async (name, title, go, opt) => record(name, title, go, standing, Object.assign({ gap: 130, hold: 1300 }, opt || {}));
  CASES.supper1 = async () => {      // day 1: family supper in the solar
    await begun(); await ev(() => Phase.go('supper')); await enter('T2'); await wait(300);
    const seat = await ev(() => GameBeds.solar.chairs[4]);
    await record('supper1', 'Day 1: family supper, the solar', async () => { await atSpot('supper'); await untilSit(); }, seated(seat.x, seat.y, [seat.fx, seat.fy]), { gap: 150, at: seat });
    await rise('supper1-up', '… and up from it', async () => { await skipScene(); await steps(4); await p.waitForFunction(() => !Castle.api.K().p.sit, null, { timeout: 8000 }).catch(() => 0); });
  };
  CASES.hall = async () => {      // day 2: breakfast at the high table in the great hall
    await toDay(2); await ev(() => Phase.go('breakfast')); console.log('  breakfast at: ' + await ev(() => Phase.breakfastAt())); await enter('W0'); await wait(300);
    await record('hall', 'Day 2: breakfast, the high table', async () => { await atSpot('table'); await untilSit(); }, seated(5.45, 21.7, [1, 0], 0.3), { gap: 150, at: { x: 5.45, y: 21.7, z: 0.4 } });
    await rise('hall-up', '… and up from it', async () => { await skipScene(); await steps(4); await p.waitForFunction(() => !Castle.api.K().p.sit, null, { timeout: 8000 }).catch(() => 0); });
  };
  CASES.throne = async () => {      // the throne: sitting down to wait for the court
    await toDay(2); await ev(() => { Game.S.min = 7.6 * 60; Phase.go('court'); }); await enter('W1'); await wait(300);
    await record('throne', 'The throne (court)', async () => { await atSpot('throne'); await untilSit(); }, seated(9.5, 18.92, [0, 1], 0.3), { gap: 150, at: { x: 9.5, y: 19.2, z: 3.9 } });
    { const L0 = await ev(() => { const l = Castle.look; Castle.look = { x: 9.5, y: 19.3, z: 4.3, w: 330 }; return l; }); await wait(1600); rows[rows.length - 1].files.push(await snap('throne', 'close', { x: 9.5, y: 19.2, z: 3.9 })); await ev(l => { Castle.look = l; }, L0); await wait(1200); }      // (the court's own camera stands far back: one frame from close by)
    await rise('throne-up', '… and up (a tap on the floor)', async () => { await ev(() => { const K = Castle.api.K(); Castle.api.walkTo(9.5, 22.5, 3.2); }); await steps(3); });
  };
  CASES.bath = async () => {
    await begun(); await enter('RC0'); await atSpot('bath'); await wait(400);
    await record('bath', 'The bath', async () => { await ev(() => GameUI.useSpot('bath')); await untilSit(); }, h => (!h.sit ? 'the king is not in the tub' : ''), { before: true, gap: 150 });
    await rise('bath-up', '… and out', async () => { await shutCards(); await steps(4); });
  };
  CASES.bed = async () => {      // night: into the bed; morning: out of it
    await begun(); await ev(() => { Game.S.min = 21 * 60; Phase.go('sleep'); }); await enter('N2'); await wait(300);
    const bed = await ev(() => GameStaff.places['b.king']);
    await record('bed', 'Night: into bed', async () => { await atSpot('bed'); await p.waitForFunction(() => document.querySelector('#card.on .cop'), null, { timeout: 8000 }).catch(() => 0); await wait(300); const ok = await ev(() => { const e = [...document.querySelectorAll('#card.on .cop')].find(q => /To bed/.test(q.textContent)); if (e) { e.click(); return true; } return false; }); if (!ok) return false; await p.waitForFunction(() => Castle.api.K().p.lie, null, { timeout: 6000 }).catch(() => 0); }, lying(bed.x, bed.y), { gap: 330, hold: 1600, at: bed });
    await record('morning', 'Next morning: out of bed', async () => { await ev(() => { const e = [...document.querySelectorAll('#card.on .cop')].find(q => /Morning/.test(q.textContent)); if (e) e.click(); }); await wait(600); await shutCards(); await p.waitForFunction(() => !Castle.api.K().p.lie && !Castle.api.busy(), null, { timeout: 15000 }).catch(() => 0); }, standing, { gap: 280, hold: 1500, at: bed });
  };
  // ---- stories: a sitting on the garden bench (both seats are places), one in the library (the king takes the free chair) ----
  const sitting = async (name, title, id, dayN, expect, may) => {
    await toDay(dayN); await ev(() => Phase.go('freeA')); await wait(600);
    for (let i = 0; i < 30; i++) { const st = await ev(() => { const w = [...document.querySelectorAll('#card.on .cop, #scene .sop')].find(q => /walk about/i.test(q.textContent)); if (w) { w.click(); return 'out'; } return GameUI.inScene() ? 'line' : document.querySelector('#card.on') ? 'card' : ''; }); if (st === 'out' || !st) break; if (st === 'line') await p.touchscreen.tap(195, 500); await wait(250); }
    await wait(500); const pl = await ev(id => { const ok = Stories.run(id); const t = Stories.target(); return ok && t ? { a: t.area || t.a, x: t.x, y: t.y, z: t.z } : null; }, id);
    if (!pl) { bad(name + ': the sitting ' + id + ' could not be armed'); return; } await enter(pl.a); await wait(300);
    const h = await record(name, title, async () => { await ev(pl => { const K = Castle.api.K(); let n = null; for (const d of [[2.2, 1.4], [-2.2, 1.4], [1.6, -1.8], [-1.6, -1.8], [0, 2.4]]) { const q = Castle.api.nearest(pl.x + d[0], pl.y + d[1], pl.z, 1.2); if (q && Math.abs(q[2] - pl.z) < 0.3 && Castle.api.findPath(q[0], q[1], Castle.api.nearest(pl.x, pl.y, pl.z, 2.5)[0], Castle.api.nearest(pl.x, pl.y, pl.z, 2.5)[1])) { n = q; break; } } if (!n) n = Castle.api.nearest(pl.x, pl.y, pl.z, 2.5); K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; }, pl); await wait(400); await ev(pl => Castle.api.walkTo(pl.x, pl.y, pl.z), pl); await p.waitForFunction(() => Castle.api.K().p.sit, null, { timeout: may ? 9000 : 25000 }).catch(() => 0); }, expect, { gap: 150, within: may ? 10000 : 26000, noEase: may });
    if (may && h && !h.sit) { console.log('  (no free seat within reach of them: the king stands; seats near: ' + await ev(() => { const K = Castle.api.K(); return Castle.api.seats().filter(q => Math.hypot(q.x - K.x, q.y - K.y) < 3).map(q => q.kind + ' ' + Math.hypot(q.x - K.x, q.y - K.y).toFixed(1)).join(', '); }) + ')'); await skipScene(); return; }
    const on = await onSeat(); if (h && h.sit && !on) bad(name + ': the king is seated at ' + h.x + ',' + h.y + ' where the furniture has no seat');
    console.log('  others seated: ' + await ev(() => Castle.api.staff().filter(m => !m.off && m.story && m.p.sit).map(m => m.canon).join(', ')));
    await rise(name + '-up', '… and up when it is over', async () => { await skipScene(); await shutCards(); });
  };
  CASES.bench = () => sitting('bench', 'Sitting: the garden bench with the Queen', 'elinor2', 5, h => h.sit ? '' : 'the king is not seated');
  // a sitting with no place written for the king: he takes the free seat beside them if the furniture has one within reach, and stands if it has none
  CASES.library = () => sitting('library', 'Sitting: the library with Wren', 'wren1', 4, null, true);
  CASES.bedtime = () => sitting('bedtime', 'Sitting: a bedtime story', 'bed1', 3, null, true);
  // ---- places to sit about the castle (game_life.js): the seat is the furniture's own ----
  const lifeSit = async (name, title, area, label, lie) => {
    await begun(); await ev(() => { window.PHASE_OFF = 1; }); await enter(area); await wait(600);
    const h = await record(name, title, async () => { const ok = await ev(label => { const it = Life.LIST.find(q => q.label === label || (typeof q.label === 'function' && q.label() === label)); if (!it) return false; const K = Castle.api.K(), n = Castle.api.nearest(it.x, it.y, it.z, 1.9); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } window.__it = it; return true; }, label); if (!ok) return false; await wait(250); await ev(() => Life.use(window.__it)); await p.waitForFunction(() => Castle.api.K().p.sit || Castle.api.K().p.lie, null, { timeout: 9000 }).catch(() => 0); }, hh => (lie ? hh.lie : hh.sit) ? '' : 'the king is not ' + (lie ? 'lying' : 'seated'), { gap: 150, hold: lie ? 2200 : 1900 });
    const on = await onSeat(lie ? 'bed' : null); if (h && (h.sit || h.lie) && !on) bad(name + ': the king is at ' + h.x + ',' + h.y + ' where the furniture has no ' + (lie ? 'bed' : 'seat'));
    await shutCards(); await wait(400); await rise(name + '-up', '… and up (a tap on the floor)', async () => { await ev(() => { const K = Castle.api.K(), S = K.pv && K.pv.seat, n = Castle.api.nearest(K.x + (S && S.fx ? S.fx : 0.7) * 1.6, K.y + (S && S.fy ? S.fy : 0.7) * 1.6, K.z - 0.3, 2.5); Castle.api.walkTo(n[0], n[1], n[2]); }); });
  };
  CASES.pew = () => lifeSit('pew', 'A pew in the chapel', 'CH0', 'Sit in a pew');
  CASES.gallery = () => lifeSit('gallery', 'The bench in the gallery', 'N2', 'Sit in the gallery');
  CASES.bunk = () => lifeSit('bunk', 'A soldier\'s bunk', 'BK0', 'Lie on a soldier\'s bunk', true);
  // ---- other people: the first of them seen to change pose is followed ----
  const watch = kind => ev(kind => { window.__w = null; window.__fig = () => window.__w || (window.__w = Castle.api.staff().find(m => !m.off && m.pv && m.pv.an && (kind === 'lie' ? m.pv.an.S.k === 'lie' : m.pv.an.S.k === 'sit') && m.pv.an.dir > 0) || null); }, kind);
  const unwatch = () => ev(() => { window.__fig = null; });
  const others = async (name, title, area, t0, t1, kind) => {
    const set = t => ev(t => { Game.S.min = t * 60; if (GameStaff.refresh) GameStaff.refresh(); }, t);
    await begun(); await ev(() => { window.PHASE_OFF = 1; }); await set(t0); await enter(area); await wait(1500); await watch(kind);
    // first pass: who does it, and where; then the clock is put back, the camera is set on that seat, and it is done again for the pictures
    await set(t1); await p.waitForFunction(() => window.__fig(), null, { timeout: 45000 }).catch(() => 0);
    const at = await ev(() => { const m = window.__fig(); if (!m) return null; const S = m.pv.an.S; window.__m = m; return { x: S.x, y: S.y, z: S.z, name: m.canon || m.p.name }; });
    if (!at) { bad(name + ': nobody was seen to ' + (kind === 'lie' ? 'lie down' : 'sit down') + ' (in the room: ' + await ev(() => Castle.api.staff().filter(m => !m.off).map(m => (m.p.lie ? 'L' : m.p.sit ? 'S' : '-')).join('')) + ')'); await unwatch(); return; }
    console.log('  ' + at.name + ' at ' + at.x.toFixed(2) + ',' + at.y.toFixed(2)); await wait(2500); await set(t0); await p.waitForFunction(() => { const m = window.__m; return !m.p.sit && !m.p.lie && !(m.pv && m.pv.an); }, null, { timeout: 30000 }).catch(() => 0);
    await ev(at => { Castle.look = { x: at.x, y: at.y, z: at.z, w: 420 }; window.__fig = () => (window.__m.pv && (window.__m.pv.an || window.__m.p.sit || window.__m.p.lie) ? window.__m : null); }, at); await wait(2500);
    await record(name, title + ' (' + at.name + ')', async () => { await set(t1); await p.waitForFunction(() => window.__fig(), null, { timeout: 45000 }).catch(() => 0); }, h => h.none ? 'not seen the second time' : (kind === 'lie' ? h.lie : h.sit) ? '' : 'the figure followed is not ' + (kind === 'lie' ? 'lying' : 'seated'), { gap: kind === 'lie' ? 300 : 140, hold: 4200, within: 46000, at });
    console.log('  in the room: ' + await ev(() => Castle.api.staff().filter(m => !m.off).map(m => (m.p.lie ? 'L' : m.p.sit ? 'S' : '-')).join('')));
    const off = await ev(() => Castle.api.staff().filter(m => !m.off && m.p.sit && !Castle.api.seatNear(m.x, m.y, 0.36)).map(m => (m.canon || m.p.name) + ' ' + m.x.toFixed(2) + ',' + m.y.toFixed(2))); if (off.length) console.log('  (seated where no prop published a seat: ' + off.join('; ') + ')');
    await ev(() => { Castle.look = null; }); await unwatch();
  };
  CASES.dorm = () => others('dorm', 'The servants\' dormitory at night', 'LG0', 20.6, 21.9, 'lie');
  CASES.barracks = () => others('barracks', 'The barracks at night', 'BK0', 19.4, 21.9, 'lie');
  CASES.dinner = () => others('dinner', 'The hall: the household to dinner', 'W0', 17.2, 17.8, 'sit');
  CASES.tavern = async () => {      // the Boar in Underwall, a well-liked king walks in: the patrons get to their feet (town_life.js notice()), and sit again
    await begun(); await ev(() => { window.PHASE_OFF = 1; Game.S.min = 18.5 * 60; const e = Game.S.est; for (const k in e) e[k] = 96; }); await ev(() => { window.__m = null; window.__fig = () => window.__m; });
    await ev(() => __cs.enter('boar', null));
    const at = await p.waitForFunction(() => { if (__cs.busy() || __cs.cur().id !== 'boar') return null; const K = Castle.api.K(), ms = Castle.api.staff().filter(m => !m.off && m.pv && m.pv.an && m.pv.an.dir < 0).sort((a, b) => Math.hypot(a.x - K.x, a.y - K.y) - Math.hypot(b.x - K.x, b.y - K.y)), m = ms[Math.min(2, ms.length - 1)]; if (!m) return null; window.__m = m; const S = m.pv.an.S; Castle.look = { x: S.x, y: S.y, z: S.z, w: 420 }; return { x: S.x, y: S.y, z: S.z, n: ms.length }; }, null, { timeout: 30000 }).then(h => h.jsonValue()).catch(() => null);
    if (!at) { bad('tavern: nobody got up for the king in the Boar (seated: ' + await ev(() => Castle.api.staff().filter(m => !m.off && m.p.sit).length) + ')'); await unwatch(); return; } console.log('  got up for the king: ' + at.n);
    await ev(() => { const m = window.__m; window.__fig = () => (m.pv && m.pv.an && m.pv.an.dir > 0) || m.p.sit ? m : null; });
    await record('tavern', 'The Boar: on their feet for the king, and down again', async () => { await p.waitForFunction(() => window.__m.p.sit, null, { timeout: 12000 }).catch(() => 0); }, h => h.none ? 'the patron was not seen to sit again' : h.sit ? '' : 'not seated', { gap: 130, hold: 1700, at, within: 13000 });
    await ev(() => { Castle.look = null; }); await unwatch();
  };
  // ---- the plain castle (hd/castle.html, no game files): the api itself, on each kind of seat ----
  const plain = async (name, title, area, kind, pick, lie) => {
    await fresh('castle.html', area); const q = await ev(([kind, pick]) => { const a = Castle.api, ss = a.seats(kind), by = q => a.nearest(q.ax === undefined ? q.x + q.fx * 1.3 : q.ax + (q.ax - q.x) * 1.5, q.ay === undefined ? q.y + q.fy * 1.3 : q.ay + (q.ay - q.y) * 1.5, q.z, 2.5) || a.nearest(q.x, q.y, q.z, 3); let q = null, n = null; for (let i = Math.min(pick, ss.length - 1); i < ss.length && !n; i++) { q = ss[i]; n = by(q); } for (let i = 0; i < ss.length && !n; i++) { q = ss[i]; n = by(q); } if (!n) return null; const K = a.K(); K.x = n[0]; K.y = n[1]; K.z = n[2]; a.setZoom(3.6); window.__q = q; return { x: q.x, y: q.y, z: q.z, fx: q.fx, fy: q.fy }; }, [kind, pick]);
    if (!q) { bad(name + ': no ' + kind + ' seat in ' + area); return; } await wait(900);
    await record(name, title, async () => { await ev(() => { window.__done = 0; Castle.api.seat(Castle.api.K(), window.__q, () => { window.__done = 1; }); }); }, h => (lie ? !h.lie : !h.sit) ? 'not ' + (lie ? 'lying' : 'seated') : Math.hypot(h.x - q.x, h.y - q.y) > 0.05 ? 'not on the seat' : '', { before: true, gap: lie ? 300 : 130, hold: 2000, at: q });
    if (!(await ev(() => window.__done))) bad(name + ': seat() did not call back');
    await rise(name + '-up', '… and up (hold a finger on the floor)', async () => { await ev(() => { const K = Castle.api.K(), b = K.seated.back; K.hold = [b[0], b[1]]; __cs.update(1 / 30); K.hold = null; }); }, { at: q, gap: lie ? 300 : 130, hold: 1800 });
    const k = await who(); if (Math.hypot(k.x - q.x, k.y - q.y) < 0.2) bad(name + ': after rising the king still stands in the seat');
  };
  CASES.plainChair = () => plain('plain-chair', 'castle.html: a chair (api)', 'N1', 'sit', 0);
  CASES.plainBench = () => plain('plain-bench', 'castle.html: a garden bench (api)', 'garden', 'sit', 2);
  CASES.plainThrone = () => plain('plain-throne', 'castle.html: the throne (api)', 'W1', 'sit', 0);
  CASES.plainBed = () => plain('plain-bed', 'castle.html: a bed (api)', 'LG0', 'sleep', 2, true);
  CASES.plainStool = () => plain('plain-stool', 'castle.html: a stool at the solar table (api)', 'T2', 'eat', 3);
  // ---- run ----
  fs.mkdirSync(out, { recursive: true });
  for (const k of Object.keys(CASES)) { if (want[0] !== 'all' && want.indexOf(k) < 0) continue; console.log('== ' + k); try { await CASES[k](); } catch (e) { bad(k + ': ' + e.message.split('\n')[0]); } }
  // contact sheets: one row a case, built in the browser from the frames
  const sheets = []; for (let i = 0; i < rows.length; i += 6) sheets.push(rows.slice(i, i + 6));
  const prev = path.resolve(__dirname, '..', 'previews'); let k = 0;
  for (const sh of sheets) { k++; const pg = await (await b.newContext({ viewport: { width: 1000, height: sh.length * 210 + 10 } })).newPage();
    await pg.setContent('<body style="margin:0;background:#1a1620;font:12px monospace;color:#e8dcb0">' + sh.map(r => '<div style="display:flex;align-items:center;height:210px"><div style="width:150px;padding:6px">' + r.title + '</div>' + r.files.map(f => '<img style="width:160px;height:160px;margin:4px;image-rendering:pixelated" src="data:image/png;base64,' + fs.readFileSync(f).toString('base64') + '">').join('') + '</div>').join('') + '</body>');
    const f = path.join(want[0] === 'all' ? prev : out, 'seats-' + k + '.png'); await pg.screenshot({ path: f }); console.log('sheet ' + f); await pg.close(); }
  console.log('cases: ' + rows.map(r => r.name).join(', ')); console.log('problems: ' + (problems.length ? '\n  ' + problems.join('\n  ') : 'none')); console.log('page errors: ' + ne);
  await b.close(); process.exit(problems.length || ne ? 1 : 0);
})();
