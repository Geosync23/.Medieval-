const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
// usage: node shot.js out.png [scene] [time] [w] [h] [zoom] [camx camy] [dsf]
const { chromium } = require('playwright');
(async () => {
  const a = process.argv.slice(2);
  const out = a[0], scene = a[1] || 'town', time = a[2] || 'day', w = +(a[3] || 900), h = +(a[4] || 900), zoom = +(a[5] || 0);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(a[8] || 1) });
  p.on('console', m => console.log('[page]', m.text()));
  p.on('pageerror', e => console.log('[error]', e.message, e.stack));
  await p.goto(ROOT + 'hd/index.html');
  await p.waitForTimeout(7000);
  await p.evaluate(([s, t, z, cx, cy]) => {  if (s !== 'square') __ks.load(s); if (t !== 'day') __ks.time(t); __ks.step(6); if (cx) __ks.cam(+cx, +cy, z); else if (z) __ks.cam(Scenes[s].focus[0], Scenes[s].focus[1], z); }, [scene, time, zoom, a[6], a[7]]);
  await p.waitForTimeout(500);
  await p.screenshot({ path: out });
  await b.close();
})();
