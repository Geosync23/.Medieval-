'use strict';
/*
 * The adventure phase: missions in small natural zones, fought with the weapons from combat.js.
 *
 * combat.js runs the fight.  With window.ADVENTURE set it asks this file for the arena (a zone from
 * adv_zones.js), who is in it, what the extra creatures do and when the mission is over.
 *
 *   Adventure.missions   the mission list (data)
 *   Adventure.unlocked   weapon names the king may take (default: all twelve)
 *   Adventure.learned    weapon names taught in the training yard
 *   Adventure.results    { missionId: { outcome, reward, ... } }
 *   adventure.html#<mission id> opens a mission, #training the drill ground, no hash the list.
 *
 * A ride may be a chain of STRETCHES (Adventure.dungeon(id, { stretches: [...] }), data in adv_rides.js): each stretch is
 * a small mission of its own (its own enemies and task) in its own piece of zone, or in the same one (`stay`).  When its
 * task is done the way on opens (`way`: a spot; a gold arrow at the screen edge points to it) and walking there goes on.
 * See the block "a ride in stretches" below for the fields.
 *
 * When a mission ends:   Game.missionDone(id, 'success' | 'failure', detail)
 * When a weapon is learned: Game.weaponLearned(name)
 * (window.Game, or the parent frame's; the same calls are also posted to the parent as messages.)
 */
window.ADVENTURE = true;
const Adventure = (function () {
  const HOST = window.COMBAT_HOST || null;      // on the castle page the lesson is fought in the training hall itself (see combat.js and game_drill.js)
  const $ = id => HOST ? HOST.el(id) : document.getElementById(id), rnd = Math.random, TAU = 6.28318, h2 = E.h2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, pick = a => a[(rnd() * a.length) | 0];
  const WEAPONS = ['moment', 'hammer', 'horde', 'drum', 'flail', 'hook', 'bow', 'whirl', 'pots', 'lode', 'leap', 'bat'];
  const WNAMES = { moment: 'Momentum', hammer: 'Hammer throw', horde: 'Horde', drum: 'War drum', flail: 'Ball & chain', hook: 'Chain hook', bow: 'Longbow', whirl: 'Greatsword', pots: 'Fire pots', lode: 'Lodestone', leap: 'Leap maul', bat: 'Launcher' };

  /* ================= the household knights ================= */
  const KNIGHTS = {
    bryn: { name: 'Ser Bryn Oakes', role: 'Captain of the guard', blurb: 'Grizzled, loyal, disapproves of everything. Holds his ground and keeps his feet.', plume: 0x4a6ad8, seek: 6,
      spec: { hp: 115, speed: 2.5, poise: 95, r: 0.34, ai: 1, atk: { wind: 0.34, reach: 1.35, arc: 1.5, dmg: 14, pd: 18, rec: 0.5, cd: 1.2 } },
      lines: { start: ['This is work for a sergeant and six men, sire. I have said so. It is written down.', 'I disapprove of this, sire. For the record.'], aggro: ['Here they come. Sire, behind me. Sire. SIRE.', 'Close up. Nobody be clever.'], kill: ['One.', 'Adequate.'],
        hurt: ['That is exactly what I said would happen.'], down: ['I am fine. Carry on. I disapprove.'], win: ['Acceptable, sire. Do not make a habit of it.'], turn: ['That was the easy half, sire. Eyes up.', 'Now the part I disapproved of in particular.', 'Keep moving. Standing still is how it goes wrong.'] } },
    isolde: { name: 'Ser Isolde Marrin', role: 'Knight of the household', blurb: 'Young, brilliant, reckless. Fast and sharp, and already halfway to the enemy.', plume: 0xe8698a, seek: 10,
      spec: { hp: 78, speed: 3.05, poise: 55, r: 0.33, ai: 1, atk: { wind: 0.22, reach: 1.3, arc: 1.4, dmg: 17, pd: 16, rec: 0.36, cd: 0.85 } },
      lines: { start: ['Last one there buys the wine!', 'Oh good, there are more of them than us.'], aggro: ['Mine! That one is mine! They are all mine!', 'Finally.'], kill: ['Ha! Did you see that? Nobody saw that.', 'Next!'],
        hurt: ['Sire, you are meant to duck!'], down: ['Fine. That one was slightly my fault.'], win: ['Can we do the next one now?'], turn: ['Oh, this is the good part.', 'Go on, sire, I have your back. Most of it.', 'They know we are here now. Excellent.'] } },
    wat: { name: 'Ser Wat Dunmore', role: '"The Wall"', blurb: 'Enormous, carries the big shield, takes everything literally. Slow, and very hard to move.', plume: 0x8a8e98, seek: 5, scale: 1.25,
      spec: { hp: 180, speed: 2.0, poise: 170, r: 0.42, ai: 1, blk: 0.7, atk: { wind: 0.5, reach: 1.45, arc: 1.9, dmg: 15, pd: 40, rec: 0.6, cd: 1.6, push: 5 } },
      lines: { start: ['I will stand in front, sire. It is what I am for.', 'Ser Bryn said to keep you alive. I have brought the big shield.'], aggro: ['They are attacking. I will be a wall now.'], kill: ['He has stopped.', 'That one is finished, sire.'],
        hurt: ['Sire, you are bleeding. That is meant to stay inside.'], down: ['I have fallen over. I will be a wall again shortly.'], win: ['Everyone who was against us is lying down, sire.'], turn: ['That part is done, sire. I shall stand in front for the next part.', 'I am still here, sire. I thought you would want to know.', 'Ser Bryn said there would be a second part. This is it.'] } },
    corwin: { name: 'Ser Corwin Hale', role: 'Bowman', blurb: 'Sardonic. Stays back and shoots; complains from a safe distance.', plume: 0x6ab04a, seek: 9, bow: true,
      spec: { hp: 72, speed: 2.6, poise: 40, r: 0.33, ai: 1, shot: { aim: 0.65, cd: 2.0, dmg: 10 }, atk: { wind: 0.4, reach: 1.1, arc: 1.4, dmg: 7, pd: 8, rec: 0.5, cd: 1.5 } },
      lines: { start: ['Lovely. A walk in the country, with murder.', 'I shall be at the back, sire. Where the sensible people are.'], aggro: ['I count more of them than us. I assume that is the plan.'], kill: ['You are welcome.', 'Did anyone want that one? No?'],
        hurt: ['Sire, the idea is that the sharp things go into them.'], down: ['Tell my mother I died mid-sentence.'], win: ['A triumph. I shall have it embroidered on something.'], turn: ['And now, I assume, it gets worse.', 'Halfway. I have been counting. I always count.', 'Do carry on, sire. I am right behind you. Well behind you.'] } },
  };
  KNIGHTS.hob = { name: 'Serjeant Hob Carter', role: 'Serjeant of the garrison', blurb: 'Thirty years a spearman. A long spear that shoves men back, and a flask that goes round after every fight.', plume: 0xc9a04a, seek: 6,
    spec: { hp: 110, speed: 2.4, poise: 110, r: 0.35, ai: 1, atk: { wind: 0.4, reach: 1.9, arc: 0.9, dmg: 13, pd: 30, rec: 0.55, cd: 1.5, push: 4 } },
    lines: { start: ['Right, lads. And ladies. And Your Grace. Stay behind the spear.', 'I have done this road in worse boots than these, sire.'], aggro: ['Here they come. Steady. STEADY.', 'Spear first, questions after!'], kill: ['Down you go, lad.', 'Thirty years, and they still run onto it.'],
      hurt: ['Sire! Mind yourself! I am too old to carry you far!'], down: ['Well. That is my knee again. Go on without me.'], win: ['Flask, anybody? Earned, that was.'], turn: ['Half done, sire. The second half is the one that bites.', 'Keep together now. Nobody wander.', 'I have a bad feeling, sire. I have had it since the year nine.'] } };
  const KORDER = ['bryn', 'isolde', 'wat', 'corwin', 'hob'];
  const SQ = () => { try { return typeof Squad !== 'undefined' ? Squad : null; } catch (e) { return null; } };

  /* ================= missions ================= */
  const missions = [
    { id: 'bandit-camp', alias: ['wool-road'], title: 'The Wool Road', zone: 'greenwood', from: 'Dickon Marsh, carter, by petition at court',
      brief: 'A company of out-of-work soldiers has built a palisade in the Greenwood and is charging a toll on the wool road. The carter would like it noted that their toll is lower than Your Grace\'s, and that this is the part people are talking about.',
      objective: { type: 'clear', text: 'Clear the camp: put down Black Tam and his company.' }, reward: { approval: 6, gold: 40, renown: 4 },
      success: 'The palisade makes excellent firewood. The wool road is open, and the carters have gone back to complaining about the official toll, which the council takes as a return to normal.',
      failure: 'The king was carried home on a hurdle. Black Tam has raised his toll by a penny, citing the cost of repairs.',
      enc: [{ at: 'shrine', aggro: 5.2, units: [['bandit', 2], ['archer', 1]], bark: 'Oi! That\'s the toll road!' },
        { at: 'camp', aggro: 6.4, goal: true, units: [['bandit', 4], ['archer', 2], ['brute', 1, { boss: 'Black Tam' }]], bark: 'To arms! It\'s the bloody KING!' }] },
    { id: 'millers-daughter', title: 'A Ransom Note, Badly Spelled', zone: 'greenwood', from: 'Maud Tanner, miller of Underwall',
      brief: 'The Greenwood men have taken the miller\'s daughter Elspeth and want forty crowns for her. The miller does not have forty crowns. She does have the note, which Your Grace\'s clerks describe as "a threat, chiefly to spelling".',
      objective: { type: 'rescue', text: 'Get Elspeth out of the cage in the camp and back to the trailhead.', at: 'cageDoor', who: 'Elspeth Tanner' }, reward: { approval: 8, gold: 10, renown: 4 },
      success: 'Elspeth Tanner is home. She has asked whether the crown is hiring, as she picked the cage lock twice herself and only stayed for the soup.',
      failure: 'The king was carried home. The ransom has gone up to fifty crowns and the spelling has not improved.',
      enc: [{ at: 'bridge', aggro: 4.6, units: [['bandit', 2]], bark: 'Nobody crosses without paying!' },
        { at: 'camp', aggro: 6.4, units: [['bandit', 3], ['archer', 2], ['brute', 1]], bark: 'He\'s after the girl!' }],
      ambush: [{ at: 'gate', units: [['bandit', 2], ['archer', 1]], bark: 'They\'re getting away with the ransom!' }] },
    { id: 'shrine-boar', alias: ['reliquary'], title: 'The Pig of Saint Orrin\'s', zone: 'greenwood', from: 'Father Anselm, at dinner',
      brief: 'A boar the size of a hay cart has taken up residence at the old shrine on the road to Saint Orrin\'s and has gored two pilgrims and a seller of relics. Father Anselm asks, vaguely, whether something might be done. He also asks, less vaguely, about the pork.',
      objective: { type: 'leader', text: 'Kill the great boar at the old shrine.' }, reward: { approval: 5, gold: 15, renown: 5 },
      success: 'The shrine is a shrine again. Father Anselm sends his thanks and a ham, which nobody at court is prepared to comment on.',
      failure: 'The king was carried home. The boar has been seen wearing part of the royal cloak, and the pilgrims have started leaving it offerings.',
      enc: [{ at: 'trail', aggro: 4.4, units: [['wolf', 3]] },
        { at: 'shrine', aggro: 4.8, goal: true, units: [['boar', 1, { boss: 'The Pig of Saint Orrin\'s' }], ['hog', 2]] }] },
    { id: 'grey-pack', alias: ['drovers-wolves'], title: 'Wolves at the Drovers\' Rest', zone: 'pass', from: 'The reeve of the hill farms, by letter',
      brief: 'Wolves have come down over Greywall Pass and are taking sheep from the fold at the Drovers\' Rest. The drovers say the pack is led by an old grey dog-wolf that has outlived three bounties and one bounty hunter.',
      objective: { type: 'leader', text: 'Climb the pass and kill the pack leader, Old Greyjaw.' }, reward: { approval: 5, gold: 20, renown: 5 },
      success: 'Old Greyjaw\'s pelt hangs in the drovers\' hall. They have sent a cheese in thanks. It is a very large cheese and it is making its presence felt in the east wing.',
      failure: 'The king was carried down the pass. The drovers have politely taken the bounty notice down and gone back to counting sheep, downwards.',
      enc: [{ at: 'fold', aggro: 5.0, units: [['wolf', 4]] },
        { at: 'plateau', aggro: 6.0, goal: true, units: [['alpha', 1, { boss: 'Old Greyjaw' }], ['wolf', 4]] }] },
    { id: 'cold-beacon', title: 'The Cold Beacon', zone: 'pass', from: 'Ser Bryn Oakes, captain of the guard',
      brief: 'Drossen scouts have been seen below Greywall Pass. The old beacon up there has not been lit in forty years; if it burns, the garrison at Underwall will see it and march. Somebody has to climb up and light it, and then stay alive next to a large fire that says "here I am".',
      objective: { type: 'hold', text: 'Light the old beacon and hold the plateau until the garrison answers.', at: 'beacon', secs: 75 }, reward: { approval: 7, gold: 25, renown: 6 },
      success: 'The garrison saw it. So did Drossen, who have withdrawn and sent a letter, sealed in black and red, denying they were ever there.',
      failure: 'The king was carried down the mountain. The beacon went out. Drossen have sent a letter, sealed in black and red, asking after his health.',
      enc: [{ at: 'fold', aggro: 5.0, units: [['bandit', 2, { drossen: true }], ['archer', 1, { drossen: true }]], bark: 'Harrowmark men on the path!' },
        { at: 'plateau', aggro: 5.6, units: [['bandit', 3, { drossen: true }], ['archer', 1, { drossen: true }]], bark: 'Keep them off the tower!' }],
      waves: [[['bandit', 3]], [['bandit', 3], ['archer', 1]], [['bandit', 3], ['archer', 2]], [['bandit', 3], ['archer', 1], ['brute', 1]], [['bandit', 4], ['archer', 2], ['brute', 1]]] },
    { id: 'tax-chest', alias: ['silver-deep'], title: 'The Tax Chest', zone: 'mine', from: 'Osbert Pell, collector of taxes',
      brief: 'Pell\'s strongbox, with a quarter\'s taxes in it, was taken on the road and has gone to ground in the Old Workings, where the smugglers keep their stock on an old king\'s tomb. Pell wants the money. Ser Humphrey Gault wants the ledger that was locked in with it, and wants it rather more than seems natural.',
      objective: { type: 'fetch', text: 'Take the strongbox from the tomb in the barrow hall and carry it out to daylight.', at: 'tomb', what: 'the strongbox', short: 'strongbox' }, reward: { approval: 4, gold: 60, renown: 5 },
      success: 'The strongbox is back in the treasury. It is lighter than Pell\'s ledger says it should be, and Ser Humphrey has asked twice, casually, whether anybody opened it.',
      failure: 'The king was carried out feet first, which the smugglers found very funny. Pell has entered the loss in his ledger under "acts of God and the king".',
      enc: [{ at: 'gallery', aggro: 5.2, units: [['bandit', 3], ['archer', 1]], bark: 'Douse the lamps! No, wait, fight him!' },
        { at: 'hall', aggro: 6.0, units: [['bandit', 2], ['archer', 1], ['brute', 1]], bark: 'He\'s after the strongbox!' }],
      ambush: [{ at: 'passage', units: [['bandit', 3]], bark: 'He\'s got the box! Stop him!' }, { at: 'mouth', units: [['bandit', 2], ['archer', 1]] }] },
    { id: 'deep-wolves', title: 'Something Living in the Workings', zone: 'mine', from: 'Gilda Marsh, charcoal burner',
      brief: 'Since the smugglers left, something has moved into the Old Workings. The charcoal burners hear it at night. They have counted the eyes and divided by two and they do not like the answer.',
      objective: { type: 'clear', text: 'Clear the den: the gallery and the barrow hall.' }, reward: { approval: 5, gold: 15, renown: 5 },
      success: 'The Workings are quiet. The charcoal burners have gone back to work and have named a kiln after Your Grace, which is the highest honour they have.',
      failure: 'The king was carried out. The charcoal burners have moved their camp a mile further off and would rather not discuss it.',
      enc: [{ at: 'gallery', aggro: 5.2, goal: true, units: [['wolf', 5]] }, { at: 'hall', aggro: 6.0, goal: true, units: [['alpha', 1, { boss: 'The Den Mother' }], ['wolf', 5]] }] },
    /* ---- week one: the kingdom's own troubles ---- */
    { id: 'orchard-boar', title: 'Windfalls', zone: 'orchard', day: 1, days: 4, from: 'Goodwife Annet of Appleby',
      brief: 'A sounder of wild pigs has moved into the orchard at Appleby and is eating the harvest as it falls. Goodwife Annet has tried shouting, a broom and the dog. The dog is now living at her sister\'s.',
      objective: { type: 'clear', text: 'Drive the pigs out of the orchard, the old sow included.' }, reward: { approval: 4, gold: 10, renown: 2, xp: 20 },
      success: 'The orchard is Appleby\'s again. There will be cider in the autumn, and the first barrel is promised to the keep.', failure: 'The king was carried home through the orchard gate. The pigs watched him go.',
      enc: [{ at: 'trees', aggro: 5.5, goal: true, units: [['hog', 3]] }, { at: 'yard', aggro: 5, goal: true, units: [['hog', 2], ['boar', 1, { boss: 'The Old Sow', hpx: 0.7 }]] }] },
    { id: 'matter-of-honour', title: 'A Matter of Honour, Apparently', zone: 'ring', day: 2, days: 4, solo: true, from: 'Ser Lambert Vane, of the eastern marches',
      brief: 'Ser Lambert Vane holds that a king who fights his own battles should be willing to prove it on the tourney green, with blunted steel and half of Underwall watching. He is not wrong, which is the irritating part.',
      objective: { type: 'duel', text: 'Meet Ser Lambert in the ring. First to yield.' }, reward: { approval: 4, gold: 0, renown: 5, xp: 24 },
      success: 'Ser Lambert yielded with good grace and bought the king a cup of wine. Underwall went home happy, having seen its king win and a knight fall over.', failure: 'The king yielded, and shook Ser Lambert\'s hand, and was cheered for it rather more than he expected.', gentle: true,
      enc: [{ at: 'east', aggro: 9, goal: true, units: [['champion', 1, { boss: 'Ser Lambert Vane', look: { top: 0x2e6a4a, hat: 3, hatc: 0x9a9ea8 }, hpx: 0.9 }]], bark: 'Your Grace. Shall we?' }] },
    { id: 'fold-wolves', title: 'Wolves in the Fold', zone: 'moor', sky: 'dusk', day: 4, days: 4, from: 'Old Hob, shepherd of Harrow Moor',
      brief: 'Wolves have been coming down at dusk to the old watchtower where Hob pens his ewes. He asks for two men and a dog. He is getting a king, which he has been told is better.',
      objective: { type: 'clear', text: 'Kill or scatter the wolves on the moor before the light goes.' }, reward: { approval: 4, gold: 12, renown: 3, xp: 24 },
      success: 'Hob has counted the ewes four times and arrived at the right number twice, which he says is a good night.', failure: 'The king was carried down off the moor. Hob has moved the flock into his own kitchen.',
      enc: [{ at: 'west', aggro: 4.6, goal: true, units: [['wolf', 2]] }, { at: 'tower', aggro: 6, goal: true, units: [['wolf', 4]] }] },
    { id: 'ford-toll', title: 'The Men at the Ford', zone: 'ford', day: 5, days: 4, fac: 'skarn', from: 'Wat Millward, miller',
      brief: 'Skarn clansmen have come down out of the hills, in undyed wool and no great hurry, and settled themselves at Miller\'s Ford. They take a sack in every five and call it a custom. The miller would like his mill back.',
      objective: { type: 'clear', text: 'Clear the Skarn clansmen from the ford and the mill.' }, reward: { approval: 5, gold: 25, renown: 4, xp: 28 },
      success: 'The ford is open and the wheel is turning. The Skarn have gone back up the hill, taking their dead and, the miller notes, one sack.', failure: 'The king was carried back across the ford. The custom is now two sacks in five.',
      enc: [{ at: 'bank', aggro: 5, goal: true, units: [['axe', 2], ['archer', 1]], bark: 'Hill-law here, lowlander!' }, { at: 'east', aggro: 6, goal: true, units: [['axe', 3], ['archer', 1], ['brute', 1, { boss: 'Torvald Half-Hand' }]], bark: 'A crown! Fetch me the crown!' }] },
    { id: 'wool-cart', title: 'Twelve Bales to Underwall', zone: 'hollow', day: 6, days: 4, from: 'The Weavers\' Guild of Underwall',
      brief: 'The season\'s first wool must come through Hart\'s Hollow, where carts have a way of arriving lighter than they set out. The guild asks for an escort. The carter asks that the escort not be the talkative kind.',
      objective: { type: 'escort', text: 'Walk the wool cart through the Hollow to the far road. Stay close; it stops when it is frightened.', to: 'east', who: 'cart', name: 'The wool cart' }, reward: { approval: 5, gold: 35, renown: 3, xp: 30 },
      success: 'Twelve bales in, twelve bales out. The looms of Underwall are busy, and the carter was heard to say the king was "all right, for company".', failure: 'The cart is firewood and the wool is somebody else\'s. The guild is being very polite about it.', gentle: true,
      enc: [{ at: 'glade', aggro: 4.6, units: [['bandit', 3], ['archer', 1]], bark: 'Stand and deliver the sheep bits!' }], ambushAt: [{ wp: 3, at: 'ne', units: [['bandit', 2], ['archer', 1]], bark: 'Now! Before they reach the road!' }, { wp: 4, at: 'east', units: [['bandit', 3], ['brute', 1]] }] },
    { id: 'thanes-hunt', title: 'The Thane\'s Hunt', zone: 'hollow', sky: 'dawn', day: 8, days: 4, quiet: true, npc: 'brannoc', from: 'Thane Brannoc of the Skarn, by custom',
      brief: 'Brannoc of the Skarn hunts at first light and has asked the king to ride with him, as the custom is. He uses no titles and about ten words a day. There is a great stag in Hart\'s Hollow that has made fools of three hunts. He will be watching how the king rides, and saying nothing about it.',
      objective: { type: 'hunt', text: 'Bring down the great stag before it leaves the Hollow. It runs, then it tires.', secs: 110 }, reward: { approval: 4, gold: 15, renown: 4, xp: 28 },
      success: 'Brannoc looked at the stag, and then at the king, and said "Clean." From him that is a long speech, and it will be repeated in the hills.', failure: 'The stag was last seen going over the ridge with its dignity intact. Brannoc said "Good beast," and nothing else all the way home.', gentle: true,
      enc: [{ at: 'far', aggro: 9, awake: true, goal: true, units: [['stag', 1, { boss: 'The great stag' }]] }] },
    /* ---- week two: the League's men are seen ---- */
    { id: 'tally-at-thornby', title: 'The Tally Comes to Thornby', zone: 'hamlet', day: 9, days: 4, fac: 'drossen', from: 'A boy from Thornby, who ran all night',
      brief: 'Men in grey came to Thornby with a clerk and a ledger. They counted the households, and then they counted the children, and they have three of them by the well, to be taken east as "wards of the League". Thornby is in Harrowmark. The clerk has been told this and has written it down.',
      objective: { type: 'rescue', text: 'Take the children back from the Tally patrol and see them to the west road.', at: 'well', n: 3, child: true, who: 'A child of Thornby', short: 'the children', where: 'by the well', home: 'the west road' }, reward: { approval: 9, gold: 0, renown: 6, xp: 36 },
      success: 'Three children slept in their own beds. The clerk\'s ledger was left in the road with its pages blowing about, and nobody in Thornby picked it up.', failure: 'The king was carried home. The grey men went east before dawn, and three households in Thornby are keeping a candle in the window.',
      enc: [{ at: 'west', aggro: 5, units: [['bandit', 2], ['archer', 1]], bark: 'Halt. This village is under tally.' }, { at: 'green', aggro: 5.6, units: [['shield', 2], ['pike', 2], ['clerk', 1, { boss: 'Clerk of the Tally' }]], bark: 'Note the time. Armed interference.' }],
      ambush: [{ at: 'east', units: [['bandit', 3], ['archer', 1]], bark: 'The wards! Recover the wards!' }] },
    { id: 'saltmere-ford', title: 'Sea-Green at the Ford', zone: 'ford', sky: 'rain', day: 10, days: 4, fac: 'salt', from: 'Ser Corwin Hale, who counted them',
      brief: 'A company of Saltmere crossbows has taken the ford in the rain. Mercenaries: somebody is paying them, and it is not us. Ser Corwin observes that a crossbow takes a long count to span, and that it would be as well to arrive between counts.',
      objective: { type: 'clear', text: 'Break the Saltmere company holding the ford.' }, reward: { approval: 5, gold: 40, renown: 5, xp: 36 },
      success: 'The Saltmere captain\'s purse was full of coin struck in Drossen. The treasury has kept the coin and the council has kept the purse, as evidence.', failure: 'The king was carried home wet. The mercenaries have sent a bill for the bolts.',
      enc: [{ at: 'bank', aggro: 5.5, goal: true, units: [['bandit', 2], ['xbow', 2]], bark: 'Span! Span, damn you!' }, { at: 'east', aggro: 6.5, goal: true, units: [['shield', 2], ['xbow', 3], ['brute', 1, { boss: 'Captain Merrow' }]], bark: 'Earn your pay, lads!' }] },
    { id: 'night-watch', title: 'The Broken Watch', zone: 'moor', sky: 'night', day: 11, days: 4, with: ['bryn'], startAt: 'camp', fac: 'skarn', from: 'Ser Bryn Oakes, who would rather it were not the king',
      brief: 'The Skarn mean to cross Harrow Moor in the dark and be among the farms by morning. Two men at the old watchtower with a fire lit could hold them until the garrison comes up. Ser Bryn has chosen himself. The king has chosen the other one.',
      objective: { type: 'hold', text: 'Keep the fire and hold the Broken Watch with Ser Bryn until the garrison comes up.', at: 'camp', secs: 80, lit: 'fire', from: ['west', 'east', 'north', 'south'], msg: ['The watch-fire is seen', 'Hold until the garrison comes'], hud: 'Hold the Watch' }, reward: { approval: 6, gold: 15, renown: 7, xp: 40 },
      success: 'The garrison came up over the moor in the dark to find two tired men and a great deal of trampled heather. Ser Bryn has been heard to say it was "done properly", and will not be drawn further.', failure: 'The king was carried off the moor by the garrison, who arrived, as garrisons do, shortly afterwards.',
      waves: [[['axe', 3]], [['axe', 3], ['archer', 1]], [['axe', 4], ['archer', 1]], [['axe', 3], ['archer', 2], ['brute', 1]], [['axe', 5], ['brute', 1]]] },
    { id: 'quarry-brands', title: 'The Branding Iron', zone: 'quarry', day: 13, days: 4, fac: 'drossen', from: 'A stonecutter\'s wife, at the postern gate',
      brief: 'The League\'s men have set up in Greywall Quarry. Folk who ran from the Tally are penned there, and there is a brazier lit, and an iron in it with the League\'s mark. It is done to runaways so that they may be "returned to good order". The iron is heating now.',
      objective: { type: 'rescue', text: 'Reach the pen before the iron is used, and bring the runaways out of the quarry.', at: 'brand', cage: 'pen', n: 3, who: 'A runaway', short: 'the runaways', where: 'in the pen', home: 'the quarry gate' }, reward: { approval: 8, gold: 5, renown: 7, xp: 42 },
      success: 'Three people walked out of the quarry unmarked. The iron is at the bottom of the quarry pool, and the king put it there himself.', failure: 'The king was carried home. In the quarry the brazier burned on into the evening.',
      enc: [{ at: 'gate', aggro: 5, units: [['bandit', 2], ['xbow', 1]], bark: 'No further. League business.' }, { at: 'brand', aggro: 6, units: [['shield', 2], ['bandit', 2], ['brute', 1, { boss: 'The Marker' }]], bark: 'Hold them down. Finish the count.' }],
      ambush: [{ at: 'crane', units: [['bandit', 3], ['xbow', 1]], bark: 'Runaways! Close the gate!' }] },
    { id: 'skarn-bargain', title: 'Hill-Law', zone: 'moor', day: 14, days: 4, solo: true, fac: 'skarn', from: 'Garran Stonehand, chief of the Upper Sept, by a very small messenger',
      brief: 'Garran Stonehand, who leads the Upper Sept of the Skarn and did not want to come down the hill at all, offers hill-law: chief against chief at the Broken Watch, and the loser\'s people go home. His messenger is nine years old and carried the challenge on a stick. The king has accepted, and has sent the messenger back with a honey cake.',
      objective: { type: 'duel', text: 'Fight Garran Stonehand at the Broken Watch, alone. He will yield when he is beaten.' }, reward: { approval: 6, gold: 20, renown: 8, xp: 44 },
      success: 'Garran yielded, laughed, and took his people back up into the hills as he had sworn. He has sent word that the honey cake was noted.', failure: 'The king yielded under hill-law, and the Skarn have the moor until spring. Garran sent him home on his own shield, carefully.', gentle: true,
      enc: [{ at: 'camp', aggro: 8, goal: true, units: [['champion', 1, { boss: 'Garran Stonehand', scale: 1.25, hpx: 1.05 }]], bark: 'Come, little king. Hill-law.' }] },
    { id: 'thornby-burning', title: 'Thornby Burning', zone: 'hamlet', sky: 'dusk', day: 15, days: 4, startAt: 'green', fac: 'drossen', from: 'The beacon at Thornby',
      brief: 'The grey men have come back to Thornby with torches. A village that hides its children from the Tally is struck from the ledger, and what is struck from the ledger is burned. There are four houses and not many minutes.',
      objective: { type: 'defend', text: 'Cut down the torch-bearers before they fire the houses. Stand by a burning house to beat the flames out. Lose two and Thornby is gone.', houses: ['h1', 'h2', 'h3', 'h4'], lose: 2, from: ['east', 'west', 'south'], place: 'Thornby' }, reward: { approval: 10, gold: 10, renown: 7, xp: 46 },
      success: 'Thornby stands. There is soot on every wall and the well is half empty, and the whole village came out to the road to watch the king ride home.', failure: 'Thornby burned. The people are on the road to Underwall with what they could carry, and the king has opened the keep\'s lower hall to them.', gentle: true,
      waves: [{ units: [['bandit', 2, { torch: true }], ['bandit', 1]], bark: 'Strike it from the ledger.' }, { units: [['bandit', 3, { torch: true }], ['archer', 1]] }, { units: [['bandit', 3, { torch: true }], ['shield', 2]] }, { units: [['bandit', 3, { torch: true }], ['shield', 1], ['brute', 1, { boss: 'Sergeant of the Tally' }]], bark: 'Every roof. Those are the orders.' }] },
    /* ---- week three ---- */
    { id: 'princes-first-ride', title: 'The Prince\'s First Ride', zone: 'orchard', day: 16, days: 5, prince: 1, from: 'Prince Tam, at breakfast, at length',
      brief: 'Prince Tam is eleven and has a pony, a wooden sword and a list of reasons. The orchard road to Appleby is as safe as anywhere in Harrowmark: a ride, some apples, home by supper. Ser Wat has been asked along and has polished the big shield.',
      objective: { type: 'clear', text: 'Ride out to Appleby with Prince Tam. Deal with anything that turns up. The prince must not fall.' }, reward: { approval: 6, gold: 5, renown: 3, xp: 34 },
      success: 'The prince rode home through Underwall with his wooden sword across his saddle and a notch in it that he will show to anyone. He was asleep before the soup. Spirits in the keep are high.', failure: 'Prince Tam was carried home, unhurt and absolutely furious. He has been promised another ride. He has made the king say it twice.', gentle: true,
      enc: [{ at: 'trees', aggro: 5, goal: true, units: [['hog', 2]] }, { at: 'yard', aggro: 5.4, goal: true, units: [['bandit', 3, { hpx: 0.75 }]], bark: 'Apples and purses! ...is that a pony?' }] },
    { id: 'fen-column', title: 'The Fen Road', zone: 'fen', day: 17, days: 4, fac: 'drossen', from: 'The warden of the eastern fens',
      brief: 'Families from the border villages are coming west along the fen causeway with what they can carry. The League counts them as its own and has sent a patrol to turn them round. The causeway is narrow and the mist is thick, and they walk slowly.',
      objective: { type: 'escort', text: 'Bring the families along the causeway to the far end. They stop when they are afraid.', to: 'east', who: 'folk', name: 'The families' }, reward: { approval: 9, gold: 0, renown: 6, xp: 48 },
      success: 'Forty-one people came out of the fen into Harrowmark. The warden counted them twice, out loud, because he liked the sound of it.', failure: 'The column broke and scattered into the fen. The warden\'s boats are out looking, and will be all night.', gentle: true,
      enc: [{ at: 'isle', aggro: 4.6, units: [['bandit', 3], ['xbow', 1]], bark: 'Turn them about. They are counted.' }], ambushAt: [{ wp: 4, at: 'north', units: [['shield', 2], ['bandit', 2]], bark: 'In the League\'s name, halt!' }, { wp: 5, at: 'east', units: [['bandit', 3], ['xbow', 2]] }] },
    { id: 'bear-at-mill', title: 'The Miller\'s New Tenant', zone: 'ford', sky: 'dawn', day: 18, days: 4, from: 'Wat Millward, miller, from up a tree',
      brief: 'A bear has come down for the grain and has moved into the mill. The miller reports that it has eaten a week\'s flour, sat on the cat, and is now asleep against the door. He adds that it is a very large bear and that he is not exaggerating this time.',
      objective: { type: 'leader', text: 'Kill the bear at Miller\'s Ford. It rears before it charges.' }, reward: { approval: 5, gold: 20, renown: 6, xp: 44 },
      success: 'The mill is grinding again. The cat has been found, flattened in spirit only. The bearskin is in the great hall, where the prince has claimed it.', failure: 'The king was carried home. The bear has finished the flour and started on the oats.',
      enc: [{ at: 'bank', aggro: 4.6, units: [['wolf', 3]] }, { at: 'east', aggro: 6, goal: true, units: [['bear', 1, { boss: 'The bear of Miller\'s Ford' }]] }] },
    { id: 'granary', title: 'The Granary at Appleby', zone: 'orchard', sky: 'night', day: 19, days: 4, startAt: 'yard', fac: 'drossen', from: 'Goodwife Annet, by lantern',
      brief: 'The harvest of the whole vale is in the barn at Appleby. The League has decided that grain it cannot count shall not be eaten, and its torchmen are in the orchard now. If the barn burns, the vale goes hungry by midwinter.',
      objective: { type: 'defend', text: 'Keep the torches from the barn and the farmhouse. Stand by a fire to beat it out. Lose either and the harvest is gone.', houses: ['h1', 'h2'], lose: 1, from: ['west', 'rows', 'south'], place: 'Appleby', burn: 20 }, reward: { approval: 9, gold: 20, renown: 6, xp: 50 },
      success: 'The barn stands, and the vale will eat this winter. Goodwife Annet has put the king\'s name on the first loaf, in dough, and it has come out looking like a small dog.', failure: 'The harvest burned. The council has opened the keep\'s own stores, and it will be a thin winter in Harrow Keep, by the king\'s order.', gentle: true,
      waves: [{ units: [['bandit', 2, { torch: true }], ['bandit', 2]], bark: 'Uncounted grain. Burn it.' }, { units: [['bandit', 3, { torch: true }], ['xbow', 1]] }, { units: [['bandit', 2, { torch: true }], ['shield', 2], ['xbow', 1]] }, { units: [['bandit', 4, { torch: true }], ['shield', 2], ['brute', 1]], bark: 'All of you! The barn!' }] },
    { id: 'league-champion', title: 'The Champion of the League', zone: 'ring', sky: 'dusk', day: 20, days: 4, solo: true, fac: 'drossen', from: 'A herald in grey, under a flag of truce',
      brief: 'Drossen proposes that the border be settled "in the orderly manner": its champion against Harrowmark\'s, on the tourney green, before witnesses. Its champion is Captain Varn Holt, who has never smiled. Harrowmark\'s champion, the herald is informed, is the king.',
      objective: { type: 'duel', text: 'Fight Captain Varn Holt on the green. He does not yield early.' }, reward: { approval: 8, gold: 30, renown: 10, xp: 54 },
      success: 'Captain Holt yielded, saluted, and left without a word. The grey herald wrote something down. Underwall, which had been very quiet, was not quiet afterwards.', failure: 'The king yielded. The herald wrote it down. Drossen has taken three border farms "as agreed", and the king has gone to see each family himself.', gentle: true,
      enc: [{ at: 'east', aggro: 9, goal: true, units: [['champion', 1, { boss: 'Captain Varn Holt', hpx: 1.2, shield: true }]], bark: 'Begin.' }] },
    { id: 'hollow-ambush', title: 'An Invitation to the Hollow', zone: 'hollow', sky: 'dusk', day: 21, days: 4, startAt: 'glade', fac: 'salt', from: 'A letter, unsigned, in a good hand',
      brief: 'A letter asks the king to come to Hart\'s Hollow at dusk, to hear something to his advantage. Ser Corwin says it is a trap. Ser Bryn says it is obviously a trap. Ser Isolde says it is a trap and asks when they leave.',
      objective: { type: 'ambush', text: 'It is a trap. Break it.', from: ['west', 'east', 'north', 'south', 'ne'] }, reward: { approval: 5, gold: 45, renown: 7, xp: 52 },
      success: 'The Saltmere men who were to collect the bounty have been collected instead. The letter is on the council table. Somebody at court writes a good hand.', failure: 'The king was carried home from the Hollow. Whoever wrote the letter will be writing another.',
      waves: [{ units: [['bandit', 3], ['xbow', 2]], bark: 'There he is. Ten crowns a man!' }, { units: [['shield', 2], ['xbow', 2]], from: 'east' }, { units: [['bandit', 4], ['xbow', 1]], from: 'north' }, { units: [['shield', 2], ['bandit', 2], ['brute', 1, { boss: 'Captain Sable' }]], from: 'west', bark: 'Do I have to do everything myself?' }] },
    { id: 'snow-on-greywall', title: 'Snow on Greywall', zone: 'pass', sky: 'snow', day: 22, days: 4, fac: 'drossen', from: 'The drovers of the Rest',
      brief: 'First snow, and with it a party in grey: a surveyor of the League with chains and stakes, measuring Greywall Pass for a road, and a guard to see he is not disturbed. Roads are built for armies. The drovers have been pulling the stakes out at night; that will not serve for long.',
      objective: { type: 'leader', text: 'Climb the pass and stop the League\'s surveyor and his captain.' }, reward: { approval: 6, gold: 30, renown: 7, xp: 54 },
      success: 'The chains and the stakes are in the tarn. The drovers have the surveyor\'s map over their bar, upside down, as a decoration.', failure: 'The king was carried down through the snow. By the thaw there will be a line of grey stakes all the way to the plateau.',
      enc: [{ at: 'fold', aggro: 5, units: [['bandit', 2], ['xbow', 2]], bark: 'This pass is under survey!' }, { at: 'plateau', aggro: 6, goal: true, units: [['shield', 3], ['xbow', 2], ['brute', 1, { boss: 'Captain of the Survey' }], ['clerk', 1]], bark: 'Protect the instruments!' }] },
    { id: 'the-prince-and-the-boar', title: 'The Prince and the Boar', zone: 'hollow', day: 23, days: 5, prince: 2, lastBlow: true, from: 'Prince Tam, who has been practising',
      brief: 'There is a boar in Hart\'s Hollow that has put two foresters up trees. Prince Tam has a real sword now, a short one, and has been at the pells with Ser Wat every morning for a week. He asks to come. He does not ask at length. That is how the king knows he is ready.',
      objective: { type: 'leader', text: 'Hunt the boar of the Hollow with the prince. Wear it down, then stand back and let him finish it. He must not fall.' }, reward: { approval: 7, gold: 10, renown: 6, xp: 50 }, bonus: { approval: 3, renown: 3, xp: 20 },
      success: 'The boar is dead and the prince is whole.', successBonus: 'The prince struck the last blow himself, with both hands and his eyes open. He did not cheer. He cleaned the blade the way Ser Wat showed him, and then he cheered. The whole keep is drinking his health.',
      successPlain: 'The king finished it. Prince Tam says that is fair, and that he will have the next one, and has gone to tell Ser Wat every detail twice.', failure: 'Prince Tam was carried home with a bruise the shape of a boar and a great deal to say about it. He will be at the pells again tomorrow.', gentle: true,
      enc: [{ at: 'glade', aggro: 4.8, units: [['hog', 3]] }, { at: 'far', aggro: 5.6, goal: true, units: [['boar', 1, { boss: 'The boar of the Hollow' }], ['hog', 1]] }] },
    /* ---- week four: the grey line comes closer ---- */
    { id: 'tally-ledger', title: 'The Ledger', zone: 'quarry', sky: 'night', day: 24, days: 4, fac: 'drossen', from: 'Osbert Pell, collector of taxes, of all people',
      brief: 'The Tally keeps a ledger: every child it has taken, and where each was sent. It is in the clerk\'s strongbox in the quarry camp. Pell, who knows what a ledger is worth, has asked for it in a voice nobody at court had heard him use before.',
      objective: { type: 'fetch', text: 'Take the Tally\'s ledger from the clerk\'s chest by the pen and carry it out of the quarry.', at: 'pen', what: 'the ledger', short: 'ledger', where: 'the clerk\'s chest' }, reward: { approval: 8, gold: 10, renown: 7, xp: 54 },
      success: 'The ledger is in the keep. Two hundred and six names, each with a place beside it. Pell has not slept; he is copying it out, so that there will be two.', failure: 'The king was carried home, and the ledger went east under guard. Pell has started a ledger of his own, from memory and from mothers.',
      enc: [{ at: 'gate', aggro: 5, units: [['shield', 2], ['xbow', 1]], bark: 'Who goes? Stand in the light!' }, { at: 'brand', aggro: 6, units: [['shield', 2], ['bandit', 2], ['xbow', 2], ['clerk', 1, { boss: 'Senior Clerk of the Tally' }]], bark: 'The strongbox! Guard the strongbox!' }],
      ambush: [{ at: 'floor', units: [['bandit', 3], ['xbow', 1]], bark: 'He has the ledger!' }, { at: 'gate', units: [['shield', 2], ['brute', 1]] }] },
    { id: 'wards-road', title: 'The Wards\' Road', zone: 'fen', sky: 'dawn', day: 25, days: 4, fac: 'drossen', from: 'The ledger',
      brief: 'The ledger says a party of wards goes east by the fen causeway at dawn: four children, on foot, roped together "for their safety". After the causeway comes the border, and after the border the ledger has only numbers.',
      objective: { type: 'rescue', text: 'Stop the Tally on the causeway, cut the children loose and bring them back west.', at: 'isle', n: 4, child: true, who: 'A ward of the League', short: 'the children', where: 'on the island', home: 'the western end' }, reward: { approval: 10, gold: 0, renown: 8, xp: 56 },
      success: 'Four children walked back into Harrowmark holding the rope themselves, because the smallest would not let go of it. Their names have been crossed out of the ledger, by the king, in ink.', failure: 'The king was carried back along the causeway. Four numbers in the ledger have no names beside them now.',
      enc: [{ at: 'mid1', aggro: 4.6, units: [['shield', 2], ['xbow', 1]], bark: 'The causeway is closed.' }, { at: 'isle', aggro: 5.2, units: [['shield', 2], ['bandit', 2], ['xbow', 2], ['brute', 1, { boss: 'Warder of the Column' }]], bark: 'Keep the wards moving!' }],
      ambush: [{ at: 'mid2', units: [['bandit', 3], ['xbow', 2]], bark: 'After them! They are counted!' }] },
    { id: 'back-to-back', title: 'Back to Back', zone: 'hollow', sky: 'night', day: 26, days: 4, with: ['isolde'], startAt: 'glade', fac: 'drossen', from: 'Ser Isolde Marrin, slightly out of breath',
      brief: 'Ser Isolde followed a League patrol into Hart\'s Hollow, which was brave, and was noticed, which was Isolde. She has lit a fire so the garrison can find her. So can everyone else. The king can reach her before they do; the garrison cannot.',
      objective: { type: 'hold', text: 'Stand with Ser Isolde by the fire until the garrison finds you.', at: 'glade', secs: 85, lit: 'fire', from: ['west', 'east', 'north', 'south', 'ne'], msg: ['They have seen the fire', 'Hold until the garrison comes'], hud: 'Hold the Hollow' }, reward: { approval: 6, gold: 20, renown: 8, xp: 56 },
      success: 'The garrison found two people, one fire and a remarkable number of grey cloaks. Ser Isolde has promised to be more careful, and looked as if she meant it for nearly a minute.', failure: 'The king was carried home, by Ser Isolde, who has not said a word since and is the first on the drill ground every morning.',
      waves: [[['bandit', 3], ['xbow', 1]], [['shield', 2], ['bandit', 2]], [['bandit', 3], ['xbow', 2]], [['shield', 3], ['xbow', 1], ['brute', 1]], [['bandit', 4], ['shield', 2], ['xbow', 2]]] },
    { id: 'seized-grain', title: 'What the Workings Hold', zone: 'mine', day: 27, days: 4, fac: 'drossen', from: 'Gilda Marsh, charcoal burner',
      brief: 'The League has been storing something in the Old Workings, under guard, by the cartload. Gilda Marsh went and looked, because nobody tells a charcoal burner where she may walk. It is grain: seized from the border farms, stacked to the roof of the barrow hall, while the farms go short.',
      objective: { type: 'clear', text: 'Clear the League\'s guard from the gallery and the barrow hall.' }, reward: { approval: 8, gold: 50, renown: 7, xp: 56 },
      success: 'The grain is going home, a cartload at a time, with the charcoal burners driving. Gilda Marsh has kept one grey cloak, which she says is very good for carrying charcoal.', failure: 'The king was carried out of the Workings. The carts are still going in, and none are coming out.',
      enc: [{ at: 'gallery', aggro: 5.4, goal: true, units: [['shield', 2], ['bandit', 2], ['xbow', 2]], bark: 'Seal the gallery!' }, { at: 'hall', aggro: 6, goal: true, units: [['shield', 3], ['xbow', 2], ['bandit', 2], ['brute', 1, { boss: 'Quartermaster Dunn' }]], bark: 'Not one sack leaves!' }] },
    { id: 'thornby-stands', title: 'Thornby Stands', zone: 'hamlet', sky: 'rain', day: 28, days: 4, startAt: 'green', fac: 'drossen', from: 'The people of Thornby, who are not leaving',
      brief: 'The League is coming to Thornby a third time, in strength, to make an example. Thornby has sent word that it has sharpened its hayforks and would be glad of the king, if he is passing. It is raining, which will help with the roofs and nothing else.',
      objective: { type: 'defend', text: 'Hold Thornby. Stop the torches, beat out the fires. Lose two houses and the village is gone.', houses: ['h1', 'h2', 'h3', 'h4'], lose: 2, from: ['east', 'west', 'south'], place: 'Thornby', burn: 22 }, reward: { approval: 12, gold: 20, renown: 9, xp: 60 },
      success: 'Thornby stands, a third time. The League\'s captain left his banner in the mud of the green, and the children of Thornby have hung it on the well, upside down.', failure: 'Thornby is gone. Its people marched to Underwall in the rain, in good order, with their hayforks, and asked where they were to enlist.', gentle: true,
      waves: [{ units: [['bandit', 3, { torch: true }], ['shield', 2]], bark: 'By order of the League: every roof.' }, { units: [['bandit', 3, { torch: true }], ['xbow', 2]] }, { units: [['bandit', 4, { torch: true }], ['shield', 2], ['xbow', 1]] }, { units: [['bandit', 3, { torch: true }], ['shield', 3], ['xbow', 2], ['brute', 1, { boss: 'Captain of the Example' }]], bark: 'Make the example!' }] },
    { id: 'royal-hart', title: 'The Hart in the Snow', zone: 'moor', sky: 'snow', day: 29, days: 3, from: 'The cooks of Harrow Keep',
      brief: 'Tomorrow the king rides to the border and the keep means to send him off fed. The cooks want venison and there is an old twelve-point hart on Harrow Moor. It is a clear cold morning, the snow is fresh, and for an hour nobody needs anything from the king except his aim.',
      objective: { type: 'hunt', text: 'Bring down the old hart on the moor before it is over the hill.', secs: 100 }, reward: { approval: 4, gold: 10, renown: 4, xp: 40 },
      success: 'There was venison, and too much of it, and the whole keep ate in the great hall together. Nobody mentioned Drossen until the pudding.', failure: 'The hart went over the hill. The cooks have done something heroic with mutton, and the king walked back across the snow slowly, on purpose.', gentle: true,
      enc: [{ at: 'east', aggro: 9, awake: true, goal: true, units: [['stag', 1, { boss: 'The old hart', hpx: 1.3 }]] }] },
    { id: 'holt-at-the-ford', title: 'The Line at the Ford', zone: 'ford', sky: 'dusk', day: 30, days: 3, fac: 'drossen', from: 'The council, standing',
      brief: 'The League\'s vanguard is at Miller\'s Ford: grey shields in a line across the water and Commander Ansel Grieve behind them, who signs the Tally\'s orders. If the line holds till morning the army crosses. It is the king\'s ford, and the king\'s river, and he would like them back.',
      objective: { type: 'leader', text: 'Break the shield line at the ford and bring down Commander Grieve.' }, reward: { approval: 10, gold: 60, renown: 12, xp: 60 },
      success: 'The ford is Harrowmark\'s. Commander Grieve\'s orders were found in his saddlebag, signed and counter-signed, and will be read aloud in every village the Tally visited.', failure: 'The king was carried back from the ford. The grey line held. Tomorrow it will have to be broken with an army instead.',
      enc: [{ at: 'bank', aggro: 5.5, units: [['shield', 3], ['xbow', 2]], bark: 'Line! Hold the line!' }, { at: 'east', aggro: 6.5, goal: true, units: [['shield', 3], ['xbow', 3], ['bandit', 2], ['champion', 1, { boss: 'Commander Ansel Grieve', hpx: 1.0, shield: true }]], bark: 'So this is the Soldier King. Note his height.' }] },
  ];
  const OBJ = { steps: 'The errand', clear: 'Clear them out', leader: 'Kill the leader', fetch: 'Fetch and return', rescue: 'Rescue', hold: 'Hold out', duel: 'Single combat', defend: 'Defend', escort: 'Escort', ambush: 'Break the ambush', hunt: 'The hunt', dungeon: 'The ride', burn: 'Burn them' };
  // the old seven, placed in the thirty days
  { const D = { 'bandit-camp': [1, 5, 24], 'millers-daughter': [3, 4, 26], 'shrine-boar': [5, 4, 30], 'grey-pack': [7, 4, 32], 'tax-chest': [10, 4, 38], 'cold-beacon': [12, 4, 42], 'deep-wolves': [15, 4, 44] };
    for (const m of missions) { const d = D[m.id]; if (d) { m.day = d[0]; m.days = d[1]; m.reward.xp = d[2]; } if (m.id === 'cold-beacon') { m.fac = 'drossen'; m.objective.from = ['bridge', 'far']; m.objective.lit = 'beaconTop'; } }
    missions.sort((a, b) => a.day - b.day); }

  /* ================= the story's own rides (docs/DESIGN.md section 9; GameData.MISSION_WHY / MISSION_BRIEF) ================= */
  const GD = () => { try { return typeof GameData !== 'undefined' ? GameData : null; } catch (e) { return null; } };
  { const D = GD(), MB = D && D.MISSION_BRIEF && D.MISSION_BRIEF['wrens-fever'] || {}, L = MB.lines || {}, ln = (k, i, d) => (L[k] && L[k][i]) || d;
    // Day 2, the first ride. Scripted, gentle, in Ser Wat's voice; it cannot really be failed.
    missions.push({ id: 'wrens-fever', title: MB.title || 'Feverwort', zone: MB.zone || 'moor', sky: MB.sky || 'dusk', day: 2, days: 1, with: ['wat'], nofail: true, first: true, from: MB.from || 'Master Reed, physician',
      brief: MB.brief || 'The Princess Wren has the river fever and the willow bark has not held. White feverwort breaks it, picked and steeped the same day. It grows among the stones by the Broken Watch on Harrow Moor. Ser Wat has saddled, and has asked no questions.',
      reward: { approval: 5, gold: 0, renown: 3, xp: 30 }, success: 'The wolves drew off from the fire Hob had lit, and sat down at the edge of the light to think about it. The king and Ser Wat rode home by lantern, at a canter, Ser Wat carrying the linen bag inside his shield arm, "because it bruises".', failure: '',
      next: 'Go up. Master Reed has the kettle on, and there is a stool outside her door with nobody on it now.',
      objective: { type: 'steps', text: MB.text || 'Find Old Hob at the watchtower. Gather the white feverwort from the three stone rings before the light goes. Then ride for home.', light: 260, npc: { hob: { at: [2.4, 53.4], name: 'Old Hob', look: { top: 0x7a6a4a, bot: 0x5a4a34, hair: 0xd8d8d0, hat: 2, hatc: 0x6a5a3a } } }, sheep: [[4.4, 52.9], [5.3, 53.6], [3.7, 53.9]],
        steps: [
          { hud: 'Walk up the track: hold a finger on the ground', at: [-8, 57], r: 1.6, mark: true, say: [['wat', 'Hold a finger on the ground ahead, Your Grace, and you will walk to it. Lift it, and you stop. I shall be one pace behind. I have counted the pace.', 0.6], ['king', ln('king', 0, 'A hatful, Reed said. I do not know how large his hat is. Fill the bag.'), 5.2]] },
          { hud: 'Find Old Hob at the watchtower', at: 'hob', r: 1.7, mark: true, say: [['wat', ln('wat', 0, 'I have a sister, Your Grace. She had it at seven. She is forty now, and very loud. I thought that you might like to know.'), 0.5]] },
          { hud: 'Gather the feverwort: stand in the stone ring', at: [-2.8, 54.3], r: 1.0, hold: 2.2, plant: 0, mark: true, say: [['king', ln('king', 1, 'Hob. Which is it? Show me the leaf. I shall not get this wrong.'), 0.2], ['hob', ln('hob', 0, 'The white one, sire, with the leaf like a saw. Not the yellow. The yellow\'s for cows.'), 3.6], ['wat', 'The nearest ring first, Your Grace. Stand in it and pick. I shall watch the other three directions.', 7.4]] },
          { hud: 'Wolves: drive them off', spawn: { at: 'south', units: [['wolf', 2]] }, kill: true, weapon: true, say: [['hob', ln('hob', 1, 'For the little maid as reads? Take all of it. Take the whole moor.'), 0.3], ['wat', ln('wat', 1, 'It is only wolves. I shall stand here. They can go round.'), 3.4]] },
          { hud: 'Gather from the second ring', at: [4.8, 58.0], r: 1.0, hold: 2.2, plant: 1, mark: true, say: [['wat', 'That was well done, Your Grace. The second ring is by the track. I shall walk on the wolf side.', 0.4]] },
          { hud: 'The third ring, out on the moor', at: [11.4, 57.6], r: 1.0, hold: 2.4, plant: 2, mark: true, near: 4.2, spawn2: { at: 'east', units: [['wolf', 4]] }, say: [['king', ln('king', 2, 'Wat: the horses. If we lose the horses we have lost the evening, and I have not got an evening to lose.'), 0.4], ['wat', 'The horses are behind me, Your Grace. So is everything else that matters. Pick.', 4.2]] },
          { hud: 'The bag is full: back to Hob\'s fire', at: 'fire', r: 2.2, mark: true, fire: true, spawn: { at: 'east', units: [['alpha', 1, { boss: 'The old dog-wolf', hpx: 0.55 }], ['wolf', 2]] }, say: [['hob', ln('hob', 2, 'I\'ll light the fire. They don\'t love a fire. You pick, I\'ll shout.'), 0.2], ['wat', ln('wat', 2, 'I have put the bag inside my shield. Master Thistlewood said that it bruises.'), 3.8]] },
        ] } });
    // Day 11: the men who stopped digging (court case `survey`)
    missions.push({ id: 'survey-party', title: 'The Survey Party', zone: 'mine', day: 11, days: 3, quiet: true, from: 'Edith Colley, of the mine cottages, for the wives of the survey party',
      why: { asks: 'Edith Colley, of the mine cottages, for the wives of the survey party', why: 'Six men went into the Old Workings a fortnight ago to survey the lower gallery for the Crown, with food for five days. Nobody has come out, and nobody may go in to look without the Crown\'s leave. The king has given it, and is going down himself.',
        after: { success: 'All six walked out when they were told to, and ate, and went home. They had stopped digging on the third day. Asked one at a time, each says only that it seemed best.', fail: 'Ser Bryn went down afterwards with rope and miners, and brought them up. They had stopped digging on the third day. None of them will say why.' } },
      brief: 'The Old Workings are the Crown\'s, and so are the men in them. Wild dogs have been heard in the upper gallery since the smugglers were turned out. The lower level is where the survey was going. Take a lamp.',
      objective: { type: 'rescue', text: 'Go down through the gallery to the barrow hall, find the survey party, and walk them out to daylight.', at: 'hallBack', cage: 'hallBack', n: 3, who: 'A surveyor', short: 'the survey party', where: 'in the lower hall', home: 'daylight', line: ['It seemed best to stop, Your Grace.', 'We sat down. I could not tell you why. It seemed best.'], calm: true }, reward: { approval: 5, gold: 0, renown: 4, xp: 38 },
      success: 'The lamps were still burning. The men were sitting by their tools with food in their packs, and stood up when the king spoke, as if they had been waiting to be asked.', failure: 'The king was brought up out of the Workings by his own escort. The men are still below.',
      enc: [{ at: 'gallery', aggro: 5, units: [['wolf', 4]] }, { at: 'bridge', aggro: 4.6, units: [['wolf', 2], ['alpha', 1, { boss: 'The gallery dog', hpx: 0.6 }]] }] });
    // Day 18: twenty men in ranks, cutting a cottar's hay, with a receipt (court case `foragers`)
    missions.push({ id: 'foragers', title: 'A Receipt for Hay', zone: 'orchard', day: 18, days: 3, fac: 'drossen', from: 'Wulf Garth, cottar',
      why: { asks: 'Wulf Garth, cottar, who once registered a complaint against the weather', why: 'A Drossen foraging party came to his farm at first light with two wagons. They have cut his hay and are cutting his neighbour\'s, in ranks, with a serjeant calling the stroke, and they gave him a receipt. The Host marches in three days and its horses eat that hay. The king is going to return the receipt.',
        after: { success: 'Both wagons came back, with the hay, and a stroke-whistle that Ser Corwin has taken a liking to. Wulf Garth has the receipt nailed over his door, endorsed in the king\'s hand: "Refused."', fail: 'The wagons went east full. Wulf Garth kept the receipt. He says that it is the only thing Drossen ever gave him, and he means to present it.' } },
      brief: 'They are orderly about it. A line of scythes, a line of pikes to guard the scythes, and a serjeant with a whistle. Ser Corwin observes that he could not have drawn up a better target if he had been asked.',
      objective: { type: 'leader', text: 'Break the guard on the hay field and stop the serjeant who calls the stroke.' }, reward: { approval: 7, gold: 20, renown: 6, xp: 48 },
      success: 'The whistle stopped in the middle of a stroke. Twenty men in grey stood in a half-cut field with nobody to tell them what came next, and then, in good order, they went home.', failure: 'The king was carried off the hay field. The whistle did not miss a stroke.',
      enc: [{ at: 'trees', aggro: 5.4, units: [['pike', 2], ['bandit', 2], ['xbow', 1]], bark: 'Halt. This field is requisitioned. You will be given a receipt.' }, { at: 'yard', aggro: 6, goal: true, units: [['pike', 3], ['shield', 2], ['xbow', 2], ['champion', 1, { boss: 'Serjeant Mott', hpx: 0.7 }]], bark: 'Guard, face! Mowers, carry on!' }] });
    // Day 24: where the stone lay (court case `stone`; a seed and nothing more)
    missions.push({ id: 'strange-stone', title: 'Where It Lay', zone: 'mine', day: 24, days: 3, quiet: true, from: 'Brother Tam Oswin, librarian',
      why: { asks: 'Brother Tam Oswin, librarian, with something in a box', why: 'A grey stone the size of a loaf came up from the lower gallery of the Old Workings. It is warm, and has stayed warm, and when he carried it past the armoury the pikes in the rack leaned toward it. He asks that somebody look at the place where it lay. The king would rather look at a thing himself than be told about it.',
        after: { success: 'The king came up into daylight and stood for a while with his hand flat on his sword hilt. He has told Brother Oswin what he saw, which was nothing, and how the place felt, which he could not put a word to.', fail: 'The king came up early. He has told Brother Oswin only that the lamp would not burn straight.' } },
      brief: 'There is nothing down there to fight: the dogs are gone and the League has been turned out. It is a walk in the dark to the place where six men once sat down and stopped digging. Ser Bryn does not like it, and has nothing to put after that.',
      objective: { type: 'steps', text: 'Go down to the lower hall and find the place where the stone lay. Then come back up.',
        steps: [
          { hud: 'Go down through the gallery', at: 'gallery', r: 2.0, mark: true, say: [['party', 'The picks are still on the wall, Your Grace. They are all hanging a little crooked. The same way.', 1.2]] },
          { hud: 'Cross to the lower hall', at: 'hall', r: 2.2, mark: true, say: [['king', 'This is where they sat. Six men, with food in their packs.', 0.3], ['party', 'My buckle is pulling, Your Grace. Toward the back of the hall. I mention it.', 4]] },
          { hud: 'Look at the place where it lay', at: 'tomb', r: 2.0, hold: 3, look: true, mark: true, say: [['king', 'A hollow, about the size of a loaf. The rock round it is warm.', 0.3]] },
          { hud: 'Come back up to daylight', at: 'exit', r: 1.7, mark: true, say: [['king', 'My sword is leaning in the scabbard. Toward the wall. We are going up.', 0.3], ['party', 'Yes, Your Grace. I should like that very much.', 4]] },
        ] }, reward: { approval: 2, gold: 0, renown: 4, xp: 40 },
      success: 'Nothing moved in the Old Workings, and nothing spoke. The lamp flame leaned a little toward the back wall all the way down, and stood up straight again at the adit.', failure: '' });
    // Day 12: two of six (docs/WRITING.md 2.4; the stretches are in adv_rides.js)
    missions.push({ id: 'burn-the-engines', title: 'Two of Six', zone: 'saltgate', sky: 'dusk', day: 12, days: 1, fac: 'salt', from: 'Ser Corwin Hale, who followed the ruts, and has for once no remark',
      brief: 'Six stone-throwers stand hub to hub in Hart\'s Hollow on Saltmere wagons, two days from the walls at an ox\'s pace. Every one burned on the road tonight is one fewer over the nursery. Garrick has doubled the pots.',
      objective: { type: 'dungeon', text: 'Get past the Saltmere pickets, burn two of the six engines, take the range table from the engineer\'s tent, and get out by the stream.' }, reward: { approval: 8, gold: 10, renown: 8, xp: 50 },
      success: 'Two engines burned on their wagons. Four will reach the walls. The range table is on the council table, face up.', failure: 'One engine burned. Five will reach the walls. The king was carried out along the stream.',
      enc: [{ at: 'mid', aggro: 5.5, goal: true, units: [['xbow', 2], ['bandit', 2]] }] });
    // Day 30: as far as the stones (nothing to fight)
    missions.push({ id: 'wards-home', title: 'As Far as the Stones', zone: 'fen', sky: 'clear', day: 30, days: 1, quiet: true, peace: true, cart: { name: 'Maren Dowe\'s cart' }, from: 'Maren Dowe, who has asked for nothing but to be heard, and asks one thing now',
      brief: 'Maren Dowe goes home to Fenwick with Tib and Annot and a loom the weavers gave her. She asks the king to ride beside the cart as far as the border stones, where the Treaty of the Reeds was let lapse. It only wants a king to say it again, aloud, at the stone.',
      objective: { type: 'dungeon', text: 'Ride beside the cart to the border stones. There is nothing to fight.' }, reward: { approval: 6, gold: 0, renown: 4, xp: 30 },
      success: 'Two children went home to Fenwick with their names and without their numbers. The Treaty of the Reeds is in force again: said aloud, at the stone, in a wind, and written down afterwards by a princess of nine.', failure: '',
      enc: [] });
    // the story's dates: a ride is offered on the day the court (or the roll) raises it; nothing martial after the war ends on day 28
    const DAY = { 'wrens-fever': [2, 1], 'orchard-boar': [3, 4], 'fold-wolves': [3, 4], 'bandit-camp': [4, 4], 'ford-toll': [4, 3], 'grey-pack': [5, 4], 'night-watch': [5, 2], 'skarn-bargain': [6, 1], 'wool-cart': [8, 4], 'shrine-boar': [9, 4], 'tally-at-thornby': [9, 3], 'matter-of-honour': [10, 4], 'tax-chest': [10, 4],
      'survey-party': [11, 3], 'saltmere-ford': [12, 2], 'quarry-brands': [13, 4], 'thanes-hunt': [15, 4], 'thornby-burning': [15, 3], 'deep-wolves': [15, 4], 'princes-first-ride': [16, 4], 'fen-column': [17, 4], 'foragers': [18, 3], 'bear-at-mill': [18, 3], 'cold-beacon': [19, 2], 'granary': [19, 2], 'league-champion': [20, 1],
      'snow-on-greywall': [22, 4], 'hollow-ambush': [22, 4], 'the-prince-and-the-boar': [23, 4], 'strange-stone': [24, 3], 'tally-ledger': [24, 3], 'millers-daughter': [25, 3], 'wards-road': [25, 3], 'back-to-back': [26, 2], 'seized-grain': [26, 2], 'thornby-stands': [27, 1], 'holt-at-the-ford': [27, 1], 'royal-hart': [29, 3], 'burn-the-engines': [12, 1], 'wards-home': [30, 1] };
    for (const m of missions) { const d = DAY[m.id]; if (d) { m.day = d[0]; m.days = d[1]; } if (!m.reward.xp) m.reward.xp = 24; }
    for (const id of ['orchard-boar', 'wool-cart', 'royal-hart']) missions.find(m => m.id === id).quiet = true; missions.find(m => m.id === 'wards-home').peace = true;
    { const h = missions.find(m => m.id === 'royal-hart'); h.peace = true; h.brief = 'There is an old twelve-point hart on Harrow Moor, and the cooks have decided that the king is to be fed properly. For one clear, cold hour nobody needs anything of him except his aim. He may also simply watch it go over the hill. Nobody will mind.'; h.from = 'The cooks of Harrow Keep'; }
    missions.sort((a, b) => a.day - b.day || (a.first ? -1 : 0)); }
  // who asks, why now, and what came of it: the story's text if it is loaded, else the mission's own
  function whyOf(m) { const D = GD(), W = D && D.MISSION_WHY; let w = null; if (W) { w = W[m.id]; if (!w && m.alias) for (const a of m.alias) w = w || W[a]; } return w || m.why || null; }

  /* ================= who else is out there ================= */
  // Prince Tam, eleven, heir of Harrowmark: rides a pony, carries a wooden sword (later a short real one), must not fall
  const PRINCE = { name: 'Prince Tam', role: 'The heir', plume: 0xe8c84a, seek: 3.6, prince: true,
    spec: { hp: 70, speed: 2.9, poise: 40, r: 0.32, ai: 1, beast: 'pony', bar: 18, blk: 0.45, atk: { wind: 0.4, reach: 1.15, arc: 1.4, dmg: 4, pd: 8, rec: 0.5, cd: 1.5 } },
    spec2: { hp: 100, speed: 3.0, poise: 55, r: 0.32, ai: 1, beast: 'pony', bar: 18, blk: 0.55, atk: { wind: 0.34, reach: 1.2, arc: 1.4, dmg: 9, pd: 12, rec: 0.45, cd: 1.3 } },
    lines: { start: ['I am not frightened. I am just holding the reins tightly.', 'Ser Wat says keep my guard up. I am keeping it VERY up.'], aggro: ['Harrowmark! HARROWMARK! Was that loud enough?', 'I see them, Father! I saw them first!'], kill: ['I got one! I GOT one! Did you see?'],
      hurt: ['Father, behind you!'], down: ['I am NOT hurt. Put me DOWN.'], win: ['Can I tell Ser Wat? I am going to tell Ser Wat.'], blow: ['For Harrowmark! ...I did it. Father, I did it.'], ready: ['I can do it. Father, let me.'] } };
  const ABOUT_TAM = { wat: ['Elbow in, my prince. As we practised. Good.', 'I am standing between the prince and everything, sire. It is going well.'], bryn: ['He holds it like his grandfather did. Do not tell him I said so.', 'Eyes on the prince, sire. I have mine on both of you.'], isolde: ['He is going to be better than me. I give it six years.'], corwin: ['The pony has more sense than the rest of us. I have said so to the pony.'] };
  const KN = id => id === 'tam' ? PRINCE : KNIGHTS[id];
  const FOLK = {
    ambrose: { name: 'Ambrose', follow: true, look: { top: 0x4c4638, bot: 0x3a352c, hair: 0xa4a49c, hat: 0 },
      lines: { start: ['Bread, a flask, a second flask, and bandages I do not intend to need. I shall be at the back, counting.', 'I am not brave, Edric. I have only ever been where you were. Today I shall be slightly behind where you are.'],
        fight: ['I shall stand behind this. It is a good one to stand behind.', 'I make it more of them than us. I mention it only for the ledger.'], clear: ['All accounted for, and nobody short. I have entered it.', 'Edric. Drink something.'],
        turn: ['That is the half of it. I have brought enough for the other half.', 'I have been wrong before. The mule at Harkness, you will recall. But I think this is going well.'], win: ['That is the whole of it. Home, and I shall tell it at dinner with you somewhat taller in it.'], lose: ['Up. Lean on me. I have carried worse, and it complained less.'] } },
    brannoc: { name: 'Brannoc', follow: true, look: { top: 0xc8bfa8, bot: 0x7a6a54, hair: 0xa8502a, hat: 0 },
      lines: { start: ['Edric. The wind is off the hill. Good.'], turn: ['He runs. Then he tires. Like men.'], win: ['Clean. I saw it.'], lose: ['Good beast.'] } },
  };
  const AMB_LAST = 27;      // Ambrose rides on quiet errands until the eve of Vane's Gate, and never after
  const ESC = { cart: { hp: 240, speed: 1.4, poise: 900, r: 0.55, ai: 1, beast: 'cart', bar: 30, blk: 0.001 }, folk: { hp: 200, speed: 1.25, poise: 900, r: 0.55, ai: 1, beast: 'folk', bar: 30, blk: 0.001 } };
  // extra foes, each built on a fighter combat.js already knows how to draw and drive
  const BAT = { wind: 0.5, reach: 1.15, arc: 1.5, dmg: 11, pd: 16, rec: 0.55, cd: 1.5 };
  const EXTRA = {
    shield: { base: 'bandit', spec: { hp: 64, speed: 1.9, poise: 70, r: 0.34, shield: true, atk: BAT } },
    pike: { base: 'bandit', spec: { hp: 56, speed: 1.75, poise: 120, r: 0.32, pike: true, scale: 1, atk: { wind: 0.4, reach: 2.45, arc: 0.45, dmg: 12, pd: 20, rec: 0.75, cd: 1.9 } } },   // the League's drilled line: outreaches a sword, and a spinning one
    axe: { base: 'bandit', spec: { hp: 60, speed: 2.25, poise: 48, r: 0.34, atk: { wind: 0.46, reach: 1.15, arc: 1.6, dmg: 13, pd: 20, rec: 0.55, cd: 1.45 } } },
    xbow: { base: 'archer', spec: { hp: 40, speed: 1.9, poise: 34, r: 0.32, shot: { aim: 1.2, cd: 3.6, dmg: 16 } } },
    clerk: { base: 'bandit', spec: { hp: 30, speed: 1.7, poise: 20, r: 0.3, clerk: true, atk: { wind: 0.6, reach: 1.0, arc: 1.2, dmg: 4, pd: 6, rec: 0.6, cd: 2.2 } } },
    champion: { base: 'bandit', spec: { hp: 230, speed: 2.45, poise: 110, r: 0.36, ai: 1, duel: true, atk: { wind: 0.4, reach: 1.4, arc: 1.6, dmg: 14, pd: 22, rec: 0.45, cd: 1.15 }, charge: { dmg: 19, pd: 34, rec: 0.8 }, run: 3.4 } },
    bear: { base: 'brute', spec: { hp: 290, speed: 1.9, poise: 220, r: 0.55, scale: 1.45, beast: 'bear', ai: 1, bar: 30, atk: { wind: 0.6, reach: 1.5, arc: 2.2, dmg: 21, pd: 40, rec: 0.75, cd: 2.1, heavy: true }, charge: { dmg: 25, pd: 50, rec: 1.3, heavy: true }, run: 4.0 } },
    // a named captain: presses, then a wind-up with a tell (sweep, charge or slam), then stands spent. Dodge the one, punish the other (see captain())
    captain: { base: 'bandit', spec: { hp: 240, speed: 2.35, poise: 140, r: 0.37, ai: 1, cap: true, atk: { wind: 0.42, reach: 1.4, arc: 1.6, dmg: 13, pd: 22, rec: 0.5, cd: 1.3 }, run: 4.4 } },
    // an engineer of the League: keeps his distance and lobs a pot at where the king stands; the ring on the ground is the warning
    sapper: { base: 'archer', spec: { hp: 44, speed: 1.9, poise: 30, r: 0.32, ai: 1, lob: { cd: 4.4, dmg: 15, r: 1.35, fuse: 1.15 } } },
    dog: { base: 'wolf', spec: { hp: 34, speed: 3.7, poise: 26, r: 0.3, beast: 'wolf', coat: 1, ai: 1, bar: 16, atk: { wind: 0.3, reach: 0.95, arc: 1.5, dmg: 8, pd: 12, rec: 0.5, cd: 2.4, lunge: 1.5 } } },
    stag: { base: 'bandit', spec: { hp: 85, speed: 5.0, poise: 40, r: 0.38, scale: 1.2, beast: 'stag', ai: 1, bar: 18 } },
  };
  const FAC = {
    drossen: (p, k) => { p.top = k === 'archer' ? 0x5a5e68 : k === 'brute' ? 0x4a4c56 : 0x6c707a; p.bot = 0x44464e; p.hat = k === 'brute' ? 0 : 3; p.hatc = 0x9a9ea8 & ~1; p.hair = 0x3a3a40; },
    tally: (p) => { p.top = 0x2e2e36; p.bot = 0x2e2e36; p.hat = 0; p.hair = 0x8a8a90; },
    skarn: (p, k) => { p.top = k === 'brute' ? 0xa89e88 : 0xc8bfa8; p.bot = 0x7a6a54; p.hat = 0; p.hair = [0xa8502a, 0xc9783a, 0x6a3a20][(rnd() * 3) | 0]; },
    salt: (p, k) => { p.top = k === 'brute' ? 0x2e7a6e : 0x3a9a8a; p.bot = 0x2e4a4e; p.hat = 2; p.hatc = 0x2e6a62 & ~1; },
  };
  const SKY = {
    dawn: { L: [-0.78, 0.42, 0.46], amb: [0.5, 0.45, 0.56], sun: [1.0, 0.74, 0.52], bg: [64, 46, 58] },
    dusk: { L: [-0.2, 0.86, 0.46], amb: [0.42, 0.38, 0.54], sun: [1.0, 0.6, 0.36], bg: [52, 34, 48] },
    night: { L: [-0.5, 0.6, 0.62], amb: [0.2, 0.25, 0.42], sun: [0.3, 0.37, 0.58], fill: [0.05, 0.06, 0.1], night: true, lamp: 0.95, bg: [8, 10, 22] },
    rain: { amb: [0.42, 0.46, 0.52], sun: [0.5, 0.52, 0.56], bg: [38, 42, 50] },
    snow: { amb: [0.56, 0.6, 0.72], sun: [0.86, 0.84, 0.82], bg: [70, 76, 92] },
    mist: {}, clear: { L: [-0.45, 0.7, 0.75], amb: [0.5, 0.55, 0.6], sun: [1.0, 0.92, 0.7], bg: [96, 132, 150] },
  };
  function skyZone(base, sky) { if (!sky || sky === base.sky && !SKY[sky].amb) return base; return Object.assign(Object.create(base), { light: Object.assign({}, base.light, SKY[sky]), sky, dark: base.dark || sky === 'night' }); }

  /* ================= training: Ser Bryn's lessons ================= */
  const LESSONS = {
    moment: { need: 5, how: '<b>Hold</b> your finger where he should run. He builds speed and cuts down whatever he passes; the faster he goes, the harder the blow.', say: 'Run, sire. Faster. The straw will not come to you.' },
    hammer: { need: 5, how: '<b>Swipe</b> to throw the hammer. <b>Tap anywhere</b> to call it back: it hits everything between it and you.', say: 'Throw it, then ask for it back. It is the only weapon with manners.' },
    horde: { need: 6, how: '<b>Hold</b> to move, and that is all. The blades circle on their own; walk them into the straw.', say: 'You walk. The blades do the thinking. I have known officers like that.' },
    drum: { need: 5, how: '<b>Tap on the beat</b>, as the ring closes on him, and he leaps and strikes. Keep time and every blow lands harder.', say: 'On the beat, sire. Not near the beat. On it.' },
    flail: { need: 5, how: '<b>Hold</b> to move and the iron ball whirls round him: walk the circle into the target. <b>Tap</b> to yank it back.', say: 'Mind the ball. It does not know which of us is the king.' },
    hook: { need: 4, how: '<b>Swipe</b> to fire the hook. It drags a man to your feet, or hauls you to a post. <b>Tap</b> to punch what is next to you.', say: 'Hook it, haul it, hit it. In that order, sire.' },
    bow: { need: 5, how: '<b>Touch the king, pull back, let go</b> to loose. You have five arrows: walk over them to take them back.', say: 'Five arrows. The crown does not buy more. Go and pick them up.' },
    whirl: { need: 5, how: '<b>Flick</b> to spin up, and flick again for more. <b>Hold</b> to steer the slide while the blade does the work.', say: 'Spin, sire. If you feel ill, that is the sword working.' },
    pots: { need: 5, how: '<b>Swipe</b> to lob a pot, longer for further. It lands, it fizzes, it goes off. Do not stand next to it.', say: 'You throw it over there. You stand over here. The order matters.' },
    lode: { need: 4, how: '<b>Touch and hold the king</b> to drag them in; <b>let go</b> to hurl them out. They break on whatever they hit.', say: 'I did not put that on the rack, sire. I do not know who did. There are nails in the straw; see what it does.' },
    leap: { need: 5, how: '<b>Touch the king and drag</b> to where he should land, then let go. He comes down like a dropped anvil.', say: 'Up, and down. Try to land on the straw and not on me.' },
    bat: { need: 4, how: '<b>Swipe at one</b> to knock it into the air, then <b>swipe again</b> to bat it away. It hurts whatever it hits.', say: 'Up, then away. Aim them at each other. Not at the stables.' },
  };

  const A = { zones: AdvZones, missions, knights: KNIGHTS, prince: PRINCE, weapons: WEAPONS.map(w => WNAMES[w]), unlocked: WEAPONS.map(w => WNAMES[w]), learned: [], results: {}, paused: true, zone: null };
  try { const s = JSON.parse(localStorage.getItem('harrowmark.learned') || '[]'); if (Array.isArray(s)) A.learned = s.filter(n => A.weapons.includes(n)); } catch (e) { }
  let RUN = null;                   // a ride in stretches: { base, n, i, zi, secs, kills, down, snap, way, taught, pending }
  let GEAR = null, KFX = {};        // the gear chosen in the armoury (Squad.gear()): looks and one plain difference each
  let PREP = null, CARRY = [];      // a ride prepared in the castle (game_prep.js): Squad.ride() = { mission, page, weapons, party, mounted, horse }
  let api = null, KINDS = null, M = null, S = null, party = [], weapon = 'moment', training = false, lesson = null, drill = null, says = [], torch = null, tick = 0, withAmb = false, CM = { dmg: 1, hp: 1, knights: 1, morale: 1 };

  function game() { try { return window.Game || (window.parent && window.parent !== window && window.parent.Game) || null; } catch (e) { return null; } }
  function notify(fn) { const args = [].slice.call(arguments, 1), G = game(); try { if (G && typeof G[fn] === 'function') G[fn].apply(G, args); } catch (e) { console.warn('Game.' + fn, e); } try { if (window.parent && window.parent !== window) window.parent.postMessage({ source: 'adventure', type: fn, args }, '*'); } catch (e) { } }
  // optional sound engine (window.Snd), if the page has one
  let sndT = 0; function snd(k) { try { if (window.Snd && typeof Snd.sfx === 'function') Snd.sfx(k); } catch (e) { } }
  function music(k) { try { if (window.Snd && typeof Snd.music === 'function') Snd.music(k); } catch (e) { } }
  // missions on offer on a day of the campaign (1..30)
  A.available = day => missions.filter(m => day >= m.day && day < m.day + m.days && (day <= 28 || m.peace));

  /* ================= hooks called by combat.js ================= */
  A.attach = function (a) {
    api = a; KINDS = a.KINDS;
    KINDS.wolf = { hp: 25, speed: 3.5, poise: 24, r: 0.3, beast: 'wolf', ai: 1, bar: 16, atk: { wind: 0.32, reach: 0.95, arc: 1.5, dmg: 7, pd: 10, rec: 0.5, cd: 2.6, lunge: 1.5 } };
    KINDS.alpha = { hp: 120, speed: 3.3, poise: 75, r: 0.4, scale: 1.4, beast: 'wolf', ai: 1, bar: 24, atk: { wind: 0.38, reach: 1.15, arc: 1.6, dmg: 14, pd: 26, rec: 0.55, cd: 2.1, lunge: 1.9 } };
    KINDS.boar = { hp: 170, speed: 2.1, poise: 160, r: 0.5, scale: 1.3, beast: 'boar', ai: 1, bar: 26, atk: { wind: 0.45, reach: 1.15, arc: 1.6, dmg: 13, pd: 22, rec: 0.6, cd: 1.8 }, charge: { dmg: 22, pd: 46, rec: 1.3, heavy: true }, run: 6.5 };
    KINDS.hog = { hp: 58, speed: 2.4, poise: 60, r: 0.38, scale: 0.85, beast: 'boar', ai: 1, bar: 18, atk: { wind: 0.42, reach: 1.0, arc: 1.6, dmg: 8, pd: 14, rec: 0.55, cd: 1.8 }, charge: { dmg: 12, pd: 26, rec: 1.1 }, run: 4.5 };
    KINDS.dummy = { hp: 30, speed: 0, poise: 30, r: 0.34, beast: 'dummy', ai: 1, bar: 16 };
    if (HOST) return;
    $('restart').onclick = () => { if (!A.paused && (M || lesson)) api.reset(); };
    $('leave').onclick = () => { if (drill) return drillHome(false); if (training && lesson) { lesson = null; A.paused = true; yardCard(); } else { location.hash = ''; showList(); } };
    addEventListener('hashchange', () => A.open(location.hash));
    A.open(location.hash);
  };
  A.locate = (x, y) => A.zone.locate(x, y);
  A.afterBake = function () { torch = null; if (A.zone.dark) { torch = { x: 0, y: 0, z: 1.1, r: 5.2, col: [1.0, 0.66, 0.34], p: 1.25 }; E.lights().push(torch); } };
  A.cam = K => (A.paused && S && S.vista) ? S.vista : K;
  // every blow passes through here: the king's and knights' strength from the campaign, shields, flinching beasts
  A.dmgMult = function (o, f, spec) {
    const K = api.K(); if (training) return o === K ? 0 : 1; if (!M || !S) return 1; let m = 1; const mine = f === K || f.byK || (f.team === 0 && f.kind === undefined);
    if (mine) { m *= CM.dmg; if (performance.now() - sndT > 60) { sndT = performance.now(); snd('hit'); } } else if (f.kind === 'knight') m *= CM.knights; else if (f.team === 1) m *= 1 + (S.tier - 1) * 0.5;
    if (o === K) snd('hurt');
    // gear: a shield or a thick coat takes some of an arrow; a heavier weapon lands harder
    if (spec.arrow) { if (o.gear && o.gear.arrows) m *= o.gear.arrows; else if (o === K && KFX.arrows) m *= KFX.arrows; if (f.by && f.by.gear && f.by.gear.shot) m *= f.by.gear.shot; } if (f.gear && f.gear.dmg && o.team === 1) m *= f.gear.dmg;
    // what the companions are good for (game_squad.js): Isolde is first in, Wat is a wall, Corwin's arrows stop a man
    if (f.kid === 'isolde' && o.team === 1 && !o.firstIn) { o.firstIn = 1; m *= 2; if (rnd() < 0.5) api.pop(o, 'first in!', 'good'); }
    if (f.kid === 'corwin' && o.team === 1 && o.state === 'wind') { o.poise -= 22; }
    if (o === K && f.team === 1) { const w = api.F().find(k => k.kid === 'wat' && k.alive); if (w && Math.hypot(w.x - K.x, w.y - K.y) < 2.6) m *= 0.67; if (S.mount && S.mount.on) later(0, () => dismount(true)); }
    if (o.shield && o.state !== 'stag' && !spec.heavy && !spec.launch && (spec.pd || 0) < 38) { let a = Math.abs(o.face - Math.atan2(f.y - o.y, f.x - o.x)) % TAU; if (a > Math.PI) a = TAU - a; if (a < 1.15) { m *= 0.3; api.sparks(o.x, o.y, 0.9, 0xd8dce4, 3); if (mine && rnd() < 0.3) api.pop(o, 'shield', 'info'); } }
    // thrown into the scenery: on a trail everything is a wall, so a slam counts for less than in the open sandbox, least of all on the big and the trained
    const slam = f.byK && f.id === undefined && o.slamT === 0.3 && Math.abs(f.x - o.x - o.kx) < 1e-6;
    // the big and the trained are not cut down by a flurry: after one clean blow the next ones inside a breath only glance
    if (o.cap && !(o.cap.openT > S.t) && (mine || f.kind === 'knight')) m *= mine ? 0.3 : 0.5;      // on his guard he turns most of a blow, staggered or not; only spent after his own stroke does he take all of it
    if (o.cap && o.cap.cover) { m *= 0.12; if (mine && rnd() < 0.25) api.pop(o, 'his guard covers him', 'info'); }      // a captain on his guard turns most of a blow; spent after his big stroke, he takes all of it
    if (mine && !slam && (o.boss || o.spec.duel || o.spec.scale > 1.2) && !(o.cap && o.state === 'stag')) { const now = S.t, w = o.spec.duel ? 0.9 : 0.75; if (now - (o.cleanAt || -9) < w) m *= o.spec.duel ? 0.22 : 0.42; else o.cleanAt = now; if (o.state === 'stag') m *= 0.75; }
    // a man who has just been cut by the turning blade is braced for the next pass: for a breath further passes only glance, and do not spoil his swing.
    // (Without this the Greatsword holds a whole camp helpless and the king is never touched; one clean cut per turn-and-a-half keeps its feel.)
    if (weapon === 'whirl' && mine && f !== K && !f.byK && spec.push !== undefined && o.spec.beast !== 'dummy') { const now = S.t;
      if (now - (o.spinAt || -9) < 0.85) { m *= 0.32; o.poise += spec.pd || 0; spec.push *= 0.35; if (o.state === 'wind') o.keep = { st: o.st, atk: o.atk, face: o.face }; } else o.spinAt = now; }
    // beasts do not stand up to what is thrown or shot at them
    if (!slam && f.byK && f.id === undefined && o.spec.beast && o.spec.beast !== 'dummy' && o.spec.beast !== 'stag') m *= 1.35;
    if (slam) { const now = S.t; m *= (o.boss || o.spec.scale || o.spec.duel ? 0.3 : 0.5) * (now - (o.slamAt || -9) < 1.5 ? 0.3 : 1); o.slamAt = now; }
    if (o.spec.beast === 'stag') { o.wind = Math.max(o.wind || 0, 2.2); o.rest = 0; }
    if (o.spec.beast === 'wolf') o.back = Math.max(o.back || 0, 1.3);
    if (o.spec.duel) o.hurtN = (o.hurtN || 0) + 1; if (o.torch) o.ign = 0;
    if (o.spent && o.state === 'stag') m *= f.kid === 'tam' ? 9 : mine ? 0.2 : 0.3;
    return m;
  };

  function free(x, y, r) {        // nudge a point out of obstacles and into the walkable chain
    for (let k = 0; k < 5; k++) {
      for (const o of api.obst) { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy) || 0.01, m = o.r + r + 0.1; if (d < m) { x = o.x + dx / d * m; y = o.y + dy / d * m; } }
      const q = A.zone.locate(x, y); if (q[3] > -0.35) { const d = Math.hypot(x - q[0], y - q[1]) || 1, k2 = Math.max(0, q[2] - 0.4) / d; x = q[0] + (x - q[0]) * k2; y = q[1] + (y - q[1]) * k2; }
    }
    return [x, y];
  }
  function unit(kind, x, y, o) {
    o = o || {}; const p0 = free(x, y, 0.4), ex = EXTRA[kind], base = ex ? ex.base : kind === 'boar' || kind === 'hog' ? 'brute' : kind, f = api.mk(base, p0[0], p0[1], 1);
    if (ex) f.spec = ex.spec; else if (base !== kind) f.spec = KINDS[kind]; f.ukind = kind;
    const s = f.spec, tier = S ? S.tier : 1; f.hp = f.max = Math.round(s.hp * (o.hpx || 1) * (s.beast === 'dummy' || s.beast === 'wolf' && !s.scale ? 1 : tier)); f.poise = s.poise; f.r = s.r;
    if (s.beast) f.p.scale = (s.scale || 1) * (o.scale || 1) * (kind === 'bear' || kind === 'stag' ? 1 : 0.8); else if (o.scale) f.p.scale = (f.p.scale || 1) * o.scale;
    if (s.shield || o.shield) f.shield = true;
    const fac = kind === 'clerk' ? 'tally' : o.drossen ? 'drossen' : o.fac; if (fac && FAC[fac] && !s.beast) { FAC[fac](f.p, base); f.fac = fac; }
    if (o.look) Object.assign(f.p, o.look);
    if (o.boss) { f.boss = o.boss; f.hp = f.max = Math.round(f.max * (base === 'brute' && !s.beast ? 1.25 : 1)); }
    if (o.torch) { f.torchman = true; f.spec = Object.assign({}, s, { ai: 1 }); }
    if (s.cap) { f.cap = { style: o.style || 'sweep', mode: 'press', t: 1.8 + rnd(), wind: o.wind || Math.max(0.7, 1.0 - tier * 0.12 + 0.12), calls: o.calls || null, from: o.from || null, cry: o.cry || null, style2: o.style2 || null, back: o.back || null }; f.p.scale = (f.p.scale || 1) * (o.scale ? 1 : 1.14); if (!o.look) { f.p.hat = 3; f.p.hatc = 0xd9a83a & ~1; } }
    f.home = [p0[0], p0[1]]; f.roam = s.beast === 'wolf' ? 1.7 : s.beast ? 1.1 : 0.45; f.wt = rnd() * 3; f.face = rnd() * TAU;
    return api.add(f);
  }
  function group(e, awake) {
    const c = Array.isArray(e.at) ? e.at : A.zone.spots[e.at] || A.zone.spots.green || A.zone.exit, g = { at: c, aggro: e.aggro || 5, goal: !!e.goal, bark: e.bark, list: [], awake: !!awake }; let i = 0, n = 0; for (const u of e.units) n += u[1];
    for (const u of e.units) for (let k = 0; k < u[1]; k++, i++) { const a = i / n * TAU + 0.7 + (awake ? rnd() : 0), r = awake ? 0.6 + rnd() * 1.2 : Math.min(g.aggro - 2.2, 1.5 + (i % 3) * 0.75); const f = unit(u[0], c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, Object.assign({ fac: e.fac || M.fac }, u[2] || {})); f.sleep = !awake; f.grp = g; if (awake) f.cd = 0.5 + rnd(); g.list.push(f); }
    S.groups.push(g); return g;
  }
  function rideDay(m) { let d = 0; try { if (typeof Rides !== 'undefined' && Rides.dayOf) { d = Rides.dayOf(m.id) || 0; const G = game(), r = G && G.S && Rides.forDay ? Rides.forDay(G.S.day) : null; if (r && (r.mission === m.id || r.fallback === m.id)) d = G.S.day; } } catch (e) { } return d || m.day || 1; }
  function partyMax() { const q = SQ(); let n = 3; try { if (q && q.max && M) n = Math.min(3, q.max(rideDay(M))); } catch (e) { } return M && M.prince ? Math.min(2, n) : n; }
  function partyFor() { if (!M) return []; const base = M.solo ? [] : M.with ? M.with.slice() : party.filter(k => KNIGHTS[k]).slice(0, partyMax()); if (RUN) for (const j of RUN.joined || []) if (base.indexOf(j) < 0) base.push(j); return M.prince ? base.concat('tam') : base; }
  A.spawn = function () {
    says.forEach(s => s.el.remove()); says = []; if (S && S.fire) { const i = B.flames.indexOf(S.fire); if (i >= 0) B.flames.splice(i, 1); const j = E.lights().indexOf(S.fireL); if (j >= 0) E.lights().splice(j, 1); }
    const K = api.K(), Z = A.zone, G = game(); CM = { dmg: 1, hp: 1, knights: 1, morale: 1 }; try { if (G && typeof G.combat === 'function') Object.assign(CM, G.combat() || {}); } catch (e) { }
    // gear (docs/DESIGN.md 21.6): the king's battle dress and each companion's kit, chosen in the armoury (Squad.gear()); in a lesson he wears what he has on
    GEAR = null; try { const q = SQ(); if (q && q.gear) GEAR = q.gear(); } catch (e) { }
    try { if (typeof Wardrobe !== 'undefined' && G && G.S) K.p.outfit = training ? Wardrobe.look() : Object.assign({}, (GEAR && GEAR.king.look) || Wardrobe.rideLook()); } catch (e) { }
    KFX = (!training && GEAR && GEAR.king.fx) || {}; if (KFX.knights) CM.knights *= KFX.knights; K.gearSpeed = KFX.speed || 1;
    if (RUN) RUN.joined = (RUN.zj || []).slice();
    if (RUN && M && RUN.i !== RUN.zi) { RUN.i = RUN.zi; M = stretchM(RUN.base, RUN.i); }      // begun again: from where this piece of ground was entered
    S = { drag: [], mount: null, t: 0, groups: [], phase: 'go', done: null, vista: null, banter: 3, flags: {}, hudT: 0, down: [], tier: 1, wave: 0, waveT: 3, houses: [], caps: [], lostN: 0, talk: [], talkT: 0.6, q: [], npc: {}, plants: [], sheep: [], bag: 0, step: -1, burns: [], sights: [], walkers: [], open: false, cleared: 0, lobs: [] };
    if (training) { S.vista = null; K.hp = K.max = 100; if (lesson) { lesson.broken = 0; lesson.passed = false; for (let i = 0; i < 6; i++) dummy(i); } return; }
    if (!M) { S.vista = { x: Z.spots.camp ? Z.spots.camp[0] : K.x, y: Z.spots.camp ? Z.spots.camp[1] : K.y }; return; }
    S.tier = 1 + (Math.max(1, rideDay(M)) - 1) * 0.02; K.hp = K.max = Math.round(130 * CM.hp * (KFX.hp || 1));
    if (RUN && RUN.snap) { K.hp = Math.min(K.max, RUN.snap.hp); S.flags.bryn = RUN.snap.bryn; S.flags.start = S.flags.folk = S.flags.road = S.flags.tam = true; }
    if (M.startAt && Z.spots[M.startAt]) { const p = free(Z.spots[M.startAt][0] + 0.9, Z.spots[M.startAt][1] + 0.9, 0.4); K.x = p[0]; K.y = p[1]; }
    const ot = M.objective, enc = M.enc || [], vs = enc.length ? Z.spots[enc[enc.length - 1].at] : spot(ot.at) || Z.spots.green || [K.x, K.y]; S.vista = { x: (vs || [K.x])[0], y: (vs || [0, K.y])[1] };
    stage();
    // the party
    const pl = partyFor().filter(id => !(RUN && RUN.down.indexOf(id) >= 0));
    pl.forEach((id, i) => ally(id, i, pl.length));
    { const at = { hollow: [7.5, 50.2], moor: [-8.5, 49.5], greenwood: [-22, 51.5], orchard: [-12, 55.2] }[Z.id]; if (at && !RUN && ot.type !== 'hunt' && !/night/.test(Z.sky || '') && !M.startAt) { const w = AdvZones.W2(at[0], at[1]); S.hart = { x: w[0], y: w[1], face: 2.2, white: true, state: 'idle', swingT: 9, flash: 0, spec: EXTRA.stag.spec, p: { scale: 1.1 } }; } }
    S.n = pl.length;
    if (PREP && PREP.mounted && SQ() && !Z.indoor && !M.foot && (RUN ? true : !M.startAt)) { const hs = SQ().HORSES, own = hs.find(h => h[0] === PREP.horse) || hs[0]; S.mount = { on: true, coat: own[1], name: own[0], horse: null, coats: pl.map((id, i) => hs[(hs.indexOf(own) + 1 + i) % hs.length][1]), left: [] }; K.mounted = true; }
    if (withAmb && ambOK(M)) folk('ambrose', FOLK.ambrose); if (M.npc && FOLK[M.npc]) folk(M.npc, FOLK[M.npc], [K.x + 1.2, K.y - 1.6]);
    stageFolk();
    hud();
  };
  function ally(id, i, n, at) { const K = api.K(), Z = A.zone, kn = KN(id), sp = id === 'tam' && M.prince > 1 ? kn.spec2 : kn.spec, a = (Z.start[2] || 0) + Math.PI + (i - (n - 1) / 2) * 0.8, p0 = at ? free(at[0], at[1], 0.35) : free(K.x + Math.cos(a) * 1.3, K.y + Math.sin(a) * 1.3, 0.35), k = api.mk('knight', p0[0], p0[1], 0, i);
    k.spec = sp; k.hp = k.max = Math.round(sp.hp * CM.knights); if (RUN && RUN.snap && RUN.snap.khp[id]) k.hp = Math.min(k.max, RUN.snap.khp[id]); k.poise = sp.poise; k.r = sp.r; k.slot = i; k.kid = id; k.kn = kn; k.p.name = kn.name; if (kn.scale) k.p.scale = kn.scale; if (kn.bow) k.bowman = true; if (id === 'tam') { k.p.scale = 1; S.prince = k; }
    // kit: one plain difference, and the look of it (the companion is painted by wardrobe.js when it is loaded)
    const gk = GEAR && id !== 'tam' ? GEAR.kits[id] : null; if (gk) { const fx = gk.fx || {}, s2 = Object.assign({}, sp, { atk: Object.assign({}, sp.atk) }); if (sp.shot) s2.shot = Object.assign({}, sp.shot);
      if (fx.speed) s2.speed *= fx.speed; if (fx.reach) s2.atk.reach += fx.reach; if (fx.shot && s2.shot) s2.shot.dmg = Math.round(s2.shot.dmg * fx.shot); if (fx.quick && s2.shot) s2.shot.cd *= fx.quick; if (fx.hp) { k.max = Math.round(k.max * fx.hp); k.hp = Math.min(k.max, Math.round(k.hp * fx.hp)); }
      k.spec = s2; k.gear = fx; k.kit = gk.id; if (gk.look && typeof Wardrobe !== 'undefined') { k.p.outfit = gk.look; const r = SQ().get(id); if (r && r.look) { k.p.fem = !!r.look.fem; k.p.hair = r.look.hair; } } }
    k.face = Z.start[2] || 0; return api.add(k); }
  // people who come and do not fight: Ambrose on a quiet errand, the thane at his hunt, whoever the errand is about
  function folk(k, def, at) { const K = api.K(), q = at ? free(at[0], at[1], 0.3) : free(K.x - 1.9, K.y + 0.9, 0.3); S.npc[k] = { x: q[0], y: q[1], key: k, name: def.name, follow: !!def.follow, lines: def.lines || {}, p: Object.assign(api.look('x'), { role: 'villager', hat: 0, name: def.name, x: q[0], y: q[1], fx: 0.7, fy: 0.7 }, def.look || {}) }; }
  // everything a stretch brings: who is in it, and what its task needs on the ground
  function stage() {
    const K = api.K(), Z = A.zone, ot = M.objective, enc = M.enc || [];
    for (const e of enc) group(e, !!e.awake);
    if (ot.type === 'rescue') { const c = spot(ot.cage || (Z.spots.cage ? 'cage' : ot.at)), n = ot.n || 1; for (let i = 0; i < n; i++) S.caps.push({ x: c[0] + (n > 1 ? Math.cos(i * 2.1) * 0.45 : 0), y: c[1] + (n > 1 ? Math.sin(i * 2.1) * 0.45 : 0), free: false,
      p: Object.assign(api.look('x'), { role: 'villager', fem: i % 2 === 0, child: !!ot.child && i !== 3, top: [0x4a7a8a, 0x8a6a3a, 0x6a8a4a, 0x8a4a5a][i % 4], hair: [0x8a5a2c, 0x3a2a20, 0xc9a04a][i % 3], hat: 0, name: ot.who, sit: true }) }); }
    if (ot.type === 'fetch') { const c = spot(ot.at); S.item = { x: c[0], y: c[1], z: Z.id === 'mine' ? 0.78 : 0.1, held: false }; }
    if (ot.type === 'defend') for (const h of ot.houses) { const p = Z.spots[h]; S.houses.push({ x: p[0], y: p[1], burn: 0, lit: false, lost: false, fl: null, ign: 0 }); }
    if (ot.type === 'escort' && !(S.cart && S.cart.alive)) { const p0 = free(K.x - 1.5, K.y + 0.4, 0.55), c = api.mk('knight', p0[0], p0[1], 0, 0); c.spec = ESC[ot.who || 'cart']; c.hp = c.max = c.spec.hp; c.poise = c.spec.poise; c.r = c.spec.r; c.escort = true; c.p.name = ot.name || 'The cart'; c.p.scale = 1; c.wp = 1; c.face = Z.start[2] || 0; S.cart = api.add(c); }
    if (ot.type === 'hunt') S.left = ot.secs || 100;
    if (ot.type === 'hold' && M.startAt) S.waveT = 4;
    if (ot.type === 'burn') for (const n of ot.at) { const p = spot(n); if (p) S.burns.push({ x: p[0], y: p[1], prog: 0, lit: false, body: typeof n === 'string' && Z.spots['E' + n.slice(1)] || p }); }
    if (M.cart && ot.type !== 'escort' && !(S.cart && S.cart.alive)) { const p0 = free(K.x - 1.6, K.y + 0.5, 0.55), c = api.mk('knight', p0[0], p0[1], 0, 0); c.spec = ESC[M.cart.who || 'cart']; c.hp = c.max = c.spec.hp; c.poise = c.spec.poise; c.r = c.spec.r; c.escort = true; c.p.name = M.cart.name || 'The cart'; c.p.scale = 1; c.wp = 1; c.face = Z.start[2] || 0; S.cart = api.add(c); }
    if (M.joins && KNIGHTS[M.joins] && RUN && !api.F().some(f => f.kid === M.joins) && RUN.down.indexOf(M.joins) < 0 && (RUN.joined || []).indexOf(M.joins) < 0) { const p = spot(M.joinAt || ot.at || 'green'); ally(M.joins, S.n || 0, (S.n || 0) + 1, p); S.n = (S.n || 0) + 1; (RUN.joined = RUN.joined || []).push(M.joins); api.allies(); }
    for (const q of M.sights || []) { const p = spot(q.at); S.sights.push(Object.assign({ x: p[0], y: p[1], r: 1.7, seen: false }, q, { at: undefined })); }
  }
  function stageFolk() { const ot = M.objective;
    if (ot.npc) for (const k in ot.npc) if (!S.npc[k]) folk(k, ot.npc[k], spot(ot.npc[k].at));
    if (ot.type === 'steps') { S.left = ot.light || 0; for (const st of ot.steps) if (st.plant !== undefined) { const w = AdvZones.W2(st.at[0], st.at[1]); S.plants[st.plant] = { x: w[0], y: w[1], got: false }; } for (const q of ot.sheep || []) { const w = AdvZones.W2(q[0], q[1]); S.sheep.push({ x: w[0], y: w[1], a: rnd() * 6 }); } stepStart(0); }
  }
  const ambOK = m => { const G = game(), day = G && G.S && G.S.day || m.day; return !!m.quiet && !m.peace && day <= AMB_LAST && m.day <= AMB_LAST; };
  /* ================= a ride in stretches =================
   * Adventure.dungeon(id, { stretches: [ST, ...] }) turns mission `id` into a chain.  A stretch ST is a small mission:
   *   name        shown as it begins ("The gallery")            text      one line under it
   *   zone, sky   the piece of ground (AdvZones id).  Left out, or with stay: true, the stretch is fought where the last one ended
   *   startAt     a spot of the zone to arrive at (default: the zone's start)
   *   objective   any objective this file knows (clear, leader, fetch + keep, rescue + stay, hold, defend, ambush, escort, steps, hunt,
   *               burn { at: [spots], need, secs, needs: weapon id });  default { type: 'clear' }
   *   enc, waves, ambush, ambushAt, cart, npc   as for a mission
   *   more        [{ from: spot, units, bark, say }]: further batches that come up, one after another, when a clear-them stretch has been cleared
 *   sights      [{ at, word, must, say: [[who, text], ...], prop: 'paper' | 'post' | 'none' }]: a thing to walk up to and see; `must` holds the way shut until it is seen
   *   way         the spot the way on is at; wayWord: the word under the arrow; open: the line shown when it opens; door: 'bars' | 'stakes' | false
   *   enter       [[who, text], ...] said as the stretch begins (who: 'king', 'party', a knight id, or an npc key)
   * The last stretch ends the ride.  A captain is a unit ['captain', 1, { boss: 'Name', style: 'sweep' | 'charge' | 'slam', calls: [units], from: spot, cry }].
   */
  A.dungeon = function (id, def) { const m = missions.find(x => x.id === id); if (!m) return null; m.stretches = def.stretches; if (def.zone) m.zone = def.zone; else if (def.stretches[0].zone) m.zone = def.stretches[0].zone; if (def.sky !== undefined) m.sky = def.sky; else if (def.stretches[0].sky !== undefined) m.sky = def.stretches[0].sky;
    if (def.text) m.objective = { type: 'dungeon', text: def.text }; else if (m.objective.type !== 'dungeon') m.objective = { type: 'dungeon', text: m.objective.text }; for (const k of ['startAt', 'with', 'mounted', 'cart']) if (def[k] !== undefined) m[k] = def[k]; if (def.startAt === null) delete m.startAt; m.enc0 = m.enc; return m; };
  function stretchM(base, i) { const st = base.stretches[i], m = Object.create(base); Object.assign(m, { enc: [], waves: undefined, ambush: undefined, ambushAt: undefined, startAt: undefined, npc: undefined, sights: undefined, more: undefined, joins: undefined, joinAt: undefined }, st); if (!st.zone) { let j = i; while (j > 0 && !base.stretches[j].zone) j--; m.zone = base.stretches[j].zone || base.zone; if (st.sky === undefined) m.sky = base.stretches[j].sky !== undefined ? base.stretches[j].sky : base.sky; }
    m.objective = st.objective || { type: 'clear', text: st.text || '' }; m.st = st; m.si = i; return m; }
  function startRun(m) { RUN = m && m.stretches && m.stretches.length ? { base: m, n: m.stretches.length, i: 0, zi: 0, secs: 0, kills: 0, down: [], snap: null, way: null, taught: false, pending: false, carry: null } : null; return RUN ? stretchM(m, 0) : m; }
  const zoneOf = m => skyZone(AdvZones[m.zone], m.sky);
  const waySpot = () => { const w = M && M.st && M.st.way; return w ? spot(w) : null; };
  const quietNear = (x, y, r) => !api.F().some(f => f.team === 1 && f.alive && !f.sleep && !f.flee && f.spec.beast !== 'stag' && Math.hypot(f.x - x, f.y - y) < r);
  // the task of this stretch is done: first whatever must be looked at, then the way on (or the end of the ride)
  function nextBeat() {
    const s = S.sights.find(q => q.must && !q.seen); if (s) { if (S.phase !== 'look') { S.phase = 'look'; api.say(s.title || 'Done here', s.hint || 'Look at what they left', 2400); hud(); } return; }
    if (RUN && RUN.i < RUN.n - 1) { const st = M.st, nx = RUN.base.stretches[RUN.i + 1]; S.open = true; S.phase = 'way'; api.sfx('parry'); snd('success'); api.say(st.open || 'The way is open', st.way ? (st.wayWord || nx.name || 'Go on') : '', 2400); if (!st.quiet) turn(); hud(); if (!st.way) later(st.pause || 1.6, advance); return; }
    S.cleared = 2; finish('success');
  }
  function beat(dt) {       // between the task and the way on
    const K = api.K(), Z = A.zone;
    for (const c of S.caps) if (c.free && !c.gone) { const e = Z.exit, dx = e[0] - c.x, dy = e[1] - c.y, d = Math.hypot(dx, dy) || 1; c.p.moving = true; c.p.sit = false; c.x += dx / d * 3 * dt; c.y += dy / d * 3 * dt; c.p.phase = (c.p.phase || 0) + dt * 8; c.p.fx = dx / d; c.p.fy = dy / d; const q = free(c.x, c.y, 0.3); c.x += (q[0] - c.x) * 0.5; c.y += (q[1] - c.y) * 0.5; if (d < 1.2) c.gone = true; }
    if (S.caps.length && S.caps.every(c => c.gone)) S.caps = [];
    if (S.phase === 'look') return;      // sightsUpdate moves it on
    if (S.open && !S.going) { const w = waySpot(); if (w && Math.hypot(K.x - w[0], K.y - w[1]) < 1.7) { if (quietNear(K.x, K.y, 3.2)) { S.going = true; advance(); } else if (!(S.warnT > 0)) { S.warnT = 3; api.pop(K, 'not with them at your back', 'info'); } } S.warnT = (S.warnT || 0) - dt; }
  }
  function sightsUpdate(dt) { const K = api.K();
    for (const q of S.sights) { if (q.seen || q.must && !S.cleared) continue; if (Math.hypot(K.x - q.x, K.y - q.y) > q.r || !quietNear(K.x, K.y, 3.4)) continue; q.seen = true; api.sfx('parry'); snd('card'); api.pop(K, q.word || 'seen', 'good'); S.talk = S.talk.filter(l => l.step !== -2); for (const l of q.say || []) S.talk.push({ k: l[0], text: l[1], step: -2 }); S.talkT = Math.min(S.talkT, 0.3); if (RUN) RUN.seen = (RUN.seen || 0) + 1;
      if (S.phase === 'look') { S.phase = 'go'; later(Math.min(9, 1.2 + (q.say || []).reduce((a, l) => a + 2.2 + l[1].length * 0.02, 0) * 0.6), nextBeat); } hud(); } }
  function snapshot() { RUN.zj = (RUN.joined || []).slice(); const K = api.K(), khp = {}; for (const f of api.F()) if (f.kind === 'knight' && f.kn && f.alive && !f.escort) khp[f.kid] = Math.min(f.max, f.hp + Math.round(f.max * 0.3)); RUN.snap = { hp: Math.min(K.max, K.hp + Math.round(K.max * 0.3)), khp, bryn: !!S.flags.bryn }; for (const id of S.down) if (RUN.down.indexOf(id) < 0) RUN.down.push(id); }
  function advance() {
    if (!RUN || !S || S.done) return; const nx = RUN.base.stretches[RUN.i + 1]; if (!nx) return;
    if (nx.zone && !nx.stay) { snapshot(); RUN.secs += S.t; RUN.kills += api.state().kills; RUN.i++; RUN.zi = RUN.i; M = stretchM(RUN.base, RUN.i); A.paused = true; RUN.pending = true; says.forEach(q => q.el.remove()); says = []; wayHide(); if (!A.botSync) setTimeout(travel, 0); return; }
    // the same ground: a moment's breath, and on
    RUN.i++; M = stretchM(RUN.base, RUN.i); const K = api.K(); K.hp = Math.min(K.max, K.hp + Math.round(K.max * 0.12)); for (const f of api.F()) if (f.kind === 'knight' && f.kn && f.alive && !f.escort) f.hp = Math.min(f.max, f.hp + 14); api.allies();
    for (const h of S.houses) if (h.lit && !h.lost) douse(h);
    Object.assign(S, { groups: [], phase: 'go', wave: 0, waveT: 3, houses: [], lostN: 0, item: null, open: false, cleared: 0, going: false, step: -1, burns: [], sights: [], left: 0, moreI: 0, talk: S.talk.filter(l => l.step === -2) }); S.caps = S.caps.filter(c => c.free && !c.gone); S.flags = { start: true, folk: true, road: true, tam: true, bryn: S.flags.bryn, hurt: S.flags.hurt, stay: true };
    if (S.cart && !M.cart && M.objective.type !== 'escort') { S.cart.alive = false; S.cart.state = 'dead'; S.cart = null; }
    stage(); stageFolk(); announce(); hud();
  }
  function travel() { if (!RUN || !RUN.pending) return; load(zoneOf(M), arrive); }
  function arrive() { RUN.pending = false; A.paused = false; if (S && S.mount && S.mount.on) { api.swap('ride'); api.K().mounted = true; } later(0.1, swapBtn); const h = $('help'); if (h) h.classList.add('min'); announce(); music(/night/.test(A.zone.sky || '') || A.zone.dark ? 'night' : 'adventure'); }
  A.travelNow = function () { if (!RUN || !RUN.pending) return false; A.zone = zoneOf(M); S = null; api.loadNow(weapon); arrive(); return true; };
  function announce() { const st = M.st; if (!st) return; api.say(st.name || M.title, st.text || M.objective.text || '', 3200); snd('horn');
    for (const l of st.enter || []) S.talk.push({ k: l[0], text: l[1], step: -3 }); RUN.due = (RUN.due || 0) + (RUN.base.stretches.some(q => q.mid !== undefined) ? st.mid || 0 : RUN.i > 0 ? 1 : 0); }
  let wayEl = null;
  function wayHide() { if (wayEl) { wayEl.mk.style.display = 'none'; wayEl.ar.style.display = 'none'; } }
  // the marker over the way on, or a gold arrow at the edge of the screen with a word under it when it is out of sight (as in the castle)
  function wayUI(h, t) {
    if (HOST) return; if (!wayEl) { const mk = document.getElementById('gmark'), ar = document.getElementById('garrow'); if (!mk || !ar) return; wayEl = { mk, ar }; }
    const mk = wayEl.mk, ar = wayEl.ar; if (!h || !h.word || !h.at || A.paused) return wayHide();
    const p = api.scr(h.at[0], h.at[1], h.at[2] + 0.5), top = ($('hud').offsetHeight || 60) + 60, on = p[0] > 34 && p[0] < innerWidth - 34 && p[1] > top && p[1] < innerHeight - 96;
    if (on) { ar.style.display = 'none'; mk.style.display = 'block'; if (mk.firstChild.textContent !== h.word) mk.firstChild.textContent = h.word; mk.style.left = Math.max(60, Math.min(innerWidth - 60, p[0])) + 'px'; mk.style.top = (p[1] + Math.sin(t * 4) * 4) + 'px'; }
    else { mk.style.display = 'none'; ar.style.display = 'block'; const k = api.kscreen(), ang = Math.atan2(p[1] - k[1], p[0] - k[0]), hw = (ar.offsetWidth || 120) / 2 + 6; ar.style.left = Math.max(hw, Math.min(innerWidth - hw, p[0])) + 'px'; ar.style.top = Math.max(top + 30, Math.min(innerHeight - 150, p[1])) + 'px'; ar.firstChild.style.transform = 'rotate(' + ang + 'rad)'; if (ar.lastChild.textContent !== h.word) ar.lastChild.textContent = h.word; }
  }
  /* ---------- a captain: press, wind-up with a tell, the stroke, then spent ---------- */
  const TELL = { sweep: 'he draws back: get clear!', charge: 'he sets his feet: step aside!', slam: 'he leaps: move!' };
  function captain(e, dt) {
    const c = e.cap, t = e.tgt; e.mx = e.my = 0; if (!t || !t.alive) return;
    if (e.state === 'stag') { if (c.mode === 'tell') { c.mode = 'open'; api.pop(e, 'broken!', 'good'); } return; }
    if (e.state !== 'idle') return;
    const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    if (c.mode === 'open') { c.mode = 'press'; c.t = 3.0 + rnd() * 1.6; }
    if (c.mode === 'after') { if (c.p2 && !c.again) { c.again = true; c.mode = 'tell'; c.now = 'charge'; c.t = c.T = 0.7; c.tx = t.x; c.ty = t.y; e.face = ang; api.pop(e, 'and again!', 'hurt'); return; } c.again = false; c.mode = 'open'; api.stagger(e, 1.35); (c.openT = S.t + 1.5, api.pop(e, 'spent', 'good')); return; }
    if (c.mode === 'land') { c.mode = 'open'; api.shake(5); api.sfx('boom'); api.sparks(e.x, e.y, 0.2, 0xffd0a0, 16, 4); for (const o of api.F()) if (o.team === 0 && o.alive && Math.hypot(o.x - e.x, o.y - e.y) < 1.7 + o.r) api.hit(o, e, { dmg: 22, pd: 46, heavy: true }); api.stagger(e, 1.45); (c.openT = S.t + 1.5, api.pop(e, 'spent', 'good')); return; }
    if (!c.p2 && e.hp < e.max * 0.5) {      // half done: he gives ground, his guard comes up and covers him, and from now on every stroke comes twice
      c.p2 = true; c.mode = 'press'; c.t = 2.2; c.wind *= 0.88; c.style = c.style2 || { sweep: 'charge', charge: 'slam', slam: 'sweep' }[c.style]; api.sfx('wave'); snd('horn'); api.shake(4);
      if (c.calls) { c.cover = group({ at: c.from || [e.x, e.y], units: c.calls, goal: false }, true); if (c.cover.list[0]) api.pop(c.cover.list[0], 'they come', 'hurt'); }
      speak(e, c.cry || 'To me! All of you, to me!', 2.8, true, 'foe'); api.say((e.boss || 'He') + ' gives ground', c.calls ? 'His guard covers him: break them first' : 'Now every stroke comes twice', 2600);
      const to = c.back ? spot(c.back) : c.from && A.zone.spots[c.from] ? [(e.x + A.zone.spots[c.from][0]) / 2, (e.y + A.zone.spots[c.from][1]) / 2] : null; if (to) { const q = free(to[0], to[1], 0.4), L = Math.hypot(q[0] - e.x, q[1] - e.y); if (L > 0.6) { api.roll(e, Math.atan2(q[1] - e.y, q[0] - e.x), Math.min(L, 5), 0.45, 0.2); return; } } }
    if (c.cover && !c.cover.list.some(o => o.alive)) { c.cover = null; api.pop(e, 'uncovered!', 'good'); }
    if (c.mode === 'press') { c.t -= dt; const far = d > 1.7 && d < e.spec.run + 1.6, now = c.style !== 'sweep' && !far && c.t < -1.6 ? 'sweep' : c.style, ok = now === 'sweep' ? d < 2.4 : far;
      if (c.t <= 0 && ok) { c.mode = 'tell'; c.now = now; c.t = c.T = c.wind; c.tx = t.x; c.ty = t.y; e.face = ang; api.sfx('drum'); api.pop(e, TELL[now], 'hurt');
        if (RUN && !RUN.taught) { RUN.taught = true; const kn = api.F().filter(f => f.kind === 'knight' && f.alive && f.kn && f.kid !== 'tam'); if (kn.length) speak(kn[0], 'When he winds up, sire, be somewhere else. Then hit him while he is spent.', 4.2, true); } return; }
      api.aiMelee(e, true); return; }
    if (c.mode === 'tell') { c.t -= dt; if (c.now === 'charge' && c.t > 0.22) e.face = ang; if (c.t > 0) return;
      if (c.now === 'sweep') { api.shake(4); api.sfx('swing'); api.sparks(e.x, e.y, 0.8, 0xffb0a0, 14, 5); for (const o of api.F()) if (o.team === 0 && o.alive && Math.hypot(o.x - e.x, o.y - e.y) < 2.45 + o.r) api.hit(o, e, { dmg: 22, pd: 48, heavy: true, push: 3 }); if (c.p2 && !c.again) { c.again = true; c.mode = 'tell'; c.now = 'sweep'; c.t = c.T = 0.62; api.pop(e, 'and again!', 'hurt'); } else { c.again = false; c.mode = 'open'; api.stagger(e, 1.5); (c.openT = S.t + 1.5, api.pop(e, 'spent', 'good')); } }
      else if (c.now === 'charge') { api.roll(e, e.face, e.spec.run, e.spec.run / 10, 0, { dmg: 21, pd: 40, rec: 0.5, heavy: true }); c.mode = 'after'; }
      else { const q = free(c.tx, c.ty, 0.4), L = Math.hypot(q[0] - e.x, q[1] - e.y); api.roll(e, Math.atan2(q[1] - e.y, q[0] - e.x), Math.max(0.3, L), 0.34, 0.3); c.mode = 'land'; } }
  }
  function sapper(e, dt) {     // keeps off, and lobs: the ring on the ground is where it will land
    const t = e.tgt, L = e.spec.lob; e.mx = e.my = 0; if (!t || !t.alive || e.state !== 'idle') return;
    const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, sp = e.spec.speed; e.face = Math.atan2(dy, dx);
    if (d < 3.6) { e.mx = -dx / d * sp; e.my = -dy / d * sp; } else if (d > 7.4) { e.mx = dx / d * sp; e.my = dy / d * sp; } else { e.mx = -dy / d * e.dir * sp * 0.35; e.my = dx / d * e.dir * sp * 0.35; }
    if (e.cd <= 0 && d < 8.2) { e.cd = L.cd * (0.85 + rnd() * 0.3); S.lobs.push({ x: t.x + (t.mx || 0) * 0.3, y: t.y + (t.my || 0) * 0.3, t: L.fuse, T: L.fuse, by: e, r: L.r, dmg: L.dmg, x0: e.x, y0: e.y }); api.sfx('bow'); }
  }
  function lobsUpdate(dt) { for (const b of S.lobs) { b.t -= dt; if (b.t <= 0 && !b.done) { b.done = true; api.sfx('boom'); snd('fire'); api.shake(3); api.sparks(b.x, b.y, 0.3, 0xffa040, 18, 4.5); for (const o of api.F()) if (o.team === 0 && o.alive && Math.hypot(o.x - b.x, o.y - b.y) < b.r + o.r * 0.5) api.hit(o, b.by, { dmg: b.dmg, pd: 30, heavy: true }); } } if (S.lobs.length && S.lobs[0].done) S.lobs = S.lobs.filter(b => !b.done); }
  /* ---------- burn: stand by the thing with fire in hand ---------- */
  function burnUpdate(dt, ot) {
    const K = api.K(), need = ot.need || S.burns.length, have = !ot.needs || !PREP || CARRY.indexOf(ot.needs) >= 0 || weapon === ot.needs, secs = (ot.secs || 3) * (have ? 1 : 1.8); let n = 0, at = null;
    for (const b of S.burns) { if (b.lit) { n++; continue; } if (Math.hypot(K.x - b.x, K.y - b.y) < 2.3) at = b; else b.prog = Math.max(0, b.prog - dt * 0.5); }
    if (at && n < need) { if (!quietNear(K.x, K.y, 2.0)) { if (!(S.warnT > 0)) { S.warnT = 3; api.pop(K, 'keep them off first', 'info'); } at.prog = Math.max(0, at.prog - dt); } else { at.prog += dt; if (at.prog >= secs) { at.lit = true; n++; at.fl = { x: at.body[0], y: at.body[1], z: ot.fz === undefined ? 1.2 : ot.fz, s: ot.fs || 2.6 }; B.flames.push(at.fl); at.lt = { x: at.body[0] + 0.5, y: at.body[1] + 0.5, z: 2.2, r: 9, col: [1.0, 0.55, 0.22], p: 1.5 }; E.lights().push(at.lt); api.sfx('boom'); snd('fire'); api.shake(5); api.say(ot.litMsg ? ot.litMsg[Math.min(n, ot.litMsg.length) - 1] : 'It is alight', n < need ? (need - n) + ' more' : '', 2200);
        const W = M.waves && M.waves[n - 1]; if (W) { const def = Array.isArray(W) ? { units: W } : W, g = group({ at: def.from || 'east', units: def.units, goal: false }, true); if (def.bark && g.list[0]) speak(g.list[0], def.bark, 2.8, true, 'foe'); api.sfx('wave'); snd('horn'); }
        for (const g of S.groups) if (!g.awake && ot.wakes !== false) { g.aggro = 99; } hud(); } } }
    S.warnT = (S.warnT || 0) - dt; if (n >= need) finish('success');
  }
  /* ---------- an errand told in steps (the first ride, and the quiet ones) ---------- */
  function spot(a) { const Z = A.zone; if (Array.isArray(a)) return AdvZones.W2(a[0], a[1]); if (a === 'exit') return Z.exit; if (S.npc[a]) return [S.npc[a].x, S.npc[a].y]; return Z.spots[a] || Z.exit; }
  function whoIs(k) { const F = api.F(); if (k === 'king') return api.K(); if (k === 'party') return F.find(f => f.kind === 'knight' && f.alive && f.kn) || S.npc.ambrose || null; if (S.npc[k]) return S.npc[k]; return F.find(f => f.kind === 'knight' && f.alive && f.kid === k) || null; }
  function sayAs(k, text, secs) { const w = whoIs(k); if (w && text) speak(w, text, secs || 4.4, true, null, k === 'king' ? 'The King' : w.name || null); }
  function later(sec, fn) { S.q.push({ t: S.t + sec, fn }); }
  function folkSay(ev) { for (const k in S.npc) { const n = S.npc[k]; if (n.lines[ev] && !(n.saidAt > S.t - 6)) { n.saidAt = S.t; speak(n, pick(n.lines[ev]), 4.2, true, null, n.name); return true; } } return false; }
  function turn() { const kn = api.F().filter(f => f.kind === 'knight' && f.alive && f.kn && f.kn.lines.turn); if (S.t - (S.turnAt || -9) < 7) return; S.turnAt = S.t; if (kn.length && (rnd() < 0.7 || !folkSay('turn'))) speak(pick(kn), pick(pick(kn).kn.lines.turn), 3.8, true); else if (!kn.length) folkSay('turn'); }
  function lightFire() { if (S.fire) return; const f = A.zone.spots.fire; if (!f) return; S.fire = { x: f[0], y: f[1], z: 0.15, s: 1.7 }; B.flames.push(S.fire); S.fireL = { x: f[0], y: f[1], z: 0.9, r: 8.5, col: [1.0, 0.6, 0.25], p: 1.4 }; E.lights().push(S.fireL); api.sfx('boom'); snd('fire'); }
  function drawOff() { for (const f of api.F()) if (f.team === 1 && f.alive) { f.flee = true; f.sleep = false; } }
  function stepStart(i) {
    const st = M.objective.steps[i]; S.step = i; S.stepT = 0; S.gather = 0; S.stepG = null; S.flags.sp2 = false; S.phase = 'step' + i;
    if (st.spawn) { S.stepG = group(Object.assign({ goal: true }, st.spawn), true); api.sfx('wave'); snd('horn'); }
    for (const l of (st.say || []).slice().sort((a, b) => (a[2] || 0) - (b[2] || 0))) S.talk.push({ k: l[0], text: l[1], step: i });      // spoken one after another, in order, however fast he rides
    if (st.weapon) { S.talk.push({ k: 'wat', text: 'As on the drill ground, Your Grace. ' + LESSONS[weapon].how.replace(/<[^>]+>/g, ''), step: -1 }); const h = $('help'); if (h) h.classList.remove('min'); }
    if (st.pass) { const a = spot(st.pass.from), b = spot(st.pass.to), n = st.pass.n || 6; for (let i = 0; i < n; i++) S.walkers.push({ x: a[0] + (h2(i, 3) - 0.5) * 0.8, y: a[1] + (h2(i, 4) - 0.5) * 0.8, to: b, wait: i * (st.pass.gap || 1.1), sp: st.pass.speed || 1.25, hurdle: !!st.pass.hurdle && i % 2 === 1, p: Object.assign(api.look('x'), { role: 'villager', hat: i % 3 === 0 ? 1 : 0, hatc: 0x7a7a6a, top: st.pass.top || [0x7a8a5a, 0x6a7a4a, 0x8a8a6a][i % 3], bot: 0x4a4236, hair: [0x8a5a2c, 0x3a2a20, 0x6a4a30][i % 3] }) }); }
    if (st.fire) lightFire(); hud();
  }
  function stepUpdate(dt, foes) {
    const ot = M.objective, st = ot.steps[S.step], K = api.K(); if (!st || S.flags.ending) return; S.stepT += dt; S.warnT = (S.warnT || 0) - dt;
    const at = st.at && spot(st.at), d = at ? Math.hypot(K.x - at[0], K.y - at[1]) : 0, threat = foes.some(f => !f.sleep && !f.flee && Math.hypot(f.x - K.x, f.y - K.y) < 2.7);
    if (st.spawn2 && !S.flags.sp2 && d < st.near) { S.flags.sp2 = true; S.stepG = group(Object.assign({ goal: true }, st.spawn2), true); api.sfx('wave'); snd('horn'); const w = S.stepG.list[0]; if (w) api.pop(w, 'snarl', 'hurt'); }
    let ok = !(st.kill && S.stepG && S.stepG.list.some(o => o.alive)) && !((M.first || ot.gate) && S.talk.some(l => l.step === S.step));
    if (at) { if (d > (st.r || 1.3)) { ok = false; S.gather = 0; } else if (st.hold) { const kv = Math.hypot(K.mx || 0, K.my || 0); if (st.still && (kv > 0.4 || K.hold)) { S.gather = Math.max(0, S.gather - dt * 2); if (S.warnT <= 0) { S.warnT = 3; api.pop(K, 'stand still', 'info'); } } else if (threat) { if (S.warnT <= 0) { S.warnT = 3; api.pop(K, st.look ? 'not yet' : 'keep them off first', 'info'); } S.gather = Math.max(0, S.gather - dt); } else S.gather += dt; if (S.gather < st.hold) ok = false; } }
    if (ot.light && !S.flags.dark) { S.left -= dt; if (S.left <= 0) { S.flags.dark = S.flags.ending = true; lightFire(); drawOff(); sayAs('hob', 'That\'s the light gone, sire. Go on down with what you have. I\'ll bring the rest by lantern. I know it in the dark.', 5); later(4.5, () => finish('success')); return; } }
    if (!ok) return;
    if (st.plant !== undefined) { S.bag++; S.plants[st.plant].got = true; api.pop(K, 'feverwort: ' + S.bag + ' of 3', 'good'); api.sfx('parry'); snd('success'); }
    if (S.step + 1 < ot.steps.length) stepStart(S.step + 1);
    else { S.flags.ending = true; if (foes.length) { drawOff(); api.say(ot.endMsg || 'They draw off from the fire', '', 2000); later(2.6, () => finish('success')); } else finish('success'); }
  }
  function dummy(i) {
    const sp = A.zone.spots, far = lesson && (lesson.id === 'bow' || lesson.id === 'pots'), a = rnd() * TAU, r = (far ? 3.6 : 1.8) + rnd() * (sp.R - (far ? 4.4 : 2.8)), K = api.K(); let x = sp.centre[0] + Math.cos(a) * r, y = sp.centre[1] + Math.sin(a) * r;
    if (sp.place) { const q = sp.place(far, K, i || 0); x = q[0]; y = q[1]; } else
    if (Math.hypot(x - K.x, y - K.y) < 2.2) { x = sp.centre[0] - (K.x - sp.centre[0]) * 0.7; y = sp.centre[1] - (K.y - sp.centre[1]) * 0.7; }
    const f = unit('dummy', x, y); f.sleep = false; if (lesson && (lesson.id === 'bow' || lesson.id === 'pots')) f.hp = f.max = 20; f.look = (i || 0) % 3; api.dust(f.x, f.y, 6); return f;
  }
  A.onDeath = function (f, by) {
    const K = api.K();
    if (f === K) { if (training) { setTimeout(() => { if (training) api.reset(); }, 900); return; } finish('failure', 'fell'); return; }
    if (f.escort) { finish('failure', 'lost'); return; }
    if (f.kind === 'knight') { S.down.push(f.kid); speak(f, pick(f.kn.lines.down), 3.5, true); api.pop(f, f.kn.name + ' is down', 'hurt'); if (f.kid === 'tam') finish('failure', 'prince');
      else { const e = A.zone.start || [f.x, f.y], dx = e[0] - f.x, dy = e[1] - f.y, d = Math.hypot(dx, dy) || 1; S.drag.push({ x: f.x, y: f.y, vx: dx / d * 0.9, vy: dy / d * 0.9, t: 0, name: f.kn.name, p: Object.assign({}, f.p, { sit: true, moving: false, z: 0, fx: -dx / d, fy: -dy / d }), by: Object.assign(api.look('x'), { role: 'villager', hat: 1, top: 0x6a5a3a, moving: true }) }); later(1.2, () => api.pop({ x: f.x, y: f.y, p: {} }, f.kn.name.replace('Ser ', '').replace('Serjeant ', '') + ' is dragged clear', 'info')); }
      return; }
    if (f.team !== 1) return; snd('kill');
    if (training) { if (lesson && !lesson.passed) { lesson.broken++; if (lesson.broken >= lesson.need) learned(); hud(); } return; }
    if (f.boss) { api.say(f.boss + ' is down', '', 1800); if (M.lastBlow && by && by.kid === 'tam') { S.flags.last = true; speak(by, pick(PRINCE.lines.blow), 4, true); } }
    if (by && by.kind === 'knight' && by.kn && rnd() < 0.5) banter(by, 'kill');
    const g = f.grp; if (g && g.awake && !g.cleared && g.list.every(o => !o.alive)) { g.cleared = true; K.hp = Math.min(K.max, K.hp + 18); { const hob = api.F().some(k => k.kid === 'hob' && k.alive), ex = hob ? 14 : 0; if (hob) K.hp = Math.min(K.max, K.hp + ex); for (const k of api.F()) if (k.kind === 'knight' && k.alive && !k.escort) k.hp = Math.min(k.max, k.hp + 20 + ex); if (hob && rnd() < 0.6) later(0.8, () => { const h = api.F().find(k => k.kid === 'hob' && k.alive); if (h) speak(h, 'Flask. Pass it round. Do not ask what is in it.', 3.2, true); }); } api.allies(); api.pop(K, 'a moment to breathe', 'good'); if (!M.first) folkSay('clear'); }
    hud();
  };

  /* ---------- per-frame mission logic ---------- */
  function wave() {
    const W = M.waves[S.wave++], ot = M.objective, def = Array.isArray(W) ? { units: W } : W, from = def.from || (ot.from ? ot.from[(S.wave - 1) % ot.from.length] : 'east');
    const g = group({ at: from, units: def.units, goal: true }, true); if (def.bark && g.list[0]) speak(g.list[0], def.bark, 2.8, true, 'foe'); else if (S.wave === 1 && ot.type === 'hold') speak(g.list[0], ot.lit === 'fire' ? 'There! By the fire!' : 'Put that fire out!', 2.6, true, 'foe');
    api.sfx('wave'); snd('horn'); S.waveT = def.gap || (ot.type === 'hold' ? 13 : 26); if (S.wave > 1) turn(); hud();
  }
  function ignite(h) { h.lit = true; h.burn = Math.max(h.burn, 0.12); h.fl = { x: h.x - 1.5, y: h.y - 1.5, z: 1.5, s: 1.2 }; B.flames.push(h.fl); h.lt = { x: h.x - 0.8, y: h.y - 0.8, z: 2, r: 6, col: [1.0, 0.55, 0.22], p: 1.3 }; E.lights().push(h.lt); api.sfx('boom'); snd('fire'); api.say('Fire!', 'Stand by it to beat it out', 1800); }
  function douse(h) { h.lit = false; h.burn = 0; const i = B.flames.indexOf(h.fl); if (i >= 0) B.flames.splice(i, 1); const j = E.lights().indexOf(h.lt); if (j >= 0) E.lights().splice(j, 1); h.fl = null; api.pop(api.K(), 'the fire is out', 'good'); snd('success'); }
  A.update = function (dt) {
    if (!S || S.done) return; S.t += dt; const K = api.K(), F = api.F(), Z = A.zone;
    try { wayTalk(dt, K, F); } catch (e) { }
    if (torch) { torch.x = K.x; torch.y = K.y; }
    for (const g of S.drag) { g.t += dt; if (g.t < 7) { g.x += g.vx * dt; g.y += g.vy * dt; if (rnd() < dt * 5) api.dust(g.x, g.y, 2); } }
    if (S.mount) { const mt = S.mount; for (const f of F) if (f === K || (f.kind === 'knight' && f.kn && !f.escort)) { if (f.alive && f.state !== 'roll') f.p.z = mt.on ? 0.6 : 0; }
      if (mt.on && F.some(f => f.team === 1 && f.alive && !f.sleep && !f.flee && Math.hypot(f.x - K.x, f.y - K.y) < 3.2)) dismount(true); }
    if (M && !S.flags.bryn && K.alive && K.hp < K.max * 0.35) { const b = F.find(f => f.kid === 'bryn' && f.alive); if (b) { S.flags.bryn = true; K.hp = Math.min(K.max, K.hp + Math.round(K.max * 0.3)); K.ifr = Math.max(K.ifr || 0, 1.6); b.x = K.x + Math.cos(K.face) * 0.9; b.y = K.y + Math.sin(K.face) * 0.9; b.hp = Math.min(b.max, b.hp + 30); speak(b, 'Behind me, sire. NOW. That is not a request.', 3.4, true); api.pop(K, 'Bryn stands fast', 'good'); api.allies(); } }
    if (training) { K.hp = K.max; if (lesson) { let n = 0; for (const f of F) if (f.team === 1 && f.alive) n++; S.respawn = (S.respawn || 0) - dt; if (n < 5 && S.respawn <= 0) { dummy(tick++); S.respawn = 0.7; } } return; }
    if (!M) return;
    if (S.lobs.length) lobsUpdate(dt);
    for (const w of S.walkers) { if (w.done) continue; w.wait -= dt; if (w.wait > 0) continue; const dx = w.to[0] - w.x, dy = w.to[1] - w.y, d = Math.hypot(dx, dy) || 1; if (d < 0.6) { w.done = true; continue; } w.x += dx / d * w.sp * dt; w.y += dy / d * w.sp * dt; w.p.moving = true; w.p.phase = (w.p.phase || 0) + dt * w.sp * 2.7; w.p.fx = dx / d; w.p.fy = dy / d; }
    if (S.sights.length) sightsUpdate(dt);
    S.talkT -= dt; if (S.talkT <= 0 && S.talk.length) { const l = S.talk.shift(); S.talkT = 2.6 + l.text.length * 0.022; sayAs(l.k, l.text, S.talkT + 0.2); }
    for (const q of S.q) if (!q.done && S.t >= q.t) { q.done = true; q.fn(); } if (S.q.length > 40) S.q = S.q.filter(q => !q.done);
    if (M.nofail && K.alive && K.hp < K.max * 0.24) {      // the first ride cannot be lost: Ser Wat hauls him up and they go on
      K.hp = Math.round(K.max * 0.65); K.ifr = Math.max(K.ifr || 0, 1.6); api.pop(K, 'hauled up', 'good'); api.sfx('block'); if (M.objective.light) S.left = Math.max(12, S.left - 10);
      for (const f of F) if (f.team === 1 && f.alive) { const dx = f.x - K.x, dy = f.y - K.y, d = Math.hypot(dx, dy) || 1; if (d < 3) { f.kx += dx / d * 7; f.ky += dy / d * 7; api.stagger(f, 1.2); } }
      sayAs(M.with && M.with[0] || 'wat', pick(['Up, Your Grace. I have you. There is nothing wrong with you that standing will not mend.', 'I have picked you up, Your Grace. I shall put myself in front again. It is where I was meant to be.']), 4); }
    for (const k in S.npc) { const n = S.npc[k], p = n.p; let tx = n.x, ty = n.y, sp = 0;
      if (n.follow) { let foe = null, fd = 5.2; for (const f of F) if (f.team === 1 && f.alive && !f.sleep && f.spec.beast !== 'stag') { const d = Math.hypot(f.x - n.x, f.y - n.y); if (d < fd) { fd = d; foe = f; } }
        if (foe) { tx = n.x + (n.x - foe.x) / fd * 2; ty = n.y + (n.y - foe.y) / fd * 2; sp = 2.9; } else { tx = K.x - Math.cos(K.face) * 2.3 + (k === 'ambrose' ? 0.7 : -0.7); ty = K.y - Math.sin(K.face) * 2.3 + 0.5; const d = Math.hypot(tx - n.x, ty - n.y); sp = d > 1.1 ? Math.min(3.3, d * 1.6) : 0; } }
      const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy) || 1; p.moving = sp > 0.2;
      if (p.moving) { n.x += dx / d * sp * dt; n.y += dy / d * sp * dt; const q = free(n.x, n.y, 0.3); n.x += (q[0] - n.x) * 0.5; n.y += (q[1] - n.y) * 0.5; p.phase = (p.phase || 0) + dt * sp * 2.7; p.fx = dx / d; p.fy = dy / d; }
      else { const kx = K.x - n.x, ky = K.y - n.y, kd = Math.hypot(kx, ky) || 1; p.fx = kx / kd; p.fy = ky / kd; } }
    if (!S.flags.folk && S.t > 4.5 && !M.first) { S.flags.folk = true; folkSay('start'); }
    if (!S.flags.road && S.t > 9 && !M.first && !S.groups.some(g => g.awake)) { S.flags.road = true; const D = GD(), G = game(), day = G && G.S && G.S.day || M.day, k = F.find(f => f.kind === 'knight' && f.alive && f.kn && D && D.KNIGHTS && D.KNIGHTS[f.kid]); if (k) { const wk = D.KNIGHTS[k.kid].week || {}, l = wk[Math.max(1, Math.min(4, Math.ceil(day / 7)))]; if (l && l.length) speak(k, pick(l), 5, true); } }
    // groups wake when the party comes close or one of them is touched
    for (const g of S.groups) {
      if (g.awake) continue; let wake = false;
      for (const f of F) if (f.team === 0 && f.alive && Math.hypot(f.x - g.at[0], f.y - g.at[1]) < g.aggro) wake = true;
      for (const o of g.list) if (o.alive && (o.hp < o.max || Math.hypot(o.x - o.home[0], o.y - o.home[1]) > 2.4)) wake = true;
      if (!wake) continue; g.awake = true; let first = null;
      for (const o of g.list) if (o.alive) { o.sleep = false; o.cd = 0.4 + rnd() * 1.2; first = first || o; }
      if (first) { if (first.spec.beast) { api.sfx('hurt'); api.pop(first, first.spec.beast === 'wolf' ? 'snarl' : first.spec.beast === 'bear' ? 'ROAR' : 'SQUEAL', 'hurt'); } else { api.sfx('wave'); if (g.bark) speak(first, g.bark, 2.6, true, 'foe'); } }
      const b = g.list.find(o => o.boss && o.alive); if (b) api.say(b.boss, '', 1700);
      const kn = F.filter(f => f.kind === 'knight' && f.alive && f.kn); if (kn.length && !M.first) banter(pick(kn), 'aggro'); else if (!M.first) folkSay('fight');
    }
    // banter
    S.banter -= dt; const kns = F.filter(f => f.kind === 'knight' && f.alive && f.kn);
    if (!S.flags.start && S.t > 0.8) { S.flags.start = true; if (kns.length && !M.first) { banter(kns[0], 'start', true); if (kns.length > 1) { const S0 = S; setTimeout(() => { if (S === S0 && !S.done && kns[1].alive) banter(kns[1], 'start', true); }, 2600); } } }
    if (S.prince && !S.flags.tam && S.t > 9) { S.flags.tam = true; const w = kns.find(k => ABOUT_TAM[k.kid]); if (w) speak(w, pick(ABOUT_TAM[w.kid]), 4, true); }
    if (K.hp < K.max * 0.4 && !S.flags.hurt) { S.flags.hurt = true; if (kns.length) banter(pick(kns), 'hurt', true); }
    // objectives
    for (const f of F) if (f.keep) { if (f.state === 'idle' && f.alive) { f.state = 'wind'; f.st = f.keep.st; f.atk = f.keep.atk; f.face = f.keep.face; } f.keep = null; }
    const ot = M.objective, near = (p, r) => Math.hypot(K.x - p[0], K.y - p[1]) < r, foes = F.filter(f => f.team === 1 && f.alive), up = foes.filter(f => !f.sleep).length, boss = foes.find(f => f.boss);
    if (S.cleared) { beat(dt); S.hudT -= dt; if (S.hudT <= 0) hud(); return; }
    if (ot.type === 'burn') burnUpdate(dt, ot); else
    if (ot.type === 'steps') stepUpdate(dt, foes);
    else if (ot.type === 'clear') { if (S.groups.filter(g => g.goal).every(g => g.list.every(o => !o.alive))) { const mo = M.more && M.more[S.moreI || 0];      // not one batch of them: the next comes up
        if (mo) { S.moreI = (S.moreI || 0) + 1; const g = group({ at: mo.from || 'east', units: mo.units, goal: true, fac: mo.fac }, true); if (mo.bark && g.list[0]) speak(g.list[0], mo.bark, 2.8, true, 'foe'); api.sfx('wave'); snd('horn'); api.say(mo.say || 'More of them', '', 1800); hud(); } else finish('success'); } }
    else if (ot.type === 'leader') {
      if (!boss) finish('success');
      else if (M.lastBlow && S.prince && !S.flags.setup && boss.hp < boss.max * 0.22) { S.flags.setup = true; boss.spent = true; boss.tele = 0; api.stagger(boss, 7); api.say('It is down', 'Stand back: let the prince finish it', 3000); speak(S.prince, pick(PRINCE.lines.ready), 3.5, true); }
      else if (boss.spent && boss.state !== 'stag' && !S.flags.up) { S.flags.up = true; boss.spent = false; api.pop(boss, 'it is up again', 'hurt'); }
    }
    else if (ot.type === 'duel') { if (!boss) finish('success'); else if (boss.hp <= boss.max * 0.15) { boss.sleep = true; boss.state = 'idle'; api.pop(boss, 'I yield!', 'good'); finish('success'); } else if (K.hp <= K.max * 0.12 && M.gentle) { K.hp = Math.max(1, K.hp); finish('failure', 'yield'); } }
    else if (ot.type === 'hunt') { S.left -= dt; if (!boss) finish('success'); else if (S.left <= 0) finish('failure', 'gone'); }
    else if (ot.type === 'rescue') {
      const c0 = S.caps[0];
      if (!c0.free) { const g = spot(ot.at), held = foes.some(f => !f.sleep && Math.hypot(f.x - g[0], f.y - g[1]) < 3.4); if (near(g, 1.5) && held && !(S.warnT > 0)) { S.warnT = 4; api.pop(K, 'drive the guards off first', 'info'); } S.warnT = (S.warnT || 0) - dt; if (near(g, 1.5) && !held) { const d = spot(ot.at); S.caps.forEach((c, i) => { c.free = true; c.p.sit = false; if (S.caps.length === 1) { c.x = d[0]; c.y = d[1]; } }); S.phase = 'return'; api.sfx('parry'); snd('success'); api.say(ot.calm ? 'They are found' : ot.n > 1 ? 'They are free' : 'Elspeth is out', (ot.calm ? 'Walk them out to ' : 'Take ' + (ot.n > 1 ? 'them' : 'her') + ' back to ') + (ot.home || 'the trailhead'), 2600);
        speak(c0, ot.line ? pick(ot.line) : ot.child ? pick(['Are you the king? You came.', 'I want to go home.']) : ot.n > 1 ? pick(['Bless you. Which way? Quickly.', 'We thought nobody was coming.']) : pick(['About time. I had the lock half done.', 'You\'re the king? You\'re shorter than on the coins.']), 3.4, true); ambush(); turn(); hud(); if (ot.stay) return finish('success'); } }
      else { let ok = true; S.caps.forEach((c, i) => { const L = i ? S.caps[i - 1] : K, dx = L.x - c.x, dy = L.y - c.y, d = Math.hypot(dx, dy), gap = i ? 0.75 : 1.2; c.p.moving = d > gap + 0.1; if (d > gap + 0.1) { const sp = d > 5 ? 6.5 : Math.min(3.2, (d - gap + 0.3) * 3); const x0 = c.x, y0 = c.y, sd = c.side > 0 ? (i % 2 ? 1 : -1) : 0; c.x += (dx / d - dy / d * sd * 1.4) * sp * dt; c.y += (dy / d + dx / d * sd * 1.4) * sp * dt; c.p.phase = (c.p.phase || 0) + dt * sp * 2.7; c.p.fx = dx / d; c.p.fy = dy / d; const p = d > 5 ? [c.x, c.y] : free(c.x, c.y, 0.3); c.x += (p[0] - c.x) * 0.5; c.y += (p[1] - c.y) * 0.5; c.side = (c.side || 0) - dt; if (Math.hypot(c.x - x0, c.y - y0) < sp * dt * 0.3 && c.side <= 0) { c.stuck = (c.stuck || 0) + dt; if (c.stuck > 0.5) { c.stuck = 0; c.side = 0.9; } } else if (c.side <= 0) c.stuck = 0; if (d > 6) { c.far = (c.far || 0) + dt; if (c.far > 4) { const q = free(L.x - dx / d * 1.2, L.y - dy / d * 1.2, 0.3); c.x = q[0]; c.y = q[1]; c.far = 0; } } else c.far = 0; } if (Math.hypot(c.x - Z.exit[0], c.y - Z.exit[1]) > 3.6) ok = false; });
        if (near(Z.exit, 1.6) && ok) finish('success'); }
    }
    else if (ot.type === 'fetch') {
      const it = S.item;
      if (!it.held) { const held = foes.some(f => !f.sleep && Math.hypot(f.x - it.x, f.y - it.y) < 2.6); if (near([it.x, it.y], 1.95) && held && !(S.warnT > 0)) { S.warnT = 4; api.pop(K, 'not with them standing over it', 'info'); } S.warnT = (S.warnT || 0) - dt; if (near([it.x, it.y], 1.95) && !held) { it.held = true; S.phase = 'return'; api.sfx('parry'); snd('success'); api.say('You have ' + ot.what, ot.keep ? '' : 'Now get it out of here', 2600); if (RUN) RUN.carry = ot.short; ambush(); turn(); hud(); if (ot.keep) return finish('success'); } }
      else if (near(Z.exit, 1.6)) finish('success');
    }
    else if (ot.type === 'hold') {
      if (S.phase === 'go') { if (near(spot(ot.at), M.startAt ? 3 : 1.5) && (M.startAt || !foes.some(f => !f.sleep && Math.hypot(f.x - K.x, f.y - K.y) < 3))) { S.phase = 'hold'; S.left = ot.secs; S.wave = 0; S.waveT = 3;
        if (ot.lit === 'beaconTop') { const b = Z.spots.beaconTop; B.flames.push({ x: b[0], y: b[1], z: b[2], s: 3.0 }); E.lights().push({ x: b[0], y: b[1], z: b[2] + 0.5, r: 9, col: [1.0, 0.6, 0.25], p: 1.4 }); api.sfx('boom'); api.shake(5); }
        const mg = ot.msg || ['The beacon is lit', 'Hold until the garrison answers']; api.say(mg[0], mg[1], 2800); turn(); hud(); } }
      else { S.left -= dt; S.waveT -= dt; if (S.waveT <= 0 && S.wave < M.waves.length && S.left > 8) wave(); if (S.left <= 0) finish('success'); }
    }
    else if (ot.type === 'defend' || ot.type === 'ambush') {
      S.waveT -= dt;
      if (S.wave < M.waves.length) { if (up === 0 && S.wave > 0) S.waveT = Math.min(S.waveT, 2.5); if (S.waveT <= 0) wave(); }
      else if (foes.length === 0) { if (S.houses.some(h => h.lit && !h.lost)) { if (!S.flags.mop) { S.flags.mop = true; api.say('They are beaten', 'Now the fires', 2200); } } else return finish('success'); }
      for (const h of S.houses) { if (h.lost || !h.lit) continue; const beat = near([h.x, h.y], 2.4) && !foes.some(f => !f.sleep && Math.hypot(f.x - K.x, f.y - K.y) < 1.8);
        h.burn += beat ? -dt / 2.4 : dt / (ot.burn || 17) * (Z.sky === 'rain' ? 0.75 : 1); h.beat = beat; if (h.fl) h.fl.s = 1.0 + h.burn * 2.6;
        if (h.burn <= 0) douse(h); else if (h.burn >= 1) { h.lost = true; S.lostN++; h.fl.s = 3.4; api.shake(4); if (S.lostN >= ot.lose) return finish('failure', 'lost'); api.say('A house is lost', 'One more and ' + ot.place + ' is gone', 2600); hud(); } }
    }
    else if (ot.type === 'escort') {
      const c = S.cart, e = Z.spots[ot.to]; if (Math.hypot(c.x - e[0], c.y - e[1]) < 1.9) return finish('success');
      (M.ambushAt || []).forEach((a, i) => { if (!S.flags['amb' + i] && c.wp > a.wp) { S.flags['amb' + i] = true; const g = group(a, true); if (a.bark && g.list[0]) speak(g.list[0], a.bark, 2.8, true, 'foe'); api.sfx('wave'); snd('horn'); turn(); } });
    }
    S.hudT -= dt; if (S.hudT <= 0) hud();
  };
  function ambush() { if (!M.ambush || S.flags.ambush) return; S.flags.ambush = true; for (const e of M.ambush) { const g = group(e, true); if (e.bark && g.list[0]) speak(g.list[0], e.bark, 2.8, true, 'foe'); } snd('horn'); }
  // where the player should be heading: { at: [x, y, z] marker, go: [x, y] }
  A.hint = function () {
    if (!M || !S || S.done) return null; const Z = A.zone, ot = M.objective, sp = n => Z.spots[n], F = api.F(), boss = F.find(f => f.boss && f.alive && f.team === 1 && !f.sleep);
    if (S.phase === 'look') { const q = S.sights.find(q => q.must && !q.seen); if (q) return { at: [q.x, q.y, 1.7], go: [q.x, q.y], word: q.word || 'Look' }; }
    if (S.open) { const w = waySpot(); return w ? { at: [w[0], w[1], 2.1], go: w, word: M.st.wayWord || 'This way' } : null; }
    if (S.cleared) return null;
    if (ot.type === 'burn') { const K = api.K(); let b = null, bd = 1e9; for (const q of S.burns) if (!q.lit) { const d = Math.hypot(q.x - K.x, q.y - K.y); if (d < bd) { bd = d; b = q; } } return b ? { at: [b.x, b.y, 2.4], go: [b.x, b.y], word: ot.word || 'Burn it', fire: true } : null; }
    if (ot.type === 'steps') { const st = ot.steps[S.step]; if (!st || !st.at || S.flags.ending) return null; const p = spot(st.at), foe = F.some(f => f.team === 1 && f.alive && !f.sleep && !f.flee); return { at: st.mark ? [p[0], p[1], 2.0] : null, go: p, loose: foe && !!st.kill, still: !!st.still, word: RUN && st.mark ? st.word || null : null }; }
    if (S.phase === 'return') return { at: [Z.exit[0], Z.exit[1], 1.9], go: Z.exit, word: RUN ? 'The way out' : null };
    if (ot.type === 'rescue') { const c = S.caps[0]; return { at: [c.x, c.y, 2.1], go: spot(ot.at) }; }
    if (ot.type === 'fetch') return { at: [S.item.x, S.item.y, 1.9], go: [S.item.x, S.item.y], word: RUN ? 'The ' + ot.short : null };
    if (RUN && (ot.type === 'clear' || ot.type === 'leader')) { let g = null; for (const q of S.groups) if (!q.awake && (q.goal || ot.type === 'leader' && q.list.some(o => o.boss)) && q.list.some(o => o.alive)) { g = q; break; } if (g && !F.some(f => f.team === 1 && f.alive && !f.sleep)) return { at: null, go: g.at, loose: true }; }
    if (ot.type === 'hold') { const b = ot.lit === 'beaconTop' ? sp('beaconTop') : null; return S.phase === 'go' ? { at: b ? [b[0], b[1], 4.9] : [spot(ot.at)[0], spot(ot.at)[1], 2], go: spot(ot.at) } : { at: null, go: spot(ot.at), loose: true }; }
    if (ot.type === 'defend') { const h = S.houses.find(h => h.lit && !h.lost); return h ? { at: [h.x, h.y, 2.4], go: [h.x, h.y], fire: true } : null; }
    if (ot.type === 'escort') { const c = S.cart; return c.halt === 'far' ? { at: [c.x, c.y, 2.2], go: [c.x, c.y] } : { at: null, go: [c.x + Math.cos(c.face) * 1.6, c.y + Math.sin(c.face) * 1.6], loose: true }; }
    if (boss && (ot.type === 'hunt' || ot.type === 'duel')) return { at: null, go: [boss.x, boss.y] };
    return null;
  };
  function hud() {
    if (!S) return; S.hudT = 0.3; const el = $('wave'), F = api.F(); let t = '';
    if (training) t = lesson ? (lesson.passed ? WNAMES[lesson.id] + ' — learned' : WNAMES[lesson.id] + ' — straw men broken ' + lesson.broken + ' / ' + lesson.need) : '';
    else if (M && S.cleared && !S.done) { const q = S.sights.find(q => q.must && !q.seen); t = (RUN ? (RUN.i + 1) + '/' + RUN.n + ' · ' : '') + (S.phase === 'look' && q ? (q.hud || 'Look at what they left') : S.open ? (M.st.wayHud || 'Go on: ' + (M.st.wayWord || 'this way')) : ''); }
    else if (M) { const ot = M.objective, left = F.filter(f => f.team === 1 && f.alive && f.grp && f.grp.goal).length, b = F.find(f => f.boss && f.alive), sec = Math.max(0, Math.ceil(S.left || 0)) + 's';
      if (ot.type === 'steps') { const st = ot.steps[S.step]; t = S.flags.dark ? 'The light has gone: ride for home' : (st ? st.hud : '') + (ot.light ? ' · light ' + '▮'.repeat(Math.max(0, Math.ceil(S.left / ot.light * 6))) + '▯'.repeat(6 - Math.max(0, Math.ceil(S.left / ot.light * 6))) : ''); }
      else if (ot.type === 'clear') t = 'Clear them out · ' + left + ' left';
      else if (ot.type === 'leader') t = b ? (b.spent ? 'Let Prince Tam finish it' : (b.spec.clerk ? 'Stop ' : 'Kill ') + b.boss) : '';
      else if (ot.type === 'duel') t = b ? 'Single combat · ' + b.boss : '';
      else if (ot.type === 'hunt') t = 'The hunt · ' + sec;
      else if (ot.type === 'rescue') t = S.phase === 'return' ? 'Bring ' + (ot.short || 'Elspeth') + ' back to ' + (ot.home || 'the trailhead') : 'Reach ' + (ot.short || 'the cage') + ' ' + (ot.where || 'in the camp');
      else if (ot.type === 'fetch') t = S.phase === 'return' ? 'Carry the ' + ot.short + ' out' : 'Take the ' + ot.short + ' from ' + (ot.where || 'the tomb');
      else if (ot.type === 'hold') t = S.phase === 'hold' ? (ot.hud || 'Hold the beacon') + ' · ' + sec : ot.lit === 'beaconTop' ? 'Light the old beacon' : 'Reach the fire';
      else if (ot.type === 'defend') t = ot.place + ' · ' + (S.houses.length - S.lostN) + ' of ' + S.houses.length + ' standing' + (S.houses.some(h => h.lit && !h.lost) ? ' · FIRE' : '') + ' · wave ' + Math.max(1, S.wave) + '/' + M.waves.length;
      else if (ot.type === 'ambush') t = 'Break the ambush · wave ' + Math.max(1, S.wave) + '/' + M.waves.length + ' · ' + F.filter(f => f.team === 1 && f.alive).length + ' left';
      else if (ot.type === 'burn') t = (ot.hud || 'Burn them') + ' · ' + S.burns.filter(b => b.lit).length + ' of ' + (ot.need || S.burns.length);
      else if (ot.type === 'escort') { const c = S.cart; t = c.halt === 'far' ? (ot.name || 'The cart') + ' is waiting for you' : c.halt ? (ot.name || 'The cart') + ' has stopped: clear the road' : 'Escort ' + (ot.name || 'the cart').toLowerCase(); } }
    if (M && RUN && !S.cleared && t) t = (RUN.i + 1) + '/' + RUN.n + ' · ' + t;
    if (el.textContent !== t) el.textContent = t;
  }
  function finish(outcome, why) {
    if (!S || S.done) return;
    if (outcome === 'success' && S.cleared !== 2) { if (S.cleared) return; if (S.sights.some(q => q.must && !q.seen) || (RUN && RUN.i < RUN.n - 1)) { S.cleared = 1; nextBeat(); return; } }
    S.done = outcome; api.finish(); wayHide(); const K = api.K(), alone = S.n === 0 && !(RUN && RUN.down.length), win = outcome === 'success', bonus = win && M.bonus && S.flags.last;
    const gentle = !win && (why !== 'fell' || M.objective.type === 'duel'), xp = (M.reward.xp || 20);
    const base = win ? M.reward : (M.penalty || (gentle ? { approval: -1, gold: 0, renown: 0 } : { approval: -3, gold: 0, renown: -1 }));
    const reward = { approval: base.approval + (bonus ? M.bonus.approval : 0), gold: base.gold, renown: (win && alone && !M.solo ? Math.ceil(base.renown * 1.5) : base.renown) + (bonus ? M.bonus.renown : 0), xp: win ? xp + (bonus ? M.bonus.xp : 0) : Math.round(xp * 0.25) };
    const detail = { id: M.id, outcome, why: win ? (bonus ? 'last-blow' : 'won') : why || 'fell', reward, party: partyFor(), alone, weapon: WNAMES[weapon], knightsDown: (RUN ? RUN.down.filter(id => S.down.indexOf(id) < 0) : []).concat(S.down), kills: (RUN ? RUN.kills : 0) + api.state().kills, seconds: Math.round((RUN ? RUN.secs : 0) + S.t), stretches: RUN ? RUN.n : 1, reached: RUN ? RUN.i + 1 : 1, hp: Math.round(K.hp), hpMax: K.max, prince: !!M.prince, princeLastBlow: !!bonus, day: M.day, ambrose: !!S.npc.ambrose, full: M.first ? S.bag >= 3 : undefined, gathered: M.first ? S.bag : undefined };
    detail.weapons = CARRY.slice(); detail.mounted = !!S.mount; A.results[M.id] = detail; swapBtn();
    try { if (SQ() && game()) { const laid = SQ().report(detail); detail.laid = laid; } } catch (e) { console.warn(e); }
    let endLine = null; if (win && S.way && S.way.q.end.length) { const r = S.way.q.end.shift(), who = r[0] === 'The King' ? K : api.F().find(f => f.kind === 'knight' && f.alive && f.kn && f.kn.name === r[0]) || S.npc[Object.keys(S.npc).find(k => S.npc[k].name === r[0])]; if (who) { endLine = r; speak(who, r[1], 5, true, null, r[0] === 'The King' ? 'The King' : who.name || null); } }
    if (win && endLine) { api.sfx('wave'); snd('success'); api.say('Done', '', 1800); } else
    if (win) { api.sfx('wave'); snd('success'); api.say(M.objective.type === 'duel' ? 'He yields' : M.first ? (S.bag >= 3 ? 'The bag is full' : 'Home, with what there is') : 'Done', M.first ? 'Ride for home' : '', 1800); const kn = api.F().filter(f => f.kind === 'knight' && f.alive && f.kn); if (kn.length && !M.first) banter(pick(kn), 'win', true); else folkSay('win'); }
    else { folkSay('lose'); snd('failure'); const t = { fell: ['The king has fallen', 'He is carried home'], prince: ['The prince is down', 'He is carried home, furious'], lost: [M.objective.type === 'escort' ? 'They are lost' : M.objective.place + ' is burning', ''], gone: ['It is gone', 'Over the ridge and away'], yield: ['The king yields', ''] }[detail.why] || ['It is over', '']; api.say(t[0], t[1], 2400); }
    notify('missionDone', M.id, outcome, detail);
    setTimeout(() => { if (S && S.done) resultCard(detail); }, endLine ? 4600 : win ? 2000 : 2600);
  }
  function learned() {
    lesson.passed = true; const name = WNAMES[lesson.id]; if (!A.learned.includes(name)) A.learned.push(name);
    try { localStorage.setItem('harrowmark.learned', JSON.stringify(A.learned)); } catch (e) { }
    api.sfx('wave'); snd('success'); api.say(name, 'learned', 2000); speak(S.bryn, pick(['Acceptable.', 'That will do, sire.', 'Good. Do it like that when it matters.']), 3, true); notify('weaponLearned', name);
    const id = lesson.id; setTimeout(() => { if (drill) return drillHome(true); if (lesson && lesson.id === id && lesson.passed) { A.paused = true; yardCard(name); } }, 2200);
  }

  /* ---------- AI for everything combat.js does not know ---------- */
  A.ai = function (f, dt) {
    f.mx = f.my = 0; if (f.flee) { if (f.state !== 'idle') return; const K = api.K(), dx = f.x - K.x, dy = f.y - K.y, d = Math.hypot(dx, dy) || 1; f.mx = dx / d * 4.8; f.my = dy / d * 4.8; f.face = Math.atan2(dy, dx); return; }
    if (f.escort) return cartAI(f, dt);
    if (f.kind === 'knight') return companion(f, dt);
    if (f.sleep) { if (f.state !== 'idle') return; f.wt -= dt; if (f.wt <= 0) { f.wt = 2 + rnd() * 4; const a = rnd() * TAU, r = rnd() * f.roam; f.wx = f.home[0] + Math.cos(a) * r; f.wy = f.home[1] + Math.sin(a) * r; }
      if (f.wx !== undefined) { const dx = f.wx - f.x, dy = f.wy - f.y, d = Math.hypot(dx, dy); if (d > 0.15) { const sp = Math.min(f.spec.beast ? 1.2 : 0.8, d * 2); f.mx = dx / d * sp; f.my = dy / d * sp; f.face = Math.atan2(dy, dx); } } return; }
    const b = f.spec.beast; if (b === 'dummy') return; if (b === 'wolf') wolf(f, dt); else if (b === 'boar' || b === 'bear') boar(f, dt); else if (b === 'stag') stag(f, dt); else if (f.cap) captain(f, dt); else if (f.spec.lob) sapper(f, dt); else if (f.spec.duel) duelist(f, dt); else if (f.torchman) torchman(f, dt); else if (f.kind === 'archer') api.aiArcher(f, dt); else api.aiMelee(f, f.eng);
  };
  function wolf(e, dt) {
    const t = e.tgt; if (!t || !t.alive || e.state !== 'idle') return;
    const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), At = e.spec.atk, sp = e.spec.speed; e.face = ang; e.back = (e.back || 0) - dt;
    if (e.eng && e.cd <= 0 && e.back <= 0) {        // its turn: run in and lunge
      if (d > At.reach + At.lunge * 0.8 + t.r) { e.mx = dx / d * sp; e.my = dy / d * sp; }
      else { api.attack(e, ang, At); e.cd = At.cd * (0.8 + rnd() * 0.5); e.back = 1.0 + rnd() * 0.6; e.dir = rnd() < 0.5 ? 1 : -1; }
    } else {                                         // circle just out of reach, backing off after a bite
      const R = (e.back > 0 ? 3.9 : 2.9) + e.orb * 0.9, tx = -dy / d * e.dir, ty = dx / d * e.dir, rad = clamp((d - R) * 1.4, -1, 1);
      e.mx = (tx * 0.75 + dx / d * rad) * sp * 0.72; e.my = (ty * 0.75 + dy / d * rad) * sp * 0.72; e.face = Math.atan2(e.my, e.mx);
      if (rnd() < dt * 0.25) e.dir = -e.dir;
    }
  }
  function boar(e, dt) {
    const t = e.tgt; if (!t || !t.alive) { e.tele = 0; return; } if (e.state !== 'idle') { e.tele = 0; return; }
    const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), s = e.spec, sp = s.speed;
    if (e.tele > 0) { e.tele -= dt; if (e.tele > 0.25) e.face = ang; if (e.tele <= 0) { api.roll(e, e.face, s.run, s.run / 8.5, 0, Object.assign({}, s.charge)); e.cd2 = 3.6 + rnd(); } return; }
    e.cd2 = (e.cd2 || 1.2) - dt; e.face = ang;
    if (e.cd2 <= 0 && d > 2.2 && d < s.run + 1) { e.tele = 0.95; api.sfx('drum'); return; }
    if (d > s.atk.reach * 0.8 + t.r) { e.mx = dx / d * sp; e.my = dy / d * sp; } else if (e.cd <= 0) { api.attack(e, ang, s.atk); e.cd = s.atk.cd * (0.85 + rnd() * 0.3); }
  }
  function duelist(e, dt) {      // a trained fighter: presses, lunges on a tell, gives ground after taking three
    const t = e.tgt; if (!t || !t.alive) return; if (e.state !== 'idle') { e.tele = 0; return; }
    const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), s = e.spec;
    if (e.tele > 0) { e.tele -= dt; if (e.tele > 0.2) e.face = ang; if (e.tele <= 0) { api.roll(e, e.face, s.run, s.run / 9, 0, Object.assign({}, s.charge)); e.cd2 = 4 + rnd() * 2; } return; }
    e.cd2 = (e.cd2 === undefined ? 3 : e.cd2) - dt;
    if (e.hurtN >= 3) { e.hurtN = 0; api.roll(e, ang + Math.PI + (rnd() - 0.5) * 1.4, 2.2, 0.28, 0.2); return; }
    if (e.cd2 <= 0 && d > 1.9 && d < s.run + 0.8) { e.tele = 0.62; api.sfx('drum'); return; }
    api.aiMelee(e, true);
  }
  function stag(e, dt) {        // runs from whoever is nearest, to whichever end of the place is furthest from them; tires, rests, runs again
    if (e.state !== 'idle') return; let dn = 1e9, nx = null; for (const f of api.F()) if (f.team === 0 && f.alive) { const d = Math.hypot(f.x - e.x, f.y - e.y); if (d < dn) { dn = d; nx = f; } }
    if (e.wind === undefined) e.wind = 4.5; if (!nx || dn > 7) { e.wind = Math.min(4.5, e.wind + dt * 0.8); return; }
    e.th2 = (e.th2 || 0) - dt;
    if (e.th2 <= 0 || !e.to) { e.th2 = 0.7; let best = -1e9; for (const P of A.zone.paths) for (const n of P) { const dk = Math.hypot(n[0] - nx.x, n[1] - nx.y), de = Math.hypot(n[0] - e.x, n[1] - e.y) || 1, dot = ((n[0] - e.x) * (nx.x - e.x) + (n[1] - e.y) * (nx.y - e.y)) / (de * dn), sc = dk - de * 0.3 - (dot > 0.4 && de > 1 ? 7 : 0); if (sc > best) { best = sc; e.to = n; } } }
    const tired = e.wind <= 0; if (tired) { e.rest = (e.rest || 0) + dt; if (e.rest > 2.6) { e.wind = 4.5; e.rest = 0; } else if (e.rest < dt * 1.5) api.pop(e, 'winded', 'info'); } else e.wind -= dt;
    const sp = tired ? 1.3 : e.spec.speed; let dx = e.to[0] - e.x, dy = e.to[1] - e.y, d = Math.hypot(dx, dy); if (d < 0.6) { dx = e.x - nx.x; dy = e.y - nx.y; d = dn || 1; }
    e.jump = (e.jump || 0) - dt; if (!tired && dn < 2.1 && e.jump <= 0) { e.jump = 2.4; const side = rnd() < 0.5 ? 1 : -1, ax = (e.x - nx.x) / dn, ay = (e.y - nx.y) / dn, q = free(e.x + (ax * 0.5 - ay * side) * 3.4, e.y + (ay * 0.5 + ax * side) * 3.4, 0.4); api.roll(e, Math.atan2(q[1] - e.y, q[0] - e.x), Math.max(1.2, Math.hypot(q[0] - e.x, q[1] - e.y)), 0.3, 0.32); api.pop(e, 'it bounds away', 'info'); e.wind -= 0.5; return; }
    e.mx = dx / d * sp; e.my = dy / d * sp; e.face = Math.atan2(dy, dx);
  }
  function torchman(e, dt) {     // goes straight for a house and puts a brand to it unless somebody stops him
    let h = e.torch; if (!h || h.lost || h.lit) { let bd = 1e9; h = null; for (const x of S.houses) if (!x.lit && !x.lost) { const d = Math.hypot(x.x - e.x, x.y - e.y) + (x.claim || 0) * 3; if (d < bd) { bd = d; h = x; } } e.torch = h; if (h) h.claim = (h.claim || 0) + 1; }
    if (!h) { e.torchman = false; return api.aiMelee(e, e.eng); } if (e.state !== 'idle') { e.ign = 0; return; }
    const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (d > 1.1) { e.mx = dx / d * e.spec.speed; e.my = dy / d * e.spec.speed; e.face = Math.atan2(dy, dx); e.ign = 0; } else { e.face = -2.35; e.ign = (e.ign || 0) + dt; h.ign = e.ign / 2.6; if (e.ign > 2.6) { ignite(h); h.ign = 0; e.torch = null; e.ign = 0; } }
  }
  function cartAI(c, dt) {
    const K = api.K(), R = A.zone.paths[0], t = R[Math.min(c.wp, R.length - 1)]; if (c.state !== 'idle') return;
    const threat = api.F().some(f => f.team === 1 && f.alive && !f.sleep && Math.hypot(f.x - c.x, f.y - c.y) < 3.4), far = Math.hypot(K.x - c.x, K.y - c.y) > 4.8; c.halt = threat ? 'threat' : far ? 'far' : null; if (c.halt) return;
    if (M && M.objective.type !== 'escort') { const kx = K.x - c.x, ky = K.y - c.y; if (Math.hypot(kx, ky) < 2.3 || kx * (t[0] - c.x) + ky * (t[1] - c.y) < 0) return; }      // only company: it keeps behind him
    const dx = t[0] - c.x, dy = t[1] - c.y, d = Math.hypot(dx, dy) || 1; c.stk = (c.stk || 0) + dt; if (c.stk > 2.5) { c.stk = 0; const moved = Math.hypot(c.x - (c.sx0 === undefined ? 1e9 : c.sx0), c.y - c.sy0); c.sx0 = c.x; c.sy0 = c.y; if (moved < 0.5 && c.wp < R.length - 1) { c.wp++; return; } }   // a waypoint it cannot stand on: take the next
    if (d < 0.5 || (d < 1.7 && api.obst.some(o => Math.hypot(o.x - t[0], o.y - t[1]) < o.r + c.r + 0.3))) { if (c.wp < R.length - 1) c.wp++; return; } let ux = dx / d, uy = dy / d;
    for (const o of api.obst) { const ox = o.x - c.x, oy = o.y - c.y, od = Math.hypot(ox, oy) || 1; if (od < o.r + c.r + 0.45 && ox * ux + oy * uy > 0) { const sd = ux * oy - uy * ox > 0 ? 1 : -1, tx = oy / od * sd, ty = -ox / od * sd; ux = tx - ox / od * 0.25; uy = ty - oy / od * 0.25; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; break; } }   // go round what is in the road
    c.mx = ux * c.spec.speed; c.my = uy * c.spec.speed; c.face = Math.atan2(uy, ux);
  }
  function companion(k, dt) {
    const K = api.K(), F = api.F(), kn = k.kn; if (k.state === 'aim' && (!k.tgt || !k.tgt.alive)) k.state = 'idle'; if (k.state !== 'idle' && k.state !== 'aim') return;
    let t = null, bd = kn.seek;
    for (const o of F) if (o.team === 1 && o.alive) { const dk = Math.hypot(o.x - k.x, o.y - k.y); if (o.sleep && dk > 2.5) continue; if (o.spent && kn.prince) { t = o; break; } const d = Math.hypot(o.x - K.x, o.y - K.y) + dk * 0.4 - (kn.bow && o.kind === 'archer' ? 3 : 0); if (d < bd) { bd = d; t = o; } }
    if (t && !(S.mount && S.mount.on)) { k.tgt = t; if (kn.bow && Math.hypot(t.x - k.x, t.y - k.y) > 2.0) api.aiArcher(k, dt); else if (k.state === 'idle') api.aiMelee(k, true); return; }
    if (k.state !== 'idle') return;
    const n = S.n || 1, a = K.face + Math.PI + (k.slot - (n - 1) / 2) * 0.85, sx = K.x + Math.cos(a) * 1.45, sy = K.y + Math.sin(a) * 1.45, dx = sx - k.x, dy = sy - k.y, d = Math.hypot(dx, dy);
    if (d > 0.35) { const sp = Math.min(S.mount && S.mount.on ? 6.2 : d > 4 ? 3.4 : k.spec.speed, d * 3); k.mx = dx / d * sp; k.my = dy / d * sp; k.face = Math.atan2(dy, dx); } else k.face = K.face;
  }

  /* ---------- horses: some rides are made mounted (game_squad.js MOUNTED).  Hold or drag to ride as to walk; tap the king to get down, tap the horse to mount ---------- */
  function wayTalk(dt, K, F) {
    if (typeof Rides === 'undefined' || !Rides.onTheWay || training || !M) return;
    if (!S.way) { let day = 0; try { day = (Rides.dayOf && Rides.dayOf(M.id)) || 0; const g = window.Game && Game.S; if (g && Rides.forDay) { const r = Rides.forDay(g.day); if (r && (r.mission === M.id || r.fallback === M.id)) day = g.day; } } catch (e) { }
      const names = party.map(k => KNIGHTS[k] && KNIGHTS[k].name).filter(Boolean); let rows = []; try { rows = day ? (Rides.onTheWay(day, names) || []) : []; } catch (e) { }
      S.way = { q: { start: [], mid: [], end: [] }, gap: 2.5, n0: F.filter(f => f.team === 1).length }; for (const r of rows) (S.way.q[r[2] === 'after' ? 'end' : r[2]] || S.way.q.mid).push(r); }
    const w = S.way; w.gap -= dt; if (w.gap > 0) return;
    if (RUN) { if (!RUN.way) RUN.way = w.q; else w.q = RUN.way; const busy = !quietNear(K.x, K.y, 6); let r = null; if (w.q.start.length && (RUN.i === 0 || !RUN.started)) r = w.q.start.shift(); else if (RUN.due > 0 && !busy) { RUN.due--; r = w.q.mid.shift() || null; if (RUN.i >= RUN.n - 1 && w.q.mid.length) RUN.due++; } if (!r) { w.gap = 0.5; return; }
      const who = r[0] === 'The King' ? K : F.find(f => f.kind === 'knight' && f.alive && f.kn && f.kn.name === r[0]); if (who) { speak(who, r[1], 3 + r[1].length * 0.03, true); w.gap = 4 + r[1].length * 0.035; } else w.gap = 0.2; return; }
    const foes = F.filter(f => f.team === 1 && f.alive), busy = foes.some(f => !f.sleep && !f.flee && Math.hypot(f.x - K.x, f.y - K.y) < 6);
    const dead = F.filter(f => f.team === 1 && !f.alive).length, st = w.q.start.length ? 'start' : (dead >= Math.max(1, Math.ceil(Math.max(w.n0, dead + foes.length) / 2)) && w.q.mid.length) ? 'mid' : (!foes.length && w.q.end.length) ? 'end' : null;
    if (!st || (busy && st !== 'end')) { w.gap = 0.5; return; } const r = w.q[st].shift(), who = r[0] === 'The King' ? K : F.find(f => f.kind === 'knight' && f.alive && f.kn && f.kn.name === r[0]);
    if (who) { speak(who, r[1], 3 + r[1].length * 0.03, true); w.gap = 4 + r[1].length * 0.035; } else w.gap = 0.2;
  }
  function dismount(forced) { const mt = S && S.mount, K = api.K(); if (!mt || !mt.on) return false; mt.on = false; K.mounted = false; mt.horse = { x: K.x - 0.5, y: K.y + 0.3, dir: Math.cos(K.face) - Math.sin(K.face) < 0 ? -1 : 1 }; mt.left = api.F().filter(f => f.kind === 'knight' && f.kn && f.alive && !f.escort).map((f, i) => ({ x: f.x - 0.5, y: f.y + 0.35, dir: i & 1 ? 1 : -1, coat: mt.coats[f.slot % mt.coats.length] }));
    for (const f of api.F()) if (f === K || f.kind === 'knight') f.p.z = 0; api.swap(weapon); api.dust(K.x, K.y, 6); api.pop(K, forced ? 'down, and armed' : 'on foot', 'info'); swapBtn(); return true; }
  function mountUp() { const mt = S && S.mount, K = api.K(); if (!mt || mt.on || !mt.horse || !K.alive) return false; if (api.F().some(f => f.team === 1 && f.alive && !f.sleep && !f.flee && Math.hypot(f.x - K.x, f.y - K.y) < 5)) { api.pop(K, 'not with them so close', 'info'); return true; } mt.on = true; K.mounted = true; K.x = mt.horse.x + 0.5; K.y = mt.horse.y - 0.3; mt.horse = null; mt.left = []; api.swap('ride'); api.pop(K, 'mounted', 'good'); swapBtn(); return true; }
  A.tap = function (g) { const mt = S && S.mount; if (!mt || A.paused || !M || S.done) return false; const K = api.K(); if (mt.on) return g.onKing ? dismount(false) : false; if (mt.horse && Math.hypot(g.wx - mt.horse.x - 0.3, g.wy - mt.horse.y + 0.3) < 1.3 && Math.hypot(K.x - mt.horse.x, K.y - mt.horse.y) < 3.2) return mountUp(); return false; };
  /* ---------- the second weapon: what he took from the armoury wall (Squad.ride().weapons); the button changes hands ---------- */
  function swapBtn() { const b = document.getElementById('swap'); if (!b) return; const two = !!(PREP && CARRY.length > 1 && M && !A.paused && !(S && S.done) && !(S && S.mount && S.mount.on)); b.style.display = two ? 'block' : 'none'; if (two) b.textContent = 'Take the ' + WNAMES[CARRY.find(k => k !== weapon) || CARRY[0]].toLowerCase(); }
  A.swap = function () { if (!PREP || CARRY.length < 2 || !M || A.paused || (S && S.done) || (S && S.mount && S.mount.on)) return false; const K = api.K(); if (K.state !== 'idle' && K.state !== 'block') return false; weapon = CARRY.find(k => k !== weapon) || CARRY[0]; api.swap(weapon); api.pop(K, WNAMES[weapon], 'good'); snd('click'); swapBtn(); return true; };
  /* ---------- speech ---------- */
  function speak(who, text, secs, force, cls, name) {
    if (!who || !text) return; if (!force && (S.banter > 0 || says.length > 1)) return; S.banter = 5 + rnd() * 4;
    for (const s of says) if (s.who === who) { s.el.remove(); s.dead = true; } says = says.filter(s => !s.dead);
    const el = document.createElement('div'); el.className = 'say ' + (cls || ''); el.innerHTML = (name ? '<b>' + name + '</b>' : who.kn ? '<b>' + who.kn.name.replace('Ser ', '') + '</b>' : who.p && who.p.name && cls !== 'foe' && who.p.name.length > 3 && !who.kind ? '<b>' + who.p.name + '</b>' : '') + text; $('pops').appendChild(el);
    says.push({ who, el, t: secs || 3 });
    while (says.length > 3) { says[0].el.remove(); says.shift(); }      // never more than three at once on a phone
  }
  function banter(k, ev, force) { if (k && k.kn && k.kn.lines[ev]) speak(k, pick(k.kn.lines[ev]), 3.6, force); }

  /* ================= drawing ================= */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function glow(x, y, R, t) {       // the torch the king's squire carries in the dark: brighten the baked pixels round him
    const cx = Math.round(E.sx(x, y)), cy = Math.round(E.sy(x, y, 0.5)), fr = E.frame, dep = E.dep, W = E.W, H = E.H, rr = R * (0.95 + 0.05 * Math.sin(t * 11) + 0.03 * Math.sin(t * 23)), ry = rr * 0.72;
    for (let iy = Math.max(0, cy - (ry | 0)); iy < Math.min(H, cy + ry); iy++) for (let ix = Math.max(0, cx - (rr | 0)); ix < Math.min(W, cx + rr); ix++) {
      const dx = (ix - cx) / rr, dy = (iy - cy) / ry, d2 = dx * dx + dy * dy; if (d2 >= 1) continue; const i = iy * W + ix; if (dep[i] < -1e8) continue;
      let v = 1 - d2; v = Math.floor(v * v * 5 + BAYER[(iy & 3) * 4 + (ix & 3)] / 16) / 5 * 0.62; if (v <= 0) continue;
      const p = fr[i], r = Math.min(255, (p & 255) * (1 + v * 1.2) + v * 14), g = Math.min(255, (p >> 8 & 255) * (1 + v * 0.95) + v * 8), b = Math.min(255, (p >> 16 & 255) * (1 + v * 0.6));
      fr[i] = 0xff000000 | (b << 16) | (g << 8) | r;
    }
  }
  A.drawUnder = function (t) {
    if (!S) return; const K = api.K(), Z = A.zone;
    if (torch && K.alive) glow(K.x, K.y, Z.id === 'mine' ? 150 : 120, t);
    const ring = (p, c, r) => api.sector(p[0], p[1], 0, (r || 0.9) + 0.12 * Math.sin(t * 4), 7, c, 0.55, 0.12);
    if (M && !S.done && S.cleared) { const h = A.hint(); if (h && h.go && S.open) ring(h.go, 0xffe27a, 0); } else
    if (M && !S.done) { const ot = M.objective, h = A.hint();
      if (h && h.go && ot.type === 'burn') { } else
      if (h && h.go && !h.loose && ot.type === 'steps') { if (h.at) ring(h.go, 0xffe27a, 0); } else
      if (h && h.go && !h.loose && ot.type !== 'hunt' && ot.type !== 'duel') ring(ot.type === 'fetch' ? [S.item.x + 0.4, S.item.y + 1.6] : h.go, h.fire ? 0xff8a3a : 0xffe27a, h.fire ? 1.6 : 0);
      for (const hs of S.houses) if (hs.ign > 0 && !hs.lit) api.sector(hs.x, hs.y, 0, 1.2, 7 * Math.min(1, hs.ign), 0xff5a2a, 0.5, 0.2);
      if (ot.type === 'hold' && S.phase === 'hold') ring(spot(ot.at), 0x9ab8e0, 2.6); }
    for (const f of api.F()) if (f.alive && f.cap && f.cap.mode === 'tell' && f.state === 'idle') { const c = f.cap, u = 1 - Math.max(0, c.t) / c.T, hot = c.t < 0.22 ? 0xff3a2a : 0xffb08a;
      if (c.now === 'sweep') { api.sector(f.x, f.y, 0, 2.45, 7, 0xff3a2a, 0.16 + 0.34 * u); api.sector(f.x, f.y, 0, 2.45 * u, 7, hot, 0.6, 0.14); }
      else if (c.now === 'charge') { const L = f.spec.run; api.gline(f.x, f.y, f.x + Math.cos(f.face) * L, f.y + Math.sin(f.face) * L, hot, true); api.sector(f.x, f.y, f.face, 1.4, 1.2, 0xff3a2a, 0.25 + 0.4 * u); }
      else { api.sector(c.tx, c.ty, 0, 1.7, 7, 0xff3a2a, 0.16 + 0.34 * u); api.sector(c.tx, c.ty, 0, 1.7 * u, 7, hot, 0.6, 0.14); } }
    for (const b of S.lobs) if (!b.done) { const u = 1 - b.t / b.T; api.sector(b.x, b.y, 0, b.r, 7, 0xff7a2a, 0.14 + 0.3 * u); api.sector(b.x, b.y, 0, b.r * u, 7, b.t < 0.25 ? 0xff3a2a : 0xffc08a, 0.6, 0.12); }
    for (const b of S.burns) if (!b.lit && b.prog > 0) api.sector(b.x, b.y, 0, 1.0, TAU * Math.min(1, b.prog / ((M.objective.secs || 3))), 0xff8a3a, 0.75, 0.14);
    for (const q of S.sights) if (!q.seen && q.must && S.phase === 'look') ring([q.x, q.y], 0xffe27a, 0);
    for (const f of api.F()) if (f.alive && f.tele > 0) { const L = f.spec.run; api.gline(f.x, f.y, f.x + Math.cos(f.face) * L, f.y + Math.sin(f.face) * L, f.tele < 0.22 ? 0xff3a2a : 0xffb08a, true); api.sector(f.x, f.y, f.face, 1.3, 1.2, 0xff3a2a, 0.25 + 0.4 * (1 - f.tele / 0.95)); }
  };
  A.sprites = function (t) {
    const out = []; if (!S) return out;
    for (const c of S.caps) out.push({ k: c.x + c.y, draw() { c.p.x = c.x; c.p.y = c.y; if (!c.free) { c.p.fx = 0.7; c.p.fy = 0.7; } Sim.drawPerson(c.p, t); } });
    if (S.hart) { const w = S.hart, K = api.K(); if (!w.gone && (Math.hypot(K.x - w.x, K.y - w.y) < 8.5 || S.groups.some(g => g.awake && g.list.length))) { w.gone = true; w.face = Math.atan2(-1, -1) + (w.dir || 0); }
      if (w.gone) { w.x += Math.cos(w.face) * 5.5 / 60; w.y += Math.sin(w.face) * 5.5 / 60; w.fade = Math.min(1, (w.fade || 0) + 1 / 70); w.p.moving = true; w.p.phase = (w.p.phase || 0) + 0.25; } else if (Math.sin(t * 0.7) > 0.9) w.face = 0.4; else w.face = 2.2;
      if ((w.fade || 0) < 1) out.push({ k: w.x + w.y, draw() { A.drawBeast(w, t); } }); else S.hart = null; }
    for (const g of S.drag) if (g.t < 7.6) out.push({ k: g.x + g.y, draw() { g.p.x = g.x; g.p.y = g.y; Sim.drawPerson(g.p, t); g.by.x = g.x + g.vx * 0.55; g.by.y = g.y + g.vy * 0.55; g.by.fx = g.vx; g.by.fy = g.vy; g.by.phase = t * 6; Sim.drawPerson(g.by, t); } });
    if (S.mount && SQ()) { const mt = S.mount, H = SQ().horse; if (mt.on) { for (const f of api.F()) if (f.alive && (f === api.K() || (f.kind === 'knight' && f.kn && !f.escort))) out.push({ k: f.x + f.y - 0.02, draw() { H(f.x, f.y, 0, Math.cos(f.face) - Math.sin(f.face) < 0 ? -1 : 1, f === api.K() ? mt.coat : mt.coats[f.slot % mt.coats.length], t, { moving: f.p.moving || Math.hypot(f.mx || 0, f.my || 0) > 0.3, rider: true }); } }); }
      else { if (mt.horse) out.push({ k: mt.horse.x + mt.horse.y, draw() { H(mt.horse.x, mt.horse.y, 0, mt.horse.dir, mt.coat, t, { saddle: true, rein: true }); } }); for (const h of mt.left) out.push({ k: h.x + h.y, draw() { H(h.x, h.y, 0, h.dir, h.coat, t + h.x, { saddle: true }); } }); } }
    for (const k in S.npc) { const n = S.npc[k]; out.push({ k: n.x + n.y, draw() { n.p.x = n.x; n.p.y = n.y; Sim.drawPerson(n.p, t); } }); }
    for (const q of S.sights) if (q.prop !== 'none') out.push({ k: q.x + q.y - 0.2, draw() { paper(q, t); } });
    for (const w of S.walkers) if (!w.done && w.wait <= 0) out.push({ k: w.x + w.y, draw() { w.p.x = w.x; w.p.y = w.y; Sim.drawPerson(w.p, t); if (w.hurdle) { const R = api.rectS, sx = Math.round(E.sx(w.x, w.y)), sy = Math.round(E.sy(w.x, w.y, 0.75)), d = w.x + w.y + 0.5; R(sx - 15, sy, 30, 2, d, 0x6a5038); R(sx - 12, sy - 4, 24, 4, d, 0xc8c0b0); R(sx - 12, sy - 4, 24, 1, d, 0xe0d8c8); } } });
    if (RUN && M.st && M.st.way && M.st.door !== false && !S.open && RUN.i < RUN.n - 1) { const w = waySpot(); if (w) out.push({ k: w[0] + w[1] - 0.6, draw() { barrier(w, M.st.door || (A.zone.indoor ? 'bars' : 'stakes'), t); } }); }
    for (const b of S.lobs) if (!b.done) { const u = 1 - b.t / b.T, x = b.x0 + (b.x - b.x0) * u, y = b.y0 + (b.y - b.y0) * u, z = 0.9 + Math.sin(u * Math.PI) * 2.6; out.push({ k: x + y + 1, draw() { const sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z)); api.rectS(sx - 2, sy - 2, 5, 5, x + y + z + 1, 0x5a3a24); api.rectS(sx - 1, sy - 4, 2, 2, x + y + z + 1, Math.floor(t * 16) & 1 ? 0xffd070 : 0xff8a2a); } }); }
    for (const pl of S.plants) if (pl) out.push({ k: pl.x + pl.y - 0.4, draw() { feverwort(pl, t); } });
    for (const sh of S.sheep) out.push({ k: sh.x + sh.y, draw() { sheep(sh, t); } });
    if (S.item && !S.item.held) { const it = S.item; out.push({ k: it.x + it.y + 0.6, draw() { seal(it.x, it.y, it.z, t); } }); }
    if (training && A.zone.spots.bryn) { const b = A.zone.spots.bryn; if (!S.bryn) S.bryn = { x: b[0], y: b[1], p: Object.assign(api.look('knight', 0), { name: 'Ser Bryn Oakes', x: b[0], y: b[1], fx: 0.7, fy: 0.7 }), kn: KNIGHTS.bryn }; const o = S.bryn, K = api.K(), dx = K.x - o.x, dy = K.y - o.y, d = Math.hypot(dx, dy) || 1; o.p.fx = dx / d; o.p.fy = dy / d;
      out.push({ k: o.x + o.y, draw() { Sim.drawPerson(o.p, t); plume(o.p, KNIGHTS.bryn.plume, o.x + o.y); } }); }
    return out;
  };
  function paper(q, t) {       // the thing to look at: a sheet with a seal, on a post or lying where it is, with a glint until it has been seen
    const R = api.rectS, z = q.z !== undefined ? q.z : q.prop === 'post' ? 1.25 : 0.06, sx = Math.round(E.sx(q.x, q.y)), sy = Math.round(E.sy(q.x, q.y, z)), d = q.x + q.y + z + 0.5;
    if (q.prop === 'post') { const by = Math.round(E.sy(q.x, q.y, 0)); R(sx - 1, sy, 3, by - sy, q.x + q.y + 0.3, 0x5a4030); R(sx - 6, sy - 13, 12, 14, d, 0xe8e2d0); R(sx - 6, sy - 13, 12, 1, d, 0xfaf6e8); for (let i = 0; i < 4; i++) R(sx - 4, sy - 10 + i * 2, 8, 1, d, 0x8a8478); R(sx + 1, sy - 3, 3, 3, d, 0x7a1e22); }
    else { R(sx - 7, sy - 5, 14, 6, d, 0xe8e2d0); R(sx - 7, sy - 5, 14, 1, d, 0xfaf6e8); for (let i = 0; i < 2; i++) R(sx - 5, sy - 3 + i * 2, 9, 1, d, 0x8a8478); R(sx + 3, sy - 2, 3, 3, d, 0x7a1e22); }
    if (!q.seen) { const g = Math.floor(t * 6) % 10; if (g < 3) { R(sx - 4 + g * 3, sy - 18 - g, 1, 5, d + 1, 0xfff2a8); R(sx - 6 + g * 3, sy - 16 - g, 5, 1, d + 1, 0xfff2a8); } }
  }
  function barrier(w, kind, t) {      // what stands across the way on until the stretch is done
    const R = api.rectS, x = w[0], y = w[1], sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, 0)), d = x + y + 0.4;
    if (kind === 'bars') { for (let i = -3; i <= 3; i++) R(sx + i * 5 - 1, sy - 44, 2, 44, d, i & 1 ? 0x4a4c56 : 0x3a3c44); R(sx - 17, sy - 46, 35, 3, d, 0x5a5c66); R(sx - 17, sy - 24, 35, 2, d, 0x5a5c66); R(sx - 3, sy - 22, 7, 8, d + 0.1, 0x8a6a2a); R(sx - 1, sy - 19, 3, 3, d + 0.1, 0x2a2026); }
    else { for (const k of [-1, 0, 1]) { const ox = sx + k * 16; api.sline(ox - 9, sy, ox + 7, sy - 26, d, 0x7a5c40, 0x5a4030, 1); api.sline(ox + 9, sy, ox - 7, sy - 26, d, 0x6a5038, 0x4a3626, 1); } R(sx - 26, sy - 14, 52, 3, d, 0x5a4030); R(sx - 26, sy - 14, 52, 1, d, 0x8a6a4a); }
  }
  function feverwort(pl, t) {      // a ring of small stones with the white flower growing inside it
    const R = api.rectS, d = pl.x + pl.y + 0.3;
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, x = pl.x + Math.cos(a) * 0.78, y = pl.y + Math.sin(a) * 0.78, sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, 0)), w = 5 + (i * 7 % 3), h = 4 + (i * 5 % 4); R(sx - (w >> 1), sy - h, w, h, x + y + 0.2, i & 1 ? 0x8e8a84 : 0x7c7870); R(sx - (w >> 1), sy - h, w, 1, x + y + 0.2, 0xb4b0a8); }
    for (let i = 0; i < 15; i++) { const a = h2(i, 77) * TAU, r = h2(i, 78) * 0.5, x = pl.x + Math.cos(a) * r, y = pl.y + Math.sin(a) * r, sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, 0)), hh = 5 + (i % 3) * 2, sw = Math.round(Math.sin(t * 1.6 + i) * 1);
      R(sx, sy - hh, 1, hh, d, 0x4a7a3a); R(sx - 1, sy - hh + 2, 1, 1, d, 0x5c9a4a); R(sx + 1, sy - hh + 4, 1, 1, d, 0x5c9a4a); if (!pl.got) { R(sx - 1 + sw, sy - hh - 3, 3, 3, d, 0xffffff); R(sx - 2 + sw, sy - hh - 2, 5, 1, d, 0xffffff); R(sx + sw, sy - hh - 2, 1, 1, d, 0xf0d860); } }
    if (!pl.got && M && M.objective.steps[S.step] && M.objective.steps[S.step].plant !== undefined && S.plants[M.objective.steps[S.step].plant] === pl && S.gather > 0) api.sector(pl.x, pl.y, 0, 0.95, TAU * Math.min(1, S.gather / M.objective.steps[S.step].hold), 0xffffff, 0.7, 0.12);
  }
  function sheep(sh, t) { const R = api.rectS, sx = Math.round(E.sx(sh.x, sh.y)), sy = Math.round(E.sy(sh.x, sh.y, 0)), d = sh.x + sh.y + 0.4, fl = Math.sin(t * 0.5 + sh.a) > 0.6 ? 1 : 0, dir = sh.a > 3 ? 1 : -1;
    R(sx - 6, sy - 9, 12, 7, d, 0xe6e0d2); R(sx - 6, sy - 9, 12, 2, d, 0xf6f2e8); R(sx - 5, sy - 3, 2, 3, d, 0x3a3430); R(sx + 3, sy - 3, 2, 3, d, 0x3a3430); R(sx + dir * 6 - 1, sy - 8 + fl * 3, 4, 4, d, 0x3a3430); }
  function plume(p, c, d) { api.rectS(p.scrX - 1, p.scrTop - 3, 3, 4, d + 2, c); api.rectS(p.scrX + 2, p.scrTop - 2, 2, 2, d + 2, c); }
  function seal(x, y, z, t) {      // a small gilt casket with a glint
    const sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z)), d = x + y + z + 0.4, R = api.rectS;
    R(sx - 6, sy - 7, 12, 7, d, 0x8a5a2c); R(sx - 6, sy - 9, 12, 3, d, 0xb07a34); R(sx - 6, sy - 7, 12, 1, d, 0xe8c84a); R(sx - 1, sy - 6, 2, 3, d, 0xe8c84a); R(sx - 6, sy - 9, 1, 9, d, 0x5a3a1c); R(sx + 5, sy - 9, 1, 9, d, 0x5a3a1c);
    const g = Math.floor(t * 6) % 9; if (g < 3) { R(sx - 4 + g * 3, sy - 12 - g, 1, 5, d + 1, 0xfff2a8); R(sx - 6 + g * 3, sy - 10 - g, 5, 1, d + 1, 0xfff2a8); }
  }
  let mistG = null;
  function weather(sky, t) {      // rain, snow and fen mist: drawn over everything, round the king
    const K = api.K(), cx = Math.round(E.sx(K.x, K.y)), cy = Math.round(E.sy(K.x, K.y, 1)), W = 1500, H = 1000, x0 = cx - W / 2, y0 = cy - H / 2, px = E.px;
    if (sky === 'rain') for (let i = 0; i < 300; i++) { const sp = 700 + (i % 5) * 90, x = x0 + ((h2(i, 1) * W - t * 140) % W + W) % W, y = y0 + (h2(i, 2) * H + t * sp) % H; for (let j = 0; j < 7; j++) px(Math.round(x - j * 0.3), Math.round(y - j), 1e6, j < 2 ? 0xd0dce8 : 0x8fa2b8); }
    else if (sky === 'snow') for (let i = 0; i < 240; i++) { const sp = 40 + (i % 4) * 16, x = Math.round(x0 + ((h2(i, 3) * W + Math.sin(t * 0.8 + i) * 18 - t * 12) % W + W) % W), y = Math.round(y0 + (h2(i, 4) * H + t * sp) % H); px(x, y, 1e6, 0xffffff); if (i % 3 === 0) { px(x + 1, y, 1e6, 0xe8eef6); px(x, y + 1, 1e6, 0xe8eef6); } }
    else if (sky === 'mist') {      // slow drifting wisps: a coarse noise field over the whole baked picture, dithered, never over the sky
      const G = 24, gw = Math.ceil(E.W / G), gh = Math.ceil(E.H / G), mx0 = 0, my0 = 0; if (!mistG || mistG.length !== (gw + 1) * (gh + 1)) mistG = new Float32Array((gw + 1) * (gh + 1));      // the whole bake, so no window of it shows
      for (let gy = 0; gy <= gh; gy++) for (let gx = 0; gx <= gw; gx++) { const X = mx0 + gx * G, Y = my0 + gy * G, n = T.vn(X * 0.0045 + t * 0.035, Y * 0.011) * 0.75 + T.vn(X * 0.012 - t * 0.05, Y * 0.03 + 7) * 0.35 - 0.56; mistG[gy * (gw + 1) + gx] = n > 0 ? Math.min(0.4, n * 2.4) : 0; }
      const dep = E.dep, EW = E.W, EH = E.H;
      for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) { const q = gy * (gw + 1) + gx, a = mistG[q], b = mistG[q + 1], c = mistG[q + gw + 1], d = mistG[q + gw + 2]; if (a + b + c + d <= 0) continue;
        for (let v = 0; v < G; v++) { const Y = my0 + gy * G + v; if (Y < 0 || Y >= EH) continue; const fv = v / G, l = a + (c - a) * fv, r = b + (d - b) * fv; for (let u = 0; u < G; u++) { const X = mx0 + gx * G + u; if (X < 0 || X >= EW) continue; if ((l + (r - l) * u / G) * 16 > BAYER[(Y & 3) * 4 + (X & 3)] + 0.5 && dep[Y * EW + X] > -1e8) px(X, Y, 1e6, ((X + Y) & 7) ? 0xb8c6c2 : 0xd0dad6); } } }
    }
  }
  A.drawOver = function (t) {
    if (!S) return; const F = api.F(), K = api.K(), R = api.rectS;
    for (const f of F) { if (!f.alive) continue; const p = f.p, d = f.x + f.y + 2;
      if (f.kind === 'knight' && f.kn) plume(p, f.kn.plume, f.x + f.y);
      else if (f.shield) { const s = (Math.cos(f.face) - Math.sin(f.face)) < 0 ? -9 : 4; R(p.scrX + s, p.scrTop + 15, 6, 9, d, f.fac === 'salt' ? 0x2e7a6e : 0x8a8e98); R(p.scrX + s, p.scrTop + 15, 6, 1, d, 0xc8ccd4); R(p.scrX + s + 2, p.scrTop + 18, 2, 2, d, 0x3a3c44); }
      if (f.torchman) { const fl = Math.floor(t * 12 + f.id) & 1; R(p.scrX + 6, p.scrTop + 4, 1, 9, d, 0x4a3626); R(p.scrX + 5, p.scrTop + 1 - fl, 3, 4, d, 0xff9a2e); R(p.scrX + 6, p.scrTop - fl, 1, 2, d, 0xfff2a8); }
      if (f.spec.pike) { const c = Math.cos(f.face), sn = Math.sin(f.face), ex = (c - sn) * 16, ey = (c + sn) * 8, th = f.state === 'wind' || f.state === 'atk' ? 1 : 0.55; api.sline(p.scrX - Math.round(ex * 0.25), p.scrTop + 18 - Math.round(ey * 0.25) + (th < 1 ? -6 : 0), p.scrX + Math.round(ex * th * 1.5), p.scrTop + 16 + Math.round(ey * th * 1.5) - (th < 1 ? 16 : 0), d, 0x8a7a5a, 0x5a4a34, 1); }
      if (f.spec.clerk) { R(p.scrX - 6, p.scrTop + 18, 4, 5, d, 0xe8e2d0); R(p.scrX - 6, p.scrTop + 18, 4, 1, d, 0x7a1e22); } }
    for (const f of F) if (f.alive && f.spec.lob) { const p = f.p; R(p.scrX + 5, p.scrTop + 14, 4, 4, f.x + f.y + 2, 0x5a3a24); R(p.scrX + 6, p.scrTop + 12, 2, 2, f.x + f.y + 2, Math.floor(t * 10) & 1 ? 0xffd070 : 0xff8a2a); }
    if (((S.item && S.item.held) || (RUN && RUN.carry)) && K.alive) { const p = K.p; R(p.scrX - 3, p.scrTop - 9, 7, 5, K.x + K.y + 3, 0xb07a34); R(p.scrX - 3, p.scrTop - 8, 7, 1, K.x + K.y + 3, 0xe8c84a); }
    // a bobbing marker over the thing to go to
    const h = A.hint(); wayUI(h, t); if (h && h.at && !(h.word && wayEl)) { const m = h.at, sx = Math.round(E.sx(m[0], m[1])), sy = Math.round(E.sy(m[0], m[1], m[2])) - (Math.floor(t * 3) & 1) * 2; for (let i = 0; i < 6; i++) for (let j = -(5 - i); j <= 5 - i; j++) E.px(sx + j, sy + i, 1e6, i === 0 || Math.abs(j) === 5 - i ? 0x3a2a10 : h.fire ? 0xff8a3a : 0xffe27a); }
    if (A.zone.sky && SKY[A.zone.sky]) weather(A.zone.sky, t);
    if (M && M.first && M.objective.light) { const dark = 1 - Math.max(0, S.left) / M.objective.light, n = Math.round(18 + dark * 60), v = A.zone.view;      // glow-worms come out over the heather as the light goes
      for (let i = 0; i < n; i++) { const w = AdvZones.W2(v.d0 + h2(i, 91) * (v.d1 - v.d0), v.s0 - 3 + h2(i, 92) * (v.s1 - v.s0 + 3)), bl = Math.sin(t * (1.2 + h2(i, 93)) + i * 2.1); if (bl < 0.2) continue; const x = w[0] + Math.sin(t * 0.4 + i) * 0.5, y = w[1] + Math.cos(t * 0.33 + i * 1.7) * 0.5, sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, 0.5 + h2(i, 94) * 0.9 + Math.sin(t * 0.7 + i) * 0.15)); const c = bl > 0.7 ? 0xf4ffb0 : 0xc8f080; E.px(sx, sy, 1e6, c); E.px(sx + 1, sy, 1e6, c); E.px(sx, sy + 1, 1e6, c); E.px(sx + 1, sy + 1, 1e6, c); if (bl > 0.85) { E.px(sx - 1, sy, 1e6, 0x9ac860); E.px(sx + 2, sy + 1, 1e6, 0x9ac860); E.px(sx, sy - 1, 1e6, 0x9ac860); E.px(sx + 1, sy + 2, 1e6, 0x9ac860); } } }
    const put = [], dt = 1 / 60, mg = $('msg'), mr = mg.classList.contains('on') ? mg.getBoundingClientRect() : null;
    for (const s of says) { s.t -= dt; const w = s.who, p = api.scr(w.x, w.y, 2.2 * ((w.p && w.p.scale) || 1)), hw = s.el.offsetWidth / 2 + 6, hh = s.el.offsetHeight; let x = Math.max(hw, Math.min(innerWidth - hw, p[0])), y = Math.max(hh + 130, p[1]);
      if (mr && y > mr.top - 6 && y - hh < mr.bottom + 6 && x + hw > mr.left && x - hw < mr.right) y = mr.bottom + hh + 12;       // never across the announcement
      for (const q of put) if (Math.abs(q[0] - x) < q[2] + hw && y > q[1] - q[3] - 4 && y - hh < q[1] + 4) y = q[1] - q[3] - 8; put.push([x, y, hw, hh]);
      s.el.style.left = x + 'px'; s.el.style.top = y + 'px'; if (s.t <= 0 || (w.alive === false && s.t < 2)) { s.el.remove(); s.dead = true; } else if (s.t < 0.4) s.el.style.opacity = s.t / 0.4; }
    says = says.filter(s => !s.dead);
  };

  /* ---------- beasts and straw men ---------- */
  const GW = 46, GH = 40, G = new Int32Array(GW * GH);
  const sp = (x, y, c) => { if (x >= 0 && x < GW && y >= 0 && y < GH) G[y * GW + x] = c; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) sp(x, y, c); };
  function blit(f, sc, ax, top, noflip) {
    const p = f.p, z = p.z || 0, flip = !noflip && (Math.cos(f.face) - Math.sin(f.face)) < 0, L = E.lightAt(f.x, f.y, z), sx = Math.round(E.sx(f.x, f.y)), sy = Math.round(E.sy(f.x, f.y, z)), sy0 = Math.round(E.sy(f.x, f.y, 0)), d0 = f.x + f.y + z + 0.3;
    const fl = Math.max(f.flash || 0, f.state === 'stag' ? 0.25 + 0.2 * Math.sin(performance.now() / 50) : 0), fade = f.fade || 0, n = Math.ceil(sc), rw = Math.round(11 * sc * (f.spec.beast === 'dummy' ? 0.7 : 1));
    if (fade < 0.6) for (let dy = -3; dy <= 3; dy++) for (let dx = -rw; dx <= rw; dx++) if (dx * dx / (rw * rw) + dy * dy / 9 < 1) E.dark(sx + dx, sy0 + dy, f.x + f.y + 0.02, 0.66);
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      let c = G[gy * GW + gx]; if (c < 0) continue; if (fade > 0 && h2(gx, gy) < fade) continue;
      let r = Math.min(255, (c >> 16 & 255) * L[0]), g = Math.min(255, (c >> 8 & 255) * L[1]), b = Math.min(255, (c & 255) * L[2]);
      if (fl > 0) { r += (255 - r) * fl; g += (255 - g) * fl; b += (255 - b) * fl; }
      const col = (r << 16) | (g << 8) | (b | 0), px = sx + Math.round((flip ? ax - gx : gx - ax) * sc), py = sy - Math.round((gy + 1) * sc);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) E.px(px + i, py + j, d0 + gy / 40, col);
    }
    p.x = f.x; p.y = f.y; p.scrX = sx; p.scrY = sy - 16; p.scrTop = sy - Math.round(top * sc) - 3;
  }
  A.drawBeast = function (f, t) {
    G.fill(-1); const b = f.spec.beast, ph = Math.floor(f.p.phase || 0) & 3, mv = f.p.moving, wind = f.state === 'wind', lun = (f.state === 'rec' && f.swingT < 0.25) || f.state === 'roll', stag = f.state === 'stag';
    if (b === 'wolf' || b === 'stag' || b === 'pony') {
      const al = f.kind === 'alpha', dog = b === 'wolf', hart = b === 'stag', hound = !!f.spec.coat, C1 = f.white ? 0xf0ece0 : hart ? 0xa87a4e : !dog ? 0x8a5a36 : hound ? 0x5a4634 : al ? 0x55565e : 0x80828a, C2 = f.white ? 0xc8c4b8 : hart ? 0x7a5636 : !dog ? 0x5a3a24 : hound ? 0x3a2c22 : al ? 0x3c3d46 : 0x5e6068, C3 = hart ? 0xdcc8a8 : !dog ? 0xb08a5a : hound ? 0x8a6a4a : al ? 0xc8c8cc : 0xa8a9ae, by = hart ? 11 : !dog ? 9 : wind ? 4 : 6, s1 = mv ? [0, 2, 0, -2][ph] : 0, s2 = -s1, ext = lun ? 3 : 0;
      // legs: far pair darker
      rect(11 + s2 - ext, 0, 12 + s2 - ext, by, C2); rect(25 + s1 + ext, 0, 26 + s1 + ext, by, C2);
      rect(9 + s1 - ext, 0, 10 + s1 - ext, by + 1, C1); rect(23 + s2 + ext, 0, 24 + s2 + ext, by + 1, C1); sp(9 + s1 - ext, 0, 0x2e2e34); sp(23 + s2 + ext, 0, 0x2e2e34);
      rect(8, by, 27, by + 6, C1); rect(8, by + 5, 27, by + 6, C2); rect(10, by, 24, by + 1, C3); rect(22, by + 1, 28, by + 7, C1); rect(22, by + 6, 27, by + 7, C2);       // body, back, belly, shoulders
      const tz = stag ? -2 : wind ? 2 : 0; rect(4, by + 4 + tz, 8, by + 5 + tz, C1); rect(1, by + 2 + tz, 5, by + 4 + tz, C2); sp(1, by + 2 + tz, C3);                 // tail
      const hy = by + (dog ? (wind ? 2 : lun ? 4 : 5) : 9) - (stag ? 2 : 0); if (!dog) rect(25, by + 5, 29, hy + 1, C1); rect(27, hy, 33, hy + 5, C1); rect(33, hy, 37, hy + 2, C1); rect(33, hy + 2, 35, hy + 3, C1); rect(36, hy + 1, 37, hy + 2, 0x24242a);   // head, muzzle, nose
      rect(28, hy + 6, 29, hy + 8, C2); rect(31, hy + 6, 32, hy + 8, C1); sp(32, hy + 3, 0xf4d85a); sp(33, hy + 3, 0x24242a);                                           // ears, eye
      if (al) { rect(24, hy - 1, 28, hy + 1, C3); rect(25, hy + 2, 27, hy + 3, C3); }
      if (dog && (wind || lun)) { rect(33, hy - 1, 36, hy - 1, 0xf4efe0); rect(33, hy - 2, 35, hy - 2, 0x7a1e22); }
      if (hart) { const AN = 0xe8dcc0; rect(28, hy + 8, 28, hy + 15, AN); rect(31, hy + 8, 31, hy + 16, AN); rect(25, hy + 12, 28, hy + 12, AN); rect(25, hy + 12, 25, hy + 15, AN); rect(31, hy + 12, 35, hy + 12, AN); rect(35, hy + 12, 35, hy + 16, AN); rect(31, hy + 15, 33, hy + 15, AN); sp(23, hy + 15, AN); sp(28, hy + 16, AN); rect(5, by + 5, 7, by + 7, 0xf4efe0); }
      if (b === 'pony') { const real = M && M.prince > 1, up = wind ? 4 : f.swingT < 0.25 ? -3 : 0; rect(27, hy + 4, 30, hy + 7, C2); rect(11, by + 6, 21, by + 7, 0xa8322e);                           // mane, saddle cloth
        rect(14, by + 8, 19, by + 15, 0x3a4f9a); rect(14, by + 11, 19, by + 11, 0xe8c84a); rect(13, by + 4, 15, by + 8, 0x4a3a2e); rect(15, by + 16, 19, by + 20, 0xf0c8a0); rect(14, by + 19, 19, by + 21, 0x5a3a24); sp(18, by + 18, 0x24242a);   // the prince
        rect(20, by + 12, 22, by + 13, 0xf0c8a0); rect(23, by + 11 + up, 23, by + 19 + up, real ? 0xd8dce4 : 0xb08a5a); rect(22, by + 12 + up, 24, by + 12 + up, real ? 0xe8c84a : 0x7a5636); }
      blit(f, dog ? (f.spec.scale || 1) * 1.25 : hart ? (f.p.scale || 1) * 1.25 : 1.15, 19, by + (b === 'pony' ? 23 : hart ? 31 : 14));
    } else if (b === 'cart') {
      const ph2 = Math.floor((f.p.phase || 0) * 2) & 1; for (const wx of [11, 27]) for (let y = 0; y <= 8; y++) for (let x = wx - 4; x <= wx + 4; x++) { const d = Math.hypot(x - wx, y - 4); if (d < 4.5) sp(x, y, d > 3.2 ? 0x3a2a1e : ((x + y + ph2) & 1) && d > 1.2 ? 0x7a5a40 : 0x5a4030); }
      rect(5, 7, 33, 10, 0x7a5636); rect(5, 11, 33, 11, 0x5a4030); rect(5, 7, 5, 13, 0x5a4030); rect(33, 7, 33, 13, 0x5a4030); rect(7, 12, 30, 18, 0xe8e2d0); for (let x = 12; x < 30; x += 6) rect(x, 12, x, 18, 0xb8b0a0); rect(7, 15, 30, 15, 0xc8c0b0);     // bed and bales
      rect(34, 8, 39, 8, 0x5a4030); rect(37, 2, 44, 9, 0x8a6a4a); rect(37, 8, 44, 9, 0x6a4c36); rect(43, 8, 45, 11, 0x8a6a4a); sp(45, 10, 0x24242a); rect(38, 0, 39, 2, 0x5a4030); rect(42, 0, 43, 2, 0x5a4030); sp(44, 12, 0xe8dcc0);                    // the ox
      rect(30, 12, 33, 18, 0x4a6a3a); rect(30, 19, 33, 22, 0xf0c8a0); rect(29, 23, 34, 23, 0x6a4c36); rect(30, 24, 33, 24, 0x6a4c36);
      blit(f, 1.4, 22, 25);
    } else if (b === 'folk') {
      const bob = mv ? [0, 1, 0, 1][ph] : 0, COLS = [0x8a6a3a, 0x4a6a8a, 0x8a4a5a];
      [8, 20, 32].forEach((x, i) => { const sm = i === 1 ? 3 : 0, h = 13 - sm + ((bob + i) & 1); rect(x, 0, x + 1, 4, 0x3a3a4a); rect(x + 3, 0, x + 4, 4, 0x3a3a4a); rect(x - 1, 5, x + 5, h, COLS[i]); rect(x, h + 1, x + 4, h + 5, 0xf0c8a0); rect(x, h + 5, x + 4, h + 6, i === 0 ? 0xc8bfa8 : 0x5a3a24); if (i !== 1) { rect(x - 4, 8, x - 2, 13, 0xb89a6a); } });
      blit(f, 1.25, 22, 22);
    } else if (b === 'boar' || b === 'bear') {
      const br = b === 'bear', C1 = br ? 0x5a4028 : 0x5e4534, C2 = br ? 0x3a2a18 : 0x3e2c22, C3 = br ? 0x7a5a3c : 0x7a5c44, s1 = mv || f.state === 'roll' ? [0, 2, 0, -2][Math.floor((f.p.phase || 0) + t * (f.state === 'roll' ? 14 : 0)) & 3] : 0, paw = f.tele > 0 && (Math.floor(t * 9) & 1), by = 5;
      rect(10 - s1, 0, 12 - s1, by, C2); rect(25 + s1, 0, 27 + s1, by, C2); rect(7 + s1, 0, 9 + s1, by, C1); rect(22 - s1 + (paw ? 2 : 0), paw ? 1 : 0, 24 - s1 + (paw ? 2 : 0), by, C1);
      rect(6, by, 28, by + 10, C1); rect(8, by + 10, 26, by + 12, C1); rect(6, by, 28, by + 1, C2); rect(7, by + 11, 27, by + 13, C2); for (let x = 9; x < 27; x += 2) sp(x, by + 14, C2);      // barrel body, bristled back
      rect(9, by + 3, 24, by + 6, C3);
      const hy = by + (f.tele > 0 || f.state === 'roll' ? 0 : 2); rect(27, hy, 34, hy + 8, C1); rect(34, hy, 38, hy + 4, C3); rect(38, hy + 1, 39, hy + 3, 0x2a2024); rect(28, hy + 8, 30, hy + 10, C2);    // head, snout, ear
      sp(33, hy + 6, br ? 0x24242a : 0xd8414f); sp(34, hy + 6, 0x24242a); if (br) { rect(31, hy + 8, 33, hy + 10, C2); rect(6, by + 10, 28, by + 15, C1); rect(10, by + 15, 24, by + 16, C2); } else { rect(35, hy + 4, 36, hy + 6, 0xf4efe0); sp(37, hy + 6, 0xf4efe0); sp(37, hy + 7, 0xf4efe0); }                                            // eye, tusk
      rect(3, by + 6, 5, by + 7, C2); sp(2, by + 8, C2);
      blit(f, (br ? (f.p.scale || 1) : (f.spec.scale || 1)) * 1.15, 20, by + (br ? 19 : 16));
    } else {
      const w = stag || f.flash > 0.3 ? (Math.floor(t * 30) & 1 ? 1 : -1) : 0, ST = 0xd8b85c, ST2 = 0xb8963c, k = f.look || 0;
      rect(21, 0, 23, 22, 0x6a4c36); rect(17, 0, 27, 1, 0x5a4030); rect(22, 0, 23, 22, 0x4a3626);                               // post and foot
      for (let y = 8; y <= 21; y++) for (let x = 15 + w; x <= 29 + w; x++) sp(x, y, ((x + y * 2) % 5 === 0) ? ST2 : ST);        // straw body
      rect(15 + w, 13, 29 + w, 14, 0x7a5a3c); rect(8 + w, 18, 36 + w, 20, 0x7a5a3c); rect(8 + w, 17, 11 + w, 21, ST); rect(33 + w, 17, 36 + w, 21, ST);       // rope, arms
      rect(18 + w * 2, 22, 26 + w * 2, 29, 0xc9b48a); rect(18 + w * 2, 22, 26 + w * 2, 22, 0x8a6a46); sp(20 + w * 2, 26, 0x2a2026); sp(24 + w * 2, 26, 0x2a2026); rect(20 + w * 2, 24, 24 + w * 2, 24, 0x7a1e22);   // sack head, painted face
      if (k === 0) { rect(17 + w * 2, 29, 27 + w * 2, 31, 0x8a8e98); rect(19 + w * 2, 32, 25 + w * 2, 33, 0xa8aeb8); } else if (k === 1) { rect(16 + w * 2, 29, 28 + w * 2, 30, 0x6a4a34); rect(19 + w * 2, 31, 25 + w * 2, 33, 0x7a5a40); } else rect(18 + w * 2, 30, 26 + w * 2, 30, 0xa8322e);
      if (k !== 1) { for (let y = 9; y <= 20; y++) for (let x = 30 + w; x <= 35 + w; x++) if ((x - 32.5 - w) * (x - 32.5 - w) + (y - 14.5) * (y - 14.5) * 0.3 < 9) sp(x, y, x === 32 + w || x === 33 + w ? 0xe8c84a : 0x3a4f9a); }
      blit(f, 1, 22, 34, true);
    }
  };

  /* ================= cards ================= */
  const card = () => $('card'), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function show(html, wide) { const c = card(); c.innerHTML = '<div class="panel' + (wide ? ' wide' : '') + '">' + html + '</div>'; c.classList.add('on'); c.scrollTop = 0; document.body.classList.add('carded'); }
  function hide() { card().classList.remove('on'); document.body.classList.remove('carded'); }
  function on(sel, fn) { card().querySelectorAll(sel).forEach(el => { el.onclick = e => { e.preventDefault(); fn(el.dataset.v, el); }; }); }
  const sg = v => (v > 0 ? '+' : '') + v, rew = r => '<span class="rw">' + sg(r.approval) + ' approval</span><span class="rw">' + sg(r.gold) + ' gold</span><span class="rw">' + sg(r.renown) + ' renown</span>' + (r.xp ? '<span class="rw">' + sg(r.xp) + ' xp</span>' : '');
  const SKYN = { dawn: 'at first light', dusk: 'at dusk', night: 'by night', rain: 'in the rain', snow: 'in the snow', mist: 'in the mist' }, place = m => AdvZones[m.zone].name + (m.sky ? ', ' + SKYN[m.sky] : '');

  const first = t => { const m = /^.*?[.!?](\s|$)/.exec(t || ''); return m ? m[0].trim() : (t || ''); };
  function doneOf(m) { const r = A.results[m.id]; if (r) return r.outcome; const G = game(), ms = G && G.S && G.S.missions; if (ms) for (const id of [m.id].concat(m.alias || [])) if (ms[id]) return ms[id]; return null; }
  // today's story, not a menu: the one matter the day turns on, with its reason; whatever else is still waiting beneath it
  function showList(all) {
    M = null; lesson = null; training = false; A.paused = true; document.title = 'Harrowmark — Beyond the walls'; $('title').textContent = 'Harrowmark';
    const G = game(), D = GD(), day = G && G.S && G.S.day || 0, sent = G && G.S && G.S.open ? G.S.open.map(id => missions.some(m => m.id === id) || !G.missionPage ? id : G.missionPage(id)) : [];
    const yard = '<a class="row yard" data-v="training" href="#training"><b>The drill ground</b><small>Harrow Keep · Ser Bryn Oakes teaches the weapons · ' + A.learned.length + ' of 12 learned</small></a>';
    const tag = (m, t) => { const o = doneOf(m); return o ? '<i class="' + (o === 'success' ? 'success' : 'failure') + '">' + (o === 'success' ? 'done' : 'it did not come off') + '</i>' : t ? '<i>' + t + '</i>' : ''; };
    const small = (m, t) => { const w = whyOf(m); return '<a class="row" data-v="' + m.id + '" href="#' + m.id + '"><b>' + esc(m.title) + '</b>' + tag(m, t) + '<small>' + esc(w ? w.asks : m.from) + '</small><small class="why1">' + esc(first(w ? w.why : m.brief)) + '</small></a>'; };
    if (all || !day) {
      let last = 0; const rows = missions.map(m => { const h = m.day !== last ? '<p class="dayh">Day ' + m.day + (m.day % 7 === 0 && m.day <= 28 ? '' : '') + '</p>' : ''; last = m.day; return h + small(m, day && day >= m.day && day < m.day + m.days ? 'open' : ''); }).join('');
      show('<h1>The Rides of the Month</h1><p class="sub">Kingdom of Harrowmark. Every matter that takes King Edric beyond his own walls, in the order the month brings them.</p>' + (day ? '<a class="row yard" data-v="" href="#"><b>Back to today</b><small>Day ' + day + '</small></a>' : '') + rows + yard, true);
      on('.row', v => { if (v === '') showList(); else location.hash = v; }); return;
    }
    const open = missions.filter(m => (sent.includes(m.id) || (m.alias || []).some(a => sent.includes(a)) || (day >= m.day && day < m.day + m.days)) && (day <= 28 || m.peace));
    const todo = open.filter(m => !doneOf(m)), feat = todo.find(m => sent.includes(m.id) || (m.alias || []).some(a => sent.includes(a))) || todo.find(m => m.day === day) || todo[todo.length - 1] || null, rest = open.filter(m => m !== feat);
    const wd = G && typeof G.weekday === 'function' ? G.weekday() : '', tm = D && D.TOMORROW && D.TOMORROW[day];
    let h = '<h1>Day ' + day + (wd ? ' · ' + wd : '') + '</h1>';
    if (feat) { const w = whyOf(feat); h += '<p class="sub">Beyond the walls today. ' + (sent.includes(feat.id) || (feat.alias || []).some(a => sent.includes(a)) ? 'The king said at court that he would see to this himself.' : feat.first ? 'Nobody had to ask.' : 'It has come to the king, and it will not keep.') + '</p>' +
      '<a class="row feat" data-v="' + feat.id + '" href="#' + feat.id + '"><b>' + esc(feat.title) + '</b><i>today</i><small>' + esc(w ? w.asks : feat.from) + '</small><span class="why">' + esc(w ? w.why : feat.brief) + '</span><small>' + esc(place(feat)) + ' · ' + OBJ[feat.objective.type] + '</small><em>Hear it, and ride</em></a>'; }
    else h += '<p class="sub">' + (day > 28 ? 'The war is over. Nothing beyond the walls needs a sword today.' : 'Nothing beyond the walls needs the king today.') + (tm ? ' ' + esc(tm) : '') + '</p>';
    if (rest.length) h += '<p class="dayh">' + (feat ? 'Also waiting' : 'Seen to') + '</p>' + rest.map(m => small(m, m.day < day ? 'since day ' + m.day : '')).join('');
    show(h + yard + (G ? '<a class="row yard" data-v="?keep" href="#"><b>Back to the keep</b><small>Harrow Keep · leave the rides for now</small></a>' : '') + '<a class="row all" data-v="?all" href="#"><small>The whole month: every ride, by day</small></a>', true);
    on('.row', v => { if (v === '?all') showList(true); else if (v === '?keep') { if (G && typeof G.leaveAdventure === 'function') notify('leaveAdventure', {}); else location.href = 'king.html'; } else location.hash = v; });
  }
  function gentleDay() { const G = game(), e = missions.find(x => x.id === 'orchard-boar'), d1 = !!(G && G.S && G.S.day === 1); if (e && !!e.gentle !== d1) { e.gentle = d1; e.nofail = d1 || undefined; e.with = d1 ? ['bryn'] : undefined; } }      // the first day's ride cannot be lost, and Ser Bryn comes
  A.open = function (hash) {
    const id = (hash || '').replace(/^#/, '').split('?')[0];
    if (id === 'training') { drill = null; return openYard(); }
    if (/^drill-/.test(id) && LESSONS[id.slice(6)]) return openDrill(id.slice(6));      // a lesson begun at the rack in the castle's training room: no list, no card
    drill = null; gentleDay();
    const m = missions.find(x => x.id === id || (x.alias && x.alias.includes(id))); if (!m) return showList();
    M = startRun(m); training = false; lesson = null; A.paused = true; party = party.filter(k => KNIGHTS[k]); document.title = m.title + ' — Harrowmark'; $('title').textContent = m.title;
    // armed and assembled in the castle: no cards here, the ride simply begins
    const R = SQ() && SQ().ride(); PREP = R && (R.page === m.id || R.mission === m.id || (m.alias || []).indexOf(R.mission) >= 0) ? R : null; CARRY = [];
    if (PREP) { party = (PREP.party || []).filter(k => KNIGHTS[k]); CARRY = (PREP.weapons || []).filter(k => WNAMES[k]); if (!CARRY.length) CARRY = [usable()[0]]; A.unlocked = CARRY.map(k => WNAMES[k]); weapon = CARRY[0]; hide(); load(zoneOf(M), () => begin()); return; }
    hide(); load(zoneOf(M), () => briefCard());
  };
  function load(zone, done) { A.zone = zone; S = null; A.paused = true; api.load(usable(weapon) ? weapon : usable()[0], done); }
  function usable(w) { const list = WEAPONS.filter(id => !A.unlocked || A.unlocked.includes(WNAMES[id])); return w ? list.includes(w) : (list.length ? list : ['moment']); }
  function briefCard() {
    const m = RUN ? RUN.base : M, fixed = m.solo || m.with, w = whyOf(m), one = fixed && usable().length === 1, G = game(), day = G && G.S && G.S.day || m.day;
    show('<h2>' + esc(m.title) + '</h2><p class="sub"><b>Day ' + day + '.</b> ' + esc(w ? w.asks : 'Brought before the court by ' + m.from) + '</p>' + (w && !m.first ? '<p class="whyp">' + esc(w.why) + '</p>' : '') + '<p>' + esc(m.brief) + '</p><p class="obj"><b>' + OBJ[m.objective.type] + '.</b> ' + esc(m.objective.text) + '</p>' +
      (fixed ? '<p class="sub">' + esc(m.solo ? 'The king goes into this one alone.' : m.first ? KNIGHTS[m.with[0]].name + ' rides with the king. He has saddled both horses and asked no questions.' : m.gentle ? KNIGHTS[m.with[0]].name + ' rides with the king, under orders to bring him home in one piece.' : KNIGHTS[m.with[0]].name + ' is already there. Nobody else is coming.') + '</p>' : m.prince ? '<p class="sub">Prince Tam rides with the king. Up to two knights may come as well.</p>' : m.npc === 'brannoc' ? '<p class="sub">Thane Brannoc rides beside the king, and watches.</p>' : '') + '<p class="where">' + esc(place(m)) + ' &nbsp; ' + rew(m.reward) + '</p>' +
      '<div class="btns"><button data-v="back">Not yet</button><button class="go" data-v="go">' + (one || m.gentle ? 'Ride out' : fixed ? 'Choose a weapon' : 'Who rides with him?') + '</button></div>');
    snd('card'); on('button', v => { if (v === 'back') { location.hash = ''; showList(); } else if (m.gentle && usable('whirl')) { weapon = 'whirl'; begin(); } else if (one) { weapon = usable()[0]; begin(); } else if (fixed) weaponCard(); else partyCard(); });
  }
  function partyCard() {
    const max = 2, amb = ambOK(M); party = party.slice(0, max); if (!amb) withAmb = false; const draw = () => { const alone = party.length === 0 && !M.prince, rn = alone ? Math.ceil(M.reward.renown * 1.5) : M.reward.renown;
      show('<h2>Who rides with the king?</h2><p class="sub">' + (M.prince ? 'Prince Tam is coming; that is settled. Take one or two knights to keep an eye on him, or none.' : 'He may go alone, or take one or two of the household knights. A king who goes alone is talked about: <b>half as much renown again</b>.') + '</p>' +
        KORDER.map(id => { const k = KNIGHTS[id], sel = party.includes(id), D = GD(), role = D && D.KNIGHTS && D.KNIGHTS[id] ? D.KNIGHTS[id].role : k.role + '. ' + k.blurb; return '<a class="row knight' + (sel ? ' sel' : '') + '" data-v="' + id + '" href="#"><b><span class="plume" style="background:#' + k.plume.toString(16).padStart(6, '0') + '"></span>' + esc(k.name) + '</b><i>' + (sel ? 'riding' : '') + '</i><small>' + esc(role) + '</small></a>'; }).join('') +
        (amb ? '<a class="row knight amb' + (withAmb ? ' sel' : '') + '" data-v="ambrose" href="#"><b>Ambrose Thistlewood</b><i>' + (withAmb ? 'coming' : '') + '</i><small>The King\'s Chamberlain. It is a quiet errand, and he has offered. He does not fight, he stays back, and he keeps the count.</small></a>' : '') +
        '<p class="where">' + (alone ? 'The king rides alone' + (withAmb ? ', but for Ambrose.' : '.') : party.length + ' of ' + max + ' knights chosen' + (withAmb ? ', and Ambrose.' : '.')) + ' &nbsp; <span class="rw">+' + rn + ' renown</span></p><div class="btns"><button data-v="back">Back</button><button class="go" data-v="go">Choose a weapon</button></div>');
      on('.knight', v => { if (v === 'ambrose') withAmb = !withAmb; else { const i = party.indexOf(v); if (i >= 0) party.splice(i, 1); else if (party.length < max) party.push(v); } draw(); });
      on('button', v => { if (v === 'back') briefCard(); else weaponCard(); }); };
    draw();
  }
  function weaponCard() {
    const list = usable(); if (!list.includes(weapon)) weapon = list[0];
    const draw = () => { const md = api.MODES[weapon];
      show('<h2>What does he carry?</h2><div class="wgrid">' + list.map(id => '<button class="w' + (id === weapon ? ' on' : '') + '" data-v="' + id + '">' + WNAMES[id] + '</button>').join('') + '</div>' +
        '<p class="obj"><b>' + md.title + '</b></p><ul>' + md.help.slice(0, 3).map(h => '<li>' + h + '</li>').join('') + '</ul>' + (list.length < 12 ? '<p class="sub">Other weapons must be learned on the drill ground first.</p>' : '') +
        '<div class="btns"><button data-v="back">Back</button><button class="go" data-v="go">Ride out</button></div>');
      on('button.w', v => { weapon = v; draw(); }); on('.btns button', v => { if (v === 'back') { if (M.solo || M.with) briefCard(); else partyCard(); } else begin(); }); };
    draw();
  }
  function begin() { hide(); api.setMode(weapon); if (S && S.mount && S.mount.on) { api.swap('ride'); api.K().mounted = true; later(4, () => { if (S && S.mount && S.mount.on) api.pop(api.K(), 'hold to ride · tap the king to get down', 'info'); }); } later(0.1, swapBtn); $('help').classList.add('min'); A.paused = false; if (RUN) { api.say(M.title, (RUN.base.objective.text || ''), 3800); later(4.2, () => { if (RUN && RUN.i === 0 && !S.cleared) announce(); }); } else api.say(M.title, M.objective.text, 3600); snd('horn'); music(M.objective.type === 'duel' ? 'duel' : /night/.test(A.zone.sky || '') ? 'night' : 'adventure'); }
  function leadOn(d) {      // one line that leads on: home, and what is waiting there
    const D = GD(), G = game(), day = G && G.S && G.S.day || d.day || 0, tm = D && D.TOMORROW && D.TOMORROW[day];
    const home = M.next ? M.next : day >= 28 ? 'The road home is quiet. There are candles lit in every window on the east side of the keep.' : d.ambrose ? 'Ambrose has the horses, and would like it noted that you have not eaten. Dinner is at seven.' : 'Home, then. Ambrose will be at the gate with the ledger, pretending that he was not watching the road. Dinner is at seven.';
    return home + (tm ? ' ' + tm : '');
  }
  function resultCard(d) {
    const m = RUN ? RUN.base : M, win = d.outcome === 'success', G = game(), w = whyOf(m), good = win && (d.full === undefined || d.full);
    const kn = d.party.length ? d.party.map(id => KN(id).name + (d.knightsDown.includes(id) ? ' (dragged clear and carried home' + ((d.laid || []).find(q => q.id === id) ? ': laid up until day ' + (d.laid || []).find(q => q.id === id).until : '') + ')' : '')).join(', ') + (d.ambrose ? ', and Ambrose' : '') : d.ambrose ? 'The king, and Ambrose.' : 'The king rode alone.';
    const text = win ? m.success + (m.successBonus ? ' ' + (d.princeLastBlow ? m.successBonus : m.successPlain) : '') : m.failure, head = win ? (m.first ? 'The ride home' : 'It is done') : d.why === 'fell' && !(m.gentle && m.objective.type === 'duel') ? 'The king is carried home' : d.why === 'prince' ? 'The prince is carried home' : 'It did not come off';
    const after = w && w.after ? (good ? w.after.success : w.after.fail) : '';
    snd('card'); show('<h2 class="' + d.outcome + '">' + head + '</h2><p class="sub">' + esc(m.title) + ' · ' + esc(place(m)) + '</p>' + (text ? '<p>' + esc(text) + '</p>' : '') + (after ? '<p class="scene">' + esc(after) + '</p>' : '') + '<p class="where">' + rew(d.reward) + '</p><p class="sub">' + esc(kn) + ' · ' + d.weapon + (d.kills && !m.first ? ' · ' + d.kills + ' felled' : '') + '</p><p class="lead">' + esc(leadOn(d)) + '</p>' +
      '<div class="btns">' + (m.first && G && typeof G.leaveAdventure === 'function' ? '' : '<button data-v="again">Ride again</button>') + '<button data-v="list">' + (G && typeof G.leaveAdventure === 'function' ? 'Other matters' : 'Back to the day') + '</button>' + (G && typeof G.leaveAdventure === 'function' ? '<button class="go" data-v="keep">Back to the keep</button>' : '') + '</div>');
    A.paused = true;
    on('button', v => { if (v === 'again') { if (RUN) { M = startRun(RUN.base); A.paused = true; load(zoneOf(M), () => briefCard()); } else { api.reset(); A.paused = true; briefCard(); } } else if (v === 'keep') notify('leaveAdventure', d); else { location.hash = ''; showList(); } });
  }
  /* ---------- the drill ground ---------- */
  function openYard() { M = null; training = true; lesson = null; A.paused = true; document.title = 'The drill ground — Harrow Keep'; $('title').textContent = 'The drill ground'; hide(); load(AdvZones.yard, () => yardCard()); }
  function yardCard(done) {
    const list = WEAPONS;
    show('<h2>The drill ground</h2><p class="sub">Ser Bryn Oakes, captain of the guard</p><p>' + (done ? '"' + esc(done) + '. Good. It is on the list. Now pick another, sire; they do not learn themselves."' : '"Twelve weapons, sire. You will learn each of them on straw before you try it on a man. Straw does not have a family."') + '</p>' +
      '<div class="wgrid">' + list.map(id => '<button class="w' + (A.learned.includes(WNAMES[id]) ? ' done' : '') + '" data-v="' + id + '">' + WNAMES[id] + '</button>').join('') + '</div><p class="where">' + A.learned.length + ' of 12 learned</p>' +
      '<div class="btns"><button data-v="back">Leave the yard</button></div>');
    on('button.w', v => startLesson(v)); on('.btns button', () => { location.hash = ''; showList(); });
  }
  /* a lesson handed over from king.html: straight onto the straw, the master's words carried over, and straight back to the training room */
  function openDrill(id) {
    let carry = null; try { carry = JSON.parse(localStorage.getItem('harrowmark.drill') || 'null'); } catch (e) { }
    drill = { id, carry: carry && carry.id === id ? carry : null }; M = null; training = true; lesson = null; A.paused = true; document.title = WNAMES[id] + ' — Harrowmark'; $('title').textContent = WNAMES[id]; hide();
    load(AdvZones.yard, () => { startLesson(id); $('leave').textContent = 'Back to the castle'; if (drill.carry && drill.carry.shout) api.say(WNAMES[id], drill.carry.shout, 3400); });
  }
  function drillHome(passed) {
    const d = drill, G = game(); drill = null; A.paused = true;
    if (d.host) { lesson = null; try { A.zone.done(!!passed, d.id); } catch (e) { console.error(e); } return; }
    try { if (G && G.S) { G.S.seen = G.S.seen || {}; G.S.seen.drillBack = { id: d.id, name: WNAMES[d.id], passed: !!passed, day: G.S.day }; if (passed) { G.S.seen.drill1 = G.S.seen.drill1 || G.S.day; if (G.pass) G.pass(45); } if (G.save) G.save(); } } catch (e) { console.warn(e); }
    try { localStorage.removeItem('harrowmark.drill'); } catch (e) { }
    if (window.parent && window.parent !== window) { notify('drillDone', d.id, !!passed); return; } location.href = 'king.html#BK0';
  }
  function startLesson(id) {
    lesson = { id, need: LESSONS[id].need, broken: 0, passed: false }; weapon = usable(id) ? id : weapon; hide(); api.setMode(id); A.paused = false;
    const md = api.MODES[id], h = $('help'); h.className = ''; h.innerHTML = '<b>' + WNAMES[id] + '</b> <i>(tap to hide)</i><p>' + LESSONS[id].how + '</p><p class="pass">Break ' + lesson.need + ' straw men to pass.</p>';
    hud(); setTimeout(() => { if (lesson && lesson.id === id && S && S.bryn) speak(S.bryn, drill && drill.carry && drill.carry.say || LESSONS[id].say, 4.5, true); }, 700);
  }

  /* ---------- for tools and for the game shell ---------- */
  /* the castle page: a lesson fought where the king stands.  zone = { id, spots: { place(far, K, i) }, locate(x, y), start: [x, y, face], build(obst), done(passed, id), wall } */
  A.hostLesson = function (id, zone, ready) { if (!LESSONS[id]) return false; drill = { id, host: true }; M = null; training = true; lesson = null; A.zone = zone; S = null; A.paused = true; api.load(id, () => { startLesson(id); if (ready) ready(); }); return true; };
  A.hostStop = function () { if (drill && drill.host) drillHome(!!(lesson && lesson.passed)); };
  A.quick = function (id, opt) {       // skip the cards: Adventure.quick('bandit-camp', { party: ['bryn'], weapon: 'whirl' })
    opt = opt || {}; PREP = null; CARRY = []; withAmb = !!opt.ambrose || (opt.party || []).includes('ambrose'); party = (opt.party || []).filter(k => KNIGHTS[k]); if (opt.weapon) { const w = String(opt.weapon).toLowerCase(), k = WNAMES[opt.weapon] ? opt.weapon : Object.keys(WNAMES).find(k => WNAMES[k].toLowerCase() === w || k.startsWith(w) || WNAMES[k].toLowerCase().startsWith(w)); if (k) weapon = k; else console.warn('Adventure.quick: unknown weapon ' + opt.weapon); }
    return new Promise(res => { if (id === 'training') { M = null; training = true; lesson = null; hide(); load(AdvZones.yard, () => { startLesson(weapon); res(); }); return; }
      gentleDay(); const m0 = missions.find(x => x.id === id || (x.alias && x.alias.includes(id))); M = startRun(m0); training = false; lesson = null; hide();
      // as if armed in the castle: opt.weapons = the one or two he carries (ids), opt.mounted
      if (opt.weapons || opt.mounted) { CARRY = (opt.weapons || [weapon]).filter(k => WNAMES[k]).slice(0, 2); if (CARRY.length) weapon = CARRY[0]; PREP = { mission: id, weapons: CARRY.slice(), party: party.slice(), mounted: !!opt.mounted, horse: null }; }
      load(zoneOf(M), () => { begin(); res(); }); });
  };
  A.preview = function (zone, sky) { M = null; training = false; lesson = null; hide(); A.paused = true; return new Promise(res => load(skyZone(AdvZones[zone], sky), res)); };
  A.run = () => RUN ? { i: RUN.i, n: RUN.n, pending: RUN.pending, secs: Math.round(RUN.secs + (S ? S.t : 0)), name: M && M.st && M.st.name, down: RUN.down.slice() } : null;
  A.state = () => ({ stretch: RUN ? RUN.i : 0, stretches: RUN ? RUN.n : 1, travel: !!(RUN && RUN.pending), open: !!(S && S.open), cleared: S ? S.cleared : 0, secs: Math.round((RUN ? RUN.secs : 0) + (S ? S.t : 0)), mission: M && M.id, zone: A.zone && A.zone.id, phase: S && S.phase, done: S && S.done, paused: A.paused, lesson: lesson && Object.assign({}, lesson), party: partyFor(), weapon, left: S && S.left, houses: S ? S.houses.map(h => h.lost ? 'lost' : h.lit ? 'lit' : 'ok') : [], hp: api && api.K() ? api.K().hp : 0, groups: S ? S.groups.map(g => ({ awake: g.awake, alive: g.list.filter(o => o.alive).length })) : [] });
  A.lessons = LESSONS; A.names = WNAMES; A.drill = () => drill && drill.id;
  A.party = () => party; A.setParty = p => { party = p.filter(k => KNIGHTS[k]).slice(0, 3); };
  return A;
})();
