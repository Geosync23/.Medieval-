/* The shops of Underwall: places in the town the king can use.
 *
 * Each place is a spot at a door or a booth. Standing at it opens a parchment card with things to buy;
 * every purchase costs crowns from the treasury and does something through the shared state:
 *   food restores hunger, ale and games lift spirits, alms lift the commons, a gift for one of the family
 *   sets a flag the story can read (gift_elinor, gift_tam, gift_wren, gift_ada), and the smith's whetstone
 *   sets keen_edge for the next mission. Things marked once a day are remembered in Game.S.today.shops,
 *   which the game clears every morning.
 *
 * With the game layer (window.Game and GameUI) the cards, spots and treasury are the game's own.
 * Without it (hd/village.html) the same content runs on a small local purse and a plain local card.
 * No rendering of the town happens here: village.js owns the buildings, this file only reads their doors.
 */
const TownShops = (() => {
  const GAME = !!window.Game && typeof GameUI !== 'undefined';
  const HAS_TF = () => typeof Townfolk !== 'undefined';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const api = () => Castle.api, VB = () => Village.B, SP = () => Village.SPOTS;

  /* ---------- the places ----------
   * b: a building of village.js (the spot is its door)   at: [x, y] instead
   * open: [from, to] hours   wares: a board from Townfolk.WARES shown on the card
   * items: { t, cost, fx, mins, out, flag (set once, then sold), once (key, once a day), roll: [[chance, fx, out], ...] } */
  const ROUND = { t: 'Stand the house a round', cost: 25, fx: { commons: 2, spirits: 6 }, mins: 30, once: 'round',
    out: 'The room goes quiet, works out what has been said, and gets loud. By morning the story will have you buying for the whole town, twice. One tavern a day is enough for any reign.' };
  const PLACES = [
    { id: 'bakery', a: 'market', b: 'bakery', name: 'The bakery', open: [6, 19], wares: 'bread',
      text: 'Warm, floury, and busy since four. Maud Fenn does not curtsey with a peel in her hand; she nods, which from a baker at work is a great deal.',
      items: [
        { t: 'A loaf and a honey cake', cost: 1, fx: { hunger: 18, spirits: 2 }, mins: 10, out: 'You have no pennies and she has no change for a crown. The matter is settled by eating the difference in honey cake.' },
        { t: 'A tray of buns for the children of the square', cost: 8, fx: { commons: 1, spirits: 3 }, mins: 15, once: 'buns', out: 'The tray lasts as long as it takes to set down. Nobody says thank you; several say it with their mouths full, which is better.' },
        { t: 'Gilt gingerbread for Prince Tam', cost: 2, flag: 'gift_tam', fx: { spirits: 2 }, mins: 5, out: 'A gingerbread knight, gilt, with a currant for an eye. It will reach the castle missing an arm, and Tam will say it lost it in battle.' },
      ] },
    { id: 'tavern', a: 'market', b: 'tavern', name: "The Boar's Regret", open: [10, 22], wares: 'tavern',
      text: 'Low beams, a good fire, and a boar\'s head over the hearth that looks as if it has thought better of everything. Somebody wipes a stool for you with a sleeve.',
      items: [
        { t: 'A quart of the strong ale', cost: 1, fx: { spirits: 9, hunger: 3 }, mins: 20, out: 'It is brown and honest and slightly too warm. Nobody watches you drink it, with great concentration.' },
        { t: 'The ordinary: pottage, bread and bacon', cost: 2, fx: { hunger: 32, spirits: 3 }, mins: 30, out: 'The pottage has been on since Michaelmas and is the better for it. You are given the bowl without the chip.' },
        ROUND,
      ] },
    { id: 'smithy', a: 'smithrow', b: 'smithy', name: 'The smithy', open: [6, 19], wares: 'smith',
      text: 'Heat, din and the smell of quenched iron. The smith finishes the heat before he looks up: iron does not wait for kings, and he sees no reason to pretend it does.',
      items: [
        { t: 'A hunting knife, bone-handled, off the board', cost: 8, flag: 'own_knife', mins: 5, fx: { spirits: 3 }, sold: 'The knife is on your belt', out: 'A plain knife with a good weight to it. "Bone off the same ox as the dinner," says the smith. "Nothing wasted. I would not say that of the court."' },
        { t: 'Have the king\'s blade ground and honed', cost: 10, flag: 'keen_edge', mins: 30, sold: 'The edge is still keen', out: 'He takes his time, tries the edge on a hair of his own forearm, and hands it back hilt first. "It\'ll bite. Mind it bites the right people." It will tell on your next ride out.' },
        { t: 'Order forty spearheads for the Host', cost: 60, fx: { host: 2 }, mins: 20, once: 'spears', out: 'He counts on his fingers, then on the apprentice\'s. "Friday. Thursday if the boy stays awake." The barracks will hear of it before you are back through the gate.' },
        { t: 'Watch the work a while', cost: 0, fx: { spirits: 5 }, mins: 25, out: 'A bar becomes a hinge in nine heats. It is the only thing you will see today that is simply better at the end than at the beginning.' },
      ] },
    { id: 'carpenter', a: 'smithrow', b: 'carpenter', name: "The carpenter's shop", open: [7, 19], wares: 'wood',
      text: 'Shavings to the ankle and the clean smell of ash. There is a coffin on the trestles; the carpenter turns it tactfully to the wall.',
      items: [
        { t: 'A wooden sword for Prince Tam', cost: 3, flag: 'gift_tam', fx: { spirits: 2 }, mins: 10, out: 'Ash, with a proper crossguard and no edge at all. "He\'ll want it sharp, sire. They always want it sharp." You agree that he will, and that he shall not have it.' },
        { t: 'A rattle and a teething peg for Princess Ada', cost: 2, flag: 'gift_ada', fx: { spirits: 2 }, mins: 10, out: 'Boxwood, turned smooth, with three dried peas inside. Dame Ottilie will count it a gift to the whole nursery wing.' },
        { t: 'Have the almshouse door rehung', cost: 12, fx: { commons: 1, church: 1 }, mins: 15, once: 'door', out: 'It has hung on one hinge since the hard winter. He will see to it tomorrow, and the old men will discuss the new draught for a year.' },
      ] },
    { id: 'mill', a: 'mill', b: 'millhouse', name: 'The mill on the brook', open: [6, 19], wares: 'mill',
      text: 'The wheel turns, the stones grumble, and everything within ten yards is white. Hob Tanner the miller takes his sixteenth part of all that is ground here and the blame for the rest.',
      items: [
        { t: 'Buy a cartload of flour for the castle granary', cost: 70, fx: { granary: 1 }, mins: 20, once: 'flour', out: 'Hob weighs it in your sight, twice, and loudly. The cart will go up to the keep before dark; Mistress Brask will weigh it a third time.' },
        { t: 'A sack for the almshouse, at the king\'s charge', cost: 14, fx: { commons: 1, church: 1 }, mins: 10, once: 'sack', out: '"At the king\'s charge," Hob repeats, for the benefit of the queue. It is the best fourteen crowns of talk in the town.' },
        { t: 'Stand on the bridge and watch the wheel', cost: 0, fx: { spirits: 4, rest: 3 }, mins: 20, out: 'Water goes over, the wheel goes round, and nothing is asked of you. A duck regards you without interest. It is very restful.' },
      ] },
    { id: 'apoth', a: 'highst', b: 'apoth', name: "The apothecary's", open: [8, 19], wares: 'apoth',
      text: 'Jars to the ceiling, labelled in a hand nobody else can read, which the apothecary considers a professional safeguard. A stuffed pike hangs over the counter for reasons of confidence.',
      items: [
        { t: 'A cordial against weariness', cost: 6, fx: { rest: 12, spirits: 2 }, mins: 10, out: 'Honey, wine and something bitter he declines to name. It works, or you are told so firmly enough that it comes to the same.' },
        { t: 'Oil of roses and a ball of Castile soap', cost: 5, fx: { clean: 18, spirits: 2 }, mins: 15, out: 'You wash at his basin like a journeyman. The street smells a little less of the street afterwards, or you do.' },
        { t: 'Syrup of poppy-heads and a coral for Princess Ada\'s teeth', cost: 9, flag: 'gift_ada', fx: { spirits: 2 }, mins: 10, out: '"One drop, on the gum, at need." He writes it down for Dame Ottilie, who will read it, sniff, and use it anyway. The castle may sleep tonight.' },
      ] },
    { id: 'draper', a: 'highst', b: 'draper', name: "The draper's house", open: [8, 19], wares: 'draper', wear: ['draper', 'mercer'],
      text: 'Bolts of russet and Harrow blue, and one of Flanders scarlet kept behind the counter like a relic. The draper measures by the ell in your sight and would rather die than be seen to stretch it.',
      items: [
        { t: 'A length of the blue for Queen Elinor', cost: 30, flag: 'gift_elinor', fx: { spirits: 3 }, mins: 15, out: 'Seven ells of Harrow blue, the true dye, folded in linen. She will ask what it cost, be told, and say it was too much in the voice she keeps for being pleased.' },
        { t: 'A new riding cloak, lined', cost: 45, fx: { nobles: 1, spirits: 3 }, mins: 20, once: 'cloak', out: 'The old one had been to three campaigns and looked it. The lords notice a king\'s cloak the way sailors notice the sky.' },
        { t: 'Hoods for the gate watch, against the wet', cost: 20, fx: { host: 1 }, mins: 10, once: 'hoods', out: 'Twelve hoods, good wool, nothing fine. The watch will wear them until they fall apart and remember who paid.' },
      ] },
    { id: 'goldsmith', a: 'highst', b: 'goldsmith', name: "The goldsmith's", open: [9, 18], wares: 'gold',
      text: 'A small shop with a large lock. Most of the trade is spoons; the goldsmith speaks of spoons as other men speak of cathedrals.',
      items: [
        { t: 'A silver pen-case for Princess Wren', cost: 24, flag: 'gift_wren', fx: { spirits: 3 }, mins: 15, out: 'Plain, with a wren cut on the lid, which he does while you wait and charges nothing for. She will keep her notes on the Aurenne clauses in it.' },
        { t: 'A ring for the queen, set with a river pearl', cost: 110, flag: 'gift_elinor', fx: { spirits: 5 }, mins: 20, out: 'A Harrow pearl, slightly off the round, "like everything worth having from this river". It goes into your glove for the walk home.' },
        { t: 'A chalice for All Hallows', cost: 80, fx: { church: 3 }, mins: 15, once: 'chalice', out: 'Silver-gilt, to be ready by the feast. The rector will thank God for it at length and you rather more briefly.' },
      ] },
    { id: 'shambles', a: 'highst', b: 'shambles', name: 'The shambles', open: [6, 18], wares: 'meat',
      text: 'Hooks, sawdust and a butcher with forearms like the things on the hooks. The board says "killed Tuesday". Nobody has asked which Tuesday, and you do not intend to begin.',
      items: [
        { t: 'A hot sausage off the griddle', cost: 1, fx: { hunger: 16, spirits: 2 }, mins: 10, out: 'Eaten standing, in the street, off a skewer. Sir Aldous would have something to say; Sir Aldous is not here.' },
        { t: 'A side of beef sent up to the barracks', cost: 30, fx: { host: 2 }, mins: 10, once: 'beef', out: 'It goes up the hill on a boy\'s shoulder with a cloth over it. The Host fights on its stomach and votes with it too.' },
        { t: 'Marrow bones for the kennels', cost: 1, fx: { spirits: 3 }, mins: 5, out: 'A sackful. The hounds will hold you in higher esteem than any estate of the realm, and more constantly.' },
      ] },
    { id: 'chandler', a: 'highst', b: 'hc2', name: "The candle-maker's", open: [7, 19], wares: 'candle',
      text: 'A cottage that smells of mutton fat and, on good days, beeswax. Racks of dips hang like a pale harvest; the chandler apologises for the tallow and charges for the wax.',
      items: [
        { t: 'A wax tablet and a bone stylus for Princess Wren', cost: 4, flag: 'gift_wren', fx: { spirits: 2 }, mins: 10, out: 'Two leaves, hinged, good dark wax. She will fill it by supper and want the treaty to check it against.' },
        { t: 'Forty pounds of wax for the church', cost: 18, fx: { church: 2 }, mins: 10, once: 'wax', out: 'All Hallows burns tallow on weekdays and it shows on the saints. The rector will have a clean-burning month and say so from the pulpit.' },
        { t: 'Rushlights for the poor end of Back Lane', cost: 6, fx: { commons: 1 }, mins: 10, once: 'rush', out: 'A gross of rushlights, to be left at doors without a word. A light in the evening is an hour of mending, and they know whose hour it is.' },
      ] },
    { id: 'packhorse', a: 'highst', b: 'packhorse', name: 'The Packhorse', open: [8, 22], wares: 'packhorse',
      text: 'The carriers\' inn by the Harrow gate: a yard full of mules, a room full of men who have been everywhere and thought little of it. The road\'s news arrives here a day before the heralds.',
      items: [
        { t: 'A pint of the Gascon wine', cost: 3, fx: { spirits: 10 }, mins: 20, out: 'It has travelled badly and arrived cheerful. The host serves it himself, in the good cup, which has a handle.' },
        { t: 'Supper at the carriers\' table', cost: 2, fx: { hunger: 34, spirits: 4 }, mins: 35, out: 'Mutton, onions, and three opinions on the Drossen road. You learn the price of salt in four towns and that nobody has seen a tax collector smile.' },
        ROUND,
      ] },
    { id: 'eelpot', a: 'quay', b: 'eelpot', name: 'The Eel Pot', open: [9, 22], wares: 'eelpot',
      text: 'The bargemen\'s house on the quay. The floor is sanded, the ale is thin, and the eels were in the Harrow this morning and are surprised to be here.',
      items: [
        { t: 'An eel pie and a quart of small ale', cost: 2, fx: { hunger: 28, spirits: 5 }, mins: 25, out: 'Better than it has any right to be. The bargemen watch to see whether a king eats the crust. You eat the crust.' },
        { t: 'Throw dice with the bargemen', cost: 6, mins: 30, roll: [
          [0.45, { spirits: 10, treasury: 14, commons: 1 }, 'You throw a main of seven twice running. They pay up like men attending a funeral, and like you rather better for taking it.'],
          [1, { spirits: 4, commons: 1 }, 'You lose six crowns to a man with one eye and a great deal of patience. The quay will dine out on it for a month, and think the better of you.']] },
        ROUND,
      ] },
    { id: 'smokehouse', a: 'quay', at: 'smoke', name: 'The smokehouse', open: [6, 19], wares: 'smoke',
      text: 'A tarred shed leaking alder smoke at every seam. The fishwife works the racks with her sleeves rolled and does not stop for you; she slows, which is the same honour.',
      items: [
        { t: 'A stick of smoked eel', cost: 1, fx: { hunger: 20, spirits: 2 }, mins: 10, out: 'Gold, oily and still warm. You will smell of it at council, and the council may draw its own conclusions.' },
        { t: 'A barrel of kippered pike for the castle kitchen', cost: 22, fx: { granary: 1 }, mins: 10, once: 'pike', out: 'It will keep till Lent and be complained of till Easter. Mistress Brask likes a full larder better than a compliment.' },
      ] },
    { id: 'church', a: 'church', b: 'church', name: "All Hallows' church", open: [5, 21],
      text: 'Cool stone, old incense, and saints who have seen a good many kings come in with their hats off. The poor box stands by the door where it cannot be missed.',
      items: [
        { t: 'Alms for the poor box', cost: 20, fx: { commons: 2, church: 1 }, mins: 10, once: 'alms', out: 'The coins make a long noise going in. Nobody is looking, in the way a whole parish can be nobody.' },
        { t: 'Light a candle at St Osric\'s altar', cost: 2, fx: { church: 1, spirits: 4 }, mins: 15, once: 'candle', out: 'Osric was a soldier before he was a saint, and looks as though he remembers which was harder.' },
        { t: 'Sit a while in the king\'s pew', cost: 0, fx: { spirits: 6, rest: 5 }, mins: 30, out: 'Half an hour in which the only petition is your own. The sexton sweeps round you, respectfully, twice.' },
      ] },
    { id: 'games', a: 'green', at: [196.9, 70.6], name: 'The fair games', open: [9, 20],
      text: 'The butts, the bowling alley and the wrestling ring, each with its ring of experts. A king at the fair games is expected to lose gracefully or win modestly; nobody is sure which is harder.',
      items: [
        { t: 'Three arrows at the butts, a crown a shot', cost: 3, mins: 20, roll: [
          [0.3, { spirits: 12, renown: 1, commons: 1, treasury: 6 }, 'Two in the gold and one in the straw. The fletcher pays out six crowns and announces that he taught you, which he did not.'],
          [0.75, { spirits: 6 }, 'One in the gold, one in the black, one in the hedge. Respectable. A boy fetches the third and is given the crown for it.'],
          [1, { spirits: 2, commons: 1 }, 'Three in the hedge. The green is delighted, and kind about it, which is worse. The hayward explains the wind to you at some length.']] },
        { t: 'An end of bowls against the reeve', cost: 1, fx: { spirits: 7 }, mins: 25, out: 'The reeve bowls as he keeps accounts: slowly, and never short. You lose by a width and are told it was the ground.' },
        { t: 'Put up a purse for the wrestlers', cost: 15, fx: { commons: 2, spirits: 4 }, mins: 30, once: 'purse', out: 'Fifteen crowns to the best of three falls. The smith\'s boy takes it from a carter twice his weight, and the green roars for both.' },
      ] },
    { id: 'tailor', a: 'smithrow', b: 'tailor', name: "The tailor at the weavers' house", open: [7, 19], wares: 'cloth', wear: ['tailor', 'weaver', 'clothier'],
      text: 'Two looms going and a tailor cross-legged on the board between them, with a mouth full of pins and opinions he cannot therefore express. He measures you by eye and is not flattered by what he sees.',
      items: [
        { t: 'A hood and hose for Prince Tam, with growing room', cost: 6, flag: 'gift_tam', fx: { spirits: 2 }, mins: 15, out: 'Cut a hand too long everywhere. "He will be into it by Michaelmas and out of it by Easter, sire. They are all like that."' },
      ] },
    { id: 'cobbler', a: 'smithrow', b: 'w2', name: "The cobbler's", open: [7, 19], wares: 'shoes', wear: ['cobbler', 'shoemaker', 'cordwainer'],
      text: 'A bench, a last, and a wall of other people\'s feet carved in wood. The cobbler looks at your boots before he looks at you, and learns more.',
      items: [
        { t: 'Have the king\'s boots resoled while he waits', cost: 2, fx: { spirits: 3, rest: 2 }, mins: 30, out: 'You sit in your hose on a three-legged stool like any carter. The new soles are oak-bark leather from Tanners\' Row and will outlast the uppers.' },
        { t: 'Shoes for the almshouse, twelve pair', cost: 24, fx: { commons: 2 }, mins: 10, once: 'shoes', out: 'He will measure the old men himself. They will complain of the fit all winter, warmly.' },
      ] },
    { id: 'hatter', a: 'smithrow', b: 'r3', name: "The hatter's, at the tall house", open: [8, 19], wear: ['hatter', 'capper', 'milliner'],
      text: 'Felt, steam and a row of wooden heads, each wiser-looking than its customer. The hatter has never yet told a man a hat did not suit him, and has an excellent trade.',
      items: [
        { t: 'A straw hat against the sun, like any reaper\'s', cost: 1, fx: { spirits: 3 }, mins: 10, out: 'It suits you, he says. It does not. You wear it down the Row regardless and two reapers touch theirs to it.' },
      ] },
    { id: 'furrier', a: 'highst', b: 'saddler', name: "The saddler and furrier's", open: [8, 18], wares: 'saddle', wear: ['furrier', 'saddler', 'skinner'],
      text: 'Half the shop smells of new leather and the other half of fox. The saddler and the furrier are brothers and have not agreed about the window since their father died.',
      items: [
        { t: 'A new girth and stirrup leathers for the grey', cost: 8, fx: { spirits: 3, host: 1 }, mins: 15, once: 'girth', out: 'Stitched double, waxed thread. The Master of Horse will inspect it for a fault and be put out not to find one.' },
        { t: 'A coney-fur muff for Princess Wren', cost: 7, flag: 'gift_wren', fx: { spirits: 2 }, mins: 10, out: 'Grey coney, lined with blue. She will keep a book in it, as you both know.' },
      ] },
    { id: 'scrivener', a: 'highst', b: 'guildhall', name: "The scrivener's table at the Guildhall", open: [9, 17],
      text: 'Under the Guildhall arcade a scrivener keeps a table of books for sale: eleven of them, chained, which is the largest library in Underwall outside your own daughter\'s bedchamber.',
      items: [
        { t: 'A bestiary, with pictures, for Princess Wren', cost: 36, flag: 'gift_wren', fx: { spirits: 3 }, mins: 15, out: 'The elephant has hooves and the whale has a town on its back. She will correct it in the margins, in ink, and treasure it.' },
        { t: 'A primer for the almshouse school', cost: 10, fx: { commons: 1, church: 1 }, mins: 10, once: 'primer', out: 'ABC, the Paternoster, and a woodcut of a king who looks nothing like you. The rector will chain it, from habit.' },
        { t: 'Have a letter written fair to Queen Maud', cost: 3, fx: { nobles: 1 }, mins: 25, once: 'letter', out: 'He adds four courtesies you did not dictate and removes one opinion you did. It is a better letter. You sign it.' },
      ] },
    { id: 'barber', a: 'market', at: 'barber', name: 'The barber-surgeon', open: [7, 18], wares: 'barber',
      text: 'One chair, set in the street for the light, and a pole striped red for reasons he will explain if you let him. He strops the razor on his palm and waits.',
      items: [
        { t: 'A shave and the hair trimmed', cost: 1, fx: { clean: 14, spirits: 4 }, mins: 20, out: 'He talks the whole time and says nothing a king could repeat. You rise lighter by a beard and three rumours.' },
        { t: 'Have him look at the old shoulder', cost: 3, fx: { rest: 8 }, mins: 20, out: '"A lance, sire? A long time back. It was set by a farrier." He presses once, precisely, and something that has been wrong for eleven years is briefly right.' },
      ] },
    { id: 'pies', a: 'market', at: 'stall:pies', name: 'The pie stall', open: [8, 18], wares: 'pies',
      text: 'Hot, and no questions. The pies are stacked by size and the pieman by reputation; both are solid.',
      items: [
        { t: 'A mutton pie, eaten walking', cost: 1, fx: { hunger: 22, spirits: 2 }, mins: 10, out: 'The gravy goes down your wrist. It is the best thing you have eaten this week, and you have a cook with opinions.' },
        { t: 'Pies for the gate watch', cost: 5, fx: { host: 1 }, mins: 10, once: 'watchpies', out: 'A dozen in a cloth, sent up to the gatehouse. The serjeant will take two and call it inspection.' },
      ] },
    { id: 'toys', a: 'market', at: 'stall:wares', name: 'The stall of needful things', open: [8, 18], wares: 'wares',
      text: 'Candles, pots, needles, and at the front where small hands can reach them: tops, whistles, a jointed wooden knight and a rag doll with a stitched frown.',
      items: [
        { t: 'A jointed wooden knight for Prince Tam', cost: 2, flag: 'gift_tam', fx: { spirits: 2 }, mins: 5, out: 'His arm goes up and down when you pull the string. So, the stallholder observes, does everyone\'s.' },
        { t: 'A rag doll for Princess Ada', cost: 1, flag: 'gift_ada', fx: { spirits: 2 }, mins: 5, out: 'It will be chewed within the hour and loved for ten years.' },
        { t: 'A whistle apiece for the children by the well', cost: 3, fx: { commons: 1, spirits: 3 }, mins: 10, once: 'whistles', out: 'Six whistles. The square will know by noon who is to blame, and the mothers by evening.' },
      ] },
    { id: 'booths', a: 'green', at: [189.6, 62.9], name: 'The fair booths', open: [9, 20], wares: 'cheap',
      text: 'Ribbons, ale, gingerbread and the cheapjack, who has a saint\'s tooth at two shillings and, if you prefer, another from the same saint.',
      items: [
        { t: 'Gilt gingerbread and a cup of spiced ale', cost: 1, fx: { hunger: 10, spirits: 6 }, mins: 10, out: 'The gilt comes off on your fingers. A small girl informs you that you have it on your beard, and is right.' },
        { t: 'Ribbons for the queen: the green and the gold', cost: 2, flag: 'gift_elinor', fx: { spirits: 2 }, mins: 5, out: 'A fairing, like any man buys his wife. She has silk from Aurenne in a chest and will wear these on Sunday.' },
        { t: 'A looking-glass and a paper of pins: a fortune of small things', cost: 5, fx: { spirits: 4, commons: 1 }, mins: 10, once: 'fairing', out: 'You have no use for either and give them to the first girl who stares. The cheapjack doubles his prices behind you on the strength of the royal custom.' },
      ] },
  ];

  /* ---------- clothes: garments come from Wardrobe.SHOP ({ id, name, price, seller }) and are granted with Wardrobe.grant(id) ---------- */
  const WEAR = { draper: [['w_cloak_blue', 'A cloak of Harrow blue', 28], ['w_tunic_russet', 'A russet tunic, plain and good', 9]], tailor: [['w_doublet_green', 'A green doublet, cut close', 22], ['w_hood_plain', 'A plain hood, such as anyone wears', 4]],
    cobbler: [['w_boots_riding', 'Riding boots, oak-tanned', 12], ['w_shoes_town', 'Town shoes, turned', 6]], hatter: [['w_hat_felt', 'A felt hat with a feather', 7], ['w_cap_wool', 'A wool cap', 2]], furrier: [['w_mantle_fox', 'A mantle trimmed with fox', 60], ['w_gloves_coney', 'Gloves lined with coney', 9]] };
  const wardrobe = () => (typeof Wardrobe !== 'undefined' && Wardrobe && Wardrobe.SHOP ? Wardrobe : null);
  function garments(p) {
    if (!p.wear) return []; const W = wardrobe(); let list;
    if (W) { list = W.SHOP.filter(g => p.wear.indexOf(String(g.seller || '').toLowerCase()) >= 0 || g.seller === p.id); }
    else list = (WEAR[p.id] || []).map(g => ({ id: g[0], name: g[1], price: g[2] }));
    return list.slice(0, 6).map(g => ({ t: g.name, cost: g.price || 0, mins: 15, wear: g.id, fx: { spirits: 3 }, sold: 'In the king\'s wardrobe', out: 'Measured, pinned, altered and wrapped. It will be sent up to Alys at the keep, who will have views, and will lay it out all the same.' }));
  }
  const owns = id => { const W = wardrobe(); try { if (W && W.owns) return !!W.owns(id); if (W && W.has) return !!W.has(id); } catch (e) { } return !!St.flags()['own_' + id]; };
  const things = p => garments(p).concat(p.items);
  const listeners = [];

  /* ---------- state: the game's, or a small local purse ---------- */
  const LBL = { hunger: 'Hunger', rest: 'Rest', clean: 'Cleanliness', spirits: 'Spirits', commons: 'Commons', nobles: 'Nobles', church: 'Church', host: 'The Host', treasury: 'Treasury', granary: 'Granary', renown: 'Renown' };
  const L = { treasury: 300, flags: {}, today: {}, day: 1, val: {} };
  const St = {
    treasury: () => GAME ? Game.S.treasury : L.treasury,
    flags: () => GAME ? Game.S.flags : L.flags,
    today: () => { if (GAME) { const t = Game.S.today; return t.shops || (t.shops = {}); } const d = HAS_TF() ? Townfolk.day() : 1; if (d !== L.day) { L.day = d; L.today = {}; } return L.today; },
    hour: () => GAME ? Game.hour() : HAS_TF() ? Townfolk.hour() : 12,
    apply(fx) { if (GAME) return Game.apply(fx); const m = []; for (const k in fx) { if (!fx[k]) continue; if (k === 'treasury') L.treasury = Math.max(0, L.treasury + fx[k]); else L.val[k] = (L.val[k] || 0) + fx[k]; m.push([LBL[k] || k, fx[k]]); } return m; },
    pass(mins) { if (GAME) Game.pass(mins); else if (HAS_TF() && Townfolk.setHour) Townfolk.setHour(Townfolk.hour() + mins / 60); },
    save() { if (GAME && Game.save) Game.save(); },
  };

  /* ---------- a plain card and spot labels for pages without the game layer ---------- */
  let host = null, lab = null, open = false, pending = null;
  function css() {
    if (document.getElementById('ts-css')) return; const s = document.createElement('style'); s.id = 'ts-css';
    s.textContent = '#ts-card{position:fixed;inset:0;z-index:9;display:none;align-items:flex-end;justify-content:center;background:rgba(14,11,18,.45)}#ts-card.on{display:flex}' +
      '#ts-card .cbox{width:min(560px,100vw);max-height:78vh;overflow-y:auto;box-sizing:border-box;background:#e9dcb8;color:#2a1c10;border:2px solid #1b1520;border-bottom:0;box-shadow:inset 0 0 0 2px #c9b684,0 -3px 0 #0b090e;padding:14px 16px 16px;font-family:"Courier New",ui-monospace,monospace}' +
      '#ts-card .ckick{font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#8a5a2a}#ts-card .ctitle{font-size:17px;font-weight:700;line-height:1.25;margin:3px 0 8px}#ts-card .cp{font-size:14px;line-height:1.45;margin:0 0 8px}' +
      '#ts-card .cfx{font-size:12px;font-weight:700;margin:4px 0 8px;display:flex;gap:10px;flex-wrap:wrap}#ts-card .up{color:#2f6a34}#ts-card .dn{color:#a02a2a}#ts-card .cops{display:flex;flex-direction:column;gap:7px;margin-top:10px}' +
      '#ts-card .cop{display:block;width:100%;text-transform:none;text-align:left;font:inherit;font-weight:700;font-size:14px;letter-spacing:0;line-height:1.3;padding:11px 12px;border:2px solid #1b1520;background:#3b2f3f;color:#f1e6c8;white-space:normal;cursor:pointer}' +
      '#ts-card .cop small{display:block;font-size:10px;font-weight:400;text-transform:uppercase;letter-spacing:.5px;color:#c9a04a;margin-top:2px}#ts-card .cop.off{opacity:.45;cursor:default}' +
      '#ts-spots{position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden}.ts-spot{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;white-space:nowrap;font:700 12px "Courier New",ui-monospace,monospace;color:#2a1c10;background:#fff3d8;border:2px solid #1b1520;padding:4px 8px;box-shadow:0 2px 0 #0b090e}' +
      '.ts-spot::after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-4px;border:4px solid transparent;border-top-color:#1b1520}';
    document.head.appendChild(s);
  }
  function localCard(c) {
    css(); if (!host) { host = document.createElement('div'); host.id = 'ts-card'; document.body.appendChild(host); }
    const el = (t, k, h) => { const d = document.createElement(t); d.className = k; d.innerHTML = h; return d; };
    host.innerHTML = ''; open = true; Castle.paused = true; const box = el('div', 'cbox', '');
    if (c.kicker) box.appendChild(el('div', 'ckick', esc(c.kicker))); box.appendChild(el('div', 'ctitle', esc(c.title)));
    for (const p of c.body || []) box.appendChild(el('p', 'cp', p));
    if (c.moved && c.moved.length) box.appendChild(el('div', 'cfx', c.moved.map(m => '<span class="' + (m[1] > 0 ? 'up' : 'dn') + '">' + esc(m[0]) + ' ' + (m[1] > 0 ? '&#9650;' : '&#9660;') + '</span>').join(' ')));
    const ops = el('div', 'cops', '');
    for (const o of c.options || [{ t: 'Continue' }]) { const b = el('button', 'cop' + (o.off ? ' off' : ''), esc(o.t) + (o.note ? '<small>' + esc(o.note) + '</small>' : '')); if (!o.off) b.onclick = () => { closeLocal(); if (o.on) o.on(); }; ops.appendChild(b); }
    box.appendChild(ops); host.appendChild(box); host.classList.add('on');
  }
  function closeLocal() { if (host) host.classList.remove('on'); open = false; Castle.paused = false; }
  const card = c => GAME ? GameUI.card(c) : localCard(c);
  const isOpen = () => GAME ? GameUI.isOpen() : open;

  /* ---------- where each place is ---------- */
  function pos(p) {
    if (p._p) return p._p; let x, y;
    if (p.xyz) return p.xyz;
    if (p.b) { const b = VB()[p.b]; x = b.door[0]; y = b.door[1]; } else if (typeof p.at === 'string') { const g = SP()[p.at], q = g.pts[p.at.indexOf('stall:') === 0 && g.pts.length > 1 ? 1 : 0]; x = q[0]; y = q[1]; } else { x = p.at[0]; y = p.at[1]; }
    const z = Village.height ? Village.height(p.a, x, y) : 0; if (!Castle.areas[p.a] || !Castle.areas[p.a]._tg) return [x, y, z];
    return p._p = [x, y, z];
  }
  const isOpenNow = p => { const h = St.hour(); return h >= p.open[0] && h < p.open[1]; };
  const hrs = p => (p.open[0] < 10 ? '0' : '') + p.open[0] + ':00 to ' + p.open[1] + ':00';
  const clock = () => { const h = St.hour(), hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm; };

  /* ---------- the card ---------- */
  function state(p, it) {      // why an item cannot be bought now, or null
    if (it.flag && St.flags()[it.flag]) return it.sold || 'Bought already';
    if (it.wear && owns(it.wear)) return it.sold;
    if (it.once && St.today()[it.once]) return 'Done for today';
    if ((it.cost || 0) > St.treasury()) return 'The purse will not stretch';
    return null;
  }
  function shop(p) {
    const area = Castle.areas[p.a], body = [esc(p.text)];
    if (!isOpenNow(p)) return card({ kicker: (area.short || area.name) + ' · ' + clock(), title: p.name, body: [esc(p.shut || 'Shuttered and barred. A sign in a careful hand gives the hours as ' + hrs(p) + ', and the hours do not appear to make exceptions.')], options: [{ t: 'Leave' }] });
    const W = p.wares && HAS_TF() && Townfolk.WARES && Townfolk.WARES[p.wares];
    if (W) body.push('<i>' + esc(W[0]) + ':</i> ' + W[1].map(w => esc(w[0]) + ' ' + esc(w[1])).join(' · ') + '.');
    body.push('The purse holds <b>' + Math.round(St.treasury()) + '</b> crowns.');
    card({ kicker: (area.short || area.name) + ' · ' + clock(), title: p.name, body,
      options: things(p).map(it => { const why = state(p, it); return { t: it.t, note: why || (it.cost ? it.cost + (it.cost === 1 ? ' crown' : ' crowns') : 'Free') + (it.once ? ' · once a day' : '') + (it.roll ? ' · a wager' : ''), off: !!why, on: () => buy(p, it) }; }).concat([{ t: 'Leave' }]) });
  }
  function buy(p, it, quiet) {
    if (state(p, it)) return quiet ? null : shop(p);
    let fx = Object.assign({}, it.fx || {}), out = it.out;
    if (it.roll) { const r = Math.random(); const pick = it.roll.find(q => r < q[0]) || it.roll[it.roll.length - 1]; fx = Object.assign({}, pick[1]); out = pick[2]; }
    fx.treasury = (fx.treasury || 0) - (it.cost || 0);
    const moved = St.apply(fx); if (it.flag) St.flags()[it.flag] = true; if (it.once) St.today()[it.once] = true;
    if (it.wear) { const W = wardrobe(); St.flags()['own_' + it.wear] = true; try { if (W && W.grant) W.grant(it.wear); } catch (e) { } }
    if (GAME && Game.bought && it.cost) try { Game.bought(it.cost, it.t); } catch (e) { }      // the money goes into the town's trade
    for (const f of listeners) try { f(p, it); } catch (e) { }
    St.pass(it.mins || 10); St.save(); log.push({ id: p.id, t: it.t, cost: it.cost || 0 });
    if (quiet) return { out, moved };
    card({ kicker: p.name, title: it.t, body: [esc(out)], moved, options: [{ t: 'Something else', on: () => shop(p) }, { t: 'Leave' }] });
  }
  const log = [];

  /* ---------- spots ---------- */
  const near = p => { const K = api().K(), q = pos(p); return Math.hypot(K.x - q[0], K.y - q[1]) < 16; };
  const label = p => near(p) && isOpenNow(p) ? p.name : null;
  function install() {
    if (GAME) { for (const p of PLACES) GameUI.addSpot({ get a() { return p.a; }, get x() { return pos(p)[0]; }, get y() { return pos(p)[1]; }, get z() { return pos(p)[2]; }, r: 2.4, label: () => label(p), go: () => shop(p), shop: p.id }); return; }
    css(); lab = document.createElement('div'); lab.id = 'ts-spots'; document.body.appendChild(lab); let els = [];
    const use = p => { const K = api().K(), q = pos(p), n = api().nearest(q[0], q[1], q[2], 2.5) || q; if (Math.hypot(K.x - n[0], K.y - n[1]) < 2.4 && Math.abs(K.z - n[2]) < 1) { pending = null; shop(p); } else if (api().walkTo(n[0], n[1], n[2])) pending = { p, n }; };
    Castle.on('enter', area => { lab.innerHTML = ''; els = []; pending = null; for (const p of PLACES) if (p.a === area.id) { const d = document.createElement('div'); d.className = 'ts-spot'; d.onclick = e => { e.stopPropagation(); if (!open) use(p); }; lab.appendChild(d); els.push([p, d]); } });
    Castle.on('update', () => { if (!pending || open) return; const K = api().K(); if (Math.hypot(K.x - pending.n[0], K.y - pending.n[1]) < 2.4 && Math.abs(K.z - pending.n[2]) < 1) { const p = pending.p; pending = null; K.path = null; shop(p); } else if (!K.path) pending = null; });
    Castle.on('draw', () => { for (const [p, d] of els) { const t = open ? null : label(p); if (!t) { d.style.display = 'none'; continue; } if (d.textContent !== t) d.textContent = t; d.style.display = ''; const q = pos(p), s = api().toScreen(q[0], q[1], q[2] + 1.9); d.style.left = s[0] + 'px'; d.style.top = s[1] + 'px'; } });
  }
  if (typeof Castle !== 'undefined' && typeof Village !== 'undefined') install();

  return { PLACES, pos, things, why: (p, it) => (isOpenNow(p) ? state(p, it) : 'Shut'), take: (p, it) => (isOpenNow(p) ? buy(p, it, true) : null), shop, isOpenNow, on: f => listeners.push(f), open: id => { const p = PLACES.find(q => q.id === id); if (p) shop(p); return !!p; }, isOpen, log, local: L, game: GAME,
    purse: () => St.treasury(), flags: () => St.flags(), today: () => St.today() };
})();
