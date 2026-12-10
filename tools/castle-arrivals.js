const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await (await b.newContext()).newPage(); let ne = 0; p.on('pageerror', e => { ne++; console.log('[error]', e.message); });
  await p.goto(ROOT + 'hd/castle.html#T0'); await p.waitForTimeout(6000);
  for (const id of ['T0', 'T1', 'T2', 'T3', 'N0', 'N1', 'N2', 'W-1', 'W0', 'BK0', 'CH0', 'RC0', 'LG0', 'LG1']) {
    await p.evaluate(id => __cs.enter(id, null), id); await p.waitForFunction(id => __cs.cur() && __cs.cur().id === id && !__cs.busy(), id, { timeout: 60000 }); await p.waitForTimeout(200);
    console.log(id, await p.evaluate(() => __cs.cur().portals.map(q => { const ex = q.ex === undefined ? q.x : q.ex, ey = q.ey === undefined ? q.y : q.ey; let ok = true; for (const d of [[0, 0], [0.34, 0], [-0.34, 0], [0, 0.34], [0, -0.34]]) { const z = __cs.zAt(ex + d[0], ey + d[1]); if (z !== z || Math.abs(z - q.z) > 0.5) ok = false; } return q.name + '@' + ex.toFixed(1) + ',' + ey.toFixed(1) + (ok ? ' ok' : ' BLOCKED'); }).join('  ')));
  }
  console.log('errors', ne); await b.close(); })();
