/* talk_wire.js: joins two things the dialogue layer offers to the rest of the game.
 *   1. Talk.ambient: now and then somebody near the king says a short thing to nobody in particular (a bubble over the head).
 *   2. Talk.threads: the Chamberlain's ledger lists who has something new to tell the king today, and where they are.
 * Loaded last; does nothing when Talk, Castle or GameUI is missing. */
(function () {
  if (typeof Castle === 'undefined' || !window.Talk || typeof GameUI === 'undefined') return;
  const api = () => Castle.api;
  const el = document.createElement('div'); el.id = 'ambline';      // (hidden while a scene is on: game_ui.js, body.inscene)
  el.style.cssText = 'position:fixed;z-index:3;transform:translate(-50%,-100%);max-width:190px;background:#fff8e6;color:#2a1c10;border:2px solid #1b1520;box-shadow:0 2px 0 #0b090e;padding:3px 6px;font:11px/1.3 monospace;pointer-events:none;display:none;opacity:.94';
  document.body.appendChild(el);
  let gap = 7, cur = null;
  const hide = () => { cur = null; el.style.display = 'none'; };
  const place = id => ({ market: 'market', smithrow: 'smithy', smithy: 'smithy', quay: 'quay', church: 'church', hallows: 'church', green: 'green', boar: 'tavern', packhorse: 'tavern' })[id];
  Castle.on('update', dt => {
    const A = api(); if (!A || !A.cur()) return;
    const mo = document.getElementById('moment'), busy = GameUI.isOpen() || (mo && mo.style.display !== 'none');
    if (cur) { cur.t -= dt; if (cur.t <= 0 || busy || cur.m.off || A.staff().indexOf(cur.m) < 0) hide(); return; }
    if (busy) return; gap -= dt; if (gap > 0) return; gap = 5;
    if (!Talk.ambient) return; const K = A.K(), id = A.cur().id;
    const near = A.staff().filter(m => !m.off && (m.cit || m.canon) && Math.abs(m.z - K.z) < 1.5 && Math.hypot(m.x - K.x, m.y - K.y) < 7.5);
    if (!near.length) return; const m = near[Math.floor(Math.random() * near.length)];
    let t = null; try { const ctx = Object.assign({}, GameUI.ctx ? GameUI.ctx(m) : {}, { asleep: !!(m.p && m.p.lie) }); const pl = place(id); if (pl) ctx.place = pl; t = Talk.ambient(m.cit || m.canon, ctx); } catch (e) { console.error(e); }
    if (!t) return; cur = { m, t: 2.4 + t.length * 0.05 }; el.textContent = t; el.style.display = ''; gap = 9 + Math.random() * 12;
  });
  Castle.on('draw', () => { if (!cur) return; const m = cur.m, p = api().toScreen(m.x, m.y, m.z + (m.p && m.p.child ? 1.0 : 1.4)); el.style.left = Math.max(70, Math.min(innerWidth - 70, p[0])) + 'px'; el.style.top = Math.max(40, p[1]) + 'px'; });

  /* who has something to tell me */
  const due = () => { try { return Talk.threads ? Talk.threads({}) : []; } catch (e) { console.error(e); return []; } };
  function whereIs(t) {
    try {
      if (t.town && typeof Townfolk !== 'undefined') { const c = Townfolk.list.find(q => q.id === t.id); if (c && Townfolk.where) { const w = Townfolk.where(c), a = Castle.areas[w.area]; return 'in town' + (a && a.name ? ', ' + a.name : '') + (w.in ? ' (indoors)' : ''); } return 'in town'; }
      if (typeof GameStaff !== 'undefined' && GameStaff.where) { const w = GameStaff.where(t.who); if (w) { if (w.a === 'away') return 'away'; const a = Castle.areas[w.a]; return (a && a.name ? a.name : 'in the castle') + (w.act ? ': ' + w.act : ''); } }
    } catch (e) { console.error(e); }
    return t.town ? 'in town' : 'in the castle';
  }
  function list(page) {
    const all = due(), per = 8; page = page || 0; const part = all.slice(page * per, page * per + per);
    const options = part.map(t => ({ t: t.who, note: t.title + ' · ' + whereIs(t), badge: t.visit + '/' + t.of, quiet: true, on: () => list(page) }));
    if (all.length > page * per + per) options.push({ t: 'More names', quiet: true, on: () => list(page + 1) });
    options.push({ t: 'Back to the ledger', quiet: true, wide: true, on: () => window.Advisor && Advisor.open && Advisor.open() });
    GameUI.card({ kicker: 'The Chamberlain\'s ledger', title: 'Who would have a word', cls: 'ledger',
      advice: [['Ambrose', all.length ? 'These have something new to say to you today, sire. One visit a day each; they keep.' : 'Nobody is waiting on you today, sire. Enjoy it. It will not last.']], options });
  }
  if (window.Advisor && Advisor.add && GameUI.card) Advisor.add({ id: 'callers', order: 36, label: 'Who would have a word', hint: () => { const n = due().length; return n ? n + ' with something new to tell you' : 'nobody waiting today'; }, badge: () => { const n = due().length; return n ? String(n) : ''; }, open: () => list(0) });
})();
