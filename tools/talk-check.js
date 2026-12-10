// Checks the dialogue layer (hd/js/game_talk.js and talk_*.js) without a browser.
//   node tools/talk-check.js            counts against the targets, the checks, and a short sample
//   node tools/talk-check.js read       also prints the long reading sample: 40 game states, 12 people, 5 lines each
// The game files are loaded with a stub window; the town is a sample of real citizens of Underwall (same names,
// trades and houses as Townfolk generates) so that blanks like {spouse} are exercised.
const fs = require('fs'), vm = require('vm'), path = require('path'), ROOT = path.resolve(__dirname, '..') + '/hd/js/';
global.window = global; global.localStorage = { getItem() { return null; }, setItem() { } };
const load = f => { try { vm.runInThisContext(fs.readFileSync(ROOT + f, 'utf8').replace(/^const (\w+) = /m, 'var $1 = '), { filename: f }); return true; } catch (e) { console.log('  (could not load ' + f + ': ' + e.message + ')'); return false; } };
load('game.js'); load('game_data.js'); load('game_story.js');
const TALK = fs.readdirSync(ROOT).filter(f => /^talk_.*\.js$/.test(f)).sort(); load('game_talk.js'); for (const f of TALK) load(f);
const ROSTER = ['Queen Elinor', 'Prince Tam', 'Princess Wren', 'Lord Aldous Finch', 'Ser Humphrey Gault', 'Lady Sabine Crowe', 'Father Anselm', 'Master Lorcan Reed', 'Rowan Tuck', 'Pip', 'Ser Bryn Oakes', 'Ser Isolde Marrin', 'Ser Wat Dunmore', 'Ser Corwin Hale', 'Master Godwin Pike', 'Mistress Hilde Brask', 'Tobin', 'Marta', 'Jess', 'Old Perrin', 'Alys Fenn', 'Dame Ottilie', 'Nan Rudd', 'Bess', 'Clary', 'Wilf', 'Col', 'Brother Tam Oswin', 'Joss Harrow', 'Edda', 'Mun', 'Hale Garrick', 'Dunstan Reeve', 'Kit', 'Rafe', 'Greta Voss', 'Brother Luke', 'Brother Benet', 'Maud Kettle', 'Serjeant Hob Carter', 'Adam Thorn', 'Gil Wainwright', 'Rafe Cotter', 'Hugh Fenner', 'Oswin Pell', 'Tom Hackett', 'Jon Sutter', 'Edd Marsh', 'Will Garth', 'Ned Hallow', 'Bran Dyer', 'Simm Carter'];
const ROLE = n => /^(Ser Bryn|Ser Isolde|Ser Wat|Ser Corwin|Maud Kettle|Serjeant)/.test(n) || ROSTER.indexOf(n) >= 40 ? 'guard' : /^(Brother|Father|Lord Aldous)/.test(n) ? 'monk' : /^(Queen|Prince|Princess|Ser Humphrey|Lady|Master|Dame)/.test(n) ? 'noble' : 'villager';
global.GameStaff = { roster: ROSTER.map(name => ({ name, role: ROLE(name), job: /Wilf|Col/.test(name) ? 'page' : '' })) };
const CITS = `Leofric Dale|baker|adult|bakery|market|12|m;Millicent Dale|breadseller|adult|bakery|market|10|f;Little Tibby Dale|k|child|bakery|market|11|f;Jocelyn Yarrow|innkeeper|adult|tavern|market|-11|m;Gillian Yarrow|alewife|adult|tavern|market|12|f;Edmund Yarrow|minstrel|adult|tavern|market|-7|m;Nicholas Netherby|fishmonger|adult|u2|market|-9|m;Father Alfred|priest|adult|shrine|market|-11|m;Dunstan Whitlock|butcher|adult|n3|market|2|m;Old Mother Ysolt Whitlock|e|elder|n3|market|-1|f;Ursula Stubbs|greengrocer|adult|c1|market|12|f;Elric Garth|pieman|adult|e1|market|-6|m;Juliana Attwell|herbalist|adult|e2|market|-9|f;Gunnora Younghusband|weaver|adult|tailor|smithrow|-1|f;Reynold Brook|cobbler|adult|w2|smithrow|8|m;Miles Greenleaf|carter|adult|w3|smithrow|-6|m;Young Cedd Greenleaf|k|child|w3|smithrow|12|m;Agnes Thorne|widow|adult|s2|smithrow|-4|f;Gilbert Harper|blacksmith|adult|smithy|smithrow|-7|m;Jennet Harper|goodwife|adult|smithy|smithrow|-9|f;Bran Fenn|crier|adult|r3|smithrow|-12|m;Old Emeric Fenn|e|elder|r3|smithrow|11|m;Denys Bywater|watch|adult|u3|market|-1|m;Old Godwin|beggar|adult|granary|mill|-2|m;Martin Rede|reeve|adult|reeve|mill|12|m;Hob Tanner|miller|adult|millhouse|mill|9|m;Walter Holt|farmhand|adult|l1|mill|12|m;Jocelyn Goodbody|fisher|adult|f4|mill|-6|m;Peter Catchpole|guildmaster|adult|guildhall|highst|6|m;Silas Peascod|landlord|adult|packhorse|highst|-2|m;Henry Peascod|player|adult|packhorse|highst|10|m;Fabian Tallow|tanner|adult|tannery|quay|-2|m;Tiffany Jolliffe|eelwife|adult|eelpot|quay|-4|f;Noll Kemp|boatman|adult|q4|quay|9|m;Father Drogo|rector|adult|vicarage|church|9|m;Gib Lovelock|gravedigger|adult|sexhut|church|2|m;Little Goda Quarrel|k|child|b1|church|13|f;Peter Rushby|yeoman|adult|farm1|green|13|m;Muriel Mudd|dairymaid|adult|farm2|green|-13|f;Sanchia Fishlock|gingerbread|adult|g3|green|10|f`.split(';').map((r, i) => { const [name, job, age, home, area, bias, s] = r.split('|'); return { idx: i, id: 'c' + (i + 1), name, first: name.replace(/^(Little|Young|Old Mother|Old|Father) /, '').split(' ')[0], job, age, home, area, bias: +bias, fem: s === 'f', talk: 0 }; });
global.Townfolk = { list: CITS, tier: c => { const a = Game.approval + c.bias; return a >= 80 ? 4 : a >= 60 ? 3 : a >= 40 ? 2 : a >= 20 ? 1 : 0; } };

const FIXED = (global.GameStory && GameStory.FIXED) || {};
function state(o) {       // a game state on a given day
  Game.reset(); const S = Game.S; S.day = o.day; S.min = (o.hour || 10) * 60; S.flags = {}; for (const f in FIXED) if (o.day >= FIXED[f]) S.flags[f] = true;
  for (let n = 1; n <= 4; n++) if (o.day >= n * 7 + (o.hour >= 18 ? 0 : 1)) { S.flags['battle' + n] = true; }
  for (const f of o.flags || []) S.flags[f] = true; const e = o.est === undefined ? 58 : o.est; S.est = { commons: e, nobles: e, church: e, host: e + 4 };
  if (o.tone) S.tones[o.tone] = 5; Object.assign(S.needs, o.needs || {}); delete S.talk;
}
const st = Talk.stats(), bad = []; let checks = 0;
const flag = (ok, msg) => { checks++; if (!ok) bad.push(msg); };

/* ---- 1. static checks on everything written ---- */
const A = Talk._.ALL, texts = [];
for (const L of A) texts.push(L.text); for (const x of Talk._.EX) for (const t of x.lines.concat(x.seen)) texts.push(t); for (const c of Talk._.HEARD) texts.push(c.text);
for (const tn in Talk._.TREES) for (const k in Talk._.TREES[tn].nodes) { const n = Talk._.TREES[tn].nodes[k]; for (const s of n.says) for (const p of s.text.split('//')) texts.push(p.trim()); for (const o of n.opts) texts.push(o.t); }
let long = 0, over140 = 0;
for (const t of texts) { if (t.length > 220) { long++; bad.push('over 220 characters: ' + t.slice(0, 70) + '...'); } if (t.length > 140) over140++;
  flag(!/undefined|\bnull\b|NaN|\[object|TODO|XXX|lorem ipsum/.test(t), 'placeholder text: ' + t.slice(0, 80)); flag(!/\{(?!day|manner|kin|spouse|child|tavern|me|price)\w*\}/.test(t), 'unknown blank: ' + t.slice(0, 80)); flag(t.length > 0, 'an empty line'); }
const KNOWN = new Set('adore warm civil sour hostile hi mid lo dawn morn noon aft eve night sun market beve bday after war grief pre dirty starved tired glum merry hooded alone brose knights first again pester asleep pass kid old fem man adult work inn drunk kp'.split(' '));
const tagOk = k => KNOWN.has(k) || /^(f|m|o|j|t|a|in|at|mem|r):[\w:-]+$/.test(k);
const needs = [].concat(A.map(L => [L.need, L.text]), Talk._.EX.map(x => [x.need, x.a + ' > ' + x.b]), Talk._.HEARD.map(c => [c.need, c.text]));
for (const tn in Talk._.TREES) { const T = Talk._.TREES[tn]; flag(!T.bad, 'tree ' + tn + ': option could not be read: ' + (T.bad || []).join(' / ')); for (const k in T.nodes) { for (const s of T.nodes[k].says) needs.push([s.need, tn + '/' + k]); for (const o of T.nodes[k].opts) needs.push([o.need, tn + '/' + k + ' option']); } }
for (const [need, where] of needs) for (const n of need) for (const a of n.alts) if (a.k) flag(tagOk(a.k), 'unknown tag "' + a.k + '" on: ' + String(where).slice(0, 60));
const GROUPS = new Set(Object.values(Talk._.GROUP).concat(['kid', 'old'])), TEMP = new Set(Talk._.TEMPERS);
for (const [need, where] of needs) for (const n of need) for (const a of n.alts) if (a.k) { if (a.k.indexOf('j:') === 0) flag(GROUPS.has(a.k.slice(2)), 'unknown trade group ' + a.k); if (a.k.indexOf('t:') === 0) flag(TEMP.has(a.k.slice(2)), 'unknown temper ' + a.k); }
// names: everyone who has lines, and everyone named in an exchange, is in the roster, the town, or the story's cast
const CAST = new Set(ROSTER.concat(['Ambrose Thistlewood', 'Princess Ada', 'Maren Dowe', 'Osbert Pell']).concat(CITS.map(c => c.name)));
const SPEC = new Set(['any', 'kid', 'old', 'fem', 'man', 'adult', 'guard', 'servant', 'house', 'knight', 'court', 'monk', 'noble', 'family', 'page', 'cook', 'maid', 'groom', 'gardener']);
for (const n in Talk._.OWN) flag(CAST.has(n), 'lines for somebody not in the roster or the cast: ' + n);
for (const x of Talk._.EX) for (const s of [x.a, x.b]) flag(SPEC.has(s) || CAST.has(s) || (/^j:/.test(s) && GROUPS.has(s.slice(2))), 'exchange names an unknown person or kind: ' + s);
for (const x of Talk._.EX) flag(x.lines.length >= 2 && x.lines.length <= 6, 'exchange of ' + x.lines.length + ' lines: ' + x.a + ' > ' + x.b);
// trees: every node reachable from start, every option leads somewhere, every path can end
for (const tn in Talk._.TREES) { const T = Talk._.TREES[tn], seen = new Set(['start']), q = ['start']; flag(!!T.nodes.start, 'tree ' + tn + ' has no start');
  while (q.length) { const n = T.nodes[q.pop()]; if (!n) continue; for (const o of n.opts) { flag(o.to === 'end' || !!T.nodes[o.to], 'tree ' + tn + ': option leads to missing node ' + o.to); if (o.to !== 'end' && !seen.has(o.to)) { seen.add(o.to); q.push(o.to); } } }
  for (const k in T.nodes) { flag(seen.has(k), 'tree ' + tn + ': node ' + k + ' cannot be reached'); flag(T.nodes[k].says.length > 0, 'tree ' + tn + ': node ' + k + ' says nothing'); flag(T.nodes[k].says.some(s => s.need.length === 0 || s.need.every(n => n.alts.some(a => a.k === 'pre'))) || k !== 'start', 'tree ' + tn + ': start has no plain opening'); }
  const ends = new Set(); let grew = true; while (grew) { grew = false; for (const k in T.nodes) if (!ends.has(k) && (T.nodes[k].opts.length === 0 || T.nodes[k].opts.some(o => o.to === 'end' || ends.has(o.to)))) { ends.add(k); grew = true; } }
  for (const k in T.nodes) flag(ends.has(k), 'tree ' + tn + ': node ' + k + ' can never end'); }

/* ---- 2. dynamic checks over 40 states ---- */
const STATES = [];
for (const day of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31]) STATES.push({ day, hour: [7, 10, 13, 16, 19, 21.5][day % 6], est: [58, 72, 44, 86, 30][day % 5] });
STATES.push({ day: 4, est: 14, hour: 15, tone: 'stern' }, { day: 9, est: 90, hour: 19, tone: 'kind', flags: ['realm_thriving', 'wat_home', 'goose_held'] }, { day: 11, est: 35, hour: 11, flags: ['realm_hungry', 'weir_low', 'widow_silent'], needs: { clean: 10, hunger: 12 } }, { day: 17, est: 60, hour: 9, flags: ['incognito'] },
  { day: 12, est: 50, hour: 20, flags: ['realm_fever', 'butter_pike'], needs: { rest: 10 } }, { day: 23, est: 80, hour: 12, tone: 'fair' }, { day: 26, est: 66, hour: 20, flags: ['realm_lawless'], tone: 'shrewd' }, { day: 29, est: 70, hour: 8 }, { day: 30, est: 70, hour: 14 }, { day: 31, est: 75, hour: 19 });
const PEOPLE = ['Queen Elinor', 'Prince Tam', 'Princess Wren', 'Ambrose Thistlewood', 'Ser Bryn Oakes', 'Mistress Hilde Brask', 'Wilf', 'Adam Thorn', 'Father Anselm', CITS[0], CITS[17], CITS[16], CITS[3], CITS[33], CITS[21]];
const READ = process.argv[2] === 'read', sample = []; let repeats = 0, said = 0, none = 0, leaks = 0, secret = 0;
STATES.forEach((o, si) => {
  state(o); const hood = !!(o.flags || []).includes('incognito'), group = PEOPLE.filter((p, i) => (i + si) % 5 < 4).slice(0, 12);
  if (READ) sample.push('\n=== day ' + o.day + ', ' + o.hour + 'h, estates ' + o.est + (o.tone ? ', ' + o.tone : '') + (o.flags ? ', ' + o.flags.join(' ') : '') + ' ===');
  for (const p of group) { const name = p.name || p; let last = null; const got = [];
    for (let i = 0; i < 5; i++) { const t = Talk.line(p, { hooded: hood, with: [] }); if (!t) { if (!(name === 'Ambrose Thistlewood' && o.day >= 29)) none++; continue; } said++; if (t === last) repeats++; last = t; got.push(t);
      if (/undefined|\{|\}|null\b|NaN/.test(t)) { leaks++; bad.push('leak in a spoken line (' + name + '): ' + t); } if (o.day >= 29 && /Ambrose|Brose|Chamberlain|Thistlewood/.test(t) && /\b(is|has) (here|coming|well)|ask (him|Brose|Ambrose)\b/i.test(t)) { secret++; bad.push('speaks of Ambrose as alive after day 28 (' + name + '): ' + t); }
      if (o.day < 29 && /\b(his chair|his stone|eulogy|Honours for)\b/i.test(t)) { secret++; bad.push('foreshadows the death before day 29 (' + name + ', day ' + o.day + '): ' + t); }
      if (o.day < 25 && name !== 'Princess Wren' && name !== 'Ambrose Thistlewood' && name !== 'Brother Tam Oswin' && name !== 'Brother Benet' && /hymn board|traitor|betray/i.test(t)) { secret++; bad.push('speaks of the betrayal before day 25 (' + name + ', day ' + o.day + '): ' + t); } }
    if (READ) sample.push('  ' + name + '\n' + got.map(t => '      ' + t).join('\n')); }
  // asleep, passing, exchanges, trees
  const z = Talk.line('Prince Tam', { asleep: true }); flag(!z || /sleep|Asleep/i.test(z), 'a sleeper talks: ' + z);
  const ps = Talk.line(CITS[1], { kind: 'passing' }); flag(!ps || ps.length <= 44, 'a passing word is too long for a bubble: ' + ps);
  for (const [a, b, c] of [['Master Godwin Pike', 'Mistress Hilde Brask', {}], ['Adam Thorn', 'Gil Wainwright', {}], ['Bess', 'Clary', {}], [CITS[0], CITS[11], { place: 'market', kingPresent: true }], [CITS[3], CITS[15], { place: 'tavern', kingPresent: false, hour: 20 }], [CITS[18], CITS[21], { place: 'tavern', hooded: true, hour: 20 }]]) {
    const r = Talk.between(a, b, c); if (!r) continue; flag(r.every((l, i) => i === 0 || l[0] !== r[i - 1][0]), 'exchange does not alternate: ' + JSON.stringify(r)); flag(r.every(l => l[1] && !/undefined|\{/.test(l[1])), 'leak in an exchange'); if (READ && si % 4 === 0) sample.push('  ~ ' + (a.name || a) + ' and ' + (b.name || b) + '\n' + r.map(l => '      ' + (l[0] ? '- ' : '') + l[1]).join('\n')); }
  for (const p of ['Queen Elinor', 'Prince Tam', 'Princess Wren', 'Ambrose Thistlewood', CITS[0], CITS[17]]) { const tr = Talk.tree(p); if (!tr) continue; for (const k in tr.nodes) { const n = tr.nodes[k]; flag(n.say.length && n.say.every(s => s && !/undefined|\{/.test(s)), 'tree ' + (p.name || p) + '/' + k + ' says nothing on day ' + o.day); for (const op of n.options || []) flag(op.end || tr.nodes[op.to], 'built tree ' + (p.name || p) + ' has a dangling option'); } }
  flag(Array.isArray(Talk.heard()), 'heard() is not a list');
});
flag(repeats === 0, repeats + ' immediate repeats');
// every roster member can speak on every sampled day, awake
let mute = 0; for (const day of [1, 8, 15, 22, 29]) { state({ day }); for (const n of ROSTER) if (!Talk.line(n, { with: [] })) { mute++; bad.push(n + ' has nothing to say on day ' + day); } }

/* ---- 3. the report ---- */
const own = n => (Talk._.OWN[n] || []).filter(L => !L.stock).length, T = (have, want) => have + ' / ' + want + (have >= want ? '  ok' : '  SHORT');
console.log('Talk: ' + st.total + ' lines for the king, ' + st.exLines + ' lines in ' + (st.exCastle + st.exTown) + ' exchanges, ' + st.trees + ' trees (' + st.nodes + ' nodes, ' + st.opts + ' options), ' + st.heard + ' rumours.  Files: ' + TALK.join(', '));
console.log('\nTargets');
for (const n of ['Queen Elinor', 'Prince Tam', 'Princess Wren', 'Ambrose Thistlewood']) console.log('  ' + n.padEnd(24) + T(own(n), 60));
const rest = ROSTER.filter(n => !/Queen|Prince|Princess/.test(n)).map(n => [n, own(n)]).sort((a, b) => a[1] - b[1]);
console.log('  household of 52: own lines each'.padEnd(26) + 'fewest ' + rest[0][1] + ' (' + rest[0][0] + '), median ' + rest[rest.length >> 1][1] + ', most ' + rest[rest.length - 1][1] + '; ' + rest.filter(r => r[1] >= 25).length + ' of ' + rest.length + ' have 25 or more  (target: all)');
console.log('  shared castle pools'.padEnd(26) + st.pooled + '  ' + JSON.stringify(st.pools));
console.log('  town lines'.padEnd(26) + T(st.town, 600) + '   (' + st.townBlank + ' with blanks filled from the person)');
console.log('  keyed to a story day'.padEnd(26) + st.cat.day + '      keyed to a flag ' + T(st.cat.flag, 150));
const bt = k => A.filter(L => L.need.some(n => n.alts.some(a => a.d && a.d[0] === a.d[1] && k.indexOf(a.d[0]) >= 0))).length;
console.log('  after-battle lines'.padEnd(26) + 'won (days 7-8, 21-22): ' + bt([7, 8, 21, 22]) + ', held (14-15): ' + bt([14, 15]) + ', the gate (28): ' + bt([28]) + '   (target 80 a class; the story now fixes each outcome)');
console.log('  grief, days 29 to 31'.padEnd(26) + st.cat.grief);
console.log('  castle exchanges'.padEnd(26) + T(st.exCastle, 120)); console.log('  town exchanges'.padEnd(26) + T(st.exTown, 150)); console.log('  trees'.padEnd(26) + T(st.trees, 20));
console.log('  other'.padEnd(26) + 'asleep ' + st.cat.asleep + ', pestering ' + st.cat.pester + ', hooded ' + st.cat.hooded + ', passing ' + st.cat.pass + ', by activity ' + st.cat.act + ', about the king himself ' + st.cat.king);
console.log('\nChecks: ' + checks + ' run over ' + texts.length + ' texts and ' + STATES.length + ' game states; ' + said + ' lines spoken, ' + none + ' silences, ' + repeats + ' immediate repeats, ' + leaks + ' leaks, ' + long + ' over 220 characters (' + over140 + ' over 140), ' + mute + ' mute.');
const uniq = [...new Set(bad)]; console.log(uniq.length ? 'FAILED (' + uniq.length + '):\n  ' + uniq.slice(0, 40).join('\n  ') : 'All checks passed.');
if (READ) console.log(sample.join('\n'));
process.exit(uniq.length ? 1 : 0);
