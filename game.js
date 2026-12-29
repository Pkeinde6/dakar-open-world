// Dakar Open World — moteur du jeu (Three.js)
import { versionDesert, preparerDesert } from './desert.js?v=2';
import { chargerLivrees } from './livrees.js?v=2';
import { RALLYE, creerRallye, creerArche } from './rallye.js?v=15';
import { BOLIDES, creerBolides } from './bolides.js?v=4';
import { creerFauneMer } from './faune-mer.js?v=2';
import { creerPirogues } from './pirogues.js?v=1';
import { creerEau, creerGouttes } from './eau.js?v=1';
import { peindreCar, propulseurs, HAUTS, reposer } from './peinture-car.js?v=7';
import { peindreVoitures, brancherGarage } from './peinture-voitures.js?v=5';
import { relief, grilleSol, decouper, redresser } from './relief.js?v=9'; // avant les materiaux
import { creerMoteur } from './moteur.js?v=6';
import { creerOmbres } from './ombre-contact.js?v=1';
import { bordPiste, aideCap, ADHERENCE } from './tenue.js?v=1';
import { creerPanache } from './panache.js?v=28';
import { creerArbres } from './arbres.js?v=12';
import { creerPlage, surPlage, devantPlage } from './plage.js?v=27';
import { STYLE, facades, habillerImmeuble } from './maisons.js?v=18';
import { hasard, planifier, batir } from './volumes.js?v=1';
import { matiere, porteeDetails, carte as carteDeco } from './facade-details.js?v=1';
const VOLUME = new URLSearchParams(location.search).get('volume') === '1'; if (VOLUME) modeVolume(carteDeco); const SOL_FIN = VOLUME && new URLSearchParams(location.search).get('sol') !== '0'; // sol detaille : fissures, dalles, bordures // volume des maisons, a l'essai
import { vitrines, vitrinesNuit, nuitVitrine, poserBoutiques, modeVolume } from './boutiques.js?v=5';
import { creerEtalages } from './etalages.js?v=1';
import * as stationsSN from './stations.js?v=2';
import { creerMosquees } from './mosquees.js?v=4';
import { creerMonuments, sansEglises, LIEUX_CELEBRES, statue, LANTERNE, cheminPhare, escalier } from './monuments.js?v=4';
import { creerBRT, tracer as tracerBRT } from './brt.js?v=2';
import { creerDrapeaux } from './drapeaux.js?v=4';
import { creerUsure } from './usure.js?v=30';
import { creerJardins } from './jardins.js?v=4';
import { creerKit } from './kit.js?v=9';
import { preparer as preparerQuartiers, quartier, genre, NIVEAUX as VIE, TEINTES } from './quartiers.js?v=2';
import { creerDepart } from './depart.js?v=4';
import { creerVitesse } from './vitesse.js?v=18';
import { creerOrnieres } from './ornieres.js?v=1';
import { cielPluie } from './ciel-nuit.js?v=3';
import { chargerVoituresBlender } from './voitures-blender.js?v=2';
import { creerSupermarches, LIEUX as SUPERS } from './supermarches.js?v=4';
import { nid, etatRue } from './nids.js?v=6';
import { creerPause } from './menus.js?v=8';
import { creerBoutique } from './boutique.js?v=2';
import { creerMissions } from './missions.js?v=1';
import { creerConduite, creerMesure, creerAccueil, creerCarteDoigt, reglages } from './mobile.js?v=2';
import { creerEnLigne, MOTS } from './enligne.js?v=1';
import { creerFutur } from './futur.js?v=19';
import { creerCite } from './cite.js?v=10';
import { creerRue } from './rue.js?v=1';
import { creerReflets, matiereHalo, UREF } from './reflets.js?v=12';
import { creerPluie } from './pluie.js?v=4';
import { cielDore, cielEtoile, cielJour, tirerCrepuscule } from './ciel-dore.js?v=9';
import { cielHarmattan, cielOrage, creerClimat } from './climat.js?v=1';
import { creerAir } from './air.js?v=11';
import { nitroDe } from './nitro-couleurs.js?v=9';
import { froisser, reparer } from './degats.js?v=2';
import { creerNitro, creerNitroAutres } from './nitro.js?v=32';
import { creerCameras, VUES } from './cameras.js?v=7';
import { creerGarees } from './garees.js?v=2';
import { PARKINGS } from './parkings.js';
import { STADES, poserStade, poserTerrain, nuit as nuitStade } from './terrains.js?v=6';
import { creerCote, habillerMer, habillerRivage } from './cote.js?v=3';
import { creerOiseaux } from './oiseaux.js?v=1';
import { creerCulture, MELANGE, LARGEUR, passerelle } from './culture.js?v=13';
import { creuser, percer, creerTunnel, colsTunnel, couvert, dansTunnel } from './tunnel.js?v=5';
import { creerGarage, PEINTURES, corrigerModele, peindreVoiture } from './garage.js?v=16';
import { creerPhares } from './phares.js?v=4';
import { separerRoues, rouler, poserRoues, suspendre, secouer as coupCaisse, choquer, deriver, masse, tirer, conduireVers } from './conduite.js?v=7';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const $ = id => document.getElementById(id);
import { creerChargement, creerHUD } from './interface.js?v=44';
const ouverture = creerChargement();
// images et modeles encore en route : le jeu ne s'ouvre et une course ne part que quand tout est arrive
let enRoute = false; THREE.DefaultLoadingManager.onStart = () => { enRoute = true; }; THREE.DefaultLoadingManager.onLoad = () => { enRoute = false; };
const toutCharge = async (max = 15000) => { const t0 = performance.now(); await Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 4000))]); for (let calme = 0; calme < 3 && performance.now() - t0 < max;) { calme = enRoute ? 0 : calme + 1; await new Promise(r => setTimeout(r, 60)); } return !enRoute; };
const D = window.MAP_DATA;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// ---------------- Projection ----------------
const [LAT0, LON0] = D.origin;
const KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KZ = 110540;
const ll = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ];
const CITIES = { 1: { name: 'Dakar', p: ll(14.6687, -17.4325) }, 2: { name: 'Diourbel', p: ll(14.6555, -16.2316) }, 3: { name: 'Touba', p: ll(14.8611, -15.8757) } };

// ---------------- Decode roads ----------------
//            mway trunk prim  sec  tert  resid uncl  living serv track link
// defaults for streets the facade survey (tools/widths.mjs) could not measure; Dakar medians are ~9 m
const WIDTH = [11,  11,   10,   9.5, 9,    8,    7.5,  5.5,   5,    4,    7];
const SIDEW = [0,   2.5,  3,    3,   2.5,  2,    2,    1,     1,    0,    0];
const SPEED = [30,  23,   16,   14,  12,   8,    8,    5,     6,    7,    14];
const DRIVABLE = t => t !== 9 || true;
const roads = [], LG = window.LARGEURS || { w: {}, n: {}, bat: {}, pts: {} }; // largeurs.js : rues des circuits elargies, facades reculees
for (const c of window.CIRCUITS || []) if (LG.pts[c.id]) c.pts = LG.pts[c.id];
D.buildings = D.buildings.filter((b, i) => { const d = LG.bat[i]; if (d) { b[2][0] += d[0]; b[2][1] += d[1]; } return d !== 0; });
for (const [di, [t, ni, ow, lanes, flat, mw, ms]] of D.roads.entries()) {
  const pts = []; let x = 0, z = 0, bx = 0, bz = 0;
  for (let i = 0; i < flat.length; i += 2) {
    const ox = bx, oz = bz; bx += flat[i]; bz += flat[i + 1]; const dn = LG.n[`${Math.round(bx * 10)},${Math.round(bz * 10)}`]; x = bx + (dn ? dn[0] : 0); z = bz + (dn ? dn[1] : 0);
    if (pts.length) { // subdivide long segments (<= 40 m)
      const [px, pz] = pts[pts.length - 1], L = Math.hypot(bx - ox, bz - oz), n = Math.ceil(L / (bx < 9000 ? 20 : 40)); // 20 m a Dakar : la rue suit le relief
      for (let k = 1; k < n; k++) pts.push([px + (x - px) * k / n, pz + (z - pz) * k / n]);
    }
    pts.push([x, z]);
  }
  if (pts.length < 2) continue;
  const w = LG.w[di] ? LG.w[di] : mw ? mw / 10 : lanes ? clamp(lanes * 3.3 + 1, 5, 18) : WIDTH[t], side = ms ? Math.min(3.5, ms / 10) : SIDEW[t];
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  roads.push({ t, name: ni >= 0 ? D.names[ni] : '', ow, w, side: LG.w[di] ? Math.max(1.5, side) : side, course: !!LG.w[di], pts, cum, len: cum[cum.length - 1] });
}

creuser(roads); // tunnel.js : profil des deux tubes, avant la grille
// spatial grid of segments
const CELL = 200;
const ckey = (gx, gz) => (gx + 4000) * 10000 + (gz + 4000);
const cellOf = v => Math.floor(v / CELL);
const segGrid = new Map();
roads.forEach((r, ri) => {
  for (let i = 0; i < r.pts.length - 1; i++) {
    const k = ckey(cellOf((r.pts[i][0] + r.pts[i + 1][0]) / 2), cellOf((r.pts[i][1] + r.pts[i + 1][1]) / 2));
    let a = segGrid.get(k); if (!a) segGrid.set(k, a = []); a.push(ri, i);
  }
});
// endpoints graph (for AI)
const endKey = (x, z) => Math.round(x / 4) * 100000 + Math.round(z / 4);
const ends = new Map();
roads.forEach((r, ri) => {
  for (const e of [0, 1]) {
    const p = e ? r.pts[r.pts.length - 1] : r.pts[0], k = endKey(p[0], p[1]);
    let a = ends.get(k); if (!a) ends.set(k, a = []); a.push([ri, e]);
  }
});

// ---------------- Ponts & rampes ----------------
// OSM bridges (tools/bridges.mjs -> bridges.js) lift their road: ~7 m per layer over a road or a railway, a little
// over a canal. The height then runs down every connected road at 8 % (the approach embankments), so each road
// gets r.y[] per vertex (0 elsewhere). Roads passing underneath share no node with the bridge: they stay down.
const DECK = 6.8, SLOPE = 0.08; // 8 %: usual for slip roads
{
  const vkey = (x, z) => Math.round(x) * 1e6 + Math.round(z); // data.js coordinates are whole metres
  const atV = new Map(), byEnds = new Map();
  roads.forEach((r, ri) => {
    r.y = r.tun ? r.tun.y : null;
    r.pts.forEach(([x, z], i) => { if (Number.isInteger(x) && Number.isInteger(z)) { const k = vkey(x, z); let a = atV.get(k); if (!a) atV.set(k, a = []); a.push(ri, i); } });
    const a = vkey(...r.pts[0]), b = vkey(...r.pts.at(-1)); byEnds.set(a + ':' + b, ri); byEnds.set(b + ':' + a, ri);
  });
  const heap = []; // max-heap of [h, ri, i]
  const push = e => { heap.push(e); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] >= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] > heap[m][0]) m = l; if (r < heap.length && heap[r][0] > heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const raise = (ri, i, h) => { const r = roads[ri]; if (!r.y) r.y = new Float32Array(r.pts.length); if (h > r.y[i] + 0.01) { r.y[i] = h; push([h, ri, i]); } };
  for (const [layer, over, x0, z0, x1, z1] of (window.BRIDGES || [])) {
    if (!over) continue; // bridges over canals stay at road level: the game draws no canal under them
    const ri = byEnds.get(vkey(x0, z0) + ':' + vkey(x1, z1)); if (ri === undefined) continue;
    const r = roads[ri], h = DECK * Math.min(layer, 2); r.bridge = h;
    r.pts.forEach((_, i) => raise(ri, i, h));
  }
  // a ramp climbs every road that meets the bridge or its ramp (slip roads, the street carrying on), at 8 %, so no
  // road ever ends against a step; roads that only cross underneath share no node and stay down
  while (heap.length) {
    const [h, ri, i] = pop(), r = roads[ri]; if (h < r.y[i] - 0.01) continue;
    for (const j of [i - 1, i + 1]) if (j >= 0 && j < r.pts.length) raise(ri, j, h - SLOPE * Math.abs(r.cum[j] - r.cum[i]));
    const [x, z] = r.pts[i]; if (Number.isInteger(x) && Number.isInteger(z)) { const o = atV.get(vkey(x, z)); for (let k = 0; k < o.length; k += 2) if (o[k] !== ri) raise(o[k], o[k + 1], h); }
  }
  // a dead-end street hanging off a ramp comes back down to the ground at its far end
  roads.forEach(r => { if (!r.y || r.bridge || r.tun) return; for (const e of [0, r.pts.length - 1]) { const [x, z] = r.pts[e];
    if (r.y[e] <= 0.05 || !Number.isInteger(x) || !Number.isInteger(z) || atV.get(vkey(x, z)).length >= 4) continue;
    if (Math.max(...r.y) <= SLOPE * r.len) r.y.forEach((v, i) => { r.y[i] = Math.min(v, SLOPE * Math.abs(r.cum[i] - r.cum[e])); });
    else (r.stub ||= []).push(e); } }); // too short to come down: a stub ending in a barrier
  roads.forEach(r => { if (r.y && !r.tun && !r.y.some(v => v > 0.05)) r.y = null; });
  // where other roads join a motorway (slip roads), so the guard rail can leave the gap
  roads.forEach((r, ri) => { if (r.t !== 0) return; r.jcum = []; r.pts.forEach(([x, z], i) => { const o = Number.isInteger(x) && Number.isInteger(z) && atV.get(vkey(x, z)); if (o && o.length > 2) r.jcum.push(r.cum[i]); }); });
}
const segLift = (r, i, t) => r.y ? r.y[i] + (r.y[i + 1] - r.y[i]) * t : 0;
// ronds-points : boucles fermees a sens unique, a peu pres rondes. Un ilot au centre : bordure peinte, sable, palmiers (construireBloc)
const RONDS = new Map(); // ckey -> [{ x, z, r, y }]
roads.forEach(r => { if (!r.ow || r.t > 6 || r.y || r.tun) return; const P = r.pts, a = P[0], b = P[P.length - 1];
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 2 || r.len < 40 || r.len > 600) return;
  let cx = 0, cz = 0; for (let i = 0; i < P.length - 1; i++) { cx += P[i][0]; cz += P[i][1]; } cx /= P.length - 1; cz /= P.length - 1;
  let dmin = 1e9, dmax = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1]; for (let f = 0; f < 1; f += 0.25) { const d = Math.hypot(ax + (bx - ax) * f - cx, az + (bz - az) * f - cz); dmin = Math.min(dmin, d); dmax = Math.max(dmax, d); } }
  const ri = dmin - r.w / 2 - 0.4; if (ri < 2.5 || dmax > dmin * 1.5) return;
  const k = ckey(cellOf(cx), cellOf(cz)); let l = RONDS.get(k); if (!l) RONDS.set(k, l = []); l.push({ x: cx, z: cz, r: ri, y: 0.16 + (10 - r.t) * 0.012 }); });
// drivable height under (x,z) for something currently at height y0: the bridge deck or ramp within reach,
// else the terrain. surfHit keeps the road segment found (used to hold cars on the deck).
// recherche fine : pour chaque carre de 25 m, seulement les troncons assez proches pour compter (garde a 6 m du bord exterieur)
const FIN = 25, finGrid = new Map();
function troncons(x, z) {
  const fx = Math.floor(x / FIN), fz = Math.floor(z / FIN), k = fx * 65536 + fz; let l = finGrid.get(k); if (l) return l;
  l = []; const cx = (fx + 0.5) * FIN, cz = (fz + 0.5) * FIN, gx = cellOf(cx), gz = cellOf(cz);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const s = segGrid.get(ckey(gx + a, gz + b)); if (!s) continue;
    for (let j = 0; j < s.length; j += 2) { const r = roads[s[j]], i = s[j + 1], [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((cx - ax) * dx + (cz - az) * dz) / L2, 0, 1);
      if (Math.hypot(cx - ax - dx * t, cz - az - dz * t) < r.w / 2 + Math.max(0, r.side || 0) + 6 + FIN * 0.7072) l.push(s[j], i); } }
  if (finGrid.size > 20000) finGrid.clear(); finGrid.set(k, l); return l;
}
let surfHit = null, plage = null;
// conduite par surface : reprise, vitesse de pointe, frein, adherence laterale, braquage, trainee (m/s2)
const SOLS = { route: { acc: 1, vmax: 1, frein: 1, grip: 1, tourne: 1, trainee: 0 }, sec: { acc: 0.78, vmax: 0.82, frein: 0.72, grip: 0.46, tourne: 0.84, trainee: 1.6 }, mouille: { acc: 0.95, vmax: 0.95, frein: 0.85, grip: 0.68, tourne: 0.92, trainee: 0.5 }, eau: { acc: 0.7, vmax: 0.7, frein: 0.9, grip: 0.55, tourne: 0.8, trainee: 4 } };
// rues de sable (Street View) : ni goudron ni trottoir
function enTerre(r, ri) { return r.terre ??= EPOQUE === '2133' ? false : r.t === 9 || (r.t >= 5 && r.t <= 8 && !r.y && ((ri * 2654435761) >>> 0) % 1000 / 1000 < styleAt(...r.pts[r.pts.length >> 1]).sand) && !r.course; }
// dessus du trottoir a la distance d de l'axe, tel que cotes() et bordures() le dessinent : il s'abaisse aux carrefours
function trottoirY(r, ri, i, t, x, z, ax, az, dx, dz) {
  const hw = r.w / 2; if (!(r.side > 0.5) || r.t < 1 || r.t > 8 || enTerre(r, ri)) return 0; const L = Math.hypot(dx, dz); if (r.t > 6 || L < 0.8) return 0.1;
  const ux = dx / L, uz = dz / L, au = ((x - ax) * ux + (z - az) * uz) / L; if (au < -0.02 && i === 0 || au > 1.02 && i === r.pts.length - 2) return 0;
  const s = (x - ax) * -uz + (z - az) * ux > 0 ? 1 : -1, n = Math.max(1, Math.round(L / 3)), pas = L / n, f = clamp(t * n, 0, n - 1e-4), k = Math.floor(f), B = r.barres ??= new Map();
  const barre = k => { const c = (i * 4096 + k + 1) * 2 + (s > 0 ? 1 : 0); let v = B.get(c); if (v === undefined) { const P = (d, l) => [ax + ux * d - uz * l * s, az + uz * d + ux * l * s]; v = crossesRoad(r, ...P((k + 0.5) * pas, hw + 0.7)) || crossesRoad(r, ...P(k * pas, hw + 0.4)) || crossesRoad(r, ...P((k + 1) * pas, hw + 0.4)) || surCouloir(...P((k + 0.5) * pas, hw + 0.8)); B.set(c, v); } return v; };
  if (barre(k)) return 0; const h0 = barre(k - 1) ? 0.015 : 0.14, h1 = barre(k + 1) ? 0.015 : 0.14; return 0.145 + (10 - r.t) * 0.012 + h0 + (h1 - h0) * (f - k);
}
function surfaceY(x, z, y0 = 0) {
  surfHit = null; let best = -1, sol = 0, creux = null;
  { const s = troncons(x, z);
    for (let j = 0; j < s.length; j += 2) {
      const r = roads[s[j]], i = s[j + 1];
      const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (d > r.w / 2 + 0.1 && d <= r.w / 2 + r.side + 0.05 && !r.tun && !(r.y && Math.max(r.y[i], r.y[i + 1]) > 0.05)) sol = Math.max(sol, trottoirY(r, s[j], i, t, x, z, ax, az, dx, dz));
      if (d > r.w / 2 + (r.tun ? 1.2 : 0.3)) continue;
      if (r.tun && Math.min(r.y[i], r.y[i + 1]) < -0.05) { const hy = segLift(r, i, t); if (Math.abs(hy - y0) < 2.4 && (!creux || d < creux.d)) creux = { r, i, t, hy, d }; continue; }
      if (!r.y || r.y[i] < 0.05 && r.y[i + 1] < 0.05) { if (r.t !== 9 || d < r.w / 2) sol = Math.max(sol, 0.17 + (10 - (r.t === 10 ? 2 : r.t)) * 0.012); continue; }
      const hy = segLift(r, i, t); if (hy > 0.05 && Math.abs(hy - y0) < 2.4 && hy > best) { best = hy; surfHit = { r, i, t, hy }; }
    }
  }
  if (creux) { surfHit = creux; return creux.hy + 0.268; }
  return best >= 0 ? best + 0.16 : Math.max(sol, groundY(x, z), plage && plage.hauteur(x, z) || 0);
}

// how far (x,z) sits inside the nearest road+sidewalk band (>0 = overlapping), with outward push direction
function roadOverlap(x, z, margin = 0.4) {
  let worst = 0, px = 0, pz = 0;
  { const s = troncons(x, z);
    for (let j = 0; j < s.length; j += 2) {
      const r = roads[s[j]], i = s[j + 1]; if (r.t === 9) continue; // tracks are sand, anything may stand there
      const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), qx = ax + dx * t, qz = az + dz * t, d = Math.hypot(x - qx, z - qz);
      const band = Math.max(r.w / 2 + 0.6, r.w / 2 + Math.max(0.3, r.side) + margin), o = band - d; // never on the carriageway itself
      if (o > worst) { worst = o; const k = d > 1e-3 ? 1 / d : 0; px = (x - qx) * k; pz = (z - qz) * k; if (!k) { const l = Math.sqrt(L2); px = -dz / l; pz = dx / l; } }
    }
  }
  return worst > 0 ? { o: worst, px, pz } : null;
}
// nudge a point off every carriageway (margin < 0 lets it stand on the sidewalk); null if it can't be cleared
function clearOfRoads(x, z, margin = 0.4) { for (let it = 0; it < 4; it++) { const ov = roadOverlap(x, z, margin); if (!ov) return [x, z]; if (ov.o > 8) return null; x += ov.px * (ov.o + 0.05); z += ov.pz * (ov.o + 0.05); } return null; }
function nearestRoad(x, z, maxCells = 1, filter) {
  let best = null, bd = 1e9; const gx = cellOf(x), gz = cellOf(z);
  for (let a = -maxCells; a <= maxCells; a++) for (let b = -maxCells; b <= maxCells; b++) {
    const s = segGrid.get(ckey(gx + a, gz + b)); if (!s) continue;
    for (let j = 0; j < s.length; j += 2) {
      const r = roads[s[j]], i = s[j + 1]; if (filter && !filter(r)) continue;
      const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
      if (d < bd) { bd = d; best = { r, ri: s[j], i, t, x: px, z: pz, d, h: Math.atan2(dx, dz) }; }
    }
  }
  return best;
}

// ---------------- GPS routing (A* on the real road graph) ----------------
let graph = null;
const vkey = (x, z) => Math.round(x) * 1000003 + Math.round(z);
function buildGraph() {
  const pos = new Map(), adj = new Map();
  const add = (a, b, d) => { let l = adj.get(a); if (!l) adj.set(a, l = []); l.push(b, d); };
  for (const r of roads) {
    if (r.t === 8 && r.len < 30) continue;
    for (let i = 0; i < r.pts.length; i++) { const k = vkey(r.pts[i][0], r.pts[i][1]); if (!pos.has(k)) pos.set(k, r.pts[i]); }
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = vkey(r.pts[i][0], r.pts[i][1]), b = vkey(r.pts[i + 1][0], r.pts[i + 1][1]);
      const d = (r.cum[i + 1] - r.cum[i]) / (SPEED[r.t] / 10); // weight by travel time
      add(a, b, d); if (!r.ow) add(b, a, d);
    }
  }
  graph = { pos, adj };
}
function nearestVertex(x, z) {
  const nr = nearestRoad(x, z, 3, r => r.t <= 8 || r.t === 10); if (!nr) return null;
  const p = nr.t < 0.5 ? nr.r.pts[nr.i] : nr.r.pts[nr.i + 1]; return vkey(p[0], p[1]);
}
function findRoute(x0, z0, x1, z1) {
  if (!graph) buildGraph();
  const s = nearestVertex(x0, z0), g = nearestVertex(x1, z1); if (s == null || g == null) return null;
  const [gx, gz] = graph.pos.get(g); const H = k => { const p = graph.pos.get(k); return Math.hypot(p[0] - gx, p[1] - gz) / 3; };
  const heap = [[H(s), s]], gs = new Map([[s, 0]]), came = new Map(); let n = 0;
  const push = it => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length && n++ < 400000) {
    const [, u] = pop(); if (u === g) break;
    const l = graph.adj.get(u); if (!l) continue; const gu = gs.get(u);
    for (let i = 0; i < l.length; i += 2) { const v = l[i], nd = gu + l[i + 1]; if (nd < (gs.get(v) ?? 1e18)) { gs.set(v, nd); came.set(v, u); push([nd + H(v), v]); } }
  }
  if (!came.has(g)) return null;
  const path = []; let k = g; while (k !== undefined) { path.push(graph.pos.get(k)); k = came.get(k); }
  path.reverse(); let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  return { path, len };
}
let route = null, routeT = 0;
function updateRoute(dt) {
  if (course) return; // the race draws its own line
  if (!waypoint) { route = null; return; }
  if (Math.hypot(waypoint[0] - player.x, waypoint[1] - player.z) < 40) { toast('Tu es arrivé à destination'); waypoint = null; route = null; return; }
  routeT -= dt; if (routeT > 0) return; routeT = 3;
  // encore sur l'itineraire : on raccourcit le trace au lieu de refaire toute la recherche
  if (route && route.vers === waypoint[0] + ',' + waypoint[1]) { const P = route.path; let bd = 900, bi = -1; for (let i = 0; i < Math.min(P.length - 1, 60); i++) { const [ax, az] = P[i], dx = P[i + 1][0] - ax, dz = P[i + 1][1] - az, t = clamp(((player.x - ax) * dx + (player.z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = (player.x - ax - dx * t) ** 2 + (player.z - az - dz * t) ** 2; if (d < bd) { bd = d; bi = i; } }
    if (bi >= 0) { if (bi > 0) { let l = 0; for (let i = 0; i < bi; i++) l += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); route = { ...route, path: P.slice(bi), len: route.len - l }; } return; } }
  route = findRoute(player.x, player.z, waypoint[0], waypoint[1]); if (route) route.vers = waypoint[0] + ',' + waypoint[1];
}
function strokeRoute(ctx, w) {
  if (!route) return; ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = w; ctx.beginPath();
  route.path.forEach(([x, z], i) => i ? ctx.lineTo(x, z) : ctx.moveTo(x, z)); ctx.lineTo(...waypoint); ctx.stroke();
}

// places
const places =D.places.map(([name, type, x, z]) => ({ name, type, x, z }));
const cityPlaces = places.filter(p => p.type === 'city' || p.type === 'town');
const quartPlaces = places.filter(p => p.type !== 'city' && p.type !== 'town');

// ---------------- Marches & proprete ----------------
// Street markets spill onto the carriageway: tables, tarps on poles, basins and sacks on the ground.
// Positions from the real markets (OSM / plans de Dakar), radius = how far the stalls spread into the streets.
const MARCHES = [ // positions OpenStreetMap, en metres dans le jeu
  ...[['Marché Sandaga', 224, 5, 190], ['Marché Kermel', 1196, -53, 90], ['Marché Tilène', -1041, -1294, 150], ['Marché de Colobane', -430, -2985, 220], ['Marché HLM', -515, -3978, 160], ['Marché Gueule Tapée', -1768, -1025, 110], ['Marché de Fass', -1295, -2555, 100], ['Marché Grand-Dakar', -1819, -3923, 110], ['Marché Nguelaw', -1220, -4680, 170], ['Marché Bou Mak', 1504, -6339, 90], ['Marché de Grand Yoff', -951, -7618, 130], ['Marché Patte d’Oie', -279, -8401, 90], ['Marché de Yoff', -3710, -9787, 110], ['Marché de Ngor', -8071, -8387, 80], ['Marché de Ouakam', -5113, -5928, 110], ['Marché Salagne Salagne', -5450, -6506, 90], ['Marché de Cambérène', 1255, -9264, 90], ['Marché Zinc de Pikine', 4880, -9916, 170], ['Marché Syndicat', 4975, -9380, 110], ['Marché de Thiaroye', 6545, -9551, 150], ['Marché Diamalaye', 8076, -11349, 90], ['Marché Serigne Mansour Sy', 4234, -11767, 90]].map(([n, x, z, r]) => [n, 14.67 - z / 110540, -17.44 + x / (111320 * Math.cos(14.67 * Math.PI / 180)), r]),
  ['Marché de Rufisque', 14.7160, -17.2740, 150], ['Marché Ocass de Touba', 14.8580, -15.8800, 220], ['Marché de Diourbel', 14.6560, -16.2330, 140],
].map(([n, a, b, r]) => { const [x, z] = ll(a, b); return { n, x, z, r }; });
// quartiers populaires ou les dechets plastiques trainent le plus (sachets d'eau, sacs noirs) ; 0 = propre, 1 = sale
const SALE = [['Colobane', 0.85], ['Medina', 0.7], ['Gueule Tapée', 0.6], ['Rebeuss', 0.6], ['Pikine', 0.85], ['Pikine Ouest', 0.8], ['Thiaroye', 0.85], ['Guédiawaye', 0.75],
  ['Grand Yoff', 0.7], ['Arafat', 0.7], ['Parcelles Assainies', 0.6], ['Djida Thiaroye Kaw', 0.85], ['Yeumbeul', 0.8], ['Dalifort', 0.7], ['Hann Bel-Air', 0.6],
  ['Almadies', 0.05], ['Ngor', 0.25], ['Mermoz', 0.15], ['Point E', 0.12], ['Fann Résidence', 0.08], ['Dakar-Plateau', 0.25], ['Sacré Coeur', 0.2]]
  .map(([n, v]) => { const p = places.find(q => q.name === n); return p && { x: p.x, z: p.z, v }; }).filter(Boolean);
function marcheAt(x, z) { for (const m of MARCHES) { const d = Math.hypot(m.x - x, m.z - z); if (d < m.r) return { m, k: 1 - d / m.r }; } return null; }
function saleAt(x, z) {
  const mk = marcheAt(x, z); if (mk) return 0.75 + 0.25 * mk.k;
  let v = 0.35, best = 2200; for (const s of SALE) { const d = Math.hypot(s.x - x, s.z - z); if (d < best) { best = d; v = s.v; } }
  return v;
}

// signals
const signals = [];
for (let i = 0; i < D.signals.length; i += 2) {
  const x = D.signals[i], z = D.signals[i + 1];
  const nr = nearestRoad(x, z, 1, r => r.t <= 4 || r.t === 10) || nearestRoad(x, z, 1);
  signals.push({ x, z, ref: nr ? nr.h : 0, g: (i / 2) % 4, hacked: 0 });
}
const sigGrid = new Map();
signals.forEach((s, i) => { const k = ckey(cellOf(s.x), cellOf(s.z)); let a = sigGrid.get(k); if (!a) sigGrid.set(k, a = []); a.push(i); });
let time = 0;
function signalState(s, heading) { // 'g','y','r' for a vehicle with given heading
  if (s.hacked > time) return 'r';
  const axisA = Math.abs(Math.cos(heading - s.ref)) > 0.707;
  const t = (time + s.g * 7.5) % 30;
  if (axisA) return t < 12 ? 'g' : t < 15 ? 'y' : 'r';
  return t < 15 ? 'r' : t < 27 ? 'g' : 'y';
}

// buildings grid
const bGrid = new Map();
D.buildings.forEach((b, i) => { const f = b[2]; const k = ckey(cellOf(f[0]), cellOf(f[1])); let a = bGrid.get(k); if (!a) bGrid.set(k, a = []); a.push(i); });

// water polygon (sea around Dakar) from coastline
let waterPoly = null;
if (D.coast && D.coast.length > 20) {
  const c = []; for (let i = 0; i < D.coast.length; i += 2) c.push([D.coast[i], D.coast[i + 1]]);
  const s = c[0], e = c[c.length - 1];
  waterPoly = c.concat([[e[0] - 3000, 30000], [-30000, 30000], [-30000, -50000], [s[0], -50000]]);
}
// terrains nus en vrai : les deux Mamelles, et le cote mer des grandes routes de corniche. Aucune maison inventee n'y cache la mer ou les monuments
const MAMELLES = [[-7000, -6060], [-6720, -6190], [-6500, -6185], [-6260, -6130], [-6000, -6020], [-5890, -5900], [-5650, -5440], [-5610, -5250], [-5400, -5190], [-5300, -5080], [-5270, -4900], [-7000, -4900]];
function vueDegagee(x, z, nx, nz) { if (inPoly(x, z, MAMELLES)) return true; for (const d of [40, 90, 150]) if (isWater(x + nx * d, z + nz * d)) return true; return false; }
function inPoly(x, z, poly) { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ins = !ins; } return ins; }
// mer ou terre : le contour n'est relu que dans les carres de 50 m que la cote traverse
const merCell = new Map(), merBord = new Set(), mk50 = (a, b) => a * 65536 + b;
if (waterPoly) for (let i = 0, j = waterPoly.length - 1; i < waterPoly.length; j = i++) { const [ax, az] = waterPoly[j], [bx, bz] = waterPoly[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 25) || 1;
  for (let k = 0; k <= n; k++) { const a = Math.floor((ax + (bx - ax) * k / n) / 50), b = Math.floor((az + (bz - az) * k / n) / 50); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) merBord.add(mk50(a + u, b + v)); } }
function enMer(x, z) { const a = Math.floor(x / 50), b = Math.floor(z / 50), k = mk50(a, b); if (merBord.has(k)) return inPoly(x, z, waterPoly); let v = merCell.get(k); if (v === undefined) merCell.set(k, v = inPoly((a + .5) * 50, (b + .5) * 50, waterPoly)); return v; }
const cote = waterPoly ? creerCote(waterPoly) : null;
const isWater = (x, z) => surPlage(x, z) || waterPoly && x < 46000 && enMer(x, z);

// ---------------- Renderer / scene ----------------
const canvas = $('game');
// Quality presets (P to switch). "Bas" is tuned for integrated GPUs (Intel UHD).
const QUALITY = [
  { name: 'Bas', pr: 1, shadow: 0, radius: 2, traffic: 12, peds: 0, bloom: false, bshadow: false, fog: 0.0024 },
  { name: 'Moyen', pr: 1, shadow: 2048, radius: 3, traffic: 20, peds: 0, bloom: true, bshadow: false, fog: 0.0014 },
  { name: 'Haut', pr: Math.min(devicePixelRatio, 1.5), shadow: 3072, radius: 4, traffic: 26, peds: 0, bloom: true, bshadow: true, fog: 0.0011 },
];
let qIdx = (() => { try { const v = localStorage.getItem('dow-quality'); if (v != null) return +v; } catch (e) { } return /Intel|UHD|Iris|Mali|Adreno/i.test(gpuName()) ? 0 : 1; })();
function gpuName() { try { const g = document.createElement('canvas').getContext('webgl'); const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { return ''; } }
// qualite basse : une carte d'ombre 1024 qui ne contient que les immeubles et les arbres, redessinee tous les 10 m ; seules les voitures et les facades la lisent. Coupee par defaut : 2,5 ms par image pour une difference presque invisible (?ombre=1 pour l'essayer)
const OMBRE_FIXE = qIdx === 0 && new URLSearchParams(location.search).get('ombre') === '1';
let Q = QUALITY[qIdx];
const ANISO = () => qIdx === 0 ? 4 : qIdx === 1 ? 8 : renderer.capabilities.getMaxAnisotropy();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: qIdx === 0, powerPreference: 'high-performance' });
renderer.setPixelRatio(Q.pr);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = qIdx ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
// vitres a double face : une seule passe (sinon three recalcule chaque materiau deux fois par image)
Object.defineProperty(THREE.Material.prototype, 'forceSinglePass', { get() { return true; }, set() { }, configurable: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.5, 9000);

const sky = new Sky(); sky.scale.setScalar(20000); scene.add(sky);
const su = sky.material.uniforms; su.turbidity.value = 8; su.rayleigh.value = 1.6; su.mieCoefficient.value = 0.006; su.mieDirectionalG.value = 0.85;
const sunDir = new THREE.Vector3();
const hemi = new THREE.HemisphereLight(0xfff1dc, 0xb08a5a, 0.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b8, 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(Q.shadow || 1024, Q.shadow || 1024); renderer.shadowMap.enabled = Q.shadow > 0 || OMBRE_FIXE; if (OMBRE_FIXE) renderer.shadowMap.autoUpdate = false; Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 58, bottom: -58, near: 1, far: 600 }); sun.shadow.bias = -0.0004;
scene.add(sun, sun.target); sun.shadow.normalBias = 0.045; sun.shadow.bias = -0.00025; sun.shadow.radius = 1.6;
// la carte d'ombre est placee devant la voiture et avance par pas entiers : ombre fine, qui ne grouille pas
const sX = new THREE.Vector3(), sY = new THREE.Vector3(), sP = new THREE.Vector3();
function placerSoleil(av = 30) {
  sP.set(player.x + Math.sin(camera.rotation.order ? player.h : 0) * av, 0, player.z + Math.cos(player.h) * av); sX.set(sunDir.z, 0, -sunDir.x).normalize(); sY.crossVectors(sunDir, sX).normalize(); const pas = 116 / (Q.shadow || 1024), a = sP.dot(sX), b = sP.dot(sY); sP.addScaledVector(sX, Math.round(a / pas) * pas - a).addScaledVector(sY, Math.round(b / pas) * pas - b);
  sun.target.position.copy(sP); sun.position.set(sP.x + sunDir.x * 300, sP.y + Math.max(30, sunDir.y * 300), sP.z + sunDir.z * 300);
}
const oF = { x: 1e9, z: 0, t: 0, n: 0, az: 0, vues: new WeakSet(), vol: [] };
function ombreFixe() { // juste avant le rendu : decide s'il faut redessiner la carte
  if (oF.vol.length) { for (const v of oF.vol) v.visible = false; oF.vol.length = 0; }
  const t = performance.now(), d = Math.hypot(player.x - oF.x, player.z - oF.z), az = sunDir.x + sunDir.z * 3; if (d < 10 && oF.n === chunks.size && Math.abs(az - oF.az) < 0.01 && t - oF.t < 4000) return;
  Object.assign(oF, { x: player.x, z: player.z, n: chunks.size, az, t }); const autos = new Set([player, ...(course ? course.adv : []), ...traffic, ...cops].map(o => o && o.mesh)), blocs = new Set([...chunks.values()].map(c => c.group));
  for (const c of scene.children) { if (autos.has(c)) { c.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); continue; } const bloc = blocs.has(c);
    if (!oF.vues.has(c)) { oF.vues.add(c); c.traverse(o => { if (!o.isMesh) return; o.receiveShadow = bloc && (o.material === bldMat || o.material === houseMat); if (!bloc) o.castShadow = false; }); }
    if (bloc) for (const o of c.children) if (o.userData.volume) { o.visible = true; oF.vol.push(o); } }
  renderer.shadowMap.needsUpdate = true;
}
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null;

const MODES = [{ ...tirerCrepuscule('dore'), name: 'Fin de journée', az: 250, night: 0, hdr: 'ville-soir' },
               { name: 'Midi', elev: 40, az: 215, fog: 0xcfe0ea, dens: 0.0013, exp: 0.6, sun: 7.2, sunC: 0xfff0d8, hemi: 0.3, hemiC: [0xb4d2f4, 0xa89478], amb: 0.55, night: 0, hdr: 'midi', ciel: cielDore, brume: [0.6, 0.67, 0.7] },
               null];
// HDRI environments (image-based lighting), loaded lazily; procedural sky env is the fallback
const hdrEnv = {}, hdrCiel = {}, rgbe = new RGBELoader(), modeActuel = () => ambCourse ? (surSable && heureCourse === 'jour' ? PLAGE : HEURES[heureCourse]) : MODES[modeIdx];
// direction du soleil = point le plus brillant de la photo ; couleur de brume = horizon de la photo
function lireCiel(t) {
  const { data, width: w, height: h } = t.image, demi = t.type === THREE.HalfFloatType, v = i => demi ? THREE.DataUtils.fromHalfFloat(data[i]) : data[i]; let max = -1, mx = 0, my = 0;
  for (let y = 0; y < h / 2; y += 2) for (let x = 0; x < w; x += 2) { const l = v((y * w + x) * 4 + 1); if (l > max) { max = l; mx = x; my = y; } }
  const c = [0, 0, 0]; let n = 0; for (let y = Math.floor(h * 0.455); y < h * 0.492; y += 3) for (let x = 0; x < w; x += 8) { const i = (y * w + x) * 4; n++; for (let k = 0; k < 3; k++) c[k] += Math.min(4, v(i + k)); }
  const th = (mx / w - 0.5) * Math.PI * 2, ph = (0.5 - my / h) * Math.PI; return { t, dir: new THREE.Vector3(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th)), brume: new THREE.Color(c[0] / n, c[1] / n, c[2] / n) };
}
function poserCiel(m) {
  const c = hdrCiel[m.hdr]; if (!c) return; scene.background = c.t; scene.backgroundIntensity = m.fond ?? 1; sky.visible = false; scene.fog.color.copy(c.brume).multiplyScalar(m.fond ?? 1); if (m.night) scene.fog.color.setRGB(0.034, 0.047, 0.078);
  if (m.brume) scene.fog.color.setRGB(...m.brume);
  if (!m.night && !m.ciel) { sunDir.copy(c.dir); if (m.bas) { const h = Math.hypot(sunDir.x, sunDir.z) || 1, k = Math.sqrt(1 - m.bas * m.bas) / h; sunDir.set(sunDir.x * k, m.bas, sunDir.z * k); } if (sunDir.y < 0.22) { sunDir.y = 0.22; sunDir.normalize(); } }
}
function loadHdr(m) {
  if (m.hdr in hdrEnv) return; hdrEnv[m.hdr] = null;
  if (m.night || m.ciel) { const t = m.ciel ? m.ciel(THREE, renderer, sunDir) : m.pluie ? cielPluie(THREE) : cielEtoile(THREE, renderer, sunDir), env = pmrem.fromEquirectangular(t); hdrEnv[m.hdr] = env.texture; hdrCiel[m.hdr] = { t, env, dir: sunDir.clone(), brume: new THREE.Color(0.034, 0.047, 0.078) }; scene.environment = hdrEnv[m.hdr]; poserCiel(m); return; }
  rgbe.load(`textures/${m.hdr}.hdr`, (t) => {
    t.mapping = THREE.EquirectangularReflectionMapping; hdrEnv[m.hdr] = pmrem.fromEquirectangular(t).texture; hdrCiel[m.hdr] = lireCiel(t);
    if (modeActuel().hdr === m.hdr) { scene.environment = hdrEnv[m.hdr]; poserCiel(modeActuel()); }
  }, undefined, () => {});
}
// race light: one warm sunset, golden haze, cool shadows
const COURSE = { name: 'Plein jour', elev: 31, az: 56, fog: 0xd8c4a4, dens: 0.0016, exp: 0.56, sun: 6.9, sunC: 0xffecd0, amb: 0.5, hemi: 0.24, hemiC: [0xb4d2f4, 0xa89478], turb: 5, ray: 1.4, night: 0, hdr: 'dore', ciel: cielDore, brume: [0.66, 0.63, 0.56] };
// fin de journee : soleil bas, longues ombres ; nuit : lune froide, lueur chaude de la ville a l'horizon
const NUIT = { name: 'Nuit', elev: 38, az: 230, fog: 0x1b2536, dens: 0.0016, exp: 1.05, sun: 0.42, sunC: 0x9db8e6, hemi: 0.3, hemiC: [0x3b5079, 0x4a3826], night: 1, hdr: 'nuit', fond: 1.15, amb: 1.5 };
const SOIR = { name: 'Fin de journée', az: 250, turb: 8, ray: 1.6, night: 0 }, CIEL = new URLSearchParams(location.search).get('ciel');
// un crepuscule different a chaque course (dore, rose, violet, voile) ; ?ciel=rose pour en choisir un ; l'ancien est efface de la memoire
function nouveauSoir() { const a = SOIR.hdr, c = hdrCiel[a]; Object.assign(SOIR, tirerCrepuscule(CIEL)); if (c && a !== SOIR.hdr) { c.t.userData.oublier(); c.env.dispose(); delete hdrCiel[a]; delete hdrEnv[a]; } }
nouveauSoir();
MODES[2] = NUIT; const PLUIE = { ...NUIT, name: 'Pluie', pluie: 1, hdr: 'pluie', dens: 0.0075, brume: [0.075, 0.074, 0.08], fond: 1, sun: 0.22, hemi: 0.36, amb: 1, exp: 1 }; // averse de nuit : route mouillee, brume eclairee par la ville
// harmattan : poussiere du desert, horizon mange, soleil pale ; orage d'hivernage : ciel d'encre en plein jour, eclairs, rues inondees
const HARMATTAN = { ...COURSE, name: 'Harmattan', elev: 40, hdr: 'harmattan', ciel: cielHarmattan, brume: [0.62, 0.46, 0.27], dens: 0.0062, sun: 3, sunC: 0xffdca8, hemi: 0.75, hemiC: [0xe8d2ac, 0xb08a5c], exp: 0.62, amb: 1.15, poussiere: 1 };
const ORAGE = { ...NUIT, name: 'Orage', elev: 55, hdr: 'orage', ciel: cielOrage, pluie: 1, orage: 1, brume: [0.15, 0.165, 0.18], dens: 0.0052, sun: 0.5, sunC: 0xc4d0dc, hemi: 0.95, hemiC: [0x9fb0c0, 0x5a5850], exp: 0.95, amb: 1.15, fond: 1, phares: 0.22 };
const HEURES = { jour: COURSE, soir: SOIR, nuit: NUIT, pluie: PLUIE, harmattan: HARMATTAN, orage: ORAGE }; let heureCourse = 'jour', surSable = false;
// plage : soleil plus bas, qui rase les rides du sable, et lointains bleutes
const PLAGE = { ...COURSE, name: 'Plage', sun: 6.8, amb: 0.58, dens: 0.0019, brume: [0.66, 0.62, 0.54] };
// chaque course de jour tire son ciel : or, alizes, grand bleu, brume laiteuse ou matin ; jamais deux fois de suite le meme
const CIELS_JOUR = { dore: { hdr: 'dore', ciel: cielDore, elev: 31, az: 56, sun: 6.9, sunC: 0xffecd0, brume: [0.66, 0.63, 0.56], dens: 0.0016 }, alizes: { elev: 44, az: 70, sun: 7, sunC: 0xfff4e2, brume: [0.62, 0.68, 0.72], dens: 0.0014 }, clair: { elev: 50, az: 40, sun: 7.1, sunC: 0xfff6ea, brume: [0.58, 0.68, 0.74], dens: 0.0012 }, laiteux: { elev: 38, az: 60, sun: 5.2, sunC: 0xffe9c8, brume: [0.72, 0.66, 0.55], dens: 0.0026 }, matin: { elev: 24, az: 84, sun: 6.4, sunC: 0xffd9a8, brume: [0.78, 0.62, 0.45], dens: 0.0018 } };
let cielCourant = 'dore'; for (const k in CIELS_JOUR) if (k !== 'dore') Object.assign(CIELS_JOUR[k], { hdr: 'jour-' + k, ciel: cielJour(k) });
function nouveauJour(voulu) { const l = Object.keys(CIELS_JOUR).filter(k => k !== cielCourant), n = CIELS_JOUR[voulu] ? voulu : l[Math.random() * l.length | 0]; if (n === cielCourant) return; const a = COURSE.hdr, c = hdrCiel[a]; cielCourant = n; Object.assign(COURSE, CIELS_JOUR[n]); Object.assign(PLAGE, CIELS_JOUR[n], { sun: CIELS_JOUR[n].sun - 0.1 }); if (c && c.t.userData.oublier) { c.t.userData.oublier(); c.env.dispose(); delete hdrCiel[a]; delete hdrEnv[a]; } }
let modeIdx = 0, night = 0, ambCourse = false;
scene.fog = new THREE.FogExp2(0xe9c9a0, Q.fog);
function applyMode() {
  const m = modeActuel(); night = m.night; su.turbidity.value = m.turb || 8; su.rayleigh.value = m.ray || 1.6;
  hemi.color.set(m.hemiC ? m.hemiC[0] : 0xfff1dc); hemi.groundColor.set(m.hemiC ? m.hemiC[1] : 0xb08a5a);
  sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - Math.max(m.elev, -2)), THREE.MathUtils.degToRad(m.az));
  su.sunPosition.value.copy(sunDir);
  sun.intensity = m.sun; sun.color.set(m.sunC ? m.sunC : night ? 0x8fa8ff : m.elev < 15 ? 0xffd2a0 : 0xfff4e6);
  hemi.intensity = m.hemi; scene.fog.color.set(m.fog); renderer.toneMappingExposure = m.exp; scene.fog.density = m.dens || Q.fog;
  if (envRT) envRT.dispose();
  const s2 = new THREE.Scene(); const sk = sky.clone(); s2.add(sk); envRT = pmrem.fromScene(s2); scene.environment = hdrEnv[m.hdr] || envRT.texture; loadHdr(m);
  scene.environmentIntensity = m.amb ?? 0.82;
  sky.visible = !night; scene.background = night ? new THREE.Color(0x05080f) : null;
  for (const m2 of nightMats) m2.emissiveIntensity = night ? m2.userData.nightI : (m2.userData.dayI || 0);
  bloom.strength = night ? 0.55 : 0.25; haloMat.visible = !!night; haloMat.uniforms.uB.value = usure.pluie.value = m.pluie || 0;
  headL.visible = headR.visible = !!night; headL.intensity = headR.intensity = 190 * (m.phares ?? 1); markMat.emissive.set(night ? 0x6b4526 : 0); markMat.color.set(night ? 0xb9b3a6 : 0xf2f2ee); if (m.pluie) { markMat.emissive.set(0x3a3026); markMat.color.set(0xd8d6cc); } if (markMat.transparent !== !!m.pluie) { markMat.transparent = !!m.pluie; markMat.needsUpdate = true; } markMat.opacity = m.pluie ? 0.42 : 1; // sous l'eau, les reflets passent par-dessus la peinture
  poserCiel(m); futur?.nuit(night); cite?.nuit(night); if (!ambCourse) toast(`Ambiance : ${m.name}`);
}

// post-processing
const composer = new EffectComposer(renderer); if (qIdx > 0) composer.renderTarget1.samples = composer.renderTarget2.samples = qIdx > 1 ? 4 : 2; // bords lisses
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 4, innerHeight / 4), 0.25, 0.6, 0.85); composer.addPass(bloom); bloom.enabled = Q.bloom;
// un seul pixel invalide (NaN) etale par le flou du bloom noircissait toute l'image aux niveaux Moyen et Haut
{ const f = bloom.materialHighPassFilter; f.fragmentShader = f.fragmentShader.replace(/vec4 texel = texture2D\( ?tDiffuse, ?vUv ?\);/, '$& if (!(dot(abs(texel.rgb), vec3(1.)) < 1e4)) texel = vec4(0.); texel.rgb = clamp(texel.rgb, 0., 40.);'); f.needsUpdate = true; }
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, glitch: { value: 0 }, t: { value: 0 }, wanted: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float glitch,t,wanted;varying vec2 vUv;
  void main(){vec2 uv=vUv;float g=glitch;
    if(g>0.){float line=step(.92,fract(sin(floor(uv.y*60.+t*40.)*43758.5)));uv.x+=line*g*.04*sin(t*90.);}
    vec3 c=vec3(texture2D(tDiffuse,uv+vec2(g*.006,0)).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-vec2(g*.006,0)).b);
    float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.18);c=.18*pow(max(c,0.)/.18,vec3(1.07));c*=mix(vec3(.92,1.0,1.07),vec3(1.03,1.0,.965),smoothstep(.015,.45,l));
    float v=smoothstep(.95,.35,length(vUv-.5));c*=mix(.8,1.,v);
    if(g>0.)c+=vec3(0.,.15,.2)*g*step(.5,fract(uv.y*200.));
    gl_FragColor=vec4(c,1.);}`
});
composer.addPass(grade); composer.addPass(new OutputPass());
// les rectangles plein ecran ne sont pas dans la ville : le hors-champ du relief les ecartait (ecran noir aux niveaux Moyen et Haut)
for (const p of composer.passes) for (const k in p) { const m = p[k] && p[k]._mesh; if (m) m.frustumCulled = false; }

addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); });

// ---------------- Procedural textures ----------------
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = ANISO(); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const noise = (g, w, h, base, amp, n = 6000) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = (Math.random() - .5) * amp; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v)})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
const asphaltTex = canvasTex(256, 256, (g, w, h) => { noise(g, w, h, '#ffffff', 0.25, 9000); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.07)'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, rand(10, 40), rand(5, 20), Math.random() * 3, 0, 7); g.fill(); } });
const sandTex = canvasTex(512, 512, (g, w, h) => { noise(g, w, h, '#d6b88a', 0.22, 26000); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${pick(['120,100,60', '160,140,90', '230,210,170'])},.12)`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, rand(10, 60), rand(6, 30), Math.random() * 3, 0, 7); g.fill(); } });
// facade: 4 bays x 4 floors (3.5 m x 3.1 m each). Dakar houses: small windows behind wrought-iron grilles,
// aluminium or wooden louvres painted green/blue, a few balconies and split air-conditioners, rain/dust streaks.
const facadeTex = canvasTex(512, 512, (g) => {
  noise(g, 512, 512, '#ffffff', 0.1, 9000);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${pick(['120,100,80', '90,80,70', '255,250,240'])},${rand(.03, .08)})`; g.beginPath(); g.ellipse(rand(0, 512), rand(0, 512), rand(20, 90), rand(10, 50), rand(0, 3), 0, 7); g.fill(); }
  const grille = (x, y, w, h) => { // fer forge : barreaux + volutes
    g.strokeStyle = pick(['#1d1d1f', '#2b3a33', '#3a2a22', '#e8e4da']); g.lineWidth = 2.2;
    for (let k = 0; k <= w; k += 9) { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + k, y + h); g.stroke(); }
    g.beginPath(); g.moveTo(x, y + h * 0.5); g.lineTo(x + w, y + h * 0.5); g.stroke();
    if (Math.random() < 0.6) for (let k = 4; k < w; k += 18) { g.beginPath(); g.arc(x + k + 4, y + h * 0.5 - 6, 5, 0, Math.PI * 1.6); g.stroke(); g.beginPath(); g.arc(x + k + 4, y + h * 0.5 + 6, 5, Math.PI, Math.PI * 2.6); g.stroke(); }
  };
  for (let fx = 0; fx < 4; fx++) for (let fy = 0; fy < 4; fy++) {
    const x = fx * 128, y = fy * 128;
    g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x, y + 120, 128, 8); // floor band (dalle)
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, y + 118, 128, 2);
    const r = Math.random();
    if (r < 0.1) continue; // mur aveugle
    const ww = r < 0.3 ? 40 : 56, wh = r < 0.3 ? 40 : 58, wx = x + (128 - ww) / 2, wy = y + 30;
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(wx - 6, wy - 6, ww + 12, wh + 12); // encadrement
    const grd = g.createLinearGradient(wx, wy, wx + ww, wy + wh); grd.addColorStop(0, pick(['#6f8696', '#5f7f78', '#7d8a94'])); grd.addColorStop(1, '#1b2228');
    g.fillStyle = grd; g.fillRect(wx, wy, ww, wh);
    if (Math.random() < 0.45) { // persiennes
      g.fillStyle = pick(['#2f7d5b', '#2a5d8f', '#7a5534', '#a8b3b8', '#c9c1a8']); g.fillRect(wx, wy, ww, wh);
      g.fillStyle = 'rgba(0,0,0,.28)'; for (let k = wy + 3; k < wy + wh; k += 5) g.fillRect(wx, k, ww, 1.6);
      if (Math.random() < 0.5) { g.fillStyle = grd; g.fillRect(wx + ww / 2, wy, ww / 2, wh); } // un battant ouvert
    }
    if (Math.random() < 0.7) grille(wx, wy, ww, wh);
    g.fillStyle = 'rgba(70,55,40,.13)'; g.fillRect(wx + 3, wy + wh + 6, ww - 6, rand(20, 50)); // coulure sous l'appui
    if (fy > 0 && Math.random() < 0.18) { // balcon : dalle + garde-corps
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 14, wy + wh + 12, 100, 5); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 12, wy + wh + 8, 104, 5);
      g.strokeStyle = pick(['#1d1d1f', '#e8e4da', '#2b4a6a']); g.lineWidth = 2; for (let k = x + 14; k < x + 116; k += 7) { g.beginPath(); g.moveTo(k, wy + wh - 18); g.lineTo(k, wy + wh + 8); g.stroke(); }
      g.fillRect(x + 12, wy + wh - 20, 104, 3);
    } else if (Math.random() < 0.15) { // climatiseur
      g.fillStyle = '#e9e9e4'; g.fillRect(wx + ww + 4, wy + wh - 10, 26, 18); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(wx + ww + 17, wy + wh - 1, 6, 0, 7); g.fill();
      g.fillStyle = 'rgba(40,30,20,.18)'; g.fillRect(wx + ww + 10, wy + wh + 8, 4, 50);
    }
  }
  g.fillStyle = '#fff'; g.fillRect(0, 496, 24, 16); // coin uni : sert aux toits et aux edicules (uv 0.01)
});
// ground-floor shopfronts: 8 shops across the texture, each with a painted sign
const shopTex = vitrines(canvasTex);
const shopMat = new THREE.MeshStandardMaterial({ map: shopTex, roughness: 0.8, vertexColors: true }); vitrinesNuit(shopMat); const etalages = creerEtalages({ THREE, mergeGeometries, scene, ombre: Q.shadow > 0, max: qIdx ? 20 : 14 });
const litTex = canvasTex(512, 512, (g) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
  for (let fx = 0; fx < 4; fx++) for (let fy = 0; fy < 4; fy++) if (Math.random() < 0.38) { g.fillStyle = pick(['#ffcf7a', '#ffe2a8', '#bfe0ff']); g.fillRect(fx * 128 + 32, fy * 128 + 32, 64, 60); }
});
const glowTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,200,120,.9)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, false);

// photo-scanned PBR sets (textures/<name>_diff|nor|rough.jpg), assigned to materials as they load
const texLoader = new THREE.TextureLoader();
function pbr(mat, name, { normal = 1, rough = true, diff = true, tint, repeat = 1 } = {}) {
  const ld = (suf, srgb, cb) => texLoader.load(`textures/${name}_${suf}.jpg`, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(repeat); t.anisotropy = ANISO(); if (srgb) t.colorSpace = THREE.SRGBColorSpace; cb(t); mat.needsUpdate = true; }, undefined, () => {});
  if (diff) ld('diff', true, (t) => { mat.map = t; if (tint) mat.color.set(tint); });
  ld('nor', false, (t) => { mat.normalMap = t; mat.normalScale.set(normal, normal); });
  if (rough) ld('rough', false, (t) => { mat.roughnessMap = t; mat.roughness = 1; });
}
const nightMats = [];
const parkedMat = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.3 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x1c2630, roughness: 0.15, metalness: 0.5 });
const stallMat = new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 1 });
const parasolMat = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide });
const sandPileMat = new THREE.MeshStandardMaterial({ color: 0xc7a473, roughness: 1, flatShading: true });
const goudronTex = canvasTex(512, 512, (g, w, h) => { // enrobe : granulats fins, passages de roues a peine plus clairs
  const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const r = Math.random(), v = 214 + (Math.random() - 0.5) * 34 + (r > 0.985 ? 34 : r < 0.02 ? -58 : 0); im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v + 2; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
});
const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
const dirtRoadMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }); // rues en sable tasse
const sideMat = new THREE.MeshStandardMaterial({ map: asphaltTex, vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
// the scanned asphalt is a dark fresh tarmac; Dakar roads are sun-bleached and dusty, so the albedo is lifted (linear > 1)
for (const [m, f] of [[roadMat, -1.5], [dirtRoadMat, -1.5], [sideMat, -1]]) { m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; }
roadMat.map = goudronTex; roadMat.color.setRGB(0.36, 0.366, 0.385); pbr(roadMat, 'worn_asphalt', { diff: false, normal: 0.5 }); // grey like the Street View tarmac, not brown
pbr(dirtRoadMat, 'sand_02', { normal: 0.8, tint: new THREE.Color(2.1, 2.24, 2.45) }); pbr(sideMat, 'interlocking_concrete_pavers', { tint: new THREE.Color(2.5, 2.4, 2.3), repeat: 1.6 });
// sand drift texture: u = across (0 at the curb, 1 toward the lane), v = along the road; ragged inner edge
const sandEdgeTex = canvasTex(128, 256, (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) { const wob = 0.55 + 0.25 * Math.sin(y * 0.11) + 0.12 * Math.sin(y * 0.37 + 1) + 0.08 * Math.sin(y * 1.3);
    for (let x = 0; x < w; x++) { const u = x / w, a = clamp((wob - u) * 3.2 + 0.25, 0, 1) * (0.75 + Math.random() * 0.25), p = (y * w + x) * 4, v = 200 + Math.random() * 30;
      im.data[p] = v; im.data[p + 1] = v * 0.84; im.data[p + 2] = v * 0.6; im.data[p + 3] = a * 255; } }
  g.putImageData(im, 0, 0);
});
sandEdgeTex.colorSpace = THREE.SRGBColorSpace;
const sableFin = () => canvasTex(128, 512, (g, w, h) => { // sable pousse contre la bordure : lisiere souple qui se perd en grains
  const im = g.createImageData(w, h), T = 2 * Math.PI / h; for (let y = 0; y < h; y++) { const l = 0.42 + 0.16 * Math.sin(y * T) + 0.1 * Math.sin(y * T * 3 + 1) + 0.05 * Math.sin(y * T * 7 + 2);
    for (let x = 0; x < w; x++) { const u = x / w, k = clamp((l - u) / 0.42 + 0.35, 0, 1), a = k * k * (3 - 2 * k), p = (y * w + x) * 4, r = Math.random(), v = 0.9 + r * 0.16; im.data[p] = 196 * v; im.data[p + 1] = 172 * v; im.data[p + 2] = 138 * v; im.data[p + 3] = 235 * (a > 0.75 ? a : a * (Math.random() < 0.35 + a ? 1 : 0.35)); } }
  g.putImageData(im, 0, 0); });
const sandEdgeMat = new THREE.MeshStandardMaterial({ map: SOL_FIN ? sableFin() : sandEdgeTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
const markMat = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const bldMat = new THREE.MeshStandardMaterial({ map: facadeTex, vertexColors: true, roughness: 0.85, emissiveMap: litTex, emissive: 0xffffff, emissiveIntensity: 0 });
pbr(bldMat, 'worn_plaster_wall', { diff: false, normal: 0.7 });
// le sable remonte sur le pied des murs, la pluie et la poussiere laissent des coulures, les toits-terrasses sont en beton brut
bldMat.onBeforeCompile = (sh) => {
  sh.vertexShader = 'varying vec3 vWP; varying float vUp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
    vWP = (modelMatrix * vec4(transformed, 1.)).xyz; vUp = normal.y;`);
  sh.fragmentShader = `varying vec3 vWP; varying float vUp;
float bh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float along = vWP.x + vWP.z;
    if (vUp > .5 && vWP.y > 3.5) { // toit : beton gris-beige taches (pas les baches des boutiques, plus bas)
      float n = bn(vWP.xz * .35) * .6 + bn(vWP.xz * 2.1) * .4;
      diffuseColor.rgb = mix(vec3(.62,.58,.52), vec3(.78,.74,.66), n) * mix(.85, 1.05, bn(vWP.xz * 9.));
    } else if (vUp < .5) {
      float streak = bn(vec2(along * 1.3, vWP.y * .06)) * bn(vec2(along * 4.1, vWP.y * .25));
      diffuseColor.rgb *= 1. - streak * .28;
      float foot = 1. - smoothstep(.0, 1.1 + bn(vec2(along * .7, 0.)) * .9, vWP.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5,.4,.29), foot * .4);
    }`);
};
const decoMat = VOLUME ? matiere(canvasTex) : null; facades(bldMat, { soleil: VOLUME ? sunDir : null }); bldMat.userData.nightI = 1.15; nightMats.push(bldMat);
// Plateau office blocks (banks, ministries, hotels): tinted curtain walls with stone spandrels between floors
const glassTex = canvasTex(512, 512, (g) => {
  for (let fy = 0; fy < 4; fy++) { const y = fy * 128;
    const grd = g.createLinearGradient(0, y, 0, y + 100); grd.addColorStop(0, '#8fb3bf'); grd.addColorStop(0.5, '#4d6f7c'); grd.addColorStop(1, '#2c434d');
    g.fillStyle = grd; g.fillRect(0, y, 512, 100);
    g.fillStyle = '#d9d2c4'; g.fillRect(0, y + 100, 512, 28); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y + 100, 512, 3);
    for (let x = 0; x < 512; x += 64) { g.fillStyle = '#c9c3b6'; g.fillRect(x, y, 5, 100); }
    for (let k = 0; k < 6; k++) if (Math.random() < 0.5) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(((Math.random() * 8) | 0) * 64 + 5, y, 59, 100); } // stores baissés
  }
  g.fillStyle = '#fff'; g.fillRect(0, 496, 24, 16);
});
const glassBldMat = new THREE.MeshStandardMaterial({ map: glassTex, vertexColors: true, roughness: 0.2, metalness: 0.55, emissiveMap: litTex, emissive: 0xffffff, emissiveIntensity: 0 });
glassBldMat.userData.nightI = 1.2; nightMats.push(glassBldMat);
// beton : grain fin, joints de coffrage, coulures sombres qui descendent, taches ; une seule texture de 512 px pour 3 m
const betonTex = canvasTex(512, 512, (g, w, h) => { noise(g, w, h, '#ecebe7', 0.16, 30000);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${pick(['70,66,60', '120,112,100', '255,255,250'])},.05)`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, rand(20, 90), rand(14, 60), Math.random() * 3, 0, 7); g.fill(); }
  for (const y of [0, 256]) { g.fillStyle = 'rgba(60,56,50,.16)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y + 2, w, 1); }
  for (let i = 0; i < 46; i++) { const x = Math.random() * w, y = Math.random() * h, l = rand(40, 260), lw = rand(1.5, 7), gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(58,54,48,${rand(0.06, 0.16).toFixed(2)})`); gr.addColorStop(1, 'rgba(58,54,48,0)'); g.fillStyle = gr; g.fillRect(x, y, lw, l); if (y + l > h) g.fillRect(x, y - h, lw, l); }
  for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(40,38,34,.22)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rand(0.6, 1.6), 0, 7); g.fill(); } }); // bulles du beton
const concreteMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: betonTex });
const haloMat = matiereHalo(THREE); haloMat.visible = false; const haloGeo = new THREE.PlaneGeometry(2, 2);
const lampMat = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xffd9a0, emissiveIntensity: 0 }); lampMat.userData.nightI = 6; nightMats.push(lampMat);
const poleMat = new THREE.MeshStandardMaterial({ color: 0x777b80, roughness: 0.5, metalness: 0.6 });
const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x7d6446, roughness: 1 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f7d34, roughness: 0.9, side: THREE.DoubleSide });
const woodPoleMat = new THREE.MeshStandardMaterial({ color: 0x5b4632, roughness: 1 });
const wireMat = new THREE.LineBasicMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.85 });
const tankMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
const dishMat = new THREE.MeshStandardMaterial({ color: 0xdcdcd6, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide });
const rebarMat = new THREE.LineBasicMaterial({ color: 0x6b3d22 });
const clothMat = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide });
const bougMat = new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }); // bougainvillier qui deborde des murs
// wind: vertex sway above a base height, phase from the instance position so neighbours don't move in lockstep
const windT = { value: 0 };
const arbres = creerArbres({ THREE, mergeGeometries, renderer, qualite: qIdx });
const usure = creerUsure({ THREE, canvasTex, surfaceY: (x, z, y) => surfaceY(x, z, y), sunDir, detail: SOL_FIN }); scene.add(usure.vol); const rue = creerRue({ THREE, canvasTex });
const bordDeMer = (x, z) => [[60, 0], [-60, 0], [0, 60], [0, -60], [110, 0], [-110, 0]].some(([a, b]) => isWater(x + a, z + b));
function windy(mat, base, amp) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uWT = windT;
    sh.vertexShader = 'uniform float uWT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 ip = vec2(0.);
      #ifdef USE_INSTANCING
        ip = instanceMatrix[3].xz;
      #endif
      float wh = max(transformed.y - ${base.toFixed(2)}, 0.) * ${amp.toFixed(4)}, gust = .6 + .4 * sin(uWT * .35 + ip.x * .004);
      transformed.x += wh * gust * (sin(uWT * 1.7 + ip.x * .13) + .35 * sin(uWT * 4.3 + ip.y * .31 + transformed.y));
      transformed.z += wh * gust * .6 * cos(uWT * 1.3 + ip.y * .11);`);
  };
}
const pitchTex = canvasTex(256, 384, (g, w, h) => { noise(g, w, h, '#cdb083', 0.18, 9000); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; const m = 20; g.strokeRect(m, m, w - 2 * m, h - 2 * m); g.beginPath(); g.moveTo(m, h / 2); g.lineTo(w - m, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.stroke(); g.strokeRect(w / 2 - 50, m, 100, 46); g.strokeRect(w / 2 - 50, h - m - 46, 100, 46); }, false);
const pitchMat = new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 });
const players = [];
const bushMat = new THREE.MeshStandardMaterial({ color: 0x4d6b2c, roughness: 1, flatShading: true });
const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
const neemMat = new THREE.MeshStandardMaterial({ color: 0x56783a, roughness: 1, flatShading: true });
windy(leafMat, 7.5, 0.06); windy(palmTrunkMat, 3, 0.012); windy(neemMat, -3, 0.035); windy(grassMat, 0, 0.12); windy(bushMat, 0, 0.05);

// ground
const ground = new THREE.Mesh(grilleSol(8000, 1), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 }));
ground.geometry.attributes.uv.array.forEach((v, i, a) => a[i] = v * 600);
pbr(ground.material, 'sand_02', { normal: 0.8, tint: new THREE.Color(2.37, 2.54, 2.83) }); // la photo de sable est tres sombre : ramenee a l'ocre de Dakar
const groundOff = { value: new THREE.Vector2() }; // the 8 km ground plane follows the player (Touba is 170 km away)
{ const gm = ground.material, gravel = { value: null };
  texLoader.load('textures/gravelly_sand_diff.jpg', (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO(); gravel.value = t; gm.defines = { GRAVEL: 1 }; gm.needsUpdate = true; });
  gm.onBeforeCompile = (sh) => {
    sh.uniforms.tGravel = gravel; sh.uniforms.uGOff = groundOff;
    sh.fragmentShader = `uniform sampler2D tGravel; uniform vec2 uGOff;
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
`
      + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      #ifdef GRAVEL
        vec2 wp = (vMapUv + uGOff) * 0.06;
        float m = smoothstep(.45, .7, gn(wp) * .7 + gn(wp * 3.7) * .3);
        vec3 gv = texture2D(tGravel, (vMapUv + uGOff) * 0.8).rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, gv * vec3(.95, 1.5, 2.45), m);
        diffuseColor.rgb *= mix(.9, 1.06, gn(wp * 9.));
      #endif`);
  }; }
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
// sea
if (waterPoly) {
  const shape = new THREE.Shape(waterPoly.map(([x, z]) => new THREE.Vector2(x, -z)));
  const wg = new THREE.ShapeGeometry(shape); wg.rotateX(-Math.PI / 2);
  const wn = new THREE.TextureLoader().load('models/waternormals.jpg'); wn.wrapS = wn.wrapT = THREE.RepeatWrapping; wn.repeat.set(1, 1);
  const uvs = []; const p = wg.attributes.position; for (let i = 0; i < p.count; i++) uvs.push(p.getX(i) / 40, p.getZ(i) / 40);
  wg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  var waterMat = new THREE.MeshStandardMaterial({ color: 0x0f4f78, roughness: 0.08, metalness: 0.2, normalMap: wn, normalScale: new THREE.Vector2(0.6, 0.6) });
  waterMat.defines = { ...waterMat.defines, SANS_RELIEF: 1 }; habillerMer(waterMat);
  const water = new THREE.Mesh(wg, waterMat); water.position.y = 0.12; scene.add(water);
  var eauVoitures = creerEau({ THREE, scene, n: 300, fond: 0.24 }), gouttes = creerGouttes({ THREE, scene });
  plage = creerPlage({ THREE, scene, renderer, qualite: qIdx, surfaceY, isWater, waterMat, sunDir, arbres, eau: eauVoitures, gouttes });
  var fauneMer = creerFauneMer({ THREE, scene, cote }), pirogues = creerPirogues({ THREE, scene, cote, calme: (x, z) => !devantPlage(x, z), petit: !qIdx });
}

// ---------------- Chunks ----------------
const chunks = new Map();
const colliders = new Map(); // ckey -> [{pts,minx,maxx,minz,maxz}]
const outsideDakar = x => x > 40000;

// ---------------- Styles de quartier ----------------
// Each part of town has its own look (from street-level photos): the colonial Plateau in ochre and white with
// shops at every ground floor, the Medina's bright paints and half-built storeys, the Sicap/HLM estates of
// identical pastel R+1 houses, villas hidden behind white walls and bougainvillea in Fann/Mermoz/Almadies,
// raw cement-block banlieue in Pikine/Guediawaye, and the low sand-coloured walled compounds of Touba and Diourbel.
// h = storeys [min, max), shops/roof/chantier/wall = probabilities, bare = unpainted parpaing.
const BARE = 0xaaa59b;
const STYLES = {
  plateau: { sand: 0, pal: [0xf1efea, 0xd9a35e, 0xe6e6e2, 0xbf8d78, 0x9fc0d0, 0xe9d3a4, 0xc9d0cd, 0xd98f78, 0xeeeae0], h: [4, 13], shops: 0.85, roof: 0.15, chantier: 0, bare: 0, wall: 0 },
  medina: { sand: 0.15, pal: [0xefece4, 0xd9a24a, 0x8fc0c4, 0xc9705a, 0xe9e7e0, 0xe0b98a, 0x9dbf9a, 0xe2a79a, 0x7fa9cc, 0xe8d19a], h: [2, 6.5], shops: 0.72, roof: 0.9, chantier: 0.12, bare: 0.04, wall: 0 },
  sicap: { sand: 0.1, pal: [0xe9cf98, 0xf0ede5, 0xb7cfae, 0xdba07e, 0xa9c6d6, 0xe8e4da, 0xd8a95c], h: [2, 4.8], shops: 0.3, roof: 0.45, chantier: 0.2, bare: 0.05, wall: 0.55, wallPal: [0xf3efe6, 0xe8dcc0, 0xe5c99a] },
  villa: { sand: 0.15, pal: [0xf4f3ef, 0xe9e4da, 0xdfcfae, 0xf1efea, 0xcdbfa8, 0xd9c3b2, 0xe4e8e8], h: [2, 4.6], shops: 0.08, roof: 0.35, chantier: 0.08, bare: 0, wall: 0.95, wallPal: [0xf7f4ee, 0xf1ebe0, 0xe6dccb], boug: 0.7 },
  banlieue: { sand: 0.7, pal: [0xeeebe3, 0xdcb277, 0xc98a5c, 0xa8c9c4, 0xe9d2a2, 0xf0eee8, 0xc7bdac, 0xd59b34, 0xb9653a, 0x9db9d0], h: [2, 5.2], shops: 0.6, roof: 0.6, chantier: 0.2, bare: 0.12, wall: 0.35, wallPal: [BARE, 0xd8c7a6] },
  touba: { sand: 0.9, pal: [0xdcae7f, 0xe7c79a, 0xcd9468, 0xefe0c4, 0xe3b9a0, 0xd6c3a2], h: [1, 2.25], shops: 0.3, roof: 0.6, chantier: 0.5, bare: 0.3, wall: 0.8, wallPal: [0xdcae7f, 0xe7c79a, BARE, 0xefe0c4] },
  diourbel: { sand: 0.6, pal: [0xe2c48e, 0xd9a877, 0xefe2c9, 0xc98f6a, 0xd8c2a0, 0xb9cfb0], h: [1, 2.4], shops: 0.35, roof: 0.6, chantier: 0.4, bare: 0.25, wall: 0.65, wallPal: [0xe2c48e, 0xefe2c9, BARE] },
  rufisque: { sand: 0.3, pal: [0xe3b878, 0xd08a62, 0xf0e2c8, 0xbfd0c8, 0xe9c98f, 0xc3764f], h: [1, 3], shops: 0.6, roof: 0.6, chantier: 0.25, bare: 0.1, wall: 0.2, wallPal: [0xf0e2c8] },
  village: { sand: 1, pal: [0xd8c2a0, 0xe0c9a0, 0xc9a57a, 0xe6d5b8], h: [1, 1.6], shops: 0.1, roof: 0.4, chantier: 0.3, bare: 0.4, wall: 0.7, wallPal: [0xd8c2a0, BARE] },
};
// anchors: [place name or [lat, lon], style, radius m]; the nearest anchor (relative to its radius) wins
const ZONES = [
  ['Dakar-Plateau', 'plateau', 1500], ['Rebeuss', 'medina', 700], ['Medina', 'medina', 1100], ['Gueule Tapée', 'medina', 700], ['Fass Delorme', 'medina', 600],
  ['Colobane', 'medina', 700], ['HLM Fass', 'sicap', 500], ['Point E', 'villa', 650], ['Fann Résidence', 'villa', 700], ['Fann', 'villa', 500], ['Fann Mermoz', 'villa', 500],
  ['Mermoz', 'villa', 900], ['Sacré Coeur', 'villa', 800], ['Almadies', 'villa', 1600], ['Ngor', 'villa', 900], ['Mamelles', 'villa', 900], ['Ouakam', 'banlieue', 900],
  ['Amitié', 'sicap', 700], ['Liberté', 'sicap', 1100], ['HLM', 'sicap', 800], ['Biscuiterie', 'sicap', 600], ['Castor', 'sicap', 600], ['Derklé', 'sicap', 600],
  ['Hann Bel-Air', 'banlieue', 1200], ['Grand Yoff', 'banlieue', 1100], ['Arafat', 'banlieue', 600], ['Cité Millionnaire', 'banlieue', 500], ['Yoff', 'medina', 1300],
  ['Patte d\'Oie', 'sicap', 700], ['Parcelles Assainies', 'banlieue', 2200], ['Pikine', 'banlieue', 3500], ['Guédiawaye', 'banlieue', 3000], ['Thiaroye', 'banlieue', 2500],
  ['Yeumbeul', 'banlieue', 2500], ['Keur Massar', 'banlieue', 3000], ['Malika', 'banlieue', 2000], ['Rufisque', 'rufisque', 2500], ['Bargny', 'village', 2000],
  ['Touba', 'touba', 7000], ['Mbacké', 'touba', 3500], ['Diourbel', 'diourbel', 4000], ['Bambey', 'diourbel', 2500], ['Thiès', 'diourbel', 4500],
].map(([n, s, r]) => { const p = typeof n === 'string' ? places.find(q => q.name === n) : (([x, z]) => ({ x, z }))(ll(...n)); return p && { x: p.x, z: p.z, s: STYLES[s], r }; }).filter(Boolean);
function styleAt(x, z) {
  let best = null, bd = 1;
  for (const a of ZONES) { const d = Math.hypot(a.x - x, a.z - z) / a.r; if (d < bd) { bd = d; best = a.s; } }
  return best || (outsideDakar(x) ? STYLES.village : STYLES.banlieue);
}
const storeys = st => Math.max(1, (rand(st.h[0], st.h[1])) | 0);
const styleFacade = (st, c, h) => c === BARE ? STYLE.brut : st === STYLES.plateau ? (h > 15 && Math.random() < 0.6 ? STYLE.bureau : Math.random() < 0.4 ? STYLE.moderne : STYLE.logement) : st === STYLES.villa ? STYLE.moderne : Math.random() < 0.22 ? STYLE.moderne : STYLE.logement;
// la salete d'un immeuble (0 neuf, 1 abime) voyage dans la longueur de ses normales, sans attribut de plus ; les quartiers riches sont mieux tenus
function salir(B, de, x, z) { const k = Math.random(), p = 0.62 - 0.35 * saleAt(x, z), s = k < p ? 0 : k < p + 0.26 ? 0.4 : 1, m = 0.5 + 0.5 * s; for (const [G, a] of [[B, de[0]], [B.shop, de[1]]]) for (let i = a; i < G.nor.length; i++) G.nor[i] *= m; }
const teinter = (c) => { const t = new THREE.Color(c), k = rand(0.8, 0.92), l = t.r * 0.3 + t.g * 0.59 + t.b * 0.11, v = Math.max(0, Math.max(t.r, t.g, t.b) - Math.min(t.r, t.g, t.b) - 0.22) * 0.75; t.r += (l - t.r) * v; t.g += (l - t.g) * v; t.b += (l - t.b) * v; // peinture passee par le soleil : les teintes vives s'adoucissent
  return t.setRGB(Math.min(1, t.r * k * rand(0.97, 1.03)), Math.min(1, t.g * k), Math.min(1, t.b * k * rand(0.95, 1.05))).getHex(); }; // chaque maison a sa nuance
const facadeOf = st => Math.random() < st.bare ? BARE : teinter(pick(st.pal));
// murs de cloture around a compound: each footprint edge pushed out by `m`, gap for the gate on the road side
function addCompoundWall(B, cols, BG, pts, st, others) {
  if (pts.length > 8) return;
  let area = 0; for (let i = 0; i < pts.length; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length]; area += x1 * z2 - x2 * z1; }
  const col = pick(st.wallPal || [0xf3efe6]), H = st.boug ? rand(2.4, 3) : rand(1.9, 2.5), m0 = rand(1.8, 3.4);
  // a wall point is free if it is off the carriageway (sidewalk is fine) and not inside another building
  const free = (x, z) => !roadOverlap(x, z, -0.3) && !isWater(x, z) && !others.some(c => c.pts !== pts && x > c.minx && x < c.maxx && z > c.minz && z < c.maxz && inPoly(x, z, c.pts));
  let gate = -1, gd = 1e9; // gate on the edge facing the nearest road
  pts.forEach(([x, z], i) => { const [x2, z2] = pts[(i + 1) % pts.length], n = nearestRoad((x + x2) / 2, (z + z2) / 2, 0); if (n && n.d < gd) { gd = n.d; gate = i; } });
  for (let i = 0; i < pts.length; i++) {
    const [px, pz] = pts[i], [qx, qz] = pts[(i + 1) % pts.length], dx = qx - px, dz = qz - pz, L0 = Math.hypot(dx, dz); if (L0 < 2) continue;
    const ux = dx / L0, uz = dz / L0, s = area > 0 ? 1 : -1, nx = uz * s, nz = -ux * s, rot = Math.atan2(-dz, dx); // outward normal
    // the yard is narrower where the street or a neighbour is close: try the full setback, then smaller ones
    let m = 0; for (const t of [m0, m0 * 0.6, 1]) { const ok = [0, 0.5, 1].every(f => free(px + dx * f + nx * t, pz + dz * f + nz * t)); if (ok) { m = t; break; } }
    if (!m) continue;
    const ax = px + nx * m - ux * m, az = pz + nz * m - uz * m, L = L0 + 2 * m; // run to the corners
    const parts = i === gate && L > 6 ? [[0, L / 2 - 1.6], [L / 2 + 1.6, L]] : [[0, L]];
    if (parts.length > 1) { // portail en tole (rouge, noir, gris, vert, bleu) entre deux piliers
      const gx0 = ax + ux * (L / 2 - 1.6), gz0 = az + uz * (L / 2 - 1.6), gx1 = ax + ux * (L / 2 + 1.6), gz1 = az + uz * (L / 2 + 1.6);
      if (free(gx0, gz0) && free(gx1, gz1)) { strip(B, gx0, gz0, gx1, gz1, 0, 0.05, H - 0.05, 0.05, pick([0x8e1f1f, 0x1f1f22, 0x6b7076, 0x2f6b43, 0x274b7a, 0xb8b2a6]), 'lrt');
        const ox = -uz * 0.1, oz = ux * 0.1, gp = [[gx0 + ox, gz0 + oz], [gx1 + ox, gz1 + oz], [gx1 - ox, gz1 - oz], [gx0 - ox, gz0 - oz]];
        cols.push({ pts: gp, minx: Math.min(gx0, gx1) - 0.1, maxx: Math.max(gx0, gx1) + 0.1, minz: Math.min(gz0, gz1) - 0.1, maxz: Math.max(gz0, gz1) + 0.1 }); }
    }
    for (const [s0, s1] of parts) {
      const x0 = ax + ux * s0, z0 = az + uz * s0, x1 = ax + ux * s1, z1 = az + uz * s1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      if (!free(x0, z0) || !free(x1, z1)) continue;
      addBox(B, mx, 0, mz, s1 - s0, H, 0.22, rot, col);
      for (let d = 0; d <= s1 - s0 + 0.01; d += (s1 - s0) / Math.max(1, Math.round((s1 - s0) / 3.2))) addBox(B, x0 + ux * d, 0, z0 + uz * d, 0.42, H + 0.25, 0.42, rot, col); // pilastres
      addBox(B, mx, H, mz, s1 - s0 + 0.1, 0.12, 0.34, rot, 0xe9e4da); // chaperon
      const ox = -uz * 0.15, oz = ux * 0.15, wp = [[x0 + ox, z0 + oz], [x1 + ox, z1 + oz], [x1 - ox, z1 - oz], [x0 - ox, z0 - oz]];
      cols.push({ pts: wp, minx: Math.min(x0, x1) - 0.2, maxx: Math.max(x0, x1) + 0.2, minz: Math.min(z0, z1) - 0.2, maxz: Math.max(z0, z1) + 0.2 });
      if (st.boug && Math.random() < st.boug) for (let d = rand(0.5, 2); d < s1 - s0; d += rand(2.5, 6)) BG.push([x0 + ux * d, H, z0 + uz * d]);
    }
  }
}

// sand blown onto the carriageway edge: strip from `o1` (inner, fades out) to `o0` (curb side), both sides
function sandEdge(E, pts, cum, i, o0, o1, y) {
  const n = pts.length, norm = k => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)]; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; };
  const [ax, az] = pts[i], [bx, bz] = pts[i + 1], na = norm(i), nb = norm(i + 1), va = cum[i] / (SOL_FIN ? 17 : 5), vb = cum[i + 1] / (SOL_FIN ? 17 : 5);
  for (const s of [1, -1]) {
    const q = [[ax + na[0] * o0 * s, az + na[1] * o0 * s, 0, va], [ax + na[0] * o1 * s, az + na[1] * o1 * s, 1, va], [bx + nb[0] * o1 * s, bz + nb[1] * o1 * s, 1, vb], [bx + nb[0] * o0 * s, bz + nb[1] * o0 * s, 0, vb]];
    for (const k of ((s > 0) !== SOL_FIN ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2])) E.push([...q[k], y]);
  }
}
// petites rues de quartier en paves de beton autobloquants (1 : gris, 2 : gris et rouge)
const cPave = { r: 0, g: 0, b: 0 };
function estPavee(r, ri) { if (r.pv !== undefined) return r.pv; const h = (Math.imul(ri + 7, 2654435761) >>> 0) % 1000 / 1000 * (r.course ? 0.75 : 1); return r.pv = !cite && r.t >= 5 && r.t <= 8 && !r.y && !r.tun && h < 0.45 ? (h < 0.24 ? 2 : 1) : 0; }
function ribbon(pos, col, uv, pts, i0, i1, half, y, color, ys, trav = 0) { // trav : demi-largeur, ecrite dans la couleur avec la place en travers
  // emits quads for segments i0..i1-1 of polyline pts with mitered normals; ys = optional lift per point (bridges)
  const n = pts.length;
  const norm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; };
  for (let i = i0; i < i1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], na = norm(i), nb = norm(i + 1);
    const v = [[ax + na[0] * half, az + na[1] * half], [ax - na[0] * half, az - na[1] * half], [bx - nb[0] * half, bz - nb[1] * half], [bx + nb[0] * half, bz + nb[1] * half]];
    const ya = y + (ys ? ys[i] : 0), yb = y + (ys ? ys[i + 1] : 0), n2 = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 12)), mx = (p, q, t) => p + (q - p) * t;
    for (let c = 0; c < n2; c++) { const s = c / n2, e = (c + 1) / n2;
      for (const k of [0, 1, 2, 0, 2, 3]) { const t = k < 2 ? s : e, g = k === 0 || k === 3, a = g ? v[0] : v[1], b = g ? v[3] : v[2], X = mx(a[0], b[0], t), Z = mx(a[1], b[1], t); pos.push(X, mx(ya, yb, t), Z); uv.push(X / 6, Z / 6); if (trav) col.push(color.r, 100 + trav, 100 + (g ? trav : -trav)); else col.push(color.r, color.g, color.b); } }
  }
}
// trottoir : deux bandes de chaque cote, jamais sous la chaussee ni sur une autre rue (dans les pentes elles ressortaient au travers)
const aBandes = r => r.ban ??= r.t >= 2 && r.t <= 4 && r.side > 0.9 && !outsideDakar(r.pts[0][0]) && (Math.imul(Math.round(r.pts[0][0] * 7 + r.pts[0][1] * 13), 2654435761) >>> 0) % 100 < 65; // paves a larges bandes rouges et creme
const trottoirNeuf = r => EPOQUE === '2133' && !r.pv && r.t >= 1 && r.t <= 8 && r.side > 0.9 && (r.sol33 ??= [...(r.name || r.t + '')].reduce((a, c) => a * 33 + c.charCodeAt(0) | 0, 5) % 5 > 1 ? 30 : 20); // 30 : briques orangees, 20 : // 2133 : grandes dalles claires, bande jaune et orange au bord
function cotes(S, r, i, y, c) {
  const p = r.pts, n = p.length, nor = k => { const a = p[Math.max(0, k - 1)], b = p[Math.min(n - 1, k + 1)], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; };
  const [ax, az] = p[i], [bx, bz] = p[i + 1], na = nor(i), nb = nor(i + 1), L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 6)), hw = r.w / 2, neuf = trottoirNeuf(r), dal = SOL_FIN && !r.pv, ban = !dal && !neuf && aBandes(r);
  for (const g of [1, -1]) for (let k = 0; k < m; k++) {
    const P = (t, o) => [ax + (bx - ax) * t + (na[0] + (nb[0] - na[0]) * t) * o * g, az + (bz - az) * t + (na[1] + (nb[1] - na[1]) * t) * o * g], s = k / m, e = (k + 1) / m, c0 = P((s + e) / 2, hw + 0.5), c1 = P((s + e) / 2, hw + r.side); if (crossesRoad(r, c0[0], c0[1]) || crossesRoad(r, c1[0], c1[1]) || surCouloir(...c0) || surCouloir(...c1)) continue; // le couloir du BRT remplace le trottoir
    const q = [P(s, hw - 0.12), P(e, hw - 0.12), P(e, hw + r.side), P(s, hw + r.side)];
    for (const v of g > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { S.pos.push(q[v][0], y, q[v][1]); if (dal || neuf) S.uv.push((r.cum[i] + L * (v === 1 || v === 2 ? e : s)) / 6, (v > 1 ? r.side : -0.12) / 6); else S.uv.push(q[v][0] / 6, q[v][1] / 6); S.col.push(ban ? 10 + r.cum[i] + L * (v === 1 || v === 2 ? e : s) : c.r, c.g + (dal && !neuf ? 4 : 0), neuf ? neuf : c.b); }
  }
}
// prism along a road segment: lateral offset o, half width hw, top/bottom heights at each end (sloped decks and ramps)
function prism(B, ax, az, bx, bz, o, hw, ta, tb, ba, bb, colHex) {
  const L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, c = new THREE.Color(colHex);
  const P = (x, z, s, y) => [x + nx * (o + s * hw), y, z + nz * (o + s * hw)];
  const A0 = P(ax, az, -1, ba), A1 = P(ax, az, 1, ba), A2 = P(ax, az, 1, ta), A3 = P(ax, az, -1, ta), B0 = P(bx, bz, -1, bb), B1 = P(bx, bz, 1, bb), B2 = P(bx, bz, 1, tb), B3 = P(bx, bz, -1, tb);
  const quad = (s, r, q, p) => { const e1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e2 = [s[0] - p[0], s[1] - p[1], s[2] - p[2]]; let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    for (const v of [p, q, r, p, r, s]) { B.pos.push(...v); B.nor.push(...n); if (Math.abs(n[1]) > 0.6) B.uv.push((v[0] * ux + v[2] * uz) / 4, (v[0] * nx + v[2] * nz) / 4); else B.uv.push((v[2] * n[0] - v[0] * n[2]) / 3, v[1] / 3); B.col.push(c.r, c.g, c.b); } }; // uv en metres : le beton garde sa texture (coffrage, coulures)
  quad(A0, B0, B3, A3); quad(B1, A1, A2, B2); quad(A3, B3, B2, A2); quad(A1, B1, B0, A0); quad(A1, A0, A3, A2); quad(B0, B1, B2, B3);
}
// is this vertex of road r inside another road's carriageway? (junctions: no sand strip across the crossing street)
function crossesRoad(r, x, z) {
  { const s = troncons(x, z);
    for (let j = 0; j < s.length; j += 2) { const o = roads[s[j]]; if (o === r || o.t > 8 && o.t !== 10) continue; const k = s[j + 1];
      if (o.y && Math.max(o.y[k], o.y[k + 1]) > 3) continue; // passes overhead
      const [ax, az] = o.pts[k], [bx, bz] = o.pts[k + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1);
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) < o.w / 2 + 0.2) return true; } }
  return false;
}
// passages pietons d'une rue : a l'entree et a la sortie des carrefours, et au milieu des longs troncons. Calcule une fois par rue.
function passages(r) {
  if (r.pas) return r.pas; r.pas = []; if (r.t < 1 || r.t > 6 || r.tun || r.w < 5) return r.pas;
  const fin = r.cum[r.cum.length - 1], ou = (s) => { let i = 0; while (i < r.cum.length - 2 && r.cum[i + 1] <= s) i++; const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, d = s - r.cum[i]; return { i, d, x: ax + (bx - ax) * d / L, z: az + (bz - az) * d / L, ux: (bx - ax) / L, uz: (bz - az) / L, y: r.y ? Math.max(r.y[i], r.y[i + 1]) : 0 }; };
  const croise = (o) => { const l = troncons(o.x, o.z); let m = 0; for (let j = 0; j < l.length; j += 2) { const q = roads[l[j]]; if (q === r || q.t > 6 || q.tun) continue; const k = l[j + 1], [ax, az] = q.pts[k], [bx, bz] = q.pts[k + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1; if (Math.abs(dx * o.uz - dz * o.ux) / L < 0.6 || q.y && Math.max(q.y[k], q.y[k + 1]) > 0.5) continue;
    const t = clamp(((o.x - ax) * dx + (o.z - az) * dz) / (L * L), 0, 1); if (Math.hypot(o.x - ax - dx * t, o.z - az - dz * t) < q.w / 2 + 0.3) m = Math.max(m, 10 - q.t); } return m; };
  const poser = (s, sens, force) => { if (s < 1 || s > fin - 1) return; const o = ou(s); if (o.y > 0.05 || crossesRoad(r, o.x, o.z) || r.pas.some(q => Math.abs(q.s - s) < 11)) return; r.pas.push({ s, sens, i: o.i, d: o.d, stop: force > 10 - r.t }); };
  let avant = croise(ou(0)); for (let s = 2; s < fin; s += 2) { const o = croise(ou(s)); if (!!o !== !!avant) { const f = o || avant; if (f >= 6 || (Math.imul(s + r.t * 97 | 0, 2654435761) >>> 0) % 100 < (f >= 5 ? 75 : r.t >= 5 && f >= 4 ? 45 : 18)) poser(o ? s - 4.4 : s + 2.6, o ? 1 : -1, f); } avant = o; }
  if (r.t >= 2 && r.t <= 4) { const l = [0, ...r.pas.map(q => q.s), fin]; for (let j = 0; j + 1 < l.length; j++) if (l[j + 1] - l[j] > 240) for (let s = l[j] + 120; s < l[j + 1] - 90; s += 170) poser(s, 0, 0); }
  return r.pas;
}
// a moins de `pad` metres du bord d'une rue de circuit : rien de solide ne s'y pose
// le trace adouci coupe les virages, parfois sur le trottoir : cases de 24 m des points de piste [x, z, demi-largeur], la meme largeur que dans creerPiste
const tracesPiste = new Map(), cleTrace = (a, b) => a * 65536 + b;
for (const c of window.CIRCUITS || []) { if (c.id === 'plage') continue; const p = LG.pts[c.id] || c.pts; for (let i = 2; i < p.length; i += 2) { const ax = p[i - 2], az = p[i - 1], bx = p[i], bz = p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
  for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, c2 = cleTrace(Math.floor(x / 24), Math.floor(z / 24)); let l = tracesPiste.get(c2); if (!l) tracesPiste.set(c2, l = []); l.push([x, z, 0]); } } }
function surTrace(x, z, pad) {
  const gx = Math.floor(x / 24), gz = Math.floor(z / 24), ok = r => r.t <= 6 || r.t === 10;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = tracesPiste.get(cleTrace(gx + a, gz + b)); if (l) for (const q of l) { const d = Math.hypot(x - q[0], z - q[1]); if (d > 9 + pad) continue;
    if (!q[2]) { const nr = nearestRoad(q[0], q[1], 0, ok) || nearestRoad(q[0], q[1], 1, ok); q[2] = nr ? clamp(nr.r.w / 2, 3.5, 9) : 4; } if (d < q[2] + pad) return true; } }
  return false;
}
// BRT : couloir du terre-plein central, garde libre comme une piste ; les quais sont des obstacles de leur case
let brt = null; const quaisBRT = new Map(), ligneBRT = tracerBRT((x, z, m) => { const l = troncons(x, z); for (let j = 0; j < l.length; j += 2) { const r = roads[l[j]]; if (r.t === 9) continue; const i = l[j + 1], [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r.w / 2 + m) return false; } return !isWater(x, z); }, surTrace);
for (const q of ligneBRT.quais) { const k = ckey(cellOf(q.x), cellOf(q.z)); let l = quaisBRT.get(k); if (!l) quaisBRT.set(k, l = []); const xs = q.pts.map(p => p[0]), zs = q.pts.map(p => p[1]); l.push({ pts: q.pts, minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) }); }
for (const q of ligneBRT.couloir) { const k = cleTrace(Math.floor(q[0] / 24), Math.floor(q[1] / 24)); let l = tracesPiste.get(k); if (!l) tracesPiste.set(k, l = []); l.push(q); }
// le couloir du BRT reste vide pendant une course : ni banderole ni borne dedans
const casesBRT = new Map(); ligneBRT.couloir.forEach((q, i, l) => { const v = l[i + 1], lie = v && Math.hypot(v[0] - q[0], v[1] - q[1]) < 7, k = cleTrace(Math.floor(q[0] / 24), Math.floor(q[1] / 24)); let c = casesBRT.get(k); if (!c) casesBRT.set(k, c = []); c.push([q[0], q[1], q[2], lie ? v[0] - q[0] : 0, lie ? v[1] - q[1] : 0]); });
function surCouloir(x, z, pad = 0.2) { const a = Math.floor(x / 24), b = Math.floor(z / 24); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of casesBRT.get(cleTrace(a + i, b + j)) || []) { const t = clamp(((x - q[0]) * q[3] + (z - q[1]) * q[4]) / (q[3] * q[3] + q[4] * q[4] || 1), 0, 1); if (Math.hypot(x - q[0] - q[3] * t, z - q[1] - q[4] * t) < q[2] + pad) return true; } return false; }
const eBRT = { piste: null, pas: 4, autos: [] }; function busCourse(k) { eBRT.piste = k.piste; eBRT.pas = PAS; eBRT.autos = [[k.prog, Math.hypot(player.vx, player.vz)], ...k.adv.map(a => [a.s / PAS, a.v || 0])]; return eBRT; }
function presCircuit(x, z, pad) { if (surTrace(x, z, pad)) return true; const l = troncons(x, z); for (let j = 0; j < l.length; j += 2) { const q = roads[l[j]]; if (!q.course) continue; const k = l[j + 1], [ax, az] = q.pts[k], [bx, bz] = q.pts[k + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < q.w / 2 + pad) return true; } return false; }
const surPassage = (r, s) => r.pas && r.pas.some(q => Math.abs(q.s - s) < 3.4);
// peinture d'un passage : bandes, ligne d'arret, fleches ; et ses panneaux et potelets, ajoutes a la liste RU
function peindrePassage(M, RU, r, i, y, q, blanc) {
  const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, hw = r.w / 2, P = (d, o) => [ax + ux * d - uz * o, az + uz * d + ux * o], yy = y + 0.022;
  const trait = (d0, d1, o, l) => ribbon(M.pos, M.col, M.uv, [P(d0, o), P(d1, o)], 0, 1, l, yy, blanc), nb = Math.max(3, Math.floor((r.w - 0.8) / 1.05)), x0 = -(nb - 1) * 0.525;
  for (let k = 0; k < nb; k++) trait(q.d - 1.6, q.d + 1.6, x0 + k * 1.05, 0.26);
  const sens = q.sens ? [q.sens] : [1, -1];
  for (const g of sens) { if (r.ow && g < 0) continue; const e = q.d - g * 3.1, a = r.ow ? -hw + 0.5 : 0.25, b = hw - 0.5; trait(e - 0.22, e + 0.22, g * (a + b) / 2, (b - a) / 2); // ligne d'arret, sur la moitie droite
    if (r.t <= 4 && q.sens) { const v = Math.max(1, Math.round((b - a) / 3.4)); for (let k = 0; k < v; k++) { const o = g * (a + (b - a) * (k + 0.5) / v), f = q.d - g * 13; if (crossesRoad(r, ...P(f, o))) continue; trait(f - 1.5, f + 0.9, o, 0.08); // fleche
      for (const [d, l] of [[0.7, 0.34], [0.7, -0.34], [2.1, 0]]) { const c = P(f + g * d, o + g * l); M.pos.push(c[0], yy, c[1]); M.uv.push(c[0] / 6, c[1] / 6); M.col.push(1, 1, 1); } } } }
  const h = y + (r.side > 0.5 ? 0.12 : 0), ec = r.course ? 1.75 : 0.62;
  for (const g of [1, -1]) if (!(r.ow && g < 0)) { const c = P(q.d - g * 2.1, g * (hw + ec)); RU.push([q.stop && q.sens === g ? 'stop' : 'pieton', c[0], h, c[1], Math.atan2(-ux * g, -uz * g), r]); }
  if (!r.course && r.side > 1.2 && r.t <= 5) for (const g of [1, -1]) for (const d of [-1.5, 0, 1.5]) { const c = P(q.d + d, g * (hw + 0.42)); RU.push(['potelet', c[0], h, c[1], 0, r]); }
}
// mobilier le long d'un troncon : limite 50, abribus, corbeilles, et bacs la ou la rue est moins tenue
function meubler(RU, r, i, y) {
  if (r.tun || r.t < 1 || r.t > 6 || !(r.side > 1.1)) return; const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, hw = r.w / 2, h = y + 0.12, ec = r.course ? 1.5 : 0;
  const tous = (pas, dec, f) => { for (let k = Math.ceil((r.cum[i] - dec) / pas); k * pas + dec < r.cum[i + 1]; k++) { const d = k * pas + dec - r.cum[i]; if (d >= 0 && !surPassage(r, r.cum[i] + d)) for (const g of r.ow ? [1] : [1, -1]) f(d, g, k); } };
  const mettre = (t, d, o, g, cap) => RU.push([t, ax + ux * d - uz * o * g, h, az + uz * d + ux * o * g, cap, r]), versRue = (g) => Math.atan2(uz * g, -ux * g), face = (g) => Math.atan2(-ux * g, -uz * g);
  if (r.t <= 4) { tous(430, 70, (d, g) => mettre('cinquante', d, hw + 0.62 + ec, g, face(g))); if (r.side >= 2) tous(futur ? 230 : 390, 110, (d, g) => { mettre('abribus', d + g * 9, hw + 1.5 + ec, g, versRue(g)); mettre('arret', d + g * 12.2, hw + 0.7 + ec, g, face(g)); }); }
  tous(74, 31, (d, g, k) => { const x = ax + ux * d, z = az + uz * d; if ((k + (g > 0)) % 2) mettre(etatRue(x, z) > 0.6 ? 'bac' : 'corbeille', d, hw + 0.75 + ec, g, versRue(g)); });
}
// bordure de 14 cm et trottoir releve, par morceaux de 3 m, interrompus aux carrefours. Peintes rouge et blanc sur les grands axes.
function bordures(KB, S, r, i, y, coul) {
  const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.8) return; const ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / 3)), hw = r.w / 2, pas = L / n, peint = r.t >= 2 && r.t <= 4 && !trottoirNeuf(r), gris = 0xcfcac0, neuf = trottoirNeuf(r), dal = SOL_FIN && !r.pv, ban = !dal && !neuf && aBandes(r), T = dal ? hasard(ax, az) : null;
  for (const s of [1, -1]) {
    const P = (d, l) => [ax + ux * d - uz * l * s, az + uz * d + ux * l * s], o = hw + 0.12;
    const barre = k => crossesRoad(r, ...P((k + 0.5) * pas, hw + 0.7)) || crossesRoad(r, ...P(k * pas, hw + 0.4)) || crossesRoad(r, ...P((k + 1) * pas, hw + 0.4));
    for (let k = 0; k < n; k++) {
      if (barre(k)) continue; const d0 = k * pas, d1 = d0 + pas, h0 = barre(k - 1) ? 0.015 : 0.14, h1 = barre(k + 1) ? 0.015 : 0.14; // au carrefour le trottoir descend au niveau de la rue
      const c = Math.round((r.cum[i] + d0) / 3) & 1 ? 0xf1eee6 : ban ? 0x5b98c6 : 0xb23a36, col = peint ? c : gris, a = P(d0, o), b = P(d1, o);
      if (h0 === h1 && h0 > 0.1) { const travers = dal && T() < 0.16, j = travers ? T() * 0.05 - 0.035 : 0, jo = travers ? T() * 0.08 - 0.04 : 0; strip(KB, a[0], a[1], b[0], b[1], jo * s, 0.12, y + 0.14 + j, y - 0.06, col, 'lrt'); // un bloc sur six a bouge
        if (dal && Math.round((r.cum[i] + d0) / 3) % 13 === 5) { const [cx, cz] = P(d0 + pas / 2, hw - 0.012); addBox(KB, cx, y + 0.005, cz, 0.95, 0.105, 0.05, Math.atan2(-uz, ux), 0x0b0b0c); } } else prism(KB, a[0], a[1], b[0], b[1], 0, 0.12, y + h0, y + h1, y - 0.06, y - 0.06, col);
      if (r.side > 0.5 && !surCouloir(...P((d0 + d1) / 2, hw + 0.8)) && !surCouloir(...P((d0 + d1) / 2, hw + r.side))) { const e = hw + r.side, q = [P(d0, hw + 0.22), P(d1, hw + 0.22), P(d1, e), P(d0, e)], t = s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; for (const v of t) { S.pos.push(q[v][0], y - 0.015 + (v === 1 || v === 2 ? h1 : h0), q[v][1]); if (dal || neuf) S.uv.push((r.cum[i] + (v === 1 || v === 2 ? d1 : d0)) / 6, (v > 1 ? r.side : 0.22) / 6); else S.uv.push(q[v][0] / 6, q[v][1] / 6); S.col.push(ban ? 10 + r.cum[i] + (v === 1 || v === 2 ? d1 : d0) : coul.r, coul.g + (dal && !neuf ? 4 : 0), neuf ? neuf : coul.b); } }
    }
  }
}
function onOtherRoad(r, i) {
  const [x, z] = r.pts[i], gx = cellOf(x), gz = cellOf(z);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const s = segGrid.get(ckey(gx + a, gz + b)); if (!s) continue;
    for (let j = 0; j < s.length; j += 2) { const o = roads[s[j]]; if (o === r || o.t > 8) continue; const k = s[j + 1], [ax, az] = o.pts[k], [bx, bz] = o.pts[k + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1);
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) < o.w / 2 + r.w / 2 + 1) return true; } }
  return false;
}
function groundRoadNear(x, z, m) {
  const gx = cellOf(x), gz = cellOf(z);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const s = segGrid.get(ckey(gx + a, gz + b)); if (!s) continue;
    for (let j = 0; j < s.length; j += 2) { const r = roads[s[j]], i = s[j + 1]; if (r.t > 8 || (r.y && Math.max(r.y[i], r.y[i + 1]) > 0.05)) continue;
      const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1);
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r.w / 2 + m) return true; } }
  return false;
}
// one elevated road segment: deck slab (or embankment wall near the ground), concrete parapets, pillars under the deck
function bridgeSeg(BR, cols, r, i, y) {
  const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], ya = y + r.y[i], yb = y + r.y[i + 1], hw = r.w / 2 + 0.35;
  const bot = h => h > 3.4 ? h - 1.15 : 0; // high: slab 1.15 m thick; low: solid ramp down to the ground
  if (ya > 3.4 || yb > 3.4) prism(BR, ax, az, bx, bz, 0, hw, ya - 0.03, yb - 0.03, bot(ya), bot(yb), 0xc9c3b8); // tablier
  else { // remblai : earth bank sloping down at 1:1.5 on each side, as at real interchanges, not a concrete wall
    prism(BR, ax, az, bx, bz, 0, hw, ya - 0.03, yb - 0.03, Math.max(0, ya - 0.4), Math.max(0, yb - 0.4), 0x55585c); // bitume du remblai
    const L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L, c = new THREE.Color(0xb89b70);
    for (const sd of [1, -1]) { const top = [[ax + nx * hw * sd, ya - 0.05, az + nz * hw * sd], [bx + nx * hw * sd, yb - 0.05, bz + nz * hw * sd]];
      const foot = [[ax + nx * (hw + 1.5 * ya) * sd, 0.02, az + nz * (hw + 1.5 * ya) * sd], [bx + nx * (hw + 1.5 * yb) * sd, 0.02, bz + nz * (hw + 1.5 * yb) * sd]];
      let q = [top[0], foot[0], foot[1], top[1]]; const e1 = q[1].map((v, k) => v - q[0][k]), e2 = q[3].map((v, k) => v - q[0][k]);
      let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (n[1] < 0) { q = [q[0], q[3], q[2], q[1]]; n = n.map(v => -v); }
      const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
      for (const v of [q[0], q[1], q[2], q[0], q[2], q[3]]) { BR.pos.push(...v); BR.nor.push(...n); BR.uv.push(0.01, 0.01); BR.col.push(c.r, c.g, c.b); } }
  }
  if (Math.max(r.y[i], r.y[i + 1]) > 0.6) { const L0 = Math.hypot(bx - ax, bz - az) || 1, px = -(bz - az) / L0, pz = (bx - ax) / L0; // garde-corps only where a fall is possible
    for (const s of [1, -1]) { const o = s * (hw - 0.17); if ([0, 0.5, 1].some(f => crossesRoad(r, ax + (bx - ax) * f + px * o, az + (bz - az) * f + pz * o))) continue; // not across a merging carriageway
      prism(BR, ax, az, bx, bz, o, 0.17, ya + 0.85, yb + 0.85, ya - 0.05, yb - 0.05, 0xe2ddd3); } }
  const L = r.cum[i + 1] - r.cum[i], ux = (bx - ax) / (L || 1), uz = (bz - az) / (L || 1);
  for (const e of r.stub || []) if (e === i || e === i + 1) { const [ex, ez] = r.pts[e], h = y + r.y[e]; // butée en bout d'impasse
    prism(BR, ex - ux * 0.2, ez - uz * 0.2, ex + ux * 0.2, ez + uz * 0.2, 0, hw, h + 0.9, h + 0.9, bot(h), bot(h), 0xe2ddd3);
    const p = [[ex - uz * hw - ux * 0.3, ez + ux * hw - uz * 0.3], [ex + uz * hw - ux * 0.3, ez - ux * hw - uz * 0.3], [ex + uz * hw + ux * 0.3, ez - ux * hw + uz * 0.3], [ex - uz * hw + ux * 0.3, ez + ux * hw + uz * 0.3]];
    cols.push({ pts: p, minx: Math.min(...p.map(q => q[0])), maxx: Math.max(...p.map(q => q[0])), minz: Math.min(...p.map(q => q[1])), maxz: Math.max(...p.map(q => q[1])) }); }
  for (let d = (30 - (r.cum[i] % 30)) % 30; d < L; d += 30) {
    const h = ya + (yb - ya) * d / L; if (h < 4) continue;
    const x = ax + ux * d, z = az + uz * d, top = h - 1.15, pw = Math.min(r.w * 0.45, 4);
    if (groundRoadNear(x, z, pw / 2 + 1.5)) continue; // never on the carriageway passing underneath
    prism(BR, x - ux * 0.7, z - uz * 0.7, x + ux * 0.7, z + uz * 0.7, 0, pw / 2, top, top, 0, 0, 0xbdb7ab);
    prism(BR, x - ux * 0.9, z - uz * 0.9, x + ux * 0.9, z + uz * 0.9, 0, hw - 0.6, top, top, top - 0.7, top - 0.7, 0xc4beb2); // chevetre
    const px = -uz * pw / 2, pz = ux * pw / 2, p = [[x - ux * 0.7 + px, z - uz * 0.7 + pz], [x + ux * 0.7 + px, z + uz * 0.7 + pz], [x + ux * 0.7 - px, z + uz * 0.7 - pz], [x - ux * 0.7 - px, z - uz * 0.7 - pz]];
    cols.push({ pts: p, top, minx: Math.min(...p.map(q => q[0])), maxx: Math.max(...p.map(q => q[0])), minz: Math.min(...p.map(q => q[1])), maxz: Math.max(...p.map(q => q[1])) });
  }
}
// autoroute : each carriageway is its own one-way OSM road (traffic keeps right), so the median is on its left:
// a white New Jersey concrete barrier there, a steel guard rail on posts along the right shoulder
function motorwayEdges(BR, cols, r, i, y) {
  const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = r.cum[i + 1] - r.cum[i]; if (L < 0.5) return;
  const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, ml = -(r.w / 2 + 0.45), gr = r.w / 2 + 0.7;
  // never across another carriageway (at-grade crossings, slip roads merging): the barrier would cut that road
  const across = o => [0, 0.5, 1].some(f => crossesRoad(r, ax + (bx - ax) * f + nx * o, az + (bz - az) * f + nz * o));
  if (across(ml) || across(gr)) return;
  prism(BR, ax, az, bx, bz, ml, 0.32, y + 0.25, y + 0.25, 0, 0, 0xd6d2c8); prism(BR, ax, az, bx, bz, ml, 0.13, y + 0.85, y + 0.85, y + 0.25, y + 0.25, 0xe4e0d7);
  const c0 = r.cum[i], c1 = r.cum[i + 1];
  if (r.jcum.some(j => j > c0 - 70 && j < c1 + 70)) { return addMedianCol(cols, ax, az, bx, bz, nx, nz, ml); }
  prism(BR, ax, az, bx, bz, gr, 0.04, y + 0.78, y + 0.78, y + 0.45, y + 0.45, 0xaab0b5);
  for (let d = (4 - (r.cum[i] % 4)) % 4; d < L; d += 4) { const x = ax + ux * d + nx * (gr + 0.12), z = az + uz * d + nz * (gr + 0.12); prism(BR, x - ux * 0.06, z - uz * 0.06, x + ux * 0.06, z + uz * 0.06, 0, 0.06, y + 0.75, y + 0.75, 0, 0, 0x8d9398); }
  addMedianCol(cols, ax, az, bx, bz, nx, nz, ml); addMedianCol(cols, ax, az, bx, bz, nx, nz, gr);
}
function addMedianCol(cols, ax, az, bx, bz, nx, nz, o) {
  const p = [[ax + nx * (o - 0.3), az + nz * (o - 0.3)], [bx + nx * (o - 0.3), bz + nz * (o - 0.3)], [bx + nx * (o + 0.3), bz + nz * (o + 0.3)], [ax + nx * (o + 0.3), az + nz * (o + 0.3)]];
  cols.push({ pts: p, top: 0.9, minx: Math.min(...p.map(q => q[0])), maxx: Math.max(...p.map(q => q[0])), minz: Math.min(...p.map(q => q[1])), maxz: Math.max(...p.map(q => q[1])) });
}
// thin strip along a wall edge with only the faces that can be seen (cheap): o = offset along the left normal,
// faces: l = left side, r = right side, t = top, b = bottom
function strip(B, ax, az, bx, bz, o, hw, top, bot, colHex, faces) {
  const L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, c = new THREE.Color(colHex);
  const P = (x, z, k, y) => [x + nx * (o + k * hw), y, z + nz * (o + k * hw)];
  const quad = (p, q, r, t, n) => { for (const v of [p, q, r, p, r, t]) { B.pos.push(...v); B.nor.push(...n); B.uv.push(0.01, 0.01); B.col.push(c.r, c.g, c.b); } };
  if (faces.includes('l')) quad(P(ax, az, 1, bot), P(bx, bz, 1, bot), P(bx, bz, 1, top), P(ax, az, 1, top), [nx, 0, nz]);
  if (faces.includes('r')) quad(P(bx, bz, -1, bot), P(ax, az, -1, bot), P(ax, az, -1, top), P(bx, bz, -1, top), [-nx, 0, -nz]);
  if (faces.includes('t')) quad(P(ax, az, -1, top), P(ax, az, 1, top), P(bx, bz, 1, top), P(bx, bz, -1, top), [0, 1, 0]);
  if (faces.includes('b')) quad(P(ax, az, 1, bot), P(ax, az, -1, bot), P(bx, bz, -1, bot), P(bx, bz, 1, bot), [0, -1, 0]);
}
// What the street-level photos show on almost every Dakar building: the roof parapet (acrotere) with its inner
// face and cap, concrete floor slabs showing as a band at each storey, small balconies with railings on the
// upper floors, and coloured tarps (baches) shading the shops.
const TARPS = [0x2a6fb5, 0x2f8f5a, 0xd8432f, 0xf2b01e, 0x1d4e89, 0x6b6f75, 0xe9e4da];
function buildingDetails(B, pts, h, colHex, shops, st) {
  if (pts.length > 10) return; // big complex footprints: walls only
  let area = 0; for (let i = 0; i < pts.length; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length]; area += x1 * z2 - x2 * z1; }
  const out = area > 0 ? -1 : 1, floors = Math.round(h / 3.1), band = new THREE.Color(colHex).lerp(new THREE.Color(0xf4efe6), 0.45).getHex();
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az); if (L < 1.2) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L;
    strip(B, ax, az, bx, bz, -out * 0.12, 0.12, h + 0.9, h, colHex, out > 0 ? 'rt' : 'lt'); // acrotere : face interieure + chaperon
    for (let f = 1; f < Math.min(floors, 6); f++) strip(B, ax, az, bx, bz, out * 0.07, 0.07, f * 3.1 + 0.12, f * 3.1 - 0.14, band, out > 0 ? 'ltb' : 'rtb');
    if (shops && L > 3.5 && h >= 3 && Math.random() < 0.6) { const tc = pick(TARPS), x0 = ax + ux * 0.3, z0 = az + uz * 0.3, x1 = bx - ux * 0.3, z1 = bz - uz * 0.3; // bache + lambrequin
      strip(B, x0, z0, x1, z1, out * 0.8, 0.8, 3.0, 2.93, tc, 'tb'); strip(B, x0, z0, x1, z1, out * 1.6, 0.025, 3.0, 2.55, tc, 'lr'); }
    if (floors >= 2 && L > 4) for (let f = 1; f < Math.min(floors, 5); f++) { if (Math.random() > (st === STYLES.villa ? 0.15 : 0.3)) continue;
        const w = Math.min(L - 1, rand(2.4, 4)), t0 = rand(0.5, L - w - 0.5), y = f * 3.1, x0 = ax + ux * t0, z0 = az + uz * t0, x1 = x0 + ux * w, z1 = z0 + uz * w;
        strip(B, x0, z0, x1, z1, out * 0.55, 0.55, y + 0.14, y - 0.06, band, 'tb'); // dalle du balcon
        strip(B, x0, z0, x1, z1, out * 1.08, 0.04, y + 1.05, y + 0.14, pick([0xe8e4da, 0x2b2b2b, 0x2b4a6a, colHex]), 'lr'); // garde-corps
      }
  }
}
function addBuilding(B, pts, h, colHex, roofHex, shops = false, style = 0) { pts.h = h;
  let area = 0; for (let i = 0; i < pts.length; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length]; area += x1 * z2 - x2 * z1; }
  const c = new THREE.Color(colHex), rc = new THREE.Color(roofHex);
  let per = 0;
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 0.01) continue;
    let nx = -dz / L, nz = dx / L; if (area > 0) { nx = -nx; nz = -nz; }
    const u0 = per % 150 / 14 + 16 * style, u1 = u0 + L / 14, v1 = h / 12.4; per += L;
    const hp = h + 0.9, shopRow = shops && B.shop && L > 3.5 && h >= 3, y0 = shopRow ? 3.1 : 0;
    const A = [ax, y0, az, u0, y0 / 12.4], Bv = [bx, y0, bz, u1, y0 / 12.4], C = [bx, hp, bz, u1, hp / 12.4], Dv = [ax, hp, az, u0, hp / 12.4];
    const tri = area > 0 ? [A, C, Bv, A, Dv, C] : [A, Bv, C, A, C, Dv];
    for (const q of tri) { B.pos.push(q[0], q[1], q[2]); B.nor.push(nx, 0, nz); B.uv.push(q[3], q[4]); B.col.push(c.r, c.g, c.b); }
    if (shopRow) { // ground floor = shopfronts (u spans ~4 m per shop)
      poserBoutiques(B, ax, az, bx, bz, nx, nz, (x, z) => !roadOverlap(x, z, 0.1) && roadOverlap(x, z, 9)); // une boutique entiere tous les 4 m ; auvents et etalages seulement cote rue
    }
  }
  try {
    const contour = pts.map(([x, z]) => new THREE.Vector2(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const t of tris) {
      const o = area > 0 ? [t[0], t[2], t[1]] : t; // keep roof facing up
      for (const k of o) { B.pos.push(pts[k][0], h, pts[k][1]); B.nor.push(0, 1, 0); B.uv.push(0.01, 0.01); B.col.push(rc.r, rc.g, rc.b); }
    }
  } catch (e) { }
}
// axis box written into a building buffer (rotated by `rot`), used for roof structures and unfinished pillars
function addBox(B, cx, y0, cz, w, h, d, rot, colHex) {
  const c = new THREE.Color(colHex), cs = Math.cos(rot), sn = Math.sin(rot);
  const P = (a, y, b) => [cx + a * cs + b * sn, y, cz - a * sn + b * cs];
  const hw = w / 2, hd = d / 2, y1 = y0 + h;
  const faces = [ // [corners], normal in local space
    [[[-hw, y0, hd], [hw, y0, hd], [hw, y1, hd], [-hw, y1, hd]], [0, 0, 1]], [[[hw, y0, -hd], [-hw, y0, -hd], [-hw, y1, -hd], [hw, y1, -hd]], [0, 0, -1]],
    [[[hw, y0, hd], [hw, y0, -hd], [hw, y1, -hd], [hw, y1, hd]], [1, 0, 0]], [[[-hw, y0, -hd], [-hw, y0, hd], [-hw, y1, hd], [-hw, y1, -hd]], [-1, 0, 0]],
    [[[-hw, y1, hd], [hw, y1, hd], [hw, y1, -hd], [-hw, y1, -hd]], [0, 1, 0]]];
  for (const [q, [nx, ny, nz]] of faces) {
    const v = q.map(([a, y, b]) => P(a, y, b)), wx = nx * cs + nz * sn, wz = -nx * sn + nz * cs;
    for (const k of [0, 1, 2, 0, 2, 3]) { B.pos.push(...v[k]); B.nor.push(wx, ny, wz); B.uv.push(0.01, 0.01); B.col.push(c.r, c.g, c.b); }
  }
}
// Dakar roofs are terraces people live on: a stair hut, black water tanks, dishes, and on houses still being
// built floor by floor, concrete pillar stubs with rebar left sticking out for the next storey ("fers d'attente").
const compteMer = { eau: 0, pente: 0 };
function malPose(pts, x, z, marge, denivele) { // un coin a moins de `marge` metres de l'eau, ou trop de pente sous la maison
  let a = 1e9, b = -1e9; for (const [px, pz] of pts) { if (cote && x < 9100 && cote.terre(px, pz) < marge) { compteMer.eau++; return true; } const h = relief.h(px, pz); a = Math.min(a, h); b = Math.max(b, h); }
  if (b - a > denivele) { compteMer.pente++; return true; } return false;
}
function aplomb(B, GL, R, n, x, z) { redresser(B.deco, n[6], x, z); // murs, vitrines, vitrages et tout ce qui est pose sur le toit
  redresser(B, n[0], x, z); redresser(B.shop, n[1], x, z); redresser(GL, n[2], x, z); redresser({ pos: R.rebar }, n[5], x, z); const H = relief.h(x, z);
  for (const [l, i] of [[R.tanks, n[3]], [R.dishes, n[4]]]) for (let k = i; k < l.length; k++) l[k][1] += H - relief.h(l[k][0], l[k][2]);
}
function roofExtras(B, R, pts, h, tall, chantier = 0.35, cage = true) {
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), cx = xs.reduce((a, b) => a + b) / xs.length, cz = zs.reduce((a, b) => a + b) / zs.length;
  const span = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs));
  if (span < 5 || !inPoly(cx, cz, pts)) return;
  const [ax, az] = pts[0], [bx, bz] = pts[1], rot = Math.atan2(bx - ax, bz - az) + Math.PI / 2;
  const inside = (x, z) => inPoly(x, z, pts);
  if (Math.random() < (tall ? 0.5 : 0.65) && cage) { // edicule d'escalier
    const t = rand(0.25, 0.55), x = cx + (ax - cx) * t, z = cz + (az - cz) * t;
    if (inside(x, z)) { addBox(B, x, h, z, 2.6, 2.5, 2.8, rot, pick([0xe9e1d0, 0xd8cdb6, 0xf0ebe0])); }
  }
  for (let n = Math.random() < 0.6 ? (Math.random() < 0.3 ? 2 : 1) : 0; n > 0; n--) { const x = cx + rand(-span, span) * 0.25, z = cz + rand(-span, span) * 0.25; if (inside(x, z)) R.tanks.push([x, h, z, Math.random() < 0.8]); }
  if (Math.random() < 0.3) { const p = pick(pts), x = p[0] + (cx - p[0]) * 0.15, z = p[1] + (cz - p[1]) * 0.15; if (inside(x, z)) R.dishes.push([x, h, z, rand(0, 6)]); }
  if (!tall && Math.random() < chantier) for (const [px, pz] of pts) { // poteaux d'attente
    const L = Math.hypot(cx - px, cz - pz) || 1, x = px + (cx - px) / L * 0.3, z = pz + (cz - pz) / L * 0.3, ph = Math.random() < 0.5 ? rand(0.3, 0.9) : rand(1.2, 2.6);
    addBox(B, x, h, z, 0.26, ph, 0.26, rot, 0xbdb6a8);
    for (const [ox, oz] of [[-0.08, -0.08], [0.08, -0.08], [0.08, 0.08], [-0.08, 0.08]]) R.rebar.push(x + ox, h + ph, z + oz, x + ox + rand(-.12, .12), h + ph + rand(0.5, 1.1), z + oz + rand(-.12, .12));
  }
  if (Math.random() < 0.2) R.lines.push([cx, cz, rot, span, h]); // linge qui seche
}
// une maison du jeu : murs et details ; rend le contour et la hauteur du toit le plus haut
function elever(B, pts, h, fc, toit, sh, sty, st, voisins, x, z, fixe) {
  const q = KIT && quartier(x, z), niv = q && VIE[q.k]; let ge = KIT && KIT_STYLES.has(st) ? 'parcelles' : null, mur = fc === BARE ? 0xb9b2a4 : fc, fer, motif = '';
  if (q) { const A = hasard(x + 5.1, z - 2.3); A(); if (!fixe) h = 3.1 * Math.max(1, Math.floor(niv.h[0] + A() * (niv.h[1] - niv.h[0]))); let L = 0, S = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); S += a[0] * b[1] - b[0] * a[1]; if (l > L) L = l; }
    sh = A() < niv.commerce; ge = genre(x, z, A(), { etages: Math.round(h / 3.1), large: L, surface: Math.abs(S) / 2 }); const T = ge === 'carrelee' ? TEINTES.carrelee : TEINTES.moderne; if (ge === 'carrelee' || ge === 'villa' || ge === 'immeuble') { mur = T.mur[Math.floor(A() * T.mur.length)]; fer = T.accent[Math.floor(A() * T.accent.length)]; if (ge === 'carrelee' && (fer === 0x1f4a78 || A() < 0.25)) { motif = '_b'; fer = 0x1f4a78; } } if (ge === 'brut') mur = 0xb9b2a4; BILAN[ge] = (BILAN[ge] || 0) + 1; }
  if (futur) { const F = hasard(x - 3.7, z + 8.1); if (fc === 0xf4f1ea) ; else if (F() < (h > 8.5 ? 0.86 : 0.5)) { fc = mur = [0x2c2b2b, 0x38332e, 0x282727, 0x41372d, 0x33322f][F() * 5 | 0]; if (toit !== undefined) toit = 0x2a2c30; fer = 0x17191c; } else { const c = new THREE.Color(mur).multiplyScalar(0.55); mur = c.getHex(); if (typeof fc === 'number' && fc !== BARE) fc = mur; } } // 2133 : beaucoup d'immeubles en metal et beton sombres
  if (ge && ge !== 'simple') { const M = KIT.maison(kitListe, pts, h, { R: hasard(x + 0.7, z), genre: ge, mur, fer, motif, commerce: sh, chantier: ge === 'brut' ? 1 : q ? 0.06 : st.chantier + (fc === BARE ? 0.5 : 0), rue: (a, b) => !!roadOverlap(a, b, 7), chaussee: (a, b) => !!roadOverlap(a, b, -99) || surCouloir(a, b, 0.3) || surTrace(a, b, 0.3), voisin: (a, b) => voisins.some(v => v.pts && inPoly(a, b, v.pts)) }); if (M) { pts.h = Math.round(h / 3.1) * 3.1; voisins.push({ x, z, h, parti: null, pts }); const D0 = hasard(x - 8.3, z + 1.9), k = niv ? niv.soin : 0.3, w = DEVANTS[q ? q.k : 'banlieue'], boutique = M.T.some(t => /devanture|couture|coiffure|quinc|vitrine/.test(t[0])); let t = D0() * 100, sorte = 'rien'; for (const [n, v] of Object.entries(w)) if ((t -= v) < 0) { sorte = n; break; } if (ge === 'villa' && D0() < 0.55) sorte = 'mur'; if (sorte === 'mur' && (boutique || h > 13)) sorte = 'arbre'; M.sorte = sorte; devants.push({ M, sorte, k }); BILAN['devant ' + sorte] = (BILAN['devant ' + sorte] || 0) + 1; return { pts, h: pts.h, kit: true, sorte }; } }
  const pres = voisins.filter(v => Math.hypot(v.x - x, v.z - z) < 26).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)), R = hasard(x + 0.7, z), et = Math.round(h / 3.1);
  if (!fixe && pres.length && Math.round(pres[0].h / 3.1) === et) h += 3.1 * (et <= 1 || (et < st.h[1] - 1 && R() < 0.5) ? 1 : -1); // jamais la hauteur du voisin
  const ctx = { R, strip, addBox, poserBoutiques, roadOverlap, dans: inPoly, interdit: pres.length ? pres[0].parti : null, chaussee: (a, b) => !!roadOverlap(a, b, -99) || surCouloir(a, b, 0.3) || surTrace(a, b, 0.3), rue: (a, b) => !!roadOverlap(a, b, 7) };
  const V = planifier(pts, h, sty, sh, ctx); if (!V) return null; pts.h = h; const r = batir(B, V, fc, toit, sh, sty, ctx); voisins.push({ x, z, h, parti: r.parti }); BILAN.n++; BILAN.corps += V.corps > 1; BILAN.retrait += V.retrait; BILAN.avance += V.avance > 0; return { pts: r.haut.S.map(p => [p.x, p.z]), h: r.haut.h };
}
const KIT = VOLUME && new URLSearchParams(location.search).get('kit') !== '0' ? creerKit({ relief, nuit: usure.nuit, pluie: usure.pluie, sombre: usure.sombre }) : null; if (KIT) scene.add(KIT.groupe); let kitListe = []; // maisons Blender montees piece par piece
const superGrid = new Map(); for (const q of SUPERS) { const c = ckey(Math.floor(q[0] / CELL), Math.floor(q[1] / CELL)); superGrid.set(c, [...(superGrid.get(c) || []), q]); }
const supers = creerSupermarches({ THREE, mergeGeometries, canvasTex, hasard, nuit: usure.nuit, lieux: superGrid, sol: relief.h });
let devants = []; // ce qu'il y a devant chaque maison, en parts sur 100 selon le quartier
const DEVANTS = { centre: { arbre: 24, gros: 6, fleurs: 12 }, aise: { mur: 34, arbre: 20, gros: 14, fleurs: 22 }, moyensup: { mur: 26, arbre: 24, gros: 10, fleurs: 20 }, moyen: { mur: 14, arbre: 26, gros: 9, fleurs: 15 }, populaire: { mur: 9, arbre: 24, gros: 9, fleurs: 9 }, medina: { mur: 3, arbre: 22, gros: 8, fleurs: 13 }, village: { mur: 22, arbre: 20, gros: 13, fleurs: 8 }, banlieue: { mur: 20, arbre: 18, gros: 9, fleurs: 6 } };
const KIT_STYLES = new Set([STYLES.banlieue, STYLES.medina, STYLES.sicap, STYLES.rufisque]);
if (KIT) { const n = preparerQuartiers(places); if (n) console.warn('quartiers introuvables', n); }
const BILAN = { n: 0, corps: 0, retrait: 0, avance: 0 };
const TSTEP = 5, TN = CELL / TSTEP + 1;
function vnoise(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (h(ix, iz) * (1 - ux) + h(ix + 1, iz) * ux) * (1 - uz) + (h(ix, iz + 1) * (1 - ux) + h(ix + 1, iz + 1) * ux) * uz; }
// Towns are flat: Dakar sits on a sandy plateau (the only real hills, the Mamelles, are a landmark) and Touba,
// Diourbel or Rufisque are built on level ground. Dunes only rise where buildings thin out. Density is read per
// chunk from the OSM footprints, averaged 3x3 and interpolated so the relief has no seam between chunks.
const densCache = new Map();
function cellDens(cx, cz) { const k = ckey(cx, cz); let v = densCache.get(k); if (v === undefined) { v = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) v += (bGrid.get(ckey(cx + a, cz + b)) || []).length; v /= 9; densCache.set(k, v); } return v; }
function urbanAt(x, z) {
  const fx = x / CELL - 0.5, fz = z / CELL - 0.5, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz;
  const d = (cellDens(ix, iz) * (1 - u) + cellDens(ix + 1, iz) * u) * (1 - v) + (cellDens(ix, iz + 1) * (1 - u) + cellDens(ix + 1, iz + 1) * u) * v;
  let k = clamp((d - 3) / 12, 0, 1);
  for (const p of cityPlaces) { const r = p.type === 'city' ? 2600 : 1300, dd = Math.hypot(p.x - x, p.z - z); if (dd < r * 1.6) k = Math.max(k, clamp((r * 1.6 - dd) / (r * 0.6), 0, 1)); }
  return k;
}
function rawHeight(x, z) { // dune field: broad swells + ridges, taller outside the city, none in town
  const urb = urbanAt(x, z); if (urb >= 1) return 0;
  const amp = (outsideDakar(x) ? 14 : 6) * (1 - urb);
  const n = vnoise(x / 260, z / 260) * 0.6 + vnoise(x / 90 + 7, z / 90 - 3) * 0.3 + vnoise(x / 30, z / 30) * 0.1;
  return Math.max(0, n - 0.35) * amp / 0.65;
}
function buildTerrain(group, gx, gz, cols, flats) {
  const H = new Float32Array(TN * TN), x0 = gx * CELL, z0 = gz * CELL;
  const segs = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const sg = segGrid.get(ckey(gx + a, gz + b)); if (sg) for (let j = 0; j < sg.length; j += 2) segs.push(roads[sg[j]], sg[j + 1]); }
  // distance fields stamped only around each road / building (cheap), then relief is faded by them
  const DR = new Float32Array(TN * TN).fill(1e9), DB = new Float32Array(TN * TN).fill(1e9);
  const stamp = (D, minx, maxx, minz, maxz, reach, dist) => {
    const i0 = Math.max(0, Math.floor((minx - reach - x0) / TSTEP)), i1 = Math.min(TN - 1, Math.ceil((maxx + reach - x0) / TSTEP)), j0 = Math.max(0, Math.floor((minz - reach - z0) / TSTEP)), j1 = Math.min(TN - 1, Math.ceil((maxz + reach - z0) / TSTEP));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = dist(x0 + i * TSTEP, z0 + j * TSTEP), q = j * TN + i; if (d < D[q]) D[q] = d; }
  };
  for (let q = 0; q < segs.length; q += 2) { const r = segs[q], n = segs[q + 1], [ax, az] = r.pts[n], [bx, bz] = r.pts[n + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, hw = r.w / 2;
    stamp(DR, Math.min(ax, bx), Math.max(ax, bx), Math.min(az, bz), Math.max(az, bz), 70 + hw, (x, z) => { const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1); return Math.hypot(x - ax - dx * t, z - az - dz * t) - hw; }); }
  for (const c of cols) stamp(DB, c.minx, c.maxx, c.minz, c.maxz, 30, (x, z) => Math.hypot(Math.max(c.minx - x, 0, x - c.maxx), Math.max(c.minz - z, 0, z - c.maxz)));
  for (const [fx, fz, fr] of flats) stamp(DB, fx, fx, fz, fz, fr + 30, (x, z) => Math.hypot(x - fx, z - fz) - fr);
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let any = false;
  for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) {
    const q = j * TN + i; if (DR[q] < 12 || DB[q] < 4) continue;
    const x = x0 + i * TSTEP, z = z0 + j * TSTEP; let h = rawHeight(x, z); if (h <= 0.01 || isWater(x, z)) continue;
    h *= sm(12, 70, DR[q]) * sm(4, 30, DB[q]); if (h > 0.01) { H[q] = h; any = true; }
  }
  if (!any) return null;
  const pos = [], uv = [], idx = [];
  for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const x = x0 + i * TSTEP, z = z0 + j * TSTEP; pos.push(x, H[j * TN + i] + 0.03, z); uv.push(x * 0.075, -z * 0.075); }
  for (let j = 0; j < TN - 1; j++) for (let i = 0; i < TN - 1; i++) { const a = j * TN + i, b = a + 1, c = a + TN, d = c + 1; if (H[a] + H[b] + H[c] + H[d] > 0) idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, ground.material); m.receiveShadow = true; m.castShadow = Q.bshadow; group.add(m);
  return H;
}
// terrain height under any point (0 on roads, in town and wherever no relief was built)
function groundY(x, z) {
  const gx = cellOf(x), gz = cellOf(z), ch = chunks.get(ckey(gx, gz)); if (!ch || !ch.hgrid) return 0;
  const fx = (x - gx * CELL) / TSTEP, fz = (z - gz * CELL) / TSTEP, i = Math.min(TN - 2, Math.floor(fx)), j = Math.min(TN - 2, Math.floor(fz)), u = fx - i, v = fz - j, H = ch.hgrid;
  return (H[j * TN + i] * (1 - u) + H[j * TN + i + 1] * u) * (1 - v) + (H[(j + 1) * TN + i] * (1 - u) + H[(j + 1) * TN + i + 1] * u) * v;
}
// ---- Dakar 2133 : le futur pose sur la vraie ville (?epoque=2026 ou reglage : la ville d'aujourd'hui)
const EPOQUE = (() => { const u = new URLSearchParams(location.search).get('epoque'); if (u) return u; try { return JSON.parse(localStorage.getItem('dow-epoque')) || '2133'; } catch { return '2133'; } })(); let futur = null, cite = null;
function creerEpoque() {
  if (EPOQUE !== '2133') return; const interdit = (x, z, large) => { const gx = cellOf(x), gz = cellOf(z), L = large ? 230 : 45; if (Math.hypot(x + 6661, z + 5945) < 330 || Math.hypot(x + 5433, z + 5057) < 260) return true; for (const s of statsNear(gx, gz)) if (Math.hypot(s.x - x, s.z - z) < (s.celebre ? Math.max(s.W, s.D) / 2 + L : 22)) return true; return lieuxNear(gx, gz).some(o => o.kind === 'mosquee' && Math.hypot(o.cx - x, o.cz - z) < (large ? 80 : 24)); };
  usure.sombre.value = 1; usure.ombreMat.opacity = 0.62; futurInterdit = interdit; futur = creerFutur({ THREE, scene, petit: !qIdx, monde: { roadOverlap, isWater, surTrace, surCouloir, inPoly, obb, batiments: D.buildings, interdit, h: relief.h, ombreMat: usure.ombreMat, ombres: Q.shadow ? null : usure.ombres, enTerre, chaussee: (x, z) => surChaussee(x, z) } }); futur.tours(); futur.trains(roads); futur.routes(); if (new URLSearchParams(location.search).get('cite') !== '0') { cite = creerCite({ THREE, petit: !qIdx, futur, monde: { interdit, h: relief.h, pente: (p, x, z) => malPose(p, x, z, 24, 7), libre: () => true } }); G.pole = cite.poteauGeo; } roadMat.roughness = 0.5; roadMat.color.setRGB(0.95, 0.91, 0.86); sideMat.normalScale?.multiplyScalar(0.25);
}
let tirage = Math.random; const HASARD = Math.random; // tirage du bloc en construction
let futurInterdit = () => false;
function* construireBloc(gx, gz) { // la ville se construit par petits morceaux : chaque "yield" laisse la main a l'image suivante
  const k = ckey(gx, gz), group = new THREE.Group(), cols = [];
  const R = { pos: [], col: [], uv: [] }, S = { pos: [], col: [], uv: [] }, M = { pos: [], col: [], uv: [] }, SE = [], BR = { pos: [], nor: [], uv: [], col: [] }, DR = { pos: [], col: [], uv: [] };
  const segs = segGrid.get(k) || []; cols.push(...colsTunnel(gx, gz, cellOf));
  const erables = [], bacs = [], usr = [], lamps = [], palms = [], neems = [], baobabs = [], benches = [], RU = [], KB = { pos: [], nor: [], uv: [], col: [] };
  const sandy = new THREE.Color(0xcfae80), aspA = new THREE.Color(0xd4d2ce), aspB = new THREE.Color(0xe0dbd2), aspC = new THREE.Color(0xc4c4c8), side = new THREE.Color(0xc4b8a2), white = new THREE.Color(1, 1, 1);
  // group consecutive segs of same road
  const byRoad = new Map();
  for (let j = 0; j < segs.length; j += 2) { let a = byRoad.get(segs[j]); if (!a) byRoad.set(segs[j], a = []); a.push(segs[j + 1]); }
  for (const [ri, list] of byRoad) {
    yield;
    const r = roads[ri]; list.sort((a, b) => a - b);
    const y = 0.16 + (10 - (r.t === 10 ? 2 : r.t)) * 0.012;
    // neighbourhood streets in the banlieue, Touba or the villages are packed sand, not tarmac (Street View)
    const dirt = enTerre(r, ri);
    const color = dirt ? white : r.t <= 1 ? aspC : r.t <= 4 ? aspA : aspB;
    const pas = dirt ? [] : passages(r), pv = !dirt && estPavee(r, ri);
    for (const i of list) {
      if (r.tun && couvert(r.pts[i], r.pts[i + 1])) continue; // le tunnel a son propre sol, eclaire par ses plafonniers
      const up = r.tun || r.y && Math.max(r.y[i], r.y[i + 1]) > 0.05;
      const RR = dirt ? DR : R; if (pv) { const [px, pz] = r.pts[i], [qx, qz] = r.pts[i + 1], pl = Math.hypot(qx - px, qz - pz) || 1; cPave.r = 10 + (qx - px) / pl; cPave.g = 10 + (qz - pz) / pl; cPave.b = pv - 1; } ribbon(RR.pos, RR.col, RR.uv, r.pts, i, i + 1, r.w / 2, y, pv ? cPave : color, r.y, SOL_FIN && !pv && !dirt ? r.w / 2 : 0); // paves : la couleur porte la direction de la rue
      if (r.tun) ; else if (up) bridgeSeg(BR, cols, r, i, y); // tablier / rampe : garde-corps et piliers, pas de trottoir ni de sable
      else if (r.t === 0 && r.ow) motorwayEdges(BR, cols, r, i, y);
      if (!up && !dirt && r.t >= 1 && r.t <= 8 && (etatRue(...r.pts[i]) > 0.2 || SOL_FIN && !pv) && !cite && !onOtherRoad(r, i) && !onOtherRoad(r, i + 1)) { const sw = r.t <= 2 ? 0.7 : r.t <= 4 ? 1.3 : rand(1.4, 2.4); sandEdge(SE, r.pts, r.cum, i, r.w / 2 + 0.05, Math.max(0.6, r.w / 2 - (SOL_FIN && !pv ? Math.min(sw, 1.5) : sw)), y + 0.01); }
      if (!up && r.side > 0.5 && !dirt) cotes(S, r, i, 0.1, side);
      // markings
      if (r.course && !dirt) { // axe continu double sur les larges, voies en tirets de 3 m tous les 13 m, rives pleines
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, start = r.cum[i], la = r.y ? r.y[i] : 0, lb = r.y ? r.y[i + 1] : 0;
        const trait = (d0, d1, o, l) => { if (surPassage(r, start + (d0 + d1) / 2)) return; const A = [ax + ux * d0 - uz * o, az + uz * d0 + ux * o], B = [ax + ux * d1 - uz * o, az + uz * d1 + ux * o]; if (!crossesRoad(r, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2)) ribbon(M.pos, M.col, M.uv, [A, B], 0, 1, l, y + 0.02, white, [la + (lb - la) * d0 / L, la + (lb - la) * d1 / L]); };
        const plein = (o, l) => { for (let d = 0; d < L; d += 3) trait(d, Math.min(d + 3, L), o, l); }, voies = Math.max(1, Math.round(r.w / 3.3));
        for (const s of [1, -1]) plein(s * (r.w / 2 - 0.45), 0.09);
        for (let v = 1; v < voies; v++) { const o = -r.w / 2 + r.w * v / voies; if (!r.ow && voies % 2 === 0 && v === voies / 2) { plein(o - 0.14, 0.06); plein(o + 0.14, 0.06); continue; }
          for (let d = Math.ceil(start / 13) * 13 - start; d < L; d += 13) trait(d, Math.min(d + 3, L), o, 0.07); }
      } else if (r.t <= 4 && !dirt) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
        const start = r.cum[i], la = r.y ? r.y[i] : 0, lb = r.y ? r.y[i + 1] : 0, lift = d => [la + (lb - la) * d[0] / L, la + (lb - la) * d[1] / L];
        for (let d = Math.ceil(start / 10) * 10 - start; d < L; d += 10) {
          if (surPassage(r, start + d + 2)) continue; const e = Math.min(d + 4, L), p0 = [ax + ux * d, az + uz * d], p1 = [ax + ux * e, az + uz * e];
          if (!r.ow) ribbon(M.pos, M.col, M.uv, [p0, p1], 0, 1, 0.075, y + 0.02, white, lift([d, e]));
          else if (r.w > 7) ribbon(M.pos, M.col, M.uv, [[p0[0] - uz * 0.1, p0[1] + ux * 0.1], [p1[0] - uz * 0.1, p1[1] + ux * 0.1]], 0, 1, 0.07, y + 0.02, white, lift([d, e]));
        }
        if (r.t <= 3 && r.w > 6) for (const s of [1, -1]) { const o = r.w / 2 - 0.4; ribbon(M.pos, M.col, M.uv, [[ax - uz * o * s, az + ux * o * s], [bx - uz * o * s, bz + ux * o * s]], 0, 1, 0.09, y + 0.02, white, [la, lb]); }
      }
      if (!up && !dirt) { for (const q of pas) if (q.i === i) peindrePassage(M, RU, r, i, y, q, white); meubler(RU, r, i, y); }
      if (!up && !dirt && r.t <= 8) { // rustines, fissures, huile, plaques, sable et detritus ecrases
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, cap = Math.atan2(ux, uz), hw = r.w / 2, sal = saleAt(ax, az);
        const etat = Math.max(etatRue(ax, az), futur ? 0.42 : 0); for (let d = rand(0, 9); d < L; d += rand(5, 15)) { if (Math.random() > 0.06 + 0.6 * etat) continue; const t = etat < 0.2 ? pick([0, 3, 3]) : Math.random() < sal * 0.45 ? 7 : pick([0, 0, 1, 1, 1, 2, 2, 3, 4, 5, 5, 5, r.t > 4 ? 6 : 0]), bord = t === 5 || t === 7, sg = Math.random() < 0.5 ? 1 : -1, o = bord ? sg * (hw - rand(0.5, 1.3)) : sg * rand(0.4, hw - 1.4);
          const [w, l] = t === 0 ? [rand(1.2, 2.8), rand(1.5, 6)] : t === 1 ? [rand(2, 3.6), rand(3, 7)] : t === 2 ? [rand(0.9, 2), rand(1.2, 3)] : t === 3 ? [0.85, 0.85] : t === 4 ? [1.75, rand(6, 14)] : t === 5 ? [rand(1.4, 3), rand(3, 8)] : t === 6 ? [rand(0.8, 1.5), rand(0.8, 1.6)] : [rand(0.8, 1.5), rand(1.2, 3)];
          usr.push([ax + ux * d - uz * o, y + 0.012, az + uz * d + ux * o, cap + (t === 4 ? rand(-0.08, 0.08) : 0), w, l, t]); }
        if (SOL_FIN && !pv) { const T = hasard(ax + 1.7, az); for (const g of [1, -1]) for (let d = T() * 6; d < L - 2; d += 5 + T() * 7) if (T() < 0.3 + 0.6 * etat) { const o = g * (hw - 0.45 - T() * 0.3); usr.push([ax + ux * d - uz * o, y + 0.012, az + uz * d + ux * o, cap, 1.1 + T() * 1.1, 4 + T() * 7, 5]); }
          for (let d = 6 + T() * 60; d < L - 5; d += (etat > 0.2 ? 26 : 90) + T() * 60) { const w = 1.1 + T() * 1.5, l = 1.6 + T() * 4, o = (T() - 0.5) * (2 * hw - w - 1.2); if (!surPassage(r, r.cum[i] + d) && !surPassage(r, r.cum[i] + d + 4) && !surPassage(r, r.cum[i] + d - 4)) usr.push([ax + ux * d - uz * o, y + 0.012, az + uz * d + ux * o, cap, w, l, 0]); } } // sable au fil d'eau
      }
      if (!up && !dirt && r.t >= 1 && r.t <= 6) bordures(KB, S, r, i, y, side);
      if (futur && !up && !dirt && r.t <= 6 && r.side >= 2) { // bacs de plantes et palmiers le long du trottoir
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L; for (const g of [1, -1]) for (let d = (19 - (r.cum[i] + (g > 0 ? 0 : 9)) % 19) % 19; d < L; d += 19) { const o = r.w / 2 + 1.5, x = ax + ux * d - uz * o * g, z = az + uz * d + ux * o * g, n = Math.round((r.cum[i] + d) / 19);
          if (surPassage(r, r.cum[i] + d) || surPassage(r, r.cum[i] + d + 3) || surPassage(r, r.cum[i] + d - 3) || crossesRoad(r, x + ux * 3, z + uz * 3) || crossesRoad(r, x - ux * 3, z - uz * 3) || surCouloir(x, z, 1.2) || surTrace(x, z, 1.4)) continue; const q = n + (g > 0 ? 1 : 0); bacs.push([x, z, ux, uz, q % 2 ? 1 : q % 4 === 2 && r.t <= 6 ? 2 : 0]); if (q % 2) palms.push([x, z]); } }
      // props along segment
      if (!up && r.t <= 3 && Math.random() < 0.55) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], f = Math.random(), x = ax + (bx - ax) * f, z = az + (bz - az) * f, h = Math.atan2(bx - ax, bz - az), s = Math.random() < 0.5 ? 1 : -1, off = r.w / 2 + Math.max(0.6, r.side - 0.5);
        if (!outsideDakar(x) && Math.random() < 0.5) { const qx = x + Math.cos(h) * (off + 1.5) * s, qz = z - Math.sin(h) * (off + 1.5) * s; const q = clearOfRoads(qx, qz, -1.2); if (q && !isWater(q[0], q[1])) palms.push(q); }
      }
      if (!up && r.t >= 3 && r.t <= 7 && Math.random() < (outsideDakar(r.pts[i][0]) ? 0.3 : 0.22)) {
        const [ax, az] = r.pts[i], s = Math.random() < 0.5 ? 1 : -1; const q = clearOfRoads(ax + s * (r.w / 2 + 4), az + rand(-5, 5), 2); if (q) neems.push(q);
      }
    }
  }
  cols.push(...quaisBRT.get(k) || []);
  for (const o of RONDS.get(k) || []) { // ilot du rond-point : bordure blanche et rouge, terre-plein de sable clair, palmiers
    const N = Math.max(16, Math.min(48, Math.round(o.r * 3))), sable = new THREE.Color(0xc8b48c), poly = [];
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, ax = o.x + Math.sin(a0) * o.r, az = o.z + Math.cos(a0) * o.r, bx = o.x + Math.sin(a1) * o.r, bz = o.z + Math.cos(a1) * o.r;
      prism(KB, ax, az, bx, bz, 0, 0.16, o.y + 0.2, o.y + 0.2, o.y - 0.05, o.y - 0.05, i % 2 ? 0xb8322a : 0xeeeae2); poly.push([ax, az]);
      for (const v of [[o.x, o.y + 0.17, o.z], [ax, o.y + 0.17, az], [bx, o.y + 0.17, bz]]) { KB.pos.push(...v); KB.nor.push(0, 1, 0); KB.uv.push(0.01, 0.01); KB.col.push(sable.r, sable.g, sable.b); } }
    if (o.r > 4) palms.push([o.x, o.z]); if (o.r > 9) for (let j = 0; j < 3; j++) { const a = j * 2.094 + 0.4; palms.push([o.x + Math.sin(a) * o.r * 0.55, o.z + Math.cos(a) * o.r * 0.55]); }
    const q = poly.filter((_, i) => i % Math.max(1, N >> 4) === 0); cols.push({ pts: q, minx: o.x - o.r, maxx: o.x + o.r, minz: o.z - o.r, maxz: o.z + o.r });
  }
  const mk = (G, mat, idx) => { if (!G.pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(G.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m); };
  yield;
  mk(S, sideMat); mk(R, roadMat); if (KB.pos.length) mk(KB, concreteMat); mk(DR, dirtRoadMat); mk(M, markMat);
  yield;
  if (SE.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(SE.flatMap(q => [q[0], q[4], q[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(SE.flatMap(q => [q[2], q[3]]), 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, sandEdgeMat); m.receiveShadow = true; m.renderOrder = 1; group.add(m); }

  yield;
  if (cite) for (const q of usr) if (q[6] === 5 || q[6] === 7) q[6] = q[4] > 2 ? 2 : 1; // plus de sable ni de detritus
  { const m = usure.decalques(usr); if (m) group.add(m); }
  // buildings: OSM
  const B = { deco: { pos: [], nor: [], uv: [], col: [] }, details: [], pos: [], nor: [], uv: [], col: [], shop: { pos: [], nor: [], uv: [], col: [] } }, GL = { pos: [], nor: [], uv: [], col: [] }, RF = { tanks: [], dishes: [], rebar: [], lines: [] };
  const ids = bGrid.get(k) || [], walls = [], BG = [], houses = [], parks = [], stel = [];
  const near = lieuxNear(gx, gz), mosqs = near.filter(o => o.kind === 'mosquee'), schools = near.filter(o => o.kind === 'ecole'), usedM = new Set();
  const stats = statsNear(gx, gz), surStation = (x, z, m = 5) => stats.some(s => s.celebre ? inPoly(x, z, s.pts) || Math.hypot(x - s.x, z - s.z) < Math.min(s.W, s.D) / 2 + m : Math.hypot(x - s.x, z - s.z) < 12.5 + m);
  for (const s of stats) if (s.k === k && s.celebre) { if (s.stade) poserStade(group, s, Q.shadow > 0); else houses.push({ n: s.n, x: s.x, z: s.z, rot: s.rot, sx: 1, sy: 1, sz: 1, col: 0xffffff }); const f = s.n === 'mon_obelisque' ? 0.3 : s.n === 'mon_porte' ? 0 : 0.92; if (f) { const p = coins(s, s.W * f, s.D * f); cols.push({ pts: p, minx: Math.min(...p.map(q => q[0])), maxx: Math.max(...p.map(q => q[0])), minz: Math.min(...p.map(q => q[1])), maxz: Math.max(...p.map(q => q[1])) }); } }
  for (const s of stats) if (s.k === k && !s.celebre) { const c = Math.cos(s.rot), n = Math.sin(s.rot); for (const [a, b, w, d] of stationsSN.OBSTACLES) { const p = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [s.x + (a + x) * c + (b + z) * n, s.z - (a + x) * n + (b + z) * c]); cols.push({ pts: p, minx: Math.min(...p.map(q => q[0])), maxx: Math.max(...p.map(q => q[0])), minz: Math.min(...p.map(q => q[1])), maxz: Math.max(...p.map(q => q[1])) }); } }
  stationsSN.poser(group, stats.filter(s => s.k === k && !s.celebre), Q.shadow > 0);
  const big = mosqs.filter(o => o.model); // great mosques placed whole: their ground is cleared of other footprints
  const open = near.filter(o => o.pts && ((o.kind === 'vert' && o.t !== 1) || o.kind === 'cimetiere' || o.kind === 'ecole'));
  const squares = near.filter(o => o.kind === 'place'), kiosks = [];
  const inOpenLieu = (x, z) => open.some(o => x > o.minx && x < o.maxx && z > o.minz && z < o.maxz && inPoly(x, z, o.pts)); // no made-up houses in parks, cemeteries, school yards
  const voisins = [], kitL = [], devL = [], plus = {}; kitListe = kitL; devants = devL;
  for (const bi of ids) {
    yield; kitListe = kitL; devants = devL;
    const [lv, kind, flat] = D.buildings[bi]; const pts = []; let x = 0, z = 0;
    for (let i = 0; i < flat.length; i += 2) { x += flat[i]; z += flat[i + 1]; pts.push([x, z]); }
    if (kind !== 1) { // OSM footprints and road widths disagree: pull walls back behind the sidewalk
      let moved = 0;
      for (const q of pts) for (let it = 0; it < 3; it++) { const ov = roadOverlap(q[0], q[1]); if (!ov) break; if (ov.o > 6) { moved = -1e9; break; } q[0] += ov.px * ov.o; q[1] += ov.pz * ov.o; moved++; }
      if (moved < 0) continue;
      let ar = 0; for (let i = 0; i < pts.length; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length]; ar += x1 * z2 - x2 * z1; } if (Math.abs(ar) < 12) continue;
    }
    Math.random = hasard(pts[0][0], pts[0][1]); // chaque maison a son tirage : la meme a chaque visite
    const st = styleAt(x, z), bcx = pts.reduce((a, p) => a + p[0], 0) / pts.length, bcz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    if (surCouloir(bcx, bcz, 1)) continue; // OpenStreetMap dessine l'abri des stations du BRT comme un batiment : le quai du jeu le remplace
    if (surStation(bcx, bcz) || stats.some(s => pts.some(q => inPoly(q[0], q[1], s.pts)))) continue;
    if (big.some(o => Math.abs(bcx - o.cx) < o.size[0] * 0.6 && Math.abs(bcz - o.cz) < o.size[1] * 0.6)) continue;
    { // mosque: OSM building tagged so, or footprint holding a mosque point -> one of the Blender mosques fitted to it
      const mp = mosqs.find(o => !o.model && !usedM.has(o) && bcx > o.cx - 60 && bcx < o.cx + 60 && bcz > o.cz - 60 && bcz < o.cz + 60 && (o.pts ? inPoly(bcx, bcz, o.pts) : inPoly(o.cx, o.cz, pts)));
      if (kind === 1 || mp) { if (mp) usedM.add(mp); const n = mosqueModel(mp && mp.name, Math.max(polyArea(pts), mp ? mp.area : 0)), f = fitOriented(n, obb(pts), mosqueCol(n));
        if (f) { houses.push(f); const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); cols.push({ pts, minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) }); continue; } } }
    if (cite) continue; // 2133 : les ilots noirs remplacent les maisons
    const dDiv = Math.hypot(bcx + 5433, bcz + 5057); if (Math.hypot(bcx + 6661, bcz + 5945) < 180 || dDiv < 34) continue; // colline du phare et parvis de la Mosquee de la Divinite : rien d'invente
    if (malPose(pts, bcx, bcz, 5, 9)) continue; // dans l'eau, au ras des vagues ou a cheval sur une falaise
    const school = schools.find(o => bcx > o.minx && bcx < o.maxx && bcz > o.minz && bcz < o.maxz && inPoly(bcx, bcz, o.pts));
    let h;
    if (kind === 1) h = 11; else if (lv) h = lv * 3.1; else h = 3.1 * (school ? clamp(storeys(st), 1, 2) : storeys(st));
    const repere = [B.pos.length, B.shop.pos.length, GL.pos.length, RF.tanks.length, RF.dishes.length, RF.rebar.length, B.deco.pos.length];
    if (dDiv < 170) h = Math.min(h, 3.1); // autour de la Divinite, tout reste bas
    let cime = null; const fit = dDiv > 170 && kind !== 1 && !lv && !school && Math.random() < 0.18 && !KIT ? fitHouse(pts, st) : null;
    if (fit) houses.push(fit);
    else if (st === STYLES.plateau && h >= 18 && kind !== 1 && Math.random() < 0.4) addBuilding(GL, pts, h, pick([0xffffff, 0xe6eef0, 0xf0ebe0]), 0xb9b0a0);
    else { const de = [B.nor.length, B.shop.nor.length], fc = kind === 1 ? 0xf4f1ea : school ? pick([0xf2d48a, 0xe9c77e, 0xf4efe6, 0xe8b98a]) : facadeOf(st), sh = !school && kind !== 1 && Math.random() < st.shops; const sty = kind === 1 ? 0 : styleFacade(st, fc, h); B.shop.centre = Math.random() < (st === STYLES.plateau || st === STYLES.villa ? 0.8 : 0.22); cime = VOLUME && kind !== 1 && !school ? elever(B, pts, h, fc, 0xb9b0a0, sh, sty, st, voisins, bcx, bcz, !!lv || dDiv < 170) : null; if (!cime) addBuilding(B, pts, h, fc, 0xb9b0a0, sh, sty); if (kind !== 1 && !cime) { const d0 = B.pos.length / 3; habillerImmeuble(B, pts, h, fc, sty, { strip, addBox, commerce: sh }); B.details.push(d0, B.pos.length / 3); } salir(B, de, bcx, bcz); }
    Math.random = hasard(bcx + 3.3, bcz); // la suite ne depend pas du dessin de la maison
    if (!fit && !school && kind !== 1 && Math.random() < st.roof && !(cime && cime.kit)) { if (cime) roofExtras(B, RF, cime.pts, cime.h, cime.h > 13, st.chantier, false); else roofExtras(B, RF, pts, h, h > 13, st.chantier); }
    aplomb(B, GL, RF, repere, bcx, bcz);
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
    cols.push({ pts, minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) });
    if (cime && cime.kit) { if (cime.sorte === 'mur') walls.push([pts, st.wallPal ? st : STYLES.sicap]); } else if (kind !== 1 && !school && h < 8 && st.wall && Math.random() < st.wall) walls.push([pts, st]);
    if (kind === 1) { // minaret on mosques, height from footprint size
      let area = 0; for (let i = 0; i < pts.length; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length]; area += x1 * z2 - x2 * z1; } area = Math.abs(area / 2);
      if (area > 300) addMinaret(group, (Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2, clamp(Math.sqrt(area) * 0.9, 18, 87), area);
    }
  }
  // procedural houses where OSM has no buildings
  yield;
  if (!cite && ids.length < 12) {
    const occ = new Set();
    for (const [ri, list] of byRoad) {
      const r = roads[ri]; if (r.t < 2 || r.t > 7) continue;
      for (const i of list) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
        const dense = !outsideDakar(ax) || nearTown(ax, az);
        if (!dense && Math.random() < 0.85) continue;
        for (let d = rand(2, 6); d < L - 4; d += rand(9, 14)) for (const s of [1, -1]) {
          if (Math.random() < 0.18) continue;
          const real = Math.random() < 0.22 ? (Math.random() < 0.8 ? 'maison' : 'maisonbasket') : null;
          const wAlong = real ? PROP_CFG[real].len : rand(7, 12), depth = real ? PROP_CFG[real].len * 0.8 : rand(8, 13), off = r.w / 2 + r.side + 0.8 + depth / 2;
          const cx = ax + ux * d - uz * off * s, cz = az + uz * d + ux * off * s;
          const ok = (() => { const okey = Math.round(cx / 6) + ',' + Math.round(cz / 6); if (occ.has(okey)) return false;
            if (isWater(cx, cz) || r.t <= 4 && vueDegagee(cx, cz, -uz * s, ux * s) || roadOverlap(cx, cz) || inOpenLieu(cx, cz) || inSquare(cx, cz, squares) || surStation(cx, cz, depth / 2 + 1) || Math.hypot(cx + 6661, cz + 5945) < 180 || Math.hypot(cx + 5433, cz + 5057) < 170) return false;
            { const u = wAlong / 2, w = depth / 2; if (malPose([[-u, -w], [u, -w], [u, w], [-u, w]].map(([a, b]) => [cx + ux * a - uz * b, cz + uz * a + ux * b]), cx, cz, 24, 2.6)) return false; }
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]]) { const hx = a * wAlong / 2, hz = b * depth / 2; if (roadOverlap(cx + ux * hx - uz * hz, cz + uz * hx + ux * hz) || surTrace(cx + ux * hx - uz * hz, cz + uz * hx + ux * hz, 1)) return false; }
            for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) occ.add((Math.round(cx / 6) + a) + ',' + (Math.round(cz / 6) + b)); return true; })();
          if (!ok) continue;
          const hw = wAlong / 2, hd = depth / 2, pts = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([a, b]) => [cx + ux * a - uz * b, cz + uz * a + ux * b]);
          Math.random = hasard(cx, cz); const st = styleAt(cx, cz), fl = storeys(st); let cime = null;
          const faceRoad = Math.atan2(uz * s, -ux * s); // model front (+z) toward the road
          const fit = !real && Math.random() < 0.5 && !KIT ? fitHouse(pts, st) : null;
          const repere = [B.pos.length, B.shop.pos.length, GL.pos.length, RF.tanks.length, RF.dishes.length, RF.rebar.length, B.deco.pos.length];
          if (fit) houses.push(fit);
          else if (real && PROPS[real]) placeProp(group, real, cx, cz, faceRoad);
          else { const de = [B.nor.length, B.shop.nor.length], fc = facadeOf(st), sh = Math.random() < st.shops; const sty = styleFacade(st, fc, fl * 3.1); B.shop.centre = Math.random() < (st === STYLES.plateau || st === STYLES.villa ? 0.8 : 0.22); if (VOLUME) cime = elever(B, pts, fl * 3.1, fc, 0xb5ab9a, sh, sty, st, voisins, cx, cz, false); if (!cime) addBuilding(B, pts, fl * 3.1, fc, 0xb5ab9a, sh, sty); if (!cime) { const d0 = B.pos.length / 3; habillerImmeuble(B, pts, fl * 3.1, fc, sty, { strip, addBox, commerce: sh }); B.details.push(d0, B.pos.length / 3); } salir(B, de, cx, cz); if (Math.random() < st.roof && !(cime && cime.kit)) { if (cime) roofExtras(B, RF, cime.pts, cime.h, false, st.chantier, false); else roofExtras(B, RF, pts, fl * 3.1, false, st.chantier); } }
          aplomb(B, GL, RF, repere, cx, cz);
          const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
          cols.push({ pts, minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) });
          if (cime && cime.kit) { if (cime.sorte === 'mur') walls.push([pts, st.wallPal ? st : STYLES.sicap]); } else if (st.wall && Math.random() < st.wall * 0.6) walls.push([pts, st]);
          // street life: kiosks, coffee carts, fruit carts on the sidewalk
          if (Math.random() < 0.1) { const pn = pick(['kiosque_om', 'kiosque_om', 'cafe', 'fruitcart']); if (PROPS[pn]) kiosks.push([pn, ax + ux * d - uz * (r.w / 2 + r.side * 0.6) * s, az + uz * d + ux * (r.w / 2 + r.side * 0.6) * s, faceRoad, ri]); }
          Math.random = tirage;
        }
      }
    }
  }
  yield;
  { // lieux whose centre is in this chunk
    const own = lieuGrid.get(k) || [];
    const rectCol = p => cols.push({ pts: p, minx: Math.min(...p.map(q => q[0])), maxx: Math.max(...p.map(q => q[0])), minz: Math.min(...p.map(q => q[1])), maxz: Math.max(...p.map(q => q[1])) });
    for (const o of own) {
      if (o.kind === 'mosquee' && !usedM.has(o)) {
        if (o.model) { // great mosque, placed whole, facing its street
          const nr = nearestRoad(o.cx, o.cz, 2), rot = nr ? Math.atan2(nr.x - o.cx, nr.z - o.cz) : 0, c = Math.cos(rot), sn = Math.sin(rot), [w, d] = o.size;
          houses.push({ n: o.model, x: o.cx, z: o.cz, rot, sx: 1, sy: 1, sz: 1, col: mosqueCol(o.model) });
          rectCol([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [o.cx + a * c + b * sn, o.cz - a * sn + b * c])); continue; }
        // mosque mapped only as a point: a neighbourhood mosque there if the ground is free
        const nr = nearestRoad(o.cx, o.cz, 1); if (!nr) continue; const rot = Math.atan2(nr.x - o.cx, nr.z - o.cz), c = Math.cos(rot), sn = Math.sin(rot);
        const p = [[-6.5, -8.5], [6.5, -8.5], [6.5, 8.5], [-6.5, 8.5]].map(([a, b]) => [o.cx + a * c + b * sn, o.cz - a * sn + b * c]);
        if (p.concat([[o.cx, o.cz]]).some(([x, z]) => roadOverlap(x, z, 0) || cols.some(q => x > q.minx && x < q.maxx && z > q.minz && z < q.maxz && inPoly(x, z, q.pts)))) continue;
        houses.push({ n: 'mosquee_quartier', x: o.cx, z: o.cz, rot, sx: 1, sy: 1, sz: 1, col: mosqueCol('mosquee_quartier') }); rectCol(p);
      } else if (o.kind === 'ecole' && !cite) { // mur peint avec bandeau, portail vert, drapeau du Senegal dans la cour
        const gp = enclosure(B, cols, o.pts, 2.3, pick([0xf2e6c8, 0xf4efe6, 0xefd9a8]), pick([0x2a5d8f, 0x2f8f5a, 0xc0392b]), 0x2f6b43);
        if (gp) { let x = gp.x - gp.uz * 4, z = gp.z + gp.ux * 4; if (!inPoly(x, z, o.pts)) { x = gp.x + gp.uz * 4; z = gp.z - gp.ux * 4; }
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 8, 6).translate(0, 4, 0), poleMat); pole.position.set(x, 0, z); group.add(pole);
          group.add(drapeaux.un(x, z, 7.4, 1.6));
          const nm = o.name && nomsEcole(o.name); if (nm) { const g = new THREE.PlaneGeometry(4.6, 0.86), v = Math.sin(0); for (const s of [0, Math.PI]) { const p = new THREE.Mesh(g, nm); p.position.set(gp.x + v, 2.85, gp.z); p.rotation.y = Math.atan2(-gp.uz, gp.ux) + s; p.translateZ(0.08); group.add(p); } } }
      } else if (o.kind === 'vert') {
        const A = polyArea(o.pts);
        if (o.t === 1) { // terrain de foot en sable, buts aux deux bouts
          const b = obb(o.pts);
          if (b && A / (b.a * b.b) > 0.8 && b.a > 12 && b.b > 8) { const long = b.a > b.b, ax = long ? b.u : b.v, pg = new THREE.Group(); pg.position.set(b.cx, 0, b.cz); pg.rotation.y = Math.atan2(ax[0], ax[1]); group.add(pg);
            if (squares.some(q => q.calme && inPoly(b.cx, b.cz, q.pts))) continue; // pas de terrain sur le parvis de la Grande Mosquee
            if (stats.some(s => s.stade && Math.hypot(s.x - b.cx, s.z - b.cz) < (s.W + s.D) / 4 + Math.max(b.a, b.b) / 2 + 12)) continue; const W = Math.min(b.a, b.b), Lp = Math.max(b.a, b.b); poserTerrain(pg, 0, 0, 0, W, Lp, Lp > 80 && Math.abs(Math.round(b.cx * 7 + b.cz * 3)) % 5 < 2, Q.shadow > 0); }
          else groundPoly(group, o.pts, cemeteryMat);
          continue; }
        if (A < 60) continue; groundPoly(group, o.pts, cite ? plazaMat : parkMat); if (cite) { for (let n = Math.min(14, A / 700); n > 0; n--) { const q = randIn(o); if (q && !roadOverlap(q[0], q[1], 2)) erables.push(q); } continue; }
        for (let n = Math.min(70, A / 160); n > 0; n--) { const q = randIn(o); if (q && !roadOverlap(q[0], q[1], 1)) (Math.random() < 0.3 ? palms : neems).push(q); }
        parks.push(o);
      } else if (o.kind === 'place') squareContent(group, o, near, cols, neems, palms, benches);
      else if (o.kind === 'cimetiere') { // mur blanc, steles blanches et vertes
        groundPoly(group, o.pts, cemeteryMat); enclosure(B, cols, o.pts, 1.9, 0xf1ece0, null, 0x1f1f22);
        for (let n = Math.min(320, polyArea(o.pts) / 10); n > 0; n--) { const q = randIn(o); if (q) stel.push([q[0], q[1], rand(-0.3, 0.3)]); }
      }
    }
  }
  yield;
  if (cite) { cols.push(...futur.colTours((x, z) => cellOf(x) === gx && cellOf(z) === gz)); const voies = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = segGrid.get(ckey(gx + a, gz + b)); if (q) for (let j = 0; j < q.length; j += 2) voies.add(q[j]); }
    const fixes = cols.slice(), foot = near.filter(o => o.kind === 'vert' && o.pts || o.kind === 'cimetiere' || o.kind === 'place'); if (!outsideDakar((gx + 0.5) * CELL) || nearTown((gx + 0.5) * CELL, (gz + 0.5) * CELL)) yield* cite.bloc({ gx, gz, cell: CELL, group, roads, voies, cols, hasard, dedans: (x, z) => cellOf(x) === gx && cellOf(z) === gz && !roadOverlap(x, z, 0.15) && !surCouloir(x, z, 1) && !surTrace(x, z, 2) && !isWater(x, z) && !foot.some(o => x > o.minx && x < o.maxx && z > o.minz && z < o.maxz && inPoly(x, z, o.pts)) && !surStation(x, z, 3) && !hitsCols(fixes, x, z, 1.2) }); yield; }
  if (Q.shadow === 0 || !Q.bshadow) { const l = []; for (const c of cols) { const h = c.pts.h, w = c.maxx - c.minx, d = c.maxz - c.minz; if (h || (w > 4 && d > 4 && w < 60 && d < 60)) l.push([c.pts, Math.min(h || 6.5, cite ? 15 : 34)]); } const m = Q.shadow ? usure.volumes(l, (X, Z, x, z) => relief.h(X, Z) - relief.h(x, z)) : usure.ombres(l); if (m) group.add(m); if (OMBRE_FIXE) { const v = usure.volumes(l, (X, Z, x, z) => relief.h(X, Z) - relief.h(x, z)); if (v) { v.userData.volume = true; v.visible = false; group.add(v); } } }
  yield;
  { const foot = cols.slice(); for (const [pts, st] of walls) addCompoundWall(B, cols, BG, pts, st, foot); }
  yield;
  const libreRue = (x, z, m = 0) => !(m && hitsCols(cols, x, z, m) || isWater(x, z) || roadOverlap(x, z, 0.2) || surCouloir(x, z, 0.5) || surTrace(x, z, 0.5)), restants = KIT ? yield* supers.poser(k, devL, group, libreRue) : devL; BILAN.supers = (BILAN.supers || 0) + devL.length - restants.length;
  if (!cite) yield* jardins.poser({ devants: restants, plus, group, B, roads, byRoad, cols, benches, palms, neems, strip, groundPoly, dalle: plazaMat, dans: inPoly, places: near.filter(o => o.kind === 'place' && (lieuGrid.get(k) || []).includes(o)), ronds: RONDS.get(k) || [], obelisque: stats.find(s => s.k === k && s.n === 'mon_obelisque'),
    libre: (x, z, m) => !(isWater(x, z) || roadOverlap(x, z, 0.35) || surCouloir(x, z, 0.8) || surTrace(x, z, 0.8) || surStation(x, z, 1) && !stats.some(s => s.n === 'mon_obelisque') || hitsCols(cols, x, z, m)) });
  if (KIT) yield* KIT.fermer(k, kitL, group);
  if (B.pos.length) { // deux lots : les murs, visibles de loin, et les details (balcons, corniches, linge), masques quand le quartier est loin
    const N = B.pos.length / 3, D = B.details, lots = [[], []]; let v = 0; for (let i = 0; i < D.length; i += 2) { if (D[i] > v) lots[0].push(v, D[i]); if (D[i + 1] > D[i]) lots[1].push(D[i], D[i + 1]); v = D[i + 1]; } if (v < N) lots[0].push(v, N);
    lots.forEach((L, q) => { let n = 0; for (let i = 0; i < L.length; i += 2) n += L[i + 1] - L[i]; if (!n) return; const g = new THREE.BufferGeometry();
      for (const [nom, src, t] of [['position', B.pos, 3], ['normal', B.nor, 3], ['uv', B.uv, 2], ['color', B.col, 3]]) { const a = new Float32Array(n * t); let o = 0; for (let i = 0; i < L.length; i += 2) for (let k = L[i] * t; k < L[i + 1] * t; k++) a[o++] = src[k]; g.setAttribute(nom, new THREE.BufferAttribute(a, t)); }
      const m = new THREE.Mesh(g, bldMat); m.castShadow = Q.bshadow; m.receiveShadow = Q.shadow > 0; if (q) m.userData.details = true; group.add(m); });
  }
  yield;
  if (B.deco.pos.length) { const D = B.deco, g = new THREE.BufferGeometry(); for (const [n, t] of [['pos', 3], ['nor', 3], ['uv', 2], ['col', 3]]) g.setAttribute({ pos: 'position', nor: 'normal', uv: 'uv', col: 'color' }[n], new THREE.BufferAttribute(new Float32Array(D[n]), t)); const m = new THREE.Mesh(g, decoMat); m.receiveShadow = Q.shadow > 0; m.userData.details = true; m.userData.portee = porteeDetails; group.add(m); }
  { // maisons types, one InstancedMesh per model
    const o = new THREE.Object3D(), c = new THREE.Color();
    for (const n of Object.keys(HOUSE_GEO)) { const list = houses.filter(h => h.n === n); if (!list.length || !HOUSE_GEO[n]) continue;
      const im = new THREE.InstancedMesh(HOUSE_GEO[n], houseMat, list.length);
      list.forEach((h, i) => { o.position.set(h.x, 0, h.z); o.rotation.set(0, h.rot, 0); o.scale.set(h.sx, h.sy, h.sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(h.col)); });
      im.customDepthMaterial = houseOmbre; im.computeBoundingSphere(); im.castShadow = Q.bshadow || /^mo(n|squee)_/.test(n); im.receiveShadow = Q.shadow > 0; group.add(im);
      const gl = HOUSE_GEO[n].userData.loin; if (gl) { // au loin, sans les barreaux
        const l = new THREE.InstancedMesh(gl, houseMat, list.length); l.customDepthMaterial = houseOmbre; l.instanceMatrix.copy(im.instanceMatrix); l.setColorAt(0, c); l.instanceColor.copy(im.instanceColor);
        l.boundingSphere = im.boundingSphere.clone(); l.castShadow = im.castShadow; l.receiveShadow = im.receiveShadow; group.add(l);
        (group.userData.maisons ||= []).push({ im, l, xz: list.map(h => [h.x, h.z]), m: im.instanceMatrix.array.slice(), c: im.instanceColor.array.slice(), cle: null }); im.count = 0; } }
  }
  yield;
  if (BR.pos.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(BR.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(BR.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(BR.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(BR.col, 3));
    const m = new THREE.Mesh(g, concreteMat); m.castShadow = true; m.receiveShadow = true; group.add(m);
  }
  yield;
  if (GL.pos.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(GL.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(GL.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(GL.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(GL.col, 3));
    const m = new THREE.Mesh(g, glassBldMat); m.castShadow = Q.bshadow; m.receiveShadow = Q.shadow > 0; group.add(m);
  }
  yield;
  if (B.shop.pos.length) {
    const g = new THREE.BufferGeometry(), S = B.shop;
    g.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(S.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(S.col, 3));
    group.add(new THREE.Mesh(g, shopMat));
    if (S.devant && !cite) etalages.ajouter(group, S.devant, (x, z) => !roadOverlap(x, z, 0.1) && !presCircuit(x, z, 1.2) && !isWater(x, z) && !hitsCols(cols, x, z, 0.25));
  }
  // instanced props
  const inst = (geo, mat, list, fn, shadow = true) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D(); list.forEach((p, i) => { fn(o, p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = shadow; group.add(im); return im; };
  yield;
  { const sm = inst(G.stele, steleMat, stel, (o, [x, z, r]) => { o.position.set(x, 0, z); o.rotation.set(0, r, 0); o.scale.set(1, rand(0.8, 1.3), 1); }, false); // steles des cimetieres
    if (sm) { const c = new THREE.Color(); stel.forEach((_, i) => sm.setColorAt(i, c.set(pick([0xf4f1ea, 0xe8e2d4, 0x2f8f5a, 0xd9cfbd])))); } }
  yield;
  { // toits : citernes, paraboles, fers d'attente, linge
    const tk = inst(G.tank, tankMat, RF.tanks, (o, [x, y, z]) => { o.position.set(x, y, z); o.rotation.set(0, rand(0, 6), 0); const k = rand(0.85, 1.15); o.scale.set(k, k, k); }, Q.bshadow);
    if (tk) { const c = new THREE.Color(); RF.tanks.forEach((t, i) => tk.setColorAt(i, c.set(t[3] ? 0x1c1c1e : pick([0xe8e8e2, 0x3d6fb0, 0xd9c48a])))); }
    const bg = inst(G.bush, bougMat, BG, (o, [x, y, z]) => { o.position.set(x, y + 0.1, z); o.rotation.set(0, rand(0, 6), 0); const k = rand(0.3, 0.55); o.scale.set(k * 1.4, k * 0.6, k); }, false);
    if (bg) { const c = new THREE.Color(); BG.forEach((_, i) => bg.setColorAt(i, c.set(pick([0xc2207a, 0xd6338a, 0xb01c6c, 0x3f6b2a, 0xe0559c])))); }
    inst(G.dish, dishMat, RF.dishes, (o, [x, y, z, r]) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.set(1, 1, 1); }, false);
    if (RF.rebar.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(RF.rebar, 3)); group.add(new THREE.LineSegments(g, rebarMat)); }
    const cloth = [], rope = [];
    for (const [cx, cz, rot, span, h] of RF.lines) { const L = Math.min(span * 0.7, 7), ux = Math.sin(rot + Math.PI / 2), uz = Math.cos(rot + Math.PI / 2), y = h + 1.7;
      rope.push(cx - ux * L / 2, y, cz - uz * L / 2, cx + ux * L / 2, y, cz + uz * L / 2);
      for (let d = -L / 2 + 0.5; d < L / 2 - 0.4; d += rand(0.7, 1.2)) cloth.push([cx + ux * d, y, cz + uz * d, rot]); }
    if (rope.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(rope, 3)); group.add(new THREE.LineSegments(g, wireMat)); }
    const cl = inst(G.cloth, clothMat, cloth, (o, [x, y, z, r]) => { o.position.set(x, y, z); o.rotation.set(0, r + Math.PI / 2, 0); o.scale.set(rand(0.7, 1.3), rand(0.7, 1.5), 1); }, false);
    if (cl) { const c = new THREE.Color(); cloth.forEach((_, i) => cl.setColorAt(i, c.set(pick(BOUBOU)))); }
  }
  yield;
  benches.splice(0, benches.length, ...benches.filter(q => !surTrace(q[0], q[1], 0.9)));
  inst(G.bench, benchMat, benches, (o, [x, z, r]) => { o.position.set(x, 0, z); o.rotation.set(0, r, 0); o.scale.set(1, 1, 1); });
  yield;
  yield;
  { // wooden power poles (Senelec) with 3 sagging cables, one side of residential streets
    const poles = [], wire = [];
    for (const [ri, list] of byRoad) {
      const r = roads[ri]; if (cite || r.t < 3 || r.t > 7 || r.w > 14) continue;
      const side = (ri & 1) ? 1 : -1, off = r.w / 2 + Math.max(0.6, r.side - 0.4); let prev = null;
      for (const i of list) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1) continue; const ux = (bx - ax) / L, uz = (bz - az) / L;
        for (let d = (32 - (r.cum[i] % 32)) % 32; d < L; d += 32) {
          const x = ax + ux * d - uz * off * side, z = az + uz * d + ux * off * side;
          if (isWater(x, z) || roadOverlap(x, z, -0.6) || surCouloir(x, z, 0.4)) { prev = null; continue; }
          const h = Math.atan2(ux, uz), cur = { x, z, h, ux: -uz, uz: ux }; poles.push(cur);
          if (prev && Math.hypot(x - prev.x, z - prev.z) < 45) for (const k of [-0.75, 0, 0.75]) {
            const kk = k === 0 ? 0 : k, y = k === 0 ? 9.15 : 8.6, sag = 0.9;
            const p0 = [prev.x + prev.ux * kk, prev.z + prev.uz * kk], p1 = [x + cur.ux * kk, z + cur.uz * kk];
            for (let n = 0; n < 8; n++) for (const t of [n / 8, (n + 1) / 8]) wire.push(p0[0] + (p1[0] - p0[0]) * t, y - sag * 4 * t * (1 - t), p0[1] + (p1[1] - p0[1]) * t);
          }
          prev = cur;
        }
      }
    }
    inst(G.upole, woodPoleMat, poles, (o, p) => { o.position.set(p.x, 0, p.z); o.rotation.set(rand(-.02, .02), p.h, rand(-.03, .03)); o.scale.set(1, 1, 1); });
    if (wire.length) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3)); group.add(new THREE.LineSegments(wg, wireMat)); }
  }
  yield;
  { const bushes = []; for (let t = 0; t < (cite ? 0 : 70); t++) { const x = (gx + Math.random()) * CELL, z = (gz + Math.random()) * CELL;
      if (!isWater(x, z) && !roadOverlap(x, z, 1.5) && !surCouloir(x, z, 0.6) && !cols.some(c => x > c.minx - 1 && x < c.maxx + 1 && z > c.minz - 1 && z < c.maxz + 1)) bushes.push([x, z]); }
    if (futur) for (let i = bacs.length - 1; i >= 0; i--) if (hitsCols(cols, bacs[i][0] + bacs[i][2], bacs[i][1] + bacs[i][3], 0.4) || hitsCols(cols, bacs[i][0] - bacs[i][2], bacs[i][1] - bacs[i][3], 0.4)) bacs.splice(i, 1);
    if (cite) { for (let i = bacs.length - 1; i >= 0; i--) if (!bacs[i][4]) { erables.push([bacs[i][0], bacs[i][1]]); bacs.splice(i, 1); } cite.erables(group, erables.filter(e => !hitsCols(cols, e[0], e[1], 1.5))); }
    arbres.planter(group, 'buisson', [...bushes.filter((_, i) => i % 5 < 2), ...bacs.flatMap(([x, z, ux, uz]) => [[x + ux * 0.8, z + uz * 0.8], [x - ux * 0.8, z - uz * 0.8]])], { solDir: sunDir }); }
  yield;
  { const tufts = [], n = cite ? -1 : outsideDakar(gx * CELL) ? 420 : 260;
    for (const [ri, list] of byRoad) { const r = roads[ri]; for (const i of list) { if (tufts.length > n) break; const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1];
      for (let k = 0; k < 4; k++) { const f = Math.random(), sd = Math.random() < .5 ? 1 : -1, L = Math.hypot(bx - ax, bz - az) || 1, off = r.w / 2 + rand(2.5, 9);
        const x = ax + (bx - ax) * f - (bz - az) / L * off * sd, z = az + (bz - az) * f + (bx - ax) / L * off * sd;
        if (!isWater(x, z) && !roadOverlap(x, z, 0.3) && !surCouloir(x, z) && !cols.some(c => x > c.minx && x < c.maxx && z > c.minz && z < c.maxz)) tufts.push([x, z]); } } }
    for (const o of parks) for (let n = Math.min(260, polyArea(o.pts) / 25); n > 0; n--) { const q = randIn(o); if (q && !roadOverlap(q[0], q[1], 0.3)) tufts.push(q); } // herbe haute des jardins
    const gm = inst(G.grass, grassMat, tufts, (o, [x, z]) => { o.position.set(x, 0.05, z); o.rotation.set(0, rand(0, 6), 0); const s = rand(0.7, 1.6); o.scale.set(s, s * rand(.8, 1.3), s); }, false); if (gm) gm.receiveShadow = true; }
  yield;
  const flats = [];
  if (!cite && Math.random() < (outsideDakar(gx * CELL) ? 0.15 : 0.35)) for (let tries = 0; tries < 12; tries++) {
    const cx = (gx + Math.random()) * CELL, cz = (gz + Math.random()) * CELL, rot = Math.random() * Math.PI, W = 22, Lp = 38, c = Math.cos(rot), sn = Math.sin(rot);
    const corners = [[-W / 2 - 3, -Lp / 2 - 3], [W / 2 + 3, -Lp / 2 - 3], [W / 2 + 3, Lp / 2 + 3], [-W / 2 - 3, Lp / 2 + 3], [0, 0]].map(([a, b]) => [cx + a * c + b * sn, cz - a * sn + b * c]);
    if (stats.some(s => s.stade && Math.hypot(s.x - cx, s.z - cz) < (s.W + s.D) / 4 + 50) || corners.some(([x, z]) => isWater(x, z) || roadOverlap(x, z, 1) || cols.some(q => x > q.minx - 2 && x < q.maxx + 2 && z > q.minz - 2 && z < q.maxz + 2))) continue;
    flats.push([cx, cz, 30]);
    const pg = new THREE.Group(); pg.position.set(cx, 0, cz); pg.rotation.y = rot; group.add(pg);
    poserTerrain(pg, 0, 0, 0, W + 4, Lp + 4, false, Q.shadow > 0);
    const kit = [pick([0x1e8f4a, 0xd62828, 0x1d4ed8]), pick([0xf2c200, 0xffffff, 0x111111])];
    for (let i = 0; i < 0; i++) { const pl = new THREE.Mesh(G.player, new THREE.MeshStandardMaterial({ color: kit[i & 1], roughness: .8 })); pl.position.set(rand(-W / 2 + 1, W / 2 - 1), 0, rand(-Lp / 2 + 2, Lp / 2 - 2)); pl.castShadow = true; pl.userData.ph = Math.random() * 6; pl.userData.ck = k; pg.add(pl); players.push(pl); }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff })); ball.position.set(0, 0.22, 0); pg.add(ball); players.push(ball); ball.userData.ball = 1; ball.userData.ck = k; ball.userData.ph = Math.random() * 6;
    break;
  }
  yield;
  streetLights(byRoad, cols, lamps);
  inst(G.pole, cite ? cite.fonte : poleMat, lamps, (o, [x, z, h]) => { o.position.set(x, 0, z); o.rotation.set(0, h, 0); o.scale.set(1, 1, 1); });
  inst(G.lamp, lampMat, lamps, (o, [x, z, h]) => { o.position.set(x, 0, z); o.rotation.set(0, h, 0); }, false);
  { const hl = inst(haloGeo, haloMat, lamps, (o, [x, z, h]) => { o.position.set(x, 0, z); o.rotation.set(0, h, 0); }, false); if (hl) hl.renderOrder = 7; }
  inst(G.glow, glowMat, lamps, (o, [x, z, h]) => { o.position.set(x + Math.sin(h) * 2.2, 0.35, z + Math.cos(h) * 2.2); o.rotation.set(-Math.PI / 2, 0, 0); }, false);
  for (const [pn, x, z, h, ri] of kiosks) { const L = PROP_CFG[pn].len / 2 + 0.3;
    if (isWater(x, z) || nearCarriageway(x, z, ri, 1.2) || presCircuit(x, z, L) || inSquare(x, z, squares, true) || hitsCols(cols, x, z, L)) continue; // rien qui morde sur une piste
    placeProp(group, pn, x, z, h); addCol(cols, x, z, L * 0.8); }
  poserProps(group);
  { const garde = [], R = { abribus: 2.1, bac: 0.5, corbeille: 0.35 }; // rien dans un mur, sur une autre rue ou dans l'eau
    for (const [t, x, yy, z, cap, r] of RU) { if (isWater(x, z) || crossesRoad(r, x, z) || t === 'abribus' && presCircuit(x, z, 2.2) || surTrace(x, z, 0.6) || hitsCols(cols, x, z, R[t] || 0.12)) continue; garde.push([t, x, yy, z, cap]); if (t === 'abribus') addCol(cols, x, z, 1.4); }
    if (cite) cite.arrets(group, garde.filter(q => q[0] === 'abribus').map(([, x, y, z, cap]) => [x, y, z, cap]));
    for (const q of garde) if (q[0] === 'bac') addCol(cols, q[1], q[3], 0.55); const m = rue.poser(garde, Q.bshadow); if (m) group.add(m); }
  for (const [x, z] of benches) addCol(cols, x, z, 0.6);
  yield;
  { // trees: never inside a building, on a lamp post or on top of each other; trunks are solid
    const placed = [], fit = (list, crown, gap) => list.filter(([x, z]) => {
      if (surTrace(x, z, 0.8)) return false;
      if (cols.some(c => x > c.minx - crown && x < c.maxx + crown && z > c.minz - crown && z < c.maxz + crown)) return false;
      if (lamps.some(([lx, lz]) => Math.hypot(lx - x, lz - z) < 2.5) || placed.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < pr + gap)) return false;
      placed.push([x, z, gap]); return true; });
    for (const o of schools) { let n = 0; for (let x = o.minx + 4; x < o.maxx - 3 && n < 12; x += 8.5) for (let z = o.minz + 4; z < o.maxz - 3 && n < 12; z += 8.5) { const a = x + (n % 3) - 1, b = z + (n % 2) * 1.6; if (ckey(cellOf(a), cellOf(b)) !== k || !inPoly(a, b, o.pts) || ((x * 7 + z * 3) | 0) % 3 === 0) continue; neems.push([a, b]); n++; } } // ombre dans les cours d'ecole
    palms.splice(0, palms.length, ...fit(palms, 1.2, 3)); neems.splice(0, neems.length, ...fit(neems, VOLUME ? 3.8 : 2.5, 4.5));
    { const garde = []; for (const q of neems) { const st = styleName(styleAt(q[0], q[1])); if (Math.random() < (st === 'plateau' ? 0.02 : 0.09) && !roadOverlap(q[0], q[1], 3) && !presCircuit(q[0], q[1], 2.5) && !hitsCols(cols, q[0], q[1], 2.6)) { baobabs.push(q); addCol(cols, q[0], q[1], 1.5); } else garde.push(q); } neems.splice(0, neems.length, ...garde); }
    for (const [x, z] of [...palms, ...neems, ...Object.values(plus).flat()]) { const r = 0.35, pts = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]; cols.push({ pts, minx: x - r, maxx: x + r, minz: z - r, maxz: z + r }); }
  }
  yield;
  { // quartier par quartier : palmiers eventail face a l'ocean, cocotiers, neems et quelques flamboyants
    const par = { palmier: [], cocotier: [], neem: [], neem2: [], flamboyant: [], cailcedrat: [], badamier: [], filao: [], manguier: [], ficus: [], nebeday: [], papayer: [], baobab: baobabs }; for (const [n, l] of Object.entries(plus)) par[n].push(...l);
    for (const q of palms) par[bordDeMer(q[0], q[1]) || Math.random() < 0.35 ? 'palmier' : 'cocotier'].push(q);
    for (const q of neems) { const r = Math.random(); par[bordDeMer(q[0], q[1]) && r < 0.6 ? 'filao' : r < 0.1 ? 'flamboyant' : r < 0.3 ? 'cailcedrat' : r < 0.48 ? 'neem' : r < 0.64 ? 'neem2' : r < 0.76 ? 'badamier' : r < 0.86 ? 'ficus' : r < 0.95 ? 'manguier' : 'nebeday'].push(q); }
    for (const [n, l] of Object.entries(par)) arbres.planter(group, n, l, { solDir: sunDir });
  }
  yield;
  {
    const parked = [], stalls = [], piles = [], cult = [];
    const vie = (r, ri, x, z, h, cs, sn, sd) => { if (cite) return; // etals, bancs, moutons, fresques... selon le quartier
      const mk = marcheAt(x, z), pe = PECHE.some(p => Math.hypot(p[0] - x, p[1] - z) < 330), st = styleName(styleAt(x, z)), l = MELANGE[mk ? 'marche' : pe ? 'peche' : MELANGE[st] ? st : 'banlieue']; if (Math.random() > (mk || r.course ? 0.9 : pe ? 0.62 : 0.3)) return;
      for (let essai = 0; essai < (r.course ? 6 : 2); essai++) { if (essai === 3) sd = -sd; const n = r.course && Math.random() < 0.42 ? 'tissus' : pick(l), fr = n === 'fresque', W = LARGEUR[n], o = r.w / 2 + (r.course ? 2.4 : 0) + [0, -1, 1.5][essai % 3] + (fr ? Math.max(2.2, r.side + 0.7) : Math.max(1.7, r.side * 0.8)), q = [x - cs * o * sd, z + sn * o * sd], ry = h + sd * Math.PI / 2, c = Math.cos(ry), e = Math.sin(ry);
      let pris = false; for (const k of [-1, 0, 1]) { const a = q[0] + c * k * W, b = q[1] - e * k * W; if (isWater(a, b) || nearCarriageway(a, b, ri, 1.6) || roadOverlap(a, b, 0.7) || presCircuit(a, b, 1.2) || hitsCols(cols, a, b, 0.7) || surStation(a, b, 1)) { pris = true; break; } } if (pris) continue;
      cult.push({ n, x: q[0], z: q[1], r: n === 'charrette' ? h : ry }); if (/cafe|banc|tamtams|mouton/.test(n) && Math.random() < 0.6) cult.push({ n: 'bache', x: q[0], z: q[1], r: ry, c: pick([0x1f5fb8, 0x1f5fb8, 0x2a8f5a, 0xe8e4d8, 0xd06a1c]) }); if (n !== 'bougainvillier') for (let k = -W + 0.6; k <= W - 0.5; k += 1.1) addCol(cols, q[0] + c * k, q[1] - e * k, fr ? 0.35 : 0.6); return; }
    };
    const pub = (r, ri, x, z, h, cs, sn, sd) => { // grands panneaux au bord des grands axes, petits en ville, face aux voitures
      const g = r.t <= 3 && Math.random() < 0.45, W = g ? 4.2 : 0.8, o = r.w / 2 + (r.course ? 3 : 0) + (g ? Math.max(6.2, r.side + 4.4) : Math.max(1.2, r.side * 0.7)), q = [x - cs * o * sd, z + sn * o * sd], ry = h + (sd > 0 ? Math.PI : 0) + (g ? -0.18 : 0), c = Math.cos(ry), e = Math.sin(ry);
      for (const k of [-1, 0, 1]) { const a = q[0] + c * k * W, b = q[1] - e * k * W; if (isWater(a, b) || roadOverlap(a, b, 0.8) || presCircuit(a, b, 1.4) || hitsCols(cols, a, b, 0.7) || surStation(a, b, 1)) return; }
      cult.push({ n: g ? 'panneau' : 'panneau_ville', x: q[0], z: q[1], r: ry, c: 0xffffff }); addCol(cols, q[0], q[1], 0.45);
    };
    for (const [ri, list] of byRoad) {
      const r = roads[ri]; if (r.t < 2 || r.t > 7) continue;
      const city = !outsideDakar(r.pts[0][0]) || nearTown(r.pts[0][0], r.pts[0][1]);
      for (const i of list) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az), h = Math.atan2(bx - ax, bz - az), cs = Math.cos(h), sn = Math.sin(h), dense = marcheAt(ax, az);
        for (let d = rand(3, 9); d < L - 3; d += dense ? rand(3.6, 5) : r.course ? rand(4, 8) : rand(7, 16)) {
          const sd = Math.random() < 0.5 ? 1 : -1, x = ax + (bx - ax) * d / L, z = az + (bz - az) * d / L;
          const atEnd = r.cum[i] + d < 14 || r.cum[i] + d > r.len - 14;
          if (r.t <= 5 && city && !atEnd && !r.y && Math.random() < (r.t <= 3 ? 0.075 : 0.03)) pub(r, ri, x, z, h, cs, sn, sd);
          else if (r.t >= 4 && city && !atEnd && !r.y && Math.random() < (r.course ? 0.16 : 0.35)) { const o = r.w / 2 + (r.course ? 2.9 : 0.25); const q = [x - cs * o * sd, z + sn * o * sd]; if (!presCircuit(q[0], q[1], 2.7) && !cols.some(c => q[0] > c.minx - 1.2 && q[0] < c.maxx + 1.2 && q[1] > c.minz - 1.2 && q[1] < c.maxz + 1.2)) parked.push([q[0], q[1], h + (Math.random() < 0.5 ? 0 : Math.PI)]); }
          else if (r.t <= 4 && city && !atEnd && Math.random() < 0.12) { const o = r.w / 2 + Math.max(1.5, r.side * 0.75), q = [x - cs * o * sd, z + sn * o * sd];
            if (!nearCarriageway(q[0], q[1], ri, 2.5) && !presCircuit(q[0], q[1], 1.6) && !hitsCols(cols, q[0], q[1], 1.3)) { stalls.push([q[0], q[1], h]); addCol(cols, q[0], q[1], 0.9); } }
          else if (city && r.t <= 7 && !atEnd && Math.random() < 0.8) vie(r, ri, x, z, h, cs, sn, sd);
          else if (!cite && Math.random() < 0.05) { const o = r.w / 2 + 0.8; piles.push([x - cs * o * sd, z + sn * o * sd]); }
        }
      }
    }
    // marches : rangees d'etals sous baches sur les terrains libres autour du marche reel, visibles depuis la rue
    if (!cite) for (const m of MARCHES) { if (Math.abs(m.x - (gx + 0.5) * CELL) > m.r + 110 || Math.abs(m.z - (gz + 0.5) * CELL) > m.r + 110) continue; let n = 0; const BA = [0x1f5fb8, 0x2a8f5a, 0xe8e4d8, 0xd06a1c, 0xc8332a, 0xe0b020];
      for (let i = 0, a = -m.r; a <= m.r && n < 70; a += i++ % 2 ? 6.6 : 4.4) for (let j = 0, b = -m.r; b <= m.r && n < 70; b += ++j % 6 ? 3.9 : 7) { const x = m.x + a, z = m.z + b; if (Math.hypot(a, b) > m.r || ckey(cellOf(x), cellOf(z)) !== k || hasard(x, z)() < 0.12) continue;
        const q = nearestRoad(x, z, 1); if (!q || q.d > 48 || roadOverlap(x, z, 3.4) || presCircuit(x, z, 3) || isWater(x, z) || surStation(x, z, 2) || inOpenLieu(x, z) || inSquare(x, z, squares, true) || hitsCols(cols, x, z, 1.9)) continue;
        const R = hasard(z, x), ry = (i % 2 ? 1 : -1) * Math.PI / 2, t = ['fruits', 'tissus', 'fruits', 'tissus', 'poisson', 'fruits', 'tamtams', 'tissus'][Math.floor(R() * 8)]; n++; cult.push({ n: t, x, z, r: ry }); if (R() < 0.75) cult.push({ n: 'bache', x, z, r: ry, c: BA[Math.floor(R() * 6)] }); for (const d of [-1, 0, 1]) addCol(cols, x, z + d, 0.55); } }
    // parkings : enrobe, places peintes et voitures en epi, aux vrais emplacements
    for (const p of parkingsDe(gx, gz)) {
      groundPoly(group, p, parkingMat, 0.09); let n = 0, u = [1, 0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > n) { n = l; u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }
      const v = [-u[1], u[0]], A = p.map(q => q[0] * u[0] + q[1] * u[1]), B2 = p.map(q => q[0] * v[0] + q[1] * v[1]), P = (a, b) => [u[0] * a + v[0] * b, u[1] * a + v[1] * b], T = { pos: [], col: [], uv: [] }, dans = q => inPoly(q[0], q[1], p); let rang = 0;
      for (let b = Math.min(...B2) + 0.6; b < Math.max(...B2) - 4.6; b += rang++ % 2 ? 10.8 : 5) for (let a = Math.min(...A) + 0.8; a < Math.max(...A) - 2.6; a += 2.6) { const c0 = P(a, b), c1 = P(a, b + 4.6), m = P(a + 1.3, b + 2.3), e = P(a + 2.6, b + 4.6); if (![c0, c1, e, P(a + 2.6, b)].every(dans) || hitsCols(cols, m[0], m[1], 2.2) || roadOverlap(m[0], m[1], 2)) continue;
        ribbon(T.pos, T.col, T.uv, [c0, c1], 0, 1, 0.06, 0.12, new THREE.Color(1, 1, 1)); if (Math.random() < 0.5) parked.push([m[0], m[1], Math.atan2(v[0], v[1]) + (Math.random() < 0.7 ? 0 : Math.PI)]); }
      if (T.pos.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(T.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T.uv, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, markMat); m.receiveShadow = true; group.add(m); }
    }
    if (cult.length) culture ? culture.ajouter(group, cult) : lotsCulture.push([group, cult]);
    const ok = l => l.filter(p => !isWater(p[0], p[1]));
    const pk = ok(parked).filter(q => !surTrace(q[0], q[1], 1.6)); for (const [x, z, h] of pk) { const c = Math.cos(h), n = Math.sin(h), pts = [[-0.9, -2.1], [0.9, -2.1], [0.9, 2.1], [-0.9, 2.1]].map(([u, v]) => [x + u * c + v * n, z - u * n + v * c]); const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); cols.push({ pts, minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) }); } const cb = inst(G.carBody, parkedMat, pk, (o, [x, z, h]) => { o.position.set(x, 0, z); o.rotation.set(0, h, 0); o.scale.set(1, 1, 1); });
    if (cb) { const PC = [0xf2c200, 0xf2c200, 0xeeeeee, 0x9aa0a6, 0x1d1f22, 0x7a1b1b, 0x1f3d6b, 0xd9d2c2], c = new THREE.Color(); pk.forEach((_, i) => cb.setColorAt(i, c.set(pick(PC)))); }
    const ct = inst(G.carTop, glassMat, pk, (o, [x, z, h]) => { o.position.set(x, 0, z); o.rotation.set(0, h, 0); }); if (cb) { if (garees) garees.ajouter([cb, ct], pk); else lotsGarees.push([[cb, ct], pk]); }
    inst(G.stall, stallMat, ok(stalls), (o, [x, z, h]) => { o.position.set(x, 0, z); o.rotation.set(0, h, 0); o.scale.set(1, 1, 1); });
    const st = ok(stalls); const pa = inst(G.parasol, parasolMat, st, (o, [x, z, h]) => { o.position.set(x, 0, z); o.rotation.set(0, h + rand(0, 1), 0); const k = rand(0.9, 1.2); o.scale.set(k, 1, k); });
    if (pa) { const c = new THREE.Color(); st.forEach((_, i) => pa.setColorAt(i, c.set(pick([0xd8432f, 0x2a7fd4, 0xf2b01e, 0x2f9e54, 0xffffff])))); }
    inst(G.pile, sandPileMat, ok(piles), (o, [x, z]) => { o.position.set(x, 0, z); o.rotation.set(0, rand(0, 6), 0); const k = rand(0.6, 1.4); o.scale.set(k, k * 0.7, k); }, false);
  }
  yield;
  // 2133 : les terrains vides au bord des avenues recoivent un immeuble neuf ; jamais sur un parc, une place, une plage, une mosquee ou une maison
  if (futur && !cite) for (const [ri, list] of byRoad) { const r = roads[ri]; if (r.tun || r.t < 1 || r.t > 6 || r.w < 6) continue; yield;
    for (const i of list) { if (r.y && Math.max(r.y[i], r.y[i + 1]) > 0.05) continue; const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; if (L < 8 || outsideDakar(ax) && !nearTown(ax, az)) continue;
      for (const s of [1, -1]) for (let d = 4; d < L; ) { const T = hasard(ax + ux * d + s * 3.7, az + uz * d); let pose = 0;
        for (const [W, P] of [[17 + T() * 9, 15 + T() * 5], [12, 12]]) { const off = r.w / 2 + Math.max(0.3, r.side) + 1.6 + P / 2, x = ax + ux * d - uz * off * s, z = az + uz * d + ux * off * s, pts = [[-W / 2, -P / 2], [W / 2, -P / 2], [W / 2, P / 2], [-W / 2, P / 2]].map(([a, b]) => [x + ux * a - uz * b, z + uz * a + ux * b]);
          if (futurInterdit(x, z) || vueDegagee(x, z, -uz * s, ux * s) || malPose(pts, x, z, 24, 2.6)) break; let ok = true;
          for (let a = -1; a <= 1 && ok; a += 0.25) for (let b = -1; b <= 1 && ok; b += 0.5) { const q = x + ux * a * W / 2 - uz * b * P / 2, w = z + uz * a * W / 2 + ux * b * P / 2; if (cellOf(q) !== gx || cellOf(w) !== gz || roadOverlap(q, w, 0.8) || surTrace(q, w, 2) || surCouloir(q, w, 1) || isWater(q, w) || inOpenLieu(q, w) || inSquare(q, w, squares, true) || surStation(q, w, 3) || hitsCols(cols, q, w, 1.4)) ok = false; }
          if (!ok) continue; pts.h = 9 + T() * T() * 22; pts.neuf = true; const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); cols.push({ pts, minx: Math.min(...X), maxx: Math.max(...X), minz: Math.min(...Z), maxz: Math.max(...Z) }); futur.bilan.neufs = (futur.bilan.neufs || 0) + 1; pose = W; break; }
        d += pose ? pose + 1.5 : 7; } } }
  if (futur) { if (!cite) cols.push(...futur.colTours((x, z) => cellOf(x) === gx && cellOf(z) === gz)); yield* futur.bloc({ gx, gz, group, byRoad, roads, cols, hasard, bacs }); }
  // traffic lights
  yield;
  const sl = sigGrid.get(k) || [];
  const tlObjs = [];
  for (const si of sl) { const s = signals[si]; tlObjs.push(makeTrafficLight(group, s)); }
  yield;
  const hgrid = buildTerrain(group, gx, gz, cols, flats);
  { // materiaux prepares en arriere-plan avant d'apparaitre : sinon l'image se fige a chaque nouveau type d'objet
    let pret = false; preparer(group).then(() => pret = true); for (let i = 0; i < 90 && !pret; i++) if (yield 1) break; }
  // mise en place progressive : l'envoi a la carte graphique est reparti aussi
  const morceaux = group.children.slice(); let poids = 0; for (const m of morceaux) m.visible = false; scene.add(group); colliders.set(k, cols);
  for (const m of morceaux) { m.visible = true; m.traverse(o => { if (o.geometry) poids += o.isInstancedMesh ? o.count * 16 + 200 : o.geometry.attributes.position.count; }); if (poids > 24000) { poids = 0; yield 1; } }
  return { k, group, tl: tlObjs, hgrid };
}
function nearTown(x, z) { for (const p of places) if (Math.abs(p.x - x) < 1500 && Math.abs(p.z - z) < 1500) return true; return false; }
// nom peint au-dessus du portail, comme sur les vraies ecoles
const ECOLES_MAT = new Map(); function nomsEcole(nom) { let m = ECOLES_MAT.get(nom); if (!m) { const t = canvasTex(512, 96, g => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#1d5a3a'; g.fillRect(0, 0, 512, 9); g.fillRect(0, 87, 512, 9); g.fillStyle = '#163a63'; g.textAlign = 'center'; g.textBaseline = 'middle'; let c = 46; do g.font = `800 ${c}px Archivo,"Arial Narrow",sans-serif`; while (g.measureText(nom).width > 480 && --c > 20); g.fillText(nom, 256, 50, 490); }, false); m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); ECOLES_MAT.set(nom, m); } return m; }
// ---------------- Lieux reels : mosquees, ecoles, parcs, terrains, cimetieres (tools/lieux.mjs) ----------------
const unflat = f => { const p = []; let x = 0, z = 0; for (let i = 0; i < f.length; i += 2) { x += f[i]; z += f[i + 1]; p.push([x, z]); } return p; };
const lieuGrid = new Map(); // ckey -> features whose centre is in that chunk
function addLieu(o) {
  if (o.pts) { const xs = o.pts.map(p => p[0]), zs = o.pts.map(p => p[1]); o.minx = Math.min(...xs); o.maxx = Math.max(...xs); o.minz = Math.min(...zs); o.maxz = Math.max(...zs); o.cx ??= (o.minx + o.maxx) / 2; o.cz ??= (o.minz + o.maxz) / 2; }
  const k = ckey(cellOf(o.cx), cellOf(o.cz)); let a = lieuGrid.get(k); if (!a) lieuGrid.set(k, a = []); a.push(o);
}
{ const L = window.LIEUX || { verts: [], ecoles: [], mosquees: [], cimetieres: [] };
  for (const [t, ...f] of L.verts) addLieu({ kind: 'vert', t, pts: unflat(f) });
  for (const [name, ...f] of L.ecoles) addLieu({ kind: 'ecole', name, pts: unflat(f) });
  for (const [rel, ...f] of L.cimetieres) addLieu({ kind: 'cimetiere', rel, pts: unflat(f) });
  for (const [name, ...f] of L.places || []) addLieu({ kind: 'place', name, pts: unflat(f) });
  for (const [name, x, z, area, ...f] of L.mosquees) addLieu({ kind: 'mosquee', name, cx: x, cz: z, area, pts: f.length >= 6 ? unflat(f) : null });
  addLieu({ kind: 'place', name: 'Parvis de la Grande Mosquée', calme: true, pts: [[-331.5, -918.3], [-268.2, -840.8], [-212.3, -886.4], [-275.6, -963.9]] }); // emprise OpenStreetMap, tournee le long du boulevard
  // the two great mosques OSM only has as points: real positions and sizes
  for (const [name, la, lo, model, w, d] of [['Grande Mosquée de Touba', 14.8611, -15.8757, 'mosquee_touba', 96, 84], ['Grande Mosquée de Dakar', 14.6782131, -17.4424605, 'mosquee_grande', 44, 48]]) {
    const [x, z] = ll(la, lo); addLieu({ kind: 'mosquee', name, cx: x, cz: z, area: w * d, model, size: [w, d], pts: null }); }
}
// stations-service : chacune face a sa rue, poussee hors de la chaussee ; memorisee, car le chunk voisin doit aussi degager ses maisons
const statGrid = new Map(); stationsSN.STATIONS_SN.forEach(([x, z], i) => { const k = ckey(cellOf(x), cellOf(z)); let a = statGrid.get(k); if (!a) statGrid.set(k, a = []); a.push({ x, z, n: i % 3, k }); });
stationsSN.preparer(canvasTex);
for (const m of [...LIEUX_CELEBRES, ...STADES]) { const k = ckey(cellOf(m.x), cellOf(m.z)); let a = statGrid.get(k); if (!a) statGrid.set(k, a = []); a.push({ ...m, k, celebre: true }); }
const coins = (s, W, P) => { const c = Math.cos(s.rot), n = Math.sin(s.rot); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [s.x + a * W / 2 * c + b * P / 2 * n, s.z - a * W / 2 * n + b * P / 2 * c]); };
function placerCelebre(s) {
  const nr = nearestRoad(s.x, s.z, 2, r => r.t <= 7), vers = nr ? Math.atan2(nr.x - s.x, nr.z - s.z) : 0; if (s.axe != null) { const a = Math.PI / 2 - s.axe * Math.PI / 180; s.rot = Math.cos(a - vers) >= 0 ? a : a + Math.PI; } else s.rot = vers;
  if (s.approx) for (let k = 0; k < 60; k++) { const a = k * 2.4, d = 4 * Math.sqrt(k), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (coins({ ...s, x, z }, s.W, s.D).concat([[x, z]]).every(q => !isWater(q[0], q[1]) && !roadOverlap(q[0], q[1], 1))) { s.x = x; s.z = z; break; } }
  s.r = Math.hypot(s.W, s.D) / 2; s.pts = coins(s, s.W, s.D); return true;
}
function placerStation(s) {
  if (s.fait) return s.ok; s.fait = true; if (s.celebre) return s.ok = placerCelebre(s); const nr = nearestRoad(s.x, s.z, 1, r => r.t <= 7); if (!nr) return s.ok = false; const [W, P] = stationsSN.EMPRISE; let ux = s.x - nr.x, uz = s.z - nr.z, l = Math.hypot(ux, uz); if (l < 0.5) { ux = Math.cos(nr.h); uz = -Math.sin(nr.h); l = 1; } ux /= l; uz /= l; s.rot = Math.atan2(-ux, -uz);
  const c = Math.cos(s.rot), n = Math.sin(s.rot), pire = () => { let w = 0; for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, 0, 1]) { const x = a * W / 2, z = b * P / 2, ov = roadOverlap(s.x + x * c + z * n, s.z - x * n + z * c, 0.6); if (ov) w = Math.max(w, ov.o); } return w; };
  for (let k = 0; k < 14; k++) { if (!pire()) { s.pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [s.x + a * W / 2 * c + b * P / 2 * n, s.z - a * W / 2 * n + b * P / 2 * c]); return s.ok = !s.pts.some(q => isWater(q[0], q[1])); } s.x += ux * 1.6; s.z += uz * 1.6; }
  return s.ok = false;
}
const statsNear = (gx, gz) => { const o = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const s of statGrid.get(ckey(gx + a, gz + b)) || []) if (placerStation(s)) o.push(s); return o; };
const lieuxNear = (gx, gz) => { const o = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) o.push(...(lieuGrid.get(ckey(gx + a, gz + b)) || [])); return o; };
// distance from (x,z) to an outline, and the nearest point on it
function polyNearest(x, z, pts) {
  let bd = 1e9, bx = 0, bz = 0;
  for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [cx, cz] = pts[(i + 1) % pts.length], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), qx = ax + dx * t, qz = az + dz * t, d = Math.hypot(x - qx, z - qz); if (d < bd) { bd = d; bx = qx; bz = qz; } }
  return [bd, bx, bz];
}
// a point belongs to a public square when it is inside it, or when no carriageway separates it from the square (up to 30 m):
// Place de l'Independance and the like are open ground from the garden to the streets around, never houses
function inSquare(x, z, sq, inside = false) {
  for (const o of sq) {
    if (x < o.minx - 30 || x > o.maxx + 30 || z < o.minz - 30 || z > o.maxz + 30) continue;
    if (inPoly(x, z, o.pts)) return o; if (inside) continue;
    const [d, qx, qz] = polyNearest(x, z, o.pts); if (d > 30 || roadOverlap(x, z, -10)) continue;
    let cut = false; for (let t = 2; t < d; t += 2) if (roadOverlap(x + (qx - x) * t / d, z + (qz - z) * t / d, -10)) { cut = true; break; }
    if (!cut) return o;
  }
  return null;
}
// true when (x,z) is within `pad` metres of the carriageway of any road but `skip` (a crossing, a parallel road)
function nearCarriageway(x, z, skip, pad) {
  const gx = cellOf(x), gz = cellOf(z);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const s = segGrid.get(ckey(gx + a, gz + b)); if (!s) continue;
    for (let j = 0; j < s.length; j += 2) {
      if (s[j] === skip) continue; const r = roads[s[j]], i = s[j + 1]; if (r.t === 9) continue;
      const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1);
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r.w / 2 + pad) return true;
    }
  }
  return false;
}
const hitsCols = (cols, x, z, m) => cols.some(c => x > c.minx - m && x < c.maxx + m && z > c.minz - m && z < c.maxz + m && (inPoly(x, z, c.pts) || polyNearest(x, z, c.pts)[0] < m));
const addCol = (cols, x, z, r) => cols.push({ pts: [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], minx: x - r, maxx: x + r, minz: z - r, maxz: z + r });
// street lights on the main roads: one every 30 m (continuous from chunk to chunk), alternating sides on the wide ones,
// never on another carriageway or a crossing, on a ramp, against a wall or on top of another post
function streetLights(byRoad, cols, lamps) {
  for (const [ri, list] of byRoad) {
    const r = roads[ri]; if (r.t > 3 && !r.course) continue; const wide = r.w > 11 || r.t <= 1 || r.course, pasL = r.course ? 24 : 30, base = (ri & 1) ? 1 : -1;
    for (const i of list) {
      const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1 || (r.y && Math.max(r.y[i], r.y[i + 1]) > 0.05)) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, h = Math.atan2(ux, uz), off = r.w / 2 + Math.max(0.6, r.side - 0.5);
      for (let d = (pasL - (r.cum[i] % pasL)) % pasL; d < L; d += pasL) {
        const s = wide && (Math.round((r.cum[i] + d) / pasL) & 1) ? -base : base, x = ax + ux * d - uz * off * s, z = az + uz * d + ux * off * s;
        if (isWater(x, z) || nearCarriageway(x, z, ri, r.course ? 0.7 : 4) || surTrace(x, z, 0.5) || hitsCols(cols, x, z, 0.5) || lamps.some(([lx, lz]) => Math.hypot(lx - x, lz - z) < 12)) continue;
        lamps.push([x, z, h + (s > 0 ? Math.PI / 2 : -Math.PI / 2)]); addCol(cols, x, z, 0.2);
      }
    }
  }
}
// public square: paved from its garden to the streets around, benches facing the garden, shade trees (neems) and a few palms
const plazaMat = new THREE.MeshStandardMaterial({ color: 0xd8d0c2, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -0.8, polygonOffsetUnits: -0.8 });
pbr(plazaMat, 'interlocking_concrete_pavers', { tint: new THREE.Color(2.5, 2.45, 2.35) });
// the scanned pavers are brick red; Dakar squares and sidewalks are grey-beige concrete: keep only a hint of the red
const greyPavers = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .55, .15))) * vec3(1.04, 1.0, .93), diffuseColor.rgb, .15);`); };
plazaMat.onBeforeCompile = greyPavers; sideMat.onBeforeCompile = greyPavers;
const benchMat = new THREE.MeshStandardMaterial({ color: 0xcfc6b4, roughness: 0.85 });
function squareContent(group, o, near, cols, neems, palms, benches) {
  const gardens = near.filter(v => v.kind === 'vert' && v.t === 0 && v.pts && v.maxx > o.minx && v.minx < o.maxx && v.maxz > o.minz && v.minz < o.maxz);
  const inGarden = (x, z) => gardens.some(v => x > v.minx && x < v.maxx && z > v.minz && z < v.maxz && inPoly(x, z, v.pts));
  const pos = [], uv = [], S = 3, sq = [o];
  for (let x = o.minx - 30; x < o.maxx + 30; x += S) for (let z = o.minz - 30; z < o.maxz + 30; z += S) {
    const cx = x + S / 2, cz = z + S / 2; if (inGarden(cx, cz) || isWater(cx, cz) || roadOverlap(cx, cz, -10) || !inSquare(cx, cz, sq)) continue;
    for (const [a, b] of [[x, z], [x, z + S], [x + S, z], [x + S, z], [x, z + S], [x + S, z + S]]) { pos.push(a, 0.06, b); uv.push(a / 3, b / 3); }
    const r = Math.random(); if (o.calme) { if (r < 0.02 && Math.hypot(cx - o.cx, cz - o.cz) > 42) palms.push([cx, cz]); } else if (r < 0.045) neems.push([cx + rand(-1, 1), cz + rand(-1, 1)]); else if (r < 0.055) palms.push([cx, cz]);
  }
  if (pos.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, plazaMat); m.receiveShadow = true; group.add(m); }
  // benches every ~8 m along the garden edge (outside, facing it) or, on a plain plaza, along its edge facing inward
  for (const v of gardens.length ? gardens : [o]) {
    const out = v !== o ? 1 : -1;
    for (let i = 0; i < v.pts.length; i++) {
      const [ax, az] = v.pts[i], [bx, bz] = v.pts[(i + 1) % v.pts.length], L = Math.hypot(bx - ax, bz - az); if (L < 6) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L; let nx = -uz, nz = ux; const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (inPoly(mx + nx, mz + nz, v.pts)) { nx = -nx; nz = -nz; } // n points out of the outline
      for (let d = 4; d < L - 3; d += 8) {
        const x = ax + ux * d + nx * 1.4 * out, z = az + uz * d + nz * 1.4 * out;
        if (roadOverlap(x, z, -10) || hitsCols(cols, x, z, 1) || (v === o ? false : !inSquare(x, z, sq))) continue;
        benches.push([x, z, Math.atan2(nx, nz)]); // bench front is -z: the sitter looks toward the garden, or into the plaza
      }
    }
  }
}
// oriented bounding box of a footprint: the edge direction that gives the smallest box
function obb(pts) {
  let best = null;
  for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az); if (L < 1) continue;
    const u = [(bx - ax) / L, (bz - az) / L], v = [-u[1], u[0]]; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [x, z] of pts) { const pu = x * u[0] + z * u[1], pv = x * v[0] + z * v[1]; u0 = Math.min(u0, pu); u1 = Math.max(u1, pu); v0 = Math.min(v0, pv); v1 = Math.max(v1, pv); }
    const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) best = { A, u, v, a: u1 - u0, b: v1 - v0, cx: u[0] * (u0 + u1) / 2 + v[0] * (v0 + v1) / 2, cz: u[1] * (u0 + u1) / 2 + v[1] * (v0 + v1) / 2 }; }
  return best;
}
// a model on an oriented box, entrance toward the nearest street (mosques accept any reasonable scale)
function fitOriented(n, o, col, kmin = 0.35, kmax = 3.5) {
  const g = HOUSE_GEO[n]; if (!g || !o) return null; const S = g.userData.size, opts = [], cap = g.userData.cap; if (cap) return { n, x: o.cx, z: o.cz, rot: Math.atan2(...cap), sx: 1, sy: 1, sz: 1, col }; // monument a l'echelle reelle, direction connue
  for (const [fx, fz, w, d] of [[o.v[0], o.v[1], o.a, o.b], [-o.v[0], -o.v[1], o.a, o.b], [o.u[0], o.u[1], o.b, o.a], [-o.u[0], -o.u[1], o.b, o.a]]) {
    const kx = w / S.x, kz = d / S.z; if (kx < kmin || kx > kmax || kz < kmin || kz > kmax) continue;
    const nr = nearestRoad(o.cx + fx * d / 2, o.cz + fz * d / 2, 1); opts.push({ fx, fz, kx, kz, d: nr ? nr.d : 1e3 }); }
  if (!opts.length) return null; opts.sort((p, q) => p.d - q.d); const b = opts[0];
  return { n, x: o.cx, z: o.cz, rot: Math.atan2(b.fx, b.fz), sx: b.kx, sy: clamp(Math.sqrt(b.kx * b.kz), 0.7, 1.3), sz: b.kz, col };
}
const mosqueModel = (name, area) => /divinit/i.test(name || '') ? 'mosquee_divinite' : /omar(ienne|iyya)|foutiyou|seydou nourou/i.test(name || '') ? 'mosquee_omar' : /^grande mosqu.e de dakar/i.test(name || '') ? 'mosquee_grande' : area > 5000 || /massalik/i.test(name || '') ? 'mosquee_massalik' : ((area * 7 | 0) % 5 < 2 ? 'mosquee_quartier2' : 'mosquee_quartier');
const mosqueCol = n => n === 'mosquee_touba' ? 0xe8cfc0 : n === 'mosquee_massalik' ? 0xdcdcd6 : /quartier/.test(n) ? pick([0xf4f1ea, 0xf4f1ea, 0xeee6cf, 0xe3efe2]) : 0xf4f1ea;
// Senegal flag (green, yellow with a green star, red) for the schools
const flagTex = canvasTex(96, 64, (g) => { g.fillStyle = '#00853f'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#fdef42'; g.fillRect(32, 0, 32, 64); g.fillStyle = '#e31b23'; g.fillRect(64, 0, 32, 64);
  g.fillStyle = '#00853f'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(48 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }, false);
const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.9 });
// depth priority on the flat ground: markings (-2) > roads (-1.5) > sidewalks (-1) > lawns and cemeteries (-0.5)
const jardins = creerJardins({ THREE, canvasTex, arbres, hasard, soin: (x, z) => { const q = quartier(x, z); return q ? VIE[q.k].soin : 0.3; } });
const parkMat = new THREE.MeshStandardMaterial({ map: jardins.herbe, color: 0xe6d6b4, roughness: 1, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -0.5 });
const cemeteryMat = new THREE.MeshStandardMaterial({ map: sandTex, color: 0xd8c9a8, roughness: 1, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -0.5 });
const steleMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
// flat ground patch on an outline (parks, cemeteries), facing up whatever the outline's winding
function groundPoly(group, pts, mat, y = 0.05) {
  try { let tris = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []); const pos = [], uv = [];
    const up = (a, b, c) => (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]) - (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) > 0;
    for (const t of tris) for (const k of (up(...t) ? t : [t[0], t[2], t[1]])) { pos.push(pts[k][0], y, pts[k][1]); uv.push(pts[k][0] / 8, pts[k][1] / 8); }
    const [P3, U2] = decouper(pos, uv), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m); } catch (e) { }
}
const parkingMat = new THREE.MeshStandardMaterial({ map: goudronTex, color: 0x77777a, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -0.7, polygonOffsetUnits: -0.7 });
let parkG = null; function parkingsDe(gx, gz) { // ranges par case au premier appel
  if (!parkG) { parkG = new Map(); for (const l of PARKINGS) { const p = []; let X = 0, Z = 0; for (let i = 0; i < l.length; i += 2) { p.push([l[i], l[i + 1]]); X += l[i]; Z += l[i + 1]; } const k = Math.floor(X / p.length / CELL) + ',' + Math.floor(Z / p.length / CELL); if (!parkG.has(k)) parkG.set(k, []); parkG.get(k).push(p); } }
  return parkG.get(gx + ',' + gz) || []; }
const polyArea = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length]; a += x1 * z2 - x2 * z1; } return Math.abs(a / 2); };
function randIn(o) { for (let t = 0; t < 12; t++) { const x = rand(o.minx, o.maxx), z = rand(o.minz, o.maxz); if (inPoly(x, z, o.pts)) return [x, z]; } return null; }
// enclosure wall along an outline (schools, cemeteries): skips stretches on a road, gate on the side nearest a street
function enclosure(B, cols, pts, H, col, band, gateCol) {
  if (pts.length > 60) return null; let gate = -1, gd = 1e9, gp = null;
  pts.forEach(([x, z], i) => { const [x2, z2] = pts[(i + 1) % pts.length]; if (Math.hypot(x2 - x, z2 - z) < 6) return; const n = nearestRoad((x + x2) / 2, (z + z2) / 2, 1); if (n && n.d < gd) { gd = n.d; gate = i; } });
  for (let i = 0; i < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az); if (L < 0.5) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L, parts = i === gate ? [[0, L / 2 - 2], [L / 2 + 2, L]] : [[0, L]];
    if (i === gate) { const g0 = [ax + ux * (L / 2 - 2), az + uz * (L / 2 - 2)], g1 = [ax + ux * (L / 2 + 2), az + uz * (L / 2 + 2)]; strip(B, ...g0, ...g1, 0, 0.05, H - 0.1, 0.05, gateCol, 'lrt'); gp = { x: (g0[0] + g1[0]) / 2, z: (g0[1] + g1[1]) / 2, ux, uz }; }
    for (const [s0, s1] of parts) { if (s1 - s0 < 0.5) continue; const x0 = ax + ux * s0, z0 = az + uz * s0, x1 = ax + ux * s1, z1 = az + uz * s1;
      if (roadOverlap(x0, z0, -0.3) || roadOverlap(x1, z1, -0.3) || roadOverlap((x0 + x1) / 2, (z0 + z1) / 2, -0.3)) continue;
      strip(B, x0, z0, x1, z1, 0, 0.12, H, 0, col, 'lrt'); if (band) strip(B, x0, z0, x1, z1, 0, 0.13, H - 0.05, H - 0.45, band, 'lr');
      const ox = -uz * 0.15, oz = ux * 0.15, wp = [[x0 + ox, z0 + oz], [x1 + ox, z1 + oz], [x1 - ox, z1 - oz], [x0 - ox, z0 - oz]];
      cols.push({ pts: wp, minx: Math.min(x0, x1) - 0.2, maxx: Math.max(x0, x1) + 0.2, minz: Math.min(z0, z1) - 0.2, maxz: Math.max(z0, z1) + 0.2 }); }
  }
  return gp;
}
// passerelles pour pietons, aux vraies positions (OpenStreetMap), en travers de la grande route la plus proche
const PASSERELLES = [[-193,-1936],[22,-7279],[-228,-3241],[5,-6978],[-138,-4369],[-101,-5322],[-274,-2620],[-99,-1599],[1083,-8129],[2630,-8401],[-1169,-8221],[-3265,-3974],[676,-8039],[-2862,-8443],[-5064,-9275],[-3435,-6326],[-3341,-5731],[6010,-8219],[-3574,-7224],[-1562,-8289],[-449,-8101],[7627,-9232],[7102,-8989],[10381,-8747],[6339,-8679],[5412,-8422],[10453,-10102],[4784,-8327],[9533,-9791],[8626,-9537],[342,-5036],[1182,-6371],[2877,-7485],[3102,-7550],[1924,-6879],[5900,-9520],[8358,-10411],[7976,-10365],[9471,-10543],[-208,-2777],[9115,-10508],[-160,-3162],[835,-5691],[2255,-7090],[4092,-7725],[5191,-8807],[6505,-9852],[7125,-10143],[9013,-10487],[2329,-11581],[7275,-10201],[731,-5476],[-802,-10471],[-192,-10606],[571,-10939],[-252,-3098]];
function poserPasserelles() {
  const faits = []; for (const [x, z] of PASSERELLES) { const nr = nearestRoad(x, z, 2, r => r.t <= 3); if (!nr || nr.d > 60 || nr.r.y && nr.y > 1) continue; const c = Math.cos(nr.h), s = Math.sin(nr.h), route = d => troncons(nr.x + c * d, nr.z - s * d).length && roadOverlap(nr.x + c * d, nr.z - s * d, 0.8); let a = 0, b = 0; while (a < 45 && (route(a) || route(a + 3) || route(a + 7))) a += 1; while (b > -45 && (route(b) || route(b - 3) || route(b - 7))) b -= 1; if (a >= 45 || b <= -45 || a - b < 9 || faits.some(q => Math.hypot(q[0] - nr.x, q[1] - nr.z) < 90)) continue;
    a += 1.4; b -= 1.4; const mx = nr.x + c * (a + b) / 2, mz = nr.z - s * (a + b) / 2, m = new THREE.Mesh(passerelle(a - b), houseMat); m.position.set(mx, 0, mz); m.rotation.y = nr.h; m.castShadow = m.receiveShadow = true; scene.add(m); faits.push([nr.x, nr.z]); }
  DOW_passerelles.push(...faits);
}
const DOW_passerelles = [];
let culture = null; const lotsCulture = [], PECHE = [[-2245, -963], [-4262, -10468], [-5400, -6050], [-8071, -8420], [1900, -3300], [-3740, -9990]];
let garees = null; const lotsGarees = []; // en attendant le modele
const G = (() => {
  const pole = mergeGeometries([new THREE.CylinderGeometry(0.09, 0.13, 8, 6).translate(0, 4, 0), new THREE.BoxGeometry(0.08, 0.08, 2.4).translate(0, 7.9, 1.1)]);
  const lamp = new THREE.BoxGeometry(0.35, 0.12, 0.8).translate(0, 7.82, 2.2);
  const grass = (() => { const pos = [], col = []; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.35, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.35 + Math.random() * 0.55, lx = Math.cos(a + 1.57) * 0.04, lz = Math.sin(a + 1.57) * 0.04, tx = x + Math.cos(a) * h * 0.35, tz = z + Math.sin(a) * h * 0.35;
      pos.push(x - lx, 0, z - lz, x + lx, 0, z + lz, tx, h, tz); col.push(.2, .28, .1, .2, .28, .1, .62, .58, .3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })();
  const upole = mergeGeometries([new THREE.CylinderGeometry(0.11, 0.16, 9.4, 6).translate(0, 4.7, 0), new THREE.BoxGeometry(1.8, 0.12, 0.12).translate(0, 8.55, 0),
    ...[-0.75, 0.75].map(k => new THREE.CylinderGeometry(0.05, 0.05, 0.16, 5).translate(k, 8.69, 0)), new THREE.CylinderGeometry(0.05, 0.05, 0.16, 5).translate(0, 9.45, 0)]);
  const glow = new THREE.PlaneGeometry(21, 21, 2, 2);
  const trunk = new THREE.CylinderGeometry(0.2, 0.32, 9, 7).translate(0, 4.5, 0);
  const leaves = []; for (let i = 0; i < 9; i++) { const l = new THREE.PlaneGeometry(0.9, 4.2, 1, 3); const p = l.attributes.position; for (let j = 0; j < p.count; j++) { const yy = p.getY(j) + 2.1; p.setZ(j, -0.09 * yy * yy); p.setY(j, yy); } l.rotateX(-Math.PI / 2.6); l.rotateY(i / 9 * Math.PI * 2); l.translate(0, 9, 0); leaves.push(l); }
  const crown = mergeGeometries(leaves);
  const neemT = new THREE.CylinderGeometry(0.25, 0.4, 4.5, 6).translate(0, 2.25, 0);
  const neem = new THREE.IcosahedronGeometry(3, 1);
  // parked cars: a sedan side profile (Peugeot 405 / Corolla shape) extruded across, glass and wheels apart
  const profile = (pts, depth, bevel) => { const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 }); g.rotateY(-Math.PI / 2); g.translate(depth / 2, 0, 0); return g; };
  const carBody = profile([[-2.12, 0.34], [2.1, 0.34], [2.14, 0.7], [1.98, 0.84], [0.95, 0.97], [0.32, 1.4], [-0.95, 1.42], [-1.62, 1.0], [-2.1, 0.96]], 1.66, 0.05);
  const carTop = mergeGeometries([profile([[0.9, 0.99], [0.32, 1.38], [-0.93, 1.4], [-1.57, 1.02]], 1.74, 0).translate(0, 0.005, 0),
    ...[[-0.8, 1.32], [0.8, 1.32], [-0.8, -1.38], [0.8, -1.38]].map(([x, z]) => new THREE.CylinderGeometry(0.33, 0.33, 0.24, 12).rotateZ(Math.PI / 2).translate(x, 0.33, z).toNonIndexed())]);
  // silhouettes lointaines, ramenees a une boite de 1 x 1 x 1 : berline et fourgon, vitres et roues sombres
  const teinter = (g, v) => { const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(v), 3)); return g; };
  const unite = (g) => { g.computeBoundingBox(); const b = g.boundingBox, S = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); return g.translate(-c.x, -b.min.y, -c.z).scale(1 / S.x, 1 / S.y, 1 / S.z); };
  const roues4 = (z0, z1) => [[-0.8, z0], [0.8, z0], [-0.8, z1], [0.8, z1]].map(([x, z]) => new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10).rotateZ(Math.PI / 2).translate(x, 0.36, z).toNonIndexed());
  const loinBas = unite(mergeGeometries([teinter(carBody.clone(), 1), teinter(carTop.clone(), 0.05)]));
  const loinHaut = unite(mergeGeometries([teinter(profile([[-2.7, 0.4], [2.6, 0.4], [2.7, 1.05], [2.2, 1.3], [1.6, 2.3], [-2.6, 2.4], [-2.7, 2.2]], 1.8, 0.05), 1), teinter(mergeGeometries([profile([[2.12, 1.35], [1.62, 2.12], [-2.4, 2.12], [-2.4, 1.45]], 1.95, 0), ...roues4(1.7, -1.7)]), 0.05)]));
  const stall = mergeGeometries([new THREE.BoxGeometry(2.2, 0.9, 1.2).translate(0, 0.45, 0), new THREE.CylinderGeometry(0.04, 0.04, 2.4, 5).translate(0, 1.2, 0)]);
  const parasol = new THREE.ConeGeometry(1.6, 0.6, 8, 1, true).translate(0, 2.5, 0);
  const pile = new THREE.ConeGeometry(1, 0.8, 7).translate(0, 0.4, 0);
  const goal = mergeGeometries([new THREE.CylinderGeometry(0.06, 0.06, 2, 6).translate(-2.5, 1, 0), new THREE.CylinderGeometry(0.06, 0.06, 2, 6).translate(2.5, 1, 0), new THREE.CylinderGeometry(0.06, 0.06, 5, 6).rotateZ(Math.PI / 2).translate(0, 2, 0)]);
  const player = mergeGeometries([new THREE.CapsuleGeometry(0.22, 0.8, 3, 8).translate(0, 0.85, 0), new THREE.SphereGeometry(0.15, 8, 6).translate(0, 1.55, 0)]);
  const bush = new THREE.IcosahedronGeometry(1.1, 1);
  // citerne polyethylene noire (forme "Polytank" : cylindre nervure + couvercle)
  const tank = mergeGeometries([new THREE.CylinderGeometry(0.55, 0.5, 1.25, 12).translate(0, 0.78, 0), new THREE.CylinderGeometry(0.22, 0.3, 0.16, 10).translate(0, 1.48, 0), new THREE.BoxGeometry(0.9, 0.15, 0.9).translate(0, 0.08, 0)]);
  const dish = mergeGeometries([new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5).translate(0, 0.45, 0), new THREE.SphereGeometry(0.42, 10, 5, 0, Math.PI * 2, 0, 0.9).rotateX(-1.2).translate(0, 0.95, 0.12)]);
  const cloth = new THREE.PlaneGeometry(0.55, 0.75).translate(0, -0.38, 0);
  const stele = new THREE.BoxGeometry(0.35, 0.55, 0.07).translate(0, 0.27, 0);
  // banc de place publique : assise et dossier en beton sur deux pieds, la face assise vers -z
  const bench = mergeGeometries([new THREE.BoxGeometry(1.9, 0.08, 0.48).translate(0, 0.45, 0), new THREE.BoxGeometry(1.9, 0.38, 0.07).translate(0, 0.72, 0.22),
    ...[-0.75, 0.75].map(k => new THREE.BoxGeometry(0.12, 0.43, 0.42).translate(k, 0.21, 0))]);
  return { bench, tank, dish, cloth, pole, upole, grass, bush, goal, player, lamp, glow, trunk, crown, neemT, neem, carBody, carTop, loinBas, loinHaut, stall, parasol, pile, stele };
})();
function addMinaret(group, x, z, h, area) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.7 }), green = new THREE.MeshStandardMaterial({ color: 0x2f8f5a, roughness: 0.4, metalness: 0.2 });
  const m = new THREE.Group(); m.position.set(x, 0, z);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.035, h * 0.045, h, 10), white); shaft.position.y = h / 2; shaft.castShadow = true; m.add(shaft);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.06, h * 0.06, h * 0.02, 12), white); ring.position.y = h * 0.82; m.add(ring);
  const top = new THREE.Mesh(new THREE.ConeGeometry(h * 0.04, h * 0.08, 10), green); top.position.y = h + h * 0.04; m.add(top);
  if (area > 3000) { const dome = new THREE.Mesh(new THREE.SphereGeometry(Math.sqrt(area) * 0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), green); dome.position.set(Math.sqrt(area) * 0.25, 11, 0); m.add(dome); }
  group.add(m);
}
const tlMats = {}; // shared lamp materials by state
for (const c of ['r', 'y', 'g']) { tlMats[c + '1'] = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: { r: 0xff2a1a, y: 0xffb000, g: 0x22ff66 }[c], emissiveIntensity: 4 }); tlMats[c + '0'] = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4 }); }
const GEO_FEU = new THREE.CircleGeometry(0.165, 16);
function makeTrafficLight(group, s) {
  const objs = [];
  for (const [dx, dz, axisRot] of [[1, 1, 0], [-1, -1, Math.PI], [1, -1, Math.PI / 2], [-1, 1, -Math.PI / 2]]) {
    const o = 7, h = s.ref + axisRot;
    const q = clearOfRoads(s.x + (Math.cos(s.ref) * dx + Math.sin(s.ref) * dz) * o, s.z + (-Math.sin(s.ref) * dx + Math.cos(s.ref) * dz) * o, -1.4);
    if (!q || isWater(q[0], q[1])) continue; const [x, z] = q;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = h + Math.PI;
    if (cite) { const m = new THREE.Mesh(cite.feuGeo, cite.fonte), mn = new THREE.Mesh(cite.mainGeo, cite.main); m.castShadow = Q.shadow > 0; g.add(m, mn); const lamps = {}; ['r', 'y', 'g'].forEach((c, i) => { const l = new THREE.Mesh(GEO_FEU, tlMats[c + '0']); l.position.set(0, 4.7 - i * 0.45, 0.24); g.add(l); lamps[c] = l; }); group.add(g); objs.push({ s, lamps, heading: h }); continue; }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6), poleMat); pole.position.y = 2.1; g.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 0.32), new THREE.MeshStandardMaterial({ color: 0x151515 })); head.position.y = 4.6; g.add(head);
    const lamps = {}; ['r', 'y', 'g'].forEach((c, i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), tlMats[c + '0']); l.position.set(0, 5.0 - i * 0.38, 0.17); g.add(l); lamps[c] = l; });
    group.add(g); objs.push({ s, lamps, heading: h });
  }
  return objs;
}
function updateTrafficLightVisuals() {
  for (const ch of chunks.values()) for (const list of ch.tl) for (const o of list) {
    const st = o.s.hacked > time ? (Math.floor(time * 4) % 2 ? 'r' : 'y') : signalState(o.s, o.heading);
    for (const c of ['r', 'y', 'g']) o.lamps[c].material = tlMats[c + (c === st ? '1' : '0')];
  }
}
let buildQueue = [];
// On charge autour de l'endroit ou la voiture sera, pas seulement autour d'elle : position prevue = vitesse x temps + acceleration x temps² / 2.
// Le temps prevu est celui qu'il faut pour construire les blocs manquants (mesure en roulant) ; les blocs sont ranges par heure d'arrivee.
const ANTICIPE = new URLSearchParams(location.search).get('anticipe') !== '0', CHARGE = { bloc: 0.35, retard: 0, mini: 9, vus: 0 };
let rayonMoins = 0;
function previsible(px, pz) {
  const vx = player.vx || 0, vz = player.vz || 0, v = Math.hypot(vx, vz); if (!ANTICIPE || v < 4 || !started) return [px, pz, v]; const a = clamp(player.accel || 0, 0, 14), T = clamp(CHARGE.bloc * (2 * Q.radius + 1) + 0.8, 1.5, 4), d = Math.min(CELL * 0.95, v * T + a * T * T / 2); return [px + vx / v * d, pz + vz / v * d, v];
}
const arriveeBloc = (cx, cz, px, pz, v) => { const dx = (cx + 0.5) * CELL - px, dz = (cz + 0.5) * CELL - pz, D = Math.hypot(dx, dz), vers = v > 1 ? (dx * player.vx + dz * player.vz) / (D || 1) : 0; return Math.max(0, D - CELL * 0.6) / Math.max(5, vers) + (vers < -1 ? 6 : 0); };
function updateChunks(px, pz) {
  const R = Math.max(1, Q.radius - rayonMoins), [fx, fz, vj] = previsible(px, pz), gx = cellOf(fx), gz = cellOf(fz), jx = cellOf(px), jz = cellOf(pz), want = new Set();
  for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) if (a * a + b * b <= R * R + 1) want.add(ckey(gx + a, gz + b));
  if (gx !== jx || gz !== jz) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) want.add(ckey(jx + a, jz + b)); // celui ou l'on est, toujours
  for (const [k, ch] of chunks) if (!want.has(k)) { scene.remove(ch.group); ch.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !o.geometry.userData.partage) o.geometry.dispose(); }); chunks.delete(k); colliders.delete(k); if (KIT) KIT.oublier(k); for (let i = players.length - 1; i >= 0; i--) if (players[i].userData.ck === k) players.splice(i, 1); }
  buildQueue = [];
  for (let a = -R - 2; a <= R + 2; a++) for (let b = -R - 2; b <= R + 2; b++) { const k = ckey(gx + a, gz + b); if (want.has(k) && !chunks.has(k)) buildQueue.push([gx + a, gz + b, arriveeBloc(gx + a, gz + b, px, pz, vj)]); }
  buildQueue.sort((p, q) => p[2] - q[2]);
}
renderer.debug.checkShaderErrors = location.search.includes('debug'); // lire le journal des shaders bloque l'image
function preparer(objet) { // compile sans bloquer ; la cible doit etre celle du rendu, sinon les programmes different
  const avant = renderer.getRenderTarget(); if (qIdx !== 0) renderer.setRenderTarget(composer.renderTarget1);
  try { return renderer.compileAsync(objet, camera, scene).catch(() => { }); } catch (e) { console.warn('preparer', e); return Promise.resolve(); } finally { renderer.setRenderTarget(avant); }
}
let enCours = null; // bloc en construction : { k, it }
let tBloc = 0;
function processQueue(n = 2, ms = Infinity) { // n blocs au plus, ou ce qui tient dans ms millisecondes
  const t0 = performance.now(); if (!tBloc && buildQueue.length) tBloc = t0;
  while (n > 0) {
    if (!enCours) { const f = buildQueue.shift(); if (!f) return; const k = ckey(f[0], f[1]); if (chunks.has(k)) continue; enCours = { k, it: construireBloc(f[0], f[1]), tir: hasard(f[0] * 7 + 0.3, f[1] * 7) }; }
    let r; Math.random = tirage = enCours.tir; try { r = enCours.it.next(ms === Infinity); } finally { Math.random = HASARD; }
    if (r.done) { chunks.set(enCours.k, r.value); figerBloc(enCours.k, r.value); enCours = null; n--; if (ms !== Infinity) { const t = performance.now(); if (tBloc) CHARGE.bloc += (clamp((t - tBloc) / 1000, 0.02, 2) - CHARGE.bloc) * 0.2; tBloc = buildQueue.length ? t : 0; } }
    else if (ms !== Infinity && (r.value || performance.now() - t0 > ms)) return;
  }
}

// landmarks
// drapeaux qui flottent : esplanade de la statue, places, monuments, stations, ecoles
const drapeaux = creerDrapeaux(canvasTex);
function planterDrapeaux() {
  const L = [], [mx, mz] = RENAISSANCE, a = -Math.PI / 4, ux = Math.sin(a), uz = Math.cos(a); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const d = 34 + i * 21; L.push([mx + ux * d + uz * 12.5 * s, mz + uz * d - ux * 12.5 * s, 11, 2.6]); }
  for (const m of LIEUX_CELEBRES) { const s = { ...m }; placerCelebre(s); if (m.n === 'mon_obelisque') for (let k = 0; k < 14; k++) { const b = k / 14 * Math.PI * 2; L.push([s.x + Math.sin(b) * 19, s.z + Math.cos(b) * 19, 10, 2.4]); } else for (const q of coins(s, s.W + 3, s.D + 3).slice(2)) if (!roadOverlap(q[0], q[1], 0.6)) L.push([q[0], q[1], 9, 2.1]); }
  const [px, pz] = ll(14.6683, -17.4318); for (let k = 0; k < 10; k++) { const q = [px + (k - 4.5) * 7, pz + 3]; if (!roadOverlap(q[0], q[1], 0.5)) L.push([q[0], q[1], 9, 2.1]); }
  drapeaux.planter(scene, L);
}
const landmarkObjs = []; let faisceau = null, bronzeMat = null;
const RENAISSANCE = [-5919, -5764], PHARE = [-6661, -5945]; // sommets des deux Mamelles, comme dans tools/relief.py
function landmarks() {
  const [mx, mz] = RENAISSANCE, g = new THREE.Group(); g.position.set(mx, 0, mz); scene.add(g); // la colline est dans le relief
  const pierre = new THREE.MeshStandardMaterial({ color: 0xc9bda6, roughness: 0.95 }), pl = new THREE.Mesh(new THREE.CylinderGeometry(25, 26, 1.2, 40), pierre); pl.position.y = 0.1; g.add(pl);
  bronzeMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.42, envMapIntensity: 1.2, emissive: 0xffa040, emissiveIntensity: 0 });
  statue('models/renaissance.bin?v=2').then(geo => { const m = new THREE.Mesh(geo, bronzeMat); m.position.y = 0.6; m.rotation.y = RENAISSANCE.rot ?? -Math.PI / 2; m.castShadow = true; m.receiveShadow = true; g.add(m); }).catch(e => console.warn('statue', e));
  { const N = 198, geo = new THREE.BoxGeometry(17, 0.5, 1.02), im = new THREE.InstancedMesh(geo, pierre, N), o = new THREE.Object3D(); for (let i = 0; i < N; i++) { o.position.set(0, 0.1, 26 + i * 0.98); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.frustumCulled = false; im.rotation.y = -Math.PI / 4; im.receiveShadow = true; g.add(im); // les 198 marches, qui suivent la pente
    for (const s of [-1, 1]) { const r = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 1.1, 2), pierre, 98); for (let i = 0; i < 98; i++) { o.position.set(s * 8.8, 0.4, 27 + i * 2); o.updateMatrix(); r.setMatrixAt(i, o.matrix); } r.frustumCulled = false; r.rotation.y = -Math.PI / 4; g.add(r); } }
  const tour = new THREE.Mesh(HOUSE_GEO.mon_phare, houseMat); tour.position.set(PHARE[0], 0, PHARE[1]); tour.castShadow = true; scene.add(tour);
  { const c = new THREE.ConeGeometry(9, 260, 20, 1, true).translate(0, -130, 0).rotateX(-Math.PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: {}, vertexShader: 'varying float vK; void main() { vK = clamp(abs(position.z) / 260., 0., 1.); vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition; }', fragmentShader: 'varying float vK; void main() { gl_FragColor = vec4(vec3(1., .93, .74) * .22 * pow(1. - vK, 1.6), 1.); }' }); // faisceau tournant, la nuit
    faisceau = new THREE.Group(); for (const a of [0, Math.PI]) { const k = new THREE.Mesh(c, m); k.rotation.y = a; faisceau.add(k); } faisceau.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: 0.9 }))); faisceau.position.set(PHARE[0], LANTERNE, PHARE[1]); faisceau.visible = false; scene.add(faisceau); }
  scene.add(cheminPhare(relief.h, PHARE), escalier(relief.h, [-5424, -5106], [-5387, -5172])); // chemin du phare, escalier de la Divinite
  landmarkObjs.push(g, tour);
}

// ---------------- Models ----------------
const loader = new GLTFLoader(); const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/'); loader.setDRACOLoader(draco);
const CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;
const vmaxJ = () => course && player.cfg.vcourse || player.cfg.vmax; // vcourse : vitesse de pointe des grosses voitures en course (la ville garde vmax)
const CAR_CFG = {
  ferrari:    { len: 4.5, w: 1.95, flip: true,  body: /Body_Color|body/i, label: 'Ferrari 458', vmax: 88 },
  audis4:     { len: 4.5, w: 1.85, body: /^body$/i, label: 'Audi S4', vmax: 72 },
  etron:      { len: 4.99, w: 1.97, body: /CarPaint/i, label: 'Audi e-tron GT', vmax: 75 },
  peugeot405: { len: 4.4, w: 1.72, body: /405_Body/i, hide: /Collision|Shadow/i, label: 'Peugeot 405', vmax: 52 },
  pickup404:  { len: 4.5, w: 1.75, label: 'Peugeot 404 pick-up', vmax: 40 },
  carrapide:  { len: 5.8, w: 2.25, label: 'Car rapide', vmax: 32, vcourse: 56 },
  carrapide_mini: { len: 3.83, src: 't_mini', label: 'Petit car rapide', vmax: 54, vcourse: 62 },
  carrapide2: { len: 5.8, w: 2.25, flip: true, label: 'Car rapide', vmax: 32, vcourse: 56 },
  police:     { len: 4.9, w: 1.9, flip: true, body: /Bodymat/i, label: 'Police', vmax: 60 },
  busddd:     { len: 11.67, src: 't_ddd', label: 'Bus DDD', vmax: 24 },
  bustata:    { len: 7.88, src: 't_tata', label: 'Bus Tata', vmax: 24 },
  t_g:        { len: 4.56, body: /^Peinture/, label: 'Gros 4x4', vmax: 58 },
  t_x:        { len: 4.99, body: /^Peinture/, label: 'SUV coupé', vmax: 66 },
  t_cx:       { len: 4.61, body: /^Peinture/, label: 'SUV', vmax: 58 },
  t_prado:    { len: 4.91, body: /^Peinture/, label: '4x4 familial', vmax: 56 },
  t_maz:      { len: 4.76, body: /^Peinture/, label: 'Berline', vmax: 60 },
  t_cita:     { len: 3.68, body: /^Peinture/, label: 'Citadine', vmax: 48 },
  // supercars de la version Godot (tools/supercar-web.py)
  g_koenig: { len: 4.5, body: /^Peinture/, course: true, label: 'Teranga', vmax: 94 },
  g_centenario: { len: 4.92, body: /^Peinture/, course: true, label: 'Jambaar', vmax: 92 },
  g_svj: { len: 4.94, body: /^Peinture/, course: true, label: 'Ngelaw', vmax: 91 },
  g_goblin: { len: 4.6, body: /^Peinture/, course: true, label: 'Xarit', vmax: 89 },
  g_r8: { len: 4.43, body: /^Peinture/, course: true, label: 'Sahel', vmax: 88 },
  g_corvette: { len: 4.64, body: /^Peinture/, course: true, label: 'Baobab', vmax: 87 },
  g_mustang: { len: 4.8, body: /^Peinture/, course: true, label: 'Lion 221', vmax: 84 },
  k025: { len: 4.65, body: /^Peinture/, label: 'Ngor', vmax: 89 },
  k040: { len: 4.65, body: /^Peinture/, label: 'Ouakam', vmax: 85 },
  k039: { len: 4.7, body: /^Peinture/, label: 'Kayar', vmax: 88 },
  k011: { len: 4.6, body: /^Peinture/, label: 'Yoff', vmax: 81 },
  k051: { len: 4.6, body: /^Peinture/, label: 'Mermoz', vmax: 78 },
  k006: { len: 4.8, body: /^Peinture/, label: 'Lompoul', vmax: 74 },
  u002: { len: 4.5, body: /^Peinture/, label: 'Berline électrique', vmax: 60 },
  u029: { len: 4.6, body: /^Peinture/, label: 'Berline électrique', vmax: 60 },
  u038: { len: 4.7, body: /^Peinture/, label: 'Berline électrique', vmax: 60 },
  u005: { len: 4.2, body: /^Peinture/, label: 'Berline électrique', vmax: 60 },
  s_g:        { len: 4.56, body: /^Peinture/, label: 'Gros 4x4', vmax: 68 },
  t_hil:      { len: 5.48, body: /^Peinture/, label: 'Pick-up', vmax: 54 },
  ndiaga:     { len: 7, w: 2.35, label: 'Ndiaga Ndiaye', vmax: 26, vcourse: 48 },
  taxisn:     { len: 4.3, w: 1.75, flip: true, label: 'Taxi', vmax: 50 },
  clando:     { len: 4.4, w: 1.8, label: 'Clando', vmax: 45 },
  tricycle:   { len: 3.0, w: 1.3, label: 'Tricycle', vmax: 18 },
  mercedes:   { len: 4.5, w: 1.72, h: 1.39, label: 'Mercedes 190E', vmax: 55 },
};
const PROP_CFG = { kiosque_om: { len: 2.6 }, cafe: { len: 2.4 }, fruitcart: { len: 2.4 }, maison: { len: 13 }, maisonbasket: { len: 18 } };
const MODELS = {}, PROPS = {}; for (const g of Object.values(G)) if (g && g.isBufferGeometry) g.userData.partage = true;
// ---------------- Maisons types (tools/maisons_blender.py) ----------------
// Each Blender house becomes one geometry with per-vertex colours, drawn as an InstancedMesh per chunk. The
// "Facade" material is baked white and flagged, so the instance colour paints only the walls (shutters,
// iron, glass and tarps keep their colours).
const HOUSE_GEO = { maison_r1: null, villa: null, immeuble_medina: null };
function houseGeometry(root, cotes = false) { // cotes : murs lateraux nus, habilles dans le shader
  root.updateMatrixWorld(true); const parts = [], lourd = [];
  root.traverse(o => { if (!o.isMesh) return; const mats = Array.isArray(o.material) ? o.material : [o.material];
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    const groups = g.groups.length ? g.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }], n = g.attributes.position.count;
    const col = new Float32Array(n * 3), fac = new Float32Array(n);
    for (const gr of groups) { const m = mats[gr.materialIndex] || mats[0], isF = /^Facade/.test(m.name || ''), isV = /^Glass/.test(m.name || ''), c = isF ? new THREE.Color(1, 1, 1) : m.color;
      for (let i = gr.start; i < gr.start + gr.count; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; fac[i] = isF ? 1 : isV ? -1 : 0; } }
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal'].includes(a)) g.deleteAttribute(a);
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('facade', new THREE.Float32BufferAttribute(fac, 1)); { const a = new Float32Array(n), N = g.attributes.normal, X = g.attributes.position; if (cotes) for (let i = 0; i < n; i++) a[i] = fac[i] === 1 && Math.abs(N.getX(i)) > 0.9 && Math.abs(X.getX(i)) > 4.9 ? 1 : 0; g.setAttribute('pignon', new THREE.Float32BufferAttribute(a, 1)); } g.clearGroups(); parts.push(g); lourd.push(mats.every(m => /^Iron/.test(m.name || ''))); });
  const g = mergeVertices(mergeGeometries(parts)); g.computeBoundingBox(); const b = g.boundingBox.clone(), c = b.getCenter(new THREE.Vector3());
  if (lourd.includes(true) && lourd.includes(false)) { const l = mergeVertices(mergeGeometries(parts.filter((_, i) => !lourd[i]))); l.translate(-c.x, -b.min.y, -c.z); l.computeBoundingSphere(); l.userData.partage = true; g.userData.loin = l; }
  g.translate(-c.x, -b.min.y, -c.z); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.size = g.boundingBox.getSize(new THREE.Vector3()); return g;
}
const houseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); houseMat.defines = { ...houseMat.defines, RLF_PIED: 1 };
const houseOmbre = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); houseOmbre.defines = { RLF_PIED: 1 };
houseMat.onBeforeCompile = (sh) => {
  sh.vertexShader = 'attribute float facade; varying float vVi; varying vec3 vHP, vHN; varying float vHi, vPi; attribute float pignon;\n' + sh.vertexShader.replace('#include <color_vertex>', `
    vColor = vec3(1.0);
    vColor *= color.xyz;
    #ifdef USE_INSTANCING_COLOR
      vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, max(facade, 0.));
    #endif
    vVi = step(facade, -.5); vHP = position; vHN = normal; vHi = 0.; vPi = pignon;
    #ifdef USE_INSTANCING
      vHi = fract(instanceMatrix[3].x * .137 + instanceMatrix[3].z * .071);
    #endif`);
  // vitre : ciel reflete, plus clair vers le haut, et un rideau a une fenetre sur deux
  sh.fragmentShader = 'varying float vVi; varying vec3 vHP, vHN; varying float vHi, vPi;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    if (vVi > .5) { float cote = abs(vHN.x) > abs(vHN.z) ? vHP.z : vHP.x; vec2 c = vec2(cote / 1.9, vHP.y / 3.1), id = floor(c); float r = fract(sin(dot(id, vec2(12.98, 78.23)) + vHi * 40. + floor(vHN.x * 2. + vHN.z * 5.)) * 43758.5), h = fract(c.y);
      vec3 ciel = mix(vec3(.13, .165, .2), vec3(.34, .44, .54), smoothstep(.2, .85, h + .12 * sin(cote * 2.1 + vHi * 9.))), rideau = mix(vec3(.62, .57, .48), vec3(.5, .42, .36), step(.8, r)) * (.8 + .2 * sin(cote * 38.));
      diffuseColor.rgb = r > .5 ? mix(rideau, ciel, .34) : ciel; }
    if (vPi > .5) { vec2 q = vec2(vHP.z, vHP.y), w = max(fwidth(q), vec2(.004)); vec3 mur = diffuseColor.rgb;
      #define RC(a, b) (smoothstep(a.x - w.x, a.x + w.x, q.x) * (1. - smoothstep(b.x - w.x, b.x + w.x, q.x)) * smoothstep(a.y - w.y, a.y + w.y, q.y) * (1. - smoothstep(b.y - w.y, b.y + w.y, q.y)))
      vec3 base = vHi < .3 ? vec3(.2, .36, .44) : vHi < .55 ? vec3(.48, .2, .12) : mur * .6; mur = mix(mur, base, 1. - smoothstep(1.05 - w.y, 1.05 + w.y, q.y));
      for (int i = 0; i < 4; i++) { float fi = float(i), haut = floor(fi * .5), sg = mod(fi, 2.) * 2. - 1.; vec2 c = vec2(sg * 2.75, 1.75 + 3.15 * haut), d = vec2(.58, .68), a = c - d, b = c + d; if (fract(vHi * 37. + fi * .29) < .2) continue; // une fenetre de temps en temps absente
        mur = mix(mur, vec3(.8, .77, .7), RC((a - .1), (b + .1))); vec3 v = mix(vec3(.13, .165, .2), vec3(.34, .44, .54), smoothstep(a.y, b.y, q.y)); if (fract(vHi * 53. + fi * .37) > .5) v = mix(vec3(.6, .55, .46) * (.85 + .15 * sin(q.x * 40.)), v, .3); v *= mix(.5, 1., smoothstep(0., .3, b.y - q.y)); v = mix(v, vec3(.2, .16, .12), 1. - smoothstep(.02, .03 + w.x, abs(q.x - c.x))); mur = mix(mur, v, RC(a, b));
        if (haut > .5 && fract(vHi * 71. + fi * .41) > .6) { vec2 e = vec2(c.x - .4, a.y - .66), f = e + vec2(.8, .46); mur = mix(mur, vec3(.74, .74, .71), RC(e, f)); mur = mix(mur, vec3(.12), 1. - smoothstep(.16, .17 + w.x, length(q - e - vec2(.28, .23)))); mur *= 1. - .35 * RC((e - vec2(0., .22)), vec2(f.x, e.y)); } }
      diffuseColor.rgb = mur; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .22, vVi);');
};
// which house types suit a neighbourhood (from the Street View survey)
const HOUSE_OF = new Map([['plateau', ['immeuble_medina']], ['medina', ['immeuble_medina', 'immeuble_medina', 'maison_r1']], ['sicap', ['maison_r1', 'maison_r1', 'villa']],
  ['villa', ['villa', 'villa', 'maison_r1']], ['banlieue', ['maison_r1']], ['touba', ['maison_r1']], ['diourbel', ['maison_r1']], ['rufisque', ['maison_r1', 'immeuble_medina']], ['village', ['maison_r1']]]);
const styleName = st => Object.keys(STYLES).find(k => STYLES[k] === st);
// fit a house model to a rectangular OSM footprint (or a generated plot): scale to it, front toward the street
function fitHouse(pts, st, list) {
  if (pts.length !== 4) return null;
  const e = [0, 1, 2, 3].map(i => [pts[(i + 1) % 4][0] - pts[i][0], pts[(i + 1) % 4][1] - pts[i][1]]), len = e.map(v => Math.hypot(...v));
  for (let i = 0; i < 4; i++) if (Math.abs((e[i][0] * e[(i + 1) % 4][0] + e[i][1] * e[(i + 1) % 4][1]) / (len[i] * len[(i + 1) % 4] || 1)) > 0.2) return null; // not a rectangle
  const a = (len[0] + len[2]) / 2, b = (len[1] + len[3]) / 2, u = [e[0][0] / len[0], e[0][1] / len[0]], v = [-u[1], u[0]];
  const cx = pts.reduce((s, p) => s + p[0], 0) / 4, cz = pts.reduce((s, p) => s + p[1], 0) / 4;
  const n = pick(HOUSE_OF.get(styleName(st)) || ['maison_r1']), g = HOUSE_GEO[n]; if (!g) return null;
  const S = g.userData.size, opts = [];
  // front along +/-v (model x along u) or +/-u (model x along v)
  for (const [fx, fz, w, d] of [[v[0], v[1], a, b], [-v[0], -v[1], a, b], [u[0], u[1], b, a], [-u[0], -u[1], b, a]]) {
    const kx = w / S.x, kz = d / S.z; if (kx < 0.7 || kx > 1.45 || kz < 0.7 || kz > 1.45 || Math.max(kx / kz, kz / kx) > 1.4) continue;
    const nr = nearestRoad(cx + fx * d / 2, cz + fz * d / 2, 1); if (!nr) continue;
    opts.push({ fx, fz, kx, kz, d: nr.d });
  }
  if (!opts.length) return null; opts.sort((p, q) => p.d - q.d); const o = opts[0];
  return { n, x: cx, z: cz, rot: Math.atan2(o.fx, o.fz), sx: o.kx, sy: Math.sqrt(o.kx * o.kz), sz: o.kz, col: n === 'villa' ? pick([0xf6f2ea, 0xf1ebe0, 0xefe6d6, 0xe9e2d6]) : facadeOf(st) };
}
// moins de morceaux a dessiner : les petites pieces unies d'une voiture n'en font plus que deux (mates, metal), seules les grandes portent une ombre,
// et l'interieur, les ecussons et le dessous (`fin`) disparaissent des que la voiture est loin
const PIECE_LUMIERE = /glass|light|led\b|window|vitre|phare|feu|lamp|optic|optique|signal|reflect|mirror|chrome|pare|glow|emiss/i, PIECE_FINE = /interior|gauge|seat|leather|carpet|emblem|badge|defrost|cross|undercarriage|needle|carbon/i;
function alleger(auto) {
  const S = auto.userData.size, lots = [[], []];
  for (const m of auto.children) { const q = m.material; if (!m.isMesh || m.userData.body || q.map || q.normalMap || q.emissiveMap || q.transparent || (q.emissive && q.emissive.getHex()) || PIECE_LUMIERE.test(q.name || '')) continue; lots[q.metalness > 0.5 ? 1 : 0].push(m); }
  for (const [i, L] of lots.entries()) { if (L.length < 2) continue;
    const parts = L.map(m => { const g = m.geometry.clone(), n = g.attributes.position.count, a = new Float32Array(n * 3), k = m.material.color; for (let j = 0; j < n; j++) { a[j * 3] = k.r; a[j * 3 + 1] = k.g; a[j * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; });
    const g = mergeGeometries(parts); if (!g) continue; const q = L.reduce((t, m) => t + m.material.roughness, 0) / L.length;
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: i ? 'pieces_metal' : 'pieces_mates', vertexColors: true, roughness: q, metalness: i ? 0.85 : 0.05, side: L.some(u => u.material.side === THREE.DoubleSide) ? THREE.DoubleSide : THREE.FrontSide })); for (const u of L) auto.remove(u); auto.add(m); }
  for (const m of auto.children) { if (!m.isMesh) continue; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.getSize(new THREE.Vector3()); m.castShadow = !m.material.transparent && b.x * b.z > S.x * S.z * 0.35 && !PIECE_FINE.test(m.material.name || ''); if (PIECE_FINE.test(m.material.name || '') && !m.userData.body) m.userData.fin = true; }
}
function normalize(root, cfg) {
  root.updateMatrixWorld(true);
  // real glass (transmission) makes three.js draw the whole city twice per frame: plain tinted glass instead
  root.traverse(o => { for (const m of o.isMesh ? [o.material].flat() : []) if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, 0.45); m.roughness = Math.min(m.roughness, 0.15); m.depthWrite = false; } });
  const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
  const rot = (size.x > size.z ? Math.PI / 2 : 0) + (cfg.flip ? Math.PI : 0);
  const R = new THREE.Matrix4().makeRotationY(rot);
  const byMat = new Map(), roues = new Map();
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (cfg.course) mat.vertexColors = false;
    if (cfg.hide && cfg.hide.test(mat.name || '')) return;
    let g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); g.applyMatrix4(R);
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a) && !(a === 'uv1' && cfg.course && cfg.body.test(mat.name || ''))) g.deleteAttribute(a);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (cfg.course) { const r = [o, o.parent].find(q => /^roue_\d/.test(q?.name || '')); if (r) { g.computeBoundingBox(); (roues.get(r) || roues.set(r, new THREE.Box3()).get(r)).union(g.boundingBox); } }
    let e = byMat.get(mat); if (!e) byMat.set(mat, e = []); e.push(g);
  });
  const out = new THREE.Group(); const b2 = new THREE.Box3();
  const meshes = [];
  for (const [mat, list] of byMat) { const g = mergeGeometries(list); if (!g) continue; g.computeBoundingBox(); b2.union(g.boundingBox); const m = new THREE.Mesh(g, mat); m.castShadow = true; meshes.push(m); }
  for (const m of meshes) { const q = m.material, k = q.color; if (q.map || !k || q.transparent || cfg.body?.test(q.name || '')) continue; // jantes et pare-chocs livres en blanc uni : metal
    if (Math.min(k.r, k.g, k.b) > 0.55 && Math.max(k.r, k.g, k.b) - Math.min(k.r, k.g, k.b) < 0.05 && m.geometry.boundingBox.max.y - b2.min.y < (b2.max.y - b2.min.y) * 0.45) { k.setRGB(0.5, 0.51, 0.53); q.metalness = 0.85; q.roughness = 0.36; } }
  const s2 = b2.getSize(new THREE.Vector3()), c = b2.getCenter(new THREE.Vector3()), sc = cfg.len / Math.max(s2.x, s2.z);
  // some models are far too wide for their length (open doors, mirrors, bad export): squeeze width to the real vehicle
  const sx = cfg.w && s2.x * sc > cfg.w ? cfg.w / s2.x : sc;
  const sy = cfg.h ? cfg.h / s2.y : sc; // a few models are too tall for the real car (roof rack, bad export)
  for (const m of meshes) { m.geometry.translate(-c.x, -b2.min.y, -c.z); m.geometry.scale(sx, sy, sc); out.add(m); if (cfg.body && cfg.body.test(m.material.name || '')) m.userData.body = true; }
  out.userData.size = new THREE.Vector3(s2.x * sx, s2.y * sy, s2.z * sc);
  if (cfg.vmax) cfg.w ??= Math.min(2.05, +out.userData.size.x.toFixed(2)); // largeur : chocs, nitro, projections
  if (cfg.vmax || meshes.length > 9) alleger(out);
  if (cfg.vmax) try { out.userData.roulante = separerRoues(out, roues.size === 4 ? [...roues.values()].map(b => { for (const p of [b.min, b.max]) p.set((p.x - c.x) * sx, (p.y - b2.min.y) * sy, (p.z - c.z) * sc); return b; }) : null); } catch (e) { console.warn('roues', e); }
  return out;
}
function makeCar(name, color) {
  const tpl = MODELS[name] || MODELS.peugeot405; if (!MODELS[name]) name = 'peugeot405'; const g = tpl.clone();
  if (color != null) g.traverse(o => { if (o.isMesh && o.userData.body) { o.material = o.material.clone(); o.material.color.set(color); if (o.material.map && name !== 'police') o.material.map = null; o.material.roughness = 0.27; o.material.metalness = 0.5; } });
  g.userData.cfg = CAR_CFG[name] || CAR_CFG.peugeot405; g.userData.model = name; scene.add(g); return g;
}
function placeProp(group, name, x, z, h) { const P = group.userData.props ||= {}; (P[name] ||= []).push([x, z, h]); }
// un seul lot par modele et par quartier, au lieu d'un objet par exemplaire
function poserProps(group) {
  const P = group.userData.props; if (!P) return; delete group.userData.props; const o = new THREE.Object3D();
  for (const [n, l] of Object.entries(P)) for (const c of PROPS[n].children) { if (!c.isMesh) continue;
    const im = new THREE.InstancedMesh(c.geometry, c.material, l.length); l.forEach(([x, z, h], i) => { o.position.set(x, 0, z); o.rotation.set(0, h, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.computeBoundingSphere(); im.castShadow = c.castShadow; group.add(im);
    const g = c.geometry.userData.loin ??= simplifier(c.geometry, PROP_CFG[n].len > 6 ? 0.4 : 0.14), petit = PROP_CFG[n].len < 6;
    const e = { im, l: null, xz: l.map(p => [p[0], p[1]]), m: im.instanceMatrix.array.slice(), c: null, cle: null, max: petit ? 170 : 0 };
    if (g !== c.geometry) { e.l = new THREE.InstancedMesh(g, c.material, l.length); e.l.instanceMatrix.copy(im.instanceMatrix); e.l.boundingSphere = im.boundingSphere.clone(); e.l.castShadow = im.castShadow; group.add(e.l); im.count = 0; }
    (group.userData.maisons ||= []).push(e); }
}
// version lointaine : les sommets d'une meme petite case se rejoignent, les triangles ecrases disparaissent
function simplifier(geo, pas) {
  const P = geo.attributes.position, I = geo.index, n = I ? I.count : P.count; if (n < 900) return geo;
  const id = new Map(), rep = new Int32Array(P.count); for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) / pas) + ',' + Math.round(P.getY(i) / pas) + ',' + Math.round(P.getZ(i) / pas); let v = id.get(k); if (v === undefined) id.set(k, v = i); rep[i] = v; }
  const idx = [], vus = new Set(); for (let t = 0; t < n; t += 3) { const a = I ? I.getX(t) : t, b = I ? I.getX(t + 1) : t + 1, c = I ? I.getX(t + 2) : t + 2, A = rep[a], B = rep[b], C = rep[c]; if (A === B || B === C || A === C) continue; const k = A < B && A < C ? A + ',' + B + ',' + C : B < C && B < A ? B + ',' + C + ',' + A : C + ',' + A + ',' + B; if (vus.has(k)) continue; vus.add(k); idx.push(a, b, c); }
  if (idx.length > n * 0.75) return geo; const g = geo.clone(), Q = g.attributes.position; for (let i = 0; i < P.count; i++) Q.setXYZ(i, P.getX(rep[i]), P.getY(rep[i]), P.getZ(rep[i]));
  g.setIndex(idx); g.computeBoundingSphere(); g.userData = { partage: true }; return g;
}
// les matieres unies d'un modele deviennent une seule matiere a couleurs de sommets
function fondre(racine) {
  const unis = racine.children.filter(m => m.isMesh && !m.material.map && !m.material.normalMap && !m.material.emissiveMap && !m.material.transparent && !(m.material.emissive && m.material.emissive.getHex())); if (unis.length < 2) return racine;
  const parts = unis.map(m => { const g = m.geometry.clone(), n = g.attributes.position.count, a = new Float32Array(n * 3), k = m.material.color; for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return g; });
  const g = mergeGeometries(parts); if (!g) return racine; const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: unis.some(u => u.material.side === THREE.DoubleSide) ? THREE.DoubleSide : THREE.FrontSide }));
  m.castShadow = true; for (const u of unis) racine.remove(u); racine.add(m); return racine;
}
// barreaux et details fins : seulement pour les maisons a moins de 80 m
// un quartier pose ne bouge plus : ses matrices ne sont plus recalculees a chaque image
function figerBloc(k, ch) { const G = ch.group; if (!G) return; G.updateMatrixWorld(true); const vifs = new Set(players.filter(p => p.userData.ck === k)), geres = new Set((G.userData.maisons || []).flatMap(e => [e.im, e.l]));
  ch.petits = []; for (const o of G.children) { let vif = vifs.has(o); if (vifs.size && !vif) o.traverse(q => { if (vifs.has(q)) vif = true; }); if (vif) continue; o.matrixWorldAutoUpdate = false;
    if (o.userData.details) { o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere, c = b.center.clone().applyMatrix4(o.matrixWorld); ch.petits.push({ o, x: c.x, z: c.z, d: b.radius + (o.userData.portee || (qIdx ? 320 : 140)), cache: false }); continue; }
    if (!o.isInstancedMesh || geres.has(o) || !o.count) continue; if (!o.boundingSphere) o.computeBoundingSphere(); const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const e = o.instanceMatrix.array, c = o.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
    let t = 0; for (let i = 0; i < o.count * 16; i += 16) t = Math.max(t, Math.hypot(e[i], e[i + 1], e[i + 2]), Math.hypot(e[i + 4], e[i + 5], e[i + 6]), Math.hypot(e[i + 8], e[i + 9], e[i + 10]));
    ch.petits.push({ o, x: c.x, z: c.z, d: o.boundingSphere.radius + (g.boundingSphere.radius + g.boundingSphere.center.length()) * t * 130, cache: false }); } }
// un lot dont chaque objet fait moins de 5 pixels de haut n'est plus dessine
function majPetits(x, z) { for (const ch of chunks.values()) for (const p of ch.petits || []) { const loin = Math.hypot(p.x - x, p.z - z) > p.d; if (loin && !p.cache && p.o.visible) { p.o.visible = false; p.cache = true; } else if (!loin && p.cache) { p.o.visible = true; p.cache = false; } } }
function majMaisons(x, z) { majPetits(x, z);
  const R = 80 * 80; for (const ch of chunks.values()) for (const e of ch.group.userData.maisons || []) {
    const pres = [], loin = [], M = e.max * e.max; e.xz.forEach(([a, b], i) => { const d = (a - x) ** 2 + (b - z) ** 2; if (M && d > M) return; (d < R || !e.l ? pres : loin).push(i); }); const cle = pres.join() + '/' + loin.join(); if (cle === e.cle) continue; e.cle = cle;
    for (const [im, l] of [[e.im, pres], [e.l, loin]]) { if (!im) continue; l.forEach((i, k) => { im.instanceMatrix.array.set(e.m.subarray(i * 16, i * 16 + 16), k * 16); if (e.c) im.instanceColor.array.set(e.c.subarray(i * 3, i * 3 + 3), k * 3); }); im.count = l.length; im.visible = l.length > 0; im.instanceMatrix.clearUpdateRanges(); im.instanceMatrix.addUpdateRange(0, l.length * 16); im.instanceMatrix.needsUpdate = l.length > 0; if (e.c) { im.instanceColor.clearUpdateRanges(); im.instanceColor.addUpdateRange(0, l.length * 3); im.instanceColor.needsUpdate = l.length > 0; } } }
}
// gens de Dakar, chat et oiseaux modelises dans Blender (tools/gens_blender.py)
const GENS_TYPES = {}, GENS = {}; let catGLB = null, birdGLB = null;
async function loadAll(progress) {
  const names = Object.keys(CAR_CFG), props = Object.keys(PROP_CFG); let done = 0; const total = names.length + props.length + Object.keys(GENS_TYPES).length + 1;
  const tick = () => progress(++done / total);
  await Promise.all([
    ...names.map(n => loader.loadAsync(`models/${CAR_CFG[n].src || n}.glb`).then(g => { corrigerModele(THREE, g.scene); MODELS[n] = normalize(g.scene, CAR_CFG[n]); }).catch(e => console.warn('model', n, e)).finally(tick)),
    ...props.map(n => loader.loadAsync(`models/${n}.glb`).then(g => { PROPS[n] = fondre(normalize(g.scene, PROP_CFG[n])); PROPS[n].traverse(o => { if (o.isMesh) o.geometry.userData.partage = true; }); }).catch(e => console.warn('prop', n, e)).finally(tick)),
    ...Object.keys(GENS_TYPES).map(n => loader.loadAsync(`models/gens_${n}.glb`).then(g => { GENS[n] = g; }).catch(e => console.warn('gens', n, e)).finally(tick)),
    loader.loadAsync('models/chat.glb').then(g => { catGLB = g; }).catch(e => console.warn(e)).finally(tick),
    loader.loadAsync('models/oiseau.glb').then(g => { birdGLB = g; }).catch(e => console.warn(e)),
    ...Object.keys(HOUSE_GEO).map(n => loader.loadAsync(`models/${n}.glb`).then(g => { HOUSE_GEO[n] = houseGeometry(g.scene, n === 'maison_r1'); if (HOUSE_GEO[n]) HOUSE_GEO[n].userData.partage = true; }).catch(e => console.warn('maison', n, e))),
  ]);
  await chargerLivrees(THREE, MODELS);
  { const t = performance.now(); Object.assign(HOUSE_GEO, creerMosquees(), creerMonuments()); console.info('mosquees', Math.round(performance.now() - t) + ' ms'); }
}

// ---------------- Player ----------------
const PLAYER_CARS = ['ferrari', 'g_koenig','g_centenario','g_svj','g_goblin','g_r8','g_corvette','g_mustang', 'etron', 's_g', 'carrapide'];
const player = { mesh: null, model: 'ferrari', x: 0, z: 0, h: 0, vx: 0, vz: 0, steer: 0, hp: 100, cfg: null };
const headL = new THREE.SpotLight(0xfff2d0, 190, 90, 0.42, 0.75, 1.25), headR = headL.clone();
scene.add(headL, headR, headL.target, headR.target);
// ---- car damage: dents the player car mesh near the impact point, smoke/fire when badly hit
const smokeTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false);
const smoke = []; for (let i = 0; i < 40; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; scene.add(sp); smoke.push({ sp, life: 0 }); }
let smokeT = 0;
function emitSmoke(dt) {
  if (player.hp > 45) return; smokeT -= dt; if (smokeT > 0) return; smokeT = player.hp < 20 ? 0.04 : 0.1;
  const p = smoke.find(q => q.life <= 0); if (!p) return;
  const fx = Math.sin(player.h), fz = Math.cos(player.h), L = player.cfg.len * 0.4;
  p.sp.position.set(player.x + fx * L + rand(-.3, .3), 0.9, player.z + fz * L + rand(-.3, .3)); p.life = 1.6; p.sp.visible = true;
  p.fire = false; p.sp.material.color.set(p.fire ? 0xff7a20 : (player.hp < 25 ? 0x222222 : 0x9a9a9a));
}
function updateSmoke(dt) { emitSmoke(dt); for (const p of smoke) { if (p.life <= 0) continue; p.life -= dt; p.sp.position.y += dt * (p.fire ? 2.5 : 1.6); const k = 1 - p.life / 1.6; p.sp.scale.setScalar((p.fire ? 0.8 : 1) + k * (p.fire ? 1.2 : 3.5)); p.sp.material.opacity = Math.max(0, p.life / 1.6) * (p.fire ? 0.9 : 0.55); if (p.life <= 0) p.sp.visible = false; } }
function damageCar(wx, wz, strength) { froisser(THREE, player.mesh, wx, wz, strength, true); }
let nitro = 1, boosting = false, derive = 0;
const flameTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.35, "rgba(90,170,255,.9)"); r.addColorStop(1, "rgba(40,80,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false);
const flames = [0, 1].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.visible = false; scene.add(sp); return sp; });
const nitroLight = new THREE.PointLight(0xff4fd0, 0, 12); scene.add(nitroLight);
const LUM = [sun, headL, headR, nitroLight]; // lumieres soulevees avec le relief
function updateNitroFx() {
  const fx = Math.sin(player.h), fz = Math.cos(player.h), L = player.cfg.len / 2 + 0.25;
  for (const f of flames) f.visible = false; // jets, lueur et onde : nitro.js
}
const enHexa = p => { if (p == null) return null; const f = PEINTURES.find(q => q.id === p); return f ? f.couleur : new THREE.Color(p).getHex(); };
function setPlayerCar(name, col = null) {
  setTimeout(() => enLigne.voiture(player.model, col ?? teinteJoueur), 0);
  if (player.mesh) { scene.remove(player.mesh); player.mesh.traverse(o => { if (o.isMesh && !o.userData.deRoue) o.geometry.dispose(); }); }
  player.model = name; player.mesh = makeCar(name, name === 'ferrari' ? 0xc8141c : name === 'etron' ? 0x2a2f36 : col);
  player.mesh.traverse(o => { if (o.isMesh && !o.userData.deRoue) { o.geometry = o.geometry.clone(); if (o.userData.body) o.material = o.material.clone(); } }); // own copy so dents stay on this car
  propulseurs(THREE, player.mesh, name, mergeGeometries); if (eng) eng.type(name); player.cfg = CAR_CFG[name]; $('carname').textContent = player.cfg.label; if (teinteJoueur != null && col == null) peindreVoiture(THREE, player.mesh, teinteJoueur, name); reposer(player.mesh); player.teinte = garage?.peignable && !garage.peignable(name) ? null : enHexa(teinteJoueur);
  { let c = player.teinte; if (c == null) player.mesh.traverse(o => { if (o.isMesh && o.userData.body && o.material.color && !o.material.map) c = o.material.color.getHex(); }); vitesse.peinture(c ?? 0x9aa0a6); vitesse.nitroCouleurs(...nitroDe(name, player.teinte)); }
}
function spawnAt(x, z) {
  if (aPied) remonter();
  const nr = nearestRoad(x, z, 3, r => r.t <= 6) || nearestRoad(x, z, 6);
  if (nr) { const ln = laneFor(nr.r); x = nr.x - Math.cos(nr.h) * ln; z = nr.z + Math.sin(nr.h) * ln; player.h = nr.h; } // right-hand lane
  player.x = x; player.z = z; player.vx = player.vz = 0; player.hp = 100;
  player.y = nr && nr.r.y ? segLift(nr.r, nr.i, nr.t) + 0.16 : undefined; player.deck = null; player.ya = undefined; player.vy = 0; player.air = 0;
  camPos.set(x - Math.sin(player.h) * 10, 5, z - Math.cos(player.h) * 10);
  updateChunks(x, z); processQueue(30);
  for (const c of traffic) removeCar(c); traffic.length = 0;
  foule?.vider(); for (const p of peds) p.g.visible = false; for (const a of [...cats, ...birds]) a.g.visible = false;
}

// ---------------- Input ----------------
const keys = {};
addEventListener('keydown', e => {
  if (e.repeat) return; keys[e.code] = true; initAudio();
  if (fullOpen && (e.code === 'KeyM' || e.code === 'Escape')) return toggleFullMap(false);
  if (course && toucheCourse(e.code)) return;
  if (aPied && started && !enPause && armes?.touche(e.code)) return;
  switch (e.code) {
    case 'Escape': if (started && !course) mettreEnPause(); break;
    case 'KeyX': if (started) ouvrirCourses(); break;
    case 'KeyM': toggleFullMap(true); break;
    case 'KeyC': camMode = (camMode + 1) % VUES.length; { const n = 'Caméra : ' + VUES[camMode].toLowerCase(); course && courseUI ? courseUI.annoncer(n, '', 1.2) : toast(n); } break;
    case 'KeyN': ambCourse = false; modeIdx = (modeIdx + 1) % MODES.length; applyMode(); break;
    case 'KeyV': if (aPied) remonter(); { const L = PLAYER_CARS.concat('audis4', 'clando').filter(n => MODELS[n] && boutique.a(n)); setPlayerCar(L[(L.indexOf(player.model) + 1) % L.length]); toast(player.cfg.label); break; }
    case 'KeyR': if (aPied) remonter(); setPlayerCar(player.model); spawnAt(player.x, player.z); busted = false; showBig(''); break;
    case 'KeyE': bouton(); break;
    case 'KeyL': if (!aPied) hackLight(); break;
    case 'KeyF': hackCar(); break;
    case 'KeyG': blackout(); break;
    case 'KeyH': horn(); break;
    case 'KeyT': onDuty = !onDuty; if (!onDuty) { mission = null; waypoint = null; } toast(onDuty ? 'En service' : 'Hors service'); break;
    case 'KeyJ': skipTravel(); break;
    case 'KeyY': nextStation(); break;
    case 'KeyK': toggleGoogle3D(); break;
    case 'KeyP': qIdx = (qIdx + 1) % QUALITY.length; try { localStorage.setItem('dow-quality', qIdx); } catch (e) { } toast(`Qualité : ${QUALITY[qIdx].name}, rechargement`); setTimeout(() => location.reload(), 700); break;
    case 'Digit1': case 'Digit2': case 'Digit3': { const c = CITIES[e.code.slice(-1)]; clearWanted(); spawnAt(c.p[0], c.p[1]); toast(`Bienvenue à ${c.name}`); break; }
  }
});
addEventListener('keyup', e => keys[e.code] = false);
let camMode = 0;

// ---------------- Collisions ----------------
function collide(x, z, r, y = 0) { // returns push vector or null; things with a `top` (bridge pillars) are passed over
  const gx = cellOf(x), gz = cellOf(z); let px = 0, pz = 0, hit = false;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const cols = colliders.get(ckey(gx + a, gz + b)); if (!cols) continue;
    for (const c of cols) {
      if (x + r < c.minx || x - r > c.maxx || z + r < c.minz || z - r > c.maxz || (c.top !== undefined && y > c.top - 0.5)) continue;
      const pts = c.pts; let bd = 1e9, bx = 0, bz = 0;
      for (let i = 0; i < pts.length; i++) { const [ax, az] = pts[i], [cx, cz] = pts[(i + 1) % pts.length], dx = cx - ax, dz = cz - az, L2 = dx * dx + dz * dz || 1; const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), qx = ax + dx * t, qz = az + dz * t, d = Math.hypot(x - qx, z - qz); if (d < bd) { bd = d; bx = qx; bz = qz; } }
      const inside = inPoly(x, z, pts);
      if (inside || bd < r) { hit = true; let nx = x - bx, nz = z - bz; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L; if (inside) { nx = -nx; nz = -nz; } const depth = inside ? r + bd : r - bd; px += nx * depth; pz += nz * depth; }
    }
  }
  const pir = plage && plage.pousser(x, z, r); if (pir) { hit = true; px += pir[0]; pz += pir[1]; }
  const b = brt && brt.pousser(x, z, r); if (b) { hit = true; px += b[0]; pz += b[1]; }
  return hit ? [px, pz] : null;
}

// ---------------- Traffic ----------------
const traffic = []; const pools = {};
const TRAFFIC_MIX_DAKAR = [['taxisn', 17], ['clando', 6], ['carrapide', 8], ['carrapide2', 5], ['carrapide_mini', 1.5], ['ndiaga', 7], ['bustata', 8], ['busddd', 6], ['pickup404', 3], ['audis4', 2], ['tricycle', 3], ['charrette', 5], ['police', 2], ['t_cx', 12], ['t_maz', 12], ['t_cita', 13], ['t_prado', 9], ['t_hil', 9], ['t_g', 2.5], ['t_x', 3], ['g_svj', 0.4], ['g_r8', 0.4], ['g_mustang', 0.5], ['g_corvette', 0.4], ['u002', 1.4], ['u029', 1.4], ['u038', 1.2], ['u005', 1.4]];
const LUXE = { aise: 4, moyensup: 2, centre: 1.8 }, mixAise = (k) => TRAFFIC_MIX_DAKAR.map(([n, w]) => [n, /^(t_(g|x)|g_\w+|u\d+)$/.test(n) ? w * k : /^(charrette|tricycle|pickup404)$/.test(n) ? w / k : w]), MIX_AISE = Object.fromEntries(Object.entries(LUXE).map(([q, k]) => [q, mixAise(k)])); // plus de belles voitures dans les beaux quartiers
const TEINTES_T = { t_g: [0x101214, 0x101214, 0xd8d8d4, 0x4a4f52, 0x5b6048], t_x: [0x101418, 0x15304f, 0xdcdcd8, 0x5a5f64, 0x6b1518], t_cx: [0x7d1016, 0xdedcd6, 0x2c3034, 0x8f979c, 0x1c3d66], t_prado: [0xe4e2da, 0xe4e2da, 0x24282b, 0x9b9a90, 0x6f6a58], t_maz: [0xb9bdc0, 0x7d1016, 0x15181b, 0xe4e4e0, 0x24466e], t_cita: [0xc88512, 0xb5201c, 0xe4e4e0, 0x2b75a8, 0x7f8a3a, 0x9aa1a6], u002: [0x8f979c, 0x15304f, 0xdedcd6, 0x7d1016], u029: [0xdedcd6, 0x2c3034, 0x2f6f8f], u038: [0xe9e8e4, 0x101418, 0x1c3d66], u005: [0x5b8fb0, 0xe4e4e0, 0x7f8a3a, 0xb5651c], t_hil: [0xe6e4dc, 0xe6e4dc, 0xe6e4dc, 0x8f979c, 0x7d1016, 0x24282b] };
const TRAFFIC_MIX_TOWN = [['pickup404', 12], ['clando', 14], ['ndiaga', 12], ['taxisn', 6], ['tricycle', 14], ['t_cita', 10], ['t_hil', 8], ['bustata', 4], ['charrette', 14], ['police', 1]];
const weighted = mix => { let s = 0; for (const [, w] of mix) s += w; let r = Math.random() * s; for (const [n, w] of mix) if ((r -= w) <= 0) return n; return mix[0][0]; };
const CIVIL_COLORS = [0xf0eee8, 0xc2c7cb, 0x1b1e22, 0xa3161c, 0x0f4c96, 0x1f6b48, 0xd8902a, 0x6f7a82];
function takeCar(name) { const m = takeCar0(name); MODELS[name]?.userData.equipage?.(m); return m; }
function takeCar0(name) { const p = pools[name]; if (p && p.length) { const m = p.pop(); m.visible = true; return m; } let col = null; if (name === 'peugeot405') col = pick(CIVIL_COLORS); if (TEINTES_T[name]) col = pick(TEINTES_T[name]); if (name === 'police') col = 0x5d7fd6; return makeCar(name, col); }
const proxyGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
function setLOD(mesh, far, d = 0) {
  const lm = MODELS[mesh.userData.model]?.userData.lod; if (lm) return lm(mesh, d);
  const fin = d < 34; if (mesh.userData.far === far && (far || mesh.userData.fin === fin)) return; mesh.userData.far = far; mesh.userData.fin = fin;
  if (!mesh.userData.proxy) { const sz = mesh.userData.size || MODELS[mesh.userData.model]?.userData.size || new THREE.Vector3(1.8, 1.4, 4.4); let col = 0x9aa0a6; mesh.traverse(o => { if (o.isMesh && o.userData.body && o.material.color) col = o.material.color.getHex(); }); const px = new THREE.Mesh(sz.y > 1.75 ? G.loinHaut : G.loinBas, new THREE.MeshLambertMaterial({ color: col === 0xffffff ? 0xd8d6d0 : col, vertexColors: true })); px.scale.set(sz.x, sz.y, sz.z); mesh.add(px); mesh.userData.proxy = px; }
  for (const ch of mesh.children) ch.visible = ch === mesh.userData.proxy ? far : (!far && (fin || !ch.userData.fin) || !!ch.userData.isBar);
}
// feux de toutes les voitures proches : stop, recul, nitro, et phares allumes la nuit ou dans un tunnel
function majPhares(dt, vf) {
  let n = 0; const mettre = (o, frein, nitro, recul) => { if (!o.mesh || !o.mesh.visible || n >= 24 || o.mesh.userData.cfg?.lent) return; const e = feuxL[n] || (feuxL[n] = {}); e.mesh = o.mesh; e.frein = frein; e.nitro = nitro; e.recul = recul; n++; };
  const bas = !!(keys.ArrowDown || keys.KeyS); mettre(player, bas && vf > 1, boosting, vf < -0.5);
  if (course) for (const a of course.adv) { const f = (a.v - (a.vPh ?? a.v)) / Math.max(dt, 0.01) < -3; a.vPh = a.v; mettre(a, f, false, false); }
  for (const c of traffic) if ((c.x - player.x) ** 2 + (c.z - player.z) ** 2 < 150 * 150) mettre(c, c.speed < (c.vPh ?? c.speed) - 0.05, false, false), c.vPh = c.speed;
  feuxL.length = n; scene.updateMatrixWorld(); phares.maj(feuxL, camera, night || feuxForces ? 1 : 0, dansTunnel(player.x, player.z, player.y || 0));
}
function removeCar(c) { c.mesh.visible = false; if (c.mesh.userData.propulseurs) c.mesh.userData.propulseurs.visible = false; reparer(c.mesh); (pools[c.mesh.userData.model] ||= []).push(c.mesh); }
// lateral offset of a lane, right-hand traffic: one-way roads (incl. each carriageway of a divided avenue) use
// their right lanes, two-way roads the right half; lanes ~3.4 m wide
function laneFor(r) {
  const half = r.ow ? r.w / 2 : r.w / 4 * 2, n = Math.max(1, Math.round((r.ow ? r.w : r.w / 2) / 3.4)), k = (Math.random() * Math.ceil(n / 2)) | 0;
  return r.ow ? (n === 1 ? 0 : half - (k + 0.5) * r.w / n) : half - (k + 0.5) * half / n;
}
function spawnTraffic() {
  const target = Math.round((course ? Math.round(Q.traffic * 0.5) : Math.round(Q.traffic * (rushHour() ? 1.8 : 1))) * densite); if (traffic.length >= target) return;
  for (let tries = 0; tries < 6 && traffic.length < target; tries++) {
    const ang = Math.random() * Math.PI * 2, dist = rand(90, 330), x = player.x + Math.sin(ang) * dist, z = player.z + Math.cos(ang) * dist;
    const nr = nearestRoad(x, z, 1, r => r.t <= 8 || r.t === 10); if (!nr || nr.d > 40) continue;
    if (traffic.some(c => Math.hypot(c.x - nr.x, c.z - nr.z) < 20)) continue;
    const r = nr.r, dir = r.ow ? 1 : (Math.random() < 0.5 ? 1 : -1);
    const name = weighted(outsideDakar(x) ? TRAFFIC_MIX_TOWN : KIT && MIX_AISE[quartier(x, z)?.k] || TRAFFIC_MIX_DAKAR);
    const mesh = takeCar(name);
    const s = r.cum[nr.i] + nr.t * (r.cum[nr.i + 1] - r.cum[nr.i]);
    const c = { mesh, r, s, dir, speed: 0, x: nr.x, z: nr.z, h: 0, stun: 0, lane: 0, laneT: laneFor(r), police: name === 'police', honk: 0 };
    traffic.push(c);
  }
}
function roadPoint(r, s) {
  let i = 1; while (i < r.cum.length - 1 && r.cum[i] < s) i++;
  const a = r.pts[i - 1], b = r.pts[i], L = (r.cum[i] - r.cum[i - 1]) || 1, t = clamp((s - r.cum[i - 1]) / L, 0, 1);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1]), segLift(r, i - 1, t)];
}
function nextRoad(c) {
  const p = c.dir > 0 ? c.r.pts[c.r.pts.length - 1] : c.r.pts[0];
  const cand = (ends.get(endKey(p[0], p[1])) || []).filter(([ri, e]) => roads[ri] !== c.r && roads[ri].t <= 8 && !(roads[ri].ow && e === 1));
  if (!cand.length) { if (c.r.ow) return false; c.dir = -c.dir; return true; }
  const [ri, e] = pick(cand); c.r = roads[ri]; c.dir = e === 0 ? 1 : -1; c.s = e === 0 ? 0 : c.r.len;
  c.laneT = laneFor(c.r); return true;
}
function updateTraffic(dt) {
  for (let ci = traffic.length - 1; ci >= 0; ci--) {
    const c = traffic[ci];
    const d = Math.hypot(c.x - player.x, c.z - player.z);
    if (d > 430) { removeCar(c); traffic.splice(ci, 1); continue; }
    if (c.gare && c.stun <= 0) { c.speed = 0; c.mesh.position.set(c.x, c.y || 0, c.z); c.mesh.rotation.y = c.h; setLOD(c.mesh, d > (qIdx ? 90 : 60), d); if (c.descend > 0 && (c.descend -= dt) <= 0) chauffeurSort(c); continue; }
    if (c.stun > 0) {
      const L = c.libre || (c.libre = libreDe({ ...c, stun: 0 })), v = deriver(L, dt), mur = collide(L.x, L.z, 1.2, c.y || 0); c.stun -= dt; if (!horsEau(L.x, L.z)) { L.vx *= Math.exp(-5 * dt); L.vz *= Math.exp(-5 * dt); }
      if (mur) { L.x += mur[0]; L.z += mur[1]; const n = Math.hypot(...mur) || 1, q = (L.vx * mur[0] + L.vz * mur[1]) / n; if (q < 0) { L.vx -= 1.3 * q * mur[0] / n; L.vz -= 1.3 * q * mur[1] / n; } }
      if (Math.hypot(L.vx, L.vz) > 3) for (const o of traffic) if (o !== c && Math.hypot(o.x - L.x, o.z - L.z) < 8) { const B = libreDe(o), k = choquer(L, B); if (k && k.force > 2) lacher(o, B, 1.6); } // carambolage
      c.x = L.x; c.z = L.z; c.h = L.h; c.mesh.position.set(c.x, c.y || 0, c.z); c.mesh.rotation.y = c.h; rouler(c.mesh, dt, v, clamp(-L.w * 0.3, -0.5, 0.5)); suspendre(c.mesh, dt, -4, L.w * 6); if (c.vol) volChoc(c, dt);
      if (c.stun <= 0) { if (Math.hypot(L.vx, L.vz) > 1) c.stun = 0.3; else if (c.gare) c.libre = null; else { const [x, z, hh] = roadPoint(c.r, c.s), dx = c.x - x, dz = c.z - z; c.s = clamp(c.s + dx * Math.sin(hh) + dz * Math.cos(hh), 0.1, c.r.len - 0.1); c.libre = null; c.ecart = undefined; c.braq = 0; } }
      continue;
    }
    let want = c.mesh.userData.cfg.lent ? 2.7 : SPEED[c.r.t] * (c.mesh.userData.cfg.vmax < 30 ? 0.75 : 1) * (rushHour() ? 0.55 : 1);
    const fx = Math.sin(c.h), fz = Math.cos(c.h);
    const ahead = (ox, oz, lat = 2.4, rng = 26) => { const dx = ox - c.x, dz = oz - c.z, along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); return along > 0 && along < rng && side < lat ? along : null; };
    const len = c.mesh.userData.cfg.len;
    // only queue behind cars going our way; a car stuck for long squeezes past (prevents head-on / crossing deadlocks)
    if (c.stuck > 6) { c.ghost = 3; c.stuck = 0; } if (c.ghost > 0) c.ghost -= dt;
    let redLight = false;
    let evite = 0; for (const o of ap0(c)) { const dx = o.x - c.x, dz = o.z - c.z, al = dx * fx + dz * fz, la = dx * fz - dz * fx; if (al < 1 || al > 30 || Math.abs(la) > 3) continue; want = Math.min(want, al < 14 && Math.abs(la) < 2.05 ? Math.max(1.2, (al - len / 2 - 3) * 0.7) : 6); evite = la > 0.2 ? 3 - la : -3 - la; } c.evite = (c.evite || 0) + (evite - (c.evite || 0)) * Math.min(1, dt * 1.6); // voiture arretee : on la contourne
    for (const o of traffic) { if (o === c || o.gare || c.ghost > 0 || Math.cos(o.h - c.h) < 0.4) continue; const a = ahead(o.x, o.z); if (a !== null) want = Math.min(want, Math.max(0, (a - len / 2 - (o.mesh.userData.cfg.len / 2) - 2.5) * 0.9)); }
    if (course && course.etat !== 'course' && course.etat !== 'fini') for (const o of course.adv) { const a = ahead(o.x, o.z, 3.4, 40); if (a !== null) want = Math.min(want, Math.max(0, (a - 10) * 0.8)); }
    const ap = ahead(player.x, player.z); if (ap !== null) { want = Math.min(want, Math.max(0, (ap - len / 2 - 4) * 0.9)); if (ap < 12) { c.honk += dt; if (c.honk > 2.5 && d < 60) { c.honk = -4; beep(380, 0.25, 0.05); } } }
    for (const p of peds) if (p.g.visible && p.alive) { const a = ahead(p.x, p.z, 2.6, 14); if (a !== null) want = Math.min(want, Math.max(0, (a - len / 2 - 2) * 1.2)); }
    for (const p of gensRue) { const a = ahead(p.x, p.z, 1.7, 16); if (a !== null) want = Math.min(want, Math.max(0, (a - len / 2 - 1.8) * 1.2)); }
    if (!c.police || !wanted) {
      const gx = cellOf(c.x), gz = cellOf(c.z);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const si of sigGrid.get(ckey(gx + a, gz + b)) || []) {
        const s = signals[si], al = ahead(s.x, s.z, c.r.w / 2 + 8, 34);
        if (al !== null && al > 6) { const st = signalState(s, c.h); if (st !== 'g') { want = Math.min(want, Math.max(0, (al - 9) * 0.8)); redLight = true; } }
      }
    }
    c.stuck = c.speed < 0.5 && !redLight && ap === null ? (c.stuck || 0) + dt : 0;
    c.speed += clamp(want - c.speed, -9 * dt, 4 * dt);
    // un point avance sur la rue devant la voiture ; les roues avant braquent vers lui, l'arriere suit
    const emp = Math.max(1.8, len * 0.58), garde = 2.2 + c.speed * 0.32; c.s += c.dir * c.speed * dt * clamp(1 + (garde - (c.ecart ?? garde)) * 0.6, 0, 2.2);
    if (c.s > c.r.len || c.s < 0) { if (!nextRoad(c)) { removeCar(c); traffic.splice(ci, 1); continue; } }
    const [x, z, hh] = roadPoint(c.r, c.s), h = c.dir > 0 ? hh : hh + Math.PI; c.lane += ((c.laneT ?? c.lane) - c.lane) * Math.min(1, dt * Math.min(1.5, c.speed * 0.25));
    const voieC = c.lane - (c.evite || 0), bx = x - Math.cos(h) * voieC, bz = z + Math.sin(h) * voieC;
    if (!c.pret || c.ecart > 26) { c.pret = true; c.lane = c.laneT ?? c.lane; c.h = h; c.x = x - Math.cos(h) * c.lane - Math.sin(h) * (garde + emp / 2); c.z = z + Math.sin(h) * c.lane - Math.cos(h) * (garde + emp / 2); c.braq = 0; c.ecart = garde; }
    else c.ecart = conduireVers(c, bx, bz, c.speed, emp, dt);
    c.speed = Math.min(c.speed, Math.max(4.5, c.speed - Math.max(0, Math.abs(c.braq) - 0.14) * 40 * dt)); // on ralentit pour tourner
    const ly = roadPoint(c.r, clamp(c.s - c.dir * (c.ecart + emp / 2), 0, c.r.len))[3], yb = (Math.abs(ly) > 0.05 ? ly : 0) + 0.17 + (10 - (c.r.t === 10 ? 2 : c.r.t)) * 0.012; c.y = c.y === undefined || Math.abs(yb - c.y) > 3 ? yb : c.y + (yb - c.y) * Math.min(1, dt * 10);
    c.mesh.position.set(c.x, c.y, c.z); c.mesh.rotation.y = c.h; if (d < 70) { rouler(c.mesh, dt, c.speed, clamp(c.braq * 1.1, -0.6, 0.6)); suspendre(c.mesh, dt, clamp((c.speed - (c.sp0 ?? c.speed)) / Math.max(dt, 0.01), -12, 6), clamp(c.braq * c.speed * c.speed / emp, -9, 9)); } c.sp0 = c.speed;
    setLOD(c.mesh, d > (qIdx ? 90 : 60), d);
  }
}

// ---------------- Pedestrians ----------------
// Senegalese passers-by: grand boubou, kaftan, taille-basse and musoor, vendeuse with her basin, Baye Fall, schoolboy, suit...
// Cloth colours are drawn per person; prints are wax patterns painted on a canvas, the grands boubous plain shiny bazin.
let foule = null, heros = null, armes = null; const peds = []; const BOUBOU = [0x2a7fd4, 0xf2b01e, 0x2f9e54, 0xd8432f, 0x9b4fc4, 0xffffff, 0x18a39a, 0xf07f2f];
const SKIN = [0x2e1a12, 0x3b2219, 0x4a2c1d, 0x5a3825, 0x6b4430, 0x7a5038];
const BAZIN = [0xf4f1ea, 0x1f4fa0, 0x5b2a86, 0x0f6b4a, 0xd9b44a, 0x8a1c2b, 0x9ec7e6, 0xe7b8c8, 0x2b2b2b, 0xc96a1b];
const WAX_PAL = [['#f2b01e', '#1f4fa0', '#d8432f', '#ffffff'], ['#0f6b4a', '#f2c200', '#e85d1a', '#1a1a1a'], ['#9b2f86', '#f6a5c0', '#2a7fd4', '#fff4d6'], ['#c0392b', '#f4d03f', '#1b2631', '#27ae60'],
  ['#1b4f72', '#5dade2', '#f39c12', '#fdfefe'], ['#7b241c', '#e59866', '#1d8348', '#f9e79f'], ['#2e86c1', '#f5b041', '#145a32', '#ffffff'], ['#e74c3c', '#1a5276', '#f7dc6f', '#17202a']];
function waxTex([a, b, c, d]) { // one wax print: background, rows of motifs (circles, lozenges, leaves or stripes)
  const m = Math.floor(Math.random() * 4);
  return canvasTex(128, 128, (g) => {
    g.fillStyle = a; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 32 + (y & 1) * 16 + 8, cy = y * 32 + 16;
      if (m === 0) { g.fillStyle = b; g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill(); g.fillStyle = d; g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill(); }
      else if (m === 1) { g.fillStyle = b; g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 10, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 10, cy); g.fill(); g.fillStyle = c; g.fillRect(cx - 3, cy - 3, 6, 6); }
      else if (m === 2) { g.fillStyle = b; g.beginPath(); g.ellipse(cx, cy, 13, 5, (x + y) * 0.8, 0, 7); g.fill(); g.strokeStyle = d; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 11, cy); g.lineTo(cx + 11, cy); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(cx + 14, cy + 10, 3, 0, 7); g.fill(); }
      else { g.fillStyle = b; g.fillRect(x * 32, 0, 10, 128); g.fillStyle = c; g.fillRect(x * 32 + 14, 0, 4, 128); g.fillStyle = d; g.beginPath(); g.arc(x * 32 + 25, cy, 4, 0, 7); g.fill(); }
    }
  });
}
const WAX = WAX_PAL.map(waxTex);
const patchTex = canvasTex(128, 128, (g) => { // ndiakhass des Baye Fall : morceaux de tissus cousus
  for (let y = 0; y < 128; y += 16) for (let x = 0; x < 128;) { const w = 12 + Math.floor(Math.random() * 28); g.fillStyle = pick(['#3b2a1a', '#7a4a22', '#a0522d', '#1a1a1a', '#6b8e23', '#8b1a1a', '#c8a050', '#2f4f4f', '#d2b48c']); g.fillRect(x, y, w, 16); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(x, y, w, 16); x += w; } });
function dressGens(g, type) { // per-person colours: skin, main cloth (wax print or bazin), second cloth, basin
  const wax = type !== 'boubou' && Math.random() < 0.7, main = new THREE.Color(pick(BAZIN)), second = Math.random() < 0.5 ? main.clone() : new THREE.Color(pick(BAZIN)), tex = pick(WAX), skin = pick(SKIN);
  g.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false; const n = o.material.name; o.material = o.material.clone(); const m = o.material;
    if (n === 'Peau') m.color.set(skin);
    else if (n === 'Tissu') { if (wax) { m.map = tex; m.color.set(0xffffff); } else { m.color.copy(main); m.roughness = 0.35; m.metalness = 0.15; } } // bazin riche : brillant
    else if (n === 'Tissu2') m.color.copy(type === 'boubou' ? (Math.random() < 0.5 ? main : new THREE.Color(0xf4f1ea)) : second);
    else if (n === 'Patch') { m.map = patchTex; m.color.set(0xffffff); }
    else if (n === 'Bassine') m.color.set(pick([0x2a7fd4, 0xd8432f, 0x2f9e54, 0xf2b01e, 0xf4f1ea]));
    else if (n === 'Costume') m.color.set(pick([0x23262c, 0x2b3a55, 0x3a3a3a, 0x5a4a3a]));
  });
}
function initPeds() {
  const types = Object.keys(GENS_TYPES).filter(n => GENS[n]); if (!types.length) return;
  const tot = types.reduce((a, n) => a + GENS_TYPES[n], 0);
  for (let i = 0; i < 34; i++) {
    if (i >= Q.peds) break;
    let r = Math.random() * tot, type = types[0]; for (const n of types) { r -= GENS_TYPES[n]; if (r < 0) { type = n; break; } }
    const src = GENS[type], g = SkeletonUtils.clone(src.scene); dressGens(g, type);
    const clipW = src.animations.find(a => a.name === 'Walk'), clipI = src.animations.find(a => a.name === 'Idle');
    const mixer = new THREE.AnimationMixer(g);
    const aw = mixer.clipAction(clipW), ar = mixer.clipAction(clipW.clone()), ai = mixer.clipAction(clipI); ar.timeScale = 2.3;
    aw.play(); g.visible = false; scene.add(g);
    peds.push({ g, type, mixer, aw, ar, ai, x: 0, z: 0, alive: true, state: 'walk', r: null, s: 0, dir: 1, side: 1, cross: 0, vy: 0, t: 0 });
  }
  initAnimals();
}
function spawnPed(p) {
  for (let tries = 0; tries < 5; tries++) {
    const ang = Math.random() * Math.PI * 2, dist = rand(25, 150), x = player.x + Math.sin(ang) * dist, z = player.z + Math.cos(ang) * dist;
    const nr = nearestRoad(x, z, 1, r => r.t >= 2 && r.t <= 7); if (!nr || nr.d > 40) continue;
    Object.assign(p, { r: nr.r, s: nr.r.cum[nr.i] + nr.t * (nr.r.cum[nr.i + 1] - nr.r.cum[nr.i]), dir: Math.random() < .5 ? 1 : -1, side: Math.random() < .5 ? 1 : -1, alive: true, state: 'walk', cross: 0,
      speed: rand(1.0, 1.5) * (p.type === 'vendeuse' || p.type === 'boubou' ? 0.85 : 1), wait: rand(10, 40), lane: rand(0.4, 1.6) });
    p.g.visible = true; p.g.rotation.set(0, 0, 0); p.aw.reset().play(); p.ar.stop(); p.ai.stop(); return;
  }
}

// ---------------- Chats et oiseaux ----------------
// street cats along the walls, pigeons pecking on the sidewalks (they fly off when a car comes close),
// pied crows and black kites circling over the roofs
const cats = [], birds = [], flocks = [null, null, null];
const CAT_FUR = [0xc8783a, 0xd9a066, 0x8a8a88, 0x2a2622, 0xf2ece0, 0x6b5a48];
function animalClone(src, recolour) {
  const g = SkeletonUtils.clone(src.scene); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); recolour(o.material); } });
  const mixer = new THREE.AnimationMixer(g), act = n => mixer.clipAction(src.animations.find(a => a.name === n)); g.visible = false; scene.add(g); return { g, mixer, act };
}
function initAnimals() {
  if (catGLB) for (let i = 0; i < Math.ceil(Q.peds / 5); i++) { const fur = pick(CAT_FUR), a = animalClone(catGLB, m => { if (m.name === 'Pelage') m.color.set(fur); });
    cats.push({ ...a, walk: a.act('Walk'), idle: a.act('Idle'), state: 'idle' }); }
  if (birdGLB) for (let i = 0; i < Math.ceil(Q.peds * 0.9); i++) {
    const kind = i % 3 === 2 ? 'sky' : 'ground', sp = kind === 'ground' ? 'pigeon' : pick(['corbeau', 'corbeau', 'milan']);
    const [pl, col] = { pigeon: [pick([0x8a8f99, 0x7b7f86, 0x9a9488]), 0x5f7a72], corbeau: [0x141414, 0xf0f0ee], milan: [0x4a3828, 0x5e4934] }[sp];
    const a = animalClone(birdGLB, m => { if (m.name === 'Plumage') m.color.set(pl); else if (m.name === 'Col') m.color.set(col); });
    a.g.scale.setScalar(sp === 'pigeon' ? 0.75 : sp === 'milan' ? 1.9 : 1.05);
    birds.push({ ...a, fly: a.act('Fly'), peck: a.act('Peck'), kind, sp, flock: i % 3, state: 'off' });
  }
}
const sidewalkSpot = (dmin, dmax) => { // a random point on a sidewalk near the player: [road, s, side, off]
  const ang = Math.random() * Math.PI * 2, dist = rand(dmin, dmax), nr = nearestRoad(player.x + Math.sin(ang) * dist, player.z + Math.cos(ang) * dist, 1, r => r.t >= 2 && r.t <= 8);
  return nr && nr.d < 40 ? { r: nr.r, s: nr.r.cum[nr.i] + nr.t * (nr.r.cum[nr.i + 1] - nr.r.cum[nr.i]), side: Math.random() < 0.5 ? 1 : -1 } : null;
};
const onWalk = (q, off) => { const [x, z, h] = roadPoint(q.r, clamp(q.s, 0, q.r.len)); return [x - Math.cos(h) * off * q.side, z + Math.sin(h) * off * q.side, h]; };
const soufflesU = [player], bordRue = () => { const q = sidewalkSpot(8, 78); const p = q && onWalk(q, q.r.w / 2 + rand(-1.2, Math.max(0.6, q.r.side))); return p && etatRue(p[0], p[1]) > 0.2 ? p : null; };
function updateAnimals(dt) {
  const pv = Math.hypot(player.vx, player.vz);
  for (const c of cats) {
    if (!c.g.visible) { if (Math.random() < dt * 0.3) { const q = sidewalkSpot(15, 90); if (q) { Object.assign(c, q, { off: q.r.w / 2 + Math.max(0.6, q.r.side) + rand(0.2, 1.1), dir: Math.random() < 0.5 ? 1 : -1, state: 'idle', t: rand(2, 8) }); c.g.visible = true; c.idle.reset().play(); c.walk.stop(); } } continue; }
    const d = Math.hypot(c.x - player.x, c.z - player.z); if (d > 130) { c.g.visible = false; continue; }
    if (d < 10 && pv > 3 && c.state !== 'flee') { c.state = 'flee'; c.t = 2.5; c.walk.reset().play(); c.walk.timeScale = 3.5; c.idle.stop(); }
    c.t -= dt;
    if (c.state === 'walk') { c.s += c.dir * 0.55 * dt; if (c.t < 0) { c.state = 'idle'; c.t = rand(3, 12); c.idle.reset().play(); c.walk.stop(); } }
    else if (c.state === 'idle') { if (c.t < 0) { c.state = 'walk'; c.t = rand(3, 9); c.dir = Math.random() < 0.5 ? 1 : -1; c.walk.reset().play(); c.walk.timeScale = 1; c.idle.stop(); } }
    else { c.s += c.dir * 4 * dt; if (c.t < 0) c.g.visible = false; } // file sous une voiture ou dans une cour
    if (c.s < 0 || c.s > c.r.len) { c.dir = -c.dir; c.s = clamp(c.s, 0, c.r.len); }
    const [x, z, h] = onWalk(c, c.off); c.x = x; c.z = z; c.g.position.set(x, 0.1, z); c.g.rotation.y = c.dir > 0 ? h : h + Math.PI;
    if (d < 60) c.mixer.update(dt);
  }
  for (const b of birds) {
    if (!b.g.visible) {
      if (Math.random() > dt * 0.5) continue;
      if (b.kind === 'ground') {
        let f = flocks[b.flock]; if (!f || Math.hypot(f.x - player.x, f.z - player.z) > 140) { const q = sidewalkSpot(30, 100); if (!q) continue; const [x, z] = onWalk(q, q.r.w / 2 + Math.max(0.8, q.r.side * 0.6)); f = flocks[b.flock] = { x, z }; }
        b.x = f.x + rand(-2.5, 2.5); b.z = f.z + rand(-2.5, 2.5); b.y = 0.1; b.state = 'peck'; b.g.rotation.set(0, rand(0, 6.3), 0);
        b.peck.reset().play(); b.peck.time = rand(0, 2); b.fly.stop();
      } else {
        b.cx = player.x + rand(-120, 120); b.cz = player.z + rand(-120, 120); b.R = rand(15, 40); b.a = rand(0, 6.3); b.x = b.cx; b.z = b.cz; b.y = rand(18, 45); b.w = (b.sp === 'milan' ? 6 : 9) / b.R * (Math.random() < 0.5 ? 1 : -1);
        b.state = 'sky'; b.fly.reset().play(); b.fly.timeScale = b.sp === 'milan' ? 0.35 : 0.9; b.peck.stop();
      }
      b.f = b.flock; b.t = 0; b.g.visible = true;
    }
    const d = Math.hypot(b.x - player.x, b.z - player.z); if (d > 200) { b.g.visible = false; continue; }
    b.t += dt;
    if (b.state === 'peck') {
      if (d < 16 && pv > 1.5) { // tout le groupe s'envole
        const ax = b.x - player.x, az = b.z - player.z, k = 1 / (Math.hypot(ax, az) || 1); b.vx = ax * k * rand(5, 8); b.vz = az * k * rand(5, 8); b.vy = rand(2.5, 4);
        b.state = 'up'; b.t = 0; b.fly.reset().play(); b.fly.timeScale = 1.6; b.peck.stop(); if (flocks[b.flock] && Math.hypot(flocks[b.flock].x - b.x, flocks[b.flock].z - b.z) < 6) flocks[b.flock] = null;
      } else if (Math.random() < dt * 0.3) b.g.rotation.y += rand(-1.2, 1.2); // se retourne en picorant
    } else if (b.state === 'up') {
      b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.vy = Math.max(0.6, b.vy - 0.4 * dt); b.g.rotation.y = Math.atan2(b.vx, b.vz); b.g.rotation.z = Math.sin(b.t * 3) * 0.15;
      if (b.t > 7) b.g.visible = false;
    } else { b.a += b.w * dt; b.x = b.cx + Math.cos(b.a) * b.R; b.z = b.cz + Math.sin(b.a) * b.R; b.g.rotation.y = Math.atan2(-Math.sin(b.a) * b.w, Math.cos(b.a) * b.w); b.g.rotation.z = -Math.sign(b.w) * 0.35; }
    b.g.position.set(b.x, b.y + (b.state === 'sky' ? Math.sin(b.t * 0.7) * 1.5 : 0), b.z);
    if (d < 120) b.mixer.update(dt);
  }
}
function updatePeds(dt) {
  for (const p of peds) {
    if (!p.g.visible) { spawnPed(p); continue; }
    const d = Math.hypot(p.x - player.x, p.z - player.z);
    if (d > 190) { p.g.visible = false; continue; }
    if (!p.alive) { p.vy -= 22 * dt; p.y = Math.max(0, p.y + p.vy * dt); p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= 0.98; p.vz *= 0.98; p.g.rotation.x = Math.min(Math.PI / 2, p.g.rotation.x + dt * 5); p.g.position.set(p.x, p.y, p.z); p.dead += dt; if (p.dead > 25) p.g.visible = false; continue; }
    const r = p.r; const [x, z, h] = roadPoint(r, clamp(p.s, 0, r.len)); const hd = p.dir > 0 ? h : h + Math.PI;
    const off = (r.w / 2 + Math.max(0.8, Math.min(r.side - 0.3, p.lane))) * p.side * (p.state === 'cross' ? 1 - 2 * p.cross : 1);
    // flee from fast player car
    const pv = Math.hypot(player.vx, player.vz);
    if (d < 14 && pv > 8 && p.state !== 'flee' && p.state !== 'cross') { p.state = 'flee'; p.ar.reset().play(); p.aw.stop(); p.ai.stop(); p.fleeT = 2; }
    if (p.state === 'walk') {
      p.s += p.dir * p.speed * dt; p.wait -= dt;
      if (p.s < 0 || p.s > r.len) p.dir = -p.dir;
      if (Math.random() < dt * 0.04) { p.state = 'stop'; p.stopT = rand(2, 8); p.ai.reset().play(); p.aw.stop(); } // s'arrete : salue quelqu'un, regarde un etal
      if (p.wait < 0) { // try crossing
        let ok = r.t >= 5; const gx = cellOf(x), gz = cellOf(z);
        for (const si of sigGrid.get(ckey(gx, gz)) || []) { const s = signals[si]; if (Math.hypot(s.x - x, s.z - z) < 30) ok = signalState(s, h) === 'r'; }
        if (ok && !traffic.some(c => Math.hypot(c.x - x, c.z - z) < 25)) { p.state = 'cross'; p.cross = 0; } else p.wait = rand(5, 15);
      }
    } else if (p.state === 'cross') {
      p.cross += dt * (p.speed * 1.2) / (r.w + 2.4);
      if (p.cross >= 1) { p.side = -p.side; p.state = 'walk'; p.cross = 0; p.wait = rand(15, 45); }
    } else if (p.state === 'stop') {
      p.stopT -= dt; if (p.stopT < 0) { p.state = 'walk'; p.aw.reset().play(); p.ai.stop(); }
    } else if (p.state === 'flee') {
      p.fleeT -= dt; p.side = Math.sign(p.side) * 1; p.s += p.dir * 4 * dt;
      if (p.fleeT < 0) { p.state = 'walk'; p.aw.reset().play(); p.ar.stop(); }
    }
    p.x = x - Math.cos(h) * off; p.z = z + Math.sin(h) * off;
    p.g.position.set(p.x, 0.1, p.z); // on the sidewalk
    p.g.rotation.y = p.state === 'cross' ? h + (p.side > 0 ? Math.PI / 2 : -Math.PI / 2) : hd; // models face +z
    if (d < (qIdx ? 90 : 50)) p.mixer.update(dt * (p.state === 'flee' || p.state === 'stop' ? 1 : p.speed / 1.3));
    // hit by player
    if (d < 2.2 && pv > 3) {
      p.alive = false; p.dead = 0; p.y = 0; p.vy = 4 + pv * 0.15; p.vx = player.vx * 0.6; p.vz = player.vz * 0.6; p.mixer.stopAllAction();
      thud(); addWanted(1, 'Piéton percuté — la police arrive !');
    }
  }
}

// ---------------- Passants, repris de la version Godot ----------------
let gensRue = []; const VOITURES_ARRETEES = []; // ceux qui sont sur la chaussee : la circulation freine
const ap0 = (c) => { VOITURES_ARRETEES.length = 0; for (const o of traffic) if (o.gare && o !== c && o.stun <= 0) VOITURES_ARRETEES.push(o); if (aPied) VOITURES_ARRETEES.push(aPied.auto); return VOITURES_ARRETEES; };
function solPieton(x, z) { // chaussee, trottoir ou terrain
  let y = groundY(x, z); const s = troncons(x, z); for (let j = 0; j < s.length; j += 2) { const r = roads[s[j]], i = s[j + 1], [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (r.tun || r.y && Math.max(r.y[i], r.y[i + 1]) > 0.05) continue;
    if (d <= r.w / 2 + 0.05) { if (r.t !== 9) y = Math.max(y, 0.16 + (10 - (r.t === 10 ? 2 : r.t)) * 0.012); } else if (r.t !== 9 && r.side > 0.5 && d <= r.w / 2 + r.side) y = Math.max(y, trottoirY(r, s[j], i, t, x, z, ax, az, dx, dz)); }
  return y;
}
const surChaussee = (x, z) => { const s = troncons(x, z); for (let j = 0; j < s.length; j += 2) { const r = roads[s[j]], i = s[j + 1]; if (r.t === 9) continue; const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r.w / 2 + 0.15) return true; } return false; };
async function creerFoule() {
  const n = new URLSearchParams(location.search).get('gens'); if (n === '0') return;
  const { creerGens, chargerMoto } = await import('./gens.js?v=8'), boite = (c, frappe) => ({ x: c.x, z: c.z, y: c.y, h: c.h, vx: c.vx, vz: c.vz, L: c.mesh.userData.cfg?.len || 4.4, l: c.mesh.userData.cfg?.w || 1.8, frappe });
  foule = creerGens({ THREE, scene, camera, nombre: +n || [34, 70, 110][qIdx], ombres: Q.shadow > 0, monde: { nuit: () => night, net: !TACTILE,
    route(x, z) { const q = nearestRoad(x, z, 1, r => r.t >= 2 && r.t <= 8 && !r.tun && !r.y); return q && q.d < 45 ? { r: q.r, s: q.r.cum[q.i] + q.t * (q.r.cum[q.i + 1] - q.r.cum[q.i]) } : null; }, point: roadPoint, mur: (x, z, r) => collide(x, z, r, 0) || (horsEau(x, z) ? null : [0, 0]), sol: solPieton, chaussee: surChaussee, joueur: () => player,
    vehicules() { const l = []; if (!aPied) { if (player.mesh) l.push({ ...boite(player, true), L: player.cfg.len, l: player.cfg.w || 1.8 }); } else l.push({ ...boite(aPied.auto), L: aPied.auto.cfg.len, l: aPied.auto.cfg.w || 1.8, vx: 0, vz: 0 }); for (const c of traffic) if (c.mesh.visible) { const q = c.stun > 0 && c.libre; l.push({ ...boite(c, !!q), vx: q ? c.libre.vx : Math.sin(c.h) * c.speed, vz: q ? c.libre.vz : Math.cos(c.h) * c.speed }); } for (const c of cops) l.push({ ...boite(c), vx: Math.sin(c.h) * c.v, vz: Math.cos(c.h) * c.v }); if (course) for (const a of course.adv) l.push({ ...boite(a), vx: Math.sin(a.h) * a.v, vz: Math.cos(a.h) * a.v }); return l; },
    percute(v) { thud(); shake = Math.max(shake, 0.25); player.vx *= 0.94; player.vz *= 0.94; } } });
  await foule.charger();
  try { const { creerHeros } = await import('./heros.js?v=3'), { creerArmes } = await import('./armes.js?v=1'); heros = await creerHeros({ THREE, scene, loader, ombres: Q.shadow > 0 });
    armes = creerArmes({ THREE, scene, camera, heros, jeu: { bloque: (x, z, y) => !!collide(x, z, 0.05, y), sol: solPieton, gens: () => foule.L, voitures: () => foule.voitures(), regard: () => [capPied, hautPied], actif: () => started && !enPause && !!aPied, dire: t => toast(t), secouer: k => { hautPied -= k; capPied += (Math.random() - 0.5) * k * 0.8; }, son: q => { if (q === 'tir') { noiseBurst(0.13, 0.42, 2600); noiseBurst(0.22, 0.3, 420); } else if (q === 'touche') beep(920, 0.12, 0.08); else { noiseBurst(0.04, 0.2, 3200); if (q === 'chargeur') { setTimeout(() => noiseBurst(0.05, 0.25, 1500), 550); setTimeout(() => noiseBurst(0.05, 0.3, 2100), 1450); } } } } }); } catch (e) { console.warn('heros', e); }
  for (const [n, cfg, sieges, teintes] of [['t_jakarta', { len: 1.98, w: 0.72, label: 'Jakarta', vmax: 22 }, [[0, 0.93, -0.26], [0, 0.96, -0.60]], [0xa3120e, 0xa3120e, 0x12357a, 0x17181b, 0x1d4a2c]], ['t_moto', { len: 2.0, w: 0.72, label: 'Moto', vmax: 26 }, [[0, 0.96, -0.18], [0, 1.06, -0.52]], [0xffffff]]])
    try { CAR_CFG[n] = cfg; MODELS[n] = await chargerMoto(THREE, foule, n, sieges, Q.shadow > 0, teintes); TRAFFIC_MIX_DAKAR.push([n, n === 't_jakarta' ? 22 : 7]); TRAFFIC_MIX_TOWN.push([n, n === 't_jakarta' ? 26 : 5]); for (const m of Object.values(MIX_AISE)) m.push([n, 6]); } catch (e) { console.warn('moto', n, e); }
  for (let i = traffic.length - 1, k = 0; i >= 0 && k < 10; i--) { const c = traffic[i]; if (Math.hypot(c.x - player.x, c.z - player.z) > 130 && !c.gare && !c.police) { removeCar(c); traffic.splice(i, 1); k++; } } // la place des Jakarta, loin des yeux
}
function chauffeurSort(c) { // apres un accident : a gauche si la portiere est libre, sinon a droite
  if (!foule || c.vide || /^t_(jakarta|moto)$/.test(c.mesh.userData.model)) return; const w = c.mesh.userData.cfg.w / 2 + 0.55, fx = Math.sin(c.h), fz = Math.cos(c.h);
  for (const s of [1, -1]) if (foule.descendre(c.x + fz * w * s + fx * 0.2, c.z - fx * w * s + fz * 0.2, c.h + s * 1.57, player, c.force > 17 ? 15 : 0)) { c.vide = true; return; }
}
// ---- le joueur a pied : E pour sortir, monter, ou prendre la voiture d un autre
let aPied = null, capPied = 0, hautPied = 0.12, sourisT = 0; let visee = 0; const camPied = new THREE.Vector3(), SANS_VOL = /^(police|bus|car|ndiaga|tricycle|charrette|t_jakarta|t_moto|t_tata|t_ddd)/;
const action = document.createElement('button'); action.id = 'action'; action.type = 'button'; action.hidden = true; document.body.appendChild(action); action.onclick = () => { bouton(); action.blur(); };
function remonter() { // au volant de sa voiture, la ou elle est restee
  const a = aPied; if (!a) return; aPied = null; foule.moi = null; Object.assign(player, { x: a.auto.x, z: a.auto.z, h: a.auto.h, y: a.auto.y, vx: 0, vz: 0, w: 0, vf0: undefined, ya: undefined }); if (document.pointerLockElement) document.exitPointerLock();
}
function cibleVol() { let b = 1.9, q = null; const { x, z } = aPied.p; for (const c of traffic) { if (SANS_VOL.test(c.mesh.userData.model) || c.speed > 3 || c.stun > 0) continue; const g = c.mesh.userData.cfg, dx = x - c.x, dz = z - c.z, fx = Math.sin(c.h), fz = Math.cos(c.h), d = Math.hypot(Math.max(0, Math.abs(dx * fx + dz * fz) - g.len / 2), Math.max(0, Math.abs(dx * fz - dz * fx) - g.w / 2)); if (d < b) { b = d; q = c; } } return q; }
const presSienne = () => { const a = aPied.auto, dx = aPied.p.x - a.x, dz = aPied.p.z - a.z, fx = Math.sin(a.h), fz = Math.cos(a.h); return Math.hypot(Math.max(0, Math.abs(dx * fx + dz * fz) - a.cfg.len / 2), Math.max(0, Math.abs(dx * fz - dz * fx) - (a.cfg.w || 1.8) / 2)) < 1.6; };
function bouton() { // rend vrai si la touche a servi
  if (!foule || !foule.pret || course || !started || busted) return false;
  if (!aPied) {
    if (Math.hypot(player.vx, player.vz) > 3) return false; const w = (player.cfg.w || 1.8) / 2 + 0.6, fx = Math.sin(player.h), fz = Math.cos(player.h);
    for (const s of [1, -1]) { const x = player.x + fz * w * s + fx * 0.1, z = player.z - fx * w * s + fz * 0.1; if (!foule.libre(x, z)) continue;
      const p = foule.naitre(x, z, player.h + s * 1.2, foule.heros), auto = { ...player, vx: 0, vz: 0, w: 0 }; p.tissu = 0; aPied = { p, auto }; foule.moi = p; player.vx = player.vz = 0; capPied = player.h; hautPied = 0.12; camPied.copy(camera.position); if (!TACTILE) try { renderer.domElement.requestPointerLock?.()?.catch?.(() => { }); } catch { } return true; }
    toast("Pas la place d'ouvrir la portière"); return true;
  }
  if (aPied.p.mode >= foule.TOMBE) return true; const c = cibleVol(); if (!c || presSienne()) { if (presSienne()) { remonter(); } return true; }
  prendreVoiture(c); return true;
}
function prendreVoiture(c) {
  const a = aPied.auto, n = c.mesh.userData.model, { x, z, h, y } = c; let col = null; c.mesh.traverse(o => { if (col === null && o.isMesh && o.userData.body && o.material.color) col = o.material.color.getHex(); });
  const nr = nearestRoad(a.x, a.z, 3); traffic.splice(traffic.indexOf(c), 1); if (!c.vide) { const w = c.mesh.userData.cfg.w / 2 + 0.6, fx = Math.sin(h), fz = Math.cos(h); for (const s of [1, -1]) if (foule.descendre(x + fz * w * s - fx * 1.2, z - fx * w * s - fz * 1.2, h, player)) break; } removeCar(c);
  aPied = null; foule.moi = null; if (document.pointerLockElement) document.exitPointerLock();
  if (nr) { a.mesh.userData.cfg = a.cfg; traffic.push({ mesh: a.mesh, r: nr.r, s: 0, dir: 1, speed: 0, x: a.x, z: a.z, y: a.y, h: a.h, stun: 0, lane: 0, laneT: 0, honk: 0, gare: true, vide: true }); player.mesh = null; }
  if (!c.vide) addWanted(1, 'Voiture volée, la police te cherche');
  setPlayerCar(n, col); Object.assign(player, { x, z, h, y, vx: 0, vz: 0, w: 0, steer: 0, hp: Math.max(40, c.force ? 100 - c.force * 3 : 100), vf0: undefined, ya: undefined, vy: 0, air: 0, deck: null });
}
addEventListener('mousedown', e => { if (!aPied || !armes || e.target !== renderer.domElement && !document.pointerLockElement || TACTILE) return; if (!document.pointerLockElement) { try { renderer.domElement.requestPointerLock?.()?.catch?.(() => { }); } catch { } if (e.button === 0) return; } if (armes.bouton(e.button, true)) e.preventDefault(); });
addEventListener('mouseup', e => armes?.bouton(e.button, false)); addEventListener('contextmenu', e => { if (aPied) e.preventDefault(); });
addEventListener('mousemove', e => { if (!aPied || !document.pointerLockElement) return; const kv = armes?.vise ? 0.55 : 1; capPied -= e.movementX * 0.0032 * kv; hautPied = clamp(hautPied + e.movementY * 0.0024 * kv, armes?.arme ? -0.6 : -0.25, 0.85); sourisT = 2.5; });
function marcherJoueur(dt) {
  const p = aPied.p; dt = Math.min(dt, 0.05); p.t += dt; p.tav += dt; if (p.k > 0) p.k = Math.max(0, p.k - dt / p.kd);
  if (p.mode >= foule.TOMBE || foule.frapper(p)) { p.reste = Math.min(p.reste, 2.5); foule.chute(p, dt); if (p.mode === 5) foule.passer(p, foule.DEBOUT, 0.3); }
  else {
    let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || keys.KeyQ ? 1 : 0) + volant.mx, dy = (keys.ArrowUp || keys.KeyW || keys.KeyZ ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) + volant.my; const n = Math.hypot(dx, dy), vite = keys.ShiftLeft || keys.ShiftRight || TACTILE && n > 0.86, face = armes?.epaule, lente = armes && (face || armes.bas);
    p.vit += clamp((n ? lente ? 1.7 : vite ? 7.2 : 3.0 : 0) - p.vit, -(p.vit > 3 ? 11 : 6.5) * dt, (vite ? 6.5 : 4.2) * dt); if (n) { const s = Math.sin(capPied), c = Math.cos(capPied), ux = (s * dy - c * dx) / n, uz = (c * dy + s * dx) / n; p.dir = [ux, uz]; if (!face) foule.tourner(p, Math.atan2(ux, uz), dt * (p.vit > 3.4 ? 5.5 : 7.5)); } if (face) foule.tourner(p, capPied, dt * 14);
    if (p.vit > 0.03 && !foule.bouger(p, (face && p.dir ? p.dir[0] : Math.sin(p.h)) * p.vit * dt, (face && p.dir ? p.dir[1] : Math.cos(p.h)) * p.vit * dt)) p.vit = Math.max(0, p.vit - 20 * dt); foule.allure(p, dt);
  }
  const y = solPieton(p.x, p.z); p.y += (y - p.y) * Math.min(1, dt * 14); player.x = p.x; player.z = p.z; player.h = p.h; player.y = p.y; player.vx = player.vz = 0; return p.vit;
}
function cameraPied(dt) { // derriere lui, a hauteur d epaule ; elle s arrete devant les murs
  const p = aPied.p; if ((sourisT -= dt) < 0 && p.vit > 0.5) capPied += angDiff(capPied, p.h) * (1 - Math.exp(-dt * 1.6)); const oy = p.y + (p.mode < foule.TOMBE ? 1.5 : 0.9), fx = Math.sin(capPied) * Math.cos(hautPied), fz = Math.cos(capPied) * Math.cos(hautPied), fy = -Math.sin(hautPied); const kv = visee += ((armes?.vise ? 1 : 0) - visee) * (1 - Math.exp(-dt * 11)), kb = (heros?.K.bas || 0) * 0.42, lx = 3.3 - 1.75 * kv, cote = 0.28 + 0.24 * kv + (armes?.arme ? 0.12 * (1 - kv) : 0), fovV = 56 - 14 * kv; let l = 0.6; while (l < lx && !collide(p.x - fx * (l + 0.2), p.z - fz * (l + 0.2), 0.25, 0)) l += 0.2;
  const n = Math.hypot(fx, fz) || 1, cx = p.x - fx * l - fz / n * cote, cz = p.z - fz * l + fx / n * cote, cy = Math.max(oy - kb + 0.08 * kv - fy * l, solPieton(cx, cz) + 0.35), V = camPied; if (Math.hypot(V.x - cx, V.z - cz) > 12) V.set(cx, cy, cz); const k = 1 - Math.exp(-dt * 14); V.x += (cx - V.x) * k; V.y += (cy - V.y) * k; V.z += (cz - V.z) * k;
  if (heros) heros.racine.visible = l > 1.05; // dos au mur : la camera passe dans la tete
  camera.position.copy(V); if (Math.abs(camera.fov - fovV) > 0.1) { camera.fov += (fovV - camera.fov) * (1 - Math.exp(-dt * 9)); camera.updateProjectionMatrix(); } if (armes?.arme) camera.lookAt(V.x + fx * 10, V.y + fy * 10, V.z + fz * 10); else camera.lookAt(p.x + fx * 4, oy - kb + fy * 4, p.z + fz * 4);
}
// voiture detruite ou arrete : un bouton pour repartir, au doigt comme a la souris
const refaire = document.createElement('div'); refaire.id = 'refaire'; refaire.hidden = true; document.body.appendChild(refaire);
for (const [n, f] of [['Recommencer', () => { if (course) { if (course.etat === 'course') replacer(); } else { const casse = player.hp <= 0; missions.oublier(); if (casse) setPlayerCar(player.model); if (busted) spawnAt(player.x, player.z); busted = false; showBig(''); } volant.dir = 0; if (conduite) { conduite.lacher(); conduite.passer('D'); } }], ['Reprendre la course au départ', () => { if (choixCourse) lancerCourse(choixCourse); }], ['Refaire la mission', () => { busted = false; showBig(''); missions.reprendre(); }]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { b.blur(); refaire.hidden = true; f(); }; refaire.append(b); }
let actionT = 0; function majAction() { if (++actionT % 6) return; { const rate = !course && missions.ratee, v = (busted || !!rate) && !(course && course.etat === 'fini'); if (rate && !busted && !rate.dit) { rate.dit = true; showBig(`Mission ratée<small>${rate.raison}</small>`); } if (document.body.classList.contains('casse') !== v) { refaire.hidden = !v; refaire.children[1].hidden = !course; refaire.children[2].hidden = !rate; refaire.children[0].textContent = rate ? 'Rouler en ville' : 'Recommencer'; refaire.prepend(rate ? refaire.children[2] : refaire.children[0]); document.body.classList.toggle('casse', v); } } let t = ''; if (foule?.pret && !course && !busted) { if (!aPied) t = Math.hypot(player.vx, player.vz) < 1 ? 'Sortir' : ''; else if (aPied.p.mode < foule.TOMBE) t = presSienne() ? 'Monter' : cibleVol() ? 'Prendre cette voiture' : ''; } document.body.classList.toggle('apied', !!aPied); if (action.dataset.t !== t) { action.dataset.t = t; action.textContent = t; if (t && !TACTILE) { const k = document.createElement('span'); k.className = 'k'; k.textContent = 'E'; action.prepend(k); } action.hidden = !t; } }

// ---------------- Police / wanted ----------------
let tRadar = 0, wanted = 0, evade = 0, busted = false, bustT = 0; const cops = [];
function addWanted(n, msg) { if (course) return; const before = wanted; wanted = Math.min(5, wanted + n); evade = 0; if (msg && wanted > before) toast(msg); }
function clearWanted() { wanted = 0; for (const c of cops) removeCar(c); cops.length = 0; }
function spawnCop() {
  for (let tries = 0; tries < 8; tries++) {
    const back = player.h + Math.PI + rand(-1.2, 1.2), dist = rand(150, 260), x = player.x + Math.sin(back) * dist, z = player.z + Math.cos(back) * dist;
    const nr = nearestRoad(x, z, 2); if (!nr) continue;
    const mesh = takeCar('police'); const bar = mesh.userData.bar || addLightBar(mesh);
    cops.push({ mesh, x: nr.x, z: nr.z, h: Math.atan2(player.x - nr.x, player.z - nr.z), v: 0, stuck: 0, stun: 0, bar });
    return;
  }
}
function addLightBar(mesh) {
  const g = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff1010, emissiveIntensity: 0 }), blue = new THREE.MeshStandardMaterial({ color: 0x000830, emissive: 0x1040ff, emissiveIntensity: 0 });
  const sz = mesh.userData.size || new THREE.Vector3(1.9, 1.5, 4.9);
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.3), red); a.position.set(-0.35, sz.y + 0.08, 0);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.3), blue); b.position.set(0.35, sz.y + 0.08, 0);
  const lr = new THREE.PointLight(0xff2020, 0, 30), lb = new THREE.PointLight(0x2040ff, 0, 30); lr.position.copy(a.position); lb.position.copy(b.position);
  g.add(a, b, lr, lb); g.userData.isBar = true; mesh.add(g); mesh.userData.bar = { red, blue, lr, lb }; return mesh.userData.bar;
}
function updateCops(dt) {
  const wantCops = wanted ? Math.min(1 + wanted, 6) : 0;
  while (cops.length < wantCops) spawnCop();
  while (cops.length > wantCops) removeCar(cops.pop());
  let near = false; if (!course && !busted && !aPied && !wanted && (tRadar -= dt) < 0) { tRadar = 0.4; const v = Math.hypot(player.vx, player.vz); if (v > 33) for (const c of traffic) if (c.police && c.mesh.visible && (c.x - player.x) ** 2 + (c.z - player.z) ** 2 < 900) { tRadar = 25; addWanted(1, 'Excès de vitesse devant la police'); break; } }
  for (const c of cops) {
    const dx = player.x - c.x, dz = player.z - c.z, dist = Math.hypot(dx, dz);
    if (dist < 140) near = true;
    const flash = Math.floor(time * 7) % 2;
    c.bar.red.emissiveIntensity = flash ? 8 : 0; c.bar.blue.emissiveIntensity = flash ? 0 : 8;
    c.bar.lr.intensity = night && flash ? 30 : 0; c.bar.lb.intensity = night && !flash ? 30 : 0;
    if (c.stun > 0) { c.stun -= dt; c.v *= 0.95; c.h += dt * 3 * Math.min(1, c.stun); }
    else {
      const lead = Math.min(dist / 40, 1.4), tx = player.x + player.vx * lead, tz = player.z + player.vz * lead;
      if (dist > 26 && (c.tChemin = (c.tChemin ?? 0) - dt) < 0) { c.tChemin = 2 + Math.random(); const q = dist < 900 ? findRoute(c.x, c.z, player.x, player.z) : null; c.chemin = q ? q.path : null; c.ic = 1; } // elle suit les rues, elle ne fonce plus a travers les immeubles
      let bx = tx, bz = tz; if (dist > 26 && c.chemin) { const P = c.chemin; while (c.ic < P.length - 1 && Math.hypot(P[c.ic][0] - c.x, P[c.ic][1] - c.z) < 7 + c.v * 0.35) c.ic++; if (c.ic < P.length - 1 || Math.hypot(P[P.length - 1][0] - c.x, P[P.length - 1][1] - c.z) > 12) [bx, bz] = P[Math.min(c.ic, P.length - 1)]; }
      const target = Math.atan2(bx - c.x, bz - c.z), diff = angDiff(c.h, target);
      c.h += clamp(diff * 2.5, -2.4, 2.4) * dt;
      const vmax = 46 + wanted * 4;
      c.v += (Math.abs(diff) > 0.5 && c.v > 13 || dist < 14 && c.v > Math.hypot(player.vx, player.vz) + 5 ? -24 : 14) * dt; c.v = clamp(c.v, -6, vmax);
    }
    { const ax = c.x, az = c.z; c.x += Math.sin(c.h) * c.v * dt; c.z += Math.cos(c.h) * c.v * dt; if (!horsEau(c.x, c.z)) { c.x = ax; c.z = az; c.v *= 0.5; c.stuck += dt; } } // la police s'arrete au bord de l'eau
    const push = collide(c.x, c.z, 1.4, c.y || 0); if (push) { c.x += push[0]; c.z += push[1]; c.v *= 0.6; c.stuck += dt; } else c.stuck = Math.max(0, c.stuck - dt);
    if ((c.stuck > 2.5 || dist > 450) && dist > 60) { const i = cops.indexOf(c); removeCar(c); cops.splice(i, 1); spawnCop(); break; }
    c.vx = Math.sin(c.h) * c.v; c.vz = Math.cos(c.h) * c.v; // les voitures de police sont solides entre elles et avec la circulation
    for (const o of [...cops, ...traffic]) { if (o === c || (o.x - c.x) ** 2 + (o.z - c.z) ** 2 > 90 || Math.abs((o.y || 0) - (c.y || 0)) > 3) continue; const flic = cops.includes(o), A = { x: c.x, z: c.z, h: c.h, vx: c.vx, vz: c.vz, w: 0, ...gabarit(c.mesh.userData.cfg) }, B = flic ? { x: o.x, z: o.z, h: o.h, vx: Math.sin(o.h) * o.v, vz: Math.cos(o.h) * o.v, w: 0, ...gabarit(o.mesh.userData.cfg) } : libreDe(o), k = choquer(A, B); if (!k) continue;
      c.x = A.x; c.z = A.z; c.v = A.vx * Math.sin(c.h) + A.vz * Math.cos(c.h); if (flic) { o.x = B.x; o.z = B.z; o.v = B.vx * Math.sin(o.h) + B.vz * Math.cos(o.h); } else if (k.force > 2) lacher(o, B, 1.2); else { o.x = B.x; o.z = B.z; } }
    c.y = surfaceY(c.x, c.z, c.y || 0); c.mesh.position.set(c.x, c.y, c.z); c.mesh.rotation.y = c.h; setLOD(c.mesh, dist > (qIdx ? 90 : 60), dist);
    if (dist < 7 && Math.hypot(player.vx, player.vz) < 2.5) bustT += dt;
  }
  if (!cops.some(c => Math.hypot(player.x - c.x, player.z - c.z) < 8)) bustT = Math.max(0, bustT - dt);
  if (bustT > 2.5 && !busted) { busted = true; const amende = Math.min(story.money, 5000 * wanted); story.money -= amende; saveStory(); showBig(`Arrêté<small>Amende : ${fmt(amende)}${TACTILE ? '' : '. Appuie sur R pour repartir'}</small>`); clearWanted(); }
  if (wanted) {
    if (!near) { evade += dt * (blackoutT > time ? 3 : 1); if (evade > 14) { toast('Tu as semé la police'); clearWanted(); } }
    else evade = Math.max(0, evade - dt * 2);
  }
}

// ---------------- Watch Dogs hacking ----------------
let battery = 3, blackoutT = 0, glitchT = 0;
const hackCanvas = $('hackline'), hctx = hackCanvas.getContext('2d');
function project(x, y, z) { const v = new THREE.Vector3(x, y + (g3d.on ? 0 : relief.h(x, z)), z).project(camera); return v.z < 1 ? [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] : null; }
function nearestHackable(kind) {
  let best = null, bd = kind === 'light' ? 90 : 110; const fx = Math.sin(player.h), fz = Math.cos(player.h);
  const list = kind === 'light' ? (() => { const out = []; const gx = cellOf(player.x), gz = cellOf(player.z); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const si of sigGrid.get(ckey(gx + a, gz + b)) || []) out.push(signals[si]); return out; })() : cops.concat(traffic);
  for (const o of list) { const dx = o.x - player.x, dz = o.z - player.z, d = Math.hypot(dx, dz); if (d < bd && (dx * fx + dz * fz) / (d || 1) > 0.3) { bd = d; best = o; } }
  return best;
}
function useBattery() { if (battery < 1) { toast('Batterie vide, attends la recharge'); return false; } battery -= 1; glitchT = 0.45; beep(1200, 0.08, 0.04); setTimeout(() => beep(1600, 0.08, 0.04), 90); return true; }
function hackLight() {
  const s = nearestHackable('light'); if (!s) return toast('Aucun feu à portée');
  if (!useBattery()) return; s.hacked = time + 12;
  for (const c of cops) if (Math.hypot(c.x - s.x, c.z - s.z) < 60) { c.stun = 4; c.v *= 0.3; }
  for (const c of traffic) if (Math.hypot(c.x - s.x, c.z - s.z) < 40) { c.speed = 0; }
  toast('Feu piraté, carrefour bloqué'); evade += 4; flashLine(s.x, 4.6, s.z);
}
function hackCar() {
  const c = nearestHackable('car'); if (!c) return toast('Aucun véhicule à portée');
  if (!useBattery()) return;
  if (cops.includes(c)) { c.stun = 6; c.v *= 0.2; toast('Moteur de la police coupé'); }
  else { c.stun = 5; c.kx = 0; c.kz = 0; c.spin = rand(-2, 2); toast('Véhicule piraté'); }
  flashLine(c.x, 1.2, c.z);
}
function blackout() {
  if (battery < 3) return toast('Blackout : il faut 3 charges de batterie');
  battery = 0; blackoutT = time + 15; glitchT = 0.9; toast('Quartier dans le noir, la police perd ta trace');
  for (const s of signals) if (Math.hypot(s.x - player.x, s.z - player.z) < 400) s.hacked = time + 15;
}
let lineT = 0, lineTarget = null;
function flashLine(x, y, z) { lineT = 0.6; lineTarget = [x, y, z]; }
function updateHackUI(dt) {
  battery = Math.min(3, battery + dt / 8);
  hackCanvas.width = innerWidth; hackCanvas.height = innerHeight; hctx.clearRect(0, 0, innerWidth, innerHeight);
  const ui = $('hackui'); const s = nearestHackable('light'), c = nearestHackable('car');
  const target = course || TACTILE || aPied ? null : s ? { o: s, y: 5, label: 'Pirater le feu', k: 'L' } : c ? { o: c, y: 2, label: 'Pirater le véhicule', k: 'F' } : null;
  const sp = target && project(target.o.x, target.y, target.o.z);
  if (sp) { ui.style.display = 'block'; ui.style.left = sp[0] + 'px'; ui.style.top = sp[1] + 'px'; ui.innerHTML = `<span class="k">${target.k}</span>${target.label}`; } else ui.style.display = 'none';
  if (lineT > 0 && lineTarget) {
    lineT -= dt; const a = project(player.x, 1.2, player.z), b = project(...lineTarget);
    if (a && b) { hctx.strokeStyle = `rgba(200,247,255,${lineT / 0.6})`; hctx.lineWidth = 2; hctx.setLineDash([10, 6]); hctx.beginPath(); hctx.moveTo(...a); hctx.lineTo(...b); hctx.stroke(); }
  }
  const spd = Math.hypot(player.vx, player.vz);
  if (spd > 45) shake = Math.max(shake, (spd - 45) / 200 + (boosting ? 0.06 : 0));
  glitchT = Math.max(0, glitchT - dt); grade.uniforms.glitch.value = glitchT * 2;
}

// ---------------- Player physics ----------------
// ---- chocs : passage entre les voitures du jeu et la physique de conduite.js ----
const gabarit = (cfg) => ({ m: masse(cfg), L: cfg.len * 0.97, l: cfg.w * 0.94 });
const corpsJoueur = () => ({ x: player.x, z: player.z, h: player.h, vx: player.vx, vz: player.vz, w: player.w || 0, ...gabarit(player.cfg), m: masse(player.cfg) * (course ? 2.5 : 1) });
function rendreJoueur(A, h = null, v = 0) { // en course : le joueur est plus lourd, tourne peu et garde 85 % de sa vitesse, sauf face a une voiture qui arrive en sens inverse
  const s0 = Math.hypot(player.vx, player.vz), face = h !== null && v > 3 && Math.cos(h - player.h) < -0.3; let { vx, vz } = A;
  if (course && !face) { const s1 = Math.hypot(vx, vz), but = s0 * 0.85; if (s1 < but) { if (s1 > 1) { vx *= but / s1; vz *= but / s1; } else { vx = player.vx * 0.85; vz = player.vz * 0.85; } } }
  const wm = course ? 0.8 : 3.2; player.x = A.x; player.z = A.z; player.vx = vx; player.vz = vz; player.w = clamp(A.w, -wm, wm); player.vf0 = undefined; }
const libreDe = (c) => c.stun > 0 && c.libre ? c.libre : { x: c.x, z: c.z, h: c.h, vx: Math.sin(c.h) * c.speed, vz: Math.cos(c.h) * c.speed, w: 0, ...gabarit(c.mesh.userData.cfg) };
function lacher(c, B, duree) { c.libre = B; c.stun = Math.max(c.stun > 0 ? c.stun : 0, duree); c.speed = 0; }
// choc fort : la voiture touchee decolle, tourne, retombe et rebondit
const VOL_G = 13; function projeter(c, force) { if (force < 9 || c.vol) return; const f = Math.min(1, (force - 9) / 20), vy = 3 + f * 4.6, T = 2 * vy / VOL_G; c.mesh.rotation.order = 'YXZ'; c.vol = { t: 0, vy, T, f, sg: Math.random() < 0.5 ? -1 : 1, tour: f > 0.5 }; c.stun = Math.max(c.stun, T * 1.6 + 0.8); }
function volChoc(c, dt) { const o = c.vol, m = c.mesh; o.t += dt; const u = o.t / o.T; let y = 0;
  if (u < 1) { y = o.vy * o.t - VOL_G * o.t * o.t / 2; m.rotation.z = o.sg * (o.tour ? 6.2832 * u * u * (3 - 2 * u) : Math.sin(Math.PI * u) * (0.3 + o.f * 0.5)); m.rotation.x = -Math.sin(Math.PI * u) * (0.16 + o.f * 0.34); }
  else { if (!o.pose) { o.pose = 1; const y0 = c.y || 0; vitesse.etincelles(c.x, y0 + 0.15, c.z, y0, Math.sin(c.h) * 6, Math.cos(c.h) * 6, 0, 0, 34, 9); vitesse.eclair(c.x, y0 + 0.4, c.z, 7); if (Math.hypot(c.x - player.x, c.z - player.z) < 60) crash(9); } const b = o.t - o.T, T2 = o.T * 0.45; if (b < T2) { y = o.vy * 0.45 * b - VOL_G * b * b / 2; m.rotation.z = -o.sg * Math.sin(Math.PI * b / T2) * 0.1; m.rotation.x = Math.sin(Math.PI * b / T2) * 0.05; } else { m.rotation.x = m.rotation.z = 0; c.vol = null; } }
  m.position.y += Math.max(0, y); }
function encaisser(k, part) { // bruit, etincelles, tole froissee au vrai point de contact
  if (k.force > 5) { crash(k.force); peser(k.force, k.px, player.y || 0, k.pz, part); shake = Math.max(shake, Math.min(1, k.force / 20) * (CALME ? 0.35 : 1)); player.coup = Math.min(0.9, k.force * 0.03); const y = player.y || 0, dx = player.x - k.px, dz = player.z - k.pz, d = Math.hypot(dx, dz) || 1; vitesse.etincelles(k.px, y + 0.45, k.pz, y, player.vx, player.vz, -Math.sin(player.h) * 0.6 + dx / d * 0.7, -Math.cos(player.h) * 0.6 + dz / d * 0.7, Math.min(70, 8 + k.force * 3 | 0), Math.min(15, 4 + k.force * 0.6)); vitesse.eclair(k.px, y + 0.5, k.pz, k.force); }
  if (k.force > 3.5) damageCar(k.px, k.pz, k.force); if (k.force > 7) player.hp -= (k.force - 5) * 0.6 * part;
  if (player.mesh) { const dx = player.x - k.px, dz = player.z - k.pz, d = Math.hypot(dx, dz) || 1, s = Math.sin(player.h), c = Math.cos(player.h); coupCaisse(player.mesh, -(dx * s + dz * c) / d * k.force, (dx * c - dz * s) / d * k.force); }
}
const TACTILE = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const volant = { dir: 0, boite: 'D', mx: 0, my: 0 }; let conduite = null, feuxForces = false; // commandes du telephone (mobile.js)
const gazSeul = () => false; // demande du createur : en course aussi, on accelere soi-meme (plus d'avance automatique)
const gazVoulu = () => !!(keys.ArrowUp || keys.KeyW || keys.KeyZ) || gazSeul() && !(keys.ArrowDown || keys.KeyS);
// ---- mer : au bord elle freine et eclabousse ; au large la voiture s'enfonce, puis revient sur la derniere route seche
const horsEau = (x, z) => !waterPoly || x >= 46000 || !enMer(x, z) || !!plage && plage.hauteur(x, z) !== null || !!roadOverlap(x, z, 1.5) || !!surTrace(x, z, 2);
const eauProfonde = (x, z) => !horsEau(x, z) && !horsEau(x + 7, z) && !horsEau(x - 7, z) && !horsEau(x, z + 7) && !horsEau(x, z - 7);
let noyade = 0, tSec = 0; const lieuSec = { x: 0, z: 0, ok: false };
function gererEau(dt, vf) { // renvoie la vitesse freinee ; noyade = secondes passees a couler
  if ((player.y || 0) > 1.2 || horsEau(player.x, player.z)) { if ((tSec -= dt) < 0) { tSec = 0.4; lieuSec.x = player.x; lieuSec.z = player.z; lieuSec.ok = true; } noyade = 0; return vf; }
  if (!noyade && !eauProfonde(player.x, player.z)) { if (eauVoitures && !(plage && plage.surface(player.x, player.z))) eauVoitures.roues(player, player.cfg.w, player.cfg.len, 0.8, 0, dt, 1.6, 0.9); return vf * Math.exp(-1.8 * dt); }
  if (!noyade && eauVoitures) { eauVoitures.gerbe(player.x, 0.2, player.z, 2.6, 3.2, 26, 1.5); gouttes.jeter(4); shake = Math.max(shake, 0.4); }
  noyade += dt; return vf * Math.exp(-3.5 * dt);
}
function sortirEau() {
  noyade = 0; keys.ShiftLeft = false; if (course && course.etat === 'course') return replacer(20);
  const hp = player.hp; if (lieuSec.ok) spawnAt(lieuSec.x, lieuSec.z); else spawnAt(player.x, player.z); player.hp = hp; player.vf0 = undefined; player.w = 0;
}
function updatePlayer(dt) {
  const left = keys.ArrowLeft || keys.KeyA || keys.KeyQ, right = keys.ArrowRight || keys.KeyD, frein = keys.ArrowDown || keys.KeyS;
  // au doigt : frein tout droit, il freine puis recule ; frein dans un virage, il fait deraper
  const boite = TACTILE && !course && reglages.boite === 'levier' ? volant.boite : null; // automatique par defaut ; levier P R N D seulement si on le choisit dans les reglages, et jamais en course
  const sport = TACTILE && !course ? { stable: 1.5, glisse: 0.42 }[reglages.conduite] ?? 1 : 1;
  const derape = !boite && (course || reglages.conduite === 'glisse') && frein && TACTILE && (left || right || Math.abs(volant.dir) > 0.45) && Math.hypot(player.vx, player.vz) > 14;
  const gaz = gazVoulu(), up = gaz && (!boite || boite === 'D'), down = frein && !derape, hb = keys.Space || derape || boite === 'P';
  const fx = Math.sin(player.h), fz = Math.cos(player.h), rx = -fz, rz = fx;
  let vf = player.vx * fx + player.vz * fz, vr = player.vx * rx + player.vz * rz;
  const sol = plage && plage.surface(player.x, player.z), S = SOLS[sol] || SOLS.route;
  // sable sec : la voiture s'enfonce a basse vitesse, puis flotte ; en l'air, ni moteur ni direction
  { const mou = sol === 'sec' ? clamp(1 - Math.abs(vf) / 15, 0, 1) * (up ? 1 : 0.6) + Math.min(0.35, Math.abs(vr) * 0.035) : 0; player.enf = (player.enf || 0) + (mou - (player.enf || 0)) * Math.min(1, dt * (mou > (player.enf || 0) ? 1.6 : 3)); } const enf = player.enf, vol = player.air > 0.06 ? 1 : 0;
  // nitro: Shift held, drains the gauge, recharges when released
  const nitroOn = (keys.ShiftLeft || keys.ShiftRight || pilote && autoNitro) && nitro > 0.02 && !busted && vf > 2 && !(course && course.etat !== 'course');
  nitro = clamp(nitro + (nitroOn ? -dt / 4 : dt / 18), 0, 1); boosting = nitroOn;
  const vmax = vmaxJ() * S.vmax * (nitroOn ? (HAUTS[player.model] ? 1.62 : 1.35) : 1), ctrl = busted || (course && course.etat !== 'course') ? 0 : 1;
  if (course && course.etat === 'fini') vf *= Math.exp(-1.2 * dt);
  const lourd = !!(course && player.cfg.vcourse), part = Math.max(0, vf) / vmax; // grosses voitures equipees : la poussee tient jusqu'en haut
  if (up && ctrl) vf += 14 * S.acc * (1 - 0.42 * enf) * (1 - vol) * Math.max(-1, 1 - (lourd ? part ** 2.4 : part)) * dt * (vmax / 60 + 0.5);
  if (nitroOn && !player.nitOn) { player.kick = 0.25; if (!CALME) { shake = Math.max(shake, 0.32); if (navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.([45, 25, 90]); } catch { } } } player.nitOn = nitroOn; const kick = nitroOn && player.kick > 0; player.kick = Math.max(0, (player.kick || 0) - dt);
  if (nitroOn) vf += (course ? 22 : 16) * (kick ? 1.8 : 1) * dt; // a-coup de depart : un quart de seconde
  if (boite) { // le frein arrete la voiture sans la faire reculer ; pour reculer : R, puis l'accelerateur
    if (gaz && boite === 'R' && ctrl) vf -= (vf > 0.5 ? 18 * S.frein : 7 * (1 - Math.min(1, -vf / 14))) * dt; const f = (down ? 26 * S.frein : 0) + (boite === 'P' ? 30 : 0); if (f) vf -= Math.sign(vf) * Math.min(Math.abs(vf), f * dt);
  } else if (down && ctrl) { // automatique : le frein arrete la voiture, une courte pause, puis elle recule
    if (vf > 0.4 && !course) { vf = Math.max(0, vf - 26 * S.frein * dt); player.arret = 0.28; } else if (!course && (player.arret = (player.arret || 0) - dt) > 0) vf = 0; else vf -= (vf > 1 ? 26 * S.frein : 8) * dt; }
  if (hb) vf *= Math.pow(derape ? 0.93 : 0.8, dt); if (derape && ctrl) vf -= 3 * dt; // au doigt : derapage plus doux, perd moins de vitesse
  if (Math.abs(vf) > 1.5 || up) vf -= 9.81 * relief.pente(player.x, player.z, player.h) * dt; // la cote ralentit, la descente relance
  vf *= Math.pow(0.985, dt * 60 * 0.12); vf -= Math.sign(vf) * Math.min(Math.abs(vf), (0.6 + (S.trainee + 3.2 * enf) * (1 - vol)) * dt); vf = gererEau(dt, vf);
  vf = clamp(vf, -14, Math.max(vmax, vf - 8 * dt)); // bleed off extra speed smoothly after nitro
  const enPiste = !!course && course.etat === 'course' && !(course.loin > 8) && !busted;
  const steerIn = clamp((left ? 1 : 0) - (right ? 1 : 0) - volant.dir * (reglages.sensible === 'douce' ? 0.72 : reglages.sensible === 'vive' ? 1.3 : 1), -1, 1) * ctrl; player.steer += (steerIn - player.steer) * Math.min(1, dt * (volant.dir ? 11 : steerIn ? 5.5 : 8));
  const dr = hb && Math.abs(vf) > 10 ? 1 : 0; derive += (dr - derive) * (1 - Math.exp(-(dr ? 9 : 2.6) * dt)); const sonne = Math.min(1, Math.abs(player.w || 0) / 2.5);
  const vit = Math.max(8, Math.abs(vf)), tourne = player.steer * Math.min(1, Math.abs(vf) / 5) * Math.sign(vf) * Math.min(2.1, (enPiste ? ADHERENCE + (derape ? 0 : 9) * derive : 32 + (derape ? 5 : 16) * derive) * S.tourne * (1 - 0.8 * vol) / vit), vf0 = player.vf0 ?? vf;
  const wx = fx * vf + rx * vr, wz = fz * vf + rz * vr; player.w = (player.w || 0) * Math.exp(-2.6 * dt); player.h += (tourne * (1 - sonne * 0.7) + player.w) * dt; // la vitesse garde sa direction, la voiture pivote
  const nfx = Math.sin(player.h), nfz = Math.cos(player.h); vf = wx * nfx + wz * nfz; vr = -wx * nfz + wz * nfx;
  const n0 = Math.hypot(vf, vr); vr *= Math.exp(-(6 - (derape ? 3 : 4.4) * Math.max(derive, sonne)) * S.grip * sport * (1 - 0.9 * vol) * dt); const n1 = Math.hypot(vf, vr) || 1, kv = 1 + (n0 / n1 - 1) * 0.8 * (1 - sonne); vf *= kv; vr *= kv;
  player.vx = nfx * vf - nfz * vr; player.vz = nfz * vf + nfx * vr; player.glisse = vr; player.accel = (vf - vf0) / Math.max(dt, 1e-3); player.cote = tourne * vf; player.vf0 = vf;
  if (enPiste && !hb && derive < 0.2 && !vol) player.h += aideCap(player.h, course.piste.at(course.prog + 2 + Math.round(Math.max(0, vf) * 0.1)).h, steerIn, vf) * dt; // legere aide au cap, jamais contre le joueur ni en derapage
  player.x += player.vx * dt; player.z += player.vz * dt;
  if (enPiste) { let b = 1e9, q = null; for (let i = course.prog - 4; i < course.prog + 16; i++) { const p = course.piste.at(i), d = (p.x - player.x) ** 2 + (p.z - player.z) ** 2; if (d < b) { b = d; q = p; } } if (q && !q.tun && Math.abs((player.y || 0) - (q.y || 0)) < 3) bordPiste(player, q, dt); } // le bord de piste retient, sans choc ni degats ; le tunnel a deja ses parois
  // buildings
  for (const off of [1.5, -1.5]) {
    const push = collide(player.x + nfx * off, player.z + nfz * off, 1.05, player.y || 0);
    if (push) { player.x += push[0]; player.z += push[1]; const L = Math.hypot(push[0], push[1]) || 1, nx = push[0] / L, nz = push[1] / L, dot = player.vx * nx + player.vz * nz; if (dot < 0) { const impact = -dot; player.vx -= 1.4 * dot * nx; player.vz -= 1.4 * dot * nz; player.vx *= 0.7; player.vz *= 0.7; if (impact > 6) { player.hp -= impact * 0.6; shake = Math.min(1, impact / 30); encaisser({ force: impact, px: player.x + nfx * off - nx, pz: player.z + nfz * off - nz }, 0); player.w = clamp((player.w || 0) + (nfz * nx - nfx * nz) * Math.sign(off) * impact * 0.09, -3, 3); } } }
  }
  // cars : boites orientees, masse et rotation ; l'autre voiture part vraiment
  for (const c of traffic.concat(cops)) {
    const dx = player.x - c.x, dz = player.z - c.z; if (dx * dx + dz * dz > 100 || Math.abs((c.y || 0) - (player.y || 0)) > 3) continue; // not the car on the bridge above or below
    const police = cops.includes(c), A = corpsJoueur(), B = police ? { x: c.x, z: c.z, h: c.h, vx: Math.sin(c.h) * (c.v || 0), vz: Math.cos(c.h) * (c.v || 0), w: 0, ...gabarit(c.mesh.userData.cfg) } : libreDe(c), k = choquer(A, B); if (!k) continue;
    if (!police && !c.gare && k.force > 8 && !course && !c.mesh.userData.cfg.lent) { c.gare = true; c.descend = 0.9; c.force = k.force; } // accident : elle ne repart pas, le chauffeur descend
    rendreJoueur(A, c.h, police ? c.v : c.speed); if (police) { c.x = B.x; c.z = B.z; if (k.force > 3) c.v = B.vx * Math.sin(c.h) + B.vz * Math.cos(c.h); if (k.force > 10) { addWanted(1); encaisser(k, 0.5); } }
    else { if (k.force > 2) { lacher(c, B, 1 + Math.min(2.6, k.force * 0.12)); projeter(c, k.force); froisser(THREE, c.mesh, k.px, k.pz, k.force); } else { c.x = B.x; c.z = B.z; } if (k.force > 5) { encaisser(k, 1); if (c.police) addWanted(2, 'Tu as percuté la police !'); } }
  }
  if (enLigne.salon && !course) for (const a of enLigne.autres.values()) { // les voitures des autres joueurs sont solides
    if (!a.mesh.visible || (player.x - a.x) ** 2 + (player.z - a.z) ** 2 > 100 || Math.abs(a.y - (player.y || 0)) > 3) continue; const A = corpsJoueur(), k = choquer(A, { x: a.x, z: a.z, h: a.cap, vx: a.vx, vz: a.vz, w: 0, ...gabarit(a.cfg) }); if (k) { rendreJoueur(A, a.cap, a.vit); if (k.force > 5) encaisser(k, 1); } }
  if (player.hp <= 0 && !busted) { busted = true; showBig(TACTILE ? 'Voiture détruite' : 'Voiture détruite<small>Appuie sur R pour repartir</small>'); clearWanted(); }
  let gy = surfaceY(player.x, player.z, player.y || 0);
  if (!surfHit && player.deck && player.y > 1.2) { // garde-corps : the car rode off the side of a deck, put it back against the parapet
    const { r, i } = player.deck, [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    const t = clamp(((player.x - ax) * dx + (player.z - az) * dz) / L2, 0, 1), qx = ax + dx * t, qz = az + dz * t, ox = player.x - qx, oz = player.z - qz, d = Math.hypot(ox, oz) || 1, lim = r.w / 2 - 1.1;
    if (d > lim) { const nx = ox / d, nz = oz / d, dot = player.vx * nx + player.vz * nz; player.x = qx + nx * lim; player.z = qz + nz * lim;
      if (dot > 0) { player.vx -= 1.5 * dot * nx; player.vz -= 1.5 * dot * nz; player.vx *= 0.8; player.vz *= 0.8; if (dot > 6) { crash(dot); shake = Math.min(1, dot / 30); player.hp -= dot * 0.4; damageCar(player.x + nx * 1.6, player.z + nz * 1.6, dot); } } }
    gy = surfaceY(player.x, player.z, player.y);
  }
  if (surfHit && surfHit.r.tun && surfHit.hy < -0.5) { // parois du tunnel : la voiture frotte et repart dans l'axe
    const { r, i } = surfHit, [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L, o = (player.x - ax) * nx + (player.z - az) * nz, lim = r.w / 2 - 1.05, ex = Math.abs(o) - lim;
    if (ex > 0) { const sg = Math.sign(o), dot = (player.vx * nx + player.vz * nz) * sg; player.x -= nx * sg * ex; player.z -= nz * sg * ex;
      if (dot > 0) { player.vx -= 1.25 * dot * nx * sg; player.vz -= 1.25 * dot * nz * sg; player.vx *= 0.985; player.vz *= 0.985; if (dot > 5) { crash(dot); shake = Math.min(1, dot / 30); player.hp -= dot * 0.3; } } } }
  player.deck = surfHit && surfHit.hy > 0.5 ? surfHit : null;
  if (sol && player.y !== undefined) { // sable : la voiture quitte le sol sur une bosse et retombe
    const pente = clamp((gy - (player.gy0 ?? gy)) / Math.max(dt, 1e-3), -8, 6); let vy = (player.vy || 0) - 13 * dt, y = player.y + vy * dt;
    if (y <= gy) { const choc = pente - vy; if (player.air > 0.16 && choc > 1.2) { player.coup = Math.min(0.9, choc * 0.13); player.pose = Math.min(1, choc / 7); shake = Math.max(shake, player.pose * 0.35); } y = gy; vy = pente; player.air = 0; } else player.air = (player.air || 0) + dt;
    player.vy = vy; player.y = y; player.ya = undefined;
  } else if (surfHit && surfHit.r.tun) { player.y = player.y === undefined ? gy : player.y + (gy - player.y) * Math.min(1, dt * 12); player.vy = player.air = 0; player.ya = undefined; }
  else { // route : la voiture garde son elan vertical ; en haut d'une bosse ou d'une rampe elle decolle, puis retombe avec un choc (hauteur vraie = sol + relief)
    const hr = relief.h(player.x, player.z), G = gy + hr, marche = Math.abs(gy - (player.gy0 ?? gy)) > 0.08; // marche = bordure : on la monte sans s'envoler
    if (player.y === undefined || player.ya === undefined || Math.abs(player.ya - G) > 4) { player.ya = G; player.vy = 0; player.air = 0; player.vs = 0; }
    const brut = clamp((marche ? hr - (player.hr0 ?? hr) : G - (player.G0 ?? G)) / Math.max(dt, 1e-3), -9, 8); player.vs = (player.vs ?? brut) + (brut - (player.vs ?? brut)) * Math.min(1, dt * 14);
    let vy = (player.vy || 0) - 13 * dt, ya = player.ya + vy * dt;
    if (ya <= G + (player.air ? 0 : 0.04)) { const choc = player.vs - vy; if (player.air > 0.16 && choc > 1.2) { player.coup = Math.min(0.9, choc * 0.13); player.pose = Math.min(1, choc / 7); shake = Math.max(shake, player.pose * 0.35); } ya = G; vy = player.vs; player.air = 0; }
    else player.air = (player.air || 0) + dt;
    player.vy = vy; player.ya = ya; player.y = ya - hr; player.hr0 = hr; player.G0 = G;
  } player.gy0 = gy;
  player.mesh.position.set(player.x, player.y - 0.12 * enf, player.z); player.mesh.rotation.y = player.h;
  { const fx = Math.sin(player.h), fz = Math.cos(player.h), pitch = Math.atan2(surfaceY(player.x + fx * 2, player.z + fz * 2, player.y) - surfaceY(player.x - fx * 2, player.z - fz * 2, player.y), 4); surfaceY(player.x, player.z, player.y); player.mesh.rotation.order = "YXZ"; const cible = -(player.air > 0.06 ? Math.atan2(player.vy, Math.max(12, Math.hypot(player.vx, player.vz))) * 0.8 : pitch); player.mesh.rotation.x += (cible - player.mesh.rotation.x) * (sol ? Math.min(1, dt * 11) : 1); }
  player.mesh.rotation.z = 0; const reel = player.vx * nfx + player.vz * nfz;
  rouler(player.mesh, dt, reel + (up && ctrl && reel < 12 ? 6 + 16 * enf : 0), player.steer * 0.55 * (1 - Math.min(0.65, Math.abs(reel) / 90)), hb && Math.abs(reel) > 3);
  poserRoues(player.mesh, dt, sol ? (x, z) => plage.hauteur(x, z) : (x, z) => { const y = surfaceY(x, z, player.y); return surfHit ? y - ((n) => n.p * (n.eau ? 0.05 : 0.085))(nid(x, z)) : y; }, sol ? 0.055 : 0.015, player.air > 0.06); if (!sol) surfaceY(player.x, player.z, player.y);
  if (!sol) secouer(player, dt, true);
  suspendre(player.mesh, dt, clamp(player.accel || 0, -30, boosting ? (player.kick > 0 ? 24 : 11) : 20), clamp(player.cote || 0, -34, 34), (player.coup || 0) - (player.kick > 0 ? 2.4 * dt : 0) + (Math.abs(reel) > 8 ? (Math.random() - 0.5) * 0.02 : 0)); player.coup = 0;
  if (noyade) { const e = Math.min(1, noyade / 1.7); player.mesh.position.y -= 2.6 * e * e; player.mesh.rotation.x += 0.22 * e; if (noyade > 1.8) sortirEau(); }
  // headlights
  for (const [L, s] of [[headL, 0.7], [headR, -0.7]]) { L.position.set(player.x + nfx * 2.2 - nfz * s, 0.8 + player.y, player.z + nfz * 2.2 + nfx * s); L.target.position.set(player.x + nfx * 30 - nfz * s * 3, player.y, player.z + nfz * 30 + nfx * s * 3); }
  return vf;
}

// ---------------- Camera ----------------
const camPos = new THREE.Vector3(), cameras = creerCameras({ THREE, camera, surfaceY }); let shake = 0, camCap = 0;
let skyCam = null; // debug from the console: DOW.vue(height, distance back) looks down on the player's spot, DOW.vue() to come back
let tunnel = null;
// glisser le doigt en ville : on tourne autour de la voiture ; la camera revient derriere elle quand on roule
const regard = { a: 0, b: 0, t: 0 }, qRegard = new THREE.Quaternion();
function regarder(dx, dy) { if (aPied) { capPied -= dx * 0.0065; hautPied = clamp(hautPied + dy * 0.0045, -0.25, 0.85); sourisT = 2.5; return; } regard.a = angDiff(0, regard.a - dx * 0.0075); regard.b = clamp(regard.b + dy * 0.005, -0.25, 0.8); regard.t = 1.6; }
function tournerRegard(dt, vf) {
  if ((regard.t -= dt) < 0 && Math.abs(vf) > 3) { const k = Math.exp(-dt * 3); regard.a *= k; regard.b *= k; if (Math.abs(regard.a) + Math.abs(regard.b) < 0.01) { regard.a = regard.b = 0; return; } }
  const k = Math.min(1, (Math.abs(regard.a) + Math.abs(regard.b)) * 3), oy = (player.y || 0) + 1.1, P = camera.position; qRegard.copy(camera.quaternion);
  if (camMode >= 2) { camera.rotateOnWorldAxis(haut3, regard.a); return; }
  const x = P.x - player.x, y = P.y - oy, z = P.z - player.z, D = Math.hypot(x, y, z), h = clamp(Math.asin(y / D) + regard.b, 0.03, 1.2), c = Math.atan2(x, z) + regard.a, ux = Math.sin(c) * Math.cos(h), uz = Math.cos(c) * Math.cos(h); let l = Math.min(2.6, D); while (l < D && !collide(player.x + ux * (l + 0.4), player.z + uz * (l + 0.4), 0.3, 0)) l += 0.35; l = Math.min(l, D);
  P.set(player.x + ux * l, oy + Math.sin(h) * l, player.z + uz * l); camera.lookAt(player.x, oy, player.z); qRegard.slerp(camera.quaternion, k); camera.quaternion.copy(qRegard);
}
const haut3 = new THREE.Vector3(0, 1, 0);
function updateCamera(dt, vf) {
  if (faisceau && faisceau.visible) faisceau.rotation.y = time * 0.9; drapeaux.maj(time);
  if (tunnel) tunnel.maj(player, night); if (garees) garees.maj(dt, player); etalages.maj(dt, player, night); if (culture) culture.maj(dt, player, time, night); if (brt) brt.maj(dt, player, night, time, course ? busCourse(course) : null);
  if (aPied && !skyCam) { cameraPied(dt); placerSoleil(); return; }
  if (skyCam) { const [hh, bb] = skyCam, fx = Math.sin(player.h), fz = Math.cos(player.h); camera.position.set(player.x - fx * bb, hh, player.z - fz * bb); camera.lookAt(player.x, 0, player.z); placerSoleil(0); return; }
  if (course && cameraScene(dt)) { placerSoleil(0); return; }
  cameras.maj(dt, { joueur: player, vf, vue: camMode, nitro: boosting, secousse: shake }); shake = Math.max(0, shake - dt * 2); if (regard.a || regard.b) tournerRegard(dt, vf);
  if (!(course && course.etat === 'fini')) vitesse.vibrer(camera, time);
  placerSoleil();
}

// ---------------- Minimap & full map ----------------
const ROADCOL = ['#10212B', '#10212B', '#33444E', '#51636D', '#6C7B83', '#93A0A5', '#93A0A5', '#A9B2B5', '#B4BBBD', '#B9AE97', '#51636D'];
let waypoint = null;
function drawRoads(ctx, cx, cz, scale, rot, W, H, radiusM, typeMax = 10) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(scale, scale); ctx.translate(-cx, -cz);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (waterPoly) { ctx.fillStyle = '#8DB6C2'; ctx.beginPath(); waterPoly.forEach(([x, z], i) => i ? ctx.lineTo(x, z) : ctx.moveTo(x, z)); ctx.fill(); }
  const gr = Math.ceil(radiusM / CELL), gx = cellOf(cx), gz = cellOf(cz);
  const byType = Array.from({ length: 11 }, () => []);
  for (let a = -gr; a <= gr; a++) for (let b = -gr; b <= gr; b++) { const s = segGrid.get(ckey(gx + a, gz + b)); if (!s) continue; for (let j = 0; j < s.length; j += 2) { const r = roads[s[j]]; if (r.t <= typeMax || r.t === 10) byType[r.t].push(r, s[j + 1]); } }
  for (let t = 10; t >= 0; t--) {
    const list = byType[t]; if (!list.length) continue;
    ctx.strokeStyle = ROADCOL[t]; ctx.lineWidth = Math.max(roads[0] ? WIDTH[t] * 0.9 : 6, 2.2 / scale); ctx.beginPath();
    for (let j = 0; j < list.length; j += 2) { const r = list[j], i = list[j + 1]; ctx.moveTo(r.pts[i][0], r.pts[i][1]); ctx.lineTo(r.pts[i + 1][0], r.pts[i + 1][1]); }
    ctx.stroke();
  }
  strokeRoute(ctx, Math.max(8, 4 / scale));
  ctx.restore();
}
// rues autour d'un point, en un seul tracé : l'interface le garde tant que la voiture n'a pas bougé de 140 m
function ruesProches(x, z, rayon) {
  const p = new Path2D(), n = Math.ceil(rayon / CELL), gx = cellOf(x), gz = cellOf(z);
  for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const s = segGrid.get(ckey(gx + a, gz + b)); if (!s) continue; for (let j = 0; j < s.length; j += 2) { const r = roads[s[j]], i = s[j + 1]; if (r.t > 7 && r.t !== 10) continue; p.moveTo(r.pts[i][0], r.pts[i][1]); p.lineTo(r.pts[i + 1][0], r.pts[i + 1][1]); } }
  return p;
}
const tableau = creerHUD({ eau: waterPoly, rues: ruesProches }), vueCarte = { x: 0, z: 0, h: 0, v: 0 };
let mmTimer = 0, lieuxCarte = null, nVus = -1;
function drawMinimap(dt, vf) {
  mmTimer -= dt; if (mmTimer > 0) return; mmTimer = 0.066; const o = vueCarte, k = course;
  o.x = player.x; o.z = player.z; o.h = player.h; o.v = vf; o.piste = k ? k.piste : null; o.adversaires = k ? k.adv : null; o.arrivee = k ? k.piste.at(k.piste.boucle ? k.ligne : k.arrivee) : null;
  if (nVus !== found.size) { nVus = found.size; lieuxCarte = POIS.map(p => ({ x: p.x, z: p.z, vu: found.has(p.n) })); }
  o.route = k ? null : route; o.but = k ? null : waypoint; o.police = k ? null : cops; o.lieux = k ? null : lieuxCarte; o.alerte = !k && wanted > 0; tableau.carte(o);
}
const fullCanvas = $('fullcanvas'), fctx = fullCanvas.getContext('2d');
let fullOpen = false, fview = { x: 0, z: 0, s: 0.02 };
function toggleFullMap(open) {
  fullOpen = open; $('fullmap').style.display = open ? 'block' : 'none';
  if (open) { fview.x = player.x; fview.z = player.z; fview.s = 0.05 * (TACTILE ? devicePixelRatio : 1); if (carteDoigt) carteDoigt.ouvrir(); drawFull(); } document.body.classList.toggle('en-carte', open);
}
let carteDoigt = null;
function drawFull() {
  const W = fullCanvas.width = innerWidth * devicePixelRatio, H = fullCanvas.height = innerHeight * devicePixelRatio;
  fctx.fillStyle = '#E4E3DA'; fctx.fillRect(0, 0, W, H);
  const radius = Math.max(W, H) / 2 / fview.s;
  const typeMax = fview.s < 0.01 ? 2 : fview.s < 0.04 ? 4 : 10;
  if (radius < 60000) drawRoads(fctx, fview.x, fview.z, fview.s, 0, W, H, radius, typeMax);
  else { // overview: draw major roads only, all
    fctx.save(); fctx.translate(W / 2, H / 2); fctx.scale(fview.s, fview.s); fctx.translate(-fview.x, -fview.z);
    if (waterPoly) { fctx.fillStyle = '#8DB6C2'; fctx.beginPath(); waterPoly.forEach(([x, z], i) => i ? fctx.lineTo(x, z) : fctx.moveTo(x, z)); fctx.fill(); }
    fctx.lineWidth = 2.5 / fview.s; for (const r of roads) { if (r.t > 2) continue; fctx.strokeStyle = ROADCOL[r.t]; fctx.beginPath(); r.pts.forEach(([x, z], i) => i ? fctx.lineTo(x, z) : fctx.moveTo(x, z)); fctx.stroke(); }
    fctx.restore();
  }
  const ts = (x, z) => [W / 2 + (x - fview.x) * fview.s, H / 2 + (z - fview.z) * fview.s];
  fctx.font = `600 ${15 * devicePixelRatio}px Saira`; fctx.textAlign = 'center';
  const lbl = fview.s < 0.004 ? cityPlaces.filter(p => p.type === 'city') : fview.s < 0.03 ? cityPlaces : places.filter(p => p.type !== 'village');
  for (const p of lbl) { const [x, y] = ts(p.x, p.z); if (x < 0 || y < 0 || x > W || y > H) continue; fctx.lineWidth = 4 * devicePixelRatio; fctx.lineJoin = 'round'; fctx.strokeStyle = '#E4E3DA'; fctx.strokeText(p.name, x, y); fctx.fillStyle = '#10212B'; fctx.fillText(p.name, x, y); }
  drawPois(fctx, ts, 9 * devicePixelRatio);
  if (waypoint) { const [x, y] = ts(...waypoint); fctx.fillStyle = '#FF5A1F'; fctx.beginPath(); fctx.arc(x, y, 9 * devicePixelRatio, 0, 7); fctx.fill(); }
  if (carteDoigt?.point) { const [x, y] = ts(...carteDoigt.point), q = devicePixelRatio; fctx.fillStyle = '#E8391A'; fctx.strokeStyle = '#fff'; fctx.lineWidth = 3 * q; fctx.beginPath(); fctx.moveTo(x, y); fctx.lineTo(x - 9 * q, y - 16 * q); fctx.arc(x, y - 20 * q, 11 * q, Math.PI * 0.85, Math.PI * 2.15); fctx.closePath(); fctx.fill(); fctx.stroke(); }
  for (const a of enLigne.autres.values()) { const [x, y] = ts(a.x, a.z); if (x < 0 || y < 0 || x > W || y > H) continue; const q = devicePixelRatio; fctx.fillStyle = '#1F6FEB'; fctx.strokeStyle = '#fff'; fctx.lineWidth = 2.5 * q; fctx.beginPath(); fctx.arc(x, y, 7 * q, 0, 7); fctx.fill(); fctx.stroke(); fctx.lineWidth = 4 * q; fctx.strokeStyle = '#fff'; fctx.strokeText(a.nom, x, y - 13 * q); fctx.fillStyle = '#10212B'; fctx.fillText(a.nom, x, y - 13 * q); }
  const [px, py] = ts(player.x, player.z); fctx.save(); fctx.translate(px, py); fctx.rotate(Math.PI - player.h); const k = devicePixelRatio * 1.4;
  fctx.fillStyle = '#FF5A1F'; fctx.strokeStyle = '#10212B'; fctx.lineWidth = 5; fctx.beginPath(); fctx.moveTo(0, -12 * k); fctx.lineTo(8 * k, 10 * k); fctx.lineTo(0, 5 * k); fctx.lineTo(-8 * k, 10 * k); fctx.closePath(); fctx.fill(); fctx.stroke(); fctx.restore();
}
{
  let drag = null, moved = false;
  fullCanvas.addEventListener('mousedown', e => { drag = [e.clientX, e.clientY]; moved = false; });
  addEventListener('mouseup', e => {
    if (drag && !moved && fullOpen && !course) { const W = innerWidth, H = innerHeight; waypoint = [fview.x + (e.clientX - W / 2) * devicePixelRatio / fview.s, fview.z + (e.clientY - H / 2) * devicePixelRatio / fview.s]; routeT = 0; updateRoute(0); toast(route ? `Itinéraire : ${(route.len / 1000).toFixed(1)} km` : 'Repère GPS placé'); drawFull(); }
    drag = null;
  });
  addEventListener('mousemove', e => { if (!drag || !fullOpen) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; fview.x -= dx * devicePixelRatio / fview.s; fview.z -= dy * devicePixelRatio / fview.s; drag = [e.clientX, e.clientY]; drawFull(); });
  fullCanvas.addEventListener('wheel', e => { e.preventDefault(); fview.s = clamp(fview.s * (e.deltaY < 0 ? 1.25 : 0.8), 0.0015, 1.5); drawFull(); }, { passive: false });
  fullCanvas.addEventListener('dblclick', e => { if (course) return; const W = innerWidth, H = innerHeight; const x = fview.x + (e.clientX - W / 2) * devicePixelRatio / fview.s, z = fview.z + (e.clientY - H / 2) * devicePixelRatio / fview.s; clearWanted(); spawnAt(x, z); toggleFullMap(false); toast('Téléportation'); });
}

// ---------------- HUD ----------------
let toastT = 0;
function toast(msg) { if (TACTILE && subT > 0) { subT = 0; $('subs').style.opacity = 0; document.body.classList.remove('parle'); } const t = $('toast'); t.textContent = msg; t.style.opacity = 1; toastT = 3; }
function showBig(html) { $('big').innerHTML = html; $('big').style.opacity = html ? 1 : 0; }
let hudT = 0;
const enLigne = creerEnLigne({ THREE, scene, camera, dire: t => toast(t), joueur: () => aPied ? { ...aPied.auto, v: 0, d: 0 } : { x: player.x, y: player.y, z: player.z, h: player.h, v: player.vx * Math.sin(player.h) + player.vz * Math.cos(player.h), d: player.steer },
  creerVoiture: (v, c) => { const m = makeCar(MODELS[v] ? v : 'ferrari', null); if (c != null) peindreVoiture(THREE, m, c, m.userData.model); return m; }, oublier: m => { scene.remove(m); if (m.userData.propulseurs) scene.remove(m.userData.propulseurs); },
  versSol: (x, z, y) => { const s = surfaceY(x, z, y); return Math.abs(s - y) < 1.2 ? s : y; }, rouler: (m, dt, v, d, D) => { setLOD(m, D > (qIdx ? 90 : 60), D); if (D < 60) rouler(m, dt, v, d); } });
{ // mots tout prets, pour se parler en roulant
  const d = document.createElement('div'), b = document.createElement('button'), l = document.createElement('div'); d.id = 'mots'; l.className = 'l'; b.type = 'button'; b.setAttribute('aria-label', 'Dire un mot'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'; b.onclick = () => { b.blur(); d.classList.toggle('ouverts'); };
  MOTS.forEach((m, i) => { const q = document.createElement('button'); q.type = 'button'; q.textContent = m; q.onclick = () => { q.blur(); d.classList.remove('ouverts'); enLigne.mot(i); toast(m); }; l.append(q); }); d.append(l, b); document.body.append(d);
}
function updateHUD(dt, vf) {
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
  if (tableau.compteur(vf, vmaxJ(), nitro, boosting, player.hp, course ? 0 : battery) && course) courseUI?.annoncer('Nitro pleine');
  tableau.recherche(wanted, evade > 1);
  $('siren').style.boxShadow = wanted ? `inset 0 0 120px 20px ${Math.floor(time * 4) % 2 ? 'rgba(255,0,0,.25)' : 'rgba(0,60,255,.25)'}` : 'none';
  hudT -= dt; if (hudT > 0) return; hudT = 0.5;
  const nr = nearestRoad(player.x, player.z, 1);
  const rueDici = nr && nr.d < 30 ? (nr.r.name || ['Autoroute', 'Route nationale', 'Avenue', 'Boulevard', 'Rue', 'Rue', 'Rue', 'Ruelle', 'Voie de service', 'Piste', 'Bretelle'][nr.r.t]) : 'Hors route';
  let q = null, qd = 1e9, c = null, cd = 1e9;
  for (const p of quartPlaces) { const d = Math.hypot(p.x - player.x, p.z - player.z); if (d < qd) { qd = d; q = p; } }
  for (const p of cityPlaces) { const d = Math.hypot(p.x - player.x, p.z - player.z); if (d < cd) { cd = d; c = p; } }
  tableau.adresse(rueDici, q && qd < 2500 ? q.name : c ? c.name : '');
  tableau.itineraire(!waypoint || course ? null : route ? route.len : Math.hypot(waypoint[0] - player.x, waypoint[1] - player.z));
}

// ---------------- Audio ----------------
let actx = null, eng = null, siren = null;
function initAudio() {
  if (actx) return; actx = new AudioContext();
  eng = creerMoteur(actx, actx.destination, { reel: new URLSearchParams(location.search).get('son') !== 'ancien' }); // ?son=ancien : l'ancien moteur, pour comparer
  eng.type(player.model);
  const so = actx.createOscillator(), sg = actx.createGain(); so.type = 'triangle'; sg.gain.value = 0; so.connect(sg); sg.connect(actx.destination); so.start(); siren = { so, sg };
}
function beep(freq, dur, vol = 0.06) { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = freq; g.gain.value = vol; o.connect(g); g.connect(actx.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur); o.stop(actx.currentTime + dur); }
function noiseBurst(dur, vol, freq) { if (!actx) return; const b = actx.createBuffer(1, actx.sampleRate * dur, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(actx.destination); s.start(); }
let crashCd = 0;
function crash(i) { if (crashCd > 0) return; crashCd = 0.4; if (!etatM.muet) { if (POIDS && eng && eng.choc) eng.choc(i); else noiseBurst(0.35, Math.min(0.5, i / 40), 1800); } }
// poids du choc (?choc=0 le coupe) : temps presque arrete un instant, eclat au point de contact, vibration
const POIDS = new URLSearchParams(location.search).get('choc') !== '0'; let gel = 0, gelCd = 0, eclat = null, eclatT = 0;
function preparerEclat() { // des le chargement : le premier choc ne doit rien avoir a fabriquer
  if (eclat) return; eclat = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending, map: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,248,230,1)'); r.addColorStop(0.18, 'rgba(255,214,140,.85)'); r.addColorStop(0.45, 'rgba(255,150,60,.1)'); r.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false) })); eclat.visible = false; scene.add(eclat); renderer.initTexture(eclat.material.map);
}
function peser(force, x, y, z, part = 1) {
  if (!POIDS || gelCd > 0 || force < 8) return; const f = Math.min(1, (force - 8) / 14) * (0.5 + 0.5 * part); gelCd = 0.7; if (!CALME) gel = 0.035 + 0.05 * f;
  if (navigator.userActivation?.hasBeenActive) try { navigator.vibrate?.(Math.round(25 + 55 * f)); } catch { }
  preparerEclat();
  const dx = camera.position.x - x, dz = camera.position.z - z, d = Math.hypot(dx, dz) || 1; eclat.position.set(x + dx / d * 0.7, y + 0.55, z + dz / d * 0.7); eclat.scale.setScalar(1.6 + 1.4 * f); eclat.visible = true; eclatT = 0.13;
}
function majPoids(dt) { gelCd -= dt; if (eclatT > 0) { eclatT -= dt; eclat.material.opacity = Math.max(0, eclatT / 0.13); if (eclatT <= 0) eclat.visible = false; } if (gel > 0) { gel -= dt; return dt * 0.12; } return dt; }
function thud() { noiseBurst(0.2, 0.4, 500); }
// sabar : tambours joues a la main et a la baguette, au depart et a l'arrivee
function tambours(mesures = 2) {
  if (!actx || etatM.muet) return; const t0 = actx.currentTime + 0.05, pas = 0.125, coup = (t, f, d, v, sec) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d);
    if (sec) { const n = actx.createBufferSource(), b = actx.createBuffer(1, actx.sampleRate * 0.04, actx.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3; const h = actx.createBiquadFilter(), k = actx.createGain(); h.type = 'bandpass'; h.frequency.value = 2600; k.gain.value = v * 1.6; n.buffer = b; n.connect(h).connect(k).connect(actx.destination); n.start(t); } };
  for (let m = 0; m < mesures; m++) for (let i = 0; i < 12; i++) { const t = t0 + (m * 12 + i) * pas; if ('x..x..x.x.x.'[i] === 'x') coup(t, 235, 0.16, 0.11, true); if ('x.....x..x..'[i] === 'x') coup(t, 82, 0.38, 0.2, false); if ('..xx..xx.xxx'[i] === 'x') coup(t + rand(0, 0.008), 340, 0.07, 0.055, true); }
}
function horn() { beep(420, 0.35, 0.07); beep(530, 0.35, 0.05); }
const etatM = { v: 0, vmax: 60, gaz: false, nitro: false, ligne: false, glisse: 0, muet: false };
function updateAudio(dt, vf) {
  crashCd -= dt; if (!eng) return;
  const compte = !!course && (course.etat === 'compte' || course.etat === 'intro'); etatM.v = vf; etatM.vmax = vmaxJ(); etatM.gaz = gazVoulu() && !(course && course.etat === 'fini') || !!course && course.etat === 'compte'; etatM.ligne = compte; etatM.nitro = boosting; etatM.glisse = Math.min(1, Math.abs(player.glisse || 0) / 8); etatM.muet = !!busted; { const sol = plage && plage.surface(player.x, player.z); etatM.pneus = sol || player.air > 0.06 ? 0 : clamp((etatM.glisse - 0.25) / 0.6, 0, 1) * clamp(Math.abs(vf) / 8, 0, 1); }
  eng.maj(dt, etatM);
  siren.sg.gain.value = cops.length ? 0.025 : 0; siren.so.frequency.value = 700 + Math.sin(time * 4) * 250;
}

// ---------------- Google 3D (Photorealistic 3D Tiles) ----------------
// K swaps the procedural city for Google's photogrammetry of the real streets. Needs a Google Maps Platform key
// with the Map Tiles API enabled: ?gkey=... once in the URL (remembered on this browser) or window.GOOGLE_TILES_KEY
// in cle-google.js (gitignored). Physics still runs on the OSM footprints, which line up with the real buildings.
const GKEY = (() => { const u = new URLSearchParams(location.search).get('gkey'); try { if (u) localStorage.setItem('dow-gkey', u); return u || localStorage.getItem('dow-gkey') || window.GOOGLE_TILES_KEY || ''; } catch (e) { return u || window.GOOGLE_TILES_KEY || ''; } })();
const g3d = { on: false, tiles: null, anchor: null, y: 0, yT: 0, rayT: 0, ray: new THREE.Raycaster(), credit: '' };
const LATLON = (x, z) => [LAT0 - z / KZ, LON0 + x / KX];
async function toggleGoogle3D() {
  if (!GKEY) { toast('Google 3D : ajoute ta clé API (?gkey=... dans l\'adresse ou cle-google.js)'); return; }
  if (!g3d.tiles) {
    toast('Google 3D : chargement des tuiles…');
    try {
      const { TilesRenderer, GoogleCloudAuthPlugin } = await import('3d-tiles-renderer');
      const t = new TilesRenderer(); t.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: GKEY, autoRefreshToken: true }));
      t.setCamera(camera); t.setResolutionFromRenderer(camera, renderer); t.errorTarget = Q === QUALITY[0] ? 60 : 30;
      t.group.matrixAutoUpdate = false; scene.add(t.group); g3d.tiles = t;
      t.addEventListener('load-content', () => { g3d.loaded = true; });
      setTimeout(() => { if (!g3d.loaded) toast('Google 3D : rien ne charge, vérifie la clé et que la Map Tiles API est activée'); }, 10000);
    } catch (e) { console.error(e); toast('Google 3D : impossible de charger la bibliothèque'); return; }
  }
  g3d.on = !g3d.on; g3d.anchor = null;
  g3d.tiles.group.visible = g3d.on; ground.visible = !g3d.on; if (waterMat) scene.children.forEach(o => { if (o.material === waterMat) o.visible = !g3d.on; });
  for (const o of landmarkObjs) o.visible = !g3d.on;
  $('gcredit').style.display = g3d.on ? 'block' : 'none'; scene.fog.density = g3d.on ? Q.fog * 0.35 : Math.max(Q.fog, [0, 0.0042, 0.0024, 0][Math.max(1, Q.radius - rayonMoins)] || 0); // la brume cache le bord de ce qui est construit
  toast(g3d.on ? 'Google 3D activé (K pour revenir à la ville du jeu)' : 'Ville du jeu');
}
function updateGoogle3D(dt) {
  for (const ch of chunks.values()) ch.group.visible = !g3d.on;
  if (!g3d.on || !g3d.tiles) return;
  const t = g3d.tiles, gp = t.group;
  // East-North-Up frame re-anchored near the player: the game map is flat, the globe is not (170 km to Touba = 2 km of drop)
  if (!g3d.anchor || Math.hypot(player.x - g3d.anchor[0], player.z - g3d.anchor[1]) > 1500) {
    g3d.anchor = [player.x, player.z]; const [la, lo] = LATLON(player.x, player.z), enu = new THREE.Matrix4();
    t.ellipsoid.getEastNorthUpFrame(la * Math.PI / 180, lo * Math.PI / 180, enu);
    g3d.base = new THREE.Matrix4().makeTranslation(player.x, 0, player.z).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)).multiply(enu.invert());
    g3d.rayT = 0; g3d.yT = null;
  }
  // put the photogrammetry ground under the car: ray straight down through the tiles, eased so steps don't jolt
  g3d.rayT -= dt;
  if (g3d.rayT <= 0) { g3d.rayT = 0.4; g3d.ray.set(new THREE.Vector3(player.x, 800, player.z), new THREE.Vector3(0, -1, 0)); g3d.ray.far = 2000;
    const hit = g3d.ray.intersectObject(gp, true)[0]; if (hit) { const yT = g3d.y - hit.point.y; if (g3d.yT == null) g3d.y = yT; g3d.yT = yT; } }
  if (g3d.yT != null) g3d.y += (g3d.yT - g3d.y) * Math.min(1, dt * 2);
  gp.matrix.makeTranslation(0, g3d.y, 0).multiply(g3d.base); gp.matrixWorldNeedsUpdate = true; gp.updateMatrixWorld(true);
  camera.updateMatrixWorld(); t.setResolutionFromRenderer(camera, renderer); t.update();
  const cr = (t.getAttributions?.() || []).filter(a => a.type === 'string').map(a => a.value).join(' · ');
  if (cr !== g3d.credit) { g3d.credit = cr; $('gcredit').textContent = 'Google' + (cr ? ' · ' + cr : ''); }
}

// ---------------- Main loop ----------------
// mesure : combien de temps un bloc visible (a moins de 300 m devant) manque encore
function compterManques(dt) { const v = Math.hypot(player.vx, player.vz); if (v < 8) return; CHARGE.vus += dt; const ux = player.vx / v, uz = player.vz / v; let m = 300; for (let d = 0; d <= 300; d += 50) if (!chunks.has(ckey(cellOf(player.x + ux * d), cellOf(player.z + uz * d)))) { m = d; break; } if (m < 300) CHARGE.retard += dt; if (m < 200) CHARGE.proche = (CHARGE.proche || 0) + dt; CHARGE.mini = Math.min(CHARGE.mini, m / v); }
const clock = new THREE.Clock(); let chunkT = 0, maisonsT = 0, started = false;
// sharp when the GPU keeps up, softer when it does not (low quality only)
const APPLE = /Apple/.test(gpuName()); let ombresC = null, nT = 0, nN = 0, nettete = 0; // iPhone et iPad : entre 1 et 1,5 ; ailleurs entre 0,6 et 1,25
const NETTE = +new URLSearchParams(location.search).get('nette') || 0; // mesures : resolution figee
const MAXI = APPLE ? Math.min(devicePixelRatio, 2) : Math.min(2, devicePixelRatio * 1.5); let plafond = MAXI, monte = false, v2 = 0; // jusqu'a l'image pleine, et au-dela quand la machine suit
let densite = 1, finesse = 1; const NIVEAUX_FPS = [[1, 0, 1], [0.7, 0, 1], [0.45, 0, 1], [0.45, 1, 1], [0.3, 1, 0.8]]; // part de voitures et de passants, rayon en moins, finesse
const mesure = creerMesure({ nettete: () => qIdx === 0 ? nettete || renderer.getPixelRatio() : 1, appliquer(n) { [densite, rayonMoins, finesse] = NIVEAUX_FPS[n]; if (densite < 1 && !course) { const max = Math.round(Q.traffic * densite), loin = traffic.map(c => [Math.hypot(c.x - player.x, c.z - player.z), c]).filter(q => q[0] > 90 && !q[1].gare && !q[1].police).sort((a, b) => b[0] - a[0]); for (const [, c] of loin) { if (traffic.length <= max) break; removeCar(c); traffic.splice(traffic.indexOf(c), 1); } } chunkT = 0; nN = 0; nettete = Math.max(finesse, Math.min(nettete || 1, MAXI)); } });
function adapterNettete() {
  if (NETTE) { if (renderer.getPixelRatio() !== NETTE) renderer.setPixelRatio(NETTE); return; } const t = performance.now(); if (qIdx !== 0) return; if (enAttente || course && course.etat === 'intro') { nN = 0; return; } /* l'intro se joue toujours nette */ nettete ||= renderer.getPixelRatio(); if (renderer.getPixelRatio() !== nettete) { renderer.setPixelRatio(nettete); nN = 0; } if (!nN) { nT = t; nN = 1; return; } if (++nN < 45) return;
  const ms = (t - nT) / 44, v = ms > 30 ? nettete - 0.1 : ms < 18.2 && nettete + 0.1 <= plafond ? nettete + 0.1 : nettete; nN = 0; if (monte && ms > 21) { plafond = Math.max(1, nettete - 0.1); v2 = plafond; } monte = v > nettete; // une hausse qui ralentit est annulee et retenue
  const n = clamp(Math.round((v2 || v) * 10) / 10, finesse, MAXI); v2 = 0; if (n !== nettete) { nettete = n; renderer.setPixelRatio(n); }
}
function nettetePleine() { if (qIdx !== 0) return; const n = Math.max(1, MAXI); nettete ||= renderer.getPixelRatio(); nN = 0; if (renderer.getPixelRatio() !== n) renderer.setPixelRatio(n); } // garage et menus : une seule voiture, image nette
let fige = false;
function loop() {
  requestAnimationFrame(loop);
  let dt = Math.min(clock.getDelta(), 0.12); const dtP = majPoids(dt); if (course && course.ralenti > 0) { course.ralenti -= dt; dt *= 0.28; } else dt = dtP; time += dt;
  if (enAttente || enPause) { mesure.image(true); return; }
  if (auGarage()) { mesure.image(true); nettetePleine(); UREF.uRfC.value = 0; garage.maj(dt); garage.rendre(); return; }
  if (!started) { if (!fige) { fige = true; updateChunks(player.x, player.z); processQueue(30); updateCamera(1, 0); sky.position.copy(camera.position); relief.debut(camera, LUM); renderer.render(scene, camera); relief.fin(); } return; } fige = false; // la ville, immobile, derrière la fiche du chapitre
  if (pilote) piloter();
  let vf = 0; if (aPied) vf = marcherJoueur(dt); else for (let n = Math.ceil(dt / 0.034) || 1, i = 0; i < n; i++) vf = updatePlayer(dt / n); majAction();
  const vPlan = Math.hypot(player.vx, player.vz); chunkT -= dt; if (chunkT < 0) { chunkT = vPlan > 30 ? 0.25 : 0.5; updateChunks(player.x, player.z); relief.habiller(scene, sky); } if (KIT) KIT.maj(player.x, player.z);
  if ((maisonsT -= dt) < 0) { maisonsT = 0.25; majMaisons(player.x + player.vx * 0.5, player.z + player.vz * 0.5); }
  { const e = buildQueue.length ? buildQueue[0][2] : 99; processQueue(1, e < 1.2 ? 14 : e < 3 ? 10 : e < 6 ? 7 : 5); compterManques(dt); } // plus vite si on arrive bientot sur le bloc manquant
  enLigne.maj(dt); if (course) for (const a of enLigne.autres.values()) a.mesh.visible = a.etiq.visible = false;
  updateSmoke(dt); updateNitroFx(); if (!aPied) updateStory(dt); updateClock(dt); updateGares(); updateRadio(dt); updateDiscover(dt); updateRoute(dt); spawnTraffic(); updateTraffic(dt); updateCourse(dt); updatePeds(dt); if (heros) { if (aPied) { aPied.p.cache = true; armes?.maj(aPied.p, dt); heros.maj(aPied.p, dt, capPied); } else { armes?.ranger(); heros.cacher(); } } if (foule) { foule.maj(dt, (course ? 0.6 : 1) * densite); gensRue = foule.pret ? foule.surLaRoute() : []; if (aPied) gensRue.push(aPied.p); } updateAnimals(dt); updateCops(dt);
  updateTrafficLightVisuals(); updateCamera(dt, vf); if (phares) majPhares(dt, vf); updateGoogle3D(dt); updateHackUI(dt);
  drawMinimap(dt, vf); updateHUD(dt, vf); updateAudio(dt, vf);
  if (waterMat) waterMat.normalMap.offset.set(time * 0.01, time * 0.006); if (cote) { cote.maj(time); fauneMer.maj(dt, time, player); pirogues.maj(dt, time, player); eauVoitures.maj(dt); gouttes.maj(dt, night ? 0.5 : 1); }
  { const T = 8000 / 600 * 30, gx = Math.round(player.x / T) * T, gz = Math.round(player.z / T) * T; // whole texture tiles, so the sand never slides
    if (gx !== ground.position.x || gz !== ground.position.z) { ground.position.set(gx, 0, gz); groundOff.value.set(gx * 600 / 8000, -gz * 600 / 8000); } }
  sky.position.copy(camera.position);
  glowMat.opacity = night ? 0.62 : 0; glowMat.visible = !!night;
  grade.uniforms.t.value = time; windT.value = time; arbres.maj(time, player.x, player.z, Math.hypot(player.vx, player.vz));
  for (const pl of players) { const ph = pl.userData.ph; if (pl.userData.ball) { pl.position.x = Math.sin(time * .9 + ph) * 7; pl.position.z = Math.sin(time * .53 + ph) * 13; pl.position.y = 0.15 + Math.abs(Math.sin(time * 4 + ph)) * 0.6; } else { pl.position.x += Math.sin(time * .7 + ph) * 0.03; pl.position.z += Math.cos(time * .45 + ph * 2) * 0.05; pl.position.y = Math.abs(Math.sin(time * 9 + ph)) * 0.08; } }
  if (realisme) { etatR.player = aPied ? aPied.auto : player; etatR.time = time; etatR.night = night; etatR.autres = course ? course.adv : SANS_ADV; etatR.boost = false; realisme.maj(dt, etatR); }
  if (plage) plage.maj(dt, time, player, course ? course.adv : null);
  majPanache(dt); if (course && course.decor.userData.arche) course.decor.userData.arche.maj(dt);
  { soufflesU.length = 1; if (course) for (const a of course.adv) { a.vx = Math.sin(a.h) * a.v; a.vz = Math.cos(a.h) * a.v; soufflesU.push(a); } usure.ombreMat.visible = !night; nuitStade(night); usure.jour.value = night ? 0.03 : 1; stationsSN.nuitStation.value = night ? 1 : 0; if (bronzeMat) bronzeMat.emissiveIntensity = night ? 0.09 : 0; if (faisceau) faisceau.visible = !!night; usure.nuit.value = nuitVitrine.value = night ? 1 : 0; usure.maj(dt, time, player, bordRue, soufflesU); }
  majSons(dt); if (course && decorBord) decorBord.maj(dt, player, time);
  if (!Q.shadow) (ombresC ||= creerOmbres({ THREE, scene })).maj(player, [course && course.adv, traffic, cops], player.x, player.z, night ? 0.75 : 1);
  adapterNettete(); mesure.image(false);
  { const l = []; if (course) for (const a of course.adv) if (a.nf > 0.03 && a.mesh.visible && !nitroGrand.some(n => n.a === a)) l.push({ x: a.x, y: a.y, z: a.z, h: a.h + a.oh, f: a.nf, model: a.mesh.userData.model, cfg: a.mesh.userData.cfg, teinte: a.teinte }); nitroAutres.maj(time, l); majNitroGrand(dt); }
  nitroFx.maj(dt, { temps: time, joueur: player, actif: boosting && !skyCam, vitesse: Math.hypot(player.vx, player.vz) });
  { if ((tMer -= dt) < 0) { tMer = 1; merPres = [0, 1, 2, 3, 4, 5].some(i => isWater(player.x + Math.cos(i) * 130, player.z + Math.sin(i) * 130)); } oiseaux.maj(time, player, night, merPres, modeActuel().orage ? 0.35 : 0.85); }
  if ((tKlax -= dt) < 0) { tKlax = rand(5, 15); if (actx && !etatM.muet && !(course && course.etat === 'fini')) { const f = rand(330, 520), v = rand(0.008, 0.024); for (let i = 0, n = pick([1, 2, 2, 3]); i < n; i++) setTimeout(() => { beep(f, 0.11, v); beep(f * 1.26, 0.11, v * 0.7); }, i * 190); } } // les klaxons de Dakar, au loin
  climat.maj(dt, { mode: skyCam ? {} : modeActuel(), temps: time, audio: actx, muet: etatM.muet });
  pluie.maj(dt, { actif: !!modeActuel().pluie && !skyCam, temps: time, sol: player.y || 0, audio: actx, muet: etatM.muet });
  vitesse.maj(dt, { temps: time, vitesse: Math.hypot(player.vx, player.vz), nitro: boosting, sol: player.y || 0, actif: !skyCam && !(course && (course.ralenti > 0 || course.etat === 'intro')), voiture: player.cfg && { x: player.x, y: player.y || 0, z: player.z, h: player.h, w: player.cfg.w, len: player.cfg.len, haut: 0.78, toit: player.mesh.userData.size?.y } });
  futur?.maj(Math.min(dt, 0.05), camera.position.x, camera.position.z); reflets.maj(night, !!futur); if (!g3d.on) relief.debut(camera, LUM);
  if (OMBRE_FIXE) ombreFixe(); if (qIdx === 0 && glitchT <= 0) renderer.render(scene, camera); else composer.render();
  { const im = reflets.copier(); vitesse.flou(im); air.dessiner(im, { nuit: night, nitro: nitroFx.force(), coup: nitroFx.impact(), autres: nitroGrand, joueur: player, temps: time, dt, actif: !skyCam }); } if (scFeu && nitroFx.force() > 0.02 && glitchT <= 0) { const a = renderer.autoClear; renderer.autoClear = false; renderer.render(scFeu, camera); renderer.autoClear = a; } relief.fin();
}

// ---------------- Horloge du jeu & heures de pointe ----------------
let gameMin = 7 * 60 + 30; // starts 7:30 — 1 real second = 1 game minute
const rushHour = () => { if (course) return false; const h = (gameMin / 60) % 24; return (h >= 7 && h < 9.5) || (h >= 17 && h < 20); };
function updateClock(dt) {
  gameMin += dt; const h = Math.floor(gameMin / 60) % 24, m = Math.floor(gameMin % 60);
  tableau.heure(h * 60 + m, rushHour());
}

// ---------------- Gares routières ----------------
const GARES = [
  { name: 'Gare Petersen', ll: [14.6697, -17.4378] },
  { name: 'Gare de Colobane', ll: [14.6875, -17.4460] },
  { name: 'Gare des Baux Maraîchers', ll: [14.7469, -17.4155] },
  { name: 'Gare routière de Diourbel', ll: [14.6575, -16.2290] },
  { name: 'Gare routière de Touba', ll: [14.8560, -15.8820] },
].map(g => { const [x, z] = ll(...g.ll); const nr = nearestRoad(x, z, 3, r => r.t <= 6); return { ...g, x: nr ? nr.x : x, z: nr ? nr.z : z, h: nr ? nr.h : 0, built: false }; });
places.push(...GARES.map(g => ({ name: g.name, type: 'town', x: g.x, z: g.z }))); cityPlaces.push(...GARES.map(g => ({ name: g.name, type: 'town', x: g.x, z: g.z })));
function updateGares() { // dress the station with parked buses/minibuses and a canopy when the player gets close
  for (const g of GARES) {
    const near = Math.hypot(g.x - player.x, g.z - player.z) < 700;
    if (near && !g.built) {
      g.group = new THREE.Group(); g.group.position.set(g.x, 0, g.z); g.group.rotation.y = g.h; scene.add(g.group);
      const names = ['ndiaga', 'carrapide', 'carrapide2', 'ndiaga', 'bustata', 'clando', 'taxisn', 'ndiaga'];
      names.forEach((n, i) => { if (!MODELS[n]) return; const m = MODELS[n].clone(); m.position.set((i % 2 ? 1 : -1) * (14 + (i % 3) * 3.5), 0, (Math.floor(i / 2) - 2) * 9); m.rotation.y = Math.PI / 2 * (i % 2 ? 1 : -1); g.group.add(m); });
      const roof = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 40), new THREE.MeshStandardMaterial({ color: 0x9aa3a8, metalness: 0.5, roughness: 0.5 })); roof.position.set(-24, 4.2, 0); g.group.add(roof);
      for (let k = -2; k <= 2; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 4.2, 6), poleMat); p.position.set(-24, 2.1, k * 9); g.group.add(p); }
      for (let k = 0; k < 6; k++) { const pn = pick(['fruitcart', 'cafe', 'kiosque_om']); if (PROPS[pn]) { const pr = PROPS[pn].clone(); pr.position.set(-30 + rand(-2, 2), 0, -18 + k * 7); pr.rotation.y = Math.PI / 2; g.group.add(pr); } }
      g.built = true;
    } else if (!near && g.built) { scene.remove(g.group); g.built = false; }
  }
}

// ---------------- Radio ----------------
// Original procedural music (sabar-style drums + bass + balafon-like melody) and spoken news flashes.
const STATIONS = ['Radio coupée', 'Sabar FM — rythmes de Dakar', 'Dakar Info — flashs trafic'];
let station = 0, beatT = 0, step = 0, newsT = 5;
const NEWS = [
  "Flash trafic : ça bouchonne sur la VDN et à la sortie de Colobane. Prudence.",
  "Le Magal de Touba approche, des milliers de pèlerins sont attendus. Les cars partent des Baux Maraîchers.",
  "Météo : grand soleil sur Dakar, 31 degrés, un peu d'harmattan en fin de journée.",
  "Autoroute à péage : circulation fluide entre Dakar et Diamniadio.",
  "Les chauffeurs de cars rapides rappellent : pas de surcharge, la sécurité d'abord.",
  "Lutte : grand combat ce week-end à l'Arène nationale de Pikine.",
  "Corniche Ouest : attention aux contrôles de police ce soir.",
];
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; // pentatonic
function drum(t, freq, decay, vol, noise = false) {
  if (noise) { const b = actx.createBuffer(1, actx.sampleRate * decay, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); const src = actx.createBufferSource(), g = actx.createGain(), fl = actx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = freq; src.buffer = b; g.gain.value = vol; src.connect(fl); fl.connect(g); g.connect(actx.destination); src.start(t); return; }
  const o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(freq * 1.6, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + decay);
}
function note(t, semi, dur, vol, type = 'triangle', base = 392) {
  const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = base * Math.pow(2, semi / 12);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur);
}
const sabar = '1.1.1..11.1.1.1.', tama = '..1...1..1.11...', bassP = [0, -1, -1, 3, -1, -1, 4, -1, 0, -1, -1, 3, -1, 2, -1, -1];
let melody = Array.from({ length: 16 }, () => Math.random() < 0.45 ? pick(SCALE) : -1);
function updateRadio(dt) {
  if (!actx || !started) return;
  if (station === 1) {
    beatT -= dt;
    while (beatT <= 0) {
      const t = actx.currentTime + 0.05, i = step % 16;
      if (sabar[i] === '1') drum(t, i % 4 === 0 ? 90 : 160, 0.18, 0.12);
      if (tama[i] === '1') drum(t, 1800, 0.08, 0.08, true);
      if (i % 2 === 0) drum(t, 6000, 0.03, 0.025, true);
      if (bassP[i] >= 0) note(t, bassP[i], 0.22, 0.07, 'sine', 98);
      if (melody[i] >= 0) note(t, melody[i], 0.25, 0.05, 'triangle', 392);
      step++; if (step % 64 === 0) melody = Array.from({ length: 16 }, () => Math.random() < 0.45 ? pick(SCALE) : -1);
      beatT += 60 / 118 / 4;
    }
  } else if (station === 2) {
    newsT -= dt;
    if (newsT <= 0 && 'speechSynthesis' in window) {
      newsT = 35; const txt = rushHour() ? 'Heure de pointe : ' + NEWS[0] : pick(NEWS);
      const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = 1.05; u.volume = 0.8; speechSynthesis.speak(u);
      subtitle('Dakar Info :', txt, 7);
    }
  }
}
// real Senegalese stations streamed live, listed by the community radio-browser.info directory (only working https streams)
const LIVE = [], liveAudio = new Audio(); liveAudio.volume = 0.7;
fetch('https://de2.api.radio-browser.info/json/stations/bycountrycodeexact/SN?hidebroken=true&order=clickcount&reverse=true&limit=40')
  .then(r => r.json()).then(list => {
    const seen = new Set();
    for (const st of list) { const url = st.url_resolved || st.url, name = (st.name || '').trim(); if (!url.startsWith('https://') || !name || seen.has(name.toLowerCase()) || LIVE.length >= 12) continue; seen.add(name.toLowerCase()); LIVE.push({ name, url }); STATIONS.push('📡 ' + name + ' (en direct)'); }
  }).catch(() => {});
function nextStation() {
  station = (station + 1) % STATIONS.length; initAudio(); if ('speechSynthesis' in window) speechSynthesis.cancel(); newsT = 1;
  liveAudio.pause(); const live = LIVE[station - 3];
  if (live) { liveAudio.src = live.url; liveAudio.play().catch(() => { toast('Radio : ' + live.name + ' : flux indisponible'); }); }
  else liveAudio.removeAttribute('src');
  toast('Radio : ' + STATIONS[station]);
}

// ---------------- Découverte du Sénégal ----------------
// Real places: drive near one to unlock a short culture card + a Wolof word.
const POIS = [
  { n: "Place de l'Indépendance", ll: [14.6683, -17.4318], t: "Le cœur du Plateau, centre administratif de Dakar. Le Sénégal est devenu indépendant le 4 avril 1960 ; c'est la fête nationale.", w: ["Dalal ak jàmm", "Bienvenue (en paix)"] },
  { n: "Palais présidentiel", ll: [14.6640, -17.4370], t: "Résidence du président de la République, face à l'océan. Sa garde rouge, à cheval ou à pied, est célèbre.", w: ["Njiit", "Chef, dirigeant"] },
  { n: "Marché Kermel", ll: [14.6683, -17.4290], t: "Marché couvert à l'architecture coloniale : fruits, poissons, fleurs et artisanat.", w: ["Ñaata la ?", "C'est combien ?"] },
  { n: "Marché Sandaga", ll: [14.6730, -17.4380], t: "Le grand marché populaire du centre-ville : tissus, électronique, tout s'y vend. Le marchandage fait partie de la culture.", w: ["Wàññi ko tuuti", "Baisse un peu le prix"] },
  { n: "Grande Mosquée de Dakar", ll: [14.6782, -17.4425], t: "Inaugurée en 1964, avec un minaret de 67 m. Plus de 90 % des Sénégalais sont musulmans, souvent membres d'une confrérie soufie.", w: ["Jërëjëf", "Merci"] },
  { n: "Musée des Civilisations noires", ll: [14.6812, -17.4400], t: "Ouvert en 2018, il célèbre l'histoire et les arts de l'Afrique et de sa diaspora. Son bâtiment rond s'inspire des cases traditionnelles.", w: ["Cosaan", "Les origines, la tradition"] },
  { n: "Université Cheikh Anta Diop", ll: [14.6905, -17.4620], t: "La plus grande université du pays, nommée d'après l'historien Cheikh Anta Diop, grand penseur de l'histoire africaine.", w: ["Jàng", "Étudier, apprendre"] },
  { n: "Plage de Soumbédioune", ll: [14.6790, -17.4605], t: "Le soir, les pirogues colorées des pêcheurs rentrent ici. Le poisson est la base du plat national, le thiéboudienne.", w: ["Ceebu jën", "Riz au poisson, le plat national"] },
  { n: "Monument de la Renaissance africaine", ll: [14.7221, -17.4950], t: "Statue de bronze de 52 m sur une colline des Mamelles, inaugurée en 2010 : plus haute que la statue de la Liberté.", w: ["Kanam", "L'avenir, devant"] },
  { n: "Phare des Mamelles", ll: [14.7253, -17.5019], t: "Construit en 1864 sur l'une des deux collines des Mamelles, il domine la presqu'île du Cap-Vert.", w: ["Leer", "La lumière"] },
  { n: "Pointe des Almadies", ll: [14.7440, -17.5290], t: "Le point le plus à l'ouest de toute l'Afrique continentale. Spot de surf et restaurants de fruits de mer.", w: ["Géej", "La mer"] },
  { n: "Embarcadère pour Gorée", ll: [14.6740, -17.4250], t: "La chaloupe part d'ici vers l'île de Gorée, classée au patrimoine mondial, lieu de mémoire de la traite négrière.", w: ["Fàttaliku", "Se souvenir"] },
  { n: "Stade Léopold Sédar Senghor", ll: [14.7470, -17.4520], t: "Nommé d'après le premier président, poète de la Négritude. Le football est une passion : les Lions ont gagné la CAN 2021.", w: ["Gaynde yi", "Les Lions"] },
  { n: "Lac Rose (Retba)", ll: [14.8380, -17.2340], t: "Un lac si salé qu'il devient rose sous le soleil, grâce à une micro-algue. Les récolteurs de sel y travaillent à la main.", w: ["Xorom", "Le sel"] },
  { n: "Vieille ville de Rufisque", ll: [14.7160, -17.2730], t: "Ancien port de l'arachide, l'une des quatre communes historiques du Sénégal colonial, avec ses maisons à balcons.", w: ["Gerte", "L'arachide"] },
  { n: "Diourbel", ll: [14.6555, -16.2316], t: "Capitale du Baol, au cœur du bassin arachidier. Cheikh Ahmadou Bamba, fondateur du mouridisme, y a vécu en résidence surveillée.", w: ["Baol-baol", "Habitant du Baol, commerçant débrouillard"] },
  { n: "Grande Mosquée de Touba", ll: [14.8611, -15.8757], t: "Ville sainte des mourides. Son minaret Lamp Fall mesure 87 m. Chaque année, le Magal y rassemble des millions de pèlerins.", w: ["Màggal", "Le grand pèlerinage"] },
].map(p => { const [x, z] = ll(...p.ll); return { ...p, x, z }; });
const found = new Set((() => { try { return JSON.parse(localStorage.getItem('dow-found')) || []; } catch (e) { return []; } })());
let poiT = 0;
function updateDiscover(dt) {
  poiT -= dt; if (poiT > 0) return; poiT = 0.5;
  if (course) { // en course : le nom du lieu seulement, la grande carte cacherait la route et le monument
    if (course.etat !== 'course') return; const s = course.lieux ||= new Set(); for (const p of POIS) if (!s.has(p.n) && Math.hypot(p.x - player.x, p.z - player.z) < 260) { s.add(p.n); toast(p.n); break; }
    return;
  }
  for (const p of POIS) {
    if (found.has(p.n) || Math.hypot(p.x - player.x, p.z - player.z) > 260) continue;
    found.add(p.n); try { localStorage.setItem('dow-found', JSON.stringify([...found])); } catch (e) { }
    if (typeof story !== 'undefined') { story.money += 1000; saveStory(); }
    if (TACTILE) { toast(`${p.n}, +1 000 FCFA`); beep(880, 0.15, 0.05); break; } // au doigt : le nom et le gain, la fiche passerait sous les boutons
    const el = $('poicard');
    el.innerHTML = `<small>Découverte ${found.size} sur ${POIS.length}, +1 000 FCFA</small><h3>${p.n}</h3><p>${p.t}</p><div class="w">En wolof, <b>${p.w[0]}</b> : ${p.w[1]}</div>`;
    el.style.opacity = 1; el.style.transform = 'translateX(0)'; beep(880, 0.15, 0.05); setTimeout(() => beep(1320, 0.2, 0.05), 150);
    clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = 0; el.style.transform = 'translateX(30px)'; }, 11000);
    break;
  }
}
function drawPois(ctx, toScreen, r) { for (const p of POIS) { const [x, y] = toScreen(p.x, p.z); ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, 7); ctx.fillStyle = found.has(p.n) ? '#F4F2EC' : '#FFC629'; ctx.fill(); ctx.lineWidth = r * 0.3; ctx.strokeStyle = '#10212B'; ctx.stroke(); } }

// ---------------- Mode histoire : chauffeur à Dakar ----------------
const CHAPTERS = [
  { title: 'Chapitre 1 : le clando', car: 'clando', goal: 5, kind: 'city', minD: 700, maxD: 3200, perKm: 400,
    text: "Tu t'appelles Modou. Tu arrives de Diourbel avec un rêve : avoir ta propre affaire de transport. Ton cousin Pape te prête son vieux clando. Fais 5 courses dans Dakar pour gagner ta place." },
  { title: 'Chapitre 2 : le car rapide', car: 'carrapide', goal: 3, kind: 'line', stops: 3, minD: 600, maxD: 2000, perKm: 250,
    text: "Le patron de la ligne Colobane–Petersen t'a remarqué. Prends le car rapide : ton apprenti appelle les clients, tu les charges à chaque arrêt et tu les déposes. Surtout, ne cabosse pas le car !" },
  { title: 'Chapitre 3 : la route des régions', car: 'ndiaga', goal: 1, kind: 'region', dest: 2, perKm: 60,
    text: "Tu montes en grade : un Ndiaga Ndiaye pour la ligne Dakar–Diourbel. Prends tes passagers et emmène-les au pays. Sur la route, appuie sur J pour avancer le voyage." },
  { title: 'Chapitre 4 : le Magal de Touba', car: 'bustata', goal: 1, kind: 'region', dest: 3, perKm: 70,
    text: "C'est le Magal ! Des milliers de pèlerins partent pour Touba. On te confie un bus Tata plein. Arrive à Touba sans accident, inch'Allah." },
  { title: 'Patron du transport', car: null, goal: 1e9, kind: 'city', minD: 800, maxD: 6000, perKm: 450,
    text: "Tu as réussi : tu as ta propre compagnie de transport. Roule où tu veux, fais des courses quand tu veux (T pour être en service ou non) et profite de Dakar." },
];
const DLG = {
  pickup: ["Salamaleikoum chauffeur ! Je vais à {d}.", "Asalaa maalekum. {d}, bu la neexee.", "Chauffeur, {d} c'est combien ? … Bon, waaw, on y va.", "Na nga def ? Yobbu ma ci {d}, gaawal !", "Bonjour tonton, {d} s'il te plaît, je suis en retard."],
  ride: ["Ndank ndank chauffeur, doucement !", "Ce bouchon de Dakar, dafa metti…", "Monte la radio, c'est Youssou Ndour !", "Tu connais la route ? Prends à droite après le rond-point.", "Il fait chaud hein… Dakar dafa tàng tey.", "Mon cousin aussi fait le clando, à Pikine."],
  crash: ["Waaw ! Tu veux nous tuer ?", "Chauffeur, dama tiit ! Fais attention !", "Astaghfirullah… doucement !"],
  fast: ["Eh ! Tu conduis comme un pilote du Dakar !", "Gaaw nga ! Mais ne nous tue pas."],
  arrive: ["Jërëjëf ! Voilà ton argent.", "Merci chauffeur, Yàlla na la Yàlla barkeel.", "Ba beneen yoon ! À la prochaine."],
  apprenti: ["Colobane ! Colobane ! Petersen !", "Yoff, Ngor, Ouakam ! Am na palaas !", "Pikine ! Thiaroye ! Rufisque !", "Gare Petersen ! Sandaga ! Kaay, kaay !"],
  police: ["Chauffeur, la police ! Je descends ici moi !"],
};
const fill = (t, d) => t.replace('{d}', d);
const story = (() => { try { return JSON.parse(localStorage.getItem('dow-story')) || null; } catch (e) { return null; } })() || { ch: 0, done: 0, money: 50000, rides: 0 };
if (!story.bienvenue) { story.bienvenue = 1; if (story.money < 50000) story.money += 50000; } // de quoi acheter une premiere voiture
const saveStory = () => { try { localStorage.setItem('dow-story', JSON.stringify(story)); } catch (e) { } };
let mission = null, onDuty = true, subT = 0, rideTalkT = 0;
const boutique = creerBoutique({ cfg: CAR_CFG, argent: () => story.money, payer: n => { story.money -= n; saveStory(); } });
const fmt = n => Math.round(n).toLocaleString('fr-FR') + ' FCFA';
function subtitle(who, txt, dur = 4.5) { if (TACTILE && toastT > 0) { toastT = 0; $('toast').style.opacity = 0; } const el = $('subs'); el.innerHTML = `<b>${who}</b> ${txt}`; el.style.opacity = 1; document.body.classList.add('parle'); subT = dur; }
function chapterCard() {
  const c = CHAPTERS[Math.min(story.ch, CHAPTERS.length - 1)];
  $('storycard').innerHTML = `<div><h2>${c.title}</h2><p>${c.text}</p><p class="m">Argent : ${fmt(story.money)}</p><button id="storygo">Commencer</button></div>`;
  $('storycard').style.display = 'flex'; started = false;
  $('storygo').onclick = () => { $('storycard').style.display = 'none'; started = true; if (c.car) setPlayerCar(c.car); mission = null; };
}
// mission marker: glowing yellow column like in GTA
const markerMat = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
const marker = new THREE.Group(); marker.add(new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 40, 24, 1, true).translate(0, 20, 0), markerMat));
const ring = new THREE.Mesh(new THREE.RingGeometry(4.2, 5, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.5; marker.add(ring);
marker.visible = false; scene.add(marker);
function roadSpot(minD, maxD, fromX = player.x, fromZ = player.z) {
  for (let t = 0; t < 40; t++) {
    let x, z, name = null;
    const cand = quartPlaces.filter(p => { const d = Math.hypot(p.x - fromX, p.z - fromZ); return d > minD && d < maxD; });
    if (cand.length && Math.random() < 0.8) { const p = pick(cand); x = p.x + rand(-150, 150); z = p.z + rand(-150, 150); name = p.name; }
    else { const a = rand(0, 6.28), d = rand(minD, maxD); x = fromX + Math.sin(a) * d; z = fromZ + Math.cos(a) * d; }
    const nr = nearestRoad(x, z, 2, r => r.t >= 2 && r.t <= 7); if (!nr || isWater(nr.x, nr.z)) continue;
    if (!name) { let best = 1e9; for (const p of quartPlaces) { const d = Math.hypot(p.x - nr.x, p.z - nr.z); if (d < best) { best = d; name = p.name; } } }
    return { x: nr.x, z: nr.z, name: name || 'le quartier' };
  }
  return null;
}
function setTarget(p) { waypoint = [p.x, p.z]; routeT = 0; marker.position.set(p.x, 0, p.z); marker.visible = true; }
function newMission() {
  const c = CHAPTERS[Math.min(story.ch, CHAPTERS.length - 1)];
  if (c.kind === 'region') {
    const gare = GARES[2]; const src = { x: gare.x, z: gare.z, name: gare.name }; const dst = CITIES[c.dest];
    const dn = nearestRoad(dst.p[0], dst.p[1], 3, r => r.t <= 6) || { x: dst.p[0], z: dst.p[1] };
    mission = { kind: 'region', stage: 'pickup', pick: src, drop: { x: dn.x, z: dn.z, name: dst.name }, pax: c.car === 'bustata' ? 45 : 18 };
  } else if (c.kind === 'line') {
    const stops = []; let fx = player.x, fz = player.z;
    const g0 = pick(GARES.slice(0, 2)); stops.push({ x: g0.x, z: g0.z, name: g0.name }); fx = g0.x; fz = g0.z;
    for (let i = 1; i <= c.stops; i++) { const s = roadSpot(c.minD, c.maxD, fx, fz); if (!s) return; stops.push(s); fx = s.x; fz = s.z; }
    mission = { kind: 'line', stage: 'pickup', stops, idx: 0, pax: 0, pick: stops[0] };
  } else {
    const src = roadSpot(200, 900); if (!src) return; const dst = roadSpot(c.minD, c.maxD, src.x, src.z); if (!dst) return;
    mission = { kind: 'city', stage: 'pickup', pick: src, drop: dst };
  }
  mission.hp0 = mission.lastHp = player.hp; setTarget(mission.pick);
}
function pay(base) {
  const dmg = Math.max(0, mission.hp0 - player.hp), late = Math.max(0, (time - mission.t0) - mission.t1);
  const tip = Math.max(0, Math.round((base * 0.3 - dmg * 40 - late * 15) / 25) * 25);
  story.money += base + tip; story.rides++; saveStory(); mission.hp0 = player.hp;
  showBig(`+ ${fmt(base + tip)}<small>Course ${fmt(base)}, pourboire ${fmt(tip)}${dmg > 10 ? ' (dégâts pendant la course)' : ''}</small>`); setTimeout(() => showBig(''), 2800);
}
function completeGoal() {
  story.done++; saveStory();
  const c = CHAPTERS[story.ch];
  if (story.done >= c.goal && story.ch < CHAPTERS.length - 1) { story.ch++; story.done = 0; saveStory(); setTimeout(chapterCard, 3000); }
}
function startLeg() { // car rapide: drive to the next stop
  mission.idx++; mission.drop = mission.stops[mission.idx]; mission.stage = 'carry';
  mission.t0 = time; mission.t1 = Math.hypot(mission.drop.x - player.x, mission.drop.z - player.z) / 9 + 20; setTarget(mission.drop);
}
function updateStory(dt) {
  if (subT > 0) { subT -= dt; if (subT <= 0) { $('subs').style.opacity = 0; document.body.classList.remove('parle'); } }
  const c = CHAPTERS[Math.min(story.ch, CHAPTERS.length - 1)];
  tableau.argent(story.money); if (course) return; if (missions.maj(dt, busted ? (player.hp <= 0 ? 'Voiture détruite' : 'La police t’a eu') : '')) { ring.material.opacity = 0.6 + Math.sin(time * 5) * 0.3; return; } if (missions.ratee) return;
  const sp = Math.hypot(player.vx, player.vz);
  if (!mission) { marker.visible = false; tableau.mission({ titre: c.title, but: onDuty ? 'Recherche d\'un client' : 'Hors service', aide: onDuty ? '' : 'Touche T pour reprendre' }); if (onDuty && !busted) newMission(); return; }
  ring.material.opacity = 0.6 + Math.sin(time * 5) * 0.3;
  const tgt = mission.stage === 'pickup' ? mission.pick : mission.drop;
  const d = Math.hypot(tgt.x - player.x, tgt.z - player.z);
  const prog = c.goal < 1e8 ? `${story.done} sur ${c.goal}` : '';
  if (mission.stage === 'carry' && wanted > 0) { subtitle('Passager :', pick(DLG.police)); toast('Course perdue : la police te poursuit'); mission = null; waypoint = null; return; }
  if (mission.stage === 'pickup') {
    tableau.mission({ titre: c.title, avance: prog, court: d < 60 ? 'Arrête-toi dans le cercle jaune' : `${mission.kind === 'city' ? 'Client' : 'Passagers'} à ${tgt.name}`, but: `Va chercher ${mission.kind === 'city' ? 'ton client' : 'les passagers'} à ${tgt.name}`, metres: d, aide: 'Arrête-toi dans le cercle jaune' });
    if (d < 14 && sp < 3) {
      if (mission.kind === 'line') { mission.pax = 6 + (Math.random() * 8 | 0); subtitle('Apprenti :', pick(DLG.apprenti)); startLeg(); }
      else {
        mission.stage = 'carry'; mission.t0 = time; mission.hp0 = player.hp;
        mission.dist = Math.hypot(mission.drop.x - tgt.x, mission.drop.z - tgt.z); mission.t1 = mission.dist / 10 + 30;
        subtitle(mission.kind === 'region' ? 'Coxeur :' : 'Client :', mission.kind === 'region' ? `${mission.pax} passagers pour ${mission.drop.name} ! On part, bismillah !` : fill(pick(DLG.pickup), mission.drop.name));
        setTarget(mission.drop); rideTalkT = rand(12, 20);
      }
    }
    return;
  }
  const left = mission.t1 - (time - mission.t0);
  tableau.mission({ titre: c.title, avance: prog, court: `Dépose à ${tgt.name}`, but: `Dépose ${mission.kind === 'city' ? 'ton client' : `${mission.pax} passagers`} à ${tgt.name}`, metres: d, reste: left, aide: mission.kind === 'region' && d > 8000 ? 'Touche J pour avancer le voyage' : '' });
  rideTalkT -= dt; if (rideTalkT < 0) { rideTalkT = rand(15, 28); subtitle('Passager :', pick(sp > 30 ? DLG.fast : DLG.ride)); }
  if (player.hp < mission.lastHp - 5) subtitle('Passager :', pick(DLG.crash)); mission.lastHp = player.hp;
  if (d < 16 && sp < 3) {
    if (mission.kind === 'line') {
      const prev = mission.stops[mission.idx - 1], km = Math.hypot(mission.drop.x - prev.x, mission.drop.z - prev.z) / 1000;
      const out = Math.min(mission.pax, 3 + (Math.random() * 5 | 0)); mission.pax -= out;
      pay(Math.round(Math.max(150, km * c.perKm) * out / 25) * 25);
      if (mission.idx >= mission.stops.length - 1) { subtitle('Apprenti :', 'Terminus ! Tout le monde descend.'); mission = null; waypoint = null; completeGoal(); }
      else { mission.pax += 3 + (Math.random() * 5 | 0); subtitle('Apprenti :', `${out} clients descendent… ${pick(DLG.apprenti)}`); startLeg(); }
    } else {
      const km = mission.dist / 1000, base = Math.max(500, km * c.perKm) * (mission.kind === 'region' ? mission.pax : 1);
      subtitle('Client :', pick(DLG.arrive)); pay(Math.round(base / 50) * 50);
      mission = null; waypoint = null; completeGoal();
    }
  }
}
const missions = creerMissions({ joueur: () => player, aPied: () => !!aPied, voiture: () => player.mesh?.uuid, recherche: () => wanted, police: n => addWanted(n, 'La police te cherche'), dire: (q, t) => subtitle(q + ' :', t, 6),
  lieu: (la, lo) => { const [x, z] = ll(la, lo), q = nearestRoad(x, z, 3, r => r.t >= 1 && r.t <= 7 && !r.tun && !r.y); return q ? { x: q.x, z: q.z } : { x, z }; }, distance: (x, z) => findRoute(player.x, player.z, x, z)?.len ?? Math.hypot(x - player.x, z - player.z) * 1.35,
  repere: p => { if (p) setTarget(p); else { waypoint = null; marker.visible = false; } }, afficher: o => tableau.mission({ but: o.court, ...o, court: o.reste != null ? `${o.court}, ${Math.max(0, Math.ceil(o.reste))} s` : o.court }),
  gagner(n, nom) { story.money += n; saveStory(); showBig(`Mission réussie<small>${nom} : + ${fmt(n)}</small>`); setTimeout(() => { if (!busted && !missions.ratee) showBig(''); }, 3200); beep(880, 0.15, 0.05); setTimeout(() => beep(1320, 0.2, 0.05), 150); },
  partir: (la, lo, nom) => { const c = courseUI?.menuOuvert() && accueil?.choisie(); if (course) finCourse(); courseUI?.fermerMenu(); onDuty = false; allerRouler({ la, lo, nom, voiture: c?.voiture ?? player.model, teinte: c?.teinte ?? null }); if (player.hp < 100 && MODELS[player.model]) setPlayerCar(player.model); player.hp = 100; } });
function skipTravel() { // fast-forward a long regional trip
  if (!mission || mission.kind !== 'region' || mission.stage !== 'carry') return toast('Voyage rapide : seulement pendant une course vers les régions');
  const tgt = mission.drop; if (Math.hypot(tgt.x - player.x, tgt.z - player.z) < 8000) return toast('Tu es presque arrivé, continue !');
  const nr = nearestRoad(tgt.x - 2500, tgt.z, 4, r => r.t <= 3) || nearestRoad(tgt.x, tgt.z, 4);
  showBig('En route<small>Quelques heures de route plus tard</small>'); setTimeout(() => showBig(''), 2200);
  const keep = mission; spawnAt(nr.x, nr.z); mission = keep; mission.t0 = time; mission.t1 = 240; setTarget(mission.drop);
}

const url0 = new URLSearchParams(location.search);
// ---------------- Mode course (touche X) ----------------
// Circuits traces sur les vraies rues (tools/circuits.mjs -> circuits.js). Rues fermees : ni police, ni missions, moitie
// moins de trafic. Une porte tous les 600 m empeche de couper par un autre quartier.
const PAS = 4, PORTE = 150; // un point de trace tous les 4 m, une porte tous les 150 points
const PILOTES = ['Modou', 'Awa', 'Ibou', 'Fatou', 'Cheikh', 'Ndeye', 'Pape', 'Aminata', 'Ousmane', 'Khady'];
const MODERNES = ['ferrari', 'g_koenig','g_centenario','g_svj','g_goblin','g_r8','g_corvette','g_mustang', 'etron', 's_g','audis4','taxisn', 'carrapide_mini', 'carrapide', 'ndiaga', 'clando'];
const VOITURES_COURSE = [...MODERNES.map(n => [n, 'route']), ...RALLYE.map(b => [b.id, b.classe]), ...BOLIDES.map(b => [b.id, 'desert'])];
const PLATEAU_COURSE = { desert: ['r_fauve', 'b_carrapide', 'r_rat', 'b_taxi', 'r_belier', 'b_ndiaga', 'b_405'], route: ['g_koenig','g_centenario','g_svj','g_goblin','g_r8','g_corvette','g_mustang', 'ferrari', 'etron'], rallye: ['x006', 'r_pick', 'x025', 'r_camion', 'x040', 'r_proto2', 'x011', 'x051', 'x039', 'r_pick2', 'r_proto', 'r_camion2'] };
const NIVEAUX = { facile: 0.84, normal: 1, difficile: 1.13 };
let phares = null, garage = null, teinteJoueur = null; const feuxL = [];
let panache = null; const cSoleil = new THREE.Color(), cCiel = new THREE.Color(); const DEPART_PLAGE = [-1420, -10463];
// nids-de-poule et flaques : secousse a l'entree, gerbe d'eau et leger frein dans l'eau
let bruitEau = 0;
function secouer(a, dt, joueur) {
  const s = Math.sin(a.h), c = Math.cos(a.h), v = joueur ? Math.hypot(a.vx, a.vz) : a.v, w = ((a.cfg || a.mesh?.userData.cfg)?.w || 1.8) * 0.42; let p = 0, eau = 0, cote = 0;
  if (surfaceY(a.x, a.z, a.y || 0) != null && surfHit) for (const [l, t] of [[1.3, w], [1.3, -w]]) { const n = nid(a.x + s * l + c * t, a.z + c * l - s * t); if (n.p > p) p = n.p; if (n.eau && n.p > 0.15) { eau = Math.max(eau, n.p); cote += Math.sign(t); } }
  if (joueur) { if ((a.tPv = (a.tPv || 0) - dt) < 0) { a.tPv = 0.15; const q = nearestRoad(a.x, a.z, 1, o => o.t <= 8); a.pave = !!(q && q.d < q.r.w / 2 && q.r.pv); } if (a.pave && v > 3) { shake = Math.max(shake, Math.min(0.055, 0.02 + v * 0.0012)); if ((a.bPv = (a.bPv || 0) - dt * v) < 0) { a.bPv = 2.4; noiseBurst(0.05, Math.min(0.06, 0.015 + v / 900), 420); } } } // roulement sur les paves
  if (eau) a.mouille = 1; else if (p > 0.35 && v > 9 && panache && !(time < a.tTrou)) { a.tTrou = time + 0.35; for (let k = 0; k < 2; k++) panache.jeter(a.x + s * 0.8 + rand(-0.8, 0.8), (a.y || 0) + 0.12, a.z + c * 0.8 + rand(-0.8, 0.8), s * v * 0.45 + rand(-2.5, 2.5), rand(0.8, 2.6), c * v * 0.45 + rand(-2.5, 2.5), rand(0.5, 0.9), rand(0.7, 1.1), 0.07, 0); } // trou sec : bouffee de poussiere
  if (joueur) { bruitEau -= dt; if (p > 0.35 && !(a.nid > 0.35) && v > 5) { const f = p * Math.min(1, v / 40); a.coup = Math.max(a.coup || 0, (eau ? 0.22 : 0.5) * f); shake = Math.max(shake, (eau ? 0.04 : 0.05) * f); if (!eau && actx) { const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.frequency.setValueAtTime(78, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.13); g.gain.setValueAtTime(0.34 * f, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.17); } } // choc sourd, sans souffle
     a.nid = p; if (eau) { a.vx *= 1 - 0.5 * dt; a.vz *= 1 - 0.5 * dt; } }
  if (eau && v > 0.8 && !(time < a.tOnde)) { a.tOnde = time + 0.13; a.kOnde = -(a.kOnde || 1); usure.onde(a.x + s * 1.3 + c * w * a.kOnde, a.z + c * 1.3 - s * w * a.kOnde, time, Math.min(0.5, 0.16 + v * 0.02)); } // ronds dans l'eau
  if (!eau || v < 3 || !panache) return; if (joueur && bruitEau <= 0) { bruitEau = 0.18; noiseBurst(0.3, Math.min(0.3, v / 90), 3200); }
  if (eauVoitures && eauVoitures.roues(a, w / 0.42, (a.cfg || a.mesh?.userData.cfg)?.len, 0.45 + 0.55 * eau, cote, dt, joueur ? 1.6 : 0.8, 0.72) > 0.6 && joueur && Math.random() < dt * 4) gouttes.jeter(2); // rideau d'eau des deux cotes, plus petit que dans la mer
}
// en ville : la poussiere depend de l'etat de la rue (rien sur le goudron neuf), monte en derapage et au passage d'un trou sec ;
// apres une flaque, les roues mouillees tirent une fine brume pendant deux secondes au lieu de la poussiere
function poussiereRue(cle, a, part, dt) {
  const cfg = a.cfg || a.mesh?.userData.cfg, s = Math.sin(a.h), c = Math.cos(a.h), v = a.vx != null ? Math.hypot(a.vx, a.vz) : a.v; if (!(v > 6) || a.air > 0.06) return;
  const larg = cfg?.w || 1.8, arr = (cfg?.len || 4.4) * 0.36; a.mouille = modeActuel().pluie ? 1 : Math.max(0, (a.mouille || 0) - dt * 0.5);
  if (a.mouille > 0.05) { // roues mouillees : gerbe courte et dense derriere chaque pneu, puis brume qui s'ouvre et retombe
    const F = Math.min(1, v / 30), pl = modeActuel().pluie; a.qEau = Math.min(5, (a.qEau || 0) + dt * part * (pl ? 95 : 48) * F * a.mouille);
    while (a.qEau >= 1) { a.qEau--; const c0 = Math.random() < 0.5 ? 1 : -1, e = c0 * larg * 0.42, fin = Math.random() < 0.45, l = c0 * rand(0.2, 1.6), t = rand(0.5, 0.82);
      panache.jeter(a.x - s * arr + c * e, (a.y || 0) + 0.14, a.z - c * arr - s * e, s * v * t + c * l, (fin ? rand(0.6, 1.6) : rand(1.2, 3.2)) * (0.4 + 0.7 * F), c * v * t - s * l, fin ? rand(0.7, 1.4) : rand(0.35, 0.7), fin ? rand(0.4, 0.8) : rand(0.14, 0.32), (fin ? 0.12 : 0.34) * a.mouille * (0.4 + 0.6 * F), 3); }
    return; }
  const lat = a.vx != null ? Math.abs(a.vx * c - a.vz * s) : 0, force = Math.min(0.42, etatRue(a.x, a.z) * 0.26 + Math.min(0.22, lat * 0.035));
  if (force > 0.08) panache.suivre(cle, { x: a.x, y: a.y || 0, z: a.z, h: a.h, vx: a.vx, vz: a.vz, v: a.v, larg, long: cfg?.len, force, fin: 0.6, part: part * 0.5 }, dt);
}
function majPanache(dt) { // sable souleve sur la plage : le joueur, puis les adversaires proches
  if (!panache) return; cSoleil.copy(sun.color).multiplyScalar(Math.min(1.1, sun.intensity * 0.34)); cCiel.copy(hemi.color).multiplyScalar(Math.min(0.75, hemi.intensity * 0.42)); panache.eclairer(cSoleil, cCiel); night ? panache.eau(0.3, 0.28, 0.27) : panache.eau(0, 0, 0);
  const un = (cle, a, part) => { const s = plage && plage.surface(a.x, a.z); if (s === 'eau') return; if (s && course && course.c.id === 'plage') return; /* course sur la plage : pas de trainee, la piste reste visible */ if (!s) return poussiereRue(cle, a, part, dt); panache.suivre(cle, { x: a.x, y: a.y || 0, z: a.z, h: a.h, vx: a.vx, vz: a.vz, v: a.v, larg: (a.cfg || a.mesh?.userData.cfg)?.w, long: (a.cfg || a.mesh?.userData.cfg)?.len, force: s === 'mouille' ? 0.45 : 1, humide: s === 'mouille', part: a.air > 0.06 ? 0 : part, glisse: a.enf || 0 }, dt); if (a.pose) { const n = 10 + a.pose * 22 | 0; for (let k = 0; k < n; k++) { const t = Math.random() * 6.283, c = Math.cos(t), q = Math.sin(t), w = 2 + Math.random() * 4; panache.jeter(a.x + c * 1.2, (a.y || 0) + 0.2, a.z + q * 1.8, a.vx * 0.5 + c * w, 1 + Math.random() * 3 * a.pose, a.vz * 0.5 + q * w, 0.8 + Math.random(), 1 + Math.random() * 1.1, 0.7, k & 1); } a.pose = 0; } ornieres.suivre(cle, a, plage, time); };
  un('j', player, 1); if (course) course.adv.forEach((a, k) => { const d = Math.abs(a.x - player.x) + Math.abs(a.z - player.z); if (d < 170) un(k, a, 0.62); if (d < 90 && !surPlage(a.x, a.z)) secouer(a, dt, false); });
  ornieres.maj(time); panache.maj(dt, camera, renderer.domElement.height);
}
let ornieres = null, course = null, courseUI = null, retourVille = null, realisme = null, creerSons = null, sons = null, creerDecor = null, decorBord = null;
const etatR = { player: null, time: 0, night: 0, autres: [], boost: false }, SANS_ADV = [], SABLE_COURSE = 0;
const records = (() => { try { const r = JSON.parse(localStorage.getItem('dow-records')) || {}; if (r.v !== 2) { for (const k of ['plateau', 'medina', 'corniche']) delete r[k]; r.v = 2; } return r; } catch (e) { return {}; } })(); // v 2 : traces refaits, anciens temps sans valeur
const pistes = new Map();
function pisteDe(c) { // polyligne -> points reguliers et lisses { x, z, h: cap, hw: demi-largeur, v: vitesse possible }
  if (pistes.has(c.id)) return pistes.get(c.id);
  const boucle = c.tours > 0, q = []; let reste = 0;
  for (let i = 2; i < c.pts.length; i += 2) {
    const ax = c.pts[i - 2], az = c.pts[i - 1], bx = c.pts[i], bz = c.pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-6) continue;
    let d = reste; for (; d < L; d += PAS) q.push([ax + (bx - ax) * d / L, az + (bz - az) * d / L]); reste = d - L;
  }
  if (c.id === 'plage') { let b = 0, bd = 1e9; q.forEach((p, i) => { const d = Math.hypot(p[0] - DEPART_PLAGE[0], p[1] - DEPART_PLAGE[1]); if (d < bd) { bd = d; b = i; } }); q.push(...q.splice(0, b)); } // depart sur le sable
  const n = q.length, id = i => boucle ? ((i % n) + n) % n : clamp(i, 0, n - 1);
  const P = q.map((_, i) => { let x = 0, z = 0; for (let k = -2; k <= 2; k++) { const p = q[id(i + k)]; x += p[0]; z += p[1]; } return { x: x / 5, z: z / 5, h: 0, hw: 4, v: 99 }; });
  for (const p of P) { const t = nearestRoad(p.x, p.z, 0, r => r.tun); if (t && t.d < 4.5) { p.x = t.x; p.z = t.z; p.tun = true; } } // dans l'axe du tube
  for (let i = 0; i < n; i++) {
    const a = P[id(i - 1)], b = P[id(i + 1)]; P[i].h = Math.atan2(b.x - a.x, b.z - a.z);
    const ok = r => r.t <= 6 || r.t === 10, nr = nearestRoad(q[i][0], q[i][1], 0, ok) || nearestRoad(q[i][0], q[i][1], 1, ok); P[i].hw = P[i].tun ? 3.3 : nr ? clamp(nr.r.w / 2, 3.5, 9) : 4; P[i].bord = nr ? Math.max(P[i].hw, nr.r.w / 2) : P[i].hw; // bord : vrai bord de la rue, meme tres large
    const sab = plage && plage.demiLargeur(q[i][0], q[i][1]); P[i].sable = !!sab; if (sab) P[i].hw = P[i].bord = sab;
  }
  for (let i = 0; i < n; i++) { const a = P[id(i - 3)], b = P[id(i + 3)], t = Math.abs(angDiff(a.h, b.h)); P[i].v = Math.min(99, Math.sqrt((P[i].sable ? 10 : 16) * 6 * PAS / Math.max(t, 1e-3))); }
  for (let k = 0; k < (boucle ? 2 : 1); k++) for (let i = n - 1; i >= 0; i--) { const s = P[id(i + 1)].v; P[i].v = Math.min(P[i].v, Math.sqrt(s * s + 2 * 16 * PAS)); } // zones de freinage
  let y = 0; for (const p of P) { y = surfaceY(p.x, p.z, y); p.y = surfHit ? y : 0.24; if (!surfHit) y = 0; }
  const piste = { P, n, boucle, at: i => P[id(i)] }; pistes.set(c.id, piste); return piste;
}
// panneaux a chevrons dans les virages, arche de depart et d'arrivee, fleches au sol devant la voiture
const depart = creerDepart({ THREE, canvasTex, surfaceY });
const flecheGeo = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.75); s.lineTo(1.1, -0.35); s.lineTo(1.1, -0.75); s.lineTo(0, 0.35); s.lineTo(-1.1, -0.75); s.lineTo(-1.1, -0.35); s.closePath(); return new THREE.ShapeGeometry(s).scale(1.3, 2.6, 1).rotateX(-Math.PI / 2).rotateY(Math.PI); })();
const fleches = new THREE.InstancedMesh(flecheGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false }), 14);
fleches.frustumCulled = false; fleches.visible = false; fleches.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(fleches);
function decorPiste(c, piste, ligne, arrivee, places) {
  const g = new THREE.Group(), pan = [[], []], { P, n, at } = piste;
  for (let i = 6; i < n - 6; i++) {
    const t = angDiff(at(i - 4).h, at(i + 4).h), f = k => Math.abs(angDiff(at(i + k - 4).h, at(i + k + 4).h)); if (Math.abs(t) < 0.75 || f(-1) > Math.abs(t) || f(1) >= Math.abs(t)) continue;
    const s = t > 0 ? 1 : -1, entree = at(i - 7).h; // cap qui augmente = virage a gauche, panneau a l'exterieur (droite)
    for (const k of [-1, 1, 3]) { const p = at(i + k), o = (p.hw + 1.4) * s; pan[s > 0 ? 1 : 0].push([p.x - Math.cos(p.h) * o, p.z + Math.sin(p.h) * o, entree + Math.PI, p.sable ? p.y : 0]); }
    i += 6;
  }
  pan.forEach((l, k) => depart.balises(l, k, g)); if (c.id === 'plage') { const p = at(ligne), a = creerArche({ THREE, largeur: p.hw * 2 + 1 }); a.objet.position.set(p.x, p.y - 0.12, p.z); a.objet.rotation.y = p.h; g.add(a.objet); g.userData.arche = a; g.userData.depart = { feux() { } }; }
  else g.userData.depart = depart.poser({ circuit: c, piste, ligne, arrivee, places, groupe: g });
  scene.add(g); return g;
}
let merT = 0; const etatS = { mer: 0, sable: false, tunnel: false, etat: '', vitesse: 0, regime: 0, derapage: 0, nitro: false, horsPiste: 0, position: 0, joueur: player, adversaires: SANS_ADV };
function majSons(dt) {
  if (!course) { if (sons) sons.maj(dt, null); return; } if (!sons) { if (!actx || !creerSons) return; sons = creerSons(actx, actx.destination); }
  const v = Math.hypot(player.vx, player.vz), k = course; etatS.etat = k.etat === 'intro' ? 'compte' : k.etat; etatS.vitesse = v; etatS.regime = clamp(v / vmaxJ(), 0, 1); etatS.derapage = v > 6 ? clamp(Math.abs(Math.cos(player.h) * player.vx - Math.sin(player.h) * player.vz) / 9, 0, 1) : 0;
  if (eng && eng.reel) etatS.derapage = 0; /* le vrai crissement est joue par moteur.js */ etatS.nitro = boosting; etatS.horsPiste = k.horsPiste; etatS.position = k.pos; etatS.adversaires = k.adv; etatS.sable = surPlage(player.x, player.z); etatS.tunnel = dansTunnel(player.x, player.z, player.y || 0);
  if ((merT -= dt) < 0) { merT = 0.4; let m = 0; for (const [d, f] of [[25, 1], [60, 0.7], [120, 0.35]]) for (let i = 0; i < 6 && m < f; i++) if (isWater(player.x + Math.sin(i * 1.047) * d, player.z + Math.cos(i * 1.047) * d)) m = f; etatS.mer = m; } // ressac : plus fort pres de l'eau
  sons.maj(dt, etatS);
}
function finCourse() { // retire tout ce que la course a ajoute
  if (!course) return; if (realisme) realisme.regler({ sable: 0 }); if (decorBord) { decorBord.liberer(); decorBord = null; } for (const a of course.adv) { a.mesh.visible = true; removeCar(a); }
  course.decor.userData.arche?.liberer(); scene.remove(course.decor); course.decor.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.geometry) o.geometry.dispose(); }); busted = false; player.hp = 100;
  document.body.classList.remove('cine', 'en-course'); fleches.visible = poussiere.visible = false; route = null; waypoint = null; course = null; ornieres?.vider(); panache?.vider(); showBig(''); courseUI?.hud(null); courseUI?.feux(null); $('mission').style.display = '';  if (ambCourse) { ambCourse = false; applyMode(); }
}
let enAttente = false; // la course se prepare : aucune image tant que ses materiaux ne sont pas prets
function lancerCourse({ circuit, voiture = 'ferrari', niveau = 'normal', peinture = null, heure = 'jour' }) {
  const c = window.CIRCUITS.find(k => k.id === circuit) || window.CIRCUITS[0];
  if (aPied) remonter(); choixCourse = { circuit, voiture, niveau, peinture, heure }; finCourse(); clearWanted(); mission = null; waypoint = null; route = null; marker.visible = false; busted = false; showBig('');
  if (c.id === 'plage') { const O = { THREE, mergeGeometries, MODELS, CAR_CFG }; for (const id of new Set([versionDesert(voiture), ...PLATEAU_COURSE.rallye])) if (id[0] === 'x') try { preparerDesert(O, id); } catch (e) { console.error('desert', id, e); } if (MODELS[versionDesert(voiture)]) voiture = versionDesert(voiture); }
  if (!CAR_CFG[voiture] || !MODELS[voiture]) voiture = 'ferrari'; teinteJoueur = peinture; setPlayerCar(voiture);
  const piste = pisteDe(c), ligne = piste.boucle ? 0 : 16, arrivee = piste.boucle ? piste.n * c.tours : piste.n - 34;
  const classe = c.id === 'plage' ? 'rallye' : (VOITURES_COURSE.find(v => v[0] === voiture) || [0, 'route'])[1], noms = [...PILOTES].sort(() => Math.random() - 0.5);
  const place = k => { const i = ligne - 2 - k * 2, p = piste.at(i), l = Math.min(p.hw - 1.4, 2.6) * (k % 2 ? 1 : -1); return { i, l, x: p.x - Math.cos(p.h) * l, z: p.z + Math.sin(p.h) * l, h: p.h }; };
  const g = place(5); spawnAt(g.x, g.z); Object.assign(player, { x: g.x, z: g.z, h: g.h, vx: 0, vz: 0, steer: 0, hp: 100, y: piste.at(g.i ?? ligne).y, w: 0, vf0: undefined, deck: null, ya: undefined, vy: 0, air: 0 }); nitro = 1;
  camPos.set(g.x - Math.sin(g.h) * 10, 5, g.z - Math.cos(g.h) * 10);
  const vmax = (player.cfg.vcourse || player.cfg.vmax) * 0.86 * (NIVEAUX[niveau] || 1);
  const LIVREES_ADV = [0xff5a06, 0x0072d6, 0xf4f1ea, 0x0b7a46, 0xffb800, 0x7d868c], decalage = Math.floor(Math.random() * 6); // chaque adversaire a sa couleur, jamais la tienne
  const adv = PLATEAU_COURSE[classe].filter(m => MODELS[m] && m !== voiture).sort(() => classe !== 'desert' ? Math.random() - 0.5 : 0).slice(0, 5).map((m, k) => {
    const q = place(k), mesh = takeCar(m); mesh.visible = true; propulseurs(THREE, mesh, m, mergeGeometries); { const libres = LIVREES_ADV.filter(c => c !== peinture); mesh.userData.teinte = libres[(k + decalage) % libres.length]; if (/^([kx]\d|g_)/.test(m) || !peindreVoiture(THREE, mesh, mesh.userData.teinte, m)) mesh.userData.teinte = null; }
    return { mesh, teinte: mesh.userData.teinte, nom: noms[k], s: q.i * PAS, lat: q.l, latT: q.l, v: 0, x: q.x, z: q.z, h: q.h, y: 0, force: 1.03 - k * 0.035, vmax, choc: 0, fin: null };
  });
  course = { c, piste, ligne, arrivee, adv, niveau, voiture, etat: pilote && url0.has('course') ? 'compte' : 'intro', intro: 0, ralenti: 0, t: 0, compte: 3.99, feu: 4, prog: g.i, porte: Math.min(ligne + PORTE, arrivee), horsPiste: 0, contre: 0, bloque: 0, pos: 6, message: '', decor: decorPiste(c, piste, ligne, arrivee, [0, 1, 2, 3, 4, 5].map(place)) };
  if (realisme) realisme.regler({ sable: SABLE_COURSE });
  if (creerDecor) try { decorBord = creerDecor({ THREE, scene, canvasTex, piste, ligne, arrivee: piste.boucle ? 0 : arrivee, circuit: c, surfaceY, collide, eau: (x, z) => isWater(x, z) || surCouloir(x, z), foule: false, qualite: qIdx }); } catch (e) { console.error('decor', e); }
  document.body.classList.add('en-course'); $('mission').style.display = 'none';  started = true; setTimeout(() => tambours(2), 300); camCap = g.h; if (heure === 'soir') nouveauSoir(); if (heure === 'jour') nouveauJour(CIEL); if (heure === 'soir' || heure === 'jour' || !ambCourse || heureCourse !== heure || surSable !== (circuit === 'plage')) { surSable = circuit === 'plage'; ambCourse = true; heureCourse = HEURES[heure] ? heure : 'jour'; applyMode(); } if (station === 0 && actx) station = 1; // sabar pendant la course
  const moi = course, t0 = performance.now(); enAttente = true; document.body.classList.add('prepare'); toastT = 0; $('toast').style.opacity = 0; const fin = () => { if (course === moi || !course) { if (enAttente) { toastT = 0; $('toast').style.opacity = 0; } enAttente = false; document.body.classList.remove('prepare'); clock.getDelta(); } }; processQueue(30); relief.habiller(scene, sky); Promise.all([preparer(scene), toutCharge(10000)]).then(fin); setTimeout(fin, 11000);
}
function replacer(elan = 0) { // elan (m/s) : retour automatique, on repart lance ; touche R et pause : a l'arret
  // R : retour sur la piste a la derniere position valable
  const p = course.piste.at(Math.max(course.prog, course.ligne - 12)); setPlayerCar(player.model);
  Object.assign(player, { x: p.x, z: p.z, h: p.h, vx: Math.sin(p.h) * Math.min(elan, p.v), vz: Math.cos(p.h) * Math.min(elan, p.v), steer: 0, hp: 100, y: p.y, w: 0, vf0: undefined, deck: null, ya: undefined, vy: 0, air: 0 }); busted = false; showBig('');
  camPos.set(p.x - Math.sin(p.h) * 10, 5, p.z - Math.cos(p.h) * 10); updateChunks(p.x, p.z); processQueue(8);
}
function toucheCourse(code) { // true = touche prise par la course
  if (course.etat === 'intro' && ['Space', 'Enter', 'ArrowUp', 'KeyW', 'KeyZ'].includes(code)) { course.etat = 'compte'; return true; }
  if (code === 'KeyR') { if (course.etat === 'course') replacer(); return true; }
  if (code === 'Escape') { mettreEnPause(); return true; }
  return ['KeyV', 'KeyE', 'KeyL', 'KeyF', 'KeyG', 'KeyT', 'KeyJ', 'Digit1', 'Digit2', 'Digit3'].includes(code);
}
const tCourse = new THREE.Matrix4(), cVite = new THREE.Color(0x35d07f), cFrein = new THREE.Color(0xff3b2f), cFl = new THREE.Color();
function updateAdversaire(a, dt, joueurS) {
  const { piste, ligne, arrivee } = course, i = Math.floor(a.s / PAS), p = piste.at(i), q = piste.at(i + 1), t = a.s / PAS - i;
  // elastique : attend un peu le joueur distance, force quand il est devant
  const elan = clamp(1 - (a.s - joueurS) / 1400, 0.8, 1.16); let but = Math.min(p.v * 1.05, a.vmax * (p.sable ? SOLS[plage.surface(a.x, a.z)]?.vmax ?? 0.82 : 1)) * a.force * elan;
  a.nit = Math.min(1, (a.nit ?? Math.random() * 0.6) + dt / 20); { const droit = piste.at(i + 26).v > a.v * 0.97 && a.v > 22 && !(a.sonne > 0) && a.fin === null && course.etat === 'course'; if (a.nOn) { a.nit -= dt / 4.5; if (a.nit <= 0.02 || !droit) a.nOn = false; } else if (droit && a.nit > 0.75 && Math.random() < dt * (a.s < joueurS ? 0.9 : 0.35)) a.nOn = true; } a.nf = (a.nf || 0) + ((a.nOn ? 1 : 0) - (a.nf || 0)) * Math.min(1, dt * 9); if (a.nOn) but *= HAUTS[a.mesh.userData.model] ? 1.18 : 1.1;
  const stop = a.fin !== null && !piste.boucle ? (piste.n - 2 - (a.rang || 0) * 3) * PAS : 1e9; if (a.fin !== null) but = Math.min(but, 9, Math.sqrt(Math.max(0, stop - a.s) * 24)); if (a.sonne > 0) { a.sonne -= dt; but = Math.min(but, 6); }
  a.choc = Math.max(0, a.choc - dt); const fx = Math.sin(a.h), fz = Math.cos(a.h), marge = Math.max(0.6, p.hw - 1.3);
  const gene = (ox, oz, ov, seuil) => { // voiture devant : se decaler, sinon freiner
    const dx = ox - a.x, dz = oz - a.z, av = dx * fx + dz * fz, cote = dx * -fz + dz * fx; if (av < 1 || av > seuil || Math.abs(cote) > 2.3) return;
    a.latT = clamp(a.lat + (cote > 0 ? -2.8 : 2.8), -marge, marge); if (Math.abs(a.latT - a.lat) < 0.8) a.latT = cote > 0 ? -marge : marge; if (av < 9) but = Math.min(but, Math.max(ov, 4));
  };
  for (const o of course.adv) if (o !== a) gene(o.x, o.z, o.v, 14);
  for (const o of traffic) gene(o.x, o.z, Math.cos(o.h - a.h) > 0 ? o.speed : 0, 34);
  gene(player.x, player.z, Math.hypot(player.vx, player.vz), 14);
  a.v += clamp(but - a.v, -24 * dt, 13 * (1.15 - a.v / (a.vmax * 1.3)) * dt) - (a.v > 3 ? 9.81 * relief.pente(a.x, a.z, a.h) * dt : 0); a.s = Math.min(a.s + a.v * dt, stop);
  if (Math.abs(a.lat) > marge) a.latT = Math.sign(a.lat) * marge; { const m = Math.min(5.5, a.v * 0.17), ac = Math.min(11, a.v * 0.9) * dt; a.vl = (a.vl || 0) + clamp(clamp((a.latT - a.lat) * 1.5, -m, m) - (a.vl || 0), -ac, ac); a.vl = clamp(a.vl, -m, m); a.lat += a.vl * dt; } if (Math.random() < dt * 0.1) a.latT = rand(-marge, marge) * 0.6; // le deport vient du volant : rien a l'arret, progressif en roulant
  const emp = Math.max(1.8, a.mesh.userData.cfg.len * 0.58), sf = a.s + emp / 2, jf = Math.floor(sf / PAS), pf = piste.at(jf), qf = piste.at(jf + 1), tf = sf / PAS - jf, h = pf.h + angDiff(pf.h, qf.h) * tf;
  const braqV = tirer(a, pf.x + (qf.x - pf.x) * tf - Math.cos(h) * a.lat, pf.z + (qf.z - pf.z) * tf + Math.sin(h) * a.lat, emp, dt); // les roues avant suivent la ligne, l'arriere vient derriere
  a.ox ||= 0; a.oz ||= 0; a.oh ||= 0; a.ovx ||= 0; a.ovz ||= 0; a.ow ||= 0; // ecart a la trajectoire apres un choc, ramene par un ressort
  a.ovx += (-2.6 * a.ox - 2.9 * a.ovx) * dt; a.ovz += (-2.6 * a.oz - 2.9 * a.ovz) * dt; a.ow += (-7 * Math.sin(a.oh) - 2.6 * a.ow) * dt; a.ox += a.ovx * dt; a.oz += a.ovz * dt; a.oh = angDiff(0, a.oh + a.ow * dt); a.x += a.ox; a.z += a.oz;
  if (Math.abs(a.ox) + Math.abs(a.oz) > 0.8) { const m = collide(a.x, a.z, 1.1, a.y || 0); if (m) { a.ox += m[0]; a.oz += m[1]; a.x += m[0]; a.z += m[1]; } }
  const corps = () => ({ x: a.x, z: a.z, h: a.h + a.oh, vx: fx * a.v + a.ovx, vz: fz * a.v + a.ovz, w: a.ow, ...gabarit(a.mesh.userData.cfg) });
  const rendre = (A) => { const f = A.vx * fx + A.vz * fz; a.ox += A.x - a.x; a.oz += A.z - a.z; a.x = A.x; a.z = A.z; a.v = Math.max(0, f); a.ovx = A.vx - fx * a.v; a.ovz = A.vz - fz * a.v; a.ow = A.w; };
  for (const o of traffic) if (Math.hypot(o.x - a.x, o.z - a.z) < 9) { const A = corps(), B = libreDe(o), k = choquer(A, B); if (k) { rendre(A); if (k.force > 2) lacher(o, B, 2.5); } }
  for (const o of course.adv) if (o !== a && Math.hypot(o.x - a.x, o.z - a.z) < 6) { const A = corps(), B = { x: o.x, z: o.z, h: o.h, vx: Math.sin(o.h) * o.v, vz: Math.cos(o.h) * o.v, w: 0, ...gabarit(o.mesh.userData.cfg) }; if (choquer(A, B)) rendre(A); }
  const d = Math.hypot(a.x - player.x, a.z - player.z); a.mesh.visible = d < 650;
  a.y = d < 260 ? surfaceY(a.x, a.z, Math.abs(a.y - segY(p)) > 2 ? segY(p) : a.y) : segY(p); a.mesh.position.set(a.x, a.y, a.z); a.mesh.rotation.y = a.h + a.oh; if (!realisme && d < 170 && a.v > 9 && Math.random() < dt * 22) souffler(a.x - fx * 2.2 + rand(-.8, .8), a.y + 0.35, a.z - fz * 2.2 + rand(-.8, .8), fx * a.v * 0.25, fz * a.v * 0.25, rand(0.9, 1.5)); setLOD(a.mesh, d > (qIdx ? 120 : 80), d);
  // contact avec le joueur : vitesses relatives, les deux voitures se poussent
  if (d < 9 && Math.abs(a.y - (player.y || 0)) < 3) {
    const J = corpsJoueur(), A = corps(), v0 = a.v, k = choquer(J, A); if (k) { rendreJoueur(J, a.h, v0); rendre(A); a.latT = clamp(a.lat + (k.nx * Math.cos(a.h) - k.nz * Math.sin(a.h)) * -2, -marge, marge); if (a.choc <= 0 && k.force > 3) { encaisser(k, 0.55); a.choc = 0.25; froisser(THREE, a.mesh, k.px, k.pz, k.force); coupCaisse(a.mesh, (k.nx * fx + k.nz * fz) * k.force, (k.nx * fz - k.nz * fx) * k.force); } if (k.force > 8 && !(a.sonne > 0) && course.etat === 'course' && Math.hypot(player.vx, player.vz) > v0) belier(a, k.force); }
  }
  { // memes roues et meme caisse que le joueur : braquage tire de la courbe et du deport, patinage au nitro, tangage, roulis et grain de la route
    const D = Math.max(dt, 0.01), lac = angDiff(a.h0 ?? a.h, a.h) / D, _ = 0; a.lacet = (a.lacet || 0) + (lac - (a.lacet || 0)) * Math.min(1, dt * 7);
    const ac = clamp((a.v - (a.v0 ?? a.v)) / D, -24, 14); a.acc = (a.acc || 0) + (ac - (a.acc || 0)) * Math.min(1, dt * 8); const braq = braqV * 1.35 + a.oh * -0.6;
    rouler(a.mesh, dt, a.v * (a.nOn ? 1.12 : 1) + (a.acc > 4 && a.v < 14 ? 7 : 0), clamp(braq, -0.5, 0.5), a.acc < -13 && a.v > 6); if (d < 70 && plage) poserRoues(a.mesh, dt, (x, z) => plage.hauteur(x, z), 0.055, a.air > 0.06);
    if (d < 120) suspendre(a.mesh, dt, clamp(a.acc * 1.5 + (a.nOn ? 5 : 0), -30, 20), clamp(a.lacet * a.v * 1.5, -34, 34), a.v > 8 ? (Math.random() - 0.5) * (p.sable ? 0.07 : 0.028) : 0); }
  a.v0 = a.v; a.h0 = a.h;
  if (a.fin === null && a.s >= arrivee * PAS) { a.rang = course.adv.filter(o => o.fin !== null).length; a.fin = course.t; }
}
const segY = p => p.y || 0;
// plans de cinema : intro du circuit, ralenti sur un gros choc, arrivee. true = la camera de poursuite est coupee
const lisse = t => t * t * (3 - 2 * t);
function cameraScene(dt) {
  const k = course, y = player.y || 0, h = player.h, fx = Math.sin(h), fz = Math.cos(h), pose = (av, cote, haut, vAv, vCote, vHaut, fov) => { // en metres, dans le repere de la voiture
    camera.position.set(player.x + fx * av - fz * cote, y + haut, player.z + fz * av + fx * cote); camera.lookAt(player.x + fx * vAv - fz * vCote, y + vHaut, player.z + fz * vAv + fx * vCote); camera.fov = fov; camera.updateProjectionMatrix(); camPos.copy(camera.position); return true; };
  if (k.etat === 'intro') {
    const t = k.intro; if (t < 2.8) { const u = lisse(t / 2.8); return pose(62 - 22 * u, 5 - 3 * u, 17 - 12 * u, 8, 0, 2, 50); } // grue : la ville, puis l'arche et la grille
    if (t < 5) { const u = (t - 2.8) / 2.2; return pose(26 - 24 * u, 3.4, 0.55, 30 - 24 * u, -1, 1.1, 46); } // au ras du sol, le long des bolides
    const u = lisse((t - 5) / 2.5), a = 0.5 + u * 2.64, d = player.cfg.len * 1.05 + 2.2; return pose(Math.cos(a) * d, Math.sin(a) * d, 0.7 + u * 1.2, 0, 0, 0.95, 48); // tour de ta voiture
  }
  if (k.ralenti > 0 && k.cible) { const c = k.cible, mx = (player.x + c.x) / 2, mz = (player.z + c.z) / 2, s = k.cote; camera.position.set(mx - fz * 7.5 * s + fx * 2.5, y + 1.1, mz + fx * 7.5 * s + fz * 2.5); camera.lookAt(mx, y + 0.9, mz); camera.fov = 50; camera.updateProjectionMatrix(); return true; }
  if (k.etat === 'fini') { k.orbite = (k.orbite ?? 2.4) + dt * 0.45; const d = player.cfg.len + 3.2; return pose(Math.cos(k.orbite) * d, Math.sin(k.orbite) * d, 1.1 + 0.5 * Math.sin(k.orbite), 0, 0, 1, 50); }
  return false;
}
// lignes de vitesse : simple calque CSS, gratuit pour la carte graphique
// poussiere soulevee par les adversaires : un seul nuage de points
const NPOUS = 220, pousP = new Float32Array(NPOUS * 3), pousV = new Float32Array(NPOUS * 2), pousL = []; let pousI = 0;
const pousGeo = new THREE.BufferGeometry(); pousGeo.setAttribute('position', new THREE.BufferAttribute(pousP, 3)); pousGeo.setAttribute('aV', new THREE.BufferAttribute(pousV, 2));
const poussiere = new THREE.Points(pousGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(0xd9a066) }, uE: { value: 500 } },
  vertexShader: 'attribute vec2 aV;varying float vA;uniform float uE;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vA=aV.y;gl_Position=projectionMatrix*m;gl_PointSize=aV.y>0.?min(150.,aV.x*uE/max(-m.z,2.)):0.;}',
  fragmentShader: 'varying float vA;uniform vec3 uC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.2,1.,d))*vA;if(a<.01)discard;gl_FragColor=vec4(uC,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); poussiere.frustumCulled = false; poussiere.visible = false; scene.add(poussiere);
for (let i = 0; i < NPOUS; i++) pousL.push({ t: 0, vx: 0, vy: 0, vz: 0 });
const reflets = creerReflets({ THREE, renderer, camera });
const oiseaux = creerOiseaux({ scene, n: qIdx ? 16 : 10 }); let merPres = false, tMer = 0, tKlax = 5;
const climat = creerClimat({ scene, camera, hemi, calme: matchMedia('(prefers-reduced-motion: reduce)').matches });
const pluie = creerPluie({ THREE, scene, camera, calme: matchMedia('(prefers-reduced-motion: reduce)').matches });
const air = creerAir({ THREE, renderer, camera, sunDir, relief, calme: matchMedia('(prefers-reduced-motion: reduce)').matches });
const scFeu = qIdx === 0 ? new THREE.Scene() : null;
const nitroAutres = creerNitroAutres({ THREE, scene });
// grand nitro (jets, rubans, lueur sur la caisse, allumage) pour les deux adversaires les plus proches ; les autres gardent la version legere
const nitroGrand = [0, 1].map(() => ({ fx: creerNitro({ THREE, scene, autre: true, calme: matchMedia('(prefers-reduced-motion: reduce)').matches }), a: null, j: null }));
function majNitroGrand(dt) {
  const adv = course ? course.adv : [], loin = a => Math.hypot(a.x - player.x, a.z - player.z);
  for (const n of nitroGrand) if (n.a && (!adv.includes(n.a) || !n.a.mesh.visible || loin(n.a) > 95 || (!n.a.nOn && n.fx.force() < 0.03))) n.a = null;
  const veut = adv.filter(a => a.nOn && a.mesh.visible && loin(a) < 80 && !nitroGrand.some(n => n.a === a)).sort((a, b) => loin(a) - loin(b));
  for (const n of nitroGrand) if (!n.a && n.fx.force() < 0.03 && veut.length) n.a = veut.shift();
  for (const n of nitroGrand) { const a = n.a; if (a) n.j = { mesh: a.mesh, model: a.mesh.userData.model, teinte: a.teinte, cfg: a.mesh.userData.cfg, x: a.x, y: a.y, z: a.z, h: a.h + a.oh }; if (n.j) n.fx.maj(dt, { temps: time, joueur: n.j, actif: !!a && a.nOn && !skyCam, vitesse: a ? a.v : 0 }); }
}
const nitroFx = creerNitro({ THREE, scene, feu: scFeu, lumiere: nitroLight, calme: matchMedia('(prefers-reduced-motion: reduce)').matches });
const vitesse = creerVitesse({ THREE, renderer, scene, camera, calme: matchMedia('(prefers-reduced-motion: reduce)').matches });
function souffler(x, y, z, vx, vz, taille, vie = 1.1) { const i = pousI = (pousI + 1) % NPOUS, p = pousL[i]; pousP[i * 3] = x; pousP[i * 3 + 1] = y; pousP[i * 3 + 2] = z; pousV[i * 2] = taille; p.t = p.vie = vie; p.vx = vx; p.vz = vz; p.vy = rand(0.6, 1.8); }
function updatePoussiere(dt) {
  poussiere.visible = true; poussiere.material.uniforms.uE.value = innerHeight * renderer.getPixelRatio() * 0.8;
  for (let i = 0; i < NPOUS; i++) { const p = pousL[i]; if (p.t <= 0) { pousV[i * 2 + 1] = 0; continue; } p.t -= dt; pousP[i * 3] += p.vx * dt; pousP[i * 3 + 1] += p.vy * dt; pousP[i * 3 + 2] += p.vz * dt; pousV[i * 2] += dt * 2.6; pousV[i * 2 + 1] = Math.max(0, p.t / p.vie) * 0.42; }
  pousGeo.attributes.position.needsUpdate = pousGeo.attributes.aV.needsUpdate = true;
}
function belier(a, force) { // gros coup : l'adversaire part en tete-a-queue, ralenti filme de cote
  const k = course; a.sonne = 1.8; a.ow = clamp(a.ow * 1.6, -7, 7); nitro = Math.min(1, nitro + 0.35); k.belier = 1.6; k.beliers = (k.beliers || 0) + 1; k.cible = a; k.cote = Math.random() < 0.5 ? 1 : -1; if (k.t > 6 && k.t - (k.tRalenti ?? -99) > 15) { k.ralenti = 0.9; k.tRalenti = k.t; } /* pas au depart, ni a chaque contact */ crash(force * 2); shake = 0.8;
  for (let i = 0; i < 16; i++) souffler(a.x + rand(-1, 1), a.y + rand(0.2, 1), a.z + rand(-1, 1), rand(-5, 5), rand(-5, 5), rand(1, 2), 1.4);
}
function updateCourse(dt) {
  const k = course; if (!k) return; const { piste, ligne, arrivee } = k;
  if (k.etat === 'intro') { k.intro += dt; if (k.intro > 7.5) k.etat = 'compte'; }
  if (k.etat === 'intro' || k.etat === 'compte') {
    if (k.etat === 'compte') {
    k.compte -= dt; const n = Math.ceil(k.compte) - 1; if (n !== k.feu && n <= 3) { k.feu = n; k.decor.userData.depart.feux(n > 0 ? [0, 5, 4, 2][n] : 'vert'); courseUI?.feux(Math.max(0, n)); beep(n > 0 ? 440 : 880, n > 0 ? 0.25 : 0.7, 0.1); }
    if (n <= 0) k.etat = 'course'; }
    for (const a of k.adv) { a.y = surfaceY(a.x, a.z, a.y); a.mesh.position.set(a.x, a.y, a.z); a.mesh.rotation.y = a.h; setLOD(a.mesh, false); }
  } else {
    k.t += dt;
    // avance du joueur : point du trace le plus proche, sans depasser la prochaine porte
    let bd = 1e9, bi = k.prog; for (let i = piste.boucle ? k.prog - 20 : Math.max(0, k.prog - 20); i <= Math.min(k.porte + 4, k.prog + PORTE); i++) { const p = piste.at(i), d = (p.x - player.x) ** 2 + (p.z - player.z) ** 2; if (d < bd) { bd = d; bi = i; } }
    bd = Math.sqrt(bd); k.horsPiste = Math.max(0, bd - piste.at(bi).hw); k.loin = bd - (piste.at(bi).bord || piste.at(bi).hw); if (bd < piste.at(bi).hw + 22 && k.etat === 'course') k.prog = Math.max(k.prog - 20, bi);
    if (k.etat === 'course' && k.prog >= k.porte) { if (k.porte >= arrivee) arriveeJoueur(); else { k.porte = Math.min(k.porte + PORTE, arrivee); player.hp = Math.min(100, player.hp + 15); } }
    k.dehors = k.etat === 'course' && k.loin > 7.9 && !noyade && !busted ? (k.dehors || 0) + dt : 0; if (k.dehors > 3) { k.dehors = 0; replacer(20); } // 3 s loin de la piste : on y revient tout seul
    const vit = Math.hypot(player.vx, player.vz); k.contre = vit > 4 && Math.abs(angDiff(player.h, piste.at(k.prog).h)) > 2 ? k.contre + dt : 0;
    k.message = busted ? '' : k.belier > 0 ? 'Gros choc, nitro rechargée' : k.contre > 1.2 ? 'Mauvais sens' : k.dehors > 0.6 ? 'Hors du circuit, retour sur la piste' : '';
    const js = k.etat === 'fini' ? arrivee * PAS : k.prog * PAS; for (const a of k.adv) updateAdversaire(a, dt, js);
  }
  const cine = k.etat === 'intro' || k.etat === 'fini' || k.ralenti > 0; if (cine !== k.cine) { k.cine = cine; document.body.classList.toggle('cine', cine); }
  updatePoussiere(dt); if (k.belier > 0) k.belier -= dt;
  if (k.etat !== 'fini') { const pm = piste.at(k.prog), moi = k.moi = k.prog * PAS + clamp((player.x - pm.x) * Math.sin(pm.h) + (player.z - pm.z) * Math.cos(pm.h), -6, 6); // position continue, pas par pas de 4 m ; marge : on ne change de place qu'apres 4 m d'ecart ou 0,4 s
    for (const a of k.adv) { const e = a.s - moi, d = e > 0; a.dev ??= d; if (d === a.dev) a.tDev = 0; else if (Math.abs(e) > 4 || (a.tDev = (a.tDev || 0) + dt) > 0.4) { a.dev = d; a.tDev = 0; } }
    const pos = 1 + k.adv.filter(a => a.fin !== null || a.dev).length; if (pos !== k.pos) { k.pos = pos; k.gps = 0; } } // la liste suit la place tout de suite
  // fleches au sol : vertes, rouges quand il faut freiner
  const v = Math.hypot(player.vx, player.vz); let y = player.y || 0; // seulement avant un freinage ou hors du circuit, jamais en ligne droite
  { let f = k.horsPiste > 6 || k.contre > 0.6; for (let i = 2; i < 40 && !f; i++) { const pv = piste.at(k.prog + i * 4).v; f = v > pv * 1.12 && v * v - pv * pv > 24 * i * 4; } /* virage annonce assez tot pour freiner, jusqu'a 160 m */ k.montre = f ? 0.7 : Math.max(0, (k.montre || 0) - dt); } fleches.visible = k.etat === 'course' && k.montre > 0;
  if (fleches.visible) { for (let i = 0; i < 14; i++) { const p = piste.at(k.prog + 4 + i * 4); y = surfaceY(p.x, p.z, y); fleches.setMatrixAt(i, tCourse.makeRotationY(p.h).setPosition(p.x, y + 0.12, p.z)); fleches.setColorAt(i, cFl.copy(v > p.v * 1.25 ? cFrein : cVite)); } fleches.instanceMatrix.needsUpdate = true; fleches.instanceColor.needsUpdate = true; }
  k.gps = (k.gps || 0) - dt; if (k.gps <= 0 && k.etat !== 'fini') { // trace sur la mini-carte
    k.gps = 0.5; const path = []; const bout = Math.min(arrivee, k.prog + (piste.boucle ? piste.n : 1e9)); for (let i = k.prog; i < bout; i += 4) { const p = piste.at(i); path.push([p.x, p.z]); }
    const f = piste.at(bout); path.push([f.x, f.z]); route = { path, len: (bout - k.prog) * PAS }; waypoint = [f.x, f.z];
    const tous = [...k.adv.map(a => ({ nom: a.nom, s: a.fin !== null ? 1e9 - a.fin : a.s })), { nom: 'Toi', s: k.prog * PAS + 2, joueur: true }].sort((a, b) => b.s - a.s);
    k.classement = tous.map(a => ({ nom: a.nom, joueur: !!a.joueur, ecartS: a.joueur || a.s > 5e8 ? 0 : (k.prog * PAS - a.s) / Math.max(12, v) }));
  }
  courseUI?.hud(k.etat === 'fini' || k.etat === 'intro' ? null : { position: k.pos, sur: k.adv.length + 1, tour: piste.boucle ? clamp(Math.floor(k.prog / piste.n) + 1, 1, k.c.tours) : 1, tours: k.c.tours || 1, temps: k.t, restantM: Math.max(0, (arrivee - k.prog) * PAS), classement: k.classement || [], message: k.message });
}
function arriveeJoueur() {
  const k = course, { arrivee } = k; k.etat = 'fini'; k.ralenti = 1.1; k.cible = null; k.temps = k.t; k.pos = 1 + k.adv.filter(a => a.fin !== null).length; fleches.visible = false; route = null; waypoint = null;
  const cle = k.c.id, record = !records[cle] || k.t < records[cle]; if (record) { records[cle] = k.t; try { localStorage.setItem('dow-records', JSON.stringify(records)); } catch (e) { } }
  const gain = Math.round(([25000, 15000, 10000, 5000, 3000, 2000][k.pos - 1] || 1000) * (NIVEAUX[k.niveau] || 1) / 500) * 500 + (record ? 5000 : 0); story.money += gain; saveStory();
  // ceux qui roulent encore : temps estime sur la distance restante
  const classement = [...k.adv.map(a => ({ nom: a.nom, temps: a.fin ?? k.t + Math.max(0.3, (arrivee * PAS - a.s) / (a.vmax * 0.6)) })), { nom: 'Toi', temps: k.t, joueur: true }].sort((a, b) => a.temps - b.temps);
  const notes = k.pos <= 3 ? [0, 4, 7, 12, 16] : [4, 2, 0]; if (actx) notes.forEach((s, i) => note(actx.currentTime + i * 0.13, s, 0.4, 0.09, 'triangle', 392));
  tambours(4); showBig(k.pos === 1 ? 'Victoire' : `${k.pos}<sup>e</sup> place`); const choix = { circuit: k.c.id, voiture: k.voiture, niveau: k.niveau, heure: heureCourse, peinture: teinteJoueur };
  setTimeout(() => { if (course !== k) return; showBig(''); courseUI?.resultats({ circuit: k.c.nom, position: k.pos, sur: k.adv.length + 1, temps: k.temps, record, gain, classement,
    rejouer: () => { courseUI.fermerResultats(); lancerCourse(choix); }, menu: () => { courseUI.fermerResultats(); finCourse(); ouvrirCourses({ etape: 'circuit' }); }, ville: () => { courseUI.fermerResultats(); finCourse(); teinteJoueur = null; } }); }, 4200);
}
// ---------------- Pause ----------------
let enPause = false, choixCourse = null, sonEnPause = null;
const pause = creerPause({ enCourse: () => course && course.c.nom,
  ville: () => { const i = tableau.infos; return { ...i, but: [i.but, i.reste > 0 ? `il reste ${Math.ceil(i.reste)} s` : i.reste !== null && i.reste !== undefined ? 'en retard' : ''].filter(Boolean).join(', ') }; },
  actionsVille: () => { const t = code => () => { reprendre(); dispatchEvent(new KeyboardEvent('keydown', { code })); dispatchEvent(new KeyboardEvent('keyup', { code })); };
    if (TACTILE) { const l = [['Garage', () => { reprendre(); ouvrirCourses(); }], ['Missions', () => accueil.ouvrirMissions()], ['Lieux', () => accueil.ouvrirLieux()], ['Grande carte', t('KeyM')], ['Remettre sur la route', t('KeyR')], ['Heure du jour', t('KeyN')], ['Réglages', () => accueil.ouvrirReglages()], [onDuty ? 'Arrêter le service' : 'Faire le taxi', t('KeyT')]]; if (missions.enCours) l.unshift(['Arrêter la mission', () => { missions.abandonner(); reprendre(); }]); l.push(enLigne.salon ? ['Quitter le jeu en ligne', () => { enLigne.quitter(); reprendre(); toast('Tu joues seul'); }] : ['Jouer en ligne', () => accueil.ouvrirLigne()]); return l; }
    const l = [['Missions', () => { const m = missions.liste.find(q => !missions.faite(q.id)) || missions.liste[0]; reprendre(); missions.lancer(m); }], ['Grande carte', t('KeyM')], ['Changer de voiture', t('KeyV')], ['Remettre sur la route', t('KeyR')], ['Heure du jour', t('KeyN')], ['Radio', t('KeyY')], [onDuty ? 'Arrêter le service' : 'Reprendre le service', t('KeyT')]]; if (mission && mission.kind === 'region' && mission.stage === 'carry') l.push(['Avancer le voyage', t('KeyJ')]); return l; },
  bilan: () => { const k = course, reste = Math.max(0, (k.arrivee - k.prog) * PAS); return { plan: courseUI.plan(k.c, 420, 260, 26, player), place: `${k.pos} sur ${k.adv.length + 1}`, temps: courseUI.duree(k.t, '0:00,0'), reste: courseUI.distance(reste), etat: Math.round(clamp(player.hp ?? 100, 0, 100)) }; }, pause: () => mettreEnPause(), reprendre: () => reprendre(), recommencer: () => { reprendre(); if (choixCourse) lancerCourse(choixCourse); }, replacer: () => { reprendre(); if (course && course.etat === 'course') replacer(); },
  vue: () => VUES[camMode], camera: () => { camMode = (camMode + 1) % VUES.length; return VUES[camMode]; },
  commandes: () => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyI' })), courses: () => { reprendre(); ouvrirCourses(course ? { etape: 'circuit' } : {}); }, quitter: () => { reprendre(); finCourse(); teinteJoueur = null; if (courseUI) ouvrirCourses(); } });
function mettreEnPause() {
  if (enPause || !started || enAttente || courseUI?.menuOuvert() || auGarage() || fullOpen || (course && course.etat === 'fini')) return; enPause = true; for (const c in keys) keys[c] = false;
  if (actx) actx.suspend(); sonEnPause = liveAudio.paused ? null : liveAudio; if (sonEnPause) sonEnPause.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); pause.ouvrir();
}
function reprendre() { if (!enPause) return; enPause = false; pause.fermer(); clock.getDelta(); if (actx) actx.resume(); if (sonEnPause) sonEnPause.play().catch(() => { }); }
addEventListener('visibilitychange', () => { if (document.hidden && !pilote) mettreEnPause(); });
function ouvrirCourses(defauts = {}) { if (!courseUI || courseUI.menuOuvert()) return; if (aPied) remonter(); finCourse(); started = false; for (const c in keys) keys[c] = false; courseUI.ouvrirMenu(defauts); }
let accueil = null;
function allerRouler({ la, lo, nom, voiture, teinte }) { // depuis l'accueil du telephone : la voiture du garage, dans le quartier choisi
  const enJeu = started; missions.abandonner(); initAudio(); if (enPause) reprendre(); if (aPied) remonter(); if (!enJeu) teinteJoueur = teinte; const [x, z] = ll(la, lo); clearWanted(); mission = null; waypoint = null; route = null; marker.visible = false; busted = false; showBig(''); if (!enJeu && MODELS[voiture]) setPlayerCar(voiture); spawnAt(x, z); started = true; retourVille = null; conduite?.lacher(); conduite?.passer('D'); regard.a = regard.b = 0; toast(nom);
}
const auGarage = () => garage && !course && (ouverture.visible || courseUI?.menuOuvert()); // l'accueil et le menu se jouent dans le garage
function installerCourses(ui) {
  courseUI = ui.creerUI({ circuits: window.CIRCUITS, cote: waterPoly ? waterPoly.flat() : null, record: id => records[id] ?? null,
    voitures: VOITURES_COURSE.filter(v => MODELS[v[0]]).map(([id, classe]) => ({ id, classe, nom: CAR_CFG[id].label, vmaxKmh: Math.round((CAR_CFG[id].vcourse || CAR_CFG[id].vmax) * 3.6), len: CAR_CFG[id].len, w: CAR_CFG[id].w })), garage, peintures: PEINTURES, boutique: { ...boutique, texte: fmt, dire: t => toast(t), change: () => accueil?.rafraichir() },
    demarrer: o => { courseUI.fermerMenu(); retourVille = null; lancerCourse(o); }, fermer: () => { if (TACTILE && accueil) return accueil.ouvrirLieux(); courseUI.fermerMenu(); teinteJoueur = null; started = true; const f = retourVille; retourVille = null; if (f) f(); } });
}
// pilote automatique (?pilote=auto) : sert aux essais, conduit avec les memes touches que le joueur
let pilote = false, autoNitro = false; // en pilote auto, Maj declenche aussi la nitro a la main
function piloter() {
  if (!course || course.etat !== 'course') return; const { piste, prog } = course, v = Math.hypot(player.vx, player.vz), c = piste.at(prog + 3 + Math.round(v * 0.13)), p = piste.at(prog + 2);
  if (busted || course.horsPiste > 30) return replacer(); const e = angDiff(player.h, Math.atan2(c.x - player.x, c.z - player.z)), but = Math.min(p.v, vmaxJ() * 0.75);
  const arriere = player.vx * Math.sin(player.h) + player.vz * Math.cos(player.h) < -1; // la fleche bas fait reculer : en marche arriere, on remet les gaz
  keys.ArrowLeft = e > 0.04; keys.ArrowRight = e < -0.04; keys.ArrowUp = arriere || v < but && Math.abs(e) < 0.9 || v < 6; keys.ArrowDown = !arriere && (v > but + 4 || Math.abs(e) > 0.9 && v > 8);
  { const droit = Math.abs(e) < 0.05 && piste.at(prog + 24).v > v * 0.95; autoNitro = droit && v > 20 && (autoNitro ? nitro > 0.04 : nitro > 0.7); }
  course.bloque = v < 1.5 ? course.bloque + 1 : 0; if (course.bloque > 150) { course.bloque = 0; replacer(); }
}

// ---------------- Boot ----------------
(async () => {
  ouverture.progres(0.04, 'Chargement des voitures');
  await relief.pret; try { await document.fonts.ready; } catch { } creerEpoque(); if (cote) relief.rivage(cote.terre, [...STADES.map(s => [s.x, s.z, Math.hypot(s.W, s.D) / 2 + 4]), [-6650, -5944, 36]]); // stades et sommet du phare : poses a plat
 await arbres.charger(loader, 'models/arbres.glb?v=5'); if (KIT) await KIT.charger(loader, ['models/kit-parcelles.glb?v=1', 'models/kit-moderne.glb?v=1']); await loadAll(p => ouverture.progres(0.04 + p * 0.82)); ouverture.progres(0.88, 'Construction de la ville');
  creerRallye({ THREE, mergeGeometries, toCreasedNormals, MODELS, CAR_CFG }); peindreCar(THREE, MODELS.carrapide); peindreCar(THREE, MODELS.carrapide2); if (MODELS.carrapide_mini) { MODELS.carrapide_mini.userData.nomPeint = 'mini'; peindreCar(THREE, MODELS.carrapide_mini); } creerBolides({ THREE, mergeGeometries, MODELS, CAR_CFG }); peindreVoitures(THREE, MODELS); await chargerVoituresBlender({ THREE, loader, MODELS, CAR_CFG }); ornieres = creerOrnieres({ THREE, scene, sunDir }); panache = creerPanache({ THREE, scene, sunDir, qualite: qIdx, couleur: 0xc6b69c }); landmarks(); sansEglises(); planterDrapeaux(); initPeds();
  if (cote) habillerRivage(ground.material); usure.appliquer({ route: [roadMat], trottoir: [sideMat, plazaMat], facades: [bldMat], murs: [houseMat], verre: [glassBldMat], beton: [concreteMat, parkingMat], sol: [ground.material, dirtRoadMat], feuilles: arbres.feuillages, marques: [markMat] }); reflets.poser(roadMat);
  culture = creerCulture({ THREE, scene, eau: isWater, petit: !qIdx }); for (const l of lotsCulture.splice(0)) culture.ajouter(...l); culture.charger(statue, MODELS, CAR_CFG); usure.appliquer({ objets: [...culture.materiaux, bronzeMat] }); poserPasserelles();
  if (POIDS) preparerEclat();
  if (new URLSearchParams(location.search).get('brt') !== '0') try { brt = creerBRT({ THREE, scene, ligne: ligneBRT, canvasTex, mergeGeometries, ombres: Q.shadow > 0 }); } catch (e) { console.error('BRT', e); }
  garees = creerGarees({ THREE, scene, modele: MODELS.t_maz, max: qIdx ? 40 : 26 }); for (const l of lotsGarees.splice(0)) garees.ajouter(...l);
  tunnel = creerTunnel({ THREE, scene, beton: concreteMat, canvasTex, sun, hemi }); percer(THREE, [ground.material, sideMat, sandEdgeMat, parkMat, usure.ombreMat]);
  for (const [f, ok] of [['realisme.js', m => { realisme = m.appliquerRealisme({ THREE, renderer, scene, camera, composer, sun, hemi, sunDir, qualite: qIdx, roadMat, sideMat, bldMat, markMat, ground, murs: [houseMat], feuillages: arbres.feuillages, hauteurSol: 0.02, MODELS, sable: 0, sans: ['feux'] }); }], ['course-son.js', m => { creerSons = m.creerSons; }], ['course-decor.js', m => { creerDecor = m.creerDecor; }]])
    try { ok(await import(`./${f}?v=22`).catch(() => import(`./${f}?v=19&encore`))); } catch (e) { console.error(f, e); } // the game still runs without them

  for (const m of Object.values(MODELS)) reposer(m); // le vernis de realisme.js a pu copier les matieres peintes
  phares = creerPhares({ THREE, scene, qualite: qIdx, renderer });
  setPlayerCar('ferrari');
  // ?lieu=lat,lon&cap=deg&ambiance=n : partager un endroit precis de Dakar par un simple lien
  const url = new URLSearchParams(location.search), lieu = (url.get('lieu') || '').split(',').map(Number);
  if (url.has('ambiance')) modeIdx = clamp(+url.get('ambiance') | 0, 0, MODES.length - 1);
  else if (futur) { Object.assign(MODES[1], { name: 'Dakar 2133', hdr: 'ville-2133', ciel: cielJour('d2133'), elev: 36, sun: 8, sunC: 0xffeacb, brume: [0.42, 0.44, 0.46], dens: 0.0034, exp: 0.6, amb: 0.48, fond: 0.95, hemiC: [0xcfd8e0, 0xb8a284] }); modeIdx = 1; }
  applyMode();
  if (lieu.length === 2 && lieu.every(Number.isFinite)) spawnAt(...ll(lieu[0], lieu[1]));
  else spawnAt(CITIES[1].p[0], CITIES[1].p[1]);
  if (url.has('cap')) player.h = THREE.MathUtils.degToRad(+url.get('cap'));
  window.DOW = { get futur() { return futur; }, get cite() { return cite; }, camera, scene, surfaceY, solPieton, roads, troncons, enLigne, mesure, missions, boutique, story, police: { get liste() { return cops; }, get n() { return wanted; }, set n(v) { clearWanted(); if (v) addWanted(v); } }, CHARGE, volant, regard, chunks, casser() { player.hp = 0; }, jour(n) { nouveauJour(n); heureCourse = 'jour'; ambCourse = true; applyMode(); }, lumiere(h) { heureCourse = h; ambCourse = true; applyMode(); }, get bilanVolume() { return BILAN; }, get kit() { return KIT && KIT.bilan; }, kitBrut: KIT, ronds: RONDS, roads, horsEau, eauProfonde, enMer, get noyade() { return noyade; }, get brt() { return brt; }, ligneBRT, voir(x, z) { ground.position.x = x; ground.position.z = z; updateChunks(x, z); processQueue(400); relief.habiller(scene, sky); }, cote, plage, fauneMer, pirogues, eauVoitures, gouttes, compteMer, PARKINGS, climat, passerelles: DOW_passerelles, culture, MODELS, drapeaux, air, reflets, HOUSE_GEO, houseMat, stations: stationsSN, statGrid, rendu: { composer, bloom, grade, renderer }, player, spawnAt, ll, vue: (h, b = 0) => { skyCam = h ? [h, b] : null; }, MODELS, PROPS, scene, camera, keys, get chunks() { return chunks; }, get trafic() { return traffic; }, colliders,
    aller(m = 0, lieu) { const k = course; if (!k) return; let i = Math.round(m / PAS); if (lieu === 'tunnel') i = k.piste.P.findIndex(p => p.tun) - Math.round(m / PAS); const p = k.piste.at(i); Object.assign(player, { x: p.x, z: p.z, h: p.h, y: p.y, ya: undefined, air: 0, vx: Math.sin(p.h) * 40, vz: Math.cos(p.h) * 40, vf0: undefined }); k.prog = i; k.porte = Math.min(i + PORTE, k.arrivee); k.adv.forEach((a, j) => { a.s = (i + 4 + j * 4) * PAS; a.v = 38; }); updateChunks(p.x, p.z); processQueue(20); return i; }, // essais
    relief, profil(pas = 100) { const k = course; return k ? k.piste.P.filter((_, i) => i % Math.round(pas / PAS) === 0).map((p, i) => [i * pas, +relief.h(p.x, p.z).toFixed(1), +(100 * relief.pente(p.x, p.z, p.h)).toFixed(1)]) : null; },
    get brut() { return course; }, set nitro(v) { nitro = v; }, get images() { return renderer.info.render; }, get course() { const k = course; if (!k) return null; const L = k.arrivee - k.ligne, pr = i => clamp((i - k.ligne) / L, 0, 1); return { etat: k.etat, position: k.pos, sur: k.adv.length + 1, progres: k.etat === 'fini' ? 1 : pr(k.prog), temps: k.temps ?? k.t, vitesse: Math.round(Math.hypot(player.vx, player.vz) * 3.6), horsPiste: k.horsPiste, adversaires: k.adv.map(a => ({ nom: a.nom, progres: pr(a.s / PAS), vitesse: Math.round(a.v * 3.6) })) }; } };
  creerFoule().catch(e => console.error('passants', e)); // en arriere-plan : la ville s ouvre sans attendre
  Object.defineProperties(window.DOW, { foule: { get: () => foule }, heros: { get: () => heros }, armes: { get: () => armes }, regardPied: { get: () => [capPied, hautPied], set: v => { [capPied, hautPied] = v; sourisT = 60; } }, aPied: { get: () => aPied }, circulation: { get: () => traffic }, joueur: { get: () => player } }); window.DOW.bouton = bouton; window.DOW.touches = keys;
  const go = () => { initAudio(); chapterCard(); };
  try { garage = creerGarage({ THREE, renderer, MODELS, CAR_CFG, qualite: qIdx }); brancherGarage(THREE, garage, MODELS, mergeGeometries); } catch (e) { console.error('garage', e); }
  try { installerCourses(await import('./interface.js?v=44')); } catch (e) { console.error('interface de course', e); }
  pilote = url.get('pilote') === 'auto';
  relief.habiller(scene, sky);
  const direct = url.get('course');
  if (garage) courseUI?.brancherGarage(garage);
  ouverture.progres(0.94, 'Chargement des textures'); if (!await toutCharge()) console.warn('textures : attente trop longue'); ouverture.progres(0.98, 'Mise en lumière'); await Promise.race([preparer(scene), new Promise(r => setTimeout(r, 6000))]);
  if (TACTILE && courseUI && garage) { // l'accueil du telephone est le garage : la voiture au centre, les boutons autour
    onDuty = false; accueil = creerAccueil({ menu: document.querySelector('.menu'), fermerMenu: () => courseUI.fermerMenu(), choix: () => ({ voiture: courseUI.choix.voiture, teinte: PEINTURES.find(p => p.id === courseUI.choix.peinture)?.couleur ?? null, pseudo: reglages.pseudo }), courses: () => courseUI.ouvrirMenu({ etape: 'circuit' }), argent: () => fmt(story.money), enLigne, enJeu: () => started, reprendre,
      missions, fmt, partir: allerRouler, dessinerLieu(cv, la, lo) { const [x, z] = ll(la, lo), g = cv.getContext('2d'); g.fillStyle = '#E4E3DA'; g.fillRect(0, 0, cv.width, cv.height); drawRoads(g, x, z, 0.16, 0, cv.width, cv.height, 1400, 8); },
      qualite: { lire: () => qIdx, changer: v => { try { localStorage.setItem('dow-quality', v); } catch (e) { } location.reload(); } }, son: { lire: () => !etatM.muet, changer: v => { etatM.muet = !v; } } });
  }
  ouverture.pret({ garage, ville: go, courses: courseUI && (() => { initAudio(); retourVille = chapterCard; ouvrirCourses(); }) });
  window.DOW_PRET = true; if (TACTILE && accueil && !direct && lieu.length !== 2) { ouverture.partir(); retourVille = null; ouvrirCourses(); }
  if (direct && window.CIRCUITS.some(c => c.id === direct)) { ouverture.partir(true); lancerCourse({ circuit: direct, voiture: url.get('voiture') || (direct === 'plage' ? 'r_proto' : 'ferrari'), niveau: url.get('niveau') || 'normal', heure: url.get('heure') || 'jour' }); }
  loop();
})();

// ---------------- Mobile touch controls ----------------
// Touch buttons feed the same `keys` map as the keyboard; one-shot actions replay their key as a keydown.
if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) {
  conduite = creerConduite({ keys, volant, reveil: () => { initAudio(); if (actx && actx.state === 'suspended' && !enPause) actx.resume(); }, enCourse: () => !!course, aPied: () => !!aPied, regarder, actif: () => started && !enPause && !enAttente && !fullOpen && !busted && !missions.ratee && !noyade && !courseUI?.menuOuvert() && !auGarage() && (!course || course.etat === 'course'),
    actions: { klaxon: () => horn(), radio: () => nextStation(), vue: () => { camMode = (camMode + 1) % VUES.length; regard.a = regard.b = 0; toast(VUES[camMode]); }, phares: b => { feuxForces = !feuxForces; b.classList.toggle('mis', feuxForces); headL.visible = headR.visible = !!night || feuxForces; } } });
  $('mapwrap').addEventListener('click', () => { if (started && !enPause && !course && !fullOpen) { for (const c in keys) keys[c] = false; toggleFullMap(true); } });
  carteDoigt = creerCarteDoigt({ canevas: fullCanvas, boite: $('fullmap'), vue: fview, dessiner: drawFull, fermer: () => toggleFullMap(false), centrer: () => { fview.x = player.x; fview.z = player.z; },
    monde: ([x, z]) => { const nr = nearestRoad(x, z, 1), p = places.reduce((b, q) => { const d = Math.hypot(q.x - x, q.z - z); return d < b[0] ? [d, q] : b; }, [1e9, null])[1]; return [nr && nr.d < 60 && nr.r.name, p && p.name].filter(Boolean).join(', ') || 'Ce point'; },
    viser: p => { waypoint = p; routeT = 0; updateRoute(0); toast(route ? `Itinéraire : ${(route.len / 1000).toFixed(1).replace('.', ',')} km` : 'Repère posé'); }, aller: ([x, z]) => { clearWanted(); spawnAt(x, z); toggleFullMap(false); } });
  let savedQ = null; try { savedQ = localStorage.getItem('dow-quality'); } catch (e) { }
  if (savedQ === null) { qIdx = 0; Q = QUALITY[0]; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); } // part a la nettete de l'ecran, baisse seulement si la machine ne suit pas
  if (APPLE) renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); // iPhone et iPad : image plus nette
}
