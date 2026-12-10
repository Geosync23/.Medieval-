const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1200, height: 850 } })).newPage(); let ne = 0; p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto(ROOT + 'hd/castle.html'); await p.waitForTimeout(12000);
  const route = JSON.parse(process.argv[2]);      // portal names to take in turn, starting in the inner ward
  for (const name of route) {
    const r = await p.evaluate(async (name) => { const c = __cs, K = c.K(), a = c.cur(), q = a.portals.find(x => x.name === name); if (!q) return 'no portal ' + name + ' in ' + a.id; const ok = c.walkTo(q.x, q.y, q.z); let n = 0; while (K.path && n++ < 4000 && !c.busy()) c.update(1 / 30); for (let i = 0; i < 20 && !c.busy(); i++) c.update(1 / 30); return a.id + ':' + name + ' walk ' + ok + ' busy ' + c.busy(); }, name);
    await p.waitForFunction(() => !__cs.busy(), null, { timeout: 60000 }); await p.waitForTimeout(400);
    console.log(r, '->', await p.evaluate(() => { const K = __cs.K(); return __cs.cur().id + ' @ ' + [K.x.toFixed(1), K.y.toFixed(1), K.z.toFixed(1)]; }));
  }
  await p.waitForTimeout(800); await p.screenshot({ path: 'chain.png' }); console.log('errors', ne); await b.close();
})();
