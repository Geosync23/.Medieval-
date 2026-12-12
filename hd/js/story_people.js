'use strict';
/* story_people.js — the stories of the people (docs/DESIGN.md 21.2, tier 5): thirteen of the household, three or four
 * short sittings each, in which the king gets to know them.  They keep to the household calendar at the head of
 * talk_threads_house.js (Gil and Clary day 11, the stable fire day 12, the kitchen wedding day 25...) and to the cast bible.
 * Hale Garrick, the master-at-arms, is loud in every line: the runtime gives him the big bubble. */
(function () {
  const sit = Stories.sit, arc = Stories.arc;

  /* ---- Hale Garrick: the smith and master-at-arms.  Loud, loyal, boisterous; teaches the weapons, any day ---- */
  arc('garrick', { tier: 'people', title: 'Hale Garrick, master-at-arms', who: 'Hale Garrick', about: 'The loudest man in Harrow Keep, and the gladdest to see you on your feet.' });
  sit({ id: 'garrick1', until: 20, arc: 'garrick', title: 'Garrick: back on your feet', blurb: 'The master-at-arms wants to see for himself that the fever left you an arm.', where: 'forge', from: 2, mini: 'forge', lines: `
G: THERE he is! Upright! I told them. I said, you cannot kill that one with a fever, I have seen him eat camp stew!
K: Good morning, Garrick. Half the bailey heard you.
G: Only half? I am losing my voice. Give me your hand. No, the sword hand. GRIP.
G: Hm. Like a wet fish. A good fish, mind. A king among fish. We shall have it back in a week.
> wry | You are a great comfort to an invalid. | G: I am! Ask anybody! I sat outside your door a whole night with a hammer, in case the fever came out!
> warm | I am glad to see you, Hale. | G: HA! And I you, sire, and I do not care who hears it. HEAR THAT, STABLE? I AM GLAD!
G: Every morning, you come to me. Ten swings. Then twenty. I ground your edge the week you fell ill and I mean to see it used.
G: And eat! Brask says you pick. A man who picks cannot lift. That is smithing, that is, not opinion.` });
  sit({ id: 'garrick2', until: 27, arc: 'garrick', title: 'Garrick and the six arrows', blurb: 'There is a dispute between the armourer and the captain about an arrow. It is conducted at volume.', where: 'trainroom', who: ['Hale Garrick', 'Ser Bryn Oakes'], from: 5, mini: 'archery', lines: `
G: SIX! I made six! A man makes six arrows, he expects to see six arrows!
B: You made five arrows and a thing with feathers on it. I confiscated the thing.
G: It was my BEST one! It had a whistle in it!
B: It had a whistle in it, sire. So the enemy would know where it was coming from.
G: So they would know to be AFRAID!
> wry | Garrick, did it fly straight? | G: ...It flew with CHARACTER, sire. It went where it wished. I respect that in an arrow.
> just | Captain, give the man his arrow. He may keep it on the wall. | B: On the wall. Not on a string. I can live with that, sire.
G: On the wall! Over the rack! With a little card! Hale Garrick made this!
B: I will write the card.
G: He is my oldest friend, sire. Twenty years. He has never once said a kind thing. I would die for him. PICK UP A BOW.` });
  sit({ id: 'garrick3', until: 27, arc: 'garrick', title: 'Garrick at the anvil', blurb: 'He is quiet this morning. For Garrick. He has a thing on the anvil he does not want to touch.', where: 'forge', from: 14, after: ['garrick2'], lines: `
G: They brought it down from the quarry, sire. The iron. Three strokes and a bar.
G: Somebody made that. A smith. Sat at a forge like this one and thought about the shape, and got it right.
K: You have not shouted once.
G: No. Well. I cannot seem to find it. I have been a smith thirty years and I never knew you could make a thing like that.
G: They said, make something useful of it. I have had it in the fire twice. I keep taking it out.
> warm | What do you want it to be, Hale? | G: Something a child can ring. I thought, a handbell. For the nursery. So it makes a noise somebody WANTS.
> blunt | Hit it, Garrick. It is only iron. | G: It is, sire. That is the worst of it. It is good iron. It did not ask.
G: A bell. YES. A small one. And I shall put my mark on it, so it is known who had it last.
G: THERE. That is better. Stand back, sire. I am going to hit this very hard and I may sing.` });
  sit({ id: 'garrick4', until: 27, arc: 'garrick', title: 'Garrick the night before', blurb: 'By the forge, the evening before the Host marches for the Gate. He has made you something.', where: 'forge', from: 26, period: 'freeB', after: ['garrick3'], lines: `
G: Sire! Over here! Do not look at it yet. LOOK AWAY. Now look.
-: It is a plain steel cap, with a nasal. Inside the brim, small and deep, somebody has cut a hart, a hammer, and the number twenty.
G: Twenty years. You and Bryn and Brose and me. I counted. Well. Brose counted. I hit things.
K: It is the best work you have done.
G: It is! I know it is! I have been at it a month, at night, I told the lads it was a kettle!
> warm | I will wear it tomorrow. And bring it back. | G: You bring YOURSELF back. The cap I can mend. I have no pattern for the other.
> wry | A kettle. And they believed you? | G: They are very stupid lads, sire. Good lads. Stupid. I love them all. DO NOT TELL THEM.
G: I am not coming. Somebody has to keep the forge lit. I have never minded it before.
G: So. You mind your head. That is an order from your armourer. I do not get to give many.` });

  /* ---- Alys Fenn: the king's body servant.  The hour, the weather, and nothing else ---- */
  arc('alys', { tier: 'people', title: 'Alys Fenn', who: 'Alys Fenn', about: 'She says the hour and the weather. She has mended the good cloak twelve times.' });
  sit({ id: 'alys1', until: 27, arc: 'alys', title: 'Alys and the good cloak', blurb: 'Alys Fenn is mending by your fire. You have never once asked her about herself.', where: 'kfire', from: 3, lines: `
Al: Half past the hour, Your Grace. Fine, with a wind. I shall be done directly.
K: That is my cloak.
Al: It is, Your Grace. The good one. It has caught on something again.
K: How many times have you mended it?
Al: Twelve, Your Grace. This is the thirteenth. It is no trouble.
> warm | Twelve times, and I never noticed. I am sorry, Alys. | Al: It is not meant to be noticed, Your Grace. If you noticed, I should have done it badly.
> wry | I should stop catching it on things. | Al: Your Grace catches it on the same nail every time. By the stable. I have never liked to say.
K: Why did you never say?
Al: Nobody asked, Your Grace. It is a quarter to. I shall take the nail out myself.` });
  sit({ id: 'alys2', until: 27, arc: 'alys', title: 'Alys speaks', blurb: 'She has something to say that is not the hour or the weather. It is costing her an effort.', where: 'kfire', from: 9, after: ['alys1'], lines: `
Al: Your Grace. It is a quarter past. I wish to say a thing. It is not the weather.
K: Go on, Alys.
Al: I dressed the old king nine years. He never knew my name. He called me girl. I was forty.
Al: You asked about the cloak. Nobody ever asked about the cloak.
Al: So I have decided to tell you when you look tired. I have not done it before. I may do it badly.
> warm | I would be glad of it. | Al: Then you look tired, Your Grace. There. It was not so hard. I have wanted to say it since Tuesday.
> wry | Do I look tired now? | Al: Your Grace looks like the cloak. Mended, and caught on something. That is all I shall say today.
Al: It is twenty past. Fine. A little cloud coming from the west.` });
  sit({ id: 'alys3', arc: 'alys', title: 'Alys and the plain coat', blurb: 'Alys has laid out your clothes for the Honours. She wants to tell you why she chose them.', where: 'kfire', from: 29, after: ['alys2'], lines: `
Al: I have brought the plain coat, Your Grace. Not the robes. Nobody told me to.
K: Why the plain one?
Al: He never liked you in the robes. He said you looked like a bed. He said it to me, not to you.
Al: I have brushed it. And I have left the ink on the cuff, where he took your arm at the gate. I could not.
> warm | Leave it, Alys. Leave it always. | Al: Yes, Your Grace. I thought you would say so. I have not got the heart for that one.
> just | You knew what I needed before I did. | Al: It is my work, Your Grace. But thank you. I shall remember you said it.
Al: It is seven o'clock. It is raining a little. I think it is allowed to.` });

  /* ---- Mistress Hilde Brask: three kings fed, none poisoned ---- */
  arc('brask', { tier: 'people', title: 'Mistress Brask', who: 'Mistress Hilde Brask', about: 'Three kings fed and none of them stayed for pudding.' });
  sit({ id: 'brask1', until: 27, arc: 'brask', title: 'Brask: sit and eat', blurb: 'The head cook has heard you pick at your food. She has cleared a corner of the kitchen.', where: 'kitchen', from: 2, mini: 'bread', lines: `
Br: There you are. Sit. No, there, by the warm. Tobin! A bowl! The good bowl!
K: Mistress Brask, I only came to say...
Br: You came to say thank you for the broth and you can say it with your mouth full.
Br: A fortnight I fed you through a spoon. Fourteen days! I have a right to see it go in by itself.
> warm | It was the broth that mended me. Reed says so. | Br: Reed says so! Reed gave you bark! I gave you a chicken! Let us be clear who did what!
> wry | Is it true none of the three kings stayed for pudding? | Br: Not a one. Your father had a council. Your brother had a horse. I made a quince tart for a horse.
Br: You will stay for pudding. I am not asking as a subject. I am telling you as the cook.
K: What is the pudding?
Br: You will find out when you have finished that. Eat.` });
  sit({ id: 'brask2', until: 21, arc: 'brask', title: 'Brask and the butter', blurb: 'There is a war in the kitchen. It is about fifty pounds of butter and it is not really about butter.', where: 'kitchen', who: ['Mistress Hilde Brask', 'Master Godwin Pike'], from: 10, after: ['brask1'], lines: `
Br: Fifty pounds! For a household of fifty! That is a pound a head for a MONTH, you bloodless man!
Pk: It is the allowance, Mistress Brask. It has been the allowance since the old queen. Quite so.
Br: The old queen ate dry toast and died of it!
Pk: She died of a fall, Mistress Brask.
Br: She fell because she was WEAK. From the TOAST.
> wry | Master Pike, how much butter would end this? | Pk: Seventy pounds, Your Grace. I have the figure. I had hoped not to be asked for it.
> just | Mistress Brask, what do you truly need? | Br: Sixty. And for him to come down and eat a hot dinner once, instead of counting it.
Pk: I was a scullion in this kitchen, Your Grace. Under her. She has not forgiven me for leaving it.
Br: He was a good scullion! He could have been a COOK! Sixty-five pounds, Pike, and I say no more about the toast.` });
  sit({ id: 'brask3', arc: 'brask', title: 'Brask lays a place', blurb: 'In the hall, the day after the Gate. She is laying the high table and daring anyone to speak.', where: 'hall', from: 29, after: ['brask2'], lines: `
Br: Do not say anything. I am laying his place. I have laid it twenty-six days and I am not stopping for this.
K: I was not going to stop you.
Br: He never finished a plate. Not once. He would get up and see to somebody. I used to keep it hot.
Br: Small man, big ledger, ate like a sparrow. I do not know why I liked him. He counted my butter.
> warm | Lay it every night, Hilde. As long as you like. | Br: I shall. And the first one who sits in it gets the ladle. I do not care if it is a duke.
> just | He told me to eat first. It was nearly the last thing. | Br: Then you will eat first. Sit down. I made the quince tart. Somebody is staying for pudding tonight.
Br: There. Knife, spoon, cup. He liked the cup with the chip. Said it had character.
Br: Go on. Sit. I am not crying, it is the onions. There are always onions.` });

  /* ---- Master Godwin Pike: the steward who was passed over ---- */
  arc('pike', { tier: 'people', title: 'Master Pike', who: 'Master Godwin Pike', about: 'Economy. He was passed over for Chamberlain and has been civil about it ever since.' });
  sit({ id: 'pike1', until: 27, arc: 'pike', title: 'Pike and the candle ends', blurb: 'The steward wishes to raise the matter of candles. It is the nearest he comes to conversation.', where: 'hall', from: 4, lines: `
Pk: Your Grace. A word on candle ends, if I may. We burn forty a night and recover the ends of nine.
K: Where do the others go?
Pk: The maids read by them, Your Grace. In the dormitory. It is against the rule. I made the rule.
K: And you have not stopped them.
Pk: I find that I walk past the dormitory somewhat loudly, Your Grace. So that they have time. Quite so.
> warm | That is kind of you, Master Pike. | Pk: It is economy, Your Grace. A maid who can read makes fewer mistakes with the linen. I should not wish it called kind.
> wry | You made a rule so that you could not enforce it. | Pk: I made it under the old king, Your Grace. I have been failing to enforce it for eleven years. It is my longest service.
Pk: I mention it only so the figures are understood. Thirty-one ends, unaccounted. Entered as reading.` });
  sit({ id: 'pike2', arc: 'pike', title: 'Pike and the forty-first key', blurb: 'The steward has a key that fits nothing. It is on his mind.', where: 'cellar', from: 12, until: 27, after: ['pike1'], lines: `
Pk: Forty locks in this keep, Your Grace. I have tried it in every one. Twice.
K: Brose gave it to you?
Pk: Master Thistlewood gave it me the day he was made Chamberlain. He said, you will know what it is for.
Pk: I do not know what it is for. I have not known for a year. I should have been Chamberlain, Your Grace. Everyone knows it.
> just | You would have been a good one. | Pk: I should have been an exact one, Your Grace. He is a good one. I have noticed there is a difference.
> wry | Have you tried asking him? | Pk: I would sooner eat the key, Your Grace. Quite so.
Pk: He trusted me with something, and did not say what. It is very annoying. I find I look after it rather carefully.` });
  sit({ id: 'pike3', arc: 'pike', title: 'Pike and the east windows', blurb: 'The steward lit every east window on the night of the Gate, against his own orders. He wishes to report himself.', where: 'hall', from: 29, after: ['pike2'], lines: `
Pk: I wish to report a waste of candles, Your Grace. Two hundred and twelve. On my own authority.
K: The east windows. We saw them from the road. The whole Host saw them.
Pk: It was not regular. There is a siege allowance. I exceeded it by two hundred and twelve.
Pk: I thought, if they are coming home in the dark, they should be able to see which way home is.
> warm | It was the first thing we saw, Godwin. Men wept. | Pk: Did they. Well. I shall enter it under lighting, then, and not under waste.
> just | The Crown will stand the candles. | Pk: No, Your Grace. I should prefer to stand them myself. I have never bought anything foolish before.
Pk: I know now what the key is for, Your Grace. It is for keeping. He knew I would keep it.
Pk: Quite so.` });

  /* ---- Wilf: the page who can add ---- */
  arc('wilf', { tier: 'people', title: 'Wilf the page', who: 'Wilf', about: 'He would like not to be noticed. He can add, and is ashamed of it.' });
  sit({ id: 'wilf1', until: 27, arc: 'wilf', title: 'Wilf and the sums', blurb: 'The page is scratching something in the dust by the court well and rubs it out when you come.', where: 'cwell', from: 5, lines: `
Wi: I was not doing anything, Your Grace.
K: You were doing a sum. I saw a seven.
Wi: ...It was the kitchen eggs, Your Grace. They said two hundred. It is a hundred and eighty-eight. I only looked.
K: Who taught you to add?
Wi: Nobody, Your Grace. It just does it. In my head. I cannot make it stop. Col says it is unlucky.
> warm | It is not unlucky, Wilf. It is rare. | Wi: Is it? ...My father said a page who counts is a page who steals. I never took an egg.
> wry | Twelve eggs short. Who has them? | Wi: Jess, Your Grace. For the stable cat. She has kittens. Please do not enter it.
K: Does Master Thistlewood know you can do this?
Wi: I think he looks at me, Your Grace. I thought it was because I was in trouble.` });
  sit({ id: 'wilf2', until: 27, arc: 'wilf', title: 'Wilf teaches Jess', blurb: 'In the garden cloister, where nobody goes, the page is giving a lesson.', where: 'cloister', who: ['Wilf', 'Jess'], from: 15, after: ['wilf1'], lines: `
Je: That one is a J. It has a hook. Like for a pot.
Wi: And the next one. Go on. You know it.
Je: E. And two snakes. J, E, snake, snake. That is ME. That is my whole name!
Wi: Your Grace! We were not. It is her half day. I asked Master Pike.
> warm | Go on with the lesson. I will be very quiet. | Je: He is a good teacher, Your Grace. He does not shout. He just waits till it comes.
> wry | Jess, what will you do with a whole name? | Je: Write it, Your Grace. In the household book. Under scullion. So it is known I was here.
Wi: She wants to send a letter. To her mother at Reedmere. I said I would only help with the hard words.
Je: All the words are hard. But I have got the snakes now.` });
  sit({ id: 'wilf3', arc: 'wilf', title: 'Wilf and tomorrow’s page', blurb: 'At the Chamberlain’s desk. A page of eleven is ruling a line very carefully.', where: 'ambdesk', from: 29, after: ['wilf2'], lines: `
Wi: Your Grace. I am sorry. He left me the book. I did not ask for it.
Wi: There are a hundred and forty pages at the back. In his hand. It says, Wilf, what to say when.
K: What does it say?
Wi: When the King has not eaten, say so twice. When the Treasurer says no, wait. When in doubt, count it again.
Wi: And on the last page it says, you were never in trouble. I only liked watching you add.
> warm | Then rule the page, Wilf. It is yours. | Wi: I have ruled it. Left, what we have. Right, what we owe. I did not know what to put on the bottom line.
> just | The house needs a clerk. Will you be it? | Wi: I am eleven, Your Grace. ...But the eggs came out right this morning. Two hundred. I counted.
Wi: I think the bottom line is where you put what you are worried about. So I have put your supper.` });

  /* ---- Pip: the fool ---- */
  arc('pip', { tier: 'people', title: 'Pip the fool', who: 'Pip', about: 'The only person allowed to tell the king the truth, and he overuses it.' });
  sit({ id: 'pip1', until: 27, arc: 'pip', title: 'Pip tells the truth', blurb: 'The fool is sitting on the rim of the fountain with his feet in it. He has a truth for you, as usual.', where: 'fountain', from: 3, lines: `
P: Nuncle! Come and be told the truth. It is free today. Tomorrow I am putting it up.
K: Go on, Pip.
P: You sit that throne like a man waiting for a horse. Everyone says so. I only say it to your face.
P: Second truth. Your herald is in love. Third truth. The goose is going to win.
> wry | That is three. I was promised one. | P: I overdo it, nuncle. It is my wound. A fool with only one truth is a priest.
> warm | And what is the truth about Pip? | P: Oh, that. That he was a tumbler till his knee went, and jokes are what you do sitting down.
K: Does the knee hurt?
P: Only when it rains or when I am sincere. So I avoid the both.
P: Go on. Go and sit your horse. I mean your throne. See? Free.` });
  sit({ id: 'pip2', until: 18, arc: 'pip', title: 'Pip writes a song', blurb: 'The fool is making a song for the play and cannot find the last line. He would like to try it on a king.', where: 'games', from: 16, after: ['pip1'], lines: `
P: Nuncle. Listen. There was a king who came home lame, from other people's wars...
P: He found a crown upon a nail and a goose behind the doors.
K: That is not bad.
P: It is terrible. But it scans. The trouble is the end. I have, and something, something, floors.
> wry | And he could not find his drawers. | P: Nuncle! That is WORSE than mine! I am delighted. You have a gift for it. A small, ugly gift.
> warm | And the people said, he is ours. | P: ...Oh. That is not a joke. I do not know what to do with a line that is not a joke.
P: I shall keep it, though. In a pocket. For when one is wanted.
P: A fool should always have one true line put by. Like a clean shirt.` });
  sit({ id: 'pip3', arc: 'pip', title: 'Pip makes a jest', blurb: 'The fool has not made a jest since the long eve. He is sitting by the fountain, dry-footed.', where: 'fountain', from: 29, after: ['pip2'], lines: `
P: I have not got one, nuncle. I have looked in all the pockets.
K: Nobody is asking you for one, Pip.
P: That is the trouble. If nobody asks, what am I? A short man in a loud coat.
P: He never laughed at me, you know. Brose. Not once in six months. He would say, noted. I lived for it.
> warm | Tell me the one he would have noted. | P: ...A chamberlain walks up to the gate of heaven. And he says, I have brought my own list.
> just | You are allowed to grieve, fool. Even you. | P: Am I? In this coat? ...Then I shall. For a day. And then I shall be unbearable again.
P: He would have said to eat first, nuncle. So I am saying it. Eat first.
P: There. That was nearly a jest. I felt it move.` });

  /* ---- Maud Kettle: the gaoler ---- */
  arc('kettle', { tier: 'people', title: 'Maud Kettle, gaoler', who: 'Maud Kettle', about: 'She wants an orderly gaol and feels sorry for all of it at once.' });
  sit({ id: 'kettle1', until: 23, arc: 'kettle', title: 'Kettle and the blankets', blurb: 'The gaoler has a count that does not come out. She would rather you heard it from her.', where: 'cells', from: 6, lines: `
M: Six blankets on the roll, Your Grace. Nine in the cells. I want that understood before Master Gault finds it.
K: Where did the three come from?
M: My own bed. And my sister's. And one I will not say. It is cold down here and they are only poachers.
M: The one in the third cell does not get one. He has not asked. He sits and looks at the wall as if it owed him.
> warm | Enter the blankets to the Crown, Maud. | M: I would sooner not, Your Grace. If they are entered they can be taken away. Mine cannot.
> blunt | You are soft for a gaoler. | M: I am an orderly gaoler, Your Grace. A cold man makes noise. I like a quiet gaol. That is all it is.
M: I have turned the key on forty men. I never once liked the sound.
M: Do not tell them upstairs about the blankets. They think I am fierce. It saves trouble.` });
  sit({ id: 'kettle2', until: 23, arc: 'kettle', title: 'Kettle and the third cell', blurb: 'The gaoler has been watching the man in the third cell. She has noticed a thing that frightens her.', where: 'cells', from: 13, after: ['kettle1'], lines: `
M: He counts, Your Grace. The man in the third. Under his breath. All day.
M: Steps to the door. Bricks in the wall. How many times I pass. He is never wrong. I tried him.
K: What did you do?
M: Walked past eleven times and told him ten. He said, eleven, mistress. Quite kindly. As if he was sorry for me.
M: I have had murderers down here. They were company. This one is like being looked at by a ledger.
> just | What do you think he is, Maud? | M: I think somebody made him, Your Grace. Out of a boy. I think there is a boy in there somewhere and he has not been let out.
> blunt | Do not talk to him again. | M: No, Your Grace. But I gave him a blanket. He folded it into four and set it down. He did not know what it was for.
M: He came for the baby. I know that. I would still like him warm. I cannot help how I am made.` });
  sit({ id: 'kettle3', arc: 'kettle', title: 'Kettle keeps a cell empty', blurb: 'The gaoler has a request about the third cell. It is not an orderly one.', where: 'cells', from: 25, after: ['kettle2'], lines: `
M: He is gone east with the exchange, Your Grace. He folded the blanket before he went. Into four.
M: And then he unfolded it. And put it round himself. Just to the door. And gave it back.
K: That is something.
M: It is the only thing I have done in this gaol that I am sure of.
M: I should like to keep the third cell empty, Your Grace. I have five others. It is not orderly. I know.
> warm | Keep it empty, Maud. As long as you are gaoler. | M: Thank you, Your Grace. I shall sweep it, mind. I am not sentimental.
> wry | An empty cell. Gault will want a reason. | M: Tell him it is for the next one who does not know what a blanket is for. He will not have a column for that.
M: Nine blankets, Your Grace. All mine. You may enter them now, if you like.` });

  /* ---- Ser Bryn Oakes ---- */
  arc('bryn', { tier: 'people', title: 'Ser Bryn Oakes', who: 'Ser Bryn Oakes', about: 'Twenty years behind you, never in front. Disapproval is how he pays attention.' });
  sit({ id: 'bryn1', until: 16, arc: 'bryn', title: 'Bryn disapproves', blurb: 'The captain of the guard is inspecting the wall and would like to inspect you while he is at it.', where: 'wall', kind: 'walk', from: 3, lines: `
B: You are favouring the left leg.
K: Good morning to you, Bryn.
B: A fortnight in bed. Then straight out to Appleby to wrestle pigs. Then the moor. I do not approve.
K: You came with me to Appleby.
B: Somebody had to watch you do it. I did not say I approved of myself.
> wry | Is there anything you do approve of? | B: The gate hinges. I oiled them myself. And Dunmore, when he is not thinking.
> warm | I am glad it is still you behind me. | B: Hm. Well. Twenty years. I would not know where else to stand.
B: That merlon is loose. And you are to sleep tonight. Both will be seen to.
B: Left leg, sire. I am watching it.` });
  sit({ id: 'bryn2', arc: 'bryn', title: 'Bryn and the axle', blurb: 'The captain is under a wagon in the bailey. It is the Chamberlain’s wagon, and he does not want it mentioned.', where: 'yard', from: 17, until: 27, after: ['bryn1'], lines: `
B: Do not tell him.
K: You are under Ambrose's wagon.
B: I am looking at the axle. Somebody should. He will sit on this thing all the way to Fenwick with his ledger.
B: I told him he was not to march. He said wagons go where the Host goes. I had no answer. I hate that.
> wry | You argued with him an hour in front of the council. | B: I did. He is a stubborn, inky little man and I have known him twenty years. So I am checking the axle.
> warm | You are fond of him. | B: I am used to him. At my age it comes to the same. Pass me that pin.
B: There. Sound. It will take a ditch. It will not take a hill at speed, so he is not to be let near one.
B: If you say a word of this I shall deny it, and I am a very good liar. I learned from him.` });
  sit({ id: 'bryn3', until: 27, arc: 'bryn', title: 'Bryn asks for the post', blurb: 'On the wall at evening. The captain has something to ask, and for once he looks at you while he asks it.', where: 'wall2', kind: 'walk', from: 26, period: 'freeB', after: ['bryn2'], lines: `
B: At the Gate there will be a place where the line is thinnest. There always is. I want it.
K: Reed says you have a knee that will not last an hour.
B: Reed is a physician. He thinks everything should last.
B: Twenty years I have stood behind you. I should like, once, to have stood in front. That is all it is.
> just | I hear you. I will decide on the field, not tonight. | B: That is fair. It is what I would say, in your boots. I do not have to like it.
> warm | I want you old, Bryn. Cross and old, on this wall. | B: Hm. That is the worst thing anyone has ever asked of me. I will think about it.
> blunt | If I give it to you, you hold it and you live. That is the order. | B: Hold it and live. I have had vaguer orders. Most of them from your brother.
B: Whatever comes, sire. It has been a good twenty years. I disapproved of all of it.` });

  /* ---- Ser Isolde Marrin ---- */
  arc('isolde', { tier: 'people', title: 'Ser Isolde Marrin', who: 'Ser Isolde Marrin', about: 'Twenty-three, brilliant, reckless. Born in Fenwick. Her mother went back.' });
  sit({ id: 'isolde1', until: 20, arc: 'isolde', title: 'Isolde on the roof', blurb: 'Your youngest knight is sitting somewhere she should not be, looking east.', where: 'wall', from: 4, lines: `
I: Sire! I am not on the roof. I was on the roof. I came down when I saw you. Mostly.
K: What were you looking at?
I: East. You can see the fen from the top on a clear day. It is only a grey line. I like to know it is there.
I: I was born in Fenwick. Did you know? We left when I was nine. My mother went back to keep the house.
> warm | Is she there still? | I: She writes. She wrote. Not since the spring. She is a terrible writer, it means nothing.
> blunt | Stay off the roof. I have four knights and I need all four. | I: Yes, sire. It is a very safe roof. ...Yes, sire.
I: Those people at the gate, with the hands. Two of them are from our street. I knew the baker's boy.
I: I am going to go and hit something, sire. With permission. Or without, but I thought I would ask.` });
  sit({ id: 'isolde2', until: 20, arc: 'isolde', title: 'Isolde at the smithy', blurb: 'She is having her sword ground, again, and standing far too close to the wheel.', where: 'forge', who: ['Ser Isolde Marrin', 'Hale Garrick'], from: 13, after: ['isolde1'], lines: `
G: THIRD time this week! There is no more edge to put on it, girl! You will have a needle!
I: Then make me a good needle, Master Garrick.
G: Sire! Tell her! A blade wants its weight! She fights like she has somewhere else to be!
I: I do have somewhere else to be. It is forty miles east and it has my mother in it.
> just | You will get there, Isolde. With the Host. Not ahead of it. | I: With the Host. Yes. I know. I say it to myself every night. It does not get easier to say.
> warm | Tell me about the house. | I: Blue door. A step that tips. She would never let anyone mend the step. She said it kept out fools.
G: Here. It is done. And I have put a notch by the hilt, so you look at it and think, Garrick says SLOW DOWN.
I: I will think it, Master Garrick. I do not promise more than that.` });
  sit({ id: 'isolde3', until: 27, arc: 'isolde', title: 'Isolde and the blue door', blurb: 'By the keep fire, after Fenwick. She is not alone, and for once she is sitting still.', where: 'hallfire', from: 22, after: ['isolde2'], lines: `
I: Sire. She is asleep. In the chair. Do not wake her, she walked the last mile and would not ride.
K: Your mother.
I: She was in the cellar. Three weeks. She had a ladle. She says she would have used it.
I: The step still tips. I fell over it. In full harness, in front of the whole van.
> wry | It keeps out fools. | I: That is what she said! The first thing! Not, my daughter, you live. She said, I see it still works.
> warm | You went down your own street and you did not lose your head. | I: I nearly did. At the corner. Then I saw the notch on my sword and I heard Garrick. So I waited for the line.
I: I thought I owed her a debt. For leaving. She says there never was one. She says I was nine.
I: I do not know what to do now, sire. I have never had nothing to run at.` });

  /* ---- Ser Corwin Hale ---- */
  arc('corwin', { tier: 'people', title: 'Ser Corwin Hale', who: 'Ser Corwin Hale', about: 'Bowman. Sardonic. Keeps a tally and wishes he did not.' });
  sit({ id: 'corwin1', until: 27, arc: 'corwin', title: 'Corwin keeps count', blurb: 'The bowman is fletching by the barracks fire and cutting something into a stick.', where: 'guardfire', from: 6, lines: `
Co: Sire. Come to see the famous wit at home. I am afraid it is his day off.
K: What is the stick?
Co: A tally. Every man I have shot. I started it at nineteen to be clever. Now I cannot seem to put it down.
Co: Forty-four. I know some of their faces. Not all. I feel worse about the ones I do not.
> just | Why keep it, then? | Co: Because if I stop, it was nothing. And if it was nothing, what was I? ...I did say it was his day off.
> wry | You could count deer instead. | Co: I tried. A deer has never once looked surprised. It lacks the same sting.
Co: I wintered in the Skarn hills as a boy, did you know. Fostered. They do not count. They sing the names instead.
Co: I never learned the tune. I have often thought that was where I went wrong.` });
  sit({ id: 'corwin2', until: 27, arc: 'corwin', title: 'Corwin and the engines', blurb: 'He found the siege engines and burned two. He has no remark about it, which is new.', where: 'guardfire', from: 13, after: ['corwin1'], lines: `
Co: I have been trying to think of something funny about it, sire. I am forced to report there is nothing.
K: Tell it plain, then.
Co: Six engines. Each one has a number. Each stone has a number. There is a clerk who writes down where each one lands.
Co: I watched him. He had a little desk. He was very neat. He will write down the nursery as a figure.
> blunt | You burned two. That is two fewer. | Co: It is. I did not shoot the clerk. I had him. I did not. I do not know which column that goes in.
> warm | You have not made a joke in a day. Are you well? | Co: I am excellent, sire. I am merely empty. It will pass. Ask me about the goose tomorrow.
Co: Forty-four, still. I thought you should know I held at forty-four.` });
  sit({ id: 'corwin3', arc: 'corwin', title: 'Corwin loses his place', blurb: 'By the fire, after the Gate. The tally stick is in two pieces.', where: 'guardfire', from: 29, after: ['corwin2'], lines: `
Co: I have lost my place, sire. Do not make a thing of it.
K: The stick.
Co: Broke in the press. Somewhere past sixty. I looked for the other half and then I thought, why am I looking.
Co: Wat's lad sang last night. The Skarn boy. All the names, ours and theirs. An hour of it.
Co: I knew the tune. After thirty years. It was in there the whole time.
> warm | Then sing it, Corwin. And put the stick on the fire. | Co: I may. Not with you watching. I have a reputation for being heartless and I have worked hard at it.
> wry | A bowman who cannot count. What shall I do with you? | Co: Promote me, sire. It is traditional.
Co: There. It burns well. It was good ash. I always did buy good ash.` });

  /* ---- Dunstan Reeve: the stable master ---- */
  arc('dunstan', { tier: 'people', title: 'Dunstan Reeve, stable master', who: 'Dunstan Reeve', about: 'He talks to horses and about horses. People are a second language.' });
  sit({ id: 'dunstan1', until: 11, arc: 'dunstan', title: 'Dunstan and your horse', blurb: 'The stable master has had your grey a fortnight with nobody riding him. He has views.', where: 'stable', from: 2, mini: 'horseshoes', lines: `
D: He has missed you. He will not say so. He has been biting the grooms to pass the time.
K: Has he been out?
D: Every morning. On a long rein. I would not put another man on him. He would take it as an insult, and so would I.
D: He stood at the door the whole fortnight. Facing the keep. A horse knows.
> warm | Thank you, Dunstan. For keeping him mine. | D: He kept himself yours. I only held the rope.
> wry | And did you miss me? | D: I am the stable master, sire. I missed the grey's temper being somebody else's trouble.
D: Old Merrylegs in the end stall. Twenty-two years. Carried your brother as a boy. I am saving her for the Prince.
D: When his mother allows. I have not liked to ask. I had rather face the grey.` });
  sit({ id: 'dunstan2', until: 16, arc: 'dunstan', title: 'Dunstan after the fire', blurb: 'The stable roof burned last night. Nobody was hurt. The stable master is sitting on an upturned bucket.', where: 'stable', who: ['Dunstan Reeve', 'Rafe'], from: 12, period: 'freeB', after: ['dunstan1'], lines: `
D: Not a horse lost. Kit got the grey out. The grey bit him for it. So that is all as it should be.
D: Rafe. Tell the King what you told me.
-: The groom is perhaps sixteen. He has soot to the elbows and cannot look up.
Rafe: It was my lantern, Your Grace. I hung it and went to supper. It is my doing.
D: It is a rusted hook's doing. I looked. I have told him four times. He wants to hear it from higher up.
> warm | Rafe. Was anyone hurt? | Rafe: No, Your Grace. Not a soul. ...I had not thought to start from that end.
> just | The hook was the Crown's. The fault is mine. | D: There, lad. You cannot argue with that, it is treason.
D: He will sit up with the new lantern a month. I will let him. A lad has to watch a thing behave before he trusts it.` });
  sit({ id: 'dunstan3', until: 27, arc: 'dunstan', title: 'Dunstan and Merrylegs', blurb: 'The Prince rode out on the old mare. The stable master would like to tell you how it went, at length, for him.', where: 'stable', from: 17, after: ['dunstan2'], lines: `
D: She knew. Merrylegs. The moment he was up. She went soft as butter. She has not gone soft for a rider in ten years.
D: He had his heels wrong and his hands wrong. She forgave all of it.
K: And the gate?
D: She will not do the gate. Never has. Ser Wat lifted the front of her. I have told him it is not done. He said it was done now.
> wry | My son was carried through my gate, in part. | D: The better part, sire. The front is the end with the sense.
> warm | You saved her for him. That was well thought of. | D: Your brother learned on her. I thought, there ought to be one thing from then that is still kind.
D: He came back and rubbed her down himself. Badly. I did it again after. I did not tell him.
D: He will do, sire. He asked her name before he asked how fast.` });

  /* ---- Brother Tam Oswin: the librarian ---- */
  arc('oswin', { tier: 'people', title: 'Brother Oswin', who: 'Brother Tam Oswin', about: 'Librarian, scribe, and tutor to two children who are cleverer than he is in different directions.' });
  sit({ id: 'oswin1', until: 27, arc: 'oswin', title: 'Oswin and the two leads', blurb: 'The librarian teaches the Prince and the Princess. He has the look of a man holding two dogs.', where: 'lectern', from: 3, lines: `
Os: Your Grace. Forgive the ink. The Prince drew a horse in the psalter and I have been making it into a capital H.
K: Is it a good H?
Os: It is a better horse. He has a gift, and no patience. She has patience, and corrects my Latin.
Os: Yesterday she asked why the chronicle says your grandfather won at the Reeds when the treaty reads like a draw.
> wry | And what did you tell her? | Os: That chronicles are written by the side that owns the ink. She wrote that down. I fear I shall be quoted.
> warm | You are good with them, Brother. | Os: I am outnumbered by them, Your Grace. But I would not change either for a quiet pupil. I had quiet pupils. I cannot recall one name.
Os: If you would look in on a lesson, some day. She would like it. He would like to be rescued.` });
  sit({ id: 'oswin2', until: 27, arc: 'oswin', title: 'Oswin and the chronicle', blurb: 'The librarian keeps the chronicle of the reign. He has a question about how to write this month.', where: 'lectern', from: 15, after: ['oswin1'], lines: `
Os: I have reached the fourteenth day, Your Grace. The engines. I do not know how to set it down.
Os: The old form is, in this year the king did such a thing. But it was not only you. A laundress carried water. A boy held a ladder.
K: Then write them in.
Os: Chronicles do not have laundresses, Your Grace. I checked. Four hundred years of this book and not one.
> just | Then this is the first. Name her. | Os: Clary. Her name is Clary. I shall write, in this year a laundress named Clary carried water to the wall. Oh, I like that.
> wry | Will there be room for the king? | Os: A line or two, Your Grace. Toward the bottom. You did well, but you were expected to.
Os: The Princess says a chronicle should say who was frightened. I told her that was everyone. She said, then it is short to write.` });
  sit({ id: 'oswin3', arc: 'oswin', title: 'Oswin and the last entry', blurb: 'There is an entry in the Chamberlain’s ledger that the librarian cannot read. He knows who can.', where: 'lectern', who: ['Brother Tam Oswin', 'Princess Wren'], from: 30, after: ['oswin2'], lines: `
Os: It is the last line he wrote, Your Grace. The night before. It is all numbers. I have tried four alphabets.
W: It is not an alphabet. It is ours. Give it to me, please.
-: She reads it with her finger, moving her lips, the way she did when she was five. It takes her some time.
W: It says, it is a good house. Count it for me. That is all. He has signed it with the mule.
Os: With the...?
W: A small drawing. He could not draw. It is plainly a mule.
> warm | Read it once more, Wren. | W: It is a good house. Count it for me. ...He knew I would be the one to read it. He put no hard words in.
> just | Enter it in the chronicle, Brother. Exactly so. | Os: With the mule, Your Grace? I shall do my best. I have had practice with horses.
W: I shall count it. Every day. I have already started. There are fifty-one of us, and one place laid.` });

  /* ---- Gil Wainwright and Clary: the east wall ---- */
  arc('gilclary', { tier: 'people', title: 'Gil and Clary', who: 'Gil Wainwright', about: 'A man-at-arms, a laundress, and a question on the east wall.' });
  sit({ id: 'gil1', until: 10, arc: 'gilclary', title: 'Gil has a question', blurb: 'A man-at-arms on the wall is practising something under his breath. It is not drill.', where: 'wall', from: 9, lines: `
Gi: Clary, I have been thinking. No. Clary. I am a plain man. No. Oh, Your Grace!
K: As you were, Wainwright. Who is Clary?
Gi: She does the linen, Your Grace. She has a laugh you can hear from the gate. I have been on the gate a year.
Gi: I mean to ask her. Up here, where it is quiet. I have got as far as her name and then my mouth stops.
> warm | Say it to me first. I am less frightening than she is. | Gi: Clary, will you have me. ...That is all of it. It sounded longer in my head.
> blunt | You held the gate on the seventh. You can manage a sentence. | Gi: That was only Skarn, Your Grace. There were forty of them. There is only one of her. It is worse.
Gi: I have no ring. A man-at-arms gets fourpence. I thought I would say, the ring is coming.
Gi: Thank you, Your Grace. I shall do it on the eleventh. I have picked the day so I cannot run.` });
  sit({ id: 'gil2', until: 27, arc: 'gilclary', title: 'Clary’s answer', blurb: 'In the wash house the laundress is laughing at something. You can hear it from the stair.', where: 'bwell', who: ['Clary', 'Gil Wainwright'], from: 12, after: ['gil1'], lines: `
Cl: He said, Clary, will you have me, the ring is coming. All in one breath, Your Grace. Like a man reporting a fire.
Gi: I had practised it slower.
Cl: And I said, Gil Wainwright, I have been hanging sheets under your wall for a year. What did you think they were for?
K: The sheets were a signal.
Cl: Nobody needs that many sheets hung on the east side, Your Grace. It gets no sun.
> warm | I wish you both joy. When is it to be? | Cl: Michaelmas, if we are all still here. And if we are not, then I shall have been asked, and that is something.
> wry | A year, Wainwright. She was signalling for a year. | Gi: I thought she was very thorough about the linen, Your Grace.
Cl: The Chamberlain says he will see about a ring. I told him not to trouble. He wrote it down anyway.` });
  sit({ id: 'gil3', arc: 'gilclary', title: 'The ring', blurb: 'A small parcel came from the goldsmith this morning, addressed in a hand everybody knows.', where: 'cbench', who: ['Clary', 'Gil Wainwright'], from: 29, after: ['gil2'], lines: `
Cl: It came this morning, Your Grace. From the goldsmith in the High Street. Paid for. With a note.
Gi: She has not let me read the note.
Cl: It says, Complaint entered about the delay. The ring is plain because plain lasts. Wear it in good order. A.T.
Cl: He ordered it before they marched. He had our names spelled right. Nobody spells Wainwright right.
> warm | Then wear it in good order. That is a royal command. | Cl: I shall, Your Grace. I shall never take it off for the wash. He would say that was what plain was for.
> just | He thought of everyone. I do not know how he found the hours. | Gi: He stopped me on the stair the night before, Your Grace. He said, Michaelmas, Wainwright. Do not be late. That was all.
Cl: We are going to call the first one Ambrose. If it is a girl she will have to bear it.` });

  /* ---- Old Perrin: the cellarer ---- */
  arc('perrin', { tier: 'people', title: 'Old Perrin', who: 'Old Perrin', about: 'Cellarer and butler: wine, ale, keys, and forty years of what was drunk at which table.' });
  sit({ id: 'perrin1', until: 27, arc: 'perrin', title: 'Perrin and the good wine', blurb: 'The cellarer hides the good wine behind the bad wine. He thinks nobody knows.', where: 'cellar', from: 4, lines: `
Pe: Your Grace! In the cellar! Mind the step. Nobody minds the step. Your father never minded the step.
K: What is behind those casks, Perrin?
Pe: More casks, Your Grace. Inferior. Not worth the looking.
K: Ambrose says it is the Aurenne red.
Pe: ...Master Thistlewood sees a great deal for a man with his nose in a book.
> wry | Who are you saving it for? | Pe: A day worth it, Your Grace. I have had it down here nineteen years. There has not been one yet. I am particular.
> warm | Forty years in this cellar. What was the best night? | Pe: Your grandfather's peace. The Reeds. We drank the hall dry and I slept on that step. That is why I mind it.
Pe: I shall know the day when it comes. A cellarer knows. It is the only gift I have.
Pe: The second cask from the wall. If I am dead by then, that is the one. Do not let Pike water it.` });
  sit({ id: 'perrin2', until: 27, arc: 'perrin', title: 'Perrin and the ghost', blurb: 'Something in the undercroft is eating the stalest loaf every night. The cellarer has not reported it.', where: 'cellar', from: 11, after: ['perrin1'], lines: `
Pe: It is not rats, Your Grace. A rat takes the fresh. This takes the stale, and leaves the crumbs tidy.
K: You have known a while.
Pe: A week. I have been putting out a better loaf. And a cup of the small ale. It drinks the ale.
Pe: Small feet in the dust. Very small. I have not followed them. I thought, if it wanted to be found it would say.
> warm | Keep putting out the loaf, Perrin. And a blanket. | Pe: I have, Your Grace. Maud Kettle gave me one. She did not ask what for. She is a good woman under all that.
> just | A child should not be living in a cellar. | Pe: No, Your Grace. But it chose the cellar, and something sent it choosing. I should go gently. It has been counted before, I think.
Pe: I talk to it. To the dark. I say what is for dinner. Last night something said, thank you.` });
  sit({ id: 'perrin3', arc: 'perrin', title: 'Perrin opens the cask', blurb: 'The cellarer has rolled out the second cask from the wall. He says he knows the day.', where: 'cellar', from: 29, after: ['perrin2'], lines: `
Pe: This is the day, Your Grace. I had thought it would be a wedding. Or a peace. It is neither. But it is the day.
K: The Aurenne red.
Pe: Nineteen years. I am going to draw the first cup, and it is not for you, begging your pardon.
-: He fills a chipped cup with great care and sets it on the step, where he once slept, and where a man ought to mind his feet.
Pe: He found me out in his first week. He never told Pike. He would come down and look at the cask and say, not yet, Perrin.
> warm | Draw me the second, then. And one for yourself. | Pe: I shall, Your Grace. I have never drunk with a king. I have poured for three.
> just | He would say you chose the day rightly. | Pe: He would say, enter one cask, opened, in good order. And then he would not drink it. He never did finish anything.
Pe: To the house, Your Grace. He said it was a good one. He would know. He counted it.` });
})();
