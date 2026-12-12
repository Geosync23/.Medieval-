'use strict';
/*
 * Holding court as a staged scene (docs/DESIGN.md 4.3) instead of a stack of parchment cards.
 *
 *   THE HALL FILLS   From half past seven the day's petitioners (the cast of every matter on the roll) and a crowd of
 *                    townsfolk and courtiers come in by the east door of the throne room (W1) and take places: the
 *                    petitioners queue up the carpet in the order of the roll, the crowd sits on the benches and
 *                    stands at the back and along the walls.  The household keeps its own timetable (game_staff.js);
 *                    this file only gives it better marks in the hall (herald at his lectern, council by the throne).
 *   THE SITTING      The king may begin at eight.  Each matter: Rowan Tuck strikes his staff and announces; the parties
 *                    walk up to the bar; the text of the case is given a paragraph at a time in a lower panel, with the
 *                    speaker marked; the advisers in the hall give their advice; the rulings are the king's choices;
 *                    the outcome is shown while the parties bow and leave and the crowd reacts.  The writing, the
 *                    decision engine call and the rules for a hungry or tired king are those of GameUI.nextCase.
 *   THE CAST         castOf(case) derives who stands at the bar from `who` (names, "against", widow / boy / miller...),
 *                    with a stable look per name.  A case may carry `cast`, or have an entry in CAST below, to override:
 *                    { parties: ['Name' | { name, role, fem, child, n, top, hat, apron, key: [words] }], props: ['goose'], none, reader }
 *   THREE VIEWS      'hall' (the whole room), 'close' (zoomed on bar and throne, with a button to pull back and in again)
 *                    and 'inset' (the whole room, plus a framed close-up of the bar).  Kept in Game.S.seen.courtView.
 *
 * GameUI.court() hands over through Court.sit(ctx) and falls back to the cards when this file is not loaded or when
 * Court.plain is set (window.COURT_PLAIN before load; the test tools that click through cards use it).
 * For tools: Court.state(), Court.log, Court.castOf(id), Court.setView(k), Court.hall().
 */
window.Court = (function () {
  const $ = id => document.getElementById(id), S = () => Game.S, api = () => Castle.api, D = GameData;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const frac = (s, k) => (hash(s + '|' + (k || 0)) % 10007) / 10007;
  const snd = n => { if (window.Snd) Snd.sfx(n); };
  const HALL = 'W1', Z = 3.2, DOOR = [12.9, 31.2], THRONE = [9.5, 18.9, 4.1], BARY = 23.1, OPEN = 8;
  const VIEWS = ['hall', 'close', 'inset'], VNAME = { hall: 'Hall', close: 'Close', inset: 'Inset' };
  const C = { plain: !!window.COURT_PLAIN, active: false, log: [] };

  /* =====================================================================================
   * The household's marks in the hall (the room has a bar, benches, a lectern and a clerk's desk now)
   * ===================================================================================== */
  const MARKS = { 'w1.herald': [7.7, 21.8, Z, 0.35, 1], 'w1.finch': [10.7, 20.0, 3.6, -0.2, 1], 'w1.s0': [7.25, 20.1, 3.6, 0.5, 0.8], 'w1.s1': [11.7, 20.15, 3.6, -0.3, 1], 'w1.s2': [5.3, 21.9, Z, 1, 0.3],
    'w1.s3': [13.75, 24.7, Z, -1, 0.2], 'w1.s4': [13.2, 21.5, Z, -0.6, 0.8], 'w1.s5': [13.85, 22.1, Z, -0.6, 0.8], 'w1.s6': [5.2, 26.0, Z, 1, 0.2], 'amb.court': [12.95, 22.05, Z, -0.6, 0.8],
    'w1.g0': [5.4, 22.9, Z, 1, 0.5], 'w1.g1': [13.6, 23.0, Z, -1, 0.5], 'w1.g2': [7.8, 23.0, Z, 0.7, 0.7], 'w1.g3': [11.2, 23.0, Z, -0.7, 0.7], 'w1.g4': [7.8, 29.7, Z, 1, 0.5], 'w1.g5': [11.15, 29.2, Z, -1, 0.5],
    'w1.g6': [13.5, 29.9, Z, -1, 0.5], 'w1.g7': [13.5, 32.6, Z, -1, 0.5] };
  function marks() { if (typeof GameStaff === 'undefined' || !GameStaff.places) return; for (const k in MARKS) { const P = GameStaff.places[k], m = MARKS[k]; if (P && P.sit === undefined) { P.x = m[0]; P.y = m[1]; P.z = m[2]; P.fx = m[3]; P.fy = m[4]; } } }

  /* =====================================================================================
   * The cast of a matter
   * ===================================================================================== */
  const FEM = /\b(Goodwife|Goody|Widow|widow|Mistress|Lady|Dame|Mother|Queen|Princess|Duchess|wives|mothers|housemaid|spinster|midwife|herb-wife|girl|daughter|Agnes|Maren|Marren|Edith|Odile|Maud|Annis|Nell|Tilly|Joan|Hester|Dervla|Aveline|Meg|Hawise|Hilde|Greta|Sabine|Isolde|Elinor|Wren|Ada|Ottilie|Ilse|Isabeau|Alys)\b/;
  const NOBLE = /\b(Ser|Lord|Lady|Ambassador|envoy|knights?|Thane|King|Queen|Duchess|Prince|Princess|lords|aldermen|factor|herald|courier|mercer|physician)\b/, MONK = /\b(Father|Brother|monk|priest|friar|bishop|clerk|under-clerk|chaplain)\b/;
  const GUARD = /\b(Serjeant|serjeant|captain|watch|rider|soldier|grooms?|gaoler|men of the Host)\b/, APRON = /\b(baker|smith|miller|cook|midwife|cooper|butcher|mason|weaver|chandler|housemaid|potboy|cellarer)\b/;
  const CHILD = /\b(boy|girl|child|herd-boy|potboy|aged (?:five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen)|(?:nine|ten|eleven|twelve|thirteen|fourteen) years old|of (?:five|six|seven|eight)|fourteen, on)\b/;
  const GROUP = /\b(deputation|fishermen|wives|mothers|guild|Guild|wardens|Wardens|reeves|nephews|lords|aldermen|drovers|hamlet|men of|weavers|carters|households|party|retinue|companies|children|scullions|householders|stallholders|council)\b/;
  const PERSON = /\b(deputation|fishermen|wives|mothers|guild|wardens|reeves?|nephews|lords|aldermen|drovers?|hamlet|men|man|woman|weavers|carters|boy|girl|clerk|herald|courier|grooms|rider|widow|party|children|households|twins|captain|ale-conner|envoy|mason|serjeant|painter|person|scullions|householders|stallholders|deserter|herd-boy|ambassador|factor|ship's boy|nephews|survey party)\b/i;
  const NONE = /^(No petitioners?\b|No court\b|The long eve|The Honours|The eulogy|The last matter)/, GENERIC = /^(An?|The|Two|Three|Four|Eleven|Some|One)\b/;
  const TITLES = ['Lord', 'Lady', 'Ser', 'Master', 'Mistress', 'Father', 'Brother', 'Dame', 'Queen', 'Prince', 'Princess', 'Old', 'Serjeant'];
  const PROPS = [[/\bgoose\b/, 'goose'], [/\bstrongbox\b|in a box\b|with a box\b/, 'box'], [/\bcushion\b/, 'cushion'], [/\bsack\b/, 'sack'], [/\bforty sheep\b/, 'sheep'], [/\ba ham\b/, 'sack']];
  // by hand, where the words alone would stage it wrongly (ids as in GameData.C)
  const CAST = {
    goose2: { like: 'goose1' }, goose3: { like: 'goose1' }, goose4: { like: 'goose1' },
    pell1: { parties: [{ name: 'A deputation of the wards of Underwall', generic: true, n: 3, key: ['deputation', 'wards'] }, { name: 'Osbert Pell', back: true, key: ['Pell'] }] }, pell3k: { parties: [{ name: 'Osbert Pell', key: ['Pell'] }], props: ['box'] },
    envoy1: { parties: [{ name: 'Ser Casimir Vey', key: ['Vey', 'envoy', 'Casimir'] }] }, finger1: { parties: [{ name: 'The reeve of Upper Thorpe', generic: true, key: ['Upper'] }, { name: 'The reeve of Nether Thorpe', generic: true, key: ['Nether'] }], props: ['cushion'] },
    amb_tam: { parties: ['Prince Tam', 'Ambrose Thistlewood'] },
    drummer1: { parties: ['Serjeant Hob Carter', { name: 'Jory Pask', label: 'A deserter from the Host', child: true, key: ['deserter', 'boy'] }] }, drummer2: { parties: [{ name: 'Jory Pask', child: true, key: ['boy', 'Jory', 'Pask'] }] },
    fen0: { parties: ['Ser Bryn Oakes'] }, weir4: { parties: ['Hob Tanner', 'Ser Bryn Oakes'] },
    clans1: { parties: [{ name: 'A drover of the Greywall', generic: true, key: ['drover'] }, { name: 'Dervla of the Skarn', key: ['Dervla', 'Skarn'] }] },
    aurenne1: { parties: [{ name: 'Guillem d\'Ancy', label: 'The Lord Ambassador of Aurenne', n: 3, key: ['Ambassador', 'Aurenne', 'Ancy'] }] },
    will3: { parties: [{ name: 'Tilly Marsh', fem: true, apron: true }], props: ['cat@dais'] }, stone3: { props: ['stone'] }, finger2: { like: 'finger1', props: ['cushion', 'cushion'] },
    widow2s: { parties: ['Rowan Tuck', { name: 'Agnes Thorne', back: true }] }, hawk: { parties: ['Rowan Tuck'] },
    m_skarn_terms: { parties: [{ name: 'Dervla of the Skarn' }], props: ['sheep'] },
    apprentice: { parties: ['Hale Garrick', { name: 'A boy who will not give his name', generic: true, child: true, key: ['boy'] }] },
  };
  const ALIAS = [[/Ambassador of Aurenne|Guillem d'Ancy/, "Guillem d'Ancy"], [/\bDervla\b/, 'Dervla of the Skarn'], [/^Brannoc\b/, 'Brannoc'], [/\bOsbert Pell\b/, 'Osbert Pell']];
  // people who come back: one look for every hearing.  Whatever the announcements say of somebody is gathered here once (scan), under the name without its style.
  const PEOPLE = { "Guillem d'Ancy": { role: 'noble', top: 0x34508f, hat: 2 }, 'Dervla of the Skarn': { role: 'villager', fem: true, top: 0x4f6a3a, hat: 0 }, 'Brannoc': { role: 'villager', top: 0x3f5a34, hat: 0 }, 'Osbert Pell': { role: 'noble', top: 0x3a3a44, hat: 0 },
    'Casimir Vey': { role: 'noble', top: 0x2a2a30, hat: 0 }, 'Agnes Thorne': { role: 'villager', fem: true, top: 0x3a3a44, hat: 0 }, 'Joris Kemp': { role: 'noble', top: 0x2f6a7a }, 'Osric Vane': { role: 'noble', top: 0x7a1c22, hat: 0 }, 'Hob Tanner': { role: 'villager', apron: true }, 'Ned Crumb': { role: 'villager', apron: true, hat: 1 } };
  const pkey = name => name.replace(/^(Goodwife|Goodman|Goody|Master|Mistress|Old|Widow|Mother|Lord|Lady|Ser)\s+(?=\S)/, '');
  const RANK = { villager: 0, guard: 1, monk: 2, noble: 3 }; let scanned = false;
  function scan() { if (scanned) return; scanned = true; for (const k in PEOPLE) PEOPLE[k].set = true;
    for (const id in D.C) { let ps = []; try { ps = derive(D.C[id]).parties; } catch (e) { console.error(e); } const hd = D.C[id].cast || CAST[id]; if (hd && hd.parties) ps = ps.concat(hd.parties.filter(q => typeof q === 'object'));
      for (const q of ps) { if (q.house || q.generic || !q.name) continue; const k = pkey(q.name), r = PEOPLE[k] || (PEOPLE[k] = {}); if (r.set) continue; if (r.role === undefined || RANK[q.role || 'villager'] > RANK[r.role]) r.role = q.role || 'villager'; r.fem = r.fem || !!q.fem; r.child = r.child || !!q.child; r.apron = r.apron || !!q.apron; if (q.top !== undefined) r.top = q.top; if (q.hat !== undefined) r.hat = q.hat; } } }
  const known = q => { if (q.house || q.generic) return q; const r = PEOPLE[pkey(q.name)]; if (r) for (const k of ['role', 'fem', 'child', 'apron', 'top', 'hat']) if (r[k] !== undefined) q[k] = r[k]; q.pk = pkey(q.name); return q; };
  let HOUSE = null;
  function house(str) {      // a member of the household named in a phrase, or null
    if (typeof GameStaff === 'undefined') return null; if (!HOUSE) HOUSE = GameStaff.roster.map(R => { const t = R.name.split(' '), v = [R.name]; if (t.length > 1) { if (TITLES.indexOf(t[0]) >= 0) v.push(t[0] + ' ' + t[t.length - 1], t[0] + ' ' + t[1]); if (t.length > 2 && TITLES.indexOf(t[0]) >= 0) v.push(t.slice(1).join(' ')); } return { R, v, one: t.length === 1 }; });
    let best = null, bl = 0; for (const h of HOUSE) for (const v of h.v) { if (h.one ? str.trim() !== v : !new RegExp('(^|[^A-Za-z])' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z]|$)').test(str)) continue; if (v.length > bl) { bl = v.length; best = h.R; } }
    return best;
  }
  const citizen = name => { if (typeof Townfolk === 'undefined' || !Townfolk.list) return null; return Townfolk.list.find(c => c.name === name) || null; };
  function party(seg, side) {      // one segment of the announcement -> a party at the bar, or null
    seg = seg.replace(/^one\s+(?=[A-Z])/, ''); let np = seg.split(',')[0].trim().replace(/[.;]+$/, ''); if (!np) return null;
    if (/^(An? |The )?(letter|matter|river|swarm|will)\b/i.test(np) || /'s?\s+(answer|strongbox|charter|ledger)/.test(np) || (!/ of | from /.test(np) && /\b(Marches|March|Thorpe|Row|Lane)$/.test(np))) return null;
    np = np.replace(/\s+(who|whom|which|that)\s.*$/, ''); if (/^(the air|the state|the count|the bill|the support)\b/i.test(np)) return null;
    const R = house(np.split(/\s+/).slice(0, 4).join(' '));
    if (R) return { name: R.name, label: R.name, house: R, side, key: R.name.split(' ').filter(w => TITLES.indexOf(w) < 0), n: 1 };
    const generic = GENERIC.test(np) || /^[a-z]/.test(np), named = !generic && /^[A-Z]/.test(np);
    if (!named && !PERSON.test(np.split(/\s+/).slice(0, 5).join(' '))) return null;
    if (!named && !GENERIC.test(np.charAt(0).toUpperCase() + np.slice(1))) return null;
    if (named && /^(On|It|He|She|They|There|Found|Lord Finch has)\b/.test(np)) return null;
    const role = GUARD.test(seg) && !/formerly|pensioner|lately|under guard/.test(seg) ? 'guard' : MONK.test(np) ? 'monk' : NOBLE.test(np) || (named && NOBLE.test(seg.split(',').slice(0, 2).join(','))) ? 'noble' : 'villager';
    let name = named ? np : np.charAt(0).toUpperCase() + np.slice(1); for (const al of ALIAS) if (al[0].test(seg.split(/,\s*(?:who|concerning|for)\b/)[0])) { name = al[1]; break; }
    const stop = /^(the|and|of|a|an|who|with|for|his|her|has|have|is|in|on|to|at|by|from|both|that|which|she|he|they|it|again|late|their)$/i;
    const key = seg.split(/[^A-Za-z'-]+/).filter(w => w.length > 2 && !stop.test(w)).slice(0, 8);
    const n = /\bTwo\b|\btwins\b/.test(np) ? 2 : GROUP.test(np) || /\bthree of them\b/.test(seg) ? 3 : 1;
    return { name, label: named || name !== np.charAt(0).toUpperCase() + np.slice(1) ? (named ? np : name) : name, role, fem: FEM.test(np) || (generic && FEM.test(seg.split(',')[0])), child: CHILD.test(seg.split(/,\s*(?:who|and)\b/)[0]) && !/\bwith a (?:boy|girl|child)\b/.test(seg), apron: APRON.test(seg), side, key, n, generic };
  }
  function derive(c) {
    const who = String(c.who || ''), H = who.split(/\.\s+(?=[A-Z"])/)[0].replace(/\.$/, ''), cast = { parties: [], props: [], none: false, reader: null };
    const rd = /\bread by ([A-Z][A-Za-z' ]+?)(?:[.,;]|$)/.exec(who); if (rd) { cast.reader = rd[1].trim(); cast.none = true; return cast; }
    if (NONE.test(who)) { cast.none = true; return cast; }
    const segs = H.split(/\s*;\s*(?:and\s+)?(?:against\s+(?:him|her|them),?\s*)?|,?\s+against\s+|,\s+and\s+(?:between them,?\s*)?(?:behind (?:him|her),?\s*)?(?:with (?:him|her),?\s*)?(?:under [a-z ]+,\s*)?|\s+and\s+(?=[A-Z][a-z])|,?\s+and\s+(?=an?\s+(?:small\s+)?(?:boy|girl|man|woman|child|deserter)\b)|,\s+delivered by\s+|,?\s+with\s+(?=(?:an?|the|two|three|his|her)\s|[A-Z])/);
    let side = 0; const versus = /\bagainst\b/.test(H);
    for (const sg of segs) { if (!sg) continue; const p = party(sg, versus ? Math.min(1, side) : 0); if (p && cast.parties.length < 4 && !cast.parties.some(q => q.name === p.name && !/Odo/.test(p.name))) { cast.parties.push(p); side++; } }
    if (!cast.parties.length || /^The matter\b|^The council|^The war council|^The whole council/.test(who)) {      // "The matter of the wall. Ser Bryn Oakes reports..."
      const rest = who.split(/[.;:,]\s+/); for (const sg of rest) { const R = house(sg); if (R && cast.parties.length < 3 && !cast.parties.some(q => q.name === R.name)) cast.parties.push({ name: R.name, label: R.name, house: R, side: 0, key: R.name.split(' '), n: 1 }); }
    } else { const tail = who.slice(H.length); if (tail) for (const sg of tail.split(/[.;:,]\s+/)) { const R = /\b(attends|supports?|with him|with her|beside)\b/.test(sg) || /^And [A-Z]/.test(sg) ? house(sg) : null; if (R && cast.parties.length < 3 && !cast.parties.some(q => q.name === R.name)) cast.parties.push({ name: R.name, label: R.name, house: R, side: 1, key: R.name.split(' '), n: 1 }); } }
    if (cast.parties.length === 2 && !versus && /\b(each of whom|neighbours|cousins|twins|both of)\b/.test(who)) cast.parties[1].side = 1;
    for (const [re, k] of PROPS) if (re.test(who)) cast.props.push(k);
    return cast;
  }
  const CACHE = {};
  function castOf(id) {
    const c = typeof id === 'string' ? D.C[id] : id; if (!c) return { parties: [], props: [], none: true };
    if (CACHE[c.id]) return CACHE[c.id]; scan();
    const hand = c.cast || CAST[c.id] || null; let cast;
    if (hand && hand.like && D.C[hand.like]) { cast = Object.assign({}, castOf(hand.like)); if (hand.props) cast.props = hand.props.slice(); }
    else { cast = derive(c);
      if (hand) { if (hand.parties) cast.parties = hand.parties.map((p, i) => { if (typeof p === 'string') { const R = house(p); if (R) return { name: R.name, label: R.name, house: R, side: i ? 1 : 0, key: R.name.split(' '), n: 1 }; p = { name: p }; } return Object.assign({ label: p.name, role: 'villager', side: i ? 1 : 0, n: 1, key: p.name.split(' '), fem: FEM.test(p.name) }, p); }); if (hand.props) cast.props = hand.props.slice(); if (hand.none !== undefined) cast.none = hand.none; if (hand.reader) cast.reader = hand.reader; if (hand.parties) cast.none = false; }
      if (!cast.parties.length && !cast.none) {      // "The matter of the goose, resumed": whoever came the first time
        const stem = c.id.replace(/\d+[a-z]?$/, ''); let prev = null; if (stem !== c.id) for (let n = 1; n < 6; n++) { const q = D.C[stem + n]; if (q && q !== c && q.id < c.id) { const k = castOf(q.id); if (k.parties.length) { prev = k; break; } } }
        if (prev) cast = { parties: prev.parties, props: cast.props.length ? cast.props : prev.props, none: false, reader: null }; else cast.none = true; }
    }
    cast.parties.forEach(known); if (cast.parties.length > 1) for (const q of cast.parties) q.n = Math.min(q.n || 1, cast.parties.length > 2 ? 1 : 2);
    return (CACHE[c.id] = cast);
  }

  /* =====================================================================================
   * Figures
   * ===================================================================================== */
  let H = null;      // today's hall: { day, staff, docket, actors, seats, stand, gate }
  const present = R => { const m = R && GameStaff.sprite(R.name); return m && api().staff().indexOf(m) >= 0 && !m.off ? m : null; };
  function sprite(o, at) {      // o: { name, role, fem, child, top, hat, apron, cit, house }
    const A = api(), seed = hash(o.pk || o.name) % 9973; let m;
    if (o.house) { const L = o.house.look || {}; m = A.mkStaff({ role: o.house.role, name: o.house.name, at, fem: !!L.fem, top: L.top, hat: L.hat || 0, apron: !!L.apron }, 61 + o.house.i * 3); if (L.child) m.p.child = true; if (L.hair) m.p.hair = L.hair; m.p.hatc &= ~1; }
    else if (o.cit) { const c = o.cit, L = c.look || {}; m = A.mkStaff({ role: L.role || 'villager', name: c.name, at, top: c.top, fem: c.fem, hat: L.hat, apron: !!L.apron }, c.idx + 11); Object.assign(m.p, { child: c.age === 'child', skin: c.skin, hair: c.hair, bot: c.bot, hat: c.hat, hatc: c.hatc & ~1 }); }
    else { m = A.mkStaff({ role: o.role || 'villager', name: o.name, at, top: o.top, fem: !!o.fem, hat: o.hat, apron: !!o.apron }, seed); m.p.child = !!o.child; m.p.hatc &= ~1; if (o.role === 'noble' && o.top === undefined) m.p.top = [0x6a3a5a, 0x2f5a6a, 0x7a5a2a, 0x4a3a7a, 0x8a3a3a, 0x3a6a4a][seed % 6]; }
    m.ctl = true; m.canon = o.name; m.p.name = o.name; m.job = o.job || 'petitioner'; m.speed = 1.5 + frac(o.name, 3) * 0.3; m.p.phase = frac(o.name, 5) * 4; m.wait = 0;
    return m;
  }
  const lookOf = p => { if (p.house) return { name: p.name, house: p.house }; const c = p.generic ? null : citizen(p.name) || citizen(pkey(p.name)); return c ? { name: p.label || p.name, cit: c } : { name: p.label || p.name, pk: p.pk, role: p.role, fem: p.fem, child: p.child, top: p.top, hat: p.hat, apron: p.apron }; };
  const QX = [9.5], QY0 = 24.9;
  function queueSpots() {      // where each waiting party stands on the carpet, in the order of the roll
    if (!H) return; let y = QY0;
    for (const id of H.order) { const g = H.groups[id]; if (!g || g.called) continue; const w = g.actors.filter(a => a.state !== 'gone'); if (!w.length) continue;
      w.forEach((a, i) => { const col = i % 2, row = (i / 2) | 0; a.spot = { x: w.length === 1 ? 9.5 : 9.05 + col * 0.9, y: Math.min(37, y + row * 0.75), z: Z, fx: 0, fy: -1 }; });
      y += 1.15 + (((w.length - 1) / 2) | 0) * 0.75; }
  }
  function findSpots() {
    const A = api(), ok = (x, y) => { const n = A.nearest(x, y, Z, 0.5); return n && Math.hypot(n[0] - x, n[1] - y) < 0.24 && Math.abs(n[2] - Z) < 0.1; }, seats = [], stand = [], side = [];
    for (const q of B.pois || []) if (q.sit !== undefined && q.kind === 'sit' && q.x > 5 && q.x < 14 && q.y > 23.5 && q.y < 34) seats.push(window.COURT_SIDEWAYS ? { x: q.x, y: q.y, z: q.sit, sit: true, fx: q.x < 9.5 ? 1 : -1, fy: q.x < 9.5 ? -0.3 : -0.4, ax: q.x + (q.x < 9.5 ? 0.45 : -0.45), ay: q.y } : { x: q.x, y: q.y, z: q.sit, sit: true, fx: q.x < 9.5 ? 0.2 : -0.2, fy: -1, ax: q.x, ay: q.y - 0.45 });
    seats.sort((a, b) => (a.y - b.y) + (Math.abs(a.x - 9.5) - Math.abs(b.x - 9.5)) * 0.4);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = 6.1 + i * 0.85 + (r & 1 ? 0.4 : 0), y = 33.6 + r * 0.9; if (Math.abs(x - 9.5) < 0.9 && r < 1) continue; if (ok(x, y)) stand.push({ x, y, z: Z, fx: 0.15, fy: -1 }); }
    for (const y of [24.5, 25.4, 26.3, 27.2, 28.1]) if (ok(13.75, y)) side.push({ x: 13.75, y, z: Z, fx: -1, fy: -0.2 });
    for (const y of [25.1, 26.0, 26.9, 28.9, 29.7, 30.5, 32.4, 33.2]) if (ok(5.25, y)) side.push({ x: 5.25, y, z: Z, fx: 1, fy: -0.3 });
    for (const p of [[11.6, 33.0], [12.3, 33.3], [7.3, 33.0], [6.6, 32.9]]) if (ok(p[0], p[1])) stand.unshift({ x: p[0], y: p[1], z: Z, fx: p[0] < 9.5 ? 0.6 : -0.6, fy: -1 });
    return { seats, stand, side };
  }
  const BIG = /^(muster|after|council|march|osric|envoy|reckoning|burial|funeral|honours|eulogy|people30|queen1)/;
  function setup() {
    const s = S(); H = null; if (C.plain || s.today.court || Game.hour() >= 13 || !api().cur() || api().cur().id !== HALL) return;
    const docket = GameUI.buildDocket(), sp = findSpots(), names = {};
    H = { day: s.day, staff: api().staff(), docket, order: [], groups: {}, actors: [], spots: sp, gate: 0, props: [] };
    let k = 0; for (const it of docket) { if (typeof it !== 'string' || !D.C[it]) continue; addGroup(it, 7.5 + k * 0.055); k++; }
    for (const a of H.actors) names[a.o.name] = 1;
    // the crowd: townsfolk on the benches and at the back, courtiers along the walls
    const big = docket.some(it => typeof it === 'string' && BIG.test(it)) || s.day >= 22, want = Math.max(8, Math.min(sp.seats.length + sp.stand.length, Math.round(14 + Game.approval / 3.2 + (big ? 12 : 0) + (s.day % 7 === 2 ? 3 : 0))));
    const cits = (typeof Townfolk !== 'undefined' && Townfolk.list ? Townfolk.list : []).filter(c => c.age !== 'child' && !names[c.name]).map(c => [frac(c.name, s.day * 31 + 7), c]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const places = sp.seats.slice(0, Math.ceil(want * 0.72)).concat(sp.stand); let ci = 0;
    for (let i = 0; i < want && i < places.length && ci < cits.length; i++) { const c = cits[ci++]; H.actors.push({ kind: 'crowd', o: { name: c.name, cit: c, job: (c.title || c.job || 'townsman').toLowerCase() + ', come to see the court' }, spot: places[i], t: 7.5 + frac(c.name, s.day) * 0.62, state: 'wait' }); }
    const pool = (D.POOL && D.POOL.noble) || ['Lord Ashby', 'Lady Merrow', 'Ser Aubrey Lisle', 'Lady Ysolt Carew'], nn = Math.min(sp.side.length, 3 + (Game.S.est.nobles > 55 ? 2 : 0) + (big ? 2 : 0));
    for (let i = 0; i < nn; i++) { const name = pool[(s.day * 3 + i * 5) % pool.length]; if (names[name]) continue; names[name] = 1; H.actors.push({ kind: 'crowd', o: { name, role: 'noble', fem: /^Lady|^Dame/.test(name) || (!/^(Lord|Ser|Master)/.test(name) && frac(name, 2) < 0.5), job: 'of the court' }, spot: sp.side[(i * 3) % sp.side.length], t: 7.55 + frac(name, s.day) * 0.4, state: 'wait' }); }
    { const used = new Set(); for (const a of H.actors) if (a.kind === 'crowd') { if (used.has(a.spot)) a.spot = sp.side.find(q => !used.has(q)) || a.spot; used.add(a.spot); } }
    queueSpots();
    const h = Game.hour(); for (const a of H.actors) if (a.t + 0.08 <= h) place(a);      // those already here when the king walks in
    hideNatives();
  }
  function addGroup(id, t) {
    const cast = castOf(id), g = { id, cast, actors: [], called: false, done: false }; H.groups[id] = g; H.order.push(id);
    if (cast.none) return g;
    cast.parties.forEach((p, pi) => { if (p.house) return;      // the household comes from its own post, or is sent for
      const base = lookOf(p); for (let i = 0; i < (p.n || 1); i++) { const o = i ? { name: follower(p, i), role: p.role, fem: p.fem && !/deputation|guild|lords|reeves|men\b/i.test(p.name) ? true : frac(p.name, i) < (p.fem ? 0.9 : 0.25), apron: frac(p.name, i + 9) < 0.3, job: 'with ' + lower(p.label) } : Object.assign({ job: 'petitioner' }, base);
        const a = { kind: 'pet', o, g, party: pi, idx: i, t: t + i * 0.01, state: 'wait', spot: null }; g.actors.push(a); H.actors.push(a); } });
    return g;
  }
  const lower = s => /^(An?|The|Two|Three|Eleven) /.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  const follower = (p, i) => { const pool = (D.POOL && (D.POOL.masc || []).concat(D.POOL.fem || [])) || []; return pool.length ? pool[(hash(p.name) + i * 7) % pool.length] : p.name + ' (' + (i + 1) + ')'; };
  function hideNatives() { if (!H) return; for (const m of H.staff) { if (m.court) m.off = false; else if (!m.rost && m.o && (m.o.kinds || []).indexOf('court') >= 0) m.off = true; } }
  function spawn(a, at) {
    if (a.m) return a.m; const A = api(), n = A.nearest(at ? at[0] : DOOR[0], at ? at[1] : DOOR[1], Z, 1.5) || [DOOR[0], DOOR[1], Z];
    const m = sprite(a.o, [n[0], n[1], n[2]]); m.x = n[0] + (at ? 0 : (frac(a.o.name, 8) - 0.5) * 0.3); m.y = n[1] + (at ? 0 : (frac(a.o.name, 9) - 0.5) * 0.5); m.z = n[2]; m.court = a; a.m = m; a.bz = null; H.staff.push(m); return m;
  }
  function settle(a) { const m = a.m, sp = a.spot; if (!m || !sp) return; m.path = null; m.p.moving = false; if (sp.sit) { m.x = sp.x; m.y = sp.y; m.z = sp.z; m.p.sit = true; } else { m.p.sit = false; } m.p.fx = sp.fx; m.p.fy = sp.fy; a.state = 'placed'; a.bz = m.z; }
  function place(a) { if (!a.spot) return; const m = spawn(a, [a.spot.ax === undefined ? a.spot.x : a.spot.ax, a.spot.y]); if (!a.spot.sit) { const n = api().nearest(a.spot.x, a.spot.y, Z, 0.8); if (n) { m.x = n[0]; m.y = n[1]; m.z = n[2]; } } settle(a); }
  function route(m, pts) {      // a path through way-points; false when there is no way
    const A = api(); let x = m.x, y = m.y, out = [];
    for (const p of pts) { const n = A.nearest(p[0], p[1], p[2] === undefined ? Z : p[2], 1.2); if (!n) return false; if (Math.hypot(n[0] - x, n[1] - y) < 0.05) continue; const pp = A.findPath(x, y, n[0], n[1]); if (!pp) return false; out = out.concat(pp); x = n[0]; y = n[1]; }
    m.p.sit = false; m.path = out.length ? out : null; return true;
  }
  function send(a, sp, via) {      // walk an actor to a spot; if there is no way he is simply put there
    const m = a.m; if (!m) return; if (m.p.sit) { m.p.sit = false; const n = api().nearest(a.spot && a.spot.ax !== undefined ? a.spot.ax : m.x, m.y, Z, 1.2); if (n) { m.x = n[0]; m.y = n[1]; m.z = n[2]; } }
    a.spot = sp; a.state = 'coming'; const tx = sp.ax === undefined ? sp.x : sp.ax, ty = sp.ay === undefined ? sp.y : sp.ay;
    if (!route(m, (via || []).concat([[tx, ty, sp.sit ? Z : sp.z]]))) { const n = api().nearest(tx, ty, Z, 1.5); if (n) { m.x = n[0]; m.y = n[1]; m.z = n[2]; } m.path = null; }
    if (!m.path) settle(a);
  }
  function arrive(a) { spawn(a); const inAisle = a.kind === 'pet'; send(a, a.spot, inAisle ? [[10.3, 31.0]] : a.spot.y < 31 && a.spot.x > 9.5 ? [[12.9, 30.2]] : [[10.2, 31.6]]); if (!C.active) snd('step'); }
  function depart(a, slow) { const m = a.m; if (!m || a.state === 'gone') return; m.face = null; if (a.state === 'leaving' && m.path) return; a.state = 'leaving'; m.p.sit = false; if (a.spot && a.spot.sit) { const n = api().nearest(a.spot.ax, a.spot.ay, Z, 1.2); if (n) { m.x = n[0]; m.y = n[1]; m.z = n[2]; } } m.speed = slow ? 1.15 : 1.9 + frac(a.o.name, 4) * 0.4;
    const via = m.y < 30 && m.x < 12.6 ? [[Math.abs(m.x - 9.5) < 1.3 ? 10.25 : m.x, Math.min(m.y, 30.4)], [10.4, 30.5]] : [];
    if (!route(m, via.concat([[DOOR[0] + 0.5, DOOR[1]]]))) remove(a); else if (!m.path) remove(a); }
  function remove(a) { const m = a.m; a.state = 'gone'; if (!m) return; const i = H ? H.staff.indexOf(m) : -1; if (i >= 0) H.staff.splice(i, 1); a.m = null; if (a.g && C.log) { const L = C.log.find(q => q.id === a.g.id); if (L && a.g.actors.every(q => q.state === 'gone')) L.left = true; } }
  function teardown() { if (!H) return; for (const a of H.actors) if (a.m) { const i = H.staff.indexOf(a.m); if (i >= 0) H.staff.splice(i, 1); a.m = null; } for (const t of H.temps || []) { const i = H.staff.indexOf(t); if (i >= 0) H.staff.splice(i, 1); } H = null; }
  // moving, when the castle's own clock is stopped (the sitting) and when it is not
  function follow(m, dt, k) {
    if (!m.path || !m.path.length) { m.p.moving = false; m.path = null; return false; }
    let st = (m.speed || 1.4) * dt * (k || 1);
    while (st > 0 && m.path && m.path.length) { const t = m.path[0], dx = t[0] - m.x, dy = t[1] - m.y, d = Math.hypot(dx, dy); if (d <= st) { m.x = t[0]; m.y = t[1]; m.path.shift(); st -= d; } else { m.x += dx / d * st; m.y += dy / d * st; m.p.fx = dx / d; m.p.fy = dy / d; st = 0; } }
    const z = api().zAt(m.x, m.y); if (z === z) m.z += (z - m.z) * Math.min(1, dt * 14);
    m.p.moving = true; m.p.phase += dt * (m.speed || 1.4) * 5; if (!m.path || !m.path.length) { m.path = null; m.p.moving = false; } return true;
  }
  function arrivals() {      // whoever has finished walking takes his place, or is gone
    if (!H) return; for (const a of H.actors) { const m = a.m; if (!m || m.path) continue; if (a.state === 'coming') settle(a); else if (a.state === 'leaving') remove(a); }
    for (const t of H.temps || []) if (t.goHome && !t.path) { t.goHome = false; if (t.tempOut) { const i = H.staff.indexOf(t); if (i >= 0) H.staff.splice(i, 1); t.gone = true; } else if (t.home) { t.p.fx = t.home[3]; t.p.fy = t.home[4]; } }
  }

  /* =====================================================================================
   * Before the sitting: the hall fills by the clock
   * ===================================================================================== */
  let waiting = null, ctx = null;
  Castle.on('enter', a => { stopWait(); teardown(); if (a.id === HALL) { marks(); setup(); } });
  Castle.on('update', dt => {
    if (!H) return; const s = S(), h = Game.hour();
    if (s.day !== H.day) { teardown(); setup(); if (!H) return; }
    hideNatives();
    if (s.today.court && !C.active) { let any = false; for (const a of H.actors) if (a.m) { any = true; if (a.state !== 'leaving') { a.late = (a.late === undefined ? (a.kind === 'pet' ? 0 : frac(a.o.name, 3) * 5) : a.late) - dt; if (a.late <= 0) depart(a); } } arrivals(); if (!any) teardown(); return; }
    H.gate -= dt; for (const a of H.actors) if (a.state === 'wait' && a.t <= h && H.gate <= 0) { arrive(a); H.gate = waiting && waiting.fast ? 0.12 : 0.45; }
    arrivals();
    if (waiting) {
      const K = api().K(); if (!K.p.sit || K.path || K.hold) { stopWait(true); return; }
      if (waiting.fast) { if (RAIL()) { const m = Math.min(OPEN * 60 + 1, S().min + dt * 2.2); Game.setClock(m, hhmm(m)); } else Game.pass(dt * (960 / 1800) * 11); for (const a of H.actors) if (a.m && a.m.path) follow(a.m, dt, 1.2); for (const m of H.staff) if (m.rost && m.path) follow(m, dt, 1.0); }
      if (Game.hour() >= OPEN) { const c = ctx; stopWait(false); if (RAIL()) Game.setClock(495, '08:00'); begin(c); } else if (waiting.fast) waitText();
    }
  });
  // Under the railroad the clock stands still, so the court phase begins at half past seven (game_phase.js) and the wait itself
  // moves it to eight: the king takes the chair and watches the hall fill, as before the phases.  (window.COURT_FULL = 1: the hall already full.)
  const RAIL = () => !!(Game.railroad && Game.railroad());
  const hhmm = m => { m = Math.floor(m); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
  function waitText() { const e = P.box.querySelector('.ssay'); if (e) e.textContent = 'The hall is filling. ' + Game.clock() + '. ' + (H ? H.actors.filter(a => a.m).length : 0) + ' have come up the hill so far.'; }
  function startWait() {
    waiting = { fast: false }; ctx.seat(true); document.body.classList.add('courting'); view = 'hall'; wide = false; zoom0 = api().zoom(); Castle.look = { w: 1 };
    show({ who: 'Lord Aldous Finch', sub: 'Chancellor · ' + Game.clock(), text: 'The court sits at eight, Your Grace. They are still coming up the hill; Rowan has not finished with his staff. You may sit and watch them arrive, if it please you.', keep: true,
      ops: [{ t: 'Wait for eight o\'clock', on: () => { waiting.fast = true; show({ who: 'The throne room', text: '', tell: true, keep: true, ops: [{ t: 'Rise, and come back at eight', go: true, on: () => stopWait(true) }] }); waitText(); } }, { t: 'Rise, and come back at eight', on: () => stopWait(true) }] });
    const f = figure('Lord Finch'); P.mark = f || null;
    if (RAIL()) {      // no choice to make: he sits, and they come in
      waiting.fast = true;
      show({ who: 'The throne room', text: '', tell: true, keep: true, ops: [{ t: 'Call them to order now', go: true, on: () => { if (waiting) Game.setClock(OPEN * 60 + 1, '08:00'); } }] }); waitText();
    }
  }
  function stopWait(unseat) { if (!waiting) return; waiting = null; hide(); document.body.classList.remove('courting'); if (unseat !== false) { Castle.look = { w: $('view').width / zoom0 }; lookT = { t: 1.2 }; } if (unseat && ctx) { const K = api().K(); if (K.p.sit) ctx.seat(false); } }

  /* =====================================================================================
   * The panel
   * ===================================================================================== */
  const P = { box: null, mark: null, t0: 0, tap: null, bar: null, inset: null, ictx: null };
  {
    const st = el('style'); st.textContent = '#cpanel{position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:7;display:none;width:min(560px,100vw);max-height:46vh;overflow-y:auto;box-sizing:border-box;background:#e9dcb8;color:#2a1c10;border:2px solid #1b1520;border-bottom:0;box-shadow:inset 0 0 0 2px #c9b684,0 -3px 0 #0b090e;padding:10px 14px 12px;padding-bottom:max(12px,env(safe-area-inset-bottom));cursor:pointer;-webkit-user-select:none;user-select:none}' +
      '#cpanel.on{display:block}#cpanel.on.bub{display:none}#cpanel.tell .ssay{font-style:italic}#cpanel.aside{background:#f4ecd2;border-left:6px solid #2f5a52}#cpanel.aside .swho{color:#2f5a52}#cpanel .ssay{font-size:14.5px;line-height:1.45;min-height:62px}#cpanel .sop{padding:9px 11px;margin-top:6px;font-size:13.5px}#cpanel .sop.off{opacity:.45}#cpanel .sop.quiet{background:#5a4a5c;width:auto;display:inline-block;font-size:11px;padding:6px 9px;text-transform:uppercase;letter-spacing:.5px}' +
      '#cpanel .cruled{font-weight:700;font-size:14px;margin:0 0 5px}#cpanel .cfx{margin:6px 0 0}#cpanel .crow{display:flex;justify-content:space-between;align-items:center;gap:8px}#cpanel .crow .sop.go{margin-left:auto}' +
      '#cbar{position:fixed;right:6px;z-index:7;display:none;gap:5px}#cbar.on{display:flex}#cbar button{font-size:10px;padding:6px 8px;border-left-width:2px;background:#3b2f3f;color:#f1e6c8;letter-spacing:.5px}' +
      'body.sitting #tf-layer,body.sitting .cbub,body.sitting #moment{display:none!important}' +
      'body.courting #labels,body.courting #spots,body.courting #llabels,body.courting #bell,body.courting .bar,body.courting #gmark,body.courting #garrow,body.courting .wprompt{display:none!important}' +
      '#spots{z-index:3}' +
      '#cinset{position:fixed;z-index:6;display:none;border:2px solid #1b1520;box-shadow:inset 0 0 0 2px #c9a04a,0 3px 0 #0b090e,0 0 0 2px #c9a04a;background:#0e0b12;image-rendering:pixelated;image-rendering:crisp-edges}#cinset.on{display:block}';
    document.head.appendChild(st);
  }
  function dom() {
    if (P.box) return;
    P.box = el('div'); P.box.id = 'cpanel'; document.body.appendChild(P.box);
    P.bar = el('div'); P.bar.id = 'cbar'; document.body.appendChild(P.bar);
    P.inset = el('canvas'); P.inset.id = 'cinset'; document.body.appendChild(P.inset); P.ictx = P.inset.getContext('2d');
    P.box.addEventListener('click', e => { if (performance.now() - P.t0 < 160) return; if (P.tap) { const f = P.tap; P.tap = null; snd('click'); f(); } });
    $('view').addEventListener('pointerup', () => { if (!C.active || performance.now() - P.t0 < 160) return; if (P.tap) { const f = P.tap; P.tap = null; snd('click'); f(); } });
  }
  // show({ who, sub, text, tell, aside, mark, ruled, moved, ops: [{ t, note, off, on, go, quiet }], keep }): with no ops a tap anywhere goes on
  /* Short quoted speech from somebody standing in the hall goes over that person's head as a bubble; the herald's call, narration,
   * anything long and every choice stay in the panel. The panel is still filled (hidden) so that what is being said can be read from it. */
  const BUB_MAX = 190;
  function speech(o) {
    if (C.noBubbles || window.SCENE_PLAIN || o.tell || o.ops || o.ruled || !o.who || !o.mark || o.text == null || o.mark === api().K() || /^Matter /.test(o.sub || '')) return null;
    let t = String(o.text).trim(); const m = t.match(/^[^"“]{0,48}:\s*(["“][\s\S]*)$/); if (m) t = m[1];
    if (o.sub !== 'advises' && !(/^["“]/.test(t) && /["”]$/.test(t))) return null;
    t = t.replace(/^["“]/, '').replace(/["”]$/, ''); if (/["“”]/.test(t) || t.length > BUB_MAX) return null; return t;
  }
  function placeBub() {
    const q = P.bub; if (!q || !P.bubEl) return; const m = q.m, e = P.bubEl, sc = api().toScreen(m.x, m.y, m.z + (m.p.sit ? 1.65 : 2.0)), w = e.offsetWidth / 2 + 6, h = e.offsetHeight, hud = $('hud') ? $('hud').getBoundingClientRect().bottom : 0, bar = $('cbar') ? $('cbar').getBoundingClientRect() : null;
    const top = Math.max(hud, bar && bar.height && bar.top < 200 ? bar.bottom : 0) + h + 8, x = Math.max(w, Math.min(innerWidth - w, sc[0])), y = Math.max(top, Math.min(innerHeight - 120, sc[1] - 6));
    e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--tx', Math.max(-(w - 22), Math.min(w - 22, sc[0] - x)) + 'px');
  }
  function bubble(o, t) {
    if (!P.bubEl) { P.bubEl = el('div'); P.bubEl.id = 'cbub'; document.body.appendChild(P.bubEl); }
    P.bubEl.className = 'sbub on' + (o.aside ? ' amb' : ''); P.bubEl.innerHTML = '<div class="wname">' + esc(o.who) + (o.sub === 'advises' ? ' · advises' : '') + '</div><span class="bmore">&#9662;</span><div class="wtext">' + esc(t) + '</div>';
    P.bub = { m: o.mark }; placeBub();
  }
  function noBub() { P.bub = null; if (P.bubEl) P.bubEl.className = 'sbub'; }
  function show(o, done) {
    dom(); const b = P.box, sp = speech(o); if (sp) bubble(o, sp); else noBub(); b.className = 'on' + (sp ? ' bub' : '') + (o.tell ? ' tell' : '') + (o.aside ? ' aside' : ''); b.innerHTML = ''; P.t0 = performance.now(); P.mark = o.mark || null; P.tap = null;
    if (o.who) b.appendChild(el('div', 'swho', esc(o.who) + (o.sub ? ' <i>' + esc(o.sub) + '</i>' : '')));
    if (o.ruled) b.appendChild(el('div', 'cruled', esc(o.ruled)));
    if (o.text !== null) b.appendChild(el('div', 'ssay', esc(o.text || '')));
    if (o.moved && o.moved.length) b.appendChild(el('div', 'cfx', o.moved.map(m => '<span class="' + (m[1] > 0 ? 'up' : 'dn') + '">' + esc(m[0]) + ' ' + (m[1] > 0 ? '&#9650;' : '&#9660;') + '</span>').join(' ')));
    if (!o.ops) { b.appendChild(el('div', 'smore', '&#9662; tap')); P.tap = () => { if (done) done(); }; b.scrollTop = 0; return; }
    let row = null;
    for (const op of o.ops) { const bt = el('button', 'sop' + (op.off ? ' off' : '') + (op.go ? ' go' : '') + (op.quiet ? ' quiet' : ''), esc(op.t) + (op.note ? '<small>' + esc(op.note) + '</small>' : ''));
      if (!op.off) bt.onclick = e => { e.stopPropagation(); if (performance.now() - P.t0 < 160) return; snd('click'); if (op.on) op.on(); if (done) done(op); };
      if (op.go && o.ops.length === 1 && !o.keep && !op.off) P.tap = () => { if (done) done(op); };
      if (op.go || op.quiet) { if (!row) { row = el('div', 'crow'); b.appendChild(row); } row.appendChild(bt); } else b.appendChild(bt); }
    b.scrollTop = 0;
  }
  function hide() { noBub(); if (P.box) { P.box.className = ''; P.tap = null; P.mark = null; } }
  const say = o => new Promise(r => show(o, r));

  /* =====================================================================================
   * The sitting
   * ===================================================================================== */
  let hurry = 1, temps = [], spoken = null, view = 'hall', wide = false, zoom0 = 0, lookT = null, crowdT = 0;
  const cur = () => (S().seen && S().seen.courtView) || 'hall';
  function figure(name) {      // the figure in the hall that goes with a name in the text, if there is one
    if (!name || !H) return null; const R = house(name); if (R) { const m = present(R); if (m) return m; const t = (H.temps || []).find(q => q.canon === R.name && !q.gone); if (t) return t; }
    for (const a of H.actors) if (a.m && a.o.name === name) return a.m; return null;
  }
  const ADV = [[13.1, 23.9], [5.9, 23.4], [13.7, 23.6], [5.3, 24.0], [13.2, 24.9]];
  function summon(R, at, job) {      // one of the household who is not in the hall this morning: a figure for the length of the sitting
    if (!R || (GameStaff.where(R.name) || {}).a === 'away') return null; let t = (H.temps || []).find(q => q.canon === R.name && !q.gone); if (t) return t;
    t = sprite({ name: R.name, house: R, job: job || R.job }, [at[0], at[1], Z]); const n = api().nearest(at[0], at[1], Z, 1.5); if (n) { t.x = n[0]; t.y = n[1]; t.z = n[2]; } t.temp = true; t.speed = 2.3; (H.temps = H.temps || []).push(t); H.staff.push(t); return t;
  }
  const tagBubbles = () => { for (const e of document.body.children) if (e.tagName === 'DIV' && !e.id && /max-width:\s*(190|200)px/.test(e.getAttribute('style') || '')) e.classList.add('cbub'); };      // mutterings (talk_wire.js, game_staff.js) must not hang in the air while the clock is stopped
  function begin(c) {
    ctx = c; const s = S(); if (!H || H.day !== s.day) { teardown(); H = null; const pl = C.plain; C.plain = false; setup(); C.plain = pl; }
    if (!H) return false;
    dom(); C.active = true; document.body.classList.add('courting'); tagBubbles(); document.body.classList.add('sitting'); Castle.paused = true; C.log = []; hurry = 1; view = cur(); wide = false; if (!Castle.look) zoom0 = api().zoom(); lookT = null; if (Castle.look) Castle.look.w = 1; ctx.seat(true); if (window.Snd) Snd.music('court'); GameUI.tip('court'); GameUI.closePrompt();
    for (const e of document.body.children) if (e.tagName === 'DIV' && !e.id && /max-width:\s*(190|200)px/.test(e.getAttribute('style') || '')) e.style.display = 'none';      // a muttering caught in mid-air when the clock stopped
    // the roll as it stands now (it was read when the hall opened; a follow-up may have been added since)
    const docket = c.docket; for (const it of docket) if (typeof it === 'string' && D.C[it] && !H.groups[it]) addGroup(it, 0);
    H.order = docket.filter(it => typeof it === 'string' && H.groups[it]); for (const id in H.groups) if (H.order.indexOf(id) < 0) { for (const a of H.groups[id].actors) { a.kind = 'crowd'; a.g = null; if (!a.spot) a.spot = H.spots.stand[(hash(a.o.name) % Math.max(1, H.spots.stand.length))] || { x: 9.5, y: 35, z: Z, fx: 0, fy: -1 }; } delete H.groups[id]; }
    queueSpots(); const h = Game.hour();
    for (const a of H.actors) { if (a.state === 'wait' && a.t <= h + 0.02) place(a); else if (a.state === 'coming') settle0(a); }      // stragglers (state 'wait') go on arriving during the sitting
    for (const a of H.actors) if (a.kind === 'pet' && a.m && a.state === 'placed' && a.spot && Math.hypot(a.m.x - a.spot.x, a.m.y - a.spot.y) > 0.3) send(a, a.spot);
    // advisers named on today's roll who keep other posts at this hour are sent for
    let k = 0; const tired = s.needs.rest < 25;
    for (const id of H.order) { const cc = D.C[id], adv = tired ? (cc.advice || []).slice(0, 1) : cc.advice || []; for (const a of adv) { const R = a && house(a[0]); if (R && !present(R) && k < ADV.length) { if (summon(R, ADV[k], R.job)) { const t = H.temps[H.temps.length - 1]; if (!t.home) { t.home = [t.x, t.y, t.z, t.x < 9.5 ? 0.8 : -0.8, -0.5]; t.p.fx = t.home[3]; t.p.fy = t.home[4]; k++; } } } } }
    bar(); run(); return true;
  }
  const settle0 = a => { const m = a.m, sp = a.spot; if (!sp.sit) { const n = api().nearest(sp.x, sp.y, Z, 0.8); if (n) { m.x = n[0]; m.y = n[1]; m.z = n[2]; } } settle(a); };
  function barSpots(cast) {      // where each party stands at the bar
    const two = cast.parties.length > 1, out = [];
    cast.parties.forEach((p, i) => { const n = cast.parties.length, x = n === 1 ? 8.95 : n === 2 ? 8.5 + i * 0.78 : 8.45 + i * 0.45, back = p.back ? 2.3 : 0; out.push({ x, y: BARY + back + (n > 2 && i === 1 ? 0.3 : n === 2 ? i * 0.12 : 0), z: Z, fx: two ? (i === 0 ? 0.35 : -0.35) : 0, fy: -1 }); });
    return out;
  }
  function callUp(g) {      // the parties come to the bar; the rest of the queue closes up
    g.called = true; const cast = g.cast, spots = barSpots(cast); g.figs = []; g.homes = [];
    cast.parties.forEach((p, pi) => { const sp = spots[pi];
      if (p.house) { let m = present(p.house); if (m && (m.p.sit || m.fixed)) { g.figs[pi] = m; return; }      // the queen speaks from her chair
        if (m) { g.homes.push([m, m.x, m.y, m.z, m.p.fx, m.p.fy]); m.speed = 2.2; if (!route(m, [[sp.x, sp.y]])) { m.x = sp.x; m.y = sp.y; m.z = Z; } m.face = [sp.fx, sp.fy]; }
        else { m = summon(p.house, [DOOR[0], DOOR[1]], 'petitioner'); if (m) { m.tempOut = true; m.home = null; if (!route(m, [[10.3, 31.0], [sp.x, sp.y]])) { m.x = sp.x; m.y = sp.y; m.z = Z; } m.face = [sp.fx, sp.fy]; } }
        g.figs[pi] = m || null; return; }
      const mine = g.actors.filter(a => a.party === pi); mine.forEach((a, i) => { if (a.state === 'gone') return; if (!a.m) { spawn(a); a.m.speed = 2.6; } else a.m.speed = 2.3;
        const s2 = i === 0 ? sp : { x: sp.x + (i % 2 ? -0.3 : 0.32) + (cast.parties.length > 1 ? (pi === 0 ? -0.15 : 0.1) : 0), y: sp.y + 0.6 + ((i - 1) >> 1) * 0.5 + (cast.parties.length > 1 ? 0.25 : 0), z: Z, fx: sp.fx, fy: -1 };
        send(a, s2, a.m.y > 30.5 ? [[10.3, 31.0]] : []); a.atBar = true; a.m.face = [s2.fx, s2.fy]; if (i === 0) g.figs[pi] = a.m; }); });
    queueSpots(); for (const a of H.actors) if (a.kind === 'pet' && a.g && !a.g.called && a.m && a.state !== 'gone' && a.spot && (a.state === 'wait' || Math.hypot(a.m.x - a.spot.x, a.m.y - a.spot.y) > 0.2)) send(a, a.spot);
    // what they have brought
    g.props = (cast.props || []).map((k, i) => { const dais = /@dais/.test(k), o = g.figs[0] || null; return { kind: k.replace(/@.*/, ''), owner: dais ? null : o, x: dais ? 10.9 : o ? o.x : 9.5, y: dais ? 20.9 : o ? o.y + 0.5 : 26, z: dais ? 3.4 : Z, tx: cast.parties.length > 1 ? 8.95 + i * 0.4 : 8.45 + i * 0.4, ty: BARY + 0.62 + (cast.parties.length > 1 ? 0.1 : -0.1), ph: 0, face: 1 }; });
    H.props = g.props;
  }
  function atBar(g) {      // by the time the king rules, everybody is where he should be
    let ok = true; const spots = barSpots(g.cast);
    g.cast.parties.forEach((p, pi) => { const m = g.figs[pi]; if (!m) { if (p.house && (GameStaff.where(p.house.name) || {}).a === 'away') return; ok = false; return; } if (m.p.sit || m.fixed) return; if (m.path) { const e = m.path[m.path.length - 1]; m.x = e[0]; m.y = e[1]; m.z = Z; m.path = null; m.p.moving = false; } if (m.face) { m.p.fx = m.face[0]; m.p.fy = m.face[1]; } if (Math.hypot(m.x - spots[pi].x, m.y - spots[pi].y) > 0.45) ok = false; });
    for (const a of g.actors) if (a.m && a.state === 'coming') { const e = a.m.path && a.m.path[a.m.path.length - 1]; if (e) { a.m.x = e[0]; a.m.y = e[1]; a.m.z = Z; } settle(a); }
    return ok;
  }
  function dismiss(g, mood) {      // mood: 1 pleased, 0 even, -1 crushed
    for (const a of g.actors) if (a.m) { a.bow = 0.7; a.leaveIn = 0.75 + a.idx * 0.15 + a.party * 0.1; a.slow = mood < 0; }
    for (const h of g.homes || []) { const m = h[0]; m.bowT = 0.7; m.goT = 0.8; m.back = h; }
    for (const m of g.figs || []) if (m && m.tempOut) { m.bowT = 0.7; m.goT = 0.8; }
    g.done = true; g.gone = true; if (!g.actors.length) { const L = C.log.find(q => q.id === g.id); if (L) L.left = true; }
    for (const p of g.props || []) if (p.owner) p.leave = true;
  }
  function crowd(kind) { if (!H) return; for (const a of H.actors) if (a.kind === 'crowd' && a.m && a.state === 'placed') { if (kind === 'cheer') { a.hop = 1.3 + frac(a.o.name, 2) * 0.5; a.hopD = frac(a.o.name, 6) * 0.35; } else if (frac(a.o.name, crowdT | 0) < 0.6) { a.turn = 1.6 + frac(a.o.name, 1); a.m.p.fx = (frac(a.o.name, 7) < 0.5 ? -1 : 1) * 0.8; a.m.p.fy = kind === 'murmur' ? 0.5 : -0.3; } } }
  // the text of a case, a paragraph at a time, and who is speaking each piece
  function lines(c, g) {
    const out = [], cast = g.cast, lead = (g.figs || [])[0] || null, reader = cast.reader ? figure(cast.reader) : null;
    const whoSays = (outside, prev) => { let best = -1, bs = 0; cast.parties.forEach((p, i) => { let sc = 0; for (const k of p.key || []) if (k.length > 2 && new RegExp('\\b' + k.replace(/[^A-Za-z'-]/g, '') + '\\b', 'i').test(outside)) sc += /^[A-Z]/.test(k) ? 2 : 1; if (sc > bs) { bs = sc; best = i; } });
      if (best >= 0) return { who: cast.parties[best].label, mark: g.figs[best] || null }; const R = house(outside); if (R && /\b(says?|said|asks?|adds?|observes?|murmurs?|remarks?)\b/.test(outside)) return { who: R.name, mark: figure(R.name) }; return prev; };
    for (const para of c.text || []) { if (!para) continue; const txt = String(para).replace(/<[^>]+>/g, '');
      if (!/["“]/.test(txt)) { out.push({ who: cast.reader && reader ? cast.reader : '', sub: cast.reader ? 'reads' : '', text: txt, tell: !cast.reader, mark: reader || lead }); continue; }
      const parts = txt.split(/(?<=[.!?]["”]?)\s+(?=["“])/); let prev = cast.parties.length ? { who: cast.parties[0].label, mark: lead } : { who: '', mark: reader };
      const merged = []; for (const p of parts) { const outside = p.replace(/["“][^"”]*["”]?/g, ' '); const sp = whoSays(outside, null); if (merged.length && (!sp || sp.who === merged[merged.length - 1].sp.who) && (sp || /^\s*["“]/.test(p) && !outside.trim())) merged[merged.length - 1].t += ' ' + p; else merged.push({ t: p, sp: sp || (merged.length ? merged[merged.length - 1].sp : null) || whoSays(txt.replace(/["“][^"”]*["”]?/g, ' '), prev) }); }
      for (const mg of merged) { const quoted = /^\s*["“]/.test(mg.t); out.push({ who: quoted || mg.sp.who ? mg.sp.who : '', text: mg.t, tell: !mg.sp.who, mark: mg.sp.mark || lead }); prev = mg.sp; } }
    return out;
  }
  async function hear(i, docket) {
    const c = D.C[docket[i]], s = S(), hungry = s.needs.hunger < 25, tired = s.needs.rest < 25, g = H.groups[c.id] || addGroup(c.id, 0), cast = g.cast;
    const adv = tired ? (c.advice || []).slice(0, 1) : c.advice || []; if (i === 1) GameUI.tip('advice');
    const L = { id: c.id, parties: cast.parties.map(p => p.name), none: !!cast.none || !cast.parties.length, reached: null, left: null, option: null }; C.log.push(L);
    const herald = figure('Rowan Tuck'); hurry = 1; if (herald) { herald.hopT = 0.9; herald.hopN = 3; } snd('thump'); crowd('hush');
    callUp(g);
    await say({ who: 'Rowan Tuck', sub: 'Matter ' + (i + 1) + ' of ' + docket.length, text: c.who, mark: herald });
    // advice that can be a bubble is not tapped through: the advisers speak from their places, in turn, while the king weighs his ruling
    const advO = a => ({ who: a[0] || '', sub: a[0] ? 'advises' : '', text: a[1], aside: /Ambrose|ledger/.test(a[0]), tell: !a[0], mark: figure(a[0]) }), over = [];
    const body = lines(c, g), hearing = async () => { over.length = 0; for (const ln of body) await say(ln);
      for (const a of adv) { if (!a || !a[1]) continue; const o = advO(a), f = o.mark; if (speech(o)) { over.push(o); continue; } if (f && !f.p.sit) f.stepT = 1; await say(o); if (f) f.stepT = 0; } };
    let advT = null, advF = null; const stopAdv = () => { clearTimeout(advT); advT = null; if (advF) advF.stepT = 0; advF = null; noBub(); },
      turnAdv = k => { if (!over.length || !C.active) return; if (k >= over.length && !window.COURT_ADVICE_LOOP) { if (advF) advF.stepT = 0; advF = null; noBub(); return; }      /* each adviser speaks once (COURT_ADVICE_LOOP = 1: they go round again, as before) */ const o = over[k % over.length], t = speech(o); if (advF) advF.stepT = 0; advF = o.mark; if (advF && !advF.p.sit) advF.stepT = 1; if (t) bubble(o, t); L.advised = (L.advised || 0) + 1; advT = setTimeout(() => turnAdv(k + 1), 2400 + (t || '').length * 55); };
    await hearing();
    let o = null; while (!o) {
      const ops = c.options.map(q => ({ t: q.t, off: hungry && q.tone === 'kind' && c.options.length > 2, note: hungry && q.tone === 'kind' && c.options.length > 2 ? 'too hungry to be patient' : (q.mission ? 'opens a mission' : ''), o: q }));
      ops.push({ t: 'Hear it again', quiet: true, again: true });
      const asked = say({ who: 'The king rules', sub: c.who.length > 64 ? c.who.slice(0, 61).replace(/\s+\S*$/, '') + '…' : c.who, text: null, ops, mark: api().K() }); turnAdv(0);
      const pick = await asked; stopAdv();
      if (pick.again) { await hearing(); continue; } o = pick.o; }
    L.reached = L.none ? null : atBar(g);
    const moved = Game.choose(o); Game.take(c.id); GameUI.react('ruling', { id: c.id, tone: o.tone, option: o.t });
    L.option = o.t; const est = (o.fx && (o.fx.commons || 0)) || 0, mood = o.tone === 'kind' || est > 1 ? 1 : o.tone === 'stern' && est <= 0 ? -1 : 0;
    snd(est > 0 ? 'success' : est < 0 ? 'fail' : 'coin'); crowd(est > 0 ? 'cheer' : est < 0 ? 'murmur' : 'hush'); dismiss(g, mood);
    const last = i + 1 >= docket.length;
    await say({ who: 'The king has spoken', ruled: o.t, text: o.out || '', tell: true, moved, ops: [{ t: last ? 'Rise' : 'Call the next', go: true }], mark: (g.figs || [])[0] || null });
  }
  async function run() {
    const s = S(), docket = ctx.docket, n = docket.length, herald = figure('Rowan Tuck');
    try {
      if (herald) { herald.hopT = 0.9; herald.hopN = 3; } snd('thump');
      await say({ who: 'The throne room', sub: Game.clock(), text: 'Rowan Tuck strikes the floor three times with his staff. The hall settles.', tell: true, mark: herald });
      const notes = (s.needs.hunger < 25 ? ' You have not eaten. Patience will be hard to find this morning.' : '') + (s.needs.rest < 25 ? ' You are tired. Not all of the advice is reaching you.' : '');
      await say({ who: 'The court is in session', text: (n ? 'Lord Finch has ' + n + ' matter' + (n > 1 ? 's' : '') + ' on the roll this morning.' : 'The roll is empty. Lord Finch looks faintly ashamed of it.') + notes, tell: true, mark: figure('Lord Finch'), ops: [{ t: n ? 'Call the first' : 'Rise', go: true }] });
      for (let i = 0; i < n; i++) {
        if (typeof docket[i] === 'object') { hide(); await new Promise(r => { if (GameUI.scene(docket[i].scene, () => r()) === false) r(); }); Castle.paused = true; continue; }
        await hear(i, docket);
      }
    } catch (e) { console.error(e); }
    finish();
  }
  function finish() {
    hide(); P.bar.className = ''; P.inset.className = ''; C.active = false; document.body.classList.remove('courting'); document.body.classList.remove('sitting'); lookT = { w: api().zoom() ? $('view').width / zoom0 : 0, t: 1.4 }; Castle.look = { w: $('view').width / zoom0 };
    if (H) { for (const t of H.temps || []) if (!t.gone) { t.tempOut = true; t.goHome = true; t.speed = 1.6; if (!route(t, [[DOOR[0] + 0.5, DOOR[1]]]) || !t.path) { const i = H.staff.indexOf(t); if (i >= 0) H.staff.splice(i, 1); t.gone = true; } } H.props = []; }
    ctx.rise();
    // the sitting held the castle still: hand it back unless the rising itself opened a card or a scene (under the railroad nothing
    // does, and the king could neither move nor be walked up to by the Chamberlain)
    try { Castle.paused = !!(window.GameUI && GameUI.isOpen && GameUI.isOpen()); } catch (e) { Castle.paused = false; }
  }

  /* =====================================================================================
   * Views, the camera, the inset, and everything that moves while the castle's clock is stopped
   * ===================================================================================== */
  function setView(k) { if (VIEWS.indexOf(k) < 0) return; view = k; wide = false; S().seen.courtView = k; Game.save(); if (Castle.look) Castle.look.w = 1; bar(); }
  function bar() {
    dom(); const b = P.bar; b.innerHTML = ''; b.className = 'on';
    const v = el('button', '', 'View: ' + VNAME[view]); v.onclick = e => { e.stopPropagation(); snd('click'); setView(VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length]); }; b.appendChild(v);
    if (view === 'close') { const z = el('button', '', wide ? 'Zoom in' : 'Zoom out'); z.onclick = e => { e.stopPropagation(); snd('click'); wide = !wide; if (Castle.look) Castle.look.w = 1; bar(); }; b.appendChild(z); }
  }
  const FRAME = { hall: [9.3, 24.2, 3.6, 500, 70], close: [9.2, 21.9, 3.8, 272, 0], inset: [10.4, 23.6, 3.4, 540, 120] };      // x, y, z, scene pixels across a phone, css px lower than centre
  let lastT = 0;
  function stage(dt) {
    const hud = $('hud'), top = hud ? hud.getBoundingClientRect().bottom : 0, ph = P.box && P.box.className ? Math.max(150, P.box.offsetHeight) : 150, cv = $('view');
    P.bar.style.top = (top + 6) + 'px';
    const f = view === 'close' && wide ? FRAME.hall : FRAME[view]; let free0 = top, free1 = innerHeight - ph;
    // the inset: a framed close-up of the bar and the throne, above the panel
    if (view === 'inset') { const dpr = cv.width / innerWidth, sw = 216, sh = 168, k = Math.max(2, Math.floor(Math.min(innerWidth * 0.62, 330) * dpr / sw)), iw = sw * k, ih = sh * k, ic = P.inset; if (ic.width !== iw || ic.height !== ih) { ic.width = iw; ic.height = ih; ic.style.width = (iw / dpr) + 'px'; ic.style.height = (ih / dpr) + 'px'; }
      ic.className = 'on'; ic.style.left = '6px'; ic.style.top = (top + 6) + 'px';
      const src = api().canvas && api().canvas(), cx = E.sx(9.1, 21.6), cy = E.sy(9.1, 21.6, 3.95); if (src) { P.ictx.imageSmoothingEnabled = false; P.ictx.fillStyle = '#0e0b12'; P.ictx.fillRect(0, 0, iw, ih); P.ictx.drawImage(src, Math.round(cx - sw / 2), Math.round(cy - sh / 2), sw, sh, 0, 0, iw, ih); } }
    else P.inset.className = '';
    const L = Castle.look || (Castle.look = { w: 1 }); L.x = f[0]; L.y = f[1]; L.z = f[2]; if (L.w) L.w = Math.max(f[3], Math.min(f[3] * 1.2, f[3] * 1.1 * innerWidth / Math.max(200, free1 - free0))); L.oy = (free0 + free1) / 2 - innerHeight / 2 + f[4];
  }
  function step(dt) {      // the sitting's own clock
    if (!H) return; const k = hurry;
    for (const m of H.staff) { if (m.off) continue;
      if (m.path) follow(m, dt, k); else if (m.face && !m.p.sit) { const sp = m === P.mark; m.p.fx = sp ? 0.75 : m.face[0]; m.p.fy = sp ? -0.55 : m.face[1]; }      // whoever is speaking turns to the hall
      if (m.goT > 0) { m.goT -= dt * k; if (m.goT <= 0) { m.face = null; if (m.tempOut) { m.goHome = true; m.speed = 2.2; if (!route(m, [[10.3, 30.5], [DOOR[0] + 0.5, DOOR[1]]])) m.path = null; } else if (m.back) { const h = m.back; m.back = null; m.home = [h[1], h[2], h[3], h[4], h[5]]; m.goHome = true; m.speed = 2.2; if (!route(m, [[h[1], h[2], h[3]]])) { m.x = h[1]; m.y = h[2]; m.z = h[3]; } } } } }
    for (const a of H.actors) { if (!a.m) continue; if (a.leaveIn > 0) { a.leaveIn -= dt * k; if (a.leaveIn <= 0) depart(a, a.slow); } if (a.turn > 0) { a.turn -= dt; if (a.turn <= 0 && a.state === 'placed' && a.spot) { a.m.p.fx = a.spot.fx; a.m.p.fy = a.spot.fy; } } }
    H.gate -= dt; if (H.gate <= 0) { const a = H.actors.find(q => q.state === 'wait' && !(q.g && q.g.called)); if (a) { arrive(a); H.gate = 1.1; } }
    arrivals();
    // a remark somebody makes at a ruling (game_talk.js, game_staff.js) would hang in the air for ever while the clock is stopped
    for (const e of document.body.children) if (e.tagName === 'DIV' && !e.id && e.style.display !== 'none' && /max-width:\s*(190|200)px/.test(e.getAttribute('style') || '')) { e._ct = (e._ctx === e.textContent ? e._ct : 0) + dt; e._ctx = e.textContent; if (e._ct > 3.2) { e.style.display = 'none'; e._ct = 0; e._ctx = null; } }
    crowdT += dt; if (crowdT > 2.4) { crowdT = 0; const cs = H.actors.filter(a => a.kind === 'crowd' && a.m && a.state === 'placed' && !(a.turn > 0)); if (cs.length) { const a = cs[(Math.random() * cs.length) | 0]; a.turn = 1.2 + Math.random(); a.m.p.fx = -a.spot.fx || 0.7; a.m.p.fy = a.spot.fy * 0.3; } }
  }
  function poses(dt) {      // small movements laid over where people stand: a hop, a bow, a step forward
    if (!H) return; const all = H.staff;
    for (const m of all) { if (m.base !== undefined && m.base !== null) { m.z = m.base; m.base = null; } if (m.off || m.path) continue; let dz = 0;
      if (m.hopT > 0) { m.hopT -= dt; dz += Math.abs(Math.sin(m.hopT * Math.PI * (m.hopN || 1) / 0.9)) * 0.1; }
      if (m.bowT > 0) { m.bowT -= dt; dz -= Math.sin(Math.max(0, m.bowT) / 0.7 * Math.PI) * 0.16; }
      const a = m.court; if (a) { if (a.bow > 0) { a.bow -= dt; dz -= Math.sin(Math.max(0, a.bow) / 0.7 * Math.PI) * 0.16; } if (a.hop > 0) { a.hop -= dt; const t = a.hop - a.hopD; dz += t > 0 ? Math.abs(Math.sin(t * 7)) * 0.16 : 0; } }
      if (m === P.mark && C.active && !m.p.sit && m.p.role !== 'king') dz += Math.abs(Math.sin(performance.now() / 260)) * 0.035;
      if (dz) { m.base = m.z; m.z += dz; } }
  }
  /* ---------- props: small things drawn a pixel at a time ---------- */
  const ART = {
    goose: [['......WWW...', '.....WWkWOO.', '.....WWW....', '......WW....', '......WW....', '..WWWWWWW...', '.WWWWWWWWw..', 'WWWWWWWWWw..', 'wWWWWWWWww..', '.wwwwwwww...', '...O...O....', '..OO..OO....'], { W: 0xf6f3ea, w: 0xc4c0b4, O: 0xe08a2a, k: 0x1b1520 }],
    box: [['.GGGGGG.', 'BBBGGBBB', 'BbbGGbbB', 'GGGGGGGG', 'BbbbbbbB', 'BBBBBBBB'], { B: 0x6a4026, b: 0x8a5a34, G: 0xd9a83a }],
    cushion: [['...Ww...', '..WWw...', 'gRRRRRRg', 'RRRRRRRR', 'grrrrrrg'], { R: 0xa82a2e, r: 0x7a1c22, g: 0xd9a83a, W: 0xf0e8d0, w: 0xc8bfa8 }],
    sack: [['..tt..', '.TTTT.', 'TTTTTt', 'TTTTTt', 'TTTTtt', '.tttt.'], { T: 0xb89a6a, t: 0x8a7048 }],
    stone: [['..SSSS..', '.SSSSSs.', 'SSSSSSss', 'SSSSSsss', '.ssssss.'], { S: 0x9a9a94, s: 0x6e6e6a }],
    cat: [['K.K....', 'KKK...K', 'KwK...K', 'KKKKKKK', '.KKKKK.', '.K.K.K.'], { K: 0x2a2428, w: 0xd9c070 }],
    sheep: [['..WWWWW..', '.WWWWWWKK', 'WWWWWWWKK', 'WWWWWWW..', '.WWWWW...', '.K...K...'], { W: 0xe8e4d8, K: 0x2a2428 }],
  };
  function drawProp(p, dt) {
    const o = p.owner; if (o) { let tx = p.tx, ty = p.ty; if (p.leave || o.path) { tx = o.x - (o.p.fx || 0) * 0.55; ty = o.y - (o.p.fy || 0) * 0.55; } const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (d > 0.04) { const st = Math.min(d, dt * 2.6 * hurry); p.x += dx / d * st; p.y += dy / d * st; p.ph += dt * 9; p.face = (dx - dy) >= 0 ? 1 : -1; p.z = o.z; } if (p.leave && H && H.staff.indexOf(o) < 0) { p.gone = true; return; } }
    const art = ART[p.kind]; if (!art) return; const rows = art[0], pal = art[1], w = rows[0].length, sx = Math.round(E.sx(p.x, p.y)) - (w >> 1), sy = Math.round(E.sy(p.x, p.y, p.z)) - rows.length + 1 - ((p.kind === 'goose' || p.kind === 'sheep') && (Math.floor(p.ph) & 1) ? 1 : 0), dep = p.x + p.y + p.z + 0.35;
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const ch = rows[j][p.face < 0 ? w - 1 - i : i]; if (ch !== '.') E.px(sx + i, sy + j, dep, pal[ch]); }
    for (let i = 1; i < w - 1; i++) E.dark(sx + i, sy + rows.length, dep - 0.3, 0.72);
  }
  function drawMark(m) {      // a small arrow over whoever is speaking
    if (!m || m.off) return; const sx = Math.round(E.sx(m.x, m.y)), top = Math.round(E.sy(m.x, m.y, m.z + (m.p.child ? 0.78 : m.p.sit ? 0.82 : 1.0))) - 2 - Math.round(Math.abs(Math.sin(performance.now() / 300)) * 2), d = m.x + m.y + m.z + 6;
    for (let j = 0; j < 6; j++) { const hw = 5 - j; for (let i = -hw - 1; i <= hw + 1; i++) E.px(sx + i, top + j - 6, d, Math.abs(i) > hw || j === 0 ? 0x1b1520 : j < 2 ? 0xfff3d8 : 0xf0d480); } E.px(sx, top, d, 0x1b1520);
  }
  Castle.on('draw', () => {
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    if (C.active) { Castle.paused = true; step(dt); stage(dt); }
    else if (waiting) stage(dt);
    else if (lookT) { lookT.t -= dt; if (lookT.t <= 0) { lookT = null; Castle.look = null; } }
    if (!H || !api().cur() || api().cur().id !== HALL) return;
    poses(dt);
    if (H.props && H.props.length) { H.props = H.props.filter(p => !p.gone); for (const p of H.props) drawProp(p, dt); }
    if ((C.active || waiting) && P.mark && !P.bub) drawMark(P.mark);
    if (P.bub) placeBub();
  });
  // a tap while people are still walking hurries them along
  document.addEventListener('pointerdown', () => { if (C.active) hurry = Math.min(6, hurry < 2 ? 3 : 6); }, true);

  // game_ui.js: court() hands the sitting over.  ctx = { docket (the roll, as built), seat(on), rise() }.  False means "use the cards".
  C.sit = function (c) {
    if (C.plain || !api() || !api().cur() || api().cur().id !== HALL) return false;
    ctx = c; if (waiting) return true;
    if (Game.hour() < OPEN) { if (!H) setup(); dom(); startWait(); return true; }
    return begin(c);
  };
  C.castOf = castOf; C.setView = setView; C.hall = () => H; C.house = house; C.lines = lines;
  C.state = () => ({ active: C.active, waiting: !!waiting, view, wide, people: H ? H.actors.filter(a => a.m).length : 0, waitingOut: H ? H.actors.filter(a => a.state === 'wait').length : 0, crowd: H ? H.actors.filter(a => a.kind === 'crowd' && a.m).length : 0, pets: H ? H.actors.filter(a => a.kind === 'pet' && a.m).length : 0, panel: !!(P.box && P.box.className), bubble: !!P.bub, ops: P.box ? P.box.querySelectorAll('.sop:not(.off):not(.quiet)').length : 0 });
  marks();
  return C;
})();
