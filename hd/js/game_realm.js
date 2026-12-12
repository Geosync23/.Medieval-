'use strict';
/*
 * The realm: the kingdom simulation (docs/DESIGN.md, section 17).  Global `Realm`.  Needs game.js; everything else
 * (GameUI, GameData, Advisor, Townfolk, Village, Castle) is optional and guarded, so the model also runs headless
 * (tools/realm-check.js).
 *
 * The story of the thirty-one days is fixed.  This is where the player's own hand shows: in the town's visible
 * state, in Approval, in the strength and heart of the Host, and in what people say.  It never changes the plot.
 *
 * THE MODEL   six levels of the town, each 0..100, kept in Game.S.realm.lv (so they are fx keys for any case):
 *     bread   the granary, the mill and the harvest        health  wells, fever, the wounded
 *     trade   the purse of the town (the League's blockade) order   the watch, the roads, the peace of the streets
 *     spirit  the town's heart: faith, hope, grief          wall    the wall, the armouries and the Host's readiness
 *   Realm.night() moves them once a night from named causes: the granary, the blockade tightening week by week,
 *   refugees, the standing orders, finished works, people posted to tasks, the battles, rulings at court (estate
 *   and granary fx echo into the levels in game.js), events attended, rides, and chance.  The levels in turn pull
 *   the four estates (so Approval), the weekly tax, and Game.host() / Game.combat().
 *
 * THE API
 *   Realm.night()            advance one night (Game.endDay calls it).  Returns one line for the bedtime summary.
 *   Realm.report()           the morning lines, in the Chamberlain's voice (the Queen's after day 28): array of strings
 *   Realm.reportData()       the same as data: { day, who, moved: {level: delta}, why: {level: [[cause, amount]]}, stories, good, decision }
 *   Realm.look()             how the town should look (contract below).   Realm.on('change', fn)
 *   Realm.say(kind)          a line for a citizen: kind is a job ('baker'), a district id, or nothing.  null if none.
 *   Realm.host()             = Game.host(): { men, levy, trained, strength, morale, note }
 *   Realm.cases(day)         realm cases due at court that day, in GameData format.  They are also registered in
 *                            GameData.C and put on Game.S.queue, so the existing docket builder needs no change.
 *   Realm.level(k), Realm.levels(), Realm.word(k)      a level, all of them, and its word ('thin', 'sound'...)
 *   Realm.WORKS / ORDERS / POSTS / DISTRICTS / CRISES   the data
 *   Realm.canBuild(id), Realm.build(id), Realm.halt(id), Realm.resume(id)
 *   Realm.setOrder(id, n), Realm.orderWait(id)          standing orders (three days between changes)
 *   Realm.post(id), Realm.recall(id)                    stewardship: put a named person to a task for a few days
 *   Realm.pending()          the matter that wants the king's word today, or null;  Realm.decide(i) answers it
 *   Realm.act({ start, free, halt, boost, order: [id, n], refugees, gang })     what a case option's `realm` may carry
 *   Realm.open() = Realm.sheet()    the ledger: the town as a picture.  Realm.district(id), .works(), .orders(), .people()
 *   Realm.draw(canvas, t)    paint the panorama (also used by tools)
 *   Realm.taxFactor()        the multiplier on the week's taxes (the tax order and the town's trade)
 *   Realm.unlocked(what)     'ledger' day 3, 'works' day 4, 'orders' day 5, 'crises' day 5, 'posts' day 8
 *
 * FLAGS published in Game.S.flags every night (true or absent), for cases and events to read with `when`:
 *   realm_hungry (bread < 30)   realm_fed (bread >= 70)      realm_fever (a fever is in the town)  realm_sick (health < 30)
 *   realm_poor (trade < 30)     realm_rich (trade >= 70)     realm_unruly (order < 30)             realm_quiet (order >= 70)
 *   realm_low (spirit < 30)     realm_glad (spirit >= 70)    realm_breached (wall < 30)            realm_ready (wall >= 70)
 *   realm_thriving (mean >= 66, none under 45)   realm_failing (mean < 38, or two levels under 25)
 *   realm_refugees (many Fen folk below the wall)   realm_levy (the levy is called up)   realm_dole, realm_curfew
 *   work_<id> (that work is finished: work_loft, work_wheel, work_conduit, work_infirmary, work_gate, work_hall,
 *   work_watch, work_school, work_bridge, work_charter, work_beacon, work_row, work_forge)
 *
 * THE LOOK CONTRACT: Realm.look() returns a new plain object.  Everything is derived, nothing is stored.
 *   stalls    0..1   share of market stalls that are set up at all (trade)
 *   goods     0..1   how full the stalls, the bakery shelves and the tithe barn are (bread and the granary)
 *   crowd     0..1   how many people are out of doors beyond their routines (spirit, trade; less under curfew or fever)
 *   sick      0..1   share of houses with a sick-house mark (a red cross on the door), worst in quay and church lanes
 *   fever     bool   a fever is running: shutters closed, straw burned in the street
 *   beggars   0..1   beggars at the market cross and the church door (bread and trade low, less with the dole)
 *   queue     0..1   the queue at the dole table by the tithe barn (0 when there is no dole)
 *   guards    0..1   patrols of the watch in the streets
 *   lamps     0..1   street lamps lit at dusk and night (1 only when the watch-house is built)
 *   curfew    0|1|2  none, lamps-out at ten, dusk curfew (streets empty after the hour)
 *   banners   'none' | 'plain' | 'festive' | 'mourning'    bunting and flags; mourning black after day 28
 *   smoke     0..1   chimneys and forges alight
 *   refugees  0..1   Fen folk below the wall: tents on the Fair Green (and along the quay above 0.5)
 *   housed    bool   Fen Row is built: huts instead of tents
 *   repair    0..1   visible damage to the wall, the East Gate and the roofs (0 sound, 1 breached)
 *   levy      0..1   townsmen drilling with spears on the Fair Green
 *   mood      'low' | 'plain' | 'high'
 *   works     { id: { state: 'none' | 'building' | 'halted' | 'done', district, name, progress: 0..1 } }
 *             building / halted = scaffolding and stacked timber; done = the finished thing.  Districts (town area ids):
 *               loft     mill      a loft on the tithe barn              wheel     mill      a second wheel on the mill
 *               conduit  market    a stone conduit and trough by the cross   hall  market    a roofed market hall
 *               infirmary highst   a sick-house beside the apothecary    gate      highst    the East Gate and bars mended, hoarded
 *               watch    smithrow  a watch-house, and lamps on posts in every street
 *               forge    smithrow  a second forge and an arms rack
 *               bridge   quay      a timber bridge over the Harrow       school    church    a school in the almshouse (a bell, slates)
 *               beacon   church    an iron fire-basket on All Hallows tower   charter green  a charter post and booths; fair days
 *               row      green     Fen Row: a row of huts for the Fen folk
 *   posted    [{ who, district, task }]   named people at work in the town today (they could be shown there)
 *   districts { market|smithrow|mill|highst|quay|church|green: { state: -1..1, note } }   how each fares, for a tint or a word
 */
const Realm = (function () {
  const G = Game, clamp = (v, a, b) => v < a ? a : v > b ? b : v, LV = ['bread', 'health', 'trade', 'order', 'spirit', 'wall'];
  const NAME = { bread: 'Bread', health: 'Health', trade: 'Trade', order: 'Order', spirit: 'Heart', wall: 'Wall & Host' };
  const WORDS = { bread: ['famine', 'hungry', 'thin', 'fed', 'full barns'], health: ['pestilent', 'sickly', 'coughing', 'hale', 'thriving'], trade: ['dead', 'pinched', 'slow', 'busy', 'rich'], order: ['lawless', 'unruly', 'uneasy', 'quiet', 'at peace'], spirit: ['despairing', 'low', 'steady', 'glad', 'singing'], wall: ['breached', 'weak', 'serviceable', 'ready', 'formidable'] };
  const subs = {}, emit = e => { for (const f of subs[e] || []) try { f(); } catch (er) { console.error(er); } };
  const S = () => G.S;

  const DISTRICTS = {
    market: { n: 'Market Square', lv: ['trade', 'bread'], what: 'the stalls round the cross, the bakery and the Boar\'s Regret' },
    smithrow: { n: 'Smith\'s Row', lv: ['wall', 'order'], what: 'the smithy, the carpenters and weavers, the oak and the stocks' },
    mill: { n: 'Mill Lane', lv: ['bread'], what: 'the tithe barn, the mill on the brook, the orchard and the wheat strips' },
    highst: { n: 'High Street', lv: ['order', 'health'], what: 'the Guildhall, the apothecary, the Packhorse and the East Gate' },
    quay: { n: 'The Quay', lv: ['trade'], what: 'Tanners\' Row, the wool warehouse, the boats and the Eel Pot' },
    church: { n: 'All Hallows', lv: ['spirit', 'health'], what: 'the church, the almshouse and the back lanes' },
    green: { n: 'Fair Green', lv: ['spirit'], what: 'the maypole and the butts, the windmill and the farms' },
  };

  /* ---------------- works: a cost, a time, a place where it stands, and a lasting effect ---------------- */
  const WORKS = {
    loft: { n: 'A loft on the tithe barn', d: 'mill', c: 110, t: 3, fx: { bread: 0.9 }, say: 'Grain kept off the floor keeps. Less to the rats, more to the winter.', done: 'The loft is on the tithe barn. The rats have been told, and are taking it badly.' },
    conduit: { n: 'The conduit and trough', d: 'market', c: 150, t: 4, fx: { health: 1.3 }, say: 'Clean water from the hill to the market cross, in stone. Fewer fevers; and a bucket near every fire.', done: 'Water runs at the market cross. Half the town came to watch it do so, as if it might stop.' },
    watch: { n: 'A watch-house and street lamps', d: 'smithrow', c: 130, t: 3, fx: { order: 1.3 }, say: 'A lit street is an honest street. The watch gets a roof, and Underwall gets lamps.', done: 'The lamps were lit for the first time last night. People walked out simply to be seen under them.' },
    wheel: { n: 'A second mill wheel', d: 'mill', c: 140, t: 4, fx: { bread: 1.1 }, say: 'Hob Tanner grinds for the town on one wheel. Two would grind for the Host as well.', done: 'The second wheel is turning. Hob Tanner calls it "the King\'s wheel" and charges the same for both.' },
    gate: { n: 'Mend the East Gate and the bars', d: 'highst', c: 160, t: 4, fx: { wall: 0.9 }, once: { wall: 8 }, say: 'Forty years of peace is forty years of nobody oiling a hinge. Timber, iron, and a hoarding over the arch.', done: 'The East Gate shuts. It has not properly shut since your grandfather, and makes a noise about it.' },
    hall: { n: 'A roof for the market', d: 'market', c: 200, t: 5, fx: { trade: 1.5 }, say: 'A market hall on oak posts: trade in the rain, trade in the dusk, and a loft the guilds will pay to sit in.', done: 'The market hall has its roof. It rained to celebrate, and nobody went home.' },
    infirmary: { n: 'A sick-house by the apothecary', d: 'highst', c: 170, t: 4, fx: { health: 0.9 }, say: 'Twelve beds, clean straw, and Master Reed to tell everyone to rest. A fever ends sooner, and fewer of the wounded die of the cart home.', done: 'The sick-house is open. Master Reed has prescribed rest to the builders.' },
    forge: { n: 'A second forge', d: 'smithrow', c: 150, t: 4, fx: { wall: 1.0 }, say: 'Spearheads, strap ends, arrowheads by the barrel. The Host will go out better armed than it came home.', done: 'The second forge is lit on Smith\'s Row. The Row has not slept since, and neither has anyone downwind.' },
    row: { n: 'Fen Row: huts for the Fen folk', d: 'green', c: 110, t: 3, from: 6, fx: { spirit: 0.4 }, say: 'They are in tents on the Fair Green. Wattle, thatch and a door each, and they stop being a camp and start being a street.', done: 'Fen Row has eleven doors, and every one has been swept twice. Somebody has planted beans.' },
    bridge: { n: 'A bridge at the quay', d: 'quay', c: 220, t: 5, fx: { trade: 1.0, bread: 0.5 }, say: 'Timber over the Harrow below the weir: the south farms come to market dry-shod, and the League\'s toll-men have one more road to watch.', done: 'The bridge is open. The ferryman has been made its keeper, which is cheaper than his grief.' },
    school: { n: 'A school in the almshouse', d: 'church', c: 90, t: 3, from: 8, fx: { spirit: 0.8, order: 0.3 }, say: 'A bell, slates, and Brother Oswin\'s least patient clerk. Children who can read a number can refuse to be one.', done: 'The school has a bell. Eleven children came the first morning, and nineteen the second.' },
    charter: { n: 'A fair-day charter', d: 'green', c: 80, t: 2, from: 8, fx: {}, say: 'Every market day a chartered fair on the Green, free of toll to all comers. War or no war, people will come to a fair.', done: 'The charter is cried on the Fair Green and nailed to a post. A man is already selling ribbons under it.' },
    beacon: { n: 'A beacon on All Hallows', d: 'church', c: 100, t: 3, from: 8, fx: { wall: 0.6, order: 0.3 }, say: 'A fire-basket on the tower. The farms get an hour\'s warning, and the Host is never caught at dinner.', done: 'The beacon stands on the tower. Father Anselm has blessed it and asked, mildly, that it never be lit.' },
  };

  /* ---------------- standing orders: three settings each, a trade-off, three days between changes ---------------- */
  const ORDERS = {
    dole: { n: 'The bread dole', o: ['No dole', 'Bread for the poor', 'Bread for all comers'], say: ['The granary is for the siege, and the poor shift as they can.', 'A loaf a day at the tithe barn for those who have none. The granary feels it.', 'Nobody in Underwall goes hungry. The granary empties a good deal faster, and the bakers sell less.'],
      fx: [{}, { bread: 0.8, spirit: 0.4, order: 0.3 }, { bread: 1.6, spirit: 0.8, order: 0.5, trade: -0.4 }], gran: [0, 0.06, 0.14] },
    tax: { n: 'The level of the tax', o: ['Light', 'Customary', 'Heavy'], say: ['A third less at the week\'s end. The town breathes and spends.', 'What your father took.', 'A third more at the week\'s end. The town pays it, and remembers.'],
      fx: [{ trade: 0.7, spirit: 0.5 }, {}, { trade: -0.9, spirit: -0.8, order: -0.3 }], tax: [0.7, 1, 1.35] },
    tolls: { n: 'The market tolls', o: ['An open market', 'Customary tolls', 'High tolls'], say: ['No toll at gate or stall. Carts come that would have gone elsewhere; the treasury gets nothing.', 'A penny a cart, a farthing a stall: a few crowns a day.', 'Threepence a cart. A dozen crowns a day, and fewer carts every week.'],
      fx: [{ trade: 0.8 }, {}, { trade: -1.1, spirit: -0.2 }], coin: [0, 5, 13] },
    watch: { n: 'The strength of the watch', o: ['Thin', 'As usual', 'Doubled'], say: ['Six men and a dog. It saves three crowns a day and the streets know it.', 'Twelve men on two watches.', 'Twenty-four, in pairs, day and night. Seven crowns a day, and people lower their voices.'],
      fx: [{ order: -1.2 }, {}, { order: 1.5, spirit: -0.3 }], coin: [3, 0, -7] },
    levy: { n: 'The call-up of the levy', o: ['Stood down', 'One man in ten', 'One man in five'], say: ['Every hand at its own work.', 'Seventy townsmen drill on the Green and march with the Host. Their fields and benches miss them.', 'A hundred and fifty. The harvest and the workshops go short, the works go slower, and wives count the days.'],
      fx: [{}, { bread: -0.5, trade: -0.3, wall: 0.4, spirit: -0.2 }, { bread: -1.2, trade: -0.8, wall: 0.8, spirit: -0.6 }], men: [0, 70, 150] },
    curfew: { n: 'The curfew', o: ['None', 'Lamps out at ten', 'Indoors by dusk'], say: ['The town keeps its own hours.', 'The Regret shuts at ten and the streets clear.', 'Nobody abroad after dusk without a token. Very quiet. The alewives are not grateful, and a fever spreads slower.'],
      fx: [{}, { order: 0.6, spirit: -0.3, trade: -0.2 }, { order: 1.4, spirit: -0.9, trade: -0.8, health: 0.2 }] },
  };

  /* ---------------- stewardship: a named person, a task, a few days, a small story at the end ---------------- */
  const POSTS = {
    wat_levy: { who: 'Ser Wat Dunmore', task: 'drill the levy on the Green', d: 'green', t: 3, need: R => R.ord.levy > 0, why: 'only when the levy is called', fx: { wall: 0.5 }, train: 0.3, out: ['Ser Wat reports that the levy can now turn left. "All of them, sire. At once. I was as surprised as you."', 'Ser Wat has taught seventy bakers and weavers to hold a line by standing in front of it and not moving. They found they could not move him, and took the point.'] },
    anselm_sick: { who: 'Father Anselm', task: 'sit with the sick in the back lanes', d: 'church', t: 3, fx: { health: 1.5, spirit: 0.4 }, heal: 1, out: ['Father Anselm comes home grey with tiredness and says only that broth does more than Latin, and that he has given a good deal of both.', 'Father Anselm has been three days in the back lanes. He has learned eleven names nobody at court knew, and will not let you forget one.'] },
    reed_wells: { who: 'Master Lorcan Reed', task: 'go round the wells and middens', d: 'highst', t: 3, fx: { health: 1.2 }, wells: 1, out: ['Master Reed has condemned two wells and a pie. He prescribes the town boiled water, rest, and not doing that again.', 'Master Reed has walked every lane with a long stick and a short temper. The tanners have moved their pits ten yards. He wanted twenty.'] },
    bryn_watch: { who: 'Ser Bryn Oakes', task: 'take the watch in hand', d: 'smithrow', t: 3, fx: { order: 1.6 }, out: ['Ser Bryn hands back the watch. "They\'ll do," he says, which from him is a triumph with trumpets.', 'Ser Bryn has had the watch up at four for three days. Two have resigned. The rest have started standing like soldiers, and the cutpurses have noticed.'] },
    gault_tolls: { who: 'Ser Humphrey Gault', task: 'audit the toll-men', d: 'market', t: 3, fx: { trade: -0.4 }, coin: 1, out: ['Ser Humphrey has found the toll-men honest to within a tolerance he describes as "theft". The difference is in the treasury. So is one of the toll-men\'s hats, as a caution.', 'Ser Humphrey has counted every cart for three days from a stool by the gate. The carters now pay exactly, in silence, as men pay at a funeral.'] },
    brask_kitchen: { who: 'Mistress Hilde Brask', task: 'keep a soup pot at the gate', d: 'market', t: 3, fx: { bread: 1.2, spirit: 0.6 }, gran: 0.05, out: ['Mistress Brask has fed two hundred a day at the gate, and has views on the town\'s carrots which she wishes passed on.', 'Mistress Brask\'s pot never emptied. She will not say what was in it by the third day; the town says it was the best yet.'] },
    garrick_arms: { who: 'Hale Garrick', task: 'mend the town\'s arms on Smith\'s Row', d: 'smithrow', t: 3, fx: { wall: 1.5 }, out: ['Hale Garrick has put an edge on everything in Underwall that will take one, and several things that should not have one. The levy\'s spears no longer rattle.', 'Hale Garrick and the town smith did not speak for a day and have not stopped since. Four hundred spearheads, and a new kind of rivet they are both claiming.'] },
    crowe_hoard: { who: 'Lady Sabine Crowe', task: 'find who is hoarding, and who is listening', d: 'quay', t: 3, fx: { order: 0.6, trade: 0.8 }, out: ['Lady Crowe lays three names on your table and a key to a warehouse. The grain is on the market by noon. She does not say how she came by the key.', 'Lady Crowe reports a clerk on the quay who writes very small and posts his letters east. She has left him where he is. "He now tells them what I like," she says.'] },
    queen_fen: { who: 'Queen Elinor', task: 'go among the Fen folk', d: 'green', t: 2, fx: { spirit: 1.3, order: 0.3 }, out: ['The Queen comes home with mud to the knee and a list: blankets, a midwife, and somebody to write letters. She has already sent for all three.', 'The Queen sat two days on an upturned bucket among the Fen folk and let them talk. They have stopped calling her "the Aurenne lady".'] },
    pip_market: { who: 'Pip', task: 'play the fool in the market', d: 'market', t: 2, fx: { spirit: 1.5, trade: 0.3 }, out: ['Pip has a new song about a king who counts nothing and loses nothing. The market has it by heart. So, by now, has Drossen\'s clerk on the quay.', 'Pip juggled four loaves at the cross and dropped none. He says it is the first time bread has gone up in Underwall and come down again the same day.'] },
    oswin_count: { who: 'Brother Tam Oswin', task: 'count the stores to the last sack', d: 'mill', t: 2, fx: {}, count: 1, out: ['Brother Oswin has counted the tithe barn twice and found a week of barley entered as "sundries" since your brother\'s time. It is entered properly now.', 'Brother Oswin\'s count agrees with the steward\'s to within one sack, which each believes the other ate.'] },
    joss_plots: { who: 'Joss Harrow', task: 'dig the commons for beans and kale', d: 'green', t: 4, fx: { spirit: 0.2 }, crop: 1, out: ['Joss Harrow has every idle hand in Underwall digging. He says a bean does not know there is a war on, and comes up regardless.', 'The common plots are green from the Green to the brook. Joss has put a scarecrow in Drossen colours over them. It is thought very like.'] },
  };

  /* ---------------- state ---------------- */
  function R() {
    const s = S(); if (!s.realm) s.realm = { lv: { bread: 60, health: 62, trade: 58, order: 60, spirit: 58, wall: 52 }, levy: 0, trained: 0 };
    const r = s.realm; if (r.v !== 2) { r.v = 2; r.seed = r.seed || ((Math.random() * 2147483646) | 0) + 1; r.works = r.works || {}; r.ord = Object.assign({ dole: 0, tax: 1, tolls: 1, watch: 1, levy: 0, curfew: 0 }, r.ord || {}); r.ordDay = r.ordDay || {}; r.posts = r.posts || []; r.rested = r.rested || {};
      r.rf = r.rf || 0; r.fever = r.fever || 0; r.gacc = r.gacc || 0; r.pend = r.pend || null; r.did = r.did || {}; r.fl = r.fl || {}; r.hist = r.hist || []; r.last = r.last || null; r.told = r.told || {}; r.gang = r.gang || 0; r.news = r.news || []; }
    return r;
  }
  const rnd = () => { const r = R(); r.seed = (r.seed * 16807) % 2147483647; return r.seed / 2147483647; };
  const pick = a => a[Math.floor(rnd() * a.length) % a.length];
  const level = k => R().lv[k], mean = () => { const l = R().lv; return (l.bread + l.health + l.trade + l.order + l.spirit) / 5; };
  const word = k => WORDS[k][clamp(Math.floor(level(k) / 20), 0, 4)];
  const gone = () => { const s = S(), f = s.flags; return !!(f.ambrose_fell || f.ambrose_dead || s.day > 28 || (s.day === 28 && f.battle4)); };
  const UNLOCK = { ledger: 3, works: 4, orders: 5, crises: 5, posts: 8 };
  const unlocked = k => S().day >= UNLOCK[k];
  const wst = id => (R().works[id] || {}).st || 'none', built = id => wst(id) === 'done';
  const slots = () => 1 + (S().day >= 9 || R().gang ? 1 : 0);
  const building = () => Object.keys(R().works).filter(id => R().works[id].st === 'building');
  const week = () => Math.ceil(S().day / 7);
  const blockade = () => { const f = S().flags; let b = clamp(week() - 1, 0, 3); if (f.saltmere_turned || f.ally_saltmere || f.harbour_free) b *= 0.45; if (f.battle4_won) b = 0; return b; };

  /* ---------------- deeds ---------------- */
  function canBuild(id) {
    const w = WORKS[id], r = R(), s = S(); if (!w) return 'no such work'; if (!unlocked('works')) return 'not yet';
    if (wst(id) === 'done') return 'built'; if (wst(id) === 'building') return 'under way'; if (wst(id) === 'halted') return null;
    if (w.from && s.day < w.from) return 'not before day ' + w.from; if (building().length >= slots()) return slots() > 1 ? 'both gangs are busy' : 'the one gang of masons is busy';
    if (s.treasury < w.c) return 'the treasury has not ' + w.c + ' crowns'; return null;
  }
  function build(id, free) {
    const w = WORKS[id], r = R(), s = S(); if (wst(id) === 'halted') return resume(id);
    if (!free && canBuild(id)) return false; if (!w || built(id) || wst(id) === 'building') return false;
    if (!free) s.treasury = Math.max(0, s.treasury - w.c); r.works[id] = { st: 'building', left: w.t, day: s.day }; G.save(); emit('change'); return true;
  }
  function halt(id) { const o = R().works[id]; if (!o || o.st !== 'building') return false; o.st = 'halted'; G.save(); emit('change'); return true; }
  function resume(id) { const o = R().works[id]; if (!o || o.st !== 'halted' || building().length >= slots()) return false; o.st = 'building'; G.save(); emit('change'); return true; }
  const orderWait = id => { const d = R().ordDay[id]; return d ? Math.max(0, d + 3 - S().day) : 0; };
  function setOrder(id, n, force) {
    const r = R(); if (!ORDERS[id] || n < 0 || n > 2 || r.ord[id] === n) return false; if (!force && (!unlocked('orders') || orderWait(id))) return false;
    r.ord[id] = n; r.ordDay[id] = S().day; G.save(); emit('change'); return true;
  }
  const postOf = id => R().posts.find(p => p.id === id);
  function canPost(id) {
    const p = POSTS[id], r = R(), s = S(); if (!p) return 'no such task'; if (!unlocked('posts')) return 'not yet'; if (postOf(id)) return 'at it now';
    if (r.posts.length >= 2) return 'two are out already'; if (r.posts.some(q => POSTS[q.id].who === p.who)) return 'busy';
    if (r.rested[id] && s.day - r.rested[id] < 4) return 'needs a few days at their own work'; if (p.need && !p.need(r)) return p.why;
    if (p.who === 'Ser Bryn Oakes' && s.flags.bryn_fell) return 'he is gone'; return null;
  }
  function post(id) { if (canPost(id)) return false; R().posts.push({ id, left: POSTS[id].t, day: S().day }); G.save(); emit('change'); return true; }
  function recall(id) { const r = R(), i = r.posts.findIndex(p => p.id === id); if (i < 0) return false; r.posts.splice(i, 1); r.rested[id] = S().day; G.save(); emit('change'); return true; }
  // what a case option's `realm` may carry
  function act(a) {
    const r = R(); if (!a) return;
    if (a.start) build(a.start, a.free !== false); if (a.halt) halt(a.halt === true ? building()[0] : a.halt);
    if (a.boost) { const id = a.boost === true ? building()[0] : a.boost, o = r.works[id]; if (o && o.st !== 'done') o.left = Math.max(0.5, o.left - (a.days || 1)); }
    if (a.slow) { const id = a.slow === true ? building()[0] : a.slow, o = r.works[id]; if (o && o.st !== 'done') o.left += a.days || 1; }
    if (a.order) setOrder(a.order[0], a.order[1], true); if (a.refugees) r.rf = clamp(r.rf + a.refugees, 0, 1); if (a.gang) r.gang = 1;
    if (a.fever !== undefined) r.fever = Math.max(0, a.fever); if (a.levy) r.levy = clamp(r.levy + a.levy, 0, 200); if (a.gran) r.gacc += a.gran;
    emit('change');
  }
  function taxFactor() { const r = R(); return ORDERS.tax.tax[r.ord.tax] * (0.7 + r.lv.trade / 166); }

  /* ---------------- chance: small stories of weather and luck ---------------- */
  const CHANCE = [
    { t: 'It rained on the hills for a night and the brook came up: the mill ground till dawn.', fx: { bread: 3 }, good: 1 },
    { t: 'A hard frost took the late beans on the south strips.', fx: { bread: -3 } },
    { t: 'The boats came in low in the water. Eels, bream, and a pike the fishmonger has named.', fx: { bread: 3, trade: 1 }, good: 1 },
    { t: 'A week of wet has the back lanes coughing.', fx: { health: -3 } },
    { t: 'A clear cold night. The herb-wife says cold kills what broth cannot.', fx: { health: 2 }, good: 1 },
    { t: 'Three Aurenne wool carts came in by the west road, where the League keeps no toll-men yet.', fx: { trade: 4 }, good: 1, when: () => blockade() > 0 },
    { t: 'The League\'s toll-men seized a salt cart at the ford and gave a receipt for it.', fx: { trade: -3, spirit: -1 }, when: () => blockade() > 0 },
    { t: 'There was a fight outside the Boar\'s Regret about whose son had gone for a soldier. Both have.', fx: { order: -3 } },
    { t: 'Somebody has chalked "HARROWMARK COUNTS NOBODY" on the Guildhall. The watch cannot find who. The watch is not looking very hard.', fx: { spirit: 3 }, good: 1, when: () => S().day >= 4 },
    { t: 'A fox got among the poulterer\'s hens, and the whole of Mill Lane got among the fox.', fx: { order: -1, spirit: 1 } },
    { t: 'The children of Tanners\' Row held a siege of the tan-yard wall. The defenders won. Nobody will say who was Drossen.', fx: { spirit: 2 }, good: 1, when: () => S().day >= 8 },
    { t: 'The cracked bell of All Hallows was rung by mistake at three in the morning. Half the town stood to arms. It was rather a good turn-out.', fx: { wall: 2, spirit: -1 }, when: () => S().day >= 6 },
    { t: 'A pedlar came through with needles, ballads and news from Aurenne, and sold out of all three.', fx: { trade: 2, spirit: 1 }, good: 1 },
    { t: 'Grey rumours from the east: another town counted. People were quiet at the well this morning.', fx: { spirit: -3 }, when: () => S().day >= 3 && !S().flags.battle4_won },
  ];

  /* ---------------- crises and windfalls: one matter a morning, at most, wanting the king's word ---------------- */
  // { id, title, text, when(r, s), w (weight), opts: [{ t, note, fx, realm, later, cost, out }], def: the option Ambrose takes if the king does not }
  const CRISES = [
    { id: 'fever', d: 'quay', title: 'Fever on Tanners\' Row', w: 0, text: 'Four houses on Tanners\' Row have the shaking fever, and a fifth this morning. Master Reed says it comes of the water and will go through the Row like a rumour unless it is stopped; the herb-wife says it comes of the air and will go through anyway.',
      opts: [{ t: 'Shut the Row\'s well, cart water from the hill, and pay for it.', note: '40 crowns', cost: 40, fx: { health: 4, spirit: 1 }, realm: { fever: 2 }, out: 'The water carts go down the Row twice a day. People complain of the walk to them, which is how you know they are well enough to complain.' },
        { t: 'Chalk the doors and keep the Row to itself until it passes.', fx: { order: 2, spirit: -4, trade: -2 }, realm: { fever: 3 }, later: [{ in: 3, id: 'r_fever' }], out: 'Crosses on five doors by noon. The Row goes quiet behind them. Bread is left on the sills, by neighbours who knock and run.' },
        { t: 'It is a fever. Towns have them. Let it run.', fx: { health: -3 }, realm: { fever: 6 }, later: [{ in: 3, id: 'r_fever' }], out: 'It runs.' }], def: 2 },
    { id: 'fire', d: 'smithrow', title: 'Fire on Smith\'s Row', text: 'A spark from the cooper\'s got into the thatch next door a little after midnight. The Row had it out by two with buckets from the brook, and lost the cooper\'s shop, a weaver\'s loft and most of a woodyard doing it.', w: 3, when: (r, s) => s.day >= 6,
      opts: [{ t: 'The Crown rebuilds what burned. Timber from the king\'s wood.', note: '60 crowns', cost: 60, fx: { trade: 3, spirit: 3 }, out: 'The cooper is at work under a sailcloth by evening. He has begun, he says, with a bucket.' },
        { t: 'Thatch comes off every roof within ten yards of a forge. Tiles, at the owners\' cost.', fx: { order: 2, trade: -3, spirit: -2 }, out: 'The Row grumbles and tiles. It will not burn twice, and it will not thank you once.' },
        { t: 'The Row has a guild. Let the guild look after its own.', fx: { trade: -4, spirit: -2 }, later: [{ in: 4, id: 'r_fire' }], out: 'The guild looks after its own, slowly, by subscription. The cooper is entered third on the list.' }], def: 2 },
    { id: 'rats', d: 'mill', title: 'Rats in the tithe barn', text: 'The barn-keeper has found the back bay of the tithe barn alive with rats: a week of barley spoiled, and they have only started.', w: 3, when: (r, s) => !built('loft') && s.granary > 2,
      opts: [{ t: 'Hire the rat-catcher and his terriers for the week.', note: '15 crowns', cost: 15, fx: { bread: 1 }, out: 'The rat-catcher brings four terriers and a ferret called Osric. By Friday the bay is quiet and Osric is fat.' },
        { t: 'Turn the levy and every boy in town loose in there with sticks.', fx: { spirit: 2, bread: -2, order: -1 }, out: 'It is the best afternoon Underwall\'s boys have had this year. They account for most of the rats and a fair part of the barley.' },
        { t: 'Move the good grain and let them have the back bay.', fx: { granary: -1 }, out: 'A week of barley is written off. The barn-keeper stuffs the holes with tar and hope.' }], def: 2 },
    { id: 'wave', d: 'green', title: 'Forty more from the Fen', text: 'Forty more of the Fen folk came over the east bridge in the night, most of them women and old men, some with a mark on the hand. They are sitting on the Fair Green in the rain. They have not asked for anything yet.', w: 4, when: (r, s) => s.day >= 5 && s.day < 27 && r.rf < 0.8,
      opts: [{ t: 'Canvas from the Host\'s stores and a place on the Green.', fx: { spirit: 2, wall: -1 }, realm: { refugees: 0.15 }, out: 'The tents go up in rows, because soldiers put them up. The Fen folk move one, slightly, to make a lane for the children.' },
        { t: 'Billet them on the town, two to a house that has room.', fx: { spirit: 1, order: -3, trade: 1 }, realm: { refugees: 0.08 }, out: 'The Guildhall draws up a list of houses with room. Every house on it discovers a cousin coming to stay.' },
        { t: 'Bread, and the road west. Underwall is full.', fx: { spirit: -4, order: 1 }, later: [{ in: 3, id: 'r_wave' }], out: 'They take the bread and thank the serjeant for it. They are slow on the west road. Nobody at the gate watches them out of sight.' }], def: 0 },
    { id: 'blight', d: 'mill', title: 'Smut in the wheat', text: 'The reeve has walked the wheat strips over the bridge and found smut in a third of them: black heads, spreading with the wind. It can be cut out now and burned, which costs the third. Or left, and prayed over.', w: 3, when: (r, s) => s.day >= 7 && s.day < 24,
      opts: [{ t: 'Cut it out and burn it today. Every hand that can hold a hook.', fx: { bread: -3, trade: -1 }, out: 'The smoke stands over the south strips all afternoon. What is left is clean, and will be reaped.' },
        { t: 'Leave it, and have Father Anselm bless the strips.', fx: { spirit: 1 }, later: [{ in: 4, id: 'r_blight' }], out: 'Father Anselm blesses the wheat with great sincerity and, privately, a hook he has borrowed for the worst of it.' }], def: 1 },
    { id: 'toughs', d: 'highst', title: 'Trouble on the High Street at night', text: 'Three shops on the High Street were broken into in two nights, and a draper\'s boy who called for the watch was beaten for it. The watch came. The watch, the draper says, walked.', w: 0,
      opts: [{ t: 'Double the watch until it stops.', note: 'changes the standing order', fx: { order: 3 }, realm: { order: ['watch', 2] }, out: 'Pairs of men with lanterns at every corner. It stops. The bill does not.' },
        { t: 'Have Ser Bryn find them. Quietly, and tonight.', fx: { order: 5, spirit: -1 }, out: 'Ser Bryn finds them: four men from the quay with no work since the wool stopped coming. He brings them in himself, and asks you, after, what the quay is supposed to eat.' },
        { t: 'The shopkeepers have doors. Let them bar them.', fx: { order: -4, trade: -2 }, out: 'The High Street buys bars. The draper buys a dog, and names it after you, and not kindly.' }], def: 2 },
    { id: 'slip', d: 'green', title: 'The levy is slipping home', text: 'Ser Wat counts eleven fewer on the Green this morning than he had on Moonday. They have not deserted, he says, being literal: they have gone home to get the barley in, and mean to come back.', w: 4, when: (r, s) => r.ord.levy === 2 && s.day % 7 !== 6,
      opts: [{ t: 'Give every levy man two days at his own harvest, by turns.', fx: { bread: 3, spirit: 2 }, realm: { levy: -20 }, out: 'They go by turns and, to Ser Wat\'s open astonishment, come back by turns.' },
        { t: 'Fetch them back. An order is an order.', fx: { wall: 1, spirit: -3, order: -1 }, out: 'They are fetched. They drill with one eye on the weather.' }], def: 1 },
    { id: 'catch', d: 'quay', title: 'The salmon are running', good: 1, text: 'The salmon have come up the Harrow a fortnight early and the weir is silver with them. The fishermen have more than Underwall can eat in a week and want to know what the Crown would like done with a river of fish.', w: 3, when: (r, s) => s.day >= 5,
      opts: [{ t: 'Salt them down for the siege stores.', note: '20 crowns of salt', cost: 20, fx: { granary: 1, wall: 1 }, out: 'Forty barrels go up to the undercroft. Old Perrin signs for them with the face of a man who will be eating salmon until Easter.' },
        { t: 'A fish to every household, free, with the King\'s compliments.', fx: { bread: 4, spirit: 4 }, out: 'There is not a chimney in Underwall tonight that does not smell of salmon. The cats have declared for the Crown.' },
        { t: 'Let them sell where they can, and toll the carts.', fx: { trade: 3, treasury: 25 }, out: 'Salmon goes west by the cartload. Ser Humphrey allows that it has been a good day, and looks round for what went wrong.' }], def: 2 },
    { id: 'wool', d: 'quay', title: 'A ship past the blockade', good: 1, text: 'A Saltmere skipper who owes the League nothing but a grudge has run its toll-boats in the dark and tied up at the quay with salt, iron and Aurenne cloth. He will be gone by the night tide and would like to be empty.', w: 3, when: (r, s) => blockade() >= 1,
      opts: [{ t: 'The Crown buys the iron for the forges.', note: '50 crowns', cost: 50, fx: { wall: 5, trade: 1 }, out: 'The iron is on Smith\'s Row before the skipper has finished his ale. He drinks to "the customer who does not count".' },
        { t: 'Let the town buy. Waive the toll for the day.', fx: { trade: 5, spirit: 2 }, out: 'The quay is a market until dark. Salt is down a third by evening, and a draper has wept on a bolt of blue.' },
        { t: 'Buy the salt and sell it on at the Crown\'s price.', fx: { treasury: 45, trade: 1, spirit: -1 }, out: 'The Crown turns forty-five crowns on salt. It is noticed who turned them.' }], def: 1 },
    { id: 'orchard', d: 'mill', title: 'The orchard is breaking its boughs', good: 1, text: 'The orchard on Mill Lane has borne as nobody remembers: boughs propped with hop-poles, wasps drunk in the grass. It is the Crown\'s orchard. It always has been; nobody has minded until there was something on it.', w: 2, when: (r, s) => s.day >= 9 && s.day <= 24,
      opts: [{ t: 'Open the gate. Whoever picks, keeps.', fx: { bread: 3, spirit: 4 }, out: 'The whole town is up ladders. Princess Wren counts the baskets out; Prince Tam is found in a tree, where he says he is a lookout.' },
        { t: 'Press it. Cider for the Host on the march.', fx: { wall: 2, spirit: 1 }, out: 'Sixty barrels. The Host will march to the gate of Drossen on Mill Lane cider, and say so on the way.' }], def: 0 },
    { id: 'stone', d: 'highst', title: 'Dressed stone, for the asking', good: 1, text: 'Workmen clearing a cellar by the East Gate have broken into an older one: good dressed stone, three hundred blocks of it, laid by somebody\'s grandfather and forgotten. The owner of the upper cellar claims it. So does the Guildhall. So, technically, do you.', w: 2, when: (r, s) => s.day >= 8,
      opts: [{ t: 'To the works: whatever is building is built faster.', fx: { wall: 2 }, realm: { boost: true, days: 2 }, out: 'The masons take it with the reverence of men handed another man\'s finished work.' },
        { t: 'To the wall, every block.', fx: { wall: 6 }, out: 'The weak place by the postern is weak no longer. Ser Bryn pats it, when he thinks nobody is looking.' },
        { t: 'Sell it to the Guildhall, who have wanted a new front for years.', fx: { treasury: 60, trade: 1 }, out: 'The Guildhall gets its front. The aldermen stand before it most evenings, being reflected.' }], def: 2 },
    { id: 'hungry', d: 'market', title: 'No bread by noon', text: 'The bakery sold out by nine this morning and shut its hatch. There were sixty people still in the line, and they did not go home; they went to the tithe barn, and stood looking at the door. Nothing more than that. Yet.', w: 0,
      opts: [{ t: 'Open the barn. A loaf a head, today, and a dole from now on.', note: 'starts the dole for the poor', fx: { bread: 5, spirit: 3 }, realm: { order: ['dole', 1], gran: -0.5 }, out: 'The barn-keeper cuts the tallies himself. The line is orderly, as lines are when they know there is bread at the end.' },
        { t: 'Buy grain in from the west at whatever it costs.', note: '80 crowns', cost: 80, fx: { bread: 8, trade: 1 }, out: 'Twelve carts from Aurenne by the week\'s end, at a price that makes Ser Humphrey sit down. The bakery\'s hatch stays open till dusk.' },
        { t: 'Set a guard on the barn. The stores are for the siege.', fx: { order: 1, spirit: -5 }, later: [{ in: 2, id: 'r_bread' }], out: 'Four spears at the barn door. The line looks at them for a while, and goes home, and talks.' }], def: 2 },
  ];
  const crisis = id => CRISES.find(c => c.id === id);
  const pending = () => { const p = R().pend; return p ? crisis(p.id) : null; };
  function decide(i, auto) {
    const r = R(), c = pending(); if (!c) return null; const o = c.opts[i]; if (!o) return null; const s = S();
    if (o.cost && s.treasury < o.cost) return null;
    r.pend = null; r.did[c.id] = s.day; const fx = Object.assign({}, o.fx); if (o.cost) fx.treasury = (fx.treasury || 0) - o.cost;
    const moved = G.choose({ fx, realm: o.realm, later: o.later }); if (auto) r.news.push((gone() ? 'Nobody gave an order about ' : 'In the absence of orders about ') + c.title.toLowerCase() + ', it was left as it lay. ' + o.out);
    emit('change'); return { o, moved };
  }

  /* ---------------- realm cases for the court roll (GameData format); registered in GameData.C below ---------------- */
  const A = 'Ambrose Thistlewood';
  const CASES = [
    { id: 'r_fever', who: 'Goodwife Annis Tull of Tanners\' Row, who has walked up the hill with a cloth over her mouth and stands well back from everyone.',
      text: ['The fever on the Row is in its second week. Eleven houses now. The doors are chalked, and behind them people are nursing each other in turns, and running out of turns. She has buried a sister. She asks for nothing for herself: she asks that somebody come.'],
      advice: [['Master Lorcan Reed', 'I can go. I should have gone a week ago and was told it was not yet a matter for the Crown\'s physician. I should like it noted that it is now.'], [A, 'Sire, we carried men out of the camp at Karst on doors when nobody would touch them. You carried the first door.']],
      options: [{ t: 'Master Reed goes down today, with whatever he asks for.', tone: 'kind', fx: { health: 6, spirit: 3, treasury: -30 }, realm: { fever: 1 }, out: 'He asks for vinegar, clean straw, six strong women and no advice. He gets them.' },
        { t: 'Open the chapel guest-house as a sick-house, away from the Row.', tone: 'shrewd', fx: { health: 4, church: 2, nobles: -1 }, realm: { fever: 2 }, out: 'The sick are carried up on hurdles at dusk, so that the town need not watch. The town watches. Some of it carries.' },
        { t: 'The Row stays shut until it is over. I am sorry.', tone: 'stern', fx: { health: -3, spirit: -4, order: 1 }, out: 'She nods, as if it were weather, and goes back down the hill to it.' }] },
    { id: 'r_fire', who: 'Wat Cooper of Smith\'s Row, cooper, burned out; and the Guild of Smiths and Wrights, who would rather he had not come.',
      text: ['The guild\'s subscription for the fire has raised nine crowns and a great deal of sympathy. The cooper has made barrels in the open for four days. He has his tools, his hands and an order for sixty siege casks from the Crown\'s own steward, and nowhere to make them.'],
      advice: [['Ser Humphrey Gault', 'The Crown needs the casks more than the cooper needs the Crown. I mention it as leverage. I see from your face that it will not be used as leverage.']],
      options: [{ t: 'Timber and a roof from the Crown, against the price of the casks.', tone: 'shrewd', fx: { trade: 3, wall: 1, treasury: -25 }, out: 'He has a roof in three days and the casks in ten. Each one is branded, very small, with a crown and a bucket.' },
        { t: 'The guild will rebuild him this week or lose its charter to hold a guild.', tone: 'stern', fx: { trade: 1, order: 2, nobles: -2 }, out: 'The subscription is suddenly found to have been miscounted, upward, by forty crowns.' },
        { t: 'He may have the old armoury shed in the bailey, for as long as he wants it.', tone: 'kind', fx: { trade: 2, spirit: 3, host: -1 }, out: 'The garrison loses a shed and gains a cooper, who mends their buckets unasked. Ser Bryn disapproves, and has his own bucket mended.' }] },
    { id: 'r_wave', who: 'Father Anselm; and, at the back of the hall, not having been asked in, some of the people you sent down the west road.',
      text: ['They got as far as the second milestone. The old could not walk further and the rest would not leave them. They have been three nights in the lee of a hedge. Two farms have been feeding them over the wall. Father Anselm has brought them back up the hill himself, and would like to be told that he was wrong to.'],
      advice: [[A, 'The town knows they are back, sire. It knew before I did. It is waiting to see what sort of town it lives in.']],
      options: [{ t: 'He was not wrong. I was. Find them a place.', tone: 'kind', fx: { spirit: 6, church: 2 }, realm: { refugees: 0.12 }, out: 'It is not a long speech and the hall hears every word of it. The Fen folk are on the Green by noon, under canvas the garrison did not need.' },
        { t: 'They may stay if they work: the Crown\'s works want hands.', tone: 'shrewd', fx: { spirit: 3, trade: 1 }, realm: { refugees: 0.1, gang: 1 }, out: 'There is a second gang on the works by morning, and it starts before the first.' },
        { t: 'The answer has not changed. Carts, this time, as far as Aurenne.', tone: 'stern', fx: { spirit: -5, church: -3, aurenne: -2 }, out: 'The carts go. Father Anselm goes with them as far as the border, and is two days coming back.' }] },
    { id: 'r_blight', who: 'The reeve of the south strips, with a sheaf under his arm that he does not put down.',
      text: ['The smut is through two thirds of the wheat. He shakes the sheaf, once, and the black comes off it like soot. What is clean can still be got in if every hand goes to it now. What is not must burn. He would like it remembered that he said so.'],
      advice: [['Father Anselm', 'I did bless it, Your Grace. I am told that it does not work on fungus. One learns.']],
      options: [{ t: 'Every hand, the garrison too. Reap what is clean before dark.', tone: 'soldierly', fx: { bread: -4, host: -1, spirit: 1 }, out: 'Men-at-arms reap badly and with enormous goodwill. A third of the harvest is in the barn by midnight, and it is clean.' },
        { t: 'Burn the lot and buy from Aurenne.', tone: 'shrewd', fx: { bread: 2, treasury: -90, aurenne: 2 }, out: 'The strips burn all night. The Aurenne carts come at Aurenne prices. Nobody in Underwall eats black bread.' }] },
    { id: 'r_bread', who: 'Ned Crumb, baker, and Hob Tanner, miller, each of whom has come to say that it is the other.',
      text: ['The fourpenny loaf weighs twelve ounces this week. The baker says the miller is holding flour for a better price. The miller says the baker is short-weighting and blaming the mill. Outside the hall there are a good many people who do not care which, and have brought their loaves to be looked at.'],
      advice: [['Ser Humphrey Gault', 'Both are true. I have their figures. Each is cheating by an amount he believes the other will be blamed for.'], [A, 'The line outside the barn was sixty yesterday, sire. It is two hundred this morning, and it has stopped being quiet.']],
      options: [{ t: 'The assize of bread: sixteen ounces, the Crown\'s own scales at the bakery door.', tone: 'fair', fx: { bread: 4, commons: 3, nobles: -1 }, out: 'The scales go up at the bakery hatch. The first loaf weighed on them is Ned Crumb\'s own, and is, by what he calls a mercy, sixteen ounces.' },
        { t: 'The Crown buys the miller\'s flour at last month\'s price and sells it at the barn.', tone: 'shrewd', fx: { bread: 6, treasury: -60, commons: 2 }, out: 'The miller sells, because the alternative was put to him by Ser Bryn. The line gets shorter by the day.' },
        { t: 'A dole from the granary until the harvest is in.', tone: 'kind', fx: { bread: 5, commons: 4 }, realm: { order: ['dole', 1] }, out: 'A loaf a head at the tithe barn. The baker and the miller go down the hill together, united at last, in disapproval.' }] },
    { id: 'r_curfew', who: 'Mother Hawise Reede, herb-wife and midwife; in the charge of two of the watch, who look as if they wish they were elsewhere.',
      text: ['She was taken on Mill Lane at an hour past curfew, with no token, a basket, and no intention whatever of stopping. She was on her way to a lying-in. The child was born while she sat in the watch-house. It lived. She would like to know what the fine is, so that she may pay it in advance for the next time.'],
      advice: [['Lord Finch', 'The order says "no person". It was drafted in haste. I drafted it.'], ['Ser Bryn Oakes', 'The lads did as they were told. That\'s the trouble with orders: somebody does them.']],
      options: [{ t: 'Tokens for every midwife, priest and physician; and my apology.', tone: 'fair', fx: { health: 2, spirit: 3 }, out: 'She accepts the token and the apology, in that order of importance, and asks the watchmen whether their own mothers know what they do.' },
        { t: 'Lift the curfew. A town that cannot be trusted with its own evenings is not worth guarding.', tone: 'kind', fx: { spirit: 5, order: -2 }, realm: { order: ['curfew', 0] }, out: 'The Boar\'s Regret is full by seven. Mother Reede has a pot of ale sent over to the watch-house, with a note that nobody reads aloud.' },
        { t: 'The law is the law. A shilling, and a token hereafter.', tone: 'stern', fx: { order: 2, spirit: -4 }, out: 'She pays the shilling in farthings, one at a time, naming a child she delivered with each. The serjeant is the nineteenth.' }], when: s => s.realm && s.realm.ord && s.realm.ord.curfew > 0 },
    { id: 'r_tolls', who: 'The carters of the west road, eleven of them, with their whips reversed; and Simon Yare, toll-man of the gate.',
      text: ['Threepence a cart. The carters say that at threepence it is cheaper to sell at Harrowford and let Underwall come to them. The toll-man says he only takes what he is told to take, and is spat at for it, and would like either a smaller toll or a larger hat.'],
      advice: [['Ser Humphrey Gault', 'The tolls bring thirteen crowns a day. I have nothing to add. It is a very eloquent number.'], [A, 'There were forty carts a day in the spring, sire. I counted twenty-two yesterday. The number is eloquent both ways.']],
      options: [{ t: 'Back to the customary penny.', tone: 'fair', fx: { trade: 4, commons: 2 }, realm: { order: ['tolls', 1] }, out: 'The carters turn their whips right way up. Simon Yare is bought a drink by a man who spat at him on Tewsday.' },
        { t: 'Threepence stands; but food carts pass free.', tone: 'shrewd', fx: { bread: 3, trade: 1 }, out: 'A surprising number of carts turn out to have a cabbage on top.' },
        { t: 'The toll stands. There is a war to pay for.', tone: 'stern', fx: { trade: -3, nobles: 1 }, out: 'Eight of the eleven are selling at Harrowford by the week\'s end.' }], when: s => s.realm && s.realm.ord && s.realm.ord.tolls === 2 },
    { id: 'r_levy', who: 'Edith Marsh, weaver\'s wife of Smith\'s Row, for the wives of the levy; forty of them are in the court below, and have brought the children.',
      text: ['One man in five is on the Fair Green with a spear. The looms are standing. The barley is standing too, and will not stand much longer. They do not ask for their men back: they are Harrowmark women and know what is coming up the east road. They ask who is to get the harvest in, since it will not be the men and cannot be nobody.'],
      advice: [['Ser Wat Dunmore', 'They are good men, sire. They are getting better. They look over their shoulders at the fields. I should also.'], ['Queen Elinor', 'Ask her what she would do. She has plainly worked it out, and nobody has asked.']],
      options: [{ t: 'Ask her.', tone: 'kind', fx: { bread: 3, spirit: 3, commons: 2 }, out: 'She has worked it out. The levy drills from dawn to noon and reaps from noon to dusk, by streets; the women bind and stook. Ser Wat says it is a better plan than his, and that he had not got one.' },
        { t: 'Stand down half. One in ten is enough.', tone: 'fair', fx: { spirit: 3 }, realm: { order: ['levy', 1] }, out: 'Seventy men go home that night. The looms on Smith\'s Row are going before the lamps are lit.' },
        { t: 'The garrison will reap. The levy drills.', tone: 'soldierly', fx: { bread: 2, host: -2, wall: 1 }, out: 'Twelve men-at-arms get the barley in, under the direction of forty women and with a commentary.' }], when: s => s.realm && s.realm.ord && s.realm.ord.levy === 2 },
    { id: 'r_works', who: 'Gilbert Mason, master of the Crown\'s works; and the Widow Joan Aldous, whose garden wall is, as of yesterday, a pile.',
      text: () => { const id = building()[0], w = WORKS[id]; return ['The work is ' + (w ? w.n.toLowerCase() : 'the Crown\'s work') + '. The cart road to it runs, the mason regrets, through what was the widow\'s garden. She had beans. She had a wall her husband built. She has brought one of the stones, and has set it on the floor before the throne, and is waiting.']; },
      advice: [[A, 'The mason is right that there is no other road, sire. The widow is right about everything else.']],
      options: [{ t: 'The works stop until her wall is rebuilt, by the men who knocked it down.', tone: 'fair', fx: { spirit: 3, commons: 2 }, realm: { slow: true, days: 1 }, out: 'It costs a day. The wall goes back up straighter than it was, with the widow in a chair watching every stone.' },
        { t: 'Pay her for the garden, handsomely, and press on.', tone: 'shrewd', fx: { treasury: -20, commons: 1 }, out: 'She takes the money. She leaves the stone where it is. It is there the next morning, and nobody likes to move it.' },
        { t: 'The Crown\'s work is for the whole town. Press on; double shifts.', tone: 'stern', fx: { commons: -3, spirit: -2 }, realm: { boost: true, days: 1 }, out: 'The work is a day nearer done. The masons find their noon bread unaccountably hard to buy on that street.' }], when: () => building().length > 0 },
    { id: 'r_thrive', who: 'The aldermen of Underwall, in their chains, with the air of men who have rehearsed.',
      text: ['The Guildhall has voted. There is bread in the town, the streets are quiet, and trade, in spite of everything to the east, is good. They do not say that this is the King\'s doing. They have brought a purse of one hundred crowns "toward the common defence", and a request to be told what it shall be spent on.'],
      advice: [['Ser Humphrey Gault', 'I have checked the purse. It is a hundred. I had not known that they liked us.'], [A, 'Forty years I have seen towns pay kings, sire. I have not often seen one offer.']],
      options: [{ t: 'On the wall. It is their wall.', tone: 'soldierly', fx: { wall: 6, host: 2 }, out: 'The aldermen are shown the stretch their hundred crowns will mend. Several of them are seen to pat it on the way out.' },
        { t: 'Into the treasury, with the Crown\'s thanks, written fair and sealed.', tone: 'shrewd', fx: { treasury: 100, nobles: 1 }, out: 'The thanks is framed in the Guildhall by evening.' },
        { t: 'Keep it. Spend it on a feast for the town, and ask me to it.', tone: 'kind', fx: { spirit: 7, commons: 3 }, out: 'It is a very good feast. You are seated between a tanner and the Widow Aldous, and are told a number of things.' }] },
    { id: 'r_watch', who: 'Piers Cobb, potboy at the Regret, aged fourteen, with a split lip; and the serjeant of the watch.',
      text: ['The doubled watch has stopped the boy four times this week, turned out his pockets three, and last night, when he said something in reply, hit him. The serjeant does not deny it. He says that twenty-four men are not twelve men twice: twelve of them are new, and bored, and have been given sticks.'],
      advice: [['Ser Bryn Oakes', 'Give me three days with them, or halve them. A man with a stick and no training is not a watchman. He\'s the thing the watch is for.']],
      options: [{ t: 'The man who struck him is dismissed, and the watch goes back to twelve.', tone: 'fair', fx: { spirit: 4, order: -1 }, realm: { order: ['watch', 1] }, out: 'The stick is handed in. The boy is given it, by the serjeant, as a keepsake. He uses it to prop the cellar door.' },
        { t: 'Twenty-four stand; but no man patrols his first month without an old hand.', tone: 'shrewd', fx: { order: 2, spirit: 2 }, out: 'It is the serjeant\'s own idea, which he had been waiting to be ordered to have.' },
        { t: 'The watch is not on trial. The boy should mind his tongue.', tone: 'stern', fx: { order: 1, spirit: -5, commons: -2 }, out: 'The boy minds his tongue. So, after that, does most of Underwall, which is not the same as quiet.' }], when: s => s.realm && s.realm.ord && s.realm.ord.watch === 2 },
  ];
  const mine = id => CASES.some(c => c.id === id);
  const cases = day => { const s = S(); day = day || s.day; return s.queue.filter(q => q.day <= day && mine(q.id)).map(q => CASES.find(c => c.id === q.id)).filter(Boolean); };
  const toCourt = (id, inDays) => { const s = S(), r = R(); if (r.did[id] || s.queue.some(q => q.id === id) || s.seen[id]) return false; r.did[id] = s.day; s.queue.push({ day: s.day + (inDays || 1), id }); return true; };

  /* ---------------- story flags the town feels, once each: flag -> [levels, line] ---------------- */
  const FLAGFX = {
    weir_high: [{ bread: 3, trade: -2 }, 'The high weir keeps the mill turning, and the fishers idle.'], weir_low: [{ bread: -2, trade: 2 }, 'With the weir at the old mark the boats are out again, and the mill waits on rain.'],
    flour_fixed: [{ bread: 3, trade: -1 }, 'Flour is at the King\'s price, and the bakery\'s hatch is open early.'], pensions: [{ spirit: 4 }, 'The widows of the wall have their four crowns. The town knows it to the penny.'],
    refugees_in: [{ spirit: 3, order: -2 }, 'The Fen folk are inside the wall, and Underwall is finding room.'], refugees_out: [{ spirit: -4 }, 'The Fen folk were sent on. People are not proud of it.'],
    engines_burnt: [{ spirit: 4, wall: 3 }, 'Two of the League\'s engines burned on the river, and the whole town watched from the roofs.'], saltmere_turned: [{ trade: 6 }, 'Saltmere\'s boats no longer stop our carts: salt is down by a third.'],
    wards_freed: [{ spirit: 8 }, 'There are children in Underwall who had numbers last week and have names this week.'], sons_home: [{ spirit: 3 }, 'The fires on the Greywall could be seen from the market.'],
    siege_stores: [{ wall: 4, bread: -2 }, 'The siege stores are laid in: the keep is fuller and the market thinner.'], levy_armed: [{ wall: 4 }, 'The levy has proper spears.'], new_bell: [{ spirit: 3 }, 'All Hallows has its new bell, and uses it.'],
    hall_hospital: [{ health: 5 }, 'The great hall took in the wounded, and fewer died of the cart home.'], fair: [{ trade: 3, spirit: 3 }, 'The fair was held, war or no war.'], houses_down: [{ wall: 4, spirit: -4, trade: -2 }, 'The houses under the wall came down to clear the field of fire.'],
    road_closed: [{ trade: -4, order: 2 }, 'The east road is shut.'], guild_open: [{ trade: 3 }, 'The guild has opened its books to new masters.'],
  };

  /* ---------------- the night ---------------- */
  const BATTLE = { won: { spirit: 9, order: 3, wall: -6, health: -4, trade: 2 }, held: { spirit: 1, wall: -9, health: -6, trade: -2 }, lost: { spirit: -10, wall: -14, health: -9, trade: -6, order: -4 } };
  function night() {
    const r = R(), s = S(), d = s.day, lv = r.lv, D = {}, W = {}, stories = []; let good = null;
    for (const k of LV) { D[k] = 0; W[k] = []; }
    const add = (k, v, why) => { if (!v) return; D[k] += v; if (why) W[k].push([why, v]); };
    const addAll = (fx, why) => { for (const k in fx) if (k in D) add(k, fx[k], why); };
    const before = Object.assign({}, lv);

    // a matter left unanswered is answered by default
    if (r.pend && r.pend.day <= d) decide(pending().def, true);
    // every level settles toward the middle a little: nothing good keeps without upkeep, nothing bad lasts for ever
    for (const k of LV) add(k, (50 - lv[k]) * 0.045 + (lv[k] > 75 ? (75 - lv[k]) * 0.3 : lv[k] < 22 ? (22 - lv[k]) * 0.3 : 0));
    // the granary under the keep
    const g = s.granary; add('bread', clamp((g - 6) * 0.45, -2.5, 1.5), g <= 4 ? 'the granary is down to ' + g + ' week' + (g === 1 ? '' : 's') : g >= 9 ? 'the granary is well stocked' : null);
    // the League's blockade tightens by the week
    const b = blockade(); if (b > 0) { add('trade', -0.9 * b, 'the League\'s toll-men are turning carts back on the east road'); add('bread', -0.45 * b, 'grain from the east no longer comes'); add('spirit', -0.3 * b, 'the war is close'); }
    // the Fen folk below the wall
    if (d === 3) r.rf = Math.max(r.rf, 0.1); if (d === 8) r.rf = clamp(r.rf + 0.12, 0, 1); if (d === 22) r.rf = clamp(r.rf + 0.12, 0, 1); if (s.flags.refugees_out && !r.fl.rf_out) { r.fl.rf_out = 1; r.rf *= 0.4; }
    if (r.rf > 0) { const housed = built('row'); if (housed) { add('bread', -0.8 * r.rf, 'more mouths on Fen Row'); add('trade', 1.0 * r.rf, 'the Fen folk have set up at their trades'); add('wall', 0.5 * r.rf, 'Fen men have joined the wall gangs'); }
      else { add('bread', -1.5 * r.rf, 'the Fen folk on the Green must eat'); add('health', -1.3 * r.rf, 'the camp on the Green is wet and crowded'); add('order', -1.0 * r.rf, 'there is friction between the camp and the town'); } }
    // standing orders
    let coin = 0;
    for (const id in ORDERS) { const o = ORDERS[id], n = r.ord[id]; addAll(o.fx[n], n === 1 && id !== 'dole' && id !== 'levy' && id !== 'curfew' ? null : o.n.toLowerCase() + ': ' + o.o[n].toLowerCase()); if (o.coin) coin += id === 'tolls' ? o.coin[n] * lv.trade / 55 : o.coin[n]; if (o.gran) r.gacc -= o.gran[n]; }
    // the levy gathers, and forgets
    const want = ORDERS.levy.men[r.ord.levy]; r.levy += clamp(want - r.levy, -40, 30); if (r.levy < 1) r.trained = Math.max(0, r.trained - 0.2); else r.trained = clamp(r.trained + 0.04, 0, 1);
    // works: finished ones give every night; one or two are building
    for (const id in r.works) { const o = r.works[id], w = WORKS[id];
      if (o.st === 'done') addAll(w.fx, w.n.toLowerCase());
      else if (o.st === 'building') { o.left -= (r.ord.levy === 2 ? 0.6 : 1) * (lv.order < 25 ? 0.6 : 1); if (o.left <= 0.01) { o.st = 'done'; o.left = 0; o.done = d; if (w.once) addAll(w.once, w.n.toLowerCase()); s.flags['work_' + id] = true; stories.push(w.done); good = good || w.done; add('spirit', 2, 'a thing was finished'); } } }
    if (built('charter') && (d + 1) % 7 === 2) { add('trade', 5, 'the chartered fair on the Green'); add('spirit', 3, 'fair day'); coin += 15; }
    // people posted to tasks
    for (const p of r.posts.slice()) { const P = POSTS[p.id]; addAll(P.fx, P.who + ' (' + P.task + ')'); if (P.train) r.trained = clamp(r.trained + P.train, 0, 1); if (P.gran) r.gacc -= P.gran; if (P.heal && r.fever > 0) r.fever = Math.max(0, r.fever - 1);
      if (--p.left <= 0) { r.posts.splice(r.posts.indexOf(p), 1); r.rested[p.id] = d; stories.push(P.out[(d + p.day) % P.out.length]);
        if (P.coin) { const c = Math.round(30 + lv.trade * 0.5); s.treasury += c; stories.push('The audit put ' + c + ' crowns back in the treasury.'); } if (P.wells) r.wells = d;
        if (P.count && !r.fl.counted) { r.fl.counted = 1; s.granary = clamp(s.granary + 1, 0, 20); add('bread', 3, 'Brother Oswin\'s count'); } if (P.crop) add('bread', 6, 'the common plots'); } }
    // fever
    if (r.fever > 0) { add('health', -(built('infirmary') ? 1.6 : 3), 'the shaking fever'); add('trade', -0.8, 'the fever keeps people home'); add('spirit', -0.8, 'the fever'); r.fever -= built('infirmary') ? 1.5 : 1; if (r.fever <= 0) { r.fever = 0; stories.push('The fever has burned itself out. The chalk is being scrubbed off the doors.'); } }
    // one thing leans on another
    if (lv.bread < 35) { const k = 35 - lv.bread; add('health', -k * 0.05, 'people are underfed'); add('order', -k * 0.07, 'hungry people are angry people'); add('spirit', -k * 0.04, 'empty bellies'); }
    if (lv.health < 35) { const k = 35 - lv.health; add('trade', -k * 0.05, 'too many are sick to work'); add('spirit', -k * 0.04, 'sickness in the lanes'); }
    if (lv.order < 35) { const k = 35 - lv.order; add('trade', -k * 0.06, 'the streets are not safe for trade'); add('spirit', -k * 0.03, 'fear in the streets'); }
    if (lv.trade > 65) add('bread', (lv.trade - 65) * 0.03, 'a town with money buys its bread in');
    if (lv.spirit > 65) { add('order', (lv.spirit - 65) * 0.03, 'a glad town keeps its own peace'); add('wall', (lv.spirit - 65) * 0.02, 'volunteers on the wall'); }
    if (lv.trade < 30) add('wall', -0.4, 'no money for iron');
    // the estates lean on the town too: an angry commons, a cold church
    add('order', (s.est.commons - 50) * 0.012); add('spirit', (s.est.church - 50) * 0.01); add('wall', (s.est.host - 55) * 0.015);
    // battles
    for (let n = 1; n <= 4; n++) if (s.flags['battle' + n] && !r.fl['b' + n]) { r.fl['b' + n] = d; const res = s.flags['battle' + n + '_won'] ? 'won' : s.flags['battle' + n + '_lost'] ? 'lost' : 'held', fx = Object.assign({}, BATTLE[res]);
      if (built('infirmary')) fx.health = Math.round(fx.health / 2); if (built('gate')) fx.wall = Math.round(fx.wall * 0.7);
      addAll(fx, res === 'won' ? 'the battle was won' : res === 'lost' ? 'the battle was lost' : 'the line held, at a price'); r.rf = clamp(r.rf + (res === 'lost' ? 0.2 : 0.07), 0, 1); r.levy = Math.round(r.levy * (res === 'won' ? 0.92 : res === 'held' ? 0.85 : 0.7)); }
    // story flags the town feels
    for (const f in FLAGFX) if (s.flags[f] && !r.fl[f]) { r.fl[f] = 1; addAll(FLAGFX[f][0], FLAGFX[f][1]); if (d > 1) stories.push(FLAGFX[f][1]); }
    // the king was seen
    if (s.seen['ev:' + d]) add('spirit', 1.5, 'the King was seen among his people'); if (s.seen.aloneDay === d) add('spirit', 0.8, 'the King walked the town alone');
    if (!s.today.court) add('order', -1.5, 'no court was held');
    for (const q of r.rides || []) if (q[0] === d && q[2]) good = good || 'The road is safer for what you did on it. The carters have said so, in their fashion, by using it.';
    // chance (from day 3, so that the first days are calm)
    if (d >= 3) {
      if (rnd() < 0.42) { const pool = CHANCE.filter(c => !c.when || c.when()), c = pick(pool); addAll(c.fx, null); stories.push(c.t); if (c.good) good = good || c.t; }
      const pf = clamp((62 - lv.health) / 160 + (built('row') ? 0 : r.rf * 0.08) - (built('conduit') ? 0.04 : 0) - (r.wells && d - r.wells < 8 ? 0.06 : 0), 0.005, 0.3);
      if (!r.fever && d >= 6 && (!r.did.fever || d - r.did.fever > 8) && rnd() < pf) { r.fever = 4; if (unlocked('crises') && !r.pend) { r.pend = { id: 'fever', day: d + 1 }; } stories.push('There is fever on Tanners\' Row.'); }
    }
    // a matter for the king's word tomorrow: forced by the state first, then drawn
    if (unlocked('crises') && !r.pend && (d + 1) % 7 !== 0 && d + 1 < 29) {
      const fresh = c => !r.did[c.id] || d - r.did[c.id] > 9; let c = null;
      if (lv.bread < 30 && fresh(crisis('hungry'))) c = crisis('hungry'); else if (lv.order < 30 && fresh(crisis('toughs'))) c = crisis('toughs');
      else if (rnd() < 0.42) { const pool = CRISES.filter(c => c.w && fresh(c) && (!c.when || c.when(r, s))); let t = 0; for (const c of pool) t += c.w; let x = rnd() * t; for (const q of pool) { x -= q.w; if (x <= 0) { c = q; break; } } }
      if (c) r.pend = { id: c.id, day: d + 1 };
    }
    // matters for the court roll: at most one a night, and none on a battle morning or at the reckoning
    if (unlocked('crises') && (d + 1) % 7 !== 0 && d + 1 < 28 && s.queue.filter(q => mine(q.id)).length === 0 && rnd() < 0.5) {
      const o = r.ord, can = [];
      if (o.curfew > 0 && d - (r.ordDay.curfew || 0) >= 2) can.push('r_curfew'); if (o.tolls === 2 && d - (r.ordDay.tolls || 0) >= 2) can.push('r_tolls'); if (o.levy === 2 && d - (r.ordDay.levy || 0) >= 2) can.push('r_levy'); if (o.watch === 2 && d - (r.ordDay.watch || 0) >= 3) can.push('r_watch');
      if (building().length && d >= 6) can.push('r_works'); if (mean() >= 64 && d >= 10) can.push('r_thrive'); if (lv.bread < 42 && d >= 6) can.push('r_bread');
      for (const id of can.sort(() => rnd() - 0.5)) if (toCourt(id)) break;
    }

    // apply
    for (const k of LV) lv[k] = clamp(lv[k] + D[k], 0, 100);
    // money and grain
    coin = Math.round(coin); if (coin) s.treasury = Math.max(0, s.treasury + coin);
    while (r.gacc <= -1) { r.gacc += 1; s.granary = clamp(s.granary - 1, 0, 20); stories.push('The granary is a week emptier for the dole.'); } while (r.gacc >= 1) { r.gacc -= 1; s.granary = clamp(s.granary + 1, 0, 20); }
    // the town pulls the estates: this is how the realm reaches Approval
    const m = mean(), e = s.est, pull = (k, v) => { e[k] = clamp(e[k] + clamp(v, -2.5, 2.5), 0, 100); };
    pull('commons', (m - 54) * 0.07); pull('host', (lv.wall - 54) * 0.035); pull('church', (lv.spirit - 54) * 0.025); pull('nobles', ((lv.trade + lv.order) / 2 - 54) * 0.02);
    // what the morning will be told
    const moved = {}; for (const k of LV) { moved[k] = +(lv[k] - before[k]).toFixed(1); W[k].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); }
    for (const n of r.news) stories.unshift(n); r.news = [];
    r.last = { day: d + 1, moved, why: W, stories: stories.slice(0, 4), good, coin };
    r.hist.push([d, LV.map(k => Math.round(lv[k])), Math.round(s.treasury), G.approval]); if (r.hist.length > 40) r.hist.shift();
    publish(); emit('change');
    const dn = LV.filter(k => moved[k] <= -2).map(k => NAME[k]), up = LV.filter(k => moved[k] >= 2).map(k => NAME[k]);
    return [(gone() ? 'The ledger, in the Queen\'s hand: ' : 'Ambrose shuts the town\'s ledger for the night: ') + (up.length ? up.join(', ') + ' up' : '') + (up.length && dn.length ? '; ' : '') + (dn.length ? dn.join(', ') + ' down' : '') + (!up.length && !dn.length ? 'a quiet night in Underwall' : '') + (coin ? '; ' + (coin > 0 ? coin + ' crowns in from tolls' : -coin + ' crowns out for the watch') : '') + '.'];
  }
  function publish() {
    const r = R(), f = S().flags, lv = r.lv, set = (k, v) => { if (v) f[k] = true; else delete f[k]; }, low = LV.slice(0, 5).filter(k => lv[k] < 25).length, m = mean();
    set('realm_hungry', lv.bread < 30); set('realm_fed', lv.bread >= 70); set('realm_fever', r.fever > 0); set('realm_sick', lv.health < 30); set('realm_poor', lv.trade < 30); set('realm_rich', lv.trade >= 70);
    set('realm_unruly', lv.order < 30); set('realm_quiet', lv.order >= 70); set('realm_low', lv.spirit < 30); set('realm_glad', lv.spirit >= 70); set('realm_breached', lv.wall < 30); set('realm_ready', lv.wall >= 70);
    set('realm_thriving', m >= 66 && !LV.slice(0, 5).some(k => lv[k] < 45)); set('realm_failing', m < 38 || low >= 2); set('realm_refugees', r.rf > 0.3); set('realm_levy', r.ord.levy > 0); set('realm_dole', r.ord.dole > 0); set('realm_curfew', r.ord.curfew > 0);
    for (const id in r.works) set('work_' + id, r.works[id].st === 'done');
  }

  /* ---------------- the morning report ---------------- */
  const OPEN_A = { high: ['The town slept well, sire, and so did I, which I mention because it is rare.', 'Good news first, sire. There is some, so it will not take long to find.', 'Underwall is in better heart than its ledger deserves. I have checked the ledger twice.'],
    plain: ['The town\'s ledger, sire. Nothing in it will surprise an old soldier.', 'Underwall, as of first light. I have left out everything that could wait.', 'The night\'s reckoning, sire, short, as you like it.'],
    low: ['I will not dress it, sire. You never thanked me for dressing it.', 'A hard page this morning, sire. I have read worse to you, in worse places.', 'The town is carrying a good deal. So were we, at Karst, and we walked out.'] };
  const OPEN_Q = { high: ['Ambrose\'s ledger, in my hand. He would have liked this page.', 'The town did well overnight. I have written it down the way he did, with the date first.'], plain: ['The ledger. I keep it as he kept it; Wilf rules the lines.', 'The night\'s reckoning. Wilf ran it up from the Guildhall before he had his breakfast.'], low: ['It is not a good page. He would have found something dry to say. I will only say it is true.', 'The town is tired. So are we. Here it is.'] };
  const mood = () => { const m = mean(); return m >= 62 ? 'high' : m < 42 ? 'low' : 'plain'; };
  function reportData() {
    const r = R(), s = S(), L = r.last && r.last.day === s.day ? r.last : null, c = pending();
    return { day: s.day, who: gone() ? 'Queen Elinor' : A, moved: L ? L.moved : {}, why: L ? L.why : {}, stories: L ? L.stories : [], good: L ? L.good : null, decision: c ? c.title : null, coin: L ? L.coin : 0 };
  }
  function report() {
    const r = R(), s = S(), d = reportData(), out = [], q = gone();
    if (!unlocked('ledger')) return out;
    if (s.day === UNLOCK.ledger && !r.told.ledger) return [q ? '' : 'One more thing, sire, and then I will let you have your breakfast. I have begun keeping a ledger of the town, as I kept one of the company: its bread, its health, its trade, its order, its heart, and the wall. It is in my menu under "the town & realm", and on the strip. You need do nothing with it yet. Look at it when you are curious; a town likes to be looked at.'].filter(Boolean);
    out.push((q ? OPEN_Q : OPEN_A)[mood()][s.day % (q ? 2 : 3)]);
    const ks = LV.filter(k => Math.abs(d.moved[k] || 0) >= 1.5).sort((a, b) => Math.abs(d.moved[b]) - Math.abs(d.moved[a])), dn = ks.find(k => d.moved[k] < 0), up = ks.find(k => d.moved[k] > 0);
    const cause = (k, sign) => { const w = (d.why[k] || []).find(x => x[0] && x[1] * sign > 0); return w ? w[0] : null; };
    if (dn) { const c = cause(dn, -1); out.push(NAME[dn] + (level(dn) >= 60 ? ' is down a little, though still "' : ' is down, to "') + word(dn) + '"' + (c ? ': ' + c + '.' : '.')); }
    if (up) { const c = cause(up, 1); out.push(NAME[up] + (level(up) < 40 ? ' is up, though still "' : ' is up, to "') + word(up) + '"' + (c ? ': ' + c + '.' : '.')); }
    if (!dn && !up) out.push('Nothing moved overnight that a ledger would notice.');
    for (const t of d.stories.slice(0, 2)) if (t !== d.good) out.push(t);
    if (d.decision) out.push((q ? 'One matter wants your word today: ' : 'One thing wants your word today, sire: ') + d.decision.toLowerCase() + '. It is in the ledger.');
    else if (unlocked('works') && !building().length && s.treasury >= 120 && Object.keys(WORKS).some(id => !canBuild(id))) out.push(q ? 'The masons are idle. He never let them be.' : 'The masons are idle, sire, and an idle mason is a philosopher. There is money for a work, if you will name one.');
    if (d.good) out.push((q ? 'And one good thing, because he always kept one for the end: ' : 'And one good thing, because I always keep one for the end: ') + d.good);
    return out;
  }

  /* ---------------- how the town should look ---------------- */
  function look() {
    const r = R(), s = S(), lv = r.lv, n = v => +clamp(v, 0, 1).toFixed(2), d = s.day, f = s.flags;
    const works = {}; for (const id in WORKS) { const o = r.works[id], w = WORKS[id]; works[id] = { state: o ? o.st : 'none', district: w.d, name: w.n, progress: o ? n(1 - o.left / w.t) : 0 }; }
    const lostNow = [1, 2, 3, 4].some(k => f['battle' + k + '_lost'] && r.fl['b' + k] && d - r.fl['b' + k] <= 2), wonNow = [1, 2, 3, 4].some(k => f['battle' + k + '_won'] && r.fl['b' + k] !== undefined && d - r.fl['b' + k] <= 1);
    const banners = (gone() && d <= 31 && !(d >= 30 && f.battle4_won)) || lostNow ? 'mourning' : wonNow || (built('charter') && d % 7 === 2) || f.realm_thriving ? 'festive' : lv.spirit >= 42 ? 'plain' : 'none';
    const ds = {}; for (const id in DISTRICTS) { const D = DISTRICTS[id]; let v = 0; for (const k of D.lv) v += lv[k]; v = v / D.lv.length; ds[id] = { state: +clamp((v - 50) / 35, -1, 1).toFixed(2), note: districtNote(id) }; }
    return { stalls: n(0.15 + lv.trade / 105), goods: n(lv.bread / 110 + s.granary / 40), crowd: n(0.25 + lv.spirit / 200 + lv.trade / 250 - (r.fever ? 0.2 : 0) - r.ord.curfew * 0.08), sick: n((55 - lv.health) / 60 + (r.fever ? 0.25 : 0)), fever: r.fever > 0,
      beggars: n((45 - lv.bread) / 50 + (40 - lv.trade) / 80 - r.ord.dole * 0.15), queue: r.ord.dole ? n(0.25 + (70 - lv.bread) / 70 + (r.ord.dole === 2 ? 0.2 : 0)) : 0, guards: n([0.15, 0.4, 0.85][r.ord.watch] + (built('watch') ? 0.1 : 0)), lamps: built('watch') ? 1 : n(lv.order / 250), curfew: r.ord.curfew,
      banners, smoke: n(lv.bread / 220 + lv.trade / 220 + (built('forge') ? 0.15 : 0)), refugees: n(r.rf), housed: built('row'), repair: n((78 - lv.wall) / 70), levy: n(r.levy / 150), mood: mood(), works,
      posted: r.posts.map(p => ({ who: POSTS[p.id].who, district: POSTS[p.id].d, task: POSTS[p.id].task })), districts: ds };
  }
  function districtNote(id) {
    const r = R(), lv = r.lv, w = k => word(k);
    switch (id) {
      case 'market': return lv.trade < 35 ? 'Half the stalls are boards and trestles with nothing on them.' : lv.bread < 35 ? 'The stalls are up, but the bread is gone by nine.' : lv.trade >= 65 ? 'Every stall is up and somebody is selling ribbons.' : 'Trade in the square is ' + w('trade') + ', and the bread lasts the morning.';
      case 'smithrow': return lv.wall >= 65 ? 'The forges go from dawn till the lamps are lit.' : lv.order < 35 ? 'The stocks on the green are in use, and not enough.' : 'The Row is at work. The Host\'s gear is ' + w('wall') + '.';
      case 'mill': return lv.bread < 35 ? 'The mill stands half the day for want of grain.' : lv.bread >= 65 ? 'The mill has not stopped since Sunday and the barn smells of new flour.' : 'The mill turns. The barn is ' + (S().granary >= 7 ? 'sound' : 'not what it was') + '.';
      case 'highst': return lv.order < 35 ? 'The shops on the High Street are barred by dusk.' : r.fever ? 'The apothecary has a line at the door.' : lv.order >= 65 ? 'The High Street keeps its doors open and its tempers shut.' : 'The Guildhall is in session about something. It usually is.';
      case 'quay': return r.fever ? 'Chalk on the doors of Tanners\' Row.' : lv.trade < 35 ? 'The boats are tied up and the warehouse is swept bare.' : lv.trade >= 65 ? 'There are carts on the quay three deep.' : blockade() > 0 ? 'Fewer boats every week; the League counts them at the ford.' : 'Wool out, salt in: the quay is ' + w('trade') + '.';
      case 'church': return gone() ? 'A candle burns at All Hallows for the Chamberlain. Nobody has let it go out.' : lv.spirit < 35 ? 'The church is full, and quiet, in the way of people with nowhere else to take it.' : lv.health < 35 ? 'The almshouse has two to a bed.' : lv.spirit >= 65 ? 'The bells are rung properly, by people who want to.' : 'All Hallows keeps the hours. The town is ' + w('spirit') + '.';
      case 'green': return r.rf > 0.05 ? (built('row') ? 'Fen Row has smoke from every chimney.' : 'The Fen folk are in tents on the Green' + (r.rf > 0.4 ? ', a great many of them.' : '.')) : r.levy >= 40 ? 'The levy drills at the butts.' : 'The maypole, the butts, and sheep.';
    }
    return '';
  }

  /* ---------------- what people say ---------------- */
  const SAY = {
    bread: { lo: ['Twelve ounces in a fourpenny loaf. I weighed it. I shouldn\'t have had to.', 'We had pottage Moonday and pottage since. I don\'t say it to complain. I say it so somebody up the hill knows.', 'My youngest asked if the mill was broken. I said it was resting.'], hi: ['Bread at the old price, and white on Sunday. Whoever you\'ve got minding the barn, keep him.', 'The mill\'s not stopped all week. Sweetest noise there is.'] },
    health: { lo: ['There\'s chalk on three doors in our lane. We leave the bread on the sill and knock.', 'The herb-wife hasn\'t slept. She says she will when it stops.', 'I\'d not drink from the Row well, Your Grace. Not this month.'], hi: ['Not a cough in the lane this fortnight. The sexton says he\'s never been so idle.', 'The water runs clean and the children run dirty. That\'s how it ought to be.'] },
    trade: { lo: ['Forty carts a day in spring. I counted nine yesterday, and two of those were leaving.', 'I\'ve cloth and nobody to sell it to. The League\'s toll-men have seen to that.', 'Salt\'s gone up again. Everything goes up but us.'], hi: ['I\'ve sold more this week than all last month. Don\'t tell Ser Humphrey.', 'There\'s Aurenne blue on the draper\'s board again. You\'d think it was a saint\'s day.'] },
    order: { lo: ['I bar the door at dusk now. Never did in forty years.', 'The watch walked past it. Walked. I saw them.', 'There\'s lads on the quay with no work and long evenings. You know how that goes.'], hi: ['My girl walked home from the Regret alone last night and I never thought twice.', 'Quiet streets. Proper quiet, not frightened quiet. There\'s a difference and we\'ve had both.'] },
    spirit: { lo: ['People don\'t sing at the washing place any more. You notice when it stops.', 'We\'re tired, Your Grace. Nobody\'s blaming. We\'re only tired.', 'The lanterns are still in the windows. Folk just don\'t look at them.'], hi: ['They were dancing on the Green Tewsday. In the middle of all this. I joined in; I\'m not sorry.', 'Whatever comes up that road, it\'ll find us in good heart. You can tell them that at the castle.'] },
    wall: { lo: ['My husband says you could put a fist through the East Gate. He\'s tried it.', 'I\'ve seen the levy\'s spears. Half of them are hay forks with ideas.'], hi: ['The gate shuts now. Makes a noise like a church door. I like to hear it of an evening.', 'Smith\'s Row hasn\'t let its fires out in a week. Sounds like safety, that does.'] },
  };
  const SAY_X = {
    dole: ['A loaf a head at the tithe barn, and nobody asked my name for it. I\'ll remember that.', 'I never thought to stand in a bread line. It moves quick, I\'ll say that.'], curfew: ['Indoors by dusk, like children. I\'m sixty-one.', 'The Regret shuts at ten. Ten! I\'ve known funerals go later.'],
    tax2: ['A third more at the week\'s end. We\'ll pay it. We\'ll remember paying it.'], tax0: ['The tax came in light. First time in my life a king\'s man gave change.'], tolls2: ['Threepence a cart. I\'d sooner sell at Harrowford and so I shall.'], watch2: ['Two of the watch on every corner. I feel very safe. I also feel looked at.'],
    levy: ['My man\'s on the Green with a spear, learning to turn left. He could always turn left. He\'s a carter.', 'They\'ve my two eldest at the butts. I count them home every night.'], rf: ['The Fen folk on the Green keep it tidier than we do. I\'ll not have a word said.', 'There\'s a woman in the tents weaves better than I do. I\'ve told her so. We\'re sharing a loom.'],
    row: ['Fen Row\'s got doors now. A door changes a person. You stand up straighter with a door.'], fever: ['Don\'t come down Tanners\' Row, Your Grace. Not that you would. Well. You might; they say you\'re that sort.'],
    building: w => 'They\'re building ' + w.n.toLowerCase() + '. I go and watch on my dinner. Half the town does.', built: w => ({ conduit: 'Water at the cross! I\'ve carried from the brook forty years. I stood and watched it run like a fool.', hall: 'A roof on the market. I sold through a cloudburst Tewsday and never got wet.', watch: 'Lamps in the street. My mother would have called it witchcraft, and then gone out to look.', bridge: 'I came over the new bridge dry-shod with a full cart. First time in my life.', wheel: 'Two wheels on the mill. Hob Tanner looks like a man with twins.', school: 'My girl can write her name. She\'s written it on the door, the table and her brother.', beacon: 'I look up at that fire-basket on the tower every night. Dark. Good.', gate: 'The East Gate shuts. I went to hear it.', loft: 'They\'ve put a loft on the barn. The rats are said to be writing to Drossen.', infirmary: 'Master Reed had my father three days in the sick-house and sent him home cross and well.', forge: 'The new forge never stops. I\'ve got so I can\'t sleep without it.', charter: 'Fair day on the Green, by charter. War or no war.', row: 'Fen Row. A proper street, that. Beans in already.' })[w.id] || null,
    mourn: ['He bought his onions from me, the Chamberlain. Counted them, every time, and then gave me a penny over.', 'We\'ve put black on the door. Nobody asked us to. He\'d have asked what it cost.'],
  };
  const JOBK = [[/bak|mill|butcher|fish|green|cheese|pie|poult|farm|reap|shepherd/, 'bread'], [/herb|barber|priest|sexton|midwife|water|rat|beggar/, 'health'], [/chandl|weav|tailor|seam|dyer|cobbl|carter|merchant|draper|inn|ale|pot|bar|tann|rope|boat|ferry|porter|labour|scribe|toll/, 'trade'], [/watch|gaol|serjeant/, 'order'], [/smith|strik|fletch|carpent|cooper|mason/, 'wall'], [/minstrel|child|nun|clerk/, 'spirit']];
  let sayN = 0;
  function say(kind) {
    const r = R(), lv = r.lv, cand = [], k = String(kind || ''), px = a => a[(S().day + (sayN++)) % a.length];
    if (!unlocked('ledger')) return null;
    if (gone() && S().day <= 31) cand.push(px(SAY_X.mourn));
    let lk = null; if (DISTRICTS[k]) lk = DISTRICTS[k].lv[0]; else for (const j of JOBK) if (j[0].test(k)) { lk = j[1]; break; }
    const one = key => { const v = lv[key]; if (v < 36) cand.push(px(SAY[key].lo)); else if (v >= 66) cand.push(px(SAY[key].hi)); };
    if (lk) { one(lk); one(lk); } for (const key of LV) one(key);
    if (r.fever) cand.push(px(SAY_X.fever)); if (r.ord.dole) cand.push(px(SAY_X.dole)); if (r.ord.curfew) cand.push(px(SAY_X.curfew)); if (r.ord.tax === 2) cand.push(SAY_X.tax2[0]); if (r.ord.tax === 0) cand.push(SAY_X.tax0[0]); if (r.ord.tolls === 2) cand.push(SAY_X.tolls2[0]); if (r.ord.watch === 2) cand.push(SAY_X.watch2[0]);
    if (r.levy >= 40) cand.push(px(SAY_X.levy)); if (r.rf > 0.2) cand.push(built('row') ? SAY_X.row[0] : px(SAY_X.rf));
    for (const id in r.works) { const o = r.works[id], w = Object.assign({ id }, WORKS[id]); if (o.st === 'building' && (!DISTRICTS[k] || w.d === k)) cand.push(SAY_X.building(w)); else if (o.st === 'done' && S().day - (o.done || 0) < 6) { const t = SAY_X.built(w); if (t) cand.push(t); } }
    if (!cand.length) return null; return cand[(S().day * 7 + sayN * 3) % cand.length];
  }

  const API = { NAME, LV, WORKS, ORDERS, POSTS, DISTRICTS, CRISES, CASES, UNLOCK, R, night, report, reportData, look, say, host: () => G.host(), cases, level, levels: () => Object.assign({}, R().lv), word, mean, mood,
    canBuild, build, halt, resume, setOrder, orderWait, canPost, post, recall, pending, decide, act, taxFactor, unlocked, slots, building, blockade, gone, publish, districtNote,
    on: (e, f) => { (subs[e] = subs[e] || []).push(f); } };
  /* =====================================================================================
   * The ledger: the town as a picture, the numbers second.  Everything below needs GameUI.
   * ===================================================================================== */
  const UI = () => (typeof GameUI !== 'undefined' ? GameUI : null), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const h2 = (a, b) => { let x = Math.imul(a * 374761393 + b * 668265263 | 0, 1274126177); x ^= x >>> 15; return ((x >>> 0) % 1000) / 1000; };
  // where each district sits in the 176 x 124 picture, and where each work stands in it
  const PIC = { keep: [30, 34], market: [66, 60], smithrow: [100, 52], highst: [138, 54], church: [146, 26], green: [148, 90], mill: [52, 96], quay: [102, 92] };
  const WPOS = { loft: [42, 92], wheel: [60, 100], conduit: [70, 66], hall: [60, 56], infirmary: [130, 60], gate: [166, 56], watch: [94, 58], forge: [108, 48], bridge: [112, 106], school: [134, 30], beacon: [150, 14], charter: [140, 84], row: [158, 96] };
  function draw(cv, t) {
    const c = cv.getContext('2d'), L = look(), r = R(), s = S(), W = 176, H = 124, tod = G.tod(), night = tod === 'night', dusk = tod === 'dusk', lowm = L.mood === 'low';
    const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w, h); };
    const sky = night ? ['#141a33', '#1c2444', '#27305a'] : dusk ? ['#4a3a66', '#a85a5a', '#e0955a'] : lowm ? ['#8a94a0', '#a3acb4', '#bcc3c6'] : ['#6aa0d8', '#8fbbe4', '#bcd8ee'];
    px(0, 0, W, 16, sky[0]); px(0, 16, W, 14, sky[1]); px(0, 30, W, 16, sky[2]);
    if (night) for (let i = 0; i < 26; i++) px(h2(i, 3) * W, h2(i, 5) * 34, 1, 1, '#e8e4c8'); else if (!lowm) { for (let i = 0; i < 3; i++) { const x = ((h2(i, 9) * W + t * (2 + i)) % (W + 30)) - 20, y = 5 + i * 8; px(x, y, 16, 3, '#f4f6f4'); px(x + 3, y - 2, 9, 2, '#f4f6f4'); } }
    const gd = night ? ['#1e3030', '#24403a', '#2c4a40'] : dusk ? ['#4a5a44', '#5a6e48', '#6a7e4c'] : lowm ? ['#5e7458', '#6c8460', '#7a9068'] : ['#4f8a4a', '#62a052', '#7ab45e'];
    for (let x = 0; x < W; x++) { const hy = 38 + Math.round(Math.sin(x * 0.045) * 4 + Math.sin(x * 0.11 + 2) * 2); px(x, hy, 1, 12, gd[0]); }      // far hills
    for (let x = 0; x < W; x++) { const top = 30 + Math.round((x < 56 ? Math.pow(Math.max(0, x - 30) / 26, 2) * 10 : 10 + (x - 56) * 0.09) + Math.sin(x * 0.2) * 0.8); px(x, top + 12, 1, H, gd[1]); px(x, top + 50, 1, H, gd[2]); }
    // the Harrow: from the mill brook, east along the bottom
    const wat = night ? '#22386a' : dusk ? '#5a6a9a' : '#4f8fc8', wl = night ? '#34508f' : '#9cc8ec';
    for (let x = 34; x < W; x++) { const y = 108 + Math.round(Math.sin(x * 0.07) * 3 + (x - 34) * 0.03); px(x, y, 1, 9, wat); if (((x + (t * 6 | 0)) % 9) === 0) px(x, y + 2 + (x % 3), 2, 1, wl); }
    for (let y = 98; y < 110; y++) px(46 + ((110 - y) * 0.5 | 0), y, 3, 1, wat);
    // roads
    const rd = night ? '#4a4438' : '#b8a67c'; for (let x = 46; x < 170; x++) px(x, 62 + Math.round(Math.sin(x * 0.05) * 2), 1, 2, rd); for (let y = 62; y < 108; y++) px(84 + ((y - 62) * 0.2 | 0), y, 2, 1, rd); for (let y = 30; y < 62; y++) px(142 - ((62 - y) * 0.1 | 0), y, 2, 1, rd);
    // Harrow Keep on its hill
    const st = night ? '#4a4a5a' : dusk ? '#8a7a7a' : '#a8a49c', sd = night ? '#34343f' : '#7a766e', rep = L.repair;
    px(8, 30, 44, 14, st); px(8, 42, 44, 2, sd); for (let x = 8; x < 52; x += 4) px(x, 28, 2, 2, st);
    px(6, 20, 8, 24, st); px(46, 22, 8, 22, st); px(22, 12, 12, 32, st); px(22, 12, 12, 2, sd); px(20, 10, 16, 2, st); for (let x = 20; x < 36; x += 4) px(x, 8, 2, 2, st);
    px(26, 36, 4, 8, '#2a1c10'); if (night || dusk) { px(25, 20, 2, 3, '#f0d480'); px(30, 26, 2, 3, '#f0d480'); px(9, 26, 2, 2, '#f0d480'); }
    if (rep > 0.45) { px(40, 30, 3, 6, sd); px(41, 29, 2, 2, gd[1]); } if (rep > 0.75) { px(14, 30, 4, 7, sd); px(15, 28, 3, 3, gd[1]); }
    const flag = (x, y, col, col2) => { px(x, y - 8, 1, 8, '#2a1c10'); const w = (t * 3 | 0) % 2; px(x + 1, y - 8 + w, 5, 3, col); if (col2) px(x + 1, y - 6 + w, 5, 1, col2); };
    const mourn = L.banners === 'mourning'; if (L.banners !== 'none') flag(28, 8, mourn ? '#15131a' : '#b8323a', mourn ? null : '#d9a83a');
    // houses
    const roofs = night ? ['#4a2f33', '#3f3a34', '#4a4030'] : ['#a84a3a', '#8a5a3a', '#b89a54', '#7a4a44'], walls = night ? ['#5a5648', '#4f4a40'] : ['#e0d4b4', '#d0c098', '#c8b48a'];
    const house = (x, y, k, o) => { o = o || {}; const w = o.w || 6 + (k % 3), hgt = o.h || 5 + (k % 2), rf = o.roof || roofs[k % roofs.length]; px(x, y - hgt, w, hgt, o.wall || walls[k % walls.length]); for (let i = 0; i < 3; i++) px(x - 1 + i, y - hgt - 3 + i, w + 2 - i * 2, 1, rf); px(x - 1, y - hgt - 1, w + 2, 1, rf); px(x - 1 + 1, y - hgt - 2, w, 1, rf);
      if (o.lit) px(x + 1 + (k % 2), y - hgt + 2, 2, 2, '#f0d480'); else px(x + 1 + (k % 2), y - hgt + 2, 1, 2, '#4a3420'); return [x, y, w, hgt]; };
    const smoke = (x, y, k) => { for (let i = 0; i < 4; i++) { const a = ((t * 0.5 + k * 0.37 + i * 0.25) % 1); px(x + Math.sin(a * 5 + k) * 2 + a * 3, y - a * 11, 1 + (a > 0.5 ? 1 : 0), 1, 'rgba(235,235,235,' + (0.75 * (1 - a)).toFixed(2) + ')'); } };
    const cross = (x, y) => { px(x, y - 1, 1, 3, '#d02a2a'); px(x - 1, y, 3, 1, '#d02a2a'); };
    const N = { market: 7, smithrow: 6, highst: 7, church: 4, green: 3, mill: 4, quay: 6 }; let hi = 0;
    const order = ['church', 'smithrow', 'highst', 'market', 'green', 'quay', 'mill'];
    for (const id of order) { const p = PIC[id], D = L.districts[id], n = N[id];
      if (D.state > 0.35 && !night) { c.fillStyle = 'rgba(255,236,150,0.16)'; c.beginPath(); c.ellipse(p[0], p[1], 20, 10, 0, 0, 7); c.fill(); } else if (D.state < -0.35) { c.fillStyle = 'rgba(20,10,20,0.22)'; c.beginPath(); c.ellipse(p[0], p[1], 20, 10, 0, 0, 7); c.fill(); }
      for (let i = 0; i < n; i++) { hi++; const x = p[0] - 16 + (i % 4) * 9 + h2(hi, 1) * 3, y = p[1] - 3 + Math.floor(i / 4) * 9 + h2(hi, 2) * 3, lit = (night || dusk) && h2(hi, 7) < 0.35 + D.state * 0.4 && !(L.curfew === 2 && night && h2(hi, 8) < 0.5);
        const hs = house(x, y, hi, { lit, wall: D.state < -0.5 ? (night ? '#3f3c38' : '#b0a890') : null });
        if (h2(hi, 4) < L.smoke * (0.75 + D.state * 0.3)) smoke(x + 2, y - hs[3] - 3, hi);
        if (h2(hi, 5) < L.sick * (id === 'quay' || id === 'church' ? 1.3 : 0.6)) cross(x + hs[2] - 2, y - 2); } }
    // All Hallows on its knoll
    { const p = PIC.church; px(p[0] + 2, p[1] - 9, 12, 9, walls[0]); px(p[0] + 1, p[1] - 11, 14, 2, roofs[0]); px(p[0] + 12, p[1] - 20, 5, 20, st); px(p[0] + 13, p[1] - 23, 3, 3, roofs[0]); px(p[0] + 14, p[1] - 26, 1, 3, '#2a1c10'); px(p[0] + 13, p[1] - 25, 3, 1, '#2a1c10'); if (mourn) px(p[0] + 13, p[1] - 16, 3, 5, '#15131a'); }
    // the mill
    { const p = PIC.mill; px(p[0] - 6, p[1] - 8, 9, 8, walls[1]); px(p[0] - 7, p[1] - 10, 11, 2, roofs[1]); const a = t * (0.6 + L.goods); for (let i = 0; i < 4; i++) { const an = a + i * Math.PI / 2; px(p[0] - 9 + Math.cos(an) * 3, p[1] - 3 + Math.sin(an) * 3, 1, 1, '#4a3420'); } px(p[0] - 9, p[1] - 3, 1, 1, '#2a1c10'); }
    // works: scaffolding, then the thing itself
    const scaff = (x, y, pr) => { for (let i = 0; i < 3; i++) px(x - 4 + i * 4, y - 9, 1, 9, '#6a4a2a'); px(x - 4, y - 9, 9, 1, '#6a4a2a'); px(x - 4, y - 5, 9, 1, '#6a4a2a'); px(x - 3, y - Math.round(pr * 8), 7, Math.round(pr * 8), 'rgba(216,200,160,0.85)'); if ((t * 2 | 0) % 2) px(x + 3, y - 11, 2, 2, '#f0d480'); };
    for (const id in L.works) { const w = L.works[id], p = WPOS[id]; if (w.state === 'building' || w.state === 'halted') { scaff(p[0], p[1], w.progress); continue; } if (w.state !== 'done') continue; const x = p[0], y = p[1];
      if (id === 'loft') { px(x - 4, y - 12, 10, 4, '#8a6a3a'); px(x - 5, y - 13, 12, 1, roofs[1]); px(x - 4, y - 8, 10, 8, walls[2]); }
      else if (id === 'wheel') { for (let i = 0; i < 6; i++) { const an = t * 1.2 + i * Math.PI / 3; px(x + Math.cos(an) * 3.5, y - 4 + Math.sin(an) * 3.5, 1, 1, '#6a4a2a'); } px(x, y - 4, 1, 1, '#2a1c10'); }
      else if (id === 'conduit') { px(x - 2, y - 2, 5, 2, '#c8c4bc'); px(x - 1, y - 2, 3, 1, '#6ab0e8'); px(x, y - 5, 1, 3, '#c8c4bc'); if ((t * 4 | 0) % 2) px(x + 1, y - 4, 1, 2, '#bfe0f8'); }
      else if (id === 'hall') { px(x - 6, y - 9, 13, 3, '#b8323a'); px(x - 5, y - 10, 11, 1, '#b8323a'); for (let i = 0; i < 4; i++) px(x - 5 + i * 4, y - 6, 1, 6, '#6a4a2a'); }
      else if (id === 'infirmary') { house(x - 3, y, 2, { w: 8, h: 6, wall: '#f4f0e4', roof: '#6a8a9a' }); px(x, y - 5, 1, 3, '#3a8a4a'); px(x - 1, y - 4, 3, 1, '#3a8a4a'); }
      else if (id === 'gate') { px(x - 4, y - 12, 4, 12, st); px(x + 3, y - 12, 4, 12, st); px(x, y - 9, 3, 9, '#5a3a1a'); px(x - 4, y - 14, 11, 2, '#6a4a2a'); }
      else if (id === 'watch') { house(x - 3, y, 1, { w: 6, h: 5, roof: '#34508f' }); }
      else if (id === 'forge') { house(x - 3, y, 3, { w: 7, h: 5, roof: '#4a4648' }); px(x - 1, y - 3, 3, 3, (t * 5 | 0) % 2 ? '#f08a2a' : '#f0c040'); smoke(x + 2, y - 9, 77); }
      else if (id === 'bridge') { px(x - 3, y - 1, 9, 2, '#8a6a3a'); for (let i = 0; i < 3; i++) px(x - 2 + i * 3, y + 1, 1, 8, '#6a4a2a'); px(x - 3, y - 3, 9, 1, '#6a4a2a'); }
      else if (id === 'school') { house(x - 3, y, 4, { w: 7, h: 5 }); px(x, y - 12, 3, 3, '#6a4a2a'); px(x + 1, y - 11, 1, 2, '#f0d480'); }
      else if (id === 'beacon') { px(x - 1, y - 2, 4, 2, '#2a1c10'); if (s.flags.battle_due || s.day % 7 === 0) { px(x, y - 5 - ((t * 6 | 0) % 2), 2, 3, '#f08a2a'); px(x, y - 3, 2, 1, '#f0d480'); } }
      else if (id === 'charter') { px(x, y - 12, 1, 12, '#6a4a2a'); const cs = ['#b8323a', '#d9a83a', '#34508f', '#4f7a48']; for (let i = 0; i < 4; i++) px(x + (i % 2 ? 1 : -3), y - 11 + i * 2 + ((t * 3 | 0) % 2), 3, 1, cs[i]); }
      else if (id === 'row') { for (let i = 0; i < 4; i++) house(x - 10 + i * 6, y + 2, i + 9, { w: 4, h: 3, roof: '#b89a54' }); } }
    // lamps
    if ((night || dusk) && L.lamps > 0.2) for (let i = 0; i < 12; i++) if (i / 12 < L.lamps) { const x = 50 + i * 10, y = 61 + Math.round(Math.sin(x * 0.05) * 2); px(x, y - 3, 1, 3, '#2a1c10'); px(x, y - 4, 1, 1, '#f8e08a'); c.fillStyle = 'rgba(248,224,138,0.16)'; c.fillRect(x - 2, y - 6, 5, 5); }
    // tents for the Fen folk (until Fen Row is built)
    if (!L.housed) { const n = Math.round(L.refugees * 14); for (let i = 0; i < n; i++) { const x = PIC.green[0] - 22 + (i % 7) * 5, y = PIC.green[1] + 8 + Math.floor(i / 7) * 5; px(x, y, 4, 1, '#e8e0cc'); px(x + 1, y - 1, 2, 1, '#e8e0cc'); px(x + 1, y - 2, 1, 1, '#c8c0a8'); } }
    // people: the crowd in the market, the watch, the dole line, the levy on the Green
    const man = (x, y, col) => { px(x, y - 2, 1, 2, col); px(x, y - 3, 1, 1, '#e8c8a0'); };
    if (!(night && L.curfew)) { const n = Math.round(L.crowd * (night ? 4 : 16)); for (let i = 0; i < n; i++) { const a = t * 0.25 + i * 1.7, x = PIC.market[0] - 4 + Math.sin(a) * (10 + (i % 5) * 3) + (i % 3) * 14, y = 67 + Math.cos(a * 0.8 + i) * 3; man(x, y, ['#7a4a44', '#4f7a48', '#34508f', '#8a6a3a', '#6a4a7a'][i % 5]); } }
    for (let i = 0; i < Math.round(L.guards * 6); i++) { const a = t * 0.18 + i * 1.3, x = 56 + ((a * 14 + i * 37) % 110), y = 62 + Math.round(Math.sin(x * 0.05) * 2); man(x, y, '#b8323a'); if (night) px(x + 1, y - 2, 1, 1, '#f8e08a'); }
    for (let i = 0; i < Math.round(L.queue * 9); i++) man(WPOS.loft[0] + 8 + i * 2, WPOS.loft[1] + 2, ['#8a6a3a', '#7a7a6a', '#6a4a44'][i % 3]);
    for (let i = 0; i < Math.round(L.levy * 12); i++) { const x = PIC.green[0] - 14 + (i % 6) * 3, y = PIC.green[1] - 6 + Math.floor(i / 6) * 4; man(x, y, '#8a7a5a'); px(x + 1, y - 5, 1, 4, '#c8c4bc'); }
    for (let i = 0; i < Math.round(L.beggars * 4); i++) px(PIC.market[0] + 10 + i * 3, 70, 2, 2, '#5a5048');
    // boats on the Harrow; the League's toll-boat when the blockade is on
    for (let i = 0; i < Math.round(L.stalls * 4); i++) { const x = 70 + i * 22 + Math.sin(t * 0.3 + i) * 4, y = 112 + (i % 2) * 2; px(x, y, 6, 2, '#6a4a2a'); px(x + 2, y - 5, 1, 5, '#2a1c10'); px(x + 3, y - 5, 3, 3, '#f1e6c8'); }
    if (blockade() > 0) { const x = 164, y = 113; px(x, y, 8, 2, '#3a3a40'); px(x + 3, y - 6, 1, 6, '#15131a'); px(x + 4, y - 6, 3, 3, '#7a7a80'); }
    // bunting and flags
    if (L.banners === 'festive') { const cs = ['#b8323a', '#d9a83a', '#34508f', '#f1e6c8']; for (let i = 0; i < 16; i++) px(52 + i * 2, 50 + Math.round(Math.sin(i * 0.4) * 2), 1, 2, cs[i % 4]); flag(PIC.green[0], PIC.green[1] - 6, '#d9a83a'); }
    if (L.banners !== 'none') flag(PIC.market[0] + 2, PIC.market[1] - 6, mourn ? '#15131a' : '#b8323a', mourn ? null : '#d9a83a');
    if (r.fever) { const p = PIC.quay; px(p[0] - 4, p[1] + 9, 3, 2, '#f08a2a'); smoke(p[0] - 3, p[1] + 8, 5); }
  }

  const bar = k => { const r = R(), v = Math.round(r.lv[k]), m = r.last && r.last.day === S().day ? r.last.moved[k] || 0 : 0, col = v < 30 ? '#b8323a' : v < 50 ? '#c9a04a' : '#4f7a48';
    return '<div style="flex:1 1 46%;min-width:0;font-size:11px;line-height:1.2"><b>' + NAME[k] + '</b> <span style="color:#6a4a2a">' + word(k) + '</span>' + (Math.abs(m) >= 1 ? ' <span style="color:' + (m > 0 ? '#2f6a34' : '#a02a2a') + '">' + (m > 0 ? '&#9650;' : '&#9660;') + '</span>' : '') + '<div style="height:6px;background:#b8a67c;border:1px solid #1b1520;margin-top:1px"><i style="display:block;height:100%;width:' + v + '%;background:' + col + '"></i></div></div>'; };
  const bars = ks => '<div style="display:flex;flex-wrap:wrap;gap:5px 10px">' + ks.map(bar).join('') + '</div>';
  const kick = t => 'Day ' + S().day + ' · ' + (gone() ? 'the ledger, in the Queen\'s hand' : 'the Chamberlain\'s ledger') + (t ? ' · ' + t : '');
  const voice = () => gone() ? 'Queen Elinor' : A;
  let raf = 0;
  function picture() {
    const ids = Object.keys(DISTRICTS), lab = id => { const p = PIC[id], st = id === 'keep' ? 0 : look().districts[id].state; return '<span data-d="' + id + '" style="position:absolute;left:' + (p[0] / 176 * 100).toFixed(1) + '%;top:' + ((p[1] + (id === 'keep' ? 12 : 8)) / 124 * 100).toFixed(1) + '%;transform:translate(-50%,0);font-size:9px;line-height:1.25;font-weight:700;white-space:nowrap;padding:1px 4px;border:1px solid #1b1520;cursor:pointer;background:' + (st < -0.35 ? '#7a2a2a;color:#fff3d8' : st > 0.35 ? '#f0d480;color:#2a1c10' : '#fff3d8;color:#2a1c10') + '">' + esc(id === 'keep' ? 'The Keep' : DISTRICTS[id].n) + '</span>'; };
    return '<div id="realmpicw" style="position:relative;border:2px solid #1b1520;line-height:0;margin:0 -4px"><canvas id="realmpic" width="176" height="124" style="width:100%;display:block;image-rendering:pixelated;image-rendering:crisp-edges"></canvas>' + ['keep'].concat(ids).map(lab).join('') + '</div>';
  }
  function wire() {
    if (typeof document === 'undefined') return; const cv = document.getElementById('realmpic'); if (!cv) return; cancelAnimationFrame(raf); const t0 = performance.now();
    const loop = () => { if (!cv.isConnected) return; draw(cv, (performance.now() - t0) / 1000 + 10); raf = requestAnimationFrame(loop); }; loop();
    const go = id => { UI().close(); id === 'keep' ? keep() : district(id); };
    for (const el of document.querySelectorAll('#realmpicw span')) el.onclick = e => { e.stopPropagation(); go(el.dataset.d); };
    cv.onclick = e => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 176, y = (e.clientY - b.top) / b.height * 124; let best = null, bd = 30; for (const id in PIC) { const d = Math.hypot(PIC[id][0] - x, PIC[id][1] - y); if (d < bd) { bd = d; best = id; } } if (best) go(best); };
  }
  const TEACH = { ledger: 'This is Underwall as I keep it, sire: a picture first, because you were never one for columns. Tap any part of the town to hear how it fares. Nothing here needs doing today.', works: 'New this morning, sire: the Crown may build. One work at a time, paid for when it is begun, and it stands in the town when it is done. I would start small.', orders: 'Standing orders, sire: the dole, the tax, the tolls, the watch, the levy, the curfew. Each one helps somebody and costs somebody else, and once changed it must stand three days.', posts: 'One more tool, sire. You may lend the town a person: Ser Wat to the levy, Father Anselm to the sick. Two at a time, a few days each. They come back with a story.', crises: 'When something will not wait, sire, I shall bring it to you here with the choices as I see them. If you say nothing by nightfall, the matter settles itself, and seldom well.' };
  const TEACH_Q = { works: 'The Crown may build: one work at a time.', orders: 'Standing orders hold three days once changed.', posts: 'Two of the household may be lent to the town at a time.', crises: 'A matter left until nightfall settles itself.', ledger: 'The town, as he drew it.' };
  function teach() { const r = R(); for (const k of ['ledger', 'works', 'orders', 'crises', 'posts']) if (unlocked(k) && !r.told[k] && (k !== 'crises' || r.pend)) { r.told[k] = S().day; return (gone() ? TEACH_Q : TEACH)[k]; } return null; }
  function open() {
    const ui = UI(); if (!ui) return; const r = R(), s = S();
    if (!unlocked('ledger')) { if (ui.sheet) return ui.sheet(); return; }
    const c = pending(), t = teach(), L = look(), tod = G.tod();
    const line = t || (c ? 'One thing wants your word: ' + c.title.toLowerCase() + '.' : L.mood === 'high' ? (gone() ? 'The town is in good heart. He would have pretended not to be pleased.' : 'The town is in good heart, sire. I take no credit. I take a little credit.') : L.mood === 'low' ? (gone() ? 'The town is carrying a great deal.' : 'The town is carrying a good deal, sire. It can be helped; that is what the pages after this one are for.') : (gone() ? 'The town holds.' : 'The town holds, sire. Tap a quarter of it and I will tell you how.'));
    const ops = []; if (c) ops.push({ t: c.title, note: c.good ? 'a windfall: wants your word today' : 'wants your word today', wide: true, on: matter });
    if (unlocked('works')) ops.push({ t: 'The works', note: building().length ? building().map(id => WORKS[id].n + ', ' + Math.ceil(r.works[id].left) + 'd').join(' · ') : 'the masons are idle', on: works });
    if (unlocked('orders')) ops.push({ t: 'Standing orders', note: Object.keys(ORDERS).filter(id => r.ord[id] !== (id === 'dole' || id === 'levy' || id === 'curfew' ? 0 : 1)).map(id => ORDERS[id].o[r.ord[id]]).join(' · ') || 'all as your father left them', on: orders });
    if (unlocked('posts')) ops.push({ t: 'People to tasks', note: r.posts.length ? r.posts.map(p => POSTS[p.id].who.replace(/^(Ser|Master|Mistress|Lady|Father|Brother|Queen) /, '') + ' ' + p.left + 'd').join(' · ') : 'nobody is lent to the town', on: people });
    ops.push({ t: 'The realm sheet', note: 'estates, treasury, skills', quiet: true, on: () => ui.sheet && ui.sheet() }); ops.push({ t: 'Close the ledger', quiet: true });
    ui.card({ kicker: kick(), title: 'Underwall, ' + (tod === 'night' ? 'by night' : tod === 'dusk' ? 'at dusk' : 'this ' + (G.hour() < 12 ? 'morning' : 'afternoon')), cls: 'ledger', body: [picture(), bars(LV), '<span style="font-size:12px;color:#6a4a2a">Treasury <b>' + Math.round(s.treasury) + '</b> · Granary <b>' + s.granary + '</b> wk · Approval <b>' + G.approval + '</b> · Host <b>' + G.host().men + '</b></span>'], advice: [[voice(), line]], options: ops });
    wire(); G.save();
  }
  const fxText = fx => Object.keys(fx || {}).filter(k => NAME[k]).map(k => NAME[k] + (fx[k] > 0 ? ' +' : ' −')).join(', ');
  function keep() {
    const h = G.host(), r = R();
    UI().card({ kicker: kick('Harrow Keep'), title: 'The wall and the Host', cls: 'ledger', body: [bars(['wall', 'bread']), esc(h.note), 'The Host musters <b>' + h.men + '</b>' + (h.levy ? ' (' + h.levy + ' of them the town levy)' : '') + '. Strength ' + (h.strength >= 1.06 ? 'well above' : h.strength >= 1.01 ? 'above' : h.strength >= 0.97 ? 'at' : 'below') + ' its roll; heart ' + (h.morale >= 1.05 ? 'high' : h.morale >= 0.99 ? 'steady' : 'low') + '.'],
      advice: [[voice(), gone() ? 'The wall is the town\'s too. He said so often.' : 'What the town is, the Host carries out of the gate with it, sire: its bread in their bellies, its spears in their hands, its heart or the lack of it.']], options: [{ t: 'Back to the town', on: open }] });
  }
  function district(id) {
    const D = DISTRICTS[id], r = R(), L = look(), ops = [], body = [bars(D.lv), esc(L.districts[id].note)];
    if (id === 'green' && r.rf > 0.05) body.push('About ' + Math.round(r.rf * 260 / 10) * 10 + ' of the Fen folk are here' + (built('row') ? ', in Fen Row.' : ', under canvas.'));
    for (const p of r.posts) if (POSTS[p.id].d === id) body.push('<b>' + esc(POSTS[p.id].who) + '</b> is here, to ' + esc(POSTS[p.id].task) + ': ' + p.left + ' day' + (p.left > 1 ? 's' : '') + ' more.');
    for (const w in WORKS) if (WORKS[w].d === id) { const st = wst(w), W2 = WORKS[w]; if (st === 'done') body.push('&#9670; ' + esc(W2.n) + ' stands here.'); else if (st !== 'none') body.push('&#9874; ' + esc(W2.n) + ': ' + (st === 'halted' ? 'halted' : Math.ceil(r.works[w].left) + ' day' + (Math.ceil(r.works[w].left) > 1 ? 's' : '') + ' to go') + '.');
      else if (unlocked('works') && !(W2.from > S().day)) { const no = canBuild(w); ops.push({ t: 'Build: ' + W2.n, note: no || W2.c + ' crowns · ' + W2.t + ' days', off: !!no, on: () => work(w, () => district(id)) }); } }
    if (unlocked('posts')) for (const p in POSTS) if (POSTS[p].d === id && !postOf(p)) { const no = canPost(p); if (!no) ops.push({ t: 'Send ' + POSTS[p].who + ' to ' + POSTS[p].task, note: POSTS[p].t + ' days', on: () => { post(p); district(id); } }); }
    ops.push({ t: 'Back to the town', on: open });
    UI().card({ kicker: kick(), title: D.n, cls: 'ledger', body: ['<i>' + esc(D.what.charAt(0).toUpperCase() + D.what.slice(1)) + '.</i>'].concat(body), options: ops });
  }
  function work(id, back) {
    const w = WORKS[id], no = canBuild(id), fx = Object.assign({}, w.fx, w.once);
    UI().card({ kicker: kick(DISTRICTS[w.d].n), title: w.n, cls: 'ledger', body: [esc(w.say), '<b>' + w.c + ' crowns</b>, paid now · <b>' + w.t + ' days</b>' + (R().ord.levy === 2 ? ' (longer while one man in five is with the levy)' : '') + (fxText(fx) ? ' · ' + fxText(fx) + ', every night once it stands' : '')],
      options: [{ t: wst(id) === 'halted' ? 'Set the men back to it' : 'Build it', note: no || 'the treasury has ' + Math.round(S().treasury), off: !!no, on: () => { build(id); if (UI().snd) UI().snd('coin'); (back || works)(); } }, { t: 'Not now', on: back || works }] });
  }
  function works() {
    const r = R(), ops = [], ids = Object.keys(WORKS).filter(id => !(WORKS[id].from > S().day));
    for (const id of ids) { const w = WORKS[id], st = wst(id), o = r.works[id]; if (st === 'done') continue;
      if (st === 'building') ops.push({ t: '⚒ ' + w.n, note: DISTRICTS[w.d].n + ' · ' + Math.ceil(o.left) + ' day' + (Math.ceil(o.left) > 1 ? 's' : '') + ' to go · tap to halt', on: () => { halt(id); works(); } });
      else { const no = canBuild(id); ops.push({ t: w.n, note: DISTRICTS[w.d].n + ' · ' + (st === 'halted' ? 'halted' + (no ? ' · ' + no : ' · tap to resume') : w.c + ' crowns · ' + w.t + ' days' + (no ? ' · ' + no : '')), off: !!no && !(st === 'halted' && !no), on: () => work(id) }); } }
    const done = Object.keys(WORKS).filter(built); ops.push({ t: 'Back to the town', on: open });
    UI().card({ kicker: kick(), title: 'The Crown\'s works', cls: 'ledger', body: ['Treasury <b>' + Math.round(S().treasury) + '</b> crowns · ' + (slots() > 1 ? 'two gangs of masons' : 'one gang of masons') + ' · ' + (building().length ? building().length + ' at work' : 'idle') + '.', done.length ? 'Standing: ' + done.map(id => esc(WORKS[id].n.replace(/^(A|The) /, ''))).join('; ') + '.' : ''], options: ops });
  }
  function orders() {
    const r = R(), ops = Object.keys(ORDERS).map(id => { const o = ORDERS[id], w = orderWait(id); return { t: o.n + ': ' + o.o[r.ord[id]], note: w ? 'stands ' + w + ' more day' + (w > 1 ? 's' : '') : 'may be changed', on: () => order(id) }; });
    ops.push({ t: 'Back to the town', on: open });
    UI().card({ kicker: kick(), title: 'Standing orders', cls: 'ledger', body: ['These hold until you change them. Each helps somebody and costs somebody else.'], options: ops });
  }
  function order(id) {
    const o = ORDERS[id], r = R(), w = orderWait(id);
    UI().card({ kicker: kick('standing orders'), title: o.n, cls: 'ledger', body: w ? ['<i>Changed on day ' + r.ordDay[id] + ': it must stand ' + w + ' more day' + (w > 1 ? 's' : '') + ' before it is changed again.</i>'] : [],
      options: o.o.map((t, i) => ({ t: (r.ord[id] === i ? '● ' : '○ ') + t, note: o.say[i] + (fxText(o.fx[i]) ? ' (' + fxText(o.fx[i]) + ')' : ''), off: r.ord[id] !== i && !!w, on: () => { if (r.ord[id] !== i) setOrder(id, i); orders(); } })).concat([{ t: 'Back', on: orders }]) });
  }
  function people() {
    const r = R(), ops = [];
    for (const p of r.posts) { const P = POSTS[p.id]; ops.push({ t: '● ' + P.who + ': ' + P.task, note: DISTRICTS[P.d].n + ' · ' + p.left + ' day' + (p.left > 1 ? 's' : '') + ' more · tap to recall', on: () => { recall(p.id); people(); } }); }
    for (const id in POSTS) { if (postOf(id)) continue; const P = POSTS[id], no = canPost(id); ops.push({ t: P.who + ': ' + P.task, note: DISTRICTS[P.d].n + ' · ' + P.t + ' days' + (fxText(P.fx) ? ' · ' + fxText(P.fx) : '') + (no ? ' · ' + no : ''), off: !!no, on: () => { post(id); people(); } }); }
    ops.push({ t: 'Back to the town', on: open });
    UI().card({ kicker: kick(), title: 'People to tasks', cls: 'ledger', body: ['Two of the household may be lent to the town at a time. While they are there, they are not here.'], options: ops });
  }
  function matter() {
    const c = pending(); if (!c) return open(); const s = S();
    UI().card({ kicker: kick(DISTRICTS[c.d] ? DISTRICTS[c.d].n : ''), title: c.title, cls: 'ledger', body: [esc(c.text)], advice: [[voice(), gone() ? 'If nothing is said by nightfall it will settle itself.' : 'Your word by nightfall, sire, or it settles itself: "' + c.opts[c.def].t + '"']],
      options: c.opts.map((o, i) => ({ t: o.t, note: (o.note || '') + (o.cost && s.treasury < o.cost ? ' · the treasury has not got it' : ''), off: !!(o.cost && s.treasury < o.cost), on: () => { const res = decide(i); if (res) UI().card({ kicker: kick(), title: o.t, cls: 'ledger', body: [esc(o.out)], moved: res.moved, options: [{ t: 'Back to the town', on: open }, { t: 'Close the ledger', quiet: true }] }); } })).concat([{ t: 'Later today', quiet: true }]) });
  }
  Object.assign(API, { open, sheet: open, draw, district, works, orders, people, matter, keep, PIC });

  /* ---------------- reaching it: the Chamberlain's menu, a tag on the strip, the council table ---------------- */
  const badge = () => pending() ? '!' : unlocked('works') && !building().length && S().treasury >= 150 && S().day < 28 ? '·' : '';
  if (typeof window !== 'undefined' && window.Advisor && Advisor.add) try { Advisor.add({ id: 'realm', order: 30, label: () => unlocked('ledger') ? 'The town & realm' : 'The realm', hint: () => unlocked('ledger') ? 'the ledger of Underwall: works, orders, people' : 'estates, treasury, granary, neighbours', badge: () => unlocked('ledger') ? badge() : '', open }); } catch (er) { console.error(er); }
  if (UI() && typeof document !== 'undefined') {
    try { UI().addSpot({ id: 'ledger', name: 'The town ledger', where: 'council chamber, north range, first floor', why: 'Underwall as a picture: its bread, its health, its trade; the Crown\'s works, the standing orders, and who is lent to the town.', a: 'N1', x: 25.2, y: 10.9, z: 3.4, r: 1.6, label: () => unlocked('ledger') ? 'The town ledger' : null, go: open }); } catch (er) { console.error(er); }
    const row = document.getElementById('hrow');
    if (row) { const b = document.createElement('button'); b.id = 'bledger'; b.style.cssText = 'display:none;border-left-width:2px;padding:5px 8px;font-size:11px;background:#c9a04a;color:#2a1c10;box-shadow:inset 0 2px 0 #f0d480,inset 0 -3px 0 #96702a'; row.appendChild(b);
      b.onclick = e => { e.stopPropagation(); if (!UI().isOpen()) open(); };
      // under the railroad the strip has one line and no second thing to do: the button shows only in the town, or when the way leads there (the ledger keeps the page)
      const rail = () => { try { return typeof Phase !== 'undefined' && Phase.active(); } catch (er) { return false; } };
      const townNow = () => { try { const A = Castle.api, c = A && A.cur(); if (c && UI().isTown(c.id)) return true; const n = typeof Advisor !== 'undefined' && Advisor.now ? Advisor.now() : null, t = n && n.to && Advisor.resolve ? Advisor.resolve(n.to) : null; return !!(t && UI().isTown(t.a)); } catch (er) { return false; } };
      const tag = () => { const on = unlocked('ledger') && (!rail() || townNow()), t = 'Town' + (pending() ? ' !' : ''); if (b.textContent !== t) b.textContent = t; b.style.display = on ? '' : 'none'; };
      G.on('change', tag); G.on('day', tag); API.on('change', tag); setTimeout(tag, 0); try { UI().hook('enter', () => setTimeout(tag, 0)); if (typeof window !== 'undefined') window.addEventListener('load', () => { try { if (typeof Phase !== 'undefined' && Phase.on) Phase.on(() => setTimeout(tag, 0)); } catch (er) { } tag(); }); } catch (er) { console.error(er); } }
  }
  // the realm's cases join the written ones, so `later` and the docket find them
  if (typeof GameData !== 'undefined' && GameData.C) for (const c of CASES) { if (typeof c.text === 'function') { const f = c.text; Object.defineProperty(c, 'text', { get: f, enumerable: true }); } GameData.C[c.id] = c; }
  // a seat on the roll: the docket takes five matters in queue order, and the story's own come first.  When the
  // day's written cases leave the fifth seat to leftovers, a realm case that is due is moved up into it.
  G.on('day', () => { try { const s = S(), d = s.day, q = s.queue, i = q.findIndex(x => x.day <= d && mine(x.id)); if (i < 4 || d % 7 === 0 || d >= 28 || typeof GameData === 'undefined') return;
    const today = (GameData.DAYS && GameData.DAYS[d] || []).filter(id => q.some(x => x.id === id)).length; if (today > 4) return; const x = q.splice(i, 1)[0]; let n = 0, at = q.length; for (let j = 0; j < q.length; j++) if (q[j].day <= d && ++n === 4) { at = j + 1; break; } q.splice(at, 0, x); } catch (er) { console.error(er); } });
  if (typeof Townfolk !== 'undefined' && Townfolk.on) Townfolk.on('line', c => { if (!c || !unlocked('ledger') || Math.random() > 0.3) return null; return say(c.job === 'child' || c.age === 'child' ? 'child' : c.job || c.area); });
  R(); publish();
  return API;
})();
if (typeof window !== 'undefined') window.Realm = Realm;
