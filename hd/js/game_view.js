/* game_view.js: the corner controls of the king's page.
 *   LOOK ABOUT   a toggle. Off (the default): only the tags that matter now are shown (the current objective, a waiting
 *                scene, whatever the king is standing at, nearby doors). On: everything that can be used is laid bare.
 *   + / −        zoom, for when a pinch is awkward. Indoors the view starts closer than out of doors, and each remembers
 *                the zoom the player left it at.
 *   PLACES       the in-game list of places the king has already been; choosing one takes him there.
 * Loaded after game_ui.js and game_life.js. */
(function () {
  if (typeof Castle === 'undefined' || typeof GameUI === 'undefined' || typeof Game === 'undefined') return;
  const api = () => Castle.api, S = () => Game.S, seen = () => S().seen;
  const look = () => !!seen().look;
  const ROOMS = { boar: 1, smithy: 1, bakehouse: 1, hallows: 1, packhorse: 1 }, indoor = a => !!(a && (a.open || a.room || ROOMS[a.id])), kindOf = a => indoor(a) ? 'in' : 'out';
  const IN = 1.8;                                    // how much closer a room starts than a courtyard
  let lastKind = null; const mem = {};
  const def = k => api().baseZoom() * (innerWidth < 600 ? 1.6 : 1) * (k === 'in' ? IN : 1);

  /* ---- the buttons ---- */
  const css = document.createElement('style');
  css.textContent = '#map{display:none!important}#vcorner{position:fixed;right:8px;bottom:8px;z-index:4;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none}' +
    '#vcorner button{pointer-events:auto;font:700 11px/1 monospace;letter-spacing:1px;text-transform:uppercase;color:#efe4c8;background:#3a2f45;border:2px solid #1b1520;box-shadow:inset 0 2px 0 #5a4a5c,inset 0 -3px 0 #2a2030,0 2px 0 #0b090e;padding:9px 10px;min-width:44px;min-height:38px;touch-action:manipulation}' +
    '#vcorner button.on{background:#c9a04a;color:#1b1520;box-shadow:inset 0 2px 0 #f0d480,inset 0 -3px 0 #96702a,0 2px 0 #0b090e}#vcorner .row{display:flex;gap:6px}';
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'vcorner';
  box.innerHTML = '<div class="row"><button id="vout" aria-label="Zoom out">−</button><button id="vin" aria-label="Zoom in">+</button></div><button id="vlook">Look about</button><button id="vplaces">Places</button>';
  document.body.appendChild(box);
  const $ = id => document.getElementById(id), stop = f => e => { e.stopPropagation(); f(); };
  let zt = 0;                                        // eased zoom target from the buttons
  const nudge = f => { zt = Math.max(0.6, Math.min(8, (zt || api().zoom()) * f)); if (Castle.look) Castle.look.w = 0; };
  $('vin').onclick = stop(() => nudge(1.3)); $('vout').onclick = stop(() => nudge(1 / 1.3));
  function paint() { $('vlook').classList.toggle('on', look()); $('vlook').textContent = look() ? 'Looking about' : 'Look about'; }
  $('vlook').onclick = stop(() => { seen().look = look() ? 0 : 1; Game.save(); paint(); GameUI.snd && GameUI.snd('click'); });

  /* ---- places already visited ---- */
  function places(page) {
    page = page || 0; const cur = api().cur(), ids = Object.keys(Castle.areas).filter(k => seen()['v:' + k] && (!cur || k !== cur.id)), per = 8, part = ids.slice(page * per, page * per + per);
    const options = part.map(k => ({ t: Castle.areas[k].name, note: indoor(Castle.areas[k]) ? 'within doors' : 'out of doors', quiet: true, on: () => { GameUI.close(); api().enter(k, null); } }));
    if (ids.length > page * per + per) options.push({ t: 'More places', quiet: true, on: () => places(page + 1) });
    if (page) options.push({ t: 'Back', quiet: true, on: () => places(page - 1) });
    options.push({ t: 'Stay here', quiet: true, wide: true });
    GameUI.card({ kicker: 'Harrow Keep and Underwall', title: 'Places you know', cls: 'ledger', grid: true,
      body: [ids.length ? 'You know the way to these. Anywhere else, you will have to walk to first.' : 'You have not been anywhere else yet. Walk about; the keep is larger than it looks.'], options });
  }
  $('vplaces').onclick = stop(() => { if (!GameUI.isOpen()) places(0); });

  /* ---- zoom by place ---- */
  Castle.on('enter', a => { const k = kindOf(a); if (lastKind) mem[lastKind] = api().zoom(); seen()['v:' + a.id] = 1; zt = 0; api().setZoom(mem[k] || def(k)); lastKind = k; });

  /* ---- which tags show ---- */
  let nowT = 0, nowTo = null;
  const target = () => { if (performance.now() - nowT > 400) { nowT = performance.now(); try { const n = window.Advisor && Advisor.now ? Advisor.now() : null; nowTo = n && n.to ? n.to : null; } catch (e) { nowTo = null; } } return nowTo; };
  Castle.on('draw', () => {
    if (zt) { const z = api().zoom(), n = z + (zt - z) * 0.2; api().setZoom(n); if (Math.abs(zt - n) < 0.005) zt = 0; }
    const cur = api().cur(); if (!cur) return; const K = api().K(), on = look(), host = $('spots');
    box.style.display = GameUI.isOpen() ? 'none' : '';
    if (host && GameUI.SPOTS) { const here = GameUI.SPOTS.filter(sp => sp.a === cur.id), els = host.children, to = target();
      for (let i = 0; i < els.length && i < here.length; i++) { if (on) continue; const sp = here[i];
        const want = String(sp.id).indexOf('sc:') === 0 || to === sp.id || (to && typeof to === 'object' && to.a === cur.id && Math.hypot(sp.x - to.x, sp.y - to.y) < 1.5) || (Math.hypot(sp.x - K.x, sp.y - K.y) < 2.6 && Math.abs(sp.z - K.z) < 1.3);
        if (!want) els[i].style.display = 'none'; } }
    if (!on) for (const p of cur.portals) if (p.el) p.el.style.display = Math.hypot(p.x - K.x, p.y - K.y) < 9 || (to_(p)) ? '' : 'none'; else for (const p of cur.portals) if (p.el) p.el.style.display = '';
  });
  function to_(p) { try { const w = window.Advisor && Advisor.guideStep ? Advisor.guideStep() : null; return !!(w && (w === p || w.name === p.name)); } catch (e) { return false; } }
  paint();
  window.GameView = { look, places, setLook: v => { seen().look = v ? 1 : 0; paint(); } };
})();
