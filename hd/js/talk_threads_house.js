'use strict';
/* Small stories in the household, told over three to five visits across the month.  Talk.thread(key, who, title, block):
 *   "@ 5" or "@ 5 ; tags"   a visit, open from that day          "? tags : what they say // a second paragraph"
 *   "> (tone) the king's answer => their reply  +remembered {fx} !flag"
 * Every visit is one screen: what they say, two or three answers, one reply.  The last visit sets th_<key>.
 *
 * The household's own calendar, which lines, exchanges, threads and trees all keep to:
 *   day 11  Gil Wainwright asks Clary on the east wall (no ring yet); the chamberlain orders one from the goldsmith in
 *           the week before the Gate; it comes on day 29 with his note; they wed at Michaelmas
 *   day 12  the stable fire: Rafe's lantern, a rusted hook, Ser Corwin's spark; Kit gets the grey out
 *   day 16  the Prince rides out on old Merrylegs, Ser Wat at his stirrup; everything right except the gate
 *   day 19  Tobin asks Marta over burnt onions; day 25 the kitchen wedding (Brask hid the cake a week)
 *   day 22  the butter war ends: Master Pike, once a scullion here, carries the trays up
 *   day 27  Jess, taught her letters by Wilf, writes her name in the household book
 *   all month: Tom Hackett's debt to his dead brother Hal (a penny a watch); Simm and the dark; Mun's coin;
 *   Nan Rudd's ninth step (the Princess's way to the library); Bess's Jem on the Sea-Mew; Hugh Fenner's lantern
 *   for Reedmere; Edd Marsh and the dairymaid Muriel Mudd; Ned Hallow's boots ("Complaint entered. Now find
 *   another. A.T."); Will Garth's one true line; Brother Luke's third voice, a Fen boy from the chapel steps. */

Talk.thread('rafe_lantern', 'Rafe', 'The lantern in the hay', `
@ 12
? : "It was my lantern, Your Grace. In the stable. I hung it on the hook, same as every night, and I went for my supper. When I came back the hay was alight." // He says it to the floor. "Nobody's said it was me. I'd sooner somebody did."
> (kind) Was anyone hurt? => "No, Your Grace. Kit got the grey out. Not a horse lost." He breathes. "I'd not thought to start from that end of it." +rafe_kind
> (soldierly) You told me yourself. That counts for a great deal. => "It doesn't put the roof back." A pause. "But I've said it now. I couldn't swallow, before."
> (fair) I will have it looked into. Properly. => "Yes, Your Grace. I'd like that. Whatever it finds."
@ 15
? : "Master Thistlewood came down, Your Grace. He climbed up to the beam himself, at his age, and looked at the hook. Rusted through. He said the lantern fell. He's written it so." // "I hung it on a rusted hook. I still hung it."
> (kind) A man is not to blame for what he could not see. => "That's what Dunstan says." He turns the bit of harness over. "I'll come round to it. I think I've to hear it a few more times."
> (wry) Then the Crown is at fault. It was the Crown's hook. => He nearly laughs, and is shocked at himself. "You can't say that, Your Grace. ...Can you?"
@ 27
? f:tm_rafe_kind : "I'm sitting up with the lantern tonight, Your Grace. The new hook's iron, with a guard on it." // "You asked me first if anyone was hurt. I've thought about that. It's what I'd ask a lad, now, if it were him."
? : "I'm sitting up with the lantern tonight, Your Grace. The new hook's iron, with a guard on it. I'm not afraid of it. I only want to watch it behave, the once."
> (kind) Then I will sit with you a while. => You sit on an upturned bucket. The lantern does nothing at all, for a long time. "There," says Rafe at last. "That's all it ever had to do." {spirits:2}
> (soldierly) Stand your watch. Then sleep. => "Yes, Your Grace." He settles his back against the post. "I think I will. After."
`);

Talk.thread('simm_dark', 'Simm Carter', 'The dark stretch', `
@ 4
? : "Can I ask you a thing, Your Grace? As a soldier? ...Were you ever frightened of something daft?" // Simm Carter looks at the north tower, where the torch is out again. "Not the enemy. Something daft."
> (wry) Geese. To this day. => "GEESE?" His whole face opens. "Truly? ...It's the dark, with me. The stretch by the north tower. I've not told anybody. I hum."
> (soldierly) Every man on a wall is afraid of something. What is yours? => "The dark, Your Grace. Only the dark. By the north tower. I hum, to get past it."
@ 14
? : "I was on the dark stretch when the first stone came over, Your Grace. In the night. And I thought, well, that's worse than the dark." // "And then I thought: so the dark's not the worst thing. I'd never had anything to put next to it before."
> (kind) That is most of courage, Simm. Having something to put next to it. => "Is it?" He considers. "I thought it'd be bigger. Courage. I thought it'd feel like something."
> (wry) Did you hum? => "I did not." He looks astonished. "I never thought of it. I was too busy."
@ 24
? : "I've a thing to show you, Your Grace." He walks, quite steadily, down the unlit stretch to the north tower and back. He is not humming. // "A little lass from the carts was scared to go to the privy in the night. I walked her. You can't hum when you're the one somebody's holding on to."
> (kind) You have relieved the watch on that stretch, Simm. For good. => He goes scarlet with pleasure. "I'll still hum a bit, Your Grace. For pleasure. It's a good tune." {spirits:2}
> (soldierly) Well done, soldier. => He stands up very straight, and something falls out of his helmet. It is a crust. He does not pick it up until you have gone.
`);

Talk.thread('hackett_debt', 'Tom Hackett', 'What Tom Hackett owes', `
@ 3
? : "Your Grace wouldn't know the odds on a thing, would you? Only I owe Jon Sutter fourpence, Bran a shilling, my brother Hal nine shillings, and a man at the Regret I've not seen the face of." // He grins. It does not reach very far.
> (wry) The odds on your paying any of it? => "Long, Your Grace. Very long. I'd not take them myself." The grin goes. "Hal says I'm to stop. He says it like I'd say it to him, if it were him."
> (fair) Nine shillings to your brother is the one to pay first. => "That's what Hal says. Well. He would." A pause. "He'd never ask for it. That's what makes it the worst one."
@ 9
? : "I paid Hal, Your Grace. All nine. I put it in his hand, under the cloak, in the chapel." Tom Hackett's voice is quite flat. // "It's the only one I ever paid on the day. He'd have laughed himself sick."
> (kind) He knows it was paid, Tom. => "I'd lay you..." He stops. "No. I'll not lay anything on that. I'll just have it be so."
> (soldierly) Then you owe him one more thing. Live decently. => "That's a harder debt than nine shillings, Your Grace." He looks at his hands. "He'd have said that as well. In fewer words."
@ 16
? : "The chamberlain's had me in, Your Grace. He'd a page with all my debts on it. ALL of them. He'd found the man at the Regret." // "He's paid them. He said he could not abide a discrepancy in the barracks, and that I'm to pay him back a penny a watch. He says it'll take four years, and I'm to be alive for all four."
> (wry) He has made you an investment. => "That's what he said! 'I do not lose investments, Hackett.'" He shakes his head. "I've been a bad bet my whole life. Nobody ever put money on me."
> (kind) Then be alive for all four. => "I mean to be." He says it as if it surprises him. "I've burned my dice. Well. I've given them to Jon. He's put them in the poor box. He thinks that's funny."
@ 29 ; grief
? grief : "I've two years and eleven months left to pay him, Your Grace. A penny a watch." Tom Hackett holds out a small ruled card, punched with holes. "There's nobody to pay it to." // "So I'm paying it into the widows' box. Every watch. Till it's square. I'll not have it said he lost on me."
> (kind) He never thought he would. => "No." He puts the card away, carefully, inside his jack. "That's the thing. He never did." {spirits:2}
> (soldierly) Pay it out to the last penny. I will see the box is kept. => "To the last penny, Your Grace. And then one over. He'd have rounded up."
`);

Talk.thread('mun_coin', 'Mun', 'The coin in the orchard', `
@ 4
? : Mun opens a hand like a spade. In it is a small dark coin. "Found it. Orchard. Under the old russet." // The king on it is nobody you know: a long face, a plain circlet, letters worn to nothing. "Put it back once. Came up again with the frost."
> (shrewd) Brother Oswin will know whose head that is. => "Maybe." He closes his hand. "Don't know as I want it known. He's been quiet down there a long time."
> (kind) What do you want to do with it? => He thinks for some time. "Don't know yet. Seemed wrong to keep. Seemed wrong to bury him twice." +mun_asked
@ 12
? : "Showed the brother. The coin." Mun shifts his feet. "He says it's a king from before the keep. Before the Chronicle. He's got no name for him." // "A king, and nobody knows his name. I've thought about that, digging."
> (kind) Somebody knows his face now. That is something. => "Aye." He looks at the coin a while. "That's two of us. You and me."
> (wry) It is a comfort to the present king, I can tell you. => A long pause. Then a sound comes out of Mun that turns out to be a laugh. He looks as surprised by it as you are.
@ 23
? f:tm_mun_asked : "You asked what I wanted to do with it. I've done it." // "There's a lad off the carts digs with me. He'd a number sewn on. He picked it off yesterday. He'd nothing to put in the place. So I gave him the coin. I said, here's a man nobody could count, either."
? : "I've given the coin away, Your Grace. To the lad off the carts who digs with me. He'd a number on his coat and he picked it off. I said, here. Here's a king. He's yours. He's nobody else's."
> (kind) That is the best use of a king I ever heard of. => "Aye, well." Mun picks up his spade. That was, for him, a speech, and he is tired. {spirits:2}
> (fair) What did the boy say? => "Nothing. He doesn't talk." Something like pride. "He put it in his shoe. That's where you keep what's yours."
`);

Talk.thread('jess_letters', 'Jess', 'Letters on the flagstones', `
@ 5
? : There are wet marks on the scullery flags, drying fast: a J, something that may be an E, and a shape like a fallen ladder. Jess puts her foot over them. // "It's nothing, Your Grace. It's only water."
> (kind) It looks like a J to me. A good one. => She moves her foot. "Does it? Wilf shows me. I do them in water so they're gone before anybody can see they're wrong."
> (wry) That one is either an S or a very small eel. => She laughs before she can stop herself. "It's an S. It's meant for an S. They keep lying down."
@ 13
? : "I got to S, Your Grace. Two of them. That's my whole name." She draws it on the flags with a wet finger: JESS. It begins to dry at once. // "It never stays. I've wrote my name forty times and there's not one of them anywhere."
> (kind) Then it is time you wrote it somewhere it will stay. => "Where? I've no paper. Paper's on a chit." She looks at the wet letters going. "I'd need a reason. You don't waste ink on a scullion."
> (shrewd) Ask Wilf where a name is kept in this house. => "In the household book. Master Thistlewood wrote me in, the first day." Her eyes go wide. "But that's HIS writing. Of my name. I've never wrote it there myself."
@ 27
? : "I did it, Your Grace." Jess is holding her right hand a little away from herself, as if it had done something by its own will. // "In the household book. Under where he wrote me. Wilf held the page. J, E, S, S. It's crooked. It's in ink. It can't dry up now."
> (kind) Then it is the truest entry in the book. => "Master Pike saw it." She waits for the blow. "He looked a long time. He said, 'The S is well formed.' And he went away quick." {spirits:2} !jess_writes
> (wry) Crooked is how you know it is real. Forgers write straight. => She laughs, and then she looks at the hand again. "I'm going to do my mam's next. She's never had her name wrote by one of us." !jess_writes
`);

Talk.thread('gil_clary', 'Gil Wainwright', 'A question on the east wall', `
@ 6
? : "Your Grace, can I ask you something that isn't soldiering? ...How did you ask the Queen?" // Gil Wainwright has gone the colour of his tabard. "I'm only asking generally."
> (wry) Badly. In a stable. It was raining. => "And she said YES?" He looks enormously encouraged. "Then there's hope for anybody. Begging your pardon."
> (kind) I said what was true and then I was quiet. The second part is harder. => "Quiet." He says it like a word in a foreign language. "I could try quiet. I've never tried it." +gil_quiet
@ 11
? f:tm_gil_quiet : "I did the quiet, Your Grace! On the east wall. I'd a whole speech and I lost all of it, and I'd no ring, and I just held my hand out and stopped talking." // "She took it. Clary. She said she'd never heard me stop before, and she'd know it was serious."
? : "I asked her, Your Grace! Clary. On the east wall. I'd no ring and I lost my words. I held my hand out, empty. She took it anyway."
> (kind) A hand with nothing in it is the honest offer. => "That's what she said! Nearly. She said, 'It'll do till there's something in it.'" He cannot stand still. "Michaelmas, we think."
> (wry) You will need a ring before Michaelmas. => "The chamberlain says he knows a man." Gil beams. "He wrote it down. When he writes a thing down, it happens."
@ 29 ; grief
? grief : Gil Wainwright is holding something in a twist of ruled paper. He has not unwrapped it. "It came this morning, Your Grace. From a goldsmith in the High Street. Paid for. Ordered the week before the Gate." // "He remembered. With a march to count, and everything else."
> (kind) Then she shall wear it, and he will have been at the wedding. => Gil nods. He cannot speak. For once nobody on the gate teases him for it. {spirits:2}
> (soldierly) Open it, Gil. He meant it to be opened. => He does. It is a plain band, a little too large. Inside, very small, the goldsmith has cut two words. Gil reads them twice and puts the ring away without saying what they are.
`);

Talk.thread('clary_paint', 'Clary', 'Pictures on the glass', `
@ 4
? : Somebody has breathed on the gallery window and drawn in the mist with a fingertip: the orchard, the pond, and a very exact duck. Clary is rubbing it out as fast as she can. // "I was cleaning it, Your Grace."
> (kind) Leave it a moment. That is the pond to the life. => She stops, cloth in the air. "It's only breath. It goes by itself. That's why I do it there." She looks at the duck. "He's good, though, isn't he?" +clary_seen
> (wry) You have cleaned a duck on to it. => "He was there already," says Clary, with dignity, and then spoils it by laughing.
@ 12
? : "I've been drawing on the back of the old linen lists, Your Grace. With a burnt stick. Mistress Rudd found them." Clary twists her apron. // "She didn't scold. She looked a long time at the one of her, and she said, 'Is my chin like that?' and then she put it in her pocket."
> (kind) What would you draw, if you had the things for it? => "The gallery at lamp-lighting. All of it going away down to a point." She says it at once; she has had it ready for years. "You'd want colours for that. You'd want gold."
> (shrewd) Brother Oswin keeps colours for the Chronicle. => "I dust them." A small silence. "I've opened the blue. Only to look. It's the bluest thing in the castle."
@ 24
? f:tm_clary_seen : "You stopped me rubbing out the duck, Your Grace. So I thought you'd want to know." She is holding a small square of vellum as if it were hot. // "Brother Oswin had an offcut. And a girl from the carts called Annot ground the blue for me. It's the gallery. With the lamps."
? : Clary is holding a small square of vellum as if it were hot. "Brother Oswin gave me an offcut, Your Grace. And the end of the blue. It's the gallery, with the lamps lit."
> (kind) It should hang where people pass. May I have it for the hall? => She goes white and then pink. "By the door? Where the servants come in?" It takes her a moment. "I'd like it where we'd see it. Yes." {spirits:2} !clary_painting
> (fair) Keep it. And ask Brother Oswin for a second offcut, by my leave. => "By your leave." She tries the words. "I've never had leave to do a thing I wanted to. Only to stop." !clary_painting
`);

Talk.thread('tobin_speech', 'Tobin', 'Tobin has a speech', `
@ 12
? : "Your Grace, how do you say a thing to a person? A big thing?" Tobin has flour to the elbows and a look of dread. // "I've a speech. For Marta. It starts 'Marta'. That's as far as I've got that I'm sure of."
> (kind) That is the right first word. What comes after? => "'Marta. I carry the bread.'" He stops. "And then it wants to say I'd carry anything. But it comes out about bread."
> (wry) I have heard worse openings from ambassadors. => "Have you?" He brightens. "I've a middle as well. The middle's about the oven. It's warm. It's a compliment, sort of."
@ 18
? : "I've lost it, Your Grace. The speech. I had it all, and Mistress Brask shouted about the pot, and it went." Tobin looks at his hands as if it might be in one of them. // "I'm asking her tomorrow. By the bread oven. With no speech."
> (kind) Then say her name and stand there. If she is the one, she will do the rest. => "Just stand there?" He thinks it over, slowly, as he does everything. "I'm good at that. I'm always where I said I'd be." +tobin_stand
> (soldierly) Go in anyway. Half of courage is turning up without a plan. => "That's what the garrison lads say about the wall." He squares his shoulders. A cloud of flour comes off them.
@ 25
? f:tm_tobin_stand : "I'm WED, Your Grace! I did what you said. I said 'Marta' and I stood there, and she said, 'Go on, then,' and that was the whole of it." // "Father Anselm did it between the soup and the roast. I've a wife. I don't run in the hall now. I've responsibilities."
? : "I'm WED, Your Grace! To Marta! I'd no speech. I said, 'Well?' and she said, 'Go on, then.' Father Anselm did it between the soup and the roast."
> (kind) God give you both joy, Tobin. => "He has, I think." He beams. "Mistress Brask had the cake made a week since. She says she'd only noticed. She cried on the roast." {spirits:3} !kitchen_wedding_blessed
> (wry) And did you ever find the speech? => "This morning! All of it! I said it to Marta in bed." He considers. "She says it's very nice, and it's mostly about bread." {spirits:2} !kitchen_wedding_blessed
`);

Talk.thread('marta_loaf', 'Marta', 'The dark loaf', `
@ 5
? : "Mistress Brask has asked me for the dark loaf again, Your Grace. My gran's. How it's made." Marta thumps the dough harder than it needs. // "It's the only thing I've got that's only mine. I've said no twice. She asked very civil."
> (fair) It is yours to keep. Nobody can order a recipe out of a head. => "That's what I said." A pause, and a slower thump. "Only she's sixty, and she's never asked me for a thing before."
> (shrewd) What would she do with it, if she had it? => "Bake it when I'm gone, I suppose." She stops. "When I'm gone. I'd not thought of that end of it."
@ 16
? : "A stone came in the kitchen yard, in the siege, a yard from the bread oven. I was at the trough." Marta is not thumping today. // "The dark loaf's in my head and nowhere else. My gran's, and her gran's. A yard to the left and it'd be nowhere at all."
> (kind) A secret that can be killed is a heavy thing to carry alone. => "It is." She looks at her floury hands. "I never knew it was heavy till it nearly wasn't there."
> (soldierly) Then pass it on. That is what one does with anything worth guarding. => "To her?" A long breath. "She'd keep it right. I'll say that. She'd never let it be made badly."
@ 31 ; grief
? grief : "I've had it wrote down, Your Grace. The dark loaf. Wilf did it, in the green ledger, under Stores." Marta's chin is up. // "And I stood over Mistress Brask while she made it. Twice. She got it the second time. She said, 'Your gran was a hard woman.' I said she was. She said, 'Good.'"
> (kind) Then it will outlive all of us. => "That's what a loaf's for, isn't it? There's always tomorrow's." She wipes her eyes with a floury wrist and leaves a white stripe. {spirits:2} !dark_loaf
> (wry) In the ledger, under Stores. He would have approved the heading. => She laughs, and it catches. "He'd have asked how many it makes. Forty. I've put that in as well." !dark_loaf
`);

Talk.thread('butter_war', 'Mistress Hilde Brask', 'The butter war', `
@ 4
? : "Four pounds of butter, Your Grace. FOUR POUNDS. He's been through my larder with a slate. Master Pike." Mistress Brask is beating eggs as if they had signed something. // "I told him it was eaten. He asked for names."
> (wry) I confess to some of it. => "You're a king, you're allowed butter." She points the whisk at you. "It's the principle. A kitchen can't cook with a clerk at its elbow."
> (fair) He has a book to balance, Mistress. As you have a dinner. => "I've balanced a dinner for three kings without a book." A sniff. "But I'll allow he's never once been wrong in it. That's the provoking part."
@ 9
? : "He's put the butter on chits. CHITS. I'm to sign for my own butter." She produces a small square of paper, holding it by the corner. // "So I've signed. Forty chits a day. I do them very slow, and I bring each one to him by hand, and I wait while he files it."
> (wry) You are fighting him with his own weapon. => "He's aged a year this week." Deep satisfaction. "He came down last night and asked could I do them by the dozen. I said I'd consider it in writing."
> (kind) He was a scullion in this kitchen once, you know. => She stops whisking. "Godwin Pike?" A long moment. "...He'd never said. He'd know what butter's for, then. He'd know exactly." +brask_knows
@ 22
? f:tm_brask_knows : "Four hundred children to feed, and I went to the larder for butter, and it was full. No chits. Not one." She sits down, which she never does. // "He'd carried it up himself in the night. And then he carried trays. He was a scullion here, you said. It showed. He never spilled."
? : "Four hundred children, Your Grace, and I went for butter and the larder was full. Not a chit in sight. And there was Godwin Pike with a tray in each hand, like a pot boy, and never a word."
> (kind) I think the war is over, Mistress. => "It's a truce," she says quickly. Then: "I've sent a pudding to his room. He'll enter it. Let him. I've put double butter in." {spirits:2} !butter_peace
> (wry) Shall I have the chits burned? => "Don't you dare. I've forty a day in his own hand, 'Received with thanks.'" She folds her arms. "I'm keeping every one." !butter_peace
`);

Talk.thread('pike_scullion', 'Master Godwin Pike', 'What the steward does not mention', `
@ 7
? : Master Pike is standing at the scullery door, quite still, watching the girl Jess scour a copper nearly as big as she is. He does not hear you until you are beside him. // "Your Grace. I was inspecting. The scouring is adequate."
> (shrewd) You watch that corner a good deal, Master Pike. => "I watch every corner, Your Grace. It is my office." A pause that he does not mean to make. "The copper has a seam on the left side that cuts the hand. It always did."
> (kind) She works hard. => "She does. Sand and the heel of the hand." He says it like something learned by heart, a long time ago. "It is not noticed, as a rule. I notice it."
@ 27
? : "I am told Your Grace knows that I began in that scullery." Master Pike's back could be used to rule lines. // "I do not conceal it. I simply do not mention it. One does not get obeyed by footmen who have seen one in an apron." // "The girl has written her name in the household book. Crookedly."
> (kind) And what did the steward say to that? => "That the S was well formed." He clears his throat. "It was. I could not write at her age. I learned from the backs of bills, at night. Nobody held the page for me."
> (fair) A house is the better for a steward who knows it from the bottom. => "It is the better for a steward who has forgotten nothing," says Master Pike. "That is not the same as a steward who forgives nothing. I am attempting to learn the difference. Late."
@ 30 ; grief
? grief : "I have placed the scullion in the line for the Honours, Your Grace. By name. And the page Wilf at the front." Master Pike looks at the list in his hand. // "Master Thistlewood knew I began below stairs. He never once used it. He would only say, 'You will know how long that takes, Godwin,' and I did. // "It was the only time in forty years that it was of use to have been small."
> (kind) He saw all of you, and thought the more of you. => "Quite so, Your Grace." It is his usual phrase. It has never before taken him three attempts. {spirits:2} !pike_line
> (fair) Then the line stands as you have set it. For good. => "I shall enter it as the custom of the house," says Master Pike. "Customs are harder to repeal than orders. I have always found." !pike_line
`);

Talk.thread('perrin_bottle', 'Old Perrin', 'The bottle Perrin is keeping', `
@ 6
? : "There is a bottle in the far vault, Your Grace, laid down the year I came. Fifty-one years." Old Perrin lowers his voice, as if it might hear. // "I have been keeping it for a great day. I have seen two coronations, three royal christenings and a peace. Each time I went down and looked at it, and thought: not yet."
> (wry) What are you waiting for, Perrin? The end of the world? => "I had rather thought I would know it when it came." He blinks slowly. "It is possible that I have become too particular. One does, with a cellar."
> (kind) It must be a fine thing, to have something kept. => "It is, Your Grace. It is rather the point of a butler." A pause. "Though a thing kept too long is only vinegar with a history."
@ 19
? : "The Queen of Aurenne asked what was the best bottle in my cellar. I said the Aurenne red, the ninety-one. I lied to a queen, Your Grace." Old Perrin is not at all repentant. // "The best is the one in the far vault, and she shall not have it. I find I know that now. I know who it is not for."
> (shrewd) Then you are closer to knowing who it is for. => "I am," he says, surprised. "It is not for a great day at all. It is for a person. I had the question the wrong way up for fifty years."
> (wry) Lying to a queen. Perrin, I am shocked. => "So was I, Your Grace. I did it very smoothly. I think I may have a gift."
@ 27
? : Old Perrin has a bottle in both hands, grey with fifty years of dust, and he is carrying it as one carries a sleeping child. // "It is for tonight, Your Grace. For the hall. Everybody. Thimbles, it will only run to; but everybody. // "I had thought I was waiting for a great day. I was waiting for a night when the whole house was in one room and wished to be."
> (kind) Then pour it, Perrin, and take the first thimble yourself. => "The last, Your Grace. A butler takes the last." But he is smiling. "The chamberlain has already asked how many it will serve. Sixty-one. I said, pour for sixty-two." {spirits:3} !perrin_bottle
> (soldierly) A good choice. A thing saved for afterwards is a wager; a thing shared before is a gift. => "That is very well put, Your Grace." He considers. "I shall say it was mine." !perrin_bottle
`);

Talk.thread('alys_lining', 'Alys Fenn', 'What Alys sews into the lining', `
@ 7
? : "There is a thing sewn into your arming doublet, Your Grace. Left side, low down. I said not to look for it." Alys Fenn does not look up from her needle. // "I am telling you it is there so that you will not find it by accident and think it is a fault in the work."
> (wry) I shall not ask what it is. I shall only wonder all day. => "Good. A man who is wondering about his lining is not being reckless." The needle goes in and out. "That is half its use."
> (kind) Whatever it is, thank you. => "You are not to thank me. It is not for thanks." A pause. "It is my mother's thimble, cut flat. She dressed your grandmother. It has never been in a house that lost."
@ 15
? : "I am packing for the march, Your Grace. I have moved it to the campaign coat." She smooths the lining flat with the side of her hand. // "My mother said you cannot keep a man safe. You can only see that he goes out properly buttoned, with something of the house on him. The rest is his own affair."
> (kind) I will bring it back to you. => "You will bring back whatever comes back." She is brisk. "I have packed a clean shirt at the bottom, for coming home in. See that it is used."
> (soldierly) Every soldier carries something. I never had one sewn in before. => "No. You had a quartermaster." The corner of her mouth moves. "He carries a spare button of yours in his pocket. Since Harkness, he says. I supply him."
@ 31 ; grief
? grief : Alys Fenn has the campaign coat over her arm. There is a small neat slit in the lining, left side, low down. // "I took it out, Your Grace. The thimble. It did its work. It has gone in with him: I asked Master Pike, and he asked nobody." // Her voice does not change. "He had your spare button in his pocket. I have sewn that into your coat instead. You will not feel it."
> (kind) Then I shall be wearing both of you. => "You will be properly buttoned," says Alys Fenn. "That is all I ever undertook." She turns away to the press, and stays turned for some time. {spirits:2} !alys_button
> (fair) It was your mother's, Alys. => "It was. It has never been in a house that lost." She folds the coat. "It still has not. I thought it should stay with the one who made sure." !alys_button
`);

Talk.thread('ninth_step', 'Nan Rudd', 'The ninth step', `
@ 4
? : "I don't hold with ghosts, Your Grace. I've forty rooms and no time for them." Nan Rudd holds up a dead candle. // "But there's a draught on the north stair that blows a candle out at the ninth step. Always the ninth. Only after midnight. Never by day." // "The girls won't go up. I go up. I don't like it."
> (wry) A ghost that keeps to one stair and regular hours. I have had worse lodgers. => "That's as may be." She is not amused, quite. "The late king's mother died on that stair. I'd sooner you hadn't made me say so."
> (shrewd) A draught comes from somewhere. Which way does the flame lean? => She stops. "...Toward the wall. Not from it. TOWARD it." She looks at the candle. "That's not how a draught from a window goes."
@ 11
? : "I sat up, Your Grace. On the eighth step, with a dark lantern and my rosary. I felt a fool." Nan Rudd folds her arms. // "A little after one, the wall on the ninth step opened. A panel. And the draught came, and out of it came a candle, and under the candle came the Princess Wren in her nightgown, with a book as big as her chest."
> (wry) And what did the ghost say? => "'Good evening, Mistress Rudd. This passage goes to the library. It is in the builder's accounts.' Cool as you please." A snort. "Nine years old. She'd found it in a LEDGER."
> (kind) What did you do? => "Wrapped my shawl round her and walked her back to bed. She'd bare feet, on stone." A pause. "And then I went and looked at the passage. It's filthy. Forty rooms I thought I had. I've forty-one."
@ 19
? : "I've swept it, Your Grace. The passage. And I've put a lamp on a hook at the turn, and a pair of felt slippers on the ninth step." // Nan Rudd lifts her chin. "Dame Ottilie is not to know. The princess is not to know I know she's still at it." // "A child that'll get out of a warm bed at one in the morning for a BOOK. You don't stop that. You see she doesn't catch cold."
> (kind) You are a good ghost, Mistress Rudd. => "I'm a housekeeper." But she is pleased. "She left me a note on the step. 'Thank you for the slippers. They are a size too large, which is prudent.' Prudent!" {spirits:2} !ninth_step
> (wry) So the castle is haunted after all. By felt slippers. => "And you'll tell no one," says Nan Rudd, "king or no king. I've my name to think of. I'm known for not holding with nonsense." !ninth_step
`);

Talk.thread('bess_letter', 'Bess', 'A letter Bess cannot read', `
@ 5
? : Bess has a letter. It has been folded and unfolded until the creases are white. "It's from my boy, Your Grace. Jem. He went for a sailor at Saltmere, two years back. It came with the carrier a month since." // "I can't read. I'll not ask Master Pike; he'd know all my business. I've carried it in my bodice and I don't know if it's good or bad."
> (kind) Give it here, Bess. I will read it to you, and nobody else. => It is short, in a clerk's hand: he is well, he is a topman on the Sea-Mew, he has grown, he sends eleven shillings by a safe hand at Michaelmas. Bess listens with her eyes shut. "Again," she says. You read it again. +bess_read
> (fair) Would you rather Brother Oswin read it? He keeps a confidence. => "A monk? Reading what my Jem says?" She thinks. "...No. You do it, Your Grace. You've a son. You'll know how to say it." So you read it. He is well. He is a topman on the Sea-Mew. +bess_read
@ 10
? : "They're saying Saltmere's been hired, Your Grace. By Drossen. Six hundred crowns." Bess is wringing a shirt that is already dry. // "My Jem's on a Saltmere ship. If Saltmere's against us, is my boy? Is he on the wrong side, and doesn't know it?"
> (kind) He is a topman, Bess, not a duke. Nobody asked him. => "No. Nobody asks them." She breathes. "He'd not fight his own town. He'd jump ship first. He could always swim; I taught him in the mill pool."
> (shrewd) Saltmere goes where the money is. That can be changed. => "Can it?" She looks at you narrowly. "Then change it, Your Grace. I've only the one."
@ 18
? : "A Saltmere ship at the quay, Your Grace, and the Duchess on it, and they're OURS now. Left the League!" Bess has her good cap on, crooked. // "It's the Sea-Mew. I went down. I stood on the quay like a post. And a great brown man with a beard came down the plank and said, 'Mam, you've shrunk.'"
> (kind) And had he grown, as the letter said? => "A FOOT. And he can read! He read me his own letter, that the ship's clerk had wrote, and said, 'I never said half of that, he's made me sound a bishop.'" She is laughing and crying. {spirits:3} !bess_jem
> (wry) I hope you boxed his ears for two years' silence. => "I did, Your Grace. I had to stand on a bollard." Enormous satisfaction. "Then I fed him. He's ate the kitchen out. Mistress Brask says he may come again." {spirits:2} !bess_jem
`);

Talk.thread('wilf_sums', 'Wilf', 'Sums on the windowsill', `
@ 6
? : There is a scrap of ruled paper on the windowsill: a long addition, in Master Thistlewood's hand, with the total left blank. Wilf is standing with his back to it, very carefully. // "I have not touched it, Your Grace."
> (wry) Nobody said you had. What does it come to? => "Seven hundred and thirty-one." It is out before he can stop it. He shuts his mouth so hard his ears move.
> (kind) It is no crime to be able to add, Wilf. => "No, Your Grace." A whisper. "Only then they give you things to add. And if you get one wrong, it is a real thing that is wrong. Somebody's bread."
@ 13
? : "Master Thistlewood left one with a mistake in it, Your Grace. On purpose. In the third line." Wilf is frowning at the floor. // "I think he wants to see if I will say. A page is not to correct the King's Chamberlain. But if I do not say, it stays wrong, and he will know I saw."
> (kind) What would you want him to do, if it were your sum? => A long pause. "Tell me. Quietly. So I could mend it before anybody else saw." He looks up. "Oh."
> (soldierly) A wrong count gets men killed, Wilf. You say. Always. => "Even to him?" He swallows. "...I think that is what he is teaching. Not the adding. The saying." +wilf_say
@ 27
? : "He showed me the green ledger tonight, Your Grace. All of it. How the stores go, and the wages, and the column he keeps for what people need and have not asked for." // Wilf is holding his hands as though the book were still in them. // "I found an error on the last page. I said. Out loud. He said, 'Good. I put it there. That is the last one I shall put there, Wilf. After this they will all be real.'"
> (kind) He trusts you with it. That is what he was telling you. => "I know." Very small. "I wish he had not told me tonight. He said it was in case of rain."
> (soldierly) Then you are his second. Carry it well. => "I can add, Your Grace." It is the first time he has said it to anyone. "I have always been able to. I am going to stop hiding it."
@ 30 ; grief
? grief,f:tm_wilf_say : "I ruled today's page, Your Grace. With his ruler. And I found an error in yesterday's, and it was mine." Wilf holds out the green ledger, open. In the margin, small and firm: 'W. Corrected.' // "You told me that you say, always. So I said. There was nobody to say it to. I wrote it down instead."
? grief : "I ruled today's page, Your Grace. With his ruler." Wilf holds out the green ledger. In the margin of yesterday, small and firm: 'W. Corrected.' // "I found a mistake, and it was mine, and I said so. In ink. He would want to be able to see that I had."
> (kind) That is how he kept it for twenty years. It is yours now, Wilf. => Wilf closes the book and holds it against his chest with both arms, the way he was told on the first day never to carry anything. Nobody is going to correct him. {spirits:3} !wilf_ledger
> (fair) Clerk of the Green Ledger. I will have Lord Finch draw it up. => "Is there such a post?" He thinks. "There will be a precedent. Lord Finch says there is always a precedent." For the first time in three days, somebody in the hall nearly smiles. !wilf_ledger
`);

Talk.thread('col_herald', 'Col', 'Col and the herald\'s coat', `
@ 5
? : "Your Grace, how old do you have to be, to be a herald? Master Tuck says 'older'. That is not a number." Col is carrying a tureen and has forgotten that he is. // "I've the voice. Listen. OYEZ. ...Sorry. It gets out."
> (wry) You have the voice. The whole north range can confirm it. => "That's what I SAID." The tureen tips; he saves it. "Master Tuck says a voice is only the half. He won't say what the other half is."
> (kind) What does Master Tuck say a herald needs? => "'A voice, a memory and a sense of occasion.' I've two." He counts on the rim of the tureen. "I don't know what the third one is. I think I might be short of it."
@ 17
? : "I carried the clan standard down from the hall wall, Your Grace. To give it back. Master Tuck walked in front and said the words, and I walked behind with the cloth." Col is unusually quiet. // "I wanted to shout. It was a big thing. But it was a quiet sort of big. I never knew there was that kind."
> (kind) I think you have just found the third half, Col. => "The sense of occasion?" He stares. "It's knowing when NOT to? ...That's a swindle. Nobody said the best bit of having a voice was keeping it in."
> (soldierly) You did it well. I watched you. => He grows about an inch. "Master Tuck said so too. He said, 'Adequate.' He got that off Ser Bryn. It means good."
@ 29 ; grief
? grief : "Master Tuck couldn't do the morning cry today, Your Grace. He opened his mouth and nothing came. He looked at me." Col swallows. // "So I did it. I didn't shout. I said it the way you'd tell one person. 'The King's Chamberlain is dead, and the war is won.' In that order. I thought that was the order people would want."
> (kind) It was the right order, and the right voice. => "Master Tuck's given me his second-best tabard. It comes down to my shins." A wobble. "He says I'll grow into it. He says I'm most of the way there already, inside." {spirits:2} !col_herald
> (fair) Then you are a herald, Col. From today. => "Am I?" He looks down at himself. "I thought I'd feel louder." !col_herald
`);

Talk.thread('pip_song', 'Pip', 'Nine verses and one bean', `
@ 4
? : "I've a new song, nuncle, about the treasurer. 'Ser Humphrey had a little bean, he counted it each day.' Nine verses. He's the bean, by the end." Pip jingles, pleased. // "He's not heard it. I'm saving it for a feast, with him at the high table and nowhere to look."
> (wry) Sing me the fourth verse. => He does. It is extremely unfair and you laugh more than a king should. "That's the mild one," says Pip. "The seventh's got his hat in it."
> (fair) He is an honest man, Pip, under the arithmetic. => "They all are, nuncle, under something. My trade's the something." A shrug. "If he's a heart, he's had it entered under 'sundries'."
@ 10
? : "I sang it, nuncle. At the tourney supper. All nine." Pip is not jingling. "He sat through it with a face like a strongbox. Then he stood up, and I thought, here it comes, the stocks." // "He said, 'The sixth verse does not scan. You have a syllable over.' And he was RIGHT. And he sat down."
> (wry) You have been audited, Pip. => "By a master." He counts on his fingers, appalled. "Eleven syllables. I've sung it wrong for a week. He never even smiled. That's the worst of it. I think he enjoyed it."
> (kind) It takes something to sit through nine verses of oneself. => "It does." Pip scratches under his cap. "I'd looked for him to be hurt, or to be angry. I'd nothing ready for 'accurate'."
@ 23
? : "He's founding a house, nuncle. For the bought children. Out of his own purse. The bean!" Pip throws up his hands. // "I can't sing it now. You can't mock a man for meanness when he's gone and done that. He's ruined a good song. Nine verses!"
> (wry) Write a tenth. => Pip goes very still, the way a cat does. "'And when they came to count the bean...'" He starts to grin. "'...they found that it had grown.' Oh, that's it. That's it. He'll hate it. It's kind." {spirits:2} !pip_tenth
> (kind) Sing it to the children. Let them decide. => "Forty-one critics, none over twelve." He shudders, delighted. "They'll want actions. I'll have to BE the bean." !pip_tenth
`);

Talk.thread('oswin_margin', 'Brother Tam Oswin', 'What goes in the margin', `
@ 3
? : "I am writing up yesterday, Your Grace, for the Chronicle. 'The Princess Wren fell sick of a fever. The king sent to the moor for a remedy.'" Brother Oswin lays down his pen. // "'Sent.' That is the form. Kings send. But you went. I am not sure that the Chronicle has a verb for it."
> (wry) Put 'sent', and put the truth in the margin. I am told that is your practice. => "Who told... the princess." He sighs. "Very well. 'Sent', and small beside it: 'himself, at a gallop, with one knight.' She will check."
> (fair) Write what happened, Brother. In the text. => "In the TEXT?" He looks at the page as a man looks at cold water. "It has never been done. ...I shall need a wider column."
@ 15
? : "Thirty dead in a fortnight, Your Grace, and a march to come. The Chronicle is filling. I have been ruling pages by candle." Brother Oswin rubs his eyes. // "For forty years I wrote 'Nothing of note' against most days. I thought it dull. I should like to write it again. It was the best sentence in the book."
> (kind) You shall write it again. That is what all this is for. => "Is that a promise or a hope, Your Grace?" He picks up the pen. "No matter. I shall put it in the margin either way. 'The king said so.' Margins are for what cannot yet be proved."
> (soldierly) Write their names large. The quiet days can be small. => "Just so." He nods slowly. "A chronicle is mostly a matter of knowing what to write large. I have had it backward. Kings large, and men small."
@ 31 ; grief
? grief : "I have reached the end of the volume, Your Grace. The last leaf. I have written the Gate, and the Honours, and him." // Brother Oswin turns the book toward you. Under the last entry there is a hand's breadth of blank vellum. // "I should like you to say what goes there. Not what happened. I have that. What it was for."
> (kind) 'So that there should be days of which nothing need be written.' => He writes it. His hand is entirely steady. Then, in the margin, very small, in red: 'The king said so.' // "And tomorrow," says Brother Oswin, "I shall begin a new volume. I have ruled the first page. It says, 'Nothing of note.'" {spirits:3} !chronicle_closed
> (fair) Leave it blank, Brother. Whoever reads it will know. => "A blank, in a chronicle." He considers it for a long time. "Yes. It is the one honest thing I have never written." He closes the book without blotting it. {spirits:2} !chronicle_closed
`);

Talk.thread('joss_pear', 'Joss Harrow', 'The pear by the south wall', `
@ 5
? : "See that pear, Your Grace? By the south wall. I planted him the spring I came, a whip no thicker than my thumb. Forty years." Joss Harrow lays a hand on the bark. // "He's never given a pear fit to eat. Wood and water. I've pruned him, fed him, sworn at him. Your father said grub him out."
> (wry) And you disobeyed a king over a pear tree. => "I did not hear him clearly." Perfectly bland. "I'm a little deaf on the side kings stand."
> (kind) Why have you kept him? => "Because he's trying." Joss says it as a plain fact. "You can see it. Every spring, blossom like a bride. He's only not worked out the last part yet."
@ 14
? : A stone from the engines has come down in the garden. It took the sundial and half the herb bed and it has stopped, grey and enormous, one yard short of the south wall. // Joss Harrow is standing between it and the pear tree, as if it might try again. "A yard, Your Grace. I've paced it."
> (kind) He has been lucky. => "He has." Joss looks up into the branches. "And look. There. And there." Small, green, hard: a dozen pears, set. "Forty years. He's picked this year to start."
> (soldierly) What will you do with the stone? => "Leave it where it lies. Grow the pear along it." A slow nod. "South-facing stone holds the heat. They've given me the best wall in the garden. I'll write and thank them."
@ 26
? : Joss Harrow holds out a pear. It is small and russet and not at all handsome. "First ripe one, Your Grace. I've not tasted him. I thought the house should." // "I'd ask you to eat it here. Under him. So he knows."
> (kind) Then we will share it, Joss. Half each. => It is the best pear you have ever eaten. Joss chews for a long time. "Well," he says to the tree, not to you. "There you are, then. That's what all the fuss was for." {spirits:3} !joss_pear
> (wry) If it is wood and water, I shall say so. => It is not. It is extraordinary. "You needn't say anything," says Joss, watching your face. "He can see." !joss_pear
`);

Talk.thread('edda_basket', 'Edda', 'The basket that is not written down', `
@ 4
? : There is a basket of apples by the orchard gate, covered with a cloth. Edda steps in front of it. "Windfalls, Your Grace. For the pig." // The pig's basket is by the sty. This is another basket.
> (wry) It is a fortunate pig that gets the russets. => "...It's for the Fen folk at the gate." Her chin comes up. "It's not written down. Master Pike'd want it written. I'll pay for them out of my wages if it's asked."
> (kind) Whoever it is for, they are welcome to it. => She lets out her breath. "The Fen folk, at the gate. They'll not take charity. So I leave it by the wall and say it's windfalls and they'd be doing me a kindness."
@ 13
? : "Somebody's been leaving something in my basket, Your Grace. When it comes back empty." Edda holds out a little mat, woven of rushes, fine as cloth. // "One every day. I've nine. I never see who. That's Fen work. They'll not take apples for nothing. They've been paying me."
> (kind) That is a proud thing to do, from people with nothing. => "It's the proudest thing I ever saw." She turns the mat over. "I've put them under the apple trays in the loft. Keeps the damp off. They're in use. I'd want them to know they're in use."
> (shrewd) Leave a mat in the basket, with the apples. See what comes back. => "Send it back out?" She thinks. "...With a knot in it. My mother's knot. So they know it's been handled and thought well of."
@ 24
? : There is a girl in Edda's orchard, perhaps eight, up a ladder, with a number still faintly visible where it has been picked out of her collar. She is thinning apples with great seriousness. // "That's who it was," says Edda quietly. "Nine mats. Her mother taught her before they were took apart. She came up from the carts and went straight to my basket and stood by it."
> (kind) You have an apprentice, Edda. => "I've a partner. She's shown me a way of storing in rush trays I'd never have thought of." A fierce look. "She eats what she likes. I'd like to see the chit that says otherwise." {spirits:2} !edda_girl
> (fair) The basket may be written down now. As wages. => "Wages." Edda says it slowly. "Aye. She'd take wages. She'd not take a gift." She calls up the ladder: "You're on the books, girl!" The girl nods, and goes on working. !edda_girl
`);

Talk.thread('black_horse', 'Dunstan Reeve', 'The black', `
@ 4
? : At the back of the last stall stands a black horse, very still, facing the wall. "That's the black, Your Grace. Your brother's. Nobody's sat him since." // Dunstan Reeve does not go in. "He was there when the boar came. He carried the prince home. He's stood like that half a year."
> (kind) What does he need? => "Time, I'd have said. But it's had time." Dunstan scratches his jaw. "A horse'll grieve till you give him a job. I've not had the heart to give that one a job."
> (soldierly) My brother rode hard. That horse never had a gentle day. => "No, he didn't." A sideways look; it is the first time anyone in the castle has said it. "And he grieves for him all the same. They're better than we are, some ways."
@ 16
? : "The prince was down here after his ride, Your Grace. Full of it. And he went quiet at the last stall." Dunstan Reeve keeps his voice low. // "He stood at the door a long while. He said, 'He looks how I feel about boars.' And the black turned round. First time. Looked right at him."
> (kind) Let Tam come when he likes. Do not make anything of it. => "That's what I thought. Leave a door open and say nothing." He nods. "It's how you'd bring on either of them."
> (shrewd) What did the horse do then? => "Blew down his nose at him. That's a question, in horse." A slow smile. "The prince blew back. I don't know who taught him. Nobody did, I'd say."
@ 24
? : The black is out of his stall. He is standing in the yard in the sun, and Prince Tam is on an upturned bucket beside him, with a brush, doing the half he can reach. Neither of them is taking any notice of anybody. // "He asked to brush him, not ride him," says Dunstan. "After the boar hunt. He said, 'We have both seen one now.'"
> (kind) Leave them be. That is the best day's work in this yard all year. => "I've not done a thing, Your Grace. I've only stood here." Dunstan wipes his nose on his sleeve, crossly. "Dust. It's the straw." {spirits:3} !black_horse
> (soldierly) When he is tall enough, the black is his. => "I'd thought the same." A nod. "I'll not tell him. Either of them. Let it come about. Things that come about, hold." !black_horse
`);

Talk.thread('kit_remounts', 'Kit', 'Kit wants to go', `
@ 13
? : "Your Grace, when there's a war, who minds the spare horses? The remounts?" Kit has plainly been waiting behind the hay for you to pass. // "Only I went into a fire for one horse. I'd go a long way for thirty."
> (soldierly) Boys who can keep horses calm under noise. It is real work. => "I can do that. They listen to me." He is trying not to hop. "I'm not asking to fight. I'm asking to be where they are."
> (kind) How old are you, Kit? => "Thirteen. Nearly fourteen. Nearly." His face falls. "That's a no, isn't it? That's what people ask before a no."
@ 20
? : "Dunstan said no. Then he went and looked at the remount lines for an hour. Then he said yes." Kit holds up a horseman's knife, old, very sharp. "He gave me this. It's his own. He wouldn't look at me." // "I'm going to Fenwick, Your Grace. With the remounts. At the back."
> (kind) Stay at the back, Kit. That is an order from your king. => "At the back. Yes, Your Grace." He means it entirely. "The horses are at the back anyway. That's where I'd want to be."
> (soldierly) If a horse bolts, let it go. You are worth more than the horse. => He looks shocked; nobody has ever told him that. "Dunstan said the same. In more words. Some of them weren't polite."
@ 22
? : Kit is back. He is dusty, he has grown somehow in two days, and he is leading the grey. "All thirty home, Your Grace. I counted them out and I counted them in." // "A girl in the carts asked me if the horses had numbers. I said no. Names. She made me say every one. All thirty. She said them back."
> (kind) Dunstan will want his knife admired, and then returned. => "He won't take it." Kit grins all over his face. "He says it's mine. He says I'm to sweep the yard now, all the same. I'm a remount boy who's been to a war, and I'm still to SWEEP." {spirits:2} !kit_home
> (soldierly) Thirty out, thirty in. That is a perfect return, Kit. => "That's what the chamberlain said! He wrote it down. 'Remounts: 30/30. K.' I'm a K, Your Grace. I'm in the ledger." !kit_home
`);

Talk.thread('voss_wells', 'Greta Voss', 'Voss, on wells', `
@ 2
? : "It's the well by the tannery, Your Grace. I'll say it today of all days, because today somebody might hear." Greta Voss has her sleeves rolled to the shoulder. // "Three fevers in Tanners' Row last week. The princess's nurse-girl comes from Tanners' Row. I'm a bath-keeper. Nobody writes down what a bath-keeper says."
> (fair) I am listening. Say all of it. => "Them that drink from the top well don't sicken. Them that drink below the tannery do. Twenty years I've watched it." Her voice shakes with the relief of saying it. "That's all of it. It isn't much. It's true." +voss_heard
> (shrewd) Master Reed says it is the air. => "Master Reed's a clever man who's never carried a bucket." She folds her arms. "Ask him which well he drinks from himself. He'll not have thought about it. Then watch his face."
@ 8
? : "Master Reed came to my door last night, Your Grace. After the wounded. He stood there with his hat in his hand." Greta Voss is boiling linen and does not stop. // "He said the men whose bandages I'd boiled were mending clean, and the others weren't. He said, 'Mistress Voss, I should be obliged if you would tell me what else I have been wrong about.'"
> (wry) I hope you had a list. => "I'd twenty years of list." She stirs the copper. "I gave him the first three. A man can only swallow so much at a sitting."
> (kind) That cannot have been easy for him to say. => "No. It wasn't." A grudging nod. "I'll say this: he wrote it down. In front of me. In Latin, but he wrote it."
@ 17
? f:tm_voss_heard : "You listened, Your Grace, the day the princess was sick. Somebody else has, now." She shows you a ledger page, in Master Thistlewood's hand: 'Register of Wells. From the observation of G. Voss, bath-keeper.' // "He's had every well in the town marked on it, and who sickens where. In my name. I can't read it. I know what it says."
? : Greta Voss shows you a ledger page, ruled, in Master Thistlewood's hand: 'Register of Wells. From the observation of G. Voss, bath-keeper.' // "He's had every well in the town marked, and who sickens where. In my name, Your Grace. I can't read it. I know what it says."
> (kind) Then the tannery well shall be closed, on your authority. => "On MINE?" She sits down on the edge of the copper. "...Have it cried in the town that it was the bath-keeper said so. I don't want thanks. I want the next one believed quicker." {commons:1} !voss_register
> (fair) It will be kept in the Guildhall, and added to. => "Added to. Aye. That's right. It's not finished; a thing like that never is." She touches the page with one boiled finger. "Voss, on Wells. My mother'd have a fit." !voss_register
`);

Talk.thread('luke_third', 'Brother Luke', 'The empty stall', `
@ 6
? : "We sing round a gap, Your Grace. Since Brother Simon died." Brother Luke nods at the third stall, where a psalter lies shut. // "He had the middle voice. Benet is above and I am below, and there is a hole in every chord just where the tune is. We have sung it so since Candlemas. One grows used. One should not."
> (kind) Is there no one who could be taught? => "It is not a voice one teaches. It is one that knows where the middle is." He smiles a little. "Simon could find it in a room full of bells. It is a rarer gift than the high notes. Nobody praises it."
> (soldierly) A line holds with a gap in it, if the men either side know it is there. => "That is very much what we do." He considers. "I had not thought that we were holding a line. I had thought we were only failing to be three."
@ 14
? : "We sang nineteen men to their rest today, Your Grace, in two voices, and the gap was very loud." Brother Luke looks worn to the bone. // "And somebody hummed it. The middle. From the porch, among the Fen folk on the steps. I do not know who. It was exactly right, and when I turned, it stopped."
> (kind) Then the voice exists. It is in the castle. => "It is in the castle." He holds on to that. "I shall not go looking. A voice like that is shy. It will come to the stall or it will not."
> (shrewd) Leave the psalter open at the place. => "Open?" He goes and does it, at once. "Like putting out a dish of milk. Brother Benet will say it is not liturgical. He will be right. I shall do it anyway."
@ 23
? : There are three in the chapel stalls. The third is a boy of about eleven, in a coat with the number picked out of it, standing on a hassock to see over the desk. // "He has been on the chapel steps with the Fen folk since the first week," Brother Luke says softly. "It was he who hummed, on the fourteenth. He cannot read a note. He only knows where the middle is."
> (kind) Then your chord is whole. => "It is." Brother Luke's eyes are wet and he does not trouble to hide it. "We sang vespers tonight in three parts. Benet lost his place twice, from joy. The founder will have to forgive us." {spirits:3} !third_voice
> (fair) Does the boy wish to stay? => "He has a mother in the tents on the Green, and a village to go back to when the road is open. We have him until then." // A breath. "A chord does not have to last for ever to have been whole, Your Grace. I am learning that as well." {spirits:2} !third_voice
`);

Talk.thread('maud_blankets', 'Maud Kettle', 'Blankets that are not entered', `
@ 4
? : "I'll tell you a thing, Your Grace, since you've come down, and you can do as you like with it." // Maud Kettle jerks her head at the cells. "There's eleven blankets in there that aren't on Master Pike's list. They're mine. From home." // "The Crown allows a prisoner straw. Straw! In a stone room, in October."
> (kind) Then the Crown's allowance is wrong, and I will have it mended. => "Will you?" She looks at you a long moment, as she must look at everyone, weighing. "I'd sooner you did it quiet. If it's cried about, there's some'll say you're soft on thieves."
> (fair) You should not be paying for it out of your own house. => "No. But I've to sleep, Your Grace, and I can't with somebody shivering under me. It's cheaper than not sleeping."
@ 12
? : "Master Pike's been down with his slate, Your Grace. He counted the blankets." Maud Kettle crosses her arms. "Eleven over. He looked at me. I looked at him. I said, 'They're mine, and you'll not have them.'" // "He said, 'Then they are not the Crown's, and I have no column for them.' And he went away. I think that was him being kind. It's hard to tell, with him."
> (wry) From Master Pike, that is an embrace. => "That's what I thought." A short laugh. "He sent down a twelfth, after. Grey, good wool. No chit. I've not said thank you. He'd die."
> (shrewd) He has left them off the book. So nobody can ever take them back. => She stops. "...I'd not seen that. That's cleverer than kind." A slow nod. "Well. He can be both. I'll allow it."
@ 23
? : "The Marshal of Drossen's in my second cell, Your Grace. I gave him a blanket, same as any." Maud Kettle rubs her chin. // "He folded it. Square. Every morning. And yesterday he said, 'In my country the allowance is two, and a brazier. We count everything. It did not occur to us to count that as a shame.' He'd been lying awake on it."
> (kind) You have taught a marshal something, Mistress Kettle. => "I've taught him he's cold." But she is pleased. "He's asked if he may write it to his own gaolers. I said I'd no objection to an enemy keeping his prisoners warm." {spirits:2} !maud_blankets
> (fair) Two and a brazier, then, here also. I will not be outdone in decency by Drossen. => "Now THAT you may cry about the town." She nearly smiles. "Put it that way and there's not a man'll call you soft. He'll call you proud. They like proud." {commons:1} !maud_blankets
`);

Talk.thread('hob_roll', 'Serjeant Hob Carter', 'The roll the serjeant cannot read', `
@ 8
? : Serjeant Hob Carter has the garrison roll in his hand, and he is looking at it the way a man looks at a locked door. "Eleven to strike off, Your Grace. I've to mark them." // "I can't read. Thirty years. I know each man's line by the shape of it. I know which are the eleven. I'd only sooner somebody said the names while I did it. So it's not just a mark."
> (kind) Give me the roll. I will read; you mark. => You read them. He makes each mark slowly, a small square cross, and after each one he says, "Present," very low, as if answering for the man. // At the eleventh his hand is quite steady. It is the rest of him that is not. +hob_read
> (soldierly) You know them better than the paper does, Serjeant. Say them yourself. => He looks at you. Then he says them, all eleven, without the paper, with each man's village after it. It takes a long time. He marks nothing until he has finished.
@ 14
? : "Nineteen this time, Your Grace." The serjeant has the roll out again. His face is grey. // "The little page came by. Wilf. Never says a word. He stood at my elbow and he put his finger on the first name, and he waited. Then the next. He never read one aloud. He only showed me where they were."
> (kind) He knew you would want to say them yourself. => "He did." The serjeant folds the roll. "I don't know how. I've never told a soul but you. That lad sees what people can't do, and stands where it is."
> (soldierly) Then you have a clerk, Serjeant. Every good one needs one. => "A clerk, at my age." He huffs. "He's asked nothing for it. I've had the armourer make him a little knife. For pens. He looked at it like it was a sword."
@ 30 ; grief
? grief,f:tm_hob_read : "I'm calling the roll on the meadow, Your Grace. All of it. Out of my head, the way I did for you on the eighth, when you read and I marked." The serjeant has no paper in his hand at all. // "Wilf's at my elbow with the book, in case. He'll not need to open it. And when I come to the chamberlain's name, the whole Host answers. I've told them. He's on my roll. I put the mark myself."
? grief : "I'm calling the roll on the meadow, Your Grace. Out of my head." The serjeant has no paper in his hand. // "Wilf's at my elbow with the book, in case. And when I come to the chamberlain's name, the whole Host answers. He's on my roll. I put the mark myself."
> (kind) There is no man I would sooner hear it from. => "I'll get through it." He sets his jaw. "I've been shouting at men for thirty years so I'd have the voice for one day. I see that now. This is the day." {host:1} !hob_roll
> (soldierly) Carry on, Serjeant. => "Sir." It is the first time he has called you that. It is what he called you when you were a captain, before either of you was anything else. !hob_roll
`);

Talk.thread('adam_wicket', 'Adam Thorn', 'The wicket at dawn', `
@ 5
? : "There's a woman at my gate every dawn, Your Grace. A weaver. Fen-born, by her walk. Maren Dowe." Adam Thorn shifts on his bad knee. // "She comes before light and she stands. She's waiting on word of two children. I've no orders about her. // "I've took to opening the wicket early, so she's not waiting in the dark. That's all. I thought you should know I'd done it without leave."
> (kind) You have my leave, Adam. And my thanks. => "It's only a wicket." But he stands a little straighter. "I put a stool out, as well. She's not sat on it. She says she'll sit when she knows."
> (fair) Does she ask for anything? => "Never. Not bread, not a word." He shakes his head. "She said once, 'I am not begging. I am being here, so that if they come I am not somewhere else.' I've stood a gate thirty years. I understood that."
@ 8
? : "She was at the gate through the whole of it, Your Grace. The battle. I'd the bar down and the grille dropped and she stood on the inside with the water-carriers." Adam Thorn rubs his knee. // "I said go to the undercroft. She said, 'If the gate goes, my children's road home goes. I will carry water for it.' She carried forty buckets. I counted. I count everything that comes through."
> (soldierly) Then she is of the gate's company. See that she eats with it. => "I'd already..." He coughs. "That is, there's a bowl goes spare of a morning. It's been going spare since Tewsday."
> (kind) What are the children's names? => "Tib and Annot." At once. "Seven and nine, now. They were five and seven. She says the ages every day, so she'll know them. I've got so I say them too."
@ 23
? : The stool by the wicket is empty. Adam Thorn is looking at it. "They're found, Your Grace. Both. On the ninth cart. The girl knew her. // "The boy didn't, at first; he was small when they took him. She said the ages. He said, 'I'm seven.' And she sat down on my stool." // "First time. She sat down."
> (kind) You kept that stool for her nineteen days, Adam. => "I'm keeping it there." Gruff. "Somebody else'll want it. There's always somebody waiting on something at a gate." He blows his nose. "She's given me a scarf. Her own weave. I'm to wear it Sundays." {spirits:3} !adam_stool
> (fair) Open the wicket at dawn all the same. As a custom. => "I'd meant to." He nods at the gate. "A gate ought to open a bit before it has to. I never knew that till this month. Thirty years." {spirits:2} !adam_stool
`);

Talk.thread('cotter_heights', 'Rafe Cotter', 'Heights', `
@ 3
? : Rafe Cotter is on the wall walk, facing inward, holding the parapet behind him with both hands. "I'm on watch, Your Grace. I'm watching." He is watching the courtyard. // "It's the drop. I'm a hill man; you'd think I'd not mind. A hill slopes. This just... stops."
> (kind) Look at the far hills. Not down. Find your father's farm. => He turns, by inches. "...That's our smoke. By the three pines." His hands ease on the stone. "I can do it if I've something to look AT. It's looking at nothing that does it."
> (soldierly) Why did they put you on the wall? => "Serjeant says a man ought to do the thing he can't. A bit every day." A sick grin. "He's right. I hate him for it. He knows."
@ 7
? : "I stood the wall, Your Grace. The whole day. I never once thought about the drop." Rafe Cotter looks at his own hands. // "There was a man coming up a ladder at me. I looked at him. He looked at me. We were both that frightened. And neither of us of the height."
> (kind) What happened to him? => "I pushed the ladder off. He went down with it. Not far. He got up and ran." A breath. "I'm glad he got up. Is that wrong? I was aiming him at the ground."
> (soldierly) Fear is only one size, Rafe. Give it a bigger thing and it leaves the small one alone. => "That's it. That's just it." He nods slowly. "I'd not want to need a battle every time, though. It's a dear cure."
@ 21
? : "The serjeant sent me up the bell tower in Fenwick, Your Grace, to look out the roads. Highest thing I was ever on. Open all sides." Rafe Cotter shakes his head. // "And I looked DOWN. On purpose. Carts in the square, and children getting into them, small as beans. I thought: I'm up here so those get home. And the drop was only a distance. I could have told you it in yards."
> (kind) Then you have beaten it. => "I've measured it. It's not the same as beat." But he is smiling. "I'll tell my father I stood on a tower. He'll say what for. I'll say, to see. He'll like that. That's a shepherd's reason." {spirits:2} !cotter_tower
> (wry) And how many yards was it? => "Thirty, about. Thirty-two with the weathercock." He says it with relish. "I counted the ladder rungs coming down. A thing's not half so bad once it's a number." !cotter_tower
`);

Talk.thread('edd_shouts', 'Edd Marsh', 'That one who shouts', `
@ 5
? : "Your Grace, is it true Ser Isolde could beat any man in the garrison one-handed?" Edd Marsh has been polishing the same spot on his helmet for some time. // "I'm only asking as a matter of soldiering."
> (wry) As a matter of soldiering: yes. => "I KNEW it." He glows. "Ned says nobody's that good. I said you'll see. I've a penny on it with Tom Hackett. It's the first bet I ever made."
> (kind) You think a great deal of her. => "Everybody does." Scarlet to the ears. "She nodded at me on Tewsday. I expect it was at somebody behind me. There wasn't anybody behind me. I've checked."
@ 10
? : "She won! ONE-HANDED! Did you see?" Edd Marsh has no voice left; it comes out in pieces. "I shouted the whole time. I couldn't stop. And she looked round, Your Grace, right at the stand, to see who the noise was." // "I got behind Ser Wat."
> (wry) A soldier does not hide behind the Wall, Edd. He hides in front. => "There's more room behind." He croaks with laughter. "She knows somebody shouts for her. She doesn't know it's me. That's the best way. I can go on doing it."
> (kind) She was glad of it. A rider hears one voice in a crowd. => "Does she?" He goes quite still. "Then I'll shout every time. Whatever she rides at. I'll be the one voice. Somebody has to be."
@ 19
? : Edd Marsh is standing as if he has been struck by lightning and enjoyed it. // "Ser Isolde's asked for the van at Fenwick. She picked six men. She came down the line, and she pointed, and she said, 'And that one who shouts.'" // "That's ME, Your Grace. She knew. She knew all along it was me."
> (soldierly) Then shout when she tells you, and not before. The van is no place for noise. => "No, Your Grace. Silent as a post. Till she says." He nods hard. "And then I'll bring the roof down."
> (kind) She chose you for more than the noise, Edd. => "Did she?" He thinks about it with his whole face. "...I'm quick. And I don't quit. Serjeant says so, when he thinks I'm not there."
@ 22
? : "Sixth through the gate, Your Grace. Behind her. I never shouted once, the whole way up Reed Street." Edd Marsh is hoarse again all the same. // "Then she got to a green door, and she stopped, and she couldn't knock. Ser Isolde! She stood there with her hand up. So I shouted. I shouted, 'FENWICK! SHE'S HOME!' And every door in the street opened."
> (kind) That was the right moment, Edd. You found it. => "She said so." He can hardly say it. "She said, 'Marsh. Good.' She knows my NAME, Your Grace. It's Marsh. She said it." {spirits:3} !edd_marsh
> (soldierly) Well shouted, soldier. => "It's all I'm good at." A huge grin. "But I'm very good at it." {host:1} !edd_marsh
`);

Talk.thread('garth_verse', 'Will Garth', 'The verse that will not go', `
@ 4
? : "I've eleven hundred verses, Your Grace, and not a good one." Will Garth says it without self-pity, leaning on the parapet. // "They rhyme. They scan, near enough. They're about the moon. But they're none of them TRUE, if you follow. They're only neat." // "I'd give the lot for one line that was true."
> (kind) What would a true one be about? => "That's it. I don't know." He looks out at the dark town. "Something you can't say any other way. I've never had a thing like that to say. I've had a quiet life."
> (wry) A soldier-poet with a quiet life. No wonder it is all moons. => He laughs. "Moons and owls. And one about the pottage, which Ned says is my best. He may be right. It had feeling."
@ 14
? : "I saw the engines' fires in the night, Your Grace, upriver. Three in a row. And I made a verse to keep my hands still." Will Garth grimaces. // "It's the worst I ever made. 'Three red eyes upon the river.' Terrible. But it was TRUE. I was that frightened, and it's in there. You can hear it."
> (kind) Then you have learned what the other eleven hundred lacked. => "I have. They'd nothing at stake." He nods. "It's a dear way to learn it. I'd sooner have stayed bad."
> (soldierly) Keep it. Bad and true is worth more than good and idle. => "That's what the serjeant says of recruits." A grin. "I'll keep it. I'll not say it to anyone. But I'll keep it."
@ 27
? : "Look, Your Grace." Will Garth points down from the wall. Every window in the keep is lit: the hall, the nursery, the kitchen, the barracks, a candle in the stable loft. // "Nobody's sleeping. The whole house, awake, with its lights on, waiting for morning. There's a verse in that. I can feel it like a tooth coming. It won't come. I've stood here two hours."
> (kind) Do not force it. Some verses arrive when they are needed. => "That's so." He lets his breath go. "I'll leave the door open. It knows where I am."
> (wry) Perhaps it is waiting to see how tomorrow goes. => "Then it's wiser than me." He looks at the lights. "I hope it's a glad one, when it comes. I'd like to make one glad one."
@ 31 ; grief
? grief : "It came, Your Grace. On the night you rode home." Will Garth says it very quietly. "'Every east window lit, and no man told us to.'" // "That's all there is. One line. It doesn't rhyme with anything. I've tried to give it a second and it won't take one. I think it's whole."
> (kind) It is true. I was the one riding toward those windows. => He bows his head. "Then that's the one. Eleven hundred and one, and the last is the only one I'll have written down. Brother Oswin's putting it in the Chronicle. Under the day." {spirits:2} !garth_line
> (fair) It should be cut on the stone. => "On HIS stone?" He is stricken, and then slowly not. "...Ser Bryn paid for four words. This is more. But I'd carve it myself, on the back, where only the wall would see. He liked a thing done where nobody looked." !garth_line
`);

Talk.thread('hallow_complaint', 'Ned Hallow', 'A formal complaint', `
@ 3
? : "I wish to lodge a complaint, Your Grace. Formally." Ned Hallow has clearly rehearsed. // "It concerns my boots. They are another man's. They were issued to me in error at Michaelmas and I have been walking in a stranger's feet ever since." // "I have raised it with the serjeant. He laughed. I have raised it with Master Pike. He asked for the chit."
> (wry) I shall treat it with the gravity it deserves. => "That is what the serjeant said, and then he laughed." Deep suspicion. "I have a blister, Your Grace, the size of a groat. It has been with me longer than some of my friends."
> (fair) Take it to the chamberlain. He attends to that sort of thing. => "The chamberlain? For BOOTS?" He is taken aback. "...I had not thought to trouble anybody who might actually do something. It is not how one complains."
@ 12
? : Ned Hallow sticks out one foot. The boot is new, well greased, and fits. "They came at dusk, Your Grace. The same day I asked. With a note." He unfolds it. "'Complaint entered. Now find another. A.T.'" // "I do not know what to do. I have had that grievance since Michaelmas. I had built a great deal on it."
> (wry) You will find another, Ned. I have faith in you. => "The pottage," he says at once, and then stops. "No. That is an old one. He means a NEW one. I shall have to look about me." He seems almost cheerful. It does not suit his face.
> (kind) It is hard to lose a thing one has carried a long while. Even a blister. => "It is." He looks at you sharply, to see whether he is being mocked, and decides not. "I walked the whole wall last night with nothing hurting. I did not know what to think about."
@ 27
? : "I could not find one, Your Grace." Ned Hallow sounds genuinely shaken. // "A complaint. Tonight of all nights. The men are fed. The boots are sound. The arrows are counted. The chamberlain has been down the whole line." // "I went to him and said, 'There is nothing wrong.' He said, 'Then I have done my work, Hallow, and you have done yours. Somebody has to look for the hole.' He SHOOK MY HAND."
> (kind) He was right. An army needs one man who looks for what is wrong. => "It does," says Ned, slowly. "I thought I was only sour. He says I am an inspector, unpaid." He straightens. "I shall look again at dawn. There will be something."
> (wry) Enjoy it, Ned. It will not last. => "It never does." He almost smiles. "That is the one thing I have always been able to rely on."
@ 30 ; grief
? grief : "I have a complaint, Your Grace." Ned Hallow stands at attention to make it. "I have carried it all day. It is that there is nobody to take it to." // "He wrote them down. Every one. Boots, pottage, the leak over my bed. He never laughed. He would say, 'Entered,' and by dusk it was mended. // "I was the most listened-to man in the garrison and I never knew it till there was nobody listening."
> (kind) Bring them to Wilf. He has the ledger, and he was taught by the same man. => "The page?" A long pause. "...He never says a word. He would only write it down, and see to it." Ned breathes out. "Yes. That is the right clerk for a complaint. I shall start him on something small." {spirits:2} !hallow_entered
> (soldierly) Then bring them to me, Ned. => "To the KING?" He is appalled. "I could not. It would have to be a very good one." He thinks. "I shall save them up. One a year. The best." !hallow_entered
`);

Talk.thread('dyer_hare', 'Bran Dyer', 'The hare under the wall', `
@ 3
? : "There's a hare lives under the east wall, Your Grace. In the old drain. I leave her a crust." Bran Dyer lowers his voice. // "My grandmother said, so long as a hare keeps house by your wall, the wall stands. I don't say it's so. I say I leave the crust." // "The lads say I'm cracked. But not one of them'll walk past that drain without a nod."
> (wry) Then she is on the strength. What does she draw in rations? => "A crust, and a carrot Sundays." Entirely serious. "She's cheaper than a mason. And she's never been wrong yet."
> (kind) It does no harm to have something to look after on a wall. => "That's what I say." He is grateful. "A man gets strange up here with only stone to mind. A hare keeps you decent."
@ 14
? : "They threw stones at the east wall all day, Your Grace, and I thought, that's her gone. No beast would stay through that." Bran Dyer has been down to the drain; there is mud to his elbow. // "She's there. Right at the back, flat as a glove. Wouldn't shift. There was a stone came down not four yards off. She's stayed."
> (kind) Then by your grandmother's rule, the wall stands. => "It did stand, didn't it?" He looks at the scarred stonework. "I don't say it was her. I don't say it wasn't. I gave her the whole of my bread."
> (shrewd) A hare that will not leave has a reason to stay. => "...Leverets?" His eyes go round. "In October? It's not the season." He thinks. "But nor's any of this. I'll not look. It's unlucky to look. I'll leave a second crust."
@ 26
? : "Three of them, Your Grace. Leverets. Out of the drain at dusk, bold as brass, eating the grass off the foot of the wall." Bran Dyer is whispering, though there is nobody for forty yards. // "Out of season. Under a wall that's been battered. On the day a white stag's seen over the mill. I've never had so many signs at once. I don't know what to do with them all."
> (kind) Perhaps they only mean that things go on. => "Things go on." He turns it over. "That's not in any of my grandmother's sayings. They're all 'beware' and 'never'." A slow smile. "I'll put it in. It'll be the only cheerful one." {spirits:2} !dyer_hare
> (wry) What does it portend when a king is told about three hares? => "That he'll not let anyone stop the drain," says Bran, quickly. "It's a very strong omen, that one. Old as the hills." !dyer_hare
`);

Talk.thread('sutter_letters', 'Jon Sutter', 'Jon Sutter and the letter D', `
@ 9
? : "I've the psalms by ear, Your Grace. All hundred and fifty. I can't read one." Jon Sutter turns his helmet in his hands. // "When they wrote up the eleven in the chapel, I stood before the board a long time. I knew they were there. I couldn't have told you which was which." // "I'd not thought it mattered, reading. Till it was names."
> (kind) It is not too late to learn, Jon. => "At twenty-six? With these hands?" He looks at them. "...Brother Luke says the same. He says God made the alphabet short on purpose."
> (soldierly) You learned the pike drill. Letters are fewer. => "Twenty-six of them. And I've twenty-six years. One apiece." A slow grin. "That's a sign, that is. I'll tell Bran. He'll have a fit."
@ 21
? : "I'm on D, Your Grace. A, B, C, D. I've had them off Brother Benet, a letter a week, on a slate." Jon Sutter draws a careful D in the dust with his spear-butt. // "In Fenwick there was a house, the Tally House, with words over the door. I could read one of them. It said 'A'. // "Just 'A'. And then a great deal more I couldn't. I'd like to know what a place like that says over its door."
> (fair) It said 'A House of Order'. => He is silent a while. "Order. That's a good word. That's a church word." He rubs the D out with his foot. "They'd no right to it."
> (kind) You will read every word of it, by spring. => "I mean to. I'll go back and read it. And then I'll have it took down." He says it mildly, as he says everything. "And put up something I can spell."
@ 30 ; grief
? grief : There is a bit of roofing slate by the new stone, propped upright. On it, scratched with a nail, very carefully: A D M. Jon Sutter is looking at it. // "I've a D now, Your Grace, and an A, and an M. That's as far as I've got that are his. I can't spell him yet. It wants a B and an R and I don't know what else."
> (kind) Leave it as it is. He would know it was for him. => "He would. He'd say, 'Three letters correct, Sutter. Carried forward.'" Jon nods. "I'll finish it when I've the rest. A letter a week. He's time. I've time. That's the one thing neither of us is short of now." {spirits:2} !sutter_slate
> (fair) I will write the rest out for you to copy. => "No, Your Grace. Thank you." Quite firm. "I'll get there by myself. He never once did a man's sum for him. He only left it where you'd trip on it." !sutter_slate
`);
