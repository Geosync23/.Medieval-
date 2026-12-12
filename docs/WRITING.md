# The writing: what there is, and where it goes

This is the stock-take asked for when the game moved onto the railroad (`docs/DESIGN.md` section 21). The owner's instruction
was to **repurpose what is written** rather than write the month again, to make **every ride matter**, and to give the player
**reasons to hate Drossen that he has seen for himself**. It has three parts: what exists and what becomes of it; the month's
rides, day by day; and what is still owed.

The code that goes with it: `hd/js/story_rides.js` (`Rides`: one ride a day, with its news, what is said on the road and the
homecoming), `hd/js/story_refit.js` (`Refit`: old threads as sittings, threads as offers, the day-after mutters) and
`tools/rides-check.js`. Numbers below were counted from the files, not estimated.

## 1. What is written, and the ruling on each

The tiers are those of section 21.2: 1 main plot, 2 court, 3 side plots, 4 family, 5 people, 6 events, 7 standing activities.
"Ambient" means it is heard without being asked for: over a head, between two people, at table.

| Body of work | Where | How much | Ruling |
| --- | --- | --- | --- |
| Court cases | `game_data.js`, `game_story.js` (`GameData.C`, `DAYS`) | 254 cases over 31 days, three to six a day; 160 options with a follow-up; 20 serials of three hearings | **Keep as is (tier 2).** The court is the one place where a card of prose is right. Twenty-four options still open a mission: under the railroad the day's ride is fixed, so those options should promise the ride ("you will see to it yourself") and no longer choose it. See section 3. |
| The reasons for missions | `GameData.MISSION_WHY` | 38 | **Superseded for the 27 scheduled rides** by `Rides` (reason, who brings it, brief). Keep the table for the spare rides and as the armoury card's fallback. |
| Set scenes | `GameData.SCENES` | 29 | **Keep (tier 1 and 4).** They are the fixed beats of the plot. `Rides` links each ride to the scenes it leads into or follows, so a homecoming does not say what a scene is about to. |
| The thirty-day story, days 8 to 30 | `game_story.js` | the fixed plot, `TOMORROW` (31), the ending | **Keep.** It is canon; the rides were fitted to it, not it to the rides. |
| Missions | `adventure.js` | 38 (the handoff says 34) | **25 scheduled** (one a day), **1 alternate** written in full (`skarn-bargain`), **12 with a ruling** in `Rides.SPARE` (table in section 2.3), **2 new ones outlined**. None deleted. |
| Personal threads | `talk_threads_house.js`, `talk_threads_town*.js` | 75 threads, 251 visits (34 household, 41 town) | **Deliver through tier 5.** 10 rewritten by hand as sittings (33 sittings); 13 left to the stories files, whose arcs already tell them; 13 household threads offered one a period by `Refit.offers`, cut into bubbles by code; 39 town threads **stay as they are**, heard by tapping the person in Underwall (the `a_town` activity is the way there). Nothing in the thread files was changed. |
| Dialogue trees | `talk_trees.js`, `talk_trees2.js` | 20 trees, 242 nodes, 409 options | **Keep as tapped talk (ambient).** A tree is what a person says when the king starts it; a sitting is what they came to say. The council's three trees (Finch, Gault, Crowe) were the source for their new arcs. Not converted wholesale: a tree has no day and no end, and a sitting needs both. |
| Exchanges between two people | `talk_between*.js` | 721 exchanges (319 castle, 402 town), 3,081 lines | **Keep as is (ambient).** This is the "everyone talks about it" the owner asked for; it already keys on days and flags. |
| Lines when tapped | `talk_lines*.js`, `talk_house*.js`, `talk_town*.js` | 2,602 lines (1,818 own, 128 pooled, 656 town) | **Keep as is (ambient).** |
| Mutterings | `talk_ambient.js` | 421, plus 42 overheard | **Keep, and added to:** 47 short lines keyed to the day after each ride (`Refit.MUTTERS`). |
| Daily events and overheard moments | `game_events.js` | 28 events, 24 moments | **Deliver through tier 6.** The stories files now stage eighteen events as dressed places; the old one-card events should yield on those days and remain on the others. **Owner of `game_events.js` to decide which cards go.** Moments stay (ambient). |
| Castle interactions | `game_life.js` | 116 | **Keep as is (tier 7 and ambient).** They are things to do, not stories. |
| Gossip, menus, seating, dinner talk | `GameData.GOSSIP` (47), `MENUS` (3), `SEATS` (8), `FILL` (12) | | **Keep.** Supper is where the day's ride is talked over: each ride's homecoming ends on a line that can be picked up at table. |
| Red-box writs | `GameData.WRITS` | 16 | **Park.** The red box is empty about eight days in thirty and the railroad has no beat for it. Its best writs could become Wilf's sittings after day 28. |
| The realm's text | `game_realm.js` | 13 works and their ledger wording | **Keep.** Not story; it shows in the town. |
| Wardrobe and Alys's morning | `wardrobe.js`, `game_life.js` | 58 garments | **Keep.** Day 1 is unchanged. |

### What was converted

`story_refit.js` adds **15 arcs and 45 sittings (324 lines)** through `Stories.add`. Every id begins `rf_`.

| Arc | Person | Sittings (opens on day) | From |
| --- | --- | --- | --- |
| `rf_hob` | Serjeant Hob Carter, with Wilf and Garrick | 8, 15, 30 | thread `hob_roll` |
| `rf_simm` | Simm Carter, with Garrick | 4, 15, 24 | thread `simm_dark` |
| `rf_hackett` | Tom Hackett, with Ambrose | 3, 9, 16, 29 | thread `hackett_debt` |
| `rf_rafe` | Rafe the groom, with Garrick | 12, 15, 27 | thread `rafe_lantern` |
| `rf_nan` | Nan Rudd | 4, 11, 19 | thread `ninth_step` |
| `rf_bess` | Bess | 5, 10, 18 | thread `bess_letter` |
| `rf_kit` | Kit, with Garrick | 13, 20, 22 | thread `kit_remounts` |
| `rf_col` | Col and Rowan Tuck | 5, 17, 29 | thread `col_herald` |
| `rf_cobbler` | Reynold Brook, with Ambrose, then Garrick | 6, 15, 20, 29 | town thread `cobbler_boots` |
| `rf_vane` | Magota Vane, with Ser Corwin and Ser Bryn | 5, 20, 27, 31 | town thread `netmaker_vane` |
| `rf_finch` | Lord Finch | 6, 16, 30 | cast bible (section 2) and his tree |
| `rf_gault` | Ser Humphrey Gault, with Garrick | 10, 23, 29 | cast bible and his tree |
| `rf_crowe` | Lady Crowe | 6, 19, 25 | cast bible and her tree |
| `rf_colley` (side plot) | Edith Colley, with Garrick | 15, 24 | court serial `survey`, `survey2`; pays off in the day-31 ride |
| `garrick` (theirs) | Hale Garrick | one more, day 29 | new: the list Ambrose left him |

A thread and its sitting are one story. `Refit.sync()` marks the thread's visit when the sitting has been played and the other
way about, so nobody is told the same thing twice.

**Hale Garrick** speaks in every one of the 26 briefed rides (brief or homecoming, usually both: he hands over the day's weapon),
in 8 of the refit sittings, and has his own mutters.

### What was parked or left

- **Left to the stories files** (their arcs tell the same people): threads `gil_clary`, `butter_war`, `pike_scullion`,
  `perrin_bottle`, `alys_lining`, `wilf_sums`, `pip_song`, `oswin_margin`, `joss_pear`, `black_horse`, `voss_wells`,
  `luke_third`, `maud_blankets`. The thread text is still heard if the person is tapped; that owner may want to mark those
  visits as heard the way `Refit.sync` does.
- **Offered as they stand, cut into bubbles by code**: `mun_coin`, `jess_letters`, `clary_paint`, `tobin_speech`, `marta_loaf`,
  `edda_basket`, `adam_wicket`, `cotter_heights`, `edd_shouts`, `garth_verse`, `hallow_complaint`, `dyer_hare`,
  `sutter_letters`. Speech inside quotation marks becomes bubbles, description becomes a line in the lower panel. It is a
  mechanical cut: good enough to be told in the world, not as good as a rewrite. Rewriting these is the next batch.
- **Town threads (39)**: unchanged, tapped in Underwall.
- **Parked**: red-box writs; the missions `league-champion` and `bandit-camp` (see 2.3).

## 2. The rides

### 2.1 The calendar, honestly

The owner counted **28 days and 24 rides**. The story in `docs/DESIGN.md` section 9 and in the code runs to **day 31**, with
the battles on **7, 14, 21 and 28**. Both are true, and they are reconciled like this:

- **Days 1 to 27 hold 24 rides** (27 days less battles 1 to 3). That is the owner's number. They carry the whole plot.
- **Day 28** is the last battle, Vane's Gate. Ambrose dies in it.
- **Days 29, 30 and 31 are an epilogue**: the morning after, the Honours, the ending. Each has a **short, quiet ride of five or
  six minutes** so that the rule "every day has an adventure" holds, but none is a fight for the kingdom: a hunt nobody needs
  to win (29), taking Maren Dowe home to the border stones (30), and a walk down to where the stone lay (31, optional). If the
  owner would rather the month ended on day 28, these three can be cut without touching the other 24; the story's ending
  would need to move up with them, which is a change to section 9.

So `Rides` holds **27 rides: 24 in the plot and 3 in the epilogue**. Target lengths run from 5 minutes (days 1 to 3) to 14
(day 27): 211 minutes of riding in the plot, 227 with the epilogue.

**Weak reasons, flagged:**

- **Day 31** (`strange-stone`) has the weakest reason of the month for the war, because it is not about the war: it is the seed
  for what comes after (section 9.6). It is marked optional.
- **Day 29** (`royal-hart`) is a rest, not a need. Its reason is the king himself: he has not eaten since the Gate.
- **Day 23** (`the-prince-and-the-boar`) and **day 16** are family rides. Day 16 still shows Drossen (the lead tag in the road);
  day 23 deliberately does not: it is the day between Fenwick and the ledger.
- **Days 1 and 2** have no Drossen in them on purpose. Day 1 is unchanged. Day 2 is Wren's fever.
- **Day 12 and day 30 want missions that do not exist yet** (2.4). Until they are built the page plays a fallback mission under
  the right brief; the fallback fits day 12 fairly well and day 30 poorly.
- **Day 5** (`tally-at-thornby`) is a hard fight for the first week and may need lightening; the reason is the strongest of
  the week, so the mission should bend, not the day.

### 2.2 Day by day

"Hate" is the thing the player sees on that ride with his own eyes. It is never cruelty for its own sake: Drossen is a
ledger that nobody can stop, and each ride shows one more page of it, closer to home each week (drovers, a ford, a village,
the nursery window, Underwall house by house).

| Day | Ride | Why today | Plot | Who brings it | Who should ride | Hate: what is seen | Length |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `orchard-boar` | Wild pigs are eating the Appleby windfalls, and Appleby's apples are the keep's cider and half the town's winter. | the king's first day up | Goodwife Annet of Appleby, by way of Ambrose | Bryn Oakes | none: a day without them | 5 min |
| 2 | `wrens-fever` | Wren has the river fever and the willow bark has not held. | family: Wren's fever | Master Reed, physician | Wat Dunmore | none: a day without them | 5 min |
| 3 | `fold-wolves` | Old Hob's fire kept the wolves off the king last night; now they are in Hob's fold. | main: the first shadow (people come home counted) | Old Hob, shepherd of Harrow Moor, who walked down with his dog | Corwin Hale (mounted) | Three drovers at Hob's fire, each with a number chalked between the shoulders, and afraid to wash it off. | 5 min |
| 4 | `ford-toll` | Skarn clansmen sit at Miller's Ford taking a sack in five. | main: the clans are driven | Wat Millward, miller at the ford | Bryn Oakes | A neat pile of flour sacks under a grey tally stick with Drossen's seal: the toll is being collected for somebody else. | 6 min |
| 5 | `tally-at-thornby` | Men in grey have counted the children of Thornby, nine miles inside Harrowmark, and have three of them by the well to go east as wards. | main: the wards of the Tally | A boy from Thornby, who ran all night; and Maren Dowe, who was a day late for her own | Isolde Marrin | Three children by the well with lead tags on cords, and a clerk reading them their numbers so they will learn them. | 6 min |
| 6 | `night-watch` | The clans are off the Greywall and mean to cross Harrow Moor under the fog and be among the farms by dark. | main: the clans come down (the eve of the East Meadow) | Ser Bryn Oakes, who would rather the other man were not the king | Bryn Oakes (mounted) | Two men in grey behind the Skarn line with whistles and a list: when a clansman hangs back, they blow. | 7 min |
| 7 | **Battle 1** | no ride: the eve-of-battle council and the field are the day | main | the council | the Host | (the field itself) | n/a |
| 8 | `wool-cart` | Eleven men were buried this morning, and Ser Humphrey has the bill. | side plot: the wool road (the old king's soldiers) | The Weavers' Guild; and Dickon Marsh, carter, who left one thing out in court | Hob Carter (mounted) | A printed Drossen form offering eight crowns a head to keep the wool road shut. The old soldiers kept it, and refused it. | 7 min |
| 9 | `tax-chest` | Yesterday has to be paid for, and a quarter's taxes went to ground in the Old Workings in Pell's stolen strongbox, with a second ledger locked in beside them. | side plot: Pell's ledger (the wards bought back) | Osbert Pell, collector of taxes; and Ser Humphrey Gault, who says unopened three times | Corwin Hale | Forty-one printed receipts in the strongbox: one child, sound, eleven crowns, paid. | 7 min |
| 10 | `saltmere-ford` | A hired Saltmere crossbow company has taken Miller's Ford in the rain. | main: Saltmere is hired | Ser Corwin Hale, who counted them | Corwin Hale | A purse of new Drossen coin and a schedule of rates, with the miller's mill listed as an obstruction. | 8 min |
| 11 | `thornby-burning` | Thornby hid its children after the king came. | main: the wards of the Tally (Thornby, second time) | The beacon at Thornby, seen from the east tower by Serjeant Hob Carter | Isolde Marrin | A serjeant reading a notice to an empty street, then lighting the thatch. A signed paper for each roof. | 8 min |
| 12 | **NEW** `burn-the-engines` (until built: `hollow-ambush`) | Six siege engines are parked hub to hub in Hart's Hollow on Saltmere wagons, two days from the walls at an ox's pace. | main: the engines | Ser Corwin Hale, who followed the ruts, and has for once no remark | Corwin Hale | The engineer's drawing of Harrow Keep, with one window marked by a small cross and the word nursery. | 10 min |
| 13 | `quarry-brands` | The League has runaways penned in Greywall Quarry, on Harrowmark's ground, and an iron in the brazier. | main: the brand | A stonecutter's wife, at the postern gate; and Lady Crowe, who knows rather exactly how hot they heat it | Bryn Oakes | A man in an apron measuring a girl's hand with a little rule, with the iron heating behind him. | 9 min |
| 14 | **Battle 2** | no ride: the eve-of-battle council and the field are the day | main | the council | the Host | (the field itself) | n/a |
| 15 | `thanes-hunt` | To march on Fenwick the Host must pass under the Greywall, and Brannoc holds the passes. | main: the clans (the passes for the march) | Thane Brannoc, by custom; and Lord Finch, who says the custom is older than the border | Corwin Hale (mounted) | A letter from a boy of nine, in a clerk's hand, signed with a number. | 8 min |
| 16 | `princes-first-ride` | Tam is eleven, and one day the Host will be his. | family: Tam (and what he finds in the road) | Prince Tam, at breakfast, at length; and the Queen, who gave leave, on conditions | Wat Dunmore (mounted) | A child's lead tag in the road, a number on a cord, picked up by the Prince. | 8 min |
| 17 | `fen-column` | Border families are walking west along the fen causeway with what they can carry, and a League patrol stands across the dyke to turn them round. | main: the Fen March (those who chose Harrowmark) | The warden of the eastern fens, by a rider on a spent horse | Isolde Marrin (mounted) | A grey officer on the dyke reading children's names from a list, and each family stopping as its own is read. | 10 min |
| 18 | `cold-beacon` | When the Host marches on Fenwick the keep is left with forty men, the Queen and three children. | main: the march (the keep left with forty men) | Ser Bryn Oakes, captain of the guard | Bryn Oakes | A survey of Underwall with every house numbered, and beside each the number of children under twelve. The keep: three. | 10 min |
| 19 | `granary` | The whole vale's harvest is in the barn at Appleby, and the Host's bread for the march on Fenwick with it. | main: the granaries (bread for the march) | Goodwife Annet of Appleby, on a plough horse, by lantern | Wat Dunmore | A printed notice nailed to the barn door, with Appleby written into the blank, and a satchel of thirty more. | 10 min |
| 20 | `back-to-back` | Ser Isolde asked for the van and rode out alone after a grey patrol that was pacing the road to Fenwick. | main: the road to Fenwick (Ser Isolde's week) | Dunstan Reeve: her mare came home alone, with a cut rein | Bryn Oakes | Orders for the Tally House: if Harrowmark approaches, move the wards east in lots of twenty, youngest first, as the most portable. | 11 min |
| 21 | **Battle 3** | no ride: the eve-of-battle council and the field are the day | main | the council | the Host | (the field itself) | n/a |
| 22 | `snow-on-greywall` | The thane's sons came out of the Tally House yesterday, and the king promised to bring them up the hill himself. | main: the clans (a promise kept) | Ruari and Con, out of the third cart; and the drovers of the Rest | Corwin Hale (mounted) | A map of Harrowmark with every village's name replaced by a number. Underwall is one. | 11 min |
| 23 | `the-prince-and-the-boar` | There is a boar in Hart's Hollow that has put two foresters up a tree, and the carts from Fenwick come home by that road. | family: Tam (what the sword is for) | Prince Tam, who did not ask at length. That is how the king knew | Wat Dunmore | none: a day without them | 9 min |
| 24 | `tally-ledger` | Four hundred and eleven children came out of the house at Fenwick; the roll on its wall ran to six hundred and seventeen. | side plot: Pell's ledger (every ward by name) | Osbert Pell, collector of taxes, of all people | Bryn Oakes | The sending ledger: two hundred and six names, and eleven lines that say only written off. | 12 min |
| 25 | `wards-road` | The ledger says four wards go east by the fen causeway this morning, on foot, roped together for their safety. | main: the wards (the rope) | The ledger: Osbert Pell found today's date in it | Isolde Marrin (mounted) | Four children roped at the wrist, and a warder checking the knots against a drawing. | 12 min |
| 26 | `thornby-stands` | While King Osric sits in the solar under a flag of truce, the League marches on Thornby a third time, in strength, to make an example. | main: the machine nobody can stop (Thornby, third time) | The boy from Thornby, again; his father says they would be glad of the king, if he is passing | Bryn Oakes | An order to burn Thornby, dated a month ago, that nobody in Drossen has the power to cancel. | 13 min |
| 27 | `holt-at-the-ford` | The Host marches for Vane's Gate at first light, and it crosses the Harrow at Miller's Ford or it does not cross. | main: the road to Vane's Gate | The council, standing: Ser Bryn has the map | Bryn Oakes | Signed orders for Underwall: second day, households counted; third day, wards selected. | 14 min |
| 28 | **Battle 4** | no ride: the eve-of-battle council and the field are the day | main | the council | the Host | (the field itself) | n/a |
| 29 | `royal-hart` | Nobody in the keep has eaten properly since the Gate, and the king has been looking at an empty chair all morning. | epilogue: the morning after | Mistress Brask and the cooks; and the page he ruled before he went | Bryn Oakes (mounted) | none: a day without them | 5 min |
| 30 | **NEW** `wards-home` (until built: `wool-cart`) | The Honours are at dusk. | epilogue: the wards go home (Maren Dowe) | Maren Dowe, who has asked for nothing but to be heard, and asks one thing now | Isolde Marrin (mounted) | A clerk of the Tally still at his desk by the border stones, alone, asking how the children should be entered. | 6 min |
| 31 | `strange-stone` (optional) | Today is all endings. | seed for what comes after (section 9.6) | Brother Tam Oswin, librarian, who does not know where to write it | Bryn Oakes | A hollow in the rock the size of a loaf, and warm. Iron leans toward it. | 5 min |

Each ride in `Rides` also has: the news in six lines or so, spoken by the people it concerns (the **brief**); two to four lines
for the road, said only by those who ride (`Rides.onTheWay`); a homecoming for a ride won, one for a ride lost, lines for other
knights who rode, and one choice of manner (the **debrief**); the weapon Garrick hands over that day (bow 3, hammer 4, momentum 6,
hook 8, fire pots 10, drum 12, leap maul 15, horde 17, the launcher 19, lodestone 24, following `Squad`'s schedule); who is
suggested for the party; whether it is mounted; and its links to arcs, scenes and flags. In all, **669 lines**.

### 2.3 Missions without a day

| `matter-of-honour` | event | The duel with Ser Lambert Vane is the centre of the day-10 tourney in a free period (story_events.js), not a ride: Garrick shouts from the rail. |
| `league-champion` | park | Drossen settling a border by champion contradicts the machine nobody can stop (day 26). Kept for a later reign, or as a set piece at court. |
| `survey-party` | plot | Side plot: the survey party. Edith Colley asks a word in the cloister (story_refit.js, rf_colley). The ride may be offered in that free period as the appointment's end; day 31 pays it off. |
| `bandit-camp` | park | The first build's wool road. The side plot is now ridden as wool-cart on day 8 (the old soldiers are met, not cleared out), so a mission that kills them is parked. |
| `skarn-bargain` | alt | Hill-law is written in full (Rides.alt): brief, way and homecoming. It gave its day to the wool road, whose plot needs the Hollow ridden in week two. Use it if court promises it, or in place of day 6 or 8 on a later reign. |
| `grey-pack` | activity | A hunt: the drovers' wolves. Standing activity (tier 7). |
| `shrine-boar` | activity | A hunt: the Pig of Saint Orrin's, for Father Anselm. Standing activity. |
| `deep-wolves` | activity | A hunt: the charcoal burners' dogs in the Workings. Standing activity. |
| `bear-at-mill` | activity | A hunt: the miller's new tenant. Standing activity; Wat Millward has by then had a hard month. |
| `foragers` | spare | A Receipt for Hay: the best joke about cold order. Alternate for day 19 if the granary is to be saved for a retry; otherwise a standing ride in week three. |
| `millers-daughter` | plot | Side plot: the miller who would like to be liked (thread miller_liked). A standing ride once Hob Tanner has asked. |
| `seized-grain` | spare | What the Workings hold: could become a second half of day 24 (the ledger) if that ride wants to be longer; otherwise a standing ride in week four. |
| `hollow-ambush` | fallback | Stands in for burn-the-engines until that is built. Its unsigned letter in a good hand (a chapel account) is a clue for the betrayal and should move into the day-12 debrief or a sitting. |

### 2.4 New missions wanted

Both are outlined in full in `hd/js/story_rides.js` (the `outline` of the day-12 and day-30 rides: zone, objective, stretches,
enemies, captain, set pieces, what success and failure mean). `Rides.NEW` lists them.

- **`burn-the-engines`, day 12, "Two of six".** Hart's Hollow at dusk. Six stone-throwers on Saltmere wagons; burn two with the
  fire pots, take the range table from the engineer's tent, get out by the stream. The range table has the nursery window
  marked, which only somebody inside the walls could know: this is the first hard clue to the betrayal. Until it is built the
  page plays `hollow-ambush`.
- **`wards-home`, day 30, "As far as the stones".** The east road, mounted, no fight worth the name: Maren Dowe's cart, the
  border stones where the Treaty of the Reeds lapsed, the last clerk of the Tally still at his desk asking how the children
  should be entered. Until it is built the page plays `wool-cart`, which is the wrong mood.

## 3. What is still owed

1. **One table of rides.** `game_phase.js` and `game_stories.js` each carry their own day-to-mission table and all three differ.
   `Rides.missionFor(day)` should be the one source; until then `Rides` writes the day's mission into `Game.S.phase.mission`
   as each morning phase begins.
2. **Court options that open a mission** (24 of them) should promise today's ride, not pick another.
3. **Longer missions.** From week three the rides are meant to last ten to fifteen minutes. Each ride lists the stretches that
   would get it there (`stretches`); the missions in `adventure.js` are mostly one fight long.
4. **The party.** The knight a ride is written around (`Rides.lead(day)`) should be fixed in the party; if he or she does not
   ride, the lines are given to whoever did.
5. **The second batch of rewrites**: the thirteen household threads now cut by code, then the best of the town threads as
   sittings in Underwall.
6. **Capacity.** With these there are 27 arcs of people and room for one or two such sittings in a free period. Taking every
   story offered, 37 of the 45 refit sittings come up in a month; the rest are passed over, as the format intends.
