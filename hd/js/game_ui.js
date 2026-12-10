'use strict';
/*
 * The king's day, played in the castle (docs/DESIGN.md, section 4): the clock and needs strip, parchment
 * cards, places the king can use (throne, table, bath, bed, map table, training room, gate), court and
 * the red box, named staff, the end-of-day summary.  Sits on castle.js through Castle.on / Castle.api.
 */
const GameUI = (function () {
  const $ = id => document.getElementById(id), D = GameData, S = () => Game.S, api = () => Castle.api;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pick = a => a[(Math.random() * a.length) | 0];
  const ext = {};      // other files may replace a place's behaviour: GameUI.ext.mapTable = fn
  const snd = n => { if (window.Snd) Snd.sfx(n); };
  let cardOpen = false, pending = null, spotEls = [], toastT = 0;

  /* ---------------- cards ---------------- */
  // card({ kicker, title, body: [html], advice: [[who, line]], options: [{ t, note, off, on }], moved })
  function card(c) {
    const host = $('card'); host.innerHTML = ''; cardOpen = true; Castle.paused = true; snd(c.sound || 'page');
    const box = el('div', 'cbox');
    if (c.kicker) box.appendChild(el('div', 'ckick', esc(c.kicker)));
    if (c.title) box.appendChild(el('div', 'ctitle', esc(c.title)));
    for (const p of c.body || []) box.appendChild(el('p', 'cp', p));
    for (const a of c.advice || []) box.appendChild(el('p', 'cadv', '<b>' + esc(a[0]) + '</b> ' + esc(a[1])));
    if (c.moved && c.moved.length) box.appendChild(el('div', 'cfx', c.moved.map(m => '<span class="' + (m[1] > 0 ? 'up' : 'dn') + '">' + esc(m[0]) + ' ' + (m[1] > 0 ? '&#9650;' : '&#9660;') + '</span>').join(' ')));
    const ops = el('div', 'cops');
    for (const o of c.options || [{ t: 'Continue' }]) {
      const b = el('button', 'cop' + (o.off ? ' off' : ''), esc(o.t) + (o.note ? '<small>' + esc(o.note) + '</small>' : ''));
      if (!o.off) b.onclick = () => { snd('click'); close(); if (o.on) o.on(); };
      ops.appendChild(b);
    }
    box.appendChild(ops); host.appendChild(box); host.classList.add('on'); box.scrollTop = 0;
  }
  function close() { $('card').classList.remove('on'); cardOpen = false; Castle.paused = false; hud(); }

  /* ---------------- tips: taught while playing, each shown once (docs/DESIGN.md 12) ---------------- */
  const TIPS = {
    walk: 'Hold a finger on the ground and the king walks toward it. Tap once to walk to a spot. Pinch to zoom.',
    tags: 'Yellow tags are doors and stairs. White tags are things the king can do here. Tap a tag and he goes.',
    people: 'Tap anyone to hear what they have to say. It changes with the hour, and with how the realm feels about you.',
    strip: 'The strip at the top is your day: the clock, your four needs and the town\'s approval. Tap it for the state of the realm.',
    court: 'Rulings move the four estates: Commons, Nobles, Church and the Host. Almost every choice pleases one and costs another, and many come back days later.',
    advice: 'Your advisors see what they are paid to see. Finch knows the law, Gault the cost, Crowe the secrets, Bryn the soldiers. None of them is wrong, exactly.',
    box: 'After court a page brings the red box: three small writs a day. Small things add up.',
    needs: 'A king who is hungry, filthy or short of sleep rules worse: some choices close to him. The household will feed, bathe and bed you if you go where they are.',
    mission: 'You have promised to see to something yourself. Go to the bailey gate after court and ride out: with your knights, or alone for more renown.',
    town: 'The town is where your rulings land. Walk it alone and people speak freely; bring knights and they are only polite.',
    dinner: 'The great dinner gathers the whole household. Who sits at your right hand hears from you, and you from them.',
    level: 'You have grown into the crown a little. Tap the strip and spend your skill point.',
    night: 'By ten the castle sleeps. Go up to the royal apartments, top of the north range, and end the day in your own bed.',
    train: 'Ser Bryn teaches one weapon a lesson in the training room. Only weapons you have learned can be carried on a ride or into battle.',
    map: 'The map table in the council chamber shows the neighbours and what your rulings have done to them.',
    battle: 'Battle is joined at the walls. Arm at the bailey gate. Regiments near the king hold longer: be where it is worst.',
    lowfood: 'You have not eaten. The great hall will feed you at any hour, and properly at breakfast, noon and the great dinner.',
    lowclean: 'The court has begun to stand upwind of you. The bath house is on the garden terrace, south of the great court.',
  };
  let tipQ = [], tipT = 0;
  function tip(k) { const s = S(); if (!TIPS[k] || s.tips[k]) return; s.tips[k] = 1; tipQ.push(k); if (tipQ.length === 1) showTip(); }
  function showTip() { const t = $('tip'); if (!tipQ.length) { t.classList.remove('on'); return; } if (cardOpen || ($('titlescreen') && $('titlescreen').classList.contains('on'))) { clearTimeout(tipT); tipT = setTimeout(showTip, 800); return; } t.innerHTML = '<b>&#9670;</b> ' + esc(TIPS[tipQ[0]]) + '<small>tap to dismiss</small>'; t.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(nextTip, 14000); }
  function nextTip() { clearTimeout(tipT); tipQ.shift(); showTip(); }

  /* the first week is a guided week: one thing at a time on the "what now" line, learned by doing it */
  const GUIDE = [
    { d: 1, t: 'Alys has laid out your clothes. Go down to breakfast · great hall, west range, ground floor', ok: s => s.today.meals > 0 || s.today.court || Game.hour() > 10.5, tip: 'walk' },
    { d: 1, t: 'Your first court · throne room, up the great stair from the court', ok: s => s.today.court || Game.hour() >= 13, tip: 'tags' },
    { d: 1, t: 'Sign the red box · tap RED BOX above', ok: s => s.today.box, tip: 'box' },
    { d: 1, t: 'Ser Bryn wants you in the training room · barracks, lower bailey', ok: s => s.seen.gTrain || Game.hour() > 17, tip: 'train' },
    { d: 1, t: 'See your town · east gate of the lower bailey', ok: s => s.seen.gTown || Game.hour() > 17.5, tip: 'people' },
    { d: 1, t: 'The household is gathering for the great dinner · great hall', ok: s => s.today.meals >= 2 && Game.hour() > 17.5 || Game.hour() > 21, tip: 'dinner' },
    { d: 1, t: 'A bath, Your Grace, for all our sakes · bath house, garden terrace', ok: s => s.today.bath || Game.hour() > 21.5 },
    { d: 1, t: 'To bed · royal apartments, top floor of the north range', ok: s => false, tip: 'night' },
    { d: 2, t: 'After court, ride out on the matter you take on yourself · bailey gate', ok: s => s.today.court && (!s.open.length || Game.hour() > 16), pre: s => true, tip: 'mission' },
    { d: 3, t: 'Walk the town alone and hear what they say of you · east gate', ok: s => s.seen.aloneDay === s.day || Game.hour() > 17, pre: s => s.today.court },
    { d: 4, t: 'Look at the map table · council chamber, north range, first floor', ok: s => s.seen.gMap || Game.hour() > 17, pre: s => s.today.court, tip: 'map' },
  ];
  function guide() { const s = S(); for (const g of GUIDE) { if (g.d !== s.day || (g.pre && !g.pre(s)) || g.ok(s)) continue; if (g.tip) tip(g.tip); return g.t; } return null; }
  function toast(name, sub, line) {
    const t = $('toast'); t.innerHTML = '<b>' + esc(name) + '</b>' + (sub ? ' <i>' + esc(sub) + '</i>' : '') + '<br>' + esc(line); t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 5200);
  }

  /* ---------------- the strip ---------------- */
  function whatNow() {
    const s = S(), h = Game.hour(), t = s.today, g = guide();
    if (battleDue()) { tip('battle'); return 'The enemy is at the walls · arm at the bailey gate'; }
    if (g) return g;
    if (s.points > 0) return 'A skill point to spend · tap here';
    if (!t.court && h < 13) return 'Court awaits · throne room, west range, upper floor';
    if (t.court && !t.box) return 'The red box wants signing · tap RED BOX';
    if (h < 10.5 && t.meals === 0) return 'Breakfast is laid · great hall';
    if (s.open.length && h < 15) return s.open.length + ' matter' + (s.open.length > 1 ? 's' : '') + ' to settle in person · bailey gate';
    if (h >= 17.5 && h < 21 && t.meals < 3) return 'The great dinner · great hall';
    if (h >= 21) return 'To bed · royal apartments, top of the north range';
    const ev = ext.now && ext.now(); if (ev) return ev;
    if (s.needs.clean < 35) return 'A bath would be widely welcomed · bath house, garden terrace';
    return 'The day is yours';
  }
  const battleDue = () => { const s = S(), n = Game.battleNo(); return (s.flags.battle_due || s.day % 7 === 0) && s.day >= 7 && !s.flags['battle' + n] && s.today.court; };
  function hud() {
    const s = S(), n = s.needs;
    $('hday').textContent = 'Day ' + s.day + ' · ' + Game.weekday() + ' · ' + Game.clock();
    for (const k of ['hunger', 'rest', 'clean', 'spirits']) { const b = $('n_' + k); b.style.width = Math.round(n[k]) + '%'; b.parentNode.className = 'nbar' + (n[k] < 25 ? ' low' : ''); }
    $('happ').textContent = Game.approval; $('hlvl').textContent = s.level + (s.points ? '+' : ''); if (n.hunger < 25) tip('lowfood'); if (n.clean < 25) tip('lowclean'); $('hnow').textContent = whatNow();
    $('bbox').style.display = s.today.court && !s.today.box ? '' : 'none';
  }
  const stance = v => v <= -60 ? 'hostile' : v <= -20 ? 'cold' : v < 20 ? 'wary' : v < 60 ? 'cordial' : 'allied';
  const word = v => v >= 80 ? 'devoted' : v >= 62 ? 'content' : v >= 42 ? 'watchful' : v >= 25 ? 'restless' : 'near revolt';
  function sheet() {
    const s = S(), e = s.est, m = Game.manner();
    card({ kicker: 'Day ' + s.day + ' of 30 · ' + Game.weekday(), title: 'Edric III' + (m ? ', ' + m : '') + ' · the realm',
      body: ['<b>Approval ' + Game.approval + '</b> · the town is ' + word(Game.approval) + '.',
        'Commons ' + Math.round(e.commons) + ' (' + word(e.commons) + ') · Nobles ' + Math.round(e.nobles) + ' · Church ' + Math.round(e.church) + ' · The Host ' + Math.round(e.host),
        'Treasury <b>' + Math.round(s.treasury) + '</b> crowns · Granary <b>' + s.granary + '</b> weeks · Renown ' + s.renown,
        'Drossen: ' + stance(s.nb.drossen) + ' · Aurenne: ' + stance(s.nb.aurenne) + ' · Saltmere: ' + stance(s.nb.saltmere) + ' · the clans: ' + stance(s.nb.skarn),
        '<b>Level ' + s.level + '</b> · ' + esc(Game.title()) + ' · experience ' + Math.floor(s.xp) + ' / ' + Game.xpNeed() + (s.points ? ' · <b>' + s.points + ' skill point' + (s.points > 1 ? 's' : '') + ' to spend</b>' : ''),
        'Weapons learned: ' + s.learned.join(', ') + '.',
        s.open.length ? 'To settle in person: ' + s.open.map(missionName).join('; ') + '.' : ''],
      options: [{ t: 'Back to the day' }, { t: 'The king\'s skills', note: s.points ? s.points + ' to spend' : 'level ' + s.level, on: skills }, { t: window.Snd && Snd.muted ? 'Sound: off' : 'Sound: on', on: () => { if (window.Snd) Snd.toggle(); sheet(); } }, { t: 'Begin a new reign', note: 'erases the saved game', on: () => card({ title: 'Begin again from day 1?', options: [{ t: 'Yes, begin again', on: () => { Game.reset(); location.hash = ''; location.reload(); } }, { t: 'No' }] }) }] });
  }

  function skills() {
    const s = S();
    card({ kicker: 'Level ' + s.level + ' · ' + s.points + ' point' + (s.points === 1 ? '' : 's') + ' to spend', title: 'The king\'s skills',
      body: ['Experience comes from holding court, signing the box, dining with the household, lessons, rides and battles. Each level gives one point.'],
      options: Object.keys(Game.SKILLS).map(k => ({ t: Game.SKILLS[k][0] + '  ' + '\u25C6'.repeat(s.skills[k]) + '\u25C7'.repeat(5 - s.skills[k]), note: Game.SKILLS[k][1], off: s.points < 1 || s.skills[k] >= 5, on: () => { Game.spend(k); snd('level'); skills(); } })).concat([{ t: 'Done' }]) });
  }

  /* ---------------- court ---------------- */
  let docket = [], di = 0;
  function buildDocket() {
    const s = S(), ids = [], ok = id => D.C[id] && ids.indexOf(id) < 0 && (!D.C[id].when || D.C[id].when(s));
    for (const id of Game.due()) if (ok(id) && ids.length < 5) ids.push(id);
    for (const id of D.DAYS[s.day] || []) if (ok(id) && !s.seen[id] && ids.length < 5) ids.push(id);
    for (const id of D.FILL) if (ids.length < 3 && ok(id) && !s.seen[id]) ids.push(id);
    return ids;
  }
  function seat(on) {
    const K = api().K(); K.path = null; K.hold = null;
    if (on) { K.x = 9.5; K.y = 18.92; K.z = 4.1; K.p.sit = true; K.p.fx = 0.2; K.p.fy = 1; K.p.moving = false; }
    else { K.p.sit = false; const n = api().nearest(9.5, 19.9, 3.6, 2); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } }
  }
  function court() {
    const s = S(), h = Game.hour();
    if (s.today.court) return toast('Lord Aldous Finch', 'Chancellor', 'The court has risen for today, Your Grace. The roll will keep until morning. It always does.');
    if (h >= 13) return toast('Lord Aldous Finch', 'Chancellor', 'It is past noon, Your Grace. The petitioners have gone home to be aggrieved in comfort.');
    docket = buildDocket(); di = 0; seat(true); if (window.Snd) { Snd.music('court'); } tip('court');
    const n = docket.length;
    card({ kicker: 'The throne room · ' + Game.clock(), title: 'The court is in session',
      body: ['Rowan Tuck strikes the floor three times with his staff. The hall settles.', n ? 'Lord Finch has <b>' + n + '</b> matter' + (n > 1 ? 's' : '') + ' on the roll this morning.' : 'The roll is empty. Lord Finch looks faintly ashamed of it.',
        s.needs.hunger < 25 ? '<i>You have not eaten. Patience will be hard to find this morning.</i>' : '', s.needs.rest < 25 ? '<i>You are tired. Not all of the advice is reaching you.</i>' : ''],
      sound: 'thump', options: [{ t: n ? 'Call the first' : 'Rise', on: nextCase }] });
  }
  function nextCase() {
    if (di >= docket.length) return riseCourt();
    const c = D.C[docket[di]], s = S(), hungry = s.needs.hunger < 25, tired = s.needs.rest < 25;
    const adv = tired ? (c.advice || []).slice(0, 1) : c.advice; if (di === 1) tip('advice');
    card({ kicker: 'Matter ' + (di + 1) + ' of ' + docket.length + ' · Rowan Tuck announces', title: c.who, body: c.text.map(esc), advice: adv,
      options: c.options.map(o => ({ t: o.t, off: hungry && (o.tone === 'kind') && c.options.length > 2, note: hungry && o.tone === 'kind' && c.options.length > 2 ? 'too hungry to be patient' : (o.mission ? 'opens a mission' : ''), on: () => {
        const moved = Game.choose(o); Game.take(c.id); di++;
        card({ kicker: 'The king has spoken', title: o.t, body: [esc(o.out || '')], moved, options: [{ t: di < docket.length ? 'Call the next' : 'Rise', on: nextCase }] });
      } })) });
  }
  function riseCourt() {
    const s = S(); s.today.court = true; Game.until(11 * 60); seat(false); Game.apply({ xp: 15 }); Game.save(); music(); if (s.open.length) tip('mission');
    const body = ['The court rises at eleven. A page is waiting with the red box: three writs for your hand.'];
    if (s.open.length) body.push('You have undertaken to settle in person: <b>' + s.open.map(missionName).join('; ') + '</b>. The horses can be at the bailey gate after noon.');
    card({ kicker: 'Day ' + s.day + ' · ' + Game.clock(), title: 'The court has risen', body, options: [{ t: 'Open the red box', on: redBox }, { t: 'Later' }] });
  }

  /* ---------------- the red box ---------------- */
  function redBox() {
    const s = S(); if (s.today.box) return;
    const list = D.WRITS.filter(w => !s.seen['w:' + w.id]).slice(0, 3); let i = 0;
    const step = () => {
      if (i >= list.length) { s.today.box = true; Game.apply({ xp: 5 }); Game.save(); return card({ kicker: 'The red box', title: 'Signed and sealed', body: ['The page shuts the box and runs. He has been told not to run. He runs.'] }); }
      const w = list[i], go = o => () => { s.seen['w:' + w.id] = s.day; const moved = Game.choose(o); i++; card({ kicker: 'Writ ' + i + ' of ' + list.length, title: o.t, body: [esc(o.out || '')], moved, options: [{ t: 'Next', on: step }] }); };
      card({ kicker: 'The red box · writ ' + (i + 1) + ' of ' + list.length, title: 'For the king\'s hand', body: [esc(w.text)], options: [{ t: w.yes.t, on: go(w.yes) }, { t: w.no.t, on: go(w.no) }] });
    };
    if (!list.length) { s.today.box = true; return toast('Wilf', 'page', 'Box is empty, Your Grace. Master Pike says that\'s a first.'); }
    step();
  }

  /* ---------------- living ---------------- */
  function table() {
    const s = S(), h = Game.hour(), fed = (fx, mins, title, text, cost) => { const moved = Game.apply(Object.assign({ treasury: -(cost || 0) }, fx)); s.today.meals++; Game.pass(mins); Game.save(); card({ kicker: 'The great hall · ' + Game.clock(), title, body: [text], moved }); };
    if (h < 10.5) return fed({ hunger: 35 }, 25, 'Breakfast', 'Bread from the first baking, cold beef, small ale. The household eats at the lower tables and pretends not to watch what you take.');
    if (h >= 11 && h < 15.5) return fed({ hunger: 25 }, 20, 'The midday meal', 'Bread, hard cheese and an apple, brought by Wilf, who stays to see it eaten. He has orders.');
    if (h >= 17.5 && h < 21.5) return card({ kicker: 'The great hall · ' + Game.clock(), title: 'The great dinner',
      body: ['The household is assembling by rank. Mistress Brask sends up the bill of fare with Tobin, who recites it at speed and from memory.', s.granary <= 4 ? '<i>"And Mistress Brask says to say the stores are thin, Your Grace, and she can\'t make swan out of barley."</i>' : ''],
      options: D.MENUS.map((m, i) => ({ t: m.t, note: m.cost ? m.cost + ' crowns' : 'from the stores', off: (i === 2 && s.granary <= 4) || s.treasury < m.cost, on: () => seating(m, fed) })).concat([{ t: 'Not yet' }]) });
    const moved = Game.apply({ hunger: 12 }); Game.pass(10);
    card({ kicker: 'The great hall · ' + Game.clock(), title: 'Between meals', body: ['The kitchen is between meals and says so. Tobin brings bread and a heel of cheese anyway, and a look from Mistress Brask goes with it.'], moved });
  }
  function seating(m, fed) {
    const s = S(), n = D.SEATS.length, four = [0, 1, 2, 3].map(i => D.SEATS[(s.day * 3 + i * 2 + (i > 1 ? 1 : 0)) % n]).filter((x, i, a) => a.indexOf(x) === i);
    card({ kicker: 'The high table', title: 'Who sits at your right hand?', body: ['The queen has the left. The other chair is yours to give, and the hall will notice who gets it.'],
      options: four.map(g => ({ t: g.name, on: () => {
        let gossip = ''; for (const [flag, text] of D.GOSSIP) if (s.flags[flag] && !s.seen['g:' + flag]) { s.seen['g:' + flag] = s.day; gossip = esc(text); break; }
        const fx = Object.assign({ xp: 5 }, m.fx); for (const k in g.fx) fx[k] = (fx[k] || 0) + g.fx[k];
        fed(fx, 75, 'Dinner is served', esc(m.out) + '</p><p class="cp"><b>' + esc(g.name) + '</b>, at your right: ' + esc(g.lines[s.day % g.lines.length]) + (gossip ? '</p><p class="cp">' + gossip : ''), m.cost);
      } })) });
  }
  function bath() {
    const s = S(); s.today.bath = true; s.needs.clean = 100; snd('splash'); const moved = Game.apply({ spirits: 5 }); Game.pass(45); Game.save();
    card({ kicker: 'The bath house · ' + Game.clock(), title: 'The king bathes', body: ['Greta Voss has the water hot: she says she "had a feeling", by which she means Alys sent word an hour ago. For three quarters of an hour nobody petitions you for anything.'], moved: [['Cleanliness', 1]].concat(moved) });
  }
  function bed() {
    const s = S(), h = Game.hour();
    if (h < 20) return card({ kicker: 'The royal bedchamber · ' + Game.clock(), title: 'Rest a while?', body: ['It is not night. But a king may lie down when he likes, and an hour\'s sleep is an hour\'s sleep.'],
      options: [{ t: 'Sleep an hour', on: () => { Game.pass(60); const moved = Game.apply({ rest: 25 }); card({ title: 'You sleep', body: ['Alys closes the shutters and stands in the door, daring the castle to knock.'], moved }); } }, { t: 'No' }] });
    card({ kicker: 'The royal bedchamber · ' + Game.clock(), title: 'End the day?', body: ['Alys has turned down the bed and banked the fire.'], options: [{ t: 'To bed', on: sleep }, { t: 'Not yet' }] });
  }
  function sleep() {
    const s = S(), d = s.day, a0 = Game.approval, notes = Game.endDay(), a1 = Game.approval;
    const body = ['The castle goes quiet floor by floor: kitchens, hall, the staff range, the watch calling the hour on the wall.'].concat(notes.map(esc));
    body.push('Approval ' + a1 + (a1 !== a0 ? ' (' + (a1 > a0 ? '+' : '') + (a1 - a0) + ' overnight)' : '') + ' · Treasury ' + Math.round(s.treasury) + ' · Granary ' + s.granary + ' weeks');
    card({ kicker: 'Day ' + d + ' is done', title: 'The king sleeps', body, options: [{ t: 'Morning', on: morning }] });
  }
  function morning() {
    const s = S(), n = buildDocket().length; let extra = '';
    if (s.day === 7 && s.flags.march_fenwick) extra = 'You wake in a tent. The Host lies before Fenwick, and it is not yet light.';
    else if (s.day > (D.WRITTEN || 7)) extra = '<i>The written story currently ends with day ' + (D.WRITTEN || 7) + '. Court will go on drawing from what remains, and everything else still works.</i>';
    card({ kicker: 'Day ' + s.day + ' of 30 · ' + Game.weekday(), title: 'Six o\'clock',
      body: [extra || 'Alys opens the shutters. "Six o\'clock, Your Grace, and a fair one. Lord Finch has ' + (n ? n + ' on the roll' : 'nothing on the roll, and is looking for something') + '."', ext.morning ? ext.morning() : '', s.needs.clean < 40 ? '"And the bath house says the water is hot whenever you are, Your Grace. They were very particular I should mention it."' : ''] });
  }
  function mapTable() {
    S().seen.gMap = 1; const s = S(), n = s.nb, line = (k, name, who) => '<b>' + name + '</b> (' + who + '): ' + stance(n[k]);
    card({ kicker: 'The council chamber', title: 'The map table',
      body: ['Harrowmark is painted in red and gold in the middle, smaller than you remember it.', line('drossen', 'Drossen', 'King Osric Vane'), line('aurenne', 'Aurenne', 'Queen Maud'), line('saltmere', 'Saltmere', 'Duchess Ilse'), line('skarn', 'The Skarn clans', 'Thane Brannoc'),
        '<i>Letters, gifts and envoys are not yet playable from the table. For now it reports where your decisions at court have left each neighbour.</i>'] });
  }
  const MISSION = { 'wool-road': 'The Wool Road', 'wolves': 'Wolves at the Drovers\' Rest', 'tax-chest': 'The Tax Chest' };
  const missionName = id => MISSION[id] || id.replace(/-/g, ' ');
  function training() {
    const s = S(); s.seen.gTrain = 1;
    card({ kicker: 'The barracks · training room', title: 'Ser Bryn Oakes',
      body: ['"You\'ve ' + s.learned.length + ' of the twelve, Your Grace: ' + esc(s.learned.join(', ')) + '. The rest want teaching, and I\'d sooner you learned them here than in front of Drossen."', '<a class="clink" href="adventure.html#training">Go to the training yard</a>', '<i>Lessons run on the adventure page for now; a weapon learned there is remembered here when both pages are opened from the same place.</i>'] });
  }
  function gate() {
    const s = S(), body = [], n = Game.battleNo();
    if (battleDue()) body.push('<b>The enemy is in the field.</b> The Host is drawn up and waiting for its king. <a class="clink" href="war.html#' + n + '">Take the field</a>');
    for (const id of s.open) body.push('<b>' + esc(missionName(id)) + '</b>, as you undertook at court · <a class="clink" href="adventure.html#' + Game.missionPage(id) + '">Ride out</a>');
    body.push('Ser Bryn keeps a list of everything in the kingdom that wants a sword taken to it. There is something new on it most days. <a class="clink" href="adventure.html">See what is asked</a>');
    body.push('<i>A ride takes the afternoon. You will come home tired and filthy, and better at it.</i>');
    card({ kicker: 'The bailey gate', title: 'Dunstan has the horses', body });
  }

  /* ---------------- places ---------------- */
  const SPOTS = [
    { a: 'W1', x: 9.5, y: 19.8, z: 3.6, r: 1.5, label: () => S().today.court ? null : 'Hold court', go: court },
    { a: 'W0', x: 7.0, y: 21.8, z: 0.2, r: 1.6, label: () => { const h = Game.hour(); return h < 10.5 ? 'Breakfast' : h >= 17.5 && h < 21.5 ? 'The great dinner' : h >= 11 && h < 15.5 ? 'Midday meal' : 'Ask for food'; }, go: table },
    { a: 'RC0', x: 23.6, y: 51.6, z: 0, r: 1.6, label: () => 'Bathe', go: bath },
    { a: 'N2', x: 22.3, y: 7.3, z: 6.4, r: 1.6, label: () => Game.hour() >= 20 ? 'To bed' : 'Rest', go: bed },
    { a: 'N1', x: 21.2, y: 10.9, z: 3.4, r: 1.6, label: () => 'The map table', go: () => (ext.mapTable || mapTable)() },
    { a: 'BK0', x: 68.5, y: 20.2, z: 0, r: 1.6, label: () => 'Training', go: training },
    { a: 'bailey', x: 52, y: 29.5, z: 0, r: 1.8, label: () => battleDue() ? 'To battle' : S().today.court || Game.hour() >= 11 ? 'Ride out' : null, go: gate },
  ];
  function useSpot(sp) {
    const K = api().K(), n = api().nearest(sp.x, sp.y, sp.z, 2.5) || [sp.x, sp.y, sp.z];
    if (Math.hypot(K.x - n[0], K.y - n[1]) < sp.r && Math.abs(K.z - n[2]) < 1) { pending = null; sp.go(); }
    else if (api().walkTo(n[0], n[1], n[2])) pending = { sp, n };
  }
  function spots(area) {
    const host = $('spots'); host.innerHTML = ''; spotEls = [];
    for (const sp of SPOTS) if (sp.a === area.id) { const d = el('div', 'slabel'); d.onclick = e => { e.stopPropagation(); if (!cardOpen) useSpot(sp); }; host.appendChild(d); spotEls.push([sp, d]); }
  }

  /* ---------------- people ---------------- */
  function christen(area) {
    const used = {}; let k = 0; for (const c of area.id) k += c.charCodeAt(0);
    api().staff().forEach((m, i) => {
      if (m.canon) return; const raw = m.o.name || m.p.name || '', role = m.p.role; let name = D.NAMES[raw];
      if (!name || used[name]) { const pool = D.POOL[role === 'guard' ? 'guard' : role === 'noble' ? 'noble' : role === 'monk' ? 'monk' : m.p.fem ? 'fem' : 'masc']; for (let t = 0; t < pool.length; t++) { name = pool[(k + i + t) % pool.length]; if (!used[name]) break; } }
      used[name] = true; m.canon = name; m.job = raw && raw !== name ? raw.toLowerCase() : role; m.p.name = name;
    });
  }
  function tapPerson(m) {
    if (inTown()) return false; if (cardOpen) return true; const K = api().K();
    if (Math.hypot(K.x - m.x, K.y - m.y) > 5) return false;
    const lines = D.WHO[m.canon], tier = Game.tier, pool = (D.SAY[m.p.role] || D.SAY.villager)[tier];
    toast(m.canon || m.p.name, m.job, lines && Math.random() < 0.8 ? pick(lines) : pick(pool)); return true;
  }

  function music() {
    if (!window.Snd || !api().cur()) return; const id = api().cur().id, h = Game.hour();
    Snd.music(TOWN[id] ? (h >= 21 ? 'night' : 'town') : h >= 21 ? 'night' : h < 8 ? 'hope' : id === 'W0' && h >= 17.5 ? 'dinner' : id === 'W1' && !S().today.court && h < 13 ? 'court' : 'castle');
  }

  /* ---------------- wiring ---------------- */
  const TOWN = new Proxy({}, { get: (o, k) => typeof Village !== 'undefined' && Castle.areas[k] && !Site.KEYS[k] && ['court', 'bailey', 'garden'].indexOf(k) < 0 ? 1 : undefined });      // any area that is not the castle's is the town
  let hudT = 0, lastHour = -1;
  Castle.on('update', dt => {
    Game.tick(dt); hudT -= dt; if (hudT <= 0) { hudT = 0.5; hud(); const hr = Math.floor(Game.hour()); if (hr !== lastHour) { if (lastHour >= 0) { snd('bell'); music(); } lastHour = hr; } }
    if (pending) { const K = api().K(), p = pending; if (Math.hypot(K.x - p.n[0], K.y - p.n[1]) < 0.5) { pending = null; p.sp.go(); } else if (!K.path && !K.hold) pending = null; if (K.hold) pending = null; }
    if (!cardOpen && Game.tod() !== api().tod() && !api().busy()) api().setTod(Game.tod());
    if (!cardOpen && S().min >= 23.6 * 60) card({ kicker: Game.clock(), title: 'Enough', body: ['You have fallen asleep on your feet. Alys and two of the watch convey the Crown to bed with great tact.'], options: [{ t: 'Sleep', on: sleep }] });
  });
  Castle.on('draw', () => {
    for (const [sp, d] of spotEls) { const t = sp.label(); if (!t) { d.style.display = 'none'; continue; } if (d.textContent !== t) d.textContent = t; d.style.display = ''; const p = api().toScreen(sp.x, sp.y, sp.z + 1.9); d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; }
  });
  const inTown = () => !!(api().cur() && TOWN[api().cur().id]);
  Castle.on('enter', area => { snd('door'); music(); if (TOWN[area.id]) { S().seen.gTown = 1; tip('town'); } if (area.id === 'N1') tip('map'); if (!TOWN[area.id]) { christen(area); if (S().escort) { S().escort = 0; } } spots(area); pending = null; hud(); });
  // leaving by the east gate: alone, or with an escort?  (docs/DESIGN.md 4.9)
  let gateOk = false;
  Castle.on('portal', p => {
    if (p.to !== 'market' || inTown() || cardOpen) return false; if (gateOk) { gateOk = false; return false; }
    const go = n => () => { const s = S(); s.escort = n; if (typeof Townfolk !== 'undefined') Townfolk.drawEscort = true; if (!n && s.seen.aloneDay !== s.day) { s.seen.aloneDay = s.day; Game.apply({ commons: 1, nobles: -0.5 }); } gateOk = true; };
    card({ kicker: 'The east gate · ' + Game.clock(), title: 'Into Underwall',
      body: ['The serjeant of the gate would like to know how many are going down, so that he knows how many to expect back.', '<i>Alone, people speak more freely and like you better for it; it is also how kings get cabbages thrown at them. With knights, everyone is polite and nobody tells you anything.</i>'],
      options: [{ t: 'Alone', note: 'the town warms to it', on: go(0) }, { t: 'With Ser Bryn and Ser Isolde', on: go(2) }, { t: 'With all four knights', note: 'the nobles approve', on: go(4) }, { t: 'Stay in the castle' }] });
    return true;
  });
  Castle.on('tapPerson', tapPerson);

  Game.on('level', () => { snd('level'); toast('Edric III', 'level ' + S().level, 'You have grown into the crown a little. A skill point is yours to spend: tap the strip.'); tip('level'); });
  function intro() {
    const pages = [
      ['Harrowmark', 'Forty years of peace', ['There is a kingdom of wool and barley and bad roads, of green hills and old forest, where the bells have rung the hours for forty years and never once rung for war. Its name is <b>Harrowmark</b>, and its people are rather proud of this.', 'You are <b>Edric</b>, the old king\'s second son. There was no place for you in a country at peace, so you soldiered abroad, in other kings\' wars, for twenty years. You were good at it. You did not expect to come home.']],
      ['Six months ago', 'The boar', ['Then your brother, King Aldwin, annoyed a boar he had been told not to annoy.', 'So you came home, and they crowned you <b>Edric III</b>. You have a castle with banners on it, a queen wiser than you, a son, a daughter and a baby, forty-eight people who keep your house, and a town under the wall that has decided, cautiously, to like you. You mean to deserve it.']],
      ['To the north-east', 'Drossen', ['And you have a neighbour. The kingdom of <b>Drossen</b> counts things: grain, hours, children. It has swallowed two marches in three years and calls it restoring order. This spring its clerks began to measure your border.', 'Harrowmark hopes that if it is quiet and good, this will pass. It is a kind hope. You have seen what happens to kind hopes, and you would give a great deal to be wrong.']],
      ['Harrow Keep · the first morning', 'The king\'s day', ['Each day you <b>hold court</b>, <b>sign the red box</b>, <b>eat</b> and <b>sleep</b>; and, as the household puts it, for all our sakes, <b>bathe</b>. The rest of the day is yours: your family, your castle, your town, and whatever in the kingdom wants a sword taken to it.', '<i>Nothing here is a lesson apart from the game. The household will show you round today, one thing at a time: follow the line under the clock.</i>']],
    ]; let i = 0;
    const show = () => { const p = pages[i]; card({ kicker: p[0], title: p[1], body: p[2], options: [{ t: i < pages.length - 1 ? 'Go on' : 'Rise', on: () => { if (++i < pages.length) show(); else { tip('strip'); } } }] }); };
    show();
  }
  function start() {
    $('hud').onclick = () => { if (!cardOpen) sheet(); };
    $('bbox').onclick = e => { e.stopPropagation(); if (!cardOpen) redBox(); };
    $('tip').onclick = nextTip;
    const s = S(), isNew = s.day === 1 && s.min <= Game.DAY0 + 1 && !s.today.court;
    if (isNew || !Castle.areas[(location.hash || '').slice(1)]) { Castle.start = ['N2', null]; let once = true; Castle.on('enter', a => { if (once && a.id === 'N2') { once = false; const K = api().K(), n = api().nearest(22.3, 7.3, 6.4, 2); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } } }); }
    Castle.go(); hud();
    // the title screen (skipped when coming back from a ride or a battle: those links carry a #area)
    const T = $('titlescreen'), back = !!Castle.areas[(location.hash || '').slice(1)] && !isNew;
    const begin = fresh => { T.classList.remove('on'); snd('thump'); if (fresh && !isNew) { Game.reset(); location.hash = ''; location.reload(); return; } Castle.paused = false; music(); if (isNew) intro(); };
    if (back || !T) { if (T) T.classList.remove('on'); music(); return; }
    Castle.paused = true; if (window.Snd) Snd.music('title');
    $('tsub').textContent = isNew ? 'A king simulator in thirty days' : 'Day ' + s.day + ' of 30 · ' + Game.weekday() + ' · level ' + s.level;
    $('tgo').textContent = isNew ? 'Begin your reign' : 'Continue'; $('tgo').onclick = () => begin(false);
    $('tnew').style.display = isNew ? 'none' : ''; $('tnew').onclick = () => { if ($('tnew').dataset.sure) begin(true); else { $('tnew').dataset.sure = 1; $('tnew').textContent = 'Erase the saved reign? Tap again'; } };
    $('tsnd').textContent = window.Snd && Snd.muted ? 'Sound: off' : 'Sound: on'; $('tsnd').onclick = () => { if (window.Snd) { Snd.toggle(); $('tsnd').textContent = Snd.muted ? 'Sound: off' : 'Sound: on'; } };
  }
  return { start, card, toast, close, ext, esc, hud, tip, snd, isOpen: () => cardOpen, addSpot: sp => { SPOTS.push(sp); if (api() && api().cur()) spots(api().cur()); }, isTown: id => !!TOWN[id] };
})();
