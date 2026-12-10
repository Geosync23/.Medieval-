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
 * When a mission ends:   Game.missionDone(id, 'success' | 'failure', detail)
 * When a weapon is learned: Game.weaponLearned(name)
 * (window.Game, or the parent frame's; the same calls are also posted to the parent as messages.)
 */
window.ADVENTURE = true;
const Adventure = (function () {
  const $ = id => document.getElementById(id), rnd = Math.random, TAU = 6.28318, h2 = E.h2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, pick = a => a[(rnd() * a.length) | 0];
  const WEAPONS = ['moment', 'hammer', 'horde', 'drum', 'flail', 'hook', 'bow', 'whirl', 'pots', 'lode', 'leap', 'bat'];
  const WNAMES = { moment: 'Momentum', hammer: 'Hammer throw', horde: 'Horde', drum: 'War drum', flail: 'Ball & chain', hook: 'Chain hook', bow: 'Longbow', whirl: 'Greatsword', pots: 'Fire pots', lode: 'Lodestone', leap: 'Leap maul', bat: 'Launcher' };

  /* ================= the household knights ================= */
  const KNIGHTS = {
    bryn: { name: 'Ser Bryn Oakes', role: 'Captain of the guard', blurb: 'Grizzled, loyal, disapproves of everything. Holds his ground and keeps his feet.', plume: 0x4a6ad8, seek: 6,
      spec: { hp: 115, speed: 2.5, poise: 95, r: 0.34, ai: 1, atk: { wind: 0.34, reach: 1.35, arc: 1.5, dmg: 14, pd: 18, rec: 0.5, cd: 1.2 } },
      lines: { start: ['This is work for a sergeant and six men, sire. I have said so. It is written down.', 'I disapprove of this, sire. For the record.'], aggro: ['Here they come. Sire, behind me. Sire. SIRE.', 'Close up. Nobody be clever.'], kill: ['One.', 'Adequate.'],
        hurt: ['That is exactly what I said would happen.'], down: ['I am fine. Carry on. I disapprove.'], win: ['Acceptable, sire. Do not make a habit of it.'] } },
    isolde: { name: 'Ser Isolde Marrin', role: 'Knight of the household', blurb: 'Young, brilliant, reckless. Fast and sharp, and already halfway to the enemy.', plume: 0xe8698a, seek: 10,
      spec: { hp: 78, speed: 3.05, poise: 55, r: 0.33, ai: 1, atk: { wind: 0.22, reach: 1.3, arc: 1.4, dmg: 17, pd: 16, rec: 0.36, cd: 0.85 } },
      lines: { start: ['Last one there buys the wine!', 'Oh good, there are more of them than us.'], aggro: ['Mine! That one is mine! They are all mine!', 'Finally.'], kill: ['Ha! Did you see that? Nobody saw that.', 'Next!'],
        hurt: ['Sire, you are meant to duck!'], down: ['Fine. That one was slightly my fault.'], win: ['Can we do the next one now?'] } },
    wat: { name: 'Ser Wat Dunmore', role: '"The Wall"', blurb: 'Enormous, carries the big shield, takes everything literally. Slow, and very hard to move.', plume: 0x8a8e98, seek: 5, scale: 1.25,
      spec: { hp: 180, speed: 2.0, poise: 170, r: 0.42, ai: 1, blk: 0.7, atk: { wind: 0.5, reach: 1.45, arc: 1.9, dmg: 15, pd: 40, rec: 0.6, cd: 1.6, push: 5 } },
      lines: { start: ['I will stand in front, sire. It is what I am for.', 'Ser Bryn said to keep you alive. I have brought the big shield.'], aggro: ['They are attacking. I will be a wall now.'], kill: ['He has stopped.', 'That one is finished, sire.'],
        hurt: ['Sire, you are bleeding. That is meant to stay inside.'], down: ['I have fallen over. I will be a wall again shortly.'], win: ['Everyone who was against us is lying down, sire.'] } },
    corwin: { name: 'Ser Corwin Hale', role: 'Bowman', blurb: 'Sardonic. Stays back and shoots; complains from a safe distance.', plume: 0x6ab04a, seek: 9, bow: true,
      spec: { hp: 72, speed: 2.6, poise: 40, r: 0.33, ai: 1, shot: { aim: 0.65, cd: 2.0, dmg: 10 }, atk: { wind: 0.4, reach: 1.1, arc: 1.4, dmg: 7, pd: 8, rec: 0.5, cd: 1.5 } },
      lines: { start: ['Lovely. A walk in the country, with murder.', 'I shall be at the back, sire. Where the sensible people are.'], aggro: ['I count more of them than us. I assume that is the plan.'], kill: ['You are welcome.', 'Did anyone want that one? No?'],
        hurt: ['Sire, the idea is that the sharp things go into them.'], down: ['Tell my mother I died mid-sentence.'], win: ['A triumph. I shall have it embroidered on something.'] } },
  };
  const KORDER = ['bryn', 'isolde', 'wat', 'corwin'];

  /* ================= missions ================= */
  const missions = [
    { id: 'bandit-camp', alias: ['wool-road'], title: 'The Wool Road', zone: 'greenwood', from: 'Dickon Marsh, carter, by petition at court',
      brief: 'A company of out-of-work soldiers has built a palisade in the Greenwood and is charging a toll on the wool road. The carter would like it noted that their toll is lower than Your Majesty\'s, and that this is the part people are talking about.',
      objective: { type: 'clear', text: 'Clear the camp: put down Black Tam and his company.' }, reward: { approval: 6, gold: 40, renown: 4 },
      success: 'The palisade makes excellent firewood. The wool road is open, and the carters have gone back to complaining about the official toll, which the council takes as a return to normal.',
      failure: 'The king was carried home on a hurdle. Black Tam has raised his toll by a penny, citing the cost of repairs.',
      enc: [{ at: 'shrine', aggro: 5.2, units: [['bandit', 2], ['archer', 1]], bark: 'Oi! That\'s the toll road!' },
        { at: 'camp', aggro: 6.4, goal: true, units: [['bandit', 4], ['archer', 2], ['brute', 1, { boss: 'Black Tam' }]], bark: 'To arms! It\'s the bloody KING!' }] },
    { id: 'millers-daughter', title: 'A Ransom Note, Badly Spelled', zone: 'greenwood', from: 'Maud Tanner, miller of Underwall',
      brief: 'The Greenwood men have taken the miller\'s daughter Elspeth and want forty crowns for her. The miller does not have forty crowns. She does have the note, which Your Majesty\'s clerks describe as "a threat, chiefly to spelling".',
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
      success: 'The Workings are quiet. The charcoal burners have gone back to work and have named a kiln after Your Majesty, which is the highest honour they have.',
      failure: 'The king was carried out. The charcoal burners have moved their camp a mile further off and would rather not discuss it.',
      enc: [{ at: 'gallery', aggro: 5.2, goal: true, units: [['wolf', 5]] }, { at: 'hall', aggro: 6.0, goal: true, units: [['alpha', 1, { boss: 'The Den Mother' }], ['wolf', 5]] }] },
  ];
  const OBJ = { clear: 'Clear them out', leader: 'Kill the leader', fetch: 'Fetch and return', rescue: 'Rescue', hold: 'Hold out' };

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

  const A = { zones: AdvZones, missions, knights: KNIGHTS, weapons: WEAPONS.map(w => WNAMES[w]), unlocked: WEAPONS.map(w => WNAMES[w]), learned: [], results: {}, paused: true, zone: null };
  try { const s = JSON.parse(localStorage.getItem('harrowmark.learned') || '[]'); if (Array.isArray(s)) A.learned = s.filter(n => A.weapons.includes(n)); } catch (e) { }
  let api = null, KINDS = null, M = null, S = null, party = [], weapon = 'moment', training = false, lesson = null, says = [], torch = null, tick = 0;

  function game() { try { return window.Game || (window.parent && window.parent !== window && window.parent.Game) || null; } catch (e) { return null; } }
  function notify(fn) { const args = [].slice.call(arguments, 1), G = game(); try { if (G && typeof G[fn] === 'function') G[fn].apply(G, args); } catch (e) { console.warn('Game.' + fn, e); } try { if (window.parent && window.parent !== window) window.parent.postMessage({ source: 'adventure', type: fn, args }, '*'); } catch (e) { } }

  /* ================= hooks called by combat.js ================= */
  A.attach = function (a) {
    api = a; KINDS = a.KINDS;
    KINDS.wolf = { hp: 34, speed: 3.5, poise: 24, r: 0.3, beast: 'wolf', ai: 1, bar: 16, atk: { wind: 0.3, reach: 0.95, arc: 1.5, dmg: 8, pd: 10, rec: 0.45, cd: 2.3, lunge: 1.5 } };
    KINDS.alpha = { hp: 125, speed: 3.3, poise: 75, r: 0.4, scale: 1.4, beast: 'wolf', ai: 1, bar: 24, atk: { wind: 0.36, reach: 1.15, arc: 1.6, dmg: 15, pd: 26, rec: 0.5, cd: 1.9, lunge: 1.9 } };
    KINDS.boar = { hp: 170, speed: 2.1, poise: 160, r: 0.5, scale: 1.3, beast: 'boar', ai: 1, bar: 26, atk: { wind: 0.42, reach: 1.15, arc: 1.6, dmg: 13, pd: 22, rec: 0.6, cd: 1.7 }, charge: { dmg: 24, pd: 46, rec: 0.9, heavy: true }, run: 6.5 };
    KINDS.hog = { hp: 62, speed: 2.4, poise: 60, r: 0.38, scale: 0.85, beast: 'boar', ai: 1, bar: 18, atk: { wind: 0.4, reach: 1.0, arc: 1.6, dmg: 8, pd: 14, rec: 0.55, cd: 1.6 }, charge: { dmg: 13, pd: 26, rec: 0.8 }, run: 4.5 };
    KINDS.dummy = { hp: 30, speed: 0, poise: 30, r: 0.34, beast: 'dummy', ai: 1, bar: 16 };
    $('restart').onclick = () => { if (!A.paused && (M || lesson)) api.reset(); };
    $('leave').onclick = () => { if (training && lesson) { lesson = null; A.paused = true; yardCard(); } else { location.hash = ''; showList(); } };
    addEventListener('hashchange', () => A.open(location.hash));
    A.open(location.hash);
  };
  A.locate = (x, y) => A.zone.locate(x, y);
  A.afterBake = function () { torch = null; if (A.zone.dark) { torch = { x: 0, y: 0, z: 1.1, r: 5.2, col: [1.0, 0.66, 0.34], p: 1.25 }; E.lights().push(torch); } };
  A.cam = K => (A.paused && S && S.vista) ? S.vista : K;

  function free(x, y, r) {        // nudge a point out of obstacles and into the walkable chain
    for (let k = 0; k < 5; k++) {
      for (const o of api.obst) { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy) || 0.01, m = o.r + r + 0.1; if (d < m) { x = o.x + dx / d * m; y = o.y + dy / d * m; } }
      const q = A.zone.locate(x, y); if (q[3] > -0.35) { const d = Math.hypot(x - q[0], y - q[1]) || 1, k2 = Math.max(0, q[2] - 0.4) / d; x = q[0] + (x - q[0]) * k2; y = q[1] + (y - q[1]) * k2; }
    }
    return [x, y];
  }
  function unit(kind, x, y, o) {
    o = o || {}; const p0 = free(x, y, 0.4); let f;
    if (kind === 'boar' || kind === 'hog') { f = api.mk('brute', p0[0], p0[1], 1); f.spec = KINDS[kind]; f.p.scale = 1; } else f = api.mk(kind, p0[0], p0[1], 1);
    const s = f.spec; f.hp = f.max = Math.round(s.hp * (o.hpx || 1)); f.poise = s.poise; f.r = s.r; if (s.beast && s.scale) f.p.scale = s.scale * 0.8;
    if (o.drossen) { f.p.top = kind === 'archer' ? 0x7a1e22 : 0x26262e; f.p.bot = 0x1e1e26; f.p.hatc = (kind === 'archer' ? 0x26262e : 0x8e2228) & ~1; f.p.hat = kind === 'brute' ? 0 : 3; if (kind === 'brute') f.p.top = 0x5a1a1e; }
    if (o.boss) { f.boss = o.boss; f.hp = f.max = Math.round(f.max * (kind === 'brute' ? 1.25 : 1)); }
    f.home = [p0[0], p0[1]]; f.roam = s.beast === 'wolf' ? 1.7 : s.beast ? 1.1 : 0.45; f.wt = rnd() * 3; f.face = rnd() * TAU;
    return api.add(f);
  }
  function group(e, awake) {
    const c = A.zone.spots[e.at], g = { at: c, aggro: e.aggro || 5, goal: !!e.goal, bark: e.bark, list: [], awake: !!awake }; let i = 0, n = 0; for (const u of e.units) n += u[1];
    for (const u of e.units) for (let k = 0; k < u[1]; k++, i++) { const a = i / n * TAU + 0.7 + (awake ? rnd() : 0), r = awake ? 0.6 + rnd() * 1.2 : Math.min(g.aggro - 2.2, 1.5 + (i % 3) * 0.75); const f = unit(u[0], c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, u[2]); f.sleep = !awake; f.grp = g; if (awake) f.cd = 0.5 + rnd(); g.list.push(f); }
    S.groups.push(g); return g;
  }
  A.spawn = function () {
    says.forEach(s => s.el.remove()); says = [];
    const K = api.K(), Z = A.zone; S = { t: 0, groups: [], phase: 'go', done: null, vista: null, banter: 3, flags: {}, hudT: 0, down: [] };
    if (training) { S.vista = null; K.hp = K.max = 100; if (lesson) { lesson.broken = 0; lesson.passed = false; for (let i = 0; i < 6; i++) dummy(i); } return; }
    if (!M) { S.vista = { x: Z.spots.camp ? Z.spots.camp[0] : K.x, y: Z.spots.camp ? Z.spots.camp[1] : K.y }; return; }
    K.hp = K.max = 130;
    const end = M.enc[M.enc.length - 1], v = Z.spots[end.at]; S.vista = { x: v[0], y: v[1] };
    for (const e of M.enc) group(e, false);
    const ot = M.objective;
    if (ot.type === 'rescue') { const c = Z.spots.cage; S.captive = { x: c[0], y: c[1], free: false, p: Object.assign(api.look('x'), { role: 'villager', fem: true, top: 0x4a7a8a, hair: 0x8a5a2c, hat: 0, name: ot.who, sit: true }) }; }
    if (ot.type === 'fetch') { const c = Z.spots[ot.at]; S.item = { x: c[0], y: c[1], z: 0.78, held: false }; }
    // the party
    party.forEach((id, i) => { const kn = KNIGHTS[id], a = (Z.start[2] || 0) + Math.PI + (i - (party.length - 1) / 2) * 0.8, p0 = free(K.x + Math.cos(a) * 1.3, K.y + Math.sin(a) * 1.3, 0.35), k = api.mk('knight', p0[0], p0[1], 0, i);
      k.spec = kn.spec; k.hp = k.max = kn.spec.hp; k.poise = kn.spec.poise; k.r = kn.spec.r; k.slot = i; k.kid = id; k.kn = kn; k.p.name = kn.name; if (kn.scale) k.p.scale = kn.scale; if (kn.bow) k.bowman = true; k.face = Z.start[2] || 0; api.add(k); });
    hud();
  };
  function dummy(i) {
    const sp = A.zone.spots, far = lesson && lesson.id === 'bow', a = rnd() * TAU, r = (far ? 3.6 : 1.8) + rnd() * (sp.R - (far ? 4.4 : 2.8)), K = api.K(); let x = sp.centre[0] + Math.cos(a) * r, y = sp.centre[1] + Math.sin(a) * r;
    if (Math.hypot(x - K.x, y - K.y) < 2.2) { x = sp.centre[0] - (K.x - sp.centre[0]) * 0.7; y = sp.centre[1] - (K.y - sp.centre[1]) * 0.7; }
    const f = unit('dummy', x, y); f.sleep = false; f.look = (i || 0) % 3; api.dust(f.x, f.y, 6); return f;
  }
  A.onDeath = function (f, by) {
    const K = api.K();
    if (f === K) { if (training) { setTimeout(() => { if (training) api.reset(); }, 900); return; } finish('failure'); return; }
    if (f.kind === 'knight') { S.down.push(f.kid); speak(f, pick(f.kn.lines.down), 3.5, true); api.pop(f, f.kn.name + ' is down', 'hurt'); return; }
    if (f.team !== 1) return;
    if (training) { if (lesson && !lesson.passed) { lesson.broken++; if (lesson.broken >= lesson.need) learned(); hud(); } return; }
    if (f.boss) api.say(f.boss + ' is down', '', 1800);
    if (by && by.kind === 'knight' && rnd() < 0.5) banter(by, 'kill');
    const g = f.grp; if (g && g.awake && !g.cleared && g.list.every(o => !o.alive)) { g.cleared = true; K.hp = Math.min(K.max, K.hp + 18); for (const k of api.F()) if (k.kind === 'knight' && k.alive) k.hp = Math.min(k.max, k.hp + 20); api.allies(); api.pop(K, 'a moment to breathe', 'good'); }
    hud();
  };

  /* ---------- per-frame mission logic ---------- */
  A.update = function (dt) {
    if (!S || S.done) return; S.t += dt; const K = api.K(), F = api.F(), Z = A.zone;
    if (torch) { torch.x = K.x; torch.y = K.y; }
    if (training) { if (lesson) { let n = 0; for (const f of F) if (f.team === 1 && f.alive) n++; S.respawn = (S.respawn || 0) - dt; if (n < 5 && S.respawn <= 0) { dummy(tick++); S.respawn = 0.7; } } return; }
    if (!M) return;
    // groups wake when the party comes close or one of them is touched
    for (const g of S.groups) {
      if (g.awake) continue; let wake = false;
      for (const f of F) if (f.team === 0 && f.alive && Math.hypot(f.x - g.at[0], f.y - g.at[1]) < g.aggro) wake = true;
      for (const o of g.list) if (o.alive && (o.hp < o.max || Math.hypot(o.x - o.home[0], o.y - o.home[1]) > 2.4)) wake = true;
      if (!wake) continue; g.awake = true; let first = null;
      for (const o of g.list) if (o.alive) { o.sleep = false; o.cd = 0.4 + rnd() * 1.2; first = first || o; }
      if (first) { if (first.spec.beast) { api.sfx('hurt'); api.pop(first, first.spec.beast === 'wolf' ? 'snarl' : 'SQUEAL', 'hurt'); } else { api.sfx('wave'); if (g.bark) speak(first, g.bark, 2.6, true, 'foe'); } }
      const b = g.list.find(o => o.boss && o.alive); if (b) api.say(b.boss, '', 1700);
      const kn = F.filter(f => f.kind === 'knight' && f.alive); if (kn.length) banter(pick(kn), 'aggro');
    }
    // banter
    S.banter -= dt;
    if (!S.flags.start && S.t > 0.8) { S.flags.start = true; const kn = F.filter(f => f.kind === 'knight' && f.alive); if (kn.length) { banter(kn[0], 'start', true); if (kn.length > 1) setTimeout(() => { if (S && !S.done && kn[1].alive) banter(kn[1], 'start', true); }, 2600); } }
    if (K.hp < K.max * 0.4 && !S.flags.hurt) { S.flags.hurt = true; const kn = F.filter(f => f.kind === 'knight' && f.alive); if (kn.length) banter(pick(kn), 'hurt', true); }
    // objectives
    const ot = M.objective, near = (p, r) => Math.hypot(K.x - p[0], K.y - p[1]) < r, foes = F.filter(f => f.team === 1 && f.alive);
    if (ot.type === 'clear') { if (S.groups.filter(g => g.goal).every(g => g.list.every(o => !o.alive))) finish('success'); }
    else if (ot.type === 'leader') { const b = S.groups.some(g => g.list.some(o => o.boss && o.alive)); if (!b) finish('success'); }
    else if (ot.type === 'rescue') {
      const c = S.captive;
      if (!c.free) { if (near(Z.spots[ot.at], 1.25)) { c.free = true; c.p.sit = false; const d = Z.spots[ot.at]; c.x = d[0]; c.y = d[1]; S.phase = 'return'; api.sfx('parry'); api.say('Elspeth is out', 'Take her back to the trailhead', 2600); speak(c, pick(['About time. I had the lock half done.', 'You\'re the king? You\'re shorter than on the coins.']), 3.4, true); ambush(); hud(); } }
      else { const dx = K.x - c.x, dy = K.y - c.y, d = Math.hypot(dx, dy); c.p.moving = d > 1.3; if (d > 1.3) { const sp = Math.min(3.0, (d - 1.0) * 3); c.x += dx / d * sp * dt; c.y += dy / d * sp * dt; c.p.phase = (c.p.phase || 0) + dt * sp * 2.7; c.p.fx = dx / d; c.p.fy = dy / d; const p = free(c.x, c.y, 0.3); c.x += (p[0] - c.x) * 0.5; c.y += (p[1] - c.y) * 0.5; }
        if (near(Z.exit, 1.6) && Math.hypot(c.x - Z.exit[0], c.y - Z.exit[1]) < 3.2) finish('success'); }
    }
    else if (ot.type === 'fetch') {
      const it = S.item;
      if (!it.held) { if (near([it.x, it.y], 1.95)) { it.held = true; S.phase = 'return'; api.sfx('parry'); api.say('You have ' + ot.what, 'Now get it out of here', 2600); ambush(); hud(); } }
      else if (near(Z.exit, 1.6)) finish('success');
    }
    else if (ot.type === 'hold') {
      if (S.phase === 'go') { if (near(Z.spots[ot.at], 1.5) && !foes.some(f => !f.sleep && Math.hypot(f.x - K.x, f.y - K.y) < 3)) { S.phase = 'hold'; S.left = ot.secs; S.wave = 0; S.waveT = 3; const b = Z.spots.beaconTop; B.flames.push({ x: b[0], y: b[1], z: b[2], s: 3.0 }); E.lights().push({ x: b[0], y: b[1], z: b[2] + 0.5, r: 9, col: [1.0, 0.6, 0.25], p: 1.4 }); api.sfx('boom'); api.shake(5); api.say('The beacon is lit', 'Hold until the garrison answers', 2800); hud(); } }
      else { S.left -= dt; S.waveT -= dt;
        if (S.waveT <= 0 && S.wave < M.waves.length && S.left > 8) { const w = M.waves[S.wave++], at = S.wave % 2 ? 'bridge' : 'far', g = group({ at, units: w.map(u => [u[0], u[1], { drossen: true }]) }, true); S.waveT = 13; if (S.wave === 1) speak(g.list[0], 'Put that fire out!', 2.6, true, 'foe'); api.sfx('wave'); }
        if (S.left <= 0) finish('success'); }
    }
    S.hudT -= dt; if (S.hudT <= 0) hud();
  };
  function ambush() { if (!M.ambush || S.flags.ambush) return; S.flags.ambush = true; for (const e of M.ambush) { const g = group(e, true); if (e.bark && g.list[0]) speak(g.list[0], e.bark, 2.8, true, 'foe'); } }
  function hud() {
    if (!S) return; S.hudT = 0.3; const el = $('wave'), F = api.F(); let t = '';
    if (training) t = lesson ? (lesson.passed ? WNAMES[lesson.id] + ' — learned' : WNAMES[lesson.id] + ' — straw men broken ' + lesson.broken + ' / ' + lesson.need) : '';
    else if (M) { const ot = M.objective, left = F.filter(f => f.team === 1 && f.alive && f.grp && f.grp.goal).length;
      if (ot.type === 'clear') t = 'Clear them out · ' + left + ' left';
      else if (ot.type === 'leader') { const b = F.find(f => f.boss && f.alive); t = b ? 'Kill ' + b.boss : ''; }
      else if (ot.type === 'rescue') t = S.phase === 'return' ? 'Bring Elspeth back to the trailhead' : 'Reach the cage in the camp';
      else if (ot.type === 'fetch') t = S.phase === 'return' ? 'Carry the ' + ot.short + ' out to daylight' : 'Take the ' + ot.short + ' from the tomb';
      else if (ot.type === 'hold') t = S.phase === 'hold' ? 'Hold the beacon · ' + Math.max(0, Math.ceil(S.left)) + 's' : 'Light the old beacon'; }
    if (el.textContent !== t) el.textContent = t;
  }
  function finish(outcome) {
    if (!S || S.done) return; S.done = outcome; api.finish(); const K = api.K(), alone = party.length === 0, win = outcome === 'success';
    const base = win ? M.reward : (M.penalty || { approval: -3, gold: 0, renown: -1 });
    const reward = { approval: base.approval, gold: base.gold, renown: win && alone ? Math.ceil(base.renown * 1.5) : base.renown };
    const detail = { id: M.id, outcome, reward, party: party.slice(), alone, weapon: WNAMES[weapon], knightsDown: S.down.slice(), kills: api.state().kills, seconds: Math.round(S.t) };
    A.results[M.id] = detail;
    if (win) { api.sfx('wave'); api.say('Done', '', 1500); const kn = api.F().filter(f => f.kind === 'knight' && f.alive); if (kn.length) banter(pick(kn), 'win', true); } else api.say('The king has fallen', 'He is carried home', 2400);
    notify('missionDone', M.id, outcome, detail);
    setTimeout(() => { if (S && S.done) resultCard(detail); }, win ? 2000 : 2600);
  }
  function learned() {
    lesson.passed = true; const name = WNAMES[lesson.id]; if (!A.learned.includes(name)) A.learned.push(name);
    try { localStorage.setItem('harrowmark.learned', JSON.stringify(A.learned)); } catch (e) { }
    api.sfx('wave'); api.say(name, 'learned', 2000); speak(S.bryn, pick(['Acceptable.', 'That will do, sire.', 'Good. Do it like that when it matters.']), 3, true); notify('weaponLearned', name);
    const id = lesson.id; setTimeout(() => { if (lesson && lesson.id === id && lesson.passed) { A.paused = true; yardCard(name); } }, 2200);
  }

  /* ---------- AI for everything combat.js does not know ---------- */
  A.ai = function (f, dt) {
    f.mx = f.my = 0;
    if (f.kind === 'knight') return companion(f, dt);
    if (f.sleep) { if (f.state !== 'idle') return; f.wt -= dt; if (f.wt <= 0) { f.wt = 2 + rnd() * 4; const a = rnd() * TAU, r = rnd() * f.roam; f.wx = f.home[0] + Math.cos(a) * r; f.wy = f.home[1] + Math.sin(a) * r; }
      if (f.wx !== undefined) { const dx = f.wx - f.x, dy = f.wy - f.y, d = Math.hypot(dx, dy); if (d > 0.15) { const sp = Math.min(f.spec.beast ? 1.2 : 0.8, d * 2); f.mx = dx / d * sp; f.my = dy / d * sp; f.face = Math.atan2(dy, dx); } } return; }
    const b = f.spec.beast; if (b === 'wolf') wolf(f, dt); else if (b === 'boar') boar(f, dt);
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
    if (e.tele > 0) { e.tele -= dt; if (e.tele > 0.22) e.face = ang; if (e.tele <= 0) { api.roll(e, e.face, s.run, s.run / 8.5, 0, Object.assign({}, s.charge)); e.cd2 = 3.4 + rnd(); } return; }
    e.cd2 = (e.cd2 || 1.2) - dt; e.face = ang;
    if (e.cd2 <= 0 && d > 2.2 && d < s.run + 1) { e.tele = 0.8; api.sfx('drum'); return; }
    if (d > s.atk.reach * 0.8 + t.r) { e.mx = dx / d * sp; e.my = dy / d * sp; } else if (e.cd <= 0) { api.attack(e, ang, s.atk); e.cd = s.atk.cd * (0.85 + rnd() * 0.3); }
  }
  function companion(k, dt) {
    const K = api.K(), F = api.F(), kn = k.kn; if (k.state === 'aim' && (!k.tgt || !k.tgt.alive)) k.state = 'idle'; if (k.state !== 'idle' && k.state !== 'aim') return;
    let t = null, bd = kn.seek;
    for (const o of F) if (o.team === 1 && o.alive) { const dk = Math.hypot(o.x - k.x, o.y - k.y); if (o.sleep && dk > 2.5) continue; const d = Math.hypot(o.x - K.x, o.y - K.y) + dk * 0.4; if (d < bd) { bd = d; t = o; } }
    if (t) { k.tgt = t; if (kn.bow && Math.hypot(t.x - k.x, t.y - k.y) > 2.0) api.aiArcher(k, dt); else if (k.state === 'idle') api.aiMelee(k, true); return; }
    if (k.state !== 'idle') return;
    const a = K.face + Math.PI + (k.slot - (party.length - 1) / 2) * 0.85, sx = K.x + Math.cos(a) * 1.45, sy = K.y + Math.sin(a) * 1.45, dx = sx - k.x, dy = sy - k.y, d = Math.hypot(dx, dy);
    if (d > 0.35) { const sp = Math.min(d > 4 ? 3.4 : k.spec.speed, d * 3); k.mx = dx / d * sp; k.my = dy / d * sp; k.face = Math.atan2(dy, dx); } else k.face = K.face;
  }

  /* ---------- speech ---------- */
  function speak(who, text, secs, force, cls) {
    if (!who || !text) return; if (!force && (S.banter > 0 || says.length > 1)) return; S.banter = 5 + rnd() * 4;
    for (const s of says) if (s.who === who) { s.el.remove(); s.dead = true; } says = says.filter(s => !s.dead);
    const el = document.createElement('div'); el.className = 'say ' + (cls || ''); el.innerHTML = (who.kn ? '<b>' + who.kn.name.replace('Ser ', '') + '</b>' : who.p && who.p.name && cls !== 'foe' && who.p.name.length > 3 && !who.kind ? '<b>' + who.p.name + '</b>' : '') + text; $('pops').appendChild(el);
    says.push({ who, el, t: secs || 3 });
  }
  function banter(k, ev, force) { if (k && k.kn && k.kn.lines[ev]) speak(k, pick(k.kn.lines[ev]), 3.6, force); }

  /* ================= drawing ================= */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function glow(x, y, R, t) {       // the torch the king's squire carries underground: brighten the baked pixels round him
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
    if (torch && K.alive) glow(K.x, K.y, 150, t);
    const ring = (p, c) => api.sector(p[0], p[1], 0, 0.9 + 0.12 * Math.sin(t * 4), 7, c, 0.55, 0.12);
    if (M && !S.done) { const ot = M.objective;
      if (S.phase === 'return') ring(Z.exit, 0xffe27a);
      else if (ot.type === 'rescue' || ot.type === 'hold') ring(Z.spots[ot.at], 0xffe27a);
      else if (ot.type === 'fetch') ring([S.item.x + 0.4, S.item.y + 1.6], 0xffe27a); }
    for (const f of api.F()) if (f.alive && f.tele > 0) { const L = f.spec.run; api.gline(f.x, f.y, f.x + Math.cos(f.face) * L, f.y + Math.sin(f.face) * L, f.tele < 0.22 ? 0xff3a2a : 0xffb08a, true); api.sector(f.x, f.y, f.face, 1.3, 1.2, 0xff3a2a, 0.25 + 0.4 * (1 - f.tele / 0.8)); }
  };
  A.sprites = function (t) {
    const out = []; if (!S) return out;
    if (S.captive) { const c = S.captive; out.push({ k: c.x + c.y, draw() { c.p.x = c.x; c.p.y = c.y; if (!c.free) { c.p.fx = 0.7; c.p.fy = 0.7; } Sim.drawPerson(c.p, t); } }); }
    if (S.item && !S.item.held) { const it = S.item; out.push({ k: it.x + it.y + 0.6, draw() { seal(it.x, it.y, it.z, t); } }); }
    if (training) { const b = A.zone.spots.bryn; if (!S.bryn) S.bryn = { x: b[0], y: b[1], p: Object.assign(api.look('knight', 0), { name: 'Ser Bryn Oakes', x: b[0], y: b[1], fx: 0.7, fy: 0.7 }), kn: KNIGHTS.bryn }; const o = S.bryn, K = api.K(), dx = K.x - o.x, dy = K.y - o.y, d = Math.hypot(dx, dy) || 1; o.p.fx = dx / d; o.p.fy = dy / d;
      out.push({ k: o.x + o.y, draw() { Sim.drawPerson(o.p, t); plume(o.p, KNIGHTS.bryn.plume, o.x + o.y); } }); }
    return out;
  };
  function plume(p, c, d) { api.rectS(p.scrX - 1, p.scrTop - 3, 3, 4, d + 2, c); api.rectS(p.scrX + 2, p.scrTop - 2, 2, 2, d + 2, c); }
  function seal(x, y, z, t) {      // a small gilt casket with a glint
    const sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z)), d = x + y + z + 0.4, R = api.rectS;
    R(sx - 6, sy - 7, 12, 7, d, 0x8a5a2c); R(sx - 6, sy - 9, 12, 3, d, 0xb07a34); R(sx - 6, sy - 7, 12, 1, d, 0xe8c84a); R(sx - 1, sy - 6, 2, 3, d, 0xe8c84a); R(sx - 6, sy - 9, 1, 9, d, 0x5a3a1c); R(sx + 5, sy - 9, 1, 9, d, 0x5a3a1c);
    const g = Math.floor(t * 6) % 9; if (g < 3) { R(sx - 4 + g * 3, sy - 12 - g, 1, 5, d + 1, 0xfff2a8); R(sx - 6 + g * 3, sy - 10 - g, 5, 1, d + 1, 0xfff2a8); }
  }
  A.drawOver = function (t) {
    if (!S) return; const F = api.F(), K = api.K();
    for (const f of F) if (f.kind === 'knight' && f.alive && f.kn) plume(f.p, f.kn.plume, f.x + f.y);
    if (S.item && S.item.held && K.alive) { const p = K.p; api.rectS(p.scrX - 3, p.scrTop - 9, 7, 5, K.x + K.y + 3, 0xb07a34); api.rectS(p.scrX - 3, p.scrTop - 8, 7, 1, K.x + K.y + 3, 0xe8c84a); }
    // a bobbing marker over the thing to go to
    if (M && !S.done) { const ot = M.objective, Z = A.zone; let m = null;
      if (S.phase === 'return') m = [Z.exit[0], Z.exit[1], 1.9]; else if (ot.type === 'rescue') m = [Z.spots.cage[0], Z.spots.cage[1], 2.1]; else if (ot.type === 'fetch') m = [S.item.x, S.item.y, 1.9]; else if (ot.type === 'hold' && S.phase === 'go') m = [Z.spots.beaconTop[0], Z.spots.beaconTop[1], 4.9];
      if (m) { const sx = Math.round(E.sx(m[0], m[1])), sy = Math.round(E.sy(m[0], m[1], m[2])) - (Math.floor(t * 3) & 1) * 2; for (let i = 0; i < 6; i++) for (let j = -(5 - i); j <= 5 - i; j++) E.px(sx + j, sy + i, 1e6, i === 0 || Math.abs(j) === 5 - i ? 0x3a2a10 : 0xffe27a); } }
    const dt = 1 / 60;
    for (const s of says) { s.t -= dt; const w = s.who, p = api.scr(w.x, w.y, 2.2 * ((w.p && w.p.scale) || 1)); { const hw = s.el.offsetWidth / 2 + 6; s.el.style.left = Math.max(hw, Math.min(innerWidth - hw, p[0])) + 'px'; s.el.style.top = Math.max(s.el.offsetHeight + 130, p[1]) + 'px'; } if (s.t <= 0 || (w.alive === false && s.t < 2)) { s.el.remove(); s.dead = true; } else if (s.t < 0.4) s.el.style.opacity = s.t / 0.4; }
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
    if (b === 'wolf') {
      const al = f.kind === 'alpha', C1 = al ? 0x55565e : 0x80828a, C2 = al ? 0x3c3d46 : 0x5e6068, C3 = al ? 0xc8c8cc : 0xa8a9ae, by = wind ? 4 : 6, s1 = mv ? [0, 2, 0, -2][ph] : 0, s2 = -s1, ext = lun ? 3 : 0;
      // legs: far pair darker
      rect(11 + s2 - ext, 0, 12 + s2 - ext, by, C2); rect(25 + s1 + ext, 0, 26 + s1 + ext, by, C2);
      rect(9 + s1 - ext, 0, 10 + s1 - ext, by + 1, C1); rect(23 + s2 + ext, 0, 24 + s2 + ext, by + 1, C1); sp(9 + s1 - ext, 0, 0x2e2e34); sp(23 + s2 + ext, 0, 0x2e2e34);
      rect(8, by, 27, by + 6, C1); rect(8, by + 5, 27, by + 6, C2); rect(10, by, 24, by + 1, C3); rect(22, by + 1, 28, by + 7, C1); rect(22, by + 6, 27, by + 7, C2);       // body, back, belly, shoulders
      const tz = stag ? -2 : wind ? 2 : 0; rect(4, by + 4 + tz, 8, by + 5 + tz, C1); rect(1, by + 2 + tz, 5, by + 4 + tz, C2); sp(1, by + 2 + tz, C3);                 // tail
      const hy = by + (wind ? 2 : lun ? 4 : 5) - (stag ? 2 : 0); rect(27, hy, 33, hy + 5, C1); rect(33, hy, 37, hy + 2, C1); rect(33, hy + 2, 35, hy + 3, C1); rect(36, hy + 1, 37, hy + 2, 0x24242a);   // head, muzzle, nose
      rect(28, hy + 6, 29, hy + 8, C2); rect(31, hy + 6, 32, hy + 8, C1); sp(32, hy + 3, 0xf4d85a); sp(33, hy + 3, 0x24242a);                                           // ears, eye
      if (al) { rect(24, hy - 1, 28, hy + 1, C3); rect(25, hy + 2, 27, hy + 3, C3); }
      if (wind || lun) { rect(33, hy - 1, 36, hy - 1, 0xf4efe0); rect(33, hy - 2, 35, hy - 2, 0x7a1e22); }
      blit(f, (f.spec.scale || 1) * 1.25, 19, by + 14);
    } else if (b === 'boar') {
      const C1 = 0x5e4534, C2 = 0x3e2c22, C3 = 0x7a5c44, s1 = mv || f.state === 'roll' ? [0, 2, 0, -2][Math.floor((f.p.phase || 0) + t * (f.state === 'roll' ? 14 : 0)) & 3] : 0, paw = f.tele > 0 && (Math.floor(t * 9) & 1), by = 5;
      rect(10 - s1, 0, 12 - s1, by, C2); rect(25 + s1, 0, 27 + s1, by, C2); rect(7 + s1, 0, 9 + s1, by, C1); rect(22 - s1 + (paw ? 2 : 0), paw ? 1 : 0, 24 - s1 + (paw ? 2 : 0), by, C1);
      rect(6, by, 28, by + 10, C1); rect(8, by + 10, 26, by + 12, C1); rect(6, by, 28, by + 1, C2); rect(7, by + 11, 27, by + 13, C2); for (let x = 9; x < 27; x += 2) sp(x, by + 14, C2);      // barrel body, bristled back
      rect(9, by + 3, 24, by + 6, C3);
      const hy = by + (f.tele > 0 || f.state === 'roll' ? 0 : 2); rect(27, hy, 34, hy + 8, C1); rect(34, hy, 38, hy + 4, C3); rect(38, hy + 1, 39, hy + 3, 0x2a2024); rect(28, hy + 8, 30, hy + 10, C2);    // head, snout, ear
      sp(33, hy + 6, 0xd8414f); sp(34, hy + 6, 0x24242a); rect(35, hy + 4, 36, hy + 6, 0xf4efe0); sp(37, hy + 6, 0xf4efe0); sp(37, hy + 7, 0xf4efe0);                                            // eye, tusk
      rect(3, by + 6, 5, by + 7, C2); sp(2, by + 8, C2);
      blit(f, (f.spec.scale || 1) * 1.15, 20, by + 16);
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
  const rew = r => '<span class="rw">' + (r.approval > 0 ? '+' : '') + r.approval + ' approval</span><span class="rw">' + (r.gold > 0 ? '+' : '') + r.gold + ' gold</span><span class="rw">' + (r.renown > 0 ? '+' : '') + r.renown + ' renown</span>';

  function showList() {
    M = null; lesson = null; training = false; A.paused = true; document.title = 'Harrowmark — Matters for the King';
    const rows = missions.map(m => { const r = A.results[m.id], z = AdvZones[m.zone]; return '<a class="row" data-v="' + m.id + '" href="#' + m.id + '"><b>' + esc(m.title) + '</b>' + (r ? '<i class="' + r.outcome + '">' + (r.outcome === 'success' ? 'done' : 'failed') + '</i>' : '') + '<small>' + esc(z.name) + ' · ' + OBJ[m.objective.type] + ' · brought by ' + esc(m.from) + '</small></a>'; }).join('');
    show('<h1>Matters Requiring the King\'s Personal Attention</h1><p class="sub">Kingdom of Harrowmark · as recorded at court in Harrow Keep. Edric III, the Soldier King, prefers to deal with trouble himself. The council has stopped arguing.</p>' + rows +
      '<a class="row yard" data-v="training" href="#training"><b>The drill ground</b><small>Harrow Keep · Ser Bryn Oakes teaches the weapons · ' + A.learned.length + ' of 12 learned</small></a>', true);
    on('.row', v => { location.hash = v; });
  }
  A.open = function (hash) {
    const id = (hash || '').replace(/^#/, '').split('?')[0];
    if (id === 'training') return openYard();
    const m = missions.find(x => x.id === id || (x.alias && x.alias.includes(id))); if (!m) return showList();
    M = m; training = false; lesson = null; A.paused = true; party = party.filter(k => KNIGHTS[k]); document.title = m.title + ' — Harrowmark'; $('title').textContent = m.title;
    hide(); load(AdvZones[m.zone], () => briefCard());
  };
  function load(zone, done) { A.zone = zone; S = null; A.paused = true; api.load(usable(weapon) ? weapon : usable()[0], done); }
  function usable(w) { const list = WEAPONS.filter(id => !A.unlocked || A.unlocked.includes(WNAMES[id])); return w ? list.includes(w) : (list.length ? list : ['moment']); }
  function briefCard() {
    const m = M; show('<h2>' + esc(m.title) + '</h2><p class="sub">Brought before the court by ' + esc(m.from) + '</p><p>' + esc(m.brief) + '</p><p class="obj"><b>' + OBJ[m.objective.type] + '.</b> ' + esc(m.objective.text) + '</p><p class="where">' + esc(A.zone.name) + ' &nbsp; ' + rew(m.reward) + '</p>' +
      '<div class="btns"><button data-v="back">Other matters</button><button class="go" data-v="go">Choose companions</button></div>');
    on('button', v => { if (v === 'back') { location.hash = ''; showList(); } else partyCard(); });
  }
  function partyCard() {
    const draw = () => { const alone = party.length === 0, rn = alone ? Math.ceil(M.reward.renown * 1.5) : M.reward.renown;
      show('<h2>Who rides with the king?</h2><p class="sub">Take up to three of the household knights, or none. A king who goes alone is talked about: <b>half as much renown again</b>.</p>' +
        KORDER.map(id => { const k = KNIGHTS[id], sel = party.includes(id); return '<a class="row knight' + (sel ? ' sel' : '') + '" data-v="' + id + '" href="#"><b><span class="plume" style="background:#' + k.plume.toString(16).padStart(6, '0') + '"></span>' + esc(k.name) + '</b><i>' + (sel ? 'riding' : '') + '</i><small>' + esc(k.role) + '. ' + esc(k.blurb) + '</small></a>'; }).join('') +
        '<p class="where">' + (alone ? 'The king rides alone.' : party.length + ' of 3 chosen.') + ' &nbsp; <span class="rw">+' + rn + ' renown</span></p><div class="btns"><button data-v="back">Back</button><button class="go" data-v="go">Choose a weapon</button></div>');
      on('.knight', v => { const i = party.indexOf(v); if (i >= 0) party.splice(i, 1); else if (party.length < 3) party.push(v); draw(); });
      on('button', v => { if (v === 'back') briefCard(); else weaponCard(); }); };
    draw();
  }
  function weaponCard() {
    const list = usable(); if (!list.includes(weapon)) weapon = list[0];
    const draw = () => { const md = api.MODES[weapon];
      show('<h2>What does he carry?</h2><div class="wgrid">' + list.map(id => '<button class="w' + (id === weapon ? ' on' : '') + '" data-v="' + id + '">' + WNAMES[id] + '</button>').join('') + '</div>' +
        '<p class="obj"><b>' + md.title + '</b></p><ul>' + md.help.slice(0, 3).map(h => '<li>' + h + '</li>').join('') + '</ul>' + (list.length < 12 ? '<p class="sub">Other weapons must be learned on the drill ground first.</p>' : '') +
        '<div class="btns"><button data-v="back">Back</button><button class="go" data-v="go">Ride out</button></div>');
      on('button.w', v => { weapon = v; draw(); }); on('.btns button', v => { if (v === 'back') partyCard(); else begin(); }); };
    draw();
  }
  function begin() { hide(); api.setMode(weapon); $('help').classList.add('min'); A.paused = false; api.say(M.title, M.objective.text, 3200); }
  function resultCard(d) {
    const m = M, win = d.outcome === 'success', G = game();
    const kn = party.length ? party.map(id => KNIGHTS[id].name + (d.knightsDown.includes(id) ? ' (carried home, grumbling)' : '')).join(', ') : 'The king rode alone.';
    show('<h2 class="' + d.outcome + '">' + (win ? 'It is done' : 'The king is carried home') + '</h2><p class="sub">' + esc(m.title) + ' · ' + esc(A.zone.name) + '</p><p>' + esc(win ? m.success : m.failure) + '</p><p class="where">' + rew(d.reward) + '</p><p class="sub">' + esc(kn) + ' · ' + d.weapon + ' · ' + d.kills + ' felled</p>' +
      '<div class="btns"><button data-v="again">Ride again</button><button data-v="list">Other matters</button>' + (G && typeof G.leaveAdventure === 'function' ? '<button class="go" data-v="keep">Back to the keep</button>' : '') + '</div>');
    A.paused = true;
    on('button', v => { if (v === 'again') { api.reset(); A.paused = true; briefCard(); } else if (v === 'keep') notify('leaveAdventure', d); else { location.hash = ''; showList(); } });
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
  function startLesson(id) {
    lesson = { id, need: LESSONS[id].need, broken: 0, passed: false }; weapon = usable(id) ? id : weapon; hide(); api.setMode(id); A.paused = false;
    const md = api.MODES[id], h = $('help'); h.className = ''; h.innerHTML = '<b>' + WNAMES[id] + '</b> <i>(tap to hide)</i><p>' + LESSONS[id].how + '</p><p class="pass">Break ' + lesson.need + ' straw men to pass.</p>';
    hud(); setTimeout(() => { if (lesson && lesson.id === id && S && S.bryn) speak(S.bryn, LESSONS[id].say, 4.5, true); }, 700);
  }

  /* ---------- for tools and for the game shell ---------- */
  A.quick = function (id, opt) {       // skip the cards: Adventure.quick('bandit-camp', { party: ['bryn'], weapon: 'whirl' })
    opt = opt || {}; party = (opt.party || []).filter(k => KNIGHTS[k]); if (opt.weapon) { const w = String(opt.weapon).toLowerCase(), k = WNAMES[opt.weapon] ? opt.weapon : Object.keys(WNAMES).find(k => WNAMES[k].toLowerCase() === w || k.startsWith(w) || WNAMES[k].toLowerCase().startsWith(w)); if (k) weapon = k; else console.warn('Adventure.quick: unknown weapon ' + opt.weapon); }
    return new Promise(res => { if (id === 'training') { M = null; training = true; lesson = null; hide(); load(AdvZones.yard, () => { startLesson(weapon); res(); }); return; }
      M = missions.find(x => x.id === id || (x.alias && x.alias.includes(id))); training = false; lesson = null; hide(); load(AdvZones[M.zone], () => { begin(); res(); }); });
  };
  A.preview = function (zone) { M = null; training = false; lesson = null; hide(); A.paused = true; return new Promise(res => load(AdvZones[zone], res)); };
  A.state = () => ({ mission: M && M.id, zone: A.zone && A.zone.id, phase: S && S.phase, done: S && S.done, paused: A.paused, lesson: lesson && Object.assign({}, lesson), party: party.slice(), weapon, groups: S ? S.groups.map(g => ({ awake: g.awake, alive: g.list.filter(o => o.alive).length })) : [] });
  A.party = () => party; A.setParty = p => { party = p.filter(k => KNIGHTS[k]).slice(0, 3); };
  return A;
})();
