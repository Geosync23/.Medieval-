'use strict';
/* story_plots.js — the side plots (docs/DESIGN.md 21.2, tier 3): twelve small stories that begin in a matter heard at
 * court (`seed`: the case in game_data.js / game_story.js) and spill out into appointments in a free period; some touch
 * a ride (`ride`).  Each has one clean twist.  None changes a ruling or the fixed plot: they are written to be true
 * whichever way the king ruled, and a king who missed the hearing is told enough in the first appointment. */
(function () {
  const sit = Stories.sit, arc = Stories.arc, X = Stories.extra;
  X('Ned Crumb', { apron: true, top: 0xc9b48a, job: 'baker, of Underwall' }); X('Joan Crumb', { fem: true, apron: true, top: 0x8a6a3a, job: 'the baker\'s wife' });
  X('Alder Pym', { top: 0x4a7a7a, hat: 2, job: 'ale-conner and bread-weigher' }); X('Osbert Pell', { top: 0x3a3a4a, hat: 1, job: 'collector of taxes' });
  X('Agnes Thorne', { fem: true, top: 0x4a4a52, job: 'widow, of Smith\'s Row' }); X('Goody Sarn', { fem: true, top: 0x7a5a6a, hair: 0x9a9a9a, job: 'of Wall Lane' });
  X('Marn the drover', { top: 0x8a6a3a, hat: 3, job: 'drover, of the hill road' }); X('Pim', { child: true, top: 0x4f7a48, job: 'the drover\'s boy' });
  X('Wynn Hallow', { top: 0x6a6a5a, job: 'cooper, late of the Fen March' }); X('Dickon Marsh', { top: 0xa85a3a, hat: 1, job: 'carter' }); X('Jory Marsh', { top: 0x5a5a4a, job: 'late of the Host' });
  X('Cael', { child: true, top: 0xb8a888, hair: 0xb5532a, job: 'squire to Ser Wat, of the Skarn hills' }); X('Old Hob', { top: 0x7a7a6a, hair: 0x9a9a9a, hat: 3, job: 'shepherd of Harrow Moor' });
  X('Maren Dowe', { fem: true, top: 0x5a6a7a, job: 'weaver, late of Fenwick' }); X('Tib Dowe', { child: true, top: 0x8a8272 }); X('Annot Dowe', { child: true, fem: true, top: 0x8a8272 });
  Object.assign(Stories.WHO, { Ned: 'Ned Crumb', Joan: 'Joan Crumb', Pym: 'Alder Pym', Pell: 'Osbert Pell', Agnes: 'Agnes Thorne', Sarn: 'Goody Sarn', Marn: 'Marn the drover', Wynn: 'Wynn Hallow', Dickon: 'Dickon Marsh', Jory: 'Jory Marsh', Hob: 'Old Hob', Maren: 'Maren Dowe', L: 'Brother Luke' });

  /* 1. The knocking loaf (seed: loaves, day 1).  Twist: the short ounce goes to children at the back door, and the
   *    weigher who brought the charge was once one of them. */
  arc('loaf', { tier: 'plot', title: 'The knocking loaf', who: 'Ned Crumb', seed: 'loaves', about: 'The baker\'s loaves are an ounce short. Nobody has asked where the ounce goes.' });
  sit({ id: 'loaf1', until: 27, arc: 'loaf', title: 'The baker asks a word', blurb: 'Ned Crumb, of the short loaves, is waiting in the market. He could not say it in court.', where: 'market', from: 2, lines: `
Ned: Your Grace. I am Crumb. The baker. You had me up yesterday for the short loaves.
Ned: I did not argue it. They are short. An ounce in the pound. The weigher is an honest man and his scale is true.
K: Then what could you not say in court?
Ned: Where the ounce goes, Your Grace. It is not to my pocket. I would sooner be thought a cheat than say it in front of the town.
> warm | Say it to me, then. Only me. | Ned: Not yet, Your Grace. Come by the bakehouse door some morning. The back one. Before the school bell. You will see it.
> blunt | A short loaf is a short loaf, Master Crumb. | Ned: It is, Your Grace. I will pay the fine. I only ask that you look before you think the worse of me.
Ned: My Joan says I am a fool to hide it. She is usually right. She will tell you so herself.` });
  sit({ id: 'loaf2', until: 27, arc: 'loaf', title: 'The baker’s wife', blurb: 'Joan Crumb has come up to the court with a basket and no patience for her husband’s pride.', where: 'cwell', who: ['Joan Crumb'], from: 4, after: ['loaf1'], lines: `
Joan: I am Joan Crumb, Your Grace, and my husband is a mule. I have come to say what he will not.
Joan: Every morning before school there is a knock at our back door. A child. Then another. Fourteen, this winter.
Joan: He gives each a small loaf. Hot. He calls it the knocking loaf. His father did it, and his father.
K: And the flour comes out of the shop loaves.
Joan: An ounce in the pound. It was that or turn them off the step. He cannot turn a child off a step. I have seen him try.
> warm | Why hide a kindness? | Joan: Because the children would be shamed, Your Grace. A loaf you knock for is a game. A loaf you are known to need is charity.
> just | The town has been paying for it without being asked. | Joan: It has. That is the wrong in it, and he knows it. That is why he would not argue.
Joan: Come and see it. Tomorrow or the next day. Stand in the lane and say nothing. Bring no herald.` });
  sit({ id: 'loaf3', until: 27, arc: 'loaf', title: 'The back door', blurb: 'Early, in the market, by the bakehouse lane. There is a small queue at a back door, and one tall man in it.', where: 'stalls', who: ['Ned Crumb', 'Alder Pym'], from: 6, period: 'freeA', after: ['loaf2'], lines: `
-: Fourteen children, a back door, and the smell of bread. Each knocks, and is handed something hot, and runs.
-: The last in the line is no child. It is Alder Pym, the bread-weigher, who brought the charge. He has his hat in his hands.
Pym: I did not know, Crumb. I weighed your loaf and I never asked where the ounce was.
Ned: You were not meant to know, Master Pym.
Pym: I knocked on this door. Thirty years ago. Your father gave me a loaf every morning for two winters. I thought it fell from heaven.
Pym: I have been eating my own short ounce my whole life and I had you up before the King for it.
> warm | Then the Crown will stand the knocking loaf. An ounce in every pound. | Ned: The Crown's flour, Your Grace? For a back door? ...My father would have liked that. He would not have said so.
> just | Full weight in the shop, Master Crumb. And the Crown sends a sack a week for the door. | Pym: And I shall weigh the sack myself, Your Grace. And find it heavy.
Ned: Take a loaf, Master Pym. You knocked. That is the rule.` });

  /* 2. What Pell does with his evenings (seed: pell1, day 2; the strongbox is opened at court on day 9).
   *    Twist (canon): the most hated man in Underwall has been buying children out of the Tally. */
  arc('pell', { tier: 'plot', title: 'What Pell does with his evenings', who: 'Osbert Pell', seed: 'pell1', ride: 'tax-chest', about: 'The tax collector is hated for being good at it. Ambrose wonders what such a man does after dark.' });
  sit({ id: 'pell1s', until: 8, arc: 'pell', title: 'The tax collector, at dusk', blurb: 'Osbert Pell is in the market after the stalls close, alone, counting something that is not money.', where: 'marketwell', from: 3, period: 'freeB', lines: `
Pell: Your Grace. Forgive me. I did not think anyone came here after the stalls.
K: What are you counting, Master Pell?
Pell: Windows, Your Grace. Lit ones. It is a habit. Forty-three tonight. There were fifty-one at midsummer.
Pell: A dark window is a family that has gone, or cannot buy a candle. Either way it will show in the returns. I like to know first.
> wry | Even your walks are an audit. | Pell: I have no other kind, Your Grace. Nobody asks the collector to supper. One fills the evening.
> warm | That is not a tax man's sum. That is a shepherd's. | Pell: It is the same sum, Your Grace. I have never understood why people think otherwise.
Pell: They spit when I pass. I do not mind it. A collector who is liked is a collector who has let somebody off.
Pell: Goodnight, Your Grace. Forty-three. I shall be asked for the figure. I always am.` });
  sit({ id: 'pell2s', until: 8, arc: 'pell', title: 'Pell asks a question', blurb: 'The tax collector asks a word in the cloister. He puts it as a question about somebody else.', where: 'cloister', from: 6, after: ['pell1s'], lines: `
Pell: A question of law, Your Grace. In general. If a man held money in trust, and spent it on a thing the trust did not name.
K: That is theft, Master Pell.
Pell: Yes. I thought so. And if the thing he bought could not be given back? If it was not a thing?
K: You had better tell me what he bought.
Pell: I cannot, Your Grace. Not yet. The ledger is not where I can lay hands on it. I should want the figures in front of you.
> just | Then bring me the figures. I will hear all of it before I judge. | Pell: That is all I wished to know. That it would be heard all the way to the bottom of the column.
> blunt | Pell. Have you robbed me? | Pell: I have, Your Grace. To the farthing. I have a note of every one. I think you will want to see what it bought.
Pell: I have been a careful man for thirty years. I did one careless thing. I find I am not sorry. It is very disturbing.` });
  sit({ id: 'pell3s', arc: 'pell', title: 'Forty-one cards', blurb: 'After the strongbox. Osbert Pell is in the library with a pen, a pile of cards and Brother Oswin’s best ink.', where: 'library', from: 10, after: ['pell2s'], lines: `
Pell: Forty-one, Your Grace. Bought out of the Tally at six crowns the child. The Tally sells. It does not like it known.
Pell: They gave me numbers. Receipts. I am writing the names on cards. Large. So a child can read its own.
K: With my taxes.
Pell: With your taxes. A quarter's take from the east road. I entered every crown. I could not enter it under any heading I had.
> warm | Enter it under the King's own charge. I would have signed it. | Pell: Would you. I did not know you then, Your Grace. I only knew what the last king would have said.
> wry | The most hated man in Underwall. And this is your evenings. | Pell: They will still spit, Your Grace. I shall still collect. I should not like the one to spoil the other.
Pell: This is Jenet. Number three hundred and six. She is four. She cannot read yet, so I have drawn a hen.
Pell: I am not good at hens. But she will know it is hers.` });

  /* 3. The letters (seed: widow1, day 4).  Twist: the dead husband could not write either; the letters are a camp
   *    clerk's lists, except one clumsy mark at the foot of each. */
  arc('thorne', { tier: 'plot', title: 'The widow’s letters', who: 'Agnes Thorne', seed: 'widow1', about: 'Agnes Thorne stands in court and asks for nothing. She has a bundle of letters she has never read.' });
  sit({ id: 'thorne1', until: 27, arc: 'thorne', title: 'The widow, in the chapel', blurb: 'Agnes Thorne is at the back of the chapel with a bundle tied in ribbon. She asked the brothers if the King ever came.', where: 'tomb', from: 5, lines: `
Agnes: Your Grace. I did not come about my son. That is said, and you have ruled, and I will not wear it out.
Agnes: It is these. My husband's letters. From the old king's garrison, the year before Wat was born. Eleven of them.
K: You have kept them twenty years.
Agnes: I have never read one. I have no letters, Your Grace. I was ashamed to ask the priest. A wife should know what her man wrote her.
> warm | Would you like them read to you? | Agnes: I would. By somebody who will not tell the lane. I thought, a king has a scribe. And cannot gossip, by his office.
> just | Brother Oswin reads well and repeats nothing. I will ask him. | Agnes: Then I will bring them. I have carried them this long. A week more is nothing.
Agnes: I used to hold them to the window. To see the shape of the words. I thought I might know love by the look of it.` });
  sit({ id: 'thorne2', until: 27, arc: 'thorne', title: 'Eleven letters', blurb: 'In the library. Brother Oswin has the widow’s letters open, and is not sure how to begin.', where: 'library', who: ['Agnes Thorne', 'Brother Tam Oswin'], from: 11, after: ['thorne1'], lines: `
Os: Mistress Thorne. I must tell you what these are before I read them. They are in a clerk's hand. A camp clerk.
Os: This one says, received, two shirts, one pair of hose. This one is a list of pay. This is a recipe for a poultice.
Agnes: A poultice.
Os: I think he could not write either. I think he paid a clerk a penny, and the clerk wrote whatever was nearest.
-: She sits very straight. Then Brother Oswin turns the first letter over, and the second, and lays all eleven face down in a row.
Os: But here. At the foot of each. In a different hand. A very bad one. The same mark, eleven times.
Agnes: That is an A. I know that one. It is on the church door, for All Hallows. ...It is for Agnes.
> warm | He learned one letter. He learned yours. | Agnes: Eleven times. It gets better. Look. By the last one it is nearly straight.
> just | That is the only line in them that he wrote. And the only one that matters. | Agnes: I held them to the window for twenty years and I was looking at the wrong side.` });
  sit({ id: 'thorne3', until: 27, arc: 'thorne', title: 'The letter W', blurb: 'Agnes Thorne is in the garden cloister with a slate. She is writing something, slowly, and will not be helped.', where: 'cloister', from: 17, after: ['thorne2'], lines: `
Agnes: Do not look yet, Your Grace. It is not straight.
-: On the slate, a dozen times, growing steadier down the board: a W.
Agnes: Brother Oswin showed me. Two valleys. It is for Wat. I mean to put it at the foot of whatever gets sent him.
Agnes: His father learned one letter for me. I am fifty-three. I can learn one for the boy.
> warm | That is a fine W, Mistress Thorne. | Agnes: It is a crooked W. But it is mine, and he will know the hand. Nobody else writes so badly.
> wry | One letter a generation. In four hundred years you will have the alphabet. | Agnes: Ha! ...There. You have made me laugh in a cloister. I had not, since Michaelmas.
Agnes: I shall still stand in your court, Your Grace. I find I like to see how it is done. But I shall bring my slate.` });

  /* 4. Wall Lane (seed: houses, day 11).  Twist: Goody Sarn pulled a small boy out of a burning house by a wall
   *    fifty years ago, and has known the captain since he walked into court. */
  arc('walllane', { tier: 'plot', title: 'Wall Lane', who: 'Goody Sarn', seed: 'houses', about: 'Forty houses with their backs to the wall, and a captain who grew up in one like them.' });
  sit({ id: 'wall1', until: 27, arc: 'walllane', title: 'A kitchen in Wall Lane', blurb: 'Goody Sarn of Wall Lane asks a word in the market. She has a thing to show the King, and it is a kitchen.', where: 'market', from: 12, lines: `
Sarn: You will be the King. I am Sarn. Fourth house in Wall Lane. Your captain called my kitchen a ladder.
Sarn: I do not say he is wrong. My roof is a step and a hop from your wall-walk. My grandfather built it so, to borrow the warmth.
K: The captain fears fire, mistress. And men climbing.
Sarn: So do I. I have lived against that wall seventy years and I have seen a house go up. He need not tell me.
> warm | Whatever was ruled, nobody of Wall Lane sleeps out. You have my word. | Sarn: That is a king's word, and I will hold it. I did not come to beg. I came to say, send him down.
> just | What would you have me do, mistress? | Sarn: Send your captain down the lane. On foot. Not to count. To look. He has only seen us from above.
Sarn: Tell him the fourth house. Tell him the kettle is on. He will not come, but tell him.` });
  sit({ id: 'wall2', until: 27, arc: 'walllane', title: 'The captain’s house', blurb: 'Ser Bryn is on the wall above Wall Lane, looking down at the roofs. He has been there some time.', where: 'wall', who: ['Ser Bryn Oakes'], from: 13, after: ['wall1'], lines: `
B: She says the kettle is on. I know. A boy brought it up. I have not gone.
B: I grew up in a house like those. At Estre. Back to a wall. You could hear the sentries cough.
B: It burned when I was six. A lamp. The thatch went like paper. I remember the noise more than the heat.
K: How did you get out?
B: Somebody pulled me. A big girl from the next house. Through a window. I never knew her name. We moved on.
> warm | Go and drink the tea, Bryn. | B: I asked to pull her house down, sire. In open court. I am not sure I can sit in her kitchen after.
> blunt | You are afraid of an old woman. | B: I am afraid of a thatch, sire. The old woman I merely respect.
B: I will go down. Not for tea. I will show them buckets. If they are going to live against my wall they will do it properly.` });
  sit({ id: 'wall3', until: 27, arc: 'walllane', title: 'Buckets', blurb: 'There is shouting in the market, and a line of people passing buckets. The captain of the guard is drilling Wall Lane.', where: 'marketwell', who: ['Ser Bryn Oakes', 'Goody Sarn'], from: 16, after: ['wall2'], lines: `
B: FULL ones go left! Empty ones go right! If you are holding nothing you are in the wrong place!
Sarn: He has had us at it three evenings. My arms are longer than they were.
B: Wet hides on the thatch at the first horn. Wherever you sleep. I do not care what was ruled. A bucket line is a bucket line.
Sarn: He is a good teacher. He always was a quick boy.
B: ...Mistress?
Sarn: Estre. The year of the red comet. A lamp went over. I put my arm through a window and got hold of a small boy by the hair.
-: Ser Bryn Oakes, who disapproves of everything, takes off his helmet. Underneath it he is a man of six.
> warm | Captain. I believe you owe this lady a cup of tea. | B: I believe I owe her rather more than that, sire. I will start with the tea.
> wry | You knew him in court, mistress. And said nothing. | Sarn: I wanted to see what he had grown into first. He will do. He still does not listen.` });

  /* 5. The tin tags (seed: audited, day 3).  Twist: the tally stick the clerk dropped lists wells and fords as well
   *    as beasts.  It was never a count of cattle.  Touches the rides ford-toll and snow-on-greywall. */
  arc('drovers', { tier: 'plot', title: 'The tin tags', who: 'Marn the drover', seed: 'audited', ride: 'ford-toll', about: 'Drossen\'s clerks counted the drovers\' beasts on Harrowmark\'s own road, and gave each a tag.' });
  sit({ id: 'drovers1', until: 27, arc: 'drovers', title: 'A drover at the gate', blurb: 'Marn the drover asks a word by the bailey gate. He has his boy with him, and something in his fist.', where: 'bgate', who: ['Marn the drover', 'Pim'], from: 4, lines: `
Marn: Your Grace. You heard us in court. Counted on our own road. Nobody hurt. I said that. It was true.
Marn: I did not say this. They put a tin tag on every beast. In the ear. Forty tags. Very neat.
-: He opens his hand. A small square of tin, with a number punched in it, on a loop of wire.
Marn: That one was not on a beast. They put it on Pim. Round his neck. They laughed, friendly. Said he was the best calf of the lot.
Pim: It is mine! It has a seven on it. I can read a seven.
> warm | Pim. May I see your tag? | Pim: You can hold it. Not keep it. The man said I am to wear it so they know me next time.
> blunt | Next time. They mean to come back. | Marn: That is what I heard too, Your Grace. He is six. He thinks it is a medal.
Marn: I have not taken it off him. I do not know how to say why. I thought a king might.` });
  sit({ id: 'drovers2', until: 27, arc: 'drovers', title: 'Pim’s medal', blurb: 'The drover’s boy is by the court fountain, showing his tin tag to the Prince, who has stopped smiling.', where: 'fountain', who: ['Pim', 'Prince Tam'], from: 6, after: ['drovers1'], lines: `
Pim: And it has a seven and a two and a little crown that is not your crown.
T: Father. He says the grey men gave it to him. Like you would a heifer.
Pim: I am not a heifer. I am the best calf. The man said.
T: That is not better, Pim.
> warm | Pim. I should like to trade you. That tag, for a real one. | Pim: A real one? With a hart on? ...Would I still be known next time?
> just | Tam. Tell him what a number is for. | T: It is so they can find you. And so they do not have to learn your name. I would not wear it, Pim. I would rather be lost.
-: The Prince unpins the small silver hart from his own collar and holds it out. The drover's boy considers the trade with great seriousness.
Pim: Yours is shinier. But mine has a seven.
T: You can keep the seven in your pocket. Wear the hart. Then people will ask your name.` });
  sit({ id: 'drovers3', until: 27, arc: 'drovers', title: 'The tally stick', blurb: 'Marn the drover has brought something to the library that a Drossen clerk dropped on the road.', where: 'maptable', who: ['Marn the drover', 'Princess Wren'], from: 9, after: ['drovers2'], lines: `
Marn: The clerk dropped it, Your Grace. In the mud. I picked it up to give back, and then I did not.
W: It is a tally stick. Notches for tens. But there are three rows. Beasts would only need one.
W: This row is beasts. Forty. This row has marks like water. And this row, Father, has a mark at every notch where the road crosses a stream.
K: Wells and fords.
W: How many beasts a well can water in a day. How deep each ford is. You would not need that for a heifer.
Marn: You would need it for horses. A great many horses. All going one way.
> just | They were never counting your cattle, Marn. They were counting my road. | Marn: And put a tag on my boy for the joke of it. I shall remember the joke.
> warm | You did right not to give it back. | Marn: I am a drover, Your Grace. I know when a beast is being measured for market.
W: May I keep it? I should like to make them a wrong one.` });

  /* 6. The cooper's hand (seed: fen0, day 4; ride: quarry-brands, day 13).  Twist: he was branded for running the
   *    wrong way — back into a Tally House, for another man's child. */
  arc('brand', { tier: 'plot', title: 'The cooper’s hand', who: 'Wynn Hallow', seed: 'fen0', ride: 'quarry-brands', about: 'A Fen cooper at the gate keeps his right hand in his coat.' });
  sit({ id: 'brand1', until: 12, arc: 'brand', title: 'A man at the gate', blurb: 'One of the Fen folk at the gate is a cooper. He asks for work, left-handed.', where: 'bgate', from: 5, lines: `
Wynn: Your Grace. Wynn Hallow. Cooper. I can mend a cask, a bucket, a churn. I ask for work, not bread.
K: You keep your right hand in your coat, Master Hallow.
-: He takes it out, since he is asked. Three strokes and a bar, on the back of it, white and puckered.
Wynn: It means I ran. Any clerk in the League may send me back as mislaid property. That is the wording.
> warm | Nobody sends you anywhere from this gate. | Wynn: That is kindly said. I should still sooner work with it covered. Folk look at the hand and not the cask.
> blunt | What did you run from? | Wynn: I did not run from, Your Grace. That is the part they got wrong. I will tell it when I have earned a hearing.
Wynn: A cooper is his hands. They knew that when they chose where to put it.
Wynn: Your cellarer has a cask that weeps. I heard it from the gate. I could have that tight by supper.` });
  sit({ id: 'brand2', until: 27, arc: 'brand', title: 'The cooper’s story', blurb: 'In the undercroft, among the casks, the Fen cooper has earned his hearing.', where: 'cellar', who: ['Wynn Hallow', 'Old Perrin'], from: 8, after: ['brand1'], lines: `
Pe: Tight as a drum, Your Grace. Eleven casks. He hears a leak the way I smell a cork.
Wynn: I said I would tell it. The brand is for running. But I ran in, not out.
Wynn: My neighbour's girl was in the Tally House at Reedmere. Five years old. He had been hanged. There was nobody to ask for her.
Wynn: I went in by the coal chute. I got her as far as the yard. They took her back, and they took my hand to the iron.
K: You went back in for another man's child.
Wynn: And did not get her out. That is what the mark is, to me. Not that I ran. That I ran and came away with nothing.
> warm | You came away with the truth of what you are. | Wynn: A cooper who failed. It is not much to carry. But thank you.
> just | What was her name? | Wynn: Hetty. Number nine hundred and two. I say the name first. They would say the number.
Pe: He has not charged me for one cask, Your Grace. I have entered him for eleven. He can argue it with Brose.` });
  sit({ id: 'brand3', until: 27, arc: 'brand', title: 'The iron', blurb: 'At the forge. Garrick has the branding iron from the quarry, and has sent for the cooper.', where: 'forge', who: ['Hale Garrick', 'Wynn Hallow'], from: 14, after: ['brand2'], lines: `
G: MASTER HALLOW! Come and look at this! Do not flinch, it is cold, I have had it cold three days!
-: The iron from the quarry, three strokes and a bar, lies on the anvil. The cooper looks at it for a long moment.
Wynn: It is smaller than I remember.
G: They told me, make something useful! I am making a handbell out of the bar. But the head, I thought, the HEAD should be yours to say!
Wynn: A hoop driver. For setting the hoops on a cask. It is the same weight. I lost mine at Reedmere.
> warm | Then it goes back to a cooper's hand. The right one. | Wynn: The right one. Yes. I had not thought I should want to hold it. I find I want nothing more.
> blunt | Hit it flat, Garrick. Leave no mark of what it was. | G: Not a line, sire! It will come out of my fire not knowing its own mother!
G: STAND BACK! He is going to work the bellows and I am going to SING!
Wynn: Hetty first. Then the iron. I shall say her name at every hoop.` });

  /* 7. The bell (seed: bell, a small matter heard in week two).  Twist: the bell cracks in the casting, and the town
   *    will not have it mended.  It rings at the homecoming (day 22) and on day 29. */
  arc('bell', { tier: 'plot', title: 'The cracked bell', who: 'Brother Luke', seed: 'bell', about: 'The chapel wants a bell. The treasury does not. The town has pots.' });
  sit({ id: 'bell1', until: 18, arc: 'bell', title: 'A brother asks a word', blurb: 'Brother Luke of the chapel asks a word by the font. It is about a bell, and Ser Humphrey has already said no.', where: 'nave', who: ['Brother Luke'], from: 8, lines: `
L: Your Grace. The chapel has had no bell since your grandfather's day. It was melted for the Reeds. We ring a pan.
L: Ser Humphrey says there is no money for bronze in a war. He is right. I only thought, after yesterday.
K: After the dead.
L: We buried nine and there was nothing to ring. Brother Benet hit the pan. It is not the same. People looked at their feet.
> warm | A town should hear its dead named. What do you need? | L: Four hundredweight of bronze, Your Grace. And a smith loud enough to believe he can cast it.
> wry | I know a smith loud enough. | L: Master Garrick, yes. He says he has never cast a bell and it cannot be hard. I pray about that sentence nightly.
L: I do not ask the treasury. I ask leave to ask the town. For pots. Old ones.
L: A bell made of kitchens, Your Grace. I think it would ring like home.` });
  sit({ id: 'bell2', until: 18, arc: 'bell', title: 'Pots', blurb: 'There is a heap of old pans by the forge as high as a man, and Hale Garrick is on top of it.', where: 'forge', who: ['Hale Garrick', 'Brother Luke'], from: 12, after: ['bell1'], lines: `
G: SIRE! Look at it! Every pot in Underwall! That one is Goody Sarn's kettle, she wept! That one is a chamber pot, we do not speak of it!
L: Three hundredweight and a half, Your Grace. We are short. I had hoped not to be.
G: Short! I shall put in my second-best hammer! A hammer wants to be a bell, deep down!
-: At the edge of the heap, half under a skillet, there is a heavy silver chain. It is the kind a treasurer wears.
> wry | Brother. Whose chain is that? | L: It came in the night, Your Grace. In a sack. With no name. I had not liked to guess.
> just | Ser Humphrey said no. In open council. | G: He said no to MONEY, sire! He never said no to a chain! That is a careful man. I LIKE him. Do not tell him.
G: Tomorrow I pour! Nobody is to breathe! Bryn is to stand at the door and disapprove, it steadies me!` });
  sit({ id: 'bell3', until: 27, arc: 'bell', title: 'The first ring', blurb: 'The bell is cast and hung in the court for trial. Garrick is, for once, not shouting.', where: 'statue', who: ['Hale Garrick', 'Brother Luke', 'Mistress Hilde Brask'], from: 19, after: ['bell2'], lines: `
G: It cracked, sire. In the cooling. A hair, down one side. I have never been so quiet in my life and it CRACKED.
L: Ring it, Master Garrick. Let us hear the worst.
-: The bell of Harrow Keep speaks for the first time. It is not a sweet note. It is flat, and loud, and it carries to the river.
Br: WHO IS THAT? Who is shouting in my court? ...Oh. It is the bell.
L: It sounds like Mistress Brask calling the household to dinner.
Br: It does NOT. ...It does a bit.
> warm | Hang it as it is. A town should know its own voice. | G: As it IS? Cracked? ...Sire, I could kiss you. I shall not. But I could.
> wry | Can you mend it, Garrick? | G: I could recast it. But half the town has heard it now, and they are out in the lane laughing. I think they have adopted it.
L: Then it rings for the dead, and for dinner. That seems to me to cover most of life.` });

  /* 8. The wool road (seed: woolroad, day 4; ride: wool-cart, day 6).  Twist: one of the men tolling the road is the
   *    carter's own brother, turned off from the Host unpaid under the old king. */
  arc('woolroad', { tier: 'plot', title: 'The wool road', who: 'Dickon Marsh', seed: 'woolroad', ride: 'wool-cart', about: 'Out-of-work soldiers are tolling the wool road. A carter knows more about them than he said in court.' });
  sit({ id: 'woolroad1', until: 12, arc: 'woolroad', title: 'The carter asks a word', blurb: 'Dickon Marsh, carter, is by the stable. He told the court about the men on the wool road. Not all about them.', where: 'stable', from: 5, lines: `
Dickon: Your Grace. Dickon Marsh. I spoke yesterday on the wool road. Every word was true.
Dickon: I left one out. One of them in the Hollow is my brother. Jory. He was nine years in your brother's Host.
K: And now he robs carts.
Dickon: He takes a bale in six and calls it a toll. He was turned off without his pay when the old king cut the companies. Forty of them.
> just | They were owed, and not paid. That does not make it a toll. | Dickon: No, Your Grace. I do not ask you to call it one. I ask you to know who you are riding at.
> blunt | Why tell me? I might hang him. | Dickon: You might. But he let my cart through. Every time. He stood in the road and looked at me and let me through.
Dickon: If you go yourself. And I hear you do. He is the tall one with the bad ear. He will not run. He never learned how.` });
  sit({ id: 'woolroad2', until: 27, arc: 'woolroad', title: 'The tall one with the bad ear', blurb: 'After the Hollow. A tall man with a bad ear is standing in the bailey under guard, to attention.', where: 'yard', who: ['Jory Marsh', 'Serjeant Hob Carter'], from: 9, after: ['woolroad1'], lines: `
H: Prisoner from the Hollow, Your Grace. Walked in by himself. Would not be tied. Stood to attention at the gate till somebody noticed.
Jory: Jory Marsh. Third company, the old Host. Nine years. Discharged at Lammas two years gone. No pay, no paper.
K: You have been taking my wool.
Jory: A bale in six, sir. We kept a count. I have it here. Thirty-one bales. I make that near what forty men were owed.
H: He has a count, Your Grace. In a book. I never saw a bandit with a book.
> just | Then the Crown and you are quits, by your own sum. Is that it? | Jory: No, sir. We took it from the weavers, not from you. So we owe them, and you owe us. I cannot make it come out.
> blunt | You held a road against your own people. | Jory: Yes, sir. I have no answer. I only know how to hold a road. It is all anybody taught me.
Jory: I should like to be told what I am, sir. Soldier or thief. I have not known for two years.` });
  sit({ id: 'woolroad3', until: 27, arc: 'woolroad', title: 'Wardens of the road', blurb: 'The Marsh brothers ask a word at the gate, together. One of them is wearing a new badge very stiffly.', where: 'bgate', who: ['Dickon Marsh', 'Jory Marsh'], from: 10, after: ['woolroad2'], lines: `
Dickon: He will not say it himself, Your Grace, so I shall. The weavers have their thirty-one bales back. Carted by me, free.
Jory: And the forty of us are on the road still, sir. Same place. Same palisade. Only now we are to stop the other kind.
K: Wardens of the wool road. In the Crown's pay. With paper.
Jory: With paper. I have read mine eleven times. It has my name spelled right.
> warm | You held that road two years unpaid. Hold it paid. | Jory: Sir. I do not know how to thank a king. They did not teach that either.
> wry | A bale in six seemed steep. What is the new toll? | Jory: Nothing, sir. A nod. Dickon says I am to learn to nod. I am practising.
Dickon: Our mother has stopped crossing the street, Your Grace. That is how I know it is mended.
Jory: When the Host marches, sir. The forty would like to be asked. We still have our own pikes.` });

  /* 9. Ser Wat's squire (seed: wat1, day 8).  Twist: what the Skarn boy sings to the shield is a cradle song; the
   *    shield is the size and colour of his mother's door. */
  arc('squire', { tier: 'plot', title: 'Ser Wat’s squire', who: 'Ser Wat Dunmore', seed: 'wat1', about: 'Ser Wat carried a wounded Skarn boy off the field, and will not be told it was irregular.' });
  sit({ id: 'squire1', until: 16, arc: 'squire', title: 'The boy and the shield', blurb: 'Ser Wat has a squire who speaks no word he knows. He would like advice, and takes all of it literally.', where: 'ring', who: ['Ser Wat Dunmore', 'Cael'], from: 9, lines: `
Wa: Sire. This is Cael. He is my squire. He said yes. I have one word of his speech and it is yes.
Wa: Ser Corwin taught me some more. I said them to the boy. He laughed until he fell down.
K: What did Corwin teach you?
Wa: He said it meant, polish the shield. I now believe it meant something about a goat.
-: The boy is perhaps ten, red-haired, with one arm in a sling. He has not let go of the rim of Ser Wat's great shield.
> warm | You carried him off the field, Wat. Why? | Wa: He was small, sire, and he was on the ground. I did not think it needed a reason. Does it need a reason?
> wry | Do not learn your Skarn from Corwin. | Wa: No, sire. I shall learn it from the boy. He points, and says. I point, and say. We have done spoon.
Wa: He sleeps under the shield. I did not tell him to. I have left it where he can reach.` });
  sit({ id: 'squire2', until: 17, arc: 'squire', title: 'A song to a shield', blurb: 'In the barracks in the evening, somebody small is singing. Ser Corwin is listening with an odd look.', where: 'guardfire', who: ['Ser Corwin Hale', 'Ser Wat Dunmore', 'Cael'], from: 12, period: 'freeB', after: ['squire1'], lines: `
-: The boy sits cross-legged before the great shield, propped against the wall, and sings to it, low, the same few bars.
Wa: He does it every night, sire. I think it is a war song. I have been standing guard so nobody laughs.
Co: It is not a war song, Wat.
Co: I wintered in those hills. That is what their mothers sing. Sleep, the door is shut, the wind is the other side of it.
Wa: He is singing to my shield that the door is shut?
Co: Look at it, you great ox. Oak boards. Iron studs. Painted red. It is the door of a hill house. It is the size of his.
> warm | Then leave it where it stands, Wat. Let him have his door. | Wa: Yes, sire. I shall carry the small shield tomorrow. This one is in use.
> just | Corwin. Ask him where his house is. | Co: I did. He says, behind the door. I am not sure the hill speech has a better answer.
Wa: I shall learn the song. If I sing it wrong, he will tell me. He is very strict.` });
  sit({ id: 'squire3', until: 27, arc: 'squire', title: 'Home behind the door', blurb: 'The clans’ standard has gone back. Ser Wat asks a word in the bailey; the boy has been given a choice.', where: 'yard', who: ['Ser Wat Dunmore', 'Cael'], from: 18, after: ['squire2'], lines: `
Wa: Sire. The hill men came for their standard. One of them was his uncle. He said the boy may come home.
Wa: I told Cael. In his speech. I have nineteen words now. I said, your door, there. Go, good.
K: And?
Wa: He said a thing I did not know. So he took my hand and put it flat on the shield. And then on his own chest.
Cael: Door. Here. Wat.
-: It is the first Harrowmark he has said aloud. He says it as if it were obvious, and looks at you to see if you are slow.
> warm | He has told you where home is, Wat. | Wa: I thought so, sire. I did not like to believe it without asking. I am often wrong when it is something good.
> wry | Nineteen words, and he has three. He is ahead of you. | Wa: He is cleverer, sire. I have told him. He agreed. That was word twenty.
Wa: His uncle will come at the thaw, to see he is fed. I have asked Mistress Brask to stand where he can see her.` });

  /* 10. The white stag (seed: the white stag at court on day 1; seen again on day 26).  Twist: the gardener has left
   *     the orchard postern open and apples out all year, because King Aldwin fed it as a fawn. */
  arc('stag', { tier: 'plot', title: 'The white stag', who: 'Joss Harrow', seed: 'stag', about: 'A white stag has been seen near the keep. Everyone has a view on what it means. One man knows why it comes.' });
  sit({ id: 'stag1', until: 27, arc: 'stag', title: 'A shepherd’s report', blurb: 'Old Hob, shepherd of Harrow Moor, has walked in to tell the King what he saw, and will tell it in his own time.', where: 'bgate', who: ['Old Hob'], from: 3, lines: `
Hob: I am Hob. Of the moor. I have not been down to the keep since your father was crowned. My knees do not hold with it.
Hob: I saw him. The white one. Monday dusk. Standing in the old ford with the water round his knees, looking at your wall.
K: The court says he is an omen.
Hob: The court has never seen a stag stand like that. He was not showing himself. He was waiting. A beast waits for a reason.
> wry | Perhaps he has a petition. | Hob: Ha. He would get a hearing sooner than I did. Three hours in your hall yesterday for a matter of two ewes.
> just | Waiting for what, do you think? | Hob: Somebody. He looked at the garden side. The low gate. He looked a long while, and then he went.
Hob: I do not hold with omens. I hold with habits. That beast has a habit. Ask who has been feeding him.
Hob: That is all. I shall go home now. It is uphill, and I mean to complain the whole way.` });
  sit({ id: 'stag2', until: 27, arc: 'stag', title: 'Apples by the postern', blurb: 'There are windfalls set out in a row by the low gate of the orchard, too neat to have fallen so.', where: 'orchard', kind: 'walk', who: ['Joss Harrow'], from: 10, period: 'freeB', after: ['stag1'], lines: `
J: Your Grace. You have seen the apples. I thought somebody would, in the end.
J: I put them out at dusk. A dozen. Good ones. And I leave the postern on the latch.
K: For the stag.
J: For Aldwin's stag. Your brother found him as a fawn, the spring he was crowned. White as milk. The dam was dead.
J: The King fed him from this gate with his own hand, every evening, for a year. Nobody knew. He said a king should have one thing that was not a duty.
> warm | I never knew that of him. | J: No one did, Your Grace. He was not a man who said things. He just came down at dusk, in his shirt.
> just | And you have kept it up since he died. | J: The beast came to the gate the night of the funeral. And the next. I had not the heart to let him find it shut.
J: He takes the apples and looks past me at the path. Every night. He is still waiting for the other one.` });
  sit({ id: 'stag3', until: 27, arc: 'stag', title: 'At the low gate', blurb: 'Dusk in the orchard. The gardener has a dozen apples and says that tonight you should hold one.', where: 'orchard2', who: ['Joss Harrow'], from: 16, period: 'freeB', after: ['stag2'], lines: `
J: Stand here, Your Grace. By the post. Do not hold it out. Let him see you have it and make up his own mind.
-: The light goes. The latch is off. For a long time there is nothing in the gap but the smell of the river.
-: Then he is simply there: very large, quite white, with the dusk in his antlers. He looks at the gardener. He looks at you.
J: He is looking at your shirt, Your Grace. You stand the way he stood. I never saw it till now.
> warm | Come, then. I am not him. But I am his brother. | J: He has stepped in. Lord. He has never come past the post. Not for me, not once.
> just | Say nothing, Joss. Let him decide. | J: He is deciding. ...There. He has decided.
-: The white stag takes the apple from your hand. His breath is warm. He eats it without hurry, and stays a moment after.
J: I shall leave the gate to you now, Your Grace. Some evenings. A king should have one thing that is not a duty.` });

  /* 11. The wells (seed: Wren's fever, day 2).  Twist: the physician who scoffs at the bath-keeper's theory has been
   *     boiling his own water since the day she first said it. */
  arc('wells', { tier: 'plot', title: 'The wells', who: 'Greta Voss', seed: 'sickroom', ride: 'wrens-fever', about: 'The bath-keeper says the fever comes from a well. The physician says it comes from the air. One of them is boiling his water.' });
  sit({ id: 'wells1', until: 27, arc: 'wells', title: 'The bath-keeper asks a word', blurb: 'Greta Voss, keeper of the bath house, has a theory about the river fever. She has had it for twenty years.', where: 'bathdoor', from: 3, lines: `
Gr: Your Grace. I am going to say a thing, and you are going to think, she is a bath-keeper. I ask you to think it and listen anyway.
Gr: The fever is in the water. The low well, by the tannery. Everyone who took it this spring drew from that well. I have a list.
K: Master Reed says it is the night air off the river.
Gr: Master Reed has Latin. I have twenty years of who comes in sweating and where they filled their bucket.
> just | Show me the list. | Gr: Here. Thirty-one names. You are on it. Your page fills your ewer at the low well because it is nearer. So was the Princess's.
> wry | You have been waiting some time to tell a king this. | Gr: Three kings, Your Grace. The first laughed. The second was busy. I had hopes of the third.
Gr: I do not ask you to believe me. I ask leave to put a chalk cross on that well and see who stops being ill.
Gr: Give me a month and a piece of chalk. That is my whole army.` });
  sit({ id: 'wells2', until: 27, arc: 'wells', title: 'Chalk', blurb: 'The physician and the bath-keeper are having it out by the garden pond. They have plainly had it out before.', where: 'pond', who: ['Greta Voss', 'Master Lorcan Reed'], from: 6, after: ['wells1'], lines: `
R: It is miasma, mistress. Bad air. It has been miasma since Galen. One does not overturn Galen with a piece of chalk.
Gr: Galen never carried a bucket in his life. Eleven days since I marked the low well. Not one new fever in the keep.
R: Eleven days proves nothing. The wind has been in the west.
Gr: The wind! He would rather credit the wind than a woman who can count!
> just | Master Reed. What would prove it, to you? | R: A season, Your Grace. Two wells, two lists, kept honestly. I should not object to seeing such a list. As a curiosity.
> wry | Is it possible, physician, that you are both right? | R: It is possible that I am right and she is fortunate. I will go no further than that before dinner.
Gr: He will not say it. Twenty years I have been bringing him lists. He reads every one. I have seen him.
R: I read everything, mistress. It is not the same as agreeing. Good day. Mind the pond, it is not clean.` });
  sit({ id: 'wells3', until: 27, arc: 'wells', title: 'The physician’s kettle', blurb: 'In the tower study the physician has a kettle on. He always has a kettle on, it turns out.', where: 'study', who: ['Master Lorcan Reed', 'Greta Voss'], from: 10, after: ['wells2'], lines: `
Gr: I only came up to bring him the second list, Your Grace. And I find THIS.
-: On the physician's hearth stands a large kettle, a row of stoppered jugs, and a slate with dates on it going back a week and more.
R: It is a precaution. One takes precautions. It proves nothing about my opinion.
Gr: He has been boiling his water. Every drop. Since the day I first said it! Look at the dates!
R: ...Since the day the Princess fell ill. I could not promise the King his child. I thought, if the woman is right, and I did nothing.
> warm | You believed her, Lorcan. From the first day. | R: I suspected that she might not be wrong. For a physician that is a declaration of love. Do not repeat it.
> just | Then say so to the town. Boil the water. In both your names. | R: In hers. She has the lists. I only have the Latin, and a kettle I was ashamed of.
Gr: Twenty years. And he was boiling his water. I do not know whether to kiss him or drown him.
R: Rest, broth, and not doing either, mistress. Sit down. I will pour you a cup. It is quite safe.` });

  /* 12. Two pairs of mittens (seed: wards1, day 5; her children come home on day 23).  Twist: Drossen offered her
   *     a letter a month from her children if she would tell them what she saw at the gate, and she refused. */
  arc('maren', { tier: 'plot', title: 'Two pairs of mittens', who: 'Maren Dowe', seed: 'wards1', ride: 'tally-ledger', about: 'Maren Dowe is at the gate every dawn. Her children are numbers 2,208 and 2,209.' });
  sit({ id: 'maren1', until: 22, arc: 'maren', title: 'The weaver at the gate', blurb: 'Maren Dowe is at the bailey gate, as she is every dawn. She is knitting, and does not ask for anything.', where: 'bgate', from: 6, period: 'freeA', lines: `
Maren: Your Grace. I am not petitioning. I said my piece in your hall. I only stand here because it is the east side.
K: What are you making, Mistress Dowe?
Maren: Mittens. Two pair. Tib's hands were this big when I left. Annot's were this.
-: She shows you, finger and thumb. One measure is small. The other is very small.
Maren: They are well fed in the Tally House. Everyone says so. Fed, and taught, and numbered. Nobody strikes them.
Maren: I should almost rather they were struck. Then I would know what to hate. As it is I hate a school.
> warm | I have not forgotten what you asked me. | Maren: I know it. You look at the east when you pass. I watch for that. It is why I am still civil.
> just | Tell me about them. Not the numbers. | Maren: Tib whistles through a gap in his teeth. Annot will not eat a crust. That is all I can carry. The rest I left so I could run.` });
  sit({ id: 'maren2', until: 22, arc: 'maren', title: 'What she was offered', blurb: 'Maren Dowe asks a word, away from the gate. Somebody spoke to her at the ditch camp, in a good coat.', where: 'cloister', from: 12, after: ['maren1'], lines: `
Maren: I have to tell you a thing, and then you may put me out of your gate if you see fit.
Maren: A man came to the camp. Grey coat, good boots. Very gentle. He knew my children's numbers without looking.
Maren: He said I might have a letter from them. One a month. In their own hands. If I would only say what I saw at this gate. Who came. Who rode out.
K: And what did you say?
Maren: I said no. I said it before I had thought. And I have lain awake every night since, wanting to have said yes.
> warm | You told me. That is the whole of loyalty. I ask no more of anyone. | Maren: Do not make me out good, Your Grace. If he came again tonight I do not know what I would say.
> just | They will try it with others. Someone will say yes. | Maren: Someone with less to stand on than I had. I do not think I could hate them for it. I know what the letter weighs.
Maren: Annot cannot write yet. It would have been a mark. I would have known her mark.` });
  sit({ id: 'maren3', until: 22, arc: 'maren', title: 'Bigger', blurb: 'At the gate, the mittens are unravelled to the cuff and she is starting again.', where: 'bgate', from: 19, period: 'freeA', after: ['maren2'], lines: `
Maren: I pulled them out last night, Your Grace. Both pair. I am knitting them again.
K: Why?
Maren: Because it has been a year. I was making them for the hands I left. They will not be those hands now.
Maren: Tib will be ten. He may not whistle any more. That gap will have closed. I had not let myself count it.
> warm | Make them large, Maren. They can grow into what does not fit. | Maren: That is what my mother said of everything. Shoes, coats, husbands. Yes. Large.
> just | The Host marches on Fenwick. I mean to open that house. | Maren: I know you mean to. I am knitting as if you will. It is the only way I can tell you I believe it.
Maren: Your Chamberlain came by. He asked their names and wrote them down. Names first. He said he was making a list of whom to ask for.
Maren: Nobody has written their names in a year. Only the numbers. I watched him do it. He has a very plain hand.` });
  sit({ id: 'maren4', arc: 'maren', title: 'Too small', blurb: 'At the gate, in the evening. Maren Dowe is not alone, and for once she is not looking east.', where: 'bgate', who: ['Maren Dowe', 'Tib Dowe', 'Annot Dowe'], from: 23, period: 'freeB', after: ['maren3'], lines: `
-: A boy of ten and a girl of seven, in grey smocks, each with one hand held very tightly. On the other hands, mittens.
Maren: They do not fit, Your Grace. I made them large and they are still too small. Look at the size of him.
Tib Dowe: I am number... I am Tib. The man with the ledger said I am to say Tib first.
Annot Dowe: I ate the crust. On the cart. All of it. I did not want to but I was hungry.
Maren: She ate a crust. A year, and that is what they taught her. I shall never forgive them the crust.
> warm | Tib. Can you still whistle? | Tib Dowe: I am not allowed. ...Am I allowed? Here?
> just | Welcome home, Tib and Annot Dowe. Names first, in this country. | Maren: Names first. Yes. Say it again, both of you. I want to hear it till I am sick of it.
-: The boy puts two fingers to his mouth. There is no gap any more. The whistle that comes out is a new one, and louder.
Maren: Well. That is his, then. I shall learn it. I shall knit a third pair.` });
})();
