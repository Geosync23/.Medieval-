'use strict';
/*
 * The king's wardrobe (docs/DESIGN.md 19).  Every garment is drawn in code on the king's sprite and mixes by slot:
 *   head (crown / hat), mantle (cloak), body (tunic / doublet / armour), legs (hose / boots), hand (a carried thing).
 *
 *   Wardrobe.look()            the outfit he wears now: { head, mantle, body, legs, hand, set } of garment ids (saved as Game.S.outfit)
 *   Wardrobe.wear(slot, id)    put one garment on;  Wardrobe.wearSet(name) a whole named set
 *   Wardrobe.tags()            what the outfit says about him: plain, martial, splendid, mourning, hooded, night, hunting, foreign, armoured, crowned
 *   Wardrobe.grant(id) / owns(id) / SHOP [{ id, name, price, seller }] / ITEMS / SETS
 *   Wardrobe.dress(person)     make any Sim person wear the king's outfit (person.outfit = look): sim.js then calls Sim.dress = Wardrobe.paint
 *   Wardrobe.canvas(cv, look, scale, o), Wardrobe.sprite(look, o), Wardrobe.blit(look, x, y, z, o), Wardrobe.sheet()
 *   Wardrobe.noticed(where)    'court' | 'town' | 'feast' | 'supper': a small effect and a line, once a day each
 * Needs engine.js, tex.js, sim.js.  Game is optional (without a save everything is owned and nothing is kept).
 */
const Wardrobe = (function () {
  const dk = (c, f) => T.mul(c, f), GOLD = 0xe8c84a, GOLDD = 0xc9a030, GOLDL = 0xf4dc6a, WHITE = 0xf4efe0, EYE = 0x2a2026, STEEL = 0x9aa0ac, STEELL = 0xc8ced8, STEELD = 0x6a707c, SHOE = 0x2e2420, WOOD = 0x8a6846;
  const HAS = typeof Game !== 'undefined';

  /* ---------------- the garments ---------------- */
  const ITEMS = {}, ORDER = [];
  // g(id, slot, name, draw, tags, how) : how = 'start' | ['shop', price, seller] | ['flag', flagName, 'how he came by it']
  const g = (id, slot, name, d, tags, how, note) => { ITEMS[id] = { id, slot, name, d: d || {}, tags: tags ? tags.split(' ') : [], how: how || 'start', note: note || '' }; ORDER.push(id); };
  // heads
  g('h_bare', 'head', 'Bare-headed', { k: 'none' }, 'plain');
  g('h_crown', 'head', 'The crown of Harrowmark', { k: 'crown' }, 'crowned', 'start', 'Three points, two stones, one dent from a great-uncle\'s temper.');
  g('h_circlet', 'head', 'A plain gold circlet', { k: 'circlet' }, 'crowned', 'start', 'For days when the crown is too much and nothing is too little.');
  g('h_coron', 'head', 'The coronation crown', { k: 'coron' }, 'crowned splendid', 'start', 'Arched, jewelled, and heavier than a helm. Worn twice in a reign if the reign goes well.');
  g('h_campcap', 'head', 'The old campaign cap', { k: 'cap', c: 0x8a5a3a }, 'martial plain', 'start', 'Twenty years of weather. Alys has tried to lose it four times.');
  g('h_helm', 'head', 'The open helm', { k: 'helm' }, 'martial armoured', 'start');
  g('h_mourn', 'head', 'A black coif', { k: 'coif', c: 0x26222a }, 'mourning', 'start');
  g('h_night', 'head', 'A nightcap', { k: 'night' }, 'night', 'start', 'With a bobble. The queen knitted the bobble.');
  g('h_felt', 'head', 'A felt hat with a feather', { k: 'feather', c: 0x3f6a3a, f: 0xe8e2d4 }, 'hunting', ['shop', 7, 'hatter']);
  g('h_wool', 'head', 'A wool cap', { k: 'cap', c: 0x6a5a4a }, 'plain', ['shop', 2, 'hatter']);
  g('h_straw', 'head', 'A reaper\'s straw hat', { k: 'straw' }, 'plain', ['shop', 1, 'hatter']);
  g('h_chaperon', 'head', 'An Aurenne chaperon', { k: 'chaperon', c: 0xc8372f, c2: 0xe8b83a }, 'foreign splendid', ['shop', 30, 'draper'], 'A hat that is mostly a scarf that is mostly an opinion.');
  // bodies
  g('b_court', 'body', 'The court robes', { c: 0x3a4f9a, len: 'long', skirt: 0x34478c, hem: GOLD, belt: GOLD, collar: 'ermine', emb: GOLD, sl: 0xb02a2a }, 'splendid', 'start', 'Blue for Harrowmark, red sleeves for the Host, ermine for the look of the thing.');
  // day-to-day castle robes (the outfits of the same names, below): long, plain cuts of the court robe in other cloths
  g('b_rgrey', 'body', 'The grey house robe', { c: 0x8c8f9a, len: 'long', skirt: 0x7e818c, hem: 0xd8dce4, belt: 0x4a4650, collar: 'white', sl: 0x7e818c }, 'plain', 'start', 'Soft grey wool for a day indoors. It has ink on one cuff and always will.');
  g('b_rwine', 'body', 'The wine-red day robe', { c: 0x8a2436, len: 'long', skirt: 0x7a1e30, hem: GOLD, belt: GOLD, collar: 'gold', sl: 0x7a1e30 }, '', 'start', 'Wine red, a gold belt, nothing else. What he wears when nobody has told him what to wear.');
  g('b_rgreen', 'body', 'The forest-green robe', { c: 0x2f6a48, len: 'long', skirt: 0x285c3e, hem: GOLDD, belt: 0x5a3a20, collar: 'white', emb: GOLDD, sl: 0x285c3e }, '', 'start', 'Green for the Harrow woods, with a leather belt a king can hang keys on.');
  g('b_rcouncil', 'body', 'The council blue', { c: 0x24365e, len: 'long', skirt: 0x1e2e52, hem: 0xc8ced8, belt: 0xc8ced8, collar: 'white', pat: 'front', c2: 0xc8ced8, sl: 0x1e2e52 }, '', 'start', 'Dark blue and silver. It makes him look as though he has read the papers.');
  g('b_rwinter', 'body', 'The winter robe', { c: 0x6a4a34, len: 'long', skirt: 0x5c4030, hem: 0x8a6a48, belt: 0x3a2a20, collar: 'fur', sl: 0x5c4030 }, '', 'start', 'Brown wool lined with coney. The castle is stone, and stone remembers January.');
  g('b_rwhite', 'body', 'The chapel white', { c: 0xe8e2d0, len: 'long', skirt: 0xd8d2c0, hem: GOLD, belt: GOLD, collar: 'gold', emb: GOLD, sl: 0xd8d2c0 }, '', 'start', 'Cream wool and a gold hem, for Sundays and for being forgiven in.');
  g('b_rpurple', 'body', 'The old kings\' purple', { c: 0x5e2a6e, len: 'long', skirt: 0x52245f, hem: WHITE, belt: GOLD, collar: 'ermine', emb: GOLD, sl: 0x52245f }, 'splendid', 'start', 'Aldwin\'s cut, taken in. The dye came over the sea and cost a village.');
  g('b_rteal', 'body', 'The brocade robe', { c: 0x1f6e6e, len: 'long', skirt: 0x1a6060, hem: GOLDL, belt: GOLD, collar: 'gold', pat: 'brocade', c2: 0x3a9a8e, sl: 0x1a6060 }, 'splendid', 'start', 'Teal brocade with a leaf in the weave. The Queen chose the cloth and says so.');
  g('b_rblack', 'body', 'The black-and-gold robe', { c: 0x26222a, len: 'long', skirt: 0x1e1a22, hem: GOLD, belt: GOLD, collar: 'gold', pat: 'front', c2: GOLD, sl: 0x1e1a22 }, '', ['shop', 40, 'draper'], 'Black Flanders cloth and gold thread. The draper kept the bolt back for a year, hoping.');
  g('b_rsaffron', 'body', 'The saffron summer robe', { c: 0xd9a03a, len: 'long', skirt: 0xc99030, hem: 0x8a2436, belt: 0x8a2436, collar: 'white', sl: 0xc99030 }, '', ['shop', 25, 'draper'], 'Light linen dyed saffron. It is the only cool thing in the castle in August.');
  g('m_rgrey', 'mantle', 'A grey house mantle', { k: 'cloak', c: 0x5a5c68, trim: 0xd8dce4 }, 'plain', 'start');
  g('m_rpurple', 'mantle', 'The purple mantle', { k: 'cloak', c: 0x45205a, trim: WHITE, col: 'ermine' }, 'splendid', 'start');
  g('m_rgreen', 'mantle', 'A green mantle', { k: 'cloak', c: 0x234a34, trim: GOLDD }, '', 'start');
  g('b_campaign', 'body', 'The old campaign coat', { c: 0x9a7a4e, len: 'knee', pat: 'quilt', belt: 0x4a3020, collar: 'fur', hem: 0x6a5234, sl: 0x8a6c44 }, 'martial plain', 'start', 'Buff leather, mended in six countries. It still smells of horse on a wet day.');
  g('b_hunt', 'body', 'The hunting greens', { c: 0x3f6a3a, len: 'knee', pat: 'front', belt: 0x5a3a20, hem: 0x2c4a2a, c2: 0xc9b48a }, 'hunting', 'start');
  g('b_scarlet', 'body', 'The feast-day scarlet', { c: 0xc8272f, len: 'long', skirt: 0xb42028, hem: GOLDL, belt: GOLD, collar: 'gold', emb: GOLDL, pat: 'front', c2: GOLD, sl: 0xc8272f }, 'splendid festive', 'start', 'Scarlet from collar to hem. The hall cheers up at the sight of it.');
  g('b_mourn', 'body', 'The mourning black', { c: 0x2a262e, len: 'long', skirt: 0x242028, hem: 0x4a4650, belt: 0x4a4650, collar: 'white' }, 'mourning', 'start', 'Last worn for Aldwin. It fits better than it should.');
  g('b_night', 'body', 'A nightshirt', { c: 0xe8e2d0, len: 'long', skirt: 0xdcd6c4, hem: 0xc4bca8, belt: 0xe8e2d0, nobelt: true }, 'night', 'start');
  g('b_gold', 'body', 'The coronation cloth of gold', { c: 0xd9a83a, len: 'long', skirt: 0xc9982e, hem: WHITE, belt: 0xb8323a, collar: 'ermine', pat: 'brocade', c2: 0xf4dc6a, emb: 0xb8323a, sl: 0xd9a83a }, 'splendid', 'start', 'Worn once. It took four people to get him into it and he has not forgiven them.');
  g('b_town', 'body', 'A townsman\'s tunic', { c: 0x8a6a4a, len: 'knee', belt: 0x3a2a20, hem: 0x6a5038, collar: 'white' }, 'plain', ['shop', 6, 'draper'], 'Honest brown wool off the draper\'s cheapest bolt.');
  g('b_plate', 'body', 'The king\'s harness', { c: STEEL, len: 'short', pat: 'plate', belt: 0x5a3a20, plate: true, emb: GOLD }, 'martial armoured', 'start', 'Plain plate, good plate. One gilt lion, because Alys insisted.');
  g('b_mail', 'body', 'Mail under the red surcoat', { c: 0xb23a3a, len: 'knee', belt: 0x3a2a20, hem: GOLD, emb: GOLD, sl: 0x8a8e98, mailsl: true }, 'martial armoured', ['flag', 'battle1', 'The surcoat he wore on the wall the first day.']);
  g('b_aurenne', 'body', 'The Aurenne doublet', { c: 0x6a3a8a, len: 'short', pat: 'stripe', c2: 0xe8b83a, belt: GOLD, collar: 'white', sl: 0xe8b83a, puff: true, slash: 0x6a3a8a }, 'foreign splendid ridiculous', 'start', 'A gift from Queen Maud. The sleeves arrive in a room before he does.');
  g('b_green', 'body', 'A green doublet, cut close', { c: 0x2f7a48, len: 'short', pat: 'front', c2: 0xe8e2d0, belt: 0x3a2a20, collar: 'white' }, 'plain', ['shop', 22, 'tailor']);
  g('b_russet', 'body', 'A russet tunic, plain and good', { c: 0xa85a3a, len: 'knee', belt: 0x3a2a20, hem: 0x7a3e26 }, 'plain', ['shop', 9, 'draper']);
  g('b_gambeson', 'body', 'A quilted gambeson', { c: 0xc9b48a, len: 'knee', pat: 'quilt', belt: 0x3a2a20, hem: 0x9a8a66 }, 'martial plain', ['shop', 14, 'tailor']);
  g('b_plaid', 'body', 'A Skarn plaid', { c: 0x4a6a5a, len: 'knee', pat: 'plaid', c2: 0x8a3a34, belt: 0x3a2a20, collar: 'fur' }, 'foreign plain', ['flag', 'gift_skarn', 'Sent down from the hills with a note that said only: it is warm.']);
  g('b_sea', 'body', 'A Saltmere sea-coat', { c: 0x2a4a6a, len: 'knee', pat: 'front', c2: 0xd9c070, belt: 0x1e2a3a, collar: 'white', hem: 0x1e3450 }, 'foreign', ['flag', 'gift_saltmere', 'The Duchess sends a coat such as her captains wear.']);
  // legs
  g('l_hose', 'legs', 'Blue hose and soft shoes', { c: 0x34478c, b: SHOE }, '', 'start');
  g('l_boots', 'legs', 'The soldier\'s boots', { c: 0x5a4a36, b: 0x3a2a1e, bh: 3 }, 'plain', 'start', 'Resoled so often that only the laces are original.');
  g('l_greaves', 'legs', 'Greaves and sabatons', { c: 0x8a8e98, b: STEELD, bh: 4, steel: true }, 'martial armoured', 'start');
  g('l_slippers', 'legs', 'Bare legs and slippers', { c: 0, bare: true, b: 0x8a3a34 }, 'night', 'start');
  g('l_black', 'legs', 'Black hose and black shoes', { c: 0x26222a, b: 0x16141a }, 'mourning', 'start');
  g('l_riding', 'legs', 'Riding boots, oak-tanned', { c: 0x4a5a3a, b: 0x6a4424, bh: 5 }, 'hunting', ['shop', 12, 'cobbler']);
  g('l_town', 'legs', 'Town shoes, turned', { c: 0x6a5a44, b: 0x4a3424 }, 'plain', ['shop', 6, 'cobbler']);
  g('l_parti', 'legs', 'Particoloured hose', { c: 0xc8372f, c2: 0xe8b83a, b: 0x2a2030, parti: true }, 'foreign ridiculous', ['shop', 15, 'tailor'], 'One leg of each. Aurenne swears this is deliberate.');
  // mantles
  g('m_none', 'mantle', 'No cloak', { k: 'none' }, '');
  g('m_royal', 'mantle', 'The royal mantle', { k: 'cloak', c: 0xb02a2a, trim: WHITE, col: 'ermine' }, 'splendid', 'start', 'Red, lined with ermine, and the reason he walks slowly on stairs.');
  g('m_camp', 'mantle', 'The campaign cloak', { k: 'cloak', c: 0x6a6a62, trim: 0x54544c }, 'martial plain', 'start', 'Grey, oiled, and has been a blanket more often than a cloak.');
  g('m_hunt', 'mantle', 'A short green cape', { k: 'cape', c: 0x2c4a2a, trim: 0x8a6a3a }, 'hunting', 'start');
  g('m_mourn', 'mantle', 'The black cloak', { k: 'cloak', c: 0x1e1a22, trim: 0x3a3640 }, 'mourning', 'start');
  g('m_hood', 'mantle', 'A plain townsman\'s hood', { k: 'cape', c: 0x6a5238, trim: 0x54402a, hood: true }, 'plain hooded', 'start', 'Brown, patched, and nobody looks twice at the man inside it.');
  g('m_gold', 'mantle', 'The coronation mantle', { k: 'cloak', c: 0x7a2a7a, trim: WHITE, col: 'ermine', star: GOLD }, 'splendid', 'start');
  g('m_sash', 'mantle', 'The red sash of the Host', { k: 'sash', c: 0xb8323a }, 'martial', 'start');
  g('m_blue', 'mantle', 'A cloak of Harrow blue', { k: 'cloak', c: 0x34508f, trim: GOLD }, '', ['shop', 28, 'draper']);
  g('m_fox', 'mantle', 'A mantle trimmed with fox', { k: 'cloak', c: 0x5a3a2a, trim: 0xc8743a, col: 'fox' }, 'splendid', ['shop', 60, 'furrier']);
  g('m_wolf', 'mantle', 'The grey wolf\'s pelt', { k: 'cape', c: 0x8a8a8e, trim: 0x5a5a60, col: 'wolf' }, 'martial hunting', ['flag', 'm:wolves:success', 'The pack-leader of the Drovers\' Rest. Ser Corwin had it dressed.']);
  // carried
  g('c_none', 'hand', 'Empty-handed', { k: 'none' }, '');
  g('c_sceptre', 'hand', 'The sceptre', { k: 'sceptre' }, 'splendid', 'start');
  g('c_sword', 'hand', 'His own sword', { k: 'sword' }, 'martial', 'start', 'Not the sword of state. The other one.');
  g('c_book', 'hand', 'A book', { k: 'book' }, '', 'start');
  g('c_orb', 'hand', 'The orb', { k: 'orb' }, 'splendid', 'start');
  g('c_staff', 'hand', 'A walking staff', { k: 'staff' }, 'plain', 'start');
  g('c_lantern', 'hand', 'A lantern', { k: 'lantern' }, '', 'start');
  g('c_falcon', 'hand', 'The falconer\'s glove, and Mabel', { k: 'falcon' }, 'hunting', ['shop', 14, 'furrier'], 'The glove is yours. The falcon is Dunstan\'s, and her name is Mabel, and she is aware of you.');
  g('c_wsword', 'hand', 'A wooden sword', { k: 'sword', wood: true }, '', ['flag', 'gift_tam', 'Tam lent it. You are to give it back.']);
  g('c_rod', 'hand', 'A fishing rod', { k: 'rod' }, 'plain', ['flag', 'life_fished', 'Cut from the hazel by the pond.']);
  g('c_tankard', 'hand', 'A pewter tankard', { k: 'tankard' }, 'plain', ['flag', 'life_ale', 'Old Perrin says a man who can pull his own may keep the pot.']);

  // --- added with the outfits (docs/DESIGN.md 21.6): pieces of the earned outfits and of the battle dresses ---
  g('h_cook', 'head', 'A cook\'s linen cap', { k: 'cap', c: 0xf0ece0 }, 'plain', 'start');
  g('h_furcap', 'head', 'A Greywall fur cap', { k: 'cap', c: 0xd8d4cc }, 'martial', 'start');
  g('h_lionhelm', 'head', 'The open helm, red plume', { k: 'helm', plume: 0xd8322f }, 'martial armoured', 'start');
  g('h_sallet', 'head', 'A blackened sallet', { k: 'helm', c: 0x4a4e58, plume: 0, band: 0x8a8e98 }, 'martial armoured', 'start');
  g('h_gilt', 'head', 'King Aldwin\'s gilt helm', { k: 'helm', c: 0xd9a83a, plume: 0x3a5ad0, band: 0xf4efe0 }, 'martial armoured splendid', 'start');
  g('b_apron', 'body', 'Mistress Brask\'s second-best apron', { c: 0xb09a78, len: 'knee', apron: 0xf4efe0, belt: 0xd8d0c0, hem: 0x8a7658, sl: 0xd8cfb8 }, 'plain', 'start', 'Floured to the elbow. Nobody in the kitchen calls him Your Grace in it, which is the point.');
  g('b_wren', 'body', 'The tunic Wren embroidered', { c: 0xe8dcc0, len: 'knee', pat: 'stitch', c2: 0x3a6ad0, hem: 0xc8372f, belt: 0x8a5a3a, sl: 0xdcd0b4 }, 'plain', 'start', 'A border of harrows, crooked on the left where Ada pulled the thread.');
  g('b_jerkin', 'body', 'The falconer\'s jerkin', { c: 0x8a5a2c, len: 'short', pat: 'vest', c2: 0xe0d6b8, belt: 0x3a2a20, sl: 0x4f7a48 }, 'hunting', 'start', 'His father\'s, oiled by Tam and Dunstan between them.');
  g('b_velvet', 'body', 'The Queen\'s velvet', { c: 0x1f6e6e, len: 'knee', pat: 'front', c2: 0xd8dce4, hem: 0xd8dce4, belt: 0xd8dce4, collar: 'white', sl: 0x185a5a }, 'splendid', 'start', 'Cut in the Aurenne way and sewn in the Harrowmark way. It took her all winter.');
  g('b_lion', 'body', 'Mail and the lion surcoat', { c: 0xc42a2a, len: 'knee', belt: 0x3a2a20, hem: GOLD, lion: GOLDL, sl: 0x8a8e98, mailsl: true }, 'martial armoured', 'start', 'Garrick made it while the king lay sick. Alys chose the lion.');
  g('b_brig', 'body', 'A black brigandine', { c: 0x2e2e36, len: 'short', pat: 'rivet', c2: 0xc9a84a, belt: 0x7a4a24, sl: 0x5a4a36 }, 'martial armoured', 'start', 'Off a toll captain on the wool road. Four hundred rivets and light as a shirt.');
  g('b_grey', 'body', 'The Greywall coat', { c: 0xdcd8d0, len: 'knee', collar: 'fur', hem: 0x8a8e98, belt: 0x3a2a20, sl: 0x8a8e98, mailsl: true, lion: 0x34508f }, 'martial armoured', 'start', 'Mail under white wool, from the garrison on the hill.');
  g('b_gilt', 'body', 'King Aldwin\'s gilt harness', { c: 0xd9a83a, len: 'short', pat: 'plate', belt: 0x8a1e3a, plate: true, emb: 0x34508f }, 'martial armoured splendid', 'start', 'Thirty years in oil. It can be seen from the next county.');
  // carried and worn by the king's companions only (game_squad.js gives their kit a look made of these): how = 'kit'
  const kit = (id, slot, d) => { ITEMS[id] = { id, slot, name: id, d: d || {}, tags: [], how: 'kit', note: '' }; };

  const SLOTS = ['head', 'mantle', 'body', 'legs', 'hand'], SLOTNAME = { head: 'Crown or hat', mantle: 'Mantle or cloak', body: 'Robe, coat or armour', legs: 'Hose and boots', hand: 'In his hand' };
  const SETS = {
    'The court robes': { head: 'h_crown', mantle: 'm_royal', body: 'b_court', legs: 'l_hose', hand: 'c_none' },
    'The old campaign coat': { head: 'h_campcap', mantle: 'm_sash', body: 'b_campaign', legs: 'l_boots', hand: 'c_sword' },
    'Hunting greens': { head: 'h_bare', mantle: 'm_hunt', body: 'b_hunt', legs: 'l_boots', hand: 'c_staff' },
    'Feast-day scarlet': { head: 'h_crown', mantle: 'm_none', body: 'b_scarlet', legs: 'l_hose', hand: 'c_none' },
    'Mourning black': { head: 'h_mourn', mantle: 'm_mourn', body: 'b_mourn', legs: 'l_black', hand: 'c_none' },
    'The nightshirt': { head: 'h_night', mantle: 'm_none', body: 'b_night', legs: 'l_slippers', hand: 'c_lantern' },
    'Coronation gold': { head: 'h_coron', mantle: 'm_gold', body: 'b_gold', legs: 'l_hose', hand: 'c_sceptre' },
    'The townsman\'s hood': { head: 'h_bare', mantle: 'm_hood', body: 'b_town', legs: 'l_boots', hand: 'c_none' },
    'The armour': { head: 'h_helm', mantle: 'm_sash', body: 'b_plate', legs: 'l_greaves', hand: 'c_sword' },
    'The Aurenne fashion': { head: 'h_bare', mantle: 'm_none', body: 'b_aurenne', legs: 'l_hose', hand: 'c_none' },
  };
  const SHOP = ORDER.filter(id => ITEMS[id].how[0] === 'shop').map(id => ({ id, name: ITEMS[id].name, price: ITEMS[id].how[1], seller: ITEMS[id].how[2], slot: ITEMS[id].slot }));
  const ALIAS = { w_cloak_blue: 'm_blue', w_tunic_russet: 'b_russet', w_doublet_green: 'b_green', w_hood_plain: 'm_hood', w_boots_riding: 'l_riding', w_shoes_town: 'l_town', w_hat_felt: 'h_felt', w_cap_wool: 'h_wool', w_mantle_fox: 'm_fox', w_gloves_coney: 'c_falcon' };

  /* ---------------- state ---------------- */
  const local = { head: 'h_crown', mantle: 'm_royal', body: 'b_court', legs: 'l_hose', hand: 'c_none', set: 'The court robes', own: {}, seen: {} };
  function st() {
    if (!HAS) return local; const S = Game.S; let o = S.outfit;
    if (!o || !o.body) o = S.outfit = Object.assign({}, SETS['The court robes'], { set: 'The court robes', own: {}, seen: {} });
    if (!o.own) o.own = {}; if (!o.seen) o.seen = {};
    for (const k of SLOTS) if (!ITEMS[o[k]]) o[k] = SETS['The court robes'][k];
    return o;
  }
  const owns = id => { id = ALIAS[id] || id; const it = ITEMS[id]; if (!it || it.how === 'kit') return false; if (!HAS) return true; if (typeof locked === 'function' && locked(id)) return false; if (it.how === 'start') return true; if (st().own[id]) return true; if (it.how[0] === 'flag' && Game.S.flags[it.how[1]]) return true; return false; };
  function grant(id, quiet) { id = ALIAS[id] || id; const it = ITEMS[id]; if (!it) return false; if (owns(id)) return true; st().own[id] = 1; if (HAS) Game.save(); if (!quiet && typeof GameUI !== 'undefined' && GameUI.toast) GameUI.toast('Alys Fenn', 'the wardrobe', '"' + it.name + '. I\'ll find it a peg, Your Grace."'); return true; }
  const owned = slot => ORDER.filter(id => (!slot || ITEMS[id].slot === slot) && owns(id));
  const look = () => { const o = st(); return { head: o.head, mantle: o.mantle, body: o.body, legs: o.legs, hand: o.hand, set: o.set || null }; };
  const setOf = o => { for (const n in SETS) { const q = SETS[n]; if (SLOTS.every(k => k === 'hand' || q[k] === o[k])) return n; } return null; };
  const kings = [];
  function refresh() { const L = look(); for (const p of kings) p.outfit = L; if (typeof Castle !== 'undefined' && Castle.api && Castle.api.K()) Castle.api.K().p.outfit = L; }
  function wear(slot, id) { if (!ITEMS[id] || ITEMS[id].slot !== slot || !owns(id)) return false; const o = st(); if (o.armed) { o.armed = 0; delete o.plain; } o[slot] = id; o.set = setOf(o); if (HAS) Game.save(); refresh(); return true; }
  function wearSet(name) { const q = SETS[name]; if (!q) return false; const o = st(); if (o.armed) { o.armed = 0; delete o.plain; } for (const k of SLOTS) if (owns(q[k])) o[k] = q[k]; o.set = name; o.cur = null; if (HAS) Game.save(); refresh(); return true; }
  function tags(o) { o = o || look(); const t = {}; for (const k of SLOTS) for (const x of ITEMS[o[k]].tags) if (x) t[x] = (t[x] || 0) + 1;
    const out = Object.keys(t).filter(k => k !== 'plain' && k !== 'splendid'); if (t.hooded) out.push('plain'); else if ((t.splendid || 0) >= 2 || (t.splendid && t.crowned)) out.push('splendid'); else if ((t.plain || 0) >= 2 && !t.crowned) out.push('plain');
    return out.filter((x, i, a) => a.indexOf(x) === i); }
  const has = t => tags().indexOf(t) >= 0;
  const describe = o => { o = o || look(); return o.set || [o.body, o.mantle, o.head].map(id => ITEMS[id].name.replace(/^(The|A|An) /, m => m.toLowerCase())).filter(n => !/^(no cloak|bare-headed)$/i.test(n)).join(', '); };
  function dress(p) { p.outfit = look(); if (kings.indexOf(p) < 0) kings.push(p); return p; }

  /* ---------------- small effects in the world, once a day each ---------------- */
  const NOTICE = {
    court: [
      ['night', { nobles: -2, commons: 1, spirits: 2 }, 'The king has come to court in his nightshirt. Rowan Tuck announces him anyway, in full. Nobody will speak of anything else until Sunday.'],
      ['armoured', { host: 1, nobles: -1 }, 'Armour on the throne. The petitioners are brief this morning. The Host hears of it by noon and approves.'],
      ['ridiculous', { nobles: 1, aurenne: 1, host: -1 }, 'The sleeves enter the throne room and, presently, the king. The Aurenne party is charmed. Ser Bryn studies the ceiling.'],
      ['mourning', { church: 1 }, 'The court sees the black and lowers its voice. Father Anselm nods to you from the door.'],
      ['hooded', { nobles: -2, commons: 1 }, 'Lord Finch does not recognise the man on the throne for a full minute, and never quite forgives the minute.'],
      ['martial', { host: 2, nobles: -1 }, 'The old campaign coat on the throne of Harrowmark. The guards stand a little straighter. Two lords look at the patches and then at each other.'],
      ['splendid', { nobles: 1 }, 'Crown, mantle, the whole of it. The court likes to see a king look like the coin.'],
    ],
    town: [
      ['hooded', { spirits: 2 }, 'Hood up, nobody bows. A woman tells you to mind the puddle. It is the best conversation of your week.'],
      ['night', { commons: 1, nobles: -1, spirits: 2 }, 'The king is in Underwall in his nightshirt. By evening there is a song.'],
      ['splendid', { commons: -1, nobles: 1 }, 'They bow very low to the ermine, and say very little to the man inside it.'],
      ['plain', { commons: 1 }, 'Plain wool on a king. They notice, and they like him for it.'],
      ['armoured', { commons: -1, host: 1 }, 'Armour in the market. People wonder what you know that they do not.'],
    ],
    feast: [
      ['festive', { spirits: 6, commons: 1 }, 'The feast-day scarlet. The whole hall looks up as you come in and is glad it came.'],
      ['splendid', { spirits: 3, nobles: 1 }, 'You have dressed for them, and the hall sees that you have.'],
      ['mourning', { spirits: -3 }, 'Black at a feast. The laughter at the lower tables starts late and stops early.'],
      ['night', { spirits: 4, nobles: -1 }, 'A great dinner, presided over in a nightcap. Pip weeps with joy and takes notes.'],
      ['martial', { host: 1 }, 'The garrison tables note the old coat and raise a cup to it.'],
    ],
    supper: [
      ['night', { spirits: 3 }, 'Wren looks at the nightcap, then at her mother, and says nothing with great care.'],
      ['splendid', { spirits: -1 }, '"You needn\'t wear the crown for us," says Elinor. "We know who you are."'],
      ['plain', { spirits: 3 }, 'No crown at this table. Tam says you look like somebody\'s father, and is told that you are.'],
    ],
  };
  function noticed(where, dry) {
    const o = st(), list = NOTICE[where]; if (!list || !HAS) return null; const key = where + ':' + Game.S.day; if (o.seen[key] && !dry) return null;
    const t = tags(); for (const [tag, fx, line] of list) if (t.indexOf(tag) >= 0) { if (dry) return { tag, fx, line }; for (const k in o.seen) if (+k.split(':')[1] !== Game.S.day) delete o.seen[k]; o.seen[key] = 1; const moved = Game.apply(fx); Game.save(); return { tag, fx, line, moved }; }
    return null;
  }

  /* ---------------- drawing: the whole figure, into a 33 x 54 sprite buffer (y up, feet at 0) ---------------- */
  function paint(p, A, state) {
    const sp = A.sp, rect = A.rect, G = A.G, GW = A.W; G.fill(-1);
    const O = p.outfit, cx = 15, s = state.s || 0, bob = state.bob || 0, back = !!state.back, sit = !!state.sit, stand = !!p.stand;
    const Bd = (ITEMS[O.body] || ITEMS.b_court).d, Lg = (ITEMS[O.legs] || ITEMS.l_hose).d, Mn = (ITEMS[O.mantle] || ITEMS.m_none).d, Hd = (ITEMS[O.head] || ITEMS.h_bare).d, Hn = (ITEMS[O.hand] || ITEMS.c_none).d;
    const skin = p.skin || 0xf0c8a0, hair = p.hair || 0x5a3a24, legH = 9, torH = 11, hs = 8, c = Bd.c, long = Bd.len === 'long';
    const get = (x, y) => G[y * GW + x];
    // --- legs ---
    if (stand) { rect(cx - 1, 1, cx, legH, WOOD); for (let y = 1; y <= legH; y++) sp(cx, y, dk(WOOD, 0.75)); rect(cx - 4, 0, cx + 3, 0, dk(WOOD, 0.8)); rect(cx - 2, 1, cx + 1, 1, WOOD); }
    else if (!sit) {
      const boot = Lg.b === undefined ? SHOE : Lg.b;
      if (long) {
        const lc = Bd.skirt || dk(c, 0.9);
        for (let y = 2; y <= legH; y++) { const wv = y < 4 ? 5 : 4; rect(cx - wv, y, cx + wv - 1, y, lc); sp(cx - wv, y, dk(lc, 1.14)); sp(cx + wv - 1, y, dk(lc, 0.7)); sp(cx + wv - 2, y, dk(lc, 0.84)); sp(cx - 2 + (s && y < 6 ? s : 0), y, dk(lc, 0.82)); sp(cx + 1, y, dk(lc, 0.84)); }
        rect(cx - 5, 2, cx + 4, 2, Bd.hem || dk(lc, 0.66));
        rect(cx - 3 - (s > 0 ? 1 : 0), 0, cx - 2 - (s > 0 ? 1 : 0), 1, boot); rect(cx + 1 + (s < 0 ? 1 : 0), 0, cx + 2 + (s < 0 ? 1 : 0), 1, boot);
      } else {
        const lc = Lg.bare ? skin : Lg.c, rc = Lg.parti ? Lg.c2 : lc, ld = dk(rc, Lg.parti ? 1 : 0.78), l1 = s > 0 ? 1 : 0, l2 = s < 0 ? 1 : 0;
        rect(cx - 4, 6, cx - 2, legH, lc); rect(cx + 1, 6, cx + 3, legH, ld);
        rect(cx - 4 - s, 2 + l1, cx - 2 - s, 5, lc); rect(cx + 1 + s, 2 + l2, cx + 3 + s, 5, ld);
        for (let y = 2 + l1; y <= legH; y++) sp(cx - 4 - (y < 6 ? s : 0), y, dk(lc, 1.16));
        if (Lg.steel) for (let y = 2; y <= legH; y++) { sp(cx - 3 - (y < 6 ? s : 0), y, STEELL); if (y === 6) { rect(cx - 4, 6, cx - 2, 6, STEELL); rect(cx + 1, 6, cx + 3, 6, STEEL); } }
        if (Lg.bh) { rect(cx - 4 - s, 2 + l1, cx - 2 - s, Math.min(5, 1 + Lg.bh), boot); rect(cx + 1 + s, 2 + l2, cx + 3 + s, Math.min(5, 1 + Lg.bh), dk(boot, 0.8)); if (Lg.bh > 4) { rect(cx - 4, 6, cx - 2, 6, dk(boot, 1.2)); rect(cx + 1, 6, cx + 3, 6, boot); } }
        rect(cx - 4 - s, l1, cx - 1 - s, 1 + l1, boot); rect(cx + 1 + s, l2, cx + 4 + s, 1 + l2, dk(boot, 0.85));
        if (Bd.len === 'knee') { const lc2 = dk(c, 0.88); for (let y = 6; y <= legH; y++) { rect(cx - 5, y, cx + 4, y, lc2); sp(cx - 5, y, dk(lc2, 1.14)); sp(cx + 4, y, dk(lc2, 0.7)); sp(cx + 3, y, dk(lc2, 0.84)); sp(cx - 1, y, dk(lc2, 0.86)); } rect(cx - 5, 6, cx + 4, 6, Bd.hem || dk(lc2, 0.66)); }
      }
    }
    // --- torso ---
    const tb = (sit ? 2 : legH + 1) + bob, tt = tb + torH - 1;
    const pat = (x, y) => { const u = x - (cx - 4), v = y - tb, k = Bd.pat;
      if (k === 'mail') return (x + y) & 1 ? dk(c, 1.15) : c; if (k === 'plate') return v === 4 || v === 7 ? dk(c, 0.7) : u === 2 ? dk(c, 1.25) : u === 5 && v > 4 ? dk(c, 0.9) : c;
      if (k === 'vest') return (u <= 1 || u >= 6) ? c : (u === 3 && (v & 1) && v > 1 ? dk(Bd.c2, 0.7) : Bd.c2); if (k === 'rivet') return (u % 2 === 1 && v % 3 === 2) ? Bd.c2 : (v % 3 === 0 ? dk(c, 0.8) : c);
      if (k === 'stitch') return (v === 3 || v === torH - 3) ? [0xc8372f, 0x2f7a48, 0xe8b83a, Bd.c2][u & 3] : (u === 3 || u === 4) && v > 3 && v < torH - 3 && (v & 1) ? Bd.c2 : c;
      if (k === 'quilt') return ((u + v) % 4 === 0 || (u - v + 16) % 4 === 0) ? dk(c, 0.8) : c; if (k === 'stripe') return (u >> 1) & 1 ? Bd.c2 : c;
      if (k === 'front') return (u === 3 || u === 4) ? (v % 2 === 0 && u === 3 && v > 1 ? GOLD : Bd.c2 || dk(c, 1.25)) : c;
      if (k === 'brocade') return ((u * 3 + v * 5) % 7 === 0 || (u + v * 2) % 9 === 0) ? Bd.c2 : c; if (k === 'plaid') return (u % 4 === 1 || v % 4 === 2) ? Bd.c2 : (u % 4 === 3 && v % 2) ? dk(c, 1.25) : c;
      return c; };
    for (let y = tb; y <= tt; y++) for (let x = cx - 4; x <= cx + 3; x++) sp(x, y, pat(x, y)); rect(cx - 5, tt - 1, cx + 4, tt, c);
    for (let y = tb; y <= tt; y++) { sp(cx - 4, y, dk(get(cx - 4, y), 1.16)); sp(cx + 3, y, dk(get(cx + 3, y), 0.68)); sp(cx + 2, y, dk(get(cx + 2, y), 0.82)); }
    if (!Bd.nobelt) { rect(cx - 4, tb + 1, cx + 3, tb + 1, Bd.belt || 0x3a2a20); sp(cx - 1, tb + 1, Bd.belt === GOLD ? 0xd93a3a : 0xc9a84a); }
    if (Bd.emb && !back) { sp(cx - 1, tt - 3, Bd.emb); sp(cx, tt - 4, Bd.emb); sp(cx - 1, tt - 5, Bd.emb); sp(cx, tt - 2, Bd.emb); sp(cx - 2, tt - 4, Bd.emb); }
    if (Bd.lion && !back) { const lc = Bd.lion; rect(cx - 2, tb + 4, cx + 1, tb + 6, lc); sp(cx - 2, tb + 7, lc); sp(cx - 1, tb + 7, lc); sp(cx + 1, tb + 7, lc); sp(cx - 3, tb + 5, lc); sp(cx - 2, tb + 3, lc); sp(cx + 1, tb + 3, lc); sp(cx + 2, tb + 6, lc); sp(cx - 1, tb + 5, dk(lc, 0.7)); }
    if (Bd.apron && !back) { const ac = Bd.apron; rect(cx - 3, tb + 2, cx + 2, tt - 2, ac); for (let y = tb + 2; y <= tt - 2; y++) sp(cx + 2, y, dk(ac, 0.86)); sp(cx - 3, tt - 1, ac); sp(cx + 2, tt - 1, dk(ac, 0.86)); if (!sit && !stand) { rect(cx - 3, long ? 3 : 5, cx + 2, legH, ac); for (let y = long ? 3 : 5; y <= legH; y++) sp(cx + 2, y, dk(ac, 0.86)); sp(cx - 1, 7, dk(ac, 0.8)); sp(cx, 6, dk(ac, 0.8)); } }
    if (Mn.k === 'sash' && !back) for (let i = 0; i < 9; i++) { sp(cx - 4 + i, tt - i, Mn.c); sp(cx - 4 + i, tt - 1 - i, dk(Mn.c, 0.82)); }
    const collar = (k, x0, x1) => { if (!k) return; if (k === 'ermine') { rect(x0, tt - 1, x1, tt, WHITE); sp(cx - 3, tt, EYE); sp(cx, tt - 1, EYE); sp(cx + 3, tt, EYE); } else if (k === 'fur') { rect(x0, tt - 1, x1, tt, 0x6a4a30); for (let x = x0; x <= x1; x += 2) sp(x, tt, 0x8a6a48); }
      else if (k === 'fox') { rect(x0, tt - 1, x1, tt, 0xc8743a); for (let x = x0; x <= x1; x += 3) sp(x, tt - 1, WHITE); } else if (k === 'wolf') { rect(x0, tt - 2, x1, tt, 0x8a8a8e); for (let x = x0; x <= x1; x += 2) sp(x, tt - 2, 0xb8b8bc); sp(x0, tt - 3, 0x8a8a8e); sp(x0, tt - 4, 0x6a6a70); }
      else if (k === 'gold') { rect(x0, tt, x1, tt, GOLD); rect(cx - 2, tt - 1, cx + 1, tt - 1, GOLD); } else if (k === 'white') { rect(cx - 2, tt, cx + 1, tt, WHITE); sp(cx - 2, tt - 1, WHITE); sp(cx + 1, tt - 1, 0xd8d0c0); } };
    collar(Bd.collar, cx - 5, cx + 4);
    // --- arms ---
    const armc = Bd.sl || dk(c, 0.94), a1 = s > 0 ? 1 : 0, a2 = s < 0 ? 1 : 0, glove = Hn.k === 'falcon' ? 0x6a4424 : Bd.plate ? STEELD : skin;
    if (Bd.puff) { for (let y = tb + 4 - a1; y < tt; y++) { rect(cx - 9, y, cx - 5, y, armc); sp(cx - 9, y, dk(armc, 1.15)); if ((y & 1) === 0) { sp(cx - 8, y, Bd.slash); sp(cx - 6, y, Bd.slash); } } rect(cx - 8, tt, cx - 5, tt, armc); rect(cx - 8, tb + 3 - a1, cx - 6, tb + 3 - a1, armc);
      for (let y = tb + 4 - a2; y < tt; y++) { rect(cx + 4, y, cx + 8, y, dk(armc, 0.8)); if ((y & 1) === 0) { sp(cx + 5, y, dk(Bd.slash, 0.8)); sp(cx + 7, y, dk(Bd.slash, 0.8)); } } rect(cx + 4, tt, cx + 7, tt, dk(armc, 0.8)); rect(cx + 5, tb + 3 - a2, cx + 7, tb + 3 - a2, dk(armc, 0.8));
      rect(cx - 7, tb + 1 - a1, cx - 6, tb + 2 - a1, skin); rect(cx + 5, tb + 1 - a2, cx + 6, tb + 2 - a2, dk(skin, 0.84)); }
    else { rect(cx - 6, tb + 3 - a1, cx - 5, tt - 1, armc); for (let y = tb + 3 - a1; y < tt; y++) sp(cx - 6, y, Bd.mailsl && (y & 1) ? dk(armc, 0.85) : dk(armc, 1.15));
      rect(cx + 4, tb + 3 - a2, cx + 5, tt - 1, dk(armc, 0.74)); rect(cx - 6, tb + 1 - a1, cx - 5, tb + 2 - a1, skin); rect(cx + 4, tb + 1 - a2, cx + 5, tb + 2 - a2, dk(glove, 0.84));
      if (Bd.plate) { rect(cx - 7, tt - 2, cx - 4, tt, STEELL); rect(cx + 3, tt - 2, cx + 6, tt, STEEL); sp(cx - 7, tt - 2, STEEL); rect(cx - 6, tb + 5, cx - 5, tb + 5, STEELD); rect(cx + 4, tb + 5, cx + 5, tb + 5, STEELD); } }
    // --- a shield on the left arm (companions' kit: outfit.off) ---
    const Of = O.off && ITEMS[O.off] ? ITEMS[O.off].d : null;
    if (Of && Of.k === 'shield' && !stand) { const w = Of.w || 6, h = Of.h || 8, x0 = cx - 11 + (Of.dx || 0), y0 = tb + (Of.y0 === undefined ? 1 : Of.y0) - (sit ? 0 : 0), mid = (w - 1) / 2;
      const inS = (i, j) => i >= 0 && j >= 0 && i < w && j < h && (Of.shape === 'round' ? !((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) : Of.shape === 'kite' ? (j >= 3 || Math.abs(i - mid) <= j + 0.5) : true);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!inS(i, j)) continue; const edge = !inS(i - 1, j) || !inS(i + 1, j) || !inS(i, j - 1) || !inS(i, j + 1);
        sp(x0 + i, y0 + j, back ? (edge ? dk(Of.c2 || Of.c, 0.7) : 0x6a4c30) : edge ? (Of.c2 || dk(Of.c, 0.7)) : Of.dev && (i === Math.round(mid) || j === h - 3) ? Of.dev : i < mid ? dk(Of.c, 1.12) : Of.c); } }
    // --- mantle ---
    if (Mn.k === 'cloak' || Mn.k === 'cape') { const y0 = Mn.k === 'cape' ? tb + 3 : (sit ? 0 : 2), mc = Mn.c, x0 = Bd.puff ? cx - 10 : cx - 7, x1 = Bd.puff ? cx + 8 : cx + 5;
      for (let y = y0; y < tt - 1; y++) { rect(x0, y, x0 + 1, y, y % 4 ? mc : dk(mc, 0.86)); rect(x1, y, x1 + 1, y, dk(mc, 0.76)); if (back) rect(cx - 5, y, cx + 4, y, (y % 5) ? mc : dk(mc, 0.86)); if (Mn.star && back && (y * 7) % 5 === 0) sp(cx - 3 + (y * 3) % 7, y, Mn.star); }
      rect(x0, y0, x0 + 1, y0, Mn.trim); rect(x1, y0, x1 + 1, y0, dk(Mn.trim, 0.86)); if (back) { rect(cx - 6, tt - 2, cx + 5, tt, Mn.col ? (Mn.col === 'ermine' ? WHITE : Mn.col === 'fox' ? 0xc8743a : 0x8a8a8e) : dk(mc, 1.12)); rect(cx - 5, y0, cx + 4, y0, Mn.trim); }
      else { collar(Mn.col, cx - 6, cx + 5); if (!Mn.col) { rect(cx - 6, tt, cx - 3, tt, mc); rect(cx + 2, tt, cx + 5, tt, dk(mc, 0.8)); sp(cx - 2, tt - 1, GOLD); } } }
    // --- head ---
    const hb = tt + 2, hTop = hb + hs - 1, ht = hTop + 2; let top = ht;
    if (stand) { rect(cx - 1, tt + 1, cx, tt + 2, WOOD); rect(cx - 2, tt + 3, cx + 1, tt + 6, WOOD); sp(cx + 1, tt + 4, dk(WOOD, 0.75)); sp(cx + 1, tt + 5, dk(WOOD, 0.75)); sp(cx - 2, tt + 3, -1); sp(cx + 1, tt + 3, -1); sp(cx - 2, tt + 6, -1); sp(cx + 1, tt + 6, -1); }
    else {
      rect(cx - 1, tt + 1, cx, tt + 1, dk(skin, 0.8));
      rect(cx - 4, hb, cx + 2, hTop, skin); sp(cx - 4, hb, -1); sp(cx + 2, hb, -1);
      for (let y = hb; y <= hTop; y++) { sp(cx + 2, y, y === hb ? -1 : dk(skin, 0.8)); sp(cx + 1, y, dk(skin, 0.92)); }
      rect(cx - 3, hb, cx + 1, hb, dk(skin, 0.88));
      const hl = dk(hair, 1.25), hd = dk(hair, 0.75);
      if (back) { rect(cx - 4, hb + 1, cx + 2, hTop + 1, hair); for (let y = hb + 1; y <= hTop + 1; y++) { sp(cx + 2, y, hd); if (y & 1) sp(cx - 1, y, hd); } rect(cx - 3, hTop + 1, cx, hTop + 1, hl); }
      else {
        sp(cx - 2, hb + 4, EYE); sp(cx + 1, hb + 4, EYE); sp(cx - 2, hb + 5, dk(hair, 0.9)); sp(cx + 1, hb + 5, dk(hair, 0.9));
        sp(cx, hb + 3, dk(skin, 0.84)); sp(cx - 1, hb + 2, dk(skin, 0.62)); sp(cx, hb + 2, dk(skin, 0.7));
        rect(cx - 4, hTop - 1, cx + 2, hTop + 1, hair); sp(cx - 4, hTop + 1, -1); sp(cx + 2, hTop + 1, -1); rect(cx - 3, hTop + 1, cx - 1, hTop + 1, hl);
        sp(cx - 1, hTop - 1, skin); sp(cx, hTop - 1, skin);
        sp(cx - 4, hTop - 2, hair); sp(cx - 4, hTop - 3, hair); sp(cx + 2, hTop - 2, hd); sp(cx + 2, hTop - 1, hd); sp(cx + 2, hTop, hd);
        if (p.fem) { for (let y = hb - 2; y <= hTop - 2; y++) { sp(cx - 5, y, hair); sp(cx + 3, y, hd); } sp(cx - 4, hb - 1, hair); sp(cx - 4, hb, hair); sp(cx + 2, hb, hd); }
      }
      if (back && p.fem) { rect(cx - 4, hb - 3, cx + 2, hb, hair); rect(cx - 2, hb - 6, cx, hb - 4, hd); }
    }
    // --- crown or hat (a stand carries it on its knob) ---
    const hy = stand ? tt + 9 : ht, k = Mn.hood && !stand ? 'hood' : Hd.k;
    if (k === 'crown') { rect(cx - 4, hy - 2, cx + 2, hy - 1, GOLD); rect(cx - 4, hy - 2, cx + 2, hy - 2, GOLDD); for (const x of [cx - 4, cx - 1, cx + 2]) { sp(x, hy, GOLDL); sp(x, hy + 1, GOLDL); } sp(cx - 1, hy + 2, GOLDL); sp(cx - 3, hy - 1, 0xd93a3a); sp(cx, hy - 1, 0x3a8ad9); sp(cx - 2, hy, GOLD); sp(cx, hy, GOLD); sp(cx + 1, hy, GOLDD); top = hy + 2; }
    else if (k === 'circlet') { rect(cx - 4, hy - 2, cx + 2, hy - 2, GOLD); sp(cx + 2, hy - 2, GOLDD); sp(cx - 1, hy - 2, 0xd93a3a); sp(cx - 1, hy - 1, GOLDL); }
    else if (k === 'coron') { rect(cx - 5, hy - 2, cx + 3, hy - 1, GOLD); rect(cx - 5, hy - 2, cx + 3, hy - 2, WHITE); sp(cx - 3, hy - 2, EYE); sp(cx, hy - 2, EYE); sp(cx + 2, hy - 2, EYE); rect(cx - 4, hy, cx + 2, hy + 2, 0x8a1e3a); for (const x of [cx - 5, cx - 1, cx + 3]) { sp(x, hy, GOLDL); sp(x, hy + 1, GOLDL); sp(x, hy + 2, GOLDL); }
      rect(cx - 4, hy + 3, cx + 2, hy + 3, GOLD); rect(cx - 2, hy + 4, cx, hy + 4, GOLDL); sp(cx - 1, hy + 5, GOLDL); sp(cx - 1, hy + 6, GOLDL); sp(cx - 2, hy + 5, GOLD); sp(cx, hy + 5, GOLD); sp(cx - 3, hy - 1, 0xd93a3a); sp(cx - 1, hy - 1, 0x3a8ad9); sp(cx + 1, hy - 1, 0x3ad96a); top = hy + 6; }
    else if (k === 'cap') { const hc = Hd.c; rect(cx - 4, hy - 3, cx + 2, hy - 1, hc); rect(cx - 3, hy, cx + 1, hy, dk(hc, 1.2)); rect(cx - 4, hy - 3, cx + 2, hy - 3, dk(hc, 0.7)); sp(cx + 2, hy - 2, dk(hc, 0.8)); if (!back) rect(cx - 5, hy - 3, cx - 3, hy - 3, dk(hc, 0.6)); }
    else if (k === 'feather') { const hc = Hd.c; rect(cx - 6, hy - 3, cx + 4, hy - 3, dk(hc, 0.7)); rect(cx - 4, hy - 2, cx + 2, hy - 1, hc); rect(cx - 3, hy, cx + 1, hy, dk(hc, 1.2)); rect(cx - 4, hy - 2, cx + 2, hy - 2, 0x8a5a3a); sp(cx + 2, hy, Hd.f); sp(cx + 3, hy + 1, Hd.f); sp(cx + 4, hy + 2, Hd.f); sp(cx + 4, hy + 3, Hd.f); sp(cx + 5, hy + 3, dk(Hd.f, 0.85)); sp(cx + 3, hy + 2, 0xc8372f); top = hy + 3; }
    else if (k === 'chaperon') { const hc = Hd.c; rect(cx - 6, hy - 3, cx + 4, hy - 1, hc); rect(cx - 5, hy, cx + 3, hy + 1, hc); rect(cx - 3, hy + 2, cx + 1, hy + 2, dk(hc, 1.15)); rect(cx - 6, hy - 3, cx + 4, hy - 3, Hd.c2); for (let x = cx - 6; x <= cx + 4; x += 2) sp(x, hy - 4, Hd.c2); for (let y = hy - 12; y < hy - 3; y++) { sp(cx - 6, y, hc); sp(cx - 7, y, dk(hc, 1.1)); } sp(cx - 7, hy - 13, Hd.c2); sp(cx - 6, hy - 13, Hd.c2); sp(cx + 4, hy, dk(hc, 0.8)); sp(cx + 4, hy - 2, dk(hc, 0.75)); top = hy + 2; }
    else if (k === 'helm') { const hc = Hd.c || STEEL, hl = Hd.c ? dk(hc, 1.25) : STEELL, hdk = Hd.c ? dk(hc, 0.7) : STEELD, pl = Hd.plume === undefined ? 0xb8323a : Hd.plume;
      rect(cx - 5, hy - 4, cx + 3, hy - 1, hc); rect(cx - 4, hy, cx + 2, hy, hc); rect(cx - 3, hy + 1, cx + 1, hy + 1, hl); rect(cx - 4, hy - 2, cx - 2, hy, hl); for (let y = hy - 4; y <= hy; y++) sp(cx + 3 - (y === hy ? 1 : 0), y, hdk); rect(cx - 5, hy - 4, cx + 3, hy - 4, Hd.band || GOLD); if (!back && !stand) { sp(cx - 1, hy - 5, hc); sp(cx - 1, hy - 6, hc); }
      if (pl) { sp(cx - 1, hy + 2, pl); sp(cx - 1, hy + 3, pl); sp(cx, hy + 3, dk(pl, 1.25)); if (Hd.tall) { sp(cx - 1, hy + 4, pl); sp(cx, hy + 4, dk(pl, 1.25)); sp(cx, hy + 5, pl); sp(cx + 1, hy + 4, dk(pl, 0.8)); } top = hy + 3; } else top = hy + 1; }
    else if (k === 'kettle') { rect(cx - 7, hy - 3, cx + 5, hy - 3, STEELD); rect(cx - 6, hy - 2, cx + 4, hy - 2, STEEL); rect(cx - 4, hy - 1, cx + 2, hy, STEEL); rect(cx - 3, hy + 1, cx + 1, hy + 1, STEELL); sp(cx - 3, hy - 1, STEELL); sp(cx - 3, hy, STEELL); sp(cx + 2, hy - 1, STEELD); top = hy + 1; }
    else if (k === 'coif' || k === 'hood') { const hc = k === 'hood' ? Mn.c : Hd.c, hb2 = stand ? hy - 6 : hb; rect(cx - 5, hb2 + 1, cx - 4, hy - 1, hc); rect(cx - 4, hy - 3, cx + 2, hy - 1, hc); rect(cx - 3, hy, cx + 1, hy, dk(hc, 1.1)); rect(cx + 2, hb2 + 1, cx + 3, hy - 2, dk(hc, 0.8)); if (back) rect(cx - 4, hb2, cx + 2, hy - 3, dk(hc, 0.92));
      else if (!stand) { sp(cx - 2, hy - 3, skin); sp(cx - 1, hy - 3, skin); sp(cx, hy - 3, skin); if (k === 'hood') { rect(cx - 3, hy - 4, cx + 1, hy - 4, dk(skin, 0.6)); sp(cx - 3, hb + 1, hc); sp(cx - 3, hb, hc); sp(cx + 1, hb, dk(hc, 0.8)); sp(cx + 2, hy - 1, dk(hc, 0.8)); sp(cx + 1, hy + 1, dk(hc, 0.9)); } } }
    else if (k === 'night') { rect(cx - 4, hy - 3, cx + 2, hy - 1, WHITE); rect(cx - 4, hy - 3, cx + 2, hy - 3, 0xc8c0b0); rect(cx - 3, hy, cx + 2, hy, WHITE); rect(cx - 1, hy + 1, cx + 3, hy + 1, 0xe8e2d0); sp(cx + 4, hy, 0xe8e2d0); sp(cx + 5, hy - 1, 0xe8e2d0); sp(cx + 5, hy - 2, 0xd8d0c0); rect(cx + 5, hy - 4, cx + 6, hy - 3, 0xc8372f); top = hy + 1; }
    else if (k === 'straw') { rect(cx - 7, hy - 2, cx + 5, hy - 2, 0xb89a50); rect(cx - 6, hy - 1, cx + 4, hy - 1, 0xd9c070); rect(cx - 3, hy, cx + 1, hy + 2, 0xd9c070); rect(cx - 3, hy, cx + 1, hy, 0x8a5a3a); rect(cx - 2, hy + 2, cx, hy + 2, 0xecd88a); sp(cx + 1, hy + 1, 0xb89a50); top = hy + 2; }
    // --- the carried thing, in the right hand ---
    const hx = Bd.puff ? cx + 8 : cx + 6, hk = stand ? 'none' : Hn.k;
    if (hk === 'sceptre') { for (let y = tb - 1; y <= tb + 13; y++) { sp(hx, y, GOLD); } rect(hx - 1, tb + 14, hx + 1, tb + 16, GOLDL); sp(hx, tb + 15, 0xd93a3a); sp(hx, tb + 17, GOLDL); sp(hx + 1, tb + 14, GOLDD); sp(hx, tb - 2, GOLDD); }
    else if (hk === 'sword') { const bl = Hn.wood ? 0xa8845a : STEELL, gd = Hn.wood ? 0x7a5a3a : GOLD; sp(hx, tb, 0x4a3020); sp(hx, tb + 1, 0x4a3020); rect(hx - 2, tb + 2, hx + 2, tb + 2, gd); const sl2 = Hn.len || 15; for (let y = tb + 3; y <= tb + sl2; y++) { sp(hx, y, bl); sp(hx + 1, y, dk(bl, 0.78)); } sp(hx, tb + sl2 + 1, bl); sp(hx, tb - 1, gd); }
    else if (hk === 'book') { rect(hx - 1, tb + 1, hx + 3, tb + 6, 0x8a2a3a); rect(hx - 1, tb + 1, hx - 1, tb + 6, 0x5a1a26); rect(hx, tb + 1, hx + 3, tb + 1, WHITE); sp(hx + 1, tb + 4, GOLD); sp(hx + 2, tb + 3, GOLD); sp(hx + 2, tb + 5, GOLD); sp(hx + 1, tb + 2, GOLD); }
    else if (hk === 'orb') { rect(hx - 1, tb + 2, hx + 2, tb + 5, GOLD); sp(hx - 1, tb + 2, -1); sp(hx + 2, tb + 2, -1); sp(hx - 1, tb + 5, -1); sp(hx + 2, tb + 5, -1); rect(hx - 1, tb + 3, hx + 2, tb + 3, 0x3a8ad9); sp(hx, tb + 4, GOLDL); sp(hx, tb + 6, GOLDL); sp(hx, tb + 7, GOLDL); sp(hx - 1, tb + 7, GOLDL); sp(hx + 1, tb + 7, GOLDL); sp(hx, tb + 8, GOLDL); }
    else if (hk === 'staff') { for (let y = 0; y <= tt + 5; y++) { sp(hx + 1, y, 0x7a5a3a); if (y % 5 === 2) sp(hx + 1, y, 0x5a3e26); } sp(hx, tt + 5, 0x7a5a3a); sp(hx, tt + 6, 0x8a6a48); }
    else if (hk === 'lantern') { sp(hx, tb + 1, 0x4a4038); sp(hx, tb, 0x4a4038); rect(hx - 1, tb - 5, hx + 1, tb - 1, 0x4a4038); rect(hx, tb - 4, hx, tb - 2, 0xffe27a | (E.F_EMIS ? 0 : 0)); sp(hx - 1, tb - 3, 0xf0b040); sp(hx + 1, tb - 3, 0xf0b040); }
    else if (hk === 'falcon') { rect(hx - 1, tb + 1, hx + 1, tb + 3, 0x6a4424); rect(hx - 1, tb + 4, hx + 1, tb + 9, 0x7a5a3a); rect(hx - 1, tb + 4, hx, tb + 7, 0xe8dcc0); sp(hx - 1, tb + 5, 0x7a5a3a); sp(hx, tb + 6, 0x7a5a3a); rect(hx - 1, tb + 10, hx + 1, tb + 11, 0x5a4028); sp(hx - 2, tb + 10, 0xe8b83a); sp(hx - 1, tb + 11, EYE); sp(hx + 2, tb + 5, 0x5a4028); sp(hx + 2, tb + 4, 0x5a4028); sp(hx + 2, tb + 3, 0x4a3420); }
    else if (hk === 'spear') { const Ln = Hn.len || 30, sx2 = hx + 1; for (let y = 1; y <= Ln; y++) sp(sx2, y, y % 6 === 3 ? 0x5a3e26 : 0x7a5a3a); sp(sx2, Ln + 1, STEELL); sp(sx2, Ln + 2, STEELL); sp(sx2, Ln + 3, STEELL); sp(sx2 - 1, Ln + 1, STEEL); sp(sx2 + 1, Ln + 1, STEELD); sp(sx2, Ln + 4, WHITE); if (Hn.pennon) { rect(sx2 + 1, Ln - 3, sx2 + 3, Ln - 1, Hn.pennon); sp(sx2 + 4, Ln - 2, Hn.pennon); } }
    else if (hk === 'bow') { const bc = Hn.c || 0x7a5636, by0 = tb - 2, n = Hn.short ? 6 : 9; for (let i = -n; i <= n; i++) { sp(hx + 2 - Math.round(i * i / (n * 1.6)) + (Hn.short && Math.abs(i) === n ? 1 : 0), by0 + n + i, bc); } for (let i = -n + 1; i < n; i++) sp(hx + 2 - Math.round(n / 1.6), by0 + n + i, 0xd8d0c0); }
    else if (hk === 'maul') { for (let y = 2; y <= tt + 6; y++) sp(hx + 1, y, 0x6a4c30); rect(hx - 1, tt + 7, hx + 3, tt + 10, STEELD); rect(hx - 1, tt + 10, hx + 3, tt + 10, STEEL); sp(hx - 1, tt + 8, STEEL); }
    else if (hk === 'rod') { for (let i = 0; i < 16; i++) sp(hx + (i >> 2), tb + i, 0x8a6a3a); for (let y = tb + 6; y < tb + 16; y++) if (y & 1) sp(hx + 5, y, 0xd8d0c0); sp(hx + 5, tb + 5, 0xc8372f); }
    else if (hk === 'tankard') { rect(hx - 1, tb + 1, hx + 1, tb + 4, 0xa8aeb8); sp(hx + 1, tb + 2, STEELD); sp(hx + 1, tb + 3, STEELD); sp(hx + 2, tb + 2, 0xa8aeb8); sp(hx + 2, tb + 3, 0xa8aeb8); rect(hx - 1, tb + 5, hx + 1, tb + 5, WHITE); }
    return Math.max(ht, Math.min(top, ht + 4));
  }
  if (typeof Sim !== 'undefined') Sim.dress = paint;

  /* ---------------- sprites for cards, stands and the sheet ---------------- */
  const BW = 33, BH = 54, buf = new Int32Array(BW * BH);
  const OWN = { G: buf, W: BW, H: BH, sp: (x, y, c) => { if (x >= 0 && x < BW && y >= 0 && y < BH) buf[y * BW + x] = c; }, rect: (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) OWN.sp(x, y, c); } };
  const cache = new Map();
  function sprite(o, opt) { opt = opt || {}; const key = SLOTS.map(k => o[k]).join('|') + (o.off || '') + (opt.fem ? 'F' : '') + (opt.back ? 'B' : '') + (opt.stand ? 'S' : '') + (opt.sit ? 'T' : '') + (opt.step || 0); let a = cache.get(key); if (a) return a;
    paint({ outfit: o, skin: 0xf0c8a0, hair: opt.hair || 0x5a3a24, fem: !!opt.fem, stand: !!opt.stand }, OWN, { s: opt.step || 0, bob: 0, back: !!opt.back, sit: !!opt.sit }); a = buf.slice(); if (cache.size > 300) cache.clear(); cache.set(key, a); return a; }
  const solid = (a, x, y) => x >= 0 && y >= 0 && x < BW && y < BH && a[y * BW + x] >= 0;
  // onto a 2D canvas, k screen pixels per sprite pixel, feet at (ox, oy)
  function drawOn(ctx, o, ox, oy, k, opt) { const a = sprite(o, opt), flip = opt && opt.flip;
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const c = a[y * BW + x], px = ox + (flip ? 15 - x : x - 15) * k, py = oy - (y + 1) * k;
      if (c < 0) { if (solid(a, x - 1, y) || solid(a, x + 1, y) || solid(a, x, y - 1) || solid(a, x, y + 1)) { ctx.fillStyle = '#2a2230'; ctx.fillRect(px, py, k, k); } continue; }
      ctx.fillStyle = 'rgb(' + (c >> 16 & 255) + ',' + (c >> 8 & 255) + ',' + (c & 255) + ')'; ctx.fillRect(px, py, k, k); } }
  function canvas(cv, o, k, opt) { const ctx = cv.getContext('2d'); k = k || 4; cv.width = 35 * k; cv.height = 50 * k; ctx.fillStyle = (opt && opt.bg) || '#d8c9a0'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = 'rgba(40,30,20,.25)'; ctx.fillRect(9 * k, 47 * k, 16 * k, 2 * k); drawOn(ctx, o || look(), 17 * k, 48 * k, k, opt); return cv; }
  // into the world, lit and depth-tested like a person (used for the clothes stands)
  function blit(o, x, y, z, opt) { const a = sprite(o, opt), flip = opt && opt.flip, sx = Math.round(E.sx(x, y)) - (flip ? -15 : 15), sy = Math.round(E.sy(x, y, z || 0)), d0 = x + y + (z || 0) + 0.08, L = E.lightAt(x, y, z || 0), OUT = T.mul(0x2a2230, Math.min(1.2, (L[0] + L[1] + L[2]) / 3));
    for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) { const c = a[yy * BW + xx], px = sx + (flip ? -xx : xx), py = sy - yy, d = d0 + yy / 40;
      if (c < 0) { if (solid(a, xx - 1, yy) || solid(a, xx + 1, yy) || solid(a, xx, yy - 1) || solid(a, xx, yy + 1)) E.px(px, py, d, OUT); continue; }
      E.px(px, py, d, (Math.min(255, (c >> 16 & 255) * L[0]) << 16) | (Math.min(255, (c >> 8 & 255) * L[1]) << 8) | (Math.min(255, (c & 255) * L[2]) | 0)); } }
  // every set and every garment on one sheet (tools/life-check.js photographs it)
  function sheet() {
    let cv = document.getElementById('wsheet'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'wsheet'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99;image-rendering:pixelated'; document.body.appendChild(cv); }
    const k = 3, cw = 40 * k, chh = 62 * k, cols = 10, cells = [];
    for (const n in SETS) cells.push([n, SETS[n], {}]); for (const n in SETS) cells.push([n + ' (back)', SETS[n], { back: true }]);
    const base = { head: 'h_bare', mantle: 'm_none', body: 'b_town', legs: 'l_town', hand: 'c_none' };
    for (const id of ORDER) { const it = ITEMS[id]; if (/_none$|h_bare/.test(id)) continue; const o = Object.assign({}, base, { [it.slot]: id }); if (it.slot === 'legs') o.body = 'b_green'; cells.push([it.name, o, {}]); }
    cells.push(['On a stand', SETS['The court robes'], { stand: true }], ['Seated', SETS['Feast-day scarlet'], { sit: true }], ['Walking', SETS['Hunting greens'], { step: 1 }]);
    cv.width = cols * cw; cv.height = Math.ceil(cells.length / cols) * chh; const ctx = cv.getContext('2d'); ctx.fillStyle = '#d8c9a0'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.font = '9px monospace'; ctx.textAlign = 'center';
    cells.forEach((c, i) => { const x = (i % cols) * cw, y = ((i / cols) | 0) * chh; ctx.fillStyle = i % 2 ? '#cfbf94' : '#d8c9a0'; ctx.fillRect(x, y, cw, chh); drawOn(ctx, c[1], x + cw / 2, y + 52 * k, k, c[2]); ctx.fillStyle = '#2a1c10'; const w = c[0].replace(/^(The|A|An) /, ''); ctx.fillText(w.slice(0, 21), x + cw / 2, y + 56 * k + 4); if (w.length > 21) ctx.fillText(w.slice(21, 42), x + cw / 2, y + 59 * k + 4); });
    return { w: cv.width, h: cv.height, n: cells.length };
  }


  /* ---------------- the outfits (docs/DESIGN.md 21.6) ----------------
   * One table.  kind 'day' = everyday clothes (offered in the morning and at the wardrobe), 'battle' = what he rides and fights in
   * (offered in the armoury only).  earn says how it comes: { start } | { day } | { flag } | { arc } (a story arc finished: flag
   * arc_<id>) | { sit } (one sitting or appointment: flag st_<id>) | { mission, any } (a ride won; any = however it went) |
   * { battle, won } | { gift } (handed over by another layer with Wardrobe.give).  `by` is the day it arrives whatever happened,
   * so that nothing is out of reach.  `from` gives it and says `line` (a bubble over them if they are near, else a line on the strip);
   * `late` is said instead when it came by the calendar.  Checked on every phase change, each morning and after a debrief.
   *   Wardrobe.OUTFITS, .outfits(kind) (those he has, each with .isNew), .got(id), .give(id, quiet), .check() -> ids newly come,
   *   .puton(id), .worn() -> id | null, .arm(id?) / .disarm() / .armed(), .rideId(), .rideLook(), .rideFx(),
   *   .chooser({ kind, title, button, done(id) }), .block(host, { kind, onPick }), .chooserOpen(), .closeChooser(), .outfitSheet() */
  const L5 = (head, mantle, body, legs, hand) => ({ head, mantle, body, legs, hand: hand || 'c_none' });
  const ALYS = 'Alys Fenn', GAR = 'Hale Garrick';
  const OUTFITS = [
    { id: 'court', kind: 'day', name: 'The court robes', look: L5('h_crown', 'm_royal', 'b_court', 'l_hose'), earn: { start: 1 }, story: 'Blue for Harrowmark, red sleeves for the Host, ermine for the look of the thing.' },
    { id: 'rgrey', kind: 'day', name: 'The grey house robe', look: L5('h_circlet', 'm_none', 'b_rgrey', 'l_black'), earn: { start: 1 }, story: 'Soft grey wool for a day indoors. It has ink on one cuff and always will.' },
    { id: 'rwine', kind: 'day', name: 'The wine-red day robe', look: L5('h_crown', 'm_none', 'b_rwine', 'l_black'), earn: { start: 1 }, story: 'Wine red and a gold belt. What he wears when nobody has told him what to wear.' },
    { id: 'rgreen', kind: 'day', name: 'The forest-green robe', look: L5('h_circlet', 'm_rgreen', 'b_rgreen', 'l_hose'), earn: { start: 1 }, story: 'Green for the Harrow woods, with a leather belt a king can hang keys on.' },
    // ---- kept from the first wardrobe, now come by out of doors: a ride, a ride, and the draper's counter in Underwall ----
    { id: 'greens', kind: 'day', name: 'Hunting greens', look: L5('h_bare', 'm_hunt', 'b_hunt', 'l_boots', 'c_staff'), earn: { mission: 'orchard-boar', any: 1 }, by: 3, from: 'Dunstan Reeve', story: 'Green wool and a short cape. Alys asks only that they come back the same colour.',
      line: 'You went after a boar in a court robe, sire. I have looked out the old king\'s hunting greens. They will not show the mud, and there will be mud.', late: 'Dunstan has looked out the old king\'s hunting greens, Your Grace. He says a robe is no dress for a wood.' },
    { id: 'campaign', kind: 'day', name: 'The old campaign coat', look: L5('h_campcap', 'm_sash', 'b_campaign', 'l_boots'), earn: { mission: 'ford-toll', any: 1 }, by: 5, from: ALYS, story: 'Buff leather, mended in six countries. It still smells of horse on a wet day.',
      line: 'I have been hiding this since the fever, Your Grace. After the ford I see there is no keeping you in robes. The old coat. Do not thank me.' },
    { id: 'wool', kind: 'day', name: 'Plain brown wool', look: L5('h_bare', 'm_none', 'b_town', 'l_boots'), earn: { own: 'b_town' }, shop: 'the draper in Underwall', story: 'Off the draper\'s cheapest bolt. In it he could be anybody\'s uncle.' },
    { id: 'night', kind: 'day', name: 'The nightshirt', look: L5('h_night', 'm_none', 'b_night', 'l_slippers', 'c_lantern'), earn: { day: 2 }, from: ALYS, story: 'A fortnight he lived in it. The Queen knitted the bobble.',
      line: 'The nightshirt is washed and on its peg, Your Grace. A fortnight you lived in it. Wear it to court if you dare; I shall deny all knowledge.' },
    { id: 'scarlet', kind: 'day', name: 'Feast-day scarlet', look: L5('h_crown', 'm_none', 'b_scarlet', 'l_hose'), earn: { day: 3 }, from: ALYS, story: 'Scarlet from collar to hem. The hall cheers up at the sight of it.',
      line: 'I have had the feast-day scarlet out of the cedar chest, Your Grace. The town sups in the hall tonight, and they will want something to look at.' },
    { id: 'rcouncil', kind: 'day', name: 'The council blue', look: L5('h_circlet', 'm_blue', 'b_rcouncil', 'l_black'), earn: { day: 4 }, from: ALYS, story: 'Dark blue and silver. It makes him look as though he has read the papers.',
      line: 'The council blue is back from the fuller, Your Grace. Dark, sober, silver at the hem. Lord Finch will think you have read his papers.' },
    { id: 'rwhite', kind: 'day', name: 'The chapel white', look: L5('h_circlet', 'm_none', 'b_rwhite', 'l_hose'), earn: { day: 6 }, from: ALYS, story: 'Cream wool and a gold hem, for Sundays and for being forgiven in.',
      line: 'The chapel white, Your Grace, aired and pressed. Father Anselm likes to see it of a Sunday. Do not eat anything with sauce.' },
    { id: 'rwinter', kind: 'day', name: 'The winter robe', look: L5('h_bare', 'm_fox', 'b_rwinter', 'l_boots'), earn: { day: 9 }, from: ALYS, story: 'Brown wool lined with coney, and the fox mantle over it.',
      line: 'There was frost on the well rope this morning, Your Grace, so the winter robe is out of the press. Coney inside, fox outside. You will not feel the stairs.' },
    { id: 'rpurple', kind: 'day', name: 'The old kings\' purple', look: L5('h_crown', 'm_rpurple', 'b_rpurple', 'l_hose'), earn: { day: 13 }, from: ALYS, story: 'Aldwin\'s cut, taken in. The dye came over the sea and cost a village.',
      line: 'I have taken in King Aldwin\'s purple, Your Grace. Four inches at the waist; he was a man who finished his dinner. It is yours now.' },
    { id: 'rteal', kind: 'day', name: 'The brocade robe', look: L5('h_circlet', 'm_none', 'b_rteal', 'l_black'), earn: { day: 18 }, from: 'Queen Elinor', story: 'Teal brocade with a leaf in the weave. The Queen chose the cloth and says so.',
      line: 'I chose the cloth and Alys did the rest. Teal, with a leaf in the weave. You have looked like a campaign for a fortnight, Edric; look like a husband.', late: 'Her Grace chose the cloth, Your Grace: teal brocade, with a leaf in the weave. She said to say so.' },
    { id: 'rblack', kind: 'day', name: 'The black-and-gold robe', look: L5('h_crown', 'm_none', 'b_rblack', 'l_black'), earn: { own: 'b_rblack' }, shop: 'the draper in Underwall', story: 'Black Flanders cloth and gold thread. The draper kept the bolt back for a year, hoping.' },
    { id: 'rsaffron', kind: 'day', name: 'The saffron summer robe', look: L5('h_circlet', 'm_none', 'b_rsaffron', 'l_hose'), earn: { own: 'b_rsaffron' }, shop: 'the draper in Underwall', story: 'Light linen dyed saffron. The only cool thing in the castle in August.' },
    { id: 'wolf', kind: 'day', name: 'The wolf pelt', look: L5('h_bare', 'm_wolf', 'b_gambeson', 'l_riding'), earn: { mission: 'fold-wolves' }, by: 6, from: 'Ser Corwin Hale', story: 'The pack leader from the fold on Harrow Moor, worn over a quilted coat.',
      line: 'The big grey one from the fold, sire. I had it dressed. Wear it; the shepherds will tell it for years, and I shall correct them.', late: 'A shepherd sent this down, sire: the grey one that had his ewes. Somebody got it in the end. He thought you should have the coat of it.' },
    { id: 'hood', kind: 'day', name: 'The townsman\'s hood', look: L5('h_bare', 'm_hood', 'b_russet', 'l_boots'), earn: { sit: 'a_town1' }, by: 5, from: ALYS, story: 'Brown, patched, and nobody looks twice at the man inside it.',
      line: 'A plain hood, Your Grace, patched on purpose. In the town nobody looks twice at the man inside it. You did not have it from me.' },
    { id: 'apron', kind: 'day', name: 'Brask\'s apron', look: L5('h_cook', 'm_none', 'b_apron', 'l_boots'), earn: { sit: 'brask2' }, by: 14, from: 'Mistress Hilde Brask', story: 'Her second-best. In it nobody in the kitchen calls him Your Grace.',
      line: 'My second-best apron. If you are coming into my kitchen you will come dressed for it. Do not get it clean.', late: 'Mistress Brask sends up her second-best apron, Your Grace. She says a king who eats standing up may as well stir.' },
    { id: 'velvet', kind: 'day', name: 'The Queen\'s velvet', look: L5('h_circlet', 'm_blue', 'b_velvet', 'l_black'), earn: { sit: 'elinor3' }, by: 12, from: 'Queen Elinor', story: 'Cut in the Aurenne way and sewn in the Harrowmark way. It took her all winter.',
      line: 'I had it cut in the Aurenne way and sewn in the Harrowmark way. It took me all winter. Wear it on the days you are only mine.', late: 'I was keeping it for a better day. There may not be a better day. Wear it, Edric.' },
    { id: 'falconer', kind: 'day', name: 'The falconer\'s jerkin', look: L5('h_felt', 'm_none', 'b_jerkin', 'l_riding', 'c_falcon'), earn: { sit: 'tam3' }, by: 11, from: 'Prince Tam', story: 'His father\'s jerkin, the glove, and Mabel, who is aware of him.',
      line: 'Dunstan helped me oil the glove. The jerkin was Grandfather\'s. Mabel says you may carry her now. She did not say it, but she looked it.' },
    { id: 'sea', kind: 'day', name: 'The Saltmere sea-coat', look: L5('h_wool', 'm_none', 'b_sea', 'l_boots'), earn: { mission: 'saltmere-ford' }, by: 12, from: 'Ambrose Thistlewood', story: 'Such as the Duchess\'s captains wear. There was no letter with it.',
      line: 'From the Duchess of Saltmere, by her captain: a sea-coat such as her officers wear. There is no letter. With Saltmere, the coat is the letter.' },
    { id: 'wren', kind: 'day', name: 'Wren\'s embroidery', look: L5('h_bare', 'm_none', 'b_wren', 'l_hose', 'c_book'), earn: { sit: 'wren4' }, by: 23, from: 'Princess Wren', story: 'A border of harrows, crooked on the left where Ada pulled the thread.',
      line: 'I did the border myself. The harrow is crooked on the left because Ada pulled the thread. Otherwise it is historically accurate.' },
    { id: 'plaid', kind: 'day', name: 'The Skarn plaid', look: L5('h_bare', 'm_fox', 'b_plaid', 'l_riding'), earn: { mission: 'thanes-hunt' }, by: 17, from: 'Ambrose Thistlewood', story: 'Off the thane\'s own shoulders. He said only that it is warm.',
      line: 'The thane took the plaid off his own shoulders, and I carried it home. He said only that it is warm. From a Skarn, that is a treaty.' },
    { id: 'aurenne', kind: 'day', name: 'The Aurenne fashion', look: L5('h_chaperon', 'm_none', 'b_aurenne', 'l_parti'), earn: { sit: 'pip2' }, by: 19, from: 'Pip', story: 'The sleeves arrive in a room before he does.',
      line: 'I had it made for myself, nuncle. Then I saw it would be funnier on a king. The sleeves arrive a full minute before you do.' },
    { id: 'mourning', kind: 'day', name: 'Mourning black', look: L5('h_mourn', 'm_mourn', 'b_mourn', 'l_black'), earn: { battle: 1 }, by: 8, from: ALYS, story: 'Last worn for Aldwin. It fits better than it should.',
      line: 'I have pressed the black, Your Grace. For the men who did not come home. Nobody will ask you to say anything in it.' },
    { id: 'gold', kind: 'day', name: 'Coronation gold', look: L5('h_coron', 'm_gold', 'b_gold', 'l_hose', 'c_sceptre'), earn: { battle: 4, won: 1 }, by: 30, from: ALYS, story: 'Worn once. It took four people to get him into it and he has not forgiven them.',
      line: 'The cloth of gold, Your Grace. It took four of us to get you into it once. I have the other three waiting on the stair.' },
    // ---- battle dress: what he rides in.  fx is one plain difference on a ride (adventure.js): hp, speed, arrows (less of each arrow), knights ----
    { id: 'lion', kind: 'battle', name: 'The lion surcoat', look: L5('h_lionhelm', 'm_none', 'b_lion', 'l_boots'), earn: { gift: 1 }, by: 2, from: GAR, loud: 1, story: 'Mail, the red, and one gold lion. Garrick made it while the king lay sick.', plain: 'as he has always fought',
      line: 'Your battle dress, sire! Mail, the red, and a LION! It has hung on that stand a fortnight waiting for you to get up!' },
    { id: 'brig', kind: 'battle', name: 'The black brigandine', look: L5('h_sallet', 'm_camp', 'b_brig', 'l_riding'), earn: { mission: 'wool-cart' }, by: 9, from: GAR, loud: 1, story: 'Off a toll captain on the wool road, let out across the shoulders.', plain: 'a little faster on his feet', fx: { speed: 1.08 },
      line: 'SIRE! That black brigandine off the toll captain! I let it out across the shoulders! Light as a shirt! A shirt with four hundred rivets!' },
    { id: 'harness', kind: 'battle', name: 'The king\'s harness', look: L5('h_helm', 'm_sash', 'b_plate', 'l_greaves'), earn: { day: 7 }, from: GAR, loud: 1, story: 'Plain plate, good plate. One gilt lion, because Alys insisted.', plain: 'takes a little more punishment', fx: { hp: 1.15 },
      line: 'THE HARNESS, SIRE! Plain plate, good plate! Finished this morning! One gilt lion, because Alys stood over me! Hit me in it! NO, not really!' },
    { id: 'greywall', kind: 'battle', name: 'The Greywall coat', look: L5('h_furcap', 'm_wolf', 'b_grey', 'l_boots'), earn: { mission: 'snow-on-greywall' }, by: 23, from: GAR, loud: 1, story: 'Mail under white wool and a wolf collar, from the garrison on the hill.', plain: 'steadier against arrows', fx: { arrows: 0.6 },
      line: 'The Greywall garrison sent a winter coat, sire! Mail under white wool, thick as a door! Arrows hate it! I lost it twice in the snow in the yard!' },
    { id: 'gilt', kind: 'battle', name: 'Aldwin\'s gilt harness', look: L5('h_gilt', 'm_blue', 'b_gilt', 'l_greaves'), earn: { battle: 3 }, by: 22, from: GAR, loud: 1, story: 'King Aldwin\'s, thirty years in oil. It can be seen from the next county.', plain: 'those who ride with him fight harder', fx: { knights: 1.15 },
      line: 'KING ALDWIN\'S GILT HARNESS, SIRE! Thirty years in oil! The Host will see you from the next county! So will the enemy! WORTH IT!' },
  ];
  const OBY = {}; for (const q of OUTFITS) OBY[q.id] = q;
  const LEGACY = { 'The court robes': 'court', 'The old campaign coat': 'campaign', 'Hunting greens': 'greens', 'Feast-day scarlet': 'scarlet', 'Mourning black': 'mourning', 'The nightshirt': 'night', 'Coronation gold': 'gold', 'The townsman\'s hood': 'hood', 'The Aurenne fashion': 'aurenne', 'The armour': 'harness' };
  const USED = {}; for (const q of OUTFITS) for (const k of SLOTS) (USED[q.look[k]] = USED[q.look[k]] || []).push(q.id);
  function ost() { const o = st(); if (!o.got) { o.got = {}; for (const q of OUTFITS) if (!HAS || q.earn.start) o.got[q.id] = { day: 1, how: 'start', seen: 1 }; if (!o.cur && o.set && LEGACY[o.set] && o.got[LEGACY[o.set]]) o.cur = LEGACY[o.set]; } if (!o.news) o.news = []; return o; }
  // a garment that belongs to outfits he has not yet been given is not his to mix in either (the armour, the black, the gold...)
  function locked(id) { const u = USED[id]; if (!u || /_none$|^h_bare$/.test(id)) return false; const g = ost().got; return !u.some(k => g[k]); }
  const idOf = n => OBY[n] ? n : LEGACY[n] || (OUTFITS.find(q => q.name === n) || {}).id || null;
  const got = id => !!ost().got[idOf(id)];
  const missionWon = (s, id, any) => { const m = s.missions || {}; for (const k in m) { let pg = k; try { if (Game.missionPage) pg = Game.missionPage(k); } catch (e) { } if ((k === id || pg === id) && (any || m[k] === 'success')) return true; } return false; };
  function due(q, s) { const e = q.earn || {}, f = s.flags || {}, d = s.day || 1;
    if (e.start) return 'start'; if (e.own && st().own && st().own[e.own]) return 'shop'; if (e.day && d >= e.day) return 'day'; if (e.flag && f[e.flag]) return 'flag'; if (e.arc && f['arc_' + e.arc]) return 'arc'; if (e.sit && (f['st_' + e.sit] || (s.stories && s.stories.done && s.stories.done[e.sit]))) return 'sit';
    if (e.mission && missionWon(s, e.mission, e.any)) return 'mission'; if (e.battle && f['battle' + e.battle + (e.won ? '_won' : '')]) return 'battle'; if (q.by && d >= q.by) return 'late'; return null; }
  function check(quiet) { const o = ost(), out = []; if (!HAS) return out; const s = Game.S, first = !o.checked; o.checked = 1;
    for (const q of OUTFITS) { if (o.got[q.id]) continue; const how = due(q, s); if (!how) continue; o.got[q.id] = { day: s.day, how, seen: how === 'start' || first ? 1 : 0 }; if (how !== 'start' && !first && !quiet) o.news.push(q.id); out.push(q.id); }
    if (out.length || first) Game.save(); return out; }
  function give(id, quiet) { id = idOf(id); const o = ost(); if (!id || o.got[id]) return false; o.got[id] = { day: HAS ? Game.S.day : 1, how: 'gift', seen: 0 }; if (!quiet) o.news.push(id); if (HAS) Game.save(); return true; }
  const outfits = kind => { const o = ost(); return OUTFITS.filter(q => o.got[q.id] && (!kind || q.kind === kind)).map(q => Object.assign({}, q, { isNew: !o.got[q.id].seen, day: o.got[q.id].day, how: o.got[q.id].how })); };
  const markSeen = kind => { const o = ost(); let ch = false; for (const q of OUTFITS) if (o.got[q.id] && !o.got[q.id].seen && (!kind || q.kind === kind)) { o.got[q.id].seen = 1; ch = true; } if (ch && HAS) Game.save(); };
  const setLook = (o, q) => { for (const k of SLOTS) o[k] = q.look[k]; o.set = q.name; };
  function rideId() { const o = ost(); if (o.ride && o.got[o.ride] && OBY[o.ride].kind === 'battle') return o.ride; const b = OUTFITS.filter(q => q.kind === 'battle' && o.got[q.id]); if (!b.length) return 'lion'; return b.sort((a, c) => o.got[c.id].day - o.got[a.id].day)[0].id; }
  function arm(id) { const o = ost(); id = id && OBY[id] && OBY[id].kind === 'battle' && o.got[id] ? id : rideId(); if (!o.got[id]) give(id, true); if (!o.armed) o.plain = { head: o.head, mantle: o.mantle, body: o.body, legs: o.legs, hand: o.hand, set: o.set || null, cur: o.cur || null };
    o.armed = 1; o.ride = id; setLook(o, OBY[id]); if (HAS) Game.save(); refresh(); return id; }
  function disarm() { const o = ost(); if (!o.armed) return false; const p = o.plain; o.armed = 0; if (p && ITEMS[p.body]) { for (const k of SLOTS) o[k] = p[k]; o.set = p.set; o.cur = p.cur; } else { const q = OBY[o.cur] || OBY.court; setLook(o, q); o.cur = q.id; } delete o.plain; if (HAS) Game.save(); refresh(); return true; }
  function puton(id) { id = idOf(id); const q = OBY[id], o = ost(); if (!q || !o.got[id]) return false; if (q.kind === 'battle') { arm(id); return true; }
    if (o.armed) { o.armed = 0; delete o.plain; } setLook(o, q); o.cur = id; o.got[id].seen = 1; if (HAS) Game.save(); refresh(); return true; }
  const worn = () => { const o = ost(); if (o.armed) return o.ride; const q = OBY[o.cur]; return q && SLOTS.every(k => q.look[k] === o[k]) ? o.cur : null; };
  const rideLook = () => Object.assign({}, OBY[rideId()].look, { set: OBY[rideId()].name });
  const rideFx = () => Object.assign({}, OBY[rideId()].fx || {});

  /* ---- the chooser: the king turns to face you, the view moves in on him, every outfit is a tile, one button goes on ---- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const DOM = typeof document !== 'undefined', CAS = () => (typeof Castle !== 'undefined' && Castle.api ? Castle : null), GUI = () => (typeof GameUI !== 'undefined' ? GameUI : null);
  const elx = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  if (DOM) { const css = document.createElement('style'); css.textContent =
    '.wdr{box-sizing:border-box;width:100%;max-width:390px;margin:0 auto;pointer-events:auto;text-align:left}' +
    '.wdr-h{font:13px/1.25 Georgia,serif;color:#f4e8c8;text-shadow:0 1px 2px #000;padding:0 6px 5px;min-height:34px}.wdr-h b{display:block;font:700 16px Georgia,serif;color:#ffe9a8}.wdr-h i{font-style:italic;opacity:.92}.wdr-h u{text-decoration:none;font-style:normal;color:#bfe6a0}' +
    '.wdr-row{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;max-height:236px;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:2px 0 4px}' +
    '.wdr .wdr-t,#prep .pbot button.wdr-t,#scene button.wdr-t{position:relative;transform:none;box-sizing:border-box;width:72px;min-height:0;margin:0;padding:1px 0 3px;display:block;white-space:normal;text-align:center;font:600 10.5px/1.1 Georgia,serif;text-transform:none;letter-spacing:0;color:#2a1c10;background:#e4d5ae;border:2px solid #7a5a2c;border-radius:8px;box-shadow:0 2px 0 #5a4020;-webkit-tap-highlight-color:transparent;pointer-events:auto;max-width:none}' +
    '.wdr .wdr-t canvas{display:block;width:68px;height:97px;margin:0 auto;image-rendering:pixelated;pointer-events:none}.wdr .wdr-t span{display:block;height:22px;overflow:hidden;padding:0 2px}' +
    '.wdr .wdr-t.sel,#prep .pbot button.wdr-t.sel,#scene button.wdr-t.sel{background:#ffe9a8;border-color:#3a2810;box-shadow:0 2px 0 #3a2810,0 0 0 3px rgba(255,226,122,.6)}#prep .pbot button.wdr-t.sel::after,#prep .pbot button.wdr-k.sel::after{content:none}' +
    '.wdr .wdr-t.new::before{content:"new";position:absolute;right:-3px;top:-5px;font:700 9px Georgia,serif;color:#fff;background:#b8323a;border-radius:6px;padding:1px 4px;z-index:1}' +
    '#dress{position:fixed;left:0;right:0;bottom:0;z-index:38;display:none;padding:8px 6px calc(env(safe-area-inset-bottom,0px) + 10px);background:linear-gradient(rgba(20,14,10,0),rgba(20,14,10,.88) 26px,rgba(20,14,10,.94));text-align:center}#dress.on{display:block}' +
    '#dress .wdr-ti{font:italic 13px Georgia,serif;color:#e8dcc0;text-shadow:0 1px 2px #000;margin:14px 0 4px}' +
    '#dress .wdr-go{font:600 16px Georgia,serif;color:#2a1c10;background:#f0e2c0;border:2px solid #7a5a2c;border-radius:9px;padding:10px 26px;min-height:46px;margin:6px 4px 0;box-shadow:0 3px 0 #5a4020}#dress .wdr-go.alt{font-weight:400;font-size:13px;color:#e8dcc0;background:rgba(30,22,16,.86);border-color:#6a5a40;box-shadow:none;min-height:36px;padding:7px 14px}' +
    '#scene .wdr{margin-bottom:8px;background:rgba(20,14,10,.8);border-radius:10px;padding:7px 4px 4px}' +
    '.wbub{position:fixed;z-index:37;transform:translate(-50%,-100%);box-sizing:border-box;width:max-content;max-width:min(260px,72vw);background:#f4ecd4;color:#2a1c10;border:2px solid #3a2810;border-radius:12px;padding:7px 11px;font:14px/1.3 Georgia,serif;box-shadow:0 4px 12px rgba(0,0,0,.5);pointer-events:none}.wbub b{display:block;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#7a5a2a}.wbub.loud{font-weight:700;font-size:15px;border-width:3px}.wbub u{display:block;text-decoration:none;font:italic 11px Georgia,serif;color:#7a5a2a;margin-top:3px}';
    document.head.appendChild(css); }
  const click = () => { try { if (window.Snd) Snd.sfx('click'); } catch (e) { } };
  let MYLOOK = null, CH = null;
  function faceKing(w) { const C = CAS(); if (!C) return; const K = C.api.K(); if (!K) return; K.path = null; K.hold = null; K.p.fx = 0.7071; K.p.fy = 0.7071; K.p.moving = false; if (K.p.sit) return;
    MYLOOK = { x: K.x, y: K.y, z: K.z + 0.75, w: w || 150, oy: -Math.round(innerHeight * 0.2) }; C.look = MYLOOK; }
  function unlook() { const C = CAS(); if (C && MYLOOK && C.look === MYLOOK) C.look = null; MYLOOK = null; }
  /* the tiles, into any element.  opt: { kind: 'day' | 'battle', onPick(id), note }.  Returns { el, cur() }. */
  function block(host, opt) { opt = opt || {}; const kind = opt.kind || 'day', wrap = elx('div', 'wdr'), head = elx('div', 'wdr-h'), row = elx('div', 'wdr-row'), list = outfits(kind); let cur = kind === 'battle' ? rideId() : worn();
    if (kind === 'day' && ost().armed) cur = (ost().plain || {}).cur || null;
    const say = () => { const q = OBY[cur]; head.innerHTML = q ? '<b>' + esc(q.name) + '</b><i>' + esc(q.story || '') + '</i>' + (q.plain ? ' <u>' + esc(q.plain.charAt(0).toUpperCase() + q.plain.slice(1)) + '.</u>' : '') : '<b>' + esc(describe()) + '</b><i>Pieces of his own choosing.</i>'; };
    for (const q of list) { const b = elx('button', 'wdr-t' + (q.id === cur ? ' sel' : '') + (q.isNew ? ' new' : '')); b.type = 'button'; b.dataset.id = q.id; const cv = document.createElement('canvas'); canvas(cv, q.look, 2, { bg: 'rgba(0,0,0,0)' }); b.appendChild(cv); b.appendChild(elx('span', '', esc(q.name.replace(/^The (.)/, (m, c) => c.toUpperCase()))));
      b.onclick = e => { e.stopPropagation(); cur = q.id; puton(q.id); b.classList.remove('new'); for (const t of row.children) t.classList.toggle('sel', t === b); say(); click(); if (opt.onPick) try { opt.onPick(q.id); } catch (er) { console.error(er); } }; row.appendChild(b); }
    say(); wrap.appendChild(head); wrap.appendChild(row); if (opt.first && host.firstChild) host.insertBefore(wrap, host.firstChild); else host.appendChild(wrap); setTimeout(() => { const s = row.querySelector('.sel'); if (s && s.scrollIntoView && row.scrollHeight > row.clientHeight) row.scrollTop = Math.max(0, s.offsetTop - row.offsetTop - 20); }, 0);
    return { el: wrap, cur: () => cur, n: list.length }; }
  function closeChooser(silent) { if (!CH) return false; const c = CH; CH = null; const h = document.getElementById('dress'); if (h) { h.className = ''; h.innerHTML = ''; } unlook(); markSeen(c.kind); const C = CAS(), U = GUI(); if (c.inscene) document.body.classList.remove('inscene'); if (C) C.paused = U ? U.isOpen() : false; if (!silent && c.done) try { c.done(c.b.cur()); } catch (e) { console.error(e); } return true; }
  function chooser(opt) { if (!DOM) return false; opt = opt || {}; closeChooser(true); const U = GUI(), C = CAS(); try { if (U && U.closePrompt) U.closePrompt(); } catch (e) { }
    let h = document.getElementById('dress'); if (!h) { h = elx('div'); h.id = 'dress'; document.body.appendChild(h); h.addEventListener('pointerdown', e => e.stopPropagation()); }
    h.innerHTML = ''; h.className = 'on'; const kind = opt.kind || (ost().armed ? 'battle' : 'day'); if (kind === 'day' && ost().armed) disarm(); if (kind === 'battle') arm();
    if (opt.title) h.appendChild(elx('div', 'wdr-ti', esc(opt.title))); else h.appendChild(elx('div', 'wdr-ti', ''));
    const b = block(h, { kind, onPick: opt.onPick }), go = elx('button', 'wdr-go', esc(opt.button || 'That one')); go.type = 'button'; go.dataset.id = 'ok'; go.onclick = e => { e.stopPropagation(); click(); closeChooser(); }; h.appendChild(go);
    if (opt.mix) { const m = elx('button', 'wdr-go alt', 'Mix the pieces'); m.type = 'button'; m.dataset.id = 'mix'; m.onclick = e => { e.stopPropagation(); click(); closeChooser(true); opt.mix(); }; h.appendChild(m); }
    CH = { kind, done: opt.done || null, b, inscene: !document.body.classList.contains('inscene') }; if (CH.inscene) document.body.classList.add('inscene'); if (C) { C.paused = true; faceKing(); } return true; }

  /* ---- what has come: said by whoever gives it (a bubble over them when they are by; otherwise on the strip), one at a time ---- */
  let bub = null, gap = 3, hooked = false;
  const figOf = name => { try { if (typeof GameStaff === 'undefined' || !GameStaff.sprite) return null; const m = GameStaff.sprite(name), K = CAS().api.K(); return m && !m.off && m.x !== undefined && Math.abs((m.z || 0) - K.z) < 1.5 && Math.hypot(m.x - K.x, m.y - K.y) < 8 ? m : null; } catch (e) { return null; } };
  function announce(id) { const q = OBY[id], o = ost(); if (!q) return; const late = o.got[id] && o.got[id].how === 'late' && q.late, who = late && !/^(Queen|Prince|Princess)/.test(q.from || '') ? (q.from === 'Ser Corwin Hale' || q.from === 'Mistress Hilde Brask' ? ALYS : q.from) : q.from || ALYS, text = late ? q.late : q.line || (q.name + '. I have found it a peg, Your Grace.'), m = figOf(who), tag = (q.kind === 'battle' ? 'In the armoury: ' : 'In the wardrobe: ') + q.name;
    if (bub) { bub.el.remove(); bub = null; }
    if (m) { const el = elx('div', 'wbub' + (q.loud ? ' loud' : ''), '<b>' + esc(who) + '</b>' + esc(text) + '<u>' + esc(tag) + '</u>'); document.body.appendChild(el); bub = { el, m, t: 5 + text.length * 0.04 }; placeBub(); click(); }
    else { const U = GUI(); if (U && U.toast) U.toast(who, tag, text); } }
  function placeBub() { if (!bub) return; const C = CAS(); if (!C) return; const p = C.api.toScreen(bub.m.x, bub.m.y, (bub.m.z || 0) + 1.3), hw = (bub.el.offsetWidth || 220) / 2 + 6; bub.el.style.left = Math.max(hw, Math.min(innerWidth - hw, p[0])) + 'px'; bub.el.style.top = Math.max(150, Math.min(innerHeight * 0.6, p[1])) + 'px'; }
  const quietNow = () => { const C = CAS(), U = GUI(); if (!C || C.paused || CH) return false; if (U && U.isOpen && U.isOpen()) return false; if (document.body.classList.contains('inscene')) return false; try { if (typeof Prep !== 'undefined' && Prep.active() && /weapons|squad|gear|horses|leave/.test(Prep.state().step || '')) return false; } catch (e) { } try { if (C.api.busy && C.api.busy()) return false; } catch (e) { } return true; };
  function hook() { if (hooked) return; hooked = true;
    try { if (typeof Phase !== 'undefined' && Phase.on) Phase.on(id => { if (id !== 'prepare' && id !== 'ride' && id !== 'debrief') disarm(); check(); }); } catch (e) { console.error(e); }
    try { if (HAS && Game.on) Game.on('day', () => { disarm(); check(); }); } catch (e) { console.error(e); } }
  if (DOM && typeof Castle !== 'undefined' && Castle.on) {
    let tk = 1.5;
    Castle.on('update', dt => { if (!HAS) return; hook(); tk -= dt; gap -= dt; if (tk > 0) return; tk = 1.2; check(); const o = ost(); if (o.news.length && gap <= 0 && !bub && quietNow()) { const id = o.news.shift(); Game.save(); gap = 9; announce(id); } });
    Castle.on('draw', () => { if (!bub) return; bub.t -= 1 / 60; if (bub.t <= 0 || bub.m.off) { bub.el.remove(); bub = null; } else placeBub(); });
    Castle.on('enter', () => { if (bub) { bub.el.remove(); bub = null; } if (CH) closeChooser(true); });
    // the tall wardrobe in the king's own bedchamber (rooms.js N2): a place to change at any hour
    const SPOT = { area: 'N2', x: 24.2, y: 5.7, z: 6.4 };
    setTimeout(() => { try { const U = GUI(); if (U && U.addSpot && !U.SPOTS.some(q => q.id === 'wardrobe')) U.addSpot({ id: 'wardrobe', name: 'The wardrobe', where: 'the king\'s bedchamber, royal apartments', why: 'Everything Alys has hung up for you. Tap an outfit to see it on; change as often as you like.', a: SPOT.area, x: SPOT.x, y: SPOT.y, z: SPOT.z, r: 1.3, label: () => 'Wardrobe',
      go: () => chooser({ kind: 'day', title: 'The wardrobe · ' + outfits('day').length + ' of ' + OUTFITS.filter(q => q.kind === 'day').length + ' outfits', button: 'That one', mix: typeof Life !== 'undefined' && Life.wardrobe ? () => Life.wardrobe('body') : null }) }); } catch (e) { console.error(e); } }, 0);
  }
  if (HAS) try { check(); } catch (e) { console.error(e); }
  // every outfit on one sheet, with how it comes (tools/wardrobe-check.js photographs it)
  function outfitSheet() {
    let cv = document.getElementById('osheet'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'osheet'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99;image-rendering:pixelated'; document.body.appendChild(cv); }
    const k = 4, cw = 46 * k, chh = 70 * k, cols = 6; cv.width = cols * cw; cv.height = Math.ceil(OUTFITS.length / cols) * chh; const ctx = cv.getContext('2d'); ctx.fillStyle = '#d8c9a0'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.textAlign = 'center';
    const how = q => { const e = q.earn; return e.start ? 'from the start' : e.own ? 'bought: ' + (q.shop || 'in the town') : e.day ? 'day ' + e.day : e.gift ? 'day 1, from Garrick' : (e.arc ? 'arc: ' + e.arc : e.sit ? 'sitting: ' + e.sit : e.mission ? 'ride: ' + e.mission : 'battle ' + e.battle + (e.won ? ' won' : '')) + (q.by ? ' (by day ' + q.by + ')' : ''); };
    OUTFITS.forEach((q, i) => { const x = (i % cols) * cw, y = ((i / cols) | 0) * chh; ctx.fillStyle = q.kind === 'battle' ? (i % 2 ? '#b9b4a8' : '#c4bfb2') : (i % 2 ? '#cfbf94' : '#d8c9a0'); ctx.fillRect(x, y, cw, chh); drawOn(ctx, q.look, x + cw / 2, y + 54 * k, k, {}); ctx.fillStyle = '#2a1c10'; ctx.font = 'bold 13px Georgia'; ctx.fillText(q.name, x + cw / 2, y + 58 * k + 6); ctx.font = '11px Georgia'; ctx.fillText(how(q), x + cw / 2, y + 62 * k + 6); ctx.fillText(q.from ? 'from ' + q.from : '', x + cw / 2, y + 66 * k + 4); });
    return { w: cv.width, h: cv.height, n: OUTFITS.length }; }

  if (HAS && Game.on) Game.on('change', () => { /* flags may have brought a gift */ });
  return { ITEMS, ORDER, SLOTS, SLOTNAME, SETS, SHOP, look, wear, wearSet, tags, has, describe, owns, has_: owns, grant, owned, dress, refresh, noticed, NOTICE, paint, sprite, canvas, blit, sheet, setOf,
    OUTFITS, outfits, got, give, check, due, puton, worn, idOf, arm, disarm, armed: () => !!ost().armed, rideId, rideLook, rideFx, chooser, block, closeChooser, chooserOpen: () => !!CH, faceKing, unlook, markSeen, announce, outfitSheet, kit, drawOn,
    fresh: kind => outfits(kind).filter(q => q.isNew).map(q => q.id), outfit: id => OBY[idOf(id)] || null };
})();
