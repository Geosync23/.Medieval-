/* game_drill.js — weapons training in the castle's training hall (global `Drill`). Load after game_ui.js, game_staff.js, game_squad.js
 * and game_prep.js, and BEFORE adventure.js and combat.js (it sets window.COMBAT_HOST, which makes those two fight inside this page).
 *
 *   The training hall is the long sanded room inside the barracks door (BK0; rooms.js). Hale Garrick, the keep's blacksmith and
 *   armourer, is there all day and teaches at any hour: loud, loyal, delighted. Ser Bryn Oakes is dry about it when he is in.
 *   The king uses the Training place by the rack; the weapons he has (Game.S.arms, see game_squad.js) hang as tags on it. He taps
 *   one, takes it down, and the straw men are set up ON THAT FLOOR: no other page, no card. combat.js simulates and draws into
 *   the castle's picture (COMBAT_HOST); adventure.js runs the lesson (Adventure.hostLesson). When it is passed Garrick says
 *   plainly that he is done and may go.
 *   If adventure.js / combat.js are not on the page, the old way is used (adventure.html#drill-<id>, back to king.html#BK0).
 *
 *   Drill.learnable()   weapon ids on the rack today      Drill.pick(id)   take one down (what a tap on a tag does)
 *   Drill.state()       { phase, tags, fight }            Drill.open()     what the Training place does
 *   Drill.stop()        leave the lesson                  Drill.hosted()   the lesson runs in this page
 *   Drill.free = true   lets Garrick go about his timetable (the story may need him elsewhere)
 */
(function () {      // the host for combat.js / adventure.js: their page furniture lives in a small layer over the castle
  if (typeof Castle === 'undefined' || !document.getElementById('view')) return;
  const els = {}, box = document.createElement('div'); box.id = 'cbhost';
  box.innerHTML = '<div id="cb_wave"></div><div id="cb_msg"></div><div id="cb_pops"></div><div id="cb_help"></div><button id="cb_leave">Enough for now</button><div id="cb_hp" style="display:none"><b></b></div><div id="cb_st" style="display:none"><b></b></div>';
  const css = document.createElement('style');
  css.textContent = '#cbhost{position:fixed;inset:0;z-index:34;pointer-events:none;display:none;font-family:"Courier New",ui-monospace,Menlo,monospace}#cbhost.on{display:block}' +
    '#cb_wave{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 56px);transform:translateX(-50%);white-space:nowrap;font-size:14px;font-weight:700;color:#f4e6b8;text-shadow:1px 1px 0 #000;background:rgba(20,17,26,.78);padding:5px 10px;border-left:3px solid #c9a04a}#cb_wave:empty{display:none}' +
    '#cb_msg{position:absolute;left:0;right:0;top:27%;text-align:center;font-size:24px;font-weight:700;letter-spacing:2px;color:#f4e6b8;padding:0 14px;text-shadow:2px 2px 0 #1b1520,-1px -1px 0 #1b1520;opacity:0;transition:opacity .25s}#cb_msg.on{opacity:1}#cb_msg small{display:block;font-size:14px;letter-spacing:.5px;margin-top:6px}' +
    '#cb_pops{position:absolute;inset:0;overflow:hidden}#cb_pops .pop{position:absolute;font-weight:700;font-size:15px;color:#fff;text-shadow:1px 1px 0 #000,-1px 0 0 #000,0 -1px 0 #000;transform:translate(-50%,-50%);white-space:nowrap}#cb_pops .pop.hurt{color:#ff7a6a}#cb_pops .pop.good{color:#ffe27a;font-size:17px}#cb_pops .pop.info{color:#9ad8ff;font-size:13px}' +
    '#cb_pops .say{width:max-content;position:absolute;transform:translate(-50%,-100%);max-width:min(250px,64vw);background:#e9dcb8;color:#2a1c10;border:2px solid #1b1520;padding:5px 8px;font-size:13px;line-height:1.3;font-weight:700}#cb_pops .say b{display:block;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#7a5a2a}' +
    '#cb_help{position:absolute;left:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);pointer-events:auto;background:#e9dcb8;color:#2a1c10;border:2px solid #1b1520;box-shadow:inset 0 0 0 2px #c9b684,0 3px 0 #0b090e;padding:8px 12px;font-size:13px;line-height:1.4;max-width:min(330px,70vw)}#cb_help b{font-size:14px}#cb_help i{color:#6a4a2a;font-style:normal}#cb_help p{margin:5px 0 0}#cb_help .pass{color:#7a1e22;font-weight:700}#cb_help.min p,#cb_help.min i,#cb_help.min ul{display:none}#cb_help ul{margin:4px 0 0;padding-left:16px}' +
    '#cb_leave{position:absolute;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);pointer-events:auto;font:13px Georgia,serif;color:#e8dcc0;background:rgba(30,22,16,.9);border:1px solid #6a5a40;border-radius:8px;padding:9px 13px;min-height:40px}' +
    'body.infight #hud,body.infight #labels,body.infight #spots,body.infight #bell,body.infight #garrow,body.infight #gmark,body.infight #pnames,body.infight #vcorner,body.infight #toast{display:none !important}';
  document.head.appendChild(css); document.body.appendChild(box);
  const cv = document.getElementById('view');
  window.COMBAT_HOST = {
    on: false,
    el(id) { if (els[id]) return els[id]; let e = document.getElementById('cb_' + id); if (!e) { e = document.createElement('div'); e.appendChild(document.createElement('b')); } return (els[id] = e); },
    view() { const a = Castle.api, zoom = a.zoom(), dpr = Math.min(3, window.devicePixelRatio || 1), p = a.toScreen(0, 0, 0); return { zoom, dpr, camX: E.sx(0, 0) - (p[0] * dpr - cv.width / 2) / zoom, camY: E.sy(0, 0, 0) - (p[1] * dpr - cv.height / 2) / zoom }; },
    active() { return window.COMBAT_HOST.on; },
    show(v) { box.className = v ? 'on' : ''; document.body.classList.toggle('infight', !!v); },
  };
  if (typeof AdvZones === 'undefined') window.AdvZones = { W2: (a, b) => [a, b], hosted: true };      // adventure.js wants the name; the castle is the only zone here
})();
const Drill = (function () {
  const api = () => Castle.api, S = () => Game.S, UI = GameUI;
  let STAFF = null; try { STAFF = GameStaff; } catch (e) { }
  const SQ = typeof Squad !== 'undefined' ? Squad : null, HOST = window.COMBAT_HOST || null;
  const GAR = 'Hale Garrick', BRYN = 'Ser Bryn Oakes';
  const NAMES = { moment: 'Momentum', hammer: 'Hammer throw', horde: 'Horde', drum: 'War drum', flail: 'Ball & chain', hook: 'Chain hook', bow: 'Longbow', whirl: 'Greatsword', pots: 'Fire pots', lode: 'Lodestone', leap: 'Leap maul', bat: 'Launcher' };
  const UNLOCK = SQ ? SQ.SCHEDULE : { whirl: 1, flail: 1, bow: 3, hammer: 4, moment: 6, hook: 8, pots: 10, drum: 12, leap: 15, horde: 17, bat: 19, lode: 24 };
  const BK = (typeof Rooms !== 'undefined' && Rooms.BK0 && Rooms.BK0.spots) || { rack: [54.9, 27.6], garrick: [56.3, 27.3], bryn: [56.6, 29.4], king: [58.0, 28.3], arena: [61.6, 25.75, 75.2, 30.45] };
  const RACK = { x: BK.rack[0], y: BK.rack[1], z: 0 }, STAND = { x: BK.garrick[0], y: BK.garrick[1], z: 0 }, KING = { x: BK.king[0], y: BK.king[1], z: 0 };
  const AR = [57.6, BK.arena[1], BK.arena[2], BK.arena[3]];      // where the fighting is: from in front of the rack to the east wall
  // the places of the old training corner are in the hall now, and what stood in the yard where the hall was built has moved south
  if (STAFF && STAFF.places) { const P = STAFF.places, mv = (k, x, y, fx, fy) => { if (P[k]) { P[k].x = x; P[k].y = y; if (fx !== undefined) { P[k].fx = fx; P[k].fy = fy; } } };
    mv('bk.ring0', 65.0, 27.6, 1, 0.2); mv('bk.ring1', 66.0, 27.9, -1, -0.2); mv('bk.dummy0', 69.4, 26.5, 0, -1); mv('bk.dummy1', 71.6, 29.4, 0.6, 0.6); mv('bk.weights', 74.3, 26.4, 0, -1); mv('bk.teach', BK.bryn[0], BK.bryn[1], 0.9, -0.3);
    mv('bk.door', 61.6, 29.9, -0.3, 1); mv('ba.hob', 58.3, 32.2, 0.2, 1); mv('ba.watch', 61.9, 32.6, 0, 1); mv('ba.dr0', 55.35, 33.7, 1, 0.2); mv('ba.dr1', 56.25, 33.9, -1, -0.2);
    P['bk.rack'] = { k: 'bk.rack', a: 'BK0', x: STAND.x, y: STAND.y, z: 0, fx: 0.9, fy: 0.3 }; }
  try { const sp = UI.SPOTS.find(q => q.id === 'train'); if (sp) { sp.x = KING.x; sp.y = KING.y; sp.r = 1.8; sp.name = 'The training hall'; sp.where = 'barracks, lower bailey: inside the door'; sp.why = 'Hale Garrick teaches here at any hour. Take a weapon from the rack and the straw men are set up on the sand.'; } } catch (e) { }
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

  let phase = null, tags = [], back = null, backT = 0, backW = 0, staged = 0, myLook = false, fight = null, lastT = 0, gsay = 0;
  const here = () => api() && api().cur() ? api().cur().id : null;
  const fig = n => { const m = STAFF && STAFF.sprite(n); return m && !m.off && !m.p.lie && here() === 'BK0' ? m : null; };
  const nearK = (m, r) => { const K = api().K(); return !!m && Math.hypot(m.x - K.x, m.y - K.y) < (r || 9); };
  const who = () => ({ g: nearK(fig(GAR)) ? GAR : null, b: nearK(fig(BRYN)) ? BRYN : null });
  const hosted = () => !!HOST && typeof Adventure !== 'undefined' && !!Adventure.hostLesson && !!window.__ct && !!window.__ct.step;
  const has = k => SQ ? SQ.has(k) : S().learned.indexOf(NAMES[k]) >= 0, drilledOn = k => SQ && S().arms && S().arms[k] ? S().arms[k].drilled || 0 : 0;
  const sick = () => S().day <= 3, pickOf = a => a[(Math.random() * a.length) | 0];
  const shout = (text, loud) => { const m = fig(GAR); if (!m || typeof Prep === 'undefined' || !Prep.say) return; Prep.say(GAR, text, () => [m.x, m.y, m.z], loud !== false); };

  // only what he has is on the rack (game_squad.js): on day 1 the Greatsword and the Ball & chain
  function learnable() { if (SQ) return SQ.arms().slice(); const s = S(); return Object.keys(UNLOCK).filter(k => UNLOCK[k] <= s.day).sort((a, b) => UNLOCK[a] - UNLOCK[b]); }

  /* Garrick keeps the hall: he is by the rack from after breakfast to supper, whatever his old timetable said.  On day 1 Bryn comes too. */
  function stage() {
    if (!STAFF || !STAFF.over) return; const s = S(), h = Game.hour();
    if (!Drill.free && !(typeof Prep !== 'undefined' && Prep.active()) && h >= 7.6 && h < 21.3 && staged !== s.day + ':g') { staged = s.day + ':g';
      try { STAFF.over(GAR, { t0: Math.min(7.6, h - 2), t1: 21.3, k: 'bk.rack', act: 'in the training hall, by the rack' }); if (s.day === 1) STAFF.over(BRYN, { t0: 9.4, t1: 17, k: 'bk.teach', act: 'waiting in the training hall' }); if (STAFF.refresh) STAFF.refresh(); } catch (e) { console.error(e); } }
  }

  const HELLO_SICK = ['THERE he is! On his feet! I told them: you cannot kill that man with a fever. I have seen him eat army bread!', 'Sire! Up again! Let me look at you. Thinner. We shall fix that with a sword, it is quicker than soup!', 'Back for more! Good! Yesterday the arm, today the legs. Master Reed says rest. Master Reed has never forged anything!'];
  const HELLO = ['SIRE! Come in, come in! Mind the sand, I raked it. I do not know why I raked it!', 'There he is! The straw men have been asking after you. I told them: be patient, he is a king!', 'Sire! I have sharpened everything on that rack and two things that were not on it!', 'Your Grace! A lesson? Any hour, I have said so. Midnight, if you like. I do not sleep, I hammer!'];
  function open() {
    if (phase || fight) return true; const s = S(), w = who(), d1 = s.day === 1 && !s.seen.drill1; s.seen.gTrain = 1; stage();
    if (!w.g && !w.b) { UI.lines('drill_empty', [['', 'Straw men, a rack, and nobody to shout at you. Garrick keeps the hall from breakfast to supper.']], () => showRack()); return true; }
    const L = [], fresh = SQ ? SQ.fresh() : [];
    if (d1) { if (w.g) { L.push([GAR, HELLO_SICK[0], 1]); if (w.b) L.push([BRYN, 'Master Garrick has been sharpening things at me since dawn, Your Grace.']);
        L.push([GAR, 'A fortnight on your back. Arms like wet string, I\'ll wager. So: two on the rack today, and only two. Your old greatsword. Pick her up!', 1]);
        L.push([GAR, 'And the ball and chain! Finished her while you lay sweating. You swing her round your head and everybody near you regrets it!', 1]);
        L.push([GAR, 'The rest of the wall comes when you are stronger. A week of me shouting and you will carry all twelve!', 1]); }
      else L.push([BRYN, 'Your Grace. The greatsword and the flail are on the rack. Five straw men, and we shall see what the fever left.']); }
    else { if (w.g) L.push([GAR, fresh.length ? 'SIRE! Something NEW on the rack: the ' + NAMES[fresh[0]].toLowerCase() + '! ' + (TAKE[fresh[0]] || [''])[0] : pickOf(sick() ? HELLO_SICK.slice(1) : HELLO), 1]);
      if (w.b) L.push([BRYN, fresh.length ? 'One weapon a lesson, Your Grace. On straw first. Straw does not have a family.' : 'A turn with what you know, then. It does not hurt. Much.']); }
    UI.lines('drill_in', L.map(q => [q[0], q[1], q[2] ? { loud: true } : null]), () => showRack());
    return true;
  }

  function showRack() {
    tags = learnable(); if (!tags.length) return; phase = 'pick'; Castle.paused = true; document.body.classList.add('inscene'); const s = S(), fresh = SQ ? SQ.fresh() : [];
    host.innerHTML = ''; host.className = 'on';
    const hint = document.createElement('div'); hint.className = 'dhint'; hint.textContent = 'Tap a weapon on the rack'; host.appendChild(hint);
    tags.forEach(id => { const b = document.createElement('button'); b.dataset.w = id; b.innerHTML = NAMES[id] + (s.day === 1 && id === 'whirl' ? '<i>your own</i>' : fresh.indexOf(id) >= 0 || !drilledOn(id) ? '<i>new</i>' : '<i>practice</i>'); b.onclick = e => { e.stopPropagation(); pick(id); }; host.appendChild(b); });
    const no = document.createElement('button'); no.className = 'no'; no.dataset.w = ''; no.textContent = 'Not now'; no.onclick = e => { e.stopPropagation(); closeRack(); }; host.appendChild(no);
    if (!Castle.look) { myLook = true; Castle.look = { x: RACK.x + 1.6, y: RACK.y + 0.2, z: 1.2, oy: 30 }; }
    if (SQ) SQ.seen(); place();
  }
  function place() {      // the tags stand in a column over the rack; past six they make two columns
    if (phase !== 'pick') return; const p = api().toScreen(RACK.x, RACK.y, RACK.z + 1.5), bs = [].slice.call(host.querySelectorAll('button')), n = bs.length - 1, two = n > 6, rowsN = two ? Math.ceil(n / 2) : n, x = Math.max(two ? 172 : 110, Math.min(innerWidth - (two ? 172 : 110), p[0]));
    const y0 = Math.max(150 + (rowsN + 1) * 46, Math.min(innerHeight - 150, p[1]));
    host.querySelector('.dhint').style.left = x + 'px'; host.querySelector('.dhint').style.top = (y0 + 6) + 'px';
    bs[n].style.left = x + 'px'; bs[n].style.top = y0 + 'px';
    for (let i = 0; i < n; i++) { const r = two ? (i / 2) | 0 : i, c = two ? i % 2 : 0; bs[i].style.left = (two ? x + (c ? 84 : -84) : x) + 'px'; bs[i].style.top = (y0 - 44 - (rowsN - 1 - r) * 46) + 'px'; }
  }
  function closeRack() { phase = null; host.className = ''; host.innerHTML = ''; document.body.classList.remove('inscene'); if (myLook) { myLook = false; Castle.look = null; } Castle.paused = UI.isOpen(); }

  function pick(id) {
    if (phase !== 'pick' || !NAMES[id] || !has(id)) return false; closeRack(); phase = 'take'; if (window.Snd) Snd.sfx('click');
    const w = who(), t = TAKE[id] || ['', ''], L = [['', 'You take the ' + NAMES[id].toLowerCase() + ' down from the rack.' + (S().day === 1 ? ' It is heavier than it was a fortnight ago.' : '')]];
    if (w.g) L.push([GAR, t[0] + ' Five straw men, sire, out on the sand!', { loud: true }]);
    if (w.b) L.push([BRYN, S().day === 1 ? 'Five straw men, Your Grace. I shall count.' : 'On the sand, Your Grace. Straw first.']);
    UI.lines('drill_take', L, () => { if (hosted()) startFight(id, w.g ? t[1] : ''); else go(id, w.g ? '“' + t[1] + '” — Garrick' : ''); });
    return true;
  }
  function go(id, shout) {      // the old way: only when the fight cannot be hosted on this page
    phase = 'gone'; try { localStorage.setItem('harrowmark.drill', JSON.stringify({ id, shout, day: S().day })); } catch (e) { }
    Game.save(); if (Drill.onGo && Drill.onGo(id) === false) { phase = null; return; }
    location.href = 'adventure.html#drill-' + id;
  }

  /* ---- the lesson, on the sand of the hall ---- */
  const COUNT = ['ONE! See? The arm remembers!', 'TWO! Straw everywhere! Lovely!', 'THREE! Bryn, are you counting? I am counting!', 'FOUR! One more, sire! Hit it like it owes you money!'];
  const CHEER = ['Again! AGAIN!', 'Feet, sire! You have two of them, use both!', 'HA! Did you see the straw fly?', 'Do not look at me, look at the straw!', 'That is it! That is the stuff! Master Reed can keep his broth!'];
  function startFight(id, cry) {
    const K = api().K(), a = api(), hid = [];
    for (const m of a.staff()) if (!m.off && m.x > AR[0] - 0.3 && m.x < AR[2] + 0.6 && m.y > AR[1] - 0.4 && m.y < AR[3] + 0.6) { m.off = true; hid.push(m); }      // whoever was sparring stands off for the king
    const midY = (AR[1] + AR[3]) / 2, R = (AR[3] - AR[1]) / 2, clampX = x => Math.max(AR[0] + R, Math.min(AR[2] - R, x));
    const sx = Math.max(AR[0] + 0.6, Math.min(AR[2] - 1, K.x)), sy = Math.max(AR[1] + 0.5, Math.min(AR[3] - 0.5, K.y));
    const zone = { id: 'hall', name: 'The training hall', wall: 'INTO THE WALL', start: [sx, sy, 0.2], spots: { centre: [(AR[0] + AR[2]) / 2, midY], R,
        place(far, k) { let x = 0, y = 0; for (let i = 0; i < 30; i++) { x = AR[0] + 3.2 + Math.random() * (AR[2] - AR[0] - 4.2); y = AR[1] + 0.7 + Math.random() * (AR[3] - AR[1] - 1.4); const d = Math.hypot(x - k.x, y - k.y); if (d > (far ? 4.5 : 2.2) && (!far || d < 9) && !window.__ct.F().some(f => f.alive && f !== k && Math.hypot(f.x - x, f.y - y) < 1.3)) break; } return [x, y]; } },
      locate(x, y) { const cx = clampX(x); return [cx, midY, R, Math.hypot(x - cx, y - midY) - R]; }, build() { },
      done(passed) { endFight(passed); } };
    fight = { id, hid, k0: [K.x, K.y, K.z], n: 0, t: 0, passed: false, said: 0 }; phase = 'fight'; lastT = 0; gsay = 4;
    K.path = null; K.hold = null; Castle.paused = true; HOST.show(true); HOST.on = false;
    Adventure.hostLesson(id, zone, () => { const ck = window.__ct.K(), kp = K.p; for (const f of ['skin', 'hair', 'top', 'bot', 'hat', 'hatc']) if (kp[f] !== undefined) ck.p[f] = kp[f]; K.z = -80; HOST.on = true; fight.live = true; Castle.look = { x: ck.x, y: ck.y, z: 0.6 }; if (cry) shout(cry); });
  }
  function frame() {
    if (!fight || !fight.live) return; const now = performance.now(), raw = Math.min(0.05, (now - (lastT || now - 16)) / 1000); lastT = now;
    const ck = window.__ct.K(); try { window.__ct.step(raw); } catch (e) { console.error(e); endFight(false); return; }
    if (Castle.look) { Castle.look.x = ck.x; Castle.look.y = ck.y; }
    const st = Adventure.state().lesson; fight.t += raw; gsay -= raw;
    if (st && st.broken > fight.n) { fight.n = st.broken; if (st.broken < st.need && COUNT[st.broken - 1]) { shout(COUNT[st.broken - 1]); gsay = 5; } }
    else if (gsay <= 0 && st && !st.passed) { shout(pickOf(CHEER)); gsay = 7 + Math.random() * 5; }
    if (st && st.passed && !fight.passed) { fight.passed = true; shout('FIVE! THAT IS THE LESSON! Put her up, sire, you are DONE!'); }
  }
  function endFight(passed) {
    if (!fight) return; const f = fight, K = api().K(), ck = window.__ct.K(); fight = null; phase = null; HOST.on = false; HOST.show(false); try { window.__ct.drop(); } catch (e) { }
    for (const m of f.hid) m.off = false; Castle.look = null;
    const n = api().nearest(ck ? ck.x : f.k0[0], ck ? ck.y : f.k0[1], 0, 2.5) || f.k0; K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; K.hold = null; K.p.sit = false;
    const s = S(); s.seen.drillBack = { id: f.id, name: NAMES[f.id], passed: !!passed, day: s.day, here: 1 };
    if (passed) { s.seen.drill1 = s.seen.drill1 || s.day; if (SQ) SQ.drilled(f.id); if (Game.pass && typeof Phase === 'undefined') Game.pass(45); }
    Game.save(); Castle.paused = UI.isOpen(); back = 1; backT = 0.5; backW = 0;
    if (Math.hypot(K.x - KING.x, K.y - KING.y) > 3) { try { const q = api().nearest(KING.x, KING.y, 0, 2); if (q && api().walkTo(q[0], q[1], q[2])) backW = 9; } catch (e) { } }      // back across the sand to Garrick, who has things to say
  }
  function stop() { if (fight && typeof Adventure !== 'undefined') Adventure.hostStop(); }
  if (HOST) HOST.el('leave').onclick = e => { e.stopPropagation(); stop(); };

  /* the lesson is over: they say what they saw, and Garrick says plainly that he is done and may go */
  const DONE = ['That is the lesson, sire. You are DONE! Off you go, the kingdom wants you. The rack will be here, and so will I!', 'DONE! Enough for one day, sire, go and be a king! Come back any hour, I am always here!', 'Lesson over, sire! You may go! I shall sweep up the straw and tell it you were merciful!'];
  function verdict() {
    const s = S(), b = s.seen.drillBack; if (!b) return; delete s.seen.drillBack; Game.save(); const w = { g: nearK(fig(GAR), 30) ? GAR : null, b: nearK(fig(BRYN), 30) ? BRYN : null }, d1 = b.day === 1 && s.day === 1, L = [];
    if (!b.passed) { if (w.g) L.push([GAR, 'Stopping? Good! A wise man stops before his arm does. She will keep, sire. I shall oil her! Go on, you are free to go.', { loud: true }]); else if (w.b) L.push([BRYN, 'Another time, Your Grace. The straw will wait. It has nowhere to be.']); }
    else if (d1) { if (w.g) L.push([GAR, w.b ? 'DID YOU SEE THAT? Five! I counted five! Bryn, tell him it was five!' : 'DID YOU SEE THAT? Five! I counted five! I counted them twice to be sure!', { loud: true }]); if (w.b) L.push([BRYN, 'It was five. Acceptable, Your Grace.']); if (w.g && w.b) L.push([GAR, 'Acceptable, he says! From him that is a parade and fireworks. Welcome back, sire!', { loud: true }]);
      if (w.g) L.push([GAR, 'That is the lesson, sire, and you are DONE. Go on! Both of them will be on the wall in the armoury when you ride.', { loud: true }]);
      L.push(['', 'Your arms ache, and it is the good kind. The lesson is over: you may go.']); }
    else { if (w.g) L.push([GAR, 'The ' + b.name.toLowerCase() + '! Did you hear it SING? I made that. Well. I made most of that!', { loud: true }]); if (w.b) L.push([BRYN, b.name + '. Acceptable. Carry it where it matters, Your Grace.']); if (w.g) L.push([GAR, pickOf(DONE), { loud: true }]); else L.push(['', 'The lesson is over: you may go.']); }
    if (L.length) UI.lines('drill_back', L, () => { if (UI.hud) UI.hud(); if (Drill.onDone) try { Drill.onDone(b); } catch (e) { console.error(e); } });
  }

  Castle.on('enter', a => { if (fight) endFight(false); if (phase === 'pick') closeRack(); phase = null; back = null; if (a.id === 'BK0') { staged = 0; stage(); if (S().seen.drillBack) { const K = api().K(), n = api().nearest(KING.x + 1.2, KING.y, KING.z, 2); if (n && !S().seen.drillBack.here) { K.x = n[0]; K.y = n[1]; K.z = n[2]; K.p.fx = -0.9; K.p.fy = 0.3; } back = 1; backT = 0.9; } } });
  let tick = 0;
  Castle.on('update', dt => {
    if (back && backW > 0) { backW -= dt; if (!api().K().path) backW = 0; } else if (back && !UI.isOpen() && !api().busy()) { backT -= dt; if (backT <= 0) { back = null; verdict(); } }
    tick -= dt; if (tick > 0) return; tick = 1; stage();
  });
  Castle.on('draw', () => { if (phase === 'pick') place(); if (fight) frame(); });
  if (UI.hook) UI.hook('train', () => open());

  return { open, learnable, pick, verdict, stop, hosted, state: () => ({ phase, tags: tags.slice(), back: !!back, fight: fight ? { id: fight.id, n: fight.n, live: !!fight.live, passed: fight.passed } : null }), NAMES, UNLOCK, AR, onGo: null, onDone: null, free: false };
})();
window.Drill = Drill;
