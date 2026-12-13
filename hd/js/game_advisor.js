'use strict';
/*
 * Ambrose Thistlewood, the King's Chamberlain (docs/DESIGN.md, section 18).  He was Edric's quartermaster through
 * twenty years of other kings' wars; now he is the king's guide, his menu and his company.  Global `Advisor`.
 *
 *   IN THE WORLD   he is one of the household (game_staff.js): his own bed and desk, his own timetable when the king
 *                  walks alone, and at the king's shoulder when asked, in the castle and in the town.
 *   THE BELL       Advisor.summon(): he comes running from wherever he is, through the right door, after the time the
 *                  real route takes.  Beside the king, the bell (or a tap on him) opens his ledger.
 *   THE LEDGER     Advisor.open(): the menu.  Sections are registered with
 *                    Advisor.add({ id, label, hint, order, when(), badge(), open() })
 *                  (before or after this file loads; the same id replaces).  Everything in it is also reachable without him.
 *   GUIDANCE       Advisor.now() is the what-now line; Advisor.say(text) is a bubble at him, or a note on the strip when he
 *                  is elsewhere; Advisor.teach(key) says a thing once, the first time it matters; Advisor.lead(kind)
 *                  is the line that follows a big thing and points at the next.
 *   THE WAY        Advisor.guide(target, { lead }): gold chevrons on the floor to the next door or stair on the real route
 *                  (Site.DOORS / STAIRS, the gate, the roads of the town), a marker at the end, an arrow at the screen edge.
 *                  With { lead: true } and him beside the king he walks ahead and waits at the doors.
 *                  target: a place id ('throne', 'table', 'bath', 'bed', 'map', 'train', 'gate', 'town'), 'area:ID',
 *                  'person:Name', or { a, x, y, z, label }.  Advisor.guideStep() is the next point to walk to (for tools).
 *   THE OPENING    GameData.OPENING = [{ id, day, say, goal: { area | spot | person | scene | flag | mission | today | event }, optional, from, until }]
 *                  soft objectives for the first days; a default list is below.
 *   THE WORDS      GameData.AMBROSE[key] = [lines] overrides any list in LINES below.
 *   AFTER DAY 28   he is gone.  Wilf carries the ledger, the queen gives the morning word, the bell opens the ledger.
 */
const Advisor = (function () {
  const AMB = 'Ambrose Thistlewood', KN = ['Ser Bryn Oakes', 'Ser Isolde Marrin', 'Ser Wat Dunmore', 'Ser Corwin Hale'];
  const $ = id => document.getElementById(id), S = () => Game.S, api = () => Castle.api, D = GameData, UI = GameUI, esc = UI.esc;
  const PH = () => { try { return typeof Phase !== 'undefined' && Phase.active() ? Phase : null; } catch (e) { return null; } };      // the row of phases (game_phase.js, docs/DESIGN.md 21); null when window.PHASE_OFF keeps the old soft objectives
  const pre = window.Advisor && window.Advisor._q ? window.Advisor._q : [];
  const AD = () => { const s = S(); if (!s.adv) s.adv = {}; const a = s.adv; if (a.with === undefined) a.with = true; a.knights = a.knights | 0; for (const k of ['i', 'vis', 'used', 'met', 'skip', 'told']) if (!a[k]) a[k] = {}; return a; };
  const gone = () => { const s = S(), f = s.flags; return !!(f.ambrose_fell || f.ambrose_dead || s.day > 28 || (s.day === 28 && f.battle4)); };
  const him = () => (typeof GameStaff !== 'undefined' && GameStaff.sprite(AMB)) || null;
  const dist = m => { const K = api().K(); return Math.hypot(K.x - m.x, K.y - m.y) + Math.abs(K.z - m.z) * 2; };
  const beside = () => { const m = him(); return !!m && dist(m) < 7; };
  const town = () => UI.isTown(api().cur().id);
  const aname = id => { const a = Castle.areas[id]; return a ? (a.short || a.name).replace(/^.*?: /, '').replace(/^Underwall · /, '') : id; };

  /* =====================================================================================
   * What he says.  GameData.AMBROSE[key] replaces any of these lists.
   * ===================================================================================== */
  const LINES = {
    summon: ['You rang. I was, for the record, mid-sandwich.', 'Here, sire. I ran. Tell no one; it sets a precedent.', 'You rang, and lo. What have we broken?', 'Present. Slightly out of breath, wholly at your service.', 'I came by the short way. There is no short way. I have made one.'],
    hello: ['What do you need, sire?', 'The ledger is open. So am I.', 'Ask me anything. I have a list, and where I have no list I have an opinion.', 'At your shoulder, sire, where I have been since Karst.', 'Speak, and it is as good as done. Or written down, which is nearly the same.'],
    dismiss: ['Then I shall go and frighten the kitchen accounts. Ring if you want me.', 'Walk well, sire. I am a bell away.', 'A king should be alone sometimes. I shall be at my desk, pretending not to wonder where you are.', 'As you like. I will be findable. I am always findable.'],
    join: ['Two paces back and a little to the left. You will hardly know I am here, except that everything will be easier.', 'Lead on, sire. I have my ledger and both knees.'],
    bedwait: ['I shall wait out here, sire, and count the tiles. There are four hundred and six.', 'Your chamber is yours. I will be at the door with the day, when you want it.', 'Even a chamberlain stops at the bedchamber. Especially a chamberlain.'],
    bathwait: ['I have seen you in a ditch at Karst, sire, and once was enough for both of us. I shall be in the games hall.', 'Greta rules in there. I wait out here, where it is dry and nobody throws a sponge.', 'Take your time. A clean king is a public good.'],
    arrive: ['Here we are.', 'And there it is, sire. Exactly where I left it.', 'This is the place.', 'Delivered. I do doors, stairs and kingdoms.'],
    leadgo: ['This way, sire. Keep up; I am fifty and I will not be passed by a king.', 'Follow the ledger, sire.', 'I know a way. I know all of them.', 'After me, then. Mind the third step, wherever we find one.'],
    pointgo: ['Follow the gold on the floor, sire. I had it laid specially.', 'That way. The arrows know.'],
    stopguide: ['As you like, sire. The place will keep.', 'Wandering is also governing. Go on.'],
    wander: ['No hurry, sire. The kingdom has waited forty years for something to happen; it can wait while you look at a tapestry.', 'Wander all you like. I only keep the list; I do not enforce it.', 'This is the right way to learn a castle: wrongly, and at leisure.', 'Take the long way round. I shall tell the day to wait.'],
    free: ['The time is your own, sire. I mean that. Nothing is due.', 'Nothing wants you this hour. That is not an oversight; it is a gift. Spend it badly.', 'You are at liberty. The garden, the games hall, the walls, your children: all of them are better than a ledger.', 'No duty until I say so, and I shall say so as late as I can.'],
    courtdone: ['Well ruled. Or ruled, at any rate, which is most of it.', 'They will argue about that one in the Boar\'s Regret tonight. Good. That is what a court is for.', 'You listened before you spoke. The last king did it the other way about.', 'Nobody left happy and nobody left wronged. I call that a morning.'],
    boxdone: ['Three signatures and nobody died. I have known worse paperwork.', 'Signed. Pike will be insufferable, which is how we know it is working.', 'Small things, sire. Kingdoms are mostly small things.'],
    mealdone: ['Fed. I shall inform Mistress Brask; she keeps a tally and it is not a forgiving one.', 'A fed king is a patient king. I have this embroidered somewhere.', 'Good. I never trusted a general who skipped breakfast.'],
    bathdone: ['You smell like a king again. The court can stop standing upwind.', 'Clean. I shall have it cried in the market.', 'Greta says you sang. I shall not say what.'],
    night: ['In bed by ten and tomorrow starts whole. I will see the keep locked, sire. I always do.', 'Sleep. I will have the day ready at your door at six.', 'Enough for one day. You did it honestly; that is the whole of the job.'],
    ride: ['Come back tired and filthy and in one piece, in rising order of importance.', 'A ride takes the afternoon. Go with knights, or go alone for more renown and my grey hairs.', 'I will hold the keep. Try not to be heroic at anything larger than yourself.'],
    towngate: ['Alone, they will tell you the truth, and the town will like you for trusting it. With knights, everyone is polite and nobody says a thing. Choose by what you came to hear.', 'No knights and you will hear what Underwall thinks, cabbages and all. Knights and you will hear the weather.'],
    eventdone: ['That is the part they will remember, sire. Not the rulings.', 'Worth an hour of anyone\'s reign.', 'You came. It is astonishing how much of kingship is turning up.'],
    missionback: ['Back, and in one piece. I had the bath house warned the moment you were seen from the wall.', 'You are home. You are also filthy. One of these delights me.', 'The gate says you rode in like a man who had won. Did we win? No, tell me after the bath.'],
    battleback: ['You are alive. I have been standing at that gate since noon telling everyone I was not worried.', 'Home, sire. Bath, bread, bed. The kingdom can thank you in the morning.', 'I counted them out and I counted them back. I will tell you the number when you have eaten.'],
    personal: ['Tam has asked me how tall a boy must be to carry a standard. I said taller, and he has been standing on things all morning.', 'Wren corrected my addition yesterday. She was right. I have promoted her to deputy quartermaster.', 'The baby has decided my keys are hers. I have had a second ring made so that I may keep the first.', 'The queen asks whether you slept. I said like a soldier. She said that was what she was afraid of.', 'Twenty years ago this morning we were eating boot leather outside Karst. I mention it so the porridge seems better.', 'You talk in your sleep, sire. Mostly marching orders. Alys has stopped obeying them.', 'I walked the walls at five. Forty years of peace and somebody still polishes the gate. I find that hopeful.', 'Your brother, God rest him, never once asked what the day held. You ask every morning. It is the whole difference.', 'I dreamed the ledger balanced. I woke up and checked. It had not, but only by a goose.', 'Wren wishes it noted that she is nine and three quarters. It is noted.', 'I found your old campaign boots in a chest. I had them burned, with honours.'],
    family: ['"Brose", the children call me. I have been called worse by better-armed people and liked it less.', 'Tam means to be a soldier. I tell him the truth: it is mostly walking, and I carried the bread. He remains unconvinced.', 'Wren reads treaties for pleasure. One day she will run this kingdom and I shall ask her for a rise.', 'I stood godfather to none of them and behave as if to all three. Nobody has had the heart to correct me.', 'Ada took my finger yesterday and would not give it back. Best grip in the garrison.', 'The queen and I have an understanding: she tells me what you ought to do, and I arrange for it to be your idea.', 'When Tam was six he asked if I was a knight. I said no, I am the reason knights have boots. He saluted. I have never been so decorated.', 'If you want to know how the reign is going, sire, do not ask the council. Ask whether Wren is still humming.'],
    soldier: ['Karst. Eleven weeks, no bread, and you gave your ration to the drummer boy. I gave you mine. Neither of us has mentioned it since, so I am mentioning it.', 'A quartermaster learns one thing: an army is a stomach with opinions. So is a kingdom.', 'I once found four hundred pairs of boots in a town that swore it had none. Diplomacy is the same trade with better hats.', 'You never asked a man to hold a line you would not stand in. That is why they came home, the ones who did.', 'At the Carrow bridge you told me to save the pay chest. I saved the cook. We ate; the chest would have been no use.', 'I have been shot at for six different kings. You are the first one I would have volunteered for.', 'Do you remember the mule at Vessen? The one that outranked the captain? I think of him whenever Ser Humphrey speaks.', 'We slept in worse places than this castle, sire. I keep saying so to the draughts. They are unmoved.'],
    wit: ['Master Pike counts candles. I count Master Pike. Somebody must.', 'Ser Humphrey smiled on Tewsday. I have had the date entered in the chronicle.', 'Lady Crowe knows what I had for breakfast. I do not find this alarming. I find it efficient.', 'Mistress Brask and I have a treaty. I do not enter her kitchen with a ledger, and she does not enter my ledger with a cleaver.', 'Ser Wat asked me what a chamberlain does. I said: everything a king does not have to know was done. He is still thinking.', 'The fool has a song about me. It rhymes "Thistlewood" with "missing food". I have never been so accurately slandered.'],
    wise: ['Nobody will ever tell you that you got a ruling right. They will only stop mentioning it. Listen for the quiet.', 'Almost every choice pleases one estate and costs another. The trick is whose turn it is, and remembering.', 'You cannot be everywhere. Be at dinner. A hall forgives a great deal of a king it has watched eat.', 'When in doubt, sire, walk down to the town with no knights and buy a pie. It has never once failed.', 'The crown is heavy on purpose. If it sat light you would forget you had it on.', 'Peace is not the absence of soldiers, sire. It is forty years of somebody deciding small things fairly. Now it is you.'],
    lowtreasury: ['The treasury is thin, sire. Not empty. Thin. I have known armies marched further on less, and I marched them.'],
    lowgranary: ['The granary worries me more than Drossen does. Drossen at least sends letters.'],
    loved: ['They like you in Underwall, sire. They are surprised about it, which is the lasting kind of liking.'],
    sour: ['The town is sour this week. It will pass, or you will pass it. A pie in the market, no knights. I am serious.'],
    eve: ['It is the eve of it, sire. Eat well, sleep if you can, and let them see you unhurried. That is worth a regiment.'],
    where: ['I am {where}, sire, {act}. Ring and I come.'],
    ledger: ['He marked the page, Your Grace. I only turn them.', 'It\'s all in here, Your Grace. He wrote small so there\'d be room.', 'Master Thistlewood showed me how the ledger goes. I\'m to read it out and not have opinions. I have some anyway.', 'The queen says I\'m to carry it level, like a full cup.'],
    lastpages: ['"Day 27. If Wilf is reading this aloud, sire, then I am late for something, and for once it is not my fault. The boots are in the long chest. The bread is ordered through spring."', '"Tell Tam the standard is lighter than it looks, and heavier than he will ever say."', '"Wren has my abacus and my blessing. She needs neither."', '"Ada may keep the keys."', '"Sire: you were the only king I ever volunteered for. Eat your breakfast."', '"The ledger balances. I checked twice. Do not let Humphrey tell you otherwise."'],
  };
  const TEACH = {
    walk: 'Hold a finger on the floor and you walk to it, sire. Tap once and you walk there. Two fingers pinch the world nearer.',
    tags: 'Gold tags are doors and stairs. Pale ones are things a king may do. Tap one and your feet will find it.',
    people: 'Tap anyone and they will speak. It changes with the hour, and with how the town feels about you.',
    strip: 'The strip across the top is your day: the hour, your four needs, and what Underwall thinks of you.',
    court: 'Every ruling pleases one estate and costs another. And most of them walk back in a few days later, with friends.',
    advice: 'Finch sees the law, Gault the cost, Crowe the secrets, Bryn the soldiers. None of them is wrong. None of them is all of it.',
    box: 'The red box, sire: three writs a day, sign or refuse. Small things. Kingdoms are mostly small things.',
    needs: 'Food, rest, a wash and your spirits, sire. Let one run low and choices close to you. The household mends all four.',
    mission: 'You said you would see to it yourself, so the horses are at the bailey gate. A ride takes the afternoon.',
    town: 'The town is where your rulings land, sire. Walk it, and they will tell you how the reign is going.',
    escort: 'With knights at your back nobody throws anything, and nobody says anything. Choose by what you came to hear.',
    dinner: 'The great dinner, sire: choose the fare, then who sits at your right hand. The hall will notice who it was.',
    level: 'You have grown into the crown a size, sire. There is a skill point to spend: ask me, or tap the strip.',
    night: 'By ten the keep sleeps. In your own bed by then and tomorrow starts whole.',
    train: 'Garrick hands down one weapon a lesson, and Bryn drills it into you. Only what you have learned rides out with you.',
    map: 'The map table, sire: one act a day. A letter, a gift or an envoy. The answer walks into court in a few days.',
    battle: 'Arm at the bailey gate, sire. Regiments near the king hold longer, so be where it is worst.',
    lowfood: 'You have not eaten, sire. The hall feeds you at any hour, and I shall look at you like this until it does.',
    lowclean: 'I say this with love: the court has begun to stand upwind. The bath house is on the garden terrace.',
    events: 'Something happens in the keep or the town most days, at a set hour. Going is never required. It is usually the best part.',
    summon: 'The bell in the corner brings me, wherever I am. Tap me, and you have my ledger.',
    company: 'Walk alone, with me, or with knights at your back, and change it whenever you like. I shall not sulk. I shall keep a list.',
    battleeve: 'Tomorrow the Host stands to arms. Tonight: eat with them, sleep early, and spend any skill point you have saved.',
  };
  // The first day is guided and brisk (docs/DESIGN.md 15): it teaches by doing, and these wait for the day they first matter.
  const DAY1_OK = { lowfood: 1 };
  const PLACE = {      // a line the first time he walks into a place with the king
    court: 'The great court, sire. Everything in this keep is two doors from here, and so is every rumour.', bailey: 'The lower bailey: barracks, smithy, stables, and the gate to your town. The part of a castle that works for its living.',
    garden: 'The garden terrace. Chapel to the west, bath house in the middle, and a maze the queen pretends she cannot solve.', N0: 'The staff quarters. Knock, sire. They would never say so, but knock.',
    N1: 'The council chamber and the library. The map table is here, and so, most evenings, am I.', N2: 'The royal apartments. I stop at your chamber door; the rest of the floor is the children\'s, and they stop for nobody.',
    W0: 'The great hall. Breakfast, the midday bite, and the dinner the whole household gathers for. The kitchens are through the back.', W1: 'The throne room. It only looks like the chair does the work.',
    'W-1': 'The undercroft: cellar, stores and three cells. Perrin guards the wine and Maud the prisoners, with equal vigilance.', T0: 'The great tower. Guardroom below, treasury above, Master Reed at the top with his bottles, and the best view in Harrowmark over all.',
    BK0: 'The barracks. Ser Bryn keeps the training room at the far end; he has been wanting you in it.', CH0: 'The chapel. Father Anselm sings vespers at five, and never counts who comes. I do.',
    RC0: 'The bath house, and the games hall next door. The only two rooms in the keep where nobody may petition you.', market: 'Underwall. Your town, sire. Walk slowly; they have waited six months to look at you properly.',
  };
  // the story's words come first (GameData.AMBROSE, by its own names), then anything set under my key, then the lists above
  const ALIAS = { dismiss: 'dismissed', courtdone: 'after.court', eventdone: 'after.event', missionback: 'after.mission_success', missionfail: 'after.mission_fail', battleback: 'after.battle_won', battleheld: 'after.battle_held', battlelost: 'after.battle_lost', personal: 'smalltalk', wit: 'smalltalk' };
  const TEACHKEY = { box: 'redbox', mission: 'missions', dinner: 'dinners', level: 'skills', night: 'bed', train: 'training', lowfood: 'meals', lowclean: 'bath' };
  const INTRO = { W0: 'hall', W1: 'throne', N1: 'council', bailey: 'bailey', market: 'gate' };
  const dig = k => { let o = D.AMBROSE; for (const part of k.split('.')) o = o && o[part]; return Array.isArray(o) && o.length ? o : typeof o === 'string' && o ? [o] : null; };
  const L = k => dig(k) || (ALIAS[k] && dig(ALIAS[k])) || LINES[k] || LINES[{ missionfail: 'missionback', battleheld: 'battleback', battlelost: 'battleback' }[k]] || [''];
  const line = k => { const a = AD(), list = L(k), i = (a.i[k] = ((a.i[k] === undefined ? Math.floor(Math.random() * list.length) : a.i[k] + 1) % list.length)); return list[i]; };

  /* ---------- speaking: a bubble at him when he is beside the king, a note on the strip when he is not ---------- */
  let noteT = 0, sayQ = [];
  function note(text, from) { const n = $('hnote'); if (!n) return; n.innerHTML = '<b>' + esc(from || (gone() ? 'From the ledger' : 'From the Chamberlain')) + '</b><span>' + esc(text) + '</span>'; n.className = text.length > 90 ? 'more' : ''; n.style.display = 'block'; noteT = 8 + text.length * 0.05; }
  const hush = () => { const n = $('hnote'); if (n) n.style.display = 'none'; noteT = 0; };
  const quietNow = () => !!((window.Minis && Minis.open) || document.body.classList.contains('inscene'));      // a mini-game, the armoury wall, the horses, the gate, the rack: he waits his turn
  function say(text, o) {
    if (!text) return; o = o || {};
    if (UI.isOpen() || UI.speaking() || quietNow()) { if (sayQ.length < 3 && !sayQ.some(q => q[0] === text)) sayQ.push([text, o]); return; }      // one voice at a time: wait for the card, the scene or the other bubble
    const rail = !!PH();                                                                                                           // the railroad: the strip has one line.  What he cannot say in a bubble beside the king, he keeps to himself
    if (text.length > 170 && !o.verbs && !rail) return note(text, o.from);                                                                  // long things go in the note, which opens on a tap; bubbles stay small
    const m = him(); if (!gone() && m && dist(m) < 8) { const s = api().toScreen(m.x, m.y, m.z + 1); if (s[0] > -20 && s[0] < innerWidth + 20 && s[1] > 40 && s[1] < innerHeight) { hush(); UI.speak(m, { name: 'Ambrose', line: text, cls: 'amb', verbs: o.verbs, secs: o.secs }); return; } }
    if (rail) return false;
    note(text, o.from);
  }
  function teach(k) { const s = S(); if (!TEACH[k] || s.tips[k]) return; if (s.day === 1 && !DAY1_OK[k]) return; s.tips[k] = 1; const st = dig('teach.' + (TEACHKEY[k] || k)); const told = say((D.AMBROSE && typeof D.AMBROSE['teach_' + k] === 'string' && D.AMBROSE['teach_' + k]) || (st && st[0]) || TEACH[k], { secs: 9 }); if (told === false) delete s.tips[k]; }      // not beside the king under the railroad: taught the next time it comes up

  /* =====================================================================================
   * The plan of the place as a graph of areas, for the bell and for the way
   * ===================================================================================== */
  let G = null;
  function graph() {
    G = {}; const adj = GameStaff.adj(), put = (a, b, n, t, e) => (G[a] = G[a] || []).push({ to: b, n, t, e });
    for (const a in adj) for (const e of adj[a]) if (a !== 'town' && e.to !== 'town') put(a, e.to, e.n, e.t, e.e);
    if (typeof Village !== 'undefined' && Village.GATE && Castle.areas.market) { const g = Village.GATE; put('bailey', 'market', 'gate', [g.bailey[0], g.bailey[1], 0], [g.townArr[0], g.townArr[1], 0]); put('market', 'bailey', 'gate', [g.town[0], g.town[1], 0], [g.baileyArr[0], g.baileyArr[1], 0]);
      for (const l of Village.LINKS || []) { put(l.a, l.b, l.name, [l.pa[0], l.pa[1], 0], [l.ab[0], l.ab[1], 0]); put(l.b, l.a, l.name, [l.pb[0], l.pb[1], 0], [l.aa[0], l.aa[1], 0]); } }
  }
  const d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * 1.2 + Math.abs((p[2] || 0) - (q[2] || 0)) * 1.6;
  // the walk from p in area a to q in area b: { edges, len }
  function route(a, p, b, q) {
    if (!G) graph(); if (a === b) return { edges: [], len: d3(p, q) };
    let best = null, bc = 1e9;
    (function walk(at, pos, edges, cost, seen) { if (cost >= bc || edges.length > 9) return; if (at === b) { const c = cost + (q ? d3(pos, q) : 0); if (c < bc) { bc = c; best = edges; } return; }
      for (const e of G[at] || []) if (seen.indexOf(e.to) < 0) walk(e.to, e.e, edges.concat([e]), cost + d3(pos, e.t) + 1, seen.concat([e.to])); })(a, p, [], 0, [a]);
    return best ? { edges: best, len: bc } : null;
  }

  /* =====================================================================================
   * Company: Ambrose with the king or not, and knights (none, two, four)
   * ===================================================================================== */
  const knightList = () => KN.filter(n => !(n === KN[0] && S().flags.bryn_fell)).slice(0, AD().knights);
  function company() {
    if (!api() || !api().cur() || typeof GameStaff === 'undefined') return; const a = AD(), g = gone(), K = api().K();
    GameStaff.away(AMB, g); if (g) GameStaff.prop('Wilf', 'ledger', true);
    const e = GameStaff.errand(AMB);
    if (a.with && !g) { if (!e || e.kind !== 'adv') { const z = GameStaff.privy(K, api().cur().id); GameStaff.attach(AMB, { kind: 'adv', act: 'at the king\'s shoulder', at: z && !him() ? z.w[0] : null, delay: z ? 0 : undefined }); } }
    else if (e && e.kind === 'adv') GameStaff.detach(AMB);
    const list = knightList(); for (const n of KN) { const i = list.indexOf(n), ek = GameStaff.errand(n); if (i >= 0) { if (!ek || ek.kind !== 'esc' || ek.slot !== i) GameStaff.attach(n, { kind: 'esc', slot: i, act: 'escorting the king' }); } else if (ek && ek.kind === 'esc') GameStaff.detach(n); }
    S().escort = town() ? list.length : 0; if (typeof Townfolk !== 'undefined') Townfolk.drawEscort = true;
  }
  function setWith(on, quiet) { const a = AD(); if (gone()) return; if (a.with === !!on) return; if (!on && !quiet) say(line('dismiss')); a.with = !!on; lead_(null); company(); if (on && !quiet) say(line('join')); UI.react('company', { ambrose: !!on, knights: a.knights }); Game.save(); teach('company'); }
  function setKnights(n, quiet) { const a = AD(); n = n | 0; if (a.knights === n) return; a.knights = n; company(); if (!quiet) say(n ? (n > 2 ? 'All four. You will be the safest man in Harrowmark and the least informed.' : 'Bryn and Isolde, then. He will scowl and she will enjoy herself.') : 'No knights. Bryn will sulk in the training room; it does him good.'); UI.react('company', { ambrose: a.with, knights: n }); Game.save(); }

  /* ---------- the bell ---------- */
  let summoning = null;
  function summon() {
    if (gone()) return open(); const a = AD(), K = api().K(), id = api().cur().id; UI.snd('bell'); teach('summon');
    if (beside() && a.with) return open();
    const m = him(); a.with = true;
    if (m) { company(); summoning = { t: 0, eta: 0 }; return; }
    const w = GameStaff.where(AMB), P = w && w.k && GameStaff.places[w.k], from = P ? [P.ax === undefined ? P.x : P.ax, P.ay === undefined ? P.y : P.ay, P.z] : null;
    const r = from && P.a !== 'town' ? route(P.a, from, id, [K.x, K.y, K.z]) : null, secs = r ? Math.max(1.5, Math.min(16, r.len / 3.6)) : 6, last = r && r.edges.length ? r.edges[r.edges.length - 1] : null;
    const e0 = GameStaff.errand(AMB); if (e0 && e0.kind === 'adv') GameStaff.detach(AMB);
    GameStaff.attach(AMB, { kind: 'adv', act: 'running to the king', delay: secs, from: last ? last.n : null });
    const wt = whereText(); summoning = { t: 0, eta: secs, from: P ? aname(P.a) : null }; note((P ? 'He was ' + wt + '. ' : '') + 'He is on his way, at a run.', 'The bell'); UI.react('summon', {}); Game.save(); UI.hud();
  }
  function whereText() { if (gone()) return 'gone'; const w = GameStaff.where(AMB); if (!w) return 'somewhere'; if (w.follow) return 'with you'; return (w.a === 'town' ? 'in Underwall' : 'in ' + aname(w.a).replace(/^(The |the )?/, 'the ')) + ', ' + (w.moving ? 'on his way to be ' : '') + w.act; }

  /* =====================================================================================
   * The way: guide arrows
   * ===================================================================================== */
  let GD = null, gdT = 0;
  function resolve(t) {
    if (!t) return null; if (typeof t === 'object' && t.a) return t;
    if (typeof t === 'object' && t.person) t = 'person:' + t.person; if (typeof t !== 'string') return null;
    if (t === 'town') return { a: 'market', label: 'Underwall', why: PLACE.market };
    if (t === 'event') { const e = typeof GameEvents !== 'undefined' && GameEvents.EVENTS.find(q => q.day === S().day); if (!e || !Castle.areas[e.area]) return null; const sp = UI.SPOTS.find(q => q.ev === e); return sp ? { a: e.area, x: sp.x, y: sp.y, z: sp.z, r: 2.4, label: e.name } : { a: e.area, label: e.name }; }
    if (t.indexOf('area:') === 0) { const id = t.slice(5); return Castle.areas[id] ? { a: id, label: aname(id), why: PLACE[id] } : null; }
    if (t.indexOf('person:') === 0) { const name = t.slice(7); return { person: name, label: name, dyn: () => {
      const m = api().staff().find(q => !q.off && (q.canon === name || q.p.name === name || (q.rost && q.rost.name === name))); if (m) return { a: api().cur().id, x: m.x, y: m.y, z: m.z };
      const w = typeof GameStaff !== 'undefined' && GameStaff.where(name), P = w && w.k && GameStaff.places[w.k]; if (!w || w.a === 'away') return null; if (w.a === 'town') return { a: 'market' };
      return P && P.a === w.a ? { a: w.a, x: P.ax === undefined ? P.x : P.ax, y: P.ay === undefined ? P.y : P.ay, z: P.z } : { a: w.a }; } }; }
    const sp = UI.SPOTS.find(q => q.id === t); return sp ? { a: sp.a, x: sp.x, y: sp.y, z: sp.z, r: sp.r + 0.3, label: sp.name, why: sp.why, spot: sp } : null;
  }
  function guide(target, o) {
    o = o || {}; const t = resolve(target); if (!t) { stopGuide(true); return false; }
    if (t.dyn) { const p = t.dyn(); if (!p) { say('I cannot take you there just now, sire. They are out of the keep.'); return false; } Object.assign(t, p); }
    GD = { t, lead: !!o.lead && !gone() && AD().with, wp: null, pts: [], done: o.done, quiet: o.quiet }; gdT = 0; refreshGuide();
    if (GD && !o.quiet) { if (GD.lead && beside()) say(line('leadgo')); else if (!gone() && beside()) say(line('pointgo')); }
    lead_(GD && GD.lead ? () => GD && GD.wp ? [GD.wp.x, GD.wp.y, GD.wp.z, GD.wp.portal ? 1 : 0] : null : null);
    UI.hud(); return !!GD;
  }
  function lead_(fn) { const e = typeof GameStaff !== 'undefined' && GameStaff.errand(AMB); if (e) e.lead = fn; }
  function stopGuide(quiet) { if (!GD) return; GD = null; lead_(null); for (const k of ['gmark', 'garrow']) $(k).style.display = 'none'; if (!quiet) say(line('stopguide')); UI.hud(); }
  function refreshGuide() {
    if (!GD) return; const a = api(), cur = a.cur(), K = a.K(), t = GD.t;
    if (t.dyn) { const p = t.dyn(); if (p) { t.a = p.a; t.x = p.x; t.y = p.y; t.z = p.z; } }
    let wp = null;
    if (cur.id === t.a) { if (t.x === undefined) return arrived(); if (Math.hypot(K.x - t.x, K.y - t.y) < (t.r || 1.9) && Math.abs(K.z - (t.z || 0)) < 1.2) return arrived(); wp = { x: t.x, y: t.y, z: t.z || 0, portal: false, label: t.label }; }
    else { const r = route(cur.id, [K.x, K.y, K.z], t.a, t.x === undefined ? null : [t.x, t.y, t.z || 0]); if (!r || !r.edges.length) { GD = null; lead_(null); say('There is no way there from here that I know of, sire, and I know all of them.'); return; }
      const e = r.edges[0], p = cur.portals.find(q => q.name === e.n && q.to === e.to) || cur.portals.find(q => q.to === e.to) || { x: e.t[0], y: e.t[1], z: e.t[2] };
      wp = { x: p.x, y: p.y, z: p.z, portal: true, label: p.label || aname(e.to), name: p.name || e.n, to: e.to, hops: r.edges.length }; }
    GD.wp = wp; GD.pts = chev(wp);
  }
  // the gold chevrons on the floor: points along the walked path to the next door, stair or place
  function chev(wp) {
    const pts = []; try { const a = api(), K = a.K(), n = a.nearest(wp.x, wp.y, wp.z, 2.2), path = n && a.findPath(K.x, K.y, n[0], n[1]);
      if (path) for (let i = 3; i < path.length - 1 && pts.length < 14; i += 5) { const p = path[i], q = path[Math.min(path.length - 1, i + 2)], z = a.zAt(p[0], p[1]); if (z === z) pts.push([p[0], p[1], z, q[0] - p[0], q[1] - p[1]]); } } catch (e) { }
    return pts;
  }
  function arrived() { const g = GD; GD = null; lead_(null); for (const k of ['gmark', 'garrow']) $(k).style.display = 'none'; UI.snd('success'); const a = AD(), k = 'why:' + (g.t.label || g.t.a); if (!g.quiet) { if (g.t.why && a.told[k] !== S().day) { a.told[k] = S().day; say(g.t.why, { secs: 8 }); } else say(line('arrive')); } if (g.done) g.done(); UI.hud(); }
  let AW = null, awT = -9;
  // door by door: the marker stands in the next doorway on the walked path (the first narrow place between walls), not over a goal
  // that lies beyond a wall. window.GUIDE_DIRECT = 1 keeps the marker on the goal itself, as before.
  // the mark does not move on until he is clear of the doorway he is in: half a pace and more beyond its far side
  let heldDoor = null;
  function nextDoor(w) { const d = nextDoor0(w), h = heldDoor; try { const K = api().K(); if (h && h.a === api().cur().id && (!d || Math.hypot(d.x - h.x, d.y - h.y) > 0.5) && Math.hypot(K.x - h.x, K.y - h.y) < 0.62 && Math.abs(K.z - h.z) < 0.8) return h; } catch (e) { }
    heldDoor = d; if (d) d.a = api().cur().id; return d; }
  function nextDoor0(w) {
    try { const a = api(), K = a.K(), n = a.nearest(w.x, w.y, w.z, 2.2), p = n && a.findPath(K.x, K.y, n[0], n[1]); if (!p || p.length < 8) return null;
      const shut = (x, y, z) => { const q = a.zAt(x, y); return q !== q || Math.abs(q - z) > 0.6; }, D = [0], N = [];
      for (let i = 1; i < p.length; i++) D[i] = D[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      // narrow across x or across y (walls are square to the plan): 1 or 2, else 0
      const gap = (q, z, dx, dy) => { let L = 0, R = 0; for (let r = 0.3; r <= 1.15; r += 0.2) { if (!L && shut(q[0] - dx * r, q[1] - dy * r, z)) L = r; if (!R && shut(q[0] + dx * r, q[1] + dy * r, z)) R = r; } return L && R && L + R < 1.9; };
      for (let i = 0; i < p.length; i++) { const q = p[i], z = a.zAt(q[0], q[1]); N[i] = z !== z ? 0 : gap(q, z, 1, 0) ? 1 : gap(q, z, 0, 1) ? 2 : 0; }
      // a short narrow run is a doorway (mark its middle); a long one is a passage (mark where it lets out)
      const tot = D[p.length - 1]; for (let i = 0; i < p.length; i++) { if (!N[i]) continue; let e = i; while (e + 1 < p.length && N[e + 1] === N[i]) e++; const k = i === 0 || D[e] - D[i] >= 1.6 ? e : (i + e) >> 1; i = e;      /* standing in it (i === 0): the mark stays on its far side until he is through */
        if (tot - D[k] < 1.5) break; const q = p[k]; return wayLead({ x: q[0], y: q[1], z: a.zAt(q[0], q[1]), step: true, portal: false, goal: w.goal, label: w.label }); }
    } catch (e) { } return null;
  }
  // the edge arrow points the way to walk (a few steps along the path), not straight through the walls
  function wayLead(w) {
    try { const a = api(), K = a.K(), n = a.nearest(w.x, w.y, w.z, 2.2), p = n && a.findPath(K.x, K.y, n[0], n[1]); if (!p || p.length < 2) return w;
      let d = 0, px = K.x, py = K.y; for (const q of p) { d += Math.hypot(q[0] - px, q[1] - py); px = q[0]; py = q[1]; if (d >= 4.5) { w.via = [px, py, q[2] !== undefined ? q[2] : a.zAt ? a.zAt(px, py, K.z) : K.z]; break; } }
    } catch (e) {} return w;
  }
  function autoWp() {
    try { const a = api(), cur = a.cur(), K = a.K(); if (!cur || UI.isOpen()) return null; const n = now(); if (!n || !n.to) return null; const t = resolve(n.to); if (!t) return null;
      if (t.dyn) { const p = t.dyn(); if (!p) return null; Object.assign(t, p); }
      if (cur.id === t.a) { if (t.x === undefined) return null; if (Math.hypot(K.x - t.x, K.y - t.y) < 1.3 && Math.abs(K.z - (t.z || 0)) < 1.2) return null; return wayLead({ x: t.x, y: t.y, z: t.z || 0, portal: false, goal: t.label }); }
      const r = route(cur.id, [K.x, K.y, K.z], t.a, t.x === undefined ? null : [t.x, t.y, t.z || 0]); if (!r || !r.edges.length) return null;
      const e = r.edges[0], p = cur.portals.find(q => q.name === e.n && q.to === e.to) || cur.portals.find(q => q.to === e.to) || { x: e.t[0], y: e.t[1], z: e.t[2] };
      return wayLead({ x: p.x, y: p.y, z: p.z, portal: true, label: p.label || aname(e.to), goal: t.label || aname(t.a) });
    } catch (e) { if (!autoWp.err) { autoWp.err = 1; console.error('autoWp', e); } return null; }
  }
  function drawGuide(time) {
    const mk = $('gmark'), ar = $('garrow'), hide = () => { if (mk.style.display !== 'none') mk.style.display = 'none'; if (ar.style.display !== 'none') ar.style.display = 'none'; };
    // with no guide running, the current objective is still pointed at: a marker over it, or an arrow at the edge of the screen
    if (time - awT > 0.5 || time < awT) { if (GD) AW = null; else { awT = time; AW = autoWp(); if (AW) { AW.pts = chev(AW); AW.door = nextDoor(AW); } if (GD && GD.wp) GD.wp.door = nextDoor(GD.wp); } }
    const W0 = GD ? GD.wp : AW, W_ = W0 && (window.GUIDE_DIRECT ? W0 : W0.door || W0); if (!W_ || UI.isOpen()) return hide();
    // chevrons on the floor, in the scene itself (depth-tested, so they pass behind walls and people)
    const ph = Math.floor(time * 5);
    if ((A_.chevrons === true || window.CHEVRONS) && !window.NO_CHEVRONS) ((W0 || W_).pts || []).forEach((p, i) => {   /* the chevrons on the floor, are off again: the marker goes door by door instead (Advisor.chevrons = true or window.CHEVRONS = 1 brings them back) */ const sx = Math.round(E.sx(p[0], p[1])), sy = Math.round(E.sy(p[0], p[1], p[2])), dx = E.sx(p[0] + p[3], p[1] + p[4]) - E.sx(p[0], p[1]), dy = E.sy(p[0] + p[3], p[1] + p[4], p[2]) - E.sy(p[0], p[1], p[2]), dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, d = p[0] + p[1] + p[2] + 0.35, hot = ((i - ph) % 4 + 4) % 4 === 0, c = hot ? 0xfff0a0 : 0xf0c040;
      for (const sgn of [-1, 1]) for (let k = 0; k <= 16; k++) { const kk = k / 2, bx = sx + ux * 4 - ux * kk * 0.85 + sgn * -uy * kk * 0.8, by = sy + uy * 4 - uy * kk * 0.85 + sgn * ux * kk * 0.8;
        for (let w = -1; w <= 4; w++) { const qx = Math.round(bx - ux * w), qy = Math.round(by - uy * w), col = w < 0 || w > 3 ? 0x3a2608 : c; E.px(qx, qy, d, col); E.px(qx + 1, qy, d, col); } } });
    // the marker over the door or the place, or an arrow at the edge of the screen when it is out of sight
    const w = W_, TL = (GD ? GD.t.label : w.goal) || '', s = api().toScreen(w.x, w.y, w.z + (w.step ? 0.9 : 2.75)), top = $('hud').offsetHeight + 14, on = s[0] > 30 && s[0] < innerWidth - 30 && s[1] > top + 30 && s[1] < innerHeight - 100;
    if (on) { ar.style.display = 'none'; mk.style.display = 'block'; mk.style.left = Math.max((mk.offsetWidth || 120) / 2 + 6, Math.min(innerWidth - (mk.offsetWidth || 120) / 2 - 6, s[0])) + 'px'; mk.style.top = (s[1] + Math.sin(time * 4) * 4) + 'px'; const txt = w.step ? 'This way' : w.portal ? (w.label || 'This way') : TL; if (mk.firstChild.textContent !== txt) mk.firstChild.textContent = txt; mk.firstChild.style.display = txt ? '' : 'none'; }
    else { mk.style.display = 'none'; ar.style.display = 'block'; const cx = innerWidth / 2, cy = (top + innerHeight - 90) / 2, kk = api().K(), ks = api().toScreen(kk.x, kk.y, kk.z + 1), vs = w.via ? api().toScreen(w.via[0], w.via[1], (w.via[2] || 0) + 1) : null, ang = vs && Math.hypot(vs[0] - ks[0], vs[1] - ks[1]) > 8 ? Math.atan2(vs[1] - ks[1], vs[0] - ks[0]) : Math.atan2(s[1] - cy, s[0] - cx), hw = (ar.offsetWidth || 120) / 2 + 6, x = Math.max(hw, Math.min(innerWidth - hw, s[0])), y = Math.max(top + 40, Math.min(innerHeight - 170, s[1])); ar.style.left = x + 'px'; ar.style.top = y + 'px'; ar.firstChild.style.transform = 'rotate(' + ang + 'rad)'; const txt = (w.portal && TL && w.label ? TL + ' · via ' + String(w.label).replace(/\s*[↑↓]/, '') : w.portal ? w.label : TL) || 'This way'; if (ar.lastChild.textContent !== txt) ar.lastChild.textContent = txt; }
  }

  /* =====================================================================================
   * The opening: soft objectives for the first days (GameData.OPENING replaces this list)
   * ===================================================================================== */
  const has = id => !!(D.SCENES && D.SCENES[id]);
  const SICK = () => has('sickroom') ? 'sickroom' : 'wren_sickroom', REED = 'Master Lorcan Reed';
  const OPENING = [
    // Day 1, guided: the king has been a fortnight in bed and is up for the first time.  One thing at a time, each done by doing it:
    // Ambrose and his ledger, the family, court, the training room, a first ride, supper, bed.  (docs/DESIGN.md 15)
    { id: 'd1_word', day: 1, phase: 'wake', say: 'Walk to the door: hold a finger on the floor, or tap where to go · Ambrose is waiting', goal: { scene: 'amb_intro' } },
    { id: 'd1_ledger', day: 1, phase: 'wake', say: 'Tap Ambrose, or ring his bell: his ledger is how you ask for anything', done: () => !!AD().told.led1, to: () => 'person:' + AMB },
    { id: 'd1_breakfast', day: 1, say: () => has('breakfast1') ? 'Breakfast with the family · the solar, through the tower door' : 'Breakfast first · great hall', goal: { scene: 'breakfast1', spot: 'table' }, to: () => has('breakfast1') ? 'sc:breakfast1' : 'table', until: 12.5 },
    { id: 'd1_court', day: 1, say: 'Court: three small quarrels, to get the feel of the chair again · throne room', goal: { today: 'court' }, until: 13 },
    { id: 'd1_train', day: 1, say: 'Garrick has your sword down from the rack · training room, barracks', done: s => !!s.seen.drill1, to: () => 'train', need: s => s.today.court || Game.hour() >= 13, until: 17 },
    { id: 'd1_ride', day: 1, say: 'Pigs in the orchard at Appleby · the horses are at the bailey gate', goal: { mission: 'orchard-boar' }, need: s => s.open.indexOf('orchard-boar') >= 0 || !!s.missions['orchard-boar'], until: 18 },
    { id: 'd1_supper', day: 1, say: 'Supper with the family (a bath first would not hurt) · the solar, top of the great tower', done: () => supped(), to: () => 'supper', need: s => !!s.missions['orchard-boar'] || Game.hour() >= 17.5, until: 21.5 },
    { id: 'd1_bed', day: 1, say: 'To bed, sire. Tomorrow the day is yours to order · royal apartments', goal: { never: 1 }, need: () => supped() || Game.hour() >= 20 },
    { id: 'd2_night', day: 2, say: 'Ambrose is at your door, and it is barely light', goal: { scene: 'wren_night' }, need: () => !has('sickroom') },
    { id: 'd2_sick', day: 2, say: 'The nursery. Now. The Queen is with her, and Master Reed · east end of your own floor', goal: { scene: SICK, person: REED } },
    { id: 'd2_court', day: 2, say: 'Two small matters, and the horses want that long. Hear them · throne room', goal: { today: 'court' }, until: 12.5 },
    { id: 'd2_ride', day: 2, say: 'White feverwort, from the stones by the Broken Watch. Nobody rides faster than a father · bailey gate', goal: { mission: 'wrens-fever' }, need: s => s.open.indexOf('wrens-fever') >= 0 || s.missions['wrens-fever'] },
    { id: 'd2_back', day: 2, say: 'Take it up to her yourself · the nursery, royal apartments', goal: { scene: 'wren_remedy', person: REED }, need: s => !!s.missions['wrens-fever'] },
    { id: 'd2_dinner', day: 2, say: 'Eat something. You have not stopped since before dawn · great hall', goal: { dined: 1 }, from: 17.5, until: 21 },
    { id: 'd2_bed', day: 2, say: 'Bed. She is sleeping; so should you · royal apartments', goal: { never: 1 }, from: 20 },
    { id: 'd3_fever', day: 3, say: 'The nursery, before anything else. Reed has not left her · east end of your own floor', goal: { scene: 'feverbreaks', person: REED }, need: () => has('feverbreaks'), until: 9.5 },
  ];
  const supped = () => { try { return !!(typeof Life !== 'undefined' && Life.state && Life.state().today && Life.state().today.supper); } catch (e) { return false; } };      // (`const Life` is not a window property)
  const mine = () => !Array.isArray(D.OPENING);
  const objs = () => (Array.isArray(D.OPENING) ? D.OPENING : OPENING);
  function objDone(o) {
    const g = o.goal || (o.goal = {}), s = S(), a = AD(), gs = typeof g.scene === 'function' ? g.scene() : g.scene; if (typeof o.done === 'function') return !!o.done(s); if (g.never) return false;
    if (gs && has(gs)) return UI.sceneSeen(gs); if (gs && !g.spot) return true; if (g.flag) return !!s.flags[g.flag]; if (g.mission) return !!s.missions[g.mission];
    if (g.today) return !!s.today[g.today]; if (g.event) return !!s.seen['ev:' + s.day]; if (g.dined) return a.dined === s.day;
    if (g.spot) return a.used[g.spot] === s.day; if (g.person) return a.met[g.person] === s.day; if (g.area) return a.vis[g.area] === s.day; return false;
  }
  function objective() {
    const s = S(), h = Game.hour(), a = AD(), ph = PH(), list = objs().filter(o => o.day === s.day && (!ph || o.phase === ph.cur()));      // under the railroad only the first morning's door and ledger are left of these: the rest is the row of phases
    for (let i = 0; i < list.length; i++) { const o = list[i]; if (objDone(o) || a.skip[o.id] === s.day || (o.until && h >= o.until)) continue; if ((o.from && h < o.from) || (o.need && !o.need(s))) continue;
      if (o.optional && list.slice(i + 1).some(q => !q.optional && !(q.goal && q.goal.never) && objDone(q))) continue; return o; }
    return null;
  }
  const gscene = o => { const g = (o && o.goal) || {}; return typeof g.scene === 'function' ? g.scene() : g.scene; }, osay = o => typeof o.say === 'function' ? o.say() : o.say;
  const objTarget = o => { const g = o.goal || {}; if (o.done && !o.to) return null; return (typeof o.to === 'function' ? o.to() : o.to) || (g.person ? 'person:' + g.person : g.spot ? g.spot : g.area ? 'area:' + g.area : g.mission ? 'gate' : g.event ? 'event' : g.today === 'court' ? 'throne' : g.today === 'bath' ? 'bath' : g.dined ? 'table' : g.never ? 'bed' : g.scene && !gone() ? 'person:' + AMB : null); };
  // scenes of the roll that do not happen at the throne are staged where they happen (and stay on the roll in case the king never goes)
  const STAGED = { breakfast1: { day: 1, solar: 1, to: 10.4, label: 'Breakfast with the family' }, sickroom: { day: 2, person: REED }, feverbreaks: { day: 3, person: REED, to: 11 }, chapel24: { day: 24, person: AMB, area: 'CH0', k: 'ch.lectern', act: 'waiting in the chapel, with the doors open', to: 13 }, chair29: { day: 29, person: 'Wilf', area: 'W0', k: 'amb.dine', act: 'standing by an empty chair, with the ledger', to: 13 } };
  // the default second day is staged here until the story's own is written: the princess keeps her bed and the physician sits by her
  function stage() {
    if (typeof GameStaff === 'undefined' || !GameStaff.over) return; const s = S(), d = s.day, seen = id => UI.sceneSeen(id);
    if (d === 2) { const well = seen('wren_remedy'); GameStaff.over('Princess Wren', { t0: 0, t1: 24, k: 'b.wren', act: well ? 'asleep, and cooler' : 'in bed with a fever' }); GameStaff.over(REED, well ? null : { t0: 0, t1: 22, k: 'n2.sick', act: 'at the princess\'s bedside' }); }
    if (d === 3 && has('feverbreaks')) { const well = seen('feverbreaks'), t11 = PH() ? 13.2 : 11; GameStaff.over('Princess Wren', well ? null : { t0: 0, t1: t11, k: 'b.wren', act: 'asleep, and cooler' }); GameStaff.over(REED, well ? null : { t0: 0, t1: t11, k: 'n2.sick', act: 'at the princess\'s bedside' }); }
    for (const id in STAGED) { const q = STAGED[id]; if (q.k && q.day === d && has(id)) GameStaff.over(q.person, seen(id) || AD().with && q.person === AMB ? null : { t0: 0, t1: q.to || 24, k: q.k, act: q.act }); }
    if (d === 1 && has('breakfast1') && GameStaff.breakfast && !PH()) GameStaff.breakfast(!seen('breakfast1'));      // (under the railroad the family's table is laid by game_phase.js, every day)
  }

  /* ---------- what now: the line under the clock, always in his voice ---------- */
  const SUGGEST = [      // when nothing is due: somewhere pleasant, by the hour
    [6, 9, 'The garden is at its best before the keep wakes · garden terrace', 'area:garden'], [9, 12, 'Ser Bryn would give an hour to your sword arm, if you would · training room', 'train'],
    [12, 14.5, 'The children are in the nursery after noon, and would trade a lesson for a father · royal apartments', 'area:N2'], [13, 17, 'Underwall is an easy walk, and it likes to see you · east gate', 'town'],
    [14, 17.4, 'The games hall has a fire and nobody in it who wants anything · garden terrace', 'area:RC0'], [16.5, 18, 'Vespers at five, if you want an hour of quiet · chapel', 'area:CH0'],
    [19, 21, 'The games hall is loud tonight. Gault is losing at chess · bath house and games hall', 'area:RC0'], [19, 21, 'The walls at dusk, sire. You can see every lamp in Underwall · lower bailey', 'area:bailey'],
  ];
  function now() {
    const s = S(), h = Game.hour(), t = s.today, a = AD(), early = s.day <= 2, g = gone();
    if (summoning && summoning.eta > summoning.t) return { t: 'Ambrose is coming' + (summoning.from ? ' from ' + summoning.from.replace(/^The /, 'the ') : '') + ' · ' + Math.max(1, Math.ceil(summoning.eta - summoning.t)) + ' s' };
    if (GD) return { t: 'To ' + (GD.t.label || aname(GD.t.a)).replace(/^The /, 'the ') + (GD.wp && GD.wp.portal ? ' · ' + (/[↑↓]/.test(GD.wp.label || '') ? (GD.wp.label.indexOf('↑') >= 0 ? 'up' : 'down') + ' the stair' : GD.wp.name === 'gate' ? 'by the east gate' : town() ? 'by the road to ' + GD.wp.label : 'by the ' + (GD.wp.label || '').replace(/^The /, '').toLowerCase() + ' door') : '') + ' · tap to stop', act: () => stopGuide() };
    if (PH()) { const o = objective(); if (o) return { t: osay(o), to: objTarget(o) }; return PH().now(); }      // the railroad: one line, one place
    if (UI.battleDue()) { teach('battle'); return { t: 'The Host is drawn up and wants its king · arm at the bailey gate', to: 'gate' }; }
    const o = objective(); if (o) { if (o.id !== a.obj) { a.obj = o.id; a.objT = 0; } const tg = objTarget(o); return o.goal && o.goal.today === 'box' ? { t: osay(o), act: UI.redBox } : { t: osay(o), to: tg }; }
    if (a.due === s.day && a.word !== s.day && h < 9.5) return g ? { t: 'The queen has the morning word', act: giveWord } : { t: 'Ambrose has the morning word for you · he is ' + whereText(), to: 'person:' + AMB };
    for (const q of UI.scenesDue()) { let who = q.person || q.label || (D.SCENES[q.id] || {}).who || 'Someone'; if (who.length > 34) who = 'Someone'; return { t: who + ' would have a word with you' + (q.area ? ' · ' + aname(q.area) : ''), to: q.person ? 'person:' + q.person : q.area ? { a: q.area, x: q.x, y: q.y, z: q.z, label: who } : null }; }
    if (s.points > 0 && h > 7) return { t: g ? 'A skill point to spend · tap here' : 'A skill point to spend, when you have a moment · tap here', act: UI.skills };
    if (!t.court && h < 13) return { t: (h < 8 ? 'Court sits from eight until one; Finch has the roll' : 'The court is waiting on you, comfortably') + ' · throne room', to: 'throne' };
    if (t.court && !t.box && h < 21) return { t: 'The red box wants your hand · tap here', act: UI.redBox };
    if (h < 10.5 && t.meals === 0) return { t: 'Breakfast is still laid, and Brask is still watching the door · great hall', to: 'table' };
    if (s.open.length && h < 15.5) return { t: (s.open.length > 1 ? s.open.length + ' matters you' : 'A matter you') + ' promised to settle in person: ' + UI.missionName(s.open[0]) + ' · bailey gate', to: 'gate' };
    if (h >= 17.5 && h < 21 && a.dined !== s.day) return { t: 'The household is at dinner, and there is a chair with your name on it · great hall', to: 'table' };
    if (h >= 21) { teach('night'); return { t: 'To bed, sire. I shall see the keep locked · royal apartments', to: 'bed' }; }
    const ev = UI.run('now'); if (ev) { teach('events'); return typeof ev === 'string' ? { t: ev, to: 'event' } : ev; }
    if (s.needs.hunger < 30) return { t: 'You are running on nothing, sire. The hall will feed you at any hour · great hall', to: 'table' };
    if (s.needs.clean < 35) return { t: 'A bath would be widely welcomed. I say it with love · bath house', to: 'bath' };
    if (s.needs.rest < 30 && h < 19) return { t: 'You are tired. An hour on your own bed is not a sin · royal apartments', to: 'bed' };
    if (s.needs.spirits < 35) return { t: 'You are low, sire. The children, the garden or the games hall: physician\'s orders · games hall', to: 'area:RC0' };
    const opts = SUGGEST.filter(q => h >= q[0] && h < q[1]), q = opts.length ? opts[(s.day + Math.floor(h)) % opts.length] : null;
    if (q && (Math.floor(h) + s.day) % 2 === 0) return { t: 'Your time is your own. ' + q[2], to: q[3] };
    return { t: g ? 'Nothing is due. The ledger says: "Then rest, sire."' : L('free')[(s.day + Math.floor(h / 2)) % L('free').length] };
  }
  // the line that follows a big thing and points at the next
  const DAY1 = { court: 'Three rulings, and nobody threw anything. Now the training room, sire: Garrick has been sharpening things at me since dawn.', mission: 'Home, and all of you came back. The bath house if you like, sire. Then supper, upstairs: the family is waiting.',
    night: 'That was the gentle day, sire. From tomorrow the day is yours to order: I only keep the list. Sleep well.', nightP: 'That was the gentle day, sire. Tomorrow has the same shape, and a little more in it. Sleep well.', meal: 'Fed. Mistress Brask keeps a tally, and it is not a forgiving one.', bath: 'You smell like a king again. Supper is upstairs, sire.' };
  function lead(kind) {
    const s = S(), lastM = Object.keys(s.missions).pop(), nb = Game.battleNo(), bres = ['won', 'held', 'lost'].find(r => s.flags['battle' + nb + '_' + r]);
    const key = { court: 'courtdone', box: 'boxdone', meal: 'mealdone', bath: 'bathdone', event: 'eventdone', mission: lastM && s.missions[lastM] !== 'success' ? 'missionfail' : 'missionback', battle: bres === 'held' ? 'battleheld' : bres === 'lost' ? 'battlelost' : 'battleback' }[kind] || kind;
    let next = ''; if (!PH() && ['court', 'box', 'meal', 'bath', 'event', 'mission', 'battle'].indexOf(kind) >= 0) { const n = now(); if (n && n.t && !/tap to stop|is coming/.test(n.t)) next = ' Next: ' + n.t.replace(/ · tap here$/, '').replace(/^Your time is your own\. /, 'nothing at all. ') + '.'; }
    if (s.day === 1 && DAY1[kind]) return ['Ambrose', kind === 'night' && PH() ? DAY1.nightP : DAY1[kind]];
    if (gone()) { const AF = D.AFTER_AMBROSE || {}, w = AF.wilf || [], p = AF.pike || [], i = (AD().i._af = ((AD().i._af | 0) + 1)); if (kind === 'meal' && p.length) return ['Master Pike', p[i % p.length] + next]; return ['Wilf, with the ledger', (w.length ? w[i % w.length] : kind === 'night' ? 'He\'d written it for every night, Your Grace: "Sleep. I will have the day ready at six."' : 'It\'s ticked off, Your Grace.') + next]; }
    return ['Ambrose', line(key) + next];
  }

  /* =====================================================================================
   * The morning word
   * ===================================================================================== */
  function dawn() { const a = AD(), s = S(); a.due = PH() ? 0 : s.day;      // (the morning word is a page of the ledger under the railroad, not a thing owed)
    a.obj = null; if (a.nm === undefined) { a.nm = Object.keys(s.missions).length; a.nb = [1, 2, 3, 4].filter(n => s.flags['battle' + n]).length; } if (s.day === 28 || (s.day % 7 === 6 && s.day < 28)) teach('battleeve'); stage(); company(); Game.save(); }
  const atDoor = () => S().day === 2 && !PH() && has('sickroom') && !UI.sceneSeen('sickroom') ? ['Alys', '"Your Grace. The Queen is in the nursery, and says will you come. It is the Princess Wren. Master Reed is with her."'] : (D.AFTER_AMBROSE || {}).morning && D.AFTER_AMBROSE.morning[S().day] && gone() ? [D.AFTER_AMBROSE.morning[S().day][0], '"' + D.AFTER_AMBROSE.morning[S().day][1] + '"'] : gone() ? ['Alys', '"The queen is in the solar, Your Grace, with the ledger and the day. She said to say there is no hurry."'] : AD().with ? ['Alys', '"Master Thistlewood is outside the door with the day, Your Grace. He has been there since five. He says he has not."'] : ['Alys', '"Master Thistlewood left the day on your table, Your Grace, and says the bell will fetch him."'];
  // he speaks only to a king who has walked up to him: a short clear walk between them, not a wall (window.WORD_NEAR = 1: by distance alone, as before)
  function facing(m) { if (window.WORD_NEAR) return true; try { const a = api(), K = a.K(); if (Math.abs((m.z || 0) - K.z) > 0.8) return false; const n = a.nearest(m.x, m.y, m.z, 1.2), p = n && a.findPath(K.x, K.y, n[0], n[1]); if (!p) return false; let d = 0; for (let i = 1; i < p.length; i++) d += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return d < 3.2; } catch (e) { return true; } }
  function giveWord() {
    const s = S(), a = AD(), o = objective(), g = gone(); if (UI.isOpen()) return;
    if (o && o.goal && gscene(o) && !o.goal.person && !o.goal.area && !o.goal.spot && has(gscene(o))) { a.word = s.day; return UI.scene(gscene(o), () => { stage(); company(); if (s.day === 1) return; const n = now(); if (n.to) guide(n.to, { lead: true, quiet: true }); teach('walk'); }); }
    a.word = s.day; const body = [], n = UI.buildDocket().length;
    const rep = window.Realm && Realm.report ? Realm.report() : null; for (const p of [].concat(rep || [])) if (p) body.push(esc(p));
    if (!rep) { const y = a.y || {}, dA = y.ap === undefined ? 0 : Game.approval - y.ap, dT = y.tr === undefined ? 0 : Math.round(s.treasury - y.tr); body.push('<b>Overnight.</b> ' + (dA ? 'The town\'s good opinion is ' + (dA > 0 ? 'up' : 'down') + ' ' + Math.abs(dA) + ', to ' + Game.approval + '. ' : 'The town thinks of you as it did yesterday: ' + Game.approval + ' in the hundred. ') + (dT ? 'The treasury is ' + (dT > 0 ? 'up ' : 'down ') + Math.abs(dT) + ' crowns, at ' + Math.round(s.treasury) + '. ' : 'The treasury holds ' + Math.round(s.treasury) + ' crowns. ') + 'The granary has ' + s.granary + ' week' + (s.granary === 1 ? '' : 's') + (s.granary <= 4 ? ', which is not enough and I have said so to the granary.' : '.')); }
    a.y = { ap: Game.approval, tr: s.treasury };
    const heard = window.Talk && Talk.heard ? Talk.heard() : null; for (const p of [].concat(heard || [])) if (p) body.push('<b>Heard.</b> ' + esc(p));
    let today = '<b>Today.</b> ' + (s.flags.battle_due ? 'There were horns before light. The Host stands to arms today, and the gate is where you are wanted once court has risen. ' : '') + (n ? 'Lord Finch has ' + n + ' on the roll for court. ' : 'The roll is empty, and Finch is looking for something to put on it. ') + (s.open.length ? 'You promised to see to ' + s.open.map(UI.missionName).join(' and ') + ' yourself. ' : '');
    const mw = dig('morning.' + s.day); if (mw && !g) body.unshift('"' + esc(mw[0]) + '"');
    body.push(today); for (const m of UI.all('morning')) for (const p of [].concat(m)) if (p) body.push(p);
    const lowN = Object.keys(s.needs).filter(k => s.needs[k] < 40).map(k => Game.LABEL[k].toLowerCase()); if (lowN.length) body.push('<i>And you are short of ' + lowN.join(' and ') + '. I mention it as a friend and enforce it as a chamberlain.</i>');
    if (s.day > 2) body.push('<b>For the rest:</b> the day is yours to spend. I will have suggestions; they are only that.');
    const ctxl = s.treasury < 150 ? line('lowtreasury') : s.granary <= 3 ? line('lowgranary') : Game.approval >= 72 && s.day % 3 === 0 ? line('loved') : Game.approval < 38 ? line('sour') : (s.day % 7 === 6 || s.day === 27) ? line('eve') : line('personal');
    const nx = now();
    UI.card({ kicker: 'Day ' + s.day + ' · ' + Game.weekday() + ' · ' + (g ? 'the solar' : 'at your chamber door'), title: g ? 'The queen\'s morning word' : 'Ambrose\'s morning word', cls: 'word',
      body, advice: [g ? ['Queen Elinor', pickQ(s.day)] : ['Ambrose', ctxl]],
      options: [{ t: g ? 'Thank you, Elinor' : 'Thank you, Ambrose' }].concat(nx && (nx.to || nx.act) ? [{ t: 'Where first?', note: nx.t, on: () => { if (nx.act) nx.act(); else guide(nx.to, { lead: true }); } }] : []) });
    Game.save();
  }
  const QUEEN = ['He wrote tomorrow\'s page before he went. He wrote all of them, to the end of the month. I am only reading.', 'Wilf has not put the ledger down since. I have not asked him to.', 'I do it worse than he did. He would say so, kindly, and then show me how.', 'The children have set his place at breakfast. I let them.'];
  const pickQ = d => QUEEN[d % QUEEN.length];

  /* =====================================================================================
   * The ledger: his menu
   * ===================================================================================== */
  const SEC = [];
  function add(s) { if (!s || !s.id) return; const i = SEC.findIndex(q => q.id === s.id); if (s.order === undefined) s.order = 50; if (i >= 0) SEC[i] = s; else SEC.push(s); SEC.sort((p, q) => p.order - q.order); }
  const back = { t: 'Back to the ledger', quiet: true, on: () => open() }, shut = { t: 'That is all', quiet: true };
  const FIRST = { now: 1, go: 1, house: 1, talk: 1 }, SINCE = { word: 2, business: 2, company: 2, sound: 2, realm: 3, skills: 3, dinners: 3, wardrobe: 3, map: 4 };
  const pageDay = q => FIRST[q.id] ? 1 : SINCE[q.id] || 3;
  function open(all) {      // open('all') shows every page whatever the day (for tools)
    all = all === 'all'; if (UI.isOpen()) return; const s = S(), g = gone(), a = AD(), list = SEC.filter(q => { try { return (all || pageDay(q) <= s.day) && (!q.when || q.when()); } catch (e) { console.error(e); return false; } });
    if (s.day === 1 && !g && !all) return open1(list);
    const fresh = list.filter(q => !FIRST[q.id] && !a.told['pg:' + q.id]); for (const q of list) a.told['pg:' + q.id] = 1;
    const lbl = q => String(typeof q.label === 'function' ? q.label() : q.label).replace(/^The /, 'the ');
    const greet = g ? line('ledger') : fresh.length && fresh.length <= 6 && s.day <= 5 ? 'New pages today, sire: ' + fresh.map(lbl).join(', ') + '. They do what they say on the cover.' : S().needs.hunger < 25 ? 'Before anything else, sire: eat. Then ask me what you like.' : line('hello');
    UI.card({ kicker: g ? 'The Chamberlain\'s ledger · kept by Wilf' : 'Ambrose Thistlewood · the King\'s Chamberlain', title: g ? 'The ledger' : 'At your service, sire', cls: 'ledger', grid: true,
      advice: [[g ? 'Wilf' : 'Ambrose', greet]],
      options: list.map(q => { let b = ''; try { b = q.badge ? q.badge() : ''; } catch (e) { console.error(e); } return { t: typeof q.label === 'function' ? q.label() : q.label, note: typeof q.hint === 'function' ? q.hint() : q.hint, badge: b ? String(b) : '', on: () => { try { q.open(); } catch (e) { console.error(e); } } }; }).concat([Object.assign({ wide: true }, shut)]) });
    UI.react('ledger', {});
  }
  // the first day: four pages, and whichever way he closes it, he is led on to the next thing
  function open1(list) {
    const a = AD(), first = !a.told.led1; a.told.led1 = 1; for (const q of list) a.told['pg:' + q.id] = 1; Game.save();
    const n = now(), on = PH() ? () => { } : () => { const n = now(); if (n && n.act) n.act(); else if (n && n.to) guide(n.to, { lead: true, quiet: true }); };
    const ops = list.filter(q => q.id !== 'now').map(q => ({ t: typeof q.label === 'function' ? q.label() : q.label, note: typeof q.hint === 'function' ? q.hint() : q.hint, on: () => { try { q.open(); } catch (e) { console.error(e); } } }));
    UI.card({ kicker: 'Ambrose Thistlewood · the King\'s Chamberlain', title: 'The ledger', cls: 'ledger', grid: true,
      advice: [['Ambrose', first ? 'There. Four pages to start with. I have hidden the rest so as not to frighten you; they will turn up as you need them.' : line('hello')]],
      options: [{ t: 'What\'s next?', glow: first, note: n && n.t ? n.t.split(' · ')[0] : 'he leads the way', on }].concat(ops).concat([{ t: n && (n.to || n.act) ? 'Lead on, Ambrose' : 'That is all', wide: true, quiet: true, on }]) });
    UI.react('ledger', {});
  }
  const tick = v => v ? '✓ ' : '○ ';
  function secNow() {
    if (PH()) return PH().page(back);
    const s = S(), h = Game.hour(), t = s.today, a = AD(), n = now(), go = (to, l) => () => guide(to, { lead: true }), ev = typeof GameEvents !== 'undefined' && GameEvents.EVENTS.find(q => q.day === s.day && Castle.areas[q.area]);
    const ops = [];
    if (n && (n.to || n.act) && !GD) ops.push({ t: 'First: ' + n.t, on: () => { if (n.act) n.act(); else guide(n.to, { lead: true }); } });
    ops.push({ t: tick(t.court) + 'Hold court', note: t.court ? 'done for today' : h < 13 ? 'your duty · until one · throne room' : 'missed today: the petitioners went home', off: t.court || h >= 13, on: go('throne') });
    ops.push({ t: tick(t.box) + 'Sign the red box', note: t.box ? 'done' : t.court ? 'your duty · open it here' : 'your duty · comes after court', off: t.box || !t.court, on: UI.redBox });
    ops.push({ t: tick(t.meals >= 2) + 'Eat', note: 'your duty to yourself · ' + t.meals + ' meal' + (t.meals === 1 ? '' : 's') + ' today · great hall', on: go('table') });
    ops.push({ t: tick(t.bath || s.needs.clean > 60) + 'Bathe', note: s.needs.clean > 60 ? 'not needed yet' : 'for all our sakes · bath house', on: go('bath') });
    if (UI.battleDue()) ops.push({ t: '⚔ Take the field', note: 'the Host is waiting · bailey gate', on: go('gate') });
    for (const id of s.open) ops.push({ t: '○ Ride: ' + UI.missionName(id), note: 'you promised · takes the afternoon · bailey gate', on: go('gate') });
    if (ev && !s.seen['ev:' + s.day]) ops.push({ t: '○ ' + ev.name, note: 'optional · ' + (h < ev.from ? 'from ' + ev.from + ':00' : h < ev.to ? 'now' : 'over') + ' · ' + aname(ev.area), off: h >= ev.to, on: go('event') });
    ops.push({ t: 'A lesson with Ser Bryn', note: 'optional · ' + s.learned.length + ' of 12 weapons · training room', on: go('train') });
    ops.push({ t: 'Walk down to Underwall', note: 'optional · hear what they say of you · east gate', on: go('town') });
    ops.push({ t: 'The map table', note: 'optional · one act of diplomacy a day · council chamber', on: go('map') });
    for (const q of SUGGEST.filter(q => h >= q[0] && h < q[1]).slice(0, 2)) ops.push({ t: 'For pleasure: ' + q[2].split(' · ')[0], note: 'yours to waste · ' + (q[2].split(' · ')[1] || ''), on: go(q[3]) });
    ops.push({ t: tick(false) + 'Bed by ten', note: h < 20 ? 'or an hour\'s rest now · royal apartments' : 'tomorrow starts whole · royal apartments', on: go('bed') });
    const duties = [t.court, t.box, t.meals >= 2].filter(Boolean).length;
    UI.card({ kicker: 'Day ' + s.day + ' · ' + Game.clock(), title: 'What should I do?', cls: 'ledger',
      advice: [[gone() ? 'Wilf, reading' : 'Ambrose', duties >= 3 ? 'Your duties are done, sire. Everything below is yours to take or leave, and I would leave half of it.' : h < 13 ? 'Three things are owed every day: court, the box, and your dinner. The rest is yours, and I will tell you plainly which is which.' : 'What is ticked is done. What is not will keep, mostly. Tap anything and I will take you.']],
      options: ops.concat([back]) });
  }
  function secBusiness() {
    const s = S(), h = Game.hour(), roll = UI.buildDocket(), body = [], ev = typeof GameEvents !== 'undefined' && GameEvents.EVENTS.find(q => q.day === s.day && Castle.areas[q.area]);
    body.push('<b>Court.</b> ' + (s.today.court ? 'Risen for today.' : roll.length ? roll.length + ' on the roll: ' + roll.map(id => typeof id === 'object' ? ((D.SCENES[id.scene] || {}).who || 'an audience') : esc(String(D.C[id].who).split(/[,.;:]/)[0])).join('; ') + '.' : 'Nothing on the roll.'));
    body.push('<b>The red box.</b> ' + (s.today.box ? 'Signed.' : s.today.court ? 'Three writs, waiting. Wilf has it; so have I.' : 'After court, as always.'));
    if (ev) body.push('<b>Today.</b> ' + esc(ev.name) + ', ' + aname(ev.area) + ', ' + ev.from + ':00 to ' + ev.to + ':00' + (s.seen['ev:' + s.day] ? ' (attended).' : '.') + ' ' + esc(ev.tell));
    body.push('<b>Rides.</b> ' + (s.open.length ? s.open.map(UI.missionName).join('; ') + '. The horses are at the bailey gate.' : 'Nothing promised.') + ' Ser Bryn\'s list has something new most days: that is the daily ride, and it is always optional.');
    const nb = Game.battleNo(), due = UI.battleDue(), eve = s.day % 7 === 6 && s.day < 28; body.push('<b>The war.</b> ' + (due ? 'Battle today. Arm at the bailey gate.' : s.flags.battle_due ? 'Battle today, once court has risen.' : eve ? 'Battle tomorrow, by every sign.' : s.day < 28 ? 'No battle due. By my reckoning the next is day ' + (Math.ceil(s.day / 7) * 7) + '.' : 'It is over.'));
    UI.card({ kicker: 'Day ' + s.day + ' · ' + Game.weekday(), title: 'The day\'s business', cls: 'ledger', body,
      options: [{ t: 'Open the red box here', note: s.today.box ? 'signed' : s.today.court ? 'he sets it on the nearest flat thing' : 'after court', off: s.today.box || !s.today.court, on: UI.redBox }, { t: 'Take me to court', off: s.today.court || h >= 13, on: () => guide('throne', { lead: true }) },
        { t: 'Take me to the gate', note: 'rides and battles', on: () => guide('gate', { lead: true }) }].concat(ev && !s.seen['ev:' + s.day] && h < ev.to ? [{ t: 'Take me to ' + ev.name.charAt(0).toLowerCase() + ev.name.slice(1), on: () => guide('event', { lead: true }) }] : []).concat([back]) });
  }
  function secHouse() {
    const names = Object.keys(GameStaff.VIP).concat(['Mistress Hilde Brask', 'Master Lorcan Reed', 'Greta Voss', 'Wilf', 'Dunstan Reeve']).filter((n, i, a) => a.indexOf(n) === i && n !== AMB);
    UI.card({ kicker: 'Forty-nine souls, counting me', title: 'The household', cls: 'ledger', grid: true, advice: [[gone() ? 'Wilf, reading' : 'Ambrose', gone() ? 'He kept where everyone was, by the hour. I just read it off.' : 'I know where everyone is. It is most of the job. Pick a name and I will walk you there.']],
      options: (gone() ? [] : [{ t: 'Ambrose himself', note: whereText(), wide: true, off: true }]).concat(names.map(n => { const w = GameStaff.where(n); return { t: n.replace(/^(Lord|Lady|Master|Mistress|Father|Brother|Queen|Prince|Princess|Ser) /, m => m), note: !w || w.a === 'away' ? 'away' : (w.a === 'town' ? 'Underwall' : aname(w.a)) + ' · ' + (w.moving ? 'on the way' : w.act), off: !w || w.a === 'away', on: () => guide('person:' + n, { lead: true }) }; })).concat([Object.assign({ wide: true }, back)]) });
  }
  function secGo() {
    const places = UI.SPOTS.filter(q => q.name && q.id && q.id.indexOf('sc:') !== 0), areas = Object.keys(Castle.areas).filter(k => !UI.isTown(k));
    UI.card({ kicker: 'Doors, stairs and kingdoms', title: 'Take me to…', cls: 'ledger', grid: true, advice: [[gone() ? 'Wilf, reading' : 'Ambrose', gone() ? 'He drew the way to everywhere, Your Grace. Follow the gold.' : AD().with ? 'Name it and I will walk ahead. I wait at doors; I am not an animal.' : 'Name it and follow the gold on the floor. Or ring, and I will walk you there myself.']],
      options: places.map(q => ({ t: q.name, note: q.where || aname(q.a), on: () => guide(q.id, { lead: true }) })).concat([{ t: 'Underwall, your town', note: 'out of the east gate of the lower bailey', on: () => guide('town', { lead: true }) }]).concat(areas.map(k => ({ t: aname(k), note: 'the room itself', quiet: true, on: () => guide('area:' + k, { lead: true }) }))).concat([Object.assign({ wide: true }, back)]) });
  }
  function secCompany() {
    const a = AD(), g = gone(), k = a.knights;
    UI.card({ kicker: 'It is always your choice', title: 'Company', cls: 'ledger', body: ['<b>Now:</b> ' + (g ? 'Wilf carries the ledger; he comes when the bell is rung.' : a.with ? 'Ambrose walks with you.' : 'You walk without Ambrose. He is ' + esc(whereText()) + '.') + ' ' + (k ? (k > 2 ? 'All four household knights' : 'Ser Bryn and Ser Isolde') + ' are at your back.' : 'No knights.'), '<i>Knights follow in the castle and in the town. In Underwall, people speak freely only to a king without them.</i>'],
      options: (g ? [] : [a.with ? { t: 'That will be all, Ambrose', note: 'he goes back to his own day; the bell brings him', on: () => setWith(false) } : { t: 'Walk with me, Ambrose', on: () => { setWith(true); } }])
        .concat([{ t: 'No knights', off: k === 0, on: () => { setKnights(0); } }, { t: 'Ser Bryn and Ser Isolde', off: k === 2, on: () => { setKnights(2); } }, { t: 'All four knights', off: k === 4, on: () => { setKnights(4); } }, back]) });
  }
  function secTalk() {
    if (UI.inScene && UI.inScene()) return;   // never a second conversation over a scene that has already begun
    const s = S(), a = AD(), g = gone();
    if (g) return UI.card({ kicker: 'In his hand', title: 'His last pages', cls: 'ledger', body: [esc(line('lastpages'))], options: [{ t: 'Turn the page', on: secTalk }, back] });
    const pool = ['family', 'soldier', 'wit', 'wise', 'personal']; a.tk = ((a.tk | 0) + 1) % pool.length; let k = pool[a.tk];
    const TK = window.Talk, tctx = UI.ctx && him() ? UI.ctx(him()) : {}, tl = TK && TK.line ? TK.line(AMB, Object.assign({}, tctx, { kind: 'tap' })) : null, tree = TK && TK.tree ? TK.tree(AMB, tctx) : null;
    const m = Game.manner(), ctxl = a.tk === 0 && s.treasury < 150 ? line('lowtreasury') : a.tk === 1 && Game.approval < 38 ? line('sour') : a.tk === 2 && m && !a.told.manner ? (a.told.manner = 1, 'They have started calling you Edric ' + m + ' in the town. I have heard worse names. I have been called most of them.') : null;
    UI.card({ kicker: 'A word, between old soldiers', title: 'Ambrose', cls: 'ledger', body: ['"' + esc(ctxl || tl || line(k)) + '"'], options: [{ t: 'Go on', on: secTalk }].concat(tree ? [{ t: 'Talk, properly', note: 'sit him down and ask', on: () => { UI.close(); UI.scene('talk:' + AMB, null, tree); } }] : []).concat([ { t: 'Tell me about the family', on: () => { a.tk = pool.length - 1; secTalk(); } }, { t: 'Tell me about the old days', on: () => { a.tk = 0; secTalk(); } }, back]) });
    UI.react('smalltalk', {}); Game.apply({ spirits: a.told.talkDay === s.day ? 0 : 2 }); a.told.talkDay = s.day;
  }
  add({ id: 'word', order: 5, label: () => gone() ? 'The queen\'s morning word' : 'The morning word', hint: 'what happened overnight, what today holds', when: () => AD().word !== S().day && Game.hour() < 12, badge: () => PH() ? '' : '!', open: giveWord });
  add({ id: 'now', order: 10, label: 'What should I do?', hint: () => PH() ? 'the shape of the day, and where we are in it' : 'duties, choices, and where to waste time', open: secNow, badge: () => { if (PH()) return ''; const t = S().today; return [t.court, t.box].filter(v => !v).length || ''; } });
  add({ id: 'business', order: 20, label: 'The day\'s business', hint: 'court roll, red box, events, rides, battle', when: () => !PH(), open: secBusiness, badge: () => S().today.court && !S().today.box ? 'box' : '' });
  add({ id: 'realm', order: 30, label: 'The realm', hint: 'estates, treasury, granary, neighbours', open: () => { if (window.Realm && Realm.sheet) Realm.sheet(); else UI.sheet(); } });
  add({ id: 'house', order: 40, label: 'The household', hint: 'where anyone is, and the way to them', open: secHouse });
  add({ id: 'go', order: 45, label: 'Take me to…', hint: 'he walks ahead; gold on the floor', open: secGo });
  add({ id: 'map', order: 55, label: 'The map & letters', hint: () => gone() ? 'the travelling map, in the ledger\'s pocket' : 'he unrolls the travelling map', open: () => { if (!gone() && beside()) say('I keep a copy in the ledger. Hold that corner, sire.'); UI.mapTable(); } });
  add({ id: 'skills', order: 60, label: 'Your skills', hint: () => 'level ' + S().level, open: UI.skills, badge: () => S().points || '' });
  add({ id: 'company', order: 70, label: 'Company', hint: () => { const a = AD(); return (gone() ? 'Wilf' : a.with ? 'Ambrose' : 'alone') + (a.knights ? ' + ' + a.knights + ' knights' : ''); }, open: secCompany });
  add({ id: 'talk', order: 80, label: () => gone() ? 'His last pages' : 'A word, Ambrose', hint: () => gone() ? 'what he wrote for after' : 'the family, the old days, today', open: secTalk });
  add({ id: 'sound', order: 90, label: () => 'Sound: ' + (window.Snd && Snd.muted ? 'off' : 'on'), hint: 'music and effects', open: () => { if (window.Snd) Snd.toggle(); open(); } });
  for (const s of pre) add(s);

  /* =====================================================================================
   * Wiring
   * ===================================================================================== */
  function tapped() { if (UI.isOpen()) return; if (PH() && !(objective()) && PH().tapped()) return; const a = AD(), s = S(); if (a.due === s.day && a.word !== s.day && Game.hour() < 12) return giveWord(); const o = objective(); if (o && o.goal && o.goal.scene && !o.goal.person && !o.goal.area && has(gscene(o)) && !UI.sceneSeen(gscene(o))) return giveWord(); open(); }
  function bell() { if (UI.isOpen()) return; if (gone() || (beside() && AD().with)) open(); else summon(); }
  let hudK = '';
  function hud() {
    const b = $('bell'); if (!b) return; const g = gone(), a = AD(), near = !g && beside() && a.with, s = S();
    const lab = g ? 'Ledger' : summoning && summoning.eta > summoning.t ? 'Coming' : near ? 'Ambrose' : 'Summon', badge = PH() ? (s.points ? 1 : 0) : (!s.today.court && Game.hour() < 13 ? 1 : 0) + (s.today.court && !s.today.box ? 1 : 0) + (s.points ? 1 : 0) + (a.due === s.day && a.word !== s.day ? 1 : 0), k = lab + badge + g;
    if (k !== hudK) { hudK = k; $('belll').textContent = lab; b.className = (g ? 'book' : near ? 'near' : 'far'); const bb = $('bellb'); bb.textContent = badge || ''; bb.style.display = badge ? '' : 'none'; }
  }
  let clock = 0, privSaid = null, wanderT = 0;
  Castle.on('update', dt => {
    const a = api(); if (!a || !a.cur()) return; const ad = AD(), s = S();
    if (noteT > 0) { noteT -= dt; if (noteT <= 0) $('hnote').style.display = 'none'; }
    if (sayQ.length && !UI.isOpen() && !UI.speaking() && !quietNow()) { const q = sayQ.shift(); say(q[0], q[1]); }
    if (summoning) { summoning.t += dt; const m = him(); if (m && dist(m) < 2.4) { summoning = null; say(line('summon')); UI.hud(); } else if (summoning.t > summoning.eta + 25) summoning = null; }
    if (GD) { gdT -= dt; if (gdT <= 0) { gdT = 0.45; refreshGuide(); } }
    clock -= dt; if (clock > 0) return; clock = 0.5; company();
    if (sat && !UI.isOpen()) { const K = api().K(); if (K.p.sit) { K.p.sit = false; K.x = sat.x; K.y = sat.y; K.z = sat.z; } sat = null; }
    const e = GameStaff.errand(AMB), m = him(), K = a.K();
    if (e && e.kind === 'adv' && e.zone && e.wait && privSaid !== e.zone && m) { privSaid = e.zone; if (!(ad.due === s.day && ad.word !== s.day)) say(line(e.zone.name === 'bath' ? 'bathwait' : 'bedwait')); } else if (e && !e.zone) privSaid = null;
    // the morning word, at the chamber door or at breakfast
    if (!UI.isOpen() && !gone() && m && ad.with && ad.word !== s.day && (ad.due === s.day || (objective() || {}).id === 'd1_word') && Game.hour() < 11 && (a.cur().id === 'N2' || a.cur().id === 'W0') && !GameStaff.privy(K, a.cur().id) && dist(m) < 2.2 && facing(m)) giveWord();
    if (!UI.isOpen() && gone() && ad.due === s.day && ad.word !== s.day && a.cur().id === 'N2' && Game.hour() < 8) giveWord();
    // a soft objective left alone for a while: he says so once, warmly, and lets it be
    const o = objective(); if (o && !GD && !UI.isOpen() && !PH()) { ad.objT = (ad.objT || 0) + 0.5; if (ad.objT > 150 && ad.told['w:' + o.id] !== s.day && beside()) { ad.told['w:' + o.id] = s.day; say(line('wander')); } }
  });
  Castle.on('draw', time => { drawGuide(time);
    const sw = $('scwait'); let shown = false; if (!UI.isOpen()) for (const q of UI.scenesDue()) { if (!q.person) continue; const m = api().staff().find(p => !p.off && (p.canon === q.person || p.p.name === q.person)); if (m) { const p = api().toScreen(m.x, m.y, m.z + (m.p.child ? 1.6 : 2.1)); sw.style.left = p[0] + 'px'; sw.style.top = (p[1] + Math.sin(time * 4) * 3) + 'px'; shown = true; break; } }
    if (!shown && !UI.isOpen() && !gone()) { const ad = AD(), o = objective(), m = him(); if (m && ((ad.due === S().day && ad.word !== S().day && Game.hour() < 11) || (o && o.goal && gscene(o) && !o.goal.person && !o.goal.area && !o.goal.spot) || (o && o.id === 'd1_ledger'))) { const p = api().toScreen(m.x, m.y, m.z + 2.1); sw.style.left = p[0] + 'px'; sw.style.top = (p[1] + Math.sin(time * 4) * 3) + 'px'; shown = true; } }
    sw.style.display = shown ? 'block' : 'none'; });
  UI.hook('enter', area => { const a = AD(), s = S(); a.vis[area.id] = s.day; stage(); company(); if (GD) { gdT = 0.3; GD.wp = null; GD.pts = []; }
    const k = area.id[0] === 'T' && Castle.areas.T0 && !UI.isTown(area.id) && area.id.length === 2 ? 'T0' : area.id; const tour = dig('intro.' + (INTRO[k] || '-')) || [], nT = Math.max(1, tour.length), seenP = a.told['p:' + k] | 0;
    if ((PLACE[k] || tour.length) && seenP < nT && !gone() && a.with && s.day <= 7) setTimeout(() => { if ((objective() || {}).id !== 'd1_word' && api().cur() === area && beside() && !UI.isOpen() && (a.told['p:' + k] | 0) === seenP && (!GD || GD.t.a !== area.id || tour.length)) { a.told['p:' + k] = seenP + 1; say((tour[seenP] || '').replace('a hundred and fifty souls', 'two hundred souls and more') || (D.AMBROSE && D.AMBROSE['place_' + k]) || PLACE[k], { secs: 11 }); } }, 2600); });
  UI.hook('used', sp => { const a = AD(); if (sp.id) a.used[sp.id] = S().day; if (sp.id === 'table' && Game.hour() >= 17.5) a.dined = S().day; if (GD && GD.t.spot === sp) { GD = null; lead_(null); } });
  UI.hook('met', name => { AD().met[name] = S().day; });
  UI.hook('whatnow', now);
  UI.hook('rise', () => { const s = S(); if (PH()) { UI.hud(); return true; }      // the court rises into the free hour: the Chamberlain says so (game_phase.js), and no card
    if (s.day !== 1 || gone()) return false; s.today.box = true; Game.save(); UI.hud(); setTimeout(() => { say(DAY1.court, { secs: 9 }); const n = now(); if (n && n.to && AD().with) guide(n.to, { lead: true, quiet: true }); }, 900); return true; });
  // scenes that belong to a soft objective and a person: that person waits with a marker
  UI.hook('scenes', () => { const o = objective(), g = o && o.goal, id = gscene(o); return id && (g.person || g.area) && has(id) && !UI.sceneSeen(id) && !(D.SCENE_AT || []).some(q => q.id === id) ? [{ id, person: g.person, area: g.area }] : null; });
  // what a scene leaves behind in the day
  UI.hook('react', (kind, d) => { if (kind !== 'scene' || !d) return; const s = S();
    if (d.id === 'breakfast1') { Game.apply({ hunger: 45, spirits: 6 }); s.today.meals++; Game.pass(35); AD().used.table = s.day; }
    if (d.id === 'sickroom' || d.id === 'wren_sickroom') Game.pass(20);
    if (d.id === 'feverbreaks' && has('feverbreaks')) Game.apply({ spirits: 10 });
    stage(); Game.save(); if (STAGED[d.id] && !UI.isOpen() && !PH()) setTimeout(() => { if (!UI.isOpen() && S().day <= 3) { const n = now(); if (n && n.to && !GD && AD().with && !gone()) guide(n.to, { lead: true, quiet: true }); } }, 600); });
  // a ride the adventure page may not have: the gate can have it told, so the day cannot dead-end
  UI.hook('rideTold', id => { if (id !== 'wrens-fever') return null; const W = (D.MISSION_WHY || {})[id] || {}; return () => { Game.missionDone(id, 'success', { reward: { approval: 3, renown: 3, xp: 30 } }); Game.save();
    UI.card({ kicker: 'The high moor · the Broken Watch', title: 'Feverwort for the princess', body: ['Three hours out, at a pace Dunstan will have words about. Old Hob the shepherd is at the watchtower with his ewes, and knows the leaf: the white one, like a saw. Not the yellow. The yellow is for cows.', 'You fill the linen bag from the rings of stones while Hob lights a fire and shouts. There are wolves at the edge of the light before you are done; they think better of it.', esc(W.ends || 'Home by lantern, at a canter, with the bag carried inside a shield arm, because it bruises.')], advice: [lead('mission')], options: [{ t: 'Up to the nursery' }] }); }; });
  Game.on('day', () => { AD().obj = null; });
  // coming back to the page: from a ride, from a battle, or just continuing
  function resume(back) {
    const a = AD(), s = S(), nm = Object.keys(s.missions).length, nb = [1, 2, 3, 4].filter(n => s.flags['battle' + n]).length; stage();
    setTimeout(() => { company(); if (PH()) { a.nm = nm; a.nb = nb; return; }      // coming home is the debrief phase's to tell
      if (a.nm !== undefined && nm > a.nm) { teach('needs'); say(lead('mission')[1], { secs: 9, from: lead('mission')[0] }); } else if (a.nb !== undefined && nb > a.nb) say(lead('battle')[1], { secs: 9, from: lead('battle')[0] }); a.nm = nm; a.nb = nb; }, 2500);
  }
  // the king's chair by the Chamberlain's fire (GameBeds publishes it): sit, and talk
  let sat = null;
  function fireside() {
    const g = window.GameBeds && window.GameBeds[AMB], ks = g && g.kingSeat; if (!ks || !Castle.areas[g.area]) return;
    UI.addSpot({ id: 'ambfire', name: 'The Chamberlain\'s fire', where: 'his chamber, first door inside the tower door, royal floor', why: 'There is a chair kept for you by his fire. Nobody may petition you in it.', a: g.area, x: ks.ax === undefined ? ks.x : ks.ax, y: ks.ay === undefined ? ks.y : ks.ay, z: ks.z, r: 1.3,
      label: () => gone() ? 'His fire' : 'Sit by his fire', go: () => { const K = api().K(); K.path = null; K.hold = null; sat = { x: K.x, y: K.y, z: K.z }; K.x = ks.x; K.y = ks.y; K.z = ks.sit === undefined ? ks.z + 0.32 : ks.sit; K.p.sit = true; K.p.fx = ks.fx || 0; K.p.fy = ks.fy || 0; K.p.moving = false;
        if (gone()) { const idle = (D.AFTER_AMBROSE || {}).idle || ['His chair is empty. Nobody has moved it.']; return UI.card({ kicker: 'The Chamberlain\'s chamber', title: 'His fire', cls: 'ledger', body: [esc(idle[S().day % idle.length]), 'Someone has kept the fire in.'], moved: Game.apply({ spirits: AD().told.fire === S().day ? 0 : 3 }), options: [{ t: 'Sit a while', on: () => { AD().told.fire = S().day; Game.pass(15); } }] }); }
        const m = him(); if (m && dist(m) < 6) secTalk(); else { UI.card({ kicker: 'The Chamberlain\'s chamber', title: 'His fire', body: ['The chair on the left is yours; it has been since the day he moved in. The other has the shape of him in it.', 'He is ' + esc(whereText()) + '.'], options: [{ t: 'Ring for him', on: () => summon() }, { t: 'Sit a while alone', on: () => { Game.pass(15); Game.apply({ spirits: 2 }); } }] }); } } });
  }
  function init() {
    try { fireside(); } catch (e) { console.error(e); }
    const b = $('bell'); if (b) b.onclick = e => { e.stopPropagation(); bell(); };
    for (const k of ['gmark', 'garrow']) { const d = $(k); if (d) d.style.pointerEvents = 'none'; }   // the marker points; it must never swallow the tap on the door beneath it
    const n = $('hnote'); if (n) n.onclick = e => { e.stopPropagation(); if (n.className === 'more') { n.className = 'open'; noteT = Math.max(noteT, 14); } else { n.style.display = 'none'; noteT = 0; } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* ---------- scenes of his own: the first morning, and a default second day, until the story's are written ---------- */
  D.SCENES = D.SCENES || {};
  const SC = (id, sc) => { if (!D.SCENES[id]) D.SCENES[id] = sc; };
  // The first morning.  A few lines, in bubbles: who he is to the king, that he keeps the day, that the bell brings him
  // and that his ledger is how the king asks for anything.  The ledger itself is opened by the player, straight after.
  SC('amb_intro', { who: AMB, where: 'at the chamber door', nodes: {
    start: { speaker: AMB, say: ['Upright! Alys owes me a shilling. I said today. She said Thunorsday.', 'Twenty years I found your boots, sire. Now I find your whole day. Same work, better hat.'], options: [
      { t: 'I have missed you, Brose.', tone: 'kind', to: 'kind', remember: 'You told him you had missed him.' }, { t: 'You look pleased with yourself.', tone: 'wry', to: 'wry' }, { t: 'Report, quartermaster.', tone: 'soldierly', to: 'report' }] },
    kind: { speaker: AMB, say: ['It was a fortnight, sire, and I sat outside that door for most of it. But thank you. I shall mention it often.'], to: 'bell' },
    wry: { speaker: AMB, say: ['I am pleased with you, sire. It is rarer, and it costs me nothing.'], to: 'bell' },
    report: { speaker: AMB, say: ['Sir! Bread: ordered. Boots: found. King: vertical. Morale: I had an egg.'], to: 'bell' },
    bell: { speaker: AMB, on: () => document.body.classList.add('showbell'), say: ['See the bell, down in the corner? Ring it anywhere and I come at a run. A brisk walk. I am fifty.'], to: 'ledger' },
    ledger: { speaker: AMB, on: () => document.body.classList.remove('showbell'), say: ['And this ledger is the rest of it: where to go, who is where, what comes next. Want anything at all? Tap me, and ask.'] } } });
  SC('wren_night', { who: AMB, where: 'at the chamber door, before light', nodes: {
    start: { speaker: AMB, say: ['Sire. Forgive the hour.', 'It is Wren. A fever, since midnight. Dame Ottilie sent for Master Reed and Master Reed sent for me, and I have come for you.'], options: [{ t: 'How bad?', tone: 'soldierly', to: 'bad' }, { t: 'Take me to her.', tone: 'kind', to: 'go' }] },
    bad: { speaker: AMB, say: ['Reed is not a man who frightens, sire, and he has sent for you before breakfast. She is asking for the treaty rolls. I take that as a good sign and I am holding on to it.'], to: 'go' },
    go: { speaker: AMB, say: ['The nursery. Along the gallery, the far end of your own floor. The queen is already there.'] } } });
  SC('wren_sickroom', { who: 'Master Lorcan Reed', where: 'the nursery', nodes: {
    start: { speaker: 'Master Lorcan Reed', say: ['Your Grace. Marsh fever. I have seen it in the Fen folk who came in last month; it runs hot and quick in children.', 'There is a remedy and I do not have it. Feverwort. It grows in one place I know of: the Greywood, by the old charcoal burners\' ring, half a day\'s ride. I need it before tomorrow\'s dawn.'], options: [{ t: 'Then I am going. Ambrose, the horses.', tone: 'soldierly', to: 'amb', mission: 'wrens-fever' }, { t: 'Send Bryn? No. No, I will go myself.', tone: 'kind', to: 'amb', mission: 'wrens-fever' }, { t: 'Tell me exactly what it looks like.', tone: 'shrewd', to: 'looks', mission: 'wrens-fever' }] },
    looks: { speaker: 'Master Lorcan Reed', say: ['Grey leaf, white underside, a smell like a wet dog in a church. Take the whole plant, root and all. And, Your Grace: there are wolves in the Greywood this year.'], to: 'amb' },
    amb: { speaker: AMB, aside: true, say: ['Dunstan has them saddled, sire; I sent word when I saw Reed\'s face. The bailey gate. Take knights or do not, but go now, and I will sit with her until you are back.'], to: 'wren' },
    wren: { speaker: 'Princess Wren', say: ['Father? If you are going to the Greywood, the boundary is wrong on the council map. By a furlong. I left a note.'] } } });
  SC('wren_remedy', { who: 'Master Lorcan Reed', where: 'the nursery', nodes: {
    start: { speaker: 'Master Lorcan Reed', say: ['He takes the linen bag, opens it, and smells it. "The white kind. Picked today, and not bruised. Good. A quarter of an hour, and a kettle."', '"There. It is in her. Now we wait for the night to do its part, and I shall not leave her. You may breathe, Your Grace. I prescribe it."'], options: [{ t: 'Sit by her a while.', tone: 'kind', fx: { spirits: 8 }, to: 'amb', remember: 'You sat by Wren until she slept.' }, { t: 'Thank you, Master Reed. Ask me for anything.', tone: 'fair', fx: { spirits: 5 }, to: 'amb' }] },
    amb: { speaker: AMB, aside: true, say: ['He is on the nursery stool, outside the door, where he said he would be. "I told her you would be back before the candle was down. I am very glad not to have been made a liar."', '"Eat something, Edric. Then sleep, if you can. I shall count her breathing. I am good at counting."'] } } });

  // scenes staged where they happen wait there as places or with their person (GameUI makes spots of GameData.SCENE_AT at start)
  { D.SCENE_AT = D.SCENE_AT || []; const sol = window.GameBeds && window.GameBeds.solar;
    for (const id in STAGED) { const q = STAGED[id]; if (!has(id) || D.SCENE_AT.some(x => x.id === id)) continue;
      if (q.solar) { const c = sol && sol.chairs && sol.chairs[0]; if (c) D.SCENE_AT.push({ id, day: q.day, to: q.to, area: sol.area, x: c.ax, y: c.ay, z: c.z, label: q.label }); }
      else D.SCENE_AT.push({ id, day: q.day, to: q.to, person: q.person, area: q.area }); } }

  /* ---------------- jump to destination ----------------
   * A basic fast travel, asked for by the owner: a button at the upper right, under the strip, that puts the king beside the place
   * the strip is sending him to, so the castle need not be walked every time. Only to an area he has already stood in once
   * (Game.S.seen.been), never into the town (the gate has its own choice), never while a card, a scene, the court or a
   * preparation is up. He lands a step short and walks the last step, so the place opens exactly as if he had walked.
   * window.NO_JUMP = 1 leaves the button out. */
  const been = () => { const s = S(); s.seen = s.seen || {}; return s.seen.been || (s.seen.been = {}); };
  let jumpTo = null, JB = null;
  function jumpTarget() {
    if (window.NO_JUMP || !api() || !api().cur()) return null; let n, t; try { n = now() || {}; if (!n.to) return null; t = resolve(n.to); if (t && t.dyn) t = Object.assign({}, t, t.dyn() || {}); } catch (e) { return null; }
    // (the owner then asked for it always, been there or not: window.JUMP_KNOWN = 1 restores "only where he has been". A place in the town is reached by the castle gate, which has its own choice.)
    if (t && t.a && UI.isTown && UI.isTown(t.a) && !UI.isTown(api().cur().id)) { try { t = resolve('gate'); } catch (e) { t = null; } }
    if (!t || !t.a || !Castle.areas[t.a] || (UI.isTown && UI.isTown(t.a)) || (window.JUMP_KNOWN && !been()[t.a])) return null;
    const K = api().K(), c = api().cur(); if (c.id === t.a && (t.x === undefined || Math.hypot(K.x - t.x, K.y - t.y) < 4.5)) return null;
    return t;
  }
  const jumpFree = () => !UI.isOpen() && !Castle.paused && !api().busy() && !jumpTo && !/\b(inscene|courting|sitting|inmini)\b/.test(document.body.className) && !(typeof Prep !== 'undefined' && Prep.active && Prep.active());
  function jump() {
    const t = jumpTarget(); if (!t || !jumpFree()) return false; UI.snd('door'); const K = api().K();
    const land = () => { jumpTo = null; if (t.x === undefined) return; const z = t.z || 0; let n = null;
      for (const d of [[0, 1.3], [1.3, 0], [-1.3, 0], [0, -1.3], [0.9, 0.9], [0, 0]]) { const q = api().nearest(t.x + d[0], t.y + d[1], z, 1.2); if (q && Math.abs(q[2] - z) < 0.9 && api().findPath(q[0], q[1], t.x, t.y)) { n = q; break; } if (q && !n && d[0] === 0 && d[1] === 0) n = q; }
      if (n) { K.path = null; K.hold = null; K.p.sit = false; K.p.lie = null; K.x = n[0]; K.y = n[1]; K.z = n[2]; api().walkTo(t.x, t.y, z); } };
    K.path = null; K.hold = null; if (api().cur().id === t.a) { land(); return true; }
    jumpTo = { a: t.a, land }; api().enter(t.a, null); setTimeout(() => { if (jumpTo && jumpTo.a === t.a) jumpTo = null; }, 20000); return true;
  }
  Castle.on('enter', a => { try { been()[a.id] = 1; } catch (e) { } if (jumpTo && jumpTo.a === a.id) { const j = jumpTo; setTimeout(j.land, 60); } });
  setInterval(() => { try {
    if (!JB) { JB = document.createElement('button'); JB.id = 'jumpto'; JB.textContent = 'Jump to destination ▸'; JB.style.cssText = 'position:fixed;right:8px;z-index:4;display:none;border-left-width:2px;background:#c9a04a;color:#2a1c10;box-shadow:inset 0 2px 0 #f0d480, inset 0 -3px 0 #96702a;padding:9px 12px'; JB.onclick = e => { e.stopPropagation(); if (jump()) JB.style.display = 'none'; }; JB.addEventListener('pointerdown', e => e.stopPropagation()); document.body.appendChild(JB); }
    const t = jumpFree() && !document.querySelector('#titlescreen.on') ? jumpTarget() : null; JB.style.display = t ? '' : 'none';
    if (t) { const h = document.getElementById('hud'); JB.style.top = ((h ? h.getBoundingClientRect().bottom : 0) + 8) + 'px'; }
  } catch (e) { } }, 300);

  const A_ = { ready: true, jump, jumpTarget, _wp: () => autoWp(), AMB, add, open, summon, bell, say, note, teach, now, lead, guide, stopGuide, guideOn: () => !!GD, guideStep: () => GD && GD.wp ? Object.assign({ area: api().cur().id, target: GD.t.label || GD.t.a }, GD.wp) : null, route, resolve,
    setWith, DAY1, restage: () => stage(), setKnights, withKing: () => !gone() && AD().with, knights: () => knightList().length, where: whereText, gone, isHim: m => !!(m && m.rost && m.rost.name === AMB), tapped, hud, dawn, atDoor, giveWord, nextDoor, facing, resume, objective, sections: () => SEC, LINES, TEACH, state: AD, line };
  return A_;
})();
window.Advisor = Advisor;
