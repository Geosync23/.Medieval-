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
    // ---- the song book.  The ten above are the first songs and are not changed; these are the others.
    //   extra fields: len (steps a phrase: 12 gives a lilting three-time), form, prog (the bass under the eight bars), leap, lo/hi (range)
    // the castle by day: one for each day of the week after the first, then round again
    castle2: { bpm: 104, root: 57, mode: 'ionian', lead: 'viol', harm: 0.5, dens: 0.55, pluck: 0.6, drone: 0.15, pad: 0.45, chime: 0.2, drum: 0, seed: 131, form: 'ABAB', prog: [0, 3, 4, 0, 5, 3, 4, 0] },
    castle3: { bpm: 132, root: 52, mode: 'mixo', lead: 'flute', harm: 0.5, dens: 0.6, pluck: 0.7, drone: 0.1, pad: 0.3, chime: 0, drum: 0.2, seed: 149, len: 12, prog: [0, 0, 4, 4, 3, 3, 4, 0] },
    castle4: { bpm: 96, root: 50, mode: 'dorian', lead: 'reed', harm: 0, dens: 0.45, pluck: 0.65, drone: 0.3, pad: 0.4, chime: 0.35, drum: 0, seed: 163, form: 'AABC', prog: [0, 6, 3, 4, 0, 6, 4, 0] },
    castle5: { bpm: 120, root: 53, mode: 'ionian', lead: 'pluck', harm: 0.5, dens: 0.7, pluck: 0.4, drone: 0.1, pad: 0.5, chime: 0.4, drum: 0, seed: 179, prog: [0, 4, 5, 3, 0, 4, 3, 4], leap: 0.3 },
    castle6: { bpm: 108, root: 55, mode: 'ionian', lead: 'horn', harm: 1, dens: 0.4, pluck: 0.6, drone: 0.25, pad: 0.55, chime: 0.3, drum: 0.15, seed: 193, form: 'ABAB', prog: [0, 5, 3, 4, 0, 5, 1, 4] },
    castle7: { bpm: 126, root: 57, mode: 'dorian', lead: 'viol', harm: 0, dens: 0.6, pluck: 0.75, drone: 0.2, pad: 0.25, chime: 0, drum: 0.25, seed: 211, len: 12, form: 'AABC', prog: [0, 0, 6, 6, 3, 3, 4, 4] },
    castle8: { bpm: 100, root: 48, mode: 'mixo', lead: 'flute', harm: 1, dens: 0.42, pluck: 0.5, drone: 0.3, pad: 0.6, chime: 0.5, drum: 0, seed: 227, prog: [0, 6, 0, 3, 0, 6, 4, 0], hi: 16 },
    // mornings, suppers, evenings, the town
    hope2: { bpm: 92, root: 57, mode: 'ionian', lead: 'viol', harm: 1, dens: 0.42, pluck: 0.5, drone: 0.2, pad: 0.65, chime: 0.55, drum: 0, seed: 233, prog: [0, 3, 0, 4, 5, 3, 4, 0] },
    hope3: { bpm: 108, root: 52, mode: 'mixo', lead: 'flute', harm: 0.5, dens: 0.5, pluck: 0.65, drone: 0.15, pad: 0.5, chime: 0.4, drum: 0, seed: 241, len: 12 },
    dinner2: { bpm: 152, root: 55, mode: 'ionian', lead: 'reed', harm: 0.5, dens: 0.75, pluck: 0.7, drone: 0.1, pad: 0.15, chime: 0, drum: 0.5, seed: 251, len: 12, form: 'ABAB', prog: [0, 0, 3, 4, 0, 0, 4, 0] },
    dinner3: { bpm: 136, root: 50, mode: 'dorian', lead: 'viol', harm: 0.5, dens: 0.7, pluck: 0.8, drone: 0.2, pad: 0.2, chime: 0, drum: 0.45, seed: 263, prog: [0, 6, 0, 6, 3, 4, 0, 0], leap: 0.3 },
    feast: { bpm: 172, root: 57, mode: 'mixo', lead: 'reed', harm: 1, dens: 0.8, pluck: 0.75, drone: 0.2, pad: 0.15, chime: 0, drum: 0.7, seed: 269, len: 12, form: 'ABAB', prog: [0, 0, 6, 6, 0, 0, 4, 0] },
    lantern: { bpm: 84, root: 55, mode: 'ionian', lead: 'pluck', harm: 0.5, dens: 0.5, pluck: 0.35, drone: 0.2, pad: 0.7, chime: 0.8, drum: 0, seed: 277, len: 12, prog: [0, 5, 3, 4, 0, 5, 3, 0], hi: 16 },
    night2: { bpm: 68, root: 53, mode: 'ionian', lead: 'viol', harm: 0, dens: 0.28, pluck: 0.3, drone: 0.3, pad: 0.7, chime: 0.4, drum: 0, seed: 281, len: 12, prog: [0, 5, 3, 4, 0, 5, 4, 0] },
    night3: { bpm: 72, root: 48, mode: 'aeolian', lead: 'flute', harm: 0, dens: 0.24, pluck: 0.2, drone: 0.45, pad: 0.6, chime: 0.6, drum: 0, seed: 293, form: 'AABC', prog: [0, 5, 6, 4, 0, 5, 6, 0] },
    lullaby: { bpm: 66, root: 60, mode: 'ionian', lead: 'pluck', harm: 0, dens: 0.4, pluck: 0.2, drone: 0, pad: 0.5, chime: 0.3, drum: 0, seed: 307, len: 12, prog: [0, 4, 0, 4, 3, 0, 4, 0], lo: 5, hi: 12 },
    town2: { bpm: 148, root: 55, mode: 'mixo', lead: 'reed', harm: 0, dens: 0.7, pluck: 0.7, drone: 0.15, pad: 0.1, chime: 0, drum: 0.5, seed: 311, len: 12 },
    town3: { bpm: 168, root: 52, mode: 'dorian', lead: 'viol', harm: 0.5, dens: 0.75, pluck: 0.6, drone: 0.1, pad: 0.15, chime: 0, drum: 0.55, seed: 331, form: 'ABAB', prog: [0, 6, 0, 4, 0, 6, 4, 0] },
    // rides: easy going, on the trail, close work, and the dark ones
    ride1: { bpm: 124, root: 55, mode: 'mixo', lead: 'flute', harm: 0.5, dens: 0.55, pluck: 0.7, drone: 0.2, pad: 0.3, chime: 0, drum: 0.35, seed: 347, len: 12, prog: [0, 0, 6, 6, 3, 3, 4, 0] },
    ride2: { bpm: 136, root: 50, mode: 'ionian', lead: 'horn', harm: 1, dens: 0.45, pluck: 0.6, drone: 0.2, pad: 0.35, chime: 0, drum: 0.45, seed: 353, form: 'ABAB', prog: [0, 3, 4, 0, 5, 3, 4, 4] },
    trail2: { bpm: 160, root: 57, mode: 'dorian', lead: 'viol', harm: 0.5, dens: 0.65, pluck: 0.55, drone: 0.35, pad: 0.2, chime: 0, drum: 0.7, seed: 367, prog: [0, 6, 0, 3, 0, 6, 4, 0], leap: 0.3 },
    trail3: { bpm: 176, root: 50, mode: 'aeolian', lead: 'pluck', harm: 0.5, dens: 0.75, pluck: 0.4, drone: 0.4, pad: 0.25, chime: 0, drum: 0.75, seed: 379, len: 12, form: 'AABC', prog: [0, 0, 5, 6, 0, 0, 6, 4] },
    trail4: { bpm: 156, root: 53, mode: 'mixo', lead: 'reed', harm: 1, dens: 0.6, pluck: 0.6, drone: 0.3, pad: 0.2, chime: 0, drum: 0.65, seed: 389, form: 'ABAB', prog: [0, 6, 3, 0, 0, 6, 4, 0] },
    trail5: { bpm: 164, root: 48, mode: 'dorian', lead: 'horn', harm: 1, dens: 0.5, pluck: 0.45, drone: 0.45, pad: 0.3, chime: 0, drum: 0.8, seed: 397, prog: [0, 3, 6, 4, 0, 3, 4, 0] },
    duel2: { bpm: 156, root: 52, mode: 'phrygian', lead: 'viol', harm: 0, dens: 0.55, pluck: 0.3, drone: 0.6, pad: 0.15, chime: 0, drum: 0.9, seed: 401, prog: [0, 1, 0, 6, 0, 1, 4, 0] },
    duel3: { bpm: 184, root: 50, mode: 'aeolian', lead: 'reed', harm: 0.5, dens: 0.65, pluck: 0.25, drone: 0.55, pad: 0.2, chime: 0, drum: 1, seed: 409, len: 12, form: 'ABAB', prog: [0, 0, 5, 4, 0, 0, 6, 4] },
    dark1: { bpm: 88, root: 47, mode: 'aeolian', lead: 'viol', harm: 0, dens: 0.3, pluck: 0.25, drone: 0.6, pad: 0.5, chime: 0.25, drum: 0.3, seed: 419, form: 'AABC', prog: [0, 5, 0, 3, 0, 5, 6, 4] },
    dark2: { bpm: 104, root: 49, mode: 'phrygian', lead: 'flute', harm: 0, dens: 0.35, pluck: 0.4, drone: 0.55, pad: 0.4, chime: 0, drum: 0.45, seed: 431, len: 12, prog: [0, 1, 0, 1, 3, 1, 0, 0] },
    // the four fields, the muster before them and the quiet after
    muster: { bpm: 84, root: 50, mode: 'dorian', lead: 'horn', harm: 1, dens: 0.3, pluck: 0, drone: 0.6, pad: 0.5, chime: 0, drum: 0.6, seed: 433, prog: [0, 0, 6, 0, 3, 0, 4, 0] },
    muster2: { bpm: 92, root: 48, mode: 'aeolian', lead: 'viol', harm: 0, dens: 0.32, pluck: 0.2, drone: 0.65, pad: 0.45, chime: 0, drum: 0.7, seed: 439, len: 12, prog: [0, 0, 5, 5, 6, 6, 4, 4] },
    battle2: { bpm: 168, root: 50, mode: 'aeolian', lead: 'horn', harm: 1, dens: 0.5, pluck: 0.25, drone: 0.6, pad: 0.3, chime: 0, drum: 1, seed: 443, len: 12, form: 'ABAB', prog: [0, 0, 5, 6, 0, 0, 6, 4] },
    battle3: { bpm: 184, root: 47, mode: 'phrygian', lead: 'reed', harm: 1, dens: 0.55, pluck: 0.3, drone: 0.65, pad: 0.3, chime: 0, drum: 1, seed: 449, prog: [0, 1, 0, 6, 0, 1, 3, 4], leap: 0.3 },
    battle4: { bpm: 172, root: 52, mode: 'dorian', lead: 'horn', harm: 1, dens: 0.5, pluck: 0.2, drone: 0.7, pad: 0.45, chime: 0.2, drum: 1, seed: 457, form: 'AABC', prog: [0, 3, 6, 4, 0, 3, 4, 0], hi: 16 },
    lament: { bpm: 60, root: 50, mode: 'aeolian', lead: 'viol', harm: 0, dens: 0.25, pluck: 0.15, drone: 0.5, pad: 0.7, chime: 0.3, drum: 0, seed: 461, prog: [0, 5, 3, 4, 0, 5, 6, 0] },
  };
  // which song a request plays.  Day 1 is always the first of each list, so the opening sounds as it always has.
  const POOLS = {
    castle: ['castle', 'castle2', 'castle3', 'castle4', 'castle5', 'castle6', 'castle7', 'castle8'], hope: ['hope', 'hope2', 'hope3'],
    dinner: ['dinner', 'dinner2', 'dinner3'], night: ['night', 'night2', 'night3'], town: ['town', 'town2', 'town3'],
    adventure: ['adventure', 'ride1', 'trail2', 'ride2', 'trail3', 'trail4', 'trail5'], duel: ['duel', 'duel2', 'duel3'], dark: ['dark1', 'dark2'],
    muster: ['muster', 'muster2'], battle: ['battle', 'battle2', 'battle3', 'battle4'],
  };
  const dayN = () => { try { return Math.max(1, (window.Game && window.Game.S && window.Game.S.day) | 0) || 1; } catch (e) { return 1; } };
  const hashN = () => { const h = String(location.hash || ''); const d = h.match(/^#(\d+)$/); if (d) return +d[1] - 1; let n = 0; for (let i = 0; i < h.length; i++) n = (n * 31 + h.charCodeAt(i)) % 9973; return n; };
  function resolve(k) {
    const away = /adventure|war|battle/.test(location.pathname); if (away && k === 'night') k = 'dark';
    const p = POOLS[k]; if (!p) return k; const n = away ? hashN() + (k === 'adventure' || k === 'duel' || k === 'dark' ? 0 : 0) : dayN() - 1; return p[((n % p.length) + p.length) % p.length];
  }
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
  const viol = (f, t, d, v) => { tone(musicBus, 'sawtooth', f, t, 0.07, d, 0.1 * v, { lp: 1400, lpTo: 2200, vib: true }); tone(musicBus, 'triangle', f, t, 0.06, d, 0.1 * v, { vib: true }); };
  const reed = (f, t, d, v) => { tone(musicBus, 'square', f, t, 0.025, d, 0.075 * v, { lp: 1700, vib: true }); tone(musicBus, 'triangle', f, t, 0.02, d * 0.8, 0.07 * v); };
  const flute = (f, t, d, v) => { tone(musicBus, 'sine', f, t, 0.06, d, 0.26 * v, { vib: true }); tone(musicBus, 'triangle', f * 2, t, 0.05, d * 0.7, 0.04 * v); };
  const hornV = (f, t, d, v) => { tone(musicBus, 'sawtooth', f, t, 0.09, d, 0.17 * v, { lp: 600, lpTo: 1500 }); tone(musicBus, 'triangle', f, t, 0.07, d, 0.12 * v); };
  const padV = (notes, t, d, v) => { for (const n of notes) tone(musicBus, 'sine', hz(n), t, d * 0.35, d * 0.75, 0.07 * v); };
  const chime = (f, t, v) => { tone(musicBus, 'sine', f, t, 0.004, 1.6, 0.1 * v); tone(musicBus, 'sine', f * 2.76, t, 0.004, 0.7, 0.03 * v); };
  const drum = (t, v, hi) => { tone(musicBus, 'sine', hi ? 180 : 110, t, 0.002, hi ? 0.1 : 0.22, 0.6 * v, { to: hi ? 120 : 52 }); noise(musicBus, t, hi ? 0.05 : 0.09, 0.18 * v, { f: hi ? 2600 : 700, q: 0.7 }); };
  const droneV = (f, t, d, v) => { tone(musicBus, 'sawtooth', f, t, 0.5, d, 0.07 * v, { lp: 420 }); tone(musicBus, 'sawtooth', f * 1.498, t, 0.6, d, 0.045 * v, { lp: 380 }); };
  /* ---------- the tune: an A A' B A' form of four 16-step phrases, made once per mood from its seed ---------- */
  function compose(m) {
    const L = m.len || 16, bt = L === 12 ? 3 : 4, lp = m.leap || 0.24, lo = m.lo || 3, hi = m.hi || 14;
    const r = rng(m.seed), sc = MODES[m.mode], ph = () => { const out = []; let deg = [0, 2, 4][(r() * 3) | 0] + 7;
      for (let i = 0; i < L; i++) { const strong = i % bt === 0, play = r() < (strong ? 0.95 : m.dens); if (play) { const j = r(), s1 = m.leap ? (1 - lp) / 2 : 0.35, s2 = m.leap ? s1 * 2 + lp / 2 : 0.82; deg += j < s1 ? 1 : j < s1 * 2 ? -1 : j < s2 ? 2 : j < (m.leap ? 0.97 : 0.94) ? -2 : 0; deg = Math.max(lo, Math.min(hi, deg)); out.push(deg); } else out.push(-1); }
      out[L - 1] = -1; return out; };
    const A = ph(), B = ph(), A2 = A.slice(); A2[L - 4] = 7; A2[L - 3] = -1; A2[L - 2] = -1; const B2 = B.slice(); B2[L - 4] = 9; B2[L - 2] = 8;
    const bass = m.prog ? m.prog.slice() : [0, 0, 3, 4, 0, 5, 3, 4].map(d => d + (r() < 0.2 ? 2 : 0));
    let mel = A.concat(A2, B2, A2);
    if (m.form === 'ABAB') mel = A.concat(B, A, B2.slice(0, L - 4).concat(A2.slice(L - 4)));
    else if (m.form === 'AABC') { const C = ph(); C[L - 4] = 7; C[L - 3] = -1; C[L - 2] = -1; mel = A.concat(A2, B, C); }
    return { mel, L, bass, note: d => m.root + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7] };
  }
  function schedule() {
    if (!ac || mood === 'none') return; const m = MOODS[mood], dt = 60 / m.bpm / 2 * 2;      // seconds a step
    while (nextT < ac.currentTime + 0.25) {
      const L = tune.L, N = L * 4, hb = L / 2, i = step % N, bar = Math.floor(step / hb) % 8, t = nextT, d = tune.mel[i];
      const lead = (dg, vol) => { const f = hz(tune.note(dg)); if (m.lead === 'flute') { let len = 1; while (i + len < N && tune.mel[i + len] < 0 && len < 4) len++; flute(f, t, dt * len * 0.95, 0.9 * vol); } else if (m.lead === 'viol' || m.lead === 'reed') { let len = 1; while (i + len < N && tune.mel[i + len] < 0 && len < 3) len++; (m.lead === 'viol' ? viol : reed)(f, t, dt * len * 0.95, 0.9 * vol); } else if (m.lead === 'horn') hornV(f / 2, t, dt * 1.8, vol); else pluck(f, t, vol); };
      if (d >= 0) { lead(d, 1); if (m.harm && i % (hb / 2) === 0 && (m.harm >= 1 || i % hb === 0)) lead(d - 2, 0.55); }
      if (m.pad && step % L === 0) { const b0 = tune.bass[bar]; padV([tune.note(b0), tune.note(b0 + 2), tune.note(b0 + 4), tune.note(b0 + 7)], t, dt * L, m.pad); }
      if (m.chime && step % L === 0 && rngStep() < m.chime) chime(hz(tune.note(tune.bass[bar] + 14 + (bar % 2 ? 4 : 0))), t, 1);
      if (m.pluck && (L === 12 ? step % 3 === 0 || (step % 6 === 4 && rngStep() < m.pluck * 0.5) : step % 2 === 0) && (step % hb === 0 || rngStep() < m.pluck)) pluck(hz(tune.note(tune.bass[bar]) - 12 + (step % hb === (L === 12 ? 3 : 4) ? 7 : 0)), t, 0.55);
      if (m.drone && step % L === 0) droneV(hz(m.root - 12), t, dt * (L + 0.5), m.drone);
      if (m.drum && L === 12) { const b = step % 6; if (b === 0) drum(t, m.drum, false); else if (b === 3 || (m.drum > 0.6 && b === 5) || (m.drum >= 1 && b === 2)) drum(t, m.drum * 0.6, true); }
      else if (m.drum) { const b = step % 8; if (b === 0) drum(t, m.drum, false); else if (b === 4 || (m.drum > 0.6 && (b === 3 || b === 6)) || (m.drum >= 1 && b === 7)) drum(t, m.drum * 0.6, true); }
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
    cheer: t => { noise(sfxBus, t, 0.9, 0.22, { f: 700, to: 1700, q: 0.6 }); noise(sfxBus, t + 0.12, 0.7, 0.14, { f: 1200, to: 2400, q: 0.8 }); },
    step: t => noise(sfxBus, t, 0.04, 0.08, { f: 420, q: 1.5 }),
    splash: t => noise(sfxBus, t, 0.5, 0.3, { f: 2400, to: 600, q: 0.5 }),
    success: t => [0, 4, 7, 12].forEach((n, i) => tone(sfxBus, 'triangle', hz(62 + n), t + i * 0.11, 0.005, 0.4, 0.25)),
    fail: t => [0, -1, -5].forEach((n, i) => tone(sfxBus, 'sawtooth', hz(57 + n), t + i * 0.2, 0.01, 0.45, 0.16, { lp: 900 })),
    level: t => [0, 7, 12, 16, 19].forEach((n, i) => tone(sfxBus, 'triangle', hz(60 + n), t + i * 0.09, 0.005, 0.6, 0.24)),
  };
  const S = {
    get muted() { return muted; }, MOODS, POOLS, resolve, get playing() { return mood; }, songs: () => Object.keys(MOODS), _compose: k => compose(MOODS[k]).mel,
    unlock() { if (!init()) return; if (ac.state === 'suspended') ac.resume(); if (want !== mood) start(want); },
    music(k) { k = resolve(k); if (!MOODS[k]) k = 'none'; want = k; if (ac && ac.state === 'running' && k !== mood) { if (mood !== 'none' && k !== 'none') { musicBus.gain.cancelScheduledValues(ac.currentTime); musicBus.gain.setTargetAtTime(0.0001, ac.currentTime, 0.25); setTimeout(() => { if (want === k) start(k); }, 700); } else start(k); } },
    note(m, v) { if (!ac || ac.state !== 'running' || muted) return; try { const t = ac.currentTime + 0.01, f = hz(m); tone(sfxBus, 'sine', f, t, 0.004, 1.5, 0.28 * (v || 1)); tone(sfxBus, 'sine', f * 2.76, t, 0.004, 0.6, 0.07 * (v || 1)); tone(sfxBus, 'triangle', f * 2, t, 0.004, 0.9, 0.06 * (v || 1)); } catch (e) { } },
    sfx(name) { if (!ac || ac.state !== 'running' || muted || !FX[name]) return; try { FX[name](ac.currentTime + 0.01); } catch (e) { } },
    toggle() { muted = !muted; try { localStorage.setItem('soldierking.mute', muted ? '1' : '0'); } catch (e) { } if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ac.currentTime, 0.05); return muted; },
  };
  for (const ev of ['pointerdown', 'touchend', 'keydown', 'click']) window.addEventListener(ev, () => S.unlock(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (ac) { if (document.hidden) ac.suspend(); else if (!muted || true) ac.resume(); } });
  window.Snd = S; return S;
})();
