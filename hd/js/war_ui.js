'use strict';
/* Cards of the war page: the opening, the deployment sheet, the outcome with its numbers.  All text comes from
 * War.texts(); this file only lays it out and calls War.swap / War.setRide / War.begin. */
const WarUI = {};
(function () {
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const KNAME = { sword: 'Swords', spear: 'Spears', bow: 'Bows' };
  let sel = -1, step = 0;
  function show(html, sheet) { const c = $('card'); c.innerHTML = '<div class="paper">' + html + '</div>'; c.className = 'on' + (sheet ? ' sheet' : ''); document.body.classList.add('carded'); }
  function hide() { $('card').className = ''; document.body.classList.remove('carded'); }

  /* ---------- the words: the story worker's (GameData.BATTLE) when that file is loaded, or the war page's own ---------- */
  function texts() {
    const B = War.texts(), G = (typeof GameData !== 'undefined' && GameData.BATTLE && GameData.BATTLE[War.n]) || {};
    return { eve: G.eve || B.open.slice(1), dawn: G.dawn || ['"' + B.quip[1] + '" ' + B.quip[0] + '.'], won: G.won || [B.won[1]], held: G.held || [B.held[1]],
      retry: G.retry || ['The horns call the line back, and it forms again. The day is not over.'], next: G.next || '' };
  }
  const SPEECH = [
    [{ 1: 1, 2: 1 }[War.n] ? '"Look behind you. That wall, and who is on it. That is what we are for."' : '"Look to the man beside you. Bring him home."', 'The Host stands firmer all day'],
    [{ 1: '"They were sent here. We live here."', 2: '"They were paid six hundred crowns. Nobody paid you. Remember which is worth more."', 3: '"There are children in that grey house. We are going to open the door."', 4: '"One more field. Then we go home."' }[War.n], 'The Host takes heart, and the enemy hears it'],
    ['"I will be where it is worst. Find me there."', 'The king and his knights are harder to bring down']];
  let page = 0, cut = 0;
  function spot(k) {                                         // places the view can rest on
    const F = War.field, st = War.std();
    if (k === 'foe') { const p = F.P(F.len * 0.35, 0); return [p[0], p[1]]; }
    if (k === 'gate') { const g = F.spots.gate; if (g) return [g[0], g[1]]; const p = F.P(F.len * 0.7, 0); return [p[0], p[1]]; }
    if (k === 'amb' && st) return [st.amb.x, st.amb.y];
    if (k === 'std' && st) return [st.x, st.y];
    if (k === 'mid') { const p = F.P(0, 0); return [p[0], p[1]]; }
    return null;
  }
  let z0 = 0;
  function look(k, mid, zf) {                                    // a sheet covers the lower half: come in closer, and rest the place in the upper half
    const p = spot(k); if (!p) return War.scene(null); let o = 0;
    if (!mid) { const A = War.api, cv = $('view'), zmin = cv.height / E.H; if (!z0) z0 = A.zoom(); const z = Math.max(z0, zmin * (zf || 1.7)); A.zoom(z); o = 0.2 * (cv.height / z) / (E.sy(1, 1, 0) - E.sy(0, 0, 0)); }
    War.scene(p[0] + o, p[1] + o);
  }
  function unlook() { if (z0) { War.api.zoom(z0); z0 = 0; } War.scene(null); }
  function intro() {
    const B = War.texts(), T = texts(), n = T.eve.length, cutAt = n > 2 ? Math.ceil(n / 2) : n;
    const pages = n > 2 ? [T.eve.slice(0, cutAt), T.eve.slice(cutAt)] : [T.eve];
    let stand = false; try { stand = sessionStorage.getItem('war_stand') === String(War.n); if (stand) sessionStorage.removeItem('war_stand'); } catch (e) {}
    if (stand) { War.toDeploy(); WarUI.again = true; return deploy(); }
    const head = '<h2>Day ' + B.day + ' &middot; ' + esc(B.place) + '</h2>';
    if (page < pages.length) {
      look(page === 0 ? 'foe' : 'amb');
      show(head + (page === 0 ? '<h1>' + esc(B.title) + '</h1><h3>The eve</h3>' : '<h3>The eve</h3>') + pages[page].map(p => '<p>' + esc(p) + '</p>').join('') + '<div class="btns"><button class="go" id="c_pg">' + (page < pages.length - 1 ? 'Go on' : 'Dawn') + '</button></div>', true);
      $('c_pg').onclick = () => { page++; intro(); };
    } else {
      look('std');
      show(head + '<h3>Dawn</h3>' + T.dawn.map(p => '<p>' + esc(p) + '</p>').join('') + (window.WAR_PLAIN ? '<h3>The king rides down the line, and says:</h3><div class="says">' + SPEECH.map((q, i) => '<button data-s="' + i + '">' + esc(q[0]) + '<small>' + esc(q[1]) + '</small></button>').join('') + '</div>' : '<div class="btns"><button class="go" id="c_field">Draw up the host</button></div>'), true);
      if ($('c_field')) $('c_field').onclick = () => { unlook(); War.toDeploy(); deploy(); };
      for (const el of $('card').querySelectorAll('[data-s]')) el.onclick = () => { War.speech(+el.dataset.s); unlook(); War.toDeploy(); deploy(); };
    }
  }
  // the line: the king is on the field and free to walk it; a bar at the foot offers the speech and, when he chooses, the word
  function line(pick) {
    let b = $('linebar'); if (!b) { b = document.createElement('div'); b.id = 'linebar'; document.body.appendChild(b); }
    const done = War.spoken(); const hp = $('help'); if (hp) hp.classList.add('min');
    b.innerHTML = pick ? '<p>What does the king say?</p>' + SPEECH.map((q, i) => '<button data-s="' + i + '">' + esc(q[0]) + '<small>' + esc(q[1]) + '</small></button>').join('') + '<button id="l_back">Not yet</button>'
      : '<p>' + (done ? 'They have heard you. They go when you give the word.' : 'Walk down the line: hold a finger where you would go. Speak when you are ready.') + '</p><div class="row">' + (done ? '' : '<button id="l_speak">Speak to the host</button>') + '<button id="l_go" class="go">Sound the charge</button></div>';
    b.className = 'on';
    for (const el of b.querySelectorAll('[data-s]')) el.onclick = () => { const i = +el.dataset.s; War.speak(i); War.api.say('The king', SPEECH[i][0].replace(/^"|"$/g, ''), 4200); line(); };
    if ($('l_back')) $('l_back').onclick = () => line(); if ($('l_speak')) $('l_speak').onclick = () => line(true);
    if ($('l_go')) $('l_go').onclick = () => { b.className = ''; War.begin(); };
  }
  function deploy() {
    const B = War.texts(), S = War.slots(), ch = War.choice, W = War.weapons(), M = War.api.MODES;
    if (W.indexOf(ch.weapon) < 0) ch.weapon = W.indexOf('whirl') >= 0 ? 'whirl' : W[0];
    let h = '<h2>Day ' + B.day + ' &middot; ' + esc(B.title) + '</h2>' + (WarUI.again ? '<p><b>Stand again.</b> The horns call the line back, and it forms again. The day is not over.</p>' : '') + '<h3>The Host: tap two places to change them over</h3><div class="lines"><div class="hd">Rear</div><div class="hd">Middle</div><div class="hd">Front &rarr;</div>';
    for (let j = 0; j < 3; j++) for (let line = 0; line < 3; line++) { const i = line * 3 + j, R = S[i].R;
      h += R ? '<div class="slot ' + R.kind + (i === sel ? ' sel' : '') + '" data-i="' + i + '"><b>' + KNAME[R.kind] + ' ' + R.n0 + '</b>' + esc(R.name) + (R.cap ? '<em>&#9733; ' + esc(R.cap.p.name) + '</em>' : '') + '</div>'
        : '<div class="slot empty' + (i === sel ? ' sel' : '') + '" data-i="' + i + '">&mdash;</div>'; }
    h += '</div>' + (War.hostNote ? '<p class="hint"><b>The Host today:</b> ' + esc(War.hostNote) + '</p>' : '') + '<p class="hint">Spears in front blunt a charge. Bows shoot over the men before them. Regiments near the king hold longer.</p>';
    if (!step) h += '<div class="btns"><button class="go" id="c_next2">Next: the king\'s arms</button></div>';
    else h = '<h2>Day ' + B.day + ' &middot; ' + esc(B.title) + '</h2>';
    if (step) h += '<h3>The king carries</h3><div class="chips">' + W.map(k => '<button data-w="' + k + '" class="' + (k === ch.weapon ? 'on' : '') + '">' + esc(M[k].name) + '</button>').join('') + '</div>';
    if (step) h += '<h3>Knights who ride with the king (the others captain a regiment)</h3><div class="chips">' + War.KN.map(k => '<button data-k="' + k.id + '" class="' + (ch.ride[k.id] ? 'on' : '') + '">' + esc(k.name) + '</button>').join('') + '</div>';
    if (step && War.free && War.n === 4) h += '<h3>Allies (test switches; the story sets these)</h3><div class="chips">' + ['skarn', 'saltmere', 'aurenne'].map(k => '<button data-a="' + k + '" class="' + (ch.allies[k] ? 'on' : '') + '">' + k + '</button>').join('') + '</div>';
    if (step) h += '<div class="btns"><button id="c_back2">Back</button><button class="go" id="c_go" style="flex:2">' + (window.WAR_PLAIN ? 'Sound the horns' : 'Ride down the line') + '</button></div>';
    show(h, true);
    if ($('c_next2')) $('c_next2').onclick = () => { step = 1; sel = -1; deploy(); };
    if ($('c_back2')) $('c_back2').onclick = () => { step = 0; deploy(); };
    for (const el of $('card').querySelectorAll('.slot')) el.onclick = () => { const i = +el.dataset.i; if (sel < 0) { if (S[i].R) sel = i; } else { if (sel !== i) War.swap(sel, i); sel = -1; } deploy(); };
    for (const el of $('card').querySelectorAll('[data-w]')) el.onclick = () => { ch.weapon = el.dataset.w; deploy(); };
    for (const el of $('card').querySelectorAll('[data-k]')) el.onclick = () => { War.setRide(el.dataset.k, !ch.ride[el.dataset.k]); deploy(); };
    for (const el of $('card').querySelectorAll('[data-a]')) el.onclick = () => { ch.allies[el.dataset.a] = !ch.allies[el.dataset.a]; deploy(); };
    if ($('c_go')) $('c_go').onclick = () => { hide(); unlook(); if (window.WAR_PLAIN) War.begin(); else { War.toLine(); line(); } };
  }
  function bill() {
    const B = War.texts(), r = War.result, d = r.detail, st = War.state(), T = texts();
    const mm = Math.floor(d.seconds / 60) + ':' + ('0' + d.seconds % 60).slice(-2);
    let extra = '';
    if (War.n === 3) extra = d.varrow === 'escaped' ? 'Marshal Varrow is taken on the east road before dark, and treated with courtesy.' : 'Marshal Varrow gives up his sword before the Tally House, and is treated with courtesy.';
    if (d.kingFell) extra += (extra ? ' ' : '') + 'The king was carried from the field, and is on his feet again by nightfall. The Host fought on for him.';
    let h = '<h2>Day ' + B.day + ' &middot; ' + (r.outcome === 'won' ? 'Victory' : 'Held, at a cost') + '</h2><h1>' + esc(B[r.outcome][0]) + '</h1>' + (extra ? '<p>' + esc(extra) + '</p>' : '');
    h += '<h3>The butcher\'s bill</h3><table class="nums"><tr><th></th><th>The Host</th><th>' + esc(B.foe) + '</th></tr><tr><td>Took the field</td><td>' + st.sent[0] + '</td><td>' + st.sent[1] + '</td></tr><tr><td>Fell</td><td>' + d.losses + '</td><td>' + d.kills + '</td></tr><tr><td>Broke and ran</td><td>' + d.fled + '</td><td>' + d.routed + '</td></tr></table>';
    h += '<p>Felled by the king and his knights: <b>' + d.kingKills + '</b>. ' + (d.knightsDown.length ? 'Knights carried from the field: <b>' + d.knightsDown.map(k => War.KN.find(q => q.id === k).full).join(', ') + '</b>. ' : 'All four knights are on their feet. ') + (War.n === 2 ? 'Engines burned: <b>' + d.engines + '</b> of 3. ' : '') + (War.n === 4 ? 'The royal standard: <b>returned, one, in good order</b>. ' : '') + 'The fighting lasted ' + mm + '.</p>';
    if (T.next) h += '<p class="quip"><b>What comes next</b>' + esc(T.next) + '</p>';
    h += '<div class="btns">' + (War.free ? '<button class="go" id="c_again">Fight again</button>' + (War.n < 4 ? '<button id="c_next">Next battle</button>' : '') : '<button class="go" id="c_back">Back to the keep</button>') + '</div>';
    look('std', true); show(h); wire();
  }
  function wire() {
    if ($('c_back')) $('c_back').onclick = () => { location.href = 'king.html'; };
    if ($('c_again')) $('c_again').onclick = () => location.reload();
    if ($('c_next')) $('c_next').onclick = () => { location.hash = '#' + (War.n + 1); };
    if ($('c_stand')) $('c_stand').onclick = () => { try { sessionStorage.setItem('war_stand', String(War.n)); } catch (e) {} location.reload(); };
  }
  function outcome() {
    const B = War.texts(), r = War.result, T = texts();
    if (r.outcome === 'lost') {                                // one story: a lost field is not the end of the day
      look('std');
      show('<h2>Day ' + B.day + ' &middot; ' + esc(B.title) + '</h2><h1>The line gives way</h1>' + T.retry.map(p => '<p>' + esc(p) + '</p>').join('') +
        '<p>' + (r.detail.why === 'gate' ? 'The gate is splintered, and still shut. The serjeants are shouting the ranks back into order before it.' : 'The standard is still up. The serjeants are shouting the ranks back into order around it.') + '</p>' +
        '<div class="btns"><button class="go" id="c_stand">Stand again</button>' + (War.free && War.n < 4 ? '<button id="c_next">Next battle</button>' : '') + '</div>'); wire(); return;
    }
    // the field afterwards: the view walks it, one paragraph at each place
    const P = T[r.outcome], last = P.length - 1, places = War.n === 4 ? ['gate', 'std', 'std', 'std'] : War.field.spots.gate ? ['foe', 'gate', 'std'] : ['mid', 'gate', 'std'];
    if (cut > last) return bill();
    look(cut === last ? (War.n >= 3 ? 'amb' : 'std') : places[Math.min(cut, places.length - 1)], false, cut === last ? 2.8 : 0);   // the last page comes in close and stays on the standard
    show('<h2>' + (r.outcome === 'won' ? 'Afterwards' : 'At dusk') + ' &middot; ' + esc(B.title) + '</h2><p>' + esc(P[cut]) + '</p><div class="btns"><button class="go" id="c_cut">' + (cut < last ? 'Go on' : 'The reckoning') + '</button></div>', true);
    $('c_cut').onclick = () => { cut++; outcome(); };
  }
  window.__warCard = function () { if (War.result) outcome(); else if (War.phase() === 'intro') intro(); else if (War.phase() === 'deploy') deploy(); else if (War.phase() === 'line') line(); };
  WarUI.after = function () {
    const B = War.texts(); $('title').textContent = 'Day ' + B.day + ' · ' + B.title; document.title = B.title + ' — The Soldier King';
    $('restart').onclick = () => location.reload();
    $('order').onclick = () => War.order();
    $('ffwd').onclick = () => { War.fast(War._ff ? 0 : 3); War._ff = !War._ff; $('ffwd').className = War._ff ? 'on' : ''; };
    addEventListener('hashchange', () => location.reload());
    // a thousand men make a wall of hit numbers: keep the newest few
    const pops = $('pops'); if (pops && window.MutationObserver) new MutationObserver(() => { while (pops.children.length > 16) pops.removeChild(pops.firstChild); }).observe(pops, { childList: true });
    (function loop() { requestAnimationFrame(loop); War.tickFast(); })();
  };
})();
