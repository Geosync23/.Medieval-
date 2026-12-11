/* game_drill.js — lessons that begin in the castle's training room (global `Drill`). Load after game_ui.js and game_staff.js.
 *
 *   The king walks into the training room in the barracks (BK0) and uses the Training spot. Hale Garrick, the keep's
 *   blacksmith and armourer, shouts; Ser Bryn Oakes, who does the teaching, is dry about it. The weapons he may learn
 *   today hang as tags on the rack: tap one, and the lesson itself runs on the adventure page's combat engine
 *   (adventure.html#drill-<id>) with no list and no card, the last lines carried over. Passing brings him straight back
 *   here (king.html#BK0) for their verdict.
 *
 *   Drill.learnable()   weapon ids on the rack today      Drill.pick(id)   take one down (what a tap on a tag does)
 *   Drill.state()       { phase, tags }                   Drill.open()     what the Training spot does
 */
const Drill = (function () {
  const api = () => Castle.api, S = () => Game.S, UI = GameUI;
  let STAFF = null; try { STAFF = GameStaff; } catch (e) { }
  const GAR = 'Hale Garrick', BRYN = 'Ser Bryn Oakes';
  const NAMES = { moment: 'Momentum', hammer: 'Hammer throw', horde: 'Horde', drum: 'War drum', flail: 'Ball & chain', hook: 'Chain hook', bow: 'Longbow', whirl: 'Greatsword', pots: 'Fire pots', lode: 'Lodestone', leap: 'Leap maul', bat: 'Launcher' };
  const UNLOCK = { whirl: 0, bow: 0, hammer: 2, moment: 3, hook: 5, flail: 8, pots: 10, drum: 12, leap: 15, horde: 17, bat: 19, lode: 24 };      // docs/DESIGN.md section 7
  const RACK = { x: 66.0, y: 21.4, z: 0 }, STAND = { x: 67.0, y: 20.5, z: 0 }, KING = { x: 68.5, y: 20.2, z: 0 };
  // what Garrick bellows as each one comes off the rack, and what is carried onto the straw as the banner
  const TAKE = {
    whirl: ['HA! Look at that. Still fits the hand. I ground that edge myself, the week you took the fever.', 'Spin, and let her do the work!'],
    bow: ['The longbow! Five arrows. I made six, and Ser Bryn confiscated one on principle.', 'Pull, loose, and go and fetch them!'],
    hammer: ['The hammer! On a thong, mind. Throw her, call her back. She comes home like a good dog.', 'Throw her! Then whistle!'],
    moment: ['No blade at all, that one. Just you, running. I do not hold with it, but it works.', 'Run, sire! Faster than that!'],
    hook: ['The Saltmere hook! Took me three goes. The first two are in the moat.', 'Hook it, haul it, hit it!'],
    flail: ['Ball and chain! Mind your head, mind my head, mind the lamp.', 'Swing wide! Wider!'],
    pots: ['Pitch pots. Master Gault has counted them. Twice. Throw them far, sire, I like this room.', 'Throw it THERE. Stand HERE!'],
    drum: ['A drum! I am a smith and they ask me for a drum. It is a good drum.', 'On the beat, sire! ON it!'],
    leap: ['The Skarn maul. Heavy as a guilty conscience. You jump, she lands.', 'Up! And DOWN!'],
    horde: ['Nothing to carry, that one. You walk, the lads do the cutting. I made the lads\' blades.', 'Just walk, sire! They follow!'],
    bat: ['The engineer\'s toy. Up in the air, then away over the wall. Not MY wall.', 'Up! Then away!'],
    lode: ['I did not make that. I did not hang it there. It hums, sire. Iron should not hum.', 'It hums. See what it does.'],
  };
  const css = document.createElement('style');
  css.textContent = '#drack{position:fixed;left:0;top:0;width:0;height:0;z-index:36;display:none}#drack.on{display:block}' +
    '#drack button{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;font:600 15px Georgia,serif;color:#2a1c10;background:#f0e2c0;border:2px solid #7a5a2c;border-radius:9px;padding:9px 14px;min-height:42px;box-shadow:0 3px 0 #5a4020,0 6px 14px rgba(0,0,0,.45);-webkit-tap-highlight-color:transparent}' +
    '#drack button.no{font-weight:400;font-size:13px;color:#e8dcc0;background:rgba(30,22,16,.86);border-color:#6a5a40;box-shadow:none;min-height:36px;padding:7px 12px}' +
    '#drack button i{font-style:normal;font-weight:400;font-size:11px;color:#7a5a2c;margin-left:7px}' +
    '#drack .dhint{position:absolute;transform:translate(-50%,0);white-space:nowrap;font:italic 13px Georgia,serif;color:#f4e8c8;text-shadow:0 1px 2px #000,0 0 6px #000;pointer-events:none}';
  document.head.appendChild(css);
  const host = document.createElement('div'); host.id = 'drack'; document.body.appendChild(host);

  let phase = null, tags = [], back = null, backT = 0, staged = 0, myLook = false;
  const here = () => api() && api().cur() ? api().cur().id : null;
  const fig = n => { const m = STAFF && STAFF.sprite(n); return m && !m.off && !m.p.lie && here() === 'BK0' ? m : null; };
  const nearK = (m, r) => { const K = api().K(); return !!m && Math.hypot(m.x - K.x, m.y - K.y) < (r || 9); };
  const who = () => ({ g: nearK(fig(GAR)) ? GAR : null, b: nearK(fig(BRYN)) ? BRYN : null });

  function learnable() {
    const s = S(), d = s.day, has = n => s.learned.indexOf(NAMES[n]) >= 0;
    if (d === 1) return ['whirl'];                                                    // the first day: his own sword, to see what the fever left
    const fresh = Object.keys(UNLOCK).filter(k => UNLOCK[k] && UNLOCK[k] <= d && !has(k)).sort((a, b) => UNLOCK[a] - UNLOCK[b]).slice(0, 3);
    if (fresh.length) return fresh;
    return Object.keys(UNLOCK).filter(has).sort((a, b) => UNLOCK[b] - UNLOCK[a]).slice(0, 2);      // nothing new: a turn with what he knows
  }

  /* day 1: Garrick comes up from the forge to see the king lift a sword again, and Bryn stands by */
  function stage() {
    const s = S(); if (!STAFF || !STAFF.over || s.day !== 1 || s.seen.drill1 || Game.hour() < 9.6 || Game.hour() >= 17) return;
    if (staged === 1) return; staged = 1;
    try { if (STAFF.places) STAFF.places['bk.rack'] = { k: 'bk.rack', a: 'BK0', x: STAND.x, y: STAND.y, z: 0, fx: 0.9, fy: -0.2 };
      STAFF.over(GAR, { t0: 9.6, t1: 17, k: 'bk.rack', act: 'waiting by the rack with the king\'s greatsword' }); STAFF.over(BRYN, { t0: 10.9, t1: 17, k: 'bk.teach', act: 'waiting in the training room' }); if (STAFF.refresh) STAFF.refresh(); } catch (e) { console.error(e); }
  }

  function open() {
    if (phase) return true; const s = S(), w = who(), d1 = s.day === 1 && !s.seen.drill1; s.seen.gTrain = 1;
    if (!w.g && !w.b) { UI.lines('drill_empty', [['', d1 ? 'Straw men, a rack, nobody to shout at you. Garrick will be here after court.' : 'The rack, the straw men, and nobody to say you are doing it wrong. Ser Bryn teaches here in the afternoon.']], () => { if (!d1) showRack(); }); return true; }
    const L = [];
    if (d1) { if (w.g) { L.push([GAR, 'THERE he is! On his feet! I told them: you cannot kill that man with a fever. I have seen him eat army bread!', 1]); if (w.b) L.push([BRYN, 'Master Garrick has been sharpening things at me since dawn, Your Grace.']); L.push([GAR, 'A fortnight on your back. Arms like wet string, I\'ll wager. Your old greatsword is on the rack. Go on. Pick her up!', 1]); }
      else L.push([BRYN, 'Your Grace. The greatsword is on the rack. Five straw men, and we shall see what the fever left.']); }
    else { const n = learnable(), fresh = n.some(k => s.learned.indexOf(NAMES[k]) < 0);
      if (w.g) L.push([GAR, fresh ? 'Sire! Something NEW on the rack today. Finished her last night. Mind the edge, it is the only quiet thing in this room!' : 'Sire! Nothing new today, but they are all sharp. I checked with my thumb. Twice!', 1]);
      if (w.b) L.push([BRYN, fresh ? 'One weapon a lesson, Your Grace. On straw first. Straw does not have a family.' : 'A turn with what you know, then. It does not hurt. Much.']); }
    UI.lines('drill_in', L.map(q => [q[0], q[1], q[2] ? { loud: true } : null]), () => showRack());
    return true;
  }

  function showRack() {
    tags = learnable(); if (!tags.length) return; phase = 'pick'; Castle.paused = true; document.body.classList.add('inscene'); const s = S();
    host.innerHTML = ''; host.className = 'on';
    const hint = document.createElement('div'); hint.className = 'dhint'; hint.textContent = 'Tap a weapon on the rack'; host.appendChild(hint);
    tags.forEach(id => { const b = document.createElement('button'); b.dataset.w = id; b.innerHTML = NAMES[id] + (s.day === 1 ? '<i>your own</i>' : s.learned.indexOf(NAMES[id]) < 0 ? '<i>new</i>' : '<i>practice</i>'); b.onclick = e => { e.stopPropagation(); pick(id); }; host.appendChild(b); });
    const no = document.createElement('button'); no.className = 'no'; no.dataset.w = ''; no.textContent = 'Not now'; no.onclick = e => { e.stopPropagation(); closeRack(); }; host.appendChild(no);
    if (!Castle.look) { myLook = true; Castle.look = { x: RACK.x + 0.6, y: RACK.y - 0.4, z: 1.2, oy: 30 }; }
    place();
  }
  function place() {
    if (phase !== 'pick') return; const p = api().toScreen(RACK.x, RACK.y, RACK.z + 1.5), bs = host.querySelectorAll('button'), x = Math.max(110, Math.min(innerWidth - 110, p[0]));
    let y = Math.max(150 + bs.length * 50, Math.min(innerHeight - 170, p[1]));
    host.querySelector('.dhint').style.left = x + 'px'; host.querySelector('.dhint').style.top = (y + 6) + 'px';
    for (let i = bs.length - 1; i >= 0; i--) { bs[i].style.left = x + 'px'; bs[i].style.top = y + 'px'; y -= bs[i].className === 'no' ? 44 : 50; }
  }
  function closeRack() { phase = null; host.className = ''; host.innerHTML = ''; document.body.classList.remove('inscene'); if (myLook) { myLook = false; Castle.look = null; } Castle.paused = UI.isOpen(); }

  function pick(id) {
    if (phase !== 'pick' || !NAMES[id]) return false; closeRack(); phase = 'take'; if (window.Snd) Snd.sfx('click');
    const w = who(), t = TAKE[id] || ['', ''], L = [['', 'You take the ' + NAMES[id].toLowerCase() + ' down from the rack.' + (S().day === 1 ? ' It is heavier than it was a fortnight ago.' : '')]];
    if (w.g) L.push([GAR, t[0], { loud: true }]);
    if (w.b) L.push([BRYN, S().day === 1 ? 'The yard, Your Grace. Five straw men. I shall count.' : 'The yard, Your Grace. Straw first.']);
    UI.lines('drill_take', L, () => go(id, w.g ? '“' + t[1] + '” — Garrick' : ''));
    return true;
  }
  function go(id, shout) {
    phase = 'gone'; try { localStorage.setItem('harrowmark.drill', JSON.stringify({ id, shout, day: S().day })); } catch (e) { }
    Game.save(); if (Drill.onGo && Drill.onGo(id) === false) { phase = null; return; }
    location.href = 'adventure.html#drill-' + id;
  }

  /* back from the straw: stand him where he stood, and let them say what they saw */
  function verdict() {
    const s = S(), b = s.seen.drillBack; if (!b) return; delete s.seen.drillBack; Game.save(); const w = who(), d1 = b.day === 1 && s.day === 1, L = [];
    if (!b.passed) { if (w.b) L.push([BRYN, 'Another time, Your Grace. The straw will wait. It has nowhere to be.']); else if (w.g) L.push([GAR, 'Back already? She will keep, sire. I shall oil her!', { loud: true }]); }
    else if (d1) { if (w.g) L.push([GAR, 'DID YOU SEE THAT? Five! I counted five! Bryn, tell him it was five!', { loud: true }]); if (w.b) L.push([BRYN, 'It was five. Acceptable, Your Grace.']); if (w.g && w.b) L.push([GAR, 'Acceptable, he says! From him that is a parade and fireworks. Welcome back, sire!', { loud: true }]);
      L.push(['', 'Your arms ache, and it is the good kind. There are pigs in an orchard at Appleby, and the horses are at the bailey gate.']); }
    else { if (w.g) L.push([GAR, 'The ' + b.name + '! Did you hear it SING? I made that. Well. I made most of that!', { loud: true }]); if (w.b) L.push([BRYN, b.name + '. It is on your list now, Your Grace. Carry it where it matters.']); }
    if (L.length) UI.lines('drill_back', L, () => { if (UI.hud) UI.hud(); });
  }

  Castle.on('enter', a => { if (phase === 'pick') closeRack(); phase = null; back = null; if (a.id === 'BK0' && S().seen.drillBack) { const K = api().K(), n = api().nearest(KING.x, KING.y, KING.z, 2); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; K.p.fx = -0.9; K.p.fy = 0.3; } back = 1; backT = 0.9; if (S().day === 1) { staged = 0; S().seen.drill1 ? stageBack() : stage(); } } });
  function stageBack() { try { if (STAFF.places) STAFF.places['bk.rack'] = { k: 'bk.rack', a: 'BK0', x: STAND.x, y: STAND.y, z: 0, fx: 0.9, fy: -0.2 }; const h = Game.hour(); STAFF.over(GAR, { t0: h - 2, t1: h + 0.6, k: 'bk.rack', act: 'admiring the king\'s sword arm' }); STAFF.over(BRYN, { t0: h - 2, t1: h + 0.6, k: 'bk.teach', act: 'in the training room' }); /* begun two hours ago, so they are standing there, not walking in */ if (STAFF.refresh) STAFF.refresh(); } catch (e) { console.error(e); } }
  let tick = 0;
  Castle.on('update', dt => {
    if (back && !UI.isOpen() && !api().busy()) { backT -= dt; if (backT <= 0) { back = null; verdict(); } }
    tick -= dt; if (tick > 0) return; tick = 1; stage();
  });
  Castle.on('draw', () => { if (phase === 'pick') place(); });
  if (UI.hook) UI.hook('train', () => open());

  return { open, learnable, pick, verdict, state: () => ({ phase, tags: tags.slice(), back: !!back }), NAMES, UNLOCK, onGo: null };
})();
window.Drill = Drill;
