// Plays one story battle of hd/war.html with a bot, to its outcome card.
//   node tools/war-bot.js <n 1..4> out.png [weapon id] [key=value ...]
// keys: mid=file.png (a screenshot in mid-fight)   midAt=seconds (battle time of that screenshot, default 45)
//       w= h= dpr= (viewport, default 1300x850x1)  phone=1 (390x844x3)   allies=skarn,saltmere,aurenne or allies=none (battle 4, free mode; default all three)
//       knights=bryn,isolde,wat,corwin (who rides with the king)   idle=1 (the king stands still: does the Host manage alone?)
//       intro=file.png deploy=file.png deploy2=file.png (screenshots of the opening card and the two deployment steps)   order=advance|hold
// Prints page errors, the outcome, the counts, and the average frame time (sim step + draw) measured in headless Chromium.
const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const a = process.argv.slice(2), n = a[0] || '1', out = a[1] || 'war.png', wpn = a[2] && a[2].indexOf('=') < 0 ? a[2] : 'whirl';
  const o = {}; for (const s of a.slice(2)) { const i = s.indexOf('='); if (i > 0) o[s.slice(0, i)] = s.slice(i + 1); }
  const vp = o.phone ? { width: 390, height: 844 } : { width: +(o.w || 1300), height: +(o.h || 850) }, dpr = +(o.dpr || (o.phone ? 3 : 1));
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: vp, deviceScaleFactor: dpr, hasTouch: !!o.phone })).newPage();
  let ne = 0; p.on('pageerror', e => { if (ne++ < 8) console.log('[error]', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
  p.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
  const t0 = Date.now(); await p.goto(ROOT + 'hd/war.html' + (o.campaign ? '' : '?free') + '#' + n); await p.waitForFunction(() => window.__ct && window.War && War.ready(), null, { timeout: 120000 });
  console.log('load+bake ms', Date.now() - t0);
  if (o.intro) { await p.waitForTimeout(500); await p.screenshot({ path: o.intro }); }
  if (o.deploy) { await p.evaluate(() => { War.toDeploy(); window.__warCard(); }); await p.waitForTimeout(1500); await p.screenshot({ path: o.deploy }); if (o.deploy2) { await p.click('#c_next2'); await p.waitForTimeout(400); await p.screenshot({ path: o.deploy2 }); } }
  await p.evaluate(([wpn, o]) => { let al = null; if (o.allies !== undefined) { al = { skarn: false, saltmere: false, aurenne: false }; for (const k of o.allies.split(',')) if (k in al) al[k] = true; }
    War.quick({ weapon: wpn, knights: o.knights ? o.knights.split(',') : null, allies: al }); if (o.order) War.order(o.order); window.__bot = { dm: 0, nd: 0, sm: 0, ns: 0, peak: 0, peakDraw: 0, i: 0 }; }, [wpn, o]);
  // the bot: sim in chunks of battle time so that screenshots can be taken between them
  const chunk = (secs) => p.evaluate(([secs, wpn, idle, avg]) => { const c = __ct, K = c.K(), M = c.MODES[wpn], B = window.__bot; const BF = War.field;
    for (let j = 0; j < secs * 60; j++) { const i = B.i++; const st = War.state(); if (st.phase !== 'fight') break;
      const t = performance.now(); c.sim(1 / 60); B.sm += performance.now() - t; B.ns++;
      if (!idle && K.alive && c.MODES[wpn] && i > 60 * 4 && avg && ((i / 60) % 20 > 11 || K.hp < K.max * 0.35)) { let sx = 0, sy = 0, n = 0; for (const R of c.REG()) if (R.team === 0 && !R.company && R.n && !R.routed) { sx += R.cx * R.n; sy += R.cy * R.n; n += R.n; } K.hold = n ? [sx / n, sy / n] : null; }   // an average player: fights in spells, falls back to his own men, flicks less often
      else if (!idle && K.alive && c.MODES[wpn] && i > 60 * 4) { let en = null, bd = 1e9; if (i % 6 === 0 || !B.en || !B.en.alive) { for (const f of c.F()) if (f.team === 1 && f.alive) { const d = Math.hypot(f.x - K.x, f.y - K.y); if (d < bd) { bd = d; en = f; } } B.en = en; } en = B.en;
        if (en) { const a = Math.atan2(en.y - K.y, en.x - K.x), d = Math.hypot(en.x - K.x, en.y - K.y); K.hold = d > 1.2 ? [en.x, en.y] : null;
          const bs = B.bs || (B.bs = { at: 0, out: false, ret: false, to: null }), g = (t, extra) => Object.assign({ el: 0.3, dist: 0, holding: true, wx: t[0], wy: t[1], wx0: K.x, wy0: K.y, wdir: a, onKing: false }, extra || {}), T = [en.x, en.y];
          if (wpn === 'moment') { try { if (!bs.to || i - bs.at > 80 || Math.hypot(bs.to[0] - K.x, bs.to[1] - K.y) < 0.6) { bs.at = i; bs.to = [en.x + Math.cos(a) * 2.6, en.y + Math.sin(a) * 2.6]; } K.hold = bs.to; } catch (e) { B.err = String(e); } }   // run through them and out the other side, then turn
          else if (wpn === 'hammer') { try { if (bs.out && i - bs.at > 45 && !bs.ret) { bs.ret = true; M.up(g(T, { el: 0.1, dist: 4, holding: false })); } else if (bs.out && i - bs.at > 110) bs.out = false; else if (!bs.out && d < 6.5 && K.state === 'idle') { bs.out = true; bs.ret = false; bs.at = i; M.up(g(T, { el: 0.1, dist: 80, holding: false })); } K.hold = d < 2.2 ? [K.x - Math.cos(a) * 2, K.y - Math.sin(a) * 2] : d < 5 ? null : T; } catch (e) { if (!B.err) { B.err = String(e); console.error('bot weapon', e); } } }   // throw, call it back, keep a little distance
          else if (wpn === 'bow') { try { const n = Math.round(M.meter() * 5); if (d < 9 && n > 0 && K.state === 'idle' && i - bs.at > 50) { bs.at = i; M.down({ onKing: true }); M.move({ onKing: true, dist: 18 + 150 * 0.75, wdir: a + Math.PI }); M.up({ onKing: true }); K.hold = null; bs.arr = [K.x + Math.cos(a) * Math.min(d + 3, 12), K.y + Math.sin(a) * Math.min(d + 3, 12)]; } else if (n === 0 && bs.arr) { K.hold = bs.arr; if (Math.hypot(bs.arr[0] - K.x, bs.arr[1] - K.y) < 0.6 && i - bs.at > 240) bs.arr = null; } else if (d < 2.4) K.hold = [K.x - Math.cos(a) * 2, K.y - Math.sin(a) * 2]; else K.hold = d < 8 ? null : T; } catch (e) { if (!B.err) { B.err = String(e); console.error('bot weapon', e); } } }   // three-quarter draws, back away when pressed, walk the arrows back in
          else if (wpn === 'drum') { try { K.hold = d > 2.2 ? T : null; if (i % 34 === 0) M.up(g(T, { el: 0.1, dist: 4, holding: false })); } catch (e) { if (!B.err) { B.err = String(e); console.error('bot weapon', e); } } }   // a tap on every beat
          else if (d < 3.2 || wpn === 'bow' || wpn === 'pots') { try { if (wpn === 'whirl') { if (i % (avg ? 75 : 25) === 0) M.up({ el: 0.1, dist: 60, wdir: a }); } else if (wpn === 'pots') { if (i % 60 === 0) M.up({ el: 0.1, dist: 60, wdir: a, wx: en.x, wy: en.y, wx0: K.x, wy0: K.y }); } else if (i % 30 === 0 && M.up) M.up({ el: 0.1, dist: 80, wdir: a, wx: en.x, wy: en.y, wx0: K.x, wy0: K.y }); } catch (e) { if (!B.err) { B.err = String(e); console.error('bot weapon', e); } } } } }
      if (i % 20 === 0) { const t2 = performance.now(); c.draw(); const d = performance.now() - t2; B.dm += d; B.nd++; if (st.field > B.peak) { B.peak = st.field; } if (st.field >= 1000) { B.kDraw = (B.kDraw || 0) + d; B.kN = (B.kN || 0) + 1; B.kVis = (B.kVis || 0) + (War.drawn || 0); } } }
    for (let k = 0; k < 6; k++) c.draw(); return War.state(); }, [secs, wpn, !!o.idle, o.skill === 'avg']);
  let st, mid = false; const midAt = +(o.midAt || 45);
  for (let k = 0; k < 400; k++) { st = await chunk(5); if (!mid && o.mid && (st.t >= midAt || st.phase !== 'fight')) { mid = true; await p.waitForTimeout(300); await p.screenshot({ path: o.mid }); console.log('mid', JSON.stringify(st)); } if (st.phase !== 'fight') break; }
  // real frames: let the page run by itself for a moment and count them
  await p.waitForTimeout(2600);
  const res = await p.evaluate(() => { const B = window.__bot, r = War.result || {}; return { state: War.state(), outcome: r.outcome, detail: r.detail, simMs: +(B.sm / B.ns).toFixed(2), drawMs: +(B.dm / B.nd).toFixed(1), frameMs: +(B.sm / B.ns + B.dm / B.nd).toFixed(1), peakOnField: B.peak, drawMsOver1000: B.kN ? +(B.kDraw / B.kN).toFixed(1) : null, drawnOver1000: B.kN ? Math.round(B.kVis / B.kN) : null, hp: Math.round(__ct.K().hp), card: (document.getElementById('card') || {}).className, buttons: [...document.querySelectorAll('#card button')].map(b => b.textContent), save: window.Game && !War.free ? { battles: Game.S.battles, flags: Game.S.flags && Object.keys(Game.S.flags).filter(k => /battle|war|ally/.test(k)) } : null, botErr: B.err || null }; });
  console.log(JSON.stringify(res)); await p.screenshot({ path: out }); console.log('errors', ne); await b.close();
})();
