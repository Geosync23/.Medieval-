'use strict';
/* What Underwall says to itself, third tranche: the trades that share a wall, a pitch or a grudge, and the regulars
 * of each house.  Format as in talk_between.js; "job:x" is one exact trade, "j:x" a group of trades. */

Talk.talk('town', `
# ---------------- the bakery ----------------
@ job:baker > job:breadseller ; dawn/morn
How many left?
Six wheaten. Two dark.
It's not seven of the clock.
It's the smell, husband. You will bake with the door open.

@ job:breadseller > job:baker
The widow Thorne had no penny again.
And you gave her the loaf.
I gave her yesterday's.
We'd none of yesterday's.
Then I gave her today's and called it yesterday's.

@ job:bakerboy > job:breadseller
Why's the dark loaf cheaper?
It's rye.
But it's bigger.
That's so the poor get something for being poor, Odo. Don't tell the guild.

@ job:baker > job:bakerboy ; d4-6
Double batch.
For who?
The gate. Them from the Fen.
Who's paying?
Nobody's paying. Knead.

@ job:baker > job:miller ; d>=22
Your flour's better this week.
It's the same flour.
It's whiter.
I'm in a good temper. It gets in the stones.

# ---------------- the Boar's Regret ----------------
@ job:innkeeper > job:barmaid
Who's on the slate?
Everyone.
Who's on it WORST?
The crier. He says he's paid in news.
Tell him news is a ha'penny a pint, same as ale.

@ job:alewife > job:innkeeper ; eve/night
You watered the small ale.
I did not.
It's thin.
It's SMALL. That's what small is.

@ job:potboy > job:barmaid
The minstrel's asked for his supper on account.
On account of what?
On account of he's no money.
Tell him to sing for it.
He says he'd rather go hungry than do the goose song again.

@ job:minstrel > job:innkeeper ; d>=3
I've a new verse. On the King's ride to the moor.
Is it long?
Forty lines.
You've a house that can hold its breath for twelve. Cut it.

@ job:innkeeper > job:alewife ; hooded
Don't look. By the fire. In the hood.
Is it?
It is.
What do we do?
Nothing. He's come to be nobody. Pour him the good barrel and charge him for the bad.

@ job:barmaid > job:potboy ; pre
The gentleman with the book's in.
Small ale?
One. He'll nurse it two hours.
And tip?
As if he'd had six. Don't ask him who he is. We've all agreed not to know.

@ job:innkeeper > job:barmaid ; grief
Turn that cup down. On the bar. By the stool.
Whose is it?
The gentleman with the book's.
Is he coming?
No. Turn it down anyway.

@ job:alewife > job:minstrel ; grief
Not the goose song. Not tonight.
What, then?
Something slow.
I've a thing I've been making. It's not done.
Sing what there is.

# ---------------- the Packhorse ----------------
@ job:landlord > job:ostler
How many beasts in?
Nine. And a thing the carrier calls a horse.
What is it?
I'd say a grudge with legs.

@ job:landlord > job:cook
The Regret's doing a pie at tuppence.
Then we'll do one at tuppence.
We'll lose a farthing on each.
And he'll lose a ha'penny. I know what Yarrow pays for mutton.

@ job:player > job:landlord
We'll give them a king and a dragon tonight.
Which king?
A general sort of king.
Make him tall. And don't let him say anything about tax.

@ job:ostler > job:cook ; d>=10
Saltmere men in the yard.
Hired swords?
They've paid in advance.
Then they're not from round here. Count the spoons.

@ job:landlord > job:player ; d>=26,d<=28
No play tonight.
We've learned the lines!
Half the house marches tomorrow. Give them a song they know and let them go home early.

# ---------------- Smith Row ----------------
@ job:blacksmith > job:striker
Where's the heavy sledge?
Where you left it.
Where did I leave it?
On my foot, Father.

@ job:armourer > job:blacksmith
You sing at hinges.
I do.
You never sing at blades.
You make blades, Ivo. Do you sing?
...No.

@ job:striker > job:armourer ; d>=6,d<=27
How many spearheads?
Forty by morning.
We've iron for thirty.
Then the last ten are gate hinges. The King can have a gate after.

@ job:blacksmith > job:armourer ; d=29
I've let the fire go out.
You've never let it out.
I made the nails for the chamberlain's box. Thirty-two. That's the last of the war for me.
And tomorrow?
The almshouse gate. The one with leaves.

@ job:carpenter > job:cooper
A barrel's only a bucket that got ideas.
A table's only a door lying down.
...
Shall we call it level?
It's never level when you make it.

@ job:joiner > job:carpenter ; d>=8
Eleven boxes.
I know how many.
Do they want them plain?
The King's paying for oak. Plain oak. He said they're to be the same as he'd have.

@ job:cobbler > job:carter
Your near boot's through.
I've not the time.
You walk twenty mile a day behind a mule.
The mule doesn't complain of his.
The mule's got four. Sit down.

@ job:weaver > job:tailor
You've cut it on the cross.
It hangs better.
It wastes a hand's width.
It's the guildmaster's coat. He can waste a hand's width. He's three of them to spare.

@ job:dyer > job:seamstress
Whose is the purple?
Nobody's. I only wanted to see if I could.
Who can wear purple in Underwall?
Nobody. That's why it's still in the vat.

@ job:tailor > job:weaver ; d5-22
The Fen woman's at your second loom again.
I lent it.
She's faster than you.
She's better than me. I'm not too proud to watch.

@ job:seamstress > job:dyer ; grief
Black. All you have.
I've none left. The castle sent down for fifty-two bands.
Then grey.
I'll do it black. I'll boil the vat again tonight. Nobody's wearing grey for him.

# ---------------- the watch and the gates ----------------
@ job:watch > job:watch2
Anything?
A dog. A drunk. The dog was the more trouble.
Did you take him up?
The dog? He lives at the tanner's.

@ job:watch2 > job:watch3 ; night
Ten of the clock.
And all's well?
All's dark. I'll not swear to well.

@ job:gatekeeper > job:watch3 ; d>=4,d<=6
How many through from the Fen today?
Thirty.
Marked?
Every one. Right hand. I stopped looking. Then I made myself look.

@ job:nightwatch > job:watch ; dawn/morn
Your watch.
Anything?
The widow Thorne's light was on till two.
She's always a light on.
Not till two. Look in. Take a loaf; say it's from the baker.

@ job:tollkeeper > job:carter
Ha'penny a wheel.
It was a farthing.
That was before the bridge wanted mending.
It's wanted mending since my grandfather.
And now you're paying for it. That's progress.

@ job:gatekeeper > job:gatekeeper ; d=22
Carts on the Fen road.
How many?
I stopped at thirty.
Soldiers?
Children. Sat up on the bread sacks. Open it. Open both leaves.

@ job:watch > job:nightwatch ; f:realm_curfew
Bell's gone. Clear the green.
There's only old Godwin.
He's nowhere to go.
Then he's not out. He's "at home, under a hedge". Write it so.

# ---------------- church, almshouse and graves ----------------
@ job:rector > job:warden
How many at the almshouse?
Three bedesmen and a draught.
Is the draught entered?
It's had a bed longer than any of them.

@ job:bedesman > job:bedesman
I prayed for the King this morning.
We all did. It's in the rule.
I meant it, though.
...Aye. So did I. First time in three kings.

@ job:gravedigger > job:sexton
Frost's in the ground.
How deep?
A spade and a curse.
Don't curse in the yard.
I don't. I step outside the gate, I curse, and I come back in.

@ job:sexton > job:priest
The bell rope's fraying.
How long will it hold?
Till it doesn't, Father.
That is true of most things, Barnaby, and no help at all.

@ job:priest > job:rector
You preached forty minutes.
There was a great deal to say.
The baker fell asleep.
The baker rises at three. I count it as prayer.

@ job:gravedigger > job:rector ; d=29
Where's he to lie?
The meadow. With the eleven and the nineteen.
He wasn't a soldier.
The serjeant came down himself and paced it out. Between two of his. He said the man was never out of the line in his life.

@ job:warden > job:bedesman ; f:work_infirmary
They've put glass in the new infirmary.
Glass! For the sick?
The King said the sick have as much right to see out as anyone.
I've lived seventy years behind a shutter.
Then move your bed.

# ---------------- mill, fields and green ----------------
@ job:miller > job:millhand
Take a sixteenth.
It's the widow's sack.
...Take a thirty-second. And spill it back when she's not looking.

@ job:millhand > job:miller ; d>=12
Nobody's called you a thief this week.
I noticed.
Are you ill?
I gave true measure by mistake a fortnight since. It's ruined my name.

@ job:yeoman > job:ploughman ; d<=20
The strip by the hedge wants finishing.
I'll do it when I'm back.
From where?
I've put my name down. For the levy.
...Then it'll wait for you. I'll not let another hand touch it.

@ job:hayward > job:yeoman2
Your cows are in the common hay.
They are not.
I'm looking at them.
Then they're visiting.

@ job:shepherd2 > job:hayward ; d>=11
There's a white stag on the top pasture.
There's never.
Among the ewes. Bold as a bishop.
Did you tell the castle?
I told nobody. A thing like that, you see it and you keep your mouth shut and you feel lucky.

@ job:dairymaid > job:yeoman2 ; d>=5
That soldier was at the gate again.
The one who shouts?
He doesn't mean to. He told me. He was brought up next a mill.
What did he want?
To say good morning. They heard him in the church.

@ job:windmiller > job:hayward ; d6-28
I can see the Fen road from the cap.
And?
Nothing yet.
You'll tell us?
I'll set the sails in a cross. If you see a cross, get the stock in.

@ job:gingerbread > job:fieldhand
Who's the gilt one for?
The Prince. It's him on a horse.
It's got five legs.
One's the tail. Don't you go telling him it's a leg.

@ job:beekeeper > job:labourer
Don't flap.
It's ON me.
It's only looking. Flap, and it'll have an opinion.

@ job:beekeeper > job:henwife ; grief
I told the bees.
Told them what?
That the chamberlain's dead. You have to tell them, or they leave.
Did they mind?
They went quiet. The whole row. I've kept bees thirty years; I never heard them quiet.

# ---------------- quay ----------------
@ job:wharfinger > job:boatman
What's your lading?
Eels and a pilgrim.
Which pays better?
The eels. They don't argue the fare.

@ job:netmaker > job:ropemaker
You owe me forty fathom of twine.
You owe me for the last forty.
Then we're square.
We're never square. That's what keeps us civil.

@ job:eelwife > job:smoker
Your smoke's in my washing.
Your eels are in my smoke.
That's trade.
That's your shift smelling of kipper, Tiffany, and I'll not apologise for it.

@ job:fisher2 > job:boatman ; dawn/morn
River's up.
A hand?
Two. And brown.
Rain on the moor. The Harrow always tells on it a day late.

@ job:wharfinger > job:ropemaker ; d>=10,d<=17
Saltmere ships in the roads.
Whose side?
Whoever's paid.
And who's paid?
This week? Us. I'd coil nothing I couldn't cut quick.

@ job:boatman > job:wharfinger ; d>=18
The Saltmere's left the League.
Says who?
Says every sailor on the quay, drinking on the Duchess's coin.
Then it's true. A sailor never drinks to a rumour on his own money.

@ job:tanner > job:currier
You've a smell on you.
I'm a tanner.
A NEW smell.
...Soap. The wife's idea. Don't put it about.

@ job:tanhand > job:tanner ; f:work_conduit
Clean water at the conduit. Piped.
What's it to us?
They'll look at the river next. And they'll look at us.
Then we'll be looked at. I'd sooner be moved than cursed.

# ---------------- high street ----------------
@ job:goldsmith > job:chandler ; d<=20
Six candles.
You had six yesterday.
I work late.
Master Clutterbuck. You shut at four. The whole street sees your shutters.
...Seven candles.

@ job:chandler > job:goldsmith ; d>=21
You've not been in for candles.
I've enough candles to light the church.
Then what do you want?
To ask whether you'd walk to the green on Sunday. With me. In daylight. No candles at all.

@ job:goldsmith > job:candlemaker ; pre,d21-27
I've a ring to make. For a gate guard.
Can he pay?
The chamberlain's paid. Came down himself, in the plain coat. Said it was "a matter of stores".
A ring's stores?
He said a garrison marches on its heart. Then he looked embarrassed and asked for a receipt.

@ job:draper > job:saddler
You'll not sell much fine cloth in a war.
I'll sell black.
That's a cold thing to say.
It's a cold trade. I'd sooner sell ribbons. I've a chest of ribbons I can't shift.

@ job:guildmaster > job:scribe
Take a letter. To the castle.
In what style?
Humble.
How humble?
Humble enough to get the stall rents lowered. Not so humble he thinks we mean it.

@ job:scribe > job:apothecary
I write six love letters a week.
For whom?
For six men who all say the same thing.
What do they say?
"Tell her I'm no good at this." I've begun to just write that. It works better.

@ job:apothecary > job:herbalist
That's my receipt you're selling.
It's my grandmother's.
It's in Galen.
Then Galen had it off my grandmother.

@ job:pedlar > job:cheapjack
What's the stock?
Ribbons, needles, a saint's tooth.
Which saint?
Whichever's wanted. He'd a lot of teeth.

@ job:candlemaker > job:chandler ; d=13
Somebody's bought forty of the long whites. Cash.
For the castle?
For the chapel, the boy said.
The chapel has an order. It's never forty over.
I only sell them, Anne. I don't count where they burn.

@ job:saddler > job:draper ; d>=16
The Prince rode out.
On what?
Old Merrylegs. In my saddle.
Did it hold?
Through the market, straight as a nail. I stood at my door like a man with a son.

# ---------------- market ----------------
@ job:greengrocer > job:cheesemonger ; at:market
Your awning's over my pitch.
By a hand.
A hand's a turnip, Mistress. Every day. For eleven years.
I'll move it.
You'll never.
No. But I like to offer.

@ job:fishmonger > job:poulterer ; at:market
Fresh this morning!
The fish, or you?
The fish.
Pity. One of you ought to be.

@ job:butcher > job:butcherboy
What's the first rule of the block?
Sharp knife.
The second?
Count your fingers after.
And the third?
...Don't name the lambs.

@ job:pieman > job:poulterer ; at:market
What's in it? The pie.
Meat.
What sort?
The sort that's in pies.
Elric. I SOLD you the meat. I only want to hear you say it.

@ job:butcher > job:slaughterman ; d>=24,d<=26
The King's boar's come down.
The one that killed his brother's sort?
Bigger. They say he was in at the kill himself.
Who gets the head?
The almshouse gets the meat. He said the head could go to the Regret; it's their sign.

@ job:crier > job:scribe
What's "plenipotentiary"?
An envoy with leave to sign.
Can I say "big envoy"?
You can say what you like. You always have.

@ job:ratcatcher > job:mason
Your wall's hollow.
It's a hundred years old.
It's a hundred years of rats.
What'll you charge?
A penny a tail. I'll not charge for the wall. That's yours to cry over.

@ job:potter > job:thatcher
Rain tomorrow.
How d'you know?
The clay's sulking.
I've a roof half off.
Then I'd thatch quick, and not ask a pot's opinion twice.

@ job:woodcutter > job:charcoal
You've the Deepwood side.
I've always had it.
There's lights in it. Nights.
That's my stacks.
Further in than your stacks.
...Then I'd cut on the near side this month.

@ job:watercarrier > job:washer ; at:well
Mind the rope.
I've drawn at this well since I was six.
It's a new rope.
Then it wants to mind ME.

@ job:washer > job:washer2 ; at:well
Whose smalls are those?
The rector's.
They're darned.
By himself. Look at the stitches. Like a man burying something.

@ job:ragpicker > job:gongfarmer
I'd not have your trade.
I'd not have yours.
Mine's clean rags.
Mine's honest dirt. Everybody needs me, and nobody says good morning.
...Good morning.

@ job:beggar > job:beggar2
Good pitch?
The church door. They've just been told to be kind.
How long does it last?
About as far as the lych-gate.

@ job:daylabourer > job:labourer ; f:work_bridge/f:work_gate/f:work_hall/f:work_conduit
They're hiring at the works.
What's it pay?
Tuppence and bread.
Crown's bread?
Wheaten. I had to sit down.

@ job:mason > job:daylabourer ; f:work_bridge
See that arch?
Aye.
That'll stand five hundred years.
We'll not see it.
No. That's why you build it straight.

# ---------------- widows, wives and neighbours ----------------
@ job:widow > job:goodwife
How's your man?
Underfoot.
Be glad of it.
...I am, Agnes. I'm sorry. I spoke light.
You spoke true. I liked mine underfoot.

@ job:goodwife > job:goodwife ; morn
Did you hear them next door?
The whole row heard.
What was it about?
A boot. It's always a boot.

@ job:goodwife > job:goodwife ; d>=15,d<=20
Is yours going?
He's put his name down.
And you let him?
He said the King's going. I said the King's no children to feed. He said the King's three.

@ job:goodwife > job:widow ; d=29
They're back. Most.
Mine never came back from the last one.
I know, Agnes.
Go and stand at the gate and see yours in. I'll mind your pot. Go on. I know what it is.

@ job:farmhand > job:farmhand
My back.
Your back's twenty years old.
It's done forty years of work.
It's done ten, and thirty of telling us.

@ job:farmhand > job:goodwife ; f:realm_fed
Barn's full.
All of it?
To the door. The reeve stood and looked at it like a man seeing the sea.

@ job:reeve > job:clerk ; f:realm_hungry
What's in the granary?
A third.
And the month?
Half gone.
Then write to the castle. Plain figures. This King reads figures.

@ job:clerk > job:reeve ; pre
The chamberlain's sent the grain figures back.
Wrong?
Right. With a tick. And "thank you" in the margin.
Nobody thanks a reeve.
I know. I've kept it.
`);
