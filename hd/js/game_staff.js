'use strict';
/*
 * The household's day (docs/DESIGN.md, sections 4.6 and 5), first version: a presence timetable.
 * The castle's rooms already place a figure at every post.  Here the day is cut into seven blocks; each
 * area is as full as that hour makes it, and each named person is in exactly one place per block
 * (a figure is added where the room has none for them).  The garrison stands watch at all hours.
 * Not yet done: people walking from one area to the next, beds as places, personal threads.
 */
const GameStaff = (function () {
  const BLOCKS = ['dawn', 'court', 'midday', 'afternoon', 'dinner', 'evening', 'night'];
  const block = h => h < 6 ? 6 : h < 8 ? 0 : h < 11 ? 1 : h < 13 ? 2 : h < 17.5 ? 3 : h < 20 ? 4 : h < 22 ? 5 : 6;
  // how much of an area's ordinary (non-guard, unnamed) household is there in each block
  const FULL = { W1: [.3, 1, .3, .2, 0, 0, 0], N1: [.3, .6, 1, 1, .3, .2, 0], N2: [1, .5, .5, .6, .3, 1, .5], N0: [1, .5, .6, .5, .3, .9, .7], W0: [.8, .5, .7, .6, 1, .5, .1], BK0: [1, .6, .6, .8, .5, 1, .8],
    CH0: [.8, .5, .5, .6, .9, .6, .3], RC0: [.2, .3, .5, .8, .3, 1, 0], court: [.5, .8, 1, 1, .5, .3, 0], bailey: [.6, 1, 1, 1, .5, .3, 0], garden: [.4, .7, 1, 1, .5, .3, 0] };
  // where each named person is, block by block (dawn, court, midday, afternoon, dinner, evening, night)
  const V = (role, fem, top, where, job) => ({ role, fem, top, where, job });
  const VIP = {
    'Queen Elinor': V('noble', true, 0x6a3a8a, ['N2', 'W1', 'garden', 'N2', 'W0', 'N2', 'N2'], 'the queen'),
    'Prince Tam': V('noble', false, 0x8a2a3a, ['N2', 'N2', 'garden', 'bailey', 'W0', 'N2', 'N2'], 'the prince, aged eight'),
    'Lord Aldous Finch': V('monk', false, 0, ['CH0', 'W1', 'N1', 'N1', 'W0', 'RC0', null], 'chancellor'),
    'Ser Humphrey Gault': V('noble', false, 0x2a4a3a, ['N1', 'N1', 'N1', 'N1', 'W0', 'N1', null], 'treasurer'),
    'Lady Sabine Crowe': V('noble', true, 0x2a2a3a, ['garden', 'N1', 'N1', 'court', 'W0', 'RC0', null], 'keeper of the seal'),
    'Ser Bryn Oakes': V('guard', false, 0, ['bailey', 'W1', 'bailey', 'BK0', 'W0', 'BK0', 'BK0'], 'captain of the guard'),
    'Father Anselm': V('monk', false, 0, ['CH0', 'CH0', 'garden', 'CH0', 'W0', 'CH0', 'CH0'], 'chaplain'),
    'Master Godwin Pike': V('noble', false, 0x3a3a4a, ['N0', 'N0', 'N0', 'W0', 'W0', 'N0', 'N0'], 'steward'),
    'Pip': V('villager', false, 0xb8863a, ['N0', 'W1', 'court', 'garden', 'W0', 'RC0', 'N0'], 'the fool'),
    'Alys Fenn': V('villager', true, 0x4a6a8a, ['N2', 'N2', 'N0', 'RC0', 'W0', 'N2', 'N2'], 'the king\'s body servant'),
  };
  const api = () => Castle.api; let last = -1;
  function apply(area) {
    const b = block(Game.hour()), full = GameStaff.boost[area.id] !== undefined ? GameStaff.boost[area.id] : (FULL[area.id] || [1, 1, 1, 1, 1, 1, 1])[b], st = api().staff(); let n = 0;
    for (const m of st) {
      if (m.dyn) continue;
      const v = VIP[m.canon]; let on;
      if (v) on = v.where[b] === area.id; else if (m.p.role === 'guard' || area.id === 'W-1') on = true; else on = ((n++ * 0.618034) % 1) < full;
      if (!on && m.poi) { m.poi.busy = false; m.poi = null; m.path = null; if (m.p.sit) m.p.sit = false; }
      m.off = !on;
    }
    // named people this room has no figure for
    const seeds = st.filter(m => !m.fixed && !m.dyn);
    for (const name in VIP) { const v = VIP[name], here = v.where[b] === area.id; let m = st.find(q => q.dyn === name);
      if (st.some(q => !q.dyn && q.canon === name)) { if (m) m.off = true; continue; }
      if (here && !m && seeds.length) { const s0 = seeds[(name.length * 7) % seeds.length]; m = api().mkStaff({ role: v.role, fem: v.fem, top: v.top || undefined, hat: 0, name, at: [s0.x, s0.y, s0.z], kinds: area.id === 'W0' ? ['eat', 'sit'] : null }, 40 + name.length); m.dyn = name; m.canon = name; m.job = v.job; m.p.name = name; st.push(m); }
      if (m) m.off = !here; }
    for (const m of st) if (VIP[m.canon] && !m.job_set) { m.job = VIP[m.canon].job; m.job_set = true; }
  }
  const TOWN = new Proxy({}, { get: (o, k) => Castle.areas[k] && !Site.KEYS[k] && ['court', 'bailey', 'garden'].indexOf(k) < 0 ? 1 : undefined });      // the town runs its own people (townfolk.js)
  Castle.on('enter', a => { last = block(Game.hour()); if (!TOWN[a.id]) apply(a); });
  Castle.on('update', () => { const b = block(Game.hour()); if (b !== last && api().cur()) { last = b; if (!TOWN[api().cur().id]) apply(api().cur()); } });
  return { block: () => BLOCKS[block(Game.hour())], VIP, boost: {}, refresh: () => { if (api().cur() && !TOWN[api().cur().id]) apply(api().cur()); } };
})();
