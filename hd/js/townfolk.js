'use strict';
/*
 * The people of Underwall: about 200 named citizens with a home, a trade and a daily routine, and what
 * they say to the king.  Needs village.js (the plan of the town) and the Castle runtime.
 *
 * The population is generated once, from a fixed seed, so it is the same on every load.
 *   Townfolk.list            every citizen: { id, idx, name, first, last, fem, age, job, title, home, bias, ... }
 *   Townfolk.where(c)        { area, in (indoors / out of sight), place, act } right now
 *   Townfolk.census(h, day)  where everybody is supposed to be at that hour: { <one count per town area>, indoors, away }
 *   Townfolk.tier(c)         0 hostile .. 4 adoring, from the kingdom's approval and the citizen's own leaning
 *   Townfolk.line(c)         the next thing this citizen says to the king
 *   Townfolk.on('talk', fn)  fn(citizen, text) whenever the king speaks to someone
 *   Townfolk.on('line', fn)  fn(citizen) -> a string to say instead of the stock lines, or nothing
 *
 * Game state comes from window.Game when the game layer is loaded (Game.hour(), Game.day, Game.approval,
 * Game.escort).  Without it Townfolk keeps its own clock (06:00-22:00 lasts 30 minutes) and its own
 * approval / escort values, which hd/village.html drives from its debug controls:
 *   Townfolk.setHour(h), Townfolk.setApproval(n), Townfolk.setEscort(n), Townfolk.setDay(n)
 *
 * Only people who are out of doors in the area on screen exist as sprites.  Everyone else is tracked
 * as data and walks abstractly, so a citizen who is "at the market" really is in the market area.
 */
const Townfolk = { list: [], byId: {}, own: { hour: 9, day: 1, approval: 60, escort: 0 }, listeners: { talk: [] }, autoTod: null, drawEscort: null };
(function () {
  const VB = Village.B, SP = Village.SPOTS, TF = Townfolk;
  const G = () => (typeof window !== 'undefined' && window.Game) || null;
  const num = (v, d) => (typeof v === 'number' && v === v ? v : d);
  TF.hour = () => { const g = G(); return g && typeof g.hour === 'function' ? num(g.hour(), TF.own.hour) : g && typeof g.hour === 'number' ? g.hour : TF.own.hour; };
  TF.day = () => { const g = G(); return g ? num(g.day, TF.own.day) : TF.own.day; };
  TF.approval = () => { const g = G(); return g ? num(g.approval, TF.own.approval) : TF.own.approval; };
  TF.escort = () => { const g = G(); return g ? num(g.escort, TF.own.escort) : TF.own.escort; };
  TF.on = (k, fn) => { (TF.listeners[k] = TF.listeners[k] || []).push(fn); };
  const hash = (a, b) => E.h2((a * 131 + 7) | 0, (b * 71 + 13) | 0);
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* =====================================================================================
   * Who lives here
   * ===================================================================================== */
  const MALE = 'Aldric Alwin Bartram Bertold Cedd Colm Cuthbert Dunstan Edmund Elric Emeric Fulk Garrick Geoffrey Gilbert Godwin Hamo Harold Hugh Ivo Jankin Jocelyn Kenric Lambert Leofric Martin Miles Ned Nicholas Odo Oswin Perkin Piers Ralf Randal Reynold Robin Roger Simon Stephen Thurstan Tobias Ulric Walter Wilkin Will Wymond Hodge Gervase Adam Bran Alfred Barnaby Clement Denys Giles Humphrey Jack Luke Mark Noll Peter Rolf Sewal Thomas'.split(' ');
  const FEMALE = 'Ada Alditha Alice Amice Annora Avice Beatrice Bess Bridget Cecily Clemence Constance Denise Edith Ela Emma Ethel Felice Gillian Godiva Gunnora Hawise Helewise Hilda Ida Joan Juliana Kat Lettice Lucy Mabel Margery Marion Matilda Maud Meg Mildred Millicent Nell Odelia Petronilla Rohese Rosamund Sabina Sarah Sibyl Susanna Tibby Tilda Ursula Wilmot Ysolt Winifred Anne Barbara Christina Dorothy Eve Frideswide Grace Hester Jennet Kateryn Linnet Magge Nan Parnell'.split(' ');
  const SURN = 'Ashdown Attwell Barrow Blackwood Bracken Brook Bywater Crabtree Dale Dunmow Fenn Fairweather Garth Goodbody Greenleaf Hallow Harper Hawthorn Heath Holt Kettle Langley Longshanks Marsh Mossop Netherby Pennyfather Quick Rede Rook Sallow Stubbs Tuppence Underhill Whitlock Wolds Yarrow Younghusband Lightfoot Merriweather Oldcastle Peascod Gathercole'.split(' ');

  // job: [title, routine, argument, looks { fem, apron, hat, top, role }, kind of wares]
  const JOB = {
    baker: ['Baker', 'inshop', ['bakery', 'bakery_front'], { fem: false, apron: true, hat: 0, top: 0xe8e0cc }, 'bread'],
    breadseller: ["Baker's wife", 'stall', 'bread', { fem: true, apron: true }, 'bread'],
    bakerboy: ["Baker's apprentice", 'inshop', ['bakery', 'bakery_front'], { fem: false, apron: true, hat: 0 }, 'bread'],
    butcher: ['Butcher', 'stall', 'meat', { fem: false, apron: true, top: 0x8a3a34 }, 'meat'],
    butcherboy: ["Butcher's boy", 'porter', ['m_cart', 'm_browse'], { fem: false, apron: true }],
    fishmonger: ['Fishmonger', 'stall', 'fish', { apron: true, top: 0x3f5f8a }, 'fish'],
    greengrocer: ['Greengrocer', 'stall', 'greens', { fem: true, apron: true, top: 0x4f7a48 }, 'greens'],
    cheesemonger: ['Cheesemonger', 'stall', 'cheese', { fem: true, apron: true, top: 0xb8863a }, 'cheese'],
    pieman: ['Pie-seller', 'stall', 'pies', { fem: false, apron: true, hat: 2 }, 'pies'],
    poulterer: ['Poulterer', 'stall', 'eggs', { apron: true, hat: 1 }, 'eggs'],
    chandler: ['Chandler', 'stall', 'wares', { top: 0x6a4a7a }, 'wares'],
    innkeeper: ["Innkeeper of the Boar's Regret", 'inshop', ['tavern', 'tavern_serve'], { fem: false, apron: true, hat: 0 }, 'tavern'],
    alewife: ['Alewife', 'inshop', ['tavern', 'tavern_serve'], { fem: true, apron: true }, 'tavern'],
    potboy: ['Potboy at the Regret', 'serve', null, { fem: false, apron: true, hat: 0 }, 'tavern'],
    barmaid: ['Barmaid at the Regret', 'serve', null, { fem: true, apron: true, hat: 0 }, 'tavern'],
    minstrel: ['Minstrel', 'minstrel', null, { fem: false, hat: 3, top: 0xa85a3a }],
    priest: ["Priest of St Osric's", 'priest', null, { fem: false, role: 'monk' }],
    sexton: ['Sexton', 'sexton', null, { fem: false, hat: 1, top: 0x7a7a6a }],
    barber: ['Barber-surgeon', 'craft', 'barber', { fem: false, apron: true, hat: 0 }, 'barber'],
    watch: ['Serjeant of the watch', 'watch', 0, { fem: false, role: 'guard' }],
    watch2: ['Watchman', 'watch', 1, { fem: false, role: 'guard' }],
    nightwatch: ['Night watchman', 'nightwatch', null, { fem: false, role: 'guard' }],
    scribe: ['Letter-writer', 'inshop', ['tavern', 'm_cross'], { fem: false, hat: 0, top: 0x3a3a4a }],
    herbalist: ['Herb-wife and midwife', 'herbalist', null, { fem: true, hat: 1, top: 0x4a7a7a }],
    weaver: ['Weaver', 'craft', 'weave', { hat: 0 }, 'cloth'], tailor: ['Tailor', 'inshop', ['tailor', 'weave'], { fem: false, hat: 0, top: 0x6a4a7a }, 'cloth'],
    seamstress: ['Seamstress', 'inshop', ['tailor', 'weave'], { fem: true }, 'cloth'], dyer: ['Dyer', 'craft', 'dye', { apron: true, top: 0x3f5f8a }, 'cloth'],
    cobbler: ['Cobbler', 'craft', 'cobbler', { fem: false, apron: true }, 'shoes'],
    carter: ['Carter', 'carter', null, { fem: false, hat: 2 }], watercarrier: ['Water-carrier', 'water', null, { hat: 1 }],
    labourer: ['Labourer', 'porter', ['woodyard', 'barn'], { fem: false }], ratcatcher: ['Rat-catcher', 'rat', null, { fem: false, hat: 3, top: 0x4a3a2e }],
    blacksmith: ['Blacksmith', 'craft', 'forge', { fem: false, apron: true, hat: 0, top: 0x4a4648 }, 'smith'], armourer: ['Armourer', 'craft', 'forge', { fem: false, apron: true, hat: 0 }, 'smith'],
    striker: ["Smith's striker", 'craft', 'forge', { fem: false, apron: true, hat: 0 }, 'smith'],
    carpenter: ['Carpenter', 'craft', 'woodyard', { fem: false, apron: true }, 'wood'], cooper: ['Cooper', 'craft', 'cooper', { fem: false, apron: true }, 'wood'], joiner: ["Carpenter's apprentice", 'craft', 'woodyard', { fem: false }, 'wood'],
    crier: ['Town crier', 'crier', null, { fem: false, hat: 3, top: 0x9a3a34 }], potter: ['Potter', 'craft', 'potter', { apron: true }, 'pots'],
    mason: ['Mason at the Keep', 'away', 'out_keep', { fem: false, hat: 0 }], thatcher: ['Thatcher', 'away', 'out_east', { fem: false, hat: 2 }], woodcutter: ['Woodcutter', 'away', 'out_east', { fem: false, hat: 0 }],
    shepherd: ['Shepherd', 'away', 'out_south', { fem: false, hat: 2 }], beekeeper: ['Beekeeper', 'bee', null, { hat: 2 }], tollkeeper: ['Toll-keeper', 'toll', null, { fem: false, hat: 3 }],
    reeve: ['Reeve of Underwall', 'reeve', null, { fem: false, hat: 3, top: 0x2a4a7a }], clerk: ["Reeve's clerk", 'craft', 'barn', { fem: false, hat: 0, top: 0x3a3a4a }],
    miller: ['Miller', 'inshop', ['millhouse', 'millyard'], { fem: false, apron: true, hat: 0, top: 0xe8e0cc }, 'mill'], millhand: ["Miller's man", 'craft', 'millyard', { fem: false, apron: true }, 'mill'],
    farmhand: ['Farmhand', 'field', null, { hat: 2 }], washer: ['Washerwoman', 'wash', null, { fem: true, apron: true, hat: 0 }], fisher: ['Fisherman', 'fisher', null, { fem: false, hat: 2 }],
    goodwife: ['Goodwife', 'home', null, { fem: true }], widow: ['Widow', 'home', null, { fem: true, top: 0x3a3a4a, hat: 0 }], henwife: ['Hen-wife', 'home', null, { fem: true, apron: true }],
    beggar: ['Beggar', 'beggar', null, { fem: false, hat: 0, top: 0x5a4a36 }],
    k: ['Child', 'child', null, {}], e: ['Elder', 'elder', null, { hat: 0 }],
  };
  // household by house: k = child, e = elder
  const HOUSES = {
    u1: 'barber goodwife k e', u2: 'fishmonger goodwife k k', u3: 'watch goodwife watch2 k', shrine: 'priest sexton', tavern: 'innkeeper alewife potboy barmaid minstrel k',
    bakery: 'baker breadseller bakerboy k k', n3: 'butcher goodwife butcherboy scribe k e', n4: 'chandler goodwife k', c1: 'greengrocer farmhand k e', c2: 'cheesemonger shepherd k',
    c3: 'poulterer goodwife k k', e1: 'pieman goodwife k', e2: 'herbalist labourer k e',
    tailor: 'weaver weaver tailor seamstress dyer', w2: 'cobbler goodwife k k', w3: 'carter goodwife watercarrier k', s1: 'labourer washer k', s2: 'widow e',
    smithy: 'blacksmith goodwife armourer striker k', carpenter: 'carpenter goodwife cooper joiner k', r3: 'crier goodwife nightwatch nightwatch k e', r4: 'potter goodwife k k',
    r5: 'mason goodwife ratcatcher k', k1: 'thatcher goodwife k', k2: 'beekeeper labourer e', k3: 'woodcutter henwife k k', k4: 'tollkeeper goodwife k', k5: 'carter washer k',
    granary: 'beggar', reeve: 'reeve goodwife clerk k', l1: 'farmhand goodwife farmhand k', l2: 'farmhand washer farmhand goodwife k e', l3: 'millhand goodwife k e',
    millhouse: 'miller goodwife millhand k k', f1: 'farmhand goodwife k', f2: 'farmhand goodwife k k', f3: 'farmhand farmhand k e', f4: 'fisher goodwife k k',
  };
  // people the court storylines know by name (docs/DESIGN.md): same person, same house
  const CANON = { 'millhouse/miller': ['Hob', 'Tanner'], 's2/widow': ['Agnes', 'Thorne'] };
  /* ---- the newer districts (High Street, the quay, All Hallows, the Fair Green).  These households are
   * generated after the first ones, from their own name lists and their own seed, so nobody who was
   * already living in Underwall changes name. ---- */
  const MALE2 = 'Adam Alan Ambrose Baldwin Benet Clement Daw Drogo Eustace Gervase Giles Hamon Henry Jordan Laurence Luke Mark Matthew Noll Osmund Pagan Peter Rafe Rolf Sampson Saer Silas Thomas Turstin Warin Wymark Zachary Diccon Gib Fabian Humphrey'.split(' ');
  const FEMALE2 = 'Agatha Albreda Amabel Basilia Christina Dionisia Emeline Eve Goda Isabel Joyce Linota Magota Muriel Orabel Parnell Philippa Sanchia Tiffany Wilmot Scholastica Rose Joyeuse Idonea'.split(' ');
  const SURN2 = 'Alder Bellwether Cobb Costard Drake Earnshaw Flood Gosling Hackett Inkpen Jolliffe Kemp Lovelock Mudd Nettle Oldcastle Pickles Quarrel Rushby Sparrow Tallow Upjohn Vane Wagstaff Yeo Bickerstaff Clutterbuck Drinkwater Fishlock Gotobed Peascod Shakeshaft Catchpole Dabchick'.split(' ');
  // routine 'sched': { am, mid, pm, late } are [spot group | '@building', what they are doing, wander seconds, spot index];
  // or { list: [[hour, ...the same]] }.  always: works on the rest day too.  bed: hour to go home (0 = the list says).
  Object.assign(JOB, {
    guildmaster: ["Master of the Merchants' Guild", 'sched', { am: ['@guildhall', 'At the guild accounts'], mid: ['hall_front', 'Receiving petitioners at the Guildhall door'], pm: ['h_patrol', 'Inspecting weights and measures', 60], late: ['@guildhall', 'At the guild accounts'] }, { fem: false, hat: 3, top: 0x6a2a3a }],
    apothecary: ['Apothecary', 'sched', { am: ['@apoth', 'Grinding simples'], mid: ['apoth_front', 'Minding the shop front'], pm: ['apoth_front', 'Minding the shop front'] }, { hat: 0, top: 0x3a5a4a }, 'apoth'],
    draper: ['Draper', 'sched', { am: ['draper_front', 'Showing cloth at the door'] }, { fem: false, hat: 3, top: 0x2a4a7a }, 'draper'],
    landlord: ['Landlord of the Packhorse', 'sched', { always: true, bed: 22.6, list: [[6.4, '@packhorse', 'Counting the takings'], [8.5, 'pack_serve', 'Seeing to the travellers', 25], [10, '@packhorse', 'In the cellar'], [11.5, 'pack_serve', 'Seeing to the dinner trade', 25], [14, '@packhorse', 'Behind the bar'], [17.6, 'pack_serve', 'Seeing to the evening trade', 25], [19.6, '@packhorse', 'Behind the bar']] }, { fem: false, apron: true, hat: 0 }, 'packhorse'],
    cook: ['Cook at the Packhorse', 'sched', { am: ['@packhorse', 'In the kitchen of the Packhorse'], mid: ['pack_serve', 'Serving at the Packhorse', 22], pm: ['@packhorse', 'In the kitchen of the Packhorse'], late: ['pack_serve', 'Serving at the Packhorse', 22], end: 19.4, sober: true }, { fem: true, apron: true, hat: 0 }, 'packhorse'],
    ostler: ['Ostler at the Packhorse', 'sched', { am: ['ostler', 'Seeing to the horses'] }, { fem: false, apron: true, hat: 2 }],
    saddler: ['Saddler', 'sched', { am: ['saddle', 'At work on a saddle'] }, { fem: false, apron: true }, 'saddle'],
    goldsmith: ['Goldsmith', 'sched', { am: ['@goldsmith', 'At the bench'], mid: ['gold_front', 'Minding the counter'], pm: ['gold_front', 'Minding the counter'] }, { fem: false, apron: true, hat: 0, top: 0x3a3a4a }, 'gold'],
    slaughterman: ['Butcher of the shambles', 'sched', { am: ['shambles_front', 'At the block'] }, { fem: false, apron: true, top: 0x8a3a34 }, 'meat'],
    pedlar: ['Pedlar', 'sched', { always: true, am: ['booth_keep', 'Minding his booth on the green', 0, 1], mid: ['h_browse', 'Hawking ribbons on the High Street', 60], pm: ['booth_keep', 'Minding his booth on the green', 0, 1] }, { fem: false, hat: 3, top: 0xa85a3a }, 'cheap'],
    cheapjack: ['Cheapjack', 'sched', { always: true, am: ['booth_keep', 'Selling things that fell off a cart', 0, 3] }, { fem: false, hat: 2, top: 0x4f7a48 }, 'cheap'],
    candlemaker: ['Candle-maker', 'sched', { am: ['candle', 'Dipping candles'] }, { apron: true, hat: 0 }, 'candle'],
    gatekeeper: ['Keeper of the East Gate', 'sched', { always: true, list: [[5.8, 'eastgate', 'Keeping the East Gate'], [12, '@home', 'At dinner'], [12.8, 'eastgate', 'Keeping the East Gate']], end: 19, sober: true }, { fem: false, role: 'guard' }],
    tanner: ['Tanner', 'sched', { am: ['tanpits', 'Working the tan pits'] }, { fem: false, apron: true, top: 0x5a4a36 }, 'leather'],
    tanhand: ["Tanner's man", 'sched', { am: ['tanpits', 'Stirring the pits'], pm: ['hides', 'Scraping hides'] }, { fem: false, apron: true }, 'leather'],
    currier: ['Currier', 'sched', { am: ['hides', 'Currying leather'] }, { fem: false, apron: true, hat: 0 }, 'leather'],
    wharfinger: ['Wharfinger', 'sched', { am: ['crane', 'Tallying cargo on the quay'], mid: ['ware_front', 'Counting woolsacks'], pm: ['@warehouse', 'At the warehouse books'], late: ['q_patrol', 'Walking the quay', 40] }, { fem: false, hat: 3, top: 0x3a3a4a }],
    ropemaker: ['Ropemaker', 'sched', { am: ['ropewalk', 'Walking the rope', 40] }, { fem: false, apron: true }, 'rope'],
    netmaker: ['Net-maker', 'sched', { am: ['nets', 'Mending nets'] }, { fem: true, apron: true, hat: 0 }],
    eelwife: ['Alewife of the Eel Pot', 'sched', { always: true, bed: 22.4, list: [[6.6, '@eelpot', 'Skinning eels'], [9, 'eel_serve', 'Serving at the Eel Pot'], [11, '@eelpot', 'Skinning more eels'], [12, 'eel_serve', 'Serving at the Eel Pot'], [15, '@eelpot', 'Watering the ale'], [17.4, 'eel_serve', 'Serving at the Eel Pot'], [20.4, '@eelpot', 'Behind the bar']] }, { fem: true, apron: true, hat: 0 }, 'eelpot'],
    fisher2: ['Fisherman', 'sched', { start: 5.4, am: ['jetty', 'Fishing off the jetty'], mid: ['q_green', 'Selling the catch on the quay', 0, 4], pm: ['jetty', 'Fishing off the jetty'], late: ['nets', 'Mending nets', 0, 2], end: 17.6 }, { fem: false, hat: 2 }, 'fish'],
    boatman: ['Bargeman', 'sched', { am: ['jetty', 'Loading the barge'], mid: ['crane', 'Working the crane', 0, 1], pm: ['jetty', 'Loading the barge'] }, { fem: false, hat: 0 }],
    smoker: ['Fish-smoker', 'sched', { am: ['smoke', 'Tending the smokehouse'], mid: ['q_wash', 'Gutting fish at the water', 0, 1], pm: ['smoke', 'Tending the smokehouse'] }, { apron: true, hat: 1 }, 'smoke'],
    rector: ["Rector of All Hallows'", 'sched', { always: true, bed: 20.2, list: [[5.8, '@church', 'Saying matins'], [8.1, 'church_step', 'Teaching the children their letters'], [10.4, 'c_green', 'Walking the churchyard', 70], [11.6, 'vic_front', 'Reading his office at the rectory door'], [12.4, '@home', 'At dinner'], [14.4, 'backlane', 'Visiting the poor', 90], [17.2, '@church', 'Saying vespers'], [18.7, 'church_out', 'Talking after vespers', 0, 0]] }, { fem: false, role: 'monk' }],
    warden: ['Warden of the almshouse', 'sched', { am: ['alms_front', 'Seeing to the bedesmen', 0, 4], mid: ['@almshouse', 'At the almshouse accounts'], pm: ['alms_front', 'Seeing to the bedesmen', 0, 4], sober: true }, { hat: 0, top: 0x3a3a4a }],
    bedesman: ['Bedesman', 'sched', { always: true, bed: 19, list: [[7, '@church', "Praying for the founder's soul"], [9.2, 'alms_front', 'Sitting on the almshouse bench'], [12, '@home', 'At dinner'], [14, 'alms_front', 'Sitting on the almshouse bench'], [17.2, '@church', 'At vespers']] }, { hat: 0, top: 0x3a3a4a }],
    gravedigger: ['Gravedigger', 'sched', { am: ['graves', 'Digging', 50], pm: ['graves', 'Tidying the graves', 50] }, { fem: false, hat: 1, top: 0x7a7a6a }],
    ragpicker: ['Rag-picker', 'sched', { am: ['midden', 'Picking over the midden'], mid: ['h_browse', 'Selling rags on the High Street', 60], pm: ['backlane', 'Sorting rags', 0, 3] }, { hat: 1, top: 0x5a4a36 }],
    daylabourer: ['Day-labourer', 'sched', { start: 6.2, am: ['g_fields', 'Hired by the day at Longacre', 110], lunch: ['g_bench', 'Eating under a hedge'], pm: ['g_fields', 'Hired by the day at Longacre', 110], end: 17.6 }, { fem: false, hat: 2 }],
    washer2: ['Washerwoman', 'sched', { am: ['c_well', 'Washing at the well', 0, 0], pm: ['backlane', 'Hanging out the washing', 0, 0], sober: true }, { fem: true, apron: true, hat: 0 }],
    gongfarmer: ['Gong-farmer', 'sched', { always: true, night: true, bed: 0, list: [[0, 'midden', 'Emptying the cesspits by night'], [2.5, 'backlane', 'Emptying the cesspits by night', 40], [5.4, '@home', 'Asleep, to general relief'], [14.5, 'pack_out', 'Breakfast, at a table to himself', 0, 5], [16.5, '@home', 'At home'], [21.5, 'backlane', 'Emptying the cesspits by night', 40]] }, { fem: false, hat: 0, top: 0x4a3a2e }],
    charcoal: ['Charcoal-burner', 'away', 'out_east', { fem: false, hat: 0, top: 0x3a3a3a }],
    beggar2: ['Beggar', 'sched', { always: true, bed: 21.2, list: [[6.8, 'c_gate', 'Begging at the churchyard gate'], [10.8, 'church_out', "Begging at the church door", 0, 10], [13.6, 'h_well', 'Begging by the conduit', 0, 1], [17, 'pack_out', 'Hoping for a cup', 0, 4]] }, { hat: 0, top: 0x5a4a36 }],
    windmiller: ['Windmiller', 'sched', { am: ['windmill', 'Dressing the stones'] }, { fem: false, apron: true, hat: 0, top: 0xe8e0cc }, 'mill'],
    yeoman: ['Yeoman of Longacre', 'sched', { am: ['farmyard1', 'Seeing to the yard'], mid: ['g_fields', 'Walking his acres', 110], pm: ['farmyard1', 'Seeing to the yard'] }, { fem: false, hat: 2, top: 0x4f7a48 }],
    ploughman: ['Ploughman', 'sched', { start: 6.2, am: ['g_fields', 'Working the strips', 110], lunch: ['g_bench', 'Eating under a hedge'], pm: ['g_fields', 'Working the strips', 110], end: 17.6 }, { fem: false, hat: 2 }],
    yeoman2: ['Yeoman of Brook End', 'sched', { am: ['farmyard2', 'Seeing to the beasts'], mid: ['pens', 'Looking over the horses', 0, 1], pm: ['farmyard2', 'Seeing to the beasts'] }, { fem: false, hat: 2, top: 0x8a6a3a }],
    dairymaid: ['Dairymaid', 'sched', { start: 5.6, am: ['farmyard2', 'Milking', 0, 1], mid: ['booth_keep', 'Selling butter at the fair booths', 0, 0], pm: ['booth_keep', 'Selling butter at the fair booths', 0, 0], late: ['farmyard2', 'Milking, again', 0, 1], sober: true }, { fem: true, apron: true, hat: 0 }, 'dairy'],
    shepherd2: ['Shepherd of the common flock', 'sched', { am: ['fold', 'Minding the fold'], pm: ['pens', 'Counting sheep, professionally', 0, 0] }, { fem: false, hat: 2 }],
    hayward: ['Hayward', 'sched', { am: ['g_patrol', 'Walking the hedges', 60], pm: ['g_fields', 'Chasing cattle out of the corn', 110] }, { fem: false, hat: 3, top: 0x4f7a48 }],
    fieldhand: ['Field hand', 'sched', { start: 6.2, am: ['g_fields', 'Working the strips', 110], lunch: ['g_bench', 'Eating under a hedge'], pm: ['g_fields', 'Working the strips', 110], end: 17.6 }, { hat: 2 }],
    player: ['Strolling player', 'sched', { always: true, bed: 21.6, list: [[9.6, 'h_green', 'Juggling by the conduit', 0, 3], [10.8, 'stage', 'Performing on the fair stage'], [12.6, 'pack_out', 'Dining on credit', 0, 3], [14, 'stage', 'Performing on the fair stage'], [16.6, 'h_green', 'Juggling by the conduit', 0, 3], [18.2, 'pack_out', 'Performing for his supper', 0, 3]] }, { fem: false, hat: 3, top: 0xb5532a }],
    watch3: ['Watchman of the East Ward', 'sched', { always: true, list: [[5.9, 'h_patrol', 'On patrol', 22], [8.6, 'c_patrol', 'On patrol', 22], [11.2, 'g_patrol', 'On patrol', 22], [13.4, 'h_patrol', 'On patrol', 22], [15.6, 'c_patrol', 'On patrol', 22], [18, 'eastgate', 'Reporting at the East Gate', 0, 1]], end: 19, sober: true }, { fem: false, role: 'guard' }],
    gingerbread: ['Gingerbread-wife', 'sched', { always: true, am: ['booth_keep', 'Selling gingerbread at the fair booths', 0, 2] }, { fem: true, apron: true, hat: 0, top: 0xb8863a }, 'ginger'],
  });
  const HOUSES2 = {
    guildhall: 'guildmaster', apoth: 'apothecary k', draper: 'draper goodwife k', packhorse: 'landlord cook ostler player', saddler: 'saddler goodwife', goldsmith: 'goldsmith', shambles: 'slaughterman k',
    hc1: 'pedlar cheapjack', hc2: 'candlemaker e', lodge: 'gatekeeper gatekeeper watch3',
    tannery: 'tanner goodwife tanhand', currier: 'currier', q1: 'wharfinger goodwife', ropewalk: 'ropemaker', q2: 'netmaker k', eelpot: 'eelwife', q3: 'fisher2 goodwife k', q4: 'boatman', q5: 'smoker',
    vicarage: 'rector', almshouse: 'warden bedesman bedesman bedesman', sexhut: 'gravedigger', b1: 'ragpicker k', b2: 'daylabourer washer2', b3: 'gongfarmer', b4: 'charcoal goodwife', b5: 'beggar2',
    windmill: 'windmiller', farm1: 'yeoman goodwife ploughman', farm2: 'yeoman2 goodwife dairymaid', g1: 'shepherd2 k', g2: 'hayward goodwife', g3: 'gingerbread fieldhand',
  };
  const TOPS = [0x9a3a34, 0x3f5f8a, 0x4f7a48, 0x8a6a3a, 0x6a4a7a, 0xb8863a, 0x4a7a7a, 0xa85a3a, 0x7a7a6a, 0xc9b48a];
  const SKIN = [0xf0c8a0, 0xe6b88a, 0xd9a273, 0xb9805a, 0xf0c8a0, 0xe6b88a], HAIR = [0x3a2a20, 0x5a3a24, 0x8a5a2c, 0xc9a04a, 0x2a2428, 0xb5532a], BOT = [0x4a3a2e, 0x3a3a4a, 0x5a4a36, 0x2e2e36];
  const AREA_NAME = { market: 'Market Square', smithrow: "Smith's Row", mill: 'Mill Lane', highst: 'High Street', quay: 'the Quay', church: 'All Hallows', green: 'the Fair Green' };

  function generate() {
    let R = rng(1066); const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    let mN = shuffle(MALE), fN = shuffle(FEMALE), sN = shuffle(SURN), mi = 0, fi = 0, si = 0, idx = 0; const slot = {};
    const settle = HOUSES => { for (const hid in HOUSES) {
      const home = VB[hid], cn = Object.keys(CANON).find(k => k.indexOf(hid + '/') === 0), last = hid === 'granary' ? '' : cn ? CANON[cn][1] : sN[si++ % sN.length], jobs = HOUSES[hid].split(' '); let adults = 0;
      for (const jk of jobs) {
        const J = JOB[jk], L = J[3], age = jk === 'k' ? 'child' : jk === 'e' ? 'elder' : 'adult';
        // the second grown-up of a pair is usually the other sex; a job may fix it
        const fem = L.fem !== undefined ? L.fem : age === 'adult' ? (adults === 1 ? R() < 0.2 : R() < 0.3) : R() < 0.5;
        const first = CANON[hid + '/' + jk] ? CANON[hid + '/' + jk][0] : fem ? fN[fi++ % fN.length] : mN[mi++ % mN.length];
        const c = { idx: idx++, id: 'c' + idx, first, last, fem, age, job: jk, title: J[0], routine: J[1], arg: J[2], wares: J[4] || null, home: hid, area: home.area,
          bias: Math.round((R() - 0.5) * 26), off: (R() - 0.5) * 0.8, speed: age === 'child' ? 1.75 : age === 'elder' ? 0.8 : 1.05 + R() * 0.4, look: L, top: L.top || TOPS[(R() * TOPS.length) | 0], talk: 0, wi: 0, cool: 0 };
        c.skin = SKIN[(R() * SKIN.length) | 0]; c.hair = age === 'elder' ? 0x9a9a9a : HAIR[(R() * HAIR.length) | 0]; c.bot = BOT[(R() * 4) | 0]; c.hatc = TOPS[(R() * TOPS.length) | 0]; c.hat = L.hat !== undefined ? L.hat : R() < 0.35 ? 1 + ((R() * 3) | 0) : 0;
        if (age === 'adult') adults++;
        if (jk === 'priest' || jk === 'rector') { c.name = 'Father ' + first; c.last = ''; } else if (jk === 'beggar') c.name = 'Old ' + first; else if (age === 'child') c.name = (fem ? 'Little ' : 'Young ') + first + ' ' + last; else if (age === 'elder') c.name = (fem ? 'Old Mother ' : 'Old ') + first + ' ' + last; else c.name = first + ' ' + last;
        if (age === 'elder') c.title = fem ? 'Grandmother' : 'Grandfather'; if (age === 'child') c.title = fem ? 'Girl' : 'Boy';
        if (c.fem && jk === 'weaver') c.title = 'Weaver'; if (c.fem && jk === 'farmhand') c.title = 'Field hand'; if (c.fem && jk === 'fishmonger') c.title = 'Fishwife'; if (c.fem && jk === 'bedesman') c.title = 'Bedeswoman'; if (jk === 'bedesman') { c.hair = 0x9a9a9a; c.speed = 0.8; c.last = sN[si++ % sN.length]; c.name = first + ' ' + c.last; }
        const key = c.routine + '/' + (c.routine === 'sched' ? (c.arg.am ? c.arg.am[0] : jk) : Array.isArray(c.arg) ? c.arg[1] : c.arg); c.slot = slot[key] = (slot[key] === undefined ? 0 : slot[key] + 1);
        TF.list.push(c); TF.byId[c.id] = c;
      }
    } };
    settle(HOUSES);
    R = rng(1485); mN = shuffle(MALE2); fN = shuffle(FEMALE2); sN = shuffle(SURN2); mi = fi = si = 0;
    settle(HOUSES2);
  }

  /* =====================================================================================
   * The day: for each citizen a list of { t: hour, in: place | at: spot group, idx, w: wander seconds, seq, act }
   * ===================================================================================== */
  const PLAY = { market: 'm_play', smithrow: 's_play', mill: 'l_play' }, GREEN = { market: 'm_cross', smithrow: 's_green', mill: 'orchard' }, WELL = { market: 'm_well', smithrow: 's_well', mill: 'stream' }, GARDEN = { market: 'm_garden', smithrow: 's_garden', mill: 'l_garden' }, SEAT = { market: 'm_bench', smithrow: 's_green', mill: 'orchard' };
  Object.assign(PLAY, { highst: 'h_play', quay: 'q_play', church: 'c_play', green: 'g_play' }); Object.assign(GREEN, { highst: 'h_green', quay: 'q_green', church: 'c_green', green: 'g_green' }); Object.assign(WELL, { highst: 'h_well', quay: 'q_well', church: 'c_well', green: 'g_well' });
  Object.assign(GARDEN, { highst: 'h_garden', quay: 'q_garden', church: 'c_garden', green: 'g_garden' }); Object.assign(SEAT, { highst: 'h_bench', quay: 'q_bench', church: 'c_bench', green: 'g_bench' });
  // the nearest alehouse and the nearest altar: [building, spot group outside, what people call it]
  const REGRET = ['tavern', 'tavern_out', "the Boar's Regret", 'the Regret'], PACK = ['packhorse', 'pack_out', 'the Packhorse', 'the Packhorse'], OSRIC = ['shrine', 'shrine_out', "St Osric's"], HALLOWS = ['church', 'church_out', "All Hallows'"];
  const TAV = { market: REGRET, smithrow: REGRET, mill: REGRET, highst: PACK, church: PACK, green: PACK, quay: ['eelpot', 'eel_out', 'the Eel Pot', 'the Eel Pot'] }, CHU = { market: OSRIC, smithrow: OSRIC, mill: OSRIC, quay: OSRIC, highst: HALLOWS, church: HALLOWS, green: HALLOWS };
  const FAR = { highst: 1, quay: 1, church: 1, green: 1 }, NB = { highst: 'green', church: 'highst', green: 'highst', quay: 'mill' };
  const SHOP = { highst: ['h_browse', 'Shopping on the High Street'], church: ['h_browse', 'Shopping on the High Street'], green: ['booths', 'Shopping at the fair booths'], quay: ['q_green', 'Buying fish off the boats'] };
  function plan(c, day) {
    const P = [], o = c.off, h = k => hash(c.idx * 3 + k, day * 7 + k), rest = day % 7 === 0, home = c.home, A = c.area, far = !!FAR[A], tv = TAV[A], ch = CHU[A];
    const inn = (t, place, act) => P.push({ t, in: place, act }), at = (t, group, act, w, idx, seq) => P.push({ t, at: group, act, w: w || 0, idx, seq: !!seq });
    const bed = t => inn(t, home, t >= 20.5 || t < 5 ? 'Asleep' : 'At home');
    const evening = (t, sober) => {                     // what a grown-up does with the end of the day
      const r = h(1), pT = sober ? 0.14 : 0.42;
      if (r < pT) { if (h(2) < 0.36) at(t + 0.5, tv[1], 'Drinking outside ' + tv[2]); else inn(t + 0.5, tv[0], 'Drinking in ' + tv[2]); bed(20.6 + h(3) * 1.3); }
      else if (r < pT + (sober ? 0.3 : 0.12)) { inn(t + 0.2, ch[0], 'At vespers in ' + ch[2]); at(18.7, ch[1], 'Talking after vespers', 0); bed(19.2 + h(3)); }
      else if (r < pT + 0.5) { inn(t, home, 'At supper'); at(18.4 + h(4) * 0.4, h(5) < 0.5 ? GREEN[A] : GARDEN[A], 'Taking the evening air', 70); bed(19.6 + h(3)); }
      else bed(t);
    };
    const lunch = t => { const r = h(6); if (far) { if (r < 0.5) inn(t, home, 'At dinner'); else if (r < 0.7) at(t, tv[1], 'A quick cup at ' + tv[3]); else at(t, SEAT[A], 'Eating in the open air'); return; } if (r < 0.45) inn(t, home, 'At dinner'); else if (r < 0.7) at(t, 'm_browse', 'Buying a pie', 0, 15 + (c.idx % 3)); else if (r < 0.85) at(t, 'tavern_out', 'A quick cup at the Regret'); else at(t, SEAT[A], 'Eating in the open air'); };
    bed(0);
    const R = c.routine;
    if (rest && ['watch', 'nightwatch', 'serve', 'priest', 'beggar', 'minstrel', 'child', 'toll'].indexOf(R) < 0 && c.job !== 'innkeeper' && c.job !== 'alewife' && !(c.arg && c.arg.always)) {
      if (far) {                                        // the newer districts keep the day at their own church, and then at the fair
        at(8.5 + o * 0.5, ch[1], 'Gathering for the rest-day mass'); inn(9, ch[0], 'At mass'); at(10.2, [ch[1], GREEN[A], WELL[A], ch[1], PLAY[A], SEAT[A]][(h(18) * 6) | 0], 'Gossiping after mass', 50); inn(11 + h(7) * 0.5, home, 'At dinner');
        const r = h(8), fair = A !== 'quay'; at(13.6 + o, r < 0.55 ? (fair ? (r < 0.3 ? 'g_green' : r < 0.42 ? 'stage_see' : r < 0.5 && !c.fem && c.age === 'adult' ? 'butts' : 'booths') : 'q_green') : r < 0.7 ? GREEN[A] : r < 0.85 ? tv[1] : GARDEN[A], r < 0.55 ? (fair ? 'At the fair on the green' : 'Idling on the quay') : 'Enjoying the day of rest', 80);
        if (c.age === 'adult') evening(17.4 + o, c.fem); else bed(18 + o);
        return P;
      }
      // St Osric's day: no market, everyone to the shrine, then idleness
      at(8.5 + o * 0.5, 'shrine_out', 'Gathering for the rest-day mass'); inn(9, 'shrine', 'At mass'); at(10.2, ['shrine_out', 'm_cross', 'm_well', 'shrine_out', 'm_play', 'm_bench'][(h(18) * 6) | 0], 'Gossiping after mass', 50); inn(11 + h(7) * 0.5, home, 'At dinner');
      const r = h(8); at(13.6 + o, r < 0.3 ? 'm_cross' : r < 0.5 ? 's_green' : r < 0.65 ? 'orchard' : r < 0.8 ? 'tavern_out' : r < 0.9 ? 'stream' : GARDEN[A], 'Enjoying the day of rest', 80);
      if (c.age === 'adult') evening(17.4 + o, c.fem); else bed(18 + o);
      return P;
    }
    switch (R) {
      case 'stall': at(6.5 + o * 0.5, 'stall:' + c.arg, 'Setting out the stall'); at(7.5, 'stall:' + c.arg, 'Minding the stall'); at(16.8, 'stall:' + c.arg, 'Packing up the stall'); evening(17.3 + o * 0.3); break;
      case 'inshop': { const pl = c.arg[0], fr = c.arg[1], early = c.job === 'baker' || c.job === 'bakerboy' ? 4.2 : 6.4; inn(early + o * 0.3, pl, 'At work in ' + VB[pl].name);
        for (const t of [8.5, 11.5, 14.5]) { at(t + o + c.slot * 0.7, fr, 'Outside ' + VB[pl].name, 30, c.slot); inn(t + 0.9 + o + c.slot * 0.7, pl, 'At work in ' + VB[pl].name); }
        if (c.job === 'innkeeper' || c.job === 'alewife') { at(17.6 + c.slot, 'tavern_serve', 'Seeing to the evening trade', 25); inn(19 + c.slot, 'tavern', 'Behind the bar'); bed(22.6); } else evening(17.2 + o); break; }
      case 'craft': at(6.9 + o, c.arg, 'At work', 0, c.slot); lunch(12.1 + o * 0.3); at(13 + o * 0.3, c.arg, 'At work', 0, c.slot); evening(17.3 + o); break;
      case 'porter': { const g = c.arg[c.slot % c.arg.length], g2 = c.arg[(c.slot + 1) % c.arg.length]; at(6.8 + o, g, 'Fetching and carrying', 60); lunch(12 + o * 0.3); at(13, g2, 'Fetching and carrying', 60); evening(17 + o); break; }
      case 'field': at(6.2 + o, 'fields', 'Working the wheat strips', 110); at(12, h(9) < 0.5 ? 'stream' : 'l_play', 'Resting by the brook', 0); at(13, 'fields', 'Working the wheat strips', 110); evening(17.6 + o); break;
      case 'wash': at(7.8 + o, 'stream', 'Washing linen in the brook', 0, c.slot); inn(11.8, home, 'At dinner'); at(13.2 + o, h(9) < 0.6 ? 'stream' : WELL[A], 'Washing and gossiping', 0, c.slot + 1); bed(16.4 + o); evening(17.4, true); break;
      case 'home': at(6.9 + o, WELL[A], 'Fetching water', 0); bed(7.5 + o); at(8.6 + h(10) * 1.6, far ? SHOP[A][0] : 'm_browse', far ? SHOP[A][1] : 'Shopping at the market', 45); bed(10.4 + h(11) * 0.8);
        at(14.2 + o, h(12) < 0.4 ? WELL[A] : h(12) < 0.75 ? GREEN[A] : GARDEN[A], h(12) < 0.75 ? 'Exchanging news' : 'Tending the garden', 90); bed(16 + o); evening(17.5 + o, true); break;
      case 'child': if (!rest && c.idx % 5 < 3 && A !== 'quay') { at(8.2 + o * 0.4, ch[1], far ? 'At lessons with the rector' : 'At lessons with the priest', 0); at(10.4, PLAY[far || h(13) < 0.5 ? A : 'market'], 'Playing', 9); } else if (!rest) { at(8.4 + o, GARDEN[A], 'Doing chores, slowly', 60); at(10, PLAY[A], 'Playing', 9); } else { at(8.6, ch[1], 'Fidgeting before mass'); inn(9, ch[0], 'Fidgeting through mass'); at(10.2, PLAY[A], 'Playing', 9); }
        bed(12.2 + o * 0.3); at(13.2 + o * 0.3, PLAY[h(14) < 0.6 ? A : far ? NB[A] : h(14) < 0.85 ? 'market' : 'smithrow'], 'Playing', 9); bed(17.6 + o); break;
      case 'elder': at(9 + o, SEAT[A], 'Sitting in the sun', 0, c.slot); bed(12 + o * 0.3); at(14 + o, h(15) < 0.5 ? SEAT[A] : ch[1], 'Watching the world', 0, c.slot + 1); if (h(16) < 0.4) at(17, tv[1], 'Holding forth at ' + tv[3]); bed(19 + o); break;
      case 'priest': inn(5.8, 'shrine', 'Saying matins'); at(8.1, 'shrine_step', 'Teaching the children their letters'); at(10.5, 'm_cross', 'Visiting the market', 70); inn(12, 'shrine', 'At prayer'); at(14.6, h(17) < 0.5 ? 's_green' : 'l_patrol', 'Visiting the parish', 90); inn(17.4, 'shrine', 'Saying vespers'); at(18.7, 'shrine_out', 'Seeing people home', 0, 0); bed(19.6); break;
      case 'sexton': at(6.4, 'shrine_out', 'Sweeping the shrine steps', 40); inn(9, 'shrine', 'Trimming the candles'); at(10.6, 'shrine_out', 'Tidying the graves', 0, 5); bed(12.2); at(13.4, 'shrine_out', 'Tidying the graves', 0, 6); inn(17.2, 'shrine', 'Ringing for vespers'); evening(18.8); break;
      case 'watch': { const seq = c.arg ? ['s_patrol', 'm_patrol', 'l_patrol', 'm_patrol'] : ['m_patrol', 'l_patrol', 'm_patrol', 's_patrol']; [5.8, 9.4, 12.6, 15.4].forEach((t, i) => at(t + o * 0.3, seq[i], 'On patrol', 22, undefined, true)); at(18, 'm_gate', 'Reporting at the gate', 0, c.arg); evening(19, true); break; }
      case 'nightwatch': P.length = 0; at(0, c.slot ? 's_patrol' : 'm_patrol', 'On the night watch', 30, undefined, true); at(2.6, c.slot ? 'm_patrol' : 'l_patrol', 'On the night watch', 30, undefined, true); bed(5.6); at(14.6 + o, 'tavern_out', 'Breakfast, of a sort'); bed(16.4); at(19.6, c.slot ? 'l_patrol' : 's_patrol', 'On the night watch', 30, undefined, true); at(22.2, c.slot ? 's_patrol' : 'm_patrol', 'On the night watch', 30, undefined, true); break;
      case 'crier': at(8.4, 'm_crier', 'Crying the news'); at(10.8, 's_green', 'Crying the news on the Row', 0, 5); lunch(12.2); at(13.6, 'm_crier', 'Crying the news'); at(15.6, 'l_patrol', 'Crying the news down Mill Lane', 0, 0); evening(17.2); break;
      case 'beggar': at(6.8, 'm_gate', 'Begging at the castle gate', 0, 0); at(10.8, 'shrine_out', 'Begging at the shrine', 0, 5); at(13.6, 'm_cross', 'Begging by the market cross', 0, 3); at(17, 'tavern_out', 'Hoping for a cup', 0, 7); bed(21.2); break;
      case 'minstrel': bed(0); at(10.6, 'm_cross', 'Playing for pennies', 0, 5); at(13.8, 's_green', 'Playing under the oak', 0, 2); at(16.6, 'tavern_out', 'Playing at the Regret', 0, 4); inn(21, 'tavern', 'Playing at the Regret'); bed(23); break;
      case 'carter': { const stops = c.slot ? ['s_trough', 'm_cart', 'barn', 'millyard', 'm_cart', 's_trough'] : ['barn', 'm_cart', 's_trough', 'm_cart', 'millyard', 'barn']; [6.4, 7.8, 9.4, 11, 13.4, 15.2].forEach((t, i) => { if (i === 4) lunch(12.2); at(t + o * 0.3, stops[i], 'Carting', 0, c.slot); }); evening(17 + o); break; }
      case 'water': [6.2, 7.4, 8.6, 9.8, 11, 13.4, 14.8, 16].forEach((t, i) => at(t + o * 0.2, ['m_well', 's_well', 'm_well', 'tavern_serve', 's_well', 'm_well', 'bakery_front', 's_well'][i], i === 3 || i === 6 ? 'Delivering water' : 'Drawing water', 0)); evening(17.2); break;
      case 'serve': inn(9.5, 'tavern', 'Scrubbing tables'); at(11.2 + c.slot * 0.4, 'tavern_serve', 'Serving at the Regret', 22); inn(14.4, 'tavern', 'Washing pots'); at(16.4 + c.slot * 0.3, 'tavern_serve', 'Serving at the Regret', 22); inn(22.2, 'tavern', 'Closing up'); bed(22.8); break;
      case 'reeve': at(6.8 + o, 'barn', 'Counting the tithe'); at(9.8, 'm_cross', 'Hearing complaints', 0, 5); bed(12); at(13.4, 'fields', 'Overseeing the fields', 150); at(15.8, 'barn', 'At the accounts'); evening(17.4); break;
      case 'toll': at(6.2, 'tollbar', 'Keeping the toll bar'); bed(12); at(12.8, 'tollbar', 'Keeping the toll bar'); evening(18.6, true); break;
      case 'herbalist': at(7.2 + o, 'orchard', 'Gathering herbs', 100); at(10.4, 'm_browse', 'Selling simples at the market', 60); bed(12.2); at(14, 's_garden', 'Visiting the sick', 200); bed(16.6); evening(17.6, true); break;
      case 'bee': at(7.6 + o, 'hives', 'Minding the hives'); bed(12); at(14, 'hives', 'Minding the hives'); evening(17, true); break;
      case 'fisher': at(5.4, 'bridge', 'Fishing off the bridge', 0, 0); at(9.2, 'stall:fish', 'Bringing the catch to market', 0, 1); at(10.4, 'bridge', 'Fishing off the bridge', 0, 1); bed(13); at(15, 'bridge', 'Fishing off the bridge', 0, 0); evening(17.8); break;
      case 'rat': at(6.4, 'barn', 'After the rats in the tithe barn', 50); at(9.6, 'm_play', 'Looking for rats, and for work', 60); lunch(12.2); at(13.4, 's_play', 'Looking for rats', 70); evening(17); break;
      case 'sched': { const a2 = c.arg, st = (t, q, nw) => { if (!q) return; if (q[0][0] === '@') inn(t, q[0] === '@home' ? home : q[0].slice(1), q[1]); else { at(t, q[0], q[1], q[2] || 0, q[3] !== undefined ? q[3] : q[2] ? undefined : c.slot); if (!nw) P[P.length - 1].work = true; } };
        if (a2.list) { if (a2.night) P.length = 0; for (const q of a2.list) st(q[0], q.slice(1)); }
        else { st((a2.start || 6.9) + o, a2.am); if (a2.mid) st(10.2 + o * 0.3, a2.mid); if (a2.lunch) st(12.1, a2.lunch, true); else lunch(12.1 + o * 0.3); st(13 + o * 0.3, a2.pm || a2.am); if (a2.late) st(15.4 + o * 0.3, a2.late); }
        if (a2.bed !== undefined) { if (a2.bed) bed(a2.bed); } else evening((a2.end || 17.3) + o, a2.sober); break; }
      case 'away': inn(6 + o, c.arg, 'Away at work: ' + VB[c.arg].name); evening(17.2 + o); break;
      default: bed(0);
    }
    P.sort((a, b) => a.t - b.t); return P;
  }
  // stall spots are groups too: "stall:bread" = [keeper, customer...]
  for (const s of Village.STALLS) SP['stall:' + s.id] = { area: 'market', pts: [s.keeper].concat(s.cust) };
  function planFor(c, day) { if (c.pday !== day) { c.pday = day; c.plan = plan(c, day); } return c.plan; }
  /* ---------------- gatherings: a crowd walks to a place and stands round it ----------------
   * Townfolk.gather(areaId, from, to, spot, o) adds one for today (spot [x, y], default the area's spawn; o: { day, name, share }).
   * The town events of game_events.js (GameEvents.EVENTS with a town area) are read as gatherings without being asked. */
  const GATHER = TF.gathers = [];
  TF.gather = function (areaId, from, to, spot, o) { o = o || {}; const g = { area: areaId, from, to, spot: spot || null, day: o.day === undefined ? TF.day() : o.day, name: o.name || 'the gathering', share: o.share || 0.42 }; GATHER.push(g); return g; };
  TF.ungather = g => { const i = GATHER.indexOf(g); if (i >= 0) GATHER.splice(i, 1); else GATHER.length = 0; };
  let evRead = false;
  function gatherNow(hour, day) {
    if (!evRead && typeof GameEvents !== 'undefined' && GameEvents.EVENTS) { evRead = true; for (const e of GameEvents.EVENTS) if (Village.AREAS.indexOf(e.area) >= 0) GATHER.push({ area: e.area, from: e.from, to: e.to, spot: null, day: e.day, name: e.name, share: 0.42, ev: true }); }
    for (const g of GATHER) if ((g.day === null || g.day === day) && hour >= g.from - 0.4 && hour < g.to) return g;
    return null;
  }
  TF.gathering = () => gatherNow(TF.hour(), TF.day());
  TF.crowd = g => TF.list.filter(c => c.seg && c.seg.gat === g);
  const goes = (c, g, s) => !s.work && c.routine !== 'watch' && c.routine !== 'stall' && !(s.at && s.at.indexOf('stall:') === 0) && !(s.in && VB[s.in].kind === 'out') && hash(c.idx, 91 + g.from) < g.share;
  function gseg(c, g) { if (!c.gseg || c.gseg.gat !== g) { let k = 0; for (const q of TF.list) { if (q === c) break; if (hash(q.idx, 91 + g.from) < g.share) k++; } c.gseg = { t: g.from, gat: g, k, act: 'At ' + g.name.replace(/^The /, 'the ') }; } return c.gseg; }
  function gpos(g, k) {      // rings round the place, the first well clear of whatever stands in the middle
    const a = Castle.areas[g.area], sp = g.spot || (a && a.spawn) || [0, 0]; let ring = 0, n = 9, i = k; while (i >= n) { i -= n; ring++; n = 9 + ring * 5; }
    const r = 2.5 + ring * 0.95, th = (i + (ring & 1) * 0.5) / n * Math.PI * 2 + k * 0.07; return { area: g.area, x: sp[0] + Math.cos(th) * r, y: sp[1] + Math.sin(th) * r * 0.92, in: false, fx: -Math.cos(th), fy: -Math.sin(th), group: 'gather' };
  }
  TF.out = 1;      // 0..1: how many of those with nothing to do are out of doors (Village.dress sets it from the state of the realm)
  function segAt(c, hour, day) { const s = segAt0(c, hour, day), g = gatherNow(hour, day); if (g && goes(c, g, s)) return gseg(c, g);
    if (TF.out < 1 && s.at && !s.work && /play|green|bench|well|garden|_out|browse|cross|gate|orchard|see$/.test(s.at) && hash(c.idx, 77) > TF.out) return c.hseg || (c.hseg = { t: 0, in: c.home, act: 'Keeping indoors' }); return s; }
  function segAt0(c, hour, day) { const pl = planFor(c, day); let s = pl[0]; for (const q of pl) { if (q.t <= hour) s = q; else break; } return s; }
  function resolve(c, s, day) {
    if (s.gat) return gpos(s.gat, s.k);
    if (s.in) { const b = VB[s.in]; return { area: b.area, x: b.door[0], y: b.door[1], in: true, place: s.in, fx: 0, fy: 1 }; }
    const g = SP[s.at]; if (!g) { console.error('Townfolk: no spot group ' + s.at); return resolve(c, { in: c.home, t: s.t }, day); }
    const n = g.pts.length, stallKeeper = s.at.indexOf('stall:') === 0 && s.idx === undefined;
    const i = stallKeeper ? 0 : s.idx !== undefined ? s.idx : s.seq ? c.wi + c.idx : Math.floor(hash(c.idx + c.wi * 17, Math.round(s.t * 7) + day) * n), p = g.pts[((i % n) + n) % n];
    let x = p[0], y = p[1]; if (g.loose) { x += (hash(c.idx, i + 3) - 0.5) * g.loose; y += (hash(c.idx, i + 5) - 0.5) * g.loose; }
    return { area: g.area, x, y, in: false, fx: p[2], fy: p[3], group: s.at };
  }
  TF.census = function (hour, day) {
    const out = { indoors: 0, away: 0 }; for (const k of Village.AREAS) out[k] = 0; day = day || TF.day();
    for (const c of TF.list) { const s = segAt(c, hour, day), d = resolve(c, s, day); if (d.in) { if (VB[d.place].kind === 'out') out.away++; else out.indoors++; } else out[d.area]++; }
    return out;
  };

  /* =====================================================================================
   * Simulation: sprites in the area on screen, data everywhere else
   * ===================================================================================== */
  let api = null, curId = null, lastHour = null, lastDay = null, segClock = 0, keep = null;
  const link = (a, b) => { for (const l of Village.LINKS) { if (l.a === a && l.b === b) return { px: l.pa, to: l.ab }; if (l.b === a && l.a === b) return { px: l.pb, to: l.aa }; } return null; };
  const wayCache = {};
  function wayTo(a, b) {                          // the areas to pass through, by the roads between them
    const k = a + '>' + b; if (wayCache[k]) return wayCache[k]; const prev = {}, q = [a]; prev[a] = a;
    while (q.length) { const u = q.shift(); if (u === b) break; for (const l of Village.LINKS) { const v = l.a === u ? l.b : l.b === u ? l.a : null; if (v && !prev[v]) { prev[v] = u; q.push(v); } } }
    const out = []; if (prev[b]) for (let u = b; u !== a; u = prev[u]) out.unshift(u); return (wayCache[k] = out);
  }
  function setDest(c, d) {
    const legs = []; let a = c.at.area;
    if (a !== d.area) { const via = wayTo(a, d.area); for (const nx of via) { const l = link(a, nx); if (!l) break; legs.push({ area: a, x: l.px[0], y: l.px[1], hop: { area: nx, x: l.to[0], y: l.to[1] } }); a = nx; } }
    legs.push({ area: d.area, x: d.x, y: d.y, fin: d }); c.route = legs; c.walking = false; c.dest = d; if (c.m) c.m.path = null;
  }
  const hz = (x, y) => (Village.height ? Village.height(curId, x, y) : 0);      // the terrace a point stands on
  function mat(c) {
    if (c.m || !api || c.at.area !== curId || c.at.in) return;
    const L = c.look, m = api.mkStaff({ role: L.role || 'villager', name: c.name, at: [c.at.x, c.at.y, hz(c.at.x, c.at.y)], top: c.top, fem: c.fem, hat: L.hat, apron: !!L.apron }, c.idx + 11);
    m.ctl = true; m.cit = c; m.speed = c.speed; m.p.child = c.age === 'child'; m.p.skin = c.skin; m.p.hair = c.hair; m.p.bot = c.bot; m.p.hat = c.hat; m.p.hatc = c.hatc; m.p.phase = c.idx * 0.37; m.doing = ''; c.m = m; api.staff().push(m);
    if (c.dest && !c.route.length) { m.p.fx = c.dest.fx; m.p.fy = c.dest.fy; }
  }
  function demat(c) { if (!c.m) return; const st = api && api.staff(), i = st ? st.indexOf(c.m) : -1; if (i >= 0) st.splice(i, 1); c.m = null; c.walking = false; }
  function arrive(c, leg) {
    c.route.shift(); c.walking = false;
    if (leg.hop) { demat(c); c.at = { area: leg.hop.area, x: leg.hop.x, y: leg.hop.y, in: false }; mat(c); return; }
    const d = leg.fin; c.at.x = d.x; c.at.y = d.y;
    if (d.in) { c.at.in = true; c.at.place = d.place; demat(c); } else if (c.m) { c.m.p.fx = d.fx || 0.5; c.m.p.fy = d.fy || 0.5; c.m.p.moving = false; }
    c.dwell = c.seg && c.seg.w ? c.seg.w * (0.6 + hash(c.idx, c.wi) * 0.8) : 0;
  }
  function step(c, dt) {
    const leg = c.route[0];
    if (c.at.in) { c.at.in = false; c.at.place = null; mat(c); }
    if (leg.area !== c.at.area) { demat(c); c.at.area = leg.area; c.at.x = leg.x; c.at.y = leg.y; }
    if (leg.area === curId && api) {
      mat(c); const m = c.m;
      if (c.busy > 0) return;
      if (!c.walking) { const n = api.nearest(leg.x, leg.y, hz(leg.x, leg.y), 1.4), p = n && api.findPath(m.x, m.y, n[0], n[1]); if (p && p.length) { m.path = p; c.walking = true; m.p.sit = false; } else { if (n && !p) { m.x = n[0]; m.y = n[1]; } arrive(c, leg); return; } }
      else if (!m.path) { arrive(c, leg); return; }
      c.at.x = m.x; c.at.y = m.y;
    } else {
      const dx = leg.x - c.at.x, dy = leg.y - c.at.y, d = Math.hypot(dx, dy), st = c.speed * dt * 0.8;       // off screen: a straight line, a little slower to allow for corners
      if (d <= st) arrive(c, leg); else { c.at.x += dx / d * st; c.at.y += dy / d * st; }
    }
  }
  function placeAll() {                           // put everyone where the hour says they are, at once
    const hour = TF.hour(), day = TF.day();
    for (const c of TF.list) { demat(c); c.wi = 0; c.seg = segAt(c, hour, day); const d = resolve(c, c.seg, day); c.dest = d; c.at = { area: d.area, x: d.x, y: d.y, in: d.in, place: d.place || null }; c.route = []; c.walking = false; c.dwell = c.seg.w ? c.seg.w * hash(c.idx, 3) : 0; }
    lastHour = hour; lastDay = day; fill();
  }
  function fill() {                               // (re)build the sprites of the area on screen
    if (!api) return; const st = api.staff(); for (let i = st.length - 1; i >= 0; i--) if (st[i].cit || st[i].esc) st.splice(i, 1);
    for (const c of TF.list) { c.m = null; c.walking = false; c.busy = 0; }
    for (const c of TF.list) mat(c);
    knights.length = 0; syncEscort();
  }
  TF.where = c => ({ area: c.at.area, in: !!c.at.in, place: c.at.in ? c.at.place : null, act: c.route.length ? (c.dest && c.dest.in ? 'Going ' + (c.dest.place === c.home ? 'home' : 'to ' + VB[c.dest.place].name) : 'On the way') : c.seg ? c.seg.act : '' });
  TF.at = id => TF.list.filter(c => c.at.area === id && !c.at.in);
  TF.live = () => { const o = { indoors: 0, away: 0, sprites: 0 }; for (const k of Village.AREAS) o[k] = 0; for (const c of TF.list) { if (c.at.in) { if (c.at.place && VB[c.at.place].kind === 'out') o.away++; else o.indoors++; } else o[c.at.area]++; if (c.m) o.sprites++; } return o; };

  function tick(dt) {
    if (!api) { api = Castle.api; if (!api) return; }
    // the fallback clock
    if (!G()) { const o = TF.own, rate = (o.hour >= 6 && o.hour < 22) ? 16 / 1800 : 8 / 150; if (!TF.clockPaused) o.hour += dt * rate; if (o.hour >= 24) { o.hour -= 24; o.day = o.day % 30 + 1; } }
    const hour = TF.hour(), day = TF.day();
    if (lastHour === null || day !== lastDay && !(day === lastDay % 30 + 1 && hour < 1) || Math.abs(hour - lastHour) > 0.35 && !(lastHour > 23.5 && hour < 0.5)) { placeAll(); }
    lastHour = hour; lastDay = day;
    // light follows the clock when nothing else drives it
    const auto = TF.autoTod === null ? !G() : TF.autoTod;
    if (auto && !api.busy()) { const want = hour < 5.2 || hour >= 20.6 ? 'night' : hour < 6.6 || hour >= 18.4 ? 'dusk' : 'day'; if (want !== api.tod()) { const K = api.K(), a = api.cur(); keep = { id: a.id, x: K.x, y: K.y, z: K.z }; api.setTod(want); return; } }
    segClock -= dt; const check = segClock <= 0; if (check) segClock = 0.5;
    for (const c of TF.list) {
      if (c.busy > 0) { c.busy -= dt; if (c.busy <= 0 && c.m) c.m.p.sit = false; }
      if (check) { const s = segAt(c, hour, day); if (s !== c.seg) { c.seg = s; c.wi = 0; setDest(c, resolve(c, s, day)); } }
      if (c.route.length) step(c, dt);
      else if (c.seg && c.seg.w && !c.at.in && !(c.busy > 0)) { c.dwell -= dt; if (c.dwell <= 0) { c.wi++; setDest(c, resolve(c, c.seg, day)); } }
      if (c.cool > 0) c.cool -= dt;
    }
    escortTick(dt); react(dt);
  }

  /* ---------------- the king's escort (drawn here only when no game layer does it) ---------------- */
  const knights = [], KN = ['Ser Bryn Oakes', 'Ser Isolde Marrin', 'Ser Wat Dunmore', 'Ser Corwin Hale', 'Man-at-arms', 'Man-at-arms'];
  const ownEscort = () => (TF.drawEscort === null ? !G() : TF.drawEscort);
  function syncEscort() {
    if (!api || !api.cur()) return; const want = ownEscort() ? Math.max(0, Math.min(6, TF.escort() | 0)) : 0, st = api.staff(), K = api.K();
    while (knights.length > want) { const m = knights.pop(), i = st.indexOf(m); if (i >= 0) st.splice(i, 1); }
    while (knights.length < want) { const i = knights.length, m = api.mkStaff({ role: 'guard', name: KN[i], fem: i === 1, at: [K.x - 0.5 - (i >> 1) * 0.6, K.y + (i & 1 ? 0.6 : -0.6), K.z] }, 200 + i); m.ctl = true; m.esc = i + 1; m.speed = 2.7; m.z = K.z; knights.push(m); st.push(m); }
  }
  let escClock = 0;
  function escortTick(dt) {
    syncEscort(); if (!knights.length) return; escClock -= dt; if (escClock > 0) return; escClock = 0.3;
    const K = api.K(), fx = K.p.fx || 1, fy = K.p.fy || 0, fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;
    knights.forEach((m, i) => { const row = 1 + (i >> 1), side = (i & 1 ? 1 : -1) * 0.55, tx = K.x - ux * row * 0.95 - uy * side, ty = K.y - uy * row * 0.95 + ux * side;
      if (Math.hypot(m.x - tx, m.y - ty) < 0.5) { if (!m.path) { m.p.fx = ux; m.p.fy = uy; } return; }
      const n = api.nearest(tx, ty, K.z, 1.5); if (!n) return; const p = api.findPath(m.x, m.y, n[0], n[1]); if (p) m.path = p; else { m.x = n[0]; m.y = n[1]; m.z = n[2]; } });
  }

  /* =====================================================================================
   * Talking to the king
   * ===================================================================================== */
  const TIERS = ['hostile', 'sour', 'civil', 'warm', 'adoring'];
  TF.tier = c => { const a = TF.approval() + (c ? c.bias : 0); return a >= 80 ? 4 : a >= 60 ? 3 : a >= 40 ? 2 : a >= 20 ? 1 : 0; };
  TF.TIERS = TIERS;
  const L = TF.LINES = {
    adoring: [
      "Your Majesty! I told my wife you'd come by one day. She said I was a fool. She has said it for years, mind, so this changes little.",
      'Bless you, sire. The roads are safe, the grain is in, and nobody has taxed my goat. These are golden days.',
      "My boy wants to be a soldier now, on account of you. I'd hoped for a cooper, but I'll not hold it against Your Majesty.",
      'We drink your health at the Regret every night, sire. Some of us twice, to be certain.',
      'They say you still sleep in your boots, Your Majesty. Underwall sleeps the better for it.',
      'A king who walks his own town. My grandmother saw three kings and never once their feet.',
      'If Your Majesty needs anything, anything at all, I know a man. Well. I am the man. But I know him well.',
      'The Soldier King, at my own door. I shall be insufferable about this until Michaelmas.',
      "Long live King Edric! There. I've said it sober, so you know it's meant.",
      "We named the new calf after you, sire. It is a compliment. She's a very good calf.",
      'Things are well, Your Majesty. I keep waiting for the catch. Six months now, and no catch.',
      'The old king never once came down the hill, sire. You come down it and you look at things. People notice.',
      "You've a town full of friends here, Your Majesty. Even the ones who owe you money.",
      'God save you, sire. He seems to be managing it; we are all very pleased.',
    ],
    warm: [
      "Good day, Your Majesty. Can't complain. Well, I can, but not about you, which is new.",
      "Sire. Fair weather, fair prices, fair king. I've had worse years.",
      "The king himself. I'd have swept, if I'd known.",
      "You're doing well enough by us, Majesty. That's high praise in Underwall; ask anyone.",
      "My father cursed every king he lived under. I've not found cause yet. I am still looking, mind.",
      'God keep you, sire. And keep the tax where it is, if He is listening.',
      'They speak well of you at the Regret. After the third cup they speak very well of you.',
      "A soldier on the throne. I thought it would be all drums and levies. It's been mostly roads. I approve of roads.",
      "Your Majesty. If it's honest opinion you want, you'll get it here, and at length.",
      "Good to see you down among us, sire. The hill is a long way up when you've a grievance.",
      "We've no quarrel with you, sire. Write that down somewhere; it doesn't happen often.",
      "Morning, Majesty. The town's in one piece. I checked.",
      'You look well, sire. Kingship suits you better than they said it would.',
    ],
    civil: [
      'Your Majesty. (A bow of exactly the legal depth.)',
      'Sire. We get by. Getting by is what Underwall does.',
      "The king. Hm. Well, you're taller than the last one.",
      "Can't say things are good, can't say they're bad. Ask me after the harvest.",
      "I've no complaint I'd say to your face, Majesty. That's only manners.",
      "They say you were a fine soldier, sire. We're waiting to hear what sort of king.",
      "Kings come and kings go. The wall stays. We're under the wall.",
      "Your Majesty wants to know how the town fares? It fares. I'd not put it stronger.",
      "I pay my tithe and keep my head down, sire. So far that has worked under three kings.",
      'Good day, sire. Is it a good day? You would know better than I would.',
      'My wife says give him time. My brother says we have given him time. I say good morning, Majesty.',
      "We're neither up nor down on you, sire. Think of us as a fence. With people on it.",
      'Majesty. I was just saying to someone that I had no opinion of you. And here you are.',
    ],
    sour: [
      'Majesty. (Addressed to a point just past your shoulder.)',
      "Oh. It's you, sire. I'd hoped it was the rent-man. He at least is brief.",
      'The Soldier King. Is there a war on in my turnips that nobody told me about?',
      'We were promised better, sire. I forget by whom. It may have been you.',
      "I'll bow, Your Majesty. My back is bad, so don't read much into the depth.",
      'Things were dear under the old king too. But he had the decency to stay up the hill.',
      'You want to know what the town thinks? The town thinks quietly these days. Draw your own conclusions.',
      "Bread's dearer and the levy's taken my sister's boy. But it's kind of you to visit.",
      "Sire. I'd offer you something, but I understand you have already taken it.",
      "They said a soldier would keep order. They didn't say whose.",
      "I've nothing to say to Your Majesty. Take that as loyalty; it's the closest I have.",
      'Good day, sire. I mean that as a hope, not a report.',
      'You will find us dutiful, Majesty. It is cheaper than the alternative.',
    ],
    hostile: [
      '... (Finds something of great interest on the ground.)',
      "Your Majesty. I'd spit, but I expect there's a law now.",
      "Come to count us, have you? There's fewer than last year. I'll save you the sums.",
      'The king! Hide the silver. Oh. Wait. No need.',
      "I've a son in your army, a daughter in your scullery and nothing in my larder. Good day.",
      "Say what you like about the old king. No, really. It's allowed now; he's dead.",
      "I'll not bow. My knees are my own. They're the last thing that is.",
      "They hang men for what I'm thinking, sire, so I shall just think it.",
      "Underwall remembers, Majesty. We've little else to do of an evening.",
      "You've a fine castle up there. We know. We're the ones in its shadow.",
      "Is it true a king can't be turned out like a bad tenant? Pity. Only asking.",
      "Walk on, sire. The street's yours. Everything is.",
      'Long live the king. (It is the tone that does the work.)',
    ],
    alone: {
      hi: ["And walking alone, too! No guards. Either you trust us, sire, or nobody has told you about Hodge.", 'Not a single knight with you. In my street. My mother will never believe me.', 'The king, on his own two feet, with nobody to clear the way. How lucky we are.', "Alone, sire? You'll come to no harm here. I shall see to it myself. I have a broom.", "No escort! That's how you know a king's liked: he can leave the ironmongery at home."],
      mid: ["No escort today, Majesty? Brave. Or thrifty. Either's a virtue.", "You've come down alone, I see. Mind the cobbles by the well; they've no respect for rank.", 'Walking alone, sire. I suppose a soldier would.', 'No knights. Well. We shall all try to behave.'],
      lo: ["No guards, sire? That's trusting. I'd not be so trusting, in your boots, in this town.", 'Alone. Hm. The last king never dared. He was not a stupid man.', 'On your own today. Somebody up the hill is either very confident or not paying attention.', 'No escort. I notice it. I only notice it.'],
    },
    escort: {
      hi: ["{n} knights and the king himself! The street's never been so well dressed.", 'Look at the armour on them. Sire, could one of them stand by my door a while? For trade.', 'A proper royal visit, with knights and all. The children will talk of nothing else for a month.', "Your knights do you credit, sire. That one nodded at me. I'll treasure it."],
      mid: ["{n} knights, to walk to market? I'm sure it is very dangerous bread.", 'Your men are frightening the geese, Majesty. I mention it only as a fact.', "That's a deal of steel for a market day, sire.", "I'd bow lower, sire, but one of your knights is standing on my shadow."],
      lo: ['{n} knights. How safe you must feel, sire. How safe we all feel.', "I'd tell you how the town does, Majesty, but I count {n} swords, so: it does splendidly.", 'Ah, the escort. In case the cabbages rise against you.', 'Welcome, Majesty, and welcome your knights. We love them as we love you.', "Your men are very fine, sire. Very close together, and very fine."],
    },
    hour: {
      dawn: ['Early for a king, sire. I thought your sort rose at noon.', "Up with the bakers, Majesty? Old soldier's habit, I'd guess.", 'The dew is still on, sire, and so are you. Commendable.'],
      noon: ["Dinner hour, Majesty. I'd ask you in, but there's only the one bowl.", 'Sun is high and so are prices, sire. I only say what I see.'],
      eve: ["Day's done, sire. I'm for the Regret, where I shall say exactly this about you, but louder.", 'Evening, Majesty. This is when the town says what it really thinks. Stay, if you have the stomach.', "Supper's on, sire. Turnip. It's been turnip since Lady Day."],
      night: ["It's late, Majesty. Honest folk are abed. I am only out because... well. Good night.", 'Nothing good walks at this hour, sire. Present company, I am sure, excepted.'],
      rest: ["No market today, sire. St Osric's day. He was firm on it.", 'Day of rest, Majesty. I am resting as hard as I can.', "It's the saint's day, sire. Even the miller isn't cheating anyone until tomorrow."],
    },
    job: {
      baker: ["Up at four for the ovens, sire. By the time the town wakes I've done a day's work and have opinions about all of it.", 'The Keep takes forty loaves a day. Your steward counts them twice. I count them three times.'],
      breadseller: ["Penny loaf, ha'penny loaf, and yesterday's for the pig. Your Majesty may have any of the three.", 'My husband bakes it, I sell it, and the children eat the difference.'],
      bakerboy: ["I carry the flour, sire. One day I'll be let near the oven. He says so every year."],
      butcher: ["Good mutton today, sire. The beef I'd not swear to. I am an honest man, within reason.", 'Everything but the bleat, Majesty. Nothing wasted. You should see the sausages. Or perhaps you should not.'],
      butcherboy: ['I carry things, sire. Heavy things, mostly, and mostly dead.'],
      fishmonger: ["Fresh from the brook this morning, Majesty. 'This morning' in the broad sense.", "Eels, sire. Nobody likes them, everybody buys them. I've stopped asking why."],
      greengrocer: ['Leeks, onions, and a turnip the size of your head, sire. Meaning no comparison.', "All grown within sight of the wall, Majesty. The wall's shade does wonders for cabbage."],
      cheesemonger: ['This one is aged a year, sire. Longer than some reigns, and sharper. I mean the cheese.', "A good cheese wants time and neglect, Majesty. I'd say the same of some villages."],
      pieman: ["Hot pies! I'll not say what's in them, Majesty; I will only say it's cooked.", "The Keep's own guards buy my pies, sire. Take from that what comfort you can."],
      poulterer: ['Eggs, sire, and a goose with a grudge. The grudge is free.', 'A fresh hen for the royal pot? She has had a good life. Shorter than she hoped.'],
      chandler: ['Candles, pots, pins and thread. Everything a household needs and some things it only thinks it does.', "Tallow for common folk, beeswax for the shrine. Your Majesty's steward buys tallow. I say nothing."],
      innkeeper: ["Welcome to the Boar's Regret, sire. Named for your late brother, God rest him. We meant it respectfully. The boar we ate.", "A king in my house. I'll have to put the prices up. For the others, sire, not for you."],
      alewife: ["I brew it, he pours it, and the whole town tells me what's wrong with it. Then they have another.", "Small ale for breakfast, strong ale for sorrow. We sell a deal of both, sire."],
      potboy: ["Ale's a penny, sire. Opinions are free, and you'll get more of the second."],
      barmaid: ["You hear everything, serving at the Regret, Majesty. I could tell you what they say of you. It'd take a while.", "I've carried six pots in one hand, sire. It is the only thing I'm proud of."],
      minstrel: ["I've a ballad of Your Majesty's campaigns. Forty verses. The men who were there say it is very long.", "I rhyme 'Edric' with 'steadfast', sire. It doesn't rhyme. Nobody has complained."],
      priest: ['I pray for Your Majesty daily. I am told by others that it is beginning to show.', "St Osric was a soldier too, sire, before he took up holiness. It's never too late.", 'The shrine roof leaks on the just and the unjust alike. Chiefly on the altar. I mention it in passing.'],
      sexton: ['I ring the bell and dig the graves, sire. Steady trade, both.', "Everyone comes to me in the end, Majesty. I don't rush them."],
      barber: ['A trim, sire? I also pull teeth and let blood. Same chair, same price.', "I've shaved half this town and bled the other half. Nobody's complained twice."],
      watch: ['All quiet, Majesty. Two drunks and a stolen hen. The hen has been returned; the drunks are ongoing.', "I served under you at the river crossing, sire. You'd not remember. I was the one not running."],
      watch2: ["Nothing to report, sire. I'd report it if there were. Probably."],
      nightwatch: ["Twelve o'clock and all's well, sire. Whether it's well I can't say, but it is certainly twelve.", "I see who goes where after dark, Majesty. That's why I'm so popular."],
      scribe: ["I write letters for those who can't, sire. Mostly to you. You will have had them.", "Petitions are a penny a page. Grievances I do by the yard."],
      herbalist: ["I brought half this town into the world, sire. I don't apologise; I couldn't know how they'd turn out.", "Willow bark for the head, mint for the belly. For kings I've nothing; it's not a common complaint."],
      weaver: ['Wool in, cloth out, sire. In between there is a great deal of sitting.', "Good Harrow wool, Majesty. The sheep don't know they're yours. I haven't told them."],
      tailor: ["Your Majesty's cloak is from the Keep's own tailor, I see. I say nothing. I merely see.", "I can make a man look like a lord for nine pence, sire. Acting like one's extra."],
      seamstress: ["I've sewn every wedding dress in Underwall, sire, and let most of them out again after."],
      dyer: ["Blue's dear this year, sire. If you could conquer somewhere with woad, I'd be obliged.", 'My hands have been three colours since I was twelve. You stop noticing. Others do not.'],
      cobbler: ["A soldier knows the worth of boots, sire. Yours want resoling. I mean it kindly.", 'You can tell a man by his shoes, Majesty. Mostly you can tell he needs new shoes.'],
      carter: ["Barn to market, market to the Row, and back. The horse knows the way; I'm there for the conversation.", "The Harrow road wants mending, sire. I say so every year. The road says nothing."],
      watercarrier: ["Two wells and forty doors, sire. It's honest work and it's uphill both ways, somehow."],
      labourer: ["I lift what I'm told to lift, sire. It's a simple life. Heavy, but simple."],
      ratcatcher: ['Rats, sire. They have no politics. I respect that in them.', "The tithe barn's the worst. Your tithe, their dinner. I do what I can."],
      blacksmith: ["Horseshoes, hinges, and the odd sword when your armoury's short, sire. Which is always.", "You swung a blade for a living, sire. You know good steel. That's all I'll say for mine."],
      armourer: ["I mended a breastplate of yours once, Majesty. Someone had hit you very hard. I hope it was worth it.", 'Mail is ten thousand rings, sire. I have counted. There is not much else to do while making it.'],
      striker: ['I hit what he points at, sire. It is steady work.'],
      carpenter: ["Measure twice, cut once, sire. I'd say it works for kingdoms too, but I have only tried it on oak.", 'I built half the roofs you can see from here. The other half leak.'],
      cooper: ["A barrel's an honest thing, Majesty. It holds or it doesn't. I wish more were like it."],
      joiner: ["Seven years' apprenticeship, sire. I'm in the sixth. I've been in the sixth for some time."],
      crier: ['Oyez... oh. Sire. I usually announce you. This is awkward.', "I cry what I'm paid to cry, Majesty. Your proclamations I do with feeling. It costs extra, but you're paying."],
      potter: ["Jugs, crocks and pipkins, sire. They break; people come back. It's a good trade."],
      mason: ["I'm on the Keep's north wall this month, sire. It has stood three hundred years. I try not to interfere."],
      thatcher: ['Every roof in Underwall is mine, sire, or will be when the last one rots.'],
      woodcutter: ["Your forest, your wood, sire. I only cut the bits that have already fallen. Mostly."],
      shepherd: ["Two hundred sheep, Majesty. I know each by name. They've never once used mine."],
      beekeeper: ["The bees don't care who is king, sire. I find that restful."],
      tollkeeper: ['Penny a cart on the Harrow road, sire. Your own carts go free. They are most of the carts.'],
      reeve: ["The tithe's in the barn and the count is in the book, Your Majesty. Both are slightly short and I can explain neither.", "I answer to your steward, sire, and the town answers to me. Nobody enjoys it."],
      clerk: ['I keep the tally, sire. Every sack, every sheaf. It is very dull and I am very good at it.'],
      miller: ["Every sack is weighed fair, sire, whatever they say at the Regret. Especially what they say at the Regret.", "One part in sixteen is the miller's toll, Majesty. It has been one in sixteen since my grandfather. Roughly."],
      millhand: ["I'm white to the elbows by noon, sire. Flour. It gets in everything, including the conversation."],
      farmhand: ["Wheat's standing well, sire. Don't tell it I said so; it'll rain.", "I plough, sire. You reign. Between us we've a kingdom, more or less.", 'Three strips over the brook, Majesty, and one of them even drains.'],
      washer: ['You learn a town from its washing, Majesty. I could tell you things. I shan\'t.', "The Keep's linen comes down to us on Mondays, sire. Yours has the fewest holes. I thought you'd like to know."],
      fisher: ["Trout if I'm lucky, sire. Eels if I'm not. I am mostly not.", "The brook's yours, the fish are yours, and I'm fined if I keep a big one. So they are all small. Remarkably."],
      widow: ["I've one son, sire, and your Host has him. I say it plainly. I am told plain speaking is allowed.", 'The house is quiet now, Majesty. I had not known how much noise one boy made.'],
      goodwife: ["Six mouths to feed and a husband who 'looks in' at the Regret, sire. You have an army; I have that.", "I keep the house, the hens and the accounts, Majesty. He thinks he's in charge. It's kinder.", "The price of salt, sire. I say no more. The price of salt."],
      henwife: ["Hens, sire. They lay when they please and die when they please. I'm only the witness."],
      beggar: ["Spare a penny, Majesty? It's got your face on it; you'll hardly miss the one.", "I fought for the old king, sire. And this is his pension. I say it without bitterness; I can't afford bitterness."],
      guildmaster: ["The guild regulates weights, measures and one another, sire. Mostly one another.", "We have petitioned Your Majesty about the bridge toll on eleven occasions. I mention it so that this may count as the twelfth."],
      apothecary: ["Treacle, hartshorn, and a powder for melancholy, sire. The powder is mostly chalk. The melancholy does not seem to mind.", "I can cure most things, Majesty, provided they were going to get better."],
      draper: ["Flanders scarlet, sire, eleven shillings the ell. Nobody in Underwall has ever bought it. It is there to make the rest look reasonable.", "Cloth is honest, Majesty. It is the measuring that needs watching."],
      landlord: ["The Packhorse takes travellers, sire. The Regret takes whoever cannot walk as far as here.", "Clean straw monthly, Majesty, whether it needs it or not."],
      cook: ["Pottage, sire. Yesterday it was also pottage. It is the same pottage; I only add to it."],
      ostler: ["I can tell a man by his horse, sire. Yours is better than most men."],
      saddler: ["A good saddle outlasts the horse, sire, and two riders. I try not to say so in front of the riders."],
      goldsmith: ["Mostly I mend spoons, Majesty. There is one gold cup in Underwall and it comes back to be straightened every Michaelmas.", "I'd show you my best work, sire, but it's on your finger."],
      slaughterman: ["The shambles is where the market's meat comes from, sire. People prefer not to know that, so they put us down here."],
      pedlar: ["Ribbons, pins, needles, a saint's tooth. The tooth is dear, sire. There were only ever forty of them.", "I walk from here to the coast and back each year, Majesty. The roads are better. The feet are not."],
      cheapjack: ["Everything on this board is a bargain, sire. I don't say for whom.", "If it breaks, Majesty, bring it back. I shall be somewhere else, but bring it back."],
      candlemaker: ["Tallow, sire. You stop noticing the smell after the first nine years."],
      gatekeeper: ["East Gate opens at dawn and shuts at dusk, sire. After dusk you knock, and I consider it.", "Nothing through today but wool, a friar, and a pig that had no business."],
      tanner: ["Bark, lime and a year's patience, sire. And the other ingredient, which we collect from the alehouses and do not discuss.", "They put us downstream of everybody, Majesty. I'd take offence, but they are right."],
      tanhand: ["I stir the pits, sire. I've no sense of smell left. I count that a wage."],
      currier: ["The tanner makes it leather, sire. I make it leather anybody would want."],
      wharfinger: ["Wool out, salt and iron in, and a penny to the quay on each. It is all written down, sire. That is what worries people.", "The Harrow carries more than the road and complains less, Majesty."],
      ropemaker: ["I walk backwards for a living, sire. Eleven miles a day. I have seen a great deal of where I've been."],
      netmaker: ["A net is mostly holes, sire. The skill is in where you put them."],
      eelwife: ["Ale and eels, sire. If you want something else, the Packhorse is up the hill and thinks well of itself.", "The Eel Pot has never once been closed, Majesty. Flooded, yes. Closed, no."],
      fisher2: ["Pike, bream and eels, sire. The pike are yours by law. They seldom come up when I'm looking."],
      boatman: ["Two days down to the sea, four days back, sire. The river has opinions about which way things ought to go."],
      smoker: ["Smoked eel keeps a twelvemonth, sire. Nobody has ever waited to find out if it improves."],
      rector: ["All Hallows' has stood since before the Keep, sire. We have never mentioned it to the Keep.", "I bury the poor for nothing and the rich for a great deal, Majesty. It evens out, in this world at least."],
      warden: ["Six places in the almshouse, sire, by the founder's will, for the aged and deserving. We do what we can about the deserving."],
      bedesman: ["I pray daily for the soul of the founder, sire. He must have been a terrible man; they are very firm about it.", "A bed, a gown and a loaf, Majesty. I had less when I was working."],
      gravedigger: ["Six feet, sire, same for everybody. It's the one thing in Underwall that is.", "Trade is steady, Majesty. I don't say that hopefully."],
      ragpicker: ["One man's rubbish, sire. Generally it's another man's rubbish too, but now and then."],
      daylabourer: ["I'm hired by the day, sire. Some days nobody hires. Those are long days, but restful."],
      washer2: ["I know what every house in Underwall wears next its skin, sire. I am very widely respected."],
      gongfarmer: ["Somebody has to, sire. I've looked into who, and it's me.", "I work nights, Majesty. It was the town's idea."],
      charcoal: ["A fortnight in the woods watching a heap smoke, sire. I come home and they ask what's new."],
      beggar2: ["Alms, sire? I ask only on principle. I've begged from three kings and I keep a tally."],
      windmiller: ["The brook mill grinds when there's water, sire. I grind when there's wind. Between us Underwall eats most weeks.", "Hob Tanner says a windmill is a fad, Majesty. He has said so for twenty years."],
      yeoman: ["Sixty acres at Longacre, sire, held of the crown since my grandfather. The rent has not changed. I'd take it kindly if nobody looked into why."],
      ploughman: ["Eight oxen and one furrow, sire. They know the work better than I do; I'm there to turn them round."],
      yeoman2: ["Brook End floods one year in three, sire. The other two it only thinks about it."],
      dairymaid: ["Up before the cows, sire, and they resent it as much as I do."],
      shepherd2: ["The flock belongs to forty households, sire, and every one of them can tell its own sheep. They are all wrong, but I let it be."],
      hayward: ["I mind the hedges and impound what strays, sire. Cattle, pigs, the reeve's nephew once."],
      fieldhand: ["Sowing, weeding, reaping, sire. Then it's winter and we mend what the year broke."],
      player: ["I have played kings, sire. Never to one. I shall be giving a great deal of thought to my posture.", "Tumbling, juggling and the Fall of Man, Majesty, twice daily. The Fall of Man is the short one."],
      watch3: ["East Ward's quiet, sire. It's the lanes behind the church want watching, and they know when I'm coming."],
      gingerbread: ["Gingerbread, sire, gilded for the fair. The gilt is saffron. The saffron is marigold."],
      k: ['Are you really the king? Where is your crown?', 'My da says you killed a hundred men. Was it a hundred? Did you count?', 'Can I hold your sword? ... What about only touching it?', "You don't look like the penny.", "When I'm grown I'm going to be king. Or a pieman. I've not decided.", 'Do you have to go to bed when you are told? ... Who tells you?'],
      e: ["I've buried three kings, sire. Not personally. But I was there, and glad of the day off.", 'In my day the king was taller. Everything was.', "I remember your grandfather, sire. Dreadful man. Lovely horses.", "Speak up, Majesty. One ear's gone, and the other was never much interested."],
    },
    // disliked, and the king has brought steel: nobody says what they think
    guarded: [
      'Your Majesty. All is well. All is always well, when the king asks.',
      'God save the king. And his knights. And whoever else is listening.',
      'We are loyal subjects here, sire. I say it clearly, so your men need not ask twice.',
      'A fine reign, sire. Everyone says so. I have not heard a soul say otherwise. Not aloud.',
      'Honoured, Majesty. Deeply. You may tell by how still I am standing.',
      "I've no complaints, sire. None that will not keep until your knights have gone.",
      'Long live King Edric. I have practised that one.',
      "Your Majesty honours us. I'd say more, but I find I have forgotten how.",
      'Sire. Sers. A fine day. I have nothing to add to that.',
      'The town is content, Majesty. Ask anyone. They will all say the same; we agreed on it.',
      'Bless you, sire. There: your knights heard me say it.',
      'I am very happy, Your Majesty. Shall I say it again, slower?',
    ],
    kEsc: ['Are those real knights? Could they fight a bear? Could ONE of them fight a bear?', "That one's got a dent in his helmet. Did you do that?", "My sister says knights never smile. Make one smile.", 'Can I be a knight? I have a stick.'],
    kAlone: ['Where are your knights? Did you lose them?', "You came on your own? I'm not allowed past the well on my own.", "If you've no guards, who carries your things?"],
    kHostile: ["My da says I'm not to talk to you.", "Mam says you took our pig. Did you? It was a nice pig."],
    amb: {
      hi: ['The king!', 'God save you, sire!', 'Long live King Edric!', 'Bless you, Majesty!', "It's him! It's really him!", 'Our king, in our street!', 'Your Majesty!', 'Sire! An honour!'],
      mid: ['Sire.', 'Your Majesty.', 'Hm. The king.', 'Morning, Majesty.', 'Majesty.', "That's him, then."],
      lo: ['...him.', 'Tch.', 'Mind your purses.', 'Up the hill with you.', 'Oh, wonderful.', 'Here he comes.', 'Look busy.'],
      aloneHi: ['And all alone!', 'No guards, look!', 'How lucky we are!'], aloneLo: ['No guards today...', 'Bold of him.'],
      escHi: ['Look at the knights!', 'Real knights!'], escMid: ["That's a lot of swords."], escLo: ['Brought his bullies.', 'Hide the hens.', 'Knights. Naturally.'],
      kid: ["It's the king!", 'Where is his crown?', 'Look, look, look!', 'Is that a real sword?'],
    },
    guard: ["Gate's open and the town's quiet, Your Majesty.", 'Sire. Nothing through the gate today but carts and gossip.', "We'll have the gate ready for your return, Majesty."],
    knight: ['At your side, sire.', 'The street is clear, Your Majesty. Clear enough.', "They're staring, sire. I assume in admiration.", 'I disapprove of crowds, sire. And of markets. I mention it for completeness.'],
  };
  const WARES = TF.WARES = {
    bread: ['Fresh from the bakery ovens', [['Penny loaf', '1d'], ['Manchet, white', '2d'], ['Rye round', '½d'], ['Honey cake', '1d']]],
    meat: ['Killed Tuesday, hung since', [['Mutton, the joint', '6d'], ['Flitch of bacon', '8d'], ['Sausages, the string', '2d'], ['Marrow bones', '½d']]],
    fish: ['From the Harrow brook and the salt barrel', [['Brook trout', '2d'], ['Eels, the stick', '3d'], ['Salt herring, dozen', '4d'], ['Crayfish, quart', '1d']]],
    greens: ['Grown in the shade of the wall', [['Leeks, the bunch', '½d'], ['Onions, the rope', '1d'], ['Cabbage', '½d'], ['Apples, the peck', '2d']]],
    cheese: ['Harrow ewes, mostly', [['Green cheese', '1d'], ['Hard Harrow, year-old', '4d'], ['Butter, the pound', '2d'], ['Curds', '½d']]],
    pies: ['Hot, and no questions', [['Mutton pie', '1d'], ['Eel pie', '2d'], ['Pease pudding', '½d'], ['Pasty, contents private', '½d']]],
    eggs: ['Laid this week, more or less', [['Eggs, the dozen', '1d'], ['Hen', '3d'], ['Goose', '6d'], ['Feathers, the sack', '2d']]],
    wares: ['Needful things', [['Tallow candles, lb', '2d'], ['Beeswax taper', '3d'], ['Cooking pot', '5d'], ['Needles and thread', '1d']]],
    tavern: ["The Boar's Regret", [['Small ale, quart', '½d'], ['Strong ale, quart', '1d'], ['Pottage', '½d'], ['Bed, shared', '1d'], ['Bed, unshared', '3d']]],
    smith: ['Iron and steel, made to order', [['Horseshoes, the set', '6d'], ['Hinges, the pair', '3d'], ['Knife', '4d'], ['Arming sword', '40d'], ['Kettle helm', '30d'], ['Mail, patched by the hand', '12d']]],
    wood: ['Oak, ash and elm', [['Stool', '4d'], ['Barrel', '8d'], ['Cart wheel', '14d'], ['Coffin, plain', '20d']]],
    cloth: ['Harrow wool, woven and dyed here', [['Wool cloth, the ell', '5d'], ['Hose', '4d'], ['Hood', '3d'], ['Dyeing, blue', '2d the ell']]],
    shoes: ['Made to the foot', [['Shoes', '5d'], ['Boots', '10d'], ['Resoling', '2d']]],
    pots: ['Thrown, fired and mostly round', [['Jug', '1d'], ['Crock', '2d'], ['Pipkin', '1d']]],
    mill: ["The miller's toll", [['Grinding, the bushel', '1 part in 16'], ['Flour, the sack', '14d'], ['Bran, for pigs', '2d']]],
    apoth: ['Simples, compounds and hope', [['Treacle, the pot', '4d'], ['Powder for melancholy', '2d'], ['Oil of roses', '3d'], ['Leeches, the half-dozen', '1d']]],
    draper: ['Cloth by the ell, measured in your sight', [['Russet, the ell', '4d'], ['Harrow blue, the ell', '7d'], ['Linen, the ell', '5d'], ['Flanders scarlet, the ell', '11s']]],
    packhorse: ['The Packhorse: beds for travellers', [['Ale, quart', '1d'], ['Wine of Gascony, the pint', '3d'], ['Supper', '2d'], ['Bed, own', '4d'], ['Stabling and hay', '2d']]],
    saddle: ['Leather for horse and rider', [['Saddle, riding', '5s'], ['Bridle', '14d'], ['Girth', '6d'], ['Belt', '3d']]],
    gold: ['Fine work, and spoons', [['Silver spoon', '2s'], ['Ring, plain', '4s'], ['Spoon, straightened', '2d'], ['Seal, cut to order', '6s']]],
    candle: ['Light, of a kind', [['Tallow dips, the pound', '2d'], ['Rushlights, the dozen', '½d'], ['Wax taper', '3d']]],
    leather: ["A year in the pit", [['Sole leather, the hide', '3s'], ['Calfskin', '14d'], ['Sheepskin', '5d'], ['Offcuts, the sack', '1d']]],
    rope: ['Hemp, laid by the fathom', [['Cart rope, the fathom', '½d'], ['Well rope', '8d'], ['Halter', '1d'], ['Bell rope', '10d']]],
    eelpot: ['The Eel Pot', [['Small ale, quart', '½d'], ['Stewed eels', '1d'], ['Eel pie', '2d'], ['Floor by the fire', '½d']]],
    smoke: ['Out of the Harrow, into the smoke', [['Smoked eel, the stick', '4d'], ['Smoked bream', '2d'], ['Kippered pike', '5d']]],
    cheap: ['Bargains, while they last', [['Ribbon, the yard', '½d'], ['Pins, the paper', '1d'], ['Looking-glass, small', '4d'], ["Saint's tooth", '2s']]],
    dairy: ['Brook End butter', [['Butter, the pound', '2d'], ['Cream, the pint', '1d'], ['Buttermilk', '¼d']]],
    ginger: ['Fairings', [['Gingerbread, gilt', '1d'], ['Gingerbread, plain', '½d'], ['Honey cake', '1d'], ['Spiced ale, the cup', '½d']]],
    barber: ['One chair, many services', [['Shave', '½d'], ['Tooth, pulled', '1d'], ['Bleeding', '2d'], ['Bleeding, stopped', '3d']]],
  };
  const pick = (arr, c, salt) => arr[(Math.floor(hash(c.idx, salt) * arr.length) + c.talk) % arr.length];
  const band = t => (t >= 3 ? 'hi' : t === 2 ? 'mid' : 'lo');
  TF.line = function (c) {
    for (const f of TF.listeners.line || []) { const own = f(c); if (own) { c.talk++; return own; } }       // the game layer may answer for them (a ruling that touched this person)
    const t = TF.tier(c), n = c.talk, esc = TF.escort() | 0, hour = TF.hour(), rest = TF.day() % 7 === 0, jl = L.job[c.job]; let s;
    const tierLine = () => (c.age === 'child' ? (t === 0 ? pick(L.kHostile, c, 1) : pick(L.job.k, c, 2)) : esc > 0 && t <= 1 ? pick(L.guarded, c, 9) : pick(L[TIERS[t]], c, 3));
    const escLine = () => pick((esc > 0 ? L.escort : L.alone)[band(t)], c, 4).replace('{n}', ['no', 'one', 'two', 'three', 'four', 'five', 'six'][Math.min(6, esc)]).replace('{N}', ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][Math.min(6, esc)]).replace(/^One knights/, 'One knight');
    const hourLine = () => pick(rest ? L.hour.rest : hour < 8 && hour >= 4.5 ? L.hour.dawn : hour >= 11.5 && hour < 13.5 ? L.hour.noon : hour >= 17 && hour < 21 ? L.hour.eve : hour >= 21 || hour < 4.5 ? L.hour.night : L[TIERS[t]], c, 5);
    const jobLine = () => (jl ? pick(jl, c, 6) : tierLine());
    const k = n % 4;
    if (c.age === 'child') s = k === 1 ? pick(esc > 0 ? L.kEsc : L.kAlone, c, 7) : tierLine();
    else if (c.age === 'elder') s = k === 0 ? tierLine() : k === 1 ? escLine() : k === 2 ? pick(L.job.e, c, 8) : hourLine();
    else s = k === 0 ? tierLine() : k === 1 ? escLine() : k === 2 ? jobLine() : hourLine();
    c.talk++; return s;
  };

  /* ---------------- the card and the bubbles (plain DOM, created on demand) ---------------- */
  let layer = null, card = null, cardFor = null, cardT = 0; const bubbles = [];
  function dom() {
    if (layer) return; const st = document.createElement('style');
    st.textContent = '#tf-layer{position:fixed;inset:0;pointer-events:none;z-index:4;overflow:hidden}' +
      '.tf-b{position:absolute;transform:translate(-50%,-100%);max-width:190px;width:max-content;text-align:center;font:700 11px/1.25 "Courier New",ui-monospace,monospace;color:#2a1c10;background:#f8f4e8;border:2px solid #1b1520;padding:3px 7px;box-shadow:0 2px 0 #0b090e;white-space:normal;transition:opacity .3s}' +
      '.tf-b::after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-5px;border:4px solid transparent;border-top-color:#1b1520}' +
      '#tf-card{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);width:min(430px,94vw);box-sizing:border-box;z-index:7;font-family:"Courier New",ui-monospace,monospace;color:#2a1c10;background:#f1e6c8;border:2px solid #1b1520;box-shadow:inset 0 0 0 2px #c9b684,0 4px 0 #0b090e;padding:9px 12px 10px;display:none}' +
      '#tf-card .n{font-size:15px;font-weight:700} #tf-card .j{font-size:11px;color:#6a4a2a;margin-top:1px} #tf-card .q{font-size:13px;line-height:1.4;margin-top:7px} #tf-card .m{float:right;font-size:10px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;padding:2px 6px;border:2px solid #1b1520;color:#f1e6c8}' +
      '#tf-card table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12px} #tf-card td{padding:2px 0;border-top:1px dotted #a08a5a} #tf-card td:last-child{text-align:right;font-weight:700} #tf-card .w{font-size:11px;color:#6a4a2a;margin-top:8px;font-weight:700;text-transform:uppercase;letter-spacing:.5px}';
    document.head.appendChild(st);
    layer = document.createElement('div'); layer.id = 'tf-layer'; document.body.appendChild(layer);
    card = document.createElement('div'); card.id = 'tf-card'; document.body.appendChild(card);
    card.addEventListener('pointerdown', () => hideCard());
    const cv = document.getElementById('view'); if (cv) cv.addEventListener('pointerdown', () => { if (performance.now() - cardT > 350) hideCard(); });
  }
  const esc = s => String(s).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
  const MOODC = ['#8a2a2a', '#8a5a2a', '#6a6a5a', '#4a7a48', '#2a6a8a'];
  function hideCard() { if (card) card.style.display = 'none'; cardFor = null; }
  function showCard(name, sub, quote, mood, wares) {
    dom(); let h = (mood !== null ? '<span class="m" style="background:' + MOODC[mood] + '">' + TIERS[mood] + '</span>' : '') + '<div class="n">' + esc(name) + '</div><div class="j">' + esc(sub) + '</div><div class="q">“' + esc(quote) + '”</div>';
    if (wares) { h += '<div class="w">' + esc(wares[0]) + '</div><table>' + wares[1].map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>').join('') + '</table>'; }
    card.innerHTML = h; card.style.display = 'block'; cardT = performance.now();
  }
  function bubble(m, text, secs) {
    dom(); for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].m === m) { bubbles[i].el.remove(); bubbles.splice(i, 1); }
    while (bubbles.length >= 3) { bubbles[0].el.remove(); bubbles.shift(); }      // a street, not a shouting match
    const el = document.createElement('div'); el.className = 'tf-b'; el.textContent = text; layer.appendChild(el); bubbles.push({ m, el, t: secs || 2.6 });
  }
  function drawDom() {
    if (!api) return; const st = api.staff();
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= 1 / 60; if (b.t <= 0 || st.indexOf(b.m) < 0) { b.el.remove(); bubbles.splice(i, 1); continue; } const p = api.toScreen(b.m.x, b.m.y, b.m.z + (b.m.p.child ? 1.0 : 1.35)); b.sx = p[0]; b.sy = p[1]; b.el.style.opacity = b.t < 0.3 ? 0 : 1; }
    // no two on top of each other: a later one is lifted clear of an earlier one it would cover
    for (let i = 0; i < bubbles.length; i++) { const b = bubbles[i]; b.h = b.el.offsetHeight || 22; b.w = b.el.offsetWidth || 120; b.sx = Math.max(b.w / 2 + 4, Math.min(innerWidth - b.w / 2 - 4, b.sx)); for (let k = 0; k < 3; k++) for (let j = 0; j < i; j++) { const o = bubbles[j]; if (Math.abs(b.sx - o.sx) < (b.w + o.w) / 2 + 4 && b.sy > o.sy - o.h - 4 && b.sy - b.h < o.sy + 4) b.sy = o.sy - o.h - 6; } b.el.style.left = b.sx + 'px'; b.el.style.top = Math.max(b.h + 4, b.sy) + 'px'; }
    if (cardFor && st.indexOf(cardFor) < 0) hideCard();
  }
  TF.atWork = c => { const s = c.seg; if (!s || c.route.length) return false; if (s.at) return !!s.work || s.at.indexOf('stall:') === 0 && c.routine === 'stall' || ['forge', 'woodyard', 'cooper', 'weave', 'dye', 'cobbler', 'potter', 'millyard', 'barber', 'tavern_serve', 'bakery_front'].indexOf(s.at) >= 0; return false; };
  const HOOD = ['Do I know you? No. Well, mind the cart.', "Stranger, are you? The Regret's that way and the church is that way. It depends what you've done.", "If you're after work, ask the reeve. If you're after the king, so is everyone.", "You've a soldier's walk. We've a soldier for a king, they say. I've never seen him close.", 'Fine hood. Keep a hand on your purse in the Shambles.', "They say the king walks the town on his own. I'd know him anywhere, me."];
  function tapped(m) {
    const a = api && api.cur(); if (!a) return false; const K = api.K();
    if (typeof TownRooms !== 'undefined' && TownRooms.claimed && TownRooms.claimed()) return true;      // the tap was on a thing for sale beside this person, not on the person
    const face = () => { const dx = K.x - m.x, dy = K.y - m.y, d = Math.hypot(dx, dy) || 1; if (!m.path) { m.p.fx = dx / d; m.p.fy = dy / d; } };
    if (m.cit) {
      const c = m.cit, t = TF.tier(c), text = talkLine(c, 'tap') || (TF.hooded() ? HOOD[Math.floor(hash(c.idx, c.talk++) * HOOD.length)] : TF.line(c)), w = TF.where(c), home = VB[c.home];
      const sub = c.title + ' · ' + (c.job === 'beggar' ? 'sleeps in the tithe barn' : 'lives at ' + home.name + (home.area !== a.id ? ', ' + AREA_NAME[home.area] : '')) + ' · ' + w.act;
      face(); showCard(c.name, sub, text, t, c.wares && TF.atWork(c) ? WARES[c.wares] : null); cardFor = m;
      if (Math.hypot(K.x - m.x, K.y - m.y) > 3.2) { const dx = K.x - m.x, dy = K.y - m.y, d = Math.hypot(dx, dy); api.walkTo(m.x + dx / d * 1.3, m.y + dy / d * 1.3, m.z); }
      c.cool = 40; for (const f of TF.listeners.talk) f(c, text); return true;
    }
    if (m.esc) { showCard(m.p.name, "Knight of the king's escort", L.knight[(m.esc + (m.tk = (m.tk || 0) + 1)) % L.knight.length], null); cardFor = m; return true; }
    if (a.village && m.p.role === 'guard') { face(); showCard('Gate guard', 'Garrison of Harrow Keep · on watch', L.guard[(m.tk = (m.tk || 0) + 1) % L.guard.length], null); cardFor = m; return true; }
    return false;
  }
  // people notice the king walking by
  let reactClock = 0, lastReact = 0;
  TF.hooded = () => { const g = window.Game; return !!(g && g.S && g.S.flags && g.S.flags.incognito); };      // the king in a hood: nobody knows him
  const talkCtx = c => ({ tier: TIERS[TF.tier(c)], approval: TF.approval(), escort: TF.escort() | 0, area: c.at.area, hour: TF.hour(), day: TF.day(), hooded: TF.hooded(), job: c.job, child: c.age === 'child', work: TF.atWork(c) });
  const talkLine = (c, kind) => { try { if (typeof Talk !== 'undefined' && Talk && Talk.line) { const t = Talk.line(c, Object.assign({ kind }, talkCtx(c))); if (t && typeof t === 'string') return t; } } catch (e) { } return null; };
  TF.talkCtx = talkCtx; TF.bubble = (m, text, secs) => bubble(m, text, secs);
  function react(dt) {
    if (TF.hooded()) return;
    reactClock -= dt; lastReact += dt; if (reactClock > 0) return; reactClock = 0.25; if (!api) return; const a = api.cur(); if (!a || !a.village || lastReact < 2.2 || bubbles.length >= 3) return;
    const K = api.K(), esc = TF.escort() | 0; let best = null, bd = 2.3;
    for (const m of api.staff()) { const c = m.cit; if (!c || c.cool > 0) continue; const d = Math.hypot(m.x - K.x, m.y - K.y); if (d < bd) { bd = d; best = m; } }
    if (!best) return; const c = best.cit, t = TF.tier(c), A = L.amb, r = hash(c.idx, Math.floor(lastReact * 10) + c.talk); let pool;
    if (c.age === 'child') pool = A.kid; else if (t >= 3) pool = r < 0.35 ? (esc ? A.escHi : A.aloneHi) : A.hi; else if (t === 2) pool = r < 0.3 && esc ? A.escMid : A.mid; else pool = r < 0.4 ? (esc ? A.escLo : A.aloneLo) : A.lo;
    c.cool = 50 + r * 40; lastReact = 0; bubble(best, talkLine(c, 'passing') || pool[Math.floor(hash(c.idx + 5, c.talk + TF.day()) * pool.length)], 2.6);
    if (!best.path) { const dx = K.x - best.x, dy = K.y - best.y, d = Math.hypot(dx, dy) || 1; if (t <= 0 && c.age !== 'child') { best.p.fx = -dx / d; best.p.fy = -dy / d; } else { best.p.fx = dx / d; best.p.fy = dy / d; } if (t >= 3 && c.age !== 'child') { best.p.sit = true; c.busy = 1.1; } }     // a bent knee for a liked king, a turned back for a hated one
  }

  /* ---------------- wiring ---------------- */
  generate();
  for (const c of TF.list) { c.at = { area: c.area, x: VB[c.home].door[0], y: VB[c.home].door[1], in: true, place: c.home }; c.route = []; }
  Castle.on('update', tick);
  Castle.on('draw', drawDom);
  Castle.on('enter', a => {
    api = Castle.api; curId = a.id;
    if (keep && keep.id === a.id) { const K = api.K(), n = api.nearest(keep.x, keep.y, keep.z, 1.5); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; K.p.z = n[2]; } } keep = null;
    if (lastHour === null) placeAll(); else fill();
    hideCard(); for (const b of bubbles) b.el.remove(); bubbles.length = 0;
  });
  Castle.on('tapPerson', tapped);
  TF.setHour = h => { TF.own.hour = ((h % 24) + 24) % 24; }; TF.setDay = d => { TF.own.day = d; }; TF.setApproval = n => { TF.own.approval = Math.max(0, Math.min(100, n)); }; TF.setEscort = n => { TF.own.escort = Math.max(0, n | 0); };
  TF.refresh = placeAll; TF.planFor = planFor; TF.resolve = (c, h, d) => resolve(c, segAt(c, h, d || TF.day()), d || TF.day());
})();
