// The realm simulation, checked two ways.
//   node tools/realm-check.js              headless: many simulated months under four policies (neglect, generous,
//                                          miserly, steward); prints level curves, treasury, approval, crises, Host.
//   node tools/realm-check.js shots <dir>  opens hd/king.html at phone size and screenshots the ledger on days 3, 9, 16, 23.
// The headless part loads only game.js and game_realm.js.  Court is imitated: a few random rulings a day (small estate
// and treasury fx, as the written cases give), the story's nightly fading of goodwill above 55, and four battles
// whose outcome leans on Game.combat().
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.resolve(__dirname, '..');
const LV = ['bread', 'health', 'trade', 'order', 'spirit', 'wall'];

function world(seed) {
  const store = {}, ctx = { console, Math: Object.create(Math) }; let r = seed * 7919 + 13; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; ctx.Math.random = rnd;
  ctx.window = ctx; ctx.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(ROOT + '/hd/js/game.js', 'utf8') + '\n' + fs.readFileSync(ROOT + '/hd/js/game_realm.js', 'utf8') + '\nthis.Game = Game; this.Realm = Realm;', ctx);
  return { Game: ctx.Game, Realm: ctx.Realm, rnd };
}

const POLICY = {
  neglect: () => { },
  generous(G, R, d) { if (d >= 5) { R.setOrder('dole', 2); R.setOrder('tax', 0); R.setOrder('tolls', 0); } if (d >= 4) for (const id of ['conduit', 'row', 'school', 'infirmary', 'charter']) if (!R.canBuild(id)) { R.build(id); break; }
    if (d >= 8) for (const id of ['brask_kitchen', 'anselm_sick', 'queen_fen', 'pip_market']) if (!R.canPost(id)) R.post(id); const c = R.pending(); if (c) R.decide(0) || R.decide(1) || R.decide(c.def); },
  miserly(G, R, d) { if (d >= 5) { R.setOrder('tax', 2); R.setOrder('tolls', 2); R.setOrder('watch', 0); } if (d >= 8 && !R.canPost('gault_tolls')) R.post('gault_tolls'); const c = R.pending(); if (c) R.decide(c.opts.length - 1); },
  steward(G, R, d) { const lv = R.levels();
    if (d >= 4) for (const id of ['loft', 'conduit', 'watch', 'row', 'hall', 'gate', 'wheel', 'forge', 'infirmary', 'bridge', 'charter', 'school', 'beacon']) if (!R.canBuild(id) && G.S.treasury > R.WORKS[id].c + 150) { R.build(id); break; }
    if (d >= 5) { R.setOrder('dole', lv.bread < 45 ? 1 : 0); const eve = d % 7 >= 4 || d % 7 === 0; R.setOrder('levy', eve && d <= 28 ? 1 : 0); R.setOrder('tolls', lv.trade < 45 ? 0 : 1); R.setOrder('watch', lv.order < 40 ? 2 : 1); }
    if (d >= 8) { const want = [lv.health < 50 && 'reed_wells', lv.health < 45 && 'anselm_sick', G.S.realm.ord.levy && 'wat_levy', lv.order < 50 && 'bryn_watch', lv.wall < 55 && 'garrick_arms', lv.bread < 50 && 'joss_plots', lv.spirit < 50 && 'pip_market', 'oswin_count', 'crowe_hoard', 'queen_fen'].filter(Boolean); for (const id of want) if (!R.canPost(id)) R.post(id); }
    const c = R.pending(); if (c) R.decide(0) || R.decide(1) || R.decide(c.def); },
};

function month(policy, seed, log) {
  const { Game: G, Realm: R, rnd } = world(seed), S = G.S, crises = [], rows = [], battles = []; let minmax = {}; for (const k of LV) minmax[k] = [100, 0];
  for (let d = 1; d <= 31; d++) {
    const c0 = R.pending(); if (c0) crises.push(c0.id);
    POLICY[policy](G, R, d);
    // court, imitated: three rulings, each pleasing one estate and costing another, and some money
    for (let i = 0; i < 3; i++) { const e = ['commons', 'nobles', 'church', 'host'], a = e[Math.floor(rnd() * 4)], b = e[Math.floor(rnd() * 4)]; G.apply({ [a]: 1 + rnd() * 3, [b]: -rnd() * 3, treasury: -Math.round(rnd() * 28) }); }
    for (const q of R.cases(d)) { crises.push(q.id); const o = q.options[Math.floor(rnd() * q.options.length)]; G.choose(o); G.take(q.id); }
    if (d % 7 === 0 && d <= 28) { const cb = G.combat(), x = cb.army * cb.morale + (rnd() - 0.5) * 0.16, res = x > 1.06 ? 'won' : x > 0.97 ? 'held' : 'lost'; battles.push(res[0].toUpperCase()); G.battleDone(d / 7, res); }
    S.today.court = S.today.box = true; S.today.meals = 2; S.needs.clean = 80; S.min = 21 * 60;
    G.endDay();
    for (const k in S.est) if (S.est[k] > 55) S.est[k] -= (S.est[k] - 55) / (k === 'commons' || k === 'host' ? 8 : 12);      // game_story.js dawn()
    const lv = R.levels(); for (const k of LV) { minmax[k][0] = Math.min(minmax[k][0], lv[k]); minmax[k][1] = Math.max(minmax[k][1], lv[k]); }
    rows.push({ d, lv: LV.map(k => Math.round(lv[k])), tr: Math.round(S.treasury), gr: S.granary, ap: G.approval, host: G.host() });
    if (log && [2, 5, 9, 16, 23].indexOf(d) >= 0) { console.log('    morning of day ' + S.day + ':'); for (const l of R.report()) console.log('      | ' + l); }
  }
  return { rows, crises, battles: battles.join(''), minmax, flags: Object.keys(S.flags).filter(f => /^realm_|^work_/.test(f)), look: R.look(), S };
}

async function shots(dir) {
  const { chromium } = require('playwright'), b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); let ne = 0;
  p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto('file://' + ROOT + '/hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(5000); await p.click('#tgo'); await p.waitForTimeout(300);
  const quiet = () => p.evaluate(() => { for (let i = 0; i < 20; i++) { if (window.GameUI && GameUI.inScene && GameUI.inScene() && GameUI.closeScene) GameUI.closeScene(); const b = document.querySelector('#card.on .cop:not(.off)'); if (!b) break; b.click(); } });
  await quiet();
  const snap = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: dir + '/realm-' + n + '.png' }); console.log('shot', n, await p.evaluate(() => { const t = document.querySelector('#card.on .ctitle'); return t ? t.textContent : '(no card)'; })); };
  const plan = { 3: [], 4: [['build', 'conduit']], 6: [['setOrder', 'dole', 1]], 8: [['build', 'row'], ['post', 'reed_wells']], 9: [['build', 'watch']], 12: [['build', 'hall'], ['setOrder', 'levy', 1]], 15: [['build', 'gate'], ['post', 'pip_market']], 19: [['build', 'bridge']], 22: [['build', 'school']] };
  for (let d = 1; d <= 23; d++) {
    await p.evaluate(a => { for (const c of a) Realm[c[0]](c[1], c[2]); const x = Realm.pending(); if (x) Realm.decide(0) || Realm.decide(x.def); }, plan[d] || []);
    if ([3, 9, 16, 23].indexOf(d) >= 0) { await p.evaluate(() => { Game.S.min = d16(); function d16() { return Game.S.day === 16 ? 20.5 * 60 : 10 * 60; } Realm.open(); }); await snap('day' + d);
      if (d === 9) { await p.evaluate(() => Realm.district('market')); await snap('district'); await p.evaluate(() => Realm.works()); await snap('works'); await p.evaluate(() => Realm.orders()); await snap('orders'); await p.evaluate(() => Realm.people()); await snap('people'); }
      if (d === 16) { await p.evaluate(() => { Realm.R().pend = { id: 'wool', day: Game.S.day }; Realm.matter(); }); await snap('matter'); await p.evaluate(() => { Realm.R().pend = null; }); }
      await p.evaluate(() => GameUI.close()); }
    await p.evaluate(() => { const S = Game.S; if (S.day % 7 === 0 && S.day <= 28) Game.battleDone(S.day / 7, S.day === 14 ? 'held' : 'won'); S.today.court = S.today.box = true; S.today.meals = 2; S.needs.clean = 80; S.min = 21 * 60; Game.endDay(); });
    await quiet();
  }
  console.log('page errors:', ne); await b.close(); process.exit(ne ? 1 : 0);
}

if (process.argv[2] === 'shots') { shots(process.argv[3] || '.'); return; }
const SEEDS = +process.argv[2] || 12, pad = (s, n) => String(s).padStart(n), problems = [], sum = {};
for (const pol of Object.keys(POLICY)) {
  console.log('\n=== ' + pol + ' ===');
  const one = month(pol, 1, true);
  console.log('  seed 1, day by day:   day | ' + LV.map(k => pad(k, 6)).join(' ') + ' | treas gran appr | host  str  mor');
  for (const r of one.rows) if (r.d % 2 === 1 || r.d === 28) console.log('                        ' + pad(r.d, 3) + ' | ' + r.lv.map(v => pad(v, 6)).join(' ') + ' | ' + pad(r.tr, 5) + pad(r.gr, 5) + pad(r.ap, 5) + ' | ' + pad(r.host.men, 4) + ' ' + r.host.strength.toFixed(2) + ' ' + r.host.morale.toFixed(2));
  console.log('  seed 1 matters: ' + one.crises.join(' ') + ' | battles ' + one.battles + ' | flags ' + one.flags.join(' '));
  const L = one.look; console.log('  seed 1 look, day 32: stalls ' + L.stalls + ' goods ' + L.goods + ' crowd ' + L.crowd + ' sick ' + L.sick + ' beggars ' + L.beggars + ' guards ' + L.guards + ' lamps ' + L.lamps + ' banners ' + L.banners + ' refugees ' + L.refugees + ' repair ' + L.repair + ' mood ' + L.mood + ' works done: ' + Object.keys(L.works).filter(k => L.works[k].state === 'done').join(','));
  const acc = { mean: 0, ap: 0, tr: 0, won: 0, lost: 0, d21: 0, pin: 0, mor: 0, str: 0 }, seen = {};
  for (let s = 1; s <= SEEDS; s++) { const m = month(pol, s), end = m.rows[m.rows.length - 1], d21 = m.rows[20];
    acc.mean += end.lv.slice(0, 5).reduce((a, b) => a + b, 0) / 5; acc.d21 += d21.lv.slice(0, 5).reduce((a, b) => a + b, 0) / 5; acc.ap += end.ap; acc.tr += end.tr; acc.won += (m.battles.match(/W/g) || []).length; acc.lost += (m.battles.match(/L/g) || []).length; acc.mor += m.rows[26].host.morale; acc.str += m.rows[26].host.strength;
    for (const c of m.crises) seen[c] = (seen[c] || 0) + 1;
    for (const k of LV) { const lo = m.rows.every(r => r.lv[LV.indexOf(k)] <= 1), hi = m.rows.every(r => r.lv[LV.indexOf(k)] >= 99), stuck = m.rows.filter(r => r.lv[LV.indexOf(k)] <= 0 || r.lv[LV.indexOf(k)] >= 100).length; if (lo || hi || stuck > 6) { acc.pin++; problems.push(pol + ' seed ' + s + ': ' + k + ' pinned ' + stuck + ' days'); } }
    for (const r of m.rows) for (const v of r.lv) if (!(v >= 0 && v <= 100)) problems.push(pol + ' seed ' + s + ': a level out of range on day ' + r.d);
    if (!(end.tr >= 0)) problems.push(pol + ' seed ' + s + ': treasury ' + end.tr); }
  for (const k in acc) acc[k] /= SEEDS; sum[pol] = acc;
  console.log('  ' + SEEDS + ' seeds: town mean day 21 ' + acc.d21.toFixed(1) + ', day 31 ' + acc.mean.toFixed(1) + ' | approval ' + acc.ap.toFixed(1) + ' | treasury ' + Math.round(acc.tr) + ' | battles won ' + acc.won.toFixed(1) + ' lost ' + acc.lost.toFixed(1) + ' of 4 | Host on day 27: strength ' + acc.str.toFixed(2) + ' morale ' + acc.mor.toFixed(2));
  console.log('  matters seen (times in ' + SEEDS + ' months): ' + Object.keys(seen).sort().map(k => k + ' ' + seen[k]).join(', '));
}
const a = sum;
if (!(a.neglect.mean < a.steward.mean - 12)) problems.push('neglect does not hurt enough: ' + a.neglect.mean.toFixed(1) + ' against steward ' + a.steward.mean.toFixed(1));
if (!(a.neglect.ap < a.steward.ap - 4)) problems.push('approval does not follow the town: neglect ' + a.neglect.ap.toFixed(1) + ', steward ' + a.steward.ap.toFixed(1));
if (!(a.miserly.tr > a.generous.tr)) problems.push('the miser is not richer than the generous king');
if (!(a.generous.mean > a.miserly.mean)) problems.push('generosity does not show in the town');
if (!(a.steward.str > a.neglect.str && a.steward.mor > a.neglect.mor)) problems.push('the Host does not follow the realm');
console.log('\nproblems: ' + (problems.length ? '\n  ' + problems.slice(0, 30).join('\n  ') : 'none')); process.exit(problems.length ? 1 : 0);
