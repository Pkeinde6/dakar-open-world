// Les passants de Dakar, repris de la version Godot. Personnages : Microsoft Rocketbox (MIT), allegees par tools/gens-web.py.
// Un maillage par personnage et par distance ; tous les mouvements sont dans une image que la carte graphique lit : une foule coute peu.
//   const foule = creerGens({ THREE, scene, camera, nombre, ombres, monde }) ; foule.charger() ; foule.maj(dt)
//   monde : { route(x, z), point(r, s), mur(x, z, r), sol(x, z), chaussee(x, z), vehicules() }
const QUI = ['male_adult_12', 'male_adult_18', 'male_adult_15', 'male_adult_04', 'construction_male_03', 'wood_male_01', 'male_child_02', 'business_female_01', 'female_adult_06', 'female_child_02'];
const POIDS = [1, 5, 6, 3, 2, 4, 3, 3, 7, 3], CLARTE = { 1: 0.22, 2: 0.70, 5: 0.48, 8: 0.17, 9: 0.13 };
export const DEBOUT = 0, MARCHE = 1, COURT = 2, SURSAUT = 3, PLONGE = 4, COLERE = 5, TOMBE = 6, LEVE = 7;
const CORPS = 0.32, PRES = 24, LOIN = 150, RENVERSE = 5.5, BLESSE = 8.5, TUE = 14, FUITE = 6; // m, m/s
const rnd = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => Math.min(b, Math.max(a, v)), ecart = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

const TISSU = /* glsl */`
uniform sampler2D relief; uniform float clarte_tissu; uniform float mains; uniform float haut; uniform float satin; uniform float uFond; varying vec3 vTissu; varying vec3 vSecond; varying float vMotif;
float dessin(vec2 q) { if (vMotif < 0.5) return 0.0; float fin = max(fwidth(q.x), fwidth(q.y)); vec2 c = fract(q) - 0.5; float d;
  if (vMotif < 1.5) { vec2 e = abs(c); d = min(abs(e.x + e.y - 0.36) - 0.05, length(c) - 0.12); }
  else if (vMotif < 2.5) { float r = length(c), a = atan(c.y, c.x); d = max(min(abs(r - 0.40) - 0.035, r - 0.17 - 0.07 * cos(a * 8.0)), 0.06 - r); }
  else { vec2 e = abs(fract(q * vec2(1.0, 0.5) + vec2(floor(fract(q.y * 0.25) * 2.0) * 0.5, 0.0)) - 0.5); d = min(abs(e.x + e.y - 0.40) - 0.045, e.x + e.y - 0.16); }
  float s = smoothstep(0.25, 0.7, fin); return (1.0 - smoothstep(-fin, fin, d)) * (1.0 - s) + s * 0.35; }
vec4 habit(vec4 c, vec2 u, out float peau, out float brillant) { float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  peau = smoothstep(0.30, 0.50, (mx - mn) / max(mx, 0.001)) * step(c.g, c.r) * step(c.b, c.g); vec2 mz = u * 2.0; float corps = step(mz.x, 1.0) * step(mz.y, 1.0);
  float bout = step(0.165, abs(mz.x - 0.5)) * (mains < 1.5 ? step(mz.y, 0.30) : step(0.835, mz.y));
  float t = step(0.001, vTissu.r + vTissu.g) * corps * (1.0 - bout) * (clarte_tissu > 0.6 ? smoothstep(0.12, 0.28, c.g) : clarte_tissu > 0.4 ? 1.0 - peau : 1.0 - smoothstep(0.0, 0.10, c.r - c.g - 0.045));
  peau *= max(1.0 - corps, bout); float m = dessin(mz * 13.0) * t, l = clamp(dot(c.rgb, vec3(0.30, 0.59, 0.11)) / clarte_tissu, 0.0, 1.5);
  vec3 k = vMotif < 1.5 ? vTissu * (1.0 + 0.22 * m) : mix(vTissu, vSecond, m); brillant = t * (vMotif > 0.5 && vMotif < 1.5 ? 0.45 + 0.25 * m : 0.0);
  return vec4(mix(c.rgb, k * l * 0.74, t) * 1.08, u.y > 0.5 ? c.a : 1.0); }
vec3 plis(vec2 u, vec3 p, vec3 n, out float lustre) { lustre = 0.15; if (u.y > 0.5) return n; vec3 r = texture2D(relief, u * vec2(1.0, 2.0)).rgb; lustre = r.b; vec2 e = (r.rg * 2.0 - 1.0) * 1.15;
  vec3 a = dFdx(p), b = dFdy(p); vec2 s = dFdx(u), t = dFdy(u); vec3 b2 = cross(b, n), a1 = cross(n, a), T = b2 * s.x + a1 * t.x, B = b2 * s.y + a1 * t.y; float g = max(dot(T, T), dot(B, B)); if (g < 1e-14) return n;
  g = inversesqrt(g) * (dot(cross(a, b), n) < 0.0 ? -1.0 : 1.0); return normalize(n + (T * e.x - B * e.y) * g); }
`;
const POSES = /* glsl */`
attribute vec4 aPose; uniform highp sampler2D poses; uniform sampler2D normales;
int suite(int a) { return a == 19 ? 8 : a == 35 ? 20 : a == 7 || a == 40 || a == 53 || a == 69 || a == 76 || a >= 83 ? a : a + 1; }
vec3 lire(sampler2D t, float r) { int a = clamp(int(r), 0, 83); return mix(texelFetch(t, ivec2(gl_VertexID, a), 0).xyz, texelFetch(t, ivec2(gl_VertexID, suite(a)), 0).xyz, r - float(a)); }
`;
const HABITS = /* glsl */`
vec3 bazin(int t) { return t == 1 ? vec3(0.10, 0.22, 0.50) : t == 2 ? vec3(0.62, 0.34, 0.07) : t == 3 ? vec3(0.05, 0.30, 0.17) : t == 4 ? vec3(0.40, 0.06, 0.13) : t == 5 ? vec3(0.30, 0.16, 0.38) : t == 6 ? vec3(0.36, 0.58, 0.72) : vec3(0.0); }
vec3 accord(int t) { return t == 1 ? vec3(0.78, 0.52, 0.10) : t == 2 ? vec3(0.25, 0.07, 0.04) : t == 3 ? vec3(0.80, 0.62, 0.16) : t == 4 ? vec3(0.82, 0.58, 0.22) : t == 5 ? vec3(0.78, 0.42, 0.30) : vec3(0.06, 0.12, 0.34); }
varying vec3 vTissu; varying vec3 vSecond; varying float vMotif;
`;
async function octets(url) { // certains serveurs decompressent deja
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const b = await r.arrayBuffer(), m = new Uint8Array(b, 0, 2);
  return m[0] === 0x1f && m[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
}
const V = '?v=1', DOSSIER = 'models/gens/';

export function creerGens({ THREE, scene, camera, nombre = 70, ombres = true, monde }) {
  const M = [], L = [], libres = [], textures = new THREE.TextureLoader(), half = THREE.DataUtils.toHalfFloat, blanc = new THREE.Matrix4(), W = new THREE.Vector3(); let moi = null, pret = false, tour = 0;
  const image = (n, srgb) => textures.loadAsync(DOSSIER + n + '.webp' + V).then(t => { t.flipY = false; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
  // ---- matiere : peau et tissus, avec ou sans mouvements
  const HEROS = QUI.length, fond = { value: 0.1 }; // fond : lumiere rendue par la rue, sans elle les visages sont trop sombres
  function habiller(q, t, r, G) {
    const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, alphaTest: 0.45, roughness: 0.9, metalness: 0 }), k = QUI.indexOf(q), u = { relief: { value: r }, clarte_tissu: { value: CLARTE[k] ?? 0.5 }, mains: { value: q.includes('female') ? 1 : 2 }, haut: { value: t.image.height < t.image.width ? 2 : 1 }, satin: { value: q === 'heros' ? 0.38 : 0 }, uFond: fond, poses: { value: G?.P }, normales: { value: G?.N } };
    if (G) m.defines = { ...m.defines, RLF_PIED: 1 };
    m.customProgramCacheKey = () => 'gens' + !!G;
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); const T = 'int z = int(aPose.z + 0.5); vTissu = bazin(z % 8); vSecond = accord(z % 8); vMotif = float((z / 8) % 4);';
      s.vertexShader = HABITS + (G ? POSES : '') + s.vertexShader.replace('#include <beginnormal_vertex>', G ? `${T} vec3 pP = lire(poses, aPose.x), pN = lire(normales, aPose.x); if (aPose.w > 0.004) { pP = mix(pP, lire(poses, aPose.y), aPose.w); pN = mix(pN, lire(normales, aPose.y), aPose.w); } vec3 objectNormal = normalize(pN * 2.0 - 1.0);` : 'vTissu = vSecond = vec3(0.0); vMotif = 0.0; vec3 objectNormal = normal;').replace('#include <begin_vertex>', G ? 'vec3 transformed = pP;' : 'vec3 transformed = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n' + TISSU).replace('#include <map_fragment>', 'float gPeau, gBrille, gLustre; diffuseColor *= habit(texture2D(map, vMapUv * vec2(1.0, haut)), vMapUv, gPeau, gBrille);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uFond * (1.0 + 0.6 * gPeau);')
        .replace('#include <normal_fragment_maps>', 'normal = plis(vMapUv, -vViewPosition, normal, gLustre);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(clamp(0.92 - gBrille * 0.45 - satin, 0.35, 0.95), 0.52, gPeau);'); };
    return m;
  }
  const profondeur = (G) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.defines = { RLF_PIED: 1 }; m.customProgramCacheKey = () => 'gensOmbre';
    m.onBeforeCompile = (s) => { s.uniforms.poses = { value: G.P }; s.vertexShader = POSES + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = lire(poses, aPose.x);'); }; return m; };
  // ---- fichiers
  function lire(b) {
    const n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), { nv, ni, np, lo, hi } = j; let o = 4 + n;
    const I = new Uint16Array(b, o, ni); o += ni * 2 + (ni % 2) * 2; const U = new Float32Array(b, o, nv * 2); o += nv * 8;
    const m = 3 * np * nv, bas = new Uint8Array(b, o, m), haut = new Uint8Array(b, o + m, m), dn = new Uint8Array(b, o + 2 * m, m), P = new Uint16Array(np * nv * 4), N = new Uint8Array(np * nv * 4), base = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), a = new Uint16Array(nv), c = new Uint8Array(nv);
    for (let x = 0; x < 3; x++) { a.fill(0); c.fill(0); const e = (hi[x] - lo[x]) / 65535; for (let k = 0; k < np; k++) for (let i = 0, s = (x * np + k) * nv, d = k * nv * 4 + x; i < nv; i++, s++, d += 4) { a[i] += bas[s] | haut[s] << 8; c[i] += dn[s]; const v = lo[x] + a[i] * e; P[d] = half(v); N[d] = c[i]; if (!k) { base[i * 3 + x] = v; nor[i * 3 + x] = c[i] / 127.5 - 1; } } }
    const T = (d, t) => { const q = new THREE.DataTexture(d, nv, np, THREE.RGBAFormat, t); q.needsUpdate = true; return q; }, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(base, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U.slice(), 2)); g.setIndex(new THREE.BufferAttribute(I.slice(), 1));
    return { g, P: T(P, THREE.HalfFloatType), N: T(N, THREE.UnsignedByteType), pas: j.pas };
  }
  const tenues = {}; const tenue = (q) => tenues[q] ||= monde.net || q === 'heros' ? Promise.all([image(q + '_net', true), image(q + '_net_relief')]).catch(() => Promise.all([image(q, true), image(q + '_relief')])) : Promise.all([image(q, true), image(q + '_relief')]);
  let heros = 0; // le heros : memes gestes que male_adult_12, sa combinaison blanche et marine
  async function vetirHeros(e) { const [t, r] = await tenue('heros'), g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) g.setAttribute(n, e.p.geometry.attributes[n]); g.setIndex(e.p.geometry.index); const pose = new THREE.InstancedBufferAttribute(new Float32Array(8), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aPose', pose);
    const m = new THREE.InstancedMesh(g, habiller('heros', t, r, e.G), 2); m.frustumCulled = false; m.count = 0; m.castShadow = ombres; m.receiveShadow = true; m.customDepthMaterial = profondeur(e.G); m.name = 'gens_heros'; scene.add(m); M[HEROS] = { ...e, p: m, pP: pose }; heros = HEROS; }
  async function charger1(k) {
    const q = QUI[k], [[t, r], bp, bl] = await Promise.all([tenue(q), octets(DOSSIER + q + '_p.bin.gz' + V), octets(DOSSIER + q + '_l.bin.gz' + V)]), e = { pas: null };
    for (const [n, b, max] of [['p', bp, 24], ['l', bl, 40]]) { const G = lire(b), pose = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage); G.g.setAttribute('aPose', pose); if (G.pas) e.pas = G.pas;
      const m = new THREE.InstancedMesh(G.g, habiller(q, t, r, G), max); m.frustumCulled = false; m.count = 0; m.castShadow = ombres && n === 'p'; m.receiveShadow = true; m.customDepthMaterial = profondeur(G); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.name = 'gens_' + q + n; scene.add(m); e[n] = m; e[n + 'P'] = pose; if (n === 'p') e.G = G; }
    e.pas ||= [1.4, 2.4]; if (!Array.isArray(e.pas)) e.pas = Object.values(e.pas); M[k] = e; for (let i = 0; i < POIDS[k]; i++) libres.push(k); pret = true; if (!k) try { await vetirHeros(e); } catch (err) { console.warn('tenue du heros', err); }
  }
  async function charger() { for (const k of [0, 8, 2, 1, 5, 6, 3, 9, 7, 4]) try { await charger1(k); await new Promise(r => setTimeout(r, 60)); } catch (e) { console.warn('personnage', QUI[k], e); } return M.filter(Boolean).length; }
  // quelqu un d assis ou a moto : simple maillage, origine aux hanches
  async function assis(q, pose) {
    const [[t, r], b] = await Promise.all([tenue(q), octets(`${DOSSIER}${q}_${pose}.bin.gz${V}`)]), d = new DataView(b), nv = d.getUint32(0, true), ni = d.getUint32(4, true), f = (o, n) => new Float32Array(b.slice(o, o + n * 4)), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(f(8, nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(f(8 + nv * 12, nv * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(f(8 + nv * 24, nv * 2), 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(8 + nv * 32, 8 + nv * 32 + ni * 2)), 1));
    const m = new THREE.Mesh(g, habiller(q, t, r, null)); m.castShadow = ombres; return m;
  }
  // ---- une personne
  const tisser = (q) => { const R = [2, 5, 8, 9].includes(q) ? Math.floor(rnd(0, 7)) : q === 1 ? [0, 1, 3, 4, 0][Math.random() * 5 | 0] : 0; return R + 8 * (R && q === 2 ? Math.random() * 2 | 0 : R && q > 7 ? [0, 1, 2, 2, 3, 3][Math.random() * 6 | 0] : 0); };
  const naitre = (x, z, h, q) => { const p = { q, tissu: tisser(q), ech: rnd(0.96, 1.05), gr: Math.random(), x, z, h, y: monde.sol(x, z), mode: DEBOUT, t: rnd(0, 9), av: DEBOUT, tav: 0, k: 0, kd: 0.2, ph: Math.random(), vit: 0, r: null, calme: 0, fache: 0, vx: 0, vz: 0, reste: 0, haut: 0, bloque: 0, d: 0, x0: x, z0: z, h0: h }; return p; };
  const passer = (p, m, d = 0.2) => { if (p.mode === m) return; p.av = p.mode; p.tav = p.t; p.mode = m; p.t = 0; p.k = 1; p.kd = d; };
  function rangee(p, mode, t) {
    if (mode === MARCHE) return 8 + p.ph * 11.99; if (mode === COURT) return 20 + p.ph * 15.99; if (mode === SURSAUT) return 36 + Math.min(t / 0.53, 1) * 3.99;
    if (mode === TOMBE) return 70 + Math.min(t / 0.9, 1) * 5.99; if (mode === LEVE) return 77 + Math.min(t / 2.7, 1) * 5.99; if (mode === PLONGE) return 41 + (Math.min(t / 0.85, 1) * 11 + lim((t - 0.85) / 1.85, 0, 1) * 12) * 0.5213;
    const c = mode === COLERE, x = (t * (c ? 7.5 : 6.5) + p.gr * 62) % 62, y = x > 31 ? 62 - x : x; return c ? 54 + y / 2.07 : y / 4.43;
  }
  // ---- le monde autour d elle
  let B = []; // caisses des vehicules : x, z, avant (fx, fz), demi longueur, demi largeur, vitesse (vx, vz), frappe
  function caisses() { B = monde.vehicules().map(c => ({ x: c.x, z: c.z, y: c.y || 0, fx: Math.sin(c.h), fz: Math.cos(c.h), L: c.L / 2, l: c.l / 2, vx: c.vx || 0, vz: c.vz || 0, v: Math.hypot(c.vx || 0, c.vz || 0), frappe: !!c.frappe })); }
  function hors(x, z) { // jamais dans une caisse
    for (const c of B) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz > 60) continue; const a = dx * c.fx + dz * c.fz, b = dx * c.fz - dz * c.fx, ea = c.L + CORPS - Math.abs(a), eb = c.l + CORPS - Math.abs(b); if (ea <= 0 || eb <= 0) continue;
      if (eb < ea || c.v > 2) { const s = (b < 0 ? -1 : 1) * eb; x += c.fz * s; z -= c.fx * s; } else { const s = (a < 0 ? -1 : 1) * ea; x += c.fx * s; z += c.fz * s; } }
    return [x, z];
  }
  const dedans = (x, z) => { const q = hors(x, z); return q[0] !== x || q[1] !== z; };
  const grille = new Map(), cle = (x, z) => Math.floor(x / 3) * 65536 + Math.floor(z / 3);
  function voisin(p, x, z, r) { const a = Math.floor(x / 3), b = Math.floor(z / 3); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of grille.get((a + i) * 65536 + b + j) || []) if (o !== p) { const d = (o.x - x) ** 2 + (o.z - z) ** 2; if (d < r * r && d < (o.x - p.x) ** 2 + (o.z - p.z) ** 2) return o; } return null; } // il peut toujours s eloigner de quelqu un
  const libre = (x, z, r = CORPS) => !monde.mur(x, z, r);
  function bouger(p, dx, dz) { // contre un mur il glisse le long ; rend vrai s il avance
    if (dx * dx + dz * dz < 1e-9) return true;
    for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) { if (!a && !b) continue; const x = p.x + a, z = p.z + b; if (libre(x, z) && !dedans(x, z) && !voisin(p, x, z, 0.5)) { p.x = x; p.z = z; return true; } } return false;
  }
  function voie(p, ux, uz, D) { for (let d = 0.4; d < D + 0.3; d += 0.4) { const e = Math.min(d, D); if (!libre(p.x + ux * e, p.z + uz * e, 0.25)) return false; } return true; }
  const tourner = (p, h, f) => { p.h += ecart(p.h, h) * Math.min(1, f); };
  function danger(p) { // vehicule qui arrive sur elle : [ou aller, distance, temps, vitesse]
    for (const c of B) { if (c.v < 1.5) continue; const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 3600) continue; const fx = c.vx / c.v, fz = c.vz / c.v, a = dx * fx + dz * fz, b = dx * fz - dz * fx, large = c.l + CORPS + 0.35 + lim(c.v * 0.015, 0, 0.5);
      if (a < -c.L - 0.4 || a > c.L + 1.2 + c.v * 1.3 || Math.abs(b) > large) continue; const t = Math.max(0, a - c.L) / c.v;
      for (const s of b >= 0 ? [1, -1] : [-1, 1]) { const l = s * large - b, ux = fz * Math.sign(l), uz = -fx * Math.sign(l); if (voie(p, ux, uz, Math.abs(l))) return [ux, uz, Math.abs(l), t, c.v]; }
      return [0, 0, 0, t, c.v]; } return null;
  }
  function renverser(p, vx, vz, v) { // blesse ou tue selon la vitesse ; rien de sanglant
    const n = Math.hypot(vx, vz) || 1, e = Math.min(2 + v * 0.45, 10); p.vx = vx / n * e; p.vz = vz / n * e; p.haut = Math.min(0.12 + v * 0.02, 0.55); passer(p, TOMBE, 0.08); p.h = Math.atan2(-vx, -vz); p.reste = v < BLESSE ? rnd(2, 4) : v < TUE ? rnd(18, 30) : Infinity; bilan.renverses++; if (p.reste === Infinity) bilan.tues++;
    for (const o of L) if (o !== p && o.mode < TOMBE && o.mode !== PLONGE && Math.hypot(o.x - p.x, o.z - p.z) < 16 && Math.random() < 0.7) { o.fache = rnd(5, 9); o.vers = p; passer(o, COLERE, 0.3); }
  }
  function chute(p, dt) {
    if (p.mode === LEVE) { if (p.t > 2.7) { p.fache = rnd(4, 8); passer(p, COLERE, 0.3); } return; }
    const x = p.x + p.vx * dt, z = p.z + p.vz * dt; if (libre(x, z, 0.45)) { p.x = x; p.z = z; } else p.vx = p.vz = 0; const f = Math.exp(-(p.t > 0.5 ? 4 : 1.2) * dt); p.vx *= f; p.vz *= f;
    if (p.t > 1) for (const c of B) if (c.frappe && c.v > 4 && Math.abs((p.x - c.x) * c.fx + (p.z - c.z) * c.fz) < c.L && Math.abs((p.x - c.x) * c.fz - (p.z - c.z) * c.fx) < c.l) { if (p.reste !== Infinity) bilan.tues++; p.reste = Infinity; }
    if (p.t > 1) { p.reste -= dt; if (p.reste < 0 && !dedans(p.x, p.z)) passer(p, LEVE, 0.15); }
  }
  const bilan = { renverses: 0, tues: 0, plongeons: 0, fuites: 0, murs: 0 };
  function frapper(p) { for (const c of B) { if (!c.frappe || c.v < RENVERSE) continue; const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx * c.fx + dz * c.fz) < c.L + 0.2 && Math.abs(dx * c.fz - dz * c.fx) < c.l + 0.12) { renverser(p, c.vx + (dx * c.fz - dz * c.fx > 0 ? c.fz : -c.fz) * c.v * 0.25, c.vz + (dx * c.fz - dz * c.fx > 0 ? -c.fx : c.fx) * c.v * 0.25, c.v); monde.percute?.(c.v, p); return true; } } return false; }
  function avancer(p, dt) {
    p.t += dt; p.tav += dt; if (p.k > 0) p.k = Math.max(0, p.k - dt / p.kd);
    if (p.mode >= TOMBE) return chute(p, dt); if (frapper(p)) return;
    if (p.mode === PLONGE) { const f = t => Math.min(t / 0.52, 1) * 0.88 + 0.12 * (1 - (1 - lim((t - 0.52) / 0.35, 0, 1)) ** 2), e = p.saut * (f(p.t) - f(p.t - dt)); bouger(p, p.ux * e, p.uz * e); tourner(p, Math.atan2(p.ux, p.uz), dt * 22); if (p.t > 2.7) { p.fache = rnd(3.5, 6.5); passer(p, COLERE, 0.3); } return sortirCaisse(p); }
    const g = danger(p); let vise = null, v = 0;
    if (g) { p.calme = 1.2 + p.gr; const [ux, uz, l, t, vc] = g;
      if (l && vc > 6 && l > 0.25 && t < l / Math.max(p.vit, 3.2) + 0.12) { const D = lim(l + 1 + p.gr, 2.4, 3.6); if (voie(p, ux, uz, D + 0.6)) { p.ux = ux; p.uz = uz; p.saut = D; p.fache = 0; passer(p, PLONGE, 0.1); bilan.plongeons++; return; } }
      if (l) { vise = [ux, uz]; v = FUITE; if (!p.peur) { p.peur = true; bilan.fuites++; if (t > l / FUITE + 0.55 && p.gr < 0.6) passer(p, SURSAUT, 0.08); } if (p.mode === SURSAUT && p.t < 0.45) v = 0; } }
    else if (p.calme > 0) { p.calme -= dt; if (p.calme <= 0) p.peur = false; }
    if (!vise && p.fache > 0) { p.fache -= dt; passer(p, COLERE, 0.3); const c = p.vers || monde.joueur(); tourner(p, Math.atan2(c.x - p.x, c.z - p.z), dt * 5); p.vit = 0; if (p.fache <= 0) p.vers = null; return sortirCaisse(p); }
    if (!vise && p.calme <= 0) {
      if (p.r) { // marche le long de sa rue
        const [x, z, h] = monde.point(p.r, lim(p.s, 0, p.r.len)), ox = x - Math.cos(h) * p.off, oz = z + Math.sin(h) * p.off, dx = ox - p.x, dz = oz - p.z, d = Math.hypot(dx, dz); if (d < 2.2) { p.s += p.sens * p.allure * dt * 1.15; if (p.s < 0.5 || p.s > p.r.len - 0.5) p.sens = -p.sens; } if (d > 0.4) { vise = [dx / d, dz / d]; v = p.allure; }
      } else { const dx = p.x0 - p.x, dz = p.z0 - p.z, d = Math.hypot(dx, dz); if (d > 0.35) { vise = [dx / d, dz / d]; v = 1.3; } else tourner(p, p.h0, dt * 3); }
    }
    p.vit += lim(v - p.vit, -dt * 12, dt * (v > 3 ? 14 : 4)); if (vise) { p.dir = vise; tourner(p, Math.atan2(vise[0], vise[1]), dt * (v > 3 ? 12 : 5)); }
    if (p.vit > 0.05 && p.dir) { if (bouger(p, p.dir[0] * p.vit * dt, p.dir[1] * p.vit * dt)) p.bloque = Math.max(0, p.bloque - dt); else { p.vit *= 0.6; p.bloque += dt; if (p.bloque > 0.8) { p.bloque = 0; if (p.r) { p.sens = -p.sens; p.s = lim(p.s + p.sens * 3, 0, p.r.len); } else { p.x0 = p.x; p.z0 = p.z; } } } }
    allure(p, dt); sortirCaisse(p);
  }
  function allure(p, dt) { if (p.mode === SURSAUT && p.t < 0.45) return; const m = p.vit > 2.6 ? COURT : p.vit > 0.12 ? MARCHE : DEBOUT; passer(p, m, 0.18); const e = M[p.q].pas; if (m === MARCHE) p.ph = (p.ph + p.vit * dt / (e[0] * p.ech)) % 1; else if (m === COURT) p.ph = (p.ph + p.vit * dt / (e[1] * p.ech)) % 1; }
  function sortirCaisse(p) { const q = hors(p.x, p.z); if ((q[0] !== p.x || q[1] !== p.z) && libre(q[0], q[1], 0.2)) { p.x = q[0]; p.z = q[1]; } const m = monde.mur(p.x, p.z, 0.2); if (m) { p.x += m[0]; p.z += m[1]; bilan.murs++; } }
  // ---- peupler autour du joueur
  function placer(premier) {
    const J = monde.joueur(), a = rnd(0, 6.283), d = premier ? rnd(12, LOIN * 0.8) : rnd(75, LOIN * 0.95), n = monde.route(J.x + Math.sin(a) * d, J.z + Math.cos(a) * d); if (!n) return; const r = n.r, s = n.s, cote = Math.random() < 0.5 ? 1 : -1, off = (r.w / 2 + (r.side > 1.1 ? rnd(0.55, Math.min(r.side - 0.4, 2.6)) : rnd(0.4, 0.9))) * cote, [x, z, h] = monde.point(r, s), px = x - Math.cos(h) * off, pz = z + Math.sin(h) * off;
    const vu = Math.hypot(px - camera.position.x, pz - camera.position.z); if (!premier && vu < 70 || vu > LOIN + 20 || !bon(px, pz)) return;
    if (Math.random() < 0.55) { const p = naitre(px, pz, h, tirer()); Object.assign(p, { r, s, off, sens: Math.random() < 0.5 ? 1 : -1, allure: rnd(1.0, 1.5) }); L.push(p); return; }
    const g = 1 + (Math.random() < 0.55) + (Math.random() < 0.2), a0 = rnd(0, 6.283); for (let k = 0; k < g; k++) { const u = a0 + 6.283 * k / g, R = g > 1 ? 0.52 : 0, qx = px + Math.sin(u) * R, qz = pz + Math.cos(u) * R; if (bon(qx, qz)) L.push(naitre(qx, qz, u + Math.PI + rnd(-0.3, 0.3), tirer())); } // seuls, a deux ou a trois : ils se parlent
  }
  const bon = (x, z) => libre(x, z, 0.4) && !monde.chaussee(x, z) && !dedans(x, z) && !L.some(p => Math.abs(p.x - x) < 0.8 && Math.abs(p.z - z) < 0.8), tirer = () => libres[Math.random() * libres.length | 0];
  function descendre(x, z, h, vers, force = 0) { // un conducteur sort de sa voiture ; null s il n y a pas la place
    if (!pret) return null; const H = [1, 2, 3, 5].filter(k => M[k]); if (!H.length || !libre(x, z) || dedans(x, z)) return null; const p = naitre(x, z, h, H[Math.random() * H.length | 0]); p.vers = vers; L.push(p); if (force > TUE) { p.mode = LEVE; renverser(p, Math.sin(h), Math.cos(h), BLESSE + 1); } else { p.mode = COLERE; p.fache = rnd(14, 22); } return p;
  }
  function peupler(taux) {
    const J = monde.joueur(), n = Math.round(nombre * taux); for (let i = L.length - 1; i >= 0; i--) if (Math.hypot(L[i].x - J.x, L[i].z - J.z) > LOIN + 40) L.splice(i, 1);
    const neuf = !L.some(p => Math.hypot(p.x - J.x, p.z - J.z) < 60); for (let k = 0; k < (neuf ? 60 : 4) && L.length < n; k++) placer(neuf);
  }
  // ---- dessin
  const O = new THREE.Object3D();
  function dessiner() {
    for (const e of M) if (e) e.p.count = e.l.count = 0; camera.getWorldDirection(W); const c = camera.position;
    for (const p of moi ? [...L, moi] : L) { if (p.cache) continue; const e = M[p.q], dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if (d > LOIN || d > 9 && dx * W.x + dz * W.z < -4) continue; let n = d < PRES || p === moi ? 'p' : 'l'; if (n === 'p' && e.p.count >= 24) n = 'l'; const m = e[n], i = m.count; if (i >= m.instanceMatrix.count) continue;
      let y = p.y; if (p.mode === TOMBE && p.t < 0.58) y += p.haut * 4 * (p.t / 0.58) * (1 - p.t / 0.58); O.position.set(p.x, y, p.z); O.rotation.y = p.h; O.scale.setScalar(p.ech); O.updateMatrix(); m.setMatrixAt(i, O.matrix); e[n + 'P'].setXYZW(i, rangee(p, p.mode, p.t), rangee(p, p.av, p.tav), p.tissu, p.k); m.count = i + 1; }
    for (const e of M) if (e) for (const n of 'pl') { e[n].visible = e[n].count > 0; if (e[n].count) { e[n].instanceMatrix.needsUpdate = true; e[n + 'P'].needsUpdate = true; } }
  }
  function maj(dt, taux = 1) {
    if (!pret) return; dt = Math.min(dt, 0.05); tour++; caisses(); fond.value = monde.nuit?.() ? 0.02 : 0.1; if (tour % 12 === 1) peupler(taux);
    grille.clear(); for (const p of moi ? [...L, moi] : L) { const k = cle(p.x, p.z), g = grille.get(k); if (g) g.push(p); else grille.set(k, [p]); }
    const J = monde.joueur(); for (let i = 0; i < L.length; i++) { const p = L[i], d = Math.abs(p.x - J.x) + Math.abs(p.z - J.z); if (d > 70) { if ((i + tour) % 3) continue; avancer(p, dt * 3); } else avancer(p, dt); if (d < 70 ? (i + tour) % 4 === 0 : true) p.y = monde.sol(p.x, p.z); }
    dessiner();
  }
  return { charger, maj, assis, descendre, bouger, passer, allure, tourner, frapper, chute, renverser, naitre, libre, dedans, bilan, DEBOUT, TOMBE, L, voitures: () => monde.vehicules(), get pret() { return pret; }, get heros() { return heros; }, get moi() { return moi; }, set moi(p) { moi = p; }, vider() { L.length = 0; }, surLaRoute: () => L.filter(p => p.mode < TOMBE ? monde.chaussee(p.x, p.z) : true) };
}

// ---- motos : Jakarta de Chenzoss, moto de e-restrepo1114 (CC BY), avec conducteur et passager
export async function chargerMoto(THREE, foule, nom, sieges, ombres, teintes = [0xffffff]) {
  const [b1, b0, t] = await Promise.all([octets(`${DOSSIER}${nom}.bin.gz${V}`), octets(`${DOSSIER}${nom}_loin.bin.gz${V}`), new THREE.TextureLoader().loadAsync(`${DOSSIER}${nom}.webp${V}`)]); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const forme = (b) => { const d = new DataView(b), v = d.getUint32(0, true), k = d.getUint32(4, true); let o = 8; const g = new THREE.BufferGeometry(), P = new Float32Array(b.slice(o, o += v * 12)), N = new Int8Array(b.slice(o, o + v * 3)); o += v * 3 + (4 - v * 3 % 4) % 4; const U = new Float32Array(b.slice(o, o += v * 8)), C = new Uint8Array(b.slice(o, o += v * 4)), I = new Uint32Array(b.slice(o, o + k * 4));
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; }, g = forme(b1), gl = forme(b0);
  const peindre = (map) => teintes.map(c => { const m = new THREE.MeshStandardMaterial({ map, roughness: 0.5, metalness: 0 }); m.name = nom; const uT = { value: new THREE.Color(c) }; m.onBeforeCompile = s => { s.uniforms.uTeinteM = uT; s.vertexShader = 'attribute vec4 aC; varying vec4 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = aC;'); s.fragmentShader = 'varying vec4 vC; uniform vec3 uTeinteM;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vC.rgb * mix(vec3(1.0), uTeinteM, step(0.95, vC.a));').replace('#include <roughnessmap_fragment>', 'float me = step(0.4, vC.a) * step(vC.a, 0.6), roughnessFactor = mix(vC.a > 0.85 ? 0.32 : 0.75, 0.34, me);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = me * 0.7;'); }; return m; }), peints = peindre(t), peintsLoin = peindre(null), m = peints[0];
  const G = new THREE.Group(), caisse = new THREE.Mesh(g, m), loin = new THREE.Mesh(gl, peintsLoin[0]); caisse.castShadow = ombres; loin.visible = false; G.add(caisse, loin); G.userData.lod = (moto, d) => { const [a, b, ...x] = moto.children; a.visible = d < 28; b.visible = d >= 28 && d < 260; for (const q of x) q.visible = d < 260; }; g.computeBoundingBox(); G.userData.size = new THREE.Vector3(0.72, 1.7, g.boundingBox.max.z * 2);
  const qui = [['male_adult_12', 'male_adult_18', 'male_adult_04', 'wood_male_01'], ['male_adult_12', 'male_adult_18', 'female_adult_06', 'business_female_01']], tous = await Promise.all(['moto', 'passager'].map((p, i) => Promise.all(qui[i].map(q => foule.assis(q, p))))); // un equipage tire au hasard par moto
  G.userData.equipage = (moto) => { const c = Math.random() * peints.length | 0; moto.children[0].material = peints[c]; moto.children[1].material = peintsLoin[c]; const eq = moto.userData.gens ||= []; for (const x of eq) moto.remove(x); eq.length = 0; const a = Math.random() * 4 | 0, b2 = Math.random() < 0.6 ? (a + 1 + (Math.random() * 3 | 0)) % 4 : -1; for (const [i, q] of [[0, a], [1, b2]]) if (q >= 0) { const x = tous[i][q].clone(); x.position.set(...sieges[i]); x.userData.deRoue = true; moto.add(x); eq.push(x); } };
  return G;
}
