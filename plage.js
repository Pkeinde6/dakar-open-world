// La plage de Yoff, entre la VDN et l'eau : relief, sable, vagues, pirogues, fanions, gerbes. Donnees : plage-circuit.js (tools/plage.mjs).
//   const plage = creerPlage({ THREE, scene, renderer, qualite, surfaceY, isWater, waterMat, sunDir, arbres });  une fois, au chargement
//   plage.maj(dt, temps, joueur, autres);   a chaque image ; autres = voitures { x, y, z, h, v } (facultatif)
//   plage.hauteur(x, z)   hauteur du sable, null hors de la plage ;   plage.surface(x, z)   'sec' | 'mouille' | 'eau' | null
//   plage.pousser(x, z, r)   [dx, dz] pour sortir d'une pirogue, null si libre ;   plage.demiLargeur(x, z)   largeur de piste / 2 sur le sable
//   ctx.eau (eau.js), ctx.gouttes : gerbes des voitures qui roulent dans la nappe ; aucune projection de sable
//   plage.nappe(x, z)   metres d'eau qui recouvrent le sable a cet instant dans le sens de la pente, negatif si le sable est a l'air ;   devantPlage(x, z)   (export) vrai la ou deferlent les rouleaux de cette plage
//   surPlage(x, z)   (export) vrai sur le sable : ni maison, ni arbre, ni relief du jeu a cet endroit
// Repere : u le long du rivage (vers l'est), d = distance au trait de cote, positive vers la terre. Aucune allocation par image.
const P = globalThis.PLAGE, PAS = 4, DPAS = 3, D0 = -3;
const pince = (v, a, b) => Math.max(a, Math.min(b, v)), lisse = (a, b, v) => { const t = pince((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mel = (a, b, t) => a + (b - a) * t;
const hasard = (n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; })(71);
const h2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function bruit(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mel(mel(h2(i, j), h2(i + 1, j), a), mel(h2(i, j + 1), h2(i + 1, j + 1), a), b); }

// ---- Geometrie : fonctions pures, utilisables avant creerPlage()
const NU = P ? P.cote.length : 0, ex = P ? P.e[0] : 1, ez = P ? P.e[1] : 0, OX = P ? P.o[0] : 0, OZ = P ? P.o[1] : 0; // terre : (-ez, ex)
const lire = (t, u) => { const f = pince(u / PAS, 0, NU - 1.001), i = f | 0; return t[i] + (t[i + 1] - t[i]) * (f - i); };
const enU = (x, z) => (x - OX) * ex + (z - OZ) * ez, enV = (x, z) => -(x - OX) * ez + (z - OZ) * ex;
const NA = P ? P.axe.length / 3 : 0, axeU = new Float32Array(NA), axeV = new Float32Array(NA), axeS = new Float32Array(NA), cases = new Map();
for (let i = 0; i < NA; i++) { const x = P.axe[i * 3], z = P.axe[i * 3 + 1]; axeU[i] = enU(x, z); axeV[i] = enV(x, z); if (i) axeS[i] = axeS[i - 1] + Math.hypot(axeU[i] - axeU[i - 1], axeV[i] - axeV[i - 1]); const k = Math.floor(axeU[i] / 40); if (!cases.has(k)) cases.set(k, []); cases.get(k).push(i); }
const LONG = NA ? axeS[NA - 1] : 0, pres = { e: 0, s: 0, hw: 0, i: 0 };
function axePres(u, v) { // point de l'axe roulant le plus proche : ecart signe (positif a droite), abscisse, demi-largeur
  let bd = 1e9, bi = -1; const k = Math.floor(u / 40); for (let a = -1; a <= 1; a++) { const l = cases.get(k + a); if (l) for (let j = 0; j < l.length; j++) { const i = l[j], q = (axeU[i] - u) ** 2 + (axeV[i] - v) ** 2; if (q < bd) { bd = q; bi = i; } } }
  if (bi < 0) return null; const i = Math.min(bi, NA - 2), j = Math.max(0, bi - 1), tu = axeU[i + 1] - axeU[j], tv = axeV[i + 1] - axeV[j], L = Math.hypot(tu, tv) || 1, du = u - axeU[bi], dv = v - axeV[bi];
  pres.e = (du * -tv + dv * tu) / L; pres.s = axeS[bi] + (du * tu + dv * tv) / L; pres.i = bi; pres.hw = P.axe[bi * 3 + 2]; pres.d = Math.sqrt(bd); return pres;
}
const DEB = 7, FINR = 9; // m de rampe poses sur la rue, a chaque bout
import { TISSU } from './tissu.js?v=2';
import { coquePirogue, outils } from './pirogues.js?v=1';
export function surPlage(x, z) {
  if (!P) return false; const u = enU(x, z); if (u < 0 || u > (NU - 1) * PAS) return false; const v = enV(x, z), d = v - lire(P.cote, u);
  if (d < 0 || d > 230) return false; if (d < lire(P.fond, u)) return true; const a = axePres(u, v); return !!a && a.d < a.hw + 7 && a.s > DEB && a.s < LONG - FINR;
}
export function devantPlage(x, z) { if (!P) return false; const u = enU(x, z); if (u < -20 || u > NU * PAS + 20) return false; const d = enV(x, z) - lire(P.cote, u); return d < 5 && d > -160; }
function naturel(u, d, W, k) { // profil sans piste ; k : part des bosses gardee (0 sur la piste)
  const m = bruit(u / 60, 3) - 0.5; let h = 0.02 + 0.033 * Math.min(d, 14) + 0.042 * pince(d - 14, 0, 20 + m * 8) - 0.002 * Math.max(0, d - 36);
  if (d > 16) { const f = lisse(16, 40, d) * k; h += f * ((bruit(u / 15, d / 12) - 0.5) * 0.75 + (bruit(u / 6, d / 5.5) - 0.5) * 0.3); h += k * Math.exp(-(((d - W + 17) / 8.5) ** 2)) * (0.25 + 1.5 * bruit(u / 38, 9)); } // dune de haut de plage
  return h;
}
const CRETE_E = 51, CRETE_S = 56;
function rampe(s, nat) { // [hauteur, poids] le long de l'axe, pentes sous 8 %
  if (s < 84) return s < CRETE_E ? 0.2 + 2 * lisse(5, CRETE_E, s) : mel(2.2, nat, lisse(CRETE_E, 82, s));
  const q = LONG - s; if (q < 96) return q < CRETE_S ? 0.2 + 2.3 * lisse(7, CRETE_S, q) : mel(2.5, nat, lisse(CRETE_S, 92, q));
  return nat;
}

export function creerPlage(ctx) {
  if (!P) return { maj() { }, hauteur: () => null, surface: () => null, pousser: () => null, demiLargeur: () => null, liberer() { } };
  const { THREE, scene, renderer, qualite = 0, waterMat, arbres, sunDir, eau: eauV, gouttes } = ctx, groupe = new THREE.Group(), jeter = [], UT = { value: 0 }; groupe.name = 'plage';
  const garde = o => { jeter.push(o); return o; }, V3 = THREE.Vector3;

  // ---- grille de hauteurs : la meme pour l'image et pour les roues
  let DM = 0; const large = new Float32Array(NU); for (let i = 0; i < NU; i++) { large[i] = P.fond[i]; DM = Math.max(DM, P.fond[i]); }
  for (let i = 0; i < NA; i++) DM = Math.max(DM, axeV[i] - lire(P.cote, axeU[i]) + 12);
  const ND = Math.ceil((DM - D0) / DPAS) + 1, H = new Float32Array(NU * ND), VU = new Uint8Array(NU * ND), PI = new Float32Array(NU * ND * 4), DIR = new Float32Array(NU * ND * 2), BORD = new Float32Array(NU * ND);
  for (let i = 0; i < NU; i++) for (let j = 0; j < ND; j++) {
    const u = i * PAS, d = D0 + j * DPAS, W = large[i], q = i * ND + j, a = axePres(u, d + P.cote[i]), bout = lisse(0, 30, u) * lisse(0, 30, (NU - 1) * PAS - u);
    let k = 1, w = 0, e = 40, s = 0; if (a) { k = lisse(a.hw, a.hw + 8, a.d); w = 1 - lisse(a.hw - 1, a.hw + 6, a.d); e = pince(a.e, -40, 40); s = a.s; if (s < 1 || s > LONG - 1) w = 0; }
    let h = naturel(u, Math.min(d, W), W, k) * (1 - lisse(W - 9, W, d)) * mel(0.05, 1, bout) + 0.02; if (d > W) h = 0.03; let bo = Math.min(W - d, u + 4, (NU - 1) * PAS - u + 4);
    if (a) { for (const [c, amp] of [[CRETE_E, 1.5], [LONG - CRETE_S, 1.2]]) if (d < W + 20) h += amp * k * Math.exp(-(((s - c) / 20) ** 2) - ((a.d - a.hw - 9) / 7) ** 2) * (d > W ? lisse(W + 8, W, d) : 1);
      if (w > 0) { const na = naturel(u, Math.min(d, W - 4), W, 0); h = mel(h, rampe(s, na) - 0.05 * Math.exp(-((Math.abs(a.e) - a.hw * 0.35) ** 2) / 3), w); } }
    if (w > 0 && s > 130 && s < LONG - 130) { const n = Math.floor(s / 190); for (const b of [n - 1, n, n + 1]) { const c = (b + 0.35 + 0.3 * bruit(b * 3.7, 41)) * 190; if (b < 1 || c > LONG - 150) continue; const t = s - c, am = 0.55 + 0.4 * bruit(b * 5.3, 77); h += w * lisse(13, 21, d) * am * Math.exp(-((t / (t < 0 ? 9 : 7)) ** 2)); } } // bosses : la voiture decolle ; le sable mouille reste plat
    if (a && s > 60 && s < LONG - 70 && d > 13 && d < W - 4) { const cote = a.e > 0 ? 1 : -1, ec = a.d - a.hw, sec = lisse(13, 24, d) * lisse(W - 4, W - 12, d) * lisse(60, 85, s) * lisse(LONG - 70, LONG - 95, s); // sable pousse au bord par les voitures, puis talus bas
      h += sec * (0.5 * Math.exp(-((ec - 2.9) ** 2) / 4.5) * (0.35 + 0.9 * bruit(s / 11, 5 + cote)) + 1.9 * lisse(0.46, 0.8, bruit(s / 34, 21 + cote * 7)) * Math.exp(-((ec - 11) ** 2) / 34)); }
    if (w > 0) bo = Math.max(bo, Math.min(a.hw + 5 - a.d, (s - DEB) * 1.2, (LONG - FINR - s) * 1.2)); BORD[q] = pince(bo, -8, 12); H[q] = h; VU[q] = d <= W + 7 || w > 0.02 ? 1 : 0; PI[q * 4] = d; PI[q * 4 + 1] = e; PI[q * 4 + 2] = s; PI[q * 4 + 3] = a && s > 0.5 ? 1 - lisse(a.hw - 1.5, a.hw + 3.5, a.d) : 0;
    if (a) { const n = Math.min(a.i, NA - 2), tu = axeU[n + 1] - axeU[n], tv = axeV[n + 1] - axeV[n], L = Math.hypot(tu, tv) || 1; DIR[q * 2] = (-tv * ex - tu * ez) / L; DIR[q * 2 + 1] = (-tv * ez + tu * ex) / L; }
  }
  const lieu = { i: 0, j: 0, a: 0, b: 0, d: 0 };
  function placer(x, z) { const u = enU(x, z); if (u < 0 || u >= (NU - 1) * PAS) return false; const d = enV(x, z) - lire(P.cote, u); if (d < D0 || d >= D0 + (ND - 1) * DPAS) return d > -70 && d < 0 ? (lieu.d = d, null) : false;
    const f = u / PAS, g = (d - D0) / DPAS; lieu.i = f | 0; lieu.j = g | 0; lieu.a = f - lieu.i; lieu.b = g - lieu.j; lieu.d = d; return true; }
  function hauteur(x, z) { if (!placer(x, z)) return null; const q = lieu.i * ND + lieu.j; if (!(VU[q] && VU[q + 1] && VU[q + ND] && VU[q + ND + 1])) return null; return mel(mel(H[q], H[q + 1], lieu.b), mel(H[q + ND], H[q + ND + 1], lieu.b), lieu.a); }
  const surface = (x, z) => { const p = placer(x, z); if (p === null) return 'eau'; if (!p || !VU[lieu.i * ND + lieu.j]) return null; const d = lieu.d; if (d > 30 && ctx.surfaceY && ctx.surfaceY(x, z) > hauteur(x, z) + 0.02) return null; // bitume qui longe ou recouvre le sable : c'est la route qui porte
    return d < 2.5 ? 'eau' : d < 13.5 ? 'mouille' : 'sec'; };
  const demiLargeur = (x, z) => { if (!surPlage(x, z)) return null; const a = axePres(enU(x, z), enV(x, z)); return a && a.d < 14 ? a.hw : null; };
  const monde = (u, d, o) => { const v = d + lire(P.cote, u); o.x = OX + ex * u - ez * v; o.z = OZ + ez * u + ex * v; return o; };

  // ---- textures dessinees : traces de pneus (normale + usure), rides du vent, bruit doux
  const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = garde(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = qualite ? 8 : 4; return t; };
  const enNormale = (ht, w, h, k, usure) => toile(w, h, g => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * w + x, dx = (ht[y * w + (x + 1) % w] - ht[y * w + (x + w - 1) % w]) * k, dy = (ht[((y + 1) % h) * w + x] - ht[((y + h - 1) % h) * w + x]) * k; im.data[q * 4] = 128 - dx * 127; im.data[q * 4 + 1] = 128 - dy * 127; im.data[q * 4 + 2] = usure ? pince(usure[q], 0, 1) * 255 : 128 + ht[q] * 100; im.data[q * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
  const TW = 512, TH = 1024, tTraces = (() => { // 20 m de large sur 64 m de long
    const ht = new Float32Array(TW * TH), us = new Float32Array(TW * TH);
    for (let n = 0; n < 17; n++) { const maitre = n > 14, c0 = maitre ? (n > 15 ? 0.42 : 0.6) : 0.5 + (hasard() + hasard() - 1) * 0.36, a1 = 0.02 + hasard() * 0.05, a2 = 0.02 * hasard(), p1 = hasard() * 6.28, p2 = hasard() * 6.28, voie = (0.75 + hasard() * 0.12) / 20, prof = maitre ? 1.25 : 0.35 + hasard() * 0.65, demi = maitre ? 0.2 : 0.1 + hasard() * 0.05; // deux ornieres maitresses, plus larges
      for (let y = 0; y < TH; y++) { const t = y / TH * 6.2832, c = c0 + a1 * Math.sin(t + p1) + a2 * Math.sin(2 * t + p2), vif = prof * (0.55 + 0.45 * Math.sin(3 * t + p2 * 3)); for (const s of [-1, 1]) { const cx = (c + s * voie) * TW, r = demi / 20 * TW; for (let x = Math.floor(cx - r * 3); x <= cx + r * 3; x++) { if (x < 0 || x >= TW) continue; const e = Math.abs(x - cx) / r, q = y * TW + x; // creux du pneu, bourrelets, crans
        if (e < 1) { ht[q] = ht[q] * 0.35 - vif * (0.8 + 0.3 * ((y + (x & 3)) % 5 < 2 ? 1 : 0)); us[q] = Math.max(us[q], vif * 0.9); } else if (e < 2.4) { ht[q] += vif * 0.55 * Math.exp(-((e - 1.4) ** 2) * 4); } } } } }
    return enNormale(ht, TW, TH, 0.42, us); })();
  const tRides = (() => { const w = 256, ht = new Float32Array(w * w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const X = x / w * 6.2832, Y = y / w * 6.2832, f = 13 * Y + 1.5 * Math.sin(X + 0.6 * Math.sin(Y)) + 0.9 * Math.sin(2 * X + 2 * Y) + 0.5 * Math.sin(5 * X - Y); ht[y * w + x] = Math.pow(0.5 + 0.5 * Math.sin(f), 1.5) * (0.7 + 0.3 * Math.sin(3 * X + 2 * Y)); } return enNormale(ht, w, w, 0.8); })();
  const tBruit = toile(256, 256, (g, w) => { const im = g.createImageData(w, w), per = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = (p, q) => h2((p % n) + s, (q % n) + s * 3); return mel(mel(c(i, j), c(i + 1, j), a), mel(c(i, j + 1), c(i + 1, j + 1), a), b); };
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) { let v = 0, a = 0.5; for (let o = 0, n = 4 << k; o < 4; o++, n *= 2, a *= 0.5) v += a * per(x / w * n, y / w * n, n, k * 7 + o + 1); im.data[(y * w + x) * 4 + k] = v / 0.94 * 255; } for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); });
  const blanc = garde(new THREE.DataTexture(new Uint8Array([98, 88, 74, 255]), 1, 1)); blanc.colorSpace = THREE.SRGBColorSpace; blanc.needsUpdate = true; const neutre = garde(new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1)); neutre.needsUpdate = true;
  const tGrain = { value: blanc }, tPas = { value: neutre }, charge = new THREE.TextureLoader(); // grain et sable pietine : scans deja dans textures/
  for (const [f, u, s] of [['sand_02_diff', tGrain, true], ['sand_02_nor', tPas, false]]) charge.load(`textures/${f}.jpg`, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = qualite ? 8 : 4; if (s) t.colorSpace = THREE.SRGBColorSpace; u.value = garde(t); }, undefined, () => { });

  // montee de l'eau sur le sable : meme formule pour le sable mouille et pour la nappe
  const MAREE = `uniform float uT; uniform sampler2D tB;
    float phaseU(float u) { return texture2D(tB, vec2(u / 420., .37)).r * 11.; }
    float montee(float u) { float p = phaseU(u); return 4.4 + 2.9 * sin(uT * .8 + p) + .9 * sin(uT * .37 + p * 2.3) + (texture2D(tB, vec2(u / 46., .11)).g - .5) * 5.; }`;
  // ---- sable
  const matSable = garde(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 })); matSable.polygonOffset = true; matSable.polygonOffsetFactor = -2; matSable.polygonOffsetUnits = -2;
  matSable.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uT: UT, tB: { value: tBruit }, tG: tGrain, tP: tPas, tR: { value: tRides }, tT: { value: tTraces }, uSol: { value: sunDir } });
    sh.vertexShader = 'attribute vec4 aP; attribute vec2 aDir; attribute vec2 aU; varying float vBord; varying vec4 vP; varying vec3 vL; varying vec2 vDir;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = aP; vDir = aDir; vL = vec3(position.xz, aU.x); vBord = aU.y;');
    sh.fragmentShader = `#define EX ${ex.toFixed(6)}\n#define EZ (${ez.toFixed(6)})\n` + MAREE + `uniform sampler2D tG, tP, tR, tT; uniform vec3 uSol; varying float vBord; varying vec4 vP; varying vec3 vL; varying vec2 vDir; float gHum = 0., gFilm = 0.; vec3 gN = vec3(0.);\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `
        vec2 q = vL.xy; float u = vL.z, d = vP.x; vec3 b1 = texture2D(tB, q / 118.).rgb, b2 = texture2D(tB, q / 19.).rgb; float loin = 1. - smoothstep(35., 140., length(vViewPosition));
        if (vBord < 9. && vBord + (texture2D(tB, q / 13.).g - .5) * 13. + (texture2D(tB, q / 2.1).b - .5) * 5. < 1.2) discard; // le sable s'effiloche sur la rue et le terrain
        vec3 gr = texture2D(tG, q / 2.3).rgb * .6 + texture2D(tG, mat2(.8, .6, -.6, .8) * q / 7.7).rgb * .4; float g = dot(gr, vec3(.34)) / .092;
        // sec : beige dore, plus pale ou le vent a trie le grain, plus gris et coquillier vers la laisse
        vec3 c = mix(vec3(.43, .335, .225), vec3(.60, .495, .36), smoothstep(.34, .66, b1.r * .6 + b2.g * .4)); c = mix(c, vec3(.45, .375, .285), smoothstep(.44, .66, b1.b) * .7); c *= mix(1., g, .75) * mix(.74, 1.16, b2.b);
        c *= mix(.8, 1.06, smoothstep(.3, .62, texture2D(tB, q / 5.3).g)); // passages, sable retourne
        // piste : traces creusees, sable humide remonte, plus sombre
        vec3 vx = texture2D(tT, vec2(d / 20. + b1.r * .5, u / 64.)).rgb; float an = smoothstep(.5, .62, texture2D(tB, q / 71.).b) * smoothstep(14., 20., d) * (1. - vP.w); c *= 1. - an * vx.b * .28; // vieilles traces de pick-up
        vec3 tr = texture2D(tT, vec2(vP.y / 20. + .5, vP.z / 64.)).rgb, tr2 = texture2D(tT, vec2(-vP.y / 23. + .47, vP.z / 91. + .3)).rgb; float dans = vP.w * step(abs(vP.y), 9.9), us = max(tr.b, tr2.b * .75);
        c *= 1. - dans * (.14 + .46 * us) * mix(1.1, .72, b2.r); c = mix(c, c * vec3(1.06, 1., .93), dans * .5);
        float ae = abs(vP.y), labour = smoothstep(6.5, 9.5, ae) * (1. - smoothstep(12., 15.5, ae)) * smoothstep(10., 16., d) * step(40., vP.z), mo = texture2D(tB, q / 2.9).b * .6 + texture2D(tB, q.yx / 1.13).g * .4; c *= 1. - labour * (.12 + .14 * smoothstep(.62, .32, mo)); // sable laboure au bord
        // laisse de mer : algues, debris, coquilles sur la derniere ligne de maree
        float ligne = 16.2 + (texture2D(tB, vec2(u / 60., .7)).r - .5) * 7., la = abs(d - ligne), la2 = abs(d - ligne - 6. - b1.g * 6.);
        float algue = smoothstep(.54, .7, texture2D(tB, q / 3.1).b * .55 + texture2D(tB, q / .83).g * .45 + .1 * (1. - la / 1.6)) * (1. - smoothstep(.4, 2.1, la)) + .7 * smoothstep(.6, .74, texture2D(tB, q / 1.4).b) * (1. - smoothstep(.2, 1.3, la2));
        algue *= 1. - dans * .75; c = mix(c, vec3(.055, .043, .026), min(1., algue) * .8);
        // mouille : le sable boit la lumiere, puis un film d'eau brille derriere chaque vague
        float R = montee(u), bord = 13. + (texture2D(tB, vec2(u / 33., .23)).g - .5) * 6.;
        gHum = 1. - smoothstep(bord, bord + 3.2, d); gFilm = gHum * (1. - smoothstep(R - .5, max(R + 1.6, 10.6 + (b1.r - .5) * 4.), d));
        c *= mix(vec3(1.), vec3(.40, .385, .40), gHum); c = mix(c, c * vec3(.8, .86, .92), gFilm * .6);
        diffuseColor.rgb = c;
        // relief fin, en espace monde : pietinements, rides du vent, pneus
        vec2 np = (texture2D(tP, q / 2.3).xy - .5) * 2., qr = q + (b2.rg - .5) * 2.2, nr = (texture2D(tR, vec2(qr.x * .34 + qr.y * .94, qr.y * .34 - qr.x * .94) / 3.1).xy - .5) * 2., nt = (tr.xy - .5) * 2. + (tr2.xy - .5) * 1.3; float ride = mix(.5, 1., smoothstep(.36, .6, b1.g)) * smoothstep(15., 24., d) * (1. - labour * .7), roule = dans * mix(.45, 1., smoothstep(.12, .5, us));
        vec2 dl = normalize(vDir + 1e-5), dt2 = vec2(dl.y, -dl.x);
        vec2 n2 = vec2(np.x, -np.y) * (1. - ride * .8) * .85 * (1. - dans * .55) + (vec2(.34, -.94) * nr.x + vec2(.94, .34) * nr.y) * ride * 1.05 * (1. - roule); vec2 pente = (vec2(.34, -.94) * nr.x + vec2(.94, .34) * nr.y) * ride * (1. - roule);
        n2 += (vec2(-EZ, EX) * (vx.x - .5) + vec2(EX, EZ) * (vx.y - .5)) * an * 1.4; n2 *= 1. - gHum * .9; n2 += (dl * nt.x + dt2 * nt.y) * dans * 1.3 * (1. - gFilm * .85); { vec2 z = vec2(texture2D(tB, (q + vec2(.12, 0.)) / 2.9).b - texture2D(tB, (q - vec2(.12, 0.)) / 2.9).b, texture2D(tB, (q + vec2(0., .12)) / 2.9).b - texture2D(tB, (q - vec2(0., .12)) / 2.9).b); n2 = n2 * (1. + labour * .5) - z * labour * 2.6; } gN = vec3(n2.x, 0., n2.y) * mix(.35, 1., loin);
        { float ec = dot(pente, normalize(uSol.xz + 1e-5)) * (1. - gHum) * mix(.3, 1., loin); diffuseColor.rgb *= 1. + clamp(ec, -.75, .6) * vec3(.5, .52, .56); } // crete eclairee, creux dans l'ombre`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(1., .62, gHum), .075, gFilm);')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(gN, 0.)).xyz); if (gFilm > .01) normal = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, gFilm * .8));');
  };
  { // bandes de 320 m, elaguees par la camera
    const B = 80; for (let i0 = 0; i0 < NU - 1; i0 += B) { const n = Math.min(B, NU - 1 - i0) + 1, pos = new Float32Array(n * ND * 3), au = new Float32Array(n * ND * 2), idx = [], o = {};
      for (let i = 0; i < n; i++) for (let j = 0; j < ND; j++) { const k = i * ND + j, q = (i0 + i) * ND + j; monde((i0 + i) * PAS, D0 + j * DPAS, o); pos[k * 3] = o.x - OX; pos[k * 3 + 1] = H[q]; pos[k * 3 + 2] = o.z - OZ; au[k * 2] = (i0 + i) * PAS; au[k * 2 + 1] = BORD[q]; if (i < n - 1 && j < ND - 1 && VU[q] && VU[q + 1] && VU[q + ND] && VU[q + ND + 1]) idx.push(k, k + ND + 1, k + 1, k, k + ND, k + ND + 1); }
      // repere direct ou non selon le sens de la cote : on garde la face vers le ciel
      const nx = new Float32Array(n * ND * 3), ht = (i, j) => H[pince(i, 0, NU - 1) * ND + pince(j, 0, ND - 1)]; for (let i = 0; i < n; i++) for (let j = 0; j < ND; j++) { const gu = (ht(i0 + i + 1, j) - ht(i0 + i - 1, j)) / (2 * PAS), gv = (ht(i0 + i, j + 1) - ht(i0 + i, j - 1)) / (2 * DPAS), X = -(gu * ex - gv * ez), Z = -(gu * ez + gv * ex), L = Math.hypot(X, 1, Z), k = (i * ND + j) * 3; nx[k] = X / L; nx[k + 1] = 1 / L; nx[k + 2] = Z / L; }
      const g = garde(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nx, 3)); g.setAttribute('aU', new THREE.BufferAttribute(au, 2)); g.setAttribute('aP', new THREE.BufferAttribute(PI.slice(i0 * ND * 4, (i0 + n) * ND * 4), 4)); g.setAttribute('aDir', new THREE.BufferAttribute(DIR.slice(i0 * ND * 2, (i0 + n) * ND * 2), 2));
      { const [a, b, c] = idx, ax = pos[b * 3] - pos[a * 3], az = pos[b * 3 + 2] - pos[a * 3 + 2], bx = pos[c * 3] - pos[a * 3], bz = pos[c * 3 + 2] - pos[a * 3 + 2]; if (az * bx - ax * bz < 0) for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; } }
      g.setIndex(idx); const m = new THREE.Mesh(g, matSable); m.position.set(OX, 0, OZ); m.receiveShadow = true; groupe.add(m); } }

  // ---- mer pres du bord : eau verte peu profonde, rouleaux, nappe qui monte et redescend
  const matMer = garde(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  const tVagues = { value: waterMat && waterMat.normalMap || neutre };
  matMer.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uT: UT, tB: { value: tBruit }, tV: tVagues });
    const HOULE = `float houle(float u, float d, out float cr) { float s = d + (texture2D(tB, vec2(u / 260., .53)).r - .5) * 26., f = s / 19. - uT / 7.85, n = floor(f); cr = fract(f); // cr : 0 au creux, 1 a la crete qui avance
      float l = .35 + 1.1 * texture2D(tB, vec2(u / 190. + n * .37, n * .13)).g, a = smoothstep(-62., -24., d) * (1. - smoothstep(-20., -4., d)) * .95 * l; return a * smoothstep(.0, .82, cr) * (1. - smoothstep(.88, 1., cr)); }\n`;
    sh.vertexShader = MAREE + HOULE + 'attribute vec3 aM; varying vec3 vM; varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vM = aM; vXZ = position.xz; float cr0; transformed.y = max(.135 + houle(aM.x, aM.y, cr0), aM.z + .012 + .02 * smoothstep(0., 2., montee(aM.x) - aM.y));`);
    sh.fragmentShader = MAREE + HOULE + 'uniform sampler2D tV; varying vec3 vM; varying vec2 vXZ; float gEc = 0.;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      float u = vM.x, d = vM.y, R = montee(u), cr, h = houle(u, d, cr); vec2 q = vXZ;
      vec2 qw = q + (texture2D(tB, q / 5. + uT * .015).rg - .5) * 1.6; float bu = texture2D(tB, qw / 1.9 + vec2(0., uT * .02)).b, bw = texture2D(tB, qw / 4.7 - vec2(uT * .015, 0.)).b, bv = texture2D(tB, q / 11. - vec2(uT * .02, 0.)).g, den = 1. - min(abs(bu * 2. - 1.) * .75, abs(bw * 2. - 1.)) * 3.2; // dentelle d'ecume
      float cass = smoothstep(-40., -20., d) * (1. - smoothstep(-7., 0., d)), fr = cass * smoothstep(.28, .62, h) * smoothstep(.62, .84, cr); // front blanc du rouleau
      float tra = smoothstep(-34., -12., d) * smoothstep(.45, 1.05, den * .75 + (bv - .5) * 1.1) * (.2 + .75 * (1. - smoothstep(0., .75, 1. - cr)) + .3 * smoothstep(-12., -2., d)); // ecume laissee derriere
      float e = R - d + (bu - .5) * 1.1, bordE = smoothstep(0., .1, e) * (1. - smoothstep(.12, .8, e)) * (.55 + .45 * bu), res = smoothstep(.4, 1.1, den * .8 + (bv - .5) * 1.4) * smoothstep(0., .5, e) * (1. - smoothstep(2., 7.5, e));
      gEc = clamp(fr * smoothstep(.2, .55, bu + h * .5) + tra * .62 + bordE + res * .42, 0., 1.) ;
      vec3 prof = mix(vec3(.006, .085, .145), vec3(.022, .225, .235), smoothstep(-75., -12., d)); prof = mix(prof, vec3(.20, .25, .20), smoothstep(-9., 1.5, d) * .86); prof += vec3(.02, .10, .085) * smoothstep(.3, .9, h); // lumiere a travers la vague
      { float fond = smoothstep(-26., -5., d) * (1. - smoothstep(1., 6., d)); if (fond > .01) { vec2 qc = q + (texture2D(tB, q / 7.3 + uT * .011).rg - .5) * 2.2; float c1 = abs(texture2D(tB, qc / 3.4 + vec2(uT * .021, -uT * .013)).b * 2. - 1.), c2 = abs(texture2D(tB, qc / 2.6 - vec2(uT * .017, uT * .019)).g * 2. - 1.); prof += vec3(.20, .36, .31) * pow(1. - min(1., (c1 + c2) * .9), 5.) * fond * (1. - gEc); } } // caustiques sur le fond
      float al = mix(smoothstep(-68., -46., d) * .94, .16, smoothstep(.5, 6.5, d)) * smoothstep(-.02, .25, e);
      diffuseColor = vec4(mix(prof, vec3(.74, .77, .76), gEc), max(al, gEc * smoothstep(-.02, .1, e) * .95)); if (diffuseColor.a < .01) discard;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.1, .9, gEc);')
      .replace('#include <normal_fragment_maps>', `vec2 nv = (texture2D(tV, vXZ / 11. + vec2(uT * .02, uT * .035)).xy + texture2D(tV, vXZ / 4.1 - vec2(uT * .03, uT * .02)).xy - 1.) * mix(.55, .1, smoothstep(-6., 2., vM.y));
        float cx, hx = houle(vM.x, vM.y + .6, cx) - houle(vM.x, vM.y, cx); nv += vec2(${(-ez).toFixed(5)}, ${ex.toFixed(5)}) * -clamp(hx / .6, -.7, .7); normal = normalize((viewMatrix * vec4(nv.x, 1., nv.y, 0.)).xyz);`);
  };
  { const cols = []; for (let d = -70; d < -46; d += 4) cols.push(d); for (let d = -46; d < -4; d += 1.75) cols.push(d); for (let d = -4; d <= 14; d += 1.5) cols.push(d);
    const M = cols.length, pu = qualite ? 6 : 8, L = (NU - 1) * PAS, bande = 320, o = {}; for (let u0 = 0; u0 < L; u0 += bande) { const n = Math.floor(Math.min(bande, L - u0) / pu) + 1, pos = [], am = [], idx = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const u = Math.min(L - 0.01, u0 + i * pu), d = cols[j]; monde(u, d, o); const y = d >= D0 ? hauteur(o.x, o.z) ?? 0 : -9; pos.push(o.x - OX, 0, o.z - OZ); am.push(u, d, y); if (i < n - 1 && j < M - 1) { const k = i * M + j; idx.push(k, k + 1, k + M + 1, k, k + M + 1, k + M); } }
      const g = garde(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(am, 3)); g.setIndex(idx); g.computeBoundingSphere(); g.boundingSphere.radius += 3;
      const m = new THREE.Mesh(g, matMer); matMer.side = THREE.DoubleSide; m.position.set(OX, 0, OZ); m.renderOrder = 1; groupe.add(m); } }

  // ---- outils de maillage
  const paquet = () => ({ p: [], n: [], t: [], c: [] }), COL = new THREE.Color();
  function tri(b, A, B, C, uv, col) { const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, L = Math.hypot(X, Y, Z) || 1; COL.set(col); [A, B, C].forEach((q, i) => { b.p.push(...q); b.n.push(X / L, Y / L, Z / L); b.t.push(...(uv ? uv[i] : [0.5, 0.985])); b.c.push(COL.r, COL.g, COL.b); }); }
  const quad = (b, A, B, C, D, uv, col) => { tri(b, A, B, C, uv && [uv[0], uv[1], uv[2]], col); tri(b, A, C, D, uv && [uv[0], uv[2], uv[3]], col); };
  function boite(b, x, y, z, l, h, p, col) { const X = l / 2, Z = p / 2, v = (i, j, k) => [x + i * X, y + (j ? h : 0), z + k * Z]; quad(b, v(-1, 1, -1), v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), null, col); quad(b, v(-1, 0, 1), v(1, 0, 1), v(1, 1, 1), v(-1, 1, 1), null, col); quad(b, v(1, 0, -1), v(-1, 0, -1), v(-1, 1, -1), v(1, 1, -1), null, col); quad(b, v(1, 0, 1), v(1, 0, -1), v(1, 1, -1), v(1, 1, 1), null, col); quad(b, v(-1, 0, -1), v(-1, 0, 1), v(-1, 1, 1), v(-1, 1, -1), null, col); }
  const adoucir = b => { const m = new Map(), k = i => `${Math.round(b.p[i * 3] * 200)},${Math.round(b.p[i * 3 + 1] * 200)},${Math.round(b.p[i * 3 + 2] * 200)}`, n = b.p.length / 3, N = b.n.slice(); for (let i = 0; i < n; i++) { const c = k(i); if (!m.has(c)) m.set(c, []); m.get(c).push(i); }
    for (const l of m.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] > 0.75) { x += N[j * 3]; y += N[j * 3 + 1]; z += N[j * 3 + 2]; } const L = Math.hypot(x, y, z) || 1; b.n[i * 3] = x / L; b.n[i * 3 + 1] = y / L; b.n[i * 3 + 2] = z / L; } return b; };
  const fini = b => { const g = garde(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); return g; };

  // ---- pirogue : coque longue et etroite, proue et poupe relevees, eperon au ras de l'eau, bordes peints
  const PEINT = 5, C = coquePirogue(THREE), gCoque = C.geo, matBois = garde(C.mat());
  const libre = (x, z, m) => { const u = enU(x, z), v = enV(x, z), a = axePres(u, v); return !a || a.d > a.hw + m; };
  const bateaux = [], obst = [], O = { x: 0, z: 0 }, capMer = Math.atan2(ez, -ex); // cap qui regarde la mer
  function bateau(u, d, cap) { monde(u, d, O); const { x, z } = O, fx = Math.sin(cap), fz = Math.cos(cap); if (![-6.6, -3.3, 0, 3.3, 6.6].every(k => libre(x + fx * k, z + fz * k, 2.6)) || obst.some(o => Math.hypot(o.x - x, o.z - z) < 3.1 + 5 * Math.abs(Math.sin(cap - o.cap)))) return false; const a = hauteur(x + fx * 4, z + fz * 4), b = hauteur(x - fx * 4, z - fz * 4), W = lire(P.fond, u); if (a == null || b == null || d > W - 9) return false;
    const w = 0.95, l = 6.3, pts = [[-w, -l], [w, -l], [w, l], [-w, l]].map(([p, q]) => [x + fz * p + fx * q, z - fx * p + fz * q]); obst.push({ x, z, cap, pts, r: 6.6, fx, fz, w, l }); bateaux.push({ x, z, cap, y: (a + b) / 2 - 0.1, tang: Math.atan2(a - b, 8), roul: (hasard() - 0.5) * 0.3, k: 0.86 + hasard() * 0.34, p: Math.floor(hasard() * PEINT) }); return true; }
  for (let u = 210; u < (NU - 1) * PAS - 190; u += 135 + hasard() * 120) { const n = 3 + Math.floor(hasard() * 4); for (let k = 0, uu = u; k < n; k++, uu += 3.4 + hasard() * 1.8) { const W = lire(P.fond, uu), a = axePres(uu, lire(P.cote, uu) + 30); for (let e = 0; e < 5; e++) if (bateau(uu, pince(26 + e * 9 + hasard() * 5, 24, W - 16), capMer + (hasard() - 0.5) * 0.22)) break; } }
  for (let n = 0, e = 0; n < 9 && e < 80; e++) if (bateau(150 + hasard() * ((NU - 1) * PAS - 320), 24 + hasard() * 34, capMer + Math.PI / 2 + (hasard() - 0.5) * 0.9)) n++;
  const M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = new THREE.Euler(0, 0, 0, 'YXZ'), VP = new V3(), VS = new V3(), ombrer = qualite > 0;
  // instances par tranches de 640 m : la camera n'en voit qu'une ou deux
  function semer(geo, mat, liste, attr) { const T = new Map(); for (const o of liste) { const k = Math.floor(enU(o.x, o.z) / 640); if (!T.has(k)) T.set(k, []); T.get(k).push(o); } for (const l of T.values()) { let g = geo; if (attr) { g = garde(new THREE.BufferGeometry()); for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); if (geo.index) g.setIndex(geo.index); g.setAttribute(attr[0], new THREE.InstancedBufferAttribute(new Float32Array(l.map(attr[1])), 1)); }
    const m = new THREE.InstancedMesh(g, mat, l.length); l.forEach((o, i) => { M4.compose(VP.set(o.x, o.y, o.z), QQ.setFromEuler(EE.set(-(o.tang || 0), o.cap || 0, o.roul || 0)), typeof o.k === 'object' ? VS.set(...o.k) : VS.setScalar(o.k || 1)); m.setMatrixAt(i, M4); if (o.col) m.setColorAt(i, COL.set(o.col)); }); m.computeBoundingSphere(); m.boundingSphere.radius += 2; m.castShadow = ombrer; jeter.push(m); groupe.add(m); } }
  semer(gCoque, matBois, bateaux, ['aPeint', o => o.p]);
  // ombre douce au pied (pas d'ombres portees au niveau Bas) : penchee du cote oppose au soleil
  const tOmbre = toile(64, 64, g => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, 'rgba(38,26,18,.85)'); r.addColorStop(0.6, 'rgba(38,26,18,.5)'); r.addColorStop(1, 'rgba(38,26,18,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const gPlat = garde(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), matOmbre = garde(new THREE.MeshBasicMaterial({ map: tOmbre, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })), sx = sunDir ? -sunDir.x / Math.max(0.4, sunDir.y) * 0.6 : 0, sz = sunDir ? -sunDir.z / Math.max(0.4, sunDir.y) * 0.6 : 0, ombres = [];
  if (!ombrer) for (const o of bateaux) ombres.push({ x: o.x + sx, y: o.y + 0.2, z: o.z + sz, cap: o.cap, tang: o.tang, k: [3.4 * o.k, 1, 14 * o.k] });

  // ---- filets en tas, caisses, rondins, dechets, piquets avec filet tendu
  const gTas = (() => { const g = garde(new THREE.IcosahedronGeometry(1, 2)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 0.72 + 0.5 * bruit(x * 2.3 + 5, z * 2.3 + y * 2 + 9); p.setXYZ(i, x * r * 1.2, Math.max(-0.05, y * r * 0.5), z * r); } g.computeVertexNormals(); return g; })();
  const tFilet = toile(128, 128, (g, w) => { g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, w, w); for (let i = 0; i < 420; i++) { g.strokeStyle = hasard() < 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(10,20,20,.5)'; g.lineWidth = 1; const x = hasard() * w, y = hasard() * w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (hasard() - 0.5) * 50, y + (hasard() - 0.5) * 50, x + (hasard() - 0.5) * 40, y + (hasard() - 0.5) * 40); g.stroke(); } }); tFilet.colorSpace = THREE.SRGBColorSpace; tFilet.repeat.set(3, 2);
  const matTas = garde(new THREE.MeshStandardMaterial({ map: tFilet, roughness: 1 })), matUni = garde(new THREE.MeshStandardMaterial({ roughness: 0.85 })), gBoite = garde(new THREE.BoxGeometry(1, 1, 1)), gRond = garde(new THREE.CylinderGeometry(1, 1, 1, 7).rotateZ(Math.PI / 2)), tas = [], caisses = [], rondins = [], piquets = [], pick = a => a[Math.floor(hasard() * a.length)];
  const poserLibre = (x, z, m, f) => { if (!libre(x, z, m)) return; const y = hauteur(x, z); if (y != null) f(y); };
  for (const b of bateaux) { const fx = Math.sin(b.cap), fz = Math.cos(b.cap), a = hasard(); // tout ce qui traine autour d'une pirogue
    if (a < 0.55) { const s = hasard() < 0.5 ? 1 : -1, x = b.x + fz * 2.3 * s - fx * 3 * hasard(), z = b.z - fx * 2.3 * s - fz * 3 * hasard(); poserLibre(x, z, 2, y => { const k = 0.6 + hasard() * 0.6; tas.push({ x, y, z, cap: hasard() * 6, k: [k, k * 0.8, k], col: pick([0x4f8f7c, 0x3f6f9a, 0x7a8f6a, 0xa8b0a8, 0x5d7f58]) }); ombres.push({ x: x + sx * 0.3, y: y + 0.06, z: z + sz * 0.3, cap: 0, k: [k * 3.2, 1, k * 3] }); }); }
    for (let n = Math.floor(hasard() * 4); n > 0; n--) { const x = b.x + (hasard() - 0.5) * 9, z = b.z + (hasard() - 0.5) * 9; if (obst.some(o => Math.abs((x - o.x) * o.fz - (z - o.z) * o.fx) < 1.4 && Math.abs((x - o.x) * o.fx + (z - o.z) * o.fz) < 6.6)) continue; poserLibre(x, z, 2, y => caisses.push({ x, y: y + 0.12, z, cap: hasard() * 6, roul: (hasard() - 0.5) * 0.3, k: [0.62, 0.32, 0.42], col: pick([0xb3352b, 0x2d63a6, 0xd9a92c, 0xd9d6cb, 0x2f7f5b]) })); }
    if (hasard() < 0.6) for (const k of [-3, 1.2]) { const x = b.x + fx * k, z = b.z + fz * k, y = hauteur(x, z); if (y != null) rondins.push({ x, y: y + 0.03, z, cap: b.cap, k: [2.6, 0.11, 0.11], col: 0x7a6247 }); } }
  for (let i = 0; i < 420; i++) { const u = hasard() * (NU - 1) * PAS, d = hasard() < 0.6 ? 14.5 + hasard() * 5 : 14 + hasard() * 60; monde(u, d, O); const { x, z } = O; poserLibre(x, z, -1.5, y => { const g = hasard(); caisses.push({ x, y: y + 0.015, z, cap: hasard() * 6, tang: (hasard() - 0.5) * 0.4, roul: (hasard() - 0.5) * 0.5, k: g < 0.5 ? [0.1 + hasard() * 0.2, 0.05, 0.1 + hasard() * 0.16] : [0.3 + hasard() * 0.9, 0.05, 0.05], col: pick([0x1d1d1f, 0xdedad0, 0x5a4632, 0x6b5238, 0x3b6ea5, 0xc9c2b0, 0x4b3a2a]) }); }); } // laisse de mer : bois flotte, plastique
  const gTendu = paquet(); for (let n = 0, e = 0; n < 7 && e < 60; e++) { const u = 180 + hasard() * ((NU - 1) * PAS - 380), W = lire(P.fond, u), d = Math.min(W - 12, 46 + hasard() * 26), pt = []; for (let k = 0; k < 4; k++) { monde(u + k * 3.6, d + hasard() * 0.8, O); if (!libre(O.x, O.z, 4) || obst.some(o => Math.hypot(o.x - O.x, o.z - O.z) < 8)) break; const y = hauteur(O.x, O.z); if (y == null) break; pt.push([O.x, y, O.z]); } if (pt.length < 4) continue; n++;
    pt.forEach(([x, y, z], k) => { piquets.push({ x, y: y + 0.95, z, cap: 0, roul: Math.PI / 2 + (hasard() - 0.5) * 0.12, k: [2.1, 0.05, 0.05], col: 0x8a7354 }); if (k) for (let i = 0; i < 5; i++) { const a = pt[k - 1], f = t => { const s = 0.5 * 4 * t * (1 - t) * 0.6; return [mel(a[0], x, t), mel(a[1], y, t) + 1.75 - s, mel(a[2], z, t)]; }, A = f(i / 5), B = f((i + 1) / 5); quad(gTendu, [A[0], A[1] - 1.25, A[2]], [B[0], B[1] - 1.25, B[2]], B, A, [[i, 0], [i + 1, 0], [i + 1, 2], [i, 2]], '#ffffff'); } }); }
  // ---- coins d'entrainement, comme sur les plages de Dakar : barres, pneus, halteres en beton, petits buts, cones ; toujours hors de la piste
  const gym = { barres: [], pneus: [], halteres: [], cones: [], buts: [] }; {
    let der = -999; for (let u = 230; u < (NU - 1) * PAS - 200; u += 12) { if (u - der < 250) continue; const W = lire(P.fond, u); let ok = -1; for (let d = Math.min(W - 9, 62); d > 22 && ok < 0; d -= 3) { let bon = true; for (let a = -8; a <= 8 && bon; a += 4) for (const b of [-3.5, 0, 3.5]) { monde(u + a, d + b, O); if (!libre(O.x, O.z, 3.4) || hauteur(O.x, O.z) == null || obst.some(o => Math.hypot(o.x - O.x, o.z - O.z) < 4)) { bon = false; break; } } if (bon) ok = d; } if (ok < 0) continue; der = u; const n = gym.barres.length + gym.buts.length / 2 | 0, long = Math.atan2(ex, ez), mettre = (l, a, b, cap, y0, k, dur) => { monde(u + a, ok + b, O); const y = hauteur(O.x, O.z); if (y == null) return; l.push({ x: O.x, y: y + y0, z: O.z, cap, k, tang: 0, roul: l === gym.halteres ? 0.04 : 0 }); if (dur) obst.push({ x: O.x, z: O.z, r: dur + 0.2, rond: dur, fx: 0, fz: 1 }); };
      if (n % 3 === 2) { for (const s of [-1, 1]) mettre(gym.buts, s * 7.5, 0, long + (s > 0 ? Math.PI : 0), -0.03, 1, 1.1); for (const [a, b] of [[-3, -3], [3, -3], [3, 3], [-3, 3], [0, 0]]) mettre(gym.cones, a, b, a, 0, 1, 0); } // petit terrain
      else { mettre(gym.barres, -3.4, 0.4, long + 0.1 * (hasard() - 0.5), -0.05, 1, 2.1); for (let i = 0; i < 5; i++) mettre(gym.pneus, 1.6 + i * 0.95, 2.2, long, -0.06, 0.9 + hasard() * 0.3, i % 2 ? 0 : 0.7); for (let i = 0; i < 3; i++) mettre(gym.halteres, 1.8 + i * 1.5, -0.6 + hasard() * 0.8, long + 1.5 + (hasard() - 0.5) * 0.7, 0, 0.8 + i * 0.2, 0); for (let i = 0; i < 5; i++) mettre(gym.cones, 1.2 + i * 1.3, -2.8, hasard() * 6, 0, 1, 0); } } }
  { const o = outils(THREE), pk = () => ({ p: [], n: [], t: [], c: [], i: [] }), b = pk(), bleu = '#2f6f9c', rouille = '#7a4a2e'; // cadre : trois hauteurs de traction, puis barres paralleles
    for (const [z, h] of [[-2.2, 2.62], [-0.9, 2.62], [0.4, 2.3], [1.6, 2.0]]) { o.tube(b, [0, -0.2, z], [0, h, z], 0.045, 0.045, bleu, 7); o.tube(b, [0, 0, z], [0, 0.22, z], 0.075, 0.06, rouille, 7); } for (const [a, c, h] of [[-2.2, -0.9, 2.55], [-0.9, 0.4, 2.24], [0.4, 1.6, 1.94]]) o.tube(b, [0, h, a], [0, h, c], 0.024, 0.024, '#a9a49a', 6);
    for (const x of [1.35, 1.95]) { for (const z of [-0.8, 0.9]) o.tube(b, [x, -0.2, z], [x, 1.22, z], 0.04, 0.04, '#c9502a', 7); o.tube(b, [x, 1.22, -1.05], [x, 1.22, 1.15], 0.028, 0.028, '#a9a49a', 6); } o.boite(b, -1.5, 0.4, 0, 0.36, 0.07, 1.7, '#8f7450'); for (const z of [-0.6, 0.6]) o.boite(b, -1.5, 0.16, z, 0.28, 0.42, 0.12, '#8d8a82');
    const pn = pk(); o.ajout(pn, new THREE.TorusGeometry(0.33, 0.125, 8, 16), '#1c1c1e', o.M(0, 0.12, 0)); o.ajout(pn, new THREE.TorusGeometry(0.33, 0.128, 4, 16, 1.1), '#d9d4c6', o.M(0, 0.12, 0, 0, 0, 1)); const ha = pk(); o.tube(ha, [0, 0.17, -0.75], [0, 0.17, 0.75], 0.021, 0.021, rouille, 6); for (const z of [-0.62, 0.62]) { o.tube(ha, [0, 0.17, z - 0.13], [0, 0.17, z + 0.13], 0.17, 0.17, '#a5a198', 12); o.tube(ha, [0, 0.17, z - 0.135], [0, 0.17, z + 0.135], 0.12, 0.12, '#8b877e', 10); }
    const co = pk(); o.boite(co, 0, 0.02, 0, 0.3, 0.035, 0.3, '#d8481c'); o.tube(co, [0, 0.03, 0], [0, 0.17, 0], 0.115, 0.082, '#e8551f', 9); o.tube(co, [0, 0.17, 0], [0, 0.26, 0], 0.083, 0.056, '#f3efe4', 9); o.tube(co, [0, 0.26, 0], [0, 0.42, 0], 0.056, 0.02, '#e8551f', 9);
    const bu = pk(), bl = '#ece8dc'; for (const x of [-1.2, 1.2]) { o.tube(bu, [x, -0.1, 0], [x, 1.45, 0], 0.045, 0.045, bl, 7); o.tube(bu, [x, 1.45, 0], [x, 0.03, -0.95], 0.028, 0.028, bl, 6); o.tube(bu, [x, 0.03, 0], [x, 0.03, -0.95], 0.028, 0.028, bl, 6); } o.tube(bu, [-1.24, 1.45, 0], [1.24, 1.45, 0], 0.045, 0.045, bl, 7); o.tube(bu, [-1.2, 0.03, -0.95], [1.2, 0.03, -0.95], 0.028, 0.028, bl, 6);
    const mG = garde(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })); for (const [g, l] of [[b, gym.barres], [pn, gym.pneus], [ha, gym.halteres], [co, gym.cones], [bu, gym.buts]]) if (l.length) semer(garde(o.fini(g)), mG, l);
    for (const f of gym.buts) { const s = Math.sin(f.cap), c = Math.cos(f.cap), q = (x, y, z) => [f.x + c * x + s * z, f.y + y, f.z - s * x + c * z]; quad(gTendu, q(-1.2, 1.43, -0.02), q(1.2, 1.43, -0.02), q(1.2, 0.05, -0.93), q(-1.2, 0.05, -0.93), [[0, 2.6], [4, 2.6], [4, 0], [0, 0]], '#ffffff'); for (const x of [-1.2, 1.2]) tri(gTendu, q(x, 1.4, -0.03), q(x, 0.05, -0.93), q(x, 0.05, -0.03), [[0, 2.4], [1.6, 0], [0, 0]], '#ffffff'); }
    for (const f of gym.barres) ombres.push({ x: f.x + sx * 0.5, y: f.y + 0.09, z: f.z + sz * 0.5, cap: f.cap, k: [2.6, 1, 4.6] }); for (const f of gym.pneus) ombres.push({ x: f.x + sx * 0.2, y: f.y + 0.1, z: f.z + sz * 0.2, cap: f.cap, k: [1.1, 1, 0.8] }); }
  semer(gTas, matTas, tas); semer(gBoite, matUni, caisses); semer(gRond, matUni, rondins.concat(piquets));
  { const t = toile(64, 64, g => { g.clearRect(0, 0, 64, 64); g.strokeStyle = 'rgba(214,226,214,.95)'; g.lineWidth = 1.6; for (let i = -64; i < 128; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } }); const m = new THREE.Mesh(fini(gTendu), garde(new THREE.MeshStandardMaterial({ map: t, color: 0x4f8f86, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 1 }))); m.renderOrder = 2; groupe.add(m); }

  // ---- fanions de piste : voile sur mat souple, orange d'un cote, craie de l'autre
  const gFan = (() => { const b = paquet(), N = 10; for (let i = 0; i < N; i++) { const y = t => 0.95 + t * 2.15, l = t => 0.62 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 3))) * (0.75 + 0.25 * Math.min(1, t * 4)), c = t => 0.12 * t * t, t0 = i / N, t1 = (i + 1) / N; for (let j = 0; j < 5; j++) { const p = j / 5, q = (j + 1) / 5; quad(b, [c(t0) + l(t0) * p, y(t0) - 0.12 * (1 - t0) * p, 0], [c(t0) + l(t0) * q, y(t0) - 0.12 * (1 - t0) * q, 0], [c(t1) + l(t1) * q, y(t1) - 0.12 * (1 - t1) * q, 0], [c(t1) + l(t1) * p, y(t1) - 0.12 * (1 - t1) * p, 0], [[1, t0], [1, t0], [1, t1], [1, t1]], i < 2 ? '#10212B' : '#ffffff'); } }
    boite(b, 0, 0, 0, 0.045, 3.12, 0.045, '#2b3338'); return fini(b); })();
  const matFan = garde(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })); matFan.onBeforeCompile = sh => { sh.uniforms.uT = UT; sh.vertexShader = 'uniform float uT;\n' + TISSU + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n float ph = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .21; vec3 oF = vec3(.026 * max(0., position.y - .95) * max(0., position.y - .95), 2., 0.); if (position.x > .03) objectNormal = tissuN(position - oF, .7, uT, ph);').replace('#include <begin_vertex>', '#include <begin_vertex>\n if (position.x > .03) transformed = tissu(position - oF, .7, uT, ph) + oF; transformed.z += .02 * position.y * sin(uT * 1.7 + ph);').replace('#include <color_vertex>', '#if defined(USE_COLOR)\n vColor = vec3(1.); vColor *= color; if (color.r > .9) vColor *= instanceColor.xyz;\n#endif'); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * max(dot(-normal, directionalLights[0].direction), 0.) * .2;\n#endif'); };
  const fan = []; { let sD = [0, 0]; for (let i = 6; i < NA - 6; i++) { const j = Math.min(NA - 1, i + 5), k = Math.max(0, i - 5), a0 = Math.atan2(axeU[i] - axeU[k], axeV[i] - axeV[k]), a1 = Math.atan2(axeU[j] - axeU[i], axeV[j] - axeV[i]); let t = a1 - a0; t = Math.atan2(Math.sin(t), Math.cos(t)); const tu = axeU[i + 1] - axeU[i - 1], tv = axeV[i + 1] - axeV[i - 1], L = Math.hypot(tu, tv);
    for (const s of [0, 1]) { const g = s ? 1 : -1, ext = g > 0 ? t > 0.06 : t < -0.06, pas = Math.abs(t) > 0.06 ? (ext ? 12 : 48) : 44; if (axeS[i] - sD[s] < pas) continue; const e = (P.axe[i * 3 + 2] + 1.1) * g, u = axeU[i] - tv / L * e, v = axeV[i] + tu / L * e, d = v - lire(P.cote, u); if (d < 5) continue; monde(u, d, O); const y = hauteur(O.x, O.z); if (y == null || obst.some(o => Math.hypot(o.x - O.x, o.z - O.z) < 1.5)) continue; sD[s] = axeS[i]; fan.push({ x: O.x, y: y - 0.05, z: O.z, cap: Math.atan2(-ez, ex) + 2.75 + 0.25 * hasard(), k: 1, col: s ? 0xff5a1f : 0xf4f2ec }); } } }
  semer(gFan, matFan, fan); for (const o of fan) ombres.push({ x: o.x + sx * 0.7, y: o.y + 0.08, z: o.z + sz * 0.7, cap: Math.atan2(sx, sz), k: [0.6, 1, 2.6] });

  // ---- vegetation : cocotiers sur la dune, touffes d'herbe
  if (arbres && arbres.planter) { const T = new Map(); let n = 0; for (let u = 30; u < (NU - 1) * PAS - 20; u += 14 + hasard() * 46) { const W = lire(P.fond, u); if (W < 40) continue; monde(u, W - 5 - hasard() * 15, O); const { x, z } = O; poserLibre(x, z, 5, y => { const k = Math.floor(u / 420); if (!T.has(k)) T.set(k, []); T.get(k).push([x, z, y - 0.15]); n++; obst.push({ x, z, r: 0.5, rond: 0.32, fx: 0, fz: 1 }); }); } for (const l of T.values()) { const g = new THREE.Group(); arbres.planter(g, 'cocotier', l, { solDir: sunDir }); groupe.add(g); } }
  { const b = paquet(); for (let i = 0; i < 16; i++) { const a = i * 2.4, c = Math.cos(a), s = Math.sin(a), h = 0.3 + 0.38 * h2(i, 3), l = 0.12 + 0.38 * h2(i, 8), w = 0.022; tri(b, [c * 0.05 - s * w, 0, s * 0.05 + c * w], [c * 0.05 + s * w, 0, s * 0.05 - c * w], [c * l, h, s * l], null, '#ffffff'); } const g = fini(b), nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
    const l = []; for (let i = 0; i < (qualite ? 2400 : 1500); i++) { const u = 10 + hasard() * ((NU - 1) * PAS - 20), W = lire(P.fond, u); monde(u, W - 3 - hasard() * hasard() * 34, O); const { x, z } = O; if (bruit(x / 9, z / 9) < 0.56) continue; poserLibre(x, z, 2.5, y => l.push({ x, y: y - 0.03, z, cap: hasard() * 6, k: 0.7 + hasard() * 1.1, col: pick([0x7d8a4a, 0x98985a, 0xb0a368, 0x66763c]) })); } semer(g, garde(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 })), l); }
  semer(gPlat, matOmbre, ombres); groupe.children.forEach(m => { if (m.material === matOmbre) { m.renderOrder = 1; m.castShadow = false; } });

  // ---- voitures dans la nappe : la montee de l'eau est la meme formule que dans le shader, lue roue par roue
  const BR = tBruit.image.getContext('2d').getImageData(0, 0, 256, 256).data, lireB = (x, y, k) => { x = (x - Math.floor(x)) * 256 - 0.5; y = (1 - y + Math.floor(y)) * 256 - 0.5; const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, c = (p, q) => BR[((q & 255) * 256 + (p & 255)) * 4 + k]; return mel(mel(c(i, j), c(i + 1, j), a), mel(c(i, j + 1), c(i + 1, j + 1), a), b) / 255; };
  function nappe(x, z) { const u = enU(x, z); if (u < 0 || u > (NU - 1) * PAS) return -99; const d = enV(x, z) - lire(P.cote, u); if (d > 14 || d < -70) return -99; const p = lireB(u / 420, 0.37, 0) * 11; return 4.4 + 2.9 * Math.sin(UT.value * 0.8 + p) + 0.9 * Math.sin(UT.value * 0.37 + p * 2.3) + (lireB(u / 46, 0.11, 1) - 0.5) * 5 - d; }
  function mouiller(c, dt, part, moi) { const y = hauteur(c.x, c.z); if (y !== null && Math.abs((c.y || 0) - y) > 0.7) return; const s = Math.sin(c.h), q = Math.cos(c.h), cfg = c.cfg || c.mesh?.userData.cfg, w = cfg?.w || 1.9, a = nappe(c.x + q * w * 0.45, c.z - s * w * 0.45), b = nappe(c.x - q * w * 0.45, c.z + s * w * 0.45); if (a < 0.05 && b < 0.05) return;
    const f = eauV.roues(c, w, cfg?.len || 4.4, pince(0.25 + Math.max(a, b) / 4.5, 0, 1), a < 0.05 ? -1 : b < 0.05 ? 1 : 0, dt, part, 1); if (moi && gouttes && f > 0.5 && Math.random() < dt * 5) gouttes.jeter(2 + Math.random() * 3 | 0); }

  // ---- obstacles : pirogues et troncs
  const pous = [0, 0];
  function pousser(x, z, r) { if (!surPlage(x, z)) return null; pous[0] = pous[1] = 0; let t = false; for (let i = 0; i < obst.length; i++) { const o = obst[i], dx = x - o.x, dz = z - o.z; if (Math.abs(dx) > o.r + r || Math.abs(dz) > o.r + r) continue;
    if (o.rond) { const d = Math.hypot(dx, dz) || 1e-3, m = o.rond + r - d; if (m > 0) { pous[0] += dx / d * m; pous[1] += dz / d * m; t = true; } continue; }
    const a = dx * o.fz - dz * o.fx, b = dx * o.fx + dz * o.fz, ca = pince(a, -o.w, o.w), cb = pince(b, -o.l, o.l); let na = a - ca, nb = b - cb, d = Math.hypot(na, nb), m = r - d; if (m <= 0) continue; if (d < 1e-4) { if (o.w - Math.abs(a) < o.l - Math.abs(b)) { na = Math.sign(a) || 1; nb = 0; m = r + o.w - Math.abs(a); } else { na = 0; nb = Math.sign(b) || 1; m = r + o.l - Math.abs(b); } } else { na /= d; nb /= d; } pous[0] += (na * o.fz + nb * o.fx) * m; pous[1] += (-na * o.fx + nb * o.fz) * m; t = true; } return t ? pous : null; }

  scene.add(groupe); const cx = OX + ex * NU * PAS / 2, cz = OZ + ez * NU * PAS / 2;
  function maj(dt, temps, joueur, autres) {
    UT.value = temps; if (!joueur) return; groupe.visible = Math.hypot(joueur.x - cx, joueur.z - cz) < NU * PAS / 2 + 1400; if (!groupe.visible) return; if (waterMat && waterMat.normalMap) tVagues.value = waterMat.normalMap; 
    if (!eauV) return; mouiller(joueur, dt, 1, true); if (autres) for (let i = 0; i < autres.length; i++) { const a = autres[i]; if (Math.abs(a.x - joueur.x) + Math.abs(a.z - joueur.z) < 170 && (!a.mesh || a.mesh.visible)) mouiller(a, dt, 0.5, false); }
  }
  return { maj, gym, nappe, hauteur, surface, pousser, demiLargeur, groupe, liberer() { scene.remove(groupe); for (const o of jeter) o.dispose?.(); } };
}
