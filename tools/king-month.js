// Plays all thirty-one days of hd/king.html, several times over, with a seeded random king, and prints the
// day-by-day spine.  The story is fixed: every seed must reach the same plot facts by a different manner.
// Usage: node tools/king-month.js [seeds, default 5] [outdir for screenshots, optional]
// Each day: needs topped up, court held through the real cards (a random open option every time), the red box
// signed, the map table used through its real cards, missions and battles reported through Game.missionDone and
// Game.battleDone (one seed in three leaves the battles unplayed, to exercise the "say how it went" cards),
// then Game.endDay().  Reports page errors, cases with a missing id or a `later` pointing nowhere, days with
// an empty roll, cases never reached, and the final meters and ending of every run.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const seeds = +process.argv[2] || 3, out = process.argv[3], b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); let ne = 0;
  await p.addInitScript(() => { window.COURT_PLAIN = 1; window.PHASE_OFF = 1; });      // PHASE_OFF: the old free-roaming day with its running clock (kept on standby); the railroad of phases is played by tools/phase-check.js
       // court through the parchment cards here; the staged sitting (game_court.js) is played by tools/court-check.js
  p.on('pageerror', e => { if (ne++ < 12) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const wait = ms => p.waitForTimeout(ms), shots = {};
  const shot = async n => { if (out && !shots[n]) { shots[n] = 1; await wait(80); await p.screenshot({ path: out + '/month-' + n + '.png' }); } };
  const card = () => p.evaluate(() => { const c = document.querySelector('#card.on'); if (!c) return null; const q = s => { const e = c.querySelector(s); return e ? e.textContent : ''; };
    return { kicker: q('.ckick'), title: q('.ctitle'), len: c.querySelector('.cbox').textContent.length, ops: [...c.querySelectorAll('.cop')].map(e => ({ t: e.textContent, off: e.classList.contains('off') })) }; });
  // a dialogue scene on the roll (GameUI.scene) is not a card: play it through, choosing by r, and say which it was
  const playScene = r => p.evaluate(r => { if (!GameUI.inScene || !GameUI.inScene()) return null; const id = GameUI.sceneNow(); let n = 0; while (GameUI.inScene() && n++ < 400) { const s = document.getElementById('scene'), bs = [...s.querySelectorAll('.sop')]; if (bs.length) bs[Math.floor(r * bs.length) % bs.length].click(); else s.click(); } return id; }, r);
  const press = i => p.evaluate(i => { const bs = [...document.querySelectorAll('#card.on .cop')]; bs[i].click(); }, i);
  const seenAll = new Set(), problems = new Set(), rows = []; let plot0 = null, spine0 = null;

  // static check of the written content, in the page
  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(5000);
  const stat = await p.evaluate(() => { const D = GameData, bad = [];
    for (const id in D.C) { const c = D.C[id]; if (c.id !== id) bad.push('case ' + id + ' has id ' + c.id); for (const o of c.options) for (const l of o.later || []) if (!D.C[l.id]) bad.push(id + ': later -> ' + l.id + ' (nowhere)'); }
    for (const d in D.DAYS) for (const id of D.DAYS[d]) if (!D.C[id]) bad.push('day ' + d + ' lists missing case ' + id);
    for (const id of D.FILL) if (!D.C[id]) bad.push('FILL lists missing case ' + id);
    for (let d = 1; d <= 31; d++) if (!(D.DAYS[d] || []).length) bad.push('day ' + d + ' has no cases set down');
    return { bad, cases: Object.keys(D.C).length, writs: (window.GameStory || GameStory).ALLW.length, gossip: D.GOSSIP.length, written: D.WRITTEN }; });
  console.log('content: ' + stat.cases + ' cases, ' + stat.writs + ' writs, ' + stat.gossip + ' gossip lines, written to day ' + stat.written); stat.bad.forEach(x => problems.add(x));

  const sers = await p.evaluate(() => GameStory.SERIALS), stagedPlayed = new Set();
  const sc = await p.evaluate(() => ({ scenes: Object.keys(GameData.SCENES).length, staged: (GameData.SCENE_AT || []).length, beats: Object.keys(GameData.SCENES).map(id => Object.keys(GameData.SCENES[id].nodes).length) }));
  console.log('serials: ' + sers.length + ' (' + sers.join(' ') + '); scenes: ' + sc.scenes + ', staged about the castle: ' + sc.staged + ', nodes ' + Math.min(...sc.beats) + ' to ' + Math.max(...sc.beats));
  for (let seed = 1; seed <= seeds; seed++) {
    await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(5000); await p.click('#tgo'); await wait(200);
    for (let i = 0; i < 12 && await card(); i++) await p.evaluate(() => { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; bs[0].click(); });
    await p.evaluate(() => __cs.enter('W1', null)); await p.waitForFunction(() => [...document.querySelectorAll('.slabel')].some(e => e.textContent === 'Hold court'), null, { timeout: 60000 }); await wait(500);
    for (let i = 0; i < 12 && await card(); i++) { await p.evaluate(() => { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; bs[0].click(); }); await wait(150); }      // the waking (Alys, the wardrobe) may still be in hand
    let r = seed * 7919 + 13; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    const mode = seed % 3, fav = ['kind', 'stern', 'shrewd', 'fair', 'soldierly'][seed % 5], empty = [], rolls = []; let boxEmpty = 0, mapActs = 0;
    const spine = [], plot = {}; let serHeard = 0, serNewDays = 0; const serDone = new Set(), stagedDays = new Set();
    for (let day = 1; day <= 31; day++) {
      await p.evaluate(() => { const n = Game.S.needs; n.hunger = n.rest = n.clean = 90; Game.S.min = 6.5 * 60; });
      const due = await p.evaluate(() => Game.S.day % 7 === 0 && Game.S.day <= 28);
      // court, through the cards
      await p.waitForFunction(() => [...document.querySelectorAll('.slabel')].some(e => e.textContent === 'Hold court'), null, { timeout: 20000 }).catch(() => {});
      await p.evaluate(() => { const d = [...document.querySelectorAll('.slabel')].find(e => e.textContent === 'Hold court'); if (!d) throw new Error('no Hold court tag on day ' + Game.S.day + ' in ' + __cs.cur().id + ': ' + [...document.querySelectorAll('.slabel')].map(e => e.textContent).join(' | ')); d.click(); const c = __cs, K = c.K(); let n = 0; while (K.path && n++ < 4000) c.update(1 / 30); c.update(1 / 30); });
      await wait(120); let c = await card(), n = 0, cases = 0;
      if (!c || c.title !== 'The court is in session') { problems.add('seed ' + seed + ' day ' + day + ': court did not open (' + (c && c.title) + ')'); }
      while (c && n++ < 60) {
        if (c.title === 'The court has risen') { await press(0); break; }
        if (/^Matter/.test(c.kicker)) { cases++; const id = await p.evaluate(t => { for (const id in GameData.C) if (GameData.C[id].who === t) return id; return null; }, c.title); if (id) seenAll.add(id); else problems.add('a card with no case: ' + c.title);
          spine[day] = (spine[day] || []).concat(id); if (c.len > 1500) await shot('long-' + id); if (id === 'reckoning') await shot('reckoning-' + seed);
          const open = c.ops.map((o, i) => i).filter(i => !c.ops[i].off); if (!open.length) { problems.add(id + ': no open option'); break; }
          const tones = await p.evaluate(id => id ? GameData.C[id].options.map(o => o.tone) : [], id || ''); const f = open.filter(i => tones[i] === fav);
          await press(f.length && rnd() < 0.5 ? f[0] : pick(open)); }
        else await press(0);
        for (let sid; (sid = await playScene(rnd()));) { cases++; seenAll.add('scene:' + sid); spine[day] = (spine[day] || []).concat('scene:' + sid); if (seed === 1) await shot('scene-' + sid); }
        c = await card();
      }
      rolls.push(cases); if (!cases) empty.push(day);
      if (cases < 3 && !due) problems.add('seed ' + seed + ' day ' + day + ': only ' + cases + ' matters on the roll');
      { const ser = (spine[day] || []).filter(id => id && sers.some(k => id.replace(/\d$/, '') === k)); serHeard += ser.length; if (ser.some(id => /1$/.test(id))) serNewDays++; for (const id of ser) if (/3$/.test(id)) serDone.add(id); }
      // the scenes staged about the castle today: played through the real scene player
      { const ids = await p.evaluate(() => (GameData.SCENE_AT || []).filter(q => q.day === Game.S.day && GameData.SCENES[q.id] && !(Game.S.seen['scene:' + q.id]) && !(GameUI.sceneSeen && GameUI.sceneSeen(q.id))).map(q => q.id));
        for (const id of ids) { await p.evaluate(id => GameUI.scene(id, () => {}), id); await wait(60); const got = await playScene(rnd()); if (got !== id) problems.add('staged scene ' + id + ' did not play (' + got + ')'); else { stagedPlayed.add(id); stagedDays.add(day); if (seed === 1) await shot('staged-' + id); }
          n = 0; while (await card() && n++ < 4) await press(0); } }
      if ((spine[day] || []).some(id => /^scene:/.test(id))) stagedDays.add(day);
      if (!await p.evaluate(() => Game.S.today.court)) problems.add('seed ' + seed + ' day ' + day + ': court not marked held');
      // the red box
      n = 0; c = await card(); let writs = 0; while (c && n++ < 12) { if (/writ/i.test(c.kicker) && c.ops.length === 2) { writs++; await press(rnd() < 0.6 ? 0 : 1); } else await press(0); c = await card(); }
      if (!writs) boxEmpty++;
      // missions opened at court
      await p.evaluate(x => { for (const id of Game.S.open.slice()) Game.missionDone(id, x < 0.7 ? 'success' : 'fail'); }, rnd());
      // the map table, through its cards
      await p.evaluate(() => GameUI.ext.mapTable()); c = await card(); if (!c || c.title !== 'The map table') problems.add('seed ' + seed + ' day ' + day + ': no map table');
      if (day === 1 && seed === 1) await shot('map-day1'); if (day === 12 && seed === 1) await shot('map-day12'); if (day === 23) await shot('map-day23-' + seed);
      if (rnd() < 0.85) { await press(Math.floor(rnd() * 4)); c = await card(); if (day === 12 && seed === 1) await shot('map-neighbour');
        const acts = c.ops.map((o, i) => i).filter(i => !c.ops[i].off && i < c.ops.length - 1);
        if (acts.length) { await press(pick(acts)); c = await card(); const ch = c.ops.map((o, i) => i).filter(i => !c.ops[i].off && i < c.ops.length - 1); if (ch.length) { await press(pick(ch)); mapActs++; if (day === 12 && seed === 1) await shot('map-result'); } }
      } else if (rnd() < 0.5) { await press(4); if (seed === 1) await shot('map-crowe'); }
      n = 0; while ((c = await card()) && n++ < 6) await press(c.ops.length - 1);
      if (await card()) problems.add('seed ' + seed + ' day ' + day + ': a card would not close');
      // battle
      if (due && mode) await p.evaluate(o => { if (Game.S.flags.battle_due) Game.battleDone(Game.S.day / 7, o); else throw new Error('battle_due not set on day ' + Game.S.day); }, mode === 2 ? 'won' : pick(['won', 'held']));
      await p.evaluate(() => { Game.S.today.meals = 2; Game.S.min = 21 * 60; Game.endDay(); });
    }
    const end = await p.evaluate(() => { const S = Game.S, f = S.flags, e = S.est; return { approval: Game.approval, est: Object.keys(e).map(k => k[0] + Math.round(e[k])).join(' '), tr: Math.round(S.treasury), gr: S.granary, nb: Object.keys(S.nb).map(k => k.slice(0, 3) + Math.round(S.nb[k])).join(' '), lvl: S.level,
      battles: [1, 2, 3, 4].map(n => f['battle' + n + '_won'] ? 'W' : f['battle' + n + '_held'] ? 'H' : f['battle' + n + '_lost'] ? 'L' : '-').join(''), allies: ['aurenne', 'saltmere', 'skarn'].filter(k => f['ally_' + k]).join('+') || 'none', bryn: f.bryn_fell ? 'fell' : 'lives', reck: S.seen.reckoning === 31, eul: GameStory.eulogy(S).length, plot: [...GameStory.CANON].concat(Object.keys(GameStory.FIXED)).filter(k => f[k]).sort().join(' '), manner: Game.manner(), queue: S.queue.length }; });
    if (!end.reck) problems.add('seed ' + seed + ': the reckoning was not heard on day 31');
    if (end.eul !== 4) problems.add('seed ' + seed + ': the eulogy has ' + end.eul + ' of 4 lines');
    if (seed === 1) { plot0 = end.plot; spine0 = spine.map(x => (x || []).join(' ')); console.log('THE SPINE (seed 1), day by day:'); for (let d = 1; d <= 31; d++) console.log('  ' + String(d).padStart(2) + '  ' + (spine[d] || []).join(', ')); }
    else { if (end.plot !== plot0) problems.add('seed ' + seed + ': the plot facts differ from seed 1'); for (let d = 1; d <= 31; d++) if (['scene', 'after', 'muster', 'eulogy'].some(k => (spine0[d] || '').indexOf(k) >= 0 !== ((spine[d] || []).join(' ').indexOf(k) >= 0))) problems.add('seed ' + seed + ' day ' + d + ': spine differs'); }
    console.log('  seed ' + seed + ': serial hearings ' + serHeard + ', serials finished ' + serDone.size + ' of ' + sers.length + ', days with a new serial ' + serNewDays + ', days with a long scene ' + stagedDays.size + ' of 31' + (stagedDays.size < 31 ? ' (none on ' + [...Array(31)].map((x, i) => i + 1).filter(d => !stagedDays.has(d)).join(', ') + ')' : ''));
    { const hang = await p.evaluate(() => GameStory.SERIALS.filter(k => Game.S.seen[k + '1'] && !Game.S.seen[k + '3'])); if (hang.length) problems.add('seed ' + seed + ': serials begun and not ended: ' + hang.join(' ')); }
    if (empty.length) problems.add('seed ' + seed + ': empty roll on day ' + empty.join(', '));
    console.log('seed ' + seed + ' (' + fav + ', battles ' + ['left unplayed', 'won or held', 'all won'][mode] + '): approval ' + end.approval + ' [' + end.est + '] treasury ' + end.tr + ' granary ' + end.gr + ' | ' + end.nb + ' | battles ' + end.battles + ' allies ' + end.allies + ' | Bryn ' + end.bryn + ' | ' + (end.manner || 'no manner') + ' | level ' + end.lvl + ' | rolls ' + rolls.join('') + ' | box empty ' + boxEmpty + ' days | map acts ' + mapActs + ' | left in queue ' + end.queue);
  }
  const never = await p.evaluate(seen => Object.keys(GameData.C).filter(id => seen.indexOf(id) < 0), [...seenAll]);
  console.log('cases reached in at least one run: ' + seenAll.size + ' of ' + stat.cases + (never.length ? '; never reached: ' + never.join(' ') : ''));
  console.log('staged scenes played through the scene player: ' + stagedPlayed.size);
  console.log('problems: ' + (problems.size ? '\n  ' + [...problems].join('\n  ') : 'none')); console.log('page errors: ' + ne);
  await b.close(); process.exit(ne || problems.size ? 1 : 0);
})();
