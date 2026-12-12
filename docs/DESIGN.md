# The Soldier King — game design document

Working title for the "king simulator". This document turns the owner's brief into one plan: the
canon, the three phases, every system, the thirty-day story, and the order in which we build it.
`CLAUDE.md` remains the handoff for code conventions; this file is the design.

Status words used below: **BUILT** (exists and runs), **SLICE** (a first playable version is being
built now), **PLANNED** (designed here, not started).

---

## 1. The game in one paragraph

You are Edric III, a soldier who never expected the crown, ruling the small kingdom of Harrowmark
from Harrow Keep for thirty days. Every morning you hold court and make decisions nobody thanks you
for. The rest of the day is yours: you live in a fully staffed, fully simulated castle (eat, bathe,
sleep, train, dine with everyone you employ), walk down into the town of Underwall to see what your
decisions did to people, and ride out with your knights, or alone, to deal with trouble personally.
Harrowmark has kept its own peace for forty years. To the east the great kingdom of Drossen is
binding its neighbours into a "League of Order" by debt, by threat and by keeping their children,
and once a week the story comes to a head in a massed battle that you fight in yourself: twice at
your own wall, then over the border to fetch the children home, then at the gate of Drossen.
Three phases, one loop: **rule, live, fight**.

### Pillars

1. **You are served, and you are responsible.** A life sim where you never cook your own dinner, but
   forty people's days are built around yours, and two hundred more live with your decisions.
2. **Decisions echo.** Nothing at court is a one-off. Petitioners come back. The town remembers.
3. **The king fights with his hands.** No auto-hit. The twelve physical weapons are the verbs of both
   the adventures and the battles.
4. **A place that is really there.** One Euclidean castle, one town at its gate, named people with
   beds and routines. If someone is at dinner, their bed is empty.
5. **Thirty days, then an ending.** A complete arc that we pad with content later, not an endless sandbox.

### One story

The thirty-one days are **one fixed story**. The same things happen on the same days to every player;
the same people live and die; there is one ending. What the player chooses is **how the king speaks
and carries himself**: dialogue options (stern, fair, kind, shrewd, soldierly, wry) that change the
replies, the tone people take with him, small movements of the meters, and what is remembered and
quoted back at the end. Small self-contained matters (the goose, the weir, butter) may still be ruled
one way or another, as the life-sim layer; they never alter the plot. A lost battle is fought again.

### Voice

A regal storybook, told straight. The story stands on the edge of fairy tale and never steps over:
there is no magic, but there are old stories, omens half believed, and a white stag that nobody can
prove they saw. The grand register is kept for the places that earn it, the opening, the eves, the
battles and the epilogue ("There was a kingdom of wool and barley and bad roads, that had kept its
own peace for forty years and was proud of it"). Everywhere else the people are simply human.

- **Edric** is humble, plain-spoken, tired, and kind when he can afford to be. He is respected and
  he is never a fool or an oaf. "Sits a throne like a man waiting for a horse" is how the court saw
  him in his first month; it is a view he outgrows, and the household and the town should be seen
  to warm to him as the days go by.
- **Humour** is dry and affectionate, about one card in three: heralds announcing a goose with full
  ceremony, a steward and a cook at war over butter. It is delivered with complete sincerity and it
  never undercuts a moment that matters.
- **Weight without punchlines** for: the wards (a mother's two children, the thane's sons, the fear
  for the baby in the nursery), the widow's son, the end of Lord Finch's forty years of peace, the
  prince's first ride, a death among the named if the player's choices earn it, and the homecoming.
- **Hope is the keynote.** The story earns its war, and it is fought to bring children home.
- **Drossen is hateful through cold order, not cruelty for its own sake.** Nobody there enjoys it.
  Everything is counted, numbered, entered and filed: grey paper against Harrowmark's colour and
  song. The worst things are said politely, in the passive voice, as "administrative corrections".

Rules of thumb for writers: short sentences; concrete nouns (geese, weirs, salt, boots); titles and
ceremony taken seriously by everyone; one joke per card at most and none on a card where someone has
died or a child is in danger; nobody says anything modern; let the last line of a card be quiet.

### Realism

Realistic medieval for the whole thirty days: bandits, wolves, weather, taxes, rival kings. No magic,
no monsters. The later twist (the true enemy is magical, the king gains a magic weapon) is **seeded
only**: three or four things in the last ten days that do not quite add up (section 9.6).

---

## 2. Canon

### The realm

| | |
| --- | --- |
| Kingdom | **Harrowmark**: small, hilly, wool and barley, good soldiers, bad roads. It has kept its own peace for forty years |
| Castle | **Harrow Keep** (castle layout 3: great tower, north range, west range, barracks, chapel, bath house, court, lower bailey, garden terrace) |
| Town | **Underwall**, grown up against the east wall; about 150 people |
| The army | **The Royal Host**, quartered at Camp Hollin, a day's march away: about seven hundred. Its soldiers are their own people, not townsfolk, so battles never empty the town |
| The river | The **Harrow**, running south past the mill and the weir to Harrowmouth and the sea |

### The king

**Edric III, "the Soldier King."** Second son. Harrowmark fought nobody for forty years, so he
learned his trade abroad: twenty years a captain in other kings' wars, and good at it. His elder
brother, King Aldwin, was killed last autumn by a boar he had been told not to annoy. Edric has been
king for six months. In the first week the court still says he sits a throne like a man waiting for
a horse; he is in fact a careful, tired, decent man who has seen what war costs and would rather not
spend it. The town liked him first. The household comes round. By the end they are his.

**Where the game opens.** For the fortnight before day 1 the king has been in bed with the river
fever (the same sweating fever that takes Wren on the night of day 1: Master Reed says so at her
bedside). Day 1 is his first day on his feet, which is why the household has arranged a gentle day
for him, why Ambrose keeps the list, and why everybody is so pleased to see him upright.

### The household (named staff; everyone has a bed and a routine, section 5)

Family and court:

| Name | Role | Note |
| --- | --- | --- |
| Queen Elinor | The queen, about thirty | Born in Aurenne, niece of Queen Maud. The sharpest advisor he has, and the only one who is not paid. Her arc: her aunt's army has a price, and the price is a daughter |
| Prince Tam, eleven | The heir | Wants a sword. Follows Ser Wat like a shadow. Rides out for the first time in week three (missions `princes-first-ride`, `the-prince-and-the-boar`); the queen has views |
| Princess Wren, nine | | Reads everything, including treaties, and corrects them. Queen Maud asks to **foster** her at the court of Aurenne from her tenth birthday (flags `match_*`); Wren writes her own terms |
| Princess Ada, ten months | The baby | In the nursery with Dame Ottilie. Teething, usually at the worst moment. The hostage Drossen would most like to have, which is what the man in the third cell came for |
| **Ambrose Thistlewood** ("Brose") | The King's Chamberlain | Edric's quartermaster through twenty years of soldiering: the man who found the boots, the bread and the joke. About fifty, round-shouldered, ink on his cuffs, forty-one keys, a ledger. At the king's shoulder from the first card; teaches the game; godfather in all but name to the children. Dies on day 28 holding the standard. See the cast bible |
| Lord Aldous Finch | Chancellor | Presents the petitions. Forty years in office under three kings, and the forty years' peace is his life's work. Argues for peace sincerely and well. His arc: the peace ends on his watch; he comes round, or resigns |
| Ser Humphrey Gault | Treasurer | Says no. Knows the cost of everything. His arc: he finds out what forty-one ransomed children are worth to him, and endows Gault's House |
| Lady Sabine Crowe | Keeper of the Seal | Letters, envoys and what people say when they think no one listens. Always gloved. Her arc (day 18): she was ward Number 212 of the first Tally House, and reads Drossen's cipher because she was taught to write it |
| Father Anselm | Chaplain | Kind, vague, surprisingly well informed |
| Master Lorcan Reed | Physician | Prescribes rest, broth and not doing that again |
| Rowan Tuck | Herald | Announces everything, including dinner |
| Pip | The fool | The only person allowed to tell the king the truth, and overuses it |

The household knights (adventure companions, battle captains):

| Name | Note |
| --- | --- |
| Ser Bryn Oakes | Captain of the guard. Served with Edric for twenty years abroad. Disapproves of everything. Teaches the weapons. Week four is his: he asks for the post of danger at Vane's Gate, and can fall there (flag `bryn_fell`) only if the king gives it to him and then sends the line at Osric himself. Master Reed warns of it; holding him in reserve or choosing another plan saves him |
| Ser Isolde Marrin | Twenty-three, brilliant, reckless. Born in Fenwick; her mother went back to keep the house and was in it when the March fell. Week three is hers: the march on Fenwick goes down her own street |
| Ser Wat Dunmore, "the Wall" | Enormous, carries the shield, takes everything literally, adored by Prince Tam. Week one is his: he carries a wounded Skarn boy off the field and will not be told it was irregular |
| Ser Corwin Hale | Bowman. Sardonic. Keeps count. Fostered a winter in the Skarn hills. Week two is his: he finds the siege engines, and for once has no remark |

What each knight says, week by week and by what the king did, is in `GameData.KNIGHTS` (read by the
adventure page).

Service (the people who make the king's day happen):

| Name | Role | Bed |
| --- | --- | --- |
| Master Godwin Pike | Steward: runs the household, feuds with the cook | Steward's room, N0 |
| Mistress Hilde Brask | Head cook: three kings fed, none poisoned, as she says | Kitchen loft, W0 |
| Tobin, Marta, Jess | Under-cooks and scullions | Servants' dormitory, N0 |
| Old Perrin | Cellarer and butler: wine, ale, keys | Undercroft, W-1 |
| Alys Fenn | The king's body servant: dressing, the bath, the bed | Antechamber, N2 |
| Dame Ottilie | The queen's lady and the children's governess | Nursery, N2 |
| Nan Rudd, Bess, Clary | Chambermaids and laundresses | Servants' dormitory, N0 |
| Wilf, Col | Pages: carry messages, carry dishes, carry tales | Servants' dormitory, N0 |
| Brother Tam Oswin | Librarian and scribe | Scriptorium, N1 |
| Joss Harrow | Head gardener (and two under-gardeners, Edda and Mun) | Garden lodge |
| Hale Garrick | Blacksmith and armourer of the keep; keeps the weapon rack in the training room | Smithy loft, bailey |
| Dunstan Reeve | Stable master (and grooms Kit and Rafe) | Stable loft, bailey |
| Greta Voss | Bath-house keeper | Bath house, RC0 |
| Serjeant Hob Carter | Serjeant of the garrison | Barracks, BK0 |
| Twelve men-at-arms | Garrison: gate, walls, tower, cells, on three watches | Barracks dormitory, BK0 |
| Maud Kettle | Gaoler | Guard post, W-1 |
| Two brothers of the chapel | Sing the hours, tend the tomb | Vestry, CH0 |

About 48 people. The existing castle areas already place roughly this many anonymous figures; the
life sim replaces them with this roster.

### Cast bible

For each: what they **want**, their **wound**, their **voice**, a **secret or contradiction**, and
**where the month leaves them**. Lines are in `game_data.js` (`AMBROSE`, `KNIGHTS`, `WHO`) and the cases.

**Ambrose Thistlewood.** *Wants* everything counted and everyone fed, and Edric happy, in that
order of admission. *Wound:* Harkness, where he kept three hundred men alive eleven days by lying
about the count; he has never forgiven himself the lie. *Voice:* dry, exact, warm; inventories and
confessions ("I have been wrong before. The mule at Harkness, you will recall."; "Edric. Eat
something."). *Contradiction:* insists he is not brave and has "only ever been where you were".
*Arc:* week 1 he shows Edric his own house and packs the saddlebag for Wren's fever; week 2 he
teaches Tam to count a supply train, keeps a cipher with Wren, and finds a sum that will not close
(chapel candles); week 3 he will not be left behind and brings the leak to the king, with himself on
the list; week 4 he exposes a friend and is sorry to be right, asks Osric the one question Osric
cannot enter, and on the last night hands over his duties "in case of a wagon". *Day 28:* the
standard-bearer falls; he catches the staff; it never touches the ground. "Enter the standard as
returned. One, in good order. It is a good house, Edric. Go home to it." *After:* his chair, his keys,
his ledger with tomorrow's page already ruled; Wilf inherits the office; the eulogy; his last entry,
in cipher, read by Wren.

| Who | Want | Wound | Voice | Secret or contradiction | By day 31 |
| --- | --- | --- | --- | --- | --- |
| **Queen Elinor** | Her family whole, and a husband who eats | Sent from Aurenne at eighteen to marry a second son nobody wanted | Quick, exact, never raises her voice ("I have read your letters. Two want money.") | The sharpest politician in the keep, and the only unpaid one | Stands at his shoulder in Ambrose's place: "not as funny. Righter." |
| **Prince Tam, 11** | A sword; to be his father | His uncle died of a boar; he thinks only he is afraid | Lists of reasons; then, when it matters, very few words | Learns the sword is for standing watch, not fighting | Counts the stores "A.T. method"; calls his father sir, once |
| **Princess Wren, 9** | To be right, and to be listened to | The fever of day 2; she learned that she could frighten them | Corrects the grace and the Treaty of the Reeds | Keeps a cipher with Brose; it finds the traitor | Negotiates her own fostering; reads his last entry aloud |
| **Princess Ada, 10 months** | The man with the keys | None yet; she is what Drossen came for | "Bo" | Her first word is his name | Looks round the hall for him on day 29 |
| **Alys Fenn** | Her king presentable | Lost the argument with nobody: she wakes and dresses him | Says the hour, the weather, and nothing else | Has mended the good cloak twelve times and never asked | Brings the plain coat on day 29 without being told |
| **Lord Finch** | The forty years' peace, intact | It ends on his watch | Precedent; long sentences; a crooked chain | Offers his seal hoping it will be refused | Makes a precedent: a servant's name above a battle |
| **Ser Humphrey Gault** | A column that balances | Has said no for so long he cannot say yes | "I ask that both halves of that sentence be recorded" | Endows Gault's House; pensions Ambrose's sister from his own column | Carries the Great Tally out himself |
| **Lady Crowe** | Never to be owned again | Ward Number 212; the brand under the glove | Half of what she knows, in flat sentences | The court suspects her; she is the loyal one | Writes Drossen's cipher against it; leaves the glove off |
| **Father Anselm** | His sister's child, Lise, number 1,140 | "I was only ever kind, and it was not enough" | Vague, gentle, remembers every name | **The betrayal**: the chapel hymn board carried cipher to Drossen in exchange for her letters; he told them which window was the nursery | Found by Wren and Ambrose (day 24); keeps the chapel, sets the board as Crowe dictates; Lise is asked for by name |
| **Master Reed** | Patients who obey | Cannot promise a king his child | "Rest, broth, and not doing that again" | Is argued with about wells by the bath-keeper, and starts boiling his own water | Buttons his coat with unsteady hands when the fever breaks |
| **Ser Bryn Oakes** | Edric alive | Twenty years behind him, never in front | Disapproval as attention | Checks the axle of Ambrose's wagon himself | Lives. Pays for the fourth word on the stone |
| **Ser Isolde Marrin** | Fenwick; her mother | Left at nine; her mother went back | Fast, bright, careless of herself | Reckless because she thinks she owes a debt | Takes Varrow's sword; her mother is by the keep fire |
| **Ser Wat Dunmore** | To do what was said | Thinks slowly and knows it | Entirely literal | The gentlest man in the Host; the knight for a child's errand | Has a Skarn squire who sings to the shield |
| **Ser Corwin Hale** | To stop counting | Keeps a tally of the men he has shot | Jokes, until the engines | Fostered in the Skarn hills | "I have lost my place. Do not make a thing of it." |
| **Mistress Brask** (cook) | Butter; her king fed | Three kings, and none of them stayed for pudding | Loud | Adores the steward's enemy status | Lays Ambrose's place at dinner and dares anyone |
| **Master Pike** (steward) | Economy | Was passed over for Chamberlain | "Quite so, Your Grace" | Lights every east window on day 28, against his own orders | Keeps the forty-first key on the ring |
| **Wilf** (page) | Not to be noticed | Can add, and is ashamed of it | Whispers | Ambrose left him 140 pages of what to say | Clerk of the Chamberlain's office; rules tomorrow's page |
| **Pip** (fool) | To be allowed the truth | Overdoes it | "Nuncle" | Makes no jest from the long eve until after4 | "He would have said to eat first" |
| **Maud Kettle** (gaoler) | An orderly gaol | Feels sorry for all of it at once | Blunt | Lends blankets that are not entered | Keeps the third cell empty |
| **Dame Ottilie** (governess) | The nursery book correct | None she will own to | Depositions | Witnessed "Bo" | Enters a feast day when Ada sleeps through the bells |
| **Greta Voss** (bath-keeper) | Hot water, and to be believed about wells | Twenty years unasked | A general asking for cavalry | Right about the fever | Has a register kept in her name |
| **Hale Garrick** (smith), **Joss Harrow** (gardener), **Serjeant Carter** | Their work | | Few words | The smith is given a branding iron and asked to make something useful of it | Named on the household roll |
| **Maren Dowe** (weaver of Fenwick) | Tib and Annot, numbers 2,208 and 2,209 | Counted | Asks for nothing but to be heard | At the gate every dawn from day 4 | Day 23 |
| **Agnes Thorne** (widow) | Her son out of the Host | Stands silent in court every morning | Rehearsed for three weeks | | Day 26, and the epilogue |
| **Osbert Pell** (tax collector) | A ledger that is right | Hated for being good at it | Small exact sums | Bought forty-one children out of the Tally with the king's taxes | Writes the wards' names on cards, large |
| **Hob Tanner, Ned Crumb, Odile Farrow, Dickon Marsh, Old Hob, Joan Crumb** | Mill, oven, market, road, moor | | The town's chorus | The town asks its king to dinner | The hart over the market hall looks like the goose |
| **King Osric Vane** | Nothing ever uncounted again | The Hungry Year: he buried two brothers at nine; there was grain, in barns nobody had listed | A lecture he still believes; a kind face | He did not send the man with the knife: the thing he built now acts on its own | Day 26 at Harrow Keep: takes a crust from a baby. Day 29: a prisoner, given a chair |
| **Marshal Varrow** | An order done with the least harm | His mother died "of being nobody's concern" | Professional courtesy; tells Finch the truth | Teaches Ambrose's loading tables | Day 16 audience; taken at Fenwick by Isolde; says the names of Drossen's dead |
| **Ser Casimir Vey** (envoy) | To finish the form | A nephew he sent to the nursery wing | Clauses | Looks at the floor on day 17; tells of the Great Tally on day 26 | Cannot go home |
| **Thane Brannoc**, Dervla | Ruari and Con | Walked down a hill alone under a green branch | Ten lines, no titles | Hunts with the king to weigh him | His sons at home; the standard returned |
| **Duchess Ilse**, Master Kemp | To be on the right side of the ledger | Took six hundred crowns and a stone fell under a nursery | Sea-boots under a good gown; "I never deal in cheap goods" | Forty wards in her own house at Saltmere, eating her out of it | Leaves the League for "nothing", in writing |
| **Queen Maud** | To die at peace with everybody | Two husbands and a son buried | Grand, deaf on the right when it suits | Came herself with forty lances "as luggage" to meet a child of nine | Late, and magnificent |
| **Duke Rennick** | To live with what he did | Hanged two aldermen to order | A faded tabard | | In the front rank at the gate |

### The neighbours

| Realm | Ruler | Character | What they want |
| --- | --- | --- | --- |
| **Drossen** (east, black and red over grey) | King Osric Vane | The one great power, and the one hateful one. Everything in it is counted. It has taken the Vale March and the Fen March in three years and is building the **League of Order** out of its smaller neighbours | Harrowmark inside the League: its children on the Tally and its roads on the survey |
| **Aurenne** (west, blue and gold) | Queen Maud, seventy-one | Old, rich, proud. The queen's aunt. Outside the League and courted by it. Will help, eventually, at a price, after being asked properly | Deference, the wool staple, and Princess Wren fostered at her court |
| **Saltmere** (south, sea-green) | Duchess Ilse; her factor Master Joris Kemp | A merchant duchy with a navy and a ledger. **Paid** into the League in week two (six hundred crowns): her hired companies carry Drossen's engines to Harrow Keep | Money, and to back the winner. Can be out-bid or shamed |
| **The Skarn clans** (northern hills, undyed wool) | Thane Brannoc; Dervla speaks for him | Herders and raiders. Hold the Greywall passes. **Coerced** into the League in week one: Drossen holds the thane's sons Ruari (14) and Con (9) as wards | Their sons. Then grazing, salt and plain speech |
| **The Vale March** (south-east) | Duke Rennick, a puppet | Taken three years ago. Its levies are marched against Harrowmark in week three and would rather not be | To be left alone; given a reason, to change sides |
| **The Fen March** (east) | none; the Tally House at Fenwick | Under Harrowmark's protection by the Treaty of the Reeds, which the old king let lapse. Where the wards are kept | To be remembered |

**What Drossen does**, so that the player hates it from the first day and by what is seen at court,
not by being told:

- **The wards of the Tally.** In every town it takes, the children are counted, numbered and taken
  into a Tally House "for their education and the good conduct of their parents". They are well fed
  and never beaten. They are hostages, and their numbers are longer than their names.
- **The brand.** Those who run are marked on the back of the right hand, three strokes and a bar,
  so that any clerk may return "mislaid property".
- Granaries burned "to prevent hoarding"; debtors' labour sold to the mines; aldermen hanged as
  "administrative corrections".

Faces of the enemy: the **Envoy**, Ser Casimir Vey, all courtesy and clauses; **Marshal Kell
Varrow**, precise, and exactly as hard as the plan requires; and, only at the end, **Osric Vane**,
who believes every word of it. The final field is **Vane's Gate**, where the Great Tally, the master
register of every ward, is kept behind a grey lintel.

---

## 3. Time

- A game is **30 days**. A waking day runs **06:00 to 22:00, sixteen game hours, in 30 real minutes**:
  one game hour is 112.5 seconds, one game minute just under two seconds. The whole game is about
  fifteen hours.
- Sleep is skipped: going to bed ends the day, shows the day's summary, and saves.
- The clock **pauses** on every card (petition, decision, dialogue, menu), in court, at the map
  table, and during missions and battles. Court, a mission and a battle each consume a fixed block of
  game time when they end (court: until 11:00; a mission: four hours; a battle: the whole afternoon).
  The player is never rushed while reading.
- Light follows the clock: day until 17:00, dusk until 20:00, night after. (The engine re-bakes the
  area at each change; three re-bakes a day.)
- The week has seven days. **Day 7, 14, 21 and 28 are battle days.** Day 6, 13, 20 and 27 are eves:
  the war council, the feast, the long night.

### The shape of a day

| Time | Block | Must? | What happens |
| --- | --- | --- | --- |
| 06:00 | **Rising** | | Wake in the royal bedchamber. Alys has the day's clothes; the bath can be drawn now or tonight |
| 06:30 | Breakfast | eat twice a day | In the privy gallery with the family (quiet, a family beat) or in the great hall with the household (gossip) |
| 08:00 | **Court** | **yes** | Throne room. Three to five petitions, one messenger. Ends at 11:00 whatever the real time taken |
| 11:00 | The red box | **yes** | Three short writs to sign or refuse. Can be done anywhere: a page follows you with the box until it is done |
| 11:00–13:00 | Free | | Council and map table, training, the town, the family, the garden |
| 13:00 | Midday meal | | Light: bread and cold meat wherever you are, if a page can find you |
| 13:00–18:00 | **Free / adventure** | | Ride out on a mission (takes four hours) or live in the castle and town. Scheduled events land here |
| 18:30 | **The great dinner** | strongly advised | Everyone meets in the great hall. Choose the menu, choose who sits beside you. Story beats happen here |
| 20:00–22:00 | Evening | bathe every other day | Games hall, bath house, chapel, the walls at night, the children's bedtime |
| 22:00 | Bed | **yes** | Summary of the day, autosave. Staying up past 22:00 is possible until midnight and costs tomorrow's Rest |

Daily musts, in the game's own words: **hold court, sign the box, eat, sleep; and for all our sakes,
Your Grace, bathe.** Everything else is the player's choice, which is the point.

---

## 4. Phase one: the king's life

### 4.1 Needs

Four needs, each 0–100, shown as small bars. Everything about meeting them is *kingly and
supported*: the king never does the work, he chooses, and someone named does it.

| Need | Falls | Met by | If neglected |
| --- | --- | --- | --- |
| **Hunger** | Empty by evening if no meal | Breakfast (+35), midday (+25), great dinner (+60, more with a good menu) | Below 25: short-tempered. The patient option on petitions is greyed out. Slower in combat |
| **Rest** | Through the day; faster in missions and battles | Sleep (to 100 if in bed by 22:00, 80 by midnight), a nap in the chamber (+20, one hour) | Below 25: the king misses things. Some petition details are hidden. Stamina halves |
| **Cleanliness** | Over about two days; at once after a mission or battle | The bath house (Greta draws it, 45 minutes), or a tub in the chamber (Alys, faster, less effective) | Below 25: nobles' approval ticks down, people in town comment, the queen comments first |
| **Spirits** | Slowly; sharply after hard decisions and losses | Time with the family, the games hall, music at dinner, training, a walk on the walls, chapel, winning | Below 25: grim options only at court. Above 75: an extra, generous or witty option appears |

Needs are deliberately gentle. They exist to give the day a rhythm and to make the staff matter, not
to punish. A king who does everything right spends perhaps a fifth of the day on them.

### 4.2 Meals and the great dinner

The kitchen works for a living: Hilde plans from what is in the stores (the **Granary** resource and
what the town market is selling), her cooks prepare through the afternoon, pages carry the dishes
up, and the household assembles by rank.

- **Choosing the menu.** Before dinner (a page finds you at about 17:00, or you visit the kitchen),
  Hilde offers three menus built from stock: plain (cheap, +Hunger), good (+Hunger, +Spirits,
  household pleased), feast (costly, large bonuses, reserved for guests and eves of battle unless you
  enjoy Gault's face). Shortages show here first: after a bad decision about grain the choices get
  worse, and Hilde says why.
- **The seating.** The high table has the king, the queen and two places. Who you seat there is a
  choice: it raises that person's regard, it is how you hear their storyline, and others notice.
  Seating an envoy is diplomacy. Seating the fool beside the treasurer is entertainment.
- **The dinner itself** runs about three real minutes: the hall fills, dishes arrive, two or three
  short exchanges fire (story beats, gossip that reveals the truth behind a petition you ruled on,
  staff feuds), then music. The king can leave at any time; leaving early is noted.
- Staff eat too: the lower tables at the great dinner, and their own hall on N0 for breakfast.

### 4.3 Court (every morning, the core of phase one)

**Built (staged):** court is now played in the hall itself (`hd/js/game_court.js`): the hall fills from 07:30, the king
may wait for eight on the throne, each party walks to the bar and speaks in a lower panel, advisers answer from their
places, and there are three views (Hall, Close, Inset). The card version below is kept as the fallback (`COURT_PLAIN`).

**Where:** the throne room (W1). The king sits (new: he can sit on the throne). Lord Finch stands at
his right with the roll, Rowan Tuck announces, guards at the door, petitioners queue down the hall.

**Shape of a session:** three to five cases and one messenger, drawn from the day's schedule and the
open storylines. Each is a card sequence with the hall visible behind it:

1. Tuck announces ("Hob Tanner, miller, of Underwall; and with him, under protest, a goose").
2. The petitioner speaks (two to four lines). A second party may answer.
3. Finch gives the precedent, Gault the cost, sometimes Crowe a whisper. Their advice is partial and
   coloured by who they are. If Rest is low, one of them is missing from the card.
4. **The king chooses**: two to four options. Usually no option is simply right.
5. The immediate result: a line or two, and small visible changes to the meters.

**What a choice does** (the decision engine, used for court, the red box, events and diplomacy):

```
option: {
  text, tone,                       // tone: stern | fair | kind | shrewd | soldierly
  needs: { spirits: '>75' },        // optional gates (section 4.1)
  effects: { commons:+3, nobles:-2, treasury:-40, granary:0, church:0, host:0, drossen:0, ... },
  flags:   ['weir_miller_won'],     // remembered facts
  later:   [{ in: 3, id: 'weir_2' }]  // schedules a follow-up case, event, dinner gossip or town change
}
```

**Storylines.** Most cases belong to a storyline of two to five visits spread over days, and the
later visits depend on flags. A storyline has a slow fuse: the consequence of the first ruling walks
back into the hall a few days later, usually bringing friends. The player is weighing outcomes they
cannot fully see, and learns the people involved well enough to guess.

**The king's manner.** The tones of the options chosen accumulate into a reputation (Edric the
Stern, the Fair, the Kind, the Shrewd, the Blunt). Townsfolk and staff refer to it, some options
only appear for an established reputation, and the ending names it.

**Going yourself.** About one case in five has a soldierly option: "I will see to it myself." That
opens a mission (section 6). This is how adventures are found: bandits on the wool road are a
petition first.

#### Starting storylines (written for the first build; more are padding for later)

| Storyline | Visits | The gist |
| --- | --- | --- |
| **The Weir** | 4 | The miller raised his weir; the fishermen downstream have no fish; the town has no flour if he lowers it. Then it rains. Ends in a flood, a bridge, or a very rich miller |
| **The Goose in Evidence** | 3 + dinner | A goose claimed by two households is held by the Crown pending judgment and housed in the castle. The staff name her. By the third hearing the cook, the princess and the garrison have positions. One outcome is dinner |
| **Pell's Ledger** | 5 | The tax collector Osbert Pell is efficient and hated. Complaints, then a counter-ledger, then Gault defending him, then what the money was really for: he has been buying children out of the Tally |
| **The Widow's Son** | 3 | Agnes Thorne's only son was pressed into the Host illegally. Release him and others ask; refuse and she stands silently in the court every morning |
| **The Steward and the Cook** | recurring, at dinner | Pike wants economies; Brask wants butter. The king is asked to rule on the status of butter. It escalates |
| **The Man in the Third Cell** | 4 | A poacher, says the gaoler. He has a Drossen accent and soft hands. What you do with him matters in week three |
| **The Wards of the Tally** | main plot | Branded refugees, then Maren Dowe and her two numbered children, then the thane's sons, then the road to Fenwick and the carts coming home. Section 9 |
| **The Drossen Envoy** | 4, main plot | An invitation to the League of Order, then demands that grow by one clause per visit, until the day he looks at the floor |
| **The Clan Standard** | 3 | A Skarn standard has hung in the great hall for sixty years as a trophy. The clans would like it back. So would nobody at court |
| **The Aurenne Fostering** | 4 | Queen Maud asks that Princess Wren be fostered at her court. Wren, who is nine, has read the eleven clauses and has notes |

Plus one-off cases to fill the roll: boundary stones, a baker's short loaves, a guild charter, a
runaway apprentice, a knight's debts, a bell that the chapel wants and the treasury does not, a man
who wishes to register a complaint against the weather.

### 4.4 The red box (daily writs)

Three one-line decisions a day, brought by a page with a red box after court: appointments, prices,
pardons, repairs, requests from the staff. Sign or refuse, sometimes a third choice. These are the
"king decisions" between the big cases: quick, many, and cumulative. They are also how the staff
talk to the king officially ("Mistress Brask requests a second spit boy. Master Pike appends a note
opposing the first one").

### 4.5 The realm's meters

The player sees one headline number and can open the detail.

- **Approval** (headline, 0–100): how the people of Underwall feel about the king. It is the
  weighted sum of what follows, and it sets how everyone speaks to him.
- **The four estates** (each 0–100): **Commons** (the town), **Nobles** (the court and the lords),
  **Church**, **The Host** (garrison and army). Approval = 55% Commons, 15% each of the others.
  Each estate below 25 triggers its own trouble (riot in the market; lords withhold levies; an
  interdict on feasts; desertions before a battle).
- **Treasury** (crowns) and **Granary** (weeks of food): spent by decisions, feasts, relief and war;
  refilled weekly by taxes and harvest, at rates your decisions set.
- **Renown**: the king's personal reputation as a fighter, from missions (more if alone) and battles.
  Raises the Host, impresses the clans, worries the queen.
- **The four neighbours** (each −100 to +100): section 8.

Design rule: almost every option moves two meters in opposite directions. The interesting play is
combining decisions over a week so that nobody is below 25 on a battle eve.

### 4.6 The staff simulation

Every person in section 2 has: a name, a role, a **bed** (a real spot in a real room), a **post**
(where they work), a **schedule** (a list of hour → place and activity), a **regard** for the king
(0–100), a mood, and one or two personal threads that surface at dinner or in the red box.

- Schedules are simple tables (rise, wash, breakfast in the staff hall, work blocks at posts, the
  great dinner, an evening haunt, bed), with variants for battle eves, feast days and Sundays
  (chapel). The garrison runs three watches so the gate and walls are manned all night.
- People **walk** between places through the real doors and stairs, across areas. When the king
  enters an area, everyone whose schedule puts them there is there, mid-activity; people in transit
  arrive and leave through the portals. (People in areas the king cannot see are simulated by
  timetable only, not pathfinding.)
- **The household serves the king's actual day.** Alys is in the bedchamber when he wakes. A page
  finds him wherever he is with the red box and the menu. If he sits in the great hall at an odd
  hour, someone brings ale within a minute and Hilde sends up something. Greta heats the bath when
  asked and it takes time to heat. Ask for a horse and Dunstan has it at the gate.
- **Tap anyone** to see their name, what they are doing and one line in their voice, which reflects
  their regard, the hour, and current events. Staff regard moves with how you treat them (seating,
  writs that concern them, turning up to dinner, leaving a bath to go cold).
- Staff notice needs: Alys remarks on the bath, Hilde on a skipped meal, Reed on no sleep.

### 4.7 Scheduled life: events in the castle

Fixed and floating events fill the free blocks so that no two days are the same.

| When | Event |
| --- | --- |
| Daily | Garrison drill in the bailey (join it: Spirits, Host regard). Vespers in the chapel |
| Day 1 | The king's first formal court of the season; tour of the household (tutorial) |
| Day 2 | Market day in Underwall (weekly: days 2, 9, 16, 23, 30). The first weapon lesson |
| Day 3 | The Saltmere merchant fleet's factor comes to dinner |
| Day 4 | Prince Tam's name day: a small family feast, a gift to choose |
| Day 5 | The Aurenne envoy arrives with Queen Maud's proposal to foster Princess Wren; a formal audience and a feast |
| Day 6 | War council; eve of Fenwick |
| Day 8 | The victory (or the retreat) is answered in court; a funeral in the chapel either way |
| Day 10 | A tourney of the household knights in the bailey; the king may enter |
| Day 11 | The harvest fair in the town: judging the pies, the wrestling, the goose appears if alive |
| Day 12 | A night alarm: fire in the stables (staff simulation showpiece; who you send where matters) |
| Day 16 | The Skarn thanes come to dinner. Seating is a diplomatic incident waiting to happen |
| Day 17 | The physician's audit: Reed inspects the kitchens. Brask takes it personally |
| Day 19 | An attempt on the king at dinner or in the bath (depends on the man in the third cell) |
| Day 23 | Refugee camp below the walls: the last market day before the siege mood sets in |
| Day 25 | A wedding in the chapel between two of the staff, if the king allowed it in a writ on day 9 |
| Day 27 | The long eve: every storyline that can be settled comes to the great dinner |
| Day 30 | The last court, the reckoning, the feast or the wake |

Floating events (drawn when nothing else is on): the children ask for a story; the fool has a new
song about the treasurer; rain floods the undercroft; a hawk is loose in the hall; the queen wants a
word, which is never one word.

### 4.8 The castle as a place to live

BUILT in layout 3, used as follows (gaps marked):

| Place | Use in the life sim |
| --- | --- |
| Royal apartments, N2 | Wake, dress, nap, sleep; family scenes; the tub |
| Council & library, N1 | The council; **the map table** (diplomacy, section 8); Wren reading; the war council |
| Staff quarters, N0 | Staff beds, their hall, the laundry; the steward's office (household accounts) |
| Throne room, W1 | Court; audiences with envoys |
| Great hall & kitchens, W0 | The great dinner; breakfast; the kitchen and menu |
| Undercroft, W-1 | The cells (the man in the third cell), cellar, stores (the Granary made visible) |
| Great tower T0–T3, roof | Guardroom, treasury (the Treasury made visible: chests fill and empty), the high view |
| Barracks, BK0 | Garrison beds, armoury, **the training room** (section 7) |
| Chapel, CH0 | Vespers, funerals, the wedding, Father Anselm |
| Bath house & games hall, RC0 | The bath; cards, darts and music for Spirits |
| Court, bailey, garden | Drill, the tourney, the smithy and stables, walks, the maze; the gate to the town |

Known gaps to close for the sim: the king cannot sit on the throne or at table yet; beds are scenery;
tower rooms are small; the west range roof has no stair. A second staff dormitory may be needed once
the roster is placed (48 people, count the beds).

### 4.9 The town of Underwall (SLICE in progress)

Through the east gatehouse of the lower bailey. Two or three linked areas: the market square, a
craftsmen's street, a lane to the mill.

- **What is there:** food stalls (baker, butcher, fishmonger, greengrocer, cheesemonger, pies), a
  bakery, a blacksmith and armourer, a tavern (the Boar's Regret, named for the late king), a well,
  a shrine, a mill, a cooper and carpenter, a weaver, and houses for everyone.
- **Who is there:** 120 to 160 citizens. Each has a name, a job, a house, a workplace and a basic
  routine by the hour: home, work, market or tavern or shrine, home. Shopkeepers keep market hours;
  the tavern fills at dusk; the streets empty at night except the watch and whoever the tavern has
  just released. Deliberately shallower than the staff: no needs, no personal threads, except the
  twenty or so who are petitioners in court storylines, who are the same people with the same houses.
- **Visiting.** The king can walk the town at any free hour. Before leaving the gate he chooses to go
  **alone** or **with an escort** (one to four knights or guards walk with him). People react:
  - alone: startled, warmer, franker; small Commons gain per visit; a little risk when Approval is low
    (a thrown cabbage; in week four, a knife);
  - escorted: formal, careful, flattering; no gain; no risk; the nobles approve.
- **How they speak** depends on the Approval tier (adoring, warm, civil, sour, hostile), on the
  escort, on their job and the hour, and on rulings that touched them ("You're the one who gave Hob
  his weir. My cellar thanks you. It's a pond.").
- **Shops.** Tapping a stallholder shows what they sell. For the first build this is flavour and a
  few purchases with real effects (pies: Hunger; the smith: weapon upkeep; a gift for the prince).
- **The town shows the state of the realm:** stalls are full or thin with the Granary, there are
  beggars when Commons is low, bunting on feast days, refugees from day 8, boarded shutters in week
  four. The player should be able to read the meters by walking down the street.

---

## 5. Staff timetable (reference)

Hours in game time. "Hall" is the great hall, W0; "staff hall" is on N0.

| Who | 05–07 | 07–08 | 08–11 | 11–13 | 13–17 | 17–20 | 20–22 | Night |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Alys Fenn | King's chamber: dress him | Breakfast | Chambers, linen | Wardrobe | Bath house / chambers | Lay out evening clothes, dinner (lower table) | Turn down the bed | Antechamber |
| Hilde Brask | Fires lit, bread | Serve breakfast | Market in town (Tue), stores | Midday meal | Cooking | Serve dinner, then eats | Kitchen, argument with Pike | Kitchen loft |
| Godwin Pike | Rounds | Staff hall | Office: accounts | Rounds, the box | Stores, cellar with Perrin | Dinner: stands behind the king | Office | Steward's room |
| Lord Finch | Chapel | Breakfast | **Court** | Council | Library, letters | Dinner (high table if seated) | Games hall: chess | Council lodging, N1 |
| Queen Elinor | Chamber | Family breakfast | Court (some days), letters | Garden | Children, audiences | Dinner | Privy gallery | Queen's chamber |
| Ser Bryn | Walls, inspects the watch | Barracks | Court (door) | Drill in the bailey | **Training room** | Dinner | Rounds | Captain's office |
| Garrison | Watch 1: 06–14 | | | | Watch 2: 14–22 | | | Watch 3: 22–06 |
| Pages | Fires, water | Serve | Court (messages) | The red box | Errands; find the king at 17:00 with the menu | Carry dishes | Games hall, bed | Dormitory |
| Father Anselm | Prime | Breakfast | Chapel, visits the cells | Town (alms) | Garden | Vespers, dinner | Chapel | Vestry |
| Greta Voss | Boilers | Breakfast | Baths: staff hours | Laundry help | Baths: the court | Dinner | Baths: the king | Bath house |

Everyone else follows the same pattern: rise, eat, two work blocks at a post, the great dinner, an
evening haunt, bed. Sundays swap the first work block for chapel. Battle eves: garrison doubled on
the walls, the smithy works through dinner, the kitchen cooks for the march.

---

## 6. Phase two: adventures (SLICE in progress)

**What it is.** The king leaves the castle on a mission to a small natural zone and settles
something personally with the twelve weapons. ARPG pace, ten minutes or so, no auto-hit.

**How a mission is found.** At court (a petition with "I will see to it myself"), from a messenger,
from talk in the town, or from the knights at dinner. Open missions sit on a board by the gate (and
in the menu) for a few days; ignored ones resolve badly on their own and come back as petitions.

**Setting out.** At the bailey gate: choose **alone** or **up to three knights**, and a weapon from
those learned (section 7). Knights fight with simple AI and talk. Alone: more Renown, more risk, the
queen has a view. A mission costs the afternoon (four game hours) and drains Rest and Cleanliness.

**Zones** (each a hand-shaped map a few screens long: approach, two or three encounters, a set-piece):

| Zone | Look | Used for |
| --- | --- | --- |
| **The Greenwood** | Old forest trail, fern and giant oaks, a palisaded bandit camp in a clearing | Bandits on the wool road; the stolen tax chest |
| **Greywall Pass** | Mountain path, cliffs, a waterfall and pool, a rope bridge, snow higher up | Wolves on the drovers' road; the clan meeting; scouting Drossen |
| **The Old Workings** | A cave and abandoned mine: torchlight, timbers, an underground stream | Smugglers; the lost survey party; something to fetch from the dark |
| **Saint Orrin's** | An overgrown ruined priory, taken over by wolves or boar | Clear the beasts; recover the reliquary for Father Anselm |
| **The Fen Road** (later) | Reeds, causeway, mist, a burnt village | Refugees; Drossen foragers |
| **The training yard** | Sand, dummies, quintain, butts | Section 7 |

**Enemies** (realistic): bandits, archers, brutes (BUILT); wolves in packs, boar; later Drossen
foragers and scouts in black and red, who fight in formation and are the first hint of what the
battles will be like.

**Objectives:** clear the camp; kill the pack leader; fetch the thing and get out; rescue the
captive; hold the bridge until the knights arrive; follow without being seen, then decide.

**Outcomes.** Success: Renown, Approval, sometimes Treasury or a flag for the story. Failure: the
king is carried home on a hurdle (no death), loses Spirits and a day of Rest, and the problem gets
worse. Many missions end with a **choice**, because he is still the king out here: hang the bandit
chief, press him into the Host, or bring him to court tomorrow for everyone to see.

**Mission list for the first build**

| Day available | Mission | Zone | From |
| --- | --- | --- | --- |
| 2 | The Wool Road: break up a bandit camp | Greenwood | A carter's petition |
| 4 | Wolves at the Drovers' Rest: kill the pack leader | Greywall | The reeve's letter |
| 5 | The Tax Chest: fetch Pell's stolen strongbox (and read what is in it) | Old Workings | Pell's Ledger storyline |
| 9 | The Reliquary: clear Saint Orrin's | Saint Orrin's | Father Anselm at dinner |
| 11 | The Survey Party: find the lost miners | Old Workings | A widow in court |
| 15 | The Thane's Hunt (`thanes-hunt`): hunt with Brannoc of Skarn, and do not embarrass him | Greywall | The Clan Standard storyline |
| 16 | The Prince's First Ride (`princes-first-ride`) | Greenwood | Prince Tam, and the queen |
| 18 | Foragers: drive a Drossen foraging party off a farm | Greenwood | A messenger |
| 19 | The Cold Beacon (`cold-beacon`) | Greywall | The keep left with forty men |
| 23 | The Prince and the Boar (`the-prince-and-the-boar`) | Greenwood | Prince Tam |
| 24 | The Strange Stone: something the miners found (first hint; section 9.6) | Old Workings | Brother Oswin |

---

## 7. The training room and the twelve weapons

The barracks training room and the drill ground in the bailey. **Ser Bryn Oakes teaches one weapon
per lesson**: the gesture in a small note, a practice task on dummies, a pass condition. A
lesson takes about one game hour and raises Spirits and the Host's regard.

**Two voices in the room.** Ser Bryn Oakes remains the teacher: dry, exact, sparing ("Acceptable").
**Hale Garrick**, the keep's blacksmith and armourer, is the big voice: he made or mended everything
on the rack, has spent thirty years shouting over a forge and has never learned to stop, and is
openly, loudly delighted by the king. He bellows, Bryn deflates him, and the two together are the
room. (Garrick was a few-words figure on the roll before; this is now his character. His bubbles are
set larger and bolder than anybody else's.) On day 1 he comes up from the forge after court to watch
the king lift his own greatsword again; on other days he is in the armoury next door from three to
four and joins in from there.

**A lesson starts in the castle (BUILT, `hd/js/game_drill.js`).** The king walks into the training
room and uses the Training place. The two of them speak in bubbles; then the weapons he may learn
today hang as tags on the rack (unlearned weapons whose day has come, at most three; if none, the
two he learned last, for practice; on day 1 only the Greatsword, as a first turn after the fever).
He taps one, takes it down, and the lesson itself runs on the adventure page's combat engine
(`adventure.html#drill-<id>`) with no list and no brief card: Garrick's last shout is the banner
and Bryn's line is the first bubble. Passing brings him straight back to the training room
(`king.html#BK0`) for their verdict. Only learned weapons can be
taken on missions and into battle, so the weapons arrive across the thirty days as a second
progression beside the story. Names are fixed (the owner's approved set).

| Unlock | Weapon | In the fiction |
| --- | --- | --- |
| Start | **Greatsword** | What he carried for twenty years |
| Start | **Longbow** | Five arrows; go and pick them up, as Bryn insists |
| Day 2 | **Hammer throw** | A war hammer on a thong: throw, recall |
| Day 3 | **Momentum** | The charge: speed is the weapon |
| Day 5 | **Chain hook** | A boarding hook from the Saltmere wars |
| Day 8 | **Ball & chain** | The flail, done properly |
| Day 10 | **Fire pots** | Clay pots of pitch. Gault itemises each one |
| Day 12 | **War drum** | Strike on the beat; the Host fights in time with the king |
| Day 15 | **Leap maul** | A Skarn trick, learned from the thane if the hunt goes well |
| Day 17 | **Horde** | The king only moves; the men around him do the work. Leading, as a weapon |
| Day 19 | **Launcher** | The siege engineer's toy |
| Day 24 | **Lodestone** | Not a weapon and not natural. Reserved: this is the first hint of the twist (section 9.6). Bryn will not teach it. It teaches itself |

Battle 1 can be fought with five weapons, battle 4 with all twelve. (If testing shows the player
needs more toys sooner, move the dates, not the names.)

---

## 8. Diplomacy: the map table

In the council chamber on N1 stands a painted table of Harrowmark and its four neighbours. Using it
is the "relationship mini-game": a clear, phone-friendly board, not a strategy layer.

BUILT, first version (`hd/js/game_map.js`, replacing the report-only table through
`GameUI.ext.mapTable`).

- The board is drawn in the card: Harrowmark red and gold in the middle, Aurenne, the Skarn,
  Saltmere, the Vale and Fen Marches round it, Drossen grey in the east. **The League of Order is
  shown forming**: a member's ground turns grey and hatched and is chained to Drossen (the Marches
  from the start, the Skarn from day 5, Saltmere from day 9). A realm that has come over to
  Harrowmark is outlined in gold and tied to the keep instead. `GameStory.league(S)` is the one
  source for who stands where.
- Each neighbour has a **standing** with Harrowmark (−100 to +100) and a **stance** word (hostile,
  cold, wary, cordial, allied).
- **One act of state a day**: a **letter** (warm, plain or firm: Aurenne wants warmth, Saltmere
  figures, the Skarn plain speech, and Drossen answers courtesy with time and nothing else); a
  **gift** (40 or 120 crowns: salt and iron do more in the hills than silver); an **envoy** chosen
  from the Queen, Lord Finch, Lady Crowe, Father Anselm and Ser Corwin, each good in one place and
  wrong in another, and away two days; or an **answer to terms** a neighbour has laid on the table
  (Aurenne's wool staple from day 6, the Skarn's winter grazing from day 8, Saltmere's harbour
  compact from day 10, Marshal Varrow's truce on days 15 to 20). Asking **Lady Crowe** is free: she
  says who is in the League and why, what each ruler responds to, and from day 20 who would stand
  with Harrowmark if the allies were counted tonight.
- **Replies come back through court** two to four days later (cases `m_*`), and read what else the
  king did meanwhile. The first letter, gift and envoy to each neighbour are answered; repeats move
  the meter less each time.
- **The League peels away as the story tells it** (Saltmere on day 18, the Skarn on day 22, the Vale
  on day 25; Aurenne comes for kinship on day 19). The table does not decide who joins: letters, gifts
  and envoys change how warmly each neighbour stands, what their replies say, and small favours.
- Drossen's standing is not there to be won. It measures how long Osric bothers to pretend; raising
  it costs concessions that the town notices.

---

## 9. The thirty-day story

### 9.1 Premise

There was a kingdom of wool and barley and bad roads that had kept its own peace for forty years.
Its new king learned soldiering abroad and knows what he is being asked to begin. **The story earns
the war** one visitor at a time, and it is told once, the same for every player (section 1, "One
story"). At its centre is a friendship: a king and the quartermaster who has been at his shoulder
for twenty years.

Forms: short **cases** (`GameData.C`), and **scenes** (`GameData.SCENES`, long conversations of
many beats with several speakers, in which every option converges). Scenes are on the roll as
`scene:<id>`. Each day ends with `GameData.TOMORROW[day]` and begins with `AMBROSE.morning[day]`.
Every ride has a why and a who (`MISSION_WHY`); every battle has its eve, dawn and aftermath (`BATTLE`).

### 9.2 The spine, day by day

| Day | What happens (the roll) |
| --- | --- |
| 1 | **A calm, guided day; the king's first day up after a fortnight of fever.** Alys and the clothes; Ambrose at the door (the bell, the short ledger); breakfast with the family (scene). A short court: short loaves, the weir, the white stag. Garrick and Bryn in the training room: a turn with the greatsword. A ride with Ser Bryn to Appleby, where pigs are in the orchard (`orchard-boar`, cannot be lost on day 1). Family supper in the solar. Nothing is wrong |
| 2 | **Wren's fever** (scene, before dawn). The king rides to Harrow Moor for feverwort with Ser Wat (`wrens-fever`, the first adventure). Ambrose sits outside her door. The goose; Pell; the first word of Drossen, small: the mercer's audited caravan at court, and from the moor Ser Wat sees the Fen March's fires standing in rows |
| 3 | **The fever breaks** (scene). The cipher says HOME. Then the first shadow: the envoy of Drossen invites Harrowmark into the League of Order; drovers come home counted |
| 4 | Branded refugees at the gate. The widow's son. The wool road |
| 5 | Maren Dowe and her two numbered children. The man in the third cell. Queen Maud's proposal for Wren |
| 6 | The envoy returns with a list. The clans are coming. Tam is made clerk of the stores |
| 7 | **Battle 1: the East Meadow** (the gate holds) |
| 8 | The first dead in forty years. Thane Brannoc alone at the gate. Ser Wat's squire |
| 9 | The bill. Pell's strongbox: forty-one children bought out of the Tally. Butter |
| 10 | Saltmere has been hired. Wren writes her own terms. The tourney |
| 11 | Wren notices that the chapel hymn board has numbers that are not hymns. The goose. The Wall Lane houses |
| 12 | Ser Corwin finds the engines and burns two. The weir. The third cell |
| 13 | Ambrose's count for the siege: the chapel is forty candles over. The Queen: the children stay. The council |
| 14 | **Battle 2: the Engines** (held, at a cost; a stone falls under the nursery) |
| 15 | The king says that Harrowmark will march. The wounded. The thane's hunt |
| 16 | Lord Finch offers his seal and is refused. **Marshal Varrow's audience** (scene). The prince's first ride |
| 17 | The clan standard is given back. The envoy looks at the floor. Bryn and Ambrose argue about who marches |
| 18 | Lady Crowe takes off her glove. **Duchess Ilse in person** (scene): Saltmere leaves the League |
| 19 | **Queen Maud arrives** (scene). Ser Isolde asks for the van. Ambrose's list: somebody in the council is telling Drossen |
| 20 | The man in the nursery wing. The clans ask about two boys. Wren treats with her great-aunt. The council |
| 21 | **Battle 3: Fenwick** (the Tally House is opened; Ambrose asks four hundred children their names) |
| 22 | The carts come home. The thane's sons go back to him. Varrow a prisoner |
| 23 | Maren Dowe's children. Gault's House. The prince and the boar. Ada's first word |
| 24 | **The chapel** (scene): Father Anselm. The stone. Aurenne is asked, plainly |
| 25 | Osric's terms. Duke Rennick. A wedding in the kitchen |
| 26 | **King Osric at Harrow Keep** (scene). The envoy's last visit. Ser Bryn asks for the post of danger. A white stag |
| 27 | The allies are read out. The last council. The long eve; and **Ambrose on a bucket** (scene) |
| 28 | **Battle 4: Vane's Gate.** Won. The standard never touches the ground |
| 29 | **The morning after** (scene): the chair, the keys, Wilf, Tam, Ada. Osric a prisoner. The prisoners |
| 30 | **The Honours for the Dead** on the east meadow: every name, and the others' dead. **The eulogy**, composed by the player in four beats from what was actually said and done (`eulogy1..4`, lines gated by `r_*` flags; `GameStory.eulogy(S)` returns it) |
| 31 | The goose is judged. The map is redrawn. The household and the people are named. **The reckoning**: the king's name, the estates, the wards going home, and Ambrose's last ledger entry, in cipher, read by Wren. Bittersweet: it was won, and it cost him |

### 9.3 The betrayal

Fair, and planted: day 11 (the hymn board), day 13 (candles and pigeons), day 19 (three things known
in Drossen; six names in the room each time; the court suspects Lady Crowe, who was the Tally's
child). It is Father Anselm, for his sister's daughter's letters. Ambrose finds it, with Wren, and
asks the king to hear all of it before he judges. Anselm keeps the chapel; the board now tells
Drossen what Lady Crowe chooses.

### 9.4 What the battles page and the adventure page need

`GameData.BATTLE[n]`: `eve`, `dawn`, `won`, `held` (the same events, told for a clean or a costly
day), `retry` (shown if the field is lost: it is fought again and not reported), `next`, `canon`.
`GameData.MISSION_WHY[id]` for all 34 missions plus `wrens-fever`, whose full brief is in
`GameData.MISSION_BRIEF`. `GameStory.dawn()` sets the story's facts each morning (`GameStory.FIXED`).

### 9.5 The realm's troubles

Twelve cases wait on the realm sheet: `GameStory.REALM` maps `realm_hungry`, `realm_fever`,
`realm_thriving`, `realm_unruly`, `realm_poor`, `realm_rich` to two cases each; one is brought to
court on a morning when its flag is set.

### 9.6 Seeds for the twist (optional; do not pay off inside the thirty days)

Only the stone (day 24) and Osric's last line are written into the cases so far.

- Day 11: the lost miners in the Old Workings stopped digging and will not say why.
- Day 19: the assassin did not fear being caught. He seemed surprised to be asked why.
- Day 21: Drossen's own men at Fenwick do not break when they should. Bryn says so, once, and
  does not raise it again.
- Day 24: the Lodestone. It was in the mine. It is warm. Iron leans toward it across a room.
- Day 28: Osric, beaten, is relieved. "Then it falls to you. I did try to be in time."

The sequel hook: Drossen was not conquering its neighbours. It was gathering them.

---

### 9.7 The court serials (BUILT)

Twenty small stories that come back to court, three hearings each, some days apart
(`serial(key, first day, gap, hearings)` in `game_story.js`; ids `<key>1..3`; `GameStory.SERIALS`).
They may be ruled either way, with effects on the estates and the realm meters, and none of them
touches the fixed plot. Ambrose has an aside on every hearing.

| Key | The story |
| --- | --- |
| `will` | A chandler leaves all to his housemaid; the witness died two years before; the forgery is his plain wish |
| `finger` | Two villages and one saint's finger; then eleven fingers; they end by draining a pond together |
| `drummer` | A deserter who is fourteen, with three sisters; he ran home to see that they were alive |
| `midwife` | A physician accuses a midwife; the count is on her side; they open a lying-in house together |
| `toll` | Black Meg's unlawful farthing toll has been mending the King's bridge and raising an orphan |
| `twins` | Each twin swears the other is the elder: the farm carries a ruinous Saltmere bond |
| `clerk` | A Tally clerk asks asylum; he lied about why; he entered his own daughter as number 2,731 |
| `poacher` | Nine deer and a thin poacher: he has been feeding the eleven households of Ling |
| `mason` | A lord's daughter found setting stone on the east curtain; her father ends by carrying her drawing |
| `oldsoldier` | The King's first serjeant remembers the ford at Estre differently, and has nine names to give |
| `count` | Gault wants to count the town; the Fen people pack; they are counted by name, in their own hand |
| `hedge` | A Pell teaching letters under a hedge; a boy who writes his number after his name; the guild gives a roof |
| `horse` | The King's old warhorse between the shafts of a dung cart, and the lame girl he belongs to now |
| `herald` | The herald petitions to marry; the mercer costs her own defiance; he cannot say her name for joy |
| `debt` | A dead soldier's bond; the Treasurer with an order he cannot sign; the factor brings back the tools |
| `ghost` | A ghost in the undercroft that eats the stalest loaf: a ward of six who hid where nobody counted |
| `clock` | The town clock runs slow on purpose: its keeper is stealing time for his dying wife |
| `portrait` | The lords commission a portrait; it looks like somebody's father; the household wants it where it can see it |
| `bees` | A swarm over a hedge, two fathers at law, and the answer standing behind them holding hands |
| `stone` | A boundary stone that walks: the hill is sliding, and two villages become one |

**The order of the roll** (`dawn()`): the day's own first two cases and any the story cannot spare;
then one serial hearing; then one other matter that is due (a reply from abroad, a follow-up); then
more of each while there is room; then the day's lesser matters, and last a scene set down on the
roll (a sixth matter). A serial already begun is always heard before a new one begins; none begins
after day 18; later hearings are brought forward so that every story which starts has ended by day
27. With five matters a day there is room for seven to ten serials in a month; which ones begin
differs from one reign to the next (`S.sseed`). Raising the cap in `buildDocket` shows more of them.

### 9.8 A long scene for every day (BUILT)

`GameData.SCENES` holds 29 conversations. Those not on the roll wait about the castle, staged with
`GameData.SCENE_AT` beside a named person. Days 21 and 28 have none: the Host is abroad.

| Day | Scene | Day | Scene |
| --- | --- | --- | --- |
| 1 | `breakfast1` the family at breakfast | 16 | `varrow16` |
| 2 | `sickroom` Wren's fever | 17 | `butter17` the cook, the steward and fifty pounds of butter |
| 3 | `feverbreaks` | 18 | `ilse18` |
| 4 | `supper4` supper, the brand explained to the children, "one more spoon" | 19 | `maud19` |
| 5 | `reed5` Master Reed washing his hands | 20 | `lady20` the Aurenne lady-in-waiting who spies openly |
| 6 | `wall6` Ser Bryn on the wall by night | 22 | `tallyman22` the under-warden who thought he had a school |
| 7 | `tam7` Prince Tam on the wall stair before the battle | 23 | `wilf23` Wilf caught auditing the ledger |
| 8 | `alys8` Alys Fenn speaks | 24 | `chapel24` |
| 9 | `anselm9` Father Anselm asks a question (before) | 25 | `anselm25` Father Anselm at the hymn board (after) |
| 10 | `kemp10` the Saltmere factor reads the books | 26 | `osric26` |
| 11 | `skarnboy11` the Skarn boy and Ser Wat | 27 | `eve_ambrose` |
| 12 | `council12` Finch, Gault and Crowe disagree well | 29 | `chair29` |
| 13 | `isolde13` Ser Isolde at the smithy | 30 | `pike30` the steward and the forty-first key |
| 14 | `corwin14` Ser Corwin and his tally | 31 | `wall31` the Queen on the wall |
| 15 | `elinor15` the Queen's unsent letter | | |

## 10. Phase three: battles

BUILT as a test (`hd/battle.html`): two armies of 100, 200 or 300 in six regiments, swordsmen,
spearmen and archers, volleys, the king on the field with the twelve weapons.

To become the story battles it needs:

1. **Sides and names.** Harrowmark (red and gold) against, in turn, the Skarn (undyed wool),
   Saltmere's companies (sea-green) with Drossen engineers, the Vale levies under Drossen officers,
   and Drossen itself (black and red over grey); not England and France. Named regiments and the four knights as captains.
2. **A deployment phase.** Before the horns: a simple screen to place the six regiments on three
   lines and pick the king's weapon and companions. One meaningful minute, not a strategy game.
3. **The king matters where he stands.** Regiments near the king hold longer (morale aura); the
   **War drum** and **Horde** make that literal. Cut off, he can be brought down: carried from the
   field, the battle continues without him at a penalty.
4. **Morale and rout.** Regiments break and run rather than dying to the last man; the Host's
   estate value sets starting morale. Charges should have impact (backlog).
5. **Four fields** (section 9.1): the east meadow under Harrow Keep (defend the gate against the
   clans); the keep and the river (engines, and the plan chosen in council: town, keep or sortie);
   Fenwick and its Tally House (the first attack); Vane's Gate (a thousand, and the allies). Flags
   the battles may read: `plan1_gate|mercy|parley`, `plan2_town|keep|sortie`, `engines_burnt`,
   `weir_flood`, `salt_outbid|salt_shamed`, `plan3_house|banner|vale`, `isolde_van`, `vale_turned`,
   `plan4_wall|osric|tally`, `bryn_side|bryn_reserve|bryn_keep`, `ally_aurenne|saltmere|skarn`.
6. **Story in the battle**: an opening card, two or three mid-battle beats (allies arrive, the enemy
   commander appears), an outcome card with consequences. Win, hold or lose all continue the story.
7. **Balance by hand.** Greatsword is probably still too strong. Watch mode for testing.

Casualties are the Host's and are a number on the summary, never the town's named people.

---

## 11. One loop

```
          court (rule) ───────► meters, flags, follow-ups
              │                         │
   petitions open missions      the town and staff react
              │                         │
        adventures (fight) ◄── training (learn weapons)
              │                         │
          renown, flags          dinner, events (live)
              └──────────┬──────────────┘
                 map table (diplomacy)
                         │
               weekly battle (allies, morale, weapons)
                         │
                 next week's court
```

Everything feeds the battle, and each battle resets the questions at court.

---

## 12. Interface (phone first)

- One hand, portrait or landscape. Hold to walk, tap to walk there, pinch to zoom smoothly. Tap a
  person to talk; tap a yellow tag for doors and stairs. No virtual stick, no small buttons.
- **Top strip:** day and clock, the four needs as small bars, Approval. Tap it for the realm sheet
  (estates, Treasury, Granary, Renown, neighbours, open storylines, today's schedule).
- **Cards** (parchment panels over a dimmed, still-living scene) for petitions, writs, dialogue,
  menus and summaries. Large type, two to four large choice buttons, effects shown *after* choosing
  as small arrows, never exact numbers before.
- **Speech bubbles and the lower panel (BUILT, `GameUI.scene`, `Court`).** One rule decides how a line
  is delivered. **A short line spoken by somebody who is on the screen goes over that person's head
  as a bubble**: a tap anywhere goes on, the camera eases to the speaker, and the others turn to
  face them. **The lower panel is for everything else**: narration, the herald's call, long readings
  (a letter, a charter, anything over about 190 characters or with a quotation inside it), anybody
  who is not in the room, and the king's choices when the line before them was not a bubble. Choices
  are two to four compact buttons near the bottom of the screen, never a parchment card. A bubble
  never covers its speaker, stays on the screen, keeps clear of the top strip and the bell, and lets
  taps through. At court the petitioners and advisers speak in bubbles; advice that fits a bubble is
  not tapped through at all: the advisers speak in turn from their places while the ruling choices
  are open. Written lines are kept to about 180 characters a paragraph, and **no beat runs more than
  four taps before the player does something**.
- **A "what now" line** under the strip: the next fixed thing and where ("Court at 8 · throne room").
  A page appears in the world to fetch the king when something is due.
- Travel inside the castle is on foot, because the place is the point; but after day 3 a **summons**
  list lets the king jump to any room he has visited, at a small cost in game minutes.
- Saving: automatic at bedtime and on leaving the page (local storage). One save, three slots later.

---

## 13. How it is built

Conventions as in `CLAUDE.md`: procedural pixels only, plain scripts, no build step, works from
`file://`, old designs kept under new names.

| Piece | Where | Status |
| --- | --- | --- |
| Castle, layout 3 | `hd/castle.html`, `hd/js/site.js`, `rooms.js`, … | BUILT |
| Game-layer hooks on the castle runtime | `Castle.on(...)`, `Castle.api`, `.ctl` people in `hd/js/castle.js` | BUILT |
| **The king's day**: clock, needs, HUD, cards, decision engine, court, red box, summary, save | `hd/king.html`, `hd/js/game.js`, `hd/js/game_ui.js`, `hd/js/game_data.js` | SLICE |
| Staff roster with beds and schedules | `hd/js/game_staff.js` | SLICE (key staff first) |
| The town of Underwall, citizens, reactions | `hd/village.html`, `hd/js/village.js`, `hd/js/townfolk.js` | SLICE |
| Adventure zones, missions, companions, animals | `hd/adventure.html`, `hd/js/adventure.js`, `ADVENTURE` flag in `combat.js` | SLICE |
| Training yard and lessons | `hd/adventure.html#training` | SLICE |
| The great dinner (menu, seating, beats) | game layer + W0 | PLANNED |
| Map table | game layer + N1 | PLANNED |
| Story battles (sides, deployment, morale, four fields) | `battle.html`, `battlefield.js`, `troops.js` | PLANNED |
| Thirty days of written content | `game_data.js` and further data files | Week one first |
| Joining the phases (one page flow, shared save) | `Game` state shared by all pages | PLANNED |

**Shared state.** One global, `Game`, is the contract between pages: `Game.hour()`, `Game.day`,
`Game.approval`, `Game.escort`, `Game.missionDone(id, outcome)`, `Game.weaponLearned(name)`, flags
and meters, saved to local storage so the castle, the town, missions and battles can run as separate
pages at first and still be one game.

### Build order

1. **Now (three workers in parallel):** the king's day in the castle with court and the decision
   engine (week one content); the town; the adventure zones with training.
2. **Join:** the gate leads to the town and the mission board; missions and lessons report back;
   one save.
3. **Household:** full staff roster and timetable; sitting (throne, table, bed); the great dinner.
4. **The map table** and messengers; the red box at full size.
5. **Battles:** re-skin to Harrowmark and Drossen, deployment, morale, Fenwick; then one new field a pass.
6. **Content passes:** weeks two to four of court, events and missions; endings.
7. **Feel and phone performance:** bake sizes, load times, balance by hand.

### Open questions for the owner

1. **Tone of failure.** Can the king lose the war and still get a full ending (designed above as yes)?
2. **The queen and children** are in the design as real characters. Keep, or should the king be alone?
3. **Lodestone** is held back as the day-24 hint of magic. Or is it just another weapon, available early?
4. **Fairy tale or realistic** stays realistic for thirty days as instructed; the seeds in 9.6 can be removed without breaking anything.
5. **Real time.** Thirty-minute days mean about fifteen hours in all. Court alone is likely six to eight real minutes. Is that the right weight?
6. **Portrait or landscape** as the primary phone orientation for cards?

---

## 14. Progression: the king's level and skills (BUILT, first version)

Experience comes from everything a king does: holding court (15), signing the box (5), dining with the
household (5), a lesson (15), a ride (20 to 60), a battle (50 to 120). Each level needs 40 more than
the last and gives one **skill point**, spent from the realm sheet. Six skills, five ranks each:

| Skill | Effect per rank |
| --- | --- |
| Sword arm | +8% weapon damage |
| Wind | +10% health and stamina |
| Command | knights beside him +10%; regiments near him hold longer |
| Presence | gains with an estate from a ruling +10% |
| Soldier's habits | needs fall 8% more slowly |
| Good stewardship | weekly taxes +6% |

A full campaign reaches roughly level 14 to 16, so a king can master two or three skills and dabble in
the rest: a fighter-king, a courtier-king and a steward-king should feel different by week three.
Combat pages read `Game.combat()`. Weapons learned (section 7) are the second progression; Renown the third.

## 15. The opening and teaching by playing (BUILT, first version)

- **Title screen**: crest, Begin or Continue, New reign, Sound.
- **Introduction**: four short cards (forty years of peace; the boar; Drossen; the king's day), then the
  king wakes in his chamber.
- **The guided first day** is brisk, about a quarter of an hour, and it is the real game, not a
  tutorial level. The king has been a fortnight in bed with fever and the household has kept the day
  gentle; the "what now" line names one thing at a time: Alys wakes him (three lines, choose the
  clothes); Ambrose at the door (he keeps the day; the bell brings him; his ledger is how to ask for
  anything, and on day 1 it has four pages); breakfast with the family in the solar; court (three small
  matters, no red box afterwards); Garrick and Bryn in the training room and a turn with the greatsword;
  a ride to Appleby with Ser Bryn that cannot be lost; family supper; bed, where Ambrose says that from
  tomorrow the day is the king's to order. Each step is completed by doing it.
- **Held back from day 1**, each introduced later with one line: the red box (day 2), the realm ledger,
  the skills, the wardrobe and the dinner planner (ledger pages from day 3), the map table (day 4).
  Ambrose's teaching asides are silent on day 1 except hunger.
- **The guided first week**: day 2 Wren's fever and the ride for feverwort, day 3 the town alone,
  day 4 the map table, the first level and skill point when earned, day 7 the first battle at the walls.
- **Tips** appear once each, when first relevant, as a blue banner: walking, tags, people, the strip,
  estates, advisors, the box, needs, missions, the town, dinner, levels, night, training, the map table,
  battle, hunger, cleanliness. There is never a sectioned-off tutorial.

## 16. Sound (BUILT, first version)

No audio files: `hd/js/audio.js` (`Snd`) synthesises everything with Web Audio. Music is a small
generative band (plucked strings, flute or horn lead, drone, hand drum) playing a tune composed once per
mood from a seed, in a medieval mode: title, castle, court, town, dinner, night, adventure, duel,
battle. It follows where the king is and the hour. Effects: card, click, coin, bell on the hour, the
herald's staff, horn, door, hit, kill, splash, success, failure, level. Sound starts at the first touch
and can be turned off on the title screen or the realm sheet. **Not yet heard by a person**: the tunes
are checked only for running without errors, so expect to tune them by ear.

## 17. The realm: the kingdom in the town (BUILT, first version)

`hd/js/game_realm.js` (global `Realm`), with its saved state and the Host arithmetic in `game.js`. The story of
the month is fixed; this is where the player's own hand shows. Its choices change how Underwall looks, Approval,
the strength and heart of the Host and what people say. They never change the plot.

- **Six levels of the town**, each 0 to 100, each with a word (bread: famine, hungry, thin, fed, full barns):
  **Bread** (granary, mill, harvest), **Health**, **Trade**, **Order**, **Heart** (the town's spirit) and
  **Wall & Host**. They move once a night, from named causes: the granary; the League's blockade, tighter every
  week; the Fen folk below the wall; standing orders; finished works; people lent to the town; the battles;
  rulings at court (estate and granary effects echo into the levels, and cases may name a level directly);
  events attended; rides; and chance, told as one small story. Each level drifts back toward the middle, and
  hard toward it past 75 or under 22, so nothing keeps without upkeep and nothing is hopeless.
- **Out again**: the town's mean pulls Commons (so Approval), the wall pulls the Host estate, heart the Church,
  trade and order the Nobles; trade and the tax order scale the week's taxes; `Game.host()` gives the battle its
  numbers (700 and the levy), strength (levy, drill, wall) and morale (heart and bread), folded into `Game.combat()`.
- **The Chamberlain's ledger** is a picture of the town, not a table: the keep, the seven districts, the river.
  Chimneys smoke with trade and bread, sick houses carry a red cross, tents stand on the Fair Green until Fen
  Row is built, scaffolds rise where a work is under way and the finished thing stands there afterwards, the
  watch walks, the dole line forms, the League's toll-boat sits on the river, flags are red and gold, festive or
  black. Tap a district for how it fares and what may be done there. The six bars are below it.
- **Works** (from day 4; one gang of masons, two from day 9): loft on the tithe barn, conduit, watch-house and
  lamps, second mill wheel, the East Gate, market hall, sick-house, second forge, Fen Row, bridge, school,
  fair-day charter, beacon. Paid for when begun, two to five days, a lasting nightly effect, a place in the town.
- **Standing orders** (from day 5; three settings each, three days between changes): the bread dole, the tax,
  the market tolls, the watch, the levy, the curfew. Each helps one level and costs another, or costs crowns or
  grain. Some bring a petitioner to court after a few days (the midwife and the curfew; the wives of the levy).
- **Stewardship** (from day 8; two at a time): a named person lent to the town for two to four days: Ser Wat to
  drill the levy, Father Anselm to the sick, Master Reed to the wells, Ser Bryn to the watch, Ser Humphrey to
  the toll-men, Mistress Brask's soup pot, Hale Garrick to the arms, Lady Crowe after hoarders, the Queen among
  the Fen folk, Pip in the market, Brother Oswin to count the stores, Joss Harrow to dig the commons. Each
  comes back with a short story.
- **Matters for the king's word** (from day 5; at most one a morning, never on a battle day): fever, fire, rats,
  forty more from the Fen, smut in the wheat, no bread by noon, the salmon run, a ship past the blockade, the
  orchard, dressed stone. Two or three choices; unanswered by nightfall, a matter settles itself by its default,
  seldom well. Some come back at court days later (`r_*` cases, in `GameData.C`).
- **The morning**: `Realm.report()` gives the Chamberlain's lines for the morning word: what fell and why, what
  rose and why, the night's story, the one thing wanting a decision, and one good thing kept for the end. After
  day 28 the ledger is in the Queen's hand and the town flies black.
- **Taught one at a time**: the ledger on day 3, works on day 4, orders and matters on day 5, stewardship on day 8.
- **For the town's dressing**: `Realm.look()` (contract at the top of the file) and `Realm.on('change')`;
  `Realm.say(kind)` gives citizens a line about the state of things. Flags `realm_*` and `work_*` are published
  every night for cases and events to read.
- **Checked** by `tools/realm-check.js`: simulated months under neglect, a generous king, a miser and a steward.
  Not yet played by hand; the town does not yet dress itself from `Realm.look()`.

## 18. The Chamberlain (BUILT, first version)

Ambrose Thistlewood is the game's menu, tutor and narrator, and he is a person in the castle first
(`hd/js/game_advisor.js`, global `Advisor`; the words are the story's, in `GameData.AMBROSE`).

- **A person.** He is on the household roster with his own timetable, his chamber on the royal floor
  (`GameBeds['Ambrose Thistlewood']`: bed, desk, his chair, and the king's chair by his fire, where the king may
  sit and talk), a ledger under his arm and keys at his belt. He can always be found: the household page of his
  ledger says where anyone is and lays the way to them.
- **Company is the king's choice.** Ambrose walks with the king or does not; none, two or four knights come
  along, inside the castle as well as in town. Companions follow across doors, stairs and the town gate at a
  polite distance, keep out of doorways, and wait outside the bedchamber and the bath with a line.
- **The bell.** The round button in the corner rings for him. He comes from where his timetable has him, by the
  real doors, after a time that depends on the route (1.5 to 16 seconds), and says something. When he is beside
  the king the same button (or a tap on him) opens the ledger.
- **The ledger is the menu.** The morning word; What should I do?; the day's business (roll, red box, events,
  rides, battle); the realm; the household; Take me to...; the map and letters; skills; company; a word with him;
  sound. Other systems add pages with `Advisor.add({ id, label, hint, order, when, open, badge })`. Everything in
  it is also reachable in the world without him.
- **The way.** `Advisor.guide(target)` lays gold chevrons on the floor to the next door or stair, an arrow at
  the edge of the screen when it is out of sight, and a marker on the destination, across areas and into the
  town and back. Asked to "take me there", he walks ahead and waits at doors. The line under the clock says
  where the way leads; a tap ends it.
- **Teaching.** There are no tip boxes. Each mechanic is explained once, by him, the first time it matters: as
  a speech bubble when he is beside the king, as a note "from the Chamberlain" on the strip when he is not.
- **The first days are led.** Day 1: his word at the chamber door, breakfast with the family in the solar
  (a scene, where it happens), a short court, the red box, a walk through the house and down to the town with
  his remarks, the household's presentation, dinner, bed. Day 2: the nursery before dawn, two matters at court,
  the ride for the feverwort (playable, or told at the gate), and home to the sickroom. The line under the clock
  always carries the current soft objective; nothing is forced, and leaving one alone earns a warm remark, once.
  After day 3 the guidance loosens to suggestions.
- **Scenes.** Long conversations (`GameData.SCENES`, played by `GameUI.scene`) appear in a panel at the foot of
  the screen: a speaker, a paragraph at a time, then replies. They change tone, flags and memory, never the
  plot. A scene on the court roll is heard at the throne; one that belongs elsewhere (the breakfast, the
  sickroom, the chapel) waits at its place or with its person, with a marker, and is still on the roll if the
  king never goes.
- **After the twenty-eighth day** he is gone. The bell becomes "Ledger" and Wilf carries the book; the Queen
  gives the morning word; Alys, Wilf, the Queen and Pike speak the lines he used to (`GameData.AFTER_AMBROSE`);
  his chair by the fire is empty and can still be sat beside. Nothing the menu did is lost.

## 19. Life in the castle (BUILT, first version)

`hd/js/wardrobe.js` (`Wardrobe`) and `hd/js/game_life.js` (`Life`), loaded last by `hd/king.html`. Rule of this
layer: things happen in the room, not in menus. A small tag over the thing, a tap, a line of text over the place
it happened, and something visibly different afterwards.

- **Wardrobe.** 58 garments in five slots (head, mantle, body, legs, carried thing), drawn in code on the king's
  sprite by `Sim.dress` (a hook in `sim.js` that only runs for a person with an `outfit`). Ten named sets: the
  court robes, the old campaign coat, hunting greens, feast-day scarlet, mourning black, the nightshirt, coronation
  gold, the townsman's hood, the armour, the Aurenne fashion. The look is saved in `Game.S.outfit` and worn in
  every area of `king.html`. The wardrobe is a room off the king's chamber (`GameBeds.wardrobe`): sets hang on
  stands, tap a stand to put it on, tap the glass to mix pieces with a live figure.
- **Clothes are read.** `Wardrobe.tags()` gives what the outfit says (plain, martial, splendid, mourning, hooded,
  night, hunting, foreign, armoured, crowned, festive, ridiculous). Once a day per place (court, town, feast,
  family supper) somebody notices, with a small effect. The hood sets flag `incognito` while in town.
- **Getting clothes.** 38 at the start; 13 in the town's shops (`Wardrobe.SHOP`, `Wardrobe.grant(id)`); the rest
  given or earned by flags (`gift_skarn`, `gift_saltmere`, `gift_tam`, `battle1`, `m:wolves:success`,
  `life_fished`, `life_ale`).
- **The morning.** Alys Fenn opens the shutters (the room goes from night to day), says one line that knows what
  happened yesterday and what the story holds for today, lays out a set (accept, choose your own, or stop
  fussing), and offers three breakfasts that depend on the granary, or what the garrison has; in the hall or on a
  tray. From the third morning one tap, "The usual, Alys", does it all.
- **Dinners.** Each evening is a family supper (solar, short and warm), the hall dinner (as before) or a great
  dinner (40 crowns, the whole household, a guest of honour at the right hand, a toast, something happens). Set
  for the week through Ambrose or the steward's ledger; `GameStaff.tonight` seats the household.
- **Small things.** 116 interactions across sixteen areas (fires, windows, books, the hound, the chronicle, the
  garden bed, chess against the empty chair, hide and seek with the children, sparring, fishing). Several
  remember: the garden bed grows over days, initials stay carved, the chronicle and the 44 library lines are
  read in order, chess, sparring and dice keep score, the hound keeps count, a dropped coin is found next day.
- **People.** Tapping a named person offers verbs beside them: walk with me, how is your day, take the afternoon
  off, fetch.
- **Checked** by `tools/life-check.js`. Not yet played by hand. `adventure.html` and the battle pages do not yet
  draw the outfit.

---

## 20. Voices: what everybody says (BUILT, first version)

`hd/js/game_talk.js` (global `Talk`) chooses what a person says; the lines are written in `talk_lines.js` (family,
Chamberlain, council, knights), `talk_house.js` (service, chapel, garrison, and the pools the whole castle draws on),
`talk_town.js` (Underwall, and the rumours for the morning word), `talk_between.js` (overheard exchanges) and
`talk_trees.js` (dialogue trees). `tools/talk-check.js` counts them, checks them and prints a reading sample.

- **The story is fixed, so talk is keyed to the day.** Every line carries tags, and most reactive lines are tagged
  with the day or days on which that thing is what everybody is talking about (`d=2` the fever, `d=8` the first dead,
  `d=22` the carts, `d=23` "Bo"). What varies is read second: how that person feels about the king (Approval and
  their own estate, their own leaning, kindness or insult remembered), the hour and what they are doing, petty
  rulings and the realm's state (`f:weir_low`, `f:realm_hungry`), the king's manner, his needs and clothes, who
  walks with him, and how often he has spoken to them today.
- **Secrets.** A line that names Ambrose is never said after day 28 unless it is tagged `grief`. Nobody but Wren,
  Ambrose, the Queen, Lady Crowe and Anselm himself speaks of the chapel, and those only from day 25, obliquely:
  the board must go on deceiving Drossen. From day 29 everyone has grief lines of their own.
- **Hooded**, townsfolk speak about the king and not to him, by how they honestly feel.
- **Trees** deepen people and never move the plot: an option changes the reply, gives a little warmth once, and
  sets a `tk_*` flag that later lines and branches may read.
- The contract with the other layers (`Talk.line / tree / between / verbs / react / remember / heard`) is at the top
  of `game_talk.js`. To add lines, append to the blocks in the `talk_*.js` files: one line each, `tags| text`.


### 20.1 Second tranche: personal threads, ambient talk and running pairs

- **Threads** (`Talk.thread`, files `talk_threads_*.js`): seventy-five ordinary people (thirty-four of the household,
  forty-one of the town) each have a small story of their own told in three to five visits across the month: a
  beginning, a turn and an end by day 31. A visit is one phone screen of telling, two or three answers and a short
  reply. Visits open on fixed days that follow the spine, one a day at most, and a king who comes late hears the
  earlier parts in order. Each answer sets `tv_<key>_<n>`; a remembered answer sets `tm_<name>` (later visits and
  tap lines read it); the last visit sets `th_<key>` and usually a named flag for the pay-off. Threads never move
  the plot. `Talk.threads(ctx)` lists who has something new today (for a mark over the head and for the
  Chamberlain's menu); `Talk.tree(person, ctx)` returns the visit when one is due, with `thread, title, visit, of`.
- **Ambient lines** (`Talk.mutter`, `talk_ambient.js`): one short line to float over a head, under fifty characters,
  never addressed to the king: street cries by exact trade, children, elders, tempers, hours, places, the story's
  days, grief; castle kinds and named people. `Talk.ambient(person, ctx)` returns one or null, never the line that
  person or a neighbour has just said.
- **Exchanges** now run in pairs who know each other: `wed` (man and wife of one house), `kin` (two of one house),
  `job:<trade>` for an exact trade on either side, and `at:<place>` for the well, market, church, smithy, quay,
  green and tavern. The household's own life runs through them day by day: Gil and Clary, the kitchen wedding,
  the butter war, Jess's letters, the fool's song, the chapel's third voice, the children's escapes.
- The household's small plots are consistent across lines, exchanges, threads and trees; the list of them, with
  their days, is the comment at the head of `talk_threads_house.js`. New writing should keep to those days.
- `tools/talk-check.js` plays every thread through the month three ways and from a late start, checks that each
  begins on its day, advances and ends, that ambient lines fit a bubble and keep the secrets, and prints the counts.

## 21. The railroad: one thing at a time (THE CURRENT DIRECTION; supersedes sections 3, 4 and 11 where they disagree)

The owner's ruling: this is a **linear game set in a castle you can walk about**, not a life sim. Day one is the template and must
not change in feel. The words for every decision here are clarity, simplicity, elegance: the player never wonders what to do next,
and is never asked to do two things at once unless the Chamberlain says plainly that it is a choice.

### 21.1 The day is a row of phases

| Phase | Clock shown | What happens |
| --- | --- | --- |
| `wake` | 06:00 | Alys Fenn, clothes |
| `breakfast` | 07:00 | **With the family, every day.** Usually the solar; some days the Great Hall (day 2), with the family at the high table |
| `court` | 08:00 | Holding court (the staged court) |
| `freeA` | 10:30 | First free period. The Chamberlain lays out what there is; the player picks |
| `brief` | 13:00 | The Chamberlain (or whoever brings the news) says what has happened and why it matters |
| `prepare` | 13:00 | Walk to the **armoury**: choose weapons, choose who rides with you; some days fetch horses from the **stable** |
| `ride` | 13:30 | Walk to the bailey gate and leave. The adventure (no clock shown) |
| `debrief` | 17:00 | Back at the gate: the people who rode talk it over; the household reacts |
| `freeB` | 17:30 | Second free period: the family, the people, the evening's event |
| `supper` | 19:00 | With the family (or the event's feast) |
| `night` | 21:00 | Cosy things: a bedtime story for the children, a word with the queen |
| `sleep` | 22:00 | Bed; the morning |

- **No running clock and no time pressure.** The clock only moves when a phase ends. Needs no longer decay with time; meals, bath and
  bed still fill them. The strip shows the phase and one line: what to do now.
- **Moving on is always asked.** When a phase's business is done the Chamberlain asks "Ready for …?"; a yes points the arrow at the
  next place and the player **walks** there. Teleporting is only for adventures, battles and the few scenes that need it.
- **Free periods.** At the start of each the Chamberlain presents the day's offers (three or four, never a long list), by tier.
  The player may do any of them, in any order, each once, or none, then says he is ready. Fast-forward is always on offer
  ("Straight to the ride", "Straight to supper").
- **Battle days** (one a week: days 7, 14, 21, 28 or as section 9 has them) take the whole day: breakfast, a council of war in the
  hall, arming, the march; on the field the king walks freely along the line, gives the speech (dialogue choices), and gives the
  word to charge when he chooses. Afterwards the field, the dead, the ride home, a quiet supper.
- Day 1 keeps its script and gains the two free periods and the Chamberlain's explanation that every day has this shape.
  Day 2 is plain: breakfast in the Great Hall with the family (Wren is feverish and absent; the queen says so), court, a free
  period the Chamberlain calls free, the ride for the feverwort, the evening. No dawn summons, no nursery errand before court.

### 21.2 Tiers of story

1. **The main plot**: Drossen. Told in the briefs, the adventures, the debriefs and the battles. The player must be given plain,
   early, personal reasons to hate them (what they do to villages, to prisoners, to children, to their own), shown on rides and
   brought to court by the people it happened to, never only reported.
2. **Court stories**: single cases as now; some are arcs that return across days.
3. **Side plots** (ten to fifteen): arcs that start at court and spill out into **appointments** in a free period ("Mistress Colley
   asks a word, in the cloister") and sometimes into a ride. Clean, human, one twist each, never convoluted.
4. **Family stories**: one arc for each of the Queen, Tam, Wren, Ada (through Dame Ottilie and the nursery) and the Dowager if canon
   has one; five or six short sittings each, untimed, taken in free periods: a walk on the wall, the view behind the town, teaching
   Tam the sword (the king as teacher), reading with Wren.
5. **Stories of the people**: the same for staff and townsfolk (a dozen people, three or four sittings each).
6. **Events** (fifteen to twenty across the month): things happening in the castle and the town in a free period or at supper:
   a lantern night in the court, a great communal supper with townsfolk on day 3, a fair, mummers, a wrestling match, a wedding.
   The place is dressed and lit differently, people stand about and can each be talked to. No new mechanics.
7. **Standing activities**, always available so a period is never empty: weapons practice, teach Tam, a hunt, the bath, a walk in
   the town, the map table.

Sittings are short: a walk or a seat, a dozen lines in bubbles, one or two choices of manner. They are told in the world.

### 21.3 Adventures are the core

- One a day. Each has a preamble (brief), preparation, the ride, and a debrief; they tell the main plot and build to each battle.
- **Preparation**: in the armoury the king takes weapons off the wall and names his companions. Knights have a name, a character, an
  ability in the fight, and a state: a knight who goes down is dragged clear, never killed, and is laid up for some days.
- **Weapons unlock slowly.** Day 1: Greatsword and Ball & chain only. The rest arrive through the story (a gift, a find, a lesson).
- **Training is in the world**: a proper training hall in the castle with the master-at-arms (Hale Garrick), not a separate instance.
- **Horses**: a stable in the bailey; on some rides the party is mounted (hold and drag to ride as to walk; tap to dismount).
- Rides grow from one skirmish (the boars) to full dungeons: several rooms or stretches, mixed enemies, a captain at the end.

### 21.4 Who owns what in code (so several hands can work at once)

- `game_phase.js` (`Phase`): the row of phases, the clock by phase, "ready?", the free-period chooser, fast-forward.
  `Phase.cur()` → id; `Phase.day()`; `Phase.next()`; `Phase.on(fn(id, prev))`; `Phase.provide(fn(period, day) → offers)` where
  `period` is `'freeA' | 'freeB' | 'night'` and an offer is `{ id, tier: 'plot'|'family'|'people'|'event'|'activity', title, who,
  where, blurb, run(done) }`; `Phase.brief(fn(day) → scene or null)` and `Phase.debrief(fn(day, result))` for the adventure's ends.
  State in `Game.S.phase = { id, done: {} }`.
- `game_stories.js` (`Stories`) with data in `story_*.js`: tiers 3 to 7 and the main-plot briefs and debriefs; registers itself
  with `Phase.provide`. `Stories.offers(period, day)`, `Stories.run(id, done)`, progress in `Game.S.stories`.
- `game_prep.js` (`Prep`) and `game_squad.js` (`Squad`): armoury, companions, stable, weapon unlocks (`Game.S.arms`), the walk out.
  `Prep.begin(missionId, done)`; `Squad.all()`, `Squad.fit(day)`, `Squad.pick(names)`, `Squad.down(name, days)`.
- `audio.js`: a tune per day for the castle, a pool for rides by intensity, a pool for battles.

### 21.5 Additions (the owner, later the same day)

- **Every day that is not a battle day has exactly one ride**, and every ride has a good, stated reason and belongs to the main plot or
  a side plot. Early rides take about five minutes; by the third week they take ten to fifteen (several stretches, a captain).
- **Hale Garrick**, master-at-arms: loud, loyal, boisterous, fun. In the training hall in any free period; fusses over the king's
  recovery in the first days; turns up in the story throughout.
- **Existing writing is refitted, not thrown away**: the threads, trees, events, gossip and castle interactions are inventoried in
  `docs/WRITING.md` and delivered through the tiers of 21.2. `story_rides.js` (`Rides`) holds the plan of the rides: reason, brief,
  what is said on the way, debrief, links to plots.
- **Mini-games** for free-time activities, in the world (a picture-in-picture panel over the scene, never a full screen): visual,
  kinetic, short; a king who will turn his hand to anything. `game_minis.js` (`Minis`), offered through `Phase.provide`.

### 21.6 Sitting, dressing and gear (the owner, after the railroad was published)

- **The king sits.** At every meal, on the throne, at the map table, in a sitting, at an event's table, on a bench: he and whoever
  is with him are seated properly, on the seat, facing the right way. Sitting down, getting up, lying down and rising from bed are
  short eased movements (a few tenths of a second), never a pop. This holds for everyone, and above all for the player's figure.
- **Dressing is seen.** When Alys offers clothes the king turns to face the player (or a close picture of him is shown), each outfit
  can be tapped to see it on him, and one button goes on. A wardrobe stands in the king's bedchamber and can be used at any time.
- **Fifteen or so outfits for the king**, all everyday clothes at the start (no armour among the first choices). The first battle
  dress comes on day 1 (from Garrick, before the first ride). The rest are earned at intervals: given by people at the end of their
  stories, at appointments, brought back from rides, for a battle won.
- **Gear in the preparation.** In the armoury the king also chooses what he wears to ride, and what his companions wear and carry.
  New kit arrives through the story, said aloud by Garrick ("these came in from…"), never chests or drops. Choices are real but
  light: a few named sets per knight with one plain difference each.
