// BRT de Dakar (ligne B1, Guediawaye - Petersen) : couloir dans le terre-plein central, quais au milieu et bus articules.
// Trace et quais : OpenStreetMap (transports-donnees.js). Livree et abris dessines pour le jeu, sans logo.
//   const l = tracer(libre)            libre(x, z, marge) : vrai si le point n'est sur aucune chaussee ; aucun objet 3D ici
//   const b = creerBRT({ THREE, scene, ligne: l, canvasTex, mergeGeometries, ombres }) ; b.maj(dt, joueur, nuit, temps, enCourse)
import { BRT } from './transports-donnees.js?v=1';
const PAS = 5, VOIE = 1.75, BORD = 0.35, borne = (v, a, b) => Math.max(a, Math.min(b, v));

export function tracer(libre, evite = () => false) {
  const l = window.BRT_TRACE || BRT.line, cum = [0]; for (let i = 1; i < l.length; i++) cum.push(cum[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const long = cum[cum.length - 1], N = Math.floor(long / PAS) + 1, X = new Float32Array(N), Z = new Float32Array(N), UX = new Float32Array(N), UZ = new Float32Array(N), brut = new Float32Array(N), L = new Float32Array(N);
  for (let k = 0, i = 1; k < N; k++) { const s = k * PAS; while (i < l.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); X[k] = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t; Z[k] = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t; }
  for (let k = 0; k < N; k++) { const a = Math.max(0, k - 2), b = Math.min(N - 1, k + 2), dx = X[b] - X[a], dz = Z[b] - Z[a], d = Math.hypot(dx, dz) || 1; UX[k] = dx / d; UZ[k] = dz / d; }
  // largeur libre a gauche de la ligne (cote de l'autre sens) : le terre-plein central, 12 m au plus ; 0 a un carrefour
  for (let k = 0; k < N; k++) { const l1 = u => libre(X[k] + UZ[k] * u, Z[k] - UX[k] * u, 0.2); let u = 0; while (u < 12 && l1(u + 1)) u++; if (u < 12 && l1(u + 0.5)) u += 0.5; brut[k] = u; }
  // largeur suivie par les bus : minimum sur 50 m puis moyenne sur 50 m, donc jamais plus large que la place reelle et sans a-coup
  { const m = new Float32Array(N), R = 5, val = k => brut[k] >= 6.8 ? brut[k] : 7.2; for (let k = 0; k < N; k++) { let v = 99; for (let j = Math.max(0, k - R); j <= Math.min(N - 1, k + R); j++) v = Math.min(v, val(j)); m[k] = v; }
    for (let k = 0; k < N; k++) { let t = 0, n = 0; for (let j = Math.max(0, k - R); j <= Math.min(N - 1, k + R); j++) { t += m[j]; n++; } L[k] = t / n; } }
  const at = (s, u, o) => { const f = borne(s / PAS, 0, N - 1.001), i = f | 0, t = f - i, ux = UX[i] + (UX[i + 1] - UX[i]) * t, uz = UZ[i] + (UZ[i + 1] - UZ[i]) * t; o.x = X[i] + (X[i + 1] - X[i]) * t + uz * u; o.z = Z[i] + (Z[i + 1] - Z[i]) * t - ux * u; o.h = Math.atan2(ux, uz); return o; };
  const large = s => { const f = borne(s / PAS, 0, N - 1.001), i = f | 0; return L[i] + (L[i + 1] - L[i]) * (f - i); };
  // quais : un par arret OpenStreetMap, au milieu du couloir, seulement si toute la longueur tient dans le terre-plein
  const quais = [], p = {}; for (const [x, z, nom] of BRT.stops) {
    let s0 = 0, bd = 1e9; for (let k = 0; k < N; k++) { const d = Math.hypot(X[k] - x, Z[k] - z); if (d < bd) { bd = d; s0 = k * PAS; } }
    if (quais.some(q => Math.abs(q.s - s0) < 40)) continue;
    pose: for (const lg of [34, 24]) for (const d of [0, 10, -10, 20, -20, 30, -30, 40, -40]) { const s = borne(s0 + d, lg / 2 + 4, long - lg / 2 - 4); let w = 99, ok = true;
      for (let e = -lg / 2 - 2; e <= lg / 2 + 2 && ok; e += 4) { const k = Math.round((s + e) / PAS); w = Math.min(w, L[k]); if (brut[k] < 9.6 || L[k] < 9.2) ok = false; at(s + e, w / 2, p); if (evite(p.x, p.z, 4)) ok = false; }
      at(s - lg / 2, w / 2, p); const h0 = p.h; at(s + lg / 2, w / 2, p); if (Math.abs(Math.atan2(Math.sin(p.h - h0), Math.cos(p.h - h0))) > 0.12) ok = false;
      if (!ok) continue; at(s, w / 2, p); quais.push({ s, x: p.x, z: p.z, h: p.h, lg, w: Math.min(3.6, w - 6.6), nom }); break pose; } }
  // couloir : points du milieu et demi-largeur, la ou il est vraiment hors des chaussees ; sert a ecarter arbres, lampadaires et voitures garees
  const couloir = []; for (let k = 0; k < N; k++) if (brut[k] >= 6.8) { at(k * PAS, L[k] / 2, p); couloir.push([p.x, p.z, L[k] / 2]); }
  for (const q of quais) { const c = Math.cos(q.h), n = Math.sin(q.h), a = q.w / 2, b = q.lg / 2; q.pts = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [q.x + u * c + v * n, q.z - u * n + v * c]); }
  return { long, N, brut, L, at, large, quais, couloir };
}

export function creerBRT({ THREE, scene, ligne, canvasTex, mergeGeometries, ombres = true }) {
  const { at, large, quais, brut, L, N, long } = ligne, noms = [...new Set(quais.map(q => q.nom))], NL = Math.max(32, noms.length + 4), HL = 48;
  // une seule texture : ligne 0 = blanc, phare, feu, vitre eclairee, girouette ; puis un nom de station par ligne
  const plan = lum => (g, w, h) => { g.fillStyle = lum ? '#000' : '#fff'; g.fillRect(0, 0, w, h); const c = (i, a, b) => { g.fillStyle = lum ? b : a; g.fillRect(i * 64, 0, 64, HL); };
    c(1, '#fffbe8', '#fff3cf'); c(2, '#c4181a', '#c4181a'); c(3, '#1d282d', '#8a7a55'); c(4, '#f4f2ea', '#fff6dd'); g.fillStyle = '#101214'; g.fillRect(320, 0, 192, HL); g.font = '700 34px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffb53a'; g.fillText('BRT  B1', 416, HL / 2 + 2);
    noms.forEach((n, i) => { const y = (i + 1) * HL; g.fillStyle = lum ? '#0c2a20' : '#0f5c43'; g.fillRect(0, y, w, HL); g.fillStyle = '#fff'; let t = 32; do g.font = `650 ${t--}px Archivo, Arial, sans-serif`; while (g.measureText(n).width > w - 40 && t > 14); g.fillText(n, w / 2, y + HL / 2 + 2); }); };
  const map = canvasTex(512, NL * HL, plan(false), false), emissiveMap = canvasTex(512, NL * HL, plan(true), false), V = i => 1 - i * HL / (NL * HL);
  const CASE = { plein: [0.03, 0.03], phare: [96 / 512, 96 / 512], feu: [160 / 512, 160 / 512], vitre: [224 / 512, 224 / 512], neon: [288 / 512, 288 / 512], girouette: [322 / 512, 510 / 512], nom: [0, 1] };
  const mat = new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: 0.42, metalness: 0.05 }), matNom = mat.clone();
  matNom.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aNom;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.y -= aNom; vEmissiveMapUv.y -= aNom;'); }; matNom.customProgramCacheKey = () => 'brt-nom';
  const C = new THREE.Color();
  const atelier = () => { const P = [], mettre = (g, coul, k = 'plein') => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 3), uv = g.attributes.uv; C.set(coul); for (let i = 0; i < n; i++) { c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; const [a, b] = CASE[k], lg = k === 'girouette' || k === 'nom'; uv.setXY(i, a + (b - a) * uv.getX(i), lg ? V(1) + (V(0) - V(1)) * (0.03 + 0.94 * uv.getY(i)) : V(0.5)); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); P.push(g); };
    return { mettre, boite: (w, h, d, x, y, z, coul, k) => mettre(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), coul, k), plan: (w, h, x, y, z, ry, coul, k) => mettre(new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y, z), coul, k), finir: () => { const g = mergeGeometries(P); g.computeBoundingSphere(); return g; } }; };
  // caisse de bus : profil arrondi, pousse sur toute la longueur
  const BL = 0xf3f2ec, VE = 0x0f6b4c, OR = 0xe8a520, NO = 0x15191c, W = 2.55, H = 3.05, B = 0.36;
  const caisse = (A, lg, avant) => {
    const s = new THREE.Shape(), a = W / 2, r = 0.32; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, H - r - B); s.quadraticCurveTo(a, H - B, a - r, H - B); s.lineTo(-a + r, H - B); s.quadraticCurveTo(-a, H - B, -a, H - r - B); s.closePath();
    A.mettre(new THREE.ExtrudeGeometry(s, { depth: lg - 0.24, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelOffset: -0.1, bevelSegments: 3, curveSegments: 5 }).translate(0, B, -lg / 2 + 0.12), BL);
    for (const c of [-1, 1]) { const x = c * (a + 0.006); A.boite(0.03, 1.22, lg - 1.1, x, 1.36, 0, 0xffffff, 'vitre'); A.boite(0.034, 0.34, lg - 0.5, x, 0.62, 0, VE); A.boite(0.036, 0.07, lg - 0.5, x, 0.99, 0, OR); A.boite(0.034, 0.12, lg - 0.7, x, 2.72, 0, VE);
      const nb = Math.round(lg / 1.6); for (let k = 1; k < nb; k++) A.boite(0.038, 1.22, 0.05, x, 1.36, -lg / 2 + 0.55 + k * (lg - 1.1) / nb, NO);
      for (const z of avant ? [-3.2, 0.3, 3.4] : [-1.2, 1.9]) { A.boite(0.044, 2.05, 1.35, x, 0.5, z, 0xffffff, 'vitre'); for (const e of [-0.68, 0, 0.68]) A.boite(0.052, 2.09, 0.05, x, 0.48, z + e, 0xd9d8d2); } }
    const roue = (x, z) => { A.mettre(new THREE.CylinderGeometry(0.49, 0.49, 0.3, 18).rotateZ(Math.PI / 2).translate(x, 0.49, z), 0x17181a); A.mettre(new THREE.CylinderGeometry(0.27, 0.27, 0.32, 12).rotateZ(Math.PI / 2).translate(x, 0.49, z), 0xb9bcbd); };
    for (const c of [-1, 1]) for (const z of avant ? [lg / 2 - 1.9, -lg / 2 + 1.7] : [-lg / 2 + 1.9]) roue(c * (a - 0.13), z);
    A.boite(1.9, 0.2, lg * 0.5, 0, H, 0, 0xd8d9d6); // climatisation
    if (avant) { const z = lg / 2 + 0.005; A.boite(W - 0.3, 1.25, 0.04, 0, 1.2, z - 0.01, 0xffffff, 'vitre'); A.plan(W - 0.7, 0.34, 0, 2.66, z + 0.02, 0, 0xffffff, 'girouette'); A.boite(W - 0.24, 0.3, 0.05, 0, 0.72, z - 0.02, VE); for (const c of [-1, 1]) { A.boite(0.46, 0.17, 0.06, c * 0.93, 0.8, z, 0xffffff, 'phare'); A.boite(0.1, 0.42, 0.2, c * (a + 0.2), 1.9, z - 0.2, NO); } }
    else { const z = -lg / 2 - 0.005; A.boite(W - 0.5, 0.9, 0.04, 0, 1.55, z + 0.01, 0xffffff, 'vitre'); A.boite(W - 0.24, 0.3, 0.05, 0, 0.72, z + 0.02, VE); for (const c of [-1, 1]) A.boite(0.2, 0.5, 0.06, c * 1.05, 1.05, z, 0xffffff, 'feu'); A.mettre(new THREE.PlaneGeometry(1.5, 0.3).rotateY(Math.PI).translate(0, 2.68, z - 0.03), 0xffffff, 'girouette');
      for (let k = 0; k < 6; k++) A.boite(W - (k % 2 ? 0.1 : 0.32), H - B - 0.15 - (k % 2 ? 0 : 0.12), 0.24, 0, B + 0.05, lg / 2 + 0.12 + k * 0.22, NO); } }; // soufflet
  const LA = 10.2, LR = 6.6, gA = (() => { const A = atelier(); caisse(A, LA, true); return A.finir(); })(), gR = (() => { const A = atelier(); caisse(A, LR, false); return A.finir(); })();
  // quai de 34 m (les quais courts sont mis a l'echelle) : socle, bordures claires, poteaux fins, long toit, garde-corps vitres, totems
  const gQ = (() => { const A = atelier(), Lq = 34, w = 3.5; A.boite(w, 0.34, Lq, 0, 0, 0, 0xb9b3a6); for (const c of [-1, 1]) { A.boite(0.3, 0.05, Lq - 0.4, c * (w / 2 - 0.16), 0.34, 0, 0xe9b93a); }
    for (const c of [-1, 1]) A.mettre(new THREE.BoxGeometry(w - 0.4, 0.16, 2.6).rotateX(c * 0.13).translate(0, 0.16, c * (Lq / 2 + 1.2)), 0xb9b3a6);
    for (let k = 0; k < 6; k++) { const z = -12.5 + k * 5; A.boite(0.2, 2.75, 0.2, 0, 0.34, z, 0xe9ebea); for (const c of [-1, 1]) A.mettre(new THREE.BoxGeometry(1.7, 0.1, 0.12).rotateZ(c * 0.24).translate(c * 0.8, 3.02, z), 0xe9ebea); }
    { const s = new THREE.Shape(); s.moveTo(-2.05, 0.42); s.quadraticCurveTo(0, -0.16, 2.05, 0.42); s.lineTo(2.05, 0.54); s.quadraticCurveTo(0, 0.02, -2.05, 0.54); s.closePath(); A.mettre(new THREE.ExtrudeGeometry(s, { depth: 29, bevelEnabled: false, curveSegments: 10 }).translate(0, 3.05, -14.5), 0xf1f0ea); }
    for (const c of [-1, 1]) A.boite(0.05, 0.13, 29, c * 2.06, 3.46, 0, VE); A.boite(0.12, 0.05, 27, 0, 3.0, 0, 0xffffff, 'neon');
    for (let k = 0; k < 5; k++) { const z = -10 + k * 5; A.boite(0.42, 0.07, 1.9, 0, 0.8, z, 0x8a5a34); A.boite(0.1, 0.45, 1.5, 0, 0.36, z, 0x6d7376); }
    for (const c of [-1, 1]) { for (const z of [-13.4, 13.4]) A.boite(w - 0.7, 1.05, 0.05, 0, 0.36, z, 0x9fb9bf); A.boite(0.55, 1.6, 0.4, 0.9 * c, 0.34, c * 14.6, VE); A.boite(0.34, 0.26, 0.42, 0.9 * c, 1.4, c * 14.6, 0xffffff, 'neon'); }
    return A.finir(); })();
  const gN = (() => { const A = atelier(); for (const z of [-8.5, 8.5]) for (const c of [-1, 1]) A.plan(4.6, 0.43, c * 2.1, 3.28, z, c * Math.PI / 2, 0xffffff, 'nom'); for (const c of [-1, 1]) A.plan(3.2, 0.34, 0, 2.72, c * 14.55, c > 0 ? 0 : Math.PI, 0xffffff, 'nom'); return A.finir(); })();
  // couloir : revetement clair et deux bordures, par troncons de 500 m (elimines hors champ)
  const matC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), o1 = {}, o2 = {}, gris = new THREE.Color(0x5a5552), blanc = new THREE.Color(0xd9d5ca), ocre = new THREE.Color(0xa4553a);
  for (let d = 0; d < N - 1; d += 100) { const P = [], K = [], q = (s1, s2, u1a, u1b, u2a, u2b, y1, y2, c) => { const a = { ...at(s1, u1a, o1) }, b = { ...at(s1, u1b, o1) }, e = { ...at(s2, u2a, o1) }, f = { ...at(s2, u2b, o1) }; for (const [v, y] of [[a, y1], [b, y2], [e, y1], [b, y2], [f, y2], [e, y1]]) { P.push(v.x, y, v.z); K.push(c.r, c.g, c.b); } };
    for (let k = d; k < Math.min(N - 1, d + 100); k++) { if (brut[k] < 6.8 || brut[k + 1] < 6.8) continue; const s = k * PAS, t = s + PAS, a = L[k], b = L[k + 1], Y = 0.15;
      q(s, t, a - BORD, BORD, b - BORD, BORD, Y, Y, gris); for (const [u, v] of [[0.35, 0.35], [a - 0.35, b - 0.35]]) { q(s, t, u + 0.13, u - 0.13, v + 0.13, v - 0.13, 0.33, 0.33, k % 4 < 2 ? blanc : ocre); q(s, t, u - 0.13, u - 0.13, v - 0.13, v - 0.13, 0.33, 0, blanc); q(s, t, u + 0.13, u + 0.13, v + 0.13, v + 0.13, 0, 0.33, blanc); }
      if (k % 3 === 0) q(s, t, a / 2 + 0.06, a / 2 - 0.06, b / 2 + 0.06, b / 2 - 0.06, Y + 0.02, Y + 0.02, blanc); }
    if (!P.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, matC); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); }
  matC.side = THREE.DoubleSide;
  // horaires : un seul profil par sens (arret de 14 s a chaque quai), tous les bus suivent le meme avec un decalage
  const horaire = arrets => { const T = [0]; let v = 0; const pas = 4, n = Math.floor(long / pas); let j = 0; for (let k = 1; k <= n; k++) { const s = k * pas; while (j < arrets.length && arrets[j] < s - pas) j++; const d = j < arrets.length ? arrets[j] - s : 1e9; v = Math.max(1.2, Math.min(13, Math.sqrt(v * v + 2 * pas), Math.sqrt(2 * 1.1 * Math.max(0.5, d)))); let t = T[k - 1] + pas / v; if (d <= 0 && d > -pas) { t += 14; v = 0; j++; } T.push(t); } return { T, pas, fin: T[n] }; };
  const S = quais.map(q => q.s).sort((a, b) => a - b), sens = [horaire(S.map(s => s + 7)), horaire(S.map(s => long - s + 7).sort((a, b) => a - b))], ECART = 105, MAX = 12, VUE = 750;
  const ou = (h, t) => { const T = h.T; let a = 0, b = T.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; } const d = T[b] - T[a], f = d > 12 ? Math.min(1, (t - T[a]) / (d - 14)) : (t - T[a]) / d; return (a + Math.max(0, f)) * h.pas; };
  const inst = (g, m, n, ombre) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.castShadow = ombre && ombres; i.receiveShadow = true; i.count = 0; scene.add(i); return i; };
  const iA = inst(gA, mat, MAX, true), iR = inst(gR, mat, MAX, true), iQ = inst(gQ, mat, 6, true), iN = inst(gN, matNom, 6, false), aNom = new THREE.InstancedBufferAttribute(new Float32Array(6), 1); gN.setAttribute('aNom', aNom);
  const O = new THREE.Object3D(), av = {}, ar = {}, bus = Array.from({ length: MAX }, () => ({ x: 0, z: 0, h: 0, l: 0 })); let nb = 0, tq = 0;
  // une section : ses deux essieux sont sur la voie, la caisse est entre les deux
  const section = (I, i, s, dir, demi, l) => { const u = q => dir > 0 ? VOIE : large(q) - VOIE; at(s + dir * demi, u(s + dir * demi), av); at(s - dir * demi, u(s - dir * demi), ar); O.position.set((av.x + ar.x) / 2, 0.16, (av.z + ar.z) / 2); O.rotation.set(0, Math.atan2(av.x - ar.x, av.z - ar.z), 0); O.updateMatrix(); I.setMatrixAt(i, O.matrix); const b = bus[nb++] ||= {}; b.x = O.position.x; b.z = O.position.z; b.h = O.rotation.y; b.l = l; };
  // ---- pendant une course : chaque bus a sa propre horloge et attend, avant un croisement avec la piste, que les voitures soient passees
  let flotte = null, pisteVue = null, passages = []; const o3 = {};
  function preparerCourse(piste, temps) {
    pisteVue = piste; passages = []; let cur = null;
    for (let k = 0; k < N; k++) { at(k * PAS, L[k] / 2, o3); let d = 1e9, ib = 0; for (let i = 0; i < piste.n; i++) { const p = piste.at(i), e = (p.x - o3.x) ** 2 + (p.z - o3.z) ** 2; if (e < d) { d = e; ib = i; } }
      if (Math.sqrt(d) < piste.at(ib).hw + 1.5) { if (cur && k * PAS - cur.b < 25) cur.b = k * PAS; else passages.push(cur = { a: k * PAS, b: k * PAS, i: ib }); } }
    flotte = sens.map((h, d) => { const l = []; for (let t = (temps + d * 47) % ECART; t < h.fin; t += ECART) l.push({ t, f: ou(h, t), k: 1 }); return l.reverse(); }); // le plus avance d'abord
  }
  const occupe = (p, c) => c.autos.some(([i, v]) => { let g = (p.i - i) * c.pas; if (c.piste.boucle) { const T = c.piste.n * c.pas; g = ((g % T) + T) % T; if (g > T - 30) return true; } else if (g < -30) return false; return g < Math.max(110, v * 6); });
  function avancerCourse(dt, c) {
    const pris = passages.map(p => occupe(p, c));
    flotte.forEach((l, d) => { const h = sens[d]; let devant = 1e9; for (const b of l) { let stop = devant < long - 25 && b.f > devant - 30; passages.forEach((p, i) => { const pa = d ? long - p.b : p.a; if (pris[i] && b.f > pa - 14 && b.f < pa - 1) stop = true; });
      b.k = borne(b.k + (stop ? -dt / 1.3 : dt / 2.5), 0, 1); b.t = Math.min(h.fin, b.t + dt * b.k); b.f = ou(h, b.t); devant = b.f; }
      if (l.length && l[0].t >= h.fin && l[l.length - 1].f > 60) { const b = l.shift(); b.t = b.f = 0; b.k = 1; l.push(b); } }); // arrive au terminus : il repart en queue de file
  }
  return {
    quais, bus3d: [iA, iR], quais3d: [iQ, iN], get passages() { return passages; }, get bus() { return bus.slice(0, nb); },
    maj(dt, j, nuit, temps, course) { // course : null en ville, sinon { piste, pas, autos: [[index sur la piste, vitesse]] }
      if (!course) pisteVue = null; else { if (pisteVue !== course.piste) preparerCourse(course.piste, temps); avancerCourse(Math.min(dt, 0.1), course); }
      mat.emissiveIntensity = matNom.emissiveIntensity = nuit ? 1.1 : 0;
      if ((tq -= dt) < 0) { tq = 0.5; let n = 0; for (const q of quais) { if (n >= 6 || (q.x - j.x) ** 2 + (q.z - j.z) ** 2 > 640000) continue; O.position.set(q.x, 0, q.z); O.rotation.set(0, q.h, 0); O.scale.set(q.w / 3.5, 1, q.lg / 34); O.updateMatrix(); O.scale.setScalar(1); iQ.setMatrixAt(n, O.matrix); iN.setMatrixAt(n, O.matrix); aNom.array[n++] = (noms.indexOf(q.nom) + 1) / NL; } iQ.count = iN.count = n; iQ.instanceMatrix.needsUpdate = iN.instanceMatrix.needsUpdate = aNom.needsUpdate = true; }
      nb = 0; let n = 0; for (let d = 0; d < 2; d++) { const h = sens[d], dir = d ? -1 : 1, F = []; if (course) for (const b of flotte[d]) F.push(b.f); else for (let t = (temps + d * 47) % ECART; t < h.fin; t += ECART) F.push(ou(h, t)); for (const f of F) { if (n >= MAX) break; const s = d ? long - f : f; if (s < 22 || s > long - 22) continue; at(s, VOIE, av); if ((av.x - j.x) ** 2 + (av.z - j.z) ** 2 > VUE * VUE) continue; section(iA, n, s - dir * LA / 2, dir, 3.4, LA); section(iR, n, s - dir * (LA + 1.35 + LR / 2), dir, 2.2, LR); n++; } }
      iA.count = iR.count = n; if (n) iA.instanceMatrix.needsUpdate = iR.instanceMatrix.needsUpdate = true;
    },
    // un bus ne se laisse pas pousser : [dx, dz] pour sortir la voiture (rayon r) de sa caisse, ou null
    pousser(x, z, r) { for (let i = 0; i < nb; i++) { const b = bus[i], dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > 81) continue; const c = Math.cos(b.h), n = Math.sin(b.h), u = dx * c - dz * n, v = dx * n + dz * c, pu = W / 2 + r - Math.abs(u), pv = b.l / 2 + r - Math.abs(v); if (pu <= 0 || pv <= 0) continue; const a = pu < pv ? Math.sign(u) * pu : 0, e = pu < pv ? 0 : Math.sign(v) * pv; return [a * c + e * n, e * c - a * n]; } return null; },
  };
}
