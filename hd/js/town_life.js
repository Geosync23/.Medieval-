/* Town life: what there is to watch in Underwall. Loaded after village.js, townfolk.js and town_shops.js.
 *
 *  1. Watchable work   small looping, many-step animations at the places where citizens work, drawn over
 *                      the baked scene only while somebody is really standing at that place (the hour and the
 *                      schedules of townfolk.js decide that): the smith heats, hammers and quenches and the
 *                      rack of blades fills through the day, loaves come out of the oven, rope is walked ...
 *  2. The inn          the Boar's Regret can be entered (area "boar", the same footprint as the building in
 *                      the square). Everybody townfolk.js has put in the tavern is really there: they come in
 *                      by the door, take a seat, are brought a pot, drink, talk, and late on somebody sings.
 *  3. The king passes  heads turn, children tag along, a dog adopts him. Nothing of it when he is hooded
 *                      (Game.S.flags.incognito).
 *  4. The realm shows  Village.dress(look) takes the object of Realm.look() and dresses the town with overlay
 *                      sprites (nothing is re-baked): goods on the stalls, how many are out of doors, sick-house
 *                      crosses, beggars, guards, banners, tents, a dole queue, smoke, and the public works
 *                      (Village.WORKS: plot ids and districts) as scaffolding and then as the finished thing.
 *
 * Other workers' modules are used when present and never required: Talk.between / Talk.line, Realm.look /
 * Realm.on, Snd.sfx.
 */
const TownLife = (() => {
  const TF = Townfolk, api = () => Castle.api, VB = Village.B, SP = Village.SPOTS;
  const h2 = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const hooded = () => TF.hooded && TF.hooded();
  const zOf = (a, x, y) => (a._tg ? Village.height(a.id, x, y) : a.z0 || 0);
  const snd = (name, x, y, gap) => { if (!window.Snd) return; const K = api().K(), t = api().time(); if (Math.hypot(K.x - x, K.y - y) > 9 || t - (snd[name] || -9) < (gap || 0.3)) return; snd[name] = t; Snd.sfx(name); };

  /* ---------------- drawing over the bake ---------------- */
  let NK = 1;                                              // night dims what is drawn
  const tone = (c, k) => { k = (k === undefined ? 1 : k) * NK; const r = Math.min(255, (c >> 16 & 255) * k), g = Math.min(255, (c >> 8 & 255) * k), b = Math.min(255, (c & 255) * (NK < 1 ? Math.min(1, k * 1.25) : k)); return (r << 16) | (g << 8) | b; };
  function dot(x, y, z, c, s, raw) { const sx = Math.round(E.sx(x, y)), sy = Math.round(E.sy(x, y, z)), d = x + y + z + 0.25, cc = raw ? c : tone(c); s = s || 1; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) E.px(sx + i, sy - j, d, cc); }
  function line(a, b, c, w, raw) { const n = Math.ceil(Math.max(Math.abs(E.sx(b[0], b[1]) - E.sx(a[0], a[1])), Math.abs(E.sy(b[0], b[1], b[2]) - E.sy(a[0], a[1], a[2])))) + 1; for (let i = 0; i <= n; i++) { const u = i / n; dot(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, c, w || 1, raw); } }
  function box(x, y, z, w, d, h, c, raw) {                 // a solid box: its top and the two faces that can be seen
    const ct = raw ? c : tone(c, 1.08), cx = raw ? c : tone(c, 0.7), cy = raw ? c : tone(c, 0.86), X = x + w, Y = y + d, Z = z + h, dp = X + Y + Z;
    const tx = E.sx(x, y), ty = E.sy(x, y, Z), W = Math.ceil((w + d) * E.HW), H = Math.ceil((w + d) * E.HH);
    for (let py = 0; py <= H; py++) for (let px = -Math.ceil(d * E.HW); px <= Math.ceil(w * E.HW); px++) { const u = (px / E.HW + py / E.HH) / 2, v = (py / E.HH - px / E.HW) / 2; if (u < 0 || v < 0 || u > w || v > d) continue; E.px(Math.round(tx) + px, Math.round(ty) + py, x + u + y + v + Z + 0.02, ct); }
    const ax = Math.round(E.sx(X, y)), ay = Math.round(E.sy(X, y, z)), hp = Math.ceil(h * E.ZS);
    for (let cx2 = 0; cx2 <= Math.ceil(d * E.HW); cx2++) for (let py = 0; py <= hp; py++) E.px(ax - cx2, ay + (cx2 >> 1) - py, dp - h + py / E.ZS + 0.01, cx);
    const bx = Math.round(E.sx(x, Y)), by = Math.round(E.sy(x, Y, z));
    for (let cx2 = 0; cx2 <= Math.ceil(w * E.HW); cx2++) for (let py = 0; py <= hp; py++) E.px(bx + cx2, by + (cx2 >> 1) - py, dp - h + py / E.ZS + 0.01, cy);
    void W;
  }
  const parts = [];                                        // sparks, steam, dust, splashes
  function puff(x, y, z, n, c, o) { o = o || {}; for (let i = 0; i < n && parts.length < 260; i++) parts.push({ x, y, z, vx: (Math.random() - 0.5) * (o.sp || 1), vy: (Math.random() - 0.5) * (o.sp || 1), vz: (o.up || 1) * (0.4 + Math.random()), g: o.g === undefined ? 2.5 : o.g, t: (o.life || 0.6) * (0.6 + Math.random() * 0.6), c, s: o.s || 1, raw: !!o.raw }); }
  function stepParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; } }

  /* ---------------- 1. watchable work ---------------- */
  // who(x, y): the citizen standing (not walking) at a work place, or null
  const who = (x, y, r) => { let best = null, bd = r || 1.3; for (const m of api().staff()) { if (!m.cit || m.path || m.inn) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } } return best; };
  const face = (m, x, y) => { const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy) || 1; m.p.fx = dx / d; m.p.fy = dy / d; };
  const hourN = (from, per, max) => Math.max(0, Math.min(max, Math.floor((TF.hour() - from) / per)));
  const edge = {};                                         // once-per-phase triggers
  const once = (k, v) => { if (edge[k] === v) return false; edge[k] = v; return true; };
  // Each act: [id, area, x, y, reach, fn(t, m, z, hour)]. (x, y) is where the worker stands (a spot of village.js); m is that worker.
  const ACTS = [
    ['smith', 'smithrow', 138.9, 14.5, 2.4, (t, m, z) => { const c = t % 10, fx = 139.6, fy = 13.3, ax = 138.25, ay = 15.45;      // the forge, then the anvil, then the trough
      const n = hourN(7.5, 1.4, 8); for (let i = 0; i < n; i++) { line([141.75 + i * 0.13, 17.25, z + 0.25], [141.75 + i * 0.13, 17.25, z + 0.95], 0xc8ccd4, 1); dot(141.75 + i * 0.13, 17.25, z + 0.3, 0x6a4a2a, 2); }      // blades finished today
      if (c < 3.2) { face(m, fx, fy - 1); const g = 0.6 + 0.4 * Math.sin(t * 9); line([fx - 0.1, fy + 0.25, z + 0.78], [fx + 0.25, fy + 0.6, z + 0.82], g > 0.7 ? 0xffd070 : 0xff8a30, 2, true); if (Math.random() < 0.3) puff(fx, fy, z + 0.9, 1, 0xffb040, { up: 1.4, g: 0.4, life: 0.5, sp: 0.5, raw: true }); }
      else if (c < 7.6) { face(m, ax, ay); const k = Math.floor((c - 3.2) / 0.55), heat = 1 - (c - 3.2) / 4.4; line([ax - 0.22, ay, z + 0.62], [ax + 0.24, ay, z + 0.62], heat > 0.6 ? 0xffc050 : heat > 0.3 ? 0xff7a28 : 0xb04a28, 2, true);
        const sw = ((c - 3.2) % 0.55) / 0.55, hz = z + 0.72 + Math.abs(Math.cos(sw * Math.PI)) * 0.55; line([m.x + (ax - m.x) * 0.45, m.y + (ay - m.y) * 0.45, z + 1.0], [ax, ay, hz], 0x5a4030, 1); dot(ax, ay, hz, 0x3a3a44, 3);      // the hammer
        if (once('smith', k)) { puff(ax, ay, z + 0.66, 9, 0xffe090, { sp: 2.6, up: 1.6, life: 0.45, raw: true }); snd('hit', ax, ay, 0.4); } }
      else { face(m, 139.6, 16.2); if (once('smithq', Math.floor(t / 10))) { puff(139.5, 16.1, z + 0.5, 16, 0xe8e8f0, { sp: 0.7, up: 1.2, g: -0.3, life: 1.3, s: 2 }); snd('splash', ax, ay, 2); } line([m.x, m.y, z + 0.9], [139.5, 16.1, z + 0.45], 0x70707c, 2); } }],
    ['baker', 'market', 116.0, 16.2, 2.2, (t, m, z, h) => { const n = h < 5 ? 0 : h < 9 ? Math.floor((h - 5) * 3) : Math.max(2, Math.round(12 - (h - 9) * 1.1)); box(114.6, 16.5, z, 1.0, 0.5, 0.5, 0x7a5a3a);      // the cooling board: full by nine, sold down by evening
      for (let i = 0; i < n; i++) box(114.66 + (i % 4) * 0.23, 16.56 + ((i / 4) | 0) * 0.14, z + 0.5 + (i >= 8 ? 0.09 : 0), 0.17, 0.1, 0.08, i % 3 ? 0xd9a860 : 0xc48a48);
      const c = t % 9; if (c < 4) { face(m, 116.4, 15.2); if (h < 10 || NK < 1) { dot(116.9, 15.45, z + 0.7, 0xff9a40, 3, true); dot(117.0, 15.45, z + 0.85, 0xffd070, 2, true); } line([m.x, m.y, z + 0.95], [m.x + 0.35, m.y - 0.55, z + 0.8], 0x8a6a4a, 1); } else { face(m, 115.1, 16.9); box(m.x - 0.18, m.y + 0.2, z + 1.0, 0.36, 0.2, 0.05, 0xd9a860); } }],
    ['miller', 'mill', 97.2, 65.4, 3.0, (t, m, z, h) => { const n = hourN(7, 1.2, 7); for (let i = 0; i < n; i++) box(97.6 + (i % 3) * 0.34, 66.6 + ((i / 3) | 0) * 0.05, z + ((i / 3) | 0) * 0.22, 0.3, 0.42, 0.22, i & 1 ? 0xd8cdb0 : 0xc8bc9c);      // sacks ground today
      if (Math.random() < 0.12) puff(96.2, 65.2, z + 1.0, 1, 0xf4f0e4, { sp: 0.5, up: 0.5, g: 0.2, life: 1.2, s: 2 }); const c = t % 7; if (c > 4) box(m.x - 0.15, m.y - 0.2, z + 1.05, 0.3, 0.4, 0.2, 0xd8cdb0); }],
    ['tanner', 'quay', 134.1, 60.3, 1.6, (t, m, z) => { const c = t % 8, up = c < 3 ? c / 3 : c < 5 ? 1 : 1 - (c - 5) / 3, px = m.x + m.p.fx * 0.7, py = m.y + m.p.fy * 0.7; line([m.x, m.y, z + 1.0], [px, py, z + 0.5 + up * 0.7], 0x6a5236, 1); box(px - 0.2, py - 0.03, z + 0.05 + up * 0.55, 0.4, 0.06, 0.4, 0x7a4a28); if (up > 0.5 && Math.random() < 0.4) puff(px, py, z + 0.3 + up * 0.5, 1, 0x5a4026, { sp: 0.1, up: -0.2, life: 0.5 }); }],
    ['roper', 'quay', 156.4, 56.6, 1.8, (t, m, z) => { const c = (t % 36) / 36, L = c < 0.8 ? c / 0.8 * 10.6 : 10.6, tw = c < 0.8 ? 1 : 0; for (let i = 0; i < L * 8; i++) { const u = i / 8; dot(156.5 + u, 56.15 + Math.sin(u * 5 + t * 6 * tw) * 0.03, z + 0.95 + Math.sin(u / Math.max(L, 1) * Math.PI) * -0.12, i % 3 ? 0xc8b078 : 0x9a8250, 1); }      // the rope grows down the walk, twisting
      box(156.2, 56.0, z, 0.2, 0.3, 1.0, 0x6a4a2a); const sp = Math.floor(t * 4) % 4; line([156.3, 56.15, z + 1.0], [156.3 + (sp & 1 ? 0.2 : -0.2), 56.15, z + 1.0 + (sp & 2 ? 0.2 : -0.2)], 0x3a2a1a, 2); }],
    ['cooper', 'smithrow', 150.6, 14.6, 1.6, (t, m, z) => { const c = t % 12, x = m.x + m.p.fx * 0.75, y = m.y + m.p.fy * 0.75, hgt = Math.min(0.7, 0.2 + c * 0.07); box(x - 0.24, y - 0.24, z, 0.48, 0.48, hgt, 0xa07a48); const hoops = Math.floor(c / 3); for (let i = 0; i < hoops; i++) box(x - 0.26, y - 0.26, z + 0.1 + i * 0.2, 0.52, 0.52, 0.04, 0x4a4a52);
      if (c > 7 && once('coop', Math.floor(t * 2.2))) { puff(x, y, z + hgt, 2, 0xd8c8a0, { sp: 0.8, up: 0.6, life: 0.3 }); snd('thump', x, y, 0.45); } }],
    ['sawyer', 'smithrow', 146.2, 14.4, 2.0, (t, m, z) => { const n = hourN(7, 1.5, 6); for (let i = 0; i < n; i++) box(147.7, 15.9, z + i * 0.07, 1.5, 0.34, 0.06, i & 1 ? 0xc49a5a : 0xb48a4c); const s = Math.sin(t * 5.5) * 0.45, lx = m.x + 0.8, ly = m.y + 0.2;
      box(lx - 0.9, ly - 0.14, z + 0.45, 1.8, 0.28, 0.26, 0x8a6238); line([lx + s - 0.5, ly, z + 0.5], [lx + s + 0.5, ly, z + 1.05], 0xc8ccd4, 1); if (Math.random() < 0.35) puff(lx + s, ly + 0.1, z + 0.7, 1, 0xe0c890, { sp: 0.4, up: 0.1, life: 0.5 }); }],
    ['fisher', 'quay', 153.7, 85.9, 1.5, (t, m, z, h) => { const c = t % 15, fx = m.x + 0.2, fy = m.y + 2.3, bob = Math.sin(t * 3) * 0.03; line([m.x, m.y, z + 1.1], [m.x + 0.1, m.y + 0.9, z + 1.9], 0x6a4a2a, 1);
      if (c < 13) { line([m.x + 0.1, m.y + 0.9, z + 1.9], [fx, fy, -0.35 + bob], 0xd8d8d8, 1); dot(fx, fy, -0.3 + bob, c > 11.5 && Math.floor(t * 8) & 1 ? 0xffffff : 0xd03a2a, 2, true); if (c > 11.5 && Math.random() < 0.3) puff(fx, fy, -0.3, 1, 0xdff0ff, { sp: 0.6, up: 0.5, life: 0.3 }); }
      else { const u = (c - 13) / 2, ax = fx + (m.x - fx) * u, ay = fy + (m.y - fy) * u, az = -0.3 + Math.sin(u * Math.PI) * 2.2 + u * 1.2; line([m.x + 0.1, m.y + 0.9, z + 1.9], [ax, ay, az], 0xd8d8d8, 1); box(ax - 0.1, ay - 0.03, az - 0.08, 0.22, 0.06, 0.09, 0xb8c8d8); if (once('fish', Math.floor(t / 15))) snd('splash', m.x, m.y, 2); }
      const n = hourN(5.5, 0.8, 6); box(m.x - 0.75, m.y - 0.1, z, 0.36, 0.36, 0.26, 0x9a7a4a); for (let i = 0; i < n; i++) dot(m.x - 0.7 + (i % 3) * 0.1, m.y + 0.05 + ((i / 3) | 0) * 0.1, z + 0.3, 0xb8c8d8, 2); void h; }],
    ['carter', 'market', 122.2, 23.0, 2.0, (t, m, z) => { const c = t % 6, k = Math.floor(t / 6) % 6, u = Math.min(1, c / 3); for (let i = 0; i < k; i++) box(121.0 + (i % 2) * 0.36, 24.3 + ((i / 2) | 0) * 0.05, z + ((i / 2) | 0) * 0.22, 0.32, 0.44, 0.22, 0xb89a6a);      // the pile grows as the cart empties
      if (c < 3) { const x = 122.6 + (121.2 - 122.6) * u, y = 22.4 + (24.3 - 22.4) * u; box(x - 0.16, y - 0.2, z + 0.9 + Math.sin(u * Math.PI) * 0.25, 0.32, 0.44, 0.22, 0xc8aa78); m.p.fx = -0.6; m.p.fy = 0.8; } else if (once('cart', Math.floor(t / 6))) { puff(121.2, 24.4, z + 0.3, 5, 0xd8c8a8, { sp: 0.8, up: 0.3, life: 0.4 }); snd('thump', 121.2, 24.4, 1); } }],
    ['washer', 'quay', 134.0, 71.1, 3.4, (t, m, z) => { for (const q of api().staff()) { if (!q.cit || q.path || Math.hypot(q.x - 135.4, q.y - 71.2) > 2.2) continue; const ph = (t * 1.6 + q.cit.idx) % 3, wx = q.x + q.p.fx * 0.6, wy = q.y + q.p.fy * 0.6; if (ph < 1.5) { box(wx - 0.16, wy - 0.05, z + 0.15 + Math.abs(Math.sin(ph * 4)) * 0.3, 0.32, 0.1, 0.22, 0xf0ece0); if (Math.random() < 0.3) puff(wx, wy, z + 0.1, 1, 0xdff0ff, { sp: 0.9, up: 0.6, life: 0.35 }); } else line([q.x, q.y, z + 0.9], [wx, wy, z + 0.2 + Math.abs(Math.sin(t * 7 + q.cit.idx)) * 0.5], 0x6a4a2a, 2); } }],
    ['potter', 'smithrow', 158.2, 14.4, 1.5, (t, m, z) => { const c = (t % 14) / 14, x = m.x + m.p.fx * 0.6, y = m.y + m.p.fy * 0.6, hgt = c < 0.8 ? 0.06 + c * 0.5 : 0.46, w = 0.16 + Math.sin(Math.min(1, c / 0.8) * Math.PI) * 0.1; box(x - 0.22, y - 0.22, z + 0.38, 0.44, 0.44, 0.05, 0x5a5a62); box(x - w / 2, y - w / 2, z + 0.43, w, w, hgt, 0xb0623a); dot(x + Math.cos(t * 14) * w / 2, y + Math.sin(t * 14) * w / 2, z + 0.45 + hgt, 0xe0a070, 1); }],
    ['dyer', 'smithrow', 136.6, 21.4, 1.6, (t, m, z) => { const c = t % 10, k = Math.floor(t / 10) % 3, col = [0x2a4a9a, 0x9a2a2a, 0xc8a02a][k], up = c < 4 ? 0 : c < 6 ? (c - 4) / 2 : c < 8.5 ? 1 : 1 - (c - 8.5) / 1.5, x = m.x + m.p.fx * 0.8, y = m.y + m.p.fy * 0.8; line([m.x, m.y, z + 1.05], [x, y, z + 0.6 + up * 0.9], 0x6a4a2a, 1);
      if (up > 0.02) { box(x - 0.22, y - 0.03, z + 0.55 + up * 0.9 - up * 0.7, 0.44, 0.06, up * 0.7, col); if (Math.random() < 0.5) puff(x + (Math.random() - 0.5) * 0.3, y, z + 0.5, 1, col, { sp: 0.05, up: -0.3, life: 0.4 }); } }],
    ['archer', 'green', 199.85, 69.4, 1.4, (t, m, z) => { const c = t % 3.6, k = Math.floor(t / 3.6) % 6, tx = 199.6, ty = 64.5, tz = z + 0.85; m.p.fx = 0; m.p.fy = -1; line([m.x - 0.12, m.y - 0.25, z + 0.7], [m.x - 0.12, m.y - 0.25, z + 1.6], 0x6a4a2a, 1);      // the bow; arrows gather in the butt and are fetched after five
      for (let i = 0; i < k; i++) line([tx + h2(i, 3) * 0.3 - 0.15, ty, tz + h2(i, 5) * 0.3 - 0.15], [tx + h2(i, 3) * 0.3 - 0.15, ty + 0.3, tz + h2(i, 5) * 0.3 - 0.1], 0xe8e0c8, 1);
      if (c > 2.6 && c < 3.0 && k < 5) { const u = (c - 2.6) / 0.4, y = m.y - 0.4 + (ty + 0.2 - m.y + 0.4) * u; line([tx, y, z + 1.3 + Math.sin(u * Math.PI) * 0.25], [tx, y + 0.35, z + 1.3 + Math.sin(u * Math.PI) * 0.25], 0xe8e0c8, 1); } if (c >= 3.0 && once('arrow', Math.floor(t / 3.6))) snd('thump', m.x, m.y, 1); }],
    ['juggler', 'green', 182.7, 73.6, 1.2, (t, m, z) => { for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, s = (Math.floor(t * 0.9 + i / 3) & 1) ? 1 : -1; dot(m.x + s * (0.3 - u * 0.6), m.y + 0.05, m.z + 1.3 + Math.sin(u * Math.PI) * 0.9, [0xd03a2a, 0xe8c040, 0x3a6ad0][i], 3, true); } }],
    ['preacher', 'church', 180.3, -13.5, 1.3, (t, m) => { const k = Math.floor(t / 9); if (once('preach', k) && TF.bubble) TF.bubble(m, SERMON[k % SERMON.length], 4.5); }],
    ['crier', 'market', 112.9, 30.2, 1.3, (t, m, z) => { const k = Math.floor(t / 11); if (once('cry', k) && TF.bubble) TF.bubble(m, CRY[k % CRY.length], 4.5); const s = Math.floor(t * 3) & 1; line([m.x + 0.2, m.y, z + 1.2], [m.x + 0.3, m.y + 0.1, z + 1.2 + (s ? 0.2 : 0.05)], 0xc8a040, 2); if (once('bell', Math.floor(t / 5.5))) snd('bell', m.x, m.y, 4); }],
  ];
  const SERMON = ['"Blessed are the meek." Which is not to say the loud are excused.', 'And Osric laid down his sword. He did not sell it: mark that.', 'The tithe is a tenth. I have checked the arithmetic.', 'Charity begins at the almshouse door, which sticks.'];
  const CRY = ['Oyez! Hear the news of Harrowmark!', 'Lost: one pig, spotted. Answers to nothing.', 'By order of the reeve: the well rope is not for skipping.', 'God save the king! And keep his taxes moderate!'];
  // children playing: a ball goes between two who stand near each other
  function ball(t) { const kids = api().staff().filter(m => m.cit && m.cit.age === 'child' && !m.path && !m.inn); for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) { const a = kids[i], b = kids[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 1.2 || d > 5 || Math.abs(a.z - b.z) > 0.2) continue; const u = (t * 0.6 + a.cit.idx * 0.3) % 2, v = u < 1 ? u : 2 - u; face(a, b.x, b.y); face(b, a.x, a.y); dot(a.x + (b.x - a.x) * v, a.y + (b.y - a.y) * v, a.z + 0.7 + Math.sin(v * Math.PI) * (0.5 + d * 0.18), 0xc86a3a, 3); return; } }
  const working = {};
  function drawWork(a, t) { const h = TF.hour(); for (const k in working) working[k] = 0; for (const A of ACTS) { if (A[1] !== a.id) continue; const m = who(A[2], A[3], A[4]); if (!m || !TF.atWork || (A[0] !== 'archer' && A[0] !== 'juggler' && A[0] !== 'preacher' && A[0] !== 'crier' && m.cit.age === 'child')) continue; working[A[0]] = 1; A[5](t, m, m.z, h); } ball(t); }

  /* ---------------- 2. the inn ---------------- */
  const INN = { id: 'boar', Z: 1.6, X0: 104.2, Y0: 9.0, X1: 111.6, Y1: 15.4, door: [107.9, 14.7], bar: [104.75, 11.9], tap: [104.5, 10.9] };
  const CHAT = [['Wheat is up a penny.', 'Wheat is always up a penny. It has never once come down a penny.'], ['My knee says rain.', 'Your knee said rain at Easter. It was your knee that was wrong.'], ['She says I look in here too often.', 'You do not look in. You are furniture.'], ['The miller takes his sixteenth, and then he takes a view.', 'Hush. He drinks here.'],
    ['A pike this long, I swear it.', 'Last week it was that long. It grows faster out of the water.'], ['They are levying carts again.', 'They may levy mine. It has no wheel.'], ['Is the ale thinner?', 'The ale is the same. You are thicker.'], ['My boy wants to go for a soldier.', 'Buy him a drum. It is cheaper and he comes home.']];
  const CANDID = { hi: [['Say what you like, the Soldier King mends roads.', 'And walks them. I have seen him. Well. A man said he had.'], ['I would drink his health unasked.', 'You would drink anyone\'s health unasked.']],
    mid: [['What do you make of the king?', 'I make of him what I make of the weather. I own a hat.'], ['He hears cases himself, they say.', 'Then he hears a deal of lying. It may do him good.']],
    lo: [['A soldier on the throne, and the price of bread where it is.', 'Lower your voice.', 'In here? This is the one place I need not.'], ['They say he means well.', 'So did the last frost.']] };
  const SONG = ['♪ The miller he ground both early and late...', '♪ ...and one part in sixteen he took for the weight...', '♪ Oh the boar had a wife and the wife had a say...', '♪ ...and the boar he regretted it day upon day!'];
  let kseat = null;      // where the king is sitting, when he is
  function kingSit() { const used = new Set(pat.map(p => p.seat)), free = seats().filter(s => !used.has(s)); if (!free.length) return false; free.sort((p, q) => Math.hypot(p.x - 108.7, p.y - 10.2) - Math.hypot(q.x - 108.7, q.y - 10.2)); const s = free[0], K = api().K(); K.path = null; K.hold = null; K.x = s.x; K.y = s.y; K.z = s.sit; K.p.sit = true; K.p.fx = s.fx; K.p.fy = s.fy; K.p.moving = false; kseat = s; return true; }
  function kingStand() { if (!kseat) return; const K = api().K(), n = api().nearest(kseat.x, kseat.y, INN.Z, 1.6); kseat = null; K.p.sit = false; if (n) { K.x = n[0]; K.y = n[1]; K.z = n[2]; } }
  addEventListener('pointerdown', e => { if (kseat && e.target && e.target.tagName === 'CANVAS') kingStand(); }, true);
  let pat = [], srv = null, innClock = 0, hush = 0, chatT = 4, queue = [], songT = 0, songI = 0, firstSync = true, lastK = null;
  const seats = () => Castle.areas.boar.seats || [];
  function sprite(c, x, y, z) { const L = c.look, m = api().mkStaff({ role: L.role || 'villager', name: c.name, at: [x, y, z], top: c.top, fem: c.fem, hat: L.hat, apron: !!L.apron }, c.idx + 11); m.ctl = true; m.cit = c; m.inn = true; m.speed = c.speed || 1.2; m.doing = '';
    Object.assign(m.p, { child: c.age === 'child', skin: c.skin, hair: c.hair, bot: c.bot, hat: c.hat, hatc: c.hatc, phase: c.idx * 0.37 }); api().staff().push(m); return m; }
  const sit = p => { const s = p.seat, m = p.m; m.path = null; m.x = s.x; m.y = s.y; m.z = s.sit; m.p.sit = true; m.p.fx = s.fx; m.p.fy = s.fy; p.st = 'sit'; };
  const walk = (m, x, y, Z) => { Z = Z === undefined ? INN.Z : Z; const n = api().nearest(x, y, Z, 1.6); if (!n) return false; const pth = api().findPath(m.x, m.y, n[0], n[1]); if (pth && pth.length) { m.p.sit = false; m.z = Z; m.path = pth; return true; } return false; };
  const STAFF = { innkeeper: 1, alewife: 1, barmaid: 1, potboy: 1 };
  function innSync() {
    const st = api().staff(), h = TF.hour(), open = h >= 10 && h < 22.7;
    const want = TF.list.filter(c => c.at.in && c.at.place === 'tavern' && (c.home !== 'tavern' || open && c.age !== 'child'));
    pat = pat.filter(p => st.indexOf(p.m) >= 0); if (srv && st.indexOf(srv.m) < 0) srv = null;
    const have = new Set(pat.map(p => p.c)); if (srv) have.add(srv.c);
    for (const c of want) { if (have.has(c)) continue;
      if (STAFF[c.job] && !srv) { if (!INN.ok) { INN.ok = true; const n = api().nearest(INN.bar[0], INN.bar[1], INN.Z, 0.6), d = api().nearest(INN.door[0], INN.door[1], INN.Z, 1); if (!n || !d || !api().findPath(n[0], n[1], d[0], d[1])) INN.bar = [106.05, 12.6]; }      // behind the counter if he can get out from there
        srv = { c, m: sprite(c, INN.bar[0], INN.bar[1], INN.Z), st: 'bar', t: 1 }; srv.m.p.fx = 1; srv.m.p.fy = 0.2; continue; }
      const used = new Set(pat.map(p => p.seat)); if (kseat) used.add(kseat); const free = seats().filter(s => !used.has(s)); if (!free.length) break; const seat = free[Math.floor(h2(c.idx, 7) * free.length)];
      const p = { c, seat, m: sprite(c, firstSync ? seat.x : INN.door[0], firstSync ? seat.y : INN.door[1], INN.Z), st: 'walk', mug: firstSync && h2(c.idx, 9) < 0.7 ? 30 + h2(c.idx, 4) * 80 : 0, sip: 3 + h2(c.idx, 2) * 6 };
      if (firstSync || !walk(p.m, seat.x, seat.y)) sit(p); else if (window.Snd) snd('door', INN.door[0], INN.door[1], 2); pat.push(p); }
    for (const p of pat) if (want.indexOf(p.c) < 0 && p.st !== 'leave') { p.st = 'leave'; if (!walk(p.m, INN.door[0], INN.door[1])) p.gone = true; }
    if (srv && want.indexOf(srv.c) < 0) { st.splice(st.indexOf(srv.m), 1); srv = null; }
    firstSync = false;
  }
  function say(lines, a, b) { queue = lines.map((l, i) => ({ m: i & 1 ? b : a, text: l })); chatT = 0.2; }
  function between(a, b) {
    try { if (typeof Talk !== 'undefined' && Talk && Talk.between) { const r = Talk.between(a.c, b.c, Object.assign({ place: 'tavern', hooded: hooded(), kingPresent: !hooded() }, TF.talkCtx ? TF.talkCtx(a.c) : {})); if (Array.isArray(r) && r.length) return r.map(l => typeof l === 'string' ? l : l && (l.text || l.line || l[1])).filter(Boolean); } } catch (e) { }
    if (hooded()) { const t = TF.tier(a.c), pool = CANDID[t >= 3 ? 'hi' : t === 2 ? 'mid' : 'lo']; return pool[Math.floor(Math.random() * pool.length)]; }
    return CHAT[Math.floor(Math.random() * CHAT.length)];
  }
  function notice() {      // the king walks in
    if (hooded() || !pat.length) return; let s = 0; for (const p of pat) s += TF.tier(p.c); const t = Math.round(s / pat.length), K = api().K(); hush = 7; queue = [];
    for (const p of pat) { if (p.st !== 'sit') continue; if (t >= 3) { p.m.p.sit = false; p.m.z = INN.Z; p.up = 2.6; face(p.m, K.x, K.y); } else if (t >= 2) face(p.m, K.x, K.y); else { p.m.p.fx = -(K.x - p.m.x); p.m.p.fy = -(K.y - p.m.y); } }
    const one = pat[Math.floor(Math.random() * pat.length)], esc = TF.escort() | 0; if (TF.bubble) TF.bubble(one.m, t >= 4 ? 'The king! God save him! A health!' : t === 3 ? 'The king, lads. On your feet.' : t === 2 ? (esc ? 'It is the king. And friends.' : '...Majesty.') : '...', 3.4);
    if (srv && t >= 2 && TF.bubble) setTimeout(() => { if (srv) TF.bubble(srv.m, t >= 3 ? 'Your own stool by the fire, sire. I shall wipe it.' : 'What will it be, sire?', 3); }, 1800);
  }
  function innUpdate(dt) {
    innClock -= dt; if (innClock <= 0) { innClock = 1; innSync(); }
    const K = api().K(), hoodNow = hooded(); if (lastK === null) { lastK = hoodNow; setTimeout(notice, 700); }
    if (hush > 0) hush -= dt;
    for (let i = pat.length - 1; i >= 0; i--) { const p = pat[i], m = p.m;
      if (p.st === 'walk' && !m.path) sit(p);
      else if (p.st === 'leave' && (!m.path || p.gone)) { const st = api().staff(), k = st.indexOf(m); if (k >= 0) st.splice(k, 1); pat.splice(i, 1); continue; }
      else if (p.st === 'sit') { if (p.up > 0) { p.up -= dt; if (p.up <= 0) sit(p); } if (p.mug > 0) { p.mug -= dt; p.sip -= dt; if (p.sip < -0.9) p.sip = 5 + Math.random() * 7; } } }
    if (srv) { const m = srv.m; srv.t -= dt;
      if (srv.st === 'bar' && srv.t <= 0) { const dry = pat.filter(p => p.st === 'sit' && p.mug <= 0); if (dry.length) { srv.tgt = dry[Math.floor(Math.random() * dry.length)]; srv.st = 'draw'; srv.t = 1.8; m.p.fx = -1; m.p.fy = -0.4; } else { srv.t = 1.5; m.p.fx = 1; m.p.fy = 0.2; } }
      else if (srv.st === 'draw' && srv.t <= 0) { srv.st = walk(m, srv.tgt.seat.x, srv.tgt.seat.y) ? 'go' : 'bar'; srv.t = 0.5; }
      else if (srv.st === 'go' && !m.path) { if (srv.tgt.st === 'sit') { srv.tgt.mug = 70 + Math.random() * 70; srv.tgt.sip = 1.2; if (hush <= 0 && Math.random() < 0.4 && TF.bubble) TF.bubble(srv.tgt.m, ['Bless you.', 'And one for yourself.', 'On the slate.', 'That is the stuff.'][Math.floor(Math.random() * 4)], 2); } srv.st = 'back'; walk(m, INN.bar[0], INN.bar[1]); }
      else if (srv.st === 'back' && !m.path) { srv.st = 'bar'; srv.t = 1.2; } }
    // talk, and late on a song
    chatT -= dt; const late = TF.hour() >= 20.5 && pat.length >= 3;
    if (queue.length) { if (chatT <= 0 && hush <= 0) { const q = queue.shift(); if (api().staff().indexOf(q.m) >= 0 && TF.bubble) TF.bubble(q.m, q.text, 2.9); chatT = 2.7; } }
    else if (chatT <= 0 && hush <= 0) { chatT = 4 + Math.random() * 5; const s = pat.filter(p => p.st === 'sit'); if (s.length >= 2) { const a = s[Math.floor(Math.random() * s.length)], b = s.filter(q => q !== a).sort((p, q) => Math.hypot(p.m.x - a.m.x, p.m.y - a.m.y) - Math.hypot(q.m.x - a.m.x, q.m.y - a.m.y))[0]; say(between(a, b), a.m, b.m); } }
    if (late && hush <= 0) { songT -= dt; if (songT <= 0) { songT = 3.4; const s = pat.filter(p => p.st === 'sit'), singer = s.find(p => p.c.job === 'minstrel') || s[songI % Math.max(1, s.length)]; if (singer && TF.bubble && !queue.length) { TF.bubble(singer.m, SONG[songI++ % SONG.length], 3.2); chatT = 3.4; } } }
    if (kseat && !K.p.sit) kseat = null;
  }
  function innDraw(t) {
    if (kseat) { const s = kseat; box(s.x + s.fx * 0.5 - 0.04, s.y + s.fy * 0.5 - 0.04, INN.Z + 0.74, 0.09, 0.09, 0.11, 0xc8b088); dot(s.x + s.fx * 0.5, s.y + s.fy * 0.5, INN.Z + 0.87, 0xf4ecd8, 2); }
    for (const p of pat) { if (p.st !== 'sit' || p.mug <= 0) continue; const m = p.m, s = p.seat, up = p.sip < 0 && !(p.up > 0); if (up) box(m.x + s.fx * 0.16 - 0.04, m.y + s.fy * 0.16 - 0.04, m.z + 0.5, 0.09, 0.09, 0.11, 0xb8a078); else box(s.x + s.fx * 0.5 - 0.04, s.y + s.fy * 0.5 - 0.04, INN.Z + 0.74, 0.09, 0.09, 0.11, 0xb8a078); }
    if (srv) { const m = srv.m; if (srv.st === 'draw') { line([INN.tap[0], INN.tap[1], INN.Z + 1.0], [INN.tap[0] + 0.12, INN.tap[1], INN.Z + 0.8], 0xd8a040, 2, true); if (Math.random() < 0.4) puff(INN.tap[0] + 0.12, INN.tap[1], INN.Z + 0.8, 1, 0xf4ecd8, { sp: 0.2, up: 0.2, life: 0.3 }); }
      if (srv.st === 'go' || srv.st === 'draw') { box(m.x + m.p.fx * 0.22 - 0.05, m.y + m.p.fy * 0.22 - 0.05, m.z + 0.95, 0.1, 0.1, 0.12, 0xb8a078); dot(m.x + m.p.fx * 0.22, m.y + m.p.fy * 0.22, m.z + 1.1, 0xf4ecd8, 2); } }
    void t;
  }
  function defineInn() {
    const I = INN, Z = I.Z, use = Site.use, m = Castle.areas.market; if (!m || Castle.areas.boar) return;
    Castle.add('boar', { name: "Underwall · the Boar's Regret", short: "The Boar's Regret", blurb: 'The alehouse on the Market Square: a good fire, benches worn to a shine, and the opinion of the town, nightly.', bounds: [I.X0 - 5, I.Y0 - 5, I.X1 + 5, I.Y1 + 6, Z + 3.4], spawn: [I.door[0], I.door[1], Z], z0: Z, village: true, interior: true, noFringe: true, inn: true, room: true,
      build(a) {
        Kit.floor(I.X0, I.Y0, I.X1, I.Y1, Kit.planks(0x7a5a3c), Z); Kit.floor(I.door[0] - 0.7, I.Y1, I.door[0] + 0.7, I.Y1 + 1.5, Kit.flags(), Z);
        Kit.wallX(I.X0, I.Y0, I.Y1, Z, 2.9, null, {}); Kit.wallY(I.Y0, I.X0, I.X1, Z, 2.9, null, {}); Kit.stub(I.X0, I.Y0, I.X1, I.Y1, Z, { gapsY: [[I.door[0] - 0.6, I.door[0] + 0.6]] });
        use('fireplace', 108.7, I.Y0, Z, { w: 1.9 }); use('stagHead', 106.2, I.Y0, Z, { h: 1.8 }); use('cask', 104.35, 9.1, Z); use('barCounter', 105.15, 10.5, Z, { len: 2.7, face: 'x', stools: false });
        use('feastTable', 106.5, 11.1, Z, { len: 2.3, food: true }); use('feastTable', 109.3, 10.3, Z, { len: 2.3, face: 'x' }); use('roundTable', 106.0, 14.25, Z, { r: 0.42, stools: true }); use('roundTable', 110.3, 14.2, Z, { r: 0.42, stools: true });
        use('chandelier', 108.0, 12.4, Z, { h: 2.5, r: 0.5 }); use('lute', 110.9, 9.5, Z); E.addLight(108.7, 9.9, Z + 0.8, 6.5, [1, 0.6, 0.3], 1.3); E.addLight(105.0, 11.6, Z + 1.6, 3.5, [1, 0.72, 0.4], 0.7);
        a.seats = B.pois.filter(q => q.sit !== undefined && q.x > 105.9).map(q => ({ x: q.x, y: q.y, sit: q.sit, fx: q.fx || 0, fy: q.fy || 1 })); B.pois.length = 0;
        Kit.portal(I.door[0], I.Y1 + 1.2, Z, { to: 'market', at: 'boar', name: 'door', label: 'Market Square', r: 0.55, ex: I.door[0], ey: I.door[1] });
      } });
    const ob = m.build; m.build = function (a) { ob(a); Kit.portal(I.door[0], I.Y1 + 0.8, Z, { to: 'boar', at: 'door', name: 'boar', label: "The Boar's Regret", r: 0.5, ex: I.door[0], ey: I.Y1 + 1.9 }); };
    // the tavern's counter is now indoors, and there is more to do at it
    if (typeof TownShops !== 'undefined') { const p = TownShops.PLACES.find(q => q.id === 'tavern'); if (p) { p.a = 'boar'; p.xyz = [105.95, 11.9, Z]; p.name = 'The counter'; p._p = null;
      p.items.push({ t: 'Sit by the fire and listen', cost: 0, fx: { spirits: 5, rest: 4 }, mins: 30, listen: true, out: 'You take the stool by the hearth and say nothing for half an hour. It is remarkable what a room will tell a man who is not asking.' }); }
      TownShops.on((pl, it) => { try { if (typeof Talk !== 'undefined' && Talk && Talk.react) Talk.react(it.flag && it.flag.indexOf('gift_') === 0 ? 'gift' : 'purchase', { who: pl.name, text: it.t }); } catch (e) { } });
      TownShops.on((pl, it) => { if (pl.id !== 'tavern' || !api().cur() || api().cur().id !== 'boar') return;
        if (it.once === 'round') { for (const q of pat) { q.mug = 90 + Math.random() * 60; q.sip = -0.1 - Math.random() * 0.5; } const s = pat.filter(q => q.st === 'sit'); if (s.length && TF.bubble) { TF.bubble(s[0].m, hooded() ? 'A health to the stranger!' : 'The king! The king!', 3); if (s[1]) setTimeout(() => TF.bubble(s[1].m, 'And his purse, long may it open!', 3), 900); } hush = 0; }
        if (it.listen) { hush = 0; chatT = 0.3; queue = []; }
        if (it.once !== 'round') kingSit(); }); }
  }

  /* ---------------- 3. the king passes ---------------- */
  const dog = { x: 0, y: 0, z: 0, fx: 1, fy: 0, on: false, wag: 0, sat: 0 };
  let turnT = 0, tag = [];
  function passing(dt, a) {
    const K = api().K(), esc = TF.escort() | 0, hood = hooded(); turnT -= dt;
    if (turnT <= 0) { turnT = 0.35; if (!hood) { const R = esc ? 6.5 : 4.5;
      for (const m of api().staff()) { const c = m.cit; if (!c || m.path || m.inn || c.busy > 0) continue; const d = Math.hypot(m.x - K.x, m.y - K.y); if (d > R || d < 0.3) continue; if (TF.atWork(c) && d > 2.2) continue; if (TF.tier(c) >= 1) { if (h2(c.idx, Math.floor(api().time() / 4)) < 0.75) face(m, K.x, K.y); } }
      // children fall in behind him for a while (fewer when he has steel about him)
      tag = tag.filter(q => q.t > 0 && q.m.cit && api().staff().indexOf(q.m) >= 0);
      if (tag.length < (esc ? 1 : 3)) for (const m of api().staff()) { const c = m.cit; if (!c || c.age !== 'child' || m.inn || c.route.length || (c.tagCool || 0) > api().time() || TF.tier(c) < 2 || tag.some(q => q.m === m)) continue; if (Math.hypot(m.x - K.x, m.y - K.y) < 4.5 && Math.abs(m.z - K.z) < 1) { tag.push({ m, t: 22 + Math.random() * 10, k: tag.length }); c.tagCool = api().time() + 150; if (tag.length >= (esc ? 1 : 3)) break; } }
      for (const q of tag) { q.m.cit.busy = 0.8; const back = (esc ? 2.6 : 1.3) + q.k * 0.7, tx = K.x - (K.p.fx || 0) * back + (q.k - 1) * 0.5 * (K.p.fy || 0), ty = K.y - (K.p.fy || 1) * back - (q.k - 1) * 0.5 * (K.p.fx || 0); if (Math.hypot(q.m.x - tx, q.m.y - ty) > 0.9) { const n = api().nearest(tx, ty, K.z, 1.5), p = n && api().findPath(q.m.x, q.m.y, n[0], n[1]); if (p && p.length < 60) { q.m.path = p; q.m.p.sit = false; } } }
    } else tag = []; }
    for (const q of tag) q.t -= dt;
    // the dog: belongs to nobody, follows the king
    if (!a._tg) { dog.on = false; return; }
    const tx = K.x - (K.p.fx || 0) * 1.1 + 0.5, ty = K.y - (K.p.fy || 1) * 1.1 + 0.4, d = Math.hypot(tx - dog.x, ty - dog.y);
    if (!dog.on || d > 9) { const n = api().nearest(tx, ty, K.z, 2.5); if (n) { dog.x = n[0]; dog.y = n[1]; dog.z = n[2]; dog.on = true; } return; }
    if (d > 0.7) { const sp = Math.min(d * 1.8, 3.6) * dt, nx = dog.x + (tx - dog.x) / d * sp, ny = dog.y + (ty - dog.y) / d * sp, nz = api().zAt(nx, ny); if (nz === nz && Math.abs(nz - dog.z) < 0.45) { dog.fx = (tx - dog.x) / d; dog.fy = (ty - dog.y) / d; dog.x = nx; dog.y = ny; dog.z = nz; dog.sat = 0; } else if (d > 4) { const n = api().nearest(tx, ty, K.z, 2); if (n) { dog.x = n[0]; dog.y = n[1]; dog.z = n[2]; } } } else dog.sat += dt;
    dog.wag += dt * (dog.sat > 0.3 ? 12 : 6);
  }
  function drawDog() {
    if (!dog.on) return; const ax = Math.abs(dog.fx) > Math.abs(dog.fy), s = (ax ? dog.fx : dog.fy) >= 0 ? 1 : -1, x = dog.x, y = dog.y, z = dog.z, c = 0x8a5a34, run = dog.sat < 0.1, lg = run ? Math.sin(dog.wag * 2) * 0.05 : 0, hz = dog.sat > 1.2 ? 0.1 : 0.16;
    const L = (u, v, w, d, zz, hh, col) => ax ? box(x + u * s - (s < 0 ? w : 0), y + v, z + zz, w, d, hh, col) : box(x + v, y + u * s - (s < 0 ? w : 0), z + zz, d, w, hh, col);
    L(-0.2 + lg, -0.07, 0.05, 0.05, 0, hz, 0x6a4424); L(0.15 - lg, -0.07, 0.05, 0.05, 0, 0.16, 0x6a4424); L(-0.22, -0.08, 0.44, 0.16, hz, 0.15, c); L(0.2, -0.07, 0.15, 0.14, 0.26, 0.14, 0x9a6a40); L(0.33, -0.04, 0.07, 0.08, 0.27, 0.07, 0x3a2a1a);
    const w = Math.sin(dog.wag) * 0.07; if (ax) line([x - 0.22 * s, y, z + hz + 0.12], [x - 0.34 * s, y + w, z + hz + 0.3], c, 2); else line([x, y - 0.22 * s, z + hz + 0.12], [x + w, y - 0.34 * s, z + hz + 0.3], c, 2);
  }

  /* ---------------- 4. the realm shows in the town ---------------- */
  // Reserved plots for public works. state 'building' draws scaffolding, 'done' the finished thing. Overlays: nothing is re-baked.
  // The ids and districts are those of Realm.WORKS (game_realm.js), so Realm.look().works can be drawn as it comes.
  const WORKS = Village.WORKS = {
    hall:      { district: 'market',   name: 'the roofed market hall',          at: [108.3, 34.6], w: 7.2, d: 2.1, kind: 'roof', h: 3.0 },
    conduit:   { district: 'market',   name: 'the stone conduit and trough',    at: [99.6, 36.0],  w: 1.3, d: 1.3, kind: 'conduit' },
    watch:     { district: 'smithrow', name: 'the watch-house',                 at: [154.6, 27.4], w: 2.4, d: 2.0, kind: 'house' },
    forge:     { district: 'smithrow', name: 'the second forge and arms rack',  at: [144.2, 15.0], w: 1.5, d: 1.3, kind: 'forge' },
    loft:      { district: 'mill',     name: 'the loft by the tithe barn',      at: [99.1, 58.5],  w: 1.5, d: 2.0, kind: 'barn' },
    wheel:     { district: 'mill',     name: 'the second mill wheel',           at: [98.6, 69.6],  w: 1.6, d: 1.2, kind: 'wheel' },
    infirmary: { district: 'highst',   name: 'the sick-house',                  at: [184.9, 27.9], w: 2.4, d: 1.8, kind: 'house' },
    gate:      { district: 'highst',   name: 'the East Gate mended',            at: [202.2, 24.6], w: 1.2, d: 3.4, kind: 'wall' },
    bridge:    { district: 'quay',     name: 'the timber bridge and wharf',     at: [143.6, 80.6], w: 3.6, d: 1.4, kind: 'deck' },
    school:    { district: 'church',   name: 'the almshouse school',            at: [208.0, -20.4], w: 2.2, d: 1.8, kind: 'house' },
    beacon:    { district: 'church',   name: 'the fire-basket of All Hallows',  at: [188.4, -18.6], w: 1.0, d: 1.0, kind: 'beacon' },
    charter:   { district: 'green',    name: 'the charter post and fair hall',  at: [194.6, 76.6], w: 3.0, d: 2.2, kind: 'roof' },
    row:       { district: 'green',    name: 'Fen Row',                         at: [184.6, 77.6], w: 7.0, d: 4.6, kind: 'row' },
  };
  const DEF = { stalls: 1, goods: 1, crowd: 1, sick: 0, beggars: 0.1, guards: 0.3, lamps: 1, banners: 'none', smoke: 1, refugees: 0, repair: 0, works: {}, mood: 'plain' };
  let look = Object.assign({}, DEF), forced = false, lookT = 0, extras = [], extrasFor = null;
  Village.look = look;
  Village.dress = function (lk, keep) { look = Object.assign({}, DEF, lk || {}); look.works = Object.assign({}, (lk && lk.works) || {}); if (keep !== false) forced = !!lk; Village.look = look;
    extrasFor = null; setOut(); return look; };
  // how many of the idle are out: the crowd level, less in a fever, and nobody after the curfew hour
  function setOut() { const h = TF.hour(), cf = look.curfew | 0, shut = cf >= 2 ? (h >= 18.5 || h < 5.5) : cf === 1 ? (h >= 22 || h < 5) : false; TF.out = shut ? 0 : Math.max(0.15, Math.min(1, (0.25 + 0.75 * look.crowd) * (1 - 0.5 * look.sick) * (look.fever ? 0.6 : 1))); }
  function readRealm() {
    if (forced) return; let lk = null; try { if (typeof Realm !== 'undefined' && Realm && Realm.look) lk = Realm.look(); } catch (e) { }
    if (!lk) { const d = TF.day(); lk = { banners: d >= 29 ? 'mourning' : 'none' }; }      // without the realm module: only the mourning for the Chamberlain, Ambrose Thistlewood, after day 28
    Village.dress(lk, false);
  }
  try { if (typeof Realm !== 'undefined' && Realm && Realm.on) Realm.on('change', () => { lookT = 0; }); } catch (e) { }
  const workState = id => { const w = look.works && look.works[id], st = !w ? 'none' : typeof w === 'string' ? w : w.state || 'none'; return st === 'halted' ? 'building' : st; };
  const housed = () => !!look.housed || workState('row') === 'done';

  /* Finished works are built into the district the next time it is baked (they then cast shadows, take the
   * light and stand in the way like any other building). Until that bake the flat overlay of built() stands in:
   * castle.js keeps its bake cache to itself, so a work finished while the king is standing in the district
   * only becomes solid when he next comes back to it. */
  function bakeWork(a, id, W) {
    const x = W.at[0], y = W.at[1], w = W.w, d = W.d, k = W.kind, F = Site.feat, flat = T.flat, wood = c => ({ side: T.wood, P: { c } }), stone = (seed, tint, top) => ({ side: T.facade, P: { mat: 'stone', seed, tint }, top: flat(top || 0x9a958a) });
    const zl = zOf(a, x + w / 2, y + d / 2), GPW = (seed, pl) => ({ mat: 'timber', seed, plaster: pl || 0x8a6a48, beam: 0x4d3528 });
    if (k === 'house') { B.house({ x, y, w, d, floors: 0, h0: 1.75, seed: 40 + (x | 0), plaster: 0xe9dcc0, shutter: 0x4a6688, roof: id === 'watch' ? T.ROOF_SLATE : T.ROOF_RED, axis: 'x', base: id === 'watch' ? 'stone' : 'timber', fx: [F.win(0.5)], fy: [F.door(0.3), F.win(0.74)] }); B.block(x, y, w, d);
      if (id === 'watch') { B.lamp(x + w + 0.5, y + d + 0.4); } if (id === 'infirmary') B.box(x + w * 0.62, y + d, 1.15, 0.5, 0.04, 0.4, { side: (s, t) => (Math.abs(s - 0.5) < 0.12 || Math.abs(t - 0.5) < 0.14 ? 0xb01818 : 0xf0ece0), noShadow: true }); }
    else if (k === 'barn') { B.box(x, y, 0, w, d, 1.9, wood(0x8a6a44)); B.gable(x, y, 1.9, w, d, 0.8, 'y', { P: { pal: T.ROOF_BROWN, seed: 5 }, GP: GPW(51) }); B.box(x + w * 0.3, y + d, 0, 0.55, 0.03, 1.0, { side: flat(0x3a2a1c), noShadow: true }); B.box(x + w / 2 - 0.04, y + d, 1.78, 0.08, 0.55, 0.08, wood(0x5a4026)); B.box(x + w / 2 - 0.12, y + d + 0.4, 1.3, 0.24, 0.2, 0.3, { side: flat(0xc9b48a), top: flat(0xd8c8a0) }); B.block(x, y, w, d); }
    else if (k === 'roof') { const hh = W.h || 1.9; for (const q of [[x, y], [x + w - 0.18, y], [x, y + d - 0.18], [x + w - 0.18, y + d - 0.18]]) B.box(q[0], q[1], 0, 0.18, 0.18, hh, wood(0x7a5a36)); B.gable(x - 0.12, y - 0.12, hh, w + 0.24, d + 0.24, 0.75, 'x', { P: { pal: T.ROOF_SLATE, seed: 9 }, GP: GPW(52) });
      if (id !== 'charter') { for (const q of [[x, y], [x + w - 0.18, y], [x, y + d - 0.18], [x + w - 0.18, y + d - 0.18]]) B.block(q[0], q[1], 0.18, 0.18); return true; }      // the market hall stands over the stalls: only its posts are in the way
      B.box(x + 0.5, y + 0.5, 0, w - 1.0, 0.5, 0.5, { side: T.wood, P: { c: 0x8a6444 }, top: T.woodTop });      // the reeve's table under it
      B.box(x + w / 2 - 0.08, y + d + 0.55, 0, 0.16, 0.16, 1.55, wood(0x6a4a34)); B.box(x + w / 2 - 0.32, y + d + 0.71, 0.9, 0.64, 0.04, 0.5, { side: (s, t) => (t > 0.15 && t < 0.85 && Math.floor(t * 9) % 2 && s > 0.12 && s < 0.88 ? 0x4a4038 : 0xe8dcb8), noShadow: true }); B.box(x + w / 2 - 0.05, y + d + 0.75, 0.84, 0.1, 0.02, 0.12, { side: flat(0xb01818), noShadow: true });
      B.block(x, y, w, d); B.block(x + w / 2 - 0.3, y + d + 0.5, 0.6, 0.3); }
    else if (k === 'conduit') { B.box(x, y, 0, w, d, 0.5, stone(3, 0xb0aca4, 0xb8b4aa)); B.box(x + 0.12, y + 0.12, 0.47, w - 0.24, d - 0.24, 0.05, { side: flat(0x3f7fae), top: (s, t) => (h2(Math.floor(s * 40), Math.floor(t * 40)) < 0.12 ? 0x9fd0e8 : 0x4a8ab8), noShadow: true }); B.box(x + w / 2 - 0.16, y + d / 2 - 0.16, 0.5, 0.32, 0.32, 1.0, stone(5, 0xa8a49c, 0xb0aca4)); B.box(x + w / 2 - 0.22, y + d / 2 - 0.22, 1.5, 0.44, 0.44, 0.1, stone(6, 0x98948c, 0xb8b4aa)); B.box(x + w / 2 + 0.16, y + d / 2 - 0.03, 1.1, 0.16, 0.06, 0.06, { side: flat(0x8a6a2a) }); B.box(x + w / 2 - 0.03, y + d / 2 + 0.16, 1.1, 0.06, 0.16, 0.06, { side: flat(0x8a6a2a) }); B.block(x, y, w, d); }
    else if (k === 'beacon') { B.box(x + 0.1, y + 0.1, 0, w - 0.2, d - 0.2, 2.6, stone(8, 0xa29e94)); B.box(x, y, 2.6, w, d, 0.14, stone(9, 0x7a766e, 0x8a867c)); B.box(x + 0.26, y + 0.26, 2.74, w - 0.52, d - 0.52, 0.3, { side: (s, t) => (Math.floor(s * 8) % 2 ? 0x30303a : 0x4a3a30), top: flat(0x2a2420) }); B.box(x + w, y + d * 0.4, 0, 0.1, 0.1, 2.5, wood(0x6a4a2a)); for (let i = 1; i < 9; i++) B.box(x + w, y + d * 0.4 - 0.12, i * 0.28, 0.06, 0.34, 0.04, wood(0x7a5a34)); E.addLight(x + w / 2, y + d / 2, zl + 3.2, 7.5, [1, 0.62, 0.26], 1.3); B.block(x, y, w + 0.15, d); }
    else if (k === 'deck') { B.box(x, y, 0, w, d, 0.12, { side: flat(0x6a4a34), top: (s, t) => T.planks(t, s, 0x9a7650), noShadow: true }); for (let i = 0; i < 4; i++) { B.box(x + 0.1 + i * (w - 0.34) / 3, y + d - 0.14, 0, 0.14, 0.14, 0.62, wood(0x6a4a2a)); B.box(x + 0.1 + i * (w - 0.34) / 3, y, 0, 0.14, 0.14, 0.62, wood(0x6a4a2a)); } B.box(x + 0.1, y + d - 0.1, 0.5, w - 0.2, 0.06, 0.07, wood(0x8a6a44)); B.box(x + 0.1, y + 0.04, 0.5, w - 0.2, 0.06, 0.07, wood(0x8a6a44)); B.box(x + w + 0.15, y + 0.2, 0, 0.45, 0.45, 0.4, { side: T.wood, P: { c: 0xa8824a }, top: T.woodTop }); B.block(x, y - 0.05, w, 0.2); B.block(x, y + d - 0.15, w, 0.2); B.block(x + w + 0.15, y + 0.2, 0.45, 0.45); }
    else if (k === 'wheel') { B.box(x, y, 0, w, d, 1.3, wood(0x7a5a36)); B.gable(x, y, 1.3, w, d, 0.6, 'y', { P: { pal: T.ROOF_BROWN, seed: 12 }, GP: GPW(53) }); B.box(x + w, y + d / 2 - 0.06, 0.64, 0.14, 0.12, 0.12, { side: flat(0x3a3028) }); B.block(x, y, w + 0.2, d); }
    else if (k === 'wall') { B.box(x, y, 0, 0.4, d, 1.5, stone(11, 0xc6c2b8, 0xd0ccc2)); B.box(x - 0.06, y - 0.06, 1.5, 0.52, d + 0.12, 0.12, stone(12, 0xb0aca4, 0xc0bcb2)); for (let i = 0; i < 3; i++) B.box(x + 0.4, y + 0.3 + i * (d - 0.9) / 2, 0, 0.3, 0.3, 0.9 - i * 0.02, stone(14 + i, 0xb8b4aa, 0xc6c2b8)); B.block(x, y, 0.75, d); }
    else if (k === 'forge') { B.box(x, y, 0, w, d, 0.7, stone(13, 0x8a857c, 0x4a4440)); B.box(x + 0.25, y + 0.25, 0.7, w - 0.5, d - 0.5, 0.05, { side: T.emis ? T.emis(0xff8a30) : flat(0xff8a30), top: T.emis ? T.emis(0xffb040) : flat(0xffb040), noShadow: true }); B.box(x, y, 0.7, w, 0.16, 1.5, stone(15, 0x7a756c)); B.box(x + w + 0.2, y, 0, 0.12, 1.2, 1.1, wood(0x6a4a2a)); for (let i = 0; i < 5; i++) B.box(x + w + 0.32, y + 0.13 + i * 0.22, 0.2, 0.03, 0.06, 0.85, { side: flat(0xc8ccd4), noShadow: true }); E.addLight(x + w / 2, y + d / 2 + 0.3, zl + 1.1, 3.6, [1, 0.55, 0.22], 1.0); B.block(x, y, w, d); B.block(x + w + 0.2, y, 0.2, 1.2); }
    else if (k === 'row') { for (let i = 0; i < 6; i++) { const hx = x + (i % 3) * 2.6, hy = y + ((i / 3) | 0) * 2.6; B.box(hx, hy, 0, 1.6, 1.1, 0.95, { side: T.facade, P: { mat: 'timber', seed: 60 + i, plaster: [0xd8ccb0, 0xe2d6b8, 0xcfc4a4][i % 3] }, noTop: true }); B.gable(hx, hy, 0.95, 1.6, 1.1, 0.55, 'x', { P: { pal: T.ROOF_BROWN, seed: 20 + i }, GP: GPW(54 + i, 0xd8ccb0), ov: 0.14 }); B.box(hx + 0.55, hy + 1.1, 0, 0.42, 0.03, 0.72, { side: flat(0x3a2a1c), noShadow: true }); B.block(hx, hy, 1.6, 1.1); } }
    else return false;
    return true;
  }
  Village.extra = function (a) { a._bk = {}; for (const id in WORKS) { const W = WORKS[id]; if (W.district !== a.id || workState(id) !== 'done') continue; try { if (bakeWork(a, id, W)) a._bk[id] = 1; } catch (e) { if (window.console) console.warn('work not baked', id, e); } } };
  // what still moves on a baked work
  function alive(W, x, y, z, t) { const w = W.w, d = W.d;
    if (W.kind === 'conduit') { if (Math.random() < 0.6) puff(x + w / 2 + 0.3, y + d / 2, z + 1.1, 1, 0xcfeef6, { sp: 0.15, up: 0.05, g: 3, life: 0.4 }); if (Math.random() < 0.6) puff(x + w / 2, y + d / 2 + 0.3, z + 1.1, 1, 0xcfeef6, { sp: 0.15, up: 0.05, g: 3, life: 0.4 }); }
    else if (W.kind === 'beacon') { if (NK < 1 || look.fever || look.curfew) { box(x + 0.32, y + 0.32, z + 3.02, 0.36, 0.36, 0.22 + Math.random() * 0.2, 0xff9a30, true); if (Math.random() < 0.5) puff(x + 0.5, y + 0.5, z + 3.3, 1, 0xffd070, { sp: 0.3, up: 1.2, g: 0.2, life: 0.6, raw: true }); } }
    else if (W.kind === 'wheel') { const cx = x + w + 0.16, cy = y + d / 2; for (let i = 0; i < 8; i++) { const an = t * 1.4 + i * Math.PI / 4; line([cx, cy, z + 0.7], [cx, cy + Math.cos(an) * 0.6, z + 0.7 + Math.sin(an) * 0.6], 0x5a4026, 2); dot(cx, cy + Math.cos(an) * 0.6, z + 0.7 + Math.sin(an) * 0.6, 0x7a5a36, 3); } if (Math.random() < 0.4) puff(cx, cy + 0.5, z + 0.15, 1, 0xdfeef4, { sp: 0.4, up: 0.5, life: 0.4 }); }
    else if (W.kind === 'forge') { if (Math.random() < 0.25) puff(x + w / 2, y + d / 2, z + 0.8, 1, 0xffb040, { up: 1.3, g: 0.4, life: 0.5, sp: 0.4, raw: true }); }
    else if (W.kind === 'house' && NK < 1) box(x + w, y + d * 0.42, z + 0.85, 0.03, 0.3, 0.3, 0xffc860, true);
  }
  // sprites the dressing adds: beggars, guards, refugees, the dole queue
  function extra(a, role, name, x, y, o) { const z = zOf(a, x, y), n = api().nearest(x, y, z, 2); if (!n) return; const m = api().mkStaff(Object.assign({ role, name, at: [n[0], n[1], n[2]] }, o || {}), 400 + extras.length); m.ctl = true; m.dress = true; if (o && o.sit) m.p.sit = true; if (o && o.face) { m.p.fx = o.face[0]; m.p.fy = o.face[1]; } api().staff().push(m); extras.push(m); }
  const pkey = a => a.id + '|' + JSON.stringify([look.beggars, look.guards, look.refugees, look.sick, look.queue, look.levy, (look.posted || []).length]);
  const RAG = [0x5a4a36, 0x4a4438, 0x6a5a48, 0x3e3a34];
  function people(a) {
    const st = api().staff(); for (const m of extras) { const i = st.indexOf(m); if (i >= 0) st.splice(i, 1); } extras = []; extrasFor = pkey(a);
    if (!a._tg) return; const sp = a.spawn, pts = (a.portals || []).map(q => [q.ex === undefined ? q.x : q.ex, q.ey === undefined ? q.y : q.ey]);
    const nb = Math.round(look.beggars * 5), ng = Math.round(look.guards * 3);
    for (let i = 0; i < nb; i++) { const q = pts[i % Math.max(1, pts.length)] || sp; extra(a, 'villager', 'Beggar', q[0] + 1.2 + (i >> 1) * 0.8, q[1] + (i & 1 ? 1.3 : -1.3), { sit: true, top: RAG[i % 4], hat: 0 }); }
    for (let i = 0; i < ng; i++) { const q = i ? pts[(i - 1) % Math.max(1, pts.length)] || sp : sp; extra(a, 'guard', 'Watchman', q[0] + (i ? 0.9 : -2.2), q[1] + (i ? -0.9 : -1.6), { face: [0.6, 0.8] }); }
    if (a.id === 'green') for (let i = 0; i < Math.round((look.levy || 0) * 8); i++) extra(a, 'guard', 'Townsman at drill', 186.4 + (i % 4) * 1.1, 66.4 + ((i / 4) | 0) * 1.2, { face: [0, -1] });      // the levy drilling by the maypole
    (look.posted || []).filter(q => q.district === a.id).forEach((q, i) => extra(a, 'noble', q.who, sp[0] + 1.6 + i * 1.1, sp[1] - 1.8, { name: q.who, doing: q.task }));      // named people of the castle posted to a task here
    if (a.id === 'quay' && look.refugees > 0.5) for (let i = 0; i < 3; i++) extra(a, 'villager', 'Refugee', 146 + i * 3 + 1.4, 79.4, { sit: true, top: RAG[i % 4] });
    if (a.id === 'green') for (let i = 0; i < Math.round(look.refugees * 6); i++) extra(a, 'villager', 'Refugee', 184.6 + (i % 3) * 2.6 + 1.5, 77.6 + ((i / 3) | 0) * 2.6 + 1.3, { sit: i & 1, top: RAG[(i + 1) % 4], fem: !(i % 3) });
    if (a.id === 'mill' && dole()) { const n = 3 + Math.round((look.queue === undefined ? 0.6 : look.queue) * 5); for (let i = 0; i < n; i++) extra(a, i === 0 ? 'guard' : 'villager', i === 0 ? 'Almoner\'s man' : 'In the dole queue', i === 0 ? 96.2 : 97.4, i === 0 ? 58.0 : 58.9 + i * 0.75, { top: RAG[i % 4], face: i === 0 ? [0.4, 1] : [0, -1], fem: !(i % 3) }); }
  }
  const dole = () => (look.queue === undefined ? look.beggars > 0.5 || look.refugees > 0.3 : look.queue > 0);      // the dole table by the tithe barn
  // a mark on a house front, by its door: a banner strip or a sick-house cross
  function onFront(a, b, fn) { const dx = b.door[2] || 0, dy = b.door[3] || 0, wx = b.door[0] + dx * 0.62, wy = b.door[1] + dy * 0.62, z = zOf(a, b.door[0], b.door[1]), alongX = Math.abs(dy) > Math.abs(dx); fn((u, zz, c) => dot(alongX ? wx + u : wx, alongX ? wy : wy + u, z + zz, c, 2), z, wx, wy); }
  const FEST = [0xc83a2e, 0xe8c040, 0x2e5aa8, 0x3a8a4a];
  function tent(x, y, z, i) { const c = [0xb8a888, 0xa89878, 0xc0b498][i % 3]; for (let u = 0; u <= 1.5; u += 1 / 34) for (let s = 0; s <= 1; s += 1 / 40) { dot(x + u, y + 0.55 + s * 0.55, z + 0.85 * (1 - s), c, 1); } for (let s = 0; s <= 1; s += 1 / 36) for (let v = -s; v <= s; v += 1 / 30) dot(x + 1.5, y + 0.55 + v * 0.55, z + 0.85 * (1 - s), Math.abs(v) < 0.18 * s ? 0x3a3028 : 0x988868, 1); line([x, y + 0.55, z + 0.85], [x + 1.5, y + 0.55, z + 0.85], 0x6a5a48, 1); }
  function scaffold(x, y, z, w, d, hh) { const P = 0x8a6a40; for (const q of [[x, y], [x + w, y], [x, y + d], [x + w, y + d]]) line([q[0], q[1], z], [q[0], q[1], z + hh], P, 2); for (let l = 1; l <= Math.floor(hh / 0.9); l++) { const zz = z + l * 0.9; line([x, y + d, zz], [x + w, y + d, zz], P, 2); line([x + w, y, zz], [x + w, y + d, zz], P, 2); line([x, y, zz], [x + w, y, zz], P, 1); line([x, y, zz], [x, y + d, zz], P, 1); if (l & 1) line([x, y + d, zz - 0.9], [x + w, y + d, zz], 0x7a5a34, 1); }
    box(x + 0.1, y + d - 0.3, z + 0.9, w - 0.2, 0.3, 0.05, 0xb89868); box(x + w + 0.3, y + 0.2, z, 1.2, 0.3, 0.14, 0xa8824a); box(x + w + 0.35, y + 0.55, z, 1.1, 0.3, 0.12, 0x98743e); box(x - 0.6, y + d * 0.4, z, 0.4, 0.4, 0.3, 0x9a968c); }
  function roof(x, y, z, w, d, c) { for (let i = 0; i < 4; i++) box(x - 0.15 + i * 0.02, y - 0.15 + i * d * 0.13, z + i * 0.16, w + 0.3 - i * 0.04, d + 0.3 - i * d * 0.26, 0.16, i & 1 ? c : tone0(c, 0.92)); }
  const tone0 = (c, k) => ((Math.min(255, (c >> 16 & 255) * k) << 16) | (Math.min(255, (c >> 8 & 255) * k) << 8) | Math.min(255, (c & 255) * k));
  function built(W, x, y, z, t) { const w = W.w, d = W.d;
    if (W.kind === 'house' || W.kind === 'barn') { const hh = W.kind === 'barn' ? 1.9 : 1.6; box(x, y, z, w, d, hh, W.kind === 'barn' ? 0x8a6a44 : 0xd8ccb0); box(x + w * 0.4, y + d, z, 0.5, 0.04, 0.95, 0x5a3a22); box(x + w, y + d * 0.35, z + 0.8, 0.04, 0.4, 0.4, NK < 1 ? 0xffc860 : 0x4a5a6a, NK < 1); roof(x, y, z + hh, w, d, W.kind === 'barn' ? 0xc8a850 : 0xa8482e); }
    else if (W.kind === 'roof') { for (const q of [[x, y], [x + w - 0.16, y], [x, y + d - 0.16], [x + w - 0.16, y + d - 0.16]]) box(q[0], q[1], z, 0.16, 0.16, W.h || 1.9, 0x7a5a36); roof(x, y, z + (W.h || 1.9), w, d, 0x8a8a92); }
    else if (W.kind === 'conduit') { box(x, y, z, w, d, 0.5, 0xa8a49c); box(x + 0.12, y + 0.12, z + 0.5, w - 0.24, d - 0.24, 0.02, 0x4a8ab8); box(x + w / 2 - 0.14, y + d / 2 - 0.14, z + 0.5, 0.28, 0.28, 0.9, 0x98948c); if (Math.random() < 0.5) puff(x + w / 2 + 0.2, y + d / 2 + 0.2, z + 1.2, 1, 0xcfeef6, { sp: 0.3, up: 0.2, life: 0.45 }); }
    else if (W.kind === 'beacon') { box(x + 0.1, y + 0.1, z, w - 0.2, d - 0.2, 2.6, 0x9a968c); box(x, y, z + 2.6, w, d, 0.14, 0x6a665e); if (NK < 1 || Math.floor(t * 6) % 3) { box(x + 0.3, y + 0.3, z + 2.74, 0.4, 0.4, 0.3 + Math.random() * 0.2, 0xff9a30, true); if (Math.random() < 0.5) puff(x + 0.5, y + 0.5, z + 3.1, 1, 0xffd070, { sp: 0.3, up: 1.2, g: 0.2, life: 0.6, raw: true }); } }
    else if (W.kind === 'deck') { box(x, y, z + 0.02, w, d, 0.1, 0x9a7a4a); for (let i = 0; i < 3; i++) box(x + 0.2 + i * (w - 0.6) / 2, y + d - 0.2, z, 0.14, 0.14, 0.5, 0x6a4a2a); box(x + 0.2, y + 0.2, z + 0.12, 0.4, 0.4, 0.36, 0xa8824a); }
    else if (W.kind === 'wheel') { box(x, y, z, w, d, 1.3, 0x7a5a36); roof(x, y, z + 1.3, w, d, 0x6a5a40); const cx = x + w + 0.1, cy = y + d / 2; for (let i = 0; i < 8; i++) { const an = t * 1.4 + i * Math.PI / 4; line([cx, cy, z + 0.7], [cx, cy + Math.cos(an) * 0.6, z + 0.7 + Math.sin(an) * 0.6], 0x5a4026, 2); } }
    else if (W.kind === 'wall') { box(x, y, z, 0.3, d, 0.2, 0xb0aca4); }
    else if (W.kind === 'forge') { box(x, y, z, w, d, 0.7, 0x8a857c); box(x + 0.3, y + 0.3, z + 0.7, w - 0.6, d - 0.6, 0.06, Math.floor(t * 7) & 1 ? 0xff9a30 : 0xffc050, true); box(x + w + 0.2, y, z, 0.12, 1.2, 1.1, 0x6a4a2a); for (let i = 0; i < 5; i++) line([x + w + 0.34, y + 0.15 + i * 0.22, z + 0.2], [x + w + 0.34, y + 0.15 + i * 0.22, z + 1.05], 0xc8ccd4, 1); }
  }
  // look.repair: 0 sound .. 1 breached. Shored-up fronts and boarded windows; rubble and props at the East Gate and under the castle wall.
  function rubble(x, y, z, n, sd) { for (let i = 0; i < n; i++) { const s = 0.16 + h2(sd, i) * 0.26; box(x + h2(i, sd) * 1.5, y + h2(i + 9, sd) * 1.1, z, s, s, s * 0.7, [0x9a968c, 0x8a867c, 0xa8a49a, 0x7a766e][i % 4]); } }
  function drawRepair(a) {
    const rp = look.repair || 0; if (rp < 0.12) return; let i = 0;
    for (const k in VB) { const b = VB[k]; if (b.area !== a.id || b.kind === 'out' || !b.door) continue; i++; if (h2(i, 31) > rp * 0.55) continue;
      onFront(a, b, (P, z, wx, wy) => { const alongX = Math.abs(b.door[3] || 0) > Math.abs(b.door[2] || 0), ox = alongX ? 0 : -(b.door[2] || 0), oy = alongX ? -(b.door[3] || 0) : 0;
        for (let s = 0; s <= 1; s += 0.02) { const u = 1.05, out = (1 - s) * 0.95; dot(wx + (alongX ? u : 0) + ox * out, wy + (alongX ? 0 : u) + oy * out, z + s * 1.7, 0x7a5a34, 2); }      // a shore against the front
        for (let zz = 0.75; zz <= 1.3; zz += 0.025) for (let u = -1.15; u <= -0.75; u += 0.02) P(u, zz, Math.floor(zz * 9) % 2 ? 0x8a6a44 : 0x6a4e30); }); }      // a window boarded up
    if (a.id === 'highst' && workState('gate') !== 'done') { const z = zOf(a, 202.6, 26); rubble(201.2, 24.2, z, 4 + Math.round(rp * 9), 3); if (rp > 0.4) { scaffold(202.0, 26.2, z, 1.0, 1.6, 2.7); rubble(200.8, 27.6, z, 5, 8); } }
    if (a.id === 'market') { const z = zOf(a, 90.4, 21); rubble(89.4, 19.6, z, 3 + Math.round(rp * 8), 5); if (rp > 0.4) { scaffold(89.3, 32.4, z, 1.0, 2.0, 2.7); rubble(89.6, 35.0, z, 4, 6); } }
  }
  function drawDress(a, t) {
    if (!a._tg) return;
    // goods on the stalls, and the covers on those that did not open
    if (a.id === 'market') Village.STALLS.forEach((s, i) => { const z = zOf(a, s.x + 1.3, s.y + 0.6), shut = h2(i, 11) > look.stalls; if (shut) { box(s.x + 0.1, s.y + 0.15, z + 0.82, 2.4, 1.0, 0.1, 0x6a6458); return; } const n = Math.round(look.goods * 6); for (let k = 0; k < n; k++) box(s.x + 0.25 + (k % 3) * 0.75, s.y + 0.3 + ((k / 3) | 0) * 0.42, z + 0.84, 0.5, 0.3, 0.14 + h2(i, k) * 0.12, [0xd9a860, 0xb04a3a, 0x7aa84a, 0xe0d0a0, 0xc88a4a, 0x8a9ab0][(i + k) % 6]); });
    // house fronts: banners and sick-house crosses
    let i = 0; for (const k in VB) { const b = VB[k]; if (b.area !== a.id || b.kind === 'out') continue; i++; const sick = h2(i, 23) < look.sick * 0.6 && (b.kind === 'cottage' || b.kind === 'house');
      if (sick) onFront(a, b, P => { for (let u = -0.16; u <= 0.16; u += 0.02) { P(u + 0.55, 1.2 + u * 1.3, 0xb01818); P(u + 0.55, 1.2 - u * 1.3, 0xb01818); } });
      const bn = look.banners; if (bn && bn !== 'none' && (bn === 'mourning' ? h2(i, 5) < 0.75 : h2(i, 5) < 0.6)) onFront(a, b, P => { const c = bn === 'mourning' ? 0x18161c : bn === 'festive' ? FEST[i % 4] : 0x2e5aa8, sw = bn === 'mourning' ? 0 : Math.sin(t * 2 + i) * 0.02; for (let zz = 1.35; zz <= 2.15; zz += 0.025) for (let u = -0.14; u <= 0.14; u += 0.02) { if (zz < 1.45 && Math.abs(u) < (1.45 - zz) * 1.4) continue; P(u - 0.6 + sw * (2.15 - zz) * 4, zz, bn !== 'mourning' && (zz > 1.9 && zz < 1.98) ? 0xf0e0b0 : c); } }); }
    if (a.id === 'quay' && look.refugees > 0.5) for (let k = 0; k < 3; k++) tent(146 + k * 3, 78.4, zOf(a, 147, 79), k);
    if (look.fever && a.spawn && Math.random() < 0.5) puff(a.spawn[0] + 2.5, a.spawn[1] + 2.5, zOf(a, a.spawn[0] + 2.5, a.spawn[1] + 2.5) + 0.2, 1, Math.random() < 0.5 ? 0xff9a30 : 0x8a8478, { sp: 0.4, up: 1.1, g: -0.1, life: 1.4, s: 2 });      // straw burned in the street against the fever
    if (look.banners === 'mourning' && a.id === 'market') box(110.55, 28.55, zOf(a, 111, 29) + 0.9, 0.9, 0.9, 0.5, 0x18161c);      // black cloth on the market cross
    if (a.id === 'green') for (let k = 0; k < Math.round(look.refugees * 6); k++) { const x = 184.6 + (k % 3) * 2.6, y = 77.6 + ((k / 3) | 0) * 2.6, z = zOf(a, 185, 78); if (housed()) { if (!(a._bk && a._bk.row)) { box(x, y, z, 1.6, 1.1, 0.95, 0xc8bca0); roof(x, y, z + 0.95, 1.6, 1.1, 0xb89a50); } } else tent(x, y, z, k); }
    if (a.id === 'mill' && dole()) { const z = zOf(a, 97, 58); box(96.7, 57.7, z, 1.4, 0.6, 0.72, 0x7a5a3a); for (let k = 0; k < 4; k++) box(96.8 + k * 0.32, 57.85, z + 0.72, 0.24, 0.2, 0.1, 0xd9a860); box(98.2, 57.6, z, 0.5, 0.5, 0.5, 0x8a6a44); }
    for (const id in WORKS) { const W = WORKS[id]; if (W.district !== a.id || W.kind === 'row') continue; const st = workState(id); if (st === 'none') continue; const z = zOf(a, W.at[0] + W.w / 2, W.at[1] + W.d / 2); if (st === 'building') { scaffold(W.at[0], W.at[1], z, W.w, W.d, W.h || (W.kind === 'beacon' ? 2.8 : W.kind === 'deck' || W.kind === 'conduit' ? 0.95 : 1.9)); if (Math.floor(t * 1.6) % 3 === 0 && once('wk' + id, Math.floor(t * 1.6))) { puff(W.at[0] + W.w * 0.6, W.at[1] + W.d, z + 1.0, 3, 0xd8c8a0, { sp: 0.6, up: 0.4, life: 0.35 }); snd('thump', W.at[0], W.at[1], 1.2); } } else if (st === 'done') { if (a._bk && a._bk[id]) alive(W, W.at[0], W.at[1], z, t); else built(W, W.at[0], W.at[1], z, t); } }
    drawRepair(a, t);
    if (NK < 1) for (const q of (Village.dark && Village.dark[a.id]) || []) box(q[0] - 0.13, q[1] - 0.13, zOf(a, q[0], q[1]) + 1.72, 0.26, 0.26, 0.4, 0x24242e, true);      // a lamp nobody lit
  }

  /* ---------------- wiring ---------------- */
  function update(dt) {
    const a = api() && api().cur(); if (!a || !a.village) return; stepParts(dt);
    lookT -= dt; if (lookT <= 0) { lookT = 2; readRealm(); }
    if (a.inn) innUpdate(dt); else if (!a.room) { passing(dt, a); setOut(); const key = pkey(a); if (key !== extrasFor || extras.some(m => api().staff().indexOf(m) < 0)) people(a); }
  }
  function draw() {
    const a = api() && api().cur(); if (!a || !a.village) return; const t = api().time(); NK = E.light.night ? 0.5 : 1;
    if (a.inn) innDraw(t); else if (!a.room) { drawWork(a, t); drawDress(a, t); drawDog(); }
    for (const p of parts) dot(p.x, p.y, p.z, p.c, p.s, p.raw);
  }
  Castle.on('update', update); Castle.on('draw', draw);
  Castle.on('enter', a => { parts.length = 0; tag = []; dog.on = false; extrasFor = null; extras = []; kseat = null; if (a.inn) { pat = []; srv = null; firstSync = true; innClock = 0; lastK = null; queue = []; hush = 0; } });
  const vd = Village.define; Village.define = function () { vd.apply(this, arguments); defineInn(); };

  // inside a room of the town there is no forest behind the walls: the plain dark of the castle's interiors
  { const bd = Castle.backdrop; if (bd) Castle.backdrop = function (ctx, camX, camY, zoom, tod, a) { if (a && a.room) return; return bd.apply(this, arguments); }; }

  return { kit: { sprite, walk, sit, box, dot, line, puff, face, zOf, snd, hooded, once, who, h2 }, kingSeat: () => kseat, bakeWork, ACTS, WORKS, INN, working: () => Object.keys(working).filter(k => working[k]), inn: () => ({ patrons: pat.length, seated: pat.filter(p => p.st === 'sit').length, mugs: pat.filter(p => p.mug > 0).length, server: srv ? srv.st : null, seats: seats().length }), dog, look: () => look, extras: () => extras.length, tagging: () => tag.length, notice };
})();
