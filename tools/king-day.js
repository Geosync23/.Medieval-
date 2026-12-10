// Plays one day of hd/king.html on a phone-sized screen: intro, court (first option every time), red box,
// breakfast, bath, bed, next morning.  Usage: node tools/king-day.js [outdir]
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); let ne = 0;
  p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const shot = n => p.screenshot({ path: out + '/king-' + n + '.png' }), wait = ms => p.waitForTimeout(ms);
  const title = () => p.evaluate(() => { const t = document.querySelector('#card.on .ctitle'); return t ? t.textContent : null; });
  const press = async i => { await p.evaluate(i => { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; bs[Math.min(i, bs.length - 1)].click(); }, i); await wait(150); };
  const go = async (area, label) => { await p.evaluate(a => __cs.enter(a, null), area); await wait(4500); await p.evaluate(l => { const d = [...document.querySelectorAll('.slabel')].find(e => e.textContent === l); if (!d) throw new Error('no place tagged ' + l); d.click(); }, label);
    await p.evaluate(async () => { const c = __cs, K = c.K(); let n = 0; while (K.path && n++ < 4000) c.update(1 / 30); c.update(1 / 30); }); await wait(300); };
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await wait(6000);
  await shot('0-title'); await p.click('#tgo'); await wait(300);
  console.log('start', await title(), 'area', await p.evaluate(() => __cs.cur().id)); await shot('1-intro'); for (let i = 0; i < 4; i++) await press(0); await wait(400); await shot('2-chamber');
  await go('W1', 'Hold court'); console.log('court', await title()); await press(0); await shot('3-case');
  let n = 0; while (n++ < 30) { const t = await title(); if (!t || t === 'The court has risen') break; if (n === 2) await shot('4-ruling'); await press(0); }
  console.log('after court', await title(), JSON.stringify(await p.evaluate(() => ({ clock: Game.clock(), approval: Game.approval, est: Game.S.est, treasury: Game.S.treasury, queue: Game.S.queue, open: Game.S.open }))));
  await press(0); n = 0; while (n++ < 12 && await title()) { if (n === 1) await shot('5-writ'); await press(0); }
  console.log('box done', await p.evaluate(() => Game.S.today.box)); await wait(300); await shot('6-throne-room');
  await go('W0', 'Midday meal'); console.log('meal', await title()); await shot('7-hall'); await press(0);
  await go('RC0', 'Bathe'); console.log('bath', await title()); await press(0);
  await go('N1', 'The map table'); console.log('map', await title()); await shot('8-map'); await press(99);   // the last option leaves the table
  await p.evaluate(() => { Game.S.min = 20.6 * 60; }); await wait(6000);
  await go('N2', 'To bed'); console.log('bed', await title(), 'tod', await p.evaluate(() => Castle.api.tod())); await shot('9-night'); await press(0); console.log(await title()); await shot('10-summary'); await press(0); console.log(await title()); await press(0);
  await wait(6000); await p.evaluate(() => document.getElementById('hud').click()); await shot('11-sheet');
  console.log('day', await p.evaluate(() => Game.day), 'clock', await p.evaluate(() => Game.clock()), 'tod', await p.evaluate(() => Castle.api.tod()), 'errors', ne); await b.close();
})();
