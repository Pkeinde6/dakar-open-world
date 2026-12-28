// node tools/largeurs.mjs : elargit les rues des circuits, ecarte les chaussees trop serrees et recule les facades.
// Ecrit largeurs.js, applique par game.js au chargement (aucun calcul dans le navigateur).
import vm from 'vm'; import fs from 'fs'; import { elargirCircuits } from './elargir.mjs';
globalThis.window = globalThis; for (const f of ['data.js', 'circuits.js', 'plage-circuit.js']) vm.runInThisContext(fs.readFileSync(f, 'utf8'));
const D = Object.values(globalThis).find(v => v && v.buildings && v.roads), W = [11, 11, 10, 9.5, 9, 8, 7.5, 5.5, 5, 4, 7], cle = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`;
const lire = dep => D.roads.map(([t, ni, ow, lanes, flat, mw]) => { const pts = []; let x = 0, z = 0; for (let i = 0; i < flat.length; i += 2) { x += flat[i]; z += flat[i + 1]; const d = dep?.get(cle(x, z)); pts.push(d ? [x + d[0], z + d[1]] : [x, z]); } return { t, ow, w: mw ? mw / 10 : lanes ? Math.min(18, Math.max(5, lanes * 3.3 + 1)) : W[t], side: 2, pts }; });
const proche = (dep, x, z) => { let b = null, bd = 3; for (const [k, d] of dep) { const [a, c] = k.split(','), e = Math.hypot(a / 10 - x, c / 10 - z); if (e < bd) { bd = e; b = d; } } return b; };
const c0 = window.CIRCUITS.map(c => ({ ...c, pts: [...c.pts] })), r0 = lire(), m = elargirCircuits(r0, [], c0, { mesurer: true }), dep = new Map();
for (const [ax, az, bx, bz, nx, nz, e] of m.pousse) for (const [x, z] of [[ax, az], [bx, bz]]) { const k = cle(x, z), v = Math.min(4.6, e), o = dep.get(k); if (!o || Math.hypot(...o) < v) dep.set(k, [nx * v, nz * v]); }
// un point qui n'est pas un noeud de rue (la ligne de depart, posee au milieu d'un troncon) suit ses deux voisins
const noeuds = new Set(); for (const r of r0) for (const [x, z] of r.pts) noeuds.add(cle(x, z));
const cir = c0.map(c => { const p = c.pts, N = p.length / 2, boucle = c.tours > 0, D = [];
  for (let i = 0; i < N; i++) D.push(c.id === 'plage' || noeuds.has(cle(p[2 * i], p[2 * i + 1])) ? proche(dep, p[2 * i], p[2 * i + 1]) || [0, 0] : null);
  const voisin = (i, s) => { for (let k = i + s, n = 0; n < N; k += s, n++) { if (boucle) k = (k + N) % N; else if (k < 0 || k >= N) return null; if (boucle && k === N - 1 && s < 0 && i === 0) continue; if (D[k]) return k; } return null; };
  const q = []; for (let i = 0; i < N; i++) { let d = D[i];
    if (!d) { const a = voisin(i, -1), b = voisin(i, 1); if (a === null && b === null) d = [0, 0]; else if (a === null || b === null) d = D[a ?? b]; else { const la = Math.hypot(p[2 * a] - p[2 * i], p[2 * a + 1] - p[2 * i + 1]), lb = Math.hypot(p[2 * b] - p[2 * i], p[2 * b + 1] - p[2 * i + 1]), t = la / (la + lb || 1); d = [D[a][0] + (D[b][0] - D[a][0]) * t, D[a][1] + (D[b][1] - D[a][1]) * t]; } }
    q.push(p[2 * i] + d[0], p[2 * i + 1] + d[1]); }
  return { ...c, pts: q }; });
const roads = lire(dep), avant = roads.map(r => r.w), res = elargirCircuits(roads, D.buildings, cir);
const w = {}, bat = {}; roads.forEach((r, i) => { if (r.course) w[i] = r.w; }); D.buildings.forEach((b, i) => { if (b.dep === null) bat[i] = 0; else if (b.dep) bat[i] = b.dep.map(v => Math.round(v * 10) / 10); });
// virages adoucis : le trace devient une ficelle tendue dans la chaussee (chaque point reste a moins de dmax de la rue,
// dmax = demi-largeur - 1,8 m) ; les angles des carrefours, ronds-points et zigzags prennent un rayon plus large
const G = 40, kg = (x, z) => Math.floor(x / G) * 100003 + Math.floor(z / G), grille = new Map();
roads.forEach(r => { if (!(r.t <= 6 || r.t === 10)) return; for (let i = 1; i < r.pts.length; i++) { const [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], m = Math.ceil(Math.hypot(bx - ax, bz - az) / 20) || 1; for (let k = 0; k <= m; k++) { const c = kg(ax + (bx - ax) * k / m, az + (bz - az) * k / m); let l = grille.get(c); if (!l) grille.set(c, l = []); if (l[l.length - 1] !== r || l[l.length - 2] !== i) l.push(r, i); } } });
const largeur = (x, z) => { let b = 1e9, w = 8; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const l = grille.get(kg(x + a * G, z + c * G)); if (l) for (let j = 0; j < l.length; j += 2) { const r = l[j], i = l[j + 1], [ax, az] = r.pts[i - 1], [bx, bz] = r.pts[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < b) { b = d; w = r.w; } } } return w; };
// batiments (apres recul) : le couloir de la piste (demi-largeur de la rue) ne doit pas y entrer
const GB = 30, kb = (x, z) => Math.floor(x / GB) * 100003 + Math.floor(z / GB), bats = new Map();
D.buildings.forEach(b => { if (b.dep === null) return; const f = b[2]; let x = b.dep ? b.dep[0] : 0, z = b.dep ? b.dep[1] : 0; const p = []; for (let k = 0; k < f.length; k += 2) { x += f[k]; z += f[k + 1]; p.push([x, z]); } const xs = p.map(v => v[0]), zs = p.map(v => v[1]); for (let X = Math.floor(Math.min(...xs) / GB); X <= Math.floor(Math.max(...xs) / GB); X++) for (let Z = Math.floor(Math.min(...zs) / GB); Z <= Math.floor(Math.max(...zs) / GB); Z++) { const c = X * 100003 + Z; let l = bats.get(c); if (!l) bats.set(c, l = []); l.push(p); } });
const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const dansP = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const auBati = (x, z) => { let m = 1e9; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const l = bats.get(kb(x + a * GB, z + c * GB)); if (l) for (const p of l) { if (dansP(x, z, p)) return 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) m = Math.min(m, seg(x, z, p[j][0], p[j][1], p[i][0], p[i][1])); } } return m; };
const adoucis = {};
for (const c of cir) {
  if (c.id === 'plage') continue; // la plage a son propre trace sur le sable (plage-circuit.js)
  const p = c.pts, boucle = c.tours > 0, o = []; let reste = 0;
  for (let i = 2; i < p.length; i += 2) { const ax = p[i - 2], az = p[i - 1], bx = p[i], bz = p[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-6) continue; let d = reste; for (; d < L; d += 4) o.push([ax + (bx - ax) * d / L, az + (bz - az) * d / L]); reste = d - L; }
  if (!boucle) o.push([p[p.length - 2], p[p.length - 1]]);
  const N = o.length, cap = (i, j) => { const a = o[(i + N) % N], b = o[(j + N) % N]; return Math.atan2(b[0] - a[0], b[1] - a[1]); }, coin = new Uint8Array(N);
  // seuls les virages serres (plus de 40 degres sur 40 m) sont adoucis : ailleurs le trace reste au milieu de la rue, loin des trottoirs
  for (let i = 0; i < N; i++) { if (!boucle && (i < 5 || i > N - 6)) continue; let t = cap(i, i + 5) - cap(i - 5, i); t = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); if (t > 0.7) for (let k = -12; k <= 12; k++) coin[(i + k + N) % N] = 1; }
  const dmax = o.map(([x, z], i) => coin[i] ? Math.max(0.4, Math.min(5.5, largeur(x, z) / 2 - 1.8)) : 0.5), q = o.map(v => [...v]), fixe = i => boucle ? Math.min(i, N - i) < 3 : i < 3 || i > N - 4;
  for (let tour = 0; tour < 8; tour++) { // ficelle tendue, puis on recule la ou le couloir touche un batiment
    for (let i = 0; i < N; i++) { q[i][0] = o[i][0]; q[i][1] = o[i][1]; }
    for (let it = 0; it < 300; it++) for (let i = 0; i < N; i++) {
      if (fixe(i)) continue; const a = q[(i - 1 + N) % N], b = q[(i + 1) % N], x = q[i][0] + 0.5 * ((a[0] + b[0]) / 2 - q[i][0]), z = q[i][1] + 0.5 * ((a[1] + b[1]) / 2 - q[i][1]);
      const ex = x - o[i][0], ez = z - o[i][1], e = Math.hypot(ex, ez), k = e > dmax[i] ? dmax[i] / e : 1; q[i][0] = o[i][0] + ex * k; q[i][1] = o[i][1] + ez * k;
    }
    let pris = 0; for (let i = 0; i < N; i++) { const hw = Math.max(3.5, Math.min(9, largeur(q[i][0], q[i][1]) / 2)), d = Math.hypot(q[i][0] - o[i][0], q[i][1] - o[i][1]); if (d > 0.05 && auBati(q[i][0], q[i][1]) < hw + 1.2) { pris++; for (let k = -4; k <= 4; k++) { const j = (i + k + N) % N; dmax[j] = Math.max(0, Math.min(dmax[j], d - 1.2)); } } }
    if (!pris) break;
  }
  // un point tous les 8 m, plus les points ou le trace tourne
  const s = []; let dern = -1;
  for (let i = 0; i < N; i++) { const v = q[i]; if (i === 0 || i === N - 1 || i - dern >= 2) { s.push(...v); dern = i; } }
  if (boucle) s.push(s[0], s[1]);
  let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.hypot(q[i][0] - o[i][0], q[i][1] - o[i][1]));
  adoucis[c.id] = Math.round(m * 10) / 10; c.pts = s;
}
console.log('decalage maximal du trace adouci (m) :', adoucis);
const n = {}; for (const [k, d] of dep) n[k] = d.map(v => Math.round(v * 100) / 100); const pts = {}; for (const c of cir) pts[c.id] = c.pts.map(v => Math.round(v * 10) / 10);
fs.writeFileSync('largeurs.js', `// genere par tools/largeurs.mjs : largeur des rues, noeuds ecartes, batiments recules (0 = retire), traces ajustes\nwindow.LARGEURS = ${JSON.stringify({ w, n, bat, pts })};\n`);
const L = Object.keys(w).map(i => [w[i], avant[i], roads[i].pts.reduce((s, p, k, a) => k ? s + Math.hypot(p[0] - a[k - 1][0], p[1] - a[k - 1][1]) : 0, 0)]), tot = L.reduce((s, l) => s + l[2], 0), part = (k, v) => Math.round(100 * L.filter(l => l[k] < v).reduce((s, l) => s + l[2], 0) / tot);
delete res.avant; console.log(res, 'noeuds ecartes', dep.size, `| longueur sous 9 m : ${part(1, 9)} % -> ${part(0, 9)} % ; sous 11 m : ${part(1, 11)} % -> ${part(0, 11)} %`, (fs.statSync('largeurs.js').size / 1024 | 0) + ' Ko');
