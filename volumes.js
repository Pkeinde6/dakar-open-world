// Le volume des maisons : deux corps de hauteurs differentes, dernier etage en retrait avec terrasse, etage qui avance sur le
// trottoir, entree avec marche et auvent, cage d'escalier sur le toit, muret de hauteur variable. L'emprise au sol ne change pas :
// les collisions restent justes.
import * as THREE from 'three';
import { STYLE, habillerImmeuble, partiDe } from './maisons.js?v=17';
import { carte } from './facade-details.js?v=1';
const ET = 3.1, BLANC = new THREE.Color(1, 1, 1);
const VET = ['tshirt', 'pantalon', 'boubou', 'robe', 'drap', 'pagne', 'chemise', 'serviette'], TAILLE = { tshirt: [0.62, 0.72], pantalon: [0.5, 0.95], boubou: [0.95, 1.2], robe: [0.72, 1.1], drap: [1.35, 1.05], pagne: [1.05, 0.95], chemise: [0.7, 0.85], serviette: [0.7, 0.85] };
const TEINTES = [0xf4f2ea, 0x2a62a8, 0xc6362a, 0xe3a92c, 0x35905a, 0x7a3f86, 0x1f3357, 0xe58fa8, 0x3fa7b5, 0xd8692a, 0xa9c65a, 0x8c5a36].map(c => new THREE.Color(c));

export function hasard(x, z) { let a = (Math.imul(Math.round(x * 10), 73856093) ^ Math.imul(Math.round(z * 10), 19349663)) >>> 0; // mulberry32
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const aire = (S) => { let a = 0; for (let i = 0; i < S.length; i++) { const p = S[i], q = S[(i + 1) % S.length]; a += p.x * q.z - q.x * p.z; } return a; };
// un contour est une liste de sommets { x, z, e } ; e decrit l'arete qui part du sommet
// coupe par la droite n.p = c, garde n.p < c. Null si la droite ne traverse pas exactement deux fois.
export function couper(S, nx, nz, c, e) {
  const d = S.map(p => p.x * nx + p.z * nz - c), R = []; let n = 0;
  for (let i = 0; i < S.length; i++) { const j = (i + 1) % S.length, p = S[i], q = S[j]; if (Math.abs(d[i]) < 0.05) return null;
    if (d[i] < 0) R.push(p); if ((d[i] < 0) !== (d[j] < 0)) { const t = d[i] / (d[i] - d[j]); n++; R.push({ x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, e: d[i] < 0 ? e : p.e }); } }
  return n === 2 && R.length > 2 ? R : null;
}

export function planifier(pts, h, style, commerce, ctx) {
  const { R, chaussee, rue } = ctx, et = Math.round(h / ET); if (pts.length > 14 || pts.length < 3) return null;
  const larg = style === STYLE.moderne ? 4 : style === STYLE.bureau ? 1.75 : style === STYLE.brut ? 3.4 : 3.2;
  let per = 0; const S = pts.map(([x, z], i) => { const [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - x, bz - z) || 1, e = { x, z, ux: (bx - x) / L, uz: (bz - z) / L, u: per % 150, L }; per += L; return { x, z, e }; });
  const A = aire(S), sg = A > 0 ? 1 : -1, sol = Math.abs(A) / 2; for (const p of S) { p.e.nx = p.e.uz * sg; p.e.nz = -p.e.ux * sg; }
  // l'arete principale : la plus longue parmi celles qui donnent sur une rue
  let face = null, fb = 0; for (const { e } of S) { const mx = e.x + e.ux * e.L / 2, mz = e.z + e.uz * e.L / 2; e.rue = e.L > 3.5 && rue(mx + e.nx * 1.3, mz + e.nz * 1.3); const v = e.L * (e.rue ? 3 : 1); if (v > fb) { fb = v; face = e; } }
  const libre = (e, d) => { for (let k = 0; k <= 4; k++) if (chaussee(e.x + e.ux * e.L * k / 4 + e.nx * d, e.z + e.uz * e.L * k / 4 + e.nz * d)) return false; return true; };
  let corps = [{ S, h, autre: 0 }]; const f = face;
  // 1. deux corps, coupes entre deux travees
  if (et >= 2 && f.L > 6.8 && sol > 60 && R() < (sol > 170 ? 0.75 : 0.6)) {
    const k0 = Math.ceil((f.u + Math.max(3.1, f.L * 0.33)) / larg), k1 = Math.floor((f.u + Math.min(f.L - 3.1, f.L * 0.67)) / larg);
    if (k1 >= k0) { const m = (k0 + Math.floor(R() * (k1 - k0 + 1))) * larg - f.u, c = f.x * f.ux + f.z * f.uz + m, u = Math.floor(R() * 9) * larg, com = (s) => ({ commun: true, x: f.x + f.ux * m, z: f.z + f.uz * m, ux: -f.nx * s, uz: -f.nz * s, nx: f.ux * s, nz: f.uz * s, u, L: 0 });
      const g = couper(S, f.ux, f.uz, c, com(1)), d = couper(S, -f.ux, -f.uz, -c, com(-1)), bas = h - ET * (et >= 4 && R() < 0.5 ? 2 : 1);
      if (g && d && Math.abs(aire(g)) > 36 && Math.abs(aire(d)) > 36) corps = R() < 0.5 ? [{ S: g, h, autre: bas }, { S: d, h: bas, autre: h }] : [{ S: d, h, autre: bas }, { S: g, h: bas, autre: h }]; }
  }
  // 2. l'etage avance au-dessus du rez-de-chaussee, sauf au-dessus de la chaussee
  let avance = 0; if (et >= 2 && f.rue && f.L > 5 && style !== STYLE.bureau && (ctx.force || R() < 0.5)) { const d = 0.75 + R() * 0.25; if (libre(f, d + 0.25)) avance = d; }
  const V = [], seul = corps.length > 1 && R() < 0.55; // une fois sur deux, un seul des deux corps avance
  for (const C of corps) {
    let haut = C.S, y0 = 0;
    if (avance && !(seul && C !== corps[0]) && C.h > ET + 1 && C.S.some(p => p.e === f)) { V.push({ S: C.S, y0: 0, h: ET, autre: C.autre, socle: true }); y0 = ET; const plat = { ux: 0, uz: 0, plat: true };
      haut = C.S.flatMap((p, i) => { if (p.e !== f) return [p]; const q = C.S[(i + 1) % C.S.length]; return [{ x: p.x, z: p.z, e: plat }, { x: p.x + f.nx * avance, z: p.z + f.nz * avance, e: f }, { x: q.x + f.nx * avance, z: q.z + f.nz * avance, e: plat }]; });
      V.dessous = (V.dessous || []).concat([[C.S.find(p => p.e === f), C.S[(C.S.findIndex(p => p.e === f) + 1) % C.S.length], avance]]); }
    // dernier etage en retrait, terrasse cote rue
    const n = Math.round(C.h / ET); let r = null, hr = C.h;
    if (C === corps[0] && n >= (avance ? 3 : 2) && R() < (n >= 3 ? 0.55 : 0.35)) { const d = 1.9 + R() * 1.1 - avance, c = f.x * f.nx + f.z * f.nz - d; r = couper(haut, f.nx, f.nz, c, { x: f.x - f.nx * d, z: f.z - f.nz * d, ux: f.ux, uz: f.uz, nx: f.nx, nz: f.nz, u: f.u, L: f.L, rue: f.rue, fond: true });
      if (r && Math.abs(aire(r)) > 60) hr = C.h - ET; else r = null; }
    V.push({ S: haut, y0, h: hr, autre: C.autre, avance: y0 > 0, terrasse: !!r }); if (r) V.push({ S: r, y0: hr, h: C.h, autre: C.autre, sommet: true });
  }
  if (corps.length === 1 && !avance && et >= 2 && !V.some(v => v.sommet) && f.rue && f.L > 5 && !V.dessous && !ctx.force && libre(f, 0.95)) return planifier(pts, h, style, commerce, { ...ctx, force: true }); // jamais une boite nue
  V.face = f; V.sg = sg; V.larg = larg; V.avance = avance; V.corps = corps.length; V.retrait = V.some(v => v.sommet); return V;
}

export function batir(B, V, couleur, toit, commerce, style, ctx) {
  const { R, strip, addBox, poserBoutiques, roadOverlap, interdit } = ctx, c = new THREE.Color(couleur), rc = new THREE.Color(toit), sg = V.sg, muret = [0.55, 0.9, 0.9, 1.15][R() * 4 | 0], f = V.face;
  let parti = partiDe(Math.max(...V.map(v => v.h)), style, R(), interdit); if (parti === 'nu' && !V.avance) parti = 'loggia'; const nuAvance = R() < 0.35;
  // les aretes qui portent des balcons : cote rue, et jamais au-dessus de la chaussee
  const balcon = (v, e, L) => { if (v.socle || e.commun || e.plat || !(e.rue || e === f) || L < 4 || (parti !== 'filant' && parti !== 'loggia') || v.h < ET * 1.5 || (v.avance && nuAvance)) return 0; const d = (v.avance && e === f ? V.avance : 0) + 1.25; for (let k = 0; k <= 3; k++) if (ctx.chaussee(e.x + e.ux * e.L * k / 3 + e.nx * d, e.z + e.uz * e.L * k / 3 + e.nz * d)) return 0; return parti === 'filant' ? 2 : 1; };
  const prof = 0.45 + R() * 0.2;
  // ombre portee sur ce mur : 8 * (profondeur en decimetres + 16 * dernier plancher en avancee)
  const code = (v, e, L) => { if (v.socle) return e === f ? 8 * (Math.round(V.avance * 10) + 16) : 0; const b = balcon(v, e, L), n = Math.round(v.h / ET) - 1, d = b ? prof * 2 : parti === 'brise' ? 0.4 : 0; return n > 0 && d ? 8 * (Math.round(d * 10) + 16 * Math.min(n, 13)) : 0; };
  const mur = (p, q, y0, y1, e, sty, k) => { const bal = k < 0 ? 0 : k % 1 > 0.6 ? 2 : k % 1 > 0.2 ? 1 : 0, pl = e.plat || k < 0; k = Math.floor(Math.max(0, k)); const U = P => pl ? 0.01 : 128 * bal + ((P.x - e.x) * e.ux + (P.z - e.z) * e.uz + e.u) / 14 + 16 * sty, L = Math.hypot(q.x - p.x, q.z - p.z) || 1, nx = (q.z - p.z) / L * sg, nz = -(q.x - p.x) / L * sg;
    const a = [p, y0], b = [q, y0], d = [q, y1], g = [p, y1]; for (const [P, y] of sg > 0 ? [a, d, b, a, g, d] : [a, b, d, a, d, g]) { B.pos.push(P.x, y, P.z); B.nor.push(nx, 0, nz); B.uv.push(U(P), pl ? 0.01 : y / 12.4 + k); B.col.push(c.r, c.g, c.b); } };
  for (const v of V) {
    const n = v.S.length; v.S.forEach((p, i) => { const q = v.S[(i + 1) % n], e = p.e, L = Math.hypot(q.x - p.x, q.z - p.z); if (L < 0.01) return;
      let y0 = v.y0; if (e.commun) { if (v.autre >= v.h) return; y0 = Math.max(y0, v.autre); } const y1 = v.socle ? v.h : v.h + muret;
      if (y0 === 0 && commerce && L > 3.5 && !e.commun) { poserBoutiques(B, p.x, p.z, q.x, q.z, e.nx, e.nz, (x, z) => !roadOverlap(x, z, 0.1) && roadOverlap(x, z, 9)); y0 = ET; }
      if (y1 - y0 > 0.01) { const yf = Math.min(y1, v.h), b = balcon(v, e, L); if (yf - y0 > 0.01) mur(p, q, y0, yf, e, style, code(v, e, L) + (b === 2 ? 0.75 : b ? 0.375 : 0)); if (y1 > v.h) mur(p, q, Math.max(y0, v.h), y1, e, style, -1); } }); // le muret du toit n'a pas de fenetres
    if (v.socle) continue; const contour = v.S.map(p => new THREE.Vector2(p.x, p.z));
    try { for (const t of THREE.ShapeUtils.triangulateShape(contour, [])) for (const k of sg > 0 ? [t[0], t[2], t[1]] : t) { B.pos.push(v.S[k].x, v.h, v.S[k].z); B.nor.push(0, 1, 0); B.uv.push(0.01, 0.01); B.col.push(rc.r, rc.g, rc.b); } } catch (e) { }
  }
  const clair = new THREE.Color(couleur).lerp(new THREE.Color(0xf6f2ea), 0.6).getHex(), out = -sg;
  for (const [p, q, d] of V.dessous || []) { strip(B, p.x, p.z, q.x, q.z, out * d / 2, d / 2, ET + 0.01, ET, clair, 'b'); strip(B, p.x, p.z, q.x, q.z, out * (d + 0.03), 0.03, ET + 0.16, ET - 0.02, clair, out > 0 ? 'ltb' : 'rtb'); }
  // cage d'escalier : dans l'angle le plus loin de la rue, sur le corps le plus haut
  const haut = V.reduce((a, v) => (v.h > a.h || (v.h === a.h && v.sommet) ? v : a), V[0]), H = haut.S, cx = H.reduce((a, p) => a + p.x, 0) / H.length, cz = H.reduce((a, p) => a + p.z, 0) / H.length;
  if (Math.abs(aire(H)) > 90 && haut.h > 3 && R() < 0.75) { let m = null, b = 1e9; for (const p of H) { const d = p.x * f.nx + p.z * f.nz; if (d < b) { b = d; m = p; } }
    const su = Math.sign((cx - m.x) * f.ux + (cz - m.z) * f.uz) || 1, x = m.x + f.ux * su * 1.6 + f.nx * 1.75, z = m.z + f.uz * su * 1.6 + f.nz * 1.75, r = Math.atan2(-f.uz, f.ux), hc = 2.55 + R() * 0.7, dehors = ctx.dans(x, z, H.map(p => [p.x, p.z]));
    if (dehors) { addBox(B, x, haut.h, z, 2.6, hc, 3, r, couleur); addBox(B, x, haut.h + hc, z, 2.95, 0.14, 3.35, r, clair); addBox(B, x + f.nx * 1.5, haut.h, z + f.nz * 1.5, 0.85, 2, 0.06, r, 0x4a5458); } }
  // ---- details, masques de loin
  const d0 = B.pos.length / 3;
  for (const v of V) { if (v.socle) continue; habillerImmeuble(B, v.S.map(p => [p.x, p.z]), v.h, couleur, style, { strip, addBox, commerce: commerce && v.y0 === 0 && !v.avance, y0: v.y0, muret, profondeur: prof, sens: out, parti: parti === 'brise' ? 'brise' : parti === 'nu' || (v.avance && nuAvance) ? 'nu' : 'rien', plancher: (i) => { const e = v.S[i].e; return e.plat ? -1 : e.commun ? (v.autre >= v.h ? -1 : v.autre) : 0; } }); }
  const D = B.deco, noir = new THREE.Color([0x1c1d1f, 0x1c1d1f, 0x25405a, 0x5c2a20, 0x24472f][R() * 5 | 0]), clairC = new THREE.Color(clair), garde = style === STYLE.moderne ? 'fer' : ['fer', 'volute', 'claustra', 'croix', 'plein', 'claustra'][R() * 6 | 0], teinteG = garde === 'claustra' ? clairC : noir, faces = out > 0 ? 'ltb' : 'rtb';
  // un balcon : dalle, consoles, garde-corps sur trois cotes, parfois du linge ou un pot. a, b : metres le long de l'arete
  const faireBalcon = (e, a, b, y, lingeP) => { const w = prof * 2, H = 0.98, P = (m, d) => [e.x + e.ux * m + e.nx * d, e.z + e.uz * m + e.nz * d], [x0, z0] = P(a, 0), [x1, z1] = P(b, 0), nn = [e.nx, 0, e.nz], tg = [e.ux, 0, e.uz];
    strip(B, x0, z0, x1, z1, out * prof, prof, y + 0.08, y - 0.1, clair, faces); for (const m of [a, b]) { const [x, z] = P(m, prof), [xa, za] = P(m, 0), [xb, zb] = P(m, w); void x; void z; strip(B, xa, za, xb, zb, 0, 0.01, y + 0.08, y - 0.1, clair, 'lr'); }
    const nc = Math.max(2, Math.round((b - a) / 3) + 1); for (let i = 0; i < nc; i++) { const [x, z] = P(a + 0.3 + (b - a - 0.6) * i / (nc - 1), 0); carte(D, 'console', [x, y - 0.55, z], [e.nx * w * 0.8, 0, e.nz * w * 0.8], [0, 0.45, 0], tg, clairC); }
    if (garde === 'plein') { const [xa, za] = P(a, 0), [xb, zb] = P(b, 0); strip(B, xa, za, xb, zb, out * (w - 0.05), 0.05, y + H, y + 0.08, couleur, 'lrt'); for (const m of [a, b]) { const [p, q] = P(m, 0), [r, s] = P(m, w); strip(B, p, q, r, s, 0, 0.04, y + H, y + 0.08, couleur, 'lrt'); } }
    else { const n = Math.max(1, Math.round(b - a)), l = (b - a) / n; for (let i = 0; i < n; i++) { const [x, z] = P(a + l * i, w - 0.03); carte(D, garde, [x, y + 0.08, z], [e.ux * l, 0, e.uz * l], [0, H - 0.08, 0], nn, teinteG); } for (const m of [a, b]) { const [x, z] = P(m, 0); carte(D, garde, [x, y + 0.08, z], [e.nx * w, 0, e.nz * w], [0, H - 0.08, 0], tg, teinteG); } }
    if (R() < lingeP) { let m = a + 0.1 + R() * 0.5, c = R() * 12 | 0, t = R() * 8 | 0; for (let k = 0; k < 5; k++) { const n = VET[(t += 1 + (R() * 3 | 0)) % 8], [lw, lh] = TAILLE[n]; if (m + lw > b - 0.05) break; const [x, z] = P(m, w + 0.03); carte(D, n, [x, y + H + 0.03 - lh, z], [e.ux * lw, 0, e.uz * lw], [e.nx * 0.03, lh, e.nz * 0.03], nn, TEINTES[(c += 5) % 12]); m += lw + 0.06 + R() * 0.35; if (R() < 0.12) break; } }
    if (R() < 0.3) { const [x, z] = P(a + 0.2 + R() * (b - a - 0.9), w * 0.55); carte(D, R() < 0.5 ? 'plante' : 'palme', [x, y + 0.08, z], [e.ux * 0.62, 0, e.uz * 0.62], [0, 0.85, 0], nn, BLANC); } };
  const libreMur = [];
  for (const v of V) { const nS = v.S.length; v.S.forEach((p, i) => { const q = v.S[(i + 1) % nS], e = p.e, L = Math.hypot(q.x - p.x, q.z - p.z), m0 = e.plat ? 0 : (p.x - e.x) * e.ux + (p.z - e.z) * e.uz, bal = balcon(v, e, L); if (e.plat || v.socle) return;
      const X = v.avance && e === f ? { ...e, x: e.x + e.nx * V.avance, z: e.z + e.nz * V.avance } : e, lingeP = style === STYLE.logement || style === STYLE.brut ? 0.55 : 0.2, k0 = Math.ceil((e.u + m0) / V.larg - 0.02), k1 = Math.floor((e.u + m0 + L) / V.larg + 0.02);
      if (bal) for (let n = Math.ceil(v.y0 / ET); n < Math.round(v.h / ET) && n < 14; n++) { if (!n || (n * ET < v.y0 + 0.1 && !v.avance)) continue; if (bal === 2) faireBalcon(X, m0 + 0.02, m0 + L - 0.02, n * ET, lingeP); else for (let k = k0; k < k1; k++) if (((k % 2) + 2) % 2 === 0) faireBalcon(X, k * V.larg - e.u + 0.22, (k + 1) * V.larg - e.u - 0.22, n * ET, lingeP); }
      // climatiseurs, dans les travees sans balcon ; parabole au muret
      if (style !== STYLE.bureau && !e.commun && (e.rue || L > 5) && bal !== 2) for (let n = Math.max(1, Math.ceil(v.y0 / ET)); n < Math.min(5, Math.round(v.h / ET)); n++) for (let k = k0; k < k1; k++) { if ((bal && ((k % 2) + 2) % 2 === 0) || R() > 0.13) continue; const m = (k + 0.86) * V.larg - e.u, P = (a, d) => [X.x + e.ux * (m + a) + e.nx * d, X.z + e.uz * (m + a) + e.nz * d], y = n * ET + 0.55, [x, z] = P(0, 0.17), [cx2, cz2] = P(-0.38, 0.345); addBox(B, x, y, z, 0.78, 0.52, 0.34, Math.atan2(-e.uz, e.ux), 0xcfcdc6); carte(D, 'clim', [cx2, y, cz2], [e.ux * 0.76, 0, e.uz * 0.76], [0, 0.52, 0], [e.nx, 0, e.nz], BLANC); }
      if (e.rue && !e.commun && v.h > 5 && R() < 0.22) { const m = m0 + 0.6 + R() * (L - 1.4); if (L > 2.5) carte(D, 'parabole', [X.x + e.ux * m + e.nx * 0.15, v.h + muret - 0.1, X.z + e.uz * m + e.nz * 0.15], [e.ux * 0.8, 0, e.uz * 0.8], [-e.nx * 0.25, 0.85, -e.nz * 0.25], [e.nx, 0.3, e.nz], BLANC); } }); }
  // entree : quatre dessins, dans une travee entiere
  if (!commerce && f.rue && style !== STYLE.bureau && f.L > V.larg + 0.8) {
    const k0 = Math.ceil((f.u + 0.2) / V.larg), k1 = Math.floor((f.u + f.L - 0.2) / V.larg) - 1;
    if (k1 >= k0) { const m = (k0 + Math.floor(R() * (k1 - k0 + 1)) + 0.5) * V.larg - f.u, r = Math.atan2(-f.uz, f.ux), P = (a, d) => [f.x + f.ux * (m + a) + f.nx * d, f.z + f.uz * (m + a) + f.nz * d], bo = (a, d, y, w, h, p, col) => { const [x, z] = P(a, d); addBox(B, x, y, z, w, h, p, r, col); };
      const l = V.larg - 0.7; if (!ctx.chaussee(...P(0, 1.2))) { const porte = [0x173a5c, 0x1d4a30, 0x5a1c12, 0x4b4f52, 0x5f4022][R() * 5 | 0];
        bo(0, 0.02, 0, l, 2.85, 0.06, couleur); bo(0, 0.06, 0.16, 1.2, 2.14, 0.06, porte); for (const s of [-0.29, 0.29]) bo(s, 0.1, 0.4, 0.42, 1.6, 0.03, porte); // panneau plein, porte a deux vantaux
        const t = R() * 4 | 0, ton = new THREE.Color(couleur).multiplyScalar(0.72).getHex(), accent = [0xa8492c, 0x2f5f78, 0x4c6b4f, 0x7a5a34][R() * 4 | 0];
        if (t === 0) { for (const s of [-1, 1]) bo(s * 0.68, 0.08, 0, 0.12, 2.42, 0.16, clair); bo(0, 0.42, 2.42, 1.75, 0.09, 0.84, clair); } // cadre fin, dalle mince
        else if (t === 1) { bo(0, 0.4, 2.5, 1.9, 0.1, 0.8, clair); for (const s of [-0.75, 0.75]) carte(D, 'console', [...((q) => [q[0], 2.12, q[1]])(P(s, 0))], [f.nx * 0.6, 0, f.nz * 0.6], [0, 0.4, 0], [f.ux, 0, f.uz], clairC); } // dalle sur consoles
        else if (t === 2) { for (const s of [-1, 1]) bo(s * 0.7, 0.05, 0, 0.18, 2.34, 0.1, accent); bo(0, 0.05, 2.34, 1.58, 0.2, 0.1, accent); } // bandeau peint
        else { for (const s of [-1, 1]) bo(s * 0.74, 0.16, 0, 0.16, 2.46, 0.32, ton); bo(0, 0.2, 2.46, 1.72, 0.12, 0.42, ton); } // porche de la couleur du mur
        bo(0, 0.34, 0, 1.42, 0.16, 0.66, 0x9c968a); if (R() < 0.6) bo(0, 0.8, 0, 1.42, 0.08, 0.3, 0x9c968a);
        { const [x, z] = P(0.98, 0.1); addBox(B, x, 1.25, z, 0.34, 0.46, 0.16, r, 0xc9c6bb); const [a, b] = P(0.81, 0.185); carte(D, 'compteur', [a, 1.25, b], [f.ux * 0.34, 0, f.uz * 0.34], [0, 0.46, 0], [f.nx, 0, f.nz], BLANC); }
        if (R() < 0.6 && !ctx.chaussee(...P(-1.3, 0.8))) { const w = 0.8, n = R() < 0.6 ? 'plante' : 'palme', [a, b] = P(-1.75, 0.45), [c2, d2] = P(-1.35, 0.05); carte(D, n, [a, 0, b], [f.ux * w, 0, f.uz * w], [0, 1.15, 0], [f.nx, 0, f.nz], BLANC); carte(D, n, [c2, 0, d2], [f.nx * w, 0, f.nz * w], [0, 1.15, 0], [f.ux, 0, f.uz], BLANC); } } }
  }
  B.details.push(d0, B.pos.length / 3); return { parti, haut };
}
