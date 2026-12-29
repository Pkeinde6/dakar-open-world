// Garage de choix de voiture : un garage clair (béton ciré qui reflète, murs peints, piliers, bandes de lumière), le grand mot des affiches
// sur le mur du fond, la voiture devant avec une ombre douce. Le mur se place sous le mot et les piliers à ses côtés, à toutes les tailles d'écran.
//   const garage = creerGarage({ THREE, renderer, MODELS, CAR_CFG });   après le chargement des modèles
//   garage.montrer('ferrari', 1, teinte);  la voiture entre par la droite (1) ou par la gauche (-1) ; 0 : sans mouvement ; teinte facultative
//   garage.peindre('#1F6F8B');             teinte (hex, nombre ou identifiant de PEINTURES) ; null : teinte d'origine
//   garage.peignable('taxisn');            false si la voiture garde sa livrée
//   garage.tourner(dx);                    glissement du doigt ou de la souris, en pixels
//   garage.cadrer({ x, sol, largeur, haut });   en fraction de l'écran : centre, ligne de sol, largeur de la voiture, hauteur au plus
//   garage.fond((g, w, h, k) => ...);      dessine le fond (dégradé et mot) dans un canevas, k = pixels par pixel CSS
//   garage.dormir(true);                   plus aucun rendu : une page couvre tout l'écran
//   garage.maj(dt); garage.rendre();       à chaque image, à la place du rendu de la ville
//   garage.liberer();                      à la fin
// Les modèles de MODELS ne sont pas modifiés : géométries et textures partagées, matières propres au garage.
import { poserLivree } from './livrees.js?v=2';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lireTexture } from './phares.js?v=4';
import { peindreCar, propulseurs } from './peinture-car.js?v=7';

import { creerMotVolume } from './mot-volume.js?v=1';
export const PEINTURES = [
  { id: 'craie', nom: 'Blanc nacré', couleur: 0xf4f1ea, metalness: 0.15, roughness: 0.28, clearcoat: 1 },
  { id: 'ciment', nom: 'Gris titane', couleur: 0x7d868c, metalness: 0.75, roughness: 0.28, clearcoat: 1 },
  { id: 'encre', nom: 'Bleu encre', couleur: 0x0a2a5c, metalness: 0.6, roughness: 0.27, clearcoat: 1 },
  { id: 'ocean', nom: 'Bleu océan', couleur: 0x0072d6, metalness: 0.55, roughness: 0.26, clearcoat: 1 },
  { id: 'baobab', nom: 'Vert baobab', couleur: 0x0b7a46, metalness: 0.55, roughness: 0.27, clearcoat: 1 },
  { id: 'taxi', nom: 'Jaune taxi', couleur: 0xffb800, metalness: 0.2, roughness: 0.28, clearcoat: 1 },
  { id: 'balise', nom: 'Orange balise', couleur: 0xff5a06, metalness: 0.5, roughness: 0.26, clearcoat: 1 },
  { id: 'laterite', nom: 'Rouge bissap', couleur: 0xb80a2c, metalness: 0.5, roughness: 0.26, clearcoat: 1 },
];
// Beaucoup de modèles sont exportés en facettes : le vernis y dessine un damier. On adoucit les arêtes de moins de 42 degrés, sans toucher aux plis.
function lisserNormales(g) {
  const p = g.attributes.position, nn = g.attributes.normal, ix = g.index; if (!p || !nn || !(nn.array instanceof Float32Array) || nn.isInterleavedBufferAttribute) return; const nt = (ix ? ix.count : p.count) / 3 | 0; if (nt > 60000 || nt < 4) return;
  const S = (t, k) => ix ? ix.getX(t * 3 + k) : t * 3 + k, F = new Float32Array(nt * 4), par = new Map(); let plat = 0;
  for (let t = 0; t < nt; t++) { const a = S(t, 0), b = S(t, 1), c = S(t, 2), ux = p.getX(b) - p.getX(a), uy = p.getY(b) - p.getY(a), uz = p.getZ(b) - p.getZ(a), vx = p.getX(c) - p.getX(a), vy = p.getY(c) - p.getY(a), vz = p.getZ(c) - p.getZ(a), x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1e-9; F[t * 4] = x / l; F[t * 4 + 1] = y / l; F[t * 4 + 2] = z / l; F[t * 4 + 3] = l;
    if (nn.getX(a) * x + nn.getY(a) * y + nn.getZ(a) * z > 0.9995 * l && nn.getX(b) * x + nn.getY(b) * y + nn.getZ(b) * z > 0.9995 * l && nn.getX(c) * x + nn.getY(c) * y + nn.getZ(c) * z > 0.9995 * l) plat++; }
  if (plat < nt * 0.55) return; // déjà lisse
  if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, e = 4000 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z, 1e-6);
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const i = S(t, k), cle = Math.round((p.getX(i) - b.min.x) * e) * 67108864 + Math.round((p.getY(i) - b.min.y) * e) * 8192 + Math.round((p.getZ(i) - b.min.z) * e); let l = par.get(cle); if (!l) par.set(cle, l = []); l.push(t, i); }
  for (const l of par.values()) for (let q = 0; q < l.length; q += 2) { const t = l[q] * 4; let x = 0, y = 0, z = 0; for (let r = 0; r < l.length; r += 2) { const u = l[r] * 4; if (F[t] * F[u] + F[t + 1] * F[u + 1] + F[t + 2] * F[u + 2] > 0.743) { x += F[u] * F[u + 3]; y += F[u + 1] * F[u + 3]; z += F[u + 2] * F[u + 3]; } } const d = Math.hypot(x, y, z) || 1; nn.setXYZ(l[q + 1], x / d, y / d, z / d); }
  nn.needsUpdate = true;
}
// La Civic est livrée en morceaux non soudés (ailes, pare-chocs, passages de roue), avec la même matière que ses pneus. Par sécurité,
// chaque pièce qui n'est pas un pneu est soudée en un seul morceau par des triangles plats invisibles : separerRoues (conduite.js),
// qui cherche les roues parmi les morceaux ronds près du sol, ne peut plus emporter un bout d'aile ou de pare-chocs avec une roue.
let BOX, V3, CERCLE, MAILLE, NOIR_PASSAGE;
function souder(racine, THREE) {
  let civic = false; racine.traverse(o => { if (/honda\s*civic/i.test(o.name || '')) civic = true; }); if (!civic) return; if (!NOIR_PASSAGE) { BOX = THREE.Box3; V3 = THREE.Vector3; CERCLE = THREE.CircleGeometry; MAILLE = THREE.Mesh; NOIR_PASSAGE = new THREE.MeshStandardMaterial({ name: 'passage_roue', color: 0x060606, roughness: 1, side: THREE.DoubleSide }); }
  racine.traverse(o => { if (!o.isMesh) return; let n = o.name || '', q = o; while (q && !/pneu/i.test(n)) { q = q.parent; n = q && q.name || n; if (q === racine) break; } if (/pneu/i.test(n)) return;
    const g = o.geometry, p = g.attributes.position; if (!p) return; const ix = g.index ? Array.from(g.index.array) : [...Array(p.count).keys()], pere = new Int32Array(p.count), lieu = new Map();
    for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 1e4) + ',' + Math.round(p.getY(i) * 1e4) + ',' + Math.round(p.getZ(i) * 1e4), j = lieu.get(k); pere[i] = j === undefined ? (lieu.set(k, i), i) : j; }
    const r = (i) => { while (pere[i] !== i) { pere[i] = pere[pere[i]]; i = pere[i]; } return i; };
    for (let t = 0; t < ix.length; t += 3) { const a = r(ix[t]); pere[r(ix[t + 1])] = a; pere[r(ix[t + 2])] = a; }
    const tetes = new Set(); for (const i of ix) tetes.add(r(i)); if (tetes.size < 2) return; const l = [...tetes], plus = []; for (let k = 1; k < l.length; k++) plus.push(l[0], l[0], l[k]);
    g.setIndex(ix.concat(plus)); });
  // passages de roue : la caisse est ouverte au-dessus des roues (on voyait l'intérieur rouge). Un demi-disque noir, côté intérieur de chaque pneu.
  racine.updateMatrixWorld(true);
  const pneus = []; racine.traverse(o => { if (/^pneu/i.test(o.name || '') && !/^pneu/i.test(o.parent && o.parent.name || '')) pneus.push(o); });
  for (const o of pneus) { const b = new BOX().setFromObject(o), t = b.getSize(new V3()), c = b.getCenter(new V3()), ax = t.x < t.z ? 'x' : 'z', r = Math.max(t.y, ax === 'x' ? t.z : t.x) / 2, dedans = c[ax] > 0 ? -1 : 1;
    const g = new CERCLE(r * 1.18, 20, 0, Math.PI); if (ax === 'x') g.rotateY(Math.PI / 2); g.translate(c.x, c.y, c.z); g.translate(ax === 'x' ? dedans * t.x * 0.5 : 0, 0, ax === 'z' ? dedans * t.z * 0.5 : 0);
    racine.add(new MAILLE(g, NOIR_PASSAGE)); }
}
// Certains modèles (mercedes, bmwe30) sont livrés capot, coffre et portières ouverts. À appeler sur g.scene avant normalize() :
// chaque ouvrant reprend l'axe de la caisse autour de sa charnière, et la vitre qui tournait avec lui suit.
// Le vélomoteur livré à côté du taxi (il fausse la taille et le centre) est retiré.
export function corrigerModele(THREE, racine) {
  souder(racine, THREE);
  const portes = [], vitres = [], trop = []; racine.traverse(o => { if (/^piaggio/i.test(o.name || '') && !/^piaggio/i.test(o.parent && o.parent.name || '')) trop.push(o); }); for (const o of trop) o.removeFromParent(); let droit = null; racine.traverse(o => { const n = o.name || ''; if (!o.children.length || o.isMesh) return; if (/^(capot|coffre|porte)/i.test(n) && !/bagage/i.test(n)) portes.push(o); else if (/^vitre/i.test(n)) vitres.push(o); if (!droit && /^(retro|vitres$|cube|bumper)/i.test(n)) droit = o.quaternion.clone(); });
  racine.traverse(o => { if (!o.isMesh) return; if (trop.length && /Material\.?003$/.test(o.material.name)) { const m = o.material; m.name = 'Vitres_opaques'; m.color.setRGB(0.02, 0.026, 0.03); m.roughness = 0.08; } lisserNormales(o.geometry); });
  if (!droit) return 0; let n = 0; const d = new THREE.Quaternion(), v = new THREE.Vector3(), a0 = new THREE.Quaternion();
  for (const p of portes) { if (p.quaternion.angleTo(droit) < 0.05) continue; a0.copy(p.quaternion); d.copy(droit).multiply(a0.clone().invert()); p.quaternion.copy(droit); n++;
    for (const w of vitres) if (w.quaternion.angleTo(a0) < 0.02) { v.copy(w.position).sub(p.position).applyQuaternion(d); w.position.copy(p.position).add(v); w.quaternion.copy(droit); } }
  // essieu avant de la mercedes : plus large que la caisse dans le fichier, ramené à la voie arrière
  if (n) { let ar = 0; racine.traverse(o => { if (/^pneu_?\s?arr/i.test(o.name) && !o.isMesh) ar = Math.max(ar, Math.abs(o.position.x)); }); if (ar) racine.traverse(o => { if (/^pneu_?\s?avant/i.test(o.name) && !o.isMesh && Math.abs(o.position.x) > ar * 1.02) o.position.x = Math.sign(o.position.x) * ar * 1.02; }); }
  return n;
}
const LIVREE = /carrapide|taxi|police|bus|ndiaga|clando|tricycle|^[rb]_/i; // ces voitures se reconnaissent à leurs couleurs

const lumin = (c) => c.r * 0.3 + c.g * 0.6 + c.b * 0.1;
const aire = (g) => { const p = g.attributes.position, ix = g.index; let s = 0; for (let k = 0; k < ix.count; k += 3) { const a = ix.getX(k), b = ix.getX(k + 1), c = ix.getX(k + 2), ux = p.getX(b) - p.getX(a), uy = p.getY(b) - p.getY(a), uz = p.getZ(b) - p.getZ(a), vx = p.getX(c) - p.getX(a), vy = p.getY(c) - p.getY(a), vz = p.getZ(c) - p.getZ(a); s += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); } return s; };
// teinte dominante d'une carrosserie peinte dans la texture ; null si rien ne domine
function dominante(THREE, m, H) { const lit = lireTexture(m.material.map); if (!lit) return null; const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv, ix = m.geometry.index, bacs = new Map(), c = [0, 0, 0]; let tot = 0;
  for (let k = 0; k < ix.count; k += 3) { const a = ix.getX(k), b = ix.getX(k + 1), d = ix.getX(k + 2); if ((p.getY(a) + p.getY(b) + p.getY(d)) / 3 < H * 0.3) continue; const ux = p.getX(b) - p.getX(a), uy = p.getY(b) - p.getY(a), uz = p.getZ(b) - p.getZ(a), vx = p.getX(d) - p.getX(a), vy = p.getY(d) - p.getY(a), vz = p.getZ(d) - p.getZ(a), s = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    lit((uv.getX(a) + uv.getX(b) + uv.getX(d)) / 3, (uv.getY(a) + uv.getY(b) + uv.getY(d)) / 3, c); tot += s; if (Math.max(c[0], c[1], c[2]) < 0.12) continue; const cle = (c[0] * 9 | 0) * 100 + (c[1] * 9 | 0) * 10 + (c[2] * 9 | 0); let e = bacs.get(cle); if (!e) bacs.set(cle, e = [0, 0, 0, 0]); e[0] += s; e[1] += c[0] * s; e[2] += c[1] * s; e[3] += c[2] * s; }
  const l = [...bacs.values()].sort((a, b) => b[0] - a[0]).slice(0, 5); if (!l.length || l[0][0] < tot * 0.14) return null; const c0 = l[0];
  const vif = (e) => Math.max(e[1], e[2], e[3]) - Math.min(e[1], e[2], e[3]) > 0.22 * Math.max(e[1], e[2], e[3]), k = l.filter((e, i) => !i || (e[0] > tot * 0.05 && vif(e) === vif(c0) && Math.abs(Math.max(e[1], e[2], e[3]) / e[0] - Math.max(c0[1], c0[2], c0[3]) / c0[0]) < 0.4)).slice(0, 3); while (k.length < 3) k.push(k[0]);
  return k.map(e => new THREE.Color().setRGB(e[1] / e[0], e[2] / e[0], e[3] / e[0], THREE.SRGBColorSpace)); }
// carrosserie : maillages marqués par le jeu, sinon la plus grande surface opaque
function caisseDe(mailles) { const l = mailles.filter(o => o.userData.body); if (l.length) return l; let max = 0, r = []; for (const o of mailles) { const m = o.material; if (o.userData.deRoue || m.transparent || !m.color || !o.geometry.index || /tire|tyre|interior|pneu|glass/i.test(m.name) || (!m.map && lumin(m.color) < 0.04)) continue; const a = aire(o.geometry); if (a > max) { max = a; r = [o]; } } return r; }
// La teinte choisie au garage, posée sur une voiture du jeu (après makeCar / setPlayerCar). Matières clonées, texture repeinte une fois par
// modèle et par teinte. Renvoie false si la voiture garde sa livrée.
const repeintes = new Map();
export function peindreVoiture(THREE, mesh, couleur, id = mesh.userData.model || '') {
  if (couleur == null || LIVREE.test(id)) return false; const c = new THREE.Color(), t = PEINTURES.find(p => p.id === couleur) || PEINTURES.find(p => p.couleur === c.set(couleur).getHex()) || { couleur, metalness: 0.2, roughness: 0.36 }; c.set(t.couleur);
  const l = []; mesh.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) l.push(o); }); const caisse = caisseDe(l); if (!caisse.length) return false;
  const vieux = caisse[0].material, H = (mesh.userData.size || { y: 1.45 }).y, body = !!caisse[0].userData.body, de = !body && vieux.map ? dominante(THREE, caisse[0], H) : null; if (!body && vieux.map && !de) return false; let map = null;
  if (de) { const im = vieux.map.image, cle = vieux.map.uuid + c.getHexString(); map = repeintes.get(cle); if (!map) { const k = Math.min(1, 1024 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = im.width * k | 0; cv.height = im.height * k | 0; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, cv.width, cv.height); const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data, L = new Float32Array(256), S = new Uint8Array(1025), S01 = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      for (let i = 0; i < 256; i++) { const v = i / 255; L[i] = v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; } for (let i = 0; i < 1025; i++) { const v = i / 1024; S[i] = Math.round(255 * (v < 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); }
      const D = de.map(e => [e.r, e.g, e.b, Math.max(1e-4, e.r * e.r + e.g * e.g + e.b * e.b)]);
      for (let i = 0; i < p.length; i += 4) { const r = L[p[i]], v = L[p[i + 1]], b = L[p[i + 2]], n = Math.hypot(r, v, b) + 0.06; let km = 0, am = 0; for (const e of D) { const a = (r * e[0] + v * e[1] + b * e[2]) / e[3], q = (1 - S01(Math.hypot(r - e[0] * a, v - e[1] * a, b - e[2] * a) / n, 0.12, 0.26)) * S01(a, 0.1, 0.3) * (1 - S01(a, 1.9, 2.6)); if (q > km) { km = q; am = a; } } if (km < 0.004) continue; am = Math.min(1.25, Math.max(0.55, am)); p[i] = S[Math.min(1024, (r + (c.r * am - r) * km) * 1024 | 0)]; p[i + 1] = S[Math.min(1024, (v + (c.g * am - v) * km) * 1024 | 0)]; p[i + 2] = S[Math.min(1024, (b + (c.b * am - b) * km) * 1024 | 0)]; }
      g.putImageData(d, 0, 0); map = new THREE.CanvasTexture(cv); map.colorSpace = vieux.map.colorSpace; map.wrapS = vieux.map.wrapS; map.wrapT = vieux.map.wrapT; map.flipY = vieux.map.flipY; map.channel = vieux.map.channel; map.repeat.copy(vieux.map.repeat); map.offset.copy(vieux.map.offset); map.rotation = vieux.map.rotation; map.anisotropy = 4; repeintes.set(cle, map); } }
  const neufs = new Map(); for (const o of l) { if (!(caisse.includes(o) || o.material === vieux)) continue; let m = neufs.get(o.material); if (!m) { m = o.material.clone(); if (de) m.map = map; else { m.color.copy(c); m.map = null; } m.roughness = Math.min(m.roughness, t.roughness); if (!m.metalnessMap) m.metalness = t.metalness * (de ? 0.5 : 1); neufs.set(o.material, m); } o.material = m; }
  return true;
}

// ---------------- Le studio ----------------
const YEUX = 1.05, FOV = 15; // objectif long, caméra basse et horizontale, comme les affiches
export function creerGarage({ THREE, renderer, MODELS, CAR_CFG = {}, qualite = 1 }) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)'), aLiberer = [], garder = (o) => { aLiberer.push(o); return o; };
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 1, 120), coul = new THREE.Color(), SORTIE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  // grands panneaux lumineux et sol sombre : ils dessinent les lignes des voitures blanches comme des noires
  function fabriquerEnv() { const s = new THREE.Scene(), g = new THREE.PlaneGeometry(1, 1), M = [], pan = (c, k, w, h, x, y, z) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }), o = new THREE.Mesh(g, m); M.push(m); o.scale.set(w, h, 1); o.position.set(x, y, z); o.lookAt(0, 1, 0); s.add(o); };
    s.background = new THREE.Color(0x1d1e21); pan(0xffffff, 3.2, 10, 3, 0, 8, 1); pan(0xdfe8ff, 2.6, 1.6, 7, -9, 3, 4); pan(0xffc9a0, 2.6, 1.6, 7, 9, 3, -2); pan(0xffffff, 1.1, 12, 1.4, 0, 1.9, 12); pan(0xff4a1c, 1.6, 12, 2.4, 0, 1.6, -11); pan(0x101010, 1, 30, 30, 0, -6, 0);
    { const gb = new THREE.PlaneGeometry(0.35, 22).rotateX(Math.PI / 2), mb = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfffdf4).multiplyScalar(6), side: THREE.DoubleSide }); M.push(mb); for (const x of [-4.2, -1.4, 1.4, 4.2]) { const o = new THREE.Mesh(gb, mb); o.position.set(x, 5.2, 0); s.add(o); } g.dispose = ((d) => () => { d(); gb.dispose(); })(g.dispose.bind(g)); } // les bandes du plafond, vues dans la carrosserie
    const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); g.dispose(); for (const m of M) m.dispose(); return garder(rt); }
  scene.environment = fabriquerEnv().texture;
  const cle = new THREE.DirectionalLight(0xfff1dc, 1.7); cle.position.set(-5, 9, 7); scene.add(cle);
  // recoloration d'une carrosserie peinte dans sa texture
  const accroche = (m, recol) => { m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, recol);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDe[3], uVers; uniform float uOn;\nvec2 proche(vec3 t, vec3 d) { float a = max(dot(t, d) / max(dot(d, d), 1e-4), 0.); return vec2((1. - smoothstep(.12, .26, length(t - d * a) / (length(t) + .06))) * smoothstep(.1, .3, a) * (1. - smoothstep(1.9, 2.6, a)), a); }').replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 t = diffuseColor.rgb; vec2 k = proche(t, uDe[0]), q = proche(t, uDe[1]); if (q.x > k.x) k = q; q = proche(t, uDe[2]); if (q.x > k.x) k = q; diffuseColor.rgb = mix(t, uVers * clamp(k.y, .55, 1.25), k.x * uOn); }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= smoothstep(.012, .06, dot(diffuseColor.rgb, vec3(.33)));'); if (m.emissiveMap && m.normalMap && m.normalMap.channel === 1) poserLivree(sh);
    }; m.customProgramCacheKey = () => m.normalMap?.channel === 1 ? 'garage-rl' : 'garage-r'; return m; };
  const NOIRC = new THREE.Color(0, 0, 0);
  function preparer(id) {
    const src = MODELS[id]; if (!src) return null; const g = new THREE.Group(), clone = src.clone(), T = src.userData.size || new THREE.Vector3(1.8, 1.45, 4.4), mats = new Map(), peints = []; g.add(clone);
    for (const o of [...clone.children]) if (!o.isGroup && (o.isPoints || !o.isMesh || o.material && o.material.isShaderMaterial)) clone.remove(o); // ombre et feux ajoutés par realisme.js
    clone.position.set(0, 0, 0); clone.rotation.set(0, 0, 0); clone.visible = true; const mailles = []; clone.traverse(o => { if (o.isMesh) mailles.push(o); });
    const caisse = caisseDe(mailles);
    for (const o of mailles) { const s = o.material, n = s.name || '', roue = !!o.userData.deRoue, corps = caisse.some(c => c.material === s), cle = s.uuid + (roue && !corps ? 'r' : ''); let m = mats.get(cle);
      if (!m) { m = new THREE.MeshPhysicalMaterial({ name: n, color: s.color, map: s.map || null, normalMap: s.normalMap || null, roughnessMap: s.roughnessMap || null, metalnessMap: s.metalnessMap || null, emissiveMap: s.emissiveMap || null, emissive: s.emissive || NOIRC, emissiveIntensity: Math.min(s.emissiveIntensity ?? 1, 1), alphaMap: s.alphaMap || null, transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest || 0, side: s.side, depthWrite: s.depthWrite, vertexColors: s.vertexColors, roughness: Math.max(0.05, s.roughness ?? 0.6), metalness: s.metalness ?? 0 }); if (s.normalScale) m.normalScale.copy(s.normalScale);
        const l = lumin(m.color); let recol = null;
        if (corps) { m.clearcoat = 1; m.clearcoatRoughness = 0.03; m.roughness = m.roughnessMap ? m.roughness : m.map ? 0.5 : 0.36; if (!m.metalnessMap) m.metalness = m.map ? 0 : Math.min(m.metalness, 0.5); const de = m.map ? dominante(THREE, o, T.y) : null; if (de) recol = { uDe: { value: de }, uVers: { value: new THREE.Color() }, uOn: { value: 0 } }; if (!m.map || de || o.userData.body) peints.push({ m, recol, map: m.map, base: m.color.clone(), metalness: m.metalness, roughness: m.roughness }); }
        else if (/tire|tyre|rubber|pneu|wheel_?black/i.test(n)) { m.roughness = 0.82; m.metalness = 0; if (!m.map) m.color.setRGB(0.018, 0.018, 0.019); }
        else if (/(^|[^a-z])(glass|vitres?|window)|parebrise|_windows/i.test(n) && !/light|detail|projector|tail|interior|lights_and/i.test(n)) { m.color.setRGB(0.012, 0.017, 0.02); m.roughness = 0.03; m.metalness = 0; if (!/opaque/.test(n)) { m.transparent = true; m.opacity = 0.8; m.depthWrite = false; } m.envMapIntensity = 1.25; m.specularIntensity = 1; }
        else if (/glass_clear|projector|glass_light/i.test(n)) { m.roughness = 0.04; if (m.transparent) m.opacity = Math.min(m.opacity, 0.35); m.depthWrite = false; }
        else if (/taillight|glass_red|red_?light/i.test(n)) { m.roughness = 0.08; m.clearcoat = 1; m.clearcoatRoughness = 0.03; if (!m.map) { m.color.setRGB(0.42, 0.006, 0.008); m.emissive.setRGB(0.22, 0.004, 0.004); } }
        else if (/chrome|mirror|white_?metal|wheel_?metal|^metal_gray|rim/i.test(n) && !m.map) { if (l < 0.3) m.color.setRGB(0.5, 0.51, 0.52); m.metalness = 1; m.roughness = 0.2; }
        else if (roue && !m.map && l > 0.12) { m.metalness = 0.95; m.roughness = 0.26; }
        else if (roue && !m.map) m.roughness = 0.8;
        if (corps && !roue && LIVREE.test(id)) m.clearcoat = m.map ? 0.75 : 1;
        if (corps && m.emissiveMap && m.normalMap && o.userData.body) { m.emissive = NOIRC.clone(); m.onBeforeCompile = poserLivree; m.customProgramCacheKey = () => 'garage-livree'; m.metalness = .55; m.roughness = .3; }
        if (recol) accroche(m, recol); if (m.metalness > 0.9 && !m.map) m.metalness = 0.85; mats.set(cle, m); }
      o.material = m; o.castShadow = o.receiveShadow = false; }
    g.userData = { size: T, model: id, haut: T.y }; clone.userData = { ...src.userData, model: id };
    const e = { id, g, clone, T, mats: [...mats.values()], peints: LIVREE.test(id) ? [] : peints, roues: clone.children.filter(o => o.userData.roue), ombre: null };
    if (/carrapide/.test(id)) { clone.userData.nomPeint = id; peindreCar(THREE, clone); } // la peinture à la main passe par le shader : on la repose sur les matières du garage
    clone.userData.cfg = CAR_CFG[id]; delete clone.userData.propulseurs; propulseurs(THREE, clone, id, mergeGeometries); g.updateMatrixWorld(true); g.userData.haut = new THREE.Box3().setFromObject(clone).max.y; e.ombre = ombrer(e); return e;
  }
  // ---- ombre : la voiture vue de dessous, une fois par modèle, puis floutée. Le sol la lit deux fois : contact net, ombre portée douce vers la droite.
  const BORD = 1.2, sO = new THREE.Scene(), cO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1.2), mProf = garder(new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float vY; void main() { vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying float vY; void main() { float k = clamp(1. - vY / 1.1, 0., 1.); gl_FragColor = vec4(vec3(.32 + .68 * k * k), 1.); }' }));
  const mFlou = garder(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main() { float s = 0., p = 0.; for (int i = -6; i <= 6; i++) { float w = exp(-float(i * i) / 14.); s += texture2D(t, vUv + d * float(i)).r * w; p += w; } gl_FragColor = vec4(vec3(s / p), 1.); }', depthTest: false, depthWrite: false }));
  const plein = new THREE.Mesh(garder(new THREE.PlaneGeometry(2, 2)), mFlou), sF = new THREE.Scene(); plein.frustumCulled = false; sF.add(plein);
  function ombrer(e) { const opt = { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }, a = new THREE.WebGLRenderTarget(192, 384, opt), b = new THREE.WebGLRenderTarget(192, 384, { depthBuffer: false }), av = renderer.getRenderTarget(), cc = renderer.getClearColor(coul).getHex(), ca = renderer.getClearAlpha(), auto = renderer.autoClear;
    cO.left = -(e.T.x / 2 + BORD); cO.right = -cO.left; cO.top = e.T.z / 2 + BORD; cO.bottom = -cO.top; cO.updateProjectionMatrix();
    cO.position.set(0, -0.01, 0); cO.up.set(0, 0, 1); cO.lookAt(0, 1, 0); cO.updateMatrixWorld(); sO.add(e.g); e.g.position.set(0, 0, 0); e.g.rotation.set(0, 0, 0); sO.overrideMaterial = mProf; renderer.autoClear = true; renderer.setClearColor(0x000000, 1); renderer.setRenderTarget(a); renderer.render(sO, cO); sO.remove(e.g); plein.material = mFlou;
    for (const [s, d, x, y] of [[a, b, 1.5, 0], [b, a, 0, 1.5], [a, b, 0.7, 0], [b, a, 0, 0.7]]) { mFlou.uniforms.t.value = s.texture; mFlou.uniforms.d.value.set(x / 192, y / 384); renderer.setRenderTarget(d); renderer.render(sF, cO); }
    renderer.setRenderTarget(av); renderer.setClearColor(cc, ca); renderer.autoClear = auto; b.dispose(); return a; }
  const uS = { uOmbre: { value: null }, uVoit: { value: new THREE.Vector4(0, 0, 0, 1) }, uDim: { value: new THREE.Vector2(0.9, 2.2) } };
  const sol = new THREE.Mesh(garder(new THREE.PlaneGeometry(26, 16).rotateX(-Math.PI / 2)), garder(new THREE.ShaderMaterial({ uniforms: uS, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uOmbre; uniform vec4 uVoit; uniform vec2 uDim; varying vec2 vP;
      float lire(vec2 p, float n) { vec2 r = p - uVoit.xy, l = vec2(r.x * uVoit.w - r.y * uVoit.z, r.x * uVoit.z + r.y * uVoit.w), u = l / (uDim * 2. + ${(BORD * 2).toFixed(1)}) + .5; vec2 b = smoothstep(vec2(0.), vec2(.08), u) * smoothstep(vec2(0.), vec2(.08), 1. - u); return textureLod(uOmbre, u, n).r * b.x * b.y; }
      void main() { float c = lire(vP, .5), d = 0.; for (int i = 1; i < 6; i++) { float f = float(i); d += lire(vP - vec2(.2, -.085) * f, 1.2 + f * .45) * (.26 - f * .03); } float a = 1. - (1. - .8 * c * c) * (1. - .42 * min(d, 1.)); gl_FragColor = vec4(.02, .018, .016, a); }` })));
  sol.position.y = 0.004; sol.renderOrder = -1; scene.add(sol);

  // ---- la salle : un garage clair, béton ciré, murs peints, réglettes de néons, porte roulante, établi, pneus et outils sur les côtés. Huit appels de dessin, aucune lampe :
  // les couleurs sont calculées dans le shader (déjà prêtes pour l'écran). Le sol reflète, flou, la salle et la voiture vues en miroir.
  const salle = new THREE.Scene(), piliers = [], cotes = [], ZM = 7, HP = 3.7, uLin = { value: 0 }, uRefl = { value: null }, uRes = { value: new THREE.Vector2(1, 1) }, uFort = { value: 0.3 };
  { let bouts = []; const forme = (b, c, w = 0) => { b = b.index ? b.toNonIndexed() : b; for (const n of Object.keys(b.attributes)) if (n !== 'position' && n !== 'normal') b.deleteAttribute(n); const k = [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, w], n = b.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(k, i * 4); b.setAttribute('teinte', new THREE.BufferAttribute(a, 4)); bouts.push(b); return b; };
    const pave = (x0, x1, y0, y1, z0, z1, c, w = 0) => forme(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c, w);
    const fondre = () => { const g = garder(mergeGeometries(bouts)); for (const b of bouts) b.dispose(); bouts = []; return g; };
    const MUR = 0xefede8, BETON = 0xcfcbc3, PLAF = 0xd2d0cb, PLINTHE = 0x77746f, LED = 0xfffdf4, ACIER = 0x5a6167, PNEU = 0x232325, ROUGE = 0xa8301f, Z = -ZM;
    // le pilier en béton, posé deux fois de chaque côté
    pave(-0.42, 0.42, 0, HP, Z, Z + 0.6, BETON); pave(-0.44, 0.44, 0, 0.09, Z + 0.6, Z + 0.62, PLINTHE); const gP = fondre();
    // mur du fond, plinthe, plafond, poutres, bandes de lumière
    pave(-40, 40, 0, HP + 0.2, Z - 0.4, Z, MUR); pave(-40, 40, 0, 0.09, Z, Z + 0.02, PLINTHE);
    pave(-40, 40, HP, HP + 0.3, Z - 0.4, 45, PLAF); for (const z of [Z + 0.6, -1.2, 4.6]) pave(-40, 40, HP - 0.42, HP, z, z + 0.36, PLAF);
    for (const x of [-9.8, -5.6, -1.6, 1.6, 5.6, 9.8]) { pave(x - 0.09, x + 0.09, HP - 0.12, HP, Z + 1, 30, 0xe4e4e1, 1); pave(x - 0.05, x + 0.05, HP - 0.15, HP - 0.12, Z + 1, 30, LED); } // réglettes de néons
    // la porte roulante (rideau métallique) derrière la voiture : coulisses, caisson en haut, lame basse
    pave(-3.1, 3.1, 0.06, 3.05, Z, Z + 0.07, 0xe6e7e5, 2); pave(-3.1, 3.1, 0, 0.06, Z, Z + 0.09, 0xa9acad, 1);
    for (const s of [-1, 1]) pave(s * 3.1 - 0.09, s * 3.1 + 0.09, 0, 3.1, Z, Z + 0.14, 0xc2c5c6, 1);
    pave(-3.3, 3.3, 3.05, 3.5, Z, Z + 0.45, 0xdadcdc, 1);
    const g = fondre();
    // ---- côté droit : pneus empilés, bidons, établi, panneau à outils, néon, cric. x = 0 : juste au bord du mot, vers l'extérieur
    const pneu = (x, y, z, debout, ry = 0) => { const t = new THREE.TorusGeometry(0.255, 0.1, 8, 18), j = new THREE.CylinderGeometry(0.19, 0.19, 0.17, 14); if (!debout) { t.rotateX(Math.PI / 2); } else j.rotateX(Math.PI / 2); for (const q of [t, j]) q.rotateY(ry).translate(x, y, z); forme(t, PNEU, 1); forme(j, 0x55585b, 1); };
    const bidon = (x, z, c, ry) => { forme(new THREE.BoxGeometry(0.17, 0.44, 0.34).rotateY(ry).translate(x, 0.22, z), c, 1); forme(new THREE.BoxGeometry(0.05, 0.06, 0.16).rotateY(ry).translate(x, 0.47, z), c, 1); };
    for (let i = 0; i < 4; i++) pneu(0.42, 0.1 + i * 0.205, Z + 0.8, false, i * 0.7);
    bidon(1.02, Z + 1.25, ROUGE, 0.3); bidon(1.27, Z + 1.18, 0x3d5a3c, -0.15);
    pave(1.0, 3.0, 0.88, 0.93, Z + 0.05, Z + 0.78, 0x9a7a55, 1); for (const [x, z] of [[1.04, Z + 0.1], [2.96, Z + 0.1], [1.04, Z + 0.72], [2.96, Z + 0.72]]) pave(x - 0.025, x + 0.025, 0, 0.88, z - 0.025, z + 0.025, ACIER, 1);
    pave(1.02, 2.98, 0.16, 0.2, Z + 0.08, Z + 0.75, ACIER, 1); pave(2.3, 2.94, 0.24, 0.86, Z + 0.1, Z + 0.72, 0x6a7177, 1); for (const y of [0.45, 0.65]) pave(2.3, 2.94, y - 0.008, y + 0.008, Z + 0.72, Z + 0.725, 0x3b4045, 1);
    pave(1.05, 2.95, 1.1, 1.95, Z, Z + 0.03, 0xcdbb97, 1);
    for (const [x, y, w, h, c] of [[1.25, 1.55, 0.04, 0.32, 0x2e3135], [1.36, 1.58, 0.04, 0.26, 0x2e3135], [1.46, 1.6, 0.035, 0.22, 0x2e3135], [1.75, 1.5, 0.05, 0.36, 0x6b4a2f], [1.75, 1.7, 0.2, 0.06, 0x2e3135], [2.1, 1.45, 0.03, 0.2, ROUGE], [2.18, 1.45, 0.03, 0.2, 0xd5a21a], [2.26, 1.45, 0.03, 0.2, ROUGE], [2.6, 1.55, 0.34, 0.24, 0x3a3f44], [2.6, 1.78, 0.04, 0.12, 0x3a3f44]])
      pave(x - w / 2, x + w / 2, y - h / 2, y + h / 2, Z + 0.03, Z + 0.06, c, 1);
    pave(1.0, 3.0, 2.25, 2.31, Z, Z + 0.12, 0xe4e4e1, 1); pave(1.04, 2.96, 2.21, 2.25, Z + 0.03, Z + 0.09, LED);
    pave(0.62, 0.86, 0.04, 0.16, Z + 1.75, Z + 2.35, ROUGE, 1); pave(0.66, 0.82, 0.16, 0.22, Z + 2.2, Z + 2.3, 0x2e3135, 1); forme(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 6).rotateX(0.9).translate(0.74, 0.45, Z + 1.55), ACIER, 1); // cric rouleur
    for (const [x, z] of [[0.62, Z + 1.8], [0.86, Z + 1.8], [0.62, Z + 2.3], [0.86, Z + 2.3]]) pave(x - 0.02, x + 0.02, 0, 0.05, z - 0.03, z + 0.03, 0x2e3135, 1);
    const gD = fondre();
    // ---- côté gauche : servante à tiroirs, étagère avec cartons et bidons d'huile, pneu debout, néon
    pave(0.1, 0.8, 0.1, 1.02, Z + 0.1, Z + 0.62, 0x8e3b30, 1); pave(0.08, 0.82, 1.02, 1.06, Z + 0.08, Z + 0.64, 0x2e3135, 1); pave(0.12, 0.78, 1.06, 1.38, Z + 0.12, Z + 0.6, 0x8e3b30, 1);
    for (const y of [0.3, 0.48, 0.64, 0.8, 0.94, 1.2, 1.3]) pave(0.13, 0.77, y - 0.006, y + 0.006, Z + 0.62, Z + 0.63, 0x5a2018, 1); pave(0.2, 0.7, 0.88, 0.9, Z + 0.63, Z + 0.66, 0xc9ccce, 1);
    for (const [x, z] of [[0.16, Z + 0.16], [0.74, Z + 0.16], [0.16, Z + 0.56], [0.74, Z + 0.56]]) pave(x - 0.04, x + 0.04, 0, 0.1, z - 0.04, z + 0.04, 0x2e3135, 1);
    pneu(1.02, 0.355, Z + 0.95, true, 0.5);
    for (const x of [1.25, 2.75]) for (const z of [Z + 0.06, Z + 0.54]) pave(x - 0.02, x + 0.02, 0, 2.3, z - 0.02, z + 0.02, 0x7a8085, 1);
    for (const y of [0.3, 0.95, 1.6, 2.25]) pave(1.23, 2.77, y - 0.02, y + 0.02, Z + 0.04, Z + 0.56, 0x7a8085, 1);
    for (const [x0, x1, y, h, c] of [[1.32, 1.8, 0.32, 0.36, 0xb08d5f], [1.85, 2.2, 0.32, 0.28, 0xa7834f], [2.3, 2.7, 0.32, 0.4, 0xb08d5f], [1.32, 1.7, 0.97, 0.3, 0xa7834f], [2.25, 2.7, 0.97, 0.34, 0xb08d5f], [1.4, 1.9, 1.62, 0.26, 0xb08d5f]]) pave(x0, x1, y, y + h, Z + 0.1, Z + 0.5, c, 1);
    for (let i = 0; i < 5; i++) forme(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10).translate(1.82 + i * 0.09, 1.07, Z + 0.3), i % 2 ? 0x2f5d8a : 0xd5a21a, 1);
    bidon(1.5, Z + 0.85, ROUGE, -0.2);
    pave(1.15, 2.85, 2.55, 2.61, Z, Z + 0.12, 0xe4e4e1, 1); pave(1.19, 2.81, 2.51, 2.55, Z + 0.03, Z + 0.09, LED);
    const gG = fondre();
    const m = garder(new THREE.ShaderMaterial({ uniforms: { uLin }, extensions: { derivatives: true },
      vertexShader: `attribute vec4 teinte; varying vec3 vC, vN, vW; varying float vK; void main() { vC = teinte.rgb; vK = teinte.a; vN = normal; vW = position; vec4 w = modelMatrix * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uLin; varying vec3 vC, vN, vW; varying float vK;
        void main() { vec3 n = normalize(vN); float y = vW.y, f = 1., led = step(2.9, vC.r + vC.g + vC.b);
          if (vK > .5) { f = (.66 + .36 * max(dot(n, normalize(vec3(.25, .9, .45))), 0.)) * (1. - .28 * exp(-y * 5.) * step(n.y, .5));
            if (vK > 1.5) { float w = fwidth(y), r = abs(fract(y / .16) - .5); f = (.96 + .04 * smoothstep(.4, .5, r) - .06 * (1. - smoothstep(0., .06, r))) * mix(1., .97, step(.06, w)) * mix(.93, 1.03, smoothstep(0., 3., y)); } }
          else { if (n.y < -.5) f = .9; else if (n.y > .5) f = 1.; else if (abs(n.x) > .5) f = .8 - .06 * smoothstep(0., 3., -vW.z - ${ZM - 0.6}); else f = 1.;
          if (n.y < .5 && n.y > -.5) { f *= mix(.9, 1.04, smoothstep(.2, ${HP - 0.4}, y)) * (1. - .2 * exp(-y * 4.)) * (1. - .1 * smoothstep(${HP - 0.9}, ${HP}, y) * smoothstep(-.5, .5, n.z));
            if (vW.z < ${-ZM + 0.03}) { float u = vW.x / 2.6, w = fwidth(u); f *= 1. - .07 * (1. - smoothstep(0., w * 1.5, abs(fract(u + .5) - .5))); } } }
          vec2 q = vec2(vW.x, vW.z + 1.); float pres = exp(-dot(q, q) * .035); f *= .17 + .34 * pres * (n.y < -.5 ? .5 : 1.); // garage sombre : la lumiere reste autour de la voiture
          vec3 c = vC * f; if (vK < 2.5 && n.z > .5) c += vC * vec3(.62, .13, .05) * exp(-vW.x * vW.x * .045 - (y - 1.1) * (y - 1.1) * .32); // halo du nom sur le mur
          c = mix(c, vec3(1.), led); gl_FragColor = vec4(uLin > .5 ? pow(c, vec3(2.2)) * (1. + led * 1.6) : c, 1.); }` }));
    salle.add(new THREE.Mesh(g, m)); for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(gP, m); o.position.x = (i < 2 ? -1 : 1) * (7.8 + (i % 2) * 7.8); piliers.push(o); salle.add(o); }
    for (const [s, gk] of [[-1, gG], [1, gD]]) { const o = new THREE.Mesh(gk, m); o.scale.x = s; o.position.x = s * 6; cotes.push(o); salle.add(o); } }
  const solB = new THREE.Mesh(garder(new THREE.PlaneGeometry(80, 60).rotateX(-Math.PI / 2).translate(0, 0, 23 - ZM)), garder(new THREE.ShaderMaterial({ uniforms: { uRefl, uRes, uFort }, extensions: { derivatives: true },
    vertexShader: 'varying vec2 vP, vQ; void main() { vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.); vQ = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uRefl; uniform vec2 uRes; uniform float uFort; varying vec2 vP, vQ;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      float joint(float v, float pas) { float d = abs(fract(v / pas + .5) - .5) * pas, w = fwidth(v); return 1. - smoothstep(.004, .004 + w * 1.5, d); }
      void main() { float n = bruit(vP * .45) * .5 + bruit(vP * 1.7 + 7.) * .3 + bruit(vP * 6.) * .2;
        vec3 c = vec3(.74, .73, .705) * (.95 + .09 * n) * (1.03 - .1 * smoothstep(-2., 16., vP.y)) * (1. - .08 * exp(-(vP.y + ${ZM}.) * 3.));
        c *= 1. - .1 * max(joint(vP.y + 1., 5.), joint(vP.x + 2.5, 5.));
        vec2 e = fwidth(vQ); float bx = abs(abs(vQ.x) - 2.65), bande = (1. - smoothstep(.06, .06 + e.x * 1.5, bx)) * (1. - smoothstep(4., 4. + e.y * 1.5, abs(vQ.y - .2)));
        c = mix(c, vec3(.93, .92, .885) * (.96 + .05 * n), bande * (.9 - .25 * step(.6, bruit(vQ * 9.))));
        vec3 r = pow(clamp(texture2D(uRefl, gl_FragCoord.xy / uRes).rgb, 0., 1.), vec3(1. / 2.2));
        float pres = exp(-dot(vQ, vQ) * .045); c *= .13 + .36 * pres; float k = uFort * (.85 + .15 * n) * 1.25; gl_FragColor = vec4(mix(c, r, k), 1.); }` })));
  salle.add(solB);
  const mFlouC = garder(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: mFlou.vertexShader, depthTest: false, depthWrite: false,
    fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main() { vec3 s = vec3(0.); float p = 0.; for (int i = -6; i <= 6; i++) { float w = exp(-float(i * i) / 14.); s += texture2D(t, vUv + d * float(i)).rgb * w; p += w; } gl_FragColor = vec4(s / p, 1.); }' }));
  const volume = creerMotVolume({ THREE, scene });
  let rS = null, rR = null, rB = null; const QR = qualite > 0 ? 0.5 : 0.34;
  function peindreSalle() {
    // 1. la salle et la voiture en miroir sous le sol, petite image floutée
    uLin.value = 1; solB.visible = false; sol.visible = false; const ky = salle.scale.y; salle.scale.y = -ky; scene.scale.y = -1; renderer.setClearColor(0x000000, 1); renderer.setRenderTarget(rR); renderer.render(salle, camera); renderer.autoClear = false; renderer.render(scene, camera); renderer.autoClear = true;
    salle.scale.y = ky; scene.scale.y = 1; uLin.value = 0; solB.visible = true; sol.visible = true; salle.updateMatrixWorld(); scene.updateMatrixWorld();
    plein.material = mFlouC; for (const [s, d, x, y] of [[rR, rB, 1.3, 0], [rB, rR, 0, 2.6]]) { mFlouC.uniforms.t.value = s.texture; mFlouC.uniforms.d.value.set(x / s.width, y / s.height); renderer.setRenderTarget(d); renderer.render(sF, cO); } plein.material = mFlou;
    // 2. la salle, nette
    uRefl.value = rR.texture; uRes.value.set(larg, haut); renderer.setRenderTarget(rS); renderer.render(salle, camera); }

  // ---- fond : dessiné dans un canevas à la taille de l'écran, sous l'image de la voiture. Il garde ses couleurs exactes (pas de courbe de lumière).
  const cvF = document.createElement('canvas'), tF = garder(new THREE.CanvasTexture(cvF)); tF.generateMipmaps = false; tF.minFilter = THREE.LinearFilter; tF.premultiplyAlpha = true; let dessin = null, aRefaire = true, apparait = 1;
  const mCopie = garder(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, uFond: { value: tF }, uSalle: { value: null }, uMot: { value: 1 }, uUni: { value: 0 }, uBlanc: { value: 1 } }, vertexShader: mFlou.vertexShader, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t, uFond, uSalle; uniform float uMot, uUni, uBlanc; varying vec2 vUv; void main() { vec4 c = texture2D(t, vUv), m = texture2D(uFond, vUv) * uMot; float a = clamp(c.a, 0., 1.); vec3 f = mix(texture2D(uSalle, vUv).rgb * (1. - m.a) + m.rgb, vec3(uBlanc), uUni); gl_FragColor = vec4(c.rgb / max(a, .001), 1.); ${SORTIE} gl_FragColor = vec4(mix(f, gl_FragColor.rgb, a), 1.); }` }));

  // ---- voitures, mouvement
  const cache = new Map(), REPOS = 0.95; let act = null, sortie = null, teinte = null, x = 0, vx = 0, cap = REPOS, capV = 0, oisif = 0, tSortie = 0, sensS = 1, pose = false, larg = 0, haut = 0, dort = false;
  const C = { x: 0.5, sol: 0.8, largeur: 0.5, haut: 0.55 }, B = { ...C };
  const teinteDe = (c) => { if (c == null) return null; const p = PEINTURES.find(q => q.id === c); if (p) return p; const h = coul.set(c).getHex(); return PEINTURES.find(q => q.couleur === h) || { couleur: h, metalness: 0.2, roughness: 0.36, clearcoat: 1 }; };
  function appliquer(e) { for (const p of e.peints) { const m = p.m; if (!teinte) { if (p.recol) p.recol.uOn.value = 0; else { m.color.copy(p.base); if (m.map !== p.map) { m.map = p.map; m.needsUpdate = true; } } m.metalness = p.metalness; m.roughness = p.roughness; continue; }
      if (p.recol) { p.recol.uVers.value.set(teinte.couleur); p.recol.uOn.value = 1; m.metalness = teinte.metalness * 0.5; } else { m.color.set(teinte.couleur); if (m.map) { m.map = null; m.needsUpdate = true; } m.metalness = teinte.metalness; } m.roughness = teinte.roughness; m.clearcoat = teinte.clearcoat; } }
  function montrer(id, sens = 1, couleur) {
    if (couleur !== undefined) teinte = teinteDe(couleur); if (act && act.id === id) { if (couleur !== undefined) appliquer(act); return true; } let e = cache.get(id); if (!e) { e = preparer(id); if (!e) return false; cache.set(id, e); } appliquer(e);
    if (sortie && sortie !== e) scene.remove(sortie.g); const vif = sens && act && !calme.matches; sortie = null; if (act) { if (vif) { sortie = act; tSortie = 0; sensS = Math.sign(sens); sortie.x0 = x; } else scene.remove(act.g); }
    act = e; scene.add(e.g); e.g.visible = true; x = vif ? 8.5 * Math.sign(sens) : 0; vx = vif ? -9 * Math.sign(sens) : 0; cap = REPOS + (vif ? 0.4 * Math.sign(sens) : 0); capV = 0; oisif = 0; uS.uOmbre.value = e.ombre.texture; uS.uDim.value.set(e.T.x / 2, e.T.z / 2); return true;
  }
  function maj(dt) {
    if (dort) return; dt = Math.min(dt, 0.05); oisif += dt; apparait = Math.min(1, apparait + dt / 0.28); mCopie.uniforms.uMot.value = volume.mot ? 0 : calme.matches ? 1 : apparait * apparait * (3 - 2 * apparait); volume.monter(calme.matches ? 1 : 1 - (1 - apparait) ** 3);
    const f = 9.5, n = 4, h = dt / n; for (let i = 0; i < n; i++) { vx += (-x * f * f - vx * 2 * 0.86 * f) * h; x += vx * h; } // ressort presque critique : vif, un léger dépassement
    if (oisif > 4 && !calme.matches && Math.abs(capV) < 0.35) capV += (0.1 - capV) * Math.min(1, dt * 0.8); else capV *= Math.exp(-dt * 2.6); cap += capV * dt; if (Math.abs(x) > 0.02) cap += (REPOS - cap) * Math.min(1, dt * 7);
    if (act) { const g = act.g; g.position.x = x; g.rotation.y = cap; for (const r of act.roues) { r.rotation.x = x * 1.6 * Math.sign(Math.sin(cap) || 1); if (r.userData.roue.av) r.rotation.y = 0.16; } }
    if (sortie) { tSortie += dt; const p = Math.min(1, tSortie / 0.26); sortie.g.position.x = sortie.x0 - sensS * 11 * p * p; sortie.g.rotation.y += -sensS * dt * 1.4; if (p >= 1) { scene.remove(sortie.g); sortie = null; } }
    uS.uVoit.value.set(x, 0, Math.sin(cap), Math.cos(cap)); const k = pose && !calme.matches ? Math.min(1, dt * 7) : 1; for (const q in B) B[q] += (C[q] - B[q]) * k; pose = true;
  }
  // ---- cadrage : le décalage se fait par la projection, sans tordre les verticales
  const T0 = new THREE.Vector3(1.8, 1.45, 4.4); let vis = 0;
  function placer(a) { const T = act ? act.T : T0, t = Math.tan(FOV * Math.PI / 360), hv = (act && act.g.userData.haut) || T.y, v = Math.max(Math.max(4.6, T.z * 0.84 + T.x * 0.5) / B.largeur, (hv + 0.12) * a / B.haut); vis = vis && sortie ? vis + (v - vis) * 0.16 : vis ? vis + (v - vis) * 0.22 : v; const D = vis / (2 * t * a);
    camera.aspect = a; camera.position.set(0, YEUX, D); camera.updateProjectionMatrix(); const e = camera.projectionMatrix.elements; e[8] = -(2 * B.x - 1); e[9] = -YEUX / (D * t) - (1 - 2 * B.sol); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
    // le pied du mur du fond se pose juste sous le grand mot (il finit à 6 % de l'écran au-dessus du sol de la voiture)
    const q = 1 - 2 * Math.min(B.sol - 0.02, motB ? motB.b + 0.004 : B.sol - 0.052) + e[9]; if (q < -1e-4) salle.position.z = ZM - Math.min(14, Math.max(3.6, -YEUX * e[5] / q - D));
    // les piliers encadrent le mot, sans passer derrière lui
    const Dm = D + ZM - salle.position.z; salle.scale.y = motB ? Math.min(2.6, Math.max(1, (YEUX + (1 - 2 * (motB.h - 0.035) + e[9]) * Dm / e[5]) / (HP - 0.5))) : 1; // le plafond et sa poutre restent au-dessus du mot
    if (motB && volume.mot) { const z = Math.max(-(Math.hypot(T.z, T.x) / 2 + 0.25), salle.position.z - ZM + 0.5), Dz = D - z, X = (f) => ((2 * f - 1) + e[8]) * Dz / e[0]; volume.placer(X(motB.g), X(motB.d), Math.max(0.6, YEUX + (1 - 2 * motB.h + e[9]) * Dz / e[5]), z); }
    for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, fx = motB ? (s < 0 ? motB.g - 0.012 : motB.d + 0.012) : 0.5 + s * 0.45, xv = ((2 * fx - 1) + e[8]) * Dm / e[0]; const bord = Math.max(2.4, s * xv); if (i % 2) cotes[i >> 1].position.x = s * bord; piliers[i].position.x = s * (bord + 3.5 + (i % 2) * 7.8); } }
  const tz = new THREE.Vector2(), file = []; let ms = null, mv = null, attenteV = 0;
  const surEcran = (texture, uni) => { plein.material = mCopie; mCopie.uniforms.t.value = texture; mCopie.uniforms.uUni.value = uni; renderer.setRenderTarget(null); renderer.render(sF, cO); plein.material = mFlou; };
  // vignettes du menu : chaque voiture est rendue une fois dans un coin du canevas, copiée, puis l'image normale la recouvre dans la même trame
  function photo() { if (!file.length || ++attenteV % 4) return; const { id, cv } = file.shift(); let e = cache.get(id); if (!e) { e = preparer(id); if (!e) return; cache.set(id, e); } if (!mv) mv = garder(new THREE.WebGLRenderTarget(cv.width, cv.height, { type: THREE.HalfFloatType, samples: 4 }));
    const tnt = teinte, dedans = e.g.parent === scene, r = e.g.rotation.y, px = e.g.position.x, vu = act && act.g.visible, vs = sortie && sortie.g.visible, o0 = uS.uOmbre.value, d0 = uS.uDim.value.clone(), v0 = uS.uVoit.value.clone(); teinte = null; appliquer(e); const vm = volume.G.visible; volume.G.visible = false; if (act) act.g.visible = false; if (sortie) sortie.g.visible = false; if (!dedans) scene.add(e.g); e.g.visible = true; e.g.position.x = 0; e.g.rotation.y = REPOS;
    uS.uOmbre.value = e.ombre.texture; uS.uDim.value.set(e.T.x / 2, e.T.z / 2); uS.uVoit.value.set(0, 0, Math.sin(REPOS), Math.cos(REPOS)); const c = new THREE.PerspectiveCamera(12, cv.width / cv.height, 1, 90), H = e.g.userData.haut || e.T.y, l = Math.max((e.T.z * 0.84 + e.T.x * 0.5) * 1.32, H * 1.3 * c.aspect), d = l / (2 * Math.tan(6 * Math.PI / 180) * c.aspect); c.position.set(0, 1.05, d); c.lookAt(0, 1.05, 0); c.setViewOffset(100, 100, 0, (1.05 - H * 0.5) / (l / c.aspect) * 100, 100, 100); scene.updateMatrixWorld();
    renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(mv); renderer.render(scene, c); const p = renderer.getPixelRatio(), s = renderer.domElement; // fond transparent : la vignette est posée une fois sur blanc, une fois sur noir ; l'écart donne la transparence de chaque point
    const lire = (b) => { mCopie.uniforms.uBlanc.value = b; renderer.setViewport(0, 0, cv.width / p, cv.height / p); surEcran(mv.texture, 1); renderer.setViewport(0, 0, s.width / p, s.height / p); const q = cv.getContext('2d', { willReadFrequently: true }); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(s, 0, s.height - cv.height, cv.width, cv.height, 0, 0, cv.width, cv.height); return q.getImageData(0, 0, cv.width, cv.height); };
    const imB = lire(1), imN = lire(0), pb = imB.data, pn = imN.data; mCopie.uniforms.uBlanc.value = 1; for (let i = 0; i < pb.length; i += 4) { const a = Math.max(0, Math.min(255, 255 - (pb[i] - pn[i] + pb[i + 1] - pn[i + 1] + pb[i + 2] - pn[i + 2]) / 3)); pb[i + 3] = a; if (a > 0) { const k = 255 / a; pb[i] = Math.min(255, pn[i] * k); pb[i + 1] = Math.min(255, pn[i + 1] * k); pb[i + 2] = Math.min(255, pn[i + 2] * k); } }
    cv.getContext('2d').putImageData(imB, 0, 0); cv.style.mixBlendMode = 'normal'; cv.classList.add('la');
    e.g.position.x = px; e.g.rotation.y = r; if (!dedans) scene.remove(e.g); volume.G.visible = vm; if (act) act.g.visible = vu; if (sortie) sortie.g.visible = vs; uS.uOmbre.value = o0; uS.uDim.value.copy(d0); uS.uVoit.value.copy(v0); teinte = tnt; if (act) appliquer(act); if (sortie) appliquer(sortie); }
  // où le mot est dessiné, en fraction de l'écran : { g, d, h, b } (gauche, droite, haut, bas) ; null s'il n'y a pas de mot
  const cvM = document.createElement('canvas'); cvM.width = 160; cvM.height = 90; let motB = null, motJ = null;
  function boiteMot() { const g = cvM.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 160, 90); g.drawImage(cvF, 0, 0, 160, 90); const d = g.getImageData(0, 0, 160, 90).data; let x0 = 160, x1 = -1, y1 = -1;
    let y0 = 90; for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) if (d[(y * 160 + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > y1) y1 = y; if (y < y0) y0 = y; } return x1 < 0 ? null : { g: x0 / 160, d: (x1 + 1) / 160, b: (y1 + 1) / 90, h: y0 / 90 }; }
  function rendre() {
    if (!act || dort) return; const e0 = renderer.toneMappingExposure, t0 = renderer.toneMapping, o0 = renderer.shadowMap.autoUpdate, c0 = renderer.autoClear, cib0 = renderer.getRenderTarget(), cc = renderer.getClearColor(coul).getHex(), ca = renderer.getClearAlpha(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.autoUpdate = false; renderer.autoClear = true;
    renderer.getDrawingBufferSize(tz); if (tz.x !== larg || tz.y !== haut) { larg = tz.x; haut = tz.y; aRefaire = true; if (ms) ms.dispose(); ms = new THREE.WebGLRenderTarget(larg, haut, { type: THREE.HalfFloatType, samples: 4 }); for (const r of [rS, rR, rB]) if (r) r.dispose(); rS = new THREE.WebGLRenderTarget(larg, haut, { samples: qualite > 0 ? 4 : 2, depthBuffer: true }); const lr = Math.max(2, larg * QR | 0), hr = Math.max(2, haut * QR | 0); rR = new THREE.WebGLRenderTarget(lr, hr, { type: THREE.HalfFloatType }); rB = new THREE.WebGLRenderTarget(lr, hr, { type: THREE.HalfFloatType, depthBuffer: false }); mCopie.uniforms.uSalle.value = rS.texture; }
    if (aRefaire) { aRefaire = false; if (cvF.width !== larg || cvF.height !== haut) { cvF.width = larg; cvF.height = haut; tF.dispose(); } const g = cvF.getContext('2d'); g.clearRect(0, 0, larg, haut); if (dessin) dessin(g, larg, haut, larg / innerWidth); tF.needsUpdate = true; motB = motJ || boiteMot(); }
    photo(); placer(larg / haut); peindreSalle(); scene.updateMatrixWorld(); renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(ms); renderer.render(scene, camera); surEcran(ms.texture, 0);
    renderer.setRenderTarget(cib0); renderer.setClearColor(cc, ca); renderer.toneMappingExposure = e0; renderer.toneMapping = t0; renderer.shadowMap.autoUpdate = o0; renderer.autoClear = c0;
  }
  function liberer() { for (const e of cache.values()) { scene.remove(e.g); e.ombre.dispose(); for (const m of e.mats) m.dispose(); } cache.clear(); act = sortie = null; volume.liberer(); if (ms) ms.dispose(); for (const r of [rS, rR, rB]) if (r) r.dispose(); salle.clear(); for (const o of aLiberer) o.dispose(); aLiberer.length = 0; scene.clear(); }
  return { vignette(id, cv) { file.push({ id, cv }); }, montrer, peindre(c) { teinte = teinteDe(c); if (act) appliquer(act); }, peignable: (id) => { if (!MODELS[id] || LIVREE.test(id)) return false; let e = cache.get(id); if (!e) { e = preparer(id); cache.set(id, e); } return e.peints.length > 0; },
    tourner(d) { oisif = 0; capV = capV * 0.55 + d * 0.0065 * 60 * 0.45; cap += d * 0.0065 * 0.55; }, cadrer(o = {}) { Object.assign(C, o); }, mot(t, boite) { volume.ecrire(t); motJ = boite; }, fond(f, vif = true) { dessin = f; aRefaire = true; if (vif) apparait = 0; }, dormir(on) { dort = !!on; }, maj, rendre, liberer, get voiture() { return act && act.id; }, scene, salle, camera };
}
