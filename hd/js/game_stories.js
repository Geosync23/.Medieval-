'use strict';
/*
 * game_stories.js — the stories told in the world (docs/DESIGN.md section 21.2; global `Stories`).
 * Load after game_ui.js, game_staff.js and game_advisor.js (and after game_phase.js when it exists). The writing is in
 * story_family.js, story_people.js, story_plots.js, story_events.js, story_main.js and story_night.js.
 *
 * A SITTING is a short scene with one or two people at a place: the king walks there, they are waiting, a dozen
 * bubbles, one choice of manner.  Sittings belong to ARCS (the Queen, Tam, the smith, the weir...) and are taken in order,
 * one of an arc a day, at the player's pace.  An EVENT dresses a place, puts a cast in it and lets the king talk to each.
 *
 *   Stories.arc(id, { tier: 'family'|'people'|'plot'|'activity', title, who, about })
 *   Stories.sit({ id, arc, title, blurb, who: [names], where: place, to: place (walks), seats: { name: staff place },
 *                 period: 'freeA'|'freeB'|'night'|'any', from: day, until: day (after it the sitting is passed over), after: [ids | 'flag:x' | 'seen:case'],
 *                 kind: 'walk'|'sit'|'stand'|'teach'|'read', lines: `...`, fx, flags, then(), repeat })
 *   Stories.event({ id, day, period, title, blurb, area, at: [x, y, z], open: `...`, close: `...`, dress: [...],
 *                   cast: [{ who, at: [x, y, z], lines: `...` }], crowd: n, fx, flags })
 *   Stories.briefFor(mission, { from, lines }), Stories.debriefFor(mission, { lines, fail }), Stories.council(n, { lines, after })
 *
 *   Stories.add(list)   for other files (story_refit.js and the like), before or after this file's own data: each item is
 *                       { arc: id, tier, title, who, about, sits: [sitting, ...] }   an arc with its sittings in order,
 *                       a sitting (it has `arc` and `lines`; joins the end of that arc), or an event (it has `cast`).
 *                       A sitting whose arc is not yet known makes it (give `tier`).  Order of sittings in an arc is the
 *                       order they are added in; `from` days must not go backwards.
 *   A sitting may name a mini-game to end in: `mini: 'archery'` (run through Minis.run(id, done) when game_minis.js is there).
 *   The per-ride briefs and debriefs belong to story_rides.js (global Rides); when it is loaded this file registers none.
 *
 *   Lines are written one to a row:   `E: Sit down, Edric.`       a bubble over the speaker (short names in WHO below)
 *                                     `-: The bell rings.`         narration, in the lower panel
 *                                     `G!: LOUDER!`                a loud bubble (Hale Garrick is always loud)
 *                                     `> warm | I am listening. | E: You do it so rarely.`    an answer of manner, and the reply
 *   Bubble rule (section 12): 190 characters at most and no quotation marks.
 *
 * For the other layers:
 *   Stories.offers(period, day) → [{ id, tier, title, who, where, blurb, run(done) }]   a curated handful, never the same
 *                                  person twice; tier is plot | family | people | event | activity.  Offers also carry
 *                                  `at` ({ area, x, y, z, label }: where the arrow should lead), `line`, `mini`, `supper`.
 *   Stories.run(id, done)        arms it: the people are brought to the place, the king walks there (Stories.target()
 *                                  is where), and it begins when he arrives.  done(true) when it has been played.
 *   Stories.target()             → { area, a, x, y, z, r, label } while one is armed and waiting for the king, else null
 *   Stories.cancel()             puts it back on offer
 *   Stories.brief(day, mission)  → { id, who, nodes, play(done) } or null; .play brings the speakers to the king first
 *   Stories.debrief(day, result, mission), Stories.council(n) and Stories.aftermath(n) likewise
 *   Stories.rideOf(day)          the ride this file's briefs assume for a day (the phase layer may name another)
 *   Stories.status()             arcs and where they stand;  Stories.check() → problems found in the data
 * Progress is in Game.S.stories = { done: { id: day }, last: { arc: day }, ev: { id: { name: 1 } } }.
 */
const Stories = (function () {
  const api = () => Castle.api, S = () => Game.S, UI = GameUI;
  const WHO = { K: 'The King', E: 'Queen Elinor', T: 'Prince Tam', W: 'Princess Wren', Ada: 'Princess Ada', O: 'Dame Ottilie', A: 'Ambrose Thistlewood',
    F: 'Lord Aldous Finch', Ga: 'Ser Humphrey Gault', C: 'Lady Sabine Crowe', An: 'Father Anselm', R: 'Master Lorcan Reed', Ro: 'Rowan Tuck', P: 'Pip',
    B: 'Ser Bryn Oakes', I: 'Ser Isolde Marrin', Wa: 'Ser Wat Dunmore', Co: 'Ser Corwin Hale', Pk: 'Master Godwin Pike', Br: 'Mistress Hilde Brask',
    Al: 'Alys Fenn', G: 'Hale Garrick', J: 'Joss Harrow', D: 'Dunstan Reeve', Gr: 'Greta Voss', M: 'Maud Kettle', H: 'Serjeant Hob Carter', Wi: 'Wilf',
    Pe: 'Old Perrin', Os: 'Brother Tam Oswin', Na: 'Nan Rudd', Cl: 'Clary', Gi: 'Gil Wainwright', To: 'Tobin', Ma: 'Marta', Je: 'Jess', Si: 'Simm Carter' };
  /* people who are not of the household: how they look when a story brings them in */
  const EXTRA = {};
  const extra = (name, look) => { EXTRA[name] = look || {}; };
  const ARCS = {}, AORD = [], SITS = {}, EVENTS = [], BRIEF = {}, DEBRIEF = {}, COUNCIL = {}, PLACES = {};
  const RIDE = { 1: 'orchard-boar', 2: 'wrens-fever', 3: 'matter-of-honour', 4: 'fold-wolves', 5: 'ford-toll', 6: 'wool-cart', 8: 'thanes-hunt', 9: 'tally-at-thornby', 10: 'saltmere-ford',
    11: 'night-watch', 12: 'survey-party', 13: 'quarry-brands', 15: 'thornby-burning', 16: 'princes-first-ride', 17: 'fen-column', 18: 'foragers', 19: 'granary', 20: 'league-champion',
    22: 'snow-on-greywall', 23: 'the-prince-and-the-boar', 24: 'tally-ledger', 25: 'wards-road', 26: 'back-to-back', 27: 'seized-grain', 29: 'royal-hart', 30: 'holt-at-the-ford' };
  const BATTLE = { 7: 1, 14: 2, 21: 3, 28: 4 }, AMB = 'Ambrose Thistlewood', BUB_MAX = 190;
  const st = () => { const s = S(); if (!s.stories) s.stories = { done: {}, last: {}, ev: {} }; const q = s.stories; q.done = q.done || {}; q.last = q.last || {}; q.ev = q.ev || {}; return q; };
  const full = k => WHO[k] || k;

  /* ---------------- the written form ---------------- */
  // `E: text` rows → [{ who, text, loud, ops: [{ tone, t, who, reply, flag }] }]
  function parse(src, id) {
    const out = []; if (Array.isArray(src)) return src;
    for (let row of String(src || '').split('\n')) { row = row.trim(); if (!row) continue;
      if (row[0] === '>') { const f = row.slice(1).split('|').map(q => q.trim()), last = out[out.length - 1]; if (!last) continue; const m = (f[2] || '').match(/^([A-Za-z' ]*?)(!?):\s*(.*)$/);
        (last.ops = last.ops || []).push({ tone: f[0], t: f[1], who: m ? full(m[1].trim()) : last.who, reply: m ? m[3] : f[2] || '', loud: !!(m && m[2]), flag: f[3] ? f[3].replace(/^!/, '') : null }); continue; }
      const m = row.match(/^([A-Za-z' -]*?)(!?):\s*(.*)$/); if (!m) { console.warn('Stories: cannot read a row of ' + id + ': ' + row); continue; }
      const who = m[1].trim() === '-' ? '' : full(m[1].trim()); out.push({ who, text: m[3], loud: !!m[2] || who === 'Hale Garrick' }); }
    return out;
  }
  // rows → a scene for GameUI.scene(null, done, def)
  function sceneOf(id, rows, figs) {
    const nodes = {}, key = i => i ? 'l' + i : 'start', at = n => (figs && figs[n]) || undefined;
    rows.forEach((r, i) => { const nx = i + 1 < rows.length ? key(i + 1) : undefined, n = { speaker: r.who, say: r.text, to: nx }; if (r.loud) n.loud = true; if (at(r.who)) n.at = at(r.who); if (!r.who) n.mode = 'panel';
      if (r.ops) n.options = r.ops.map(o => { const rn = { speaker: o.who, say: o.reply, to: nx }; if (o.loud || o.who === 'Hale Garrick') rn.loud = true; if (at(o.who)) rn.at = at(o.who); return { t: o.t, tone: o.tone, flags: o.flag ? [o.flag] : undefined, to: o.reply ? rn : nx, end: !o.reply && !nx }; });
      nodes[key(i)] = n; });
    return { id, who: (rows[0] && rows[0].who) || '', nodes };
  }

  /* ---------------- registering ---------------- */
  function arc(id, o) { ARCS[id] = Object.assign({ id, sits: [] }, o); AORD.push(id); return ARCS[id]; }
  function sit(o) { if (!ARCS[o.arc]) arc(o.arc, { tier: o.tier || 'people', title: o.title }); const a = ARCS[o.arc]; o.n = a.sits.length + 1; o.tier = o.tier || a.tier; o.period = o.period || 'any'; o.from = o.from || 2; o.kind = o.kind || 'stand';
    o.who = [].concat(o.who || a.who || []).filter(Boolean).map(full); if (o.seats) { const q = {}; for (const k in o.seats) q[full(k)] = o.seats[k]; o.seats = q; } o.rows = parse(o.lines, o.id); a.sits.push(o); SITS[o.id] = o; return o; }
  function event(o) { o.period = o.period || 'freeB'; o.tier = 'event'; o.openRows = parse(o.open, o.id); o.closeRows = parse(o.close, o.id); for (const c of o.cast) { c.who = full(c.who); c.rows = parse(c.lines, o.id + '/' + c.who); } o.who = o.cast.map(c => c.who); EVENTS.push(o); return o; }
  function add(list) { for (const o of [].concat(list || [])) { if (!o) continue; if (o.cast) event(o); else if (o.sits) { if (!ARCS[o.arc || o.id]) arc(o.arc || o.id, { tier: o.tier || 'people', title: o.title, who: o.who && full(o.who), about: o.about, until: o.until, repeat: o.repeat }); for (const s of o.sits) sit(Object.assign({ arc: o.arc || o.id }, s)); } else sit(o); } }
  const place = (k, a, x, y, z, to) => { PLACES[k] = { k, a, x, y, z: z || 0, to: to || null }; };
  function spot(w) {      // a place name, a staff place, or { area, x, y, z }
    if (!w) return null; if (typeof w === 'object') return { a: w.area || w.a, x: w.x, y: w.y, z: w.z || 0, to: w.to || null };
    if (PLACES[w]) return PLACES[w]; const P = typeof GameStaff !== 'undefined' && GameStaff.places[w]; return P ? { a: P.a, x: P.ax === undefined ? P.x : P.ax, y: P.ay === undefined ? P.y : P.ay, z: P.z, P } : null;
  }

  /* ---------------- what is on offer ---------------- */
  const has = (q, d) => { if (q.indexOf('flag:') === 0) return !!S().flags[q.slice(5)]; if (q.indexOf('seen:') === 0) return !!S().seen[q.slice(5)]; return !!d[q]; };
  const laidNow = (n, day) => { try { return typeof Squad !== 'undefined' && Squad.laid ? !!Squad.laid(n, day) : false; } catch (e) { return false; } };      // carried home from a ride: in bed until fit (game_squad.js)
  const alive = (n, day) => !(n === AMB && (day > 28 || (day === 28 && !!S().flags.battle4))) && !(n === 'Ser Bryn Oakes' && S().flags.bryn_fell) && !laidNow(n, day);
  function nextOf(a, period, day) {
    const q = st(), d = q.done; if (q.last[a.id] === day) return null;
    const live = x => x.from <= day && !(x.until && x.until < day) && (!x.when || x.when(S(), day));
    const past = x => !!(x.until && x.until < day);      // a sitting whose day has gone by is passed over: the tale goes on from the next
    let s = a.repeat ? a.sits.find(x => !d[x.id] && live(x)) : a.sits.find(x => !d[x.id] && !past(x)); if (!s && a.repeat) { const pool = a.sits.filter(live); s = pool.length ? pool[day % pool.length] : null; }
    if (!s || s.from > day || (s.until && s.until < day) || (a.until && a.until < day)) return null;
    if (period && !(s.period === period || (s.period === 'any' && period !== 'night'))) return null;
    if (s.after && !s.after.every(k => has(k, d) || (SITS[k] && past(SITS[k])))) return null; if (!s.who.every(n => alive(n, day))) return null; if (s.when && !s.when(S(), day)) return null;
    return s;
  }
  // an offer as game_phase.js wants it: `where` in plain words so that run(done) is called at once (the people must be in
  // the place before the king walks in), `at` the place for the arrow, `line` for the strip
  function offerOf(s) {
    const p = s.area ? { a: s.area, x: s.at[0], y: s.at[1], z: s.at[2] || 0 } : spot(s.where), an = p && Castle.areas[p.a] ? Castle.areas[p.a].name : '';
    const at = p ? { area: p.a, a: p.a, x: p.x, y: p.y, z: p.z, r: s.cast ? 3 : 1.8, label: s.title } : null;
    return { id: s.id, tier: s.tier, title: s.title, who: (s.who || []).slice(), where: an, at, place: at, line: s.title + (an ? ' · ' + an : ''), blurb: s.blurb || '', mini: s.mini || null, supper: !!s.supper, arc: s.arc || null, n: s.n || 0, of: s.arc ? ARCS[s.arc].sits.length : 0, run: done => run(s.id, done) };
  }
  function offers(period, day) {
    day = day || S().day; period = period || 'freeA'; const q = st(), out = [], busy = {}, quiet = BATTLE[day] && period !== 'night';
    const free = s => s.who.every(n => !busy[n]), take = s => { for (const n of s.who) busy[n] = 1; out.push(offerOf(s)); };
    if (quiet) return out;
    for (const e of EVENTS) if (e.day === day && e.period === period && !q.done[e.id]) { for (const c of e.cast) busy[c.who] = 1; out.push(offerOf(e)); }
    // within a tier: the story that opened most lately first (it is what the morning was about), then the others in turn,
    // least lately visited first, the turn moving on with the day and the period so that a list is never the same twice running
    const rot = (i, n) => (i * 7 + day * 3 + (period === 'freeB' ? 5 : 0)) % (n || 1);
    const cand = tier => { const all = AORD.map((id, i) => ({ a: ARCS[id], i })).filter(o => o.a.tier === tier), c = all.map(o => ({ s: nextOf(o.a, period, day), o })).filter(x => x.s);
      c.sort((x, y) => ((q.last[x.o.a.id] || 0) - (q.last[y.o.a.id] || 0)) || (rot(x.o.i, all.length + 1) - rot(y.o.i, all.length + 1)));
      if (tier === 'plot' && c.length > 1) { let f = 0; for (let k = 1; k < c.length; k++) if (c[k].s.from > c[f].s.from) f = k; if (day - c[f].s.from <= 1) c.unshift(c.splice(f, 1)[0]); }
      return c.map(x => x.s); };
    const add = (tier, max) => { let n = 0; for (const s of cand(tier)) { if (n >= max || out.length >= 5) break; if (free(s)) { take(s); n++; } } return n; };
    if (period === 'night') { add('family', 3); return out; }
    const hadEv = out.length; add('plot', hadEv ? 1 : 2); add('family', 1); add('people', 1);
    if (out.length < 4) add('family', 1); if (out.length < 4) add('people', 1); add('activity', out.length < 3 ? 3 - out.length : 1);
    return out;
  }

  /* ---------------- figures ---------------- */
  const rosterOf = n => { try { return GameStaff.roster.find(R => R.name === n) || null; } catch (e) { return null; } };
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) & 0xffff; return h; };
  function mkGuest(name, x, y, z) {
    const a = api(), R = rosterOf(name), L = R ? R.look : (EXTRA[name] || {}), o = { role: R ? R.role : L.role || 'villager', name, fem: !!L.fem, top: L.top, hat: L.hat || 0, apron: !!L.apron, at: [x, y, z] };
    const m = a.mkStaff(o, 0); m.p = a.look(o, R ? 61 + R.i * 3 : 300 + hash(name) % 500); m.p.name = name; if (L.child) m.p.child = true; if (L.hair) m.p.hair = L.hair; if (R) m.p.hatc &= ~1; if (L.ledger) m.p.ledger = true;
    m.ctl = true; m.canon = name; m.story = true; m.speed = R ? R.speed || 1.15 : 1.1; m.job = R ? R.job : L.job || ''; m.fixed = false; m.wait = 1e9; return m;
  }
  const face = (m, x, y) => { const d = Math.hypot(x - m.x, y - m.y); if (d > 0.05 && !m.p.lie) { m.p.fx = (x - m.x) / d; m.p.fy = (y - m.y) / d; } };
  const realOf = n => { try { return GameStaff.sprite(n); } catch (e) { return null; } };
  let ARM = null, GONE = [];      // the sitting or event in hand; figures walking off after one
  function bring(name, x, y, z, P) {      // a copy of the person at the place; the timetable's own figure, if it is on screen, steps out
    const a = api(), list = a.staff(), real = realOf(name); if (real && !real.story) { real.off = true; ARM.hidden.push(real); }
    const n = P ? [P.x, P.y, P.z] : a.nearest(x, y, z, 2.2) || [x, y, z], m = mkGuest(name, n[0], n[1], n[2]); m.x = n[0]; m.y = n[1]; m.z = n[2];
    if (P && P.sit !== undefined) { m.z = P.sit; m.p.sit = true; m.p.fx = P.fx; m.p.fy = P.fy; m.seat = P; }
    else if (P && P.lie !== undefined) { m.z = P.lie; m.p.lie = { hx: P.hx, hy: P.hy, roll: !!P.roll, c: 0x6a7a8a }; m.seat = P; }
    list.push(m); ARM.guests.push(m); ARM.list = list; ARM.fig[name] = m; return m;
  }
  // nobody of the household's own timetable shares a seat or a flagstone with a staged figure: two in one chair put the wrong one under the finger
  function clearSeats() { if (!ARM || !ARM.staged || !api() || !api().cur()) return; const list = api().staff();
    for (const m of list) { if (m.story || m.off) continue; if (ARM.guests.some(g => Math.hypot(g.x - m.x, g.y - m.y) < (ARM.ev && g.cast ? 1.0 : 0.55) && Math.abs(g.z - m.z) < 0.7)) { m.off = true; ARM.hidden.push(m); } } }      // (wider round an event's speakers: in the town a passer-by under the finger opens his own card, and the earlier listeners cannot be overruled from here)
  function unstage(walkOff) {
    if (!ARM) return; const list = ARM.list || [], K = api().K();
    for (const m of ARM.guests) { const i = list.indexOf(m), R = realOf(m.canon);
      if (walkOff && !m.seat && i >= 0 && api().cur() && list === api().staff()) { let b = null, bd = 1e9; for (const p of api().cur().portals) { const d = Math.hypot(p.x - m.x, p.y - m.y) + Math.abs(p.z - m.z) * 4; if (d < bd && d > 1.5) { bd = d; b = p; } }
        const n = b && api().nearest(b.x, b.y, b.z, 1.6), path = n && bd < 30 && api().findPath(m.x, m.y, n[0], n[1]); if (path && path.length && !(R && !R.story && Math.hypot(R.x - K.x, R.y - K.y) < 14)) { m.path = path; m.t = 14; GONE.push({ m, list }); continue; } }
      if (i >= 0) list.splice(i, 1); }
    for (const m of ARM.hidden) m.off = false; ARM.guests = []; ARM.hidden = []; ARM.fig = {}; ARM.staged = false; if (ARM.baked) unbake(ARM);
  }
  function stage() {
    const s = ARM.s, pl = ARM.pl, K = api().K(); ARM.staged = true; ARM.fig = {}; ARM.guests = []; ARM.hidden = [];
    if (ARM.ev) { bake(ARM); castOf(s).forEach((c, i) => { const P = c.seat && GameStaff.places[c.seat], t = i * (6.283 / s.cast.length) + (s.turn || 0.5), r = (s.ring || 2.7) + (i % 2) * 0.7, at = c.at || [pl.x + Math.cos(t) * r, pl.y + Math.sin(t) * r * 0.85, pl.z]; const m = bring(c.who, at[0], at[1], at[2] || 0, P); m.cast = c; if (c.face) face(m, c.face[0], c.face[1]); else face(m, pl.x, pl.y); });
      const an = ['Goodman Harl', 'Widow Sarn', 'Jem Alder', 'Old Wyn', 'Tibb Sedge', 'Goody Marsh', 'Sib Reeve', 'Hew Carter', 'Nell Dyer', 'Young Col', 'Annis Webb', 'Rob Thatcher'];
      for (let i = 0; i < (s.crowd || 0); i++) { const t = i * 2.4 + 0.7, r = 2.6 + (i % 4) * 1.1, n = api().nearest(pl.x + Math.cos(t) * r, pl.y + Math.sin(t) * r * 0.8, pl.z, 1.5); if (!n || Math.abs(n[2] - pl.z) > 0.5) continue;
        if (ARM.guests.some(g => Math.hypot(g.x - n[0], g.y - n[1]) < 0.7)) continue; const nm = an[i % an.length]; if (!EXTRA[nm]) EXTRA[nm] = { fem: i % 2 === 1 }; const m = bring(nm, n[0], n[1], n[2]); m.crowd = true; const o = ARM.guests[(i * 3) % Math.max(1, s.cast.length)]; face(m, o.x, o.y); }
      return; }
    s.who.forEach((name, i) => { if (name === 'Princess Ada') { const c = GameStaff.places['n2.cradle']; ARM.fig[name] = { x: 36.6, y: 5.3, z: c ? c.z - 0.5 : pl.z, p: { child: true, sit: true, fx: 0, fy: 1 }, fake: true }; return; }
      const sk = s.seats && s.seats[name], P = sk && GameStaff.places[sk], t = i * 2.1 + 0.4, m = bring(name, pl.x + Math.cos(t) * 0.95, pl.y + Math.sin(t) * 0.95, pl.z, P); if (!P) face(m, pl.x, pl.y); });
  }

  /* ---------------- running one ---------------- */
  const target = () => ARM && ARM.phase === 'go' ? { area: ARM.pl.a, a: ARM.pl.a, x: (ARM.near || ARM.pl).x, y: (ARM.near || ARM.pl).y, z: ARM.pl.z, r: ARM.ev ? 3 : 1.8, label: ARM.s.title } : null;
  const hasPhase = () => typeof Phase !== 'undefined';
  function guide() { const t = target(); if (!t || hasPhase()) return; try { if (typeof Advisor !== 'undefined' && Advisor.guide) Advisor.guide(t, { lead: true, quiet: true }); } catch (e) { console.error(e); } }
  function run(id, done) {
    const s = SITS[id] || EVENTS.find(e => e.id === id); if (!s) { if (done) done(false); return false; }
    cancel(); const ev = !!s.cast, pl = ev ? { a: s.area, x: s.at[0], y: s.at[1], z: s.at[2] || 0 } : spot(s.where); if (!pl || !(Castle.areas[pl.a])) { console.error('Stories: no place for ' + id); if (done) done(false); return false; }
    ARM = { s, ev, pl, done, phase: 'go', guests: [], hidden: [], fig: {}, staged: false, t: 0 }; guide(); tick(0); UI.hud(); return true;
  }
  function cancel() { if (!ARM) return; unstage(false); leaveBtn(false); ARM = null; }
  function finish(ok) {
    const A = ARM; if (!A) return; const s = A.s, q = st(), K = api().K(), day = S().day;
    if (K.p.sit && A.kseat) { const P = A.kseat, n = api().nearest(P.ax === undefined ? P.x : P.ax, P.ay === undefined ? P.y : P.ay, P.z, 1.9); K.p.sit = false; if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } }
    if (A.kapi && K.seated) api().rise(K);
    A.walk = null; for (const m of A.guests) m.p.moving = false; K.p.moving = false; leaveBtn(false);
    if (ok !== false) { q.done[s.id] = day; if (s.arc) q.last[s.arc] = day; Game.choose({ fx: s.fx || (A.ev ? { spirits: 4, commons: 1, xp: 5 } : { spirits: 2, xp: 3 }), flags: ['st_' + s.id].concat(s.flags || []) });
      const a = s.arc && ARCS[s.arc]; if (a && a.sits.every(x => q.done[x.id])) S().flags['arc_' + a.id] = true;
      // a personal thread that this arc tells (Refit.COVERED: thread key → arc) is heard as the arc is heard, so it is not offered twice
      try { if (a && typeof Refit !== 'undefined' && Refit.COVERED) for (const k in Refit.COVERED) if (Refit.COVERED[k] === a.id) { S().flags['tv_' + k + '_' + a.sits.indexOf(s)] = 1; if (S().flags['arc_' + a.id]) S().flags['th_' + k] = 1; } } catch (e) { console.error(e); } if (A.ev) S().seen['sev:' + s.id] = day; Game.save(); }
    unstage(true); ARM = null; UI.hud(); if (s.then && ok !== false) try { s.then(); } catch (e) { console.error(e); }
    if (s.mini && ok !== false && typeof Minis !== 'undefined' && Minis.run) { try { Minis.run(s.mini, () => { if (A.done) A.done(true); }); return; } catch (e) { console.error(e); } }
    if (A.done) A.done(ok !== false);
  }
  function begin() {
    const A = ARM, s = A.s, K = api().K(); A.phase = 'on'; K.path = null; K.hold = null; K.p.moving = false;
    if (A.ev) { A.phase = 'live'; const go = () => { if (ARM === A) leaveBtn(true); }; if (s.openRows.length) UI.scene(null, go, sceneOf(s.id, s.openRows, A.fig)); else go(); return; }
    const ks = s.seats && s.seats['The King'], KP = ks && GameStaff.places[ks]; if (KP && KP.sit !== undefined) { K.x = KP.x; K.y = KP.y; K.z = KP.sit; K.p.sit = true; K.p.fx = KP.fx; K.p.fy = KP.fy; A.kseat = KP; }
    else if ((s.kind === 'sit' || s.kind === 'read') && api().seatNear) { const g = A.guests[0], ok = q => q && q.kind !== 'sleep' && q.kind !== 'bathe' && Math.abs((q.z === undefined ? K.z : q.z) - K.z) < 0.6 ? q : null, q = ok(api().seatNear(K.x, K.y, 1.7, undefined, true)) || (g && ok(api().seatNear(g.x, g.y, 2, undefined, true))); if (q && api().seat(K, q)) A.kapi = true; }      // no place written for him: he takes the free seat beside them, if the furniture has one
    const first = A.guests[0];
    if (s.kind === 'walk' && first) { const to = spot(s.to) || (A.pl.to && { x: A.pl.to[0], y: A.pl.to[1], z: A.pl.to[2] }), n = to && api().nearest(to.x, to.y, to.z, 1.8), path = n && api().findPath(K.x, K.y, n[0], n[1]); if (path && path.length) A.walk = { path, t: performance.now(), wait: 1.2 }; }
    if (!s.rows.length) return finish(true);
    UI.scene(null, () => finish(true), sceneOf(s.id, s.rows, A.fig));
  }
  // the people at an event: a tap walks the king over and they speak
  function talk(m, across) {
    const A = ARM, c = m.cast, q = st(), K = api().K(); if (!A || !A.ev || A.phase !== 'live' || UI.isOpen()) return false;
    // a tap on somebody far off walks the king over first.  A guest on a bench or behind a table may have no floor beside him:
    // the king goes as near as the floor allows (tick), and they speak across the table (`across`); a tap never does nothing.
    if (!across && Math.hypot(K.x - m.x, K.y - m.y) > 2.6) { const n = api().nearest(m.x + (K.x > m.x ? 0.9 : -0.9), m.y + (K.y > m.y ? 0.6 : -0.6), K.z, 2.6), ok = !!n && Math.abs(n[2] - K.z) < 0.9 && api().walkTo(n[0], n[1], n[2]); A.want = m; A.wantT = ok ? 0 : 9; return true; }
    A.want = null; K.path = null; const told = (q.ev[A.s.id] = q.ev[A.s.id] || {}), again = told[c.who], rows = again ? [{ who: c.who, text: c.again || 'Go on, sire. There are others who want a word. I have had mine.', loud: c.who === 'Hale Garrick' }] : c.rows;
    told[c.who] = 1; UI.scene(null, () => { if (ARM !== A) return; if (castOf(A.s).every(x => told[x.who])) A.all = true; leaveBtn(true); }, sceneOf(A.s.id + ':' + c.who, rows, A.fig)); return true;      // (the button keeps count)
  }
  function leave() { const A = ARM; if (!A || !A.ev) return; leaveBtn(false); const end = () => finish(true); if (A.s.closeRows.length && Object.keys(st().ev[A.s.id] || {}).length) UI.scene(null, end, sceneOf(A.s.id + ':close', A.s.closeRows, A.fig)); else end(); }
  let btn = null, sitBtn = null;
  function leaveBtn(on) {
    if (!btn) { btn = document.createElement('button'); btn.id = 'stleave'; btn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:max(14px,env(safe-area-inset-bottom));z-index:6;display:none;font-size:13px;padding:10px 16px'; btn.onclick = e => { e.stopPropagation(); if (!UI.isOpen()) leave(); }; document.body.appendChild(btn); }
    // a supper in the hall: the king may take his own chair at the high table (and rises by the same button, or by walking off)
    if (!sitBtn) { sitBtn = document.createElement('button'); sitBtn.id = 'stsit'; sitBtn.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(14px,env(safe-area-inset-bottom)) + 46px);z-index:6;display:none;font-size:13px;padding:10px 16px';
      sitBtn.onclick = e => { e.stopPropagation(); if (UI.isOpen() || !ARM) return; const K = api().K(), P = GameStaff.places['w0.hk']; if (K.seated) api().rise(K); else if (P && api().seat) api().seat(K, P); }; document.body.appendChild(sitBtn);
      setInterval(() => { if (sitBtn.style.display !== 'none') sitBtn.textContent = api().K().seated ? 'Rise from the table' : 'Take your place at the high table'; }, 300); }
    { const P = on && ARM && ARM.ev && ARM.s.supper && api().seat && api().cur() && GameStaff.places['w0.hk'], K = api().K(); sitBtn.style.display = P && P.a === api().cur().id ? 'block' : 'none'; sitBtn.textContent = K.seated ? 'Rise from the table' : 'Take your place at the high table'; if (!on && K.seated && K.seated.spot === GameStaff.places['w0.hk']) api().rise(K); }
    btn.style.display = on && ARM && ARM.ev ? 'block' : 'none'; if (on && ARM) { const n = Object.keys(st().ev[ARM.s.id] || {}).length, of = castOf(ARM.s).length; const told = st().ev[ARM.s.id] || {}; if (!ARM.all && of && castOf(ARM.s).every(x => told[x.who])) ARM.all = true; btn.textContent = ARM.all ? 'That is everyone · go on' : 'Leave · spoken to ' + Math.min(n, of) + ' of ' + of; }
  }

  /* ---------------- each frame ---------------- */
  function tick(dt) {
    for (let i = GONE.length - 1; i >= 0; i--) { const g = GONE[i]; g.m.t -= dt; if (!g.m.path || g.m.t <= 0 || !api().cur() || g.list !== api().staff()) { const k = g.list.indexOf(g.m); if (k >= 0) g.list.splice(k, 1); GONE.splice(i, 1); } }
    if (!ARM || !api() || !api().cur() || api().busy()) return; const A = ARM, K = api().K();
    if (A.staged && (A.seatT = (A.seatT || 0) - dt) <= 0) { A.seatT = 0.7; clearSeats(); }
    if (api().cur().id !== A.pl.a) { if (A.staged) { unstage(false); if (A.phase !== 'go') { leaveBtn(false); A.phase = 'go'; } } return; }
    if (!A.staged) { stage(); if (A.ev) { const n = api().nearest(A.pl.x, A.pl.y, A.pl.z, 3); A.near = n && Math.abs(n[2] - A.pl.z) < 0.6 ? { x: n[0], y: n[1] } : null; } } for (const m of A.hidden) m.off = true;      // an event's centre may be a table: the king is sent to the nearest ground
    if (A.phase === 'go' && !UI.isOpen() && Math.abs(K.z - A.pl.z) < 1.3 && (Math.hypot(K.x - A.pl.x, K.y - A.pl.y) < (A.ev ? 4.5 : 2.1) || (A.ev && (A.near && Math.hypot(K.x - A.near.x, K.y - A.near.y) < 2.4 || A.guests.some(m => Math.hypot(K.x - m.x, K.y - m.y) < 2.4))))) begin();
    else if (A.phase === 'live' && A.want && !UI.isOpen()) { A.wantT = (A.wantT || 0) + dt; if (K.hold) A.want = null; else if (Math.hypot(K.x - A.want.x, K.y - A.want.y) < 2.2 || (A.wantT > 0.4 && !K.path)) talk(A.want, true); }      // arrived, or as near as he can get
    if (btn && A.ev) btn.style.visibility = UI.isOpen() ? 'hidden' : 'visible';
  }
  let lastT = 0;
  function draw(time) {
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000 || 0); lastT = now; const A = ARM;
    if (!A || !api() || !api().cur() || api().cur().id !== A.pl.a) return;
    for (const m of A.hidden) m.off = true; for (const m of A.guests) m.off = false;
    if (A.ev && A.staged) { rebake(A); glow(A, time); if (A.phase === 'live' && !UI.inScene()) marks(A, time); }
    const w = A.walk, K = api().K(); if (!w || !UI.inScene()) return;
    if (w.wait > 0) { w.wait -= dt; return; }
    const step = (m, tx, ty, sp) => { const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy); if (d < 0.03) { m.p.moving = false; return true; } const s = Math.min(d, sp * dt), nx = m.x + dx / d * s, ny = m.y + dy / d * s, z = api().zAt(nx, ny); if (z !== z || Math.abs(z - m.z) > 0.6) { m.p.moving = false; return true; } m.x = nx; m.y = ny; m.z += (z - m.z) * Math.min(1, dt * 14); m.p.fx = dx / d; m.p.fy = dy / d; m.p.moving = true; m.p.phase += dt * sp * 5; return false; };
    if (w.path.length) { const t = w.path[0]; if (step(K, t[0], t[1], 0.62)) w.path.shift(); if (!w.path.length) K.p.moving = false; }
    const ux = K.p.fx || 0, uy = K.p.fy || 0; A.guests.forEach((m, i) => { if (m.seat) return; const sd = i ? -0.75 : 0.75, bx = K.x - uy * sd - ux * 0.15 * i, by = K.y + ux * sd - uy * 0.15 * i, z = api().zAt(bx, by), okz = z === z && Math.abs(z - K.z) < 0.5, tx = okz ? bx : K.x - ux * 0.8, ty = okz ? by : K.y - uy * 0.8;
      if (Math.hypot(tx - m.x, ty - m.y) > 0.12) step(m, tx, ty, 0.8); else { m.p.moving = false; if (!w.path.length) face(m, K.x, K.y); else { m.p.fx = ux; m.p.fy = uy; } } });
    if (Castle.look && Castle.look.x !== undefined && first(A)) { const m = first(A), L = Castle.look; L.x += ((K.x + m.x) / 2 - L.x) * 0.2; L.y += ((K.y + m.y) / 2 - L.y) * 0.2; }
  }
  const castOf = s => s.cast.filter(c => !(c.unless && S().flags[c.unless]) && alive(c.who, S().day));
  const first = A => A.guests.find(m => !m.seat) || null;

  /* ---------------- dressing a place for an event ----------------
   * dress: [['table', x, y, w, d], ['bench', x, y, w, d], ['pole', x, y, h], ['lantern', x, y, z], ['bunting', x0, y0, x1, y1, z],
   *         ['stage', x, y, w, d], ['barrel', x, y], ['fire', x, y], ['garland', x0, y0, x1, y1, z], ['rug', x, y, w, d, colour]]
   * Solid things are drawn into the area's own picture and depth (and taken out again afterwards), so people pass
   * behind and in front of them properly; lights are added over the frame. */
  const rgb = (c, k) => { const r = Math.min(255, (c >> 16 & 255) * k) | 0, g = Math.min(255, (c >> 8 & 255) * k) | 0, b = Math.min(255, (c & 255) * k) | 0; return 0xff000000 | (b << 16) | (g << 8) | r; };
  const lum = () => { const L = E.light, v = (L.sun[0] + L.sun[1] + L.sun[2]) / 3 * 0.55 + (L.amb[0] + L.amb[1] + L.amb[2]) / 3 * 0.75; return Math.max(0.34, Math.min(1, v)); };
  function bake(A) {
    const s = A.s, W = E.W, H = E.H, base = E.base, dep = E.dep, undo = new Map(), k = lum(), warm = api().tod && api().tod() !== 'day';
    const plot = (x, y, z, c, dz) => { const ix = Math.round(E.sx(x, y)), iy = Math.round(E.sy(x, y, z)); if (ix < 0 || iy < 0 || ix >= W || iy >= H) return; const i = iy * W + ix, d = x + y + z + (dz || 0); if (dep[i] > d) return; if (!undo.has(i)) undo.set(i, [base[i], dep[i]]); base[i] = c; dep[i] = d; };
    const hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
    const box = (x, y, z, w, d, h, c, tex) => { const st = 0.025, sz = 0.02;
      for (let u = 0; u <= w; u += st) for (let v = 0; v <= d; v += st) plot(x + u, y + v, z + h, rgb(c, k * (tex ? 0.94 + 0.12 * hsh(Math.floor(u * 6), Math.floor(v * 40)) : 1) * 1.08));
      for (let v = 0; v <= d; v += st) for (let q = 0; q <= h; q += sz) plot(x + w, y + v, z + q, rgb(c, k * 0.8));
      for (let u = 0; u <= w; u += st) for (let q = 0; q <= h; q += sz) plot(x + u, y + d, z + q, rgb(c, k * 0.62)); };
    const line = (x0, y0, z0, x1, y1, z1, c, sag, fn) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 44); for (let i = 0; i <= n; i++) { const t = i / n, zz = z0 + (z1 - z0) * t - (sag || 0) * Math.sin(t * Math.PI); plot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, zz, c, 0.3); if (fn) fn(t, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, zz, i); } };
    const FLAG = [0xb8323a, 0xd9a83a, 0x3f6a8a, 0xe9dcb8, 0x4f7a48]; A.lights = []; A.blocks = [];
    for (const d of s.dress || []) { const t = d[0], z0 = d[t === 'lantern' ? 3 : t === 'bunting' || t === 'garland' ? 5 : 0] || 0, gz = A.pl.z;
      if (t === 'table') { const [, x, y, w, dd] = d; for (const [lx, ly] of [[0.05, 0.05], [w - 0.13, 0.05], [0.05, dd - 0.13], [w - 0.13, dd - 0.13]]) box(x + lx, y + ly, gz, 0.08, 0.08, 0.5, 0x5a3f28); box(x, y, gz + 0.5, w, dd, 0.07, 0xe6dcc0, 1);
        for (let i = 0; i < Math.floor(Math.max(w, dd) / 0.55); i++) { const u = w > dd ? 0.3 + i * 0.55 : w / 2 - 0.1, v = w > dd ? dd / 2 - 0.1 : 0.3 + i * 0.55, c = [0xb5532a, 0xd9a83a, 0x8a5a2c, 0x9a3a34, 0x7a9a4a][(i * 3 + (x | 0)) % 5]; box(x + u, y + v, gz + 0.57, 0.2, 0.2, i % 3 === 1 ? 0.2 : 0.07, c); }
        A.blocks.push([x, y, w, dd]); }
      else if (t === 'bench') { const [, x, y, w, dd] = d; box(x, y, gz, w, dd, 0.26, 0x6a4a30, 1); A.blocks.push([x, y, w, dd]); }
      else if (t === 'stage') { const [, x, y, w, dd] = d; box(x, y, gz, w, dd, 0.3, 0x7a5a3a, 1); box(x, y, gz + 0.3, w, 0.06, 1.7, 0x8a2a3a); A.blocks.push([x, y, w, dd]); }
      else if (t === 'rug') { const [, x, y, w, dd, c] = d; box(x, y, gz, w, dd, 0.02, c || 0x8a2a3a, 1); }
      else if (t === 'barrel') { const [, x, y] = d; box(x, y, gz, 0.42, 0.42, 0.55, 0x7a5232, 1); box(x - 0.01, y - 0.01, gz + 0.18, 0.44, 0.44, 0.04, 0x3a3a3e); A.blocks.push([x, y, 0.42, 0.42]); }
      else if (t === 'pole') { const [, x, y, h] = d; box(x, y, gz, 0.07, 0.07, h || 2.2, 0x5a4230); }
      else if (t === 'fire') { const [, x, y] = d; box(x - 0.3, y - 0.3, gz, 0.6, 0.6, 0.14, 0x4a4a4e); box(x - 0.16, y - 0.16, gz + 0.14, 0.32, 0.32, 0.22, 0xff9a3a); box(x - 0.08, y - 0.08, gz + 0.36, 0.16, 0.16, 0.2, 0xffe27a); A.lights.push([x, y, gz + 0.5, 74, 1]); A.blocks.push([x - 0.3, y - 0.3, 0.6, 0.6]); }
      else if (t === 'lantern') { const [, x, y, z] = d, zz = gz + (z || 1.9); if (d[4]) box(x, y, gz, 0.06, 0.06, (z || 1.9), 0x4a3a2e); const c = d[5] || 0xffd27a, kk = warm ? 1 / k : 1.25; box(x - 0.06, y - 0.06, zz, 0.18, 0.18, 0.2, c); plot(x + 0.03, y + 0.03, zz + 0.24, rgb(0x2a2228, 1), 0.2); for (let u = 0; u < 0.18; u += 0.02) plot(x - 0.06 + u, y + 0.12, zz + 0.2, rgb(c, kk * 0.9), 0.1); A.lights.push([x, y, zz + 0.1, 46, 0.8]); }
      else if (t === 'bunting' || t === 'garland') { const [, x0, y0, x1, y1] = d, zz = gz + (z0 || 2.2), g = t === 'garland';
        line(x0, y0, zz, x1, y1, zz, rgb(g ? 0x3f6a38 : 0x3a2a20, k), 0.28, (tt, x, y, z, i) => { if (g) { if (i % 3 === 0) { plot(x, y, z - 0.03, rgb(0x4f8a44, k), 0.3); plot(x, y, z + 0.03, rgb(0x5a9a4a, k), 0.3); } if (i % 16 === 8) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) plot(x + a * 0.02, y, z - 0.02 + b * 0.025, rgb([0xe9dcb8, 0xd98aa0, 0xd9a83a][(i >> 4) % 3], k * 1.05), 0.32); }
          else { const f = i % 14, c = rgb(FLAG[Math.floor(i / 14) % FLAG.length], k * 1.05); if (f < 9) for (let q = 0; q < (9 - f) * 0.028 + 0.02; q += 0.02) plot(x, y, z - 0.03 - q, c, 0.3); } }); }
    }
    // nothing walks through a table (window.__cs.nav is the area's own grid; the cells are given back afterwards)
    A.navUndo = null; try { const nav = window.__cs && window.__cs.nav && window.__cs.nav(), K = api().K(); if (nav && A.blocks.length) { const keep = [], bb = api().cur().bounds, R = Math.round(nav.gw / (bb[2] - bb[0])) || 4;
      // the dressing must never shut a door: every way in that reached the place before must reach it after, or the dressing is left to be walked through
      const ways = () => { const c = api().nearest(A.pl.x, A.pl.y, A.pl.z, 3); return (api().cur().portals || []).map(q => { const n = api().nearest(q.ex === undefined ? q.x : q.ex, q.ey === undefined ? q.y : q.ey, q.z || 0, 2); return !!(c && n && api().findPath(n[0], n[1], c[0], c[1])); }); }, w0 = ways();
      for (const b of A.blocks) for (let gy = Math.floor((b[1] - nav.y0) * R); gy <= Math.floor((b[1] + b[3] - nav.y0) * R); gy++) for (let gx = Math.floor((b[0] - nav.x0) * R); gx <= Math.floor((b[0] + b[2] - nav.x0) * R); gx++) { if (gx < 0 || gy < 0 || gx >= nav.gw || gy >= nav.gh) continue; const i = gy * nav.gw + gx, cx = (gx + 0.5) / R + nav.x0, cy = (gy + 0.5) / R + nav.y0; if (nav.z[i] !== nav.z[i] || Math.abs(nav.z[i] - A.pl.z) > 0.4 || Math.hypot(cx - K.x, cy - K.y) < 0.6) continue; keep.push([i, nav.z[i]]); nav.z[i] = NaN; }
      const w1 = ways(); A.cut = w0.some((v, i) => v && !w1[i]); if (A.cut) { for (const [i, z] of keep) nav.z[i] = z; keep.length = 0; console.warn('Stories: the dressing of ' + s.id + ' would shut a way in; it is left open'); }
      A.navUndo = { nav, keep }; } } catch (e) { console.error(e); }
    A.baked = { base, dep, undo, first: undo.size ? undo.keys().next().value : -1 }; A.bakedCol = A.baked.first >= 0 ? base[A.baked.first] : 0;
  }
  function unbake(A) { const b = A.baked; if (b) { for (const [i, o] of b.undo) { b.base[i] = o[0]; b.dep[i] = o[1]; } } if (A.navUndo) for (const [i, z] of A.navUndo.keep) A.navUndo.nav.z[i] = z; A.baked = null; A.navUndo = null; }
  function rebake(A) { const b = A.baked; if (b && b.base === E.base) return; A.baked = null; A.navUndo = null; bake(A); }      // the light changed and the area was drawn afresh
  function glow(A, time) {
    const f = E.frame, W = E.W, H = E.H; if (!f || !A.lights) return; const tod = api().tod ? api().tod() : 'day', pw = tod === 'day' ? 0.16 : tod === 'dusk' ? 0.42 : 0.6;
    A.lights.forEach((l, n) => { const cx = E.sx(l[0], l[1]), cy = E.sy(l[0], l[1], l[2]), R = l[3] * (1 + 0.05 * Math.sin(time * 5 + n * 1.7)), a0 = pw * l[4], x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W - 1, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R * 0.62)), y1 = Math.min(H - 1, Math.ceil(cy + R * 0.62));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = (x - cx) / R, dy = (y - cy) / (R * 0.62), d = dx * dx + dy * dy; if (d >= 1) continue; const a = (1 - d) * (1 - d) * a0 * (((x + y) & 1) ? 1 : 0.86), i = y * W + x, p = f[i];
        f[i] = 0xff000000 | (Math.min(255, (p >> 16 & 255) + 70 * a) << 16) | (Math.min(255, (p >> 8 & 255) + 150 * a) << 8) | Math.min(255, (p & 255) + 215 * a); } });
  }
  function marks(A, time) {      // a small gold mark over those not yet spoken to
    const f = E.frame, W = E.W, told = st().ev[A.s.id] || {}; if (!f) return;
    for (const m of A.guests) { if (!m.cast || told[m.cast.who]) continue; const cx = Math.round(E.sx(m.x, m.y)), cy = Math.round(E.sy(m.x, m.y, m.z + (m.p.sit ? 1.5 : 1.95)) - 2 * Math.sin(time * 3 + m.x));
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const a = Math.abs(dx) + Math.abs(dy); if (a > 3) continue; const i = (cy + dy) * W + cx + dx; if (i >= 0 && i < f.length) f[i] = a === 3 ? 0xff20151b : 0xff7ae2ff; } }
  }

  /* ---------------- the main plot's talk: briefs, debriefs, councils ---------------- */
  const briefFor = (mission, o) => { o.rows = parse(o.lines, 'brief:' + mission); BRIEF[mission] = o; };
  const debriefFor = (mission, o) => { o.rows = parse(o.lines, 'debrief:' + mission); o.failRows = parse(o.fail, 'debrief:' + mission); DEBRIEF[mission] = o; };
  const councilFor = (n, o) => { o.rows = parse(o.lines, 'council' + n); o.afterRows = parse(o.after, 'after' + n); COUNCIL[n] = o; };
  // the speakers come to the king: those of the household who are not close by step in beside him
  function gather(rows, done) {
    const a = api(), K = a.K(), names = [], figs = {}; for (const r of rows) for (const n of [r.who].concat((r.ops || []).map(o => o.who))) if (n && n !== 'The King' && names.indexOf(n) < 0 && alive(n, S().day)) names.push(n);
    const list = a.staff(), made = [], hid = [];
    names.forEach((n, i) => { const cur = list.find(m => !m.off && (m.canon === n || m.p.name === n)); if (cur && Math.hypot(cur.x - K.x, cur.y - K.y) < 7 && Math.abs(cur.z - K.z) < 1.5) { figs[n] = cur; return; }
      if (cur) { cur.off = true; hid.push(cur); } const t = -0.6 + i * 0.75, r = 1.5 + (i > 3 ? 0.9 : 0), p = a.nearest(K.x + Math.cos(t) * r, K.y + Math.sin(t) * r, K.z, 1.6); if (!p || Math.abs(p[2] - K.z) > 0.6) return; const m = mkGuest(n, p[0], p[1], p[2]); m.x = p[0]; m.y = p[1]; m.z = p[2]; face(m, K.x, K.y); list.push(m); made.push(m); figs[n] = m; });
    return { figs, end: () => { for (const m of made) { const i = list.indexOf(m); if (i >= 0) list.splice(i, 1); } for (const m of hid) m.off = false; if (done) done(true); } };
  }
  function talkOf(id, rows) { if (!rows || !rows.length) return null; const def = sceneOf(id, rows.filter(r => alive(r.who, S().day)), null);
    def.play = done => { if (!api() || !api().cur()) return UI.scene(null, done, def); const g = gather(rows, done), d2 = sceneOf(id, rows.filter(r => alive(r.who, S().day)), g.figs); return UI.scene(null, g.end, d2); }; return def; }
  const rideOf = day => { try { if (typeof Rides !== 'undefined' && Rides.missionFor) return Rides.missionFor(day) || null; } catch (e) { } return RIDE[day] || null; };      // the rides file knows the day's ride; the table here is only the fallback
  function brief(day, mission) { day = day || S().day; if (day === 1 && !mission) return null; const id = mission || RIDE[day], b = id && BRIEF[id]; return b ? talkOf('brief:' + id, b.rows) : null; }
  function debrief(day, result, mission) { day = day || S().day; if (day === 1 && !mission) return null; const id = mission || RIDE[day], b = id && DEBRIEF[id]; if (!b) return null; const bad = result === 'fail' || result === false || (result && result.outcome === 'fail'); return talkOf('debrief:' + id, bad && b.failRows.length ? b.failRows : b.rows); }
  const council = n => COUNCIL[n] ? talkOf('council' + n, COUNCIL[n].rows) : null, aftermath = n => COUNCIL[n] ? talkOf('after' + n, COUNCIL[n].afterRows) : null;

  /* ---------------- the ledger page, and standing alone ---------------- */
  function status() { const q = st(), day = S().day; return AORD.map(id => { const a = ARCS[id], n = a.sits.filter(s => q.done[s.id]).length, nx = a.sits.find(s => !q.done[s.id]); return { id, tier: a.tier, title: a.title, who: a.who || '', done: n, of: a.sits.length, next: nx ? nx.title : null, from: nx ? nx.from : null, waits: !!nx && nx.from > day, about: a.about || '' }; }); }
  function page() {
    const q = status().filter(a => a.tier !== 'activity' && !ARCS[a.id].repeat), day = S().day, esc = UI.esc, T = { plot: 'Matters from court', family: 'The family', people: 'The people' }, body = [];
    for (const t of ['plot', 'family', 'people']) { const rows = q.filter(a => a.tier === t && (a.done || (a.from && a.from <= day + 1))); if (!rows.length) continue;
      body.push('<b>' + T[t] + '</b><br>' + rows.map(a => esc(a.title) + ' <small>· ' + (a.done >= a.of ? 'told' : a.done + ' of ' + a.of + (a.waits ? ' · not yet' : ' · next: ' + esc(a.next))) + '</small>').join('<br>')); }
    if (!body.length) body.push('Nothing has begun yet, sire. People will ask a word of you soon enough.');
    const ops = [], per = hasPhase() && Phase.cur ? Phase.cur() : Game.hour() < 13 ? 'freeA' : Game.hour() < 20.5 ? 'freeB' : 'night';
    if (!hasPhase() || /^(freeA|freeB|night)$/.test(per)) for (const o of offers(/^(freeA|freeB|night)$/.test(per) ? per : 'freeA', day)) ops.push({ t: o.title, note: o.who.slice(0, 2).join(', ') || o.blurb.slice(0, 40), on: () => o.run() });
    ops.push({ t: ARM ? 'Leave ' + ARM.s.title + ' for another time' : 'Close', wide: true, on: () => { if (ARM) cancel(); } });
    UI.card({ kicker: 'The ledger · day ' + day, title: 'Stories', body, options: ops, grid: ops.length > 3 });
  }

  /* ---------------- checks on the written data (the tool adds the walkable-place checks) ---------------- */
  function check() {
    const bad = [], known = n => n === 'The King' || n === 'Princess Ada' || !!rosterOf(n) || !!EXTRA[n];
    const rowsOk = (id, rows) => { for (const r of rows || []) { for (const [w, t] of [[r.who, r.text]].concat((r.ops || []).map(o => [o.who, o.reply]))) { if (w && !known(w)) bad.push(id + ': nobody called ' + w); if (t && t.length > BUB_MAX) bad.push(id + ': ' + t.length + ' characters: ' + t.slice(0, 50)); if (/["“”]/.test(t || '')) bad.push(id + ': a quotation mark: ' + t.slice(0, 50)); }
      for (const o of r.ops || []) { if (!o.t || o.t.length > 90) bad.push(id + ': an answer is missing or too long'); if (['warm', 'wry', 'blunt', 'just', 'hard', 'kind', 'fair', 'stern', 'shrewd', 'soldierly'].indexOf(o.tone) < 0) bad.push(id + ': unknown manner ' + o.tone); } if (r.ops && r.ops.length < 2) bad.push(id + ': one answer only'); } };
    for (const id of AORD) { const a = ARCS[id]; let f = 0; if (!a.sits.length) bad.push('arc ' + id + ' is empty'); for (const s of a.sits) { if (s.from < f) bad.push(s.id + ': opens (day ' + s.from + ') before the sitting ahead of it'); f = s.from; for (const n of s.who) if (!known(n)) bad.push(s.id + ': nobody called ' + n);
      const p = spot(s.where); if (!p || !Castle.areas[p.a]) bad.push(s.id + ': no such place ' + JSON.stringify(s.where)); if (s.kind === 'walk' && !(spot(s.to) || (p && p.to))) bad.push(s.id + ': a walk with nowhere to go'); for (const k in s.seats || {}) if (!GameStaff.places[s.seats[k]]) bad.push(s.id + ': no seat ' + s.seats[k]);
      for (const k of s.after || []) if (k.indexOf(':') < 0 && !SITS[k]) bad.push(s.id + ': after an unknown sitting ' + k); if (!s.blurb) bad.push(s.id + ': no blurb'); if (s.who.indexOf(AMB) >= 0 && !(s.until < 28) && !(a.until < 28)) bad.push(s.id + ': Ambrose is in it and it may be taken after day 27');
      rowsOk(s.id, s.rows); for (const r of s.rows) for (const w of [r.who].concat((r.ops || []).map(o => o.who))) if (w && w !== 'The King' && s.who.indexOf(w) < 0) bad.push(s.id + ': ' + w + ' speaks but is not there'); if (s.tier !== 'activity' && s.rows.length < 4) bad.push(s.id + ': only ' + s.rows.length + ' lines'); } }
    for (const e of EVENTS) { if (!Castle.areas[e.area]) bad.push(e.id + ': no area ' + e.area); if (e.cast.length < 4 || e.cast.length > 8) bad.push(e.id + ': ' + e.cast.length + ' people'); const seen = {}; for (const c of e.cast) { if (!known(c.who)) bad.push(e.id + ': nobody called ' + c.who); if (seen[c.who]) bad.push(e.id + ': ' + c.who + ' twice'); seen[c.who] = 1; if (!alive(c.who, e.day)) bad.push(e.id + ': Ambrose after day 27'); rowsOk(e.id + '/' + c.who, c.rows); } rowsOk(e.id + '/open', e.openRows); rowsOk(e.id + '/close', e.closeRows); }
    for (const k in BRIEF) rowsOk('brief:' + k, BRIEF[k].rows); for (const k in DEBRIEF) { rowsOk('debrief:' + k, DEBRIEF[k].rows); rowsOk('debrief:' + k + '(fail)', DEBRIEF[k].failRows); } for (const k in COUNCIL) { rowsOk('council' + k, COUNCIL[k].rows); rowsOk('after' + k, COUNCIL[k].afterRows); }
    for (let d = 2; d <= 30; d++) { if (BATTLE[d] && !COUNCIL[BATTLE[d]]) bad.push('day ' + d + ': no council'); }
    return bad;
  }

  /* ---------------- wiring ---------------- */
  let wired = false, tapT = 0;
  function tap(m) { if (ARM && ARM.staged && m && !m.story) { const g = ARM.guests.find(g => g.cast && Math.hypot(g.x - m.x, g.y - m.y) < 0.6 && Math.abs(g.z - m.z) < 0.7); if (g) m = g; }
    if (!ARM || !m || !m.story) return false; const now = performance.now(); if (now - tapT < 250) return true; tapT = now; if (UI.isOpen()) return true;
    if (ARM.ev) { if (ARM.phase === 'go') return true;
      // players stand close on a stage: a finger that lands on somebody already heard, with somebody unheard at his elbow, means the other one
      if (m.cast && (st().ev[ARM.s.id] || {})[m.cast.who]) { const told = st().ev[ARM.s.id], px = g => Math.hypot(E.sx(g.x, g.y) - E.sx(m.x, m.y), E.sy(g.x, g.y, g.z) - E.sy(m.x, m.y, m.z)); let b = null, bd = 34; for (const g of ARM.guests) if (g.cast && !told[g.cast.who]) { const d = px(g); if (d < bd) { bd = d; b = g; } } if (b) m = b; }
      if (m.cast) return talk(m); if (m.crowd) { try { UI.prompt(m, null, { name: m.canon, text: ['A fine night for it, Your Grace.', 'We saved you a place, sire.', 'Long live the king! And the cook.', 'Mind the bench, sire, it tips.', 'My mother will never believe this.'][hash(m.canon) % 5], secs: 3 }); } catch (e) { } return true; } return true; }
    if (ARM.phase === 'go') { const K = api().K(); if (Math.hypot(K.x - ARM.pl.x, K.y - ARM.pl.y) < 4 && Math.abs(K.z - ARM.pl.z) < 1.3) begin(); else api().walkTo(ARM.pl.x, ARM.pl.y, ARM.pl.z); } return true; }
  function wire() {
    if (wired || typeof Castle === 'undefined') return; wired = true;
    Castle.on('update', dt => { try { tick(dt); } catch (e) { console.error(e); } }); Castle.on('draw', t => { try { draw(t); } catch (e) { console.error(e); } }); Castle.on('enter', () => { try { if (ARM && ARM.staged) { unstage(false); if (ARM.phase !== 'go') { ARM.phase = 'go'; leaveBtn(false); } } for (const g of GONE) { const k = g.list.indexOf(g.m); if (k >= 0) g.list.splice(k, 1); } GONE.length = 0; } catch (e) { console.error(e); } });
    Castle.on('tapPerson', m => tap(m)); UI.hook('tapPerson', m => tap(m));
    if (!hasPhase()) UI.hook('now', () => { const t = target(); return t ? { t: t.label + ' · ' + ((Castle.areas[t.a] || {}).name || t.a), to: t } : null; });
    if (typeof Advisor !== 'undefined' && Advisor.add) Advisor.add({ id: 'stories', order: 25, label: 'Stories', hint: 'who would have a word, and where each tale stands', open: page, badge: () => ARM ? '…' : '' });
    reg();
  }
  let regd = false;
  function reg() { if (regd || !hasPhase()) return; regd = true; const wrap = (def, mission) => def ? Object.assign({ run: done => def.play(done) }, mission ? { mission } : {}) : null;
    try { if (Phase.provide) Phase.provide((period, day) => offers(period, day));
      // the ride's news and homecoming belong to story_rides.js when it is loaded; the evening after a battle is always ours
      if (Phase.brief) Phase.brief(day => typeof Rides !== 'undefined' || BATTLE[day] ? null : wrap(brief(day), RIDE[day]));
      if (Phase.debrief) Phase.debrief((day, result) => result && result.battle ? wrap(aftermath(result.battle)) : typeof Rides !== 'undefined' ? null : wrap(debrief(day, result && result.outcome, result && result.mission))); } catch (e) { console.error(e); } }
  if (typeof window !== 'undefined') window.addEventListener('load', () => { wire(); reg(); });

  return { arc, sit, event, add, place, extra, briefFor, debriefFor, council: (n, o) => o ? councilFor(n, o) : council(n), aftermath, offers, run, cancel, target, brief, debrief, rideOf, status, check, page, wire,
    WHO, EXTRA, ARCS, SITS, EVENTS, PLACES, BRIEF, DEBRIEF, COUNCIL, RIDE, spot, parse, sceneOf,
    armed: () => ARM ? { id: ARM.s.id, phase: ARM.phase, staged: ARM.staged, cut: !!ARM.cut, guests: ARM.guests.map(m => m.canon), walking: !!(ARM.walk && ARM.walk.path.length) } : null,
    talkTo: name => { const m = ARM && ARM.guests.find(g => g.canon === name); return m ? talk(m) : false; }, leave, begin: () => { if (ARM && ARM.phase === 'go' && ARM.staged) begin(); } };
})();
if (typeof window !== 'undefined') window.Stories = Stories;
