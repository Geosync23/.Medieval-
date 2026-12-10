const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1200, height: 800 } })).newPage(); let ne = 0; p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto(ROOT + 'hd/castle.html'); await p.waitForTimeout(12000);
  const ids = await p.evaluate(() => Object.keys(Castle.areas)); const all = {};
  for (const id of ids) {
    await p.evaluate(id => __cs.enter(id, null), id); await p.waitForFunction(id => __cs.cur() && __cs.cur().id === id && !__cs.busy(), id, { timeout: 60000 }); await p.waitForTimeout(200);
    all[id] = await p.evaluate(() => { const c = __cs, a = c.cur(), K = c.K(), out = { px: E.W * E.H, staff: c.staff().length, portals: [], bad: [] };
      const spots = a.portals.map(q => ({ n: q.name, to: q.to, at: q.at, x: q.ex === undefined ? q.x : q.ex, y: q.ey === undefined ? q.y : q.ey, px: q.x, py: q.y, z: q.z }));
      for (const s of spots) out.portals.push(s.n + '>' + (s.to ? s.to + '/' + s.at : '-'));
      for (const s of spots) for (const t of spots) { if (s === t || !t.to) continue; const p1 = c.findPath(s.x, s.y, t.px, t.py); if (!p1 && !(s.to === a.id || t.to === a.id) ) out.bad.push(s.n + '→' + t.n); }
      return out; });
  }
  let bad = 0;
  for (const id of ids) { const a = all[id]; for (const s of a.portals) { const m = s.match(/^(.*)>(.*)\/(.*)$/); if (!m) continue; const tgt = all[m[2]]; if (!tgt) { console.log('MISSING AREA', id, s); bad++; continue; } if (!tgt.portals.some(q => q.startsWith(m[3] + '>'))) { console.log('MISSING PORTAL', id, s); bad++; } else if (!tgt.portals.some(q => q === m[3] + '>' + id + '/' + m[1]) && m[2] !== id) { console.log('NOT RETURNING', id, s, '| target has', tgt.portals.filter(q => q.startsWith(m[3] + '>')).join()); bad++; } }
    console.log(id.padEnd(11), (a.px / 1e6).toFixed(2) + 'M px', 'staff', a.staff, 'portals', a.portals.length, a.bad.length ? 'UNREACHABLE: ' + a.bad.join(', ') : 'ok'); }
  console.log('link problems', bad, 'page errors', ne); await b.close();
})();
