'use strict';
/* More for the family, the council and the knights (second tranche).  Format as in talk_lines.js: Talk.say adds to
 * what a person already has.  Works, gifts and the wardrobe are answered here as well as the days. */

Talk.say('Queen Elinor', `
f:gift_elinor| You brought me a thing from the market with your own hands and no herald. I have put it where I can see it from the bed. Do not ask Alys where; she will tell you.
f:work_school| There is a school in the almshouse, with a bell. I went down and sat at the back. Nobody curtsied. They were busy. I have not been so pleased to be ignored in years.
f:work_infirmary| Master Reed has twelve beds and is cross that only four are full. I told him that was the point of them. He said he knew, and was cross all the same.
f:work_row| I walked down Fen Row. Eleven doors, and somebody has planted beans. People do not plant beans where they expect to be moved on.
f:realm_refugees| The tents on the Green are fuller every morning. I have sent blankets under the housekeeper's name. They would not take them from a queen. They take them from Nan.
f:realm_hungry| I have had our table cut to two removes. Mistress Brask wept, and then agreed, and then cut it to one without telling me.
f:realm_glad| I heard singing from the town last night. Not for a feast day. Only singing. You did that, Edric, or you did not prevent it, which in a king is nearly the same.
o:mourning| Black suits you too well. I should like to see it put away soon, and I know that it will not be.
o:ridiculous| Edric. No. I say it as your wife and as a subject. ...Wear it to breakfast once, for Tam. Then never again.
o:foreign| Aurenne cut. My aunt will approve, and say nothing, and write to four cousins about it.
o:hunting| The green coat. You look ten years younger in it, and you ride as if you were. Come back with all of yourself.
o:crowned| You forget you have it on until you go through a door. I watch for it. It is my favourite thing about you being king.
`);

Talk.say('Prince Tam', `
Ser Bryn says a soldier looks after his feet first. I have looked after mine. They are both there.
I asked Brose what a quartermaster is. He said, the man who knows where the bread is. I said that is the most important man. He said, do not tell the knights.
Dame Ottilie says I may not keep a hound in the nursery. I asked about half a hound. She did not laugh. She wrote it in the book.
If I am king I shall make a law that psalms are shorter. Wren says a king cannot. I shall ask Lord Finch. He will know a precedent.
act:stable| Kit lets me brush the grey. Only the bottom half. I cannot reach the top half. The grey knows it and stands on purpose.
act:wall| You can see all the way to the mill from here. I have counted the chimneys. One is not smoking. Somebody ought to go and ask why.
noon| Is it dinner? I am not asking for myself. I am asking for my stomach, which is separate.
merry| You are smiling, Father. Has somebody given you a horse?
tired| You look like I do after the psalm. Did somebody make you say something a great many times?
o:hunting| The green coat! Is it boar? ...I do not mind if it is boar. I only want to know which wall to watch from.
o:ridiculous| Father. Your HAT. May I have it after? I only want to show the hounds.
o:armoured| Is that the real one? The mail with the mended place? Brose showed me the mend. He knows who made the hole.
o:crowned| Is it heavy? Wren says it weighs what four books weigh. She would know it in books.
f:gift_tam| You brought it for me. From the town. Yourself! I have shown it to Ser Wat, and the hounds, and Wren, who said "hm". That is good, from her.
f:work_school| Is it true the town children have a school with a bell now? Do they have psalms? ...They have psalms everywhere. I asked Brother Oswin.
f:work_beacon| There is a fire-basket on the church tower. If it is ever lit I am to go straight to Dame Ottilie. I know. I have had it explained by four people.
d=9| Brose and I did the bill for the battle. It is very long. Even the horseshoes are in it. I did not know a battle had a bill.
d=11| I found a sum on the windowsill and I did not do it, because it was not mine. Wilf did it. I saw. I shall not tell.
d=18| A duchess came in sea-boots. Under her GOWN. I asked if I might have sea-boots. Mother said we have no sea. That is not a reason.
d=25| Tobin got married in the kitchen and nobody told me until after. I would have carried the ring. I have very steady hands. Ask anyone about the arrows.
d=28| Everybody has gone to the gate. I have the keep. Brose gave me the list before he left, and it says "T.: all of it." I have read it nine times.
grief| I asked Ser Bryn if it hurt him. Ser Bryn went and looked at the wall for a long time. So I think that it was quick, or else that it was not.
grief| Wilf has the green ledger. I said I would help him with the stores columns. He said yes. That is the most Wilf has ever said to me.
grief,d=29| His chair is empty and I keep looking at it to see if it still is.
`);

Talk.say('Princess Wren', `
There are four hundred and twelve steps from the hall to the top of the tower. Wilf knows it too. Neither of us will say how.
Dame Ottilie writes everything in the nursery book. I asked to read my own first year. It is mostly about my not sleeping. I was already reading, I expect.
I asked Lord Finch what a precedent is before it is one. He said, "a mistake that worked." I have written that down under his name.
Mother plays chess as if she were sorry for the other pieces. Then she takes them anyway.
act:garden| I am not idle. I am watching the bees. They have a queen and no council at all, and it seems to answer.
act:chapel| I like the chapel when it is empty. You can hear what a room thinks when nobody is making it listen.
noon| I am not hungry. I shall be hungry when I have finished the chapter. I have arranged it with myself.
merry| You are in a good temper, Father. I shall ask for something now, then, while it lasts. Brose says that timing is half of a petition.
tired| You have the two lines here, between your eyes. Mother has a name for them. I am not allowed to say it.
o:mourning| I know why it is black. You need not explain it to me in the voice people use.
o:ridiculous| Father, I believe that is meant for a festival. Or a wager. Did you lose one?
o:foreign| That is how they cut a sleeve in Aurenne. Great-aunt Maud will count it as a clause in her favour.
o:crowned| It sits a little to the left. It always has. I think that the crown is right and your head is slightly wrong.
f:gift_wren| You chose it yourself. I can tell, because it is not what anybody would have advised. I like it better for that. I have catalogued it.
f:work_school| The almshouse school has nineteen children and four slates. I have sent down six of mine. A slate that nobody writes on is only a roof tile.
f:work_charter| The fair-day charter is nailed to a post on the Green. I read it. There is a spelling error in the second line. I have decided to let them have it.
f:realm_refugees| There are children in the tents on the Green who had numbers. I asked one what she was called before. She had to think. Father, she had to THINK.
d=7| I am in the undercroft with Mother and Ada. I have brought the Treaty of the Reeds, in case anybody needs it. Nobody has so far.
d=9| Master Pell wrote "sundries, forty-one". I have looked at the hand. He pressed very hard on that line. You can feel it from the back of the page.
d=16| The Marshal bowed to me as if I were grown. I do not think he was being kind. I think he is only exact. I found that I liked him, and I am cross about it.
d=24| I was right about the board. I had rather hoped to be wrong for once. It is less pleasant than I was led to believe, being right.
d=28| Brose left me a cipher to do while you are all away. It is a hard one. I know why he made it hard. It is so that I shall look at the paper and not at the road.
grief| There is a page in the green ledger in our cipher. Only one. Wilf showed me and then went out of the room, which was good manners.
grief| People keep telling me that I may cry. I know that I may. I have read the rules.
grief,d=29| I set the hymn board myself this morning. Lady Crowe let me. It says what it is supposed to say to Drossen, and under that, for nobody, it says HOME.
`);

Talk.say('Lord Aldous Finch', `
f:work_charter| A fair-day charter, Your Grace, free of toll. I drafted it in a single sitting. One forgets that law may be used to give people a pleasant afternoon.
f:work_gate| The East Gate shuts, Your Grace. I am told it complained. After forty years of standing open I should complain myself.
f:realm_curfew| A curfew is lawful, Your Grace. So is a great deal that I should not care to live under. I ask only that it carries a date on which it ends.
f:realm_quiet| The assize roll is the shortest I have seen it, Your Grace. I had the clerk look behind the cupboard for the rest.
o:crowned| The crown, Your Grace, on a common day? There is precedent. The second king wore his to bed. It is not a happy precedent.
`);
Talk.say('Ser Humphrey Gault', `
f:work_hall| The market hall has a roof, Your Grace, and the guilds are paying to sit in the loft. It is the first roof I ever met that pays for itself.
f:work_bridge| The bridge cost two hundred and twenty crowns. The ferryman has been made its keeper. I am told that is cheaper than his grief. I have entered it so.
f:realm_dole| The dole, Your Grace, is forty loaves a day I shall never see again. I have ruled a column for it and headed it "Necessary". I dislike how full it is.
f:realm_levy| The levy is called, Your Grace. A man under arms eats twice and pays no tax. I do not say stand them down. I say I can hear the column.
o:splendid| That coat, Your Grace, was eighty crowns. I know, for I wept over the entry. Wear it often. It is the only way to bring the cost per wearing down.
`);

Talk.say('Lady Sabine Crowe', `
Your Grace should distrust anyone who tells you only pleasant things. I include the weather.
I know what is said of me in this castle. I ought to. I started most of it; it keeps people from guessing at the rest.
The Queen trusts me. I find it more binding than an oath. One can argue with an oath.
night| Your Grace keeps late hours. So do I. We are the only two in this castle who are never surprised by a dawn.
tired| You are tired, and it shows, and three people have already written to someone to say so. I have their names.
hooded| The hood is adequate, Your Grace. The walk is not. Slouch. A king does not know how. Think of somebody who owes money.
o:plain| Good. In the plain coat people forget to arrange their faces for you. Watch them in the first breath. After that they remember.
f:realm_unruly| There are knives out in the back lanes after dark, Your Grace. I know whose. Give me a week and a little money, and I shall know why, which is better.
f:realm_curfew| Under a curfew the honest go home and the others have the streets to themselves. I do not say lift it. I say I am counting who is still out.
f:work_watch| Street lamps, Your Grace. I approve. A great deal of my work is done by seeing who steps round a light.
d=1| A quiet day, Your Grace. I distrust them on principle. Somewhere a quiet day is being paid for.
d7-8| Drossen paid the clans to come, and will write it down as their own idea. I have the receipt, or a thing very like one.
d13-14| Somebody has been counting pigeons from the chapel roof, Your Grace. Master Thistlewood and I arrived at the same number by different roads. It was not a comfortable meeting.
d=24| So it was the priest. I had him ninth of six. I shall not forgive myself the arithmetic. I may, in time, forgive him.
grief,d=30| I do not go to burials, Your Grace. I have been to this one already, in my own way. I shall stand at the back, without the glove.
`);

Talk.say('Father Anselm', `
A parish is a long conversation, Your Grace. I came in at the middle of it. I expect I shall leave before the end.
I christen them, I marry them, I bury them. In between, I listen. The in-between is the hard part.
The founder built this chapel to say sorry for something. Nobody now knows what. I find that the most hopeful thing about it.
act:confession| I cannot say what I have heard, Your Grace. I can say that most people are sorrier than they need be, and a few not half enough.
night| I keep the last office alone, Your Grace. God is easier to talk to once the brothers have gone up.
tired| Your Grace is weary. Sit in the chapel a while. Nobody will ask you for a ruling. Even He is content to wait.
f:work_beacon| I have blessed the beacon, Your Grace, and I have asked, mildly, that it never be lit. It is the only blessing I ever gave in the hope it would be wasted.
f:work_school| The almshouse has a school in it now. They sing their letters. From the church it sounds like a psalm by somebody young.
f:realm_fever| Fever in the back lanes, Your Grace. I go from door to door. They ask me to tell God. I tell Master Reed first, which I trust He will forgive.
f:realm_dole| There is a dole table by the tithe barn. I stand near it at the hour. People find it easier to be given bread if a priest is looking somewhere else.
d=1| A plain day, Your Grace. I gave thanks for it at prime. I try to remember to, on the plain ones.
d=3| The princess is mending. I had the bell rung. I told the brothers it was for the hour. It was not for the hour.
d=7| I shall be in the chapel all day, Your Grace, with the doors open. Whoever is carried in will find someone awake.
d=30| I shall say the prayers on the meadow. Every name. Theirs too, Your Grace, the other side's. He would have wanted the list complete.
grief| He counted my candles twice, Your Grace, and both times he looked at me kindly. I have thought about that look. He already knew. He was giving me an afternoon.
`);

Talk.say('Master Lorcan Reed', `
I trained in three cities, Your Grace, and came here for the quiet. I should like a word with whoever described it to me.
Half of physic is sitting by a bed looking as if one knew. The other half is washing one's hands. I learned the second from a bath-keeper.
The prince asked me what is inside a person. I said, mostly soup. He has not eaten soup since. The Queen has spoken to me.
act:writing| I am writing up the week's cases, Your Grace. Eleven bruises, a tooth and one case of poetry, in the night watch. I can do nothing for the last.
night| Go to bed, Your Grace. I say it as a prescription. It is the cheapest I have, and nobody fills it.
merry| Your Grace is in spirits. As a physician I approve. It is the one condition I never have to treat.
glum| You are low, Your Grace. There is no powder for it. Walk in the garden, eat something hot, and speak to someone who wants nothing from you. The gardener will do.
o:armoured| Mail, Your Grace. I shall get out the linen and the needles, then. No, do not tell me it is only a precaution. So am I.
f:work_infirmary| I have a sick-house, Your Grace. Twelve beds and clean straw. I prescribed rest to the builders. Two of them took it, which is two more than the court.
f:work_conduit| Clean water at the market cross, in stone. Your Grace has just done more physic than I shall manage in my whole life. I am trying to be gracious about it.
f:realm_sick| The town is in poor health, Your Grace. Thin people take every chill that passes. I can dose a fever. I cannot dose a short loaf.
f:pot_scoured| I had the old pot scoured, Your Grace. The kitchen has not forgiven me. Nobody has been ill since. They have not forgiven me that either.
d=7| I have the games hall laid out with pallets, Your Grace. I hope to be made to look a fool, with every one of them empty at dusk.
d=20| The man in the nursery wing had no fear in him at all, Your Grace. I examined him. I do not mean courage. I mean it was not there. I have no name for that.
d=22| Four hundred children, Your Grace. Lice, ringworm and not enough to eat, all of which I can mend. They do not make any noise. That I cannot mend. That is for the rest of you.
d=28| I go with the wagons, Your Grace. I have asked the chamberlain for forty more blankets than he thought I needed. He gave me fifty and said he had rounded.
grief,d=30| I shall stand with the household, Your Grace. I have no speech. I have the list of every man who came home because there was a blanket on the wagon, and I know who put it there.
`);

Talk.say('Ser Bryn Oakes', `
o:armoured| That's the old mail. You've had it let out. Don't look at me like that, so have I.
o:ridiculous| No. Whatever that is, no. I've followed you into worse, but never dressed like it.
f:work_gate| The East Gate shuts. First time since your grandfather. I shut it myself, twice, just to hear it.
f:work_forge| Second forge on Smith's Row. Arrowheads by the barrel. I've stopped counting spears and started counting men to hold them. That's the right way round.
f:realm_levy| The levy's in. Ploughmen with spears. They'll stand if somebody stands in front of them. That's all a levy ever is.
f:realm_breached| The town wall's in a state. I could walk a cow through the north corner. Give me timber and a fortnight before somebody else finds it.
`);

Talk.say('Ser Isolde Marrin', `
Ser Bryn has given me the dawn watch for a month. He says it is to teach me patience. I have learned to sleep standing up, which I do not think he meant.
I have never lost a race in this castle. I have been disqualified from several.
There is a horse in the stable called the black. Nobody rides him. I am not allowed to. I mention it only so that you know I have noticed him.
act:riding| He is fresh this morning. So am I. Between the two of us we shall frighten a hedge.
dawn| Good morning, sire! Is it not a fine one? I have already fallen off something.
tired| You look as if you had not slept, sire. Neither have I. In my case it was on purpose.
o:hunting| The hunting green! I shall get my spear. No, sire, I shall not "hang back". I do not know how. Nobody has taught it to me.
o:armoured| You are armed, sire. Then so am I. Give me the time it takes to say it.
f:realm_levy| I am drilling the levy, sire. They are farmers. I showed them a cut and one of them asked what it was for. I rather like them.
d=6| Clansmen tomorrow. I have sharpened everything I own. Ser Bryn says I am to stand where I am put. I asked him to put me somewhere interesting.
d=8| I knew two of the eleven, sire. One of them beat me at quoits on Tewsday. I had meant to have my revenge.
d=21| Reed Street, sire. Our door is the green one. The paint is new. Somebody has been keeping it for us, or for themselves. I shall knock, either way.
d=28,dawn| Whatever Ser Bryn has asked for, sire, I am beside it. I have promised not to pass him. I did not promise by how little.
grief,d=30| I have asked to carry the standard to the meadow, sire. Slowly. I am told that I can do slowly if I think about it the whole way.
`);

Talk.say('Ser Wat Dunmore', `
I was a miller's son, Your Grace. They needed something lifted, and then something else. It went on until I was a knight.
People tell me things, Your Grace. I think it is because I do not look as if I had understood. I generally have. It only shows later.
The Queen asked my opinion once. I gave it on the Thunorsday. She said it was worth waiting for. I have kept that.
act:nursery| I am on the nursery door, Your Grace. The baby is asleep. I have been breathing more quietly.
dawn| Good morning, Your Grace. It is light. I waited to say so until I was sure.
tired| You should sit down, Your Grace. I could carry you. I only say that I could.
o:ridiculous| Your Grace has a thing on his head. I expect it is meant. I shall stand in front of you until it is over.
o:armoured| Your Grace is in mail. I shall fetch the big shield. It is the only kind I have.
f:gift_ada| The baby has the thing you brought her, Your Grace. She has not put it down. She hit me with it. I think that was kindly meant.
f:work_bridge| There is a bridge at the quay. I walked over it. It held. The builder looked very relieved. I am not sure he had planned for me.
d=7| I am to stand in the gate, Your Grace. I asked how long for. Ser Bryn said, "until there's no call to." I can remember that.
d=20| There was a man in the nursery wing. He came to my door. He did not come through it. I have nothing to add, Your Grace.
d=24| The prince stood behind your shoulder at the boar and did not move. I know how hard that is. Not moving is my whole trade.
d=28,dawn| I am to stay by you today, Your Grace. Ser Bryn has the post of danger. I have the post of you. I think that mine is the better post.
grief,d=30| I am to hold the prince's hand at the Honours if he wants it held. He has said that he does not. I shall stand where he can reach.
`);

Talk.say('Ser Corwin Hale', `
I was raised to inherit an estate, sire. My elder brother declined to die. I have never held it against him. I shoot at things instead.
Ser Bryn disapproves of me. It is the steadiest relationship I have.
I can tell you how far off anything is, sire. That tree, two hundred and ten paces. That cloud, I grant you, I am guessing.
act:fletching| I fletch my own, sire. Grey goose, left wing. A man ought to make with his own hands whatever he means to be blamed for.
dawn| I am awake, sire, which I regret, and upright, which I resent.
tired| You look dreadful, sire. I say it as a friend. As a subject I say you look "seasoned".
o:splendid| Very handsome, sire. One could hit that coat from three hundred paces. I only observe that it is possible.
o:ridiculous| Sire, I have waited my whole life for a king with a sense of humour. Do not, I beg of you, tell me it is an accident.
o:hunting| Hunting, sire? I shall bring the long bow and stay well behind. I do not care to meet anything that has tusks and opinions.
f:goose_held| There is a goose in protective custody, sire. I am forbidden to look at her in a professional way. I look at her as a private person. She knows.
f:work_beacon| A beacon on the church tower. I have been asked whether I could light it with an arrow from the keep. I said yes. I have not the faintest idea. Do not let them try me.
d=6| Clans in the morning. They come down shouting, sire. It is meant to frighten you. It frightens them less than standing quiet would. I have always felt for them.
d=8| I counted, sire, as I do. Then they carried ours past me, and I found that I had not a number for it.
d=26| The King of Drossen looked at each of us as if he were pricing us, sire. I was rather hurt by where he put me.
grief,d=30| I shall shoot one arrow over the meadow at the end, sire. Straight up. It is an archers' custom. It has to come down somewhere. That is the point of it.
`);
