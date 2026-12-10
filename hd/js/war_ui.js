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

  function intro() {
    const B = War.texts();
    show('<h2>Day ' + B.day + ' &middot; ' + esc(B.place) + '</h2><h1>' + esc(B.title) + '</h1>' + B.open.slice(1).map(p => '<p>' + esc(p) + '</p>').join('') +
      '<p class="quip"><b>' + esc(B.quip[0]) + '</b>&ldquo;' + esc(B.quip[1]) + '&rdquo;</p><div class="btns"><button class="go" id="c_go">To the field</button></div>');
    $('c_go').onclick = () => { War.toDeploy(); deploy(); };
  }
  function deploy() {
    const B = War.texts(), S = War.slots(), ch = War.choice, W = War.weapons(), M = War.api.MODES;
    if (W.indexOf(ch.weapon) < 0) ch.weapon = W.indexOf('whirl') >= 0 ? 'whirl' : W[0];
    let h = '<h2>Day ' + B.day + ' &middot; ' + esc(B.title) + '</h2><h3>The Host: tap two places to change them over</h3><div class="lines"><div class="hd">Rear</div><div class="hd">Middle</div><div class="hd">Front &rarr;</div>';
    for (let j = 0; j < 3; j++) for (let line = 0; line < 3; line++) { const i = line * 3 + j, R = S[i].R;
      h += R ? '<div class="slot ' + R.kind + (i === sel ? ' sel' : '') + '" data-i="' + i + '"><b>' + KNAME[R.kind] + ' ' + R.n0 + '</b>' + esc(R.name) + (R.cap ? '<em>&#9733; ' + esc(R.cap.p.name) + '</em>' : '') + '</div>'
        : '<div class="slot empty' + (i === sel ? ' sel' : '') + '" data-i="' + i + '">&mdash;</div>'; }
    h += '</div><p class="hint">Spears in front blunt a charge. Bows shoot over the men before them. Regiments near the king hold longer.</p>';
    if (!step) h += '<div class="btns"><button class="go" id="c_next2">Next: the king\'s arms</button></div>';
    else h = '<h2>Day ' + B.day + ' &middot; ' + esc(B.title) + '</h2>';
    if (step) h += '<h3>The king carries</h3><div class="chips">' + W.map(k => '<button data-w="' + k + '" class="' + (k === ch.weapon ? 'on' : '') + '">' + esc(M[k].name) + '</button>').join('') + '</div>';
    if (step) h += '<h3>Knights who ride with the king (the others captain a regiment)</h3><div class="chips">' + War.KN.map(k => '<button data-k="' + k.id + '" class="' + (ch.ride[k.id] ? 'on' : '') + '">' + esc(k.name) + '</button>').join('') + '</div>';
    if (step && War.free && War.n === 4) h += '<h3>Allies (test switches; the story sets these)</h3><div class="chips">' + ['skarn', 'saltmere', 'aurenne'].map(k => '<button data-a="' + k + '" class="' + (ch.allies[k] ? 'on' : '') + '">' + k + '</button>').join('') + '</div>';
    if (step) h += '<div class="btns"><button id="c_back2">Back</button><button class="go" id="c_go" style="flex:2">Sound the horns</button></div>';
    show(h, true);
    if ($('c_next2')) $('c_next2').onclick = () => { step = 1; sel = -1; deploy(); };
    if ($('c_back2')) $('c_back2').onclick = () => { step = 0; deploy(); };
    for (const el of $('card').querySelectorAll('.slot')) el.onclick = () => { const i = +el.dataset.i; if (sel < 0) { if (S[i].R) sel = i; } else { if (sel !== i) War.swap(sel, i); sel = -1; } deploy(); };
    for (const el of $('card').querySelectorAll('[data-w]')) el.onclick = () => { ch.weapon = el.dataset.w; deploy(); };
    for (const el of $('card').querySelectorAll('[data-k]')) el.onclick = () => { War.setRide(el.dataset.k, !ch.ride[el.dataset.k]); deploy(); };
    for (const el of $('card').querySelectorAll('[data-a]')) el.onclick = () => { ch.allies[el.dataset.a] = !ch.allies[el.dataset.a]; deploy(); };
    if ($('c_go')) $('c_go').onclick = () => { hide(); War.begin(); };
  }
  function outcome() {
    const B = War.texts(), r = War.result, d = r.detail, st = War.state(), t = B[r.outcome];
    const mm = Math.floor(d.seconds / 60) + ':' + ('0' + d.seconds % 60).slice(-2);
    let extra = '';
    if (War.n === 3 && r.outcome === 'won') extra = d.varrow === 'taken' ? 'Marshal Varrow gives up his sword to the king, and is treated with courtesy.' : d.varrow === 'killed' ? 'Marshal Varrow fell before the Tally House, with his guard around him.' : 'Marshal Varrow is gone by the east road with what is left of his guard.';
    if (d.kingFell) extra += (extra ? ' ' : '') + 'The king was carried from the field, and is on his feet again by nightfall. The Host fought on for him.';
    let h = '<h2>Day ' + B.day + ' &middot; ' + (r.outcome === 'won' ? 'Victory' : r.outcome === 'held' ? 'Held' : 'Defeat') + '</h2><h1>' + esc(t[0]) + '</h1><p>' + esc(t[1]) + '</p>' + (extra ? '<p>' + esc(extra) + '</p>' : '');
    h += '<table class="nums"><tr><th></th><th>The Host</th><th>' + esc(B.foe) + '</th></tr><tr><td>Took the field</td><td>' + st.sent[0] + '</td><td>' + st.sent[1] + '</td></tr><tr><td>Fell</td><td>' + d.losses + '</td><td>' + d.kills + '</td></tr><tr><td>Broke and ran</td><td>' + d.fled + '</td><td>' + d.routed + '</td></tr></table>';
    h += '<p>Felled by the king\'s own hand: <b>' + d.kingKills + '</b>. ' + (d.knightsDown.length ? 'Knights down: <b>' + d.knightsDown.map(k => War.KN.find(q => q.id === k).full).join(', ') + '</b>. ' : 'All four knights are on their feet. ') + (War.n === 2 ? 'Engines burned: <b>' + d.engines + '</b> of 3. ' : '') + 'The fighting lasted ' + mm + '.</p>';
    h += '<div class="btns">' + (War.free ? '' : '<button class="go" id="c_back">Back to the keep</button>') + (War.free ? '<button class="go" id="c_again">Fight again</button>' + (War.n < 4 ? '<button id="c_next">Next battle</button>' : '') : '') + '</div>';
    show(h);
    if ($('c_back')) $('c_back').onclick = () => { location.href = 'king.html'; };
    if ($('c_again')) $('c_again').onclick = () => location.reload();
    if ($('c_next')) $('c_next').onclick = () => { location.hash = '#' + (War.n + 1); };
  }
  window.__warCard = function () { if (War.result) outcome(); else if (War.phase() === 'intro') intro(); else if (War.phase() === 'deploy') deploy(); };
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
