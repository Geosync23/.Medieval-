// Holding court as a staged scene (hd/js/game_court.js), played by real taps on a phone-sized screen.
// Usage: node tools/court-check.js [outdir] [days, default "1,5"] [views, default "hall,close,inset"]
// For each day and each view: a fresh reign is brought to that morning (earlier days are ruled without the hall),
// the king comes into the throne room at 07:40, sits, waits for eight, and hears the whole roll, always taking the
// first open ruling.  Checked: no page errors; the hall fills before eight; every matter with petitioners has them at
// the bar when the king rules, and gone afterwards; the view asked for is the one shown; and the save after the
// sitting is the same as when the same rulings are given through the old parchment cards (Court.plain) from the
// same starting save (the clock to the minute, and without the places-visited marks: day 1 rises without a card, so the
// castle is already running again when the two are compared).  Short quoted speech is now a bubble over the speaker (the panel is still filled, hidden, so the
// tool reads who is speaking from it), and advice that fits a bubble is spoken over the ruling choices, not tapped through.
// Screenshots are written to outdir as court-<day>-<view>-*.png.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', days = (process.argv[3] || '1,5').split(',').map(Number), views = (process.argv[4] || 'hall,close,inset').split(',');
  const b = await chromium.launch(), problems = []; let ne = 0;
  for (const day of days) for (const view of views) {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(), tag = 'court-' + day + '-' + view, bad = m => { problems.push('day ' + day + ' ' + view + ': ' + m); };
    p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
    const wait = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: out + '/' + tag + '-' + n + '.png' });
    const cards = async () => { for (let i = 0; i < 16; i++) { const had = await p.evaluate(() => { if (GameUI.inScene()) { const s = document.getElementById('scene'), q = s.querySelector('.sop'); if (q) q.click(); else s.click(); return true; } const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; if (bs.length) { bs[0].click(); return true; } return false; }); if (!had) break; await wait(80); } };
    const tapEl = async sel => { const r = await p.evaluate(sel => { const e = typeof sel === 'string' ? document.querySelector(sel) : null; if (!e) return null; const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + Math.min(q.height / 2, 40)]; }, sel); if (!r) return false; await p.touchscreen.tap(r[0], r[1]); return true; };
    await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(4000); await p.click('#tgo'); await wait(300); await cards();
    // the days before: every matter ruled (first option) without the hall
    for (let d = 1; d < day; d++) { await p.evaluate(() => { const S = Game.S; for (const it of GameUI.buildDocket()) { if (typeof it === 'string') { Game.choose(GameData.C[it].options[0]); Game.take(it); } else S.seen['sc:' + it.scene] = S.day; } S.today.court = S.today.box = true; S.today.meals = 2; S.needs.hunger = S.needs.rest = S.needs.clean = 90; S.min = 21 * 60; Game.endDay(); }); await wait(60); await cards(); }
    await p.evaluate(v => { const n = Game.S.needs; n.hunger = n.rest = n.clean = 90; Game.S.min = 7.66 * 60; Game.S.seen.courtView = v; Game.save(); }, view);
    const snap = await p.evaluate(() => localStorage.getItem('soldierking.v1'));
    await p.evaluate(() => __cs.enter('W1', 'd2')); await wait(3200); await cards();
    const st0 = await p.evaluate(() => Court.state()); await wait(4500); const st1 = await p.evaluate(() => Court.state());
    if (!(st1.people > st0.people)) bad('nobody came in between ' + st0.people + ' and ' + st1.people); if (view === 'hall') await shot('0-filling');
    const roll = await p.evaluate(() => GameUI.buildDocket().map(it => typeof it === 'string' ? it : 'scene:' + it.scene));
    console.log('day ' + day + ' · ' + view + ' · roll: ' + roll.join(', ') + ' · in the hall at ' + await p.evaluate(() => Game.clock()) + ': ' + st1.people + ' (' + st1.waitingOut + ' still to come)');
    // to the throne, by its tag
    await p.evaluate(() => { const K = Castle.api.K(); Castle.api.walkTo(9.5, 21.6, 3.2); let n = 0; while (K.path && n++ < 3000) __cs.update(1 / 30); }); await wait(2200);
    const lab = await p.evaluate(() => { const d = [...document.querySelectorAll('.slabel')].find(e => e.textContent === 'Hold court' && e.style.display !== 'none'); if (!d) return null; const r = d.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    if (!lab) { bad('no Hold court tag'); await p.context().close(); continue; }
    if (await p.evaluate(l => { const e = document.elementFromPoint(l[0], l[1]); return !!e && e.textContent === 'Hold court'; }, lab)) await p.touchscreen.tap(lab[0], lab[1]); else { console.log('  (the Hold court tag is under another tag; clicked instead of tapped)'); await p.evaluate(() => [...document.querySelectorAll('.slabel')].find(e => e.textContent === 'Hold court').click()); }
    await wait(1800);
    let st = await p.evaluate(() => Court.state());
    if (st.waiting) { if (view === 'hall') await shot('1-finch'); await tapEl('#cpanel .sop'); await p.waitForFunction(() => Court.state().active, null, { timeout: 60000 }).catch(() => bad('the court did not open at eight')); if ((await p.evaluate(() => Game.hour())) > 8.2) bad('the wait ran past eight'); }
    else if (!st.active) bad('neither waiting nor sitting after the tap: ' + JSON.stringify(st));
    await wait(700); st = await p.evaluate(() => Court.state()); if (st.view !== view) bad('view is ' + st.view);
    // the sitting, by taps
    const picks = {}, seen = {}; let n = 0, matter = -1, kindWas = '';
    while (n++ < 400) {
      const s = await p.evaluate(() => { const q = sel => { const e = document.querySelector(sel); return e ? e.textContent : ''; }; return { st: Court.state(), card: q('#card.on .ctitle'), scene: GameUI.inScene(), who: q('#cpanel.on .swho'), log: Court.log.length }; });
      if (process.env.COURT_DEBUG) console.log(n, JSON.stringify(s));
      if (s.card) break; if (day === 1 && !s.st.active && s.log && await p.evaluate(() => !!Game.S.today.court)) break;      // day 1 rises without a card: the Chamberlain speaks and leads on
      if (s.scene) { if (!await tapEl('#scene .sop')) await p.touchscreen.tap(200, 420); await wait(260); continue; }      // a scene on the roll: its choices by their buttons, its lines (bubble or panel) by a tap on the hall
      if (!s.st.active) { await wait(200); if (n > 380) bad('the sitting stopped without rising'); continue; }
      const kind = /^Rowan Tuck Matter/.test(s.who) ? 'announce' : /advises$/.test(s.who) ? 'advice' : /^The king rules/.test(s.who) ? 'rule' : /^The king has spoken/.test(s.who) ? 'out' : matter >= 0 ? 'text' : 'pre';
      if (kind === 'announce' && kindWas !== 'announce') matter++;
      const key = matter + kind; if (!seen[key] && (matter === 0 || matter === 1 && kind !== 'text')) { seen[key] = 1; await wait(kind === 'announce' ? 500 : 1500); await shot((matter + 2) + '-' + kind); }
      if (view === 'close' && (kind === 'advice' || kind === 'rule') && !seen.wide) { seen.wide = 1; const bs = await p.evaluate(() => [...document.querySelectorAll('#cbar button')].map(e => e.textContent)); if (bs.indexOf('Zoom out') < 0) bad('no Zoom out button in the close view: ' + bs); else { await p.evaluate(() => { const r = [...document.querySelectorAll('#cbar button')].find(e => e.textContent === 'Zoom out').getBoundingClientRect(); window.__zr = [r.left + r.width / 2, r.top + r.height / 2]; }); const zr = await p.evaluate(() => window.__zr), z0 = await p.evaluate(() => Castle.api.zoom()); await p.touchscreen.tap(zr[0], zr[1]); await wait(1400); const z1 = await p.evaluate(() => Castle.api.zoom()); await shot('9-zoomed-out'); await p.touchscreen.tap(zr[0], zr[1]); await wait(1400); const z2 = await p.evaluate(() => Castle.api.zoom()); if (!(z1 < z0 * 0.8 && z2 > z1 * 1.2)) bad('zoom out and in again did not move the camera: ' + [z0, z1, z2].map(z => z.toFixed(2))); } }
      if (kind === 'rule') { const id = await p.evaluate(() => { const L = Court.log[Court.log.length - 1]; return L.id; }); picks[id] = await p.evaluate(id => { const c = GameData.C[id], S = Game.S, hungry = S.needs.hunger < 25; return c.options.findIndex(o => !(hungry && o.tone === 'kind' && c.options.length > 2)); }, id); await wait(150); await tapEl('#cpanel .sop:not(.off):not(.quiet)'); }
      else if (s.st.ops) { await wait(120); await tapEl('#cpanel .sop:not(.off)'); }
      else { await wait(120); await p.touchscreen.tap(200, 300 + (n % 3) * 40); }      // a tap on the hall itself goes on, as a tap on the panel does
      kindWas = kind; await wait(170);
    }
    const log = await p.evaluate(() => Court.log), after = await p.evaluate(() => { const S = Game.S; return JSON.stringify({ est: S.est, tr: S.treasury, gr: S.granary, rn: S.renown, nb: S.nb, flags: Object.keys(S.flags).sort(), tones: S.tones, queue: S.queue, open: S.open, court: S.today.court, min: Math.round(S.min), lv: S.realm.lv, xp: S.xp, level: S.level, seen: Object.keys(S.seen).filter(k => k !== 'courtView' && !/^(g[A-Z]|tip|ev:|v:)/.test(k)).sort() }); });
    const risen = await p.evaluate(() => (document.querySelector('#card.on .ctitle') || {}).textContent || null); if (day === 1 ? risen || !(await p.evaluate(() => Game.S.today.court && Game.S.today.box)) : risen !== 'The court has risen') bad(day === 1 ? 'day 1 should rise without a card or a red box (card: ' + risen + ')' : 'the court did not rise');
    const want = roll.filter(id => id.indexOf('scene:') < 0); if (log.map(l => l.id).join() !== want.join()) bad('heard ' + log.map(l => l.id) + ' but the roll was ' + want);
    for (const L of log) { if (!L.none && L.reached !== true) bad(L.id + ': the parties were not at the bar for the ruling'); if (!L.option) bad(L.id + ': no ruling'); }
    await shot('8-risen'); await p.evaluate(() => { const bs = [...document.querySelectorAll('#card.on .cop')]; if (bs.length) bs[bs.length - 1].click(); }); await wait(300);
    await p.evaluate(() => { let n = 0; while (Court.hall() && n++ < 3000) __cs.update(1 / 30); }); await wait(200);
    const left = await p.evaluate(() => ({ log: Court.log.filter(l => !l.none && !l.left).map(l => l.id), hall: !!Court.hall(), strays: Castle.api.staff().filter(m => m.court || m.temp).length, look: Castle.look }));
    if (left.log.length) bad('did not leave: ' + left.log); if (left.hall || left.strays) bad('the hall did not empty (' + left.strays + ' left)');
    console.log('  heard ' + log.length + ': ' + log.map(l => l.id + (l.none ? ' (nobody at the bar)' : ' [' + l.parties.length + (l.parties.length > 1 ? ' parties' : ' party') + ']')).join(', '));
    // the same rulings through the cards, from the same save
    await p.evaluate(snap => { localStorage.setItem('soldierking.v1', snap); Game.load(); Court.plain = true; Game.S.min = 8 * 60; }, snap); await wait(200);
    await p.evaluate(() => GameUI.SPOTS.find(q => q.id === 'throne').go()); await wait(150);
    for (let k = 0; k < 80; k++) { const c = await p.evaluate(() => { if (GameUI.inScene()) return { scene: 1 }; const e = document.querySelector('#card.on'); if (!e) return null; return { kick: (e.querySelector('.ckick') || {}).textContent || '', title: (e.querySelector('.ctitle') || {}).textContent }; });
      if (!c) break; if (c.scene) { await p.evaluate(() => { const s = document.getElementById('scene'), q = s.querySelector('.sop'); if (q) q.click(); else s.click(); }); await wait(50); continue; }
      if (c.title === 'The court has risen') break;
      await p.evaluate(a => { const [isCase, picks] = a, bs = [...document.querySelectorAll('#card.on .cop')]; let i = 0; if (isCase) { const t = document.querySelector('#card.on .ctitle').textContent; for (const id in GameData.C) if (GameData.C[id].who === t && picks[id] !== undefined) i = picks[id]; } bs[i].click(); }, [/^Matter/.test(c.kick), picks]); await wait(60); }
    const plain = await p.evaluate(() => { const S = Game.S; return JSON.stringify({ est: S.est, tr: S.treasury, gr: S.granary, rn: S.renown, nb: S.nb, flags: Object.keys(S.flags).sort(), tones: S.tones, queue: S.queue, open: S.open, court: S.today.court, min: Math.round(S.min), lv: S.realm.lv, xp: S.xp, level: S.level, seen: Object.keys(S.seen).filter(k => k !== 'courtView' && !/^(g[A-Z]|tip|ev:|v:)/.test(k)).sort() }); });
    if (plain !== after) { const a = JSON.parse(after), c = JSON.parse(plain), diff = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(c[k])); bad('the save differs from the cards in: ' + diff.map(k => k + ' ' + JSON.stringify(a[k]).slice(0, 160) + ' / ' + JSON.stringify(c[k]).slice(0, 160)).join('; ')); }
    else console.log('  the save matches the same rulings given through the cards (approval ' + JSON.parse(after).est.commons.toFixed(1) + ' commons, treasury ' + JSON.parse(after).tr + ')');
    await p.context().close();
  }
  console.log('problems: ' + (problems.length ? '\n  ' + problems.join('\n  ') : 'none')); console.log('page errors: ' + ne);
  await b.close(); process.exit(ne || problems.length ? 1 : 0);
})();
