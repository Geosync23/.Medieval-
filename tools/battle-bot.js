const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1300, height: 850 } })).newPage(); let ne = 0; p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto(ROOT + 'hd/battle.html'); await p.waitForTimeout(8000);
  const wpn = process.argv[2] || 'whirl';
  console.log(JSON.stringify(await p.evaluate(([wpn]) => { const c = __ct; c.setMode(wpn); c.fight(); const K = c.K(), M = c.MODES[wpn]; let dm = 0, nd = 0;
    for (let i = 0; i < 60 * 17; i++) { c.sim(1 / 60); if (i === 60 * 12) { const R = c.REG().filter(r => r.team === 1 && r.n)[0]; K.x = R.cx - 2.5; K.y = R.cy + 2.5; }
      if (i > 60 * 12) { const en = c.F().filter(f => f.team === 1 && f.alive).sort((a, b) => Math.hypot(a.x - K.x, a.y - K.y) - Math.hypot(b.x - K.x, b.y - K.y))[0]; if (en) { const a = Math.atan2(en.y - K.y, en.x - K.x); if (wpn === 'whirl') { if (i % 25 === 0) M.up({ el: 0.1, dist: 60, wdir: a }); K.hold = [en.x, en.y]; } else if (wpn === 'bat' && i % 30 === 0) M.up({ el: 0.1, dist: 80, wdir: a, wx: en.x, wy: en.y }); else if (wpn === 'pots' && i % 60 === 0) M.up({ el: 0.1, dist: 60, wdir: a, wx: en.x, wy: en.y, wx0: K.x, wy0: K.y }); } }
      if (i % 20 === 0) { const t = performance.now(); c.draw(); dm += performance.now() - t; nd++; } }
    for (let i = 0; i < 12; i++) c.draw(); return { counts: c.counts(), kills: c.state().kills, hp: Math.round(K.hp), drawMs: +(dm / nd).toFixed(1) }; }, [wpn])));
  await p.waitForTimeout(600); await p.screenshot({ path: process.argv[3] || 'b2.png' }); console.log('errors', ne); await b.close();
})();
