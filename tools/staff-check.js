// Checks the household of hd/king.html (hd/js/game_staff.js) through a whole day and night.
// For every area at each sampled hour: every roster member is in exactly one place, nobody stands in a wall or
// in furniture, every bed has at most one sleeper at 02:00 and everyone has a bed, the gate and walls are manned
// at 03:00, the great hall holds the household at 19:00, the day's event draws its crowd, and the page with the
// red box reaches the king after court.  Usage: node tools/staff-check.js [outdir for screenshots]
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
let AREAS = ['T0', 'T1', 'T2', 'T3', 'N0', 'N1', 'N2', 'W-1', 'W0', 'W1', 'BK0', 'CH0', 'RC0', 'court', 'bailey', 'garden'];
const HOURS = [2, 3, 5.5, 6.5, 7.3, 9, 11.2, 12.5, 14.2, 15.5, 17.2, 19, 20.5, 22.6];
const SHOTS = { 'N0@2': 'dormitory-0200', 'N2@2': 'royal-0200', 'BK0@2': 'barracks-0200', 'W0@19': 'hall-1900', 'W1@9': 'throne-0900', 'court@12.5': 'court-noon', 'court@15.5': 'event-court', 'bailey@3': 'bailey-0300', 'bailey@11.2': 'drill-1100', 'N0@6.5': 'staffhall-0630' };
(async () => {
  const out = process.argv[2], b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); let ne = 0, bad = 0;
  // PHASE_OFF: this tool checks the older free-roaming day (running clock, the page's red-box errand, the old guide), which is kept on standby
  // behind this flag; the railroad of phases (hd/js/game_phase.js) is played by tools/phase-check.js.  Pass "rail" as the last argument to run without it.
  if (process.argv[process.argv.length - 1] !== 'rail') await p.addInitScript(() => { window.PHASE_OFF = 1; });
  p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const fail = (...a) => { bad++; if (bad < 60) console.log('  FAIL', ...a); };
  const wait = ms => p.waitForTimeout(ms);
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await wait(5000);
  await p.click('#tgo'); await wait(300);
  for (let i = 0; i < 30; i++) { await p.evaluate(() => { const c = document.querySelector('#card.on .cop:not(.off)'); if (c) c.click(); if (GameUI.inScene()) { const h = document.getElementById('scene'), q = h.querySelector('.sop'); (q || h).click(); } if (GameUI.closePrompt) GameUI.closePrompt(); }); await wait(200); }
  if (await p.evaluate(() => GameUI.inScene())) { console.log('  FAIL the waking scene is still open'); process.exitCode = 1; }      // the waking, however long Alys takes over it
  await p.evaluate(() => { Game.tod = () => 'day'; window.__h = h => { Game.S.min = h * 60; }; });
  // the king walks alone for this check: the Chamberlain and the knights keep to their own timetables
  await p.evaluate(() => { if (window.Advisor && Advisor.setWith) { Advisor.setWith(false); Advisor.setKnights(0); } if (GameUI.closePrompt) GameUI.closePrompt(); });
  AREAS = AREAS.concat(await p.evaluate(() => ['LG0', 'LG1'].filter(k => Site.KEYS && Site.KEYS[k])));

  // ---- 1. the timetable alone, every quarter of an hour ----
  const pure = await p.evaluate(() => {
    const G = GameStaff, R = G.roster, out = { n: R.length, beds: {}, noBed: [], dup: [], awake2: [], names: R.map(r => r.name) };
    for (const r of R) { if (!r.bed || !G.places[r.bed] || G.places[r.bed].lie === undefined) out.noBed.push(r.name); else (out.beds[r.bed] = out.beds[r.bed] || []).push(r.name); }
    for (let h = 0; h < 24; h += 0.25) { const at = {}; for (const r of R) { const w = G.where(r.name, h); if (!w || !w.a) { out.dup.push(h + ' ' + r.name + ' is nowhere'); continue; } if (w.moving || w.k === 'town') continue; (at[w.k] = at[w.k] || []).push(r.name); }
      for (const k in at) if (at[k].length > 1 && k.indexOf('ev.') !== 0) out.dup.push(h + ' ' + k + ': ' + at[k].join(', ')); }
    for (const r of R) { const w = G.where(r.name, 2); if (w.act !== 'asleep' && w.act.indexOf('on watch') !== 0) out.awake2.push(r.name + ': ' + w.act); if (w.act === 'asleep' && w.k !== r.bed) out.awake2.push(r.name + ' asleep in ' + w.k); }
    return out;
  });
  console.log('roster', pure.n, 'people;', Object.keys(pure.beds).length, 'beds');
  if (new Set(pure.names).size !== pure.n) fail('duplicate names in the roster');
  for (const n of pure.noBed) fail('no bed:', n);
  for (const k in pure.beds) if (pure.beds[k].length > 1) fail('bed shared:', k, pure.beds[k].join(', '));
  for (const d of pure.dup) fail('same spot:', d);
  for (const d of pure.awake2) fail('at 02:00', d);

  // ---- 2. every area at every sampled hour ----
  const seen = {}, counts = {};                                   // seen[hour][name] = [areas]
  let frameMs = 0, frames = 0;
  for (const id of AREAS) {
    await p.evaluate(a => __cs.enter(a, null), id); await p.waitForFunction(a => __cs.cur().id === a && !__cs.busy(), id, { timeout: 120000 }); await wait(200);
    for (const h of HOURS) {
      const r = await p.evaluate(([id, h]) => {
        __h(h); const c = __cs, K = c.K(); K.path = null; const t0 = performance.now(); for (let i = 0; i < 12; i++) { __h(h); c.update(1 / 30); } const ms = (performance.now() - t0) / 12;
        const G = GameStaff, nav = c.nav(), out = { ms, here: [], bad: [], expect: [], nat: [], soft: [] }, RES = Math.round(1 / (((nav.gw > 1 ? 1 : 1)) && (c.cur().bounds[2] - c.cur().bounds[0]) / nav.gw));
        const walk = (x, y) => { const z = c.zAt(x, y); return z === z; };
        for (const R of G.roster) { const w = G.where(R.name, h); if (w.a === id) { out.expect.push(R.name); if (w.moving) out.soft.push(R.name); }
          if (!R.on) continue; const m = R.m; out.here.push({ n: R.name, view: !!R.view, act: w.act, sit: !!m.p.sit, lie: !!m.p.lie, x: m.x, y: m.y, z: m.z, k: w.k, moving: w.moving, err: !!R.err });
          if (m.off) out.bad.push(R.name + ' is switched off'); if (c.staff().indexOf(m) < 0) out.bad.push(R.name + ' not in the staff list'); if (c.staff().filter(q => q === m).length > 1) out.bad.push(R.name + ' twice in the staff list');
          if (!m.p.sit && !m.p.lie && !walk(m.x, m.y)) out.bad.push(R.name + ' stands in something at ' + m.x.toFixed(2) + ',' + m.y.toFixed(2) + ' (' + w.k + ')');
          if ((m.p.sit || m.p.lie) && !w.moving) { const P = G.places[w.k]; if (P && !c.cur().bounds) out.bad.push('?'); if (P && !Castle.api.nearest(P.ax === undefined ? P.x : P.ax, P.ay === undefined ? P.y : P.ay, P.z, 1.9)) out.bad.push(R.name + ' cannot get off ' + w.k); } }
        for (const m of c.staff()) if (!m.rost && !m.off && !m.cit && !m.esc) out.nat.push(m.canon || m.p.name || m.o.name);
        return out;
      }, [id, h]);
      frameMs += r.ms; frames++;
      for (const e of r.bad) fail(id, h, e);
      const S = seen[h] = seen[h] || {}; for (const q of r.here) { if (!q.view) (S[q.n] = S[q.n] || []).push(id); }
      const hereN = r.here.filter(q => !q.view).map(q => q.n);
      for (const n of r.expect) if (hereN.indexOf(n) < 0 && r.soft.indexOf(n) < 0) fail(id, h, n, 'should be here and is not');
      for (const n of hereN) if (r.expect.indexOf(n) < 0 && !r.here.find(q => q.n === n).err) fail(id, h, n, 'is here and should not be');
      for (const n of r.nat) if (pure.names.indexOf(n) >= 0) fail(id, h, 'a visitor carries a household name:', n);
      (counts[h] = counts[h] || {})[id] = r.here;
      const key = id + '@' + h; if (out && SHOTS[key]) { await p.evaluate(() => { __cs.draw && 0; }); await wait(350); await p.screenshot({ path: out + '/staff-' + SHOTS[key] + '.png' }); }
    }
  }
  for (const h of HOURS) { const S = seen[h]; for (const n of pure.names) { const a = S[n] || []; const w = await p.evaluate(([n, h]) => GameStaff.where(n, h), [n, h]); if (w.a === 'town') { if (a.length) fail(h, n, 'is in town and also in', a.join(',')); continue; } if (w.moving && !a.length) continue; if (a.length !== 1) fail(h, n, 'is in', a.length, 'places:', a.join(',') || 'none', '(' + w.a + ' ' + w.k + ')'); } }
  console.log('areas x hours checked:', AREAS.length * HOURS.length, ' mean update', (frameMs / frames).toFixed(3), 'ms');

  // ---- 3. particular hours ----
  const at = (h, id) => counts[h][id];
  { const s = at(2, 'N0'), n2 = at(2, 'N2'); console.log('02:00  staff quarters', s.filter(q => q.lie).length, 'asleep; royal floor', n2.filter(q => q.lie).length, 'asleep; barracks', at(2, 'BK0').filter(q => q.lie).length, 'asleep');
    const spots = {}; for (const id of AREAS) for (const q of at(2, id)) if (q.lie && !q.view) { const k = q.x.toFixed(2) + ',' + q.y.toFixed(2) + ',' + q.z.toFixed(2); if (spots[k]) fail('02:00 two sleepers in one bed:', spots[k], q.n, id); spots[k] = q.n; }
    const up = []; for (const id of AREAS) for (const q of at(2, id)) if (!q.lie && !q.view) up.push(q.n + ' (' + q.act + ')'); console.log('02:00  awake:', up.join('; ')); if (up.length !== 4) fail('02:00 expected exactly the night watch awake'); }
  { const ba = at(3, 'bailey'), co = at(3, 'court'), gate = ba.filter(q => /east gate/.test(q.act) && q.x > 85), wall = ba.filter(q => /wall/.test(q.act) && q.z > 3), ct = co.filter(q => /on watch/.test(q.act) && !q.view);
    console.log('03:00  gate', gate.map(q => q.n).join(', '), '| wall', wall.map(q => q.n).join(', '), '| court', ct.map(q => q.n).join(', ')); if (gate.length !== 2) fail('03:00 east gate not manned by two'); if (wall.length < 1) fail('03:00 nobody on the wall'); if (ct.length < 1) fail('03:00 nobody on watch in the court'); }
  { const w0 = at(19, 'W0'); console.log('19:00  great hall holds', w0.length, 'of', pure.n, '; seated', w0.filter(q => q.sit).length); if (w0.length < 35) fail('19:00 the hall is thin:', w0.length); if (w0.filter(q => q.sit).length < 30) fail('19:00 few are seated'); }
  { const w1 = at(9, 'W1'); console.log('09:00  throne room:', w1.map(q => q.n).join(', ')); if (w1.length < 10) fail('09:00 the court is thin'); }
  { const co = at(15.5, 'court').filter(q => /^at the|^at a/.test(q.act)); console.log('15:30  day 1 event in the court draws', co.length); if (co.length < 25) fail('the event crowd is thin:', co.length); }

  // ---- 4. people really walk: watch the staff hall empty after breakfast ----
  { await p.evaluate(() => __cs.enter('N0', null)); await p.waitForFunction(() => __cs.cur().id === 'N0' && !__cs.busy()); await wait(200);
    const r = await p.evaluate(() => { const c = __cs, G = GameStaff; __h(7.52); for (let i = 0; i < 5; i++) c.update(1 / 30); const n0 = G.roster.filter(R => R.on).length; let walked = 0, stuck = [], min = 7.52 * 60;
      for (let i = 0; i < 30 * 150; i++) { min += 0.5333 / 30; Game.S.min = min; c.update(1 / 30); if (i % 30 === 0) for (const R of G.roster) if (R.on && R.m.path) walked++; }
      for (const R of G.roster) if (R.on) { const m = R.m, z = c.zAt(m.x, m.y); if (!m.p.sit && !m.p.lie && z !== z) stuck.push(R.name); const w = G.where(R.name); if (w.a !== 'N0' && !R.view) stuck.push(R.name + ' still here, belongs in ' + w.a); }
      return { n0, n1: G.roster.filter(R => R.on).length, walked, stuck, h: Game.S.min / 60 }; });
    console.log('07:31 to', r.h.toFixed(2), ' staff quarters:', r.n0, 'people, then', r.n1, '; walking samples', r.walked); if (!r.walked) fail('nobody walked'); for (const s of r.stuck) fail('after the walk:', s); }

  // ---- 5. the page with the red box finds the king after court and follows him ----
  { const run = async (id, secs) => { if (id) { await p.evaluate(a => __cs.enter(a, null), id); await p.waitForFunction(a => __cs.cur().id === a && !__cs.busy(), id); await wait(200); }
      return p.evaluate(secs => { const c = __cs, K = c.K(); for (let i = 0; i < 30 * secs; i++) { Game.S.min = 11.1 * 60; c.update(1 / 30); } const m = GameStaff.sprite('Wilf'); return m ? { d: Math.hypot(m.x - K.x, m.y - K.y), job: m.job, box: !!m.p.box } : null; }, secs); };
    await p.evaluate(() => { Game.S.today.court = true; Game.S.today.box = false; });
    const a = await run('W1', 14), c2 = await run('N1', 16);
    console.log('red box: in the throne room the page is', a ? a.d.toFixed(1) + ' from the king (' + a.job + ')' : 'absent', '; followed to the council floor:', c2 ? c2.d.toFixed(1) : 'absent');
    if (!a || a.d > 2.6 || !a.box) fail('the page did not reach the king after court'); if (!c2 || c2.d > 2.6) fail('the page did not follow the king to another floor');
    const opened = await p.evaluate(() => { const m = GameStaff.sprite('Wilf'), s = Castle.api.toScreen(m.x, m.y, m.z + 0.8); return [s[0], s[1]]; });
    await p.evaluate(() => { GameUI.close(); if (GameUI.closePrompt) GameUI.closePrompt(); });
    if (out) await p.screenshot({ path: out + '/staff-redbox.png' });
    await p.touchscreen.tap(opened[0], opened[1]); await wait(400); const t = await p.evaluate(() => { const t = document.querySelector('#card.on .ckick'), u = document.querySelector('#card.on .ctitle'); return t || u ? (t ? t.textContent : '') + ' / ' + (u ? u.textContent : '') : null; });
    console.log('tapping the page opens:', t); if (!t) fail('tapping the page did not open the red box');
    await p.evaluate(() => { Game.S.today.box = true; GameUI.close && GameUI.close(); }); const d = await run(null, 3); const e = await p.evaluate(() => GameStaff.where('Wilf')); if (e.follow) fail('the page still follows after the box is signed'); }

  console.log('staff problems', bad, 'page errors', ne); await b.close(); process.exit(bad || ne ? 1 : 0);
})();
