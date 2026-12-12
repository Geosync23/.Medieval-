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
      ambush: [{ at: 'passage', units: [['bandit', 2], ['dog', 1]], bark: 'He\'s got the box! Stop him!' }, { at: 'mouth', units: [['shield', 1], ['archer', 1]], bark: 'Not one penny up that adit!' }] }),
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

  /* =====================================================================================================================
   * Second pass: the rides brought up to length by content.  Ground and tasks are spliced in by the name of the stretch
   * they follow; every clear-them stretch gets three batches; the mid rows of Rides.onTheWay are keyed to stretches.
   *   after(id, 'name of the stretch before', stretch)      before(id, 'name of the stretch after', stretch)
   *   mids(id, { 'stretch name': n })     n of the ride's mid rows are spoken on entering that stretch (in written order)
   * ===================================================================================================================== */
  const ST = id => Adventure.missions.find(m => m.id === id).stretches, ix = (id, name) => { const i = ST(id).findIndex(q => q.name.indexOf(name) === 0); if (i < 0) console.warn('adv_rides: no stretch ' + name + ' in ' + id); return i; };
  const after = (id, name, st) => { const i = ix(id, name); if (i >= 0) ST(id).splice(i + 1, 0, st); }, before = (id, name, st) => { const i = ix(id, name); if (i >= 0) ST(id).splice(i, 0, st); };
  const mids = (id, map) => { for (const q of ST(id)) q.mid = 0; for (const k in map) { const i = ix(id, k); if (i >= 0) ST(id)[i].mid = map[k]; } };
  const hold = (name, text, at, secs, waves, from, o) => S(name, text, Object.assign({ objective: { type: 'hold', text, at, secs, from, msg: [name, 'Hold'], hud: 'Hold' }, waves }, o || {}));
  const burn = (name, text, at, need, word, waves, o) => S(name, text, Object.assign({ objective: { type: 'burn', text, at, need, secs: 2.6, fz: 0.5, fs: 1.9, word, litMsg: ['It is alight', 'Both alight'] }, waves }, o || {}));
  const free = (name, text, at, n, who, o, child) => S(name, text, Object.assign({ objective: { type: 'rescue', stay: true, text, at: at === 'cage' ? 'cageDoor' : at, cage: at, n, child: !!child, who, short: 'them', where: 'here', home: 'the way out' } }, o || {}));
  const wall = (n, x) => [['shield', n], ['pike', 2]].concat(x || []);      // a shield wall: the Greatsword glances off its front; go round, hook one out, or break it with something heavy

  // day 8: the guild's carters in the pen, and the gate held while the cart comes through
  before('wool-cart', 'The tall one', free('The pen: the guild\'s carters', 'Two carters taken with last week\'s wool. Drive the guards off and open the pen.', 'cage', 2, 'A carter of the guild', { zone: Z('campyard', 'hollow'),
    enc: [{ at: 'pen', aggro: 5, units: wall(2, [['archer', 2]]), bark: 'Form! Like the old days!' }, { at: 'wagons', aggro: 4.6, units: [['bandit', 2], ['dog', 2]] }], ambush: [{ at: 'east', units: [['bandit', 3], ['archer', 1]], bark: 'They are at the pen!' }],
    open: 'Now their serjeant', pause: 1.6, enter: [['party', 'A square camp, sire. Latrines downwind. They were taught properly and then not paid.']] }));
  ST('wool-cart')[ix('wool-cart', 'The tall one')].zone = undefined;
  after('wool-cart', 'The tall one', hold('The gate, while the cart comes through', 'The rest of the forty want their road back. Hold the gate until the cart is through.', 'gate', 40,
    [[['bandit', 3], ['archer', 1]], [['shield', 2], ['bandit', 2]], [['bandit', 3], ['dog', 2], ['archer', 1]]], ['east', 'north', 'south']));

  // day 9: hold the hall while the lock is broken
  after('tax-chest', 'The barrow hall', hold('The lock', 'Three locks, and one crowbar. Hold the hall while the serjeant works.', 'tomb', 55, [[['bandit', 2], ['dog', 1]], [['shield', 1], ['archer', 2]], [['bandit', 2], ['sapper', 1]]], ['bridge', 'passage'],
    { enter: [['party', 'Three locks, sire. I have one bar and no patience. Keep them off my back.']] }));
  ST('tax-chest')[ix('tax-chest', 'The barrow hall')].sights[0].must = false; { const h = ST('tax-chest'), a = ix('tax-chest', 'The barrow hall'), b = ix('tax-chest', 'The lock'); h[b].sights = h[a].sights; h[a].sights = undefined; h[b].sights[0].must = true; h[b].open = 'Take the box and go'; h[b].pause = 1.2; h[a].open = 'Now the box'; }

  // day 10: the company's camp, and the ford held for the miller's carts
  after('saltmere-ford', 'The mill lane', burn('The company\'s camp', 'Their bolts and their pay wagon. Burn both: stand by one with nobody on you.', ['wagons', 'stores'], 2, 'Burn it',
    [{ units: [['xbow', 2], ['shield', 1]], from: 'tents', bark: 'The bolts! Save the bolts!' }, { units: [['bandit', 3], ['sapper', 1]], from: 'east', bark: 'That is a month\'s pay!' }], { zone: Z('saltyard', 'ford'), sky: 'rain',
      enc: [{ at: 'fire', aggro: 4.6, units: wall(2, [['xbow', 2]]), bark: 'Wall! Wall and loose over it!' }], way: 'east', wayWord: 'To the ford', open: 'Nothing left to shoot', door: false,
      enter: [['party', 'A crossbow without bolts is a heavy stick, sire. Their bolts are in that wagon.']] }));
  after('saltmere-ford', 'The ford: Captain Merrow', hold('The ford, for the miller\'s carts', 'The carts are coming down to cross. Hold the ford until they are over.', 'ford', 40, [[['xbow', 2], ['bandit', 2]], [['shield', 2], ['xbow', 2]], [['bandit', 3], ['sapper', 1], ['brute', 1]]], ['far', 'east'],
    { way: 'far', wayWord: 'The ruts', open: 'The carts are over', door: false }));
  { const m = ST('saltmere-ford')[ix('saltmere-ford', 'The ford: Captain Merrow')]; m.way = undefined; m.open = 'Carts on the lane behind'; m.pause = 1.6; }

  // day 11: the pitch cart, and the children under the smithy
  after('thornby-burning', 'The road, smoke ahead', burn('The pitch cart', 'Their pitch and their torches are on a cart at the east end. Burn it before they are all lit.', [[12, 58.2], [9.4, 58.4]], 2, 'Burn it',
    [{ units: [['bandit', 2, { torch: true }], ['shield', 1]], from: 'east', bark: 'The pitch! He has fired the pitch!' }, { units: [['bandit', 3], ['xbow', 1]], from: 'south' }],
    { enc: [{ at: 'east', aggro: 5, units: wall(2, [['xbow', 1]]), bark: 'Guard the cart. It is on the inventory.' }], way: 'green', wayWord: 'The green', open: 'Half their torches are gone', door: false }));
  ST('thornby-burning')[ix('thornby-burning', 'The road, smoke ahead')].way = [9, 57.2];
  after('thornby-burning', 'The green: torchmen', free('Under the smithy', 'Thornby hid its children in the smith\'s cellar. Grey men have found the door.', 'cage', 3, 'A child of Thornby', { zone: Z('cellar', 'hamlet'),
    enc: [{ at: 'mid', aggro: 5, units: [['shield', 2], ['bandit', 2], ['dog', 1]], bark: 'Three. Unlisted. Enter them.' }, { at: 'casks', aggro: 4.4, units: [['clerk', 1], ['bandit', 1]] }], open: 'Up, and stay behind the smith', pause: 2.2,
    enter: [['party', 'Quietly, sire. They have been told that men in the dark are the ones to hide from.']] }, true));
  { const c = ST('thornby-burning')[ix('thornby-burning', 'The serjeant')]; c.zone = 'hamlet'; c.sky = 'dusk'; c.startAt = 'green'; }

  // day 12: the crews' yard, and a proper last stand at the ford stones
  after('burn-the-engines', 'The south road', S('The crews\' yard', 'Engineers and their guard, between you and the park. A wall of shields, and men who throw pots over it.', { zone: Z('saltyard', 'hollow'), sky: 'dusk',
    enc: [{ at: 'fire', aggro: 5, goal: true, units: wall(3, [['sapper', 1]]), bark: 'Shields! Pots over the top!' }, { at: 'wagons', aggro: 4.6, goal: true, units: [['xbow', 3], ['sapper', 1]], bark: 'Range! Give me a range!' }],
    more: [{ from: 'tents', units: [['bandit', 3], ['dog', 2]], bark: 'Out! Out of your blankets!' }, { from: 'east', units: wall(2, [['xbow', 2]]), bark: 'Second watch! Form on the fire!' }],
    way: 'east', wayWord: 'The wagon park', open: 'The park is beyond', door: 'stakes', enter: [['party', 'Do not stand still, sire. The ones at the back are counting your feet.']] }));
  { const h = ST('burn-the-engines'), i = ix('burn-the-engines', 'Out by the stream'); h[i].objective.steps = [reach('mid', 'Down the stream: keep moving', { r: 2 }), reach('c', 'On, to the ford stones', { r: 2 })]; h[i].objective.endMsg = 'The ford stones'; }
  after('burn-the-engines', 'Out by the stream', hold('The ford stones', 'The horses are across the water and the camp is on your heels. Hold the stones until Ser Corwin brings them over.', 'ford', 55,
    [[['xbow', 3], ['bandit', 2]], [['shield', 2], ['dog', 3]], [['bandit', 3], ['sapper', 1]], wall(2, [['xbow', 2]]), [['bandit', 3], ['brute', 1], ['sapper', 1]]], ['b', 'c', 'south'],
    { enter: [['party', 'Backs to the water, sire. I have always wanted to say that. I find I do not enjoy it.']] }));

  // day 13: the stores on the lip, and the night shift in the cellar
  after('quarry-brands', 'The cutting', burn('The League\'s stores', 'Rope, irons, ledgers and lamp oil, stacked under the crane. Burn the lot.', ['crane', 'north'], 2, 'Burn it',
    [{ units: [['bandit', 2], ['xbow', 2]], from: 'east', bark: 'The stores! Buckets!' }, { units: wall(2, [['sapper', 1]]), from: 'brand', bark: 'Leave the fire! Kill the man!' }], { way: 'south', wayWord: 'The cellar', open: 'There is a hatch', door: false }));
  after('quarry-brands', 'The League\'s stores', free('The powder cellar', 'The ones already marked are kept below, out of the way. Drive the warders off and open the cage.', 'cage', 3, 'A marked runaway', { zone: Z('cellar', 'quarry'),
    enc: [{ at: 'mid', aggro: 5, units: wall(2, [['dog', 2]]), bark: 'Nobody down here is on the list!' }, { at: 'east', aggro: 4.6, units: [['bandit', 2], ['xbow', 1]] }], open: 'Up the ladder, all of you', pause: 2,
    enter: [['party', 'They keep the finished ones in the dark, sire. So as not to upset the others.']] }));
  { const c = ST('quarry-brands')[ix('quarry-brands', 'The brazier')]; c.zone = 'quarry'; c.startAt = 'floor'; }

  // day 15: a real middle for the thane's hunt: the slot along the stream, and League foragers at their snares
  ST('thanes-hunt')[0].sights = undefined;
  after('thanes-hunt', 'First light', S('The stream: the slot', 'Follow the slot down the water. When the wind turns, stand still.', { zone: Z('stream', 'hollow'), sky: 'dawn', npc: 'brannoc', objective: { type: 'steps', text: 'Follow the stag\'s slot down the stream. Stand still where the thane does.',
    steps: [reach('a', 'The first slot: stand still, downwind', { hold: 4, still: true, r: 1.6 }), reach('mid', 'Wolves on the same trail', { r: 1.8, kill: true, spawn: { at: 'b', units: [['wolf', 4]] } }), reach('b', 'The second slot: stand still', { hold: 5, still: true, r: 1.6 }), reach('c', 'A snare, and it is not the thane\'s', { r: 1.8, hold: 1.5 })] } }));
  after('thanes-hunt', 'The stream: the slot', burn('The foragers\' snares', 'League foragers, off the engines, snaring the thane\'s deer. Burn their drying racks.', ['stores', 'tents'], 2, 'Burn it',
    [{ units: [['bandit', 3, D], ['dog', 2]], from: 'east', bark: 'That is the company\'s meat!' }, { units: [['shield', 2, D], ['xbow', 2, D]], from: 'north' }], { zone: Z('campyard', 'hollow'), sky: 'dawn', npc: 'brannoc',
      enc: [{ at: 'fire', aggro: 5, units: [['bandit', 3, D], ['xbow', 2, D], ['dog', 2]], bark: 'Foraging party! Stand to!' }], open: 'The deer are the thane\'s again', pause: 2 }));
  { const h = ST('thanes-hunt'), i = ix('thanes-hunt', 'The long stalk'); h[i].zone = 'hollow'; h[i].sky = 'dawn'; h[i].more = [{ from: 'far', units: [['wolf', 4]], say: 'Wolves, after the same deer' }]; }
  after('thanes-hunt', 'The long stalk', S('Downwind', 'The stag is in the far glade. Go quietly: stand still when it lifts its head.', { npc: 'brannoc', objective: { type: 'steps', text: 'Close on the stag. Stand still when it lifts its head.', steps: [reach('glade', 'Stand still: it is looking', { hold: 5, still: true, r: 1.8 }), reach([5, 56.8], 'Closer. Still.', { hold: 5, still: true, r: 1.6 })] } }));

  // day 16: the prince's ride: a cart in the ford, and the pens held against the sounder
  ST('princes-first-ride')[0].sights[0].say = [];
  after('princes-first-ride', 'The orchard road', S('The ford below the orchard', 'A cider cart is down in the stream, and something has smelled the mule.', { zone: Z('stream', 'orchard'), sky: 'clear', objective: { type: 'steps', text: 'Help the carter: put a shoulder to the cart, and keep the wolves off the mule.',
    steps: [reach('mid', 'The cart: put a shoulder to it', { hold: 3, r: 1.7 }), reach('b', 'Wolves, after the mule', { r: 2, kill: true, spawn: { at: 'c', units: [['wolf', 4]] } }), reach('mid', 'Again: heave', { hold: 3, r: 1.7, kill: true, spawn: { at: 'a', units: [['wolf', 3], ['hog', 1]] } })] },
    enter: [['tam', 'May I push? I am stronger than I look. Ser Wat says I look like a coat on a peg.']] }));
  { const h = ST('princes-first-ride'), i = ix('princes-first-ride', 'Appleby: apples'); h[i].zone = 'orchard'; h[i].more = [{ from: 'south', units: [['hog', 3]], say: 'More of them, out of the ditch' }, { from: 'rows', units: [['hog', 2], ['boar', 1, { hpx: 0.6 }]], say: 'And the old one' }]; }
  after('princes-first-ride', 'Appleby: apples', hold('The pens', 'The sounder wants Annet\'s sows. Stand at the pens with the prince until they give it up.', 'pens', 40, [[['hog', 3]], [['hog', 4]], [['hog', 3], ['boar', 1, { hpx: 0.5 }]]], ['south', 'rows', 'west'],
    { way: 'yard', wayWord: 'The yard', open: 'Somebody is in the yard', door: false }));
  { const g = ST('princes-first-ride')[ix('princes-first-ride', 'Three hungry')]; g.more = [{ from: 'east', units: [['bandit', 3, { hpx: 0.75, drossen: true }], ['dog', 1]], bark: 'There is a whole barn of it!' }]; }

  // day 17: the notice posts, and the dyke held for the slowest
  after('fen-column', 'The column, stopped', burn('The notice posts', 'The League has posted its lists where the families must read them. Burn the posts.', ['north', 'south'], 2, 'Burn it',
    [{ units: [['bandit', 3], ['xbow', 1]], from: 'mid2', bark: 'Those are official!' }, { units: wall(2, [['sapper', 1]]), from: 'mid2', bark: 'Defacing a notice! Enter it!' }], { way: 'mid2', wayWord: 'The dyke', open: 'He is on the dyke', door: false }));
  ST('fen-column')[ix('fen-column', 'The column, stopped')].way = undefined;
  after('fen-column', 'The dyke', hold('The dyke, for the slowest', 'They are walking again. Hold the dyke until the last of them is past you.', 'mid2', 40, [[['bandit', 3], ['xbow', 1]], [['shield', 2], ['dog', 3]], [['bandit', 3], ['sapper', 1], ['brute', 1]]], ['east'],
    { open: 'The last of them is by', pause: 1.6 }));

  // day 19: Annet's people in the root cellar
  after('granary', 'The orchard by lantern', free('The root cellar', 'Annet\'s hands were shut in the root cellar so that there would be no witnesses to the measuring.', 'cage', 3, 'A hand of Appleby', { zone: Z('cellar', 'orchard'),
    enc: [{ at: 'mid', aggro: 5, units: wall(2, [['xbow', 1]]), bark: 'Nobody is to see the count!' }, { at: 'casks', aggro: 4.4, units: [['clerk', 1], ['bandit', 2]] }], open: 'Out, and fetch buckets', pause: 2 }));
  { const c = ST('granary')[ix('granary', 'The barn door')]; c.zone = 'orchard'; c.sky = 'night'; c.startAt = 'yard'; }

  // day 20: the patrol's camp
  after('back-to-back', 'The road to the Hollow', burn('The patrol\'s camp', 'Their tents and their remounts\' fodder. Burn both, and they are on foot in the dark like you.', ['tents', 'stores'], 2, 'Burn it',
    [{ units: [['bandit', 3], ['xbow', 1]], from: 'east', bark: 'The fodder! Get the horses out!' }, { units: wall(2, [['sapper', 1]]), from: 'north', bark: 'Never mind the woman! Here!' }], { zone: Z('campyard', 'hollow'), sky: 'night',
      enc: [{ at: 'fire', aggro: 5, units: [['shield', 2], ['pike', 2], ['xbow', 2]], bark: 'Camp guard! Turn out!' }], way: 'east', wayWord: 'The Hollow', open: 'On: there is her fire', door: false }));

  // day 22: the surveyor's road book
  after('snow-on-greywall', 'The survey camp', S('The surveyor\'s tent', 'The road book is in his chest: every gradient from Vane\'s Gate to Underwall.', { zone: Z('tentroom', 'pass'), objective: { type: 'fetch', keep: true, text: 'Take the road book from the surveyor\'s chest.', at: 'chest', what: 'the road book', short: 'road book' },
    enc: [{ at: 'table', aggro: 5.2, units: [['clerk', 2], ['shield', 2], ['pike', 1]], bark: 'The instruments are the property of the League!' }], ambush: [{ at: 'door', units: [['shield', 2], ['xbow', 1]], bark: 'He is in the tent!' }], open: 'Up to the thane', pause: 2 }));
  { const c = ST('snow-on-greywall')[ix('snow-on-greywall', 'The survey camp')]; c.way = 'beacon'; c.wayWord = 'His tent'; c.open = 'There is a tent by the tower'; }
  before('snow-on-greywall', 'The thane\'s gate', hold('The tarn', 'What is left of the survey guard has got ahead of you. The boys are on the horses: hold the track by the tarn.', 'camp', 58, [[['bandit', 3], ['xbow', 1]], [['shield', 2], ['dog', 3]], [['bandit', 3], ['sapper', 1], ['brute', 1]]], ['west', 'east', 'south'],
    { zone: 'moor', sky: 'snow', open: 'The thane\'s men have seen you', pause: 2, enter: [['party', 'Ruari has drawn a knife, sire. I have told him he is the reserve. He has accepted it.']] }));
  ST('snow-on-greywall')[ix('snow-on-greywall', 'The thane\'s gate')].zone = undefined;

  // day 23: the foresters up a tree, and the sounder
  after('the-prince-and-the-boar', 'The Hollow road', free('The foresters\' oak', 'Two foresters have been up an oak by the stream since yesterday. The pigs underneath have not lost interest.', 'north', 2, 'A forester', { zone: Z('stream', 'hollow'), sky: 'clear',
    enc: [{ at: 'north', aggro: 4.6, units: [['hog', 4]] }, { at: 'mid', aggro: 4.6, units: [['hog', 2], ['wolf', 2]] }], ambush: [{ at: 'b', units: [['hog', 3]] }], open: 'They will show you the wallow', pause: 2,
    enter: [['tam', 'Are they stuck? Ser Wat, are those men stuck up a tree? I should like it noted that I did not laugh.']] }));
  { const h = ST('the-prince-and-the-boar'), i = ix('the-prince-and-the-boar', 'The wallow'); h[i].zone = 'hollow'; h[i].more = [{ from: 'south', units: [['hog', 3]], say: 'More, out of the brake' }, { from: 'ne', units: [['hog', 3], ['wolf', 2]], say: 'And wolves, after the piglets' }]; h[i].way = undefined; h[i].open = 'The sounder is breaking'; h[i].pause = 1.6; }
  after('the-prince-and-the-boar', 'The wallow', hold('The sounder breaks', 'They are coming through the glade whether you are in it or not. Keep the prince behind you.', 'glade', 45, [[['hog', 3]], [['hog', 4]], [['hog', 3], ['wolf', 2]], [['hog', 4], ['boar', 1, { hpx: 0.5 }]]], ['north', 'south', 'ne', 'west'],
    { way: 'far', wayWord: 'The boar', open: 'Tracks: a big one', door: false }));

  // day 24: the cells under the lip, and the ramp held
  after('tally-ledger', 'The lip: crossbows', free('The cells under the lip', 'Eleven lines in the book say only: written off. Some of them are not dead yet.', 'cage', 3, 'One written off', { zone: Z('cellar', 'quarry'),
    enc: [{ at: 'mid', aggro: 5, units: wall(2, [['xbow', 2]]), bark: 'These are closed entries!' }, { at: 'casks', aggro: 4.6, units: [['clerk', 1], ['bandit', 2], ['dog', 1]] }], ambush: [{ at: 'door', units: [['shield', 2], ['bandit', 2]], bark: 'The cells! He is in the cells!' }],
    way: 'inner', wayWord: 'The clerks\' tent', open: 'Carry the one who cannot walk', door: false }));
  after('tally-ledger', 'Out, with the book', hold('The ramp', 'Ser Bryn has gone for the horses. Hold the head of the ramp until he is back.', 'gate', 65, [[['bandit', 3], ['xbow', 2]], wall(2, [['sapper', 1]]), [['bandit', 3], ['dog', 3]], [['shield', 2], ['xbow', 2], ['brute', 1]]], ['floor', 'north'], {}));

  // day 25: the night camp, and the island held while the knots are cut
  before('wards-road', 'The rear guard', burn('The column\'s night camp', 'Where they slept. The rope is made here, and the cards printed. Burn the rope walk and the press.', ['stores', 'tents'], 2, 'Burn it',
    [{ units: [['bandit', 3], ['xbow', 1]], from: 'east', bark: 'The rope! That is a week\'s issue!' }, { units: wall(2, [['sapper', 1]]), from: 'north', bark: 'Form! Protect the press!' }], { zone: Z('campyard', 'fen'), sky: 'dawn',
      enc: [{ at: 'fire', aggro: 5, units: [['shield', 2], ['pike', 2], ['xbow', 1], ['dog', 2]], bark: 'Camp guard! To the fire!' }], way: 'east', wayWord: 'The causeway', open: 'They are an hour ahead', door: false }));
  { const r = ST('wards-road')[ix('wards-road', 'The rear guard')]; r.zone = 'fen'; r.sky = 'dawn'; }
  after('wards-road', 'The Warder', hold('The island, while the knots are cut', 'The knots are tied to a drawing and will not be hurried. Hold the island.', 'isle', 62, [[['bandit', 3], ['xbow', 1]], wall(2, [['dog', 2]]), [['bandit', 3], ['sapper', 1]], [['shield', 2], ['xbow', 2], ['brute', 1]]], ['mid2', 'mid1'],
    { open: 'The last knot', pause: 1.4, enter: [['party', 'I am cutting, sire. It is a very good knot. I resent it.']] }));

  // day 26: the League's pitch behind the east end
  after('thornby-stands', 'The east end: the reserve', burn('The pitch wagons', 'Behind the last house: pitch, torches, and the forms to go with them. Burn it all.', ['wagons', 'stores'], 2, 'Burn it',
    [{ units: [['bandit', 3, { torch: true }], ['xbow', 1]], from: 'east', bark: 'The pitch! The schedule!' }, { units: wall(3, [['sapper', 1]]), from: 'north', bark: 'Wall! Push him into his own fire!' }], { zone: Z('campyard', 'hamlet'), sky: 'rain',
      enc: [{ at: 'fire', aggro: 5, units: wall(2, [['xbow', 2], ['dog', 2]]), bark: 'Wagon guard! Lock!' }], open: 'Back: their captain is on the green', pause: 2 }));
  { const c = ST('thornby-stands')[ix('thornby-stands', 'The captain and his banner')]; c.zone = 'hamlet'; c.sky = 'rain'; c.startAt = 'green'; ST('thornby-stands')[ix('thornby-stands', 'The east end: the reserve')].way = 'east'; ST('thornby-stands')[ix('thornby-stands', 'The east end: the reserve')].wayWord = 'Behind the houses'; }

  // day 27: the ford held against the counter-stroke, and the pontoon wagons
  after('holt-at-the-ford', 'The ford: the shield line', hold('The ford: the counter-stroke', 'They want it back before the light goes. Hold the ford.', 'ford', 60, [wall(3), [['xbow', 3], ['bandit', 2]], wall(2, [['sapper', 1], ['dog', 2]]), [['shield', 2], ['xbow', 2], ['brute', 1]]], ['east', 'far'],
    { way: 'east', wayWord: 'The far bank', open: 'They have had enough', door: false }));
  { const l = ST('holt-at-the-ford')[ix('holt-at-the-ford', 'The ford: the shield line')]; l.way = undefined; l.open = 'The line is broken'; l.pause = 1.6; }
  after('holt-at-the-ford', 'The ford: the counter-stroke', burn('The pontoon wagons', 'If the ford is lost they mean to bridge the river below the mill. Burn the pontoons.', ['wagons', 'stores', 'tents'], 3, 'Burn it',
    [{ units: [['bandit', 3], ['xbow', 1]], from: 'east', bark: 'The pontoons! Buckets!' }, { units: wall(2, [['sapper', 1]]), from: 'north', bark: 'Engineers! Stand to your wagons!' }, { units: [['shield', 2], ['xbow', 2], ['brute', 1]], from: 'east', bark: 'The commander is watching!' }],
    { zone: Z('campyard', 'ford'), sky: 'dusk', objective: undefined, enc: [{ at: 'fire', aggro: 5, units: wall(2, [['xbow', 2]]), bark: 'Bridging train! Guard!' }], open: 'Now the man himself', pause: 2 }));
  { const b = ST('holt-at-the-ford')[ix('holt-at-the-ford', 'The pontoon wagons')]; b.objective = { type: 'burn', text: b.text, at: ['wagons', 'stores', 'tents'], need: 3, secs: 2.6, fz: 0.5, fs: 1.9, word: 'Burn it', litMsg: ['One', 'Two', 'All three'] };
    const g = ST('holt-at-the-ford')[ix('holt-at-the-ford', 'The far bank')]; g.zone = 'ford'; g.sky = 'dusk'; g.startAt = 'ford'; }

  // further ground for the rides that were still short
  after('thornby-burning', 'The serjeant', hold('The bucket chain', 'Thornby is at the well with every pail it owns. Keep the last of the grey men off the chain.', 'well', 46, [[['bandit', 3], ['xbow', 1]], [['shield', 2], ['bandit', 2, { torch: true }]], [['bandit', 3], ['sapper', 1]]], ['east', 'south'], { open: 'The chain holds', pause: 1.4 }));
  ST('burn-the-engines')[ix('burn-the-engines', 'The ford stones')].objective.secs = 70;
  after('quarry-brands', 'The brazier', hold('The pen gate', 'The bar on the pen is riveted. Hold the gate while Ser Bryn cuts it.', 'pen', 60, [[['bandit', 3], ['xbow', 1]], wall(2, [['dog', 2]]), [['bandit', 3], ['sapper', 1]], [['shield', 2], ['xbow', 2], ['brute', 1]]], ['east', 'floor'],
    { open: 'The bar is through', pause: 1.4, enter: [['party', 'Riveted, sire. They did not mean it to open again. Give me a minute and their backs.']] }));
  after('thanes-hunt', 'The foragers\' snares', S('The forage-serjeant', 'He draws back before he swings. He has the thane\'s deer on his tally.', { npc: 'brannoc', objective: leader('Bring down the forage-serjeant.'),
    enc: [{ at: 'east', awake: true, aggro: 9, goal: true, units: [cap('The forage-serjeant', 'sweep', { calls: [['bandit', 2, D], ['dog', 2]], from: 'north', cry: 'Foragers! On me!' }), ['shield', 2, D], ['xbow', 1, D]], bark: 'Requisitioned. I have the chit.' }],
    sights: [see('stores', 'his tally', [['brannoc', 'Eleven hinds. Two harts. Mine.'], ['king', 'Entered as: found. Like everything else of ours they have.']], true, { prop: 'paper' })] }));
  { const b = ST('thanes-hunt')[ix('thanes-hunt', 'The foragers\' snares')]; b.pause = 1.4; b.open = 'Their serjeant comes'; }
  after('thanes-hunt', 'The long stalk', hold('The gap', 'The wolves are driving the deer toward the gap in the brake. Stand in it.', 'ne', 55, [[['wolf', 4]], [['wolf', 4], ['hog', 2]], [['wolf', 5]]], ['north', 'far', 'south'], { npc: 'brannoc', open: 'The wolves are off', pause: 1.6 }));
  after('princes-first-ride', 'The ford below', S('The cider cart', 'Walk the cart up to Appleby. It stops when the mule is frightened.', { zone: 'orchard', objective: { type: 'escort', text: 'Walk the cider cart up the orchard road to the trees. Stay close.', to: 'trees', who: 'cart', name: 'The cider cart' },
    enc: [{ at: W(-8, 57.6), aggro: 4.4, units: [['hog', 3]] }], ambushAt: [{ wp: 1, at: 'south', units: [['hog', 3], ['wolf', 2]] }], open: 'Appleby', pause: 1.4 }));
  { const h = ST('princes-first-ride'), i = ix('princes-first-ride', 'Appleby: apples'); h[i].zone = undefined; h[ix('princes-first-ride', 'The pens')].objective.secs = 80; h[ix('princes-first-ride', 'The pens')].waves = [[['hog', 3]], [['hog', 3]], [['hog', 4]], [['hog', 3], ['wolf', 2]]]; }
  before('the-prince-and-the-boar', 'The Hollow road', S('The carts from Fenwick', 'A cart coming home by the Hollow road, and it will not pass the pigs alone.', { zone: 'hollow', objective: { type: 'escort', text: 'Walk the Fenwick cart along the Hollow road as far as the glade. Stay close.', to: 'glade', who: 'cart', name: 'The Fenwick cart' },
    enc: [{ at: W(-9, 57), aggro: 4.4, units: [['hog', 3]] }], ambushAt: [{ wp: 1, at: 'south', units: [['hog', 3], ['wolf', 2]] }], open: 'The road is theirs again', pause: 1.4 }));
  { const h = ST('the-prince-and-the-boar'), r = h[ix('the-prince-and-the-boar', 'The Hollow road')]; r.zone = undefined; r.enc = [{ at: 'north', aggro: 5, goal: true, units: [['hog', 3]] }]; r.way = undefined; r.pause = 1.4; r.name = 'Off the road'; r.text = 'The pigs that stopped the cart have gone to ground north of the glade.'; r.enter = undefined; h[ix('the-prince-and-the-boar', 'The sounder breaks')].objective.secs = 60; h[ix('the-prince-and-the-boar', 'The sounder breaks')].waves.push([['hog', 4], ['wolf', 3]]); }
  after('the-prince-and-the-boar', 'The foresters\' oak', hold('The foresters\' hut', 'Wolves have followed the pigs down. Hold the door of the hut while the foresters fetch their spears.', 'c', 40, [[['wolf', 4]], [['wolf', 3], ['hog', 2]], [['wolf', 5]]], ['b', 'east', 'south'], { open: 'They will show you the wallow', pause: 2 }));

  after('princes-first-ride', 'The pens', free('The cider loft', 'Annet\'s two youngest went up the loft ladder when the pigs came, and a sow is sitting on the bottom of it.', [4.6, 56.6], 2, 'A child of Appleby', { enc: [{ at: W(4.6, 56.8), aggro: 4.4, units: [['hog', 3]] }], ambush: [{ at: 'rows', units: [['hog', 2]] }],
    way: 'yard', wayWord: 'The yard', open: 'Somebody is in the yard', door: false }, true));
  { const p = ST('princes-first-ride')[ix('princes-first-ride', 'The pens')]; p.way = undefined; p.open = 'Shouting, from the cider house'; p.pause = 1.4; }
  after('fen-column', 'The causeway in mist', hold('The first families', 'A dozen who ran when the patrol looked away. Stand on the causeway until they are past you.', 'mid1', 30, [[['bandit', 3], ['dog', 2]], [['shield', 2], ['xbow', 2]]], ['isle'], { way: [-4, 56.6], wayWord: 'The column', open: 'They are through', door: false }));
  { const c = ST('fen-column')[ix('fen-column', 'The causeway in mist')]; c.way = undefined; c.pause = 1.2; c.open = 'People, running this way'; }
  after('cold-beacon', 'The rope bridge', hold('The far end of the bridge', 'They mean to cut the ropes with you on the wrong side. Hold the bridge end.', 'plateau', 35, [[['bandit', 3, D], ['archer', 1, D]], [['shield', 2, D], ['bandit', 2, D]], [['bandit', 3, D], ['brute', 1, D]]], ['far'], { open: 'The ropes hold', pause: 1.4 }));
  { const c = ST('cold-beacon')[ix('cold-beacon', 'The rope bridge')]; c.way = 'plateau'; }
  after('granary', 'The barn door', burn('The measuring rods', 'Their rods, their notices and their lamp oil are stacked by the pens. Burn the lot before the next barn is measured.', ['pens', 'south'], 2, 'Burn it',
    [{ units: [['bandit', 3], ['xbow', 1]], from: 'west', bark: 'The instruments! He is burning the instruments!' }, { units: wall(2, [['sapper', 1]]), from: 'rows', bark: 'Close on the pens!' }], { open: 'One more, from the east end', pause: 2 }));
  after('granary', 'The east end', hold('The barn door, till morning', 'They will try once more before it is light. Stand in the barn door.', [10.6, 55.3], 70, [[['bandit', 3, { torch: true }], ['xbow', 1]], wall(2, [['bandit', 2, { torch: true }]]), [['bandit', 3], ['sapper', 1], ['brute', 1]]], ['west', 'rows', 'south'], {}));
  after('snow-on-greywall', 'The stakes', hold('The chain-men', 'The surveyor\'s chain-men are measuring the bridge for a causeway. Hold the bridge end until they give it up.', 'ledge', 35, [[['bandit', 3], ['xbow', 1]], [['shield', 2], ['dog', 2]], [['bandit', 2], ['sapper', 1], ['xbow', 1]]], ['plateau', 'fold'], { way: 'plateau', wayWord: 'The survey camp', open: 'The line is up', door: false }));
  { const c = ST('snow-on-greywall')[ix('snow-on-greywall', 'The stakes')]; c.way = undefined; c.pause = 1.2; c.open = 'Chain-men, on the bridge'; }
  after('wards-road', 'The old sluice', hold('The sluice gate', 'They are trying to open the sluice and drown the causeway behind the column. Stand on the gate.', [-3.4, 56.6], 55, [[['bandit', 3], ['xbow', 1]], wall(2, [['dog', 2]]), [['bandit', 3], ['sapper', 1]]], ['isle'], { way: 'isle', wayWord: 'The island', open: 'The sluice holds', door: false }));
  { const c = ST('wards-road')[ix('wards-road', 'The old sluice')]; c.way = undefined; c.pause = 1.2; c.open = 'Men at the sluice wheel'; }
  after('thornby-stands', 'The lane in rain', free('The smith\'s yard', 'The van took the smith and his sons for showing the hayforks how. They are roped to his own anvil.', [-10.5, 57.1], 3, 'A man of Thornby', { enc: [{ at: W(-10, 57.4), aggro: 5, units: wall(2, [['xbow', 2]]), bark: 'Ringleaders! Hold them for the captain!' }], ambush: [{ at: 'west', units: [['bandit', 3], ['dog', 2]], bark: 'The prisoners!' }],
    way: 'green', wayWord: 'The green', open: 'Three more hayforks', door: false }));
  { const c = ST('thornby-stands')[ix('thornby-stands', 'The lane in rain')]; c.way = undefined; c.pause = 1.2; c.open = 'Shouting, from the smithy'; }
  after('thornby-stands', 'The captain and his banner', hold('The banner', 'Their banner is down in the mud of the green, and what is left of them wants it back. Stand on it.', 'green', 58, [[['bandit', 3], ['xbow', 2]], wall(3), [['bandit', 3], ['sapper', 1], ['brute', 1]]], ['east', 'south', 'west'], { way: 'well', wayWord: 'The well', open: 'Thornby stands', door: false }));
  { const c = ST('thornby-stands')[ix('thornby-stands', 'The captain and his banner')]; c.way = undefined; c.pause = 1.6; c.open = 'They want the banner'; }

  /* three batches in every clear-them stretch of days 8 to 27 */
  for (const id of ['wool-cart', 'tax-chest', 'saltmere-ford', 'thornby-burning', 'burn-the-engines', 'quarry-brands', 'fen-column', 'cold-beacon', 'granary', 'back-to-back', 'snow-on-greywall', 'tally-ledger', 'wards-road', 'thornby-stands', 'holt-at-the-ford'])
    for (const q of ST(id)) { if (!q.more || q.objective && q.objective.type !== 'clear') continue; const from = q.more[0].from, x = id === 'cold-beacon' ? D : undefined, late = Adventure.missions.find(m => m.id === id).day >= 17 || /ledger|wards|stands|holt|granary|back|snow|fen|beacon/.test(id);
      const pool = [{ units: [['shield', 2, x], ['archer', 2, x]], bark: 'Shields up! Shoot over them!' }, { units: [['bandit', 2, x], ['sapper', 1], ['dog', 2]], bark: 'Dogs! And somebody throw something!' }, { units: [['pike', 2, x], ['shield', 2, x], ['sapper', 1]], bark: 'Wall! Hold him on the points!' }];
      for (let k = late ? 2 : 0; q.more.length < 3; k = (k + 1) % 3) q.more.push(Object.assign({ from }, pool[k])); }

  /* the mid rows of Rides.onTheWay, each on the stretch it was written for */
  mids('wool-cart', { 'The guild\'s cart': 1, 'The palisade': 1 });
  mids('tax-chest', { 'The barrow hall': 1 });
  mids('saltmere-ford', { 'The ruts going north': 1 });
  mids('thornby-burning', { 'The green: torchmen': 1, 'The serjeant': 1 });
  mids('burn-the-engines', { 'The wagon park': 1, 'The engineer\'s tent': 1 });
  mids('quarry-brands', { 'The cutting': 1, 'The brazier': 1 });
  mids('thanes-hunt', { 'The stream: the slot': 2 });
  mids('princes-first-ride', { 'The ford below': 2 });
  mids('fen-column', { 'The column, stopped': 1, 'The dyke: the patrol': 1 });
  mids('cold-beacon', { 'The rope bridge': 1, 'Light it': 1 });
  mids('granary', { 'The barn door': 1, 'The east end': 1 });
  mids('back-to-back', { 'The fire': 2 });
  mids('snow-on-greywall', { 'The drovers': 1, 'The stakes': 1 });
  mids('the-prince-and-the-boar', { 'The wallow': 1, 'The boar': 1 });   // (the lead-in rows are spoken on the Hollow road)
  mids('tally-ledger', { 'The clerks\' tent': 1 });
  mids('wards-road', { 'The Warder': 2 });
  mids('thornby-stands', { 'The green': 1, 'The captain and his banner': 1 });
  mids('holt-at-the-ford', { 'The near bank': 1, 'The far bank': 1 });
})();
