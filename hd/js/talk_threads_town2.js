'use strict';
/* Six more of Underwall's own stories.  Format as in talk_threads_town.js. */

Talk.thread('baker_gate', 'Leofric Dale', 'Bread for the gate', `
@ 4
? : "Your Grace. I've sent forty loaves up to your gate. For them from the Fen." The baker is floured to the elbows and defiant. // "Nobody ordered it. The guild'll say I'm undercutting. I say you can't undercut a thing you're giving away."
> (kind) Send the reckoning to the castle. You shall not bake at a loss. => "I'll not." He shakes his head. "It's mine to give. But if a sack of flour were to turn up at my door, unmarked, I'd not ask whose."
> (fair) The guild shall hear from me that it was well done. => "Then they'll want to have thought of it first." A slow grin. "Good. Let them. There's three more ovens in this town."
@ 9
? : "The guild met, Your Grace. About my loaves." He wipes his hands. "The butcher's sending bones for broth. The cheesewoman's sending rind. The greengrocer's sending whatever she's quarrelled with." // "I'm not undercutting any more. I'm a COMMITTEE."
> (wry) God help the Fen. They have been taken up by a guild. => A bark of laughter. "They've been voted on, Your Grace. Carried, with one against. The one against was me. I liked it better when it was only my idea."
> (kind) One man with an oven began it. I shall not forget which. => "Don't say so in the guildhall." He is pleased. "Say so to my wife. She's been telling me I'm soft since the wedding. Now she can say the King agrees."
@ 17
? : "There's a girl comes down from the gate for the bread now. Eight or nine. Marked." The baker holds up his own right hand. // "She counts the loaves. Out loud, in threes. Then she says, 'Forty. Received in good condition.' Like a clerk." // "It's what they said to her, isn't it? When they took her in."
> (kind) Then give her a better thing to say. What does a baker say? => "'Mind, they're hot.'" He thinks. "I'll teach her that. 'Forty. Mind, they're hot.' It's not much." A breath. "It's what my father said to me." +baker_hot
> (soldierly) It is. We march to put an end to it. => "Then march well." He goes back to the trough, hard. "And I'll have bread on the wagons that'll keep a fortnight. Twice-baked. It's like eating a door, but it gets there."
@ 23
? f:tm_baker_hot : "She came this morning, Your Grace. The girl. With her mother, off the carts." His voice is thick. // "She counted. In threes. And she said, 'Forty. Mind, they're hot.' And her mother laughed. I don't think that woman had laughed in two years."
? : "She came this morning, Your Grace. The girl who counts. With her mother, off the carts from Fenwick." His voice is thick. // "She didn't say 'received'. She only held on to the woman's skirt and pointed at me, and said, 'That's the bread man.'"
> (kind) The bread man. I should take that over any title I have. => "So should I." He is not ashamed of his eyes. "She's to have a bun. Every morning. Till she's grown. I've told my boy: when I'm dead, it's in the will." {spirits:2} !baker_bun
> (fair) What does the town owe you for a month of bread? => "Nothing. I've had it." He nods at the door, where a small floury handprint is on the post at the height of a child. "I'm not washing that off." {commons:1} !baker_bun
`);

Talk.thread('chandler_sunday', 'job:chandler', 'Seven candles', `
@ 8
? : "Your Grace, you're a man. May I ask you a thing about men?" The chandler is trimming wicks, briskly. // "A man who shuts his shop at four comes in every day for six candles. He's bought two hundred and ten. What does he want?"
> (wry) Not candles. => "No." Snip. "I'd got that far. I'm a chandler; I know what a candle's for, and he hasn't the hours." She almost smiles. "He's a goldsmith. He could look a duchess in the eye. He can't look at me."
> (kind) To be in your shop for the length of a purchase. => "That's what my sister says." She sets the knife down. "It's a dear way to do it. I've begun giving him the seventh free. He's not noticed. He's never once counted them."
@ 14
? : "I asked him, Your Grace. Straight out. 'Master Clutterbuck, what do you do with them all?'" She is laughing before she can finish. // "He said, 'I have a great deal of reading.' I said, 'What are you reading?' He said, 'I forget.'"
> (kind) He is a careful man who has never had to say a plain thing. => "He makes rings for other people to say it with." She shakes her head. "A grown man, and he's never had one on his own bench with a name for it. I could shake him. I'd rather not have to."
> (wry) Ask him what happened at the end of the book. => "I DID. He went the colour of a brick and bought another six." A sigh. "I'll be the richest chandler in Harrowmark, and die an old maid, of candles."
@ 21
? : "He came in, Your Grace. He didn't ask for candles." The chandler has stopped pretending to work. // "He said he'd candles enough to light the church. He asked would I walk to the green, Sunday. In daylight. 'No candles at all,' he said. He'd PRACTISED it."
> (kind) And what did you say? => "I said, 'What took you two hundred and ten candles?' He said the King's chamberlain had been in about a ring for a gate lad, and he'd thought: that boy's half my age, and braver than I am." +chandler_yes
> (wry) Daylight. Bold of him. => "For him it's a cavalry charge." She laughs. "I said yes. He dropped his hat. I'd no idea a man could be that relieved and still standing."
@ 30
? grief : "We walked, Your Grace. To the green. Twice now." She is quieter than you have seen her. "The second was the day the news came. We didn't talk. We only walked round. It was the right thing to do with it." // "He's making a small thing. For the chamberlain's stone. A gold tally stick, no longer than your finger. He says the man paid on the day, always, and somebody ought to mark it."
> (kind) And for you? Is he making anything? => "He says he can't. He says his hands shake when it's mine." A real smile. "So I'm to have a plain band from the pedlar, and he's to spend his life being sorry. I can live with that." {spirits:2} !gold_candle
> (fair) A tally stick in gold. He would have asked what it cost. => "Luke says it's entered as 'owed'." She nods slowly. "This whole town's got a column like that. You'll not find it in a ledger. Ask at any door." {commons:1} !gold_candle
`);

Talk.thread('reeve_figures', 'Martin Rede', 'Plain figures', `
@ 3
? : "Your Grace. I'm the reeve. I count the grain." He has a tally stick in each hand, like a man about to be attacked. // "Your father's steward liked a round number. I learned to give him one. I've given round numbers nine years. I'd like to know if you want the true ones."
> (fair) The true ones. Always. Even when they are ugly. => "They're ugly." He breathes out. "There's a third less in the east bay than the book says. It's been a third less since the wet year. I've been carrying it forward like a dead man at a wedding."
> (shrewd) Who else knows the book is wrong? => "The rats. And me." A grim little smile. "And now a king. That's the widest it's ever been known, and I feel better for it than I have in nine years."
@ 10
? : "I sent the true count up, Your Grace. I didn't sleep." The reeve produces a folded paper as if it were hot. // "It came back next morning. A tick, in green ink, at every line. And at the bottom: 'Thank you. This is the first figure from the granary I have been able to use. A.T.'"
> (kind) He means it. He has wanted that number since we came. => "I've read it forty times." He folds it again along the same creases. "Nobody thanks a reeve, Your Grace. We're the man who says there isn't enough. He thanked me for saying it."
> (wry) You will get a great many more questions now. => "I've had eleven. In three days." He looks ten years younger. "Good ones. 'What does a wet August cost us in seed?' Nobody ever asked me that. I've known the answer since I was twenty."
@ 19
? f:realm_hungry : "It's thin, Your Grace. I'll not dress it." He taps the stick. "But it's a TRUE thin. We know to the bushel how thin. A town can live on thin if nobody's lying about it."
? : "We're holding, Your Grace. To the bushel." He actually smiles. // "I'd a man from the Host down this morning for the wagon corn. He asked, 'Is this figure honest?' I said, 'The chamberlain's ticked it.' He never counted a sack."
> (fair) That is what a true count buys. Nobody has to check it twice. => "Nine years I was afraid of that book." He shakes his head. "I've had the false one bound up and put on the shelf, with a label: 'What we used to say.' The clerk thinks it's a joke. It's a warning."
> (kind) You were brave to send it, Master Rede. => "I was sick in the yard after." Quite cheerfully. "My wife says that's what brave is. Doing it, and then being sick in the yard."
@ 29 ; grief
? grief : "I did the count this morning, Your Grace. Same as always. I'd the paper folded to send up." The reeve stands with it in his hand. // "And I thought: who ticks it now?"
> (kind) A page named Wilf. He was taught by the same hand. Send it to him. => "The little one? Who whispers?" He considers. "Then I'll write it large. So he's not to squint." He turns the paper over. "And I'll put 'thank you' at the bottom myself. Somebody ought to start." {spirits:2} !reeve_true
> (fair) Send it to me. I shall tick it until the boy is ready. => "You, Your Grace?" He straightens like a man put on his honour. "Then it'll be right to the grain. It always was. But I'll count it twice, this once, for him." {commons:1} !reeve_true
`);

Talk.thread('draper_ribbons', 'job:draper', 'A chest of ribbons', `
@ 2
? : "Your Grace. You'll not want ribbons." The draper says it as a man who has said it to everyone. // "Nobody wants ribbons. I bought a chest of them, the spring before the old King died. Every colour. Then a year of mourning." // "And now it's to be a war. I'll be buried in that chest."
> (kind) There will be a day for ribbons. Keep them dry. => "That's what my wife says. 'Keep them dry, Adam.' Eleven months I've kept them dry." A sigh. "They're very dry."
> (wry) What does a town do with a chest of ribbons? => "Looks at it. It's the most cheerful thing in Underwall and it's shut in a box." He lifts the lid a finger: a slice of scarlet. "I open it some nights. Only to see."
@ 10
? : "The tourney, Your Grace!" He is transformed. "Favours. Every girl in the town wanted a favour for a knight, and every knight wanted to be seen with one. I sold a QUARTER of the chest by noon." // "Ser Isolde's colours went first. I'd no notion that many lads wanted a green ribbon."
> (wry) And who bought for Ser Humphrey Gault? => "One. A small girl. Grey." He holds up a finger. "She said he needed it more than the others. I didn't charge her. I'd like to have seen his face."
> (kind) A quarter gone. Then they were worth keeping dry. => "They were." He strokes the lid. "A town with ribbons on is a different town. You'd not think a yard of silk could do it. People stood up straighter."
@ 22
? : "Have you seen the Fen road, Your Grace? The carts?" The draper has the chest out on the step, wide open, and he is cutting lengths as fast as his shears will go. // "Every child a ribbon. Whatever colour they point at. I'm not selling. Don't tell the guild. I've waited a year for something these were FOR."
> (kind) Four hundred children. Have you enough? => "I've exactly enough if I cut them short." Snip. "A hand's length. That's enough to tie in your hair or round your wrist. Over the mark, some of them. I didn't suggest it. They thought of it." +ribbon_wrist
> (fair) The Crown will pay for the chest. => "The Crown will not." He does not look up. "I've been a miserable man about these ribbons for a year, and today I'm not. That's the price. It's paid."
@ 30
? grief : "The chest's empty, Your Grace. But for one roll." The draper shows it: black, a full bolt, never cut. // "I bought it with the rest. 'Every colour', the pedlar said, and I said, not black, it's bad luck in a ribbon chest. He threw it in for nothing." // "I'm cutting it for the Honours. An armband a head, for whoever asks. They're asking."
> (kind) Then the chest held everything the town needed, in the end. => "It did. Tourney, carts, and this." He measures a length against his arm. "I'll buy another, come spring. Every colour. And I'll not grumble at the black." {spirits:2} !ribbon_chest
> (fair) Cut one for me. => He cuts it, carefully, a little longer than the others, and ties it himself. His hands are steady. "There. Same as the rest of us, Your Grace. That's what he'd have wanted, isn't it? Same as the rest." {commons:1} !ribbon_chest
`);

Talk.thread('bell_rope', 'job:sexton', 'The bell rope', `
@ 6
? : "The rope's going, Your Grace. The bell rope." The sexton shows you a palm full of frayed hemp. // "I've told Father Alfred. He says the Lord will provide. The Lord's provided this one since my grandfather, and it's down to four strands." // "And there's clans coming. A town wants its bell."
> (soldierly) Ring it gently tomorrow. I shall see you have rope. => "Gently!" He is scandalised. "You can't ring an alarm GENTLY. It's all or it's a rumour." He considers. "...I'll ring it once, and loud, and pray on the downstroke."
> (shrewd) The ropewalk is on the quay. What does forty foot cost? => "More than the shrine's got. Less than a funeral." He scratches his head. "The ropemaker says he'd give it, but his sister keeps the book. I've not dared ask the sister."
@ 7
? : "It held, Your Grace." The sexton is grey with relief. "I rang the alarm at dawn and the all-clear at dusk. Two strands went on the all-clear. I felt them go. Up in the dark, like a harp." // "There's two left. I've tied a knot above the fray. It's a foot shorter. I have to jump for it."
> (wry) A sexton who jumps. The town will think it a new rite. => "The children do already. They come to watch." He is a little pleased. "I've said it's an old custom of the shrine. Nobody's old enough to tell me it isn't."
> (kind) You rang us in and out of a battle on two strands. => "I did." He stands straighter. "I'd not thought of it that way. I'd thought of it as nearly dropping a bell on the priest."
@ 14
? : "It broke, Your Grace. In the siege. On the third stroke of the alarm." He holds up the end. // "So I went up. Into the frame. And I rang it with my hands on the wheel, the whole of that night, every quarter, so they'd know on the wall that the town was awake behind them." // "I can't close my fingers. But it rang."
> (soldierly) All night, by hand. That is a soldier's watch. => "I'm past fifty and I'm frightened of ladders." He looks at his swollen hands with wonder. "I don't know who that was up there. I'd like to meet him again." +bell_hands
> (kind) Show me your hands. Master Reed shall see them. => "They're only stiff." He lets you look. "The ropemaker's sister came this morning. Forty foot of new hemp, best, and no reckoning. She said she'd lain awake and counted every quarter."
@ 30
? grief : "New rope, Your Grace. It's stiff yet. It wants a year of hands on it." The sexton looks up into the dark of the tower. // "I'm to toll for the Honours. One stroke a name. Eleven, and nineteen, and them from the Gate. And the chamberlain." // "Father Alfred says his goes last, and I'm to let it ring right out. Not damp it. Till it stops of itself."
> (kind) Let it ring out. However long it takes. => "It takes a long while, a bell, let alone." He nods. "Most folk never hear the end of one. We always stop them. I'll stand there, with my hands off, and listen to all of his." {spirits:2} !bell_rung
> (fair) You held the last rope together with a knot. Ring this one well. => "I kept the old one." He pats his coat. "A hand's length, with the knot in. It goes in the shrine chest, with a label: 'Held.' That's all it needs to say." {commons:1} !bell_rung
`);

Talk.thread('saddler_prince', 'job:saddler', "The Prince's saddle", `
@ 9
? : "Your Grace. I've had an order from the castle. I'd like to know that it's not a jest." The saddler unrolls a paper: a drawing, in a careful hand, of a boy's saddle. // "It's signed by your chamberlain. It says: 'For a prince, aged eleven, who is to ride out, and has not yet been told. To be kept quiet.'"
> (kind) It is no jest. And he has not been told. Can you keep it so? => "I've kept quieter." He looks at the drawing with new eyes. "He's put the lad's inside leg. How'd he get that without the boy knowing?" A pause. "The wardrobe. He asked the wardrobe."
> (wry) My chamberlain does not jest in writing. He jests with spoons. => "Then it's a true order." He rolls it up tenderly. "I've made saddles for three kings. Never a first one. That's a thing a man keeps."
@ 13
? : "It's the fittings, Your Grace." He has the saddle half built on the horse. "A boy's first ride out, with a short sword. Where does the scabbard hang, so it doesn't bang his knee and tell the whole road he's new?" // "Your chamberlain came down about it. He said: 'He will be frightened. Build it so that nothing rattles.'"
> (kind) That is the kindest order I ever heard given to a saddler. => "It's the cleverest." He taps a buckle wrapped in soft leather. "A frightened lad on a quiet saddle looks steady. And if he looks it long enough, he is it. I've muffled every ring."
> (soldierly) He is right. A man hears his own harness and thinks it is his heart. => "You've ridden to war. You'd know." He nods. "I've only ever made the things. But I can make one that keeps a boy's secret for him."
@ 17
? : "I was at my door, Your Grace. Yesterday. When he came through the market." The saddler is still pink with it. // "Straight as a nail. Old Merrylegs under him, and Ser Wat at the stirrup. And not a sound off that saddle. Not a chink. Half the square said, 'He sits like his father.'"
> (wry) He tells me he did everything right except the gate. => "The mare's fault. She stops to think." He is delighted. "He stayed on, didn't he? Nothing rattled. He looked as if he'd meant to stop. That's the saddle. And the lad."
> (kind) Nothing rattled. You built it exactly right. => "Did you see the chamberlain?" He lowers his voice. "At the gate arch, with his ledger. He wrote something down. Then he looked across at me, and he nodded. Once. I've had medals worth less." +saddle_nod
@ 29 ; grief
? grief : "The Prince was down this morning, Your Grace. With a page. Walked all the way himself." The saddler has a boy's saddle on the bench before him. // "He said it wanted a stitch. It didn't. He stood there, and then he said, 'Master Ambrose ordered this, didn't he? Before I knew.' I said he did." // "He said, 'He ordered everything before I knew.'"
> (kind) What did you tell him? => "That I'd the drawing yet, with his measure on it, and he could have it." He clears his throat. "He folded it very small and put it in his boot. He said that's where a knight keeps a thing that matters." {spirits:2} !saddle_kept
> (fair) He is learning what was done for him. It is a heavy lesson at eleven. => "He carried it well. Better than me." He rubs the pommel with his thumb. "I'm to make the next size up, come spring. Nobody's ordered it. I've ruled the order myself, and signed it for him." {commons:1} !saddle_kept
`);
