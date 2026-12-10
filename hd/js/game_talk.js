'use strict';
/*
 * Talk: what everybody says (docs/DESIGN.md, section 20 "Voices").  Global `Talk`.  No rendering, no DOM, no
 * dependencies: every other global (Game, GameStaff, Townfolk, Wardrobe, Realm, Advisor, GameData) is optional.
 * The written lines live in talk_*.js, which only call Talk.say / Talk.pool / Talk.town / Talk.talk / Talk.grow.
 *
 * THE API (all synchronous and cheap; all safe to call with anything)
 *   Talk.line(person, ctx)       -> string: what this person says to the king now.  Never the same line twice running.
 *                                   person: a name ('Queen Elinor'), a castle sprite (m.canon / m.rost), or a citizen of
 *                                   Townfolk.list.  ctx (all optional): { hour, day, area, activity, with: ['ambrose','knights'],
 *                                   times, asleep, hooded, escort, tier, kind: 'tap' | 'passing', place, work, peek }.
 *                                   kind 'passing' returns a very short greeting for a bubble, or null.  peek: do not remember.
 *   Talk.tree(person, ctx)       -> null, or a dialogue tree in GameUI.scene format:
 *                                   { who, start: 'start', nodes: { key: { speaker, say: [..], options: [{ t, tone, to | end, fx, flags, remember }] } } }
 *                                   built for today: branches open by day, flag and memory.  An option's fx is given once.
 *   Talk.between(a, b, ctx)      -> null, or [[0 | 1, text], ...]: a short exchange between two people, alternating, each line tagged 0 (a) or 1 (b);
 *                                   either may begin.  ctx as for line, plus { place: 'tavern' | 'market' | 'well' | 'church' |
 *                                   'smithy' | 'quay', kingPresent, hooded }.  When the king is seen they notice him.
 *   Talk.verbs(person, ctx)      -> [{ t, on }] small extra prompts beside "Talk" (e.g. "What news?").
 *   Talk.react(kind, detail)     tell Talk that something happened: 'spoke' { name }, 'purchase' | 'gift' | 'kindness' |
 *                                   'insult' | 'help' { name | who, text }.  Kindness and insult are remembered by that person.
 *   Talk.remember(who, key)      a person remembers something the king said (GameUI.scene calls it for `remember`).
 *   Talk.heard(n)                -> up to n (default 3) sentences of "what people are saying" today, for the morning word.
 *   Talk.threads(ctx)            -> [{ key, title, who, id, town, visit, of }]: who has something new to say today (a small story told
 *                                   over three to five visits; Talk.tree returns the visit when one is due).  For a marker over a head.
 *   Talk.ambient(person, ctx)    -> a very short line to float over a head when nobody is speaking to them (a cry, a count, a prayer), or null.
 *   Talk.stats()                 -> counts of everything written, by person and category (tools/talk-check.js).
 *
 * HOW A LINE IS CHOSEN
 *   Every written line carries tags; all must hold.  Tags are joined by commas before a bar: "hi,eve| text".
 *     who feels how     adore warm civil sour hostile   hi (warm or better)  mid  lo (sour or worse)
 *     hour              dawn morn noon aft eve night     sun (Sunday)  market (market day)
 *     the story         d=7  d>=8  d<=6  d3-6 (a range)  beve (battle eve)  bday  after (the day after)  war  grief  pre
 *     facts             f:flag   !f:flag   m:stern|fair|kind|shrewd|soldierly|wry (his manner)
 *     the king          dirty starved tired glum merry   o:plain o:martial o:splendid o:mourning o:crowned  hooded
 *     company           alone  brose (Ambrose walks with him)  knights
 *     this meeting      first  again  pester  asleep  pass (a passing word)  act:word (their activity contains it)  in:AREA
 *     townsfolk         j:trade-group  t:temper  a:district  kid old fem man  work  inn  drunk  mem:key
 *     either/or         a/b in one tag: "won/held", "j:inn/j:show";   ! negates any tag
 *   Lines that name Ambrose are never said after he is dead unless tagged grief (or d>=29).
 *   The more a line is about today (a narrow day range, a flag, grief, the hour, what they are doing), the likelier it is;
 *   a person's own lines beat the pools of their kind.  Text may hold {day} {manner} {kin} {spouse} {child} {tavern} {me}
 *   {price}: a line whose blank cannot be filled is not said.
 *   Memory is in Game.S.talk: the last lines each person said, how often he spoke to them today, what they remember.
 */
const Talk = (function () {
  const W = typeof window !== 'undefined' ? window : globalThis;
  const G = () => W.Game || null;
  // the other layers are top-level consts, not window properties: reach them by name, and by window for tools
  const X = { get GameStaff() { return typeof GameStaff !== 'undefined' ? GameStaff : W.GameStaff; }, get Townfolk() { return typeof Townfolk !== 'undefined' ? Townfolk : W.Townfolk; }, get Wardrobe() { return typeof Wardrobe !== 'undefined' ? Wardrobe : W.Wardrobe; },
    get Realm() { return typeof Realm !== 'undefined' ? Realm : W.Realm; }, get Advisor() { return typeof Advisor !== 'undefined' ? Advisor : W.Advisor; }, get GameData() { return typeof GameData !== 'undefined' ? GameData : W.GameData; }, get GameUI() { return typeof GameUI !== 'undefined' ? GameUI : W.GameUI; } };
  const STUB = { day: 1, min: 600, flags: {}, tones: {}, needs: { hunger: 60, rest: 80, clean: 70, spirits: 60 }, est: { commons: 55, nobles: 55, church: 55, host: 60 } };
  const S = () => { const g = G(); return (g && g.S) || STUB; };
  const mem = () => { const s = S(); if (!s.talk || !s.talk.last) s.talk = { last: {}, n: {}, mem: {}, ex: [], ev: [] }; return s.talk; };
  const rnd = () => Math.random();
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  /* ------------------------------------------------ the written store ------------------------------------------------ */
  const OWN = {}, POOLS = {}, TOWN = [], EX = [], TREES = {}, ALL = [];
  const AMB = /Ambrose|Brose\b|Chamberlain|Thistlewood/;
  const DAYW = t => { let m = /^d(\d+)-(\d+)$/.exec(t); if (m) return [+m[1], +m[2]]; m = /^d(>=|<=|=|>|<)(\d+)$/.exec(t); if (!m) return null; const n = +m[2]; return m[1] === '=' ? [n, n] : m[1] === '>=' ? [n, 99] : m[1] === '<=' ? [0, n] : m[1] === '>' ? [n + 1, 99] : [0, n - 1]; };
  function compile(tagStr, text) {
    const need = [], cats = {}; let w = 1, grief = false, late = false;
    for (let t of (tagStr || '').split(',')) { t = t.trim(); if (!t) continue; let neg = false; if (t[0] === '!') { neg = true; t = t.slice(1); }
      const alts = t.split('/').map(a => { const d = DAYW(a); if (d) { if (d[0] >= 29) late = true; return { d }; } if (a.indexOf('act:') === 0) return { act: a.slice(4).toLowerCase() }; return { k: a }; });
      need.push({ neg, alts }); const a0 = alts[0];
      if (neg) { w += 0.5; continue; }
      if (a0.d) { const span = a0.d[1] - a0.d[0]; w += span <= 1 ? 7 : span <= 3 ? 5 : span <= 7 ? 3 : 1.5; cats.day = 1; }
      else if (a0.act) { w += 3; cats.act = 1; }
      else if (a0.k === 'grief') { w += 9; grief = true; cats.grief = 1; }
      else if (a0.k.indexOf('f:') === 0) { w += 5; cats.flag = 1; }
      else if (a0.k === 'after' || a0.k === 'beve' || a0.k === 'bday') { w += 5; cats.battle = 1; }
      else if (/^(pester|asleep|hooded)$/.test(a0.k)) { w += 6; cats[a0.k] = 1; }
      else if (/^(dirty|starved|tired|glum|merry|brose|knights|mem:|o:|m:)/.test(a0.k)) { w += 4; cats.king = 1; }
      else if (/^(adore|hostile|sour)$/.test(a0.k)) w += 2.5;
      else if (/^(dawn|morn|noon|aft|eve|night|sun|market|inn|drunk|work|again|first|alone)$/.test(a0.k)) w += 2;
      else w += 1; }
    if (AMB.test(text) && !grief && !late) need.push({ neg: false, alts: [{ k: 'pre' }] });
    const L = { id: ALL.length, text, need, w, cats, tok: /\{/.test(text), isPass: need.some(n => !n.neg && n.alts.some(a => a.k === 'pass')) }; ALL.push(L); return L;
  }
  const parse = (block, each) => { for (let ln of String(block).split('\n')) { ln = ln.trim(); if (!ln || ln[0] === '#') continue; const i = ln.indexOf('|'); each(i < 0 ? '' : ln.slice(0, i), (i < 0 ? ln : ln.slice(i + 1)).trim()); } };
  function say(name, block) { const a = OWN[name] = OWN[name] || []; parse(block, (t, x) => { const L = compile(t, x); L.own = name; a.push(L); }); }
  function pool(kind, block) { const a = POOLS[kind] = POOLS[kind] || []; parse(block, (t, x) => { const L = compile(t, x); L.pool = kind; a.push(L); }); }
  function town(block) { parse(block, (t, x) => { const L = compile(t, x); L.town = 1; TOWN.push(L); }); }
  // exchanges: "@ A > B ; tags" then alternating lines (A first); a line starting "!" is said only when they notice the king
  function talk(where, block) {
    let cur = null;
    for (let ln of String(block).split('\n')) { ln = ln.trim(); if (!ln || ln[0] === '#') continue;
      if (ln[0] === '@') { const m = /^@\s*(.+?)\s*>\s*(.+?)\s*(?:;\s*(.*))?$/.exec(ln); if (!m) continue; const c = compile(m[3] || '', ''); ALL.pop(); c.cats.kpOnly = c.need.some(n => !n.neg && n.alts.some(a => a.k === 'kp')); cur = { id: EX.length, where, a: m[1], b: m[2], need: c.need, w: c.w, cats: c.cats, lines: [], seen: [] }; EX.push(cur); continue; }
      if (!cur) continue; if (ln[0] === '!') cur.seen.push(ln.slice(1).trim()); else cur.lines.push(ln); }
  }
  // trees: "= node", "? tags : what they say (paragraphs split by //)", "> (tone) [tags] option -> node {fx} +flag"
  function grow(name, block) {
    const T = TREES[name] = TREES[name] || { name, nodes: {}, order: [] }; let cur = null;
    for (let ln of String(block).split('\n')) { ln = ln.trim(); if (!ln || ln[0] === '#') continue;
      if (ln[0] === '=') { const k = ln.slice(1).trim(); cur = T.nodes[k] = T.nodes[k] || { key: k, says: [], opts: [] }; if (T.order.indexOf(k) < 0) T.order.push(k); continue; }
      if (!cur) continue;
      if (ln[0] === '?') { const q = /^\?\s*(.*?)\s*:\s+(.*)$/.exec(ln); if (!q) { (T.bad = T.bad || []).push(ln); continue; } const c = compile(q[1], q[2]); ALL.pop(); cur.says.push(c); continue; }
      if (ln[0] === '>') { const m = /^>\s*(?:\((\w+)\)\s*)?(?:\[([^\]]*)\]\s*)?(.*?)\s*->\s*([\w-]+)\s*(\{[^}]*\})?\s*((?:\+[\w:]+\s*)*)$/.exec(ln); if (!m) { (T.bad = T.bad || []).push(ln); continue; }
        const c = compile(m[2] || '', m[3]); ALL.pop(); const fx = {}; if (m[5]) m[5].replace(/(\w+)\s*:\s*(-?[\d.]+)/g, (q, k, v) => { fx[k] = +v; });
        cur.opts.push({ t: m[3] || 'So.', tone: m[1] || null, need: c.need, to: m[4], fx: m[5] ? fx : null, flags: (m[6] || '').trim().split(/\s+/).filter(Boolean).map(f => f.slice(1)) }); } }
  }

  /* ------------------------------------------------ who is this ------------------------------------------------ */
  const FAMILY = { 'Queen Elinor': 1, 'Prince Tam': 1, 'Princess Wren': 1, 'Princess Ada': 1 };
  const KNIGHT = { 'Ser Bryn Oakes': 1, 'Ser Isolde Marrin': 1, 'Ser Wat Dunmore': 1, 'Ser Corwin Hale': 1 };
  const COURT = { 'Lord Aldous Finch': 1, 'Ser Humphrey Gault': 1, 'Lady Sabine Crowe': 1 };
  const LEAN = { 'Queen Elinor': 30, 'Prince Tam': 35, 'Princess Wren': 30, 'Ambrose Thistlewood': 40, 'Ser Bryn Oakes': 22, 'Ser Wat Dunmore': 22, 'Ser Isolde Marrin': 14, 'Ser Corwin Hale': 10, 'Alys Fenn': 14, 'Mistress Hilde Brask': 8, 'Ser Humphrey Gault': -4, 'Master Godwin Pike': -4, 'Ned Hallow': -8, 'Edd Marsh': 16, 'Wilf': 10, 'Pip': 8 };
  const ESTATE = { guard: 'host', noble: 'nobles', monk: 'church', villager: 'commons' };
  const GROUP = {}; for (const [g, js] of Object.entries({
    baker: 'baker breadseller bakerboy', butcher: 'butcher butcherboy slaughterman', fish: 'fishmonger fisher fisher2 smoker netmaker', stall: 'greengrocer cheesemonger poulterer pieman gingerbread dairymaid chandler pedlar cheapjack candlemaker',
    inn: 'innkeeper alewife potboy barmaid landlord cook ostler eelwife', show: 'minstrel player', church: 'priest sexton rector warden bedesman gravedigger', watch: 'watch watch2 nightwatch watch3 gatekeeper tollkeeper',
    cloth: 'weaver tailor seamstress dyer draper', craft: 'cobbler carpenter cooper joiner potter saddler goldsmith ropemaker tanner tanhand currier mason thatcher', smith: 'blacksmith armourer striker', mill: 'miller millhand windmiller',
    land: 'farmhand shepherd shepherd2 yeoman yeoman2 ploughman fieldhand hayward beekeeper woodcutter charcoal daylabourer labourer', water: 'carter watercarrier boatman wharfinger washer washer2', home: 'goodwife henwife widow',
    poor: 'beggar beggar2 ragpicker gongfarmer ratcatcher', learned: 'scribe clerk reeve guildmaster apothecary herbalist barber crier' })) for (const j of js.split(' ')) GROUP[j] = g;
  const TEMPERS = ['merry', 'dour', 'pious', 'shrewd', 'timid', 'blunt', 'gossip', 'dreamy'];
  const TAVERN = { market: 'the Boar\'s Regret', smithrow: 'the Boar\'s Regret', mill: 'the Boar\'s Regret', highst: 'the Packhorse', church: 'the Packhorse', green: 'the Packhorse', quay: 'the Eel Pot' };
  const roster = name => { try { const gs = X.GameStaff; if (!gs || !gs.roster) return null; return gs.roster.find(r => r.name === name) || null; } catch (e) { return null; } };
  function who(p) {
    if (!p) return null; let name = null, cit = null, m = null;
    if (typeof p === 'string') { name = p; const tf = X.Townfolk; if (tf && tf.list && !OWN[name] && !roster(name)) cit = tf.list.find(c => c.name === name || c.id === name) || null; }
    else if (p.cit) { cit = p.cit; m = p; } else if (p.idx !== undefined && p.job && p.home) cit = p; else { m = p; name = (p.rost && p.rost.name) || p.canon || (p.p && p.p.name) || p.name || null; }
    if (cit) { const g = cit.age === 'child' ? 'kid' : cit.age === 'elder' ? 'old' : GROUP[cit.job] || 'home';
      return { name: cit.name, key: cit.id || cit.name, cit, town: true, group: g, temper: TEMPERS[Math.floor(hash(cit.idx || 0, 17) * TEMPERS.length)], kinds: [] }; }
    if (!name) return null; const R = roster(name), role = (R && R.role) || (m && m.p && m.p.role) || (/^(Lord|Lady)\b/.test(name) ? 'noble' : /^(Brother|Father)\b/.test(name) ? 'monk' : 'villager');
    const kinds = FAMILY[name] ? ['family'] : name === 'Ambrose Thistlewood' ? [] : KNIGHT[name] ? ['knight', 'house'] : COURT[name] ? ['court', 'house'] : role === 'guard' ? ['guard', 'house'] : role === 'monk' ? ['monk', 'house'] : role === 'noble' && !R ? ['noble'] : ['servant', 'house'];
    return { name, key: name, town: false, role, kinds, R, job: (R && R.job) || '' };
  }

  /* ------------------------------------------------ the state of things, as tags ------------------------------------------------ */
  const BANDS = ['hostile', 'sour', 'civil', 'warm', 'adore'];
  const dead = s => s.day >= 29 || !!s.flags.ambrose_dead;
  let wc = null, wk = '';
  function world(ctx) {
    const s = S(), g = G(), day = (ctx && ctx.day) || s.day || 1, hour = ctx && typeof ctx.hour === 'number' ? ctx.hour : g && g.hour ? g.hour() : (s.min || 600) / 60, fl = s.flags || {};
    let nf = 0; for (const k in fl) if (fl[k]) nf++;
    const key = day + '|' + Math.floor(hour) + '|' + nf + '|' + JSON.stringify(s.needs || 0) + '|' + JSON.stringify(s.tones || 0) + '|' + (s.outfit ? JSON.stringify(s.outfit) : '');
    if (wc && wk === key) return wc; wk = key;
    const T = new Set(), n = s.needs || STUB.needs;
    T.add(hour < 5 || hour >= 21 ? 'night' : hour < 8 ? 'dawn' : hour < 12 ? 'morn' : hour < 14 ? 'noon' : hour < 17.5 ? 'aft' : 'eve');
    if (day % 7 === 0) T.add('sun'); if (day % 7 === 2) T.add('market');
    if (day % 7 === 6 && day < 29) T.add('beve'); if (day % 7 === 0 && day <= 28) T.add('bday'); if (day % 7 === 1 && day > 1 && day < 30) T.add('after');
    if (day >= 7) T.add('war'); T.add(dead(Object.assign({}, s, { day })) ? 'grief' : 'pre');
    for (const k in fl) if (fl[k]) T.add('f:' + k);
    if (n.clean < 25) T.add('dirty'); if (n.hunger < 25) T.add('starved'); if (n.rest < 25) T.add('tired'); if (n.spirits < 25) T.add('glum'); if (n.spirits > 75) T.add('merry');
    let best = null, bn = 1; for (const k in s.tones || {}) if (s.tones[k] > bn) { bn = s.tones[k]; best = k; } if (best) T.add('m:' + (best === 'merciful' ? 'kind' : best));
    try { const wr = X.Wardrobe; if (wr && wr.tags) { let t = wr.tags(); if (typeof t === 'string') t = t.split(/[ ,]+/); else if (t && !Array.isArray(t)) t = Object.keys(t).filter(k => t[k]); for (const x of t || []) { T.add('o:' + x); if (x === 'hooded') T.add('hooded'); } } } catch (e) { }
    if (fl.incognito) T.add('hooded');
    try { const r = X.Realm; if (r && r.look) { const L = r.look(); if (L && L.mood) T.add('r:' + L.mood); } } catch (e) { }
    return wc = { T, day, hour };
  }
  function regard(P, ctx) {       // 0 hostile .. 4 adoring
    const g = G(), s = S(), tk = mem(), pm = tk.mem[P.key] || {};
    let own = (pm.kindness ? 6 : 0) + (pm.gift ? 4 : 0) - (pm.insult ? 10 : 0);
    if (P.town) { let t; const tf = X.Townfolk; if (ctx && typeof ctx.tier === 'string') t = Math.max(0, ['hostile', 'sour', 'civil', 'warm', 'adoring'].indexOf(ctx.tier)); else if (tf && tf.tier) t = tf.tier(P.cit); else { const a = (g ? g.approval : 55) + (P.cit.bias || 0); t = a >= 80 ? 4 : a >= 60 ? 3 : a >= 40 ? 2 : a >= 20 ? 1 : 0; }
      return Math.max(0, Math.min(4, t + (own >= 6 ? 1 : own <= -6 ? -1 : 0))); }
    const ap = g ? g.approval : 55, est = (s.est || STUB.est)[ESTATE[P.role] || 'commons'] || 55, v = ap * 0.4 + est * 0.6 + (LEAN[P.name] || 0) + own + Math.min(12, (s.day || 1) * 0.45);
    let b = v >= 82 ? 4 : v >= 62 ? 3 : v >= 42 ? 2 : v >= 25 ? 1 : 0; if ((P.kinds[0] === 'family' || LEAN[P.name] >= 20) && b < 1) b = 1; return b;
  }
  function tagsFor(P, ctx) {
    ctx = ctx || {}; const wd = world(ctx), T = new Set(wd.T), s = S(), tk = mem(), b = regard(P, ctx);
    T.add(BANDS[b]); T.add(b >= 3 ? 'hi' : b <= 1 ? 'lo' : 'mid');
    const nrec = tk.n[P.key], times = ctx.times > 0 ? ctx.times : nrec && nrec[0] === wd.day ? nrec[1] : 0;
    T.add(times <= 0 ? 'first' : times < 4 ? 'again' : 'pester');
    if (ctx.asleep) T.add('asleep'); if (ctx.hooded) T.add('hooded'); if (ctx.kind === 'passing') T.add('pass'); if (ctx.area) T.add('in:' + ctx.area); if (ctx.work) T.add('work');
    const wth = ctx.with || []; let adv = false; try { adv = !!(X.Advisor && X.Advisor.withKing && X.Advisor.withKing()); } catch (e) { }
    if ((wth.indexOf('ambrose') >= 0 || (ctx.with === undefined && adv)) && !T.has('grief')) T.add('brose');
    const esc = ctx.escort !== undefined ? ctx.escort : (G() && G().escort) || 0; if (wth.indexOf('knights') >= 0 || esc > 0) T.add('knights'); if (!T.has('brose') && !T.has('knights')) T.add('alone');
    const pm = tk.mem[P.key]; if (pm) for (const k in pm) T.add('mem:' + k);
    if (P.town) { const c = P.cit; T.add('j:' + P.group); T.add('t:' + P.temper); T.add('a:' + (c.area || '')); T.add(c.age === 'child' ? 'kid' : c.age === 'elder' ? 'old' : 'adult'); T.add(c.fem ? 'fem' : 'man');
      if (ctx.place === 'tavern' || /Drinking|cup at|Regret|Packhorse|Eel Pot/.test(ctx.activity || '')) { T.add('inn'); if (wd.hour >= 19) T.add('drunk'); } if (ctx.place) T.add('at:' + ctx.place); if (P.town && P.cit && P.cit.job) T.add('job:' + P.cit.job); }
    return { T, act: String(ctx.activity || ctx.act || '').toLowerCase(), wd, b, times };
  }
  const holds = (need, Q) => { for (const n of need) { let ok = false; for (const a of n.alts) { if (a.d ? Q.wd.day >= a.d[0] && Q.wd.day <= a.d[1] : a.act ? Q.act.indexOf(a.act) >= 0 : Q.T.has(a.k)) { ok = true; break; } } if (ok === n.neg) return false; } return true; };

  /* ------------------------------------------------ blanks ------------------------------------------------ */
  function fill(text, P) {
    const g = G(), tf = X.Townfolk, c = P.cit; let bad = false;
    const kin = f => { if (!c || !tf || !tf.list) return null; const hs = tf.list.filter(o => o.home === c.home && o !== c && f(o)); return hs.length ? hs[(c.idx + S().day) % hs.length] : null; };
    const out = text.replace(/\{(\w+)\}/g, (q, k) => {
      let v = null;
      if (k === 'day') v = g && g.weekday ? g.weekday() : null;
      else if (k === 'manner') { try { v = g && g.manner ? g.manner() : null; } catch (e) { } if (v) v = 'Edric ' + v; }
      else if (k === 'me') v = c ? c.first || c.name : P.name;
      else if (k === 'kin') { const o = kin(() => true); v = o && (o.first || o.name); }
      else if (k === 'spouse') { const o = kin(o => o.age === 'adult' && o.fem !== c.fem); v = o && o.first; }
      else if (k === 'child') { const o = kin(o => o.age === 'child'); v = o && o.first; }
      else if (k === 'tavern') v = c ? TAVERN[c.area] || TAVERN.market : 'the Boar\'s Regret';
      else if (k === 'price') { try { const w = c && c.wares && tf.WARES && tf.WARES[c.wares]; if (w) { const r = w[1][(c.idx + S().day) % w[1].length]; v = r[0].toLowerCase() + ' at ' + r[1]; } } catch (e) { } }
      if (v === null || v === undefined || v === '') { bad = true; return ''; } return v; });
    return bad ? null : out;
  }

  /* ------------------------------------------------ choosing a line ------------------------------------------------ */
  const LT = {};
  function choose(P, Q, lists, tk, peek) {
    const recent = tk.last[P.key] || [], cand = []; let tot = 0; const hood = Q.T.has('hooded') && P.town, pass = Q.T.has('pass'), asleep = Q.T.has('asleep'), d = Q.wd.day, grief = Q.T.has('grief'), grave = grief || d === 2 || d === 8 || d === 15, pest = Q.T.has('pester') && !grave;
    for (let li = 0; li < lists.length; li++) for (const L of lists[li] || []) {
      if (pass !== !!L.isPass) continue; if (asleep && !L.cats.asleep) continue; if (hood && !L.cats.hooded) continue;
      if (!holds(L.need, Q) || recent.indexOf(L.id) >= 0 || L.text === LT[P.key] || (grave && L.cats.pester)) continue;
      let w = L.w + (L.own ? 2.5 : 0); if (pest && L.cats.pester) w += 8; if (grief && !L.cats.grief && !L.cats.day && !L.cats.asleep && !L.isPass && !L.cats.hooded) w *= 0.3;      // in the days of mourning the everyday lines stand back
      w = w * w; cand.push(L, w); tot += w; }
    while (cand.length) { let r = rnd() * tot, i = 0; for (; i < cand.length - 2; i += 2) { r -= cand[i + 1]; if (r <= 0) break; } const L = cand[i], text = L.tok ? fill(L.text, P) : L.text;
      if (text) { if (!peek) { LT[P.key] = L.text; recent.push(L.id); while (recent.length > 10) recent.shift(); tk.last[P.key] = recent; } return text; } tot -= cand[i + 1]; cand.splice(i, 2); }
    return null;
  }
  function line(person, ctx) {
    try {
      const P = who(person); if (!P) return null; ctx = ctx || {}; const tk = mem(), Q = tagsFor(P, ctx);
      if (!P.town && P.name === 'Ambrose Thistlewood' && Q.T.has('grief')) return null;
      if (P.town && ctx.kind === 'tap' && !Q.T.has('hooded') && rnd() < 0.2) return null;      // one time in five the town's own stock lines (townfolk.js, Realm.say) get their turn
      const rich = !P.town && (OWN[P.name] || []).length >= 14;      // someone with a voice of their own takes only sleep, greetings and the hood from the common pools
      const lists = P.town ? [TOWN] : [OWN[P.name]].concat(P.kinds.map(k => rich && (k === 'house' || k === 'servant' || k === 'guard' || k === 'monk') ? (POOLS[k] || []).filter(L => L.cats.asleep || L.isPass || L.cats.hooded) : POOLS[k]));
      let t = choose(P, Q, lists, tk, ctx.peek);
      if (!t && !Q.T.has('pass')) { if (tk.last[P.key]) tk.last[P.key] = tk.last[P.key].slice(-1); t = choose(P, Q, lists, tk, ctx.peek); }
      if (t && !ctx.peek && ctx.kind !== 'passing' && !(ctx.times > 0)) { const n = tk.n[P.key]; tk.n[P.key] = n && n[0] === Q.wd.day ? [n[0], n[1] + 1] : [Q.wd.day, 1]; }
      return t || null;
    } catch (e) { if (W.console) console.error('Talk.line', e); return null; }
  }

  /* ------------------------------------------------ trees ------------------------------------------------ */
  const TREEFOR = [];     // [test(P), treeName]: townsfolk with stories are found by trade and house, so a renamed citizen keeps the tree
  function treeName(P) { if (TREES[P.name]) return P.name; if (P.town) for (const [f, n] of TREEFOR) if (f(P.cit)) return n; return null; }
  function tree(person, ctx) {
    try {
      const P = who(person); if (!P) return null; ctx = ctx || {}; if (ctx.asleep) return null; const tv = visitTree(P, ctx); if (tv) return tv; const tn = treeName(P); if (!tn) return null;
      const T = TREES[tn], Q = tagsFor(P, ctx), s = S(), nodes = {};
      if (P.name === 'Ambrose Thistlewood' && Q.T.has('grief')) return null;
      for (const k of T.order) { const n = T.nodes[k], sy = n.says.find(c => holds(c.need, Q)); if (!sy) continue; const text = fill(sy.text, P); if (!text) continue;
        nodes[k] = { speaker: P.name, say: text.split(/\s*\/\/\s*/), options: n.opts.filter(o => holds(o.need, Q)).map((o, i) => { const fid = 'tk_' + tn.replace(/[^A-Za-z]/g, '').slice(0, 10) + '_' + k + i, done = !!(s.flags && s.flags[fid]);
          const r = { t: o.t }; if (o.tone) r.tone = o.tone; if (o.to === 'end') r.end = true; else r.to = o.to; if (o.fx && !done) r.fx = o.fx; const fl = o.flags.slice(); if (o.fx && !done) fl.push(fid); if (fl.length) r.flags = fl; return r; }) }; }
      for (const k in nodes) { nodes[k].options = nodes[k].options.filter(o => o.end || nodes[o.to]); if (!nodes[k].options.length) delete nodes[k].options; }
      return nodes.start ? { who: P.name, start: 'start', nodes } : null;
    } catch (e) { if (W.console) console.error('Talk.tree', e); return null; }
  }

  /* ------------------------------------------------ between two people ------------------------------------------------ */
  const fits = (P, spec) => spec === 'any' || spec === P.name || (P.town ? spec === 'j:' + P.group || spec === 'job:' + P.cit.job || (spec === 'kid' && P.cit.age === 'child') || (spec === 'old' && P.cit.age === 'elder') || (spec === 'fem' && P.cit.fem && P.cit.age !== 'child') || (spec === 'man' && !P.cit.fem && P.cit.age !== 'child') || (spec === 'adult' && P.cit.age !== 'child')
    : P.kinds.indexOf(spec) >= 0 || (spec === 'page' && /page/.test(P.job)) || (spec === 'cook' && /cook|scullion/.test(P.job)) || (spec === 'maid' && /maid|laundress/.test(P.job)) || (spec === 'groom' && /groom|stable/.test(P.job)) || (spec === 'gardener' && /garden/.test(P.job)));
  const NOTICE = { hi: ['Hush. It\'s himself. Your Grace!', 'Oh! Your Grace. We were only saying good things.', 'Mind your tongue, here\'s the king. God keep you, sire.'], mid: ['Hsst. The king.', 'Your Grace. We were just talking of the weather.', '...Your Grace.'], lo: ['Say no more. He\'s behind you.', '...We\'ll finish this another time.', 'Your Grace. We\'ve work to get back to.'] };
  // man and wife: the first grown man and the first grown woman of one house, of one surname, one of them keeping the house or the counter
  const sur = c => String(c.name).split(' ').pop();
  function wedded(a, b) { if (a.age !== 'adult' || b.age !== 'adult' || !a.fem === !b.fem || a.home !== b.home || sur(a) !== sur(b) || !/^(goodwife|breadseller|alewife)$/.test(a.fem ? a.job : b.job)) return false;
    const tf = X.Townfolk; if (!tf || !tf.list) return true; const house = tf.list.filter(c => c.home === a.home && c.age === 'adult'), m = house.find(c => !c.fem), f = house.find(c => c.fem && /^(goodwife|breadseller|alewife)$/.test(c.job)); return !!m && !!f && (m === a || m === b || m.id === a.id || m.id === b.id) && (f === a || f === b || f.id === a.id || f.id === b.id); }
  function between(a, b, ctx) {
    try {
      const A = who(a), B = who(b); if (!A || !B || A.key === B.key) return null; ctx = ctx || {}; const tk = mem(), Q = tagsFor(A, ctx), where = A.town ? 'town' : 'castle';
      if (!A.town && (Q.T.has('grief') && (A.name === 'Ambrose Thistlewood' || B.name === 'Ambrose Thistlewood'))) return null;
      if (A.town && B.town && A.cit.home === B.cit.home) { Q.T.add('kin'); if (wedded(A.cit, B.cit)) Q.T.add('wed'); }
      const hood = !!(ctx.hooded || Q.T.has('hooded')), seen = !hood && (ctx.kingPresent !== undefined ? !!ctx.kingPresent : !A.town); if (seen) Q.T.add('kp');
      const cand = []; let tot = 0;
      for (const x of EX) { if (x.where !== where || tk.ex.indexOf(x.id) >= 0 || !holds(x.need, Q)) continue; if (hood && A.town && !x.cats.hooded && x.cats.kpOnly) continue;
        let flip = false; if (!(fits(A, x.a) && fits(B, x.b))) { if (!(fits(B, x.a) && fits(A, x.b))) continue; flip = true; }
        let w = x.w + (x.a === A.name || x.a === B.name ? 3 : 0) + (x.b === A.name || x.b === B.name ? 3 : 0) + (x.a !== 'any' ? 1 : 0) + (x.a.indexOf('job:') === 0 ? 2 : 0) + (x.b.indexOf('job:') === 0 ? 2 : 0) + (Q.T.has('kin') && x.need.some(n => n.alts.some(k => k.k === 'kin' || k.k === 'wed')) ? 3 : 0); w *= w; cand.push([x, flip, w]); tot += w; }
      if (!cand.length) return null; let r = rnd() * tot, pick = cand[0]; for (const c of cand) { r -= c[2]; if (r <= 0) { pick = c; break; } }
      const x = pick[0]; if (!ctx.peek) { tk.ex.push(x.id); while (tk.ex.length > 40) tk.ex.shift(); }
      const out = x.lines.map((t, i) => [(i & 1) ^ (pick[1] ? 1 : 0), t]);
      if (seen && (x.seen.length || rnd() < 0.3)) { const band = Q.b >= 3 ? 'hi' : Q.b <= 1 ? 'lo' : 'mid', t = x.seen.length ? x.seen[Math.floor(rnd() * x.seen.length)] : NOTICE[band][Math.floor(rnd() * 3)]; out.push([out.length ? 1 - out[out.length - 1][0] : 0, t]); }
      return out;
    } catch (e) { if (W.console) console.error('Talk.between', e); return null; }
  }

  /* ------------------------------------------------ verbs, memory, the digest ------------------------------------------------ */
  function verbs(person, ctx) {
    const P = who(person); if (!P || (ctx && ctx.asleep)) return []; const ui = X.GameUI; if (!ui || !ui.toast) return [];
    return [{ t: 'What news?', on: () => { const t = line(person, Object.assign({}, ctx, { times: 0, news: 1 })); if (t) ui.toast(P.name, P.job || '', t); } }];
  }
  function remember(name, key) { const P = who(name); if (!P) return; const tk = mem(), k = typeof key === 'object' ? key.key || 'said' : String(key); (tk.mem[P.key] = tk.mem[P.key] || {})[k.replace(/[^\w]/g, '').slice(0, 24)] = S().day || 1; }
  function react(kind, detail) {
    try { const d = detail || {}, name = d.name || d.who || d.person; if (kind === 'spoke' || kind === 'scene') return;
      if (name && /^(kindness|gift|insult|purchase|help)$/.test(kind)) remember(name, kind === 'help' ? 'kindness' : kind);
      const tk = mem(); tk.ev.push([S().day || 1, kind, name ? (who(name) || {}).name || String(name) : '', d.text ? String(d.text).slice(0, 80) : '']); while (tk.ev.length > 12) tk.ev.shift();
    } catch (e) { }
  }
  const HEARD = [];       // [tags, sentence]: what the town and the household are saying, for the morning word
  function rumour(block) { parse(block, (t, x) => { const c = compile(t, x); ALL.pop(); HEARD.push(c); }); }
  function heard(n) {
    try { const P = { name: 'Underwall', key: '*town', town: false, role: 'villager', kinds: [] }, Q = tagsFor(P, {}), tk = mem(), day = Q.wd.day, out = [];
      const ok = HEARD.filter(c => holds(c.need, Q)).sort((a, b) => b.w - a.w + (hash(a.id || a.text.length, day) - hash(b.id || b.text.length, day)) * 3);
      for (const c of ok) { if (out.length >= (n || 3)) break; out.push(c.text); }
      for (const e of tk.ev) if (e[0] >= day - 1 && out.length < (n || 3) + 1) { const t = e[1] === 'gift' ? 'They are talking of the king\'s gift to ' + e[2] + '.' : e[1] === 'kindness' ? e[2] + ' has told half the town that the king stopped for a word.' : e[1] === 'insult' ? e[2] + ' is telling anyone who will listen how the king spoke to them.' : e[1] === 'purchase' && e[2] ? 'The king bought from ' + e[2] + ', and paid, which is being remarked on.' : null; if (t && e[2]) out.push(t); }
      return out;
    } catch (e) { return []; }
  }


  /* ------------------------------------------------ threads: small stories told over several visits ------------------------------------------------ */
  // Talk.thread(key, who, title, block).  who: a household name, a citizen's name, or 'job:cobbler' (the first citizen of that trade).
  //   "@ 5"  or "@ 5 ; tags"      a visit, open from that day (and while the tags hold)
  //   "? tags : what they say // second paragraph"      the first variant whose tags hold is used (f:tm_key = the king said that earlier)
  //   "> (tone) option => their reply  +key {commons:1} !flag"      +key is remembered (flag tm_key); !flag sets a game flag; fx given once
  // Each answered visit sets tv_<key>_<n>; the last also sets th_<key>, which tap lines may read (f:th_key).
  const THREADS = [];
  function thread(key, whoSpec, title, block) {
    const th = { key, who: whoSpec, title, visits: [], bad: [] }; let cur = null;
    for (let ln of String(block).split('\n')) { ln = ln.trim(); if (!ln || ln[0] === '#') continue;
      if (ln[0] === '@') { const m = /^@\s*(\d+)\s*(?:;\s*(.*))?$/.exec(ln); if (!m) { th.bad.push(ln); continue; } const c = compile(m[2] || '', ''); ALL.pop(); cur = { day: +m[1], need: c.need, says: [], opts: [] }; th.visits.push(cur); continue; }
      if (!cur) { th.bad.push(ln); continue; }
      if (ln[0] === '?') { const q = /^\?\s*(.*?)\s*:\s+(.*)$/.exec(ln); if (!q) { th.bad.push(ln); continue; } const c = compile(q[1], ''); ALL.pop(); c.text = q[2]; c.tok = /\{/.test(q[2]); cur.says.push(c); continue; }      // a thread's telling is never withheld: a late visitor hears it as a thing that happened
      if (ln[0] === '>') { const m = /^>\s*(?:\((\w+)\)\s*)?(.*?)\s*=>\s*(.*?)\s*((?:(?:\+\w+|!\w+|\{[^}]*\})\s*)*)$/.exec(ln); if (!m) { th.bad.push(ln); continue; }
        const o = { t: m[2], tone: m[1] || null, reply: m[3], mem: [], flags: [], fx: null };
        (m[4] || '').replace(/\+(\w+)|!(\w+)|\{([^}]*)\}/g, (q, a, b, c) => { if (a) o.mem.push(a); else if (b) o.flags.push(b); else { o.fx = {}; c.replace(/(\w+)\s*:\s*(-?[\d.]+)/g, (q2, k, v) => { o.fx[k] = +v; }); } });
        cur.opts.push(o); continue; }
      th.bad.push(ln); }
    THREADS.push(th); return th;
  }
  const BYE = ['Good day to you.', 'God keep you.', 'I shall look in again.', 'Good day.'];
  const thMatch = (th, P) => { if (th.who.indexOf('job:') === 0) { if (!P.town || P.cit.job !== th.who.slice(4)) return false; const tf = X.Townfolk; if (tf && tf.list) { const f = tf.list.find(c => c.job === P.cit.job); return !f || f === P.cit || f.id === P.cit.id; } return true; } return th.who === P.name; };
  const thAt = th => { const fl = S().flags || {}; let v = 0; while (v < th.visits.length && fl['tv_' + th.key + '_' + v]) v++; return v; };
  function visitDue(th, Q) { const v = thAt(th); if (v >= th.visits.length) return -1; const seen = mem().thv && mem().thv[th.key]; if (v > 0 && seen && seen[0] === v - 1 && seen[1] === Q.wd.day) return -1;   // one visit a day: the next part keeps till tomorrow
    const vis = th.visits[v]; return Q.wd.day >= vis.day && holds(vis.need, Q) ? v : -1; }
  function visitTree(P, ctx) {
    for (const th of THREADS) { if (!thMatch(th, P)) continue; const Q = tagsFor(P, ctx), v = visitDue(th, Q); if (v < 0) continue;
      if (P.name === 'Ambrose Thistlewood' && Q.T.has('grief')) return null;
      const vis = th.visits[v], sy = vis.says.find(c => holds(c.need, Q)); if (!sy) continue; const text = fill(sy.text, P); if (!text) continue; const last = v === th.visits.length - 1, nodes = {};
      nodes.start = { speaker: P.name, say: text.split(/\s*\/\/\s*/), options: vis.opts.map((o, i) => { const r = { t: o.t, to: 'r' + i }; if (o.tone) r.tone = o.tone; if (o.fx) r.fx = o.fx; r.flags = ['tv_' + th.key + '_' + v].concat(o.mem.map(m => 'tm_' + m), o.flags, last ? ['th_' + th.key] : []); return r; }) };
      vis.opts.forEach((o, i) => { nodes['r' + i] = { speaker: P.name, say: (fill(o.reply, P) || o.reply).split(/\s*\/\/\s*/), options: [{ t: BYE[(v + i) % BYE.length], end: true }] }; });
      const M = mem(); (M.thv = M.thv || {})[th.key] = [v, Q.wd.day];
      return { who: P.name, start: 'start', nodes, thread: th.key, title: th.title, visit: v + 1, of: th.visits.length }; }
    return null;
  }
  // who has something new to say today: [{ key, title, who, name, id, town, visit, of }]
  function threads(ctx) {
    const out = [];
    try { const tf = X.Townfolk;
      for (const th of THREADS) { let person = th.who, cit = null;
        if (th.who.indexOf('job:') === 0) { cit = tf && tf.list ? tf.list.find(c => c.job === th.who.slice(4)) : null; if (!cit) continue; person = cit; }
        else if (!OWN[th.who] && !roster(th.who)) { cit = tf && tf.list ? tf.list.find(c => c.name === th.who) : null; if (!cit) continue; person = cit; }
        const P = who(person); if (!P) continue; const Q = tagsFor(P, ctx || {}), v = visitDue(th, Q); if (v < 0) continue; if (P.name === 'Ambrose Thistlewood' && Q.T.has('grief')) continue;
        out.push({ key: th.key, title: th.title, who: P.name, name: P.name, id: cit ? cit.id : null, town: !!cit, visit: v + 1, of: th.visits.length }); }
    } catch (e) { if (W.console) console.error('Talk.threads', e); }
    return out;
  }

  /* ------------------------------------------------ ambient: one short line over a head ------------------------------------------------ */
  // Talk.mutter(spec, block): spec is 'town', a kind of castle person (guard servant monk knight court family house), or a name.
  const MUT = {}; let mutN = 0; const ML = {}, MR = [];   // MR: the last lines heard from anybody, so that a street does not say one thing
  function mutter(spec, block) { const a = MUT[spec] = MUT[spec] || []; parse(block, (t, x) => { const c = compile(t, x); ALL.pop(); c.mid = mutN++; a.push(c); }); }
  function ambient(person, ctx) {
    try { const P = who(person); if (!P) return null; ctx = ctx || {}; if (ctx.asleep) return null; const Q = tagsFor(P, ctx); if (P.name === 'Ambrose Thistlewood' && Q.T.has('grief')) return null;
      const lists = P.town ? [MUT.town] : [MUT[P.name]].concat(P.kinds.map(k => MUT[k])), cand = []; let tot = 0; const grief = Q.T.has('grief');
      for (let pass = 0; pass < 2 && !cand.length; pass++) for (let li = 0; li < lists.length; li++) for (const L of lists[li] || []) { if (!holds(L.need, Q) || ML[P.key] === L.mid || (pass === 0 && MR.indexOf(L.mid) >= 0)) continue; let w = L.w + (li === 0 && !P.town ? 2 : 0) + (P.town && L.need.some(n => !n.neg && n.alts.some(k => k.k && /^j(ob)?:/.test(k.k))) ? 1.5 : 0); if (grief && !L.cats.grief && !L.cats.day) w *= 0.4; w *= w; cand.push(L, w); tot += w; }
      while (cand.length) { let r = rnd() * tot, i = 0; for (; i < cand.length - 2; i += 2) { r -= cand[i + 1]; if (r <= 0) break; } const L = cand[i], t = L.tok ? fill(L.text, P) : L.text; if (t) { ML[P.key] = L.mid; MR.push(L.mid); if (MR.length > 14) MR.shift(); return t; } tot -= cand[i + 1]; cand.splice(i, 2); }
      return null;
    } catch (e) { if (W.console) console.error('Talk.ambient', e); return null; }
  }

  /* ------------------------------------------------ for tools ------------------------------------------------ */
  function stats() {
    const per = {}, cat = { flag: 0, day: 0, grief: 0, battle: 0, hooded: 0, asleep: 0, pester: 0, pass: 0, act: 0, king: 0 }; let own = 0, pools = 0;
    const tally = L => { for (const k in L.cats) if (k in cat) cat[k]++; if (L.isPass) cat.pass++; };
    for (const n in OWN) { per[n] = OWN[n].length; own += OWN[n].length; OWN[n].forEach(tally); }
    const pk = {}; for (const k in POOLS) { pk[k] = POOLS[k].length; pools += POOLS[k].length; POOLS[k].forEach(tally); } TOWN.forEach(tally);
    let nodes = 0, opts = 0; for (const t in TREES) for (const k in TREES[t].nodes) { nodes++; opts += TREES[t].nodes[k].opts.length; }
    return { per, pools: pk, own, pooled: pools, town: TOWN.length, townBlank: TOWN.filter(L => L.tok).length, cat, exCastle: EX.filter(x => x.where === 'castle').length, exTown: EX.filter(x => x.where === 'town').length, exLines: EX.reduce((a, x) => a + x.lines.length + x.seen.length, 0), trees: Object.keys(TREES).length, nodes, opts, heard: HEARD.length, total: ALL.length, threads: THREADS.length, visits: THREADS.reduce((a, t) => a + t.visits.length, 0), threadsTown: THREADS.filter(t => !OWN[t.who] && !roster(t.who)).length, ambient: mutN, ambientBy: Object.keys(MUT).reduce((o, k) => { o[k] = MUT[k].length; return o; }, {}) };
  }
  // a story's person may be found by trade and house in the town
  const treeFor = (test, name) => TREEFOR.push([test, name]);
  // existing stock lines of the household join each person's own (GameData.WHO, written before this layer)
  let stock = false; const adopt = () => { if (stock) return; const d = X.GameData; if (!d || !d.WHO) return; stock = true; for (const n in d.WHO) for (const t of d.WHO[n] || []) { if ((OWN[n] || []).some(o => o.text.slice(0, 24) === t.slice(0, 24))) continue; const L = compile('', t); L.own = n; L.stock = 1; (OWN[n] = OWN[n] || []).push(L); } };
  const api = { line: (p, c) => { adopt(); return line(p, c); }, tree, between, verbs, react, remember, heard, stats, who,
    say, pool, town, talk, grow, rumour, treeFor, thread, threads, mutter, ambient, _: { THREADS, MUT, OWN, POOLS, TOWN, EX, TREES, ALL, HEARD, tagsFor, holds, world, GROUP, TEMPERS, regard } };
  return api;
})();
if (typeof window !== 'undefined') window.Talk = Talk;
