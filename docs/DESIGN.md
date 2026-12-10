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
Meanwhile the kingdom of Drossen is eating its neighbours, and once a week the story comes to a head
in a massed battle that you fight in yourself. Three phases, one loop: **rule, live, fight**.

### Pillars

1. **You are served, and you are responsible.** A life sim where you never cook your own dinner, but
   forty people's days are built around yours, and two hundred more live with your decisions.
2. **Decisions echo.** Nothing at court is a one-off. Petitioners come back. The town remembers.
3. **The king fights with his hands.** No auto-hit. The twelve physical weapons are the verbs of both
   the adventures and the battles.
4. **A place that is really there.** One Euclidean castle, one town at its gate, named people with
   beds and routines. If someone is at dinner, their bed is empty.
5. **Thirty days, then an ending.** A complete arc that we pad with content later, not an endless sandbox.

### Voice

Self-serious on the surface, dry underneath. The world never winks; the people in it are simply
human. Heralds announce a dispute over a goose with full ceremony. The captain of the guard
disapproves of everything, including this. Nobody says anything modern, nobody mugs for the camera,
and the funniest lines are delivered with complete sincerity. When the war arrives it is played
straight, and the comedy thins out rather than stopping: it is how these people cope.

Rules of thumb for writers: short sentences; concrete nouns (geese, weirs, salt, boots); titles and
ceremony taken seriously by everyone except the reader; one joke per card at most; never a joke on a
card where someone has died.

### Realism

Realistic medieval for the whole thirty days: bandits, wolves, weather, taxes, rival kings. No magic,
no monsters. The later twist (the true enemy is magical, the king gains a magic weapon) is **seeded
only**: three or four things in the last ten days that do not quite add up (section 9.6).

---

## 2. Canon

### The realm

| | |
| --- | --- |
| Kingdom | **Harrowmark**: small, hilly, wool and barley, good soldiers, bad roads |
| Castle | **Harrow Keep** (castle layout 3: great tower, north range, west range, barracks, chapel, bath house, court, lower bailey, garden terrace) |
| Town | **Underwall**, grown up against the east wall; about 150 people |
| The army | **The Royal Host**, quartered at Camp Hollin, a day's march away. Its soldiers are their own people, not townsfolk, so battles never empty the town |

### The king

**Edric III, "the Soldier King."** Second son. Spent twenty years on campaign as a captain in his
father's wars and was good at it. His elder brother, King Aldwin, was killed last autumn by a boar he
had been told not to annoy. Edric has been king for six months, sits a throne like a man waiting for
a horse, and privately believes most problems can be solved by going there and hitting them. The
court finds this alarming. The town rather likes it.

### The household (named staff; everyone has a bed and a routine, section 5)

Family and court:

| Name | Role | Note |
| --- | --- | --- |
| Queen Elinor | The queen | Born in Aurenne, niece of its queen. Cleverer than Edric and both know it. Runs the household's politics |
| Princess Wren (12), Prince Tam (8) | The children | Wren reads everything; Tam wants a sword |
| Lord Aldous Finch | Chancellor | Presents the petitions. Thirty years in office under three kings. Thinks in precedents |
| Ser Humphrey Gault | Treasurer | Says no. The ledger is his whole personality |
| Lady Sabine Crowe | Keeper of the Seal | Letters, envoys and what people say when they think no one listens |
| Father Anselm | Chaplain | Kind, vague, surprisingly well informed |
| Master Lorcan Reed | Physician | Prescribes rest, broth and not doing that again |
| Rowan Tuck | Herald | Announces everything, including dinner |
| Pip | The fool | The only person allowed to tell the king the truth, and overuses it |

The household knights (adventure companions, battle captains):

| Name | Note |
| --- | --- |
| Ser Bryn Oakes | Captain of the guard. Served with Edric for twenty years. Disapproves of everything. Teaches the weapons |
| Ser Isolde Marrin | Young, brilliant, reckless. Will be the best of them if she lives |
| Ser Wat Dunmore, "the Wall" | Enormous, carries the shield, takes everything literally |
| Ser Corwin Hale | Bowman. Sardonic. Keeps count |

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
| Hale Garrick | Blacksmith of the keep | Smithy loft, bailey |
| Dunstan Reeve | Stable master (and grooms Kit and Rafe) | Stable loft, bailey |
| Greta Voss | Bath-house keeper | Bath house, RC0 |
| Serjeant Hob Carter | Serjeant of the garrison | Barracks, BK0 |
| Twelve men-at-arms | Garrison: gate, walls, tower, cells, on three watches | Barracks dormitory, BK0 |
| Maud Kettle | Gaoler | Guard post, W-1 |
| Two brothers of the chapel | Sing the hours, tend the tomb | Vestry, CH0 |

About 48 people. The existing castle areas already place roughly this many anonymous figures; the
life sim replaces them with this roster.

### The neighbours

| Realm | Ruler | Character | What they want |
| --- | --- | --- | --- |
| **Drossen** (north-east, black and red) | King Osric Vane | Disciplined, humourless, expanding. Has swallowed two marches in three years and calls it "restoring order" | Harrowmark's border towns, then Harrowmark |
| **Aurenne** (west, blue and gold) | Queen Maud | Old, rich, proud. The queen's aunt. Will help, eventually, at a price, after being asked properly | Deference, trade terms, a royal marriage for Wren |
| **Saltmere** (south, sea-green) | Duchess Ilse | A merchant duchy with a navy and a ledger. Sells to both sides | Money, and to back the winner |
| **The Skarn clans** (northern hills, undyed wool) | Thane Brannoc, first among several | Raiders and herders. Hold the Greywall passes. Hate Drossen slightly more than they hate Harrowmark | Grazing rights, respect, the return of a stolen standard |

Drossen's field commander, and the face of the enemy before Osric appears, is **Marshal Kell
Varrow**: courteous, precise, and always exactly as cruel as the plan requires.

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
| **Pell's Ledger** | 5 | The tax collector Osbert Pell is efficient and hated. Complaints, then a counter-ledger, then Gault defending him, then what the money was really for. Corruption, but whose? |
| **The Widow's Son** | 3 | Agnes Thorne's only son was pressed into the Host illegally. Release him and others ask; refuse and she stands silently in the court every morning |
| **The Steward and the Cook** | recurring, at dinner | Pike wants economies; Brask wants butter. The king is asked to rule on the status of butter. It escalates |
| **The Man in the Third Cell** | 4 | A poacher, says the gaoler. He has a Drossen accent and soft hands. What you do with him matters in week three |
| **The Fenwick Road** | 6, main plot | Refugees, then a delegation, then the plea for help. Section 9 |
| **The Drossen Envoy** | 5, main plot | Courteous demands that grow by one clause per visit |
| **The Clan Standard** | 3 | A Skarn standard has hung in the great hall for sixty years as a trophy. The clans would like it back. So would nobody at court |
| **The Aurenne Match** | 4 | Queen Maud proposes a betrothal for Princess Wren. Wren has read the treaty and has notes |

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
| Day 5 | The Aurenne envoy arrives with the marriage proposal; a formal audience and a feast |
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
| 15 | The Thane's Hunt: hunt with Brannoc of Skarn, and do not embarrass him | Greywall | The Clan Standard storyline |
| 18 | Foragers: drive a Drossen foraging party off a farm | Greenwood | A messenger |
| 22 | The Night Road: bring the Fenwick survivors through the pass | Greywall | Main plot |
| 24 | The Strange Stone: something the miners found (first hint; section 9.6) | Old Workings | Brother Oswin |

---

## 7. The training room and the twelve weapons

The barracks training room and the drill ground in the bailey. **Ser Bryn Oakes teaches one weapon
per lesson**: a short card explaining the gesture, a practice task on dummies, a pass condition. A
lesson takes one game hour and raises Spirits and the Host's regard. Only learned weapons can be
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

- Each neighbour has a **standing** with Harrowmark (−100 to +100), a **stance** word derived from it
  (hostile, cold, wary, cordial, allied), and a marker on the table. Drossen also has **reach**: the
  land it has taken, redrawn on the table each week, creeping toward the castle.
- **Once a day** (in the 11:00 block, or skipped) the king may take **one action**: send a letter
  (choose its tone), send a gift (Treasury), send an envoy (a named courtier is away for two days),
  offer or refuse terms currently on the table, or ask Lady Crowe what she has heard (information
  instead of movement).
- **Replies come back through court**, two to four days later, as messengers and envoys: the
  mini-game and the morning session are one conversation. A letter's effect depends on what else you
  did meanwhile (Aurenne reads your marriage answer; the clans hear about the standard; Saltmere
  counts your treasury).
- **What standing buys**: allies appear on the field. Aurenne's knights, Saltmere's crossbows (hired
  or loyal), Skarn clansmen at the pass. Battle 4 is fought with whatever the table says on day 27.
- Drossen's standing is not there to be won. It measures how long Osric bothers to pretend; lowering
  it early brings battles forward in ferocity, raising it costs concessions that the town notices.

---

## 9. The thirty-day story

### 9.1 Premise

Drossen has taken the Vale March and the Fen March in three years, each time after a border dispute,
an offer of "protection" and a quick campaign. Harrowmark's border town of **Fenwick** is next. The
old king ignored it. The new one is a soldier with a small army, an empty-ish treasury, three
neighbours who could help and have reasons not to, and a court that would like him to stay on the
throne and off his horse.

### 9.2 Week one: the complaint (days 1–7)

Learn the castle, the household and the routine. Court is domestic: the weir, the goose, Pell. The
Drossen envoy's first visit is all courtesy: a border "clarification". Refugees from the Fen March
appear in the town on day 3; a Fenwick alderman petitions on day 4 and is easy to put off; on day 6
he returns with the town's seal and the news that Marshal Varrow has invested Fenwick with a
flying column. The war council (Finch: write to Osric; Gault: we cannot afford it; Bryn: we cannot
afford not to; the queen: write to my aunt *and* go).

**Battle 1, day 7: the Relief of Fenwick.** About 100 a side. A raiding column strung out around a
small walled town; the Host arrives at dawn. Open field, haystacks, a stream: the existing
battlefield. A battle the player should win, which teaches regiments, volleys and where the king is
useful. Varrow withdraws in perfect order and sends a polite note.

### 9.3 Week two: the price (days 8–14)

Victory costs money and makes the king popular in the town and a problem everywhere else. Osric's
envoy returns with an indemnity demand. Aurenne's marriage proposal becomes pointed. Pell's Ledger
breaks open (the missing money went on Fenwick's walls, or into a pocket: the player's earlier
rulings decide which is true). The tourney, the fair, the stable fire. Drossen's reach on the map
table jumps: they have gone round Fenwick. Messengers report the Host's scouts driven in at the
river.

**Battle 2, day 14: Stag Ford.** About 200 a side. Drossen forces the river Harrow at the only ford.
New field: the river across the middle, the ford a choke point, reeds and a mill. Hold the crossing
or counter-charge through it. Saltmere crossbows on your side if hired; Drossen's first heavy
cavalry. The king's weapons matter at the choke. A hard win or an orderly loss: either way Drossen
is across the river somewhere by nightfall, and the story continues from both.

### 9.4 Week three: the hills (days 15–21)

The war is now inside Harrowmark. The clans come to dinner; the standard must be settled; the hunt
with the thane. The attempt on the king's life (day 19) and what the man in the third cell turns out
to be. Town approval is under strain: prices, refugees, the levy. The red box is all requisitions.
Varrow's main body takes the long way round, through the Greywall.

**Battle 3, day 21: Greywall Pass.** About 300 a side, at dusk into night, in the mountains. New
field: a narrow valley, a walled sheepfold, boulders, torches and watch-fires. The clans join one
side or neither, according to the map table: with them, they pour down the slopes at the turn; without
them, the player holds the fold against the odds. Varrow commands in person and can be reached. He
is captured, killed or escapes (three different week fours).

### 9.5 Week four: under the wall (days 22–30)

Osric comes himself with everything. The countryside empties into Underwall; the town the player has
been walking through all month is crowded, frightened, and exactly as loyal as the month has made it.
Every open storyline lands: the weir matters because of where the river now runs past the field; the
widow's son is in the line; Pell's money is, or is not, the wall. The long eve (day 27): the last
great dinner, everyone in the hall, each with one line that depends on what you did.

**Battle 4, day 28: the Field Under the Wall.** 300 and more a side in waves, in front of Harrow
Keep with the town and castle on the skyline. Allies arrive as the map table earned them, in the
order the story needs: Aurenne's knights late and magnificent, Saltmere's ships' crews if paid, the
clans if honoured. The Commons estate sets the steadiness of the town levy on the wall (they are
figures on the rampart, cheering or silent; they do not fight in the field). Osric Vane takes the
field with his guard in the last wave. The king and his four knights meet them.

**Days 29–30: the reckoning.** The dead are buried; the last court judges the prisoners, the
traitors and the goose; the map table is redrawn; the ending names the king by his manner and tells
each estate's verdict, the town's, and the household's. Win or lose the last battle, there is an
ending: victory, a negotiated peace under the wall, or a king who holds his castle and little else.

### 9.6 Seeds for the twist (do not pay off inside the thirty days)

- Day 11: the lost miners in the Old Workings stopped digging and will not say why.
- Day 19: the assassin did not fear being caught. He seemed surprised to be asked why.
- Day 21: Drossen's front rank at Greywall does not break when it should. Bryn says so, once, and
  does not raise it again.
- Day 24: the Lodestone. It was in the mine. It is warm. Iron leans toward it across a room.
- Day 28: Osric, beaten, is relieved. "Then it falls to you. I did try to be in time."

The sequel hook: Drossen was not conquering its neighbours. It was gathering them.

---

## 10. Phase three: battles

BUILT as a test (`hd/battle.html`): two armies of 100, 200 or 300 in six regiments, swordsmen,
spearmen and archers, volleys, the king on the field with the twelve weapons.

To become the story battles it needs:

1. **Sides and names.** Harrowmark (red and gold) against Drossen (black and red), not England and
   France. Named regiments and the four knights as captains.
2. **A deployment phase.** Before the horns: a simple screen to place the six regiments on three
   lines and pick the king's weapon and companions. One meaningful minute, not a strategy game.
3. **The king matters where he stands.** Regiments near the king hold longer (morale aura); the
   **War drum** and **Horde** make that literal. Cut off, he can be brought down: carried from the
   field, the battle continues without him at a penalty.
4. **Morale and rout.** Regiments break and run rather than dying to the last man; the Host's
   estate value sets starting morale. Charges should have impact (backlog).
5. **Four fields**: Fenwick (the existing field), Stag Ford (river and ford), Greywall (night,
   valley), Under the Wall (castle and town behind). Each with one set-piece moment written in
   section 9.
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
- **The guided first day** is the tour of the castle, about half an hour, and it is the real game, not a
  tutorial level: the "what now" line under the clock names one thing at a time and where it is
  (breakfast in the great hall, first court, the red box, Ser Bryn in the training room, the town by the
  east gate, the great dinner, the bath, bed). Each step is completed by doing it; none is forced.
- **The guided first week**: day 2 the first ride (a mission taken on at court), day 3 the town alone,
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
