// Plays each mini-game with a simple bot on a phone-sized screen and saves a picture of each, mid-game and at the end.
//   node tools/minis-check.js [outdir] [ids, comma separated]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2] || 'previews', only = process.argv[3] ? process.argv[3].split(',') : null, root = path.resolve(__dirname, '..');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.setContent('<body style="margin:0;background:#2a3a2a"><div style="color:#fff;font:14px monospace;padding:20px">(the castle goes on behind)</div></body>');
  await p.addScriptTag({ path: root + '/hd/js/audio.js' }); await p.addScriptTag({ path: root + '/hd/js/game_minis.js' });
  const ids = (await p.evaluate(() => Minis.list().map(m => m.id))).filter(k => !only || only.indexOf(k) >= 0); let problems = 0;
  for (const id of ids) {
    await p.evaluate(id => { window.__res = null; Minis.run(id, r => { window.__res = r; }); }, id); await p.waitForTimeout(200);
    const play = (frames) => p.evaluate(([id, frames]) => {
      const I = Minis._in, st = n => Minis._step(n, 1 / 60);
      for (let f = 0; f < frames; f++) { const g = Minis._g(); if (!g || g.over) break;
        if (id === 'archery') { if (!g.arrows.length && g.left > 0 && !g.aim) { I('down', 100, 70); I('move', 60, 70 + 14 + Math.random() * 8); st(4); I('up', 0, 0); } }
        else if (id === 'forge') { if (g.heat < 0.5) I('down', 20, 100); else if (g.swing <= 0 && g.left > 0 && Math.abs(g.pos - g.spot) < 0.045) I('down', 100, 60); }
        else if (id === 'fishing') { if (g.ph === 'ready' && g.casts > 0) { I('down', 90, 60); st(45); I('up', 90, 60); } else if (g.ph === 'wait' && g.bite > 0) I('down', 90, 60); else if (g.ph === 'reel') { if (g.ten < 0.5 && !g.hold) I('down', 90, 60); else if (g.ten > 0.62 && g.hold) I('up', 90, 60); } }
        else if (id === 'bread') { const q = g.seq.find(q => !q.hit && Math.abs(q.t - g.t) < 0.05); if (q) { I('down', 90, 90); I('up', 90 + (q.d === 0 ? -30 : q.d === 2 ? 30 : 0), 90 + (q.d === 1 ? -30 : 0)); } }
        else if (id === 'horseshoes') { if (!g.shoe && g.left > 0 && !g.sw) { I('down', 90, 118); st(6); const dx = g.sx - 90, dy = g.sy - 118, k = 0.31 + Math.random() * 0.06; I('up', 90 + dx * k, 118 + dy * k); } }
        else if (id === 'conkers') { if (g.ph === 'aim' && g.left > 0 && !g.drag && Math.abs(Math.sin(g.t * 2.1)) < 0.15) { I('down', 60, 90); I('move', 4, 40); I('up', 4, 40); } }
        else if (id === 'falconry') { const bd = g.birds[0]; if (bd) { if (!g.hold) I('down', bd.x, bd.y); I('move', bd.x + bd.vx * 0.3, bd.y); } else if (g.home) { if (!g.hold) I('down', 34, 96); I('move', 34, 96); } }
        else if (id === 'bellringing') { if (g.ph === 'play' && f % 12 === 0) I('down', 45 + g.row[g.i] * 30, 80); }
        st(1); }
      const g = Minis._g(); return g ? { over: g.over, score: g.score, t: +g.t.toFixed(1), stars: g.stars } : null; }, [id, frames]);
    let s = await play(240); await p.waitForTimeout(120); await p.screenshot({ path: path.join(out, 'mini-' + id + '.png') });
    for (let i = 0; i < 30 && s && !s.over; i++) s = await play(240);
    await p.waitForTimeout(150); await p.screenshot({ path: path.join(out, 'mini-' + id + '-end.png') });
    if (!s || !s.over) { problems++; console.log(id, 'DID NOT FINISH', JSON.stringify(s)); } else console.log(id, 'score', s.score, 'stars', s.stars, 'time', s.t);
    await p.click('#mdone').catch(() => {}); await p.waitForTimeout(100); const r = await p.evaluate(() => [window.__res, Minis.open]); if (!r[0] || r[1]) { problems++; console.log(id, 'did not close', JSON.stringify(r)); }
  }
  console.log('games', ids.length, 'problems', problems, 'page errors', errs.length, errs.slice(0, 4)); await b.close(); process.exit(problems || errs.length ? 1 : 0);
})();
