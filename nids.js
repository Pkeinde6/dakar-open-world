// Chaussee abimee : nids-de-poule et eaux stagnantes. Une seule petite table, lue par le dessin de la route et par la conduite :
// un trou visible est un trou qui secoue. Une case de 11 m contient au plus un trou, entierement dans la case.
const N = 64, CASE = 11, RMAX = 4.4, T = new Uint8Array(N * N * 8);
{ let s = 20240404; const al = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < N * N; i++) { const o = i * 4, k = al(), g = al(); T[o] = al() * 255; T[o + 1] = al() * 255;
    if (k < 0.05) { T[o + 3] = 128; T[o + 2] = (0.75 + g * g * 1.15) / RMAX * 255; } else if (k < 0.1) { T[o + 3] = 255; T[o + 2] = (1.2 + g * 1.5) / RMAX * 255; } }
  for (let i = N * N; i < 2 * N * N; i++) { const k = al(); T[i * 4] = k < 0.7 ? 0 : k < 0.94 ? 72 : 150; } } // sec, puis flaque ; seconde moitie : etat des rues par carre de 88 m (neuf, use, abime)
const QUARTIER = CASE * 8;
export function etatRue(x, z) { return T[(N * N + (Math.floor(z / QUARTIER) % N + N) % N * N + (Math.floor(x / QUARTIER) % N + N) % N) * 4] / 255; }
export function tableNids(THREE) { const t = new THREE.DataTexture(T, N, N * 2, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
const r = { p: 0, eau: false };
// profondeur (0 a 1) sous le point (x, z)
export function nid(x, z) {
  const cx = Math.floor(x / CASE), cz = Math.floor(z / CASE), o = ((cz % N + N) % N * N + (cx % N + N) % N) * 4; r.p = 0; r.eau = false; if (!T[o + 3]) return r; if (etatRue((cx + 0.5) * CASE, (cz + 0.5) * CASE) < 0.2 + 0.5 * (T[o] % 16) / 16) return r;
  const a = T[o] / 255, b = T[o + 1] / 255, R = T[o + 2] / 255 * RMAX, m = 1 - 2 * R / CASE, dx = x - (cx + 0.5 + (a - 0.5) * m) * CASE, dz = z - (cz + 0.5 + (b - 0.5) * m) * CASE, c = Math.cos(a * 40), s = Math.sin(a * 40);
  const q = Math.hypot(c * dx - s * dz, (s * dx + c * dz) * 1.3) / R; if (q >= 0.95) return r; r.eau = T[o + 3] > 200; const t = Math.min(1, (0.95 - q) / 0.35); r.p = t * t * (3 - 2 * t); return r;
}
// GLSL : nidQ < 1 dans le trou, nidE = 1 pour une flaque, nidD = direction vers le bord
export const NID_GLSL = `float nidQ = 9., nidE = 0., nidR = 1.; vec2 nidD = vec2(0.); { vec2 k = floor(vUs.xz / ${CASE}.), u = (mod(k, ${N}.) + .5) / vec2(${N}., ${2 * N}.); vec4 h = texture2D(uNid, u); if (h.a > .1 && texture2D(uNid, vec2(0., .5) + (mod(floor((k + .5) / 8.), ${N}.) + .5) / vec2(${N}., ${2 * N}.)).r >= .2 + .5 * mod(floor(h.r * 255. + .5), 16.) / 16.) { float R = h.b * ${RMAX}; vec2 d = vUs.xz - (k + .5 + (h.rg - .5) * (1. - 2. * R / ${CASE}.)) * ${CASE}.; float A = h.r * 40., c = cos(A), s = sin(A);
      vec4 n = texture2D(uUs, vUs.xz / 9.7), m = texture2D(uUs, vUs.zx / 2.9); nidE = step(.8, h.a); nidR = R; nidQ = length(vec2(c * d.x - s * d.y, (s * d.x + c * d.y) * 1.3)) / R + (n.g - .5) * .75 + (m.g - .5) * mix(.5, .16, nidE); nidD = d / (length(d) + 1e-3); } }\n`;
// GLSL (sommets) : etat de la rue, adouci d'un carre a l'autre
export const ETAT_GLSL = `float etC(vec2 c) { return texture2D(uNid, vec2(0., .5) + (mod(c, ${N}.) + .5) / vec2(${N}., ${2 * N}.)).r; }
float etatRue(vec2 p) { p = p / ${QUARTIER}. - .5; vec2 i = floor(p), f = smoothstep(.25, .75, p - i); return mix(mix(etC(i), etC(i + vec2(1., 0.)), f.x), mix(etC(i + vec2(0., 1.)), etC(i + 1.), f.x), f.y); }\n`;
