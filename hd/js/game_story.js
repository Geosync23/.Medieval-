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
 *   3. brings an estate's trouble to court when that estate has fallen below 25;
 *   3a. lets goodwill above 55 fade a little overnight (an eighth of the excess for commons and Host, a twelfth
 *      for nobles and church), because the written cases give more than they take;
 *   4. sets the flag battle_due on a battle morning (days 7, 14, 21, 28) and clears it the day after.
 * The war page reports through Game.battleDone(n, outcome).  If a battle was not played, the first case of
 * the next morning (after1..after4) asks how it went and sets battleN and battleN_won | _held | _lost.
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
    text: [`A grey wool standard with a black ram has hung in the great hall of Harrow Keep for sixty years. Your grandfather took it at Tarn Howe, and twelve thanes died round it. It was the last war this kingdom fought. The clans have never asked for it back. They came down under Drossen's eye a week ago and were sent home alive; they are asking now.`, `Not here, she says. Thane Brannoc will ask at your table tomorrow night, where it hangs. First he asks something easier: that the King of Harrowmark hunt with him in the Greywall today, so that he may see what kind of man he is asking.`],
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
   * WEEK FOUR: the road to Vane's Gate (days 22 to 30)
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
      `${S.flags.butter_peace ? 'The steward and the cook counted the stores together, and the count was right to the sack.' : 'The steward and the cook each kept the stores, in two ledgers, which disagree.'} ${S.flags.wedding_held ? `Tobin came home with the Host's kettles, to his wife.` : `Tobin came home with the Host's kettles. Bess was at the gate.`} ${S.flags.marta_kept ? 'Marta, of the pots, sat up three nights with the wards who had no one, and would not be sent to bed.' : ''}`,
      `He closes the list. He says that it has been, on the whole, a satisfactory month, and that he would not care to do it again.`],
    advice: [[`Mistress Brask`, `He's left himself off it, Your Grace. He didn't sleep the last four nights. I'll thank you not to tell him I said so.`], [`Alys Fenn`, `The bath is hot, Your Grace. It has been since six. I only mention it.`]],
    options: [
      { t: `A year's wages to every one of them, and their names cut in the hall beside the knights'.`, tone: 'kind', fx: { treasury: -120, spirits: 8, commons: 3, nobles: -2 }, flags: ['household_honoured'], out: `The mason is given forty-eight names. Master Pike checks the spelling of each, and is found afterwards in the buttery, alone, blowing his nose.` },
      { t: `A feast: the household sits at the high table, and the court serves it.`, tone: 'shrewd', fx: { spirits: 10, nobles: -4, commons: 2, treasury: -30, hunger: 20 }, flags: ['household_feast'], out: `Ser Humphrey Gault carries the soup. He carries it very well. Lord Finch pours for the scullions, and is corrected by Old Perrin on his handling of the jug.` },
      { t: `The Crown's thanks, in the proper form. They did their duty, as did we all.`, tone: 'stern', fx: { spirits: -2, nobles: 1 }, flags: ['household_thanked'], out: `Master Pike bows. "Quite so, Your Grace," he says. Dinner that night is exactly correct in every particular.` },
    ] });

  /* =========================================================================================================
   * THE SPINE.  Four battles (docs/DESIGN.md, section 9): the clans at the wall (7), the Saltmere siege (14),
   * the march on Fenwick (21), the gate of Drossen (28).  Game.battleDone(n, outcome) sets battleN and
   * battleN_won | _held | _lost.  If the battle was not played, the morning-after case asks how it went.
   * ========================================================================================================= */
  const RES = ['won', 'held', 'lost'];
  const res = (S, n) => RES.find(r => S.flags['battle' + n + '_' + r]) || null;
  // options for a morning-after case: three to choose from if the battle was not played, else the one that happened
  const after = (n, opts) => S => {
    const r = res(S, n);
    if (!r) return opts.map((o, i) => ({ t: o.t, tone: o.tone, fx: o.fx, flags: (o.flags || []).concat(['battle' + n, 'battle' + n + '_' + RES[i]]), later: o.later, out: o.out }));
    const o = opts[RES.indexOf(r)];
    return [{ t: `Let it be entered as it was. ${o.t}`, tone: o.tone, fx: o.fx2 || {}, flags: o.flags, later: o.later, out: o.out }];
  };
  const note = (S, n) => res(S, n) ? `` : NOTE;

  /* ---- day 8: after the clans ---- */
  add({ id: 'after1', who: `The matter of the wall. Ser Bryn Oakes reports for the garrison of Harrow Keep.`,
    text: S => [`For the first time in forty years the bells of Underwall were rung backward, and for the first time in forty years the wall was asked to be a wall. ${S.flags.plan1_gate ? 'You stood in the gate with Ser Wat Dunmore, and the gate is still there.' : S.flags.plan1_parley ? 'Thane Brannoc spat at your feet before the gate, as promised, and then came on.' : 'The order was to hold and no more than hold, and the garrison kept to it.'}`,
      `The riders in black and red watched from their hill until the end. Then they closed the writing desk and rode east.`, `Lord Finch must set the day down on the roll.`, note(S, 1)],
    advice: [[`Ser Bryn Oakes`, `They came hard, as he said they would. But I've been fought by men who meant it. This was men being watched.`], [`Lord Finch`, `It was a defence, Your Grace. I have entered it as a defence. The peace of forty years is, strictly, unbroken.`]],
    options: after(1, [
      { t: `They were thrown back from the gate, and went home up the hill.`, tone: 'soldierly', fx: { host: 5, commons: 5, renown: 8, nobles: 2, xp: 60 }, out: `The town comes out of the bailey into its own streets and finds them still there. Somebody rings the bells the right way round, for a long time.` },
      { t: `The wall held until dusk, and at dusk they drew off.`, tone: 'fair', fx: { host: 2, commons: 2, renown: 4, xp: 40 }, out: `Lord Finch writes "held". The garrison sleeps where it stood, and the town brings it bread.` },
      { t: `They broke into the town. The keep held, and Wall Lane burned.`, tone: 'stern', fx: { host: -4, commons: -5, nobles: -2, spirits: -8, xp: 20 }, out: `Lord Finch writes it in full, in his good hand. Outside, Underwall is carrying water.` },
    ]) });
  add({ id: 'brannoc', who: `Brannoc, Thane of the Skarn, under a green branch, alone, at the gate he came against yesterday.`,
    text: S => [`He is a big, grey, weathered man, and he has left his spear outside without being asked. He does not kneel. He says he has done what was demanded of him, where it could be seen; that the clerks wrote it down; and that his sons will therefore live another month.`,
      `Ruari is fourteen. Con is nine. He says their names to the court slowly, the way a man sets down something he has carried a long way. He asks for nothing. He wanted the King of Harrowmark to hear it from him.`],
    advice: [[`Ser Bryn Oakes`, `He killed eleven of mine yesterday. I find I can't hate him for it. I've tried since dawn.`], [`Queen Elinor`, `Con is nine. Wren is nine. I should like you to decide this as if the whole of the Greywall were listening, because it is.`]],
    options: [
      { t: `I am going to Fenwick, thane, when I can. When I do, your sons come out with the rest. I ask nothing for it.`, tone: 'soldierly', fx: { skarn: 9, nobles: -1, renown: 2 }, flags: ['sons_promised'], out: `He looks at you for a long time. "I have been promised things by kings," he says. "They wrote it down first. You did not." He touches his forehead, once, and goes.` },
      { t: `Go home. Harrowmark holds nothing against the Skarn. It will remember who held your sons.`, tone: 'kind', fx: { skarn: 10, nobles: -2, host: -1 }, flags: ['brannoc_spared'], out: `He takes up the green branch again and lays it on the step of the dais. Nobody in the hall knows the custom. Everybody understands it.` },
      { t: `Keep to your hills, and let the clerks see smoke on my drove roads. And tell me everything they say to you.`, tone: 'shrewd', fx: { skarn: 6, commons: -1 }, flags: ['clans_spying'], out: `"You want me to rob you a little," says the thane, "so that I need not rob you much. That is a hill bargain. I did not think you people knew how to make them."` },
      { t: `Eleven of my people are dead. The blood-price is paid by the old law, in sheep, before the snow.`, tone: 'stern', fx: { skarn: -4, commons: 3, granary: 1, nobles: 1 }, flags: ['blood_price'], out: `"That is just," he says. It is all he says. The sheep come down within the week, good ones, driven by boys who do not look at the town.` },
    ] });
  add({ id: 'wat1', who: `Ser Wat Dunmore, knight, and a boy of the Skarn who has been sitting behind Ser Wat's shield since yesterday noon.`,
    text: [`His name is Cael. He is sixteen, and he carried the shield of the clans' champion. When the clans drew off he would not leave the gate, his champion being dead in it. Ser Wat would not strike him and would not let anyone else. So they sat there together all night, on either side of the big shield, and Ser Wat shared his bread.`,
      `The captain says the boy is a prisoner. Ser Wat says nobody told him to take any prisoners. He asks what the boy is.`],
    advice: [[`Ser Bryn Oakes`, `He's a hostage for the clans' good behaviour, if you want one. I say it because it's my office. I'd not look the queen in the eye afterwards.`], [`Prince Tam`, `He can throw a spear through a barrel, Father. He showed me. Ser Wat held the barrel.`]],
    options: [
      { t: `He is Ser Wat's squire, if he will be. Harrow Keep has room for one more.`, tone: 'kind', fx: { skarn: 4, nobles: -2, spirits: 3, host: 1 }, flags: ['squire_cael'], out: `Ser Wat explains the duties of a squire to him, at length and in order. The boy listens to the whole of it. At the end he asks whether he may also be allowed to sing.` },
      { t: `He goes home, with a loaf and his champion's shield.`, tone: 'fair', fx: { skarn: 3 }, flags: ['cael_home'], out: `He goes up the hill with the shield on his back. It is too big for him. At the tree line he turns and raises it once, toward the gate.` },
      { t: `He stays, under guard, until the clans have shown what they mean to do.`, tone: 'stern', fx: { skarn: -7, nobles: 2, spirits: -3 }, flags: ['cael_hostage'], out: `Maud Kettle gives him the dry cell. Upstairs, the queen asks, quite evenly, whether you would like his number entered anywhere.` },
    ] });

  /* ---- the envoy's third and fourth visits ---- */
  add({ id: 'envoy3', who: `Ser Casimir Vey, envoy of Drossen and of the League of Order. He has brought a bill.`,
    text: S => [`King Osric regrets the private quarrel between Harrowmark and the Skarn, in which the League had, naturally, no hand. He notes that disorder of this kind does not occur among the League's members, and renews his invitation.`,
      `Since the invitation was declined at some cost to the League's associates, he also presents an account: four hundred and fifty crowns, for the clans' dead, "whose labour was pledged". And he mentions, as news, that the Duchy of Saltmere has acceded to the League. He says it as a man says that the tide has turned.`],
    advice: [[`Ser Humphrey Gault`, `He is billing us for the men who attacked us. I have been Treasurer for nineteen years and I have never seen an invoice I admired before. I do not admire it. I am impressed by it.`], [`Lady Crowe`, `Pay, and he sends a second bill. Refuse, and he sends Saltmere. He has told you which it will be. He always tells you. That is what the courtesy is for.`]],
    options: [
      { t: `Not a penny. And tell your king that Harrowmark has begun to keep an account of its own.`, tone: 'soldierly', fx: { drossen: -10, host: 3, commons: 2 }, flags: ['indemnity_refused'], later: [{ in: 8, id: 'envoy4' }], out: `"I shall convey it exactly," says the envoy. For a moment he looks as if he would like to know what is in it.` },
      { t: `A third, "for the burial of the Skarn dead". Paid to the clans, not to Drossen. He signs for it.`, tone: 'shrewd', fx: { treasury: -150, drossen: 2, skarn: 6, nobles: 1 }, flags: ['indemnity_part'], later: [{ in: 8, id: 'envoy4' }], out: `He signs. He has a very small, very clear hand. He had not expected to be made to witness a kindness, and it shows.` },
      { t: `Pay it. Buy the month.`, tone: 'fair', fx: { treasury: -450, drossen: 14, commons: -5, host: -4, nobles: 2 }, flags: ['indemnity_paid'], later: [{ in: 8, id: 'envoy4' }], out: `The chests go out by the east gate at noon. The garrison on the wall watches them the whole way down the road.` },
    ] });
  add({ id: 'envoy4', who: `Ser Casimir Vey, envoy of Drossen. The demands have acquired a clause.`,
    text: S => [`King Osric will overlook the crossing of his border, on terms. Harrowmark is to join the League of Order and admit the clerks of the Tally. And, as every member has done, it is to give wards against its good conduct: one child from each ward of Underwall, and from the first household of the realm, as is customary, the youngest.`,
      `He means the Princess Ada, who is ten months old. He reads it without expression. Then, for the first time since he came to this court, the envoy of Drossen looks at the floor.`],
    advice: [[`Queen Elinor`, `No. I am not advising, Edric. I am telling the envoy, so that he can write it down in my own words: no.`], [`Lord Finch`, `I have served the peace of this realm for forty years, Your Grace. I should like it entered that at this moment I could not find one precedent in favour of it.`]],
    options: [
      { t: `Refused. Clause by clause, aloud, so that the hall may hear it.`, tone: 'stern', fx: { drossen: -8, nobles: 2, commons: 2, spirits: 3 }, flags: ['envoy_defied'], out: `It takes some time. Rowan Tuck repeats each refusal to the back of the hall. Nobody asks him to stop.` },
      { t: `Come up to the nursery, Ser Casimir. Look at what you are asking for. Then go home and say you saw it.`, tone: 'kind', fx: { drossen: -4, spirits: 4, church: 2 }, flags: ['envoy_defied', 'vey_nursery'], out: `He goes up. He stands in the nursery door for some time. Princess Ada, who is teething, regards the envoy of the League of Order and is sick on Dame Ottilie. He comes down without a word.` },
      { t: `He goes home with one of his own hounds, and no answer. He may tell his king the hound was better company.`, tone: 'soldierly', fx: { drossen: -12, commons: 3, host: 2 }, flags: ['envoy_defied'], out: `The hound goes willingly. Prince Tam is told it was the one not called Biter.` },
    ] });

  /* ---- Pell's Ledger, when the chest took another road ---- */
  const PELL3 = [
    { t: `Pardon him, and let the Crown pay the ransoms openly.`, tone: 'kind', fx: { treasury: -150, commons: 3, church: 3, nobles: -2, drossen: -4 }, flags: ['ward_fund', 'pell_pardoned'], out: `Pell weeps, briefly and neatly, and asks for a receipt.` },
    { t: `Fine him the full sum. The Crown does not buy children, even back.`, tone: 'stern', fx: { treasury: 120, commons: -2, church: -2 }, flags: ['pell_fined'], out: `The law is satisfied. At Harrowmouth a broker waits for a payment that does not come.` },
    { t: `Make him Treasurer's clerk, where Ser Humphrey can watch him. The ledger stays open.`, tone: 'shrewd', fx: { treasury: 40, nobles: -1, church: 1 }, flags: ['ward_fund', 'pell_clerk'], out: `The two men regard each other across the ledger like cats across a fish.` },
  ];
  add({ id: 'pell3k', who: `Osbert Pell's strongbox, opened before the court.`,
    when: S => S.flags.pell_chest_king && !S.seen.pell3,
    text: S => [did(S, 'tax-chest', 'silver-deep') ? `You brought the box out of the Old Workings yourself, and it stands on the step of the dais with the mud still on it.` : `The afternoon went elsewhere, and Ser Bryn went into the Old Workings in your place without being asked. The box stands on the step of the dais with the mud still on it.`,
      `It is a third lighter. The second ledger is whole. It records a great many small sums that never reached the treasury, and where they went instead: to a broker at Harrowmouth, at eleven crowns a head. For three years Osbert Pell has been buying children out of the Tally Houses of Drossen. Forty-one so far, each entered by name, by number, and by the household in Underwall that took them in.`, `He never told anyone. He did not think it was the kind of thing the Crown did.`],
    advice: [[`Ser Humphrey Gault`, `It is theft. It is extremely well-documented theft. And at eleven crowns a child it is a market, and he has been feeding it.`], [`Queen Elinor`, `Forty-one children are asleep in this town tonight who would otherwise be numbers. I would think before I hanged him.`]],
    options: PELL3 });
  add({ id: 'pell3l', who: `Lady Sabine Crowe, with a ledger she has bought.`,
    when: S => S.flags.pell_chest_lost,
    text: [`Pell's second ledger was for sale in the Boar's Regret at nine crowns, the thieves being unable to read it. Lady Crowe paid six.`,
      `It records three years of small sums kept back from the treasury to buy children out of the Tally Houses of Drossen, at eleven crowns a head: forty-one, by name and number. And it records eleven more, paid for through Lord Piers Hallow, "who has friends at Harrowmouth". Lady Crowe has sent to look. The eleven never came. There is a new wing on Lord Hallow's house.`],
    advice: [[`Ser Humphrey Gault`, `Pell stole from me to buy children. Hallow stole from Pell and bought a staircase. I find I know exactly which of them I should like in my office.`], [`Lord Finch`, `Lord Hallow brings sixty spears to the muster, Your Grace. I mention the number and not the principle.`]],
    options: HALLOW });
  add({ id: 'pell5', who: `Osbert Pell, collector of taxes, with two ledgers: his own, and the great register of the Tally House at Fenwick.`,
    text: S => [`The children brought out of Fenwick know their numbers. Many of the small ones know nothing else. The Tally's register gives each number a town and a date, and no name; names were not the kind of thing it kept.`,
      `Pell has sat up four nights with both books. ${S.flags.ward_fund ? 'His own ledger, the one the Crown let him keep open, has three years of names, households and numbers, bought one at a time.' : 'His own ledger stopped when the Crown stopped it; it has forty-one names and no more.'} By laying one against the other, and asking in Fen Row who is missing whom, he has ${S.flags.ward_fund ? 'put a name to all but nineteen' : 'put a name to rather more than half'}.`, `He asks what is to be done with the register itself.`],
    advice: [[`Ser Humphrey Gault`, `It is the best-kept book I have ever seen, Your Grace. Every column is exact. I was sick after reading it, and I should like that entered, since I have never been sick over a ledger before.`], [`Lady Crowe`, `Keep it. It is evidence, and one day somebody will say none of this happened.`]],
    options: [
      { t: `Pell is Keeper of the Names. Every child struck off the Tally is written into his book instead, by name, in full.`, tone: 'kind', fx: { commons: 4, church: 3, treasury: -20 }, flags: ['keeper_names'], out: `He begins that afternoon. He writes each name very large, with the surname. The clerks say that he reads each one aloud before he blots it, and that this is not his usual practice.` },
      { t: `Burn the register in the market, and let every child who was in it put a stick on the fire.`, tone: 'soldierly', fx: { commons: 5, spirits: 4, nobles: -1 }, flags: ['register_burned'], out: `It burns slowly; it is very good vellum. The small ones have to be lifted up to throw their sticks. Maren Dowe's girl throws hers, and then stays to watch it go.` },
      { t: `It goes to the treasury tower under seal. The world will want proof.`, tone: 'shrewd', fx: { nobles: 2, drossen: -3 }, flags: ['register_kept'], out: `Lady Crowe seals it herself. She presses the seal down for a long time, with the gloved hand.` },
    ] });

  /* ---- week two: Saltmere is bought ---- */
  add({ id: 'salt1', who: `Master Joris Kemp, factor of the Saltmere fleet. He has come without samples.`,
    text: [`He has dined at your table and he will not, he says, insult it. The Duchess Ilse has taken King Osric's contract. Three free companies in Saltmere's pay, with engineers of the League and three great engines, will sit down before Harrow Keep within the week.`,
      `It is nothing personal. Saltmere does not surprise its customers; that is why he is here. And the Duchess, he adds, looking at the ceiling, has never yet signed a contract she would not hear a better offer on.`],
    advice: [[`Ser Humphrey Gault`, `Drossen paid six hundred. To turn them all would be more than we have. To turn some of them is three hundred, and I would pay it, Your Grace, and I ask that the court note who said so.`], [`Lady Crowe`, `Saltmere's guilds sell cloth in forty ports. Not one of those ports knows what the Tally is. The Duchess fears a bad name more than a bad debt.`]],
    options: [
      { t: `Three hundred crowns, for two companies to find that their ships are needed elsewhere.`, tone: 'shrewd', fx: { treasury: -300, saltmere: 10 }, flags: ['salt_outbid'], later: [{ in: 7, id: 'salt2' }], out: `"Two," he agrees. "The third is captained by a man who honours his contracts. One meets them occasionally. The engineers are Drossen's own, and are not for sale. I asked."` },
      { t: `Tell the Duchess that every port she trades in will learn what her crossbows were hired to guard: a counting-house of children.`, tone: 'stern', fx: { saltmere: -6, commons: 2, church: 2 }, flags: ['salt_shamed'], later: [{ in: 7, id: 'salt2' }], out: `For the first time the factor has no contract ready. "That," he says at last, "would be very bad for business." He says it as another man would say a prayer.` },
      { t: `Harrowmark will not bid against Drossen for its own walls. Let them come and look at them.`, tone: 'soldierly', fx: { host: 3, saltmere: -3, commons: 1 }, flags: ['salt_unbought'], later: [{ in: 7, id: 'salt2' }], out: `He bows. "I shall be on the last barge out," he says. "I should not like to be thought to have stayed for the view."` },
    ] });
  add({ id: 'engines', who: `Ser Corwin Hale, bowman. He has been down the river in a fishing boat and has, for once, no remark ready.`,
    text: S => [`The engines are coming up the Harrow on three barges, forty paces apart: great counterweight throwers, in tarred timber, with a Drossen engineer on each who does nothing all day but measure. They will be landed at the mill the night after next. From there they can reach the keep. They can reach the nursery wing.`,
      `He counted the stones in the barges. He says they have brought four hundred, and that they are all the same size.`],
    advice: [[`Ser Corwin Hale`, `A dozen bows, fire-arrows, a dark night and the wind from the west. I can have two of the three. I should like it noted that I am volunteering, since it will not happen again.`], [`Ser Bryn Oakes`, `If he's caught on the water I lose my best archers the night before I need them.`]],
    options: [
      { t: `Go. Take your dozen. And come back; that is an order and not a hope.`, tone: 'fair', fx: { host: 2, renown: 1 }, flags: ['engines_burnt'], out: `Two barges burn to the waterline. From the tower it looks like two more stars low on the river. Ser Corwin comes home at dawn, soot to the eyes, and says that the third was damp and he takes it personally.` },
      { t: `I'll take the second boat myself.`, tone: 'soldierly', fx: { host: 4, renown: 4, rest: -15, clean: -20, nobles: -2, xp: 20 }, flags: ['engines_burnt', 'engines_king'], out: `Two barges burn. You come home at dawn smelling of tar, and find the queen waiting on the water stair with a lantern. She does not say anything. She holds the lantern up, and looks, and counts your arms and legs.` },
      { t: `No. Every archer stays on the wall. We will take what they throw.`, tone: 'stern', fx: { host: -1, nobles: 1 }, flags: ['engines_whole'], out: `Ser Corwin shrugs, as if it were nothing to him. He spends the evening on the tower roof, looking down the river, counting under his breath.` },
    ] });
  add({ id: 'weir4', who: `Hob Tanner, miller; Ser Bryn Oakes; and the river Harrow, which is the matter before the court.`,
    text: S => [S.flags.weir_low ? `Since the weir was lowered the Harrow runs thin below the mill, and the League's barges will have to be poled up it. Ser Bryn asks that the sluices be opened wide tonight and the river dropped to its stones, to strand the engines a mile short of where they can reach the keep.`
      : `The weir is high and the mill pond is brim full, and below it the League's barges are coming up the river with the engines. Ser Bryn asks leave to break the weir on the night they pass, and put the whole pond down the Harrow on top of them.`,
      `Either way the mill is lost for a season, and Tanners' Row floods again. The miller has a different proposal, which is a boom of his own barges chained across the river at the mill. He has a third, which he mentions last.`],
    advice: [[`Ser Bryn Oakes`, `A thing that throws a stone the weight of an ox over my wall is a thing I'd give a mill to be rid of. I'd give two.`], [`Lady Crowe`, `The miller's third proposal will concern the price of flour in a siege. I have not heard it. I have met him.`]],
    options: S => [
      { t: S.flags.weir_low ? `Drop the river. The Crown rebuilds the mill and Tanners' Row, after.` : `Break the weir. The Crown rebuilds the mill and Tanners' Row, after.`, tone: 'soldierly', fx: { host: 5, commons: -3, granary: -1, treasury: -40 }, flags: ['weir_flood'], out: `Hob Tanner holds his hat in both hands. "Four generations," he says. Then he asks to be the one who opens the sluice, since he knows how it sticks.` },
      { t: `The boom of barges. Chain the river at the mill.`, tone: 'shrewd', fx: { host: 3, treasury: -40, commons: 1 }, flags: ['weir_bridge'], out: `Eleven barges, chained. The miller charges for the chain. It makes a good bridge, and Underwall will be walking across it long after anyone remembers what it was for.` },
      { t: `Leave the river be. The mill grinds night and day for the siege, at the miller's price.`, tone: 'fair', fx: { granary: 2, treasury: -80, host: -1 }, flags: ['miller_rich'], out: `That was the third proposal. Hob Tanner grinds for six days without sleeping and comes out of it the richest man in Underwall and, for the first time, a popular one.` },
    ] });
  add({ id: 'queen1', who: `Queen Elinor of Harrowmark, who does not petition. She has come down to the hall to be answered in front of it.`,
    text: [`The engines will reach the nursery wing. Lord Finch, the physician and half the council have each come to her privately to urge that the children be sent west to Aurenne before the river is closed: the Princess Wren, the Prince, and the Princess Ada with her nurse. Queen Maud would receive them gladly. She has been asking for one of them all month.`,
      `The queen wishes it decided here, aloud. She says that Underwall has four hundred children and nowhere to send them, and that the town will know by nightfall what the King and Queen did with theirs.`],
    advice: [[`Lord Finch`, `The succession of the realm is asleep in a room a stone can reach, Your Grace. I have known that boy since he was baptised. I beg you to send them.`], [`Queen Elinor`, `I am afraid for them every hour. I want that understood. I am telling you what I think is right, which is a different thing, and I have not found it comfortable.`]],
    options: [
      { t: `They stay. The nursery moves to the undercroft, with the town's children, and I shall sleep at the door of it.`, tone: 'soldierly', fx: { commons: 6, host: 3, spirits: -4, aurenne: -2 }, flags: ['children_stay'], out: `The undercroft fills with pallets. Dame Ottilie brings Princess Ada down in a basket. Prince Tam is put in charge of the candle and takes it very seriously. The town does know by nightfall.` },
      { t: `The girls go west to their great-aunt, tonight. The prince is the heir, and stays with his people.`, tone: 'fair', fx: { aurenne: 8, commons: 1, spirits: -6, nobles: 2 }, flags: ['girls_sent', 'match_agreed'], out: `Wren goes with her books in a pillowcase and her chin up. The baby sleeps through all of it. The queen rides beside the litter as far as the ford, and comes back alone, and does not come to dinner.` },
      { t: `All three go west. A king cannot fight with his heart in a room a stone can reach.`, tone: 'kind', fx: { aurenne: 10, commons: -5, nobles: 3, spirits: -3 }, flags: ['children_sent', 'girls_sent', 'match_agreed'], out: `They go at dusk. Prince Tam does not speak to you. On the wall of the town, people watch the litter out of sight, and then turn and look up at the keep.` },
    ] });
  add({ id: 'council2', who: `The council of Harrow Keep, in open court. Ser Bryn Oakes has the keep on the table in bread.`,
    text: S => [`The companies sit down before the wall tomorrow: ${S.flags.salt_outbid ? 'one company, the two others having discovered urgent business at sea' : S.flags.salt_shamed ? 'three companies, one of which is said to be unhappy in its work' : 'three companies, some six hundred hired men'}, and the League's engineers with ${S.flags.engines_burnt ? 'the one engine Ser Corwin left them' : 'three engines'}${S.flags.weir_flood ? ', if they can drag it out of the river' : ''}.`,
      `Hired men assault once, hard, at the hour they are paid for, and then they look at the sun. The council agrees that the keep must be held through that hour. It agrees on nothing else.`],
    advice: [[`Ser Bryn Oakes`, `Give up the town wall. It's too long for what we have. Bring everyone inside the keep and hold the short line.`], [`Ser Corwin Hale`, `An engine needs a crew, and a crew needs to stand in the open. Give me the gatehouse roof and I shall spoil their arithmetic.`], [`Father Anselm`, `If the town wall is given up, Your Grace, the town will burn. They know it. They are standing outside this hall now, waiting to hear whether they are worth a wall.`]],
    options: [
      { t: `We hold the town wall. All of it. Every house in Underwall is inside my line.`, tone: 'kind', fx: { commons: 6, host: -1 }, flags: ['plan2_town'], out: `Ser Bryn says it cannot be done with the men he has. Then he goes out and finds that Underwall has come to the wall with whatever it had in the shed, and that he has more men than he thought.` },
      { t: `The keep only. The town comes inside, and we hold what can be held.`, tone: 'stern', fx: { host: 4, commons: -4, nobles: 1 }, flags: ['plan2_keep'], out: `The town comes in by the east gate all night, carrying what it can. Many of them stop on the bridge and look back at their own roofs.` },
      { t: `Hold the wall, and at their paid hour I take the knights out by the postern and go for the engineers.`, tone: 'soldierly', fx: { host: 4, renown: 2, nobles: -2, commons: 2 }, flags: ['plan2_town', 'plan2_sortie'], out: `"Four knights and a king, against the only men in that army who aren't for sale," says Ser Corwin. "Well. At least they will be easy to tell from the others."` },
    ] });
  add({ id: 'muster2', who: `No petitioners. The companies of Saltmere are drawn up before the wall, and their engineers are measuring it.`,
    text: S => [`They are well-equipped, bored men under bright banners, sitting on their shields and waiting for the hour. Behind them the League's engineers, in grey, walk up and down with rods and cords. ${S.flags.children_stay ? 'Under your feet, in the undercroft, four hundred children and three of your own are being told a story by Father Anselm.' : 'The nursery wing is empty, and the shutters are closed.'}`,
      `The first stone has not yet been thrown. One matter only: the word to the wall.`],
    advice: [[`Ser Corwin Hale`, `Eleven hundred paces to the nearest engine. Too far. I shall wait. I have been told that I am good at it.`], [`Ser Bryn Oakes`, `They're paid till sundown. Remember that. All we have to do is cost more than they were given.`]],
    options: [
      { t: `"Those men are here for wages. You are here for what is behind you. Let us see which lasts the day."`, tone: 'soldierly', fx: { host: 4, commons: 1 }, out: `It goes along the wall. Somebody shouts down to the companies to ask what they are being paid. Somebody down there, to general surprise, shouts back the figure.` },
      { t: `"Keep your heads down when the stones come. I need every one of you tomorrow as well."`, tone: 'kind', fx: { host: 3, spirits: 2 }, out: `They laugh, which is what was wanted. Then the first arm goes up behind the grey men, very slowly, and everyone stops laughing and watches it.` },
      { t: `Have the bells rung. All of them. Let them count that.`, tone: 'shrewd', fx: { host: 3, church: 2, commons: 2 }, out: `Every bell in Underwall and the cracked one in the chapel. It is not in tune. The engineers stop measuring and look up, as men do who have been reminded of something.` },
    ] });

  /* =========================================================================================================
   * WEEK THREE: Harrowmark marches (days 15 to 21)
   * ========================================================================================================= */
  add({ id: 'after2', who: `The matter of the siege. Ser Bryn Oakes reports for the garrison and the town.`,
    text: S => [`The stones came all morning, and at the paid hour the companies came after them. ${S.flags.plan2_sortie ? 'At that hour you went out by the postern with four knights, toward the men in grey.' : S.flags.plan2_keep ? 'The town was empty when they entered it. The keep was not.' : 'Underwall stood on its own wall, with spears and bill-hooks and a baker\'s peel.'} At sundown the banners of Saltmere were struck, as the contract provided.`,
      `The engineers of the League left their rods in the meadow. Lord Finch must set the day down.`, note(S, 2)],
    advice: [[`Ser Bryn Oakes`, `Twice now they've sent other men's sons against this wall. Next it'll be the Vale's. Then somebody else's. They have a great many other men's sons. That is the whole of their method.`], [`Lady Crowe`, `Every week we hold, Your Grace, the Tally House at Fenwick takes in another cartload against somebody's good conduct. I have the figures. I did not ask for them. They send them to me, as a courtesy.`]],
    options: after(2, [
      { t: `The assault was broken on the wall, and the engines were taken.`, tone: 'soldierly', fx: { host: 5, commons: 5, renown: 8, saltmere: -4, nobles: 2, xp: 80 }, out: `The companies marched down to their ships in good order, and their captain sent up a case of wine with his compliments. Mistress Brask has had it tested on Ser Humphrey.` },
      { t: `The wall held until sundown. Then they went, as hired men do.`, tone: 'fair', fx: { host: 2, commons: 2, renown: 4, xp: 50 }, out: `Lord Finch writes "held". There is a hole in the nursery wing that the sky comes through. Nobody was in it.` },
      { t: `The town wall fell. The keep held. Half of Underwall is ash.`, tone: 'stern', fx: { host: -5, commons: -6, nobles: -3, spirits: -8, xp: 30 }, out: `Lord Finch writes it. Then he lays down the pen and says, to nobody, that he had thought a peace could be kept by one side.` },
    ]) });
  add({ id: 'march15', who: `The whole council of the realm, and every soul that can crowd into the hall behind it. There is one question, and Lord Finch puts it himself.`,
    text: S => [`In forty years no army of Harrowmark has crossed its own border. Old men in Underwall were born into that peace and meant to die in it. It is the thing the kingdom is proudest of, more than its wool.`,
      `Two days east, in the Fen March that Harrowmark once swore to protect, stands the Tally House of Fenwick, with some three hundred children in it, held against the conduct of their towns. Duke Rennick of the Vale holds the March for Drossen with his levies, and Marshal Varrow is with him. Twice the League has sent others against this wall. It will send a third.`,
      `The Chancellor asks whether the King of Harrowmark means to go to Fenwick. He asks it standing, in the full form, and his voice does not quite hold.`],
    advice: [[`Lord Finch`, `Once it is crossed, Your Grace, it is crossed. Your grandson will be able to say "there is precedent". I have spent my life making sure there was none. I ask you to be certain.`], [`Ser Humphrey Gault`, `I have reckoned what it costs to march. I have also, for the first time, reckoned what it costs not to. The second sum is the larger. I have checked it. I wished it otherwise.`], [`Queen Elinor`, `Maren Dowe is at the back of the hall. So is Agnes Thorne. So, I think, is everybody. Whatever you say, say it to them.`]],
    options: [
      { t: `We go for the children, and for nothing else. Not one acre, not one crown. When they are out, we come home.`, tone: 'kind', fx: { commons: 6, church: 4, host: 3, nobles: -2, drossen: -8, xp: 20 }, flags: ['marching', 'march_wards'], later: [{ in: 1, id: 'finch2' }], out: `Nobody cheers. It is not that kind of silence. Then, at the back, the weaver from Fenwick sits down on the floor, quite suddenly, as if her legs had been waiting a month to do it.` },
      { t: `We go by the law. A herald rides to Drossen today with our cause in writing: the Treaty of the Reeds, broken, and by whom.`, tone: 'fair', fx: { nobles: 4, church: 2, host: 2, commons: 3, drossen: -6, xp: 20 }, flags: ['marching', 'march_law'], later: [{ in: 1, id: 'finch2' }], out: `Rowan Tuck rides out at noon with the declaration in a leather case. It is the first that Harrowmark has issued since your grandfather's time. He has asked to be allowed to read it in his full voice.` },
      { t: `We go, and we do not stop at Fenwick. There is a gate in Drossen behind which all of this is kept.`, tone: 'soldierly', fx: { host: 6, commons: 4, nobles: -4, drossen: -12, renown: 3, xp: 20 }, flags: ['marching', 'march_gate'], later: [{ in: 1, id: 'finch2' }], out: `Ser Bryn closes his eyes. "Twenty years of other men's wars," he says, "and I never once thought I'd want one of my own." Then he goes to count wagons.` },
    ] });
  add({ id: 'finch2', who: `Lord Aldous Finch, Chancellor of Harrowmark under three kings. He has come without the roll.`,
    text: S => [`He has the chain of his office in his hands and not about his neck. He lays it on the step of the dais, with some care, since it is heavy and he is old.`,
      `He says that he drafted the peace with Aurenne, and the peace with the clans after Tarn Howe, and that he advised the late king to let the Fen March go and call it peace. He says he sees now what that last advice bought, and who has been paying for it. He does not think the man who gave it should be the man who seals a war.`],
    advice: [[`Queen Elinor`, `He is wrong to go and right about why. I do not know what you do with that. I never have, with him.`], [`Pip`, `Nuncle, if he goes, who will tell you the law? I can only tell you the truth, and that is a much smaller subject.`]],
    options: [
      { t: `Put it on again. I do not want a chancellor who agrees with me. I want the one who made me say it three times.`, tone: 'kind', fx: { nobles: 4, spirits: 3, xp: 10 }, flags: ['finch_stays'], out: `He looks at the chain for a while. Then he stoops for it, and Ser Wat is there before him and puts it over his head, very gently, as one would harness something old and valuable.` },
      { t: `Then seal one thing more before you go. Draft the declaration yourself, so that it is lawful, and so that it ends.`, tone: 'shrewd', fx: { nobles: 3, church: 2, xp: 10 }, flags: ['finch_writes', 'finch_stays'], out: `He writes it in one night. It gives the cause, and it gives the day on which the war must stop: the day the last ward is struck off. He says that every war should be made to carry its own ending, and that he is sorry it has taken him forty years to draft one.` },
      { t: `You have earned your rest, my lord. The realm thanks you.`, tone: 'fair', fx: { nobles: -3, spirits: -4 }, flags: ['finch_resigned'], out: `He bows. The next morning he is in the hall at his usual hour, without the chain, standing where he has always stood. He says that he is a private man now and may stand where he likes. Nobody asks him to move.` },
    ] });
  add({ id: 'tamride', who: `Prince Tam of Harrowmark, heir to the realm, eleven years old. He has put on his good tunic, and has been announced.`,
    text: [`He petitions in the proper form; Rowan Tuck has plainly coached him. He says that he is eleven, that Ser Bryn was a page at eleven and carried water at a siege; that the Host marches in five days and he is not to go, and he understands that; and that before it goes he asks to ride out once with his father, armed, on a real errand, so that he will know what it is the others are doing.`,
      `He adds, less formally, that Ser Wat has said he will come.`],
    advice: [[`Queen Elinor`, `I have views. You know them. I find that I also remember being eleven, and being told to wait, by people who then went and did the thing without me.`], [`Ser Wat Dunmore`, `I shall ride at his stirrup, Your Grace. He will not get past me. Nothing does. It is the one thing I am sure of.`]],
    options: [
      { t: `He rides with me this afternoon. Ser Wat at his stirrup, and the short sword.`, tone: 'soldierly', fx: { spirits: 6, host: 2, xp: 10 }, mission: 'princes-first-ride', flags: ['tam_rode'], out: `He does not shout. He goes rather white, and bows, and walks out of the hall very carefully. The shout comes from the stair, a moment later, where he thinks you cannot hear it.` },
      { t: `He may ride to the edge of the Greenwood with Ser Wat, and no further.`, tone: 'fair', fx: { spirits: 3 }, flags: ['tam_wat'], out: `They are back by dusk. The prince reports that they saw a white stag at the wood's edge. Ser Wat, asked, says that he saw a stag, and that it was white, and that he does not see why this is remarked on.` },
      { t: `Not this year. And I shall tell him why myself, tonight, not from this chair.`, tone: 'kind', fx: { spirits: -2, rest: -3 }, flags: ['tam_waits'], out: `You tell him on the wall, at sunset, looking east. He listens to all of it. At the end he says, "But you will take me when you can?" and it is not really a question about riding.` },
    ] });
  add({ id: 'salt2', who: `Master Joris Kemp, factor of Saltmere. He has come back up the river under a white flag, and seems faintly surprised to be doing it.`,
    text: S => [S.flags.salt_shamed ? `The guild-masters of Saltmere have had letters from eleven ports asking what a Tally House is. They have called on the Duchess in a body, which has not happened in her reign.` : S.flags.salt_outbid ? `The Duchess has considered the events before Harrow Keep, and the price paid for two of her companies to miss them, and concludes that she backed the wrong account.` : `The Duchess has considered the events before Harrow Keep and the state in which her companies came home, and concludes that Drossen sold her a poor investment.`,
      `Saltmere is prepared to leave the League of Order. The factor is empowered to discuss what that would be worth to Harrowmark. He has, he admits, been told a lower figure than he will begin with.`],
    advice: [[`Lady Crowe`, `She will come over for money or for her good name. If it is for money she will go back for more money.`], [`Ser Humphrey Gault`, `I should like, just once, to buy something from that man and afterwards find that I own it.`]],
    options: [
      { t: `Not for coin. Saltmere leaves the League, and closes its harbours to the Tally's ships. In return it keeps Harrowmark's wool trade, and its name.`, tone: 'shrewd', fx: { saltmere: 14, treasury: -20, commons: -1 }, flags: ['saltmere_turned'], out: `He takes out no contract. He writes it fresh, on a clean sheet, and reads it back twice. "I have never drafted one of these without a price in it," he says. "It is rather restful."` },
      { t: `Two hundred crowns, and her companies come north again under my banner when I call.`, tone: 'fair', fx: { saltmere: 8, treasury: -200, host: 2 }, flags: ['saltmere_turned', 'saltmere_paid'], out: `"Done," says the factor, with visible relief at being back on familiar ground.` },
      { t: `Saltmere threw stones at my children's beds. It may leave the League for nothing, or stay in it and be remembered.`, tone: 'stern', fx: { saltmere: -4, commons: 3, host: 1 }, flags: ['saltmere_cold'], out: `He bows. "I shall tell her exactly that," he says. "She will not like it. I think it may be very good for her."` },
    ] });
  add({ id: 'crowe1', who: `Lady Sabine Crowe, Keeper of the Seal. She has asked for the doors to be shut, and then asked that they be opened again.`,
    text: [`A letter came for her in yesterday's bag from Drossen, addressed in a clerk's hand to "Number 212". Half the council saw it before she did. She has decided that the court will hear the rest from her.`,
      `She takes off her right glove. Nobody in Harrowmark has seen her without it in thirty years. On the back of the hand, old and white, are three strokes and a bar.`,
      `She was a ward of the first Tally House, in Drossen itself, before it had a name. They taught her to write a clear hand and keep a register. She kept it for six years. At nineteen she walked out with the house cipher in her head, and came west, and has been keeping the letters of Harrowmark ever since. The letter says only that her place has been held for her.`],
    advice: [[`Lord Finch`, `I have known for twenty-eight years, Your Grace. She told me the week she was sworn. I judged it was hers to tell. If that was a fault, it was mine, and I will answer for it.`], [`Ser Humphrey Gault`, `She has had the seal of the realm in her keeping since before I had a ledger. If she had been theirs we should have been a province by now. I say that as an accountant.`]],
    options: [
      { t: `Put your glove on, my lady, or leave it off, as you like. The seal is where it should be.`, tone: 'kind', fx: { nobles: -1, spirits: 3, church: 1, xp: 10 }, flags: ['crowe_trusted'], out: `She does not put it on. She goes back to her place at the foot of the dais and takes up the day's letters, with the bare hand, where the court can see it.` },
      { t: `You know their cipher. Write me an order, in the Tally's own hand, that opens a gate at Fenwick.`, tone: 'shrewd', fx: { host: 3, drossen: -4, xp: 10 }, flags: ['crowe_trusted', 'crowe_cipher'], out: `"I had hoped you would ask," she says. "I have had it written for nine years. I only needed a king who would go and use it."` },
      { t: `The seal goes to Lord Finch until the war is done. It is not a judgment. It is a precaution.`, tone: 'stern', fx: { nobles: 3, spirits: -4, host: -1 }, flags: ['crowe_relieved'], out: `She unhooks the seal from her girdle and puts it in the Chancellor's hand. He takes it as if it were hot. She puts her glove back on, buttons it, and asks whether she may still read the letters, since nobody else can.` },
    ] });
  add({ id: 'isolde3', who: `Ser Isolde Marrin, knight of the household. She has asked to be heard as a petitioner, and stands where they stand.`,
    text: [`She was born in Fenwick, and was nine when the Marrins came west to serve the old king. When her father died her mother went back to keep the house, and was in it when the March fell. She has not been heard from in two years. The house is in Reed Street. From its upper window, she says, one can see into the yard of what is now the Tally House.`,
      `She asks to lead the van when the Host comes to Fenwick. She says she knows every lane of it. She says it very steadily, and her hands are shut.`],
    advice: [[`Ser Bryn Oakes`, `She's the best lance I have, and she'll be the best of us if she lives. Put her in front of her own mother's door with Varrow behind it, and I'd not wager on the "if".`], [`Ser Corwin Hale`, `Give it to her. I'll be behind her. I shall complain the whole way, so that she knows where I am.`]],
    options: [
      { t: `The van is yours, Ser Isolde. Ser Corwin's bows go with you. Bring them all home.`, tone: 'soldierly', fx: { host: 3, renown: 1, spirits: 2 }, flags: ['isolde_van'], out: `She goes down on one knee, which she has never done at court, and is up again before anyone can make anything of it.` },
      { t: `You ride at my side, and you show me the lanes. I want you where I can see you.`, tone: 'fair', fx: { host: 1, spirits: -1 }, flags: ['isolde_side'], out: `She accepts it. She has been a soldier long enough to hear the kindness in an order she did not want.` },
      { t: `Go in two days ahead of us, in a carter's smock. Find your mother. Open the Reed Street postern when you see our fires.`, tone: 'shrewd', fx: { host: 2, drossen: -2 }, flags: ['isolde_scout'], out: `Ser Bryn says it is madness. Ser Isolde says that she has been a nine-year-old girl in that town and knows exactly how little anyone looks at one. She is gone by dark.` },
    ] });
  add({ id: 'cell3', who: `The matter of last night, in the nursery wing. Lady Sabine Crowe, Ser Bryn Oakes, and a man in irons.`,
    text: S => [S.flags.spy_turned ? `He had written it all out for Lady Crowe three days ago, as he was bidden: the night, the stair, the door. So when a man came up the nursery stair with a blanket and a horse waiting below, Ser Bryn was sitting in the dark at the top of it with four of the garrison.`
      : S.flags.spy_held ? `A man nobody could afterwards place came up the nursery stair in the small hours with a blanket, and a horse waiting below. Ser Wat Dunmore was sitting on the top step. Prince Tam had asked him to guard the baby, and nobody had told him otherwise.`
      : `He came over the roof: the man who called himself Tam of nowhere much. He had a blanket, and a horse waiting below. Princess Ada was awake, having a tooth coming, and so therefore was Dame Ottilie, who met him in the nursery door with the warming pan.`,
      `He was not there to kill anyone. He was there for the child. The League wanted its ward from the first household of the realm, and had sent to collect her.`,
      `Lady Crowe has his name now: Ser Tamas Vey, a captain of Marshal Varrow's household, and nephew to the envoy. He is not afraid. Asked what he thought would become of him in a castle he could not hope to leave, he seemed surprised by the question.`],
    advice: [[`Queen Elinor`, `I have been up there. She is asleep. I counted her fingers, which is foolish. I am not fit to advise you on this, Edric, and I know it. Ask someone else.`], [`Lady Crowe`, `Alive, he is the envoy's nephew, and that is worth something to somebody. Dead, he is a reason. I should like a week to find out which we need more.`]],
    options: [
      { t: `He hangs. Today, from the gate, where the east road can see it.`, tone: 'stern', fx: { host: 3, drossen: -8, nobles: 1, spirits: -3 }, flags: ['assassin_hanged'], later: [{ in: 3, id: 'cell4' }], out: `He climbs the ladder without being helped. The garrison, which had come to jeer, finds that it does not.` },
      { t: `The tower, in irons. Lady Crowe has her week.`, tone: 'shrewd', fx: { nobles: 1, host: -1 }, flags: ['assassin_kept'], later: [{ in: 3, id: 'cell4' }], out: `He thanks the guards who take him up. Maud Kettle has asked to be excused the duty. In twenty years it is the first thing she has asked for.` },
      { t: `Take him up to the nursery. Let him look at her, awake. Then put him on a mule for Drossen, to say what he saw.`, tone: 'kind', fx: { drossen: -3, commons: 3, church: 2, renown: 2 }, flags: ['assassin_sent'], later: [{ in: 3, id: 'cell4' }], out: `Princess Ada looks at him with great interest and takes hold of his chain. He stands quite still until she lets go. He rides out at noon. He does not look back, but at the bend of the road he stops the mule for a moment, for no reason anyone can see.` },
    ] });
  add({ id: 'clans20', who: `Dervla of the Skarn, speaker for the thanes. She has brought the spear again, and nobody mentions the door.`,
    text: S => [`The clans cannot march against the League while the thane's sons are in the Tally House. Everybody in the hall knows it, and she does not waste breath on it.`,
      S.nb.skarn >= 0 ? `What they can do is see. She unrolls a sheepskin on the step of the dais. Scratched on it is the Tally House of Fenwick: the yard, the wall, the dormitories, the gate the clerks use, the hour they change the guard. A Skarn drover has been selling them mutton for a month. Two crosses mark the window behind which Ruari and Con sleep.` : `She has brought nothing. She says that the thanes remember how they were answered at this gate, and that the Skarn will sit on their hills and see what kind of king goes to Fenwick.`,
      `She asks only that whoever goes in by that window speaks the boys' names before he touches them. They have been called by numbers for a year. They will not come to a stranger otherwise.`],
    advice: [[`Ser Bryn Oakes`, `That skin is worth a company to me. More.`], [`Lord Finch`, `It is, I think, the first treaty the Skarn have ever offered this Crown, Your Grace. It is drawn on a sheep. I should not let that deceive anyone as to its standing.`]],
    options: [
      { t: `Ruari and Con. I have the names. I will say them myself.`, tone: 'kind', fx: { skarn: 8, spirits: 2 }, flags: ['sons_promised', 'skarn_map'], out: `She rolls the skin and puts it into your hands, not the captain's. "Ruari will pretend he is not afraid," she says. "Con will bite. Do not mind it."` },
      { t: `When they are out, the clans come down. Not for me: against the men who took them.`, tone: 'shrewd', fx: { skarn: 4, host: 2 }, flags: ['skarn_map', 'clans_asked'], out: `"You need not ask that," she says. "You need only open the door, and then stand out of the way."` },
      { t: `The Host will bring out every child alike. I make no separate promise for a thane's.`, tone: 'fair', fx: { skarn: -2, commons: 2, church: 1 }, flags: ['skarn_map'], out: `She considers it. "That is a harder answer than the thane wanted," she says, "and a better one than he expected." She leaves the skin.` },
    ] });
  add({ id: 'council3', who: `The war council. Ser Bryn Oakes has laid out Fenwick on the floor of the hall in benches, and Ser Isolde has corrected two of the streets.`,
    text: S => [`Fenwick stands on a rise among the reed-beds: a walled wool town, with the Tally House built against its east gate in new grey stone. Duke Rennick holds it with some four hundred levies of the Vale, farmers mostly, and Marshal Varrow is there with a hundred of Drossen's own to see that they stand.`,
      `${S.flags.crowe_cipher ? 'Lady Crowe\'s order, in the Tally\'s cipher, will open the clerks\' gate for an hour at dusk.' : S.flags.isolde_scout ? 'Ser Isolde is already inside, in Reed Street, waiting for the fires.' : S.flags.skarn_map ? 'The Skarn sheepskin shows the gate, the yard and the window.' : 'Nobody in the Host has seen the inside of the place.'} The children are in the east dormitory. Whatever else is decided, nothing may be thrown, shot or set alight that could reach it.`],
    advice: [[`Ser Bryn Oakes`, `Take the town wall at the west, draw his levies onto it, and send a small party round by the reeds for the house. It's slow, and it's how nobody's child gets hurt.`], [`Ser Isolde Marrin`, `The Vale men don't want to be there any more than the clans did. Break Varrow's hundred and the rest will sit down in the road. He will be under his banner, on a grey. I have asked about the horse.`], [`Lady Crowe`, `Marshal Varrow will have orders about the wards if the town is lost. I know what the orders are. I copied them once, for another town. Be quick.`]],
    options: [
      { t: `The Host takes the west wall. I go round by the reeds, for the house, with the knights.`, tone: 'kind', fx: { host: 3, commons: 2, nobles: -1 }, flags: ['plan3_house'], out: `Ser Bryn moves a bench. "Then I've the wall," he says, "and you've the door. I'd have had it the other way about, but nobody asked the benches."` },
      { t: `We break Varrow first. Everything of his is under that banner. When it falls, the Vale goes home.`, tone: 'soldierly', fx: { host: 4, renown: 2, nobles: -1 }, flags: ['plan3_banner'], out: `Ser Isolde says nothing at all, with great intensity. Ser Wat asks whether he should bring the big shield. He is told yes.` },
      { t: `Send to Duke Rennick tonight. Tell his farmers that their own children are in that house too, and ask them which way they mean to face.`, tone: 'shrewd', fx: { host: 2, nobles: 2, drossen: -3 }, flags: ['plan3_vale'], out: `The letter goes over the wall tied to a turnip. It is not a dignified embassy. It is read, by morning, at every watch-fire the Vale has.` },
    ] });
  add({ id: 'muster3', who: `No court. The Host of Harrowmark stands at the old border stone on the Fenwick road, at first light, and the roll is on a drumhead.`,
    text: S => [`The stone is grey and waist-high, with the hart of Harrowmark cut on this side and nothing on the other; Drossen had the far face chiselled smooth. No soldier of the realm has passed it in forty years. The road beyond runs straight between the reed-beds, and at the end of it, small and clear in the morning, is a town with a grey house at its gate.`,
      `${S.flags.finch_resigned ? 'Lord Finch has come this far in a litter, as a private man, and has got down from it to stand by the stone.' : 'Lord Finch has come this far in a litter, with the roll, and has got down from it to stand by the stone.'} Seven hundred men are waiting to be told that they may walk past it.`],
    advice: [[`Lord Finch`, `I set this stone in my own mind every day for forty years, Your Grace, and called it peace. Go past it. I will stand here and keep it for you until you come back.`], [`Ser Bryn Oakes`, `They'll follow you over. They'd like a word to carry while they do it.`]],
    options: [
      { t: `"There are three hundred children at the end of this road. We are going to fetch them home. That is all the war there is."`, tone: 'kind', fx: { host: 5, commons: 2, church: 2 }, out: `It goes back down the column from mouth to mouth. By the rearguard it has worn down to two words, "fetch them", and they march on that.` },
      { t: `Dismount, and lead your horse past the stone on foot, first, alone.`, tone: 'soldierly', fx: { host: 4, renown: 3 }, out: `The stone is cold. You put your hand on it as you go by. Behind you seven hundred men do the same, one after another, so that by noon the top of it is worn bright.` },
      { t: `"We were a kingdom that did not do this. Remember that we were. I mean us to be one again."`, tone: 'fair', fx: { host: 3, nobles: 3, spirits: 2 }, out: `The old Chancellor takes off his hat. He keeps it off until the last wagon has passed, and by then the sun is high.` },
    ] });

  /* ---- the Princess Wren and Aurenne: second to fourth visits ---- */
  add({ id: 'match2', who: `The Lord Ambassador of Aurenne, Guillem d'Ancy. He has left the harpist at his lodging.`,
    text: S => [S.flags.girls_sent ? `The princesses are safe at Queen Maud's court, where the elder has already corrected the librarian. Her Majesty takes it that the fostering is therefore begun, and wishes it put in ink.`
      : S.flags.match_agreed ? `Queen Maud is gratified, and wishes the agreement in principle to become an agreement in ink: the Princess Wren to come to her at ten. Until it is sealed her four hundred lances remain, with regret, on her own side of the border.`
      : S.flags.match_refused ? `Queen Maud has received Harrowmark's answer. She observes that a king who has just held his wall against the clans with a garrison might find a use for four hundred lances, and that she is not accustomed to asking twice for her own great-niece.`
      : `Queen Maud understands that the princess has now had time to read eleven clauses. She notes that the League of Order reads rather faster.`,
      `Princess Wren has sent down her copy. The margins are full. Clause seven, the wool staple, has been struck through and rewritten in a nine-year-old's best hand. Beside clause two, the fostering, she has written: "Yes, if I may come home for the lambing and bring my own books. A ward who cannot go home is a different thing and we should not use the same word."`],
    advice: [[`Queen Elinor`, `Her terms are better than the ones I was sent on. I would send them. My aunt respects nothing so much as being argued with correctly, and she has never been argued with by a child.`], [`Lord Finch`, `The betrothal clause binds nobody until both are of age to be asked, Your Grace. I drafted my own granddaughter's so. She was asked at nineteen and said no, and the families dine together to this day.`]],
    options: [
      { t: `Sealed as Queen Maud wrote it. The realm needs her lances more than her clauses need mending.`, tone: 'fair', fx: { aurenne: 14, nobles: 2, spirits: -5, commons: -2 }, flags: ['match_agreed', 'match_sworn'], later: [{ in: 9, id: 'match3' }], out: `The ambassador kisses your ring. Upstairs, a book is closed with care.` },
      { t: `Send back the princess's terms, in her own hand: the staple for ten years, home each spring, and her own books.`, tone: 'shrewd', fx: { aurenne: 5, spirits: 3 }, flags: ['match_countered'], later: [{ in: 9, id: 'match3' }], out: `The ambassador reads the margins, and reads them again. "Her Majesty," he says at last, "will want to know who taught the child."` },
      { t: `Harrowmark asks for Aurenne's friendship. It will not send a daughter away to get it. Not this year, of all years.`, tone: 'kind', fx: { aurenne: -8, spirits: 4, commons: 3 }, flags: ['match_refused'], later: [{ in: 9, id: 'match3' }], out: `He bows, correctly. The queen says afterwards that it was well said, and that she will now have to write her aunt the longest letter of her life.` },
    ] });
  add({ id: 'match3', who: `The Princess Wren of Harrowmark, nine years old, in her own person, by leave of the Queen. It is her first petition.`,
    text: S => [S.flags.girls_sent ? `She has come home from Aurenne for the purpose, with an escort of her great-aunt's knights and a letter in her sleeve. She says that Queen Maud is very frightening and that they got on.`
      : S.flags.match_sworn ? `The fostering is sealed. She does not ask to be released from it. She asks to be the one who tells Queen Maud so: in her own words, with her own terms set beside it for when she is older.`
      : S.flags.match_countered ? `Queen Maud has answered the margins. She grants the lambing and the books. She will not grant ten years of the staple; fifteen, she writes, "since I am being robbed by an infant I shall at least be robbed slowly". The princess asks leave to answer her great-aunt herself.`
      : `Her father's army is about to go east, and Aurenne's lances are on the wrong side of a border. The princess has read the treaty again. She asks that the refusal be withdrawn. She says that she has thought about the children at Fenwick, who were not asked, and that she is being asked, and that it seems to her that is the whole difference.`,
      `She has dressed for it, and stands where the petitioners stand. Rowan Tuck announced her without being told how.`],
    advice: [[`Queen Elinor`, `I did not put her up to it. I want that understood. I only did not stop her.`], [`Prince Tam`, `She practised on me. I said no four times to help and she beat me every time.`]],
    options: [
      { t: `Let her treat with her great-aunt herself. Her hand, her terms, my seal beneath.`, tone: 'kind', fx: { aurenne: 10, spirits: 6, nobles: -2, xp: 10 }, flags: ['match_wren', 'match_agreed'], out: `She writes to Queen Maud that night: four pages, no blots. Dame Ottilie says she did not ask for help with a single word and went through two candles.` },
      { t: `The Crown will answer for her: fostered at ten, home every spring, the staple for fifteen years. It is done.`, tone: 'fair', fx: { aurenne: 8, spirits: -2, nobles: 2 }, flags: ['match_agreed', 'match_crown'], out: `She curtsies, correctly, and withdraws. She has her mother's way of leaving a room.` },
      { t: `No. You are not a clause, Wren, and I will not have you think you must be one. I will find the lances another way.`, tone: 'soldierly', fx: { aurenne: -6, spirits: 4, commons: 2, host: 1 }, flags: ['match_off'], out: `For a moment she looks her age. Then she says, "Then you had better write to her nicely, Father. You are not good at it. I will check the letter." And she does.` },
    ] });
  add({ id: 'match4', who: `The Lord Ambassador of Aurenne, Guillem d'Ancy, to take his leave. The harpist is with him again.`,
    text: S => [S.flags.match_wren ? `Queen Maud has read the princess's four pages. She has sent them back sealed, with one line added in her own hand beneath: "This is the first letter from Harrowmark in forty years that I have enjoyed."`
      : S.flags.match_agreed ? `The fostering stands, and Queen Maud is content with it. Her contentment has not yet crossed the border in armour.`
      : `There is to be no fostering. Queen Maud has taken it, the ambassador says, "with the composure for which she is feared".`,
      `Aurenne's lances are mustered at the border: four hundred. Drossen has written to her too, twice, in very good Aurennais, offering a seat in the League and the Harrowmark wool staple outright. Whether her knights ride east, and under which banner, is the Queen's decision. She has asked the ambassador to bring back one thing, which is how Harrowmark asks.`],
    advice: [[`Queen Elinor`, `She wants to be asked properly. It is all she has ever wanted. My father could never bring himself to do it, and died owing her an apology.`], [`Ser Bryn Oakes`, `Four hundred lances arriving late and magnificent is still four hundred lances.`]],
    options: [
      { t: `Tell her that Harrowmark needs her, and that its king says so plainly, as a kinsman, with no ornament.`, tone: 'soldierly', fx: { aurenne: 10, nobles: -1 }, flags: ['aurenne_asked'], out: `The ambassador repeats it, to be sure of the words. "No ornament," he says. "She will not believe that I delivered it correctly. I shall take the harpist as a witness."` },
      { t: `The Queen writes to her aunt, as her niece. I set my seal below hers.`, tone: 'kind', fx: { aurenne: 13, spirits: 2, nobles: 1 }, flags: ['aurenne_asked', 'elinor_wrote'], out: `Queen Elinor writes it at the high table, quickly, and lets nobody read it. She seals it herself and gives it to the ambassador with both hands.` },
      { t: `Harrowmark asks nothing. She knows where we are going, and why.`, tone: 'stern', fx: { aurenne: -6, host: 1 }, flags: ['aurenne_unasked'], out: `"I shall tell her that," says the ambassador. "It is, almost word for word, what her brother used to say. It was not a happy correspondence."` },
    ] });

  /* =========================================================================================================
   * WEEK FOUR: the gate of Drossen (days 22 to 30)
   * ========================================================================================================= */
  add({ id: 'after3', who: `The matter of Fenwick. The Host is home across the border stone, and it has not come home alone.`,
    text: S => [`They came back down the Fenwick road yesterday at dusk: the Host, and its wounded, and behind them every cart the Fen March could find. ${S.flags.isolde_scout ? 'Ser Isolde opened the Reed Street postern when she saw the fires, as she said she would.' : S.flags.crowe_cipher ? 'The clerks\' gate opened at dusk to an order in the Tally\'s own cipher, and stayed open.' : 'It was done the hard way, by the wall.'}`,
      `Lord Finch was at the stone, where he said he would be. He must set the day down, and for once he is in no hurry to be told.`, note(S, 3)],
    advice: [[`Ser Bryn Oakes`, `The Vale levies sat down in the road as soon as they decently could. Varrow's own hundred did not. They were beaten and they stood there. I have seen men stand like that. Not that many, and not for that long.`], [`Queen Elinor`, `Whatever word you give him for the roll, go down to the bailey afterwards. You will want to see it. I have been there since dawn.`]],
    options: after(3, [
      { t: `The Tally House is broken, and Fenwick has rung its own bells.`, tone: 'soldierly', fx: { host: 6, commons: 6, church: 3, renown: 10, drossen: -8, xp: 100 }, flags: ['wards_freed', 'fenwick_free'], out: `Three hundred and twelve children are in the lower bailey, in the sun, with numbers sewn to their coats. The whole town of Underwall has come up, with scissors.` },
      { t: `We brought the children out, and could not hold the town.`, tone: 'fair', fx: { host: 3, commons: 4, church: 2, renown: 6, drossen: -5, xp: 70 }, flags: ['wards_freed'], out: `Lord Finch writes "the wards were brought out". It is all he writes. He says that it is the only line that future readers will look for.` },
      { t: `We were thrown back from the walls. Some sixty children got out through the reeds in the confusion. The rest were marched east.`, tone: 'stern', fx: { host: -5, commons: -3, nobles: -3, spirits: -10, drossen: 4, xp: 40 }, flags: ['wards_moved'], out: `Sixty are in the bailey. The others are on the road to Drossen, in column, being counted at every milestone. Lord Finch writes it all down, and his hand is quite steady, and he is weeping.` },
    ]) });
  add({ id: 'home22', who: `Dame Ottilie, governess of the royal nursery, for the children in the lower bailey. She has not been announced; she walked in.`,
    text: S => [`${S.flags.wards_freed ? 'Three hundred and twelve' : 'Sixty'} children, from four years old to fifteen. They form into lines when anyone in authority comes near. They eat when told, and stop when told. Asked their names, most give a number. The small ones do not cry, and Dame Ottilie says she would give a year's wages to hear one of them do it.`,
      `Their own towns are still under the League. Until the roads east are free, somebody must have them. She has come to say that it cannot be a dormitory. They have had a dormitory.`],
    advice: [[`Father Anselm`, `The chapel is theirs if it is wanted. But I think she is right, Your Grace. I think what they need is to be somewhere with a cat and nobody counting.`], [`Ser Humphrey Gault`, `Three hundred children is a great many bowls. I say it once, for form. I have already sent to the potter.`]],
    options: [
      { t: `Every household in Underwall that will take one, takes one. By name, not by lot.`, tone: 'kind', fx: { commons: 5, church: 3, granary: -1, xp: 10 }, flags: ['wards_town'], out: `By evening there is a queue at the bailey gate, and it is not the children who are queuing. A cooper from Smith's Row goes home with three, having come for one. He says they were standing together and he did not like to break the set.` },
      { t: `The keep takes them. The great hall, the gallery, the garden. The Queen has the ordering of it.`, tone: 'fair', fx: { commons: 2, nobles: -2, spirits: 4, granary: -1, treasury: -30, xp: 10 }, flags: ['wards_keep'], out: `The great hall of Harrow Keep fills with pallets. Princess Wren starts a school in the gallery. Prince Tam teaches eleven of them to climb the garden wall, and is forgiven. On the second night, somewhere in the dark, a small one cries, and the whole household listens to it as to a bell.` },
      { t: `Fen Row and the Fen folk have them. They are of the same country, and they know what the numbers mean.`, tone: 'shrewd', fx: { commons: 3, church: 2, treasury: -20, xp: 10 }, flags: ['wards_fen'], out: `The branded take in the numbered. Nobody in Fen Row asks a child its name. They wait, and feed them, and by the end of the week the names have begun to come back by themselves.` },
    ] });
  add({ id: 'sons',
    who: S => S.flags.wards_freed ? `Ruari and Con, sons of Brannoc, Thane of the Skarn. The elder has asked to be announced. The younger has not let go of his sleeve.` : `Brannoc, Thane of the Skarn, at your gate again, with nothing in his hands.`,
    text: S => S.flags.wards_freed ? [`They were behind the window with the two crosses. ${S.flags.sons_promised ? 'You said their names before you touched them, as you were asked. The small one bit you regardless.' : 'Ser Wat carried them out, one under each arm. The small one bit him. He did not see why it was remarked on.'}`,
        `Ruari is fourteen and stands very straight. He says that he knows what he and his brother are worth. He has been told it every day for a year. He asks what the King of Harrowmark means to do with them.`]
      : [`His sons were not among the sixty. They are on the road to Drossen with the rest, he supposes, if they are anywhere. He has come to ask one thing: whether the King of Harrowmark is still going after them, now that it is a longer road.`],
    advice: S => S.flags.wards_freed ? [[`Lady Crowe`, `With those two in your keeping the Skarn will do whatever you say. That is exactly what Drossen found. I leave it there.`], [`Queen Elinor`, `If they are still here tomorrow, Edric, then this is a Tally House with better curtains.`]]
      : [[`Ser Bryn Oakes`, `We're going. Tell him. I'd like to be the one to tell him, if it's all the same.`]],
    options: S => S.flags.wards_freed ? [
      { t: `You are worth nothing to me, Ruari, and nor is your brother. You are two boys. Go home. Ser Wat will ride with you to the tree line.`, tone: 'kind', fx: { skarn: 28, nobles: -2, spirits: 5, xp: 20 }, flags: ['sons_home'], out: `For a moment the boy does not understand it. Then he does, and has to look at the roof. They go up the hill that afternoon. Long after dark there is a fire on the Greywall, and then another, and then the whole ridge, from end to end.` },
      { t: `They go home today, with my own knights for escort. And the knights carry a question for the thane.`, tone: 'shrewd', fx: { skarn: 16, host: 2 }, flags: ['sons_home', 'clans_asked'], out: `The question comes back answered in a day. Brannoc says that he would have come unasked, and that he wishes he had been let.` },
      { t: `They stay as my guests until the war is ended. They will want for nothing.`, tone: 'stern', fx: { skarn: -22, nobles: 3, spirits: -5 }, flags: ['sons_kept'], out: `"Yes," says Ruari. "That is what the other one said also." He takes his brother's hand and waits to be shown where they are to be kept.` },
    ] : [
      { t: `I am going to the gate of Drossen, thane. Come with me, and say their names yourself.`, tone: 'soldierly', fx: { skarn: 14, host: 3 }, flags: ['sons_promised', 'clans_asked'], out: `He says nothing. He goes out to the gate, where he left his spear, and comes back in with it, and stands at the back of the hall among your own guard as if he had always stood there.` },
      { t: `I gave my word for every child in that house. It holds for the long road as for the short.`, tone: 'fair', fx: { skarn: 8, commons: 2 }, flags: ['sons_promised'], out: `"Then I will wait," says the thane. "I am good at it now. I have had a year."` },
    ] });
  add({ id: 'wards2', who: `Maren Dowe, weaver, of Fenwick. She was the first to ask. Lord Finch has kept her place on the roll since the fourth day.`,
    text: S => S.flags.wards_freed ? [`Tib and Annot were in the east dormitory. Tib is nine and knew her at once, across the whole width of the bailey, and ran.`,
        `Annot is six. She stood where she was until she was fetched. She answers to 2,209. She does not answer to her name, or to her mother. She holds her mother's skirt in one hand and does not look up.`,
        `Maren Dowe has not come to complain. She has come because she said she would come back to this hall when it was done, and to say that it is half done, and to thank you for the half.`]
      : [`Tib, who is nine, came out through the reeds with the sixty. He does not know where his sister is. They were kept in different rooms. He says that she is 2,209, in case that is of use.`, `Maren Dowe has him by the hand and will not be letting go of it. She asks whether the King is still going. She asks it quietly, because of the boy.`],
    advice: [[`Master Reed`, `There is no physic for it, Your Grace. I have none and I will not pretend to any. She will need to be called by her name ten thousand times, by somebody who is not in a hurry.`], [`Princess Wren`, `I could read to her. I would not ask her anything. I would just read. She could come or not.`]],
    options: S => S.flags.wards_freed ? [
      { t: `A house in Fen Row, a loom, and the Crown's bread for a year. All she needs to do is be their mother.`, tone: 'kind', fx: { treasury: -25, commons: 4, church: 2 }, flags: ['dowe_housed'], out: `The loom is set up by the window. The neighbours say that Maren Dowe sings at it the whole day, the same four songs, with the child sitting underneath. On the ninth day the child corrects her on a word.` },
      { t: `Let them lodge in the nursery wing a while. The princess will read, and nobody will ask anything.`, tone: 'fair', fx: { spirits: 4, commons: 2, nobles: -1 }, flags: ['dowe_keep'], out: `Wren reads every afternoon, to the wall, as if nobody were there. Annot comes a little nearer each day. In the second week she puts one finger on the page, on a picture of a goose, and says, "Margery." It is not her own name. It is a word. Dame Ottilie has to leave the room.` },
      { t: `Tell the girl that the King of Harrowmark has struck her number off, by his own hand, and that it may not be used to her again.`, tone: 'soldierly', fx: { commons: 3, spirits: 2 }, flags: ['dowe_struck'], out: `You go down on one knee to say it, so as to be the right height. She hears it. She does not answer. But she lets go of the skirt, and after a moment puts the hand, very carefully, on the royal sleeve instead.` },
    ] : [
      { t: `I am going. Number 2,209 is called Annot. I shall say it to her myself.`, tone: 'soldierly', fx: { commons: 4, host: 2, spirits: 2 }, flags: ['wards_promised'], out: `The boy looks up at you. "She won't know you," he says. "You have to say Tib sent you." It is entered on the roll in those words.` },
      { t: `The Crown will see the boy housed and fed, and you with him. The rest I cannot yet promise.`, tone: 'fair', fx: { treasury: -15, commons: 1 }, flags: ['dowe_housed'], out: `She thanks you for the house. She has learned exactly what a king can and cannot promise. It is a hard thing to watch someone know.` },
    ] });
  add({ id: 'gault2', who: `Ser Humphrey Gault, Treasurer. He has brought a strongbox into the hall, which he has not done in nineteen years, and it is not the Crown's.`,
    text: S => [`He has been at the Tally's register with Pell. It prices every ward: what each costs to keep, and what each is worth as a surety against the town it came from. It is, he says, exact. He recognised the method. It is his own.`,
      `Of the children brought out, some ninety have nobody: their towns burned, their people sold to the mines. He has reckoned what it costs to rear a child to fourteen in Harrowmark: bread, cloth, shoes twice a year, a trade. He has reckoned it for ninety. The box is his own savings, of thirty-one years. It comes to slightly more.`,
      `He asks leave to endow a house for them. He asks it stiffly, and would like it settled quickly, before anyone makes a remark.`],
    advice: [[`Pip`, `I have no jest, nuncle. He has gone and taken the only one there was.`], [`Lady Crowe`, `He was the last man in this court I should have expected it from. I have been wrong about a number of people this month. I find that I do not mind.`]],
    options: [
      { t: `Granted. It will be called Gault's House, and you will keep its accounts yourself.`, tone: 'kind', fx: { commons: 4, church: 3, nobles: 2, spirits: 4, xp: 10 }, flags: ['gault_house'], out: `"I should prefer it not to carry my name," says Ser Humphrey. It is carried by acclamation. He is seen that evening measuring the old tithe barn with a knotted cord, and pricing the slates.` },
      { t: `The Crown matches it, crown for crown. They are the realm's children now, not one man's charity.`, tone: 'fair', fx: { treasury: -150, commons: 5, church: 3, spirits: 3, xp: 10 }, flags: ['gault_house', 'crown_house'], out: `Ser Humphrey receives the Crown's share and enters it. Then he checks the sum twice, in the hope, he says, from long habit, of finding it smaller. It is the first time he has been glad not to.` },
      { t: `Keep your savings, Ser Humphrey. The lords of the shire will pay for this. They sat out the march; they may sit in on the bill.`, tone: 'shrewd', fx: { nobles: -5, commons: 4, treasury: 40, spirits: 2 }, flags: ['lords_house'], out: `The lords pay. Ser Humphrey takes his strongbox away again. The next morning the potter, the shoemaker and the schoolmaster of Underwall each find that an account has been opened in their favour by somebody who did not sign it.` },
    ] });
  add({ id: 'tamboar', who: `Prince Tam of Harrowmark, with a boar spear that is plainly somebody else's and has plainly been cut down.`,
    text: S => [`A great boar has come down into the Greenwood behind the mill and has turned over two carts on the wool road. The prince asks to go after it with his father. ${S.flags.tam_rode ? 'He has ridden out once, and came back having done as he was told.' : 'He has not yet ridden out; he says this would do for a first time as well as anything.'}`,
      `Nobody in the hall has forgotten how King Aldwin died. The prince has not forgotten it either. He says that is why. He says his uncle was told not to annoy a boar and did, and that he would like to learn how it is properly done, from someone who listens.`],
    advice: [[`Queen Elinor`, `A boar killed the last king, and my son would like to meet one. I notice that he has your chin when he says it. Take Ser Wat. Take all four. Take the garrison.`], [`Ser Wat Dunmore`, `I cut the spear down for him, Your Grace. It was mine. I had been told he might need one, by him.`]],
    options: [
      { t: `We go this afternoon. He stands behind my shoulder and does exactly as he is told.`, tone: 'soldierly', fx: { spirits: 6, host: 2, renown: 1 }, mission: 'the-prince-and-the-boar', flags: ['tam_boar'], out: `The queen comes down to the gate to see them off. She says nothing to the prince but "Listen to your father." She says nothing to you at all, and you understand every word of it.` },
      { t: `Ser Wat and Ser Corwin take the boar. The prince rides with them as far as the mill, to watch.`, tone: 'fair', fx: { spirits: 3 }, flags: ['tam_watched'], out: `He watches from the mill bridge. He comes home very quiet and asks Ser Wat a great many questions at supper, all of them sensible.` },
      { t: `No. Not a boar. Anything in the kingdom but that, Tam, and I am sorry.`, tone: 'kind', fx: { spirits: -2 }, flags: ['tam_noboar'], out: `He does not argue. He looks at your face and decides not to. He takes the spear back to Ser Wat himself, and thanks him for it.` },
    ] });
  add({ id: 'rennick', who: `A herald of the Vale March, in a faded green tabard that has had the badge of the League picked off it with a knife.`,
    text: [`Duke Rennick holds the Vale for Drossen, and has done for three years, since the day his own daughter was taken into the Tally. His levies sat down in the road at Fenwick. He sends his signet ring, and a letter in his own bad hand.`,
      `He says that he hanged two aldermen on King Osric's order and has not slept a whole night since. He offers the Vale's levies to Harrowmark for the march on the gate, and himself to whatever judgment the King sees fit, afterwards, if his daughter may first be brought out.`],
    advice: [[`Lord Finch`, `He did what he was made to do, Your Grace. So, in a smaller way, did I. I am not the man to advise severity.`], [`Father Anselm`, `The widows of those two aldermen are in Fen Row. I think that they should be asked. I do not think they should be told.`]],
    options: [
      { t: `The Vale marches with us. The Duke answers afterwards to the Vale, not to me: to the two widows, in open court.`, tone: 'fair', fx: { host: 4, commons: 3, church: 2 }, flags: ['vale_turned', 'rennick_judged'], out: `The herald says that the Duke expected nothing better, and had hoped for nothing worse. Four hundred farmers of the Vale fall in behind the Host with their own badges sewn back on.` },
      { t: `His levies, yes. And he rides in front of them, where a duke belongs.`, tone: 'soldierly', fx: { host: 5, nobles: 2 }, flags: ['vale_turned', 'rennick_front'], out: `He comes in person, a thin tired man on a good horse. He asks to be put where it is worst. Ser Bryn says he will see what can be arranged.` },
      { t: `Harrowmark does not march beside a man who hangs aldermen to order. The Vale may free itself. I will not stop it.`, tone: 'stern', fx: { host: -1, commons: 2, nobles: -2 }, flags: ['vale_alone'], out: `The herald bows and takes back the ring. Within the week the Vale has risen on its own account. It is brave and it is bloody, and the Duke is not at the head of it.` },
    ] });
  add({ id: 'osric1', who: `A herald of Drossen, in black and red, under a white staff. He does not give his own name. He gives his king's.`,
    text: S => [`Osric Vane, King of Drossen, First Signatory of the League of Order, has drawn up the whole power of his realm before Vane's Gate, the fortress on his border in which the Great Tally is kept: a thousand men, and himself among them.`,
      `He offers terms once. Harrowmark is to return within its border stone. ${S.flags.wards_freed ? 'The wards taken at Fenwick are to be given back, being the League\'s. He has their numbers.' : 'It is to cease to concern itself with the wards of the League.'} In exchange he will let it alone for his lifetime. He gives no reasons. The herald has been told to say that there is not time for reasons.`],
    advice: [[`Lady Crowe`, `He counts everything, and always has. I kept his registers for six years and I never learned what he was counting toward. I thought it was only greed. Lately I am less sure, and I do not like being less sure.`], [`Ser Bryn Oakes`, `A thousand, behind a gate. We've seven hundred and whatever the map table can scrape up. I'd like the allies on that table to be more than paint.`]],
    options: [
      { t: `Tell him that Harrowmark does not return children. It has only lately learned how to fetch them.`, tone: 'soldierly', fx: { drossen: -8, host: 3, commons: 3 }, flags: ['osric_refused'], out: `The herald bows from the saddle. "He said you would say something of the kind. He said to tell you that he is sorry for it."` },
      { t: `Every ward in Drossen struck off the Tally, by name, and I turn my Host round at the stone. That is my term. I have only the one.`, tone: 'fair', fx: { drossen: -3, church: 3, nobles: 2 }, flags: ['osric_countered'], out: `The herald writes it down. He writes "by name" and underlines it, and looks at what he has written rather longer than a herald should.` },
      { t: `Ask him what he is so afraid of, that he must keep other men's children in a ledger.`, tone: 'shrewd', fx: { drossen: 1, spirits: -1 }, flags: ['osric_asked'], out: `The herald is silent for a moment. "I carry what I am given, Your Grace," he says. "I was not given that."` },
    ] });
  add({ id: 'osric2', who: `Ser Casimir Vey, envoy of Drossen. He says it is the last time he will trouble this court, and seems to mean it kindly.`,
    text: S => [`He has no terms to read. King Osric has said what he has to say. The envoy has come, he explains, on his own account, which in thirty years of service he has not done before.`,
      `${S.flags.assassin_hanged ? 'He wears a black ribbon on his sleeve for his nephew. He does not speak of him.' : S.flags.assassin_sent ? 'His nephew came home on a mule, and has asked to be relieved of his commission. He would not say why. He said only that the child took hold of his chain.' : 'He looks older than he did a month ago.'}`,
      `He says that the Great Tally, the master register of every ward in the League, is kept in one room, in the gatehouse of Vane's Gate, on the first floor, behind a door with a grey lintel. There is no copy; King Osric does not trust copies. He says that a man who wished to end a thing, and not merely to win a battle, would want to know that. Then he waits to be arrested.`],
    advice: [[`Lady Crowe`, `It is true. I swept that room when I was eleven. I had hoped never to have to say where it was.`], [`Queen Elinor`, `He has a nephew, and we have a nursery, and he has come and told you this. I do not think those are three separate facts.`]],
    options: [
      { t: `Go home safely, Ser Casimir. If we both live, there is a place at my table for the man who told me that.`, tone: 'kind', fx: { drossen: 3, nobles: 1, spirits: 3 }, flags: ['tally_known', 'vey_friend'], out: `He bows lower than he has ever bowed, and holds it. "I have thought well of this court, Your Grace," he says. "I wished that said to someone before the end."` },
      { t: `Stay. You have just made yourself a dead man in Drossen, and I do not waste those.`, tone: 'shrewd', fx: { drossen: -4, nobles: 2 }, flags: ['tally_known', 'vey_stays'], out: `He considers it, and sits down, for the first time in five visits, on the petitioners' bench. Lord Finch, after a moment, goes and sits down beside him. They are much of an age.` },
      { t: `I thank you. And I tell you plainly that I shall burn that room, and everything in it, with my own hand.`, tone: 'soldierly', fx: { drossen: -8, host: 3, commons: 2 }, flags: ['tally_known', 'tally_sworn'], out: `"Yes," says the envoy. "I rather hoped that you would be the kind who said so aloud."` },
    ] });
  add({ id: 'bryn4', who: `Ser Bryn Oakes, captain of the guard. He has come as a petitioner, which he has never done, and plainly dislikes it.`,
    text: [`He has served beside you for twenty years, in four countries, in other kings' wars, and has disapproved of nearly all of it. He asks one thing for the day at Vane's Gate: to be at your right hand in the line, as he was at Corbray and at the Three Fords, and not behind it with the reserve, "counting".`,
      `He does not say why it matters. He stands very straight to ask it, and favours the left leg.`],
    advice: [[`Master Reed`, `He has forbidden me to tell you, so I am telling you. The left knee was laid open on the wall and has not knit. It will carry him through one charge. It will not carry him through a third. He knows it to the inch.`], [`Ser Isolde Marrin`, `He taught every one of us. If he is in the reserve, he lives to teach the prince. If he is beside you, then he is where he has been since before I was born. I do not know which of those is the kindness. I am glad it is not mine to say.`]],
    options: [
      { t: `At my right hand, Bryn. Where else?`, tone: 'soldierly', fx: { host: 4, spirits: 3 }, flags: ['bryn_side'], out: `He nods, once. "Good," he says. "I'd only have come anyway, and then there'd have been the awkwardness."` },
      { t: `You command the reserve. That is where I need the one man who will know when to send it. It is an order.`, tone: 'stern', fx: { host: 2, spirits: -3 }, flags: ['bryn_reserve'], out: `He takes it like a blow he had seen coming. "Then I'll send it at the right moment," he says, "and not one breath before, however it looks. You'll curse me." He salutes, and goes out, and does not limp until he is through the door.` },
      { t: `You hold Harrow Keep while I am gone. My wife and my children are in it. There is nobody else I would ask.`, tone: 'kind', fx: { spirits: 2, commons: 2, host: -2 }, flags: ['bryn_keep'], out: `He is silent for a while. "That's a low trick, Your Grace," he says at last. "Using the truth on a man." He will hold the keep. He asks that Ser Isolde be told she has the right of the line, and that she is to stay on her horse.` },
    ] });

  /* ---- the long eve: who comes ---- */
  const allies = S => {
    const a = [];
    if (S.nb.aurenne >= 50 || (S.flags.aurenne_asked && S.nb.aurenne >= 38)) a.push('ally_aurenne');
    if ((S.flags.saltmere_turned && S.nb.saltmere >= 10) || S.flags.saltmere_paid || S.nb.saltmere >= 45) a.push('ally_saltmere');
    if (!S.flags.sons_kept && (S.flags.sons_home || S.nb.skarn >= 40)) a.push('ally_skarn');
    return a;
  };
  add({ id: 'allies27', who: `Lady Sabine Crowe, Keeper of the Seal, with the state of the map table on the eve.`,
    text: S => { const a = allies(S), has = k => a.indexOf(k) >= 0; return [
      `She has had the painted table carried down into the hall, so that the court may see what a month of letters has bought. A month ago the League of Order lay round Harrowmark on three sides like a hand closing.`,
      has('ally_skarn') ? `The Skarn: Thane Brannoc is on the Fenwick road with six hundred spears, ${S.flags.sons_home ? 'and both his sons are at home by the fire, where he left them' : 'going to fetch his sons himself'}. The clans are no longer the League's. They are nobody's, which is how they like it, and for one day they are ours.` : `The Skarn: the passes are shut and the clans are behind them. ${S.flags.sons_kept ? 'The thane has been told where his sons are lodged. He has sent no answer of any kind.' : 'They have sent nothing. Not even an insult.'}`,
      has('ally_saltmere') ? `Saltmere: the Duchess has struck the League's flag in every harbour she owns. Three ships' crews are in the Drossen river with boarding axes${S.flags.saltmere_paid ? ', as paid for' : ', unpaid, which has never happened before and has alarmed the Treasurer'}.` : `Saltmere: the fleet is at sea, and flying nobody's flag. It will come back for whoever is still standing.`,
      has('ally_aurenne') ? `Aurenne: four hundred lances crossed the border at noon yesterday, under the Queen's own banner. They will be late. Queen Maud's knights are always late; it is so that everyone is looking.` : `Aurenne: the lances are mustered at the border and are staying there. Queen Maud sends her prayers, which Lady Crowe has valued, and entered.`,
      S.flags.vale_turned ? `And the Vale March, which was Drossen's first conquest, is marching beside the Host with its own badges sewn back on.` : ``,
      a.length === 3 ? `Lady Crowe permits herself one remark: that she has kept this table for three kings, and has not before seen it change colour in a month.` : a.length === 0 ? `Harrowmark stands in the middle of the table by itself, in red and gold. It has stood there before.` : `It is not everything. It is a great deal more than there was.`]; },
    advice: [[`Ser Humphrey Gault`, `I note that there is still time to buy one thing more, if there is still anything to buy it with.`], [`Queen Elinor`, `Whoever is on that table tomorrow, Edric, is there because somebody here wrote to them, or fed them, or gave them back a child. I should like the court to remember that this was also soldiering.`]],
    options: S => { const a = allies(S), o = [{ t: `So the table stands. We go with those it shows.`, tone: 'fair', fx: { host: a.length * 2, spirits: a.length * 2 }, flags: a.concat(['allies_set']), out: `The table is carried back up to the council chamber. Lady Crowe walks beside it with one bare hand on Harrowmark, to keep the pieces from sliding.` }];
      if (a.indexOf('ally_saltmere') < 0 && S.treasury >= 250 && S.nb.saltmere > -30) o.push({ t: `Send a fast boat after the Saltmere fleet, with two hundred and fifty crowns in it.`, tone: 'shrewd', fx: { treasury: -250, saltmere: 6, host: a.length * 2 + 2 }, flags: a.concat(['allies_set', 'ally_saltmere', 'saltmere_paid']), out: `The boat goes down the Harrow on the evening tide. The answer comes back at midnight, by lantern from the estuary: three long flashes, which the factor's code book gives as "received with thanks".` });
      if (a.indexOf('ally_skarn') < 0 && S.flags.sons_kept) o.push({ t: `Send the thane's sons home tonight, with no message and no condition.`, tone: 'kind', fx: { skarn: 30, nobles: -2, host: a.length * 2 + 2, spirits: 4 }, flags: a.concat(['allies_set', 'ally_skarn', 'sons_home']), out: `Ser Wat takes them up the hill by torchlight. He is back before dawn. "The thane did not say anything," he reports. "He picked up the small one. Then every man there went to fetch his spear."` });
      return o; } });
  add({ id: 'council4', who: `The last war council, in the great hall, with the doors open and the whole household listening from the stair.`,
    text: S => [`Vane's Gate closes the only road into Drossen: a grey wall across a valley, a gatehouse in the middle of it, and before it, on the open ground, King Osric with a thousand men in three lines. He takes the field himself, in the last line, with his guard.`,
      `The Host is ${S.flags.host_thinned || S.flags.host_thinned2 ? 'six hundred' : 'seven hundred'}, and whoever the table brings. Behind that gate are some three thousand wards who have never been anywhere else. ${S.flags.tally_known ? 'And on the first floor of the gatehouse, behind a grey lintel, is the one book in which they are numbers.' : 'Somewhere inside it is the register in which they are numbers.'}`],
    advice: [[`Ser Bryn Oakes`, `Let him come to us across the open ground and break on the line. It is how you beat a bigger man. You let him get tired of hitting you.`], [`Ser Isolde Marrin`, `He comes forward himself with the last line. If the King and the four of us are still standing by then, I know where I should like us to be standing.`], [`Lady Crowe`, `Win the field and leave the register, and in ten years there is another Osric. I would burn the book if I lost half the battle doing it. But I am not impartial, and I say so.`]],
    options: [
      { t: `We hold the line and let him break on it. I fight in the front of it.`, tone: 'fair', fx: { host: 4, commons: 2 }, flags: ['plan4_wall'], out: `Ser Bryn marks it on the floor in chalk. It is a short line, and he draws it very straight.` },
      { t: `We hold until his guard comes forward. Then the five of us go for Osric.`, tone: 'soldierly', fx: { host: 3, renown: 3, nobles: -2, spirits: 3 }, flags: ['plan4_osric'], out: `The four knights look at one another. Ser Wat says, "I shall go first, then," and that is the whole of the discussion.` },
      { t: `The Host holds him. I take the knights round to the gatehouse, for the book.`, tone: 'kind', fx: { host: 2, church: 3, commons: 3, nobles: -1 }, flags: ['plan4_tally'], out: `"A king leaving his own battle to burn a ledger," says Ser Humphrey Gault. "I never thought to hear it, and I find that I have nothing to say against it."` },
    ] });
  add({ id: 'muster4', who: `No court. The roll is on a drumhead before Vane's Gate, on the twenty-eighth morning, and the Host of Harrowmark is a long way from home.`,
    text: S => [`It is a grey wall across a grey valley, under a low sky, and in front of it a thousand men stand in three ruled lines, black and red, and have not made a sound since they formed.`,
      `Against all that, the Host looks very small and very bright: the hart banner, red and gold; ${S.flags.ally_skarn ? 'the undyed wool of the clans on the left, with the ram of Tarn Howe or without it; ' : ''}${S.flags.vale_turned ? 'the faded green of the Vale; ' : ''}cooks, carters, a miller's son, a boy with his father's helmet padded out with a stocking. Somebody in the rear rank is singing, not well. It is a song about barley.`,
      `One matter only.`],
    advice: S => [S.flags.bryn_keep ? [`Ser Isolde Marrin`, `Ser Bryn sent a word by me, Your Grace. He said: "Tell him to keep it short. They're cold." I think that he was also saying something else.`] : [`Ser Bryn Oakes`, `Twenty years, Your Grace. I've disapproved of nearly all of it. I'd not have been anywhere else.`]],
    options: [
      { t: `"I was a captain for twenty years in other men's wars. This is the only one I ever chose. Stand with me."`, tone: 'soldierly', fx: { host: 5, renown: 1 }, out: `The Host answers with its spears on its shields. It is not a large sound in that valley. It goes on for a long time.` },
      { t: `"Behind that wall are three thousand children who think that this is all there is. Let us go and show them the rest of it."`, tone: 'kind', fx: { host: 5, church: 2 }, out: `The singing in the rear rank stops, and then starts again, and this time the whole line has it. The ruled lines opposite do not move. But along the wall above them, small and far off, faces have begun to appear.` },
      { t: `"When this is done we go home, and we do not do it again. That is my promise to you. Now."`, tone: 'fair', fx: { host: 4, nobles: 2 }, out: `Nobody cheers. The front rank steps forward one pace without being ordered to. Somebody says, quite clearly, "Home, then," and that is the word they go on.` },
    ] });

  /* ---- the reckoning: days 29 and 30 ---- */
  const bryn = S => !S.flags.bryn_fell;
  const after4 = after(4, [
    { t: `Victory. His guard was broken before his own gate, and the King of Drossen is taken.`, tone: 'soldierly', fx: { host: 8, commons: 8, nobles: 4, church: 2, renown: 15, drossen: -15, spirits: 15, xp: 150 }, flags: ['tally_burned'], out: `Lord Finch writes one word. He looks at it for some time. Then he sands it, very gently, as if it might come off.` },
    { t: `Neither line broke. At dusk the two kings met between them, and there is a peace to be made.`, tone: 'fair', fx: { host: 3, commons: 2, nobles: 3, renown: 6, drossen: 10, xp: 100 }, out: `Lord Finch writes "a peace before the gate", and leaves a space after it for the terms.` },
    { t: `The field was lost. The Host came home across the stone in good order, and the gate still stands.`, tone: 'stern', fx: { host: -8, commons: -4, nobles: -4, spirits: -12, drossen: 10, xp: 60 }, out: `Lord Finch writes that the Host came home. It is true, and he writes it larger than the rest.` },
  ]);
  add({ id: 'after4', who: `The matter of Vane's Gate. Lord Finch asks it himself, standing.`,
    text: S => { const a = ['ally_skarn', 'ally_saltmere', 'ally_aurenne'].filter(k => S.flags[k]); return [
      `The King came home in the night, and the news had come home before him, as it does.`,
      a.length ? `${a.length === 3 ? 'They all came' : 'Those who were promised came'}: ${[S.flags.ally_skarn ? 'the clans down the valley side at the second line' : '', S.flags.ally_saltmere ? 'the ships\' crews up from the river behind his baggage' : '', S.flags.ally_aurenne ? 'and Aurenne\'s lances last of all, late and magnificent, exactly as foretold' : ''].filter(x => x).join('; ')}.` : `Nobody came. Harrowmark fought it alone, as it had kept its peace alone.`,
      S.flags.plan4_tally ? `And while the lines were locked, five riders went round by the stream to a door with a grey lintel.` : S.flags.plan4_osric ? `And when the last line came forward, five riders went into it, the widest first.` : `And the line held, hour after hour, with its King in the front of it.`,
      S.flags.bryn_side && S.flags.plan4_osric ? `Ser Bryn Oakes went into the guard at your right hand, and went through one charge, and a second. He did not come out of the third. He was on his feet when it ended. He asked whether it was done, and was told that it was, and said, "Then I'll sit down."` : ``,
      `The Chancellor has the roll, and the pen, and the last day of the war to set down.`, note(S, 4)]; },
    advice: [[`Lord Finch`, `I have entered four battles in a month, Your Grace. In forty years before it I entered none. I should like this to be the last in my hand, whatever word it is.`]],
    options: S => after4(S).map(o => S.flags.bryn_side && S.flags.plan4_osric ? Object.assign({}, o, { flags: (o.flags || []).concat(['bryn_fell']) }) : o) });
  add({ id: 'osric29',
    who: S => res(S, 4) === 'won' ? `Osric Vane, King of Drossen, prisoner. He has asked for no chair, and has been given one.` : res(S, 4) === 'lost' ? `A herald of Drossen, at the border stone, with the last word of King Osric to Harrowmark.` : `Osric Vane, King of Drossen, under truce, with six unarmed men. The peace is to be made in open court.`,
    text: S => res(S, 4) === 'won' ? [`He is a tall, grey, tired man in a plain black coat. He gave up his sword to Ser Wat Dunmore, because Ser Wat was in the way. ${S.flags.plan4_tally || S.flags.tally_sworn ? 'He watched the Great Tally burn from the field. He did not order anyone to save it.' : 'The Great Tally was burned in the gatehouse yard that evening, by the wards themselves.'}`,
        `He is not angry, and he is not ashamed. He looks at the hall, the banners, the herald with his staff, the children on the gallery stair, as a man looks at a house he had meant to buy. Then he looks at you, and what is in his face is relief.`,
        `"Then it falls to you," says the King of Drossen. "I did try to be in time."`, `He will not say more. Lady Crowe asks him twice, and Lord Finch once, in the formal words.`]
      : res(S, 4) === 'lost' ? [`King Osric does not pursue. He has, the herald says, no men to spare for it. The wards of the League remain the League's. Harrowmark may keep those it has taken, "since it values them so highly". He requires only that it stay behind its stone.`,
        `The herald adds, as instructed, that the King of Drossen has never before been attacked for the sake of somebody else's children, and has directed that the fact be entered in the Tally.`]
      : [`He is a tall, grey, tired man in a plain black coat. He will not disband the League. He will not open the Tally. He offers one thing, which he has never offered anyone: that no further wards be taken, from any town, from this day; and that those already held may be written to by their mothers.`, `He says that it is the most he can give and still be in time. He does not say for what.`],
    advice: S => res(S, 4) === 'won' ? [bryn(S) ? [`Ser Bryn Oakes`, `I've taken the surrender of a good many men. They don't look like that.`] : [`Ser Isolde Marrin`, `Ser Bryn would have said that beaten men do not look like that. I am saying it for him.`], [`Lady Crowe`, `I kept his registers for six years. I should very much like to know what he meant. I do not think he will tell us, and I do not think he is lying.`]]
      : res(S, 4) === 'lost' ? [[`Queen Elinor`, `We have the children from Fenwick. Look at the gallery stair. That is not nothing. Do not let anyone enter it on the roll as nothing.`], [`Lord Finch`, `A peace kept behind a stone, Your Grace. I know that peace. I kept it for forty years. It is a great deal better than it looked to me a month ago, and a great deal worse than it looked the month before.`]]
      : [[`Lord Finch`, `"No further wards" is a small thing to write and a very large thing to have written. I should take it, and go on asking for the rest every year until I die, and leave instructions.`], [`Queen Elinor`, `Their mothers may write to them. He says it as if it were a concession. Edric, he does not know what he has just given away.`]],
    options: S => res(S, 4) === 'won' ? [
      { t: `He goes home, on his oath, with what is left of his army. Every ward goes home first.`, tone: 'fair', fx: { drossen: 20, nobles: 2, church: 4, commons: 3 }, flags: ['osric_freed', 'league_ended'], out: `He takes the oath without reading it. At the door he stops. "Keep your soldiers," he says. "All of them. Do not let them go home." Then the door is shut behind him.` },
      { t: `He is the Crown's prisoner until the last child in Drossen has been walked to its own door.`, tone: 'stern', fx: { treasury: 200, drossen: -10, commons: 5, nobles: 2 }, flags: ['osric_held', 'league_ended'], out: `He is given the tower room with the window. He asks for no chessboard. He stands at the window, the guards say, and it is the north he looks at, not the east where Drossen is.` },
      { t: `He dines at my table tonight, as a king, with the children he counted sitting below him. Tomorrow is tomorrow.`, tone: 'kind', fx: { drossen: 10, nobles: -2, spirits: 3, church: 2 }, flags: ['osric_dined', 'league_ended'], out: `He eats little. Halfway through the second remove, a small girl from the lower table walks up the hall, looks at the King of Drossen for some time, and tells him her name. All of it. He hears her out, and bows from his chair.` },
    ] : res(S, 4) === 'lost' ? [
      { t: `We keep the stone, and every child we brought across it. And we shall be ready sooner than he thinks.`, tone: 'soldierly', fx: { host: 4, commons: 3, drossen: -6 }, flags: ['stone_peace', 'war_unfinished'], out: `The herald rides back east. On the wall of Harrow Keep the wards of Fenwick watch him go. Somebody begins, very badly, to sing, and the rest of the town takes it up.` },
      { t: `We keep the stone. And every mother in the Fen March is told that Harrowmark's gate is open, day or night.`, tone: 'kind', fx: { commons: 4, church: 4, granary: -1 }, flags: ['stone_peace', 'open_gate'], out: `They begin to come within the week, in ones and twos, by the reeds, with their hands bound up. The gate-captain has orders not to count them.` },
      { t: `Accept his stone. Harrowmark kept a peace for forty years; it can learn to keep another.`, tone: 'fair', fx: { drossen: 15, nobles: 3, commons: -5, host: -5 }, flags: ['stone_peace', 'old_peace'], out: `Lord Finch drafts it. He drafts it beautifully. He does not look up from it for a long time after it is done.` },
    ] : [
      { t: `Taken. And a herald of Harrowmark rides to Vane's Gate every year on this day to ask for the rest.`, tone: 'fair', fx: { drossen: 10, church: 4, commons: 3, nobles: 2 }, flags: ['peace_letters', 'league_checked'], out: `"Every year," says the King of Drossen. "Yes. I should think less of you otherwise." He signs standing. He does not stay for the feast.` },
      { t: `Not enough. Those from the Fen and the Vale go home now, tonight, or there is no peace.`, tone: 'stern', fx: { drossen: 2, host: 3, commons: 5, nobles: -1 }, flags: ['peace_hard', 'league_checked'], out: `He looks at you for a long moment. "You are making it harder," he says. "You cannot know that. I do not hold it against you." He signs. The carts begin to cross the stone that night.` },
      { t: `Taken, and I add one clause: that the letters may be answered.`, tone: 'kind', fx: { drossen: 8, church: 5, commons: 4, spirits: 3 }, flags: ['peace_letters', 'peace_answers', 'league_checked'], out: `He had not thought of it. It is plain that he had not. He stands with the pen in his hand for some time, and then he writes the clause in himself, in a small clear hand, and blots it.` },
    ] });
  add({ id: 'burial', who: `Father Anselm, for the dead of Vane's Gate.`,
    text: S => [`They were buried on the hill before the gate, where they fell: the Host's in one long grave, by companies, and Drossen's in another beside it. ${S.flags.pensions ? 'The households of the Host\'s dead have their pension by your word on the eighth day.' : 'There is as yet no provision for the households they leave.'}`,
      bryn(S) ? `Today the names are to be read in the chapel of Harrow Keep, for those at home. The chaplain asks who is to stand for the Crown, and what is to be said for the men of Drossen, who have nobody here to say it.`
        : `Ser Bryn Oakes was brought home. He lies in the chapel under the hart banner, with his sword, and the garrison has stood watch over him by turns since he came in, all twelve of them, without a roster. Today the names are to be read. His is the first.`],
    advice: S => bryn(S) ? [[`Ser Bryn Oakes`, `I'll read the names of ours. I know how they're said. Some of them I taught to stand in a line.`], [`Father Anselm`, `The others had mothers too, Your Grace. I do not know their names. I thought I might simply say that.`]]
      : [[`Ser Isolde Marrin`, `He taught me to read a muster roll. He said a captain who could not say his men's names had no business spending them. I should like to read it. I shall not be able to get through his. I should like to try.`], [`Queen Elinor`, `Tam has asked to carry the sword. He is too small for it. Let him.`]],
    options: S => bryn(S) ? [
      { t: `I shall stand there myself, for both, until the last name is read.`, tone: 'kind', fx: { host: 4, church: 4, commons: 2, drossen: 3, rest: -8 }, flags: ['burial_king'], out: `It takes until dark. Ser Bryn reads every name. Father Anselm says the same words for the second grave as for the first, and nobody in the chapel objects.` },
      { t: `The Crown stands for its own. Father Anselm may say what he wishes for the others.`, tone: 'fair', fx: { host: 3, church: 2 }, flags: ['burial_host'], out: `You stand through the names. Afterwards the chaplain says a few words for the men of Drossen, and some of the Host, without being asked, stay to hear them.` },
      { t: `Ser Bryn stands for the Crown. I am needed at the council.`, tone: 'stern', fx: { host: -3, nobles: 1 }, out: `The captain reads the names. He reads them slowly, in case you should come after all.` },
    ] : [
      { t: `I shall read his name myself. Then Ser Isolde reads the rest, and I stand beside her until the last.`, tone: 'kind', fx: { host: 5, church: 3, commons: 3, spirits: -4, rest: -8 }, flags: ['burial_king', 'bryn_honoured'], out: `You say it plainly, as he would have liked: his name, and twenty years, and nothing else. Ser Isolde gets through all the rest. Prince Tam carries the sword the length of the chapel with both arms round it, and does not let the point touch the floor.` },
      { t: `He lies beside the kings of Harrowmark. There is room, and there is nobody they would sooner have by them.`, tone: 'soldierly', fx: { host: 6, nobles: -2, commons: 3, spirits: -3 }, flags: ['burial_king', 'bryn_honoured', 'bryn_kings'], out: `Lord Finch says that there is no precedent. He says it while he is unrolling the plan of the crypt to find the place. The garrison carries him down. The stone says "Bryn Oakes. He disapproved." The queen chose the words, and nobody who knew him has wanted them changed.` },
      { t: `He is buried with the Host, in the long grave before the gate, among the men he taught.`, tone: 'fair', fx: { host: 4, spirits: -4 }, flags: ['bryn_honoured'], out: `Ser Isolde rides back east with him herself. She says that he would have called the crypt a waste of a good wall. She is probably right. She is beginning to be right about a good many things, in his voice.` },
    ] });
  add({ id: 'map30', who: `Lady Sabine Crowe, Keeper of the Seal. The map table has been repainted, and is brought before the court.`,
    text: S => { const st = v => v <= -60 ? 'hostile' : v <= -20 ? 'cold' : v < 20 ? 'wary' : v < 60 ? 'cordial' : 'allied', r = res(S, 4) || 'held'; return [
      `The paint is still wet in places. A month ago the League of Order lay round Harrowmark on three sides. Lady Crowe has painted what lies round it now.`,
      `Drossen, to the north-east: ${r === 'won' ? 'the black has been drawn back behind Vane\'s Gate, and the gate itself is painted open. She used a fine brush for that, and her bare hand' : r === 'held' ? 'still black, still behind its gate; but along the border she has put a thin line of white, for the road the letters go by' : 'still black, and nearer than anyone likes; with the border stone painted in very carefully, on our side of it'}.`,
      `The Fen March and the Vale: ${r === 'won' ? 'in their own colours again, green and reed-yellow, which she had to send to Saltmere for' : S.flags.fenwick_free ? 'Fenwick in its own yellow, and the rest waiting' : 'grey still. She has left room'}. ${S.flags.rennick_judged ? 'Duke Rennick stood before the two widows in the market of Fenwick. They did not ask for his life. They asked that he be the one to read out, every year, the names of the men he hanged.' : S.flags.rennick_front ? 'Duke Rennick was found after the battle where it had been worst, as he asked. He will limp, and he sleeps now.' : ''}`,
      `The Skarn, in the hills, are ${st(S.nb.skarn)}${S.flags.sons_home ? '; Ruari and Con are at home, and the younger is said to have bitten nobody for a week' : ''}${S.flags.standard_returned ? '; the ram of Tarn Howe flies over the Greywall' : S.flags.standard_shared ? '; there is a Skarn spear on your wall beside the standard, and a thane comes down to look at it on feast days' : ''}. Saltmere, to the south, is ${st(S.nb.saltmere)}${S.flags.salt_loan ? ', and is owed money, which it regards as a form of friendship' : ''}. Aurenne, to the west, is ${st(S.nb.aurenne)}: ${S.flags.ally_aurenne ? 'four hundred lances are in the lower bailey, being magnificent at the garrison' : 'Queen Maud has written. The letter begins "My dear niece" and does not mention you at all'}.`,
      `She asks what the Crown will do with the table, now that it has one worth keeping.`]; },
    advice: [[`Lady Crowe`, `A month ago, Your Grace, three of these did not answer our letters. I should like us not to lose the habit of writing them.`], [`Queen Elinor`, `My aunt will want a visit. Not a letter. A visit, with the children, and you in the good cloak.`]],
    options: [
      { t: `A league of our own: the four realms and the two marches, meeting here each spring, with no clerks and no wards.`, tone: 'shrewd', fx: { aurenne: 5, saltmere: 5, skarn: 5, nobles: 2, treasury: -30 }, flags: ['league'], out: `Lord Finch is asked to find a precedent. He reports, with something like joy, that there is none, and that he will have to write the first.` },
      { t: `Each of them is thanked in person. I ride to all three before the snow, and I take the prince.`, tone: 'soldierly', fx: { aurenne: 6, skarn: 8, saltmere: 3, commons: -1 }, flags: ['king_rides'], out: `Prince Tam is told at supper. He puts his spoon down very carefully. He asks whether the Skarn are to be visited by the road or by the cliff, and is told to ask Ser Wat, who will say the cliff.` },
      { t: `Harrowmark goes back behind its stone, and minds its wool. It has had enough of maps for one lifetime.`, tone: 'stern', fx: { aurenne: -4, saltmere: -2, skarn: -2, commons: 2, treasury: 20 }, flags: ['table_covered'], out: `Lady Crowe covers the table with a cloth. She goes on writing the letters regardless, and seals them with a seal that is, after all, hers to keep.` },
    ] });
  const tone = S => { let best = null, n = 0; for (const k of ['fair', 'kind', 'soldierly', 'shrewd', 'stern']) if ((S.tones[k] || 0) > n) { n = S.tones[k]; best = k; } return best; };
  const NAME = { stern: 'the Stern', fair: 'the Fair', kind: 'the Kind', shrewd: 'the Shrewd', soldierly: 'the Blunt' };
  add({ id: 'people30', who: `Rowan Tuck, herald of Harrowmark. He asks leave to announce, for once, the people who are already in the room.`,
    text: S => [
      `He does it in full voice, with the staff, and nobody stops him.`,
      `"Lord Aldous Finch${S.flags.finch_resigned ? ', a private man,' : ', Chancellor,'} who kept the peace of this realm for forty years, and ${S.flags.finch_writes ? 'wrote the only war it ever fought so that it had to end' : S.flags.finch_resigned ? 'laid down his chain sooner than seal the end of it, and came to the hall every morning regardless' : 'stood at the border stone until the Host came home'}." The old man does not know where to look. ${S.flags.vey_stays || S.flags.vey_friend ? 'Beside him on the bench, Ser Casimir Vey, late of Drossen, looks for him.' : ''}`,
      `"Ser Humphrey Gault, Treasurer${S.flags.gault_house ? ', and Warden of Gault\'s House, which has ninety beds, ninety bowls and one cat, all accounted for' : ', who paid for all of it, and itemised it'}." "Lady Sabine Crowe, Keeper of the Seal${S.flags.crowe_relieved ? ', to whom the seal is this day returned' : ''}, who was once a number." She has not worn the glove since.`,
      bryn(S) ? `"Ser Bryn Oakes, Captain, who disapproves." ${S.flags.bryn_keep ? 'He held the keep. He is said to be thinking of a chair in the sun. Nobody believes it.' : 'He is sitting down, by royal command, with the leg up on a stool, and is furious.'}` : `The herald leaves a silence where a name was. Then: "Ser Isolde Marrin, Captain of the Guard." She is twenty-three. She stands exactly as he stood, with her hands behind her, and has not yet noticed that she does it.`,
      `"Ser Wat Dunmore, who was in the way. Ser Corwin Hale, who has lost count.${bryn(S) ? ' Ser Isolde Marrin, of Fenwick, whose mother is in the good chair by the fire, telling the cook her business.' : ''}"`,
      `"Her Grace the Queen. The Prince Tam${S.flags.tam_rode || S.flags.tam_boar ? ', who has ridden out, and come back, and done as he was told' : ', who has waited, and been promised'}. The Princess Wren${S.flags.match_wren ? ', who goes to Aurenne in the spring on terms of her own drafting, and will be home for the lambing' : S.flags.match_agreed ? ', who goes to Aurenne in the spring, and will be home for the lambing' : ', who stays, and has begun a history of the month, with footnotes'}. And the Princess Ada, who has a tooth."`,
      `The hall cheers the tooth.`],
    advice: [[`Pip`, `Nuncle, he has left out the fool. It is the proper place for a fool. I only mention it.`], [`Queen Elinor`, `He has left you out too, Edric. I think he means the next matter for that. Sit still. It will not hurt.`]],
    options: [
      { t: `Rise, and bow to the hall. All of it.`, tone: 'kind', fx: { commons: 2, nobles: 2, church: 1, host: 2, spirits: 5 }, out: `A king of Harrowmark has not bowed to his own hall before. Lord Finch says so afterwards. He says that it is now a precedent, and that he is content to leave it one.` },
      { t: `"And Pip, the fool: who told me the truth, and overdid it." Have it entered.`, tone: 'shrewd', fx: { spirits: 6, commons: 1 }, out: `It is entered. The fool, for once, has nothing whatever to say, and the hall cheers that as well.` },
      { t: `Say nothing. Go down among them.`, tone: 'soldierly', fx: { host: 3, commons: 3, spirits: 4 }, out: `It takes a long time to get from the dais to the doors. There are a great many hands. Some of them have three strokes and a bar on the back, and do not trouble any longer to hide it.` },
    ] });
  const verdict = (v, a) => a[v >= 70 ? 0 : v >= 50 ? 1 : v >= 30 ? 2 : 3];
  add({ id: 'reckoning', who: `The last matter on the roll of the thirty days. Lord Finch reads it himself, and it concerns the King.`,
    text: S => { const e = S.est, t = tone(S), r = res(S, 4) || 'held', ap = Game.approval; return [
      `There was a kingdom of wool and barley and bad roads, that had kept its own peace for forty years and was proud of it. In the sixth month of its new king, a grey power in the east began to count its neighbours' children. This is entered on the roll as what the kingdom did.`,
      `"Edric, third of the name, King of Harrowmark, who came to the throne a soldier and unwilling: called by his people ${t ? 'Edric ' + NAME[t] : 'the Soldier King, as he was before'}." ${t === 'kind' ? 'They say it as people say the name of a good year.' : t === 'fair' ? 'They say it as they would say "sixteen ounces".' : t === 'stern' ? 'They say it with respect, and they stand up straight to say it.' : t === 'shrewd' ? 'They say it fondly, and they count their change.' : t === 'soldierly' ? 'They mean that he says the thing, and then goes and does it. Nobody here has thought of a higher compliment.' : 'He never did learn to sit a throne, they say. He stood up too often to see what was the matter.'}`,
      r === 'won' ? `In thirty days he held his wall twice, crossed his border once, and broke the Tally at its own gate. ${S.flags.wards_freed ? 'Three thousand, three hundred and twelve children' : 'Three thousand children and more'} were struck off it, by name.` : r === 'held' ? `In thirty days he held his wall twice, crossed his border once, and stood before the gate of Drossen until its king came out to treat. No more children will be taken. Those already taken may be written to. It is not the whole. The herald rides every year to ask for the rest.` : `In thirty days he held his wall twice, crossed his border once, and was turned back at the gate of Drossen. ${S.flags.wards_freed ? 'Three hundred and twelve children came home with him who would not otherwise have come.' : 'Sixty children came home with him who would not otherwise have come.'} The roll does not call that a defeat. Lord Finch declines to.`,
      `The Commons of Underwall, by their wards: ${verdict(e.commons, ['"He is ours. Write that. Just that."', '"A good king, as kings go, and he has gone further than most."', '"He meant well by us. It cost a great deal. We are still adding it up."', '"He won his war. We paid for it. Let him not ask us for another."'])}`,
      `The Lords of the shire, by Lord Vale: ${verdict(e.nobles, ['"The Crown has our spears, and for once did not have to ask twice."', '"His Grace is not the king we expected. We find that we have grown used to him."', '"We serve, as our tenure requires. We should like to be consulted next time. We say it every time."', '"We note that the realm has been saved. We note by whom it was not."'])}`,
      `The Church, by Father Anselm: ${verdict(e.church, ['"I have nothing to add, Your Grace. I have only to give thanks, and I shall be at it some while."', '"He has been a better shepherd than he believes. I have told Him so."', '"There is silver gone from the altar, and there are children come home. I am told by One who knows that it is a fair exchange."', '"I shall pray for the King. I had hoped, by now, to be praying with him."'])}`,
      `The Host, by Serjeant Carter: ${verdict(e.host, ['"We\'d go again. Don\'t tell him. He\'d only feel he had to find us somewhere."', '"He was in the front of it. Every time. You notice that sort of thing, from behind."', '"He got most of us home. We\'ve counted. Most."', '"We followed him because there was nobody else to follow. That\'s all I\'ll say on a roll."'])}`,
      `And the town. ${ap >= 75 ? 'On the first of the thirty days they bowed when he went by. Now they do not. They look up from what they are doing and say "Morning, Your Grace", as to a man they know, and go on with it. He has been heard to say that he prefers it.' : ap >= 55 ? 'They have stopped saying that he sits a throne like a man waiting for a horse. They say now that it was as well somebody was.' : ap >= 35 ? 'They are tired, and poorer, and a good many houses want roofs. But there are children in the lanes who were not there before, and Underwall has noticed whose doing that was.' : 'They are tired and they are poor, and they do not cheer. But there is a light in every window tonight that has a child behind it, and the town has left its shutters open so that he may see.'}`,
      S.flags.wards_freed || r === 'won' ? `The roads east are open, and the wards are going home. They go a cartload at a time, with a loaf each and their names written on a card in Osbert Pell's large new hand, in case they should forget on the way. At every village the cart stops and somebody runs. ${S.flags.dowe_housed || S.flags.dowe_keep || S.flags.dowe_struck ? 'Maren Dowe is not going back to Fenwick. She has a loom here now, and two children under it, and the younger was heard yesterday to answer to Annot.' : ''}` : `The gate of Harrow Keep stands open at night now, with a lantern in it. That is new. It is by the King's order, and nobody has asked him how long.`,
      `Here the roll of the thirty days is closed. ${S.flags.goose_dinner ? '' : 'From the postern, a goose is heard to give her opinion. '}Lord Finch asks the King whether he has anything to add.`]; },
    advice: [[`Lord Finch`, `It is customary for the King to say a closing word, Your Grace. It need not be long. Yours never are.`]],
    options: [
      { t: `"Write that we were a quiet kingdom, and that we mean to be one again. And leave the gate open."`, tone: 'fair', fx: { commons: 2, church: 2, spirits: 6 }, flags: ['ending'], out: `It is written. The bells of Underwall are rung the right way round, all of them, and the cracked one in the chapel. Up in the nursery, the Princess Ada sleeps through the whole of it, which is entered in the nursery book as a feast day. The thirty days are told.` },
      { t: `"Write the children's names. All of them. Mine can go at the bottom, if there is room."`, tone: 'kind', fx: { commons: 3, church: 2, spirits: 6 }, flags: ['ending'], out: `There is room. Lord Finch makes room. It takes the clerks a fortnight and eleven skins of vellum, and it hangs in the great hall afterwards on the clean nail, where a trophy used to be. The thirty days are told.` },
      { t: `"Nothing. It is past six, and I am told that the bath is hot."`, tone: 'soldierly', fx: { spirits: 8, clean: 10 }, flags: ['ending'], out: `The court of Harrowmark rises, laughing, to let its King go and wash. Alys Fenn is at the door with the good cloak, mended for the twelfth time. She has still never asked. The thirty days are told.` },
    ] });

  /* =========================================================================================================
   * REPLIES FROM THE MAP TABLE (hd/js/game_map.js schedules these two to four days after a letter, a gift,
   * an envoy or an answer to terms).  S.map remembers the tone, the gift and who was sent.
   * ========================================================================================================= */
  const mt = (S, nb) => (M(S).tone || {})[nb] || 'plain', mg = (S, nb) => (M(S).gift || {})[nb] || 'small', me = (S, nb) => (M(S).env || {})[nb] || 'finch';
  const ENV = { elinor: `Queen Elinor`, finch: `Lord Finch`, crowe: `Lady Crowe`, anselm: `Father Anselm`, corwin: `Ser Corwin Hale` };

  /* ---- Aurenne ---- */
  add({ id: 'm_aur_letter', who: `A courier of Aurenne, in blue and gold, with Queen Maud's answer under three seals.`,
    text: S => [mt(S, 'aurenne') === 'warm' ? `Queen Maud is pleased to have been written to as a kinswoman and a queen, in that order. She had begun to think Harrowmark had lost the knack.` : mt(S, 'aurenne') === 'firm' ? `Queen Maud has received a letter from Harrowmark which she takes to have been dictated to a serjeant. She replies that she is seventy-one and is not accustomed to being told what the times require.` : `Queen Maud observes that her niece's husband writes as a man orders hay: clearly, and by the load. She does not say that she dislikes it.`,
      S.flags.match_refused && !S.flags.match_agreed ? `She adds that she has noted the answer given to her ambassador about the Princess Wren, and has put it "where I keep such things".` : S.flags.match_agreed ? `She adds a line for the Princess Wren, about a library with four thousand books and a ladder on wheels.` : `She adds that she still awaits an answer about her great-niece, and that she is not growing younger, though she has no immediate plans.`,
      `Drossen, she mentions, writes to her weekly. Its letters are very correct. She finds that she does not look forward to them.`],
    advice: [[`Queen Elinor`, `That is warmer than it reads. She only troubles to be rude to people she intends to keep.`]],
    options: [
      { t: `The Queen answers it, niece to aunt.`, tone: 'kind', fx: { aurenne: 4, spirits: 1 }, out: `Queen Elinor writes for an hour and laughs twice. She will not say at what.` },
      { t: `Have it read to the court. Let the lords hear that Aurenne is listening.`, tone: 'shrewd', fx: { aurenne: 1, nobles: 3 }, out: `Rowan Tuck reads it in his full voice, including the part about the hay. The lords are greatly cheered.` },
    ] });
  add({ id: 'm_aur_gift', who: `Two grooms of Aurenne, leading something under a blue cloth.`,
    text: S => [mg(S, 'aurenne') === 'big' ? `Queen Maud has received Harrowmark's gift and declares it handsome. She has been given handsome things for fifty years and knows precisely what each cost, and what each meant.` : `Queen Maud has received Harrowmark's gift. She says that it is small, and well chosen, and that she prefers that to the other way about.`,
      `She sends in return a white palfrey for the Prince, "who I am told is eleven and wishes to be a soldier, as his father was; he had better learn first to sit a horse like a gentleman". And for the infant, a coral to bite.`],
    advice: [[`Prince Tam`, `Is she mine? Is she really mine? Ser Wat, look. Look at her.`], [`Ser Humphrey Gault`, `A horse eats. I say no more.`]],
    options: [
      { t: `The Prince writes his own thanks. In ink. Without help.`, tone: 'fair', fx: { aurenne: 4, spirits: 3 }, out: `It takes him the whole afternoon and three sheets. The third is sent. Queen Maud is reported to have kept it in her prayer book.` },
      { t: `Send the grooms home with a Harrowmark ram, the best of the royal flock.`, tone: 'soldierly', fx: { aurenne: 2, commons: 1, treasury: -10 }, out: `The ram travels to Aurenne in a litter. It is said to have been presented at court, and to have behaved better than several of the dukes.` },
    ] });
  add({ id: 'm_aur_envoy', who: S => `${ENV[me(S, 'aurenne')]}, returned from the court of Aurenne.`,
    text: S => [({ elinor: `The Queen was six days with her aunt. They walked in the gallery every morning and nobody was allowed within hearing. She says they spoke of her mother, of the children, and of Drossen, in that order, and that the order mattered.`,
      finch: `The Chancellor was received in full state and kept three days over the wording of his own credentials. He says that he has not enjoyed himself so much in years. Queen Maud called him "the only man in Harrowmark who can lose an argument gracefully".`,
      crowe: `Lady Crowe was received civilly and watched closely. She reports that Queen Maud's own Keeper of the Seal is a clever woman, underpaid, and that they understand each other now.`,
      anselm: `Father Anselm was lodged with the Queen's confessor and saw Her Majesty twice. He told her about the hands of the Fen folk. He says that she asked him to stop, and then asked him to go on.`,
      corwin: `Ser Corwin was received. He reports that he was asked his opinion of the Aurennais lance, and gave it. He believes now that this may have been an error.` })[me(S, 'aurenne')],
      `Queen Maud has not promised her lances. She has sent word that they are being exercised daily, near the border, "for their health".`],
    advice: [[`Lady Crowe`, `Knights exercised near a border are a letter, Your Grace. It is addressed to Drossen. We have only been shown the envelope.`]],
    options: [
      { t: `Send to thank her, and to say that the road east is long and we should be glad of company on it.`, tone: 'kind', fx: { aurenne: 5 }, out: `The answer is one line: "I am considering the weather."` },
      { t: `Good. Let Drossen read it too. Say nothing more.`, tone: 'shrewd', fx: { aurenne: 2, drossen: -3 }, out: `Lady Crowe sees to it that a copy of the news goes east by a careless hand.` },
    ] });
  add({ id: 'm_aur_terms', who: `The Lord Ambassador of Aurenne, on the matter of the wool staple.`,
    text: S => [`Queen Maud has Harrowmark's answer on the staple, and has put her seal to it. Aurenne's weavers will have first call on the Harrowmark clip; Aurenne's customs will let Harrowmark cloth through at the kinsman's rate. The weavers of Underwall are to be told gently.`, `She adds that a realm which trades with her in wool may expect her to take an interest in the health of its sheep, and of its shepherd.`],
    advice: [[`Ser Humphrey Gault`, `The kinsman's rate is three in the hundred. It is the first time in my tenure that a foreign queen has given me a figure I liked.`]],
    options: [
      { t: `Sealed. And the weavers' guild is compensated from the customs.`, tone: 'fair', fx: { aurenne: 4, commons: 2, treasury: -25 }, out: `The guild accepts it. It would rather have had the wool, and says so, and takes the money.` },
      { t: `Sealed. The weavers may sell their cloth in Aurenne at the same rate; let them make the best of it.`, tone: 'shrewd', fx: { aurenne: 3, commons: -1, treasury: 15 }, out: `Two weavers of Tanners' Row set out west with a cart of grey cloth and come back with an order for a hundred ells in blue.` },
    ] });

  /* ---- Saltmere ---- */
  add({ id: 'm_salt_letter', who: `A letter from the Duchess Ilse of Saltmere, delivered by a ship's boy who has been told to wait for the reply.`,
    text: S => [mt(S, 'saltmere') === 'plain' ? `The Duchess thanks Harrowmark for a letter she could read in the time it takes to drink a glass of wine. She says that it is the first such letter she has had from a crowned head, and that she has had it framed.` : mt(S, 'saltmere') === 'firm' ? `The Duchess notes Harrowmark's tone. She observes that she is spoken to in that manner by people who owe her money, and by people to whom she owes it, and asks which Harrowmark proposes to be.` : `The Duchess thanks Harrowmark for its kind sentiments, and has had them weighed. She regrets that they came to rather less than a pound.`,
      S.flags.salt_loan ? `She reminds the Crown, without pressing, of the sum advanced against the wool clip.` : `She mentions that the Crown's credit stands well in Saltmere, "for a realm with no harbour".`,
      S.treasury >= 500 ? `Her factor reports your treasury as healthy. She is therefore inclined to think well of your cause.` : `Her factor reports your treasury as thin. She is therefore inclined to wait and see.`],
    advice: [[`Ser Humphrey Gault`, `She counts our treasury before she reads our letters. I cannot fault the order.`]],
    options: [
      { t: `Reply by the boy: Harrowmark pays what it owes, and remembers who asked kindly.`, tone: 'fair', fx: { saltmere: 4 }, out: `The boy learns it by heart, which he was not asked to do, and is given a pie.` },
      { t: `Reply by the boy: ask what the Tally's clerks will make of Saltmere's ledgers, when the League has finished with ours.`, tone: 'shrewd', fx: { saltmere: 5, drossen: -2 }, out: `The Duchess does not answer. Within the week every Saltmere counting-house has moved its second set of books.` },
    ] });
  add({ id: 'm_salt_gift', who: `Master Joris Kemp, factor of Saltmere, with a receipt.`,
    text: S => [mg(S, 'saltmere') === 'big' ? `The Duchess has received the Crown's gift, has had it valued by two goldsmiths, and is touched. The factor is instructed to say "touched".` : `The Duchess has received the Crown's gift, and has entered it. The factor is instructed to say that small sums kept up regularly are the foundation of all friendship.`,
      `She sends in return a barrel of salt fish, a barrel of oranges, which the kitchen has never seen, and the news that Drossen's last payment to her was made in clipped coin.`],
    advice: [[`Mistress Brask`, `I have had one open, Your Grace. It is orange the whole way through. I do not know what is expected of me.`]],
    options: [
      { t: `The oranges go to the nursery wing and the almshouse.`, tone: 'kind', fx: { saltmere: 2, church: 2, spirits: 2 }, out: `Princess Wren reads up on them and gives a short lecture. Princess Ada is given a segment and makes a face that the whole nursery wing comes to see.` },
      { t: `Ask him, casually, how clipped.`, tone: 'shrewd', fx: { saltmere: 3, drossen: -3 }, flags: ['drossen_clipped'], out: `"A tenth," says the factor. "A realm that clips its coin has run out of something. The Duchess is asking herself what."` },
    ] });
  add({ id: 'm_salt_envoy', who: S => `${ENV[me(S, 'saltmere')]}, returned from Saltmere by the river.`,
    text: S => [({ crowe: `Lady Crowe was a week in Saltmere and never once saw the Duchess. She saw eleven guild-masters, a harbour clerk and the Duchess's wine merchant, and says that she therefore knows the Duchess's mind better than the Duchess would have told it.`,
      finch: `The Chancellor was received by the Duchess in her counting-house, standing, between two clerks. He says that he has never before negotiated with a woman who was doing sums at the time. He believes that he held his own. He is not certain.`,
      elinor: `The Queen was received with great ceremony and shown the fleet. The Duchess wished her to count the masts. The Queen counted the empty berths instead, and mentioned the number at dinner.`,
      anselm: `Father Anselm reports that the Duchess heard him courteously on the subject of the wards and then asked what it would cost her to have an opinion about it. He says that he thinks she was in earnest, and that he found it rather sad.`,
      corwin: `Ser Corwin spent four days in Saltmere among the captains of the free companies, who are, he says, his kind of people, in that they are intolerable. He knows now what each of them is paid, and which of them is owed.` })[me(S, 'saltmere')],
      `Saltmere is in the League for money. All agree on that. It can therefore be had out of it: for more money, or for fear of losing more than money.`],
    advice: [[`Lady Crowe`, `The guilds are uneasy. A clerk of the Tally has asked to see the harbour books. Nobody has seen those books in a hundred years but the Duchess and God.`]],
    options: [
      { t: `Write to the guilds, not to the Duchess. Tell them what the clerks did in Fenwick market.`, tone: 'shrewd', fx: { saltmere: 6, drossen: -2 }, out: `The letter is read aloud in the Clothworkers' Hall. A motion is passed. Lady Crowe says that in Saltmere a motion is as near as they come to drawing a sword.` },
      { t: `Leave it. A friend who can be bought is at least a friend with a price on the door.`, tone: 'fair', fx: { saltmere: 2, treasury: 10 }, out: `Ser Humphrey is relieved. He had already begun to set money aside for the purpose, and now has somewhere to put it back.` },
    ] });
  add({ id: 'm_salt_terms', who: `Master Joris Kemp, factor of Saltmere, with the harbour compact engrossed in two copies.`,
    text: [`The Duchess has Harrowmark's answer and has signed. Saltmere hulls will come up the Harrow as far as the mill on the terms agreed, and Saltmere's harbours are closed to any ship carrying persons "by tally, number or lot". The factor notes that the last phrase was the Duchess's own, and that she wrote it in herself.`],
    advice: [[`Lady Crowe`, `She has closed her harbours to the Tally in writing. Drossen will read that as a declaration. I think she knows it. I think she has decided which way the tide is setting.`]],
    options: [
      { t: `Signed, with thanks, and a place kept for her at the spring court.`, tone: 'fair', fx: { saltmere: 5 }, flags: ['saltmere_turned'], out: `The factor folds his copy. "She will come," he says. "She has never been invited anywhere that was not trying to borrow."` },
      { t: `Signed. And ask what three ships' crews would cost, if they were wanted in a hurry.`, tone: 'shrewd', fx: { saltmere: 3, host: 1 }, flags: ['saltmere_turned'], out: `"Less than last week," says the factor. "Prices in friendship are falling. I should buy now."` },
    ] });

  /* ---- the Skarn ---- */
  add({ id: 'm_skarn_letter', who: `Dervla of the Skarn, with the thane's answer, which she has by heart. The clans do not write.`,
    text: S => [mt(S, 'skarn') === 'plain' ? `The thane heard the King's letter read by the one man in the Greywall who has his letters, and had it read a second time. He says that it sounded like a man talking, and that he had not known kings could.` : mt(S, 'skarn') === 'firm' ? `The thane heard the King's letter read. He says that he has been threatened by experts and that this was honest work, and he respects it. He does not say that he will do as it asks.` : `The thane heard the King's letter read. He asks what the King wants, since in the hills nobody speaks so sweetly unless he is selling a horse.`,
      S.flags.cael_hostage ? `He asks after the boy Cael, who is in your cell. He asks it once.` : S.flags.squire_cael ? `He asks whether the boy Cael is still singing to a shield. He has heard that he is, and seems glad of it.` : `He says that the clerks of the Tally are on his hill every week now, counting sheep, and that he has begun counting clerks.`,
      S.flags.sons_promised ? `And he says: he has not forgotten what was promised at your gate.` : `And he says that his sons have been a year in that house, and that he lies awake.`],
    advice: [[`Ser Corwin Hale`, `That is a long speech for a Skarn. He must be coming round. Or dying.`]],
    options: [
      { t: `Tell him that Harrowmark lies awake as well.`, tone: 'kind', fx: { skarn: 5 }, out: `She repeats it once to be sure of it. "That he will believe," she says.` },
      { t: `Send him a count of the clerks who cross my border, in exchange for his.`, tone: 'shrewd', fx: { skarn: 3, drossen: -2 }, out: `The two counts are compared at the Drovers' Rest every market day, on a tally stick. Nobody concerned thinks that funny.` },
    ] });
  add({ id: 'm_skarn_gift', who: `A herd-boy from the Drovers' Rest, with a message he was made to learn by heart.`,
    text: S => [mg(S, 'skarn') === 'big' ? `The thane has the King's silver. He says that it is more silver than the Skarn have seen together, and he asks what he is being paid for. He has sent it back, all but one piece, which he has kept to remember the weight.` : `The thane has the King's gift: salt, and bar iron, and nothing that glitters. He says that somebody in Harrow Keep knows what a winter is. Every hearth in the Greywall has had a share.`,
      `He sends a fleece: the whole fleece of a white ram, uncut, which is what one thane sends another.`],
    advice: [[`Ser Humphrey Gault`, `Every hearth in the hills had a share, and every share was weighed. I have never seen a gift so thoroughly audited by the people it was given to.`]],
    options: [
      { t: `The fleece goes on the Queen's chair in the hall, where his speaker will see it.`, tone: 'kind', fx: { skarn: 5, nobles: -1 }, out: `Dervla sees it the next time she comes. She says nothing. She touches it with two fingers as she passes.` },
      { t: `The fleece goes to the nursery, for the baby to lie on.`, tone: 'fair', fx: { skarn: 4, spirits: 2 }, out: `Princess Ada approves of it and is sick on it. The herd-boy, told this, says gravely that it is very lucky.` },
    ] });
  add({ id: 'm_skarn_envoy', who: S => `${ENV[me(S, 'skarn')]}, returned from the Greywall, on foot, the horse having been judged unnecessary.`,
    text: S => [({ corwin: `Ser Corwin was made to hunt, to wrestle and to drink something he describes as "sheep, by other means". He lost at two of the three. The thanes have decided that they like him, and he is unsure what he did wrong.`,
      anselm: `Father Anselm walked up the pass alone, with a staff, and was three days at the thane's hearth. He did not preach. He was asked to bless a well, two marriages and a ram, and did so. He says that they are a people who pray with their hats on and mean it.`,
      elinor: `The Queen went up the pass in a litter and came down it on a hill pony, astride, with the thane's wife riding beside her. They had talked about sons. The thane's wife sent no message. She sent a pair of child's mittens, knitted, in undyed wool.`,
      crowe: `Lady Crowe went up the pass. The thanes would tell her nothing; she is a writer-down of things, and they distrust it. But she took her glove off at the hearth, she says, and after that they at least let her sit.`,
      finch: `The Chancellor was carried up the pass in a chair, and presented his credentials to men who cannot read. He says they listened to all of it with great courtesy and then asked whether he had come to say something.` })[me(S, 'skarn')],
      `The clans will not move against the League while the boys are held. But they are counting the clerks on their hills, and they have stopped selling Drossen mutton.`],
    advice: [[`Ser Bryn Oakes`, `A hill man who stops selling you mutton has made up his mind. He's only waiting to find out what about.`]],
    options: [
      { t: `Send the mutton they are not selling Drossen down to Underwall. The Crown buys it.`, tone: 'shrewd', fx: { skarn: 5, treasury: -30, granary: 1 }, out: `The first drove comes down on market day. The drovers are paid at the gate, in coin, and look at it as if it might be a trick.` },
      { t: `Send word that when I go to Fenwick, they will hear of it first.`, tone: 'soldierly', fx: { skarn: 6 }, flags: ['sons_promised'], out: `The word goes up the hill. By the next night there is a small fire on the ridge, where there has not been one before, and it is kept burning.` },
    ] });
  add({ id: 'm_skarn_terms', who: `Dervla of the Skarn, and forty sheep, which have been brought into the bailey to make the point.`,
    text: [`The thane has the King's answer on the grazing. Skarn flocks will come down to the Harrow commons by the marks agreed. The first forty are here, as earnest. The drovers of Underwall are at the gate in a body, saying that the commons were theirs in their grandfathers' time.`, `She says that the Skarn remember whose they were in their grandfathers' time, which was before that.`],
    advice: [[`Lord Finch`, `Both are right, Your Grace. It is the worst thing that can be said of any dispute.`]],
    options: [
      { t: `Mixed flocks, and a shared shearing at midsummer, with the Crown paying for the ale.`, tone: 'kind', fx: { skarn: 5, commons: 2, treasury: -15 }, out: `It is thought an outlandish idea on both sides. It is also thought worth trying once, for the ale.` },
      { t: `The marks stand as agreed. A drover who moves one answers to me.`, tone: 'stern', fx: { skarn: 4, commons: -2 }, out: `The marks stand. Dervla walks the whole line of them before she goes home, and moves none.` },
    ] });

  /* ---- Drossen ---- */
  add({ id: 'm_dro_letter', who: `A clerk of the Tally, in grey, with King Osric's answer. He asks for a signature on delivery.`,
    text: S => [mt(S, 'drossen') === 'warm' ? `King Osric acknowledges the friendly sentiments of Harrowmark, which have been entered. He encloses, as a mark of regard, the form by which a realm applies to join the League.` : mt(S, 'drossen') === 'firm' ? `King Osric acknowledges Harrowmark's letter. He notes its tone, which has been entered. He observes that he is seldom threatened by realms he can ride across in a day.` : `King Osric acknowledges Harrowmark's letter, which he finds clear. He replies as clearly: the wards are well. They are fed, taught and counted. He does not understand the objection.`,
      `The letter is in a clerk's hand, and numbered. At the foot, in different ink and a smaller hand, somebody has added a line and then struck it through so heavily that it cannot be read.`],
    advice: [[`Lady Crowe`, `That is his own hand, at the bottom. He does not write notes. In six years I never saw him write one. I should give a good deal to know what he thought better of.`]],
    options: [
      { t: `Sign for it, and send the clerk home with a loaf. He looks as if nobody feeds him.`, tone: 'kind', fx: { drossen: 2, spirits: 1 }, out: `The clerk does not know what to do with the loaf. In the end he enters it in a small book, and eats it on the east road where he thinks nobody can see.` },
      { t: `Sign for it "Edric, by name". And refuse the form.`, tone: 'soldierly', fx: { drossen: -3, host: 1, commons: 1 }, out: `The clerk points out that the signature should have a number. He is shown the door. It has not got one either.` },
    ] });
  add({ id: 'm_dro_gift', who: `Ser Casimir Vey, envoy of Drossen, with an acknowledgement.`,
    text: [`King Osric has received Harrowmark's gift. It has been valued, entered in the Tally under "tribute, voluntary", and placed in store. The envoy is instructed to convey thanks.`, `He conveys them. He seems to wish that there were more to convey. The town has already heard the word "tribute", and does not like the sound of it.`],
    advice: [[`Ser Humphrey Gault`, `We have paid to be entered in their ledger. I should like it noted that I advised against, or would have, had I been asked in time.`]],
    options: [
      { t: `Ask the envoy what his king does with what he is given.`, tone: 'shrewd', fx: { drossen: 1 }, out: `"He stores it," says the envoy. "Everything. Grain, iron, coin, men. He has been laying things by for nine years. I was never told against what."` },
      { t: `It was a courtesy between kings. Let it be cried in the market as that, and nothing else.`, tone: 'fair', fx: { commons: 2, nobles: 1 }, out: `Rowan Tuck cries it. The market hears him out, and goes on calling it tribute, though more quietly.` },
    ] });
  add({ id: 'm_dro_envoy', who: S => `${ENV[me(S, 'drossen')]}, returned from Drossen under safe conduct. The safe conduct was numbered.`,
    text: S => [({ finch: `The Chancellor was received by King Osric for a quarter of an hour, by the glass. He says the king is a tall, grey, tired man, who listened to the whole case for peace without interrupting and then said: "You argue well. I have not the time to be persuaded."`,
      crowe: `Lady Crowe went back to the house where she was a number. She was received with perfect correctness, and shown her old desk, which has been kept dusted. She says that she had not known it was possible to be so angry and so calm at the same time, and that she saw a good deal.`,
      anselm: `Father Anselm asked to see a Tally House, and was shown one. The children were clean and fed and silent. He asked to bless them. He was told that it would have to be entered, and under what heading. He blessed them anyway, and the clerk wrote it down under "weather".`,
      elinor: `The Queen was received as a daughter of Aurenne, and seated at King Osric's right hand. He asked after her children by name and age. He had them exactly. She says that it was the most frightening civility ever shown to her, and that she smiled through all of it.`,
      corwin: `Ser Corwin was received, searched, received again, and shown the door. He counted the garrison of Vane's Gate on the way out, twice, by two different methods, and has both figures.` })[me(S, 'drossen')],
      `All say the same thing of the place: that everything in it is in order, that nobody sings, and that the granaries are full to the roof, as if for a siege that Drossen expects and has not mentioned.`],
    advice: [[`Lady Crowe`, `Nine years of stores. A hundred Tally Houses. Every able man on a list. He is not building a kingdom, Your Grace. He is building a muster. I do not know against whom.`]],
    options: [
      { t: `Have every word of it written down and sent to Aurenne, Saltmere and the thanes.`, tone: 'shrewd', fx: { aurenne: 3, saltmere: 3, skarn: 2, drossen: -3 }, out: `Three copies, in Lady Crowe's clear hand. She says that it is the first time she has been glad of how she was taught to write.` },
      { t: `Enough. I have heard what I needed. Nobody else is to be sent there.`, tone: 'stern', fx: { host: 1, spirits: -1 }, out: `The safe conduct is burned in the hall fire. It burns grey.` },
    ] });
  add({ id: 'm_dro_terms', who: `A rider of the Host, from the eastern border, concerning the truce.`,
    text: S => [S.flags.truce ? `The seven days' truce with Marshal Varrow was kept to the hour. He used it. Under cover of it, four more cartloads of wards were moved into the Tally House at Fenwick from the outlying towns, and the Vale levies were marched up to hold it. He has sent a courteous note regretting any misunderstanding as to what a truce is for.` : `Marshal Varrow, refused his truce, has moved regardless: four more cartloads of wards have gone into the Tally House at Fenwick from the outlying towns, and the Vale levies have been marched up to hold it.`],
    advice: [[`Ser Bryn Oakes`, `He's putting every child in the March behind one wall, where we must come at it. It's sound. It's what I'd do, if I were the kind of man who would.`]],
    options: [
      { t: `Then they are all in one place. We shall not have to look for them.`, tone: 'soldierly', fx: { host: 2, drossen: -2 }, out: `Ser Bryn says it is the right way to see it, and the only way to see it and sleep.` },
      { t: `Have it cried in the market. The town should know what Drossen does with a week of peace.`, tone: 'fair', fx: { commons: 2, nobles: 1, drossen: -2 }, out: `It is cried. It is heard in a silence that the lords, who came to listen, find instructive.` },
    ] });

  /* =========================================================================================================
   * AN ESTATE IN TROUBLE (docs/DESIGN.md 4.5): brought to court by dawn() when that estate is below 25
   * ========================================================================================================= */
  add({ id: 'riot', who: `Serjeant Hob Carter, from the market. It is not a petition. It is a report.`,
    text: [`There are four hundred people in the market square and they have not come to buy. The bread stalls are over. Somebody has chalked a crown on the well with a line through it. Nobody is hurt yet. The serjeant has twelve men and asks what the King wants done with them.`],
    advice: [[`Ser Bryn Oakes`, `Twelve spears can clear a square. They can't make anyone go home thinking better of you.`], [`Father Anselm`, `They are not wicked, Your Grace. They are frightened, and hungry, and they have not seen you for a while.`]],
    options: [
      { t: `I'll go down myself, on foot, without the guard.`, tone: 'soldierly', fx: { commons: 9, nobles: -2, spirits: -2 }, out: `It is a long walk across that square. Somebody throws a cabbage, and misses, and is hit by his own neighbour for it. By the time you reach the well they have begun, one at a time, to tell you what is wrong.` },
      { t: `Open the granary gate and sell at the old price until dusk.`, tone: 'kind', fx: { commons: 8, granary: -2 }, out: `The square empties toward the granary. The chalk crown is washed off the well that night, by somebody who does not want thanks.` },
      { t: `Clear the square.`, tone: 'stern', fx: { commons: -3, host: -2, nobles: 3 }, out: `It is cleared. Nobody is killed. The town is very quiet afterwards, and stays that way, which the serjeant says he does not care for.` },
    ] });
  add({ id: 'lordsout', who: `Lord Emeric Vale, for the lords of the shire, who are this morning all at their own manors.`,
    text: [`The lords have withdrawn from court. They have not rebelled; Lord Vale is anxious that the word should not be used. They have simply gone home, with their spears, to await a king who remembers that the realm has an upper table as well as a lower.`],
    advice: [[`Lord Finch`, `It has happened twice before, Your Grace. Your grandfather hanged one and the rest came back. Your father gave a feast and the rest came back. The second was thought the costlier.`]],
    options: [
      { t: `A council of the lords, monthly, with a voice in the realm's money.`, tone: 'shrewd', fx: { nobles: 10, commons: -3 }, flags: ['lords_council'], out: `They come back within the week, each with a paper of grievances. Ser Humphrey has been told to read all of them.` },
      { t: `Ride to each manor in turn and ask what is wanted. Hat in hand, if need be.`, tone: 'kind', fx: { nobles: 8, rest: -10, spirits: -2 }, out: `It takes four days and a great deal of other men's wine. They did not want very much. They wanted to be asked.` },
      { t: `They hold their land of the Crown. Remind them, in writing, what "hold" means.`, tone: 'stern', fx: { nobles: 4, host: 2, commons: 1 }, out: `They return. They are correct, and prompt, and cold, and not one of them stays to dinner.` },
    ] });
  add({ id: 'interdict', who: `Father Anselm, chaplain, with a letter from the Bishop of Harrowford that he would rather not have had to bring.`,
    text: [`The Bishop has heard how the Church stands with the Crown this month. Until he is satisfied, there are to be no feasts kept at court, no bells rung for the King's occasions, and no blessing on the Host's banners. Father Anselm is to say so. He has said it. He would like to be asked what he thinks.`],
    advice: [[`Father Anselm`, `I think His Lordship has not been to Underwall in nine years, Your Grace. I think also that he is not altogether wrong, and I am sorry to say it to you.`]],
    options: [
      { t: `Restore what was taken from the altar, and ask the Bishop to come and see the town for himself.`, tone: 'kind', fx: { church: 12, treasury: -80 }, out: `The Bishop comes. He is shown Fen Row, and the hands of the people in it. He leaves by the east gate, on foot, having sent his litter home.` },
      { t: `Walk barefoot to the chapel on Sunday, before the town. Once.`, tone: 'fair', fx: { church: 9, nobles: -3, commons: 2 }, out: `The stones are cold. Underwall watches in silence, and then, to the Bishop's considerable surprise, falls in behind.` },
      { t: `The Bishop may keep his bells. The Host will march without a blessing.`, tone: 'stern', fx: { church: -2, host: -2, nobles: 1 }, out: `Father Anselm blesses the banners anyway, at night, alone, and confesses it afterwards to nobody at all.` },
    ] });
  add({ id: 'desertion', who: `Ser Bryn Oakes, captain. He has the morning's roll of the Host, and it is short.`,
    text: [`Sixty men were gone from Camp Hollin at dawn. They took nothing but their own boots. The captain says that he could fetch them back, and that he does not want to command men who have been fetched.`],
    advice: [[`Ser Bryn Oakes`, `They don't run from the enemy, Your Grace. They run from not being paid, not being fed, and not being told why. I can't mend the first two. You can mend the third.`]],
    options: [
      { t: `Pay the arrears today, and I eat at their fires tonight.`, tone: 'soldierly', fx: { host: 12, treasury: -90, rest: -5 }, out: `The pay goes out at noon. You eat what they eat. Eleven of the sixty are back by morning, having heard.` },
      { t: `Let any man who wishes go home, openly, with thanks. I want the ones who stay.`, tone: 'kind', fx: { host: 7, commons: 2 }, flags: ['host_thinned2'], out: `Forty more go. Those who remain close up the ranks without being told, and something in the camp has changed.` },
      { t: `Fetch them back.`, tone: 'stern', fx: { host: 3, commons: -3 }, out: `They are fetched. They stand in the line again. Ser Bryn does not look at you for a day.` },
    ] });

  /* =========================================================================================================
   * ONE-OFF CASES TO FILL A THIN ROLL (never on a battle day)
   * ========================================================================================================= */
  const quiet = S => S.day % 7 !== 0;
  add({ id: 'stag', who: `Three drovers of the Greywall road, who wish to depose to something, and have brought a fourth who does not believe them.`, when: quiet,
    text: [`At dawn, at the edge of the Greenwood, above the mill, they saw a white stag. It stood in the open and looked at the keep for as long as a man might say a paternoster, and then went back into the trees. The old people say that one was seen the year your grandfather was crowned, and not since.`, `The fourth drover says that it was a goat. He has been saying so all the way up the hill.`],
    advice: [[`Father Anselm`, `The Church has no position on stags, Your Grace. I notice that the whole town has one, and that it has cheered them a good deal.`], [`Lord Finch`, `I was a clerk when the last was seen. I did not see it. I have regretted for fifty years that I was indoors.`]],
    options: [
      { t: `Enter it on the roll: a white stag was seen, and looked toward the keep.`, tone: 'kind', fx: { commons: 3, spirits: 5, church: 1 }, flags: ['white_stag'], out: `Lord Finch enters it. He adds, in the margin, in a smaller hand, the name of the drover who said it was a goat, "for completeness".` },
      { t: `Nobody is to hunt in the Greenwood above the mill. Whatever it was.`, tone: 'fair', fx: { commons: 2, spirits: 3, nobles: -1 }, flags: ['white_stag'], out: `The order is cried. No one would have hunted it. But the town is glad to have been told that the King would not either.` },
      { t: `It was a goat. But let them have it; God knows they have earned a stag.`, tone: 'shrewd', fx: { spirits: 2, commons: 1 }, out: `You say the second half aloud and the first half to the queen, who says that she saw it too, from the nursery window, and that it was not a goat.` },
    ] });
  add({ id: 'charter', who: `The weavers of Tanners' Row, eleven of them, with a draft charter and a great seal of their own devising.`, when: quiet,
    text: [`They wish to be a guild: to set the width of cloth, to examine apprentices, and to keep out, the draft says, "strangers, bunglers and persons from Saltmere". The seal shows a sheep. It is not a good likeness, and they are sensitive about it.`],
    advice: [[`Ser Humphrey Gault`, `A guild is a thing that can be taxed in one place. I am warmly in favour.`], [`Lady Crowe`, `Half the Fen folk are weavers. Ask the guild whether a branded hand may hold a shuttle in Underwall, before you seal anything.`]],
    options: [
      { t: `A charter, on condition that the guild is open to the Fen weavers on the same terms.`, tone: 'fair', fx: { commons: 2, church: 2, treasury: 15 }, flags: ['guild_open'], out: `There is muttering. Then the oldest weaver says that he has seen Fen cloth, and that he would sooner have it inside the guild than underselling it. The clause goes in.` },
      { t: `A charter as drafted. The town's trades are the town's.`, tone: 'stern', fx: { commons: 2, church: -2, treasury: 20 }, out: `The sheep is sealed into law. In Fen Row, the looms go on working, quietly, at half the price.` },
      { t: `No guild. Cloth has been woven here for three hundred years without one.`, tone: 'shrewd', fx: { commons: -2, nobles: 1 }, out: `They take their seal home. It is later seen in use as a butter stamp.` },
    ] });
  add({ id: 'hawk', who: `Rowan Tuck, herald, who is obliged to announce that there is a hawk in the hall.`, when: quiet,
    text: [`It is Lord Vale's goshawk. It slipped its jesses at the door and is on the great beam above the dais, where it has killed one of the hall pigeons and is eating it with deliberation. The court cannot sit under it. The falconer cannot reach it. Prince Tam has offered to climb.`],
    advice: [[`Ser Corwin Hale`, `I could bring it down from here. I am not offering. I am only saying that I could.`], [`Queen Elinor`, `If that boy goes up that beam, Edric, I shall hold you responsible for each of his bones, by name.`]],
    options: [
      { t: `Clear the hall and leave the doors open. Court sits in the garden today.`, tone: 'fair', fx: { spirits: 4, nobles: -1 }, out: `The petitioners are heard under the pear tree. It is the pleasantest session of the month. Lord Finch says that it must on no account become a precedent, and asks whether it might.` },
      { t: `Ser Wat stands under the beam with the big shield. The prince climbs, on a rope, held by me.`, tone: 'soldierly', fx: { spirits: 5, nobles: -1, renown: 1 }, out: `He goes up like a squirrel. He comes down with the hawk hooded on his fist and a face like a sunrise. The queen has watched the whole of it without drawing breath, and now draws one.` },
      { t: `Lord Vale may fetch his own bird.`, tone: 'shrewd', fx: { nobles: -2, spirits: 3, commons: 1 }, out: `Lord Vale is sixty and stout. He stands under the beam and whistles for an hour. The hawk regards him with what the hall agrees is contempt.` },
    ] });
  add({ id: 'undercroft', who: `Old Perrin, cellarer. He is wet to the thigh and has come up the stair faster than anyone has seen him move.`, when: quiet,
    text: [`It rained in the hills, and the undercroft is a foot deep. The ale is floating. The cells are flooding; Maud Kettle has the prisoners standing on their benches and asks leave to bring them up. And the winter roots are under water, which Mistress Brask has been told, and can be heard taking.`],
    advice: [[`Master Pike`, `The drain was to have been cleared at Michaelmas. I have the order. I have the reason it was not done. It was nine crowns.`]],
    options: [
      { t: `Everyone with two hands and a bucket. That includes the court.`, tone: 'soldierly', fx: { spirits: 4, nobles: -2, commons: 2, clean: -15, rest: -5 }, out: `The chain of buckets runs from the cellar stair to the garden. Ser Humphrey Gault is in it, between two scullions, passing pails and reckoning the loss aloud. The ale is saved.` },
      { t: `Bring the prisoners up to the guardroom, and get the roots out. The ale can swim.`, tone: 'fair', fx: { granary: 1, spirits: -1 }, out: `The roots are saved. The ale is not. Old Perrin attends its passing in person, with his hat off.` },
      { t: `Clear the drain. Now, properly, in stone. Whatever it costs.`, tone: 'shrewd', fx: { treasury: -30, granary: -1 }, out: `It costs thirty crowns, where at Michaelmas it would have cost nine. Master Pike enters both figures, side by side, where Ser Humphrey will see them.` },
    ] });
  add({ id: 'ratcatcher', who: `Jem Alder, who was lately a poacher of the royal warren, and asks to be something else.`, when: quiet,
    text: [`He says that a man who can take a rabbit from the King's warren under the keeper's nose can take a rat from the King's granary under anybody's. He asks for the office of ratcatcher to the Crown, which is vacant, the last one having retired, he says, "defeated". He has brought a terrier. It is asleep.`],
    advice: [[`Ser Humphrey Gault`, `The rats cost the granary a sack a week. He would cost two shillings. I never thought to find myself recommending a poacher.`], [`Maud Kettle`, `I've had him in my cells three times, Your Grace. He always left them cleaner than he found them. I'd miss him.`]],
    options: [
      { t: `Ratcatcher to the Crown, at two shillings, with a badge.`, tone: 'shrewd', fx: { granary: 1, commons: 2, treasury: -2 }, flags: ['ratcatcher'], out: `The badge shows a rat, argent. He wears it on his hat. The warren keeper reports that he has not lost a rabbit since, and suspects that this was the point.` },
      { t: `The office, and the terrier is entered on the household roll beside the goose.`, tone: 'kind', fx: { granary: 1, commons: 2, spirits: 3, treasury: -3 }, flags: ['ratcatcher'], out: `Lord Finch enters the terrier. He asks its name. It is called Bishop. He writes it down without any change of expression.` },
      { t: `A poacher in the granary is a fox in the henhouse. No.`, tone: 'stern', fx: { commons: -1 }, out: `He goes. The rats remain, and so, by all accounts, do fewer of the rabbits.` },
    ] });

  /* =========================================================================================================
   * THE ROLL: which cases are set down for which morning.  Others arrive through "later" and the map table.
   * ========================================================================================================= */
  Object.assign(D.DAYS, {
    8: ['after1', 'funeral', 'brannoc', 'wat1'],
    9: ['envoy3', 'cost1', 'pell3k', 'pell3l', 'reliquary', 'butter1'],
    10: ['salt1', 'match2', 'tourney', 'refugees2', 'widow2s'],
    11: ['goose3', 'pies', 'survey', 'houses'],
    12: ['engines', 'weir4', 'market23', 'cell2'],
    13: ['fire', 'queen1', 'refugees3', 'council2'],
    14: ['muster2'],
    15: ['after2', 'march15', 'wounded', 'standard1'],
    16: ['tamride', 'seating16', 'pell4'],               // finch2 follows march15
    17: ['standard2', 'audit', 'requis1'],               // envoy4 and salt2 arrive
    18: ['crowe1', 'levy2', 'foragers', 'prices'],       // butter2 arrives
    19: ['isolde3', 'deserters', 'chapelplate', 'beacon'],  // match3 arrives
    20: ['cell3', 'clans20', 'council3'],
    21: ['muster3'],
    22: ['after3', 'home22', 'sons', 'varrow'],
    23: ['wards2', 'gault2', 'tamboar'],                 // varrow2 and cell4 arrive
    24: ['pell5', 'stone', 'match4', 'salt3'],           // butter3 arrives
    25: ['osric1', 'rennick', 'wedding25', 'millers'],
    26: ['osric2', 'bryn4', 'widow3', 'stag'],
    27: ['allies27', 'council4', 'eve27'],
    28: ['muster4'],
    29: ['after4', 'osric29', 'burial', 'prisoners'],
    30: ['goose4', 'map30', 'household30', 'people30', 'reckoning'],
  });
  D.FILL.push('stag', 'millers', 'charter', 'hawk', 'undercroft', 'ratcatcher');
  C.millers.when = quiet;
  C.salt3.when = S => !S.flags.saltmere_paid;
  D.WRITTEN = 30;

  /* =========================================================================================================
   * THE RED BOX.  `from` is the first day a writ may be in the box; newer writs are signed first.
   * ========================================================================================================= */
  const W = (id, from, text, yes, no, when) => ({ id, from, text, yes, no, when });
  const WRITS = [
    W('teether', 6, `Hale Garrick asks leave to make the Princess Ada a teething ring of coral and silver. Ser Humphrey appends the price of silver. Dame Ottilie appends that she has not slept since Thursday.`, { t: `Make it`, tone: 'kind', fx: { treasury: -3, spirits: 3 }, out: `It is made by evening. The north range sleeps. Dame Ottilie is seen in the chapel, lighting a candle to the patron saint of smiths.` }, { t: `A crust will serve`, fx: { spirits: -2 }, out: `A crust serves, loudly, for nine nights.` }),
    W('gloves', 6, `The Fen folk at the ditch ask leave to go gloved in the market, "so as not to trouble people". Father Anselm asks that the Crown refuse.`, { t: `They need hide nothing here`, tone: 'kind', fx: { church: 2, commons: 1 }, out: `It is cried at the cross. The next market day a tanner's wife from Underwall comes to her stall with three strokes and a bar chalked on the back of her own hand. By noon there are forty.` }, { t: `Let them wear what they like`, tone: 'fair', fx: {}, out: `They wear the gloves. It is easier. Nobody is troubled, which was the idea.` }),
    W('tam_sword', 8, `Prince Tam petitions, in writing, with three spelling errors, for a real sword. Ser Bryn appends: "A short one. Blunt. I'll see to the rest."`, { t: `A short one, blunt`, tone: 'soldierly', fx: { spirits: 3, host: 1 }, flags: ['tam_sword'], out: `He sleeps with it. Dame Ottilie removes it nightly. It is back by morning.` }, { t: `At twelve`, fx: { spirits: -1 }, out: `He is told "at twelve". He has worked out the number of days and written it on the nursery wall.` }),
    W('arrows', 8, `Twelve thousand arrows for the wall, from the fletchers of Underwall. Forty crowns. The fletchers ask for half in advance and are embarrassed about it.`, { t: `Pay it all in advance`, tone: 'soldierly', fx: { treasury: -40, host: 3, commons: 1 }, out: `The fletchers work by rushlight for a week. Every child in Smith's Row can now fletch, and several have had to be stopped.` }, { t: `Half now`, fx: { treasury: -20, host: 1 }, out: `Half the arrows come. The fletchers are owed, and say so to their customers.` }),
    W('wall_lane_well', 9, `Sink a second well inside the bailey against a siege. Twenty-five crowns, and the diviner's fee, which Ser Humphrey has struck out.`, { t: `Dig it`, fx: { treasury: -25, host: 2, commons: 1 }, out: `They strike water at thirty feet, exactly where the diviner said. He has sent in his bill again, with a note.` }, { t: `One well has served`, fx: {}, out: `One well goes on serving. The queue for it is the best place in the keep to hear the news.` }),
    W('skarn_dead', 9, `Leave for the clans to come down unarmed and carry their dead home from the east meadow. Ser Bryn appends: "Let them."`, { t: `Let them`, tone: 'kind', fx: { skarn: 5, church: 1 }, out: `They come at dusk, with hurdles. The garrison watches from the wall with its helmets off. Nobody gave the order.` }, { t: `They are buried where they fell`, tone: 'stern', fx: { skarn: -5, host: 1 }, out: `They are buried by the garrison, decently, in the meadow. On the ridge that night there is a long line of small fires.` }),
    W('wren_library', 10, `The Princess Wren asks that the Fen children at the chapel be let into the library two afternoons a week. Brother Oswin appends a list of books they are not to touch. It is every book.`, { t: `Let them in`, tone: 'kind', fx: { church: 1, commons: 1, spirits: 2 }, out: `They come in very quietly and touch nothing. In the third week Brother Oswin is found reading aloud to nine of them, and denies it.` }, { t: `Not the library`, fx: { spirits: -1 }, out: `The princess reads to them on the chapel steps instead, in the cold, with her chin up.` }),
    W('pitch', 10, `Forty barrels of pitch for the wall. Thirty crowns. Mistress Brask asks that it not be boiled in her coppers "this time".`, { t: `Buy it`, tone: 'soldierly', fx: { treasury: -30, host: 2 }, out: `It is boiled in the smithy yard. Hale Garrick's eyebrows have asked to be remembered to Dunstan Reeve's.` }, { t: `Stones are free`, fx: { host: -1 }, out: `The garrison carries stones up to the wall-walk for two days, and names several of them.` }),
    W('bell_alarm', 11, `That the bells of Underwall be rung backward as the alarm, and at no other time. The ringers ask to practise. The town asks that they do not.`, { t: `They practise, once`, fx: { host: 1, commons: -1 }, out: `They practise. It is the most dreadful sound ever made in Harrowmark, and everybody agrees that it will do.` }, { t: `No practice`, fx: { commons: 1 }, out: `When the day comes they ring it wrong, which is to say right, and have to start again.` }),
    W('reed_broth', 11, `Master Reed orders broth for the whole garrison, daily, "as a preventive". Mistress Brask asks whose broth. Master Reed has supplied a recipe. Mistress Brask has supplied a reply.`, { t: `Her broth`, fx: { host: 1, spirits: 1 }, out: `It is her broth. The garrison thrives. Master Reed says that this is in spite of it.` }, { t: `His recipe`, fx: { host: -1, spirits: -1 }, out: `It is his recipe. The garrison takes it as men take medicine, which, Mistress Brask points out, it is.` }),
    W('pip_song', 12, `The fool has made a song about the Saltmere companies and what they are paid. The companies' captain has sent a herald to complain of it. Shall it be forbidden?`, { t: `A fool may sing`, tone: 'shrewd', fx: { spirits: 3, host: 2, saltmere: -1 }, out: `It is sung from the wall, by the garrison, in parts. The companies are heard to hum it.` }, { t: `Forbid it`, fx: { spirits: -2 }, out: `It is forbidden. The tune is all over Underwall by Tuesday, with worse words.` }),
    W('undercroft_beds', 12, `Pallets for four hundred in the undercroft against the engines. Master Pike asks who is to air them. Nan Rudd has appended: "Me, as usual."`, { t: `Approve, and two more maids`, tone: 'kind', fx: { treasury: -12, commons: 2, spirits: 1 }, out: `Nan Rudd has two new maids and four hundred pallets, and has not been so content in years.` }, { t: `Straw will do`, fx: { commons: -1 }, out: `It is straw. The children like it. Nan Rudd does not, and is heard.` }),
    W('horses', 15, `Requisition: every horse over fourteen hands in the shire, for the march, on tallies. Dunstan Reeve appends that half of them are plough horses and "will go to war sideways".`, { t: `Requisition`, tone: 'stern', fx: { host: 3, commons: -3 }, out: `They are brought in. Dunstan Reeve inspects each and writes its name on the tally, "so it can be asked for after".` }, { t: `Buy them, fairly`, tone: 'fair', fx: { host: 3, treasury: -70 }, out: `They are bought. The farmers count the money twice, never having had it from a Crown before.` }),
    W('boots', 15, `Seven hundred pairs of boots for the Host, which has never before walked further than Camp Hollin. Fifty-five crowns. The cordwainers ask a fortnight. They have five days.`, { t: `Order them`, tone: 'soldierly', fx: { treasury: -55, host: 4 }, out: `The whole of Shoemakers' Row works through the nights, with the doors open, singing. The boots are not all the same size. They are all done.` }, { t: `They march in what they have`, fx: { host: -3 }, out: `They march in what they have. Ser Bryn says nothing. He goes through the baggage and gives away his own second pair.` }),
    W('declaration', 16, `The declaration to be nailed to the church doors of the shire: that Harrowmark marches for the wards and for nothing else. Lord Finch asks that it be read aloud as well, "for those who cannot read and have sons".`, { t: `Read it aloud, in every village`, tone: 'fair', fx: { commons: 3, church: 2, treasury: -5 }, out: `Rowan Tuck reads it in nineteen villages in four days and loses his voice. He says that it was the best use it was ever put to.` }, { t: `The doors will do`, fx: { nobles: 1 }, out: `It is nailed up. In most villages somebody is found to read it out, and does it worse.` }),
    W('carts_church', 17, `Requisition: the Bishop's six wagons, for the Host's bread. Father Anselm appends that he has already told the Bishop it was a gift.`, { t: `A gift, then, with thanks`, tone: 'shrewd', fx: { host: 2, church: 1 }, out: `The Bishop learns of his own generosity by letter. He is said to have borne it.` }, { t: `Leave the Church its wagons`, fx: { church: 2, host: -1 }, out: `The bread goes on mules. Father Anselm has to write the Bishop a second, more awkward letter.` }),
    W('cooks_host', 17, `Mistress Brask asks leave to send Tobin and four of the kitchen with the Host, "since no son of Harrowmark is going over that stone on Reed's broth".`, { t: `Send them`, tone: 'kind', fx: { host: 3, spirits: -1 }, out: `The Host eats better on the march than it ever did in camp. Dinner at the keep is, for a week, a little plain, and nobody mentions it.` }, { t: `The kitchen stays whole`, fx: { spirits: 1, host: -1 }, out: `The Host takes its own cooks. Mistress Brask sends eleven hams after it regardless.` }),
    W('levy_wall', 18, `Who holds Harrow Keep when the Host is gone? The town offers sixty householders for the wall. They ask to be drilled by someone who will not shout.`, { t: `Accept; Serjeant Carter drills them`, tone: 'fair', fx: { commons: 3, host: 1 }, flags: ['levy_armed'], out: `Serjeant Carter does not shout. He has never needed to. By the end of the week they can all face the same way at once.` }, { t: `Forty of the garrison stay instead`, fx: { host: -2, nobles: 1 }, out: `Forty of the garrison stay, and resent it, and guard the keep very well in consequence.` }),
    W('banner', 18, `The women of Underwall ask leave to make a banner for the Host to carry over the border: the hart, on red and gold. They have the cloth already. They have had it since the clans came.`, { t: `With the Crown's thanks`, tone: 'kind', fx: { commons: 3, host: 2 }, flags: ['town_banner'], out: `It is twelve feet long. Every household put in a stitch. Along the hem, very small, in grey thread, somebody has worked two numbers: 2,208 and 2,209.` }, { t: `The Host has its banner`, fx: { commons: -2 }, out: `They hang it from the market cross instead. The Host sees it as it marches out.` }),
    W('ottilie_guard', 19, `Dame Ottilie asks for two men of the garrison at the nursery stair, day and night, and for the roof door to be nailed shut.`, { t: `Four men, and nail it`, tone: 'soldierly', fx: { host: -1, spirits: 3 }, flags: ['nursery_guard'], out: `It is done within the hour. Ser Wat asks to be one of the four when he is not otherwise wanted. He is very seldom otherwise wanted at night.` }, { t: `The keep is guard enough`, fx: { spirits: -2 }, out: `Dame Ottilie takes to sleeping across the door herself, with the warming pan.` }),
    W('requis_bells', 19, `Requisition: the cracked chapel bell, for spear-heads. Hale Garrick says it would make four hundred. Father Anselm says only that it is cracked already, and looks at the floor.`, { t: `Leave the bell`, tone: 'kind', fx: { church: 3, host: -1 }, out: `The bell stays. It sounds like a pan falling downstairs. The Host marches out to it.` }, { t: `Melt it`, tone: 'stern', fx: { host: 2, church: -4 }, out: `It makes four hundred and six spear-heads. The chapel is very quiet. Father Anselm marks the hours by knocking on the door.` }),
    W('scissors', 22, `Mistress Brask asks for every pair of scissors in the keep to be sent to the lower bailey, for taking numbers off coats. Master Pike appends an inventory. It says only: "all of them".`, { t: `All of them`, tone: 'kind', fx: { commons: 2, spirits: 3 }, out: `The numbers come off. Nobody knows what to do with the little squares of cloth. In the end the children decide: they are put into the kitchen fire, one at a time, and each child watches its own.` }, { t: `Leave the numbers until the names are found`, tone: 'shrewd', fx: { spirits: -2 }, out: `It is sensible. Pell says so. He then goes down to the bailey himself, with his own penknife, and starts with the smallest.` }),
    W('shoes', 22, `Shoes for the children out of Fenwick, who came barefoot. Ser Humphrey Gault has appended no objection. He has appended a cordwainer's estimate, and paid it.`, { t: `Sign`, fx: { commons: 2, church: 1 }, out: `You sign. There was nothing to decide. Ser Humphrey says that it needed entering properly, and looks out of the window.` }, { t: `Ask him why he paid`, tone: 'kind', fx: { spirits: 2 }, out: `"It was simpler," says Ser Humphrey. "The estimate was reasonable." He will not be drawn further, and the tips of his ears are red.` }),
    W('marrin_house', 23, `Ser Isolde Marrin asks leave for her mother, Mistress Marrin of Reed Street, Fenwick, to lodge in the keep. Mistress Brask appends that the lady has already reorganised the spice cupboard.`, { t: `She is welcome`, tone: 'kind', fx: { spirits: 2, host: 1 }, out: `Mistress Marrin takes the good chair by the hall fire and has not been got out of it. She and Mistress Brask have found, in each other, a worthy opponent.` }, { t: `Find her a house in the town`, fx: { commons: 1 }, out: `She has a house in Smith's Row. She is at the keep every day by nine, regardless, inspecting.` }, S => S.flags.wards_freed),
    W('ward_school', 23, `The Princess Wren asks for slates and chalk, ninety of each, "for the ones who are not going home yet". She has drawn up the lessons herself. The first is headed: Your Name, and How It Is Spelled.`, { t: `Slates and chalk`, tone: 'kind', fx: { treasury: -4, church: 2, spirits: 3 }, flags: ['wren_school'], out: `The school meets in the gallery. Brother Oswin attends as usher, and is corrected on his chalk-work by the headmistress, who is nine.` }, { t: `Brother Oswin will teach them`, fx: { church: 1 }, out: `Brother Oswin teaches them. The princess sits at the back, with a slate, taking notes on his method.` }),
    W('varrow_books', 24, `The prisoner Marshal Varrow asks for books. He asks in particular for poetry.`, { t: `Send him the Harrowmark ballads`, tone: 'shrewd', fx: { spirits: 2, drossen: 1 }, out: `He reads them all. He sends back a note: that they are rough, and too long, and that he has not been able to put them down.` }, { t: `He may have the muster roll of the dead`, tone: 'stern', fx: { host: 1 }, out: `He reads that too, every name. He returns it with nothing written on it.` }, S => S.flags.varrow_held || S.flags.varrow_captured),
    W('fenwick_bells', 24, `Fenwick asks to borrow the bell-ringers of Underwall. The League took its bells for the metal. It has hung six plough-shares in the tower and would like them rung properly.`, { t: `Send the ringers`, tone: 'kind', fx: { commons: 2, church: 2 }, out: `Six plough-shares, rung in order by the best ringers in Harrowmark. People in Fenwick stand in the street with their eyes shut.` }, { t: `Send them a bell`, tone: 'fair', fx: { treasury: -40, church: 3, commons: 1 }, out: `Hale Garrick casts it. It is in tune with nothing on God's earth and extremely loud, and Fenwick will hear no word against it.` }, S => S.flags.fenwick_free),
    W('last_pay', 25, `The Host's pay, to the day, before it marches on Drossen. A hundred and ten crowns. Ser Humphrey has appended: "Pay it. H.G."`, { t: `Pay it`, tone: 'soldierly', fx: { treasury: -110, host: 5 }, out: `It is paid out in the bailey, by name. Most of them send it straight home by the carters, "in case".` }, { t: `Half now, half at the gate`, fx: { treasury: -55, host: 1 }, out: `They take the half. Nobody complains. That is not the same as nobody minding.` }),
    W('letters_home', 26, `Brother Oswin offers to write letters home for any man of the Host who cannot. He has had four hundred askings. He requests more ink, and Princess Wren.`, { t: `Ink, and the princess`, tone: 'kind', fx: { host: 3, spirits: 2 }, out: `They write for two days. The princess will not say what was in any of them. She is very quiet at supper, and sits closer to you than usual.` }, { t: `Ink only`, fx: { host: 2 }, out: `Brother Oswin writes four hundred letters and has to be put to bed.` }),
    W('lantern_gate', 26, `That a lantern be kept burning in the east gate every night until the Host is home. Proposed by the town. Ser Humphrey has costed the oil and offers no objection.`, { t: `Light it`, tone: 'kind', fx: { commons: 2, spirits: 2, treasury: -2 }, flags: ['gate_lantern'], out: `It is lit. The town takes turns to trim it. There is a list, and people have been known to swap for an earlier night.` }, { t: `The watch has its own lights`, fx: {}, out: `The town lights one anyway, in the window of the Boar's Regret, facing east.` }),
    W('ada_step', 27, `Dame Ottilie reports, for entry in the nursery book and for no other purpose, that the Princess Ada stood up this morning by herself, holding on to Ser Wat Dunmore's shield.`, { t: `Enter it`, tone: 'kind', fx: { spirits: 5 }, out: `It is entered. Ser Wat has asked that the shield not be polished at that corner, where the hand was.` }, { t: `Go up and see`, tone: 'soldierly', fx: { spirits: 7, rest: -2 }, out: `She does it again, for you, and then sits down hard and is astonished. You stay rather longer than the red box allows for.` }),
  ];
  const ALLW = D.WRITS.slice().concat(WRITS);
  function writs() {
    const S = Game.S, ok = ALLW.filter(w => (!w.from || w.from <= S.day) && (!w.when || w.when(S)));
    ok.sort((a, b) => (b.from || 0) - (a.from || 0));
    D.WRITS.length = 0; for (const w of ok) D.WRITS.push(w);
  }

  /* =========================================================================================================
   * WHAT THE HALL IS SAYING (heard once each, at dinner, when the flag is set)
   * ========================================================================================================= */
  D.GOSSIP.push(
    ['wards_promised', `At the lowest table, the weaver from Fenwick is eating with the laundry maids. She has been given the seat nearest the fire. Nobody arranged it.`],
    ['runaways_kept', `Down the hall: "...called them property, to his face, and the King said come and count them yourself. I'd have paid money to see that grey fellow's ears."`],
    ['runaways_sent', `Father Anselm's place is empty. So are several others at the lower tables, of people who have gone to see the Fen folk as far as the ford.`],
    ['drivers_bought', `Two thin men at the carters' table are eating as though it might be taken away. They are Mistress Farrow's drivers. Mistress Brask is sending down third helpings and counting them.`],
    ['brannoc_spared', `From the garrison's table: "...and the King told him go home. Just that. I've a cut on my arm from his lot, and I'd not have had it otherwise."`],
    ['squire_cael', `A boy in undyed wool is sitting behind Ser Wat's chair, polishing a shield and singing to it under his breath, in a tongue nobody at the high table knows.`],
    ['cael_hostage', `The queen says nothing at dinner. She says it throughout dinner.`],
    ['engines_burnt', `Ser Corwin is asked, down the table, how many barges. He says two. He is asked again by the next man. By the sweet course he is saying two without being asked.`],
    ['children_stay', `Prince Tam describes the undercroft to the whole high table: where everyone slept, who snored, and that Father Anselm does all the voices. The baby is passed up the table, lord to lord, and behaves.`],
    ['girls_sent', `There are two empty places at the family's end of the table. Prince Tam has put a book on one of them, and a rattle on the other.`],
    ['pies_fair', `The widow from Smith's Row has been asked up to the keep to give Mistress Brask the receipt for her mutton pie. They have been in the kitchen for two hours with the door shut.`],
    ['goose_chose', `Serjeant Carter is being asked, not for the first time, how his foot is.`],
    ['kit_honoured', `Kit the groom is at the lower table with both hands bandaged. Dunstan Reeve is cutting up his meat for him, roughly, and scowling at anybody who looks.`],
    ['finch_stays', `Lord Finch eats his dinner with the chain on. He was seen to touch it twice, to see that it was there.`],
    ['finch_resigned', `Lord Finch dines at the lower table tonight, as a private man. The pages serve him first. Nobody has told them to.`],
    ['crowe_trusted', `Lady Crowe takes her wine with the bare hand. Down the hall the Fen folk at the door have seen it. One by one, along the wall, the gloves are coming off.`],
    ['tam_rode', `The prince tells the whole table about the ride. He tells it four times. Ser Wat corrects him only on points of fact, of which there are a number.`],
    ['white_stag', `Half the hall is talking about the stag and the other half is saying it was a goat. The half saying goat have all, it turns out, been to look for it.`],
    ['wards_freed', `There are children at every table tonight, upper and lower, squeezed in wherever there was a gap. Nobody has seated them by number. A small boy is asleep against Ser Humphrey Gault, who has not moved his arm in an hour.`],
    ['wards_moved', `The hall is quiet. There are sixty children at the lower tables, and room for a great many more, and everybody is looking at the room.`],
    ['sons_home', `From the wall the whole ridge of the Greywall can be seen alight, fire after fire. The hall has gone out onto the steps, carrying its cups, to look.`],
    ['sons_kept', `Two boys in undyed wool sit at the high table, well fed, well dressed, and silent. The elder cuts up the younger's meat. He does not look at you once.`],
    ['gault_house', `Pip begins "The Ballad of the Counted Bean". He stops after one line. He says that he finds he has gone off it. Ser Humphrey, astonished, says that he rather liked the tune.`],
    ['bryn_side', `Ser Bryn has his leg under the table where nobody can see it. He is in a better temper than anyone can remember, and has disapproved of nothing since the soup.`],
    ['bryn_reserve', `Ser Bryn leaves the hall early. Ser Isolde watches him to the door, and then looks at you, and then at her plate.`],
    ['wedding_held', `Tobin and Bess are at the lower table, side by side, being toasted by the laundry. There is still cake. There will be cake for some time.`],
    ['tally_known', `Lord Finch has had a second cup set at his own elbow. He says that it is for a colleague, and will not be drawn on which.`],
    ['vey_nursery', `Dame Ottilie reports to the high table that the envoy of Drossen stood four minutes in the nursery door and went away. She says that she has seen men look like that at funerals. She did not think there had been one.`],
  );

  /* =========================================================================================================
   * DAWN: the story's housekeeping at each change of day
   * ========================================================================================================= */
  const TROUBLE = { commons: 'riot', nobles: 'lordsout', church: 'interdict', host: 'desertion' };
  function dawn() {
    const S = Game.S, d = S.day;
    if (S.dawned === d) return writs();
    S.dawned = d;
    const battleDay = d % 7 === 0 && d <= 28;
    // yesterday's gratitude is not today's: goodwill above 55 fades a little every night, so it has to be kept earning
    if (d > 1) for (const k in S.est) if (S.est[k] > 55) S.est[k] -= (S.est[k] - 55) / (k === 'commons' || k === 'host' ? 8 : 12);
    if (battleDay && !S.flags['battle' + d / 7]) S.flags.battle_due = true; else delete S.flags.battle_due;
    const today = (D.DAYS[d] || []).filter(id => C[id] && !S.seen[id] && (!C[id].when || C[id].when(S)));
    if (d >= 30) S.queue = [];                                              // the last court: nothing but the reckoning
    else if (battleDay) for (const q of S.queue) if (q.day <= d) q.day = d + 1;   // a battle morning has the muster and nothing else
    S.queue = S.queue.filter(q => today.indexOf(q.id) < 0);
    S.queue.unshift(...today.map(id => ({ day: d, id })));                  // the day's own cases are never crowded out
    if (d >= 8 && d < 29 && !battleDay) for (const k in TROUBLE) { const id = TROUBLE[k]; if (S.est[k] < 25 && (!S.seen[id] || d - S.seen[id] >= 6) && !S.queue.some(q => q.id === id)) S.queue.push({ day: d, id }); }
    writs(); Game.save();
  }
  Game.on('day', dawn);
  Game.on('change', () => { if (Game.S.dawned !== Game.S.day) dawn(); });
  dawn();

  /* what the map table and the realm sheet may ask about the League of Order */
  function league(S) {
    S = S || Game.S; const f = S.flags, d = S.day, r4 = res(S, 4);
    return {
      vale: r4 === 'won' ? 'free' : f.vale_turned ? 'with us' : f.vale_alone ? 'risen' : 'league',
      fen: r4 === 'won' || f.fenwick_free ? 'free' : 'league',
      skarn: f.ally_skarn || f.sons_home ? 'with us' : f.sons_kept ? 'held' : d < 5 ? 'apart' : S.nb.skarn >= 40 ? 'apart' : f.battle1 ? 'league, beaten' : 'league',
      saltmere: f.ally_saltmere || f.saltmere_turned ? (f.ally_saltmere ? 'with us' : 'apart') : d < 9 ? 'apart' : S.nb.saltmere >= 40 ? 'apart' : f.battle2 ? 'league, beaten' : 'league',
      aurenne: f.ally_aurenne ? 'with us' : S.nb.aurenne < 0 && d >= 15 ? 'courted' : 'apart',
    };
  }
  return { dawn, league, allies, res, writs, ALLW };
})();
