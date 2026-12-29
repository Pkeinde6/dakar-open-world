// Relief de Dakar (Copernicus DEM GLO-30, ESA / Airbus ; voir tools/relief.py). Le moteur reste a plat : conduite, chocs et
// placement ignorent les collines. Au moment du rendu seulement, chaque sommet monte de la hauteur du terrain sous lui, et
// la camera aussi. Routes, immeubles, voitures et ombres suivent donc la meme pente sans rien recalculer.
//   await relief.pret ; relief.debut(camera, lumieres) ; rendu ; relief.fin()
//   relief.h(x, z) hauteur en metres ; relief.pente(x, z, cap) pente dans le sens de la marche
//   material.defines = { SANS_RELIEF: 1 } : reste a plat (la mer)
import * as THREE from 'three';

const vide = new THREE.DataTexture(new Uint16Array(1), 1, 1, THREE.RedFormat, THREE.HalfFloatType); vide.needsUpdate = true;
const partage = (o) => { o.clone = () => o; return o; }; // un seul objet pour tous les programmes
const uT = partage(vide), uZ = partage(new THREE.Vector4(0, 0, 1, 1)), uK = partage(new THREE.Vector2(0, 0)); // origine + 1/taille ; x = 1 pendant le rendu de la ville
let G = null, X0 = 0, Z0 = 0, PAS = 20, NX = 0, NZ = 0;

const PARS = `
#ifndef SANS_RELIEF
#define RLF_OK
uniform sampler2D uRlfT; uniform vec4 uRlfZ; uniform vec2 uRlfK;
float rlfH(vec2 p) { vec2 q = (p - uRlfZ.xy) * uRlfZ.zw; return textureLod(uRlfT, q, 0.).r * uRlfK.x; }
vec2 rlfXZ(vec3 v) { return cameraPosition.xz + (v * mat3(viewMatrix)).xz; }
#endif
`;
const POSE = `
#ifdef RLF_OK
float rlfY = 0.;
if (uRlfK.x > 0.) { vec2 rlfP = rlfXZ(mvPosition.xyz); rlfY = rlfH(rlfP);
  #if defined(STANDARD) && !defined(FLAT_SHADED) && !defined(USE_INSTANCING)
  vec2 rlfG = vec2(rlfH(rlfP + vec2(10., 0.)) - rlfH(rlfP - vec2(10., 0.)), rlfH(rlfP + vec2(0., 10.)) - rlfH(rlfP - vec2(0., 10.))) * .05;
  vNormal = normalize(vNormal - dot(vNormal, vec3(viewMatrix[1])) * (rlfG.x * vec3(viewMatrix[0]) + rlfG.y * vec3(viewMatrix[2])));
  #endif
  #if defined(RLF_PIED) && defined(USE_INSTANCING)
  { float rlfC = rlfH(instanceMatrix[3].xz); rlfY = transformed.y < .35 ? min(rlfC, rlfY) : rlfC; }
  #endif
  #if defined(RLF_BLOC) && defined(USE_INSTANCING)
  rlfY = rlfH(instanceMatrix[3].xz);
  #endif
  mvPosition.xyz += rlfY * vec3(viewMatrix[1]); gl_Position = projectionMatrix * mvPosition; }
#endif
`;
{ const C = THREE.ShaderChunk;
  C.logdepthbuf_pars_vertex = PARS + C.logdepthbuf_pars_vertex; C.project_vertex += POSE;
  C.shadowmap_vertex = '\n#ifdef RLF_OK\nfloat rlfO = rlfY;\n#else\nfloat rlfO = 0.;\n#endif\n' + C.shadowmap_vertex.replace(/\bworldPosition\b/g, '(worldPosition + vec4(0., rlfO, 0., 0.))');
  if (!C.shadowmap_vertex.includes('rlfO, 0.')) console.warn('relief : ombres non branchees');
  for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; u.uRlfT = { value: uT }; u.uRlfZ = { value: uZ }; u.uRlfK = { value: uK }; } }

// shaders ecrits a la main (poussiere, etincelles, phares...) : meme elevation, retrouvee depuis gl_Position
export function relever(mat) {
  if (!mat.isShaderMaterial || mat.userData.relief) return; mat.userData.relief = 1;
  // le shader d'origine garde sa vue a plat (biais de profondeur, distances) ; seule la position finale est deplacee
  let v = mat.vertexShader.replace(/\bmodelViewMatrix\b/g, '(viewMatrix * modelMatrix)').replace(/\bviewMatrix\b/g, 'rlfV()').replace(/\bcameraPosition\b/g, '(cameraPosition - vec3(0., uRlfK.y, 0.))');
  v = `${PARS}\nmat4 rlfV() { mat4 m = viewMatrix; m[3] += viewMatrix[1] * uRlfK.y; return m; }\nvoid rlfFin() { if (uRlfK.x > 0. && gl_Position.w > 0.) { vec3 v = vec3(gl_Position.x / projectionMatrix[0][0], gl_Position.y / projectionMatrix[1][1], -gl_Position.w); gl_Position += projectionMatrix * vec4((rlfH(rlfXZ(v)) - uRlfK.y) * vec3(viewMatrix[1]), 0.); } }\n` + v;
  const g = v.lastIndexOf('}'); mat.vertexShader = v.slice(0, g).replace(/\breturn\s*;/g, '{ rlfFin(); return; }') + '\nrlfFin();\n}';
  Object.assign(mat.uniforms, { uRlfT: { value: uT }, uRlfZ: { value: uZ }, uRlfK: { value: uK } }); mat.needsUpdate = true;
}

function h(x, z) {
  if (!G) return 0; const a = (x - X0) / PAS, b = (z - Z0) / PAS, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= NX - 1 || j >= NZ - 1) return 0;
  const u = a - i, v = b - j, q = j * NX + i; return (G[q] * (1 - u) + G[q + 1] * u) * (1 - v) + (G[q + NX] * (1 - u) + G[q + NX + 1] * u) * v;
}
const pente = (x, z, cap, d = 8) => { const s = Math.sin(cap) * d, c = Math.cos(cap) * d; return (h(x + s, z + c) - h(x - s, z - c)) / (2 * d); };

// Mosquee de la Divinite (Ouakam) : parvis plat 4 m au-dessus de la mer, puis la pente naturelle, douce au nord, falaise plus loin au nord-ouest
function auPied(x, z, y) {
  const dx = x + 5433, dz = z + 5058, v = Math.min(1, Math.max(0, (Math.hypot(dx, dz) - 46) / 74)); return y < 0.3 || v >= 1 ? y : 4 + (y - 4) * v * v * (3 - 2 * v);
}
async function charger(url = 'relief.bin.gz?v=2') {
  try {
    const r = await fetch(url); if (!r.ok) throw new Error(r.status); let b = await r.arrayBuffer(); const m = new Uint8Array(b, 0, 2);
    if (m[0] === 0x1f && m[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); // certains serveurs le decompressent deja
    [X0, Z0, PAS, NX, NZ] = new Int32Array(b, 0, 5); const d = new Uint16Array(b, 24), g = new Float32Array(NX * NZ), t = new Uint16Array(NX * NZ);
    for (let j = 0, q = 0; j < NZ; j++) for (let i = 0, s = 0; i < NX; i++, q++) { s = (s + d[q]) & 65535; g[q] = auPied(X0 + i * PAS, Z0 + j * PAS, s / 100); t[q] = THREE.DataUtils.toHalfFloat(g[q]); }
    G = g; uT.image = { data: t, width: NX, height: NZ }; uT.minFilter = uT.magFilter = THREE.LinearFilter; uT.unpackAlignment = 1; uT.source.data = uT.image; uT.dispose(); uT.needsUpdate = true;
    uZ.set(X0 - PAS / 2, Z0 - PAS / 2, 1 / (NX * PAS), 1 / (NZ * PAS));
  } catch (e) { console.warn('relief absent, la ville reste plate', e); }
}

// tri des objets hors champ : meme decalage que dans le shader
{ const P = THREE.Frustum.prototype, d = P.intersectsSphere, s = new THREE.Sphere();
  P.intersectsSphere = function (b) { if (!uK.x || !G || Math.abs(b.center.x) + Math.abs(b.center.z) < 1e-3) return d.call(this, b); // a l'origine : la boite du ciel
    s.copy(b); s.center.y += h(b.center.x, b.center.z); if (b.radius > 6) s.radius += Math.min(25, b.radius * 0.12); return d.call(this, s); }; }

const av = { p: new THREE.Vector3(), q: new THREE.Quaternion(), l: [] }, X = new THREE.Vector3(1, 0, 0), Q = new THREE.Quaternion(), F = new THREE.Vector3(); let cam = null, tang = 0, t0 = 0;
function debut(camera, lumieres = []) {
  if (!G) return; cam = camera; const p = camera.position; uK.set(1, h(p.x, p.z)); av.p.copy(p); av.q.copy(camera.quaternion);
  camera.getWorldDirection(F); const cap = Math.atan2(F.x, F.z), hc = h(p.x, p.z), D = 10, but = (h(p.x + Math.sin(cap) * D, p.z + Math.cos(cap) * D) - hc) / D, t = performance.now(), dt = Math.min(0.2, (t - t0) / 1000); t0 = t;
  tang += (but - tang) * (dt > 0.15 ? 1 : 1 - Math.exp(-9 * dt)); p.y += hc; camera.quaternion.multiply(Q.setFromAxisAngle(X, Math.atan(tang) * Math.hypot(F.x, F.z)));
  av.l.length = 0; for (const L of lumieres) { if (!L.visible) continue; const y = h(L.position.x, L.position.z), c = L.isDirectionalLight ? h(L.target.position.x, L.target.position.z) : y; av.l.push(L, L.position.y, L.target ? L.target.position.y : 0); L.position.y += c; if (L.target) L.target.position.y += L.isDirectionalLight ? c : h(L.target.position.x, L.target.position.z); }
}
function fin() {
  if (!cam) return; uK.set(0, 0); cam.position.copy(av.p); cam.quaternion.copy(av.q); cam = null;
  for (let i = 0; i < av.l.length; i += 3) { const L = av.l[i]; L.position.y = av.l[i + 1]; if (L.target) L.target.position.y = av.l[i + 2]; }
}

// sol : grille fine pres du joueur, large au loin, legerement enfoncee au loin pour ne jamais percer les rues
export function grilleSol(taille, reps) {
  const L = [0]; let p = 12, x = 0; while (x < taille / 2) { if (x > 420) p *= 1.09; x = Math.min(taille / 2, x + p); L.push(x); }
  const A = [...L.slice(1).reverse().map(v => -v), ...L], n = A.length, pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), nor = new Float32Array(n * n * 3), idx = new Uint32Array((n - 1) * (n - 1) * 6);
  const creux = A.map((v, i) => { const e = Math.max(i ? v - A[i - 1] : 0, i < n - 1 ? A[i + 1] - v : 0); return e > 13 ? e * e * 2.2e-4 : 0; });
  for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q++) { pos.set([A[i], -A[j], -Math.min(4, Math.max(creux[i], creux[j]))], q * 3); nor[q * 3 + 2] = 1; uv[q * 2] = (A[i] / taille + 0.5) * reps; uv[q * 2 + 1] = (0.5 - A[j] / taille) * reps; }
  for (let j = 0, q = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], q); q += 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
// decoupe les triangles poses au sol dont un cote depasse max metres (parcs, places, cimetieres) : [x, y, z...] et [u, v...]
export function decouper(pos, uv, max = 18) {
  const P = [], U = [], pile = []; for (let i = 0; i < pos.length; i += 9) pile.push([0, 1, 2].map(k => [pos[i + k * 3], pos[i + k * 3 + 1], pos[i + k * 3 + 2], uv[i / 3 * 2 + k * 2], uv[i / 3 * 2 + k * 2 + 1]]));
  while (pile.length) { const t = pile.pop(); let m = max * max, e = -1; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], l = (a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2; if (l > m) { m = l; e = k; } }
    if (e < 0 || P.length > 6e5) { for (const v of t) { P.push(v[0], v[1], v[2]); U.push(v[3], v[4]); } continue; }
    const a = t[e], b = t[(e + 1) % 3], c = t[(e + 2) % 3], o = a.map((v, i) => (v + b[i]) / 2); pile.push([a, o, c], [o, b, c]); }
  return [P, U];
}
// un immeuble reste d'aplomb dans une pente : ses etages gardent la hauteur de son centre, seul le pied des murs descend jusqu'au sol
export function redresser(G, depuis, x0, z0) {
  const H = h(x0, z0), p = G.pos; for (let i = depuis; i < p.length; i += 3) { const d = H - h(p[i], p[i + 2]); if (d > 0 && p[i + 1] < 0.35) continue; p[i + 1] += d; }
}
// a appeler avant de compiler : poussiere, phares, ombres... (pas le ciel)
const habiller = (racine, sauf) => { if (G) racine.traverse(o => { if (o.material && o.material.isShaderMaterial && o !== sauf) relever(o.material); }); };
// le terrain descend doucement jusqu'a l'eau : sinon les mailles de 20 m decoupent le rivage en dents de scie
function rivage(terre, plats = []) {
  if (!G) return; const t = uT.image.data; for (let j = 0, q = 0; j < NZ; j++) for (let i = 0; i < NX; i++, q++) { const d = terre(X0 + i * PAS, Z0 + j * PAS); if (d > 60) continue;
    const v = Math.min(1, Math.max(0, d / 48)), y = d <= 0 ? 0 : G[q] * v * v * (3 - 2 * v) + 0.6 * Math.min(1, d / 18) * (1 - d / 60); G[q] = y; t[q] = THREE.DataUtils.toHalfFloat(y); }
  for (const [x, z, r] of plats) { const y = h(x, z), R = r + 70; for (let j = Math.max(0, Math.floor((z - R - Z0) / PAS)); j <= Math.min(NZ - 1, (z + R - Z0) / PAS); j++) for (let i = Math.max(0, Math.floor((x - R - X0) / PAS)); i <= Math.min(NX - 1, (x + R - X0) / PAS); i++) { const d = Math.hypot(X0 + i * PAS - x, Z0 + j * PAS - z), v = Math.min(1, Math.max(0, (d - r) / 70)), q = j * NX + i; if (v < 1) { G[q] = y + (G[q] - y) * v * v * (3 - 2 * v); t[q] = THREE.DataUtils.toHalfFloat(G[q]); } } } // un stade est pose a plat
  uT.needsUpdate = true;
}
export const relief = { habiller, rivage, pret: charger(), h, pente, debut, fin, get actif() { return !!G; } };
