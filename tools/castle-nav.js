const ROOT = 'file://' + require('path').resolve(__dirname, '..') + '/';
// node nav.js area1 area2 ...  : for each area and time of day check errors; flood-fill from the first portal and report unreachable portals / pois / staff
const { chromium } = require('playwright');
(async () => {
  const ids = process.argv.slice(2), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 900, height: 700 } })).newPage(); let ne = 0;
  p.on('pageerror', e => { ne++; console.log('[error]', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
  await p.goto(ROOT + 'hd/castle.html#' + ids[0]); await p.waitForTimeout(6000);
  const tods = process.env.TODS ? process.env.TODS.split(',') : ['day'];
  for (const id of ids) for (const tod of tods) {
    await p.evaluate(([id, tod]) => { const bt = [...document.querySelectorAll('#times button')].find(q => q.textContent === tod); if (bt && !bt.classList.contains('on')) bt.click(); }, [id, tod]); await p.waitForTimeout(tod === 'day' ? 100 : 5000);
    await p.evaluate(id => __cs.enter(id, null), id); await p.waitForFunction(id => __cs.cur() && __cs.cur().id === id && !__cs.busy(), id, { timeout: 60000 }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const c = __cs, a = c.cur(), nav = c.nav(), gw = nav.gw, gh = nav.gh, z = nav.z, RES = 3, out = [];
      const cell = (x, y) => { const gx = Math.floor((x - nav.x0) * RES), gy = Math.floor((y - nav.y0) * RES); return gx < 0 || gy < 0 || gx >= gw || gy >= gh ? -1 : gy * gw + gx; };
      const near = (x, y, zz, R) => { let best = -1, bd = 1e9; const n = Math.ceil(R * RES), gx0 = Math.floor((x - nav.x0) * RES), gy0 = Math.floor((y - nav.y0) * RES); for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const gx = gx0 + dx, gy = gy0 + dy; if (gx < 0 || gy < 0 || gx >= gw || gy >= gh) continue; const cz = z[gy * gw + gx]; if (cz !== cz) continue; const d = dx * dx + dy * dy + Math.abs(cz - zz) * 30; if (d < bd) { bd = d; best = gy * gw + gx; } } return best; };
      const p0 = a.portals[0], s = near(p0.ex === undefined ? p0.x : p0.ex, p0.ey === undefined ? p0.y : p0.ey, p0.z, 2), seen = new Uint8Array(gw * gh), q = [s]; seen[s] = 1;
      for (let qi = 0; qi < q.length; qi++) { const cc = q[qi], cx = cc % gw, cy = (cc / gw) | 0, cz = z[cc]; for (let k = 0; k < 8; k++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue; const n = ny * gw + nx; if (seen[n]) continue; const nz = z[n]; if (nz !== nz || Math.abs(nz - cz) > 0.3) continue; if (dx && dy) { const A = z[cy * gw + nx], Bz = z[ny * gw + cx]; if (A !== A || Bz !== Bz || Math.abs(A - cz) > 0.3 || Math.abs(Bz - cz) > 0.3) continue; } seen[n] = 1; q.push(n); } }
      let walk = 0, reach = q.length; for (let i = 0; i < z.length; i++) if (z[i] === z[i]) walk++;
      for (const pt of a.portals) { const c1 = near(pt.x, pt.y, pt.z, 0.5), c2 = near(pt.ex === undefined ? pt.x : pt.ex, pt.ey === undefined ? pt.y : pt.ey, pt.z, 2); if (c1 < 0 || !seen[c1] || Math.abs(z[c1] - pt.z) > 0.3) out.push('PORTAL ' + pt.name + ' unreachable'); if (c2 < 0 || !seen[c2]) out.push('PORTAL ' + pt.name + ' arrival unreachable');  }
      const kinds = {}; let bad = 0; const bb = a.open && typeof Site !== 'undefined' ? Site.BLD[Site.KEYS[a.open][0]] : null, fz0 = bb ? bb.floors[Site.KEYS[a.open][1]] : 0; for (const pp of B.pois) { if (bb && (pp.x < bb.x0 || pp.x > bb.x1 || pp.y < bb.y0 || pp.y > bb.y1 || Math.abs((pp.z || 0) - fz0) > 1.5)) continue; kinds[pp.kind] = (kinds[pp.kind] || 0) + 1; const c1 = near(pp.ax === undefined ? pp.x : pp.ax, pp.ay === undefined ? pp.y : pp.ay, pp.z || 0, 1.4); if (c1 < 0 || !seen[c1]) { bad++; if (bad < 30) out.push('poi ' + pp.kind + ' @' + pp.x.toFixed(1) + ',' + pp.y.toFixed(1) + ',' + (pp.z || 0).toFixed(1) + ' unreachable'); } }
      const need = {}; for (const st of c.staff()) { if (st.fixed) continue; const at = st.o.at || [0, 0, 0], c1 = near(at[0], at[1], at[2] || 0, 3); if (c1 < 0 || !seen[c1]) out.push('staff ' + st.p.name + ' start unreachable @' + at); for (const k of st.o.kinds || []) need[k] = 1; }
      for (const k in need) if (!kinds[k]) out.push('no poi of kind ' + k);
      return { id: a.id, buf: E.W + 'x' + E.H + '=' + (E.W * E.H / 1e6).toFixed(2) + 'M', portals: a.portals.map(q => q.name).join(','), staff: c.staff().length, pois: B.pois.length, badPois: bad, walk, reach, kinds: JSON.stringify(kinds), out };
    });
    console.log(tod, JSON.stringify(r).replace(/","/g, '",\n   "'));
  }
  console.log('page errors', ne); await b.close();
})();
