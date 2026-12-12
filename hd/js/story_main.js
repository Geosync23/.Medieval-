'use strict';
/* story_main.js — the main plot's talk that is not tied to a ride (docs/DESIGN.md 21.1 "battle days", 21.2 tier 1):
 * the council of war before each of the four battles and the quiet word after it, and three short sittings in which
 * Drossen's courtesy is met face to face.  The per-ride briefs and debriefs are in story_rides.js (global Rides).
 *   Stories.council(n) → { id, who, nodes, play(done) } for battle n (1 East Meadow, 2 the Engines, 3 Fenwick, 4 Vane's Gate)
 *   Stories.aftermath(n) → the same, for the evening after it.  `.play(done)` brings the speakers to stand by the king. */
(function () {
  const sit = Stories.sit, arc = Stories.arc;
  Stories.extra('Ser Casimir Vey', { role: 'noble', top: 0x5a5a62, hat: 1, job: 'envoy of Drossen' });
  Stories.WHO.Vey = 'Ser Casimir Vey';

  /* ---- the envoy: three meetings out of court.  Reasons to dislike Drossen, said politely, to the King's face ---- */
  arc('league', { tier: 'plot', title: 'The envoy’s courtesies', who: 'Ser Casimir Vey', seed: 'envoy2', about: 'Ser Casimir Vey is all courtesy and clauses. He would like a private word, each time he comes.' });
  sit({ id: 'league1', until: 16, arc: 'league', title: 'The envoy asks a word', blurb: 'Drossen’s envoy is waiting in the Great Court after his audience. He has, he says, a small kindness to mention.', where: 'statue', from: 6, lines: `
Vey: Your Grace. Unofficially. A courtesy, from my king to yours. I was asked to mention it in private, so that it should not seem a boast.
Vey: When Harrowmark enters the League, its children are entered on the Tally. That is the form. All of them. One makes no exceptions; exceptions are how disorder begins.
Vey: But one may choose the numbers. The Prince is to be number one. The Princess Wren, two. The infant, three. Low numbers. It is a very great honour.
K: You have numbered my children.
Vey: Provisionally. In pencil. I have seen the page myself. It is beautifully kept.
> hard | Take your pencil off my daughter's name, Ser Casimir. | Vey: I have no power to, Your Grace. Nobody has. That is rather the point of a ledger. I only thought you would wish to know they were well placed.
> blunt | Get out of my court. | Vey: Of course. I have offended. I was told that I might. I am sorry for it; it was meant kindly. That is the truth.
> just | And if a king declines the honour? | Vey: Then the numbers are assigned in the ordinary way, Your Grace. After. I should so much prefer the pencil.
-: He bows, exactly as low as the form requires, and goes. He has left the smell of good soap and a feeling of having been measured.` });
  sit({ id: 'league2', until: 25, arc: 'league', title: 'A book for children', blurb: 'Lady Crowe has something a Fen child was carrying. She thinks you should see it before the council does.', where: 'shelves', who: ['Lady Sabine Crowe'], from: 11, after: ['league1'], lines: `
C: A primer, sire. From a Tally House. A girl of seven had it under her smock at the gate. She would not give it up until she was promised it back.
C: It teaches letters. It is very well made. A is for Account. B is for Balance. C is for Count.
K: And further on?
C: N is for Number, which is Yours. O is for Order, which is Good. R is for Run, and there is a small drawing of a hand.
C: It rhymes. They sing it. I am told it has a pleasant tune.
> just | How do you come to know the tune, Sabine? | C: One hears things, sire. That is my office. Ask me again in a week. I may have an answer I can give.
> hard | They put the brand in a book for infants. | C: On the page for R. In red. So that it is the first colour a child there learns the name of.
> warm | The girl. Did she get it back? | C: I copied it and gave it back within the hour. She slept with it. It is the only book she owns. That is how it is done, sire. They make it the only one.
C: W is for Ward. There is no letter for mother. I looked.` });
  sit({ id: 'league3', until: 25, arc: 'league', title: 'The envoy looks at the floor', blurb: 'Ser Casimir Vey asks one more private word. This time it is not from his king.', where: 'statue', from: 17, after: ['league2'], lines: `
Vey: Your Grace. Unofficially. And this time truly so. Nobody has asked me to say it.
Vey: You hold a man in your undercroft. The third cell. I have no instruction about him. He is not in my papers at all.
K: But you know who he is.
Vey: I know that I have a nephew, Your Grace. A ward, from six years old. Very promising. He was sent on an errand in the spring and has not been entered since.
Vey: I recommended him. For the Tally. I thought it a fine start for a boy. I signed the form.
> just | He is fed, and he has a blanket. My gaoler saw to it. | Vey: A blanket. ...Thank you. I should not have known to ask for that. We do not issue them.
> hard | He came for my daughter, Ser Casimir. | Vey: I know what he came for. I know who taught him. I find I can no longer hold both those things and stand up straight.
> warm | You may see him, if you ask it of me plainly. | Vey: I cannot ask. If I ask, it is entered. Only tell your gaoler that he once had a wooden horse. He may still know the word.
-: He looks at the paving of your court for some time. It is the first thing you have seen him do that was not in the form.` });

  /* ---- councils of war: the morning of each battle, in the hall.  Hale Garrick is in all four, at volume ---- */
  Stories.council(1, { lines: `
B: The clans are on the east meadow. Six hundred, in no order at all. They are not here to take the keep. They are here because Drossen holds two boys.
F: Thane Brannoc's sons. Fourteen and nine. Wards of the Tally. Forty years of peace, sire, and it ends because somebody counted a child.
A: The gate is barred. Bread for nine days, water for more. Every man of the Host has eaten. I checked the last one myself.
G!: And every blade is SHARP! I was up till three! If a man of ours gets a nick today it will not be the edge's fault!
E: The town is watching from the wall. They have not seen a battle in their lives. Let it be short, Edric. And let them see you come back.
> just | We hold the gate and break nobody we need not. They are fathers too. | B: Hold, and do not chase. Aye. It is the harder order. It is the right one.
> blunt | Hold the line. Let them come to the wall and learn what it is. | B: They will learn. I would sooner they learned it cheaply. So would you.
> warm | Nobody dies today who does not have to. Either side. That is the whole plan. | A: I shall enter it as the plan, sire. It is the best one I have ever been handed.
Wa: I am to stand in the gate, sire. I have been told what to do. I am to not move.
G!: THAT is a plan! Go ON, the Wall! And you, sire. Mind your head. I only made the one of you.`, after: `
B: The gate held. They are back up the hill. Nine of ours dead. I knew every one. I trained six.
A: Nine, sire. The first in forty years. I have their names. I thought you would want to say them before you ate.
Wa: There was a boy on the field, sire. Theirs. Small. I picked him up. Nobody had said not to.
E: Come in, all of you. Wash. The town wants to cheer and does not know whether it is allowed. I have told them, tomorrow.
G!: I counted the blades back in. Nine short. I am going to hang those nine pegs empty. Nobody is to use them.` });
  Stories.council(2, { lines: `
Co: Four engines left of the six. Saltmere's hired men serve them. Each stone has a number, and there is a clerk who writes down where it lands.
Ga: Six hundred crowns, the Duchess was paid. I have the figure from her own factor. I ask it recorded that we were outbid by a sum I could have found.
B: They will stand off and throw. They do not want the wall. They want us to see what the wall is worth.
E: The children stay. I have said it, and the town has heard. So the wall had better be worth a good deal.
G!: Then we go OUT! We do not sit and be thrown at! Sire, I have forty pitch pots and a great wish to see an engine burn!
> blunt | We sally. Burn the engines where they stand. | B: At last, something I approve of. Dawn, the south postern. I will lead it.
> just | We sally for the engines, and only the engines. The crews may run. | Co: I will mark the clerk for you. Not to shoot. Only so you may see his desk go over.
> warm | Every stone they throw lands on somebody's kitchen. Let us stop them throwing. | A: I have the kitchens listed, sire. Forty in Wall Lane alone. I should be glad not to cross any out.
A: Dame Ottilie has moved the cradle to the inner wall. I mention it so that it is one thing fewer on your mind.
G!: PITCH POTS! Mind you throw them FAR, sire! I like this keep!`, after: `
B: The engines are burning. It cost us. Thirty-one. And they got one stone away before the last arm broke.
A: It fell under the nursery window, sire. The east side. The wall held. Nobody within was hurt. I went up myself before I told you.
E: She slept through it. Ada. Dame Ottilie stood between the window and the cradle, with nothing in her hands. I shall not forget that.
Co: The clerk wrote it down, sire. Where it landed. I watched him do it. He will have entered a nursery as a number.
G!: They aimed at a CRADLE. I have nothing to shout about that. I am going to go and make something heavy.
F: I kept the peace for forty years, sire. I should not have. Not with people who would do that. Harrowmark must march, and I will say so in council.` });
  Stories.council(3, { lines: `
B: Fenwick. A day's march. Marshal Varrow holds it with two thousand, and the Vale levies, who would sooner be at home.
I: I know the town, sire. Every lane. The Tally House is the old wool hall, on the square. It has one door, and cellars.
F: Four hundred children are in that house, by the envoy's own figure. Whatever is done must be done so that the door is opened from outside, and not in haste.
A: Four hundred small blankets, in the last wagon. And bread. And I have a list of names to ask for. Names first.
G!: And I am coming as far as the BRIDGE! Somebody has to mend what breaks! I have told the forge to mind itself!
> just | The house is the objective. The town second. Varrow last. | B: In that order. Good. Men fight better when they know what they are for.
> warm | Isolde. It is your street. You lead the van, with the line, and you open that door. | I: With the line. I will open it, sire. I will knock first. They will be frightened of soldiers.
> blunt | We break Varrow first. Then nobody is left to bar the door. | B: He is a careful man. He will not use children as a shield. I would stake a good deal on it. I am staking four hundred.
Co: The Vale men are in the second line. I have been among them. If somebody were to leave a gap, I think they would find it.
A: I will not be left behind, sire. I say it now so that we need not have it out at the gate. Wagons go where the Host goes.`, after: `
I: The door is open, sire. I knocked. A child opened it. She asked if I was the new clerk.
A: Four hundred and eleven, sire. I asked each of them their name. Some had to think. One had forgotten, and the others told her.
B: Varrow is taken. He gave his sword to Isolde, hilt first. He asked that his dead be named. I said I would see to it.
Co: The Vale levies found the gap, sire. All of them. They are sitting in a field, waiting to be told they have changed sides.
G!: I mended eleven wheels and a child's shoe! The SHOE was the hard one! I have never been so proud of a rivet!
A: I should like it entered that not one of them asked for bread before they were asked their name. They waited to be counted. We shall have to teach them not to.` });
  Stories.council(4, { lines: `
B: Vane's Gate. A grey wall across a valley, one lintel, and the Great Tally behind it. Osric is there himself.
F: The allies are read. Aurenne's forty lances. The clans, with their sons at home. Duke Rennick and the Vale, in the front rank, by his own asking.
C: The hymn board has told Drossen that we come by the north road. We come by the south. It is the first time I have enjoyed going to chapel.
Ga: The war has cost four thousand crowns. I ask that both halves of this be recorded: I have counted it, and I do not grudge it.
G!: I am NOT coming and I have made my peace with it! The forge stays lit! You will see the smoke from the road and know which way is home!
B: There is a place where the line will be thinnest. Before the lintel. I have asked for it.
> just | I will choose on the field, Bryn. Not here. | B: That is fair. I shall be where you can find me.
> warm | You hold the reserve, Bryn. I want you behind me, as you have always been. | B: Hm. Twenty years. I suppose one more day will not kill me. That is rather your point.
> blunt | The post is yours. Hold it, and live. That is an order. | B: Hold it and live. I will do the first. I will give thought to the second.
A: I shall be with the wagons, sire. A long way back. With the standard-bearer's spare boots. I mention it so that nobody need look for me.
E: Come home, Edric. All of you. I have nothing clever to add to that.`, after: `
B: It is won. The Gate is open. Osric gave himself up at the lintel. He said, then it falls to you. I did not ask him what he meant.
Wa: The standard-bearer went down, sire. In the press. I was too far. I am sorry. I am not fast.
Co: Somebody caught the staff. From the wagons. A small man, in an inky coat. It never touched the ground.
E: Edric. Sit down. No. Sit. He asked that it be entered as returned. One standard, in good order. Those were his words.
-: Nobody says anything for a while. Then somebody puts a cup in your hand, and you find it is the one with the chip.
F: There has never been a servant's name set above a battle, sire. There is no precedent. I should like to make one.` });
})();
