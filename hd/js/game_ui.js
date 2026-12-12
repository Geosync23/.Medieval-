'use strict';
/*
 * The king's day, played in the castle (docs/DESIGN.md, sections 4 and 18): the clock and needs strip, parchment
 * cards, places the king can use (throne, table, bath, bed, map table, training room, gate), court and
 * the red box, named staff, the end-of-day summary.  Sits on castle.js through Castle.on / Castle.api.
 *
 * Guidance is not here: the what-now line, the teaching lines, the guide arrows and the morning word belong
 * to the Chamberlain (game_advisor.js, global Advisor).  This file gives him and the other layers their tools:
 *
 *   GameUI.card({ kicker, title, body, advice, options, grid, moved })     a parchment card
 *   GameUI.hook(name, fn)        several layers may listen to one point; the first truthy answer wins.
 *                                Points: wake, meal, bedtime, mapTable, now, whatnow, tapPerson, verbs, portal,
 *                                and (every answer used) morning.  GameUI.ext.<name> = fn still works for one listener.
 *   GameUI.prompt(anchor, verbs, { name, sub, text, secs })   a small bubble at a person or a world point with a
 *                                line and two to four verbs; closes when the king walks away
 *   GameUI.scene(id, done)       plays GameData.SCENES[id] in the dialogue panel (format below, at scene())
 *   GameUI.redBox(), .sheet(), .skills(), .spots(), .useSpot(id), .ctx(m), .react(kind, detail), .now()
 */
if (!window.Advisor) window.Advisor = { _q: [], add(s) { this._q.push(s); } };      // sections added before game_advisor.js loads are kept for it
const GameUI = (function () {
  const $ = id => document.getElementById(id), D = GameData, S = () => Game.S, api = () => Castle.api;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pick = a => a[(Math.random() * a.length) | 0];
  const ext = {}, HOOKS = {};      // other files may replace a place's behaviour: GameUI.ext.mapTable = fn, or GameUI.hook('mapTable', fn)
  const hook = (name, fn) => { (HOOKS[name] = HOOKS[name] || []).push(fn); };
  const run = (name, a, b) => { for (const f of HOOKS[name] || []) { let r; try { r = f(a, b); } catch (e) { console.error(e); } if (r) return r; } if (ext[name]) { try { return ext[name](a, b); } catch (e) { console.error(e); } } return null; };
  const all = (name, a, b) => { const out = []; for (const f of (HOOKS[name] || []).concat(ext[name] ? [ext[name]] : [])) { let r; try { r = f(a, b); } catch (e) { console.error(e); } if (r) out.push(r); } return out; };
  const snd = n => { if (window.Snd) Snd.sfx(n); };
  const A = () => window.Advisor && Advisor.ready ? Advisor : null, T = () => window.Talk || null;
  const react = (kind, detail) => { const t = T(); if (t && t.react) try { t.react(kind, detail); } catch (e) { console.error(e); } for (const f of HOOKS.react || []) try { f(kind, detail); } catch (e) { console.error(e); } };
  const PH = () => { try { return typeof Phase !== 'undefined' && Phase.active() ? Phase : null; } catch (e) { return null; } };      // the row of phases (game_phase.js); null when window.PHASE_OFF keeps the old flow
  let cardOpen = false, pending = null, spotEls = [], toastT = 0, tapAt = -1e9;

  /* ---------------- cards ---------------- */
  // card({ kicker, title, body: [html], advice: [[who, line]], options: [{ t, note, off, on, badge, wide }], grid, moved })
  function card(c) {
    const host = $('card'); host.innerHTML = ''; cardOpen = true; Castle.paused = true; snd(c.sound || 'page'); closePrompt();
    const box = el('div', 'cbox' + (c.cls ? ' ' + c.cls : '')), born = performance.now(), ghost = () => born - tapAt < 120 && performance.now() - tapAt < 420;      // a card opened by a tap must not take that same tap as a choice
    if (c.kicker) box.appendChild(el('div', 'ckick', esc(c.kicker)));
    if (c.title) box.appendChild(el('div', 'ctitle', esc(c.title)));
    for (const p of c.body || []) box.appendChild(el('p', 'cp', p));
    for (const a of c.advice || []) if (a && a[1]) box.appendChild(el('p', 'cadv' + (/Ambrose|ledger/.test(a[0]) ? ' amb' : ''), '<b>' + esc(a[0]) + '</b> ' + esc(a[1])));
    if (c.moved && c.moved.length) box.appendChild(el('div', 'cfx', c.moved.map(m => '<span class="' + (m[1] > 0 ? 'up' : 'dn') + '">' + esc(m[0]) + ' ' + (m[1] > 0 ? '&#9650;' : '&#9660;') + '</span>').join(' ')));
    const ops = el('div', 'cops' + (c.grid ? ' grid' : ''));
    for (const o of c.options || [{ t: 'Continue' }]) {
      const b = el('button', 'cop' + (o.off ? ' off' : '') + (o.wide ? ' wide' : '') + (o.quiet ? ' quiet' : '') + (o.glow ? ' glow' : ''), esc(o.t) + (o.badge ? '<em>' + esc(o.badge) + '</em>' : '') + (o.note ? '<small>' + esc(o.note) + '</small>' : ''));
      if (!o.off) b.onclick = () => { if (ghost()) return; snd('click'); close(); if (o.on) o.on(); };
      ops.appendChild(b);
    }
    box.appendChild(ops); host.appendChild(box); host.classList.add('on'); box.scrollTop = 0;
  }
  const courtOn = () => !!(window.Court && Court.active);      // the staged sitting (game_court.js) holds the clock as a card does
  function close() { $('card').classList.remove('on'); cardOpen = false; Castle.paused = sceneOn || courtOn(); hud(); }
  function toast(name, sub, line) {
    const t = $('toast'); t.innerHTML = '<b>' + esc(name) + '</b>' + (sub ? ' <i>' + esc(sub) + '</i>' : '') + '<br>' + esc(line); t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 5200);
  }
  const tip = k => { const a = A(); if (a) a.teach(k); };      // the old blue tip boxes are the Chamberlain's to say now

  /* ---------------- a small prompt in the world: a line and a few verbs at a person or a thing ---------------- */
  let PR = null;
  function prompt(anchor, verbs, o) {
    closePrompt(); o = o || {}; verbs = (verbs || []).filter(Boolean).slice(0, 4);
    const d = el('div', 'wprompt' + (o.cls ? ' ' + o.cls : '')), K = api().K();
    if (o.name) d.appendChild(el('div', 'wname', esc(o.name) + (o.sub ? ' <i>' + esc(o.sub) + '</i>' : '')));
    if (o.text) d.appendChild(el('div', 'wtext', esc(o.text)));
    if (verbs.length) { const row = el('div', 'wverbs'); for (const v of verbs) { const b = el('button', 'wverb' + (v.off ? ' off' : ''), esc(v.t)); if (!v.off) b.onclick = e => { e.stopPropagation(); snd('click'); if (!v.keep) closePrompt(); if (v.on) v.on(); }; row.appendChild(b); } d.appendChild(row); }
    if (verbs.length) d.onclick = e => { e.stopPropagation(); }; else d.style.pointerEvents = 'none';   // a bare line of speech never takes the tap meant for the door or the person behind it
    document.body.appendChild(d);
    PR = { d, anchor, h: o.h === undefined ? (anchor.p ? (anchor.p.child ? 1.45 : 1.85) : 1.2) : o.h, kx: K.x, ky: K.y, t: o.secs || (verbs.length ? 14 : 2.6 + String(o.text || '').length * 0.05), area: api().cur().id, onClose: o.onClose };
    placePrompt(); return PR;
  }
  function closePrompt() { if (!PR) return; const p = PR; PR = null; p.d.remove(); if (p.onClose) p.onClose(); }
  function placePrompt() {
    if (!PR) return; const a = PR.anchor, s = api().toScreen(a.x, a.y, (a.z || 0) + PR.h), w = PR.d.offsetWidth / 2 + 6, top = $('hud').offsetHeight + PR.d.offsetHeight + 6;
    PR.d.style.left = Math.max(w, Math.min(innerWidth - w, s[0])) + 'px'; PR.d.style.top = Math.max(top, Math.min(innerHeight - 70, s[1])) + 'px';
  }
  // a person speaks: the line in a bubble over them, with verbs if there are any
  const speak = (m, o) => prompt(m, o.verbs, { name: o.name, sub: o.sub, text: o.line, secs: o.secs, cls: o.cls, onClose: o.onClose });

  /* ---------------- dialogue scenes ----------------
   * GameData.SCENES[id] = { who, where, nodes: { start: { speaker, say: [paragraphs] | 'text', options: [{ t, tone, to, fx, flags, remember, later, mission }], to }, ... } }
   * A node with no options and no `to` ends the scene; `to` on the node is a plain "continue".  `to` (or `next`) may be a node
   * key or a node itself, so a nested tree (Talk.tree) plays as well.  An option's fx, flags, tone, later and mission go through
   * Game.choose; `remember` is kept in Game.S.said[sceneId + '.' + nodeKey] (or under remember.key) for later quoting.
   * The panel sits at the bottom of the screen: speaker, one paragraph at a time (tap to go on), then the options. */
  let sceneOn = false, SC = null;
  // a scene's id as the roll has it ('scene:<id>', { scene: id }, or a bare id that is a scene and not a case)
  const sceneId = it => { if (it && typeof it === 'object') return it.scene || null; if (typeof it !== 'string') return null; const k = it.indexOf('scene:') === 0 ? it.slice(6) : D.C[it] && D.C[it].scene ? D.C[it].scene : D.C[it] ? null : it; return k && D.SCENES && D.SCENES[k] ? k : null; };
  const sceneSeen = id => { const s = S(); return !!(s.seen['sc:' + id] || s.seen['scene:' + id]); };
  const TONE = { wry: 'shrewd', warm: 'kind', blunt: 'soldierly', just: 'fair', hard: 'stern' };      // tones Game.manner() does not know are counted as their nearest
  /* ---- speech bubbles in a scene (docs/DESIGN.md 12, "Who speaks where") ----
   * THE RULE.  A line goes in a BUBBLE over the speaker when all of this is true: somebody says it (the node has a speaker),
   * that person is a figure in the area and near the king, the line is short (BUB_MAX characters) and it is plain speech
   * (no quotation marks, so no "he said" prose mixed in).  Everything else goes in the LOWER PANEL: narration that nobody
   * says, long readings (letters, the herald's announcement), prose with quoted speech in it, and anyone who is not there.
   * The king's choices are two to four compact buttons at the bottom of the screen, never a parchment.
   * A tap anywhere goes on.  The camera eases to the speaker (Castle.look) and the people nearby turn to face him.
   * A node may force it either way with `mode: 'panel' | 'bubble'`, name its figure with `at` (a sprite or a name),
   * and run something when it is shown with `on()`.  window.SCENE_PLAIN = 1 (or GameUI.plainScenes = true) keeps
   * every line in the panel. */
  const BUB_MAX = 190, KING = /^(the king|edric|you|king edric)\b/i;
  { const st = el('style'); st.textContent =
    '.sbub{position:fixed;z-index:9;transform:translate(-50%,-100%);box-sizing:border-box;width:max-content;max-width:min(292px,80vw);background:#fff8e6;color:#2a1c10;border:2px solid #1b1520;border-radius:9px;box-shadow:0 3px 0 #0b090e;padding:7px 10px 8px;font-size:14px;line-height:1.4;pointer-events:none;display:none}' +
    '.sbub.on{display:block}.sbub::after{content:"";position:absolute;left:calc(50% + var(--tx,0px));bottom:-10px;margin-left:-7px;border:7px solid transparent;border-top:9px solid #1b1520;border-bottom-width:0}.sbub::before{content:"";position:absolute;z-index:1;left:calc(50% + var(--tx,0px));bottom:-6px;margin-left:-5px;border:5px solid transparent;border-top:7px solid #fff8e6;border-bottom-width:0}' +
    '.sbub .wname{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:#8a5a2a;margin-bottom:2px}.sbub.amb{background:#f4ecd2;box-shadow:inset 0 0 0 2px #c9a04a,0 3px 0 #0b090e}.sbub.amb::before{border-top-color:#f4ecd2}.sbub.amb .wname{color:#2f5a52}' +
    '.sbub.self{background:#3b2f3f;color:#f1e6c8}.sbub.self::before{border-top-color:#3b2f3f}.sbub.self .wname{color:#c9a04a}.sbub .bmore{float:right;margin:2px -2px -3px 8px;font-size:10px;color:#8a5a2a}.sbub.loud{font-size:15.5px;font-weight:700;letter-spacing:.2px}' +
    '#sctap{position:fixed;inset:0;z-index:8;display:none}#sctap.on{display:block}' +
    '#scene.pick{background:none;border:0;box-shadow:none;padding:6px 10px 12px;padding-bottom:max(12px,env(safe-area-inset-bottom));max-height:none;overflow:visible}#scene.pick .sop{margin-top:6px;padding:9px 12px;font-size:13.5px;line-height:1.28;border:2px solid #1b1520;box-shadow:inset 0 2px 0 #5a4a5c,inset 0 -3px 0 #2a2030,0 3px 0 #0b090e}' +
    '#scene.strip{padding:9px 14px 11px}#scene.strip .ssay{min-height:0;font-size:14px;line-height:1.42}#scene.gone{display:none}' +
    'body.inscene #bell,body.inscene #spots,body.inscene #labels,body.inscene #llabels,body.inscene #gmark,body.inscene #garrow,body.inscene #scwait,body.inscene .bar,body.inscene .tf-b,body.inscene #moment,body.inscene #ambline{visibility:hidden}body.inscene.showbell #bell{visibility:visible;animation:bellp .7s ease-in-out infinite alternate}@keyframes bellp{from{transform:scale(1)}to{transform:scale(1.18);box-shadow:inset 0 3px 0 #f0d480,inset 0 -4px 0 #96702a,0 3px 0 #0b090e,0 0 0 5px rgba(240,212,128,.75)}}';
    document.head.appendChild(st); }
  const figOf = who => {
    if (!who) return null; if (typeof who === 'object') return who; if (KING.test(who)) return api().K();
    const st = api().staff().filter(m => !m.off), nm = m => m.canon || m.p.name || ''; let m = st.find(q => nm(q) === who); if (m) return m;
    const w = who.split(' '), first = w[0], last = w[w.length - 1]; if (w.length < 2) return null;
    return st.find(q => { const t = nm(q).split(' '); return t.length > 1 && t[0] === first && t[t.length - 1] === last; }) || null;
  };
  const near = m => { const K = api().K(); return m === K || (Math.hypot(K.x - m.x, K.y - m.y) < 12 && Math.abs(K.z - m.z) < 3); };
  let BUB = null, bubEl = null, tapEl = null, myLook = false, faced = null;
  function bubDom() { if (bubEl) return; bubEl = el('div', 'sbub'); document.body.appendChild(bubEl); tapEl = el('div'); tapEl.id = 'sctap'; document.body.appendChild(tapEl); tapEl.addEventListener('click', e => { e.stopPropagation(); if (SC && SC.tap && !(e.isTrusted && performance.now() - SC.t0 < 220)) SC.tap(); }); }
  function faceTo(m) {      // the room turns to whoever is speaking; he speaks to the king
    const K = api().K(); faced = faced || new Map();
    const turn = (q, x, y) => { if (q.p.lie) return; const d = Math.hypot(x - q.x, y - q.y); if (d < 0.05) return; if (!faced.has(q)) faced.set(q, [q.p.fx, q.p.fy]); q.p.fx = (x - q.x) / d; q.p.fy = (y - q.y) / d; };
    for (const q of api().staff()) if (!q.off && q !== m && !q.path && Math.hypot(q.x - m.x, q.y - m.y) < 6.5 && Math.abs(q.z - m.z) < 1.5) turn(q, m.x, m.y);
    if (m !== K) { if (!K.path) turn(K, m.x, m.y); turn(m, K.x, K.y); }
  }
  function unface() { if (!faced) return; for (const [q, f] of faced) if (q.p.sit) { q.p.fx = f[0]; q.p.fy = f[1]; } faced = null; }
  function bubble(m, name, text, o) {
    bubDom(); o = o || {}; const K = api().K();
    bubEl.className = 'sbub on' + (/Ambrose/.test(name || '') ? ' amb' : '') + (m === K ? ' self' : '') + (o.loud ? ' loud' : '');
    bubEl.innerHTML = (name ? '<div class="wname">' + esc(name) + '</div>' : '') + '<span class="bmore">&#9662;</span><div class="wtext">' + esc(text) + '</div>';
    BUB = { m, h: m.p.child ? 1.55 : m.p.sit ? 1.65 : 2.0 }; faceTo(m);
    if (!courtOn()) { const L = Castle.look && myLook ? Castle.look : (Castle.look = {}); myLook = true; L.x = m.x * 0.7 + K.x * 0.3; L.y = m.y * 0.7 + K.y * 0.3; L.z = (m.z * 0.7 + K.z * 0.3) + 1.1; L.oy = 30; }
    placeBub();
  }
  function placeBub() {
    if (!BUB || !bubEl) return; const m = BUB.m, s = api().toScreen(m.x, m.y, m.z + BUB.h), w = bubEl.offsetWidth / 2 + 6, hud = $('hud') ? $('hud').getBoundingClientRect().bottom : 0, h = bubEl.offsetHeight;
    const x = Math.max(w, Math.min(innerWidth - w, s[0])), y = Math.max(hud + h + 8, Math.min(innerHeight - 150, s[1] - 6));
    bubEl.style.left = x + 'px'; bubEl.style.top = y + 'px'; bubEl.style.setProperty('--tx', Math.max(-(w - 22), Math.min(w - 22, s[0] - x)) + 'px');
  }
  function hideBub() { BUB = null; if (bubEl) bubEl.className = 'sbub'; }
  let sceneCount = 0;
  function scene(id, done, def) {
    const sc = def || (D.SCENES && D.SCENES[id]); if (!sc) { if (done) done(false); return false; }
    closePrompt(); bubDom(); const nodes = sc.nodes || { start: sc }, host = $('scene'), plain = !!(window.SCENE_PLAIN || G_.plainScenes || sc.plain); sceneOn = true; Castle.paused = true; snd('page'); document.body.classList.add('inscene');
    SC = { id, sc, nodes, key: sc.start || 'start', node: null, i: 0, done, mark: null, tap: null, t0: 0 }; sceneCount++;
    // BEATS (docs/DESIGN.md 12: no beat runs more than four taps).  A run of more than four lines with no choice in it is told in
    // four beats: within a beat the lines follow one another by themselves, each after the time it takes to read (a tap
    // hurries it), and the last line of the beat waits for the tap.  Runs of four lines or fewer are tapped through as ever.
    const flow = new Map();
    const planRun = from => { const seq = [], seen = new Set(); let q = from;
      while (q && !seen.has(q) && seen.size < 80) { seen.add(q); const sy = Array.isArray(q.say) ? q.say : q.say ? [q.say] : [], op = q.options || []; if (!flow.has(q)) flow.set(q, []); sy.forEach((t, i) => { if (!(op.length && i === sy.length - 1)) seq.push([q, i]); }); if (op.length) break; const to = q.to || q.next; q = !to || to === 'end' ? null : typeof to === 'object' ? to : nodes[to]; }
      const L = seq.length; if (L <= 4) return; const stop = {}; for (let k = 0; k < 4; k++) stop[Math.round((k + 1) * L / 4) - 1] = 1; seq.forEach(([q, i], k) => { if (!stop[k]) flow.get(q)[i] = 1; }); };
    const finish = () => { clearTimeout(SC.timer); host.className = ''; host.onclick = null; tapEl.className = ''; hideBub(); unface(); document.body.classList.remove('inscene'); document.body.classList.remove('showbell'); if (myLook) { myLook = false; if (!courtOn()) Castle.look = null; } sceneOn = false; Castle.paused = cardOpen || courtOn(); const s = SC; SC = null; $('scmark').style.display = 'none'; if (id && !def) { S().seen['sc:' + id] = S().day; if (sc.flags || sc.mission) Game.choose({ flags: sc.flags, mission: sc.mission }); Game.take('scene:' + id); Game.save(); } else if (id) { S().seen['sc:' + id] = S().day; Game.save(); } react('scene', { id, who: sc.who }); hud(); if (s.done) s.done(true); };
    const goTo = to => { if (!to || to === 'end' && !nodes.end) return finish(); if (typeof to === 'object') { SC.key = (SC.key + '>').slice(0, 60); SC.node = to; } else { if (!nodes[to]) { console.error('GameUI.scene: no node ' + to + ' in ' + id); return finish(); } SC.key = to; SC.node = nodes[to]; } SC.i = 0; if (SC.node.on) try { SC.node.on(); } catch (e) { console.error(e); } if (!SC) return; show(); };
    const choose = (o, n) => { snd('click');
      if (o.fx || o.flags || o.tone || o.later || o.mission) Game.choose({ fx: o.fx, flags: o.flags, tone: TONE[o.tone] || o.tone, later: o.later, mission: o.mission });
      const rm = o.remember || o.memory; if (rm) { const s = S(); s.said = s.said || {}; if (typeof rm === 'object') s.said[rm.key || (id + '.' + SC.key)] = rm.text || rm.t || o.t; else s.said[id + '.' + SC.key] = rm; if (T() && T().remember) T().remember(sc.who, rm); }
      if (o.on) try { o.on(); } catch (e) { console.error(e); } if (!SC) return;
      goTo(o.to || o.next || (o.end ? null : n.to)); };
    const show = () => {
      const n = SC.node, say = Array.isArray(n.say) ? n.say : n.say ? [n.say] : [], who = n.speaker || (n.speaker === '' ? '' : sc.who || ''), place = sc.where && !Castle.areas[sc.where] && !TOWN[sc.where] ? sc.where : '', aside = /Ambrose/.test(who) && sc.who !== who || n.aside, last = SC.i >= say.length - 1, ops = n.options || [], text = String(say[SC.i] || '');
      const fig = n.speaker || n.at ? figOf(n.at || who) : null, bub = !plain && n.mode !== 'panel' && !!fig && !!text && near(fig) && (n.mode === 'bubble' || (text.length <= BUB_MAX && !/["“”]/.test(text)));
      const next = () => { if (!last) { snd('click'); SC.i++; show(); } else if (!ops.length) { snd('click'); goTo(n.to || n.next); } };
      clearTimeout(SC.timer); SC.timer = 0; if (!flow.has(n)) planRun(n);
      const auto = !plain && !!(flow.get(n) || [])[SC.i] && !(last && ops.length) && text.length <= BUB_MAX && window.SCENE_PACE !== 0, me = SC, at = SC.i;
      if (auto) SC.timer = setTimeout(() => { if (SC === me && SC.node === n && SC.i === at) { SC.timer = 0; next(); } }, (1700 + text.length * 55) * (window.SCENE_PACE || 1));
      SC.t0 = performance.now(); SC.tap = next; SC.mark = bub ? null : n.speaker ? figOf(who) : null; host.innerHTML = '';
      if (bub) { bubble(fig, n.name || (fig === api().K() ? '' : who), text, { loud: n.loud }); host.onclick = next; if (auto) bubEl.querySelector('.bmore').innerHTML = '&#8230;';
        if (last && ops.length) { host.className = 'on pick'; tapEl.className = ''; for (const o of ops) addOp(o, n); } else { host.className = 'gone'; tapEl.className = 'on'; }
        return; }
      hideBub(); if (n.speaker && SC.mark) faceTo(SC.mark);
      host.className = 'on' + (aside ? ' aside' : '') + (KING.test(who) ? ' self' : '') + (!plain && text.length < 150 && !(last && ops.length) ? ' strip' : '');
      if (!who) host.className += ' tell'; if (who || place) host.appendChild(el('div', 'swho', esc(who) + (place && SC.key === (sc.start || 'start') && SC.i === 0 ? ' <i>' + esc(place) + '</i>' : '')));
      host.appendChild(el('div', 'ssay', esc(text)));
      if (!last) { host.appendChild(el('div', 'smore', auto ? '&#8230;' : '&#9662; tap')); host.onclick = () => { snd('click'); SC.i++; show(); }; tapEl.className = plain ? '' : 'on'; return; }
      host.onclick = null; tapEl.className = '';
      if (!ops.length) { if (plain) { const b = el('button', 'sop go', n.to || n.next ? 'Go on' : 'So.'); b.onclick = e => { e.stopPropagation(); snd('click'); goTo(n.to || n.next); }; host.appendChild(b); } else { host.appendChild(el('div', 'smore', auto ? '&#8230;' : '&#9662; tap')); host.onclick = () => { snd('click'); goTo(n.to || n.next); }; tapEl.className = 'on'; } return; }
      for (const o of ops) addOp(o, n);
    };
    const addOp = (o, n) => { const b = el('button', 'sop', esc(o.t) + (o.mission ? '<small>you will see to it yourself</small>' : '') + (o.note ? '<small>' + esc(o.note) + '</small>' : '')); b.onclick = e => { e.stopPropagation(); if (e.isTrusted && performance.now() - SC.t0 < 220) return; choose(o, n); }; host.appendChild(b); };
    SC.node = nodes[SC.key] || nodes[Object.keys(nodes)[0]]; if (SC.node.on) try { SC.node.on(); } catch (e) { console.error(e); } if (SC) show(); return true;
  }
  // a short exchange written as a list: GameUI.lines(id, [[who, text | [texts], { options, on, mode, loud, at }], ...], done)
  function lines(id, list, done, head) { const nodes = {}; list.forEach((q, i) => { nodes[i ? 'l' + i : 'start'] = Object.assign({ speaker: q[0] || '', say: q[1], to: i + 1 < list.length ? 'l' + (i + 1) : undefined }, q[2] || {}); }); return scene(id, done, Object.assign({ who: (list[0] && list[0][0]) || '', nodes }, head || {})); }
  // scenes that wait for the king somewhere: GameData.SCENE_AT = [{ id, day, from, to, area, person, x, y, z, when(S) }]
  const sceneLive = q => { const s = S(), h = Game.hour(); if (PH()) return !!(D.SCENES && D.SCENES[q.id]) && !sceneSeen(q.id) && PH().live(q.id);      // under the railroad a waiting scene is an offer in a free hour, not a marker
    return D.SCENES && D.SCENES[q.id] && !sceneSeen(q.id) && (q.day === undefined || q.day === s.day) && h >= (q.from || 0) && h < (q.to || 24) && (!q.when || q.when(s)); };
  const scenesDue = () => (D.SCENE_AT || []).filter(sceneLive).concat(all('scenes')).reduce((a, b) => a.concat(b), []);
  const sceneFor = m => scenesDue().find(q => q.person && q.person === (m.canon || m.p.name) && (!q.area || q.area === api().cur().id)) || null;

  /* ---------------- the strip ---------------- */
  // what now: { t: the line, to: a place the guide arrow can lead to }.  The Chamberlain answers first (hook 'whatnow').
  function now() {
    const s = S(), h = Game.hour(), t = s.today, g = run('whatnow'); if (g) return g;
    if (battleDue()) return { t: 'The enemy is at the walls · arm at the bailey gate', to: 'gate' };
    if (!t.court && h < 13) return { t: 'Court awaits · throne room, west range, upper floor', to: 'throne' };
    if (t.court && !t.box) return { t: 'The red box wants signing · tap RED BOX', act: redBox };
    if (h < 10.5 && t.meals === 0) return { t: 'Breakfast is laid · great hall', to: 'table' };
    if (h >= 17.5 && h < 21 && t.meals < 3) return { t: 'The great dinner · great hall', to: 'table' };
    if (h >= 21) return { t: 'To bed · royal apartments, top of the north range', to: 'bed' };
    const ev = run('now'); if (ev) return typeof ev === 'string' ? { t: ev } : ev;
    return { t: 'The day is yours' };
  }
  const battleDue = () => { const s = S(), n = Game.battleNo(); return (s.flags.battle_due || s.day % 7 === 0) && s.day >= 7 && !s.flags['battle' + n] && s.today.court; };
  let nowCur = null;
  function hud() {
    const s = S(), n = s.needs;
    const ph = PH(); $('hday').textContent = ph ? 'Day ' + s.day + ' · ' + ph.name(ph.cur()) + (ph.cur() === 'ride' ? '' : ' · ' + Game.clock()) : 'Day ' + s.day + ' · ' + Game.weekday() + ' · ' + Game.clock();
    for (const k of ['hunger', 'rest', 'clean', 'spirits']) { const b = $('n_' + k); b.style.width = Math.round(n[k]) + '%'; b.parentNode.className = 'nbar' + (n[k] < 25 ? ' low' : ''); }
    $('happ').textContent = Game.approval; $('hlvl').textContent = s.level + (s.points ? '+' : ''); if (n.hunger < 25) tip('lowfood'); if (n.clean < 25) tip('lowclean');
    nowCur = now(); const hn = $('hnow'), txt = (nowCur.to || nowCur.act ? '▸ ' : '') + nowCur.t; if (hn.textContent !== txt) hn.textContent = txt; hn.className = nowCur.to || nowCur.act ? 'go' : '';
    $('bbox').style.display = !ph && s.today.court && !s.today.box ? '' : 'none';
    const a = A(); if (a) a.hud();
  }
  const stance = v => v <= -60 ? 'hostile' : v <= -20 ? 'cold' : v < 20 ? 'wary' : v < 60 ? 'cordial' : 'allied';
  const word = v => v >= 80 ? 'devoted' : v >= 62 ? 'content' : v >= 42 ? 'watchful' : v >= 25 ? 'restless' : 'near revolt';
  function sheet() {
    const s = S(), e = s.est, m = Game.manner();
    card({ kicker: 'Day ' + s.day + ' · ' + Game.weekday(), title: 'Edric III' + (m ? ', ' + m : '') + ' · the realm',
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
      options: Object.keys(Game.SKILLS).map(k => ({ t: Game.SKILLS[k][0] + '  ' + '◆'.repeat(s.skills[k]) + '◇'.repeat(5 - s.skills[k]), note: Game.SKILLS[k][1], off: s.points < 1 || s.skills[k] >= 5, on: () => { Game.spend(k); snd('level'); skills(); } })).concat([{ t: 'Done' }]) });
  }

  /* ---------------- court ---------------- */
  let docket = [], di = 0;
  function buildDocket() {
    const s = S(), ids = [], has = k => ids.some(q => q && q.scene === k), ok = id => D.C[id] && ids.indexOf(id) < 0 && (!D.C[id].when || D.C[id].when(s));
    const put = (it, max, again) => { const sc = sceneId(it); if (sc && PH() && (D.SCENE_AT || []).some(q => q.id === sc)) return;      // a scene that belongs somewhere else is not heard at the throne
      if (sc) { if (!sceneSeen(sc) && !has(sc) && ids.length < max + 1) ids.push({ scene: sc }); } else if (ok(it) && (again || !s.seen[it]) && ids.length < max) ids.push(it); };
    if (PH() && !window.COURT_LONG) {
      // Under the railroad a sitting is four matters (docs/DESIGN.md 21).  The day's written matters come first, in their order,
      // and are never cut (two days of the month have five); any seat left of the four goes to what is due from earlier
      // rulings, oldest first.  What is due and finds no seat waits in the queue as it always did.  A battle morning has the
      // muster and nothing else.  No case's text or effects change: only how many are called.
      const CAP = 4, today = D.DAYS[s.day] || [], battle = s.day % 7 === 0 && s.day <= 28;
      for (const it of today) put(it, 99);
      if (!battle) for (const id of Game.due()) put(id, CAP, true);
      if (!battle || !ids.length) for (const id of D.FILL) if (ids.length < 3 && ok(id) && !s.seen[id]) ids.push(id);
      return ids;
    }
    for (const id of Game.due()) put(id, 7, true);
    for (const it of D.DAYS[s.day] || []) put(it, 7);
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
    if (h >= 13 && !PH()) return toast('Lord Aldous Finch', 'Chancellor', 'It is past noon, Your Grace. The petitioners have gone home to be aggrieved in comfort.');
    docket = buildDocket(); di = 0;
    if (window.Court && Court.sit && Court.sit({ docket, seat, rise: riseCourt })) return;      // staged in the hall (game_court.js); the cards below are the fallback
    seat(true); if (window.Snd) { Snd.music('court'); } tip('court');
    const n = docket.length;
    card({ kicker: 'The throne room · ' + Game.clock(), title: 'The court is in session',
      body: ['Rowan Tuck strikes the floor three times with his staff. The hall settles.', n ? 'Lord Finch has <b>' + n + '</b> matter' + (n > 1 ? 's' : '') + ' on the roll this morning.' : 'The roll is empty. Lord Finch looks faintly ashamed of it.',
        s.needs.hunger < 25 ? '<i>You have not eaten. Patience will be hard to find this morning.</i>' : '', s.needs.rest < 25 ? '<i>You are tired. Not all of the advice is reaching you.</i>' : ''],
      sound: 'thump', options: [{ t: n ? 'Call the first' : 'Rise', on: nextCase }] });
  }
  function nextCase() {
    if (di >= docket.length) return riseCourt();
    if (typeof docket[di] === 'object') { const id = docket[di].scene; di++; return scene(id, nextCase); }      // a scene set down on the roll
    const c = D.C[docket[di]], s = S(), hungry = s.needs.hunger < 25, tired = s.needs.rest < 25;
    const adv = tired ? (c.advice || []).slice(0, 1) : c.advice; if (di === 1) tip('advice');
    card({ kicker: 'Matter ' + (di + 1) + ' of ' + docket.length + ' · Rowan Tuck announces', title: c.who, body: c.text.map(esc), advice: adv,
      options: c.options.map(o => ({ t: o.t, off: hungry && (o.tone === 'kind') && c.options.length > 2, note: hungry && o.tone === 'kind' && c.options.length > 2 ? 'too hungry to be patient' : (o.mission ? 'opens a mission' : ''), on: () => {
        const moved = Game.choose(o); Game.take(c.id); di++; react('ruling', { id: c.id, tone: o.tone, option: o.t });
        card({ kicker: 'The king has spoken', title: o.t, body: [esc(o.out || '')], moved, options: [{ t: di < docket.length ? 'Call the next' : 'Rise', on: nextCase }] });
      } })) });
  }
  function riseCourt() {
    const s = S(); s.today.court = true; Game.until(11 * 60); seat(false); Game.apply({ xp: 15 }); Game.save(); music(); if (s.open.length) tip('mission'); react('court', { cases: docket.length });
    if (run('rise', { cases: docket.length })) return;
    const body = ['The court rises at eleven. A page is waiting with the red box, for your hand.'], a = A();
    if (s.open.length) body.push('You have undertaken to settle in person: <b>' + s.open.map(missionName).join('; ') + '</b>. The horses can be at the bailey gate after noon.');
    card({ kicker: 'Day ' + s.day + ' · ' + Game.clock(), title: 'The court has risen', body, advice: a ? [a.lead('court')] : [], options: [{ t: 'Open the red box', on: redBox }, { t: 'Later' }] });
  }

  /* ---------------- the red box ---------------- */
  function redBox() {
    const s = S(); if (s.today.box || cardOpen) return; tip('box');
    const list = D.WRITS.filter(w => !s.seen['w:' + w.id]).slice(0, 3); let i = 0;
    const step = () => {
      if (i >= list.length) { s.today.box = true; Game.apply({ xp: 5 }); Game.save(); react('box', { writs: list.length }); const a = A(); return card({ kicker: 'The red box', title: 'Signed and sealed', body: ['The page shuts the box and runs. He has been told not to run. He runs.'], advice: a ? [a.lead('box')] : [] }); }
      const w = list[i], go = o => () => { s.seen['w:' + w.id] = s.day; const moved = Game.choose(o); i++; card({ kicker: 'Writ ' + i + ' of ' + list.length, title: o.t, body: [esc(o.out || '')], moved, options: [{ t: 'Next', on: step }] }); };
      card({ kicker: 'The red box · writ ' + (i + 1) + ' of ' + list.length, title: 'For the king\'s hand', body: [esc(w.text)], options: [{ t: w.yes.t, on: go(w.yes) }, { t: w.no.t, on: go(w.no) }] });
    };
    if (!list.length) { s.today.box = true; return toast('Wilf', 'page', 'Box is empty, Your Grace. Master Pike says that\'s a first.'); }
    step();
  }

  /* ---------------- living ---------------- */
  function table() {
    if (PH() && PH().cur() === 'breakfast' && PH().meal()) return;      // breakfast with the family at the high table (game_phase.js)
    const s = S(), h = Game.hour(), fed = (fx, mins, title, text, cost) => { const moved = Game.apply(Object.assign({ treasury: -(cost || 0) }, fx)); s.today.meals++; Game.pass(mins); Game.save(); react('meal', { title }); const a = A(); card({ kicker: 'The great hall · ' + Game.clock(), title, body: [text], moved, advice: a ? [a.lead('meal')] : [] }); };
    if (run('meal', { hour: h, table: 'high', fed })) return;
    if (h < 10.5) return fed({ hunger: 35 }, 25, 'Breakfast', 'Bread from the first baking, cold beef, small ale. The household eats at the lower tables and pretends not to watch what you take.');
    if (h >= 11 && h < 15.5) return fed({ hunger: 25 }, 20, 'The midday meal', 'Bread, hard cheese and an apple, brought by Wilf, who stays to see it eaten. He has orders.');
    if (h >= 17.5 && h < 21.5) { tip('dinner'); return card({ kicker: 'The great hall · ' + Game.clock(), title: 'The great dinner',
      body: ['The household is assembling by rank. Mistress Brask sends up the bill of fare with Tobin, who recites it at speed and from memory.', s.granary <= 4 ? '<i>"And Mistress Brask says to say the stores are thin, Your Grace, and she can\'t make swan out of barley."</i>' : ''],
      options: D.MENUS.map((m, i) => ({ t: m.t, note: m.cost ? m.cost + ' crowns' : 'from the stores', off: (i === 2 && s.granary <= 4) || s.treasury < m.cost, on: () => seating(m, fed) })).concat([{ t: 'Not yet' }]) }); }
    const moved = Game.apply({ hunger: 12 }); Game.pass(10);
    card({ kicker: 'The great hall · ' + Game.clock(), title: 'Between meals', body: ['The kitchen is between meals and says so. Tobin brings bread and a heel of cheese anyway, and a look from Mistress Brask goes with it.'], moved });
  }
  function seating(m, fed) {
    const s = S(), n = D.SEATS.length, ill = s.day === 2 || (s.flags.wren_fever && !s.flags.wren_well), four = [0, 1, 2, 3].map(i => D.SEATS[(s.day * 3 + i * 2 + (i > 1 ? 1 : 0)) % n]).filter((x, i, a) => a.indexOf(x) === i && !(ill && /Wren|Reed|Ottilie/.test(x.name)));
    card({ kicker: 'The high table', title: 'Who sits at your right hand?', body: ['The queen has the left. The other chair is yours to give, and the hall will notice who gets it.', ill ? '<i>The Princess Wren\'s place is laid and empty. Master Reed has not come down. Nobody mentions it, and the whole hall is listening for the stair.</i>' : ''],
      options: four.map(g => ({ t: g.name, on: () => {
        let gossip = ''; for (const [flag, text] of D.GOSSIP) if (s.flags[flag] && !s.seen['g:' + flag]) { s.seen['g:' + flag] = s.day; gossip = esc(text); break; }
        const fx = Object.assign({ xp: 5 }, m.fx); for (const k in g.fx) fx[k] = (fx[k] || 0) + g.fx[k];
        fed(fx, 75, 'Dinner is served', esc(m.out) + '</p><p class="cp"><b>' + esc(g.name) + '</b>, at your right: ' + esc(g.lines[s.day % g.lines.length]) + (gossip ? '</p><p class="cp">' + gossip : ''), m.cost);
      } })) });
  }
  function bath() {
    const s = S(); s.today.bath = true; s.needs.clean = 100; snd('splash'); const moved = Game.apply({ spirits: 5 }); Game.pass(45); Game.save(); react('bath'); const a = A();
    { const c = api(), K = c.K(), q = c.seatNear && c.seatNear(K.x, K.y, 4, 'bathe'); if (q && c.seat(K, Object.assign({}, q, { bare: true }))) { const t = setInterval(() => { if (!cardOpen) { clearInterval(t); if (K.seated && K.seated.spot.bare) c.rise(K); } }, 150); } }      // he gets into the tub, and out of it when the card is shut
    card({ kicker: 'The bath house · ' + Game.clock(), title: 'The king bathes', body: ['Greta Voss has the water hot: she says she "had a feeling", by which she means Alys sent word an hour ago. For three quarters of an hour nobody petitions you for anything.'], moved: [['Cleanliness', 1]].concat(moved), advice: a ? [a.lead('bath')] : [] });
  }
  function bed() {
    const s = S(), h = Game.hour();
    if (run('bedtime', { hour: h, sleep })) return;
    if (PH() ? !PH().sleeping() : h < 20) return card({ kicker: 'The royal bedchamber · ' + Game.clock(), title: 'Rest a while?', body: ['It is not night. But a king may lie down when he likes, and an hour\'s sleep is an hour\'s sleep.'],
      options: [{ t: 'Sleep an hour', on: () => { Game.pass(60); const moved = Game.apply({ rest: 25 }); card({ title: 'You sleep', body: ['Alys closes the shutters and stands in the door, daring the castle to knock.'], moved }); } }, { t: 'No' }] });
    card({ kicker: 'The royal bedchamber · ' + Game.clock(), title: 'End the day?', body: ['Alys has turned down the bed and banked the fire.'], advice: A() ? [A().lead('night')] : [], options: [{ t: 'To bed', on: sleep }, { t: 'Not yet' }] });
  }
  function sleep() {
    try { if (typeof Life !== 'undefined' && Life.toBed) Life.toBed(); } catch (e) { }      // into the nightshirt and into the bed
    const s = S(), d = s.day, a0 = Game.approval, notes = Game.endDay(), a1 = Game.approval; react('sleep', { day: d });
    const body = ['The castle goes quiet floor by floor: kitchens, hall, the staff range, the watch calling the hour on the wall.'].concat(notes.map(esc));
    body.push('Approval ' + a1 + (a1 !== a0 ? ' (' + (a1 > a0 ? '+' : '') + (a1 - a0) + ' overnight)' : '') + ' · Treasury ' + Math.round(s.treasury) + ' · Granary ' + s.granary + ' weeks');
    if (D.TOMORROW && D.TOMORROW[d]) body.push('<i>' + esc(D.TOMORROW[d]) + '</i>');
    card({ kicker: 'Day ' + d + ' is done', title: 'The king sleeps', body, options: [{ t: 'Morning', on: morning }] });
  }
  // the king wakes.  Alys Fenn wakes him (hook 'wake' replaces this card); the Chamberlain's morning word follows at the chamber door.
  function morning() {
    const s = S(), a = A(); if (a) a.dawn();
    if (run('wake', { day: s.day })) return;
    const first = s.day === 1 && s.min <= Game.DAY0 + 1;
    card({ kicker: 'Harrow Keep · day ' + s.day + ' · ' + Game.weekday(), title: 'Six o\'clock',
      body: first ? ['Shutters. Light. A fire already lit, and a woman with a basin who has plainly been awake for an hour.', '"Six o\'clock, Your Grace, and a fair one. Your clothes are on the chest. I put out the plain belt, since you never wear the other."', 'Six months a king, and you still wake like a soldier: all at once, and reaching for a sword that <b>Alys Fenn</b> has long since hung on the wall.']
        : ['Alys Fenn opens the shutters. "Six o\'clock, Your Grace' + (s.flags.battle_due ? '. There were horns before light."' : ', and ' + pick(['a fair one', 'a grey one', 'raining, in a small way', 'cold enough to notice']) + '."'), s.needs.clean < 40 ? '"The bath house says the water is hot whenever you are, Your Grace. They were very particular I should mention it."' : ''],
      advice: [a ? a.atDoor() : null], options: [{ t: 'Rise' }] });
  }
  function mapTable() {
    S().seen.gMap = 1; const s = S(), n = s.nb, line = (k, name, who) => '<b>' + name + '</b> (' + who + '): ' + stance(n[k]);
    card({ kicker: 'The council chamber', title: 'The map table',
      body: ['Harrowmark is painted in red and gold in the middle, smaller than you remember it.', line('drossen', 'Drossen', 'King Osric Vane'), line('aurenne', 'Aurenne', 'Queen Maud'), line('saltmere', 'Saltmere', 'Duchess Ilse'), line('skarn', 'The Skarn clans', 'Thane Brannoc'),
        '<i>Letters, gifts and envoys are not yet playable from the table. For now it reports where your decisions at court have left each neighbour.</i>'] });
  }
  const MISSION = { 'orchard-boar': 'Pigs in the orchard at Appleby', 'wool-road': 'The Wool Road', 'wolves': 'Wolves at the Drovers\' Rest', 'tax-chest': 'The Tax Chest', 'wrens-fever': 'Feverwort for the princess' };
  const missionName = id => MISSION[id] || id.replace(/-/g, ' ');
  function training() {
    const s = S(); s.seen.gTrain = 1; if (run('train')) return; tip('train');
    card({ kicker: 'The barracks · training room', title: 'Ser Bryn Oakes',
      body: ['"You\'ve ' + s.learned.length + ' of the twelve, Your Grace: ' + esc(s.learned.join(', ')) + '. The rest want teaching, and I\'d sooner you learned them here than in front of Drossen."', '<a class="clink" href="adventure.html#training">Go to the training yard</a>', '<i>Lessons run on the adventure page for now; a weapon learned there is remembered here when both pages are opened from the same place.</i>'] });
  }
  function gate() {
    const s = S(), body = [], n = Game.battleNo(), a = A();
    if (s.day === 1 && s.open.length === 1 && !battleDue()) { const id = s.open[0]; return card({ kicker: 'The bailey gate', title: 'Dunstan has the horses', body: ['Two horses, saddled. Ser Bryn is already up on his, looking at the sky as if it owed him money.', '<b>' + esc(missionName(id)) + '.</b> Home before supper.'], options: [{ t: 'Ride out', on: () => { location.href = 'adventure.html#' + Game.missionPage(id); } }, { t: 'Not yet', quiet: true }] }); }      // the first day: one ride, one button
    if (PH()) { const g = PH().gate(); if (g) return card(g); }      // the railroad: one ride, one button
    if (battleDue()) body.push('<b>The enemy is in the field.</b> The Host is drawn up and waiting for its king. <a class="clink" href="war.html#' + n + '">Take the field</a>');
    const why = id => { const w = D.MISSION_WHY && D.MISSION_WHY[id]; return w && w.why ? '<br><i>' + esc(w.why) + '</i>' : ''; }, ops = [];
    if (battleDue()) ops.push({ t: '⚔ Take the field', note: 'the Host is waiting for its king', on: () => { location.href = 'war.html#' + n; } });
    for (const id of s.open) ops.push({ t: 'Ride out: ' + missionName(id), note: 'you go yourself · it takes the afternoon', on: () => { location.href = 'adventure.html#' + Game.missionPage(id); } });
    for (const id of s.open) { body.push('<b>' + esc(missionName(id)) + '</b>, as you undertook · <a class="clink" href="adventure.html#' + Game.missionPage(id) + '">Ride out</a>' + why(id));
      const told = run('rideTold', id); if (told) ops.push({ t: 'Have the ride told: ' + missionName(id), note: 'the afternoon passes; no fighting', on: told }); }
    body.push('Ser Bryn keeps a list of everything in the kingdom that wants a sword taken to it. There is something new on it most days. <a class="clink" href="adventure.html">See what is asked</a>');
    body.push('<i>A ride takes the afternoon. You will come home tired and filthy, and better at it.</i>');
    card({ kicker: 'The bailey gate', title: 'Dunstan has the horses', body, advice: a ? [a.lead('ride')] : [], options: ops.concat([{ t: ops.length ? 'Not yet' : 'Close', quiet: !!ops.length }]) });
  }

  /* ---------------- places ---------------- */
  // id and name are how the Chamberlain refers to a place ("take me to…"); why is his line of what it is for
  const SPOTS = [
    { id: 'throne', name: 'The throne', where: 'throne room, west range, upper floor', why: 'Court sits every morning until one. It is where the kingdom brings you its quarrels, and where they come back.', a: 'W1', x: 9.5, y: 19.8, z: 3.6, r: 1.5, label: () => PH() ? PH().spotLabel('throne') : S().today.court ? null : 'Hold court', go: court },
    { id: 'table', name: 'The high table', where: 'great hall, west range, ground floor', why: 'Breakfast until half past ten, a bite at midday, and the great dinner from half past five. A fed king is a patient one.', a: 'W0', x: 7.0, y: 21.8, z: 0.2, r: 1.6, label: () => { if (PH()) return PH().spotLabel('table'); const h = Game.hour(); return h < 10.5 ? 'Breakfast' : h >= 17.5 && h < 21.5 ? 'The great dinner' : h >= 11 && h < 15.5 ? 'Midday meal' : 'Ask for food'; }, go: table },
    { id: 'bath', name: 'The bath', where: 'bath house, garden terrace', why: 'Greta keeps the water hot. A bath every day or two, and always after a ride: the court notices before you do.', a: 'RC0', x: 23.6, y: 51.6, z: 0, r: 1.6, label: () => 'Bathe', go: bath },
    { id: 'bed', name: 'Your bed', where: 'royal apartments, top of the north range', why: 'In bed by ten and tomorrow starts whole. An hour\'s rest in the day is no sin either.', a: 'N2', x: 22.3, y: 7.3, z: 6.4, r: 1.6, label: () => PH() ? PH().spotLabel('bed') : Game.hour() >= 20 ? 'To bed' : 'Rest', go: bed },
    { id: 'map', name: 'The map table', where: 'council chamber, north range, first floor', why: 'The neighbours, and what they think of us today. One letter, gift or envoy a day.', a: 'N1', x: 21.2, y: 10.9, z: 3.4, r: 1.6, label: () => 'The map table', go: () => { tip('map'); (run('mapTable') === null && !ext.mapTable && !(HOOKS.mapTable || []).length) && mapTable(); } },
    { id: 'train', name: 'The training room', where: 'barracks, lower bailey', why: 'Ser Bryn teaches one weapon a lesson. Only what you have learned may be carried on a ride or into battle.', a: 'BK0', x: 68.5, y: 20.2, z: 0, r: 1.6, label: () => 'Training', go: training },
    { id: 'gate', name: 'The bailey gate', where: 'lower bailey, by the court gate', why: 'Where the horses wait. Rides you promised at court, Ser Bryn\'s list, and on a battle day, the Host.', a: 'bailey', x: 52, y: 29.5, z: 0, r: 1.8, label: () => PH() ? PH().spotLabel('gate') : battleDue() ? 'To battle' : S().today.court || Game.hour() >= 11 || S().open.length ? 'Ride out' : null, go: gate },
  ];
  function useSpot(sp) {
    if (typeof sp === 'string') sp = SPOTS.find(q => q.id === sp); if (!sp) return;
    const K = api().K(), n = api().nearest(sp.x, sp.y, sp.z, 2.5) || [sp.x, sp.y, sp.z];
    if (Math.hypot(K.x - n[0], K.y - n[1]) < sp.r && Math.abs(K.z - n[2]) < 1) { pending = null; goSpot(sp); }
    else if (api().walkTo(n[0], n[1], n[2])) pending = { sp, n };
  }
  const goSpot = sp => { for (const f of HOOKS.used || []) f(sp); sp.go(); };
  function spots(area) {
    area = area || (api() && api().cur()); if (!area) return SPOTS;
    const host = $('spots'); host.innerHTML = ''; spotEls = [];
    for (const sp of SPOTS) if (sp.a === area.id) { const d = el('div', 'slabel'); d.onclick = e => { e.stopPropagation(); if (!cardOpen && !sceneOn) useSpot(sp); }; host.appendChild(d); spotEls.push([sp, d]); }
    return SPOTS;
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
  const taps = {};
  // what a line of dialogue may want to know about the moment
  function ctx(m) {
    const s = S(), a = A(), name = m && (m.canon || m.p.name), w = []; if (a && a.withKing()) w.push('ambrose'); if (a && a.knights()) w.push('knights');
    return { hour: Game.hour(), day: s.day, area: api().cur().id, activity: m ? m.job || '' : '', with: w, times: name ? taps[name] || 0 : 0, approval: Game.approval, tier: Game.tier, town: inTown(), asleep: !!(m && m.p.lie) };
  }
  function tapPerson(m) {
    if (cardOpen || sceneOn) return true; const K = api().K(), name = m.canon || m.p.name, a = A();
    if (a && a.isHim(m)) { a.tapped(m); return true; }
    const sc = sceneFor(m);
    if (inTown() && !sc) return false;
    if (Math.hypot(K.x - m.x, K.y - m.y) > 5) return false;
    if (sc) { scene(sc.id); return true; }
    if (run('tapPerson', m)) return true;
    const info = (m.rost && typeof GameStaff !== 'undefined' && GameStaff.tap(m)) || {}; if (info.done) return true;
    const c = ctx(m), t = T(); let line = info.line, verbs = [];
    if (!line && t && t.line) try { line = t.line(name, c); } catch (e) { console.error(e); }
    if (!line) { const lines = D.WHO[name], pool = (D.SAY[m.p.role] || D.SAY.villager)[Game.tier]; line = lines && Math.random() < 0.8 ? pick(lines) : pick(pool); }
    if (!info.asleep) {
      if (t && t.tree) { let tr = null; try { tr = t.tree(name, c); } catch (e) { console.error(e); } if (tr) verbs.push({ t: 'Talk', on: () => scene(null, null, tr.nodes ? Object.assign({ who: name }, tr) : { who: name, nodes: { start: Object.assign({ speaker: name }, tr) } }) }); }
      if (t && t.verbs) try { for (const v of t.verbs(name, c) || []) verbs.push(typeof v === 'string' ? { t: v, on: () => t.act && t.act(name, v, c) } : v); } catch (e) { console.error(e); }
      for (const vs of all('verbs', m, c)) for (const v of [].concat(vs)) verbs.push(v);
    }
    taps[name] = (taps[name] || 0) + 1; if (!m.path && !m.p.sit && !m.p.lie && !m.fixed) { const d = Math.hypot(K.x - m.x, K.y - m.y) || 1; m.p.fx = (K.x - m.x) / d; m.p.fy = (K.y - m.y) / d; }
    speak(m, { name, sub: info.sub || m.job, line, verbs }); for (const f of HOOKS.met || []) f(name, m); react('spoke', { name });
    return true;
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
    if (pending) { const K = api().K(), p = pending; if (Math.hypot(K.x - p.n[0], K.y - p.n[1]) < 0.5) { pending = null; goSpot(p.sp); } else if (!K.path && !K.hold) pending = null; if (K.hold) pending = null; }
    if (PR) { const K = api().K(), a = PR.anchor; PR.t -= dt; if (PR.t <= 0 || Math.hypot(K.x - PR.kx, K.y - PR.ky) > 3.2 || Math.hypot(K.x - a.x, K.y - a.y) > 7 || a.off) closePrompt(); }
    if (!cardOpen && Game.tod() !== api().tod() && !api().busy()) api().setTod(Game.tod());
    if (!cardOpen && !sceneOn && S().min >= 23.6 * 60) card({ kicker: Game.clock(), title: 'Enough', body: ['You have fallen asleep on your feet. Alys and two of the watch convey the Crown to bed with great tact.'], options: [{ t: 'Sleep', on: sleep }] });
  });
  Castle.on('draw', () => {
    for (const [sp, d] of spotEls) { const t = sp.label(); if (!t) { d.style.display = 'none'; continue; } if (d.textContent !== t) d.textContent = t; d.style.display = ''; const p = api().toScreen(sp.x, sp.y, sp.z + 1.9); d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; }
    if (PR) placePrompt(); if (BUB) placeBub();
    if (SC) { const mk = $('scmark'), m = SC.mark; if (m && !m.off) { const p = api().toScreen(m.x, m.y, m.z + (m.p.child ? 1.5 : 1.95)); mk.style.display = 'block'; mk.style.left = p[0] + 'px'; mk.style.top = p[1] + 'px'; } else mk.style.display = 'none'; }
  });
  const inTown = () => !!(api().cur() && TOWN[api().cur().id]);
  Castle.on('enter', area => { snd('door'); music(); closePrompt(); if (TOWN[area.id]) { S().seen.gTown = 1; tip('town'); } if (!TOWN[area.id]) christen(area); spots(area); pending = null; for (const f of HOOKS.enter || []) f(area); hud(); });
  // leaving by the east gate: who is coming?  (docs/DESIGN.md 4.9 and 18)
  let gateOk = false;
  Castle.on('portal', p => {
    if (cardOpen || sceneOn) return true; if (run('portal', p)) return true;
    if (p.to !== 'market' || inTown()) return false; if (gateOk) { gateOk = false; return false; }
    const a = A(), cur = a ? a.knights() : 0, amb = a && a.withKing();
    const go = n => () => { const s = S(); if (a) a.setKnights(n, true); s.escort = n; if (typeof Townfolk !== 'undefined') Townfolk.drawEscort = true; if (!n && s.seen.aloneDay !== s.day) { s.seen.aloneDay = s.day; Game.apply({ commons: 1, nobles: -0.5 }); } gateOk = true; react('town', { knights: n, ambrose: !!amb }); tip(n ? 'escort' : 'town'); };
    const opt = (n, t, note) => ({ t: t + (n === cur ? ' (as you are)' : ''), note, on: go(n) });
    card({ kicker: 'The east gate · ' + Game.clock(), title: 'Into Underwall',
      body: ['The serjeant of the gate would like to know how many are going down, so that he knows how many to expect back.', amb ? '<i>Ambrose comes as he is: a round man with a ledger. Nobody in Underwall ever minded a clerk.</i>' : ''],
      advice: a ? [a.lead('towngate')] : [['', 'Alone, people speak more freely and like you better for it; it is also how kings get cabbages thrown at them. With knights, everyone is polite and nobody tells you anything.']],
      options: [opt(0, 'No knights', 'the town warms to it'), opt(2, 'With Ser Bryn and Ser Isolde'), opt(4, 'With all four knights', 'the nobles approve'), { t: 'Stay in the castle' }] });
    return true;
  });
  Castle.on('tapPerson', tapPerson);

  Game.on('level', () => { snd('level'); toast('Edric III', 'level ' + S().level, 'You have grown into the crown a little. A skill point is yours to spend.'); tip('level'); });
  function start() {
    $('hud').onclick = () => { if (!cardOpen && !sceneOn) sheet(); };
    $('hnow').onclick = e => { if (cardOpen || sceneOn || !nowCur || !(nowCur.to || nowCur.act)) return; e.stopPropagation(); snd('click'); if (nowCur.act) nowCur.act(); else if (A()) A().guide(nowCur.to, { lead: true }); };
    $('bbox').onclick = e => { e.stopPropagation(); if (!cardOpen && !sceneOn) redBox(); };
    $('view').addEventListener('pointerup', () => { tapAt = performance.now(); }, true);
    $('view').addEventListener('pointerdown', () => { if (PR && !PR.d.querySelector('.wverb')) closePrompt(); });
    const s = S(), isNew = s.day === 1 && s.min <= Game.DAY0 + 1 && !s.today.court;
    // scenes that wait somewhere are places like any other, for as long as they wait
    for (const q of D.SCENE_AT || []) { if (q.person && q.x === undefined) continue; const pos = () => { const a = Castle.areas[q.area], sp = (a && a.spawn) || [0, 0, 0]; return [q.x === undefined ? sp[0] : q.x, q.y === undefined ? sp[1] : q.y, q.z === undefined ? sp[2] || 0 : q.z]; };
      SPOTS.push({ id: 'sc:' + q.id, name: q.label || (D.SCENES[q.id] || {}).who || q.id, a: q.area, get x() { return pos()[0]; }, get y() { return pos()[1]; }, get z() { return pos()[2]; }, r: 2, label: () => sceneLive(q) ? q.label || ((D.SCENES[q.id] || {}).who || 'A word') : null, go: () => scene(q.id) }); }
    if (isNew || !Castle.areas[(location.hash || '').slice(1)]) { Castle.start = ['N2', null]; let once = true; Castle.on('enter', a => { if (once && a.id === 'N2') { once = false; const K = api().K(), n = api().nearest(22.3, 7.3, 6.4, 2); if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } } }); }
    Castle.go(); hud();
    // the title screen (skipped when coming back from a ride or a battle: those links carry a #area)
    // (castle.js writes the area into the address as he walks, so a plain reload also carries a #area: a reload always shows the title)
    let reloaded = false; try { const nv = performance.getEntriesByType('navigation')[0]; reloaded = !!nv && nv.type === 'reload'; } catch (e) { }
    const Ti = $('titlescreen'), back = !!Castle.areas[(location.hash || '').slice(1)] && !isNew && !reloaded;
    const begin = fresh => { Ti.classList.remove('on'); snd('thump'); if (fresh && !isNew) { Game.reset(); location.hash = ''; location.reload(); return; } Castle.paused = false; music(); if (isNew) morning(); else if (A()) A().resume(false); };
    if (back || !Ti) { if (Ti) Ti.classList.remove('on'); music(); if (A()) A().resume(true); return; }
    Castle.paused = true; if (window.Snd) Snd.music('title');
    $('tsub').textContent = isNew ? 'A king simulator in thirty-one days' : 'Day ' + s.day + ' · ' + Game.weekday() + ' · level ' + s.level;
    $('tgo').textContent = isNew ? 'Begin your reign' : 'Continue'; $('tgo').onclick = () => begin(false);
    // "Start a fresh file": always on the title screen. It wipes everything the game keeps in the browser (the reign, lessons learned, a
    // drill in hand; the sound setting stays) and loads the page anew at an address the browser has not cached, so a stale copy cannot come back.
    const freshFile = () => { try { for (const k of Object.keys(localStorage)) if (/^(soldierking\.|harrowmark\.)/.test(k) && k !== 'soldierking.mute') localStorage.removeItem(k); } catch (e) { } try { Game.reset(); } catch (e) { }
      try { for (const k of Object.keys(localStorage)) if (/^harrowmark\./.test(k)) localStorage.removeItem(k); } catch (e) { }
      const u = location.href.replace(/[?#].*$/, '') + '?fresh=' + Date.now(); try { location.replace(u); } catch (e) { try { location.reload(); } catch (e2) { } } };
    $('tnew').textContent = 'Start a fresh file'; $('tnew').onclick = () => { if ($('tnew').dataset.sure) { $('tnew').textContent = 'Starting afresh…'; freshFile(); } else { $('tnew').dataset.sure = 1; $('tnew').textContent = isNew ? 'Reload everything from new? Tap again' : 'Erase the saved reign? Tap again'; } };
    $('tsnd').textContent = window.Snd && Snd.muted ? 'Sound: off' : 'Sound: on'; $('tsnd').onclick = () => { if (window.Snd) { Snd.toggle(); $('tsnd').textContent = Snd.muted ? 'Sound: off' : 'Sound: on'; } };
  }
  const G_ = { start, card, toast, close, ext, hook, run, all, esc, hud, tip, snd, react, prompt, closePrompt, speak, scene, scenesDue, sceneFor, sceneSeen, sceneId, now, battleDue, redBox, sheet, skills, mapTable: () => { const r = run('mapTable'); if (r === null && !ext.mapTable && !(HOOKS.mapTable || []).length) mapTable(); }, spots, useSpot, SPOTS, ctx, missionName, music, morning, sleep, buildDocket,
    isOpen: () => cardOpen || sceneOn || courtOn(), inScene: () => sceneOn, speaking: () => !!PR, sceneNow: () => SC ? SC.id : null, sceneAuto: () => !!(SC && SC.timer), sceneN: () => sceneCount, addSpot: sp => { SPOTS.push(sp); if (api() && api().cur()) spots(api().cur()); }, isTown: id => !!TOWN[id], lines, figOf, plainScenes: false, bubbleOn: () => !!BUB, bubbleAt: () => BUB ? api().toScreen(BUB.m.x, BUB.m.y, BUB.m.z + 0.9) : null };
  return G_;
})();
