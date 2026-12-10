'use strict';
/* What Underwall says to itself, second tranche: by place, by hour, by day, and in pairs who know each other
 * (husband and wife, parent and child, master and man, the two rivals).  Format as in talk_between.js.
 * Extra conditions: "wed" (a married pair of one house), "kin" (two of one house), "at:place". */

Talk.talk('town', `
# ---------------- married pairs ----------------
@ man > fem ; wed
Have you seen my other boot?
It's where you left it.
Where did I leave it?
If I knew that, I'd be you.

@ fem > man ; wed
You said you'd mend the latch.
I will.
You said that at Michaelmas.
I didn't say WHICH Michaelmas.

@ man > fem ; wed
What's for supper?
Food.
What kind?
The kind you'll eat and say thank you for.

@ fem > man ; wed
You were talking in your sleep.
What did I say?
"A sixteenth. It's the law."
That's the miller's line.
Then stop dreaming you're the miller.

@ man > fem ; wed,eve
Sit down. You've been on your feet since four.
If I sit, I'll not get up.
Then don't get up.
And who'll do the pot?
...I'll do the pot.
Now I KNOW I'm dreaming.

@ fem > man ; wed,market
Don't buy anything.
I'm only looking.
You were only looking when you bought the goat.
It was a good goat.
It ate the washing.

@ man > fem ; wed,f:realm_hungry
You've given me the bigger half.
I've not.
You have. I measured.
Then eat it and say nothing. I had a crust while I was cooking.
You never did.
Eat.

@ fem > man ; wed,d=6
You'll not go up on that wall.
I'm levied. I've to go.
Then you'll stand at the back.
There isn't a back, on a wall.
Then stand behind somebody tall.

@ man > fem ; wed,d=8
I'm home.
I can see that.
All of me.
I counted. I counted while you were coming down the lane.

@ fem > man ; wed,d=15
They say we march.
Aye.
You're past forty.
The levy goes to fifty.
Then I'll thank God for the next six years and pray about these.

@ man > fem ; wed,d=22
Did you see them? In the carts?
I saw.
We've a spare bed. Since Hal went for a carter.
I've already aired it.

@ fem > man ; wed,d=27
I've packed your dry stockings.
It's a battle, not a fair.
A man fights better with dry feet. The chamberlain says so.
Does he?
The whole town says he says so.

@ man > fem ; wed,grief
You've lit a lantern.
In the east window.
For the chamberlain? You never met him.
He asked after my mother's leg. Every market day.
...I'll trim the wick.

# ---------------- one house: parents, children, elders ----------------
@ adult > kid ; kin
Wipe your feet.
I did.
On what?
...The cat.

@ kid > adult ; kin
Can I have a farthing?
What for?
A gingerbread tower.
Only the tower?
It's the best bit. It's the bit that breaks off.

@ adult > kid ; kin,eve
In. Now. It's nearly lamps.
Five more minutes.
You said that five minutes ago.
Those were different minutes.

@ kid > adult ; kin
Why's the king's house so big?
So everybody can find it.
Does he get lost in it?
I expect so. Wouldn't you?

@ kid > old ; kin
Tell the one about the wet year.
You've had it forty times.
Tell it with the cow on the roof.
The cow's the true part, you know.

@ old > kid ; kin
When I was your age I'd a day's work done by now.
What work?
...Minding geese.
I could mind geese.
You couldn't mind a boiled egg.

@ old > adult ; kin
You're doing that wrong.
I've done it this way twenty years.
Then you've done it wrong twenty years.
Do you want supper or not?
...It looks very well from here.

@ adult > kid ; kin,d=7
You stay in the cellar.
I want to see.
There's nothing to see.
Then why can't I?
Because I'm frightened, and I need you where I know.

@ kid > adult ; kin,d=22
Can the girl from the carts sleep in my bed?
Where will you sleep?
With her. She doesn't like it dark.
...Yes. Go and tell her.
I already did.

@ kid > adult ; kin,d22-26
She doesn't know any games.
None?
She thought hopscotch was a test.
What did you tell her?
That you can't get it wrong. She didn't believe me. So I got it wrong on purpose.

@ adult > kid ; kin,f:work_school
What did you learn?
C.
Only C?
It's a big one. It goes nearly all the way round.

@ kid > old ; kin,f:work_school
I can write your name.
Can you, now.
It's G, R, A, N.
That's not my name.
It's what you're called.

@ adult > kid ; kin,grief
Hush, now. Not today.
Why's everybody sad? We won.
Because of what it cost.
Was it a lot?
One man. Don't ask me why that's a lot. It is.

# ---------------- masters, men and rivals ----------------
@ job:blacksmith > job:striker
Strike!
I'm striking!
You're tapping. Strike!
...
THERE. That's a blow. Do that again and I'll adopt you.

@ job:striker > job:blacksmith
Master, how long till I'm a smith?
How long have you been striking?
Two years.
Then five. Less if you stop asking.

@ job:blacksmith > job:armourer ; d=6
Forty heads by morning.
And the castle's doing forty.
Ours'll be truer.
Ours'll be done first. Then we can stand about looking at his.

@ job:baker > job:bakerboy ; dawn
Is the oven drawn?
It's drawing.
Is the dough proved?
It's proving.
Is there anything that's DONE?
...I'm up. That's done.

@ job:bakerboy > job:baker
Why does the tower always break off the gingerbread?
Because it's proud.
Truly?
No. It's the mould. But the first answer sells better.

@ job:baker > job:miller
Your flour's got chalk in it.
It has not.
I can taste it.
Then you've a tongue like a bailiff.

@ job:miller > job:baker ; f:flour_fixed
One price, by the king's writ.
One price.
I'm ruined.
You've a new roof and a second pig.
I'm ruined in PRINCIPLE.

@ job:greengrocer > job:cheesemonger
You're on my pitch.
The nail says I'm not.
The nail's moved.
A nail, moved! By who?
I don't say who. I say it's a hand's width from where it was.

@ job:cheesemonger > job:greengrocer
Your awning's dripping on my cheese.
Your cheese is sweating on my leeks.
Cheese doesn't sweat.
Yours does. It's nervous. It knows what you charge.

@ job:innkeeper > job:alewife
Who's had the slate?
I wiped it.
There was fourpence on it!
He paid.
Who paid?
I don't know. It's wiped.

@ job:innkeeper > job:potboy
Jankin! Cups!
They're washed.
They're wet.
That's how you can tell.

@ job:barmaid > job:minstrel
Play the sad one.
They'll cry.
Then they'll drink.
You're a hard woman.
I've a slate to fill.

@ job:watch > job:watch2
Anything?
A dog.
Whose?
Its own, by the look of it.

@ job:watch2 > job:watch ; night
Did you hear that?
It's the inn sign.
It sounded like a step.
It's always the inn sign. Twenty years, and you still ask.

@ job:nightwatch > job:nightwatch ; night
Twelve o'clock.
And all's well.
Is it?
I've no idea. But it's twelve.

@ job:gatekeeper > job:gatekeeper
She wants oil.
She's wanted oil since your father.
Then she's patient. Fetch the oil.

@ job:gatekeeper > job:gatekeeper ; f:work_gate
Shut her.
I shut her an hour since.
Shut her again. I like to hear it.

@ job:priest > job:sexton
The bell's late.
The bell's old.
So am I, and I was on time.

@ job:rector > job:gravedigger
You put rosemary in.
I had it off the castle digger.
It's not in the rite.
It's in the ground. That's where it's wanted.

@ job:carpenter > job:joiner
Measure it again.
I've measured it twice.
Then you've one more in you.

@ job:tanner > job:tanhand
Stir the pit.
It stinks.
It's a tannery, lad. That's it working.

@ job:reeve > job:clerk
Have you the tithe roll?
It's here.
Is it right?
It's what they SAID they had.
That's not the same thing.
No. But it's the one that's written down.

@ job:pedlar > job:cheapjack
What's selling?
Ribbons.
In a war?
Especially in a war. People want something that's only pretty.

@ job:yeoman > job:hayward
Your hedge wants laying.
YOUR hedge.
It's the boundary. It's both.
Then you lay your side, and I'll watch.

@ job:fisher > job:fishmonger
There's a pike in the mill pool.
I know there's a pike.
I had him on.
Everybody's had him on.

@ job:weaver > job:dyer
I asked for blue.
It's blue.
It's grey with ambitions.
It'll come up when it's dry.
You said that about the green.

@ job:apothecary > job:herbalist
What do you give for a cough?
Honey and patience.
And if it doesn't go?
Then it wasn't a cough. Send them to me.

# ---------------- the tavern ----------------
@ man > man ; at:tavern
I'll tell you who I blame.
Who?
I've not decided. But I'll blame them hard when I do.

@ man > man ; at:tavern
My wife says I'm to be home by nine.
It's ten.
Then I'm late already, and it can't get worse.

@ adult > adult ; at:tavern
What d'you make of the king?
He pays.
That's all?
You'd be surprised how far it goes.

@ adult > adult ; at:tavern
He was in here once. In a hood.
Who?
Himself.
Get away.
He paid for his own, and listened. I'd know those boots anywhere.

@ man > man ; at:tavern,eve
Same stool.
Same stool.
Same ale.
Same face across from me. I'd not change a thing.

@ old > adult ; at:tavern
In my day this was a quiet house.
In your day you were the noise.
...That's fair.

@ adult > adult ; at:tavern,drunk
I love this town.
You said you hated it.
That was before.
Before what?
Before the fourth.

@ man > man ; at:tavern,drunk
Sing the one about the mill.
I don't know the words.
Nobody does. That's why it's good.

@ adult > adult ; at:tavern,d=3
The little princess is mended.
He rode to the moor himself.
For a herb.
For his girl. I'd have done it. So would you.
Aye. But we're not kings. They send.

@ adult > adult ; at:tavern,d4-6
Them at the gate. With the marks.
Three strokes and a bar.
What's it mean?
It means somebody counted them. Like sacks.

@ man > man ; at:tavern,d=6
You going up on the wall?
I'm levied.
Frightened?
I'm drinking, aren't I?

@ adult > adult ; at:tavern,d=8
Eleven cups, turned down.
On the shelf. Don't touch them.
I wasn't going to.
I know. I'm only saying it for something to say.

@ adult > adult ; at:tavern,d9-10
Pell.
Don't.
Forty-one children.
I've short-changed that man for six years.
We all have. We'll have to give it back a farthing at a time.

@ man > man ; at:tavern,d=10
Did you see her? One-handed!
I'd sixpence on Ser Wat.
And?
I've never been so glad to lose sixpence.

@ adult > adult ; at:tavern,d=13
Engines, on the river.
What do we do?
Drink up, and fill every bucket in the town.
In that order?
I'm not a monster.

@ adult > adult ; at:tavern,d=15
"We march."
He said it quiet, they say.
That's the kind that means it.

@ man > man ; at:tavern,d=19
There's forty Aurenne lances drinking the Packhorse dry.
What do they say of the ale?
That it's poor.
And?
They've finished it.

@ adult > adult ; at:tavern,d=20
Fenwick tomorrow.
Our lads, over a border.
Forty years since.
Don't. I was there forty years since. That's why I'm in here.

@ adult > adult ; at:tavern,d=22
I couldn't speak. At the gate.
Nobody could.
A little one asked me how much the bread was.
What did you say?
I couldn't speak.

@ adult > adult ; at:tavern,d=25
There's terms, from Drossen.
What terms?
Nobody knows.
Then what's all the shouting about?
That's what the shouting's about.

@ adult > adult ; at:tavern,d=26
Their king was here.
What's he like?
Grey. Tidy. He looked at my gate like a bill.
And ours?
Ours looked at him like a man. That's the difference, right there.

@ man > man ; at:tavern,d=27
To tomorrow.
Don't drink to it.
To what, then?
To the day after.

@ adult > adult ; at:tavern,grief
Small ale.
Small ale? You?
It's what he took. One cup, two hours.
...Make it two.

@ adult > adult ; at:tavern,grief
His stool.
Nobody's sat on it.
Nobody's going to.
Yarrow's put a cup there. Turned down.

@ adult > adult ; at:tavern,hooded
What's the king like, d'you think? Truly?
Tired.
That's all?
You asked for truly. I saw him close once. He's tired, and he keeps going. I'd not ask more of a man.

@ adult > adult ; at:tavern,hooded
I'll say it, since there's none of his here.
Go on.
He's the best we've had.
That's not what you said at Michaelmas.
At Michaelmas he'd not done anything yet.

# ---------------- the market ----------------
@ any > any ; at:market
How much?
A penny.
For that?
It was a ha'penny till you made that face.

@ fem > fem ; at:market
Your eggs are small.
The hens are thoughtful.
I'd sooner they were generous.

@ adult > adult ; at:market,market
I can't hear you!
I said, HOW'S TRADE?
WHAT?
...Never mind. Good, by the look of it.

@ j:stall > j:stall ; at:market
You're shouting over me.
You're whispering under me.
I've been here longer.
I've been louder longer.

@ fem > fem ; at:market
Did you hear about the goldsmith?
Buying candles again?
Four hundred, he's got.
A man doesn't buy four hundred candles for the light.

@ adult > adult ; at:market,f:work_hall
It's raining.
Is it? I'd not noticed.
We're under a ROOF. In the market!
I know. I keep looking up.

@ adult > adult ; at:market,f:realm_poor
Sold anything?
I've been looked at.
That's something.
It doesn't buy flour.

@ adult > adult ; at:market,f:realm_rich
Sold out.
By noon?
By ten. I've been standing here for the company.

@ j:stall > adult ; at:market,d=3
Here. A plum.
What's it for?
The princess is mended.
I'm not a child!
You've a mouth. It's a plum. Take it.

@ adult > adult ; at:market,d=22
Shut the stall.
It's market day!
The carts are coming in. Nobody's buying. Nobody ought to be selling.

@ adult > adult ; at:market,grief
You've black on your awning.
So've you.
I never sold him a thing.
Nor I. He stopped and asked, though. How trade was.
Aye. Me too.

# ---------------- the well ----------------
@ fem > fem ; at:well
Is that a new shawl?
It's the old one turned.
You said that last year.
It's turned again. It's got four sides, that shawl.

@ fem > fem ; at:well
Did you hear?
I've heard nothing.
Then stand there and I'll begin at the beginning.

@ fem > fem ; at:well
Her washing's been out since Moonday.
It rained Tewsday.
That's what I mean. It's been washed twice and she only did it once.

@ adult > adult ; at:well
The step's broke.
It's been broke a year.
Somebody ought to tell the reeve.
Somebody ought to tell the king. He'd do it quicker.

@ fem > fem ; at:well,f:realm_fever
Don't draw from the low one.
It's nearer.
So's the churchyard.

@ fem > fem ; at:well,f:work_conduit
Do you miss it? The walk to the brook?
I miss the talk.
We can talk here.
It's not the same. You can't complain about a thing that's easy.

@ fem > fem ; at:well,d=2
The little princess.
I had one with that fever.
And?
It broke the third night. I've been telling everyone. Somebody'll carry it up the hill.

@ fem > fem ; at:well,d=21
Any word?
No word.
I'll draw yours, if you'll draw mine tomorrow.
We said we'd not talk about it.
I'm not. I'm talking about water.

# ---------------- church, smithy, quay, green ----------------
@ adult > adult ; at:church
Long sermon.
On patience.
I noticed.

@ old > old ; at:church
You're in my place.
I've sat here forty years.
I've sat there forty-one.
Then you'd a year's start and you've still not learned to share.

@ adult > adult ; at:church,d=2
Who rang?
Nobody rang.
Then why's it full?
Same reason you came.

@ adult > adult ; at:church,d=28
Is the sexton on the tower?
Since dawn.
What's he to ring?
Whatever he sees. He's not to wait to be sure.

@ adult > adult ; at:church,grief
One stroke for each year, they said.
I lost count.
So did the ringer, I think. Nobody minded. Somebody in the square was counting aloud.

@ adult > j:smith ; at:smithy
Can you mend it?
I can mend anything but a bad temper.
It's a hinge.
Then you're in luck.

@ man > man ; at:smithy
He's shoeing the grey.
She doesn't like it.
Would you?
I've never been asked.

@ adult > adult ; at:smithy,d=6
It's going day and night.
Forty spearheads.
I can hear it in my teeth.
Good. So can they, up the hill.

@ adult > adult ; at:smithy,f:work_forge
Two forges now.
Nobody's slept.
I'd sooner be kept awake by that than by what it's for.

@ adult > adult ; at:quay
Tide's turning.
It always is.
That's a gloomy way to look at a river.
I'm a boatman. It's the only way.

@ man > man ; at:quay
Caught anything?
A cold.
Is that all?
And a boot. Not mine.

@ adult > adult ; at:quay,d10-17
Four ships this month.
It was eleven.
That's the League.
A river's a road. Nobody ought to be able to shut a road.

@ adult > adult ; at:quay,d=18
A Saltmere ship!
With the Duchess on it.
In sea-boots.
She swore at a trunk. I've never heard the like. I liked her at once.

@ adult > adult ; at:quay,f:work_bridge
You're fishing off the bridge.
So are you.
I'm the wharfinger. I'm inspecting.
With a line?
It's a deep inspection.

@ adult > adult ; at:green
He's hit the sheep again.
He's not aiming at the sheep.
I know. That's what worries me.

@ kid > kid ; at:green
I'm Ser Isolde.
You were Ser Isolde yesterday.
I'm Ser Isolde every day.
Who am I, then?
You're the quintain.

@ adult > adult ; at:green,f:realm_refugees
More tents.
They're very tidy.
They've nothing to be untidy with.

@ adult > adult ; at:green,f:work_row
Eleven doors.
And beans.
You don't plant beans unless you're stopping.
Good. I've given her onion sets.

@ adult > adult ; at:green,f:work_charter
Fair day!
There's a man with a bear.
There's a man IN a bear.
It's a small fair yet. Give it time.

# ---------------- children ----------------
@ kid > kid
Bet you can't hop to the cross.
Bet I can.
On one leg.
...Which leg?

@ kid > kid
I saw the king.
You never.
He's shorter than the coin.
Everybody's shorter than their coin.

@ kid > kid
My dad says there's a pike in the mill pool as big as you.
Bigger.
Have you seen him?
No. But he's bigger.

@ kid > kid ; d=7
Can you hear it?
Mam says not to listen.
You can't not listen. It's ears.

@ kid > kid ; d=22
Is she your sister now?
She's in my bed.
What's she like?
Quiet. She folds everything.

@ kid > kid ; d22-28
What was your number?
I'm not to say it now.
What are you called, then?
Annot. I've been practising.

@ kid > kid ; f:work_conduit
Put a frog in.
We're not to.
One frog.
...A small one.

@ kid > kid ; grief
We're not to play battles.
What can we play?
Shops.
I'll be the chamberlain. I count everything and give people too much.

# ---------------- anyone, anywhere ----------------
@ any > any
Morning.
Is it?
It was when I started saying it.

@ any > any
You owe me fourpence.
I owe you three.
It was four.
It was four. I was hoping you'd forgot.

@ old > old
You're looking well.
I'm looking old.
You're looking well FOR old.
I'll take it. At our age you take what's going.

@ adult > adult ; dawn
You're up early.
I've not been to bed.
What kept you?
A calf. She's a fine one. I'd do it again.

@ adult > adult ; night
Mind the cobble by the cross.
The one that rocks?
It's had my ankle twice.
Why does nobody mend it?
We'd miss it.

@ adult > adult ; sun
Good coat.
It's my only coat.
It's a good one to have as your only.

@ adult > adult ; f:realm_unruly
Had your purse cut?
Tewsday.
Did you chase him?
I'm fifty. He was kind enough to slow down.

@ adult > adult ; f:realm_quiet
I left my door on the latch all night.
And?
All my spoons.
What's the town coming to.

@ adult > adult ; f:realm_curfew
There's the bell.
I'm not out.
I can see you.
You can't. It's dark. That's the point of the bell.

@ adult > adult ; f:realm_levy
Left, he said.
I went left.
You went the other left.
There's only the one!
Tell that to your feet.

@ adult > adult ; f:realm_glad
You're whistling.
Am I?
What is it?
I don't know. I had it off the milk girl. Everybody's got it.

@ adult > adult ; f:realm_dole
I never thought I'd stand at that table.
Nor I.
The man serving doesn't look at your face.
No. That's kindly done.

@ adult > adult ; f:work_watch
Out walking?
I'm buying nothing at all.
Under the lamps.
Under the lamps. Evening to you.

@ adult > adult ; f:work_infirmary
My neighbour went in the sick-house.
And?
Came out with a clean shirt and an opinion of physicians.
Good or bad?
He's not said. He's resting. He was told to.

@ adult > adult ; d=1
Quiet day.
Don't say that.
Why not?
You never say it. It hears you.

@ adult > adult ; d=14
Buckets!
Where?
Anywhere! Just carry one and look as if you know!

@ adult > adult ; d=15
Nineteen.
Three from our lane.
I christened... no. That's the priest. I only held the candle.
It still counts.

@ adult > adult ; d=17
They've given the clans their standard back.
After two hundred years?
You don't keep another man's flag.
We did. For two hundred years.
Then it's time.

@ adult > adult ; d=23
Maren Dowe's two are found.
Did she cry?
She counted their fingers.
...I'd have done the same.

@ adult > adult ; d=26
A white stag.
Or a goat.
There's always one of you.
Somebody's got to be the fourth drover.

@ adult > adult ; d=28
Any dust?
Not yet.
The windmill'll see it first.
Then I'm watching the windmill.

@ adult > adult ; grief,d=29
Our lads are home.
Most of them.
The street's very loud.
And very quiet. House by house.

@ adult > adult ; grief,d=30
Are you going up to the meadow?
The whole town's going.
They'll read the other side's dead as well.
Good.
You think so?
I've thought about it. Yes.

@ adult > adult ; grief,d=31
It's over.
Is it?
The goose is being judged. That's how you know.
...God. The goose. I'd forgot the goose.
`);
