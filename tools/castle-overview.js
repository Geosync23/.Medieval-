const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1500, height: 1000 } })).newPage(); let ne = 0; p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); }); p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 200)); });
  await p.goto(ROOT + 'hd/castle.html#' + process.argv[2]); await p.waitForTimeout(+(process.argv[5] || 9000));
  // whole-area overview: draw the baked buffer scaled to fit
  const info = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = E.W; c.height = E.H; const x = c.getContext('2d'), im = x.createImageData(E.W, E.H); new Uint32Array(im.data.buffer).set(E.base); x.putImageData(im, 0, 0); c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;max-width:100vw;max-height:100vh;background:#000'; document.body.appendChild(c); return [E.W, E.H, __cs.cur().portals.length, __cs.staff().length]; });
  console.log('buffer', info.join(' x ')); await p.waitForTimeout(300); await p.screenshot({ path: process.argv[3] }); console.log('errors', ne); await b.close();
})();
