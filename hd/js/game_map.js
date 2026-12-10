'use strict';
/*
 * The map table (docs/DESIGN.md, section 8), loaded after game_story.js.  It replaces the first version in
 * game_ui.js through GameUI.ext.mapTable.
 *
 * The board is drawn as inline SVG inside an ordinary parchment card: Harrowmark in the middle, the four
 * neighbours and the two lost Marches round it, and the League of Order shown as grey ground chained to
 * Drossen.  GameStory.league(S) says who stands where today, so the board changes as the weeks go by and
 * as diplomacy peels members away.
 *
 * One act of diplomacy a day (S.map.day): a letter in one of three tones, a gift, an envoy chosen from the
 * household, or an answer to terms a neighbour has put.  Asking Lady Crowe is free and changes nothing.
 * Every act goes through Game.choose({ fx, flags, later }).  The first letter, gift and envoy to each
 * neighbour, and each answer to terms, bring a reply to court two to four days later (cases m_* in
 * game_story.js); repeats move the meter less each time and bring no reply.
 *
 * Saved under Game.S.map: { day, n: { 'letter:aurenne': 2, ... }, tone, gift, env (read by the replies),
 *   terms: { aurenne: 'grant', ... }, away: { finch: 14 } (the day an envoy is home again), last: {...} }
 */
const GameMap = (function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const stance = v => v <= -60 ? 'hostile' : v <= -20 ? 'cold' : v < 20 ? 'wary' : v < 60 ? 'cordial' : 'allied';
  const st = () => { const S = Game.S; const m = S.map = S.map || {}; for (const k of ['n', 'tone', 'gift', 'env', 'terms', 'away', 'last']) m[k] = m[k] || {}; return m; };
  const league = () => (window.GameStory || typeof GameStory !== 'undefined') ? GameStory.league(Game.S) : {};

  const NB = {
    aurenne: { name: 'Aurenne', short: 'aur', ruler: 'Queen Maud', col: '#4d6fae', days: { letter: 3, gift: 2, env: 2, terms: 3 },
      about: 'The old kingdom to the west: blue and gold, tournaments, four thousand books and a queen of seventy-one who is the Queen\'s aunt. It has the finest knights in the world and has not needed them in a generation.',
      wants: 'To be treated as family and as a crown, in that order. The wool staple. An answer about the Princess Wren.' },
    saltmere: { name: 'Saltmere', short: 'salt', ruler: 'Duchess Ilse', col: '#3f8f80', days: { letter: 2, gift: 2, env: 2, terms: 2 },
      about: 'A merchant duchy to the south, with a navy, a ledger, and hired companies that go where the ledger sends them. Its factor, Master Joris Kemp, is never far from this court.',
      wants: 'Plain figures. The harbour dues at Harrowmouth. To be on the winning side, and to know which it is before anyone else does.' },
    skarn: { name: 'The Skarn', short: 'skarn', ruler: 'Thane Brannoc', col: '#8a7a5c', days: { letter: 3, gift: 2, env: 2, terms: 3 },
      about: 'The clans of the northern hills, in undyed wool: herders, raiders, and holders of the Greywall passes. They count a debt for three generations and a kindness for four.',
      wants: 'Plain speech. Winter grazing on the Harrow commons. Above all, the thane\'s two sons, who are wards of the Tally.' },
    drossen: { name: 'Drossen', short: 'dro', ruler: 'King Osric Vane', col: '#5d5a60', days: { letter: 2, gift: 2, env: 2, terms: 2 },
      about: 'The great kingdom to the east: black and red over grey, and everything in it counted. It took the Vale March and the Fen March in three years, each after a border "clarification", and it calls what it is building the League of Order.',
      wants: 'Harrowmark inside the League, its children on the Tally and its roads on the survey. Short of that, time.' },
  };
  const ENV = {
    elinor: { name: 'Queen Elinor', as: 'the Queen', fx: { aurenne: 14, saltmere: 4, skarn: 5, drossen: 0 } },
    finch: { name: 'Lord Finch', as: 'the Chancellor', fx: { aurenne: 8, saltmere: 5, skarn: -4, drossen: 6 } },
    crowe: { name: 'Lady Crowe', as: 'the spymaster', fx: { aurenne: 5, saltmere: 10, skarn: 3, drossen: 2 } },
    anselm: { name: 'Father Anselm', as: 'the chaplain', fx: { aurenne: 4, saltmere: 1, skarn: 6, drossen: 4 } },
    corwin: { name: 'Ser Corwin Hale', as: 'a knight who talks', fx: { aurenne: -2, saltmere: 3, skarn: 10, drossen: -6 } },
  };
  const LETTER = {
    aurenne: { warm: [{ aurenne: 6 }, 'As a kinsman', 'The Queen reads it over your shoulder and changes one word. It is the right word. The courier rides west with it under blue ribbon.'],
      plain: [{ aurenne: -2 }, 'Plainly, as one soldier to another', 'It is four lines long. Lord Finch asks whether there is a second page. There is not.'],
      firm: [{ aurenne: -6 }, 'Firmly: the times require an answer', 'Lord Finch seals it as a man closes a door on a room he will have to tidy later.'] },
    saltmere: { warm: [{ saltmere: 1 }, 'Warmly, with compliments', 'The compliments are sincere. Ser Humphrey observes that Saltmere does not keep a column for them.'],
      plain: [{ saltmere: 4 }, 'Plainly, with figures', 'Ser Humphrey checks the figures twice and is quietly proud of them. It goes down the river on the evening barge.'],
      firm: [{ saltmere: -3 }, 'Firmly: choose a side', 'The letter tells a merchant to choose a side before the price is known. Lady Crowe says the Duchess will frame it.'] },
    skarn: { warm: [{ skarn: -3 }, 'Warmly, with courtesies', 'Ser Corwin reads it and winces. "They will think you want something, Your Grace. Or that you are frightened. They will not think you are being polite."'],
      plain: [{ skarn: 6 }, 'Plainly, in ten lines', 'No titles past the first line. A rider takes it up the Greywall with a loaf and a white rag on his spear.'],
      firm: [{ skarn: 2 }, 'Firmly: a warning, soldier to soldier', 'It says what will happen at the wall, and that you would sooner it did not. Ser Bryn approves of every word.'] },
    drossen: { warm: [{ drossen: 5, commons: -1 }, 'Warmly, in the hope of peace', 'Lord Finch drafts it with real hope. By evening the town has heard that the King wrote kindly to Drossen, and has not heard why.'],
      plain: [{ drossen: -3 }, 'Plainly: what was seen on the back of a child\'s hand', 'It sets down the brand, the numbers and the names, and asks for no reply. It will be entered. Everything is.'],
      firm: [{ drossen: -8, host: 1 }, 'Firmly: not one child of Harrowmark', 'It is read out in the guardroom before it is sealed, which is against all practice. Nobody is reprimanded.'] },
  };
  const GIFT = {
    aurenne: { small: [40, { aurenne: 3 }, 'A cast of Harrow hawks', 'The falconer chooses them himself and is a day saying goodbye.'], big: [120, { aurenne: 8 }, 'A psalter from the chapel, with a new binding', 'Father Anselm wraps it in three cloths and gives the courier instructions about rain.'] },
    saltmere: { small: [40, { saltmere: 5 }, 'Twelve casks of the keep\'s ale', 'Mistress Brask sends the good brewing, under protest, and a note on how to keep it.'], big: [120, { saltmere: 12 }, 'A strongbox, frankly', 'Ser Humphrey counts it out himself. "It is the only present she will not have valued by a third party," he says.'] },
    skarn: { small: [40, { skarn: 7 }, 'Salt and bar iron, by the mule-load', 'What the hills cannot make. The mules go up under a white rag, and the muleteers are fed at the first fire they come to.'], big: [120, { skarn: 2 }, 'A chest of silver', 'It goes up the pass under guard. Ser Corwin watches it go and says nothing, which is not like him.'] },
    drossen: { small: [40, { drossen: 3, commons: -2 }, 'A brace of hounds', 'They are handsome dogs. The kennel boy asks where they are going and is not told.'], big: [120, { drossen: 6, commons: -2 }, 'A gilt clock from the solar', 'It is the finest thing in the keep that counts. The carters who load it are from Underwall, and they talk.'] },
  };
  const TERMS = {
    aurenne: { from: 6, to: 26, title: 'The wool staple', ask: 'Queen Maud asks that Aurenne\'s weavers have first call on the Harrowmark clip, at a price fixed each spring. The weavers of Underwall will not thank you.',
      opts: [['grant', 'Granted, and the Crown bears the weavers\' loss.', { aurenne: 12, commons: -3, treasury: -30 }, 'Lord Finch engrosses it in blue ink, which he keeps for Aurenne.', true],
        ['counter', 'Half the clip, for three years, and then we talk again.', { aurenne: 5 }, 'It is a merchant\'s answer to a queen. She will respect the arithmetic and remember the manner.'],
        ['decline', 'The clip is spoken for.', { aurenne: -5, commons: 2 }, 'Tanners\' Row hears of it by noon and drinks the King\'s health in small beer.']] },
    saltmere: { from: 10, to: 26, title: 'The harbour compact', ask: 'The Duchess proposes that Saltmere hulls come up the Harrow free of dues for five years. In return her harbours are shut to any ship of the Tally. Master Kemp has the clause ready, and a pen.',
      opts: [['grant', 'Signed: the river free, and her harbours shut to the Tally.', { saltmere: 12, nobles: -3, treasury: -40 }, 'The river lords lose their tolls and say so at length. The factor blots the page with great tenderness.', true, ['harbour_free']],
        ['counter', 'Two years, not five.', { saltmere: 5, treasury: -15 }, 'The factor writes "two" as a man writes a word in a foreign language. But he writes it.'],
        ['decline', 'Harrowmark keeps its river.', { saltmere: -5, nobles: 2 }, 'The factor closes his case. "The offer stands until someone else makes a better one," he says. "I say that to everybody. It is always true."']] },
    skarn: { from: 8, to: 26, title: 'Winter grazing', ask: 'The clans ask to bring their flocks down to the Harrow commons from first frost to lambing, as they did in their grandfathers\' time. The drovers of Underwall say the commons are theirs.',
      opts: [['grant', 'Granted, by marked stones, winter and summer.', { skarn: 12, commons: -3, nobles: -2 }, 'The stones are to be set by one man of the town and one of the hills, walking together. It is expected to take some time.', true, ['grazing_granted']],
        ['counter', 'Summer only, and they pay in fleeces.', { skarn: 6 }, 'It is less than was asked and more than was expected. In the hills that is called a fair beginning.'],
        ['decline', 'The commons are the town\'s.', { skarn: -6, commons: 2 }, 'The drovers cheer. Ser Corwin looks north for a while and then goes to see to his bowstrings.']] },
    drossen: { from: 15, to: 20, title: 'The Marshal\'s truce', ask: 'Marshal Varrow offers a truce of thirty days on the eastern border, "to permit an orderly accounting". Lady Crowe notes that thirty days is what it would take to move every ward in the Fen March behind one wall.',
      opts: [['accept', 'Accept it. The Host needs the days as much as he does.', { drossen: 8, host: -2, rest: 5 }, 'The Host stands down from the border posts. Ser Bryn obeys, and takes a long time buckling his belt.', true, ['truce']],
        ['refuse', 'No truce while one child of the March is numbered.', { drossen: -4, host: 1, commons: 1 }, 'The herald goes back with it by word of mouth. You would not put Drossen to the trouble of filing it.', true]] },
  };

  /* ---------------- the board ---------------- */
  function board() {
    const S = Game.S, L = league(), w = S.day <= 7 ? 1 : S.day <= 14 ? 2 : S.day <= 21 ? 3 : 4;
    const grey = '#8e8a84', gold = '#c9952a', ink = '#2a1c10';
    const state = k => { const v = L[k] || 'apart'; return /league|held/.test(v) ? 'league' : /with us|free|risen/.test(v) ? 'ours' : 'apart'; };
    const fill = (k, own) => state(k) === 'league' ? grey : own;
    const edge = k => state(k) === 'ours' ? ' stroke="' + gold + '" stroke-width="2.5"' : ' stroke="' + ink + '" stroke-width="1"';
    const hatch = k => state(k) === 'league' ? ' fill="url(#mtH)"' : ' fill="none"';
    const P = { aurenne: 'M4,40 L92,46 L100,96 L88,150 L62,180 L4,186 Z', skarn: 'M4,4 L246,4 L238,34 L170,44 L92,46 L4,40 Z', harrow: 'M92,46 L170,44 L184,92 L172,140 L120,158 L88,150 L100,96 Z',
      fen: 'M170,44 L238,34 L236,100 L184,92 Z', vale: 'M184,92 L236,100 L232,152 L196,170 L172,140 Z', drossen: 'M246,4 L316,4 L316,190 L232,186 L232,152 L236,100 L238,34 Z',
      saltmere: 'M62,180 L88,150 L120,158 L172,140 L196,170 L232,186 L226,204 L60,204 Z' };
    const C = { aurenne: [50, 112], skarn: [120, 24], harrow: [136, 100], fen: [210, 58], vale: [206, 132], drossen: [278, 96], saltmere: [146, 184] };
    const lab = (k, t, dy, big, light) => '<text x="' + C[k][0] + '" y="' + (C[k][1] + (dy || 0)) + '" text-anchor="middle" font-size="' + (big ? 11 : 9) + '" font-weight="' + (big ? 700 : 400) + '" fill="' + (light ? '#f4ead0' : ink) + '">' + t + '</text>';
    const seal = k => { const s = state(k), c = C[k]; return '<circle cx="' + c[0] + '" cy="' + (c[1] + 16) + '" r="4.5" fill="' + (s === 'league' ? '#2a2630' : s === 'ours' ? gold : '#f1e6c8') + '" stroke="' + ink + '" stroke-width="1"/>'; };
    const chain = k => state(k) === 'league' ? '<line x1="' + C[k][0] + '" y1="' + (C[k][1] + 16) + '" x2="278" y2="124" stroke="#2a2630" stroke-width="1.6" stroke-dasharray="5 3"/>' : state(k) === 'ours' ? '<line x1="' + C[k][0] + '" y1="' + (C[k][1] + 16) + '" x2="136" y2="116" stroke="' + gold + '" stroke-width="2"/>' : '';
    let h = '<svg viewBox="0 0 320 236" width="100%" style="display:block;max-width:460px;margin:0 auto;border:2px solid #2a1c10;background:#d9c794;font-family:Georgia,serif" role="img" aria-label="The map table">';
    h += '<defs><pattern id="mtH" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#2a2630" stroke-width="1.4" opacity=".45"/></pattern></defs>';
    h += '<rect x="0" y="196" width="320" height="40" fill="#8fb3ad"/>';
    for (let x = 6; x < 320; x += 26) h += '<path d="M' + x + ',' + (214 + (x % 3) * 5) + ' q4,-4 8,0 q4,4 8,0" fill="none" stroke="#f1e6c8" stroke-width="1" opacity=".7"/>';
    h += '<path d="' + P.skarn + '" fill="' + fill('skarn', '#b7a783') + '"' + edge('skarn') + '/>';
    h += '<path d="' + P.aurenne + '" fill="' + fill('aurenne', '#8fa5cf') + '"' + edge('aurenne') + '/>';
    h += '<path d="' + P.saltmere + '" fill="' + fill('saltmere', '#86b9a6') + '"' + edge('saltmere') + '/>';
    h += '<path d="' + P.fen + '" fill="' + fill('fen', '#b9c48a') + '"' + edge('fen') + '/>';
    h += '<path d="' + P.vale + '" fill="' + fill('vale', '#c9c28a') + '"' + edge('vale') + '/>';
    h += '<path d="' + P.drossen + '" fill="#55525a" stroke="' + ink + '" stroke-width="1"/>';
    for (const k of ['skarn', 'aurenne', 'saltmere', 'fen', 'vale']) h += '<path d="' + P[k] + '"' + hatch(k) + '/>';
    h += '<path d="' + P.harrow + '" fill="#c8474a" stroke="' + gold + '" stroke-width="3"/>';
    for (let i = 0; i < 9; i++) { const x = 16 + i * 26, y = 14 + (i % 2) * 5; h += '<path d="M' + x + ',' + (y + 8) + ' l6,-10 l6,10 z" fill="#8a7a5c" stroke="' + ink + '" stroke-width=".7" opacity="' + (x > 92 && x < 150 ? 0 : .8) + '"/>'; }
    h += '<path d="M150,46 C146,80 128,96 132,126 C134,150 140,170 138,198" fill="none" stroke="#6d98a8" stroke-width="2.4"/>';
    for (const k of ['skarn', 'aurenne', 'saltmere', 'fen', 'vale']) h += chain(k);
    h += '<rect x="129" y="107" width="14" height="10" fill="#f1e6c8" stroke="' + ink + '"/><rect x="127" y="103" width="4" height="6" fill="#f1e6c8" stroke="' + ink + '"/><rect x="141" y="103" width="4" height="6" fill="#f1e6c8" stroke="' + ink + '"/><path d="M136,96 l0,8 M136,96 l6,2 l-6,2" stroke="' + gold + '" stroke-width="1.5" fill="' + gold + '"/>';
    h += '<rect x="270" y="112" width="16" height="12" fill="#2a2630" stroke="#b8323a"/><rect x="275" y="104" width="6" height="8" fill="#2a2630" stroke="#b8323a"/>';
    h += lab('harrow', 'HARROWMARK', -8, true, true) + lab('aurenne', 'AURENNE', 0, true) + lab('skarn', 'THE SKARN', 2, true) + lab('saltmere', 'SALTMERE', 4, true) + lab('drossen', 'DROSSEN', -8, true, true);
    h += lab('fen', 'Fen March', 0) + lab('vale', 'Vale March', 0);
    h += '<text x="210" y="' + (C.fen[1] + 9) + '" text-anchor="middle" font-size="7.5" fill="' + ink + '">Fenwick</text>';
    for (const k of ['skarn', 'aurenne', 'saltmere', 'fen', 'vale']) h += seal(k);
    h += '<text x="6" y="230" font-size="8" fill="' + ink + '"><tspan font-weight="700">Week ' + w + '.</tspan> Grey ground, chained: the League of Order. Gold: with Harrowmark.</text>';
    return h + '</svg>';
  }
  const word = k => { const v = league()[k] || 'apart'; return ({ 'league': 'in the League of Order', 'league, beaten': 'in the League, and beaten at your wall', 'apart': 'outside the League', 'with us': 'with Harrowmark', 'held': 'held to the League by its hostages', 'courted': 'outside the League, and courted by it', 'free': 'free', 'risen': 'risen against Drossen' })[v] || v; };
  const members = () => { const L = league(), names = { skarn: 'the Skarn', saltmere: 'Saltmere', vale: 'the Vale March', fen: 'the Fen March', aurenne: 'Aurenne' }; const inn = [], out = []; for (const k in names) (/league|held/.test(L[k] || '') ? inn : /with us|free|risen/.test(L[k] || '') ? out : []).push(names[k]); return { inn, out }; };
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  /* ---------------- acting ---------------- */
  const used = () => st().day === Game.S.day;
  const count = k => st().n[k] || 0;
  const scale = (fx, n) => { const o = {}; for (const k in fx) o[k] = fx[k] > 0 && n ? Math.round(fx[k] / (n + 1)) : fx[k]; return o; };
  function act(nb, kind, o, title, out, key) {
    const S = Game.S, m = st(), k = kind + ':' + nb, first = !count(k), N = NB[nb];
    const later = (first || kind === 'terms') && o.reply !== false && S.day + N.days[kind] <= 29 ? [{ in: N.days[kind], id: 'm_' + N.short + '_' + (kind === 'env' ? 'envoy' : kind) }] : [];
    const fx = kind === 'terms' ? o.fx : scale(o.fx, count(k));
    m.day = S.day; m.n[k] = count(k) + 1; m.last[nb] = { day: S.day, kind, what: title };
    if (first && key) m[kind === 'letter' ? 'tone' : kind][nb] = key;
    const moved = Game.choose({ fx, flags: o.flags, later, tone: o.tone });
    Game.xp(4, 'diplomacy'); Game.save();
    GameUI.card({ kicker: 'The map table · to ' + N.name, title, body: [esc(out), later.length ? '<i>An answer may be looked for at court in ' + (N.days[kind] === 2 ? 'two' : N.days[kind] === 3 ? 'three' : 'four') + ' days.</i>' : first ? '' : '<i>' + esc(N.ruler) + ' has heard this before. It moves ' + (kind === 'gift' ? 'her' : 'matters') + ' less each time.</i>'.replace('moves her', nb === 'aurenne' || nb === 'saltmere' ? 'moves her' : 'moves him')], moved, options: [{ t: 'Back to the table', on: table }] });
  }
  function letter(nb) {
    const N = NB[nb], L = LETTER[nb], TONE = { warm: 'kind', plain: 'fair', firm: 'stern' };
    GameUI.card({ kicker: 'A letter to ' + N.ruler, title: 'How shall it be written?', body: ['Lord Finch has the pen. Robin Ashdown has the wax. ' + (count('letter:' + nb) ? 'It is not the first letter ' + esc(N.ruler) + ' has had from you, and a second counts for less.' : 'The first letter of a reign is read more closely than any other.')],
      options: Object.keys(L).map(k => ({ t: L[k][1] + '.', on: () => act(nb, 'letter', { fx: L[k][0], tone: TONE[k] }, L[k][1], L[k][2], k) })).concat([{ t: 'Not today.', on: () => neighbour(nb) }]) });
  }
  function gift(nb) {
    const N = NB[nb], G = GIFT[nb], S = Game.S;
    GameUI.card({ kicker: 'A gift to ' + N.ruler, title: 'What shall be sent?', body: ['Ser Humphrey Gault stands by with the ledger open at a page he has headed, in a small hand, "Generosity".', 'The treasury holds ' + Math.round(S.treasury) + ' crowns.'],
      options: ['small', 'big'].map(k => ({ t: G[k][2] + '.', note: G[k][0] + ' crowns', off: S.treasury < G[k][0], on: () => act(nb, 'gift', { fx: Object.assign({ treasury: -G[k][0] }, G[k][1]) }, G[k][2], G[k][3], k) })).concat([{ t: 'Not today.', on: () => neighbour(nb) }]) });
  }
  function envoy(nb) {
    const N = NB[nb], S = Game.S, m = st();
    GameUI.card({ kicker: 'An envoy to ' + N.ruler, title: 'Who shall go?', body: ['Whoever goes will be two days on the road and two days missed here. ' + esc(N.ruler) + ' will judge Harrowmark by who was thought worth sending.'],
      options: Object.keys(ENV).map(k => { const e = ENV[k], away = (m.away[k] || 0) > S.day; return { t: e.name + ', ' + e.as + '.', note: away ? 'away until day ' + m.away[k] : '', off: away, on: () => { m.away[k] = S.day + 2; act(nb, 'env', { fx: { [nb]: e.fx[nb] } }, e.name + ' rides for ' + N.name, send(k, nb), k); } }; }).concat([{ t: 'Not today.', on: () => neighbour(nb) }]) });
  }
  const send = (k, nb) => ({
    elinor: nb === 'aurenne' ? 'She is packed within the hour. She is going home, for two days, to argue with the one person in the world who taught her how. Dame Ottilie has the baby and firm instructions.' : 'She goes with four riders and no ladies. Dame Ottilie has the baby, Princess Wren has the keys to the library, and Prince Tam has been told that he is in charge of nothing.',
    finch: nb === 'skarn' ? 'He takes eleven documents up a mountain. Ser Corwin offers, kindly, to translate, and is told that the law needs no translation.' : 'He takes his own ink. He has waited forty years for somebody to send him anywhere, and is too dignified to say so.',
    crowe: 'She is gone before the order is entered. The wren boy says she left by the garden door, in a grey cloak, with her gloves on.',
    anselm: nb === 'drossen' ? 'He goes on a mule, with a psalter and a cheese. He says that Drossen has churches, and that somebody ought to go and see what is said in them.' : 'He goes on a mule, with a psalter and a cheese, and is expected to give away the cheese before the first milestone.',
    corwin: nb === 'skarn' ? 'He rides north singing, in the hill speech, a song that Ser Bryn says no envoy should know. He was fostered a winter in those hills, and has cousins by courtesy at half the fires.' : 'He rides out in his good cloak, talking. The gate guard are still listening when he is out of sight.',
  })[k];
  function terms(nb) {
    const N = NB[nb], T = TERMS[nb], m = st();
    GameUI.card({ kicker: N.name + ' · terms laid on the table', title: T.title, body: [esc(T.ask)],
      options: T.opts.map(o => ({ t: o[1], on: () => { m.terms[nb] = o[0]; act(nb, 'terms', { fx: o[2], flags: o[5], reply: !!o[4] }, T.title, o[3], o[0]); } })).concat([{ t: 'Let it lie another day.', on: () => neighbour(nb) }]) });
  }
  const termsOpen = nb => { const T = TERMS[nb], d = Game.S.day; return d >= T.from && d <= T.to && !st().terms[nb]; };

  function neighbour(nb) {
    const S = Game.S, N = NB[nb], m = st(), gone = used(), last = m.last[nb], lk = nb === 'drossen' ? '' : word(nb);
    const body = [esc(N.about), '<b>Standing:</b> ' + stance(S.nb[nb]) + (lk ? ' · ' + esc(lk) : '') + '.', '<b>What ' + esc(N.ruler) + ' wants:</b> ' + esc(N.wants)];
    if (last) body.push('<i>Last from this table: ' + esc(last.what.charAt(0).toLowerCase() + last.what.slice(1)) + ', on day ' + last.day + '.</i>');
    if (termsOpen(nb)) body.push('<b>On the table:</b> ' + esc(TERMS[nb].title.toLowerCase()) + ', unanswered.');
    if (gone) body.push('<i>The courier has already ridden today. One act of state a day is all the roads will carry.</i>');
    const note = k => count(k + ':' + nb) ? 'sent before: counts for less' : '';
    const ops = [{ t: 'Write to ' + N.ruler + '.', note: note('letter'), off: gone, on: () => letter(nb) }, { t: 'Send a gift.', note: note('gift') || 'from 40 crowns', off: gone || S.treasury < 40, on: () => gift(nb) }, { t: 'Send an envoy.', note: note('env') || 'two days on the road', off: gone, on: () => envoy(nb) }];
    if (termsOpen(nb)) ops.unshift({ t: 'Answer: ' + TERMS[nb].title.toLowerCase() + '.', note: 'terms from ' + N.name, off: gone, on: () => terms(nb) });
    ops.push({ t: 'Back to the table.', on: table });
    GameUI.card({ kicker: 'The map table · ' + N.name, title: N.ruler + (nb === 'skarn' ? ', first among the thanes' : nb === 'saltmere' ? ' of Saltmere' : nb === 'aurenne' ? ' of Aurenne' : ', King of Drossen'), body, options: ops });
  }

  /* Lady Crowe: free, and changes nothing */
  function crowe() {
    const S = Game.S, f = S.flags, d = S.day, mm = members(), body = [];
    body.push(d <= 4 ? '"The League of Order is a name on a letter, so far, Your Grace. It has one member, and that member wrote the letter. But the Vale and the Fen are inside it whether they signed or not, and Drossen does not found a thing and then leave it small."'
      : mm.inn.length ? '"The League stands at ' + esc(list(mm.inn)) + ', with Drossen holding the pen. Not one of them joined for love. I can tell you the price of each, and in two cases the name of the child."'
        : '"The League is Drossen, Your Grace, and Drossen\'s clerks. Everyone else has found a reason to be elsewhere. I did not expect to live to say it."');
    body.push('<b>Aurenne.</b> ' + (f.ally_aurenne ? '"The lances are promised. My advice is to stop writing before somebody improves on it."' : S.nb.aurenne >= 50 ? '"If the council sat today, the lances would come."' : '"Queen Maud is moved by blood and by manners. Send the Queen, or write as a kinsman. Do not send her a soldier\'s letter, and do not send her Ser Corwin."'));
    body.push('<b>Saltmere.</b> ' + (f.ally_saltmere || f.saltmere_turned ? '"The Duchess has done her sum, and it came out on our side. She will stay while it does."' : d < 9 ? '"The Duchess sells to both sides and has not yet been asked to choose. Figures please her. Compliments she gets from her debtors."' : '"She was paid six hundred to join. She can be out-paid, or shown what her name is being signed under. Send figures, or send me."'));
    body.push('<b>The Skarn.</b> ' + (f.sons_home ? '"The boys are home. The thane will not forget who opened the door."' : f.sons_kept ? '"While we hold his sons, we are only a nearer Drossen to him. I say it without ornament."' : d < 5 ? '"Proud, poor and plain. They want salt, iron and grazing, and they despise a long letter."' : '"Brannoc\'s sons, Ruari and Con, are in the Tally House at Fenwick. Everything he does, he does on the end of that rope. Speak plainly to him. Send salt, not silver. Send Ser Corwin, never the Chancellor."'));
    body.push('<b>Drossen.</b> "' + (f.truce ? 'The truce is being kept, to the letter. They are using every day of it.' : d >= 22 ? 'They have stopped answering letters. A realm that stops filing things is frightened, Your Grace. I know that house.' : 'Courtesy buys time there and nothing else, and it is noticed in the town. Lord Finch is the only man they will sit down with.') + '"');
    if (d >= 20 && d <= 27 && typeof GameStory !== 'undefined') { const a = GameStory.allies(S).map(x => ({ ally_aurenne: 'Aurenne', ally_saltmere: 'Saltmere', ally_skarn: 'the Skarn' })[x]); body.push('<i>"If the allies were counted tonight: ' + (a.length ? esc(list(a)) + ' would stand with us' : 'we should stand alone') + '. They are counted on the twenty-seventh."</i>'); }
    GameUI.card({ kicker: 'The map table · Lady Crowe', title: 'What she hears', body, options: [{ t: 'Back to the table.', on: table }] });
  }

  function table() {
    const S = Game.S, m = st(), mm = members(), gone = used(); S.seen.gMap = 1;
    const line = S.day <= 4 ? 'Harrowmark is painted in red and gold in the middle, smaller than you remember it. To the east the paint is grey, and newer.'
      : mm.inn.length ? 'The grey has spread: ' + list(mm.inn) + ' ' + (mm.inn.length > 1 ? 'are' : 'is') + ' chained to Drossen on the board.' + (mm.out.length ? ' ' + list(mm.out).replace(/^t/, 'T') + ' ' + (mm.out.length > 1 ? 'stand' : 'stands') + ' in gold.' : '')
        : 'There is no grey left on the board but Drossen itself.' + (mm.out.length ? ' ' + list(mm.out).replace(/^t/, 'T') + ' ' + (mm.out.length > 1 ? 'stand' : 'stands') + ' in gold.' : '');
    const home = Object.keys(m.away).filter(k => m.away[k] > S.day).map(k => ENV[k].name);
    const body = [board(), esc(line), gone ? '<i>The courier has ridden for today. You may still study the board.</i>' : '<i>One act of state a day: a letter, a gift, an envoy, or an answer to terms.</i>'];
    if (home.length) body.push('<i>On the road: ' + esc(list(home)) + '.</i>');
    const ops = Object.keys(NB).map(k => ({ t: NB[k].name + ' · ' + NB[k].ruler, note: stance(S.nb[k]) + (k === 'drossen' ? '' : ' · ' + word(k)) + (termsOpen(k) ? ' · terms on the table' : ''), on: () => neighbour(k) }));
    ops.push({ t: 'Ask Lady Crowe what she hears.', note: 'costs nothing', on: crowe }, { t: 'Leave the table.' });
    GameUI.card({ kicker: 'The council chamber · day ' + S.day, title: 'The map table', body, options: ops });
  }

  if (typeof GameUI !== 'undefined') GameUI.ext.mapTable = table;
  return { table, neighbour, board, NB, ENV, TERMS, LETTER, GIFT, used, termsOpen, act };
})();
