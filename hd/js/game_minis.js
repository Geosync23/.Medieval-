'use strict';
/*
 * Minis: small games for the free periods, played in a picture set into the lower part of the screen while the castle
 * goes on behind it (docs/DESIGN.md 21.5).  Never a full screen, never a menu.  Every pixel is drawn here.
 *
 *   Minis.list()                       the games: { id, title, host, where: { area, label }, blurb }
 *   Minis.run(id, done)                play one; done({ stars: 0..3, score }) when the picture closes
 *   Minis.offers(period, day)          one or two offers for a free period, in the shape Phase.provide wants
 *   Minis.open                         true while a picture is up
 *
 * A game is { id, title, host, where, blurb, how, init(g), down/move/up(g, x, y), tick(g, dt), draw(g, c), stars(g), say: [four lines] }.
 * The picture is 180 by 140 game pixels, scaled up whole.  g.t is the time played; set g.over = true to finish.
 * Loads with or without the rest of the game: every use of Game, Snd, Phase and Castle is guarded.
 */
const Minis = (function () {
  const W = 180, H = 140, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
  const sfx = k => { try { if (window.Snd && Snd.sfx) Snd.sfx(k); } catch (e) { } };
  const note = (m, v) => { try { if (window.Snd && Snd.note) Snd.note(m, v); else sfx('bell'); } catch (e) { } };
  const INK = '#1b1520', PARCH = '#efe2bd', GOLD = '#f6c832', RED = '#b8323a', SKY = '#9fd0e6', GRASS = '#5fa04a', GRASS2 = '#4c8a3e', WOOD = '#8a5a2e', WOOD2 = '#6a4222', STONE = '#9a968c', STONE2 = '#77736b', SKIN = '#e0b08a';

  /* ---------- drawing helpers (whole pixels only) ---------- */
  let c = null;
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const O = (x, y, w, h, col) => { R(x - 1, y - 1, w + 2, h + 2, INK); R(x, y, w, h, col); };                 // outlined block
  const disc = (x, y, r, col) => { c.fillStyle = col; x = Math.round(x); y = Math.round(y); for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j) + 0.5); c.fillRect(x - w, y + j, w * 2 + 1, 1); } };
  const odisc = (x, y, r, col) => { disc(x, y, r + 1, INK); disc(x, y, r, col); };
  const line = (x0, y0, x1, y1, col, w) => { c.fillStyle = col; const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); w = w || 1; for (let i = 0; i <= n; i++) c.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), w, w); };
  const text = (s, x, y, col, al) => { c.font = 'bold 8px ui-monospace, Menlo, Consolas, monospace'; c.textAlign = al || 'left'; c.textBaseline = 'top'; c.fillStyle = INK; c.fillText(s, x + 1, y + 1); c.fillStyle = col || PARCH; c.fillText(s, x, y); };
  const dith = (x, y, w, h, col) => { c.fillStyle = col; for (let j = 0; j < h; j++) for (let i = (j & 1); i < w; i += 2) c.fillRect(x + i, y + j, 1, 1); };
  function sky(top, bot, h) { R(0, 0, W, h, top); dith(0, h - 14, W, 14, bot); R(0, h, W, 1, bot); }
  function ground(y, a, b) { R(0, y, W, H - y, a); for (let i = 0; i < 40; i++) { const x = (i * 53) % W, yy = y + 2 + ((i * 29) % Math.max(1, H - y - 3)); R(x, yy, 2, 1, b); } }
  function man(x, y, coat, o) {                                 // a little outlined figure standing on (x, y); o: { hat, arm (angle), hair }
    o = o || {}; R(x - 4, y - 19, 9, 20, INK); R(x - 3, y - 12, 7, 9, coat); R(x - 3, y - 3, 3, 3, '#3a2c20'); R(x + 1, y - 3, 3, 3, '#3a2c20'); R(x - 3, y - 18, 7, 6, SKIN); R(x - 3, y - 18, 7, 2, o.hair || '#5a3a20');
    if (o.hat) R(x - 4, y - 20, 9, 3, o.hat); R(x - 1, y - 15, 1, 1, INK); R(x + 2, y - 15, 1, 1, INK);
    if (o.crown) { R(x - 3, y - 21, 7, 3, GOLD); R(x - 3, y - 22, 1, 1, GOLD); R(x, y - 22, 1, 1, GOLD); R(x + 3, y - 22, 1, 1, GOLD); }
  }
  function spark(g, x, y, n, col) { for (let i = 0; i < n; i++) g.fx.push({ x, y, vx: rnd(-50, 50), vy: rnd(-70, -10), t: rnd(0.25, 0.6), col: col || GOLD }); }
  function fxTick(g, dt) { for (const p of g.fx) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; } g.fx = g.fx.filter(p => p.t > 0); }
  function fxDraw(g) { for (const p of g.fx) R(p.x, p.y, 1 + (p.t > 0.25), 1 + (p.t > 0.25), p.col); }
  function pop(g, s, x, y, col) { g.pops.push({ s, x, y, t: 1.1, col: col || GOLD }); }

  /* =====================================================================================
   * The games
   * ===================================================================================== */
  const GAMES = {};

  /* ---- 1. The butts: draw the bow back and loose; the target swings, the wind pushes ---- */
  GAMES.archery = {
    title: 'The butts', host: 'Serjeant Carter', where: { area: 'bailey', x: 52.6, y: 35.6, z: 0, r: 2.6, label: 'the butts, in the bailey' }, period: 'any',
    blurb: 'Five arrows with the garrison bowmen. The serjeant is keeping score, loudly.',
    how: 'Hold, pull back, let go',
    init(g) { g.left = 5; g.arrows = []; g.aim = null; g.wind = rnd(-14, 14); g.ty = 60; g.stuck = []; },
    down(g, x, y) { if (g.left > 0 && !g.arrows.length) g.aim = { x0: x, y0: y, x, y }; },
    move(g, x, y) { if (g.aim) { g.aim.x = x; g.aim.y = y; } },
    up(g) {
      const a = g.aim; g.aim = null; if (!a) return; const dx = a.x0 - a.x, dy = a.y0 - a.y, p = Math.hypot(dx, dy); if (p < 6) return;
      const k = Math.min(p, 60) / p * 4.4; g.arrows.push({ x: 26, y: 96, vx: dx * k, vy: dy * k }); g.left--; sfx('step');
    },
    tick(g, dt) {
      g.ty = 62 + Math.sin(g.t * 1.3) * 26;
      for (const a of g.arrows) { a.vy += 150 * dt; a.vx += g.wind * dt; a.x += a.vx * dt; a.y += a.vy * dt;
        if (a.x >= 158 && !a.done) { a.done = true; const d = Math.abs(a.y - g.ty); if (d < 15) { const pts = d < 2.5 ? 5 : d < 6 ? 3 : d < 10 ? 2 : 1; g.score += pts; g.stuck.push(a.y - g.ty); pop(g, pts === 5 ? 'GOLD!' : '+' + pts, 150, g.ty - 22); sfx(pts >= 3 ? 'success' : 'hit'); spark(g, 158, a.y, 5, '#f3e9cf'); } else { pop(g, 'wide', 150, clamp(a.y, 20, 110), PARCH); sfx('thump'); } }
        if (a.y > 122 && !a.done) { a.done = true; pop(g, 'short', a.x, 108, PARCH); } }
      g.arrows = g.arrows.filter(a => !a.done); if (!g.arrows.length && g.endT === undefined && g.left === 0) g.endT = 0.9;
      if (g.arrows.length === 0 && Math.random() < dt * 0.15) g.wind = clamp(g.wind + rnd(-6, 6), -18, 18);
    },
    draw(g) {
      sky(SKY, '#c6e4ee', 70); R(0, 70, W, 40, STONE); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) R(i * 22 + (j & 1) * 11, 71 + j * 10, 21, 9, j & 1 ? STONE2 : '#a8a49a'); ground(110, GRASS, GRASS2);
      R(160, g.ty + 14, 2, 110 - g.ty - 14, WOOD2); for (const [r, col] of [[15, '#f3e9cf'], [10, INK], [6, '#3d6fb8'], [3, RED]]) R(158, g.ty - r, 5, r * 2, col); R(157, g.ty - 16, 1, 32, INK); R(163, g.ty - 16, 1, 32, INK); disc(160, g.ty, 1, GOLD);
      for (const d of g.stuck) { R(150, g.ty + d, 9, 1, WOOD); R(149, g.ty + d - 1, 2, 3, '#f3e9cf'); }
      man(20, 112, RED, { crown: 1 }); const a = g.aim, pull = a ? clamp(Math.hypot(a.x0 - a.x, a.y0 - a.y), 0, 60) / 60 : 0, ang = a ? Math.atan2(a.y0 - a.y, a.x0 - a.x) : -0.2;
      const bx = 27, by = 96; for (let i = -8; i <= 8; i++) R(bx + Math.cos(ang) * (4 - i * i * 0.05) - Math.sin(ang) * i, by + Math.sin(ang) * (4 - i * i * 0.05) + Math.cos(ang) * i, 2, 2, WOOD2);
      const sx = bx - Math.cos(ang) * pull * 7, sy = by - Math.sin(ang) * pull * 7; line(bx - Math.sin(ang) * 8, by + Math.cos(ang) * 8, sx, sy, PARCH); line(bx + Math.sin(ang) * 8, by - Math.cos(ang) * 8, sx, sy, PARCH);
      if (a && pull > 0.1) { line(sx, sy, sx + Math.cos(ang) * 14, sy + Math.sin(ang) * 14, WOOD); let px = 26, py = 96, vx = (a.x0 - a.x), vy = (a.y0 - a.y); const p = Math.hypot(vx, vy), k = Math.min(p, 60) / p * 4.4; vx *= k; vy *= k; for (let i = 0; i < 9; i++) { vy += 150 * 0.05; px += vx * 0.05; py += vy * 0.05; if (i % 2 === 0) R(px, py, 1, 1, PARCH); } }
      for (const q of g.arrows) { const an = Math.atan2(q.vy, q.vx); line(q.x - Math.cos(an) * 9, q.y - Math.sin(an) * 9, q.x, q.y, WOOD); R(q.x, q.y, 2, 2, STONE); }
      man(140, 114, '#5a6a4a', { hat: '#3a3a30' }); text('wind ' + (g.wind > 3 ? '>>' : g.wind < -3 ? '<<' : '--'), 90, 4, PARCH, 'center'); for (let i = 0; i < g.left; i++) R(6 + i * 5, 128, 1, 8, WOOD);
    },
    stars: g => g.score >= 19 ? 3 : g.score >= 12 ? 2 : g.score >= 6 ? 1 : 0,
    say: ['The wall has never been in less danger, sire. Nor the target.', 'On the straw, mostly. I have had recruits do worse and live.', 'That is shooting. I shall be telling the lads you were lucky.', 'Three in the gold! I am putting you on the wall roster, sire.'],
  };

  /* ---- 2. Garrick's forge: strike where the iron glows, work the bellows when it dulls ---- */
  GAMES.forge = {
    title: 'Garrick\'s forge', host: 'Hale Garrick', where: { area: 'bailey', x: 47.6, y: 18.6, z: 0, r: 2.6, label: 'the smithy, in the bailey' }, period: 'any',
    blurb: 'Garrick will let a king ruin one bar of good iron. He is delighted about it.',
    how: 'Tap when the hammer is over the glow · tap the bellows to keep it hot',
    init(g) { g.left = 9; g.heat = 1; g.pos = 0; g.dir = 1; g.spot = rnd(0.2, 0.8); g.swing = 0; g.shape = 0; g.bell = 0; },
    down(g, x, y) {
      if (x < 46 && y > 78) { g.heat = clamp(g.heat + 0.22, 0, 1); g.bell = 0.3; sfx('door'); spark(g, 40, 88, 4, '#ff9a3a'); return; }
      if (g.swing > 0 || g.left <= 0) return; g.swing = 0.28; g.left--; const d = Math.abs(g.pos - g.spot), hot = g.heat > 0.35, pts = (d < 0.05 ? 3 : d < 0.12 ? 2 : d < 0.22 ? 1 : 0) * (hot ? 1 : 0.5);
      g.score += pts; g.shape += pts; const hx = 62 + g.pos * 84; setTimeout(() => { spark(g, hx, 84, hot ? 6 + pts * 5 : 3, hot ? '#ffd24a' : STONE); sfx(pts >= 2 ? 'hit' : 'thump'); pop(g, !hot ? 'cold!' : pts >= 3 ? 'CLEAN!' : pts >= 2 ? 'good' : pts ? 'so-so' : 'off', hx, 62, pts >= 2 ? GOLD : PARCH); }, 110);
      g.spot = rnd(0.12, 0.88); if (g.left === 0) g.endT = 1.2;
    },
    tick(g, dt) { const sp = 0.9 + (9 - g.left) * 0.09; g.pos += g.dir * sp * dt; if (g.pos > 1) { g.pos = 1; g.dir = -1; } if (g.pos < 0) { g.pos = 0; g.dir = 1; } g.heat = clamp(g.heat - dt * 0.085, 0, 1); g.swing = Math.max(0, g.swing - dt); g.bell = Math.max(0, g.bell - dt); },
    draw(g) {
      R(0, 0, W, H, '#2a2026'); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) R(i * 22 + (j & 1) * 11, j * 12, 21, 11, (i + j) & 1 ? '#3a2e34' : '#34282e'); R(0, 104, W, 36, '#4a3a30'); dith(0, 104, W, 3, '#2a2026');
      O(4, 50, 40, 54, '#5a4a44'); R(10, 60, 28, 30, INK); const fl = 0.5 + g.heat * 0.5; for (let i = 0; i < 9; i++) { const fx = 12 + i * 3, fh = (6 + 10 * fl) * (0.6 + 0.4 * Math.sin(g.t * 9 + i * 1.7)); R(fx, 90 - fh, 3, fh, i & 1 ? '#ff7a2a' : '#ffc23a'); }
      O(6, 92 + (g.bell > 0 ? 4 : 0), 30, 10 - (g.bell > 0 ? 4 : 0), WOOD); text('BELLOWS', 5, 108, PARCH);
      O(58, 90, 92, 8, '#6a6e78'); O(88, 98, 32, 14, '#55585f'); O(80, 112, 48, 6, '#44474d');
      const hc = g.heat > 0.66 ? '#ffd24a' : g.heat > 0.35 ? '#ff7a2a' : g.heat > 0.15 ? '#a0402a' : '#6a6e78', th = 3 - Math.min(2, g.shape / 12);
      O(60, 86 - th, 88, 2 + th, hc); R(60 + 88 - 10 - g.shape * 0.5, 85 - th, 10 + g.shape * 0.5, 1, '#fff2c0');
      const sx = 62 + g.spot * 84; if (g.left > 0) { R(sx - 5, 80, 11, 1, '#fff2c0'); R(sx - 3, 79, 7, 1, '#fff2c0'); dith(sx - 6, 82, 13, 3, '#fff2c0'); }
      const hx = 62 + g.pos * 84, hy = g.swing > 0 ? 80 - Math.sin((g.swing / 0.28) * Math.PI) * 4 + (g.swing < 0.17 ? 0 : -20) : 50; line(hx + 14, hy - 16, hx, hy, WOOD, 2); O(hx - 5, hy - 4, 10, 7, '#3a3d44'); R(hx - 1, 70, 1, 3, PARCH);
      man(162, 106, '#6a4a2a', { hair: '#2a1c10' }); R(158, 96, 9, 7, '#4a3020');
      fxDraw(g); for (let i = 0; i < g.left; i++) R(60 + i * 5, 128, 3, 6, '#9aa0a8'); R(120, 130, 50, 4, INK); R(121, 131, 48 * g.heat, 2, hc); text('heat', 120, 121, PARCH);
    },
    stars: g => g.score >= 20 ? 3 : g.score >= 13 ? 2 : g.score >= 6 ? 1 : 0,
    say: ['HA! It is a horseshoe for a horse with one very strange foot. I shall treasure it.', 'A poker! Every hearth needs one. We will say you meant it.', 'That will take an edge, sire! I have journeymen who cannot do that!', 'LOOK AT THAT! Straight as a nun! I am hanging it over the door!'],
  };

  /* ---- 3. The weir: cast, wait for the float to go under, then keep the line neither slack nor snapping ---- */
  GAMES.fishing = {
    title: 'The weir pool', host: 'Hob Tanner', where: { area: 'mill', x: 106.6, y: 71.8, z: 0, r: 2.4, label: 'the pool below the mill bridge, Mill Lane' }, period: 'freeA',
    blurb: 'The miller swears the big trout under the weir has eaten three of his hats.',
    how: 'Hold to cast · tap when the float dips · hold to reel, let go when the line strains',
    init(g) { g.ph = 'ready'; g.pow = 0; g.fx0 = 0; g.wait = 0; g.bite = 0; g.ten = 0.5; g.dist = 0; g.casts = 3; g.fish = null; g.hold = false; g.caught = []; g.nib = 0; },
    down(g) { g.hold = true; if (g.ph === 'ready' && g.casts > 0) { g.ph = 'charge'; g.pow = 0; } else if (g.ph === 'wait') { if (g.bite > 0) { g.ph = 'reel'; g.ten = 0.5; g.fish = { w: Math.round(rnd(1, 3 + g.fx0 * 6) * 10) / 10, pull: rnd(0.5, 1) + g.fx0 * 0.6, ph: rnd(0, 6) }; g.dist = g.fx0; sfx('splash'); pop(g, 'ON!', 60 + g.fx0 * 90, 70); } else { g.ph = 'ready'; pop(g, 'too soon', 90, 60, PARCH); } } },
    up(g) { g.hold = false; if (g.ph === 'charge') { g.fx0 = clamp(g.pow, 0.15, 1); g.ph = 'wait'; g.casts--; g.wait = rnd(1.4, 3.6); g.bite = 0; sfx('splash'); } },
    tick(g, dt) {
      if (g.ph === 'charge') g.pow = (g.pow + dt * 1.1) % 1.15;
      else if (g.ph === 'wait') { if (g.bite > 0) { g.bite -= dt; if (g.bite <= 0) { g.ph = 'ready'; pop(g, 'gone', 60 + g.fx0 * 90, 70, PARCH); } } else { g.wait -= dt; g.nib = Math.random() < dt * 0.8 ? 0.18 : Math.max(0, g.nib - dt); if (g.wait <= 0) { g.bite = 0.75; sfx('click'); } } }
      else if (g.ph === 'reel') { const f = g.fish, tug = Math.sin(g.t * 3.1 + f.ph) * Math.sin(g.t * 1.3 + 1); g.ten += (g.hold ? 0.7 : -0.65) * dt + tug * f.pull * dt * 0.45; if (g.hold) g.dist -= dt * 0.2; else g.dist += dt * 0.05 * f.pull;
        if (g.ten >= 1) { g.ph = 'ready'; pop(g, 'SNAP!', 90, 50, RED); sfx('fail'); } else if (g.ten <= 0) { g.ph = 'ready'; pop(g, 'slipped the hook', 90, 50, PARCH); } else if (g.dist <= 0.04) { g.ph = 'ready'; g.caught.push(f.w); g.score += f.w; pop(g, f.w.toFixed(1) + ' lb!', 50, 60); sfx('success'); spark(g, 44, 92, 8, '#bfe6f2'); } else if (g.dist > 1.1) { g.ph = 'ready'; pop(g, 'ran under the weir', 110, 50, PARCH); } }
      if (g.ph === 'ready' && g.casts === 0 && g.endT === undefined) g.endT = 1.3;
    },
    draw(g) {
      sky('#bfe0ea', '#dff0e8', 44); R(0, 44, W, 14, GRASS2); for (let i = 0; i < 8; i++) { disc(10 + i * 24, 44, 7, '#3d7a3a'); disc(16 + i * 24, 40, 5, GRASS); }
      R(118, 40, 62, 22, STONE); for (let i = 0; i < 6; i++) R(120 + i * 10, 52, 6, 10 + Math.sin(g.t * 6 + i) * 2, '#e8f6fa');
      R(0, 58, W, 82, '#3f86a6'); for (let j = 0; j < 12; j++) { const y = 62 + j * 6.5, o = Math.sin(g.t * 1.4 + j) * 6; R(10 + o + (j * 37) % 120, y, 14, 1, '#6fb4cc'); R(90 - o + (j * 23) % 70, y + 3, 9, 1, '#2f6e8c'); }
      R(0, 96, 40, 44, GRASS); dith(38, 96, 4, 44, GRASS2); R(22, 92, 26, 5, WOOD); R(26, 97, 2, 14, WOOD2); R(42, 97, 2, 14, WOOD2); man(30, 92, RED, { crown: 1 }); man(10, 100, '#8a7a5a', { hat: '#c9b684' });
      const tipx = 46, tipy = 62 - (g.ph === 'reel' ? g.ten * 10 : 0); line(34, 80, tipx, tipy, WOOD2);
      if (g.ph === 'charge') { R(60, 20, 62, 7, INK); R(61, 21, 60 * Math.min(1, g.pow), 5, g.pow > 1 ? RED : GOLD); text('cast', 90, 10, PARCH, 'center'); }
      if (g.ph === 'wait' || g.ph === 'reel') { const d = g.ph === 'reel' ? g.dist : g.fx0, fx = 56 + d * 100 + (g.ph === 'reel' ? Math.sin(g.t * 5 + g.fish.ph) * 8 : 0), dip = g.bite > 0 ? 4 : g.nib > 0 ? 1 : 0, fy = 76 + d * 16 + dip; line(tipx, tipy, fx, fy, '#e8e8e8');
        if (g.ph === 'wait') { R(fx - 1, fy - 4 + dip, 3, 4 - Math.min(3, dip), RED); R(fx - 1, fy, 3, 2, '#f3e9cf'); if (g.bite > 0) { text('!', fx, fy - 18, GOLD, 'center'); for (let i = 0; i < 3; i++) R(fx - 6 - i * 2, fy + 2 + i, 12 + i * 4, 1, '#bfe6f2'); } }
        else { O(fx - 5, fy + 1, 11, 4, '#7a8a6a'); R(fx + 6, fy, 3, 6, '#7a8a6a'); for (let i = 0; i < 3; i++) R(fx - 8 + rnd(0, 16), fy - 2 + rnd(0, 3), 2, 1, '#e8f6fa'); } }
      if (g.ph === 'reel') { R(52, 8, 76, 9, INK); R(53, 9, 74, 7, '#3a5a3a'); R(53, 9, 12, 7, '#7a6a3a'); R(53 + 62, 9, 12, 7, RED); R(53 + clamp(g.ten, 0, 1) * 72, 7, 3, 11, PARCH); text('line', 90, 19, PARCH, 'center'); }
      fxDraw(g); for (let i = 0; i < g.casts; i++) R(6 + i * 6, 130, 4, 4, RED); g.caught.forEach((w, i) => O(150 - i * 14, 128, 10, 4, '#7a8a6a'));
    },
    stars: g => g.score >= 7 ? 3 : g.score >= 3.5 ? 2 : g.caught.length ? 1 : 0,
    say: ['That is not a fish, sire. That is the river being polite.', 'One for the pan. Mind, the big one saw you, and he is laughing.', 'A fair basket! Mistress Brask will be insufferable about the butter.', 'That is HIM. That is the one that had my hats. Look in his mouth, sire.'],
  };

  /* ---- 4. Brask's kitchen: knead to her count; the prompts come down the board, swipe as each meets the line ---- */
  GAMES.bread = {
    title: 'Mistress Brask\'s kitchen', host: 'Mistress Hilde Brask', where: { area: 'W0', x: 10, y: 33.2, z: 0, r: 2.6, label: 'the kitchen' }, period: 'freeA',
    blurb: 'Three kings fed and none of them ever kneaded a loaf. Brask means to mend that.',
    how: 'Swipe the way each arrow points as it reaches the line',
    init(g) { g.seq = []; let t = 1.6; for (let i = 0; i < 18; i++) { g.seq.push({ t, d: (Math.random() * 3) | 0, hit: 0 }); t += i < 6 ? 0.95 : i < 12 ? 0.75 : 0.6; } g.end = t + 0.9; g.sw = null; g.fold = 0; g.fd = 0; g.hits = 0; },
    down(g, x, y) { g.sw = { x, y }; },
    up(g, x, y) {
      const s = g.sw; g.sw = null; if (!s) return; const dx = x - s.x, dy = y - s.y; if (Math.hypot(dx, dy) < 8) return; const d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 2) : (dy < 0 ? 1 : -1); if (d < 0) return;
      let best = null; for (const q of g.seq) if (!q.hit && Math.abs(q.t - g.t) < 0.34 && (!best || Math.abs(q.t - g.t) < Math.abs(best.t - g.t))) best = q; g.fold = 0.25; g.fd = d;
      if (best && best.d === d) { const e = Math.abs(best.t - g.t); best.hit = 1; const p = e < 0.12 ? 2 : 1; g.score += p; g.hits++; pop(g, p === 2 ? 'FOLD!' : 'good', 90, 50, p === 2 ? GOLD : PARCH); sfx('thump'); spark(g, 90, 96, 4, '#fff8e0'); } else { if (best) best.hit = -1; pop(g, 'ach!', 90, 50, RED); sfx('click'); }
    },
    tick(g, dt) { g.fold = Math.max(0, g.fold - dt); for (const q of g.seq) if (!q.hit && g.t - q.t > 0.36) q.hit = -1; if (g.t > g.end && g.endT === undefined) g.endT = 0.6; },
    draw(g) {
      R(0, 0, W, H, '#6a5040'); for (let i = 0; i < 6; i++) O(8 + i * 30, 8, 14, 10, i & 1 ? '#b87a3a' : '#9aa0a8'); R(0, 26, W, 3, WOOD2); O(128, 34, 46, 44, '#5a4a44'); R(136, 50, 30, 26, INK); for (let i = 0; i < 6; i++) R(138 + i * 5, 76 - (5 + 5 * Math.sin(g.t * 8 + i)), 4, 8, i & 1 ? '#ff7a2a' : '#ffc23a');
      R(0, 86, W, 54, '#c9a06a'); R(0, 86, W, 2, '#e0c08a'); dith(0, 118, W, 22, '#b08a54');
      const k = g.fold / 0.25, sq = g.fd === 1 ? [0, -5 * k] : g.fd === 0 ? [-7 * k, 0] : [7 * k, 0], sm = Math.min(1, g.hits / 14); for (const [rr, col] of [[9, INK], [8, '#f3e3c0']]) { c.fillStyle = col; for (let j = -rr; j <= rr; j++) { const w = Math.floor(Math.sqrt(rr * rr - j * j) * (2 + k * 0.3)) + (rr === 9 ? 1 : 0); c.fillRect(Math.round(90 + sq[0] - w), Math.round(100 + sq[1] + j), w * 2, 1); } } if (sm < 0.9) for (let i = 0; i < 6 - sm * 6; i++) R(80 + i * 4 + sq[0], 96 + (i % 3) * 3, 2, 1, '#d9c49a'); dith(74, 104, 32, 4, '#e4d0a4');
      R(72 + sq[0] * 1.6, 90 + sq[1], 6, 5, SKIN); R(102 + sq[0] * 1.6, 90 + sq[1], 6, 5, SKIN);
      man(22, 86, '#f3e9cf', { hat: '#f3e9cf', hair: '#8a8a8a' });
      R(40, 34, 80, 44, INK); R(41, 35, 78, 42, '#3a2c20'); R(41, 62, 78, 2, GOLD);
      for (const q of g.seq) { const y = 62 - (q.t - g.t) * 34; if (y < 36 || y > 74 || q.hit === 1) continue; const x = 60 + q.d * 20, col = q.hit < 0 ? '#7a5a4a' : PARCH; R(x - 1, y - 1, 3, 3, col); if (q.d === 0) { R(x - 4, y, 3, 1, col); R(x - 3, y - 1, 1, 3, col); } else if (q.d === 2) { R(x + 2, y, 3, 1, col); R(x + 3, y - 1, 1, 3, col); } else { R(x, y - 4, 1, 3, col); R(x - 1, y - 3, 3, 1, col); } }
      text('<', 56, 26, PARCH); text('^', 78, 26, PARCH); text('>', 100, 26, PARCH); fxDraw(g);
    },
    stars: g => g.score >= 28 ? 3 : g.score >= 19 ? 2 : g.score >= 9 ? 1 : 0,
    say: ['I have seen dough handled worse. By the dog. Once.', 'It will rise, sire. Grudgingly, like the steward at prayers.', 'Now THAT is a loaf. Do not tell Master Pike, he will want it weighed.', 'Three kings fed, and the fourth can BAKE. I may sit down.'],
  };

  /* ---- 5. Shoes at the stake: flick the horseshoe down the pitch; nearest the stake scores, round it is a ringer ---- */
  GAMES.horseshoes = {
    title: 'Shoes at the stake', host: 'Dunstan', where: { area: 'bailey', x: 79.3, y: 27.0, z: 0, r: 2.6, label: 'the stable yard' }, period: 'any',
    blurb: 'The grooms pitch old shoes at a stake for farthings. They would be honoured. They would also like to win.',
    how: 'Flick the shoe toward the stake',
    init(g) { g.left = 5; g.shoe = null; g.sw = null; g.rest = []; g.sx = rnd(60, 120); g.sy = rnd(26, 40); g.best = 99; },
    down(g, x, y) { if (!g.shoe && g.left > 0 && y > 80) g.sw = { x, y, t: g.t, px: x, py: y }; },
    move(g, x, y) { if (g.sw) { g.sw.px = x; g.sw.py = y; } },
    up(g, x, y) { const s = g.sw; g.sw = null; if (!s) return; const dt = Math.max(0.05, g.t - s.t), vx = (x - s.x) / dt, vy = (y - s.y) / dt; if (vy > -40) return; const k = Math.min(1, 420 / Math.hypot(vx, vy)); g.shoe = { x: 90, y: 118, vx: vx * k * 0.62, vy: vy * k * 0.62, sp: rnd(-9, 9), a: 0 }; g.left--; sfx('step'); },
    tick(g, dt) {
      const s = g.shoe; if (!s) { if (g.left === 0 && g.endT === undefined) g.endT = 1; return; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.sp * dt; const f = Math.pow(0.16, dt); s.vx *= f; s.vy *= f; s.sp *= f; if (s.x < 8 || s.x > W - 8) { s.vx *= -0.5; s.x = clamp(s.x, 8, W - 8); sfx('click'); }
      const d = Math.hypot(s.x - g.sx, s.y - g.sy); if (d < 5 && Math.hypot(s.vx, s.vy) > 30) { s.vx *= 0.3; s.vy *= 0.3; sfx('hit'); spark(g, g.sx, g.sy, 5, STONE); }
      if (Math.hypot(s.vx, s.vy) < 6 || s.y < 6) { const pts = d < 4.5 ? 5 : d < 10 ? 3 : d < 18 ? 2 : d < 28 ? 1 : 0; g.score += pts; g.best = Math.min(g.best, d); pop(g, pts === 5 ? 'RINGER!' : pts ? '+' + pts : 'wide', s.x, s.y - 12, pts >= 3 ? GOLD : PARCH); sfx(pts === 5 ? 'success' : 'thump'); g.rest.push({ x: s.x, y: clamp(s.y, 8, 130), a: s.a }); g.shoe = null; }
    },
    draw(g) {
      R(0, 0, W, H, '#b89a66'); for (let i = 0; i < 60; i++) R((i * 47) % W, (i * 31) % H, 2, 1, i & 1 ? '#a88a58' : '#c9ac78'); R(0, 0, W, 10, WOOD2); for (let i = 0; i < 12; i++) R(i * 16, 0, 2, 12, WOOD);
      R(0, 76, W, 1, '#8a6a40'); dith(0, 77, W, 2, '#a88a58'); disc(g.sx, g.sy, 18, '#b0925e'); disc(g.sx, g.sy, 10, '#a88a58'); odisc(g.sx, g.sy, 2, '#6a6e78'); R(g.sx - 1, g.sy - 5, 2, 5, '#9aa0a8');
      const shoe = (x, y, a, col) => { for (let i = 0; i <= 12; i++) { const th = a + Math.PI * (0.25 + 0.125 * i); R(x + Math.cos(th) * 5.5 - 1, y + Math.sin(th) * 5.5 - 1, 4, 4, INK); } for (let i = 0; i <= 12; i++) { const th = a + Math.PI * (0.25 + 0.125 * i); R(x + Math.cos(th) * 5.5, y + Math.sin(th) * 5.5, 2, 2, col); } };
      for (const q of g.rest) shoe(q.x, q.y, q.a, '#7c8088'); if (g.shoe) { R(g.shoe.x - 4, g.shoe.y + 5, 9, 2, 'rgba(0,0,0,.25)'); shoe(g.shoe.x, g.shoe.y, g.shoe.a, '#c8ccd4'); } else if (g.left > 0) { shoe(90, 118, 0, '#c8ccd4'); if (g.sw) line(90, 118, 90 + (g.sw.px - g.sw.x) * 0.5, 118 + (g.sw.py - g.sw.y) * 0.5, PARCH); }
      man(12, 74, '#6a7a4a', { hat: '#4a3a2a' }); man(168, 78, '#7a5a3a'); man(152, 72, '#5a6a7a', { hair: '#c9a04a' }); fxDraw(g); for (let i = 0; i < g.left; i++) R(6 + i * 7, 130, 5, 5, '#c8ccd4');
    },
    stars: g => g.score >= 14 ? 3 : g.score >= 8 ? 2 : g.score >= 3 ? 1 : 0,
    say: ['The stake is the thin thing, sire. In the middle. Take your time finding it.', 'Near enough to frighten it. That is a farthing to the stable, I am afraid.', 'Well pitched! The lads are asking if kings can be barred from the game.', 'A ringer, and another! I owe you fourpence and my pride, sire.'],
  };

  /* ---- 6. Conkers with Wren: pull your conker back and let it swing; hers sways, so pick the moment ---- */
  GAMES.conkers = {
    title: 'Conkers', host: 'Princess Wren', where: { area: 'garden', x: 13.4, y: 67.2, z: 0, r: 2.6, label: 'under the chestnut, in the garden' }, period: 'freeB',
    blurb: 'Wren has a conker she has baked, vinegared and named. She would like to discuss terms.',
    how: 'Pull your conker back and let go',
    init(g) { g.left = 7; g.hp = 3; g.a = 0; g.va = 0; g.ph = 'aim'; g.b = 0; g.vb = 0; g.drag = false; g.cool = 0; },
    down(g) { if (g.ph === 'aim' && g.left > 0) g.drag = true; },
    move(g, x, y) { if (g.drag) g.a = clamp(Math.atan2(x - 64, y - 30), -1.5, -0.25); },
    up(g) { if (g.drag) { g.drag = false; if (g.a < -0.3) { g.ph = 'swing'; g.va = 0; g.left--; sfx('step'); } else g.a = 0; } },
    tick(g, dt) {
      g.b = Math.sin(g.t * 2.1) * 0.34 + Math.sin(g.t * 3.3) * 0.08 + g.vb; g.vb *= Math.pow(0.2, dt); g.cool = Math.max(0, g.cool - dt);
      if (g.ph === 'swing') { g.va += -9.5 * Math.sin(g.a) * dt; g.a += g.va * dt; g.va *= Math.pow(0.82, dt);
        const ax = 64 + Math.sin(g.a) * 62, ay = 30 + Math.cos(g.a) * 62, bx = 118 + Math.sin(g.b) * 62, by = 30 + Math.cos(g.b) * 62, d = Math.hypot(ax - bx, ay - by);
        if (d < 8 && g.va > 1.2 && !g.cool) { g.cool = 1; const hard = g.va > 2.6; g.hp -= hard ? 1 : 0.5; g.score += hard ? 2 : 1; g.vb += hard ? 0.5 : 0.25; g.va *= -0.35; pop(g, hard ? 'CRACK!' : 'tick', bx, by - 16, hard ? GOLD : PARCH); sfx(hard ? 'hit' : 'click'); spark(g, bx, by, hard ? 9 : 3, '#8a4a2a'); if (g.hp <= 0) { g.endT = 1.1; g.won = true; sfx('success'); spark(g, bx, by, 14, '#c98a4a'); } }
        if (Math.abs(g.va) < 0.25 && Math.abs(g.a) < 0.08 && g.t > 0.5) { g.ph = 'aim'; g.a = 0; if (g.left === 0 && g.endT === undefined) g.endT = 0.8; } }
    },
    draw(g) {
      sky('#bfe0ea', '#e6f0d8', 96); ground(96, GRASS, GRASS2); R(0, 0, W, 16, '#3d7a3a'); for (let i = 0; i < 12; i++) disc(i * 17, 14, 9, i & 1 ? '#3d7a3a' : '#4c8a3e'); R(84, 0, 10, 34, WOOD2); R(40, 26, 100, 4, WOOD); R(40, 30, 100, 1, WOOD2);
      for (let i = 0; i < 5; i++) odisc(20 + i * 34 + (i & 1) * 6, 20 + (i % 3) * 3, 2, '#8a4a2a');
      man(26, 118, RED, { crown: 1 }); R(142, 99, 9, 20, INK); R(143, 106, 7, 10, '#6a4a8a'); R(143, 100, 7, 6, SKIN); R(143, 100, 7, 2, '#c9a04a'); R(145, 103, 1, 1, INK); R(148, 103, 1, 1, INK);
      const ax = 64 + Math.sin(g.a) * 62, ay = 30 + Math.cos(g.a) * 62, bx = 118 + Math.sin(g.b) * 62, by = 30 + Math.cos(g.b) * 62; line(64, 30, ax, ay, '#e8e0c8'); line(118, 30, bx, by, '#e8e0c8');
      if (g.hp > 0) { odisc(bx, by, 5, '#7a3a1e'); R(bx - 2, by - 3, 2, 2, '#b06a3a'); if (g.hp < 3) line(bx - 3, by - 2, bx + 2, by + 3, INK); if (g.hp < 1.6) line(bx + 3, by - 3, bx - 1, by + 1, INK); } odisc(ax, ay, 5, '#8a4a2a'); R(ax - 2, ay - 3, 2, 2, '#c98a4a');
      fxDraw(g); for (let i = 0; i < g.left; i++) disc(8 + i * 7, 132, 2, '#8a4a2a'); text('hers', 150, 124, PARCH, 'center');
    },
    stars: g => g.won ? (g.left >= 3 ? 3 : 2) : g.score >= 2 ? 1 : 0,
    say: ['You did not hit it once. I am writing that down. With the date.', 'Brutus is only chipped. He says you may try again when you are older.', 'You broke Brutus. That is allowed. I checked. I am not crying, it is the vinegar.', 'Three swings! I want a rematch, and I want to see inside your conker.'],
  };

  /* ---- 7. The hawk: she follows your finger, but she turns like a hawk; bring her onto the pigeons, then home to the glove ---- */
  GAMES.falconry = {
    title: 'The mews', host: 'Prince Tam', where: { area: 'garden', x: 30, y: 56.8, z: 0, r: 2.6, label: 'the mews lawn, in the garden' }, period: 'freeB',
    blurb: 'Tam has been allowed to hold the glove. The hawk has not been told who is king.',
    how: 'Hold a finger where she should fly',
    init(g) { g.h = { x: 90, y: 60, a: -1.2, v: 46 }; g.tx = 90; g.ty = 40; g.hold = false; g.birds = []; g.next = 1.2; g.sent = 0; g.home = false; },
    down(g, x, y) { g.hold = true; g.tx = x; g.ty = y; }, move(g, x, y) { if (g.hold) { g.tx = x; g.ty = y; } }, up(g) { g.hold = false; },
    tick(g, dt) {
      const h = g.h; if (!g.hold) { g.tx = 90 + Math.cos(g.t * 0.9) * 50; g.ty = 46 + Math.sin(g.t * 0.9) * 22; }
      let da = Math.atan2(g.ty - h.y, g.tx - h.x) - h.a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; h.a += clamp(da, -2.6 * dt, 2.6 * dt); h.v = lerp(h.v, g.hold ? 78 : 46, dt * 2); h.x += Math.cos(h.a) * h.v * dt; h.y += Math.sin(h.a) * h.v * dt; h.x = clamp(h.x, 4, W - 4); h.y = clamp(h.y, 6, 112);
      g.next -= dt; if (!g.home && g.next <= 0 && g.sent < 6) { g.sent++; g.next = 5.2; const l = Math.random() < 0.5; g.birds.push({ x: l ? -6 : W + 6, y: rnd(18, 70), vx: (l ? 1 : -1) * rnd(34, 52), ph: rnd(0, 6), t: 0 }); }
      for (const b of g.birds) { b.t += dt; const dx = b.x - h.x, dy = b.y - h.y, d = Math.hypot(dx, dy); b.x += b.vx * dt; b.y += Math.sin(b.t * 3 + b.ph) * 22 * dt + (d < 34 ? Math.sign(dy || 1) * 30 * dt : 0); b.y = clamp(b.y, 10, 92);
        if (d < 7) { b.dead = true; g.score++; pop(g, 'STRUCK!', b.x, b.y - 12); sfx('hit'); for (let i = 0; i < 8; i++) g.fx.push({ x: b.x, y: b.y, vx: rnd(-30, 30), vy: rnd(-30, 10), t: rnd(0.5, 1), col: '#f3f3f3' }); } else if (b.x < -10 || b.x > W + 10) { b.dead = true; pop(g, 'away', clamp(b.x, 16, W - 16), b.y, PARCH); } }
      g.birds = g.birds.filter(b => !b.dead); if (g.sent >= 6 && !g.birds.length) g.home = true;
      if (g.home && Math.hypot(h.x - 34, h.y - 96) < 9 && g.endT === undefined) { g.endT = 0.9; g.landed = true; sfx('success'); }
      if (g.t > 52 && g.endT === undefined) g.endT = 0.5;
    },
    draw(g) {
      sky('#8fc4e0', '#cfe6ee', 100); for (let i = 0; i < 4; i++) { const x = (i * 60 + g.t * 4) % (W + 40) - 20; R(x, 14 + i * 9, 22, 4, '#eef6fa'); R(x + 4, 11 + i * 9, 12, 3, '#eef6fa'); } R(0, 92, W, 10, '#4c8a3e'); for (let i = 0; i < 9; i++) disc(i * 22 + 6, 94, 8, i & 1 ? '#3d7a3a' : '#4c8a3e'); ground(102, GRASS, GRASS2);
      man(20, 124, RED, { crown: 1 }); R(31, 102, 2, 12, INK); O(29, 96, 8, 5, '#8a5a2e'); R(36, 107, 9, 18, INK); R(37, 113, 7, 9, '#3d6fb8'); R(37, 108, 7, 5, SKIN); R(37, 108, 7, 2, '#5a3a20');
      if (g.home && !g.landed) { text('to the glove', 34, 82, GOLD, 'center'); R(32, 90 + Math.sin(g.t * 6) * 2, 5, 3, GOLD); }
      for (const b of g.birds) { const f = Math.sin(b.t * 18) > 0; R(b.x - 3, b.y - 1, 7, 3, INK); R(b.x - 2, b.y, 5, 1, '#d8d8e0'); R(b.x - 3, b.y + (f ? -3 : 1), 6, 2, '#b8b8c4'); R(b.x + (b.vx > 0 ? 3 : -4), b.y - 1, 2, 2, '#d8d8e0'); }
      const h = g.h, cs = Math.cos(h.a), sn = Math.sin(h.a), fl = Math.sin(g.t * (g.hold ? 14 : 7));
      for (const s of [-1, 1]) line(h.x, h.y, h.x - cs * 2 + (-sn) * s * (7 + fl), h.y - sn * 2 + cs * s * (7 + fl), INK, 3); for (const s of [-1, 1]) line(h.x, h.y, h.x - cs * 2 + (-sn) * s * (6 + fl), h.y - sn * 2 + cs * s * (6 + fl), '#7a5a3a', 1);
      line(h.x - cs * 5, h.y - sn * 5, h.x + cs * 4, h.y + sn * 4, INK, 3); line(h.x - cs * 4, h.y - sn * 4, h.x + cs * 3, h.y + sn * 3, '#9a7a4a', 2); R(h.x + cs * 4, h.y + sn * 4, 2, 2, GOLD);
      if (g.hold) { R(g.tx - 3, g.ty, 7, 1, PARCH); R(g.tx, g.ty - 3, 1, 7, PARCH); } fxDraw(g); for (let i = 0; i < g.score; i++) R(150 + i * 5, 130, 3, 5, '#d8d8e0');
    },
    stars: g => g.score >= 5 ? 3 : g.score >= 3 ? 2 : g.score >= 1 ? 1 : 0,
    say: ['She went and sat in the chestnut. She is still there. She looks pleased.', 'One! She looked at me after. I think she is deciding about us.', 'Did you see her stoop? I am going to be a falconer. And a king. Both.', 'Five! Father, she came back to MY glove. Ser Wat has to be told at once.'],
  };

  /* ---- 8. The chapel bells: Brother Oswin rings a row, you ring it back; the rows get longer ---- */
  GAMES.bellringing = {
    title: 'The chapel ropes', host: 'Brother Tam Oswin', where: { area: 'CH0', x: 11, y: 55.6, z: 0, r: 2.6, label: 'the chapel' }, period: 'any',
    blurb: 'Four ropes, four bells, and Brother Oswin, who says a king ought to be able to call his own people to supper.',
    how: 'Watch the row, then pull the same ropes in the same order',
    init(g) { g.round = 0; g.row = []; g.ph = 'show'; g.i = 0; g.tt = 0.9; g.lit = -1; g.litT = 0; g.pull = [0, 0, 0, 0]; g.bad = 0; this.newRow(g); },
    newRow(g) { g.round++; g.row = []; const n = g.round + 2; for (let i = 0; i < n; i++) { let k; do k = (Math.random() * 4) | 0; while (i && k === g.row[i - 1] && Math.random() < 0.7); g.row.push(k); } g.ph = 'show'; g.i = 0; g.tt = 1; },
    ring(g, k) { g.lit = k; g.litT = 0.32; g.pull[k] = 0.3; note([72, 69, 65, 60][k], 1); },
    down(g, x, y) {
      if (g.ph !== 'play' || y < 30) return; const k = clamp(Math.floor((x - 30) / 30), 0, 3); this.ring(g, k);
      if (k === g.row[g.i]) { g.i++; g.score++; if (g.i >= g.row.length) { pop(g, g.round >= 5 ? 'A TRUE PEAL!' : 'true!', 90, 40); if (g.round >= 5) { g.endT = 1.2; g.done5 = true; sfx('success'); } else { g.ph = 'gap'; g.tt = 1; } } }
      else { g.bad++; pop(g, 'clash!', 90, 40, RED); sfx('fail'); if (g.bad >= 2) g.endT = 1; else { g.ph = 'show'; g.i = 0; g.tt = 1.2; } }
    },
    tick(g, dt) {
      g.litT -= dt; if (g.litT <= 0) g.lit = -1; for (let i = 0; i < 4; i++) g.pull[i] = Math.max(0, g.pull[i] - dt); g.tt -= dt;
      if (g.ph === 'show' && g.tt <= 0) { if (g.i < g.row.length) { this.ring(g, g.row[g.i++]); g.tt = Math.max(0.36, 0.62 - g.round * 0.04); } else { g.ph = 'play'; g.i = 0; } }
      else if (g.ph === 'gap' && g.tt <= 0) this.newRow(g);
    },
    draw(g) {
      R(0, 0, W, H, '#3a3440'); for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) R(i * 22 + (j & 1) * 11, j * 12, 21, 11, (i + j) & 1 ? '#4a4450' : '#443e4a'); R(0, 118, W, 22, '#5a4a3a'); dith(0, 118, W, 3, '#3a3440');
      R(24, 22, 132, 5, WOOD2); R(24, 27, 132, 1, INK); for (let k = 0; k < 4; k++) { const x = 45 + k * 30, on = g.lit === k, sw = on ? Math.sin(g.litT * 30) * 3 : 0, sz = 6 + k; odisc(x + sw, 14, sz - 1, on ? '#ffe27a' : '#b8923a'); R(x + sw - sz, 15, sz * 2 + 1, 4, on ? '#ffe27a' : '#b8923a'); R(x + sw - sz - 1, 19, sz * 2 + 3, 1, INK); R(x + sw * 1.6, 20, 2, 3, INK);
        const dy = g.pull[k] > 0 ? 9 : 0; line(x, 27, x, 78 + dy, '#e8e0c8'); R(x - 2, 78 + dy, 5, 14, [RED, '#3d6fb8', '#4c8a3e', GOLD][k]); R(x - 2, 78 + dy, 5, 1, INK); R(x - 2, 91 + dy, 5, 1, INK); if (g.ph === 'play') { R(x - 9, 100, 19, 1, PARCH); } }
      man(14, 122, '#5a4a3a', { hair: '#8a8a8a' }); R(10, 100, 9, 3, '#5a4a3a'); man(166, 122, RED, { crown: 1 });
      text(g.ph === 'play' ? 'your pull' : g.ph === 'show' ? 'listen' : '', 90, 104, g.ph === 'play' ? GOLD : PARCH, 'center'); text('row ' + g.round + ' of 5', 90, 128, PARCH, 'center'); fxDraw(g);
    },
    stars: g => g.done5 ? 3 : g.round >= 4 ? 2 : g.round >= 2 ? 1 : 0,
    say: ['The town will think it is a fire, sire. I shall send a boy to say it is only the king.', 'Recognisably bells. The Lord is merciful, and so, mostly, are the neighbours.', 'A clean touch! They will have heard that in the Tanners\' Row and counted it.', 'Five true rows. I have rung here forty years and I have goose-flesh, sire.'],
  };
  for (const k in GAMES) GAMES[k].id = k;

  /* =====================================================================================
   * The picture: one panel, one canvas, the loop
   * ===================================================================================== */
  let el = null, cv = null, g = null, game = null, raf = 0, last = 0, cb = null, scale = 2;
  function css() {
    if (document.getElementById('minicss')) return; const s = document.createElement('style'); s.id = 'minicss';
    s.textContent = 'body.inmini .tf-b,body.inmini #moment,body.inmini #ambline{visibility:hidden}' + '#mini { position: fixed; left: 50%; bottom: 10px; transform: translateX(-50%); z-index: 12; display: none; flex-direction: column; background: #efe2bd; border: 3px solid #1b1520; box-shadow: 0 5px 0 rgba(0,0,0,.45), 0 0 0 2px #c9b684 inset; padding: 7px; font: 12px/1.3 ui-monospace, Menlo, Consolas, monospace; color: #1b1520; user-select: none; -webkit-user-select: none; touch-action: none; }' +
      '#mini.on { display: flex; } #mini .mh { display: flex; align-items: baseline; gap: 8px; margin: 0 2px 5px; } #mini .mh b { font-size: 14px; } #mini .mh i { font-style: normal; opacity: .7; flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }' +
      '#mini .mh button, #mini .mr button { font: inherit; font-weight: bold; background: #3a2c4a; color: #f3e9cf; border: 2px solid #1b1520; padding: 7px 10px; } #mini canvas { display: block; image-rendering: pixelated; image-rendering: crisp-edges; border: 2px solid #1b1520; background: #1b1520; touch-action: none; }' +
      '#mini .mf { margin: 5px 2px 0; min-height: 16px; } #mini .mr { display: none; flex-direction: column; gap: 6px; margin-top: 6px; } #mini.end .mr { display: flex; } #mini .mr p { margin: 0; } #mini .mr .st { font-size: 20px; letter-spacing: 4px; color: #b8860b; } #mini .mr div { display: flex; gap: 6px; } #mini .mr button { flex: 1; padding: 11px 10px; } #mini .mr button.go { background: #f6c832; color: #1b1520; }';
    document.head.appendChild(s);
  }
  function build() {
    css(); el = document.createElement('div'); el.id = 'mini';
    el.innerHTML = '<div class="mh"><b id="mtitle"></b><i id="mhost"></i><button id="mquit">Leave it</button></div><canvas id="mcv" width="' + W + '" height="' + H + '"></canvas><div class="mf" id="mhow"></div><div class="mr"><p class="st" id="mstars"></p><p id="msay"></p><div><button id="magain">Once more</button><button id="mdone" class="go">Well, well</button></div></div>';
    document.body.appendChild(el); cv = el.querySelector('#mcv'); c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } if (g && !g.over && game.down) { const p = at(e); game.down(g, p[0], p[1]); } });
    cv.addEventListener('pointermove', e => { e.stopPropagation(); if (g && !g.over && game.move) { const p = at(e); game.move(g, p[0], p[1]); } });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { e.stopPropagation(); if (g && !g.over && game.up) { const p = at(e); game.up(g, p[0], p[1]); } });
    for (const n of ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'wheel']) el.addEventListener(n, e => e.stopPropagation());
    el.querySelector('#mquit').onclick = () => finish(true); el.querySelector('#magain').onclick = () => start(game.id); el.querySelector('#mdone').onclick = () => close();
  }
  function size() { const maxW = Math.min(innerWidth - 22, 560), maxH = innerHeight * 0.5; scale = Math.max(1, Math.min(maxW / W, maxH / H)); if (scale > 2) scale = Math.floor(scale * 2) / 2; cv.style.width = Math.round(W * scale) + 'px'; cv.style.height = Math.round(H * scale) + 'px'; el.style.width = Math.round(W * scale) + 4 + 'px'; }
  function start(id) {
    game = GAMES[id]; if (!el) build(); size(); g = { t: 0, score: 0, over: false, fx: [], pops: [] }; game.init(g);
    try { if (window.GameUI && GameUI.closePrompt) GameUI.closePrompt(); } catch (e) { }      // one thing at a time: a bubble that was up gives way to the game
    el.className = 'on'; el.querySelector('#mtitle').textContent = game.title; el.querySelector('#mhost').textContent = 'with ' + game.host; el.querySelector('#mhow').textContent = game.how;
    S.open = true; document.body.classList.add('inmini'); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function step(dt) {
    g.t += dt; game.tick(g, dt); fxTick(g, dt); for (const p of g.pops) { p.t -= dt; p.y -= 12 * dt; } g.pops = g.pops.filter(p => p.t > 0);
    if (g.endT !== undefined) { g.endT -= dt; if (g.endT <= 0) finish(false); }
  }
  function paint() { c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; game.draw(g, c); for (const p of g.pops) text(p.s, clamp(p.x, 22, W - 22), p.y, p.col, 'center'); text(String(Math.round(g.score * 10) / 10), W - 4, 4, GOLD, 'right'); }
  function loop(now) { if (!S.open || !g) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!g.over) step(dt); paint(); raf = requestAnimationFrame(loop); }
  function finish(quit) {
    if (!g || g.over) { if (quit) close(); return; } g.over = true; const st = quit ? 0 : game.stars(g); g.stars = st; el.classList.add('end');
    el.querySelector('#mstars').textContent = '★'.repeat(st) + '☆'.repeat(3 - st); el.querySelector('#msay').innerHTML = '<b>' + game.host + ':</b> ' + game.say[st]; el.querySelector('#mhow').textContent = '';
    try { if (window.Game && Game.S) { const m = Game.S.minis || (Game.S.minis = {}), r = m[game.id] || (m[game.id] = { n: 0, best: 0 }); r.n++; r.best = Math.max(r.best, st); if (!quit && !g.paid) { g.paid = 1; Game.apply({ spirits: 4 + st * 3, xp: st * 5 }); } if (Game.save) Game.save(); } } catch (e) { console.error(e); }
    if (quit) close();
  }
  function close() { const r = g ? { stars: g.stars || 0, score: g.score, id: game.id } : null; S.open = false; document.body.classList.remove('inmini'); cancelAnimationFrame(raf); if (el) el.className = ''; g = null; const f = cb; cb = null; if (f) f(r); }

  /* ---------- offers for the free periods ---------- */
  const ORDER = ['archery', 'forge', 'conkers', 'bread', 'horseshoes', 'falconry', 'fishing', 'bellringing'];
  // One mini about every other free period: the evening hour on odd days, the morning hour on even days, each turning through
  // its own list, so that all eight come up within the first fortnight (day 1's evening stays "Shoes at the stake").
  // The weir and the kitchen are morning places, conkers and the mews evening ones.
  const TURN = { freeB: ['horseshoes', 'conkers', 'falconry', 'forge', 'bellringing', 'archery'], freeA: ['fishing', 'bread', 'archery', 'bellringing', 'forge', 'horseshoes'] };
  function offers(period, day) {
    day = day | 0; const due = day % 2 ? 'freeB' : 'freeA'; if (period !== due || day < 1) return [];
    const list = TURN[period].filter(k => GAMES[k]), k = list[(day % 2 ? (day - 1) / 2 : day / 2 - 1) % list.length], G = GAMES[k]; if (!G) return [];
    return [{ id: 'mini:' + k, tier: 'activity', title: G.title, who: G.host, where: G.where, blurb: G.blurb, mini: k, run: done => S.run(k, done) }];
  }
  const S = {
    open: false, W, H,
    list: () => ORDER.map(k => ({ id: k, title: GAMES[k].title, host: GAMES[k].host, where: GAMES[k].where, blurb: GAMES[k].blurb })),
    run(id, done) { if (!GAMES[id]) { if (done) done(null); return false; } cb = done || null; start(id); return true; },
    offers, quit: () => finish(true),
    _g: () => g, _step: (n, dt) => { for (let i = 0; i < n && g && !g.over; i++) step(dt || 1 / 60); if (g) paint(); }, _in: (k, x, y) => { if (g && !g.over && game[k]) game[k](g, x, y); },
  };
  let reg = false; const register = () => { try { if (!reg && typeof Phase !== 'undefined' && Phase.provide) { reg = true; Phase.provide(offers); } } catch (e) { console.error(e); } };
  register(); window.addEventListener('load', register);      // whichever of the two files loads first
  window.addEventListener('resize', () => { if (el && S.open) size(); });
  window.Minis = S; return S;
})();
