# King Simulator — handoff notes

This file is the handoff from the Claude sessions that built everything here. Read it before changing
anything; `README.md` describes each page in more detail. **`docs/DESIGN.md` is the game design**: canon
(names, kingdoms, staff), the three phases, every system, the thirty-day story and the build order.
New content must agree with it; if the owner changes the design, change that file too.

## What this is

Art and mechanics **tests** for a planned "king simulator": an isometric pixel-art life sim. The player
is a king with a large explorable castle connected to a village, populated by agent-simulated people.
It is meant to be played in phases: holding court and hearing advisors; ARPG-style adventures; and
massed battles against other kingdoms. A later story twist: the real enemies turn out to be magical,
and the king gains a magic weapon then. Early phases must feel different (no magic).

The first joined-up slices now exist (`hd/king.html`, `hd/village.html`, `hd/adventure.html`); the older
pages remain as self-contained mock-ups. The owner looks at everything on a phone.

## Hard rules of the project

- **No image assets and no build step.** Every pixel is generated in code. Plain `<script>` tags, no
  modules, no dependencies. Pages must open from `file://`.
- **Touch first.** Hold a direction to move, tap to walk, smooth pinch zoom (never stepped zoom).
- **Keep old work.** When a design is replaced, store the old one under a new file name (see the castle
  layouts) rather than deleting it. Do not rename or drop features the owner liked without being asked.
- Do not open a pull request unless asked. Commit and push finished work.

## The owner's taste (learned the hard way)

- Wants the high-detail look of `hd/` (the low-res set at the repo root is "a great look, keep it in
  mind", but HD is the direction).
- Trees must have tapered trunks, not stacked cylinders.
- No auto-hit combat. Liked the physical, kinetic weapons; asked to keep **Momentum, Hammer throw,
  Horde, War drum, Ball & chain, Chain hook, Longbow, Greatsword, Fire pots, Lodestone, Leap maul,
  Launcher**. Renaming weapons caused confusion: keep these names.
- Castle: must not be "a big box" (wanted an L shape, sprawling); interiors must **physically match the
  exterior** ("Euclidean"); wants it large, tiered and vertical, with climbable towers, walkable walls,
  quarters for all staff, prison, dining hall, rec rooms, training room, royal bedrooms, gardens and
  courtyards, always richly decorated. Liked the interior furnishing and the courtyards.
- The old 3D battle prototype the owner once shared (`battle-test-4.html`, not in this repo) is context
  only. Do not port its code or its handoff notes.

## Map of the repo

| Path | What |
| --- | --- |
| `index.html`, `js/` | First low-res set: Town Square, Castle, Throne Room |
| `hd/index.html` | HD scenes: Market Square, Forest Trail, Clifftop Path, Deepwood Trail |
| `hd/combat.html` | Combat sandbox: twelve weapons plus six other control tests (`hd/js/combat.js`) |
| `hd/battle.html` | Massed battle using the same weapons (`BATTLE` flag in `combat.js`, `battlefield.js`, `troops.js`) |
| `docs/DESIGN.md` | **The design document** for the whole game |
| `hd/king.html` | **The king's day**: the castle with clock, needs, court, red box, meals, bath, bed (`game*.js`) |
| `hd/village.html` | The town of Underwall outside the east gate (`village.js`, `townfolk.js`) |
| `hd/adventure.html` | Adventure zones, missions and the training yard (`adventure.js`, `adv_zones.js`, `ADVENTURE` flag in `combat.js`) |
| `hd/castle.html` | **Current castle, layout 3 (Euclidean)**, as a plain art test without the game layer |
| `hd/castle_v2.html`, `hd/castle_v1.html` | Stored earlier castle layouts (share `castle_int.js`, `castle_throne.js`) |
| `hd/furnish-demo.html` | Gallery of the 115-prop furniture library (`hd/js/furnish.js`, global `Fz`) |
| `previews/` | Screenshots of each milestone |
| `tools/` | Playwright test scripts (see below) |

### HD engine (`hd/js/`)

- `engine.js` (`E`): software deferred renderer. A scene is built from textured quads, baked once into
  a G-buffer (albedo, depth, normal, flags) with a sun shadow map, banded and dithered lighting, point
  lights, AO and outlines. Each frame copies the bake and depth-tests moving pixels on top.
  Projection: `E.sx(x,y)`, `E.sy(x,y,z)`; depth is `x+y+z`; **only +x, +y and +z faces are ever
  visible**, so tall things belong against back walls and partitions across the view must be low.
  32 px per world unit horizontally, 40 px per unit of height.
- `tex.js` (`T`): procedural textures. Facade features are `{k:'win'|'awin'|'door'|'open'|'gothic'|'shop'|'glass', x:0..1, y, w, h}` in texels.
- `build.js` (`B`): boxes, gables, cylinders, cones, houses, trees, props; `B.block` registers nav obstacles.
- `sim.js` (`Sim`): people sprites and effects. `forest.js`: flora and the trail scenes.
- `kit.js` (`Kit`): castle building blocks — floors, walls, stubs, stairs, stairwells, portals, people,
  curtain walls with wall-walks, towers.
- `castle.js` (`Castle`): area runtime — bakes an area, height-aware nav grid, portals, staff routines.
  Test hooks on `window.__cs`.

### Castle layout 3

One master plan in one coordinate system, in `hd/js/site.js`:

- `Site.BLD`: footprints and storey heights of the six buildings (great tower T, north range N, west
  range W, barracks BK, chapel CH, bath house RC).
- `Site.DOORS` and `Site.STAIRS`: every connection, at one world position used by both sides.
- An "area" is a window onto the plan plus, optionally, one building cut open at one storey
  (`T0..T3`, `N0..N2`, `W-1`, `W0`, `W1`, `BK0`, `CH0`, `RC0`); outdoor areas are `court`, `bailey`, `garden`.
- Room contents: `Rooms[key] = { name, blurb, wallX, wallY, build(c) }` in `rooms.js` (twelve storeys)
  and `room_throne.js` (`W1`). Rooms add floors, partitions, furniture and staff only; site.js owns
  outer walls, portals and stairs.
- Grounds (walls, towers, court, bailey, garden, outdoor people): `site_out.js`.

To add a room or building: add it to `BLD`/`KEYS`, list its doors and stairs, register a window in
`Site.define`, then write `Rooms[key]`. Keep ~1.4 units clear at every door and stair arrival.

### The game layer (`hd/king.html`)

- `game.js` (`Game`): the saved state shared by every page, with no rendering: clock (a waking day,
  06:00 to 22:00, is 30 real minutes), four needs, four estates and the Approval made from them,
  treasury, granary, neighbours, flags, the queue of follow-up cases. `Game.choose(option)` is the
  decision engine (`fx`, `flags`, `later`, `tone`, `mission`). Saved in local storage (`soldierking.v1`).
- `game_data.js` (`GameData`): written content only: court cases (`C`, set down per day in `DAYS`),
  red-box writs, canon names for the castle's figures, what people say, menus, dinner seating and gossip.
  Week one (days 1 to 7) is written; later days fall back to leftover cases.
- `game_ui.js` (`GameUI`): the strip, parchment cards, usable places (`SPOTS`: throne, high table, bath,
  bed, map table, training room, gate), court, red box, sleep and morning.
- `game_staff.js` (`GameStaff`): the household timetable: seven blocks a day, how full each area is, and
  where each named person is. People do not yet walk between areas.
- `castle.js` hooks used by all of this: `Castle.on('update'|'draw'|'enter'|'tapPerson'|'portal', fn)`,
  `Castle.api` (king, staff, nearest, findPath, walkTo, enter, setTod, toScreen, mkStaff), `Castle.paused`,
  and per-person `.ctl` (the game layer steers them) and `.off` (absent). `hd/castle.html` loads none of
  the game files and must keep working without them.

## Testing

Chromium and Playwright are expected to be installed globally (`require('playwright')`). From the repo root:

```
node tools/castle-overview.js <area> out.png [wait ms]    # render a whole area, print page errors
node tools/castle-links.js                                # every portal has a partner and is reachable
node tools/castle-route.js '["d0","d3","s0"]'             # walk the king through named portals from the court
node tools/castle-walk.js <area> '[[x,y,z],...]' out.png  # walk to points inside one area
node tools/castle-nav.js <keys…>                          # flood-fill reachability per interior
node tools/castle-arrivals.js                             # arrival spots are clear of furniture
node tools/shot.js out.png [scene] [time] [w] [h] [zoom]  # screenshot an hd/index.html scene
node tools/battle-bot.js [weapon] out.png                 # run the battle with a bot
node tools/king-day.js [outdir]                           # play one day of king.html on a phone-sized screen
```

In `castle-links.js` the tower-roof stair (`s3`) is reported unreachable from the court's ground
portals; that is expected.

Always look at a screenshot after a visual change: errors-free bakes have still hidden things behind
roofs, put doors inside buildings and buried arrival points in furniture.

## State and backlog

Verified by script and by looking at screenshots, **not yet played by hand on a phone**: castle layout 3,
the king's day, the town, the adventure page.

What joins up today: `king.html` contains the castle and the town (east gate of the bailey, with a choice
of going alone or escorted). `adventure.html` loads `game.js`, so missions opened at court and lessons in
the training yard report back through the shared save when the pages are opened from the same place
(file or one web host). The published artifacts are separate hosts, so there the pages do not share a save.

Known gaps:

- Battles are not joined to the story: still England against France, no deployment, morale, watch mode or
  charge impacts; only one field. Greatsword is probably still too strong (also in missions).
- Staff follow a presence timetable but do not walk between areas; beds are scenery; no personal threads.
- The red box, map table and events calendar are first versions or planned: see `docs/DESIGN.md` section 13.
- Adventure: the king walks on flat ground (cliffs are scenery); only four weapons were bot-tested in
  missions and two of twelve lessons; `tools/battle-bot.js` wants weapon ids (`whirl`), not names.
- Town: no purchases; no dressing for market days or for the state of the granary.
- The west range's flat roof is walkable but nothing leads up to it; tower rooms are small.
- Outdoor bakes are heavy (court ~5.8M pixels) and re-bake when the light changes; may be slow on phones.

## Publishing

Earlier sessions published each page as a private Claude artifact for the owner to open on a phone.
Those links belong to the previous account and do not transfer. To republish a page, upload its HTML
as `index.html` together with the `js/` files it loads, keeping the `js/` folder. Remember that
`const Game` is not a `window` property by itself; `game.js` sets `window.Game` for pages that test for it.

## Update: the joined-up game (later sessions)

- `hd/war.html#1..#4` (`war.js`, `warfields.js`, `war_ui.js`, hooks behind `WAR` in `combat.js`): the four story
  battles with deployment, morale and outcome cards; reports through `Game.battleDone`. `hd/battle.html` stays the sandbox.
- `hd/js/game_story.js` (days 8 to 30, `GameStory`), `game_map.js` (map table), `game_events.js` (a daily event and
  overheard moments), `audio.js` (`Snd`, procedural music and effects), `game_staff.js` (now a persistent 52-person
  roster with beds, timetables and walking between areas).
- Town: seven districts, 213 citizens, forest surround (`Castle.backdrop`). A tiered hill-town rebuild with shops
  (`town_shops.js`) was in progress; the flat town is kept as `village_v1.*`.
- Adventures: 34 missions (`day`, `days`), twelve places, Prince Tam's rides; `Game.combat()` scales the king.
- More tools: `tools/king-month.js [seeds] [outdir]`, `tools/staff-check.js`, `tools/war-bot.js <n> out.png [weapon id]`,
  `tools/village-check.js`, `tools/adventure-bot.js <mission|all|lessons> out.png`.
- Publishing: one artifact holds `index.html` (a copy of king.html), `king.html`, `war.html`, `adventure.html` and
  `js/`, so the pages share one save.
- Known: Greatsword still strongest; 11 people sleep on bedrolls (a lodging building is wanted); the red box is
  empty about 8 days in 30; `castle-arrivals.js` reports three old BLOCKED spots (T1 s1, T3 s3, W-1 s4).
- Never `git stash` while workers are editing the tree.
- **The Lodgings (`LG`, areas `LG0`, `LG1`)**: an L-shaped two-storey building in the bailey against the north wall
  behind the barracks; door `d13`, stair `s5`. LG0: servants' dormitory, three knights' bays, common room; LG1: chambers
  for Gault, Crowe, Oswin, Finch and a guest. Brothers' cell in the chapel. On N2 the Chamberlain (Ambrose Thistlewood)
  has the first chamber inside the tower door and the king has a wardrobe room; family supper table in T2.
  `hd/js/game_beds.js` (`GameBeds`, loaded before `game_staff.js`) publishes beds, `spare`, `wardrobe`, `solar`.
- The story is now one fixed 31-day plot (`docs/DESIGN.md` sections 2 and 9): dialogue options change manner, not events.

## Update: the advisor, the realm, the wardrobe, talk and the hill town

- `game_advisor.js` (`Advisor`): Ambrose Thistlewood, the King's Chamberlain: companion, guide arrows, the ledger (the menu; other
  files add pages with `Advisor.add`), the summon bell. He dies on day 28; Wilf keeps the ledger after.
- `game_realm.js` (`Realm`): the kingdom simulation, shown in the town through `Village.dress(Realm.look())`; 13 works.
- `wardrobe.js` (`Wardrobe`), `game_life.js` (`Life`): 58 garments, Alys Fenn's morning, the dinner planner, 116 castle interactions.
- `game_talk.js` (`Talk`) and the `talk_*.js` data files: lines, trees, exchanges between people, 75 personal threads, ambient
  mutterings. `talk_wire.js` shows ambient lines and adds the ledger page "Who would have a word".
- Town: `village.js` is the terraced hill town; `town_shops.js`, `town_life.js`, `town_rooms.js` (five interiors, tappable goods).
- `game_ending.js`: the ending page once the `ending` flag is set (day 31), with continue or new reign.
- Tools: `advisor-check.js`, `realm-check.js`, `life-check.js`, `talk-check.js`. `adventure-bot.js wrens-fever` needs a 150 s cap.
- A playtest at phone size was done by a worker (screenshots `previews/playtest-*.png`). Fixed since: battle clock (hit-stop is
  limited when `BATTLE`), way home from rides, ending, guide and bubbles passing taps through, a 1.6x phone zoom in `king.html`.
  Still open from it: ledger has 12 to 14 tiles, crowded battle HUD in portrait, tone lines on fever days and after day 28,
  day 7 court says "short" but can carry follow-ups, realm ledger wording, Maren Dowe and baby Ada have lines but no figure.
- Published as one artifact (slug `06567cb1-f332-4820-b3e4-dc1deebdb9f5`): `index.html` (copy of king.html), `king.html`,
  `war.html`, `adventure.html` and every `js/` file those three load.

## Update: the staged court

- `hd/js/game_court.js` (`Court`, loaded last in `king.html`): holding court is played in the hall, not on cards. From 07:30
  townsfolk, courtiers and the day's petitioners walk in (crowd grows with Approval); sitting on the throne before eight
  offers a wait; each matter is called by the herald, the parties walk to the bar, speak a paragraph at a time in the lower
  panel `#cpanel`, advisers answer from their places, the ruling is a choice. Rulings go through the same
  `Game.choose` / `Game.take` / `GameUI.react('ruling')` as the cards. `GameUI.court()` hands over with `Court.sit(ctx)`.
- The old cards are kept: `window.COURT_PLAIN = 1` before load (or `Court.plain = true`) uses them; `tools/king-day.js` and
  `tools/king-month.js` set it. The sitting runs with `Castle.paused = true` and animates its own figures from the draw hook.
- Three views (Hall, Close with zoom out/in, Inset picture-in-picture), remembered in `Game.S.seen.courtView`.
- Who stands at the bar is derived from `c.who` (`Court.castOf(id)`); the `CAST` table in the file overrides by hand and
  `PEOPLE` keeps recurring petitioners looking the same.
- `castle.js` additions: `Castle.look = { x, y, z, w, oy }` (camera override, eased; a pinch releases the width) and
  `Castle.api.canvas()`. Court also re-marks the W1 places in `GameStaff.places` and hides the room's generic court figures.
- `node tools/court-check.js [outdir] [days "1,5"] [views "hall,close,inset"]`: plays sittings by taps in each view and
  compares the save with the same rulings through the cards. Slow (about three minutes a run); run it in the background.

## Update: bubbles, the guided first day, lessons from the rack

- **Bubbles** (`GameUI.scene`, rule in `docs/DESIGN.md` section 12): a node whose speaker is a figure in the area near the king, with
  text of 190 characters or fewer and no quotation inside it, is shown over that figure; anything else falls back to the lower panel.
  Node extras: `mode: 'panel' | 'bubble'`, `loud`, `at`, `on()`; `GameUI.lines(id, [[who, text, extras], …], done)` for a quick
  exchange. `window.SCENE_PLAIN = 1` forces the panel. Tools still drive scenes through `#scene` and `.sop`.
- **Court**: short quoted speech (`Name: "…"` paragraphs in a case's `text`) is a bubble over the party; advice that fits a bubble is
  not tapped through, the advisers speak in turn over the open ruling. `#cpanel.on.bub` is the hidden, still-filled panel.
- **Day 1** is guided and brisk: `Life` wake scene `wake1` (clothes), `amb_intro`, the bell and a four-page ledger (`Advisor` `FIRST`,
  `SINCE`, `open('all')` for tools), `breakfast1` (opens `orchard-boar`), court without a risen card or red box (`GameUI` hook `rise`),
  the lesson, the ride (cannot be lost on day 1, Ser Bryn rides), `supper1` in the solar, bed. The king has been a fortnight in bed
  with the river fever; Wren's fever on day 2 is the same one.
- **`hd/js/game_drill.js`** (`Drill`, loaded after `game_court.js`; add it to the published `js/` list): the Training place in BK0
  opens Hale Garrick (loud) and Ser Bryn (dry) in bubbles and weapon tags on the rack; a tap goes to `adventure.html#drill-<id>`
  (no cards), and passing returns to `king.html#BK0` for their verdict (`Game.S.seen.drillBack`, `drill1`).
- `node tools/day-one.js [outdir]` plays all of day 1 at 390x844 (taps for every button, line, tag and the whole court; walking
  between areas is fast-forwarded; the ride is played by a bot). About four minutes.
- `const Life`, `const Drill` and the like are not `window` properties: test with `typeof Life !== 'undefined'`.

## Update: the railroad (docs/DESIGN.md section 21 is the ruling; read it first)

The owner changed the design: a **linear game in a castle you can walk about**. One thing at a time, the Chamberlain asks "ready?",
no running clock, the player chooses only inside the two free periods. Day one is the template and must not change in feel.

- `hd/js/game_phase.js` (`Phase`): the day as a row of phases (wake, breakfast, court, freeA, brief, prepare, ride, debrief, freeB,
  supper, night, sleep; battle days 7/14/21/28 have their own row). The clock is set when a phase begins. `Phase.provide(fn(period,
  day))` collects offers `{ id, tier, title, who, where, blurb, run(done) }` for the chooser (four shown); `Phase.brief` / `Phase.debrief`.
  `window.PHASE_OFF = 1` restores the old free-roaming day (king-day.js, king-month.js, advisor-check.js, staff-check.js set it);
  `window.CLOCK_RUNS = 1` restores time decay only. `tools/phase-check.js [outdir] [days]` plays days through the phases.
- `hd/js/game_stories.js` (`Stories`) with `story_family.js`, `story_people.js`, `story_plots.js`, `story_events.js`, `story_main.js`,
  `story_night.js`: sittings in arcs (family, people, side plots, activities), dressed events, councils of war. Format at the top of
  game_stories.js. `tools/stories-check.js`.
- `hd/js/story_rides.js` (`Rides`): one ride for every non-battle day (reason, brief, lines on the way, debrief); the one day-to-ride
  table (`Rides.missionFor(day)`). `story_refit.js` (`Refit`): old threads converted to sittings. `docs/WRITING.md` is the stock-take.
  `tools/rides-check.js`.
- `hd/js/game_squad.js` (`Squad`): companions (laid up, never killed), weapon unlocks (`Squad.SCHEDULE`; day 1 is Greatsword and Ball
  & chain). `hd/js/game_prep.js` (`Prep`): armoury, companions, horses, the assembled party at the gate; `Prep.arming` on battle days.
  The barracks (`BK0`) is now dormitory, armoury and a full training hall. `tools/prep-check.js`.
- **Lessons run inside king.html**: `window.COMBAT_HOST` (set by game_drill.js) hosts combat.js and adventure.js in the castle frame,
  so king.html loads `adventure.js` and `combat.js`. The old `adventure.html#drill-<id>` pages are the fallback.
- `hd/js/game_minis.js` (`Minis`): eight mini-games in a picture over the scene (never a full screen). `tools/minis-check.js`.
- `audio.js`: 44 songs; `Snd.music('castle')` picks by day, rides and battles by the page's hash; the first ten are unchanged.
- `war.js` / `war_ui.js`: after deployment the king walks the line (`ph === 'line'`), speaks, and gives the word (`War.toLine`,
  `War.speak`, `War.begin`); `window.WAR_PLAIN = 1` keeps the old cards.
- Published `js/` list must include: game_phase, game_stories, story_family, story_people, story_plots, story_events, story_main,
  story_night, story_rides, story_refit, game_squad, game_prep, game_drill, game_minis, adventure, combat (king.html loads them all).

## Update: outfits, the wardrobe and gear (docs/DESIGN.md 21.6)

- `Wardrobe.OUTFITS` (wardrobe.js): 22 complete outfits, 17 everyday and 5 battle dresses, each `{ id, kind, name, story, look,
  earn: { start | day | sit | mission | battle (+won) | gift }, by, from, line, fx }`. `Wardrobe.check()` runs each morning, on every
  phase change and on a slow tick, so story files need no edits; `by` is a fallback day so nothing can be missed. News is a bubble
  over the giver if near, else a toast. State: `Game.S.outfit.got / cur / ride / armed`.
- The chooser (`Wardrobe.chooser({ kind })`, `Wardrobe.block(host, …)` for an embedded row of tiles): the king turns to face the
  player, `Castle.look` moves in, a tile goes on at once, one button ("That one") goes on. Used by Alys's morning, the glass, the
  wardrobe room and the new **Wardrobe** place in the bedchamber (N2). Everyday clothes only; battle dress is put on at the armoury
  (`Wardrobe.arm / disarm`, taken off again when the day leaves prepare/ride/debrief). Hale Garrick gives the lion surcoat at the
  armoury on day 1 (`garrick_dress` in game_prep.js).
- `Squad.KIT` (game_squad.js): 15 named sets for the five companions (one plain difference each, `fx`), earned like outfits and
  announced by Garrick at the armoury wall. `Squad.kits(who)`, `kitOf`, `wearKit`, `lookOf`, `gear()`; the ride note carries
  `gear: { king, kits }` and adventure.js applies looks and the small effects. Companions are painted by `Wardrobe.paint` (`p.outfit`).
- Prep: after the companions, one screen for the king and one for the party. While they are up `Prep.state().step` still reads
  `squad` (`weapons` on a battle day) with `.gear = 'king' | 'party'`, and the way on is still `#prep .pbot button[data-id="ok"]`.
- `adventure.html` now loads `wardrobe.js` (before `game_squad.js`). `node tools/wardrobe-check.js [outdir] [parts abcdef]`
  (about eight minutes in all; sheets in `previews/outfits-sheet.png`, `previews/kit-sheet.png`).

## Update: sitting down, getting up, lying down

- **Poses are drawn, not stored.** Anyone whose `p.sit` or `p.lie` changes is eased between the states by the castle runtime
  (`castle.js`, section "poses"; `vis()` is called for every figure from `draw`): a short walk to the seat along the nav grid, lower;
  rise, step clear; for a bed: sit on the edge, legs up, lie back, covers. The logical figure (`m.x`, `m.y`, `m.z`, `p.sit`, `p.lie`)
  still changes at once, so every older call site got the transition without being rewritten, and it plays while `Castle.paused`.
  A figure put on (or a hand's breadth off) a seat that a prop published (`B.pois` with `sit`) is drawn on that seat, at its height,
  facing as the furniture faces (stools, `poi.any`, allow any facing).
- **API** (`Castle.api`): `seat(person, spot, done)`, `rise(person, done)`, `seats(kind)`, `seatNear(x, y, R, kind, free)`,
  `posing(person)`. A spot is a furniture poi or `{ x, y, z, sit | lie | h, face | fx, fy, ax, ay, kind, hx, hy, bare }`. Moving the
  king (hold or tap) while he is seated, by the api or by plain `p.sit`, makes him rise first; he does not walk until he is up.
- `sim.js`: the figure is always painted standing; `p.pose = { a, floor, fx, fy, flat, rec, hx, hy, bare }` (set per frame by the
  runtime) cuts the sprite at the hip and draws the legs in the world, in the colours of the sprite (so wardrobe outfits work);
  `rec` turns the trunk down along the bed. Plain `p.sit` / `p.lie` on pages without the castle runtime give the held pose. With no
  seat under him (`p.sit` at floor height) a figure kneels back on the heels (beggars, captives, the townsfolk's bent knee).
- Call sites changed: day-1 breakfast seats the king (`game_phase.js`); every morning begins in the bed (`game_life.js`); the bath
  is taken in the tub (`game_ui.js`); `sitHere` in `game_life.js` uses the furniture's own seat or bed; a sitting of kind `sit` or
  `read` with no place written for the king seats him on the free seat beside them, and a supper event has a "Take your place at the
  high table" button (`game_stories.js`).
- `node tools/seat-check.js [outdir] [cases]`: each case forces the state, takes frames across the transition and asserts the pose;
  contact sheets in `previews/seats-*.png`. About ten minutes for all cases.

## Update: the month through the phases (play-test notes)

- `tools/phase-check.js [outdir] [days] key=value`: `mode=ff`, `lose=4,6` (rides lost), `loseBattle=3`, `load=save.json`, `pace=1`,
  `shots=play-`, `plan='{...}'`; writes `save-d<N>.json` each morning. A whole month takes two runs (1 to 12, then 12 to 31 from the
  save). Rides and battles are opened but their results are reported by the tool, not fought.
- Court under the railroad: the day's written cases are always heard; follow-ups only fill up to four seats (`window.COURT_LONG = 1`
  lifts it). Most follow-ups are therefore never heard: an open design question.
- Laid-up companions: `Squad.laid(name, day)`; in bed all day (`GameStaff`), one line at the bedside, left out of sittings, events,
  briefs and councils; everyone is healed on battle days.
- `Minis.offers`: odd days in freeB, even days in freeA, all eight in turn; the chooser shows at most two standing activities.
  `body.inmini` hides town bubbles and ambient lines while a picture is open.
- Family supper on unwritten days is a bubble scene in `Life.supper()` (day 28 has a mourning version).
- The ending is shown at the bedside on day 31 (`Phase.holdsEnding()` keeps `game_ending.js` from showing it earlier).
- `Stories.clearSeats()` hides bystanders around staged figures; a tap on a heard guest passes to an unheard neighbour.
- Known: an event guest is now and then out of the finger's reach in a full run; story text can contradict a lost ride or battle;
  the red box piles up late in the month; the return from `war.html` into the debrief is untested.
- **The hall fills again**: under the railroad the court phase begins at 07:30 with the hall empty (`game_phase.js` `go`); the king
  sits, the townsfolk, courtiers and petitioners walk in while `game_court.js` moves the clock to eight (about fourteen seconds), then
  the sitting opens. One button, "Call them to order now", skips the wait. `window.COURT_FULL = 1` restores the hall already full.
  Battle-day councils are unchanged.
- **Robes** (wardrobe.js): ten more outfits, all long castle robes (`rgrey`, `rwine`, `rgreen`, `rcouncil`, `rwhite`, `rwinter`,
  `rpurple`, `rteal`, `rblack`, `rsaffron`); 27 everyday outfits and 5 battle dresses in all. The reign starts with four robes (court,
  grey, wine red, forest green). The old starters are kept and come from out of doors: Hunting greens after the day-1 boar, the old
  campaign coat after the ford (day 4), Plain brown wool from the draper. New earn kind `{ own: garmentId }`: the outfit arrives when
  that garment has been bought in the town (`Wardrobe.grant`); the black-and-gold and saffron robes are sold by the draper too.
- **Pews**: the throne room's benches are rows across the hall facing the throne (`room_throne.js`; `window.COURT_SIDEWAYS = 1`
  keeps the first arrangement along the carpet), and the court's seated crowd faces up the hall. The king is found in bed at the
  start of a morning (`K.pv = null` in `game_life.js` after laying him down), so no getting-into-bed is played.

## Update: the surround (a test on one place)

- The owner finds the ride places read as dioramas: the bake stops at the edge of the played ground. `place({ wide: true })` in
  `adv_zones.js` bakes well past it (8 units each side, 9 behind, 15 in front): the wood closes in behind and at the sides, big trees
  stand in front so their crowns come up into the bottom of the picture, the ground is shaded with pools of light, and the road runs on
  out of sight. Nothing of it can be walked; paths, spots and gameplay are unchanged. `window.ADV_DIORAMA = 1` keeps the old frame.
- Only **Appleby Orchard** has it so far (bake 1600x1048 against 1088x664). Shots: `previews/surround-orchard-*.png`; the old look is
  `previews/env-01-orchard-boar.png`. The other small places take the same flag; the big ones (greenwood, pass, mine) are built otherwise.
- **Seven more small places have their own surround** (each 1.5 to 1.8 million pixels, about 1.5 to 2.6 s to bake; shots
  `previews/surround-<id>-phone.png` and `-wide.png`): `hamlet` (strip fields, hedges, a lane to a field gate, a cottage and a barn where
  the road leaves), `ford` (the river runs out of the top and the bottom between willow banks; plank bridge, fisher's hut, weir, punt),
  `moor` (no wood: three gritstone edges climbing to a skyline with a beacon that burns at night, tors, standing stones, a stone ring, a
  sheepfold, a tarn), `ring` (the angle of the town wall of Underwall with towers, a gate and the town's roofs over it; the knights' camp
  and horse lines in front), `quarry` (the benches run on round both sides; spoil heaps, dressed stone, masons' lodge, lime kiln, scrub),
  `fen` (water, reeds and pollard willows mixed toward the mist colour with distance, so there is no edge; stilt hut, ward stones, eel
  stakes), `hollow` (more giants, darker floor, fallen giant, spring pool and brook, the Hart Stone).
- New `wide` hooks in `place()`: `before(ctx, tools)` (set pieces before the scatter; `tools.clear(x, y, r)` keeps the scatter off a
  circle, `tools.tall(x, y, h)` is the test that keeps tall things off the fighting) and `water(colour, k, dapple, x, y)` (like `floor`,
  for flagged ground). `ctx` gained `wide`, `V` (the baked band), `edge(d, s)`, `sky`, `frost(colour, x, y)`. Anything standing in front
  hides 2.5 units of ground behind it per unit of height, so a front belt of big trees covers whatever is put between it and the played
  ground: where the foreground matters (fields, the camp) keep the trees far out or sparse (`keep`, or `tree` returning true for nothing).
  Pieces for surrounds sit above `AdvZones.kit`: `fade`, `willow`, `hedge`, `drystone`, `menhir`, `tor`, `sheep`, `horse`, `stook`,
  `rick`, `shed`, `spoil`. The quarry keeps its old rock edge only when `ADV_DIORAMA` is set at load.

## Update: the surround everywhere, and a faster bake

- **Every ride place has a surround now**: the `place()` zones in `adv_zones.js` and `adv_rooms.js` through `wide: { … }`, the indoor
  rooms through `room()` (hook `outBuild(c, P, { gapU, g0, g1, mid })`), and the four hand-built zones (greenwood, pass, mine, yard)
  in their own code (`WIDE`). `window.ADV_DIORAMA = 1` gives every one of them its old frame. Shots: `previews/surround-<id>-phone.png`
  and `-wide.png`. Multi-stretch rides need a long cap in the bot (`… whirl bryn 400`).
- **The bake draws nearest first** (`engine.js`, `rasterAll`): a pixel goes to the deepest piece, and between two at the same stored
  depth to the one added later (`own`), so the order of drawing no longer matters and hidden pixels are thrown out before their
  texture is worked out. Rows of a quad are clipped to the stretch they cover, and the AO pass no longer rebuilds world positions.
  Ride places bake in about half the time (mine 5.7 s to 3.1 s, pass 5.3 s to 2.5 s, greenwood 3.7 s to 1.8 s, orchard 2.6 s to
  1.2 s on the build machine); castle areas gain little. The picture is the same except where two pieces lie in the same plane
  (a few hundred stippled pixels at wall ends). `window.BAKE_PLAIN = 1` (or `E.fastBake = false`) draws in the order added, as before.
  `E.prof` holds the stage times of the last bake (`shadow, raster, ao, sun, lamps, pack`, `tex` calls, and `build` on ride pages).
- **Polish helpers** (`adv_zones.js`): `grit()` (weathered rock, no courses), `crag()`, `scarp()` (a natural edge with a turf bank), `hlog()`
  (a lying trunk; `kit.hlog`, `kit.heart`). Rooms fill their next bays through `outBuild` (which also gets `glow` and `ember`); `zone.sky` is
  blanked for the cellar and halls so no weather falls indoors. The fen mist covers the whole bake.
- **He wakes in the nightshirt** (`game_life.js` `wake()`): the nightshirt is a starting outfit and is put on whenever a morning
  begins in the bed; every way out of Alys's morning dresses him (`dressUp`: her pick, his own choice, else yesterday's clothes kept
  in `Game.S.life.worn`, else the court robes), and a morning cut short is caught by the slow tick (`life.pj`). On day 1 "That one"
  with nothing chosen puts on the court robes. `window.WAKE_DRESSED = 1` keeps the old way.
- **Start a fresh file** (`game_ui.js`, title screen): the second title button is always shown; two taps wipe every `soldierking.*` and
  `harrowmark.*` key except the sound setting and load the page at `?fresh=<time>` so no cached copy comes back. A reload now always
  shows the title screen (castle.js writes `#area` into the address as the king walks, which used to make a reload skip it).
- **Bedtime and the ride camera**: `GameUI.sleep()` calls `Life.toBed()`: into the nightshirt (the day's clothes kept in `life.worn`) and
  into the bed. On a phone (`innerWidth < 700`) a ride begins 1.7 times closer in (`combat.js` `resize`; `window.ADV_FAR = 1` keeps the
  old wide start); pinch still goes out as far as before.
- **After the court rises** `game_court.js` `finish()` hands the castle back (`Castle.paused = GameUI.isOpen()`): under the railroad no
  card follows the sitting, and the castle used to stay frozen (the king could not move and the Chamberlain could not come up).
  In `tools/phase-check.js` the line "left open with nothing on the screen: the castle is paused" is this fault; the lines about
  the clock moving during the court phase are the hall filling and are expected.
- **Jump to destination** (`game_advisor.js`, `Advisor.jump()` / `jumpTarget()`, button `#jumpto` under the strip at the upper right): a basic
  fast travel to the place the strip names, always offered (`window.JUMP_KNOWN = 1`: only into an area he has stood in, `Game.S.seen.been`, filled on every
  `enter`); a town destination jumps to the castle gate; never while a card, scene, court or preparation is up. He lands a step short and walks the last
  step, so the place opens as if he had walked. `window.NO_JUMP = 1` leaves it out.
- **The way, door by door** (`game_advisor.js`): no arrows on the floor (`Advisor.chevrons = true` or `window.CHEVRONS = 1` brings the gold
  chevrons back). The marker "This way" stands in the next doorway on the walked path (`nextDoor`: the first short narrow place between
  walls, found on the nav grid; a long narrow run is a passage and is marked where it lets out), then the next, then the portal or the
  place itself. `window.GUIDE_DIRECT = 1` keeps the marker on the goal. Rides have no guide. The Chamberlain's morning word and the
  day-1 talk at the door start only with a short clear walk between him and the king (`facing`; `window.WORD_NEAR = 1`: by distance).
- Court: advisers' bubbles over an open ruling are shown once each (`window.COURT_ADVICE_LOOP = 1` for the old round). On day 1 the
  ledger's "What's next?" glows the first time (`glow: true` on a card option).
- **Greatsword** (`combat.js`, `GSW`): a two-hander nearly the king's height in the hand (long grip, wide cross), and the spinning blade
  is no longer than that: drawn 0.9 units (was 1.5), hits within 1.05 (was 1.55). `window.SWORD_LONG = 1` keeps the old short sword
  that grew. Still strong for the bot (grey-pack won in 24 s unhurt).
- **Android package** (`android/`: `AndroidManifest.xml`, `src/…/MainActivity.java`, `icon.py`, `build.sh`): a full-screen WebView around the
  published pages (assets `index.html`, `king.html`, `war.html`, `adventure.html`, `js/`), no network, save in the WebView's local storage.
  `android/build.sh <web dir> <keystore> <out.apk>` (aapt, javac, dalvik-exchange, zipalign, apksigner from Ubuntu's packages; Google's
  download host is not reachable from the cloud sessions). **The signing keystore is never committed** (`android/.gitignore`); an update
  installs over an older copy only if signed with the same keystore. Built and verified by the tools; not yet run on a device.
