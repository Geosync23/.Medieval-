'use strict';
/*
 * Game: the shared state of the king simulator (see docs/DESIGN.md).  No rendering here, so every page
 * (castle, town, adventure, battle) can load it and read or change the same saved game.
 *
 *   Game.hour()            game time of day as a float, 6..24
 *   Game.day               1..30
 *   Game.approval          0..100, how Underwall feels about the king (weighted from the four estates)
 *   Game.escort            knights walking with the king (0 = alone)
 *   Game.tick(realSeconds) advance the clock (callers stop calling it while a card is open)
 *   Game.choose(option)    apply an option of the decision engine: { fx, flags, later, tone }
 *   Game.missionDone(id, outcome), Game.weaponLearned(name)
 *   Game.on(event, fn)     'change' | 'hour' | 'day'
 */
const Game = (function () {
  const KEY = 'soldierking.v1', DAY0 = 360, DAY1 = 1320, MIN_PER_SEC = 960 / 1800;   // a waking day (06:00-22:00) lasts 30 real minutes
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const fresh = () => ({
    day: 1, min: DAY0,
    needs: { hunger: 60, rest: 100, clean: 75, spirits: 60 },
    est: { commons: 55, nobles: 55, church: 55, host: 60 },
    treasury: 800, granary: 8, renown: 10,
    nb: { drossen: -15, aurenne: 25, saltmere: 10, skarn: -10 },
    flags: {}, tones: {}, queue: [], seen: {},
    today: { court: false, box: false, meals: 0, bath: false, start: null },
    xp: 0, level: 1, points: 0, skills: { arm: 0, wind: 0, command: 0, presence: 0, habits: 0, purse: 0 }, tips: {},
    learned: ['Greatsword', 'Longbow'], missions: {}, open: [], escort: 0, log: [],
  });
  let S = fresh(); const subs = {};
  const emit = (e, a) => { for (const f of subs[e] || []) try { f(a); } catch (er) { console.error(er); } };
  const NEED_PER_HOUR = { hunger: -5, rest: -5.2, clean: -2.4, spirits: -1.2 };
  const ALIAS = { 'bandit-camp': 'wool-road', 'grey-pack': 'wolves', 'shrine-boar': 'reliquary' }, PAGE = { 'wool-road': 'bandit-camp', 'wolves': 'grey-pack', 'reliquary': 'shrine-boar', 'survey-party': 'quarry-brands', 'foragers': 'granary', 'strange-stone': 'tally-ledger' }, SOFT = { 'quarry-brands': 'survey-party', 'granary': 'foragers', 'tally-ledger': 'strange-stone' };   // SOFT: only when the court sent him   // adventure page id <-> court id
  // the king's skills: one point a level, five ranks each (docs/DESIGN.md, progression)
  const SKILLS = {
    arm: ['Sword arm', 'Your blows land harder: +8% weapon damage a rank.'],
    wind: ['Wind', 'You last longer: +10% health and stamina a rank.'],
    command: ['Command', 'Knights beside you fight better and regiments near you hold longer: +10% a rank.'],
    presence: ['Presence', 'When a ruling pleases an estate, it pleases them more: +10% to gains a rank.'],
    habits: ['Soldier\'s habits', 'Hunger, weariness and grime come on more slowly: 8% a rank.'],
    purse: ['Good stewardship', 'The week\'s taxes yield more: +6% a rank.'],
  };
  const need = l => 60 + 40 * (l - 1);
  const LABEL = { xp: 'Experience', commons: 'Commons', nobles: 'Nobles', church: 'Church', host: 'The Host', treasury: 'Treasury', granary: 'Granary', renown: 'Renown', drossen: 'Drossen', aurenne: 'Aurenne', saltmere: 'Saltmere', skarn: 'The clans', hunger: 'Food', rest: 'Rest', clean: 'Cleanliness', spirits: 'Spirits' };

  const G = {
    LABEL, DAY0, DAY1, missionPage: id => PAGE[id] || id,
    get S() { return S; },
    get day() { return S.day; },
    get min() { return S.min; },
    get escort() { return S.escort; }, set escort(v) { S.escort = v | 0; },
    get approval() { const e = S.est; return Math.round(e.commons * 0.55 + (e.nobles + e.church + e.host) * 0.15); },
    get tier() { const a = G.approval; return a >= 80 ? 0 : a >= 62 ? 1 : a >= 42 ? 2 : a >= 25 ? 3 : 4; },     // adoring, warm, civil, sour, hostile
    hour: () => S.min / 60,
    clock: () => { const m = Math.floor(S.min); return ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); },
    tod: () => S.min < 17 * 60 ? 'day' : S.min < 20 * 60 ? 'dusk' : 'night',
    weekday: () => ['Moonday', 'Tewsday', 'Wodensday', 'Thunorsday', 'Friggsday', 'Washday', 'Sunday'][(S.day - 1) % 7],
    flag: k => !!S.flags[k],
    on: (e, f) => { (subs[e] = subs[e] || []).push(f); },

    tick(dt) { G.pass(dt * MIN_PER_SEC); },
    pass(mins) {                       // advance game time by minutes, wearing the needs down
      if (mins <= 0) return; const h0 = Math.floor(S.min / 60); S.min = Math.min(S.min + mins, 24 * 60 - 1);
      const ease = 1 - 0.08 * S.skills.habits; for (const k in NEED_PER_HOUR) S.needs[k] = clamp(S.needs[k] + NEED_PER_HOUR[k] * ease * mins / 60, 0, 100);
      if (Math.floor(S.min / 60) !== h0) emit('hour', Math.floor(S.min / 60));
    },
    until(min) { if (S.min < min) G.pass(min - S.min); },

    /* the decision engine */
    apply(fx) {
      const moved = [];
      for (const k in fx || {}) { let v = fx[k]; if (!v) continue;
        if (k === 'xp') { G.xp(v); moved.push([LABEL.xp, v]); continue; }
        if (k in S.est) { if (v > 0) v *= 1 + 0.1 * S.skills.presence; S.est[k] = clamp(S.est[k] + v, 0, 100); } else if (k in S.nb) S.nb[k] = clamp(S.nb[k] + v, -100, 100); else if (k in S.needs) S.needs[k] = clamp(S.needs[k] + v, 0, 100);
        else if (k === 'treasury') S.treasury = Math.max(0, S.treasury + v); else if (k === 'granary') S.granary = clamp(S.granary + v, 0, 20); else if (k === 'renown') S.renown = Math.max(0, S.renown + v); else continue;
        moved.push([LABEL[k] || k, v]); }
      emit('change'); return moved;
    },
    choose(o) {
      const moved = G.apply(o.fx);
      for (const f of o.flags || []) S.flags[f] = true;
      for (const l of o.later || []) S.queue.push({ day: S.day + l.in, id: l.id });
      if (o.tone) S.tones[o.tone] = (S.tones[o.tone] || 0) + 1;
      if (o.mission && S.open.indexOf(o.mission) < 0) S.open.push(o.mission);
      G.save(); return moved;
    },
    due() { const out = S.queue.filter(q => q.day <= S.day).map(q => q.id); return out; },
    take(id) { const i = S.queue.findIndex(q => q.id === id && q.day <= S.day); if (i >= 0) S.queue.splice(i, 1); S.seen[id] = S.day; },
    manner() { let best = null, n = 2; for (const k in S.tones) if (S.tones[k] > n) { n = S.tones[k]; best = k; } return best ? { stern: 'the Stern', fair: 'the Fair', kind: 'the Kind', shrewd: 'the Shrewd', soldierly: 'the Blunt' }[best] : null; },

    /* progression */
    SKILLS, xpNeed: () => need(S.level),
    xp(n, why) { if (!(n > 0)) return; S.xp += n; let up = 0; while (S.xp >= need(S.level)) { S.xp -= need(S.level); S.level++; S.points++; up++; } if (up) emit('level', S.level); emit('change'); },
    spend(k) { if (S.points < 1 || !(k in S.skills) || S.skills[k] >= 5) return false; S.points--; S.skills[k]++; G.save(); emit('change'); return true; },
    combat() { const k = S.skills; return { dmg: 1 + 0.08 * k.arm, hp: 1 + 0.1 * k.wind, knights: 1 + 0.1 * k.command, morale: 1 + 0.08 * k.command + Math.min(0.25, S.renown / 400) }; },
    title() { return ['Captain', 'Captain', 'Lord of Harrow', 'King in name', 'King', 'King indeed', 'The Soldier King', 'Shield of Harrowmark', 'Edric the Great'][Math.min(8, Math.floor(S.level / 2))]; },
    battleDone(n, outcome, detail) {      // called by the war page: outcome is won | held | lost
      S.flags['battle' + n] = true; S.flags['battle' + n + '_' + outcome] = true; delete S.flags.battle_due;
      G.apply(outcome === 'won' ? { host: 6, commons: 6, nobles: 3, renown: 10, spirits: 15, xp: 120 } : outcome === 'held' ? { host: 2, commons: 2, renown: 5, xp: 80 } : { host: -6, commons: -6, nobles: -4, spirits: -15, xp: 50 });
      G.until(18 * 60); S.needs.clean = Math.min(S.needs.clean, 15); S.needs.rest = clamp(S.needs.rest - 30, 0, 100); G.save();
    },
    battleNo: () => Math.max(1, Math.min(4, Math.ceil(S.day / 7))),

    /* reports from the other phases */
    missionDone(id, outcome, detail) {      // called by the adventure page; ids there may differ from the court's (ALIAS)
      id = ALIAS[id] || (SOFT[id] && S.open.indexOf(SOFT[id]) >= 0 ? SOFT[id] : id); S.missions[id] = outcome; const i = S.open.indexOf(id); if (i >= 0) S.open.splice(i, 1);
      const r = (detail && detail.reward) || (outcome === 'success' ? { approval: 4, renown: 4 } : { approval: -3, renown: -1 });
      G.pass(240); S.needs.clean = Math.min(S.needs.clean, 30); S.needs.rest = clamp(S.needs.rest - 15, 0, 100);
      G.apply({ commons: r.approval || 0, treasury: r.gold || 0, renown: r.renown || 0, spirits: outcome === 'success' ? 8 : -10, xp: r.xp || (outcome === 'success' ? 30 : 10) }); S.flags['m:' + id + ':' + outcome] = true; G.save();
    },
    weaponLearned(name) { if (S.learned.indexOf(name) < 0) S.learned.push(name); G.apply({ spirits: 6, host: 1, xp: 15 }); G.save(); },

    /* the end of a day: returns what to tell the player */
    endDay() {
      const notes = [], t = S.today;
      if (!t.court) { notes.push('No court was held. The petitioners went home with their grievances, and added one.'); G.apply({ commons: -4, nobles: -3 }); }
      if (!t.box) { notes.push('The red box went unsigned. Master Pike has put it on your pillow.'); G.apply({ nobles: -2 }); }
      if (t.meals < 2) { notes.push('You barely ate. Mistress Brask has taken it personally.'); }
      if (S.needs.clean < 25) { notes.push('The court has begun to stand upwind of you.'); G.apply({ nobles: -2 }); }
      const late = S.min > DAY1 + 5; if (late) notes.push('You were late to bed. Tomorrow will know about it.');
      if (S.day % 7 === 0) { const tax = Math.round((260 + S.est.commons * 2) * (1 + 0.06 * S.skills.purse)); G.apply({ treasury: tax, granary: -1 }); notes.push('The week\'s taxes are in: ' + tax + ' crowns. The granary is a week emptier.'); }
      S.day++; S.min = DAY0; S.needs.rest = late ? 78 : 100; S.needs.hunger = clamp(S.needs.hunger - 10, 0, 100);
      S.today = { court: false, box: false, meals: 0, bath: false, start: null };
      G.save(); emit('day', S.day); emit('change'); return notes;
    },

    save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } },
    load() { try { const t = localStorage.getItem(KEY); if (!t) return false; const o = JSON.parse(t); if (!o || !o.est) return false; const f = fresh(); S = Object.assign(f, o); S.skills = Object.assign(fresh().skills, o.skills || {}); return true; } catch (e) { return false; } },
    reset() { S = fresh(); G.save(); emit('change'); },
  };
  G.load();
  return G;
})();
window.Game = Game;      // other pages test for window.Game
