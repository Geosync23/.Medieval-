'use strict';
/*
 * story_rides.js — the plan of the rides (docs/DESIGN.md 21.3 and 21.5; docs/WRITING.md has the stock-take).  Global `Rides`.
 * Plain data and a few helpers.  No rendering, no DOM, no dependencies: load it anywhere, in any order, on any page
 * (king.html for the news and the homecoming, adventure.html for what is said on the way).
 *
 * ONE RIDE FOR EVERY DAY THAT IS NOT A BATTLE DAY (battles: 7, 14, 21, 28).  Each ride has a stated reason and belongs to
 * the main plot (Drossen) or to a named side plot.  Day 1 is the template and is recorded here only: its brief and its
 * homecoming stay where they are (game_phase.js, game_advisor.js), and Rides answers null for it.
 *
 *   Rides.forDay(day)            → the ride, or null on a battle day:
 *        { day, mission, isNew, fallback, outline, title, plot, reason, from, lead, suggests: [names], mounted, len (minutes),
 *          stretches: [words], hate, seen, links: { flags, arcs, scenes, next }, gives: { weapon, how } | null, fixed, optional,
 *          brief: [[who, line, extras]], onTheWay: [[who, line, stretch]], debrief: { won, lost, rode: { name: [[who, line]] } } }
 *        `mission` is an id of adventure.js.  A ride marked isNew is not built yet: `outline` says what to build and
 *        `fallback` is the built mission that stands in until then (Rides.missionFor(day) answers whichever exists).
 *   Rides.brief(day)             → [[who, line, extras], ...] (4 to 8 bubbles) or null.  extras: { loud: true }
 *   Rides.debrief(day, result)   → the same for coming home.  result: { outcome: 'success' | 'failure', party: [ids or names] };
 *                                  a string or a boolean will do.  The party defaults to Squad.picked().  Lines of the ride's
 *                                  `lead` (the knight the story sends) are given to whoever did ride if the lead stayed home.
 *   Rides.onTheWay(day, party)   → [[who, line, stretch]] for those who ride: stretch is start | mid | end | after
 *   Rides.lead(day), Rides.missionFor(day), Rides.dayOf(mission), Rides.all(), Rides.table(), Rides.NEW, Rides.CAST
 *   Rides.SPARE                  the built missions that are not on the calendar, and what becomes of each
 *   Rides.alt(mission)           a ride written in full that has no day of its own (hill-law); Rides.forMission(id) finds either kind
 *   Rides.check()                → problems found in the data (tools/rides-check.js adds the cross-file checks)
 *
 * With Phase (game_phase.js) loaded, Rides registers Phase.brief and Phase.debrief: the first provider to answer wins, and
 * game_stories.js stands back when Rides exists.  With Stories loaded, the speakers are brought to the king (Stories.brief /
 * Stories.debrief play the rows), so the lines are bubbles; without it they are plain lines for GameUI.lines.
 *
 * The written form, one row a line (the same as story_*.js):
 *      `A: The miller from the ford, sire.`          a bubble; short names in WHO below, or a full name
 *      `G!: LOUDER!`                                 loud (Hale Garrick is always loud; `G~:` is the one day he is not)
 *      `> warm | Well done. | Co: I shall deny it.`  one answer of manner and the reply (debriefs only; needs Stories)
 *      `mid| Co: Thirty-one.`                        on the way: the stretch, then the row
 * Bubble rule (section 12): 190 characters at most, and no quotation marks.
 */
const Rides = (function () {
  const WHO = { K: 'The King', E: 'Queen Elinor', T: 'Prince Tam', W: 'Princess Wren', O: 'Dame Ottilie', A: 'Ambrose Thistlewood', F: 'Lord Aldous Finch',
    Ga: 'Ser Humphrey Gault', C: 'Lady Sabine Crowe', An: 'Father Anselm', R: 'Master Lorcan Reed', P: 'Pip', B: 'Ser Bryn Oakes', I: 'Ser Isolde Marrin',
    Wa: 'Ser Wat Dunmore', Co: 'Ser Corwin Hale', H: 'Serjeant Hob Carter', Pk: 'Master Godwin Pike', Br: 'Mistress Hilde Brask', G: 'Hale Garrick',
    D: 'Dunstan Reeve', Wi: 'Wilf', Os: 'Brother Tam Oswin', OH: 'Old Hob', Ann: 'Goodwife Annet', Mil: 'Wat Millward', Pell: 'Osbert Pell', Mar: 'Maren Dowe',
    Bran: 'Thane Brannoc', Ru: 'Ruari', Con: 'Con', Boy: 'A boy from Thornby', Sw: 'A stonecutter\'s wife', Fw: 'The warden of the eastern fens', X: 'party' };
  /* people who are not of the household: how they look when the news brings them to the king (Stories.extra, unless the stories have them already) */
  const CAST = { 'Old Hob': { hat: 1, job: 'shepherd of Harrow Moor' }, 'Goodwife Annet': { fem: true, apron: true, job: 'of Appleby' }, 'Wat Millward': { apron: true, job: 'miller at the ford' },
    'Osbert Pell': { ledger: true, job: 'collector of taxes' }, 'Maren Dowe': { fem: true, job: 'weaver of Fenwick' }, 'Thane Brannoc': { job: 'thane of the Skarn' },
    'Ruari': { child: true, job: 'the thane\'s elder son' }, 'Con': { child: true, job: 'the thane\'s younger son' }, 'A boy from Thornby': { child: true, job: 'who ran all night' },
    'A stonecutter\'s wife': { fem: true, job: 'of Greywall' }, 'The warden of the eastern fens': { hat: 1, job: 'warden' } };
  const KNIGHT = { bryn: 'Ser Bryn Oakes', isolde: 'Ser Isolde Marrin', wat: 'Ser Wat Dunmore', corwin: 'Ser Corwin Hale', hob: 'Serjeant Hob Carter' };
  const BATTLE = { 7: 1, 14: 2, 21: 3, 28: 4 }, AMB = 'Ambrose Thistlewood', GAR = 'Hale Garrick', MAX = 190;
  const full = k => WHO[k] || k;
  const LIST = [], BY = {}, ALT = {};

  /* ---------------- the written form ---------------- */
  function rows(src, id) {
    const out = [];
    for (let row of String(src || '').split('\n')) { row = row.trim(); if (!row) continue;
      if (row[0] === '>') { const f = row.slice(1).split('|').map(q => q.trim()), last = out[out.length - 1]; if (!last) continue; const m = (f[2] || '').match(/^([A-Za-z][A-Za-z' .-]*?)([!~]?):\s*(.*)$/);
        (last.ops = last.ops || []).push({ tone: f[0], t: f[1], who: m ? full(m[1].trim()) : last.who, reply: m ? m[3] : f[2] || '', loud: !!(m && (m[2] === '!' || (full(m[1].trim()) === GAR && m[2] !== '~'))) }); continue; }
      let at = null; const s = row.match(/^(start|mid|end|after)\s*\|\s*(.*)$/); if (s) { at = s[1]; row = s[2]; }
      const m = row.match(/^([A-Za-z][A-Za-z' .-]*?)([!~]?):\s*(.*)$/); if (!m) { if (typeof console !== 'undefined') console.warn('Rides: cannot read a row of ' + id + ': ' + row); continue; }
      const who = full(m[1].trim()), r = { who, text: m[3], loud: m[2] === '!' || (who === GAR && m[2] !== '~') }; if (at) r.at = at; out.push(r); }
    return out;
  }
  const pair = r => r.loud ? [r.who, r.text, { loud: true }] : [r.who, r.text];
  function ride(o) {
    const id = 'ride' + o.day;
    const r = { day: o.day, mission: o.mission, isNew: !!o.isNew, fallback: o.fallback || null, outline: o.outline || null, title: o.title, plot: o.plot, reason: o.reason, from: o.from,
      alt: !!o.alt, lead: o.lead || null, suggests: o.suggests || (o.lead ? [o.lead] : []), mounted: !!o.mounted, len: o.len, stretches: o.stretches || [], hate: o.hate || null, seen: o.seen || null,
      links: Object.assign({ flags: [], arcs: [], scenes: [], next: null }, o.links), gives: o.gives || null, fixed: !!o.fixed, optional: !!o.optional,
      rows: { brief: rows(o.brief, id), way: rows(o.way, id), won: rows(o.won, id), lost: rows(o.lost, id), rode: {} } };
    for (const k in o.rode || {}) r.rows.rode[KNIGHT[k] || full(k)] = rows(o.rode[k], id);
    r.brief = r.rows.brief.map(pair); r.onTheWay = r.rows.way.map(w => [w.who, w.text, w.at || 'mid']);
    r.debrief = { won: r.rows.won.map(pair), lost: r.rows.lost.map(pair), rode: {} }; for (const k in r.rows.rode) r.debrief.rode[k] = r.rows.rode[k].map(pair);
    if (o.alt) ALT[r.mission] = r; else { LIST.push(r); BY[r.day] = r; } return r;
  }

  /* =====================================================================================================================
   * WEEK ONE.  A gentle start, then the first shadow: people come home counted.  It builds to the East Meadow (day 7).
   * ===================================================================================================================== */

  ride({ day: 1, mission: 'orchard-boar', title: 'Pigs in the orchard at Appleby', fixed: true, plot: 'the king\'s first day up', from: 'Goodwife Annet of Appleby, by way of Ambrose',
    reason: 'Wild pigs are eating the Appleby windfalls, and Appleby\'s apples are the keep\'s cider and half the town\'s winter. A king is mostly small matters, attended to.',
    lead: 'Ser Bryn Oakes', mounted: false, len: 5, stretches: ['the orchard gate', 'the old sow'], links: { flags: ['met_family'], arcs: ['garrick', 'bryn'], next: 19 },
    // the first day does not change: these are the lines game_phase.js already speaks, kept here so the plan is whole
    brief: `
      A: Appleby, sire. Goodwife Annet's orchard has pigs in it: wild ones, with tusks, and a temper about the windfalls.
      A: Appleby's apples are our cider and half the town's winter. A small matter. A king is mostly small matters, attended to.
      A: Ser Bryn rides with you, and you will be home for supper. He has promised me, and I have it in writing.` });

  ride({ day: 2, mission: 'wrens-fever', title: 'Feverwort for the Princess', plot: 'family: Wren\'s fever', from: 'Master Reed, physician',
    reason: 'Wren has the river fever and the willow bark has not held. White feverwort breaks it, picked and steeped the same day, and it grows only by the Broken Watch on Harrow Moor. Nobody rides faster than a father.',
    lead: 'Ser Wat Dunmore', mounted: false, len: 5, stretches: ['the moor road', 'the stones by the Broken Watch', 'the wolves at the edge of the fire'],
    links: { flags: ['wren_fever', 'r_fever'], arcs: ['wren', 'elinor', 'wells'], scenes: ['sickroom', 'wren_remedy'], next: 3 },
    brief: `
      R: The willow bark has not held, Your Grace. She is hot as a hearthstone and cross as a goose. The cross part I like.
      R: One thing breaks the river fever. White feverwort, picked and steeped the same day.
      A: It grows by the Broken Watch, sire. High moor, two hours each way. I have packed the saddlebag. Twice.
      E: Go, Edric. I will sit with her. Nobody rides faster than a father.
      Wa: I have saddled both horses, sire. I asked nobody. I hope that was right.
      G: A fortnight in bed and off up a moor! Take the greatsword, sire, and take it SLOWLY!`,
    way: `
      start| Wa: Master Reed drew me the flower, sire. It looks like a small white hat. I have been looking at hats all morning.
      mid| Wa: There is a fire up at the tower, sire. Somebody is home. Wolves do not light fires. I am fairly sure.
      end| Wa: I will carry the bag inside my shield arm, sire. It bruises. The flower, I mean. Not me.`,
    won: `
      R: Good. Good. That is the right flower, and nobody has sat on it. Give me a quarter hour and a kettle.
      Wa: Old Hob lit his fire for us, sire. The wolves sat down at the edge of the light to think about it.
      A: Then we owe a shepherd a kindness, sire. I have written it down, which means it will be paid.
      E: She asked for you. Then she asked whether you took the grey horse. She is not as ill as she was.
      R: Take it up to her yourself, Your Grace. It works better carried by a father. That is not medicine. It is true anyway.`,
    lost: `
      A: The moor beat us today, sire. Ser Wat goes back at first light, and Old Hob is picking by lantern. She will have her flower.
      R: Sit, Your Grace. You are three days out of the same bed. I have one patient upstairs and I will not have two.` });

  ride({ day: 3, mission: 'fold-wolves', title: 'Wolves in the fold', plot: 'main: the first shadow (people come home counted)', from: 'Old Hob, shepherd of Harrow Moor, who walked down with his dog',
    reason: 'Old Hob\'s fire kept the wolves off the king last night; now they are in Hob\'s fold. The debt is a day old and written down. And drovers have come over the tops with numbers chalked on their backs.',
    lead: 'Ser Corwin Hale', mounted: true, len: 5, stretches: ['the sheep track', 'the old watchtower: the drovers at Hob\'s fire', 'the pack at dusk'],
    hate: 'At Hob\'s fire sit three drovers with a number chalked between their shoulders and a tin tag in the ear of every beast. Drossen\'s clerks counted them on Harrowmark\'s own road and wrote down the name of every child at each farm. Nobody has washed the chalk off: they were told it would be checked.',
    seen: 'Three drovers at Hob\'s fire, each with a number chalked between the shoulders, and afraid to wash it off.',
    gives: { weapon: 'bow', how: 'Ser Corwin strings it for him: five arrows, and he is to pick them up.' },
    links: { flags: ['wren_well'], arcs: ['corwin', 'garrick', 'drovers'], scenes: ['feverbreaks'], next: 4 },
    brief: `
      A: A visitor at the gate, sire. Old Hob, off Harrow Moor. He has walked down with a dog and has not once sat.
      OH: Wolves, sir. King. They come at dusk now, since the fire. I asked the reeve for two men and a dog. I have the dog.
      A: His fire kept them off you and Ser Wat last night, sire. I did say it was written down.
      OH: And there's drovers come over the tops this morning with chalk on their backs. Numbers. They won't say who wrote them.
      Co: Numbers on men. I should like to see that. I have strung you a bow, sire. Five arrows. Pick them up after.
      G: The BOW! Good! Draw from the back, sire, not the arm! The arm has been in bed!`,
    way: `
      start| Co: Wolves, sire. They do not parley and they do not write letters. I find I respect that.
      mid| OH: That's them drovers, sir. Turn round, lad. Show the king your back.
      mid| Co: Thirty-one. Somebody has chalked a man like a wool bale. I have lost my joke, sire. It will come back.
      end| Co: Four, and the big one makes five. I am counting wolves, sire. Only wolves. It is restful.`,
    won: `
      Co: Six wolves, sire, and I only needed to shoot at four. Hob counted his ewes twice and got it right once.
      A: And the drovers, sire?
      Co: Numbered. Chalk between the shoulders, a tin tag in every ewe's ear, and their children's names taken down. Polite, they said.
      A: Drossen's clerks, on our own road. They count a thing before they take it. I have seen the forms.
      E: Children's names. What does a clerk want with a drover's children's names?
      > kind | Nothing good. Send Hob a ham. | A: Entered, sire. One ham, to a shepherd. The best line I have written this week.
      > stern | I mean to find out. | Co: Then I shall keep the bow strung, sire. I have a feeling about this month.
      G: Never mind clerks! How did the bow pull, sire? Show me the arm! ...That is an arm. I have seen worse on a statue.`,
    lost: `
      Co: The pack had the better of the dusk, sire. Hob has his ewes in the tower with the door barred. We go back with more daylight.
      A: Sit down, sire. You have been out of bed three days. The wolves have never had a fever.`,
    rode: { wat: `Wa: I stood in the gate of the fold, sire. The wolves looked at me and went round. Then they met you.`,
      bryn: `B: Wolves. A serjeant and six men would have done it. I say so for the record, sire. It was neatly done.` } });

  ride({ day: 4, mission: 'ford-toll', title: 'The men at the ford', plot: 'main: the clans are driven', from: 'Wat Millward, miller at the ford',
    reason: 'Skarn clansmen sit at Miller\'s Ford taking a sack in five. The keep\'s bread and the Host\'s are ground at that mill. They are not raiding: they are finding out what Harrowmark will stand for, and somebody in grey has asked them to.',
    lead: 'Ser Bryn Oakes', suggests: ['Ser Bryn Oakes', 'Ser Wat Dunmore'], mounted: false, len: 6, stretches: ['the mill lane', 'the bank: the pile of fifth sacks', 'the ford: Torvald Half-Hand'],
    hate: 'The fifth sacks are stacked apart under a tally stick with Drossen\'s seal. The Skarn are not keeping the flour: it goes east, and every sack buys two boys in a Tally House their bread. Their chief says so, and then looks at the hills like a man who has said too much.',
    seen: 'A neat pile of flour sacks under a grey tally stick with Drossen\'s seal: the toll is being collected for somebody else.',
    gives: { weapon: 'hammer', how: 'A war hammer on a thong, from the forge.' },
    links: { flags: ['refugees_in'], arcs: ['bryn', 'garrick', 'drovers'], scenes: ['supper4'], next: 6 },
    brief: `
      A: The miller from the ford, sire. Wat Millward. He is dusty and he is furious, in that order.
      Mil: Hill men, Your Grace. Skarn. Sat down at my ford like it was a wedding. A sack in every five, and they call it a custom!
      A: The keep's bread is ground at that mill, sire. So is the Host's. A fifth of it is now going up a hill.
      B: They are not raiding. Raiders do not sit. Somebody has told them to see what we will stand for.
      Mil: And they count it, sire! Hill men, counting! With a stick with a seal on it!
      Wa: I will come, sire. The miller is also called Wat. I have asked him to stop, and he will not.
      G: Hammer for you today, sire! On a thong! Throw it, fetch it, throw it again! Like a dog, but angrier!`,
    way: `
      start| B: Undyed wool, no hurry, no sentries. They want to be found, sire. I dislike people who want to be found.
      mid| Wa: Those sacks are in a separate pile, sire. With a grey stick on top. It is a very tidy pile for hill men.
      end| B: Drossen's seal on a tally stick, in a Skarn hand. So that is who the fifth sack is for.`,
    won: `
      B: The ford is open. They took their dead up the hill and, the miller notes, one sack.
      A: One sack I can forgive, sire. What was the stick?
      B: A tally stick. Drossen's seal. Every fifth sack was to go east. Their chief said it buys two boys their bread.
      E: Two boys. Whose?
      B: He would not say. He said ask the thane. Then he looked at the hills like a man who had said too much.
      > shrewd | Somebody is holding something of theirs. | A: That is my sum too, sire. I shall want that stick on my desk.
      > soldierly | They fought like men who would rather be home. | B: They did, sire. I have fought beside worse. I did not enjoy today.
      G: And the hammer, sire? Did she come back to the hand? She always comes back! I balanced her on my own thumb!`,
    lost: `
      B: They held the ford, sire. Hill men stand well in water. We go back tomorrow with the serjeant, and I shall say I told you so on the way.
      A: The miller is at the gate again, sire. I have given him ale. It has not made him quieter.`,
    rode: { wat: `Wa: I stood in the ford, sire. The water went round me. So did the hill men, after the first two.`,
      isolde: `I: They did not want to be there, sire. I can tell. I always want to be there. It is quite a different face.`,
      corwin: `Co: I counted the sacks, sire. Forty in the fifth pile. Somebody has been eating our bread for a fortnight.` } });

  ride({ day: 5, mission: 'tally-at-thornby', title: 'The Tally comes to Thornby', plot: 'main: the wards of the Tally', from: 'A boy from Thornby, who ran all night; and Maren Dowe, who was a day late for her own',
    reason: 'Men in grey have counted the children of Thornby, nine miles inside Harrowmark, and have three of them by the well to go east as wards. It is what happened to Maren Dowe\'s two. This time the king can be there before the cart leaves.',
    lead: 'Ser Isolde Marrin', suggests: ['Ser Isolde Marrin', 'Ser Bryn Oakes'], mounted: false, len: 6, stretches: ['the lane into Thornby', 'the well: three children and a clerk', 'the guard of the Tally'],
    hate: 'Three children stand by the well with lead tags on cords round their necks. A clerk is reading them their numbers so that they will know them by heart, and offers each mother a receipt. His book has every child of the village in it: name, number, and a column headed Disposal.',
    seen: 'Three children by the well with lead tags on cords, and a clerk reading them their numbers so they will learn them.',
    links: { flags: ['refugees_in', 'tally_known'], arcs: ['isolde', 'maren', 'league'], scenes: ['reed5'], next: 11 },
    brief: `
      A: Sire. A boy at the gate. He has run from Thornby in the night and will not drink till he has told you.
      Boy: Men in grey, King. With a book. They counted the houses, and then they counted us.
      Boy: They've got Nell and the two Carters by the well. They're to go east. The clerk says it's for their schooling.
      Mar: That is what he said to me. A kind voice, and a tag on a cord. Go now, Your Grace. I was a day late.
      A: Thornby is ours, sire. Nine miles inside the stones. This is not happening in somebody else's country any more.
      I: I am saddled. I was saddled before he finished. Sire, please.
      G: Go on, sire! And when you find that clerk, hit him once from Hale Garrick! With the flat! He can keep his teeth, I am not a monster!`,
    way: `
      start| I: I was nine when they came to Fenwick, sire. They were polite then too. Can we go faster?
      mid| I: There. By the well. Tags on cords, like geese for market. Do not let me go first, sire. No. Let me.
      mid| X: He is reading them their numbers, sire. Over and over. So they will know them by heart.
      end| I: He offered the mother a receipt, sire. A receipt. I should like that written down somewhere he cannot file it.`,
    won: `
      I: Three children in their own beds tonight, sire. The smallest bit a serjeant. I have never been so proud of a stranger.
      A: And the clerk?
      I: Ran. Left his book in the road. Nobody in Thornby would pick it up. I did. Every child in the village is in it.
      A: May I, sire? ...Names on the left. Numbers on the right. And a column headed Disposal.
      E: Read it out, Ambrose.
      A: It says where each is to be sent, ma'am. And the mother's conduct. Good, or otherwise.
      Mar: Tib is two thousand two hundred and eight. Annot is nine. Now you have seen the book they are in.
      > kind | We will find them, Mistress Dowe. By name. | Mar: I ask only to be heard, Your Grace. You have heard. That is more than the last king I asked.
      > stern | I have seen it. I will not forget it. | Mar: No. I do not think you will. I shall be at the gate in the morning, the same.
      G: I have a mind to melt something! Sire, say the word and I melt something!`,
    lost: `
      I: They got two of them onto the cart, sire. We kept one. One. I am going back, with or without leave.
      A: With leave, Ser Isolde, and with the serjeant's men. Sire, you bled for it. Nobody in Thornby will say the king did not come.`,
    rode: { bryn: `B: A clerk, two pikes and two shields to take three children. They brought a guard, sire. They knew it was theft.`,
      wat: `Wa: The smallest one asked if I was a house, sire. I said no. She stood behind me anyway. It was sensible.`,
      corwin: `Co: The clerk had a very good pen, sire. I have it. I do not know why I took it. I did not want him to have it.` } });

  ride({ day: 6, mission: 'night-watch', title: 'The Broken Watch', plot: 'main: the clans come down (the eve of the East Meadow)', from: 'Ser Bryn Oakes, who would rather the other man were not the king',
    reason: 'The clans are off the Greywall and mean to cross Harrow Moor under the fog and be among the farms by dark. The Host is a day away. Two men and a lit fire at the Broken Watch can hold the neck of the moor until the garrison comes up.',
    lead: 'Ser Bryn Oakes', mounted: true, len: 7, stretches: ['the moor in fog', 'the fire at the Broken Watch', 'three rushes', 'the garrison, late'],
    hate: 'Behind the clansmen walk two grey serjeants with whistles and a list. When a hill man hangs back, the whistle goes. The list has a clan name on each line and beside it another name and a number: kin, held somewhere. The Skarn are not raiding. They are being driven.',
    seen: 'Two men in grey behind the Skarn line with whistles and a list: when a clansman hangs back, they blow.',
    gives: { weapon: 'moment', how: 'Ser Isolde\'s trick: no blade, only speed.' },
    links: { flags: ['clans_coming', 'spy_watched'], arcs: ['bryn'], scenes: ['wall6'], next: 8 },
    brief: `
      B: Sire. The clans are down off the Greywall. They mean to cross the moor under this fog and be among the farms by dark.
      A: The Host is a day off at Camp Hollin, sire. The garrison can be on the moor in three hours. Not before.
      B: Two men and a lit fire at the Broken Watch can hold the neck of the moor till then. I have chosen myself.
      B: I would rather the other man were not the king. I have said so. It is written down.
      E: You were in bed five days ago.
      A: Hob's farms, sire, and Thornby behind them. If the fire goes out, they are in the lanes by supper.
      G: And look at him now! Momentum, sire! No blade, just legs! Ser Isolde's trick, and I have greased your boots for it!`,
    way: `
      start| B: Light the fire first, sire. Then stand where it cannot see your eyes. You taught me that. In Estre.
      mid| B: Listen. Whistles, behind their line. Hill men do not march to whistles.
      mid| B: Two in grey at the back, with a list. When a man hangs back, they blow. These people are being driven, sire.
      end| B: There is Hob Carter with the garrison, forty minutes late and very sorry. Done properly, sire. I shall not say it twice.`,
    won: `
      B: Held. Two men, one fire, a great deal of trampled heather. The garrison has the moor now.
      H: Sorry about the forty minutes, Your Grace. There was a bog. It was not on Ser Bryn's map. I have mentioned it to the bog.
      B: There were men in grey behind them, sire. With whistles and a list. Any clansman who hung back, they blew.
      A: A list of what, Ser Bryn?
      B: Names. I took it off one. Hill names, and beside each another name, and a number. Kin, sire. Held somewhere.
      E: They are not coming because they want to. They are coming because someone has their children.
      > soldierly | Then tomorrow we beat them gently. | B: I do not know how that is done, sire. I shall watch you and learn.
      > fair | I will not hate a man for that. I will stop him. | E: Good. Hate the clerk with the whistle. There will be time.
      A: They will come again tomorrow, sire, with all of it. To the east meadow. I have counted our arrows. Twice.
      G: Then they come to a gate I hung myself! Eat something, sire! Sleep! Tomorrow I want you LOUD!`,
    lost: `
      B: We lost the tower, sire. The garrison caught them in the lanes instead. Two barns, no farms. It cost more than it should.
      A: You held long enough for Hob's people to get behind a door, sire. That is not nothing. Tomorrow, the gate.` });

  /* =====================================================================================================================
   * WEEK TWO.  What the first battle cost, who is paying for the war, and what is rolling up the south road.
   * It builds to the Engines (day 14).
   * ===================================================================================================================== */

  ride({ day: 8, mission: 'wool-cart', title: 'Twelve bales to Underwall', plot: 'side plot: the wool road (the old king\'s soldiers)', from: 'The Weavers\' Guild; and Dickon Marsh, carter, who left one thing out in court',
    reason: 'Eleven men were buried this morning, and Ser Humphrey has the bill. The season\'s first wool pays it, and it must come through Hart\'s Hollow, where forty of the old king\'s soldiers, turned off without their pay, take a bale in six. The day after burying his own soldiers, the king goes to see what became of his brother\'s.',
    lead: 'Serjeant Hob Carter', suggests: ['Serjeant Hob Carter', 'Ser Wat Dunmore'], mounted: true, len: 7, stretches: ['the guild\'s cart at the town end', 'Hart\'s Hollow: the palisade', 'the tall one with the bad ear'],
    hate: 'A man in grey came to the Hollow a week ago and offered the forty eight crowns a head, on a printed form, to keep the wool road shut. They sent him away. Their serjeant kept the form: he says he was done by one king\'s paper already and wanted to see what the next one looked like.',
    seen: 'A printed Drossen form offering eight crowns a head to keep the wool road shut. The old soldiers kept it, and refused it.',
    gives: { weapon: 'hook', how: 'A boarding hook from the Saltmere wars, out of the undercroft.' },
    links: { flags: ['sons_promised', 'squire_cael'], arcs: ['woolroad', 'rf_hob', 'squire'], scenes: ['alys8'], next: 9 },
    brief: `
      Ga: Eleven burials, sire, and four hundred and twelve crowns. I have the bill. The wool pays it, if the wool arrives.
      A: Twelve bales, sire, the first of the season, through Hart's Hollow. Carts have a way of coming out of the Hollow lighter than they went in.
      H: It's old Host men in there, Your Grace. Third company. Turned off two years back with no pay and no paper. I served with half of them.
      A: The carter told the court about them on the fourth day, sire. I do not think he told the court everything.
      H: They take a bale in six and keep a count. I'd sooner you met them than hanged them. Yesterday I buried eleven like them.
      Wa: The carter has asked that the escort not be the talkative kind, sire. I have said I am not. He seemed pleased.
      G: Chain hook, sire, out of the undercroft! And if you see a tall one with a bad ear, that is Jory Marsh! He owes me for a buckle!`,
    way: `
      start| H: Third company held the bridge at Estre, Your Grace. Then the old king cut the companies. They walked home. Some never got further than the Hollow.
      mid| Wa: The carter has not said a word in a mile, sire. Neither have I. We are getting on very well.
      mid| H: Palisade. Proper one. Dug in like a marching camp. That's Jory's work. I taught him that ditch.
      end| H: He's standing in the road, Your Grace. To attention. He's not going to run. He never learned how.`,
    won: `
      H: Twelve bales in, twelve bales out, Your Grace. And the tall one with the bad ear walked back behind the cart. By himself. Would not be tied.
      Ga: Twelve bales. Then the eleven are paid for. I ask that it be recorded that I did not enjoy saying that.
      A: The serjeant brought a paper home, sire. He has been holding it by the corner.
      H: Drossen's. A man in grey offered the forty of them eight crowns a head to keep our road shut. Printed form. Jory kept it and sent him off.
      H: He said he'd been done by one king's paper already. He wanted to see what the next one looked like.
      E: They were robbing us, and they would not be bought to do it properly.
      > fair | They were owed, and not paid. I mean to look at that. | A: I have the old pay rolls, sire. I kept them. I rather hoped somebody would ask.
      > wry | Eight crowns a head. We cannot match that. | Ga: We cannot, sire. I checked. I was appalled at how quickly I checked.
      Wa: The carter said the king was all right, sire. For company. I think that is very high, from him.
      G: And my BUCKLE? ...He remembers? He will pay? HA! Jory Marsh! I always said there was an honest man under that ear!`,
    lost: `
      H: They held the Hollow, Your Grace. Course they did. I taught them. Eight bales came through. Jory sent four back himself, after. With a note.
      A: The note says he took what was owed and not a bale more, sire. I have never been robbed by a man who showed his working.`,
    rode: { wat: `Wa: A man swung at me, sire, and then said sorry, serjeant. I am not a serjeant. I think it was habit. I said that is all right.`,
      bryn: `B: Good ditch. Good stakes. Sentries posted and relieved. They are the best company in the kingdom and nobody is paying them. I disapprove.`,
      corwin: `Co: Thirty-one bales in two years. They kept a tally, sire. On a stick. I looked at it for some time. I know the feeling.`,
      isolde: `I: One of them saluted me, sire. Me! Nobody salutes me. Ser Bryn says it is because I do not stand still long enough.` } });

  ride({ alt: true, day: 8, mission: 'skarn-bargain', title: 'Hill-law', plot: 'main: the clans (the thane\'s sons)', from: 'Garran Stonehand of the Upper Sept, by a messenger nine years old; Thane Brannoc, at the gate, explains it',
    reason: 'The Upper Sept is still camped on the moor after yesterday. Its chief never wanted to come down, and offers hill-law: chief against chief, and the loser\'s people go home. It is the one bargain the clans keep without a clerk, and it spares four hundred men who are not the king.',
    lead: 'Ser Wat Dunmore', mounted: true, len: 5, stretches: ['the ride up, both sides watching', 'the ring of stones: Garran Stonehand'],
    hate: 'Garran, beaten and laughing, shows the king a wooden tag on a thong: his daughter\'s boy, with a number, and the name spelled wrong. He asked the clerk to change it. It could not be changed: it had been entered.',
    seen: 'A wooden tag on a hill chief\'s neck: his grandson\'s number, and the boy\'s name spelled wrong, because it was entered that way.',
    links: { flags: ['sons_promised', 'squire_cael'], arcs: ['squire'], scenes: ['alys8', 'skarnboy11'], next: 15 },
    brief: `
      A: Two callers, sire. A boy of nine walked in off the moor with a stick. There is a challenge cut in it. He would not give it to anyone shorter than a king.
      Bran: Garran Stonehand. Upper Sept. He did not want to come down. He offers hill-law.
      A: The thane uses about ten words a day, sire. I shall spend some of mine. Chief against chief. The loser's people go home.
      Bran: No clerk. No paper. Kept.
      B: Single combat with a hill chief, the day after a battle. I disapprove. It also spares four hundred men. I disapprove of that less.
      Wa: I will stand witness, sire. I am told I only have to stand. I am good at it.
      E: Give the child a honey cake before he walks back. And Edric. Win.
      G: A DUEL! Take the flail, sire! Nothing says good morning like a ball on a chain!`,
    way: `
      start| Wa: The boy ate the cake in four bites, sire. Then he said it was noted. He is nine.
      mid| Wa: They are all sitting down to watch, sire. Both sides. It is quite friendly. Nobody has told the chiefs.
      after| Wa: He is laughing, sire. On his back, laughing. I think you have made a friend. He is a very large friend.`,
    won: `
      Wa: Garran yielded, sire, and laughed, and took the whole Upper Sept back up the hill. As sworn.
      Bran: He will keep it. So will I remember it.
      A: He showed the king something, Ser Wat. What was it?
      Wa: A wooden tag, on a thong. His daughter's boy. A number, and the name spelled wrong. They would not change it. It was entered.
      E: So every chief on that hill has a child in a ledger.
      Bran: Mine has two. Ruari. Con. Con is nine.
      > kind | Then I will fetch them, Thane. Both. | Bran: Said before witnesses. ...Good.
      > shrewd | And if your sons came home, the passes? | Bran: Open. To you. Shut, to grey.
      A: Then we know what the clans cost, sire, and who is paying. I should like to stop him paying it.
      G: And the flail? Did she sing? ...Do not tell me yet. Sit. Tell me slowly. I want to enjoy it.`,
    lost: `
      Wa: Garran put the king down, sire. Sire. I mean, he put you down. Then he helped you up and said tomorrow.
      A: Hill-law allows a second day if the first was fair, sire. The thane says it was fair. Rest the shoulder.`,
    rode: { bryn: `B: I watched from the stones. He dropped his left shoulder twice and you let him live. That was policy. I approve of policy.`,
      corwin: `Co: I wintered with the Upper Sept, sire. Garran taught me to swear. I waved. He waved. Then you hit him.` } });

  ride({ day: 9, mission: 'tax-chest', title: 'Pell\'s strongbox', plot: 'side plot: Pell\'s ledger (the wards bought back)', from: 'Osbert Pell, collector of taxes; and Ser Humphrey Gault, who says unopened three times',
    reason: 'Yesterday has to be paid for, and a quarter\'s taxes went to ground in the Old Workings in Pell\'s stolen strongbox, with a second ledger locked in beside them. Whoever opens that box first will know where the missing money went. It had better be the king.',
    lead: 'Ser Corwin Hale', suggests: ['Ser Corwin Hale', 'Serjeant Hob Carter'], mounted: false, len: 7, stretches: ['the adit', 'the gallery: smugglers', 'the tomb: the strongbox'],
    hate: 'Under the coin are forty-one printed receipts from the Tally House at Fenwick: one child, sound, eleven crowns, stamped paid. Drossen sells its hostages back to anyone who asks on the right form. Pell has been asking every quarter, with the king\'s taxes, and entering it as road repairs.',
    seen: 'Forty-one printed receipts in the strongbox: one child, sound, eleven crowns, paid.',
    links: { flags: ['ward_fund'], arcs: ['corwin', 'pell'], scenes: ['anselm9'], next: 24 },
    brief: `
      Ga: Yesterday cost four hundred and twelve crowns, sire. I have the bill. I ask that the word bill be recorded.
      Pell: And the quarter's taxes are in a hole in the ground, Your Grace. My strongbox was taken on the mill road. Smugglers. The Old Workings.
      Ga: There is a second ledger locked in with it. I should like it back. Unopened, by preference.
      A: Ser Humphrey has said unopened three times this morning, sire. He has never said anything three times.
      Pell: I would rather the king opened it than anybody. I say that plainly. I have my reasons and they are in the box.
      Co: A hole in the ground full of thieves and tax. Sire, you do take me to the nicest places.
      G: Mind your HEAD down there, sire! The roof is low and you are not! I have padded the helmet!`,
    way: `
      start| Co: Smugglers keep their stock on an old king's tomb, they say. Dry, level, and nobody argues with the landlord.
      mid| Co: That is Pell's box. Iron-bound, three locks, sat on like an egg. Somebody thinks it is worth more than the coin.
      end| Co: Open it here, sire. I will look at the wall. I am very interested in this wall.
      end| X: Receipts, sire. Dozens. Printed. One child, sound. Paid.`,
    won: `
      Pell: You opened it. Good. Then you know, and I can stop lying awake.
      Ga: Know what, Master Pell?
      A: Forty-one receipts, Ser Humphrey. From the Tally House at Fenwick. One child, sound, eleven crowns. Stamped paid.
      Pell: They sell them back, Your Grace. If you ask on the right form. I have been asking every quarter, with your taxes. I entered it as road repairs.
      Ga: Eleven crowns. For a child. ...I ask that both halves of that sentence be recorded.
      E: Forty-one children are home because the tax collector cooked the books.
      > wry | Master Pell, you are a thief. Carry on. | Pell: Thank you, Your Grace. I shall need a larger road.
      > fair | You should have told me. I would have said yes. | Pell: I could not be sure, Your Grace. I am sure now. That is worth the box.
      Pell: I am a very good tax collector, ma'am. Nobody looks at a ledger that balances.
      G: Somebody buy that man a drink! No! I will! PELL! You dry little hero!`,
    lost: `
      Co: They still have the box, sire, and now they know we want it. I got a look at the locks. Give me a day.
      A: Master Pell has asked twice whether anybody opened it, sire. He looked relieved, and then ashamed of it.`,
    rode: { bryn: `B: Low roof, bad air, one way out. I disapproved of all of it. The box was worth it. I shall not say so again.`,
      wat: `Wa: I carried the box, sire. It is heavy for its size. Master Pell says that is the paper. I did not know paper was heavy.`,
      hob: `H: I can't read, Your Grace, but I can count. Forty-one of them papers. I counted them twice on the road. Felt like carrying people.` } });

  ride({ day: 10, mission: 'saltmere-ford', title: 'Sea-green at the ford', plot: 'main: Saltmere is hired', from: 'Ser Corwin Hale, who counted them',
    reason: 'A hired Saltmere crossbow company has taken Miller\'s Ford in the rain. Nothing reaches the keep from the south while they hold it, somebody is paying them, and it is not us. They are also learning the ground for something heavy.',
    lead: 'Ser Corwin Hale', suggests: ['Ser Corwin Hale', 'Ser Wat Dunmore'], mounted: false, len: 8, stretches: ['the mill lane in the rain', 'the bank: pickets', 'the ford: Captain Merrow', 'the ruts going north'],
    hate: 'The captain\'s purse is full of new Drossen crowns, and with it a contract: a day rate, a rate for each wagon brought through, and a bonus for each obstruction removed. The mill is listed as an obstruction. Nobody hated the miller. He was a line in a schedule.',
    seen: 'A purse of new Drossen coin and a schedule of rates, with the miller\'s mill listed as an obstruction.',
    gives: { weapon: 'pots', how: 'Clay pots of pitch. Master Gault has itemised each one.' },
    links: { flags: ['salt_shamed'], arcs: ['corwin'], scenes: ['kemp10'], next: 12 },
    brief: `
      Co: Forty-two, sire. Sea-green coats, crossbows, at Miller's Ford since the rain started. I counted twice. It was wet both times.
      A: Saltmere men. Duchess Ilse's hired companies. Master Kemp was in my office yesterday, reading our books with great sympathy.
      Co: Somebody is paying them, and it is not us. We could not afford them. I asked Ser Humphrey and he laughed. It was horrible.
      A: While they hold the ford nothing comes up from the south, sire. Salt. Nails. The miller. He is at the gate again.
      Co: A crossbow takes a slow count of twelve to span. I suggest we arrive on seven.
      Wa: I will carry the big shield, sire. It is raining bolts there. I do not mind rain.
      G: Fire pots, sire! Clay and pitch! Ser Humphrey has itemised every one, so throw them where he can SEE!`,
    way: `
      start| Co: One. Two. Three... now, sire. They are all looking at their feet.
      mid| Co: Look at the road, sire. Ruts a hand deep, going north. Crossbowmen do not weigh that much.
      end| Co: Their captain's purse. Every coin struck in Drossen. And a paper. Rates of pay. So much a day, so much a wagon.`,
    won: `
      Co: The ford is ours and the miller is grinding. The captain's purse is on the table, sire. Bite one.
      Ga: Drossen crowns. New ones. Sixty. That is more than I pay the garrison in a quarter.
      A: And the paper, Ser Corwin?
      Co: A contract. A day rate, a rate per wagon brought through, and a bonus for each obstruction removed. The mill is listed as an obstruction.
      E: They did not hate the miller. He was a line in a schedule.
      > wry | Tell the miller he is an obstruction. He will be proud. | A: He has asked for it in writing, sire. He means to hang it over the door.
      > shrewd | What do they pay per wagon, and for what wagons? | Co: Eight crowns. And that is the right question, sire. I do not like the answer.
      Co: Ruts a hand deep, going north. Something very heavy went by on wheels, under canvas. I did not see what.
      A: I can guess what, sire. I would rather Ser Corwin went and looked.
      G: Did the pots burn? Did they go WHUMP? ...Good. That is the noise. That is the correct noise.`,
    lost: `
      Co: They span faster than I counted, sire. My fault. I said seven. It was five.
      A: The ford is still shut. The miller has moved into the gatehouse. Master Pike is being civil to him, which cannot last.`,
    rode: { wat: `Wa: I have eleven bolts in the shield, sire. I counted them for Ser Corwin. He said thank you. He has never said that.`,
      bryn: `B: Hired men. They fight to the price and not a penny over. I prefer them to zealots. I do not prefer them much.`,
      isolde: `I: I got across first, sire. I know you saw. I know Ser Bryn saw. He is pretending he did not.` } });

  ride({ day: 11, mission: 'thornby-burning', title: 'Thornby burning', plot: 'main: the wards of the Tally (Thornby, second time)', from: 'The beacon at Thornby, seen from the east tower by Serjeant Hob Carter',
    reason: 'Thornby hid its children after the king came. A village that cannot be counted is struck from the ledger, and what is struck from the ledger is burned. The grey men are back with torches, there are four houses, and the beacon is lit.',
    lead: 'Ser Isolde Marrin', suggests: ['Ser Isolde Marrin', 'Ser Wat Dunmore', 'Ser Bryn Oakes'], mounted: false, len: 8, stretches: ['the road, smoke ahead', 'the east end: the first roof', 'the green: torchmen in order', 'the well: buckets'],
    hate: 'The torchmen work to a list, east to west. Their serjeant has a paper for each roof, signed before it is lit, and reads the notice aloud to an empty street first. There is a space on each form for remarks. He has left it blank four times. They are not angry. It is a chore.',
    seen: 'A serjeant reading a notice to an empty street, then lighting the thatch. A signed paper for each roof.',
    links: { flags: ['tally_known'], arcs: ['isolde', 'wren'], scenes: ['skarnboy11'], next: 26 },
    brief: `
      H: Beacon, Your Grace! Thornby way. I saw it from the east tower and ran. I do not run, as a rule.
      A: Thornby has lit that beacon once in forty years, sire. For a barn. This is not a barn.
      I: They hid their children after we came. In the lofts, in the kilns. The Tally does not forgive a wrong count.
      A: I have the clerk's book, sire. There is a rule at the front. A village that cannot be counted is struck out. What is struck out is burned.
      I: Four houses and a well. They will do it in order. They do everything in order.
      Wa: I will bring buckets, sire. And the shield. I can carry four buckets and the shield.
      G: Ride, sire! I will have the forge hot for whatever comes back bent! GO!`,
    way: `
      start| I: Smoke. One roof so far. They start at the east end and work west. It is in the book.
      mid| Wa: That man is reading to an empty street, sire. He has a paper. Now he is lighting the thatch. He read it first.
      mid| I: They are not even angry. Look at them. It is a chore.
      end| Wa: The fire is out, sire. I have used all four buckets and a horse trough. The horse was understanding.`,
    won: `
      I: Thornby stands. Soot on every wall, the well half empty, and the whole village in the road to watch you ride off.
      Wa: A serjeant had a paper for each roof, sire. Signed before he lit it. I took the papers. He was upset about the papers.
      A: May I? ...One dwelling, thatched, struck. One dwelling, thatched, struck. Countersigned. There is a space for remarks.
      E: What did he put under remarks?
      A: Nothing, ma'am. Four times. There was nothing he thought worth remarking.
      W: That is the worst part. He could have written sorry. There was room.
      > kind | You are right, Wren. There was room. | W: I shall write it in for him. In the margin. Somebody ought to.
      > stern | Keep those papers. They are evidence. | A: Filed, sire. Under a heading I have not used before. I have called it Reasons.
      G: Give me those papers. No. Give them to Brask, she needs kindling. NO. Keep them, sire. Keep them and show people.`,
    lost: `
      I: Two houses gone, sire. Two standing. Nobody dead. They are sleeping in the church and they say come back, the same as before.
      A: They are asking for timber, not pity, sire. I have sent both.`,
    rode: { bryn: `B: They burned by the book and they retreated by the book. I have never wanted so much to tear up a book.`,
      corwin: `Co: I shot the torch out of one man's hand, sire. He looked at his hand. Then he reached for his form, to enter it.`,
      hob: `H: I've a cousin in Thornby, Your Grace. Her roof's the one that's left. She says the king's got soot on him and it suits.` } });

  ride({ day: 12, mission: 'burn-the-engines', isNew: true, fallback: 'hollow-ambush', title: 'Two of six', plot: 'main: the engines', from: 'Ser Corwin Hale, who followed the ruts, and has for once no remark',
    reason: 'Six siege engines are parked hub to hub in Hart\'s Hollow on Saltmere wagons, two days from the walls at an ox\'s pace. Every one burned on the road tonight is one fewer over the nursery. Ser Corwin can burn some. He would like the king\'s fire pots, and the king.',
    lead: 'Ser Corwin Hale', suggests: ['Ser Corwin Hale', 'Ser Isolde Marrin'], mounted: false, len: 10, stretches: ['the south road: Saltmere pickets', 'the wagon park: six engines under canvas', 'the engineer\'s tent', 'out by the stream, with the camp awake'],
    hate: 'On the engineer\'s table is a range table: Harrow Keep, drawn very nicely, every tower lettered and every distance paced. One window in the north range, second floor, has a small cross beside it and one word: nursery. Nobody outside the walls knows which window that is.',
    seen: 'The engineer\'s drawing of Harrow Keep, with one window marked by a small cross and the word nursery.',
    gives: { weapon: 'drum', how: 'A drum, of all things: the Host fights in time with it.' },
    links: { flags: ['engines_burnt'], arcs: ['corwin', 'ada'], scenes: ['council12', 'corwin14'], next: 13 },
    outline: { id: 'burn-the-engines', title: 'Two of Six', zone: 'hollow', sky: 'dusk', fac: 'salt', objective: 'burn: set two of the six engines alight (stand by an engine with Fire pots carried, about three seconds each), take the range table from the tent, and get out',
      weapons: 'Fire pots must be carried (the brief hands them over); the War drum is given at the gate',
      stretches: ['1. The south road into the Hollow: wheel ruts to follow, two Saltmere pickets (xbow x2, bandit x2) who can be passed quietly or cleared.',
        '2. The wagon park: six stone-throwers under canvas, hub to hub, crews asleep under the wagons (shield x2, xbow x3 wake when the first engine burns). Burning the second wakes the whole camp: a horn, torches coming on along the tree line.',
        '3. The engineer\'s tent, lit from inside: the captain, Master-Engineer of the League (champion, grey coat, no helmet, fights with a measuring rod shod in iron), with pike x2 and shield x2. He tries to save his drawings before he fights. The range table is the thing to fetch.',
        '4. Out by the stream: a short run with the camp forming up behind (xbow volleys on a count the player can hear); the party calls the count. Ends at the ford stones.'],
      enemies: 'Saltmere crossbows and shields (existing salt units), Drossen pikes round the tent, one captain', captain: 'The Master-Engineer of the League (unnamed: he signs with a number)',
      setPieces: ['the canvas going up: the Hollow lit orange, the remaining four engines throwing long shadows', 'Corwin, who jokes in every other ride, says nothing until the tent', 'the range table opened on a barrel: the keep drawn to scale, the cross, the word'],
      success: 'Two engines burned on their wagons. Four will reach the walls. The range table is on the council table, face up.', failure: 'One engine burned. Five will reach the walls. The king was carried out along the stream.' },
    brief: `
      Co: Sire. I followed the ruts.
      A: He has been gone since yesterday noon and has made no remark of any kind, sire. I am alarmed.
      Co: Siege engines. Six, under canvas, on Saltmere wagons, in Hart's Hollow tonight. Stone-throwers. Big ones.
      B: Two days from our walls at an ox's pace. Then they throw until something falls down.
      Co: They are parked hub to hub and the crews are asleep. I can burn some. Not all. I would like the king's pots, and the king.
      E: Every one you burn is one less over my children's heads. Go.
      G: PITCH, sire! I have doubled the pots! And a drum, for coming home! I want to hear you from the forge!`,
    way: `
      start| Co: No jokes tonight, sire. I looked for one. There is a throwing arm in there as long as the chapel.
      mid| I: Six. Hub to hub. Oh, they have made it easy. Sire, may I be first? I will be quiet. I can be quiet.
      mid| Co: That is two alight. The crews are awake. We are leaving, sire. Sire. We are LEAVING.
      end| Co: I took this off the engineer's table. It is a drawing of our keep. Look where the cross is.`,
    won: `
      Co: Two burnt of six, sire. The other four will be here the day after tomorrow. I am sorry. I counted the pots wrong.
      B: Two fewer is two fewer. It was well done. I shall deny saying so.
      A: You brought something back, Ser Corwin.
      Co: The engineer's range table. Harrow Keep, drawn very nicely. Every tower lettered. Every distance paced.
      Co: And one window. North range, second floor. A small cross, and a word beside it.
      E: What word?
      Co: Nursery, ma'am.
      > stern | Who told them which window? | A: Nobody outside these walls knows it, sire. Nobody. I shall think about that. Not aloud.
      > kind | Elinor. They will not touch that window. | E: No. They will not. Because the children will not be behind it. But thank you.
      G: Then I am putting iron on that window TONIGHT! Shutters! Bars! Brask, bring soup, I shall be up a ladder!`,
    lost: `
      Co: One. I burnt one, sire, and then they were all awake. Five engines are coming. I have no remark.
      A: One fewer, Ser Corwin. Enter it as one. Sire, the Queen is moving the children's beds to the inner wall.`,
    rode: { isolde: `I: I lit the second one, sire. I was quiet. I was so quiet. Then it went up and I may have cheered. Only once.`,
      bryn: `B: A raid by night on a guarded park, with three people. I disapproved of every yard of it. I would do it again tomorrow.`,
      wat: `Wa: I held the lane while it burned, sire. It was warm. A man asked me to move. I did not move.` } });

  ride({ day: 13, mission: 'quarry-brands', title: 'The branding iron', plot: 'main: the brand', from: 'A stonecutter\'s wife, at the postern gate; and Lady Crowe, who knows rather exactly how hot they heat it',
    reason: 'The League has runaways penned in Greywall Quarry, on Harrowmark\'s ground, and an iron in the brazier: three strokes and a bar, so that any clerk may return mislaid property. The engines come tomorrow and nobody can be spared; the iron is heating now, and the king will not have it used on his ground while he sits and counts arrows.',
    lead: 'Ser Bryn Oakes', suggests: ['Ser Bryn Oakes', 'Ser Isolde Marrin', 'Serjeant Hob Carter'], mounted: false, len: 9, stretches: ['the cart ramp', 'the cutting: the pen', 'the brazier: the Marker', 'the quarry pool'],
    hate: 'The Marker wears an apron and keeps a book: each brand is entered with the date, the clerk\'s name and the heat of the iron. He measures the hand first with a little rule, so that the mark will be in proportion. The first in the pen is a girl. There is a spare iron, in a fitted box.',
    seen: 'A man in an apron measuring a girl\'s hand with a little rule, with the iron heating behind him.',
    links: { flags: ['runaways_kept', 'children_stay'], arcs: ['bryn', 'garrick', 'brand'], scenes: ['isolde13'], next: 24 },
    brief: `
      A: A woman at the postern, sire. A stonecutter's wife from Greywall. She came by the back because she thinks the front is watched.
      Sw: Grey men in the quarry, lord. They have folk penned in the cutting, the ones that ran. And a brazier lit since noon.
      Sw: There is an iron in it. My man saw the end. Three strokes and a bar.
      C: Then you have until it is the colour of a cherry, Your Grace. They are particular. They do not use it cold, and they do not use it white.
      A: You are very exact about it, my lady.
      C: One hears things, Master Thistlewood. That is my office.
      B: The engines come tomorrow and I cannot spare a man. Greywall Quarry is ours all the same. I can spare myself.
      G: Bring me that iron, sire. I do not care how. Bring it HERE. I want it on MY anvil.`,
    way: `
      start| B: One way in, down the cart ramp. I disapprove of it. We are using it anyway.
      mid| X: The brazier, sire. And a man in an apron, with a book. He is writing down the heat.
      mid| I: There is a girl at the front of the pen. He has a little rule. He is measuring her hand. Sire. NOW.
      end| B: The iron is in the pool, sire. Well thrown. There is a spare, in a fitted box. They bring a spare. Of course they do.`,
    won: `
      B: Three people walked out of that quarry with clean hands. The man who held the iron did not walk out.
      I: He had a book, sire. Every mark entered. The date, the name of the clerk, and how hot the iron was.
      C: And the hand measured first. So that the mark is in proportion. Yes. That is how it is done.
      A: You know a great deal about it, my lady.
      C: I know a great deal about most things, Master Thistlewood. I am asked about very few of them.
      > kind | Three people have clean hands tonight. That is the sum. | B: It is, sire. I counted. I do not usually enjoy counting.
      > shrewd | Lady Crowe. One day you will tell me how you know. | C: One day, Your Grace. Not this one. You have engines to think of.
      B: The king put their iron in the quarry pool. There was a spare, in a fitted box. I brought the spare.
      G: Give it here. ...Three strokes and a bar. Neat work. Good iron. I HATE it. Sire, what do you want made?
      E: Something useful, Master Garrick. Something a child could hold.
      G~: ...I will think on it. I do not think quietly, as a rule. I will try.`,
    lost: `
      B: They marked one before we were through the gate, sire. A man of forty. He thanked us for coming. I cannot get that out of my head.
      C: Then go back tomorrow, Your Grace. They will heat it again at noon. They are punctual.`,
    rode: { isolde: `I: The girl would not let go of my hand all the way up the ramp, sire. The unmarked one. I let her hold the other as well.`,
      hob: `H: I broke the pen gate, Your Grace. With my shoulder. I am told there was a latch. I did not look for a latch.`,
      wat: `Wa: I stood between the man and the girl, sire. He asked me to step aside. He said please. I did not.`,
      corwin: `Co: I took his little rule, sire. I have snapped it. I have never snapped another man's tools before. It was very satisfying.` } });

  /* =====================================================================================================================
   * WEEK THREE.  Harrowmark will march.  Allies are weighed, the Prince rides, and every ride shows what is waiting in
   * the Fen.  It builds to Fenwick (day 21).
   * ===================================================================================================================== */

  ride({ day: 15, mission: 'thanes-hunt', title: 'The Thane\'s hunt', plot: 'main: the clans (the passes for the march)', from: 'Thane Brannoc, by custom; and Lord Finch, who says the custom is older than the border',
    reason: 'To march on Fenwick the Host must pass under the Greywall, and Brannoc holds the passes. A hunt is how the hills take the measure of a man without anybody having to say so. He has two sons in the Tally House and is deciding whether this is the king to send for them.',
    lead: 'Ser Corwin Hale', mounted: true, len: 8, stretches: ['first light in Hart\'s Hollow', 'the long stalk', 'the great stag'],
    hate: 'The thane carries a letter from Con, who is nine. It says he is well and conducts himself. It is in a clerk\'s hand and signed with a number. Con cannot write. The thane says one thing about it: Con would have told him about the food.',
    seen: 'A letter from a boy of nine, in a clerk\'s hand, signed with a number.',
    gives: { weapon: 'leap', how: 'The Skarn maul, learned in the hills.' },
    links: { flags: ['hunt_accepted', 'marching'], arcs: ['corwin', 'garrick'], scenes: ['elinor15'], next: 22 },
    brief: `
      F: Thane Brannoc hunts at first light, Your Grace, and has asked that you ride with him. The custom is older than the border.
      A: By asked, Lord Finch means he pointed at you and then at a horse, sire.
      Co: I wintered in those hills as a boy. A hunt is how they weigh a man. Nobody says anything. It is all in the saying nothing.
      A: We march on Fenwick within the week, sire, under his passes. He can stand aside, or come, or shut them.
      Bran: Stag. Hart's Hollow. Three hunts, no kill. Come.
      E: Ride clean, Edric. He has two sons in that house at Fenwick. He is deciding whether you are the man to send for them.
      G: Leap maul, sire! Skarn-made! Jump and bring it down! He will know it, it is his grandfather's pattern!`,
    way: `
      start| Co: Do not talk to him, sire. Do not talk to me either. Ride as if you had nowhere to be.
      mid| Bran: Con. Nine. This came.
      mid| Co: It is a letter from his boy, sire. In a clerk's hand. Signed with a number. The boy cannot write.
      after| Bran: Clean.
      after| Co: That is a speech, sire. From him that is a long speech with a toast after.`,
    won: `
      Co: He looked at the stag, and then at you, and said clean. I have known hill men wait a lifetime for clean.
      F: Then the passes are open, Your Grace. I confess I did not think a deer could do the work of a treaty.
      A: He showed you a letter, sire. Ser Corwin read it over his arm.
      Co: From the younger boy. Con. It says he is well and conducts himself. A clerk wrote it. It is signed two thousand and something.
      Co: The thane said one thing about it. He said Con would have told him about the food.
      E: A boy of nine, and they will not even let him complain about his dinner.
      > kind | He shall complain about ours. I will see to it. | E: Brask will be honoured. She has been short of critics.
      > soldierly | Then we go and get him. Finch, the passes are open. | F: I have argued against this for forty years, Your Grace. I find I have run out.
      A: Fenwick, sire. I have begun the loading tables. I find I am in a hurry, and I am never in a hurry.
      G: The MAUL, sire! Did the old man see it? ...He nodded? HE NODDED! Brask! The thane NODDED at my maul!`,
    lost: `
      Co: The stag made fools of a fourth hunt, sire. The thane said nothing. That is not the good kind of nothing.
      A: He rides again tomorrow, and has left a horse saddled for you, sire. I take that as a second chance. Hill men do not give thirds.`,
    rode: { bryn: `B: I rode at the back and disapproved of the stag. It was too clever. I do not hold with clever in an animal.`,
      isolde: `I: I did not say one word the whole hunt, sire. Not one. Ask Ser Corwin. It nearly killed me.`,
      wat: `Wa: The thane looked at me for a long time, sire. Then he said big. I said yes. I think we are friends.` } });

  ride({ day: 16, mission: 'princes-first-ride', title: 'The Prince\'s first ride', plot: 'family: Tam (and what he finds in the road)', from: 'Prince Tam, at breakfast, at length; and the Queen, who gave leave, on conditions',
    reason: 'Tam is eleven, and one day the Host will be his. Before it marches he should see his father\'s country from a saddle once, before he sees it from a wall. The orchard road to Appleby is as safe as anywhere in Harrowmark. Ser Wat is at his stirrup.',
    lead: 'Ser Wat Dunmore', mounted: true, len: 8, stretches: ['the orchard road, at Merrylegs\' pace', 'Appleby: apples, and pigs again', 'three hungry men in grey'],
    hate: 'Tam picks a lead tag on a cord out of the road: a number, and no name. He asks why a child would have a number. Later, three grey stragglers from the engines are stealing apples, thin and frightened, and he asks whether it is allowed to feel sorry for them.',
    seen: 'A child\'s lead tag in the road, a number on a cord, picked up by the Prince.',
    links: { flags: ['tam_rode'], arcs: ['tam', 'dunstan', 'elinor'], scenes: ['varrow16'], next: 23 },
    brief: `
      T: Sir. I have a list of reasons. One, I am eleven. Two, Merrylegs needs the exercise. Three, Ser Wat says I sit well. Four...
      E: He has nineteen. I have heard them. I have given leave, on conditions. Appleby and back. Ser Wat at his stirrup. Home by supper.
      A: The orchard road is as safe as anywhere in Harrowmark, sire. Goodwife Annet has promised apples. The pigs have promised nothing.
      Wa: I have polished the big shield, sire. The Prince can see his face in it. He has been checking.
      D: Merrylegs is twenty-two, Your Grace, and has never hurried in her life. I would trust her with a basket of eggs. Or a prince.
      E: He should see it from a saddle before he sees it from a wall. But bring him back with all his fingers.
      G: A wooden sword for the Prince! OAK! I made it heavy so the real one feels light! Hit something with it, lad! Not Ser Wat!`,
    way: `
      start| T: Is this the pace, sir? Is this how fast you went to the wars? ...Merrylegs says this is the pace.
      mid| T: Sir, what is this? It was in the road. It is lead, on a cord. It has a number on it and no name.
      mid| Wa: It is a tag, my Prince. Somebody small took it off and dropped it. I think that was a good day for them.
      end| T: Those men are in grey. They are stealing apples. Sir, they look hungry. Are we allowed to feel sorry for them?
      after| Wa: The Prince has a notch in his sword, sire. He did it on a pig. The pig is well. The Prince is very well.`,
    won: `
      T: I rode all the way! And there were pigs! And I hit one! And three men in grey ran away from Ser Wat! And I have a NOTCH!
      E: All ten fingers. Thank you, Ser Wat.
      Wa: He sat well, ma'am. He fell off once. He said it was a dismount. I have entered it as a dismount.
      T: Sir. I found a tag in the road. A number on a cord. Ser Wat says a child took it off. Why would a child have a number?
      A: Because somebody could not be troubled to learn a name, my Prince. It is the laziest wicked thing I know.
      > kind | So we learn names, Tam. It is most of the job. | T: I am going to learn everybody's. All the grooms. All the Host. I shall make a list.
      > wry | You already have nineteen reasons. Add a twentieth. | T: Twenty. People have names. ...That should have been number one, sir.
      E: He will, too.
      G: A NOTCH! Let me see! ...That is a good notch. That is a pig-notch. I shall not sand it out. Wear it, lad!`,
    lost: `
      Wa: The Prince is whole, sire. You are not, quite. He helped carry you. He was very brave, and he cried afterwards, which is correct.
      E: Both of you. Up to Master Reed. I will have my say when you are bandaged, and it will be short.`,
    rode: { bryn: `B: The Prince asked me forty questions on the road. I answered thirty-nine. The fortieth was about my age.`,
      isolde: `I: I showed him how to take a ditch, sire. A small ditch. The Queen need not hear about the ditch.`,
      corwin: `Co: He counted the apple trees. All of them. Out loud. Sire, he is going to be worse than me.` } });

  ride({ day: 17, mission: 'fen-column', title: 'The Fen road', plot: 'main: the Fen March (those who chose Harrowmark)', from: 'The warden of the eastern fens, by a rider on a spent horse',
    reason: 'Border families are walking west along the fen causeway with what they can carry, and a League patrol stands across the dyke to turn them round. They are choosing Harrowmark with their feet. Somebody should be at the end of the walk.',
    lead: 'Ser Isolde Marrin', suggests: ['Ser Isolde Marrin', 'Ser Bryn Oakes', 'Ser Wat Dunmore'], mounted: true, len: 10, stretches: ['the causeway in mist', 'the column, stopped', 'the dyke: the patrol and its list', 'the walk out, the slowest first'],
    hate: 'The patrol strikes nobody. Its officer stands on the dyke and reads names from a list: children in the Tally House. A family hears its own child\'s name and stops walking. He is holding fifty people with a piece of paper. An old woman shows her hand: three strokes and a bar. She ran once, at sixty.',
    seen: 'A grey officer on the dyke reading children\'s names from a list, and each family stopping as its own is read.',
    gives: { weapon: 'horde', how: 'The lads\' own blades: he walks, they cut.' },
    links: { flags: ['runaways_kept', 'standard_returned'], arcs: ['isolde', 'brask', 'maren'], scenes: ['butter17'], next: 25 },
    brief: `
      A: A rider from the fens, sire. The warden's own. His horse is done, and so is he.
      Fw: Families, Your Grace. Forty, fifty souls on the causeway, walking west with their pots on their backs. Fen folk. Ours, once.
      Fw: There is a grey patrol on the dyke ahead of them. They mean to turn the whole column round and walk it home.
      I: Those are my people. I mean, sire, those were my mother's neighbours. I mean I am coming.
      A: They are choosing us, sire, with their feet, and it is a long wet walk. I think somebody should be at the end of it.
      B: A causeway is one cart wide. Whoever stands on it owns it. I would like it to be us.
      G: Horde, sire! Take the lads' blades, they come when you call! Go and fetch those people their SUPPER!`,
    way: `
      start| I: Mist. Good. I learned to walk in this. Follow my horse, sire, and do not trust anything green.
      mid| I: Why have they stopped? Nobody is touching them. Sire, why have they all stopped?
      mid| B: He is reading names. From a list. Every family he names stands still. They have kin in that house, sire.
      end| I: Forty-one. I counted them off the dyke. One old woman would not take my arm. She showed me her hand instead.`,
    won: `
      I: Forty-one, sire. Off the causeway and through the gate. The warden counted them out loud, twice, because he liked the sound.
      B: The patrol never drew on them. It did not need to. Its officer stood on the dyke and read names off a list.
      A: Whose names, Ser Bryn?
      B: Children's. In the Tally House. A family hears its own child's name and stops walking. He held fifty people with a piece of paper.
      I: There was a grandmother. Three strokes and a bar on her hand. She said she ran once, at sixty. She said it was worth it.
      E: Bring her to my table tonight. All of them. Brask?
      > kind | Sit the grandmother by me. | Br: By the king! Right! She gets the good chair, and I want her opinion of the soup!
      > wry | Brask, can you feed a causeway? | Br: I have fed three kings, sire! A causeway is only wider!
      Br: Forty-one! Already peeling! Tobin! MORE ONIONS!
      G: And I will find them forty-one spoons if I have to BEAT them out of horseshoes!`,
    lost: `
      I: They turned half the column, sire. Nineteen came through. I am sorry. I am so sorry. I went too early.
      B: Nineteen is nineteen. Sit down, Ser Isolde. Nobody goes back out tonight. That is an order, and I will sit on you.`,
    rode: { wat: `Wa: I carried two children and a hen, sire. The hen was the difficult one. She had views.`,
      corwin: `Co: I stopped counting grey coats and counted the ones who came through. Forty-one. It is a better number.`,
      hob: `H: I gave my cloak to a lad on the dyke, Your Grace. He asked what I wanted for it. Nothing, I said. He didn't know what to do with that.` } });

  ride({ day: 18, mission: 'cold-beacon', title: 'The cold beacon', plot: 'main: the march (the keep left with forty men)', from: 'Ser Bryn Oakes, captain of the guard',
    reason: 'When the Host marches on Fenwick the keep is left with forty men, the Queen and three children. The beacon on the Greywall is how forty men call seven hundred back, and it has been cold for forty years. Drossen\'s scouts are below it. It must be proved before anybody marches, and the pass cleared.',
    lead: 'Ser Bryn Oakes', suggests: ['Ser Bryn Oakes', 'Serjeant Hob Carter'], mounted: false, len: 10, stretches: ['the goat path', 'the rope bridge: scouts', 'the beacon top: light it', 'hold beside the fire until Hollin answers'],
    hate: 'The scouts\' officer carries a survey of Underwall: every house numbered, and beside each number the count of children under twelve. Tanners\' Row, eleven. Wall Lane, nine. The keep, three. The town is already entered, for afterwards.',
    seen: 'A survey of Underwall with every house numbered, and beside each the number of children under twelve. The keep: three.',
    links: { flags: ['crowe_trusted', 'crowe_cipher', 'marching'], arcs: ['bryn', 'elinor', 'rf_hob', 'league'], scenes: ['ilse18'], next: 19 },
    brief: `
      B: When we march on Fenwick, sire, this keep is held by forty men. And the Queen. And three children.
      A: If anything comes at the wall while we are gone, a rider takes a day to fetch us back. A beacon takes as long as it takes to look up.
      B: The old beacon on the Greywall. Cold forty years. I will not march until I have seen it burn and seen the Host answer it.
      C: There are Drossen scouts below the pass. I read it in their own cipher this morning. It is a pleasure to say so with my glove off.
      H: I can carry the oil, Your Grace. And I know the goat path. My mother's people kept goats up there. Bad-tempered goats.
      G: Then light it PROPER, sire! Oil at the bottom, not the top! And come down the same way you went up!`,
    way: `
      start| H: Goat path, Your Grace. Mind the third bend. A goat pushed my uncle off it. On purpose, he always said.
      mid| B: Scouts. Black and red, by the bridge. They are not here to fight. They are here to write things down.
      mid| B: It is lit. Now they all know where we are. Back to back, sire, and do not be clever.
      end| H: There! Hollin's answered! See it? That little spark south! Seven hundred men just looked up from their supper!`,
    won: `
      B: Lit, held, and answered. Camp Hollin's beacon showed inside the hour. It works. Forty men can call seven hundred.
      H: And the pass is clear, Your Grace. Me and the lads can keep that fire laid. Dry wood, oil at the bottom. I listened.
      A: Ser Bryn took a satchel off their officer, sire. I have been through it. I wish I had not.
      A: It is a survey of Underwall. Every house numbered. And beside each number, a figure. Children under twelve.
      E: They have counted the town. For afterwards. For when we have lost.
      A: Tanners' Row, eleven. Wall Lane, nine. The keep, three. They have us down as three, ma'am.
      T: Am I one of the three?
      > kind | You are. And they will not have a single one. | T: I know, sir. I was only checking they could count.
      > soldierly | You are. So stand your watch with your mother tomorrow. | T: Yes, sir. I have my sword. It is wooden. It is quite hard.
      G: Not while I have an anvil! Three! I will give them three! Three hammers, and I will name them after the children!`,
    lost: `
      B: We lit it and lost the top, sire. It burned a quarter hour. Hollin did not answer. I will not march on that.
      A: Then we try again at first light, sire, with the serjeant's whole watch. The march can wait a morning. The children cannot.`,
    rode: { hob: `H: First time that beacon's burned since my granddad's day, Your Grace. I shall tell my mother I lit it. You lit it. I shall tell her anyway.`,
      corwin: `Co: I shot four scouts, sire, and I did not count them. I notice that I did not. I am not sure what to do about it.`,
      isolde: `I: I ran the bridge, sire. The whole bridge. It swings. Nobody told me it swings. It was WONDERFUL.`,
      wat: `Wa: I stood at the bottom of the path, sire. Nobody came up it. Several tried. It is a narrow path and I am not.` } });

  ride({ day: 19, mission: 'granary', title: 'The granary at Appleby', plot: 'main: the granaries (bread for the march)', from: 'Goodwife Annet of Appleby, on a plough horse, by lantern',
    reason: 'The whole vale\'s harvest is in the barn at Appleby, and the Host\'s bread for the march on Fenwick with it. The League has ruled that grain it cannot count shall not be eaten, and its torchmen are in the orchard. If the barn burns, the vale is hungry by midwinter.',
    lead: 'Ser Wat Dunmore', suggests: ['Ser Wat Dunmore', 'Ser Corwin Hale', 'Serjeant Hob Carter'], mounted: false, len: 10, stretches: ['the orchard by lantern', 'the barn door: the notice', 'three waves of torchmen', 'the east end'],
    hate: 'A printed notice is nailed to the barn door, with a gap and Appleby written in the gap: unlisted grain, to prevent hoarding. Yesterday they came with rods to measure it; Annet would not open. The serjeant has thirty more blank notices in his satchel: every granary between here and the sea.',
    seen: 'A printed notice nailed to the barn door, with Appleby written into the blank, and a satchel of thirty more.',
    gives: { weapon: 'bat', how: 'The siege engineer\'s toy.' },
    links: { flags: ['marching', 'aurenne_asked'], arcs: ['brask'], scenes: ['maud19'], next: 20 },
    brief: `
      A: Goodwife Annet of Appleby, sire. You will remember the pigs. She has come on a plough horse, with a lantern.
      Ann: It's the barn, King. The big one. The whole vale's corn is in it, ours and Thornby's and the moor farms'. There's grey men in my orchard with torches.
      Ann: They came yesterday with rods to measure it. I would not open. So today they've nailed a paper to my door instead.
      A: Unlisted grain, sire. I know the form. What they cannot count, nobody is to eat. They call it preventing hoarding.
      Ga: The Host's bread for Fenwick is in that barn. Six weeks of it. I ask that the figure be recorded, and then I ask that somebody RIDE.
      Wa: I will stand in the barn door, sire. It is a big door. I have looked at it before. I am about the right size.
      G: Launcher, sire! The siege engineer's toy! Knock them clean out of the orchard and into NEXT WEEK!`,
    way: `
      start| Co: First we saved her apples from pigs, sire. Now her corn from clerks. I preferred the pigs. They did not nail up notices.
      mid| Wa: There is a paper on the door, sire. Printed. With a gap, and Appleby written in the gap. They have a pile of them.
      mid| Co: Torches at the east end. They are lighting them from one another, in a line. Even the arson is in order.
      end| Wa: The door held, sire. I am the door. The door is a little singed.`,
    won: `
      Wa: The barn stands, sire. I stood in the door. Some of them tried to go through me. That is not a way.
      Co: Twelve torchmen, two with measuring rods, and a serjeant with a satchel of printed notices. Blank ones. For the next barns.
      A: How many blanks, Ser Corwin?
      Co: Thirty. I counted. I am back to counting paper, sire. It is an improvement on the alternative.
      Ga: Thirty barns. That is every granary between here and the sea. They meant to starve the vale by the form.
      E: My aunt arrives within the hour, with forty lances and an appetite. I should like to show her one of those notices at supper.
      > shrewd | Show her. Then ask her for nothing. Let her offer. | E: You are learning my family, Edric. It has only taken eleven years.
      > wry | Put it under her bread. | E: I shall. She is deaf on the right when it suits her. I will read it into the left.
      Br: Goodwife Annet sent a loaf, sire! With your name on in dough! It has come out like a small dog! I am serving it ANYWAY!
      G: Ha! The Dog Loaf! Cut me the tail!`,
    lost: `
      Wa: Half the barn, sire. I could only be one door. There was a second door. Nobody told me about the second door.
      Ga: Three weeks of bread instead of six. I shall redo the tables. I ask that nobody speak to me until I have.`,
    rode: { hob: `H: My dad farmed the next vale, Your Grace. A barn like that is a year of a man. I hit the torchmen harder than was called for.`,
      bryn: `B: Arson with a form. I have seen armies burn grain in a rage. I had not seen it done with a satchel.`,
      isolde: `I: I chased two of them right through the orchard, sire. One ran into a tree. I did not even have to do anything.` } });

  ride({ day: 20, mission: 'back-to-back', title: 'Back to back', plot: 'main: the road to Fenwick (Ser Isolde\'s week)', from: 'Dunstan Reeve: her mare came home alone, with a cut rein',
    reason: 'Ser Isolde asked for the van and rode out alone after a grey patrol that was pacing the road to Fenwick. She was seen, and has lit a fire in Hart\'s Hollow so that the garrison can find her. So can everyone else. She is the only knight who knows the streets of Fenwick, and the king is nearer than the garrison.',
    lead: 'Ser Bryn Oakes', suggests: ['Ser Bryn Oakes', 'Ser Corwin Hale'], mounted: false, len: 11, stretches: ['the Hollow at dusk', 'the fire: Ser Isolde, cornered', 'four rushes, back to back', 'the garrison'],
    hate: 'In the satchel Isolde took are orders for the warden of the Tally House at Fenwick: in the event of an approach by Harrowmark, the wards are to be moved east in lots of twenty, youngest first, as being the most portable.',
    seen: 'Orders for the Tally House: if Harrowmark approaches, move the wards east in lots of twenty, youngest first, as the most portable.',
    links: { flags: ['marching', 'assassin_kept'], arcs: ['isolde', 'bryn', 'garrick'], scenes: ['lady20'], next: 22 },
    brief: `
      D: Your Grace. Ser Isolde's mare came in a quarter hour since. Alone. Lathered, and a cut rein.
      B: She asked for the van yesterday. I told her the van does not ride out by itself before breakfast. She heard the first half.
      A: She was following a grey patrol, sire. The gate serjeant saw her go. They were pacing out our road to Fenwick.
      H: Smoke in Hart's Hollow, Your Grace. One fire, lit quick. That's a here-I-am fire. She's telling us where.
      B: She is telling everybody where. The garrison is an hour from the Hollow. You are twenty minutes.
      E: She is the only one of you who knows the streets of Fenwick. And she is twenty-three. Fetch her home.
      G: That girl owes me for three lances and a helmet! Bring her back, sire, I want to SHOUT at her!`,
    way: `
      start| B: When we find her I shall be calm, sire. I have been practising the face.
      mid| I: Sire! Oh, good. I have done something slightly stupid. There are rather a lot of them. Shall we stand back to back?
      mid| I: I got their satchel, though! That is why they are so cross!
      end| B: Ser Isolde. You are alive. I am furious. In that order.`,
    won: `
      B: Two people, one fire, and a remarkable number of grey cloaks. The garrison arrived in time to carry them.
      I: I am sorry, sire. Truly. For nearly a whole minute. But look. Look what was in their satchel.
      A: Orders. For the warden of the Tally House at Fenwick. In the event of an approach by Harrowmark...
      A: ...the wards are to be moved east. In lots of twenty. Youngest first, as being the most portable.
      E: Portable.
      I: My mother is in that town, ma'am. And four hundred children who are about to become luggage.
      > soldierly | Then we do not approach. We arrive. | B: Tomorrow, early, from the side they have not paced. She knows the side.
      > stern | Isolde. Never alone again. Now: is there a way in? | I: Never, sire. Mostly never. And yes. There is a way nobody else knows.
      I: The dyke lane, sire. Past the blue door. That is my mother's door.
      G: ISOLDE! Three lances! A helmet! ...Come here. You daft brave girl. I have ground your sword. Go and SLEEP.`,
    lost: `
      B: We have her, sire. And you, on a hurdle. The satchel she took is safe. She has not stopped apologising, and I have not stopped letting her.
      A: Master Reed says tomorrow you may ride and may not gallop, sire. I have told the horse.`,
    rode: { corwin: `Co: I shot from the tree line, sire. I counted the two of you instead of the enemy. Two. It stayed two. I was very pleased.`,
      wat: `Wa: I came as fast as I could, sire. That is not fast. I arrived for the last part. I was a wall for the last part.`,
      hob: `H: She'd lit that fire with one flint and a wet glove, Your Grace. I'd have her in the garrison tomorrow. She'd hate it.` } });

  /* =====================================================================================================================
   * WEEK FOUR.  The children come home, and the last of the machine is taken apart: the pass, the ledger, the rope,
   * the village that would not leave, the ford.  It builds to Vane's Gate (day 28).
   * ===================================================================================================================== */

  ride({ day: 22, mission: 'snow-on-greywall', title: 'Snow on Greywall', plot: 'main: the clans (a promise kept)', from: 'Ruari and Con, out of the third cart; and the drovers of the Rest',
    reason: 'The thane\'s sons came out of the Tally House yesterday, and the king promised to bring them up the hill himself. The way home is Greywall Pass, where a League surveyor is driving stakes for a road. Nobody builds a road over the Greywall for sheep.',
    lead: 'Ser Corwin Hale', suggests: ['Ser Corwin Hale', 'Ser Wat Dunmore'], mounted: true, len: 11, stretches: ['the drovers\' road in first snow, the boys riding double', 'the stakes with grey flags', 'the survey camp: the Captain of the Survey', 'the tarn', 'the thane\'s gate'],
    hate: 'The surveyor\'s map shows Harrowmark already drawn into Drossen. No village has a name: Thornby is fourteen, Appleby fifteen, Underwall one. And Con, who is nine, is asked his name and gives his number first.',
    seen: 'A map of Harrowmark with every village\'s name replaced by a number. Underwall is one.',
    links: { flags: ['sons_promised', 'standard_returned', 'skarn_map', 'wards_freed'], arcs: ['corwin', 'squire', 'drovers', 'wren'], scenes: ['tallyman22'], next: 23 },
    brief: `
      A: The thane's sons, sire. Ruari and Con. Out of the Tally House yesterday, in the third cart. You promised to bring them up the hill yourself.
      Ru: We can walk it. I know the way. I am fourteen.
      Con: Two thousand and... Con. I am Con.
      Wa: He does that, sire. The number comes first. Then he remembers. I have told him there is no hurry.
      A: One thing more. The drovers say a grey surveyor is in the pass. Chains, stakes, a guard. He is measuring it for a road.
      Co: Nobody builds a road over the Greywall for sheep. I should like to pull his stakes up, and I should like the boys to watch.
      G: Snow up there, sire! I have roughed your boot nails! Take the boys home, and bring me back a surveyor's chain, I am short of chain!`,
    way: `
      start| Co: Ruari is pointing out every rock to his brother. As if the hill might have been moved while they were gone.
      mid| Wa: Con has asked to carry the shield, sire. He cannot lift it. I am carrying it and he is holding the edge. We are both carrying it.
      mid| Co: There. Stakes, with little grey flags, right up the pass. And a man with a map on a board, measuring the thane's hill.
      end| Co: His map, sire. Look. No names. Thornby is fourteen. Appleby is fifteen. We are number one. How flattering.
      after| Bran: Mine. ...Yours, now. The hills. Ask.`,
    won: `
      Co: The boys are home, sire. The thane picked up Con with one arm and did not put him down for the whole of my visit.
      Wa: Con told his father his name, sire. First try. No number. We had practised on the road.
      A: And the surveyor?
      Co: His chains are in the tarn, and his map is over the drovers' bar, upside down. I made a copy first. You will not like it.
      Co: It is Harrowmark, drawn as part of Drossen. Every village has a number in place of its name. Underwall is one.
      W: Then they have already lost, because nobody will ever find anything. Which is fourteen? I shall not tell them.
      > wry | Wren, you are hired. Keeper of the names. | W: I accept. I shall want a seal. A small one will do.
      > stern | They drew the map before they fought the war. | E: Yes. That is the whole of them, in one sheet of paper.
      A: The thane sent one word down with Ser Corwin, sire. Ask. I believe that is the whole of the Skarn, standing behind you.
      G: And my CHAIN? ...In the tarn. In the TARN. Sire. Good chain! Well. The boys are home. I forgive the tarn.`,
    lost: `
      Co: The boys are home, sire. I took them up by the goat path myself. The surveyor is still measuring. You are to stay lying down.
      A: The thane says the pass will keep a day, sire, and that you bled on his hill, which he will remember.`,
    rode: { bryn: `B: The elder boy asked to see my sword. I let him hold it. He held it properly. Somebody taught him before they took him.`,
      isolde: `I: I raced Ruari to the top, sire. He won. He is fourteen and it is his hill. I am not sulking. I am not.`,
      hob: `H: Them's my mother's goat paths, Your Grace. The little lad knew every one. Never forgot a turn. They couldn't count that out of him.` } });

  ride({ day: 23, mission: 'the-prince-and-the-boar', title: 'The Prince and the boar', plot: 'family: Tam (what the sword is for)', from: 'Prince Tam, who did not ask at length. That is how the king knew',
    reason: 'There is a boar in Hart\'s Hollow that has put two foresters up a tree, and the carts from Fenwick come home by that road. Tam has a short real sword and a week at the posts with Ser Wat. His uncle was killed by a boar. He asked in one sentence.',
    lead: 'Ser Wat Dunmore', mounted: false, len: 9, stretches: ['the Hollow road, carts passing', 'the wallow: young pigs', 'the boar of the Hollow'],
    hate: null, seen: null,
    links: { flags: ['tam_boar', 'gault_house'], arcs: ['tam', 'elinor', 'ada'], scenes: ['wilf23'], next: 29 },
    brief: `
      T: Sir. There is a boar in Hart's Hollow. It has put two foresters up a tree. The carts from Fenwick come by that road. May I come.
      A: That was the whole speech, sire. No list. I checked behind him for a list.
      E: I have said yes. I said it quickly, before I could hear myself.
      Wa: He has been at the posts with me every morning, sire. He stands well now. He stands like a small gate.
      T: Uncle Aldwin was killed by a boar. I know. I am frightened of it. I thought I should say, in case that means no.
      A: It means you have been paying attention, my Prince. Your father is frightened of geese, and has managed.
      G: A REAL sword for the Prince! Short! Sharp! I made her light so she feels like the oak one! Edge AWAY from Ser Wat, lad!`,
    way: `
      start| T: Sir, were you frightened? The first time? ...Good. I mean, not good. I mean thank you.
      mid| Wa: Feet, my Prince. Like the posts. The boar does not know about feet. That is our advantage.
      mid| T: It is very big. It is much bigger than the picture. Sir, I am still here. I am just saying it is big.
      after| T: I did not run. Did you see? I wanted to. I did not. Ser Wat, did you see?`,
    won: `
      T: The boar is dead, sir. I... helped. I stood where you said. I did not run. Ser Wat says not running is most of it.
      Wa: He stood, ma'am. The boar came and he stood. Then the king was there. But he stood first.
      E: Come here. ...No, I am not crying. It is the wind. Indoors. Come here.
      A: I have entered it, my Prince. One boar. One prince, complete. It is the best line in the ledger this month.
      T: Sir? The sword is not for the boar, is it. It is for standing in front of people. I worked it out on the way home.
      > kind | That is the whole lesson. You are ahead of me. | T: I had a good teacher, sir. And Ser Wat. Ser Wat is mostly who I meant.
      > soldierly | It is for standing watch. You stood yours. | T: Yes, sir. ...Sir. I like it when you call it mine.
      W: I have looked it up. Great-grandfather killed a boar at twelve. You are eleven. I thought you would want the precedent.
      G: The lad's got a BOAR! What a day! Brask! Is there cake? There should be CAKE!`,
    lost: `
      Wa: The Prince is whole, sire. He pulled you clear by the collar. He is eleven. I helped with the heavy end.
      T: You are not to do that again, sir. I have told Master Reed, and he agrees with me.`,
    rode: { bryn: `B: The Prince kept his point up and his mouth shut. I have trained grown men who managed neither. Do not tell him I said so.`,
      isolde: `I: He looked at me before it charged, sire. I shook my head. He stayed. I have never stayed in my life. He is better than me.`,
      corwin: `Co: I had an arrow on the string the whole time, sire. I did not need it. I have never been so glad to waste an afternoon.` } });

  ride({ day: 24, mission: 'tally-ledger', title: 'The ledger', plot: 'side plot: Pell\'s ledger (every ward by name)', from: 'Osbert Pell, collector of taxes, of all people',
    reason: 'Four hundred and eleven children came out of the house at Fenwick; the roll on its wall ran to six hundred and seventeen. The rest were moved east before the Host came. The Tally writes down every child and where each was sent, and that ledger is in the clerks\' strongbox in the quarry camp. With it every ward can be found by name. Without it they are numbers in a country full of numbers.',
    lead: 'Ser Bryn Oakes', suggests: ['Ser Bryn Oakes', 'Ser Isolde Marrin', 'Ser Corwin Hale'], mounted: false, len: 12, stretches: ['the cart ramp, held', 'the lip: crossbows', 'the clerks\' tent, still writing', 'the strongbox: the Senior Clerk', 'out, with the book'],
    hate: 'Two hundred and six names, each with a place beside it. In the last column eleven lines say only: written off. No cause is given. The house is open, the war is turning, and the clerks in the tent are still entering things.',
    seen: 'The sending ledger: two hundred and six names, and eleven lines that say only written off.',
    gives: { weapon: 'lode', how: 'Nobody hung it there. It hums.' },
    links: { flags: ['tally_known', 'gault_house', 'wards_freed'], arcs: ['pell', 'maren', 'bryn'], scenes: ['chapel24'], next: 25 },
    brief: `
      Pell: Your Grace. I have a thing to ask, and I have never asked a king for anything but his taxes.
      Pell: Four hundred and eleven came out of Fenwick. The roll on the wall ran to six hundred and seventeen. The rest went east. They will have written down where.
      A: A sending ledger, sire. Every child, and the place each was sent. Master Pell says the clerks keep it at their camp in Greywall Quarry.
      Pell: With that book every one of them can be found. By name. Without it they are numbers in a country full of numbers.
      Ga: I will pay for the finding. From my own column. I ask that it be recorded that nobody asked me to.
      B: The quarry again. They have dug in since we threw their iron in the pool. Shields at the ramp, bows on the lip.
      G~: There is a stone on the rack, sire. I did not hang it there. It hums. Take it or do not. I am not touching it again.`,
    way: `
      start| B: Same ramp. I disapproved of it last time. I have not changed my mind, and neither has the ramp.
      mid| I: Clerks. A whole tent of clerks, sire, still writing. The house is open and they are still entering things.
      end| X: The strongbox, sire. Three locks. Master Pell said it would be three. He says they always buy the same box.
      after| B: Do not read it on the road, sire. ...You are reading it on the road.`,
    won: `
      Pell: Is that it? May I? ...Two hundred and six names. Each with a place beside it. Oh, well done. Well done, Your Grace.
      Ga: Master Pell is weeping on the Crown's property. I ask that it not be recorded.
      A: There is a last column, sire. Most lines say a town. Eleven of them say written off. Nothing else. No cause.
      E: Written off. Like a bad debt.
      Pell: I shall copy it tonight. All of it. So that there are two, and one of them is ours.
      > kind | Copy it by name, Master Pell. No numbers in ours. | Pell: No numbers. Yes. I had not dared think of that. Names only. Large.
      > fair | Eleven written off. I want to know how. Each one. | A: So do I, sire. I have begun a page for it. It has eleven lines and I will fill them.
      A: There is a Lise here, sire. One thousand one hundred and forty. I know a man who has waited a long time for that line. I will take it to him myself.
      I: Tib and Annot are in it. Both. Same town. I looked for them first, sire. I hope that was all right.
      G: Then get it COPIED! Wilf! Candles for Master Pell! The good ones! And a pie! The man cannot copy on an empty stomach!`,
    lost: `
      B: They still have the book, sire, and they have doubled the guard on it. That tells me what it is worth.
      Pell: Then I shall ask again tomorrow, Your Grace. And the day after. I am a collector. I am very used to coming back.`,
    rode: { corwin: `Co: I shot the lock off the tent, sire. And then a clerk held up his pen like a sword. I could not. I took the pen.`,
      wat: `Wa: I carried the box up the ramp, sire. It was lighter than Master Pell's. I said so. He said theirs has less conscience in it.`,
      hob: `H: I can't read it, Your Grace. Ser Isolde read me a page on the road. Just names. I asked her to keep going.` } });

  ride({ day: 25, mission: 'wards-road', title: 'The wards\' road', plot: 'main: the wards (the rope)', from: 'The ledger: Osbert Pell found today\'s date in it',
    reason: 'The ledger says four wards go east by the fen causeway this morning, on foot, roped together for their safety. After the causeway is the border, and after the border the ledger has no more towns, only numbers. The causeway narrows by the old sluice.',
    lead: 'Ser Isolde Marrin', suggests: ['Ser Isolde Marrin', 'Ser Wat Dunmore', 'Serjeant Hob Carter'], mounted: true, len: 12, stretches: ['the causeway at dawn', 'the rear guard', 'the old sluice: single file', 'the Warder of the Column', 'the walk home, at a child\'s pace'],
    hate: 'Four children on a rope, the smallest about five, carrying the slack so the others will not trip. The warder at the back checks each knot against a card with a drawing on it, so that it is tied the same way every time. For their safety.',
    seen: 'Four children roped at the wrist, and a warder checking the knots against a drawing.',
    links: { flags: ['wards_freed', 'vale_turned'], arcs: ['isolde', 'squire', 'brask'], scenes: ['anselm25'], next: 30 },
    brief: `
      Pell: Your Grace. Forgive me. I was copying, and I found today in it. Today's date, I mean. In their hand.
      Pell: Four wards, to go east by the fen causeway this morning. On foot. It says roped, for their safety.
      A: After the causeway is the border, sire. After the border the book has no more towns. Only numbers.
      I: I know the causeway. There is a place where it narrows, by the old sluice. They will have to go single file.
      Wa: I will carry whoever is smallest, sire. I am told I am comfortable. Like a wall with a lap.
      E: It is the kitchen wedding tonight. Tobin and Marta. Bring four more guests, Edric. Brask will not even blink.
      G: Go on, sire! And cut that rope where they can SEE you cut it!`,
    way: `
      start| I: Dawn mist. They will hear us before they see us. Good. I want them to hear us.
      mid| Wa: There, sire. Four small ones, in a row, on a rope. The man at the back is checking the knots. He has a picture to check them by.
      mid| I: The littlest is about five. She is carrying the slack so the others will not trip. Sire, I am going first. I am telling you, not asking.
      after| Wa: She will not let go of the rope, sire. I have said she may keep it. She is leading me by it now. I do not mind.`,
    won: `
      Wa: Four, sire. All home. The smallest walked in holding the rope herself. She would not give it up, so now it is hers.
      I: Their warder had a card with a drawing of the knot. So it would be done the same way every time. For their safety.
      A: I have their names from the ledger, sire. May I say them? Hal. Jonet. Small Piers. And Mab, who has the rope.
      E: Mab may bring the rope to the wedding. It can sit next to her.
      Pell: Your Grace, the lines want crossing out. In the ledger. I thought. If you would. In ink.
      > kind | Hold the book, Master Pell. Mab may hold the pen with me. | Pell: Oh. Yes. Yes, that is how it should be done. I shall enter that she helped.
      > stern | Give me the pen. Four lines. Gone. | A: And initialled, sire. I am sorry. It is a ledger. Even a wicked one should be struck through properly.
      Br: Four more! I KNEW it! I said to Tobin, lay four more, the king is out! Sit them by the cake!
      G: A wedding AND four more at table! I am going to dance! Stand back, I dance like a falling anvil!`,
    lost: `
      I: Two, sire. We got two. The warder ran with the other two across the border stones. I know which way. I know that road.
      A: Two names crossed out and two still to find, sire. Nobody is lost who is written down. I have always found that to be so.`,
    rode: { bryn: `B: I cut the rope at the third child, sire. My hands were not steady. Twenty years, and they were not steady. Do not tell the garrison.`,
      hob: `H: The little one asked my name, Your Grace. Hob, I said. She said that's short. I said it's all I need. She thought about that.`,
      corwin: `Co: Four. I have decided it is the only count I am keeping this month, sire. Four. It is a good one to stop on.` } });

  ride({ day: 26, mission: 'thornby-stands', title: 'Thornby stands', plot: 'main: the machine nobody can stop (Thornby, third time)', from: 'The boy from Thornby, again; his father says they would be glad of the king, if he is passing',
    reason: 'While King Osric sits in the solar under a flag of truce, the League marches on Thornby a third time, in strength, to make an example. Thornby has sharpened its hayforks and is not leaving. Osric\'s own envoy says there is no form to withdraw an order once it is entered.',
    lead: 'Ser Bryn Oakes', suggests: ['Ser Bryn Oakes', 'Ser Isolde Marrin', 'Ser Wat Dunmore'], mounted: false, len: 13, stretches: ['the lane in rain', 'the green: Thornby\'s own line, hayforks and a skillet', 'four waves', 'the captain and his banner', 'the well'],
    hate: 'The League\'s captain shows the king his order before the fight. It is dated a month back, before the envoy and before the truce, and he regrets sincerely that he has no instrument to cancel it. Not he, not the Marshal, not his king. Osric, told at table, is sorry, the way a man is sorry about weather.',
    seen: 'An order to burn Thornby, dated a month ago, that nobody in Drossen has the power to cancel.',
    links: { flags: ['allies_set', 'tally_known'], arcs: ['bryn', 'garrick', 'isolde'], scenes: ['osric26'], next: 27 },
    brief: `
      A: Sire. The boy from Thornby is at the gate again. The same boy. He has grown, or I have shrunk.
      Boy: They're coming back, King. Lots this time. With a banner. Our folk aren't leaving. Da says tell the king we've sharpened the hayforks.
      Boy: Da says we'd be glad of you. If you're passing.
      B: King Osric is in your solar eating your bread, sire, under a flag of truce. And his men are marching on four cottages.
      A: I asked his envoy. Ser Casimir looked at the floor. He says the order was entered a month ago, and there is no form to withdraw it.
      E: Then he cannot stop his own soldiers. He has built a thing that does not need him. Go, Edric. I will keep him talking. I am good at it.
      G: Three times! THREE! Sire, I am coming. No. I cannot, the kettle. Take my hammer. Take BOTH hammers!`,
    way: `
      start| B: Rain. Good for the thatch. Bad for everything else. I disapprove of rain.
      mid| I: Look at them. Hayforks and a bread peel. And an old woman with a skillet. Sire, I love this village.
      mid| B: Their captain has a paper. He is showing it to me. He regrets he has no instrument to cancel it. He is quite sincere.
      end| X: Their banner is in the mud of the green, sire. The children want it. I think they should have it.`,
    won: `
      B: Thornby stands. A third time. Their captain left his banner in the mud, and the children have hung it on the well. Upside down.
      I: An old woman hit a serjeant with a skillet, sire. I have asked her to join the Host. She says she is busy.
      A: And the order, Ser Bryn?
      B: Dated a month back. Before the envoy. Before the truce. The captain said nobody could un-enter it. Not him. Not the Marshal. Not his king.
      E: I told Osric at table. He was sorry. He said it was already in motion. The way a man speaks of weather.
      A: He is not cruel, sire. I looked for it. It is worse. He has made a machine for doing it, and mislaid the handle.
      > stern | Then we break the machine. | G: At the GATE! Yes! Sire, I have made you something. Not tonight. Tomorrow. Go and eat!
      > fair | I almost pity him. Almost. | E: Pity him afterwards, Edric. I intend to. Afterwards.
      Wa: The boy's father says thank you for passing, sire. He said it four times. I have brought all four.`,
    lost: `
      B: They burned the mill end, sire. The village held the green. With hayforks. I have never been prouder to lose half a fight.
      A: Thornby has sent word that it is still not leaving, sire. And asks, respectfully, for more hayforks.`,
    rode: { wat: `Wa: I stood beside the old woman with the skillet, sire. She told me to stand up straight. I was standing up straight.`,
      corwin: `Co: A baker fought beside me with a bread peel, sire. He got two. I got five. He says his were harder. He is right.`,
      hob: `H: My cousin's roof again, Your Grace. Still on. She's put your name on the lintel in chalk. Spelled it wrong. I've left it.` } });

  ride({ day: 27, mission: 'holt-at-the-ford', title: 'The line at the ford', plot: 'main: the road to Vane\'s Gate', from: 'The council, standing: Ser Bryn has the map',
    reason: 'The Host marches for Vane\'s Gate at first light, and it crosses the Harrow at Miller\'s Ford or it does not cross. A grey shield line has held the ford since dusk, and behind it is Commander Ansel Grieve, whose name is at the foot of every paper the king has brought home this month.',
    lead: 'Ser Bryn Oakes', suggests: ['Ser Bryn Oakes', 'Ser Corwin Hale', 'Ser Isolde Marrin'], mounted: false, len: 14, stretches: ['the mill lane: the miller\'s lamp', 'the near bank: crossbows', 'the ford: the shield line in the water', 'the far bank: Commander Grieve', 'his saddlebag'],
    hate: 'Grieve\'s saddlebag holds tomorrow\'s orders, already signed and countersigned, for Underwall: second day, households to be counted; third day, wards selected. Tanners\' Row was down for a Wednesday. He was writing when the line broke.',
    seen: 'Signed orders for Underwall: second day, households counted; third day, wards selected.',
    links: { flags: ['allies_set'], arcs: ['bryn', 'garrick', 'ambrose', 'corwin'], scenes: ['eve_ambrose'], next: 29 },
    brief: `
      B: The Host marches for Vane's Gate at first light, sire. It crosses the Harrow at Miller's Ford, or it does not cross.
      B: There is a grey line across the ford since dusk. Shields in the water, bows on the bank. And behind them, Commander Ansel Grieve.
      A: You know the name, sire. It is at the foot of every paper you have brought home this month. The roofs at Thornby. The barn notices. The rope.
      C: He signs for the Tally. Osric decides. Grieve makes it so by Thursday. I have read his hand since I was seven.
      F: I argued for peace for forty years, Your Grace. I should like it entered that I am arguing for the ford.
      Co: Shields in running water cannot kneel to span. I make it a count of fifteen. I have checked it. Properly, this time.
      G: This is what I made, sire. Your own sword, reground. And on the flat, small, every name of this house. Mine is by the hilt. GO.`,
    way: `
      start| B: The miller has left a lamp in his window for us, sire. He says it is the least a Wat can do.
      mid| Co: Fifteen. I said fifteen. Go on seven, sire. We have a tradition.
      mid| I: That is him. The grey horse, the clean cloak. He is writing something. In the middle of a battle. He is WRITING.
      after| B: His saddlebag, sire. Orders. Signed for tomorrow. He was very sure of tomorrow.`,
    won: `
      B: The ford is ours. The Host crosses at first light. Grieve will not be signing anything again.
      Co: I counted fifteen and it was fifteen, sire. I would like that entered. I have had a difficult month with numbers.
      A: The saddlebag, Ser Bryn. I see it under your arm. I see you would rather I did not ask.
      B: Tomorrow's orders. Signed and countersigned. For Underwall. Second day, households to be counted. Third day, wards selected.
      E: Third day.
      A: They had us scheduled, sire. Tanners' Row on a Wednesday. I find I am quite calm about it. That is how I know I am angry.
      > soldierly | I will read it to the Host before I give the word. | F: Do, Your Grace. I never thought to hear myself say it. Read it slowly.
      > kind | Nobody is selecting anybody. Not while I breathe. | A: I know it, sire. I have known it twenty years. I only like to hear it said.
      G: Read it LOUD in the morning! I will be on the wall! I will hear you from here, sire, or I will want to know why!
      A: Now supper, sire. And afterwards, if you have a moment. I have a bucket I like to sit on, and one or two things to hand over.`,
    lost: `
      B: The line held, sire. Tomorrow the Host breaks it instead, and it will cost us an hour and good men. But it will break.
      A: Rest, sire. You have a speech to give in the morning, and I have never yet let you give one hungry.`,
    rode: { isolde: `I: I went for his banner, sire. Ser Bryn said leave the banner. I have the banner. It is on my bed. I am keeping it.`,
      wat: `Wa: I stood in the river, sire. Again. The miller waved from his window. I waved. It was nearly friendly, apart from the battle.`,
      hob: `H: Garrison held the bank behind you, Your Grace. Forty men. Not one stepped back. I'd like that said to them, by you, if you would.` } });

  /* =====================================================================================================================
   * AFTER THE GATE.  Three quiet rides with nobody to fight: an hour's peace, a cart going home, and one thing that does
   * not add up.  (The owner counts twenty-eight days and twenty-four rides; these are the epilogue.)
   * ===================================================================================================================== */

  ride({ day: 29, mission: 'royal-hart', title: 'The hart in the snow', plot: 'epilogue: the morning after', from: 'Mistress Brask and the cooks; and the page he ruled before he went',
    reason: 'Nobody in the keep has eaten properly since the Gate, and the king has been looking at an empty chair all morning. There is an old twelve-point hart on Harrow Moor. For one clear cold hour nobody needs anything of him but his aim; he may also simply watch it go over the hill.',
    lead: 'Ser Bryn Oakes', mounted: true, len: 5, stretches: ['the moor in first snow', 'the ridge: the old hart'],
    hate: null, seen: null,
    links: { flags: ['tam_boar'], arcs: ['elinor', 'tam', 'brask', 'wilf', 'pip'], scenes: ['chair29'], next: 30 },
    brief: `
      Wi: Your Grace. I have the page. He ruled it before he went. It says: day twenty-nine. See that he eats.
      Br: And I am seeing to it! Nobody in this house has had a proper mouthful since the Gate. There is a hart on Harrow Moor. Twelve points. Old Hob has seen it.
      Br: Bring it home and the whole keep sits down together. Or do not bring it. Go and look at it. But go OUT, sire. You have been looking at that chair all morning.
      E: She is right. One hour. Nobody will need anything of you but your aim. Not even that.
      B: I will ride behind, sire. Some way behind. You will not know I am there. I shall disapprove very quietly.
      G~: It is cold up there. I have... I oiled the bow. That is all. I oiled the bow, sire.`,
    way: `
      start| B: Snow. First of the year. He would have had a remark about the price of firewood. I am saying it for him.
      mid| B: There. On the ridge. Twelve points. He is looking straight at you, sire. Take your time. It is your hour.
      after| B: Whichever you chose, sire, it was right. I have decided. I will not be argued with.`,
    won: `
      Br: Venison! Right. Everybody OUT of my kitchen and into the hall. All of you. Grooms too. Tonight nobody eats in a corner.
      T: Did you shoot it in one, sir? He would have asked how many arrows you brought home. I am asking for him. ...Five? Five.
      Wi: I have entered it, Your Grace. One hart. I did not know which column. I put it under gifts.
      E: Sit. Eat. I will stand at your shoulder a while. I am not as funny as he was. I am righter.
      > kind | Stand there as long as you like. | E: I intend to. Some years, I should think.
      > wry | Righter. He would have disputed it. | E: He would. In writing. I should have won on the second page.
      P: He would have said eat first, nuncle. So. Eat first. That is the whole jest. It is the best I have.
      G~: ...Good bow, that. Pulls true. I shall go and stand outside a minute.`,
    lost: `
      Br: No hart? Good. I am glad. Let the old thing keep his hill. I have done something heroic with mutton, and you will eat ALL of it.
      Wi: I have entered it, Your Grace. One hart, seen. I put it under gifts.
      E: You watched it go over the hill. I know. I would have too. Come and sit.` });

  ride({ day: 30, mission: 'wards-home', isNew: true, fallback: 'wool-cart', title: 'As far as the stones', plot: 'epilogue: the wards go home (Maren Dowe)', from: 'Maren Dowe, who has asked for nothing but to be heard, and asks one thing now',
    reason: 'The Honours are at dusk. Before them, Maren Dowe goes home to Fenwick with Tib and Annot and a loom the weavers gave her, and asks the king to ride with the cart as far as the border stones, where the Treaty of the Reeds was let lapse. Wren has brought the treaty: it only wants a king to say it again, aloud, at the stone.',
    lead: 'Ser Isolde Marrin', suggests: ['Ser Isolde Marrin', 'Ser Wat Dunmore'], mounted: true, len: 6, stretches: ['the east road with the cart', 'the old sluice: the rope', 'the Vale levies, carrying their dead', 'the border stones: the last clerk'],
    hate: null, seen: 'A clerk of the Tally still at his desk by the border stones, alone, asking how the children should be entered.',
    links: { flags: ['wards_freed', 'fenwick_free'], arcs: ['maren', 'wren', 'isolde'], scenes: ['pike30', 'tallyman22'], next: 31 },
    outline: { id: 'wards-home', title: 'As Far as the Stones', zone: 'fen', sky: 'day (the first time the causeway is seen without mist)', fac: null, objective: 'steps: nothing to fight. Ride beside the cart to the border stones.', peace: true,
      weapons: 'none needed; whatever is carried stays on the saddle',
      stretches: ['1. The east road: the cart (Maren driving, Tib and Annot, the loom roped on behind). Walk or ride beside it; the children ask the party questions.',
        '2. The old sluice, where the rope was cut on day 25: Mab (who came to see them off) hangs the rope on the sluice post. A step with a short hold.',
        '3. The Vale levies come the other way carrying their own dead home on hurdles. The step is to draw the cart aside and stand still while they pass (hold, about six seconds; nobody speaks; one of them nods).',
        '4. The border stones: a single clerk of the Tally at a folding desk, still at his post because nobody told him it was over. The step is to stand at the stone: the king says the Treaty of the Reeds (one line on the HUD), the clerk enters the children by name, and is told he may go home. Maren says one word.'],
      enemies: 'none', captain: 'none',
      setPieces: ['the fen in sunlight', 'the rope left on the post', 'hats and helmets off as the levies pass', 'the clerk closing his book'],
      success: 'Two children went home to Fenwick with their names and without their numbers. The Treaty of the Reeds is in force again: said aloud, at the stone, in a wind, and written down afterwards by a princess of nine.', failure: '' },
    brief: `
      Wi: Your Grace. The Honours are at dusk, on the east meadow. Before that there is one cart, and one person who asks for you. It is written here in two hands. His and mine.
      Mar: I am going home, Your Grace. To Fenwick. With Tib and Annot. The loom is on the cart. The weavers here gave it me.
      Mar: I have asked you for nothing but to be heard. I am asking one thing now. Ride with us as far as the border stones.
      W: That is where the Treaty of the Reeds ran, Father. Grandfather let it lapse. It only wants a king to say it again, at the stone, out loud. I checked.
      I: I am going that way in any case, sire. My mother wants her kitchen back. She has said so every hour since Fenwick.
      Wa: Mab is coming to see them off, sire. She has the rope. She says she knows what to do with it.
      G: Then go and see them HOME, sire! No sword today. ...Well. One. A small one. I cannot help it.`,
    way: `
      start| X: Tib has asked if the horse has a name, sire. Annot has asked if it has a number. Their mother said no, very quickly. It is called Pepper.
      mid| Wa: This is where the rope was cut, sire. Mab has hung it on the sluice post. She says it can hold the gate shut now. That is its job.
      mid| I: Vale men, on the road. Carrying their own dead home. Sire, they are stopping for us. ...No. You are right. We stop for them.
      end| I: A clerk. At the stones. On his own, with his book. Nobody told him it was over. Sire, he is asking how to enter them.
      after| Mar: Thank you.`,
    won: `
      I: They are home, sire. The blue door for my mother, the loom by the window for Maren Dowe. Tib counted the stairs. With no number after.
      Wa: There was a clerk at the stones, ma'am. Still at his desk. He asked how to enter the children. The king said by name. Then he asked if he might go home too.
      W: And the Treaty? Did you say it? All of it? ...Good. Then it is in force. Renewed on the thirtieth day, by voice, in a wind.
      E: You met the Vale levies on the road, they tell me. Carrying their dead. And you gave them the road.
      Wa: The king took his hat off, ma'am. So I took my helmet off. So everybody did. It was very quiet. One of them nodded.
      > kind | They were somebody's sons too. | E: Say that tonight, Edric. On the meadow. Say exactly that.
      > soldierly | A soldier gives the dead the road. It is the oldest rule. | Wa: I did not know the rule, sire. I know it now. I shall not need telling twice.
      Wi: I have it down, Your Grace. Two wards, returned. One treaty, said. One clerk, sent home. Is that right? He would have checked my sum.
      G: It is RIGHT, lad! I checked it! I cannot add, but I CHECKED it! Now. The meadow. Sire. I will walk down with you, if I may.`,
    lost: `
      Wa: The cart lost a wheel at the sluice, sire. I carried it. The cart. The children walked. They are home, only later.
      Wi: I have entered it as returned, Your Grace. Late. He always said late still counts.` });

  ride({ day: 31, mission: 'strange-stone', title: 'Where it lay', optional: true, plot: 'seed for what comes after (section 9.6)', from: 'Brother Tam Oswin, librarian, who does not know where to write it',
    reason: 'Today is all endings: the goose, the map, the names. One thing is not an ending. Six miners sat down in the Old Workings and stopped digging; a stone nobody hung is humming on the rack; and Osric, beaten, said that it falls to the king now. A king should look at what he has been handed.',
    lead: 'Ser Bryn Oakes', mounted: false, len: 5, stretches: ['the gallery: the picks, all crooked the same way', 'the lower hall', 'the hollow where it lay', 'daylight'],
    hate: null, seen: 'A hollow in the rock the size of a loaf, and warm. Iron leans toward it.',
    links: { flags: ['tally_burned'], arcs: ['oswin', 'wren', 'garrick'], scenes: ['wall31'], next: null },
    brief: `
      Os: Your Grace. Forgive me. Today is all endings, and I have one thing that is not an ending, and I do not know where to write it.
      Os: The Old Workings. Six of the Crown's miners sat down there in the second week and stopped digging. They would not say why. They still will not.
      G: And there is that STONE, sire. On my rack. I never hung it. It hums at my hammers and they lean. I do not hold with leaning.
      Wi: There is a line in the ledger about it, Your Grace. In his cipher. The Princess read it for me. It says: ask Osric what he was counting for.
      E: Osric said one thing when you took him. Then it falls to you. I did try to be in time. I have not slept well on it, Edric.
      B: There is nothing down there to fight. I do not like it. I find I have nothing to put after that.`,
    way: `
      start| B: The picks are still on the wall, sire. All hanging a little crooked. The same way.
      mid| B: My buckle is pulling. Toward the back of the hall. I mention it. For the record.
      end| B: A hollow. The size of a loaf. Warm. Sire, I have followed you for twenty years. I would like to go up now.`,
    won: `
      B: Nothing moved and nothing spoke. The lamp leaned toward the back wall the whole way down. It stood straight again at the mouth.
      Os: Then I shall write it as it was, Your Grace. A hollow, warm, the size of a loaf. I will not write what it means. I do not know.
      W: I know one thing. Drossen counted everything. You do not count everything unless you are afraid of missing something.
      E: Not today. Today the goose is judged and the map is drawn and the names are read. Tomorrow we may be afraid of it.
      > kind | Tomorrow, then. Today is theirs. | E: Good. Come and be a king at a goose. It is what he would have wanted to watch.
      > shrewd | Wren. Keep that thought. Write it down. | W: I already have. In cipher. His. Somebody ought to keep it up.
      G: I have put the stone in a lead box, sire. And the box in a barrel. And I am sitting on the BARREL. Go and judge your goose!
      Wi: I have ruled tomorrow's page, Your Grace. It has one line on it so far. I left room.`,
    lost: `
      B: We turned back at the gallery, sire. The lamps would not stay lit. I did not like it, and for once I have plenty to put after that.
      Os: Then I shall leave the line blank, Your Grace. Some things keep.` });

  /* ---------------- the rides that are not on the calendar: what becomes of each (docs/WRITING.md, section 3) ---------------- */
  const SPARE = {
    'matter-of-honour': { ruling: 'event', day: 10, note: 'The duel with Ser Lambert Vane is the centre of the day-10 tourney in a free period (story_events.js), not a ride: Garrick shouts from the rail.' },
    'league-champion': { ruling: 'park', day: 20, note: 'Drossen settling a border by champion contradicts the machine nobody can stop (day 26). Kept for a later reign, or as a set piece at court.' },
    'survey-party': { ruling: 'plot', day: 11, note: 'Side plot: the survey party. Edith Colley asks a word in the cloister (story_refit.js, rf_colley). The ride may be offered in that free period as the appointment\'s end; day 31 pays it off.' },
    'bandit-camp': { ruling: 'park', day: 4, note: 'The first build\'s wool road. The side plot is now ridden as wool-cart on day 8 (the old soldiers are met, not cleared out), so a mission that kills them is parked.' },
    'skarn-bargain': { ruling: 'alt', day: 8, note: 'Hill-law is written in full (Rides.alt): brief, way and homecoming. It gave its day to the wool road, whose plot needs the Hollow ridden in week two. Use it if court promises it, or in place of day 6 or 8 on a later reign.' },
    'grey-pack': { ruling: 'activity', day: 5, note: 'A hunt: the drovers\' wolves. Standing activity (tier 7).' },
    'shrine-boar': { ruling: 'activity', day: 9, note: 'A hunt: the Pig of Saint Orrin\'s, for Father Anselm. Standing activity.' },
    'deep-wolves': { ruling: 'activity', day: 15, note: 'A hunt: the charcoal burners\' dogs in the Workings. Standing activity.' },
    'bear-at-mill': { ruling: 'activity', day: 18, note: 'A hunt: the miller\'s new tenant. Standing activity; Wat Millward has by then had a hard month.' },
    'foragers': { ruling: 'spare', day: 18, note: 'A Receipt for Hay: the best joke about cold order. Alternate for day 19 if the granary is to be saved for a retry; otherwise a standing ride in week three.' },
    'millers-daughter': { ruling: 'plot', day: 25, note: 'Side plot: the miller who would like to be liked (thread miller_liked). A standing ride once Hob Tanner has asked.' },
    'seized-grain': { ruling: 'spare', day: 27, note: 'What the Workings hold: could become a second half of day 24 (the ledger) if that ride wants to be longer; otherwise a standing ride in week four.' },
    'hollow-ambush': { ruling: 'fallback', day: 12, note: 'Stands in for burn-the-engines until that is built. Its unsigned letter in a good hand (a chapel account) is a clue for the betrayal and should move into the day-12 debrief or a sitting.' } };

  /* ---------------- helpers ---------------- */
  const forDay = day => BY[day] || null;
  const all = () => LIST.slice();
  const alive = (n, day) => !(n === AMB && day >= 28);
  const hasMission = id => { try { if (typeof Adventure !== 'undefined' && Adventure.missions) return Adventure.missions.some(m => m.id === id || (m.alias && m.alias.indexOf(id) >= 0)); } catch (e) { } return null; };
  function missionFor(day) { const r = BY[day]; if (!r) return null; if (!r.isNew) return r.mission; const h = hasMission(r.mission); return h ? r.mission : r.fallback; }
  const dayOf = mission => { for (const r of LIST) if (r.mission === mission || (r.isNew && r.fallback === mission)) return r.day; return 0; };
  const lead = day => (BY[day] && BY[day].lead) || null;
  const nameOf = k => KNIGHT[k] || (typeof k === 'string' ? k : null);
  function partyOf(result) {
    let p = result && typeof result === 'object' && result.party; if (!p) { try { if (typeof Squad !== 'undefined' && Squad.picked) p = Squad.picked(); } catch (e) { } }
    return p ? [].concat(p).map(nameOf).filter(Boolean) : null;
  }
  const lostIt = result => result === false || result === 'fail' || result === 'failure' || result === 'lost' || !!(result && typeof result === 'object' && /^(fail|failure|lost)$/.test(String(result.outcome || '')));
  const isKnight = n => { for (const k in KNIGHT) if (KNIGHT[k] === n) return true; return false; };
  // rows for coming home: won or lost, with a line from each companion who rode beside the lead, and the lead's telling
  // handed to whoever did ride if the lead stayed at home
  function debriefRows(day, result) {
    const r = BY[day]; if (!r) return null; const lost = lostIt(result), base = (lost && r.rows.lost.length ? r.rows.lost : r.rows.won).filter(x => alive(x.who, day)); if (!base.length) return null;
    const party = partyOf(result), out = base.map(x => Object.assign({}, x));
    if (party && r.lead && party.indexOf(r.lead) < 0 && isKnight(r.lead) && !lost) { const sub = party.find(isKnight) || ''; for (const x of out) if (x.who === r.lead) { x.who = sub; x.loud = false; } }
    if (party && !lost) { const extra = []; for (const n of party) if (n !== r.lead && r.rows.rode[n] && !out.some(x => x.who === n)) extra.push.apply(extra, r.rows.rode[n].map(x => Object.assign({}, x))); out.splice.apply(out, [1, 0].concat(extra.slice(0, 2))); }
    return out;
  }
  const brief = day => { const r = BY[day]; return r && r.rows.brief.length ? r.rows.brief.filter(x => alive(x.who, day)).map(pair) : null; };
  const debrief = (day, result) => { const q = debriefRows(day, result); return q ? q.map(pair) : null; };
  function onTheWay(day, party) {
    const r = BY[day]; if (!r) return []; const p = party ? [].concat(party).map(nameOf) : partyOf(null), first = p && p.find(isKnight);
    return r.rows.way.filter(w => !isKnight(w.who) || !p || p.indexOf(w.who) >= 0).map(w => [w.who === 'party' ? (first || r.lead || 'Ser Bryn Oakes') : w.who, w.text, w.at || 'mid']);
  }
  // the day-by-day table (docs/WRITING.md is printed from this by tools/rides-check.js --table)
  const table = () => LIST.map(r => ({ day: r.day, mission: r.mission + (r.isNew ? ' (NEW; until built: ' + r.fallback + ')' : ''), title: r.title, reason: r.reason, plot: r.plot, from: r.from, rides: r.suggests.join(', ') || 'alone', mounted: r.mounted, hate: r.seen || '', len: r.len }));

  /* ---------------- checks on the data itself ---------------- */
  function check() {
    const bad = [], line = (id, who, t) => { if (!who) bad.push(id + ': a line with no speaker'); if (!t) bad.push(id + ': an empty line'); if (t && t.length > MAX) bad.push(id + ': ' + t.length + ' characters: ' + t.slice(0, 48)); if (/["“”]/.test(t || '')) bad.push(id + ': a quotation mark: ' + t.slice(0, 48)); };
    const tones = ['warm', 'wry', 'blunt', 'just', 'hard', 'kind', 'fair', 'stern', 'shrewd', 'soldierly'];
    for (let d = 1; d <= 31; d++) { if (BATTLE[d]) { if (BY[d]) bad.push('day ' + d + ': a ride on a battle day'); continue; } if (!BY[d]) bad.push('day ' + d + ': no ride'); }
    for (const r of LIST.concat(Object.keys(ALT).map(k => ALT[k]))) { const id = (r.alt ? 'alt ' + r.mission + ' day ' : 'day ') + r.day;
      if (!r.reason || r.reason.length < 40) bad.push(id + ': no reason'); if (!r.plot) bad.push(id + ': no plot'); if (!r.from) bad.push(id + ': nobody brings the news'); if (!r.len) bad.push(id + ': no length');
      if (r.isNew && (!r.outline || !r.outline.stretches || !r.fallback)) bad.push(id + ': a new mission with no outline or no fallback');
      if (!r.fixed && (r.rows.brief.length < 4 || r.rows.brief.length > 8)) bad.push(id + ': the brief has ' + r.rows.brief.length + ' lines');
      if (!r.fixed && r.rows.way.length < 2) bad.push(id + ': nothing is said on the way'); if (!r.fixed && (r.rows.won.length < 4 || !r.rows.lost.length)) bad.push(id + ': the debrief is thin');
      if (r.day >= 28) for (const k of ['brief', 'way', 'won', 'lost']) if (r.rows[k].some(x => x.who === AMB)) bad.push(id + ': Ambrose speaks after day 27');
      for (const k of ['brief', 'way', 'won', 'lost']) for (const x of r.rows[k]) { line(id + ' ' + k, x.who, x.text); for (const o of x.ops || []) { line(id + ' ' + k + ' (reply)', o.who, o.reply); if (!o.t || o.t.length > 90) bad.push(id + ': an answer is missing or too long'); if (tones.indexOf(o.tone) < 0) bad.push(id + ': unknown manner ' + o.tone); } if (x.ops && x.ops.length < 2) bad.push(id + ': one answer only'); }
      for (const n in r.rows.rode) for (const x of r.rows.rode[n]) line(id + ' rode ' + n, x.who, x.text);
      if (!r.fixed && !r.rows.brief.some(x => x.who === GAR) && !r.rows.won.some(x => x.who === GAR)) bad.push(id + ': Hale Garrick is not in it'); }
    return bad;
  }

  /* ---------------- with the other layers ---------------- */
  const has = n => { try { return n === 'Phase' ? typeof Phase !== 'undefined' : n === 'Stories' ? typeof Stories !== 'undefined' : n === 'Squad' ? typeof Squad !== 'undefined' : n === 'GameUI' ? typeof GameUI !== 'undefined' : false; } catch (e) { return false; } };
  const toStories = q => q.map(x => { const o = { who: x.who, text: x.text, loud: !!x.loud }; if (x.ops) o.ops = x.ops.map(p => ({ tone: p.tone, t: p.t, who: p.who, reply: p.reply, loud: !!p.loud, flag: null })); return o; });
  function guests(q) { if (!has('Stories') || !Stories.extra) return; for (const x of q) for (const n of [x.who].concat((x.ops || []).map(o => o.who))) if (CAST[n] && !(Stories.EXTRA && Stories.EXTRA[n])) Stories.extra(n, CAST[n]); }
  // a thing Phase can play: bubbles over the speakers when Stories can bring them to the king, plain lines otherwise
  function playable(kind, day, q, mission) {
    if (!q || !q.length) return null;
    if (has('Stories') && Stories.briefFor && Stories.brief && has('GameUI')) { try { guests(q); const rs = toStories(q); let t;
      if (kind === 'brief') { Stories.briefFor(mission, { lines: rs }); t = Stories.brief(day, mission); } else { Stories.debriefFor(mission, { lines: rs }); t = Stories.debrief(day, null, mission); }
      if (t && t.play) return { run: done => t.play(done), mission }; } catch (e) { if (typeof console !== 'undefined') console.error(e); } }
    return { lines: q.map(pair), mission };
  }
  function grant(day) { const r = BY[day]; try { if (r && r.gives && has('Squad') && Squad.unlock) Squad.unlock(r.gives.weapon, r.gives.how); } catch (e) { } }
  function phaseBrief(day) {
    const r = BY[day]; if (!r || r.fixed) return null; const m = missionFor(day);
    grant(day); return playable('brief', day, r.rows.brief.filter(x => alive(x.who, day)), m);
  }
  function phaseDebrief(day, result) {
    const r = BY[day]; if (!r || r.fixed || (result && result.battle)) return null; const m = missionFor(day);
    if (result && result.mission && result.mission !== m && result.mission !== r.mission && result.mission !== r.fallback) return null;      // he rode to something else today
    const q = debriefRows(day, result); if (!q) return null; const p = playable('debrief', day, q, m);
    // day 2: the remedy is carried up to her afterwards (the scene the first build wrote), when it has not been seen
    if (day === 2 && !lostIt(result) && p && has('GameUI')) { try { if (typeof GameData !== 'undefined' && GameData.SCENES && GameData.SCENES.wren_remedy && !(GameUI.sceneSeen && GameUI.sceneSeen('wren_remedy'))) {
      const first = p.run || (done => GameUI.lines('rd_debrief', p.lines, done)); return { run: done => first(() => { if (!GameUI.scene('wren_remedy', done)) done(); }), mission: m }; } } catch (e) { } }
    return p;
  }
  // The phase layer keeps a table of its own for a day on which nobody has named a ride.  Until it asks Rides instead, the
  // day's ride is written into the phase's state (Game.S.phase.mission) while the morning is still going, so that the
  // afternoon has a ride on every day of this plan.  Rides.steer = false turns it off.
  const api = { steer: true };
  function steer(id) {
    try { if (!api.steer || typeof Game === 'undefined' || !Game.S || !/^(wake|breakfast|court|freeA)$/.test(id)) return; const p = Game.S.phase, r = BY[Game.S.day];
      if (!p || !r || r.fixed || p.battle || p.mission || p.rode || p.noride) return; p.mission = missionFor(r.day); } catch (e) { }
  }
  let regd = false;
  function wire() { if (regd || !has('Phase')) return regd; try { if (Phase.brief) Phase.brief(phaseBrief); if (Phase.debrief) Phase.debrief(phaseDebrief); if (Phase.on) Phase.on(steer); if (Phase.cur) steer(Phase.cur()); regd = true; } catch (e) { if (typeof console !== 'undefined') console.error(e); } return regd; }
  wire(); if (!regd && typeof window !== 'undefined' && window.addEventListener) window.addEventListener('DOMContentLoaded', wire);

  return Object.assign(api, { forDay, brief, debrief, onTheWay, lead, missionFor, dayOf, all, table, check, wire, grant, phaseBrief, phaseDebrief, rows, WHO, CAST, KNIGHT, BATTLE, SPARE, MAX,
    alt: mission => ALT[mission] || null, forMission: mission => ALT[mission] || LIST.find(r => r.mission === mission || r.fallback === mission) || null,
    get ALT() { return Object.keys(ALT); },
    get NEW() { return LIST.filter(r => r.isNew).map(r => ({ day: r.day, id: r.mission, fallback: r.fallback, outline: r.outline })); } });
})();
if (typeof window !== 'undefined') window.Rides = Rides;
if (typeof module !== 'undefined' && module.exports) module.exports = Rides;
