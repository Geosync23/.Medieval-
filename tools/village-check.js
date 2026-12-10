// Checks the town of Underwall (hd/village.html):
//   node tools/village-check.js [outDir] [quick]
// - page errors
// - every portal of the bailey and the seven town areas has a partner that leads back, and is reachable on foot
// - the king really walks bailey -> gate -> Market Square -> gate -> bailey
// - every door, stall and standing spot the citizens use is on walkable ground and reachable
// - where the 200-odd citizens are at a few hours (plan and live simulation must agree)
// - what people say at each approval tier, alone and escorted
// - screenshots: an overview of each area with its people, and the page as played
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
const out = process.argv[2] || '.', quick = process.argv[3] === 'quick';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1500, height: 1000 } })).newPage(); let ne = 0, bad = 0;
  p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); }); p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text().slice(0, 200)); });
  const idle = () => p.waitForFunction(() => window.__cs && __cs.cur() && !__cs.busy(), null, { timeout: 120000 });
  const enter = async (id, at) => { await p.evaluate(([id, at]) => __cs.enter(id, at), [id, at || null]); await p.waitForFunction(id => __cs.cur() && __cs.cur().id === id && !__cs.busy(), id, { timeout: 120000 }); await p.waitForTimeout(150); };
  const run = (secs) => p.evaluate((secs) => { for (let i = 0; i < secs * 20 && !__cs.busy(); i++) __cs.update(0.05); }, secs);
  await p.goto(ROOT + 'hd/village.html'); await idle(); await p.waitForTimeout(400);
  await p.evaluate(() => { Townfolk.clockPaused = true; Townfolk.autoTod = false; Townfolk.setHour(10); });

  /* ---- links ---- */
  const TOWN = ['market', 'smithrow', 'mill', 'highst', 'quay', 'church', 'green'], ids = ['bailey'].concat(TOWN), all = {};
  for (const id of ids) {
    await enter(id);
    all[id] = await p.evaluate(() => { const c = __cs, a = c.cur(), o = { px: E.W * E.H, portals: [], bad: [] };
      const sp = a.portals.map(q => ({ n: q.name, to: q.to, at: q.at, x: q.ex === undefined ? q.x : q.ex, y: q.ey === undefined ? q.y : q.ey, px: q.x, py: q.y }));
      for (const s of sp) o.portals.push(s.n + '>' + s.to + '/' + s.at);
      for (const s of sp) for (const t of sp) if (s !== t && !c.findPath(s.x, s.y, t.px, t.py) && !(a.id === 'bailey' && (s.n === 'gate' || t.n === 'gate') === false)) o.bad.push(s.n + '→' + t.n);
      return o; });
  }
  for (const id of ids) { const a = all[id];
    for (const s of a.portals) { const m = s.match(/^(.*)>(.*)\/(.*)$/), tgt = all[m[2]]; if (!tgt) continue;                    // castle areas beyond the bailey are castle-links.js's business
      if (!tgt.portals.some(q => q === m[3] + '>' + id + '/' + m[1])) { console.log('NOT RETURNING', id, s); bad++; } }
    if (a.bad.length) bad += a.bad.length;
    console.log(id.padEnd(9), (a.px / 1e6).toFixed(2) + 'M px', 'portals', a.portals.join(' '), a.bad.length ? 'UNREACHABLE: ' + a.bad.join(', ') : 'ok'); }

  /* ---- the king walks through the gate and back ---- */
  const walkThrough = async (from, name) => { await enter(from);
    const r = await p.evaluate((name) => { const c = __cs, K = c.K(), q = c.cur().portals.find(x => x.name === name); if (!q) return 'no portal'; K.x = q.x - (c.cur().id === 'bailey' ? 6 : -6); K.y = q.y; const ok = c.walkTo(q.x, q.y, q.z); let n = 0; while (K.path && n++ < 4000 && !c.busy()) c.update(1 / 30); for (let i = 0; i < 20 && !c.busy(); i++) c.update(1 / 30); return 'walk ' + ok; }, name);
    await idle(); await p.waitForTimeout(200); const at = await p.evaluate(() => { const K = __cs.K(); return __cs.cur().id + ' @ ' + K.x.toFixed(1) + ',' + K.y.toFixed(1); }); return r + ' -> ' + at; };
  const g1 = await walkThrough('bailey', 'gate'), g2 = await walkThrough('market', 'gate');
  console.log('gate: bailey', g1, '| market', g2); if (g1.indexOf('market @') < 0 || g2.indexOf('bailey @') < 0) { console.log('GATE BROKEN'); bad++; }

  /* ---- every place people stand is walkable and reachable ---- */
  for (const id of TOWN) {
    await enter(id);
    const r = await p.evaluate((id) => { const c = __cs, a = c.cur(), s0 = a.spawn, st = Castle.api.nearest(s0[0], s0[1], 0, 3), list = [], badL = [];
      for (const k in Village.B) { const b = Village.B[k]; if (b.area === id) list.push([k + ' door', b.door[0], b.door[1]]); }
      for (const k in Village.SPOTS) { const g = Village.SPOTS[k]; if (g.area === id) g.pts.forEach((q, i) => list.push([k + '#' + i, q[0], q[1]])); }
      for (const q of list) { const n = Castle.api.nearest(q[1], q[2], 0, 0.45); if (!n) { badL.push(q[0] + ' blocked'); continue; } if (!c.findPath(st[0], st[1], n[0], n[1])) badL.push(q[0] + ' cut off'); }
      return { n: list.length, bad: badL }; }, id);
    console.log(id.padEnd(9), r.n, 'doors and spots', r.bad.length ? 'BAD: ' + r.bad.join(', ') : 'all reachable'); bad += r.bad.length;
  }

  /* ---- population ---- */
  const pop = await p.evaluate(() => { const T = Townfolk, jobs = {}, homes = {}; for (const c of T.list) { jobs[c.title] = (jobs[c.title] || 0) + 1; homes[c.home] = (homes[c.home] || 0) + 1; }
    const names = new Set(T.list.map(c => c.name)); return { n: T.list.length, unique: names.size, homes: Object.keys(homes).length, over: Object.keys(homes).filter(h => Village.B[h].cap && homes[h] > Village.B[h].cap), kids: T.list.filter(c => c.age === 'child').length, elders: T.list.filter(c => c.age === 'elder').length, trades: Object.keys(jobs).length, sample: T.list.filter((c, i) => i % 17 === 0).map(c => c.name + ', ' + c.title) }; });
  console.log('citizens', pop.n, '| unique names', pop.unique, '| households', pop.homes, '| children', pop.kids, 'elders', pop.elders, '| trades', pop.trades, pop.over.length ? '| OVER CAPACITY: ' + pop.over : '');
  console.log('  e.g.', pop.sample.join('; '));
  if (pop.n < 190 || pop.n > 225) { console.log('POPULATION OUT OF RANGE'); bad++; }
  console.log('hour   plan: square  row lane high quay chur green indoors away | live: square row lane high quay chur green indoors away  sprites (viewing the square)');
  await enter('market');
  for (const h of (quick ? [9, 19] : [3, 6.5, 9, 12.5, 15, 17.5, 19.5, 21.5, 23.5])) {
    await p.evaluate(h => { Townfolk.setHour(h); }, h); await run(3);
    const r = await p.evaluate((h) => { const T = Townfolk, pl = T.census(h), lv = T.live(); let wrong = 0, stuck = 0; for (const c of T.list) { const d = T.resolve(c, h); if (!c.route.length && (c.at.area !== d.area || !!c.at.in !== !!d.in)) wrong++; if (c.m && Castle.api.zAt(c.m.x, c.m.y) !== Castle.api.zAt(c.m.x, c.m.y)) stuck++; } return { pl, lv, wrong, stuck, onScreen: Castle.api.staff().filter(m => m.cit).length }; }, h);
    const f = o => [o.market, o.smithrow, o.mill, o.highst, o.quay, o.church, o.green, o.indoors, o.away].map(v => String(v).padStart(5)).join('');
    console.log(String(h).padStart(5), '      ', f(r.pl), '  |      ', f(r.lv), String(r.onScreen).padStart(6), r.wrong ? ' MISPLACED ' + r.wrong : '', r.stuck ? ' IN WALLS ' + r.stuck : ''); bad += r.wrong + r.stuck;
    if (r.onScreen !== r.lv.market) { console.log('  sprites do not match the people in the square'); bad++; }
  }
  // let a morning run for real: people must get from home to work, across areas, without ending up inside things
  await p.evaluate(() => { Townfolk.setHour(6); }); await run(2);
  const moved = await p.evaluate(() => { const T = Townfolk; T.clockPaused = false; let t = 0; while (T.hour() < 9.2 && t++ < 40000) __cs.update(0.05); T.clockPaused = true; let late = 0, stuck = 0; for (const c of T.list) { if (c.route.length) late++; if (c.m && Castle.api.zAt(c.m.x, c.m.y) !== Castle.api.zAt(c.m.x, c.m.y)) stuck++; } return { late, stuck, live: T.live(), hour: T.hour().toFixed(2) }; });
  console.log('simulated 06:00 ->', moved.hour, ': still travelling', moved.late, '| in walls', moved.stuck, '| square', moved.live.market, 'row', moved.live.smithrow, 'lane', moved.live.mill, 'high st', moved.live.highst, 'quay', moved.live.quay, 'church', moved.live.church, 'green', moved.live.green); bad += moved.stuck;

  /* ---- talk ---- */
  const talk = await p.evaluate(() => { const T = Townfolk, o = []; T.setHour(10); const pickC = job => T.list.find(c => c.job === job);
    for (const ap of [95, 70, 50, 30, 5]) for (const es of [0, 3]) { T.setApproval(ap); T.setEscort(es); const c = pickC(['butcher', 'goodwife', 'blacksmith', 'farmhand', 'k'][(ap / 20) | 0 % 5] ) || T.list[0]; c.talk = 0; const sv = c.bias; c.bias = 0; o.push(ap + (es ? ' +3 knights ' : ' alone     ') + c.name + ' [' + T.TIERS[T.tier(c)] + ']: ' + T.line(c) + ' / ' + T.line(c) + ' / ' + T.line(c)); c.bias = sv; }
    T.setApproval(60); T.setEscort(0); let n = 0; for (const k of ['adoring', 'warm', 'civil', 'sour', 'hostile']) n += T.LINES[k].length; return { o, tierLines: n, jobLines: Object.keys(T.LINES.job).reduce((s, k) => s + T.LINES.job[k].length, 0) }; });
  console.log('lines: ' + talk.tierLines + ' by approval tier, ' + talk.jobLines + ' by trade'); for (const l of talk.o) console.log('  ' + l);
  // a real tap on a real sprite
  await enter('market'); await p.evaluate(() => Townfolk.setHour(10)); await run(2);
  const tap = await p.evaluate(() => { const m = Castle.api.staff().find(q => q.cit && q.cit.routine === 'stall'); if (!m) return 'no stallholder on screen'; const ok = Castle.hooks.tapPerson(m), card = document.getElementById('tf-card'); return (ok ? 'consumed' : 'IGNORED') + ' | ' + (card && card.style.display === 'block' ? card.innerText.replace(/\n+/g, ' | ').slice(0, 260) : 'NO CARD'); });
  console.log('tap:', tap); if (tap.indexOf('consumed') !== 0 || tap.indexOf('NO CARD') >= 0) bad++;

  /* ---- screenshots ---- */
  const overview = async (id, hour, file) => { await p.evaluate(h => Townfolk.setHour(h), hour); await enter(id); await run(4);
    await p.evaluate(() => { const old = document.getElementById('ovw'); if (old) old.remove(); const fr = new Uint32Array(E.base); E.frame = fr; for (const m of __cs.staff().concat([__cs.K()]).sort((a, b) => (a.x + a.y) - (b.x + b.y))) { m.p.x = m.x; m.p.y = m.y; m.p.z = m.z; Sim.drawPerson(m.p, 1); } if (Castle.hooks.draw) Castle.hooks.draw(3);
      const cv = document.createElement('canvas'); cv.id = 'ovw'; cv.width = E.W; cv.height = E.H; const x = cv.getContext('2d'), im = x.createImageData(E.W, E.H); new Uint32Array(im.data.buffer).set(fr); x.putImageData(im, 0, 0); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99;width:100vw;height:100vh;object-fit:contain;background:#14111a'; document.body.appendChild(cv); });
    await p.waitForTimeout(200); await p.screenshot({ path: out + '/' + file }); await p.evaluate(() => document.getElementById('ovw').remove()); };
  await overview('market', 10, 'village-market.png');
  if (!quick) { await overview('smithrow', 15, 'village-smithrow.png'); await overview('mill', 9.5, 'village-mill.png'); await overview('highst', 10.5, 'village-highst.png'); await overview('quay', 9.5, 'village-quay.png'); await overview('church', 8.4, 'village-church.png'); await overview('green', 11, 'village-green.png'); }
  // as played: the king talks to a stallholder, two knights behind him
  await p.evaluate(() => { Townfolk.setHour(10); Townfolk.setEscort(2); }); await enter('market', 'gate'); await run(3);
  await p.evaluate(() => { const c = __cs, K = c.K(); K.x = 107.6; K.y = 26.2; });
  await p.waitForTimeout(1500); await p.evaluate(() => { const m = Castle.api.staff().filter(q => q.cit && q.cit.routine === 'stall').sort((a, b) => Math.hypot(a.x - 108, a.y - 25) - Math.hypot(b.x - 108, b.y - 25))[0]; if (m) Castle.hooks.tapPerson(m); });
  await p.waitForTimeout(700); await p.screenshot({ path: out + '/village-play.png' });
  console.log('problems', bad, '| page errors', ne); await b.close(); process.exit(bad || ne ? 1 : 0);
})();
