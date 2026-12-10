'use strict';
/* The people of Underwall: what they say to the king (and, when he is hooded, about him), and what the town is
 * saying in general (Talk.rumour, for the morning word).  Tags: j:trade-group  t:temper  a:district  kid old fem man.
 * Blanks {spouse} {child} {kin} {price} {tavern} {day} {manner} are filled from the citizen; unfillable lines are skipped. */

Talk.town(`
# ---- how they feel ----
adore| God keep you, Your Grace! I've said it to your face now. I've been saying it to the wall for a month.
adore| My {child} plays at being you, Your Grace. Sits on a bucket and judges the hens. Very fair, he is. The hens say so.
adore| If you want anything in Underwall, Your Grace, you've only to stand still. Somebody'll bring it.
warm| Your Grace! Out among us again. They'll be saying we can't get rid of you. They'll be saying it fondly.
warm| You're well thought of down here, Your Grace. I'd not tell a king that if it weren't so. I'd just bow lower.
warm| My {spouse} says you've an honest face. I said a king can't afford one. But there it is, on you.
warm,alone| No guard? Well. That's either brave or sensible, and down here it comes to the same.
civil| Your Grace.
civil| Good day to you, Your Grace. We've no complaint. Give us a week.
civil| A king in the street. Well, it's your street, I suppose. Mind the barrow.
civil| I'll speak as I find, Your Grace. So far I find you'll do.
sour| Your Grace. You'll forgive me if I don't stop.
sour| We bowed for the last one too, Your Grace. It didn't lower the price of anything.
sour| I've said what I think of you, Your Grace. Not to you. It's better manners behind a man's back.
sour| A fine cloak, Your Grace. I daresay I paid for the hem.
hostile| I've nothing to say to you, Your Grace. I've a deal to say about you. Good day.
hostile| You're a long way from your tower, sir.
hostile| I'll bow, because it's the law. You'll notice it's not a deep one.
lo,knights| With all them swords about you, Your Grace, I find I've no opinions at all.
hi,knights| Four knights to buy a pie, Your Grace? We'd have sold it you with none.
# ---- the hour ----
dawn| Early, Your Grace. The bread's not out and the gossip's not up.
noon| It's the dinner hour, Your Grace. Even the dogs have stopped.
eve| The lamps are going in. It's a pretty town by lamplight. You can't see the roofs want mending.
night| Late for a king to be walking, Your Grace. The watch'll have a fit. He's a nervous man.
sun| It's the rest day, Your Grace. I'm resting at you. No offence in it.
market| Market day! Mind your toes and your purse, Your Grace. In that order: the purse is safer.
# ---- trades ----
j:baker| Flour, water, salt and getting up at three. That's the whole mystery, Your Grace.
j:baker| A short loaf's a lie you can eat, Your Grace. I don't bake lies. Not since the bread-weigher came round.
j:baker,hi| I'd put your head on the fairing-cakes, Your Grace, if I could get the nose right.
j:baker| It's {price} today, Your Grace, and I'll not be argued down. Not even from that height.
j:baker,f:realm_hungry| I'm baking with barley and hope, Your Grace. The barley's running short.
j:baker,f:flour_fixed| Flour's fixed by your writ, Your Grace. First time in my life I've known what tomorrow costs.
j:butcher| Everything but the squeal, Your Grace. And I'm working on the squeal.
j:butcher| A good knife and a clean block. The rest is knowing where an animal comes apart. It's much like politics, I'm told.
j:butcher,lo| Meat's dear. I don't set it. I only stand behind it and get the looks.
j:fish| Fresh this morning, Your Grace! Well. Fresh this week.
j:fish| The Harrow gives what it gives. You can't petition a river. No offence to your court.
j:fish,f:weir_high| The miller's weir stands, by your word, and the fish stop at it like the rest of us. I'll say no more. I've said it to the river.
j:fish,f:weir_low| The weir's down and the bream are back. I named the first one after you, Your Grace. Then I sold it.
j:stall| Have a look, Your Grace. Looking's free. It's the only thing on the stall that is.
j:stall| I'll tell you the price, Your Grace, and then the price for a king. One of them's higher. Guess.
j:stall| It's {price}, Your Grace. Same for you as for anybody. That's what they like about you, I hear. Being anybody.
j:stall,market| Best day of the week, Your Grace. I've shouted myself hoarse, and it's not noon.
j:inn| A king in {tavern}! I'll have the good cups out. We've two.
j:inn| I hear everything, Your Grace, and repeat half. The other half I'm saving for my old age.
j:inn| They talk about you over the ale, Your Grace. More kindly by the third cup. I'd not go by the fifth.
j:inn,eve| It fills up at dusk. Same faces, same stools, same three stories. I'd not have it any other way.
j:inn,lo| They're drinking quiet, Your Grace. I don't like a quiet house. Quiet's when they're thinking.
j:show| A song for Your Grace? I've one about a soldier who was made a king by a boar. No? It's very respectful. The boar comes out worst.
j:show| I play for my supper, Your Grace. Tonight's supper was a heel of cheese, so you may judge the playing.
j:show,hi| They ask for the one about you now. I've had to write a fourth verse. You keep doing things.
j:church| God keep Your Grace. He has a good deal else to keep, just now.
j:church| I bury them and I christen them, Your Grace. This year I've done more of the second. I thank God, and then you.
j:church| The poor come to the church door, Your Grace. I count them. It's the truest tax roll you have.
j:watch| All quiet, Your Grace. Underwall's a peaceable town. It's too tired to be anything else.
j:watch| Two drunks, a dog and a dispute about a hedge. That was the night, Your Grace. I've had worse and so have you.
j:watch,f:realm_lawless| It's not quiet, Your Grace. Three purses on High Street since Sunday. I've two men and one lantern.
j:cloth| Good Harrowmark wool, Your Grace. It'll outlast you. I mean that in the best way.
j:cloth| I can tell a man's whole life from his cuffs, Your Grace. Yours say soldier. Your chamberlain's say ink.
j:cloth,d>=5| There's a weaver from Fenwick at the keep gate, Maren Dowe. She's better than any of us. I'd give her a loom tomorrow, if it'd help. It's not what she wants.
j:craft| Measure twice, cut once, Your Grace. I'd say the same of ruling, but nobody's asked me.
j:craft| It's honest work. You make a thing, and there it is. Not like a law. No offence.
j:craft| I'd shake your hand, Your Grace, but look at mine.
j:smith| Mind the sparks, Your Grace. They don't know a king from a kettle.
j:smith| Iron's gone dear. Everybody wants a spearhead and nobody wants a ploughshare. That's a bad sign in a year.
j:smith,d>=6| I've made more blades this month than in ten years. I'd sooner have made hinges. But I've made them sharp.
j:mill| The stones don't stop for a king, Your Grace. Stand clear of the hopper.
j:mill| Everybody hates the miller until they want bread. Then they hate him and queue.
j:mill,f:miller_rich| I'm doing well, Your Grace. I'll not pretend otherwise. Somebody has to, in a war.
j:land| It's all weather, Your Grace. You do the work and then you look up.
j:land| The barley's fair. Don't say I said so. It hears you and gets the blight.
j:land| I've been up since four with the beasts. They don't keep court hours.
j:land,d>=3| Our drovers came home counted, Your Grace. Every beast, and a tenth written down as owing. You can't owe a man a tenth of a cow.
j:water| I carry, Your Grace. Whatever it is. Somebody's got to get it from where it is to where it's wanted.
j:water| The road's bad past the mill. It's been bad since my father. I'd call it a tradition.
j:water,f:realm_fever| I'm hauling water from the top well only, Your Grace. The bath-keeper at the keep says the low ones are bad. Twice the walk. Half the funerals.
j:home| I've a pot on, Your Grace, and I can't leave it. I can talk and stir. I've had the practice.
j:home| You want to know how the kingdom is, Your Grace? Ask what's in the pot. Today it's onions. That's middling.
j:home| My {spouse} says I'm not to bother the king. I said the king came to me. Didn't you?
j:home,fem| I've buried a husband and raised four, Your Grace. I'm not frightened of Drossen. I'm frightened of November.
j:poor| A farthing, Your Grace? No? A good word, then. They're lighter to carry.
j:poor| I see everything from down here, Your Grace. Nobody minds what they say in front of a beggar.
j:poor,hi| You looked at me, Your Grace. Straight at me. The last king looked at the wall behind.
j:poor,f:realm_poor| There's more of us at the church door this month. Some of them had shops at Michaelmas.
j:learned| I can read, Your Grace. It's made me no happier, but I can tell you why.
j:learned| I've your proclamation by heart, Your Grace. I've had to read it out to half the street.
j:learned| The guild will support Your Grace. The guild supports every king. It's cheaper.
# ---- age ----
kid| Are you the king? You don't look like the penny.
kid| I've got a stick. It's a sword. It's got a name but it's secret.
kid| My mam says bow. I've forgot how. Is it this?
kid| Can I see the crown? ...Where is it then?
kid| Ser Wat lifted me up once. I could see the whole market. I could see my own house!
kid,hi| When I'm big I'm going to be in your Host. Or a baker. I've not settled.
kid,d=2| Is the princess going to get better? We said a prayer. I said mine twice in case.
kid,d>=22| There's new children, from the carts. One's called Tib. He didn't know how to play tag. We showed him. He's fast.
kid,d>=22| A girl from the carts said she had a number. I said I've got a number, it's seven, that's how old I am. She laughed.
kid,grief| The man with the keys gave me an apple once. Is it true he's dead? My mam says don't ask the king. Sorry.
old| I've seen four kings, Your Grace. You're the first one I've seen close to. You're shorter than the coin makes out.
old| Forty years of peace, I've had. I was a girl the last time the bell rang for a war. I know that bell.
old| My knees say rain. My knees are never wrong. It's the only part of me that's improved.
old,hi| You'll do, Your Grace. I don't say it of many. I didn't say it of my husband till he was dead.
old,d>=7| I never thought to hear that bell again. It's got the same crack in it.
old,grief| I've outlived a deal of good men, Your Grace. It doesn't get to be a habit. I'm sorry for yours.
# ---- temper ----
t:merry| Fine day, Your Grace! Well, it's a day. I say make the best of what turns up.
t:merry| I'd dance for you, Your Grace, but I'd want paying, and you'd want me to stop.
t:dour| It'll rain. And if it doesn't, it'll be the drought.
t:dour| I'm not complaining, Your Grace. I'm only saying what's wrong.
t:pious| I pray for you nightly, Your Grace. After the pig, but before my brother.
t:pious| It's all in God's hands. I only wish He'd use both.
t:shrewd| I'll tell you what the town thinks, Your Grace, for nothing. You can't afford what I'd charge.
t:shrewd| You've an eye for a bargain, Your Grace. I saw you not buy that knife. Very wise.
t:timid| Oh! Your Grace. I didn't... I wasn't... good day. Sorry. Good day.
t:timid| I've done nothing, Your Grace. I mean nothing wrong. I've done plenty. Of work.
t:blunt| You want it plain, Your Grace? You're better than the last one and you cost about the same.
t:blunt| I'll not flatter you. You've a castle full of people for that.
t:gossip| Have you heard about the cooper's wife? No, you wouldn't. Nobody tells a king the good ones.
t:gossip| I shouldn't say, Your Grace. So I'll say it quickly.
t:dreamy| I was looking at the swallows, Your Grace. They don't pay tax. I wasn't suggesting anything.
t:dreamy| Do you ever look down from the wall at us? I look up. I wondered if it met in the middle.
# ---- districts ----
a:market| It's the heart of the town, the square. Everything comes through, and most of it's overpriced.
a:smithrow| You can set your day by the hammers on this row. They start at six and stop when the smith's wife says.
a:mill| It's quiet down the lane. Just the wheel. You stop hearing it, and then it stops, and you can't sleep.
a:highst| This is the good end of town, Your Grace. We've a goldsmith. He's never sold anything, but we've got him.
a:quay| Mind the ropes, Your Grace. And the smell. The smell's free. The eels are a penny.
a:church| All Hallows has stood four hundred years. It leans a bit. So would you.
a:green| The Fair Green, Your Grace. Sheep in the week, fairings on feast days. The sheep prefer the week.
# ---- the story, day by day ----
d=2| The little princess is sick. The whole town knows. Nobody's shouting their wares today. It didn't seem right.
d=2| You rode out for the medicine yourself, they say. Before it was light. There's not a mother in Underwall won't remember that.
d=3| The fever's broke up at the keep! The baker gave away the first batch. He's regretting it now, but he did it.
d3-4| Drossen wants us in a League. I've seen what's in their League. It walked past my door with a brand on its hand.
d4-6| Them from the Fen with marked hands. I gave one a loaf. He counted it. Looked for who to pay. They've had that done to them.
d5-7| There's a woman at your gate every dawn, Your Grace. We all know her now. We leave her be. It's all we know to do.
d=6| The clans are coming down. I've sent the children to my sister's inside the wall. I'm staying. It's my door.
d=7| God go with you today, Your Grace. We'll be on the wall with pitchforks if it comes to it. It won't. Will it?
d=8| We held! Forty years and we've not forgot how. Eleven dead, mind. I knew the cooper's lad. He was no age.
d8-9| The clansmen didn't want to be there. You could see it from the wall. Somebody behind them had a writing desk.
d9-10| Pell! That dried-up stick of a tax man. Buying children out of the Tally with our pennies. I've crossed the street to avoid him for six years. I'll have to cross back.
d=10| A tourney at the keep, and us let in to watch! My {child} hasn't stopped galloping since.
d12-13| There's engines on the river, they say. To knock us down. I've lived in this house thirty years. I'd like to see them try. I wouldn't, really.
d=13| The Queen's keeping her children here. In the keep, with ours. Well. If she can, I can.
d=14| They threw stones at the town. STONES. At a town with a baker in it. What had we done?
d=15| Nineteen dead and a stone under the princess's nursery. I was for peace, Your Grace. I've been for peace all my life. I'm not now.
d=15| You said we march. Good. I never thought I'd say it. I've a son in the levy. I'm saying it anyway.
d16-17| The young prince rode through the market, on his own horse, straight as a nail. My wife cried. I don't know why. I did too.
d18-19| Saltmere's turned her coat. Came up the river under a white flag. I sold her sailors eels at double. That's my war effort.
d=19| The old Queen of Aurenne came through the square in a litter. She looked at us like a woman choosing geese. I rather liked her.
d=20| There was a knife sent into the nursery wing. A baby, Your Grace. Whatever I thought about this war, I've stopped thinking it.
d=21| They've gone over the border for the children. The whole town's got a lantern in the window. Nobody said to.
d=22| I saw the carts come up the east road. I'll tell my grandchildren. I'll tell them every Sunday till they're sick of it.
d=22| We've took one in. A girl, six, from the carts. She folds her blanket square every morning without being told. We're trying to teach her not to.
d22-24| The Fen children don't run. Have you noticed? They walk everywhere, in twos. It'll take a summer to get the running back in them.
d=23| The weaver's two were found. She walked through the market with one in each hand. Nobody sold a thing for an hour. We just stood.
d23-25| Old Gault's building a house for the bought children. Gault! I'd have sooner expected butter from a millstone.
d=25| There's a wedding at the keep, in the kitchen! With a war on. Good. That's the way to treat a war.
d=26| The King of Drossen rode through OUR market. He looked at my stall. I felt it being counted.
d26-27| A white stag above the mill, looking at the keep. My cousin saw it. He'd not been drinking. Much.
d=27| They're all here. The hill men, the sea people, the blue lances. I've never seen so many flags that weren't against us.
d=28| The Host's at Vane's Gate today. I've done no work. I keep going to the door.
grief| We heard about your chamberlain, Your Grace. He bought his onions from me. Paid on the day. Asked after my mother. The town's sorry. All of it.
grief| Master Thistlewood. He came down every market day with that ledger. He knew what every one of us was owed, and he never once made us ask.
grief| We won, and I can't find the gladness yet. It's there. It's behind something.
grief| There's a lantern in every window on the east side, Your Grace. For him. It was for the Fen children, the custom. We've lent it.
grief,j:inn| His stool's by the fire. He'd take one small ale and make it last two hours, and leave a tip as if he'd had six. Nobody's sat there.
grief,j:baker| He'd a honey cake every Friggsday, Your Grace. Half for him, half "for a friend". I always knew who the friend was.
grief,kid| He could do a trick with a key. It went in his ear and came out his sleeve. Nobody else knows how.
grief,d=30| The whole town's going up to the meadow for the Honours. The shops are shut. Even the miller's stopped the wheel.
grief,d=31| They'll put something over the market hall, for the year it was. A hart, they say. The carver's never seen one. It looks like the goose.
# ---- petty rulings, and the state of things ----
f:wat_home| You sent Agnes Thorne's boy home. One boy. The whole row knows it. It's worth a regiment to you, down here.
f:widow_silent| Agnes Thorne's boy is still in the Host, and she's still standing in your hall. We see her go up every morning. We count the days too.
f:goose_held| Is it true there's a goose held prisoner at the keep? In evidence? I'd pay a penny to see her tried.
f:pell_gone| You sent Pell packing. I danced. Then I heard what he'd been doing with the money. Now I don't know what to do with my feet.
f:weir_high,a:mill| The weir stands. The mill turns. My cellar's a pond, Your Grace, but there's flour.
f:realm_hungry| There's not enough bread, Your Grace. I'll say it plain. A man can be loyal on an empty belly, but not for long, and not cheerfully.
f:realm_hungry,hi| We're short, but you're short with us, they say. Eating what we eat. That's all we ask. Nearly all.
f:realm_thriving| Trade's good, the granary's full and my {spouse} is singing. You've no notion how rare that last one is.
f:realm_thriving| I've bought a second pig, Your Grace. I've called it Edric. It's a compliment. It's a very good pig.
f:realm_fever| There's fever in the low streets. We're boiling the water, like the keep says. It tastes of nothing. So does being dead.
f:realm_lawless| My washing was took off the line. In daylight! If that's what war does, I want the peace back, and my shifts.
f:realm_poor| There's no coin about, Your Grace. I'm paid in eggs. I've nothing against eggs. But the landlord has.
f:realm_rich| There's money about. You can hear it. People have stopped walking round puddles.
m:kind| {manner}, they're calling you. It's a good name for a king. It's a dear one to keep up.
m:stern| {manner}. That's what the market says. We don't mind stern. We mind unfair, and you've not been that.
m:fair| {manner}, they say now. My father said a fair king's like a dry summer. You hear about it. You don't often get one.
m:shrewd| {manner}, eh? Good. We've had a kind fool and a merry one. We could do with a clever one.
m:soldierly| They call you the Blunt. I like it. A man knows where he is with a hammer.
dirty| Begging pardon, Your Grace, but you've come straight off a horse. It's all right. So have I, most days.
o:splendid| Look at you! All in your reds. I'd not wear it to the fish stalls, mind.
o:plain| I took you for a carter, Your Grace, till you turned round. That's meant kindly. I like carters.
o:martial| In your mail, Your Grace? Is there trouble? There's always trouble. Is there more?
mem:kindness| You stopped for me before, Your Grace. I've told everybody. I may have made you taller.
mem:purchase| You bought from me, and paid. My {spouse} has the coin on the shelf. We'll not spend that one.
mem:insult| I've not forgot how you spoke to me, Your Grace. I've forgiven it. That's different.
again| Still here, Your Grace? You'll be wanting a stool.
pester| Your Grace, I've a living to get. You're very welcome. You're also in the way.
pester| Is the king lost? The keep's the big thing, up the hill.
# ---- hooded: they do not know him, and speak of the king, not to him ----
hooded| You're not from here, friend. Come about the war, or the wool?
hooded,hi| The king? He'll do. Ate a pie standing in this very square. You can't hate a man you've seen with gravy on his chin.
hooded,hi| I'll tell you what he is, stranger. He's tired, and he's trying. I've had landlords who were neither.
hooded,hi| He rode to the moor for his sick child before it was light. I don't care what else he does. That's a father.
hooded,hi| Say what you like about him, he comes down the hill. The old one never knew we had a hill.
hooded,mid| The king? He's all right. I don't say more. I've been wrong about kings before, and it cost me a cow.
hooded,mid| He means well. So did my brother, and he burned the barn down.
hooded,mid| Ask me at Michaelmas. I judge a king by the tax and the winter.
hooded,lo| The king? Don't start me. He sits up there with butter on his table and writs on ours.
hooded,lo| He was a soldier. Well, it shows. He thinks we're a camp. We're a town. We were here first.
hooded,lo| I'll say it to you, since you're passing through: I'd not cross the street for him. I'd cross it the other way.
hooded,d>=15| The king says we march. I heard him. He didn't shout it. I'd have trusted it less if he had.
hooded,d>=22| He brought the children home. Four hundred. You can say what you like about a man after that. I shan't be listening.
hooded,d3-21| That chamberlain of his is the one I'd want if my roof fell in. Knows the price of everything and doesn't hold it against you.
hooded,grief| The king's man died at the gate. The chamberlain. They say the king's not spoken a full sentence since. I'd leave him be, if I were the kingdom.
hooded,j:inn| First cup's a ha'penny, stranger. Opinions on the king are free. I'd take the ale.
hooded,kid| You've got boots like the king's. My da says only the king has them boots. ...Are you the king's brother?
# ---- a passing word (short: it goes in a small bubble) ----
pass,adore| God keep the king!
pass,adore| Bless you, Your Grace!
pass,warm| Your Grace!
pass,warm| Good day, Your Grace!
pass,warm,dawn| Good morrow, Your Grace!
pass,civil| Your Grace.
pass,civil| Day, Your Grace.
pass,sour| ...Your Grace.
pass,sour| Hm.
pass,hostile| Sir.
pass,kid| It's the king!
pass,kid| Mam! The KING!
pass,d=2| God mend the princess!
pass,d=3| She's better! God be thanked!
pass,d=8,hi| We held, Your Grace!
pass,d=22| They're home! They're home!
pass,grief| We're sorry, Your Grace.
pass,grief,hi| God rest him, Your Grace.
pass,f:realm_hungry,lo| Bread, Your Grace!
`);

/* what the town is saying: one or two of these head Ambrose's morning word */
Talk.rumour(`
d=1| "The market says the new king eats a pie like anybody. The market approves."
d=2| "Nobody is crying their wares in the square. They have heard about the princess."
d=3| "They say in the square that the king rode to the moor and back before the noon bell, and that the baker gave away a batch."
d=4| "The town does not like the grey envoy. The dogs do not like him either, and the town trusts its dogs."
d=5| "They are feeding the branded folk at back doors and saying nothing about it."
d=6| "Everybody in Underwall now knows Maren Dowe by sight. Nobody speaks to her. They leave bread."
d=7| "The town has sent its children inside the wall and stayed at its own doors."
d=8| "They are saying: we held. And then, quieter: eleven."
d=9| "The thane with his green branch is the talk of every table. They did not expect to pity a Skarn."
d=10| "They are learning to say Pell's name without spitting. It is taking some of them longer."
d=11| "Saltmere has been hired against us. The fishwives have doubled the price to Saltmere men."
d=13| "They say Ser Corwin came home from the river with no joke. It has frightened them more than the engines."
d=14| "The Queen keeps her children in the keep, so the town is keeping its own."
d=15| "Nobody is for peace this morning. A stone fell under a nursery."
d=16| "The king said that we march. The town did not cheer. It nodded."
d=17| "The prince rode through the market. Half the square says he sits a horse like his father. The other half says better."
d=18| "The clan standard has gone home. The old men grumble, and are secretly relieved of it."
d=19| "A duchess in sea-boots came up the river and left the League. The quay sold her crews eels at double."
d=20| "Queen Maud looked at the town as a woman chooses geese. The town has decided to be flattered."
d=21| "A knife was sent to the nursery wing. There is nobody in Underwall this morning who is not ready."
d=22| "Every window had a lantern last night, for Fenwick."
d=23| "The carts came home. The town has taken in a hundred and ninety, by name, and is quarrelling over who gets more."
d=24| "Maren Dowe walked through the market with a child in each hand. Trade stopped for an hour."
d=26| "There was a wedding in the castle kitchen. The town considers that the correct answer to a war."
d=27| "Osric of Drossen rode through the market. Several people say they felt themselves being counted."
d=28| "Three foreign banners under ours. The old men have run out of things to say would never happen."
d=29| "The east windows were lit before anyone was told. They knew by the wagon."
d=30| "The shops are shut for the Honours. The miller has stopped his wheel."
d=31| "They are carving a hart for the market hall. It looks like the goose. Nobody will have it changed."
f:realm_hungry| "Bread is short, and they are being patient about it in the way that has a date on it."
f:realm_thriving| "A man has bought a second pig and named it Edric. It is meant well."
f:realm_fever| "There is fever in the low streets, and they have begun boiling the water, as Greta Voss said."
f:realm_lawless| "Washing has been stolen in daylight. The town can forgive a war sooner than that."
f:realm_poor| "People are being paid in eggs. The landlords do not care for eggs."
f:realm_rich| "There is money about. People have stopped walking round puddles."
hi| "They speak well of you when they think nobody from the keep is by. That is the only kind I enter."
lo| "They are careful what they say of you in the market. Careful is a worse sign than loud."
f:wat_home| "Agnes Thorne's boy is home, and her row says the king sent him. It is worth a regiment."
f:widow_silent| "The widow Thorne still goes up the hill every morning. The row watches her go."
m:stern| "The market has settled on Edric the Stern. They say it without flinching, which is the part that matters."
m:kind| "They have begun to call you the Kind. It is the dearest name to keep up."
m:fair| "Edric the Fair, the square has it. I have heard it three times, from people who did not know I was listening."
`);
