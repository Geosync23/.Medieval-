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
    text: ['The miller has raised his weir by two feet. The mill now grinds through the dry weeks, and Underwall has flour. Below the weir the river is a damp suggestion and the fishermen have nets full of mud.',
      '"I have a charter," says the miller. "We have children," say the fishermen. Both produce the item in question.'],
    advice: [['Lord Finch', 'The charter of your grandfather grants the mill "sufficient water". It does not say sufficient for what. It never does.'], ['Ser Humphrey Gault', 'The mill pays forty crowns a year. The fishermen pay in fish.']],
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
    text: ['The goose was hatched in the Pyke yard and has lived two years in the Sedge yard, which has the pond. Each household regards the other as a thief of long standing.', 'The goose regards the court. It is a large goose.'],
    advice: [['Lord Finch', 'In the matter of Aldwin\'s Heifer the animal was kept by the Crown until judgment. I mention it only as precedent.'], ['Rowan Tuck', 'Shall I announce the goose, Your Grace? I have no style for a goose.']],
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
    text: ['Master Pell collects everything that is owed, on the day it is owed, from people who have until now been owed some patience. He has taken a loom, two pigs and a wedding chest in lieu.', 'Master Pell, at the back, holds a ledger and the expression of a man who is right.'],
    advice: [['Ser Humphrey Gault', 'Receipts are up a fifth since his appointment. I would ask Your Grace to weigh that. I have weighed it. It is heavy.'], ['Father Anselm', 'The wedding chest was the Aldous girl\'s. She was married over a barrel.']],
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
    text: ['The box is recovered, a third lighter. The ledger is recovered whole. It records, in Pell\'s neat hand, a great many small sums that never reached the treasury, and where they went instead: timber, lime, masons\' wages. For three years Osbert Pell has been quietly rebuilding the walls of Fenwick, which the old king would not pay for.'],
    advice: [['Ser Humphrey Gault', 'It is theft. It is extremely well-documented theft.'], ['Queen Elinor', 'It is also the only wall between Drossen and your barley. I would think before I hanged him.']],
    options: [
      { t: 'Pardon him, and pay for the rest of the wall openly.', tone: 'kind', fx: { treasury: -150, commons: 3, host: 3, nobles: -2 }, flags: ['fenwick_walls', 'pell_pardoned'], out: 'Pell weeps, briefly and neatly, and asks for a receipt.' },
      { t: 'Fine him the full sum. The wall stands as it is.', tone: 'stern', fx: { treasury: 120, commons: -2 }, flags: ['pell_fined'], out: 'The law is satisfied. The wall is two thirds of a wall.' },
      { t: 'Make him Treasurer\'s clerk, where Ser Humphrey can watch him.', tone: 'shrewd', fx: { treasury: 40, nobles: -1 }, flags: ['fenwick_walls', 'pell_clerk'], out: 'The two men regard each other across the ledger like cats across a fish.' },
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

  /* ------------------------------------------------ Drossen and Fenwick (main plot, week one) ------------------------------------------------ */
  add({ id: 'envoy1', who: 'Ser Casimir Vey, envoy of Osric, King of Drossen, Protector of the Vale and Fen Marches.',
    text: ['He is courteous, grey, and precise. King Osric sends his cousin of Harrowmark warm congratulation on his accession, a gift of six Drossen hounds, and a small matter of housekeeping: the border at Fenwick was drawn in haste, long ago. A commission of clerks might "clarify" it. Drossen will supply the clerks.'],
    advice: [['Lord Finch', 'That is word for word how the Fen March began, Your Grace. I kept the letter.'], ['Ser Humphrey Gault', 'They are very good hounds.']],
    options: [
      { t: 'The border is where my grandfather put it. Keep your clerks.', tone: 'soldierly', fx: { drossen: -10, host: 3, nobles: -1 }, flags: ['envoy_refused'], later: [{ in: 5, id: 'envoy2' }], out: '"I shall convey Your Grace\'s clarity," says the envoy. He leaves the hounds.' },
      { t: 'A joint commission: our clerks and theirs, meeting here.', tone: 'shrewd', fx: { drossen: 4, nobles: 2 }, flags: ['envoy_commission'], later: [{ in: 5, id: 'envoy2' }], out: 'The envoy bows. He seems, very slightly, disappointed to have been understood.' },
      { t: 'We shall consider it. Thank the king for the hounds.', tone: 'fair', fx: { drossen: 2 }, flags: ['envoy_stalled'], later: [{ in: 5, id: 'envoy2' }], out: 'Considering is free, Lord Finch remarks afterwards. It is the only thing about Drossen that is.' },
    ] });
  add({ id: 'fen0', who: 'No petitioner. The captain of the gate, with a report.',
    text: ['Forty people came down the east road at dawn with handcarts: families from the Fen March, which has been Drossen\'s since the spring. They say the new lords count everything. Grain, children, hours. They are camped outside the town ditch and have asked for nothing yet.'],
    advice: [['Father Anselm', 'They will ask by Friday, Your Grace. People always wait until the children are hungry, out of politeness.'], ['Ser Humphrey Gault', 'Forty mouths is a week of the granary in a season.']],
    options: [
      { t: 'Feed them from the granary and find them roofs.', tone: 'kind', fx: { commons: 2, church: 3, granary: -1 }, flags: ['refugees_in'], out: 'By evening there are Fen children on the chapel steps, being counted by nobody.' },
      { t: 'They may camp and work. No dole.', tone: 'fair', fx: { church: -1, commons: 1 }, flags: ['refugees_camp'], out: 'The camp stays. It acquires a cookfire, a washing line and, somehow, a goat.' },
      { t: 'Move them on. We cannot keep every stray Drossen makes.', tone: 'stern', fx: { church: -4, commons: -2, granary: 0 }, flags: ['refugees_out'], out: 'They go west, slowly. Father Anselm does not come to dinner.' },
    ] });
  add({ id: 'fen1', who: 'Alderman Jory Braddock, of Fenwick, for the town.',
    text: ['Fenwick is two days east: four hundred people, a wool market and a wall that was old when your grandfather was young. Drossen riders have been on the common three times this month, measuring. The alderman asks for a garrison: fifty men, until spring.'],
    advice: [['Ser Bryn Oakes', 'Fifty men in Fenwick is fifty I haven\'t got here. But it\'s where I\'d put them.'], ['Ser Humphrey Gault', 'Fifty men for a winter is four hundred crowns. Fenwick\'s whole tax is three hundred.']],
    options: [
      { t: 'Fifty men. They march tomorrow.', tone: 'soldierly', fx: { treasury: -120, host: 2, drossen: -6, commons: 2 }, flags: ['fenwick_garrison'], out: 'The alderman tries to kiss your hand and gets Lord Finch\'s by mistake.' },
      { t: 'Twenty, and arms for the townsmen.', tone: 'shrewd', fx: { treasury: -50, drossen: -3, commons: 1 }, flags: ['fenwick_arms'], out: 'It is less than he asked and more than he expected. He takes it and goes before it shrinks.' },
      { t: 'Not yet. Send to me if they do more than measure.', tone: 'fair', fx: { commons: -1, drossen: 2 }, flags: ['fenwick_waited'], out: '"If they do more than measure, Your Grace," says the alderman, "I don\'t know that I\'ll be sending anything."' },
    ] });
  add({ id: 'envoy2', who: 'Ser Casimir Vey, envoy of Drossen. He has not brought hounds.',
    text: ['King Osric notes with regret the unsettled state of the Fenwick border, and the presence there of armed men, whoever\'s they may be. For the peace of both realms Marshal Varrow has been asked to "secure" the common. Harrowmark need do nothing. Harrowmark is asked, with every courtesy, to do nothing.'],
    advice: [['Lady Crowe', 'Varrow left Drossen six days ago. This is not a warning, Your Grace. It is a receipt.'], ['Queen Elinor', 'Write to my aunt tonight. And then, Edric, go and be what you are.']],
    options: [
      { t: 'Tell your king that Fenwick is mine, and I am coming to it.', tone: 'soldierly', fx: { drossen: -15, host: 4, commons: 3 }, flags: ['war_declared'], out: 'The envoy bows for the last time. "I believe His Grace rather hoped you would."' },
      { t: 'Harrowmark protests in the strongest terms, in writing.', tone: 'fair', fx: { drossen: -4, nobles: 2, host: -2 }, flags: ['war_protested'], out: 'Lord Finch drafts it beautifully. It will be read, somewhere, by someone.' },
    ] });
  add({ id: 'fen2', who: 'Alderman Braddock of Fenwick. He has ridden two days without stopping, and it shows.',
    text: ['Marshal Varrow is on Fenwick common with a flying column: perhaps a hundred horse and foot. He has sent in terms. The town may open its gates and be "protected", or it may not. The alderman left by the river gate with the town seal sewn into his coat. He puts it on the step of the dais.', '"We held the old king\'s peace for thirty years, Your Grace, and paid for the privilege. I am asking what it bought."'],
    advice: [['Ser Humphrey Gault', 'A campaign is nine hundred crowns we do not have.'], ['Ser Bryn Oakes', 'The Host can be at Fenwick by dawn tomorrow. A hundred of ours for a hundred of theirs. I\'ve had worse odds with you. So have they.'], ['Lord Finch', 'If Fenwick opens its gates, Your Grace, every town east of the Harrow will know the price of yours.']],
    options: [
      { t: 'Sound the muster. We march tonight; I lead.', tone: 'soldierly', fx: { host: 5, commons: 4, treasury: -150, nobles: -2 }, flags: ['march_fenwick'], out: 'The hall is very still, and then very loud. Rowan Tuck has to announce it twice.' },
      { t: 'The Host marches under Ser Bryn. A king\'s place is here.', tone: 'fair', fx: { host: -2, nobles: 3, treasury: -150 }, flags: ['march_fenwick', 'king_stayed'], out: 'Ser Bryn looks at you for a long moment. "As you say. I\'ll saddle your horse anyway. You\'ll want it by midnight."' },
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
    text: ['Queen Maud of Aurenne greets her niece\'s husband and proposes, in eleven clauses, the betrothal of the Princess Wren to her grandson, Prince Aymer, who is fourteen and said to be musical. Aurenne\'s friendship would, of course, follow the blood.', 'Princess Wren, in the gallery, has a copy of the treaty. She is making notes in the margin.'],
    advice: [['Queen Elinor', 'My aunt will help us against Drossen for this and for nothing less. I know her. I also know Aymer. He is musical.'], ['Princess Wren', 'Clause seven gives them the wool staple for twenty years. Has anybody read clause seven?']],
    options: [
      { t: 'We are honoured, and will answer when the princess has finished reading it.', tone: 'shrewd', fx: { aurenne: 3, spirits: 2 }, flags: ['match_pending'], out: 'The ambassador looks up at the gallery. The princess looks back. He is the first to look away.' },
      { t: 'Agreed in principle.', tone: 'fair', fx: { aurenne: 15, nobles: 3, spirits: -4 }, flags: ['match_agreed'], out: 'The harpist plays. Upstairs a door is closed, not quite slammed, with great control.' },
      { t: 'My daughter is twelve. Ask me again when she is not.', tone: 'kind', fx: { aurenne: -10, spirits: 5, commons: 1 }, flags: ['match_refused'], out: 'The ambassador withdraws to compose a letter. The queen says only, "Well. Now we shall have to be clever instead."' },
    ] });

  /* ------------------------------------------------ one-off cases ------------------------------------------------ */
  add({ id: 'loaves', who: 'The ale-conner and bread-weigher of Underwall, against Ned Crumb, baker.',
    text: ['The penny loaf is to weigh sixteen ounces. Ned Crumb\'s weighs fourteen and a half. The baker pleads the price of flour, the damp, and a philosophical position that a loaf is more than its weight.'],
    advice: [['Lord Finch', 'The customary penalty is to be drawn through the town on a hurdle with the loaf about his neck.'], ['Father Anselm', 'He does give the stale ones to the almshouse. Fourteen and a half ounces of them.']],
    options: [
      { t: 'The hurdle. Custom is custom.', tone: 'stern', fx: { commons: 2, spirits: 1 }, out: 'It is the best-attended event in Underwall since the old king\'s funeral, and rather jollier.' },
      { t: 'A fine, and he bakes the difference for the almshouse.', tone: 'fair', fx: { church: 2, treasury: 5 }, out: 'The baker thanks you. The crowd, deprived of a hurdle, disperses slowly.' },
      { t: 'Sixteen ounces from tomorrow, and we shall say no more.', tone: 'kind', fx: { commons: -1, spirits: 1 }, out: 'The bread-weigher puts away his scales with the air of a man whose craft has been insulted.' },
    ] });
  add({ id: 'stones', who: 'Ser Odo Varley and Ser Odo Varley, cousins, knights, neighbours.',
    text: ['A boundary stone between their manors has moved forty yards in the night. It has done this three times, in alternating directions. Each Ser Odo suspects the other. Each has brought a map. The maps are identical, and both wrong.'],
    advice: [['Lord Finch', 'The survey of your great-grandfather puts the line through the middle of a pond that is no longer there.'], ['Pip', 'Nuncle, give each of them the other\'s land. Then they may steal their own back and be content.']],
    options: [
      { t: 'The stone goes back. The next man to move it carries it to Fenwick on his back.', tone: 'stern', fx: { nobles: -1, commons: 1 }, out: 'The stone stays put. It is a very heavy stone and a very long way.' },
      { t: 'Split the forty yards. Each pays for half a new wall.', tone: 'fair', fx: { nobles: 1 }, out: 'They leave by separate doors, which takes some arranging.' },
      { t: 'The disputed strip is forfeit to the Crown. I shall keep geese on it.', tone: 'shrewd', fx: { nobles: -3, treasury: 15, spirits: 3 }, out: 'For the first time in twenty years the two Ser Odos are in perfect agreement about something.' },
    ] });
  add({ id: 'weather', who: 'Wulf Garth, cottar, who wishes to register a complaint.',
    text: ['It has rained on his hay four years running, always in the week he cuts it, and never on the hay of his neighbour, who is a worse man. He does not ask for money. He wishes it written down by someone in authority.'],
    advice: [['Lord Finch', 'There is, strictly, no precedent for a complaint against the weather. There is no bar to one either.'], ['Father Anselm', 'I believe the proper court is rather higher than this one, Your Grace.']],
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
    text: ['The boy turned up at the forge three weeks ago and has worked the bellows for bread since. He is somebody\'s runaway apprentice, plainly, with four years of his indenture to run, and somebody will want him back. Garrick says he has the best hands he has seen in thirty years and asks the Crown not to ask.'],
    advice: [['Lord Finch', 'An indenture is a contract, Your Grace. The kingdom is made of them.'], ['Ser Bryn Oakes', 'Look at his back before you send him anywhere.']],
    options: [
      { t: 'The Crown buys out his indenture, whoever holds it.', tone: 'kind', fx: { treasury: -30, commons: 2, host: 1 }, flags: ['smith_boy'], out: 'The boy says his name is Col. That makes two Cols. Master Pike is already unhappy about it.' },
      { t: 'I did not see him. Garrick, neither did you.', tone: 'shrewd', fx: { nobles: -1, commons: 1 }, flags: ['smith_boy'], out: 'Lord Finch finds something of great interest in the ceiling.' },
      { t: 'Find his master and send him home.', tone: 'stern', fx: { commons: -2, nobles: 1 }, out: 'Garrick says nothing. The gate hinges go unmended for a fortnight.' },
    ] });
  add({ id: 'debts', who: 'Master Anselm Rook, wool factor, concerning the debts of Ser Isolde Marrin.',
    text: ['Ser Isolde owes him sixty crowns for a horse. The horse is dead, having been ridden, the factor says, at something no horse should be ridden at. Ser Isolde says it was a ditch, that the horse agreed at the time, and that she won.'],
    advice: [['Ser Isolde Marrin', 'It was a very wide ditch, Your Grace.'], ['Ser Humphrey Gault', 'A knight\'s debts are her own. I wish that were more widely understood.']],
    options: [
      { t: 'The Crown pays. I need her mounted.', tone: 'soldierly', fx: { treasury: -60, host: 2 }, out: 'Ser Isolde swears to repay it in service. Ser Bryn mutters that she will repay it in horses.' },
      { t: 'She pays from her wages, a crown a week.', tone: 'fair', fx: { nobles: 1 }, out: 'Sixty weeks. She does the sum on her fingers and visibly resolves to capture someone rich.' },
      { t: 'The factor sold a horse to a knight. He knew the risk.', tone: 'shrewd', fx: { commons: -2, host: 1 }, out: 'The wool factors of Underwall quietly revise their terms for knights, upward.' },
    ] });

  /* which cases are set down for which morning (others arrive through "later") */
  const DAYS = {
    1: ['weir1', 'loaves', 'envoy1'],
    2: ['goose1', 'woolroad', 'pell1'],
    3: ['widow1', 'fen0', 'stones'],
    4: ['fen1', 'cell1', 'wolves'],
    5: ['aurenne1', 'bell'],
    6: ['fen2', 'debts'],
    7: [],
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
    'Prince Tam': ['When can I have a real sword? Ser Wat says when I\'m as tall as his shield. That\'s NEVER.', 'I named the hounds. Do you want to know their names? They\'re all Biter. Except one.'],
    'Father Anselm': ['The Fen folk are on the chapel steps again, Your Grace. I have not the heart to count them.', 'I find I am well informed, Your Grace. People tell a priest things. I try to forget the dull ones.'],
    'Brother Tam Oswin': ['The princess has borrowed the treaty rolls again. All of them. She returns them corrected.'],
    'Dame Ottilie': ['The princess is reading. The prince is not. I leave Your Grace to guess which worries me more.'],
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
    ['march_fenwick', 'Nobody lingers tonight. The smithy can be heard from the hall: hammer, hammer, hammer.'],
  ];
  return { SEATS, GOSSIP, C, DAYS, FILL, WRITS, NAMES, POOL, SAY, WHO, MENUS };
})();
