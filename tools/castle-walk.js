const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1100, height: 850 } })).newPage(); let ne = 0; p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto(ROOT + 'hd/castle.html' + (process.argv[2] ? '#' + process.argv[2] : '')); await p.waitForTimeout(5000);
  const steps = JSON.parse(process.argv[3] || '[]');
  for (const st of steps) {
    const r = await p.evaluate(async (st) => { const c = __cs, K = c.K(); if (st.enter) { c.enter(st.enter, st.at || null); return 'enter'; } const ok = c.walkTo(st[0], st[1], st[2]); let n = 0; while (K.path && n++ < 3000 && !c.busy()) c.update(1 / 30); return { ok, at: [+K.x.toFixed(1), +K.y.toFixed(1), +K.z.toFixed(1)], area: c.cur().id }; }, st);
    console.log(JSON.stringify(st), '->', JSON.stringify(r)); await p.waitForTimeout(st.enter ? 4000 : 1200);
  }
  if (process.argv[5]) await p.evaluate(z => { }, 0);
  await p.waitForTimeout(600); await p.screenshot({ path: process.argv[4] || 'cs.png' }); console.log('area', await p.evaluate(() => __cs.cur().id), 'errors', ne); await b.close();
})();
