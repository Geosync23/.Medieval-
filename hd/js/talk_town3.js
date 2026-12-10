'use strict';
/* Underwall, third tranche: the spread by trade, temper, district, age, hour and place.  Format as in talk_town.js. */

Talk.town(`
# ---------------- the trades ----------------
j:baker| My father baked for your grandfather. Same oven. Same peel. It's had three handles and two blades, but it's the same peel.
j:baker| You can't lie to dough, Your Grace. If you're cross, it knows. I send the apprentice out when I've had a row at home.
j:baker,dawn| First batch is out. The whole square wakes to it. I like to think I get this town up of a morning, more than the bell does.
j:baker,market| Market day I bake double, and the fairing-cakes. I've a gingerbread mould of the castle. The tower always breaks off. I eat the towers.
j:baker,eve| Nothing left but a few crusts, Your Grace. They're for the lane behind the church. They know to come to the side door.
j:baker,sour| The loaf's the weight the law says, Your Grace. To the grain. I've had it weighed in front of witnesses, since I understand I'm watched.
j:butcher| I know every beast I sell, Your Grace. Who raised it and on what. This one had a happy life and one bad day. You can't say better than that of most of us.
j:butcher| My boy wants to be a soldier. I said, lad, it's the same trade with worse hours and they hit back.
j:butcher,hi| There's a cut I keep back, Fridays, for the castle. I don't send the bill up any more. Put it down to goodwill. Mine.
j:butcher,market| Market day, and I've sold a whole pig by noon! All but the trotters. Nobody wants trotters till February. Then they're a delicacy.
j:butcher,f:realm_hungry| I've little on the hooks, and what there is, I'm cutting small, so there's a taste for every house. I'd sooner sell forty scraps than four joints.
j:fish| You want to know the weather, ask a fisher. We've no notion either. But we'll tell you with confidence.
j:fish| My husband's on the river and I'm on the stall. We meet at the door, him coming and me going. Twenty years. It's kept us very fond.
j:fish| There's a pike in the mill pool as long as a child. Nobody's caught him. He's had three of my hooks. I've stopped wanting to.
j:fish,dawn| The boats are just in, Your Grace. Still jumping, some of it. You'll not get fresher unless you go in after it.
j:fish,a:quay| The Eel Pot does my eels in ale and pepper. I'd not eat them any other way. I'd not eat them at all, to be honest. I only catch them.
j:fish,hi| I put the best of the catch by for the castle, Your Grace. It used to go to whoever shouted. Now I don't wait to be shouted at.
j:stall| Feel that. Go on. Kings have hands, same as anybody. That's quality, that is.
j:stall| My mother had this pitch, and hers before. We've been cheated on this very spot by three generations of the same family of customers.
j:stall| Candles are up a farthing the pound. It's the tallow. It's always the tallow. I don't make the tallow.
j:stall| I can tell who's courting by who buys ribbon. I can tell who's quarrelled by who buys it twice.
j:stall,market| Mind the eggs! Oh, it's you, Your Grace. Mind the eggs anyway.
j:stall,noon| I'd stop for my dinner, Your Grace, but the minute I do, the one customer of the day'll come. He's waiting round the corner for me to sit down.
j:stall,lo| Buy something or move along, Your Grace. I say the same to everybody. You're in front of the cheese.
j:inn| I water nothing, Your Grace. I've neighbours who can't say as much. I name no names. The Packhorse.
j:inn| There's a stool in the corner your chamberlain favours. Small ale, two hours, and a tip like a duke's. He listens. I've seen clerks who write less than that man hears.
j:inn| A good house wants three things: clean straw, sound ale, and a landlord who's deaf on the right evenings.
j:inn| I had the old king in here once. He didn't pay. A king never does. ...You do, I'm told. I've not known what to make of it.
j:inn,noon| It's only the carters at this hour, and old Emeric, who came in during the last reign and hasn't quite gone home.
j:inn,night| Time, gentlemen. That means you as well, Your Grace, begging your pardon. I'd say it to the bishop.
j:inn,sun| Sunday. They come straight from church. Whatever the priest stirs up, I settle.
j:show| I've forty songs, Your Grace, and thirty-eight of them are the same one. Nobody's noticed.
j:show| We do the Play of the Flood at Whitsun. I'm Noah's wife. It's the best part. She gets to hit him.
j:show| A piper's like a cat, Your Grace. Nobody owns him, everybody feeds him, and he's put out at midnight.
j:show,inn| Requests, Your Grace? I do the sad one, the rude one and the one about the mill. The rude one's dearer.
j:show,lo| I'd sing something to cheer the town, Your Grace, but I'd want to know first that there was something to be cheered about.
j:church| I ring the hours, Your Grace. Wrong, some days. The whole town's late together, so nobody minds.
j:church| I've a leak over the font. I've asked the guild. The guild's asked the bishop. The bishop's asked God. It still leaks.
j:church| A parish is all the people you can't choose. I'd not choose half of them. I'd not lose one.
j:church,sun| A full church this morning, Your Grace. I preached on patience. It went on a while. I felt I should show them what I meant.
j:church,a:church| The almshouse has six old souls, and each tells me daily what the other five are doing wrong. It keeps them alive. I'd not stop it for anything.
j:watch| Evening, Your Grace. Or morning. I've been on since yesterday; I lose track.
j:watch| I know every drunk in this town by his walk. I know which ones to walk home and which to walk round.
j:watch| Thirty years I've carried this staff, and I've hit two men with it. One was my brother, and he'd asked.
j:watch,night| Twelve o'clock and all's well. I say it whether it is or not. It's what they pay for.
j:watch,hi| It's an easy town to keep, Your Grace, when folk are content. A full belly breaks very few windows.
j:watch,knights| Your Grace. Sers. ...That's four knights more than this street's seen since the coronation. I'll just stand over here and look useful.
j:cloth| It's all in the fleece, Your Grace. Hill wool for wear, valley wool for show. Never trust a man in all valley.
j:cloth| I've dyed every colour but the purple. Nobody here can afford the purple. There's a jar of it at the back. I look at it.
j:cloth| A loom's a kind of prayer, Your Grace. Back and forth. You don't think. At the end of the day there's something where there was nothing.
j:cloth| I made the gown the Queen was churched in. Plain, she said. So I made it the best plain there ever was. Nobody could tell you why it's good. That's how you know.
j:cloth,a:smithrow| Weavers at one end of the Row, smiths at the other. We can't hear each other and we've never fallen out.
j:cloth,hi| I'm weaving a length in your colours, Your Grace. Nobody's ordered it. I only thought the town might want to hang something out, one of these days.
j:craft| That'll outlast the both of us, Your Grace. I build for my grandchildren's grandchildren. They'll never know my name. They'll sit on the bench.
j:craft| My apprentice has cut the same joint wrong eleven times. He'll get it on the twelfth. I did. My master counted for me as well.
j:craft| There's a right way and a quick way. The quick way is the right way done by a man with thirty years' practice. I've twenty-nine.
j:craft| I made the cradle for the castle, Your Grace. Three royal babies have slept in it. It doesn't squeak. I went back myself to see to the squeak.
j:craft,a:quay| It's the tannery, Your Grace. You stop smelling it after a year or two. Then you go somewhere else and wonder what's wrong with the air.
j:craft,lo| Nobody's building, Your Grace. People build when they think next year'll come. I've a yard full of seasoned oak and an opinion.
j:smith| A horse will tell you what it thinks of a smith. That one's never once kicked me. It's the best character I've got.
j:smith| My father had this forge, and his. The anvil's older than the church. It's got a dip in it where we've all hit the same place.
j:smith| Come back in an hour, Your Grace. It's at the heat, and it won't wait for a coronation.
j:smith,hi| I'd make you a sword, Your Grace, and not charge. You've a good one, I know. I'd only like to have done it.
j:smith,eve| The fire's down to red. That's when I do the fine work. Latches, and the little hinges. A town hangs on its little hinges.
j:mill| I take my sixteenth, Your Grace. It's the law. It was the law before your grandfather. I only wish the law had made me better liked.
j:mill| I can tell a farm by its grain. Rushby's is clean. Mudd's has a deal of Mudd's field in it.
j:mill| The wheel, the stones, the hopper, the damsel. It's all wood and water, and it feeds the town. I think that's a handsome thing. Nobody's ever said so.
j:mill,f:weir_low| My weir's down by your ruling, and my wheel's slow, and the fishwives curtsey to me in the street. I'm learning what that is. I think it's mockery.
j:mill,hi| I've put my weights out on the sill for anyone to try, Your Grace. It was your chamberlain's idea. Trade's doubled. I'd never have thought honesty would pay.
j:land| I've ploughed that strip since I could reach the handles. I know every stone in it. I've moved most of them twice.
j:land| Sheep are the most foolish things God made, Your Grace, and I've given my life to them. What does that make me?
j:land| The hayward says the hedges want laying. The hayward always says so. It's how he knows he's the hayward.
j:land| My bees swarmed into the church last May. The priest said it was a blessing. He said it from outside, mind.
j:land,dawn| Milking's done, Your Grace. You're up early for a king. Late for a cow.
j:land,eve| I'm in from the field. My back says seventy, my wife says fifty, and the parish book says forty-four.
j:land,a:green| The windmill takes the wind, the Green takes the sheep, and we take what's left. It's enough. It's generally just enough.
j:land,f:realm_levy| I've a spear in one hand and a seed-bag in the other, Your Grace. The levy drills at dawn and the barley won't sow itself. I do both badly.
j:water| I've rowed that river thirty years. She's a different river every morning. It's like being married.
j:water| I wash for nine houses, Your Grace. I know more of this town's business than the priest. He only hears what they're sorry for.
j:water| A carter sees every road in the kingdom. They're all bad, Your Grace. I say it with no malice. Every one.
j:water| The washing place is where it all gets said. We beat the linen and the neighbours together.
j:water,a:quay| The wool barges go down full and come up empty. So long as it's that way round, the town eats.
j:water,d>=10| There's fewer boats up from Saltmere. The League's toll-men, they say. A river's a road nobody ought to be able to shut.
j:home| Three children, a husband, a pig and a hearth. I rule more than you do, Your Grace, and nobody's ever crowned me.
j:home| I've hens. They pay the rent, they don't answer back, and I can wring their necks. They're better than lodgers in every way.
j:home| My neighbour's wall is on my side of the line by a hand's width. It was her mother's wall. It was a hand's width then.
j:home| You want something done in this town, Your Grace, don't ask the guild. Ask the women at the well. It'll be done by Friggsday.
j:home,eve| I'm waiting on mine coming in. The pot's on. That's most of what it is, being married. Having the pot on.
j:home,noon| Dinner's on the table in our house at the noon bell, whoever's king. No offence meant. It's only that it'd spoil.
j:poor| I'd a trade once, Your Grace. Then I'd a fever, and then I'd a doorway.
j:poor| I'm not proud. Pride's a thing you can sell, in the end. I got fourpence.
j:poor| The rats are clever, Your Grace, cleverer than the guild. It's a living, catching them. But you come to respect them.
j:poor| People give more in the rain. They think you're wetter than they are. I am. But they'd give the same in the dry, if they'd only think.
j:poor,a:church| The church door's the best pitch. People come out feeling they ought to. It lasts about as far as the gate.
j:poor,lo| It's a bad year to be asking, Your Grace. They've nothing. The ones who give are the ones who've been where I am.
j:learned| I write letters for those who can't, Your Grace. Love and law, mostly. People pay more for the law. They mean the other more.
j:learned| The guild has considered the matter, Your Grace. The guild is still considering it. That's what the guild is for.
j:learned| I cry the news at the cross. Half of them don't listen. They ask me in the alehouse after, when it costs me a drink to say it again.
j:learned| I've herbs for most things. For the rest there's time, or the churchyard. I don't say so to the customers.
j:learned,a:highst| The Guildhall clock's wrong, Your Grace. It has been since it was put up. We go by it anyway. It's our clock.
j:learned,hi| I've the town's accounts before me, and for the first time in my keeping there's a line called "over". I had to ask the old clerk how it was spelled.

# ---------------- the young and the old ----------------
kid| I can stand on my hands. Watch. ...Wait. Watch NOW.
kid| Our cat had kittens in the bread oven. Not when it was hot. Dad says we're keeping none. We're keeping two.
kid| Have you got a horse? What's he called? Has he got his own shoes?
kid| My brother says you've killed a hundred men. I said a thousand. Which of us is nearest?
kid| I'm seven. I was six, but that was before.
kid| I lost a tooth. Mam put it under the hearthstone, for luck. Do kings' teeth come out?
kid| We're playing knights. I'm Ser Isolde. I'm always Ser Isolde. I've only got the one hand free anyway; this one's holding the bread.
kid,hi| My dad says you're a good king. My dad doesn't say anybody's good. He says the DOG's all right.
kid,market| It's market day! I've a farthing. I've had it since Christmas. I'm still deciding.
kid,eve| I've to be in before the lamps. It's not fair. Everything good's after the lamps.
kid,a:quay| I caught an eel! With my HANDS. It got away. But I had it. Ask anybody.
kid,a:green| We've a den in the hedge by the butts. It's secret. You can come in. You'd have to leave the sword outside.
kid,knights| Is that Ser Wat? He's as big as our SHED. Can he lift a cow? My brother says he can lift a cow.
old| I remember your grandfather riding through here. He'd a white horse and a red face. You favour the horse, if anything.
old| Seventy-one winters, Your Grace. I've only minded about six of them.
old| I'm waiting on the sun to come round to this bench. It's all I've planned for today. It's plenty.
old| They've all got so young. The priest's a boy. The king's a boy. Begging your pardon. It's meant as envy.
old| I had eleven children and buried four. The seven come by on Sundays and tell me how I'm to live. I nod.
old,fem| I was the prettiest girl on the Green in my day. There's nobody left alive who can deny it.
old,man| I wrestled at the Whitsun fair four years running and won three. The fourth was a Skarn man. I've never minded it. He bought the ale.
old,hi| I've lived under four kings and you're the first I'd have had in to supper.
old,lo| I've seen kings go wrong before, Your Grace. It starts with not coming down the hill. You've come down. So there's hope of you.
old,eve| I'll sit till the lamp's lit, and then I'll go in. At my age you like to see one more day properly out.

# ---------------- tempers ----------------
t:merry| You've to laugh, Your Grace. I tried the other thing all through one February. It didn't shift a single cloud.
t:merry| My wife says I'd whistle at my own hanging. I said only if it was a decent turnout.
t:merry,market| Market day! All this noise and half of it's lies. I love it. I do. I'd come if I'd nothing to sell.
t:merry,inn| Sit down, Your Grace! No? Stand, then, and I'll tell it standing. It's about a bishop and a pig. You'll want to sit by the end.
t:dour| They say things are looking up. Things look up just before they fall on you.
t:dour| I'll believe a good harvest when it's in the barn. And then I'll wait to see about the rats.
t:dour,hi| You've done well enough, Your Grace. I say it before it turns. Things turn.
t:dour,inn| I'm not drinking to anything. I'm only drinking.
t:pious| I lit a candle for the realm, Your Grace. A ha'penny one. I'd have lit the penny one, but I'm not sure of the realm yet.
t:pious| The Lord sees everything, Your Grace. I've always found it a comfort. My neighbour finds it less of one.
t:pious,sun| I've been to both services. My knees are a martyrdom. I'm offering them up.
t:pious,lo| It's not for me to judge a king, Your Grace. There's One who does. I only mention Him.
t:shrewd| Everything's got a price, Your Grace. The trick's to find out whether it's the one on the ticket.
t:shrewd| I watch what a man does with his change. You count yours, and then you don't put it away at once. That's a careful man who's not mean. It's uncommon.
t:shrewd,market| Don't buy before noon, Your Grace. By two, everything on this market's a farthing cheaper, and the fish is tuppence.
t:shrewd,hi| I'd lend you money, Your Grace. I'd lend it at a low rate, and I'd sleep. I can say that of no one else in this kingdom.
t:timid| I don't like a crowd, Your Grace. Nor an empty street. I'm best with about four people, if they're sitting down.
t:timid| My wife says speak up. I am speaking up. This is the top of it.
t:timid,knights| Oh. There's... there's a great many swords, Your Grace. I'll just stand here by the wall. I'm very fond of this wall.
t:timid,hi| You've a kind face, Your Grace. I'd not have dared say it to the last one. I've barely dared say it to you.
t:blunt| That ruling of yours. I thought it was wrong. I've changed my mind since. I thought you ought to hear both halves of that.
t:blunt| You're shorter than the coin makes out.
t:blunt| I pay my tax and I say what I think. One of them's a duty. I'll let you guess which I enjoy.
t:blunt,lo| I'll tell you what nobody else will, Your Grace. You've lost this town a little. You can have it back. But you'll have to come and fetch it.
t:gossip| I'm not one to talk, Your Grace. But the goldsmith's been seen twice at the chandler's stall, buying candles. A goldsmith works by daylight. A man doesn't buy candles twice by chance.
t:gossip| You didn't hear this from me. In fact you didn't hear it. But the saddler's wife has a new ring, and the goldsmith swears he never made it.
t:gossip| I know what you had for breakfast, Your Grace. The whole town does. The castle egg-woman's my cousin.
t:gossip,hi| They say only good things of you, Your Grace. It's very dull. I've had to go back to talking about the miller.
t:gossip,at:well| You've come to the right place. There's nothing happens in this town that the well doesn't know by ten.
t:dreamy| I wonder what the river thinks of us. All this fuss on its banks, and it only wants the sea.
t:dreamy| I had a dream you came to our house, Your Grace, and admired the dresser. Now here you are. We've not got a dresser. That's the only thing out.
t:dreamy,eve| The swifts are screaming round the tower. They'll be gone by Michaelmas. I always mean to watch them leave, and one day they just have.
t:dreamy,night| Look at that moon, Your Grace. It's the same one over Drossen. I don't know why that surprises me. It does, though.

# ---------------- districts ----------------
a:market| I've lived on the square all my life. I've never needed to go anywhere. Everything comes past, sooner or later. Today it's a king.
a:market| The cross is where you're cried, where you're wed and where you're put in the stocks. Some have had all three in the one year.
a:market,market| You can't hear yourself think on a market day. I've stopped trying. I just shout what I had ready.
a:market,night| The square's a different place at night. You hear the old inn sign creak. The boar on it looks sorry. He always has.
a:smithrow| There's an oak on the Row older than the keep. We hold the Row's meetings under it. It's never voted, but it's never been wrong.
a:smithrow| Smiths, carpenters, weavers, a cobbler. There's nothing a body needs that isn't made in this street. Bar sense.
a:smithrow,f:realm_unruly| The stocks on the Row are full again. I walk the children round the other way. They'd throw things. I'd not have them learn to like it.
a:mill| Mill Lane floods every spring. We put the hens upstairs. It's been so since my grandmother. The hens are used to it.
a:mill| The tithe barn's the biggest roof in the town. When I was small I thought it was where God kept things.
a:mill,dawn| You'll hear the wheel start in a minute. There. That's the lane's cock-crow.
a:highst| It's the High Street. We've the Guildhall, the apothecary and a draper with glass in his window. We try not to be proud. We don't try hard.
a:highst| The Packhorse has the carriers and the Regret has the town. You'll not find a High Street man in the Regret. Not before dark.
a:highst,night| It's a respectable street after nine, Your Grace. You can hear every door being bolted, one after another, like a psalm.
a:quay| It's all rope and tar and argument down here. We're the only part of the town that looks outward. The rest of them look up at the castle.
a:quay| The Eel Pot's never shut in forty years. The door won't close. It swelled in the wet year, and the landlord took it as a sign.
a:quay,dawn| The mist comes off the river and you can't see the far bank. The boatmen like it. They say it's the river keeping something back for itself.
a:church| The back lanes are poor, Your Grace. We know it. But there's not a doorstep here that isn't scrubbed.
a:church| You can hear All Hallows bell from every bed in this lane. You'd think we'd hate it. We set our whole lives by it.
a:church,sun| Sunday in the back lanes. Everybody's got their one good thing on. You'll see a great many good hats and some very odd boots.
a:green| We're the edge of the town, on the Green. The last light, and the first weather.
a:green| They shoot at the butts Sundays after church. It's the law. Most of them couldn't hit the church. But it's the law.
a:green,market| The Green's all carts on a market day. The sheep get put in the pound, and sulk.

# ---------------- hours, places, company ----------------
dawn| You're about early, Your Grace. So's the baker, the milk girl and me. It's a small club.
noon| It's the noon bell. Half the town's at its dinner. You'll get more sense out of the other half after they've had theirs.
aft| It's the slow of the day, Your Grace. Even the dogs are lying down.
night| It's late for a king to be down the hill. Go careful on the cobbles by the cross. There's one that rocks.
sun| It's Sunday. I've my good coat on, and nothing to do in it but be seen.
market| Market day. There's twice the town in half the space, and every one of them's in front of me.
knights| You've brought your knights. We'll be on our best manners, then. It's a strain. Don't stop long.
knights,hi| The four of them behind you. They look at the roofs, not at us. I like that. It's the roofs want watching.
alone,hi| No guard, Your Grace? In this town you've no need of one. There'd be forty of us on anybody who tried it.
alone,lo| You've come down alone. That's brave or it's foolish. I'm not saying which it is this week.
brose| That's your chamberlain, with the ledger. Good day, Master Thistlewood. He knows what my roof cost, Your Grace, and I never told him.
at:well| The rope's new. The bucket's old. The water's older than the keep. It's the only thing in town nobody's ever taxed.
at:well,fem| We were only saying, Your Grace... well. We weren't saying anything. We'd finished.
at:market,market| Stand there a minute, Your Grace. Just by my stall. No, you needn't buy. Only let them see you standing there.
at:church| I was saying one for my mother. You may as well have the end of it. There. You're prayed for.
at:smithy| Mind the horse, Your Grace. He's being shod and he's got opinions on it.
at:quay| Watch the edge. The river's had two men and a goat this year. It gave back the goat.
at:green| I'm only watching the archers. That lad's hit the same sheep twice. He's not aiming at the sheep.
inn| Will you take a cup, Your Grace? I'll stand it. I want to be able to say that I stood the king a drink and he let me.
inn,eve| It's the same faces every night. We've said everything we've got to say to each other. That's the comfort of it.
inn,hi| To the king! ...Oh. You're here. Well, it stands. To you, then. It feels odd, to your face.
drunk| Your Grace! I'd bow, but I'd not get back up. Take it as bowed.
drunk| I've a thing to tell you about the tax. It was very clear. Wait. No. It's gone. It'll come back when you have.
drunk,hi| You're a GOOD king. I've said it all night. Ask anybody. Ask him. No, he's asleep. Ask the dog.
work| I can talk and work, Your Grace. I'd sooner not stop. It goes cold, or it goes off, or it wanders away.
work,hi| I'll stop for you, Your Grace. I'd not have, for the last one. I'd have looked busy.
again| Back again, Your Grace? I've nothing new. I can say the old in a different order.
pester| Your Grace, I'm glad of the honour. I am. But I've said all I know twice, and my pot's been catching the whole while.
first,hi| Your Grace! Wait till I tell them at home. They'll say I made it up. Would you say something I couldn't have made up?
`);
