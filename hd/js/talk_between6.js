'use strict';
/* What Underwall says to itself, fourth tranche: the places.  The well, the church porch, the smithy door, the quay,
 * the green and the two taverns, by hour and by the day of the story.  Format as in talk_between.js. */

Talk.talk('town', `
# ---------------- at the well ----------------
@ fem > fem ; at:well,morn/dawn
You're early.
The baby's teething.
Which one?
All of them, it feels like. I've only the one.

@ fem > fem ; at:well
Is that a new bucket?
It's the old bucket with a new bottom.
And a new handle.
...And a new rim. It's the old bucket in SPIRIT.

@ adult > adult ; at:well
They say the water's bad for you.
Who says?
The bath-wife at the castle.
What's she want us to drink, then?
The same, but boiled. She says it's got things in it that don't like the heat.

@ fem > man ; at:well
You're drawing for her at number six again.
Her arm's bad.
Her arm's been bad since you were widowed.
...It's a slow sort of arm.

@ kid > kid ; at:well
If you shout down it, it shouts back.
What does it say?
What you said. But sadder.

@ old > adult ; at:well
This well's never failed. Not in the dry of the old king's father.
It's low now.
It's THINKING. Give it a week.

@ fem > fem ; at:well,d=2
The little Princess has the fever.
The bookish one?
Nine years old. The King's gone for the moor himself, for the herb.
At night?
He never waited for a horse to be saddled. He took the one that was.

@ fem > fem ; at:well,d=3
It broke. The fever. At four.
Who told you?
The castle laundry. There was a light in the nursery all night, and then there wasn't.
I've lit one. For the child.
Half the row has.

@ adult > adult ; at:well,d4-6
Did you see their hands?
At the gate? Aye.
Three strokes and a bar. On the children, too.
Like a sack mark.
That's what it is. That's exactly what it is.

@ fem > fem ; at:well,d=8
Eleven.
I heard.
Do we know them?
The Hackett boy. Hal. The candlemaker's. And a Rushby cousin.
I'll take a pot round. You take bread. Don't both take a pot.

@ adult > adult ; at:well,d=15
He said it. "We march."
I heard he said it quiet.
That's how you know. My father shouted before he did anything. He never did anything.

@ fem > fem ; at:well,d=22
FOUR HUNDRED children. On carts.
Where'll they sleep?
Mine's got a truckle bed doing nothing.
Mine's got a loft.
Then we'd best get to the gate before the guild forms a committee.

@ fem > fem ; at:well,grief
You've been crying.
I never met him.
Nor me.
He paid my roof. Two winters back. "A matter of stores," the man said. I only found out whose stores on Tuesday.

@ adult > adult ; at:well,f:work_conduit
You've come to the well. There's a conduit now.
I know.
So why?
Who'd I talk to, at a pipe?

@ fem > fem ; at:well,f:realm_fever
Boil it.
I've no wood to spare.
I've half a faggot. Come and boil yours on mine.

# ---------------- the church porch ----------------
@ adult > adult ; at:church
Long sermon.
I counted the rafters.
How many?
Forty-four. Same as last week. I live in hope.

@ fem > fem ; at:church
Whose is the new hat?
The draper's wife.
It's got a bird on it.
It's got a whole bird on it. It looked at me during the Creed.

@ old > old ; at:church
I was christened in that font.
So was I.
You cried.
You were a week old. How d'you know?
My mother told me. She said, "That one two along never stopped."

@ man > man ; at:church
Did you put in the plate?
I put in a button.
In the PLATE?
A GOOD button.

@ kid > adult ; at:church
Why's the saint got no nose?
It fell off.
When?
Before your grandfather. He prayed to it anyway. It's the listening end that matters.

@ adult > adult ; at:church,d=8
Eleven names.
The rector read them slow.
He left a gap after each.
For the answering. Did you hear? Somebody said "here" for the Hackett boy. Under their breath.

@ adult > adult ; at:church,d=14
Did you hear the bell? All night?
Every quarter.
The rope broke. Old Barnaby rang it by hand. From the frame.
He's frightened of ladders.
Not last night he wasn't.

@ fem > fem ; at:church,d>=9
They say the taxman bought forty-one children out of the Fen.
PELL?
With the money we thought he'd stolen.
I threw a turnip at that man.
We all threw a turnip at that man.

@ adult > adult ; at:church,d25-28
The castle priest. Is it true?
It's true.
A PRIEST.
They'd his niece. I'm not saying it's right. I'm saying I've a niece.

@ adult > adult ; at:church,d=29
The bell's tolling.
I've counted.
How many?
I stopped. I didn't want it to be a number.

@ old > adult ; at:church,grief
They'll put him in the meadow. With the soldiers.
He wasn't one.
I was in the levy forty years back. You know who we blessed? Not the captain. The man with the bread.

@ adult > adult ; at:church,d=30
Did you hear the last stroke?
The chamberlain's? It went on and on.
The sexton never damped it. He stood with his hands off.
I never heard the end of a bell before.
Nor me. It doesn't stop. It just gets too quiet for you.

# ---------------- the smithy door ----------------
@ man > man ; at:smithy
What's he making?
Hinges.
How d'you know?
He's singing.

@ adult > j:smith ; at:smithy
Can you mend it?
What is it?
It was a kettle.
I can mend the handle. The rest's gone to God.

@ kid > j:smith ; at:smithy
Can I work the bellows?
Can you count to four?
Yes!
Then you can work the bellows. It's the only qualification.

@ man > man ; at:smithy,d>=6,d<=27
He's not singing.
Spearheads.
All night?
All night. You'll sleep to it or you'll not sleep.

@ man > man ; at:smithy,d=7
What's that he's hung over the door?
A horseshoe.
It's upside down.
He says today the luck can pour out on whoever's coming.

@ adult > adult ; at:smithy,d=29
Forge is cold.
It's never cold.
He let it out. After the nails.
What nails?
...For the box. Don't make me say whose.

@ adult > j:smith ; at:smithy,f:work_forge
The new forge up at the castle. Does it take your trade?
It takes my apprentice.
That's hard.
He'll come back knowing things I don't. That's what a lad is for.

@ old > man ; at:smithy
That anvil's got a dip in it.
Four Harpers.
I knew the second. Couldn't hit a barn.
Then that dip's all the third one.

# ---------------- the quay ----------------
@ man > man ; at:quay
What's in?
A barge of salt and a bad smell.
Which is the cargo?
I'll tell you when the master's sober.

@ adult > adult ; at:quay
River's high.
It's always high or low. It's never just a river.

@ j:water > j:water ; at:quay,dawn/morn
Mist.
To the knees.
You'll not see the far bank.
I've seen the far bank. It's not worth it.

@ j:water > adult ; at:quay
Ferry's a penny.
It was a ha'penny.
The river's wider.
It is NOT.
It feels wider when I'm rowing.

@ kid > j:water ; at:quay
Where does the river go?
Saltmere. Then the sea.
Then where?
Then it's somebody else's river.

@ adult > adult ; at:quay,d>=10,d<=17
Those are Saltmere colours.
For us?
This week.
I'd not lend one of them a rope.
I'd SELL him one. Cash.

@ adult > adult ; at:quay,d>=18
The Duchess has left the League.
What changed her?
The King showed her a glove, they say.
A glove?
I don't know either. I only know the sailors are drinking to it.

@ adult > adult ; at:quay,d=22
There's a child sat on the bollard.
From the carts?
She says she's never seen a boat.
What did you do?
What d'you think? I've lost half a day rowing a girl in circles.

@ j:water > j:water ; at:quay,grief
Flag's at half on the wharf.
Who ordered it?
Nobody. Old Rafe just went up the pole.
He's no boy.
He said the man always paid on the day. That's worth a climb.

@ adult > adult ; at:quay,f:work_bridge
You'll not need the ferry now.
I'll miss him.
He charged you a penny to be insulted.
It was worth the penny.

@ man > man ; at:quay,eve
Eels are running.
Tonight?
There's no moon.
I'll bring the lamp. You bring the argument about whose pot it is.

# ---------------- the green ----------------
@ kid > kid ; at:green
I'm the King.
You were the King yesterday.
I'm a good King.
You made me be the goose.
Somebody has to be the goose.

@ kid > kid ; at:green
Bet you can't jump the brook.
Bet I can.
Bet you fall in.
...That's the same bet.

@ adult > adult ; at:green
Whose goat?
Nobody's.
It's eating the notice.
Then it's the best-informed goat in Underwall.

@ old > old ; at:green,aft
Sun's nice.
It was hotter when we were young.
Everything was hotter when we were young.
We were. That's all it was.

@ fem > fem ; at:green
She's hung her sheets on the common line again.
It's common.
It's common for an HOUR. She's had it since Tewsday.

@ kid > old ; at:green
Were you in a battle?
I was near one.
Did you win?
I came home. At my age, I've decided that's the same thing.

@ adult > adult ; at:green,d=10
Who's the green ribbon for?
Ser Isolde.
And yours?
...Ser Isolde.
Half the green's for Ser Isolde. She'll not be able to lift her arm.

@ kid > kid ; at:green,d=10
I'm Ser Isolde.
You can't be. You've two hands.
I'll put one behind me.
Then I'm the horse.

@ adult > adult ; at:green,d>=11,d<=27
They say there's a white stag on the top pasture.
Who's seen it?
The shepherd. He'll not talk of it.
Then it's true. That man tells you about a ewe's cough.

@ kid > kid ; at:green,d>=22
What's that on your hand?
My number.
What's it for?
Nothing, now. The tax man at the castle wrote my name on a card. Large.
Can I see?
It's ROSE. I didn't know I was Rose.

@ kid > kid ; at:green,d>=23
D'you want to play King and Goose?
I don't know it.
You're the goose.
What does the goose do?
Gets away. Every time. That's the rule.

@ adult > adult ; at:green,d=26
There's a foreign king at the castle.
Osric? HERE?
Come to talk terms.
What's he like?
Small. Neat. He looked at the green as if he was counting it.

@ adult > adult ; at:green,d=27
They go in the morning.
All of them?
My brother. Both the Rushbys. The baker's boy.
What do we do?
Stand here at dawn. Be seen. It's all there is.

@ old > kid ; at:green,grief
Why's everybody quiet?
A good man's dead.
A knight?
A man who counted the bread, so nobody went short.
That's not very brave.
It's the bravest there is, child. It just doesn't look it.

@ adult > adult ; at:green,d=31
They're judging the goose.
Today? After everything?
The King said a thing that's waited a month has waited long enough.
What'll he give it?
I've sixpence on a pardon.

@ adult > adult ; at:green,f:work_school
My girl can write her name.
At that school?
She wrote it on the door. And the wall. And the dog.

@ adult > adult ; at:green,f:work_beacon
They lit the beacon last night. For a trial.
I saw. I thought it was the end of the world.
What did you do?
Got the hens in. Then I felt a fool. Then I thought, no. I'd get the hens in again.

# ---------------- the market ----------------
@ j:stall > adult ; at:market
Fresh today!
You said that yesterday.
It was fresh yesterday.
It's the same fish!
And it was fresh yesterday.

@ adult > j:stall ; at:market
How much?
A penny.
I'll give you a ha'penny.
I'll give you half of it.

@ fem > fem ; at:market
Don't buy from him. He's a thumb on the scale.
They've all a thumb on the scale.
His is a big thumb.

@ j:stall > j:stall ; at:market,morn
Slow.
It's early.
It's ten.
It's early for a town that was up drinking the King's health.

@ adult > adult ; at:market,noon
Is that a pie?
It claims to be.
What's in it?
Hope, mostly.

@ kid > j:stall ; at:market
Have you any broken ones?
Broken what?
Anything. Broken's cheaper.
...Here. This one fell. Just now. Go on.

@ adult > adult ; at:market,d=1
New King's about.
The soldier?
They say he asked a petitioner what he'd had for breakfast.
What'd the man say?
Nothing. So the King had him fed. THEN heard him.

@ adult > adult ; at:market,d=3
There's a Drossen envoy gone up the hill.
What's he want?
Order, he says. A "League of Order".
I've a brother-in-law likes order. He's not asked to supper.

@ j:stall > j:stall ; at:market,d=6
Clans coming.
How many?
Enough that I'm packing the good scales.
And the bad ones?
They can have the bad ones. They'll think they've been robbed by experts.

@ adult > adult ; at:market,d=7
Shutters up?
Up.
Children in?
In. And the cat.
Then come and stand at mine. I'd sooner not hear it alone.

@ adult > adult ; at:market,d=8
A clan chief came in under a green branch.
Alone?
Alone. To ask for his dead.
What did the King do?
Gave them. And bread for the road. I'd not have. That's why I'm not King.

@ adult > adult ; at:market,d=12
Fire at the castle!
The stables.
Horses?
All out. A stable lad went in for the grey with his shirt over his head.

@ adult > adult ; at:market,d=17
The Prince came through.
I saw. Straight as a nail.
Eleven years old, with a sword.
He looked at my stall and he nodded. I've sold nothing since. I've just stood here.

@ adult > adult ; at:market,d=19
There's a queen at the castle.
We've a queen.
Another. The Queen's mother. From Aurenne.
God help the kitchen.

@ adult > adult ; at:market,d=21
Fenwick's taken.
By who?
By us!
We TAKE things?
Apparently we do now.

@ adult > adult ; at:market,d>=22,d<=27
They've a Drossen marshal in the castle cells.
Chained?
Fed. The gaoler lends him a blanket.
He'd not lend ours one.
That's the difference. That's the whole war, that blanket.

@ adult > adult ; at:market,d=25
A wedding at the castle!
The King's?
He's wed. The kitchen. A kitchen lad and a kitchen maid.
With a war on?
That's when you want one.

@ adult > adult ; at:market,d=28
Any word?
None.
The windmiller's up his cap.
And?
The sails are still. That's "nothing yet". Stop asking me. I'll ask you.

@ adult > adult ; at:market,d=29
We won.
I know.
Why's nobody shouting?
Because of who it cost. Shout tomorrow. Today, take your hat off.

@ j:stall > adult ; at:market,grief
Nothing to pay.
I've money.
Not today. Take it. He used to say the Crown had "allowed for it". Today I'm the Crown.

@ adult > adult ; at:market,f:realm_rich
I've change from a shilling.
Lucky you.
No. I mean I HAD a shilling. To get change from.

@ adult > adult ; at:market,f:realm_poor
What'll you take for it?
What've you got?
An egg.
I'll take the egg.

@ adult > adult ; at:market,f:realm_dole
Dole's Thursday.
On the day?
On the day. To the hour.
It never used to be on the day. You'd stand till dark.

@ adult > adult ; at:market,f:work_row
New stalls. With roofs.
Roofs!
I've sold fish in the rain for twenty years.
What'll you do now?
Complain about the roof, I expect. Give me time.

@ adult > adult ; at:market,f:work_charter
We've a charter.
What's it do?
It says the market's ours. In Latin.
Was it not ours before?
It was ours by nobody having noticed. This is better.

# ---------------- the Boar's Regret, evenings ----------------
@ man > man ; at:tavern
Your round.
It was my round last time.
That was Tewsday.
It's still the same thirst.

@ adult > adult ; at:tavern
He waters it.
He does not.
I can see the bottom.
You've drunk it, you fool.

@ man > man ; at:tavern,night
One more.
You said that three ago.
I was right three times.

@ old > adult ; at:tavern
I drank with the old king's father.
You did not.
I drank in the same town.
...That I'll allow.

@ man > man ; at:tavern,d=1
What'll he be like?
A soldier.
Is that good?
He'll know what boots cost. That's more than the last.

@ adult > adult ; at:tavern,d=2
To the little Princess.
Is she mending?
Not yet. Drink anyway. It can't hurt her.

@ adult > adult ; at:tavern,d=7,eve/night
They broke.
The clans?
On the meadow. Our lads held like a wall.
To the wall, then.
To the wall. And them that's in it.

@ man > man ; at:tavern,d=9
I owe Pell an apology.
The taxman?
I called him a thief to his face, the autumn before last.
What did he say?
"Noted." And he bought a child out with what I paid him.

@ adult > adult ; at:tavern,d=10
Who won the lists?
The one-handed knight.
Ser Isolde?
She unhorsed three. With the reins in her teeth, I heard.
You heard wrong. I'm going to go on believing it.

@ adult > adult ; at:tavern,d=14,eve/night
Still standing?
The wall? Aye.
Nineteen, they say.
Drink to them one at a time. I've the names.

@ man > man ; at:tavern,d15-20
You've signed?
This morning.
What'd your wife say?
Nothing. She mended my jerkin. That's worse.

@ adult > adult ; at:tavern,d=21,eve/night
Fenwick!
To Fenwick!
Where IS Fenwick?
In the Fen. It's ours. Drink.

@ adult > adult ; at:tavern,d=23
The weaver's found her two.
The one at the gate? Three weeks stood up?
She sat down. On the gateman's stool.
...I'll have a drink for that. I'll have two.

@ adult > adult ; at:tavern,d=27
Quiet tonight.
They go at dawn.
Small ale?
Small. I want to see them off with a clear head. I owe them that.

@ adult > adult ; at:tavern,d=30
To absent friends.
That was his toast. The gentleman with the book.
I know it was.
Then say it again. Louder. He's one of them now.

@ adult > adult ; at:tavern,hooded,hi
This King.
What of him?
I'd fight for him. I never said that of a king.
You're drunk.
I'm drunk AND I'd fight for him.

@ adult > adult ; at:tavern,hooded,lo
He's lost the thread, this King.
Keep your voice down.
Why? He's up the hill.
You never know who's in a hood. Say it civil, at least.

@ adult > adult ; at:tavern,hooded,d>=3,d<=27
They say he comes in here. In a hood.
Who?
The King.
In THIS house? With this ale?
That's how you'd know it was him. Anyone else'd complain.

# ---------------- anywhere, by temper and by age ----------------
@ old > old
My knee says rain.
Your knee said rain Tewsday.
It rained Thursday.
That's a slow knee.

@ kid > adult ; kin
Can I have a dog?
No.
Can I have a goose?
Where's this coming from?
The King's got one. In the cells.

@ adult > kid ; kin,eve
Wash your neck.
It's clean.
I can grow beans in it.
Then I'd have beans.

@ kid > adult ; kin,d>=22
There's a boy at school with a mark on his hand.
And?
He can't play catch. They never let them.
So?
So I'm teaching him. He's terrible. He laughed, though.

@ man > fem ; wed,d15-27
I've put my name down.
I know. I saw your face.
Are you angry?
I'm darning. Ask me when I've finished the darning.

@ fem > man ; wed,d=29
You're home.
I'm home.
All of you?
All of me. Count, if you like.
I'm going to.

@ man > fem ; wed,grief
I saw him. On the road, the night before.
The chamberlain?
He came down the column. Asked each man if he'd left anything undone at home.
What did you say?
The latch. He wrote it down. "Mend latch." I've mended it.

@ adult > adult ; f:realm_glad
You're whistling.
Am I?
In the street. In daylight.
Don't tell anyone.

@ adult > adult ; f:realm_low
Morning.
Is it?
It was when I got up.
Then it's had time to go off.

@ adult > adult ; f:realm_levy
They've called the levy.
Again?
It's the same levy. They never let it go home.

@ adult > adult ; f:realm_refugees
More at the gate.
From the Fen?
Where else?
Then put the pot on. We'll worry what's in it after.

@ adult > adult ; f:work_wheel
The new wheel's turning.
I heard it in the night.
Did it wake you?
It did. I lay there and thought: that's bread. Then I slept like a child.

@ adult > adult ; f:work_watch
A watch-house on the corner.
With a lamp.
All night?
All night. I walked home through the middle of the street. Like a lord.

@ adult > adult ; f:work_loft
They've a pigeon loft on the castle now.
What for?
Letters.
A bird that carries letters. And the crier's still on a ha'penny.
The bird doesn't embroider.
`);
