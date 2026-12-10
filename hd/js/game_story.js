'use strict';
/*
 * The written story for days 8 to 30 (docs/DESIGN.md, section 9), loaded after game_data.js.  It only adds
 * to GameData: cases in C, the roll in DAYS, writs, gossip, fill cases, and WRITTEN = 30.
 *
 * Cases follow the format at the top of game_data.js.  Two additions, both handled in this file:
 *   - who / text / advice / options may be written as S => value.  add() turns them into getters that read
 *     Game.S, so the court UI needs no change and a card can speak to what the player did.
 *   - a writ may carry `from` (first day it can be in the box) and `when: S => bool`.
 *
 * GameStory.dawn() runs at every change of day (and once at load).  It
 *   1. puts the day's spine cases (KEY) at the front of the queue, so replies from the map table can never
 *      push a battle report or the reckoning off a five-matter roll;
 *   2. refills GameData.WRITS in place with the writs that may be signed today;
 *   3. brings an estate's trouble to court when that estate has fallen below 25.
 * Battles are not joined to the game yet: the morning after each battle day (8, 15, 22, 29) the first case
 * asks the player how it went and sets battleN_won | battleN_held | battleN_lost.
 */
const GameStory = (function () {
  const D = GameData, C = D.C;
  const add = c => {
    for (const k of ['who', 'text', 'advice', 'options']) if (typeof c[k] === 'function') { const f = c[k]; Object.defineProperty(c, k, { get: () => f(Game.S), enumerable: true }); }
    C[c.id] = c;
  };
  const B = (S, n) => S.flags['battle' + n + '_won'] ? 0 : S.flags['battle' + n + '_lost'] ? 2 : 1;      // 0 won, 1 held, 2 lost
  const did = (S, ...ids) => ids.some(id => S.missions && S.missions[id] === 'success');
  const M = S => S.map || {};
  const NOTE = `(The battle is not yet joined to the court. Say here how it went, and the story will follow.)`;

  /* =========================================================================================================
   * WEEK TWO: the price (days 8 to 14)
   * ========================================================================================================= */
  add({ id: 'funeral', who: `Father Anselm, for the dead of the wall.`,
    text: S => [`${['Nineteen', 'Twenty-six', 'Forty-four'][B(S, 1)]} men of the garrison and the town levy lie in the chapel under their cloaks. They are to be buried at noon. In the meadow the clans are burying theirs, and have asked for nothing.`, `The chaplain asks what the Crown will do for the households they leave.`],
    advice: [[`Ser Humphrey Gault`, `A pension is four crowns a household. This year, and every year. I say only that it is every year.`], [`Ser Bryn Oakes`, `Whatever you say here, the ones still standing will have it by tonight.`]],
    options: [
      { t: `Four crowns a year to each household, for as long as there is a Crown.`, tone: 'kind', fx: { treasury: -90, host: 4, commons: 2 }, flags: ['pensions'], out: `Ser Humphrey opens a new page in the ledger. He rules the columns very straight.` },
      { t: `A mass, a stone with their names on it, and their pay to the day they fell.`, tone: 'fair', fx: { treasury: -25, church: 2, host: 1 }, out: `The mason asks for the names by Thursday. Ser Bryn has them by heart.` },
      { t: `Their pay to the day they fell. The Crown is at war and must count.`, tone: 'stern', fx: { host: -3, nobles: 1 }, out: `It is paid out at the chapel door, in silence, to whoever has come for it.` },
    ] });
  add({ id: 'cost1', who: `Ser Humphrey Gault, Treasurer, with the bill for the defence of the keep.`,
    text: [`Holding the wall cost four hundred and twelve crowns, and the Saltmere companies are said to be hiring. The Treasurer has it itemised to the horseshoe. He would like to know where the money is to come from, since it has already gone.`],
    advice: [[`Lord Finch`, `Your father levied a war tenth twice. The second time the town paid in bad coin and worse temper.`], [`Lady Crowe`, `Saltmere lends at twelve in the hundred and remembers at twenty.`]],
    options: [
      { t: `A war tenth on the town. Everyone under the wall is under the wall.`, tone: 'stern', fx: { treasury: 220, commons: -5 }, flags: ['war_tenth'], out: `It is cried in the market at noon. The market listens with its arms folded.` },
      { t: `The lords will make a free gift. They may choose the sum; I shall choose whether it is enough.`, tone: 'shrewd', fx: { treasury: 160, nobles: -5 }, out: `It is the least free gift in the history of the realm. It arrives promptly.` },
      { t: `Borrow from Saltmere against the wool clip.`, tone: 'fair', fx: { treasury: 300, saltmere: 4 }, flags: ['salt_loan'], out: `The factor has the contract in his sleeve already. He had three, he says, for different sums.` },
      { t: `Sell the old king's hunting plate.`, tone: 'soldierly', fx: { treasury: 120, nobles: -1, spirits: 2 }, out: `A hundred and twenty crowns. Most of it had boars on. Nobody in the family will miss the boars.` },
    ] });

  /* ---- the Drossen envoy, third and fourth visits ---- */
  /* ---- Pell's Ledger, third to fifth visits ---- */
  const HALLOW = [
    { t: `Arrest Lord Hallow. What he built with it can be sold for stone.`, tone: 'stern', fx: { nobles: -6, commons: 4, treasury: 120 }, flags: ['hallow_caught'], out: `He is taken at his own table. Maud Kettle gives him the second cell, which has the window.` },
    { t: `He repays it in spears: a hundred and twenty at the next muster, at his own cost.`, tone: 'shrewd', fx: { host: 4, nobles: -2 }, flags: ['hallow_paid'], out: `Lord Hallow agrees with great warmth. He had expected the first option.` },
    { t: `Say nothing until the war is done. Then say it.`, tone: 'fair', fx: { nobles: 1, commons: -2 }, flags: ['hallow_free'], out: `Lady Crowe puts the page in the box she keeps for later. It is a large box.` },
  ];
  add({ id: 'pell4',
    who: S => (S.flags.pell_clerk || S.flags.pell_pardoned) && !S.flags.hallow_caught && !S.flags.hallow_paid && !S.flags.hallow_free ? `Osbert Pell and Ser Humphrey Gault. They have come in together, which has not happened before.` : `Ser Humphrey Gault, Treasurer. He has come to speak for Osbert Pell, and is as surprised as anyone.`,
    text: S => (S.flags.pell_clerk || S.flags.pell_pardoned) && !S.flags.hallow_caught && !S.flags.hallow_paid && !S.flags.hallow_free
      ? [`Set to the war accounts, Pell has found that the Host buys its oats at twice the market price from a single victualler: Lord Piers Hallow, who also sits on the council that approves the price.`, `Ser Humphrey has checked the sums three times in the hope of finding Pell wrong.`]
      : [`The quarter's receipts are down by a third. ${S.flags.pell_gone ? 'Since Pell was dismissed, nobody collects.' : 'Pell now collects exactly what the roll says and not one farthing of judgment more.'} The wards have noticed, and have stopped paying on the day.`, `The Treasurer asks that the collector be given back his office and his discretion. He asks it standing very straight.`],
    advice: S => (S.flags.pell_clerk || S.flags.pell_pardoned) && !S.flags.hallow_caught && !S.flags.hallow_paid && !S.flags.hallow_free
      ? [[`Ser Humphrey Gault`, `He is right, Your Grace. I say it freely. I have also said it several times to the wall of my chamber, to get used to it.`], [`Lord Finch`, `Lord Hallow brings sixty spears to the muster. I mention the number and not the principle.`]]
      : [[`Ser Humphrey Gault`, `I do not like him. I have never liked him. The books like him, and I work for the books.`], [`Father Anselm`, `The wards would sooner pay a neighbour than a stranger, Your Grace. They would sooner pay nobody, but that is not on offer.`]],
    options: S => (S.flags.pell_clerk || S.flags.pell_pardoned) && !S.flags.hallow_caught && !S.flags.hallow_paid && !S.flags.hallow_free ? HALLOW : [
      { t: `Pell is restored, with a clerk's chain and the Treasurer's eye on him.`, tone: 'shrewd', fx: { treasury: 80, commons: -3 }, flags: ['pell_clerk'], out: `Pell accepts the chain as other men accept a sentence, and is at his desk within the hour.` },
      { t: `Each ward chooses its own collector and answers for the sum.`, tone: 'kind', fx: { commons: 4, treasury: -40, nobles: -2 }, flags: ['ward_collectors'], out: `Six wards hold six elections. Tanners' Row elects a woman who has never been owed money and not been paid.` },
      { t: `Ser Humphrey may collect in person. He has the face for it.`, tone: 'stern', fx: { treasury: 50, nobles: -3, spirits: 2 }, out: `He does it for one week. He collects everything, and comes back a quieter man.` },
    ] });
  /* ---- the Fen folk ---- */
  add({ id: 'refugees2',
    who: S => S.flags.refugees_in ? `The Fen folk of the chapel steps, by their spokeswoman, Gytha Reed-Cutter.` : S.flags.refugees_out ? `Father Anselm, for the Fen folk who were sent west.` : `The guild of stallholders of Underwall, against the camp at the town ditch.`,
    text: S => S.flags.refugees_in ? [`There are a hundred and ten of them now. They have eaten the Crown's bread for six days and would like to stop. They ask for the waste ground by the tannery to build on, and offer in return twenty men for the Host and the draining of the town ditch, which they say is a disgrace.`]
      : S.flags.refugees_out ? [`They got as far as the Greenwood. The men on the wool road took what they had, which was not much, and they have come back down the east road because there was nowhere else to come. There are a hundred and ten now. Two of the old people did not come back.`]
      : [`The camp has a hundred and ten people in it and has become a market. Fen women sell eels, baskets and mending at half the town's price and pay no stall toll, being outside the ditch. The guild asks that the camp be moved or made to pay.`],
    advice: S => S.flags.refugees_out ? [[`Father Anselm`, `I do not ask the Crown to be sorry, Your Grace. I ask it for a barn.`], [`Ser Humphrey Gault`, `A hundred and ten mouths is a fortnight of the granary by spring.`]]
      : [[`Ser Bryn Oakes`, `Fen men can dig, pole a boat and go without. I can use all three.`], [`Ser Humphrey Gault`, `Waste ground is still ground. It has a value. I have it written down.`]],
    options: S => S.flags.refugees_out ? [
      { t: `The tithe barn, and bread until they can work.`, tone: 'kind', fx: { church: 4, granary: -1, commons: 1 }, flags: ['fen_settled'], out: `Father Anselm carries the key down himself. He is back at dinner that night, at his old place.` },
      { t: `They may camp at the ditch and work for their keep.`, tone: 'fair', fx: { church: 1, commons: -1 }, flags: ['fen_camp'], out: `The camp goes up again where it was. The washing line is the first thing rebuilt.` },
      { t: `The answer has not changed.`, tone: 'stern', fx: { church: -5, commons: -2, spirits: -3 }, flags: ['fen_gone'], out: `They are not seen on the east road again. Nobody at court asks where they went.` },
    ] : [
      { t: `The waste ground is theirs, as Fen Row, by charter. The twenty men report to Ser Bryn.`, tone: 'shrewd', fx: { host: 2, commons: -1, church: 2 }, flags: ['fen_settled', 'fen_levy'], out: `The first house is up in four days. It is on stilts. Nobody has liked to tell them it is not needed here.` },
      { t: `They pay the stall toll like anyone, and stay where they are.`, tone: 'fair', fx: { treasury: 15, commons: 1 }, flags: ['fen_camp'], out: `The toll is paid in eels. Ser Humphrey accepts them at the market rate and is seen carrying the bucket himself.` },
      { t: `The town comes first. The camp moves beyond the mill.`, tone: 'stern', fx: { commons: 2, church: -3 }, flags: ['fen_camp', 'fen_moved'], out: `It moves a mile. The eels are now a mile further off, and a farthing dearer.` },
    ] });
  add({ id: 'refugees3', who: `Serjeant Hob Carter, from the east gate. He asks for orders.`,
    text: S => [`The countryside is coming in. Carts, beasts, beds on barrows: every farm between here and the Harrow, and the hill villages behind them. The serjeant counted six hundred by first light and then stopped counting and sent for you.`,
      S.flags.fen_settled ? `Fen Row is taking in whom it can. They say they know how it is done.` : S.flags.fen_gone ? `There is nobody now at the town ditch who has done this before and could show them how.` : `The camp at the ditch has doubled in a night.`],
    advice: [[`Ser Bryn Oakes`, `Every soul inside the wall is a mouth and a thing to trip over. Every soul outside it is the companies' to herd at the gate.`], [`Mistress Brask`, `I can feed six hundred or I can feed the hall. Tell me which, Your Grace, and I'll not ask twice.`]],
    options: [
      { t: `Open the lower bailey. They come inside the keep.`, tone: 'kind', fx: { commons: 5, church: 3, granary: -2, nobles: -3, host: -1 }, flags: ['folk_inside'], out: `By dusk there are cows in the tilt yard and children on the wall-walk. Ser Bryn posts a guard on the well and says nothing more about it.` },
      { t: `Into the town. Every house under the wall takes a family.`, tone: 'fair', fx: { commons: -2, granary: -1, church: 1 }, flags: ['folk_town'], out: `It is cried at the market cross. Underwall grumbles, shifts over, and makes room, in that order.` },
      { t: `The able come in and carry a spear. The rest go west to Aurenne's border.`, tone: 'stern', fx: { host: 3, commons: -4, church: -4, aurenne: -3 }, flags: ['folk_sorted'], out: `The gate takes all day. The serjeant does it himself and does not put a younger man to it.` },
    ] });

  /* ---- Saint Orrin's and other matters to settle in person ---- */
  add({ id: 'reliquary', who: `Father Anselm, concerning the road to Saint Orrin's.`,
    text: [`The old priory of Saint Orrin has no brothers left, only a reliquary, and pilgrims who still walk out to it on the saint's day. This year a boar has the shrine on the road. It has gored two pilgrims and a seller of relics, and it is the size, the chaplain says vaguely, of a hay cart.`],
    advice: [[`Queen Elinor`, `Your brother was told not to annoy a boar. I am telling you the same, and expecting the same result.`], [`Ser Wat Dunmore`, `I will stand in front of it, Your Grace. That is what I do.`]],
    options: [
      { t: `I will see to the pig myself.`, tone: 'soldierly', fx: { church: 2, spirits: 2 }, mission: 'reliquary', out: `The queen says nothing. She has a way of saying it that carries across the hall.` },
      { t: `Ser Wat, Ser Corwin: bring me the tusks.`, tone: 'fair', fx: { church: 1, host: -1 }, flags: ['boar_knights'], out: `They are back in two days. Ser Wat's shield has a new dent the shape of a pig. He is rather proud of it.` },
      { t: `Close the road until the saint's day is past.`, tone: 'shrewd', fx: { church: -3 }, out: `The pilgrims go anyway, by the fields. Pilgrims do.` },
    ] });
  add({ id: 'millers', who: `Hob Tanner, miller. He has a paper, and for once it is not his charter.`,
    text: [`The Greenwood men have taken his daughter Elspeth off the mill road and want forty crowns for her. The note has been read by three clerks, who agree it is a threat, chiefly to spelling.`, `The miller is not a poor man. He says so himself. He says he will pay it, and that he wants it known he came here first.`],
    advice: [[`Ser Bryn Oakes`, `Pay once and every man in the Greenwood learns the price of a daughter.`], [`Lady Crowe`, `He came here first so that if it goes badly it is the Crown's doing. He is a better miller than a father, but he is not a fool.`]],
    options: [
      { t: `I'll fetch her myself.`, tone: 'soldierly', fx: { commons: 2, spirits: 2 }, mission: 'millers-daughter', out: `Hob Tanner looks, for the first time in your acquaintance, as if he does not know what it will cost him.` },
      { t: `The Crown pays the forty crowns. Then the Crown goes and gets it back.`, tone: 'shrewd', fx: { treasury: -40, commons: 2 }, flags: ['elspeth_paid'], out: `She is home by dark. She reports that she had picked the lock twice and only stayed for the soup.` },
      { t: `He has forty crowns. Let him spend them.`, tone: 'stern', fx: { commons: -2 }, flags: ['elspeth_paid'], out: `He pays. The price of flour rises by exactly forty crowns, spread over a month.` },
    ] });
  add({ id: 'tourney', who: `Ser Isolde Marrin, for the household knights. She has rehearsed this.`,
    text: [`The knights ask leave to hold a tourney in the lower bailey this afternoon: three courses with blunted lances, then foot combat. For the honour of the wall, says Ser Isolde. Because she has a new horse, says Ser Corwin, behind her.`],
    advice: [[`Ser Humphrey Gault`, `Lances are two shillings each and they do insist on breaking them.`], [`Master Reed`, `I shall want the long table cleared and a quantity of hot water. I say so now to save time later.`]],
    options: [
      { t: `Granted. And put my name on the list.`, tone: 'soldierly', fx: { host: 4, spirits: 6, nobles: -2, renown: 3, rest: -10, clean: -20 }, flags: ['tourney_king'], out: `You unhorse Ser Corwin, who says he let you. Ser Wat cannot be unhorsed by anyone. Ser Isolde takes the prize and the new horse survives the day.` },
      { t: `Granted. I shall watch, and give the prize.`, tone: 'fair', fx: { host: 2, spirits: 4, treasury: -15, commons: 1 }, flags: ['tourney'], out: `Half of Underwall is on the bailey wall by noon. Ser Isolde wins. She receives the prize very gravely and then cannot stop grinning.` },
      { t: `Not with the League at the door. Drill instead.`, tone: 'stern', fx: { host: -2, spirits: -2 }, out: `They drill. Ser Isolde drills harder than anyone, at a quintain she has clearly given a name.` },
    ] });
  add({ id: 'survey', who: `Edith Colley, of the mine cottages, for the wives of the survey party.`,
    text: [`Six men went into the Old Workings a fortnight ago to survey the lower gallery for the Crown: her husband, his brother and four hired hands. They took food for five days.`, `Nobody has come out. Nobody has gone in to look, because the Workings are the Crown's and it needs the Crown's leave.`],
    advice: [[`Ser Humphrey Gault`, `The survey was mine, Your Grace. There is said to be silver below the old level. I should like the men back. I should also like the survey.`], [`Ser Bryn Oakes`, `A mine is a bad place to lose men and a worse one to send more after them. I'd go. I'd not send boys.`]],
    options: [
      { t: `I will go down myself.`, tone: 'soldierly', fx: { commons: 2, host: 1 }, mission: 'survey-party', flags: ['survey_king'], later: [{ in: 2, id: 'survey2' }], out: `She looks at you as if she had asked for a rope and been handed a king. Then she says, "After noon, then," and goes to tell the others.` },
      { t: `Ser Bryn: take miners who know the levels, and rope.`, tone: 'fair', fx: { treasury: -30, commons: 1 }, later: [{ in: 2, id: 'survey2' }], out: `He is gone within the hour, with rope enough to hang the garrison.` },
      { t: `The wives have my leave to send in their own people.`, tone: 'shrewd', fx: { commons: -1 }, later: [{ in: 3, id: 'survey2' }], out: `She thanks you for the leave. It is all she thanks you for.` },
    ] });
  add({ id: 'survey2', who: `The survey party of the Old Workings. Found.`,
    text: [`All six are alive. They were in the lower gallery, with food still in their packs, sitting by their tools. They had stopped digging on the third day.`, `They walked out when they were told to, and ate, and have gone home. None of them will say why they stopped. Asked one at a time, each says only that it seemed best.`],
    advice: [[`Master Reed`, `No fever, no bad air, no blow to any head. I have prescribed rest and broth, Your Grace. For once I am not sure of it.`], [`Ser Humphrey Gault`, `The survey is unfinished.`]],
    options: [
      { t: `Close the lower gallery until one of them tells me what happened.`, tone: 'fair', fx: { treasury: -20, commons: 1 }, flags: ['mine_closed'], out: `A gate is hung across the gallery mouth. The men who hang it work quickly and do not stay to admire it.` },
      { t: `Send a new party. The Crown needs the silver.`, tone: 'stern', fx: { treasury: 30, commons: -2 }, flags: ['mine_open'], out: `It takes double wages to raise the party. They go down on Monday.` },
      { t: `Pay them for the fortnight and let them be.`, tone: 'kind', fx: { treasury: -15, commons: 2 }, flags: ['mine_closed'], out: `Edith Colley takes the money and counts it, and then stands a moment longer than the counting needs.` },
    ] });

  /* ---- the Aurenne Match, second visit ---- */
  /* ---- the Widow's Son, when he stayed ---- */
  add({ id: 'widow2s', who: `Rowan Tuck, herald, on a point of order. It concerns the woman at the back of the hall.`,
    when: S => S.flags.wat_host,
    text: [`Agnes Thorne has stood at the back of the hall every morning since your ruling. She does not speak or petition. She arrives when the doors open and leaves when they close. The herald cannot announce her, because she has no business; and cannot ignore her, because everyone can see her.`],
    advice: [[`Lord Finch`, `The hall is open to any subject, Your Grace. There is no rule that a subject must want something.`], [`Ser Bryn Oakes`, `The lad is in Carter's company and doing well. He writes to her. She can't read. Somebody ought to have thought of that.`]],
    options: [
      { t: `She may stand where she likes. Find her a stool.`, tone: 'kind', fx: { commons: 2, spirits: -2 }, flags: ['widow_stool'], out: `The stool is put out each morning. She has not yet sat on it. It has become the best-known stool in Harrowmark.` },
      { t: `Brother Oswin reads her the boy's letters, every week.`, tone: 'shrewd', fx: { commons: 2, church: 1 }, flags: ['widow_letters'], out: `She still comes, on Mondays, to hear them read. The other days the back of the hall is merely empty.` },
      { t: `The court is for petitioners. She is to be turned away at the door.`, tone: 'stern', fx: { commons: -4, nobles: 1 }, flags: ['widow_barred'], out: `She stands outside the door instead. The petitioners have to walk past her to come in.` },
    ] });

  /* ---- the harvest fair: the goose's third hearing, and the pies ---- */
  add({ id: 'goose3',
    who: S => S.flags.goose_dinner ? `Goodwife Pyke and Goodman Sedge, of Mill Lane. They have come in together.` : `The matter of the goose, third hearing, removed to the fair green by request of all parties.`,
    when: S => S.flags.goose_held || S.flags.goose_sedge || S.flags.goose_pyke,
    text: S => S.flags.goose_dinner ? [`The two households ask the value of one goose, eaten by the Crown while in the Crown's keeping. They have agreed the sum between them. It is the first thing they have agreed in two years.`]
      : S.flags.goose_crown ? [`Lady Margery, of the household roll, has taken first prize for poultry at the harvest fair. The households of Pyke and Sedge now each recall that they never consented to her sale, and jointly claim the ribbon, the prize of two shillings, and the bird.`, `Mistress Brask is present for the kitchen, Princess Wren for herself, and Serjeant Carter for the garrison, which has brought a banner.`]
      : S.flags.goose_shared ? [`The goose changed yards on the first of the month, as ordered. She walked back that night. She has walked back every night since, and both households want to know whose turn it is when the goose herself declines to observe the calendar.`, `She has also taken first prize for poultry at the fair. Both households accepted it.`]
      : [`The goose has taken first prize for poultry at the harvest fair. The household that lost her at your first ruling now appeals, with fresh evidence: a child who says the goose comes when called by the old name. The child has been rehearsed. The goose has not.`],
    advice: S => S.flags.goose_dinner ? [[`Ser Humphrey Gault`, `Four pence. I have it ready, and a receipt.`]]
      : [[`Lord Finch`, `Three hearings, Your Grace. The Varley boundary took two. I have begun a separate roll.`], [`Princess Wren`, `Nobody has asked the goose. I am not being childish. It is a real point and Lord Finch knows it.`]],
    options: S => S.flags.goose_dinner ? [
      { t: `Pay them. And a crown each, for the two years of barley.`, tone: 'fair', fx: { treasury: -3, commons: 1 }, flags: ['goose_closed'], out: `They take it and leave together, already disagreeing about how to divide the walk home.` },
      { t: `Four pence. The matter is closed.`, tone: 'stern', fx: { commons: -1 }, flags: ['goose_closed'], out: `It is paid. Lord Finch closes the roll of the goose and puts it on the high shelf.` },
    ] : [
      { t: `Set her down between the parties and let her choose. The court will abide by it.`, tone: 'fair', fx: { spirits: 5, commons: 2 }, flags: ['goose_chose', 'goose_alive'], out: `She considers the Pykes. She considers the Sedges. She walks to Serjeant Carter and stands on his foot. It is entered on the roll as a verdict.` },
      { t: `She stays where she is. The ribbon goes with her, and the two shillings to the almshouse.`, tone: 'shrewd', fx: { church: 1, commons: 1, spirits: 2 }, flags: ['goose_alive'], out: `Both households appeal at once. Lord Finch informs them, with some pleasure, that there is nowhere higher to appeal to.` },
      { t: `The Crown has heard enough about this goose. The next party to raise her pays a fine of one crown.`, tone: 'stern', fx: { commons: -1, spirits: -1 }, flags: ['goose_alive', 'goose_fine'], out: `There is silence on the green. The goose breaks it.` },
    ] });
  add({ id: 'pies', who: `The wardens of the harvest fair. They require a judge of the pies, and the usual one has been disqualified.`,
    text: [`The pie judging is the chief event of the fair after the wrestling. Father Anselm has judged it for nine years and given first prize to nine different households, in strict rotation, which this year was noticed. The wardens ask the Crown to taste in person.`, `Mistress Brask has entered a pie under the name of Tobin. Everybody knows. Tobin has been told to look like a man who can make pastry.`],
    advice: [[`Master Pike`, `If the kitchen wins, Your Grace, the town says the judge was bought with his own dinner. If the kitchen loses, I am the one who has to live in this castle.`], [`Pip`, `Give the prize to the worst one, nuncle. It is the only pie whose maker will not be suspected.`]],
    options: [
      { t: `I'll judge them. All of them. Fairly.`, tone: 'fair', fx: { commons: 4, hunger: 30, spirits: 3 }, flags: ['pies_fair'], out: `Nineteen pies. First prize goes to a widow from Smith's Row for a mutton pie of great seriousness. Mistress Brask comes third and takes it like a siege.` },
      { t: `The prize to the castle kitchen. I know which side my bread is buttered.`, tone: 'shrewd', fx: { commons: -2, spirits: 4, hunger: 20 }, flags: ['pies_brask'], out: `Tobin accepts the ribbon. Dinner at the keep is magnificent for a week. The town is cool about it for about as long.` },
      { t: `The Queen will judge. She is known to be impartial, and to dislike pie.`, tone: 'kind', fx: { commons: 2, nobles: 1 }, flags: ['pies_queen'], out: `Queen Elinor tastes nineteen pies with perfect composure and gives a short speech on each. She is cheered to the gate.` },
    ] });

  /* ---- the Saltmere factor, first visit ---- */
  /* ---- the cell, second visit ---- */
  add({ id: 'cell2',
    who: S => S.flags.spy_released ? `Lady Sabine Crowe, concerning a pedlar at Camp Hollin.` : S.flags.spy_dined ? `Maud Kettle, gaoler, who wishes to know what she is the gaoler of.` : `Lady Sabine Crowe, concerning the man in the third cell.`,
    when: S => S.flags.spy_watched || S.flags.spy_released || S.flags.spy_dined,
    text: S => S.flags.spy_released ? [`A man selling ribbons has been three days at the gate of the Host's camp. He has soft hands and a healing back, and the sentries say he counts under his breath. He has sold very few ribbons.`]
      : S.flags.spy_dined ? [`Since the dinner, Tam of nowhere much has played chess with Lord Finch, mended the fool's lute, and been asked his opinion of the mutton by the cook. He goes back to the third cell each night without being told. The gaoler asks whether he is a prisoner or a guest. She has a form for each and none for both.`]
      : [`Lady Crowe's talkative cellmate has talked for a week and listened for a week. The man in the third cell asked him three things: where the keep's well is, who carries the high table's dishes, and on which nights the king bathes.`, `He is no poacher. He is also, she says, not afraid, which she finds she cannot account for.`],
    advice: S => S.flags.spy_dined ? [[`Lord Finch`, `He plays a very correct game, Your Grace. He sacrifices pieces without the least regret. I should not like to be one of them.`], [`Lady Crowe`, `Give him to me now. It is already late.`]]
      : [[`Ser Bryn Oakes`, `Hang him. I'm sorry, but that is what it is.`], [`Lady Crowe`, `A man who writes to Drossen can be made to write what I like. A man on a rope writes nothing.`]],
    options: S => S.flags.spy_released ? [
      { t: `Ser Corwin: bring him in. Alive.`, tone: 'soldierly', fx: { host: 2, drossen: -3 }, flags: ['spy_held'], out: `Ser Corwin brings him in across a saddle, with one arrow through his pack and none through him. "You said alive," he says. "You did not say how alive."` },
      { t: `Let him count. Lady Crowe will see to what there is for him to count.`, tone: 'shrewd', fx: { drossen: 2, host: -1 }, flags: ['spy_turned'], out: `Camp Hollin acquires forty empty tents and a great many cook-fires. The pedlar counts them all.` },
      { t: `A pedlar may sell ribbons. Leave him.`, tone: 'fair', fx: { host: -2 }, flags: ['spy_loose'], out: `He is gone from the camp gate two days later. So, the serjeant finds, is the order of march.` },
    ] : [
      { t: `He is Lady Crowe's. He will write to Drossen what she gives him to write.`, tone: 'shrewd', fx: { drossen: 2, nobles: 1 }, flags: ['spy_turned'], out: `He agrees at once, pleasantly, as if it were all one to him. Lady Crowe is more troubled by that than she would have been by a refusal.` },
      { t: `Move him to the tower, in irons, under two guards who do not talk.`, tone: 'stern', fx: { host: 1, drossen: -2 }, flags: ['spy_held'], out: `He thanks Maud Kettle for her care of him. She says afterwards that she checked her keys twice, for no reason she could give.` },
      { t: `Offer him to Drossen for wards of the Tally. As many as he is worth.`, tone: 'fair', fx: { drossen: 3, commons: 3, church: 2 }, flags: ['spy_exchanged'], out: `Marshal Varrow agrees by return: twelve. Twelve children come down the east road in a cart, each with a number sewn on. The man in the third cell walks the other way and does not look back.` },
    ] });

  /* ---- the Steward and the Cook ---- */
  add({ id: 'butter1', who: `Master Godwin Pike, steward, against Mistress Hilde Brask, cook. On the status of butter.`,
    text: [`The steward holds that butter is a luxury, to be issued by him, by weight, on a signed chit. The cook holds that butter is a necessity, like fire, and that nobody signs a chit for fire. The household's butter for the month stands at eleven crowns. Each party agrees that this figure proves their case.`],
    advice: [[`Ser Humphrey Gault`, `Eleven crowns.`], [`Lord Finch`, `There is no law of butter, Your Grace. I have looked. We should be making one, and I ask that we do it slowly.`]],
    options: [
      { t: `Butter is a necessity. The kitchen draws what it needs.`, tone: 'kind', fx: { treasury: -10, spirits: 3 }, flags: ['butter_brask'], later: [{ in: 6, id: 'butter2' }], out: `Mistress Brask curtsies to you and then, separately and with great care, to Master Pike.` },
      { t: `Butter is a luxury. Chits, signed by the steward.`, tone: 'stern', fx: { treasury: 6, spirits: -3 }, flags: ['butter_pike'], later: [{ in: 6, id: 'butter2' }], out: `The first chit is presented at dinner. It is for one ounce, "for the King's own bread", and is carried up the hall on a cushion.` },
      { t: `A necessity at the high table and a luxury below it.`, tone: 'shrewd', fx: { nobles: 1, commons: -1 }, flags: ['butter_split'], later: [{ in: 6, id: 'butter2' }], out: `It is a judgment that satisfies the law. The lower tables can be heard discussing it.` },
    ] });

  /* ---- the river, the fire, the council, the muster ---- */
  add({ id: 'fire', who: `Dunstan Reeve, stable master. He has not slept, and his eyebrows are gone.`,
    text: [`The fire in the stables last night began in the hay loft a little after midnight. Every horse is out. Kit the groom went back in for the last four with a wet sack over his head, and is with Master Reed. The loft, the winter hay and forty saddles are gone.`, `It began, Dunstan says, with a lantern. Rafe, the other groom, had taken one up to the loft to read a letter from a girl in Underwall. Rafe is outside the door. He has not been told to wait there. He is waiting.`],
    advice: [[`Master Pike`, `The rule about lanterns in the loft is the oldest rule in the household, Your Grace. It is older than I am.`], [`Master Reed`, `The boy Kit will keep his hands. He will not thank me this week. I have forbidden him the stables for a month, and he has already asked twice.`]],
    options: [
      { t: `Kit has a place here for life. Rafe works off the hay, and keeps his.`, tone: 'kind', fx: { treasury: -60, spirits: 2, commons: 1 }, flags: ['fire_mercy', 'kit_honoured'], out: `Rafe is told at the door. He goes straight back to the yard and begins carrying out what is left of the roof.` },
      { t: `Kit is rewarded: ten crowns. Rafe is dismissed.`, tone: 'stern', fx: { treasury: -70, host: 1 }, flags: ['kit_honoured', 'rafe_gone'], out: `Rafe goes down to the town with his bundle. Dunstan watches him to the gate and then finds something to do with a bucket.` },
      { t: `Rafe carries a spear in the Host. He is careless with hay; let him see what it is for.`, tone: 'soldierly', fx: { treasury: -60, host: 2, commons: -1 }, flags: ['kit_honoured', 'rafe_host'], out: `He is in Carter's company by nightfall. The serjeant keeps him well away from the lanterns.` },
    ] });
  /* =========================================================================================================
   * WEEK THREE: the hills (days 15 to 21)
   * ========================================================================================================= */
  add({ id: 'wounded', who: `Master Lorcan Reed, physician. He has blood to the elbow and has not noticed.`,
    text: S => [`${['Sixty', 'Ninety', 'A hundred and forty'][B(S, 2)]} wounded came down off the wall in the night. The barracks hall is full and they are lying in the bailey on straw. The physician asks for the games hall and the bath house, for a month, and for every pair of hands that can boil water.`],
    advice: [[`Master Pike`, `The bath house is the King's bath house, Your Grace. I say it because someone must, and then I shall go and carry straw.`], [`Father Anselm`, `The chapel also has a roof.`]],
    options: [
      { t: `The games hall, the bath house, and the great hall if he wants it.`, tone: 'kind', fx: { host: 5, spirits: -4, nobles: -2, clean: -15 }, flags: ['hall_hospital'], out: `Greta Voss has the boilers lit before the order reaches her. The king will be washing in a tub for some weeks.` },
      { t: `The games hall and the chapel. The rest of the household must go on working.`, tone: 'fair', fx: { host: 3, church: 1, spirits: -2 }, out: `The brothers of the chapel sing the hours very quietly, between the pallets.` },
      { t: `The barracks is the place for soldiers. Send to the town for straw and women.`, tone: 'stern', fx: { host: -3, commons: -2 }, out: `The town sends both. It also sends an opinion, by way of the women.` },
    ] });

  /* ---- the Clan Standard ---- */
  add({ id: 'standard1', who: `Dervla of the Skarn, speaker for Thane Brannoc. She has come down from the Greywall on foot, with a spear she declines to leave at the door.`,
    text: [`A grey wool standard with a black ram has hung in the great hall of Harrow Keep for sixty years. Your grandfather took it at Tarn Howe, and twelve thanes died round it. It was the last war this kingdom fought. The clans have never asked for it back. They came down under Drossen's eye three weeks ago and were sent home alive; they are asking now.`, `Not here, she says. Thane Brannoc will ask at your table tomorrow night, where it hangs. First he asks something easier: that the King of Harrowmark hunt with him in the Greywall today, so that he may see what kind of man he is asking.`],
    advice: [[`Lord Finch`, `That standard is in the coronation oath, Your Grace. By implication. I should have to read it again and I would rather not.`], [`Ser Corwin Hale`, `They hunt boar on foot up there, with a short spear, and they think a bow is for men who are afraid of pigs. I mention it for no reason.`]],
    options: [
      { t: `Tell the thane I'll hunt with him. I'll bring my own spear.`, tone: 'soldierly', fx: { skarn: 6, nobles: -1, spirits: 3 }, flags: ['hunt_accepted'], mission: 'thanes-hunt', out: `She looks you over, from the boots up. "He said you'd come," she says. "I said you'd send a lord."` },
      { t: `Ser Corwin hunts in my place. The court needs me here.`, tone: 'fair', fx: { skarn: 1 }, flags: ['hunt_corwin'], out: `Ser Corwin goes up the mountain with a boar spear and comes down it thoughtful. He will not say what happened. The clansmen call him "the Bowman" now, and laugh.` },
      { t: `The King of Harrowmark is not looked over like a horse.`, tone: 'stern', fx: { skarn: -6, nobles: 2 }, out: `"No," she agrees. "A horse you can at least ride." She goes out with her spear.` },
    ] });
  add({ id: 'seating16', who: `Master Godwin Pike, steward, on a question of precedence that he says cannot wait until dinner.`,
    text: [`Thane Brannoc and five thanes of the Skarn dine in the great hall tonight. They hold no patent, bear no arms the heralds recognise, and by the household book rank as "foreign persons of the hills", who sit below the salt. They are also, the steward points out, armed, proud, and about to be seated directly beneath their own captured standard.`],
    advice: [[`Rowan Tuck`, `I can announce them as lords, Your Grace, if somebody will tell me they are lords. I cannot make it up. That is the one thing a herald cannot do.`], [`Queen Elinor`, `Put Brannoc beside me. I have sat next to worse for less.`]],
    options: [
      { t: `The thane sits at the high table, at the Queen's left hand.`, tone: 'fair', fx: { skarn: 6, nobles: -3 }, flags: ['thane_high'], out: `Lady Rohese Varley is moved down one place to make room and bears it like a martyrdom. The thane and the queen talk all evening about sheep.` },
      { t: `Below the salt, as the book says. The book is the book.`, tone: 'stern', fx: { skarn: -7, nobles: 2 }, flags: ['thane_low'], out: `They sit where they are put. They eat little, drink nothing, and look at the standard the whole evening.` },
      { t: `I'll dine at the lower table tonight, with them.`, tone: 'soldierly', fx: { skarn: 9, nobles: -4, host: 2, spirits: 3 }, flags: ['thane_high', 'king_low'], out: `The garrison's table moves up to make room without being asked. The high table dines alone, in excellent order, with nobody to look at.` },
      { t: `Take the standard down for the evening. It is being cleaned.`, tone: 'shrewd', fx: { skarn: 2, nobles: -1 }, flags: ['standard_hidden'], out: `Thane Brannoc looks at the bare wall for some time. "You have a very clean nail," he says.` },
    ] });
  add({ id: 'standard2', who: `Brannoc, Thane of the Skarn, first among the thanes of the Greywall. Rowan Tuck announces him as a lord, and looks at you while he does it.`,
    text: S => [did(S, 'thanes-hunt') ? `He hunted with you two days ago, and you did not embarrass him. He says so, before the whole court, and says it is more than he expected.` : S.flags.hunt_accepted ? `He waited for you on the mountain and you did not come. He does not mention it. He leaves a space where he might have.` : `He has not hunted with you. He has eaten your salt, which he says is the smaller thing but still a thing.`,
      `He asks for the standard of Tarn Howe. He does not offer to buy it. "Your grandfather did not buy it either."`, `Behind him in the passes are five hundred spears, and his two sons are still numbers in a house at Fenwick.`],
    advice: [[`Lord Finch`, `No king of Harrowmark has ever given up a trophy of the realm, Your Grace. There is no precedent. I wish to be clear that this is a warning and not merely a fact.`], [`Ser Bryn Oakes`, `My grandfather was at Tarn Howe. He never spoke of it. I'd give them the rag. It's the men who died under it that matter, and they've no use for it either.`]],
    options: [
      { t: `Take it down. I will put it in his hands myself.`, tone: 'kind', fx: { skarn: 18, nobles: -5, host: -1 }, flags: ['standard_returned'], out: `It is lighter than it looks. Brannoc takes it in both arms, the way a man takes a child out of a cart. None of the thanes says anything at all.` },
      { t: `The standard, for the clans beside us when we march on Drossen.`, tone: 'shrewd', fx: { skarn: 8, nobles: -2 }, flags: ['standard_traded'], out: `"A price," says Brannoc. "So you are your grandfather's grandson after all." He agrees to it. He liked the other answer better, and lets you see that.` },
      { t: `Your champion against mine, in the bailey. If he stands, it stays.`, tone: 'soldierly', fx: { skarn: 10, host: 3, renown: 2, nobles: -1 }, flags: ['standard_shared'], out: `Their champion hits Ser Wat Dunmore for a quarter of an hour. Ser Wat stands. Brannoc declares it a wonder and a draw, and the standard goes back on its nail with a Skarn spear set beside it.` },
      { t: `It was paid for at Tarn Howe. It stays where it hangs.`, tone: 'stern', fx: { skarn: -15, nobles: 3, host: 1 }, flags: ['standard_kept'], out: `Brannoc nods slowly, as at something confirmed. The thanes are out of the gate within the hour and do not take the road.` },
    ] });
  /* ---- requisitions, prices and the levy ---- */
  add({ id: 'requis1', who: `Dickon Marsh, carter, for the carters of the wool road. He has boots now, and a grievance to go with them.`,
    text: [`The Host's quartermasters have taken thirty-one cart horses and nineteen carts "for the duration" and given tallies for them: notched sticks, redeemable after the war. The carters point out that a man cannot plough with a stick, nor feed it to his children, though one of them has tried selling his.`],
    advice: [[`Ser Bryn Oakes`, `I need the carts. An army marches on its wagons. We have never marched anywhere, so we have never had any.`], [`Ser Humphrey Gault`, `A tally is a promise to pay. It is my favourite kind of payment. It is the kind where we have not paid.`]],
    options: [
      { t: `Redeem the tallies now, in coin, at a fair price.`, tone: 'fair', fx: { treasury: -110, commons: 4 }, flags: ['tallies_paid'], out: `The carters are paid at the gatehouse. One man asks to keep his stick as well, as a remembrance, and is refused by Ser Humphrey in person.` },
      { t: `The tallies stand. But the carters drive their own carts, on the Host's pay.`, tone: 'shrewd', fx: { treasury: -40, commons: 1, host: 1 }, flags: ['carters_host'], out: `Thirty-one carters join the baggage train. They are the only part of the Host that has ever complained in writing.` },
      { t: `There is a war. The tallies stand.`, tone: 'stern', fx: { commons: -4, host: 1 }, out: `The sticks go home. By the week's end there is a market in them, at a quarter of their face. Lady Crowe says the Saltmere factor is buying.` },
    ] });
  add({ id: 'prices', who: `The wives of Smith's Row and Tanners' Row, about the price of bread. They have not sent a deputation. They have come.`,
    text: S => [`The penny loaf is three halfpence, and it is a smaller loaf. The Host eats before the town does, the refugees eat what the Host leaves, and the bakers say they can only bake what the miller sells them.${S.flags.flour_fixed ? ' The price of flour is fixed by your writ; the miller now sells very little of it at that price.' : ''}`, `There were stones thrown at Ned Crumb's shutters last night. Small ones, the serjeant says. So far.`],
    advice: [[`Ser Humphrey Gault`, `The granary is the Host's dinner in March. I ask Your Grace to look at it as though it were March.`], [`Father Anselm`, `A hungry town will forgive a king almost anything except looking well fed.`]],
    options: [
      { t: `Open the granary. Crown grain to the bakers at the old price.`, tone: 'kind', fx: { commons: 6, granary: -2, host: -1 }, flags: ['bread_crown'], out: `The loaf is a penny again by Friday. Ned Crumb's shutters are mended by the same people who broke them.` },
      { t: `A fixed price for the loaf, and the bread-weigher at every oven.`, tone: 'stern', fx: { commons: 2, nobles: -2, granary: -1 }, flags: ['bread_fixed'], out: `The loaves weigh sixteen ounces. A surprising proportion of that is now bran.` },
      { t: `The high table eats what the town eats until the war is done. Let that be seen.`, tone: 'soldierly', fx: { commons: 4, nobles: -3, spirits: -3 }, flags: ['king_plain'], out: `Mistress Brask serves pottage to the court of Harrowmark with a face like a closed door. The town hears of it within the hour, as intended.` },
    ] });
  add({ id: 'levy2', who: `Lord Emeric Vale, for the lords of the shire. Seven of them are in the hall, and each has sent a steward to say he is unwell.`,
    text: S => [`The lords owe four hundred spears to the muster. A hundred and thirty have come. The lords hold their land for the defence of the realm, Lord Vale reminds the court, and they have defended it twice this month. Nothing in their tenure speaks of marching out of it.`, `${S.flags.hallow_caught ? 'He adds that the lords were surprised by the arrest of one of their number, and are still considering their surprise.' : 'He adds that the lords would feel their duty more keenly if they were consulted on the conduct of the war.'}`],
    advice: [[`Lord Finch`, `They are within the letter of their tenure, Your Grace. They generally are. It is how one knows them.`], [`Ser Bryn Oakes`, `I can win with a hundred and thirty who want to be there. I can't use four hundred who are looking over their shoulders.`]],
    options: [
      { t: `A council of the lords, weekly, with a voice in the war. And their spears.`, tone: 'shrewd', fx: { nobles: 5, host: 2, commons: -2 }, flags: ['lords_council'], out: `Two hundred more spears arrive in the week. So do seven lords with seven plans of campaign, all different, all in writing.` },
      { t: `Any manor that does not send its spears will be defended last.`, tone: 'stern', fx: { nobles: -5, host: 3, commons: 2 }, flags: ['lords_pressed'], out: `The spears come. They come late, badly shod and led by younger sons, but Ser Bryn says a younger son is often the better bargain.` },
      { t: `Keep your spears, my lords. Send me their wages instead, and I shall hire men who come when called.`, tone: 'fair', fx: { nobles: -2, treasury: 140, host: -1 }, flags: ['lords_scutage'], out: `Lord Vale pays with relief. It will occur to him later that he has just bought his own unimportance.` },
    ] });
  add({ id: 'deserters', who: `Serjeant Hob Carter, with three men of the Host under guard.`,
    text: [`They left the camp at Hollin two nights ago and were taken on the west road, going home. All three stood on the wall both times. One has a wife near her time; one is sixteen and gave his age as twenty; the third says he will hold Harrowmark's wall until he drops, and will not carry a spear into another man's country.`, `The penalty is death. It has not been carried out in Harrowmark in your lifetime, because in forty years of peace nobody had cause to run.`],
    advice: [[`Ser Bryn Oakes`, `If these three walk, I'll have thirty gone by Sunday. If they hang, I'll have a Host that fights with one eye on the rope. I've no good answer. I'd not be you today.`], [`Father Anselm`, `The boy is sixteen, Your Grace.`]],
    options: [
      { t: `The boy goes home; he was never lawfully enlisted. The other two go back to the line, in the front rank.`, tone: 'fair', fx: { host: 1, commons: 1 }, flags: ['deserters_line'], out: `The two are marched back to Hollin. Their company takes them in without a word said on either side.` },
      { t: `Pardon all three, and let any man who wishes to go home say so today and go.`, tone: 'kind', fx: { host: -5, commons: 3, church: 2 }, flags: ['host_thinned2'], out: `Forty-one men go. Ser Bryn reads the names once and burns the list. Those who stay know now that they chose to.` },
      { t: `The law is known. They hang at Hollin, before the companies.`, tone: 'stern', fx: { host: 2, commons: -4, church: -3, spirits: -6 }, flags: ['deserters_hanged'], out: `It is done at dawn. The sixteen-year-old is spared at the foot of the gallows, by Ser Bryn, on his own authority. He reports it to you himself and waits to be told he was wrong.` },
    ] });
  add({ id: 'chapelplate', who: `Ser Humphrey Gault, Treasurer; and Father Anselm, who has been told what he is about to ask.`,
    text: [`The chapel of Harrow Keep holds a silver-gilt altar cross, six candlesticks, two chalices and the reliquary of Saint Orrin's finger: some three hundred crowns by weight. The Treasurer proposes to borrow it. Melted, it pays the Host to the end of the month. He undertakes to give it back as coin after the war, when it can be cast again.`],
    advice: [[`Father Anselm`, `The saint's finger I must keep, Your Grace. The rest is only silver. But I should tell you that the town will take it hard. They do not come to look at God. They come to look at the candlesticks, and think of Him.`], [`Ser Humphrey Gault`, `I do not enjoy this. I wish that entered somewhere.`]],
    options: [
      { t: `Take the plate. Leave the cross.`, tone: 'shrewd', fx: { treasury: 220, church: -5, commons: -1 }, flags: ['plate_taken'], out: `Hale Garrick melts it at night, with the forge door shut. The altar has wooden candlesticks by Sunday. Joss Harrow turned them, and they are rather good.` },
      { t: `All of it but the saint. God will have it back with interest.`, tone: 'stern', fx: { treasury: 300, church: -9, commons: -3 }, flags: ['plate_taken', 'cross_taken'], out: `Father Anselm carries the cross to the forge himself, and stays until it is done.` },
      { t: `No. Sell the Crown's own plate first, down to the last spoon.`, tone: 'kind', fx: { treasury: 110, church: 4, nobles: -2 }, flags: ['crown_plate'], out: `The court of Harrowmark eats off pewter and wood. The queen says it tastes the same. Ser Humphrey says it does not, and that this is the point.` },
    ] });

  /* ---- the Saltmere factor, second visit ---- */
  /* ---- the kitchens ---- */
  add({ id: 'audit', who: `Master Lorcan Reed, physician, with findings. Mistress Hilde Brask attends, with a ladle.`,
    text: [`With the wounded in the keep, the physician has inspected the kitchens. He finds: the stockpot has not been emptied since the old king's coronation; cats; a ham of uncertain date; and that the scullions wash their hands "on feast days". He recommends that the pot be scoured, the cats removed and the kitchen limewashed.`, `The cook replies that the pot is the kitchen, that the cats are employed, and that she has fed three kings and poisoned none.`],
    advice: [[`Master Pike`, `For once I take no side, Your Grace. I merely observe that I have been saying this about the ham for a year.`], [`Queen Elinor`, `Whoever loses this will cook or physic us for the rest of the month. I would rule very carefully.`]],
    options: [
      { t: `Limewash, and hands washed daily. The pot and the cats stay.`, tone: 'fair', fx: { treasury: -8, host: 1, spirits: 1 }, flags: ['kitchen_clean'], out: `Both parties accept it with the dignity of generals signing a truce. The ham is withdrawn overnight, by persons unknown.` },
      { t: `The physician's word is law in a keep full of wounded. All of it.`, tone: 'stern', fx: { host: 2, spirits: -4, hunger: -10 }, flags: ['kitchen_clean', 'pot_scoured'], out: `The pot is scoured. Dinner for a week tastes of nothing at all. Mistress Brask says that is what clean tastes like, and that she hopes everyone is enjoying it.` },
      { t: `Three kings fed and none poisoned. The kitchen is hers.`, tone: 'kind', fx: { spirits: 3, host: -1 }, flags: ['kitchen_brask'], out: `Master Reed bows, withdraws, and is seen that evening bringing his own bread to table in a napkin.` },
    ] });
  add({ id: 'butter2', who: `Master Pike and Mistress Brask, again. It has escalated to lard.`,
    text: S => [S.flags.butter_brask ? `Freed of chits, the kitchen has drawn nineteen crowns of butter in a week. The steward has replied by locking the dairy and wearing the key.` : S.flags.butter_pike ? `Under the chits, the kitchen has drawn no butter at all. Everything has been cooked in lard for a week, including, the steward alleges, a custard served to him personally.` : `The lower tables, having no butter, have been sent lard. The upper table, having butter, has been sent the lower tables' opinion of it, by way of the pages.`,
      `Each now asks for the other's dismissal. Each has served the household for more than twenty years. Old Perrin, who has the keys to everything else, has been asked to hold the dairy key as a neutral power and is hiding in the cellar.`],
    advice: [[`Queen Elinor`, `They have been married to this quarrel for longer than you have been king. Do not end it. Only move it somewhere we do not have to eat it.`], [`Pip`, `Nuncle, a castle with one master is a tyranny. A castle with two is a kitchen.`]],
    options: [
      { t: `One allowance of butter, weekly, agreed between them in my presence, and no more said.`, tone: 'fair', fx: { spirits: 2, treasury: -4 }, flags: ['butter_treaty'], later: [{ in: 6, id: 'butter3' }], out: `The Treaty of the Dairy is drawn up by Lord Finch. It runs to two pages. Both parties sign, and each keeps a copy where the other can see it.` },
      { t: `The Queen has the ordering of the household. Both answer to her from today.`, tone: 'shrewd', fx: { spirits: 3, nobles: 1 }, flags: ['butter_queen'], later: [{ in: 6, id: 'butter3' }], out: `"Thank you, Edric," says the queen, in a tone you will be thinking about for some days. The custards improve at once.` },
      { t: `There is a war. The next one to bring me butter goes to the Host as a cook.`, tone: 'soldierly', fx: { spirits: -2, host: 1 }, flags: ['butter_silenced'], later: [{ in: 6, id: 'butter3' }], out: `Silence falls on the subject. It is a loud silence, and it is served at every meal.` },
    ] });

  /* ---- in person: the beacon, the foragers ---- */
  add({ id: 'beacon', who: `Ser Bryn Oakes, captain of the guard. He asks for one thing and, unusually, says please.`,
    text: [`When the Host marches east the keep will be held by forty men, and Drossen scouts have been seen below Greywall Pass. There is an old beacon up there that has not been lit in forty years. If it burns, the garrison here will know the north is not empty, and so will whoever is watching it.`, `Somebody has to climb up, light it, and then stay alive beside a large fire that says where he is.`],
    advice: [[`Ser Isolde Marrin`, `I'll go. Alone, if I must. I should rather like to.`], [`Lady Crowe`, `If it is lit, Varrow learns we are looking north as well as east. I would rather he thought we had forgotten the pass.`]],
    options: [
      { t: `It is my beacon. I'll light it.`, tone: 'soldierly', fx: { host: 3, spirits: 2, nobles: -1 }, mission: 'cold-beacon', flags: ['beacon_king'], out: `"Then I'm carrying the tinder," says Ser Bryn, "since Your Grace will forget it."` },
      { t: `Ser Isolde. Take Ser Wat, and come back.`, tone: 'fair', fx: { host: 2 }, flags: ['beacon_lit'], out: `It burns on the second night. From the tower roof it is a red star low over the Greywall. The whole garrison comes up to look, a watch at a time.` },
      { t: `Leave it dark. Let him think the pass is asleep.`, tone: 'shrewd', fx: { drossen: 2, host: -1 }, flags: ['beacon_dark'], out: `Lady Crowe approves. Ser Bryn has the tinder carried up anyway and left under a stone, "in case anyone changes their mind in a hurry".` },
    ] });
  add({ id: 'foragers', who: `Wulf Garth, cottar, who once registered a complaint against the weather. He has a new one.`,
    text: [`A Drossen foraging party came to his farm at first light: twenty men in black and red with two wagons. They have cut his hay. They are, at this moment, cutting his neighbour's. They did it in ranks, he says, with a serjeant calling the stroke, and gave him a receipt.`, `It did not rain.`],
    advice: [[`Ser Corwin Hale`, `Twenty in formation, in a hay field, with wagons. I could not have drawn up a better target if I'd been asked.`], [`Ser Humphrey Gault`, `The receipt is in order. I mention it only because it is the first Drossen has ever given us.`]],
    options: [
      { t: `I'll go and return the receipt.`, tone: 'soldierly', fx: { commons: 3, host: 2 }, mission: 'foragers', out: `Wulf Garth looks at the king of Harrowmark putting his gloves on. "For hay?" he says. He looks pleased, and a little worried about what he has started.` },
      { t: `Ser Corwin, a dozen bows. Bring back the wagons.`, tone: 'fair', fx: { host: 1, granary: 1, commons: 1 }, flags: ['foragers_corwin'], out: `Ser Corwin brings back both wagons, the hay, and a Drossen serjeant's stroke-whistle, which he now blows in the mess to announce his own arrival.` },
      { t: `Pay him for the hay. I'll not spend men on grass.`, tone: 'shrewd', fx: { treasury: -15, commons: -2 }, out: `He is paid. He asks that it be written down that it didn't rain, and that he still lost the hay. Lord Finch adds it to his earlier entry.` },
    ] });

  /* ---- the Aurenne Match, third visit ---- */
  /* ---- the cell, third visit: the attempt ---- */
  /* ---- the council and the muster for Greywall ---- */
  /* =========================================================================================================
   * WEEK FOUR: under the wall (days 22 to 30)
   * ========================================================================================================= */
  add({ id: 'varrow', who: `Ser Isolde Marrin, concerning Marshal Kell Varrow. She has her arm in a sling and is trying to stand as if she had not.`,
    text: [`He commanded in person before the Tally House, under his banner, on the grey. He could be reached, and Ser Isolde reached him. Lord Finch asks how the roll is to have it.`, NOTE],
    advice: [[`Ser Bryn Oakes`, `She went through his guard like a dropped plate. I have told her it was reckless. I have not told her it was the finest thing I ever saw; she'd be unbearable.`]],
    options: [
      { t: `He was taken. He gave up his sword to her and asked her name.`, tone: 'fair', fx: { host: 3, renown: 3, drossen: -5, nobles: 2 }, flags: ['varrow_captured'], later: [{ in: 1, id: 'varrow2' }], out: `He is in the tower, in the room with the window, by his own parole. He has asked for paper, and for his compliments to be given to the cook.` },
      { t: `He fell under his banner.`, tone: 'stern', fx: { host: 2, renown: 4, drossen: -8 }, flags: ['varrow_killed'], later: [{ in: 1, id: 'varrow2' }], out: `He lies in the chapel, under his own cloak. Father Anselm has put a candle at his head, as he would for any man.` },
      { t: `He got away, down the far side, in the dark.`, tone: 'shrewd', fx: { host: -1, drossen: 2 }, flags: ['varrow_escaped'], later: [{ in: 1, id: 'varrow2' }], out: `Ser Isolde has his banner, his grey horse and a cut across the forearm. She says it is two parts of three and she will collect the remainder.` },
    ] });
  add({ id: 'varrow2',
    who: S => S.flags.varrow_captured ? `Marshal Kell Varrow, prisoner on parole, at his own request.` : S.flags.varrow_killed ? `A herald of Drossen, under a white staff, for the body of Marshal Varrow.` : `A letter from Marshal Kell Varrow, read by Lady Crowe.`,
    text: S => S.flags.varrow_captured ? [`He is courteous, precise and entirely at ease. He asks that his ransom be set, as is usual between gentlemen. He values himself at three hundred crowns and observes that his king will pay it without argument, since he will need him.`]
      : S.flags.varrow_killed ? [`King Osric asks for the body of his Marshal, to be carried home to Drossen. He offers nothing for it. The herald says that his king does not consider it a thing that is bought.`]
      : [`The Marshal writes from King Osric's camp, in his own hand. He compliments Ser Isolde. He then sets out, without heat, what a march on Drossen will cost in men, and what turning back at the border would save, and offers to stand surety in person that Harrowmark would be left alone for ten years.`],
    advice: S => S.flags.varrow_killed ? [[`Father Anselm`, `He was a hard man, Your Grace, and he is dead. Only one of those is still the Crown's concern.`]]
      : [[`Lady Crowe`, `He is the best soldier Osric has. Whatever puts him back at Osric's side should be priced as a regiment.`], [`Ser Humphrey Gault`, `Three hundred crowns.`]],
    options: S => S.flags.varrow_captured ? [
      { t: `Ransomed. Three hundred crowns, paid before he walks.`, tone: 'shrewd', fx: { treasury: 300, drossen: 5, host: -3 }, flags: ['varrow_ransomed'], out: `It is paid in two days, to the crown. He thanks Maud Kettle for her care, mounts, and salutes the gate as he rides under it.` },
      { t: `He stays in the tower until Osric is on his own side of the border.`, tone: 'stern', fx: { host: 3, drossen: -4 }, flags: ['varrow_held'], out: `"That is what I should do," he says. He asks for a chessboard. Lord Finch is seen climbing the tower stair that evening with one under his arm.` },
      { t: `Exchanged, for every man of ours that Drossen holds.`, tone: 'kind', fx: { host: 4, commons: 2, drossen: 3 }, flags: ['varrow_ransomed', 'varrow_exchanged'], out: `Sixty-two men of the Host come in by the east road. Several have to be carried. The Marshal watches them pass before he goes, and takes off his hat.` },
    ] : S.flags.varrow_killed ? [
      { t: `He goes home with a guard of honour to the river.`, tone: 'fair', fx: { drossen: 4, church: 2, host: -1 }, flags: ['varrow_honoured'], out: `Ser Isolde asks to command the escort. She rides beside the cart the whole way with his sword across her saddle, and gives it to the herald at the ford.` },
      { t: `He will be buried here, decently, where he fell on us.`, tone: 'stern', fx: { drossen: -4, host: 1, church: -1 }, out: `The herald bows and withdraws. Father Anselm buries the Marshal in the chapel yard and marks the place, so that it can be found.` },
    ] : [
      { t: `No answer. Burn the letter in front of the messenger.`, tone: 'soldierly', fx: { host: 2, commons: 1, drossen: -3 }, out: `It burns slowly. It is very good paper.` },
      { t: `Answer him, soldier to soldier: he knows I can't, and I know he had to ask.`, tone: 'fair', fx: { drossen: 2, spirits: 2 }, flags: ['varrow_letters'], out: `His reply comes back by the same rider and is one line long: "I do know. I am sorry for it."` },
      { t: `Have it cried in the market, word for word. Let the town say whether ten years is enough.`, tone: 'shrewd', fx: { commons: 3, nobles: -1 }, out: `Underwall hears Rowan Tuck read it out. Then Maren Dowe, the weaver, asks from the crowd whether the ten years cover the children still inside. Nobody needs to cry the answer.` },
    ] });
  add({ id: 'cell4', who: `Maud Kettle, gaoler, with a girl from the kitchens who came to her of her own accord.`,
    text: [`Somebody inside the keep opened a door for the man with the knife. It was Marta, scullion, fifteen years old. A pedlar gave her three crowns to leave the linen-room door unbarred for one night. She thought it was for a groom's sweetheart. She has brought the three crowns with her, in a cloth, and has put them on the step.`],
    advice: [[`Mistress Brask`, `She is fifteen, and a fool, and the best hand with pastry I have. In that order, Your Grace. I do not say it to excuse her.`], [`Ser Bryn Oakes`, `She opened a door in a castle at war. I've seen men die for less. I've also seen worse done by men I afterwards promoted.`]],
    options: [
      { t: `She stays, on the pots, where Mistress Brask can see her. She came forward; that counts.`, tone: 'kind', fx: { spirits: 2, commons: 2, nobles: -2 }, flags: ['marta_kept'], out: `Marta is led back to the kitchen. Mistress Brask says nothing to her until the door is shut. What is said after that is not the court's business.` },
      { t: `Dismissed, with her wages. No worse.`, tone: 'fair', fx: { spirits: -1, nobles: 1 }, flags: ['marta_gone'], out: `She goes down to the town with a bundle. The three crowns go to the almshouse; nobody else will touch them.` },
      { t: `The undercroft, until the war is over. A door is a door.`, tone: 'stern', fx: { host: 1, spirits: -3, commons: -2 }, flags: ['marta_gaol'], out: `Maud Kettle gives her the first cell, which is the dry one, and is seen later taking down a blanket that is not on the gaol's inventory.` },
    ] });
  add({ id: 'market23', who: `The wardens of Underwall market. They have never seen a market like this one, and hope not to again.`,
    text: [`Every farmer within ten miles has driven in his stock to sell before the Saltmere companies take it for nothing. The square is full of cattle, pigs and sheep going at a third of their worth. The town is buying what it can. The wardens ask the Crown what it means to do, because whatever is not sold by dusk will be driven back out to feed the siege.`],
    advice: [[`Ser Humphrey Gault`, `I never thought to say this, Your Grace. Buy everything.`], [`Mistress Brask`, `I can salt forty beasts a day if I am given salt and men. I have neither. I mention it before anybody buys me a herd.`]],
    options: [
      { t: `The Crown buys the lot, at the market's price, for the siege stores.`, tone: 'shrewd', fx: { treasury: -140, granary: 3, commons: 1 }, flags: ['siege_stores'], out: `The lower bailey becomes a stockyard. Prince Tam is found to have named eleven of the pigs, and has to be told what they are for.` },
      { t: `Let the town buy first, and cheap. The Crown takes what is left at dusk.`, tone: 'kind', fx: { treasury: -60, granary: 1, commons: 5 }, flags: ['town_stocked'], out: `Every yard in Underwall has a pig in it by nightfall. The town will eat through a siege. Whether the garrison will is another matter.` },
      { t: `Requisition it, on tallies. We cannot outbid a siege.`, tone: 'stern', fx: { granary: 3, commons: -6, nobles: 1 }, flags: ['siege_stores', 'stock_taken'], out: `The farmers are given sticks for their herds. They take them. They have heard what Drossen gives.` },
    ] });

  /* ---- the stone (docs/DESIGN.md 9.6: seeded, and nothing more) ---- */
  add({ id: 'stone', who: `Brother Tam Oswin, librarian, with something in a box.`,
    text: S => [`It came up from the lower gallery of the Old Workings ${S.flags.mine_open ? 'with the second survey party' : 'in a miner\'s pack, and sat a fortnight on a cottage shelf before anybody brought it to the keep'}. A grey stone, about the size of a loaf.`,
      `Brother Oswin has set the box down on the step and moved away from it. It is warm, he says. It has stayed warm. And when he carried it past the armoury door, the pikes in the rack leaned toward it.`, `He asks that somebody look at the place where it lay.`],
    advice: [[`Ser Humphrey Gault`, `Lodestone fetches eight pence the pound. I say so in order to be useful.`], [`Ser Bryn Oakes`, `I don't like it. I've nothing to put after that.`]],
    options: [
      { t: `I'll go down and see where it lay.`, tone: 'soldierly', fx: { spirits: -1, renown: 1 }, mission: 'strange-stone', flags: ['stone_kept'], out: `Brother Oswin closes the box. The hasp is iron. He has to push it shut.` },
      { t: `Lock it in the treasury tower. After the war.`, tone: 'fair', fx: { nobles: 1 }, flags: ['stone_kept'], out: `It goes up the tower in its box. The serjeant reports that the keys on his belt hang a little toward that door.` },
      { t: `Put it back where it was found, and wall up the gallery.`, tone: 'stern', fx: { treasury: -20, commons: 1 }, flags: ['stone_buried'], out: `Six miners carry it down. They are the six from the survey party. They asked to.` },
    ] });

  /* ---- the Saltmere factor, third visit ---- */
  add({ id: 'salt3', who: `Master Joris Kemp, factor of Saltmere. He has come to say goodbye, and to sell one more thing.`,
    text: S => [`The factor has one thing more to sell. Three ships' crews, some three hundred men with crossbows and boarding axes, can be carried up the Drossen river to land behind King Osric's line on the morning it matters. The price is two hundred and fifty crowns${S.flags.salt_loan ? ', added to the loan' : ''}.`,
      S.flags.barley_seized ? `He mentions the barges once, without rancour, as a thing that has been entered in a book.` : S.nb.saltmere >= 40 ? `The Duchess, he adds, would take two hundred from a friend. He has been instructed to say "friend".` : `He adds that Drossen has not asked the price of the same crews, which he finds unusual. Drossen has stopped buying anything.`],
    advice: [[`Ser Humphrey Gault`, `It is a great deal of money, and I would pay it. I ask that both halves of that sentence be recorded.`], [`Lady Crowe`, `Saltmere backs the winner. If she will sell us crews, then somebody in Saltmere has done a sum and it came out in our favour.`]],
    options: S => [
      { t: `Hired. ${S.nb.saltmere >= 40 ? 'Two hundred' : 'Two hundred and fifty'} crowns, and they land at first light on the twenty-eighth, behind his line.`, tone: 'shrewd', fx: { treasury: S.nb.saltmere >= 40 ? -200 : -250, saltmere: 8, host: 3 }, flags: ['saltmere_paid'], out: `"A pleasure," says the factor, and for once appears to mean precisely that and nothing more.` },
      { t: `Not for coin. For the harbour dues at Harrowmouth, free, for five years.`, tone: 'fair', fx: { saltmere: 12, nobles: -3, commons: -2, host: 3 }, flags: ['saltmere_paid', 'harbour_free'], out: `He writes it out on the spot. He had the clause ready. Ser Humphrey reads it over his shoulder and moves his lips.` },
      { t: `Harrowmark will be saved by people who are not paid to do it, or not at all.`, tone: 'soldierly', fx: { saltmere: -5, commons: 2, host: 1 }, out: `"A fine sentiment," says the factor. "I have heard it in four countries. Two of them are still there."` },
    ] });
  add({ id: 'butter3', who: `Master Godwin Pike and Mistress Hilde Brask, steward and cook. They have come in together and are standing on the same side of the hall.`,
    text: S => [`The Host marches on Drossen in two days, and its stores must be reckoned: every barrel, flitch and sack, and how many days they feed how many mouths on the road. The steward can count. The cook knows what a mouth eats. Neither can do it alone, and they have discovered this at the same moment, with visible distress.`,
      `They ask, jointly, for the keys to all the stores, for the length of the march, and for the authority to say no to anybody. ${S.flags.butter_queen ? 'The Queen has sent them to you with a note that reads only: "I told you."' : 'They ask it in one voice. It appears to hurt.'}`],
    advice: [[`Ser Humphrey Gault`, `Between them they are the only two people in this castle who frighten me. I would give them the keys.`], [`Old Perrin`, `I'll give up mine, Your Grace, and glad to. Though I'd ask that the cellar be counted last. For morale.`]],
    options: [
      { t: `The keys are theirs. Their word on the stores is mine.`, tone: 'fair', fx: { granary: 1, spirits: 2, nobles: -1 }, flags: ['butter_peace'], out: `They count through the night, by one lantern. Toward morning the watch hears them arguing about butter, and reports that it sounded almost fond.` },
      { t: `The keys are theirs. And the high table goes on the same ration as the lowest.`, tone: 'kind', fx: { granary: 2, commons: 2, nobles: -3 }, flags: ['butter_peace', 'king_plain'], out: `Mistress Brask says it is the first sensible thing a king has said in that hall in her time. Master Pike says, "Mistress Brask!" and then, after a moment, "...but yes."` },
      { t: `Ser Humphrey holds the keys. They may advise him.`, tone: 'stern', fx: { nobles: 2, spirits: -3 }, flags: ['butter_gault'], out: `The steward and the cook exchange one look. Ser Humphrey has made, the hall understands, two enemies who have just learned to work together.` },
    ] });

  /* ---- the Aurenne Match, last visit ---- */
  /* ---- the wedding, the houses, the widow, the weir ---- */
  add({ id: 'wedding25',
    who: S => S.flags.staff_wedding ? `Tobin of the kitchen and Bess of the laundry, by leave of Master Pike, who has given it in writing.` : `Father Anselm, chaplain, who has something to confess to the court for a change.`,
    text: S => S.flags.staff_wedding ? [`They had the king's leave to marry at Christmas. They ask to marry today instead. Bess does the talking. Tobin, she explains, has put his name down to march as a cook to the Host, and she would like to be a wife before she finds out whether she is a widow.`]
      : [`Tobin of the kitchen and Bess of the laundry were refused leave to marry while in service. Last night the chaplain married them anyway, in the vestry, with the two brothers as witnesses. Tobin marches as a cook to the Host on Friday. Father Anselm says he found he could not see the harm, and then that he could not see anything else.`],
    advice: [[`Master Pike`, `Married servants have opinions, Your Grace. I have said so. I find, this week, that I should like there to be more people in this castle with something to come back for.`], [`Mistress Brask`, `There is a cake. It has been ready since the ninth. I say no more.`]],
    options: S => S.flags.staff_wedding ? [
      { t: `Today, in the chapel, and the hall for the feast. The Crown gives the bride away.`, tone: 'kind', fx: { spirits: 8, treasury: -20, commons: 2, hunger: 10 }, flags: ['wedding_held', 'wedding_feast'], out: `The whole household is there. The cake is of military proportions, as promised. Ser Bryn is seen to dance, once, under protest, with the bride.` },
      { t: `Today, with a blessing. Then back to work; there is an army to feed.`, tone: 'fair', fx: { spirits: 4, commons: 1 }, flags: ['wedding_held'], out: `They are married at noon and back at their posts by one. Bess does the linen singing. The cake is cut in the kitchen and a piece is sent up to you on a plate.` },
      { t: `At Christmas, as was said. It gives a man a reason to be careful.`, tone: 'stern', fx: { spirits: -4 }, out: `They thank you. Tobin is seen that evening practising with a spear in the kitchen yard, very seriously and very badly.` },
    ] : [
      { t: `Then they are married, and that is the end of it. Is there a cake?`, tone: 'kind', fx: { spirits: 6, church: 2, commons: 1 }, flags: ['wedding_held'], out: `There is a cake. Mistress Brask had made it against the event, she says, "as one lays in bandages".` },
      { t: `The marriage stands. The chaplain will explain himself to Master Pike, which is punishment enough.`, tone: 'shrewd', fx: { spirits: 3, church: 1 }, flags: ['wedding_held'], out: `The interview lasts an hour. Father Anselm emerges looking chastened. Master Pike emerges having been, somehow, persuaded to stand godfather in due course.` },
      { t: `My leave was refused. A month's wages from each, and the chaplain will remember whose chapel it is.`, tone: 'stern', fx: { spirits: -4, church: -3, treasury: 2 }, flags: ['wedding_held'], out: `The fine is paid that afternoon, in full, in small coin. It was collected from the whole staff hall. You are not supposed to know that.` },
    ] });
  add({ id: 'houses', who: `Ser Bryn Oakes, captain of the guard, against the householders of Wall Lane.`,
    text: [`Underwall grew up against the east wall of the keep, and Wall Lane grew up against it closest of all: forty houses with their backs to the stone. From their roofs a man with a ladder is on the wall-walk. The captain asks that they be pulled down before the siege engines come, to give the wall a clear field.`, `The householders have lived there for four generations. They ask where the captain thinks the wall would be without the people it is for.`],
    advice: [[`Ser Bryn Oakes`, `I don't enjoy it. I grew up in a house like those. It was against a wall like this, and it burned, and that's how I come to know.`], [`Ser Humphrey Gault`, `Forty houses at three crowns the house. If we are paying. I have also the figure for if we are not.`]],
    options: [
      { t: `They come down. Three crowns a house, and a roof in the keep until they are rebuilt.`, tone: 'fair', fx: { treasury: -120, host: 3, commons: -2 }, flags: ['houses_down'], out: `The householders pull them down themselves, and carry the timber up for the hoardings. An old woman brings her own door and asks that it be put where it will be useful.` },
      { t: `They come down. There is no money; there is a war.`, tone: 'stern', fx: { host: 3, commons: -7 }, flags: ['houses_down'], out: `The garrison does it. It takes a day. Nobody in Wall Lane helps and nobody hinders. They stand in the street and watch.` },
      { t: `They stand. Put the town levy on those roofs; let them defend their own chimneys.`, tone: 'soldierly', fx: { commons: 4, host: -2 }, flags: ['houses_stand'], out: `Ser Bryn says it is wrong, and then spends the afternoon on the roofs of Wall Lane showing sixty householders where to stand. He is offered ale at every chimney.` },
    ] });
  add({ id: 'widow3',
    who: S => S.flags.wat_home ? `Wat Thorne, of Smith's Row; and Agnes Thorne, widow, who has come to stop him.` : `Agnes Thorne, widow, of Smith's Row. She has asked to be announced.`,
    text: S => S.flags.wat_home ? [`He is the boy you sent home. He has had a month of it, he says: a month of men from his company going past the door. He asks to be put back on the roll. The law forbids pressing an only son; it does not forbid his walking up here on his own legs.`, `His mother stands beside him. She does not petition. She looks at you, and waits to see whether you are the same king twice.`]
      : [`It is the first time she has spoken in this hall since your ruling. Her son is in Carter's company, which marches on Drossen with the Host and will stand in the centre. She does not ask for him to be sent home; she says she knows the answer to that.`, `She has brought his father's helmet. She asks that it be given to him, and that he be told who sent it.`],
    advice: [[`Ser Bryn Oakes`, `He's a good lad. That's no use to you either way. I just thought someone should say it in front of her.`]],
    options: S => S.flags.wat_home ? [
      { t: `He stays, and stands on the wall of Harrow Keep with the forty who hold it while we are gone.`, tone: 'fair', fx: { commons: 2, host: 1 }, flags: ['wat_wall'], out: `Agnes Thorne breathes out. It is not thanks. She has not forgiven the war. But she nods, once, to you in particular.` },
      { t: `Back to his company. A man may choose.`, tone: 'soldierly', fx: { host: 2, commons: -1 }, flags: ['wat_line'], out: `She says nothing. She straightens his collar, there in front of the court, and goes home without him.` },
      { t: `No. I sent you home by the law, and the law has not changed. Go and mind your mother.`, tone: 'kind', fx: { commons: 2, host: -1 }, flags: ['wat_kept_home'], out: `He goes out red to the ears. His mother curtsies, for the second time in a month, and for the second time leaves quickly.` },
    ] : [
      { t: `Wat Thorne carries my banner on the day. He will be beside me, and I am hard to kill.`, tone: 'soldierly', fx: { commons: 3, host: 2 }, flags: ['wat_banner'], out: `She considers it, and you. "They say you are," she says. She leaves the helmet on the step of the dais.` },
      { t: `He goes home tonight. One night. He is back in the line before the Host marches.`, tone: 'kind', fx: { commons: 3, host: -1, spirits: 2 }, flags: ['wat_night'], out: `He is back before the march, wearing the helmet. It is too big for him. The serjeant pads it with a stocking and tells nobody.` },
      { t: `The serjeant will see that he has it.`, tone: 'stern', fx: { commons: -1, host: 1 }, flags: ['wat_line'], out: `She puts the helmet into the serjeant's hands and not onto the step. She does not look at the throne again.` },
    ] });
  /* ---- the long eve ---- */
  add({ id: 'eve27', who: `The long eve. No petitioner: Lord Finch has put the household itself on the roll, and reads it.`,
    text: S => [
      `The roll has one matter left, which is everybody. The Chancellor reads the names of the household of Harrow Keep, all forty-eight, in order of precedence, and each answers.`,
      S.flags.goose_dinner ? `He does not read the name of Lady Margery, which was once on the roll, and he pauses very slightly where it stood.` : (S.flags.goose_held || S.flags.goose_alive) ? `He reads the name of Lady Margery, of the garrison. She answers from the postern, where she is on watch.` : `From Mill Lane, a goose can be heard. It has nothing to do with the court any more, and gives its opinion regardless.`,
      S.flags.wedding_held ? `Tobin and Bess answer together, and are told by Master Pike that they are to answer separately.` : `Tobin of the kitchen answers. Bess of the laundry answers a moment after, from the other side of the hall.`,
      S.flags.butter_peace ? `Master Pike and Mistress Brask answer in turn, and then each checks that the other did.` : `Master Pike answers. Mistress Brask answers louder.`,
      S.flags.rafe_gone ? `Dunstan Reeve answers for the stables, and for one groom fewer than he had.` : `Kit the groom answers with his hands still bandaged. Rafe answers after him, and looks at the floor.`,
      S.flags.wat_home && !S.flags.wat_line && !S.flags.wat_wall ? `At the back of the hall, Agnes Thorne's place is empty. She is at home, and so is he.` : `At the back of the hall Agnes Thorne is standing, as she has stood before. Tonight nobody thinks of asking her why.`,
      S.flags.pell_gone && !S.flags.pell_clerk ? `Nobody answers for the collector of taxes. Ser Humphrey looks at the place where he would have stood.` : `Osbert Pell answers "present", and enters it in a ledger.`,
      S.flags.fen_settled ? `There are Fen folk at the lower door who are on no roll at all. Lord Finch reads "and those of Fen Row", and they answer.` : ``,
      `When it is done, Lord Finch rolls up the parchment. He says that in thirty years he has not read it aloud before, and that it is longer than he had thought.`],
    advice: [[`Pip`, `Nuncle, I have a jest for tonight. It is this: I have not got one. You may laugh tomorrow.`], [`Father Anselm`, `The chapel will be open all night, Your Grace. So, I understand, will the kitchen. People will find their way to one or the other.`]],
    options: [
      { t: `Dine in the hall with all of them, and stay until the last table is cleared.`, tone: 'kind', fx: { spirits: 8, host: 2, commons: 1, nobles: 1 }, flags: ['eve_hall'], out: `Nobody leaves early. Somewhere after the second remove the garrison begins to sing, and the high table, to its own surprise, knows the words.` },
      { t: `Walk the wall with the town levy, the whole length of it, tonight.`, tone: 'soldierly', fx: { commons: 5, host: 2, rest: -8 }, flags: ['eve_wall'], out: `Sixty householders with spears, who will hold this wall when the Host is gone, and their king, looking east. A baker offers you half of what he has in his pocket. It is bread, and you take it.` },
      { t: `The evening is for the Queen and the children. The realm may have the morning.`, tone: 'fair', fx: { spirits: 10, rest: 5 }, flags: ['eve_family'], out: `Prince Tam is allowed to hold the greatsword, with help. Princess Wren reads aloud. The Queen does not say what she is thinking, and holds your hand while she does not say it.` },
    ] });
  /* ---- the reckoning: days 29 and 30 ---- */
  add({ id: 'burial', who: `Father Anselm, for the dead of the field.`,
    text: S => [`They are to be buried on the hill before the gate of Drossen, where they fell: the Host's in one long grave, by companies, and Drossen's in another beside it. ${S.flags.pensions ? 'The households of the Host\'s dead have their pension by your word on the eighth day.' : 'There is no provision yet for the households they leave.'}`, `The chaplain asks who is to stand at the graveside for the Crown, and what is to be said over the men of Drossen, who have no priest of their own here.`],
    advice: [[`Ser Bryn Oakes`, `I'll read the names of ours. I know how they're said. Some of them I taught to stand in a line.`], [`Father Anselm`, `The others had mothers too, Your Grace. I do not know their names. I thought I might simply say that.`]],
    options: [
      { t: `I shall stand there myself, for both graves, until the last spadeful.`, tone: 'kind', fx: { host: 4, church: 4, commons: 2, drossen: 3, rest: -8 }, flags: ['burial_king'], out: `It takes until dark. Ser Bryn reads every name. Father Anselm says the same words over the second grave as the first, and nobody on the field objects.` },
      { t: `The Crown stands for its own. Father Anselm may say what he wishes over the others.`, tone: 'fair', fx: { host: 3, church: 2 }, flags: ['burial_host'], out: `You stand through the names. Afterwards the chaplain crosses to the second grave alone, and some of the Host, without being asked, go with him.` },
      { t: `Ser Bryn stands for the Crown. I am needed at the council.`, tone: 'stern', fx: { host: -3, nobles: 1 }, out: `The captain reads the names. He reads them slowly, in case you should come after all.` },
    ] });
  add({ id: 'prisoners', who: `The gaol delivery of Harrow Keep. Maud Kettle presents the undercroft, the tower, and a list.`,
    text: S => [`The last court of the war must empty the cells. The gaoler reads her list:`,
      S.flags.hallow_caught ? `Lord Piers Hallow, for the oats and the wall money. He has been in the second cell a fortnight and has complained of the window.` : S.flags.hallow_free ? `Lord Piers Hallow is not in the cells. He is in the hall, in a new coat. Lady Crowe has brought down the page she was keeping for later.` : ``,
      S.flags.assassin_kept ? `Ser Tamas Vey, who came with a knife. He has asked for nothing, eaten what he was given, and has not once asked how the war went.` : ``,
      S.flags.varrow_held ? `Marshal Kell Varrow, on parole in the tower, who has beaten Lord Finch at chess eleven times and been beaten once, and insists the once was fair.` : ``,
      S.flags.marta_gaol ? `Marta, scullion, in the first cell, for a door.` : ``,
      `And some three hundred men of Drossen taken on the field, who are standing in the meadow in ranks, without having been told to stand in them.`],
    advice: [[`Lord Finch`, `A general pardon at the end of a war is the custom of this realm, Your Grace. So is the making of examples. Your father preferred the second, and your grandfather the first. I offer no view as to which of them is better remembered.`], [`Lady Crowe`, `Whatever is done with the rest, I ask for nothing to be forgotten. Forgiven, if you like. Not forgotten.`]],
    options: [
      { t: `A general pardon. Every cell is opened, and every man goes home to whatever home he has.`, tone: 'kind', fx: { commons: 3, church: 4, nobles: -3, drossen: 5 }, flags: ['gaol_pardon'], out: `Maud Kettle opens the cells herself, one at a time, in order. Then she sits down on the bench in the guard post, in an empty gaol, and by her own account does not know what to do with her hands.` },
      { t: `The soldiers go home. Those who betrayed a trust answer for it by the law.`, tone: 'fair', fx: { nobles: -1, commons: 3, host: 2, drossen: 3 }, flags: ['gaol_law'], out: `The men of Drossen march out by the east gate in step. The others are heard by Lord Finch, one at a time, with the doors open, and each gets what the book says and no more.` },
      { t: `Nobody is released until Drossen has paid for them. The Crown has bills.`, tone: 'shrewd', fx: { treasury: 180, drossen: -5, church: -2 }, flags: ['gaol_ransom'], out: `Ser Humphrey draws up the schedule: so much for a marshal, so much for a spearman. He prices everybody. It is, he says, the most satisfying document of his career.` },
    ] });
  add({ id: 'goose4',
    who: S => S.flags.goose_dinner ? `Rowan Tuck, herald, with a matter that has no parties.` : `The matter of the goose: fourth and final hearing. Rowan Tuck has a style for her now, and uses it.`,
    text: S => S.flags.goose_dinner ? [`On the night of the twenty-seventh, with the Host gone east and forty men left to hold the keep, a party of Drossen irregulars came along the foot of the north wall to the postern, and were heard by a sentry only when they were already at the door. It was near enough. The herald has been asked, by the garrison, to enter on the roll that the postern used to have a better sentry than a man, and that she was eaten on a Sunday.`]
      : [`On the night of the twenty-seventh, with the Host gone east and forty men left to hold the keep, a party of Drossen irregulars came along the foot of the north wall to the postern. The sentry was asleep. The goose was not. By the garrison's account she raised the whole watch and held the door in person until it arrived.`, `"Lady Margery of the Postern, of the garrison of Harrow Keep," announces Rowan Tuck. The serjeant petitions that she be granted a pension. ${S.flags.goose_crown ? 'She is already the Crown\'s.' : 'The households of Pyke and Sedge, for once, do not oppose.'}`],
    advice: S => S.flags.goose_dinner ? [[`Lord Finch`, `It can be entered, Your Grace. I do not think it should be answered.`]]
      : [[`Ser Humphrey Gault`, `A pension. For a goose. I have looked for an objection and I find that I do not wish to make one.`], [`Princess Wren`, `There is a precedent. It is Roman. I looked it up, and I have brought the book.`]],
    options: S => S.flags.goose_dinner ? [
      { t: `Enter it as it is said.`, tone: 'fair', fx: { host: 1, spirits: -2 }, flags: ['goose_closed'], out: `Lord Finch enters it. It is the last line on the roll of the goose, and he closes the roll.` },
      { t: `Enter it, and that the ruling was the King's, and that he was wrong.`, tone: 'kind', fx: { host: 2, commons: 1, spirits: -1 }, flags: ['goose_closed'], out: `The hall is quiet. Up in the gallery the princess looks at you for the first time since that Sunday.` },
    ] : [
      { t: `A pension of barley for life, a place on the garrison roll, and the freedom of the postern.`, tone: 'kind', fx: { host: 2, spirits: 6, commons: 2, treasury: -2 }, flags: ['goose_pensioned'], out: `It is sealed with the great seal. Lady Sabine Crowe applies it herself, and is observed, by several witnesses who will swear to it, to smile.` },
      { t: `She is granted arms: a goose argent on a field gules, keeping a door.`, tone: 'shrewd', fx: { spirits: 5, nobles: -1, commons: 2 }, flags: ['goose_pensioned', 'goose_arms'], out: `Rowan Tuck blazons them on the spot. He has plainly had them ready. The garrison paints them on the postern by noon.` },
      { t: `She did her duty. So did four hundred men. She may have what they have: the Crown's thanks.`, tone: 'stern', fx: { host: 1, spirits: 1 }, flags: ['goose_thanked'], out: `The Crown's thanks are conveyed to the goose in the formal words. She receives them standing, which the serjeant says is more than some of the lords did.` },
    ] });
  add({ id: 'household30', who: `Master Godwin Pike, steward, for the household of Harrow Keep. He has a list. It has been checked by the cook.`,
    text: S => [`The household asks nothing for itself; the steward is firm on the point. It has, however, in the course of a month and a war, done several things outside its duties, and he considers that the Crown should know of them before the roll is closed.`,
      `Greta Voss kept the boilers lit for thirty days. ${S.flags.kit_honoured ? 'Kit the groom has the use of his hands again, and is back in the stables against all advice.' : 'The grooms brought every horse through.'} Hale Garrick has not left the forge since the clans came. Alys Fenn has mended the good cloak eleven times and has never asked what happened to it.`,
      `${S.flags.butter_peace ? 'The steward and the cook counted the stores together, and the count was right to the sack.' : 'The steward and the cook each kept the stores, in two ledgers, which disagree.'} ${S.flags.wedding_held ? 'Tobin came home with the Host's kettles, to his wife.' : 'Tobin came home with the Host's kettles. Bess was at the gate.'} ${S.flags.marta_kept ? 'Marta, of the pots, sat up three nights with the wards who had no one, and would not be sent to bed.' : ''}`,
      `He closes the list. He says that it has been, on the whole, a satisfactory month, and that he would not care to do it again.`],
    advice: [[`Mistress Brask`, `He's left himself off it, Your Grace. He didn't sleep the last four nights. I'll thank you not to tell him I said so.`], [`Alys Fenn`, `The bath is hot, Your Grace. It has been since six. I only mention it.`]],
    options: [
      { t: `A year's wages to every one of them, and their names cut in the hall beside the knights'.`, tone: 'kind', fx: { treasury: -120, spirits: 8, commons: 3, nobles: -2 }, flags: ['household_honoured'], out: `The mason is given forty-eight names. Master Pike checks the spelling of each, and is found afterwards in the buttery, alone, blowing his nose.` },
      { t: `A feast: the household sits at the high table, and the court serves it.`, tone: 'shrewd', fx: { spirits: 10, nobles: -4, commons: 2, treasury: -30, hunger: 20 }, flags: ['household_feast'], out: `Ser Humphrey Gault carries the soup. He carries it very well. Lord Finch pours for the scullions, and is corrected by Old Perrin on his handling of the jug.` },
      { t: `The Crown's thanks, in the proper form. They did their duty, as did we all.`, tone: 'stern', fx: { spirits: -2, nobles: 1 }, flags: ['household_thanked'], out: `Master Pike bows. "Quite so, Your Grace," he says. Dinner that night is exactly correct in every particular.` },
    ] });
