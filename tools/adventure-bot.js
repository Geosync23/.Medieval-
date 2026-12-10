// usage: node tools/adventure-bot.js [mission|training|zone:<id>] out.png [weapon id or name: moment hammer horde drum flail hook bow whirl pots lode leap bat] [party,comma,separated] [seconds] [w] [h]
//   loads hd/adventure.html, skips the cards, drives the king with a simple bot, reports page errors and the outcome.
//   zone:<id> (greenwood | pass | mine | yard) renders the whole zone with nobody in it instead.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const a = process.argv.slice(2), what = a[0] || 'bandit-camp', out = a[1] || 'adv.png', wpn = a[2] || 'whirl', party = (a[3] || '').split(',').filter(Boolean), secs = +(a[4] || 60), zoneOnly = what.startsWith('zone:');
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +(a[5] || (zoneOnly ? 1900 : 1100)), height: +(a[6] || (zoneOnly ? 1250 : 800)) } })).newPage(); let ne = 0;
  p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto(ROOT + 'hd/adventure.html'); await p.waitForFunction(() => window.__ct && typeof Adventure !== 'undefined');
  if (zoneOnly) {
    const t0 = Date.now(); await p.evaluate(z => Adventure.preview(z), what.slice(5));
    console.log(JSON.stringify(await p.evaluate(() => { const v = Adventure.zone.view, c = __ct; c.zoom(Math.min(innerWidth / E.W, innerHeight / E.H)); const K = c.K(); K.fade = 1; c.K().x = (v.s0 + v.s1) / 4 + (v.d0 + v.d1) / 4; K.y = (v.s0 + v.s1) / 4 - (v.d0 + v.d1) / 4; Adventure.cam = () => ({ x: K.x, y: K.y }); for (let i = 0; i < 80; i++) c.draw(); return { W: E.W, H: E.H, px: E.W * E.H }; })), 'bake+load ms', Date.now() - t0);
    await p.waitForTimeout(500); await p.screenshot({ path: out }); console.log('errors', ne); await b.close(); return;
  }
  await p.evaluate(([id, wpn, party]) => Adventure.quick(id, { weapon: wpn, party }), [what, wpn, party]);
  const res = await p.evaluate(([wpn0, secs]) => {
    const wpn = Adventure.state().weapon, c = __ct, M = c.MODES[wpn], Z = Adventure.zone, route = [].concat(...Z.paths), log = []; let wp = 0, dm = 0, nd = 0, last = '', hurt = 0, php = c.K().hp;
    const g = (K, t, extra) => Object.assign({ el: 0.3, dist: 0, holding: true, wx: t[0], wy: t[1], wx0: K.x, wy0: K.y, wdir: Math.atan2(t[1] - K.y, t[0] - K.x), onKing: false }, extra || {});
    for (let i = 0; i < 60 * secs; i++) {
      const K = c.K(), st = Adventure.state(); if (st.done) break;
      if (st.phase !== last) { last = st.phase; log.push(Math.round(i / 60) + 's ' + st.phase); }
      const en = c.F().filter(f => f.team === 1 && f.alive && !f.sleep).sort((x, y) => Math.hypot(x.x - K.x, x.y - K.y) - Math.hypot(y.x - K.x, y.y - K.y))[0];
      // where to go: the nearest foe, else along the zone (and back again once the objective says "return")
      let t; if (st.phase === 'return') { if (wp >= route.length) wp = route.length - 1; t = route[wp]; if (Math.hypot(t[0] - K.x, t[1] - K.y) < 1.0 && wp > 0) wp--; if (wp === 0) t = Z.exit; }
      else { const tgt = st.mission && Adventure.missions.find(m => m.id === st.mission).objective.at; t = route[Math.min(wp, route.length - 1)]; if (Math.hypot(t[0] - K.x, t[1] - K.y) < 1.0 && wp < route.length - 1) wp++; else if (wp >= route.length - 1 && tgt) t = Z.spots[tgt]; }
      if (en) t = [en.x, en.y];
      const ang = Math.atan2(t[1] - K.y, t[0] - K.x), d = en ? Math.hypot(en.x - K.x, en.y - K.y) : 99;
      if (wpn === 'whirl') { if (en && i % 25 === 0) M.up(g(K, t, { el: 0.1, dist: 60, holding: false })); K.hold = [t[0], t[1]]; }
      else if (wpn === 'bat' || wpn === 'hook' || wpn === 'hammer' || wpn === 'pots') { if (en && d < 5 && i % 40 === 0) M.up(g(K, t, { el: 0.1, dist: 80, holding: false })); else if (i % 40 > 6) K.hold = [t[0], t[1]]; }
      else K.hold = [t[0], t[1]];
      if (!en && (K.state === 'idle')) K.hold = [t[0], t[1]];
      c.sim(1 / 60); { const h = c.K().hp; if (h < php) hurt += php - h; php = h; } if (i % 20 === 0) { const t0 = performance.now(); c.draw(); dm += performance.now() - t0; nd++; }
    }
    for (let i = 0; i < 12; i++) c.draw(); const K = c.K(), st = Adventure.state();
    return { outcome: st.done || 'unfinished', phase: st.phase, groups: st.groups, kills: c.state().kills, hp: Math.round(K.hp), hurt: Math.round(hurt), knights: c.F().filter(f => f.kind === 'knight').map(k => k.p.name + ':' + Math.round(k.hp)), lesson: st.lesson, learned: Adventure.learned, log, drawMs: +(dm / nd).toFixed(1), result: st.mission ? Adventure.results[st.mission] || null : null };
  }, [wpn, secs]);
  console.log(JSON.stringify(res)); await p.waitForTimeout(400); await p.screenshot({ path: out }); console.log('errors', ne); await b.close();
})();
