// Life in the castle: the wardrobe sheet, every interaction (reachable on the nav grid, fires without page errors),
// the morning with Alys, a great dinner and a family supper, and memory across a reload.
// Usage: node tools/life-check.js [outdir for screenshots, default previews]
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || require('path').resolve(__dirname, '../previews'), b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(); let ne = 0; const bad = [];
  p.on('pageerror', e => { ne++; if (ne < 12) console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', m => { if (m.type() === 'error' && ne++ < 12) console.log('[console]', m.text().slice(0, 300)); });
  const wait = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: out + '/' + n + '.png' });
  const title = () => p.evaluate(() => { const t = document.querySelector('#card.on .ctitle'); return t ? t.textContent : null; });
  const press = async i => { await p.evaluate(i => { const bs = [...document.querySelectorAll('#card.on .cop:not(.off)')]; if (bs.length) bs[Math.min(i, bs.length - 1)].click(); }, i); await wait(120); };
  const clear = async () => { for (let i = 0; i < 60 && await p.evaluate(() => GameUI.inScene && GameUI.inScene()); i++) { await p.evaluate(() => { const h = document.getElementById('scene'), b = h.querySelector('.sop'); (b || h).click(); }); await wait(40); } for (let i = 0; i < 8 && await title(); i++) await press(99); await p.evaluate(() => { if (GameUI.closePrompt) GameUI.closePrompt(); }); };
  const verb = async i => { try { await p.waitForSelector('.wprompt .wverb', { timeout: 6000 }); } catch (e) {} const t = await p.evaluate(i => { const bs = [...document.querySelectorAll('.wprompt .wverb')]; if (!bs.length) return null; const b = bs[Math.min(i, bs.length - 1)], t = (document.querySelector('.wprompt .wtext') || {}).textContent + ' -> ' + b.textContent; b.click(); return t; }, i); await wait(250); return t; };
  const enter = async a => { await p.evaluate(a => __cs.enter(a, null), a); await p.waitForFunction(a => !__cs.busy() && __cs.cur() && __cs.cur().id === a, a, { timeout: 90000 }); await wait(250); };
  const useSpot = async id => { await p.evaluate(id => { const sp = GameUI.SPOTS.find(q => q.id === id), K = __cs.K(), n = Castle.api.nearest(sp.x, sp.y, sp.z, 2.5); if (!n || !Castle.api.findPath(K.x, K.y, n[0], n[1])) throw new Error('spot ' + id + ' cannot be reached'); K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; GameUI.useSpot(sp); }, id); await wait(350); };
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) __cs.update(1 / 30); __cs.draw(); }, n);

  await p.goto(ROOT + 'hd/king.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(5000);
  await p.click('#tgo'); await wait(300); for (let i = 0; i < 5 && await title() && await title() !== 'Before six'; i++) await press(0);
  // ---- the first morning ----
  console.log('morning card:', await title()); await shot('life-morning-dark'); await press(0); await p.waitForFunction(() => !__cs.busy(), null, { timeout: 60000 }); await wait(2500);
  await shot('life-morning-alys');
  // day 1: Alys speaks in bubbles (a scene), the king picks his clothes, and there is no breakfast menu
  { const sc = await p.evaluate(() => ({ id: GameUI.sceneNow(), bub: GameUI.bubbleOn() })); console.log('  first morning: scene', sc.id, '· in bubbles', sc.bub); if (sc.id !== 'wake1' || !sc.bub) bad.push('Alys did not wake the king in bubbles on day 1');
    for (let i = 0; i < 40 && await p.evaluate(() => GameUI.inScene()); i++) { await p.evaluate(() => { const h = document.getElementById('scene'), b = h.querySelectorAll('.sop'); if (b.length) b[Math.min(1, b.length - 1)].click(); else h.click(); }); await wait(40); } }
  for (let i = 0; i < 5; i++) { const t = await verb(0); if (!t) { if (await title()) await press(0); else break; } else console.log('  alys:', t.slice(0, 150)); await wait(300); if (i === 1) await shot('life-morning-breakfast'); }
  console.log('after morning: outfit', await p.evaluate(() => Wardrobe.describe()), '· breakfast', await p.evaluate(() => JSON.stringify(Game.S.life.today)), '· usual', await p.evaluate(() => JSON.stringify(Game.S.life.usual)));
  await clear();
  // ---- wardrobe: the sheet, the room, the card ----
  const sh = await p.evaluate(() => Wardrobe.sheet()); await p.setViewportSize({ width: 1240, height: 1500 }); await (await p.$('#wsheet')).screenshot({ path: out + '/wardrobe-sheet.png' }); await p.evaluate(() => document.getElementById('wsheet').remove()); await p.setViewportSize({ width: 390, height: 844 });
  console.log('wardrobe:', sh.n, 'figures on the sheet ·', await p.evaluate(() => Wardrobe.ORDER.length), 'garments ·', await p.evaluate(() => Wardrobe.SHOP.length), 'in the shops · tags', await p.evaluate(() => Wardrobe.tags().join(',')));
  const WR = await p.evaluate(() => { const it = Life.LIST.find(q => q.id === 'glass'); return [it.a, it.x, it.y, it.z]; });
  await enter(WR[0]); await wait(600); await clear(); await p.evaluate(w => { const K = __cs.K(), n = Castle.api.nearest(w[1], w[2], w[3], 2); K.x = n[0]; K.y = n[1]; K.z = n[2]; }, WR); await step(40); await wait(400); await shot('wardrobe-room');
  await p.evaluate(() => Life.fire('stand1')); await step(10); await wait(300); await p.evaluate(() => GameUI.closePrompt && GameUI.closePrompt()); await step(20); await shot('wardrobe-tried');
  await p.evaluate(() => Life.wardrobe()); await wait(900); await shot('wardrobe-card'); if (!(await p.evaluate(() => Wardrobe.chooserOpen && Wardrobe.chooserOpen()))) console.log('!! the wardrobe did not open the outfits'); await p.evaluate(() => { Wardrobe.closeChooser && Wardrobe.closeChooser(); }); await wait(300); await p.evaluate(() => Life.wardrobe('body')); await wait(300); await shot('wardrobe-card-slot');
  await p.evaluate(() => { const c = [...document.querySelectorAll('.wcell[data-id]')]; (c.find(e => !e.classList.contains('on')) || c[0]).click(); }); await wait(200); console.log('wearing', await p.evaluate(() => Wardrobe.describe()), '· tags', await p.evaluate(() => Wardrobe.tags().join(','))); await clear();
  for (const k of ['court', 'town', 'feast', 'supper']) { const r = await p.evaluate(k => { const o = []; for (const n in Wardrobe.SETS) { Wardrobe.wearSet(n); const q = Wardrobe.noticed(k, true); if (q) o.push(n + ':' + q.tag); } return o.join(' | '); }, k); console.log('  noticed at', k, '→', r); }
  await p.evaluate(() => Wardrobe.wearSet('The court robes'));
  // ---- every interaction ----
  await p.evaluate(() => { Life.auto = true; Game.S.min = 14 * 60; });
  const areas = await p.evaluate(() => [...new Set(Life.LIST.map(q => q.a))]); let n = 0, fired = 0; const skipped = [];
  for (const a of areas) {
    if (!(await p.evaluate(a => !!Castle.areas[a], a))) { bad.push('no area ' + a); continue; }
    await enter(a); await clear(); const home = await p.evaluate(() => { const K = __cs.K(); return [K.x, K.y, K.z]; });
    const ids = await p.evaluate(a => Life.LIST.filter(q => q.a === a).map(q => q.id), a);
    for (const id of ids) { n++; const e0 = ne;
      const r = await p.evaluate(([id, home]) => { const it = Life.LIST.find(q => q.id === id), A = Castle.api, K = A.K(); K.x = home[0]; K.y = home[1]; K.z = home[2]; K.path = null; K.p.sit = false; K.p.lie = null; if (typeof it.label === 'function' && !it.label()) return 'skip'; const nn = A.nearest(it.x, it.y, it.z, 1.9); if (!nn) return 'no walkable spot within 1.9';
        if (Math.abs(nn[2] - it.z) > 0.9) return 'nearest floor is at another height (' + nn[2].toFixed(1) + ')'; const path = A.findPath(K.x, K.y, nn[0], nn[1]); if (!path) return 'unreachable from where the king comes in';
        if (Math.hypot(nn[0] - it.x, nn[1] - it.y) > 1.5) return 'stands ' + Math.hypot(nn[0] - it.x, nn[1] - it.y).toFixed(1) + ' away'; K.x = nn[0]; K.y = nn[1]; K.z = nn[2]; K.path = null; return Life.fire(id) ? 'ok' : 'did not fire'; }, [id, home]); if (r === 'skip') { n--; skipped.push(id); continue; }
      await step(3); const seen = await p.evaluate(() => !!document.querySelector('.wprompt') || !!document.querySelector('#card.on') || document.getElementById('toast').classList.contains('on') || (typeof Wardrobe !== 'undefined' && !!Wardrobe.chooserOpen && Wardrobe.chooserOpen()));
      if (r !== 'ok') bad.push(a + '/' + id + ': ' + r); else if (ne > e0) bad.push(a + '/' + id + ': page error'); else if (!seen) bad.push(a + '/' + id + ': no visible response'); else fired++;
      if (id === 'chess') { await shot('life-chess'); await press(0); } if (id === 'books0') await shot('life-book'); if (id === 'dog') await shot('life-hound'); if (id === 'bedc') await shot('life-garden');
      await p.evaluate(() => { if (typeof Wardrobe !== 'undefined' && Wardrobe.closeChooser) Wardrobe.closeChooser(); }); await clear(); await p.evaluate(() => { const K = __cs.K(); K.p.sit = false; K.p.lie = null; }); }
    if (a === 'N2') { await p.evaluate(() => { Game.S.min = 14 * 60; Life.fire('toys'); }); await step(30); console.log('  hide and seek:', await p.evaluate(() => JSON.stringify(Game.S.life.seek)), 'labels:', await p.evaluate(() => Life.LIST.filter(q => /^hide/.test(q.id) && (typeof q.label === 'function' ? q.label() : 0)).map(q => q.id + '@' + q.a).join(','))); await clear(); }
  }
  console.log('interactions:', n, '· fired with a visible response:', fired, '· not on offer just now (label hidden):', skipped.join(',') || 'none', '· labels near the king now:', await p.evaluate(() => Life.near().map(q => q.t).join(' / ')));
  // a timing game for the picture
  await enter('BK0'); await p.evaluate(() => { Life.auto = false; const it = Life.LIST.find(q => q.id === 'spar'), K = __cs.K(), nn = Castle.api.nearest(it.x, it.y, it.z, 1.9); K.x = nn[0]; K.y = nn[1]; K.z = nn[2]; }); await step(30); await wait(400); await shot('life-labels'); await p.evaluate(() => Life.fire('spar')); await wait(500); await shot('life-spar');
  for (let i = 0; i < 3; i++) { await p.click('#lgb'); await wait(1300); } await wait(400); console.log('spar played by hand:', await p.evaluate(() => (Game.S.life.sparW || 0) + ' won, ' + (Game.S.life.sparL || 0) + ' lost, game closed ' + !document.getElementById('lgame'))); await clear(); await p.evaluate(() => { Life.auto = true; });
  // ---- dinners ----
  await p.evaluate(() => { Game.S.min = 12 * 60; Game.S.treasury = 900; Life.planner(); }); await wait(200); await shot('life-planner'); await press(0); await wait(150); await shot('life-planner-day'); await press(2); await clear();
  console.log('tonight:', await p.evaluate(() => Life.tonight()), '· GameStaff.tonight', await p.evaluate(() => typeof GameStaff.tonight));
  await p.evaluate(() => { Game.S.min = 18.2 * 60; }); await enter('W0'); await wait(3500); await step(60); await shot('life-great-hall');
  console.log('  white tags in the hall:', await p.evaluate(() => [...document.querySelectorAll('.slabel')].filter(e => e.style.display !== 'none').map(e => e.textContent).join(' / '))); await useSpot('table');
  const seq = []; for (let i = 0; i < 6 && await title(); i++) { seq.push(await title()); if (i === 0) await shot('life-great-1'); if (i === 2) await shot('life-great-3'); await press(0); } await shot('life-great-end'); console.log('great dinner:', seq.join(' > '), '· supper =', await p.evaluate(() => Game.S.life.today.supper), '· treasury', await p.evaluate(() => Game.S.treasury)); await clear();
  await p.evaluate(() => { Game.S.life.today.supper = null; Life.setPlan(Game.S.day, 'family'); Game.S.min = 18.2 * 60; });
  const sol = await p.evaluate(() => (window.GameBeds || GameBeds).solar.area); await enter(sol); await wait(3000); await step(60); await shot('life-supper-room');
  console.log('  white tags in the solar:', await p.evaluate(() => [...document.querySelectorAll('.slabel')].filter(e => e.style.display !== 'none').map(e => e.textContent).join(' / '))); await useSpot('supper');
  console.log('family supper:', await title() || 'scene ' + await p.evaluate(() => GameUI.sceneNow()) + (await p.evaluate(() => GameUI.bubbleOn()) ? ' (bubbles)' : ' (panel)'), '· family in the room:', await p.evaluate(() => ['Queen Elinor', 'Prince Tam', 'Princess Wren'].filter(n => GameStaff.sprite(n)).join(', '))); await shot('life-supper'); if (await p.evaluate(() => GameUI.inScene())) await clear(); else await press(0); console.log('  then:', await title(), '· supper =', await p.evaluate(() => Game.S.life.today.supper)); if ((await p.evaluate(() => Game.S.life.today.supper)) !== 'family') bad.push('the family supper did not count'); await clear();
  // ---- memory across a reload ----
  await p.evaluate(() => { Wardrobe.wearSet('Hunting greens'); Game.save(); }); const before = await p.evaluate(() => { const l = Game.S.life; return JSON.stringify({ carved: l.carved, garden: l.garden, chron: l.chron, read: (l.read || []).length, dog: l.n.dog, ch: [l.chW, l.chL], spar: [l.sparW, l.sparL], specs: l.specs, coin: l.coin, set: Game.S.outfit.set }); });
  await p.reload(); await wait(5000); const after = await p.evaluate(() => { const l = Game.S.life; return JSON.stringify({ carved: l.carved, garden: l.garden, chron: l.chron, read: (l.read || []).length, dog: l.n.dog, ch: [l.chW, l.chL], spar: [l.sparW, l.sparL], specs: l.specs, coin: l.coin, set: Game.S.outfit.set }); });
  console.log('memory', before === after ? 'persists across a reload:' : 'LOST:', after); if (before !== after) bad.push('memory differs after reload: ' + before);
  // the next morning: the usual
  await p.evaluate(() => { const t = document.getElementById('titlescreen'); if (t && t.classList.contains('on')) document.getElementById('tgo').click(); }); await wait(400); await clear(); await enter('N2'); await p.evaluate(() => { Game.S.life.woke = 0; Game.S.day = 4; Game.S.min = 360; Life.wake(); }); await wait(300); console.log('day 4 morning:', await title()); await press(0); await p.waitForFunction(() => !__cs.busy(), null, { timeout: 60000 }); await wait(1500); try { await p.waitForFunction(() => { const w = document.querySelector('.wprompt'); return w && /alys/i.test(w.textContent); }, null, { timeout: 30000 }); } catch (e) { bad.push('day 4: Alys never spoke'); } await shot('life-morning-usual'); console.log('  alys:', (await verb(1) || 'no prompt').slice(0, 170)); await wait(400); await shot('life-morning-done');
  for (const x of bad) console.log('PROBLEM', x);
  console.log('problems', bad.length, 'errors', ne); await b.close();
})();
