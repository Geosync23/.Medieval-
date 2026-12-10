'use strict';
/* More people to sit down with: the council, the chapel, the physician, the wardrobe, the fool, the serjeant, the
 * smith, the innkeeper and the weaver at the gate.  Format as in talk_trees.js.  None of this moves the story:
 * the answers colour a day and are remembered, no more. */

Talk.grow('Lord Aldous Finch', `
= start
? grief : Lord Finch has the roll of the dead before him, and a pen he is not using. "Your Grace. I am looking for a form of words. There is, for once, no precedent."
? d>=15 : "Your Grace. You find me drafting. A war requires a surprising quantity of commas."
? : "Your Grace. I am at your disposal, and, I fear, at some length."
> [grief] What form of words? -> form
> [pre] Tell me about the forty years of peace. -> peace
> [pre,d>=16] Why did you offer me the seal? -> seal
> Do you never tire of precedent, my lord? -> precedent
> I will leave you to your commas. -> end
= peace
? : "I drafted it at thirty. I had brown hair and an opinion of myself." He turns his crooked chain a quarter round. // "It was not a clever treaty. It was a dull one. Everybody got something small, and nobody got anything worth a war. That is the whole art." // "I am told it made me a great man. It made me a careful one. They are easily confused, from outside."
> (kind) It gave two generations a quiet life. That is greatness enough. -> quiet {spirits:2}
> (shrewd) And where was it weak? -> weak
= quiet
? : "It gave them a quiet life, and me a reputation for wisdom that I have never dared to test." A dry smile. // "You are testing it for me, Your Grace. I find, to my surprise, that I am grateful. One ought to know, before the end, whether one was wise or merely unopposed."
> -> end
= weak
? d>=15 : "The Fen March. We promised to defend it and never said with what. I let 'sufficient' stand, in clause nine. I was tired, and it was late, and Drossen's man was agreeable." // He looks at his hands. "A nine-year-old found it. I have thanked her. It was not easy."
? : "Every treaty is weak where somebody was tired. I shall not say where I was tired, Your Grace. With luck it will never matter."
> -> end
= seal
? : "Because the peace ended on my watch, and a chancellor who has outlived his own treaty ought to offer to go." // He lays one finger on the seal. "You gave it back. You said you wanted the man who had made you say it three times." // "Do you know what that is, to a man of seventy? To be told his obstinacy was of use?"
> (kind) I meant it. I need someone who will tell me no. -> no {spirits:3} +tk_finch_no
> (wry) You were right for six days. I only needed the seventh. -> seventh
= no
? : "Then you shall have it, Your Grace, whenever it is warranted, and at the proper length." He is sitting a little straighter. "No. There. That was practice. I find it comes quite easily."
> -> end
= seventh
? : "The seventh is always the king's." He inclines his head. "A chancellor's office is to see that there are six honest days before it. I shall put that in my memoirs. I shall attribute it to myself."
> -> end
= precedent
? : "Tire of it? Your Grace, precedent is merely the dead being consulted. They are the majority. It seems only courteous." A pause. // "Though I notice that you ask the living first. It is irregular. I have begun a note on it, for whoever has this chair next."
> (wry) And what does the note say? -> note
> I shall leave you to it. -> end
= note
? : "'He asked the petitioners what they had eaten. Results: good. Recommend.'" He blots it. "There. You are a precedent, Your Grace. I am sorry. It happens to the best of us."
> -> end {spirits:2}
= form
? grief : "For a servant's name on a roll of soldiers. The law says 'men under arms'. He was under a ledger." The pen turns. "I could write 'attached to the Host'. It is true. It is also a clerk's lie." // "I am seventy, Your Grace. I have made a great many clerk's lies stand up. I should like not to make this one."
> (fair) Write what he did. 'He kept the standard from the ground.' -> did {spirits:2}
> (kind) Write his office. He was proud of it. 'The King's Chamberlain.' -> office
= did
? grief : He writes it, slowly, in his own hand: nine words, no commas. He looks at them for some time. "It needs no drafting," says Lord Finch. // "I had not known that I could write a sentence that needed none. Forty years. He has taught me that as well."
> -> end
= office
? grief : "'Ambrose Thistlewood, the King's Chamberlain.' Above the line of knights." He writes it. // "They will say it is out of order. I shall say: it is the order. I have had it sealed. It is the last thing I shall seal, I think, and the best."
> -> end
`);

Talk.grow('Ser Humphrey Gault', `
= start
? grief : Ser Humphrey has two ledgers open: his own, and a green one. "Your Grace. I am auditing a dead man. It is customary. I find I resent the custom."
? d>=23 : "Your Grace. If it is about the House, the answer is that it is paid for. If it is about anything else, the answer is no."
? : "Your Grace. Before you speak: no. Now. What was it?"
> [grief] What do you find in his books? -> books
> [pre] Why are you always 'no', Ser Humphrey? -> why
> [pre,d>=9] The forty-one children. Pell's entry. -> pell
> [pre,d>=23] Tell me about your House. -> house
> Nothing. I only came to see how the treasury stands. -> stands
= why
? : "Because somebody must be, and it is restful to have the matter settled." He squares a paper. "A treasurer who says yes is a courtier. // "A treasurer who says no and is overruled is a record. I am a record, Your Grace. When this is all over, somebody will be able to see exactly what it cost and that I said so."
> (wry) And when you are right? -> right
> (fair) It is a hard office, to be the one who knows the price. -> price {spirits:2}
= right
? : "I am always right about the figure. I am sometimes wrong about whether the figure matters." It costs him something to say it. "I am attempting to keep a column for that. It is not going well. There is no unit."
> -> end
= price
? : "It is." He does not look up. "My father was a spendthrift. We lost the manor when I was eleven. I learned to count the week after. I have not stopped." A pause. "I do not usually say that. Kindly do not enter it."
> -> end
= pell
? : "Eleven crowns a head. Forty-one heads. Entered as 'sundries' across six years, in amounts small enough that I should not look." His jaw works. "I did look. I thought he was stealing. I had the warrant drawn." // "And then the sum came out to a number that was not money. It was children. I have been a treasurer thirty years and I had never had a total stand up and look at me."
> (kind) What did you do with the warrant? -> warrant
> (shrewd) He hid it from you because he knew you would say no. -> wouldno
= warrant
? : "Burned it. Unentered. It is the only irregularity in my books." He looks almost defiant. // "And I have paid him the forty-one back out of my own purse, so that the Crown's account is whole and his is not out of pocket. Nobody is to know. You are nobody, for this purpose."
> -> end {spirits:2} +tk_gault_warrant
= wouldno
? : "He did." A long silence. "And I should have. That is what I cannot get past, Your Grace. I should have said no, and I should have been correct, and forty-one children would be numbers yet." // He closes the book. "I have had to consider what 'correct' is for."
> -> end
= house
? : "Twelve beds and a schoolroom, in the old wool store on the quay. Endowed at forty crowns a year, from my own column." // He recites it like an inventory. "The children voted to call it Gault's House. I asked for 'the Foundation'. I was outnumbered." // "A girl of six has given me a drawing. It is of me. I have a very large head and I am holding a bean. I am told that it is a compliment."
> (kind) It is. Hang it in the treasury. -> hang {spirits:3}
> (wry) What will it cost you, in the end? -> cost
= hang
? : "In the TREASURY?" He considers the wall behind him, where there has only ever been a tally board. "...It would have to be framed. I should have to buy a frame." A terrible struggle. "Yes. Very well. A plain one."
> -> end
= cost
? : "Everything I had put by. I have the figure." He does not give it. "I find that I do not mind, Your Grace. That is the alarming part. // "I have looked for the regret in every column. It is simply not there. I can only suppose it was never an asset."
> -> end
= stands
? f:realm_rich : "It stands well. I say so quietly. If you repeat it, I shall deny it and produce figures."
? f:realm_poor : "It stands on one leg. I have costed the other leg. We cannot afford it."
? : "It stands. I shall tell you the day that it does not, and you will wish I had been wrong."
> -> end
= books
? grief : "Twenty years, to the farthing. Bread, boots, wages, widows. A column headed 'Needed and not asked for' that I do not understand and that is never empty." He turns a green page with one finger. // "And one false entry. Harkness. A mule, entered as 'lost', which he afterwards plainly fed for eleven years at his own charge. He could not bear to write that he had kept it."
> (kind) What will you do about the false entry? -> initial
> (wry) So he was human. -> human
= initial
? grief : "I have initialled it. 'Seen. H.G.' It is how one auditor tells another that a thing is understood and need not be mended." He closes the book very gently. // "I said no to that man every week for six months. He thanked me each time, and found another way. I should like him to know that I checked his sums, and they were right."
> -> end {spirits:2}
= human
? grief : "He was a quartermaster who lied in his own books to save a mule's feelings." Ser Humphrey takes off his spectacles. // "I have never met a better argument for the species. Excuse me, Your Grace. I have a column to finish."
> -> end
`);

Talk.grow('Lady Sabine Crowe', `
= start
? grief : Lady Crowe is writing, in a small square hand that is not her own. She does not stop. "Your Grace. Sit, if you like. I am telling Drossen a number of things."
? d>=18 : "Your Grace." Her right hand is bare. She sees you see it, and lets you. "Ask."
? : "Your Grace. You have a question. You have had it since breakfast; you turn your ring when you are carrying one."
> [grief] What are you telling them? -> telling
> [pre,d>=18] The glove. -> glove
> [pre] How do you know what you know? -> how
> [pre] What does the town truly think of me? -> town
> I will not interrupt. -> end
= how
? : "I watch what people burn, whom they stop talking to, and who has begun to pay a debt early." She seals something without looking. // "And I listen to servants. Not for gossip. They know which doors were shut that are usually open. A castle is a set of habits. I notice when one breaks."
> (shrewd) And what habit has broken lately? -> broken
> (wry) Remind me never to pay a debt early. -> debt
= broken
? d<=12 : "The Queen has begun locking the nursery at night. Since the envoy came. She has told no one. I tell you only because you would wish to know that she is ahead of all of us."
? d13-24 : "A habit in the chapel. I shall not say more until I can say all of it. I would ask you not to guess, Your Grace. You guess well, and it would show in your face."
? : "At present? Ser Humphrey Gault has smiled twice in a week. I have set a watch on it."
> -> end
= debt
? : "You pay everything on the day, Your Grace. It is the most suspicious thing about you. I spent your first month looking for what it concealed." // The corner of her mouth moves. "Nothing. I have rarely been so disconcerted."
> -> end {spirits:2}
= town
? hi : "They like you. Worse, they have begun to trust you, which means they will be hurt if you fail and not merely angry. I should spend that carefully."
? lo : "They are disappointed. It is better than hatred, because it means they had hopes. I should go down the hill, plainly dressed, and be seen to listen."
? : "They are watching. Underwall has had three kings in ten years. It has learned not to give its heart before the second winter."
> -> end
= glove
? : "Number 212. The first Tally House, at Vane. I was seven." She turns the hand over on the table; the mark is pale and exact, three strokes and a bar. // "They were not cruel. I want you to understand that, because you will be fighting them, and you should know what you are fighting. They were orderly. I was fed, taught and entered." // "I was eleven before anyone used my name. It was a laundress. She had it from a list she was not supposed to have read."
> (kind) What was it like, to hear it? -> name
> (soldierly) How did you come out? -> out
= name
? : "Like being handed something I had dropped four years before, by a stranger, in a street." She draws the hand back. // "I have spent my life since learning what people call each other when nobody is listening. I had thought it was ambition. I believe now that I was only making sure of it."
> -> end {spirits:2} +tk_crowe_name
= out
? : "A wool-factor from Harrowmark paid my price. Forty crowns; I was a good clerk. He told his wife he had bought a ledger-hand. She took one look and put me at the table with her daughters." // A breath. "He never told me why. I think he had seen the dormitory, and could not un-see it. People are redeemed by very small accidents, Your Grace. I do not despise them."
> -> end
= telling
? grief : "That the King's Chamberlain is alive, and has the stores in hand, and that the Host is provisioned for a winter." The pen does not falter. // "Osric's marshals will plan against a quartermaster who cannot make a mistake. They will be cautious for a month. A month is what we need." // "He would have approved the use. He would have asked only that I enter it somewhere as a falsehood. I have. In a book that I shall burn."
> (kind) That is a hard letter to write. -> hard
> (shrewd) And when they learn the truth? -> truth
= hard
? grief : "It is the easiest I ever wrote." Now she does stop. "For the length of a page he is alive and counting things. I have written it four times. The fourth was not strictly necessary."
> -> end {spirits:2}
= truth
? grief : "Then they will know that he was worth lying about. I can think of worse epitaphs, from an enemy." She sands the page. // "He put his own name first on my list of suspects. Did you know? To be fair. I have worked among liars for thirty years, Your Grace. I had no file for him. I have had to open one. It is very short."
> -> end
`);

Talk.grow('Father Anselm', `
= start
? grief : Father Anselm is trimming the candle by the founder's tomb. There are two there now. "Your Grace. I did not think you would wish to speak with me. I should not, in your place."
? d>=25 : He rises when you come in, and does not quite meet your eye. "Your Grace. The chapel is yours. It always was. I only keep it, by your leave."
? : "Your Grace. Come in out of the wind. You need not pray; the room does not insist."
> [grief] I came to see how you do. -> how29
> [pre,d>=25] Tell me about Lise. -> lise
> [pre,d>=25] Why did you not come to me? -> why
> [d<=24] What does a priest learn, in a parish? -> learn
> [d<=24] Pray with me a moment, Father. -> pray
> I will sit a while. -> sit
= learn
? : "That everybody is frightened of something, and that it is rarely what they confess." He smiles. "The cook is afraid of being unneeded. Ser Bryn, of outliving the people he trained. // "The little page Wilf, of being seen to be clever. I do not tell them that I know. I only arrange, now and then, for the thing not to happen."
> (kind) And what are you afraid of, Father? -> afraid
> (wry) And the king? What does he fear? -> king
= afraid
? : A pause that is a little too long. "Of being asked for more than kindness, Your Grace, and finding that kindness was all I had." He looks at his hands. "It is a common fear in my trade. I expect it is nothing."
> -> end
= king
? : "That he is a soldier in a king's chair, and that one day the chair will notice." Father Anselm says it very gently. // "It will not, Your Grace. I have buried two kings. Neither of them ever once wondered whether he was fit. It is the wondering that makes the difference."
> -> end {spirits:3}
= pray
? : He says a short prayer: for the house, for the town, for travellers, for prisoners. At 'prisoners' his voice thins, for a word, and recovers. // "Amen. There. It does not mend anything, Your Grace. It only reminds us what is on the list."
> -> end {spirits:2}
= sit
? grief : You sit. He goes on trimming candles. After a time he says, not turning: "He used to sit there. That bench. // "He said it was the only room in the castle where nobody could reasonably ask him how many of anything there were."
? : You sit. He goes on with his work and says nothing at all, which is a gift he has. When you rise, some time later, you find the day has become a size you can carry.
> -> end {spirits:2}
= lise
? : "My sister's daughter. She is nineteen. She was taken at six, 'for schooling'. Number 1,140." He says the number as a man touches a bruise. // "They let her write to me. Twice a year, and then, when I had been useful, four times. She writes a neat hand. She tells me what she had for dinner. It is the only way I know she is alive." // "They never threatened her, Your Grace. They only let me understand that the letters were a privilege."
> (kind) I have asked for her by name, at the Gate. She will be found. -> found {spirits:2} +tk_anselm_lise
> (soldierly) That is how they do it. They make a kindness into a leash. -> leash
= found
? : He sits down on the altar step, quite suddenly, like a man whose knees have been waiting for permission. "By name," he says. // "Not the number." He puts his face in his hands. "I did not ask. I had no right to ask. You should know that I had not asked."
> -> end
= leash
? : "Yes." He looks up at last. "And I let it be one. I told myself that hymn numbers hurt nobody. That I was only being kind to one girl." // A long breath. "It is the worst thing I know about kindness, Your Grace. It will do anything, if it is frightened enough, and still feel like itself."
> -> end
= why
? : "Because you would have had to choose between your children and my niece, and I could not ask that of a father." He shakes his head. // "No. That is the handsome reason. The true one is smaller. I was ashamed. I have heard forty years of confessions, and I did not know how to make one."
> (kind) You have made it now. -> made
> (fair) The stone came down under my children's floor, Father. -> floor
= made
? : "To the man I wronged, who then spoke for me. Master Thistlewood asked you to hear all of it." His voice is not steady. // "I deceived him for a month, over a candle count, and he used his last word on the matter to ask for mercy. I do not know what one does with that. I shall be finding out for the rest of my life."
> -> end
= floor
? : "I know it." He does not flinch. "I shall know it at every office, in the place in the psalm where one stops for breath. I do not ask you to forget it. // "I ask you to let me go on knowing it, here, where I can be of some use. It is more than I have a right to. It is what you have given."
> -> end
= how29
? grief : "I say his name at every office. I light his candle from the founder's. Brother Benet has added it to the rule." He sets down the snuffer. // "And I set the board, each evening, as Lady Crowe dictates; and each number I put up is a lie told to the men who hold my niece. I find it the nearest thing to penance that has ever done anybody any good."
> (kind) He forgave you, Father. Before he asked me to. -> forgave
> (fair) Go on being of use. It is all any of us has. -> use
= forgave
? grief : "I know. That is the weight of it." A long silence. "I shall say the prayers for him on the meadow. Brother Luke will stand by, in case I cannot finish. // "I mean to finish. It is the one thing I can still do for him properly, and he did like a thing done properly."
> -> end {spirits:2}
= use
? grief : "'Of use.' That was his whole creed, I think. He would not have called it one." Father Anselm almost smiles. // "Then I shall be of use, Your Grace. It is a smaller thing than being good. I have come to believe it is also a truer one."
> -> end
`);

Talk.grow('Master Lorcan Reed', `
= start
? grief : Master Reed's coat is buttoned correctly, which in him is a bad sign. "Your Grace. Are you sleeping? No. Nobody is. Sit down."
? : "Your Grace. Put out your tongue. No? Then I shall diagnose from a distance. You are tired. What else?"
> [grief] Could anything have been done? -> done
> [pre] Why did you come to Harrowmark? -> came
> [pre] Mistress Voss says it is the wells. -> wells
> [pre,d>=3] The night of the fever. -> fever
> How am I, as a patient? -> patient
> Nothing else. -> end
= came
? : "I trained at three universities and was thought promising at two." He measures something into a glass. // "I had a patron, a duke, with a cough. I told him it was the lung, and that he should set his affairs in order. He dismissed me and engaged a man who said it was the air. He was dead by Lent." // "I came here for a court too small to have flatterers. I was wrong about that. But they are only small flatterers."
> (wry) I shall try to take bad news better than your duke. -> news {spirits:2}
> (kind) You told him the truth. That was the physic he needed. -> truthp
= news
? : "You already do, Your Grace. It is quite the most alarming thing about you. I tell you that you are tired, and you say 'yes'. I have no professional response prepared."
> -> end
= truthp
? : "It was. He did not take it." A shrug that is not as light as he means. "A physician can only write the prescription. I have had to learn that every year since. I do not improve at it."
> -> end
= wells
? d>=8 : "It IS the wells." He says it as a man pays a debt. "I have twenty years of Latin that says it is the air, and she has twenty years of watching who sickens. // "Her bandages mend clean. Mine did not. I went to her door and asked what else I had been wrong about." // "She gave me three items. She said I could only swallow so much at a sitting. I have never been so accurately dosed."
? : "Mistress Voss is a bath-keeper of great energy and no learning." He frowns. "...I have begun to boil my own water. I do not know why. You will oblige me by not mentioning it to her."
> -> end
= fever
? : "I had done all I knew by midnight. After that one only sits." He does up a button and undoes it. "The Queen held the child. // "The chamberlain was on the bench outside, and each time I opened the door he looked up, and each time I shook my head he wrote something down. // "I asked him afterwards what. The time. Only the time. So that somebody should have been keeping it." // "It broke at four. I have not told you this, Your Grace: I did not think that it would."
> (kind) You stayed. That is what I shall remember. -> stayed {spirits:2}
> (soldierly) You were right not to tell me, that night. -> right2
= stayed
? : "It is all a physician has, at the end. The herb, or the luck, does the mending. We do the staying." He clears his throat. // "I buttoned my coat wrong three times afterwards. The Queen saw. She has never mentioned it. I should go through fire for that woman."
> -> end
= right2
? : "You had forty miles to ride and a moor to cross. I judged you needed hope more than information." A level look. "I should make the same judgment again. I thought you ought to know that I make them."
> -> end
= patient
? tired : "Badly. You sleep four hours and call it six. You will not be told. Bed, Your Grace, by nine, for three nights. I shall know. I have a spy in the wardrobe."
? starved : "You have not eaten. I can hear it from here. I am not treating anything else until there is a bowl in front of you."
? : "Tolerably. You take advice, you walk daily and you have a wife who notices things. I have had easier patients, but never a king who was one."
> -> end
= done
? grief : "No." He answers at once; he has been asked already, by himself, a great many times. "It was instant, Your Grace. I examined him. // "I have said 'nothing could have been done' at a hundred bedsides and it has never been a comfort to anybody. I am sorry. It is all I have." // "I will tell you what could be done, and was. He had forty blankets more on the wagons than I asked for. // "Eleven men are alive this morning who would have died of the cold on the road. I have their names. He rounded up."
> (kind) Give me the eleven names. -> eleven {spirits:2}
> (fair) Then he is still saving them. -> still
= eleven
? grief : He has them written already, on the back of a prescription, in a hand much neater than his own usually is. // "I thought you might ask. I thought that somebody ought to be able to say them, at the Honours, among the dead: the ones who are not there. He would want the column to show both sides."
> -> end
= still
? grief : "He is. And will be, as long as somebody loads a wagon the way he taught the page to." Master Reed looks at his own hands. // "I cure them one at a time, Your Grace, with luck. He did it by the hundred, with a pencil. I never once told him he was the better physician. I had rather assumed there would be time."
> -> end
`);

Talk.grow('Alys Fenn', `
= start
? grief : Alys Fenn is brushing a black coat that is already clean. "Your Grace. Stand still. No. I have nothing to do to you. Only stand a minute, so that I have something to look at that is where it should be."
? : "Your Grace. Hold your arms out. I am not measuring. I only like to see how it hangs."
> [grief] How are you, Alys? -> how
> [pre] How long have you kept the wardrobe? -> long
> What do the clothes tell you about me? -> tell
> [pre] What do they say below stairs? -> below
> That will do, Alys. -> end
= long
? : "Twenty-two years. I came at fourteen, to carry water for your mother's bath." She turns back a cuff. // "Your father had forty coats. He never knew my name. He called me 'girl' until I was thirty, and then he called me 'you'." // "The first morning, you asked it. You got it wrong. You said 'Alice'. And then you came back from the door and asked again."
> (kind) I should have had it right the first time. -> right
> (wry) I am told I was very poorly dressed, before you. -> poorly
= right
? : "No. It was better the way it was." Quite matter-of-fact. "Anyone can get a name right. It was the coming back. I have dressed four of this family, Your Grace. Nobody ever came back from a door."
> -> end {spirits:2}
= poorly
? : "You had one thing on backwards and a soldier's knot in your points." The corner of her mouth. // "Master Thistlewood said, 'He has been dressed by sergeants for twenty years. Be patient.' I have been patient. You are much improved. You now get one thing wrong, and it is always a different thing."
> -> end {spirits:2}
= tell
? dirty : "Today? That you have been somewhere you would sooner not describe, and that it was worth it. The second part is in how you are standing."
? tired : "That you did not sleep, that you will say you did, and that the collar is on the wrong hole because your hands were thinking of something else."
? o:plain : "The plain coat says that you would rather be told the truth than be bowed to. The town reads it at forty paces. It is the cleverest thing in the press, and you think you wear it because it is comfortable."
? : "Mud at the hem is the town. Ink at the cuff is court. A thread pulled at the shoulder is the Prince, climbing. I could write your day out from the laundry basket. I should not need to change much."
> -> end
= below
? hi : "That you say thank you for the water. I know it is a small thing. Below stairs is made of small things, Your Grace. We do not see the large ones; we only clean up after them."
? lo : "They are quiet. A staff hall that is quiet is thinking. I should eat in the hall tonight, in the plain coat, and ask somebody's mother's name."
? : "That you will do. From the staff hall that is very high. We said less of your father, and we said it more quietly."
> -> end
= how
? grief : "I laid out the plain coat this morning. He always said the plain one, after a bad night. I stood with it over my arm and thought, I must go and ask him. I had my hand on the door." She goes on brushing. // "Twenty-two years I have known what you needed before you did, Your Grace. It was him who told me. Half of it. // "He would stop at my door and say, 'The blue, I think, Alys. He has a hard morning.' I never knew how much of my cleverness was his."
> (kind) It was yours. He only knew that you would hear it. -> yours {spirits:2}
> (fair) Then I must tell you myself, now. I shall be bad at it. -> myself
= yours
? grief : "That is what he would have said." She folds the coat, exactly, in three. "I got your collar right the first time today. // "I wish I had not. He used to say, 'Your best yet, Alys, and his.' I should like to hear it once more, got slightly wrong."
> -> end
= myself
? grief : "You will be dreadful at it." She says it with enormous kindness. "You will say 'the grey one' when there are four. I shall learn you. // "I learned your father, and he never said a word." She hands you the coat. "Arms out, Your Grace. We shall begin with this."
> -> end {spirits:2}
`);

Talk.grow('Pip', `
= start
? grief : The fool is sitting on the dais step with his cap in his lap. The bells are muffled in his fist. "Nuncle. I've nothing. Sit down anyway."
? : "Nuncle! A question for a question. I'll go first: what has a crown, no rest, and a hundred people telling it lies? Don't answer. It's rude to guess one's self."
> [grief] No jest today, Pip? -> none
> [pre] Why did you become a fool? -> why
> [pre] Tell me the truth, then. All of it. -> truth
> [pre] Make me laugh. -> laugh
> Another time. -> end
= why
? : "I didn't become. I was issued." He jingles. "My father was fool to your grandfather; his father to the king before. We've the cap in the family the way some have gout." // "I wanted to be a clerk. Truly. Neat columns, a high stool. My father said, 'A clerk tells the king what things cost. A fool tells him what they're WORTH. One of us eats at the high table.'"
> (kind) Do you regret the high stool? -> regret
> (wry) He was right about the table. -> table
= regret
? : "Some mornings." He turns a bell between finger and thumb. "Then I watch Ser Humphrey try to tell you a hard thing, and it takes him a week and three ledgers. // "And I think: I could have said that at breakfast, standing on my head, and been thanked. No. I've the better trade. It only pays worse."
> -> end {spirits:2}
= table
? : "He was. Though he died of it. A fool who's truly listened to doesn't last, nuncle. Your grandfather had him whipped for a joke about the wool tax that was, I'm sorry to say, entirely accurate." // A shrug. "You don't whip. It's taken all the edge off my work. I've had to become subtle. It's exhausting."
> -> end
= truth
? hi : "All of it? You're doing well and you don't believe it, and you check the faces at dinner to see if it's still so. Stop checking. It makes the faces nervous."
? lo : "They're cross with you, nuncle, and the ones round you are saying it's nothing. It's not nothing. It's not a rope yet, either. // "Go down the hill and be seen to listen. You're good at that. It's your only trick, but it's a good one."
? : "You sit that throne like a man waiting for a horse. Everybody says so. What they don't say is that they've begun to like it. A king who looks ready to get up and DO something. It's a novelty."
> (wry) And what does the fool advise? -> advise
> That is enough truth for one day. -> end
= advise
? : "Eat. Sleep. Listen to the Queen. Never trust a man who agrees with you before you've finished the sentence." He counts on his fingers. // "And keep that quartermaster by you. He's the only other man at court who tells you the truth, and he does it with FIGURES. I can't compete with figures."
> -> end {spirits:2}
= laugh
? : "A king walks into his own great hall." He waits. "No, that's all of it. A soldier. In a king's hat. In a hall. With a chancellor who says 'precedent', a treasurer who says 'no' and a goose in the cells." // He spreads his hands. "I don't write this, nuncle. I only stand next to it and point."
> (wry) It is rather funny, put like that. -> funny {spirits:3}
> I see nothing amusing in it. -> stern
= funny
? : "It is. It's the best joke in Harrowmark, and it's kind, which the best ones never are." He bows; the bells go. // "You're in on it, nuncle. That's the whole difference between a good king and the other sort. The other sort never find out they're funny."
> -> end
= stern
? : "No?" He peers at you. "Then I've told it badly, or you're tired. I'll assume the first. It's better for my trade." A softer jingle. "Go and sleep. It'll be funny in the morning. It always is."
> -> end
= none
? grief : "I had one. Three days ago. A good one, about a chamberlain who counted the spoons." He opens his hand; the bells make a small dead sound. // "I was saving it for the feast after. I can't tell it now. It needs him at the table, pretending not to mind."
> (kind) Tell it to me. As it would have gone. -> tellit
> (fair) Then keep it, Pip. Some are only for one person. -> keepit
= tellit
? grief : He tells it. It is about a man who counts the spoons every night for twenty years and never finds one missing, and why he goes on counting. It is not funny. It is the best thing you have ever heard him do. // "He'd have laughed," says Pip. "He laughed at the bad ones. That's how you know a kind man. Anybody laughs at the good ones."
> -> end {spirits:3} +tk_pip_spoons
= keepit
? grief : "Aye." He puts the cap on. The bells are quiet. "I'll have one for you, nuncle. After. I promised him that, the night before: 'a good one, after.' I mean to keep it. It's only that after's taking its time."
> -> end
`);

Talk.grow('Serjeant Hob Carter', `
= start
? grief : The serjeant is going down a row of cloaks on hooks, straightening each. "Your Grace. I'm counting. It's the wrong number. It'll be the wrong number a good while."
? : "Your Grace. Garrison's present. What can a serjeant do for a king?"
> [grief] How are the men? -> men29
> [pre] What makes a good serjeant? -> good
> [pre] Tell me about the men. Truly. -> men
> [pre,d>=15] Will they march? -> march
> Carry on, Serjeant. -> end
= good
? : "Remembering what it's like not to know." He scratches his jaw. "A captain's forgot. He knows where the enemy is and what the plan's for. // "The lad at the end of the line knows his feet hurt and somebody's shouting. I'm the one stood between. I turn the plan into feet." // "And you've to like them. You can't let on. But they know."
> (soldierly) I had a serjeant like you, abroad. He kept me alive. -> abroad {host:1}
> (wry) And what do you turn a king into? -> king
= abroad
? : "Then he'll have told you when you were wrong." A grin. "That's the test. Did he?" He reads your face. "Aye. He did. And you listened, or you'd not be here. That's all I need to know about a man I'm to follow."
> -> end
= king
? : "Something they can see." Promptly. "They don't need you clever, Your Grace. They've the chamberlain for that. // "They need you where they can look at you and think, he's not gone. That's the whole of it. Stand where they can see you."
> -> end
= men
? hi : "They'd walk into the Harrow for you. I've not told them. A garrison that knows it's loved gets above itself."
? lo : "Sour, Your Grace. It's pay, or it's feeling forgot. Come and eat the mutton with them. They'll grumble at you to your face, and that's the cure."
? : "Twelve of mine, and a levy when it's called. One gambles, one prays, one complains, one's afraid of the dark and thinks I don't know. They're the best I've had. They've only not had to prove it."
> (kind) The one afraid of the dark. Go easy. -> dark
> -> end
= dark
? : "I've had him on the north tower stretch for a month." He catches your look. "I know. But you don't cure it by keeping him off it. // "You put him on it, and you walk past, the once, about midnight, humming. So he knows the dark's got somebody else in it." A cough. "Don't say I said. I was him, thirty years back."
> -> end {spirits:2}
= march
? : "They'll march. I knew it the night you said it. The barracks went quiet, and then somebody began cleaning his boots." He nods slowly. // "They've seen the hands on them at the gate. Three strokes and a bar. You'll not need to make a speech, Your Grace. Somebody marked children like sacks. My lads have got children."
> -> end
= men29
? grief : "They're well. They're whole, most of them. And every man jack has been to stand outside the chapel, and not gone in, and come away." He straightens another cloak. // "They don't know how to mourn a storeman. They'd know for a knight. So they're doing what he did. I've had four ask me for the stores list. Tom Hackett's counting arrows. HACKETT."
> (kind) That is the right way to mourn him. -> right
> (soldierly) He was one of yours, Serjeant. Whatever the roll said. -> ours
= right
? grief : "I think so." He looks down the row. "He looked at my boots himself, before the march. Said they'd see me home. // "I've decided I'll have them mended and mended, and never a new pair. I'll be buried in them, and I'll tell him they did."
> -> end {spirits:2}
= ours
? grief : "He's on my roll now. I put the mark myself; it's the only one I ever made that I'd like to have back." The serjeant draws a breath like a man lifting something. // "Never stood in a line, and never left one short. I'll call his name on the meadow. They'll all answer. Seven hundred men, saying 'present' for one that isn't. That's a soldier's funeral. He's earned it."
> -> end
`);

Talk.grow('the smith', `
= start
? grief : The forge is cold. The smith is sitting on the anvil block, which smiths do not do. "Your Grace. I've let it go out. First time since my father died."
? d>=6 : "Your Grace! Mind the sparks. I've not stopped in days, and I'll not stop for you; but I can talk and strike."
? : "Your Grace. Hinges, latches, shoes. That's the peace. I'm not complaining. What'll it be?"
> [grief] Why is the forge cold? -> cold
> [pre] How long has this forge stood? -> stood
> [pre,d>=6] What is it like, making blades? -> blades
> [pre] What does the Row say of me? -> row
> I only came to watch you work. -> watch
= stood
? : "Longer than the church, they say. The anvil's my great-grandfather's. See the dip? That's four of us, hitting the one place." A blow. // "I'll make it deeper. My lad'll make it deeper yet. One day it'll go right through, and they'll say the Harpers wore out an anvil. That's all the fame I want."
> (kind) That is a good sort of fame. -> fame {spirits:2}
> (wry) I shall be lucky to leave a dent in the throne. -> dent
= fame
? : "It's the only honest one. A thing you did so often it changed the iron." He nods at the dip. "You'll have one, Your Grace. It'll not be a battle. It'll be whatever you did every day without thinking."
> -> end
= dent
? : A laugh like a bellows. "You've left one already. They say you sit forward in it. The old king sat back. A chair remembers." He strikes. "Sit forward. It suits a man who's listening."
> -> end {spirits:2}
= blades
? : "I'll tell you. A hinge, you make and you forget. It holds a door forty years and never crosses your mind." Strike. // "A blade, you know where it's going. I made forty spearheads the night before the meadow, and I knew that every one was to go into somebody. Some lad from the hills with a mother." // "I made them sharp. I'd not send ours out with less. But I didn't sing. I sing at hinges."
> (soldierly) Sharp is the kindness. A blunt one does the same work slower. -> sharp
> (kind) I hope to have you back at hinges before the year is out. -> hinges {spirits:2}
= sharp
? : "That's what I told myself." He looks at the iron. "You've carried one. You'd know. I only make them. It's an easier end to be at, and I'll not pretend it isn't."
> -> end
= hinges
? : "From your mouth to God's ear." He plunges the iron; steam. "I've a gate to make for the almshouse, when there's time. A pretty one, with leaves. I've had it drawn for two years. That's what I'm saving myself for."
> -> end
= row
? hi : "That you're sound. On the Row that's the top word. We say it of an axle."
? lo : "They're not pleased, Your Grace. The Row says so with hammers. Listen. That's a cross sort of ringing. When we're content it's slower."
? : "They've not made up their minds. The Row's slow. It took us eleven years to decide about the new priest, and then he died."
> -> end
= watch
? grief : "There's nothing to watch. I've let it out." He looks at the dead coals. "Sit, if you like. It's a good place to sit when it's cold. I never knew that. I've never seen it cold."
? : "Then stand there, out of the swing." He works: heat, strike, turn, strike. It is like watching a man think with his arms. // After a while you realise that you have not thought about the kingdom for some minutes, and that he knew you would not.
> -> end {spirits:2}
= cold
? grief : "I made the nails for his box. Thirty-two. I counted them, because he would have." The smith turns one over in his fingers; he has kept it. // "And when I'd done the last, I thought, that's it. That's the last thing of this war I'll make. And I put down the hammer and I let the fire go." // "I'll light it tomorrow. For the almshouse gate. The one with leaves."
> (kind) Light it for that. He would have liked to see a gate with leaves. -> leaves {spirits:2}
> (fair) Keep the nail. -> nail
= leaves
? grief : "He'd have asked what it cost." A cracked laugh. "And then he'd have found the money somewhere I couldn't see, and said the Crown had 'allowed for it'. // "I'll put a thing in among the leaves. Small. A key. Nobody'll find it unless they're looking."
> -> end
= nail
? grief : "I mean to." He closes his fist on it. "Thirty-two went in. This is the thirty-third. I made one over. I don't know why. I think I wanted there to be one that wasn't used."
> -> end
`);

Talk.grow('the innkeeper', `
= start
? grief : The Boar's Regret is full and nearly silent. The innkeeper is wiping one cup, slowly. "Your Grace. They're drinking small ale. All of them. I've not been asked for anything else since the news."
? hooded : The innkeeper sets down a cup in front of you without being asked, and does not look at your face. "Ha'penny, stranger. The second's on the house, if you sit where you can hear."
? : "Your Grace! In the Regret! I'll have the good cups out. We've two. Sit by the fire; that's where the talk is."
> [grief] He drank here? -> stool
> [hooded] What are they saying about the king? -> saying
> [pre,!hooded] Why 'the Boar's Regret'? -> name
> [pre,!hooded] What do you hear, behind that bar? -> hear
> [pre,!hooded] How's trade? -> trade
> I'll not stop. -> end
= name
? : "My grandfather named it. There was a boar, and there was a king's brother, a long time back, and only one of them came home." // He glances at you, and remembers whose brother died of one, half a year ago. "...It's an old sign, Your Grace. I've thought of changing it. I didn't like to presume which way."
> (kind) Leave it. It is your grandfather's joke, and it is a good one. -> leave {spirits:2}
> (wry) The boar regretted nothing, as I heard it. -> wryboar
= leave
? : "Then it stays." He breathes out. "The whole town's wondered what you'd say. I'll tell them you laughed. You didn't, quite. But you nearly did, and I'll round it up."
> -> end
= wryboar
? : He stares, and then he roars. "'Regretted nothing.' I'll have that painted under! No. I'll not. But I'll tell it till I'm dead." He wipes his eyes. "A king who can joke about that. God. We'll be all right."
> -> end {spirits:3}
= hear
? hi : "That you're the first king anyone's wanted to buy a drink. They argue about what you'd have. The carters say small ale. The weavers say you've a secret taste for the Aurenne red."
? lo : "That you're not what they'd hoped. They say it quiet. When a house goes quiet about a king, Your Grace, I water nothing and I listen hard."
? : "Everything, Your Grace, and I repeat half. They're waiting on you. A town's like a new customer. It'll take a few rounds before it tells you what it really thinks."
> (shrewd) And what is the half you do not repeat? -> half
> -> end
= half
? : "Who owes whom. Who's courting where he oughtn't. Which guildsman cried into his cup about a daughter in the Fen." He polishes. // "That's not for kings. That's a landlord's seal of confession. I'll tell you this much: there's more in this town with kin across that border than have ever said so at court."
> -> end
= trade
? f:realm_rich : "Never better. They pay as they go. I've wiped the slate clean, and I stood there looking at it like a man with no debts. I didn't know what to do with my hands."
? f:realm_poor : "They nurse one cup three hours, and I let them. A man with nowhere to sit drinks worse and thinks worse. The fire's free. Tell your treasurer I said so."
? f:realm_curfew : "I shut at the bell. Your law. I sit among the stools after. It's not the money, Your Grace. It's that this is where the town comes to find out it's not alone."
? : "Fair. It's always fair. People drink when they're glad and they drink when they're sorry. I'd sooner it was the first, mind. They tip."
> -> end
= saying
? hi : "That he's sound. That he pays his own way, and listens, and rode to the moor himself for his girl." He still does not look at you. // "There's a tale he comes in here sometimes, in a hood. I say that's nonsense. I say a king's got better things to do. I say it quite loud, so the house'll leave a stranger be."
? lo : "That he's lost his way a bit. That he ought to come down the hill and hear it." A pause. // "If he did come, say, in a hood, he'd hear it fair. Nobody in my house'd lay a hand on him. They'd only say their piece. It might do him good."
? : "This and that. He's new. They're waiting. If a man wanted to hear it for himself, the settle by the fire's the place; they forget anyone's there."
> (kind) You keep a good house, landlord. -> good
> -> end
= good
? : "I keep a house where a man can be nobody for an hour." He sets a second cup down, on the house. // "There's some need it more than others. I've never asked a name of anyone in a hood. I never shall. Good health to you. Stranger."
> -> end {spirits:2}
= stool
? grief : "That one. By the fire. One small ale, two hours, and a tip as if he'd had six." Nobody is sitting on it. There is a cup on the bar in front of it, turned down. // "He never said who he was. He was 'the gentleman with the book'. He'd listen. And a week on, somebody's roof was mended, or the dole came on the day. We worked it out. We never let on." // "I've been asked to sell that stool. Four times, since. I've said it's not mine to sell."
> (kind) Keep it empty a while. Then let somebody sit there who needs listening to. -> sit2 {spirits:2}
> (fair) What did he drink to? When he drank. -> toast
= sit2
? grief : "That's it. That's what it's for." The innkeeper nods slowly. // "I'll put it about: that's the stool you sit on when you've a thing wants hearing. And whoever's on the next one has to hear it. House rule." A breath. "He'd have liked a rule."
> -> end
= toast
? grief : "'Absent friends.' Every time. I thought it was soldiers he'd lost." The innkeeper turns the cup the right way up, fills it with small ale, and sets it in front of the empty stool. // "It was, I expect. And now it's him. That's how it goes, that toast. You say it long enough, you're in it."
> -> end
`);

Talk.grow('Maren Dowe', `
= start
? grief : Maren Dowe is at a loom by lantern light. A long grey cloth is growing under her hands, and its border is names. She does not stop. "King. I am weaving for your friend. Sit, if you can be quiet."
? d>=23 : There is a child on either side of her, and she has a hand on each, as if they might otherwise be mislaid. "King. These are mine. Tib. Annot. I am telling everybody. I cannot seem to stop."
? d>=5 : She is standing by the wicket, very straight, in a shawl of her own weaving. She does not curtsey. "King. I am not begging. I am being here."
> [grief] What is in the border? -> border
> [pre,d>=23] How are they? -> found
> [pre,d5-22] Tell me about your children. -> children
> [pre,d5-22] What can I do? -> do
> [pre,d>=5] Tell me about the Tally. -> tally
> I will not disturb you. -> end
= children
? : "Tib is seven now. He was five. He has a scar on his chin from the loom-bench and he sings when he thinks he is alone. Annot is nine. // "She was seven. She can read. I taught her on the selvage marks." She says it as a lesson learned by heart, because it is. // "I say their ages every day. So that I shall know them. They will have grown, and nobody will have told me by how much."
> (kind) Tib and Annot. Seven and nine. I have them. -> have {spirits:2} +tk_maren_names
> (soldierly) Where were they taken? -> taken
= have
? : She looks at you for the first time properly. "Your quartermaster said the same. He wrote them down. Large." A breath. // "That is two of you. In Drossen nobody has said their names in two years. Here it has taken a week. I do not know yet what to do with that. I am keeping it."
> -> end
= taken
? : "From my own door. In Fenwick, in Reed Street. By two clerks and a serjeant, very polite. They gave me a receipt." She has it; it is soft as cloth with folding. // "It says 'two wards, received in good condition'. Like bales. I am a weaver. I know what a bale receipt is. I have signed a thousand."
> -> end
= do
? : "Nothing that a king can do today. I have thought about it." She is quite calm. "You cannot give them back; you have not got them. // "You cannot promise; I should not believe you. You can let me stand at your gate, so that if they come, I am not somewhere else." // "And you can not forget that I am standing here. That is harder than it sounds. People stop seeing a thing that is always there."
> (kind) I will see you every day that I pass this gate. -> see {spirits:2} +tk_maren_seen
> (fair) You may stand here as long as there is a gate. -> gate
= see
? : "Then pass often." It is almost dry. "Your old gate-man has put out a stool. I have not sat. I shall sit when I know. // "Tell him it is not that I am proud. It is that I made a bargain, with myself, and I am keeping all of it."
> -> end
= gate
? : "That is a plain answer. I can use a plain answer." She pulls the shawl tighter. // "Over there, everything is promised and written and stamped, and none of it is true. Here, a man in a wool coat says 'as long as there is a gate'. I shall hold you to exactly that, and no more."
> -> end
= tally
? : "They count. That is all it is. They count everything: grain, wool, days, children. And a thing that is counted belongs to whoever holds the book." // She holds out her right hand: three strokes and a bar, pale and exact. "This is not a punishment. It is a ledger mark. They were quite kind when they did it. They gave me a cloth to bite." // "I am not afraid of soldiers, King. I am afraid of clerks who are certain."
> (kind) There is a clerk here you need not fear. -> clerk
> (soldierly) We will break that book. -> breakit
= clerk
? d>=29 : "I know. I knew him. He wrote four hundred names, large." Her voice does not change. "I am weaving for him."
? : "The one with the green ledger. I know." A long pause. "He asked how to spell Annot. He said, 'I should not like to get her wrong.' // "I have been written down by a great many clerks. That is the first who was afraid of making a mistake about me."
> -> end
= breakit
? : "Do not break it." Sharply. "Take it. Every name is in that book beside every number. If you burn the Tally, you burn the only list of who we were. // "Bring it out whole. And then give it to somebody who will read it the other way round."
> -> end +tk_maren_book
= found
? : "They are here. That is all the answer there is." She tightens her hands on them. "Annot knew me. Tib did not, at first. I said the ages. He said, 'I'm seven.' I said, 'I know. I have been saying so every day.'" // "He sang last night. In his sleep. The same tune. They had not been able to count that out of him."
> (kind) Then they did not take what mattered. -> mattered {spirits:3}
> (fair) Will you go home, when the road is open? -> home
= mattered
? : "No." She considers it, exactly, as she would a flaw in cloth. "They took two years. Those do not come back. // "But they did not get the tune, or the reading, or his chin. I have counted what is left. It is enough to go on with. I sat on the gate-man's stool. Tell him I sat."
> -> end
= home
? : "To Reed Street. The door is green; a soldier told me it has been kept painted." She nods. "But I shall send cloth here every Michaelmas. // "A length for the weaver who lent me a loom, and a length for the gate-man. And one for the castle, with a border. So that somebody here goes on saying the names."
> -> end
= border
? grief : "Four hundred names. The ones he wrote down at Fenwick. I had them by heart from the list in your hall." The shuttle goes across. // "He turned numbers back into names. So the names will walk with him as far as the meadow. It is the only thing I know how to make that is the right size." // "I unpicked one at midnight. A child's name, spelled wrong. Nobody would have known. He would have known."
> (kind) He would have checked it, and found it all present. -> present {spirits:2}
> (fair) Where are Tib and Annot, in the border? -> last
= present
? grief : "Yes. That is why it must be right." She does not look up. "I was not afraid of him, King. I have been afraid of every man with a book since I was a girl. // "He came to the gate with his ledger, and I thought, here is another. And he asked how to spell my daughter."
> -> end
= last
? grief : "At the end. The last two. So that the cloth will know when it is finished." Her hands stop, for the length of one breath. // "And after theirs I have put one more, that was not on his list, because he would never have written it there. It is in the corner. You will have to look for it. It only says A.T."
> -> end
`);

Talk.treeFor(c => c.job === 'blacksmith', 'the smith');
Talk.treeFor(c => c.job === 'innkeeper', 'the innkeeper');
Talk.treeFor(c => c.name === 'Maren Dowe', 'Maren Dowe');
