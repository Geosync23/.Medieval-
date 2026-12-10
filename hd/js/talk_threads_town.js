'use strict';
/* Small stories in Underwall, told over three to five visits across the month.  Format as in talk_threads_house.js.
 * A townsman is found by trade ('Reynold Brook' is the first citizen of that trade), so the story keeps its teller. */

Talk.thread('goldsmith_ring', 'job:goldsmith', 'The goldsmith who never sold anything', `
@ 5
? : "You'll have heard I've never sold a piece, Your Grace. It's the High Street's best joke. A goldsmith in a wool town." The goldsmith is polishing a plain band with a cloth, slowly. // "I've made one thing this year that somebody might want. I've not found the way to offer it. It's for Anne Barrow, that sells candles on the square. She doesn't know."
> (kind) What stops you? => "She's a chandler. She weighs everything. She'd weigh me." A rueful look. "I go by her stall twice a week and buy a candle I don't need. I've four hundred candles."
> (wry) You might begin by buying fewer candles and saying more words. => "That's what my mother says. Less wax, more wit." The cloth goes round. "I've the wax."
@ 13
? : "There's engines on the river, they say, and the town may be under stones by morning." The goldsmith has the ring in a twist of paper. // "I walked to her stall. I'd my speech. She said, 'You're early for your candle.' And I said, 'I've four hundred and three. I don't come for the candles.'" // "And then a cart came between us, and I went home."
> (kind) You said the hard part. Go back and say the rest. => "After the siege." A breath. "If the shop's standing, and hers. I'll not ask a woman to marry a man under a rock."
> (soldierly) Nobody ever regretted speaking the night before. Only waiting till the day after. => "You'd know." The goldsmith looks at the paper twist. "Tonight, then. Before I've time to be sensible."
@ 25
? : "She said yes, Your Grace. Weeks back, the night before the engines. She said, 'I wondered what you did with four hundred candles.'" The goldsmith cannot stop smiling. // "And here's the thing. Your chamberlain's ordered a ring from me. A plain band, for one of the gate lads. Paid in advance. It's the first thing I ever sold."
> (kind) Then you have a wife and a customer in one month. => "And the candles for the wedding, at cost." A laugh. "She's weighed me after all. She says I come out about right." {spirits:2} !goldsmith_wed
> (wry) What will the High Street do for a joke now? => "They've the miller." Cheerfully. "They'll always have the miller." !goldsmith_wed
`);

Talk.thread('miller_liked', 'Hob Tanner', 'A miller would like to be liked', `
@ 3
? : "Nobody likes a miller, Your Grace. It's in the songs. He's a thief in every one." The miller is dusting flour from a sleeve that will never be clean. // "I take my sixteenth by law. I've never took a seventeenth. And I've walked through this town thirty years to a sound of doors."
> (shrewd) Do they know that you have never taken a seventeenth? => "How would they? I weigh behind the hopper, where my father did." A pause. "...Where nobody can see."
> (kind) It is a lonely trade, to stand between people and their bread. => "It is." Surprised to be told so. "And then they put it in a song."
@ 12
? : "Your chamberlain was at the mill, Your Grace. He looked at my scale a long time. I thought, here it is." // The miller shakes a floury head. "He said, 'It is true to the grain, Master Tanner. Why do you keep it where it cannot be seen?'" // "I'd no answer. I've put it out on the sill. Anyone can try it. Nobody has. They walk past and LOOK at it."
> (kind) Give them time. Thirty years of doors do not open in a week. => "No." The miller glances at the sill. "A child tried it yesterday. Weighed a kitten. It came out right, I'm told, for a kitten."
> (wry) You might put a sign on it. 'Honest. Enquire within.' => A bark of laughter. "My wife says the same! She's had it cut in a board. I've not had the face to hang it."
@ 26
? : "I ground for the Host all week, Your Grace, day and night, and took no sixteenth. Not a grain." // The miller says it gruffly, as if confessing. "It's not that I'm good. I couldn't see myself taking a cut of bread that's going to the Gate." // "And this morning there was a pie on my step. No name. Still warm."
> (kind) Somebody in the town has tried your scale, then. => "A PIE, Your Grace." The miller's eyes are bright. "Thirty years. I've put the dish back on the step, washed. I don't know whose it is. I hope they come for it. I'd like to see who." {commons:1} !miller_pie
> (wry) They will have to change the songs. => "They'll not. It's a good tune." A slow grin. "But they might sing it to my face, now. That's all I ever wanted. To be in on it." !miller_pie
`);

Talk.thread('fish_pike', 'job:fishmonger', 'The pike in the mill pool', `
@ 4
? : "There's a pike in the mill pool as long as a child, Your Grace. Old Scratch, we call him. He's had three of my hooks and a duck off the miller's wife." // "My father fished for him. I've fished for him twenty years. I had him on once. I saw his eye. He looked at me like I owed him rent."
> (wry) And did you? => "Three hooks' worth. He's kept them." A grin. "I'd know him anywhere. He's a scar on his jaw from my grandfather."
> (soldierly) What bait? => "Everything. Frog, roach, a bit of red flannel. The miller's lad says he took a whole gosling in May." A shrug. "He doesn't want bait. He wants to be left alone, and now and then to make a point."
@ 15
? : "They've had the weir at court, I hear, and the miller and the fishers at each other's throats. It's all Old Scratch's pool, Your Grace, when you come to it. That's what the weir makes." // "If it comes down, he goes downriver. If it stays, he's king of it. I catch myself hoping it stays. Me! A fisher!"
> (kind) You have grown fond of your enemy. => "Twenty years, Your Grace. I know his habits better than my wife's." A sigh. "A man needs one thing he can't catch. Keeps him modest."
> (shrewd) You never truly meant to land him. => A long look. "...I've a net that'd hold him. I've had it eleven years. It's never been wet." The fishmonger scratches an ear. "Don't put that about."
@ 27
? : "I had him, Your Grace. Last night. In the net. The whole length of him, on the bank, at my feet." The fishmonger's hands are still shaking. // "With the Host marching in the morning and the whole town wanting a feast after. He'd have fed forty. And he looked at me, with that eye."
> (kind) You put him back. => "I put him back." A breath like a sob and a laugh. "I said, 'Not this month. There's enough being took this month.' He went off slow. He wasn't even grateful." {spirits:2} !old_scratch
> (wry) He has had three hooks and a pardon. A dangerous precedent. => "He's had the hooks out, too. I took them. First time I've had my own property back from him." The fishmonger holds up three rusted hooks, delighted. "I'm having them framed." !old_scratch
`);

Talk.thread('butcher_son', 'Dunstan Whitlock', 'The butcher\'s boy wants to be a soldier', `
@ 6
? : "My lad Colm wants to go for a soldier, Your Grace. With the clans coming down. He's seventeen and he's never cut anything that could cut back." The butcher splits a bone with one blow. // "He says it's the same trade. I said it's the same trade with worse hours. He's gone to see the serjeant anyway."
> (soldierly) If he goes, I would sooner he went trained. The serjeant will see to that. => "That's cold comfort." Another blow. "But it IS comfort. I'd sooner you'd said it than some pretty thing."
> (kind) What do you want for him? => "The shop. A wife. To be bored." The butcher looks at the cleaver. "I've been bored thirty years. It's a grand thing. You can't tell them."
@ 14
? : "He was on the town wall with the levy, Your Grace. Colm. In the stones. He came home grey, and he ate nothing, and he sat in the yard." The butcher is not cutting anything. // "I asked what it was like. He said, 'It's not the same trade, Dad.' That was all."
> (kind) He has learned it early, and lived. Many learn it late. => "He's still for marching. That's what I can't fathom." A slow headshake. "He says somebody's got to, and he's the one that knows what a knife does."
> (soldierly) The ones who know it is not the same trade make the best of them. => "So the serjeant says. 'Give me the ones who've been sick.'" The butcher wipes both hands. "I've sharpened his billhook myself. If he's going, he's going with an edge I'd trust."
@ 21
? : "He's over the border, Your Grace, with the Host. I've not chopped straight all day." The butcher holds up a thumb, bound in rag. // "First time I've cut myself since I was prenticed. My wife says shut the shop. I said, and do what? At least here I've a knife in my hand, same as him."
> (kind) I shall ask for word of him by name. Colm. => "Colm Whitlock. Levy, third file." It comes out all at once. "He's a mole by his left ear. If... you'd know him by that."
> (soldierly) He is with the serjeant's own file. I could not put him anywhere better. => "No." A breath. "No, you couldn't. I'll hold to that till the carts come."
@ 29 ; grief
? grief : The butcher's boy is behind the block, with his sleeves rolled, breaking down a side of mutton as if he had never been away. He does not look seventeen. // "He's home, Your Grace," says the butcher, very low. "He came in, hung up the billhook and put on his apron. Never said a word." // "He's asked for the shop. He says he wants to be bored."
> (kind) Then let him be bored for fifty years, and thank God for it. => "I have. I do." The butcher watches the boy work. "He cuts cleaner than he did. Slower. He looks at it first." A long breath. "I'd give my arm for him not to know why." {spirits:2} !butcher_colm
> (soldierly) He did his part. The rest of his life is his own. => "That's what I told him. He said, 'It was always going to be the shop, Dad. I only had to go and see what the shop was for.'" !butcher_colm
`);

Talk.thread('scribe_letters', 'job:scribe', 'Letters written for other people', `
@ 5
? : "I write letters for those who can't, Your Grace. A penny the page. I've written a hundred love letters. I've never sent one." The scribe trims a pen. // "There's a seamstress on the Row has me write to a carter at Saltmere. Every fortnight. I put her words down. They're plain words. I find I... improve them."
> (shrewd) And whose letter is it, by the time it is sealed? => A wince. "Half hers. Half mine. He writes back that she's grown poetical." The pen is trimmed to nothing. "It's me he's answering. He doesn't know. Nor does she."
> (kind) You are fond of her. => "I'm fond of being listened to through her." A dry laugh. "That's a poor sort of fondness. I know it. I charge her a penny for it."
@ 11
? : "The carter's written, Your Grace. He's coming up at Michaelmas to marry the woman who writes those letters." The scribe has gone the colour of his paper. // "She's overjoyed. She asked me to read it twice. And I'm the woman who writes those letters. He's coming to marry my adjectives."
> (fair) You must tell her. Before he arrives. => "I know it." A groan. "She'll have my ears. She paid for plain words and I gave her fancy ones, and now she's to live up to them."
> (wry) Then you had better teach her the adjectives, and quickly. => The scribe stares. "...Teach her to write them herself?" A long pause. "She's sharp. She'd have her letters in a month. Then they'd be HERS. Truly hers."
@ 24
? : "I told her, Your Grace. She boxed my ear. Then she sat down and said, 'Show me.'" The scribe produces a slate covered in large, fierce letters. // "She wrote the last one herself. All of it. It says, 'Dear Tom. I am not poetical. I can sew a straight seam and I will not be spoken over. Come at Michaelmas or do not. Winifred.'"
> (kind) That is a better letter than any of yours. => "It is. By a mile." The scribe is not at all sorry. "He's written back one line. 'Thank God. I was getting worried.'" {spirits:2} !scribe_plain
> (wry) And what will you do with your adjectives now? => "I'm writing for myself. For once. To the apothecary." A small, alarmed smile. "Plain words. It's far harder. I've been three days on 'Dear'." !scribe_plain
`);

Talk.thread('pitch_feud', 'job:greengrocer', 'A hand\'s width of market', `
@ 3
? : "That cheese stall is a hand's width on my pitch, Your Grace. It was her mother's stall, and it was a hand's width on my mother's pitch." The greengrocer points with a leek. // "There's a brass nail in the cobbles marks the line. She says the nail's moved. A NAIL."
> (wry) I have settled the borders of kingdoms with less evidence. => "Then you'll see it's plain as day." The leek stabs. "I don't want the hand's width. I want her to SAY it's mine."
> (fair) Has either of you ever measured from the cross? => "Measure it? And have it settled?" A pause; it has clearly never been considered. "...We've had forty years out of that nail."
@ 10
? : "She was ill, Your Grace. The cheesemonger. A week in bed, in the market season." The greengrocer is rearranging onions with unnecessary force. // "Somebody had to mind her stall or the cheese'd spoil. I was next to it. I'd only to reach over. I sold eleven shillings' worth and I never took a penny. Don't look at me like that."
> (kind) That was neighbourly. => "It was nothing of the kind. I'd not have it said her stall failed because mine stood by." A sniff. "I put her takings in her crock and I moved her trestle a hand's width. ONTO her side."
> (wry) You gave up the disputed territory. => "I did NOT. I lent it." The greengrocer is horrified. "For the week. She's to move it back when she's well. Then we can have it out properly."
@ 22
? : The brass nail has been prised out of the cobbles. It is sitting on the greengrocer's stall, on a cabbage leaf. // "She brought it over, Your Grace. The day the carts came in. We'd both shut to go and stand at the gate, and we stood together, as it fell out." // "She said, 'It seems a small thing now.' I said it always was. She said, 'I know. That was what was good about it.'"
> (kind) And what will you quarrel over instead? => "Oh, we've a list." Comfortably. "Her awning drips on my leeks. I've great hopes of the awning." {spirits:2} !pitch_peace
> (fair) Keep the nail. It is a treaty. => "It's on the leaf till one of us needs it." A firm nod. "She's had half my pitch for the Fen woman's rush mats, meanwhile. There's nobody quarrels over THAT hand's width." {commons:1} !pitch_peace
`);

Talk.thread('pieman_secret', 'Elric Garth', 'What is in the pies', `
@ 3
? : "Hot pies! Mutton p... Your Grace." The pieman covers the tray, a moment too late. // "They're mutton. Everybody says so. I say so. There's a rhyme the children have about what's in them. It's not true. Most of it."
> (wry) Which part is true? => "The pepper." With dignity. "There's a deal of pepper. A pie wants to be about something."
> (shrewd) You are very quick with that cloth. => A long pause. "...It's not what's in them that's secret, Your Grace. It's what isn't. I'll say no more with the butcher listening."
@ 9
? : "I'll tell you, Your Grace, since you've not had me taken up. There's no mutton in them. Not since the price went." The pieman speaks from the side of the mouth. // "It's barley, onion, mushroom off the Green and a bit of smoked eel for the savour. And the pepper. I've sold it as mutton eleven months and not one soul's noticed. They say it's the best mutton I ever did."
> (wry) You have invented a pie and are ashamed of it. => "It's a FRAUD, Your Grace." Anguish. "A pie-man's only got his word. 'Mutton,' I shout. In the square. Before God."
> (fair) Then call it what it is, and charge the same. => "A barley pie? Who'd buy a barley pie?" But the thought has landed. "...They HAVE bought it. Three hundred a week."
@ 19
? : There is a new board over the tray, lettered by somebody patient: GARTH'S HARROW PIE. NO MUTTON. NEVER WAS. // "I cried it true on Moonday, Your Grace. I thought they'd stone me. A woman said, 'I KNEW it wasn't mutton. I've been coming for whatever it is.' The Queen of Aurenne's people have had forty."
> (kind) An honest pie, and a better one. => "And cheaper to make, and I've said so, and dropped it a farthing." The pieman is transfigured. "I'm the only honest pieman between here and the sea. It's a terrible weight. I've never been so happy." {commons:1} !harrow_pie
> (wry) The children will need a new rhyme. => "They've got one. 'Garth's pie, Garth's pie, nothing in it that can die.'" Enormous pride. "It's not strictly so. There's the eel. But it scans." !harrow_pie
`);

Talk.thread('herbalist_moor', 'job:herbalist', 'Feverwort', `
@ 2
? : "They've sent down from the castle for feverwort, Your Grace, and I've none. Dried's no use; it must be cut the same day." The herbalist is already tying up a bundle of something else. // "It grows on Harrow Moor, above the standing stone, on the north side where the snow lies late. Grey leaf, yellow button flower, smells of pepper. You'll want the whole plant, root and all."
> (soldierly) North side, above the stone. Grey leaf, yellow flower. I have it. => "Wrap it in wet moss, inside your shirt. Not in a bag; it bruises." A hand on your sleeve, quickly. "My own girl had that fever. It broke. Ride."
> (kind) Is there anything that will help her meanwhile? => "Willow bark for the heat. Here. And somebody to sit by her who isn't frightened." The bundle is pressed into your hands. "That's the harder one to find. Go on."
@ 3
? : "She's mended, I hear. The whole town knows; it was shouted from the wall." The herbalist looks worn, and glad. // "You brought back more than was wanted, Your Grace. The physician sent the rest down to me. I've it in moss. Feverwort's never been got to grow off the moor. I'm going to try."
> (kind) If anyone can make it grow, you can. => "My mother tried forty years." A shrug. "But she never had a plant that a king had carried. That may be the missing thing. Plants are terrible snobs."
> (shrewd) What does it want that the moor has? => "Cold feet and a poor living." Promptly. "I've a north wall and a heap of rubble. I'll starve it and see."
@ 12
? : There is a cracked crock on the herbalist's north sill, full of rubble. In it, grey and stubborn, something has put out two new leaves. // "It's took, Your Grace. I've told nobody. It doesn't like to be looked at. But it's took."
> (kind) Then the next child will not need a horse and a moor. => "That's all I wanted." The herbalist touches a leaf, barely. "My mother would have given her teeth. I'll divide it in spring, if we've a spring."
> (wry) I hope you have told it who fetched it. => "Daily. I say, 'A king rode for you, and you'll do as you're bid.'" A laugh. "It takes no notice. That's how I know it's healthy."
@ 24
? : "There's a Fen woman been at my door, Your Grace, with her two that were found. She knows herbs I've only read of. Marsh plants." // The herbalist has a row of new crocks along the wall, and somebody else's neat rush labels on them. // "She saw the feverwort and said, 'We grow that on the stilts, in gravel. You are being too kind to it.' I've been too KIND to it."
> (kind) You have a colleague. => "I've a teacher. I've given her the south bed, and half the shop when the road's open, if she'll stay." A wondering look. "Forty years my mother tried. It wanted somebody from the wet." {spirits:2} !feverwort_grows
> (fair) Then Underwall shall never want for it again. => "Nor Reedmere, she says. She'll take a root home." A firm nod. "That's how it should go. A plant that came down off the moor in a king's shirt, and went out to the Fen in a weaver's basket." {commons:1} !feverwort_grows
`);

Talk.thread('weaver_loom', 'job:weaver', 'A loom for Maren Dowe', `
@ 5
? : "There's a woman stands at the keep gate every dawn, Your Grace. Maren Dowe. Fen-born." The weaver does not stop the shuttle. // "I knew her mark before I knew her face. A shuttle and a reed, on a selvage, on a length of cloth that came up from Fenwick ten years back. // "Best twill I ever handled. I've kept an ell of it. I take it out to be ashamed by."
> (kind) Does she know that somebody here knows her work? => "No." The shuttle slows. "I've not known how to say it. 'I'm sorry for your children, and I admire your selvage.' It's not decent."
> (shrewd) A weaver with no loom is only standing at a gate. => The shuttle stops. "...I've my mother's old loom in the loft. It's not been strung in six years."
@ 12
? : "I carried the old loom up to the gatehouse on a handcart, Your Grace. I said to her, 'It's in my way. You'd be doing me a kindness.'" The weaver looks sheepish. // "She looked at it. She looked at me. She said, 'It is not in your way. It is oiled.' Then she said, 'I will weave at the gate. // "So I am still here if they come.' And she's strung it. In the gatehouse. The guards step round her."
> (kind) What is she weaving? => "A length of plain grey. With a border." A pause. "The border's names. Hundreds. Worked in, small. // "Every child she ever heard was took. She does a few each day. She says somebody's to have them in a row that isn't a ledger."
> (soldierly) The gate is the better guarded for it. => "Old Adam says so too. He says he's stood that gate thirty years and it never had a point before."
@ 23
? : "They're found, Your Grace. Tib and Annot. The whole Row went up to see." The weaver wipes both eyes with the back of a wrist. // "She didn't weep. She counted their fingers. Then she sat down at that loom, with one on either side, and she wove their two names into the border LAST. At the end. So the cloth would know it was finished."
> (kind) What becomes of the cloth? => "She's given it to the castle. To the chamberlain, for him that wrote the four hundred names down large." A breath. // "He's hung it in the hall, they say, where the old clan standard used to be. It fits the pale place on the wall exactly." {spirits:3}
> (fair) She has a place on the Row, if she wants it. => "She's had one since the day I heard her name. I've only now got the words out." A shaky laugh. "She says she'll go home to Fenwick when the road's safe. And send me twill to be ashamed by, every Michaelmas."
@ 30 ; grief
? grief : "She's weaving again, Your Grace. Maren Dowe. All night, by a lantern." The weaver's voice is low. "A pall, for the Honours. Plain grey: the same grey as his four coats; I gave her the yarn. And a border." // "The border's every name he wrote down at Fenwick. Four hundred. She had them by heart from the hall. She says he made them into names again, and they can go with him as far as the meadow."
> (kind) He would have counted them, and found them all present. => "She said that. Nearly that." The weaver nods. "She said, 'He will check it. So it must be right.' She unpicked one at midnight. A child's name spelled wrong. Nobody'd ever have known." {spirits:2} !maren_pall
> (fair) It shall hang in the hall after, beside the other. => "Then the pale place has two cloths, and both of them lists." A long breath. "A wall's a good place for a list, when it's the right kind." !maren_pall
`);

Talk.thread('dyer_purple', 'job:dyer', 'The jar of purple', `
@ 4
? : At the back of the dye shed, on a shelf by itself, stands a small stone jar sealed with wax. "That's the purple, Your Grace. Sea-snail purple, from beyond Saltmere. My grandmother bought it with her dowry." // "There's enough to dye one cloak. Nobody in Underwall's ever been able to pay for the dyeing. We keep it. We look at it."
> (wry) I am told that kings wear purple. Nobody has ever offered me any. => "You'd not suit it." Frankly. "You've a face for grey and green. No offence. Purple's for somebody who's sure."
> (kind) What is it like, to keep a thing you cannot use? => "Like having a cathedral in a cupboard." The dyer looks at the jar. "It's the best thing we own. It's why we're dyers and not just people who stain cloth."
@ 17
? : "They've sent down from the castle, Your Grace. The old clan standard's to go back to the Skarn, and the colour's gone out of one corner. Would I touch it up." The dyer is turning the stone jar round and round. // "That corner's purple. Real purple, two hundred years old. I've the only jar between here and the sea."
> (kind) It is your grandmother's dowry. Nobody could ask it of you. => "Nobody has. They asked for madder and a prayer." A long look at the jar. "But it'd be WRONG in madder. I'd know. The thane wouldn't. I'd know."
> (soldierly) A thing given back ought to be given back whole. => "That's what I think." The thumbnail is already under the wax. "Sixty years on a shelf. It was only ever waiting for a thing that deserved it."
@ 30 ; grief
? grief : The stone jar is on the dyer's bench, open, and empty but for a dark stain at the bottom. "I used a thimbleful for the standard, Your Grace. I've used the rest today." // "There's a border wanted on a pall. Grey cloth. The weaver asked for black. I said no. I said, there's only one colour for a man who was sure."
> (kind) He never wore anything but grey in his life. => "No. That's why." The dyer scrubs at purple hands that will be purple for a month. "He needn't wear it. It's only to go round the edge of him. So people can see where he was." {spirits:2} !purple_used
> (wry) Your grandmother's dowry, spent on a quartermaster. => "She'd have liked him. She kept accounts." The dyer holds up the jar to the light. "I'm keeping the jar. Empty. It's still the best thing we own. It's why we're dyers." !purple_used
`);

Talk.thread('cobbler_boots', 'Reynold Brook', 'Seven hundred pairs', `
@ 6
? : "Your chamberlain's been in, Your Grace. He wants every boot in the garrison looked at. Not new ones. LOOKED at." The cobbler waves an awl at a heap of leather by the door. // "I said, they'll do for a siege. He said, 'They will not do for a road.' What road? There's no road. We're sat behind a wall."
> (shrewd) He is generally a fortnight ahead of the rest of us. => "Is he?" The awl stops. "...Then somebody's going somewhere. On foot." A slow whistle. "I'd best get in more thread."
> (soldierly) An army marches on its feet. He has said so for twenty years. => "Socks, he told me. Socks and soles. He stood there and counted the hobnails in one boot." A grudging nod. "He was out by none."
@ 15
? : "We march, they say. So that was the road." The cobbler is waist-deep in boots. // "Seven hundred pairs, Your Grace, and I'd a nine-day start on the news. If he'd not come when he did, half the Host'd go barefoot by Fenwick." // "I've took on the two Fen lads from the Green. They can stitch. Nobody'd asked them."
> (kind) See that the Fen lads are paid as journeymen. => "They are. The chamberlain wrote the rate himself and it's the guild rate." A sideways look. "He said, 'They are not charity, Master Brook. They are capacity.' I'd to ask the scribe what it meant."
> (soldierly) Every pair you mend is a man who gets home. => "I'd not thought of it so." The cobbler picks up the next boot and looks at it differently. "I'd thought of it as a great deal of boots."
@ 20
? : "Done, Your Grace. Seven hundred and four. He counted them in the yard and paid me to the farthing, on the day." The cobbler is sitting down, perhaps for the first time in a fortnight. // "And then he took off his own and set them on my last. 'While you are at it,' he says. Worn right through at the ball of the foot. He'd walked every wagon line himself. Nobody'd looked at HIS."
> (kind) I hope you mended them well. => "Double sole. My best. I'd not take a penny and he left it on the bench anyway." A headshake. "He said, 'They only have to get me there and back.' I said they'd get him to Aurenne."
> (wry) The quartermaster's own boots. There is a proverb in it. => "There is. I've had it painted on the door." The cobbler points. In red: THE LAST MAN SHOD. "He's not seen it. He'd be mortified."
@ 29 ; grief
? grief : The words over the cobbler's door have been painted out. The cobbler is standing under the blank place with the brush still wet. // "I couldn't leave it up, Your Grace. 'The Last Man Shod.' I said they'd get him there and back." A long breath. "They got him there. He did the rest of it running, I'm told. On my soles. They held."
> (kind) They held. He reached the standard because they held. => The cobbler says nothing for a while. Then: "I'll put it back up, then. Different. 'They Held.' Nobody'll know what it means but me and the Host." A nod. "That's enough to know." {spirits:2} !cobbler_held
> (soldierly) Seven hundred men came home on your work. And one did not. That is not your account. => "No." The brush is set down. "But I'll shoe the Fen children for nothing till they go home. That's the one I can square." {commons:1} !cobbler_held
`);

Talk.thread('carter_mule', 'job:carter', 'A mule called Bishop', `
@ 15
? : "They've took my second cart for the Host, Your Grace, and the mule with it. Paid, I'll say that. On the day." The carter scratches a jaw. // "The chamberlain asked the mule's name. I said Bishop. He WROTE IT DOWN. I said, what for? // "He said, 'So that I can ask for him back by name.' I've carted thirty years. Nobody ever took a beast and meant to return it."
> (wry) Why 'Bishop'? => "He's fat, he's slow, and he'll not move for anybody below a certain rank." A grin. "He moved for your chamberlain. I never saw the like. The man only spoke to him."
> (kind) He will be well kept. That I can promise. => "I believe it. He looked at Bishop's feet before he looked at my bill." The carter nods slowly. "You can tell a deal by which a man looks at first."
@ 21
? : "They've gone over the border, and Bishop with them, pulling the bread wagon." The carter is mending a trace that does not need mending. // "It's daft. There's lads from this street gone. And I lie awake over a mule."
> (kind) It is not daft. He is yours. => "Eleven years. He's bit me four times." A sniff. "He leans on you when he's tired. Did you know mules lean? Nobody tells you that."
> (soldierly) The bread wagon is the safest place in the column. The quartermaster walks beside it. => "Beside it? Walks?" The carter looks up. "Then he's by Bishop. That's all right, then. They understood each other."
@ 29 ; grief
? grief : There is a mule in the carter's yard, in a harness polished till it shines, with a black ribbon on the headstall. He is eating, slowly, from a manger that has been filled to the top. // "They sent him back, Your Grace. By name, like it was promised. With a paper." The carter holds it out. "'Bishop, mule. Returned sound. He was beside the wagon that brought the Chamberlain home.'"
> (kind) Then he did the last duty there was. => "He's not put a foot wrong since. Not a bite." The carter lays a hand on the grey neck. The mule leans. "The castle wants him for the procession, in his best. I said he'd be honoured. He will. He's a Bishop." {spirits:2} !bishop_home
> (fair) The Crown owes you a cart as well. => "It came back too. With a new axle. Who mends a requisitioned cart?" A headshake. "There's a note on the axle. One word. 'Tested.'" !bishop_home
`);

Talk.thread('armourer_rival', 'job:armourer', 'Two armourers', `
@ 6
? : "Forty spearheads by morning, the castle wants, and their own armourer's doing forty more. Hale Garrick." The town armourer spits on the whetstone. // "Forty years he's looked down the hill at this forge. 'Town work,' he calls it. I'll show him town work. Mine'll be done first and they'll be truer."
> (wry) I shall be the only king in history to profit from a quarrel. => "It's not a quarrel. It's a standard." Sparks. "He draws his temper too soft. I've said so. He says mine's brittle. We'll see whose is on the wall at noon."
> (fair) Whoever's are truer, I need all eighty. => "You'll have them." A grunt. "I only want it known which forty were which. I've marked mine. A small H, under the socket."
@ 13
? : "I'll tell you a thing I'd not tell the Row, Your Grace." The armourer speaks low. "After the meadow I walked the wall and looked at the spears. Mine and his. I looked for mine to be better." // "You can't tell them apart. Not the temper, not the edge. If I'd not marked mine I'd not know. Forty years we've each thought the other a bodger."
> (kind) Two masters in one small town. That is a piece of luck for the town. => "It's a piece of foolishness in the masters." A wry mouth. "I've half a mind to walk up the hill. I've never set foot in his forge."
> (soldierly) Then work together for the next one. There will be a next one. => "Share a pattern? With GARRICK?" But the thought stays. "...His socket's better than mine. I'll say that. Mine's the better point."
@ 20
? : "We've done it, Your Grace. Three hundred heads for the march, between the two forges. His socket, my point. One pattern." The armourer holds up a spearhead. // "And here's the thing. Under the socket there's two marks. An H, and a G. We never spoke of it. I put mine and sent them up for hafting, and they came back with his beside it."
> (kind) That is a better treaty than most I have signed. => "He came down the hill last night. Stood in my door. Said, 'Your fire's too hot.' I said, 'Yours is too cold.' Then we had a drink." A slow grin. "It was the friendliest thing either of us ever said." {spirits:2} !two_marks
> (soldierly) The Host will carry both your names to the Gate. => "Aye. And bring them back, God willing." The armourer weighs the head in one hand. "If it fails, we'll each know whose half it was. That's a spur. We've both made the best work of our lives, for spite." {host:1} !two_marks
`);

Talk.thread('carpenter_boxes', 'job:carpenter', 'Things made to hold things', `
@ 7
? : "I made the castle cradle, Your Grace. Thirty years back. All three of yours have slept in it. It's the best joint I ever cut." The carpenter is planing a long board, and does not look at it. // "They've sent down today for the other thing. In case. I've never made one for a soldier. Forty years of peace; it's all been old folk, abed. I'm making it as good as the cradle."
> (kind) I hope with all my heart it is not wanted. => "So do I. I'll have it for a linen press if it's not. I've planned for that. See, the lid'll hinge." A stroke of the plane. "You've to plan for the good end as well, or you'd never pick up a tool."
> (soldierly) Make it sound. A man should be carried in something as well made as his spear. => "That's what I think." A nod. "Nobody sees the work. It goes in the ground. That's when you find out what sort of workman you are."
@ 8
? : "Eleven, it was. I'd the one made. I did the other ten in a night, with the cooper and the joiner and the lad." The carpenter's hands are raw. // "They're plain. I'd no time for more. But every one's square, and every lid sits true. I'd not have a mother see a gap."
> (kind) They were seen, and they were right. I thank you. => "The serjeant came down. He ran his thumb along one joint and said nothing. That's the best a workman gets." A breath. "I went home after and looked at my own boy asleep. A long while."
> (fair) The Crown will pay for all eleven. => "The chamberlain's paid. On the day. He asked what they cost and then he asked what they were WORTH, and paid the second." The carpenter shakes a grey head. "I've never been asked the second."
@ 17
? : "A happier job, Your Grace. They want a box for the old clan standard, to send it home to the Skarn in." The carpenter is rubbing oil into a small oak chest. // "Nobody said make it handsome. But if you're giving a thing back, you give it back properly. I've lined it with cedar. // "And I've cut the three hills on the lid, like their banner. I asked the Skarn boy at the castle what was right."
> (kind) That is a courtesy they will not forget. => "It's only a box." But pleased. "The boy cried. He said nobody south of the hills ever asked what their own mark looked like. They'd only ever taken it."
> (wry) You have had a month of making things to put things in. => "It's the trade. A carpenter's only a man who makes insides." A grin. "The cradle, the chest, the other. That's a life, between them."
@ 29 ; grief
? grief : The carpenter has a board on the trestles: oak, quartered, the best in the yard. It has been planed already to a finish like water. // "I'd this plank put by for my own, Your Grace. Fifteen years seasoning. You don't use a plank like that for anybody." A long stroke of the hand along the grain. // "They sent down from the castle with a measure. I said I'd no need of it. I'd looked at him often enough. A carpenter knows a man's length."
> (kind) He would say it was too good for him. => "He would. He'd ask what plain deal cost, and tell me to enter the difference." The carpenter picks up a chisel. // "I'm cutting a row of small squares round the inside of the lid. A ledger page. Nobody'll see. It goes in the ground." A nod. "That's when you find out." {spirits:2} !carpenter_oak
> (fair) And your own, when the time comes? => "I've put another plank by this morning. It'll be ready when I am." Calmly. "I'm in no hurry now. I've seen what a thing like that is for." !carpenter_oak
`);

Talk.thread('crier_news', 'job:crier', 'The man who has to say it', `
@ 3
? : "I cry the news at the cross, Your Grace. Good and bad. People think the crier doesn't mind which." The crier turns the handbell over. // "This morning I cried that the little princess was mended. They cheered ME. As if I'd done it. Tomorrow I may have to cry a tax, and they'll look at me as if I'd done that."
> (kind) It is hard to be the mouth for other people's doings. => "It is." A grateful glance. "My wife says I should cry it flat, like weather. I can't. If it's bad, it comes out sorry. They hear it."
> (wry) I know the feeling. I am blamed for the weather itself. => A startled laugh. "I'd not thought of that. You've the same trade as me, Your Grace. Only they can't throw things at you."
@ 8
? : "I cried eleven names at the cross this morning, Your Grace. I've never had to. Forty years of peace; my father never did." The crier's voice is a rag. // "I'd a notion to cry them fast and have done. I couldn't. I rang the bell between each one. It took a quarter of an hour. Nobody moved."
> (kind) You gave each of them a bell. That was rightly done. => "It was all I had to give." The crier looks at the bell. "One woman said 'thank you' after. Hal Hackett's mother. I'd just told the whole town her son was dead and she THANKED me. For how I said it."
> (soldierly) That is how it should be cried. Slowly. Every time. => "Every time." A breath. "God send there's few. But I've the way of it now. One name, one bell."
@ 22
? : "I've had a day, Your Grace, that pays for all the others." The crier is hoarse and shining. // "I cried the carts in. From the cross. 'The children of the Fen, come home.' The castle herald had the words first; I had them off him." // "And then I cried names. Not the dead. The LIVING. Any child that knew its own, I cried it, and where they were from, in case there was kin in the crowd. Forty times somebody screamed and ran forward."
> (kind) One name, one bell? => "One name, one bell." The crier nods. "Same as the eleven. I didn't plan it. My hand did it. And I thought: that's the other end of it. That's what the bell is for." {spirits:3} !crier_bell
> (fair) You have the best voice in Underwall for the worst news and the best. I shall remember it. => "I'd sooner cry only the second sort. But I'll cry what comes." A straight look. "And I'll cry it sorry, or glad, as it is. I've stopped trying to be weather." {commons:1} !crier_bell
`);

Talk.thread('nightwatch_ghost', 'job:nightwatch', 'The white thing on the Row', `
@ 4
? : "I'll tell you, Your Grace, because you were a soldier and you'll not laugh." The night watchman looks over a shoulder. // "There's a white thing walks the Row. After midnight. I've seen it three times, by the oak. All white, head to foot, and no face to it." // "I'm a watchman. I should challenge it. I've not been able."
> (soldierly) What does it do, when you see it? => "It stops. And then it goes off quick, down toward the mill, without any sound." A swallow. "A ghost doesn't hurry. I've been telling myself that. A ghost has no call to hurry."
> (wry) Does it keep to the same nights? => "...Tewsdays and Friggsdays." Slowly. "I'd not noticed that till you asked. What sort of a ghost keeps to Tewsdays?"
@ 11
? : "I followed it, Your Grace. I made myself. Friggsday night." The watchman is trying to keep a straight face and failing. // "It went down Mill Lane and in at the back of the bakery. And there was a candle lit. And there was the baker's girl. And she said, 'You're late, you great lump, and you're all over flour again.'"
> (wry) A ghost with a sweetheart. => "It's Nicholas, the miller's lad! Comes straight off the night grinding, white as a sheet, to see her before her father's up at three." A wheeze of laughter. "No face, I said. He'd his hood up!"
> (kind) And what did the watch do about it? => "Went home and said nothing. It's no crime to be floury." A pause. "Only her father's the baker and his is the miller, and they've not spoke since the short-loaf business. That's why it's midnight."
@ 18
? : "I've done a thing outside my office, Your Grace." The night watchman looks pleased and guilty. // "I went to the baker and I said, 'There's been a white figure seen on the Row at night, and the town's uneasy.' And I went to the miller and said the same." // "And I said, 'I'd take it kindly if you'd both sit up with me on Friggsday and see it laid.' They came. Both. They stood under the oak not looking at each other."
> (wry) And the ghost appeared on time. => "On the stroke. And walked straight into his own father." The watchman wipes both eyes. // "And the baker's girl came out to see what the noise was. And there they all were. Under the oak. At one in the morning. Nobody could keep it up."
> (kind) How did it end? => "The baker said, 'Is THAT what's been eating my seed cake?' And the miller laughed. First time anyone's heard him." // A happy sigh. "They're to be cried in church. I've laid a ghost and made a wedding. I'm putting in for the extra." {spirits:3} !ghost_laid
`);

Talk.thread('beekeeper_tell', 'job:beekeeper', 'Telling the bees', `
@ 3
? : "You tell the bees, Your Grace. It's the custom. A birth, a death, a wedding. You go to the hives and you tell them, quiet, or they take offence and leave." The beekeeper has a hand flat on a straw skep. // "I told them yesterday the little princess was sick, and today that she's mended. They like to be kept abreast."
> (kind) What did they say? => "They hummed. Same as ever." A smile. "It's not that they answer. It's that you've to say it aloud, to something that's listening. It makes it so."
> (wry) I have councillors who are less well informed. => "And less use, I'd wager." Peacefully. "A hive's forty thousand that all agree. You'll not get that from a guild."
@ 8
? : "I've told them eleven, Your Grace. One at a time. I knocked on the skep with the door key for each, the way my grandmother did." The beekeeper's hat is in both hands. // "I didn't know the men. But somebody in the town did, and it's the town's bees. You tie a bit of black on the hive. I'd not enough black. I've used my Sunday stockings."
> (kind) Then they have been told properly. => "I hope so. I've not had to tell that many since the fever year." A long look at the hives. "They were quiet all day. They know more than we credit."
> (soldierly) Tell them also that the wall held. => "I did. After." A nod. "You tell the death first and the comfort after. Never the other way. It's the same with people."
@ 15
? : "Nineteen more. And then, 'We march.'" The beekeeper rubs a weathered face. // "I didn't know how to tell them 'we march'. There's no form for it. It's not a birth or a death. It's a thing that's going to be one or the other." // "I said, 'Some of us are going away, and I'll come and tell you after which it was.' They didn't care for it. Nor did I."
> (kind) It is hard to tell anyone a thing that is not finished. => "It is. A hive wants it settled." A slow breath. "I've promised them. So I'll have to be here to tell it. That's a reason to keep going, of a sort."
> (fair) Then tell them this: that we are going to fetch children home. => "Children." The beekeeper considers. "They'd understand that. It's all a hive's for." A hand goes back to the skep. "I'll tell them that. That's a thing you can tell bees."
@ 29 ; grief
? grief : Every hive on the row has a scrap of black on it, and beside the black, tied to the same peg, a scrap of grey. The beekeeper is going from one to the next, knocking three times on each with a door key. // "I'm telling them, Your Grace. That it's won. That the children are home. And that the king's friend is dead. In that order; no. The other order. Death first. Comfort after."
> (kind) Tell them his name. He liked a thing entered correctly. => "Ambrose Thistlewood." The beekeeper says it at each hive, knocking. "Ambrose Thistlewood. Ambrose Thistlewood." // At the last one: "They've not left, Your Grace. If you tell them wrong, they leave. They've all stayed." {spirits:2} !bees_told
> (wry) What is the grey for? => "His coat. Somebody said he'd four the same. Bees like a thing to be exact." A watery smile. "I told them he counted everything. They'll have approved of him. They're that way themselves." !bees_told
`);

Talk.thread('henwife_son', 'job:henwife', 'An egg-wife and her son on the gate', `
@ 5
? : "My Gil's on the castle gate, Your Grace. Wainwright, by his father. You'll know him; he's the one talking." The henwife counts eggs into a basket without looking. // "He's sweet on a girl who does the high windows. He's not told me. He's told the milk cart, the baker and Father Drogo. I'm waiting to be informed."
> (wry) I believe half the garrison has been informed. => "And not his mother!" She is not truly cross. "I had him the same way. His father told the whole street before he told me. It runs in them."
> (kind) Do you like the sound of her? => "I've seen her. She looks out of windows a good deal." A considering nod. "That's no bad thing. Somebody in a marriage ought to see what's coming."
@ 11
? : "He's asked her. And he's TOLD me. In that order, mind." The henwife has a hen under one arm, for no reason she explains. // "Came down the hill at a run, shouting it. No ring, he says. No ring! I said, your father gave me a bit of twine and a promise. // "We made it to the church on a Friggsday and he was dead by forty. It was the best bargain I ever made."
> (kind) Then they have your blessing. => "They've my blessing and forty hens. I've said she can have her pick of the pullets." The hen is put down. // "And I've told him, if there's a battle, he's to come back for his own wedding. I'll not have a good girl made a fool of."
> (soldierly) He stood the wall well. You should know that. => "Did he?" Something eases in her. "He'd not say. He only said he'd been sick. I thought, that's the first true thing a soldier ever told his mother."
@ 28
? : The henwife is standing at her door, looking east, with her apron twisted in both hands. There is no basket. // "He marched this morning, Your Grace. With a window-cloth tied in his sleeve. I'd made him a breakfast. He ate all of it. That's how I know he was frightened; he usually leaves the crusts."
> (kind) He has a great deal to come home to. That counts for more than you would think. => "That's what I told the hens." A cracked laugh. "I've forty of them and not one's laid today. They know. Don't tell me they don't know."
> (soldierly) The serjeant keeps the young ones in the second rank. => "Does he?" She holds on to that with both hands. "Second rank. That's something. I'll say it over. Second rank."
@ 31 ; grief
? grief : "He's home, Your Grace. Whole. Talking." The henwife has her good cap on. "And there's a ring. Come from a goldsmith in the High Street, paid for, ordered by your chamberlain the week before the Gate." // "I never met the man. He never met me. He bought my son's wedding ring with a battle to count."
> (kind) He would have come to the wedding, and counted the guests. => "Gil says the same!" She wipes her nose. "There'll be a place laid. At the top. And nobody in it. And I'll put an egg at it, the brown kind. It's the best I've got. It's what I'd have given him." {spirits:2} !henwife_wedding
> (fair) Michaelmas, then. I shall come if I am asked. => "The KING. At a henwife's table." She looks at you, hard, and sees that you mean it. "...Then I'll want new shoes. And Gil's to shut up for the length of the grace." {commons:1} !henwife_wedding
`);

Talk.thread('beggar_name', 'job:beggar', 'Old Godwin had a trade', `
@ 3
? : "A farthing, Your Grace? ...No, you needn't. You stopped. That's a farthing's worth." The old beggar by the tithe barn squints up. // "I was a wheelwright. Thirty years. You'd not think it. I've made wheels that are still going round this town with other men's carts on them."
> (kind) What happened? => "A fever. Then my hands shook. You can't true a wheel with hands that shake." They are held out; they shake. "It's not drink. Everybody thinks it's drink. I'd tell them, but why would they stop to hear it?"
> (shrewd) Which carts? => "The reeve's. The miller's big wain. The castle bread cart; that's mine, both wheels." A flicker of the old pride. "Eighteen years on that one. Listen to it when it goes by. It doesn't knock."
@ 12
? : "Your chamberlain stopped, Your Grace. He gave me a farthing and he WROTE IT DOWN. I said, what's that for? He said, 'So that it happened.'" The old man shakes his head. // "Then he asked my name. Godwin Wright, I said. He said, 'Wright. A wheelwright?' He knew. From the NAME. Nobody's called me Wright in eleven years. I'm Old Godwin."
> (kind) Godwin Wright. I shall use it. => The old man sits up a little straighter against the barn wall. "It sounds strange. Like a coat I've not worn." A breath. "It still fits."
> (shrewd) What did he want with a wheelwright? => "He asked could I still TELL a good wheel, if I couldn't make one. I said I could tell one in the dark, by the sound." A slow blink. "He wrote that down too."
@ 22
? : Old Godwin is not by the tithe barn. He is in the castle wagon yard, on an upturned bucket, with a stick, and a line of carts is going slowly past him. // As each one passes he listens, and says "Sound," or raps the wheel he does not like. // "Inspector of wheels to the Host, Your Grace. A penny a day and my dinner. I can't make them. I can HEAR them. Not one of them broke on the road to Fenwick or home again. Four hundred children, and not a wheel."
> (kind) That is a wheelwright's work, Master Wright. => "Master Wright." He says it over. "He put it on the roll that way. 'G. Wright, wheels.' I'm on a roll, Your Grace. I've a line." {spirits:2}
> (soldierly) Not a wheel lost, there or back. I shall remember whose ear that was. => "It's only listening." He raps a hub. "That one. Take it off. It'll go by Tewsday." The carter, without a word, takes it off.
@ 30 ; grief
? grief : "I've a thing to ask, Your Grace. It's above my place." Godwin Wright has his cap in his shaking hands. "The wagon that carries him to the meadow. I'd like to have passed its wheels. All four. Myself." // "He stopped for me. He wrote me down so I'd happened. I can't make him anything. But I can see that he goes there without a knock."
> (kind) There is no one else I would have do it. => He goes down the wagon on his stick, slowly, and lays his ear against each wheel in turn while a groom walks it a quarter round. // It takes a long time. Nobody hurries him. "Sound," he says, four times. And then, to the wagon: "There. That's square." {spirits:2} !godwin_wright
> (fair) It is exactly your place, Master Wright. It is your office. => "My office." He puts the cap back on. "Aye. So it is." !godwin_wright
`);

Talk.thread('guild_surplus', 'job:guildmaster', 'The guild supports every king', `
@ 3
? : "The guild supports Your Grace. I say it formally." The guildmaster's chain of office is very large. // "The guild supported the late king, and his father. The guild will support whoever comes after. It is not personal. It is policy." // "Sentiment is for people with nothing to insure."
> (wry) I am touched by the warmth of it. => "Warmth costs fuel, Your Grace." Not a flicker. "We offer stability. It is cheaper, and it does not go out."
> (shrewd) And if I asked the guild for something? => "The guild would consider it. At length. In committee." A thin smile. "It is how we have survived three reigns. By the time we decide, the king has generally changed his mind, or died."
@ 9
? : "Your tax collector, Pell. The guild has had words about that man for six years." The guildmaster has a paper, and is holding it oddly. "We kept a file. Every sharp practice. Every hard collection." // "And it now appears that every penny of the surplus bought children out of a Tally House. Forty-one. // "The guild's file is, in fact, a list of ransoms. I have had to read it again from the beginning. It reads quite differently."
> (kind) It is a strange thing, to have a villain taken away from one. => "It is extremely inconvenient." A long pause. "It is also the only thing in that file of which this guild can be proud, and none of it was ours."
> (shrewd) What will the guild do with its file? => "I proposed that we burn it. I was outvoted." The guildmaster clears a throat. "It is to be bound, and kept in the Guildhall, and shown to apprentices. Under the heading 'How We Were Wrong'."
@ 23
? : The guildmaster's chain of office is lying on the table, and the guildmaster is looking at it. // "Ser Humphrey Gault has founded a house for the bought children. Out of his own purse. A man I have known thirty years, and I should have said he had no more heart than a strongbox." // "The guild met last night. I put it to them that we 'consider' a subscription. A weaver stood up and said, 'Consider be damned.' It passed in four minutes. Nothing has ever passed in four minutes."
> (kind) Then the guild has done something from sentiment. => "It has. I shall have to minute it." The guildmaster looks, for a moment, quite lost, and then not. "Twelve crowns a year. In perpetuity. I voted for it. I am told I shouted." {commons:1} !guild_votes
> (wry) Four minutes. The late king would have been dead of shock. => "I very nearly was." The chain is picked up and put on; it does not seem quite so large. "I find that I support Your Grace. Not as policy. I thought you should have it from me before I change back." {spirits:2} !guild_votes
`);

Talk.thread('landlord_rivals', 'job:landlord', 'The Packhorse and the Regret', `
@ 4
? : "The Boar's Regret has the town, Your Grace. We at the Packhorse have the carriers and the quality." The landlord polishes a tankard that is already clean. // "Yarrow at the Regret waters his ale. I name no names. I've also heard it said that I water mine. That's Yarrow's doing. Forty years our fathers said it of each other."
> (wry) And does either of you water it? => "Certainly not." A pause. "It's the same brewer. We both know it. It's the same ALE. The quarrel is entirely about the sign."
> (fair) Two full houses in one small town. There are worse rivalries. => "There are." Grudging. "He's a good cellar. I'd not say it in the square. He's a draught through his back door that keeps it sweet. I've been trying to get one for years."
@ 19
? : "Forty Aurenne lances quartered on me, Your Grace, and they've drunk the Packhorse dry. DRY. In four days. I've never run out since my father's wake." The landlord is grey. // "I swallowed it and went round to the Regret. To YARROW. With my hat in my hand. I said, 'Jocelyn, I'm out.' I expected to be cried in the market."
> (kind) What did he say? => "He said, 'How many barrels?' And had his boy roll six round by the back lanes, so the High Street shouldn't see." The landlord shakes his head. // "He'd not take more than cost. He said, 'They'll go home and say Harrowmark had no ale. I'll not have that said of the TOWN.'"
> (wry) So the Aurenne lances have been drinking the Regret's ale and praising the Packhorse's. => "And saying what's wrong with it. And finishing it." A reluctant grin. "Yarrow came and stood at my door to hear them. We stood there together. It's the best evening I've had in years."
@ 27
? : "We've done a thing, Yarrow and me. For tonight." The landlord jerks a thumb at the square. There are trestles set out between the two houses, and barrels from both on the same stand. // "Half the town's sons march in the morning. Nobody wants to sit in one house or the other. So it's one house, tonight. In the street. His ale and mine. You'd not tell them apart. You never could."
> (kind) What have you called it? => "The Packhorse's Regret." Deadpan. "He wanted the Regretful Packhorse. We'll have that out after. If there's an after, there'll be time to quarrel in it." {spirits:3} !one_house
> (soldierly) That is well done. Men march better from one table. => "That's what he said. Nearly. He said, 'They're going out as one town. Let them drink as one.'" A long breath. "I'll water his ale tomorrow. In conversation. Tonight it's the best in the kingdom." {commons:1} !one_house
`);

Talk.thread('minstrel_verse', 'job:minstrel', 'The fourth verse', `
@ 3
? : "I've a song about you, Your Grace. Three verses. The soldier, the boar, the crown." The minstrel tries a chord. // "It goes well enough in the Regret. But it wants a fourth verse, and you've not DONE anything yet. No offence. You've only been king." // "Yesterday you rode to the moor for your girl. That's a verse, that is. If I can get 'feverwort' to scan."
> (wry) I shall try to do things that rhyme more easily. => "I'd be obliged. 'Moor' is good. 'Daughter' is hard. There's only 'water' and 'slaughter', and I'd sooner not." A grin. "'Home' is the one. Everything rhymes with home, if you sing it right."
> (kind) Sing it as it happened. That will be enough. => "As it happened? In a SONG?" The minstrel is doubtful. "...A man rode fast because his child was sick. It's very plain." The chord again, slower. "It might do. Plain might do."
@ 10
? : "I've your fourth verse, the moor one. And a fifth, the meadow. And tonight they wanted a sixth before I'd finished my ale." The minstrel has ink on every finger. // "You keep DOING things. I can't keep up. I've a verse for the thane with the green branch that I can't get through without my voice going, and I wrote it."
> (kind) Which verse do they ask for most? => "The moor. Still. Not the battle." A thoughtful look. "They cheer the battle. But they go quiet for the moor, and they join in on 'home'. It's the one that's about them."
> (wry) I apologise for the inconvenience. I shall try to have a dull week. => "Don't you dare. I've never eaten so well." A strum. "Only leave me a day between, to find the rhymes."
@ 22
? : "I'd a march ready for the carts, Your Grace. A proud one. Drums in it." The minstrel has the pipe in both hands, unplayed. // "And they came in so quiet. Children in carts, not making a sound. I couldn't. I played the lullaby instead; the one every mother in the town knows. // "And the women started singing it. And then some of the children knew it. From BEFORE. They'd kept it."
> (kind) That is the verse, then. No words of yours at all. => "That's what I think. The seventh verse is the lullaby. I'll just stop and play it, and let the room sing." The minstrel breathes out. "First time I ever wrote a verse by leaving one out." {spirits:2}
> (fair) What they kept, through all of that, was a song. Remember it. => "I'll never forget it. A place counts everything and can't count a tune." A slow nod. "That's why they lost, when you come to it. There's a thing they'd no column for."
@ 30 ; grief
? grief : "I've been asked for a verse for him. The chamberlain. For after the Honours." The minstrel looks ill. "I tried a grand one. It was false. I tried a sad one. It rhymed, and I burned it." // "Then I found that the soldiers had one already. An old marching thing. 'Socks and bread and a dry place to lie.' It's his. He made it at some place called Harkness, to keep a column walking. It's not even good."
> (kind) Then sing that. It is the one he wrote. => "As the last verse? Of a king's song?" A long silence. "...Yes. The soldier, the boar, the crown, the moor, the meadow, the children. // "And then the quartermaster's, in his own words, about socks." The minstrel wipes both eyes. "That's the whole song. It was about him the entire time." {spirits:2} !song_done
> (wry) He would have asked how many verses, and whether it could be done in fewer. => A cracked laugh. "Eight. And no. I'll tell him it balances." !song_done
`);

Talk.thread('candle_hackett', 'job:candlemaker', 'The Hacketts of the High Street', `
@ 7
? : "I've two brothers on your wall today, Your Grace. Tom and Hal. I'm the one that stayed with the shop." The candlemaker is dipping, steadily, as if rhythm could hold a roof up. // "Our mother's upstairs at the window. She's not moved since dawn. I've offered her broth. She says she'll eat when she's counted two coming down the hill."
> (kind) I will send word to her the moment I can. => "By name. Tom, and Hal. She'll not believe 'the Hackett boys are well'. She'll want each." A dip. // "Tom's the gambler. Hal's the steady one. If it's to be one of them, God forgive me, I know which it'll be. It's always the steady one."
> (soldierly) They are well placed and well led. => "I believe it." Another dip. "I only make candles. All I can do for a wall is see there's light on it."
@ 8
? : The candlemaker's shop is shuttered, but the door is open. Inside, eleven tall candles of the best white wax are standing in a row, unlit. // "For the chapel, Your Grace. One each. No charge. I made the eleventh with my own hands. It took four tries. Hal was the steady one. I told you. It's always the steady one."
> (kind) I am sorry for it, with my whole heart. => "Mother counted one coming down the hill. She said, 'Which?' I said Tom. She said, 'Then Hal's paid for him.' And she ate the broth." // The candlemaker straightens a wick. "I don't know what she meant. I think Tom does."
> (fair) He shall be named in the chapel and on the barracks wall. => "Ser Bryn's been. He stood in this shop with his helmet off. He said he'd taught Hal to hold a spear, and that he'd held it." A breath. "It's a small thing to be told. I've held on to it."
@ 16
? : "Tom's been by, Your Grace. He's paid Mother every penny he ever had off her. I never thought to see it." The candlemaker shakes a head. // "Your chamberlain's cleared his debts and has him paying it back at a penny a watch. Tom's given up the dice. He sat with Mother an hour and he didn't fidget." // "She said after, 'He's sitting like Hal.'"
> (kind) He is carrying two men's steadiness now. => "That's it. That's exactly it." The candlemaker looks at the stairs. "She's come down to the shop. First time since. She's trimming wicks. Badly. I've not the heart to do them over till she's abed."
> (shrewd) The chamberlain knew what he was buying. => "He told Tom he doesn't lose investments." A short laugh. "He told ME, when he came for the castle's order, that a penny a watch for four years is a man who has to stay alive. He'd worked it out. For Mother."
@ 29 ; grief
? grief : There is one candle in the candlemaker's window: tall, plain, the best white wax, burning in daylight. "For him, Your Grace. Mother made it. Herself. She's not dipped a candle in ten years; her hands are bad." // "It's crooked. She wouldn't let me straighten it. She said, 'He kept one of mine alive. It can be crooked.'"
> (kind) It is the straightest candle in the town. => "I'll tell her the king said so." The candlemaker's voice gives. "Tom's home. He's upstairs with her. He's to pay the rest into the widows' box. She said, 'Good. That's what Hal would have done with it.'" {spirits:2} !hackett_candle
> (fair) Let it burn until the Honours. I will see that you want for no wax. => "It'll burn till it's done. Then she'll make another. She's said so." A nod at the stairs. "It's given her hands something to do. He'd have liked that best. He never could abide a thing standing idle." {commons:1} !hackett_candle
`);

Talk.thread('gatekeeper_hinges', 'job:gatekeeper', 'Forty years of nobody oiling a hinge', `
@ 3
? : "A man in grey rode through my gate, Your Grace. The Drossen envoy. He looked at my hinges." The East Gate's keeper is looking at them too. // "Rust. I've known it thirty years. The gate's not shut since your grandfather; it leans. I never minded. Nobody was coming. He looked at them like a man reading a bill."
> (soldierly) What would it take to make it shut? => "Timber, iron, a week and somebody who cared." A shrug. "I've had the first three asked for under two kings. It's the fourth that's been wanting."
> (shrewd) He was counting what it would cost him to come through. => "That's what I thought." The keeper spits. "And it came out cheap. I saw it in his face. I've not slept right since. I've been proud of a gate that can't shut."
@ 16
? : "The Marshal of Drossen came through under a green branch. A proper soldier. He looked at my gate as well." The keeper scratches a grizzled chin. // "But he stopped. He said, 'Your pintle is sound, keeper. It is only the strap that has gone. One day's work for a smith.' // "He told me how to mend the gate he might have to break. I asked him why. He said, 'I do not like to see a thing kept badly. Even yours.'"
> (wry) An enemy with standards. They are the worst kind. => "I've had the smith to it. He was right. One day." A scowl of admiration. "I don't know what to think of a man who'll tell you that. I'd have left it rusty, in his place."
> (kind) Then he has done you a service, whatever his reasons. => "He has. I'd thank him. I'll not, mind. But I would." The keeper lays a palm on the oak. "She moves now. Listen."
@ 26
? : "I passed the King of Drossen through, Your Grace, in a plain grey coach. And he looked at my hinges. They ALL look at my hinges." The keeper is grinning. // "And she was shut. Barred. I made him wait while I opened her. Both leaves, slow, so he could hear how she swung. He wrote something down. I hope it was a large number."
> (kind) You have been waiting thirty years to keep a king waiting. => "I have. I never knew it till I did it." A deep breath of satisfaction. "Then I shut her behind him. Just to show I could." {spirits:2} !gate_swings
> (soldierly) A gate that shuts is worth fifty men. He knows it. => "So I've been told. By his own marshal." The keeper pats the bar. "I oil her Tewsdays now. Old Adam at the castle taught me that. A gate that squeals is telling tales." {host:1} !gate_swings
`);

Talk.thread('tanner_well', 'Fabian Tallow', 'The well by the tannery', `
@ 2
? : "They're saying the princess has the fever, Your Grace, and that it came out of Tanners' Row. Out of MY well." The tanner's arms are stained brown to the elbow. // "That well was my father's. We've drunk from it all our lives. There's a bath-woman at the castle says it's poison. I've had a stone through my shutter."
> (fair) Nobody will be blamed before it is known. I will have it looked at. => "Looked at by who? A physician who says it's the air, or a woman who boils kettles?" Bitterly. "It's my living. If the well's shut, the pits are dry."
> (kind) Has anyone in your own house been sick? => A silence. "...My youngest. In the spring. And my brother's wife." Another. "And the Brooks next door, three of them. I'd put it down to the season."
@ 8
? : "I did a thing, Your Grace. I counted. I'm not a counting man." The tanner holds up a tally stick, notched. "Every house that draws from my well. Every fever in two years. And every house on the top well, the same." // "Eleven notches to one. I did it four times. Eleven to one. It's my well. It's been my well the whole time. My own girl."
> (kind) You could not have known. And you counted, when you could have looked away. => "I wanted to look away." The stick shakes. "I'd have given the tannery to be wrong. The pits drain into the ground and the ground drains into the well. My father dug them a yard apart. For convenience."
> (soldierly) What will you do? => "Shut it. Myself. Before anybody orders it." A hard breath. "I'll not have it said a Tallow had to be made to."
@ 17
? : There is a great flat stone over the tannery well, and a board on it: SHUT BY F. TALLOW. DRINK FROM THE TOP WELL. Somebody has chalked, underneath, GOD BLESS HIM. // "I haul water from the top well for the whole Row now, Your Grace. Every morning. Forty buckets. It's the least. // "There's been no new fever in nine days. Not one. Your chamberlain came and wrote that down; he said it was the most important number in his book."
> (kind) It took more courage to shut that well than to stand a wall. => "It didn't feel like courage. It felt like being sick." The tanner looks at the chalk. "I don't know who wrote that. I've not wiped it off. I look at it when I'm carrying." {commons:1} !well_shut
> (fair) The Crown will move the pits downstream. You shall not be the poorer for an honest count. => "Downstream. Below the town." A long breath. "My father'd say it was a long way to carry hides. I'd say to him: it's a shorter way than the churchyard." {spirits:2} !well_shut
`);

Talk.thread('wharf_ships', 'job:wharfinger', 'Fewer boats every week', `
@ 10
? : "I keep the quay book, Your Grace. Every hull in and out. Eleven Saltmere ships a month at Michaelmas. Four, this month." The wharfinger turns the book round. // "They say the Duchess has been hired by Drossen. Six hundred crowns. I can show you the day it happened; it's the day the ships stop. A quay knows before a court does."
> (shrewd) What else does your book know that my council does not? => "That there's tar gone upriver. A great deal. Not through me; overland, by night. I only know by what wasn't on my quay to buy." A tap on the page. "A thing that isn't there is still an entry."
> (kind) It is hard to watch a quay go quiet. => "It's like watching somebody stop eating." The book is closed. "The men stand about. Then they don't come. Then their wives come and ask if there's anything."
@ 18
? : "A Saltmere ship, Your Grace! The Sea-Mew. And the Duchess herself coming down the plank in sea-boots, swearing at a trunk." The wharfinger is flushed. // "She looked at my book. Asked to. She ran her finger down a month of empty lines and said, 'That is what the League cost you. // "I have the same page at home, with the profit on it. I did not like reading mine either.'"
> (kind) She came to see the cost with her own eyes. => "She did. And then she had six more ships signalled in before dinner." The wharfinger opens the book to a fresh page. "I've had to rule new lines. I'd stopped ruling ahead. It seemed like tempting it."
> (wry) I trust she paid her harbour dues. => "Double. And she tipped the lads in silver with a ship on it." A grin. "I've entered it under 'Duchess, repentance of'."
@ 27
? : The quay is three deep in carts, and there are Saltmere hulls moored out past the bend. The wharfinger has a boy to carry the book. // "Fourteen ships, Your Grace. Bread, bandage, arrows; and they're to stand by to bring wounded home by water, so they don't die of the cart road. // "That last was your chamberlain's. He came down and worked it out with the Duchess's master, on a barrel-head."
> (kind) A quay full of ships, the night before. That is a good omen. => "It's better than an omen. It's an entry." The wharfinger pats the book. "Fourteen in. I've left the 'out' column blank. I'll fill it when they've brought our people back. I'm ruling ahead again." {spirits:2} !quay_full
> (soldierly) Wounded by water. That will save a great many. => "That's what the master said. 'Your quartermaster has just saved forty men with a pencil.'" A slow nod. "I'd like to think a book can do that. I've kept one all my life." {host:1} !quay_full
`);

Talk.thread('netmaker_vane', 'Magota Vane', 'Vane\'s Gate', `
@ 5
? : "Vane's my name, Your Grace. Magota Vane. You'll know the word." The netmaker's fingers do not stop; the mesh grows under them. // "Vane's Gate. On the old Fen road, where Drossen begins. My great-grandfather built the toll house there, when it was only a gate and the toll was a fish." // "We left when I was six. We were lucky. We'd a boat."
> (kind) Do you remember it? => "A stone arch, and reeds, and a heron that stood on the keystone. Every morning. My mother said he was the real keeper." A knot is pulled tight. "They've a fort there now, I hear. I don't suppose he's stayed."
> (soldierly) It is the strongest place on their border. => "It wasn't built strong. It was built to stand open." Another knot. "A gate's meant to let people through. They've made it into a thing for keeping them in."
@ 20
? : "They're marching for Fenwick, and after Fenwick there's only the Gate." The netmaker has a different net on the frame: heavier, wider in the mesh. // "I'm making cargo nets for the Saltmere ships. To lift wounded. I asked for the work. Every knot, I think: that's one who'll come back over my great-grandfather's road."
> (kind) It will be your road again, when this is done. => "I'm sixty-one, Your Grace. I'll not go back to live. I'd like to see the arch, once, standing open." The fingers pause. "And the heron. I know it won't be the same heron."
> (soldierly) Tell me how the ground lies there. => "Marsh on the left. Firm on the right, where the old toll road runs. They'll have fortified the firm side; the marsh they'll think is safe." // A sharp look. "It isn't safe for them. There's a hurdle path. My father laid it. A child could cross. I did."
@ 27
? : "Ser Bryn has been to see me. And Ser Corwin. And that quiet man with the ledger." The netmaker has a slate in her lap, covered in chalk. // "I drew them the hurdle path. Where my father laid it, post by post. Fifty-five years and I had every turn. // "Ser Corwin said, 'Madam, you have just saved me a great deal of unpleasantness.' I've never been called madam."
> (kind) You have given us a way through your own gate. => "It was always meant to be gone through." The slate is turned over. "I asked one thing. That when it's taken, nobody pulls down the arch. It's only a gate. It did nothing wrong."
> (soldierly) I give you my word. The arch stands. => "Then I've done right." She picks up the netting again. "Tell them the fourth hurdle's soft. It always was."
@ 31 ; grief
? grief : The netmaker is sitting in her door in the sun, doing nothing at all with her hands. "It's taken, Your Grace. By my father's path. // "And the arch stands; a soldier came to tell me. The Fen lad from your garrison. He'd walked on to Reedmere and lit a lantern, and walked back." // "He said there was a heron on the keystone. I said, don't tell me that to be kind. He said, 'I'm Fen. We don't.'"
> (kind) Then the real keeper has come back. => "Or never left. They sit very still, herons. Fifty-five years is nothing to them." She laughs, and it turns into something else. "They can call it what they like on the maps. It's open. That's all it was ever for." {spirits:3} !vane_open
> (fair) The toll is restored to your family, if you want it. One fish. => "One FISH." She looks at you a long moment. "I'll take it. Once a year. I'll have it sent up to the castle, for the cook. That's what my great-grandfather did with it. A toll's only a way of saying hello." {commons:1} !vane_open
`);

Talk.thread('gravedigger', 'job:gravedigger', 'A man who digs', `
@ 7
? : "I've dug for this parish thirty years, Your Grace. Old folk. Babies, God help us. I've never dug for a soldier." The gravedigger is sharpening a spade as another man would a sword. // "I went up to the castle chapel yard this morning, to offer. In case. There's a big silent lad there, a gardener, digs like a machine. // "He looked at me. I looked at him. We'd nothing to say. We both knew why we'd come."
> (kind) I hope you both go home with clean spades. => "So do I. It's a trade you're glad to be bad at." A stroke of the stone. "But if it's wanted, it should be done by somebody who does it RIGHT. Square. That's all I came to say."
> (soldierly) It matters, that it be done well. I have seen it done badly, abroad. => "A pit and a prayer. I've heard." The gravedigger's mouth tightens. "Not here. Not while there's two of us can dig."
@ 8
? : "Eleven, it was. The castle lad dug them. All eleven, alone, before I got up the hill." The gravedigger says it with something like awe. // "I went along the row. Square. Six foot. Sides like a wall. And rosemary in the bottom of each. I've been thirty years at it and I never thought of the rosemary."
> (kind) Did you tell him so? => "I said, 'That's good work.' He said, 'Aye.' That's a long conversation, for diggers." A nod. "I filled in with him, after. Two spades. Nobody asked. You don't leave a man to fill in eleven alone."
> (fair) The town's dead will be more, if this goes on. You will have your own share. => "I know it. Three of the levy last week." A breath. "I put rosemary in. I'd not have, a month back. A thing like that goes from one digger to another. It's how the trade gets better."
@ 29 ; grief
? grief : "I went up, Your Grace. To offer. Same as before." The gravedigger turns a cap round and round. // "The castle lad had it dug already. By the chapel. I looked in. Square. Deep. Lined with rosemary, the whole length; he must have stripped a hedge." // "And he was stood by it with his spade, not doing anything. So I stood by it with mine."
> (kind) Thank you for standing with him. => "It's all there is to do, at that point. Stand." A long breath. "After a while he said, 'He counted my apples once.' // "I said, 'He stopped and asked after my wife's chest.' That was all. We'd each had one thing off him. It was plenty." {spirits:2} !diggers
> (soldierly) You will fill in together. => "Two spades. Aye. And I've asked to be the one that sets the turf. I've a good hand with turf. By spring you'll not see a seam." // A nod. "That's the last of what a digger can do. Make it so the ground looks as if it never minded." !diggers
`);

Talk.thread('windmiller_watch', 'job:windmiller', 'The man who sees farthest', `
@ 6
? : "I've the highest window in Underwall, Your Grace. Top of the windmill. On a clear day I see the Skarn hills, and the moor, and the river as far as the bend." The windmiller is squinting north even now. // "There's fires in the hills tonight. A great many. Not beacons; cook-fires. A cook-fire's low and it doesn't flicker. That's men sitting down to eat before they come."
> (soldierly) How many fires? => "I counted to sixty and lost my place. Say six hundred men, at ten to a fire." A sharp look. // "Nobody asked me. I've seen every army that ever came down that road, since I was a boy. They none of them looked up at a windmill."
> (kind) You should be telling this to the castle. => "I've told my wife. And the sails." A shrug. "Who listens to a miller? And I'm not even the PROPER miller. I'm the one on the Green."
@ 13
? : "I sent my lad up to the castle, Your Grace, as you said. With what I saw on the river. Timber, tar-smoke, three great frames." The windmiller is awkward with pride. // "A knight came back with him. Ser Corwin. Climbed my ladder in his good boots and stood at my window an hour. He said, 'This is the best post in the kingdom, and it has been grinding barley.' He's borrowed my eyes."
> (kind) Then the windmill is in the king's service. => "He's left me a horn. Three blasts if I see boats." It is hung round the windmiller's neck, enormous. "My wife says I'm unbearable. I've not blown it. I polish it."
> (soldierly) What do you see from there that we do not? => "Dust, mostly. You can tell foot from horse from wagons, by the colour and how it hangs. I never knew I knew. He asked, and I told him, and he wrote it all down."
@ 21
? : The windmill's sails are stopped, pointing like a clock at ten to two. The windmiller is at the top window and does not come down; you have to climb. // "Stopped them myself. First time on a working day in thirty years. I'm watching the east road. I'll see them before anybody. // "I'll see the dust, and I'll know by how it hangs whether it's an army coming home or one coming on."
> (kind) And when you see it? => "One blast for our own, coming steady. I'll set the sails in a cross, so the whole town can read it from their doors." // A breath. "I've not let myself think about the other signal. I know what it is. I'll not say it."
> (soldierly) You are the best sentry I have. Keep your post. => "I've kept it thirty years and never knew it was one." The windmiller does not take an eye off the road. "It's the same view. It's only that now it MEANS something."
@ 22
? : The sails of the windmill are set in a great X against the sky. The windmiller's voice is quite gone. // "I saw them at first light, Your Grace. Dust on the east road, low and slow. Slow! Wagons, heavy laden. And walking beside. Not marching. WALKING. That's how I knew it was children." // "I blew the horn till I'd no lip. And then I set the cross, and the whole town came out of its doors at once."
> (kind) You told them first. That was your hour. => "It was. I'd grind barley another thirty years for it." A hoarse laugh. "My wife's stopped saying I'm unbearable. She's told the whole Green that her husband saw them home." {spirits:3} !mill_cross
> (soldierly) Leave the cross set until dusk. Let them see it from Fenwick, if they can. => "I'd thought to leave it a week." A nod. "A windmill's the biggest thing a town has to say anything with. It's said 'grind' all my life. I like this better." {commons:1} !mill_cross
`);

Talk.thread('yeoman_son', 'Peter Rushby', 'A son gone to the levy', `
@ 6
? : "My Adam's gone up with the levy, Your Grace. He's my ploughman and my eldest." The yeoman is leaning on a gate, looking at a half-ploughed strip. // "He left the plough in the furrow. Right there. I've not moved it. I know it's daft. If I finish the strip, it's like saying he'll not be back to."
> (kind) Then leave it. A furrow keeps. => "It does. Rain'll not hurt it." A breath. "My wife says I'm tempting fate. I say I'm giving it something to come home to. There's a difference, though I couldn't tell you what."
> (soldierly) He will be home to finish it. They are only holding a wall. => "Only." A dry look. "I held a hayrick once against a bull. I know what 'only' is worth."
@ 14
? : "He was on the town wall, in the stones. He's come home for the night and he's not said a word." The yeoman has not moved the plough. // "He went out and stood by it. In the dark. With his hand on the stilt. I watched from the door. I thought, he'll finish the strip. He didn't. He came in and said, 'Leave it, Dad. I'm not done.'"
> (kind) He means to go on. => "He means to march. With the Host. For children he's never seen." The yeoman shakes a head. "I raised him to mind his own strip. I did it too well, or not well enough. I can't tell which."
> (soldierly) He has seen what they throw at a town. He wants it stopped at the root. => "That's what he said. Nearly. He said, 'You don't plough round a thistle, Dad. You get it out.'" A breath. "That's my own saying. I never thought to have it used on me."
@ 21
? : "He's over the border. I've a letter." The yeoman cannot read it; it is held like a hot coal. "The reeve's clerk read it me. It says, 'Dad. Don't touch the plough. A.'" // "That's all. Four words and his letter. He paid a scribe a penny for that. He could have had a whole page for a penny."
> (kind) He said the only thing that needed saying. => "He did. He's telling me he's coming back." The letter is folded, small, and put inside the yeoman's shirt. // "I walk down and look at it every night. It's rusting a bit. I've not touched it. I greased the share, that's all. That's not touching."
> (wry) A man of few words. I can see where he had it from. => "His mother talks." The ghost of a grin. "Somebody in a house has to listen."
@ 29 ; grief
? grief : The strip is ploughed. Every furrow, to the hedge, dark and straight in the morning light. The yeoman is leaning on the same gate. // "He came home last night, Your Grace. Walked in at dusk. Didn't stop for his supper. Went straight to the field, yoked the oxen by lantern and finished it. // "I held the light. He never said a word till the last furrow. Then he said, 'There. Now I'm back.'"
> (kind) Now he is back. => "He is." The yeoman's jaw works. "He's asleep. He'll sleep till Sunday. I've not the heart to wake him for the Honours, and I will, because he'd want to stand for the chamberlain. // "He said that man walked the whole column asking who'd left what undone at home. He told him about the plough. The chamberlain said, 'Then you have an appointment, Rushby. Keep it.'" {spirits:3} !plough_done
> (soldierly) He kept his appointment. => "He did." A long breath. "And somebody else kept none of his own, so my lad could." !plough_done
`);

Talk.thread('dairymaid_shouts', 'Muriel Mudd', 'The one who shouts', `
@ 5
? : "Your Grace, do you know the garrison? All of them?" The dairymaid is blushing into her yoke. // "There's a young one. Very clean helmet. He came to the farm for the barracks' milk and he dropped the pail. Then he apologised to the COW." // "I've not got his name. I've only got that he's loud."
> (wry) Seventeen, nearly, and shouts? That is Edd Marsh. => "Edd Marsh." She tries it. "Marsh. From the marsh farms?" A delighted laugh. "We're Mudd. Mudd and Marsh. My father'll never let it rest."
> (kind) I may know the one. Shall I say that somebody asked? => "NO. No. Don't." A pause. "...You could say the cow's recovered. If it came up."
@ 10
? : "I was at the tourney. He was in the stand, shouting for Ser Isolde. The WHOLE time. I could hear him over the trumpets." The dairymaid sets down her pails. // "He thinks the world of her. Well. She's a knight, and she's lovely, and she rides like fire. I sell milk."
> (kind) A lad may admire a knight and still drop a pail for a dairymaid. => "Do you think?" She thinks about it. "He did go red. Before the pail. I'd put that down to the cow."
> (wry) He shouts for her. He apologised to your cow. I know which runs deeper. => She laughs till she has to sit on the stile. "The cow says the same. She's not stopped talking about it."
@ 19
? : "He came for the milk himself, Your Grace. He's not on milk duty. He'd swapped." The dairymaid can hardly get it out. // "He stood there and said, very loud, 'I'm going to Fenwick in the van behind Ser Isolde and I might not come back and I wanted to say your cow is a very fine cow.'" // "And then he said, quieter, 'I'm Edd.' And I said, 'I know. I'm Muriel.' And he said, 'I KNOW.'"
> (kind) He has been asking your name about the garrison for a fortnight, I expect. => "He had it off the egg-wife's son. He'd been practising it. He said it right." She has both hands on her cheeks. "I gave him a cheese. To take. It was all I had to hand."
> (soldierly) A man who says a thing like that before a battle means it. => "That's what my mother said. She said, 'They only tell the truth when they think it's the last chance. Hold him to it after.'" A firm nod. "I mean to."
@ 29 ; grief
? grief : "He's home, Your Grace. He came straight to the farm, before the barracks. He'd the cheese. He'd not EATEN it. He'd carried it to Fenwick and the Gate and back." The dairymaid is laughing and crying at once. // "He said it was the first thing anybody ever gave him to come back with. It's gone hard as a brick. He's keeping it. On a shelf."
> (kind) And what did you say to him? => "I said, 'You're very quiet.' He said, 'I've done my shouting. I shouted a street open.' And then he asked my father, proper, in the yard, at the top of his voice, so the whole Green'd know it was honest." {spirits:3} !mudd_marsh
> (wry) Mudd and Marsh. Your father will never let it rest. => "He's ALREADY started. He says the children'll be born in boots." A great happy sigh. "It's the first joke he's made since the levy went. I'd marry anybody for that." {commons:1} !mudd_marsh
`);

Talk.thread('shepherd_stag', 'job:shepherd2', 'A white stag above the mill', `
@ 11
? : "I've seen a thing on the hill, Your Grace, and I'd sooner tell a king than the alehouse." The shepherd leans on a crook. // "A stag. White. Not grey, not pale. White as a washed fleece. At the edge of the hanging wood, at dusk." // "I've kept sheep on that hill forty years and my father before me. There's no such beast. I know a goat. It wasn't a goat."
> (kind) What did it do? => "Stood. Looked down at the town. Then at me. Then went into the wood without moving a leaf." A long breath. "I'm not a fanciful man. I've told no one. They'd say it was the ale, and I don't drink."
> (shrewd) Has it been seen before, in the old stories? => "My grandmother had a rhyme. 'White hart on Harrow hill, something ends and something will.'" A wry mouth. "She'd one for everything. Most of them were about turnips."
@ 24
? : "I've seen him again. Three times now. Always at dusk, always the one place." The shepherd is troubled. "My dogs won't run him. They lie down. Both. I never saw a dog lie down for a deer." // "And I've found where he beds. There's no slot. No droppings. Only the grass pressed flat, and it's warm."
> (kind) Does it frighten you? => "No. That's what's strange." The shepherd thinks. "It's like when the priest comes to the door and it's not bad news. You'd thought it would be, and it's only a visit."
> (soldierly) Leave him be. Tell no hunter. => "I'd break my crook over the man who tried." Flatly. "Whatever he's come for, it's not to be meat."
@ 26
? : "The whole town's seen him now. Three drovers, in broad day. Above the mill, looking at the keep." // The shepherd is almost aggrieved. "They'll all have their notions. A sign of this, a sign of that. War. Peace. The end of the world." // "I'll tell you what I think, and I've known him longest. I think he's only come to see. Something's going to happen here that's worth an old thing coming down off the high ground to look at."
> (kind) I hope we give him something worth the journey. => "So do I." The shepherd looks up at the hill. "I'll tell you one more thing. He's not looking at the keep. // "Everybody says the keep. From where he stands, the line of his eye goes to the east road. He's watching the road." {spirits:2} !white_stag
> (wry) And the fourth drover? I am told there is always a fourth. => "Says it was a goat." A snort. "There's always one. God made him so the rest of us would know we weren't dreaming." !white_stag
`);

Talk.thread('gingerbread_tower', 'job:gingerbread', 'The tower always breaks off', `
@ 3
? : "Gingerbread castles, Your Grace! A penny. It's your castle. More or less." The gingerbread-seller holds one up. It has walls, a gate, and a stump. // "The tower always breaks off. In the mould. Forty years my mother baked them and the tower's never once come out whole. We sell the towers separate, for a farthing. The children like them better."
> (wry) I know the feeling. The real one leaks. => A shout of laughter. "Does it? I'll tell the children. They think it's all gold inside."
> (shrewd) Is it the mould or the mixture? => "My mother said the mould. I say the oven. We've been arguing it since I could stand." The stump is examined. "She's eighty. She'll not have the mould touched. Her father carved it."
@ 10
? : "Tourney day, and I've sold two hundred castles. And a new line." The gingerbread-seller produces a flat brown knight with one arm. // "Ser Isolde. One-handed. The other arm broke off in the mould and I thought, well, there it is. That's Providence. I've sold out. There's little girls all over the Green holding a one-armed knight."
> (kind) She would be delighted. => "Would she? I'd thought she might have me taken up." A relieved breath. "I'll send one to the castle. With the arm. Separate. For a farthing."
> (wry) You make a virtue of every breakage. It is a philosophy. => "It's gingerbread." Cheerfully. "If you can't make it whole, you make it the kind that was meant to be in two pieces."
@ 22
? : The gingerbread tray is empty. The gingerbread-seller is sitting on the upturned basket, looking at an old carved mould in her lap. // "I gave them all away, Your Grace. To the cart children. Every castle on the tray. One little lad turned his over and over, and he said, 'Where's the tower?' // "I said it breaks. He said, 'Ours had a tower. The Tally House. It was the only part I liked. You could see out.'"
> (kind) What did you say to that? => "Nothing. I came home and I took my grandfather's mould to the carpenter." She holds it up. Along one edge the wood is fresh-cut. // "He's eased the tower. One shaving. Forty years, and it wanted one shaving. My mother's not speaking to me."
> (fair) Did it come out whole? => "First one out of the oven. Whole. Tower and all." She is half laughing. "I took it to the lad. He looked through the window of it. There's no window, it's gingerbread. He looked through it anyway." {spirits:2} !tower_whole
`);

Talk.thread('pedlar_tokens', 'job:pedlar', 'What a pedlar carries', `
@ 3
? : "Pins, ribbons, news, Your Grace. The pins and ribbons I charge for." The pedlar swings the pack down. // "I walk the wool road to the Fen March and back. Twice a month, till lately. I've a thing in my pack I've not known who to show." // It is a small lead disc, stamped with three strokes and a bar, and a number: 1,807. "A child gave me that for a ribbon. At Fenwick. She'd nothing else. She said it was hers. She said it WAS her."
> (kind) Did you take it? => "I gave her the ribbon and I gave her that back. She wouldn't have it. She said, 'If I have the ribbon I don't want the other.'" The pedlar turns the disc over. // "I've carried it a year. It weighs nothing. It's the heaviest thing in the pack."
> (shrewd) How many such children did you see? => "I stopped counting. I thought, that's what THEY do." A long breath. "A great many. They're very clean and they don't run about."
@ 9
? : "I'd a mind to throw it in the Harrow, Your Grace. The token. And then I heard about the tax man and his forty-one." The pedlar has it on a string now. // "A man with a strongbox did more than a man with two legs and a pack. I've walked past that place forty times. I sold them RIBBONS."
> (kind) You saw them. You carried one home. That is not nothing. => "It's next to nothing." Harshly. Then, slower: "But I know the lanes. The back ways. Where the toll-men don't look. I know which houses in Fenwick would open a door."
> (soldierly) That is worth more than you know. Will you tell it to Ser Corwin? => "A pedlar, telling a knight his road?" A pause. "...Aye. I'll tell him. I'll draw it on the back of a ribbon card. Every lane."
@ 22
? : The pedlar's pack is on the ground, open, and it is empty. "I walked in with the Host, Your Grace. To show the lanes. And I stood in the square at Fenwick when they opened that house." // "I'd the token in my fist. I said the number to every girl who came out. One thousand eight hundred and seven. And one of them stopped. Eleven, now. She'd a ribbon in her hair. Faded to nothing. Mine."
> (kind) You brought her token back. => "I held it out. She looked at it. She said, 'I don't want that. I've a name. They wrote it down, large.' And she took my hand instead, and walked me to the cart." // The pedlar cannot go on for a moment. "So I threw it in the Harrow after all. Off the bridge, coming home. It made no splash to speak of." {spirits:3} !token_gone
> (fair) And the pack? => "Gave it all away on the road. Every pin. There's four hundred children between here and the border with ribbons on." A cracked laugh. "I'm ruined. I've never been so well off." {commons:1} !token_gone
`);

Talk.thread('rector_sermon', 'job:rector', 'A sermon on patience', `
@ 2
? : "The church is full, Your Grace, on a working day. They heard about the little princess, and they came. I never rang." The rector of All Hallows looks at his own people as if he had not met them before. // "I'd a sermon written for Sunday. On patience. I've preached it for thirty years, with small changes. I don't think I can preach it to this."
> (kind) What do they want to hear? => "Nothing. That's what's undone me. They don't want me to say a thing. They want to be in the same room and have somebody hold the door." A slow breath. "Thirty years, and I thought I was there for the sermon."
> (soldierly) Then hold the door, Father. It is good work. => "It is." He looks at his hands. "It's a great deal harder than talking. I keep wanting to improve the silence."
@ 7
? : "I've no sermon for today either. They can hear the wall from the porch." The rector has taken off his stole and is carrying buckets. // "A woman asked me whether God was on our side. I've an answer for that. Three pages. I looked at her and I said, 'I don't know. But I am.' I've never said so short a thing in my life."
> (kind) It was the right length. => "It was the truth. That's what frightened me. The three pages were only true-ish." He sets down a bucket. "I think I've been preaching to keep from having to stand next to anyone."
> (wry) Buckets suit you, Father. => "They do, don't they?" He is surprised into a smile. "I've a good arm. Nobody knew. Nor did I."
@ 21
? : "They've marched. And the church is full again, and I've STILL no sermon. I burned the one on patience." The rector is sitting on the chancel step, among his people, with a child asleep against his arm. // "I'm learning names. I thought I knew them. I knew the families. Each one's got a different thing they're frightened of. I'd been praying for 'the parish'. That's nobody."
> (kind) That is most of a priest's learning, I am told. => "Who told you that?" He looks up. "...Father Anselm, at the castle. He said it to me years ago. I thought he was being modest. He was telling me the whole of the trade, and I didn't hear."
> (fair) What will you preach, when they come home? => "If they come home, nothing. I'll open the doors and ring the bell and get out of the way." A breath. "And if they don't, the same. I see that now. It's the same either way."
@ 30 ; grief
? grief : "I've been asked to stand with Father Anselm on the meadow. To say the town's part." The rector has a single sheet of paper, with four lines on it. // "I wrote a sermon. For the chamberlain. Forty years I've wanted a subject like that. A good man, a brave death, a nation saved." // "I've cut it to this. It says: 'He asked after us. He wrote down what we said. He came back to see if it was mended.' That's all. I can't improve it."
> (kind) It is the best sermon you have ever written. => "It's the only one." He folds the sheet. "The rest were about patience. This one's about paying attention. I find I'd got the two confused." A long breath. "I'll say it once, and then I'll hold the door." {spirits:2} !rector_door
> (wry) Four lines. Your parish will think you are unwell. => "They'll think I've been converted." A real laugh. "They'll be right. By a quartermaster. Don't tell the bishop." !rector_door
`);
