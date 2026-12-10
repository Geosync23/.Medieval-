// Checks the Chamberlain (hd/js/game_advisor.js) in hd/king.html on a phone-sized screen:
//   the first morning (Alys wakes the king, Ambrose's scene at the chamber door), every section of his ledger,
//   guide arrows walking the king from the bedchamber to the throne, the training room and the town (through the
//   real doors, stairs and the gate), following across areas and into the town and back, dismissing him (he goes
//   home), the bell from three different areas (he arrives through a door), waiting outside the bath,
//   and day 29 (he is gone; the ledger, the morning word and the way still work).
// Usage: node tools/advisor-check.js [outdir for screenshots]
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); let ne = 0, bad = 0;
  p.on('pageerror', e => { if (ne++ < 10) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', m => { if (m.type() === 'error') { ne++; console.log('[console]', m.text().slice(0, 300)); } });
  const fail = (...a) => { bad++; console.log('  FAIL', ...a); }, wait = ms => p.waitForTimeout(ms);
  const shot = async n => { if (out) { await wait(250); await p.screenshot({ path: out + '/advisor-' + n + '.png' }); } };
  const idle = () => p.waitForFunction(() => !__cs.busy(), null, { timeout: 180000 });
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(5000);
  await p.evaluate(() => {
    window.AC = {
      pump(secs) { for (let i = 0; i < secs * 30; i++) __cs.update(1 / 30); },
      sleep: ms => new Promise(r => setTimeout(r, ms)),
      card() { const c = document.querySelector('#card.on'); return c ? (c.querySelector('.ckick') || {}).textContent + ' / ' + (c.querySelector('.ctitle') || {}).textContent : null; },
      press(t) { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')], q = typeof t === 'number' ? bs[t] : bs.find(e => e.textContent.indexOf(t) >= 0); if (!q) return false; q.click(); return true; },
      amb() { const m = GameStaff.sprite(Advisor.AMB), K = __cs.K(); return m ? { d: Math.hypot(m.x - K.x, m.y - K.y), x: m.x, y: m.y, z: m.z } : null; },
      async settle() { let n = 0; do { await AC.sleep(120); } while (__cs.busy() && n++ < 1500); await AC.sleep(120); },
      async enter(id, at) { __cs.enter(id, at || null); await AC.sleep(80); await AC.settle(); },
      async scene() { let n = 0; while (GameUI.inScene() && n++ < 60) { const s = document.getElementById('scene'), q = s.querySelector('.sop'); if (q) q.click(); else s.click(); await AC.sleep(20); } return n; },
      // walk the king along the guide: to each indicated door or stair in turn, through it, until the guide ends
      async follow() { const log = []; for (let i = 0; i < 40 && Advisor.guideOn(); i++) {
          if (AC.card()) { log.push('[' + AC.card() + ']'); AC.press(0); await AC.sleep(60); continue; }
          const st = Advisor.guideStep(); if (!st) { AC.pump(0.6); await AC.sleep(60); continue; }
          const id = __cs.cur().id, K = __cs.K(); if (!log.length || log[log.length - 1] !== id) log.push(id);
          if (!Castle.api.walkTo(st.x, st.y, st.z)) { log.push('no path to ' + (st.name || st.label)); break; }
          let n = 0; while (K.path && __cs.cur().id === id && !__cs.busy() && !AC.card() && n++ < 4000) __cs.update(1 / 30); __cs.update(1 / 30); await AC.sleep(60); await AC.settle(); AC.pump(0.6); }
        log.push(__cs.cur().id); return { log, on: Advisor.guideOn(), area: __cs.cur().id }; },
    };
  });

  // ---- 1. the first morning ----
  await p.click('#tgo'); await wait(300);
  let t = await p.evaluate(() => AC.card()); console.log('wake card:', t); if (!/Six o'clock/.test(t || '')) fail('no wake card'); await shot('wake');
  await p.evaluate(() => AC.press(0)); await wait(1200);
  let r = await p.evaluate(() => ({ amb: AC.amb(), now: document.getElementById('hnow').textContent, where: GameStaff.where(Advisor.AMB) }));
  console.log('he waits at the door:', r.amb ? r.amb.d.toFixed(1) + ' away' : 'absent', '·', r.now); if (!r.amb) fail('Ambrose is not at the chamber door'); else if (r.amb.x > 18.5) fail('Ambrose is inside the bedchamber');
  await p.evaluate(() => { Castle.api.walkTo(17.6, 8.2, 6.4); let n = 0; while (!GameUI.inScene() && n++ < 900) __cs.update(1 / 30); }); await wait(200);
  if (!await p.evaluate(() => GameUI.inScene())) fail('the morning scene did not start at the door'); await shot('scene');
  const taps = await p.evaluate(() => AC.scene()); r = await p.evaluate(() => ({ seen: !!Game.S.seen['sc:amb_intro'], guide: Advisor.guideOn(), now: document.getElementById('hnow').textContent, tones: Game.S.tones }));
  console.log('scene played in', taps, 'taps; seen', r.seen, '· then:', r.now); if (!r.seen) fail('scene not recorded'); if (!r.guide) fail('no guide to breakfast after the scene');
  await wait(600); await shot('bubble');

  // ---- 2. guide arrows: bedchamber -> breakfast (led), then throne, training room, town ----
  await p.evaluate(() => { Game.S.min = 7.4 * 60; }); await wait(500); await shot('arrow-room');
  r = await p.evaluate(() => AC.follow()); console.log('guide to the high table:', r.log.join(' > ')); if (r.on || r.area !== 'W0') fail('the guide did not reach the great hall', JSON.stringify(r));
  r = await p.evaluate(() => { AC.pump(4); return AC.amb(); }); console.log('  he led and is', r ? r.d.toFixed(1) : 'absent', 'from the king'); if (!r || r.d > 4) fail('Ambrose did not come to the great hall');
  await p.evaluate(async () => { await AC.enter('N2'); const K = __cs.K(), n = Castle.api.nearest(22.3, 7.3, 6.4, 2); K.x = n[0]; K.y = n[1]; K.z = n[2]; AC.pump(1); });
  for (const [to, area, name] of [['throne', 'W1', 'the throne'], ['train', 'BK0', 'the training room'], ['town', 'market', 'the town gate and Underwall']]) {
    r = await p.evaluate(async to => { const ok = Advisor.guide(to, { lead: true }); AC.pump(0.6); const f = await AC.follow(); f.ok = ok; return f; }, to);
    console.log('guide to ' + name + ':', r.log.join(' > ')); if (!r.ok || r.on || r.area !== area) fail('the guide did not reach ' + name, JSON.stringify(r));
    if (to === 'throne') { await p.evaluate(() => AC.pump(3)); await shot('arrived'); }
    if (to === 'train') { await p.evaluate(() => { Advisor.guide('town'); AC.pump(0.6); }); await wait(700); await shot('arrow-indoors'); await p.evaluate(async () => { const st = Advisor.guideStep(); Castle.api.walkTo(st.x, st.y, st.z); let n = 0; const K = __cs.K(); while (K.path && __cs.cur().id === 'BK0' && n++ < 3000) __cs.update(1 / 30); await AC.settle(); AC.pump(1.5); }); await wait(700); await shot('arrow-outdoors'); await p.evaluate(() => Advisor.stopGuide(true)); }
  }
  // ---- 3. he follows: into the town, round it and back, then across the castle ----
  r = await p.evaluate(() => { AC.pump(5); return { amb: AC.amb(), esc: Game.escort, w: GameStaff.where(Advisor.AMB) }; });
  console.log('in Underwall he is', r.amb ? r.amb.d.toFixed(1) + ' from the king' : 'absent'); if (!r.amb || r.amb.d > 3.5) fail('Ambrose did not follow into the town'); await shot('town');
  const trail = [];
  for (const to of ['area:smithrow', 'area:bailey', 'area:court', 'area:W0', 'area:T0', 'area:N0']) {
    r = await p.evaluate(async to => { Advisor.guide(to, { quiet: true }); AC.pump(0.5); const f = await AC.follow(); AC.pump(5); f.amb = AC.amb(); f.blocked = f.amb && __cs.cur().portals.some(q => Math.abs(q.z - f.amb.z) < 1 && Math.hypot(q.x - f.amb.x, q.y - f.amb.y) < q.r + 0.3); return f; }, to);
    trail.push(r.area + (r.amb ? ' ' + r.amb.d.toFixed(1) : ' absent')); if (r.area !== to.slice(5)) fail('could not walk to', to, r.log.join('>')); else if (!r.amb || r.amb.d > 3.6) fail('Ambrose did not follow into', r.area, JSON.stringify(r.amb)); else if (r.blocked) fail('Ambrose is standing in a doorway in', r.area);
  }
  console.log('followed (area, distance):', trail.join(' | '));
  // knights inside the castle
  r = await p.evaluate(() => { Advisor.setKnights(2, true); AC.pump(8); const K = __cs.K(); return ['Ser Bryn Oakes', 'Ser Isolde Marrin'].map(n => { const m = GameStaff.sprite(n); return m ? Math.hypot(m.x - K.x, m.y - K.y).toFixed(1) : 'absent'; }); });
  console.log('two knights in the staff quarters:', r.join(', ')); if (r.some(d => d === 'absent' || +d > 5)) fail('the knights did not come'); await shot('knights');
  await p.evaluate(() => { Advisor.setKnights(0, true); AC.pump(1); });
  // the bath: he waits outside
  r = await p.evaluate(async () => { await AC.enter('RC0'); AC.pump(3); const K = __cs.K(), n = Castle.api.nearest(23.6, 51.6, 0, 2); Castle.api.walkTo(n[0], n[1], n[2]); let i = 0; while (K.path && i++ < 2000) __cs.update(1 / 30); AC.pump(6); const a = AC.amb(); return { a, note: (document.querySelector('.wprompt .wtext') || document.getElementById('hnote')).textContent }; });
  console.log('the king at the bath; Ambrose at', r.a ? r.a.x.toFixed(1) + ',' + r.a.y.toFixed(1) : 'absent', '·', r.note.slice(0, 80)); if (!r.a || r.a.x < 28.4) fail('Ambrose followed the king into the bath'); await shot('bath-wait');

  // ---- 4. his ledger: every section opens ----
  await p.evaluate(async () => { await AC.enter('court'); AC.pump(4); document.getElementById('bell').click(); }); await wait(300);
  t = await p.evaluate(() => AC.card()); console.log('bell beside him opens:', t); if (!/Chamberlain/.test(t || '')) fail('the bell did not open the ledger'); await shot('menu');
  const secs = await p.evaluate(() => Advisor.sections().filter(s => !s.when || s.when()).map(s => s.id)); const opened = [];
  for (const id of secs) { const c = await p.evaluate(id => { if (AC.card()) GameUI.close(); Advisor.open(); const s = Advisor.sections().find(q => q.id === id), lab = typeof s.label === 'function' ? s.label() : s.label; if (!AC.press(lab)) return 'no button ' + lab; return AC.card() || (GameUI.inScene() ? 'scene' : 'nothing'); }, id);
    opened.push(id + ': ' + c); if (/^no button|nothing/.test(c)) fail('section', id, c); if (['now', 'house', 'go', 'company', 'talk', 'business'].indexOf(id) >= 0) await shot('menu-' + id); }
  console.log('sections:\n   ' + opened.join('\n   ')); await p.evaluate(() => { let n = 0; while (AC.card() && n++ < 5) GameUI.close(); });
  // tapping him opens it too
  r = await p.evaluate(() => { AC.pump(2); const m = GameStaff.sprite(Advisor.AMB), s = Castle.api.toScreen(m.x, m.y, m.z + 0.8); return [s[0], s[1]]; }); await p.touchscreen.tap(r[0], r[1]); await wait(300);
  t = await p.evaluate(() => AC.card()); console.log('tapping him opens:', t); if (!/Chamberlain|morning word/.test(t || '')) fail('tapping Ambrose did not open his ledger'); await p.evaluate(() => GameUI.close());
  // the morning word
  await p.evaluate(() => { Advisor.state().due = Game.S.day; Advisor.state().word = 0; Advisor.giveWord(); }); await wait(200); t = await p.evaluate(() => AC.card()); console.log('morning word:', t); if (!/morning word/.test(t || '')) fail('no morning word'); await shot('morning-word'); await p.evaluate(() => GameUI.close());

  // ---- 5. dismissed, he goes home; the bell brings him back through a door, from three places ----
  r = await p.evaluate(() => { Advisor.setWith(false, true); const w0 = GameStaff.where(Advisor.AMB); let left = -1; for (let i = 0; i < 30 * 60; i++) { __cs.update(1 / 30); if (!GameStaff.sprite(Advisor.AMB)) { left = i / 30; break; } } return { w: GameStaff.where(Advisor.AMB), w0, left, here: __cs.cur().id, text: Advisor.where() }; });
  console.log('dismissed in the court: he walks off after', r.left.toFixed(1), 's; he is', r.text); if (r.w.follow) fail('he still follows after being dismissed'); if (r.left < 0 && r.w.a !== r.here) fail('he did not leave');
  await shot('dismissed');
  for (const id of ['BK0', 'N1', 'garden']) {
    r = await p.evaluate(async id => { Advisor.setWith(false, true); await AC.enter(id); AC.pump(2); const before = !!GameStaff.sprite(Advisor.AMB), from = GameStaff.where(Advisor.AMB); document.getElementById('bell').click(); const eta = +(document.getElementById('hnow').textContent.match(/(\d+) s/) || [0, 0])[1];
      let t = 0, at = null, door = 9; while (t < 40) { __cs.update(1 / 30); t += 1 / 30; const m = GameStaff.sprite(Advisor.AMB); if (m && !at && !before) { at = t; door = Math.min(...__cs.cur().portals.map(q => Math.hypot((q.ex === undefined ? q.x : q.ex) - m.x, (q.ey === undefined ? q.y : q.ey) - m.y))); } if (m && AC.amb().d < 2.3) break; }
      AC.pump(0.3); return { before, from: from.a + ' (' + from.act + ')', eta, at, door, t, d: (AC.amb() || { d: 99 }).d, said: (document.querySelector('.wprompt .wtext') || {}).textContent }; }, id);
    console.log('bell in ' + id + ': he was in ' + r.from + (r.before ? ', in sight' : ', eta ' + r.eta + ' s; appears at ' + (r.at || 0).toFixed(1) + ' s, ' + r.door.toFixed(1) + ' from a door') + '; beside the king at ' + r.t.toFixed(1) + ' s: "' + (r.said || '') + '"');
    if (r.d > 2.6) fail('he did not arrive in', id); else if (!r.before && r.door > 1.6) fail('he did not arrive through a door in', id); if (id === 'N1') await shot('summoned');
  }

  // ---- 6. day 29: he is gone, and nothing he did is lost ----
  r = await p.evaluate(async () => { if (AC.card()) GameUI.close(); Game.S.day = 29; Game.S.flags.battle4 = true; Game.S.min = 6.2 * 60; Game.S.today = { court: false, box: false, meals: 0, bath: false, start: null }; await AC.enter('N2'); AC.pump(3); GameUI.hud();
    const o = { gone: Advisor.gone(), sprite: !!GameStaff.sprite(Advisor.AMB), where: GameStaff.where(Advisor.AMB).a, bell: document.getElementById('belll').textContent, wilf: !!(GameStaff.roster.find(R => R.name === 'Wilf').look.ledger) };
    document.getElementById('bell').click(); o.card = AC.card(); o.secs = []; for (const s of Advisor.sections().filter(s => !s.when || s.when())) { if (AC.card()) GameUI.close(); Advisor.open(); const lab = typeof s.label === 'function' ? s.label() : s.label; o.secs.push(s.id + ': ' + (AC.press(lab) ? AC.card() : 'no button')); } let n = 0; while (AC.card() && n++ < 5) GameUI.close();
    Advisor.state().due = 29; Advisor.state().word = 0; Advisor.giveWord(); o.word = AC.card(); return o; });
  console.log('day 29: gone', r.gone, '· sprite', r.sprite, '· where', r.where, '· bell says', r.bell, '· Wilf carries the ledger', r.wilf, '\n   bell opens: ' + r.card + '\n   ' + r.secs.join('\n   ') + '\n   morning: ' + r.word);
  if (!r.gone || r.sprite || r.where !== 'away') fail('he is still in the castle on day 29'); if (r.bell !== 'Ledger') fail('the bell is not relabelled'); if (!/ledger/i.test(r.card || '')) fail('the ledger does not open'); if (r.secs.some(s => /no button|null$/.test(s))) fail('a section is lost after day 28'); if (!/queen/i.test(r.word || '')) fail('the queen does not give the morning word'); if (!r.wilf) fail('Wilf does not carry the ledger');
  await shot('day29-word'); await p.evaluate(() => { GameUI.close(); Advisor.open(); }); await shot('day29-ledger'); await p.evaluate(() => GameUI.close());
  r = await p.evaluate(async () => { Advisor.guide('throne'); AC.pump(0.6); return AC.follow(); }); console.log('day 29 guide to the throne:', r.log.join(' > ')); if (r.on || r.area !== 'W1') fail('the way no longer works after day 28');

  console.log('advisor problems', bad, 'page errors', ne); await b.close(); process.exit(bad || ne ? 1 : 0);
})();
