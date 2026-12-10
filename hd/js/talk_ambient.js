'use strict';
/* Ambient lines: what floats over a head when nobody is speaking to them.  A cry, a count, a scrap of song,
 * a mutter, a prayer.  Never addressed to the king; never longer than a breath.  Talk.mutter(spec, block):
 * spec is 'town', a kind of castle person (house guard servant monk knight court family) or a name. */

Talk.mutter('town', `
# every trade has something under its breath
j:poor| Mind where you tread, there.
j:poor| ...that'll fetch a farthing.
job:ragpicker| Rags! Old rags and bones!
job:gongfarmer| Stand upwind, friend.
job:barber| Next! Shave or tooth?
job:barber| Hold STILL.
job:goldsmith| ...a hair finer. There.
job:saddler/job:cobbler/job:currier| Wax the thread. Always wax it.
job:potter| Centre it. Centre it...
job:thatcher| Mind below!
job:ropemaker| Walk it back! Keep the twist!
job:tanner/job:tanhand| You stop smelling it after a year.
job:beekeeper| Gently, ladies. Gently.
job:woodcutter/job:charcoal| Stand clear!
job:windmiller| Wind's backing. Reef her.
job:tollkeeper/job:gatekeeper| Ha'penny a wheel!
job:widow| ...he'd have liked this weather.
job:scribe| Letters written! A penny the page!
job:guildmaster| There are RULES, you know.
job:minstrel/job:player| Mi, mi, mi... no.
job:netmaker| Knot, and knot, and through.
job:warden/job:bedesman| ...and for our founder. Amen.
job:seamstress/job:tailor| Stand straight. Arms out.

# cries of the trades
j:baker| Hot loaves! Hot from the oven!
j:baker| Wheaten, barley, and the dark!
j:baker,dawn| First batch! First batch!
j:baker,eve| Last of the day! Half price!
job:gingerbread| Fairings! Gingerbread castles!
j:baker| ...twelve, and one for the dozen.
j:butcher| Fresh mutton! Who'll buy?
j:butcher| Chops, chine and trotters!
job:butcher/job:butcherboy| Mind the dog. MIND the dog!
j:butcher| It was walking yesterday!
job:eelwife/job:fisher/job:fisher2| Eels alive! Eels alive-o!
job:fishmonger/job:fisher/job:fisher2| Bream! Fresh off the Harrow!
job:fishmonger/job:smoker| Smoked or wet! Penny the pair!
job:fishmonger,eve| Going cheap before the cat has it!
job:cheesemonger/job:dairymaid| Fine cheese! Taste before you buy!
job:chandler/job:candlemaker| Candles! Rushlights! Penny the bundle!
job:pedlar/job:cheapjack| Ribbons, laces, pins and needles!
job:poulterer/job:henwife| Eggs! New-laid this morning!
job:greengrocer| Onions! Leeks! Winter greens!
job:pieman| Hot pies! Mutton pies!
j:stall,market| What d'you lack? What d'you lack?
j:stall| ...and a farthing makes four.
j:stall,eve| Packing up! Last chance!
job:potboy/job:innkeeper/job:landlord| Mind your heads! Barrel coming!
j:inn| Who's for another?
j:inn| That's on the slate, mind.
job:innkeeper/job:alewife/job:barmaid| Jankin! The cups!
job:innkeeper/job:landlord/job:alewife,night| Time, gentlemen! Time!
j:show| ...fa la, and the miller's daughter...
j:show| One, two... no. Again.
j:show| A penny for a song!
j:church| ...world without end. Amen.
j:church| Bless you. And you. Mind the step.
job:gravedigger/job:sexton| ...dust to dust. Aye.
j:watch| Move along. Move along, there.
j:watch| All's well!
job:nightwatch/job:watch/job:watch2,night| Ten o'clock, and all's well!
j:watch| Whose cart is this?
job:weaver| ...over, under. Over, under.
j:cloth| Good Harrowmark wool!
job:dyer/job:draper| That's madder, that is. Not red. Madder.
j:craft| Measure twice. Measure twice.
j:craft| Hold it steady. STEADY.
j:craft| ...that'll never fit. It'll fit.
job:carpenter/job:joiner/job:mason/job:cooper| Where's my good chisel?
j:smith| Strike! ...Strike! ...Strike!
j:smith| More heat! Lean on it, lad!
job:blacksmith| Stand still, you great lump.
j:smith| ...and quench.
j:mill| Mind the stones!
j:mill| Next sack! Whose is next?
job:miller| A sixteenth. It's the law.
job:shepherd/job:shepherd2| Come by! Come by! Away!
job:ploughman/job:farmhand/job:yeoman/job:carter| Hup. Hup, there. Walk on.
job:dairymaid/job:yeoman2/job:farmhand| Sooo, girl. Sooo.
j:land| It'll rain before dark.
job:shepherd/job:shepherd2/job:hayward| ...thirty-nine. Where's forty?
job:carter| Mind your backs! Cart!
job:watercarrier| Water! Fresh water!
job:boatman/job:wharfinger| Easy. Easy on the rope.
job:washer/job:washer2| ...slap, wring, and on the bush.
j:home| Wipe your FEET.
j:home| Where's that child got to?
j:home| ...salt. I forgot the salt.
j:home| In! Come in, the lot of you!
j:home,eve| Supper! I'll not call twice!
j:home,dawn| Up! The lot of you! Up!
job:beggar/job:beggar2| A farthing, for the love of God.
job:beggar/job:beggar2| Spare a crust, goodwife?
job:ratcatcher| Rats! Any rats to catch?
j:poor| Bless you. Bless you kindly.
job:crier| Oyez! Hear ye, good people!
job:clerk/job:reeve/job:scribe/job:guildmaster| ...carry the four...
job:apothecary/job:herbalist| Feverfew, willow, a pinch of... hm.
j:learned| That's not what the charter says.
# children and elders
kid| Can't catch me!
kid| One, two, three... coming!
kid| That's not FAIR.
kid| I'm the king! No, I'M the king!
kid| Bet you can't hop to the cross.
kid| Mam! He's looking at me!
kid| Tig! You're it!
kid| I found a beetle. A BIG one.
kid| ...seven, eight, lay them straight...
kid,eve| Five more minutes. Go on.
kid,d>=22| ...and THIS is how you do hopscotch.
old| In my day there were proper winters.
old| ...now where did I put my stick?
old| Hm? Speak up!
old| I knew his grandfather. A fool.
old| My knees say rain.
old| Mind that step. It had my sister.
# tempers
t:merry,!kid| Hey nonny, hey nonny...
t:merry,!kid| Ha! That's a good one. Ha!
t:dour,!kid| It'll end in tears.
t:dour,!kid| Nobody listens. Nobody.
t:pious,!kid| ...pray for us sinners...
t:pious,!kid| God willing. God willing.
t:shrewd,!kid| ...a penny saved, and three owing.
t:shrewd,!kid| He paid that? More fool him.
t:timid,!kid| Oh dear. Oh dear, oh dear.
t:timid,!kid| Is somebody there?
t:blunt,!kid| Rubbish. I said, rubbish.
t:blunt,!kid| Out of the road, then.
t:gossip,!kid| ...and you'll never guess who with.
t:gossip,!kid| I shouldn't say. But.
t:dreamy,!kid| ...look at that cloud. A ship.
t:dreamy,!kid| Hm? Oh. I was miles off.
# hours, days of the week
dawn| Cold this morning.
dawn| Another one. Up we get.
noon| There's the bell. Dinner.
eve| Lamps'll be lit soon.
night| Mind the cobbles.
night| Home, and bar the door.
sun| Good coat. Good hat. Church.
market| Mind the eggs! MIND them!
market| Make way! Make way there!
market| How much? For THAT?
# the tavern
inn| Same again.
inn| Your round, I think.
inn| I'll tell you what's wrong...
inn| ...so I says to the miller...
inn| Pass the dice.
inn| To absent friends.
drunk| ...and ANOTHER thing...
drunk| I'm not drunk. The floor is.
drunk| Sing it! The one about the mill!
# places
at:well| Mind the bucket.
at:well| ...forty turns, and it's up.
at:market,j:stall/j:fish/j:butcher| Fresh today! Fresh today!
at:church| ...and deliver us. Amen.
at:smithy,j:smith| Hold his head, will you?
at:quay,j:water/j:fish| Haul! ...Haul! ...Make fast!
at:quay| Tide's turning.
at:green,man| Loose! ...Wide. Again.
# the state of things
f:realm_hungry| It'll have to stretch. It'll stretch.
f:realm_hungry| Half a loaf. Half's something.
f:realm_fever| Boil it. Boil all of it.
f:realm_fever| Don't touch the Brooks' door.
f:realm_unruly| Keep a hand on your purse.
f:realm_glad| ...la la, the king's own coat, la...
f:realm_curfew| In before the bell. Hurry.
f:realm_levy| Left. No. The OTHER left.
f:realm_refugees| There's more of them by the day.
f:realm_dole| One loaf each. There's enough.
f:work_conduit| Water at the cross! Still running!
f:work_hall| Under the roof! Dry goods, dry feet!
f:work_watch| Lamps! Lighting up!
f:work_school| A, B, C... what's after C?
f:work_bridge| Over the bridge! Dry-shod!
f:work_charter| Fair day! No toll! Fair day!
# the story's days
d=2| Poor mite. God send she mends.
d=2| A candle for the little princess.
d=3| She's mended! The princess is mended!
d4-6| Did you see their hands?
d=6| The clans are coming down.
d=6| Bar the shutters. All of them.
d=7| Listen. Can you hear it?
d=7| Stay in. STAY in.
d=8| Eleven. God rest them.
d=8| They held. We held.
d9-10| Pell! Of all men. Pell.
d=10| To the lists! The tourney!
d=13| Engines, they say. On the river.
d=14| Buckets! More buckets!
d=14| Down! Get down!
d=15| Nineteen. Nineteen.
d=15| We march, then. We march.
d=18| A ship! A Saltmere ship!
d=19| Forty lances. And a little dog!
d=21| They're over the border by now.
d=21| No word yet. No word.
d=22| They're home! The carts are home!
d=22| Children. Cartloads of them.
d=23| Tib and Annot. Both found.
d=25| A wedding at the castle kitchen!
d=26| A white stag. I saw it.
d=27| Three banners with ours. Three.
d=28| Watch the east road.
d=28| Any dust? Any dust yet?
grief| God rest him.
grief| A lantern in every window.
grief| We won. They say we won.
grief| Hush. Not today.
grief,d=30| To the meadow. All of us.
grief,d=31| It's over. It's really over.
`);

Talk.mutter('house', `
Mind the stair.
Where's that boy with the wood?
Bell's gone. I'm late.
Master Pike'll want it written down.
d=2| Hush on the stair. Hush.
d=3| She's mended. Thank God.
d=8| Eleven hooks empty.
d=25| A wedding! In the KITCHEN!
d=27| Nobody's eating tonight.
grief| His chair's still by the fire.
grief| Sixty-two lamps. Who knew?
grief| Hush. The family's within.
d=7| God keep them on the meadow.
d=14| Is the wall holding?
d=22| Four hundred. On carts.
d=28| No word yet?
...is that the supper bell?
`);

Talk.mutter('servant', `
...sweep to the door, not from it.
Pots, pots, and more pots.
That's the third time I've done this floor.
Who's had the good broom?
...one for the hall, one for the staff...
Don't let Mistress Brask see.
Mind the wet! Mind the WET.
Coming! I'm coming!
...up the stair, down the stair...
My feet. My poor feet.
Did you hear about the butter?
Butter's on chits. CHITS.
Pip's got a new song. It's rude.
...and she said YES. By the bread oven.
Candles are counted again.
The prince is out of lessons again.
noon| Dishes up! Mind your backs!
eve| Supper's going up. Carry it level.
act:kitchen| Stir it. Don't look at it. STIR it.
act:laundry| Slap, wring, shake. Slap, wring, shake.
f:goose_held| Who's feeding Lady Margery?
f:realm_hungry| Short commons again.
`);

Talk.mutter('guard', `
All quiet.
...forty-one, forty-two. All in.
Halt. ...Oh. It's the cat.
Stand easy. No. Not that easy.
Left, right. Left, right.
Cold on this wall.
Relief's late. Relief's always late.
Who goes? ...Pass.
Mutton again.
Eyes front. Eyes FRONT.
My boots are another man's.
Ser Bryn's coming. Look sharp.
...and a pinch of salt over the left.
night| Twelve o'clock. All's well.
night| Was that a light?
night| ...the Serjeant's over the mill. Ten bells.
dawn| Stand to. Stand to.
d=6| Sharpen it again.
d=7| Hold the line. Hold.
d=8| Eleven cloaks on the hooks.
d=13| Engines. Real ones.
d=14| Shields up!
d=20| Fenwick tomorrow.
d=27| Boots checked. All sound.
grief| He caught it. It never touched.
grief| A storeman. God rest him.
`);

Talk.mutter('monk', `
...miserere mei...
...et in saecula. Amen.
Peace on this house.
...thirty-nine, forty. All the candles.
Third bell already.
The founder's candle wants trimming.
...a quarter-tone flat. Again.
sun| Alleluia. Alleluia.
d=2| ...for the child. For the child.
d=8| ...requiem aeternam...
grief| ...requiem aeternam dona ei...
grief| One candle more. For ever.
`);

Talk.mutter('knight', `
Hm. That strap's worn.
Again. From the guard.
...two hundred and ten paces. About.
Who left this gate unbarred?
Steady. Steady.
dawn| Pells first. Then breakfast.
d=27| Tomorrow, then.
grief| It ought to have been one of us.
`);

Talk.mutter('court', `
...there is precedent. There is always precedent.
...carry the seven. No.
Hm. Who told him that?
...the second clause is the weak one.
Eleven petitions. And a hen.
That will cost.
grief| The roll must still be read.
`);

Talk.mutter('family', `
d=2| Hush. She's sleeping.
grief| ...Bo?
`);

Talk.mutter('Mistress Hilde Brask', `
TOBIN! The pot!
Three kings fed. Three!
Who's been at my butter?
Chits. I'll give him chits.
It wants salt. It always wants salt.
Out of my kitchen! All of you!
...and a heel on the sill.
`);
Talk.mutter('Master Godwin Pike', `
...nine, ten, eleven candles. Eleven.
Butter. Four pounds. Unaccounted.
Who authorised that?
Hm. That is not on the list.
It shall be entered.
`);
Talk.mutter('Pip', `
...what rhymes with treasurer? Measure her.
Hey ho, the bean, the bean...
No. Too tactful. Again.
...nine verses and one bean...
`);
Talk.mutter('Rowan Tuck', `
Mi, mi, mi, MI.
"Thane BRANnoc." Brannoc. Bran-NOC?
His Grace... His GRACE... Hm.
Oyez. ...Smaller. oyez.
`);
Talk.mutter('Wilf', `
...four hundred and twelve.
...seven threes, twenty-one, carry two...
Not running. Only quick.
`);
Talk.mutter('Col', `
OYEZ! ...Sorry.
Carry it level. Don't think.
...mutton, onion sauce, plum pudding...
`);
Talk.mutter('Old Perrin', `
...the hock, third rack, left.
Knock. ...Full. Good.
I'll just make sure of it.
`);
Talk.mutter('Alys Fenn', `
Third button. Always the third.
...ink. Mud. And is that dog?
Twelve shirts. I'll say six.
`);
Talk.mutter('Dame Ottilie', `
Hush. Hush, now.
Feet OFF the settle, young sir.
...slept four hours. Entered.
`);
Talk.mutter('Serjeant Hob Carter', `
Dress the line. DRESS it.
Call that a spear? Hold it like you own it.
All present. And complaining.
`);
Talk.mutter('Ned Hallow', `
Cold pottage. Again.
I'm not complaining. I'm observing.
The relief's late.
`);
Talk.mutter('Bran Dyer', `
Three owls. That's three.
Right foot first. Right foot.
Six crows. Six is gold.
`);
Talk.mutter('Simm Carter', `
Is that bread I smell?
...mutton, mutton, hey for the mutton...
How long till dinner?
`);
Talk.mutter('Will Garth', `
"The moon's a shield hung on a nail..."
...wall, fall, call, all. Hm.
There's the Serjeant. Ten bells.
`);
Talk.mutter('Jon Sutter', `
...He shall cover thee with His feathers...
...a thousand shall fall at thy side...
`);
Talk.mutter('Tom Hackett', `
Seven. Come on, seven.
I'd lay a penny it rains.
`);
Talk.mutter('Mun', `
Hm.
Good ground.
`);
Talk.mutter('Joss Harrow', `
Cut back hard. Harder.
Who's been at the strawberries?
`);
Talk.mutter('Greta Voss', `
Wash your HANDS.
It's the wells. I've said.
`);
Talk.mutter('Prince Tam', `
...two hundred and eleven, two hundred and twelve.
Advance! ...I was not running.
Not Biter! Down!
`);
Talk.mutter('Princess Wren', `
...clause the ninth. Hm.
That is not how it is spelled.
Seven, four, nineteen...
`);
Talk.mutter('Ambrose Thistlewood', `
...thirty-eight keys. And three.
Spoons, all present.
d13-23| It will not close. Why will it not close?
Socks. An army marches on socks.
`);
Talk.mutter('Ser Bryn Oakes', `
Strap. Third man. I saw.
Adequate. Barely.
Every door. Every night.
`);

Talk.mutter('Queen Elinor', `
Wren, shoes. Tam, down.
Seventeen letters, and one of them honest.
Who taught the baby that word?
The east rooms want airing.
Flour, salt, lamp oil. Always lamp oil.
Tam! That is a tapestry, not a ladder.
Hm. Saltmere writes too warmly.
Where has that child put my seal?
A quiet hour. I distrust it.
Roses want cutting back.
morn| Is he up? Has he eaten?
eve,night| Candles. And the nursery door.
d=2| Her forehead. Feel her forehead.
d=3| Cool. She is cool. Thank God.
d4-6| Blankets for the gate. All of them.
d=7/d=14/d=21/d=28| Come home. Only come home.
d=10| Ribbons. He will want a ribbon.
d=13| Forty candles. Hm.
d14-15| Under the nursery. Under it.
d=16| Home, and the same size. Thank God.
d19-20| My mother always knocks twice.
d=20| Every door. I want every door tried.
d=23| Bo. She said Bo. Of all the words.
d=25| A kitchen wedding. Good. We need one.
d=26| So that is Osric. Smaller than his letters.
d=27| Eat something. Both of you.
grief| He kept a list of what I liked.
grief| Twenty years. And never once late.
grief| Somebody must tell the baby gently.
grief| The green ledger. Put it where Wilf can reach.
d=31| A goose. After all this, a goose.
f:realm_hungry| We can spare from our own table.
f:realm_fever| Boil it. All of it. Twice.
f:work_school| A school. Wren will want to inspect it.
`);

Talk.mutter('family', `
Not on the stairs!
Whose boot is this?
Has anyone seen the cat?
`);

Talk.mutter('servant', `
...and then the linen, and then the lamps.
If the cook asks, I've not been seen.
dawn| Fires first. Fires first.
night| Last lamp. Then bed.
d=7| Sand at every door. Water at every stair.
d=14| Sweep the glass. Mind your hands.
d=22| More bowls! More blankets!
d=28| Keep the fires in. Keep them in.
`);
