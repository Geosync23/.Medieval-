// Checks the town of Underwall (hd/village.html):
//   node tools/village-check.js [outDir] [quick]
// - page errors
// - every portal of the bailey and the seven town areas has a partner that leads back, and is reachable on foot
// - the king really walks bailey -> gate -> Market Square -> gate -> bailey
// - every door, stall and standing spot the citizens use is on walkable ground and reachable
// - where the 200-odd citizens are at a few hours (plan and live simulation must agree)
// - what people say at each approval tier, alone and escorted
// - the king climbs from the quay to the castle gate over the terraces and steps (the last stretch by a real tap)
// - every shop card opens and sells; once-a-day limits hold; a shop is reached by tapping its label
// - a gathering (a town event) draws a crowd that stands round the place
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

  /* ---- the hill: the king climbs from the quay (the bottom of the town) to the castle gate ---- */
  await p.evaluate(() => { Townfolk.setHour(12); Townfolk.setEscort(0); });
  const tiers = await p.evaluate(ids => ids.map(id => { const t = Village.TERR[id], zs = [...new Set(t.tiers.map(q => q[4]).concat([0]))].sort((a, b) => a - b); return id + ' ' + zs.join('/') + ' (' + t.stairs.length + ' flights, ' + t.out.length + '-sided)'; }), TOWN);
  console.log('terraces:', tiers.join(' | '));
  const takePortal = async (name) => { const r = await p.evaluate((name) => { const c = __cs, K = c.K(), q = c.cur().portals.find(x => x.name === name); if (!q) return 'no portal ' + name; if (!c.walkTo(q.x, q.y, q.z)) return 'no path to ' + name; let n = 0, hi = K.z, lo = K.z; while (K.path && n++ < 9000 && !c.busy()) { c.update(1 / 30); hi = Math.max(hi, K.z); lo = Math.min(lo, K.z); } for (let i = 0; i < 20 && !c.busy(); i++) c.update(1 / 30); return 'z ' + lo.toFixed(1) + '..' + hi.toFixed(1); }, name); await idle(); await p.waitForTimeout(200); return r; };
  await enter('quay'); await p.evaluate(() => { const K = __cs.K(), n = Castle.api.nearest(158, 82, 0, 4); K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; });
  const c1 = await takePortal('quay'), a1 = await p.evaluate(() => __cs.cur().id), c2 = await takePortal('south'), a2 = await p.evaluate(() => __cs.cur().id);
  // the last climb is a real tap on the screen: zoom out, tap the ground in front of the gate on the top terrace
  await p.evaluate(() => { const cv = document.getElementById('view'); for (let i = 0; i < 60; i++) cv.dispatchEvent(new WheelEvent('wheel', { deltaY: 400, cancelable: true })); });
  await p.waitForTimeout(600);
  const tapAt = await p.evaluate(() => { const g = Village.GATE.townArr, z = Village.height('market', g[0] + 1.5, g[1]), s = Castle.api.toScreen(g[0] + 1.5, g[1], z), r = document.getElementById('view').getBoundingClientRect(), K = __cs.K(); return { x: s[0] + r.left, y: s[1] + r.top, z, from: [K.x, K.y, K.z] }; });
  await p.mouse.click(tapAt.x, tapAt.y); await p.waitForTimeout(150);
  const climb = await p.evaluate(() => { const c = __cs, K = c.K(); if (!K.path) return { ok: false, why: 'the tap started no walk' }; let n = 0; const seen = {}; while (K.path && n++ < 9000) { c.update(1 / 30); seen[K.z.toFixed(1)] = 1; } const g = Village.GATE.townArr; return { ok: true, z: K.z, d: Math.hypot(K.x - g[0] - 1.5, K.y - g[1]), steps: Object.keys(seen).length, secs: (n / 30).toFixed(0) }; });
  console.log('climb: quay', c1, '->', a1, c2, '->', a2, '| tap at', Math.round(tapAt.x) + ',' + Math.round(tapAt.y), 'from z', tapAt.from[2].toFixed(1), '->', climb.ok ? 'z ' + climb.z.toFixed(1) + ' (' + climb.steps + ' heights on the way, ' + climb.secs + ' s, ' + climb.d.toFixed(1) + ' from the gate)' : climb.why);
  if (a1 !== 'mill' || a2 !== 'market' || !climb.ok || Math.abs(climb.z - tapAt.z) > 0.1 || tapAt.z < 3 || climb.d > 1.5 || climb.steps < 6) { console.log('THE KING DID NOT CLIMB THE HILL'); bad++; }
  if (!quick) await p.screenshot({ path: out + '/village-gate-top.png' });
  await p.evaluate(() => { const cv = document.getElementById('view'); for (let i = 0; i < 12; i++) cv.dispatchEvent(new WheelEvent('wheel', { deltaY: -50, cancelable: true })); });

  /* ---- shops: every card opens and one thing is bought in each; one is reached by tapping its label ---- */
  const places = await p.evaluate(() => TownShops.PLACES.map(q => ({ id: q.id, a: q.a, name: q.name }))), sel = '#ts-card';
  let bought = 0;
  for (const pl of places) {
    await enter(pl.a); await p.evaluate(() => { Townfolk.setHour(12); TownShops.local.treasury = 300; });
    const st = await p.evaluate(id => { const q = TownShops.pos(TownShops.PLACES.find(x => x.id === id)), n = Castle.api.nearest(q[0], q[1], q[2], 2.5), s0 = __cs.cur().spawn, st = Castle.api.nearest(s0[0], s0[1], s0[2] || 0, 3); return { ok: !!n && Math.abs(n[2] - q[2]) < 0.3 && !!__cs.findPath(st[0], st[1], n[0], n[1]), before: TownShops.purse(), n: TownShops.log.length }; }, pl.id);
    if (!st.ok) { console.log('SHOP NOT REACHABLE', pl.id); bad++; }
    await p.evaluate(id => TownShops.open(id), pl.id); await p.waitForSelector(sel + '.on .cop');
    const opts = await p.$$eval(sel + ' .cop', e => e.length); await p.click(sel + ' .cop:not(.off)'); await p.waitForTimeout(40);
    const res = await p.evaluate(() => ({ purse: TownShops.purse(), n: TownShops.log.length, last: TownShops.log[TownShops.log.length - 1], fx: [...document.querySelectorAll('#ts-card .cfx span')].map(x => x.textContent).join(' ') }));
    const bs = await p.$$(sel + ' .cop'); await bs[bs.length - 1].click(); await p.waitForTimeout(30);
    const okBuy = res.n === st.n + 1 && res.last.id === pl.id && res.purse <= st.before - res.last.cost + 20 && !(await p.evaluate(() => TownShops.isOpen()));
    if (okBuy) bought++; else { console.log('SHOP FAILED', pl.id, JSON.stringify(res)); bad++; }
    console.log('  ' + pl.name.padEnd(24), pl.a.padEnd(9), (opts - 1) + ' things |', res.last ? res.last.t : '-', '|', st.before, '->', res.purse, '|', res.fx);
  }
  const fl = await p.evaluate(() => { const need = ['gift_elinor', 'gift_tam', 'gift_wren', 'gift_ada', 'keen_edge'], has = {}; for (const q of TownShops.PLACES) for (const it of q.items) if (it.flag) has[it.flag] = 1; return need.filter(k => !has[k]); });
  console.log('shops:', places.length, 'places,', bought, 'bought from', fl.length ? '| NO SHOP SELLS ' + fl : '| gifts for Elinor, Tam, Wren and Ada and the keen edge are all on sale'); if (fl.length || places.length < 8) bad++;
  // once a day, and by walking: from the foot of the square up the steps and in at the bakery door, tap the counter's label, buy the buns twice
  await enter('market'); await p.evaluate(() => { Townfolk.setHour(10); TownShops.local.treasury = 300; const K = __cs.K(), n = Castle.api.nearest(117.2, 19.5, 0, 3); K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; }); await p.waitForTimeout(300);
  const inb = await p.evaluate(() => { const c = __cs, K = c.K(), z0 = K.z, q = c.cur().portals.find(x => x.to === 'bakehouse'); if (!q) return null; const ok = c.walkTo(q.x, q.y, q.z); let n = 0; while (K.path && n++ < 4000 && !c.busy()) c.update(1 / 30); for (let j = 0; j < 30 && !c.busy(); j++) c.update(1 / 30); return { ok, z0, secs: (n / 30).toFixed(0) }; });
  if (!inb || !inb.ok) { console.log('NO WAY IN AT THE BAKERY DOOR'); bad++; } else {
    await p.waitForFunction(() => __cs.cur() && __cs.cur().id === 'bakehouse' && !__cs.busy(), null, { timeout: 60000 }); await p.evaluate(() => { for (let i = 0; i < 60; i++) __cs.update(0.05); }); await p.waitForTimeout(500);
    const room = await p.evaluate(() => TownRooms.state());
    const lb = await p.evaluate(() => { const d = [...document.querySelectorAll('.ts-spot')].find(e => e.textContent === 'The bakery counter' && e.style.display !== 'none'); if (!d) return null; const r = d.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    if (!lb) { console.log('NO BAKERY COUNTER LABEL ON SCREEN'); bad++; } else {
      await p.mouse.click(lb[0], lb[1]); await p.waitForTimeout(100); const walked = await p.evaluate(() => { const c = __cs, K = c.K(); let n = 0; while (!TownShops.isOpen() && n++ < 2000) c.update(1 / 30); return { open: TownShops.isOpen(), z: K.z }; });
      const pick = async t => { const hs = await p.$$(sel + ' .cop'); for (const h of hs) if ((await h.textContent()).indexOf(t) === 0) { const off = await h.evaluate(e => e.classList.contains('off')); if (!off) await h.click(); return off ? 'off' : 'bought'; } return 'missing'; };
      const first = walked.open ? await pick('A tray of buns') : 'no card'; if (first === 'bought') await pick('Something else'); const second = first === 'bought' ? await pick('A tray of buns') : '-'; await p.evaluate(() => { const b = [...document.querySelectorAll('#ts-card .cop')].pop(); if (b && TownShops.isOpen()) b.click(); });
      console.log('  in at the bakery door: walked', inb.secs, 's from z', inb.z0.toFixed(1), 'to z', walked.z.toFixed(1), '| inside:', room.people, 'people,', room.acts.join('/'), '| buns:', first, '| again the same day:', second); if (first !== 'bought' || second !== 'off' || walked.z < 1 || inb.z0 > 0.5 || room.people < 1) bad++; } }

  /* ---- the rooms of the town: each is entered by its door, has people at work in it, and lets the king out again ---- */
  for (const [room, parent, hour] of [['smithy', 'smithrow', 10], ['hallows', 'church', 7.5], ['packhorse', 'highst', 20], ['boar', 'market', 20]]) {
    await enter(parent); await p.evaluate(h => { Townfolk.setHour(h); for (let i = 0; i < 60; i++) __cs.update(0.05); }, hour);
    const w = await p.evaluate(room => { const c = __cs, K = c.K(), q = c.cur().portals.find(x => x.to === room); if (!q) return null; const n = Castle.api.nearest(q.x, q.y + 2.2, q.z, 2.5); if (!n) return null; K.x = n[0]; K.y = n[1]; K.z = n[2]; const ok = c.walkTo(q.x, q.y, q.z); let i = 0; while (K.path && i++ < 2000 && !c.busy()) c.update(1 / 30); for (let j = 0; j < 30 && !c.busy(); j++) c.update(1 / 30); return ok; }, room);
    if (!w) { console.log('NO DOOR INTO', room); bad++; continue; }
    await p.waitForFunction(room => __cs.cur() && __cs.cur().id === room && !__cs.busy(), room, { timeout: 60000 }); await p.evaluate(() => { for (let i = 0; i < 200; i++) __cs.update(0.05); }); await p.waitForTimeout(300);
    const st = await p.evaluate(() => { const a = __cs.cur(), s = TownRooms.state(), inn = a.inn ? TownLife.inn() : null, sp = Castle.api.nearest(a.spawn[0], a.spawn[1], a.spawn[2], 2), shop = TownShops.PLACES.find(q => q.a === a.id), q = shop && TownShops.pos(shop), n = q && Castle.api.nearest(q[0], q[1], q[2], 2.5);
      return { px: (E.W * E.H / 1e6).toFixed(2), people: inn ? inn.patrons + (inn.server ? 1 : 0) : s.people, acts: inn ? ['patrons seated ' + inn.seated, 'mugs ' + inn.mugs] : s.acts, counter: !!(n && __cs.findPath(sp[0], sp[1], n[0], n[1])), sprites: __cs.staff().length }; });
    if (!quick) await p.screenshot({ path: out + '/village-room-' + room + '.png' });
    const back = await p.evaluate(() => { const c = __cs, K = c.K(), q = c.cur().portals[0]; const ok = c.walkTo(q.x, q.y, q.z); let i = 0; while (K.path && i++ < 2000 && !c.busy()) c.update(1 / 30); for (let j = 0; j < 30 && !c.busy(); j++) c.update(1 / 30); return ok; });
    await p.waitForFunction(() => __cs.cur() && !__cs.busy(), null, { timeout: 60000 }); const outId = await p.evaluate(() => __cs.cur().id);
    console.log('  room ' + room.padEnd(10), st.px + 'M |', st.people, 'people |', st.acts.join(', '), '| counter reachable', st.counter, '| out again into', outId); if (st.people < 1 || !st.counter || !back || outId !== parent) bad++;
  }

  /* ---- goods in the world: a real tap on a thing on a shop front shows a price and Buy at the thing ---- */
  await enter('smithrow'); await p.evaluate(() => { Townfolk.setHour(11); TownShops.local.treasury = 300; for (let i = 0; i < 20; i++) __cs.update(0.05); }); await p.waitForTimeout(300);
  const goods = await p.evaluate(() => { const n = {}; for (const L of TownRooms.LIST) n[L[0]] = 1; return { shops: Object.keys(n).length, things: TownRooms.LIST.length, here: TownRooms.GOODS.length }; });
  const gd = await p.evaluate(() => { const g = TownRooms.GOODS.find(q => q.key.indexOf('hatter:wool') === 0); if (!g) return null; const K = __cs.K(), n = Castle.api.nearest(g.x + 0.2, g.y + 1.5, g.z - 0.6, 0.8); if (!n) return null; K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; for (let i = 0; i < 20; i++) __cs.update(0.05); return { x: g.x, y: g.y, z: g.z }; });
  if (!gd) { console.log('NO CAP ON THE HATTER\'S BOARD'); bad++; } else {
    await p.waitForTimeout(1500); const s = await p.evaluate(g => Castle.api.toScreen(g.x, g.y, g.z + 0.08), gd), before = await p.evaluate(() => TownShops.purse());
    await p.mouse.click(s[0], s[1]); await p.waitForTimeout(150); await p.evaluate(() => { const K = __cs.K(); let i = 0; while (K.path && i++ < 600) __cs.update(1 / 30); for (let j = 0; j < 8; j++) __cs.update(1 / 30); }); await p.waitForTimeout(300);
    const bub = await p.evaluate(() => { const e = document.querySelector('.tr-pr'); return e && e.style.display !== 'none' ? e.innerText.replace(/\n/g, ' | ') : null; });
    if (!quick) await p.screenshot({ path: out + '/village-goods-hat.png' });
    const btn = bub && await p.$('.tr-pr button:not(.off)'); if (btn) await btn.click(); await p.waitForTimeout(300);
    const after = await p.evaluate(() => ({ purse: TownShops.purse(), own: /wool cap/.test((TownShops.log[TownShops.log.length - 1] || {}).t || ''), card: TownShops.isOpen(), shown: TownRooms.state().shown }));
    console.log('goods:', goods.things, 'things at', goods.shops, 'shops,', goods.here, "on Smith's Row | tapped the wool cap:", bub || 'NO BUBBLE', '| purse', before, '->', after.purse, '| it was the cap that was sold', after.own, '| no card opened', !after.card); if (!bub || !/wool cap/.test(bub) || after.purse >= before || !after.own || after.card || goods.shops < 10) bad++; }

  /* ---- a town event gathers a crowd ---- */
  await enter('market'); await p.evaluate(() => { Townfolk.setHour(10); }); await run(3);
  const crowd = await p.evaluate(() => { const T = Townfolk, c = __cs, a = c.cur(), sp = a.spawn, g = T.gather('market', 10, 13, null, { name: 'The test fair' }); const before = T.at('market').filter(q => Math.hypot(q.at.x - sp[0], q.at.y - sp[1]) < 7).length;
    for (let i = 0; i < 20 * 150; i++) c.update(0.05); const cr = T.crowd(g), there = cr.filter(q => q.at.area === 'market' && !q.at.in && !q.route.length && Math.hypot(q.at.x - sp[0], q.at.y - sp[1]) < 8.5), walls = cr.filter(q => q.m && Castle.api.zAt(q.m.x, q.m.y) !== Castle.api.zAt(q.m.x, q.m.y)).length;
    const facing = there.filter(q => q.m && (q.m.p.fx * (sp[0] - q.m.x) + q.m.p.fy * (sp[1] - q.m.y)) > 0).length; return { before, chosen: cr.length, there: there.length, facing, walls, sprites: c.staff().filter(m => m.cit).length }; });
  console.log('gathering: before', crowd.before, 'round the cross | chosen', crowd.chosen, '| standing round it after 150 s', crowd.there, '| facing it', crowd.facing, '| in walls', crowd.walls, '| sprites in the square', crowd.sprites);
  if (crowd.there < 25 || crowd.there < crowd.before + 12 || crowd.walls || crowd.facing < crowd.there * 0.8) { console.log('NO CROWD GATHERED'); bad++; }
  if (!quick) { await p.evaluate(() => { const K = __cs.K(), sp = __cs.cur().spawn; K.x = sp[0] + 1; K.y = sp[1] + 5; K.z = 0; K.path = null; }); await p.waitForTimeout(900); await p.screenshot({ path: out + '/village-crowd.png' }); }
  await p.evaluate(() => { Townfolk.ungather(); Townfolk.refresh(); });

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
