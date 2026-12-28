// Stades et terrains de foot de Dakar. Positions, axes et tailles : OpenStreetMap (ODbL). Batiments dessines pour le jeu.
import * as THREE from 'three';
import { atelier } from './mosquees.js?v=4';
const BETON = 0xc9c2b2, SOMBRE = 0x8b8579, BLANC = 0xf1eee6, VERT = 0x1f8a4c, JAUNE = 0xf0bf2c, ROUGE = 0xc9352c, BLEU = 0x2a62a8;
// l, w : aire de jeu ; piste : athletisme ; anneau : gradins tout autour ; r = rangs de la tribune couverte, r2 = en face
export const STADES = [
  { n: 'std_senghor', x: -1283, z: -8486, axe: 90, l: 104, w: 67, piste: 1, anneau: 1, r: 26, r2: 27, toit: 1, pyl: 42, tons: [BETON, BLANC, BETON], horiz: 1, W: 160, D: 246 },
  { n: 'std_demba', x: -1955, z: -4526, axe: 98.7, l: 104, w: 68, anneau: 1, r: 17, r2: 13, toit: 1, pyl: 30, tons: [BLEU, BLANC, BLEU], W: 116, D: 154 },
  { n: 'std_iba', x: -699.5, z: -1074, axe: 88.8, l: 104, w: 67, piste: 1, r: 14, r2: 8, toit: 1, pyl: 28, tons: [VERT, BLANC, VERT], W: 124, D: 176 },
  { n: 'std_barry', x: 5375.6, z: -11157, axe: 51.9, l: 104, w: 68, r: 13, r2: 9, toit: 1, pyl: 26, tons: [ROUGE, JAUNE, ROUGE], W: 116, D: 130 },
  { n: 'std_djigo', x: 5068, z: -9380, axe: 126.7, l: 104, w: 68, r: 14, r2: 9, toit: 1, pyl: 26, tons: [JAUNE, VERT, JAUNE], W: 116, D: 130 },
  { n: 'std_parcelles', x: 330.8, z: -9732, axe: 168.6, l: 96, w: 60, r: 9, r2: 0, toit: 1, pyl: 20, tons: [BLEU, JAUNE, BLEU], W: 92, D: 116 },
  { n: 'std_arene', x: 4442, z: -10087, axe: 36, forme: 'arene', W: 150, D: 150 },
  { n: 'std_wade', x: 25714, z: -6900, axe: 80, l: 105, w: 68, forme: 'anneau', W: 196, D: 232 },
  { n: 'std_dakararena', x: 24487, z: -7046, forme: 'tambour', W: 124, D: 124 },
].map(s => ({ ...s, stade: true }));

const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const al = (a, b) => a + Math.random() * (b - a);
// l'aire dessinee deborde de 4 m autour des lignes : 1 unite = 1/6 m sur 672 x 448 pour 112 x 74.7 m
function lignes(g, w, h, m, encre, usure) {
  g.strokeStyle = encre; g.lineWidth = Math.max(2, w / 150); const P = w - 2 * m, L = h - 2 * m, k = L / 105, R = (a, b, c, d) => g.strokeRect(a, b, c, d), rond = (x, y, r, a = 0, b = 7) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  R(m, m, P, L); g.beginPath(); g.moveTo(m, h / 2); g.lineTo(w - m, h / 2); g.stroke(); rond(w / 2, h / 2, 9.15 * k); g.fillStyle = encre; g.beginPath(); g.arc(w / 2, h / 2, 3, 0, 7); g.fill();
  for (const s of [0, 1]) { const y = s ? h - m : m, d = s ? -1 : 1; R(w / 2 - 20.2 * k, y, 40.3 * k, d * 16.5 * k); R(w / 2 - 9.2 * k, y, 18.3 * k, d * 5.5 * k); rond(w / 2, y + d * 11 * k, 9.15 * k, s ? -Math.PI * 0.795 : Math.PI * 0.205, s ? -Math.PI * 0.205 : Math.PI * 0.795); }
  if (usure) for (let n = 0; n < usure; n++) { g.fillStyle = `rgba(196,160,112,${al(0.12, 0.5)})`; g.beginPath(); g.ellipse(al(0, w), al(0, h), al(4, 34), al(2, 15), al(0, 3), 0, 7); g.fill(); }
}
const pelouse = toile(512, 768, (g, w, h) => { for (let k = 0; k < 18; k++) { g.fillStyle = k % 2 ? '#345e24' : '#3e6d2a'; g.fillRect(0, k * h / 18, w, h / 18 + 1); } for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,60,15' : '170,180,90'},${al(0.03, 0.14)})`; g.fillRect(al(0, w), al(0, h), al(1, 3), al(2, 8)); }
  for (const [x, y, r] of [[w / 2, 34, 60], [w / 2, h - 34, 60], [w / 2, h / 2, 42]]) { const d = g.createRadialGradient(x, y, 2, x, y, r); d.addColorStop(0, 'rgba(176,142,92,.75)'); d.addColorStop(1, 'rgba(176,142,92,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); } lignes(g, w, h, 27, 'rgba(232,236,226,.85)', 0); });
const synthe = toile(256, 384, (g, w, h) => { g.fillStyle = '#2f6a34'; g.fillRect(0, 0, w, h); for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,50,20' : '200,190,130'},${al(0.04, 0.15)})`; g.fillRect(al(0, w), al(0, h), 2, 3); } lignes(g, w, h, 13, 'rgba(255,255,255,.9)', 26); });
const sable = toile(512, 768, (g, w, h) => { g.fillStyle = '#c9a877'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,86,48' : '240,216,172'},${al(0.03, 0.13)})`; g.beginPath(); g.ellipse(al(0, w), al(0, h), al(5, 46), al(4, 26), al(0, 3), 0, 7); g.fill(); }
  lignes(g, w, h, 24, 'rgba(250,246,236,.9)', 170); for (const y of [30, h - 30]) { const d = g.createRadialGradient(w / 2, y, 4, w / 2, y, 82); d.addColorStop(0, 'rgba(142,104,62,.85)'); d.addColorStop(1, 'rgba(142,104,62,0)'); g.fillStyle = d; g.fillRect(w / 2 - 90, y - 90, 180, 180); }
  for (let k = 0; k < 15000; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(90,62,34,.25)' : 'rgba(255,236,200,.25)'; g.fillRect(al(0, w), al(0, h), 1.6, 1.6); } });
const pub = toile(1024, 64, (g, w, h) => { [['Rangu', '#f5b81f', '#1b1b1b'], ['Dakar', '#ffffff', '#1f8a4c'], ['Teranga', '#1f5fae', '#ffffff'], ['Rangu', '#17201c', '#f5b81f']].forEach(([t, a, b], k) => { g.fillStyle = a; g.fillRect(k * w / 4, 0, w / 4 + 1, h); g.fillStyle = b; g.font = '800 46px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, (k + 0.5) * w / 4, h / 2 + 2); }); }); pub.wrapS = THREE.RepeatWrapping;
const filet = toile(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(245,245,240,.95)'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16, h); g.moveTo(0, k * 16); g.lineTo(w, k * 16); g.stroke(); } }); filet.wrapS = filet.wrapT = THREE.RepeatWrapping;
const sol = map => new THREE.MeshStandardMaterial({ map, envMapIntensity: 0.5, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), M = { pelouse: sol(pelouse), synthe: sol(synthe), sable: sol(sable), dur: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }), pub: new THREE.MeshStandardMaterial({ map: pub, roughness: 0.7, side: THREE.DoubleSide }), filet: new THREE.MeshStandardMaterial({ map: filet, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 1 }), lampe: new THREE.MeshStandardMaterial({ color: 0xdfe6ea, emissive: 0xfff2d0, emissiveIntensity: 0, roughness: 0.4 }) };
export const nuit = n => { M.lampe.emissiveIntensity = n ? 3 : 0; verre.emissiveIntensity = n ? 0.7 : 0; };

function brut() { const p = [], c = [], K = new THREE.Color(); return { quad(a, b, d, e, coul) { K.set(coul); for (const q of [a, b, d, a, d, e]) { p.push(...q); c.push(K.r, K.g, K.b); } }, geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; } }; }
// contour en forme de piste : deux droites de demi-longueur a, deux demi-cercles de rayon r (ou un rectangle aux coins arrondis si k > 0)
function tour(a, r, off, n = 18) { const o = [], R = r + off; for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const t = (s > 0 ? 0 : Math.PI) + i * Math.PI / n; o.push([Math.cos(t) * R, s * a + Math.sin(t) * R]); } o.push(o[0]); return o; }
function bande(B, a, r, o0, o1, y, coul) { const P = tour(a, r, o0), Q = tour(a, r, o1); for (let i = 0; i < P.length - 1; i++) B.quad([P[i][0], y, P[i][1]], [P[i + 1][0], y, P[i + 1][1]], [Q[i + 1][0], y, Q[i + 1][1]], [Q[i][0], y, Q[i][1]], coul); }
// gradins : chemin interieur P, chemin(off) decale vers l'exterieur ; rangs de 0,8 m de profond et 0,42 m de haut
// arches, portes et bandeau peints sur un mur : a, b = pied du mur, n = normale vers l'exterieur, ha, hb = hauteurs aux deux bouts
function habillerMur(B, a, b, n, ha, hb, ton) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.round(L / 4.6)); if (L < 2) return;
  const P = (t, y, e = 0.1) => [a[0] + (b[0] - a[0]) * t + n[0] * e, y, a[1] + (b[1] - a[1]) * t + n[1] * e], H = t => ha + (hb - ha) * t, rect = (t0, t1, y0, y1, c, e) => B.quad(P(t0, y0, e), P(t1, y0, e), P(t1, y1, e), P(t0, y1, e), c);
  for (let k = 0; k < N; k++) { const t0 = k / N, u = 1 / N, m = t0 + u / 2, h = Math.min(H(t0), H(t0 + u)); if (h < 1.7) { B.quad(P(t0, 0), P(t0 + u, 0), P(t0 + u, H(t0 + u)), P(t0, H(t0)), ton); continue; }
    rect(t0, t0 + u, 0, 1.25, ton, 0.08); rect(t0, t0 + u * 0.1, 0, h, BLANC, 0.3); // soubassement peint et pilier
    if (h < 3.4) continue; const y1 = Math.min(3, h - 1.3), w = u * 0.27, fond = k % 4 === 2 ? 0x2c5f86 : 0x2b2723; // arche : portail de tole ou passage sombre
    rect(m - w * 1.18, m + w * 1.18, 0, y1, BLANC, 0.12); rect(m - w, m + w, 0, y1, fond, 0.17);
    for (let j = 0; j < 5; j++) { const f = x => Math.sqrt(1 - x * x), r = Math.min(1.2, h - y1 - 0.1), x0 = -1 + j * 0.4, x1 = x0 + 0.4, c = (q, k2, e) => P(m + q * w * k2, y1 + f(Math.max(-1, Math.min(1, q))) * r * k2, e); B.quad(P(m + x0 * w * 1.18, y1, 0.12), P(m + x1 * w * 1.18, y1, 0.12), c(x1, 1.18, 0.12), c(x0, 1.18, 0.12), BLANC); B.quad(P(m + x0 * w, y1, 0.17), P(m + x1 * w, y1, 0.17), c(x1, 1, 0.17), c(x0, 1, 0.17), fond); }
    if (h > 6.2) for (const s of [-1, 1]) rect(m + s * u * 0.2 - u * 0.12, m + s * u * 0.2 + u * 0.12, h - 1.75, h - 1.05, 0x39444a, 0.14); // claustras sous le bandeau
    B.quad(P(t0, H(t0) - 0.75, 0.1), P(t0 + u, H(t0 + u) - 0.75, 0.1), P(t0 + u, H(t0 + u) - 0.1, 0.1), P(t0, H(t0) - 0.1, 0.1), ton); }
}
function gradins(B, chemin, rangs, tons, ferme, horiz) {
  const G = 0.8, H = 0.42, y0 = 1.3; let P = chemin(0); const n = P.length - 1, T = i => tons[Math.floor(i / Math.max(1, n) * 9) % tons.length];
  for (let i = 0; i < n; i++) B.quad([P[i][0], 0, P[i][1]], [P[i + 1][0], 0, P[i + 1][1]], [P[i + 1][0], y0, P[i + 1][1]], [P[i][0], y0, P[i][1]], T(i));
  for (let k = 0; k < rangs; k++) { const Q = chemin((k + 1) * G), y = y0 + k * H; for (let i = 0; i < n; i++) { const c = (k % 9 === 8 || i % 5 === 4 && !ferme) ? SOMBRE : horiz ? (k < rangs * 0.34 ? ROUGE : k < rangs * 0.67 ? JAUNE : VERT) : k % 3 === 2 ? BLANC : k > rangs * 0.35 && k < rangs * 0.8 ? T(i) : BETON; B.quad([P[i][0], y, P[i][1]], [P[i + 1][0], y, P[i + 1][1]], [Q[i + 1][0], y, Q[i + 1][1]], [Q[i][0], y, Q[i][1]], c); B.quad([Q[i][0], y, Q[i][1]], [Q[i + 1][0], y, Q[i + 1][1]], [Q[i + 1][0], y + H, Q[i + 1][1]], [Q[i][0], y + H, Q[i][1]], SOMBRE); } P = Q; }
  const h = y0 + rangs * H, E = chemin(rangs * G + 0.4); for (let i = 0; i < n; i++) { B.quad([E[i][0], 0, E[i][1]], [E[i + 1][0], 0, E[i + 1][1]], [E[i + 1][0], h * 0.32, E[i + 1][1]], [E[i][0], h * 0.32, E[i][1]], T(i)); B.quad([E[i][0], h * 0.32, E[i][1]], [E[i + 1][0], h * 0.32, E[i + 1][1]], [E[i + 1][0], h + 1, E[i + 1][1]], [E[i][0], h + 1, E[i][1]], i % 2 ? BETON : BLANC); B.quad([P[i][0], h + 1, P[i][1]], [P[i + 1][0], h + 1, P[i + 1][1]], [E[i + 1][0], h + 1, E[i + 1][1]], [E[i][0], h + 1, E[i][1]], BLANC); B.quad([P[i][0], h - H, P[i][1]], [P[i + 1][0], h - H, P[i + 1][1]], [P[i + 1][0], h + 1, P[i + 1][1]], [P[i][0], h + 1, P[i][1]], BLANC); }
  { const f = chemin(0); for (let i = 0; i < n; i++) { const mx = E[i][0] + E[i + 1][0] - f[i][0] - f[i + 1][0], mz = E[i][1] + E[i + 1][1] - f[i][1] - f[i + 1][1], l = Math.hypot(mx, mz) || 1; habillerMur(B, E[i], E[i + 1], [mx / l, mz / l], h + 1, h + 1, tons[0] === BETON ? 0x8f3f2c : tons[0]); }
    if (!ferme) for (const i of [0, n]) { const v = f[i ? n - 1 : 1], l = Math.hypot(f[i][0] - v[0], f[i][1] - v[1]) || 1; habillerMur(B, f[i], E[i], [(f[i][0] - v[0]) / l, (f[i][1] - v[1]) / l], y0, h, tons[0] === BETON ? 0x8f3f2c : tons[0]); } }
  if (!ferme) for (const i of [0, n]) for (let k = 0; k < rangs; k++) { const a = chemin(k * G)[i], b = chemin((k + 1) * G)[i], y = y0 + k * H; B.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], BETON); }
  return h;
}
function but(A, z, s, l = 7.32, h = 2.44) { for (const x of [-l / 2, l / 2]) { A.boite(0.12, h, 0.12, x, 0, z, 0xffffff); A.boite(0.06, 0.06, 2, x, 0, z + s, 0xdddddd); } A.boite(l + 0.12, 0.12, 0.12, 0, h, z, 0xffffff); }
function filets(L, l = 7.32, h = 2.44) { const o = []; for (const s of [-1, 1]) { const f = new THREE.PlaneGeometry(l, Math.hypot(h, 2)); f.rotateX(-s * Math.atan2(2, h)).translate(0, h / 2, s * (L / 2 + 1)); const u = f.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * l, u.getY(i) * 3); o.push(f); } return o; }
const maille = (g, m, ombre) => { const o = new THREE.Mesh(g, m); o.castShadow = ombre; o.receiveShadow = true; return o; };

// --- les grandes enceintes, d'apres leurs photos ---
const supel = (A, B, n, N = 96) => off => { const o = []; for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, c = Math.cos(t), q = Math.sin(t); o.push([Math.sign(c) * Math.abs(c) ** (2 / n) * (A + off), Math.sign(q) * Math.abs(q) ** (2 / n) * (B + off)]); } return o; };
// surface tendue sur un profil [decalage, hauteur] le long d'un chemin
function peau(B, chemin, profil, coul) { const R = profil.map(([o, y]) => chemin(o).map(([x, z]) => [x, y, z])); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < R[0].length - 1; i++) B.quad(R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i], coul(i, j)); }
const nomMur = (txt, encre) => { const t = toile(2048, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = encre; g.font = '900 128px "Saira","Arial Black",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; try { g.letterSpacing = '26px'; } catch (e) { } g.fillText(txt, w / 2, h / 2 + 6, w - 40); }); return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, roughness: 0.6 }); };
const arcNom = (r, y, h, ouv) => new THREE.CylinderGeometry(r, r, h, 40, 1, true, -ouv / 2, ouv).translate(0, y, 0);
const verre = new THREE.MeshStandardMaterial({ color: 0x5f7f86, roughness: 0.12, metalness: 0.5, emissive: 0xffdca0, emissiveIntensity: 0 });
const FORMES = {
  arene() { // Arene nationale de lutte : cuvette ronde, cercle de sable, croissant argente
    const A = atelier(), B = brut(), c = supel(43, 43, 2), rg = 24, h = gradins(B, c, rg, [0x9a5b3a, 0x8a4f32], true, true), R = 43 + rg * 0.8; for (const [r, y, col] of [[43, 0.06, 0x3f7a35], [27, 0.1, 0xc98f4e], [11, 0.14, 0xdba765]]) peau(B, supel(r, r, 2), [[-r + 0.01, y], [0, y]], () => col);
    for (let i = 0; i < 48; i++) { const t = i / 48 * Math.PI * 2, x = Math.cos(t), z = Math.sin(t); A.mettre(new THREE.BoxGeometry(0.9, h + 3, 0.9).rotateZ(-0.22).translate(R + 1.6, (h + 3) / 2, 0).rotateY(-t), 0xd9d6cd); if (i % 6 === 0) A.mettre(new THREE.BoxGeometry(16, 0.5, 6).rotateZ(-0.36).translate(R + 9, 3.4, 0).rotateY(-t), BETON); } peau(B, c, [[rg * 0.8 + 2.6, h - 1.5], [rg * 0.8 + 3.4, h + 2]], i => i % 2 ? 0xb98c52 : 0xa97c44);
    const N = 72, M2 = 12, S = []; for (let i = 0; i <= N; i++) { const t = (i / N - 0.5) * Math.PI * 1.18, e = Math.cos((i / N - 0.5) * Math.PI) ** 0.8, L = []; for (let j = 0; j <= M2; j++) { const u = j / M2, r = R + 11 - u * (6 + 27 * e), y = 1 + e * (6 + 26 * Math.sin(Math.min(1, u * 1.08) * Math.PI / 2)) + u * 3; L.push([Math.cos(t) * r, y, Math.sin(t) * r]); } S.push(L); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) B.quad(S[i][j], S[i + 1][j], S[i + 1][j + 1], S[i][j + 1], i % 6 === 5 ? 0x8f999e : j === M2 - 1 ? 0xf3f5f5 : 0xc3cbd0); for (let i = 6; i < N; i += 6) { const p = S[i][5]; A.mettre(new THREE.CylinderGeometry(0.35, 0.45, p[1], 6).translate(p[0], p[1] / 2, p[2]), 0xd4d9db); }
    return [[A.finir(), M.dur, 1], [B.geo(), M.dur, 1]];
  },
  anneau(s) { // stade Abdoulaye Wade : grand anneau blanc bombe aux angles ronds
    const A = atelier(), B = brut(), a = s.w / 2 + 11, b = s.l / 2 + 10, c = supel(a, b, 3.4), rg = 44; gradins(B, c, rg, [BLANC, 0xd9dcdc], true, true); const e = rg * 0.8;
    peau(B, c, [[e - 30, 33.5], [e - 26, 35], [e - 12, 36.4], [e, 34], [e + 8, 28], [e + 11, 20], [e + 9.5, 12], [e + 5, 6.5], [e, 5.6]], (i, j) => i % 4 === 3 ? 0xd3d9dd : (i + j) % 2 ? 0xf4f5f5 : 0xe9edef); peau(B, c, [[e + 1, 0], [e + 1, 5.8]], i => i % 3 ? 0x31434c : 0xe4e4df); for (let i = 0; i < 96; i += 2) { const p = c(e + 6)[i]; A.boite(0.8, 7, 0.8, p[0], 0, p[1], BLANC); } peau(B, supel(a + e, b + e, 2.4), [[-14, 0.08], [24, 0.08]], i => i % 8 < 4 ? 0xb9b2a4 : 0xc7c0b1);
    but(A, -s.l / 2, -1); but(A, s.l / 2, 1); const pubs = []; for (const u of [-1, 1]) { const g = new THREE.PlaneGeometry(s.l, 0.95).rotateY(-u * Math.PI / 2).translate(u * (s.w / 2 + 4), 0.55, 0), q = g.attributes.uv; for (let i = 0; i < 4; i++) q.setX(i, q.getX(i) * 5); pubs.push(g); }
    return [[A.finir(), M.dur, 1], [B.geo(), M.dur, 1], [new THREE.PlaneGeometry(s.w * 1.118, s.l * 1.0756).rotateX(-Math.PI / 2).translate(0, 0.12, 0), M.pelouse, 0], ...pubs.map(g => [g, M.pub, 0]), ...filets(s.l).map(g => [g, M.filet, 0])];
  },
  tambour() { // Dakar Arena : tambour de verre habille de losanges verts, jaunes et rouges sur un socle blanc
    const B = brut(), c = supel(46, 46, 2), al2 = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }; peau(B, c, [[10, 0], [10, 6.4], [0, 6.6]], i => i % 6 === 5 ? 0xcfd2d0 : BLANC); peau(B, c, [[3.4, 24.6], [4.2, 26.4], [1.5, 27.2], [-16, 29.6], [-45.9, 31]], (i, j) => j < 2 ? 0xf4f5f3 : i % 2 ? 0xe2e5e5 : 0xd9dddd); peau(B, c, [[10.2, 1.2], [10.2, 4.6]], i => i % 6 < 4 ? 0x2b3b43 : BLANC);
    const N = 110, G = [0x1f7a3f, 0x2f9a4d, 0x4fae5a, 0x17603a]; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const t = (i + (j % 2) / 2) / N * Math.PI * 2, y = 9.4 + j * 4.4, k = al2(i * 7 + j * 131), r = 48.6 + Math.sin((y - 6) / 18 * Math.PI) * 1.8, d = 1.05 / r, P = (a, h, o) => [Math.cos(t + a) * (r + o), y + h, Math.sin(t + a) * (r + o)]; B.quad(P(0, -2.5, 0), P(d, 0, 0.5), P(0, 2.5, 0), P(-d, 0, -0.3), k < 0.08 ? ROUGE : k < 0.2 ? JAUNE : k < 0.3 ? BLANC : G[(k * 40 | 0) % 4]); }
    return [[B.geo(), M.dur, 1], [new THREE.CylinderGeometry(46.4, 46.4, 18.4, 96, 1, true).translate(0, 15.6, 0), verre, 0], [arcNom(56.4, 6, 3.4, 0.95), nomMur('DAKAR ARENA', '#15191b'), 0]];
  },
};
const FAITS = {};
export function poserStade(group, s, ombres) {
  let F = FAITS[s.n] ||= s.forme && FORMES[s.forme](s); if (!F) {
    const A = atelier(), B = brut(), lampes = atelier(), anneau = s.anneau, a = s.piste ? 42 : s.l / 2 - 24, r = s.piste ? 36.5 : s.w / 2 + 3, bord = s.piste ? 10.5 : 4;
    if (s.piste) { bande(B, a, r, -36.4, 0, 0.05, 0x7f8f4a); bande(B, a, r, 0, 9.8, 0.08, 0xa8452f); for (let k = 0; k <= 8; k++) bande(B, a, r, k * 1.22 - 0.04, k * 1.22 + 0.04, 0.1, 0xf4eee2); }
    const dA = s.piste ? r + bord : s.w / 2 + 6, long = (s.piste ? 74 : s.l / 2 + 4), droite = (sg, L) => off => { const o = []; for (let i = 0; i <= 20; i++) o.push([sg * (dA + off), -L + i * L / 10]); return o; }; let hT, h2 = 0;
    if (anneau) { const ra = s.piste ? r : s.w / 2 + 6, aa = s.piste ? a : s.l / 2 - s.w / 2 + 3, b0 = s.piste ? bord : 0; h2 = gradins(B, o => tour(aa, ra, b0 + o), s.r2, s.tons, true, s.horiz); hT = 1.3 + s.r2 * 0.42; for (let i = 0; i < 44; i++) { const P = tour(aa, ra, b0 + s.r2 * 0.8 + 1), j = Math.floor(i * (P.length - 1) / 44); A.boite(0.7, h2 + 1.2, 0.7, P[j][0], 0, P[j][1], BLANC); } }
    else { hT = gradins(B, droite(1, long * 0.62), s.r, s.tons); if (s.r2) h2 = gradins(B, droite(-1, long * 0.62), s.r2, s.tons); }
    // tribune officielle : toit porte par des poteaux et des consoles
    const lt = long * (anneau ? 0.9 : 0.62), rg = anneau ? s.r2 : s.r, x1 = dA + rg * 0.8 + 1.2, hh = hT + 6.4, prof = rg * 0.8 + 3; if (s.toit) { for (let k = 0; k <= 10; k++) { const z = -lt + k * lt / 5; A.boite(0.6, hh, 0.6, x1, 0, z, BLANC); A.boite(prof, 0.5, 0.3, x1 - prof / 2, hh - 0.5, z, BLANC); }
      for (let k = 0; k < 30; k++) A.boite(prof + 1, 0.16, lt / 15 + 0.02, x1 - prof / 2, hh + (k % 2) * 0.05, -lt + (k + 0.5) * lt / 15, k % 10 < 4 ? s.tons[0] : 0xe8ebec); A.boite(0.3, 0.9, 2 * lt, x1 - prof - 0.4, hh - 0.5, 0, s.tons[1]); A.boite(5, 2.6, 26, dA + rg * 0.4 + 2, hT - 3.4, 0, 0x26343c); A.boite(5.3, 0.4, 27, dA + rg * 0.4 + 2, hT - 0.8, 0, BLANC); }
    but(A, -s.l / 2, -1); but(A, s.l / 2, 1); for (const z of [-14, 14]) { A.boite(1.4, 0.1, 7, s.w / 2 + 3.4, 2, z, s.tons[0]); A.boite(0.1, 2, 7, s.w / 2 + 4.1, 0, z, 0xbfd2da); A.boite(0.5, 0.45, 6.6, s.w / 2 + 3.7, 0, z, SOMBRE); }
    // quatre pylones et le tableau d'affichage
    const px = anneau ? dA + s.r2 * 0.8 + 3 : dA + 3, pz = s.D / 2 - 5; for (const u of [-1, 1]) for (const v of [-1, 1]) { const x = u * Math.min(px, s.W / 2 - 2), z = v * pz * (anneau ? 0.78 : 1); A.boite(1, s.pyl, 1, x, 0, z, 0xb9bfc2); A.boite(2.2, 0.8, 2.2, x, 0, z, SOMBRE); for (let j = 0; j < 4; j++) { A.boite(6, 0.18, 0.3, x, s.pyl - 3 + j * 1.3, z, 0x6d7478); for (let i = 0; i < 5; i++) lampes.boite(0.9, 0.9, 0.35, x - 2.4 + i * 1.2, s.pyl - 2.9 + j * 1.3, z - v * 0.35, 0xffffff); } }
    A.boite(15, 6.5, 0.8, 0, h2 + 1.5, -(anneau ? (s.piste ? a + dA : s.l / 2 + 9) + s.r2 * 0.4 : s.l / 2 + 8), 0x14181b); for (const x of [-5, 5]) A.boite(0.6, h2 + 2, 0.6, x, 0, -(anneau ? (s.piste ? a + dA : s.l / 2 + 9) + s.r2 * 0.4 : s.l / 2 + 8), SOMBRE);
    if (!anneau) for (const z of [-1, 1]) for (let k = 0; k < 16; k++) { A.boite(s.W / 16 + 0.02, 2.6, 0.25, -s.W / 2 + (k + 0.5) * s.W / 16, 0, z * (s.D / 2 - 0.4), s.tons[k % 3]); A.boite(s.W / 16 + 0.02, 0.25, 0.4, -s.W / 2 + (k + 0.5) * s.W / 16, 2.6, z * (s.D / 2 - 0.4), BLANC); }
    const pubs = []; for (const u of [-1, 1]) { const g = new THREE.PlaneGeometry(s.l, 0.95).rotateY(-u * Math.PI / 2).translate(u * (s.w / 2 + (u > 0 ? 2.6 : 3)), 0.55, 0), q = g.attributes.uv; for (let i = 0; i < 4; i++) q.setX(i, q.getX(i) * 5); pubs.push(g); }
    for (const v of [-1, 1]) for (const u of [-1, 1]) { const g = new THREE.PlaneGeometry(24, 0.95).rotateY(v > 0 ? Math.PI : 0).translate(u * 20, 0.55, v * (s.l / 2 + 3.6)), q = g.attributes.uv; for (let i = 0; i < 4; i++) q.setX(i, q.getX(i) * 1.25); pubs.push(g); }
    const pl = new THREE.PlaneGeometry(s.w * 1.118, s.l * 1.0756).rotateX(-Math.PI / 2).translate(0, 0.12, 0);
    F = FAITS[s.n] = [[A.finir(), M.dur, 1], [B.geo(), M.dur, 1], [pl, M.pelouse, 0], [lampes.finir(), M.lampe, 0], ...pubs.map(g => [g, M.pub, 0]), ...filets(s.l).map(g => [g, M.filet, 0])];
  }
  const o = new THREE.Group(); o.position.set(s.x, 0, s.z); o.rotation.y = s.rot; for (const [g, m, k] of F) o.add(maille(g, m, !!k && ombres)); group.add(o);
}
// terrain de quartier : sable (ou synthetique), buts a filets, pneus a demi enterres peints, bancs et bout de mur peint
const PETITS = new Map();
export function poserTerrain(group, x, z, rot, W, L, vert, ombres) {
  const l = Math.min(7.32, W * 0.24), h = l * 0.333, cle = Math.round(W / 6) + ',' + Math.round(L / 6); let F = PETITS.get(cle);
  if (!F) { const A = atelier(), w = Math.round(W / 6) * 6 - 1, d = Math.round(L / 6) * 6 - 1; but(A, -d / 2 + 1.6, -1, l, h); but(A, d / 2 - 1.6, 1, l, h); const pneu = (a, b, ry, c) => A.mettre(new THREE.TorusGeometry(0.33, 0.13, 6, 12).rotateY(ry).translate(a, 0.1, b), c), C = [0x222222, BLANC, 0x222222, JAUNE, 0x222222, VERT];
    for (let k = 0, t = -d / 2; t <= d / 2; t += 3.4, k++) for (const u of [-1, 1]) pneu(u * w / 2, t, Math.PI / 2, C[k % 6]); for (let k = 0, t = -w / 2 + 2; t < w / 2 - 1; t += 3.4, k++) for (const v of [-1, 1]) if (Math.abs(t) > l / 2 + 1.5) pneu(t, v * d / 2, 0, C[(k + 2) % 6]);
    for (const b of [-d * 0.2, d * 0.2]) { A.boite(0.35, 0.08, 3.4, w / 2 + 1.1, 0.42, b, 0x8a6238); for (const e of [-1.4, 1.4]) A.boite(0.3, 0.42, 0.2, w / 2 + 1.1, 0, b + e, BETON); }
    F = [A.finir(), filets(d - 3.2, l, h)]; PETITS.set(cle, F); }
  const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = rot; const s = new THREE.Mesh(new THREE.PlaneGeometry(W, L).rotateX(-Math.PI / 2).translate(0, 0.07, 0), vert ? M.synthe : M.sable); s.receiveShadow = true; o.add(s, maille(F[0], M.dur, ombres)); for (const g of F[1]) o.add(maille(g, M.filet, false)); group.add(o); return o;
}
