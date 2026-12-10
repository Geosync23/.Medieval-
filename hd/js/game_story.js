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
  add({ id: 'after1', who: `The matter of Fenwick. Ser Bryn Oakes reports for the Host.`,
    text: S => [S.flags.king_stayed ? `The Host came home down the east road last night under Ser Bryn. You met it at the gate, on the horse he had saddled for you.` : `The Host came home down the east road last night, and you at the head of it, with Fenwick common still on your boots.`,
      `Lord Finch must set the day down on the roll. He has his pen ready and is waiting to be told what the day was.`, NOTE],
    advice: [[`Ser Bryn Oakes`, `Set it down as it was. The men know. It does no good for the roll to know different.`], [`Ser Humphrey Gault`, `Whatever it was, Your Grace, it cost nine hundred crowns. That part I can set down myself.`]],
    options: [
      { t: `We broke them on the common. Fenwick is relieved.`, tone: 'soldierly', fx: { host: 5, commons: 5, renown: 8, drossen: -8, nobles: 1 }, flags: ['battle1_won'], out: `Marshal Varrow withdrew in perfect order and has sent a note. It compliments your left wing and hopes to meet it again.` },
      { t: `We held the town. He drew off at dusk, unbeaten.`, tone: 'fair', fx: { host: 2, commons: 2, renown: 4, drossen: -4 }, flags: ['battle1_held'], out: `Fenwick's gates are shut and its people are behind them. Varrow is three miles off, mending harness. Lord Finch writes "held", and blots it.` },
      { t: `We were driven off. Fenwick has opened its gates.`, tone: 'stern', fx: { host: -5, commons: -4, nobles: -2, spirits: -8, drossen: 4 }, flags: ['battle1_lost', 'fenwick_fallen'], out: `Lord Finch writes it in full, in his good hand, and does not look up until the ink is dry.` },
    ] });
  add({ id: 'funeral', who: `Father Anselm, for the dead of Fenwick common.`,
    text: S => [`${['Nineteen', 'Twenty-six', 'Forty-four'][B(S, 1)]} men of the Host lie in the chapel under their cloaks. Most were from the hill farms. They are to be buried at noon.`, `The chaplain asks what the Crown will do for the households they leave.`],
    advice: [[`Ser Humphrey Gault`, `A pension is four crowns a household. This year, and every year. I say only that it is every year.`], [`Ser Bryn Oakes`, `Whatever you say here, the ones still standing will have it by tonight.`]],
    options: [
      { t: `Four crowns a year to each household, for as long as there is a Crown.`, tone: 'kind', fx: { treasury: -90, host: 4, commons: 2 }, flags: ['pensions'], out: `Ser Humphrey opens a new page in the ledger. He rules the columns very straight.` },
      { t: `A mass, a stone with their names on it, and their pay to the day they fell.`, tone: 'fair', fx: { treasury: -25, church: 2, host: 1 }, out: `The mason asks for the names by Thursday. Ser Bryn has them by heart.` },
      { t: `Their pay to the day they fell. The Crown is at war and must count.`, tone: 'stern', fx: { host: -3, nobles: 1 }, out: `It is paid out at the chapel door, in silence, to whoever has come for it.` },
    ] });
  add({ id: 'cost1', who: `Ser Humphrey Gault, Treasurer, with the bill for Fenwick.`,
    text: [`The march cost nine hundred and twelve crowns. The Treasurer has it itemised to the horseshoe. He would like to know where the money is to come from, since it has already gone.`],
    advice: [[`Lord Finch`, `Your father levied a war tenth twice. The second time the town paid in bad coin and worse temper.`], [`Lady Crowe`, `Saltmere lends at twelve in the hundred and remembers at twenty.`]],
    options: [
      { t: `A war tenth on the town. Everyone under the wall is under the wall.`, tone: 'stern', fx: { treasury: 220, commons: -5 }, flags: ['war_tenth'], out: `It is cried in the market at noon. The market listens with its arms folded.` },
      { t: `The lords will make a free gift. They may choose the sum; I shall choose whether it is enough.`, tone: 'shrewd', fx: { treasury: 160, nobles: -5 }, out: `It is the least free gift in the history of the realm. It arrives promptly.` },
      { t: `Borrow from Saltmere against the wool clip.`, tone: 'fair', fx: { treasury: 300, saltmere: 4 }, flags: ['salt_loan'], out: `The factor has the contract in his sleeve already. He had three, he says, for different sums.` },
      { t: `Sell the old king's hunting plate.`, tone: 'soldierly', fx: { treasury: 120, nobles: -1, spirits: 2 }, out: `A hundred and twenty crowns. Most of it had boars on. Nobody in the family will miss the boars.` },
    ] });

  /* ---- the Drossen envoy, third and fourth visits ---- */
  add({ id: 'envoy3', who: `Ser Casimir Vey, envoy of Drossen. He has brought a bill.`,
    text: S => [B(S, 1) === 2 ? `King Osric is pleased to confirm that Fenwick is under his protection, and regrets the expense to which Harrowmark's interference has put him.` : `King Osric regrets the affray on Fenwick common, in which subjects of Drossen lawfully securing a border were set upon. He does not, today, ask for Fenwick.`,
      `He asks an indemnity of four hundred and fifty crowns: for the dead, the horses, and the Marshal's baggage, which is itemised. There is a line for a tent.`],
    advice: [[`Ser Humphrey Gault`, `Four hundred and fifty crowns is the garrison for a year. I note that he knows that.`], [`Lady Crowe`, `Pay, and he sends a second bill. Refuse, and he sends Varrow. I cannot say which is cheaper, Your Grace. I only keep the letters.`]],
    options: [
      { t: `Not a penny. Tell him the tent was the best of it.`, tone: 'soldierly', fx: { drossen: -10, host: 3, commons: 2 }, flags: ['indemnity_refused'], later: [{ in: 8, id: 'envoy4' }], out: `"I shall convey it exactly," says the envoy, and writes down the word "tent".` },
      { t: `A third of it, without admission. And he signs for it.`, tone: 'shrewd', fx: { treasury: -150, drossen: 6, commons: -2, nobles: 2 }, flags: ['indemnity_part'], later: [{ in: 8, id: 'envoy4' }], out: `He signs. He has a very small, very clear hand, and he reads the receipt twice.` },
      { t: `Pay it. Buy the autumn.`, tone: 'fair', fx: { treasury: -450, drossen: 14, commons: -5, host: -4, nobles: 2 }, flags: ['indemnity_paid'], later: [{ in: 8, id: 'envoy4' }], out: `The chests go out by the east gate at noon. The garrison on the wall watches them the whole way down the road.` },
    ] });
  add({ id: 'envoy4', who: `Ser Casimir Vey, envoy of Drossen. The demands have acquired a clause.`,
    text: S => [`Since the arms of Drossen are now on this side of the Harrow, King Osric proposes to regularise matters. ${S.flags.indemnity_paid ? 'A further indemnity' : 'The indemnity, as before'}; the cession of Fenwick and the ford "for the security of both crowns"; and, the new clause, that the Princess Wren be brought up at his court "as a pledge of friendship".`,
      `The envoy reads it without expression. In the gallery the princess has stopped writing.`],
    advice: [[`Queen Elinor`, `He may have Fenwick over my husband's body, and my daughter over mine. I should like the envoy to take that down in my own words.`], [`Lord Finch`, `One clause each visit, Your Grace. I have laid the letters side by side. It is like watching a tide come in.`]],
    options: [
      { t: `Refused. Clause by clause, aloud, so the hall may hear it.`, tone: 'stern', fx: { drossen: -8, nobles: 1, spirits: 3 }, flags: ['envoy_defied'], out: `It takes some time. Rowan Tuck repeats each refusal to the back of the hall. Nobody asks him to stop.` },
      { t: `We ask a month to consider. We shall use the month.`, tone: 'shrewd', fx: { drossen: 3, host: -1 }, flags: ['envoy_month'], out: `"A fortnight," says the envoy. It is the first time he has haggled. Lady Crowe makes a note of it.` },
      { t: `He goes home with one of his own hounds and no answer.`, tone: 'soldierly', fx: { drossen: -12, commons: 3, host: 2 }, flags: ['envoy_defied'], out: `The hound goes willingly. Prince Tam is told it was the one not called Biter.` },
    ] });

  /* ---- Pell's Ledger, third to fifth visits ---- */
  add({ id: 'pell3k', who: `Osbert Pell's strongbox, opened before the court.`,
    when: S => S.flags.pell_chest_king && !S.seen.pell3,
    text: S => [did(S, 'tax-chest', 'silver-deep') ? `You brought the box out of the Old Workings yourself, and it stands on the step of the dais with the mud still on it.` : `The afternoon went elsewhere, and Ser Bryn went into the Old Workings in your place without being asked. The box stands on the step of the dais with the mud still on it.`,
      `It is a third lighter. The second ledger is whole. It records, in Pell's neat hand, a great many small sums that never reached the treasury, and where they went instead: timber, lime, masons' wages. For three years Osbert Pell has been quietly rebuilding the walls of Fenwick, which the old king would not pay for.`],
    advice: [[`Ser Humphrey Gault`, `It is theft. It is extremely well-documented theft.`], [`Queen Elinor`, `It is also the only wall between Drossen and your barley. I would think before I hanged him.`]],
    options: [
      { t: `Pardon him, and pay for the rest of the wall openly.`, tone: 'kind', fx: { treasury: -150, commons: 3, host: 3, nobles: -2 }, flags: ['fenwick_walls', 'pell_pardoned'], out: `Pell weeps, briefly and neatly, and asks for a receipt.` },
      { t: `Fine him the full sum. The wall stands as it is.`, tone: 'stern', fx: { treasury: 120, commons: -2 }, flags: ['pell_fined'], out: `The law is satisfied. The wall is two thirds of a wall.` },
      { t: `Make him Treasurer's clerk, where Ser Humphrey can watch him.`, tone: 'shrewd', fx: { treasury: 40, nobles: -1 }, flags: ['fenwick_walls', 'pell_clerk'], out: `The two men regard each other across the ledger like cats across a fish.` },
    ] });
  const HALLOW = [
    { t: `Arrest Lord Hallow. What he built with it can be sold for stone.`, tone: 'stern', fx: { nobles: -6, commons: 4, treasury: 120 }, flags: ['hallow_caught'], out: `He is taken at his own table. Maud Kettle gives him the second cell, which has the window.` },
    { t: `He repays it in spears: a hundred and twenty at the next muster, at his own cost.`, tone: 'shrewd', fx: { host: 4, nobles: -2 }, flags: ['hallow_paid'], out: `Lord Hallow agrees with great warmth. He had expected the first option.` },
    { t: `Say nothing until the war is done. Then say it.`, tone: 'fair', fx: { nobles: 1, commons: -2 }, flags: ['hallow_free'], out: `Lady Crowe puts the page in the box she keeps for later. It is a large box.` },
  ];
  add({ id: 'pell3l', who: `Lady Sabine Crowe, with a ledger she has bought.`,
    when: S => S.flags.pell_chest_lost,
    text: [`Pell's second ledger was for sale in the Boar's Regret at nine crowns, the thieves being unable to read it. Lady Crowe paid six.`,
      `It records three years of small sums that never reached the treasury, and where they went: to Lord Piers Hallow, Warden of Fenwick, "for the walls". Lady Crowe has sent to look. There is no new work on the walls of Fenwick. There is a new wing on Lord Hallow's house.`],
    advice: [[`Ser Humphrey Gault`, `Pell paid it over in good faith and kept every receipt. I find I have nothing against the man except his manner.`], [`Lord Finch`, `Lord Hallow brings sixty spears to the muster, Your Grace. I mention the number and not the principle.`]],
    options: HALLOW });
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
  add({ id: 'pell5',
    who: S => S.flags.fenwick_walls && !S.flags.fenwick_fallen ? `A boy from Fenwick, with a message sewn in his cap.` : `Alderman Jory Braddock of Fenwick, on foot.`,
    text: S => S.flags.fenwick_walls && !S.flags.fenwick_fallen
      ? [`Fenwick has not opened. King Osric marched round it sooner than spend a week on Pell's wall, and has left four hundred men to watch it.`, `Alderman Braddock asks leave to sally on the day of battle, against the rear of the baggage. He adds that the wall is a good wall and that he would like the collector told.`]
      : [`${S.flags.fenwick_fallen ? 'Fenwick has been Drossen\'s since the common.' : 'Fenwick opened its gates on the fourth day.'} The wall was two thirds of a wall, and the gap was where Marshal Varrow knew it to be.`, `The alderman has walked in with ninety men of the town who would not stay to be counted. They have eleven bows and a quantity of scythes.`],
    advice: S => S.flags.fenwick_walls && !S.flags.fenwick_fallen
      ? [[`Ser Bryn Oakes`, `Four hundred men looking at Fenwick are four hundred not looking at us. I'd thank the collector myself, if I could find a way to do it that he'd not put in a ledger.`]]
      : [[`Ser Humphrey Gault`, `I have the figure for what the rest of that wall would have cost. I shall not read it out.`], [`Ser Bryn Oakes`, `Ninety men who walked forty miles to stand on a wall. I've had worse and paid more.`]],
    options: S => S.flags.fenwick_walls && !S.flags.fenwick_fallen ? [
      { t: `Sally on the day. Tell him to wait for our smoke.`, tone: 'soldierly', fx: { host: 3, renown: 1 }, flags: ['fenwick_sally'], out: `The boy repeats it twice and is gone by the postern before the roll is closed.` },
      { t: `Hold the wall. Keep those four hundred looking at it.`, tone: 'fair', fx: { host: 2, commons: 1 }, flags: ['fenwick_holds'], out: `The boy is fed first. Mistress Brask insists, and nobody has yet overruled her on the point.` },
    ] : [
      { t: `Arm them and put them on the wall with the town levy.`, tone: 'soldierly', fx: { host: 2, treasury: -30 }, flags: ['fenwick_men'], out: `They are given spears and a stretch of the east wall. They ask which way Fenwick is, and face it.` },
      { t: `Feed them and find them roofs. They have done their marching.`, tone: 'kind', fx: { granary: -1, commons: 2, church: 1 }, out: `They sleep in the chapel nave for a day and a night. Then most of them go and ask the serjeant for spears anyway.` },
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
    advice: [[`Ser Bryn Oakes`, `Every soul inside the wall is a mouth and a thing to trip over. Every soul outside it is Osric's to herd at the gate.`], [`Mistress Brask`, `I can feed six hundred or I can feed the hall. Tell me which, Your Grace, and I'll not ask twice.`]],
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
    text: [`The knights ask leave to hold a tourney in the lower bailey this afternoon: three courses with blunted lances, then foot combat. For the honour of Fenwick, says Ser Isolde. Because she has a new horse, says Ser Corwin, behind her.`],
    advice: [[`Ser Humphrey Gault`, `Lances are two shillings each and they do insist on breaking them.`], [`Master Reed`, `I shall want the long table cleared and a quantity of hot water. I say so now to save time later.`]],
    options: [
      { t: `Granted. And put my name on the list.`, tone: 'soldierly', fx: { host: 4, spirits: 6, nobles: -2, renown: 3, rest: -10, clean: -20 }, flags: ['tourney_king'], out: `You unhorse Ser Corwin, who says he let you. Ser Wat cannot be unhorsed by anyone. Ser Isolde takes the prize and the new horse survives the day.` },
      { t: `Granted. I shall watch, and give the prize.`, tone: 'fair', fx: { host: 2, spirits: 4, treasury: -15, commons: 1 }, flags: ['tourney'], out: `Half of Underwall is on the bailey wall by noon. Ser Isolde wins. She receives the prize very gravely and then cannot stop grinning.` },
      { t: `Not while Varrow is on this side of Fenwick. Drill instead.`, tone: 'stern', fx: { host: -2, spirits: -2 }, out: `They drill. Ser Isolde drills harder than anyone, at a quintain she has clearly given a name.` },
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
  add({ id: 'match2', who: `The Lord Ambassador of Aurenne, Guillem d'Ancy. He has left the harpist at his lodging.`,
    text: S => [S.flags.match_agreed ? `Queen Maud is gratified, and wishes the agreement in principle to become an agreement in ink. The betrothal is to be sworn by Michaelmas. Until it is sworn her knights remain, with regret, on her side of the border.`
      : S.flags.match_refused ? `Queen Maud has received Harrowmark's answer. She observes that a king who has just fought Drossen with a hundred men might find a use for four hundred more, and that her grandson will not be fourteen for ever.`
      : `Queen Maud understands that the princess has now had time to read eleven clauses. She notes that Drossen reads rather faster.`,
      `Princess Wren has sent down her copy of the treaty. The margins are full. Clause seven, the wool staple, has been struck through and rewritten in a twelve-year-old's best hand.`],
    advice: [[`Queen Elinor`, `Wren's terms are better than the ones I was married on. I would send them. My aunt respects nothing so much as being argued with correctly.`], [`Lord Finch`, `A betrothal is not a marriage, Your Grace. There is precedent for a very long betrothal. There is precedent for forty years.`]],
    options: [
      { t: `Sworn by Michaelmas, as written.`, tone: 'fair', fx: { aurenne: 14, nobles: 2, spirits: -5 }, flags: ['match_agreed', 'match_sworn'], later: [{ in: 9, id: 'match3' }], out: `The ambassador kisses your ring. Upstairs, a book is closed with care.` },
      { t: `Send back the princess's terms: the staple for ten years, and no wedding before she is eighteen.`, tone: 'shrewd', fx: { aurenne: 4, spirits: 3 }, flags: ['match_countered'], later: [{ in: 9, id: 'match3' }], out: `The ambassador reads the margins, and reads them again. "Her Majesty," he says at last, "will want to know who taught the child."` },
      { t: `Harrowmark asks for Aurenne's friendship. It does not sell a daughter for it.`, tone: 'kind', fx: { aurenne: -8, spirits: 4, commons: 2 }, flags: ['match_refused'], later: [{ in: 9, id: 'match3' }], out: `He bows, correctly. The queen says afterwards that it was well said and will be expensive.` },
    ] });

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
  add({ id: 'salt1', who: `Master Joris Kemp, factor of the Saltmere fleet, with samples.`,
    text: S => [`He has been in Underwall since the wool sales and has dined at your table. He comes now on business: Saltmere will take the whole of this year's wool clip, at a fair price, paid in advance. ${S.flags.salt_loan ? 'Less the Crown\'s loan, naturally.' : 'The Crown seems to have had expenses.'}`,
      `He has also, he mentions, two companies of crossbows wintering at Harrowmouth with nothing to do. He mentions it the way a man mentions the weather.`],
    advice: [[`Lady Crowe`, `He was in Drossen in the spring, with the same samples. He does not hide it. That is what I dislike.`], [`Ser Humphrey Gault`, `The price is fair. I have looked for the trick and it is not in the price.`]],
    options: [
      { t: `Sold: the whole clip. And the Crown thanks the Duchess.`, tone: 'fair', fx: { treasury: 180, saltmere: 8, commons: -2, aurenne: -3 }, flags: ['salt_clip'], later: [{ in: 6, id: 'salt2' }], out: `The weavers of Underwall learn that their wool is going south in sacks. The factor is very sorry about the weavers.` },
      { t: `Half the clip. The other half stays for our own looms.`, tone: 'shrewd', fx: { treasury: 90, saltmere: 3 }, flags: ['salt_half'], later: [{ in: 6, id: 'salt2' }], out: `"Half," he agrees, and takes out a second contract. He seems to carry one for every answer.` },
      { t: `Harrowmark's wool is not for sale to a house that also supplies Drossen.`, tone: 'stern', fx: { saltmere: -8, commons: 2, host: 1 }, flags: ['salt_snub'], later: [{ in: 6, id: 'salt2' }], out: `He is not offended. He says so. He says that offence is a luxury and Saltmere does not import those.` },
    ] });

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
      { t: `Offer him to Drossen for the men they took at Fenwick.`, tone: 'fair', fx: { drossen: 4, host: 2, commons: 1 }, flags: ['spy_exchanged'], out: `Marshal Varrow agrees by return. Eleven men of the Host walk home. The man in the third cell walks the other way and does not look back.` },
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
  add({ id: 'scouts', who: `A rider of the Host from the river Harrow. He has not stopped to wash.`,
    text: S => [`Drossen has gone round Fenwick. ${B(S, 1) === 2 ? 'With the town behind him' : 'Leaving the town shut up behind him'}, Marshal Varrow has marched south-west with twice the numbers he had on the common, and yesterday his horse drove the Host's scouts in at the river. They were seen sounding Stag Ford with poles.`],
    advice: [[`Ser Bryn Oakes`, `It's the only ford for fifteen miles. If he's across it he's in the barley. If we're on it first, he has to come to us through water.`], [`Ser Humphrey Gault`, `I ask only what it costs. I find I ask it more quietly than I did a week ago.`]],
    options: [
      { t: `The Host marches for the ford tomorrow and digs in.`, tone: 'soldierly', fx: { host: 3, treasury: -80 }, flags: ['ford_dug'], out: `Stakes are cut all night in the Greenwood. The carters who complained of bandits are now complaining of the Host.` },
      { t: `Call out the levy of the river villages to watch it. The Host stays whole.`, tone: 'shrewd', fx: { commons: -3, host: 1, treasury: -20 }, flags: ['ford_levy'], out: `Two hundred farmers stand at Stag Ford with billhooks, looking at the far bank and thinking about their hay.` },
      { t: `Burn the mill and the reeds at the ford. Give him nothing to hide in.`, tone: 'stern', fx: { commons: -4, host: 2, granary: -1 }, flags: ['ford_burnt'], out: `It burns for a day. The miller at Stag Ford is cousin to Hob Tanner, and you will be hearing from the family.` },
    ] });
  add({ id: 'fire', who: `Dunstan Reeve, stable master. He has not slept, and his eyebrows are gone.`,
    text: [`The fire in the stables last night began in the hay loft a little after midnight. Every horse is out. Kit the groom went back in for the last four with a wet sack over his head, and is with Master Reed. The loft, the winter hay and forty saddles are gone.`, `It began, Dunstan says, with a lantern. Rafe, the other groom, had taken one up to the loft to read a letter from a girl in Underwall. Rafe is outside the door. He has not been told to wait there. He is waiting.`],
    advice: [[`Master Pike`, `The rule about lanterns in the loft is the oldest rule in the household, Your Grace. It is older than I am.`], [`Master Reed`, `The boy Kit will keep his hands. He will not thank me this week. I have forbidden him the stables for a month, and he has already asked twice.`]],
    options: [
      { t: `Kit has a place here for life. Rafe works off the hay, and keeps his.`, tone: 'kind', fx: { treasury: -60, spirits: 2, commons: 1 }, flags: ['fire_mercy', 'kit_honoured'], out: `Rafe is told at the door. He goes straight back to the yard and begins carrying out what is left of the roof.` },
      { t: `Kit is rewarded: ten crowns. Rafe is dismissed.`, tone: 'stern', fx: { treasury: -70, host: 1 }, flags: ['kit_honoured', 'rafe_gone'], out: `Rafe goes down to the town with his bundle. Dunstan watches him to the gate and then finds something to do with a bucket.` },
      { t: `Rafe carries a spear in the Host. He is careless with hay; let him see what it is for.`, tone: 'soldierly', fx: { treasury: -60, host: 2, commons: -1 }, flags: ['kit_honoured', 'rafe_host'], out: `He is in Carter's company by nightfall. The serjeant keeps him well away from the lanterns.` },
    ] });
  add({ id: 'council2', who: `The war council, convened in open court. Ser Bryn Oakes has the map.`,
    text: S => [`Varrow will force Stag Ford tomorrow with some two hundred, and his first heavy horse. The Host can meet him with as many${S.flags.saltmere_bows ? ', and the Saltmere crossbows are in the reeds already, complaining of the damp' : ''}. ${S.flags.ford_dug ? 'The stakes are in.' : S.flags.ford_burnt ? 'The banks are bare ash for two hundred yards.' : 'The ford is as God left it.'}`, `The council agrees that the ford must be fought. It agrees on nothing else.`],
    advice: [[`Ser Bryn Oakes`, `Hold the near bank. Let him wade to us and be shot doing it. It is dull and it works.`], [`Ser Isolde Marrin`, `Let his horse get half across, and then go through them, in the water, where they cannot turn. He will not expect it.`], [`Lord Finch`, `No king of Harrowmark has been lost in a river, Your Grace. I should not like to draft the precedent.`]],
    options: [
      { t: `We hold the bank. I stand with the centre.`, tone: 'fair', fx: { host: 3, nobles: 1 }, flags: ['plan2_hold'], out: `Ser Bryn nods once. From him it is a speech.` },
      { t: `We charge them in the water. I lead it.`, tone: 'soldierly', fx: { host: 4, nobles: -2, renown: 2, spirits: 3 }, flags: ['plan2_charge'], out: `Ser Isolde is delighted. Ser Bryn is told off to keep her alive and remarks that he was not aware it was a two-man task.` },
      { t: `Ser Bryn commands. I shall be where he puts me.`, tone: 'shrewd', fx: { host: 1, nobles: 2 }, flags: ['plan2_hold', 'plan2_bryn'], out: `"Then I'm putting you behind Ser Wat," says the captain. "He's wider than you are and a great deal less valuable."` },
    ] });
  add({ id: 'muster2', who: `No petitioners. The Host is drawn up at Stag Ford, and the court has come to it.`,
    text: [`Rowan Tuck holds the roll on a drumhead. There is mist on the Harrow and the far bank is full of black and red. Lord Finch has ridden out in a litter to see the day entered properly, and is sitting in it very upright with an inkhorn.`, `One matter only: the word to be given to the Host before it begins.`],
    advice: [[`Ser Bryn Oakes`, `Keep it short. They're cold.`]],
    options: [
      { t: `"Behind you is the barley. That is all there is to say."`, tone: 'soldierly', fx: { host: 3, commons: 1 }, out: `It goes down the line from mouth to mouth. By the left wing it has become "barley", and they shout that.` },
      { t: `"Every man here is on the roll by name. I have read it. I shall read it again tonight."`, tone: 'kind', fx: { host: 2, spirits: 2 }, out: `They do not cheer. They stand a little closer together, which Ser Bryn says is the better sign.` },
      { t: `Say nothing. Draw, and walk to the front.`, tone: 'stern', fx: { host: 2, renown: 2 }, out: `The line goes quiet. Then somebody at the back says, quite clearly, "Well, he's ours all right."` },
    ] });
