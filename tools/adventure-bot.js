// usage: node tools/adventure-bot.js [mission|all|rides|day:<n>|lessons|training|zone:<id>[/sky]] out.png [weapon id or name: moment hammer horde drum flail hook bow whirl pots lode leap bat] [party,comma,separated] [seconds] [w] [h]
//   loads hd/adventure.html, skips the cards, drives the king with a simple bot, reports page errors and the outcome.
//   zone:<id> renders the whole zone with nobody in it (zone:hamlet/night for a sky). all: every mission briefly, as a table (out-<id>.png each).
//   rides: every scheduled ride (Rides.forDay) with the day's arms (Greatsword and the newest weapon learned by then, Squad.SCHEDULE) and the
//   party the story suggests, capped by Squad.max(day); day:<n> is one of them.  A ride in stretches is played through every stretch (the bot
//   steps away from a captain's tell); the table gives stretches reached, the ride's own clock and the king's health.  [seconds] caps each ride.
//   lessons: all twelve drill-ground lessons, driven with real pointer gestures in real time.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const a = process.argv.slice(2), what = a[0] || 'bandit-camp', out = a[1] || 'adv.png', wpn = a[2] || 'whirl', party = (a[3] || '').split(',').filter(Boolean), secs = +(a[4] || 60), zoneOnly = what.startsWith('zone:');
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +(a[5] || (zoneOnly ? 1900 : 1100)), height: +(a[6] || (zoneOnly ? 1250 : 800)) } })).newPage(); let ne = 0;
  p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto(ROOT + 'hd/adventure.html'); await p.waitForFunction(() => window.__ct && typeof Adventure !== 'undefined');
  if (zoneOnly) {
    const t0 = Date.now(); await p.evaluate(z => Adventure.preview(z.split('/')[0], z.split('/')[1]), what.slice(5));
    console.log(JSON.stringify(await p.evaluate(() => { const v = Adventure.zone.view, c = __ct; c.zoom(Math.min(innerWidth / E.W, innerHeight / E.H)); const K = c.K(); K.fade = 1; c.K().x = (v.s0 + v.s1) / 4 + (v.d0 + v.d1) / 4; K.y = (v.s0 + v.s1) / 4 - (v.d0 + v.d1) / 4; Adventure.cam = () => ({ x: K.x, y: K.y }); for (let i = 0; i < 80; i++) c.draw(); return { W: E.W, H: E.H, px: E.W * E.H }; })), 'bake+load ms', Date.now() - t0);
    await p.waitForTimeout(500); await p.screenshot({ path: out }); console.log('errors', ne); await b.close(); return;
  }
  if (what === 'lessons') return lessons(p, b, out, () => ne, a[2]);
  await p.evaluate(() => { Adventure.botSync = true; });
  const rides = what === 'rides' || /^day:/.test(what), table = what === 'all' || what === 'rides';
  // the day's arms and party, as the castle would send him out
  const plan = rides ? await p.evaluate(only => { const out = [], ids = { 'Ser Bryn Oakes': 'bryn', 'Ser Isolde Marrin': 'isolde', 'Ser Wat Dunmore': 'wat', 'Ser Corwin Hale': 'corwin', 'Serjeant Hob Carter': 'hob' };
    for (let d = 1; d <= 31; d++) { if (only && d !== only) continue; const r = Rides.forDay(d); if (!r) continue; const id = Rides.missionFor(d), sch = Squad.SCHEDULE, known = Object.keys(sch).filter(k => sch[k] <= d).sort((x, y) => sch[y] - sch[x]);
      const newest = id === 'burn-the-engines' ? 'pots' : known.find(k => k !== 'whirl') || 'flail', m = Adventure.missions.find(x => x.id === id);
      out.push({ day: d, id, opt: { weapon: 'whirl', weapons: ['whirl', newest], party: (r.suggests || []).map(n => ids[n]).filter(Boolean).slice(0, Squad.max(d)), mounted: !!r.mounted && !(m && m.solo) }, len: r.len }); }
    return out; }, /^day:/.test(what) ? +what.slice(4) : 0) : null;
  const list = rides ? plan.map(q => q.id) : what === 'all' ? await p.evaluate(() => Adventure.missions.map(m => m.id)) : [what], rows = [];
  for (let li = 0; li < list.length; li++) { const id = list[li], e0 = ne, pl = plan && plan[li], w0 = Date.now();
  await p.evaluate(([id, opt]) => Adventure.quick(id, opt), [id, pl ? pl.opt : { weapon: wpn, party }]);
  const res = await p.evaluate(([wpn0, secs, STOP]) => {      // STOP (env): '<stretch>:<tell|open|look|secs>' ends the run there, for a screenshot
    const stop = STOP ? STOP.split(':') : null; let stopAt = -1;
    const wpn = Adventure.state().weapon, c = __ct, M = c.MODES[wpn], log = [], hps = []; let Z = Adventure.zone, route = [].concat(...Z.paths), wp = 0, dm = 0, nd = 0, last = '', hurt = 0, php = c.K().hp, lastS = 0, stuckT = 0, sx = 0, sy = 0, detour = 0, wig = 0, wn = 0, wa = 0, wx0 = 0, wy0 = 0; const bs = { n: 5, arr: [], at: -99, out: false };
    const g = (K, t, extra) => Object.assign({ el: 0.3, dist: 0, holding: true, wx: t[0], wy: t[1], wx0: K.x, wy0: K.y, wdir: Math.atan2(t[1] - K.y, t[0] - K.x), onKing: false }, extra || {});
    for (let i = 0; i < 60 * secs; i++) {
      let st = Adventure.state(); if (st.done) break;
      if (st.travel) { hps.push(Math.round(c.K().hp)); Adventure.travelNow(); Z = Adventure.zone; route = [].concat(...Z.paths); wp = 0; php = c.K().hp; st = Adventure.state(); log.push(st.secs + 's > ' + Z.id); }
      if (st.stretch !== lastS) { if (hps.length < st.stretch) hps.push(Math.round(c.K().hp)); lastS = st.stretch; wp = 0; log.push(st.secs + 's stretch ' + (st.stretch + 1)); }
      const K = c.K();
      if (stop && st.stretch + 1 === +stop[0]) { if (stopAt < 0) stopAt = i; const w = stop[1]; if (w === 'tell' ? c.F().some(f => f.cap && f.alive && f.cap.mode === 'tell' && f.cap.t < f.cap.T * 0.5) : w === 'open' ? st.open : w === 'look' ? st.phase === 'look' : i - stopAt > 60 * +w) break; }
      if (st.phase !== last) { last = st.phase; log.push(Math.round(i / 60) + 's ' + st.phase); }
      let en0 = null; const en = c.F().filter(f => f.team === 1 && f.alive && !f.sleep).sort((x, y) => Math.hypot(x.x - K.x, x.y - K.y) - Math.hypot(y.x - K.x, y.y - K.y))[0];
      // where to go: the nearest foe, else along the zone (and back again once the objective says "return")
      let t; if (st.phase === 'return') { if (wp >= route.length) wp = route.length - 1; t = route[wp]; if (Math.hypot(t[0] - K.x, t[1] - K.y) < 1.0 && wp > 0) wp--; if (wp === 0) t = Z.exit; }
      else { const tgt = st.mission && Adventure.missions.find(m => m.id === st.mission).objective.at; t = route[Math.min(wp, route.length - 1)]; if (Math.hypot(t[0] - K.x, t[1] - K.y) < 1.0 && wp < route.length - 1) wp++; else if (wp >= route.length - 1 && tgt) t = Z.spots[tgt]; }
      const hint = Adventure.hint(); if (hint && hint.go && !(hint.loose && en)) { t = hint.go; if (!hint.loose && !hint.fire) en0 = null; }
      if (en && !(hint && hint.fire && Math.hypot(en.x - K.x, en.y - K.y) > 3.4) && !(hint && hint.go && !hint.loose && !hint.fire && Math.hypot(en.x - K.x, en.y - K.y) > 2.6)) t = [en.x, en.y];
      const ang = Math.atan2(t[1] - K.y, t[0] - K.x), d = en ? Math.hypot(en.x - K.x, en.y - K.y) : 99;
      if (wpn === 'whirl') { if (en && i % 25 === 0) M.up(g(K, t, { el: 0.1, dist: 60, holding: false })); K.hold = [t[0], t[1]]; }
      else if (wpn === 'bat' || wpn === 'hook' || wpn === 'pots') { if (en && d < 5 && i % 40 === 0) M.up(g(K, t, { el: 0.1, dist: 80, holding: false })); else if (i % 40 > 6) K.hold = [t[0], t[1]]; }
      else if (wpn === 'hammer') {     // throw when one is in range, call it back a moment later, keep a little distance
        if (bs.out && i - bs.at > 45 && !bs.ret) { bs.ret = true; M.up(g(K, t, { el: 0.1, dist: 4, holding: false })); }
        else if (bs.out && i - bs.at > 110) bs.out = false;
        else if (!bs.out && en && d < 6.5 && K.state === 'idle') { bs.out = true; bs.ret = false; bs.at = i; M.up(g(K, t, { el: 0.1, dist: 80, holding: false })); }
        K.hold = en && d < 2.2 ? [K.x - Math.cos(ang) * 2, K.y - Math.sin(ang) * 2] : en && d < 5 ? null : [t[0], t[1]];
      }
      else if (wpn === 'bow') {        // three-quarter draws, back away when pressed, fetch the arrows when the quiver is empty or the road is clear
        const n = Math.round(M.meter() * 5); if (n > bs.n) bs.arr.sort((p, q) => Math.hypot(p[0] - K.x, p[1] - K.y) - Math.hypot(q[0] - K.x, q[1] - K.y)).shift(); bs.n = n;
        bs.arr = bs.arr.filter(q => Math.hypot(q[0] - K.x, q[1] - K.y) > 0.5 || (q[2] = (q[2] || 0) + 1) < 40);
        if (en && d < 9 && n > 0 && K.state === 'idle' && i - bs.at > 50) { bs.at = i; const pw = 0.75, v = 9 + 14 * pw; let pierce = 3, L = v * 1.1, hitL = null;
          const on = c.F().filter(f => f.team === 1 && f.alive).map(f => { const ax = f.x - K.x, ay = f.y - K.y, al = ax * Math.cos(ang) + ay * Math.sin(ang), pr = Math.abs(-ax * Math.sin(ang) + ay * Math.cos(ang)); return pr < f.r + 0.2 && al > 0 ? al : -1; }).filter(v => v > 0).sort((x, y) => x - y);
          if (on.length >= pierce) hitL = on[pierce - 1]; for (let q = 0.5; q < L; q += 0.25) { const z = Z.locate(K.x + Math.cos(ang) * q, K.y + Math.sin(ang) * q); if (Math.hypot(K.x + Math.cos(ang) * q - z[0], K.y + Math.sin(ang) * q - z[1]) > z[2]) { L = q - 0.3; break; } }
          if (hitL !== null && hitL < L) L = hitL; bs.arr.push([K.x + Math.cos(ang) * L, K.y + Math.sin(ang) * L]);
          M.down({ onKing: true }); M.move({ onKing: true, dist: 18 + 150 * pw, wdir: ang + Math.PI }); M.up({ onKing: true }); K.hold = null; }
        else if ((n === 0 || !en || d > 9) && bs.arr.length) { const q = bs.arr.slice().sort((p, q) => Math.hypot(p[0] - K.x, p[1] - K.y) - Math.hypot(q[0] - K.x, q[1] - K.y))[0]; K.hold = [q[0], q[1]]; }
        else if (en && d < 2.4) { if (n === 0 && d < 1.5 && i % 30 === 0) M.up(g(K, t, { el: 0.1, dist: 4, holding: false })); K.hold = [K.x - Math.cos(ang) * 2, K.y - Math.sin(ang) * 2]; }
        else K.hold = en && d < 8 ? null : [t[0], t[1]];
      }
      else if (wpn === 'moment') {     // run through them and out the other side, then turn
        if (en) { if (!bs.to || i - bs.at > 80 || Math.hypot(bs.to[0] - K.x, bs.to[1] - K.y) < 0.6) { bs.at = i; bs.to = [en.x + Math.cos(ang) * 2.6, en.y + Math.sin(ang) * 2.6]; } K.hold = bs.to; } else { bs.to = null; K.hold = [t[0], t[1]]; }
      }
      else K.hold = [t[0], t[1]];
      if (!en && (K.state === 'idle') && wpn !== 'bow') K.hold = [t[0], t[1]];
      { const cp = c.F().find(f => f.team === 1 && f.alive && f.cap && f.cap.mode === 'tell' && Math.hypot(f.x - K.x, f.y - K.y) < 4.2);      // a captain winds up: get off his line
        if (cp) { const ax = K.x - cp.x, ay = K.y - cp.y, al = Math.hypot(ax, ay) || 1, sd = (i >> 7) & 1 ? 1 : -1; K.hold = cp.cap.now === 'charge' ? [K.x - ay / al * sd * 3, K.y + ax / al * sd * 3] : [K.x + ax / al * 3, K.y + ay / al * 3]; } }
      if (hint && hint.still && !en && Math.hypot(hint.go[0] - K.x, hint.go[1] - K.y) < 0.9) K.hold = null;
      if (i % 120 === 0) { if (Math.hypot(K.x - sx, K.y - sy) < 0.15 && !en) stuckT++; else stuckT = 0; if ((en ? d > 2.2 : Math.hypot(t[0] - K.x, t[1] - K.y) > 3.2) && Math.hypot(K.x - sx, K.y - sy) < 0.3 && !(hint && hint.still) && st.phase !== 'hold') detour = 300; sx = K.x; sy = K.y; if (stuckT > 5 && wp < route.length - 1) { wp++; stuckT = 0; } }
      if (i % 120 === 0) { const far = Math.hypot(t[0] - K.x, t[1] - K.y) > 2.4 && Math.hypot(K.x - wx0, K.y - wy0) < 0.4 && st.phase !== 'hold' && !(hint && hint.still); wn = far ? wn + 1 : 0; wx0 = K.x; wy0 = K.y; if (wn >= 3) { wig = 50 + (wn % 3) * 25; wa = (wn * 2.4) % 6.283; } }      // wedged in a pocket: back out some other way
      if (wig > 0) { wig--; K.hold = [K.x + Math.cos(wa) * 3, K.y + Math.sin(wa) * 3]; }
      else if (detour > 0) { detour--; const en = c.F().filter(f => f.team === 1 && f.alive && !f.sleep).sort((x, y) => Math.hypot(x.x - K.x, x.y - K.y) - Math.hypot(y.x - K.x, y.y - K.y))[0] || { x: t[0], y: t[1] }; const near = q => { let b = 0, bd = 1e9; route.forEach((r, j) => { const dd = Math.hypot(r[0] - q.x, r[1] - q.y); if (dd < bd) { bd = dd; b = j; } }); return b; }, ki = near(K), ei = near(en);      // he is across a gap: go round by the path
        if (ki !== ei) { const nx = route[ki + Math.sign(ei - ki)], here = route[ki]; K.hold = Math.hypot(here[0] - K.x, here[1] - K.y) > 0.8 && detour > 240 ? [here[0], here[1]] : [nx[0], nx[1]]; } }
      c.sim(1 / 60); { const h = c.K().hp; if (h < php) hurt += php - h; php = h; } if (i % 20 === 0) { const t0 = performance.now(); c.draw(); dm += performance.now() - t0; nd++; }
    }
    for (let i = 0; i < 12; i++) c.draw(); const K = c.K(), st = Adventure.state();
    return { foes: c.F().filter(f => f.team === 1 && f.alive).map(f => [f.ukind, +f.x.toFixed(1), +f.y.toFixed(1), f.sleep ? 'asleep' : f.state, Math.round(f.hp)]).slice(0, 8), king: [+K.x.toFixed(1), +K.y.toFixed(1), K.state, K.hold && K.hold.map(v => +v.toFixed(1)), JSON.stringify(Adventure.hint())], outcome: st.done || 'unfinished', stretch: (st.stretch + 1) + '/' + st.stretches, clock: st.secs, hpMax: Math.round(K.max), hps, phase: st.phase, groups: st.groups, kills: c.state().kills, hp: Math.round(K.hp), hurt: Math.round(hurt), knights: c.F().filter(f => f.kind === 'knight').map(k => k.p.name + ':' + Math.round(k.hp)), lesson: st.lesson, learned: Adventure.learned, log, drawMs: +(dm / nd).toFixed(1), result: st.mission ? Adventure.results[st.mission] || null : null };
  }, [wpn, secs, process.env.STOP || '']);
  if (!table) { console.log(JSON.stringify(res)); await p.waitForTimeout(400); await p.screenshot({ path: out }); }
  else { const m = await p.evaluate(id => { const m = Adventure.missions.find(x => x.id === id); return [m.day, m.objective.type, m.zone + (m.sky ? '/' + m.sky : '')]; }, id); rows.push(rides ? [id, pl.day, res.stretch, pl.opt.weapons.join('+'), pl.opt.party.join(',') || '-', ne - e0, res.outcome, res.clock + 's', pl.len + 'm', res.hp + '/' + res.hpMax + (res.hps.length ? ' (' + res.hps.join(',') + ')' : ''), res.knights.filter(k => /:0$/.test(k)).length, Math.round((Date.now() - w0) / 1000) + 's'] : [id, m[0], m[1], m[2], ne - e0, res.outcome, res.result ? res.result.seconds : Math.round(secs), res.hurt, res.kills]); console.error(JSON.stringify(rows[rows.length - 1])); await p.screenshot({ path: out.replace(/\.png$/, '') + '-' + id + '.png' }); }
  }
  if (rides && table) { const pad = (v, n) => String(v).padEnd(n), H = ['mission', 'day', 'stretch', 'arms', 'party', 'err', 'outcome', 'clock', 'aim', 'king hp (at each change of ground)', 'down', 'wall'], Wd = [25, 5, 8, 14, 20, 4, 11, 7, 5, 38, 5, 6]; console.log(H.map((h, i) => pad(h, Wd[i])).join('')); for (const r of rows) console.log(r.map((v, i) => pad(v, Wd[i])).join('')); }
  else if (what === 'all') { const pad = (v, n) => String(v).padEnd(n); console.log(pad('mission', 26) + pad('day', 5) + pad('type', 9) + pad('zone', 18) + pad('err', 5) + pad('outcome', 12) + pad('secs', 6) + pad('hurt', 6) + 'kills'); for (const r of rows) console.log(pad(r[0], 26) + pad(r[1], 5) + pad(r[2], 9) + pad(r[3], 18) + pad(r[4], 5) + pad(r[5], 12) + pad(r[6], 6) + pad(r[7], 6) + r[8]); }
  console.log('errors', ne); await b.close();
})();

// every drill-ground lesson with real pointer gestures, about 25 s each at most
async function lessons(p, b, out, errs, only) {
  const W = only ? only.split(',') : ['moment', 'hammer', 'horde', 'drum', 'flail', 'hook', 'bow', 'whirl', 'pots', 'lode', 'leap', 'bat'], rows = [], sleep = ms => p.waitForTimeout(ms);
  const look = () => p.evaluate(() => { const c = __ct, K = c.K(), k = c.kscreen(), d = c.F().filter(f => f.team === 1 && f.alive).map(f => ({ s: c.scr(f.x, f.y, 0.5), d: Math.hypot(f.x - K.x, f.y - K.y) })).sort((a, b) => a.d - b.d), st = Adventure.state(); return { k, d, les: st.lesson, paused: st.paused }; });
  const swipe = async (a, bb, ms) => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move((a[0] + bb[0]) / 2, (a[1] + bb[1]) / 2); await sleep(ms || 40); await p.mouse.move(bb[0], bb[1]); await p.mouse.up(); };
  const tap = async a => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await sleep(30); await p.mouse.up(); };
  const hold = async (a, ms) => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await sleep(ms); await p.mouse.up(); };
  const toward = (k, t, L) => { const dx = t[0] - k[0], dy = t[1] - k[1], d = Math.hypot(dx, dy) || 1; return [k[0] + dx / d * L, k[1] + dy / d * L]; };
  for (const w of W) { const e0 = errs(), t0 = Date.now(); await p.evaluate(w => Adventure.quick('training', { weapon: w }), w); await sleep(600); let s = await look(), n = 0, lastL = null;
    while (Date.now() - t0 < 32000) { s = await look(); if (s.les) lastL = s.les; if (!s.les || s.les.passed || !s.d.length) break; const k = s.k, t = s.d[0].s, far = s.d[s.d.length - 1].s; n++;
      if (w === 'moment' || w === 'horde' || w === 'flail') await hold(n % 2 ? t : far, 1100);
      else if (w === 'hammer') { await swipe(k, toward(k, t, 160)); await sleep(650); await tap([k[0] + 40, k[1] + 120]); await sleep(700); }
      else if (w === 'drum') { await hold(t, 500); for (let i = 0; i < 5; i++) { await tap(t); await sleep(570); } }
      else if (w === 'hook') { await swipe(k, toward(k, t, 150)); await sleep(900); await tap(toward(k, t, 20)); await sleep(350); await tap(toward(k, t, 20)); await sleep(350); }
      else if (w === 'bow') { if (n % 6 === 0) await hold(far, 1500); else { const back = toward(k, t, -150); await p.mouse.move(k[0], k[1]); await p.mouse.down(); await p.mouse.move((k[0] + back[0]) / 2, (k[1] + back[1]) / 2); await sleep(250); await p.mouse.move(back[0], back[1]); await sleep(350); await p.mouse.up(); await sleep(500); if (n % 3 === 0) await hold(t, 1600); } }
      else if (w === 'whirl') { for (let i = 0; i < 3; i++) { await swipe(k, toward(k, t, 140), 20); await sleep(120); } await hold(t, 1200); }
      else if (w === 'pots') { if (s.d[0].d < 1.5) await hold(toward(k, t, -200), 700); else { await swipe(k, toward(k, t, Math.min(260, 60 + s.d[0].d * 40))); await sleep(1500); } }
      else if (w === 'lode') { await hold(t, 900); const kk = (await look()).k; await hold(kk, 1700); await sleep(900); }
      else if (w === 'leap') { await p.mouse.move(k[0], k[1]); await p.mouse.down(); await p.mouse.move((k[0] + t[0]) / 2, (k[1] + t[1]) / 2); await sleep(150); await p.mouse.move(t[0], t[1]); await sleep(150); await p.mouse.up(); await sleep(1100); }
      else if (w === 'bat') { if (s.d[0].d > 1.6) await hold(t, 700); else { await swipe(toward(t, k, 50), toward(t, k, -50)); await sleep(350); const s2 = await look(); if (s2.d.length) await swipe(toward(s2.d[0].s, s2.k, 50), toward(s2.d[0].s, s2.k, -60)); await sleep(700); } }
    }
    s = await look(); if (s.les) lastL = s.les; rows.push([w, lastL ? lastL.broken + '/' + lastL.need : '-', lastL && (lastL.passed || lastL.broken >= lastL.need - 1 && !s.les) ? 'passed' : 'NOT PASSED', Math.round((Date.now() - t0) / 1000), errs() - e0]);
    if (w === 'pots' || w === 'lode') await p.screenshot({ path: out.replace(/\.png$/, '') + '-' + w + '.png' }); }
  for (const r of rows) console.log(r[0].padEnd(8) + String(r[1]).padEnd(6) + r[2].padEnd(12) + (r[3] + 's').padEnd(6) + 'errors ' + r[4]);
  console.log('learned', JSON.stringify(await p.evaluate(() => Adventure.learned))); console.log('errors', errs()); await b.close();
}
