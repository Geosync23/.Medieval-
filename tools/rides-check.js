// Checks the month's rides (hd/js/story_rides.js, global Rides) and the refitted writing (hd/js/story_refit.js, global Refit).
//   Usage: node tools/rides-check.js [outdir] [--data]
// The first part needs no browser.  It reads the data files in a bare sandbox and checks:
//   every day 1..31 that is not a battle day (7, 14, 21, 28) has a ride, and no battle day has one;
//   every mission exists in adventure.js, or is marked NEW with an outline and a fallback mission that does exist;
//   every speaker is somebody: the household roster, a guest of the stories files, or a guest the two files declare;
//   the bubble rule (190 characters, no quotation marks) for every line of every brief, way, debrief and sitting;
//   the sittings: ids do not collide with the stories files' own, four spoken rows or more beside the answers, one choice of two answers or more,
//   known manners, everyone who speaks is in the cast, days do not run backwards in an arc, places exist, no Ambrose
//   after day 27; a refitted thread exists in talk_threads_*.js and has that many visits;
//   links resolve: arcs to Stories arcs, scenes to GameData.SCENES, flags to a flag some other file sets, next to a ride;
//   the mutters are short.
// The second part (skipped with --data, or when the page has no Phase) opens hd/king.html at 390x844 and checks that the
// page loads both files without errors, Stories.check() has nothing to say about them, Phase asks Rides for the brief and
// the debrief, one brief is played through as bubbles by taps, one refit sitting is on offer and one thread is cut and played.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), JS = ROOT + '/hd/js/', out = process.argv.slice(2).find(a => a[0] !== '-') || '.', dataOnly = process.argv.indexOf('--data') >= 0;
const bad = [], note = [], say = m => { bad.push(m); console.log('  !! ' + m); };
const read = f => fs.readFileSync(JS + f, 'utf8'), exists = f => fs.existsSync(JS + f);

/* ---------------------------------------------------------------- the data ---------------------------------------------------------------- */
const Rides = require(JS + 'story_rides.js'), Refit = require(JS + 'story_refit.js');
const BATTLE = { 7: 1, 14: 1, 21: 1, 28: 1 }, MAX = 190, TONES = ['warm', 'wry', 'blunt', 'just', 'hard', 'kind', 'fair', 'stern', 'shrewd', 'soldierly'];

// adventure.js and the court's data, in a sandbox
function sandbox() { const sb = { console: { log() { }, warn() { }, error() { } }, performance: { now: () => 0 }, location: { hash: '' }, addEventListener() { }, setTimeout() { }, localStorage: { getItem() { return null; }, setItem() { } },
  document: { getElementById: () => null, addEventListener() { }, readyState: 'loading', querySelector: () => null }, E: { h2: () => 0 }, AdvZones: new Proxy({}, { get: () => ({}) }) }; sb.window = sb; sb.globalThis = sb; vm.createContext(sb); return sb; }
const run = (sb, f, tail) => { try { vm.runInContext(read(f) + (tail || ''), sb, { filename: f }); return true; } catch (e) { note.push('could not read ' + f + ' in the sandbox: ' + e.message); return false; } };
const A = sandbox(); A.Game = { S: { flags: {}, seen: {}, day: 1 }, on() { }, hook() { } }; run(A, 'game_data.js', ';this.GameData=GameData;');  run(A, 'adventure.js', ';this.Adventure=Adventure;');
const missions = {}; for (const m of (A.Adventure && A.Adventure.missions) || []) missions[m.id] = m;
const SCENES = (A.GameData && A.GameData.SCENES) || {};
// the stories files, without and then with the refit
function stories(withRefit) { const sb = sandbox(); sb.GameUI = { hook() { }, scene() { }, lines() { } }; sb.Game = { S: { flags: {}, seen: {} } };
  if (!exists('game_stories.js') || !run(sb, 'game_stories.js', ';this.Stories=Stories;')) return null;
  for (const f of fs.readdirSync(JS).filter(f => /^story_/.test(f) && f !== 'story_rides.js' && f !== 'story_refit.js').sort()) run(sb, f);
  if (withRefit) { run(sb, 'story_rides.js'); run(sb, 'story_refit.js'); } return sb.Stories; }
const S0 = stories(false), S1 = stories(true);
// the roster
const roster = {}; { const src = read('game_staff.js'); src.replace(/who\('([^']+)'/g, (q, n) => { roster[n] = 1; }); src.replace(/'([A-Z][a-z]+ [A-Z][a-z]+)'/g, (q, n) => { roster[n] = 1; }); }
const known = n => n === 'The King' || n === 'Princess Ada' || !!roster[n] || !!(S1 && S1.EXTRA[n]) || !!Rides.CAST[n] || !!Refit.CAST[n];
const allJs = fs.readdirSync(JS).filter(f => /\.js$/.test(f) && f !== 'story_rides.js' && f !== 'story_refit.js').map(f => read(f)).join('\n');
const line = (id, who, t, narr) => { if (!who && !narr) say(id + ': a line with no speaker'); if (who && !known(who)) say(id + ': nobody called ' + who); if (!t) say(id + ': an empty line'); else { if (t.length > MAX) say(id + ': ' + t.length + ' characters: ' + t.slice(0, 50)); if (/["“”]/.test(t)) say(id + ': a quotation mark: ' + t.slice(0, 50)); } };

console.log('== the rides');
let nLines = 0; const rides = Rides.all();
for (let d = 1; d <= 31; d++) { const r = Rides.forDay(d); if (BATTLE[d]) { if (r) say('day ' + d + ': a ride on a battle day'); } else if (!r) say('day ' + d + ': no ride'); }
for (const p of Rides.check()) say(p);
const every = rides.concat((Rides.ALT || []).map(id => Rides.alt(id)).filter(Boolean));
for (const r of every) { const id = 'day ' + r.day + ' ' + r.mission;
  if (Object.keys(missions).length) { if (r.isNew) { if (missions[r.mission]) note.push(id + ': marked NEW but adventure.js now has it'); if (!r.outline || !r.outline.stretches || !r.outline.stretches.length) say(id + ': NEW with no outline'); if (!missions[r.fallback]) say(id + ': the fallback ' + r.fallback + ' is not in adventure.js'); }
    else if (!missions[r.mission]) say(id + ': no such mission in adventure.js'); }
  for (const k of ['brief', 'way', 'won', 'lost']) for (const x of r.rows[k]) { nLines++; line(id + ' ' + k, k === 'way' && x.who === 'party' ? r.lead : x.who, x.text); for (const o of x.ops || []) { nLines++; line(id + ' ' + k + ' (reply)', o.who, o.reply); } }
  for (const n in r.rows.rode) for (const x of r.rows.rode[n]) { nLines++; line(id + ' rode ' + n, x.who, x.text); }
  if (r.lead && !known(r.lead)) say(id + ': led by nobody called ' + r.lead);
  const L = r.links || {};
  for (const a of L.arcs || []) if (S1 && !S1.ARCS[a]) say(id + ': links to an arc that does not exist: ' + a);
  for (const s of L.scenes || []) if (!SCENES[s] && allJs.indexOf('\'' + s + '\'') < 0 && allJs.indexOf(s + ':') < 0) say(id + ': links to a scene that does not exist: ' + s);
  for (const f of L.flags || []) if (allJs.indexOf(f) < 0) say(id + ': links to a flag nothing sets: ' + f);
  if (L.next && !Rides.forMission(L.next) && !missions[L.next] && !(typeof L.next === 'number' && Rides.forDay(L.next))) say(id + ': next is not a ride: ' + L.next);
}
for (const k in Rides.SPARE || {}) if (Object.keys(missions).length && !missions[k]) say('spare ride ' + k + ' is not in adventure.js');
{ const used = {}; for (const r of rides) used[r.isNew ? r.fallback : r.mission] = 1; for (const id of Rides.ALT || []) used[id] = 1; const loose = Object.keys(missions).filter(k => !used[k] && !(Rides.SPARE || {})[k]); if (loose.length) note.push('missions in adventure.js with no day and no ruling: ' + loose.join(', ')); }
console.log('   ' + rides.length + ' rides (' + rides.filter(r => r.isNew).length + ' new), ' + nLines + ' lines; ' + Object.keys(missions).length + ' missions in adventure.js');

console.log('== the refit');
let nSit = 0, nRows = 0; const threads = {}; for (const f of fs.readdirSync(JS).filter(f => /^talk_threads/.test(f))) { let cur = null; for (const ln of read(f).split('\n')) { const m = /^Talk\.thread\('([^']+)'/.exec(ln); if (m) { cur = m[1]; threads[cur] = 0; } else if (cur && /^@\s*\d+/.test(ln)) threads[cur]++; } }
const ids = {}; if (!S0 || !S1) note.push('the stories files could not be read: the sittings were not checked against them');
for (const a of Refit.ARCS) { let f = 0; const own = S1 && S1.ARCS[a.arc];
  if (S0 && S0.ARCS[a.arc] && a.arc.indexOf('rf_') === 0) say('arc ' + a.arc + ' collides with an arc of the stories files');
  if (S0 && a.arc.indexOf('rf_') !== 0) { if (!S0.ARCS[a.arc]) say('arc ' + a.arc + ' is not an arc of the stories files'); else f = Math.max.apply(null, S0.ARCS[a.arc].sits.map(s => s.from)); }
  if (S0 && a.arc.indexOf('rf_') === 0 && a.who && Object.keys(S0.ARCS).some(k => S0.ARCS[k].tier !== 'activity' && S0.ARCS[k].who === a.who)) say('arc ' + a.arc + ': ' + a.who + ' already has an arc in the stories files');
  for (const s of a.sits) { nSit++; const id = s.id;
    if (id.indexOf('rf_') !== 0) say(id + ': the id does not begin rf_'); if (ids[id]) say(id + ': twice'); ids[id] = 1; if (S0 && S0.SITS[id]) say(id + ': collides with a sitting of the stories files');
    if (!s.blurb) say(id + ': no blurb'); if (!s.title) say(id + ': no title'); if (s.from < f) say(id + ': opens (day ' + s.from + ') before the sitting ahead of it'); f = s.from; if (s.until && s.until < s.from) say(id + ': closes before it opens');
    if (S1 && !S1.PLACES[s.where]) say(id + ': no such place ' + s.where);
    const who = s.who || [], rows = S1 ? S1.parse(s.lines, id) : []; if (S1) { nRows += rows.length; const written = rows.reduce((n, r) => n + 1 + (r.ops ? r.ops.length : 0), 0); if (written < 6 || rows.length < 4) say(id + ': only ' + rows.length + ' rows'); if (rows.filter(r => r.ops).length !== 1) say(id + ': ' + rows.filter(r => r.ops).length + ' choices (one is wanted)'); }
    for (const n of who) if (!known(n)) say(id + ': nobody called ' + n);
    if (who.indexOf('Ambrose Thistlewood') >= 0 && !(s.until < 28)) say(id + ': Ambrose is in it and it may be taken after day 27');
    for (const r of rows) { line(id, r.who, r.text, true); if (r.who && r.who !== 'The King' && who.indexOf(r.who) < 0) say(id + ': ' + r.who + ' speaks but is not in the cast');
      if (r.ops) { if (r.ops.length < 2) say(id + ': one answer only'); for (const o of r.ops) { nRows++; line(id + ' (reply)', o.who, o.reply); if (o.who && who.indexOf(o.who) < 0) say(id + ': ' + o.who + ' answers but is not in the cast'); if (!o.t || o.t.length > 90) say(id + ': an answer is missing or too long: ' + (o.t || '').slice(0, 40)); if (/["“”]/.test(o.t || '')) say(id + ': a quotation mark in an answer'); if (TONES.indexOf(o.tone) < 0) say(id + ': unknown manner ' + o.tone); } } }
    if (s.th) { if (!(s.th[0] in threads)) say(id + ': retells a thread that does not exist: ' + s.th[0]); else if (s.th[1] >= threads[s.th[0]]) say(id + ': the thread ' + s.th[0] + ' has no visit ' + (s.th[1] + 1)); }
    if (own && !S1.SITS[id]) say(id + ': was not taken by Stories.add'); } }
for (const k in Refit.COVERED) { if (!(k in threads)) say('COVERED names a thread that does not exist: ' + k); if (S1 && !S1.ARCS[Refit.COVERED[k]]) say('COVERED: ' + k + ' is said to be told by an arc that does not exist: ' + Refit.COVERED[k]); }
let nMut = 0; for (const k in Refit.MUTTERS) { if (!/^(town|house|guard|servant|monk|knight|court|family)$/.test(k) && !roster[k]) say('mutters for nobody called ' + k);
  for (const ln of Refit.MUTTERS[k].split('\n')) { if (!ln.trim()) continue; nMut++; const m = /^([^|]*)\|\s+(.*)$/.exec(ln.trim()); if (!m) { say('a mutter that cannot be read: ' + ln); continue; } if (m[2].length >= 50) say('a mutter of ' + m[2].length + ' characters: ' + m[2]); if (/["“”]/.test(m[2])) say('a quotation mark in a mutter: ' + m[2]);
    const d = /^d=(\d+)$/.exec(m[1].trim()); if (!d) say('a mutter with no day: ' + ln); else if (!Rides.forDay(+d[1] - 1)) say('a mutter on day ' + d[1] + ', but there was no ride the day before'); } }
{ // (a few words of description between two speeches are dropped: "She breathes.")
  const pcs = Refit.pieces('Bess has a letter in her hand. "It is from my boy." She breathes.'); if (pcs.length !== 2 || !pcs[0].panel || pcs[1].panel || pcs[1].say !== 'It is from my boy.') say('Refit.pieces does not cut speech from description'); if (Refit.chop(new Array(40).join('A long sentence here. ')).some(c => c.length > MAX)) say('Refit.chop leaves a piece over ' + MAX); }
const garrick = Refit.ARCS.reduce((n, a) => n + a.sits.filter(s => (s.who || []).indexOf('Hale Garrick') >= 0).length, 0);
console.log('   ' + Refit.ARCS.length + ' arcs, ' + nSit + ' sittings (' + Object.keys(Refit.FROM).length + ' retell a thread visit; Hale Garrick is in ' + garrick + '), ' + nRows + ' lines, ' + nMut + ' mutters; ' + Object.keys(threads).length + ' threads in talk_threads_*.js');
for (const n of note) console.log('   note: ' + n);

/* ---------------------------------------------------------------- the page ---------------------------------------------------------------- */
(async () => {
  if (dataOnly) return finish();
  let chromium; try { chromium = require('playwright').chromium; } catch (e) { console.log('== the page: playwright is not installed, skipped'); return finish(); }
  console.log('== the page (390x844)');
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true })).newPage(); let errs = 0;
  p.on('pageerror', e => { errs++; say('page error: ' + e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim()); });
  await p.addInitScript(() => { try { localStorage.clear(); } catch (e) { } window.COURT_PLAIN = 1; });
  await p.goto('file://' + ROOT + '/hd/king.html'); await p.waitForFunction(() => window.__cs && typeof Game !== 'undefined' && Game.S, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  const have = await p.evaluate(() => ({ rides: typeof Rides !== 'undefined', refit: typeof Refit !== 'undefined', stories: typeof Stories !== 'undefined', phase: typeof Phase !== 'undefined', talk: typeof Talk !== 'undefined' }));
  console.log('   loaded: ' + JSON.stringify(have));
  if (!have.rides) say('king.html does not load story_rides.js'); if (!have.refit) say('king.html does not load story_refit.js');
  if (!have.phase || !have.rides) { console.log('   no Phase on the page: the rest is skipped'); await b.close(); return finish(); }
  if (have.stories) { const probs = await p.evaluate(() => Stories.check()); const mine = probs.filter(q => /^rf_|^brief:|^debrief:/.test(q)); for (const q of mine) say('Stories.check: ' + q); console.log('   Stories.check(): ' + probs.length + ' remarks, ' + mine.length + ' about this work' + (probs.length - mine.length ? ' (others: ' + probs.filter(q => mine.indexOf(q) < 0).slice(0, 4).join(' | ') + ')' : ''));
    const taken = await p.evaluate(() => Refit.sittings().filter(s => !Stories.SITS[s.id]).map(s => s.id)); if (taken.length) say('sittings not in Stories: ' + taken.join(', ')); }
  // what Phase is told, day by day (no scene is opened)
  const told = await p.evaluate(() => { const out = []; for (let d = 1; d <= 31; d++) { const r = Rides.forDay(d); if (!r) continue; let br = null, de = null, lost = null; try { Game.S.day = d; br = Rides.phaseBrief(d); de = Rides.phaseDebrief(d, { mission: Rides.missionFor(d), outcome: 'success' }); lost = Rides.phaseDebrief(d, { mission: Rides.missionFor(d), outcome: 'failure' }); } catch (e) { out.push({ d, err: e.message }); continue; }
    out.push({ d, m: Rides.missionFor(d), has: !!(Adventure.missions || []).find(x => x.id === Rides.missionFor(d)), br: br ? (br.run ? 'run' : 'lines') : null, de: de ? (de.run ? 'run' : 'lines') : null, lost: lost ? (lost.run ? 'run' : 'lines') : null, bm: br && br.mission }); } Game.S.day = 1; return out; });
  for (const t of told) { if (t.err) { say('day ' + t.d + ': ' + t.err); continue; } if (!t.has) say('day ' + t.d + ': the page has no mission ' + t.m); if (t.d === 1) { if (t.br) say('day 1: Rides gives a brief (day 1 must not change)'); continue; } if (!t.br) say('day ' + t.d + ': no brief for Phase'); if (!t.de || !t.lost) say('day ' + t.d + ': no debrief for Phase'); if (t.br && t.bm !== t.m) say('day ' + t.d + ': the brief names ' + t.bm + ', not ' + t.m); }
  console.log('   Phase is answered on ' + told.filter(t => t.br).length + ' days (brief) and ' + told.filter(t => t.de).length + ' (debrief); as bubbles on ' + told.filter(t => t.br === 'run').length);
  // play one brief by taps: day 3
  const fin = () => p.evaluate(() => window.__rc_done);
  const tapThrough = async (label, max, shot) => { let n = 0, bub = 0, panel = 0, choices = 0; const seen = [];
    for (; n < (max || 60); n++) { await p.waitForTimeout(420); const s = await p.evaluate(() => { const sc = document.getElementById('scene'), cls = sc ? sc.className : '', on = document.body.classList.contains('inscene'), bub = /\b(gone|pick)\b/.test(cls), ops = [...document.querySelectorAll('#scene .sop')].filter(e => e.getClientRects().length && !/\bgo\b/.test(e.className));
        const w = [...document.querySelectorAll('.wtext')].filter(e => e.getClientRects().length).pop(), tx = bub ? (w ? w.textContent.trim() : '') : sc ? sc.textContent.trim() : ''; return { open: on, on, bub, ops: ops.length, tx: tx.slice(0, 80), w: innerWidth, h: innerHeight }; });
      if (!s.on) { if (n > 2 || await fin()) break; continue; } if (s.tx && seen[seen.length - 1] !== s.tx) { seen.push(s.tx); if (shot && seen.length === 3) await p.screenshot({ path: out + '/' + shot }); if (s.bub) bub++; else panel++; }
      if (s.ops) { choices++; await p.evaluate(() => { const o = [...document.querySelectorAll('#scene .sop')].filter(e => e.getClientRects().length)[0]; o.click(); }); } else await p.touchscreen.tap(s.w / 2, s.h * 0.62); }
    console.log('   ' + label + ': ' + seen.length + ' lines (' + bub + ' as bubbles, ' + panel + ' in the panel), ' + choices + ' choices, ' + n + ' taps'); return { n, bub, panel, choices, seen }; };
  await p.evaluate(() => { Game.S.day = 3; window.__rc_done = null; const b = Rides.phaseBrief(3); if (b.run) b.run(ok => { window.__rc_done = 'brief'; }); else GameUI.lines(null, b.lines, () => { window.__rc_done = 'brief'; }); });
  let r = await tapThrough('the brief of day 3', 40, 'rides-brief3.png'); if (r.seen.length < 4) say('the brief of day 3 showed ' + r.seen.length + ' lines'); if (await fin() !== 'brief') say('the brief of day 3 did not finish');
  await p.evaluate(() => { window.__rc_done = null; const b = Rides.phaseDebrief(3, { mission: Rides.missionFor(3), outcome: 'success' }); if (b.run) b.run(ok => { window.__rc_done = 'debrief'; }); else GameUI.lines(null, b.lines, () => { window.__rc_done = 'debrief'; }); });
  r = await tapThrough('the debrief of day 3', 50); if (r.seen.length < 4) say('the debrief of day 3 showed ' + r.seen.length + ' lines'); if (!r.choices) say('the debrief of day 3 had no choice of manner'); if (await fin() !== 'debrief') say('the debrief of day 3 did not finish');
  // a refit sitting on offer; a thread cut into bubbles
  if (have.stories && have.refit) { const off = await p.evaluate(() => { const out = {}, q = (Game.S.stories = Game.S.stories || { done: {}, last: {}, ev: {} }); q.done = q.done || {}; q.last = q.last || {};
      // a month in which the king takes every story offered him, two free periods a day
      for (let d = 2; d <= 31; d++) { Game.S.day = d; for (const per of ['freeA', 'freeB']) { let list = []; try { list = Stories.offers(per, d) || []; } catch (e) { out.err = e.message; } for (const o of list) { if (o.tier === 'activity' || o.tier === 'event') continue; q.done[o.id] = d; if (o.arc) q.last[o.arc] = d; if (/^rf_/.test(o.id)) (out[d] = out[d] || []).push(o.id); } } }
      Game.S.stories = { done: {}, last: {}, ev: {} }; Game.S.day = 1; return out; });
    if (off.err) say('Stories.offers: ' + off.err); const all = [].concat.apply([], Object.keys(off).filter(k => k !== 'err').map(k => off[k])); console.log('   a month taking every story offered: ' + all.length + ' of ' + Refit.sittings().length + ' refit sittings come up (' + all.join(' ') + ')'); if (all.length < 10) say('refit sittings hardly ever come up: ' + all.length); const never = Refit.sittings().map(x => x.id).filter(x => all.indexOf(x) < 0); if (never.length) note.push('passed over in that month: ' + never.join(' ')), console.log('   passed over: ' + never.join(' ')); }
  if (have.talk && have.refit) { const th = await p.evaluate(() => { Game.S.day = 9; window.__rc_done = null; const list = Talk.threads({}).filter(t => !t.town); const mine = Refit.offers('freeA', 9); const any = list[0]; let cutOk = null; if (any) { const tree = Talk.tree(any.who, {}); if (tree) { const c = Refit.cut(tree); const ks = Object.keys(c.nodes); cutOk = { who: any.who, key: any.key, n: ks.length, long: ks.filter(k => !c.nodes[k].mode && (String(c.nodes[k].say).length > 190 || /"/.test(c.nodes[k].say))).length, ops: ks.filter(k => c.nodes[k].options).length }; GameUI.scene(null, () => { window.__rc_done = 'thread'; }, c); } } return { due: list.length, offer: mine.map(o => o.id), cutOk }; });
    console.log('   threads due on day 9: ' + th.due + '; offered by Refit: ' + (th.offer.join(', ') || 'none') + '; cut: ' + JSON.stringify(th.cutOk));
    if (th.cutOk) { if (th.cutOk.long) say('a cut thread has ' + th.cutOk.long + ' bubbles that break the rule'); if (!th.cutOk.ops) say('a cut thread lost its choice'); r = await tapThrough('the thread ' + th.cutOk.key + ', cut', 40, 'rides-thread.png'); if (await fin() !== 'thread') say('the cut thread did not finish'); if (!r.choices) say('the cut thread offered no choice'); } else note.push('no household thread was due on day 9 in a fresh save: the cut was not played'); }
  if (errs) console.log('   ' + errs + ' page errors');
  await b.close(); finish();
})();
function finish() { console.log(bad.length ? '\n' + bad.length + ' PROBLEMS' : '\nrides-check: clean'); process.exit(bad.length ? 1 : 0); }
