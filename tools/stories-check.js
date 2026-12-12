// The stories (game_stories.js and story_*.js): checks on the written data, on the places, on what is offered each day,
// and a play-through at phone size of several sittings of each kind and two events, by taps, with screenshots.
// Usage: node tools/stories-check.js [outdir for screenshots, default previews] [quick]
//   quick: the data and offer checks only (no walking about)
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] && process.argv[2] !== 'quick' ? process.argv[2] : require('path').resolve(__dirname, '../previews'), quick = process.argv.indexOf('quick') >= 0, b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }); await ctx.addInitScript(() => { window.PHASE_OFF = 1; });      // the stories must stand without the phase layer
  const p = await ctx.newPage(); let ne = 0; const bad = [];
  p.on('pageerror', e => { ne++; if (ne < 14) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', m => { if (m.type() === 'error' && ne++ < 14) console.log('[console]', m.text().slice(0, 300)); });
  const wait = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: out + '/' + n + '.png' });
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) __cs.update(1 / 30); __cs.draw(); }, n);
  const enter = async a => { if (await p.evaluate(a => __cs.cur() && __cs.cur().id === a && !__cs.busy(), a)) return; await p.evaluate(a => __cs.enter(a, null), a); await p.waitForFunction(a => !__cs.busy() && __cs.cur() && __cs.cur().id === a, a, { timeout: 120000 }); await wait(250); };
  // one tap on whatever the scene is showing; pick: which answer to give when there is a choice
  const tap = pick => p.evaluate(pick => { const h = document.getElementById('scene'), ops = [...h.querySelectorAll('.sop')], t = document.getElementById('sctap'); if (ops.length) { ops[Math.min(pick || 0, ops.length - 1)].click(); return 'op'; } if (t && t.className === 'on') { t.click(); return 'tap'; } h.click(); return 'panel'; }, pick);
  const clearAll = async () => { for (let i = 0; i < 400; i++) { const s = await p.evaluate(() => ({ sc: GameUI.inScene && GameUI.inScene(), card: !!document.querySelector('#card.on') })); if (s.sc) { await tap(0); await wait(260); continue; } if (s.card) { if (process.env.ONLY) console.log("   card:", await p.evaluate(() => document.querySelector("#card.on").innerText.slice(0, 160).replace(/\n/g, " | "))); await p.evaluate(() => { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; if (bs.length) bs[bs.length - 1].click(); }); await wait(150); continue; } break; } await p.evaluate(() => GameUI.closePrompt && GameUI.closePrompt()); };

  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(5000);
  await p.click('#tgo').catch(() => {}); await wait(400);
  for (let i = 0; i < 6; i++) { if (!(await p.evaluate(() => !!document.querySelector('#card.on')))) break; await p.evaluate(() => { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; if (bs.length) bs[0].click(); }); await wait(300); }
  await p.waitForFunction(() => window.__cs && !__cs.busy() && __cs.cur(), null, { timeout: 120000 }); await wait(1500); await clearAll();
  if (!(await p.evaluate(() => typeof Stories !== 'undefined'))) { console.log('FAIL: Stories is not loaded'); await b.close(); process.exit(1); }
  await p.evaluate(() => { Stories.wire(); if (typeof Advisor !== 'undefined' && Advisor.open) try { Advisor.S && 0; } catch (e) { } });

  /* ---------------- 1. the written data ---------------- */
  const data = await p.evaluate(() => { GameStaff.roster; const c = Stories.check(), A = Stories.ARCS, tiers = {}, lines = { sittings: 0, events: 0, councils: 0 }; let ns = 0;
    for (const k in A) { const a = A[k]; (tiers[a.tier] = tiers[a.tier] || []).push(k + ':' + a.sits.length); ns += a.sits.length; for (const s of a.sits) lines.sittings += s.rows.length + s.rows.reduce((n, r) => n + (r.ops ? r.ops.length : 0), 0); }
    for (const e of Stories.EVENTS) lines.events += e.openRows.length + e.closeRows.length + e.cast.reduce((n, c) => n + c.rows.length + c.rows.reduce((m, r) => m + (r.ops ? r.ops.length : 0), 0), 0);
    for (const k in Stories.COUNCIL) lines.councils += Stories.COUNCIL[k].rows.length + Stories.COUNCIL[k].afterRows.length;
    return { c, tiers, ns, ne: Stories.EVENTS.length, evd: Stories.EVENTS.map(e => e.day + ':' + e.id + '(' + e.cast.length + ')').join(' '), lines, briefs: Object.keys(Stories.BRIEF).length, councils: Object.keys(Stories.COUNCIL).length }; });
  console.log('arcs by tier:'); for (const t in data.tiers) console.log('  ' + t + ' (' + data.tiers[t].length + '): ' + data.tiers[t].join(' '));
  console.log('sittings', data.ns, '· events', data.ne, '· councils', data.councils, '· ride briefs here', data.briefs, '· lines', JSON.stringify(data.lines)); console.log('events:', data.evd);
  for (const m of data.c) bad.push('data: ' + m);

  /* ---------------- 2. what is offered, day by day ---------------- */
  const off = await p.evaluate(() => { const keep = JSON.stringify(Game.S.stories || null), day0 = Game.S.day, rows = [], bad = [], BAT = { 7: 1, 14: 1, 21: 1, 28: 1 };
    const one = (label, prep) => { for (let d = 2; d <= 30; d++) { Game.S.day = d; prep(d); const r = {}; for (const per of ['freeA', 'freeB', 'night']) { const o = Stories.offers(per, d); r[per] = o; const seen = {};
          for (const x of o) { for (const n of x.who) { if (seen[n]) bad.push(label + ' day ' + d + ' ' + per + ': ' + n + ' is asked for twice (' + seen[n] + ', ' + x.id + ')'); seen[n] = x.id; } if (!x.at || !Castle.areas[x.at.area]) bad.push(label + ' day ' + d + ': ' + x.id + ' has no place'); if (typeof x.run !== 'function' || !x.title || !x.blurb) bad.push(label + ' day ' + d + ': ' + x.id + ' is not a whole offer'); }
          if (per !== 'night' && !BAT[d] && o.length < 3) bad.push(label + ' day ' + d + ' ' + per + ': only ' + o.length + ' offers'); if (o.length > 5) bad.push(label + ' day ' + d + ' ' + per + ': ' + o.length + ' offers is a long list'); if (per === 'night' && d !== 28 && !o.length) bad.push(label + ' day ' + d + ': nothing at night'); }
        rows.push(label + ' ' + String(d).padStart(2) + '  A: ' + r.freeA.map(x => x.id).join(' ') + '   B: ' + r.freeB.map(x => x.id).join(' ') + '   N: ' + r.night.map(x => x.id).join(' ')); } };
    // a king who takes nothing; a king who has taken everything; a king who takes the first two offers of every period
    Game.S.stories = { done: {}, last: {}, ev: {} }; one('none', () => {});
    one('all ', d => { const q = Game.S.stories = { done: {}, last: {}, ev: {} }; for (const k in Stories.SITS) if (Stories.SITS[k].from < d) q.done[k] = 1; for (const e of Stories.EVENTS) if (e.day < d) q.done[e.id] = 1; });
    Game.S.stories = { done: {}, last: {}, ev: {} }; let taken = 0; const untold = [];
    for (let d = 2; d <= 30; d++) { Game.S.day = d; for (const per of ['freeA', 'freeB', 'night']) { const o = Stories.offers(per, d).filter(x => x.tier !== 'activity').slice(0, 2); for (const x of o) { Game.S.stories.done[x.id] = d; if (x.arc) Game.S.stories.last[x.arc] = d; taken++; } } }
    for (const k in Stories.ARCS) { const a = Stories.ARCS[k]; if (a.tier === 'activity' || a.repeat) continue; const n = a.sits.filter(s => Game.S.stories.done[s.id]).length; if (n < a.sits.length) untold.push(k + ' ' + n + '/' + a.sits.length); }
    Game.S.stories = JSON.parse(keep) || undefined; Game.S.day = day0; return { rows, bad, taken, untold }; });
  for (const r of off.rows.filter(r => /^none/.test(r))) console.log(r.slice(0, 230));
  console.log('a king who takes two a period hears', off.taken, 'sittings and events in the month; arcs left unfinished:', off.untold.join(', ') || 'none');
  for (const m of off.bad) bad.push('offers: ' + m);

  if (!quick) {
    /* ---------------- 3. every place can be walked to ---------------- */
    const areas = await p.evaluate(() => { const o = {}; const put = (a, id, x, y, z, kind) => { (o[a] = o[a] || []).push([id, x, y, z, kind]); };
      for (const k in Stories.SITS) { const s = Stories.SITS[k], pl = Stories.spot(s.where); if (!pl) continue; put(pl.a, s.id, pl.x, pl.y, pl.z, 'place'); const to = Stories.spot(s.to) || (pl.to && { a: pl.a, x: pl.to[0], y: pl.to[1], z: pl.to[2] }); if (s.kind === 'walk' && to) put(pl.a, s.id + '>', to.x, to.y, to.z, 'walk'); }
      for (const e of Stories.EVENTS) { put(e.area, e.id, e.at[0], e.at[1], e.at[2] || 0, 'place'); for (const c of e.cast) if (c.at) put(e.area, e.id + '/' + c.who, c.at[0], c.at[1], c.at[2] || 0, 'cast'); }
      return o; });
    for (const a of Object.keys(areas)) { await enter(a); await clearAll();
      const r = await p.evaluate(list => { const A = Castle.api, K = A.K(), out = [], done = {}; for (const [id, x, y, z, kind] of list) { const key = [x, y, z, kind].join(','); if (done[key]) continue; done[key] = 1; const n = A.nearest(x, y, z, 1.6);
          if (!n) { out.push(id + ' (' + kind + '): nowhere to stand near ' + [x, y, z]); continue; } if (Math.abs(n[2] - z) > 0.6) out.push(id + ' (' + kind + '): the floor there is at ' + n[2].toFixed(1) + ', not ' + z);
          if (Math.hypot(n[0] - x, n[1] - y) > (kind === 'cast' ? 1.2 : 0.9)) out.push(id + ' (' + kind + '): stands ' + Math.hypot(n[0] - x, n[1] - y).toFixed(1) + ' from the place'); if (!A.findPath(K.x, K.y, n[0], n[1])) out.push(id + ' (' + kind + '): cannot be walked to from where the king comes in');
          for (const q of A.cur().portals) if (kind === 'place' && Math.abs(q.z - z) < 1 && Math.hypot(q.x - x, q.y - y) < q.r + 1.2) out.push(id + ': on top of the door ' + (q.label || q.name)); }
        return out; }, areas[a]); for (const m of r) bad.push('place in ' + a + ': ' + m); console.log('  places in', a + ':', areas[a].length, r.length ? '· ' + r.length + ' wrong' : 'ok'); }

    /* ---------------- 4. play some ---------------- */
    await p.evaluate(() => { try { if (typeof Advisor !== 'undefined' && Advisor.dismiss) Advisor.dismiss(); } catch (e) { } });
    const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
    const play = async (id, day, name, o) => { o = o || {}; const e0 = ne; if (ONLY && ONLY.indexOf(id) < 0) return;
      const arm = () => p.evaluate(([id, day]) => { Game.S.day = day; Game.S.min = 11 * 60; const q = Game.S.stories = Game.S.stories || { done: {}, last: {}, ev: {} }; delete q.done[id]; const s = Stories.SITS[id]; if (s) { delete q.last[s.arc]; for (const k of s.after || []) if (k.indexOf(':') < 0) q.done[k] = 1; }
        const of = Stories.offers('freeA', day).concat(Stories.offers('freeB', day), Stories.offers('night', day)).find(x => x.id === id); window.__done = null; const ok = (of ? of.run : (d => Stories.run(id, d)))(v => { window.__done = v; }); const e = Stories.EVENTS.find(x => x.id === id), t = Stories.target() || (e ? { area: e.area, a: e.area, x: e.at[0], y: e.at[1], z: e.at[2] || 0 } : null); return { ok, t, offered: !!of }; }, [id, day]); let pl = await arm();
      if (!pl.t) { bad.push(id + ': did not arm'); return; } await p.evaluate(() => Stories.cancel()); await enter(pl.t.area); await clearAll();      // armed again once the king stands a few steps off
      // come in a few steps away and walk the rest
      const far = await p.evaluate(t => { const A = Castle.api, K = A.K(); let best = null; for (let i = 0; i < 16; i++) { const an = i * 0.39, n = A.nearest(t.x + Math.cos(an) * (t.ev ? 7 : 4.2), t.y + Math.sin(an) * (t.ev ? 7 : 4.2), t.z, 1.2); if (n && Math.abs(n[2] - t.z) < 0.5 && Math.hypot(n[0] - t.x, n[1] - t.y) > 3 && A.findPath(n[0], n[1], t.x, t.y)) { best = n; break; } }
        if (best) { K.x = best[0]; K.y = best[1]; K.z = best[2]; K.path = null; } return { best: !!best, armed: Stories.armed() }; }, Object.assign({ ev: !!o.event }, pl.t)); { const t0 = pl.t; pl = await arm(); if (!pl.t) pl.t = t0; }
      await step(4); const st = await p.evaluate(() => Stories.armed()); if (!st || !st.staged) bad.push(id + ': the people were not brought to the place'); await wait(300); await shot('stories-' + name + '-arrive');
      await p.evaluate(t => { t = Stories.target() || t; Castle.api.walkTo(t.x, t.y, t.z); }, pl.t); for (let i = 0; i < 60; i++) { await step(10); if (await p.evaluate(() => GameUI.inScene() || !Stories.armed() || Stories.armed().phase !== 'go')) break; }
      const began = await p.evaluate(() => ({ a: Stories.armed(), sc: GameUI.inScene(), bub: GameUI.bubbleOn ? GameUI.bubbleOn() : null, k: [Castle.api.K().x, Castle.api.K().y, Castle.api.K().z, !!Castle.api.K().path], paused: Castle.paused, cur: Castle.api.cur().id })); if (!began.a || began.a.phase === 'go') { bad.push(id + ': did not begin when the king arrived (' + JSON.stringify(began) + ')'); await p.evaluate(() => Stories.cancel()); return; }
      let taps = 0, bubs = 0, panels = 0, ops = 0, k0 = await p.evaluate(() => { const K = Castle.api.K(); return [K.x, K.y]; });
      if (o.event) { // the opening, then everybody in turn, then away
        for (let i = 0; i < 30 && await p.evaluate(() => GameUI.inScene()); i++) { await tap(0); await wait(250); } await wait(400); await shot('stories-' + name + '-live');
        const cast = await p.evaluate(() => Stories.armed().guests); const who = await p.evaluate(id => Stories.EVENTS.find(e => e.id === id).cast.map(c => c.who), id); let n = 0;
        for (const w of who) { if (cast.indexOf(w) < 0) { bad.push(id + ': ' + w + ' is not standing there'); continue; }
          await p.evaluate(w => Stories.talkTo(w), w); for (let i = 0; i < 80 && !(await p.evaluate(() => GameUI.inScene())); i++) await step(6);
          if (!(await p.evaluate(() => GameUI.inScene()))) { bad.push(id + ': could not reach ' + w); continue; } await wait(350); if (n === 1 || n === 3) await shot('stories-' + name + '-talk' + n);
          const bub = await p.evaluate(() => GameUI.bubbleOn ? GameUI.bubbleOn() : true); if (!bub) bad.push(id + ': ' + w + ' did not speak in a bubble'); for (let i = 0; i < 20 && await p.evaluate(() => GameUI.inScene()); i++) { await tap(n % 2); await wait(240); } n++; }
        const lb = await p.evaluate(() => { const b = document.getElementById('stleave'); return b && b.style.display !== 'none' ? b.textContent : null; }); console.log('  ' + id + ': spoke to', n, 'of', who.length, '· button:', lb); await shot('stories-' + name + '-all');
        await p.evaluate(() => document.getElementById('stleave').click()); for (let i = 0; i < 20 && await p.evaluate(() => GameUI.inScene()); i++) { await tap(0); await wait(250); }
      } else {
        for (let i = 0; i < 80 && await p.evaluate(() => GameUI.inScene()); i++) { const s = await p.evaluate(() => ({ bub: GameUI.bubbleOn ? GameUI.bubbleOn() : null, ops: document.querySelectorAll('#scene .sop').length })); if (s.bub) bubs++; else panels++; if (s.ops) ops++;
          if (i === 2) { await wait(o.walk ? 2500 : 500); await shot('stories-' + name + '-a'); } if (s.ops && !o.shotOp) { o.shotOp = 1; await wait(300); await shot('stories-' + name + '-choice'); } if (o.walk && i === 6) { await wait(2500); await shot('stories-' + name + '-b'); }
          await tap(taps % 3); taps++; await wait(o.walk ? 700 : 240); }
        const k1 = await p.evaluate(() => { const K = Castle.api.K(); return [K.x, K.y]; }), moved = Math.hypot(k1[0] - k0[0], k1[1] - k0[1]);
        console.log('  ' + id + (pl.offered ? '' : ' (not on offer that day; run directly)') + ':', taps, 'taps ·', bubs, 'in bubbles ·', panels, 'in the panel ·', ops, 'choices' + (o.walk ? ' · walked ' + moved.toFixed(1) : ''));
        if (!bubs) bad.push(id + ': nothing was said in a bubble'); if (o.walk && moved < 2) bad.push(id + ': they did not walk (' + moved.toFixed(1) + ')'); if (!ops) bad.push(id + ': no choice was offered'); }
      if (await p.evaluate(() => typeof Minis !== "undefined" && Minis.open)) { await wait(600); await shot("stories-" + name + "-mini"); await p.evaluate(() => Minis.quit()); await wait(300); for (let i = 0; i < 6; i++) { await clearAll(); await wait(150); } }
      await step(5); const end = await p.evaluate(id => ({ done: window.__done, rec: Game.S.stories.done[id], armed: Stories.armed(), flag: !!Game.S.flags['st_' + id], sit: Castle.api.K().p.sit }), id);
      if (end.done !== true || !end.rec || end.armed) bad.push(id + ': did not finish cleanly ' + JSON.stringify(end)); if (end.sit) bad.push(id + ': the king is still sitting'); if (ne > e0) bad.push(id + ': page errors'); await clearAll();
      await step(120); const left = await p.evaluate(() => Castle.api.staff().filter(m => m.story).length); if (left) { await step(600); const l2 = await p.evaluate(() => Castle.api.staff().filter(m => m.story).length); if (l2) bad.push(id + ': ' + l2 + ' story figures were left standing'); }
    };
    await play('elinor1', 2, 'walk', { walk: true });
    await play('elinor2', 5, 'sit');
    await play('tam1', 2, 'teach');
    await play('wren1', 4, 'read');
    await play('bed1', 3, 'bedtime');
    await play('garrick1', 2, 'garrick');
    await play('ada1', 3, 'nursery');
    await play('loaf1', 2, 'plot-town');
    await play('drovers1', 4, 'plot-gate');
    await play('stag2', 10, 'plot-orchard', { walk: true });
    await play('pillow1', 2, 'queen-night');
    await play('ev_lantern6', 6, 'lantern', { event: true });
    await play('ev_supper3', 3, 'supper', { event: true });
    await play('ev_cider16', 16, 'cider', { event: true });
    await play('ev_garden18', 18, 'garden', { event: true });
    await play('ev_tourney10', 10, 'tourney', { event: true });
    // every event: dressed in its place, nobody missing, no way in shut by the dressing
    if (!ONLY) for (const ev of await p.evaluate(() => Stories.EVENTS.map(e => ({ id: e.id, area: e.area, day: e.day, n: e.cast.length })))) { await p.evaluate(() => Stories.cancel()); await enter(ev.area); await clearAll();
      const r = await p.evaluate(ev => { Game.S.day = ev.day; const e = Stories.EVENTS.find(x => x.id === ev.id), K = Castle.api.K(), n = Castle.api.nearest(e.at[0] + 7, e.at[1] + 7, e.at[2] || 0, 4) || Castle.api.nearest(e.at[0] - 7, e.at[1], e.at[2] || 0, 4); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; } Stories.run(ev.id, () => {}); for (let i = 0; i < 3; i++) __cs.update(1 / 30); __cs.draw(); const a = Stories.armed(), t = Stories.target(); const fp = t && (Castle.api.findPath(K.x, K.y, t.x, t.y) || Castle.api.cur().portals.some(q => { const m = Castle.api.nearest(q.ex === undefined ? q.x : q.ex, q.ey === undefined ? q.y : q.ey, q.z || 0, 2); return m && Castle.api.findPath(m[0], m[1], t.x, t.y); })); return { a, path: !!fp || !t }; }, ev);
      if (!r.a || !r.a.staged) bad.push(ev.id + ': not staged'); else { if (r.a.cut) bad.push(ev.id + ': the dressing shuts a way in'); if (r.a.guests.length < ev.n - 1) bad.push(ev.id + ': only ' + r.a.guests.length + ' of ' + ev.n + ' are there'); if (!r.path) bad.push(ev.id + ': the king cannot walk to it'); }
      await wait(250); await shot('stories-ev-' + ev.id.slice(3)); await p.evaluate(() => Stories.cancel()); }
    // a council of war, by the king wherever he stands
    await enter('W1'); await clearAll(); const cn = await p.evaluate(() => { Game.S.day = 7; const c = Stories.council(1); window.__done = null; c.play(v => { window.__done = v; }); return Object.keys(c.nodes).length; }); await wait(500); await shot('stories-council');
    let cb = 0; for (let i = 0; i < 40 && await p.evaluate(() => GameUI.inScene()); i++) { if (await p.evaluate(() => GameUI.bubbleOn ? GameUI.bubbleOn() : false)) cb++; if (i === 3) await shot('stories-council-garrick'); await tap(0); await wait(240); }
    console.log('  council 1:', cn, 'lines ·', cb, 'in bubbles · figures left:', await p.evaluate(() => Castle.api.staff().filter(m => m.story).length)); if (cb < 5) bad.push('council: only ' + cb + ' lines in bubbles'); if (await p.evaluate(() => window.__done) !== true) bad.push('council: did not end');
    // the ledger page
    const led = await p.evaluate(() => { Game.S.day = 9; Stories.page(); const c = document.querySelector('#card.on'); return c ? c.textContent.slice(0, 200) : null; }); await wait(300); await shot('stories-ledger'); if (!led) bad.push('the ledger page did not open'); await clearAll();
  }
  // with the phase layer on: are the offers handed over?
  const p2 = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p2.on('pageerror', e => { ne++; console.log('[error, phase on]', e.message); });
  await p2.goto(ROOT + 'hd/king.html'); await p2.waitForTimeout(4000);
  console.log('with the phase layer:', await p2.evaluate(() => typeof Phase === 'undefined' ? 'no Phase on this page' : 'Phase is loaded · Rides ' + (typeof Rides === 'undefined' ? 'absent (briefs here, if any, are registered)' : 'present (no ride briefs registered here)') + ' · offers for day 5 freeA: ' + Stories.offers('freeA', 5).map(o => o.id + '@' + o.where).join(', ')));
  console.log(bad.length ? 'PROBLEMS (' + bad.length + '):\n  ' + bad.join('\n  ') : 'stories: all checks passed', '· page errors', ne);
  await b.close(); process.exit(bad.length || ne ? 1 : 0);
})();
