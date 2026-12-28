// Le bord de mer de Dakar : distance au rivage dans une texture, puis eau turquoise, vagues et ecume cote mer, sable mouille, plages claires et roches cote terre.
import * as THREE from 'three';
const X0 = -11600, Z0 = -14600, PAS = 8, NX = 2600, NZ = 2300, MAX = 124;
const uC = { value: null }, uZ = { value: new THREE.Vector4(X0, Z0, 1 / (NX * PAS), 1 / (NZ * PAS)) }, uT = { value: 0 };
const pince = (v, a, b) => Math.max(a, Math.min(b, v)), lisse = (a, b, v) => { const t = pince((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// mer(x, z) : direction du large (pente de la distance au rivage), null si le rivage est trop loin ; objet reutilise
// point(j, av, large, rayon) : lieu a `av` metres devant la voiture j { x, z, h }, a `large` metres du bord, en mer tout autour sur `rayon` ; null sinon
export function lieuxDeMer(terre) {
  const cap = { x: 0, z: 0 }, lieu = { x: 0, z: 0, h: 0 };
  const mer = (x, z) => { const e = 24, dx = terre(x - e, z) - terre(x + e, z), dz = terre(x, z - e) - terre(x, z + e), l = Math.hypot(dx, dz); if (l < 1) return null; cap.x = dx / l; cap.z = dz / l; return cap; };
  function point(j, av, large, rayon = 4) {
    const m0 = mer(j.x, j.z); if (!m0) return null; let tx = -m0.z, tz = m0.x; const sx = Math.sin(j.h), sz = Math.cos(j.h); if (tx * sx + tz * sz < 0) { tx = -tx; tz = -tz; } const k = lisse(0.2, 0.8, tx * sx + tz * sz); tx = sx + (tx - sx) * k; tz = sz + (tz - sz) * k; // on suit le rivage plutot que le nez de la voiture
    let x = j.x, z = j.z, reste = av; while (reste > 0) { const p = Math.min(90, reste); reste -= p; x += tx * p; z += tz * p; const m = mer(x, z); if (!m) { if (reste > 0) continue; return null; } let ux = -m.z, uz = m.x; if (ux * tx + uz * tz < 0) { ux = -ux; uz = -uz; } if (ux * tx + uz * tz > 0.5) { tx = ux; tz = uz; } const d = terre(x, z) + large; x += m.x * d; z += m.z * d; }
    for (let n = 0; n < 2; n++) { const m = mer(x, z); if (!m) return null; const d = terre(x, z) + large; x += m.x * d; z += m.z * d; } if (Math.abs(terre(x, z) + large) > 9) return null;
    for (let i = 0; i < 6; i++) if (terre(x + Math.cos(i * 1.047) * rayon, z + Math.sin(i * 1.047) * rayon) > -7) return null; if (Math.hypot(x - j.x, z - j.z) > av * 1.3 + 90) return null; lieu.x = x; lieu.z = z; lieu.h = Math.atan2(tx, tz); return lieu; }
  return { mer, point };
}
export function creerCote(poly) {
  const c = document.createElement('canvas'); c.width = NX; c.height = NZ; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.beginPath(); poly.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x - X0) / PAS, (z - Z0) / PAS)); g.fill();
  const px = g.getImageData(0, 0, NX, NZ).data, D = new Float32Array(NX * NZ).fill(MAX * MAX), T = new Uint8Array(NX * NZ);
  for (let i = 0; i < poly.length - 1; i++) { const [ax, az] = poly[i], [bx, bz] = poly[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; if (L > 4e6) continue; // les grands cotes ferment le contour au large
    const u0 = Math.max(0, Math.floor((Math.min(ax, bx) - MAX - X0) / PAS)), u1 = Math.min(NX - 1, Math.ceil((Math.max(ax, bx) + MAX - X0) / PAS)), v0 = Math.max(0, Math.floor((Math.min(az, bz) - MAX - Z0) / PAS)), v1 = Math.min(NZ - 1, Math.ceil((Math.max(az, bz) + MAX - Z0) / PAS));
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const x = X0 + (u + 0.5) * PAS, z = Z0 + (v + 0.5) * PAS, t = L ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / L)) : 0, e = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2, q = v * NX + u; if (e < D[q]) D[q] = e; } }
  for (let q = 0; q < T.length; q++) T[q] = 128 + Math.sqrt(D[q]) * (px[q * 4 + 3] > 127 ? -1 : 1);
  const t = new THREE.DataTexture(T, NX, NZ, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; uC.value = t;
  // distance a l'eau en metres, positive a terre (124 au plus)
  const terre = (x, z) => { const u = Math.floor((x - X0) / PAS), v = Math.floor((z - Z0) / PAS); return u < 0 || v < 0 || u >= NX || v >= NZ ? MAX : T[v * NX + u] - 128; };
  return { maj(s) { uT.value = s % 4000; }, terre, ...lieuxDeMer(terre) };
}
const PARS = `varying vec2 vCote; uniform sampler2D uCote; uniform vec4 uCoteZ; uniform float uCoteT; float coteE = 0.;
float cH(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 43.7); }
float cN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(cH(i), cH(i + vec2(1., 0.)), f.x), mix(cH(i + vec2(0., 1.)), cH(i + vec2(1., 1.)), f.x), f.y); }
float cD() { vec2 q = (vCote - uCoteZ.xy) * uCoteZ.zw; if (q.x < .001 || q.y < .001 || q.x > .999 || q.y > .999) return LOIN; return (128. / 255. - texture2D(uCote, q).r) * 255.; }
`;
const MER = `{ float d = cD(), t = uCoteT; if (d < 118.) { vec2 p = vCote; float n = cN(p * .035 + t * .012), n2 = cN(p * .33 - t * .09), n3 = cN(p * 1.35 + t * .22), pres = 1. - smoothstep(60., 118., d);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .30, .33), pres * exp(-max(d, 0.) / 46.) * (.75 + .35 * n)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20, .47, .38), exp(-max(d, 0.) / 9.) * .85);
  float f = fract((d * .2 + t * .8 + n * 7.) / 6.2832), crete = smoothstep(0., .05, f) * (1. - smoothstep(.05, .4, f)), env = (1. - smoothstep(16., 58., d + n2 * 8.)) * smoothstep(.25, .6, n);
  float mousse = crete * env * smoothstep(.3, .72, n2 * .45 + n3 * .45 + crete * .32), bord = (1. - smoothstep(1., 6.5 + 3. * sin(t * .6 + n * 11.), d)) * (.45 + .55 * n3);
  diffuseColor.rgb *= 1. - .3 * smoothstep(.9, 1., f) * env; coteE = clamp(mousse + bord, 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .9, .9), coteE); } }`;
const TERRE = `{ float l = -cD(); if (l < -1.) discard; if (l < 60.) { vec2 p = vCote; float n = cN(p * .09), n2 = cN(p * .8), n3 = cN(p * 3.1), plageK = smoothstep(.36, .5, cN(p * .0052 + 7.)), k = 1. - smoothstep(16., 40., l + n * 16. - 8.);
  vec3 sable = vec3(.60, .47, .31) * (.86 + .16 * n2 + .1 * n3), roche = vec3(.13, .108, .09) * (.55 + .9 * n2 * n3 + .5 * n); float r = (1. - plageK) * (1. - smoothstep(7., 17., l + n2 * 7.));
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(sable, roche, r), k); float h = 1. - smoothstep(4., 11., l + n * 5. + 1.6 * sin(uCoteT * .6 + n * 11.)); diffuseColor.rgb *= 1. - .48 * h; coteE = h; } }`;
function brancher(mat, code, rug) {
  const o = mat.onBeforeCompile, k = mat.customProgramCacheKey; mat.onBeforeCompile = (sh, r) => { o.call(mat, sh, r); sh.uniforms.uCote = uC; sh.uniforms.uCoteZ = uZ; sh.uniforms.uCoteT = uT;
    sh.vertexShader = 'varying vec2 vCote;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCote = (modelMatrix * vec4(transformed, 1.)).xz;');
    sh.fragmentShader = '#define LOIN ' + (code === MER ? '124.' : '-124.') + '\n' + PARS + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + code).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, ' + rug + ', coteE);'); };
  mat.customProgramCacheKey = () => k.call(mat) + 'cote' + code.length; mat.needsUpdate = true;
}
export const habillerMer = m => brancher(m, MER, '.85'), habillerRivage = m => brancher(m, TERRE, '.32');
