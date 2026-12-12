'use strict';
/* story_events.js — the events (docs/DESIGN.md 21.2, tier 6): eighteen across the month.  Each dresses a place
 * (trestles, lanterns, bunting, garlands, fires: drawn into the area by game_stories.js and taken out afterwards),
 * stands a cast in it, and lets the king talk to each of them in any order.  No new mechanics.
 * `at` is the middle of it; cast without a place of their own stand in a ring round the middle; `seat` is a seat
 * from game_staff.js.  They keep to the days of game_events.js where that file already has the same occasion. */
(function () {
  const ev = Stories.event;
  // the great court: a square of poles with bunting, two trestles and lanterns (used, re-dressed, by several events)
  const courtSquare = (lamps, extra) => [['pole', 21.6, 22.2, 2.5], ['pole', 30.6, 22.2, 2.5], ['pole', 21.6, 26.4, 2.5], ['pole', 30.6, 26.4, 2.5],
    ['bunting', 21.6, 22.2, 30.6, 22.2, 2.4], ['bunting', 21.6, 26.4, 30.6, 26.4, 2.4], ['bunting', 21.6, 22.2, 21.6, 26.4, 2.4], ['bunting', 30.6, 22.2, 30.6, 26.4, 2.4]]
    .concat(lamps ? [['lantern', 21.6, 22.2, 2.1], ['lantern', 30.6, 22.2, 2.1], ['lantern', 21.6, 26.4, 2.1], ['lantern', 30.6, 26.4, 2.1], ['lantern', 26.1, 22.2, 2.0], ['lantern', 26.1, 26.4, 2.0]] : []).concat(extra || []);
  const groundLamps = (x0, y0, x1, y1, n) => { const o = []; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; o.push(['lantern', x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.05]); } return o; };

  ev({ id: 'ev_supper3', day: 3, period: 'freeB', supper: true, title: 'The great supper', blurb: 'The fever has broken, and the Queen has asked the town to supper in the Great Hall. All of it.', area: 'W0', at: [10.8, 24.6, 0], crowd: 0,
    dress: [['garland', 7.6, 18.2, 14.2, 18.2, 2.3], ['garland', 7.6, 24.4, 14.2, 24.4, 2.3], ['lantern', 8.2, 18.4, 2.0], ['lantern', 11, 18.4, 2.0], ['lantern', 13.8, 18.4, 2.0], ['lantern', 8.2, 24.4, 2.0], ['lantern', 11, 24.4, 2.0], ['lantern', 13.8, 24.4, 2.0], ['barrel', 7.4, 26.9], ['barrel', 7.4, 27.6]],
    open: `
Ro!: The King! And the town of Underwall, at his table, by the Queen's asking! There is no order of precedence! Sit where you like!
-: The hall has never been so full. Bakers beside knights, a shepherd in the steward's place, and the noise of it up in the rafters.`,
    close: `
E: Look at them, Edric. That is your kingdom, with gravy on it. I think it likes you.`,
    cast: [
      { who: 'Queen Elinor', seat: 'w0.hq', lines: `
E: She woke at noon and asked for a book. I cried on Dame Ottilie. Then I thought, the whole town sat up with us. Feed them.
> warm | It was well thought of, Elinor. | E: It was Brose's sum and Brask's ox. I only said yes. I am good at saying yes to the right people.
> wry | Master Pike has gone a strange colour. | E: He has counted the ox four times. Let him. It is how he says grace.` },
      { who: 'Prince Tam', seat: 'w0.h3', lines: `
T: Father! The shepherd let me hold his crook. And the smith says I may hit something tomorrow. Wren is cross she is missing it.
T: I took her a plate. She said the gravy was a matter of record. I think that means she liked it.` },
      { who: 'Mistress Hilde Brask', at: [8, 21, 0], lines: `
Br: A whole ox! And forty loaves, and they have eaten the lot and are looking at me! THAT is a compliment! That is the only kind I take!
Br: Sit down and eat, Your Grace. I did not roast an ox for you to walk about being gracious.` },
      { who: 'Hale Garrick', seat: 'w0.C4', lines: `
G: SIRE! Sit here! No, here! This is Goody Sarn, she has been telling me my bellows are wrong and she is RIGHT!
G: To the Princess! On her feet by Friday! And to the King, who cannot be killed by fever, stew or pigs! DRINK!` },
      { who: 'Ned Crumb', seat: 'w0.A2', lines: `
Ned: Your Grace. They are my loaves on the table. Full weight. I weighed them twice and then I had the weigher weigh them.
Ned: I never thought to see the inside of this hall except in irons. It is a good roof. You can smell bread right up to the beams.` },
      { who: 'Goody Sarn', seat: 'w0.C5', lines: `
Sarn: I have lived seventy years against your wall and never been inside it. It is draughtier than I supposed.
Sarn: Your smith shouts. I like a man who shouts. You know where he is.` },
      { who: 'Old Hob', seat: 'w0.B3', lines: `
Hob: I walked down from the moor for this. On these knees. So I shall say it plain: the mutton is very fair, and I have known the sheep.
Hob: The little one is mending, they say. Good. I sat up with a ewe once, eleven nights. It is the same, only the ewe was less trouble.` },
      { who: 'Pip', at: [11, 24.9, 0], lines: `
P: Nuncle! A riddle. What has two hundred mouths, one roof and no manners? ...It is your supper. I thought of it just now.
P: Do you know, nobody has thrown anything at me all night. I think they are happy. It is very bad for trade.` },
    ] });

  ev({ id: 'ev_evensong4', day: 4, period: 'freeB', title: 'Evensong for the Fen March', blurb: 'Father Anselm sings evensong tonight for the towns Drossen has taken. The Fen folk from the gate will be there.', area: 'CH0', at: [11, 56.4, 0], ring: 2.2,
    dress: groundLamps(10.4, 50.2, 10.4, 58.2, 5).concat(groundLamps(11.8, 50.2, 11.8, 58.2, 5)),
    open: `
-: The chapel is full to the doors. Down the aisle somebody has set a row of small lamps, one for each town on the list.`,
    cast: [
      { who: 'Father Anselm', at: [10.2, 49.6, 0.2], lines: `
An: Your Grace. I have the names of the towns. Reedmere. Saltby. Fenwick. I did not know there were so many until I wrote them.
An: I have a niece in the east, somewhere. One prays more particularly, when it is a name.` },
      { who: 'Maren Dowe', seat: 'ch.p37', lines: `
Maren: I do not know your tunes, Your Grace. I am singing ours underneath. I hope it is not rude.
Maren: That lamp is Fenwick. Third from the font. I have been watching it not go out.` },
      { who: 'Wynn Hallow', seat: 'ch.p17', lines: `
Wynn: I have kept my hand in my coat, Your Grace. In a church. My mother would have something to say.
> warm | Take it out, Master Hallow. Nobody here will send you back. | Wynn: ...There. It is out. Nobody has looked. I had thought the roof would fall.
> just | Keep it as you please. It is your hand. | Wynn: It is. I had half forgotten that. They made me feel it was theirs.` },
      { who: 'Ser Isolde Marrin', lines: `
I: I was christened in the church at Fenwick, sire. It has a crooked tower. They read its name just now, and I could not stand still.
I: I am going to stand at the back until I can.` },
      { who: 'Agnes Thorne', seat: 'ch.p12', lines: `
Agnes: I lit one for my husband. It is not on the list. I did not think they would mind one more.` },
      { who: 'Brother Luke', lines: `
L: We have no bell to toll them, Your Grace. Brother Benet will strike the pan. Seven times. Please do not laugh. He has practised.` },
    ] });

  ev({ id: 'ev_wrestle5', day: 5, period: 'freeB', title: 'The garrison’s wrestling', blurb: 'The garrison wrestles in the bailey this evening. Ser Wat is undefeated. Ser Wat has always been undefeated.', area: 'bailey', at: [57.4, 34.2, 0], ring: 3, crowd: 6,
    dress: [['rug', 55.9, 33, 3, 2.4, 0xc9b06a], ['pole', 55.4, 32.5, 2.2], ['pole', 59.4, 32.5, 2.2], ['bunting', 55.4, 32.5, 59.4, 32.5, 2.1], ['barrel', 60.6, 35.6], ['bench', 54.2, 36.2, 2.2, 0.4], ['lantern', 55.4, 32.5, 2.0], ['lantern', 59.4, 32.5, 2.0]],
    open: `
H: Make a ring! MAKE A RING! Next man to face Ser Wat! ...Anyone? Anyone at all?`,
    cast: [
      { who: 'Ser Wat Dunmore', at: [57.4, 34.2, 0], lines: `
Wa: Sire. I am to stand here until somebody puts me down. Nobody has. I have been here since four. I am getting hungry.
> wry | Shall I try, Wat? | Wa: I should put you down gently, sire. I have been told to be gentle with you until Friday. After Friday, less gentle.
> warm | You may stand down. The ham is yours. | Wa: Thank you, sire. I shall carry it to the gate. They did not get to watch.` },
      { who: 'Serjeant Hob Carter', lines: `
H: Eleven men he has thrown, Your Grace. Simm twice. Simm went back a second time. I have put him on a charge for optimism.` },
      { who: 'Prince Tam', lines: `
T: Ser Wat says the trick is to be a wall. I asked how. He said, do not move. Father, that cannot be the whole trick.
T: I am going to ask him again when he has had his ham.` },
      { who: 'Hale Garrick', lines: `
G: I wrestled him ONCE! Nine years ago! I have a rib that still tells me the weather!
G: Best day of my life! GO ON, WAT! Somebody fetch that man a second ham!` },
      { who: 'Ser Corwin Hale', lines: `
Co: I have a shilling on Wat, sire. Everyone has a shilling on Wat. The serjeant cannot find anyone to hold the other side of the bet.` },
      { who: 'Simm Carter', lines: `
Si: I nearly had him the second time, Your Grace. I got hold of a leg. It was like getting hold of the keep.` },
    ] });

  ev({ id: 'ev_lantern6', day: 6, period: 'freeB', title: 'The lantern night', blurb: 'Every house in Underwall sets a light for someone far from home. This year the town is carrying them up into the Great Court.', area: 'court', at: [26.1, 24.4, 0], ring: 3.1, crowd: 8,
    dress: courtSquare(true, groundLamps(22.6, 27.6, 29.6, 27.6, 6).concat(groundLamps(23.2, 21.2, 29, 21.2, 5))),
    open: `
-: The court is dark except for lanterns: on poles, on the ground, in hands. Nobody remembers why it is done. Everybody does it.
E: They asked to bring them up here this year. To the keep. I said the gate would stand open till the last one burned down.`,
    close: `
-: When you look back from the stair, every lantern in the court has been turned a little toward the tower.`,
    cast: [
      { who: 'Queen Elinor', lines: `
E: Mine is for my mother, in Aurenne. I have set one every year since I came. Nobody here ever asked me who it was for.
> warm | Who is it for, Elinor? | E: There. Six years, and he asks. It is for a woman who taught me to bite my thread. You would have been afraid of her.
> wry | I thought it was for the mule. | E: The mule has his own. Brose set it. It is that small crooked one by the well.` },
      { who: 'Princess Wren', lines: `
W: I am allowed up for one hour. I have made a list of who is far from home. It has four hundred names. I shall need more lanterns.
W: This one is for the children in the counting houses. I did not know how to write that on the paper. So I drew a door.` },
      { who: 'Ambrose Thistlewood', lines: `
A: A hundred and sixty lanterns, sire. I counted them in at the gate. I shall count them out. It is not that I distrust the town.
A: That small one is for a mule. I mention it before the Queen does.` },
      { who: 'Maren Dowe', lines: `
Maren: Two, Your Grace. I asked your gardener for two. He gave me them without a word and would not take a farthing.
Maren: Tib is afraid of the dark. I thought, if there is one lit somewhere with his name on it.` },
      { who: 'Joss Harrow', lines: `
J: I made the poles, Your Grace. Hazel, from the low garden. And I set one by the orchard gate. That one is not for a person.` },
      { who: 'Pim', lines: `
Pim: Mine is for my dog. He is not far from home. He is at home. But he did not get to come and I thought he should have one.` },
      { who: 'Rowan Tuck', lines: `
Ro: I have been asked not to announce anyone tonight, Your Grace. I am finding it very hard. I have announced three people quietly.` },
    ] });

  ev({ id: 'ev_market9', day: 9, period: 'freeA', title: 'Market day', blurb: 'It is market day in Underwall, the first since the meadow. The square will want to see that the King is in one piece.', area: 'market', at: [112.6, 33, 0], ring: 3.2, crowd: 6,
    dress: [['table', 109.8, 30.6, 2.4, 0.8], ['table', 113.8, 30.6, 2.4, 0.8], ['pole', 109.6, 30.4, 2.4], ['pole', 116.4, 30.4, 2.4], ['bunting', 109.6, 30.4, 116.4, 30.4, 2.3], ['barrel', 116.8, 33.4]],
    open: `
-: Bread and onions and wet wool. A space clears round you as you walk; and then, when you stop at a stall like anyone, it closes again.`,
    cast: [
      { who: 'Joan Crumb', lines: `
Joan: A loaf, Your Grace? Full weight. You may weigh it. Everyone weighs it now. I have had it weighed by a child of six.
Joan: Take two. One for the little Princess. Tell her it is from the back door.` },
      { who: 'Alder Pym', lines: `
Pym: Your Grace. Flour is up a farthing. Wool is down. Ale is honest this week, I have tasted all of it. It is a hard office.` },
      { who: 'Dickon Marsh', lines: `
Dickon: Twelve bales came through the Hollow, Your Grace. Counted in. I am telling the story at the Hart tonight. You are taller in it.
> wry | How much taller? | Dickon: A head. And you had a horse. I know you did not have a horse. A story wants a horse.
> warm | Tell it true, Dickon. It was the escort that did it. | Dickon: I shall tell it true on Sundays. The other six days it is a head taller.` },
      { who: 'Goody Sarn', lines: `
Sarn: Onions, Your Grace. From my own sill. Grown against your wall, so by rights half of each is yours. I shall keep the bottom half.` },
      { who: 'Wilf', lines: `
Wi: I am sent for two hundred eggs, Your Grace. The egg wife says there are two hundred in the basket. There are a hundred and ninety-six.
Wi: I have not said. I do not know how to say it to a grown person. ...Would you stand there while I do?` },
    ] });

  Stories.extra('Ser Lambert Vane', { role: 'knight', top: 0x7a2a2a, job: 'a knight of the eastern marches' }); Stories.WHO.Vane = 'Ser Lambert Vane';
  ev({ id: 'ev_tourney10', day: 10, period: 'freeB', title: 'The knights’ tourney', blurb: 'The household knights break blunted lances in the bailey. Ser Isolde has drawn Ser Bryn, and is delighted.', area: 'bailey', at: [64, 34.4, 0], ring: 3.4, crowd: 6,
    // Ser Lambert Vane's challenge (the mission matter-of-honour) is the centre of the day: taking it up opens the ride
    then: () => { const S = Game.S; if (S.flags.honour_taken && !S.missions['matter-of-honour']) Game.choose({ mission: 'matter-of-honour' }); },
    dress: [['pole', 59.6, 32.6, 2.6], ['pole', 68.6, 32.6, 2.6], ['bunting', 59.6, 32.6, 68.6, 32.6, 2.5], ['pole', 59.6, 36.6, 2.6], ['pole', 68.6, 36.6, 2.6], ['bunting', 59.6, 36.6, 68.6, 36.6, 2.5], ['bench', 61, 37.2, 2.6, 0.4], ['bench', 64.6, 37.2, 2.6, 0.4], ['stage', 62.6, 31.2, 3, 0.9]],
    open: `
Ro!: Ser Isolde Marrin, of Fenwick! Against Ser Bryn Oakes, captain of the guard, who has asked me to say that he does not approve!`,
    cast: [
      { who: 'Ser Isolde Marrin', lines: `
I: I have drawn the captain, sire! He has taught me everything I know. So he knows everything I know. It is a problem. I shall think of something new.
I: If I unhorse him, may I have the afternoon off? I shall need it. To run.` },
      { who: 'Ser Bryn Oakes', lines: `
B: She drops her point on the left. I have told her for two years. Today I am going to show her why, in front of the town.
> wry | And if she has mended it? | B: Then I shall be on my back in the straw, sire, and prouder than I shall let on.
> warm | Mind your knee. | B: Hm. My knee and I have an arrangement. It complains tomorrow.` },
      { who: 'Ser Lambert Vane', lines: `
Vane: Ser Lambert Vane, of the eastern marches. They say this king fights his own battles. I say a king should prove it. One pass, blunted, before the town.
> soldierly | Fetch me a lance, Ser Lambert. | G!: HA! I have one READY! I made THREE! I had a FEELING! | !honour_taken
> wry | Ask me again when my knights have finished embarrassing each other. | Vane: I shall, sire. I am a patient man. It is my only fault.` },
      { who: 'Ser Corwin Hale', lines: `
Co: I am not riding, sire. I am a bowman. I am keeping the book. Three to one on the captain. Garrick has bet a hammer on the girl.` },
      { who: 'Hale Garrick', lines: `
G: I made BOTH lances! So whoever wins, I win! That is smithing! ISOLDE! SLOW DOWN! Remember the NOTCH!` },
      { who: 'Prince Tam', lines: `
T: Ser Wat is not allowed to joust because nobody can find a horse that agrees to it. He is holding the lances instead. He is very good at it.` },
      { who: 'Queen Elinor', lines: `
E: In Aurenne we had tourneys with silk and trumpets. Here we have a smith shouting and a pie stall. I find I prefer it.` },
    ] });

  ev({ id: 'ev_fair11', day: 11, period: 'freeA', title: 'The harvest fair', blurb: 'The harvest fair is in the market square: pies to be judged, a fool to be suffered, and the last of the apples.', area: 'market', at: [112.6, 33, 0], ring: 3.3, crowd: 8,
    dress: [['table', 109.8, 30.6, 2.6, 0.8], ['table', 113.6, 30.6, 2.6, 0.8], ['pole', 109.4, 30.2, 2.5], ['pole', 116.6, 30.2, 2.5], ['pole', 109.4, 35.8, 2.5], ['pole', 116.6, 35.8, 2.5], ['bunting', 109.4, 30.2, 116.6, 30.2, 2.4], ['bunting', 109.4, 35.8, 116.6, 35.8, 2.4], ['garland', 109.4, 30.2, 109.4, 35.8, 2.4], ['garland', 116.6, 30.2, 116.6, 35.8, 2.4], ['barrel', 117, 33], ['barrel', 117, 33.7]],
    open: `
-: Bunting over the square, a trestle of pies, and every child in Underwall running one way while every goose runs the other.`,
    cast: [
      { who: 'Mistress Hilde Brask', lines: `
Br: I am judging the pies. Eleven pies. I have tasted nine and insulted four. That one is Goody Sarn's and it is BETTER THAN MINE and I shall say so if it kills me.
> wry | Will it kill you? | Br: It may. Stand by. ...Goody Sarn! First prize! There. I am still alive. Give me an ale.
> warm | That is handsome of you, Hilde. | Br: It is not handsome. It is accurate. I want the receipt, and she will not give it to a sore loser.` },
      { who: 'Pip', lines: `
P: Nuncle! I am juggling three apples and a truth. The truth is, I can only juggle two. Watch the third. It is about to become a windfall.` },
      { who: 'Master Godwin Pike', lines: `
Pk: I have bought a ribbon, Your Grace. It was not on any list. I do not know what came over me. It is green. Quite so.` },
      { who: 'Clary', lines: `
Cl: Gil Wainwright has asked me to walk the east wall with him tonight, Your Grace. He has asked me four times to be sure I heard.
Cl: I think he has something to say. I hope he gets to the end of it. He went white just asking about the wall.` },
      { who: 'Gil Wainwright', lines: `
Gi: Tonight, Your Grace. The eleventh. I have told her, the east wall, after the bell. I cannot run now. She has it in writing. Well, in saying.` },
      { who: 'Pim', lines: `
Pim: I won a goose! In the ring toss! He is called Seven. Da says we cannot keep him. Seven says we can.` },
    ] });

  ev({ id: 'ev_mummers12', day: 12, period: 'freeB', title: 'The mummers', blurb: 'The household is giving a play in the Great Court. It concerns a king, a goose, and liberties with the facts.', area: 'court', at: [26.1, 24.6, 0], ring: 3, crowd: 6,
    dress: courtSquare(true, [['stage', 24.2, 22.6, 3.8, 1.1], ['bench', 23.4, 25.6, 2.4, 0.4], ['bench', 26.6, 25.6, 2.4, 0.4]]),
    open: `
P: Gentles! The Tragical Comedy of the King Who Came Home! With a goose! The goose is played by a page, who has been promised a penny!`,
    close: `
-: The play ends with the goose crowned and the king pardoned. It is generally agreed to be the right way round.`,
    cast: [
      { who: 'Pip', at: [25.2, 24.3, 0], lines: `
P: I wrote it, nuncle. All of it. The good lines are mine. The bad lines are also mine, but I shall blame the herald.
P: You are in it. You are played by a broom. It was that or Ser Wat, and the broom had more range.` },
      { who: 'Rowan Tuck', at: [26.9, 24.3, 0], lines: `
Ro: I play the herald, Your Grace. It is a stretch. I have one line. It is, the King! I have been told to do it with less feeling.` },
      { who: 'Wilf', at: [26.1, 24.9, 0], lines: `
Wi: I am the goose, Your Grace. I have to hiss. I do not like to hiss at Lord Finch. I have been hissing at his hat.` },
      { who: 'Princess Wren', lines: `
W: It is not accurate. The king in the play wins a battle with a pie. I have made notes. There are eleven.
> wry | Shall I have the author arrested? | W: No. It is funny. I wrote that down too. It is note twelve. I was surprised by it.
> warm | It is only a play, Wren. | W: I know. That is why it is allowed to be wrong. I am enjoying it very much. Do not tell Pip.` },
      { who: 'Lord Aldous Finch', lines: `
F: There is precedent for a court play, Your Grace. In your grandfather's reign the fool was fined a groat for impersonating a chancellor.
F: I observe that this chancellor has a cushion up his robe. I shall not be fining anybody. But I have observed it.` },
      { who: 'Ser Humphrey Gault', lines: `
Ga: I ask it to be recorded that the costumes are the old curtains, Your Grace, and cost nothing. I also ask it recorded that I laughed. Once.` },
    ] });

  ev({ id: 'ev_mending15', day: 15, period: 'freeA', title: 'Mending day', blurb: 'After the engines, the whole keep is in the Great Court with needle, hammer and glue, mending what was broken.', area: 'court', at: [26.1, 24.4, 0], ring: 3, crowd: 5,
    dress: [['table', 22.8, 23.2, 2.6, 0.8], ['table', 27, 23.2, 2.6, 0.8], ['bench', 22.8, 25.4, 2.4, 0.4], ['barrel', 30.2, 24.6], ['barrel', 30.2, 25.3]],
    open: `
-: Trestles in the court, and on them everything the stones shook loose: shutters, pots, a harness, a saint with no nose.`,
    cast: [
      { who: 'Nan Rudd', lines: `
Na: Forty sheets, Your Grace, cut by glass. I am turning them sides to middle. They will not be pretty. They will be sheets.
Na: The nursery window is boarded. I have hung a curtain over the boards, with ducks on. So the little one does not look at wood.` },
      { who: 'Hale Garrick', lines: `
G: A KETTLE! They throw a stone the size of a pony at my wall and what do I mend? A kettle! Mistress Brask says the kettle comes FIRST!
G: She is right, mind. An army runs on tea. Hold this, sire. No, the hot end. I am JOKING. The other end.` },
      { who: 'Alys Fenn', lines: `
Al: It is ten o'clock, Your Grace. Fine. I am mending the good cloak. It was not the engines. It was the nail. I only thought I would sit with the others.` },
      { who: 'Brother Tam Oswin', lines: `
Os: Saint Orrin lost his nose, Your Grace. I am making him another out of wax. The Prince says it should be bigger. The Princess says it should be accurate.
Os: There is no portrait. I am giving him yours. I hope that is not treason.` },
      { who: 'Serjeant Hob Carter', lines: `
H: The lads are mending the east parapet, Your Grace. I have told them it is a punishment. It is not. It keeps their hands from shaking.` },
      { who: 'Goody Sarn', lines: `
Sarn: I walked up with my needle. Your wall kept the stones off my roof. I thought I would put a stitch in something of yours. It is only fair.` },
    ] });

  ev({ id: 'ev_cider16', day: 16, period: 'freeB', title: 'Pressing the cider', blurb: 'The Prince came home with apples in his shirt. Joss Harrow has the press out in the orchard, and there are lanterns in the trees.', area: 'garden', at: [11.6, 67.6, 0], ring: 2.8, crowd: 3,
    dress: [['barrel', 11.2, 66.4], ['barrel', 11.9, 66.4], ['table', 9.4, 68.8, 2.2, 0.8], ['lantern', 8.6, 66.2, 2.0, 1], ['lantern', 14.6, 66.4, 2.0, 1], ['lantern', 8.8, 69.8, 2.0, 1], ['lantern', 14.4, 69.6, 2.0, 1], ['garland', 8.6, 66.2, 14.6, 66.4, 2.0]],
    open: `
-: The orchard smells of bruised apples and woodsmoke. Somebody has hung lanterns in the old trees, and the press creaks like a ship.`,
    cast: [
      { who: 'Joss Harrow', lines: `
J: First pressing, Your Grace. Appleby fruit and our own. It wants a month. But there is always a cup that will not wait.
> warm | Then pour the cup that will not wait. | J: Here. Sharp as a pin. Your brother would not touch it till Christmas. I always thought he missed the best of it.
> wry | Is it safe? | J: It is cider, Your Grace. Nothing was ever safer, nor did less good.` },
      { who: 'Prince Tam', lines: `
T: I picked them! From a saddle! Well. Merrylegs stood under the tree and I picked them. That is from a saddle.
T: I am turning the press. Ser Wat says I may do one side. He does the other with one finger.` },
      { who: 'Ser Wat Dunmore', lines: `
Wa: The Prince rode well, sire. He fell off once. He got back on before I had finished walking over. I walked slowly on purpose.` },
      { who: 'Dunstan Reeve', lines: `
D: The old mare gets the pressings. She has earned them. She carried the heir of Harrowmark and never put a foot wrong. Except the gate.` },
      { who: 'Old Perrin', lines: `
Pe: I am here to see it barrelled properly, Your Grace. A gardener will put cider in anything. I caught him with a bucket.` },
      { who: 'Princess Wren', lines: `
W: Tam has told the story of his ride four times. The boar has got larger each time. There was no boar. I am keeping a tally.` },
    ] });

  ev({ id: 'ev_garden18', day: 18, period: 'freeB', title: 'The Queen’s garden', blurb: 'The Queen is receiving in the garden this evening, with lanterns among the roses, for Saltmere’s people and her own.', area: 'garden', at: [17.5, 67, 0], ring: 2.9, crowd: 3,
    dress: [['table', 15.5, 65, 2.6, 0.8], ['lantern', 14.3, 64.6, 1.9, 1], ['lantern', 20.5, 64.6, 1.9, 1], ['lantern', 14.3, 69, 1.9, 1], ['lantern', 20.5, 69, 1.9, 1], ['garland', 14.3, 64.6, 20.5, 64.6, 2], ['garland', 14.3, 69, 20.5, 69, 2]],
    open: `
E: Come and be civil, Edric. The Duchess has left the League for nothing at all, in writing, and I intend that she shall enjoy it.`,
    cast: [
      { who: 'Queen Elinor', lines: `
E: I have put the Duchess's factor next to Ser Humphrey. They are comparing rates of interest. I have never seen two men so happy.
E: You are doing well. You have not mentioned a mule in an hour.` },
      { who: 'Lady Sabine Crowe', lines: `
C: You will have noticed the glove, sire. Everybody has. Nobody has said so. This is a very polite kingdom.
> warm | It took courage to take it off, Sabine. | C: It took thirty years. Courage is quicker. But I thank you. The air is odd on it.
> just | Number two hundred and twelve reads their cipher. They should have thought of that. | C: They do not think of us as people who grow up, sire. It is the flaw in the whole design.` },
      { who: 'Lord Aldous Finch', lines: `
F: Forty years I kept the peace, Your Grace, by never once holding a party in a garden. I begin to think I have been doing it wrong.` },
      { who: 'Dame Ottilie', lines: `
O: The Princess Ada is asleep, Your Grace. I am here for one cup. I have left a brother of the chapel on guard. He was told not to sing.` },
      { who: 'Master Lorcan Reed', lines: `
R: I have told the Queen that night air is unwholesome. She has given me a cup of wine and told me to be unwholesome with the rest.` },
      { who: 'Greta Voss', lines: `
Gr: I have never been asked to a thing like this, Your Grace. The Queen said, the woman who was right about the wells is to have a chair. So I have a chair.` },
    ] });

  ev({ id: 'ev_play19', day: 19, period: 'freeB', title: 'The fool’s play', blurb: 'Queen Maud is in the keep, and the fool has been told to amuse her. He has written something. Everybody is worried.', area: 'W0', at: [10.8, 25.2, 0], ring: 2.6,
    dress: [['stage', 9.6, 26.4, 3, 0.9], ['lantern', 9.2, 26.2, 1.9, 1], ['lantern', 13, 26.2, 1.9, 1], ['garland', 7.6, 24.4, 14.2, 24.4, 2.3]],
    open: `
P: Your Graces, both of you, and the one from Aurenne who is pretending to be asleep! A song, of a king who came home lame!`,
    close: `
-: At the end the old Queen of Aurenne opens one eye and says, quite clearly, that she has heard worse at a coronation.`,
    cast: [
      { who: 'Pip', at: [11, 27.6, 0], lines: `
P: She is not asleep, nuncle. I saw her foot tap. I am going to do the verse about her hat. Pray for me.
P: If I am hanged, I leave you my bells. They are paste.` },
      { who: 'Queen Elinor', lines: `
E: My aunt has not laughed in public since the year of the comet. If he manages it I shall give him a pension.
E: Sit by me. If she looks at you, look sensible.` },
      { who: 'Prince Tam', lines: `
T: Great-aunt Maud gave me a dagger. Mother took it. Great-aunt Maud gave me another when Mother was not looking. I like her.` },
      { who: 'Princess Wren', lines: `
W: I am sitting on her left. It is the side she can hear on. She has told me twice to stop explaining the jokes. I shall stop at the next one.` },
      { who: 'Mistress Hilde Brask', lines: `
Br: Forty lances she brought, as LUGGAGE, and every one of them wants feeding! I have not sat down since Tuesday! ...Is that the fool? Is he doing the hat?` },
      { who: 'Ser Bryn Oakes', lines: `
B: I am watching the doors, sire. Somebody should. Forty strange lances in the hall and the fool singing about a queen's hat. I do not approve of any of it.` },
    ] });

  ev({ id: 'ev_march20', day: 20, period: 'freeB', title: 'The night before the march', blurb: 'The Host marches on Fenwick in the morning. Tonight there are fires in the bailey, and nobody is quite ready to go to bed.', area: 'bailey', at: [60, 35, 0], ring: 3.2, crowd: 6,
    dress: [['fire', 58, 34.4], ['fire', 62.6, 36], ['bench', 56.2, 36.4, 2.2, 0.4], ['bench', 60.8, 32.6, 2.2, 0.4], ['barrel', 64.6, 34]],
    open: `
-: Two fires in the bailey, and round them the people who will march and the people who will watch them go.`,
    cast: [
      { who: 'Ser Isolde Marrin', lines: `
I: It is my street tomorrow, sire. I know which houses have cellars. I drew the captain a map. He said it was the first useful thing I had ever done sitting down.
> just | You ride in the van. With the line. Not ahead of it. | I: With the line. I have a notch on my sword to remind me. Garrick put it there. It works. I hate it.
> warm | We will find her, Isolde. | I: Blue door. A step that tips. If you see it before I do, mind the step.` },
      { who: 'Ser Bryn Oakes', lines: `
B: Seven hundred men, forty wagons, one chamberlain who was told to stay home. I have checked the axles. All of them. Do not ask why.` },
      { who: 'Ser Wat Dunmore', lines: `
Wa: Cael wishes to come, sire. I have said no. He asked why. I said, because you are ten. He said that is not a reason in the hills. It is a reason here.` },
      { who: 'Ser Corwin Hale', lines: `
Co: I shall make a joke tomorrow, sire. I am saving it. Tonight I am only going to sit by this fire and be glad it is not an engine.` },
      { who: 'Hale Garrick', lines: `
G: Every blade in this Host has been across my wheel! Seven hundred! I have NO SKIN on my thumbs! Worth it! EVERY ONE!
G: You come back, sire. And bring my blades. I know each of them by name. Do not tell the lads I named them.` },
      { who: 'Ambrose Thistlewood', lines: `
A: Four hundred small blankets, sire. In the last wagon. Ser Humphrey asked what an army wants with small blankets.
A: I said that I expected to meet some small people. He signed it. He did not say anything. He is not a bad man.` },
      { who: 'Serjeant Hob Carter', lines: `
H: The lads have written their letters, Your Grace. Simm wrote three. He does not know three people. I think one is to his dog.` },
    ] });

  ev({ id: 'ev_home22', day: 22, period: 'freeA', title: 'The homecoming', blurb: 'The carts are coming in from Fenwick. The whole town is in the market square to count them home.', area: 'market', at: [112.6, 33, 0], ring: 3.2, crowd: 8,
    dress: [['pole', 109.4, 30.2, 2.5], ['pole', 116.6, 30.2, 2.5], ['bunting', 109.4, 30.2, 116.6, 30.2, 2.4], ['garland', 109.4, 30.2, 109.4, 35.6, 2.3], ['garland', 116.6, 30.2, 116.6, 35.6, 2.3], ['pole', 109.4, 35.6, 2.5], ['pole', 116.6, 35.6, 2.5], ['table', 110.6, 30.8, 3, 0.8]],
    open: `
-: The square is full, and oddly quiet. Then the first cart comes under the arch, and it is all children, asleep, and nobody can cheer.`,
    close: `
-: Up at the keep the cracked bell begins. It is not a sweet note. The whole square turns to it and smiles.`,
    cast: [
      { who: 'Ned Crumb', lines: `
Ned: Four hundred small loaves, Your Grace. I baked all night. Every one who gets down from a cart gets one in the hand. Nobody has to knock.` },
      { who: 'Joan Crumb', lines: `
Joan: They take the loaf and then they look for who to give it back to. Every one of them. Somebody has taught them nothing is theirs.
Joan: I say, it is yours, eat it. Some of them cry. I had not thought bread could do that.` },
      { who: 'Jory Marsh', lines: `
Jory: The forty marched, sir. With our own pikes. We held the causeway end. Nobody ran. I have it in my book. It is a better entry than the last.` },
      { who: 'Agnes Thorne', lines: `
Agnes: I am looking for a face, Your Grace. Like every woman here. I shall know in an hour. Do not say anything kind to me till then.` },
      { who: 'Brother Luke', lines: `
L: Master Garrick is at the rope himself, Your Grace. He says nobody else rings it loud enough. It can be heard at Appleby.` },
      { who: 'Dickon Marsh', lines: `
Dickon: I drove the third cart, Your Grace. Nineteen children. One of them held the reins a mile. I shall not need to make that story any taller.` },
    ] });

  ev({ id: 'ev_wedding25', day: 25, period: 'freeB', supper: true, title: 'A wedding in the kitchen', blurb: 'Tobin and Marta, under-cooks, are to be married in the kitchen this evening. Mistress Brask has been hiding a cake for a week.', area: 'W0', at: [10.4, 33.4, 0], ring: 2.2,
    dress: [['garland', 8, 31.2, 12.8, 31.2, 2.2], ['garland', 8, 35.8, 12.8, 35.8, 2.2], ['lantern', 8, 31.2, 2.0], ['lantern', 12.8, 31.2, 2.0], ['lantern', 8, 35.8, 2.0], ['lantern', 12.8, 35.8, 2.0]],
    open: `
Br: QUIET! All of you! He asked her over burnt onions and she said yes over burnt onions and they will be WED over burnt onions! Tobin! Burn some onions!`,
    close: `
-: The cake is cut with the big cleaver. The first slice is carried up to the high table, to a place where nobody is sitting yet, in case he comes in late.`,
    cast: [
      { who: 'Tobin', lines: `
To: Your Grace! I did not think. A king, at my wedding. In the kitchen. I have flour on me. I always have flour on me.
To: She said yes on the nineteenth. I have not put salt in anything right since. Mistress Brask says it will pass.` },
      { who: 'Marta', lines: `
Ma: He asked me while the onions were catching, Your Grace. He had to choose, me or the pan. He let the pan burn. That is when I knew.
> warm | A good choice. I wish you long years of it. | Ma: Thank you, Your Grace. I shall make him scrub the pan, mind. Love is love and a pan is a pan.
> wry | Mistress Brask forgave the onions? | Ma: She shouted for an hour. Then she went and hid a cake. We all knew where. We all pretended.` },
      { who: 'Mistress Hilde Brask', lines: `
Br: A week I hid that cake! Behind the flour! EVERY one of them knew and not a crumb gone. That is a good kitchen. That is MY kitchen.
Br: I am not crying. It is the onions. I told him to burn them for exactly this.` },
      { who: 'Master Godwin Pike', lines: `
Pk: I have brought the butter, Your Grace. Sixty-five pounds. I carried it down myself. I was a scullion in this kitchen. I know the way.` },
      { who: 'Jess', lines: `
Je: I wrote their names on the cake, Your Grace! In currants! T, O, B, and then I ran out of currants. But it is plainly him.` },
      { who: 'Old Perrin', lines: `
Pe: I have brought up a small cask, Your Grace. Not the one. A good one, though. A kitchen wedding wants a good one.` },
    ] });

  ev({ id: 'ev_eve27', day: 27, period: 'freeB', title: 'The long eve', blurb: 'The Host marches for Vane’s Gate at dawn. Tonight the whole keep is in the Great Court, with fires, and nobody will be sent to bed.', area: 'court', at: [26.1, 24.4, 0], ring: 3.2, crowd: 6,
    dress: [['fire', 23.6, 24.2], ['fire', 28.6, 24.6], ['bench', 22.2, 26, 2.4, 0.4], ['bench', 27.6, 22.6, 2.4, 0.4]].concat(groundLamps(22.2, 21.4, 30, 21.4, 6)).concat(groundLamps(22.2, 27.6, 30, 27.6, 6)),
    open: `
-: Two fires in the Great Court and the whole household round them: cooks beside knights, the children up late, and the gate standing open to the town.`,
    cast: [
      { who: 'Queen Elinor', lines: `
E: I am not going to say anything wise. I have been wise all month. Tonight I am only going to sit where I can see you.
> warm | Then I shall sit where you can. | E: Good. Do not talk. You will only say something sensible and I shall cry.
> just | The children stay up? | E: The children stay up. If they are to remember a night, let it be this one, and not tomorrow.` },
      { who: 'Prince Tam', lines: `
T: I have counted the stores for the march. Brose checked it. He found nothing wrong. He looked for a long time. Then he shook my hand.` },
      { who: 'Princess Wren', lines: `
W: I have written everybody's name down. Everybody who is marching. Seven hundred and twelve. So that I can cross them back in when they come home.
W: I have left a space at the bottom. For anyone I forgot. I do not want to have forgotten anyone.` },
      { who: 'Hale Garrick', lines: `
G: I am not shouting tonight, sire. I have decided. One night. Out of respect.
G: ...It is VERY HARD. HOW DO PEOPLE DO IT? Sorry. Sorry. I am stopping now.` },
      { who: 'Master Godwin Pike', lines: `
Pk: There is a siege allowance of candles, Your Grace. Forty a night. I mention it only because I have been looking at the east windows.` },
      { who: 'Clary', lines: `
Cl: Gil is on the gate tonight and marching in the morning, Your Grace. I have hung a sheet on the east side. He will know.` },
      { who: 'Greta Voss', lines: `
Gr: I have a copper of hot water going for every man who wants a wash before he marches. A clean army, Your Grace. It is my whole contribution and I am proud of it.` },
    ] });

  ev({ id: 'ev_bells29', day: 29, period: 'freeA', title: 'The bells', blurb: 'The cracked bell has been ringing since dawn, and the town has come up into the court without being asked.', area: 'court', at: [26.1, 24.4, 0], ring: 3.1, crowd: 8,
    dress: [['pole', 21.6, 22.2, 2.5], ['pole', 30.6, 22.2, 2.5], ['garland', 21.6, 22.2, 30.6, 22.2, 2.4], ['pole', 21.6, 26.4, 2.5], ['pole', 30.6, 26.4, 2.5], ['garland', 21.6, 26.4, 30.6, 26.4, 2.4], ['table', 24.6, 23.4, 3, 0.8]],
    open: `
-: It was won. The town has come up to the court to say so, and finds that it does not know what to do with its hands.`,
    cast: [
      { who: 'Brother Luke', lines: `
L: We rang for the victory at dawn, Your Grace. Then somebody told us. We did not stop. We only rang slower.` },
      { who: 'Hale Garrick', lines: `
G: I rang it, sire. All night. For him. He told me once I was too loud. I said, somebody has to be. He wrote it down.
G: I am going to be quiet for one day. Then I am going to be loud for the both of us. He would enter that as fair.` },
      { who: 'Mistress Hilde Brask', lines: `
Br: I have put bread on that table and nobody is eating it. Eat, all of you. He would say eat first. He said it to kings.` },
      { who: 'Wilf', lines: `
Wi: I counted everyone in at the gate, Your Grace. Out loud. It is what he did. Some of them cried when I said their number. I said names, after that.` },
      { who: 'Dame Ottilie', lines: `
O: I have brought the Princess Ada down, Your Grace. She ought to hear the bell. It is hers, in part. There is a nursery handbell in it.` },
      { who: 'Goody Sarn', lines: `
Sarn: My kettle is in that bell. I can hear it. The flat note, that is the kettle. I am very proud of the flat note.` },
    ] });

  ev({ id: 'ev_lantern30', day: 30, period: 'freeB', title: 'The last lantern night', blurb: 'After the Honours, the town sets its lanterns again, in the Great Court, for everyone who did not come home. And one for a mule.', area: 'court', at: [26.1, 24.4, 0], ring: 3.2, crowd: 8,
    dress: courtSquare(true, groundLamps(22.2, 27.6, 30, 27.6, 7).concat(groundLamps(22.2, 21.2, 30, 21.2, 7)).concat(groundLamps(24, 24.4, 28.2, 24.4, 4))),
    open: `
-: A lantern for every name that was read on the meadow, ours and theirs. The court is brighter than it has ever been.`,
    close: `
-: Somebody has turned every lantern a little toward the tower again. You find that you are the one who turns the last.`,
    cast: [
      { who: 'Queen Elinor', lines: `
E: I set my mother's. And I set his beside it. I thought they would have got on. She would have checked his sums.` },
      { who: 'Prince Tam', lines: `
T: I counted the lanterns. His way. Six hundred and four. Then Wren counted, and got six hundred and five. We found it. Somebody had lit one for a goose.` },
      { who: 'Princess Wren', lines: `
W: I crossed them back in, Father. Everyone who came home. There are forty-one I could not cross. I have not rubbed them out. I am going to learn them.` },
      { who: 'Osbert Pell', lines: `
Pell: Forty-one cards, Your Grace, and now four hundred more to write. Names large, numbers small. I have asked the guild for ink. They sent it without a bill.` },
      { who: 'Maren Dowe', lines: `
Maren: I set none this year, Your Grace. I have nobody far from home. I only came to hold one for somebody who has.` },
      { who: 'Ser Bryn Oakes', lines: `
B: That small crooked one by the well. I lit that. Do not tell anyone. He would have said I had it at the wrong angle.` },
      { who: 'Pip', lines: `
P: I have one true line, nuncle. I kept it in a pocket. And the people said, he is ours. I think tonight is what it was for.` },
    ] });
})();
