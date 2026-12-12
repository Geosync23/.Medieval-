// Dressing and gear (docs/DESIGN.md 21.6), at phone size (390x844), by real taps where a player would tap.
//   Usage: node tools/wardrobe-check.js [outdir] [parts "abcdef"]
// a. Day 1 morning: Alys's choice shows only everyday outfits as tiles; a tap on each changes the king's figure at once; "That one" goes on.
// b. The wardrobe in the king's bedchamber opens the same chooser at any time.
// c. Day 1 armoury: Hale Garrick gives the first battle dress; no gear screens on day 1; the ride starts in it.
// d. A simulated month: every outfit and every kit arrives, with the days listed (once by the story at its earliest, once by the calendar alone).
// e. Day 12 with two companions: Garrick announces what came in; the king's screen and the party's screen pass their choices to the ride
//    (figures and numbers differ from the plain sets).
// f. The same day tapped straight through (only the "ok" buttons): sensible gear without choosing.
// Also writes the contact sheets previews/outfits-sheet.png and previews/kit-sheet.png.
const path = require('path'), ROOT = 'file://' + path.resolve(__dirname, '..') + '/';
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', parts = process.argv[3] || 'abcdef', b = await chromium.launch(), problems = []; let ne = 0;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }), p = await ctx.newPage();
  let phaseOff = false; await p.addInitScript(() => { if (localStorage.getItem('__phaseoff')) window.PHASE_OFF = 1; window.COURT_PLAIN = 1; });
  p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n')[1]); });
  const wait = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: out + '/wardrobe-' + n + '.png' }), bad = m => { problems.push(m); console.log('  !! ' + m); };
  const tapEl = async (sel, text) => { const r = await p.evaluate(([sel, text]) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0 && (!text || e.textContent.indexOf(text) >= 0)); if (!e) return null; e.scrollIntoView && e.scrollIntoView({ block: 'nearest' }); const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, at = document.elementFromPoint(x, y); return { x, y, ok: !!at && (at === e || e.contains(at)) && x > 0 && x < innerWidth && y > 0 && y < innerHeight, t: e.textContent }; }, [sel, text || '']);
    if (!r) { bad('nothing to tap: ' + sel + ' ' + (text || '')); return null; } if (!r.ok) bad('"' + r.t.slice(0, 40) + '" (' + sel + ') is off the screen or under something at ' + Math.round(r.x) + ',' + Math.round(r.y)); await p.touchscreen.tap(Math.max(2, Math.min(388, r.x)), Math.max(2, Math.min(842, r.y))); await wait(350); return r.t; };
  const enter = async (a, port) => { await p.evaluate(([a, port]) => __cs.enter(a, port || null), [a, port]); await p.waitForFunction(a => !__cs.busy() && __cs.cur().id === a, a, { timeout: 60000 }); await wait(900); };
  const walkTo = (x, y, z) => p.evaluate(([x, y, z]) => { const c = __cs, K = c.K(), n = Castle.api.nearest(x, y, z, 2); if (!n || !Castle.api.walkTo(n[0], n[1], n[2])) return false; let k = 0; while (K.path && k++ < 6000 && !Castle.paused) c.update(1 / 30); for (let i = 0; i < 20 && !Castle.paused; i++) c.update(1 / 30); return true; }, [x, y, z || 0]);
  const scene = async () => { const said = []; for (let i = 0; i < 12 && !(await p.evaluate(() => GameUI.inScene())); i++) await wait(150); let n = 0;
    while (n++ < 40 && await p.evaluate(() => GameUI.inScene())) { const t = await p.evaluate(() => { const e = document.querySelector('.sbub.on:not(#cbub)'), sc = document.getElementById('scene'); return e ? '(bubble) ' + e.textContent : '(panel) ' + ((sc.querySelector('.swho') || {}).textContent || '') + ' ' + ((sc.querySelector('.ssay') || sc).textContent || ''); }); if (said[said.length - 1] !== t) said.push(t); if (await p.evaluate(() => !!document.querySelector('#scene .sop'))) break; await p.touchscreen.tap(195, 470); await wait(330); }
    return said; };
  const boot = async (save, off) => { phaseOff = !!off; await p.goto(ROOT + 'hd/king.html'); await wait(1500); await p.evaluate(() => { try { Game.save = () => {}; } catch (e) {} localStorage.clear(); }); await p.goto(ROOT + 'hd/king.html'); await wait(1500);   /* (twice: a page left in the middle of a ride writes its save again as it goes) */
    await p.evaluate(([s, off]) => { try { Game.save = () => {}; } catch (e) {} localStorage.clear(); if (off) localStorage.setItem('__phaseoff', '1'); if (s) localStorage.setItem('soldierking.v1', s); }, [save || null, phaseOff]); await p.reload(); await wait(5000);
    await p.evaluate(() => { const e = document.getElementById('tgo'); if (e && e.getClientRects().length) e.click(); }); await wait(900); };
  const clearUI = async () => { for (let i = 0; i < 6; i++) { if (await p.evaluate(() => !!document.querySelector('#card.on'))) { await p.evaluate(() => { GameUI.close && GameUI.close(); }); await wait(300); } if (await p.evaluate(() => GameUI.inScene())) { await scene(); if (await p.evaluate(() => !!document.querySelector('#scene .sop'))) await tapEl('#scene .sop'); } } };
  // what the king's figure is made of now (the sprite the engine draws), and a picture of him cut from the screen
  const kingHash = () => p.evaluate(() => { const K = Castle.api.K(), a = Wardrobe.sprite(K.p.outfit || Wardrobe.look(), {}); let h = 0; for (let i = 0; i < a.length; i++) h = (h * 31 + a[i] + 7) | 0; return { h, body: (K.p.outfit || {}).body, front: (K.p.fx + K.p.fy) > -0.25 }; });
  const kingClip = async () => { const at = await p.evaluate(() => { const K = Castle.api.K(); return Castle.api.toScreen(K.x, K.y, K.z + 0.8); }); const x = Math.max(0, Math.min(390 - 90, at[0] - 45)), y = Math.max(0, Math.min(844 - 130, at[1] - 80)); return (await p.screenshot({ clip: { x, y, width: 90, height: 130 } })).toString('base64'); };
  const pump = n => p.evaluate(n => { for (let i = 0; i < n; i++) __cs.update(1 / 30); }, n);

  /* ---------- a. the first morning ---------- */
  if (/a/.test(parts)) { console.log('== a. day 1: the morning choice');
    await boot(null, false);
    if (!(await p.evaluate(() => !!document.querySelector('#card.on')))) bad('no wake card'); else await tapEl('#card.on .cop');
    await wait(1200); let said = await scene(); console.log(said.map(s => '    ' + s.slice(0, 120)).join('\n'));
    if (!said.some(s => /What does a king wear/.test(s))) bad('Alys does not ask what he will wear (the day-1 words changed)');
    await wait(900); await shot('a1-chooser');
    let a = await p.evaluate(() => ({ tiles: [...document.querySelectorAll('#scene .wdr-t')].map(e => ({ id: e.dataset.id, r: (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect()), kind: Wardrobe.outfit(e.dataset.id).kind, tags: Wardrobe.tags(Wardrobe.outfit(e.dataset.id).look) })), ops: [...document.querySelectorAll('#scene .sop')].map(q => q.textContent), cam: !!Castle.look, zoom: Castle.api.zoom(), front: (() => { const K = Castle.api.K(); return K.p.fx + K.p.fy > -0.25; })() }));
    console.log('  tiles: ' + a.tiles.map(t => t.id + ' (' + t.kind + (t.tags.length ? ': ' + t.tags.join(',') : '') + ')').join(' · ') + ' · button: ' + a.ops.join('|') + ' · camera held ' + a.cam + ' · facing the player ' + a.front);
    if (a.tiles.length < 3 || a.tiles.length > 4) bad('day 1 offers ' + a.tiles.length + ' outfits (three or four wanted)');
    if (a.tiles.some(t => t.kind !== 'day' || t.tags.indexOf('armoured') >= 0)) bad('armour or battle dress among the first choices');
    if (a.tiles.some(t => t.r[0] < 0 || t.r[2] > 390 || t.r[3] > 844)) bad('a tile is off the screen'); if (a.ops.join() !== 'That one') bad('the way on is not one button "That one": ' + a.ops); if (!a.front) bad('the king has his back to the player while choosing'); if (!a.cam) bad('the view does not move in on him');
    const seen = {}, clips = {};
    for (const t of a.tiles) { await tapEl('#scene .wdr-t[data-id="' + t.id + '"]'); await wait(700); const h = await kingHash(), w = await p.evaluate(() => Wardrobe.worn()); clips[t.id] = await kingClip(); if (w !== t.id) bad('tapping ' + t.id + ' did not put it on (worn: ' + w + ')'); if (seen[h.h]) bad(t.id + ' looks the same as ' + seen[h.h] + ' on the figure'); seen[h.h] = t.id; if (t.id === 'greens') await shot('a2-greens-on'); }
    const cl = Object.values(clips); if (new Set(cl).size !== cl.length) bad('the picture of the king on the screen did not change between outfits'); else console.log('  ' + cl.length + ' outfits, ' + new Set(cl).size + ' different pictures of the king on the screen');
    await tapEl('#scene .wdr-t[data-id="rwine"]'); await wait(300); await tapEl('#scene .sop', 'That one'); await wait(600); said = await scene(); console.log(said.map(s => '    ' + s.slice(0, 120)).join('\n'));
    if (!said.some(s => /old coat/i.test(s))) bad('Alys does not answer the choice'); for (let i = 0; i < 6 && await p.evaluate(() => GameUI.inScene()); i++) { await p.touchscreen.tap(195, 470); await wait(400); }
    a = await p.evaluate(() => ({ worn: Wardrobe.worn(), scene: GameUI.inScene(), cam: !!Castle.look, paused: Castle.paused, usual: !!Game.S.life.usual })); console.log('  after: ' + JSON.stringify(a));
    if (a.worn !== 'rwine' || a.scene || a.cam || a.paused) bad('the morning did not go on cleanly after "That one"');
  }

  /* ---------- b. the wardrobe in the bedchamber ---------- */
  if (/b/.test(parts)) { console.log('== b. the wardrobe in the bedchamber');
    if (!/a/.test(parts)) { await boot(null, true); await clearUI(); }
    await clearUI(); if ((await p.evaluate(() => __cs.cur().id)) !== 'N2') await enter('N2');
    const sp = await p.evaluate(() => { const q = GameUI.SPOTS.find(q => q.id === 'wardrobe'); return q ? [q.a, q.x, q.y, q.z, typeof q.label === 'function' ? q.label() : q.label] : null; }); console.log('  the place: ' + JSON.stringify(sp)); if (!sp) bad('no usable place "Wardrobe"');
    else { await walkTo(sp[1], sp[2], sp[3]); await wait(500); const d = await p.evaluate(sp => { const K = Castle.api.K(); return Math.hypot(K.x - sp[1], K.y - sp[2]); }, sp); if (d > 1.2) bad('the king cannot stand at the wardrobe (' + d.toFixed(2) + ' away)'); await shot('b1-at-wardrobe');
      const lab = await p.evaluate(() => [...document.querySelectorAll('.slabel')].filter(e => e.getClientRects().length && /Wardrobe/.test(e.textContent)).length); if (!lab) bad('no "Wardrobe" label to tap in the room'); else await tapEl('.slabel', 'Wardrobe'); await wait(900);
      let a = await p.evaluate(() => ({ open: Wardrobe.chooserOpen(), tiles: [...document.querySelectorAll('#dress .wdr-t')].map(e => e.dataset.id), go: (document.querySelector('#dress .wdr-go') || {}).textContent, front: (() => { const K = Castle.api.K(); return K.p.fx + K.p.fy > -0.25; })(), r: (r => [r.left, r.top, r.right, r.bottom])(document.getElementById('dress').getBoundingClientRect()) })); console.log('  chooser: ' + JSON.stringify(a)); await shot('b2-wardrobe-open');
      if (!a.open || !a.tiles.length) bad('the wardrobe did not open the chooser'); if (a.tiles.some(id => /lion|brig|harness|greywall|gilt/.test(id))) bad('battle dress is offered at the wardrobe'); if (!a.front) bad('the king has his back turned at the wardrobe');
      const h0 = await kingHash(); await tapEl('#dress .wdr-t[data-id="rgrey"]'); await wait(600); const h1 = await kingHash(); if (h0.h === h1.h) bad('a tap at the wardrobe did not change him'); await shot('b3-wardrobe-wool');
      await tapEl('#dress .wdr-go', 'That one'); await wait(500); a = await p.evaluate(() => ({ open: Wardrobe.chooserOpen(), worn: Wardrobe.worn(), paused: Castle.paused, cam: !!Castle.look })); console.log('  closed: ' + JSON.stringify(a)); if (a.open || a.worn !== 'wool' || a.paused || a.cam) bad('"That one" did not close the wardrobe cleanly'); }
    // the old wardrobe room still works: the glass opens the same chooser, the stands carry only what he has
    const st = await p.evaluate(() => Life.LIST.filter(q => /^stand/.test(q.id)).map(q => typeof q.label === 'function' ? q.label() : q.label).filter(Boolean)); console.log('  stands in the wardrobe room: ' + st.join(', ')); if (st.some(n => /armour|harness|surcoat/i.test(n))) bad('a stand offers armour');
  }

  /* ---------- c. day 1: Garrick's gift, and the ride in it ---------- */
  if (/c/.test(parts)) { console.log('== c. day 1: the battle dress from Garrick');
    await boot(null, true); await clearUI();
    await p.evaluate(() => { Game.S.today.court = true; Game.S.min = 13 * 60; Game.S.open = ['orchard-boar']; GameStaff.refresh(); Game.save(); }); await clearUI();
    let a = await p.evaluate(() => ({ battle: Wardrobe.outfits('battle').map(q => q.id), day: Wardrobe.outfits('day').map(q => q.id) })); console.log('  before: ' + JSON.stringify(a)); if (a.battle.length) bad('he has battle dress before Garrick gives it: ' + a.battle);
    await enter('BK0', 'd8'); await pump(300); await p.evaluate(() => Prep.begin('orchard-boar')); await wait(300); await walkTo(66.2, 20.4); await wait(900);
    const said = await scene(); console.log(said.map(s => '    ' + s.slice(0, 150)).join('\n')); await shot('c1-garrick-gift');
    for (let i = 0; i < 8 && await p.evaluate(() => GameUI.inScene()); i++) { await p.touchscreen.tap(195, 470); await wait(450); }
    if (!said.some(s => /Garrick.*(battle dress|LION)/i.test(s))) bad('Garrick does not give the battle dress'); if (!said.some(s => /^\(bubble\)/.test(s))) bad('the gift is not said in bubbles'); for (const s of said) if (s.length > 215) bad('a line of the gift is too long for a bubble');
    await wait(900); a = await p.evaluate(() => ({ got: Wardrobe.got('lion'), armed: Wardrobe.armed(), body: Castle.api.K().p.outfit.body, st: Prep.state() })); console.log('  after the gift: ' + JSON.stringify({ got: a.got, armed: a.armed, body: a.body, step: a.st.step, tags: a.st.tags })); await shot('c2-armed-at-the-wall');
    if (!a.got || !a.armed || a.body !== 'b_lion') bad('the king is not in the lion surcoat after the gift'); if (a.st.step !== 'weapons') bad('the wall did not open after the gift: ' + a.st.step);
    await tapEl('#prep .pbot button[data-id="ok"]'); await wait(800); a = await p.evaluate(() => Prep.state()); if (a.step !== 'squad' || a.gear) bad('day 1 should go from the wall to the companions: ' + JSON.stringify(a));
    await tapEl('#prep .pbot button[data-id="ok"]'); await wait(700); a = await p.evaluate(() => Prep.state()); console.log('  then: ' + a.step + (a.gear ? ' / ' + a.gear : '')); if (a.gear) bad('day 1 shows a gear screen (there is nothing to choose yet)'); if (a.step !== 'gate' && a.step !== 'stable') bad('day 1 did not go on to the gate: ' + a.step);
    await enter('bailey', 'd8'); await pump(200); if (a.step === 'stable') { await walkTo(79.5, 26.7); await wait(700); await tapEl('#prep button[data-id^="h:"]'); await tapEl('#prep .pbot button[data-id="ok"]'); await pump(300); }
    await walkTo(82.5, 29.5); await wait(900); await shot('c3-gate'); a = await p.evaluate(() => { const m = GameStaff.sprite('Ser Bryn Oakes'); return { step: Prep.state().step, king: Castle.api.K().p.outfit.body, bryn: m && m.p.outfit ? m.p.outfit.body : null }; }); console.log('  at the gate: ' + JSON.stringify(a)); if (a.step !== 'leave') bad('the gate did not open'); if (a.bryn !== 'k_b_bryn') bad('Ser Bryn is not in his kit at the gate');
    await tapEl('#prep .pbot button[data-id="ok"]'); await p.waitForURL(/adventure\.html#/, { timeout: 20000 }).catch(() => bad('the gate did not open the ride'));
    await p.waitForFunction(() => window.__ct && typeof Adventure !== 'undefined' && Adventure.state().mission && !Adventure.state().paused, null, { timeout: 60000 }).catch(() => bad('the ride did not begin'));
    await wait(2500); a = await p.evaluate(() => ({ king: (__ct.K().p.outfit || {}).body, head: (__ct.K().p.outfit || {}).head, kn: __ct.F().filter(f => f.kind === 'knight').map(f => [f.kid, f.kit, (f.p.outfit || {}).body]), ride: Squad.ride() && Squad.ride().gear })); console.log('  the ride: ' + JSON.stringify(a)); await shot('c4-ride-in-the-lion');
    if (a.king !== 'b_lion') bad('the ride did not start in the battle dress (' + a.king + ')'); if (!a.kn.length || a.kn[0][1] !== 'bryn_mail') bad('Ser Bryn does not ride in his kit');
  }

  /* ---------- d. a month, simulated ---------- */
  if (/d/.test(parts)) { console.log('== d. a simulated month');
    await boot(null, true); await clearUI();
    const r = await p.evaluate(() => { const snap = localStorage.getItem('soldierking.v1'), S = Game.S, res = {}, probs = [];
      // earliest day each sitting can be played: one of an arc a day, not before its `from`, in order
      const sitDay = {}; for (const a in Stories.ARCS) { let d = 0; for (const s of Stories.ARCS[a].sits) { d = Math.max(d + 1, s.from || 2); sitDay[s.id] = d; } }
      const rideDay = {}; for (let d = 1; d <= 31; d++) { const m = Rides.missionFor(d); if (m) rideDay[m] = d; }
      for (const q of Wardrobe.OUTFITS.concat(Squad.KIT)) { const e = q.earn; if (e.sit && !sitDay[e.sit]) probs.push(q.id + ': no sitting ' + e.sit); if (e.arc && !Stories.ARCS[e.arc]) probs.push(q.id + ': no arc ' + e.arc); if (e.mission && !rideDay[e.mission]) probs.push(q.id + ': no ride ' + e.mission + ' in the month'); if (e.battle && (e.battle < 1 || e.battle > 4)) probs.push(q.id + ': no battle ' + e.battle);
        if (q.line && (q.line.length > 190 || /["“”]/.test(q.line))) probs.push(q.id + ': the line is not a bubble (' + q.line.length + ' characters)'); if (q.late && (q.late.length > 190 || /["“”]/.test(q.late))) probs.push(q.id + ': the late line is not a bubble'); if (!e.start && !e.own && !q.line) probs.push(q.id + ': nobody says anything when it comes'); }
      for (const mode of ['story', 'calendar']) { S.outfit = null; S.squad = null; S.flags = {}; S.missions = {}; S.stories = { done: {}, last: {}, ev: {} }; S.day = 1; Wardrobe.look(); Wardrobe.check(); Squad.kitCheck(); const got = {}, kit = {};
        const note = d => { for (const q of Wardrobe.outfits()) if (!got[q.id]) got[q.id] = [q.how === 'start' ? 0 : d, q.how]; for (const k of Squad.KIT) if (kit[k.id] === undefined && Squad.kits(k.who).some(x => x.id === k.id)) kit[k.id] = k.earn.start ? 0 : d; };
        note(1);
        for (let d = 1; d <= 31; d++) { S.day = d; Wardrobe.check(); Squad.kitCheck(); note(d);                               // the morning
          if (d === 1) { Wardrobe.give('lion', true); note(d); }                                                             // Garrick, in the armoury
          if (mode === 'story') { for (const id in sitDay) if (sitDay[id] === d) { S.flags['st_' + id] = true; S.stories.done[id] = d; } for (const a in Stories.ARCS) if (Stories.ARCS[a].sits.every(s => S.stories.done[s.id])) S.flags['arc_' + a] = true;
            const m = Rides.missionFor(d); if (m) S.missions[m] = 'success'; if (d % 7 === 0 && d <= 28) { S.flags['battle' + d / 7] = true; S.flags['battle' + d / 7 + '_won'] = true; } }
          Wardrobe.check(); Squad.kitCheck(); note(d); }                                                                      // after the debrief
        res[mode] = { got, kit, missing: Wardrobe.OUTFITS.filter(q => !got[q.id]).map(q => q.id).concat(Squad.KIT.filter(k => kit[k.id] === undefined).map(k => k.id)) }; }
      localStorage.setItem('soldierking.v1', snap); return { res, probs, n: [Wardrobe.OUTFITS.filter(q => q.kind === 'day').length, Wardrobe.OUTFITS.filter(q => q.kind === 'battle').length, Squad.KIT.length], names: Object.fromEntries(Wardrobe.OUTFITS.map(q => [q.id, q.name]).concat(Squad.KIT.map(k => [k.id, k.who + ': ' + k.name]))) }; });
    console.log('  ' + r.n[0] + ' everyday outfits, ' + r.n[1] + ' battle dresses, ' + r.n[2] + ' sets of kit'); for (const m of r.probs) bad(m);
    for (const mode of ['story', 'calendar']) { const q = r.res[mode]; console.log('  -- ' + (mode === 'story' ? 'every story taken at its earliest, every ride and battle won' : 'nothing done at all: by the calendar alone'));
      const byDay = {}; for (const id in q.got) (byDay[q.got[id][0]] = byDay[q.got[id][0]] || []).push(r.names[id] + (q.got[id][1] === 'late' ? ' (late)' : '')); console.log('     outfits: ' + Object.keys(byDay).sort((a, b) => a - b).map(d => (d === '0' ? 'start' : 'day ' + d) + ': ' + byDay[d].join(', ')).join(' | '));
      const kd = {}; for (const id in q.kit) (kd[q.kit[id]] = kd[q.kit[id]] || []).push(r.names[id]); console.log('     kit: ' + Object.keys(kd).sort((a, b) => a - b).map(d => (d === '0' ? 'start' : 'day ' + d) + ': ' + kd[d].join(', ')).join(' | '));
      q.missing = q.missing.filter(id => !/^(wool|rblack|rsaffron)$/.test(id));      /* bought at the draper's, not earned */
      if (q.missing.length) bad(mode + ': never arrives: ' + q.missing.join(', '));
      for (const d in byDay) if (d !== '0' && byDay[d].length > 2) bad(mode + ': ' + byDay[d].length + ' outfits on day ' + d + ' (' + byDay[d].join(', ') + ')');
      const w1 = Object.keys(q.got).filter(id => q.got[id][0] <= 7).length; console.log('     in the wardrobe by the end of week one: ' + w1); if (w1 < 7) bad(mode + ': only ' + w1 + ' outfits by the end of week one'); }
    // the sheets
    const fs = require('fs'), prev = path.resolve(__dirname, '..', 'previews');
    const sh = await p.evaluate(() => Wardrobe.outfitSheet()); await p.setViewportSize({ width: sh.w + 20, height: sh.h + 20 }); await (await p.$('#osheet')).screenshot({ path: prev + '/outfits-sheet.png' }); await p.evaluate(() => document.getElementById('osheet').remove());
    const ks = await p.evaluate(() => { const cv = document.createElement('canvas'); cv.id = 'ksheet'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99;image-rendering:pixelated'; document.body.appendChild(cv); const k = 4, cw = 50 * k, ch = 72 * k, cols = 5, K = Squad.KIT; cv.width = cols * cw; cv.height = Math.ceil(K.length / cols) * ch; const c = cv.getContext('2d'); c.fillStyle = '#d8c9a0'; c.fillRect(0, 0, cv.width, cv.height); c.textAlign = 'center';
      K.forEach((q, i) => { const x = (i % cols) * cw, y = ((i / cols) | 0) * ch, r = Squad.get(q.who); c.fillStyle = i % 2 ? '#cfbf94' : '#d8c9a0'; c.fillRect(x, y, cw, ch); Wardrobe.drawOn(c, q.look, x + cw / 2, y + 56 * k, k, { fem: r.look.fem, hair: r.look.hair }); c.fillStyle = '#2a1c10'; c.font = 'bold 13px Georgia'; c.fillText(r.short + ': ' + q.name, x + cw / 2, y + 60 * k + 6); c.font = '11px Georgia'; c.fillText(q.plain, x + cw / 2, y + 64 * k + 6); const e = q.earn; c.fillText(e.start ? 'from the start' : (e.day ? 'day ' + e.day : e.mission ? 'ride: ' + e.mission : 'battle ' + e.battle) + (q.by ? ' (by day ' + q.by + ')' : ''), x + cw / 2, y + 68 * k + 4); }); return { w: cv.width, h: cv.height }; });
    await p.setViewportSize({ width: ks.w + 20, height: ks.h + 20 }); await (await p.$('#ksheet')).screenshot({ path: prev + '/kit-sheet.png' }); await p.evaluate(() => document.getElementById('ksheet').remove()); await p.setViewportSize({ width: 390, height: 844 }); console.log('  sheets: previews/outfits-sheet.png (' + sh.n + ' outfits), previews/kit-sheet.png');
  }

  /* ---------- e, f. day 12: the gear step with two companions; and tapped straight through ---------- */
  const day12 = async () => { await boot(null, true); await clearUI();
    const save = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('soldierking.v1')); s.day = 12; s.min = 13 * 60; s.today = { court: true, box: true, meals: 2, bath: false, start: 1 }; s.open = ['quarry-brands']; s.arms = null; s.squad = null; s.outfit = null; s.flags.met_family = true; s.flags.battle1 = true; s.flags.battle1_won = true; s.missions = { 'wool-cart': 'success', 'ford-toll': 'success' }; return JSON.stringify(s); });
    await boot(save, true); console.log('  booted day ' + await p.evaluate(() => Game.S.day + ' ' + JSON.parse(localStorage.getItem('soldierking.v1')).day) + ' from ' + JSON.parse(save).day); await clearUI();
    // (a save made for the purpose: let the wardrobe and the armoury catch up as if the days had been lived, with two things still unseen)
    const st = await p.evaluate(() => { Wardrobe.outfits(); Wardrobe.check(); Squad.kits('isolde'); Squad.kitCheck(); const o = Game.S.outfit, k = Game.S.squad.kit; if (!o.got.brig) Wardrobe.give('brig', true); if (o.got.brig) o.got.brig.seen = 0; if (k.got.isolde_jack) k.got.isolde_jack.seen = 0; Game.save(); return { day: Game.S.day, got: Object.keys(o.got).join(), kit: Object.keys(k.got).join(), mis: JSON.stringify(Game.S.missions) }; }); console.log('  save: ' + JSON.stringify(st)); };
  const toArmoury = async () => { await p.evaluate(() => { window.__done = null; Prep.begin('quarry-brands', r => { window.__done = r; }); }); await wait(400); await enter('BK0', 'd8'); await pump(300); await walkTo(66.2, 20.4); await wait(900); };
  const toRide = async () => { let a = await p.evaluate(() => Prep.state()); await enter('bailey', 'd8'); await pump(200);
    if (a.step === 'stable') { await walkTo(79.5, 26.7); await wait(800); await tapEl('#prep button[data-id^="h:"]'); await wait(300); await tapEl('#prep .pbot button[data-id="ok"]'); await wait(400); await pump(400); }
    await walkTo(82.5, 29.5); await wait(1000); a = await p.evaluate(() => Prep.state().step); if (a !== 'leave') bad('the gate did not gather the party: ' + a); return a === 'leave'; };
  const rideState = async () => { await p.waitForURL(/adventure\.html#/, { timeout: 20000 }).catch(() => bad('the gate did not open the ride')); await p.waitForFunction(() => window.__ct && typeof Adventure !== 'undefined' && Adventure.state().mission && !Adventure.state().paused, null, { timeout: 60000 }).catch(() => bad('the ride did not begin')); await wait(2500);
    return p.evaluate(() => { const K = __ct.K(); return { king: (K.p.outfit || {}).body, kmax: K.max, kspeed: K.gearSpeed, kn: __ct.F().filter(f => f.kind === 'knight' && f.kn).map(f => ({ id: f.kid, kit: f.kit, max: f.max, base: Adventure.knights[f.kid].spec.hp, reach: f.spec.atk.reach, reach0: Adventure.knights[f.kid].spec.atk.reach, arrows: f.gear && f.gear.arrows, body: (f.p.outfit || {}).body, off: (f.p.outfit || {}).off, fem: !!f.p.fem })), note: Squad.ride() && Squad.ride().gear }; }); };

  if (/e/.test(parts)) { console.log('== e. day 12: gear for the king and two companions');
    await day12(); let a = await p.evaluate(() => ({ battle: Wardrobe.outfits('battle').map(q => q.id + (q.isNew ? '*' : '')), day: Wardrobe.outfits('day').length, kits: Squad.ROSTER.map(r => r.id + ': ' + Squad.kits(r.id).map(k => k.id.replace(/^[a-z]+_/, '') + (k.sel ? '<' : '') + (k.isNew ? '*' : '')).join(',')) })); console.log('  ' + JSON.stringify(a));
    await toArmoury(); a = await p.evaluate(() => ({ st: Prep.state(), bub: [...document.querySelectorAll('.pbub')].map(e => e.textContent), king: Castle.api.K().p.outfit.body, armed: Wardrobe.armed() })); console.log('  at the wall: ' + a.st.step + ' · the king in ' + a.king + ' · Garrick: ' + JSON.stringify(a.bub)); await shot('e1-garrick-news');
    if (a.st.step !== 'weapons') bad('the wall did not open: ' + a.st.step); if (!a.armed) bad('the king did not change into battle dress at the armoury'); if (!a.bub.some(t => /Garrick/i.test(t) && /brigandine|jack/i.test(t))) bad('Garrick does not announce what came in'); for (const t of a.bub) if (t.length > 215) bad('Garrick\'s news is too long for a bubble');
    await tapEl('#prep .pbot button[data-id="ok"]'); await wait(900); a = await p.evaluate(() => ({ st: Prep.state(), bub: [...document.querySelectorAll('.pbub')].map(e => e.textContent) })); console.log('  companions: ' + a.st.party + ' (max ' + a.st.maxN + ') · ' + JSON.stringify(a.bub));
    for (const k of a.st.party) { await tapEl('#prep button.who[data-id="' + k + '"]'); await wait(200); } await tapEl('#prep button.who[data-id="wat"]'); await wait(300); await tapEl('#prep button.who[data-id="isolde"]'); await wait(500);
    a = await p.evaluate(() => Prep.state()); if (a.party.join() !== 'wat,isolde') bad('the party is ' + a.party); await tapEl('#prep .pbot button[data-id="ok"]'); await wait(1200);
    a = await p.evaluate(() => ({ st: Prep.state(), tiles: [...document.querySelectorAll('#prep .wdr-t')].map(e => ({ id: e.dataset.id, sel: e.classList.contains('sel'), isNew: e.classList.contains('new'), r: (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect()) })), top: document.querySelector('#prep .ptop').textContent, front: (() => { const K = Castle.api.K(); return K.p.fx + K.p.fy > -0.25; })() })); console.log('  the king\'s screen: ' + a.top + ' · ' + a.tiles.map(t => t.id + (t.sel ? '<' : '') + (t.isNew ? '*' : '')).join(', ')); await shot('e2-gear-king');
    if (a.st.gear !== 'king' || a.st.step !== 'squad') bad('no screen for what the king wears: ' + JSON.stringify(a.st)); if (a.tiles.length < 2) bad('fewer than two battle dresses on day 12'); if (a.tiles.some(t => Math.min(...t.r) < 0 || t.r[2] > 390 || t.r[3] > 844)) bad('a battle-dress tile is off the screen'); if (!a.front) bad('the king has his back turned on his gear screen');
    if (a.tiles.some(t => /court|campaign|greens|wool|night/.test(t.id))) bad('everyday clothes are offered for a ride');
    const hs = {}; for (const t of a.tiles) { await tapEl('#prep .wdr-t[data-id="' + t.id + '"]'); await wait(600); const h = await kingHash(); if (hs[h.h]) bad(t.id + ' looks like ' + hs[h.h]); hs[h.h] = t.id; }
    await tapEl('#prep .wdr-t[data-id="brig"]'); await wait(700); await shot('e3-gear-king-brig'); await tapEl('#prep .pbot button[data-id="ok"]'); await wait(1200);
    const figs = () => p.evaluate(() => Prep.state().party.map(id => { const m = GameStaff.sprite(Squad.get(id).name), o = m && m.p.outfit; return [id, o ? [o.head, o.body, o.hand, o.off].join('/') : 'no kit', m ? (m.p.fx + m.p.fy > -0.25) : null]; }));
    a = await p.evaluate(() => ({ st: Prep.state(), rows: [...document.querySelectorAll('#prep .grow')].map(g => ({ who: g.querySelector('b').textContent, sets: [...g.querySelectorAll('button')].map(e => ({ id: e.dataset.id, t: e.textContent, sel: e.classList.contains('sel'), r: (r => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect()) })) })) })); const f0 = await figs();
    console.log('  the party\'s screen: ' + a.rows.map(r => r.who + ' [' + r.sets.map(s => s.t + (s.sel ? ' <' : '')).join(' | ') + ']').join('  ')); console.log('  their figures: ' + JSON.stringify(f0)); await shot('e4-gear-party');
    if (a.st.gear !== 'party') bad('no screen for what the companions carry: ' + JSON.stringify(a.st)); if (a.rows.length !== 2) bad('the party screen shows ' + a.rows.length + ' companions'); for (const r of a.rows) { if (r.sets.length < 2 || r.sets.length > 4) bad(r.who + ' has ' + r.sets.length + ' sets'); if (r.sets.filter(s => s.sel).length !== 1) bad(r.who + ' has no one set chosen'); for (const s of r.sets) if (s.r[0] < 0 || s.r[2] > 390 || s.r[3] > 844 || s.r[1] < 120) bad('"' + s.t + '" is off the screen'); }
    if (f0.some(f => f[1] === 'no kit')) bad('a companion is not shown in kit in the armoury'); if (f0.some(f => f[2] === false)) bad('a companion has his back to the player on the gear screen');
    await tapEl('#prep button[data-id="k:wat_old"]'); await wait(400); await tapEl('#prep button[data-id="k:isolde_jack"]'); await wait(700); const f1 = await figs(); console.log('  after choosing: ' + JSON.stringify(f1)); await shot('e5-gear-party-chosen');
    if (f1[0][1] === f0[0][1] || f1[1][1] === f0[1][1]) bad('choosing a set did not change the figure in the armoury');
    await tapEl('#prep .pbot button[data-id="ok"]'); await wait(700); a = await p.evaluate(() => Prep.state()); console.log('  then: ' + a.step); if (a.gear || (a.step !== 'gate' && a.step !== 'stable')) bad('the gear screens did not go on: ' + JSON.stringify(a));
    if (await toRide()) { await shot('e6-gate'); const g = await p.evaluate(() => Prep.state().party.map(id => { const m = GameStaff.sprite(Squad.get(id).name); return [id, m && m.p.outfit ? m.p.outfit.body + '/' + m.p.outfit.off : 'no kit']; })); console.log('  at the gate: ' + JSON.stringify(g)); if (g.some(q => q[1] === 'no kit')) bad('a companion is not in kit at the gate');
      await tapEl('#prep .pbot button[data-id="ok"]'); const r = await rideState(); console.log('  the ride: ' + JSON.stringify(r)); await shot('e7-ride');
      const wat = r.kn.find(k => k.id === 'wat'), iso = r.kn.find(k => k.id === 'isolde');
      if (r.king !== 'b_brig' || !(r.kspeed > 1)) bad('the king does not ride in the brigandine (a little faster): ' + r.king + ' ' + r.kspeed);
      if (!wat || wat.kit !== 'wat_old' || wat.arrows || wat.off !== 'k_s_wat') bad('Ser Wat does not ride with the old shield'); if (!iso || iso.kit !== 'isolde_jack' || iso.body !== 'k_b_jack' || !(iso.max > iso.base * 1.1) || !iso.fem) bad('Ser Isolde does not ride in the padded jack with more health: ' + JSON.stringify(iso)); }
  }
  if (/f/.test(parts)) { console.log('== f. day 12: tapped straight through');
    await day12(); await toArmoury(); const want = await p.evaluate(() => ({ king: Wardrobe.rideId(), kits: Object.fromEntries(Squad.ROSTER.map(r => [r.id, Squad.kitOf(r.id)])) })); let n = 0;
    for (let i = 0; i < 6; i++) { const a = await p.evaluate(() => Prep.state()); if (a.step !== 'weapons' && a.step !== 'squad') break; n++; console.log('  ' + a.step + (a.gear ? ' / ' + a.gear : '') + ' → ' + await tapEl('#prep .pbot button[data-id="ok"]')); await wait(1000); }
    if (n < 3 || n > 4) bad('straight through the armoury took ' + n + ' taps');
    if (await toRide()) { await tapEl('#prep .pbot button[data-id="ok"]'); const r = await rideState(); console.log('  the ride: ' + JSON.stringify(r)); await shot('f1-ride-defaults');
      if (r.king !== (await p.evaluate(id => Wardrobe.outfit(id).look.body, want.king))) bad('straight through: the king is not in his newest battle dress'); if (!r.kn.length) bad('straight through: nobody rides with him');
      for (const k of r.kn) { if (k.kit !== want.kits[k.id]) bad('straight through: ' + k.id + ' rides in ' + k.kit + ', not ' + want.kits[k.id]); if (!k.body) bad('straight through: ' + k.id + ' has no look'); }
      console.log('  defaults: the king in ' + want.king + '; ' + r.kn.map(k => k.id + ' in ' + k.kit).join(', ')); }
  }

  console.log('\n' + (problems.length ? problems.length + ' problem(s):\n' + problems.map(m => '  - ' + m).join('\n') : 'no problems') + ' · page errors ' + ne);
  await b.close(); process.exit(problems.length || ne ? 1 : 0);
})();
