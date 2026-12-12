'use strict';
/*
 * story_refit.js — old writing, refitted (docs/WRITING.md; global `Refit`).  Load after game_stories.js and the story_*.js
 * files (and after story_rides.js); it does nothing harmful without them.
 *
 * Three things, all taken from writing the game already had:
 *   1. SITTINGS.  Personal threads (talk_threads_*.js), the council's arcs from the cast bible and one court serial, rewritten
 *      as bubbles in the sitting format of game_stories.js and handed over with Stories.add.  Every id begins `rf_`.
 *      People the stories files already cover are left to them; Hale Garrick gets one more sitting on his own arc and turns
 *      up, loudly, in six of the others.
 *   2. THREADS AS OFFERS.  Household threads nobody has rewritten are offered one at a time in a free period
 *      (Phase.provide): the king walks to the person and the thread's own words are played, cut into bubbles (speech) and
 *      panel lines (what is described).  Nothing in talk_threads_*.js is changed.
 *   3. THE DAY AFTER.  Short mutters, keyed to the day after each ride, so that the household talks about it (Talk.mutter).
 *
 * A thread and its sitting are the same story: Refit.sync() marks the one when the other has been heard, both ways.
 *   Refit.ARCS, Refit.sittings() → [{ id, arc, from, until, where, who }], Refit.FROM { sitting id: thread key and visit },
 *   Refit.COVERED (thread keys left alone because a story arc tells them), Refit.offers(period, day), Refit.cut(tree),
 *   Refit.sync(), Refit.MUTTERS, Refit.install().
 */
const Refit = (function () {
  const has = n => { try { return n === 'Stories' ? typeof Stories !== 'undefined' : n === 'Phase' ? typeof Phase !== 'undefined' : n === 'Talk' ? typeof Talk !== 'undefined' : n === 'Game' ? typeof Game !== 'undefined' : n === 'GameUI' ? typeof GameUI !== 'undefined' : false; } catch (e) { return false; } };
  const MAX = 190;

  /* people from the town who come up to the keep for their sittings */
  const CAST = { 'Reynold Brook': { apron: true, job: 'cobbler of Underwall' }, 'Magota Vane': { fem: true, job: 'netmaker, born at Vane\'s Gate' }, 'Edith Colley': { fem: true, job: 'of the mine cottages' } };

  /* ---------------------------------------------------------------- the sittings ---------------------------------------------------------------- */
  // th: [thread key, visit] this sitting retells
  const ARCS = [
    { arc: 'rf_hob', tier: 'people', title: 'The serjeant\'s roll', who: 'Serjeant Hob Carter', about: 'Thirty years a serjeant, and he cannot read the roll he keeps.', sits: [
      { id: 'rf_hob1', th: ['hob_roll', 0], from: 8, until: 13, where: 'guardfire', who: ['Serjeant Hob Carter'], title: 'The roll the serjeant cannot read', blurb: 'The serjeant has the garrison roll and eleven names to strike off it. He is not getting on.', lines: `
-: The serjeant has the garrison roll in his fist. He is looking at it the way a man looks at a locked door.
H: Eleven to strike off, sire. I have to mark them.
H: I cannot read. Thirty years. I know each man's line by the shape of it. I know which are the eleven.
H: I would only sooner somebody said the names while I did it. So it is not just a mark.
> kind | Give me the roll. I read, you mark. | H: Aye. Slow, sire. I make a square cross. They are owed a tidy one.
> soldierly | You know them better than the paper. Say them yourself. | H: All eleven, then. With the village after. It will take a while, sire. It ought to.
-: After each name he says Present, very low, as if answering for the man.
H: Hal Hackett was the ninth. His brother Tom owed him nine shillings. He never once asked for it.
H: That is the roll, sire. Do not tell Garrick I cannot read. He would make me a book. Out of IRON.` },
      { id: 'rf_hob2', th: ['hob_roll', 1], from: 15, until: 27, where: 'forge', who: ['Serjeant Hob Carter', 'Wilf', 'Hale Garrick'], title: 'The serjeant gets a clerk', blurb: 'Nineteen names this time. The serjeant had help with them, from somebody who did not say a word.', lines: `
H: Nineteen this time, sire. I had the roll out and my face on wrong, and the little page came by.
H: Wilf. Never says a word. He put his finger on the first name and waited. Then the next. Never read one aloud.
Wi: You know them, Serjeant. I only know where they are written.
H: There. That is the most he has said since Michaelmas.
G: A CLERK! Hob has a clerk! I have made the lad a knife. For pens! Smallest thing I ever forged. I had to hold it with tongs for mice!
Wi: It is very sharp, Master Garrick. I have cut three pens and one thumb.
G: THAT IS HOW YOU KNOW IT IS A KNIFE!
> kind | He knew you would want to say them yourself. | H: He did. That lad sees what a man cannot do, and stands just where it is.
> wry | A serjeant with a clerk. You will want a desk next. | H: I will want a drink next, sire. The desk can wait for peace.
H: Nineteen, sire. Said, every one. Wilf has the place marked for next time. I told him there had better not be one.` },
      { id: 'rf_hob3', th: ['hob_roll', 2], from: 30, where: 'yard', who: ['Serjeant Hob Carter', 'Wilf'], title: 'The roll, out of his head', blurb: 'The serjeant calls the whole roll on the meadow at dusk. He has no paper in his hand at all.', lines: `
H: I am calling the roll on the meadow at dusk, sire. All of it. Out of my head.
Wi: I have the book, in case. He will not need it.
H: When I come to the chamberlain's name, the whole Host answers. I have told them. He is on my roll. I put the mark myself.
H: A square cross. He would have said it was out of true. He would have been right.
> kind | There is no man I would sooner hear it from. | H: Thirty years shouting at men, sire. So I would have the voice for one day. This is the day.
> soldierly | Carry on, Serjeant. | H: Sir. ...I called you that when you were a captain. Before either of us was anything else.
Wi: Serjeant. After the roll. I could teach you the letters. Only the ones in the names, to start.
H: ...Only the ones in the names. Aye. I could stand that.` } ] },

    { arc: 'rf_simm', tier: 'people', title: 'The dark stretch', who: 'Simm Carter', about: 'A young guard, a stretch of wall where the torch blows out, and a tune.', sits: [
      { id: 'rf_simm1', th: ['simm_dark', 0], from: 4, until: 11, where: 'wall', who: ['Simm Carter'], title: 'Something daft', blurb: 'Simm Carter of the wall guard wants to ask you a thing. As a soldier.', lines: `
Si: Can I ask you a thing, sire? As a soldier? Were you ever frightened of something daft?
Si: Not the enemy. Something daft.
> wry | Geese. To this day. | Si: GEESE? Truly? ...Oh, that is a weight off. It is the dark, with me.
> soldierly | Every man on a wall is afraid of something. What is yours? | Si: The dark, sire. Only the dark.
Si: The stretch by the north tower, where the torch blows out. I have told nobody. I hum, to get past it.
Si: Always the same tune. The lads think I am cheerful. I let them.
-: Something falls out of his helmet. It is a crust. He looks at it as if it had nothing to do with him.
Si: That is for later, sire. The dark is hungry work.` },
      { id: 'rf_simm2', th: ['simm_dark', 1], from: 15, until: 22, where: 'wall', who: ['Simm Carter', 'Hale Garrick'], title: 'Worse than the dark', blurb: 'Simm was on the dark stretch when the first stone came over. He has been thinking about it since.', lines: `
Si: I was on the dark stretch when the first stone came over, sire. In the night. And I thought, well. That is worse than the dark.
Si: So the dark is not the worst thing. I never had anything to put next to it before.
G: The DARK? Is that all? Lad, I am afraid of Mistress Brask and I am twice her size!
Si: Does it help, Master Garrick? Shouting?
G: Not a bit! But it lets the fear know where you ARE! Saves it looking!
> kind | That is most of courage, Simm. Having something to put next to it. | Si: Is it? I thought it would be bigger. I thought courage would feel like something.
> wry | Did you hum? | Si: I did not! I never thought of it. I was too busy.
G: Too busy to be frightened! That is the whole secret, boy, and I have just given it away for nothing!` },
      { id: 'rf_simm3', th: ['simm_dark', 2], from: 24, where: 'wall2', who: ['Simm Carter'], title: 'Not humming', blurb: 'Simm Carter has a thing to show you, on the unlit stretch by the north tower.', lines: `
-: Simm walks, quite steadily, down the unlit stretch to the north tower and back. He is not humming.
Si: There, sire. I wanted you to see it.
Si: A little lass from the Fenwick carts was scared to cross the yard in the night. I walked her.
Si: You cannot hum when you are the one somebody is holding on to.
> kind | You have relieved the watch on that stretch, Simm. For good. | Si: I will still hum a bit, sire. For pleasure. It is a good tune.
> soldierly | Well done, soldier. | Si: Sire! ...I stood up too quick. That was my supper went down the wall.
Si: She asked was I ever afraid. I said of everything, once. She said that was a lot to carry along one wall.` } ] },

    { arc: 'rf_hackett', tier: 'people', title: 'What Tom Hackett owes', who: 'Tom Hackett', about: 'A guardsman who bets, his brother Hal, and a debt the chamberlain bought.', sits: [
      { id: 'rf_hackett1', th: ['hackett_debt', 0], from: 3, until: 6, where: 'guardfire', who: ['Tom Hackett'], title: 'The odds', blurb: 'Tom Hackett of the garrison would like to know the odds on a thing.', lines: `
Tom Hackett: Your Grace would not know the odds on a thing, would you?
Tom Hackett: Only I owe Jon Sutter fourpence, Bran a shilling, my brother Hal nine shillings, and a man at the Regret whose face I never saw.
> wry | The odds on your paying any of it? | Tom Hackett: Long, sire. Very long. I would not take them myself.
> fair | Nine shillings to your brother is the one to pay first. | Tom Hackett: That is what Hal says. Well. He would.
Tom Hackett: He never asks for it. That is what makes it the worst one.
Tom Hackett: He says I am to stop. He says it the way I would say it to him, if it were him. I hate that.
Tom Hackett: I will pay him after the next watch. Or the one after. He is not going anywhere.` },
      { id: 'rf_hackett2', th: ['hackett_debt', 1], from: 9, until: 15, where: 'nave', who: ['Tom Hackett'], title: 'Paid on the day', blurb: 'Tom Hackett is in the chapel. He has paid one of his debts.', lines: `
Tom Hackett: I paid Hal, sire. All nine. I put it in his hand, under the cloak, here in the chapel.
Tom Hackett: It is the only one I ever paid on the day. He would have laughed himself sick.
> kind | He knows it was paid, Tom. | Tom Hackett: I would lay you... No. I will not lay anything on that. I will just have it be so.
> soldierly | Then you owe him one more thing. Live decently. | Tom Hackett: That is a harder debt than nine shillings, sire. He would have said so too. In fewer words.
Tom Hackett: The serjeant said his name off the roll. Present, he said after it. For Hal.
Tom Hackett: I have never been present for a thing in my life. I thought I might start.` },
      { id: 'rf_hackett3', th: ['hackett_debt', 2], from: 16, until: 27, where: 'guardfire', who: ['Tom Hackett', 'Ambrose Thistlewood'], title: 'An investment', blurb: 'The chamberlain has had Tom Hackett in, with a page of every debt the man owns.', lines: `
Tom Hackett: The chamberlain has had me in, sire. He had a page with all my debts on it. ALL of them. He found the man at the Regret!
A: The man at the Regret is called Purkiss and is owed two and six. He was not hard to find. He was hard to stop talking.
A: I have paid them, sire. I cannot abide a discrepancy in the barracks.
Tom Hackett: I am to pay him back a penny a watch. He says it will take four years, and I am to be alive for all four.
A: I do not lose investments, Hackett.
> wry | He has made you an investment, Tom. | Tom Hackett: I have been a bad bet my whole life, sire. Nobody ever put money on me before.
> kind | Then be alive for all four. | Tom Hackett: I mean to be. Listen to that. It surprised me too.
Tom Hackett: I gave my dice to Jon. He put them in the poor box. He thinks that is funny.
A: It is, a little.` },
      { id: 'rf_hackett4', th: ['hackett_debt', 3], from: 29, where: 'nave', who: ['Tom Hackett'], title: 'A penny a watch', blurb: 'Tom Hackett has a small ruled card, punched with holes, and nobody to give it to.', lines: `
-: Tom Hackett holds out a small ruled card, punched with holes. One hole a watch.
Tom Hackett: Two years and eleven months left to pay him, sire. A penny a watch. And nobody to pay it to.
Tom Hackett: So it goes in the widows' box. Every watch. Till it is square.
Tom Hackett: I will not have it said he lost on me.
> kind | He did not lose on you, Tom. | Tom Hackett: Not yet, sire. Ask me in two years and eleven months.
> soldierly | Then pay it out, to the last penny. | Tom Hackett: To the last penny. He ruled the card himself. I am not going to be the one to spoil his column.
Tom Hackett: Jon wanted to bet me I would not finish. I said no. First time. He fell off the bench.` } ] },

    { arc: 'rf_rafe', tier: 'people', title: 'The lantern in the hay', who: 'Rafe', about: 'The groom whose lantern it was, the night the stable roof burned.', sits: [
      { id: 'rf_rafe1', th: ['rafe_lantern', 0], from: 12, until: 14, where: 'stable', who: ['Rafe'], title: 'Whose lantern it was', blurb: 'Rafe the groom has something to say about the fire, and nobody has asked him to say it.', lines: `
Rafe: It was my lantern, sire. In the stable. I hung it on the hook, same as every night, and went for my supper.
Rafe: When I came back the hay was alight.
-: He says it to the floor.
Rafe: Nobody has said it was me. I would sooner somebody did.
> kind | Was anyone hurt? | Rafe: No, sire. Kit got the grey out. Not a horse lost. ...I had not thought to start from that end of it.
> fair | I will have it looked into. Properly. | Rafe: Yes, sire. I would like that. Whatever it finds.
Rafe: I could not swallow, before. I have said it now. It does not put the roof back. But I have said it.` },
      { id: 'rf_rafe2', th: ['rafe_lantern', 1], from: 15, until: 26, where: 'stable', who: ['Rafe', 'Hale Garrick'], title: 'A rusted hook', blurb: 'The chamberlain climbed to the stable beam himself. Rafe has the finding, and does not know where to put it.', lines: `
Rafe: Master Thistlewood came down, sire. He climbed to the beam himself, at his age, and looked at the hook.
Rafe: Rusted through. He said the lantern fell. He has written it so.
Rafe: I hung it on a rusted hook. I still hung it.
G: And I MADE that hook! Years back! So if we are handing out blame, form a line, lad, I am ahead of you!
Rafe: You are not to say that, Master Garrick.
G: I shall say what I like in a stable! The new hook is iron as thick as my thumb, with a guard. A horse could hang off it. I TRIED.
> kind | A man is not to blame for what he could not see. | Rafe: That is what Dunstan says. I will come round to it. I think I have to hear it a few more times.
> wry | Then the Crown is at fault. It was the Crown's hook. | Rafe: You cannot say that, sire! ...Can you?
G: He can! He is the KING! That is the whole use of him!` },
      { id: 'rf_rafe3', th: ['rafe_lantern', 2], from: 27, where: 'stable', who: ['Rafe'], title: 'Watching it behave', blurb: 'Rafe is sitting up in the stable tonight, with a lantern on a new hook.', period: 'any', lines: `
Rafe: I am sitting up with the lantern tonight, sire. On the new hook.
Rafe: I am not afraid of it. I only want to watch it behave, the once.
> kind | Then I will sit with you a while. | Rafe: There is a bucket, sire. It is a clean one. Mostly.
> soldierly | Stand your watch. Then sleep. | Rafe: Yes, sire. I think I will. After.
-: The lantern does nothing at all, for a long time.
Rafe: There. That is all it ever had to do.
Rafe: The first thing to ask is was anyone hurt. I know that now. It is what I would ask a lad, if it were him.` } ] },

    { arc: 'rf_nan', tier: 'people', title: 'The ninth step', who: 'Nan Rudd', about: 'The housekeeper does not hold with ghosts. There is one on the north stair.', sits: [
      { id: 'rf_nan1', th: ['ninth_step', 0], from: 4, until: 10, where: 'gallery', who: ['Nan Rudd'], title: 'A draught on the north stair', blurb: 'Mistress Rudd is holding a dead candle and wishes it understood that she does not hold with ghosts.', lines: `
Na: I do not hold with ghosts, sire. I have forty rooms and no time for them.
Na: But there is a draught on the north stair that blows a candle out at the ninth step. Always the ninth. Only after midnight.
Na: The girls will not go up. I go up. I do not like it.
> wry | A ghost that keeps to one stair and regular hours. I have had worse lodgers. | Na: That is as may be. The old king's mother died on that stair. I would sooner you had not made me say so.
> shrewd | A draught comes from somewhere. Which way does the flame lean? | Na: ...Toward the wall. Not from it. TOWARD it. That is not how a window does it.
Na: I shall sit up. On the eighth step. With a dark lantern and my rosary, and I shall feel a fool.` },
      { id: 'rf_nan2', th: ['ninth_step', 1], from: 11, until: 18, where: 'gallery', who: ['Nan Rudd'], title: 'What came out of the wall', blurb: 'Mistress Rudd sat up on the eighth step. She has found her ghost, and it had bare feet.', lines: `
Na: I sat up, sire. A little after one, the wall on the ninth step opened. A panel.
Na: Out came the draught, and then a candle, and under the candle the Princess Wren in her nightgown. With a book as big as her chest.
Na: Good evening, Mistress Rudd, she says. This passage goes to the library. It is in the builder's accounts.
Na: Nine years old. She found it in a LEDGER.
> kind | What did you do? | Na: Wrapped my shawl round her and walked her to bed. Bare feet, on stone! Then I went back for a look.
> wry | And what did you say to the ghost? | Na: I said bed. I have said it to worse. Then I went back for a look.
Na: It is filthy, that passage. Forty rooms I thought I had. I have forty-one.` },
      { id: 'rf_nan3', th: ['ninth_step', 2], from: 19, where: 'gallery', who: ['Nan Rudd'], title: 'Felt slippers', blurb: 'There is a lamp in the passage now, and a pair of slippers on the ninth step. Nobody is to know.', flags: ['ninth_step'], lines: `
Na: I have swept it, sire. The passage. A lamp on a hook at the turn, and felt slippers on the ninth step.
Na: Dame Ottilie is not to know. The princess is not to know I know she is still at it.
Na: A child that will leave a warm bed at one in the morning for a BOOK. You do not stop that. You see she does not catch cold.
> kind | You are a good ghost, Mistress Rudd. | Na: I am a housekeeper. ...She left me a note on the step, mind.
> wry | So the castle is haunted after all. By felt slippers. | Na: And you will tell no one, king or no king. I am known for not holding with nonsense.
Na: Thank you for the slippers, it said. They are a size too large, which is prudent. Prudent!
Na: I have kept the note. It is in my rosary box. That is not nonsense. That is filing.` } ] },

    { arc: 'rf_bess', tier: 'people', title: 'A letter Bess cannot read', who: 'Bess', about: 'The laundress has a son on a Saltmere ship and a letter she has carried a month.', sits: [
      { id: 'rf_bess1', th: ['bess_letter', 0], from: 5, until: 9, where: 'cwell', who: ['Bess'], title: 'The letter', blurb: 'Bess has a letter, folded until the creases are white. She does not know if it is good or bad.', lines: `
-: Bess has a letter. It has been folded and unfolded until the creases are white.
Bess: It is from my boy, sire. Jem. He went for a sailor at Saltmere two years back. It came with the carrier a month since.
Bess: I cannot read. I will not ask Master Pike. He would know all my business by supper.
Bess: I have carried it a month and I do not know if it is good or bad.
> kind | Give it here, Bess. I will read it to you, and nobody else. | Bess: You have a son. You will know how to say it. Go on, then. Quick, before I lose my nerve.
> fair | Would you rather Brother Oswin read it? He keeps a confidence. | Bess: A monk? Reading what my Jem says? ...No. You do it, sire. You have a son.
-: It is short, in a clerk's hand. He is well. He is a topman on the Sea-Mew. He has grown. He sends eleven shillings at Michaelmas.
Bess: Again.
-: You read it again. She listens with her eyes shut.
Bess: A topman. That is the high bit. He was always up a tree. I might have known.` },
      { id: 'rf_bess2', th: ['bess_letter', 1], from: 10, until: 17, where: 'cwell', who: ['Bess'], title: 'The wrong side', blurb: 'They say Saltmere has been hired by Drossen. Bess has a boy on a Saltmere ship.', lines: `
Bess: They are saying Saltmere has been hired, sire. By Drossen. Six hundred crowns.
Bess: My Jem is on a Saltmere ship. If Saltmere is against us, is my boy? Is he on the wrong side, and does not know it?
> kind | He is a topman, Bess, not a duke. Nobody asked him. | Bess: No. Nobody asks them. He would not fight his own town. He would jump ship first.
> shrewd | Saltmere goes where the money is. That can be changed. | Bess: Can it? Then change it, sire. I have only the one.
Bess: He can swim, mind. I taught him in the mill pool. He screamed the place down.
Bess: Look at this shirt. I have wrung it dry twice. Mistress Rudd will think I have gone soft.` },
      { id: 'rf_bess3', th: ['bess_letter', 2], from: 18, where: 'bgate', who: ['Bess'], title: 'Mam, you have shrunk', blurb: 'Bess has her good cap on, crooked. There is a Saltmere ship at the quay.', flags: ['bess_jem'], lines: `
Bess: A Saltmere ship at the quay, sire, and the Duchess on it, and they are OURS now! Left the League!
Bess: It is the Sea-Mew. I went down. I stood on the quay like a post.
Bess: And a great brown man with a beard came down the plank and said, Mam, you have shrunk.
> kind | And had he grown, as the letter said? | Bess: A FOOT! And he can read! He read me his own letter and said he never wrote half of it.
> wry | I hope you boxed his ears for two years' silence. | Bess: I did, sire. I had to stand on a bollard.
Bess: He says the ship's clerk made him sound like a bishop.
Bess: Then I fed him. He has eaten the kitchen bare. Mistress Brask says he may come again. From her, that is a medal.` } ] },

    { arc: 'rf_kit', tier: 'people', title: 'Kit wants to go', who: 'Kit', about: 'The stable boy who went into the fire for one horse would go a long way for thirty.', sits: [
      { id: 'rf_kit1', th: ['kit_remounts', 0], from: 13, until: 19, where: 'stable', who: ['Kit'], title: 'Who minds the remounts', blurb: 'Kit has plainly been waiting behind the hay for you to pass.', lines: `
Kit: Sire! When there is a war, who minds the spare horses? The remounts?
Kit: Only I went into a fire for one horse. I would go a long way for thirty.
> soldierly | Boys who can keep horses calm under noise. It is real work. | Kit: I can do that! They listen to me. I am not asking to fight. I am asking to be where they are.
> kind | How old are you, Kit? | Kit: Thirteen. Nearly fourteen. Nearly. ...That is a no. That is what people ask before a no.
Kit: The grey would not go for anyone else, sire. In the smoke. I only talked to her. I told her it was Tuesday.
Kit: It was not even Tuesday. She does not know the days. But she likes to be told things.` },
      { id: 'rf_kit2', th: ['kit_remounts', 1], from: 20, until: 20, where: 'stable', who: ['Kit', 'Hale Garrick'], title: 'At the back', blurb: 'Dunstan said no. Then he looked at the remount lines for an hour. Kit has a knife to show you.', lines: `
Kit: Dunstan said no. Then he went and looked at the remount lines for an hour. Then he said yes.
Kit: He gave me this. His own knife. He would not look at me.
G: THIRTY horses shod in two days, boy, and every nail mine! If one casts a shoe on the road you tell me which, and I shall apologise to it!
Kit: I am going to Fenwick, sire. With the remounts. At the back.
> kind | Stay at the back, Kit. That is an order from your king. | Kit: At the back. Yes, sire. The horses are at the back anyway. That is where I would want to be.
> soldierly | If a horse bolts, let it go. You are worth more than the horse. | Kit: ...Dunstan said the same. In more words. Some of them were not polite.
G: I have never been polite to a horse in my LIFE and they love me! Go on, lad. Bring me back my nails.` },
      { id: 'rf_kit3', th: ['kit_remounts', 2], from: 22, where: 'bgate', who: ['Kit'], title: 'Thirty out, thirty in', blurb: 'Kit is back from Fenwick, dusty, and somehow taller. He is leading the grey.', flags: ['kit_home'], lines: `
-: Kit is back. He is dusty, he has grown somehow in two days, and he is leading the grey.
Kit: All thirty home, sire. I counted them out and I counted them in.
Kit: A girl in the carts asked me if the horses had numbers. I said no. Names.
Kit: She made me say every one. All thirty. Then she said them back.
> kind | Dunstan will want his knife admired, and then returned. | Kit: He will not take it! He says it is mine. He says I am to sweep the yard all the same.
> soldierly | Thirty out, thirty in. That is a perfect return, Kit. | Kit: The chamberlain wrote it down! Remounts, thirty of thirty, K. I am a K, sire. I am in the ledger.
Kit: I have been to a war and I am still to SWEEP. I asked was that fair. Dunstan said that is what fair looks like.` } ] },

    { arc: 'rf_col', tier: 'people', title: 'Col and the herald\'s coat', who: 'Col', about: 'The hall boy has a herald\'s voice. Master Tuck says that is only the half of it.', sits: [
      { id: 'rf_col1', th: ['col_herald', 0], from: 5, until: 16, where: 'hall', who: ['Col', 'Rowan Tuck'], title: 'That is not a number', blurb: 'Col wants to know how old a herald has to be. He is carrying a tureen and has forgotten that he is.', lines: `
Col: Sire, how old do you have to be, to be a herald? Master Tuck says older. That is not a number.
-: Col is carrying a tureen and has forgotten that he is.
Col: I have the voice. Listen. OYEZ! ...Sorry. It gets out.
Ro: It gets out, sire, at all hours. A herald needs a voice, a memory and a sense of occasion.
Col: I have two! I think I am short of the third. He will not say what it is.
> wry | You have the voice. The whole north range can confirm it. | Col: That is what I SAID!
> kind | He will know the third when he meets it, Master Tuck. Will he not? | Ro: He will, sire. It generally arrives all at once, and at a bad moment.
Ro: The tureen, Col.
Col: What tureen? ...Oh.` },
      { id: 'rf_col2', th: ['col_herald', 1], from: 17, until: 27, where: 'hall', who: ['Col', 'Rowan Tuck'], title: 'A quiet sort of big', blurb: 'Col carried the clan standard down from the hall wall. He is unusually quiet about it.', lines: `
Col: I carried the clan standard down from the hall wall, sire. To give it back. Master Tuck said the words and I walked behind.
Col: I wanted to shout. It was a big thing. But it was a quiet sort of big. I never knew there was that kind.
> kind | I think you have just found the third thing, Col. | Col: The sense of occasion? It is knowing when NOT to? ...That is a swindle.
> soldierly | You did it well. I watched you. | Col: Master Tuck said adequate. He got that off Ser Bryn. It means good.
Ro: Nobody tells a boy the best part of a voice is keeping it in, sire. He would never believe it.
Col: I still have it, though. For when it is wanted. Oyez.
Ro: Quietly done. I am almost alarmed.` },
      { id: 'rf_col3', th: ['col_herald', 2], from: 29, where: 'hall', who: ['Col', 'Rowan Tuck'], title: 'In that order', blurb: 'Master Tuck could not do the morning cry today. He looked at Col.', flags: ['col_herald'], lines: `
Col: Master Tuck could not do the morning cry today, sire. He opened his mouth and nothing came. He looked at me.
Col: So I did it. I did not shout. I said it the way you would tell one person.
Col: The King's Chamberlain is dead, and the war is won. In that order. I thought that was the order people would want.
Ro: It was, sire. I have cried this court since before he was born, and I could not have found it.
> kind | It was the right order, and the right voice. | Col: Master Tuck has given me his second-best tabard. It comes down to my shins.
> fair | Then you are a herald, Col. From today. | Col: Am I? I thought I would feel louder.
Ro: He will grow into the tabard, sire. The rest he has grown into already.` } ] },

    /* the council: from the cast bible (docs/DESIGN.md section 2) and the dialogue trees */
    { arc: 'rf_finch', tier: 'people', title: 'Forty years of peace', who: 'Lord Aldous Finch', about: 'The Chancellor kept the peace for forty years. It is ending on his watch.', sits: [
      { id: 'rf_finch1', from: 6, until: 13, where: 'library', who: ['Lord Aldous Finch'], title: 'Forty years', blurb: 'Lord Finch is among the rolls, looking for a precedent. He has not found one.', lines: `
F: Forty years, sire. Three kings. Not one army over the boundary stones in all that time. I kept the count.
F: It was not done with swords. It was done with letters, and dinners, and being very dull at people until they went home.
F: Now there are men in grey counting children nine miles inside the stones, and I have no precedent for it. I have looked.
> kind | The forty years were real, Aldous. They are not undone. | F: Kind, sire. I should like it written somewhere that they were also hard work.
> blunt | The peace is ending. I need you for what comes after. | F: Then I must learn a new trade at seventy-one. I shall be bad at it at first. Bear with me.
F: Ambrose says a peace is a thing you keep, like a roof. I thought it was a thing you had. He is generally right. It is his worst quality.` },
      { id: 'rf_finch2', from: 16, until: 27, where: 'library', who: ['Lord Aldous Finch'], title: 'The seal', blurb: 'Lord Finch has his chain of office in his hands, the way a man holds his hat at a funeral.', lines: `
-: Lord Finch has his chain of office in his hands. He is holding it the way a man holds a hat at a funeral.
F: The peace ended on my watch, sire. A chancellor who has lost the one thing he kept should offer his seal. So. I offer it.
F: I would be obliged if you thought it over for a suitable time. A minute, perhaps.
> warm | Put it back on, Aldous. It is crooked without you. | F: It is crooked with me, sire. It always has been. Thank you. I was a good deal more frightened than I looked.
> stern | Refused. And you will not offer it twice. | F: No, sire. Once was most of my courage.
F: I sat across a table from Marshal Varrow. He told me the truth, which nobody has done in forty years. It was bracing.
F: He says the peace did not fail. It was outbid. I find I can work with that.` },
      { id: 'rf_finch3', from: 30, where: 'library', who: ['Lord Aldous Finch'], title: 'A precedent', blurb: 'Lord Finch has been two hundred years back in the rolls, and has come out with ink on his cuffs.', lines: `
F: I have been looking for a precedent, sire. For a servant's name above a battle. In the rolls.
F: There is none. Battles are named for places, kings and saints. I went back two hundred years.
F: So I have made one. It is entered. A precedent only has to be done once, and then it is the law.
> warm | He would have asked that it be spelled correctly. | F: He would have asked that it not be done at all, sire. And then checked the spelling.
> just | Then let it stand in the rolls, under your seal. | F: Under mine too, sire, and gladly. It is the best use the thing was ever put to.
F: Forty years of peace, and I shall be remembered for one line about a war. He would find that very funny. I am working up to it.` } ] },

    { arc: 'rf_gault', tier: 'people', title: 'A column that balances', who: 'Ser Humphrey Gault', about: 'The Treasurer has said no for so long that he is not certain he can say the other thing.', sits: [
      { id: 'rf_gault1', from: 10, until: 22, where: 'treasury', who: ['Ser Humphrey Gault'], title: 'The price of a child', blurb: 'Ser Humphrey has forty-one receipts on the table and has been looking at them for some time.', lines: `
Ga: Forty-one receipts, sire. One child, sound, eleven crowns. Stamped and countersigned.
Ga: I have costed everything in this kingdom. Oats. Arrows. A burial. I have never once been handed the price of a child.
Ga: Four hundred and fifty-one crowns. I did the sum before I could stop myself. I ask that both halves of that sentence be recorded.
> kind | What is the sum worth to you, Humphrey? | Ga: I do not know, sire. It will not go in a column. I have tried three columns.
> wry | Pell robbed you, and you are defending him. | Ga: He robbed me with receipts, sire. I have never been so well robbed. It is almost a courtesy.
Ga: I have said no for so long I am not certain I can say the other thing. I intend to practise. Privately. On small sums.` },
      { id: 'rf_gault2', from: 23, until: 28, where: 'treasury', who: ['Ser Humphrey Gault', 'Hale Garrick'], title: 'Gault\'s House', blurb: 'Ser Humphrey has costed a roof, a cook, a schoolmaster and slates. Out of his own column.', lines: `
Ga: There are four hundred and eleven children in the lower bailey, sire, and they have eaten the Crown out of porridge by the ninth bell.
Ga: Somebody must house the ones nobody comes for. I have costed it. A roof, a cook, a schoolmaster, slates.
Ga: It comes out of my own column. Not the Crown's. I ask that it be recorded as an expense and not as a kindness.
G: A HOUSE! He is building a HOUSE! I am doing the hinges! Forty doors and not one of them LOCKS from outside, that is his own order!
Ga: Master Garrick was told in confidence.
G: I AM being confident!
> warm | Gault's House. It will want a name over the door. | Ga: It will want a number over the door, sire, for the carters. ...No. No numbers. A name, then.
> wry | You have said yes, Humphrey. I heard you. | Ga: I said it was costed, sire. If it sounded like yes, the room has an echo.
Ga: And no child in it is to be counted more than once a day. At supper. To see that they are all there.` },
      { id: 'rf_gault3', from: 29, where: 'treasury', who: ['Ser Humphrey Gault'], title: 'To the farthing', blurb: 'Ser Humphrey has been through the chamberlain\'s books twice, hoping to find one mistake.', lines: `
Ga: The chamberlain kept a sister, sire. Forty years, on a part of his wages. He never entered it anywhere. I found it by what was missing.
Ga: She is pensioned. From my column. The same sum, the same day of the month, so that she need not notice a change of hand.
Ga: His books balance, sire. All of them. To the farthing, to the day he rode out. I checked twice, hoping for one mistake to forgive him.
> kind | He would want you to keep them now. | Ga: Wilf keeps them, sire. I only look over his shoulder. The boy rules a straighter line than I do.
> wry | Not one mistake? | Ga: One. Day twenty-eight. He left. I have entered it as a loss and I do not expect to recover it.
Ga: I ask that both halves of that be recorded.` } ] },

    { arc: 'rf_crowe', tier: 'people', title: 'Half of what she knows', who: 'Lady Sabine Crowe', about: 'The Keeper of the Seal is always gloved, and the court has decided what that means.', sits: [
      { id: 'rf_crowe1', from: 6, until: 17, where: 'study', who: ['Lady Sabine Crowe'], title: 'Half', blurb: 'Lady Crowe will tell you what she knows about the men in grey. Half of it.', lines: `
C: You want to know what I know about the men in grey, sire. I will tell you half. It is my habit, and you get better value from half.
C: The Tally is not cruelty. Cruelty gets tired. It is bookkeeping, and bookkeeping never does.
C: A child is counted at six. Numbered. Placed where the ledger is short. They are fed. They are taught to write a fair hand.
> shrewd | You know it rather exactly, my lady. | C: I read a great deal, sire. That is the other half, and you may not have it yet.
> blunt | The court says you are Drossen's creature. | C: The court is welcome to. A suspected woman hears twice as much. People will explain themselves to her.
C: Watch for who is never suspected, sire. I do. It is a shorter list and a more interesting one.` },
      { id: 'rf_crowe2', from: 19, until: 24, where: 'study', who: ['Lady Sabine Crowe'], title: 'The glove', blurb: 'Lady Crowe\'s left glove is on the table. She has not put it back on.', lines: `
-: Lady Crowe's left glove is on the table. She has not put it back on. The mark on her wrist is three strokes and a bar.
C: Two hundred and twelve, sire. I answered to it until I was fourteen. I have answered to nothing since.
C: They taught me to write their cipher. A fair hand, they said. It was the one true thing they ever said to me.
C: So I read their letters now. Every one. I have waited thirty years to be useful with it.
> kind | You need not have shown the court. | C: No. But I was tired of the glove, sire. It is warm, in summer.
> just | Number 212 is struck off. I will have it written. | C: Do not strike it, sire. Leave it in. I should like somebody to have to read it.
C: Garrick asked to see the brand. He looked a long while. He said it was poor work, done by a man in a hurry. I found that a comfort.` },
      { id: 'rf_crowe3', from: 25, until: 27, where: 'nave', who: ['Lady Sabine Crowe'], title: 'The hymn board', blurb: 'Lady Crowe is in the chapel, choosing tomorrow\'s hymns. She does not sing.', lines: `
C: The hymn board, sire. A few numbers a day, for a year. Drossen read this keep by them. Now I choose the hymns.
C: Today the board tells Vane's Gate that the Host is lame, the granary is low, and the king is quarrelling with his captain.
C: Father Anselm sets the numbers with his own hands. I thought that was fitting. So did he, which I had not expected.
> hard | And when they find the board has lied? | C: Then they will stop trusting their own cipher, sire. That is worth more than the lie.
> kind | It cannot be easy, working beside him. | C: He sold us for a child's letters. I was a child with no letters. I understand him rather too well to enjoy it.
C: Number 1,140. Lise. I have put her name in tonight's hymn, sire. If she was taught as I was, she will read it.
C: It says: we are coming. In a fair hand.` } ] },

    /* two from the town, who come up to the keep; and one court serial */
    { arc: 'rf_cobbler', tier: 'people', title: 'Seven hundred pairs', who: 'Reynold Brook', about: 'The cobbler of Underwall, the garrison\'s boots, and the one pair nobody had looked at.', sits: [
      { id: 'rf_cobbler1', th: ['cobbler_boots', 0], from: 6, until: 14, where: 'bgate', who: ['Reynold Brook', 'Ambrose Thistlewood'], title: 'Looked at', blurb: 'The cobbler is in the bailey with a heap of garrison boots, and the chamberlain is counting hobnails.', lines: `
Reynold Brook: Your chamberlain wants every boot in the garrison looked at, sire. Not new ones. LOOKED at.
Reynold Brook: I said they will do for a siege. He said they will not do for a road. What road? We are sat behind a wall!
A: Socks and soles, Master Brook. In that order.
Reynold Brook: He stood there and counted the hobnails in one boot, sire.
A: Thirty-one. There should be thirty-four.
> shrewd | He is generally a fortnight ahead of the rest of us. | Reynold Brook: Is he? ...Then somebody is going somewhere. On foot. I had best get in more thread.
> soldierly | An army marches on its feet. He has said so for twenty years. | A: Twenty-two, sire. I ask only that it be believed once.
Reynold Brook: He was out by none, sire. I counted after. Thirty-one. I could have spat.` },
      { id: 'rf_cobbler2', th: ['cobbler_boots', 1], from: 15, until: 19, where: 'bgate', who: ['Reynold Brook', 'Hale Garrick'], title: 'So that was the road', blurb: 'The cobbler is waist-deep in boots, and the armourer has been counting hobnails in his sleep.', lines: `
Reynold Brook: We march, they say. So that was the road. Seven hundred pairs, sire, and I had a nine-day start on the news.
G: And every hobnail MINE! Twenty-three thousand eight hundred! I have counted them in my sleep! I woke up SHOUTING NUMBERS!
Reynold Brook: He did, sire. The whole lower bailey got thirty-four at midnight.
Reynold Brook: I have taken on the two Fen lads from the Green. They can stitch. Nobody had asked them.
> kind | See that the Fen lads are paid as journeymen. | Reynold Brook: They are. Guild rate. The chamberlain wrote it himself. He said they are not charity, they are capacity.
> soldierly | Every pair you mend is a man who gets home. | Reynold Brook: I had not thought of it so. I had thought of it as a great deal of boots.
G: A boot is only a horseshoe for a man! I have said it for years! Nobody writes it down!` },
      { id: 'rf_cobbler3', th: ['cobbler_boots', 2], from: 20, until: 27, where: 'bgate', who: ['Reynold Brook'], title: 'The last man shod', blurb: 'The cobbler is sitting down, perhaps for the first time in a fortnight.', lines: `
-: The cobbler is sitting on a mounting block, perhaps for the first time in a fortnight.
Reynold Brook: Done, sire. Seven hundred and four. He counted them in the yard and paid me to the farthing, on the day.
Reynold Brook: And then he took off his own and set them on my last. While you are at it, he says.
Reynold Brook: Worn clean through at the ball of the foot. He had walked every wagon line himself. Nobody had looked at HIS.
> kind | I hope you mended them well. | Reynold Brook: Double sole. My best. I would not take a penny and he left it on the bench anyway.
> wry | The quartermaster's own boots. There is a proverb in it. | Reynold Brook: There is. I have had it painted over my door. The Last Man Shod. He would be mortified.
Reynold Brook: He said they only have to get him there and back. I said they would get him to Aurenne.` },
      { id: 'rf_cobbler4', th: ['cobbler_boots', 3], from: 29, where: 'bgate', who: ['Reynold Brook'], title: 'They held', blurb: 'The cobbler has come up from the town with a paint brush, still wet.', flags: ['cobbler_held'], lines: `
-: The cobbler stands in the bailey with a paint brush, still wet. He has come up to tell you himself.
Reynold Brook: I have painted out my sign, sire. The Last Man Shod. I could not leave it up.
Reynold Brook: I said they would get him there and back. They got him there.
Reynold Brook: He did the last of it running, I am told. On my soles. They held.
> kind | They held. He reached the standard because they held. | Reynold Brook: Then I will put it back up. Different. They Held. Nobody will know what it means but me and the Host.
> soldierly | Seven hundred came home on your work. One did not. That is not your account. | Reynold Brook: No. But I will shoe the Fen children for nothing till they go home. That one I can square.
Reynold Brook: That is enough to know, sire.` } ] },

    { arc: 'rf_vane', tier: 'people', title: 'Vane\'s Gate', who: 'Magota Vane', about: 'The netmaker was born at the gate the Host must take. It was built to stand open.', sits: [
      { id: 'rf_vane1', th: ['netmaker_vane', 0], from: 5, until: 19, where: 'pond', who: ['Magota Vane'], title: 'A toll of one fish', blurb: 'The netmaker who mends the pond nets has a name you will know from the map.', lines: `
Magota Vane: Vane is my name, sire. Magota Vane. I mend the nets for your pond. You will know the word.
Magota Vane: Vane's Gate. On the old Fen road, where Drossen begins. My great-grandfather built the toll house, when the toll was one fish.
Magota Vane: We left when I was six. We were lucky. We had a boat.
> kind | Do you remember it? | Magota Vane: A stone arch, and reeds, and a heron that stood on the keystone every morning. My mother said he was the real keeper.
> soldierly | It is the strongest place on their border. | Magota Vane: It was not built strong. It was built to stand open. A gate is for letting people through.
Magota Vane: They have made it into a thing for keeping them in. I hear there is a fort. I do not suppose the heron stayed.` },
      { id: 'rf_vane2', th: ['netmaker_vane', 1], from: 20, until: 26, where: 'bgate', who: ['Magota Vane'], title: 'A hurdle path', blurb: 'The netmaker has a heavier net on the frame today, wide in the mesh. It is not for fish.', lines: `
Magota Vane: They march for Fenwick, sire, and after Fenwick there is only the Gate.
Magota Vane: These are cargo nets, for the Saltmere ships. To lift wounded. I asked for the work.
Magota Vane: Every knot, I think: that is one who will come back over my great-grandfather's road.
> kind | It will be your road again, when this is done. | Magota Vane: I am sixty-one, sire. I will not go back to live. I should like to see the arch once, standing open.
> soldierly | Tell me how the ground lies there. | Magota Vane: Marsh on the left. Firm on the right. They will have fortified the firm side. The marsh they will think is safe.
Magota Vane: It is not safe for them. There is a hurdle path. My father laid it. A child could cross. I did.` },
      { id: 'rf_vane3', th: ['netmaker_vane', 2], from: 27, until: 27, where: 'maptable', who: ['Magota Vane', 'Ser Corwin Hale', 'Ser Bryn Oakes'], title: 'Post by post', blurb: 'The netmaker is at the map table with a slate covered in chalk, and two knights are being very polite.', lines: `
Magota Vane: I have drawn them the hurdle path, sire. Where my father laid it, post by post. Fifty-five years and I had every turn.
Co: Madam, you have saved me a great deal of unpleasantness. I had planned to be unpleasant all morning.
Magota Vane: I have never been called madam.
B: The fourth hurdle, mistress. You marked it twice.
Magota Vane: It is soft. It always was. Step wide.
> kind | You have given us a way through your own gate. | Magota Vane: It was always meant to be gone through, sire. I ask one thing. Nobody pulls down the arch. It did nothing wrong.
> soldierly | I give you my word. The arch stands. | Magota Vane: Then I have done right.
B: The arch stands. I will tell the Host. It is an order I shall enjoy giving.` },
      { id: 'rf_vane4', th: ['netmaker_vane', 3], from: 31, where: 'pond', who: ['Magota Vane'], title: 'The real keeper', blurb: 'The netmaker is sitting by the pond in the sun, doing nothing at all with her hands.', flags: ['vane_open'], lines: `
-: The netmaker is sitting by the pond in the sun, doing nothing at all with her hands.
Magota Vane: It is taken, sire. By my father's path. And the arch stands. A Fen lad from your garrison came to tell me.
Magota Vane: He said there was a heron on the keystone. I said, do not tell me that to be kind. He said, I am Fen. We do not.
> kind | Then the real keeper has come back. | Magota Vane: Or never left. They sit very still, herons. Fifty-five years is nothing to them.
> fair | The toll is restored to your family, if you want it. One fish. | Magota Vane: One FISH. ...I will take it. Once a year. Sent up to the castle, for the cook.
Magota Vane: They can call it what they like on the maps. It is open.
Magota Vane: A toll is only a way of saying hello, sire. That is all it was ever for.` } ] },

    { arc: 'rf_colley', tier: 'plot', title: 'The men who stopped digging', who: 'Edith Colley', about: 'Six miners sat down in the Old Workings and stopped. It is the one thing in the month that is not about Drossen.', sits: [
      { id: 'rf_colley1', from: 15, until: 23, where: 'cloister', who: ['Edith Colley'], title: 'It seemed best', blurb: 'Edith Colley of the mine cottages has come to say the six are out of the Old Workings. That is not all she has come to say.', lines: `
Edith Colley: You gave leave for the Old Workings, sire. I came to say they are out. All six. My man is at home, eating.
Edith Colley: They were in the lower gallery, sat by their tools. Food still in the packs. They stopped digging on the third day.
Edith Colley: He will not say why. I asked him across the pillow. He says only that it seemed best.
> kind | He is home, Mistress Colley. Start from that end of it. | Edith Colley: I do, sire. Every morning. Then I watch him look at the wall.
> shrewd | What does he do, when he looks at the wall? | Edith Colley: He listens to it, sire. A miner listens to rock all his life. I never saw one listen to plaster.
Edith Colley: Their picks are in my shed. All six. The heads have gone crooked. Every one bent the same way, like barley in a wind.` },
      { id: 'rf_colley2', from: 24, until: 30, where: 'forge', who: ['Edith Colley', 'Hale Garrick'], title: 'The stone on the rack', blurb: 'Something has come up out of the Old Workings in a pack. Garrick has put it on his rack and does not like it.', lines: `
G: Sire! Come and look at this, and tell me I am not a fool. It came up out of the Old Workings in a pack.
-: A grey stone the size of a loaf sits on the weapon rack. Every hammer in the forge has turned its head a little toward it.
Edith Colley: It sat on a shelf at the cottages a fortnight. The spoons kept ending up at that end of the kitchen. They blamed the children.
G: I do not like it, sire. I have shouted at it. It does not mind. EVERYTHING minds when I shout.
> wry | It is warm, Garrick. | G: I KNOW it is warm! I did not warm it! Nothing gets warm in this forge without my leave!
> shrewd | Leave it on the rack. A king should know what leans toward him. | G: Then I shall forge you a handle for it. A long one. I will not have you standing near it.
Edith Colley: The six have asked after it, sire. Not to have it back. Only to be told where it is. They sleep better for knowing.` } ] },

    /* one more for Hale Garrick, at the end of his own arc (story_people.js) */
    { arc: 'garrick', sits: [
      { id: 'rf_garrick5', from: 29, where: 'forge', who: ['Hale Garrick'], title: 'Garrick, quietly', blurb: 'The forge is cold. Garrick is sitting on his own anvil with a small ruled card in his enormous hands.', lines: `
-: The forge is cold. Garrick is sitting on the anvil with a small ruled card in his enormous hands.
G: He left me a list, sire. Thistlewood. Forty-one things the armoury wants before spring. Numbered. In order.
G: Number one. Stop shouting at the apprentices before breakfast. He put that FIRST.
G: I have done six of them today. Quietly. I did not know I could. I do not like it and I am going to keep on.
> warm | You may shout a little, Hale. He would notice the quiet. | G: HA! ...Ha. He would. He would come down to see who had died.
> wry | What is number forty-one? | G: Forty-one says: thank Garrick. In his own hand. He never did it while he was up. He saved it. The old THIEF.
G: I am lighting the forge, sire. Number seven is hinges. PICK UP THE BELLOWS.` } ] },
  ];

  /* thread keys whose story an arc of the stories files already tells in bubbles: left alone, never offered here */
  const COVERED = { gil_clary: 'gilclary', butter_war: 'brask', pike_scullion: 'pike', perrin_bottle: 'perrin', alys_lining: 'alys', wilf_sums: 'wilf', pip_song: 'pip', oswin_margin: 'oswin', black_horse: 'dunstan',
    maud_blankets: 'kettle', voss_wells: 'wells', luke_third: 'bell', joss_pear: 'stag' };
  const FROM = {}, MINE = {};      // sitting id → [thread key, visit];  thread key → [sitting ids by visit]
  for (const a of ARCS) for (const s of a.sits) if (s.th) { FROM[s.id] = s.th; (MINE[s.th[0]] = MINE[s.th[0]] || [])[s.th[1]] = s.id; }
  const sittings = () => { const out = []; for (const a of ARCS) for (const s of a.sits) out.push({ id: s.id, arc: a.arc, from: s.from, until: s.until || null, where: s.where, who: s.who, title: s.title, thread: s.th ? s.th[0] : null }); return out; };

  /* ---------------------------------------------------------------- a thread and its sitting are one story ---------------------------------------------------------------- */
  function sync() {
    if (!has('Game')) return; const S = Game.S; if (!S || !S.flags) return; const q = S.stories && S.stories.done;
    for (const id in FROM) { const k = FROM[id][0], v = FROM[id][1], f = 'tv_' + k + '_' + v, n = MINE[k].length;
      if (q && q[id] && !S.flags[f]) { S.flags[f] = 1; if (v === n - 1) S.flags['th_' + k] = 1; }
      else if (q && !q[id] && S.flags[f]) q[id] = S.day || 1; }
  }

  /* ---------------------------------------------------------------- a thread's own words, cut for bubbles ---------------------------------------------------------------- */
  // long speech is cut at sentence ends
  function chop(t) { const out = []; t = t.trim(); while (t.length > MAX) { let k = -1; const re = /[.!?…](?=\s)/g; let m; while ((m = re.exec(t)) && m.index < MAX) k = m.index + 1; if (k < 40) k = t.lastIndexOf(' ', MAX - 1); if (k < 1) k = MAX; out.push(t.slice(0, k).trim()); t = t.slice(k).trim(); } if (t) out.push(t); return out; }
  // one written page → [{ say, panel }]: what is inside double quotation marks is said, the rest is described
  function pieces(page) {
    const out = [], src = String(page || ''); let i = 0; const re = /"([^"]*)"/g; let m;
    const tell = t => { t = t.replace(/^[\s,.;:]+|[\s,;:]+$/g, ''); if (t.length < 14 || !/[a-z]{3}/.test(t)) return; if (!/[.!?…]$/.test(t)) t += '.'; t = t.charAt(0).toUpperCase() + t.slice(1); out.push({ say: t.replace(/"/g, ''), panel: true }); };
    while ((m = re.exec(src))) { tell(src.slice(i, m.index)); for (const c of chop(m[1])) out.push({ say: c }); i = re.lastIndex; }
    const rest = src.slice(i); if (/"/.test(rest)) { const k = rest.indexOf('"'); tell(rest.slice(0, k)); for (const c of chop(rest.slice(k + 1))) out.push({ say: c }); } else tell(rest);
    return out;
  }
  // a GameUI.scene tree (Talk.tree) → the same tree, one bubble or one panel line to a node
  function cut(tree) {
    if (!tree || !tree.nodes) return tree; const nodes = {}; let n = 0;
    const conv = (node, exits) => {      // → key of the first node made
      const pages = [].concat(node.say || []), ps = []; for (const p of pages) for (const q of pieces(p)) ps.push(q); if (!ps.length) ps.push({ say: '...' });
      const keys = ps.map(() => 'c' + (n++)); ps.forEach((p, i) => { const o = { speaker: p.panel ? '' : node.speaker, say: p.say }; if (p.panel) o.mode = 'panel'; if (node.loud && !p.panel) o.loud = true; if (i + 1 < ps.length) o.to = keys[i + 1]; nodes[keys[i]] = o; });
      const last = nodes[keys[keys.length - 1]];
      if (node.options && node.options.length) last.options = node.options.map(o => { const r = Object.assign({}, o); if (o.to && typeof o.to === 'object') r.to = conv(o.to); else if (o.to && exits && exits[o.to]) r.to = exits[o.to]; return r; }).filter(o => !(o.end && /^(Good day|God keep you|I shall look in again)/.test(o.t || '')) || node.options.length > 1);
      else if (node.to) last.to = exits && exits[node.to] ? exits[node.to] : node.to;
      if (last.options && !last.options.length) delete last.options;
      return keys[0];
    };
    // the replies first, so that the answers can point at them
    const exits = {}; for (const k in tree.nodes) if (k !== (tree.start || 'start')) exits[k] = null;
    for (const k in exits) exits[k] = conv(tree.nodes[k], null);
    const first = conv(tree.nodes[tree.start || 'start'], exits);
    // a reply whose only answer was a goodbye simply ends
    return Object.assign({}, tree, { start: first, nodes });
  }

  /* ---------------------------------------------------------------- offers for a free period ---------------------------------------------------------------- */
  function offers(period, day) {
    const out = []; if (!has('Talk') || !has('GameUI') || !Talk.threads || period === 'night') return out;
    let list = []; try { sync(); list = Talk.threads({}) || []; } catch (e) { return out; }
    const stories = has('Stories') && Stories.ARCS ? Stories.ARCS : {};
    for (const t of list) { if (t.town || MINE[t.key] || COVERED[t.key]) continue; if (Object.keys(stories).some(a => stories[a].who === t.who)) continue;      // a person with an arc is told there
      out.push({ id: 'rf_thread:' + t.key, tier: 'people', title: t.title, who: t.who, where: 'person:' + t.who, blurb: t.who + ' would have a word. ' + (t.of > 1 ? 'Part ' + t.visit + ' of ' + t.of + '.' : ''),
        run(done) { let tree = null; try { tree = Talk.tree(t.who, {}); } catch (e) { console.error(e); }
          if (!tree || tree.thread !== t.key) { if (done) done(false); return; }
          try { GameUI.scene(null, () => { if (done) done(true); }, cut(tree)); } catch (e) { console.error(e); if (done) done(false); } } });
      if (out.length >= 1) break; }      // one a period: the stories files' own offers come first
    return out;
  }

  /* ---------------------------------------------------------------- the day after: what the household mutters ---------------------------------------------------------------- */
  const MUTTERS = {
    house: `
d=2| Pigs. He went out for PIGS.
d=2| First day up and he's on a horse.
d=3| He picked it himself. By the stone.
d=4| Wolves, and numbers on their backs.
d=4| Who chalks a number on a man?
d=5| A fifth of the flour. For Drossen.
d=6| Lead tags. On children.
d=6| They read them their numbers. Out loud.
d=7| Two men and a fire. All night.
d=9| Eight crowns a head, to starve us.
d=10| Forty-one receipts. Forty-one.
d=10| Eleven crowns. For a child.
d=11| Sea-green at the ford, and paid in grey.
d=12| Thornby burned by a list.
d=12| They signed for each roof first.
d=13| Two of six. Four still rolling.
d=13| They had our towers lettered.
d=14| An iron. With a book kept beside it.
d=16| A boy of nine, signing with a number.
d=17| The Prince rode out. Came back taller.
d=18| They read names off the dyke.
d=19| The keep: three. They've counted ours.
d=20| Burn the BREAD? Who burns bread?
d=21| She lit a fire so they'd come to her.
d=23| Numbers for villages. On their map.
d=24| The Prince and a boar. A SHORT sword.
d=25| Two hundred and six still east.
d=25| Written off. That's all it says.
d=26| Roped. The littlest carried the slack.
d=27| A third time, at Thornby. A THIRD.
d=28| Orders for Underwall. Already signed.
d=30| He ate. Brask watched every bite.
d=31| Maren Dowe's gone home. With a loom.`,
    guard: `
d=5| A sack in five. The cheek of it.
d=7| The captain says the king can hold a line.
d=11| Corwin counted them. Twice. In the rain.
d=13| Two engines. I'd have liked six.
d=19| Forty of us and a beacon. Grand.
d=21| Never ride out alone. Unless you're her.
d=28| First light. Boots, then prayers.`,
    'Hale Garrick': `
d=4| A BOW! He asked me for a BOW!
d=5| Hammer came back dented. GOOD.
d=9| A hook on a chain! My idea!
d=11| Fire pots. Gault counted every one.
d=13| Two engines! With MY pitch!
d=16| He leapt! With the maul! I saw!
d=25| It leans. I don't hold with leaning.`,
  };

  /* ---------------------------------------------------------------- wiring ---------------------------------------------------------------- */
  let done = false;
  function install() {
    if (done) return; done = true;
    if (has('Stories') && Stories.add) { try { for (const n in CAST) if (!Stories.EXTRA[n] && Stories.extra) Stories.extra(n, CAST[n]); Stories.add(ARCS.map(a => Object.assign({}, a, { sits: a.sits.map(s => Object.assign({ then: sync }, s)) }))); } catch (e) { console.error('Refit: sittings', e); } }
    if (has('Talk') && Talk.mutter) { try { for (const k in MUTTERS) Talk.mutter(k, MUTTERS[k]); } catch (e) { console.error('Refit: mutters', e); } }
    if (has('Phase')) { try { if (Phase.provide) Phase.provide((period, day) => { try { return offers(period, day); } catch (e) { console.error(e); return []; } }); if (Phase.on) Phase.on(() => { try { sync(); } catch (e) { } }); } catch (e) { console.error('Refit: phase', e); } }
  }
  const api = { ARCS, CAST, COVERED, FROM, MUTTERS, MAX, sittings, offers, cut, pieces, chop, sync, install };
  if (typeof window !== 'undefined') window.Refit = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  try { if (typeof document !== 'undefined' && document.readyState === 'loading' && !has('Stories')) document.addEventListener('DOMContentLoaded', install); else install(); } catch (e) { console.error(e); }
  return api;
})();
