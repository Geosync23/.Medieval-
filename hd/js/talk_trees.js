'use strict';
/* Dialogue trees.  They deepen people and never change the plot: an option changes the reply, a little warmth,
 * and what is remembered (flags tk_*).  Format (hd/js/game_talk.js):
 *   = node          ? tags : what is said (paragraphs split by //); the first that holds is used
 *   > (tone) [tags] the king's line -> node {fx} +flag        "-> end" closes the talk; fx is given once only. */

Talk.grow('Prince Tam', `
= start
? grief : He has a slate under his arm and his points done up, every one. // "I am doing the stores. Somebody has to know where everything is."
? d>=23 : "Father! I have been thinking about the boar. Not in a bad way. In a counting way."
? d>=16 : "Father. I rode out. You were there, but I want to say it again. I rode out."
? d>=6 : "Father, I am clerk of the stores. It is a real post. Brose signed it."
? : "Father! I have reasons why I should have a real sword. I have nine."
> [grief] Show me the count, Tam. -> count29
> [grief] (kind) Come here. The slate can wait. -> held29 {spirits:4}
> [pre] Let me hear the nine reasons. -> reasons
> [pre] What does Ser Wat say about it? -> wat
> [pre,d>=6] Tell me about the stores. -> stores
> [pre,d>=16] Tell me about the ride. -> ride
> [pre,d>=23] How big is the being-afraid, now? -> boar
> Go on with your day. -> end
= reasons
? : "One: I am eleven. Two: Ser Bryn was a page at eleven. Three: I would be careful. Four..." // He gets to nine. The ninth is "because you had one", and he says it more quietly than the others.
> (kind) I had one because there was nobody to tell me to wait. I would have liked somebody. -> waited {spirits:3} +tk_tam_wait
> (soldierly) A sword is mostly standing still with it for a very long time. Can you stand still? -> still
> (wry) Nine is a good number. Come back when it is twelve. -> twelve
= waited
? : He looks at you. You can see him turning it over, the idea that his father was once a boy with nobody. // "...I will wait, then. Not forever. But I will do it properly."
> That is all I ask. -> end
= still
? : "I can stand still! Watch." // He stands still. It lasts as long as it lasts. Ser Wat, across the yard, nods once, gravely, as one professional to another.
> (kind) That was well stood. -> end {spirits:2}
> Longer, tomorrow. -> end
= twelve
? : "I have ten already! I thought of it this morning." A pause. "It is not a very good one. I will work on it."
> I look forward to it. -> end {spirits:2}
= wat
? : "He says when I am as tall as his shield. I have measured. I am up to the second rivet." // "He is not being unkind. He just means it. Ser Wat always only means it. That is why I like him."
> (kind) That is the best thing a man can be liked for. -> end {spirits:2}
> (wry) Then eat your greens, and we shall see about the third rivet. -> end
= stores
? d>=20 : "Two hundred and twelve sheaves, forty barrels of flour, and you do the mules FIRST, because the mules eat too. Everyone forgets." // "Brose checked it. He looked for a long time. He wanted to find something. He did not."
? : "There are two hundred and twelve sheaves of arrows. I counted twice. Brose says a clerk who counts once is a poet."
> (kind) A king who can count his stores is worth two who can only swing a sword. -> counts {spirits:3} +tk_tam_counts
> (soldierly) And who carries them, when the Host moves? -> carries
= counts
? : "Brose said nearly that. He said it was the part of a soldier that wins." He stands a little straighter. "I did not believe him. I believe it a bit more from you."
> Good. -> end
= carries
? : "Carters. Eleven carts. And if a wheel breaks, the nearest company carries by hand, and they hate it." He grins. "Nobody tells you that part in the songs."
> (wry) Nobody tells you any of the useful parts in the songs. -> end {spirits:2}
= ride
? : "I did everything right except the gate. I forgot to duck. Ser Wat put his hand over my head. He did not even look. He just knew where my head was."
> (kind) I was proud of you. I should have said it on the day. -> proud {spirits:4} +tk_tam_proud
> (soldierly) You kept your seat and you kept quiet. That is most of it. -> end {spirits:2}
= proud
? : He goes red to the ears, and looks at his boots, and then cannot keep it in. // "Mother said you would not say it. She said you would look it. I looked. I could not tell."
> I will say it oftener. -> end
= boar
? : "It is about the size of a dog. The being-afraid. It was the size of the boar. Now it is a dog, and it sits where I can see it."
> (kind) Mine is the same size. It never goes. You only learn where it sits. -> same {spirits:4} +tk_tam_afraid
> (soldierly) Good. A man with none of it gets other men killed. -> end {spirits:2}
= same
? : "YOU are afraid?" He stares. Then, very carefully, as if it might break: "...Was Uncle Aldwin not? Is that what happened?" // You tell him the truth. He nods, slowly, and puts it somewhere he will keep it.
> So. -> end
= count29
? : He holds out the slate. It is right to the sheaf. At the foot, in careful letters: checked, A.T. method. // "Is it allowed? To write that? He is not here to say if I did it right."
> (kind) He told me, the night before, that you count very well. He would not say it to you, in case it went to your head. -> told29 {spirits:4} +tk_tam_told
> (soldierly) It is allowed. It is ordered. Every count in this castle is to be checked that way. -> end {spirits:2}
= told29
? : His face does something complicated, and he gets it back under command by counting. You can see him doing it. Four in, four out. // "...It has gone to my head a bit," he says. "I think he knew it would."
> He knew most things. -> end
= held29
? : He comes. He is eleven, and has been a clerk of stores for three days without stopping, and he puts his forehead against your coat and says nothing whatever. // After a while: "I will do the count after. It will still need doing."
> It will. -> end
`);

Talk.grow('Princess Wren', `
= start
? grief : She has the Treaty of the Reeds open at the fourth clause, and a cipher sheet, and ink on her chin. // "I am not to be helped, Father."
? d>=25 : "Father. I am not going to say anything about the chapel. I only want you to know that I can keep a thing."
? d>=10 : "Father. I have sent Great-aunt Maud my terms. I should like your opinion. Afterwards, not before. I did not want it to change them."
? : "Father. I have a question, and it is not a short one."
> [grief] I will not help. May I sit? -> sit31 {spirits:3}
> [grief] What was he like, to you? -> brose31
> [pre] Ask it. -> question
> [pre] What are you reading? -> reading
> [pre,d>=3] Tell me about the cipher. -> cipher
> [pre,d>=10] Tell me the terms. -> terms
> I will leave you to your book. -> end
= question
? d>=15 : "The Treaty of the Reeds says we would protect the Fen March. We did not, for three years. Now we are. Does a promise count if you keep it late?"
? : "When you were a soldier, people told you the truth more. Now you have to work it out. Is that what being king is? Working out what people are not saying?"
> (kind) Mostly. And then being gentle with them for not saying it. -> gentle {spirits:3} +tk_wren_gentle
> (shrewd) Yes. You would be good at it. You are good at it now. -> good
> (fair) I do not know. Tell me what you think, and I will tell you if I can live with it. -> think {spirits:2}
= gentle
? : She thinks about it for some time. "That is harder than the working out," she says. "I can do the first part. I shall have to practise the second."
> You have time. -> end
= good
? : "I know," says the Princess, without vanity, as one might agree that it is Tewsday. "Brose says so too. He says it is a gift and I am to be careful where I point it."
> He is right. -> end {spirits:2}
= think
? : "I think it counts," she says slowly, "if you say you were late. Out loud. If you pretend you were on time, it does not." // She looks at you. "You said it out loud. I heard you. So I have decided it counts."
> (kind) Thank you, Wren. -> end {spirits:3}
= reading
? : "The wool statutes. They are much better than they sound. There is a murder in the ninth. A man is found dead in a fleece, and the law has to decide if it is a theft of wool." // "It was. They fined the corpse."
> (wry) I shall never look at a fleece in the same way. -> end {spirits:3}
> Did you find any errors? -> errors
= errors
? : "Three. And one thing that is not an error but ought to be. It says a widow may keep her husband's loom 'if she be found sufficient'. Sufficient for WHAT? Nobody has ever said." // "Somebody should say. I thought perhaps you."
> (fair) Write me what it should say, and I will read it. -> end {spirits:2} +tk_wren_statute
> Later, perhaps. -> end
= cipher
? d>=12 : "We have a new one. It uses the hymn numbers. I found some odd ones on the chapel board and thought it would be a good joke. Brose did not laugh. He wrote them down." // "I do not think it was a joke to him. He would not tell me why. He said, 'not yet, my lady'. He never says 'not yet'."
? : "Brose and I have a cipher. When I was ill I pushed one under the door, at four in the morning, to see if anyone was there. He answered in a minute. It said HOME."
> (kind) He sat there all night. He would not be moved. -> allnight {spirits:3}
> What does the key look like? -> key
= allnight
? : "I know. I heard the keys." She is quiet. "It is a good sound, to be ill by. You know nothing can get in."
> It is. -> end
= key
? : "I am not allowed to tell you. He said you would only lose it." She considers. "He also said that if you asked, I was to say it is a tune. Four notes. He said you would know which, and that you would be embarrassed."
> (wry) I am. He is right. He is always right about the wrong things. -> end {spirits:3} +tk_wren_tune
= terms
? : "Fostered at ten, not before. Home every spring, for the lambing. The wool staple for ten years. And she is to answer my letters herself, not by a secretary." // "I put 'home every spring' first. So she would know which one I meant."
> (kind) You need not go at all, Wren. You are not a clause. -> clause {spirits:3} +tk_wren_clause
> (shrewd) Those are good terms. The last one is the cleverest. -> clever
= clause
? : "I know I need not. That is why I can." She says it very steadily. "If I HAD to, I should mind. I have read what a ward is. This is different. I checked the difference, exactly."
> Then I am proud of you. -> end
= clever
? : She almost smiles. "A secretary would tell her what she wants to hear. I shall not. I think she has been waiting a long time for somebody who will not."
> I think so too. -> end {spirits:2}
= sit31
? : You sit. She works. The cipher is his hand: small, upright, every seven crossed. After a long while she says, not looking up: // "He never once told me I was too young to know a thing. He only asked whether I wanted to carry it."
> And did you? -> carry31
= carry31
? : "Always," says the Princess. "I am carrying this one now." And then she puts her pen down, quite carefully, square to the page, as he would have, and cries like a child of nine.
> (kind) Hold her until it is done. -> end {spirits:4}
= brose31
? : "He lost at chess to Mother on purpose. I worked it out from the tally. Nobody loses that evenly." // "And he asked my opinion as if it were a real one. And then he used it. That is how I knew he was not being kind. He was being accurate."
> (kind) That was the kindest thing about him. -> end {spirits:3}
`);

Talk.grow('Queen Elinor', `
= start
? grief : She has done her own hair, badly. She has the baby on one hip and your letters in the other hand. // "Sit down, Edric. I am going to tell you things in the order he would have."
? d>=14 : "Edric. Shut the door. I want five minutes of you that the kingdom does not get."
? : "There you are. I have read your letters. Sit, and I will tell you which ones matter."
> [grief] Tell me, then. -> order29
> [grief] (kind) You have not slept either. -> slept29 {spirits:4}
> [pre] Which ones matter? -> letters
> [pre] How are the children? -> children
> [pre] How are you, Elinor? Not the queen. You. -> you {spirits:2}
> [pre,d>=5] What do you think of your aunt's proposal? -> maud
> Later, my love. -> end
= letters
? d>=15 : "One from a lord who will send spears if he may also send advice. One from my aunt, in three colours." // "And one from a woman in the Vale whose husband was marched to Fenwick. She asks if we will be kind to him. I should answer that one yourself."
? : "Two want money. One wants a daughter. The fourth is from a man in the hills who writes to say that his neighbour's wall is on his land, and has enclosed the wall."
> (kind) I will answer the hard one myself. -> end {spirits:2}
> (wry) Enclosed the wall? -> wall
= wall
? : "A stone of it. As evidence. It is on your desk. Ambrose has entered it as 'correspondence, heavy'."
> (wry) Then the realm is in good hands. -> end {spirits:3}
= children
? d>=23 : "Tam has grown an inch since the boar, all of it inside. Wren has made a friend from the carts and lent her a book of statutes. And Ada says 'Bo' at every man with a belt."
? : "Tam wants a sword and is afraid he is the only one who is afraid. Wren wants to be right, and usually is, which is harder for her than being wrong. Ada wants everything, at once, loudly."
> (kind) They are better than I deserve. -> deserve {spirits:3}
> What can I do for them? -> dofor
= deserve
? : "They are exactly what you deserve," says the Queen. "I have been keeping the account. You may ask Ambrose if you doubt my figures."
> I would not dare. -> end
= dofor
? : "Come up before they sleep. That is all of it. Tam pretends he does not wait. Wren pretends she is reading. Neither of them has ever fooled anyone." // "It costs you a quarter of an hour, Edric. I have never known a cheaper way to be loved."
> (kind) I will be there tonight. -> end {spirits:3} +tk_elinor_bedtime
= you
? d>=14 : "Frightened," she says, simply. "A stone fell under my children's floor. I have been reasonable for a fortnight and I find there is nothing left in the jar." // "I shall be reasonable again tomorrow. I only wanted one person to know that today I am not."
? : She is quiet a moment. Nobody asks her. // "I am well. I was sent here at eighteen to marry the son nobody wanted, and I have ended with the only one worth having. I do not say it often. It would go to your head."
> (kind) Sit with her a while, and say nothing. -> quiet {spirits:5} +tk_elinor_asked
> (wry) I shall try to keep my head the same size. -> end {spirits:3}
= quiet
? : You sit. She leans, a very little, as she does not in front of anyone. Down the passage Ada is objecting to something. Neither of you gets up. // "Thank you," says the Queen, after a time. "That was the letter that mattered."
> So. -> end
= maud
? d>=19 : "She came herself, Edric. Seventy-one, with forty lances, to look at a child of nine. That is not policy. That is an old woman who has buried a son." // "Wren saw it before I did. She has been sitting on her deaf side on purpose, so that Aunt has to turn and look at her."
? : "It is an honour, and I was once an honour of that kind myself. I was put in a coach at eighteen with a list of your faults. It was not a long list. It turned out to be the wrong one."
> (kind) Whatever Wren decides, she comes home each spring. I will have it in writing. -> end {spirits:3}
> (shrewd) What does your aunt truly want? -> wants
= wants
? : "Not to die among people who are only waiting for her to do it," says the Queen. "She would never write that. It is in every line."
> Then we shall be kind to her. -> end {spirits:2}
= order29
? : "First: eat. Second: court sits, an hour late. Third: Wilf has the ledger, and you are to be gentle with him and not let him stop. Fourth: you are to look in at the nursery tonight, and count them." // "I have it from his own page. He wrote it for me, in case of a wagon. He wrote one for everybody, Edric. I do not know when he slept."
> (kind) And what did he write for you? -> foryou29
> Then we begin with the first. -> end {spirits:2}
= foryou29
? : She does not answer at once. "'Your Grace: he hums when he is thinking. If it stops, sit by him. Do not ask.'" // She folds the page. "So I am sitting by you. And I am not asking."
> (kind) Take her hand. -> end {spirits:5}
= slept29
? : "No. I watched you not sleep, and you watched the ceiling, and neither of us said his name. We shall have to say it, Edric. Tam needs to hear us say it."
> (kind) Ambrose. There. -> said29 {spirits:3}
= said29
? grief : "Ambrose," says the Queen, steadily, and then not steadily. The baby looks up at the sound. "Bo?" // "Yes, my darling," says Elinor. "That is who we mean."
> So. -> end
`);

Talk.grow('Ambrose Thistlewood', `
= start
? d>=22 : "Edric. Sit. I have the ledger shut, which you will agree is an occasion."
? d>=8 : "Edric. You have a look. I have seen that look outside a great many tents. Say on."
? : "Here, Edric. I have put my thumb in the page. What is it?"
> Tell me something that is going well. -> well
> Do you remember Harkness? -> harkness
> What do you make of me, as a king? Truly. -> truly
> [d>=6] How are the children doing, by your count? -> children
> [d>=15] Are you afraid, Brose? -> afraid
> Nothing. I only wanted the company. -> company {spirits:3}
= well
? d>=22 : "Four hundred children know their own names this morning. I have nothing to add to that. I have tried, for the pleasure of adding, and it will not be improved."
? d>=8 : "The wall held, the wells are sweet, and Wilf did a sum on my windowsill and thinks I do not know. That is three. In a war I call it riches."
? : "We have all the spoons. The Queen beat me at chess. And a small boy in the market told me you look shorter than the penny. I regard all three as signs of a healthy realm."
> (wry) Shorter than the penny? -> penny
> Thank you. I needed one true thing. -> end {spirits:3}
= penny
? : "I told him the penny was struck before you had met Mistress Brask's pastry. He seemed satisfied. I have entered it under Diplomacy."
> -> end
= harkness
? : "Three hundred men, eleven days and one mule. You gave your bread to the drummer on the ninth day and told me you had eaten. I knew. I had counted the bread." // "I have never understood how a man can be so bad at lying and so good at everything that needs it."
> (kind) You gave me yours on the tenth. -> tenth {spirits:4} +tk_brose_bread
> (wry) You liked the mule better than me. -> mule {spirits:3}
> (soldierly) We should have died there. -> died
= tenth
? : "Did I?" says Ambrose, who has never forgotten a figure in his life. "I do not recall. It will be in the book." He turns a page that does not need turning.
> It will. -> end
= mule
? : "It complained less. And it never once volunteered. I brought it through alive, and I was prouder of that than of the three hundred. The men wanted to live. The mule had to be persuaded."
> -> end
= died
? : "Yes," says Ambrose. "We did not, because somebody counted." // "It is not a brave trade, Edric. Nobody sings about the man who knew there were nine loaves. But there were nine, and I knew it, and here you are, being a king at me."
> (kind) Here we both are. -> end {spirits:4}
= truly
? adore/warm : "Truly? You are better at it than you were at soldiering, and you were the best I ever fed. You listen. You are tired in the right way. And they have stopped saying the thing about the horse."
? sour/hostile : "Truly? You are a good man having a bad month, and the town can only see the month. It mends. Go down the hill without the knights, and eat something in front of them. I am quite serious."
? : "Truly? You are doing better than you think, and worse than you could, which is where every honest man lives. I keep the figures. They are going the right way."
> (kind) I could not do it without you. -> without {spirits:4} +tk_brose_without
> (fair) What should I mend first? -> mend
= without
? : "You could," says Ambrose. "You would be hungrier and you would have lost more spoons. But you could." // He straightens something that is already straight. "I am glad you do not have to. I should not know what to do with my mornings."
> -> end
= mend
? : "Sleep. Then the granary. Then whichever of the four estates is sulking, and it is never the one that shouts. In that order. I have put it on a page for you. You will not read it. I shall read it to you."
> Read it, then. -> end {spirits:2}
= children
? d>=23 : "The baby said my name. I sat down on a flour bin. I am told a man of fifty should take such things in his stride, and I should like to meet the man who told me." // "Tam counts like a quartermaster and Wren thinks like a chancellor. You have a whole government up there, Edric, and one of them is not yet a year old."
? : "Tam found the error I left for him in the arrow count. He thinks he caught me out. Wren has broken my cipher twice, and I have stopped pretending I let her." // "They are the best thing in this house. I say it as a man who keeps the inventory."
> (kind) You are more than a chamberlain to them. You know that. -> more {spirits:4} +tk_brose_godfather
> (wry) You spoil them. -> spoil
= more
? : He is silent rather longer than the remark requires. "I never had any, you know. There was never time, and then there was never anybody. And now there are three, and I did not have to do anything but turn up with keys." // "It is the best bargain I ever struck. Do not tell Gault. He would want to know the terms."
> -> end
= spoil
? : "I do. I keep an exact record of it. An apple, a riddle, a key to hold. It comes to very little, and I have never had a better return."
> -> end {spirits:2}
= afraid
? d>=27 : "Not of tomorrow. I shall be at the back, counting bandages. I am afraid of the day after, when I find out what I ought to have packed." // "That is a lie. I am afraid for you. I have been for twenty years. One gets used to carrying it, like the ledger."
? : "Always. I am not a brave man. I have only ever been where you were. It came to the same thing often enough that people stopped looking at the difference."
> (kind) I have looked. There is no difference. -> nodiff {spirits:4} +tk_brose_brave
> (soldierly) Then be afraid at the back, with the wagons, where I need you. -> back
= nodiff
? : "That is a thing to say to a man holding a ledger," says Ambrose, not quite steadily. "I shall enter it. Under Receipts."
> -> end
= back
? : "I always mean to be," says Ambrose mildly. "It is only that you keep moving the front."
> -> end {spirits:2}
= company
? : "Then sit. I am told I am restful. Bryn says it is because I am the only man in the castle who wants nothing from you. He is wrong. I want you to eat." // You sit. He goes on writing. It is, you realise, how you have spent most of the last twenty years, and you would not have had them otherwise.
> -> end
`);

Talk.grow('Ser Bryn Oakes', `
= start
? grief : He is at the barracks wall with a list of names, and does not turn round. "Your Grace."
? : "Your Grace. Is it an order, or are we talking?"
> [grief] We are talking, Bryn. -> talk29
> [pre] We are talking. How are the men? -> men
> [pre] What do you disapprove of today? -> disapprove
> [pre,d>=26] Why the post of danger? -> danger
> As you were. -> end
= men
? hi : "Good. Fed, paid, and fond of you, in that order of importance. I'd not tell them. They've done nothing yet to deserve hearing it."
? lo : "Sour. Walk the barracks tonight, without the crown. Eat what they eat. They'll forgive a man they can see."
? : "They'll do. They grumble. A garrison that's stopped grumbling has started thinking, and I don't allow that."
> (soldierly) I will eat in the barracks tonight. -> end {host:1} +tk_bryn_barracks
> (kind) And you? How are you? -> you
= you
? : He looks at you as at a recruit who has asked the wrong question politely. "Fifty-one. Left knee's a matter of opinion. Otherwise as issued." // Then, grudging it: "Better for being asked. Don't make a habit of it."
> -> end {spirits:2}
= disapprove
? : "The east wall strap. The young one's seat. The quartermaster's walking about with a pen as if it were a weapon." A pause. "It is, mind. I've seen what he does with it. I disapprove of that least."
> (wry) And of me? -> ofme
> Carry on disapproving. -> end
= ofme
? : "You go first. You always went first. I've disapproved of it for twenty years and I'd follow nobody who didn't." He considers. "That's all the compliment you're getting this month."
> I shall make it last. -> end {spirits:3}
= danger
? : "Twenty years behind you. I know the back of your head better than my own face. Once, before I'm done, I'd like to be in front." // "It's not glory. I'm too old for glory. It's that if something's coming for you, I'd like to meet it first and tell it it's got the wrong man."
> (kind) I need you alive on the twenty-ninth, Bryn. That is the order. -> alive {spirits:2} +tk_bryn_alive
> (soldierly) Then you know what I will say. -> say
= alive
? : "Aye. The quartermaster said the same. Said he'd nowhere to file me otherwise." He almost smiles. It is alarming. "Between the two of you a man can't get decently killed."
> -> end
= say
? : "I do. You'll put me where I'm needed and not where I want. It's what I'd do. It's what I taught you." He nods. "Doesn't mean I'll like it. I've never liked anything. It's worked so far."
> -> end
= talk29
? : "I'm putting his name up. On the barracks wall, with the soldiers. The mason said he wasn't on the muster. I said he fed the muster for twenty years." // "He caught it, Edric. The staff. I saw him do it. He looked surprised. As if somebody had handed him a thing that wasn't on the inventory."
> (kind) He said he was not a brave man. -> brave29
> (soldierly) Put it at the top. -> top29 {host:1}
= brave29
? : "He said a lot of things. Mostly they were right." He writes the name. He has a clerk's hand, you see for the first time: small, exact, learned from somebody. // "That one wasn't."
> -> end {spirits:3}
= top29
? : "It's at the top." He steps back. It is. "I paid for a fourth word on the stone. Don't ask me which. You'll see it."
> -> end
`);

Talk.grow('Mistress Hilde Brask', `
= start
? grief : She is laying a place at the high table. One knife, on the left. She does not look up. "Don't you say a word to me, Your Grace."
? : "Your Grace! In my kitchen! Mind the pot, mind the cat, mind Tobin. Now. What is it?"
> [grief] I was going to ask if I might sit beside it. -> beside29 {spirits:4}
> [pre] What is for dinner? -> dinner
> [pre] How goes the war with Master Pike? -> pike
> [pre] Three kings, Mistress Brask. What were the others like? -> kings
> I will leave you to it. -> end
= dinner
? f:realm_hungry : "Pottage. And tomorrow, pottage's cousin. The stores are thin, Your Grace. I'll not dress it up. I can't. There's nothing to dress it in."
? : "Mutton. Pease. A pie, if Marta's hand's in. And a pudding you'll not stay for. None of you ever does."
> (kind) I will stay for the pudding tonight. -> pudding {spirits:3} +tk_brask_pudding
> (wry) Is the pudding as good as they say? -> wry
= pudding
? : She stops. She actually stops, ladle in the air. "Three kings," says Mistress Brask, "and not one..." She turns back to the pot very fast. "It'll be the plum one. Tobin! The GOOD plums!"
> -> end
= wry
? : "Nobody says. That's my complaint. It goes up and it comes down untouched, and Old Perrin eats it and tells me it was 'sound'. Sound! It's a pudding, not a cask."
> Then I shall report on it myself. -> end {spirits:2}
= pike
? f:butter_pike : "He's won. Chits! For butter! I sign for it like a prisoner signing for his boots. I'll have him yet. A man's got to eat, and I know what he likes."
? : "He's a pencil with legs, Your Grace. He counts candle stubs. But I'll say this, and deny it: when the Fen children came to my door, the stores book never noticed a thing. And he keeps that book."
> (shrewd) You like him. -> like
> (fair) A house needs one who spends and one who saves. -> end
= like
? : "I do NOT." She bangs a lid. "I enjoy him. It's different. A kitchen wants an enemy, Your Grace. Keeps the knives sharp. If he ever agreed with me I'd have to retire."
> Your secret is safe. -> end {spirits:3}
= kings
? : "Your grandfather ate like a horse and thanked nobody. Your brother, God rest him, ate like a bird and thanked everybody, and never knew my name." // "You eat what's put down and you know the pot boy's called Tobin. I don't say it's much. I say it's the first time."
> (kind) I know your name too, Hilde. -> name {spirits:3}
= name
? : "Well, there's no call to go using it," says Mistress Brask, and has to see to something on the far side of the kitchen for some time.
> -> end
= beside29
? : She looks at you then. Her eyes are red and her jaw is not to be argued with. "He was left-handed. Nobody knew but me and the steward." // "Sit, then. You'll have the soup, and you'll finish it, because he'd have stood there counting till you did. I'll do the counting. One."
> (kind) Eat the soup. All of it. -> end
`);

Talk.grow('the baker', `
= start
? grief : "Your Grace. I've a honey cake here. I made it Friggsday, same as every week, before I remembered. I don't know what to do with it."
? : "Your Grace! Flour on my hands, or I'd take my cap off. What'll it be?"
> [grief] Half for him, half for a friend. That was the order. -> half29 {spirits:3}
> [pre] How is the bread, this week? -> bread
> [pre] What does the town say of me? Plainly. -> plainly
> [pre,d>=22] Have you taken in one of the children? -> child
> Good day to you. -> end
= bread
? f:realm_hungry : "Short, Your Grace. I'm baking with barley and sweepings. I give the full weight. I'd sooner close than cheat. But there's a queue at five, and it's not a singing queue."
? : "Honest weight, risen proper. You held up a short loaf in court, first day, I heard. Every baker in town weighed his dough that night. Me included, and mine's never been short."
> (kind) Send the bill for the queue's bread to the keep. Quietly. -> bill {commons:1} +tk_baker_bill
> (fair) Keep giving full weight. I will see to the flour. -> end
= bill
? : He wipes his hands, slowly. "I'll not send a bill, Your Grace. But I'll remember you offered. That goes further than coin, on this row."
> -> end
= plainly
? hi : "Plainly? They like you. They say it quiet, like a thing that might be took back if it's said loud. You came down the hill, and you paid for your pie."
? lo : "Plainly? They're tired, and you're the one in the big house. It's not fair. It's just how a town works. Come down more. Hard to stay cross with a man who's stood in your shop."
? : "Plainly? They've not decided. You've a good start. The pie helped. Don't laugh, Your Grace. I've seen reigns turn on less."
> (wry) Then I owe the kingdom to a pie. -> pie {spirits:2}
> Thank you for the plain answer. -> end
= pie
? : "It was a good pie," says the baker, seriously. "It wasn't mine. Garth's. I'll not pretend it was. But it was a good pie."
> -> end
= child
? : "A girl. Six. She gets up at three with me, without being asked, and stands by the oven. Says nothing. I gave her a bit of dough to shape." // "She made a little loaf, Your Grace. Then she asked whose it was. I said, yours. She didn't believe me. She's had it under her pillow two days."
> (kind) Tell her the king says it is hers. By royal writ, if she wants one. -> writ {spirits:4} +tk_baker_writ
= writ
? : "I'll tell her." He clears his throat. "She'll want it written, mind. They want everything written, those children. I'll get the letter-writer to do it up large."
> -> end
= half29
? : He cuts it in two, exactly, as a man does who has done it every week. He wraps one half and puts it in your hand. // "I always knew who the friend was, Your Grace," says the baker. "He never said. He didn't need to. He bought it like a man buying something for his family."
> -> end
`);

Talk.grow('the widow', `
= start
? d>=26 : "Your Grace. I have been rehearsing what I would say to you for three weeks. I find I only want to say good morning."
? f:wat_home : "Your Grace. You sent my boy home. I'd a speech ready for the other thing. I never made one for this."
? : "Your Grace." She stands very straight. She has had a great deal of practice at standing.
> [!f:wat_home,d<=25] Tell me about your son. -> son
> [f:wat_home] How is he? -> home
> [d>=26] Good morning, Mistress Thorne. -> morning {spirits:3}
> (kind) Is there anything you need? Not as a petitioner. -> need
> I will not keep you. -> end
= son
? : "Wat. Nineteen. Named for nobody, it was his father's name. He was took at the hiring fair by a serjeant who said the law allowed it. It did not. I have had it read to me." // "I don't ask you to break the Host for one boy. I ask you to know his name. So that if a thing happens, it happens to somebody."
> (kind) Wat Thorne. I have it. I will not lose it. -> haveit {commons:1} +tk_widow_name
> (soldierly) He will have a good serjeant. That I can promise. -> serjeant
= haveit
? : She nods, once. It is not thanks. It is the settling of an account she did not expect to see settled. "Then I'll stand in your hall tomorrow all the same. But I'll stand easier."
> -> end
= serjeant
? : "A serjeant took him," says Agnes Thorne. "You'll forgive me if I don't find them a comfort." But she has heard you, and you can see her put it by, to look at later.
> -> end
= home
? : "Eating. Sleeping till noon. Under my feet." Her voice is entirely steady and her hands are not. "He's mended the roof. He talks about the men he left. He wants to go back, when it's lawful. I've said we'll see." // "I'll let him. That's the worst of it. You gave him back, and he's the kind you'd have to give back twice."
> (kind) When he comes, he will come by his own choice. That is the difference. -> end {spirits:3}
= need
? : "No, Your Grace." A pause. "The step at the well's broke. It's caught three of us. It's not a thing to tell a king."
> (kind) It is exactly the thing to tell a king. It will be mended. -> step {commons:1} +tk_widow_step
> I will mention it to the reeve. -> end
= step
? : For the first time she almost smiles. "They'll say I've the king's ear. I'll tell them I'd only his ankle, and it was nearly broke on the same step."
> -> end {spirits:2}
= morning
? : "Good morning, Your Grace." She says it like a woman trying on a coat she had put away. It fits. "It IS one. I'd forgot they came in that kind."
> -> end
`);

Talk.grow('a child', `
= start
? grief : "My mam says not to ask you about the man with the keys." She looks at you. She is going to ask.
? : "Are you the real king? Prove it."
> [grief] You may ask. -> ask29
> [pre] (wry) How would you like it proved? -> prove
> [pre] (kind) I am. Who are you? -> who
> Off you go. -> end
= prove
? : A long, professional silence. "Do a law."
> (wry) Very well. It is the law that this child shall have a honey cake on Friggsday. -> law {spirits:3,commons:1} +tk_child_law
> (fair) A law has to be fair to everybody. What should it say? -> fairlaw
= law
? : The mouth falls open. "...That's a GOOD law." She is already running. "MAM. MAM, THE KING DID A LAW ABOUT ME."
> -> end
= fairlaw
? : She thinks, scowling. "Nobody's allowed to take your things and count them. And everybody gets cake." A pause. "The first one's more important. But do both."
> (kind) Both. You would make a good chancellor. -> end {spirits:3}
= who
? : "I'm {me}. I'm seven. Nearly. I've got a tooth out, look. And I know a girl from the carts and she can read, and she's teaching me the letter T."
> (kind) T is a good letter. It is the first one in "Tam". -> end {spirits:2}
= ask29
? : "Is he in the ground or in heaven? Because he did a trick with a key, it went in his ear and came out his sleeve. And I thought if he's in heaven he could show them." // She waits. She has asked a real question and wants a real answer.
> (kind) Both, I think. And I am sure he is showing them. -> both29 {spirits:4}
> (fair) I do not know. But I know nobody else can do the trick. -> know29 {spirits:3}
= both29
? : She nods, satisfied. "Good. They'll like it." And then, because she is seven: "You can be sad if you want. I won't tell."
> -> end
= know29
? : "I'm going to learn it," she says. "I've got a key. It's only the hen-house. But it'll come out of my sleeve, in the end."
> -> end
`);

Talk.treeFor(c => c.job === 'baker', 'the baker');
Talk.treeFor(c => c.job === 'widow' && c.last === 'Thorne' || c.name === 'Agnes Thorne', 'the widow');
Talk.treeFor(c => c.age === 'child' && c.fem && (c.home === 'bakery' || c.home === 'w3' || c.home === 'b1'), 'a child');
