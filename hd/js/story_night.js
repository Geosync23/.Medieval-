'use strict';
/* story_night.js — the night (docs/DESIGN.md 21.1 `night`): a bedtime story for the children, a word with the Queen;
 * and the standing activities that keep a free period from ever being empty (21.2, tier 7).
 * Bedtime stories and activities come round again once they have all been taken (`repeat`). */
(function () {
  const sit = Stories.sit, arc = Stories.arc;
  const BED = { T: 'b.tam', W: 'b.wren' };

  /* ---- bedtime stories: the king reads, the children interrupt ---- */
  arc('bedtime', { tier: 'family', title: 'A bedtime story', who: 'Prince Tam', repeat: true, about: 'Reading to the children, with interruptions.' });
  sit({ id: 'bed1', arc: 'bedtime', title: 'Bedtime: the mule of Harkness', blurb: 'The children want a story. Not from a book. The one about the mule.', where: 'bedsides', who: ['Prince Tam', 'Princess Wren'], seats: BED, kind: 'read', period: 'night', from: 3, lines: `
T: The mule. The mule! Brose says you tell it wrong.
K: Once there was a mule, at a place called Harkness, and he would not cross a ford.
W: Why would he not? Mules are sure-footed. It is in the bestiary.
K: Because he was clever. He knew the water was deep. So the quartermaster said, very well, he is rations.
T: You cannot EAT him!
K: That is what the mule thought. So that night he crossed the ford by himself, with the flour on his back, to show them.
W: That is not why. He crossed because the wounded men were on the other side. Brose told me.
> warm | Brose tells it better. That is the true ending. | W: I thought so. You may use it. I shall not charge.
> wry | Who is telling this story? | T: You are. But she is right. And he had a name. It was Bishop. Because he looked down on people.
K: And he lived to be thirty, and never carried flour again.
T: Is that true?
K: It is true enough to sleep on. Eyes shut.` });
  sit({ id: 'bed2', arc: 'bedtime', title: 'Bedtime: the giant’s boots', blurb: 'A story from the big book, tonight. The one with the giant.', where: 'bedsides', who: ['Prince Tam', 'Princess Wren'], seats: BED, kind: 'read', period: 'night', from: 3, lines: `
K: There was a giant who lived on Greywall, and every step he took made a valley.
T: How big were his boots?
K: As big as this keep.
W: Then he could not have lived on Greywall. It is not wide enough. He would have had one foot in Aurenne.
K: He did have one foot in Aurenne. That is why they are so cross there.
T: Did a knight kill him?
K: No. A cobbler did the business. She said, your boots are worn through, sit down, and he sat. He is sitting there yet. That is the hill.
> wry | And the moral is, mend your boots. | W: That is not a moral. That is Brose. He has got into the book.
> warm | And the moral is, sit down when you are tired. | T: I am not tired. ...What happened to the cobbler?
K: She was made queen of the valley, and nobody ever had cold feet again.
W: That one is accurate. I have noticed it about queens.` });
  sit({ id: 'bed3', arc: 'bedtime', title: 'Bedtime: the goose who was king', blurb: 'The Prince has asked for one about a goose. The Princess has asked that it be short.', where: 'bedsides', who: ['Prince Tam', 'Princess Wren'], seats: BED, kind: 'read', period: 'night', from: 4, lines: `
K: There was a kingdom that could not agree on a king. So they said, the next creature through the gate shall have the crown.
T: And it was a goose!
K: It was a goose. A large one. She walked in, looked at the court, and bit the chancellor.
W: Was that her first act of state?
K: It was. And the people said, at last, a ruler who says what she thinks.
T: Did she go to war?
K: Once. She hissed at the enemy until they went home. It took an afternoon. Nobody was hurt but a duke.
> wry | She reigned forty years and never signed a thing. | W: Then nothing she did can be overturned. That is quite clever, for a goose.
> warm | And every night she slept in the royal bed, sideways. | T: Like Ada! Ada sleeps sideways. Is Ada a goose?
K: Ada is a princess. The difference is very slight at that age. Lie down.` });
  sit({ id: 'bed4', arc: 'bedtime', title: 'Bedtime: the star with no name', blurb: 'The Princess has a question about a star, and would like the answer to be a story.', where: 'bedsides', who: ['Prince Tam', 'Princess Wren'], seats: BED, kind: 'read', period: 'night', from: 6, lines: `
W: There is a star over the east tower that is not in Master Reed's chart. I checked. What is it called?
K: It has no name. That is its story. All the others were named by kings. That one came late.
T: Late to what?
K: To the naming. It had stopped on the way, to light somebody home across a marsh.
W: A star cannot stop. They are fixed. Except the wanderers, and those are on the chart.
K: This one stopped. And when it got to its place, all the names were gone. So it has none. It only has what it did.
> warm | So when you see it, you may call it what you like. | W: Then I shall call it Home. It is four letters. It fits on the chart.
> wry | Master Reed says it is a smudge on his lens. | T: I like it better as a star. Can I name the smudge?
T: I would have called it Bishop.
K: You may each have it, on alternate nights. Sleep.` });
  sit({ id: 'bed5', arc: 'bedtime', title: 'Bedtime: the soldier and the soup', blurb: 'The Prince wants a battle. The Princess wants no battles. There is a story that has it both ways.', where: 'bedsides', who: ['Prince Tam', 'Princess Wren'], seats: BED, kind: 'read', period: 'night', from: 8, lines: `
T: A battle one. A real one. With you in it.
K: There was a soldier, far from home, the night before a battle. And he was hungry, and all he had was a stone.
W: This is stone soup. I know this one. It is a trick.
K: It is. He put the stone in a pot, and said, what a fine soup, it only wants an onion. And a man from the other camp had an onion.
T: The OTHER camp? The enemy?
K: They were all hungry. One brought a carrot. One brought salt. By midnight both armies were round one pot.
T: And then they fought?
> warm | In the morning nobody could remember what for. So they went home. | W: Is that true? Did that happen to you?
> just | In the morning they fought. But they were sorry to. It is not nothing, to be sorry. | T: Oh. ...I thought it would feel better than that. A battle one.
K: Something like it happened. Once. Brose found the onion.
W: Of course he did.` });
  sit({ id: 'bed6', arc: 'bedtime', title: 'Bedtime: the man with forty-one keys', blurb: 'The children have asked for a story about him. They have been waiting to ask.', where: 'bedsides', who: ['Prince Tam', 'Princess Wren'], seats: BED, kind: 'read', period: 'night', from: 29, lines: `
W: Tell one about him. A true one. I shall know if it is not.
K: There was a man with forty-one keys. And everybody thought the keys were for doors.
T: What were they for?
K: One was for the flour. One was for the wine. One was for a box where he kept a drawing a boy once made him, of a horse.
T: ...My horse? The one from the psalter?
K: And one was for nothing at all. He gave that one away, to a man who needed something to look after.
W: And the forty-first?
> warm | The forty-first he gave to a baby. To chew. He said she understood the terms. | W: On loan. I witnessed it. That is all true, so far.
> just | The keys were never for doors. They were for people. He was just too shy to say. | T: He told me a sword was for standing watch. I think the keys were, too.
K: And when he had given them all away, the house was open, and stayed so.
W: That is the end. Do not add to it. It is accurate.` });

  /* ---- a word with the Queen, last thing ---- */
  arc('pillow', { tier: 'family', title: 'A word with the Queen', who: 'Queen Elinor', about: 'Last thing at night, by her fire.' });
  sit({ id: 'pillow1', until: 7, arc: 'pillow', title: 'The Queen, last thing', blurb: 'Elinor is brushing her hair by the fire and has saved up three things to tell you.', where: 'qroom', seats: { E: 'n2.qchair' }, kind: 'sit', period: 'night', from: 2, lines: `
E: Three things. One, you ate. I watched. Two, Tam has named his wooden sword. It is called Wat.
K: And the third?
E: The third is that I was frightened this fortnight, and I did not say so, and now I have.
> warm | I am sorry I frightened you. | E: Do not be sorry. Be upright. It is all I ask. That, and that you stop giving the dog your crusts.
> wry | I was only resting my eyes. For fourteen days. | E: You asked me to marry you twice in the fever. I said I would consider it.
E: Go to bed, Edric. The kingdom will be there in the morning. I have checked.` });
  sit({ id: 'pillow2', until: 13, arc: 'pillow', title: 'The Queen reads your letters', blurb: 'She has been through the day’s letters so you need not. There is a summary.', where: 'qroom', seats: { E: 'n2.qchair' }, kind: 'sit', period: 'night', from: 5, lines: `
E: I have read your letters. Eleven. Two want money. Four want to be noticed. One is from a man who has invented a new kind of plough.
K: And the others?
E: Three are from my aunt, to you, about me. I have answered them as you. You were very firm.
> wry | What did I say? | E: That your wife is a paragon and you will hear no more about her posture. You signed it with a flourish. I thought it suited you.
> warm | What should I do without you? | E: Read your own letters, and marry the plough man. Fortunately it does not arise.
E: The last is from a child in Appleby. It is a drawing of you fighting a pig. You are losing. I have had it framed.` });
  sit({ id: 'pillow3', until: 13, arc: 'pillow', title: 'The Queen and the first dead', blurb: 'After the meadow. She is not brushing her hair. She is waiting up.', where: 'qroom', seats: { E: 'n2.qchair' }, kind: 'sit', period: 'night', from: 8, lines: `
E: You said their names at supper. All nine. I did not know you knew them.
K: Brose had them written down. I only read.
E: You did not only read. You stopped at Hal Hackett, because his brother was serving the bread. I saw you find the brother's eye.
E: Nobody taught you that. They do not teach it in Aurenne. They read the dead off a list and go in to dinner.
> warm | I wish I had not needed to learn it. | E: I know. That is why you are good at it. Come here. You are allowed to be tired.
> just | Nine. There will be more before it is done. | E: There will. And you will say every name, and I will sit beside you while you do it.
E: Sleep. I will wake you if the wall falls down. It will not.` });
  sit({ id: 'pillow4', until: 26, arc: 'pillow', title: 'The Queen counts the children', blurb: 'She has been in to look at each of them, twice. She will tell you they are asleep.', where: 'qroom', seats: { E: 'n2.qchair' }, kind: 'sit', period: 'night', from: 14, lines: `
E: Tam is asleep with a wooden sword. Wren is asleep on a treaty. Ada is asleep sideways. I have counted them twice.
K: A stone fell under that window today.
E: I know where it fell. I went down and stood on the place. I wanted to be angrier than I was afraid.
> warm | Did it work? | E: For about a minute. Then I was only a woman standing on some gravel. So I came up and counted them again.
> just | They will not get another stone over that wall. I swear it. | E: Do not swear it. Do it. You are much better at doing than swearing.
E: Dame Ottilie is sitting up. She says she is not, she is merely not lying down. I have given up arguing.` });
  sit({ id: 'pillow5', until: 27, arc: 'pillow', title: 'The Queen, before the Gate', blurb: 'The last night before the Host marches for Vane’s Gate. She has decided not to be wise.', where: 'qroom', seats: { E: 'n2.qchair' }, kind: 'sit', period: 'night', from: 27, lines: `
E: I am not going to tell you to be careful. You will not be, and then I shall have wasted it.
K: What will you tell me?
E: That I was sent here at eighteen to marry a second son nobody wanted. And that I want him. I thought you should have that in writing. So to speak.
> warm | I have wanted you since the portrait. The one that was sat on. | E: You said sensible. I am never going to let you forget sensible. You will have to live fifty years to hear the end of it.
> wry | Is this the sensible thing to say to a man the night before? | E: It is the only thing. Everything else has been said by the council, at length.
E: Come back, Edric. I have no other instructions.` });
  sit({ id: 'pillow6', arc: 'pillow', title: 'The Queen, after', blurb: 'She has put a second chair by the fire. She does not say who used to stand there.', where: 'qroom', seats: { E: 'n2.qchair' }, kind: 'sit', period: 'night', from: 29, lines: `
E: You ate. I watched. That is one thing.
K: And the second?
E: Wilf ruled tomorrow's page. Tam counted the stores. Wren read the last line of the ledger aloud and did not cry till after. That is three, I have lost count.
E: He would have had the count.
> warm | It is a good house, he said. | E: It is. He made a great deal of it. We shall have to do the rest ourselves. I find I am not afraid to.
> just | I do not know how to do this without him. | E: Nor do I. So we shall do it badly, together, until it is not bad. That is how he did it. He told me so.
E: Go to bed. The kingdom will be there in the morning. I have checked. I shall go on checking.` });

  /* ---- standing activities: always something to do.  `mini` names a game from game_minis.js when it is there ---- */
  const act = (id, title, o) => { arc(id, { tier: 'activity', title, who: o.who, repeat: true }); (o.sits || [o]).forEach((s, i) => sit(Object.assign({ id: id + (i + 1), arc: id, title, blurb: o.blurb, where: o.where, who: o.who ? [o.who] : [], from: o.from || 2, mini: o.mini, then: o.then, kind: o.kind }, s))); };
  act('a_practice', 'Weapons practice with Garrick', { who: 'Hale Garrick', where: 'trainroom', blurb: 'The master-at-arms is at the rack and would like to hear you sweat.', then: () => { if (typeof Drill !== 'undefined' && Drill.open) Drill.open(); }, sits: [
    { lines: `
G: SIRE! Pick one! Any one! They are all sharp, I did them this morning, I was BORED!
G: Ten swings to warm, then we see what the fever left. Do not look at the captain. He is not teaching. He is only disapproving.` },
    { lines: `
G: There he is! Again! That is the way! A blade is like a horse, it wants riding every day or it forgets who you are!
G: Take one down! And hit the dummy like it owes you MONEY!` }] });
  act('a_posts', 'A turn at the posts with Tam', { who: 'Prince Tam', where: 'pells', kind: 'teach', blurb: 'The Prince is at the practice posts. He would like to be watched for a quarter of an hour.', sits: [
    { lines: `
T: Father! Watch this one. No, wait. Watch THIS one. That one did not count.
K: Feet.
T: I know, feet. ...There. Was that it? It felt like it.
K: That was it. Again, and do not tell your arm about it this time.` },
    { lines: `
T: Ser Wat says ten good cuts are better than fifty bad ones. I have done four good ones. I am resting between.
K: Show me the fifth.
T: ...That was a bad one. Does it still count as resting?
K: It counts as five. Again.` }] });
  act('a_hunt', 'A morning’s hunt', { who: 'Dunstan Reeve', where: 'stable', mini: 'falconry', blurb: 'Dunstan Reeve has the grey saddled and a hawk that wants flying.', lines: `
D: He is saddled, sire. He saw me fetch the bridle and has been pretending not to care ever since.
D: The old king's hawk is on the block. She has not been flown since autumn. She will sulk, and then she will be magnificent.
K: Where is the game?
D: Hares on the moor side. Partridge by the weir. Or you may simply ride, and call it a hunt. I shall not tell.` });
  act('a_bath', 'The bath house', { who: 'Greta Voss', where: 'bathdoor', blurb: 'Greta Voss has the water hot. She had a feeling.', then: () => { try { const sp = GameUI.SPOTS.find(q => q.id === 'bath'); if (sp && GameUI.useSpot) GameUI.useSpot(sp); } catch (e) { console.error(e); } }, lines: `
Gr: The water is hot, Your Grace. I had a feeling. And it is from the high well, drawn this morning, so you may sit in it without a physician.
Gr: In you go. Nobody petitions a man in a bath. It is the one law this kingdom has always kept.` });
  act('a_town', 'A walk in the town', { where: 'market', blurb: 'Out of the east gate and into Underwall, to be seen buying a pie like anybody.', lines: `
-: The market square. Somebody is selling eels. Somebody is arguing about a ribbon. A space clears round you, and then, when you do nothing royal, closes again.
-: It is your town. It is a good one to walk about in. There is no hurry.` });
  act('a_map', 'The map table', { who: 'Lord Aldous Finch', where: 'maptable', blurb: 'Lord Finch is at the map table with the neighbours laid out in wood.', then: () => { try { if (GameUI.mapTable) GameUI.mapTable(); } catch (e) { console.error(e); } }, lines: `
F: Your Grace. The neighbours, in wood. Aurenne in blue, Saltmere in green, the clans in whatever the carver had left.
F: Drossen is the grey one. I regret that it is also the largest. One hopes the carver was a pessimist.` });
  act('a_pond', 'Fishing the garden pond', { who: 'Joss Harrow', where: 'pond', mini: 'fishing', blurb: 'The gardener has two rods and a pond full of carp that have never been troubled.', lines: `
J: Carp, Your Grace. Your grandfather stocked it. They are fat and stupid and they have never met a hook. It is hardly fair.
J: I brought two rods. I shall not talk. That is the whole point of it.` });
  act('a_conkers', 'Conkers in the garden', { who: 'Princess Wren', where: 'rose', mini: 'conkers', from: 4, blurb: 'The Princess has a conker on a string and a theory about vinegar.', lines: `
W: I have soaked it in vinegar and baked it. That is not cheating. There is no rule. I looked.
W: Tam says a prince does not need vinegar. Tam has lost six. Would you like to be seventh?` });
  act('a_bells', 'Ring the bell', { who: 'Brother Luke', where: 'statue', mini: 'bellringing', from: 20, blurb: 'The cracked bell wants ringing for the hour, and Brother Luke’s arms are tired.', lines: `
L: Your Grace. It wants twelve pulls for noon, and I have done a hundred today already. Would you? It is good for the shoulders.
L: Pull, and let it rise. Do not fight it. It is cracked, not weak.` });
})();
