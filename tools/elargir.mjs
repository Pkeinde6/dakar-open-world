// Elargit les rues des circuits (12 m, 15 m sur la grille de depart) et recule les facades qui empieteraient.
// Appele par tools/largeurs.mjs, qui ecrit le resultat dans largeurs.js.
export function elargirCircuits(roads, buildings, circuits, { large = 15, depart = 18, marge = 1.4, mesurer = false } = {}) {
  const C = 60, cle = (x, z) => Math.floor(x / C) * 100003 + Math.floor(z / C), grille = new Map(), trace = new Map();
  const poser = (m, ax, az, bx, bz, v) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (C / 2)) || 1; let d = null; for (let i = 0; i <= n; i++) { const k = cle(ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (k !== d) { d = k; let a = m.get(k); if (!a) m.set(k, a = []); a.push(v); } } };
  const autour = (m, x, z, f) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = m.get(cle(x + a * C, z + b * C)); if (l) for (const v of l) f(v); } };
  const dist = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ox = x - ax - dx * t, oz = z - az - dz * t; return [Math.hypot(ox, oz), ox, oz]; };
  for (const c of circuits) { const p = c.pts, L = c.tours > 0 ? p.length + 2 : p.length; let s = 0; for (let i = 2; i < L; i += 2) { const j = i % p.length, ax = p[i - 2], az = p[i - 1], bx = p[j], bz = p[j + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; poser(trace, ax, az, bx, bz, [ax, az, bx, bz, (bx - ax) / l, (bz - az) / l, s < 90]); s += l; } }
  const vus = new Map();
  roads.forEach((r, ri) => { for (let i = 1; i < r.pts.length; i++) { const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; poser(grille, ax, az, bx, bz, [ri, i]);
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, ux = (bx - ax) / l, uz = (bz - az) / l; autour(trace, mx, mz, t => { if (Math.abs(t[4] * ux + t[5] * uz) > 0.96 && dist(mx, mz, t[0], t[1], t[2], t[3])[0] < 1.5) vus.set(ri, vus.get(ri) || t[6] ? 1 : 0); }); } });
  let n = 0, serres = 0; const avant = [], pousse = [];
  for (const [ri, grid] of vus) { const r = roads[ri]; let but = grid ? depart : large; avant.push(r.w);
    for (let i = 1; i < r.pts.length; i++) { const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], l = Math.hypot(bx - ax, bz - az) || 1, mx = (ax + bx) / 2, mz = (az + bz) / 2, ux = (bx - ax) / l, uz = (bz - az) / l; // chaussee voisine : garder un terre-plein
      autour(grille, mx, mz, ([o, k]) => { if (o === ri) return; const q = roads[o], [cx, cz] = q.pts[k - 1], [dx, dz] = q.pts[k], m = Math.hypot(dx - cx, dz - cz) || 1; if (Math.abs(((dx - cx) * ux + (dz - cz) * uz) / m) < 0.94) return; const [d, ox, oz] = dist(mx, mz, cx, cz, dx, dz); if (d < 4 || d > 16) return; const place = 2 * (d - Math.max(q.w, vus.has(o) ? 11 : 0) / 2 - 0.8); if (place < large) pousse.push([ax, az, bx, bz, ox / d, oz / d, (large - place) / 2]); but = Math.min(but, place); }); }
    if (but < large - 0.1) serres++; if (but > r.w) { r.w = Math.round(but * 10) / 10; n++; } r.side = Math.max(r.side, 1.5); r.course = true; }
  if (mesurer) return { pousse, rues: vus.size, serres };
  // facades : on pousse le batiment hors de la chaussee elargie, le long de la normale
  let recules = 0, retires = 0;
  for (const b of buildings) { const f = b[2]; let x = 0, z = 0, px = 0, pz = 0; const pts = []; for (let i = 0; i < f.length; i += 2) pts.push([x += f[i], z += f[i + 1]]);
    for (let tour = 0; tour < 2; tour++) { let pire = 0, nx = 0, nz = 0; const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length + px, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length + pz;
      for (let e = 0; e < pts.length; e++) { const p = pts[e], q = pts[(e + 1) % pts.length], m = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6)); for (let u = 0; u < m; u++) { const sx = p[0] + (q[0] - p[0]) * u / m + px, sz = p[1] + (q[1] - p[1]) * u / m + pz;
        autour(grille, sx, sz, ([ri, i]) => { const r = roads[ri]; if (!r.course) return; const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], [d] = dist(sx, sz, ax, az, bx, bz), lim = r.w / 2 + marge; if (d >= lim) return; const [dc, ox, oz] = dist(cx, cz, ax, az, bx, bz); if (dc < 0.5) return; const s = (sx - ax) * -(bz - az) + (sz - az) * (bx - ax), sc = (cx - ax) * -(bz - az) + (cz - az) * (bx - ax), manque = s * sc >= 0 ? lim - d : lim + d; if (manque > pire) { pire = manque; nx = ox / dc; nz = oz / dc; } }); } }
      if (pire <= 0.01) break; px += nx * pire; pz += nz * pire; }
    const D = Math.hypot(px, pz); if (D > 11) { b.dep = null; retires++; } else if (D > 0) { b.dep = [px, pz]; recules++; } }
  return { rues: vus.size, elargies: n, serres, recules, retires, avant };
}
