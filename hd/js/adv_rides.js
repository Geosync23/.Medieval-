'use strict';
/*
 * adv_rides.js — the rides as chains of stretches (docs/DESIGN.md 21.3 and 21.5; the engine is the block "a ride in stretches"
 * in adventure.js, the pieces of ground are adv_zones.js and adv_rooms.js).  Data only: load it after adventure.js.
 *
 * One call a ride:   Adventure.dungeon(missionId, { stretches: [ ... ], startAt, with, cart })
 * One object a stretch.  The short form used below:
 *   S(name, text, { zone, sky, startAt, objective, enc, waves, ambush, sights, way, wayWord, open, enter, joins, npc, door })
 *   a stretch with no `zone` is fought where the last one ended.  No objective means "clear them".
 *   units:  ['bandit' | 'archer' | 'xbow' | 'shield' | 'pike' | 'brute' | 'axe' | 'clerk' | 'dog' | 'wolf' | 'hog' | 'sapper' | 'captain', n, extras]
 *   a captain:  cap('Name', 'sweep' | 'charge' | 'slam', { calls: [units], from: spot, cry: 'what he shouts when he calls them' })
 *   a sight:    see(spot, 'word over it', [[who, line], ...], must)     who: 'king', 'party', a knight id, an npc key
 * Days 1 to 6 are left as they were: short, one piece of ground.
 */
(function () {
  if (typeof Adventure === 'undefined' || !Adventure.dungeon || typeof AdvZones === 'undefined' || !AdvZones.W2) return;
  const W = (d, s) => AdvZones.W2(d, s), D = { drossen: true };
  const S = (name, text, o) => Object.assign({ name, text }, o || {});
  const cap = (boss, style, o) => ['captain', 1, Object.assign({ boss, style }, o || {})];
  const see = (at, word, say, must, o) => Object.assign({ at, word, say, must: !!must }, o || {});
  const clear = text => ({ type: 'clear', text }), leader = text => ({ type: 'leader', text });
  const reach = (at, hud, o) => Object.assign({ hud, at, r: 1.7, mark: true }, o || {});
  const has = z => !!AdvZones[z];      // adv_rooms.js may be missing (a page that did not load furnish.js): fall back to the open ground
  const Z = (z, alt) => has(z) ? z : alt;

  /* ---------- day 8: the wool road.  The forty in the Hollow were the old king's soldiers. ---------- */
  Adventure.dungeon('wool-cart', { startAt: null, stretches: [
    S('The guild\'s cart', 'Walk the cart into the Hollow. It stops when it is frightened.', { zone: 'hollow', objective: { type: 'escort', text: 'Walk the wool cart through the Hollow as far as the old oak. Stay close.', to: 'far', who: 'cart', name: 'The wool cart' },
      enc: [{ at: 'glade', aggro: 4.6, units: [['bandit', 3], ['archer', 1]], bark: 'Stand and deliver the sheep bits!' }], ambushAt: [{ wp: 3, at: 'ne', units: [['bandit', 2], ['archer', 1], ['dog', 2]], bark: 'Now! Before they reach the road!' }],
      open: 'The road is shut ahead', enter: [['party', 'Twelve bales, sire. The guild counted them twice and me once.']] }),
    S('The palisade', 'They have shut the road with a fence. Clear the gate.', { more: [{ from: 'north',  units: [['bandit', 3], ['archer', 1]], bark: 'Second file! Out of the trees!' }], zone: Z('palisade', 'hollow'), enc: [{ at: 'picket', aggro: 5, goal: true, units: [['bandit', 2], ['archer', 2], ['dog', 2]], bark: 'King\'s men! Well. A king\'s men.' }, { at: 'gate', aggro: 4.4, goal: true, units: [['shield', 2], ['bandit', 1]], bark: 'Shut it! Shut the road!' }],
      sights: [see('fore', 'a printed form', [['party', 'A form, sire. Eight crowns a head to keep the wool road shut, payable at Fenwick. Printed. Somebody left a space for the number of heads.'], ['king', 'They were offered it a week ago and sent him away. Remember that when we meet them.']], true, { prop: 'paper' })],
      way: 'gate', wayWord: 'The gate', open: 'The gate is open', door: 'stakes', enter: [['party', 'Drilled men built that, sire. The stakes are all one height.']] }),
    S('The tall one with the bad ear', 'Their serjeant holds the yard. Watch his shoulders: he shows every stroke before he makes it.', { zone: Z('campyard', 'hollow'), objective: leader('Bring down the serjeant of the forty.'),
      enc: [{ at: 'fire', aggro: 5.6, goal: true, units: [cap('The tall serjeant', 'sweep', { calls: [['bandit', 2], ['archer', 1]], from: 'tents', cry: 'Second file! To me!' }), ['shield', 2], ['bandit', 2]], bark: 'Paid off with a paper, we were. Show me yours.' }, { at: 'wagons', aggro: 4.4, units: [['archer', 2], ['dog', 1]] }],
      sights: [see('stores', 'the old king\'s paper', [['king', 'A discharge. My father\'s seal. Pay to follow, it says. It did not follow.'], ['party', 'Forty of them, sire, and one form. They kept the wrong one.']], false, { prop: 'paper' })] }),
  ] });

  /* ---------- day 9: the tax chest, in the Old Workings ---------- */
  Adventure.dungeon('tax-chest', { stretches: [
    S('The adit', 'Smugglers in the first gallery, and their dogs.', { more: [{ from: 'passage',  units: [['bandit', 2], ['archer', 1], ['dog', 1]], bark: 'Up from the passage! All of you!' }], zone: 'mine', enc: [{ at: 'gallery', aggro: 5.2, goal: true, units: [['bandit', 3], ['archer', 1], ['dog', 2]], bark: 'Douse the lamps! No, wait, fight him!' }],
      way: 'passage', wayWord: 'The passage', open: 'The gallery is quiet', door: 'bars', enter: [['party', 'Mind your head, sire. And theirs, if you would.']] }),
    S('The passage', 'They hold the narrow way with shields, and one of them throws pots.', { more: [{ from: 'hall',  units: [['shield', 1], ['bandit', 2]], bark: 'Kit says hold them!' }], enc: [{ at: 'bridge', aggro: 5.4, goal: true, units: [['shield', 2], ['bandit', 2], ['sapper', 1]], bark: 'Nobody past the planks!' }],
      way: 'hall', wayWord: 'The barrow hall', open: 'The planks are clear', door: 'bars', enter: [['party', 'A ring on the floor is where the pot will land, sire. I should not stand in rings.']] }),
    S('The barrow hall', 'Kit Marrow keeps the stock on an old king\'s tomb. She jumps: do not be where she comes down.', { objective: leader('Bring down Kit Marrow, who keeps the smugglers\' stock.'),
      enc: [{ at: 'hall', aggro: 6.2, goal: true, units: [cap('Kit Marrow', 'slam', { calls: [['bandit', 2], ['dog', 2]], from: 'bridge', cry: 'Up, you idle pack! Up!' }), ['bandit', 2], ['archer', 1], ['brute', 1]], bark: 'He\'s after the strongbox!' }],
      sights: [see('tomb', 'under the coin', [['party', 'Receipts, sire. Forty-one. The Tally House at Fenwick: one child, sound, eleven crowns. Stamped paid.'], ['king', 'They sell them back. On the right form, to anyone who asks.'], ['party', 'And somebody has been asking every quarter, sire, with your taxes.']], true, { prop: 'none', hint: 'Open the strongbox on the tomb' })],
      open: 'Take the box and go', pause: 1.2 }),
    S('Out to daylight', 'Take the strongbox and carry it out. They will not let it go quietly.', { objective: { type: 'fetch', text: 'Take the strongbox from the tomb and carry it out to daylight.', at: 'tomb', what: 'the strongbox', short: 'strongbox' },
      ambush: [{ at: 'passage', units: [['bandit', 3], ['dog', 1]], bark: 'He\'s got the box! Stop him!' }, { at: 'mouth', units: [['shield', 2], ['archer', 2]], bark: 'Not one penny up that adit!' }] }),
  ] });

  /* ---------- day 10: sea-green at the ford ---------- */
  Adventure.dungeon('saltmere-ford', { stretches: [
    S('The mill lane in the rain', 'A hired picket across the lane.', { more: [{ from: 'north',  units: [['xbow', 2], ['bandit', 2]], bark: 'Relief! Relief to the lane!' }], zone: Z('saltgate', 'ford'), sky: 'rain', enc: [{ at: 'picket', aggro: 5.2, goal: true, units: [['xbow', 2], ['bandit', 2], ['dog', 1]], bark: 'Span! Span, damn you!' }, { at: 'gate', aggro: 4.4, goal: true, units: [['shield', 2]] }],
      way: 'gate', wayWord: 'To the ford', open: 'The lane is open', door: 'stakes', enter: [['party', 'Crossbows, sire. They are slow to span. Count the click, then move.']] }),
    S('The bank: pickets', 'They hold the near bank behind shields.', { more: [{ from: 'ford',  units: [['shield', 2], ['xbow', 1]], bark: 'Across! Support the bank!' }], zone: 'ford', sky: 'rain', enc: [{ at: 'bank', aggro: 5.5, goal: true, units: [['shield', 2], ['xbow', 2], ['bandit', 2]], bark: 'Earn your pay, lads!' }],
      way: 'ford', wayWord: 'The ford', open: 'The bank is ours', door: false }),
    S('The ford: Captain Merrow', 'He sets his feet before he comes. Step aside, and he is open.', { objective: leader('Bring down Captain Merrow of the Saltmere company.'),
      enc: [{ at: 'east', aggro: 6.5, goal: true, units: [cap('Captain Merrow', 'charge', { calls: [['xbow', 2], ['shield', 1]], from: 'far', cry: 'Second watch! You are on the clock!' }), ['shield', 2], ['xbow', 2]], bark: 'A king! That is a bonus, lads. Read your contract.' }],
      sights: [see('mill', 'his contract', [['party', 'A day rate, sire. A rate for each wagon brought through. And a bonus for each obstruction removed.'], ['king', 'The mill is listed as an obstruction.'], ['party', 'Nobody hated the miller, sire. He was a line in a schedule.']], true, { prop: 'paper' })],
      way: 'far', wayWord: 'The ruts', open: 'Wheel ruts, going north', door: false }),
    S('The ruts going north', 'Something heavy came over the ford last night. Its guard is still on the road.', { more: [{ from: 'south',  units: [['shield', 2], ['xbow', 2]], bark: 'Rear guard! Stand!' }], enc: [{ at: 'far', aggro: 5.5, goal: true, units: [['xbow', 2], ['bandit', 2], ['sapper', 1]], bark: 'Hold them here! The wagons are not clear yet!' }],
      enter: [['party', 'Six wagons, sire, by the ruts. Wide ones. Oxen. They are not carrying wool.']] }),
  ] });

  /* ---------- day 11: Thornby burning ---------- */
  Adventure.dungeon('thornby-burning', { startAt: null, stretches: [
    S('The road, smoke ahead', 'Grey men on the lane, keeping the road while the others work.', { more: [{ from: 'green',  units: [['bandit', 3], ['archer', 1]], bark: 'Leave the roofs! The road!' }], zone: 'hamlet', sky: 'dusk', enc: [{ at: W(-8, 57), aggro: 5, goal: true, units: [['shield', 2], ['xbow', 1], ['dog', 2]], bark: 'This village is struck from the ledger. Move along.' }],
      way: 'green', wayWord: 'The green', open: 'Into Thornby', door: false, enter: [['party', 'That smoke is thatch, sire. I know the colour.']] }),
    S('The green: torchmen in order', 'Cut down the torch-bearers before they fire the houses. Stand by a burning house to beat it out.', { objective: { type: 'defend', text: 'Cut down the torch-bearers before they fire the houses. Stand by a burning house to beat the flames out. Lose two and Thornby is gone.', houses: ['h1', 'h2', 'h3', 'h4'], lose: 2, from: ['east', 'south'], place: 'Thornby' },
      waves: [{ units: [['bandit', 2, { torch: true }], ['bandit', 1]], bark: 'Strike it from the ledger.' }, { units: [['bandit', 3, { torch: true }], ['archer', 1]] }, { units: [['bandit', 3, { torch: true }], ['shield', 2]], bark: 'East to west. Keep to the list.' }],
      open: 'The torches are out', pause: 2 }),
    S('The serjeant and his papers', 'He draws back before he swings. Be out of the arc, and then be in it.', { objective: leader('Bring down the Serjeant of the Tally.'),
      enc: [{ at: 'east', awake: true, aggro: 9, goal: true, units: [cap('Serjeant of the Tally', 'sweep', { calls: [['bandit', 2, { torch: true }], ['shield', 1]], from: 'east', cry: 'The remaining roofs! As listed!' }), ['shield', 2], ['xbow', 1]], bark: 'Every roof. Those are the orders.' }],
      sights: [see('well', 'a form for each roof', [['party', 'One paper for each roof, sire, signed before it is lit. He read the notice to the street first.'], ['king', 'There is a space for remarks. He has left it blank four times.'], ['party', 'They are not angry, sire. I looked for it.']], true, { prop: 'paper' })] }),
    S('The well: buckets', 'The last roof is still smouldering.', { objective: { type: 'steps', text: 'Draw water at the well and wet the thatch of the last house.', steps: [reach('well', 'Draw water at the well', { hold: 2.2, r: 1.5 }), reach('h3', 'Wet the thatch: stand by the house', { hold: 2.6, r: 1.9, say: [['king', 'A king can carry a bucket. Pass it up.', 0.2]] })] } }),
  ] });

  /* ---------- day 12: two of six (new) ---------- */
  Adventure.dungeon('burn-the-engines', { text: 'Burn two of the six engines in Hart\'s Hollow, take the range table from the engineer\'s tent, and get out by the stream.', stretches: [
    S('The south road', 'Wheel ruts, and two Saltmere pickets across them.', { more: [{ from: 'north',  units: [['xbow', 2], ['bandit', 2]], bark: 'Round the fence! Take them in the flank!' }], zone: Z('saltgate', 'hollow'), sky: 'dusk', enc: [{ at: 'picket', aggro: 5, goal: true, units: [['xbow', 2], ['bandit', 2]], bark: 'Who goes? Stand in the light!' }, { at: 'gate', aggro: 4.2, goal: true, units: [['shield', 1], ['dog', 2]], bark: 'Loose the dogs!' }],
      way: 'gate', wayWord: 'The wagon park', open: 'The road is open', door: 'stakes', enter: [['party', 'Two days from the walls at an ox\'s pace, sire. I can count to six. So can you.']] }),
    S('The wagon park', 'Six engines under canvas. Stand by one with fire in hand.', { zone: Z('park', 'hollow'), sky: 'dusk', objective: { type: 'burn', text: 'Set two of the six engines alight: stand by one with the fire pots.', at: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'], need: 2, secs: 3, needs: 'pots', litMsg: ['One of six', 'Two of six: the camp is awake'] },
      enc: [{ at: 'crews', aggro: 3.2, units: [['shield', 2], ['xbow', 2]], bark: 'Fire! Fire in the park!' }], waves: [{ units: [['xbow', 1], ['bandit', 2]], from: 'ne', bark: 'The engines! Get water!' }, { units: [['bandit', 2], ['sapper', 1]], from: 'se', bark: 'Horn! Sound the horn!' }],
      way: 'tent', wayWord: 'The tent', open: 'Four left: the tent is lit', door: false, enter: [['party', 'Crews asleep under the wagons, sire. They wake when the first one goes up.']] }),
    S('The engineer\'s tent', 'The Master-Engineer fights with an iron-shod rod. He jumps with it: do not be under him.', { zone: Z('engtent', 'hollow'), objective: leader('Bring down the Master-Engineer of the League.'),
      enc: [{ at: 'table', aggro: 6, goal: true, units: [cap('The Master-Engineer', 'slam', { calls: [['pike', 2, D]], from: 'far', cry: 'My drawings! Guard the drawings!', look: { top: 0x6c707a, bot: 0x44464e, hat: 0, hair: 0x8a8a90 } }), ['pike', 2, D], ['shield', 2, D]], bark: 'Not the table. Anything but the table.' }],
      sights: [see('table', 'the range table', [['king', 'Harrow Keep. Every tower lettered, every distance paced.'], ['party', 'One window, sire. North range, second floor. A small cross, and one word.'], ['king', 'Nursery. Nobody outside the walls knows which window that is.']], true, { prop: 'none', hint: 'Take the range table' })],
      way: 'back', wayWord: 'Out the back', open: 'Take it, and go', door: false }),
    S('Out by the stream', 'The camp is forming up behind. Do not stop to fight it: run for the ford stones.', { zone: Z('stream', 'hollow'), sky: 'dusk', objective: { type: 'steps', text: 'Follow the stream down to the ford stones. The camp is behind you.', endMsg: 'They will not follow into the dark', steps: [reach('mid', 'Down the stream: keep moving', { r: 2 }), reach('ford', 'The ford stones', { r: 1.8 })] },
      enc: [{ at: 'behind', awake: true, aggro: 30, units: [['xbow', 3], ['bandit', 2]], bark: 'On the count! One! Two! Loose!' }, { at: 'b', aggro: 4.6, units: [['shield', 2], ['dog', 2]], bark: 'They are in the stream bed!' }],
      enter: [['party', 'They loose on a count, sire. One, two, loose. Move on two.']] }),
  ] });

  /* ---------- day 13: the branding iron ---------- */
  Adventure.dungeon('quarry-brands', { stretches: [
    S('The cart ramp', 'The League holds the way down.', { more: [{ from: 'floor',  units: [['bandit', 2], ['xbow', 1]], bark: 'The ramp! To the ramp!' }], zone: 'quarry', enc: [{ at: 'gate', aggro: 5, goal: true, units: [['bandit', 2], ['xbow', 1], ['dog', 2]], bark: 'No further. League business.' }],
      way: 'floor', wayWord: 'The cutting', open: 'The ramp is clear', door: 'stakes' }),
    S('The cutting', 'Crossbows on the quarry floor, and a man with pots by the crane.', { more: [{ from: 'north',  units: [['bandit', 3], ['xbow', 1]], bark: 'Down off the lip!' }], enc: [{ at: 'crane', aggro: 5.4, goal: true, units: [['xbow', 2], ['sapper', 1]], bark: 'Mark your man!' }, { at: 'floor', aggro: 5, goal: true, units: [['shield', 2], ['pike', 2]], bark: 'Close the cutting!' }],
      way: 'brand', wayWord: 'The brazier', open: 'The cutting is clear', door: false, enter: [['party', 'There is an iron in that fire, sire. I can smell it from here.']] }),
    S('The brazier: the Marker', 'He wears an apron. He lifts the iron over his head before he brings it down.', { objective: leader('Stop the Marker before the iron is used.'),
      enc: [{ at: 'brand', aggro: 6, goal: true, units: [cap('The Marker', 'slam', { calls: [['bandit', 2], ['xbow', 1]], from: 'east', cry: 'Hold them down. Finish the count.' }), ['shield', 2], ['bandit', 2]], bark: 'Wait your turn. It is all entered in order.' }],
      sights: [see('brand', 'his book', [['party', 'Each brand entered, sire. The date, the clerk, the heat of the iron.'], ['king', 'He measures the hand first. With a little rule. So that the mark will be in proportion.'], ['party', 'There is a spare iron, sire. A small one.']], true, { prop: 'paper' })],
      open: 'The pen', pause: 1.2 }),
    S('The pen, and out', 'Cut them loose and bring them out of the quarry.', { objective: { type: 'rescue', text: 'Open the pen and bring the runaways out of the quarry.', at: 'brand', cage: 'pen', n: 3, who: 'A runaway', short: 'the runaways', where: 'in the pen', home: 'the quarry gate' },
      ambush: [{ at: 'crane', units: [['bandit', 3], ['xbow', 1]], bark: 'Runaways! Close the gate!' }, { at: 'gate', units: [['shield', 2], ['dog', 2]], bark: 'Mislaid property! Recover it!' }] }),
  ] });

  /* ---------- day 15: the thane's hunt (a lighter hand) ---------- */
  Adventure.dungeon('thanes-hunt', { stretches: [
    S('First light in Hart\'s Hollow', 'Walk in with the thane. Something is in the brake.', { zone: 'hollow', sky: 'dawn', npc: 'brannoc', enc: [{ at: 'glade', aggro: 4.6, goal: true, units: [['wolf', 3]] }],
      sights: [see([-8, 57], 'the thane\'s letter', [['brannoc', 'From Con. He is nine. It says he is well and conducts himself.'], ['king', 'It is in a clerk\'s hand. Signed with a number.'], ['brannoc', 'Con cannot write. And Con would have told me about the food.']], false, { prop: 'none', r: 2.2 })],
      way: 'ne', wayWord: 'The stalk', open: 'The wolves are off', door: false }),
    S('The long stalk', 'A sounder of pigs between you and the deer. Quietly is not an option.', { npc: 'brannoc', enc: [{ at: 'ne', aggro: 4.8, goal: true, units: [['hog', 3]] }, { at: 'north', aggro: 4.4, goal: true, units: [['hog', 2]] }], open: 'There: by the old oak', pause: 1.6 }),
    S('The great stag', 'It runs, then it tires.', { npc: 'brannoc', objective: { type: 'hunt', text: 'Bring down the great stag before it leaves the Hollow. It runs, then it tires.', secs: 110 }, enc: [{ at: 'far', aggro: 9, awake: true, goal: true, units: [['stag', 1, { boss: 'The great stag' }]] }] }),
  ] });

  /* ---------- day 16: the prince's first ride (a lighter hand) ---------- */
  Adventure.dungeon('princes-first-ride', { stretches: [
    S('The orchard road', 'At Merrylegs\' pace. Pigs in the road.', { zone: 'orchard', enc: [{ at: W(-8, 57.6), aggro: 4.4, goal: true, units: [['hog', 2]] }],
      sights: [see([-11.5, 58], 'a lead tag', [['tam', 'Father. It is a number on a cord. No name. Why would a child have a number?'], ['king', 'So that somebody need not learn the name.']], true, { prop: 'none', r: 1.9, hint: 'Something in the road' })],
      way: 'trees', wayWord: 'Appleby', open: 'On to Appleby', door: false }),
    S('Appleby: apples, and pigs again', 'The windfalls have brought them back.', { enc: [{ at: 'trees', aggro: 5, goal: true, units: [['hog', 3]] }, { at: 'rows', aggro: 4.6, goal: true, units: [['hog', 2]] }], way: 'yard', wayWord: 'The yard', open: 'Somebody is in the yard', door: false }),
    S('Three hungry men in grey', 'Stragglers from the engines, stealing apples. The prince must not fall.', { enc: [{ at: 'yard', aggro: 5.4, goal: true, units: [['bandit', 3, { hpx: 0.75, drossen: true }]], bark: 'Apples! Only apples! ...is that a pony?' }],
      sights: [see('pens', 'their packs', [['tam', 'They have nothing in them. Is it allowed to feel sorry for them?'], ['king', 'It is required. Afterwards.']], false, { prop: 'none' })] }),
  ] });

  /* ---------- day 17: the fen road ---------- */
  Adventure.dungeon('fen-column', { stretches: [
    S('The causeway in mist', 'A patrol on the causeway, and its dogs.', { more: [{ from: 'isle',  units: [['bandit', 2], ['xbow', 1]], bark: 'From the island! Close up!' }, { from: 'isle', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Bring up the big one!' }], zone: 'fen', enc: [{ at: 'mid1', aggro: 4.6, goal: true, units: [['bandit', 3], ['xbow', 1], ['dog', 2]], bark: 'Turn them about. They are counted.' }],
      way: [-4, 56.6], wayWord: 'The column', open: 'The causeway is clear', door: 'stakes', enter: [['party', 'Keep to the stones, sire. The fen takes a horse to the girth.']] }),
    S('The column, stopped', 'Fifty people standing on an island, and nobody is holding them.', { more: [{ from: 'mid2',  units: [['shield', 2], ['bandit', 2]], bark: 'Off the dyke! Support them!' }, { from: 'mid2', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Again! In order!' }], enc: [{ at: 'isle', aggro: 5, goal: true, units: [['shield', 2], ['xbow', 2], ['sapper', 1]], bark: 'In the League\'s name, halt!' }],
      sights: [see('north', 'the families', [['party', 'Nobody has struck them, sire. He reads names. Children in the Tally House. A family hears its own, and stops.'], ['king', 'He is holding fifty people with a piece of paper.']], true, { prop: 'none', hint: 'Speak to the families', r: 2.2 })],
      way: 'mid2', wayWord: 'The dyke', open: 'He is on the dyke', door: false }),
    S('The dyke: the patrol and its list', 'The officer sets his feet before he comes on. Step off his line.', { objective: leader('Bring down the Officer of the Patrol and take his list.'),
      enc: [{ at: 'mid2', aggro: 5.6, goal: true, units: [cap('Officer of the Patrol', 'charge', { calls: [['shield', 2], ['xbow', 1]], from: 'east', cry: 'Rear file! Close the dyke!' }), ['pike', 2], ['shield', 2]], bark: 'I have a further forty names. Shall I go on?' }],
      sights: [see('mid2', 'the list', [['king', 'Give it here. They will hear these names again from their own mouths.'], ['party', 'An old woman showed me her hand, sire. Three strokes and a bar. She was walking anyway.']], true, { prop: 'paper' })] }),
    S('The walk out, the slowest first', 'Bring the families along the causeway. They stop when they are afraid.', { zone: 'fen', objective: { type: 'escort', text: 'Bring the families along the causeway to the far end. They stop when they are afraid.', to: 'east', who: 'folk', name: 'The families' },
      enc: [{ at: 'isle', aggro: 4.6, units: [['bandit', 2], ['xbow', 1]], bark: 'They are counted! Turn them!' }], ambushAt: [{ wp: 4, at: 'north', units: [['shield', 2], ['bandit', 2]], bark: 'In the League\'s name, halt!' }, { wp: 5, at: 'east', units: [['bandit', 2], ['xbow', 2], ['dog', 2]] }],
      enter: [['party', 'At the pace of the oldest, sire. I shall walk at the back and be patient out loud.']] }),
  ] });

  /* ---------- day 18: the cold beacon ---------- */
  Adventure.dungeon('cold-beacon', { stretches: [
    S('The goat path', 'Drossen scouts below the pass.', { more: [{ from: 'ledge',  units: [['bandit', 2, D], ['archer', 1, D]], bark: 'Down from the ledge!' }, { from: 'ledge', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'He is one man! Form!' }], zone: 'pass', enc: [{ at: 'fold', aggro: 5, goal: true, units: [['bandit', 2, D], ['archer', 1, D], ['dog', 2]], bark: 'Harrowmark men on the path!' }],
      way: 'ledge', wayWord: 'The ledge', open: 'The fold is clear', door: 'stakes' }),
    S('The rope bridge: scouts', 'Crossbows on the ledge, covering the bridge.', { more: [{ from: 'plateau',  units: [['bandit', 3, D]], bark: 'Cut the bridge! No: hold it!' }, { from: 'plateau', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Everyone! Everyone to me!' }], enc: [{ at: 'ledge', aggro: 5.2, goal: true, units: [['shield', 2, D], ['xbow', 2, D]], bark: 'Nobody over the bridge!' }],
      way: 'plateau', wayWord: 'The beacon', open: 'Over the bridge', door: false, enter: [['party', 'One at a time on the bridge, sire. It was old when my father disapproved of it.']] }),
    S('The beacon top', 'Their officer draws back before he swings. He has something in his coat.', { objective: leader('Bring down the Officer of Scouts.'),
      enc: [{ at: 'plateau', aggro: 5.8, goal: true, units: [cap('Officer of Scouts', 'sweep', { calls: [['bandit', 2, D], ['archer', 1, D]], from: 'far', cry: 'Scouts in! On me!', look: null }), ['bandit', 3, D], ['archer', 1, D]], bark: 'Keep them off the tower!' }],
      sights: [see('plateau', 'a survey of Underwall', [['party', 'Every house numbered, sire. Beside each number, the count of children under twelve.'], ['king', 'Tanners\' Row, eleven. Wall Lane, nine. The keep, three.'], ['party', 'The town is already entered, sire. For afterwards.']], true, { prop: 'paper' })],
      open: 'Now the beacon', pause: 1.4 }),
    S('Light it, and hold', 'Light the old beacon and stay alive beside it until Hollin answers.', { objective: { type: 'hold', text: 'Light the old beacon and hold the plateau until the garrison answers.', at: 'beacon', secs: 70, from: ['bridge', 'far'], lit: 'beaconTop' },
      waves: [[['bandit', 3, D]], [['bandit', 3, D], ['archer', 1, D]], [['shield', 2, D], ['xbow', 2, D]], [['bandit', 3, D], ['archer', 1, D], ['brute', 1, D]], [['bandit', 3, D], ['sapper', 1], ['brute', 1, D]]] }),
  ] });

  /* ---------- day 19: the granary at Appleby ---------- */
  Adventure.dungeon('granary', { startAt: null, stretches: [
    S('The orchard by lantern', 'Grey men among the trees, and dogs.', { more: [{ from: 'rows',  units: [['bandit', 2], ['shield', 2]], bark: 'Between the rows! Douse that lantern!' }, { from: 'rows', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Bring up the big one!' }], zone: 'orchard', sky: 'night', enc: [{ at: 'trees', aggro: 5, goal: true, units: [['bandit', 3], ['xbow', 1], ['dog', 2]], bark: 'Lanterns! Somebody is in the rows!' }],
      way: 'yard', wayWord: 'The barn', open: 'To the barn', door: false, enter: [['party', 'They came with rods yesterday, sire, to measure it. Annet would not open.']] }),
    S('The barn door: the notice', 'Keep the torches from the barn and the farmhouse. Stand by a fire to beat it out.', { objective: { type: 'defend', text: 'Keep the torches from the barn and the farmhouse. Stand by a fire to beat it out. Lose either and the harvest is gone.', houses: ['h1', 'h2'], lose: 1, from: ['west', 'rows', 'south'], place: 'Appleby', burn: 22 },
      waves: [{ units: [['bandit', 2, { torch: true }], ['bandit', 2]], bark: 'Uncounted grain. Burn it.' }, { units: [['bandit', 3, { torch: true }], ['xbow', 1]] }, { units: [['bandit', 2, { torch: true }], ['shield', 2], ['xbow', 1]], bark: 'All of you! The barn!' }],
      sights: [see('h1', 'the notice', [['king', 'Printed. With a gap, and Appleby written in the gap.'], ['party', 'Unlisted grain, to prevent hoarding. It is the bread for the march, sire. And the vale\'s winter.']], false, { prop: 'paper' })],
      open: 'One more, from the east end', pause: 2 }),
    S('The east end', 'Their serjeant sets his feet, and comes straight. Let him pass.', { objective: leader('Bring down the Serjeant of Torches.'),
      enc: [{ at: 'south', awake: true, aggro: 9, goal: true, units: [cap('Serjeant of Torches', 'charge', { calls: [['bandit', 2, { torch: true }], ['shield', 1]], from: 'west', cry: 'Every granary in the vale! Start with this one!' }), ['shield', 2], ['xbow', 1]], bark: 'I have the notice. It is in order.' }],
      sights: [see('pens', 'his satchel', [['party', 'Thirty more notices, sire. Blank. A gap in each.'], ['king', 'Every granary in the vale. They need only write the name in.']], true, { prop: 'paper' })] }),
  ] });

  /* ---------- day 20: back to back ---------- */
  Adventure.dungeon('back-to-back', { startAt: null, with: null, stretches: [
    S('The road to the Hollow', 'A grey picket across the road, facing the wrong way: they are watching the fire.', { more: [{ from: 'north',  units: [['bandit', 3], ['xbow', 1]], bark: 'Round! Come round on them!' }, { from: 'north', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Again! In order!' }], zone: Z('palisade', 'hollow'), sky: 'dusk', enc: [{ at: 'picket', aggro: 5, goal: true, units: [['shield', 2], ['xbow', 2]], bark: 'Behind! Behind us!' }, { at: 'gate', aggro: 4.4, goal: true, units: [['pike', 2], ['dog', 2]] }],
      way: 'gate', wayWord: 'The Hollow', open: 'The road is open', door: 'stakes', enter: [['party', 'She asked for the van, sire, and then took it without waiting to be given it.']] }),
    S('The Hollow at dusk', 'There is her fire. So can everybody else see it.', { more: [{ from: 'north',  units: [['shield', 2], ['bandit', 2]], bark: 'He has friends! Form!' }, { from: 'north', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'He is one man! Form!' }], zone: 'hollow', sky: 'night', enc: [{ at: W(-8, 57), aggro: 5, goal: true, units: [['bandit', 3], ['xbow', 1], ['sapper', 1]], bark: 'Leave the woman! Here is a better one!' }],
      way: 'fire', wayWord: 'The fire', open: 'To the fire', door: false }),
    S('The fire: Ser Isolde, cornered', 'Stand with Ser Isolde by the fire until the garrison finds you.', { joins: 'isolde', joinAt: 'glade', objective: { type: 'hold', text: 'Stand with Ser Isolde by the fire until the garrison finds you.', at: 'glade', secs: 80, lit: 'fire', from: ['west', 'east', 'north', 'south', 'ne'], msg: ['They have seen the fire', 'Hold until the garrison comes'], hud: 'Hold the Hollow' },
      waves: [[['bandit', 3], ['xbow', 1]], [['shield', 2], ['bandit', 2]], [['bandit', 3], ['xbow', 2]], [['shield', 3], ['xbow', 1], ['brute', 1]], [['bandit', 3], ['shield', 2], ['sapper', 1]]],
      sights: [see('glade', 'the satchel', [['isolde', 'Orders for the warden at Fenwick, sire. If Harrowmark approaches, the wards go east in lots of twenty.'], ['king', 'Youngest first.'], ['isolde', 'As being the most portable. I read it twice. I wanted to be sure I hated it correctly.']], true, { prop: 'none', hint: 'Ser Isolde has something' })],
      open: 'One more: their captain', pause: 2, enter: [['isolde', 'Sire. I was seen. I have decided it was on purpose.']] }),
    S('The captain of the patrol', 'He wants his satchel back. He sets his feet, and comes straight.', { objective: leader('Bring down the Captain of the Patrol.'),
      enc: [{ at: 'far', awake: true, aggro: 9, goal: true, units: [cap('Captain of the Patrol', 'charge', { calls: [['shield', 2], ['xbow', 1]], from: 'west', cry: 'The satchel! Never mind the king!' }), ['shield', 2], ['xbow', 2]], bark: 'That satchel is the property of the League.' }] }),
  ] });

  /* ---------- day 22: snow on Greywall ---------- */
  Adventure.dungeon('snow-on-greywall', { stretches: [
    S('The drovers\' road in first snow', 'A survey party holds the fold.', { more: [{ from: 'ledge',  units: [['shield', 2], ['xbow', 1]], bark: 'Survey guard! Stand to!' }, { from: 'ledge', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Everyone! Everyone to me!' }], zone: 'pass', sky: 'snow', enc: [{ at: 'fold', aggro: 5, goal: true, units: [['bandit', 2], ['xbow', 2], ['dog', 1]], bark: 'This pass is under survey!' }],
      way: 'ledge', wayWord: 'The stakes', open: 'The fold is clear', door: 'stakes', enter: [['party', 'The boys are riding double, sire, and the small one is asleep. I shall fight quietly.']] }),
    S('The stakes with grey flags', 'They are marking a road. Pull the stakes.', { objective: { type: 'steps', text: 'Pull up the League\'s survey stakes along the ledge.', steps: [reach('ledge', 'Pull the first stake', { hold: 1.6, r: 1.5 }), reach('bridge', 'Pull the stake at the bridge', { hold: 1.6, r: 1.6, kill: true, spawn: { at: 'plateau', units: [['shield', 2], ['xbow', 1], ['sapper', 1]], bark: 'He is pulling the line! Stop him!' } })] },
      way: 'plateau', wayWord: 'The survey camp', open: 'The line is up', door: false }),
    S('The survey camp', 'The Captain of the Survey draws back before he swings. The surveyor hides behind him.', { objective: leader('Stop the League\'s surveyor and bring down his captain.'),
      enc: [{ at: 'plateau', aggro: 6, goal: true, units: [cap('Captain of the Survey', 'sweep', { calls: [['shield', 2], ['xbow', 1]], from: 'far', cry: 'Protect the instruments!' }), ['shield', 2], ['xbow', 2], ['clerk', 1]], bark: 'This is a road. It has been approved.' }],
      sights: [see('plateau', 'the surveyor\'s map', [['king', 'Harrowmark, drawn into Drossen already. No village has a name.'], ['party', 'Thornby is fourteen, sire. Appleby fifteen. Underwall is one.'], ['king', 'Burn it. No. Keep it. I want it read out.']], true, { prop: 'paper' })],
      way: 'far', wayWord: 'The thane\'s gate', open: 'Up to the thane', door: false }),
    S('The thane\'s gate', 'Bring the boys to their father.', { zone: 'moor', sky: 'snow', objective: { type: 'steps', gate: true, text: 'Ride up to the thane\'s fire with his sons.', npc: { thane: { at: 'tower', name: 'Thane Brannoc', look: { top: 0xc8bfa8, bot: 0x7a6a54, hair: 0xa8502a, hat: 0 } } },
      steps: [reach('camp', 'Ride up to the thane\'s fire', { r: 2, fire: true }), reach('thane', 'Stand with the thane', { hold: 3.2, r: 2.2, say: [['thane', 'Ruari. Con. Come here. Let me see your hands.', 0.2], ['king', 'He was asked his name on the road. He gave his number first.', 3.4], ['thane', 'He will give his name first by spring. The passes are yours, Edric.', 7]] })] } }),
  ] });

  /* ---------- day 23: the prince and the boar (a lighter hand) ---------- */
  Adventure.dungeon('the-prince-and-the-boar', { stretches: [
    S('The Hollow road', 'Pigs in the road, where the carts from Fenwick come home.', { zone: 'hollow', enc: [{ at: W(-8, 57), aggro: 4.6, goal: true, units: [['hog', 2]] }], way: 'glade', wayWord: 'The wallow', open: 'On to the wallow', door: false,
      enter: [['tam', 'Ser Wat says I am to keep my point up and my mouth shut. I can do one of those.']] }),
    S('The wallow: young pigs', 'A sounder in the glade. Keep the prince behind you.', { enc: [{ at: 'glade', aggro: 4.8, goal: true, units: [['hog', 3]] }, { at: 'north', aggro: 4.4, goal: true, units: [['hog', 2]] }], way: 'far', wayWord: 'The boar', open: 'Tracks: a big one', door: false }),
    S('The boar of the Hollow', 'Wear it down, then stand back and let him finish it.', { objective: leader('Hunt the boar of the Hollow with the prince. Wear it down, then stand back and let him finish it. He must not fall.'), enc: [{ at: 'far', aggro: 5.6, goal: true, units: [['boar', 1, { boss: 'The boar of the Hollow' }], ['hog', 1]] }] }),
  ] });

  /* ---------- day 24: the ledger ---------- */
  Adventure.dungeon('tally-ledger', { stretches: [
    S('The cart ramp, held', 'Shields across the ramp, in the light of their own lanterns.', { more: [{ from: 'floor',  units: [['bandit', 3], ['xbow', 1]], bark: 'The ramp! Lanterns to the ramp!' }, { from: 'floor', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Bring up the big one!' }], zone: 'quarry', sky: 'night', enc: [{ at: 'gate', aggro: 5, goal: true, units: [['shield', 2], ['xbow', 1], ['dog', 2]], bark: 'Who goes? Stand in the light!' }],
      way: 'floor', wayWord: 'The quarry floor', open: 'The ramp is clear', door: 'stakes', enter: [['party', 'Four hundred and eleven came out of the house, sire. The roll on the wall ran to six hundred and seventeen.']] }),
    S('The lip: crossbows', 'Crossbows on the north lip, and a pot-thrower. Shields on the floor.', { more: [{ from: 'south',  units: [['shield', 2], ['bandit', 2], ['dog', 2]], bark: 'Loose the dogs on the floor!' }, { from: 'south', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Again! In order!' }], enc: [{ at: 'north', aggro: 5.6, goal: true, units: [['xbow', 3], ['sapper', 1]], bark: 'On the count!' }, { at: 'brand', aggro: 5.4, goal: true, units: [['shield', 2], ['pike', 2], ['bandit', 2]], bark: 'The tent! Guard the tent!' }],
      way: 'pen', wayWord: 'The clerks\' tent', open: 'There is a lamp in the tent', door: false }),
    S('The clerks\' tent, still writing', 'The house is open, the war is turning, and they are still entering things.', { more: [{ from: 'door',  units: [['shield', 2], ['xbow', 1]], bark: 'Guard to the tent!' }, { from: 'door', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'He is one man! Form!' }], zone: Z('tentroom', 'quarry'), enc: [{ at: 'table', aggro: 5.4, goal: true, units: [['clerk', 2], ['pike', 2], ['shield', 2]], bark: 'One moment. I am in the middle of a line.' }],
      sights: [see('table', 'the day book', [['party', 'Two hundred and six names, sire. Each with a place beside it. They were moved east before the Host came.'], ['king', 'Then the ledger says where. Where is the ledger?'], ['party', 'With the Senior Clerk, sire. In the strongroom. He sleeps beside it.']], true, { prop: 'none', hint: 'Read what they are writing' })],
      way: 'back', wayWord: 'The strongroom', open: 'Through the back', door: false }),
    S('The strongbox: the Senior Clerk', 'His warder stands in front of him and draws back before he swings.', { zone: Z('tallyhall', 'quarry'), objective: leader('Bring down the Warder of the Ledger.'),
      enc: [{ at: 'dais', aggro: 6.2, goal: true, units: [cap('Warder of the Ledger', 'sweep', { calls: [['shield', 2], ['xbow', 1]], from: 'door', cry: 'Guard! Guard to the strongroom!' }), ['clerk', 1, { boss: 'Senior Clerk of the Tally' }], ['shield', 2], ['xbow', 2]], bark: 'The strongbox! Guard the strongbox!' }],
      open: 'The chest', pause: 1.2 }),
    S('The book', 'Take the ledger from the chest.', { objective: { type: 'fetch', keep: true, text: 'Take the Tally\'s ledger from the clerk\'s chest.', at: 'desk', what: 'the ledger', short: 'ledger', where: 'the clerk\'s chest' },
      sights: [see('desk', 'the last column', [['king', 'Eleven lines. In the last column they say only: written off.'], ['party', 'No cause given, sire.'], ['king', 'No. They would have had to write one.']], true, { prop: 'none', hint: 'Open it' })],
      way: 'door', wayWord: 'Out', open: 'Out, with the book', door: false }),
    S('Out, with the book', 'The whole quarry is awake. Carry it out of the gate.', { zone: 'quarry', sky: 'night', startAt: 'brand', objective: { type: 'steps', text: 'Carry the ledger out of the quarry gate.', endMsg: 'They have lost you in the dark', steps: [reach('floor', 'Across the quarry floor', { r: 2.2 }), reach('gate', 'The gate', { r: 1.8 })] },
      enc: [{ at: 'floor', awake: true, aggro: 30, units: [['bandit', 3], ['xbow', 1]], bark: 'He has the ledger!' }, { at: 'gate', aggro: 5, units: [['shield', 2], ['brute', 1]], bark: 'Close the ramp!' }] }),
  ] });

  /* ---------- day 25: the wards' road ---------- */
  Adventure.dungeon('wards-road', { stretches: [
    S('The rear guard', 'Shields across the causeway, and dogs, in the first light.', { more: [{ from: 'isle',  units: [['bandit', 2], ['xbow', 1]], bark: 'Back from the column! Hold him!' }, { from: 'isle', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Everyone! Everyone to me!' }], zone: 'fen', sky: 'dawn', enc: [{ at: 'mid1', aggro: 4.6, goal: true, units: [['shield', 2], ['xbow', 1], ['dog', 2]], bark: 'The causeway is closed.' }],
      way: [-4, 56.6], wayWord: 'The sluice', open: 'On, quickly', door: 'stakes', enter: [['party', 'Four of them, sire, on a rope. The ledger says so. It says for their safety.']] }),
    S('The old sluice: single file', 'Pikes in the narrow place, and a pot-thrower behind them.', { more: [{ from: 'isle',  units: [['shield', 2], ['bandit', 2]], bark: 'Second rank! Into the gap!' }, { from: 'isle', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Bring up the big one!' }], enc: [{ at: W(-3.4, 56.6), aggro: 4.8, goal: true, units: [['pike', 2], ['shield', 2], ['sapper', 1]], bark: 'Single file! Hold the sluice!' }],
      way: 'isle', wayWord: 'The island', open: 'The sluice is clear', door: false }),
    S('The Warder of the Column', 'He draws back before he swings. He has a card with a drawing of a knot on it.', { objective: leader('Bring down the Warder of the Column.'),
      enc: [{ at: 'isle', aggro: 5.4, goal: true, units: [cap('Warder of the Column', 'sweep', { calls: [['bandit', 2], ['xbow', 1]], from: 'mid2', cry: 'Keep the wards moving!' }), ['shield', 2], ['xbow', 2]], bark: 'Stand clear of the rope. It is tied correctly.' }],
      sights: [see('north', 'the card', [['party', 'A drawing of the knot, sire. So that it is tied the same way every time.'], ['king', 'The smallest is about five. She is carrying the slack so the others will not trip.']], true, { prop: 'paper' })],
      open: 'Cut the rope', pause: 1.2 }),
    S('The walk home, at a child\'s pace', 'Cut them loose and bring them back west.', { objective: { type: 'rescue', text: 'Cut the children loose and bring them back west.', at: 'isle', n: 4, child: true, who: 'A ward of the League', short: 'the children', where: 'on the island', home: 'the western end' },
      ambush: [{ at: 'mid2', units: [['bandit', 3], ['xbow', 2]], bark: 'After them! They are counted!' }, { at: 'mid1', units: [['shield', 2], ['dog', 2]], bark: 'Close the causeway!' }] }),
  ] });

  /* ---------- day 26: Thornby stands ---------- */
  Adventure.dungeon('thornby-stands', { startAt: null, stretches: [
    S('The lane in rain', 'The League\'s van is already in the lane.', { more: [{ from: 'green',  units: [['bandit', 3], ['xbow', 1]], bark: 'Van! Rally on the lane!' }, { from: 'green', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Again! In order!' }], zone: 'hamlet', sky: 'rain', enc: [{ at: W(-8, 57), aggro: 5, goal: true, units: [['shield', 2], ['xbow', 2], ['dog', 2]], bark: 'By order of the League: stand aside.' }],
      way: 'green', wayWord: 'The green', open: 'Into Thornby', door: false, enter: [['party', 'A third time, sire. In strength. While their king eats your bread under a flag of truce.']] }),
    S('The green: Thornby\'s own line', 'Hayforks and a skillet. Stop the torches; beat out the fires. Lose two houses and the village is gone.', { objective: { type: 'defend', text: 'Hold Thornby. Stop the torches, beat out the fires. Lose two houses and the village is gone.', houses: ['h1', 'h2', 'h3', 'h4'], lose: 2, from: ['east', 'south'], place: 'Thornby', burn: 22 },
      waves: [{ units: [['bandit', 3, { torch: true }], ['shield', 2]], bark: 'By order of the League: every roof.' }, { units: [['bandit', 3, { torch: true }], ['xbow', 2]] }, { units: [['bandit', 3, { torch: true }], ['shield', 2], ['xbow', 1]] }, { units: [['bandit', 3, { torch: true }], ['shield', 2], ['sapper', 1]], bark: 'Make the example!' }],
      open: 'They fall back to the east end', way: 'h4', wayWord: 'The east end', door: false, enter: [['party', 'They have sharpened the hayforks, sire. One of them has a skillet. I would not cross her.']] }),
    S('The east end: the reserve', 'Pikes and shields, formed up by the last house.', { more: [{ from: 'south',  units: [['shield', 2], ['bandit', 3]], bark: 'Second company! Up!' }, { from: 'south', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'He is one man! Form!' }], enc: [{ at: 'east', aggro: 5.6, goal: true, units: [['pike', 2], ['shield', 2], ['xbow', 2], ['sapper', 1]], bark: 'Reserve! Stand to!' }], open: 'Their captain comes', pause: 2 }),
    S('The captain and his banner', 'He sets his feet, and comes straight. He would like you to read his order first.', { objective: leader('Bring down the Captain of the Example.'),
      enc: [{ at: 'east', awake: true, aggro: 9, goal: true, units: [cap('Captain of the Example', 'charge', { calls: [['bandit', 2, { torch: true }], ['shield', 2]], from: 'south', cry: 'The order stands! Every roof!' }), ['shield', 2], ['xbow', 2]], bark: 'I regret this sincerely. I have no instrument to cancel it.' }],
      sights: [see('east', 'his order', [['king', 'Dated a month back. Before the envoy. Before the truce.'], ['party', 'He said he had no instrument to cancel it, sire. Not he, not the Marshal, not his king.'], ['king', 'Then Osric shall read it at my table. Aloud.']], true, { prop: 'paper' })],
      way: 'well', wayWord: 'The well', open: 'Thornby stands', door: false }),
    S('The well', 'One roof is still alight.', { objective: { type: 'steps', text: 'Draw water at the well and put out the last roof.', steps: [reach('well', 'Draw water at the well', { hold: 2.2, r: 1.5 }), reach('h2', 'Put out the last roof', { hold: 2.6, r: 1.9, say: [['party', 'They are not leaving, sire. I asked. I was told so by a skillet.', 0.2]] })] } }),
  ] });

  /* ---------- day 27: the line at the ford ---------- */
  Adventure.dungeon('holt-at-the-ford', { stretches: [
    S('The mill lane: the miller\'s lamp', 'A grey picket holds the lane.', { more: [{ from: 'north',  units: [['shield', 2], ['bandit', 2], ['xbow', 1]], bark: 'Picket relief! At the double!' }, { from: 'north', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Everyone! Everyone to me!' }], zone: Z('palisade', 'ford'), sky: 'dusk', enc: [{ at: 'picket', aggro: 5, goal: true, units: [['shield', 2], ['xbow', 2]], bark: 'Line! Hold the line!' }, { at: 'gate', aggro: 4.4, goal: true, units: [['pike', 2], ['dog', 2]] }],
      way: 'gate', wayWord: 'The ford', open: 'The lane is open', door: 'stakes', enter: [['party', 'The Host crosses here at first light, sire, or it does not cross.']] }),
    S('The near bank: crossbows', 'Crossbows behind shields, and a pot-thrower.', { more: [{ from: 'ford',  units: [['shield', 2], ['bandit', 2]], bark: 'Out of the water! Support the bank!' }, { from: 'ford', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Bring up the big one!' }], zone: 'ford', sky: 'dusk', enc: [{ at: 'bank', aggro: 5.5, goal: true, units: [['xbow', 3], ['shield', 2], ['sapper', 1]], bark: 'Mark the tall one!' }],
      way: 'ford', wayWord: 'The ford', open: 'The bank is ours', door: false }),
    S('The ford: the shield line in the water', 'Break the line. Heavy blows break shields; a hook pulls one out.', { more: [{ from: 'east',  units: [['shield', 2], ['xbow', 2]], bark: 'Second line! Lock!' }, { from: 'east', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'Again! In order!' }], enc: [{ at: 'ford', aggro: 5, goal: true, units: [['shield', 4], ['pike', 2]], bark: 'Lock! Lock shields!' }, { at: W(4.5, 56.5), aggro: 5.5, goal: true, units: [['xbow', 2], ['bandit', 2]] }],
      way: 'east', wayWord: 'The far bank', open: 'The line is broken', door: false, enter: [['party', 'In the water to the knee, sire, and not one of them looks down.']] }),
    S('The far bank: Commander Grieve', 'He sets his feet, and comes straight; and he calls his guard when he is hurt.', { objective: leader('Bring down Commander Ansel Grieve.'),
      enc: [{ at: 'east', aggro: 6.5, goal: true, units: [cap('Commander Ansel Grieve', 'charge', { hpx: 1.15, calls: [['shield', 2], ['xbow', 2]], from: 'far', cry: 'Guard! Form on me!' }), ['shield', 2], ['xbow', 2], ['bandit', 2]], bark: 'So this is the Soldier King. Note his height.' }],
      way: 'mill', wayWord: 'His tent', open: 'He was writing', door: false }),
    S('His saddlebag', 'The clerks of his staff are still in the tent.', { more: [{ from: 'door',  units: [['shield', 2], ['pike', 2]], bark: 'The commander is down! The tent!' }, { from: 'door', units: [['shield', 2], ['xbow', 1], ['brute', 1]], bark: 'He is one man! Form!' }], zone: Z('tentroom', 'ford'), enc: [{ at: 'table', aggro: 5.4, goal: true, units: [['clerk', 2], ['shield', 2], ['xbow', 1]], bark: 'The orders! Burn the orders!' }],
      sights: [see('chest', 'tomorrow\'s orders', [['king', 'For Underwall. Already signed. Already countersigned.'], ['party', 'Second day, households to be counted. Third day, wards selected.'], ['king', 'Tanners\' Row was down for a Wednesday.']], true, { prop: 'none', hint: 'Open his saddlebag' })] }),
  ] });

  /* ---------- day 30: as far as the stones (new; nothing to fight) ---------- */
  { const maren = { at: [-12, 57.4], name: 'Maren Dowe', follow: true, look: { fem: true, top: 0x6a5a7a, bot: 0x4a4050, hair: 0x6a4a30, hat: 0 } }, mab = { at: [-3.2, 55.6], name: 'Mab', look: { fem: true, child: true, top: 0x8a6a3a, bot: 0x5a4a34, hair: 0xc9a04a, hat: 0 } };
    Adventure.dungeon('wards-home', { text: 'Ride beside Maren Dowe\'s cart as far as the border stones. There is nothing to fight.', stretches: [
      S('The east road', 'The fen in sunlight. Keep beside the cart.', { zone: 'fen', sky: 'clear', objective: { type: 'steps', gate: true, text: 'Ride beside the cart along the causeway.', npc: { maren, mab },
        steps: [reach('mid1', 'Ride beside the cart', { r: 1.8, say: [['maren', 'The weavers gave me a loom, sire. It is roped on behind. Tib has checked the knots. He does that now.', 0.4], ['party', 'Annot wants to know whether my horse has a name, sire. I have said it has a number. That was the wrong thing to say.', 5.4]] }),
          reach('mab', 'The old sluice: Mab is waiting', { r: 1.9, hold: 2.4, say: [['mab', 'I kept the rope. I did not know what you do with a rope like that. So I have hung it here.', 0.2], ['king', 'Leave it on the post. Let it rot where people can watch it do so.', 4.4]] })] },
        way: 'isle', wayWord: 'On', open: 'The rope stays on the post', door: false }),
      S('The Vale levies', 'They are carrying their own dead home. Draw aside and stand still.', { objective: { type: 'steps', gate: true, text: 'Draw the cart aside on the island and stand still while they pass.', steps: [reach('south', 'Draw aside, and stand still', { r: 1.7, hold: 6, still: true, pass: { from: 'east', to: 'west', n: 8, gap: 1.2, hurdle: true, top: 0x7a8a5a } }), reach('isle', 'Back to the road', { r: 2 })] },
        way: 'mid2', wayWord: 'The stones', open: 'One of them nodded', door: false }),
      S('The border stones', 'One clerk of the Tally, at a folding desk. Nobody told him it was over.', { zone: Z('stones', 'fen'), sky: 'clear', objective: { type: 'steps', gate: true, text: 'Stand at the stone.', npc: { clerk: { at: 'desk', name: 'The last clerk', look: { top: 0x2e2e36, bot: 0x2e2e36, hair: 0x8a8a90, hat: 0 } }, maren: Object.assign({}, maren, { at: [-13, 57.6] }) },
        steps: [reach('road', 'Ride on to the stones', { r: 1.8 }), reach('stone', 'Stand at the stone', { r: 1.9, hold: 3, still: true, say: [['king', 'By the Treaty of the Reeds: no child of either bank shall be held for a debt, a count or a quarrel. It is in force.', 0.2], ['clerk', 'Then I am to enter them by name. Tib Dowe. Annot Dowe. I had forgotten there was a column for it.', 5.6], ['king', 'Close the book. You may go home.', 10.4], ['maren', 'Home.', 13.4]] })] } }),
    ] }); }
})();
