'use strict';
/*
 * Written content for the king's day (docs/DESIGN.md, sections 2, 4.3, 4.4).  Data only.
 *
 * A case:   { id, who (the herald's announcement), text: [paragraphs], advice: [[speaker, line], ...],
 *             options: [{ t, tone, fx, flags, later: [{ in: days, id }], mission, out }], when: S => bool }
 * tone is one of stern | fair | kind | shrewd | soldierly.  fx keys are listed in game.js (LABEL).
 */
const GameData = (function () {
  const C = {};
  const add = c => { C[c.id] = c; };

  /* ------------------------------------------------ The Weir ------------------------------------------------ */
  add({ id: 'weir1', who: 'Hob Tanner, miller, of Underwall; and against him, the fishermen of the lower Harrow.',
    text: ["Hob Tanner has raised his weir by two feet. Now the mill grinds all summer and Underwall has flour. Below the weir, the river is a damp suggestion.", "Hob Tanner: \"I have a charter, Your Grace!\"", "The fishermen: \"We have children!\"", "Both produce the item in question."],
    advice: [["Lord Finch", "The charter grants the mill \"sufficient water\". It does not say sufficient for what. They never do."], ["Ser Humphrey Gault", "The mill pays forty crowns a year. The fishermen pay in fish."]],
    options: [
      { t: 'The weir stays. The town needs bread.', tone: 'stern', fx: { commons: -2, nobles: 1, granary: 1 }, flags: ['weir_high'], later: [{ in: 3, id: 'weir2' }], out: 'The miller bows very low. The fishermen bow exactly as low as they must.' },
      { t: 'Lower it to the old mark.', tone: 'fair', fx: { commons: 2, granary: -1 }, flags: ['weir_low'], later: [{ in: 3, id: 'weir2' }], out: 'The fishermen cheer. The miller observes, to nobody, that fish make poor loaves.' },
      { t: 'The miller keeps his weir and feeds the fishers\' households at cost.', tone: 'shrewd', fx: { commons: 1, treasury: -20 }, flags: ['weir_high', 'weir_deal'], later: [{ in: 3, id: 'weir2' }], out: 'Nobody is pleased, which Lord Finch assures you is the mark of sound law.' },
    ] });
  add({ id: 'weir2', who: 'Hob Tanner, miller, again; and the lower Harrow, in a manner of speaking.',
    text: ['It has rained for two days in the hills.', 'With the weir high, the mill pond has gone over its bank and is in the cellars of Tanners\' Row. With the weir low, the mill race has torn out and the mill stands idle. Either way the miller is here, wet to the knee, wanting to know who pays.'],
    when: S => true,
    advice: [['Ser Humphrey Gault', 'Not the Crown. I wish that noted before anyone speaks.'], ['Father Anselm', 'Tanners\' Row has eleven families in it, Your Grace. I counted on the way up. They were on the roofs.']],
    options: [
      { t: 'The Crown pays for the repairs. All of them.', tone: 'kind', fx: { commons: 4, treasury: -90, nobles: -1 }, flags: ['weir_crown_paid'], out: 'Ser Humphrey makes a small sound, like a purse closing.' },
      { t: 'The miller profits by the river; the miller pays.', tone: 'stern', fx: { commons: 1, nobles: -1 }, flags: ['weir_miller_paid'], later: [{ in: 5, id: 'weir3' }], out: 'Hob Tanner pays. He does it slowly, in small coin, looking at you the whole time.' },
      { t: 'Send the garrison to dig a spillway. Today.', tone: 'soldierly', fx: { commons: 3, host: -2, treasury: -25 }, flags: ['weir_spillway'], out: 'Ser Bryn says his men are soldiers, not ditchers. He says it while fetching the shovels.' },
    ] });
  add({ id: 'weir3', who: 'Hob Tanner, miller. He has brought the guild.',
    text: ['The price of flour in Underwall has risen by a third. The miller regrets it deeply. His costs, he explains, have been considerable of late, as Your Grace may recall.'],
    advice: [['Lady Crowe', 'He is not short of money. He is short of having been asked nicely.']],
    options: [
      { t: 'Fix the price of flour by royal writ.', tone: 'stern', fx: { commons: 3, nobles: -3 }, flags: ['flour_fixed'], out: 'The guild withdraws to consider the meaning of the word "writ".' },
      { t: 'Name him Miller to the Crown, with a chain of office, on condition.', tone: 'shrewd', fx: { commons: 2, treasury: -30, nobles: -1 }, flags: ['miller_chain'], out: 'The price falls by morning. The chain is rather large. He wears it to bed.' },
      { t: 'Let the market find its level.', tone: 'fair', fx: { commons: -4, nobles: 2 }, out: 'The market finds its level. It is higher than people can reach.' },
    ] });

  /* ------------------------------------------------ The Goose in Evidence ------------------------------------------------ */
  add({ id: 'goose1', who: 'Goodwife Marren Pyke and Goodman Dob Sedge, both of Mill Lane; and one goose, held by neither.',
    text: ["The goose was hatched in the Pyke yard, and has lived two years in the Sedge yard, which has the pond.", "Goodwife Marren Pyke: \"Hatched is owned, Your Grace! He lured her off with a pond!\"", "Goodman Dob Sedge: \"She walked. On her own two feet. A goose knows her mind.\"", "The goose regards the court. It is a large goose."],
    advice: [["Lord Finch", "In the matter of Aldwin's Heifer the animal was kept by the Crown until judgment. I mention it only as precedent."], ["Rowan Tuck", "Shall I announce the goose, Your Grace? I have no style for a goose."]],
    options: [
      { t: 'The Crown will hold the goose until the facts are known.', tone: 'fair', fx: { spirits: 3 }, flags: ['goose_held'], later: [{ in: 3, id: 'goose2' }], out: 'The goose is conveyed to the castle under guard. The guard is bitten.' },
      { t: 'She goes where the pond is. Sedge keeps her.', tone: 'shrewd', fx: { commons: 0 }, flags: ['goose_sedge'], out: 'Goodwife Pyke says she will remember this. She has that kind of face.' },
      { t: 'Hatched is owned. Pyke keeps her.', tone: 'stern', fx: { commons: 0 }, flags: ['goose_pyke'], out: 'Goodman Sedge asks who will pay for two years of barley. He is still asking as the doors close.' },
    ] });
  add({ id: 'goose2', who: 'The matter of the goose, resumed. The goose appears in person, and has put on weight.',
    text: ['In three days at the castle the goose has been named Lady Margery by the kitchen, adopted by Princess Wren, and enrolled, the serjeant admits, on the strength of the garrison. She draws a ration.', 'Mistress Brask has also made an offer for her, of a different kind, for the Sunday table.'],
    when: S => S.flags.goose_held,
    advice: [['Princess Wren', 'She guards the postern better than Col does. Ask anyone. Ask Col.'], ['Ser Humphrey Gault', 'She has cost the Crown four pence in barley. I have it here.']],
    options: [
      { t: 'Lady Margery is Crown property. Both households are paid her price.', tone: 'kind', fx: { treasury: -6, spirits: 6, commons: 1, host: 1 }, flags: ['goose_crown'], out: 'The goose is entered in the household roll. Lord Finch does it himself, in his good hand, and does not smile at all.' },
      { t: 'Return her to Pyke and Sedge jointly, alternate months.', tone: 'fair', fx: { commons: 1, spirits: -2 }, flags: ['goose_shared'], out: 'The princess leaves the hall without asking leave. You will hear about this at dinner.' },
      { t: 'Evidence may be eaten once the case is closed. Sunday.', tone: 'stern', fx: { spirits: -6, hunger: 0 }, flags: ['goose_dinner'], out: 'There is a silence. Even Ser Humphrey looks up.' },
    ] });

  /* ------------------------------------------------ Pell's Ledger ------------------------------------------------ */
  add({ id: 'pell1', who: 'A deputation of the wards of Underwall, concerning Osbert Pell, collector of the king\'s taxes.',
    text: ["Master Pell collects everything that is owed, on the day it is owed. In lieu, so far: a loom, two pigs and a wedding chest.", "A deputation of the wards: \"We were always given till harvest, Your Grace. Now it's the day, to the hour, and a man with a cart.\"", "Master Pell stands at the back with a ledger, and the face of a man who is right."],
    advice: [["Ser Humphrey Gault", "Receipts are up a fifth since his appointment. I ask Your Grace to weigh that. I have weighed it. It is heavy."], ["Father Anselm", "The wedding chest was the Aldous girl's. She was married over a barrel."]],
    options: [
      { t: 'The law is the law. Pell continues.', tone: 'stern', fx: { commons: -4, treasury: 60, nobles: 1 }, flags: ['pell_backed'], later: [{ in: 3, id: 'pell2' }], out: 'Pell inclines his head one inch. It is, for him, a celebration.' },
      { t: 'He continues, but takes coin only. The goods go back.', tone: 'fair', fx: { commons: 2, treasury: -30 }, flags: ['pell_curbed'], later: [{ in: 3, id: 'pell2' }], out: 'The loom goes home on a cart. The pigs, regrettably, are beyond restitution.' },
      { t: 'Dismiss him.', tone: 'kind', fx: { commons: 5, treasury: -80, nobles: -2 }, flags: ['pell_gone'], later: [{ in: 3, id: 'pell2' }], out: 'Pell closes his ledger, bows, and asks to whom he should deliver the accounts. Nobody has thought about that.' },
    ] });
  add({ id: 'pell2', who: 'Osbert Pell, in some disorder. He has been robbed.',
    text: ['The quarter\'s strongbox was taken on the mine road last night by men who knew which cart it was on. Pell\'s guard was struck down. With the box went his second ledger, the one, he says carefully, that he does not show the Treasurer.', 'They were seen going into the Old Workings.'],
    advice: [['Ser Humphrey Gault', 'A second ledger. I see. I should very much like to read it.'], ['Ser Bryn Oakes', 'Six men, a mine and one way in. Give me a dozen of the garrison and a week.']],
    options: [
      { t: 'I will fetch it myself.', tone: 'soldierly', fx: { host: 2, nobles: -1 }, mission: 'tax-chest', flags: ['pell_chest_king'], out: 'Ser Bryn closes his eyes briefly. "As Your Grace wishes. I will have the horses at the gate after noon."' },
      { t: 'Ser Bryn, take your dozen.', tone: 'fair', fx: { host: -1, treasury: -40 }, flags: ['pell_chest_bryn'], later: [{ in: 4, id: 'pell3' }], out: 'The captain salutes. You notice Ser Humphrey writing down the number twelve.' },
      { t: 'It is Pell\'s loss. Let him recover it.', tone: 'stern', fx: { treasury: -120, commons: 1 }, flags: ['pell_chest_lost'], out: 'Pell goes very white. Whatever is in that ledger, he did not want it loose.' },
    ] });
  add({ id: 'pell3', who: 'Ser Bryn Oakes, returned from the Old Workings, with a strongbox and an opinion.',
    text: ['The box is recovered, a third lighter. The ledger is recovered whole. It records, in Pell\'s neat hand, a great many small sums that never reached the treasury, and where they went instead: to a broker at Harrowmouth, at eleven crowns a head.',
      'For three years Osbert Pell has been buying children out of the Tally Houses of Drossen. Forty-one so far. Each is entered by name, by the number Drossen gave them, and by the household in Underwall that took them in. He has never told anyone. He did not think it was the kind of thing the Crown did.'],
    advice: [['Ser Humphrey Gault', 'It is theft. It is extremely well-documented theft. And at eleven crowns a child it is a market, Your Grace, and he has been feeding it.'], ['Queen Elinor', 'Forty-one children are asleep in this town tonight who would otherwise be numbers. I would think before I hanged him.']],
    options: [
      { t: 'Pardon him, and let the Crown pay the ransoms openly.', tone: 'kind', fx: { treasury: -150, commons: 3, church: 3, nobles: -2, drossen: -4 }, flags: ['ward_fund', 'pell_pardoned'], out: 'Pell weeps, briefly and neatly, and asks for a receipt.' },
      { t: 'Fine him the full sum. The Crown does not buy children, even back.', tone: 'stern', fx: { treasury: 120, commons: -2, church: -2 }, flags: ['pell_fined'], out: 'The law is satisfied. At Harrowmouth, a broker waits for a payment that does not come, and sends eleven children back up the river to Drossen.' },
      { t: 'Make him Treasurer\'s clerk, where Ser Humphrey can watch him. The ledger stays open.', tone: 'shrewd', fx: { treasury: 40, nobles: -1, church: 1 }, flags: ['ward_fund', 'pell_clerk'], out: 'The two men regard each other across the ledger like cats across a fish.' },
    ] });

  /* ------------------------------------------------ The Widow's Son ------------------------------------------------ */
  add({ id: 'widow1', who: 'Agnes Thorne, widow, of Smith\'s Row.',
    text: ['Her son Wat is nineteen and her only living child. A recruiting serjeant of the Host took him at the Michaelmas fair, drunk, with a shilling in his hand he does not remember accepting. The law forbids pressing an only son.', 'She does not raise her voice. She has walked up here every day for a month to say it.'],
    advice: [['Ser Bryn Oakes', 'He\'s in Carter\'s company. Good lad, as it happens. If we send home every boy with a mother we shall have a small army of orphans.'], ['Lord Finch', 'The statute is clear, Your Grace. It is also widely ignored, which is a kind of clarity.']],
    options: [
      { t: 'The law is plain. Release him.', tone: 'fair', fx: { commons: 3, host: -2 }, flags: ['wat_home'], later: [{ in: 3, id: 'widow2' }], out: 'She curtsies and goes out quickly, before anyone can change your mind.' },
      { t: 'He stays. I will see he is kept out of the first rank.', tone: 'shrewd', fx: { commons: -1, host: 1 }, flags: ['wat_host'], out: 'She nods as if she expected it. She is in the hall again the next morning, at the back, saying nothing.' },
      { t: 'He stays. The kingdom needs every man.', tone: 'stern', fx: { commons: -3, host: 2 }, flags: ['wat_host', 'widow_silent'], out: 'She is in the hall again the next morning, at the back, saying nothing. And the next.' },
    ] });
  add({ id: 'widow2', who: 'Eleven mothers, of various wards. Agnes Thorne is not among them.',
    text: ['Word has gone round that the king sends sons home. Each of the eleven has one in the Host, and a reason. Some of the reasons are true.'],
    when: S => S.flags.wat_home,
    advice: [['Ser Bryn Oakes', 'I did say.'], ['Father Anselm', 'Four are lawful cases, Your Grace. I know the families. The other seven are merely afraid, which is not a crime either.']],
    options: [
      { t: 'The four lawful cases go home. No more.', tone: 'fair', fx: { commons: 2, host: -2 }, out: 'Seven women leave angrier than they came. Four do not stop to thank you; they are already running.' },
      { t: 'All eleven. I will not win a war with stolen boys.', tone: 'kind', fx: { commons: 5, host: -6, nobles: -2 }, flags: ['host_thinned'], out: 'Ser Bryn says nothing at all, at some length.' },
      { t: 'None. Wat Thorne was the law; this is a queue.', tone: 'stern', fx: { commons: -4, host: 1 }, out: 'They go. The hall is quieter than it should be for the rest of the morning.' },
    ] });

  /* ------------------------------------------------ The Man in the Third Cell ------------------------------------------------ */
  add({ id: 'cell1', who: 'Maud Kettle, gaoler of the undercroft, concerning the man in the third cell.',
    text: ['Taken a week ago in the king\'s deer park with a bow and no deer. He gives his name as Tam of nowhere much. He has not complained about the food, which the gaoler finds suspicious, and he has soft hands and says "castle" the way they say it in Drossen.'],
    advice: [['Lady Crowe', 'Leave him exactly where he is and let me send him a talkative cellmate.'], ['Ser Bryn Oakes', 'Poachers have calluses. Spies have manners. He thanked Maud for the bucket.']],
    options: [
      { t: 'Lady Crowe may have him. Quietly.', tone: 'shrewd', fx: { drossen: -2 }, flags: ['spy_watched'], out: 'Lady Crowe smiles, which is rarer than it sounds and not as pleasant.' },
      { t: 'A poacher is fined and flogged. Do that and release him.', tone: 'stern', fx: { commons: -1 }, flags: ['spy_released'], out: 'He takes the flogging without a sound and thanks the serjeant afterwards. He is gone from Underwall by dark.' },
      { t: 'Bring him to dine in the hall. I want to look at him.', tone: 'soldierly', fx: { nobles: -2, spirits: 3 }, flags: ['spy_dined'], out: 'Master Pike asks where a prisoner sits, in order of precedence. Nobody knows. He is put by the fool.' },
    ] });

  /* ------------------------------------------------ Drossen, the Tally and the League of Order (main plot, week one) ------------------------------------------------ */
  add({ id: 'envoy1', who: 'Ser Casimir Vey, envoy of Osric, King of Drossen, Protector of the Vale and Fen Marches, First Signatory of the League of Order.',
    text: ["Ser Casimir Vey is courteous, grey and exact. He brings King Osric's warm congratulations, six Drossen hounds, and an invitation.", "Ser Casimir Vey: \"Three realms have joined the League of Order. Its members admit the clerks of the Tally, to count what there is.\"", "Ser Casimir Vey: \"In return they have peace, kept roads, and their children educated at the League's expense.\"", "He says \"educated\" the way another man would say \"weighed\"."],
    advice: [["Lord Finch", "That is word for word how the Fen March began, Your Grace. I kept the letter. Your brother let the March go and called it keeping the peace. I advised him to."], ["Lord Finch", "Forty years without a war. I would advise it again, and sleep no better."], ["Ser Humphrey Gault", "They are very good hounds."]],
    options: [
      { t: 'Harrowmark counts its own. Keep your clerks.', tone: 'soldierly', fx: { drossen: -10, host: 3, nobles: -1 }, flags: ['envoy_refused'], later: [{ in: 4, id: 'envoy2' }], out: '"I shall convey Your Grace\'s clarity," says the envoy. He leaves the hounds.' },
      { t: 'Your clerks may come as far as the gate, and count what we choose to show them.', tone: 'shrewd', fx: { drossen: 4, nobles: 2 }, flags: ['envoy_commission'], later: [{ in: 4, id: 'envoy2' }], out: 'The envoy bows. He seems, very slightly, disappointed to have been understood.' },
      { t: 'We shall consider it. Thank the king for the hounds.', tone: 'fair', fx: { drossen: 2 }, flags: ['envoy_stalled'], later: [{ in: 4, id: 'envoy2' }], out: 'Considering is free, Lord Finch remarks afterwards. It is the only thing about Drossen that is.' },
    ] });
  add({ id: 'audited', who: 'Mistress Odile Farrow, mercer, of Underwall. She has a receipt, and wishes the court to read it.',
    text: ["Mistress Farrow's caravan was stopped at the Vale March border by clerks of the Tally and \"audited\". A third of the cloth was taken as discrepancy.", "Mistress Odile Farrow: \"My two drivers could not pay the fee of assessment. So their labour was sold to the Drossen silver mines. Seven years.\"", "Mistress Odile Farrow: \"Underwall men, both. I was given a receipt for them, Your Grace. It gives their weight.\""],
    advice: [["Ser Humphrey Gault", "The receipt is in order. I mean that as the worst thing I can say about it."], ["Lord Finch", "Our subjects, taken on Drossen's ground under Drossen's law. The remedy is a protest. I have drafted forty in my time, and I can tell you what they weigh."], ["Ser Bryn Oakes", "The mines are eight days inside Drossen. I'd need an army to reach them and another to come back. We have a garrison and a good opinion of ourselves."]],
    options: [
      { t: 'Buy them back. Whatever the mine paid, and a crown over.', tone: 'kind', fx: { treasury: -60, commons: 3 }, flags: ['drivers_bought'], out: 'They are home in a fortnight, thinner. Drossen sends a receipt for that as well, and a note that the price of such labour has since gone up.' },
      { t: 'A protest, under the great seal, naming both men.', tone: 'fair', fx: { nobles: 1, commons: -1 }, flags: ['drivers_protest'], out: 'Lord Finch drafts it beautifully. Mistress Farrow watches him seal it, and asks whether she should tell the men\'s wives to wait up.' },
      { t: 'Close the Drossen road. No wool goes east, and no toll comes west.', tone: 'stern', fx: { treasury: -30, commons: 1, drossen: -5, host: 1 }, flags: ['road_closed'], out: 'The toll-gate is barred that night. It is the first thing Harrowmark has done to Drossen in forty years, and it is a gate.' },
    ] });
  add({ id: 'fen0', who: 'No petitioner. The captain of the gate, with a report, and something he wants you to see for yourself.',
    text: ['Forty people came down the east road at dawn with handcarts: families out of the Fen March, which has been Drossen\'s these two years. Every grown one of them has the same mark burned into the back of the right hand: three strokes and a bar.',
      'It is what the Tally does to those who leave without being struck off, so that the next town knows whose they are. There is not a child under ten among them. Nobody at the gate has liked to ask.'],
    advice: [['Father Anselm', 'I asked one woman where her children were, Your Grace. She told me their numbers.'], ['Ser Humphrey Gault', 'Forty mouths is a week of the granary in a season. I say it because it is my office to say it. I did see their hands.']],
    options: [
      { t: 'Feed them from the granary and find them roofs.', tone: 'kind', fx: { commons: 2, church: 3, granary: -1, drossen: -2 }, flags: ['refugees_in'], out: 'By evening they are on the chapel steps. The town has brought blankets, and gloves. Mostly gloves.' },
      { t: 'They may camp at the ditch and work. No dole.', tone: 'fair', fx: { church: -1, commons: 1 }, flags: ['refugees_camp'], out: 'The camp stays. It acquires a cookfire, a washing line and, somehow, a goat.' },
      { t: 'Move them on west. We cannot keep every soul Drossen brands.', tone: 'stern', fx: { church: -4, commons: -2, drossen: 2 }, flags: ['refugees_out'], out: 'They go west, slowly. Father Anselm does not come to dinner.' },
    ] });
  add({ id: 'wards1', who: 'Maren Dowe, weaver, late of Fenwick. She has walked in from the camp at the ditch with her hand bound up.',
    text: ['She has two children: Tib, who is nine, and Annot, who is six. They are wards of the Tally, numbers 2,208 and 2,209, kept in the Tally House at Fenwick "against the good conduct of the town". When the alderman of Fenwick asked for the children back in writing, he was hanged from his own market cross. The notice called it an administrative correction.',
      'She ran so that there would be someone outside to ask. She asks the King of Harrowmark to go and get them.'],
    advice: [['Ser Bryn Oakes', 'Fenwick is two days east, walled and garrisoned, on ground we signed away. I could take it. I could not hold it a week, and then they hang forty more aldermen. I hate saying it. I have now said it.'], ['Lord Finch', 'Harrowmark has not crossed its own border under arms in forty years, mistress. It is not a thing we have failed to do. It is the thing we are.'], ['Queen Elinor', 'Look at her, Edric. Then come up to the nursery and look at Ada. I do not tell you what to do. I tell you to look.']],
    options: [
      { t: 'I cannot fetch them today. I will fetch them. Enter their names on the roll, and their numbers.', tone: 'soldierly', fx: { commons: 3, drossen: -3, spirits: -2, nobles: -1 }, flags: ['wards_promised'], out: 'Lord Finch enters it. His pen stops at the numbers, and then goes on. A king\'s word on the roll is law, and everyone in the hall knows what this one will cost.' },
      { t: 'Twenty-two crowns to the broker at Harrowmouth. There are ways these things are done.', tone: 'shrewd', fx: { treasury: -22, commons: 1 }, flags: ['wards_ransom_tried'], out: 'The money comes back in a week, with regrets. Children of Fenwick are not for sale. They are what keeps Fenwick quiet.' },
      { t: 'The Crown will write to King Osric, by name, for these two children.', tone: 'fair', fx: { nobles: 1, commons: -1 }, flags: ['wards_letter'], out: 'The answer comes by return. It is a receipt: two wards, in good order, numbers as stated. It is signed by a clerk.' },
    ] });
  add({ id: 'envoy2', who: 'Ser Casimir Vey, envoy of Drossen. He has not brought hounds. He has brought a list.',
    text: ['It concerns the forty who came down the east road. They are, the envoy explains, persons of the Tally, with numbers attached, mislaid in transit. He asks for the return of the property and reads each number aloud.',
      'He adds a piece of news, as a courtesy. The Skarn clans have acceded to the League of Order. The sons of Thane Brannoc are being educated at Fenwick. The clans may, he understands, wish to raise the matter of Harrowmark\'s northern border "in their own way".'],
    advice: [['Lady Crowe', 'Brannoc has never put his mark to anything in his life. If the clans have acceded, somebody is holding something of his. He has just told us what.'], ['Queen Elinor', 'He calls them property with our children in the gallery. Wren has stopped writing. Tam has not sat down since the third number.']],
    options: [
      { t: 'They are under my roof. Tell your king to come and count them himself.', tone: 'soldierly', fx: { drossen: -12, host: 3, commons: 4 }, flags: ['runaways_kept', 'envoy_defied1'], out: 'The envoy bows. "I believe His Grace rather expects to," he says.' },
      { t: 'Harrowmark knows of no property. It has forty guests, and no list of them.', tone: 'shrewd', fx: { drossen: -6, commons: 2, nobles: 1 }, flags: ['runaways_kept'], out: 'Lord Finch remarks afterwards that it is the first lie he has ever entered on the roll, and that he did it in his good hand.' },
      { t: 'They will be sent on, west, out of both our realms. Harrowmark takes no side.', tone: 'fair', fx: { drossen: 3, commons: -4, church: -4 }, flags: ['runaways_sent'], out: 'It is done within the week, with bread for the road. Nobody in the hall will look at anybody else while it is read out.' },
    ] });
  add({ id: 'clans1', who: 'A drover of the Greywall, who has run most of the way; and behind him, under a green branch, Dervla of the Skarn, with a spear she declines to leave at the door.',
    text: ['The clans are coming down. Six hundred spears will be on the east meadow before Harrow Keep by tomorrow\'s dawn.',
      'Dervla speaks for Thane Brannoc, and has been made to learn it by heart. His sons, Ruari and Con, are wards of the Tally at Fenwick. He has been told what becomes of them if the clans do not come. He will come hard, because he is watched. He says he is sorry for it. He asks the King of Harrowmark to hold his wall.'],
    advice: [['Lord Finch', 'To defend one\'s own gate is not war, Your Grace. It is the forty years\' peace, kept with the door shut. I can advise it with a clear conscience. I mention that because it may be the last time.'], ['Ser Bryn Oakes', 'Six hundred hill men against a wall with Wat Dunmore standing in the gate of it. I\'d not want to be the six hundred. I don\'t much want to kill them, either.'], ['Ser Humphrey Gault', 'Arrows, pitch, bread for the town inside the walls. Sixty crowns. I have never before paid for a thing and hoped so hard it would be wasted.']],
    options: [
      { t: 'Bar the gates, bring the town inside, man the wall. I stand in the gate myself.', tone: 'soldierly', fx: { host: 5, commons: 3, treasury: -60, nobles: -1, xp: 10 }, flags: ['clans_coming', 'plan1_gate'], out: 'The hall is very still, and then very loud. Rowan Tuck has to announce it twice.' },
      { t: 'Hold the wall, and no more than hold it. No pursuit. Their wounded are to be tended with ours.', tone: 'kind', fx: { host: 2, skarn: 6, church: 2, treasury: -60, xp: 10 }, flags: ['clans_coming', 'plan1_mercy'], out: 'Dervla hears it. She does not thank you. She puts it away, carefully, to carry back up the hill.' },
      { t: 'I will meet Brannoc before the gate first, in plain sight. Let whoever watches him see that he came.', tone: 'shrewd', fx: { host: 3, skarn: 4, nobles: 1, treasury: -60, xp: 10 }, flags: ['clans_coming', 'plan1_parley'], out: '"He will spit at your feet," says Dervla. "He must. Stand where it will not reach."' },
    ] });
  add({ id: 'muster1', who: 'No petitioners. The clans are on the east meadow, and the court of Harrowmark has come up onto its own wall to look at them.',
    text: ['Six hundred men in undyed wool, standing in the wet grass, not shouting. Behind them, on a small hill, are a dozen riders in black and red who have not come to fight. They have come with a writing desk.',
      'The town is inside the bailey. Prince Tam has been found on the wall-walk twice and removed twice. First of all, the word to be given before it begins.'],
    advice: [['Ser Wat Dunmore', 'I am to stand in the gate, Your Grace. Ser Bryn said, "until told otherwise". I should like to know who is allowed to tell me otherwise. I would not want to move for the wrong person.'], ['Ser Bryn Oakes', 'Forty years since anyone came at this wall. It\'s a good wall. Keep it short, they\'re cold.']],
    options: [
      { t: '"They do not want to be here. Neither do we. Hold the wall, and remember who sent them."', tone: 'fair', fx: { host: 3, skarn: 2 }, out: 'It goes along the wall-walk from mouth to mouth. Down in the meadow, a few of the clansmen look up, as if they had heard it too.' },
      { t: '"This is our house. Nobody comes into it uninvited."', tone: 'soldierly', fx: { host: 4, commons: 1 }, out: 'The garrison beats its spears on the stone. In the bailey the town takes it up, a little late and a good deal louder.' },
      { t: 'Say nothing. Go down and stand in the gate beside Ser Wat.', tone: 'stern', fx: { host: 3, renown: 2 }, out: 'Ser Wat moves over by exactly the width of one king. "Now I am sure nobody will tell me otherwise," he says.' },
    ] });

  /* ------------------------------------------------ Missions offered at court ------------------------------------------------ */
  add({ id: 'woolroad', who: 'Dickon Marsh, carter, of the wool road. He is wearing a blanket.',
    text: ['Bandits have a camp in the Greenwood, a mile off the wool road. They have had his cart, his wool, his boots and, for reasons he cannot account for, his hat. He is the fourth carter this month. The other three did not think it worth walking to the castle in their stockings.'],
    advice: [['Ser Humphrey Gault', 'The wool toll is down a quarter. I had wondered.'], ['Ser Bryn Oakes', 'A dozen of them, maybe. Palisade, one gate. I can clear it Thursday week when the watch rota allows.']],
    options: [
      { t: 'I will see to it myself. This afternoon.', tone: 'soldierly', fx: { host: 1, spirits: 3 }, mission: 'wool-road', out: 'Ser Bryn says, "Of course you will," in the voice of a man who has said it for twenty years.' },
      { t: 'Ser Bryn, Thursday week will do.', tone: 'fair', fx: { commons: -1 }, flags: ['woolroad_bryn'], out: 'The carter thanks you and asks, humbly, whether the Crown has a view on boots in the meantime.' },
      { t: 'Double the toll guard instead. Roads must pay for themselves.', tone: 'shrewd', fx: { treasury: -40, commons: 1 }, flags: ['woolroad_guard'], out: 'The bandits are understood to have moved half a mile north, and resumed.' },
    ] });
  add({ id: 'wolves', who: 'A letter from the reeve of Drovers\' Rest, read by Lord Finch.',
    text: ['A wolf pack has come down out of the Greywall early and is taking sheep on the drove road: nineteen so far, and on Tuesday a herd-boy\'s dog. The pack follows a big grey with a torn ear that the drovers call the Bailiff, because he comes for a share of everything.'],
    advice: [['Lord Finch', 'There is a bounty of two shillings a wolf, Your Grace, unclaimed since your father\'s time. The wolves seem aware of it.'], ['Ser Corwin Hale', 'I\'ll take the torn ear at eighty paces, if someone else does the walking.']],
    options: [
      { t: 'I could do with the air. We ride for the pass after noon.', tone: 'soldierly', fx: { spirits: 3, host: 1 }, mission: 'wolves', out: 'Ser Corwin sighs. "There\'s the walking."' },
      { t: 'Raise the bounty to five shillings and let the drovers earn it.', tone: 'shrewd', fx: { treasury: -25, commons: 1 }, out: 'The drovers are grateful. The wolves have not yet been informed.' },
      { t: 'Sheep are the drovers\' business.', tone: 'stern', fx: { commons: -2 }, out: 'Lord Finch folds the letter very precisely, which is how he disagrees.' },
    ] });

  /* ------------------------------------------------ Aurenne ------------------------------------------------ */
  add({ id: 'aurenne1', who: 'The Lord Ambassador of Aurenne, Guillem d\'Ancy, with a retinue of nine and a harpist.',
    text: ['Queen Maud of Aurenne greets her niece\'s husband and proposes, in eleven clauses, that the Princess Wren be fostered at her court from her tenth birthday, as daughters of the blood have been for two hundred years; and that a betrothal to her great-grandson Prince Aymer, who is ten and said to be musical, be considered when both are of an age to be asked. Aurenne\'s friendship would, of course, follow the blood.',
      'Princess Wren, who is nine, is in the gallery with a copy of the treaty. She is making notes in the margin.'],
    advice: [['Queen Elinor', 'I was fostered there myself, from ten to sixteen. I learned four languages and how to win an argument with my aunt. It is not the Tally, Edric. She would write home, and come home. But do notice that this week everybody wants one of our children.'], ['Princess Wren', 'Clause seven gives them the wool staple for twenty years. Has anybody read clause seven? It is nothing to do with me at all.']],
    options: [
      { t: 'We are honoured, and will answer when the princess has finished reading it.', tone: 'shrewd', fx: { aurenne: 3, spirits: 2 }, flags: ['match_pending'], out: 'The ambassador looks up at the gallery. The princess looks back. He is the first to look away.' },
      { t: 'Agreed in principle.', tone: 'fair', fx: { aurenne: 15, nobles: 3, spirits: -4 }, flags: ['match_agreed'], out: 'The harpist plays. Upstairs a door is closed, not quite slammed, with great control.' },
      { t: 'My daughter is nine, and this is a poor month to ask me for a child. Ask again in a better one.', tone: 'kind', fx: { aurenne: -10, spirits: 5, commons: 1 }, flags: ['match_refused'], out: 'The ambassador withdraws to compose a letter. The queen says only, "Well. Now we shall have to be clever instead."' },
    ] });

  /* ------------------------------------------------ one-off cases ------------------------------------------------ */
  add({ id: 'loaves', who: 'The ale-conner and bread-weigher of Underwall, against Ned Crumb, baker.',
    text: ["The penny loaf should weigh sixteen ounces. Ned Crumb's weighs fourteen and a half. The bread-weigher has brought his scales, and is looking forward to them.", "Ned Crumb: \"It's the damp, Your Grace. And the price of flour. And I'd say a loaf is more than its weight. It's a feeling.\""],
    advice: [["Lord Finch", "The customary penalty is a ride through the town on a hurdle, with the loaf about his neck."], ["Father Anselm", "He does give the stale ones to the almshouse. Fourteen and a half ounces of them."]],
    options: [
      { t: 'The hurdle. Custom is custom.', tone: 'stern', fx: { commons: 2, spirits: 1 }, out: 'It is the best-attended event in Underwall since the old king\'s funeral, and rather jollier.' },
      { t: 'A fine, and he bakes the difference for the almshouse.', tone: 'fair', fx: { church: 2, treasury: 5 }, out: 'The baker thanks you. The crowd, deprived of a hurdle, disperses slowly.' },
      { t: 'Sixteen ounces from tomorrow, and we shall say no more.', tone: 'kind', fx: { commons: -1, spirits: 1 }, out: 'The bread-weigher puts away his scales with the air of a man whose craft has been insulted.' },
    ] });
  add({ id: 'stones', who: 'Ser Odo Varley and Ser Odo Varley, cousins, knights, neighbours.',
    text: ['A boundary stone between their manors has moved forty yards in the night. It has done this three times, in alternating directions. Each Ser Odo suspects the other. Each has brought a map. The maps are identical, and both wrong.'],
    advice: [['Lord Finch', 'The survey of your great-grandfather puts the line through the middle of a pond that is no longer there.'], ['Pip', 'Nuncle, give each of them the other\'s land. Then they may steal their own back and be content.']],
    options: [
      { t: 'The stone goes back. The next man to move it carries it up the Greywall on his back.', tone: 'stern', fx: { nobles: -1, commons: 1 }, out: 'The stone stays put. It is a very heavy stone and a very long way.' },
      { t: 'Split the forty yards. Each pays for half a new wall.', tone: 'fair', fx: { nobles: 1 }, out: 'They leave by separate doors, which takes some arranging.' },
      { t: 'The disputed strip is forfeit to the Crown. I shall keep geese on it.', tone: 'shrewd', fx: { nobles: -3, treasury: 15, spirits: 3 }, out: 'For the first time in twenty years the two Ser Odos are in perfect agreement about something.' },
    ] });
  add({ id: 'weather', who: 'Wulf Garth, cottar, who wishes to register a complaint.',
    text: ["Wulf Garth, cottar, has come up the hill in his good hat to lodge a complaint. It is against the rain.", "Wulf Garth: \"Four years running it's rained on my hay, the very week I cut it. Never on next door's. And next door is a worse man.\"", "Wulf Garth: \"I don't want money. I want it written down. By somebody in authority.\""],
    advice: [["Lord Finch", "There is, strictly, no precedent for a complaint against the weather. There is no bar to one either."], ["Father Anselm", "I believe the proper court is rather higher than this one, Your Grace."]],
    options: [
      { t: 'Let it be entered on the roll: the Crown notes the rain, and disapproves.', tone: 'kind', fx: { commons: 2, spirits: 4 }, out: 'Lord Finch enters it. Wulf Garth watches every stroke of the pen, and goes home a satisfied man.' },
      { t: 'The court\'s time is not a toy.', tone: 'stern', fx: { commons: -1 }, out: 'He goes, adding the Crown to his list.' },
      { t: 'Cut your hay a week earlier.', tone: 'soldierly', fx: { commons: 1 }, out: 'A long pause. "...That\'d do it," says Wulf Garth, slowly, like a man seeing the sea for the first time.' },
    ] });
  add({ id: 'bell', who: 'Father Anselm, for the chapel; and Ser Humphrey Gault, against.',
    text: ['The chapel bell cracked at Easter and now sounds, the chaplain says, like a pan falling downstairs. A new one is ninety crowns cast and hung. The Treasurer observes that the hours arrive whether or not they are rung.'],
    advice: [['Father Anselm', 'It is not for the hours, Your Grace. It is so that a town knows somebody is awake.'], ['Ser Humphrey Gault', 'Ninety crowns is eleven men-at-arms for a quarter. They also make a noise.']],
    options: [
      { t: 'Cast the bell.', tone: 'kind', fx: { church: 5, treasury: -90, commons: 1 }, flags: ['new_bell'], out: 'Father Anselm blesses you, the Treasurer, and after a moment\'s struggle the Treasury.' },
      { t: 'Recast the old one in the keep\'s own smithy. Garrick can try.', tone: 'shrewd', fx: { church: 2, treasury: -20 }, flags: ['odd_bell'], out: 'Hale Garrick has never cast a bell. The result is in tune with nothing on God\'s earth, and extremely loud.' },
      { t: 'Not this year.', tone: 'stern', fx: { church: -3 }, out: 'The pan continues to fall downstairs, seven times a day.' },
    ] });
  add({ id: 'apprentice', who: 'Hale Garrick, smith of the keep, and a boy who will not give his name.',
    text: ["A boy turned up at the forge three weeks ago and has worked the bellows for bread ever since. He is somebody's runaway apprentice, plainly, with four years still to serve.", "Hale Garrick: \"Best hands I've seen in thirty years, Your Grace! Thirty! Somebody will want him back. I'm asking the Crown not to ask.\""],
    advice: [["Lord Finch", "An indenture is a contract, Your Grace. The kingdom is made of them."], ["Ser Bryn Oakes", "Look at his back before you send him anywhere."]],
    options: [
      { t: 'The Crown buys out his indenture, whoever holds it.', tone: 'kind', fx: { treasury: -30, commons: 2, host: 1 }, flags: ['smith_boy'], out: 'The boy says his name is Col. That makes two Cols. Master Pike is already unhappy about it.' },
      { t: 'I did not see him. Garrick, neither did you.', tone: 'shrewd', fx: { nobles: -1, commons: 1 }, flags: ['smith_boy'], out: 'Lord Finch finds something of great interest in the ceiling.' },
      { t: 'Find his master and send him home.', tone: 'stern', fx: { commons: -2, nobles: 1 }, out: 'Garrick says nothing. The gate hinges go unmended for a fortnight.' },
    ] });
  add({ id: 'debts', who: 'Master Anselm Rook, wool factor, concerning the debts of Ser Isolde Marrin.',
    text: ["Ser Isolde owes Master Rook sixty crowns for a horse. The horse is dead.", "Master Anselm Rook: \"Ridden at something no horse should be ridden at, Your Grace.\"", "Ser Isolde Marrin: \"It was a ditch. The horse agreed at the time. And I won.\""],
    advice: [["Ser Isolde Marrin", "It was a very wide ditch, Your Grace."], ["Ser Humphrey Gault", "A knight's debts are her own. I wish that were more widely understood."]],
    options: [
      { t: 'The Crown pays. I need her mounted.', tone: 'soldierly', fx: { treasury: -60, host: 2 }, out: 'Ser Isolde swears to repay it in service. Ser Bryn mutters that she will repay it in horses.' },
      { t: 'She pays from her wages, a crown a week.', tone: 'fair', fx: { nobles: 1 }, out: 'Sixty weeks. She does the sum on her fingers and visibly resolves to capture someone rich.' },
      { t: 'The factor sold a horse to a knight. He knew the risk.', tone: 'shrewd', fx: { commons: -2, host: 1 }, out: 'The wool factors of Underwall quietly revise their terms for knights, upward.' },
    ] });

  /* which cases are set down for which morning (others arrive through "later") */
  const DAYS = {
    1: ['weir1', 'loaves', 'envoy1'],
    2: ['goose1', 'pell1', 'audited'],
    3: ['fen0', 'widow1', 'woolroad'],
    4: ['wards1', 'cell1', 'wolves'],
    5: ['envoy2', 'aurenne1', 'bell'],
    6: ['clans1', 'debts'],
    7: ['muster1'],
  };
  const FILL = ['weather', 'apprentice', 'debts', 'bell', 'stones', 'loaves'];

  /* ------------------------------------------------ the red box ------------------------------------------------ */
  const WRITS = [
    { id: 'spitboy', text: 'Mistress Brask requests a second spit boy. Master Pike appends a note opposing the first one.', yes: { t: 'Grant', fx: { treasury: -4, spirits: 1 }, out: 'The kitchen is jubilant. Pike takes to walking past it slowly.' }, no: { t: 'Refuse', fx: {}, out: 'Dinner is late on principle.' } },
    { id: 'candles', text: 'Economy: tallow candles, not wax, in the staff hall. Saves nine crowns a quarter. (Proposed: Ser Humphrey Gault.)', yes: { t: 'Sign', fx: { treasury: 9, commons: -1 }, out: 'The staff hall smells of sheep until spring.' }, no: { t: 'Refuse', fx: { spirits: 1 }, out: 'Wax it is. Gault files the refusal under "extravagance, royal".' } },
    { id: 'pardon_poach', text: 'Pardon for one Jem Alder, taken with two rabbits in the royal warren. Wife and five children. Third offence.', yes: { t: 'Pardon', tone: 'kind', fx: { commons: 2, nobles: -1 }, out: 'There will be a fourth offence. Everyone knows it, including the rabbits.' }, no: { t: 'Let the sentence stand', tone: 'stern', fx: { commons: -1, nobles: 1 }, out: 'Thirty days. His wife is seen at the warren the same night.' } },
    { id: 'wall_repair', text: 'The north curtain wall wants repointing before the frosts. Forty crowns.', yes: { t: 'Approve', fx: { treasury: -40, host: 2 }, out: 'Masons arrive. Ser Bryn inspects every course and finds fault with most.' }, no: { t: 'Defer', fx: { host: -1 }, out: 'The wall stands. It has stood for two hundred years, as Gault says, usually before something falls down.' } },
    { id: 'market_toll', text: 'Raise the market toll in Underwall from a farthing to a halfpenny a stall.', yes: { t: 'Sign', fx: { treasury: 35, commons: -3 }, out: 'The stallholders pay. The pies get smaller.' }, no: { t: 'Refuse', fx: { commons: 1 }, out: 'The farthing stands. Somebody chalks a crown on the well, kindly meant.' } },
    { id: 'pages_school', text: 'Brother Oswin offers to teach the pages their letters, two hours a day. Master Pike asks who will carry things in those two hours.', yes: { t: 'Let them learn', tone: 'kind', fx: { church: 1, spirits: 1 }, out: 'Wilf can now read the notes he carries. This will have consequences.' }, no: { t: 'Pages carry', fx: {}, out: 'Things continue to be carried.' } },
    { id: 'hounds', text: 'The six Drossen hounds eat as much as twelve men. Kennel them, or give them to the lords of the shire as gifts?', yes: { t: 'Keep them', fx: { granary: 0, spirits: 2 }, out: 'Prince Tam has named all six. Five are called Biter.' }, no: { t: 'Give them away', tone: 'shrewd', fx: { nobles: 3 }, out: 'Six lords are flattered. Lady Crowe had them checked for letters in the collars first.' } },
    { id: 'alms', text: 'Father Anselm asks that the leavings of the high table go to the town almshouse and not to the hounds.', yes: { t: 'Grant', tone: 'kind', fx: { church: 2, commons: 1 }, out: 'The hounds take it badly. The almshouse eats swan, once, and talks of it for a year.' }, no: { t: 'Refuse', fx: { church: -2 }, out: 'The hounds prosper.' } },
    { id: 'watch_pay', text: 'The garrison\'s pay is a fortnight behind. Sixty crowns clears it.', yes: { t: 'Pay them', tone: 'soldierly', fx: { treasury: -60, host: 4 }, out: 'The Boar\'s Regret does its best night\'s trade since the coronation.' }, no: { t: 'Next week', fx: { host: -3 }, out: 'The watch is kept, exactly and no more.' } },
    { id: 'fair_licence', text: 'Licence for a harvest fair on the town green: pies, wrestling, a dancing bear of doubtful provenance.', yes: { t: 'Grant', fx: { commons: 3, church: -1 }, flags: ['fair'], out: 'The bear, on inspection, is two men from Smith\'s Row. They are very good.' }, no: { t: 'Refuse', tone: 'stern', fx: { commons: -2 }, out: 'The fair is held anyway, quietly, and called a wake.' } },
    { id: 'wedding', text: 'Tobin of the kitchen and Bess of the laundry ask leave to marry. Master Pike notes that married servants "have opinions".', yes: { t: 'Give leave', tone: 'kind', fx: { spirits: 2, commons: 1 }, flags: ['staff_wedding'], out: 'Leave is given. Mistress Brask begins planning a cake of military proportions.' }, no: { t: 'Not while they serve', fx: { spirits: -1 }, out: 'They take it quietly. The laundry is noticeably worse for a month.' } },
    { id: 'gault_audit', text: 'Ser Humphrey proposes an audit of the kitchen accounts. Mistress Brask proposes an audit of Ser Humphrey.', yes: { t: 'Audit the kitchen', fx: { treasury: 12, spirits: -1 }, out: 'Eleven crowns of butter cannot be accounted for. Brask says it can: it was eaten.' }, no: { t: 'Leave the kitchen be', fx: { spirits: 1 }, out: 'The butter is safe. Gault broods.' } },
    { id: 'bridge', text: 'The footbridge at Mill Lane is rotten. Rebuild in oak (30 crowns) or let the ward mend it themselves.', yes: { t: 'Oak', fx: { treasury: -30, commons: 2 }, out: 'It is a handsome bridge. Children jump off it all summer.' }, no: { t: 'The ward mends it', fx: { commons: -1 }, out: 'The ward mends it with a door.' } },
    { id: 'fool_song', text: 'Ser Humphrey petitions that the fool be forbidden to sing "The Ballad of the Counted Bean" at dinner.', yes: { t: 'Forbid it', fx: { nobles: 1, spirits: -1 }, out: 'Pip complies. He hums it instead. Everyone knows the words.' }, no: { t: 'A fool may sing', fx: { spirits: 2 }, out: 'There are now nine verses.' } },
    { id: 'levy_arms', text: 'Buy sixty spears and forty helmets for the town levy against need. Eighty crowns.', yes: { t: 'Buy them', tone: 'soldierly', fx: { treasury: -80, host: 3, commons: 1 }, flags: ['levy_armed'], out: 'They are stacked in the gatehouse. The town walks a little taller past it.' }, no: { t: 'Not yet', fx: {}, out: 'The levy still has its pitchforks, and its opinions.' } },
    { id: 'aurenne_wine', text: 'Old Perrin asks to lay in Aurenne wine for the ambassador\'s visit. Forty-five crowns. He has tasted it "to be sure".', yes: { t: 'Lay it in', fx: { treasury: -45, aurenne: 3, nobles: 1 }, out: 'It is excellent. Perrin continues to make sure of it.' }, no: { t: 'Our own ale will do', fx: { aurenne: -3 }, out: 'The ambassador drinks the ale with visible courage.' } },
  ];

  /* ------------------------------------------------ people ------------------------------------------------ */
  // generic figures in the castle areas take canon names (docs/DESIGN.md, section 2)
  const NAMES = {
    'The Queen': 'Queen Elinor', 'The Chancellor': 'Lord Aldous Finch', 'Lord Treasurer': 'Ser Humphrey Gault', 'Lord Marshal': 'Ser Bryn Oakes', 'Lady Justice': 'Lady Sabine Crowe',
    'Librarian': 'Brother Tam Oswin', 'The Prince': 'Prince Tam', 'Royal nurse': 'Dame Ottilie', 'Valet': 'Alys Fenn', 'Chaplain': 'Father Anselm',
    'Blacksmith': 'Hale Garrick', 'Serjeant': 'Serjeant Hob Carter', 'Steward': 'Master Godwin Pike', 'Cook': 'Mistress Hilde Brask', 'Head cook': 'Mistress Hilde Brask', 'Gaoler': 'Maud Kettle', 'Groom': 'Dunstan Reeve', 'Cellarer': 'Old Perrin', 'Butler': 'Old Perrin', 'Jester': 'Pip', 'Fool': 'Pip', 'Herald': 'Rowan Tuck', 'Physician': 'Master Lorcan Reed',
    'The Steward': 'Master Godwin Pike', 'The Captain': 'Ser Bryn Oakes', 'The Chaplain': 'Father Anselm', 'Bath attendant': 'Greta Voss', 'Armourer': 'Hale Garrick', 'Housekeeper': 'Nan Rudd', 'Poacher': 'Tam of nowhere much', 'Keeper of the rolls': 'Lady Sabine Crowe', 'Minstrel': 'Pip', 'Sergeant of the tower': 'Serjeant Hob Carter', 'The Astronomer': 'Master Lorcan Reed', 'Turnkey': 'Maud Kettle',
  };
  const POOL = {
    guard: ['Adam Thorn', 'Gil Wainwright', 'Rafe Cotter', 'Hugh Fenner', 'Oswin Pell', 'Tom Hackett', 'Jon Sutter', 'Edd Marsh', 'Will Garth', 'Ned Hallow', 'Bran Dyer', 'Simm Carter'],
    fem: ['Nan Rudd', 'Bess', 'Clary', 'Marta', 'Jess', 'Edda', 'Joan Fuller', 'Mab', 'Tilda', 'Hawise'],
    masc: ['Tobin', 'Wilf', 'Col', 'Mun', 'Kit', 'Rafe', 'Joss Harrow', 'Perkin', 'Alard', 'Dob'],
    noble: ['Lord Emeric Vale', 'Lady Rohese Varley', 'Ser Odo Varley', 'Lady Maud Ashby', 'Lord Piers Hallow', 'Lady Ysolt Marrin'],
    monk: ['Brother Luke', 'Brother Benet', 'Brother Tam Oswin', 'Brother Hew'],
  };
  // what people say when the king taps them: by role, then by regard tier (0 adoring .. 4 hostile), any hour
  const SAY = {
    guard: [['Your Grace. All quiet. I\'d tell you if it wasn\'t. I\'d shout, in fact.', 'Twenty years a soldier, they say you were. It shows, if you don\'t mind me saying. You look at the walls first.'], ['Your Grace.', 'Nothing to report, Your Grace. I checked twice. Ser Bryn checks three times.'], ['Your Grace.', 'Quiet watch, Your Grace.'], ['...Your Grace.', 'Pay\'s late again. Not that I said so.'], ['Sir.', 'I keep the watch. That\'s what I\'m paid for. When I\'m paid.']],
    villager: [['Bless you, Your Grace! Oh, I\'ve gone and curtsied with the bucket.', 'We said in the staff hall, it\'s like having a real one again. A king. No offence to the late one.'], ['Your Grace! I was just... I\'ll just finish this.', 'Mistress Brask says you\'re to eat properly. I\'m to tell you if I see you. So.'], ['Your Grace.', 'Mind the wet floor, Your Grace.'], ['Your Grace.', 'Yes, Your Grace. No, Your Grace. Is that all, Your Grace.'], ['...', 'I\'ve work to do.']],
    noble: [['Your Grace honours us. The whole court says so, and for once means it.', 'A masterly judgment this morning, Your Grace. I have told everyone I advised it.'], ['Your Grace. A fine morning\'s court.', 'One hears the town is content. One hears it from the town, which is unusual.'], ['Your Grace.', 'We live in interesting days, Your Grace. I preferred the dull ones.'], ['Your Grace will forgive me; I am expected elsewhere.', 'One hears things, Your Grace. One would rather not repeat them.'], ['Your Grace.', 'My cousin in Aurenne writes that their court is very well ordered.']],
    monk: [['God keep Your Grace. He seems to be making a start.', 'I pray for you daily, Your Grace. Lately it has been a pleasure.'], ['Peace, Your Grace.', 'The chapel is always open. It is also the warmest room before noon.'], ['Your Grace.', 'Peace be with you.'], ['I shall pray for Your Grace. At some length.', 'Peace, Your Grace. To those who make it.'], ['Your Grace.', 'There is a psalm about kings. Several, in fact.']],
  };
  const WHO = {      // lines that belong to one person
    'Queen Elinor': ['You sat that throne better today. Less like a man waiting for a horse.', 'Eat something, Edric. And write to my aunt before she hears it from someone else.', 'The children want you at supper. So do I, though I have better manners about it.'],
    'Lord Aldous Finch': ['There is precedent, Your Grace. There is always precedent. It is finding one you like that takes the time.', 'Three kings I have served. You are the first to ask what the petitioners had for breakfast.', 'The roll for tomorrow is prepared. I regret to say it contains a goose.'],
    'Ser Humphrey Gault': ['The treasury stands as it stands, Your Grace. I could tell you the figure but you would only spend it.', 'I do not say no for pleasure, Your Grace. It is merely the correct answer more often than not.'],
    'Ser Bryn Oakes': ['Walls are sound. Men are fed. I disapprove of nothing in particular, which worries me.', 'You\'re wanted in the training room when you\'ve a moment. You\'ve gone soft. Six months of chairs will do it.', 'If you\'re riding out, I\'m coming. I\'ll complain, but I\'m coming.'],
    'Lady Sabine Crowe': ['I have heard nothing of interest, Your Grace. That is rarely true and I am looking into it.', 'A letter came for the envoy last night. He burned it. People do not burn good news.'],
    'Prince Tam': ['I am eleven. Ser Bryn was a page at eleven. He told me so himself and then looked as if he wished he had not.', 'When can I have a real sword? Ser Wat says when I\'m as tall as his shield. That\'s NEVER.', 'I named the hounds. Do you want to know their names? They\'re all Biter. Except one.'],
    'Father Anselm': ['The Fen folk are on the chapel steps again, Your Grace. I have not the heart to count them.', 'I find I am well informed, Your Grace. People tell a priest things. I try to forget the dull ones.'],
    'Brother Tam Oswin': ['The princess has borrowed the treaty rolls again. All of them. She returns them corrected.'],
    'Dame Ottilie': ['The princess is reading. The prince is not. I leave Your Grace to guess which worries me more.', 'Princess Ada has a tooth coming, Your Grace. The whole north range knows it. She would like you to know it also.', 'She slept four hours together last night. I have had it entered in the nursery book as a feast day.'],
    'Princess Wren': ['I have read the Treaty of the Reeds. All of it. We promised to look after the Fen March. It says so twice.', 'Father, is a ward of the Tally the same as being fostered? Mother says no. I should like to know what the difference is exactly.'],
    'Alys Fenn': ['Your clothes are laid out, Your Grace. And I had the bath house told, in case. Just in case.', 'There\'s mud on the good cloak again. I don\'t ask.'],
    'Hale Garrick': ['Good steel wants good charcoal, Your Grace, and good charcoal wants paying for.', 'Bring me whatever you break out there. I like to see how.'],
    'Serjeant Hob Carter': ['Garrison\'s all present, Your Grace. Present and complaining, which is how you know they\'re well.'],
  };
  const MENUS = [
    { t: 'Plain: pottage, bread, small ale', fx: { hunger: 50 }, cost: 0, out: 'It is hot and there is plenty of it. Mistress Brask watches you finish it.' },
    { t: 'Good: roast mutton, pease, a pie, wine', fx: { hunger: 65, spirits: 6 }, cost: 6, out: 'A good table. The hall is loud and warm, and for an hour nobody asks you for anything.' },
    { t: 'Feast: venison, swan, subtleties, the Aurenne red', fx: { hunger: 80, spirits: 14, nobles: 2 }, cost: 28, out: 'Three removes and a sugar castle. Ser Humphrey eats heartily, in order to recover some of the cost.' },
  ];

  /* the great dinner: who sits at the king's right hand, and what the hall is saying */
  const SEATS = [
    { name: 'Queen Elinor', fx: { spirits: 5 }, lines: ['"You ruled well this morning. Don\'t look so surprised; I am allowed to say so once a week."', '"My aunt will have heard everything by now. She employs a man for it. I think it is the harpist."'] },
    { name: 'Ser Bryn Oakes', fx: { host: 1, spirits: 2 }, lines: ['"The men like a king who eats what they eat. Don\'t tell the cook I said it was the same."', '"Drossen drills at dawn and at dusk. We drill at dawn and complain at dusk. I\'d not swap."'] },
    { name: 'Ser Humphrey Gault', fx: { nobles: 1, spirits: -2 }, lines: ['He tells you the price of everything on the table, in the order you eat it.', '"I merely observe, Your Grace, that a swan is a goose with ideas."'] },
    { name: 'Father Anselm', fx: { church: 2 }, lines: ['"People tell a priest the truth, Your Grace, and the truth in Underwall this week is the price of flour."', '"I buried a man from the Fen March today. He had walked forty miles to do it here. I thought you should know there are people who think this is somewhere worth reaching."'] },
    { name: 'Lady Sabine Crowe', fx: { nobles: 1 }, lines: ['"The Saltmere factor has been asking what your garrison is paid. People only ask that for two reasons, and he is not hiring."', '"Marshal Varrow reads poetry, I am told. I would not let it comfort you."'] },
    { name: 'Pip', fx: { spirits: 6, nobles: -1 }, lines: ['"Nuncle, a king is a man everybody agrees with until he has left the room. I, on the other hand, am paid."', 'He performs the morning\'s court with two spoons and a salt cellar. The salt cellar is you. It is uncomfortably accurate.'] },
    { name: 'Princess Wren', fx: { spirits: 4 }, lines: ['"If the miller\'s charter says sufficient water, you could just define sufficient. Nobody ever has. I looked."', '"Father, when you were a soldier, did people tell you the truth more? You seem to have to work it out now."'] },
    { name: 'Prince Tam', fx: { spirits: 4 }, lines: ['He wants to know how many men you have killed, whether any were kings, and whether he may have your pudding.', '"Ser Wat let me hold his shield. I fell over. He said that was correct."'] },
  ];
  const GOSSIP = [      // said down the table when the flag is set; each is heard once
    ['weir_high', 'From the lower tables: "...and the miller\'s wife has a new gown, and the fishwives say they know what colour it is: river."'],
    ['weir_low', 'From the lower tables: "...bread\'s up a farthing and the fish is cheap. So we\'re eating fish, and the miller\'s eating his words."'],
    ['goose_held', 'A commotion at the hall door: Lady Margery has got in. Three pages fail to arrest her.'],
    ['goose_dinner', 'The goose is served. Nobody at the high table takes any. Princess Wren is not at dinner.'],
    ['pell_gone', 'Ser Humphrey, to nobody: "And who collects now? I ask merely for information. Nobody collects now."'],
    ['pell_backed', 'A server, not quite quietly enough: "...took her wedding chest, and the king said the law\'s the law. Well. So it is."'],
    ['wat_home', 'Down the hall they are drinking to Agnes Thorne\'s boy, who is home, and to the king, who sent him.'],
    ['widow_silent', 'Someone has left a place empty at the lowest table, with a cup turned down. Nobody will say who it is for.'],
    ['refugees_out', 'Father Anselm\'s place is empty. He has taken his dinner out to the east road in a basket.'],
    ['refugees_in', 'There are Fen children at the kitchen door being fed by Mistress Brask, who denies it.'],
    ['spy_dined', 'The man from the third cell eats neatly, compliments the mutton, and counts the doors. Lady Crowe counts him counting.'],
    ['envoy_refused', 'The Drossen hounds have been given the run of the hall. They sit in a row and watch you eat. They are very well trained.'],
    ['match_agreed', 'The harpist from Aurenne plays something long. Princess Wren applauds exactly twice.'],
    ['clans_coming', 'Nobody lingers tonight. The smithy can be heard from the hall: hammer, hammer, hammer. Up in the nursery the baby is awake, and somebody is singing to her.'],
  ];
  /* ------------------------------------------------ the household knights ------------------------------------------------ */
  // Each knight has a role at court, a week in which the story leans on them (docs/DESIGN.md, section 9), and
  // things to say on the road: week[n] by week of the campaign (1..4), and flag lines said once the flag is set.
  // The adventure page may read this as GameData.KNIGHTS[id] with id in bryn | isolde | wat | corwin.
  const KNIGHTS = {
    bryn: { name: 'Ser Bryn Oakes', role: 'Captain of the guard. Twenty years beside the king in other men\'s wars. Disapproves, and stays.', leans: 4,
      week: {
        1: ['Forty years since this kingdom drew a sword in earnest. I\'d have liked to make it forty-one.', 'You were a captain when I met you, and too quick to go first. You\'re a king now. I notice nothing else has changed.'],
        2: ['A wall is an honest thing. It doesn\'t ask what you meant. It asks whether you built it properly.', 'Hired companies fight until the pay runs out. Watch for the hour when they start looking at the sun.'],
        3: ['I never thought to cross that border with you. I thought we\'d done with borders, you and I.', 'Keep the prince behind Ser Wat. I\'ve told Ser Wat. I\'ve also told the prince, for what that\'s worth.'],
        4: ['Twenty years I\'ve followed you. If today\'s the day I\'m told I may stop, I\'d as soon it was beside you.', 'When this is done I am going to sit in a chair, Your Grace. In the sun. And disapprove of nothing at all.'],
      },
      flags: [['wards_promised', 'You gave that weaver your word before the whole court. Good. I\'d have thought less of you, and I\'ve no room left to.'], ['deserters_hanged', 'I cut the boy down from the ladder. I\'d do it again. You may put that on the roll.'], ['finch_resigned', 'The old man still comes to the hall every morning. Stands where he always stood. I\'ve told the guard to let him.']] },
    isolde: { name: 'Ser Isolde Marrin', role: 'Youngest of the four, and the best with a lance. Born in Fenwick, in the Fen March, before it was Drossen\'s.', leans: 3,
      week: {
        1: ['I was nine when we left Fenwick. My mother went back to keep the house. I used to think she was only being stubborn.', 'Race you to the tree line, sire. No? Then I shall race Ser Corwin, who will cheat.'],
        2: ['They are throwing stones the size of cows at my king\'s house. I should like to go out and discuss it with them.', 'Ser Bryn says I am reckless. I say he has simply forgotten what his knees were for.'],
        3: ['That is the Fenwick road. I know every stone of it. I know which house is ours.', 'If Varrow is under that banner, sire, I ask one thing. Do not send me anywhere else.'],
        4: ['My mother is at Harrow Keep, in the good chair, telling the cook her business. I did that. We did that.', 'I shall be the best of us one day. Ser Bryn said so. He said "if you live", and I have decided to.'],
      },
      flags: [['varrow_captured', 'He asked my name when he gave up his sword. I told him. He said he would remember it. I find I do not mind.'], ['tourney_king', 'You unhorsed Ser Corwin at the tourney. He let you, he says. He says it quite often.']] },
    wat: { name: 'Ser Wat Dunmore', role: 'The Wall. Carries the great shield and takes every order exactly as given. Prince Tam\'s favourite, to the alarm of the queen.', leans: 1,
      week: {
        1: ['I am to hold the gate. I like the gate. One always knows which side of it one is on.', 'The prince asked how tall he must be for a sword. I said as tall as my shield. He has started standing on things.'],
        2: ['They threw a very large stone. I watched it come. I did not see what else there was to do about it.', 'The princess corrected my letters home. She was right about all of them.'],
        3: ['I have the prince, Your Grace. I shall bring back the same amount of him as I took.', 'There were children in that house with numbers sewn on. I should like to meet the man who sewed them.'],
        4: ['I shall go first, then. It is no trouble. I am the widest.', 'The baby took hold of my finger and would not let go. I stood there an hour. Nobody told me otherwise.'],
      },
      flags: [['standard_shared', 'The Skarn champion struck me for a quarter of an hour. He was very good. I told him so afterwards, when he had his breath.'], ['squire_cael', 'The boy Cael cleans my shield. He is from the hills. He sings to it. I have not asked him to stop.']] },
    corwin: { name: 'Ser Corwin Hale', role: 'Bowman. Sardonic. Keeps count of everything, aloud, until the day he stops.', leans: 2,
      week: {
        1: ['Six hundred clansmen and I am told to shoot to discourage. I have never discouraged anyone in my life.', 'Lovely country. Shame about the neighbours. All of the neighbours.'],
        2: ['Three engines, forty paces apart, tarred timber, and the wind from the west. Somebody ought to do something unkind to them.', 'I count mine, sire. Eleven on the wall. I\'d stopped enjoying it by four.'],
        3: ['First time over the border in forty years, and it\'s raining. That is Harrowmark all over.', 'I\'ve stopped counting. Don\'t make a thing of it. I simply lost my place.'],
        4: ['A thousand of them. I have ninety arrows. I shall have to be selective.', 'When we are home I am going to be extremely idle, in a public place, where Ser Bryn can see me.'],
      },
      flags: [['engines_burnt', 'I burned two engines out of three. The third was damp. I take it personally.'], ['hunt_corwin', 'They hunt boar with a short spear up there. On foot. I do not wish to discuss it.']] },
  };

  /* =====================================================================================================
   * AMBROSE THISTLEWOOD, the King's Chamberlain (docs/DESIGN.md, section 2).  "Brose" to the children.
   * Edric's quartermaster through twenty years of soldiering.  He is at the king's shoulder from the first
   * card of day 1 to the evening of day 28, when he dies holding the standard at Vane's Gate.
   * Everything here is plain data for the advisor systems: several variants per situation, pick any.
   * ===================================================================================================== */
  const AMBROSE = {
    name: 'Ambrose Thistlewood', title: 'the King\'s Chamberlain', short: 'Ambrose', pet: 'Brose', lastDay: 28,
    look: `About fifty, round-shouldered, ink on his cuffs, a ring of keys at his belt and a ledger under his arm.`,
    /* the tour of day 1, one step per place */
    intro: {
      bedchamber: [`Good morning, Edric. Alys has you dressed, I see, and only one thing on backwards, which is her best yet and yours. Six months a king and I have not yet shown you your own house properly. Today I mean to. Walk with me.`,
        `Twenty years I found your boots and your bread in other people's countries. Now they have given me keys. There are forty-one of them, and I know what thirty-eight are for. We shall find out the rest together.`],
      family: [`The nursery first. The Queen is up: she has been up since five, reading your letters so that she can tell you what is in them. Prince Tam will ask about a sword. Princess Wren will correct something. The baby will consider you gravely and then be sick. That is all of them, and I would not change a hair.`,
        `A word, while we walk. Everybody else in this castle wants something from you, and they are mostly decent about it. These four only want you. Eat with them when you can. It does more for a king than sleep, and I say that as a man very much in favour of sleep.`],
      hall: [`The great hall. Breakfast, the midday meal and dinner are all here, and Mistress Brask has fed three kings without poisoning one, as she will tell you. Eat. A hungry king is short with people, and the people he is short with are never the ones who deserve it.`,
        `Dinner is where the household tells you the truth by accident. Listen to who is sitting by whom. I have learned more from a seating plan than from any spy, and Lady Crowe, to her credit, agrees.`],
      throne: [`The throne room. Every morning before noon you hold court here: Lord Finch reads the roll, Rowan Tuck shouts it, and people bring you things that have no right answer. You will hear advice. All of it is honest and none of it is whole. Mine is at least free.`,
        `You do not have to be clever up there, Edric. You have to be fair, and awake, and fed. You will get a name for how you judge, in time. Kings always do. Try to earn one you can live with.`],
      council: [`The council chamber, and the map table. Harrowmark is the small red one. Once a day you may write a letter, send a gift or send a person from here. It is slow work and it looks like nothing, and it is the only kind of fighting that has ever saved me the cost of a funeral.`,
        `After court a page brings the red box: three writs, yes or no. I shall have read them first. I shall not tell you what to sign. I may clear my throat.`],
      bailey: [`The lower bailey: stables, smithy, barracks. Ser Bryn has the training room and will teach you the weapons properly, which will pain you both, since you learned them improperly and are still alive. When something at court wants seeing to in person, the horses wait here after noon.`,
        `The bath house is across the court. Greta Voss keeps the water hot. Use it. The court forgives a king a great deal, but not at close quarters.`],
      gate: [`And the east gate. That is Underwall down there: two hundred souls and more, who will live with whatever you decided this morning. Go down often. Go alone if you like, or take an escort if you would rather be bowed at. They liked you before the court did. I should keep it that way.`,
        `That is the house. The day is yours between the things that must be done, and I shall tell you when one of them is due. If you want me, I am never far. If you do not want me, I am usually nearer.`],
    },
    teach: {
      needs: [`Four things to keep an eye on, and they are the same four as on campaign: food, rest, a wash, and your spirits. Let any one run dry and the others follow it down. The bars at the top of the day are those four. I read them more often than you do.`,
        `A tired king hears half the advice. A hungry one cannot bring himself to be kind. I did not invent that. I only kept the accounts while you proved it, at Varn Bridge, in the rain.`],
      court: [`Court sits in the throne room, mornings, and rises by noon. If you are not on the throne by one o'clock the petitioners go home, and they do not go home pleased. Three to five matters. Hear them, choose, and do not look back at the door when they leave.`,
        `There is rarely a right answer up there. There is the answer you can stand behind when it walks back into the hall next week with its cousins. Nearly everything does walk back in.`],
      advice: [`Listen to who is talking as well as what is said. Finch will give you the precedent, Gault the cost, Crowe the thing nobody was meant to hear. Each is right about a third of it. Put the thirds together yourself. That part is the job.`,
        `I shall tell you what I think when I think it. I have been wrong before. The mule at Harkness, you will recall. I only promise that when I am wrong it will be an honest mistake and I shall own to it by supper.`],
      redbox: [`The red box comes after court: three writs for your hand. Sign or refuse. They look like nothing. A kingdom is mostly made of things that look like nothing, signed on time.`,
        `If the box goes unsigned, Master Pike puts it on your pillow and the lords take it as an insult. Two minutes with a pen saves a week of wounded dignity. I never knew a better bargain.`],
      meals: [`Three meals in the great hall: breakfast early, the midday meal, and dinner in the evening. Miss two and you will feel it in court tomorrow. Mistress Brask will feel it sooner, and you would rather face Drossen.`,
        `Eat at the high table and you hear the court. Eat below the salt now and then and you hear the kingdom. The food is the same. The conversation is a great deal better.`],
      bath: [`The bath house, across the court. Three quarters of an hour, and nobody may petition you in it. I had that written into the household orders myself. It is the best thing I have done in this office.`,
        `After a ride, after a fight, and before any ambassador: wash. A king who smells of horse is thought honest by soldiers and by nobody else.`],
      bed: [`Bed is the royal chamber, at the top of the north range, any time after eight. Sleeping ends the day and brings in tomorrow. Stay up past ten and tomorrow knows about it. Alys will wake you at six whatever you did, and she is not to be bribed. I have tried.`,
        `The day's accounts are settled when you sleep: who was heard, what was signed, what was skipped. I read you the damage in the morning. Gently, if I can.`],
      town: [`Underwall is through the east gate of the bailey. Walk about. Talk to them. What you ruled in the morning you can see by the afternoon on somebody's face, and that is worth more than any report I can write you.`,
        `They have a word for how they feel about you, and it moves. Adoring, warm, civil, sour. You will know which without being told. The bakers stop meeting your eye first.`],
      escort: [`You may go down alone or with an escort. Alone, they talk to you like a neighbour. Escorted, they bow, and you learn nothing, but nobody throws a cabbage. Choose by what you went for.`,
        `I prefer you alone and so does the town. Ser Bryn prefers the escort and so does the Queen. I mention both, in order of rank, which puts me last.`],
      missions: [`Some matters you will say you will see to yourself. I know you. When you have said it, the horses are at the bailey gate after noon, with whichever knights you choose. Come back in one piece. I have nowhere to file the other kind.`,
        `Every ride has a reason and somebody who asked. I shall always tell you both before you go, and what it did afterwards. A king who fights without knowing why is only a brawler with a good hat.`],
      training: [`The training room is in the barracks. Ser Bryn has twelve weapons to teach and you know three. Learn the rest in there, where a mistake costs you a bruise and a remark, and not in front of Drossen, where it costs more.`,
        `An hour with Bryn is good for your arm and bad for your pride. I have watched both improve. Go on. He has been waiting, and he waits loudly.`],
      map: [`The map table in the council chamber. One act a day: a letter, a gift, an envoy, or an answer to terms. Then wait. Answers come back to court in two or three days. Ask Lady Crowe before you write. She costs nothing and she is rarely wrong.`,
        `Each of them wants to be spoken to in their own way. Aurenne likes warmth, Saltmere likes figures, the hills like plain speech. Drossen likes time, and I should not give them any more of it than we must.`],
      events: [`Something happens in this place every day at a set hour: a market, a match, a feast day. I shall tell you each morning. Going is not required. But a king who turns up to the pie judging is forgiven a great deal at the next tax.`,
        `The white tag on the ground is where today's event is held. An hour of your time, and they talk about it for a year. I have never found a cheaper way to be loved.`],
      skills: [`You have learned something, and there is a point to spend. Tap the strip at the top and choose: arm, wind, command, habits, presence, purse. I would say habits, but then I am a quartermaster, and we always say habits.`,
        `A king gets better at it by doing it. I did not believe that either, six months ago. I am keeping a tally of the evidence. It is longer than it was.`],
      battle: [`When it comes to a battle, the Host forms outside the gate and the roll that morning is kept short. Stand where the line is thinnest. They hold longer where they can see you. They always did, even when you were only a captain with a borrowed horse.`,
        `I shall be with the baggage, counting things, which is where a quartermaster belongs. Win if you can. Hold if you cannot. And if it is lost, come back anyway. Everything else in my ledger can be replaced.`],
      realm: [`Tap the strip at the top for the state of the realm: the four estates, the treasury, the granary, the neighbours. Commons, lords, church and Host. No king has ever pleased all four in one day, and you need not be the first. Only do not lose the same one twice running.`,
        `The granary is counted in weeks and the treasury in crowns, and both leak. Taxes come in every seventh day. Between you and me, it is the granary that topples kings. Nobody ever stormed a castle over the rate of interest.`],
      wardrobe: [`Alys has the wardrobe, and opinions. The plain coat for the town, the good cloak for court, mail for the road. People read a king's clothes before they hear a word he says. I wish it were otherwise, and I own four coats exactly alike.`,
        `Wear the crown at court and nowhere else. It gives you a headache, and it gives other people ideas.`],
      dinners: [`The great dinner: everybody in the hall, in order of precedence, and the seating is a letter written in people. Who you put on your right is noticed. Who you put by the door is remembered. I can draw it up for you, or you can do it and learn something.`,
        `Listen at dinner. What is said over the second remove is what the castle really thinks. It will have changed since yesterday, and you will usually be the reason.`],
    },
    summon: [`Here, Edric.`, `You wanted me. Or you looked round, which with you is the same thing.`, `At your shoulder. I generally am.`, `I was on my way to you. I usually am.`, `Yes? I have the ledger. I always have the ledger.`, `Say on. I have put my thumb in the page.`],
    dismissed: [`Then I shall go and count something. Call if you want me.`, `As you like. I shall be within shouting distance. You shout very well.`, `I know when I am not wanted. It is an underrated skill. I shall be in the buttery.`, `Go on, then. I shall find out what you did from somebody else, the way I always do.`, `Very good. Try not to promise anybody anything until I am back.`],
    idle: [`He is running his thumb down a column and moving his lips.`, `He is trying a key in a door that it does not fit, with every appearance of calm.`, `He has stopped to retie a page's points for him without breaking off his sentence.`, `He is writing in the ledger standing up, using a windowsill, as he did on campaign.`, `He is listening to a scullion's grievance with his whole attention.`, `He is counting the candles in the sconces, and has plainly made it one short.`],
    free: [`Nothing presses, Edric. The next hour is your own. I recommend wasting it. You were never any good at that, and a man should work at his weaknesses.`,
      `That is everything that must be done before dinner. Go where you like. I shall come and find you if the kingdom catches fire.`,
      `You are at liberty. The town, the yard, the children, a chair. I make no recommendation, except that it is a long while since the chair.`,
      `No one is waiting on you for once. Go and be a man for an hour. I shall mind the king's place for him.`,
      `The afternoon is yours. If you are looking for something useful to do, Ser Bryn is in the training room, being right about things.`],
    night: [`That will do for one day. Go to bed, Edric. It will all still be wrong in the morning, and you will be better at it.`,
      `Enough. I have closed the ledger, and when I close the ledger the day is over. That was the rule at Harkness and it is the rule here.`,
      `Sleep. I shall walk the corridors once and count the lamps. Somebody should, and I like it.`,
      `Bed. The Queen has asked twice, and I have run out of ways to tell her that you are coming directly.`,
      `Good night. You did not do badly. I have written it down, so it is official.`],
    smalltalk: [
      `Do you remember the winter at Harkness? Three hundred men, eleven days and one mule. I still think kindly of that mule.`,
      `I found your boots this morning. They were on your feet. Old habits.`,
      `Master Pike and I have agreed to divide the keys. He has the ones that open things. I have the ones people ask for.`,
      `Princess Wren has corrected my Latin. She was right. I have thanked her, and I am not speaking to her until supper.`,
      `The baby has a new sound. Dame Ottilie says it is a word. I have entered it as pending.`,
      `Prince Tam asked me how many arrows a company shoots in a day. I told him. He asked who carries them. I have hopes of that boy.`,
      `Ser Bryn says I walk too quietly for an honest man. I told him it was the only way to hear what honest men say.`,
      `Lord Finch has served three kings. I asked him which was the best. He said it was a matter still before the court.`,
      `There is a draught in the long gallery that has been there since your grandfather. I have decided to regard it as staff.`,
      `I counted the spoons. We have all the spoons. I mention it because it is the only wholly good news I have had this week.`,
      `Mistress Brask asked me whether the King liked the pie. I said that he had eaten it standing up. She took that as she meant to take it.`,
      `Twenty years I kept your company fed on what other men threw away. Now I have a granary, and I do not sleep. That is promotion for you.`,
      `The Queen beat me at chess again last night. She apologises as she does it. It is worse.`,
      `Alys says you have worn through the elbow of the good coat again. She would like to know what you do with your elbows. So should I.`,
      `I like this castle. It is the first place we have ever stopped where nobody was trying to make us leave.`,
      `Ser Wat asked me what a chamberlain does. I said that I keep the chambers. He has been very careful of the doors ever since.`,
      `You are doing better than you think. I keep the figures, and I ought to know.`,
      `They used to say you sat that throne like a man waiting for a horse. I have not heard it this fortnight. I have been listening for it.`,
      `Old Perrin has laid down a cask for the Princess Ada's wedding. I said that she is ten months old. He said that it is a slow wine.`,
      `I had a letter from my sister. She asks if it is true that I dine with a king. I have written back that I dine near one.`,
      `The swallows are back under the chapel eaves. Father Anselm says it is a blessing. Greta Voss says it is a nuisance. I have entered it under both.`,
      `Ser Corwin has been counting things aloud again. I told him that was my trade, and he said there was plenty to go round.`,
      `You hum when you are thinking, did you know? The same four notes. You did it before Varn Bridge. I find that I am glad to hear it.`,
      `I have never drawn a sword in anger. I drew one once in error, at Calder, and very nearly had Ser Bryn's ear. He has not forgotten. He brings it up at feasts.`,
      `If you want to know how a castle is doing, look at the cats. Ours are fat and bad-tempered. All is well.`,
      `Wilf the page can add. I caught him at it. I am training him up, quietly, so that he will not take fright and stop.`,
      `The Princess Wren and I have a cipher. I may not tell you about it. That, she informs me, is the nature of a cipher.`,
      `Ser Isolde asked me for a better horse. I asked what was wrong with the old one. She said that it had opinions. I gave it to Ser Wat.`,
      `There is a man in Underwall who sells a pie he calls the King's Favourite. You have never eaten it. I have. You have very good taste.`,
      `I do not hold with omens. All the same, I counted seven magpies off the east wall this morning, and I should be obliged if you wore the mail.`,
      `Gault says I am too free with the candles. I say he would have us govern in the dark. We are both right. That is what a household is.`,
      `Do you know what I miss about campaign? Nothing. Not one thing. I thought I would tell you, in case you supposed otherwise.`,
      `You said thank you to the scullion at breakfast. It was all over the castle in an hour. That is how cheaply it can be done, Edric. Remember it.`,
      `My knees tell me rain by evening. They were right about Calder, and wrong about nothing since.`,
      `I taught the Prince to tie a load today. A sheepshank. He has since tied the dog to the Princess. I regret nothing.`,
      `The Queen asked me whether you were sleeping. I lied to her. She knew it, and thanked me, and then told me precisely how many hours it had been.`,
      `I have been reading the old household rolls. Your grandfather kept a bear. There is a line for its honey. I admire a tidy man.`,
      `When this is over I am going to sit in the garden for a whole afternoon and count nothing at all. You may come. Bring nothing.`,
      `Lady Crowe smiled at me in the corridor. I have checked my pockets and my conscience and can find nothing missing from either.`,
      `Never trust a quartermaster who is thin, or a king who is early. So we were told at Harkness. I have done my part.`,
      `Master Reed has prescribed me rest. I have asked him to put it in writing so that I can show it to you.`,
      `The ledger is nearly full. I have ordered another. It is a hopeful thing, ordering a ledger. One expects to fill it.`,
      `Tam has asked whether quartermasters are ever in the stories. I said never, and that this was how one could tell the stories were made up.`,
      `I gave the baby my keys to hold. She has returned thirty-nine of them. We are negotiating.`,
      `You took the weir matter well. I should have ruled the other way, I think. I have been wondering since which of us was right, and I find that I do not mind.`,
      `People keep thanking me for things you did. I have stopped correcting them. It saves time, and they are near enough.`,
      `I watched you in court this morning. You look at them when they talk. Your brother never did. They notice it, Edric. They go home and say so.`,
      `Bryn and I have argued for twenty years about whether an army marches on its feet or its stomach. Last night he conceded the stomach. I have had it witnessed.`,
      `There is honey cake. I say no more. I was told to say no more.`,
      `I am not a brave man. I have only ever been where you were, which now and then came to the same thing.`,
      `The stair to the tower has ninety-one steps. I have counted them going up, and I was not able to count them coming down.`,
      `Princess Wren asked me what I should have been, if not this. I said, a man with a small shop. She said that I am a man with a small shop, and that it has a king in it.`,
      `I had the standard out to be aired. Red and gold, and the hart. It is a fine thing. It is also heavier than it looks, I may tell you.`,
      `The garrison has a song about you. It has a second verse you would not care for. The first is rather good.`,
      `Twenty years ago you shared a blanket with me in a ditch at Calder and told me you would never be anything. You were wrong then, too.`,
      `I have asked Brother Oswin for a book on kingship. He has one. It is by a man who was deposed. I am reading it for the mistakes.`,
      `Somebody has been at the almonds. I name no names. Her initial is W.`,
      `It is a good house, this. Do you hear it? Pans, and somebody singing, and a child being told no. I have been in a great many places that had none of that.`,
      `If I am ever not here, the green ledger is the true one. The red is for showing to Gault.`,
      `You are frowning. If it is the treasury, I have the figures. If it is the rest of it, I have a chair and the evening.`,
      `Edric. Eat something.`,
      `I have decided that I like being old. One is permitted to sit down, and people suppose it is wisdom.`,
      `I looked in at the nursery on my rounds. All three asleep, and the Queen in the chair with a book open on her knee. I did not wake her. I counted them, though. I always count them.`,
    ],
    about: {
      elinor: [`The Queen is the cleverest person in this castle, and she has the grace to let you find things out a day after she has. Tell her everything. She knows it already, and it is good manners.`, `She married a second son with no prospects and one coat. I shall never forget that, and nor should you.`],
      tam: [`He wants to be a soldier because you were one. I am teaching him to count a supply train, so that when he is one he will be a live one.`, `He watches how you stand. Then he goes and stands like it, when he thinks nobody is looking. Mind how you stand.`],
      wren: [`She is nine, and she has read the treaty of the Reeds, and she found the error in it. I should let her at the rest of the archive and stand well back.`, `We have a cipher, she and I. She beats it out of me in a morning. I make them harder. She makes them shorter work. I have not been so happily outmatched in years.`],
      ada: [`Ten months, four teeth, and the only person in Harrowmark of whom Ser Bryn is afraid.`, `I look in on her every night on my rounds. It is not in my duties. I have written it into them.`],
      finch: [`Lord Finch kept the peace of this kingdom for forty years with a pen. Do not mistake him for a timid man. It takes a deal of nerve to do nothing, year after year, on purpose.`, `He is slow, and he is nearly always right in the end. The trick is to start him early.`],
      gault: [`Ser Humphrey says no to everything, and one day in ten he saves the realm by it. The other nine he is only tiresome. You cannot have the one without the nine. I have tried.`, `He has a heart. He keeps it in a column of its own, and it balances.`],
      crowe: [`Lady Crowe hears everything and tells you the half you need. I do not know the whole of her story, and I have never once caught her in a lie. I set a good deal by the second of those.`, `She does not want to be liked. I like her anyway. It irritates her, and I count that as a kind of friendship.`],
      anselm: [`Father Anselm is kind to everyone, and remembers every name, and knows a great deal more than a vague man should. I have always thought the vagueness was a courtesy.`, `He gives his dinner away oftener than he eats it. The kitchen sends up two. He gives that away as well.`],
      reed: [`Master Reed prescribes rest and broth and not doing it again. He has never once been wrong, and nobody has ever once obeyed him.`, `He patched you at Varn Bridge with a saddler's needle. Be civil to him. He has seen the inside of you, and stayed.`],
      bryn: [`Bryn disapproves of everything. It is how he shows that he is paying attention. The day he approves of something, start to worry.`, `We have quarrelled for twenty years, he and I, and I would not trust another man alive to stand behind you. Do not tell him that I said so. He would be unbearable.`],
      isolde: [`Ser Isolde will be the best of them, if she lives. I say the second part to her as often as I am able. She hears the first.`],
      wat: [`Ser Wat takes every word as it is said. It makes him the most honest man in the keep. Give him an order carefully, and he will carry it out for ever.`],
      corwin: [`Ser Corwin talks so that nobody will see him thinking. He counts what he does. Men who keep count are sorry for something, as a rule.`],
      alys: [`Alys Fenn wakes you and dresses you, and she has never once asked what became of the good cloak. That is discretion of a high order. I could not manage it myself.`, `She and I had words, early, over who should wake the king. She won. She was right, too: you are civil to her in the mornings, and you never were to me.`],
      pike: [`Master Pike runs the household like a siege he means to win. He and the cook have been at war since before we came. It keeps them both young.`],
      brask: [`Mistress Brask has fed three kings. She regards you as the one with the best appetite and the worst hours, and I believe that you are her favourite.`],
      wilf: [`Wilf is the small page with the large ears. He can add in his head, and he is ashamed of it. I am bringing him on. Somebody brought me on, once.`],
      pip: [`The fool tells you the truth, and overdoes it. Keep him. A king who is only ever told the truth by his friends hears it very seldom.`],
      town: [`Underwall liked you before the court did. They think that you are one of them who has had a piece of luck. Do not correct them. They are nearly right.`],
      drossen: [`I have fed armies, and I know what it is to count men. Drossen counts children. There is the whole difference, and you may have the rest of my opinion when there are no ladies present.`],
      himself: [`I am a quartermaster, Edric. I find things, I count things, and I am there. It is not much of a trade, but there has never been a day when it was not wanted.`],
    },
    after: {
      court: [`Well enough. You listened to all of them, which is the half of it. The other half we shall find out next week, when it comes back.`, `That is the roll. I would have ruled one of those differently, and I shall not tell you which. It is good for you.`, `Court is risen. You were fair, and you were awake. I have known reigns that managed neither.`, `Done. They will grumble on the stairs. They always grumble on the stairs. Listen instead for what they say at the gate.`],
      mission_success: [`You are back, and all of you is here. I have counted. Well done, Edric. I shall tell the Queen before somebody tells her a larger version.`, `That is a thing put right that was wrong this morning. Not many days can say as much. Go and wash. You smell of it.`, `Handsomely done. I shall see that it is known in the town by supper. I have my methods, and they are mostly the cook.`],
      mission_fail: [`You are back. That is the part I asked for. The rest we shall mend tomorrow, or another way.`, `It did not go as it should. I have seen you lose before, Edric, and you were never beaten by it. Sit down. Eat. Then tell me.`, `Well. Not every day is ours. I have written it in pencil.`],
      battle_won: [`They are singing in the lower bailey. You should let them. I have the count of our dead and I shall give it to you in the morning, and not one hour before.`, `A victory. I have seen you win a dozen, and this is the first that was for your own people. It sits differently on you. I thought that it would.`],
      battle_held: [`It held. That is not the same as winning, and tonight it is a great deal better than the other thing. Come inside. Somebody else may count for an hour.`, `We are still here in the morning. I have won wars on less. Well, I have provisioned them.`],
      battle_lost: [`Come in, Edric. Come inside. It is lost, and you are not. I have always kept those in separate columns.`, `I have the wagons in, and the wounded, and you. That is my whole inventory tonight. It will do to begin again with.`],
      event: [`That was an hour well spent. They will talk of it till Michaelmas, and it cost us nothing but your afternoon.`, `You see? You stood in a field and ate a pie, and it has done more good than a proclamation.`, `I like to see you among them. You forget to be a king, and it suits you.`],
    },
    /* his personal line each morning, days 1 to 28 */
    morning: {
      1: `First day of the first month I have had you to myself in a house with a roof. Come and see it.`,
      2: `It is a goose this morning. And a tax collector. In that order of difficulty.`,
      3: `There are people at the gate who have walked a long way. See them yourself, Edric. Look at their hands.`,
      4: `A woman from Fenwick is on the roll. I have given her bread and a seat. I could not give her anything she wanted.`,
      5: `The envoy is back, and he has brought a list. I do not like a man who comes for people with a list.`,
      6: `The clans are coming down. I have counted the arrows twice. Eat a proper breakfast. I mean it.`,
      7: `Today, then. I shall be on the wall with the water and the bandages. Stand where they can see you.`,
      8: `We have dead to bury for the first time in forty years. Go slowly today. Everybody will be watching how you carry it.`,
      9: `Now comes the bill. It always does. Gault has sharpened three pens.`,
      10: `Saltmere's factor is below, smiling. Count your fingers after you shake hands.`,
      11: `Princess Wren says the hymn board in the chapel has the wrong numbers on it. I said I would look. I have not yet. It is a small thing.`,
      12: `Corwin is back from the river with a face I have not seen on him before. Hear him first.`,
      13: `I have counted the stores for a siege. We have enough of everything except time. And, oddly, candles.`,
      14: `They are before the wall. The children are in the undercroft with the Queen, and I have promised Tam a tally to keep. Go on.`,
      15: `They threw stones at the nursery. I have never been so angry, and I found that I had nowhere to put it down. You will know what to do with yours.`,
      16: `Lord Finch has not slept. Be gentle with him today. Forty years is a long time to be right.`,
      17: `The train for the march is forty wagons. I can do it with thirty-six. Bryn says I am not coming. We shall see.`,
      18: `Lady Crowe has asked for an hour of your court, alone, on the roll, in her own name. She has never asked for anything. I should hear it standing.`,
      19: `Somebody in this house is telling Drossen what is said in it. I would give a year of my life to be wrong. Keep it between us for now.`,
      20: `Tomorrow we cross the border. Twenty years I followed you into other people's countries. This is the first time I have wanted to go.`,
      21: `Fenwick. Bring them out, Edric. I shall have the carts ready, and blankets, and I have had the cooks make something sweet.`,
      22: `The carts are on the east road. Come up on the wall and watch them come in. I should not miss this for a kingdom, and nor should you.`,
      23: `The Prince wants to ride out again. The Queen has given me a look, and I am passing it on to you unopened.`,
      24: `I know who it is. I have been to the chapel. I am sorry, Edric. I shall bring it to court myself, and I should like you to hear all of it before you judge.`,
      25: `Osric has begun to offer terms. That is how you know that he has done the sum, and it frightened him.`,
      26: `Ser Bryn means to ask you for something this morning. He will ask badly. Hear what he means.`,
      27: `The last day before. I have nothing clever. I have counted everything there is to count. Dine with them all tonight, and let me sit and look at you.`,
      28: `It is a long way from Harkness, Edric. I shall be with the baggage. No, I shall. Go and do it. I am behind you, as usual.`,
    },
  };
  /* days 29 to 31: who does what he did, and how they sound doing it */
  const AFTER_AMBROSE = {
    morning: {
      29: [`Alys Fenn`, `Six o'clock, Your Grace. I have brought the plain coat. Master Thistlewood always said the plain one, after a bad night. I did not know who else to ask.`],
      30: [`Wilf`, `Your Grace, it's the Honours today. I have his ledger. It was open at today. He'd ruled the page already.`],
      31: [`Queen Elinor`, `Up, Edric. It is the last day of it. I have read your letters for you. He would have, so I did.`],
    },
    wilf: [`If you please, Your Grace: the green ledger says the red box comes after court. I have brought it. I am sorry it is me.`,
      `I have counted the lamps, Your Grace. He did it every night. There are sixty-two. I did not know that there were sixty-two.`,
      `He left a note in the front of the ledger. It says, "Wilf: you can add. Stop hiding it." I have stopped, Your Grace.`,
      `I don't know what the three small keys are for, Your Grace. He did not know either. It says so in the book. It says, "Ask Edric, he will not know, it will cheer him up."`,
      `The hour is your own, Your Grace. That is what I am to say. He wrote down what I am to say.`,
      `Your Grace? It is past ten. The book says I am to tell you to go to bed, and that you will not, and that I am to tell you again.`],
    elinor: [`I shall stand at your shoulder in court today. I shall not be as funny as he was. I shall be righter, and he would say so.`,
      `Eat something, Edric. I am saying it because nobody else has, and I have just understood why nobody else has.`,
      `Wren has not cried. She has been in the library since dawn with one of his ciphers. Let her be. It is how she is holding his hand.`,
      `Tam asked me who carries the arrows now. I told him to go and find out. He has been in the stores all morning with a slate.`,
      `Twenty years he gave you, and six months he gave us. I find that I am greedy. I wanted the next twenty as well.`,
      `He told me once that you hum four notes when you are thinking. You have not done it since the gate. I am listening for it.`],
    pike: [`The household is in order, Your Grace. Master Thistlewood's rounds have been divided among nine of us. It appears that it takes nine.`,
      `I have his keys, Your Grace: forty-one. I have found the use of two more. That leaves one, which I propose to keep on the ring as it is.`,
      `He and I disagreed about the candles for six months. I have had them lit tonight in every window on the east side. It is not an economy. I do not wish to discuss it.`,
      `Dinner is at the usual hour. His place is laid. Mistress Brask would not hear of anything else, and on this one occasion we are of a mind.`,
      `If Your Grace is at liberty, there is nothing that requires you before dinner. I am told that this is to be said kindly. I am doing my best.`],
    idle: [`His chair by the hall fire is empty. Nobody has moved it, and nobody has sat in it.`, `The ring of keys hangs on its nail by the buttery door.`, `The green ledger lies on the windowsill where he wrote standing up. Wilf comes and looks at it, and squares it to the edge, and goes away.`],
  };

  /* Why each ride, who asked, and what came of it.  Keys are the mission ids of hd/js/adventure.js. */
  const MISSION_WHY = {
    'bandit-camp': { asks: `Dickon Marsh, carter, at court`, why: `The wool road is how Underwall eats. Out-of-work soldiers are tolling it from a palisade in the Greenwood, and every week they are left there the town learns that the king's peace stops at the tree line.`, after: { success: `The wool carts are through by Friday. Dickon Marsh tells the story at the Hart with the king somewhat taller in it.`, fail: `The toll stands, and it has gone up. Ser Bryn asks leave to take the garrison out and do it the dull way.` } },
    'millers-daughter': { asks: `Hob Tanner, miller, who came to the Crown first and wants that known`, why: `Elspeth Tanner has been taken off the mill road for forty crowns. Pay it and every man in the Greenwood learns the price of a daughter. So the king is going himself.`, after: { success: `She is home by dark. She says that she had picked the lock twice and only stayed for the soup.`, fail: `The miller pays the forty crowns. Flour goes up by exactly that much, spread over a month.` } },
    'shrine-boar': { asks: `Father Anselm, at dinner, vaguely`, why: `A boar has taken the old shrine on the pilgrim road and gored three people. The pilgrims are the chapel's bread and the feast of Saint Orrin is near.`, after: { success: `The pilgrims walk the road again, and the almshouse eats pork for a week.`, fail: `The road is closed until the feast is past. Father Anselm says that he quite understands, and plainly does not.` } },
    'grey-pack': { asks: `The reeve of the hill farms, by letter`, why: `Wolves have come down the Greywall and are taking the drovers' sheep. The drovers are the only friends Harrowmark has on the road the clans use, and they are counting how long the king takes.`, after: { success: `Old Greyjaw's pelt hangs at the Drovers' Rest. The drovers send down a cheese that can be smelt from the gate.`, fail: `The pack is still on the hill. The drovers bring their flocks down early and say nothing, with some force.` } },
    'cold-beacon': { asks: `Ser Bryn Oakes, who would rather it were anybody else`, why: `When the Host marches east the keep is held by forty men. The beacon on the Greywall has been cold for forty years. If Drossen's scouts are below it, somebody must light it and then live beside it until the garrison comes.`, after: { success: `The beacon burned all night, and the garrison answered it. The keep can be left, and the Host can march.`, fail: `The beacon is still cold. Ser Bryn leaves twenty more men on the wall and marches twenty short.` } },
    'tax-chest': { asks: `Osbert Pell, collector of taxes; and Ser Humphrey Gault, who wants the ledger inside it rather more than is natural`, why: `Pell's strongbox went to ground in the Old Workings with a quarter's taxes and a second ledger. Whoever opens it first will know where the missing money went. It had better be the king.`, after: { success: `The box stands on the step of the dais with the mud still on it. Court tomorrow will be about what is inside.`, fail: `Ser Bryn went in afterwards and brought it out. He does not mention it. The box will be opened at court all the same.` } },
    'deep-wolves': { asks: `Gilda Marsh, charcoal burner`, why: `Something has moved into the Old Workings since the smugglers left. The charcoal burners will not go near the adit, and the smithy has charcoal for a fortnight.`, after: { success: `The burners are back at their stacks, and Hale Garrick has his charcoal.`, fail: `The burners will not go back. The smith begins burning the keep's own firewood, and Master Pike begins counting it.` } },
    'orchard-boar': { asks: `Goodwife Annet of Appleby`, why: `Wild pigs are eating the Appleby harvest as it falls, and Appleby's apples are the keep's cider and half the town's winter. It is a small matter. Ambrose says that a king is mostly made of small matters, attended to.`, after: { success: `Appleby sends up a cart of apples and the dog comes home from her sister's.`, fail: `The pigs have the orchard. Cider will be short by midwinter, and so will tempers.` } },
    'matter-of-honour': { asks: `Ser Lambert Vane, of the eastern marches, before half of Underwall`, why: `He holds that a king who fights his own battles should prove it with blunted steel on the green. He is not wrong, and the lords are watching to see whether the soldier is still a soldier.`, after: { success: `Ser Lambert yields handsomely and stands the garrison a barrel. The lords revise an opinion.`, fail: `Ser Lambert is gracious about it, which is worse. Ser Bryn has ideas about your footwork, and an hour free tomorrow.` } },
    'fold-wolves': { asks: `Old Hob, shepherd of Harrow Moor`, why: `Wolves at dusk, at the old watchtower where he pens his ewes. He asked for two men and a dog. Ambrose observes that the moor farms pay their tax in full and have never before asked for anything.`, after: { success: `Hob counts his ewes twice and is one over. He does not ask.`, fail: `Hob moves the flock down to the low fold and sits up with it himself.` } },
    'ford-toll': { asks: `Wat Millward, miller at the ford`, why: `Skarn clansmen are sitting at Miller's Ford taking a sack in five. They are not raiding. They are finding out what Harrowmark will stand for, and somebody in grey has asked them to.`, after: { success: `The clansmen go home up the hill, in no great hurry, looking back. The mill grinds.`, fail: `The clansmen keep the ford a week longer, and the thane hears that the king came and went.` } },
    'wool-cart': { asks: `The Weavers' Guild of Underwall`, why: `The first wool of the season must come through Hart's Hollow, where carts arrive lighter than they left. Twelve bales is a month of work for Tanners' Row.`, after: { success: `Twelve bales, counted in at the guild hall. The carter says the escort was not the talkative kind, and means it kindly.`, fail: `Seven bales. The guild is polite. Tanners' Row works short weeks until the next clip.` } },
    'thanes-hunt': { asks: `The thane, by custom; and Lord Finch, who says that the custom is older than the border`, why: `A hunt is how the hills take the measure of a man without anyone having to say so. Ride well and the clans remember it when the standard is argued over. Embarrass the thane and they remember that longer.`, after: { success: `The stag is down, and it was the thane's guest who turned it toward him. That will be told at every fire in the hills.`, fail: `The stag made a fool of a fourth hunt. The thane laughs, not unkindly. It will also be told at every fire in the hills.` } },
    'tally-at-thornby': { asks: `A boy from Thornby, who ran all night`, why: `Men in grey have counted the children of a Harrowmark village and have three of them by the well, to go east as wards. This is no longer something that happens in other people's countries.`, after: { success: `Three children are home in Thornby. The clerk's ledger is short three numbers, and Drossen will notice.`, fail: `They went east. The boy who ran all night is in the keep kitchen and has not spoken since.` } },
    'saltmere-ford': { asks: `Ser Corwin Hale, who counted them`, why: `A hired Saltmere company has the ford. Somebody is paying them, and while they hold it nothing reaches the keep from the south. They are also learning the ground for the engines.`, after: { success: `The company finds that its contract did not mention the king in person, and withdraws to consult it.`, fail: `The ford stays sea-green. The southern carts go round by the moor, two days longer.` } },
    'night-watch': { asks: `Ser Bryn Oakes, who has chosen himself and would rather the other man were not the king`, why: `The clans mean to cross Harrow Moor in the dark and be among the farms by morning. Two men and a lit fire at the Broken Watch can hold them until the garrison comes up at dawn.`, after: { success: `Dawn, and the garrison, and Ser Bryn saying nothing at all, which from him is a speech.`, fail: `They got through on the left. Three farms lost their barns. Ser Bryn blames himself, aloud, to nobody.` } },
    'quarry-brands': { asks: `A stonecutter's wife, at the postern gate, at night`, why: `The League has runaways penned in Greywall Quarry, and an iron in the fire. Three strokes and a bar. It is heating now, on Harrowmark's ground.`, after: { success: `They come down from the quarry with their hands unmarked. The iron is in the keep's smithy, and Hale Garrick has been asked to make something useful of it.`, fail: `Too late for some. Master Reed dresses the hands, and does not prescribe anything, because there is nothing.` } },
    'skarn-bargain': { asks: `The chief of the hill men, by a messenger nine years old, with the challenge on a stick`, why: `Hill-law: chief against chief, and the loser's people go home. It is the one bargain the clans will keep without a clerk, and it spares everyone on both sides who is not the king.`, after: { success: `He yields, and means it, and his people go home. The small messenger gets a second honey cake.`, fail: `By hill-law the ford is theirs till spring. It is a fair bargain, fairly lost, and it will be kept.` } },
    'thornby-burning': { asks: `The beacon at Thornby`, why: `A village that hid its children from the Tally is struck from the ledger, and what is struck from the ledger is burned. They are doing it with torches, tonight, as a matter of routine.`, after: { success: `Thornby stands, scorched at the edges. They have cut the hart into the lintel of every door.`, fail: `Thornby is ash. Its people are in Underwall, forty more at the gate, and nobody there is talking of peace.` } },
    'princes-first-ride': { asks: `Prince Tam, at breakfast, at length; and the Queen, who gave leave, on conditions`, why: `He is eleven, and one day the Host will be his. The orchard road is as safe as anywhere. He should see his father's country from a saddle once before he sees it from a wall.`, after: { success: `He came home with apples in his shirt and did not stop talking until he fell asleep in his soup. Ser Wat carried him up.`, fail: `He came home on Ser Wat's saddle bow, white and silent. The Queen has said nothing yet. She is choosing what.` } },
    'fen-column': { asks: `The warden of the eastern fens`, why: `Border families are walking west along the causeway with what they can carry, and a League patrol has been sent to turn them round. They chose Harrowmark. Somebody should be there when they arrive.`, after: { success: `They come in at dusk, slow and whole. Ambrose is at the gate with bread, counting heads, and for once the count goes up.`, fail: `Half came through. The rest were turned back east in the mist. The warden has their names.` } },
    'bear-at-mill': { asks: `Wat Millward, miller, from up a tree`, why: `A bear is asleep against the mill door on a week's flour, and the Host's bread for the march is ground at that mill.`, after: { success: `The mill is grinding, the cat is avenged, and the miller has not exaggerated since.`, fail: `The bear keeps the mill until it is bored. The Host's bread comes from the town ovens, and the town notices.` } },
    'granary': { asks: `Goodwife Annet, by lantern`, why: `The whole vale's harvest is in the barn at Appleby, and the League has decided that grain it cannot count shall not be eaten. If the barn burns, the vale is hungry by midwinter.`, after: { success: `The barn stands. Appleby sends word that the king is to consider himself fed for life.`, fail: `The barn is gone. Ambrose rules a new page in the ledger and heads it, in a small hand, "Winter".` } },
    'league-champion': { asks: `A herald in grey, under a flag of truce`, why: `Drossen proposes to settle a border "in the orderly manner", champion against champion. Refuse, and it is entered that Harrowmark would not stand. So Harrowmark's champion is the king.`, after: { success: `Captain Holt yields without a word, and the herald enters it. For once Drossen's own ledger says that it lost.`, fail: `It is entered against us, neatly. The border stone is moved forty yards, and everybody knows what forty yards is worth.` } },
    'hollow-ambush': { asks: `A letter, unsigned, in a good hand`, why: `It promises something to the king's advantage, at dusk, in Hart's Hollow. Everyone agrees that it is a trap. But the hand is one Ambrose has seen before, on a chapel account, and he would like to know who springs it.`, after: { success: `The trap is broken, and one of the men who set it is alive and talking. Ambrose listens for an hour and comes away very quiet.`, fail: `It was a trap, and it very nearly worked. Somebody knew which road the king would take.` } },
    'snow-on-greywall': { asks: `The drovers of the Rest`, why: `A League surveyor is measuring Greywall Pass for a road. Roads are built for armies. The drovers have been pulling his stakes up at night, and that will not serve for long.`, after: { success: `The chains and stakes come down to the keep. Princess Wren has asked for the surveyor's notebook.`, fail: `The survey is finished, and gone east. Somewhere in Drossen a clerk is costing a road.` } },
    'the-prince-and-the-boar': { asks: `Prince Tam, who did not ask at length. That is how the king knew`, why: `He has been at the pells with Ser Wat every morning for a week, and counting wagons with Ambrose every afternoon. There is a boar in the Hollow. It is time he found out what the sword is for, with his father beside him.`, after: { success: `The last blow was his. He did not cheer. He cleaned the blade as he had been shown, and then he was sick behind a tree, and Ser Wat said that was right too.`, fail: `He stood his ground until he was pulled away. He is ashamed, and should not be, and Ambrose has gone up to tell him so.` } },
    'tally-ledger': { asks: `Osbert Pell, collector of taxes, of all people`, why: `The Tally writes down every child and where each was sent. With that ledger, every ward can be found by name. Pell knows what a ledger is worth. He asked in a voice the court had not heard him use.`, after: { success: `Pell has not let go of it since. He is copying it out, large, with the names first and the numbers after.`, fail: `The clerk burned it rather than lose it. Pell says that he will build it again from the mothers, one name at a time, if it takes his life.` } },
    'wards-road': { asks: `The ledger`, why: `It says that four children go east by the fen causeway at dawn, roped together "for their safety". After the causeway is the border, and after the border the ledger has only numbers.`, after: { success: `Four children, cut loose, asleep on a cart before they reach the gate. Ambrose carries the smallest in himself.`, fail: `They are over the border. Their names are entered in the green ledger, on a page Ambrose has headed "Owed".` } },
    'back-to-back': { asks: `Ser Isolde Marrin, slightly out of breath`, why: `She followed a League patrol into the Hollow, which was brave, and was seen, which was Isolde. She has lit a fire so that the garrison can find her. So can everybody else, and the king is nearer.`, after: { success: `The garrison finds two people standing in a ring of quiet. Ser Isolde says that she had it in hand. She says thank you later, privately, and badly.`, fail: `The garrison got there. Master Reed says that she will mend, and that he would like both of you to stop doing that.` } },
    'seized-grain': { asks: `Gilda Marsh, charcoal burner, whom nobody tells where she may walk`, why: `The League has been stacking seized grain to the roof of the barrow hall while the border farms go short. It is the border's own bread, and Ambrose has already worked out how many carts it will need.`, after: { success: `Forty cartloads go back to the farms they came from. Ambrose has the tally, and it comes out even, and he is unreasonably happy.`, fail: `The grain stays under guard. The border farms go on short commons and the keep's own granary is opened to them.` } },
    'thornby-stands': { asks: `The people of Thornby, who are not leaving`, why: `The League is coming a third time, in strength, to make an example. Thornby has sharpened its hayforks and would be glad of the king, if he is passing. He is passing.`, after: { success: `Thornby stands, for the third time. They have stopped mending the scorch marks. They say they like to see them.`, fail: `Thornby is gone, and went hard. Every man of the Host knows the name of it by nightfall.` } },
    'royal-hart': { asks: `The cooks of Harrow Keep`, why: `The household means to feed its king properly, and there is an old twelve-point hart on Harrow Moor. For one clear cold hour nobody needs anything of him except his aim. Ambrose always said that he should take such hours when they were offered.`, after: { success: `Venison in the hall, and a place laid that nobody sits in. They drink to it.`, fail: `The hart is over the hill and away. Somehow nobody minds. The cooks do something with a goose that is not that goose.` } },
    'holt-at-the-ford': { asks: `The council, standing`, why: `Grey shields are in a line across Miller's Ford, and behind them the commander who signs the Tally's orders. If the line holds till morning, an army crosses. It is the king's ford and the king's river.`, after: { success: `The line is broken and the river is Harrowmark's. The orders the commander signed are found in his saddlebag and read aloud in the market.`, fail: `The line held. The Host turns out in the dark to meet what comes over at dawn.` } },
  };

  /* The four battles, for the war page: what is read before the horns and after the field. */
  const BATTLE = {
    1: { name: `The East Meadow`, day: 7,
      eve: [`There was a kingdom of wool and barley and bad roads, that had kept its own peace for forty years. Tonight, for the first time in the life of anyone under thirty, its gate is shut and barred before dark.`,
        `Six hundred clansmen are coming down out of the Greywall. They do not want to come. Drossen holds their thane's two sons in a counting-house at Fenwick, and has explained to him, in writing, what good conduct means.`,
        `Ambrose has counted the arrows twice and the bandages three times. "Every one of them is some mother's fool," he says. "So are ours. Try to send as many home as you can, of both."`],
      dawn: [`Six hundred men in undyed wool stand in the wet grass of the east meadow, and do not shout. Behind them, on a small hill, a dozen riders in black and red have set up a writing desk.`,
        `On the wall above the gate stand the bakers and weavers of Underwall, holding spears like rakes. In front of it stands the Host, and in front of the Host, its King. Hold the gate.`],
      won: [`The clans break on the gate and go back up the hill, carrying their hurt. The riders in black and red close the writing desk and are gone before the last of them reaches the trees.`, `Harrowmark's dead are laid in the chapel: the first in forty years. Ser Wat comes in last, carrying a Skarn boy with a broken leg, and will not be told that it is irregular.`],
      held: [`The gate holds. It is not handsome. By dusk the clans have drawn off to the tree line and lit their fires, and nobody on either side has the heart to go on.`, `Harrowmark's dead are laid in the chapel: the first in forty years. The riders in black and red have written it all down.`],
      lost: [`The meadow is lost and the Host is driven in through its own gate. The clans do not follow. They stand in the trampled grass and look up at the wall, and at the women on it, and then they go home.`, `It was never the keep they were sent for. It was to see whether Harrowmark would bleed. The riders in black and red have their answer, and close the desk.`],
      next: `In the morning the thane himself is at the gate, alone, under a white rag. He has come to say why.` },
    2: { name: `The Engines`, day: 14,
      eve: [`Saltmere's hired companies have come up the river in sea-green, and with them three engines of tarred timber, built and served by men in grey who measure the wall with a brass instrument and write the figure down.`,
        `Nobody hates Harrowmark here. The companies were paid six hundred crowns. The engineers have an order with a number on it. It is all perfectly regular.`,
        `The children are in the undercroft with the Queen. Ambrose has given Prince Tam a slate and the tally of the water barrels, "so that he has a post, and so do I, which is next to it."`],
      dawn: [`The first stone goes up very slowly, turning, and comes down in Wall Lane. Then they find the range.`, `The companies sit down before the wall in good order. The engines are forty paces apart. Whatever was decided in council, it begins now.`],
      won: [`The engines burn, or are broken, or stand abandoned in the mud, and the companies go back to their barges with the careful step of men whose contract has been honoured to the letter and not one inch further.`, `Late in the day a stone struck the north range, under the nursery windows. Nobody was hurt. The King stood and looked at the place for some time, and Ambrose stood beside him, and neither of them said anything.`],
      held: [`The wall is cracked in two places and the town is knocked about, and the companies are still there at dusk. But they have stopped, and their captains are sending to ask whether this was in the price.`, `Late in the day a stone struck the north range, under the nursery windows. Nobody was hurt. That is not the point, and everybody in the keep knows that it is not.`],
      lost: [`The outer wall is breached by the mill and the lower town is given up. The keep itself stands. The companies, having done what they were paid for, sit down in the ruins to wait for further instruction.`, `Late in the day a stone struck the north range, under the nursery windows. Nobody was hurt. The King saw it fall.`],
      next: `Tomorrow the King will say what Harrowmark does about a power that throws stones at a nursery. Lord Finch has not slept.` },
    3: { name: `Fenwick`, day: 21,
      eve: [`For the first time in forty years the Host of Harrowmark has crossed its own border. It marched down the Fen road in the rain, seven hundred men behind the hart banner, and nobody along the way came out to look. They have learned not to.`,
        `Ahead is Fenwick, and in the middle of Fenwick the Tally House: a plain grey building with good drains, in which some hundreds of children are fed at regular hours, and counted twice daily.`,
        `The levies of the Vale March are drawn up before it under Duke Rennick. Three years ago they were the ones counted. Marshal Varrow sits a grey horse behind them, with his own men behind him again, to keep the levies honest.`,
        `Ambrose has come with the train, thirty-six wagons, and blankets, and something sweet that he had the cooks make. "For afterwards," he says. "There is going to be an afterwards. I have provisioned for it."`],
      dawn: [`Fenwick in the grey of the morning. Ser Isolde knows the street: it is her own. The shutters are closed all down Reed Street, and behind every one of them somebody is listening.`, `Break the line. Reach the Tally House. Bring them out.`],
      won: [`The door of the Tally House is opened from outside, and for a long moment nothing happens at all. Then a child comes out, and another, and then they are all coming, in a line, in silence, each holding to the smock of the one in front, as they have been taught.`, `It is Ambrose who goes down on his knees in the road and begins asking them their names. Names, not numbers. He writes each one down. It takes him until dark, and he will not let anybody else hold the pen.`],
      held: [`The Host holds half the town, and the Tally House is in the half it holds. The children are brought out by the back wall, over the midden, while the line stands in Reed Street and takes what Varrow sends.`, `Ambrose has them in the wagons by nightfall, under the blankets. He asks each one for a name, and writes it down. Some of them have to think.`],
      lost: [`The Host is turned back from Fenwick. But the wall of the Tally House was down for an hour, and in that hour Ser Isolde and forty men brought out all that they could carry or lead: some scores, not hundreds.`, `Ambrose has them in the wagons, under the blankets, on the road home. He asks each one for a name, and writes it down. He writes "Owed" at the head of the next page, and leaves it empty.`],
      next: `Tomorrow the carts come up the east road to Harrow Keep, and half of Underwall will be on the wall to see who is in them.` },
    4: { name: `Vane's Gate`, day: 28,
      eve: [`It is a grey wall across a grey valley, and behind its gate, under a plain lintel, is kept the Great Tally: every child Drossen ever counted, with a number, in a book.`,
        `A thousand men of Osric's own stand before it in three ruled lines. Against them comes a small bright army a long way from home, with whoever the month has made its friends.`,
        `Ambrose Thistlewood has no business on a battlefield, and has been told so by the King, the Queen, Ser Bryn, and a child of nine in a letter written in cipher. He is with the baggage, counting. He has brought the ledger. "Somebody," he says, "ought to see how it comes out."`],
      dawn: [`Somebody in the rear rank is singing, not well, a song about barley. Across the valley the three ruled lines have not made a sound since they formed.`, `Break them, and the gate behind them. Everything else has been said.`],
      won: [`Near the end, when the lines were broken, the gate itself opened and Osric's Iron Guard came out of it at a walk: the last of his men, and the best. They went straight for the hart banner. The standard-bearer went down under the first of them.`,
        `The standard did not fall. A round-shouldered man with ink on his cuffs, who had no business there, had run forward from the baggage and caught the staff as it went, and he stood in the middle of the Iron Guard and held it up with both hands. The Host saw it, and came on like a river.`,
        `It was over in a quarter of an hour. The Guard was broken before its own gate, and the King of Drossen was taken, and the Great Tally was carried out into the daylight. They found Ambrose sitting against a wagon wheel with the standard across his knees. It had not touched the ground.`,
        `He died that evening, with the King beside him and the bells of a foreign town ringing for a victory. He asked whether it was won, and was told. He asked how many, and was told that as well. "Enter the standard as returned," he said. "One, in good order. You know that I cannot abide a discrepancy." Then, after a while: "It is a good house, Edric. Go home to it."`],
      held: [`Late in the day, with neither line able to move the other, the gate opened and Osric's Iron Guard came out of it at a walk. They went straight for the hart banner. The standard-bearer went down under the first of them.`,
        `The standard did not fall. A round-shouldered man with ink on his cuffs, who had no business there, had run forward from the baggage and caught the staff as it went, and he stood and held it up with both hands. The Host saw it, and closed about it, and would not be moved from that place for the Guard or for anyone.`,
        `At dusk a herald came out from the gate to say that the King of Drossen would treat. They found Ambrose sitting against a wagon wheel with the standard across his knees. It had not touched the ground.`,
        `He died that evening, with the King beside him. He asked whether it had held, and was told. "Then enter the standard as returned," he said. "One, in good order. You know that I cannot abide a discrepancy." Then, after a while: "It is a good house, Edric. Go home to it."`],
      lost: [`When the line began to go, the gate opened and Osric's Iron Guard came out of it at a walk, to finish the matter. They went straight for the hart banner. The standard-bearer went down under the first of them.`,
        `The standard did not fall. A round-shouldered man with ink on his cuffs, who had no business there, had run forward from the baggage and caught the staff as it went, and he stood and held it up with both hands. And the Host, which was breaking, saw its banner standing, and turned round.`,
        `It was not a victory. But it was not a rout either, because of that: the Host came off the field together, in its ranks, behind its standard, bringing its wounded with it; and the Iron Guard, which had been sent to destroy an army, let it go. They brought Ambrose off on a wagon tail with the staff still in his hands. It had not touched the ground.`,
        `He died that evening on the road, with the King beside him. He asked whether they had got the army away, and was told. "Then enter the standard as returned," he said. "One, in good order. You know that I cannot abide a discrepancy." Then, after a while: "It is a good house, Edric. Go home to it."`],
      next: `The King rides home through the night, beside a wagon. In the morning there will be a court, because there is always a court, and a chair by the hall fire with nobody in it.` },
  };

  // one story: a lost field is fought again (the war page should offer the battle again and not report it)
  for (const n in BATTLE) { BATTLE[n].retry = [`That is not how this day is told. The horns call the line back, and it forms again.`]; BATTLE[n].lost = BATTLE[n].retry; BATTLE[n].canon = n === '2' ? 'held' : 'won'; }
  /* The last line of each day: what tomorrow holds. */
  const TOMORROW = {
    1: `Tomorrow: a goose, a tax collector, and drovers who came home from the border counted.`,
    2: `Tomorrow there are strangers at the gate, from the Fen March. Ambrose says to look at their hands.`,
    3: `Tomorrow a weaver of Fenwick is on the roll. She has asked for nothing but to be heard.`,
    4: `Tomorrow the envoy of Drossen comes back, and he is bringing a list.`,
    5: `The watch on the Greywall has lit a fire. Tomorrow the council will want to know what the King means to do.`,
    6: `Tomorrow, at dawn, the clans will be in the east meadow. The roll has one matter on it.`,
    7: `Tomorrow the thane comes to the gate alone, and Harrowmark buries its first dead in forty years.`,
    8: `Tomorrow the bill comes in. And Osbert Pell's strongbox is to be opened before the court.`,
    9: `Tomorrow Master Kemp of Saltmere asks for an audience. He is said to be smiling.`,
    10: `Tomorrow: the goose again. And Princess Wren has a question about the chapel's hymn board.`,
    11: `Ser Corwin is overdue from the river. Tomorrow, with luck, he will say what he found there.`,
    12: `Tomorrow the council must choose how Harrow Keep stands a siege. Ambrose is counting the stores tonight.`,
    13: `Tomorrow the companies sit down before the wall. The children sleep in the undercroft tonight.`,
    14: `Tomorrow the King will answer a stone thrown at a nursery. Nobody in the keep is asleep.`,
    15: `Tomorrow Lord Finch asks to be heard, on a matter of forty years. And the Prince has a pony saddled.`,
    16: `Tomorrow Saltmere comes back up the river, under a white flag this time.`,
    17: `Tomorrow Lady Crowe has asked for an hour of the court in her own name.`,
    18: `Tomorrow Ser Isolde will ask for something. And Ambrose wants a word about who was in the room.`,
    19: `Tomorrow the man in the third cell will be named, and the council chooses its road into Fenwick.`,
    20: `Tomorrow the Host crosses the border, for the first time in forty years.`,
    21: `Tomorrow the carts come home up the east road. Be on the wall for it.`,
    22: `Tomorrow there are children to be given back to their mothers, and one mother who has been waiting since the fourth day.`,
    23: `Tomorrow Ambrose brings a matter to court himself. He has asked that the chapel be kept open.`,
    24: `Tomorrow Drossen sends terms. They will be very reasonable.`,
    25: `Tomorrow Ser Bryn means to ask for something. And three drovers have seen a white stag.`,
    26: `Tomorrow the allies are counted, and after it the long eve: everyone in the hall.`,
    27: `Tomorrow: Vane's Gate.`,
    28: `Tomorrow there will be a court, because there is always a court. His chair is by the hall fire.`,
    29: `Tomorrow: the Honours for the Dead, on the east meadow, where the first of them fell. The King is to speak.`,
    30: `Tomorrow is the last day on the roll. Lord Finch will read it himself.`,
    31: `The roll is closed. Leave the gate open.`,
  };

  return { AMBROSE, AFTER_AMBROSE, MISSION_WHY, BATTLE, TOMORROW, SCENES: {}, KNIGHTS, SEATS, GOSSIP, C, DAYS, FILL, WRITS, NAMES, POOL, SAY, WHO, MENUS };
})();
