// Plays day 1 of hd/king.html on a phone-sized screen by clicks: Alys at waking, the Chamberlain at the door, his bell and
// the short ledger, family breakfast, court through the old cards (first option every time; day 1 rises without a card or a
// red box), a meal, bath, the map table, bed, next morning.  Usage: node tools/king-day.js [outdir]
// The whole guided day by real taps, with the lesson and the ride, is tools/day-one.js.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); let ne = 0;
  await p.addInitScript(() => { window.COURT_PLAIN = 1; window.PHASE_OFF = 1; });      // PHASE_OFF: the old free-roaming day with its running clock (kept on standby); the railroad of phases is played by tools/phase-check.js
       // court through the parchment cards here; the staged sitting (game_court.js) is played by tools/court-check.js
  p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const shot = n => p.screenshot({ path: out + '/king-' + n + '.png' }), wait = ms => p.waitForTimeout(ms);
  const title = () => p.evaluate(() => { const t = document.querySelector('#card.on .ctitle'); return t ? t.textContent : null; });
  const playScene = async () => { for (let i = 0; i < 80 && await p.evaluate(() => GameUI.inScene()); i++) { await p.evaluate(() => { const s = document.getElementById('scene'), b = s.querySelector('.sop'); if (b) b.click(); else s.click(); }); await wait(40); } };
  const press = async i => { if (await p.evaluate(() => GameUI.inScene())) return playScene(); await p.evaluate(i => { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; bs[Math.min(i, bs.length - 1)].click(); }, i); await wait(150); };
  const go = async (area, label) => { await p.evaluate(a => __cs.enter(a, null), area); await wait(4500); await p.evaluate(l => { const d = [...document.querySelectorAll('.slabel')].find(e => e.textContent === l); if (!d) throw new Error('no place tagged ' + l); d.click(); }, label);
    await p.evaluate(async () => { const c = __cs, K = c.K(); let n = 0; while (K.path && n++ < 4000) c.update(1 / 30); c.update(1 / 30); }); await wait(300); };
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await wait(6000);
  await shot('0-title'); await p.click('#tgo'); await wait(300);
  console.log('start', await title(), 'area', await p.evaluate(() => __cs.cur().id)); await shot('1-intro'); await press(0); await wait(1800); await p.evaluate(() => { let n = 0; while (!GameUI.inScene() && n++ < 600) __cs.update(1 / 30); }); await wait(300); console.log('Alys: scene', await p.evaluate(() => GameUI.sceneNow()), 'in bubbles', await p.evaluate(() => GameUI.bubbleOn())); await shot('2-chamber'); await playScene(); console.log('wearing', await p.evaluate(() => Wardrobe.describe()));
  // the Chamberlain is at the chamber door with the day: walk out to him and hear it (a dialogue scene), first option every time
  await p.evaluate(() => { const c = __cs, K = c.K(); Castle.api.walkTo(17.6, 8.2, 6.4); let n = 0; while (!GameUI.inScene() && n++ < 900) c.update(1 / 30); }); await wait(300);
  console.log('at the door: scene', await p.evaluate(() => GameUI.inScene()), '· what now:', await p.evaluate(() => document.getElementById('hnow').textContent)); await shot('2b-ambrose');
  for (let i = 0; i < 40 && await p.evaluate(() => GameUI.inScene()); i++) { await p.evaluate(() => { const s = document.getElementById('scene'), b = s.querySelector('.sop'); if (b) b.click(); else s.click(); }); await wait(60); }
  console.log('after the scene: what now:', await p.evaluate(() => document.getElementById('hnow').textContent), '· guide', await p.evaluate(() => Advisor.guideOn())); await wait(500); await shot('2c-led');
  // his bell, and the ledger with only the first pages
  await p.evaluate(() => document.getElementById('bell').click()); await p.evaluate(() => { let n = 0; while (!document.querySelector('#card.on') && n++ < 900) __cs.update(1 / 30); }); await wait(300); console.log('ledger', await title(), 'buttons', await p.evaluate(() => document.querySelectorAll('#card.on .cop').length)); await shot('2c2-ledger'); await press(0); await wait(200); console.log('what now:', await p.evaluate(() => document.getElementById('hnow').textContent));
  // breakfast with the family is a scene laid in the solar, where it happens (it would otherwise be heard first at court)
  if (await p.evaluate(() => !!(GameData.SCENES.breakfast1 && window.GameBeds && GameBeds.solar))) { await go('T2', 'Breakfast with the family'); console.log('breakfast: scene', await p.evaluate(() => GameUI.inScene()), 'family at table', await p.evaluate(() => ['Queen Elinor', 'Prince Tam', 'Princess Wren'].filter(n => { const m = GameStaff.sprite(n); return m && m.p.sit; }).length)); await wait(300); await shot('2d-breakfast'); await playScene(); console.log('after breakfast: meals', await p.evaluate(() => Game.S.today.meals), 'flag met_family', await p.evaluate(() => !!Game.S.flags.met_family), '· what now:', await p.evaluate(() => document.getElementById('hnow').textContent)); }
  await go('W1', 'Hold court'); console.log('court', await title()); await press(0); await shot('3-case');
  let n = 0; while (n++ < 30) { const t = await title(); if (t === 'The court has risen' || !t && !(await p.evaluate(() => GameUI.inScene()))) break; if (n === 2) await shot('4-ruling'); await press(0); }
  console.log('after court', await title(), JSON.stringify(await p.evaluate(() => ({ clock: Game.clock(), approval: Game.approval, est: Game.S.est, treasury: Game.S.treasury, queue: Game.S.queue, open: Game.S.open }))));
  n = 0; while (n++ < 12 && await title()) { if (n === 1) await shot('5-writ'); await press(0); }
  console.log('box done', await p.evaluate(() => Game.S.today.box)); await wait(300); await shot('6-throne-room');
  await go('W0', 'Midday meal'); console.log('meal', await title()); await shot('7-hall'); await press(0);
  await go('RC0', 'Bathe'); console.log('bath', await title()); await press(0);
  await go('N1', 'The map table'); console.log('map', await title()); await shot('8-map'); await press(99);   // the last option leaves the table
  await p.evaluate(() => { Game.S.min = 20.6 * 60; }); await wait(6000);
  await go('N2', 'To bed'); console.log('bed', await title(), 'tod', await p.evaluate(() => Castle.api.tod())); await shot('9-night'); await press(0); console.log(await title()); await shot('10-summary'); await press(0); console.log(await title()); await shot('10b-wake'); await press(0);
  await wait(6000); await p.evaluate(() => document.getElementById('hud').click()); await shot('11-sheet');
  console.log('day', await p.evaluate(() => Game.day), 'clock', await p.evaluate(() => Game.clock()), 'tod', await p.evaluate(() => Castle.api.tod()), 'errors', ne); await b.close();
})();
