'use strict';
/* story_family.js — the places stories are told in, and the family's own arcs (docs/DESIGN.md 21.2, tier 4).
 * The Queen, Prince Tam (the king as teacher), Princess Wren (reading), Princess Ada with Dame Ottilie, and Ambrose.
 * Written to the fixed plot of section 9: each sitting opens on the day its subject is in the air. */
(function () {
  const P = Stories.place, sit = Stories.sit, arc = Stories.arc;
  /* ---- places: key, area, x, y, z, [walk to x, y, z] ---- */
  P('wall', 'bailey', 61, 42.8, 4, [73, 42.8, 4]);            // the south wall-walk of the bailey, over the moat
  P('wall2', 'bailey', 72, 42.8, 4, [62, 42.8, 4]);
  P('pells', 'bailey', 52.6, 35.6, 0);                        // the practice posts
  P('ring', 'bailey', 56.4, 33.6, 0);
  P('forge', 'bailey', 47.6, 18.6, 0);
  P('stable', 'bailey', 81.6, 17.6, 0);
  P('bgate', 'bailey', 80.6, 31.6, 0);
  P('bwell', 'bailey', 49.6, 24.8, 0);
  P('yard', 'bailey', 62, 35.6, 0, [70, 35.6, 0]);
  P('fountain', 'court', 28.6, 31.6, 0);
  P('courtwalk', 'court', 24.6, 27.6, 0, [33, 26.8, 0]);
  P('cbench', 'court', 28.2, 22, 0);
  P('cwell', 'court', 36.6, 23, 0);
  P('statue', 'court', 25, 18.4, 0);
  P('rose', 'garden', 27.2, 57.4, 0);
  P('gbench', 'garden', 27.2, 58.9, 0);
  P('gwalk', 'garden', 30, 56.8, 0, [20, 51, 0]);
  P('pond', 'garden', 40, 54.4, 0);
  P('pavilion', 'garden', 40.6, 47.4, 0.2);
  P('orchard', 'garden', 8, 67, 0, [15.5, 68.6, 0]);
  P('orchard2', 'garden', 13.4, 67.2, 0);
  P('hives', 'garden', 23.6, 66.6, 0);
  P('veg', 'garden', 23.4, 61, 0);
  P('cloister', 'garden', 18.8, 53.4, 0);
  P('library', 'N1', 30, 11, 3.2);
  P('shelves', 'N1', 31.4, 6.4, 3.2);
  P('lectern', 'N1', 37, 8.6, 3.2);
  P('maptable', 'N1', 23.4, 10.6, 3.4);
  P('nursery', 'N2', 36, 7.2, 6.4);
  P('bedsides', 'N2', 38.2, 6.8, 6.4);
  P('gallery', 'N2', 24.6, 12.8, 6.4, [32, 12.8, 6.4]);
  P('qroom', 'N2', 29, 8.6, 6.4);
  P('kfire', 'N2', 21.2, 6.6, 6.4);
  P('ambdesk', 'N2', 19, 12.6, 6.4);
  P('solar', 'T2', 10.6, 10.8, 6.4);
  P('study', 'T3', 10.6, 11.6, 9.6);
  P('treasury', 'T1', 9.4, 10.4, 3.2);
  P('hallfire', 'W0', 6.8, 28, 0);
  P('kitchen', 'W0', 10, 33.2, 0);
  P('hall', 'W0', 10.8, 25.6, 0);
  P('cellar', 'W-1', 7.4, 26.4, -3.2);
  P('cells', 'W-1', 9.6, 20.6, -3.2);
  P('trainroom', 'BK0', 68.4, 20.6, 0);
  P('rack', 'BK0', 62.6, 19, 0);
  P('guardfire', 'BK0', 72.8, 19, 0);
  P('tomb', 'CH0', 9.2, 59, 0);
  P('nave', 'CH0', 11, 55.6, 0);
  P('bathfire', 'RC0', 33.2, 47.4, 0);
  P('bathdoor', 'RC0', 27.6, 47, 0.2);
  P('games', 'RC0', 31.4, 52, 0);
  P('market', 'market', 112.6, 32.4, 0);
  P('marketwell', 'market', 105.6, 36, 0);
  P('stalls', 'market', 113, 37.6, 0);

  /* =====================================================================================
   * Queen Elinor: six sittings.  Her arc: sent from Aurenne at eighteen to marry a second son nobody wanted;
   * the sharpest head in the keep; her aunt's army has a price, and the price is a daughter.
   * ===================================================================================== */
  arc('elinor', { tier: 'family', title: 'The Queen', who: 'Queen Elinor', about: 'Elinor, who came from Aurenne at eighteen and stayed.' });
  sit({ id: 'elinor1', until: 27, arc: 'elinor', title: 'The Queen, on the wall', blurb: 'She has not slept. Walk the wall with her a while.', where: 'wall', kind: 'walk', from: 2, period: 'freeB', lines: `
E: Walk with me. If I sit down I shall fall asleep, and I am not ready to.
K: How is she?
E: Hot. Cross. She told Master Reed his Latin was wrong. I take that as a good sign.
E: I sat with you a fortnight, you know. The same fever. You talked about a mule.
K: Harkness. It was a very good mule.
E: So I gathered. I was jealous of it by the fourth night.
> warm | You should sleep, Elinor. I will sit with her. | E: You will sit, and fidget, and she will send you away. But yes. Thank you.
> wry | You look worse than the mule did. | E: There he is. I had wondered when my husband would be well enough to be rude.
E: Look at it. All that barley. When I came here I thought it the dullest country I had ever seen.
K: And now?
E: Now it is mine, and nobody had better touch it.` });
  sit({ id: 'elinor2', until: 18, arc: 'elinor', title: 'A letter from Aurenne', blurb: 'Her aunt has written about Wren. She would like to say what she thinks, sitting down.', where: 'gbench', seats: { E: 'ga.b0', K: 'ga.b1' }, kind: 'sit', from: 5, lines: `
E: Sit. I have read my aunt's letter four times and it gets no shorter.
E: She will lend us her friendship. In return she wants Wren, at her court, from her tenth birthday.
K: Fostered. Not taken.
E: That is the word she uses. I was fostered too, Edric. I was eighteen, and they called it a marriage.
E: I do not say it turned out badly. I say nobody asked me.
> warm | Then we ask Wren. Before anybody answers for her. | E: Yes. Good. She will have opinions. She will have footnotes.
> just | We need Aurenne. But not at any price. | E: No. Not at any price. I wanted to hear you say it before the council did.
> wry | Your aunt frightens me more than Drossen does. | E: She should. Drossen only wants your kingdom. Aunt Maud wants you to sit up straight.
E: She is nine. She corrects the grace at table. She would run that court inside a year.
E: That is what worries me. She might like it.` });
  sit({ id: 'elinor3', until: 27, arc: 'elinor', title: 'How she came here', blurb: 'In the garden, among the roses she planted the year she arrived.', where: 'rose', kind: 'stand', from: 9, lines: `
E: I planted these the first spring. Aurenne roses. Everyone said they would not take.
E: I was eighteen. I had been sent to marry a second son who was away at somebody else's war.
K: I was at Calder. I got your portrait in a saddlebag. It had been sat on.
E: You wrote back that I looked sensible. Sensible! I cried for a day.
K: I meant it as the highest thing I knew.
E: I know that now. It took me three years to learn the language you speak, and it is not the one they speak here.
> warm | They took, Elinor. The roses. | E: They did. Stubborn things. I am told it is the soil.
> wry | I still think you look sensible. | E: And I still think you write like a quartermaster. Brose says that is a compliment too.
E: Six months a queen. I did not want it. Aldwin was a better king than people say.
E: But I find I am good at it. Do not tell the council. They think it is them.` });
  sit({ id: 'elinor4', until: 20, arc: 'elinor', title: 'The children stay', blurb: 'The engines are coming. She has made up her mind about something and wants you to hear it from her.', where: 'gallery', kind: 'walk', from: 13, lines: `
E: Lord Finch came to me this morning. Very gently. He has a plan to send the children west.
E: To Aurenne. Tonight, by the drovers' road, with forty men.
K: It is not a foolish plan.
E: No. It is a kind one. And the answer is no.
E: If the king's children leave by night, every mother in Underwall will know what the king thinks of the wall.
E: They stay. I stay. Wren has already told Tam it is a matter of policy.
> warm | Then the wall had better hold. I will see that it does. | E: I know you will. That is why I can say it.
> blunt | You are braver than I am. | E: I am not. I am frightened to the roots of my hair. I have simply decided where to be frightened.
> just | You are right. I should have seen it first. | E: You were counting stones. Somebody has to count the other thing.
E: Dame Ottilie has moved the cradle off the outer wall. She did it before anybody asked.
E: Go on. Go and be a soldier. I will be here being a queen at people.` });
  sit({ id: 'elinor5', until: 21, arc: 'elinor', title: 'Before Aunt Maud', blurb: 'Queen Maud arrives today. Elinor is, for once, nervous, and it is rather enjoyable.', where: 'qroom', kind: 'stand', from: 19, lines: `
E: Is this collar straight? Do not say sensible.
K: It is straight. You have asked Alys twice. She told me.
E: My aunt once sent a duke home to change. A duke, Edric. He went.
E: She will call you the soldier. She will pretend not to hear your first three answers.
K: What do I do?
E: Answer the fourth time exactly as you did the first. She respects a wall.
> wry | I have faced cavalry with less instruction. | E: Cavalry does not remember what you wore in the year of the comet.
> warm | She raised you. She cannot be so terrible. | E: She is entirely terrible. And she taught me everything. Both things.
E: And when she meets Wren, say nothing. Let them at each other.
E: I have a small wager with Brose on who blinks. I am not telling you which way.` });
  sit({ id: 'elinor6', arc: 'elinor', title: 'His place', blurb: 'On the wall, the evening after. She has something to ask, and does not quite ask it.', where: 'wall2', kind: 'walk', from: 29, period: 'freeB', lines: `
E: You did not eat. I am told that is my business now.
K: Who told you?
E: Nobody. There is a page in his ledger. It says, the Queen will see to it. He had ruled the line under it.
E: I am not him, Edric. I cannot find boots. I do not know one joke about a mule.
K: No.
E: But I can stand here. On this side. If you would like somebody to.
> warm | I would like that very much. | E: Good. Then that is settled, and entered.
> wry | You will not be as funny. | E: Not as funny. Righter, though. He said so himself, in writing, and I intend to frame it.
E: Wilf has ruled tomorrow's page. He asked whether he was allowed. I said it was required.
E: Come down. There is soup. You will eat it, and I shall watch you do it.` });

  /* =====================================================================================
   * Prince Tam: six lessons.  The king is the teacher; the sword turns out to be for standing watch.
   * ===================================================================================== */
  arc('tam', { tier: 'family', title: 'Teaching Tam the sword', who: 'Prince Tam', about: 'Tam is eleven and wants a sword. What he is given is a lesson.' });
  sit({ id: 'tam1', until: 27, arc: 'tam', title: 'Tam: the first lesson', blurb: 'He has a wooden sword and a list of reasons. Teach him where to put his feet.', where: 'pells', kind: 'teach', from: 2, lines: `
T: I have reasons. One, I am eleven. Two, Ser Wat says my arm is long. Three...
K: Feet.
T: ...Feet?
K: Everything starts in the feet. Stand as if somebody means to push you over.
T: Like this?
K: No. That is how a man stands when he wants to be painted. Wider. Bend your knees.
T: It feels silly.
> warm | It felt silly to me. My serjeant made me stand so for a week. | T: A WEEK? Before you even hit anything? ...Did it work?
> blunt | Silly keeps you standing. Now, I am going to push. | T: Ow. ...I did not fall, though. Did you see? I did not fall!
K: Good. That is the lesson. Tomorrow you may hold the sword while you do it.
T: Father. Is Wren going to be all right?
K: Yes. Feet, Tam. Stand so that I believe you.` });
  sit({ id: 'tam2', until: 27, arc: 'tam', title: 'Tam: the grip', blurb: 'He is holding it like a ladle. Show him.', where: 'pells', kind: 'teach', from: 4, lines: `
K: Show me how you hold it.
T: Tight. So nobody can knock it out.
K: Tight is how you hold a rope. Hold it like a bird. Firm enough to keep, soft enough to live.
T: That is a strange thing for a soldier to say.
K: My serjeant said it. He had never held a bird in his life. Now, strike the post.
-: The wooden sword cracks against the pell, bounces, and very nearly takes off the prince's own ear.
T: I meant to do that.
> wry | The post is terrified. Again. | T: You are laughing. Ser Bryn never laughs. I like it better when you teach.
> warm | Everybody hits themselves once. Better with wood. | T: Did you? Truly? Where? ...Can I see the scar?
T: Those people at the gate. With the marks on their hands. Who did that?
K: Men who think people are things to be counted. Strike again. Mind the ear.` });
  sit({ id: 'tam3', until: 27, arc: 'tam', title: 'Tam: after the meadow', blurb: 'He watched the battle from the wall stair. He is very quiet, and still wants his lesson.', where: 'pells', kind: 'teach', from: 8, lines: `
T: I watched. From the stair. Mother knows, I told her after.
K: And?
T: It was not like the songs. It was slow. And then it was fast, and I could not tell who was winning.
K: Nobody can. That is the truest thing you will ever learn about it.
T: Were you afraid?
> just | Yes. Every time. It is the men who are not that you must watch. | T: Oh. I thought it was only me. I thought I was the only one in the family.
> warm | I was. And I thought about you on that stair, and stood better for it. | T: You saw me? ...I stood properly. Knees bent. Like you said.
K: Guard, then. Today I teach you the only thing that matters. How not to be hit.
-: He takes the guard, feet wide, knees bent. Nobody has had to remind him.
T: Uncle Aldwin was not afraid of the boar. And it killed him.
K: That is why I teach you this first.` });
  sit({ id: 'tam4', until: 27, arc: 'tam', title: 'Tam: the watch', blurb: 'He has been counting wagons all week with Ambrose. Today you give him the real lesson.', where: 'ring', kind: 'teach', from: 12, lines: `
T: Brose made me count the flour again. Forty sacks. I said forty. He said, count them, do not say them.
K: And how many were there?
T: ...Thirty-eight. Two had split. How did he know?
K: He did not. That is why he counts. Guard.
K: Now hold it. Just hold the guard. Do not strike.
T: For how long?
K: Until I say. A sword is not for hitting, Tam. It is for standing where you are and not being moved.
-: A minute goes by. His arms begin to shake. He does not lower the sword.
> warm | Down. That was a watch. You stood it. | T: That is all? Standing? ...It was harder than hitting.
> blunt | Down. Most grown men drop it sooner. | T: Truly? I thought my arms would come off. I did not want you to see.
T: So a king is a sort of sentry.
K: The best ones. Go and tell Brose it was thirty-eight.` });
  sit({ id: 'tam5', until: 27, arc: 'tam', title: 'Tam: after the ride', blurb: 'He rode out yesterday and has not stopped talking. Let him teach you something for once.', where: 'pells', kind: 'teach', from: 17, lines: `
T: And then Merrylegs would not go through the gate, so Ser Wat picked up the front half.
K: Of the horse.
T: Of the horse! And I said, that is not regular, and he said, it is a gate, my prince.
K: Guard. Show me the cut I taught you.
-: It is clean. The post rocks. He steps back out of reach before you can say it.
T: I stepped out. Did you see? I thought of it myself.
> warm | I saw. I could not have taught that. You found it. | T: I found it. ...Can I show you again? In case it was luck.
> wry | Who taught you that? I want a word with him. | T: You did! Mostly. Some of it was Ser Wat. He says to move like a door.
T: Father, the country looks different from a saddle. Bigger. There are people in all of it.
K: There are. And every one of them is the reason for the sword.` });
  sit({ id: 'tam6', arc: 'tam', title: 'Tam: the last lesson', blurb: 'At the posts, the morning after. He has brought two wooden swords.', where: 'pells', kind: 'teach', from: 29, lines: `
T: I brought yours. I thought you might want to hit something.
K: I might.
T: Brose taught me the stores. You taught me the guard. I have been thinking it is the same lesson.
K: Go on.
T: You count what you have. You stand where you are. You do not say forty when it is thirty-eight.
-: You find you have nothing to add. He has it all, and tidier than you ever put it.
> warm | He would be proud of you. I am. | T: I counted the stores this morning. His way. It came out right.
> just | That is the whole of kingship. It took me forty years. | T: I had better teachers. ...That is not rude. It is only true.
T: Guard, then. I will go slowly. You have not slept.
K: Is that an order, Prince Tam?
T: No, sir. Only a count.` });

  /* =====================================================================================
   * Princess Wren: five readings.
   * ===================================================================================== */
  arc('wren', { tier: 'family', title: 'Reading with Wren', who: 'Princess Wren', about: 'Wren is nine, reads everything, and corrects it.' });
  sit({ id: 'wren1', until: 24, arc: 'wren', title: 'Wren and the Treaty of the Reeds', blurb: 'She is out of bed and in the library. She has found something in a treaty.', where: 'library', seats: { W: 'n1.d0' }, kind: 'read', from: 4, lines: `
W: Father. Good. Sit, please. I have found a mistake in the Treaty of the Reeds.
K: You were dying two days ago.
W: I was not dying. I was hot. Master Reed says I may read if I do not excite myself.
K: And are you excited?
W: Extremely. Listen. Harrowmark shall protect the Fen March so long as the reeds grow. So LONG as.
W: Everyone says the treaty lapsed. It cannot lapse. The reeds are still growing. I asked a drover.
> warm | You asked a drover. From your sickbed. | W: Through the window. He was very civil. He did not know what a clause was, but he knew reeds.
> just | Then we still owe the Fen folk our protection. | W: Yes. That is what it says. I do not see why it should stop being true because it is inconvenient.
W: Grandfather signed it. Uncle Aldwin forgot it. I should like you not to.
K: Read me the rest. Slowly. I am only a soldier.` });
  sit({ id: 'wren2', arc: 'wren', title: 'Wren and the cipher', blurb: 'She and Ambrose have a secret alphabet. She has decided you may learn it, on conditions.', where: 'shelves', who: ['Princess Wren', 'Ambrose Thistlewood'], kind: 'stand', from: 6, until: 27, lines: `
W: You may learn it. But you may not teach it to Tam. He would use it for horses.
A: I have told the Princess that a cipher known to three is a rumour. She has overruled me.
W: It is very simple. Each letter is a number, and the number is where the word sits in the ledger.
K: Whose ledger?
A: Mine, sire. She chose it because it is the dullest book in the keep. Nobody would look.
W: When I was ill he wrote me one word, every hour, on a slate. I had to work it out. It kept me awake to be cross with.
K: What was the word?
W: Home. It took me all night. I thought it would be longer.
> warm | It is the longest word there is. | A: I told her so, sire. She said it was four letters and I should not be sentimental.
> wry | Brose, you taught a child of nine to keep secrets from me. | A: I taught her to count, sire. The secrecy she had already.
W: Now. Your first word. No helping him, Brose.` });
  sit({ id: 'wren3', until: 18, arc: 'wren', title: 'Wren writes her terms', blurb: 'Great-aunt Maud wants to foster her. Wren has drafted a reply and would like a second reader.', where: 'library', seats: { W: 'n1.d0' }, kind: 'read', from: 10, lines: `
W: I have written my terms. For Aurenne. Mother said I might, if I showed you.
K: Your terms.
W: One. I come home every harvest. Two. I bring my own books. Three. Nobody marries me to anybody without asking.
W: Four. I may write to Tam in cipher and they may not read it.
K: You have not taught Tam the cipher.
W: I shall have to, then, shall I not. It is a sacrifice.
> warm | Do you want to go, Wren? Tell me truly. | W: I do not know. They have four hundred books. But you would all be here. I am still deciding which is heavier.
> just | These are good terms. Add one. That you may come home if you ask. | W: Oh. Yes. That is the important one, and I left it out. I shall put it first.
W: Lord Finch says a child cannot treat with a queen. I looked. There is no rule.
K: There will be, after you.` });
  sit({ id: 'wren4', until: 27, arc: 'wren', title: 'Wren and her great-aunt', blurb: 'She has met Queen Maud. She would like to tell you how it went, in order.', where: 'gbench', seats: { W: 'ga.b0', K: 'ga.b1' }, kind: 'sit', from: 20, lines: `
W: She pretended to be deaf. On the right side. So I went and sat on the left.
K: And?
W: Then she pretended to be asleep. So I read her my terms anyway. Aloud. All nine.
K: There were four.
W: I have had time to think. She woke up at number six.
W: She said I was an impertinent child. I said I was a party to the treaty.
> wry | Did she send you to change your dress? | W: She looked at it. I looked at hers. We left it at that.
> warm | I think she likes you. | W: I think so too. She called me Elinor twice, by mistake. It was not by mistake.
W: She agreed to seven of them. I am holding out for the harvest.
W: Father. She is very old. I think she is lonely in all that gold. I did not expect that.` });
  sit({ id: 'wren5', arc: 'wren', title: 'Wren asks a question', blurb: 'In the library, late in the day. She has a question that is not in any book.', where: 'library', seats: { W: 'n1.d0' }, kind: 'read', from: 26, lines: `
W: Father. If you find out a true thing, and telling it hurts somebody, was it wrong to find it out?
K: This is about the numbers. On the board.
W: I only wanted to know why they were not hymns. I was not trying to catch anyone.
W: He taught me my letters. He gave me a comfit every Sunday. And I counted, and it was him.
K: You did not make it true, Wren. You only read it.
W: Brose said that. He said the ledger does not make the debt.
> warm | He was kind to you. That was true as well. Both things are true. | W: Both things. Yes. I can hold two things. It is only that they are heavy.
> just | It was right. And it cost you something. That is how you know. | W: Then I should like it to cost less next time. But I would still count.
W: I am going to keep going to chapel. I have decided. Somebody should sit at the front and look at him kindly.
K: I will sit beside you.` });

  /* =====================================================================================
   * Princess Ada and Dame Ottilie: five visits to the nursery.
   * ===================================================================================== */
  arc('ada', { tier: 'family', title: 'The nursery', who: 'Dame Ottilie', about: 'Ada is ten months old and teething. Dame Ottilie keeps the book.' });
  sit({ id: 'ada1', until: 22, arc: 'ada', title: 'The nursery book', blurb: 'Dame Ottilie keeps a record of the Princess Ada. She would like it witnessed.', where: 'nursery', who: ['Dame Ottilie', 'Princess Ada'], kind: 'stand', from: 3, lines: `
O: Your Grace. I am glad you have come. The book wants a witness and the Queen is asleep at last.
K: The book.
O: The nursery book. Every tooth, every fever, every first. I kept one for the Prince and one for the Princess Wren.
O: Entered this morning: the Princess Ada, a second tooth, lower, left. Accompanied by remarks.
Ada: Bo.
O: That is not a word. I have looked into it. It is a noise she makes at keys.
> warm | May I hold her? | O: You may. Mind the tooth. She has been trying it on the furniture.
> wry | What did the book say about me, this fortnight? | O: That the King was ill, and a worse patient than the Princess. I entered it in pencil.
-: She is heavier than you remember, and warmer, and she takes hold of your collar as if it had been promised to her.
O: Entered: the King, upright, and holding his daughter. I shall put that in ink.` });
  sit({ id: 'ada2', arc: 'ada', title: 'Ada and the keys', blurb: 'The Chamberlain has forty-one keys. The Princess Ada has plans for all of them.', where: 'nursery', who: ['Dame Ottilie', 'Ambrose Thistlewood', 'Princess Ada'], kind: 'stand', from: 8, until: 27, lines: `
O: Master Thistlewood, you are not to jingle. She had just gone off.
A: I did not jingle, Dame Ottilie. I walked. The keys formed their own view.
Ada: Bo!
O: There. Now she is up, and she wants them, and I shall have no peace till supper.
A: She may have the cellar key. It is the largest and the least use to an enemy.
-: The Princess Ada receives the cellar key in both hands and puts as much of it in her mouth as will go.
> warm | You are soft, Brose. Twenty years and I never knew. | A: I am a quartermaster, sire. I issue what is needed. She needed a key.
> wry | That key has been in every cellar from here to Calder. | A: And is cleaner than most spoons, sire. I boil them. Dame Ottilie has inspected.
O: I have. Entered: one key, issued, on loan.
A: On loan. She understands the terms. Look at her face.` });
  sit({ id: 'ada3', until: 27, arc: 'ada', title: 'After the stone', blurb: 'A stone fell under the nursery yesterday. Dame Ottilie has an entry to make and wants you by.', where: 'nursery', who: ['Dame Ottilie', 'Princess Ada'], kind: 'stand', from: 15, lines: `
O: Entered, the fourteenth day. A stone, from an engine, below the east window. The floor shook.
O: The Princess Ada woke, looked at the ceiling, and went back to sleep.
K: And you?
O: I stood between the window and the cradle. I do not know what I thought I should do about a stone.
O: I am sixty-one, Your Grace. I have never in my life been where a thing like that could find me.
> warm | You stood in the right place. That is all any soldier does. | O: Is it? I had thought there was more skill to it. I only stood.
> just | You did not leave her. I will not forget it. | O: I should think not. It is in the book. I entered myself. I have never done that before.
Ada: Bo.
O: Yes, child. Bo. She has said it to the crack in the wall all morning. I believe she is telling it off.
O: They aimed at a nursery. I should like that entered somewhere larger than my book.` });
  sit({ id: 'ada4', arc: 'ada', title: 'A first word', blurb: 'Dame Ottilie has witnessed something and will swear to it.', where: 'nursery', who: ['Dame Ottilie', 'Ambrose Thistlewood', 'Princess Ada'], kind: 'stand', from: 23, until: 27, lines: `
O: I wish it entered that I was present, sober, and not a fanciful woman.
A: Dame Ottilie, I beg you will not make a deposition of it.
O: At a quarter past nine the Chamberlain came in, with the keys. The Princess stood up in her cradle.
O: She looked at him. She pointed. And she said, perfectly clearly, Bo.
Ada: Bo!
O: Brose. She means Brose. She has meant it for three weeks and none of us had the wit to hear it.
-: Ambrose Thistlewood, who has an answer for everything, looks at his keys for some time.
> warm | Her first word is your name, old friend. | A: It is a syllable, sire. It is very probably wind. ...I shall enter it as a word.
> wry | Not Father. Not Mother. The man with the keys. | A: She has a sound grasp of who runs the house, sire. I say that with respect.
A: Forty-one keys, and I never had one for this.` });
  sit({ id: 'ada5', arc: 'ada', title: 'Ada looks for him', blurb: 'In the nursery, the day after. Dame Ottilie has not known what to write.', where: 'nursery', who: ['Dame Ottilie', 'Princess Ada'], kind: 'stand', from: 29, lines: `
O: She woke at six and looked at the door. She has looked at it all morning.
Ada: Bo?
O: I have not known what to enter, Your Grace. I have left the line empty. I have never left a line.
K: Give her to me.
-: She comes to you, and looks over your shoulder at the door, and then, after a while, at you.
Ada: Bo.
> warm | No, little one. But I knew him. I will tell you all of it. | O: Do. Tell her the mule. He would want her to have the mule.
> just | Enter that she asked for him. It is the truth. | O: Yes. That she asked for him, by name. It is the only word she has.
O: Master Pike sent up the cellar key. He said it was hers, on loan, and the loan stands.
-: The Princess Ada takes the key in both hands. It is very large, and very clean.` });

  /* =====================================================================================
   * Ambrose Thistlewood: four sittings, all before the Gate.
   * ===================================================================================== */
  arc('ambrose', { tier: 'family', title: 'Twenty years of Brose', who: 'Ambrose Thistlewood', until: 27, about: 'The man who found the boots, the bread and the joke.' });
  sit({ id: 'ambrose1', arc: 'ambrose', title: 'Ambrose and the mule', blurb: 'By the hall fire. Everyone says you talked about a mule in your fever. He will tell you which one.', where: 'hallfire', kind: 'stand', from: 3, until: 27, lines: `
A: You talked in the fever, sire. The Queen asked me afterwards who Harkness was. I said a place.
K: And the mule?
A: The mule was also at Harkness. I was wrong about the mule. I have never minded saying so.
A: I said he would not cross the ford. He crossed it carrying two wounded men and the flour.
K: You wanted to eat him.
A: I had him entered as rations, sire. He is the only ration that ever looked at me like that.
> wry | You kept three hundred men alive and you remember the mule. | A: The men thanked me, sire. The mule never did. One remembers the debts outstanding.
> warm | I would have died in that bed without you counting the hours. | A: You would have died of the broth, sire. I only counted. Mistress Brask did the rest.
A: Eat something. You have been up three days and you are the colour of the ledger.
A: That is not a joke. Well. It is a small one.` });
  sit({ id: 'ambrose2', arc: 'ambrose', title: 'Ambrose shows you the ledger', blurb: 'At his desk. He would like you to know how the book is kept. He does not say why.', where: 'ambdesk', kind: 'stand', from: 10, until: 27, lines: `
A: I should like you to see how it is kept, sire. Not to keep it. Only to know.
A: Left page, what we have. Right page, what we owe. Bottom line, what I am worried about.
K: The bottom line is rather long today.
A: It is a thoughtful week. Candles, here. The chapel has had forty more than it can burn.
K: Is that important?
A: Everything is important until it is counted, sire. Then most of it is candles.
> wry | You have ink on your cuff again. | A: I have had ink on that cuff since Calder, sire. It is the same ink. I am attached to it.
> warm | Why show me now, Brose? | A: Because a book only one man can read is a risk, sire. I enter risks. That is all.
A: The page boy can add. Wilf. He hides it. I have my eye on him.
A: There. Now you have seen it. You may go back to being a king.` });
  sit({ id: 'ambrose3', arc: 'ambrose', title: 'Ambrose and the boots', blurb: 'In the court, by the well. He has found you a pair of boots. He always does.', where: 'cwell', kind: 'stand', from: 17, until: 27, lines: `
A: Your marching boots, sire. Resoled. The left one had Calder in it still.
K: You are not marching, Brose. Bryn says so. I say so.
A: Ser Bryn says a great many things, sire. I have fed him for twenty years and he has not yet said thank you.
A: I have only ever been where you were. I am too old to learn another place to be.
> blunt | You are fifty and you count candles. You will stay with the wagons. | A: With the wagons, sire. Certainly. Wagons go where the Host goes. I have looked into it.
> warm | I do not want to lose you. That is the whole of it. | A: Then we are agreed, sire, for I do not wish to be lost. I shall be very careful. I shall take a list.
K: You are not brave, you always tell me.
A: I am not, sire. I am only thorough. It looks the same from a distance.
A: Try the left one. If it pinches, say so now. I will not have you fighting a war in a boot that pinches.` });
  sit({ id: 'ambrose4', arc: 'ambrose', title: 'In case of a wagon', blurb: 'He wants to walk you round the storerooms, the evening before the last council.', where: 'cellar', kind: 'stand', from: 25, until: 27, lines: `
A: Flour, there. Salt behind it. The good wine is behind the bad wine, where Old Perrin thinks I cannot see.
K: Why are you telling me this?
A: In case of a wagon, sire. A man can be run over by a wagon at any time. I have seen it. I enter it as a risk.
A: Wilf has the second key ring. Pike has the forty-first key and does not know what it opens.
K: What does it open?
A: Nothing, sire. I had it made so that he would have something to wonder about. It has kept him civil for a year.
> wry | You are a wicked old man. | A: I am a quartermaster, sire. It is the same trade with better records.
> warm | Nothing will happen to you. I will not allow it. | A: No, sire. I am sure that is so. All the same, flour, there. Salt behind it.
A: It is a good house, Edric. I have counted worse.
A: Now come up. It is cold, and you have not eaten, and I have said so twice.` });
})();
