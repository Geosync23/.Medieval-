'use strict';
/* The household of Harrow Keep: service, chapel, garrison; and the pools every kind of person draws on
 * (what the whole castle is talking about, day by day).  Format as in talk_lines.js. */

Talk.say('Master Godwin Pike', `
Quite so, Your Grace.
Eleven candles were drawn on Tewsday, Your Grace. I mention it only for completeness.
The household runs, Your Grace. It runs because I walk behind it with a list.
Economy is not meanness, Your Grace. Meanness is economy practised by somebody one dislikes.
I was thought of for Chamberlain, once. Master Thistlewood has the keys people ask for. I have the ones that open things. I am content. Quite content.
act:kitchen| I am inspecting the kitchen, Your Grace. Mistress Brask is inspecting me. It is a standing arrangement.
act:accounts| Butter, Your Grace. Four pounds on Moonday. I have asked what became of it. I was told "dinner", as though that were an answer.
act:chair| I stand behind Your Grace's chair at dinner. From there one sees who takes two of anything.
act:cellar| Old Perrin and I count the wine together. Our totals differ by exactly what he makes sure of nightly.
pester| Your Grace has now interrupted the accounts four times. I shall enter it under Acts of the Crown.
starved| Your Grace missed a meal. It was prepared. It is therefore a waste, and I shall have to tell Mistress Brask, which is a second waste.
hi| The staff hall speaks well of Your Grace. I do not encourage it. I merely do not prevent it.
f:butter_pike| Butter is on chits, Your Grace, signed by me. Order has returned to the dairy. The kitchen is not speaking to me, which I count as a saving.
f:butter_brask| Butter is "a necessity", by Your Grace's ruling. I have ruled a new column for necessities. It is the widest in the book.
d=14,eve| I have had every lamp trimmed for the wounded, Your Grace. Without a chit. I shall raise one against myself in the morning.
d=25| A wedding in the kitchen, Your Grace, without notice, between two persons on my roll. I disapprove entirely. I have sent a ham.
grief| His rounds have been divided among nine of us, Your Grace. It appears that it takes nine.
grief| I have his keys: forty-one. I have found the use of two more. One remains. I propose to keep it on the ring as it is.
grief| I had every east window lit on the night, Your Grace. It is not an economy. I do not wish to discuss it.
`);
Talk.say('Mistress Hilde Brask', `
Three kings fed and none poisoned. I'd thank you to eat what's put before you and keep it that way.
Tell Master Pike the butter was eaten. That is what butter is FOR.
Three kings, Your Grace, and not one ever stayed for the pudding. I make it anyway. I've my pride.
A kitchen's the only honest room in a castle. Nobody in here pretends he isn't hungry.
You ate standing up in the market, I hear. Standing! I've chairs, Your Grace. I've nineteen chairs.
act:fires| Up at half past four, me and the fires. The bread doesn't care who's king. No offence meant.
act:cooking| Mind the pot, mind the cat, mind Tobin. Now, Your Grace, what is it?
act:roasting| That's for tonight and you're not to pick at it. ...One piece. Off the end. I didn't see.
act:arguing| Master Pike says chits. I say dinner. One of us feeds people, Your Grace, and it isn't the one with the pencil.
act:dinner| I eat last. That's how you know a cook's any good. If she'd eat it first, don't.
starved| You've not eaten. Don't tell me you have. I know every plate that leaves this kitchen and every one that comes back.
starved| Sit. No. SIT. There's broth. A king can be ruled by his cook for the length of one bowl.
hi| They like you below stairs, Your Grace. You say thank you for the water. The late king never noticed there was water.
f:realm_hungry| The stores are thin, Your Grace. I can make a pottage out of a promise, but not two days running.
f:goose_dinner| I cooked the goose as I was bid. I'll not say how I felt about it. The princess hasn't looked at me since.
d=2| I've broth on for the little princess, and I'll have it on till she drinks it. I've sent the pot boy to pray. He's no use for anything else today.
d=3| She took a whole bowl! And asked what was in it, and told me the word was "barley", not "barly". I've never been so glad to be corrected.
d5-7| There's Fen children at my kitchen door of a morning. I don't feed them. Something does. It's got my ladle.
d=17| Master Reed has been in my kitchen with a lens. A LENS. Three kings, Your Grace! I said to him, show me the one I poisoned.
d=22| Four hundred children, and I've fed every one of them twice. Master Pike never said a word about the butter. He carried the trays.
d=25| Marta's wed, in my kitchen, by my hearth, and nobody asked me, and I'd made the cake a week since. I'm not soft. I'd only noticed.
grief| I lay his place. Every dinner. Let anyone say a word to me about it. Let them try.
grief| He'd come down of a night for the heel of the loaf. Said it was for a count. There's a heel on the sill now. I can't seem to stop putting it out.
`);
Talk.say('Tobin', `
Mistress Brask says I'm to say the bill of fare slowly, Your Grace. Pottage. Bread. That's all I can do slowly.
I'm not to run in the hall, Your Grace. I was walking fast.
I chop, Your Grace. Onions, mostly. I'm not crying. Well, I am, but it's professional.
act:water| Forty buckets a day up from the well. I've named the well. I'll not say what.
act:serving| Left hand for the dish, right hand free, don't look at the king. Oh. Sorry, Your Grace.
hi| My mam asks what you're like. I say you eat your crusts. She says that's breeding, that is.
d=7| We cooked for the wall all night. I carried bread up to the gate and a man thanked me by my name. I never knew he had it.
d=25| I'm wed, Your Grace! To Marta! In the kitchen! Father Anselm did it between the soup and the roast. I'm told I should have asked somebody.
grief| Master Thistlewood knew I can't read the bill of fare, Your Grace. He drew me pictures. A little pig for pork. I've still got them.
`);
Talk.say('Marta', `
First baking's the best, Your Grace. I keep a loaf back. Don't tell her.
Flour's dear again. I only say what the miller says.
I've the bread to see to, Your Grace. Bread won't wait for a curtsey. There. That's the curtsey.
act:kneading| You've to hit it like you mean it and then leave it alone. Mistress Brask says that's men, too.
f:flour_fixed| Flour's the one price now, by your writ. The miller's face, Your Grace! Like a loaf that's dropped.
d=25| I'm Mistress Tobin now, Your Grace, since dinner. We didn't ask leave. We thought, with a war on, we'd ask forgiveness. It's quicker.
d25-27| I know what tomorrow might be, Your Grace. That's why we did it today. You'll understand that. You married in a hurry yourself, they say.
grief| He gave us a wedding present, Your Grace. A ledger. It's all ruled, with our names at the top and nothing owing. Tobin cried on it.
`);
Talk.say('Jess', `
I do the pots, Your Grace. All of them. There are more pots than people. I've counted.
Oh! Your Grace. I've gone and curtsied with a ladle.
I'm the scullion, Your Grace. It's the bottom, but you can see everything from it.
act:pots| That one's had pottage in it since the old king. We don't scour it. It's the flavour.
act:dice| I won a farthing off the herald, Your Grace. He announced it. Everyone knows now.
hi| I told my sister the king said good morning to me. She said which king. I said how many is there!
f:pot_scoured| They scoured the old pot, Your Grace. By the physician's order. The pottage tastes of nothing now. Mistress Brask wore black to it.
grief| He knew my name, Your Grace. The first day. Nobody learns the scullion's name. He wrote it in the book so it'd be kept.
`);
Talk.say('Old Perrin', `
The Aurenne red is sound, Your Grace. I make sure of it nightly.
Forty years of keys, Your Grace. I could find the hock in the dark. I often do.
Wine's like kings, Your Grace. You don't know what you've got for a few years. Early signs are fair.
act:tapping| First of the cask, Your Grace? It's my duty to taste it. I've never shirked.
act:pouring| I pour from the right and listen from the left. A butler hears a great deal he's too old to repeat. Mostly.
f:realm_thriving| The cellar's full, the casks are sound and nobody's watering anything. I've not seen the like since I had hair.
d=27| I've brought up the last of your grandfather's hock for tonight. I was saving it for a great day. I've decided not to wait and see which it is.
grief| Him and me shared a cup, most nights, by the casks. He drank about a thimble. I've poured his thimble, Your Grace. It's by the third rack. Leave it be.
`);
Talk.say('Alys Fenn', `
Six o'clock, Your Grace. Fair, with a wind.
Your clothes are laid out, Your Grace. And I had the bath house told, in case. Just in case.
There's mud on the good cloak again. I don't ask.
I've mended the good cloak twelve times, Your Grace. I don't ask. I only count.
You've one thing on backwards, Your Grace. No. The other thing.
act:waking| Six o'clock, Your Grace. Raining. Court at eight.
act:laying| The plain coat for the town, the good cloak for court. I've put them left and right so you can't get it wrong. You'll manage.
act:bath| Greta has the water hot. I told her you'd want it. You hadn't said. I told her anyway.
act:bed| Turned down, Your Grace, and the window on the latch. You sleep badly with it shut. You've never said. I've seen the blankets.
dirty| Bath, Your Grace. I'm not asking. I'm telling you the hour of it.
tired| You were up in the night. The candle's down two inches. I measure.
o:splendid| It hangs right. Stand up straighter and it'll hang better. There.
hooded| The grey hood's the one with no crest on the clasp, Your Grace. I took it off myself. Nobody'll know you. Mind the boots.
d=2| I've your riding things, Your Grace. I had them out before the physician finished speaking.
grief| Six o'clock, Your Grace. I've brought the plain coat. He always said the plain one, after a bad night. I didn't know who else to ask.
grief| I got your collar right the first time today. I wish I hadn't. He used to say it was my best yet, and yours.
`);
Talk.say('Dame Ottilie', `
The princess is reading. The prince is not. I leave Your Grace to guess which worries me more.
Princess Ada has a tooth coming, Your Grace. The whole north range knows it. She would like you to know it also.
She slept four hours together last night. I have had it entered in the nursery book as a feast day.
I keep the nursery book, Your Grace. Every feed, every tooth, every fall. It is the only chronicle in this castle with no lies in it.
act:cradle| Hush, Your Grace. She is nearly off. If you wake her I shall hand her to you, crown or no crown.
act:lessons| The prince has been at one psalm since Michaelmas. I believe he means to outlive it.
d=2| A hundred and four of the pulse, Your Grace, and rising. I have written the hour. I shall not leave her, and neither shall the Queen.
d=14| I carried the baby down to the undercroft myself. She slept through the first stone. I have entered it. Nobody will believe the book.
d=23| I depose as follows, Your Grace. At the tenth hour the Princess Ada looked at Master Thistlewood and said "Bo". Clearly. I witnessed it, and have signed.
grief| She slept through the bells, Your Grace. All of them. I have entered it as a feast day. I could not think what else to do with today.
`);
Talk.say('Nan Rudd', `
Mind the wet floor, Your Grace. And the dry one, I've only just done it.
The princess leaves books in the beds. I make the beds round them now.
Thirty-one beds, Your Grace, and I know who sleeps well in which. It's all in how the blankets go.
act:lamps| First lamp's lit by half past five. A house with its lamps lit feels looked after. That's my whole trade, really.
d=14| I swept up glass in the nursery, Your Grace. I swept it three times. I'd have swept it till dawn if Dame Ottilie hadn't took the broom.
grief| I went to do his room, Your Grace. It was done. Bed made, like a soldier's. There was nothing for me to do in it. I stood there a good while.
`);
Talk.say('Bess', `
Linen's on the line, Your Grace, if it doesn't rain. It'll rain.
There was pond in your good hose again, Your Grace. I don't ask. Alys says not to ask.
You can tell a house by its washing, Your Grace. This one's honest. Worn at the elbows, clean at the collar.
act:gossip| We weren't talking about you, Your Grace. ...We were. It was nice. Mostly.
d=22| I've washed four hundred little shifts, Your Grace. Some had numbers sewn in the neck. I unpicked every one. Clary did the names in red.
grief| His cuffs, Your Grace. Ink, every week. I scolded him for it every week. I've a pair here I can't bring myself to put in the copper.
`);
Talk.say('Clary', `
I swept the council chamber, Your Grace. They'd left a whole kingdom on the table. I dusted round it.
Bess says it'll rain. Bess always says it'll rain.
I spin, Your Grace, of an afternoon. It's the one job where you can think and nobody can tell.
d=18| I dusted the map table, Your Grace. Saltmere's come off the grey side. I didn't move it, it was moved. I only noticed.
d=22| I sewed their names into their collars, Your Grace. In red. One girl kept touching hers, like a thing that might fly off.
grief| He'd ask after my mother's leg, Your Grace. Every Moonday. I've to tell her who's not asking any more, and I can't find the words.
`);
Talk.say('Wilf', `
Master Pike says I'm not to run, Your Grace. I'm only quick.
I carried the red box all the way up the tower once, and you were in the bath house.
...Your Grace. Sorry. I was told not to be noticed. I'm usually better at it.
act:messages| It's four hundred and twelve steps from the hall to the tower, Your Grace. ...I didn't count. I just know.
act:errand| Master Thistlewood sent me with a sum for Ser Humphrey. I didn't look at it. ...It was wrong in the third line. I didn't look.
d6-12| Master Thistlewood leaves sums about, Your Grace. On windowsills. I don't do them. They just get done.
grief| If you please, Your Grace: the green ledger says the red box comes after court. I've brought it. I'm sorry it's me.
grief| I counted the lamps, Your Grace. He did it every night. There are sixty-two. I didn't know there were sixty-two.
grief| He left a note in the front of the ledger. It says, "Wilf: you can add. Stop hiding it." I've stopped, Your Grace.
grief| He wrote down what I'm to say every day until Michaelmas. Some of them have jokes in. He's marked where.
grief,night| It's past ten, Your Grace. The book says I'm to tell you to go to bed, and that you won't, and that I'm to tell you again.
`);
Talk.say('Col', `
I know the whole bill of fare by heart, Your Grace. Do you want it? It's mostly mutton.
Wilf gets the box. I get the dishes. It isn't fair, but it's nearer the kitchen.
I'm going to be a herald, Your Grace. I've the voice. Master Tuck says I've too much of it.
act:dishes| If you carry it level and don't think about it, it stays on. The thinking's what does it.
d=10| Ser Isolde rode with one hand! I was holding the lances, Your Grace. I nearly gave her two.
grief| Wilf's got the ledger now. He doesn't talk, Your Grace, he never did. But he sleeps with it. I've said I'll carry the box, till he can.
`);
Talk.say('Rowan Tuck', `
OYEZ. Forgive me, Your Grace. It is hard to stop once one has begun.
I announced a goose, Your Grace. With full ceremony. One has one's standards.
A herald is a man who says aloud what everybody can already see. It is harder than it sounds. I have dropped the staff twice.
act:announcing| HIS GRACE, EDRIC, THIRD OF THAT NAME. ...I know you are already here, Your Grace. It is for the others.
act:practising| "Thane Brannoc of the Skarn." "Thane BRANnoc." It is where the weight falls, Your Grace. Get it wrong and there is a war.
act:voice| I am resting it, Your Grace. Honey, and no shouting before noon. It is in my articles.
d=19| I announced the Queen of Aurenne with all her styles, Your Grace. There are thirty-one. She stopped me at nineteen and said the rest were implied.
d=26| I announced the King of Drossen in my own king's hall. I did it correctly. I have never wished so much to mumble.
grief| I am to cry his name at the Honours, Your Grace. "Ambrose Thistlewood, Chamberlain." I have practised it since dawn. It will not come out at the proper pitch.
`);
Talk.say('Pip', `
Nuncle! A king walks into a great hall. That's all of it. They laugh at anything if you're the fool.
I've a new song about the treasurer. It has nine verses and one bean.
A king is a man everybody agrees with until he has left the room. I, on the other hand, am paid.
I'm the only one allowed to tell you the truth, nuncle, and I overdo it. Stop me if I'm ever tactful. It'll mean I'm ill.
act:composing| What rhymes with "Drossen"? Nothing good. That's the whole trouble with them.
act:juggling| Three balls, nuncle: commons, lords and church. Watch. ...That one was the lords. It always is.
act:singing| I'm singing the sad one tonight. They cry, and then they tip. Grief's a living, nuncle.
lo| They're not laughing at my king jokes, nuncle. That's bad. When they like you they laugh. When they don't, they look at the door.
hi| I've had to drop three jests about you, nuncle. The hall's gone fond. You're ruining my trade.
m:stern| Edric the Stern, they say. I do you with a poker down my back. It gets a laugh. A careful one.
dirty| Nuncle, you smell like the truth. Nobody wants to stand near it.
d=2| No songs today, nuncle. I sat on the nursery stair and did the quiet tricks, in case she could see through the door. I don't know that she could.
d=27| No jests tonight, nuncle. I've looked, and there aren't any. I'll have one for you after. I promise it. A good one.
grief| I've no jest, nuncle. I had one. He'd have said to eat first. So eat first.
grief| He laughed at the bad ones. That's how you know a kind man. Anyone laughs at the good ones.
`);
Talk.say('Brother Tam Oswin', `
The princess has borrowed the treaty rolls again. All of them. She returns them corrected.
A library is a room full of people who cannot interrupt. I find it restful after the children.
I copy, Your Grace. A page a day. At that rate I shall finish the Chronicle shortly after it has stopped being true.
act:teaching| The prince has drawn a horse in the psalter. It is, I must own, a spirited horse.
d=11| The princess asked me which hymn is number four hundred and twelve. There are two hundred and six. I said she had miscounted. She does not miscount.
grief| I am writing him into the Chronicle, Your Grace. The princess is dictating. She has stopped me twice to say it is not exact enough.
`);
Talk.say('Joss Harrow', `
Roses want cutting back hard, Your Grace. So do most things.
The maze has been here longer than the kingdom. I only keep it honest.
I don't hold with hurry, Your Grace. Nothing I look after can be hurried, and it's rubbed off.
act:hives| Bees don't know there's a king, Your Grace. They've a queen. It's a tidy arrangement. I say no more.
d=22| There's four hundred children in my garden, Your Grace. They've trod the lavender flat. I've never seen it look better.
grief| I've put rosemary by the hall door. He'd pick a sprig for his buttonhole and say he was only checking the stock.
`);
Talk.say('Edda', `
The pond had a boot in it this morning, Your Grace. A good one. I've put it by.
Apples are early. That means a hard winter, or it means nothing. Joss says nothing.
I've dirt under every nail, Your Grace, and I'd not swap with a duchess.
d=22| A little lad asked me if he was allowed to touch the apples. Allowed! I filled his shirt, Your Grace.
grief| Master Thistlewood counted my apples once, for the stores. Then he ate one and put it in the book. "One, tested."
`);
Talk.say('Mun', `
I dig, Your Grace. Joss says where.
Found a coin in the orchard with a king on it nobody knows. I put it back. Seemed his.
I'm not much for talk, Your Grace. The ground doesn't need it.
d=8| I dug, Your Grace. Down by the chapel. Eleven. Joss didn't have to say where.
grief| I'd dig for him, Your Grace. If it's wanted. I'd do it right.
`);
Talk.say('Hale Garrick', `
Good steel wants good charcoal, Your Grace, and good charcoal wants paying for.
Bring me whatever you break out there. I like to see how.
Iron's honest. Hit it right and it does what you meant. I can't say that of much else in a castle.
act:anvil| Mind the sparks, Your Grace. They've no respect.
d=6| Forty spearheads by morning. I'll not sleep. Tell the cook I'll want feeding at the forge.
d22-24| They brought me a branding iron out of that house in Fenwick. Three strokes and a bar. You said make something useful of it. I've made it a ladle, Your Grace. For the children's broth.
grief| I'm making the ferrule for the standard. The staff's got his hand-marks in it. I'll not sand them out.
`);
Talk.say('Dunstan Reeve', `
Say the word and they're at the gate, Your Grace. Saddled before you've finished saying it.
The grey's lame and sulking. The bay is only sulking.
A horse knows what you are before you've sat him. It's why the nobility are so often thrown.
d=2| The bay, Your Grace, he's the fastest over bad ground. He's saddled. I had him out when I heard the physician on the stair.
d=12| The stable's burnt at the one end, Your Grace, and not a horse lost. Young Kit went in for the grey. I'd have skinned him if he weren't a hero.
grief| They brought him home beside the wagon mule, Your Grace. I've the mule in the best stall. He'd have laughed himself sick at that.
`);
Talk.say('Kit', `
I'm to muck out before I talk, Your Grace. Dunstan's rule.
The black one bites, Your Grace. Not you. He knows.
I talk to them, Your Grace. The horses. They've heard worse sense from better men.
d12-14| I only went in for the grey, Your Grace. He was screaming. You can't leave a thing screaming. Anybody would've.
grief| Master Thistlewood gave me a penny for every horse I could name, Your Grace. I named all thirty. He paid up and said I'd bankrupt the Crown.
`);
Talk.say('Rafe', `
Tack's clean, Your Grace. You could eat off it. Kit did, for a wager.
I greased the cart. It still squeaks. I think it likes to.
d12-14| It was my lantern, Your Grace. In the hay. I've not slept. I'd sooner you knew it from me.
grief| I greased the wagon that brought him home, Your Grace. It didn't squeak once. I made sure.
`);
Talk.say('Greta Voss', `
The water's hot whenever you are, Your Grace. I had a feeling.
A bath house keeps no secrets, Your Grace, and I keep all of them.
It's the wells, Your Grace. I've said so twenty years. Wash the hands, boil the linen, mind the wells. Nobody asks the bath-keeper.
act:boilers| Two hours to heat it proper. A king can command an army. He can't command a boiler.
dirty| Your Grace. In. Now. I've had cavalry come through that door cleaner.
d=2| It's the well by the tannery, Your Grace. The fever. Three in Tanners' Row last week and now the princess. I'll say it till somebody writes it down.
f:realm_fever| Fever in the town, and it's the wells, and I'd give a year's wages to be wrong. Boil it, Your Grace. Tell them to boil it.
d=8| I boiled every bandage the physician used, Your Grace. He didn't ask. He's stopped not asking, I'll say that for him.
grief| He had a register started in my name, Your Grace. "Voss, on Wells." So it'd be written down. Twenty years, and it took a storeman to ask.
`);
Talk.say('Brother Luke', `
We sing the hours, Your Grace. The founder likes to be kept informed.
Peace, Your Grace. I am told it has lasted forty years. We have sung at it daily.
I have the low part, Your Grace. Brother Benet has the high. Between us there is a gap where a third brother used to be.
d=8| We sang for eleven, Your Grace. I had never sung that office for anyone I had seen walking about.
grief| We sing for him at every hour, Your Grace. He once told me we were a quarter-tone flat, and that he liked us that way.
`);
Talk.say('Brother Benet', `
I trim the tomb candles, Your Grace. The founder has not complained.
The princess corrected my Latin on Tewsday. She was right. I have confessed it.
d13-14| Master Thistlewood counted the chapel candles twice, Your Grace. I told him the founder is not wasteful. He said he was sure of it, and counted again.
grief| I have lit one for him by the tomb, Your Grace. One. Entered and accounted for. He would want that.
`);
Talk.say('Maud Kettle', `
Three cells, two guests, one key. I count them every hour, in that order.
A gaol's only a place where people wait, Your Grace. I try to see they wait warm.
I lend the blankets, Your Grace. They're not entered. Don't tell Master Pike. He'd want them back.
d5-12| The man in the third cell says nothing, Your Grace. He says it very carefully.
d13-20| I've the third cell in irons now. He thanked me for the blanket. A poacher doesn't say "much obliged" like that.
d=22| The Marshal's in the second cell. The one with the window. He asked for paper. I gave it. A man who's lost wants to write it down.
d>=29| I'm keeping the third cell empty, Your Grace. I've no reason I could put in a report. I'm keeping it empty.
grief| He'd come down and count my prisoners, Your Grace, and then ask them if they'd eaten. Both. In that order.
`);
Talk.say('Serjeant Hob Carter', `
Garrison's all present, Your Grace. Present and complaining, which is how you know they're well.
I've twelve men and three watches, Your Grace, and Ser Bryn. I'd take another twelve before I'd take another Ser Bryn. Don't say I said.
A serjeant's the hinge, Your Grace. Captains swing on us. Nobody oils us.
act:watch| Watch is set. Two at the gate, one on the wall, one in the court. I could say it in my sleep. I do, my wife tells me.
lo| Pay's late, Your Grace. I say it plain so the men don't have to say it sideways.
hi| The lads would stand anywhere you put them. I've seen garrisons. This one means it.
d=7,dawn| They'll hold, Your Grace. I've told them so, and they generally do as I say out of habit.
d=8| I've eleven empty hooks in the barracks, Your Grace. I've left the cloaks on them till Sunday. It's the custom. I've just made it the custom.
d=27| Every man's had his boots looked at, Your Grace. The chamberlain's orders. He looked at mine himself. Said they'd see me home.
grief| He'd know every man's boot size, Your Grace. Seven hundred men. He never stood in a line and he never left one short. That's a soldier. I'll fight anyone says different.
`);

/* ---- twelve men-at-arms ---- */
Talk.say('Adam Thorn', `
Thirty years on this gate, Your Grace. I've seen three kings ride through it. You're the first that nodded.
It's the knee. It tells me the weather. Rain by dusk, and a dry day Thunorsday.
I count the carts, Your Grace. Forty in, forty out. When it's forty in and thirty-nine out, I go and look.
d5-7| That weaver's here every dawn. Maren Dowe. I've took to opening the wicket early, so she's not waiting in the dark.
d=22| I counted the carts up the east road, Your Grace. Thirty-one. I've never been so glad to lose count. I kept stopping to look.
grief| He passed this gate every night on his rounds and said "All well, Adam?" Thirty years, and he's the one that asked.
`);
Talk.say('Gil Wainwright', `
My mother sells eggs in the market, Your Grace. She says you've an honest face. She's said it of two husbands, mind.
I'm to be wed at Michaelmas, Your Grace, if there's a Michaelmas. There usually is.
I talk too much on watch. Adam says so. I say what else is there to do on a gate?
d=7| I never stood a real wall before today, Your Grace. I thought I'd be sick. I was. Then I was all right.
grief| He'd promised to find me a ring, Your Grace. Said he knew a man. It came this morning, in a twist of ruled paper.
`);
Talk.say('Rafe Cotter', `
I'm a hill farmer's boy, Your Grace. I don't like heights. They've put me on the wall. That's the army.
I miss the sheep, Your Grace. They're stupid, but they're restful.
From up here you can see my father's farm, Your Grace. Just. If you know which smoke.
d=14| The stone went under me, Your Grace. The whole wall shook like a wet dog. I held on to it. It's still there, so I must have helped.
grief| He asked after the lambing, Your Grace. In a war. He remembered we'd had twins off the black ewe.
`);
Talk.say('Hugh Fenner', `
I'm Fen-born, Your Grace. Reedmere. It's Drossen's now. I don't say much. There's a deal I'd say if I started.
My sister's still over there. She'd two little ones, last I heard. Last I heard was a while since.
d3-6| Them at the gate with the marks on their hands, Your Grace. I know two of them. I went to school with one. He didn't know me in the tabard.
d=15| You said we march. I've waited three years to hear a king say it, Your Grace. I never thought it'd be said quiet.
d=22| My sister's two were on the ninth cart, Your Grace. Both. I'm sorry. I'll be fit for watch in a minute.
grief| He wrote my sister's children's names down, Your Grace. Large. He asked me how to spell Reedmere, so it'd be right.
`);
Talk.say('Oswin Pell', `
Yes, Your Grace. That Pell. He's my uncle. I didn't choose him.
I get it in the barracks. "Come to count us, Pell?" I've stopped answering.
d9-12| They're saying my uncle bought children out with the tax money. Forty-one. I got stood a drink last night, Your Grace. On his name. I didn't know what to do with it.
d>=23| My uncle writes the wards' names on cards now. Large, so the little ones can read their own. He's got a nice hand. I never knew that either.
grief| My uncle and the chamberlain used to argue sums, Your Grace. For pleasure. My uncle's not been out of his room.
`);
Talk.say('Tom Hackett', `
I owe Jon Sutter fourpence, Your Grace, and Bran a shilling, and I'd thank you not to mention you saw me.
Fancy a wager, Your Grace? No? Wise. I'd only lose, and then I'd owe a king.
I'm lucky, Your Grace. Not at dice. In general. I'm still here, aren't I?
d=10| I'd a shilling on Ser Isolde at the tourney. First wager I ever won. I'm told she rode one-handed. I couldn't look.
grief| He paid my debts, Your Grace. All of them. Said he couldn't abide a discrepancy in the barracks. I've not rolled a die since. Three days. It's a record.
`);
Talk.say('Jon Sutter', `
I say the psalms on watch, Your Grace. Under my breath. It keeps the time better than a glass.
I'd be a brother, Your Grace, if I'd the Latin. I've the knees for it.
God keep you, Your Grace. I ask Him every watch. It's only manners.
d=8| I said the office for them on the wall, Your Grace. Wrong, I expect. I don't think He minds grammar.
grief| I've prayed for the chamberlain every watch, Your Grace. I keep catching myself praying for his health. I've not the heart to correct it.
`);
Talk.say('Edd Marsh', `
I'm seventeen, Your Grace! Nearly. I'm the youngest on the roll.
Is it true you held a bridge alone for an hour? Ser Bryn says it was ten minutes and you'd help. I like the hour.
Ser Isolde nodded at me on Tewsday, Your Grace. I've thought of little else.
d=7| I didn't run, Your Grace. I wanted to. Serjeant says that's the whole of it, the not doing it.
grief| He looked at my boots before the march, Your Grace. Said they'd see me home. They did. I keep thinking he should've looked at his own.
`);
Talk.say('Will Garth', `
Night watch, Your Grace. I get the stars. The day lot only get the weather.
I make verses on the wall. They don't scan. Neither does the wall.
It's very quiet at four in the morning, Your Grace. You can hear the kingdom breathing. It snores a bit, by the mill.
night| There's a light in the nursery, Your Grace. There always is. I watch it, like a second moon.
grief| Every east window was lit, the night you came home. I was on the wall. Nobody gave the order. I've tried to put it in a verse. It won't go.
`);
Talk.say('Ned Hallow', `
I'm a Hallow, Your Grace. Of the Hallows. A distant one. Nobody's ever asked how distant.
Night watch again. I'm not complaining. I'm observing, aloud.
The pottage was cold, the wind's in the east and my boots are another man's. Otherwise, Your Grace, all's well.
lo| I'll say what the others won't, Your Grace. They're not happy. I'm never happy, so you can trust me to know the difference.
hi| I've nothing to complain of, Your Grace. It's put me right off my watch.
grief| I complained about the boots to him once. He had me a new pair by dusk and a note: "Complaint entered. Now find another." I have. It's that he's dead.
`);
Talk.say('Bran Dyer', `
An owl called three times over the chapel, Your Grace. I say nothing. I only count owls.
Never start a watch on the left foot. I don't say it matters. I say I've never been killed.
There's a hare lives under the east wall. So long as she stays, we're all right. I leave her a crust.
d=26| Three drovers saw a white stag above the mill, Your Grace. Looking at the keep. The fourth says it was a goat. There's always a fourth.
grief| The hare's still under the wall, Your Grace. I thought she'd have gone. I don't know what to make of an omen that stays.
`);
Talk.say('Simm Carter', `
Is it near dinner, Your Grace? I only ask as a point of information.
The serjeant's my uncle. It gets me nothing but the late watch and the first shout.
I can tell what's for dinner from the wall, by the smoke. It's mutton. It's usually mutton.
starved| You look how I feel, Your Grace. There's a heel of bread in my helmet. It's yours.
grief| He'd leave a pie on the gate bench for the night watch, Your Grace. Never said. We knew. There was one tonight. I don't know who's doing it. I couldn't eat it.
`);

/* ================= pools: what the whole castle is saying ================= */
Talk.pool('house', `
asleep| Asleep. Even kings should let people sleep.
asleep| Fast asleep. It will keep until morning.
asleep| Asleep, and frowning at something in a dream.
asleep| Snoring, with great sincerity.
asleep,grief| Asleep at last. The lamp has been left burning.
hooded| ...Your Grace? I'd know that walk in a sack. I'll say nothing.
hooded| A hood, Your Grace. Very good. I've not seen you. I see a great deal I've not seen.
pass| Your Grace.
pass| Your Grace!
pass,hi| God keep you, Your Grace.
pass,hi,dawn| Good morrow, Your Grace!
pass,lo| ...Your Grace.
pass,night| Late, Your Grace.
pass,grief| Your Grace. I'm sorry.
pass,d=3| She's mending, Your Grace!
pass,d=22| They're home, Your Grace!
pass,d=2| God send she mends, Your Grace.
d=2| Nobody's raised a voice in the keep since dawn, Your Grace. Not even the herald. We're all listening at the one door.
d=2| The little princess. She corrected my grammar on Sunday. I'd give a month's wages to have her do it again.
d=3| The fever's broke! Mistress Brask rang a ladle on the big pot. It's the nearest thing we had to a bell.
d=3| You rode to the moor and back before the noon bell. There's not a soul below stairs wouldn't have held your horse.
d3-4| A Drossen envoy, in our hall. Everything on him was the same grey, Your Grace. Even his smile.
d4-5| There's people at the east gate with a mark on their hands. Three strokes and a bar. Like you'd mark a sack.
d5-6| That weaver stands at the gate every dawn. She doesn't beg. She just stands. It's worse.
d=6| The clans are coming down, they say. The smithy's been going since midnight. You can hear it in your teeth.
d=7,dawn| God keep you today, Your Grace. We'll have the fires in and the water hot. Come back and use them.
d=8| Eleven. There's not been a soldier buried out of this keep since my grandmother was in service.
d=8| We held, Your Grace. They went home up the hill. I heard some of them looked glad to go.
d8-9| The thane walked down alone, with a green branch. Nobody on the wall said a word. You don't, at a thing like that.
d9-10| Forty-one children bought out with the tax money! And we've all been spitting when Pell passed. I'll have to stop. It'll take practice.
d=10| The tourney! Ser Isolde one-handed, and Ser Wat like a barn that's learned to trot.
d12-13| Ser Corwin burned two engines on the river and came home with nothing to say. That's how we know it was bad.
d=13| The Queen says the children stay. All of them. I'd follow that woman through a wall.
d=14,dawn| They've engines. We've a wall, and you on it. I know which I'd bet on, Your Grace.
d=15| A stone under the nursery. Under the NURSERY. There's nobody in this house now who wants peace with them.
d=15| We held, at a cost. Nineteen. The games hall's full of wounded and the physician hasn't sat down.
d=15| You said we march. The whole hall heard it. Nobody cheered. I think that's how you know it's right.
d16-17| The old chancellor offered his seal, and you wouldn't have it. He's been walking taller. Slower, but taller.
d=17| The prince rode out! He came back and told the story to every servant in turn. I've had it twice. It's grown.
d17-18| They took the old clan standard down from the hall and gave it back. There's a pale square on the wall. I like it better.
d=18| Lady Crowe had a number once. On her hand, under the glove. Six years I've carried her letters and thought her proud.
d18-19| Saltmere's left the League. The Duchess came herself, in sea-boots under a good gown. She tipped the grooms in foreign silver.
d=19| The Queen of Aurenne is come, with forty lances she calls luggage. She's had the fire built up twice and the princess sent for three times.
d=20| A man in the nursery wing, with a knife. He never got to the second door. I'll not sleep tonight. None of us will.
d=20,eve| Fenwick tomorrow. We've packed bread for four hundred extra mouths, coming back. Mistress Brask said to. She said, plan for it.
d=21| The Host's gone over the border. First time in forty years. The keep's too quiet. You can hear the clock.
d=22| The carts came home! Children, Your Grace, cartloads, and the whole town at the gate, and nobody could speak.
d=22| The chamberlain asked every one of them their name. Four hundred. I held the ink. He never hurried one.
d22-23| The thane's two boys went back up the hill to him. He didn't run to them. He stood. But you should have seen his hands.
d=23| The weaver's two are found. Tib and Annot. She's stopped standing at the gate. I looked for her this morning, from habit, and then I remembered.
d=23| The baby's said her first word, and it was "Bo". For the chamberlain! He's been useless all day. He ruled a page crooked.
d23-24| Ser Humphrey's founding a house for the bought children. Out of his own purse. I'd have laid money he hadn't one.
d=24| The prince stood up to a boar and did as he was told. Like his father. Not like his uncle, God rest him.
d=25| A wedding in the kitchen! Tobin and Marta, between the soup and the roast. The steward's furious. He sent a ham.
d=26| The King of Drossen ate at our table. He took a crust out of the baby's hand, Your Grace. To look at it. I've never heard a hall go so quiet.
d=26| A white stag's been seen above the mill, looking at the keep. Or a goat. I've decided on the stag.
d=27| The Skarn are with us, and Saltmere, and Aurenne. Three banners I never thought to see under ours.
d=27,eve| It's the long eve. Everybody's in the hall. Nobody wants to be the first to go up.
d=28| The Host is at the gate of Drossen today. We've lit the lamps early. I don't know why. It felt like a thing to do.
m:kind| They call you the Kind below stairs, Your Grace. We said it first. The town only copied.
m:stern| Edric the Stern, they say. Well. A house wants a firm roof.
m:fair| Edric the Fair, the staff hall has it. We don't mean your looks, Your Grace. Though they'll do.
starved| Begging pardon, Your Grace, you've not eaten. Mistress Brask has us all told to say so if we see you.
dirty| Begging your pardon, Your Grace, the bath house is that way. I only mention where it is.
f:realm_hungry| The bread's short in the town, Your Grace. My mother's queuing by five. She says nobody's blaming you. Yet, she says.
f:realm_thriving| The town's doing well, Your Grace. My brother's bought a second pig. A second pig! That's your doing, he says.
f:realm_fever| There's fever down the hill. My sister's street. Greta Voss says it's the wells, and for once somebody's listening.
f:realm_lawless| There's thieving in the back lanes again, Your Grace. My aunt's had her washing took. Off the line! In daylight!
f:wat_home| Agnes Thorne's boy is home from the Host. You sent him. She's lit a candle for you, and she's not a woman who lights candles.
f:widow_silent| The widow Thorne stands in the hall every court day, Your Grace. She never says a thing. We set a cup of water by her. It's all we know to do.
f:goose_held| There's a goose in the castle, Your Grace. In evidence. We've named her Lady Margery. She's bitten the serjeant twice. We're very fond.
f:weir_low| Fish is cheap and bread's a farthing up. That's the weir, that is. We're eating fish, and the miller's eating his words.
f:weir_high| The miller's wife has a new gown. The fishwives say they know what colour it is: river.
grief| He knew all our names, Your Grace. The first week. And our mothers' names. I don't know when he found the time.
grief| There were lights in every east window when you came home. Nobody told us to. We all just did it.
grief| His chair's by the fire still. Nobody's moved it. Nobody's going to.
grief| I keep hearing keys, Your Grace. In the passage. It's only Master Pike. It gives you a turn all the same.
grief| We won, they say. I keep having to be told.
grief,d=29| The baby's asking for him. "Bo." Looking all round the hall. I had to go and stand in the buttery.
grief,d=30| The Honours today. We've all a clean collar on. He'd have noticed if we hadn't, and said nothing, and left a collar on your bed.
grief,d=31| Wilf has the ledger. He rules tomorrow's page the night before, same as him. Same ruler.
`);

Talk.pool('servant', `
Bless you, Your Grace! Oh, I've gone and curtsied with the bucket.
We said in the staff hall, it's like having a real one again. A king. No offence to the late one.
Your Grace! I was just... I'll just finish this.
hi| You say thank you, Your Grace. For the water, and the fire. We've talked about it. We've decided we like it.
lo| Yes, Your Grace. No, Your Grace. Is that all, Your Grace.
hostile| I've work to do.
pester| Your Grace, I've all this to finish before the bell. Was there something?
brose| Master Thistlewood. Your Grace. ...He knows about the candle, Your Grace. He always knows. He's just being kind about it.
`);
Talk.pool('guard', `
Your Grace. All quiet. I'd tell you if it wasn't. I'd shout, in fact.
Twenty years a soldier, they say you were. It shows. You look at the walls first.
Nothing to report, Your Grace. I checked twice. Ser Bryn checks three times.
act:watch| On watch, Your Grace. Nothing's moved but a cat, and she had leave.
act:drill| Ser Bryn says we're "adequate", Your Grace. We've had it painted up in the barracks.
act:dinner| Mutton again, Your Grace. We'd miss it if it changed. Don't tell the cook that.
night| Cold watch, Your Grace. You'll know the kind. You've stood them.
lo| Pay's late again. Not that I said so.
hostile| I keep the watch. That's what I'm paid for. When I'm paid.
hi| Is it true you never sat to eat before your men had? Ser Bryn says so, and he doesn't say things.
pester| Your Grace, I'm meant to be watching the road. With respect, you're in front of it.
knights| Ser Bryn. Your Grace. ...I'd polished it, Captain. It's the light.
o:martial| That's a soldier's rig, Your Grace. Worn in, not worn for show. The lads notice.
d=6| We'll hold the gate, Your Grace. It's our gate. I've leaned on it every day for six years. I'm not having it took.
d=13| Engines, they say. I've never been thrown at by anything bigger than my wife's temper. We'll see.
d=20| Fenwick tomorrow. Over the border. My father never left the shire, and here's me invading.
d=27| The gate of Drossen. A thousand of his own. Well. We've been drilled by Ser Bryn. I'm not sure they've anything worse.
grief| A storeman caught the standard. It never touched the ground. I've been a soldier nine years and I couldn't have done it.
grief| We'd follow you anywhere, Your Grace. He'd have had the bread there before us.
`);
Talk.pool('knight', `
hooded| That hood fools nobody who has ever watched you draw a sword. Luckily, sire, that is only the four of us.
d=28,dawn| We are behind you, sire. As ordered. For as long as it suits us.
`);
Talk.pool('court', `
hooded| Your Grace is in disguise. I shall address the disguise, then. Good day, sir.
grief,d=29| Court will sit, Your Grace? Then it will sit. He would have had it sit.
`);
Talk.pool('monk', `
Peace, Your Grace.
The chapel is always open. It is also the warmest room before noon.
God keep Your Grace. He seems to be making a start.
lo| There is a psalm about kings, Your Grace. Several, in fact.
sun| Sunday, Your Grace. The one day the bell is not asking anybody for anything.
d=8| We have not sung the long office in forty years. We had to send to the library for the book.
`);
Talk.pool('noble', `
Your Grace honours us.
One hears the town is content. One hears it from the town, which is unusual.
We live in interesting days, Your Grace. I preferred the dull ones.
hi| A masterly judgment this morning, Your Grace. I have told everyone I advised it.
lo| Your Grace will forgive me; I am expected elsewhere.
lo| My cousin in Aurenne writes that their court is very well ordered.
d15-20| A march, Your Grace. My grandfather went on one. He spoke of nothing else for fifty years. I had hoped to be spared the gift.
d>=22| I saw the carts come in, Your Grace. I had a remark prepared about the cost. I find I have mislaid it.
grief| One did not know him. He was a servant. And yet I find the hall has a corner missing.
`);
