'use strict';
/*
 * The castle: a set of areas (courtyards, floors of the keep, undercroft, towers) joined by portals.
 * Each area is baked once and kept in memory, so walking back through a door is instant.
 * Walking is height-aware: every floor and stair registers its height, and a step is only allowed
 * between neighbouring cells whose heights nearly match, so ledges and walls need no extra colliders.
 */
const Castle = { areas: {}, start: ['ward', null], hooks: {}, paused: false, look: null };
/* Optional hooks for a game layer (all may be absent): hooks.update(dt), hooks.draw(time), hooks.enter(area),
 * hooks.tapPerson(m) -> true to consume the tap, hooks.portal(p) -> true to veto using a portal.
 * A staff member with .ctl set is not wandered by the runtime: the game layer sets its .path; one with .off set is absent (not drawn, moved or tappable). See Castle.api. */
Castle.add = (id, def) => { def.id = id; Castle.areas[id] = def; };
Castle.on = (k, fn) => { const prev = Castle.hooks[k]; Castle.hooks[k] = prev ? function () { const r = prev.apply(null, arguments), q = fn.apply(null, arguments); return q || r; } : fn; };   // several layers may listen
(function () {
  const $ = id => document.getElementById(id), h2 = E.h2, HW = E.HW, HH = E.HH, ZS = E.ZS, RES = 3;
  const cv = $('view'), ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = Math.random;
  let img, frame, dpr = 1, zoom = 2, camX = 0, camY = 0, time = 0, tod = 'day', cur = null, nav = null, K = null, staff = [], cache = new Map(), busyN = 0, arrived = null, seen = new Set();

  const OUT = { day: { L: [-0.45, 0.75, 0.8], sun: [0.84, 0.7, 0.46], amb: [0.5, 0.52, 0.68], fill: [0.16, 0.15, 0.13], night: false, lamp: 0.15, bg: [20, 17, 26] },
    dusk: { L: [-0.8, 0.5, 0.36], sun: [1.02, 0.52, 0.22], amb: [0.4, 0.36, 0.6], fill: [0.1, 0.08, 0.14], night: true, lamp: 0.65, bg: [22, 16, 28], glow: [255, 190, 96] },
    night: { L: [0.5, 0.42, 0.75], sun: [0.14, 0.2, 0.4], amb: [0.16, 0.19, 0.38], fill: [0.03, 0.04, 0.08], night: true, lamp: 1, bg: [10, 10, 20], glow: [255, 200, 104] } };
  const IN = { day: { L: [-0.8, 0.2, 0.52], sun: [1.2, 1.0, 0.68], amb: [0.42, 0.39, 0.5], fill: [0.1, 0.08, 0.06], night: true, lamp: 0.75, bg: [14, 11, 18] },
    dusk: { L: [-0.85, 0.16, 0.34], sun: [1.45, 0.66, 0.28], amb: [0.34, 0.28, 0.42], fill: [0.08, 0.05, 0.05], night: true, lamp: 0.95, bg: [14, 10, 16] },
    night: { L: [-0.75, 0.25, 0.6], sun: [0.22, 0.34, 0.66], amb: [0.15, 0.15, 0.27], fill: [0.02, 0.02, 0.05], night: false, lamp: 1.3, bg: [7, 7, 14] } };

  /* ---------- people ---------- */
  const SKIN = [0xf0c8a0, 0xe6b88a, 0xd9a273, 0xb9805a, 0x8a5a3c], HAIR = [0x3a2a20, 0x5a3a24, 0x8a5a2c, 0xc9a04a, 0x2a2428, 0x9a9a9a, 0xb5532a], CLOTH = [0x9a3a34, 0x3f5f8a, 0x4f7a48, 0x8a6a3a, 0x6a4a7a, 0xb8863a, 0x4a7a7a, 0xa85a3a, 0x7a7a6a, 0xc9b48a];
  function look(o, i) {
    const r = k => h2(i * 7 + k, 91 + i), pick = (a, k) => a[(r(k) * a.length) | 0];
    const p = { role: o.role || 'villager', x: 0, y: 0, fx: 1, fy: 1, moving: false, phase: r(1) * 4, skin: pick(SKIN, 2), hair: pick(HAIR, 3), top: o.top || pick(CLOTH, 4), bot: [0x4a3a2e, 0x3a3a4a, 0x5a4a36, 0x2e2e36][(r(5) * 4) | 0], fem: o.fem === undefined ? r(6) < 0.5 : o.fem, hat: o.hat === undefined ? (r(7) < 0.35 ? 1 + ((r(8) * 3) | 0) : 0) : o.hat, hatc: pick(CLOTH, 9), apron: !!o.apron, child: false, sit: false, z: 0, bubble: 0, name: o.name || 'Servant' };
    if (p.role === 'king') { p.skin = SKIN[0]; p.hair = HAIR[1]; p.fem = false; }
    return p;
  }

  /* ---------- navigation grid with heights ---------- */
  function buildNav(a) {
    const b = a.bounds, gw = Math.ceil((b[2] - b[0]) * RES), gh = Math.ceil((b[3] - b[1]) * RES), z = new Float32Array(gw * gh).fill(NaN);
    const cells = (x0, y0, x1, y1, fn) => { for (let gy = Math.max(0, Math.round((y0 - b[1]) * RES)); gy < Math.min(gh, Math.round((y1 - b[1]) * RES)); gy++) for (let gx = Math.max(0, Math.round((x0 - b[0]) * RES)); gx < Math.min(gw, Math.round((x1 - b[0]) * RES)); gx++) fn(gy * gw + gx, (gx + 0.5) / RES + b[0], (gy + 0.5) / RES + b[1]); };
    for (const f of a.floors) cells(f[0], f[1], f[2], f[3], i => { z[i] = f[4]; });
    for (const r of a.ramps) cells(r.x0, r.y0, r.x1, r.y1, (i, x, y) => { const u = r.ax === 'x' ? (x - r.x0) / (r.x1 - r.x0) : (y - r.y0) / (r.y1 - r.y0); z[i] = r.z0 + (r.z1 - r.z0) * (r.up ? u : 1 - u); });
    const pad = 0.16; for (const k of B.blocks) { const bz = k[4] || 0; cells(k[0] - pad, k[1] - pad, k[0] + k[2] + pad, k[1] + k[3] + pad, i => { if (z[i] > bz - 0.3 && z[i] < bz + 1.2) z[i] = NaN; }); }
    return { gw, gh, z, x0: b[0], y0: b[1] };
  }
  const cellOf = (x, y) => { const gx = Math.floor((x - nav.x0) * RES), gy = Math.floor((y - nav.y0) * RES); return gx < 0 || gy < 0 || gx >= nav.gw || gy >= nav.gh ? -1 : gy * nav.gw + gx; };
  const zAt = (x, y) => { const c = cellOf(x, y); return c < 0 ? NaN : nav.z[c]; };
  const STEP = 0.42;
  function canStep(x, y, z) { const nz = zAt(x, y); return !(nz !== nz) && Math.abs(nz - z) <= STEP; }
  function nearest(x, y, z, R) {      // closest walkable point to (x,y) at about height z
    let best = null, bd = 1e9; const n = Math.ceil((R || 1.6) * RES), gx0 = Math.floor((x - nav.x0) * RES), gy0 = Math.floor((y - nav.y0) * RES);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const gx = gx0 + dx, gy = gy0 + dy; if (gx < 0 || gy < 0 || gx >= nav.gw || gy >= nav.gh) continue; const cz = nav.z[gy * nav.gw + gx]; if (cz !== cz) continue; const d = dx * dx + dy * dy + (z === undefined ? 0 : Math.abs(cz - z) * 30); if (d < bd) { bd = d; best = [(gx + 0.5) / RES + nav.x0, (gy + 0.5) / RES + nav.y0, cz]; } }
    return best;
  }
  function findPath(x0, y0, x1, y1) {
    const s = cellOf(x0, y0), e = cellOf(x1, y1); if (s < 0 || e < 0 || nav.z[e] !== nav.z[e]) return null;
    const gw = nav.gw, gh = nav.gh, z = nav.z, prev = new Int32Array(gw * gh).fill(-1), q = [s]; prev[s] = s;
    for (let qi = 0; qi < q.length; qi++) {
      const c = q[qi]; if (c === e) break; const cx = c % gw, cy = (c / gw) | 0, cz = z[c];
      for (let k = 0; k < 8; k++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue; const n = ny * gw + nx; if (prev[n] >= 0) continue; const nz = z[n]; if (nz !== nz || Math.abs(nz - cz) > STEP) continue;
        if (dx && dy) { const a = z[cy * gw + nx], b = z[ny * gw + cx]; if (a !== a || b !== b || Math.abs(a - cz) > STEP || Math.abs(b - cz) > STEP) continue; }
        prev[n] = c; q.push(n); }
    }
    if (prev[e] < 0) return null;
    const out = []; let c = e; while (c !== s) { out.push([(c % gw + 0.5) / RES + nav.x0, (((c / gw) | 0) + 0.5) / RES + nav.y0]); c = prev[c]; }
    out.reverse(); if (out.length) out[out.length - 1] = [x1, y1]; return out;
  }

  /* ---------- areas ---------- */
  function build(a) {
    const b = a.bounds, zt = b[4], zb = b[5] || 0, W = Math.ceil((b[2] - b[0] + b[3] - b[1]) * HW), H = Math.ceil((b[2] - b[0] + b[3] - b[1]) * HH + (zt + zb) * ZS) + 10;
    E.init(W, H, Math.round(-(b[0] - b[3]) * HW), Math.round(-(b[0] + b[1]) * HH + zt * ZS) + 5);
    B.reset(); if (B.flies !== undefined) { /* forest.js wraps reset and clears its own lists */ }
    Kit.begin(a); a.build(a);
    const t = Object.assign({}, (a.interior ? IN : OUT)[tod], (a.light && a.light[tod]) || {}), Lt = E.light;
    Lt.L = E.norm(t.L); Lt.sun = t.sun; Lt.amb = t.amb; Lt.fill = t.fill; Lt.night = t.night; Lt.lampScale = t.lamp; Lt.bg = t.bg; if (t.glow) Lt.glow = t.glow;
    E.bake(Object.assign([b[0], b[1], b[2], b[3], zt], a.shadow || {}));
  }
  function enter(id, at, fromPortal) {
    const rm = Castle.remap && Castle.remap[id + '/' + at]; if (rm) { id = rm[0]; at = rm[1]; }     // a layout may move a door to another area
    const a = Castle.areas[id]; if (!a) return;
    busyN++; $('busy').textContent = a.name.toUpperCase(); $('busy').classList.add('on');
    setTimeout(() => {
      const key = id + '|' + tod; let c = cache.get(key);
      if (c) { E.load(c.snap); Object.assign(B, c.b); cache.delete(key); cache.set(key, c); }
      else {
        build(a); c = { snap: E.save(), b: {}, nav: buildNav(a), staff: null };
        for (const k of ['blocks', 'pois', 'flames', 'flags', 'jets', 'smokes', 'flies', 'falls', 'deer', 'gulls']) c.b[k] = B[k];
        c.px = E.W * E.H; cache.set(key, c); let tot = 0; for (const v of cache.values()) tot += v.px; while (tot > 9e6 && cache.size > 1) { const k0 = cache.keys().next().value; tot -= cache.get(k0).px; cache.delete(k0); }
      }
      const same = cur === a; cur = a; nav = c.nav; off.width = E.W; off.height = E.H; img = octx.createImageData(E.W, E.H); frame = new Uint32Array(img.data.buffer);
      if (!a.rt) a.rt = a.roster.map((o, i) => mkStaff(o, i)); staff = a.rt;
      let p = a.portals.find(q => q.name === at) || null, sx, sy, sz;
      if (p) { const n = nearest(p.ex === undefined ? p.x : p.ex, p.ey === undefined ? p.y : p.ey, p.z, 2); sx = n[0]; sy = n[1]; sz = n[2]; arrived = p; }
      else { const s = a.spawn || [(a.bounds[0] + a.bounds[2]) / 2, (a.bounds[1] + a.bounds[3]) / 2, 0], n = nearest(s[0], s[1], s[2] || 0, 4); sx = n[0]; sy = n[1]; sz = n[2]; arrived = null; }
      K.x = sx; K.y = sy; K.z = sz; K.path = null; K.hold = null; K.p.z = sz; if (!same) K.pv = null; if (K.seated) { K.seated = null; K.p.sit = false; K.p.lie = null; }      /* (the same area baked again for a new light: whoever was getting up goes on getting up) */
      camX = E.sx(K.x, K.y); camY = E.sy(K.x, K.y, K.z + 0.6);
      seen.add(id); $('area').textContent = a.name; $('sub').textContent = a.blurb || ''; labels();
      try { location.hash = id; } catch (e) { }
      if (--busyN <= 0) $('busy').classList.remove('on');
      if (Castle.hooks.enter) Castle.hooks.enter(a);
    }, 30);
  }
  function labels() {
    const el = $('labels'); el.innerHTML = '';
    for (const p of cur.portals) { if (!p.label) continue; const d = document.createElement('div'); d.className = 'plabel'; d.textContent = p.label; d.onclick = e => { e.stopPropagation(); walkTo(p.x, p.y, p.z); }; el.appendChild(d); p.el = d; }
  }

  /* ---------- movement ---------- */
  function mkStaff(o, i) {
    const s = { o, p: look(o, i + 3 + (cur ? cur.id.length * 13 : 0)), x: 0, y: 0, z: 0, path: null, wait: rnd() * 3, speed: 1.0 + rnd() * 0.4, poi: null, doing: o.doing || '' };
    const at = o.at || [0, 0, 0], n = nearest(at[0], at[1], at[2] || 0, 3) || [at[0], at[1], at[2] || 0]; s.x = n[0]; s.y = n[1]; s.z = n[2]; s.p.name = o.name || s.p.name;
    if (o.fixed) { s.fixed = true; s.p.fx = o.fixed[0]; s.p.fy = o.fixed[1]; if (o.sit !== undefined) { s.p.sit = true; s.z = o.sit; s.x = at[0]; s.y = at[1]; } }
    return s;
  }
  function follow(m, dt) {
    if (!m.path || !m.path.length) { m.p.moving = false; return false; }
    const t = m.path[0], dx = t[0] - m.x, dy = t[1] - m.y, d = Math.hypot(dx, dy), st = m.speed * dt;
    if (d <= st) { m.x = t[0]; m.y = t[1]; m.path.shift(); } else { m.x += dx / d * st; m.y += dy / d * st; m.p.fx = dx / d; m.p.fy = dy / d; }
    const z = zAt(m.x, m.y); if (z === z) m.z += (z - m.z) * Math.min(1, dt * 14);
    m.p.moving = true; m.p.phase += dt * m.speed * 5; if (!m.path.length) { m.path = null; m.p.moving = false; } return true;
  }
  function walkTo(x, y, z) { const n = nearest(x, y, z, 1.8); if (!n) return false; if (K.seated || K.p.sit || K.p.lie) rise(K); const p = findPath(K.x, K.y, n[0], n[1]); if (!p) return false; K.path = p; K.hold = null; K.p.sit = false; marker = [n[0], n[1], n[2], 1]; return true; }
  let marker = null;
  function update(dt) {
    time += dt; if (Castle.hooks.update) Castle.hooks.update(dt);
    // king: hold = steer straight toward the finger, sliding along edges
    if ((K.seated || K.p.sit || K.p.lie) && (K.hold || K.path)) rise(K);                       // moving the king while he is seated: he rises first
    if (K.pv && K.pv.an && K.pv.an.hold) { K.p.moving = false; vis(K, dt); K.pv.upd = true; }      // and does not walk off until he is on his feet (advanced here too, so a tool that only steps update() is not held up)
    else if (K.hold) {
      const dx = K.hold[0] - K.x, dy = K.hold[1] - K.y, d = Math.hypot(dx, dy);
      if (d > 0.2) { const st = K.speed * dt, ux = dx / d, uy = dy / d, zc = zAt(K.x, K.y); let mv = false;
        for (const [ax, ay] of [[ux, uy], [ux, 0], [0, uy]]) { if (!ax && !ay) continue; const m = Math.hypot(ax, ay), nx = K.x + ax / m * st * (m < 1 ? Math.abs(ax + ay) : 1), ny = K.y + ay / m * st * (m < 1 ? Math.abs(ax + ay) : 1); if (canStep(nx, ny, zc) && canStep(nx + ax / m * 0.12, ny + ay / m * 0.12, zc)) { K.x = nx; K.y = ny; mv = true; break; } }
        K.p.fx = ux; K.p.fy = uy; K.p.moving = mv; if (mv) K.p.phase += dt * K.speed * 5; const z = zAt(K.x, K.y); if (z === z) K.z += (z - K.z) * Math.min(1, dt * 14); K.p.sit = false;
      } else K.p.moving = false;
    } else follow(K, dt);
    // portals
    if (arrived && Math.hypot(K.x - arrived.x, K.y - arrived.y) > arrived.r + 0.25) arrived = null;
    if (!busyN) for (const p of cur.portals) { if (p === arrived || !p.to) continue; if (Math.abs(K.z - p.z) < 0.6 && Math.hypot(K.x - p.x, K.y - p.y) < p.r && !(Castle.hooks.portal && Castle.hooks.portal(p))) { if (p.to === cur.id) { const q = cur.portals.find(r => r.name === p.at); if (q) { const n = nearest(q.ex === undefined ? q.x : q.ex, q.ey === undefined ? q.y : q.ey, q.z, 2); K.x = n[0]; K.y = n[1]; K.z = n[2]; K.path = null; K.hold = null; arrived = q; camX = E.sx(K.x, K.y); camY = E.sy(K.x, K.y, K.z); } } else enter(p.to, p.at); break; } }
    // staff: wander between the places their job uses
    for (const s of staff) {
      if (s.fixed || s.off) continue;
      if (follow(s, dt) || s.ctl) continue;
      s.wait -= dt; if (s.wait > 0) continue;
      if (s.poi && s.poi.sit !== undefined && s.p.sit) { s.p.sit = false; const n = nearest(s.x, s.y, s.poi.z, 1.5); if (n) { s.x = n[0]; s.y = n[1]; s.z = n[2]; } }
      const kinds = s.o.kinds, list = B.pois.filter(q => (!kinds || kinds.indexOf(q.kind) >= 0) && !q.busy); if (!list.length) { s.wait = 3; continue; }
      const q = list[(rnd() * list.length) | 0], n = nearest(q.ax === undefined ? q.x : q.ax, q.ay === undefined ? q.y : q.ay, q.z || 0, 1.4); if (!n) { s.wait = 2; continue; }
      const p = findPath(s.x, s.y, n[0], n[1]); if (!p) { s.wait = 2; continue; }
      if (s.poi) s.poi.busy = false; s.poi = q; q.busy = true; s.path = p; s.wait = 4 + rnd() * 9; s.arr = false;
    }
    for (const s of staff) if (!s.fixed && !s.path && s.poi && !s.arr) { s.arr = true; const q = s.poi; if (q.fx || q.fy) { s.p.fx = q.fx; s.p.fy = q.fy; } if (q.sit !== undefined) { s.p.sit = true; s.x = q.x; s.y = q.y; s.z = q.sit; } }
  }

  /* ---------- poses: sitting down, getting up, into and out of bed ----------
   * Anyone whose p.sit or p.lie changes is eased between the two states, whoever set it: a short walk to the seat (along the nav grid),
   * turn, lower; rise, step clear; for a bed: sit on the edge, swing the legs up, lie back, covers. The logical figure (m.x, m.y, m.z,
   * p.sit, p.lie) changes at once, as it always did; only what is drawn is eased, so it also plays while Castle.paused.
   *   Castle.api.seat(person, spot, done)   spot = { x, y, z (floor), sit | lie | h (seat height: absolute, or h above z), face: [fx, fy] or fx, fy,
   *                                           ax, ay (where to stand), kind: 'chair'|'bench'|'stool'|'throne'|'bed'|'floor', hx, hy (bed: head), c (blanket) }
   *                                         a furniture poi (Castle.api.seats()) is a valid spot. done() when the figure has settled.
   *   Castle.api.rise(person, done)         back on the feet where it stood before (or at the seat's approach point).
   *   Castle.api.seats(kind)                the seats the furniture of this area published: [{ x, y, z, sit, fx, fy, ax, ay, kind }]
   *   Castle.api.seatNear(x, y, R, kind)    the closest of them
   *   Castle.api.posing(person)             true while a transition plays
   * Moving the king (hold or tap) while seated through the api makes him rise first. */
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), LIE = [0.36, 0.34, 0.32, 0.24], SITT = 0.44;
  const hipOf = m => (m.p.child ? 0.15 : 0.25) * (m.p.scale || 1);
  function floorOf(x, y, z, fx, fy) { const n = nearest(x + fx * 0.42, y + fy * 0.42, z - 0.32, 0.9); return n && n[2] <= z + 0.03 && n[2] > z - 1.1 ? n[2] : z - 0.3; }
  function seatOf(m, mode, from) {
    const p = m.p, sp = m.seated && m.seated.spot;
    if (mode === 'lie') { const L = p.lie, hl = Math.hypot(L.hx || 0, L.hy === undefined ? -1 : L.hy) || 1, n = from && Math.abs(from.z - m.z) < 1.2 ? null : nearest(m.x, m.y, m.z - 0.4, 1.8);
      return { k: 'lie', L, lx: m.x, ly: m.y, lz: m.z, x: m.x, y: m.y, z: m.z, hx: (L.hx || 0) / hl, hy: (L.hy === undefined ? -1 : L.hy) / hl, floor: Math.min(m.z, from && !n ? from.z : n ? n[2] : m.z - 0.4) }; }
    let fx = p.fx, fy = p.fy; const l = Math.hypot(fx, fy) || 1; fx /= l; fy /= l;
    // the furniture knows best: a figure put on (or a hand's breadth off) a seat that a prop published is drawn on that seat, at its height, facing as it faces
    let q = null, qd = 0.36; for (const o of B.pois || []) { if (o.sit === undefined || o.kind === 'sleep' || Math.abs(o.sit - m.z) > 0.3) continue; const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < qd) { qd = d; q = o; } }
    if (q) { if (!q.any && (q.fx || q.fy)) { const ql = Math.hypot(q.fx, q.fy); fx = q.fx / ql; fy = q.fy / ql; } const floor = q.z !== undefined && q.z <= q.sit ? q.z : floorOf(q.x, q.y, q.sit, fx, fy);
      return { k: 'sit', x: q.x, y: q.y, z: q.sit, fx, fy, floor, own: !q.any, ap: sp && sp.ax !== undefined ? [sp.ax, sp.ay] : q.ax !== undefined && !q.any ? [q.ax, q.ay] : [q.x + fx * 0.42, q.y + fy * 0.42], lx: m.x, ly: m.y, lz: m.z }; }
    const floor = sp && sp.z !== undefined && sp.z <= m.z ? sp.z : floorOf(m.x, m.y, m.z, fx, fy);
    return { k: 'sit', x: m.x, y: m.y, z: m.z, fx, fy, floor, ap: sp && sp.ax !== undefined ? [sp.ax, sp.ay] : [m.x + fx * 0.42, m.y + fy * 0.42], lx: m.x, ly: m.y, lz: m.z };
  }
  function edge(S, F) {      // the side of the bed to get in and out by: the one the figure stands on, where the floor begins (the bed is a nav obstacle)
    const px = -S.hy, py = S.hx, s0 = ((F.x - S.x) * px + (F.y - S.y) * py) < 0 ? -1 : 1; let s = s0, e = 0.3;
    find: for (const k of [s0, -s0]) for (let d = 0.25; d < 1.9; d += 0.08) { const z = zAt(S.x + px * k * d, S.y + py * k * d); if (z === z && Math.abs(z - S.floor) < 0.35) { s = k; e = Math.max(0.05, d - 0.4); break find; } }
    S.ox = px * s; S.oy = py * s; S.ex = S.x + S.ox * e - S.hx * 0.08; S.ey = S.y + S.oy * e - S.hy * 0.08; }
  function route(m, from, tx, ty, tz) {      // a walk that is only drawn: along the nav grid when there is a way, straight when it is a step
    const d = Math.hypot(tx - from.x, ty - from.y); if (d < 0.5) return null; let pts = null;
    if (d > 1.1) { const n = nearest(tx, ty, tz, 1.2), a = nearest(from.x, from.y, from.z, 1.2), pp = n && a && findPath(a[0], a[1], n[0], n[1]); if (pp && pp.length) { let len = 0, q = [from.x, from.y]; for (const e of pp) { len += Math.hypot(e[0] - q[0], e[1] - q[1]); q = e; } if (len < 9) pts = pp; } if (!pts && d > 2.4) return null; }
    return { pts: pts || [[tx, ty]], x: from.x, y: from.y, z: from.z, fx: 0, fy: 1 };
  }
  function stride(m, w, dt) {      // true when the drawn walk has arrived
    let st = (m === K ? 3.1 : 2.3) * dt; m.p.phase += dt * 13;
    while (w.pts.length) { const t = w.pts[0], dx = t[0] - w.x, dy = t[1] - w.y, d = Math.hypot(dx, dy); if (d <= st) { w.x = t[0]; w.y = t[1]; st -= d; w.pts.shift(); } else { w.x += dx / d * st; w.y += dy / d * st; w.fx = dx / d; w.fy = dy / d; break; } }
    const z = zAt(w.x, w.y); if (z === z && Math.abs(z - w.z) < 0.6) w.z += (z - w.z) * Math.min(1, dt * 14); return !w.pts.length;
  }
  // the held seat: on the seat; the trunk may turn to whoever speaks (p.fx, p.fy), on a chair with a back not right round
  function held(m, S) { const p = m.p; let fx = p.fx, fy = p.fy; if (S.own && fx * S.fx + fy * S.fy < -0.2 * Math.hypot(fx, fy)) { fx = S.fx; fy = S.fy; } return { x: S.x, y: S.y, z: S.z + (m.z - S.lz), fx, fy, pose: { a: 1, floor: S.floor, fx: S.fx, fy: S.fy, bare: S.bare } }; }
  function vis(m, dt) {
    const p = m.p, mode = p.lie ? 'lie' : p.sit ? 'sit' : 'stand'; let v = m.pv;
    if (!v || v.area !== cur) { v = m.pv = { area: cur, mode, an: null, c: null, last: null, seat: mode === 'stand' ? null : seatOf(m, mode, null) }; }
    if (mode !== v.mode) {
      const from = v.c || v.last, was = v.mode, u0 = v.an ? v.an.u : null; v.mode = mode; v.an = null;
      if (mode === 'stand') { const S = v.seat; if (S && Math.hypot(m.x - S.x, m.y - S.y) < 7 && Math.abs(m.z - S.z) < 1.6) { const U = S.k === 'lie' ? (Sim.drawPerson.staff ? 4 : 3) : 1; v.an = { dir: -1, u: u0 === null ? U : u0, S, hold: true }; if (S.k === 'lie') edge(S, m); } }
      else if (was === 'stand') { const S = v.seat = seatOf(m, mode, from); if (m.seated && m.seated.spot.bare) S.bare = true;
        if (from && Math.hypot(from.x - S.x, from.y - S.y) < 7 && Math.abs(from.z - S.z) < 1.6) { let F = { x: from.x, y: from.y, z: from.z }, w = null;
          if (S.k === 'lie') { edge(S, F); const ax = S.ex + S.ox * 0.42, ay = S.ey + S.oy * 0.42; if (Math.hypot(F.x - S.ex, F.y - S.ey) > 0.75) { w = route(m, F, ax, ay, S.floor); const n = nearest(ax, ay, S.floor, 0.8); F = { x: ax, y: ay, z: n ? n[2] : S.floor }; } }
          else if (Math.hypot(F.x - S.x, F.y - S.y) > 0.75) { w = route(m, F, S.ap[0], S.ap[1], S.floor); const n = nearest(S.ap[0], S.ap[1], S.floor, 0.8); F = { x: S.ap[0], y: S.ap[1], z: n ? n[2] : S.floor }; }
          v.an = { dir: 1, u: u0 === null ? 0 : u0, S, F, walk: w, hold: true }; } }
      else v.seat = seatOf(m, mode, null);
    }
    if (mode !== 'stand' && !v.an && v.seat && (Math.abs(m.x - v.seat.lx) > 0.04 || Math.abs(m.y - v.seat.ly) > 0.04 || Math.abs(m.z - v.seat.lz) > 0.2)) v.seat = seatOf(m, mode, null);      // moved to another seat without standing
    const A = v.an, S = A ? A.S : v.seat;
    if (!A) {
      if (m.poseCb) { const f = m.poseCb; m.poseCb = null; f(); }
      if (mode === 'stand') { const l = v.last || (v.last = {}); l.x = m.x; l.y = m.y; l.z = m.z; v.c = l; return null; }
      if (mode === 'lie') { v.c = null; return null; }
      v.c = null; return held(m, S);
    }
    if (A.walk) { if (stride(m, A.walk, dt)) A.walk = null; else { const w = A.walk; v.c = { x: w.x, y: w.y, z: w.z }; return { x: w.x, y: w.y, z: w.z, pose: null, fx: w.fx, fy: w.fy, moving: true }; } }
    if (A.chase) { const dx = m.x - A.chase.x, dy = m.y - A.chase.y, d = Math.hypot(dx, dy), st = 3.2 * dt; A.chase.t += dt; if (d <= st || d > 6 || A.chase.t > 1.6) { v.an = null; v.last = v.c = { x: m.x, y: m.y, z: m.z }; return null; }
      A.chase.x += dx / d * st; A.chase.y += dy / d * st; A.chase.z += (m.z - A.chase.z) * Math.min(1, dt * 10); p.phase += dt * 13; v.c = { x: A.chase.x, y: A.chase.y, z: A.chase.z }; return { x: A.chase.x, y: A.chase.y, z: A.chase.z, pose: null, fx: dx / d, fy: dy / d, moving: true }; }
    const lie = S.k === 'lie', U = lie ? 4 : 1, ph = Math.min(U - 1, Math.max(0, Math.floor(A.u - (A.dir < 0 ? 1e-6 : 0)))); A.u += A.dir * dt / (lie ? LIE[ph] : SITT);
    if (A.dir > 0 && A.u >= U) { v.an = null; v.c = null; if (m.poseCb) { const f = m.poseCb; m.poseCb = null; f(); } if (lie) return null; return held(m, S); }
    let F = A.F; if (!F) { const near = Math.hypot(m.x - S.x, m.y - S.y) < 1.5; F = A.F = near ? { x: m.x, y: m.y, z: m.z, live: true } : lie ? { x: S.ex + S.ox * 0.42, y: S.ey + S.oy * 0.42, z: S.floor } : { x: S.ap[0], y: S.ap[1], z: S.floor }; }
    if (F.live) { F.x = m.x; F.y = m.y; F.z = m.z; }
    if (A.dir < 0 && A.u <= 0) { if (F.live) { v.an = null; v.last = v.c = { x: m.x, y: m.y, z: m.z }; if (m.poseCb) { const f = m.poseCb; m.poseCb = null; f(); } return null; } A.chase = { x: F.x, y: F.y, z: F.z, t: 0 }; A.u = 0; return { x: F.x, y: F.y, z: F.z, pose: null }; }
    const hip = hipOf(m), u = Math.max(0, Math.min(U, A.u)), e0 = ease(Math.min(1, u)), fl = Math.min(S.floor, F.z + 0.6) < F.z - 0.6 ? F.z : S.floor;
    let x, y, z, pose, fx, fy, fade = 0, under = false;
    if (!lie) { x = F.x + (S.x - F.x) * e0; y = F.y + (S.y - F.y) * e0; z = F.z + hip + (S.z - F.z - hip) * e0; fx = S.fx; fy = S.fy; pose = { a: e0, floor: F.z + (fl - F.z) * e0, fx, fy, bare: S.bare && e0 > 0.5 }; }
    else if (u < 1) { x = F.x + (S.ex - F.x) * e0; y = F.y + (S.ey - F.y) * e0; z = F.z + hip + (S.z - F.z - hip) * e0; fx = S.ox; fy = S.oy; pose = { a: e0, floor: F.z + (fl - F.z) * e0, fx, fy }; }
    else { const e1 = ease(Math.min(1, u - 1)), e2 = ease(Math.min(1, Math.max(0, u - 2))), e3 = ease(Math.max(0, u - 3)), hx = S.x - S.hx * 0.07, hy = S.y - S.hy * 0.07;
      x = S.ex + (hx - S.ex) * e1; y = S.ey + (hy - S.ey) * e1; z = S.z + 0.02; const a0 = Math.atan2(S.oy, S.ox); let a1 = Math.atan2(-S.hy, -S.hx), da = a1 - a0; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; const an = a0 + da * e1;
      fx = e2 > 0 ? 0.6 : S.ox + (0.6 - S.ox) * e1; fy = e2 > 0 ? 0.6 : S.oy + (0.6 - S.oy) * e1; pose = { a: 1, floor: fl, fx: Math.cos(an), fy: Math.sin(an), flat: e1, rec: e2, hx: S.hx, hy: S.hy };
      if (e3 > 0 && Sim.drawPerson.staff) { fade = e3; under = S.L; } }
    v.c = { x, y, z: Math.max(F.z, z - hip) };
    return { x, y, z, pose, fx, fy, moving: false, fade, under, ux: S.x, uy: S.y, uz: S.z };
  }
  function seat(m, o, done) {
    if (!m || !o || !nav) return false; if (m.seated) rise(m);
    const p = m.p, bed = o.kind === 'bed' || o.kind === 'sleep' || o.lie !== undefined;
    let fx = o.face ? o.face[0] : o.fx, fy = o.face ? o.face[1] : o.fy; if (fx === undefined || (!fx && !fy)) { fx = p.fx; fy = p.fy; }
    const fz = o.z === undefined ? m.z : o.z, sz = !bed && o.sit !== undefined ? o.sit : o.lie !== undefined ? o.lie : bed && o.sit !== undefined ? o.sit : fz + (o.h !== undefined ? o.h : o.kind === 'floor' ? 0 : o.kind === 'stool' ? 0.29 : o.kind === 'throne' ? 0.42 : bed ? 0.4 : 0.32);
    const near = Math.hypot(m.x - o.x, m.y - o.y) < 1.7 && zAt(m.x, m.y) === zAt(m.x, m.y), ap = o.ax !== undefined ? [o.ax, o.ay] : [o.x + fx * 0.45, o.y + fy * 0.45];
    m.seated = { spot: o, back: near && !p.sit && !p.lie ? [m.x, m.y, m.z] : [ap[0], ap[1], fz], fixed0: m.fixed }; m.poseCb = done || null;
    m.path = null; if (m === K) K.hold = null; else m.fixed = true; m.x = o.x; m.y = o.y; m.z = sz; p.moving = false;
    if (bed) { p.sit = false; p.lie = { hx: o.hx !== undefined ? o.hx : o.kind === 'sleep' ? -fx : 0, hy: o.hx !== undefined ? o.hy || 0 : o.kind === 'sleep' ? -fy : -1, roll: !!o.roll, c: o.c || 0x8a1e2a }; }
    else { p.lie = null; p.sit = true; p.fx = fx; p.fy = fy; }
    return true;
  }
  function rise(m, done) {
    const p = m.p; let s = m.seated; if (s && !p.sit && !p.lie) { m.seated = null; if (m !== K) m.fixed = s.fixed0; s = null; }      // (somebody else has already stood him up)
    if (!s && !p.sit && !p.lie) { if (done) done(); return false; }
    let b; if (s) { b = nearest(s.back[0], s.back[1], s.back[2], 1.8); m.seated = null; if (m !== K) m.fixed = s.fixed0; } else { const S = m.pv && m.pv.seat; b = S && S.ap ? nearest(S.ap[0], S.ap[1], S.floor, 1.8) : nearest(m.x, m.y, m.z - 0.3, 1.8); }
    p.sit = false; p.lie = null; if (b) { m.x = b[0]; m.y = b[1]; m.z = b[2]; } if (m.poseCb) { const f = m.poseCb; m.poseCb = null; f(); } m.poseCb = done || null; return true;
  }
  const seats = kind => (B.pois || []).filter(q => q.sit !== undefined && (!kind || q.kind === kind || (kind === 'bed' && q.kind === 'sleep')));
  const taken = q => (K && Math.hypot(K.x - q.x, K.y - q.y) < 0.3 && (K.p.sit || K.p.lie)) || staff.some(m => !m.off && Math.hypot(m.x - q.x, m.y - q.y) < 0.3 && Math.abs(m.z - q.sit) < 0.5);
  function seatNear(x, y, R, kind, free) { let b = null, bd = R === undefined ? 2 : R; for (const q of seats(kind)) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd && !(free && taken(q))) { bd = d; b = q; } } return b; }

  /* ---------- drawing ---------- */
  function blend(ix, iy, d, c, a) { if (ix < 0 || iy < 0 || ix >= E.W || iy >= E.H) return; const i = iy * E.W + ix; if (E.dep[i] > d) return; const p = frame[i], r = (p & 255) * (1 - a) + (c >> 16 & 255) * a, g = (p >> 8 & 255) * (1 - a) + (c >> 8 & 255) * a, b = (p >> 16 & 255) * (1 - a) + (c & 255) * a; frame[i] = 0xff000000 | (b << 16) | (g << 8) | r; }
  function ring(x, y, z, R, w, col, a) { const sx = E.sx(x, y), sy = E.sy(x, y, z), rx = Math.ceil(R * HW * 1.45), ry = Math.ceil(R * HH * 1.45); for (let iy = Math.floor(sy - ry); iy <= sy + ry; iy++) for (let ix = Math.floor(sx - rx); ix <= sx + rx; ix++) { const u = (ix + 0.5 - sx) / HW, v = (iy + 0.5 - sy) / HH, dx = (v + u) / 2, dy = (v - u) / 2, d = Math.hypot(dx, dy); if (d > R || d < R - w) continue; blend(ix, iy, x + y + z + 0.04, col, ((ix + iy) & 1) ? a : a * 0.55); } }
  function draw() {
    { const vh = cv.height / zoom, r0 = clamp(Math.floor(camY - vh / 2 - 120), 0, E.H), r1 = clamp(Math.ceil(camY + vh / 2 + 120), 0, E.H); E.frame = frame; frame.set(E.base.subarray(r0 * E.W, r1 * E.W), r0 * E.W); }   // only the rows on screen
    for (const p of cur.portals) { if (!p.to) continue; const pu = 0.5 + 0.5 * Math.sin(time * 3 + p.x); ring(p.x, p.y, p.z, p.r * (0.8 + 0.15 * pu), 0.1, 0xffe27a, 0.35 + 0.3 * pu); }
    if (marker) { marker[3] -= 0.03; if (marker[3] <= 0) marker = null; else ring(marker[0], marker[1], marker[2], 0.35 * marker[3] + 0.1, 0.07, 0xffffff, 0.6); }
    const list = staff.filter(m => !m.off).concat([K]).sort((a, b) => (a.x + a.y) - (b.x + b.y));
    const pn = performance.now() / 1000, pdt = Math.min(0.12, Math.max(0, pn - (draw.t || pn))); draw.t = pn;
    for (const m of list) {
      const p = m.p, v = vis(m, m.pv && m.pv.upd ? 0 : pdt); if (m.pv) m.pv.upd = false; p.x = m.x; p.y = m.y; p.z = m.z;
      if (!v) { Sim.drawPerson(p, time); continue; }
      const k = [p.sit, p.lie, p.fx, p.fy, p.moving, p.fade];
      if (v.under) { p.lie = v.under; p.x = v.ux; p.y = v.uy; p.z = v.uz; Sim.drawPerson(p, time); }      // the sleeper under the covers, while the covers are drawn up or thrown back
      p.x = v.x; p.y = v.y; p.z = v.z; p.sit = false; p.lie = null; p.pose = v.pose; if (v.fx !== undefined) { p.fx = v.fx; p.fy = v.fy; } if (v.moving !== undefined) p.moving = v.moving; if (v.fade) p.fade = v.fade;
      Sim.drawPerson(p, time);
      p.pose = null; p.sit = k[0]; p.lie = k[1]; p.fx = k[2]; p.fy = k[3]; p.moving = k[4]; p.fade = k[5]; p.x = m.x; p.y = m.y; p.z = m.z;
    }
    if (Sim.fx) for (const f of Sim.fx) f(time);
    if (Castle.hooks.draw) Castle.hooks.draw(time);
    const L = Castle.look, Lp = L && L.x !== undefined, tx = Lp ? E.sx(L.x, L.y) : E.sx(K.x, K.y), ty = Lp ? E.sy(L.x, L.y, L.z || 0) - (L.oy || 0) * dpr / zoom : E.sy(K.x, K.y, K.z + 0.6); camX += (tx - camX) * 0.1; camY += (ty - camY) * 0.1;
    if (L && L.w) zoom += (clamp(cv.width / L.w, 0.6, 8) - zoom) * 0.09;      // Castle.look = { x, y, z, w (scene pixels across the screen), oy (css px) }: a game layer may hold the camera; null gives it back to the king
    const vw = cv.width / zoom, vh = cv.height / zoom, x0 = camX - vw / 2, y0 = camY - vh / 2;
    const dx0 = Math.max(0, Math.floor(x0)), dy0 = Math.max(0, Math.floor(y0)), dw = Math.min(E.W, Math.ceil(x0 + vw) + 1) - dx0, dh = Math.min(E.H, Math.ceil(y0 + vh) + 1) - dy0;
    if (dw > 0 && dh > 0) octx.putImageData(img, 0, 0, dx0, dy0, dw, dh);
    const bg = E.light.bg; ctx.fillStyle = 'rgb(' + bg[0] + ',' + bg[1] + ',' + bg[2] + ')'; ctx.fillRect(0, 0, cv.width, cv.height); if (Castle.backdrop) Castle.backdrop(ctx, camX, camY, zoom, tod, cur); ctx.imageSmoothingEnabled = zoom < 1;
    if (dw > 0 && dh > 0) ctx.drawImage(off, dx0, dy0, dw, dh, Math.round((dx0 - x0) * zoom), Math.round((dy0 - y0) * zoom), dw * zoom, dh * zoom);
    for (const p of cur.portals) if (p.el) { p.el.style.left = ((E.sx(p.x, p.y) - camX) * zoom + cv.width / 2) / dpr + 'px'; p.el.style.top = ((E.sy(p.x, p.y, p.z + 1.5) - camY) * zoom + cv.height / 2) / dpr + 'px'; }
  }

  /* ---------- input ---------- */
  const ptr = new Map(); let G = null, pinch0 = 0, zoom0 = 1;
  const toWorld = (cx, cy, z) => { const lx = camX + (cx * dpr - cv.width / 2) / zoom, ly = camY + (cy * dpr - cv.height / 2) / zoom + z * ZS, a = (lx - E.OX) / HW, b = (ly - E.OY) / HH; return [(b + a) / 2, (b - a) / 2, lx, ly - z * ZS]; };
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (er) { } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const a = [...ptr.values()]; pinch0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1; zoom0 = zoom; G = null; if (Castle.look) Castle.look.w = 0; K.hold = null; return; } G = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), x: e.clientX, y: e.clientY, held: false }; });
  cv.addEventListener('pointermove', e => { if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const a = [...ptr.values()]; zoom = clamp(zoom0 * Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) / pinch0, 0.6, 8); return; } if (G && e.pointerId === G.id) { G.x = e.clientX; G.y = e.clientY; } });
  const up = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (!G || e.pointerId !== G.id) return; const g = G; G = null; K.hold = null; if (busyN || !cur) return;
    if (!g.held && Math.hypot(g.x - g.x0, g.y - g.y0) < 14) { const w = toWorld(g.x, g.y, 0);
      if (Castle.hooks.tapPerson) { let bm = null, bd = 20; for (const m of staff) { if (m.off) continue; const d = Math.hypot(E.sx(m.x, m.y) - w[2], E.sy(m.x, m.y, m.z + 0.55) - w[3]); if (d < bd) { bd = d; bm = m; } } if (bm && Castle.hooks.tapPerson(bm)) return; }
      const hit = E.pick(w[2], w[3]); if (hit) walkTo(hit.x, hit.y, hit.z); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(-e.deltaY * 0.0015), 0.6, 8); }, { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- shell ---------- */
  function resize() { dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); if (!resize.done) { zoom = clamp(Math.min(cv.width / 760, cv.height / 620) * (innerWidth < 600 && document.getElementById('titlescreen') ? 1.6 : 1), 0.8, 6); resize.done = true; } }
  addEventListener('resize', resize); resize();
  function menu() {
    const t = $('times'); t.innerHTML = ''; for (const k of ['day', 'dusk', 'night']) { const b = document.createElement('button'); b.textContent = k; if (k === tod) b.className = 'on'; b.onclick = () => { tod = k; cache.clear(); menu(); enter(cur.id, arrived ? arrived.name : null); }; t.appendChild(b); }
    const m = $('map'); m.innerHTML = '<option value="">Go to…</option>' + Object.keys(Castle.areas).map(k => '<option value="' + k + '">' + Castle.areas[k].name + '</option>').join(''); m.onchange = () => { if (m.value) enter(m.value, null); m.value = ''; };
  }
  let last = 0;
  function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (!cur || busyN) return;
    if (Castle.paused) { G = null; K.hold = null; draw(); return; }
    if (G && !G.held && performance.now() - G.t0 > 180) G.held = true;
    if (G && G.held) { const w = toWorld(G.x, G.y, K.z); K.hold = [w[0], w[1]]; K.path = null; }
    update(dt); draw();
  }
  Castle.go = function () {
    K = { x: 0, y: 0, z: 0, speed: 2.5, path: null, hold: null, p: look({ role: 'king', name: 'The King' }, 0) };
    menu(); const h = (location.hash || '').slice(1); enter(Castle.areas[h] ? h : Castle.start[0], Castle.areas[h] ? null : Castle.start[1]); requestAnimationFrame(tick);
    Castle.api = { K: () => K, cur: () => cur, staff: () => staff, time: () => time, tod: () => tod, zoom: () => zoom, setZoom: z => { zoom = clamp(z, 0.6, 8); }, baseZoom: () => clamp(Math.min(cv.width / 760, cv.height / 620), 0.8, 6), busy: () => busyN, enter, walkTo, nearest, findPath, zAt, mkStaff, look, seat, rise, seats, seatNear, posing: m => !!(m && m.pv && m.pv.an),
      setTod: k => { if (k === tod || !OUT[k]) return; tod = k; cache.clear(); menu(); if (cur) enter(cur.id, arrived ? arrived.name : null); },
      canvas: () => off,
      toScreen: (x, y, z) => [((E.sx(x, y) - camX) * zoom + cv.width / 2) / dpr, ((E.sy(x, y, z || 0) - camY) * zoom + cv.height / 2) / dpr] };
    window.__cs = { K: () => K, cur: () => cur, nav: () => nav, enter, walkTo, update, draw, staff: () => staff, zAt, findPath, busy: () => busyN, seat, rise, seats, seatNear };
  };
})();
