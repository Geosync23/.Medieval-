'use strict';
/* People talking to each other, to be overheard.  "@ A > B ; tags" then alternating lines, A first.
 * A and B are names or kinds (castle: guard servant knight court monk noble page cook maid groom gardener house;
 * town: any kid old fem man adult j:trade-group).  A line starting "!" is added when they notice the king.
 * Tag "kp" = the king is seen standing there; "hooded" = he is by, and they do not know him. */

Talk.talk('castle', `
@ Master Godwin Pike > Mistress Hilde Brask
Four pounds of butter on Moonday, Mistress Brask.
And was the dinner good, Master Pike?
That is not the question.
It's the only question. I'll have four more Tewsday.
! Your Grace. We were discussing the accounts. Loudly.

@ Master Godwin Pike > servant
Eleven candles were drawn for the staff hall. Nine stubs were returned.
Two got used up, Master Pike. That's what candles do.
...I shall make a note that they do it faster than formerly.

@ Ser Humphrey Gault > Lady Sabine Crowe
I ask only what your informants cost us a quarter.
Less than not having them, Humphrey.
That is not a figure.
No. It is a warning.

@ Lord Aldous Finch > Ser Humphrey Gault
Forty years, Humphrey. I drafted the last peace myself.
And what did it cost?
Nothing. That was the beauty of it.
Then I regret I was not asked to audit it.

@ Ser Bryn Oakes > guard
What's that on your tabard?
Gravy, Captain.
The king's gravy or your own?
...The king's, Captain.
Then wear it with pride, and wash it by morning.

@ Ser Bryn Oakes > Ser Isolde Marrin
You rode too far forward again.
I got there first.
That is what I said.
! Sire. Tell him I was magnificent. ...He will not tell you.

@ Ser Corwin Hale > Ser Wat Dunmore
Wat, if I say "duck", what do you do?
I look for the duck.
And that, gentlemen, is why he carries the shield.
It is a good shield.

@ Ser Wat Dunmore > Prince Tam
How tall now, my prince?
I am up to the second rivet!
That is the same rivet as Tewsday.
I was standing on less, on Tewsday.

@ Queen Elinor > Prince Tam
When I'm king I shall have no lessons.
When you are king you will have nothing else. Ask your father.
He doesn't have lessons.
He has one every morning at eight, in front of everybody. Eat your bread.

@ Princess Wren > Brother Tam Oswin
There is an error in the Chronicle. Page forty.
There cannot be, my lady. I copied it myself.
From a copy with the error in. I checked the old one.
...We shall need more vellum.

@ Princess Wren > Prince Tam
You are holding it wrong.
You have never held one!
I have read how. Thumb along the top.
...That is better. Don't tell Ser Bryn it was you.

@ Father Anselm > servant ; d<=23
Is it a sin, Father, to hope a man's granary burns? A Drossen man's.
It is a sin to do it. Hoping is only weather.
...It's quite strong weather, Father.
I know, child. I have had some myself.

@ Pip > guard
Riddle: what has a hundred legs, one head, and stops for dinner?
...The garrison?
I was going to say a centipede with ambitions. Yours is better. I'll take it.

@ Pip > Ser Humphrey Gault
Ser Humphrey! What's the price of a laugh?
I do not deal in them.
No, you've none in stock. I looked.
! Nuncle! I'm auditing the treasurer. He's short.

@ Alys Fenn > maid
He came in with a boot full of pond.
The king did?
I don't ask. I dry the boot. That's how you keep a place.

@ guard > guard
Quiet night.
Don't say that.
I'm only saying it's quiet.
That's how it starts. Somebody says it's quiet.

@ guard > guard
They say he was twenty years in the foreign wars.
They say he never once sat down to eat before his men had.
Who says?
Ser Bryn. And he doesn't say things.
! ...Your Grace. We were only saying.

@ guard > guard ; d3-20
My sister's boy saw the clerks at Fenwick. They chalk a number on the door for every child.
And then?
And then they come back with a cart.
...I'll take the late watch tonight. I'll not sleep anyway.

@ Tom Hackett > Jon Sutter
I'll pay you Friggsday, Jon.
Which Friggsday?
I didn't say. That's the beauty of Friggsday. There's always another.
I shall pray for you, Tom. And for my fourpence.

@ Adam Thorn > Gil Wainwright
Forty carts in. How many out?
I wasn't counting, Adam. I was talking.
You were. I counted that too. It was most of the morning.

@ Simm Carter > guard
Is that mutton I can smell?
It's always mutton you can smell.
I know. I only like to be sure.

@ Serjeant Hob Carter > Edd Marsh
Marsh. Why are you smiling on watch?
Ser Isolde nodded at me, Serjeant.
She was shaking off a fly. Eyes front.
...It was still at me, Serjeant.

@ servant > servant
She's put butter in it again.
Master Pike said no butter.
Master Pike can say what he likes. He's not the one the king thanks.

@ servant > servant
What's he like, close to?
Tired. Polite. Says thank you for the water.
The old king never said thank you for the water.
The old king never noticed there was water.
! Oh! Your Grace. We were... there's water, if you want it.

@ servant > servant ; d<=6
Will it come to fighting, do you think?
It's forty years since it did.
That's not a no.
No. It isn't.

@ Bess > Clary
It'll rain.
You always say it'll rain.
And it always does. Eventually.

@ Wilf > Col
What's seven nines?
Sixty-three. ...I mean, I don't know.
You DO know. You always know. Why d'you hide it?
It's not a thing a page is for.

@ Kit > Rafe
The grey bit Dunstan.
Hard?
He's entered it as a grievance.
The horse or Dunstan?

@ Joss Harrow > gardener
Cut it back.
All of it?
All of it. It'll thank you in the spring. Most things do, if you've the nerve.

@ Greta Voss > Master Lorcan Reed
It's the wells, Master Reed.
It is the air, Mistress Voss. It has always been the air.
Then why's it only them that drink from the low well?
...I shall take a sample. For the purpose of proving you wrong.

@ Old Perrin > Master Godwin Pike
Three bottles short, Master Pike.
Three bottles, Perrin?
I was making sure of them. They were sound. I'm sorry to say they were all sound.

@ noble > noble
One hears he ate a pie in the market. Standing.
One hears the market has spoken of nothing else.
Is that... good?
My dear, I begin to think it is how it is done.

@ monk > monk
The princess has returned the Chronicle. With notes.
Many?
She has dated the founding eleven years earlier, and proved it.
...We shall need more vellum.

# ---- the story, day by day ----
@ servant > servant ; d=2
Any change?
The physician's not come out.
Is that good?
It's not anything. Keep your voice down.
! Your Grace. No change. We'd have run to you.

@ servant > servant ; d=3
She's asked for a book!
Which book?
Does it matter which book? She's ASKED for one.
! Your Grace! She's asked for a book!

@ guard > guard ; d4-6
That weaver's at the gate again.
Maren Dowe. I know. I've stopped asking her business.
What is her business?
Two children with numbers. She's waiting for somebody to do something. I think it's us.

@ guard > guard ; d=6
Six hundred of them, the serjeant says.
And twelve of us, and the Host.
And the king.
...Aye. And him. I feel a bit better when I say that part.

@ guard > guard ; d=8
There's eleven hooks with cloaks on, in the barracks.
I know. I keep counting them.
Stop counting them.
I can't. I'll stop on Sunday. That's the custom.

@ servant > servant ; d9-10
Forty-one children. With the tax money.
And we called him a bloodsucker.
He was a bloodsucker. He just had somewhere to put it.

@ Ser Corwin Hale > Ser Isolde Marrin ; d=13
You've said nothing since the river.
No.
Corwin. A remark. Anything. You're frightening the pages.
...The third one was damp. There. Will that do?

@ servant > servant ; d=15
I swept glass in the nursery. In the NURSERY.
I was for peace, last week.
So was I. I'd like last week back. But I'm not for it now.

@ Lord Aldous Finch > Lady Sabine Crowe ; d16-18
He would not take my seal.
No. I told him not to.
You told him?
I told him you would offer it hoping to be refused. Was I wrong, Aldous?
...You are never wrong, Sabine. It is your least agreeable quality.

@ servant > servant ; d18-19
Lady Crowe had a number. Under the glove.
Six years I've thought her proud.
She wasn't proud. She was hiding a hand. Lord, the things we think.

@ guard > guard ; d19-20
Forty Aurenne lances in our stables, eating our hay.
She calls them luggage.
I've carried luggage. It never looked at me like that.

@ servant > servant ; d=22
I held the ink while he asked their names.
All four hundred?
Every one. A little lass gave her number, and he said, "No. The other one. The one your mother used."
...Don't. I've the dinner to carry.

@ Dame Ottilie > Nan Rudd ; d=23
She said "Bo". Clearly. I have entered it.
For the chamberlain? Not Mother? Not Father?
I record, Nan. I do not explain.

@ cook > cook ; d=25
A wedding! In OUR kitchen!
Mistress Brask had the cake made a week since.
She never!
She says she'd only noticed. Noticed! She's had the sugar hid since Michaelmas.

@ guard > guard ; d=26
He took the crust out of the baby's hand.
What for?
To look at it. Like it ought to have been written down somewhere.
...Give me the first rank at the gate. I'll ask the serjeant tonight.

@ Ser Bryn Oakes > Ser Wat Dunmore ; d=27
If I'm not by him tomorrow, you are.
Yes.
You don't move. Whatever comes.
I am quite good at that.

# ---- after ----
@ servant > servant ; grief
His chair's still by the fire.
Leave it.
I wasn't going to move it. I was only looking.
We're all only looking.

@ Master Godwin Pike > Mistress Hilde Brask ; grief
You have laid his place.
I have. Say something about it, Master Pike.
I was going to say that the knife is on the wrong side. He was left-handed.
...So he was. Thank you, Godwin.

@ Wilf > Col ; grief
There's sixty-two lamps.
You counted?
He counted. Every night. Somebody's got to know there's sixty-two.
I'll come with you. I can hold the taper.

@ guard > guard ; grief
A storeman. With the standard.
Never touched the ground.
I've been nine years a soldier.
I know. Me too. Don't.

@ Prince Tam > Princess Wren ; grief
Have you found it? The thing in the fourth clause?
Not yet. Don't help.
I wasn't going to help. I was going to sit here.
...You can sit here.

@ Pip > servant ; grief
I had a jest for today. A good one.
Go on, then.
No. He'd have laughed, that's the trouble. I'd hear the place where it should go.
`);

Talk.talk('town', `
@ any > any
How's trade?
Can't complain.
You always complain.
I said I can't. I didn't say I wouldn't.

@ any > any
It'll rain.
You said that yesterday.
And I'll be right one of these days, and then you'll see.

@ fem > fem
Is that a new shawl?
It's the old one turned.
It turned well.
It's had the practice. So have I.

@ man > man ; at:tavern
Whose round is it?
Yours.
It was mine last time.
It's a small town. It comes back round quick.

@ man > man ; at:tavern
I'll tell you what's wrong with this kingdom.
Go on.
...I've forgot. Give me a minute. It was very clear before the third cup.

@ j:inn > any ; at:tavern
That's four you've had.
It's three.
I count them. You only drink them. Which of us is likelier right?

@ any > any ; at:tavern,drunk
I love this town.
You said it was a midden, at noon.
It's my midden. That's what I'm saying.

@ any > any ; at:tavern,hi
I'll say this for the king.
Here it comes.
He comes down the hill. That's all. The old one never knew we had a hill.
! ...And there he is. Coming down it. Your Grace!

@ any > any ; at:tavern,lo
A king's a king. They're all the same from underneath.
Hush.
I'll not hush. I've paid my tax. That's bought me an opinion.
! ...I've finished having it now, Your Grace.

@ any > any ; hooded,hi
What d'you make of the king, then?
He'll do. Better than do. He looks at you.
The old one looked at the wall behind you.
This one looks. It's uncomfortable. I like it.

@ any > any ; hooded,mid
The king? I've not made up my mind.
It's been six months.
I'm a slow buyer. Ask my wife.

@ any > any ; hooded,lo
He was in the square yesterday, the king. Buying pies. Smiling.
It's cheap, smiling.
Cheaper than bread. I notice which one he's giving out.

@ any > any ; hooded,d>=22
He brought them home. Four hundred.
I know. I saw the carts.
So whatever I said about him at Michaelmas, I never said it.
You said it twice.
Then I never said it twice.

@ j:baker > any ; at:market
A farthing more? For that?
Flour's up.
Flour's always up. Does it never come down for a rest?

@ j:fish > fem ; at:market
Fresh this morning!
It's looking at me like it's been dead a week.
That's its natural expression. It was a gloomy fish.

@ j:stall > any ; at:market,market
Best in Underwall!
You're the only one in Underwall that sells them.
That's how I know.

@ fem > fem ; at:well
Did you hear about the cooper's wife?
No!
Nor did I. I was hoping you had.

@ fem > fem ; at:well,f:realm_fever
Are you boiling yours?
Every drop. It tastes of pot.
It's the bath-keeper up at the keep says to. A bath-keeper!
She was right about the Tanners' Row well. I'm boiling.

@ any > j:church ; at:church
Father, is it wrong to pray for rain on a neighbour's hay?
It is wrong to pray for it by name.
...What if I only describe the field?

@ old > old
I remember when this was all fields.
It's still all fields.
I remember when there was more of them.

@ old > kid
When I was your age we'd no shoes.
I've got shoes.
I can see that. I'm saying you've been spoiled.

@ kid > kid
I'm the king.
You were the king yesterday.
I'm the king AGAIN. That's how kings work.
! It's the real one! ...You do it. You bow. I'm the king.

@ kid > kid ; d>=22
What was your number?
Two thousand and something. I'm not it any more.
What are you now?
Tib. Do you want to see how far I can spit?

@ j:smith > any ; at:smithy
Another spearhead?
Another forty.
I'd sooner make you a gate hinge.
So would I sooner want one.

@ j:land > j:land
How's the barley?
Don't ask it. It can hear.
...How's the thing that's not barley?
Middling. Thank you for asking it careful.

@ j:water > any ; at:quay
What's come up the river?
Wool out, salt in, and a rumour.
What's the rumour?
I only carry them. I don't open them.

# ---- the story ----
@ any > any ; d=2
The little princess.
I know. I've not the heart to shout "onions".
Nobody has. Listen to it. You can hear the mill from here.

@ any > any ; d=3
She's mending! The fever's broke!
And he fetched the herb himself. Before light.
I'd a mind to dislike him, you know. He keeps making it hard.

@ any > any ; d4-6
Did you see their hands? Three strokes and a bar.
I gave one a loaf. He looked for who to pay.
That's what's been done to them. They think everything's owed.

@ any > any ; d=6
Are you going inside the wall?
I've sent the little ones. I'm staying. It's my door.
Then I'm staying. I'll not have you say you stayed and I didn't.

@ any > any ; d=8
We held.
We did.
Eleven, though.
Aye. I keep saying "we held" so I don't say the other.

@ any > any ; d9-10
Pell. Buying children out.
With MY window tax.
Do you want it back?
...No. Damn him. No, I don't.

@ any > any ; d=15
I was for peace.
So was I. Forty years for it.
A stone under a nursery.
I know. I've put the peace away. I'll get it out again after.

@ fem > fem ; d=22
We've took one. A boy. Eight.
What's he like?
He asks leave to sit down. In my kitchen. A child!
Give him a month. Mine was the same. He broke a window yesterday. I could've kissed him.

@ any > any ; d=23
Maren Dowe walked through with the two of them.
I saw.
I'd sold nothing all morning, and I didn't care. I just stood there with a cabbage.

@ any > any ; d=26
Their king rode through. Did he look at you?
At my stall. I felt it being counted.
What's it come to?
Less than he thinks. He's left out that I'd burn it sooner.

@ any > any ; d=27
Skarn, Saltmere, Aurenne. All with us.
My grandfather'd turn in his grave.
Which way?
Toward the ale, same as ever. But he'd be surprised on the way round.

@ any > any ; grief
Did you hear who it was? At the gate?
The chamberlain. With the ledger.
He asked after my mother. Every market day. By name.
...He did mine. I thought it was only mine.

@ any > any ; grief,at:tavern
That's his stool.
I know it's his stool.
I wasn't going to sit on it. I was going to put a cup by it.
...Put two. He never finished one.
`);
