'use strict';
/*
 * Snd: all sound, generated in code with Web Audio (no audio files).
 *   Snd.music(mood)   title | castle | court | town | night | dinner | adventure | duel | battle | none
 *   Snd.sfx(name)     click page coin bell thump horn door hit kill success fail level step splash
 *   Snd.muted, Snd.toggle()
 * Browsers only allow sound after a touch, so everything is silent until the first tap; calls made
 * before that are remembered (the music) or dropped (effects).  Every page may load this file or not:
 * callers write  window.Snd && Snd.sfx('click').
 */
const Snd = (function () {
  let ac = null, master = null, musicBus = null, sfxBus = null, mood = 'none', want = 'none', timer = 0, nextT = 0, step = 0, tune = null, muted = false;
  try { muted = localStorage.getItem('soldierking.mute') === '1'; } catch (e) { }
  const MODES = { dorian: [0, 2, 3, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10], ionian: [0, 2, 4, 5, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10] };
  // per mood: tempo (steps a minute, a step is a quaver), root (midi), mode, voices and how busy they are
  // The house style: regal and hopeful, storybook rather than grim. Major and mixolydian modes, a horn or flute
  // carrying the tune with a harmony a third below, a soft sustained chord under it, bells on the bar.
  const MOODS = {
    title: { bpm: 96, root: 50, mode: 'ionian', lead: 'horn', harm: 1, dens: 0.45, pluck: 0.55, drone: 0.35, pad: 0.6, chime: 0.6, drum: 0.3, seed: 11 },
    castle: { bpm: 112, root: 55, mode: 'mixo', lead: 'flute', harm: 0.5, dens: 0.5, pluck: 0.55, drone: 0.2, pad: 0.4, chime: 0.3, drum: 0, seed: 23 },
    court: { bpm: 92, root: 53, mode: 'ionian', lead: 'horn', harm: 1, dens: 0.38, pluck: 0.5, drone: 0.3, pad: 0.55, chime: 0.2, drum: 0.25, seed: 31 },
    town: { bpm: 160, root: 57, mode: 'ionian', lead: 'pluck', harm: 0, dens: 0.75, pluck: 0.6, drone: 0.1, pad: 0.15, chime: 0, drum: 0.5, seed: 47 },
    dinner: { bpm: 144, root: 53, mode: 'mixo', lead: 'flute', harm: 0.5, dens: 0.7, pluck: 0.7, drone: 0.15, pad: 0.2, chime: 0, drum: 0.45, seed: 53 },
    night: { bpm: 76, root: 50, mode: 'dorian', lead: 'flute', harm: 0, dens: 0.26, pluck: 0.25, drone: 0.4, pad: 0.6, chime: 0.5, drum: 0, seed: 61 },
    hope: { bpm: 100, root: 55, mode: 'ionian', lead: 'flute', harm: 1, dens: 0.5, pluck: 0.6, drone: 0.2, pad: 0.6, chime: 0.5, drum: 0.2, seed: 67 },
    adventure: { bpm: 168, root: 52, mode: 'dorian', lead: 'pluck', harm: 0.5, dens: 0.7, pluck: 0.5, drone: 0.35, pad: 0.25, chime: 0, drum: 0.7, seed: 71 },
    duel: { bpm: 148, root: 50, mode: 'aeolian', lead: 'pluck', harm: 0, dens: 0.5, pluck: 0.3, drone: 0.55, pad: 0.2, chime: 0, drum: 0.8, seed: 83 },
    battle: { bpm: 176, root: 48, mode: 'dorian', lead: 'horn', harm: 1, dens: 0.45, pluck: 0.2, drone: 0.6, pad: 0.35, chime: 0, drum: 1, seed: 97 },
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function init() {
    if (ac) return true; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    try { ac = new AC(); } catch (e) { return false; }
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.9; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = 0.42; musicBus.connect(master); sfxBus = ac.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
    return true;
  }
  function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(bus, type, f, t, a, d, peak, o) {
    const osc = ac.createOscillator(), g = ac.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, t); if (o && o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + a + d);
    if (o && o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.2; lg.gain.value = f * 0.008; l.connect(lg); lg.connect(osc.frequency); l.start(t + 0.08); l.stop(t + a + d + 0.05); }
    let node = osc; if (o && o.lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); if (o.lpTo) fl.frequency.exponentialRampToValueAtTime(o.lpTo, t + a + d); osc.connect(fl); node = fl; }
    env(g, t, a, d, peak); node.connect(g); g.connect(bus); osc.start(t); osc.stop(t + a + d + 0.05);
  }
  let noiseBuf = null;
  function noise(bus, t, d, peak, o) {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const src = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(); src.buffer = noiseBuf; fl.type = (o && o.type) || 'bandpass'; fl.frequency.setValueAtTime((o && o.f) || 1200, t); if (o && o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + d); fl.Q.value = (o && o.q) || 1;
    env(g, t, 0.004, d, peak); src.connect(fl); fl.connect(g); g.connect(bus); src.start(t, Math.random() * 0.5); src.stop(t + d + 0.05);
  }
  /* ---------- voices ---------- */
  const pluck = (f, t, v) => { tone(musicBus, 'triangle', f, t, 0.004, 0.55, 0.3 * v, { lp: 3200, lpTo: 500 }); tone(musicBus, 'sawtooth', f * 2, t, 0.003, 0.12, 0.05 * v, { lp: 4200 }); };
  const flute = (f, t, d, v) => { tone(musicBus, 'sine', f, t, 0.06, d, 0.26 * v, { vib: true }); tone(musicBus, 'triangle', f * 2, t, 0.05, d * 0.7, 0.04 * v); };
  const hornV = (f, t, d, v) => { tone(musicBus, 'sawtooth', f, t, 0.09, d, 0.17 * v, { lp: 600, lpTo: 1500 }); tone(musicBus, 'triangle', f, t, 0.07, d, 0.12 * v); };
  const padV = (notes, t, d, v) => { for (const n of notes) tone(musicBus, 'sine', hz(n), t, d * 0.35, d * 0.75, 0.07 * v); };
  const chime = (f, t, v) => { tone(musicBus, 'sine', f, t, 0.004, 1.6, 0.1 * v); tone(musicBus, 'sine', f * 2.76, t, 0.004, 0.7, 0.03 * v); };
  const drum = (t, v, hi) => { tone(musicBus, 'sine', hi ? 180 : 110, t, 0.002, hi ? 0.1 : 0.22, 0.6 * v, { to: hi ? 120 : 52 }); noise(musicBus, t, hi ? 0.05 : 0.09, 0.18 * v, { f: hi ? 2600 : 700, q: 0.7 }); };
  const droneV = (f, t, d, v) => { tone(musicBus, 'sawtooth', f, t, 0.5, d, 0.07 * v, { lp: 420 }); tone(musicBus, 'sawtooth', f * 1.498, t, 0.6, d, 0.045 * v, { lp: 380 }); };
  /* ---------- the tune: an A A' B A' form of four 16-step phrases, made once per mood from its seed ---------- */
  function compose(m) {
    const r = rng(m.seed), sc = MODES[m.mode], ph = () => { const out = []; let deg = [0, 2, 4][(r() * 3) | 0] + 7;
      for (let i = 0; i < 16; i++) { const strong = i % 4 === 0, play = r() < (strong ? 0.95 : m.dens); if (play) { const j = r(); deg += j < 0.35 ? 1 : j < 0.7 ? -1 : j < 0.82 ? 2 : j < 0.94 ? -2 : 0; deg = Math.max(3, Math.min(14, deg)); out.push(deg); } else out.push(-1); }
      out[15] = -1; return out; };
    const A = ph(), B = ph(), A2 = A.slice(); A2[12] = 7; A2[13] = -1; A2[14] = -1; const B2 = B.slice(); B2[12] = 9; B2[14] = 8;
    const bass = [0, 0, 3, 4, 0, 5, 3, 4].map(d => d + (r() < 0.2 ? 2 : 0));
    return { mel: A.concat(A2, B2, A2), bass, note: d => m.root + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7] };
  }
  function schedule() {
    if (!ac || mood === 'none') return; const m = MOODS[mood], dt = 60 / m.bpm / 2 * 2;      // seconds a step
    while (nextT < ac.currentTime + 0.25) {
      const i = step % 64, bar = Math.floor(step / 8) % 8, t = nextT, d = tune.mel[i];
      const lead = (dg, vol) => { const f = hz(tune.note(dg)); if (m.lead === 'flute') { let len = 1; while (i + len < 64 && tune.mel[i + len] < 0 && len < 4) len++; flute(f, t, dt * len * 0.95, 0.9 * vol); } else if (m.lead === 'horn') hornV(f / 2, t, dt * 1.8, vol); else pluck(f, t, vol); };
      if (d >= 0) { lead(d, 1); if (m.harm && i % 4 === 0 && (m.harm >= 1 || i % 8 === 0)) lead(d - 2, 0.55); }
      if (m.pad && step % 16 === 0) { const b0 = tune.bass[bar]; padV([tune.note(b0), tune.note(b0 + 2), tune.note(b0 + 4), tune.note(b0 + 7)], t, dt * 16, m.pad); }
      if (m.chime && step % 16 === 0 && rngStep() < m.chime) chime(hz(tune.note(tune.bass[bar] + 14 + (bar % 2 ? 4 : 0))), t, 1);
      if (m.pluck && step % 2 === 0 && (step % 8 === 0 || rngStep() < m.pluck)) pluck(hz(tune.note(tune.bass[bar]) - 12 + (step % 8 === 4 ? 7 : 0)), t, 0.55);
      if (m.drone && step % 16 === 0) droneV(hz(m.root - 12), t, dt * 16.5, m.drone);
      if (m.drum) { const b = step % 8; if (b === 0) drum(t, m.drum, false); else if (b === 4 || (m.drum > 0.6 && (b === 3 || b === 6)) || (m.drum >= 1 && b === 7)) drum(t, m.drum * 0.6, true); }
      nextT += dt; step++;
    }
  }
  let rs = 1; const rngStep = () => { rs = (rs * 9301 + 49297) % 233280; return rs / 233280; };
  function start(k) {
    mood = k; clearInterval(timer); if (k === 'none' || !MOODS[k] || !ac) return;
    tune = compose(MOODS[k]); step = 0; nextT = ac.currentTime + 0.15; musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.setValueAtTime(0.0001, ac.currentTime); musicBus.gain.exponentialRampToValueAtTime(0.42, ac.currentTime + 1.2);
    timer = setInterval(schedule, 80); schedule();
  }
  /* ---------- effects ---------- */
  const FX = {
    click: t => tone(sfxBus, 'triangle', 660, t, 0.002, 0.06, 0.25, { to: 440 }),
    page: t => noise(sfxBus, t, 0.22, 0.25, { f: 900, to: 3200, q: 0.8 }),
    coin: t => { tone(sfxBus, 'square', 1568, t, 0.002, 0.07, 0.12); tone(sfxBus, 'square', 2093, t + 0.07, 0.002, 0.22, 0.12); },
    bell: t => { for (const [m, v] of [[1, 0.3], [2.01, 0.15], [2.76, 0.1], [5.4, 0.05]]) tone(sfxBus, 'sine', 392 * m, t, 0.005, 2.2 / Math.sqrt(m), v); },
    thump: t => { for (let i = 0; i < 3; i++) { tone(sfxBus, 'sine', 90, t + i * 0.32, 0.003, 0.2, 0.7, { to: 45 }); noise(sfxBus, t + i * 0.32, 0.05, 0.2, { f: 500 }); } },
    horn: t => { tone(sfxBus, 'sawtooth', 196, t, 0.08, 0.5, 0.25, { lp: 900 }); tone(sfxBus, 'sawtooth', 294, t + 0.45, 0.08, 1.1, 0.3, { lp: 1100 }); },
    door: t => { tone(sfxBus, 'sine', 120, t, 0.004, 0.18, 0.5, { to: 60 }); noise(sfxBus, t, 0.12, 0.2, { f: 320, q: 2 }); },
    hit: t => { noise(sfxBus, t, 0.07, 0.4, { f: 1800, to: 500, q: 0.7 }); tone(sfxBus, 'square', 180, t, 0.002, 0.06, 0.2, { to: 90 }); },
    kill: t => { noise(sfxBus, t, 0.16, 0.4, { f: 900, to: 200, q: 0.6 }); tone(sfxBus, 'sine', 140, t, 0.003, 0.2, 0.4, { to: 50 }); },
    step: t => noise(sfxBus, t, 0.04, 0.08, { f: 420, q: 1.5 }),
    splash: t => noise(sfxBus, t, 0.5, 0.3, { f: 2400, to: 600, q: 0.5 }),
    success: t => [0, 4, 7, 12].forEach((n, i) => tone(sfxBus, 'triangle', hz(62 + n), t + i * 0.11, 0.005, 0.4, 0.25)),
    fail: t => [0, -1, -5].forEach((n, i) => tone(sfxBus, 'sawtooth', hz(57 + n), t + i * 0.2, 0.01, 0.45, 0.16, { lp: 900 })),
    level: t => [0, 7, 12, 16, 19].forEach((n, i) => tone(sfxBus, 'triangle', hz(60 + n), t + i * 0.09, 0.005, 0.6, 0.24)),
  };
  const S = {
    get muted() { return muted; }, MOODS,
    unlock() { if (!init()) return; if (ac.state === 'suspended') ac.resume(); if (want !== mood) start(want); },
    music(k) { if (!MOODS[k]) k = 'none'; want = k; if (ac && ac.state === 'running' && k !== mood) { if (mood !== 'none' && k !== 'none') { musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.setTargetAtTime(0.0001, ac.currentTime, 0.25); setTimeout(() => { if (want === k) start(k); }, 700); } else start(k); } },
    sfx(name) { if (!ac || ac.state !== 'running' || muted || !FX[name]) return; try { FX[name](ac.currentTime + 0.01); } catch (e) { } },
    toggle() { muted = !muted; try { localStorage.setItem('soldierking.mute', muted ? '1' : '0'); } catch (e) { } if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.05); return muted; },
  };
  for (const ev of ['pointerdown', 'touchend', 'keydown', 'click']) window.addEventListener(ev, () => S.unlock(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (ac) { if (document.hidden) ac.suspend(); else if (!muted || true) ac.resume(); } });
  window.Snd = S; return S;
})();
