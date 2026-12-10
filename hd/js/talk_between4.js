'use strict';
/* What the household says to each other, third tranche: the house's own life.  The courtships, the kitchen wedding,
 * the fool's song, the candle count, the treasurer's lists, the children's escapes, and what the chamberlain said.
 * Format as in talk_between.js: "@ A > B ; tags", then alternating lines, A first. */

Talk.talk('castle', `
# ---------------- the gate: Adam Thorn and Gil Wainwright ----------------
@ Gil Wainwright > Adam Thorn ; d<=10
How do you ask a girl a thing?
What thing?
A thing.
Ah. THAT thing. You ask it badly, lad. Everyone does. It's how she knows you mean it.

@ Adam Thorn > Gil Wainwright ; d=11
You've polished that buckle four times.
It's a dull buckle.
It's a laundry day. She hangs the sheets on the east wall at noon.
...Is it noon?
It's been noon a quarter hour. GO.

@ Adam Thorn > Gil Wainwright ; d12-18
Well?
She said "ask me again when you've a ring".
That's not no.
That's what I said! She said, "It's not yes either, Gil Wainwright, so don't go telling the gate."
And here you are. Telling the gate.

@ Gil Wainwright > Adam Thorn ; d5-22
The weaver's still stood there.
I put the stool out.
She's not sat.
She will. The day she knows. I'm leaving it out till then.

@ Adam Thorn > Gil Wainwright ; d=23
She sat.
Who?
The weaver. On the stool. With one of them on each knee.
...I've a thing in my eye.
We've both a thing in our eye. Watch the road.

@ Gil Wainwright > Adam Thorn ; d>=3,d<=27
How many's that today?
Sixty-one in. Two geese. One bishop's letter.
You count the geese?
Since the first of the month, lad, I count the geese.

@ Adam Thorn > Gil Wainwright ; pre,d>=4
Master Thistlewood's been at the hinges again.
Oiled them?
Counted them. Then oiled them. Then wrote it down.
There's six. There's always been six.
And now it's in a book that there's six.

@ Gil Wainwright > Adam Thorn ; d=29
The ring came. From the goldsmith. With a note.
What's it say?
"For the gate. Ordered and paid. A.T."
...
He ordered it the week before, Adam. He KNEW I'd not the money.
Then wed her, lad. And name the first one right.

@ Adam Thorn > Gil Wainwright ; grief
I keep leaving the wicket for him.
He came in by the wicket?
Every night. Ten of the clock. "All present, Thorn?" I'd say, "All present." He'd say, "Then so am I."
Leave it open.
I mean to.

# ---------------- the laundry: Bess and Clary ----------------
@ Bess > Clary ; d<=10
That gate lad's sheet-watching again.
He is not.
He's been on that wall an hour. There's nothing up there but sheets and you.
Then he likes sheets.

@ Clary > Bess ; d=11
He asked.
He never.
On the east wall. With his hand out. Nothing in it. He said he'd the ring "in mind".
And you said?
I said I'd my answer in mind, and they could meet when the ring did.

@ Bess > Clary
Whose is this? It's all ink.
Wilf's.
And this? It's all jam.
Col's.
And this, with the hem let down a hand?
The Prince. He's grown in the night again.

@ Clary > Bess ; pre
Master Thistlewood sent his cuffs down.
Inky?
Not a mark. He rules a line and it stays ruled.
Then what are they down for?
"Routine", he said. He washes clean cuffs. On a list.

@ Bess > Clary ; d>=10
A letter from Jem.
From the Sea-Mew? What's he say?
"Dear Mam, I am well, the sea is big." That's all of it.
That's a boy's letter. That's a long one, for a boy.

@ Clary > Bess ; d=25
Marta's dress wants pressing.
It's pressed.
It wants pressing AGAIN. She sat down in it.
She's been stood up since four so as not to!
She forgot. Tobin said a nice thing, and she sat.

@ Bess > Clary ; d=29
The black's dry.
All of it?
Fifty-two armbands. I cut up the old Lent hangings.
Who said to?
Nobody. Nobody had to.

@ Clary > Bess ; d>=29
I found his handkerchiefs in the basket. Twelve. Folded.
He sent them down Sunday week. Before.
What do I do with them?
Wash them. Iron them. Put them back on his shelf. Same as always.
...All right.

# ---------------- the pages: Wilf and Col ----------------
@ Col > Wilf
What's seven eights?
Fifty-six.
You didn't even think!
I thought very quickly.

@ Wilf > Col ; pre,d>=6
He let me carry the green ledger.
He NEVER.
To the door. Both hands. He said, "Not by the spine, Wilf."
What's in it?
Everything. I think everything's in it.

@ Col > Wilf ; d<=27
When I'm herald I'll have a staff.
You'll drop it.
Master Tuck drops it.
Master Tuck drops it with DIGNITY. You'd just drop it.

@ Wilf > Col ; d=13
Forty candles over. In the chapel count.
So?
So candles don't go over. They go under. People take them.
Maybe somebody gave some.
...Nobody gives candles and doesn't say.

@ Col > Wilf ; d>=16,d<=27
The Prince rode out! With the short sword!
I saw.
He did everything right except the gate.
What happened at the gate?
Merrylegs stopped to think. She's allowed. She's carried three princes.

@ Wilf > Col ; d=27
Jess wrote her name in the household book.
The real book?
The real one. Master Thistlewood ruled her a line.
Was it straight? Her name?
No. He said it was the best entry of the quarter.

@ Col > Wilf ; d=29
You've got his pencil.
He left it on the ledger. With a note.
What's the note say?
"Sharpen daily. Round up."
...Are you going to cry?
I'm going to sharpen it.

@ Wilf > Col ; d>=29
I did the morning count.
All of it? On your own?
Loaves, lamps, blankets, boots.
Was it right?
I did it twice. He'd have done it once. It was right both times.

# ---------------- the chapel brothers ----------------
@ Brother Luke > Brother Benet ; d<=23
You were flat in the Te Deum.
I was not flat. The Te Deum was sharp.
The Te Deum has been where it is for nine hundred years.
Then it has had time to drift.

@ Brother Benet > Brother Luke ; d<=23
Who moved the hymn board?
Nobody moves the hymn board.
It was a hand to the left this morning.
Then you were a hand to the right.

@ Brother Luke > Brother Benet ; d>=8,d<=27
There's a boy sings on the chapel steps.
The Fen boy?
He has the third part of the Compline hymn. By ear. Nobody taught him.
We have never HAD a third voice.
We have now. He's outside. In the cold. Being one.

@ Brother Benet > Brother Tam Oswin
The psalter is missing a leaf.
It is not missing. I know precisely where it is.
Where?
Under the Princess's pillow. She is returning it Thursday.

@ Brother Tam Oswin > Brother Luke
Somebody has written in the margin of the Chronicle.
In ink?
In pencil. "This is wrong. See the treaty, clause nine."
A child's hand?
A child's hand. And, God help us, she is right.

@ Brother Luke > Brother Benet ; d25-28
Do we sing tonight?
We sing every night.
With him in the stall? After what he did?
He is in the stall because the King put him there. Sing, brother. It is not our judgment.

@ Brother Benet > Brother Luke ; grief
A second candle at the founder's tomb.
For the chamberlain.
It is not in the rule.
Then I shall put it in the rule. Give me the pen.

@ Brother Luke > Brother Benet ; d=30
The boy sang the third part. Inside. In a surplice.
It was too long for him.
He stood on a hassock.
It was the best Compline of my life, brother, and I was flat throughout.
You were. I did not like to say.

# ---------------- the kitchen ----------------
@ Mistress Hilde Brask > Master Godwin Pike ; d<=21
Six pounds of butter for the high table.
Four.
SIX. It's a sauce, not a penance.
Four, and I shall write "six requested".
Write what you like. I'll cook what I like.

@ Master Godwin Pike > Mistress Hilde Brask ; d=22
I shall carry the trays up tonight.
You? You've not carried a tray in thirty years.
I carried them for eleven. Before the ledgers. I was a scullion in this kitchen, madam.
...You never said.
You never asked. Which tray is heaviest?

@ Mistress Hilde Brask > Master Godwin Pike ; d>=23
Six pounds of butter.
Six. Entered.
...You're not going to fight me?
I carried the sauce up. I saw their faces. Six, Mistress Brask. Possibly seven.

@ Tobin > Marta ; d<=18
I saved you the end of the loaf.
The crusty end?
The crusty end.
You always save me the crusty end.
...Yes. I do.

@ Marta > Tobin ; d=19
You've burnt the onions.
I've a thing to ask.
Ask it while you stir.
Will you marry me?
...Now I'VE burnt the onions.

@ Tobin > Marta ; d20-24
I've to make a speech. At the wedding.
Say you love me and sit down.
That's eight words.
It's the right eight.

@ Mistress Hilde Brask > Tobin ; d20-24
Stay out of the cold larder.
Why?
Because I say.
There's a cake in there.
There is NOT a cake in there, and if you tell Marta there isn't, I'll skin you.

@ Marta > Tobin ; d=25
You cried in your own speech.
I didn't.
You said, "I love her, and", and then you made a noise like a kettle.
I got the first three words out.
They were the right three.

@ Jess > Marta ; d>=8,d<=26
What's that letter?
Which?
The one like a gate. In "Marta".
That's an M.
There's one in my name too? No. There isn't. I want one.

@ Mistress Hilde Brask > Jess ; d=27
You wrote your name in the book?
Yes, mistress.
Show me. On the table. In the flour.
J. E. S. S.
...Leave that. Nobody wipe that table. I'll knead round it.

@ Tobin > Jess
Who ate the Prince's tart?
The Prince.
It was for supper!
He said he was "testing it for the King".

@ Old Perrin > Master Godwin Pike
The '09 is down to eleven bottles.
Twelve, by my book.
Eleven. One was "inspected".
By whom?
By the cellarer. For soundness. It was sound.

@ Old Perrin > Mistress Hilde Brask ; d>=26
I've a bottle put by.
You've four hundred bottles put by.
One. From the old king's coronation. For a day worth it.
And?
I've not opened it. I keep thinking the day's tomorrow.

@ Mistress Hilde Brask > Master Godwin Pike ; d=29
I made his porridge.
Mistress Brask.
Twenty years. Salt, no honey. I'd it in the bowl before I remembered.
What did you do with it?
I ate it. Stood up. It needs honey. I never knew.

@ Master Godwin Pike > Old Perrin ; grief
The coronation bottle.
I've opened it.
For the Honours?
For the staff hall. One thimble each. He'd have said that came to fifty-two exactly.
Does it?
I measured.

# ---------------- wardrobe, chambers and nursery ----------------
@ Alys Fenn > Nan Rudd
The King's put the plain coat on again.
He likes it.
He's a King. He's forty coats.
He's ONE coat, Alys. The other thirty-nine are your hobby.

@ Nan Rudd > Alys Fenn ; d<=27
There's a step on the east stair that sounds hollow.
Which?
The ninth.
Leave it be.
I only said it SOUNDS...
Leave it be, Nan. It's the Princess's. We don't know about it.

@ Dame Ottilie > Nan Rudd
Have you seen the Prince?
No, Dame.
Have you seen a rope of sheets?
...Yes, Dame.
Where?
Going out of the nursery window, Dame.

@ Dame Ottilie > Alys Fenn
Forty years I have kept a nursery.
And lost how many?
None. Mislaid, daily. Lost, never.
Where's the Prince now?
Mislaid.

@ Alys Fenn > Dame Ottilie ; d=16
He rode today.
He did.
You watched from the window with your hand at your mouth.
I had a cough.
You had a Prince going out of a gate on a horse.

@ Dame Ottilie > Nan Rudd ; d=23
The baby spoke.
What did she say?
"Bo."
What's Bo?
Nobody knows. The Queen wept. The King asked if it was a place.

@ Nan Rudd > Alys Fenn ; d14-15
The stone came down under the nursery floor.
I know.
Dame Ottilie never moved. She sat on the bed with all three, and she told them it was thunder.
Did they believe her?
The Princess said, "It's a trebuchet, Dame." And Dame Ottilie said, "Then it is a RUDE one."

@ Alys Fenn > Nan Rudd ; d=29
I've put out the black.
For the King?
For all of us. I stitched the bands last night.
Fifty-two?
Fifty-three. I'll not say who the odd one's for.

# ---------------- garden ----------------
@ Joss Harrow > Mun
What's that?
A weed.
What's it called?
...A weed?
Groundsel. Learn its name before you kill it. It's only manners.

@ Mun > Edda
I found a coin in the rose bed.
Whose head's on it?
A man with a beard.
They've all a beard. Give it to Master Harrow.
He said keep it. He said the garden pays who it likes.

@ Joss Harrow > Edda ; d<=24
The old pear's budding late.
It budded late last year.
It's ninety years old. It does as it likes.
Like somebody else.
I'm sixty-one. I've thirty years of doing as I like to go.

@ Edda > Joss Harrow ; d2-3
The King came for feverwort.
We've none. It's a moor plant.
I told him. He went for the moor.
In the dark?
In the dark. He never even took a basket.

@ Edda > Mun ; d>=4
Take this basket to the gate.
What's in it?
Mint, for the water. Comfrey, for their feet. They've walked from the Fen.
Who said to?
Nobody. Go on.

@ Joss Harrow > Mun ; grief
Cut the white roses.
All of them?
All. For the meadow.
There'll be none for the Queen's table.
The Queen sent to say cut them. Go on, lad. Long stems.

# ---------------- stables ----------------
@ Hale Garrick > Kit
What's a horse want, first?
Oats?
Water. Then hay. Then oats. Then somebody to tell it that it's handsome.
Do they know?
The grey knows. The grey's insufferable.

@ Dunstan Reeve > Hale Garrick
The black's kicked the door again.
He wants work.
He wants blood.
Same thing, in a destrier. Walk him. Don't let him see the pony; he thinks it's laughing.

@ Kit > Rafe ; d<=11
You always hang the lantern on that hook?
Every night.
It's rusted near through.
It's held ten years.
That's what I mean.

@ Kit > Rafe ; d12-16
Nobody's blaming you.
I know.
The hook broke. It was rust. I SAID it was rust.
I know. I hung it, though.
And I got the grey out. We're even. Eat your bread.

@ Hale Garrick > Dunstan Reeve ; d=16
Merrylegs for the Prince.
She's twenty if she's a day.
She's carried three princes and never hurried for one.
And if he wants to gallop?
Then he'll learn what she thinks of that. It's half of riding.

@ Dunstan Reeve > Kit ; d=27
Every horse shod?
Every one.
Feeds bagged? Spare girths?
Twice. Master Thistlewood came round with the list.
Then it's done. He doesn't come round twice.

@ Hale Garrick > Dunstan Reeve ; d=29
The chamberlain's old mule is off its feed.
The one from Harkness? It must be twenty.
It keeps looking at the yard door.
What'll you do?
Best stall. Warm mash. Don't tell me it's a mule. I know it's a mule.

# ---------------- bath house and physic ----------------
@ Greta Voss > Master Lorcan Reed ; d<=7
Boil the water.
Madam, the fever is in the air.
Then boil the air. But boil the water first.
On whose authority?
Twenty years of who got sick, Master. It's written on the wall. Voss, on Wells.

@ Master Lorcan Reed > Greta Voss ; d>=8
I have come to ask what else I am wrong about.
Sit down, then. It's a list.
How long a list?
Three things today. You can only swallow so much at once.

@ Greta Voss > Alys Fenn
The King takes his bath too hot.
He's a soldier. He thinks it's meant to hurt.
It's a bath. It's not a campaign.
You tell him.
I HAVE told him. He said "noted". He's been at Master Thistlewood's words.

# ---------------- the garrison ----------------
@ Serjeant Hob Carter > Ned Hallow
Hallow. What's wrong with your face?
My boots, Serjeant.
Your boots are on your feet.
That's what's wrong with them, Serjeant.

@ Ned Hallow > Bran Dyer ; pre
I put in a complaint about the boots.
To who?
The chamberlain. In writing.
What did he say?
"Complaint entered. Now find another. A.T." I've got it pinned over my bed.

@ Tom Hackett > Jon Sutter
Odds or evens?
On what?
Whether Hallow complains before the bell.
That's not a wager. That's a calendar.

@ Jon Sutter > Tom Hackett ; d>=9
What's that say?
Where?
On the gate. I've walked under it six years.
"Harrowmark holds."
...Is that all? I thought it'd be longer.

@ Simm Carter > Will Garth ; night
Did you hear that?
Owl.
That was never an owl.
Simm. It's been an owl every night for a month.
It only has to not be an owl the once.

@ Will Garth > Bran Dyer
I've a verse.
Go on.
"The moon upon the battlement doth shine / And so do I, for I am on at nine."
...
It's not finished.
It is, Will. It just doesn't know it.

@ Bran Dyer > Rafe Cotter
There's a hare on the glacis. Every dawn.
Shoot it.
I'll not. It looks at me.
Everything looks at you. You're a sentry.
This one looks like it's counting.

@ Rafe Cotter > Hugh Fenner
How d'you stand it up here?
I'm Fen-born. It's flat for forty miles. This is the first time I've seen where I'm from.
I'm hill-born. I can see my father's smoke. And I still feel sick.
Then don't look down. Look out. There's more of it.

@ Edd Marsh > Tom Hackett ; d>=5
THERE'S A GIRL AT THE DAIRY.
Why are you shouting?
I'M NOT SHOUTING.
Edd. The whole wall knows about the girl at the dairy.
...Does she?

@ Hugh Fenner > Rafe Cotter ; d4-22
I light a lantern on the north tower. Nights.
What for?
Reedmere's that way. My sister's that way.
She'll not see it. It's thirty mile.
No. But it's lit.

@ Oswin Pell > Tom Hackett ; d>=9
They stood me a drink. On my uncle's name.
The taxman?
Forty-one children he bought back. With the money everyone said he stole.
So what did you do?
I drank it. And then I went and found him, and I stood him one.

@ Serjeant Hob Carter > Simm Carter ; night
North tower stretch. Midnight.
Yes, Serjeant.
I'll be along about then. You'll hear humming.
What'll you hum, Serjeant?
Whatever comes. So you'll know it's me and not the dark.

@ Tom Hackett > Oswin Pell ; d>=8,d<=28
My brother Hal's on the roll. The eleven.
I know, Tom.
I owed him two shillings.
...
The chamberlain's paid it. To Hal's widow. A penny a watch off my pay, till it's square. He never asked. He just wrote it down.

@ Will Garth > Jon Sutter ; d=15
Every east window lit, and no man told us to.
What's that?
Last night. After he said "we march". I looked back at the barracks.
That's good, that is.
It's the only true line I ever wrote.

@ Serjeant Hob Carter > Ned Hallow ; d=27
Boots, Hallow?
No complaint, Serjeant.
...Say that again.
The chamberlain looked at them himself. He said they'd see me home. I'll not complain of a thing he's passed.

@ Ned Hallow > Tom Hackett ; d=29
They held.
What did?
My boots. To the Gate and back. He said they'd see me home.
Aye.
I'd give them both to have him say "now find another".

@ Simm Carter > Will Garth ; grief,night
I'm not afraid tonight.
No?
There's a candle in the chamberlain's window. Somebody's lit it.
Who?
I don't know. But the dark's got somebody in it.

# ---------------- knights ----------------
@ Ser Bryn Oakes > Ser Wat Dunmore
Your squire dropped his shield.
He's twelve.
I was twelve. I dropped mine. My master made me sleep with it.
Did it help?
No. But I've never dropped it since. I've also never slept well.

@ Ser Isolde Marrin > Ser Corwin Hale ; d<=11
You ride too far ahead.
Somebody has to.
Nobody has to. The line has to.
The line's slow.
The line's alive, Corwin.

@ Ser Corwin Hale > Ser Isolde Marrin ; d12-14
Two engines. Burnt to the axles.
And the stable roof with them.
That was a spark.
It was YOUR spark. Go and say so to the boy who thinks it was his lantern.

@ Ser Wat Dunmore > Ser Bryn Oakes ; d=10
Who's the King backing in the lists?
Nobody. He's judging.
He ought to ride.
He's ridden where it counts. Let him sit down for once.

@ Ser Bryn Oakes > Ser Isolde Marrin ; d=27
The Host's fed, shod and blanketed.
You sound surprised.
Thirty years I've marched, and never once started with enough boots.
That's the chamberlain.
That's the chamberlain. I'd swap a hundred lances for him.

@ Ser Isolde Marrin > Ser Bryn Oakes ; d=29
You saw it?
I was ten yards off. The bearer went down. The standard was going.
And?
And a man of fifty, with a pencil behind his ear, got under it. I was ten yards off, Isolde. Me.
You were holding the line.
He was holding the kingdom.

@ Ser Wat Dunmore > Ser Corwin Hale ; grief
What do we do, for a man who wasn't a knight?
We stand.
Where?
Behind the kitchen. Behind the pages. We go last, Wat. They were his.

# ---------------- the council ----------------
@ Ser Humphrey Gault > Lord Aldous Finch
No.
I have not yet spoken.
I am saving time.
Then I shall save more, and not thank you.

@ Lord Aldous Finch > Ser Humphrey Gault
There is precedent.
There is always precedent. There is never money.
One might say the precedent IS that there is never money.
...Enter that. That is the first useful thing you have said this year.

@ Lady Sabine Crowe > Ser Humphrey Gault ; d>=3
You keep a list of everything the King has spent.
Naturally.
And a second list. Of what it bought.
...Who told you?
Nobody. You have begun to hum while you write. A man does not hum over one column.

@ Lord Aldous Finch > Lady Sabine Crowe ; d>=18
You have left off the glove.
I have.
May one ask...
One may not. But thank you, my lord. You are the only one who looked at my face first.

@ Ser Humphrey Gault > Lady Sabine Crowe ; d>=23
There is a drawing on my wall.
Of you. With a large head. Holding a bean.
You have SEEN it?
Ser Humphrey, the whole castle has been in to see it. You have had more visitors this week than in thirty years.

@ Ser Humphrey Gault > Lord Aldous Finch ; pre,d>=6
The chamberlain has asked for forty more blankets.
And you said no.
I said no. He thanked me.
And then?
And then there were forty more blankets. I cannot find where from. I have looked for a WEEK.

@ Lord Aldous Finch > Ser Humphrey Gault ; grief
I am told that you have initialled his ledger.
"Seen. H.G."
It is not your habit to pass another man's sums.
It is not my habit to find them right.

@ Lady Sabine Crowe > Lord Aldous Finch ; grief
I had no file on him.
On the chamberlain? You have a file on me.
On everyone. He had nothing to put in it.
What will you put in it now?
One page. I have written it four times. It keeps coming out as a list of what he did for other people.

# ---------------- the hall: the fool and the herald ----------------
@ Pip > Rowan Tuck
Announce me.
You are a fool.
That'll do! Loud as you like.
...I meant it as a description.
Everyone does, Master Tuck. That's why it's a living.

@ Rowan Tuck > Pip
I announced a goose today.
With the staff?
With the staff. Three knocks.
What style?
"A goose, of Underwall." It stood very straight.

@ Pip > Rowan Tuck ; d<=26
I'm making a song.
On whom?
The King.
A kind one?
A true one. I've only the first line. It keeps coming out kind.

@ Rowan Tuck > Pip ; d=10
Fourteen knights to announce, and each with four names.
Shorten them.
One cannot SHORTEN a knight.
Ser Corwin's horse did, last year.

@ Pip > Rowan Tuck ; pre
I've a jest about the chamberlain.
Is it cruel?
It's about spoons.
He will pretend not to mind.
That's the whole joy of it. He pretends beautifully.

@ Rowan Tuck > Pip ; d=30
I am to call the roll at the Honours.
All of them?
All. And his, above the knights.
Can you do it?
I have a voice that carries to the gatehouse, fool. I do not know that it will carry over that.

@ Pip > Rowan Tuck ; grief
I finished the song.
The King's?
It came out as two. One for him. One for the man stood behind him with a list.
Will you sing it?
The second verse. When I can get through the first.

# ---------------- the family ----------------
@ Princess Wren > Prince Tam
You can't be a knight AND a dragon.
Why not?
Because who would you fight?
Me. I'd be very evenly matched.

@ Prince Tam > Princess Wren ; d>=3
Were you scared? When you were ill?
No.
Not even a bit?
I was too hot to be scared. Papa was scared. I could hear his boots.

@ Princess Wren > Prince Tam ; d>=6,d<=27
Master Ambrose made you clerk of stores.
Of the SIEGE stores.
What do you count?
Arrows. There's nine thousand and four. I counted the four twice.

@ Prince Tam > Princess Wren ; d=16
Did you see me ride out?
I saw the gate.
Merrylegs stopped. I didn't stop her.
She stopped and you stayed on. Ser Wat says that's the harder half.

@ Queen Elinor > Princess Wren
Where is the Chronicle?
In the library.
And the leaf that was in it?
...Also in the library. In a manner of speaking.
In what manner?
In the manner of being under my pillow.

@ Queen Elinor > Prince Tam
Why is there a frog in the font?
It wanted christening.
What did you call it?
Ser Humphrey. It said "no" to everything.

@ Princess Wren > Queen Elinor ; d>=19,d<=27
Grandmama counts the spoons.
She does not.
She does. Out loud. In Aurennais.
...She thinks we cannot follow.
I can count to forty in Aurennais now. From spoons.

@ Prince Tam > Princess Wren ; d=29
Who'll count things now?
Wilf.
Wilf's only a page.
Master Ambrose taught him. I asked. He said, "Round up, and write it large."
...I'll help. I can do arrows.

@ Princess Wren > Queen Elinor ; grief
I found a thing in his ledger.
Wren. That is not yours to read.
It's a page with our names. And how tall we were, every birthday.
...
He rounded up, Mama. Every year. I was never that tall.

# ---------------- anyone below stairs ----------------
@ servant > servant ; d=25
Is it true about the cake?
Three tiers. Brask hid it a week in the cold larder.
From Tobin?
From EVERYONE. She threatened the cat.

@ servant > servant ; d>=12,d<=26
Is the laundry girl wed yet?
No ring yet.
What's he waiting on?
Money. He's a gate guard. He's saving a penny a watch.

@ servant > servant ; d<=27,pre
The chamberlain knows my mother's name.
He knows everyone's mother's name.
How?
He asked. Once. Eleven years ago. And he wrote it down.

@ servant > guard ; d>=20,d<=24
They say there was a man in the nursery wing.
There was.
Who?
If we knew that, I'd not be stood at this door all night. Go to bed. Lock it.

@ servant > servant ; d=31
They're judging the goose today.
After everything? A goose?
The King said it's been waiting a month, and a kingdom that can't find time for a goose isn't worth winning.
...I like him.
We all like him. Don't tell him. He gets embarrassed.
`);
