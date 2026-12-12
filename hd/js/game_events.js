'use strict';
/*
 * The life of the place (docs/DESIGN.md 4.7): one special event a day, and small moments between people.
 *
 * EVENTS: something communal happens every day, in the town or the castle, at a set hour. It is named in
 *   the morning and on the "what now" line; a white tag appears where it is held; going is optional.
 *   { day, name, area, from, to, tell (morning line), text: [paragraphs], options: [{ t, fx, out }] }
 * MOMENTS: short exchanges between two of the household that simply happen near the king. Nothing
 *   announces them and they change nothing; they are there to be overheard.
 *   { a, b (names, or roles: guard | villager | noble | monk), lines: [[0 or 1, text], ...] }
 * Both lists are plain data and meant to grow.
 */
const GameEvents = (function () {
  const S = () => Game.S, api = () => Castle.api, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const E = (day, name, area, from, to, tell, text, options) => ({ day, name, area, from, to, tell, text, options });
  const EVENTS = [
    E(1, 'The household presents itself', 'court', 15, 17, 'The household wishes to present itself to you in the great court this afternoon. All forty-eight of them. Master Pike has had them practising.',
      ['They are drawn up by rank across the court, from the chancellor to the spit boy, scrubbed and solemn. Master Pike reads every name. It takes some time. Nobody fidgets except the spit boy, and he is trying.', 'At the end there is a silence in which you are plainly meant to say something.'],
      [{ t: '"I have commanded worse companies. None I was prouder to be given."', fx: { spirits: 5, host: 1, xp: 5 }, out: 'It goes through them like wind through barley. Mistress Brask is seen to use her apron.' },
        { t: 'Walk the line and ask each of them their work.', fx: { spirits: 3, commons: 1, xp: 8 }, out: 'It takes an hour. You learn that the castle has a man whose whole duty is candles, and that he has thoughts on them.' }]),
    E(2, 'Market day', 'market', 9, 15, 'It is market day in Underwall. The square will be full by nine.',
      ['Every stall is up and the square smells of bread and onions and wet wool. A space clears round you as you walk, and then, when you buy a pie and eat it standing like anyone, it closes again.'],
      [{ t: 'Buy something at every stall.', fx: { treasury: -4, commons: 2, hunger: 15, xp: 5 }, out: 'You go home with a cheese, a ribbon, two eels and a knife you did not need. The square will talk of it for a week.' },
        { t: 'Stand a while and listen to the prices.', fx: { commons: 1, xp: 8 }, out: 'Flour is up. Wool is down. Nobody blames you yet, which you note.' }]),
    E(3, 'The children\'s lesson', 'N1', 14, 16, 'Brother Oswin gives the prince and princess their lesson in the library this afternoon. The princess has asked that you come. The prince has asked that you rescue him.',
      ['Wren is reading the treaty of your grandfather aloud and correcting it. Tam is drawing a horse in the margin of a psalter. Brother Oswin has the look of a man holding two leads with one hand.'],
      [{ t: 'Sit and hear the princess out.', fx: { spirits: 6, xp: 5 }, out: 'She has found three errors and a clause nobody has enforced in fifty years. You suspect she is the one who will be remembered.' },
        { t: 'Teach the prince to draw the horse properly.', fx: { spirits: 6, xp: 5 }, out: 'It is a good horse by the end. He gives it a knight. The knight is you, he says, "but taller."' }]),
    E(4, 'Evensong for the Fen March', 'CH0', 18, 20, 'Father Anselm will sing evensong tonight for the people of the Fen March. He does not ask you to come. He mentions it twice.',
      ['The chapel is full to the doors: the household, half the town, and at the back the Fen folk, who do not know the Harrowmark tunes and sing anyway.', 'Father Anselm reads the names of the towns Drossen has taken. It is a longer list than you knew.'],
      [{ t: 'Stand at the back, with the Fen folk.', fx: { church: 3, commons: 2, spirits: 2, xp: 5 }, out: 'A woman beside you is holding a child\'s shoe. She does not know who you are until the blessing, and then she only nods, as one mourner to another.' },
        { t: 'Take the king\'s seat, as the day deserves.', fx: { church: 2, nobles: 1, xp: 5 }, out: 'The bell tolls once for each town. You count them with everyone else.' }]),
    E(5, 'The garrison\'s wrestling', 'bailey', 15, 17, 'The garrison holds its wrestling in the bailey this afternoon. Ser Wat is undefeated. Ser Wat has always been undefeated.',
      ['A ring of straw, a roaring crowd, and Ser Wat Dunmore standing in the middle of it like a gatehouse someone has taught to smile. The serjeant asks, very carefully, whether His Grace would care to present the prize, or...'],
      [{ t: 'Present the prize.', fx: { host: 2, spirits: 3, xp: 5 }, out: 'Ser Wat receives a ham with the gravity of a man being knighted a second time.' },
        { t: 'Take off the crown and step into the ring.', fx: { host: 4, renown: 2, clean: -20, spirits: 6, nobles: -1, xp: 12 }, out: 'You last longer than anyone expected, including you. He puts you down gently, helps you up, and says, "Good, sire," and means it. The garrison will follow you anywhere now.' }]),
    E(6, 'The lantern night', 'market', 19, 22, 'Tonight is the lantern night in Underwall: every house sets a light in its window for someone far from home. Nobody can remember why. Everybody does it.',
      ['The square is dark except for the windows, and every window has a lantern: hundreds of them, gold on the cobbles, and people walking between them quietly as if in church.', 'This year there are lanterns on the ground along the east road too. Those are the Fen folk\'s, for the children Drossen counted and kept.'],
      [{ t: 'Light one yourself and set it with the others on the road.', fx: { commons: 4, church: 1, spirits: 4, xp: 8 }, out: 'Nobody says anything. But when you look back from the gate, every lantern in the town has been turned a little toward the castle.' },
        { t: 'Walk the square and say nothing; it is their night.', fx: { commons: 2, spirits: 5, xp: 5 }, out: 'It is the most beautiful thing in your kingdom and you had not known it was there.' }]),
    E(8, 'Bread for the wall', 'W0', 12, 14, 'Mistress Brask is baking for every man who stood on the wall yesterday. She would take it kindly if the king carried the first basket.',
      ['Two hundred loaves, and the hall full of men with bandages and enormous appetites. The first basket is heavier than it looks.'],
      [{ t: 'Carry it, and the second.', fx: { host: 4, spirits: 3, hunger: 20, xp: 6 }, out: 'You serve the lower tables yourself. A boy of seventeen with his arm in a sling tries to stand and you tell him to sit down, which he will repeat to his grandchildren.' }]),
    E(9, 'Market day', 'market', 9, 15, 'It is market day again, and thinner than last week. People have come all the same.',
      ['Fewer stalls, more talk. The talk stops when you are near and starts again warmer when you have passed, which is the right way round.'],
      [{ t: 'Buy the town a barrel at the Boar\'s Regret.', fx: { treasury: -12, commons: 3, spirits: 3, xp: 5 }, out: 'The toast is to the king, then to the wall, then to the goose, at which point you leave them to it.' },
        { t: 'Ask the stallholders what they are short of.', fx: { commons: 2, xp: 8 }, out: 'Salt, nails and sleep. You can do something about two of those.' }]),
    E(10, 'The knights\' tourney', 'bailey', 14, 17, 'The household knights hold a tourney in the bailey this afternoon, "to keep the edge on". Ser Isolde has been up since four.',
      ['Banners on the barracks roof, the whole castle on the walls to watch, and the four of them riding at the quintain as though it had insulted their mothers. Ser Isolde breaks three lances. Ser Corwin does not ride at all and wins the archery from a chair.'],
      [{ t: 'Give the day\'s prize to Ser Isolde.', fx: { host: 2, spirits: 4, xp: 6 }, out: 'She kneels for it, grinning like a child. Ser Bryn tells her she dropped her shoulder on the second pass. From him this is a sonnet.' },
        { t: 'Take a lance yourself.', fx: { host: 3, renown: 3, spirits: 6, rest: -10, xp: 12 }, out: 'You have not done this in a year and it shows for exactly one pass. Then it does not show at all. The walls are still cheering when you dismount.' }]),
    E(11, 'The harvest fair', 'market', 11, 18, 'The harvest fair is on the green today, war or no war: pies to be judged, a wrestling, and a bear of doubtful provenance.',
      ['There is bunting. There is a pie the size of a cartwheel. The bear dances rather well and, when it thinks nobody is looking, scratches itself like two men from Smith Row.', 'They would like the king to judge the pies. There are nineteen pies. Every baker in Underwall is watching your face.'],
      [{ t: 'Judge honestly.', fx: { commons: 2, hunger: 30, spirits: 4, xp: 8 }, out: 'The widow Aldous wins. Ned Crumb comes fourth and takes it like a man whose loaf weighed sixteen ounces all along.' },
        { t: 'Declare nineteen winners.', fx: { commons: 3, hunger: 30, spirits: 3, nobles: -1, xp: 5 }, out: 'It is cowardice and everyone knows it and everyone is delighted.' }]),
    E(12, 'A story for the nursery', 'N2', 19, 21, 'The children have asked for a story at bedtime. A true one, the prince says. With a sword in it.',
      ['Ada is asleep in the cradle with her fist in her mouth. Wren has her chin on her knees. Tam has a wooden sword across his lap, in case the story needs help.'],
      [{ t: 'Tell them about the bridge at Carrow, and the friend who held it.', fx: { spirits: 8, xp: 5 }, out: 'You leave out how it ended. Wren notices that you have left something out, and lets you.' },
        { t: 'Tell them about the lantern night, and why the lights face east now.', fx: { spirits: 7, xp: 5 }, out: 'Tam asks if the counted children have fathers. You say yes. He thinks about that for a long time and then holds your hand, which he is too old for and does anyway.' }]),
    E(13, 'The king feeds the town', 'W0', 18, 21, 'By your leave, the great hall is open tonight to all Underwall: every trestle in the castle is out and Mistress Brask has not slept. Tomorrow may be hard. Tonight nobody eats alone.',
      ['They come up the hill in their best, four hundred of them, shy at the gate and loud by the second course. A cobbler is sitting next to the chancellor. The chancellor is, against all precedent, enjoying it.', 'Somebody starts the old harvest song and the whole hall has it by the second line, soldiers and bakers and the queen, and for the length of one song there is no such place as Drossen.'],
      [{ t: 'Stand, and give them the toast: "To Harrowmark. All of it."', fx: { commons: 6, host: 3, church: 1, treasury: -45, granary: -1, hunger: 60, spirits: 10, xp: 12 }, out: 'The roof holds. It is a near thing.' },
        { t: 'Leave the high table and eat among them.', fx: { commons: 7, nobles: -2, treasury: -45, granary: -1, hunger: 60, spirits: 9, xp: 12 }, out: 'You end the night between a fishwife and a serjeant, arguing about weirs. It is the best dinner of your reign.' }]),
    E(15, 'Mending day', 'court', 10, 14, 'The whole castle turns out today to mend what the siege broke. Master Pike has a list. Master Pike has several lists.',
      ['Masons on the wall, carpenters at the gate, the laundry maids passing stones hand to hand, and Father Anselm with his sleeves rolled, mixing mortar extremely badly.'],
      [{ t: 'Take a place in the line passing stone.', fx: { commons: 2, host: 2, clean: -25, rest: -8, spirits: 4, xp: 8 }, out: 'Nobody remarks on it, which is the compliment. The stone goes up the wall.' },
        { t: 'Walk the works with Pike and decide what is done first.', fx: { nobles: 1, host: 1, xp: 8 }, out: 'The gate, then the well, then the chapel roof. Pike crosses out his lists and looks almost happy.' }]),
    E(16, 'Market day', 'market', 9, 15, 'Market day. Half the stalls are selling to soldiers now, and the prices know it.',
      ['Whetstones, boot grease, charms against arrows. A girl is selling ribbons in red and gold "for the king\'s men" and doing better than the butcher.'],
      [{ t: 'Wear one.', fx: { commons: 3, host: 1, spirits: 3, xp: 5 }, out: 'By noon the whole square is wearing them. By evening so is the garrison. Ser Bryn wears his inside his collar, where nobody can prove it.' }]),
    E(17, 'The vigil of arms', 'CH0', 20, 22, 'The young soldiers of the Host keep vigil in the chapel tonight before their first march. It is an old custom. The old soldiers say it helps.',
      ['Forty boys kneeling in borrowed mail, candles, and the long quiet. Some are praying. Most are trying not to look frightened in front of the others.'],
      [{ t: 'Kneel with them the whole watch.', fx: { host: 5, church: 2, rest: -12, xp: 10 }, out: 'Near midnight one of them whispers, "Were you afraid, sire, the first time?" You say, "Every time." Forty backs get a little straighter.' },
        { t: 'Walk among them and learn their names.', fx: { host: 4, spirits: 2, xp: 8 }, out: 'Wat Thorne. Jem Alder\'s eldest. A baker\'s boy called Col, a third one. You will remember them on the day, which is the point, and the cost.' }]),
    E(18, 'The queen\'s garden', 'garden', 16, 18, 'The queen asks that you walk with her in the garden this afternoon. No papers, she says. No Finch.',
      ['The roses are over but the orchard is heavy, and for half an hour she talks about nothing: her aunt\'s terrible dogs, the first time she saw Harrowmark, how small she thought it. "And now I would not trade it for all Aurenne," she says. "You may tell nobody."'],
      [{ t: 'Tell her what you are afraid of.', fx: { spirits: 10, xp: 6 }, out: 'She listens to all of it. Then she says, "Good. A king who was not afraid of this would be a fool, and I did not marry one." You go in to supper lighter.' },
        { t: 'Ask her what she would do.', fx: { spirits: 6, aurenne: 3, xp: 8 }, out: 'She tells you, in order, with numbers. You realise she has been waiting three weeks to be asked.' }]),
    E(19, 'The fool\'s play', 'W0', 19, 21, 'Pip has written a play. The household is performing it after dinner. Ser Humphrey has asked, twice, what it is about.',
      ['It is called "The Counted Bean" and it is about a treasurer who mislays a single bean and takes the kingdom apart to find it. Old Perrin plays the bean. The pages play the kingdom.', 'Ser Humphrey sits through it like a man at his own funeral. At the end, very slowly, he applauds.'],
      [{ t: 'Call for it again tomorrow.', fx: { spirits: 9, nobles: -1, xp: 5 }, out: 'There is, by tomorrow, a second act.' },
        { t: 'Send Ser Humphrey a bean, with your compliments.', fx: { spirits: 8, xp: 5 }, out: 'He keeps it. Years from now it will be found in his desk, in a small box, labelled.' }]),
    E(20, 'The night before the march', 'bailey', 18, 21, 'The Host marches at dawn, for the first time in forty years. Tonight the bailey is full of fires, and families come up from the town to say what people say.',
      ['Every fire has a soldier and somebody holding on to him. Agnes Thorne is there. The smith is going round with a hammer, fixing straps nobody asked him to fix. Somebody has given Lady Margery a red and gold ribbon.'],
      [{ t: 'Go from fire to fire.', fx: { host: 5, commons: 3, rest: -10, xp: 10 }, out: 'You are given bread at one fire, a charm at another, and at a third a small boy\'s solemn instruction to bring his father back. You say you will try. You do not say more than that. He seems to respect it.' },
        { t: 'Speak to them all once, from the barracks steps, and let them have their evening.', fx: { host: 4, commons: 2, xp: 8 }, out: '"We did not want this. We are going so that nobody\'s children are counted. Sleep if you can." It is the shortest speech of your reign and the one they will remember.' }]),
    E(22, 'The homecoming', 'market', 12, 16, 'The Host comes home through Underwall at noon, and the town has been sweeping the street since dawn.',
      ['Bells, and people on every roof, and the Host marching in with the children of Fenwick riding on the baggage carts, staring at a town with colours in it.', 'A woman breaks out of the crowd and runs alongside a cart, calling two names. Two heads come up.'],
      [{ t: 'Get down from your horse and walk in with the men.', fx: { commons: 5, host: 3, spirits: 10, xp: 10 }, out: 'You do not see the end of it for the crowd. You hear it. It is the best sound you have heard in twenty years of soldiering.' }]),
    E(23, 'Market day', 'market', 9, 15, 'Market day. The Fenwick children have been given a penny each by the wards of the town, and are loose in the square.',
      ['They do not know how to spend it. They were not let to choose things, where they were. The stallholders have worked this out and are being very patient, all of them, even the butcher.'],
      [{ t: 'Help one of them choose.', fx: { commons: 2, spirits: 8, xp: 5 }, out: 'It takes her a quarter of an hour to decide on a honey cake. She eats half and puts half in her sleeve, for later, in case. You find you have to look at the well for a while.' }]),
    E(24, 'A wedding in the chapel', 'CH0', 11, 13, 'Tobin of the kitchen marries Bess of the laundry this morning, if you gave them leave; if you did not, Father Anselm is marrying somebody, and has asked you to come.',
      ['The chapel smells of rosemary. The groom has been scrubbed until he shines. Mistress Brask\'s cake requires two men and a hurdle.', 'When Father Anselm asks who gives this woman, the whole laundry says "We do," in a voice that suggests the groom should take note.'],
      [{ t: 'Give them the bride-ale from the king\'s own cellar.', fx: { spirits: 7, commons: 2, treasury: -8, xp: 5 }, out: 'Old Perrin is seen to weep, which he puts down to the rosemary.' },
        { t: 'Dance at it.', fx: { spirits: 9, commons: 2, nobles: -1, xp: 6 }, out: 'You dance like a soldier, which is to say in step and with great determination. The queen dances like a queen, and laughs at you the whole time.' }]),
    E(25, 'The blessing of the banners', 'court', 10, 12, 'The banners of the Host, and of whoever marches with us, are to be blessed in the great court this morning.',
      ['Red and gold in the middle, and around them whatever colours the map table has earned you: all in one court, in the sun, for the first time anyone living can remember.', 'Father Anselm blesses each one. He has had to look up how; it has not been done in forty years.'],
      [{ t: 'Carry the Harrowmark banner to him yourself.', fx: { host: 4, church: 2, nobles: 2, xp: 8 }, out: 'It is heavier than you remember, or you are more careful with it. The court is so quiet you can hear the silk.' }]),
    E(26, 'Letters home', 'N1', 15, 18, 'Brother Oswin and the scribes are writing letters for any soldier who cannot write. The line is out of the library and down the stair.',
      ['"Dear Mam, I am well, the food is bad, do not sell the pig." Forty times, with variations. Princess Wren has taken a desk and is writing as fast as any of them, tongue between her teeth.'],
      [{ t: 'Take a desk.', fx: { host: 4, commons: 2, spirits: 3, xp: 8 }, out: 'A pikeman dictates to you for a quarter of an hour before he recognises the hand that is writing. He finishes the letter anyway. "And the king says hello," he adds, firmly.' },
        { t: 'Read over your daughter\'s shoulder.', fx: { spirits: 7, xp: 5 }, out: 'She is improving their spelling and leaving their words alone. You could not have taught her that. Somebody did.' }]),
    E(27, 'The long eve', 'W0', 18, 22, 'Tomorrow is the day. Tonight the great hall is open to everyone who will march and everyone who will wait.',
      ['Every bench is full. Nobody is drunk. The fool does not sing. Father Anselm says a grace that is only a line long.', 'They are all looking at the high table, and not as people look at a crown.'],
      [{ t: 'Go round the hall and speak to each of them by name.', fx: { host: 6, commons: 4, nobles: 2, church: 1, hunger: 50, rest: -8, xp: 15 }, out: 'It takes until the candles are low. You find you know all of them: every knight, every cook, the man whose whole duty is candles. A month ago you could not have done it.' },
        { t: 'Sit with your family and let the hall see it.', fx: { host: 4, commons: 4, hunger: 60, spirits: 10, xp: 12 }, out: 'Ada falls asleep on your arm with her fist in your collar. Nobody in the hall will forget what they are marching for.' }]),
    E(29, 'The bells', 'market', 10, 16, 'Every bell in Harrowmark has been ringing since first light, including the cracked one.',
      ['They are dancing in the square at ten in the morning. There are lanterns in the windows in broad daylight, and every one of them has been turned to face the road, for the ones coming home.'],
      [{ t: 'Go down and be among them.', fx: { commons: 6, spirits: 12, xp: 10 }, out: 'You are danced with by a fishwife, embraced by a miller, and solemnly presented with a goose feather by a child who says it is from Lady Margery. You keep it.' }]),
    E(30, 'The last lantern night', 'market', 19, 22, 'Tonight the town sets its lanterns again, a month early, by common consent.',
      ['The square is gold from end to end. There are no lanterns on the east road this time. They have been brought in, and set in the windows with the rest.'],
      [{ t: 'Light the last one.', fx: { commons: 5, church: 2, spirits: 12, xp: 10 }, out: 'There was a kingdom of wool and barley and bad roads. It is still there. You went and looked.' }]),
  ];

  const N = t => [0, t], M = t => [1, t];
  const MOMENTS = [
    { a: 'Master Godwin Pike', b: 'villager', lines: [N('Eleven candles were drawn for the staff hall on Tewsday. Nine stubs were returned.'), M('Two got used up, Master Pike. That\'s what candles do.'), N('...I shall make a note that they do it faster than formerly.')] },
    { a: 'Ser Humphrey Gault', b: 'Lady Sabine Crowe', lines: [N('I ask only what your "informants" cost us a quarter.'), M('Less than not having them, Humphrey.'), N('That is not a figure.'), M('No. It is a warning.')] },
    { a: 'Lord Aldous Finch', b: 'monk', lines: [N('Forty years, Brother. I drafted the last peace myself. I was proud of the commas.'), M('They were good commas, my lord.'), N('They were. I should like them to outlive me.')] },
    { a: 'Ser Bryn Oakes', b: 'guard', lines: [N('What\'s that on your tabard?'), M('Gravy, Captain.'), N('The king\'s gravy or your own?'), M('...The king\'s, Captain.'), N('Then wear it with pride and wash it by morning.')] },
    { a: 'Queen Elinor', b: 'Prince Tam', lines: [M('When I\'m king I shall have no lessons.'), N('When you are king you will have nothing else. Ask your father.'), M('He doesn\'t have lessons.'), N('He has one every morning at eight, in front of everybody. Eat your bread.')] },
    { a: 'Father Anselm', b: 'villager', lines: [M('Is it a sin, Father, to hope a man\'s granary burns? A Drossen man\'s.'), N('It is a sin to do it. Hoping is only weather.'), M('...It\'s quite strong weather, Father.'), N('I know, child. I have had some myself.')] },
    { a: 'Pip', b: 'guard', lines: [N('Riddle: what has a hundred legs, one head, and stops for dinner?'), M('...The garrison?'), N('I was going to say a centipede with ambitions, but yours is better. I\'ll take it.')] },
    { a: 'Alys Fenn', b: 'villager', lines: [N('He came in with a boot full of pond.'), M('The king did?'), N('I don\'t ask. I dry the boot. That\'s how you keep a place.')] },
    { a: 'guard', b: 'guard', lines: [N('Quiet night.'), M('Don\'t say that.'), N('I\'m only saying it\'s quiet.'), M('That\'s how it starts. Somebody says it\'s quiet.')] },
    { a: 'guard', b: 'guard', lines: [N('They say he was twenty years in the foreign wars.'), M('They say he never once sat down to eat before his men had.'), N('Who says?'), M('Ser Bryn. And he doesn\'t say things.')] },
    { a: 'guard', b: 'guard', lines: [N('My sister\'s boy saw the clerks at Fenwick. Says they chalk a number on the door for every child.'), M('And then?'), N('And then they come back with a cart.'), M('...I\'ll take the late watch tonight. I\'ll not sleep anyway.')] },
    { a: 'guard', b: 'villager', lines: [M('You\'ve a button hanging.'), N('I\'m on watch.'), M('You can watch with a button on. Hold still.')] },
    { a: 'villager', b: 'villager', lines: [N('She\'s put butter in it again.'), M('Master Pike said no butter.'), N('Master Pike can say what he likes. He\'s not the one the king thanks.')] },
    { a: 'villager', b: 'villager', lines: [N('Did you see the lanterns from the wall?'), M('I cried, I don\'t mind saying.'), N('Everyone cried. Old Perrin said it was the smoke.'), M('There wasn\'t any smoke.'), N('That\'s what I said.')] },
    { a: 'villager', b: 'villager', lines: [N('The goose bit the serjeant again.'), M('Good.'), N('He says it\'s insubordination.'), M('She outranks him. She\'s on the household roll. I\'ve seen it.')] },
    { a: 'villager', b: 'villager', lines: [N('Is it true the baby has a tooth?'), M('Two. Dame Ottilie hasn\'t slept since Sunday.'), N('Two teeth and a kingdom. That child wants for nothing.')] },
    { a: 'villager', b: 'villager', lines: [N('What\'s he like, close to?'), M('Tired. Polite. Says thank you for the water.'), N('The old king never said thank you for the water.'), M('The old king never noticed there was water.')] },
    { a: 'villager', b: 'villager', lines: [N('Will it come to fighting, do you think?'), M('It\'s forty years since it did.'), N('That\'s not a no.'), M('No. It isn\'t.')] },
    { a: 'noble', b: 'noble', lines: [N('One hears he ate a pie in the market. Standing.'), M('One hears the market has spoken of nothing else.'), N('Is that... good?'), M('My dear, I begin to think it is how it is done.')] },
    { a: 'noble', b: 'noble', lines: [N('My cousin writes that Drossen is very orderly.'), M('So is a graveyard.'), N('I only repeat what he writes.'), M('Does he write it himself, or does a clerk hold the pen?')] },
    { a: 'monk', b: 'monk', lines: [N('The princess has returned the Chronicle. With notes.'), M('Many?'), N('She has dated the founding of the kingdom eleven years earlier and proved it.'), M('...We shall need more vellum.')] },
    { a: 'noble', b: 'villager', lines: [M('Begging pardon, my lady, the dog has your glove.'), N('Which dog?'), M('All of them, my lady. In turns.')] },
    { a: 'Ser Bryn Oakes', b: 'noble', lines: [M('Captain, is the wall sound?'), N('The wall\'s sound. It\'s the people behind it I count on.'), M('And are they sound?'), N('Ask me after. Yes. Don\'t tell them I said so.')] },
    { a: 'Prince Tam', b: 'guard', lines: [N('How heavy is your sword?'), M('Heavy enough, my prince.'), N('Could I lift it?'), M('You could lift it. It\'s the putting down gently that takes the years.')] },
  ];

  /* ---------- events ---------- */
  const today = () => EVENTS.find(e => e.day === S().day), done = e => S().seen['ev:' + e.day];
  // the railroad (docs/DESIGN.md 21): the day's event no longer pulls at the king by the clock.  It is one of the offers of a free hour
  // (tier 'event', through Phase.provide), and the household gathers for it when he chooses it.  The old hours are on standby (PHASE_OFF).
  const PH = () => { try { return typeof Phase !== 'undefined' && Phase.active() ? Phase : null; } catch (er) { return null; } };
  const live = e => PH() ? !!(e && !done(e) && Castle.areas[e.area] && PH().doing('ev:' + e.day)) : e && !done(e) && Game.hour() >= e.from && Game.hour() < e.to && Castle.areas[e.area];
  function attend(e) {
    if (window.Snd) Snd.sfx('bell');
    GameUI.card({ kicker: 'Day ' + S().day + ' · ' + Castle.areas[e.area].name, title: e.name, body: e.text.map(esc),
      options: e.options.map(o => ({ t: o.t, on: () => { S().seen['ev:' + e.day] = 1; const moved = Game.choose({ fx: o.fx }); Game.pass(50); GameStaff.boost = {}; GameUI.react('event', { name: e.name, choice: o.t }); GameUI.card({ kicker: e.name, title: o.t, body: [esc(o.out)], moved, advice: window.Advisor && Advisor.ready ? [Advisor.lead('event')] : [] }); } })).concat([{ t: 'Not now' }]) });
  }
  const where = e => { const a = Castle.areas[e.area], sp = a.spawn || [(a.bounds[0] + a.bounds[2]) / 2, (a.bounds[1] + a.bounds[3]) / 2, 0]; return e.area === 'W0' ? [7.6, 22.6, 0] : e.area === 'N2' ? [36, 8.2, 6.4] : e.area === 'N1' ? [31, 10.6, 3.2] : e.area === 'CH0' ? [11, 57, 0] : sp; };
  for (const e of EVENTS) { const w = () => where(e); GameUI.addSpot({ a: e.area, get x() { return w()[0]; }, get y() { return w()[1]; }, get z() { return w()[2] || 0; }, r: 2.2, ev: e, label: () => e.day === S().day && live(e) ? e.name : null, go: () => attend(e) }); }
  GameUI.hook('now', () => { const e = today(); if (PH() || !e || done(e) || !Castle.areas[e.area]) return null; const h = Game.hour(), at = Castle.areas[e.area].short || Castle.areas[e.area].name;
    return h < e.from ? (S().today.court || e.from - h < 1.5 ? e.name + ' · ' + at + ', from ' + e.from + ':00' : null) : h < e.to ? e.name + ' · now, ' + at : null; });
  GameUI.hook('morning', () => { const e = today(); return !PH() && e && Castle.areas[e.area] ? '<b>' + esc(e.name) + '</b>, ' + (Castle.areas[e.area].short || Castle.areas[e.area].name).replace(/^.*?: /, '') + ', from ' + e.from + ':00. ' + esc(e.tell) : ''; });
  const offer = () => { if (typeof Phase === 'undefined' || !Phase.provide) return; Phase.provide((period, day) => { const e = today(); if (!e || day === 1 || done(e) || !Castle.areas[e.area] || Phase.oldEvents === false) return [];
    if (period !== (e.from < 13 ? 'freeA' : e.from >= 20 ? 'night' : 'freeB')) return []; const w = where(e), town = GameUI.isTown(e.area);
    return [{ id: 'ev:' + e.day, tier: 'event', title: e.name, who: town ? 'Underwall' : 'the household', where: town ? { area: e.area, label: e.name } : { area: e.area, x: w[0], y: w[1], z: w[2] || 0, label: e.name }, whereText: (Castle.areas[e.area].short || Castle.areas[e.area].name).replace(/^.*?: /, ''), blurb: e.tell || '',
      run: done => { attend(e); let n = 0; const t = setInterval(() => { if (GameUI.isOpen()) { n = 0; return; } if (++n > 2) { clearInterval(t); done(!!S().seen['ev:' + e.day]); } }, 250); } }]; }); };
  if (typeof Phase !== 'undefined') offer(); else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', offer); else setTimeout(offer, 0);
  let wasLive = null;
  Castle.on('update', () => { const e = today(), on = live(e) ? e : null; if (on !== wasLive) { wasLive = on; GameStaff.boost = on && !GameUI.isTown(on.area) ? { [on.area]: 1 } : {}; GameStaff.refresh(); if (on && window.Snd) Snd.sfx('horn'); } });

  /* ---------- moments: two people near the king have a word ---------- */
  let gap = 18, cur = null, used = {};
  const fits = (m, who) => who === m.canon || (!GameStaff.VIP[m.canon] && who === m.p.role);
  // with a dialogue layer loaded, exchanges come from Talk.between(a, b, ctx): [[0 | 1, text], ...] or [{ who: 0 | 1 | name, text }]
  function talkMoment(st) {
    const T = window.Talk; if (!T || !T.between) return false; const named = st.filter(m => m.canon);
    for (let i = 0; i < named.length && i < 6; i++) for (const b of named) { const a = named[i]; if (a === b || Math.hypot(a.x - b.x, a.y - b.y) > 4.5) continue; let r = null; try { r = T.between(a.canon, b.canon, GameUI.ctx(a)); } catch (er) { console.error(er); }
      if (!r || !r.length) continue; const lines = r.map(l => Array.isArray(l) ? l : [l.who === 1 || l.who === b.canon ? 1 : 0, l.text || l.say || '']).filter(l => l[1]); if (!lines.length) continue;
      cur = { mo: { lines }, who: [a, b], i: -1, t: 0 }; for (const m of [a, b]) { m.path = null; m.wait = lines.length * 3.4 + 2; } const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; a.p.fx = dx / d; a.p.fy = dy / d; b.p.fx = -dx / d; b.p.fy = -dy / d; return true; }
    return false;
  }
  function tryMoment() {
    const K = api().K(), st = api().staff().filter(m => !m.off && !m.fixed && !m.p.sit && !(m.rost && m.rost.err) && Math.hypot(m.x - K.x, m.y - K.y) < 9 && Math.abs(m.z - K.z) < 1.5);
    if (talkMoment(st)) return true;
    const pool = MOMENTS.map((m, i) => i).filter(i => used[i] !== S().day).sort(() => Math.random() - 0.5);
    for (const i of pool) { const mo = MOMENTS[i];
      for (const a of st) { if (!fits(a, mo.a)) continue; const b = st.find(q => q !== a && fits(q, mo.b) && Math.hypot(q.x - a.x, q.y - a.y) < 4.5); if (!b) continue;
        used[i] = S().day; cur = { mo, who: [a, b], i: -1, t: 0 }; for (const m of [a, b]) { m.path = null; m.wait = mo.lines.length * 3.4 + 2; } const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; a.p.fx = dx / d; a.p.fy = dy / d; b.p.fx = -dx / d; b.p.fy = -dy / d; return true; } }
    return false;
  }
  const bub = document.createElement('div'); bub.id = 'moment'; bub.style.cssText = 'position:fixed;z-index:3;transform:translate(-50%,-100%);max-width:210px;background:#fff8e6;color:#2a1c10;border:2px solid #1b1520;box-shadow:0 2px 0 #0b090e;padding:4px 7px;font-size:11px;line-height:1.3;pointer-events:none;display:none'; document.body.appendChild(bub);
  Castle.on('update', dt => {
    if (GameUI.isOpen() || !api().cur() || GameUI.isTown(api().cur().id)) { if (cur) { cur = null; bub.style.display = 'none'; } return; }
    if (!cur) { gap -= dt; if (gap <= 0) gap = tryMoment() ? 0 : 6; return; }
    cur.t -= dt; if (cur.t <= 0) { cur.i++; if (cur.i >= cur.mo.lines.length || cur.who.some(m => m.off)) { cur = null; bub.style.display = 'none'; gap = 22 + Math.random() * 26; return; } const l = cur.mo.lines[cur.i]; cur.t = 2.2 + l[1].length * 0.045; bub.textContent = l[1]; bub.style.display = ''; }
  });
  Castle.on('draw', () => { if (!cur || cur.i < 0) return; const m = cur.who[cur.mo.lines[cur.i][0]], p = api().toScreen(m.x, m.y, m.z + 1.75), w = (bub.offsetWidth || 120) / 2 + 4; bub.style.visibility = p[0] < 8 || p[0] > innerWidth - 8 || p[1] < 170 || p[1] > innerHeight - 20 ? 'hidden' : '';      /* said off the screen: not shown, rather than a corner of it */
    bub.style.left = Math.max(w, Math.min(innerWidth - w, p[0])) + 'px'; bub.style.top = p[1] + 'px'; });
  Castle.on('enter', () => { cur = null; bub.style.display = 'none'; gap = 8; });
  return { EVENTS, MOMENTS };
})();
