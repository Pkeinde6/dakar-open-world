// Ciels de Dakar, peints une seule fois par la carte graphique puis gardes comme image : aucun cout pendant la course.
//   cielDore(THREE, renderer, dirSoleil)          plein jour, cumulus et voiles blancs
//   cielSoir(nom) -> (THREE, renderer, dir)       un des crepuscules de CREPUSCULES
//   cielEtoile(THREE, renderer, dirLune)          nuit de lune, nuages bas eclaires par la ville
//   tirerCrepuscule(voulu) -> reglages du soir (jamais deux fois de suite le meme ; ?ciel=rose pour en choisir un)
// Les nuages viennent d'un bruit en volume 64 x 64 x 64, lisse et raccordable : ni pave ni bord droit.
let BRUIT = null;
function bruit3D(THREE) {
  if (BRUIT) return BRUIT; const N = 64, d = new Uint8Array(N * N * N * 4); let g = 1234567; const al = () => { g = (Math.imul(g, 1664525) + 1013904223) >>> 0; return g / 4294967296; };
  const grad = {}, pts = {}, T = f => { if (!grad[f]) { const n = f * f * f, a = new Float32Array(n * 3), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const z = al() * 2 - 1, t = al() * 6.2832, r = Math.sqrt(1 - z * z); a.set([r * Math.cos(t), r * Math.sin(t), z], i * 3); b.set([al(), al(), al()], i * 3); } grad[f] = a; pts[f] = b; } };
  const liss = t => t * t * t * (t * (t * 6 - 15) + 10);
  const perlin = (x, y, z, f) => { const G = grad[f], X = x * f / N, Y = y * f / N, Z = z * f / N, i = X | 0, j = Y | 0, k = Z | 0, a = X - i, b = Y - j, c = Z - k, u = liss(a), v = liss(b), w = liss(c); let s = 0; for (let q = 0; q < 8; q++) { const p = q & 1, m = (q >> 1) & 1, n = q >> 2, o = ((((k + n) % f) * f + (j + m) % f) * f + (i + p) % f) * 3; s += (G[o] * (a - p) + G[o + 1] * (b - m) + G[o + 2] * (c - n)) * (p ? u : 1 - u) * (m ? v : 1 - v) * (n ? w : 1 - w); } return s; };
  const cell = (x, y, z, f) => { const P = pts[f], X = x * f / N, Y = y * f / N, Z = z * f / N, i = X | 0, j = Y | 0, k = Z | 0; let m = 9; for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = ((((k + c + f) % f) * f + (j + b + f) % f) * f + (i + a + f) % f) * 3, e = i + a + P[o] - X, h = j + b + P[o + 1] - Y, l = k + c + P[o + 2] - Z, r = e * e + h * h + l * l; if (r < m) m = r; } return 1 - Math.min(1, Math.sqrt(m)); };
  for (const f of [3, 4, 6, 9, 12, 17]) T(f);
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) {
    const p = 0.5 + perlin(x, y, z, 3) * 0.62 + perlin(x, y, z, 6) * 0.34 + perlin(x, y, z, 12) * 0.18, w1 = cell(x, y, z, 4), w2 = cell(x, y, z, 9), w3 = cell(x, y, z, 17), bas = w1 * 0.62 + w2 * 0.26 + w3 * 0.12;
    d[o] = 255 * Math.min(1, Math.max(0, p * 0.55 + bas * 0.62 - 0.08)); d[o + 1] = 255 * (w2 * 0.6 + w3 * 0.4); d[o + 2] = 255 * Math.min(1, Math.max(0, p)); d[o + 3] = 255; }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return BRUIT = t;
}
const FRAG = `precision highp sampler3D; varying vec2 q; uniform sampler3D N; uniform vec3 S, L, zen, mil, hor, anti, sol, ambH, ambB, voile, lueur, terre; uniform vec4 nuage, haut, reg; uniform vec2 dec;
  float dens(vec3 p, bool fin) { float h = (p.y - 1.) / nuage.z; if (h < 0. || h > 1.) return 0.; vec2 c0 = p.xz + dec;
    float amas = texture(N, vec3(c0 * .043, .31)).b * .62 + texture(N, vec3(c0 * .117, .77)).b * .38, c = smoothstep(1. - nuage.x, 1.22 - nuage.x, amas); if (c <= 0.) return 0.;
    float som = mix(.3, 1., c) * mix(.65, 1., texture(N, vec3(c0 * .21, .5)).b * 1.3), prof = smoothstep(0., .1, h) * (1. - smoothstep(som * .35, som, h)); if (prof <= 0.) return 0.;
    vec3 u = vec3(c0.x, p.y * nuage.w, c0.y); float b = texture(N, u * .27).r * .58 + texture(N, u * .71 + .3).r * .42, d = b * prof * (.6 + .62 * c) - .31; if (d <= 0.) return 0.;
    if (fin) { float e = 1. - (texture(N, u * 1.13 + .6).g * .5 + texture(N, u * 2.71).g * .32 + texture(N, u * 6.1 + .2).g * .18); d -= (1. - smoothstep(.05, .5, d)) * e * .3; } else d -= .1; return clamp(d * 3.4, 0., 1.); }
  float hg(float m, float g) { float k = g * g; return (1. - k) / pow(1. + k - 2. * g * m, 1.5) * .25; }
  float h2(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  void main() { float a = (q.x - .5) * 6.28318531, e = (q.y - .5) * 3.14159265; vec3 d = vec3(cos(e) * cos(a), sin(e), cos(e) * sin(a)); float y = max(d.y, 0.), mu = dot(d, S), az = .5 + .5 * dot(normalize(d.xz + 1e-5), normalize(S.xz)), pres = az * az;
    vec3 H = mix(anti, hor, smoothstep(.0, 1., pres)), ciel = mix(H, mil, 1. - exp(-y * reg.x)); ciel = mix(ciel, zen, smoothstep(.02, .85, y));
    ciel += lueur * (exp(-(1. - mu) * 5.) * .22 + exp(-(1. - mu) * 34.) * .5 + exp(-(1. - mu) * 260.) * 1.2) * exp(-y * reg.y);
    vec3 astre = vec3(0.); float nuit = reg.w;
    if (nuit < .5) astre = sol * smoothstep(.99990, .99996, mu) * reg.z;
    else { float r = acos(clamp(mu, -1., 1.)) / .0125; if (r < 1.3) { vec3 t = normalize(cross(S, vec3(0., 1., 0.))), b = cross(S, t); vec2 m = vec2(dot(d, t), dot(d, b)) * 34.; float mer = smoothstep(.45, .62, texture(N, vec3(m * .55 + .2, .4)).b); astre = vec3(1., .97, .88) * (1. - smoothstep(.86, 1.06, r)) * mix(1.25, .72, mer) * reg.z; }
      vec3 g = d * 150., ce = floor(g); float s = h2(ce); if (s > .982) { vec3 f = fract(g) - .5 - (vec3(h2(ce + 7.), h2(ce + 13.), h2(ce + 29.)) - .5) * .6; float k = h2(ce + 41.); astre += mix(vec3(1., .86, .7), vec3(.75, .87, 1.), k) * exp(-dot(f, f) * 22.) * (.09 + 1.1 * pow(k, 7.)) * smoothstep(.03, .3, y); } }
    vec3 col = ciel; float ouvert = 1.;
    if (d.y > .004) { const float R = 60.; float bq = d.y * R;
      if (haut.x > 0.) { float A = 5.2, t = -bq + sqrt(bq * bq + 2. * R * A + A * A); vec2 p = (d * t).xz + dec * 3.1, v = vec2(p.x * .82 + p.y * .57, p.y * .82 - p.x * .57); vec2 w = vec2(texture(N, vec3(v * .031, .2)).b, texture(N, vec3(v * .031 + .4, .7)).b) - .5;
        float n = texture(N, vec3(v.x * .021 + w.x * .5, v.y * .062 + w.y * .7, .1)).b * .55 + texture(N, vec3(v.x * .06 + w.y * .5, v.y * .19 + w.x * .4, .45)).b * .29 + texture(N, vec3(v * vec2(.16, .52) + w, .8)).b * .16, m = texture(N, vec3(v * vec2(.33, .47) + w * .8, .6)).g * .65 + texture(N, vec3(v * .9 + w, .3)).g * .35;
        float k = smoothstep(1. - haut.x, 1.34 - haut.x, n), mou = smoothstep(.28, .62, m + (k - .5) * .5); k *= mix(1., mou, haut.z); k = 1. - exp(-k * haut.y); k *= smoothstep(.004, .11, d.y);
        vec3 lum = voile * (.3 + .75 * min(hg(mu, .6), 1.) + .4 * pres) + mix(ambB, ambH, .5) * .7; lum *= mix(1., .78 + .3 * m, haut.z); col = mix(col, lum, k); ouvert *= 1. - k * .85; }
      if (nuage.x > 0.) { float t0 = -bq + sqrt(bq * bq + 2. * R + 1.), hT = 1. + nuage.z, t1 = -bq + sqrt(bq * bq + 2. * R * hT + hT * hT); t1 = min(t1, t0 + 5.5); const int NP = 60; float pas = (t1 - t0) / float(NP), tr = 1., x = t0 + pas * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), loin = 0., po = 0.; vec3 C = vec3(0.);
        float ph = mix(hg(mu, .72), hg(mu, -.15), .45) * 2.1 + .34;
        for (int i = 0; i < NP; i++) { vec3 p = d * x; p.y += dot(p.xz, p.xz) / (2. * R); float k = dens(p, true); if (k > .003) { float o = 0.; for (int j = 1; j <= 5; j++) { float s = .055 * float(j) * float(j); o += dens(p + L * s, false) * .11 * float(j); }
            float h = clamp((p.y - 1.) / nuage.z, 0., 1.), at = exp(-k * pas * nuage.y), lu = exp(-o * 5.2) + .34 * exp(-o * 1.5) + .1 * exp(-o * .4); vec3 c = sol * lu * ph * (1. - .45 * exp(-k * 9.)) + mix(ambB, ambH, smoothstep(0., .8, h)); C += c * (1. - at) * tr; loin += x * (1. - at) * tr; po += (1. - at) * tr; tr *= at; if (tr < .012) break; } x += pas; }
        if (po > 0.) { loin /= po; C = mix(C, ciel * (1. - tr), 1. - exp(-loin * loin * .011)); } float bo = smoothstep(.004, .045, d.y); col = mix(col, col * tr + C, bo); ouvert *= mix(1., tr, bo); } }
    col += astre * ouvert * ouvert; col = mix(col, ciel, exp(-abs(d.y) * 60.) * .75); if (d.y < 0.) col = mix(col, terre, smoothstep(0., -.22, d.y)); gl_FragColor = vec4(max(col, 0.), 1.); }`;
function peindre(THREE, renderer, S, r) {
  const petit = matchMedia('(pointer:coarse)').matches, W = petit ? 1536 : 2560, H = W / 2, V = a => new THREE.Vector3(...a), v4 = a => new THREE.Vector4(...a);
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }), L = r.L ? S.clone().setY(r.L).normalize() : S;
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { N: { value: bruit3D(THREE) }, S: { value: S }, L: { value: L }, zen: { value: V(r.zen) }, mil: { value: V(r.mil) }, hor: { value: V(r.hor) }, anti: { value: V(r.anti || r.hor) }, sol: { value: V(r.sol) }, ambH: { value: V(r.ambH) }, ambB: { value: V(r.ambB) }, voile: { value: V(r.voile) }, lueur: { value: V(r.lueur) }, terre: { value: V(r.terre) }, nuage: { value: v4(r.nuage) }, haut: { value: v4(r.haut) }, reg: { value: v4(r.reg) }, dec: { value: new THREE.Vector2(Math.random() * 90, Math.random() * 90) } }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG });
  const sc = new THREE.Scene(), cam = new THREE.Camera(), f = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); f.frustumCulled = false; sc.add(f);
  const av = renderer.getRenderTarget(), ac = renderer.autoClear, om = renderer.shadowMap.autoUpdate; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; rt.scissorTest = true;
  const NT = 16; for (let i = 0; i < NT; i++) { rt.scissor.set(Math.floor(i * W / NT), 0, Math.ceil(W / NT) + 1, H); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.getContext().flush(); } // par bandes : jamais de long blocage de l'ecran
  rt.scissorTest = false; renderer.setRenderTarget(av); renderer.autoClear = ac; renderer.shadowMap.autoUpdate = om; f.geometry.dispose(); m.dispose();
  rt.texture.mapping = THREE.EquirectangularReflectionMapping; rt.texture.colorSpace = THREE.LinearSRGBColorSpace; rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.userData.oublier = () => rt.dispose(); return rt.texture;
}
// nuage : [couverture, epaisseur optique, hauteur, etirement vertical] ; haut (voile en altitude) : [couverture, opacite, moutonne] ; reg : [degrade, etalement de la lueur, astre, nuit]
const JOUR = { zen: [0.035, 0.16, 0.46], mil: [0.14, 0.4, 0.74], hor: [0.78, 0.84, 0.82], anti: [0.56, 0.74, 0.86], lueur: [1, 0.82, 0.56], sol: [2.7, 2.3, 1.75], ambH: [0.32, 0.42, 0.58], ambB: [0.2, 0.24, 0.31], voile: [1.05, 1.02, 0.98], terre: [0.26, 0.23, 0.2], nuage: [0.51, 11, 1.05, 1.2], haut: [0.53, 0.5, 0, 0], reg: [3.4, 1.2, 14, 0] };
export const CREPUSCULES = {
  dore: { ciel: { y: 0.13, zen: [0.07, 0.15, 0.35], mil: [0.44, 0.36, 0.33], hor: [1.35, 0.66, 0.2], anti: [0.62, 0.5, 0.45], lueur: [1.6, 0.72, 0.2], sol: [3, 1.45, 0.48], ambH: [0.24, 0.23, 0.33], ambB: [0.27, 0.16, 0.15], voile: [1.35, 0.68, 0.27], terre: [0.2, 0.15, 0.12], nuage: [0.53, 9, 0.8, 1.2], haut: [0.55, 0.85, 0.3, 0], reg: [4.4, 1.6, 10, 0] },
    mode: { elev: 12, sun: 6.2, sunC: 0xffbf80, hemiC: [0xb9c6e6, 0xb38a62], hemi: 0.22, amb: 0.62, exp: 0.62, dens: 0.0017, fog: 0xe6b98c, brume: [0.78, 0.56, 0.36] } },
  rose: { ciel: { y: 0.055, L: 0.02, zen: [0.07, 0.11, 0.33], mil: [0.4, 0.24, 0.42], hor: [1.3, 0.6, 0.42], anti: [0.72, 0.44, 0.55], lueur: [1.5, 0.6, 0.42], sol: [3.9, 1.5, 1.35], ambH: [0.27, 0.25, 0.44], ambB: [0.46, 0.22, 0.34], voile: [1.25, 0.42, 0.5], terre: [0.17, 0.12, 0.14], nuage: [0.5, 9, 0.6, 1.4], haut: [0.56, 1.1, 0.8, 0], reg: [5, 1.8, 7, 0] },
    mode: { elev: 11, sun: 4.9, sunC: 0xffa694, hemiC: [0xd3b4dc, 0xb0807a], hemi: 0.34, amb: 0.8, exp: 0.66, dens: 0.0018, fog: 0xd79a9c, brume: [0.74, 0.45, 0.45] } },
  violet: { ciel: { y: 0.03, L: 0.012, zen: [0.055, 0.06, 0.21], mil: [0.34, 0.17, 0.36], hor: [1.55, 0.52, 0.15], anti: [0.4, 0.24, 0.42], lueur: [1.9, 0.6, 0.16], sol: [4.3, 1.35, 0.5], ambH: [0.16, 0.13, 0.32], ambB: [0.26, 0.12, 0.24], voile: [1.35, 0.36, 0.24], terre: [0.1, 0.07, 0.1], nuage: [0.52, 9, 0.7, 1.2], haut: [0.6, 1, 0.55, 0], reg: [5.6, 1.9, 6, 0] },
    mode: { elev: 11, sun: 4.5, sunC: 0xff9560, hemiC: [0xa894dc, 0x8c5f62], hemi: 0.36, amb: 0.95, exp: 0.72, dens: 0.0018, fog: 0xb07a86, brume: [0.56, 0.31, 0.32] } },
  voile: { ciel: { y: 0.17, zen: [0.26, 0.25, 0.29], mil: [0.56, 0.41, 0.3], hor: [1.05, 0.66, 0.33], anti: [0.7, 0.58, 0.49], lueur: [1.3, 0.76, 0.32], sol: [2.6, 1.8, 1.05], ambH: [0.52, 0.47, 0.44], ambB: [0.44, 0.37, 0.33], voile: [0.95, 0.6, 0.33], terre: [0.24, 0.19, 0.15], nuage: [0.36, 4, 0.5, 1], haut: [0.72, 0.8, 0.12, 0], reg: [3, 0.8, 5, 0] },
    mode: { elev: 14, sun: 4.1, sunC: 0xffd09a, hemiC: [0xe2cdb2, 0xb08e68], hemi: 0.5, amb: 0.85, exp: 0.6, dens: 0.0027, fog: 0xd9b78e, brume: [0.76, 0.6, 0.43] } },
};
const NUIT = { zen: [0.0035, 0.0068, 0.019], mil: [0.009, 0.0165, 0.038], hor: [0.062, 0.043, 0.036], anti: [0.03, 0.032, 0.042], lueur: [0.05, 0.062, 0.085], sol: [0.075, 0.092, 0.125], ambH: [0.009, 0.013, 0.024], ambB: [0.034, 0.025, 0.021], voile: [0.045, 0.055, 0.075], terre: [0.006, 0.006, 0.007], nuage: [0.5, 8, 0.7, 1.2], haut: [0.58, 0.6, 0.35, 0], reg: [7, 0.2, 1, 1] };
// jours de Dakar : un ciel different a chaque course. alizes : gros cumulus ; clair : grand bleu, voiles fins ; laiteux : brume chaude de poussiere ; matin : lumiere doree basse
export const JOURS = {
  alizes: { ...JOUR, zen: [0.03, 0.15, 0.47], mil: [0.13, 0.4, 0.78], hor: [0.86, 0.87, 0.82], sol: [3.3, 2.95, 2.45], ambH: [0.38, 0.48, 0.64], ambB: [0.25, 0.3, 0.38], nuage: [0.6, 13, 1.35, 1.1], haut: [0.42, 0.4, 0.3, 0] },
  clair: { ...JOUR, zen: [0.022, 0.125, 0.44], mil: [0.1, 0.37, 0.77], hor: [0.8, 0.86, 0.86], nuage: [0.4, 8, 0.7, 1.3], haut: [0.62, 0.75, 0.55, 0] },
  d2133: { ...JOUR, zen: [0.24, 0.35, 0.50], mil: [0.58, 0.67, 0.76], hor: [1.05, 1.07, 1.08], anti: [0.86, 0.92, 0.98], sol: [3.2, 2.9, 2.45], ambH: [0.5, 0.58, 0.7], ambB: [0.4, 0.45, 0.52], nuage: [0.76, 9, 1.35, 1.15], haut: [0.72, 0.8, 0.45, 0] }, // Dakar 2133 : bleu doux, gros nuages blancs, horizon clair
  laiteux: { ...JOUR, zen: [0.16, 0.27, 0.44], mil: [0.42, 0.52, 0.62], hor: [0.98, 0.88, 0.72], anti: [0.8, 0.76, 0.7], lueur: [1.35, 1.05, 0.7], sol: [2.6, 2.2, 1.65], voile: [1.0, 0.92, 0.8], nuage: [0.44, 5, 0.8, 1.1], haut: [0.66, 0.6, 0.1, 0], reg: [2.4, 0.9, 10, 0] },
  matin: { ...JOUR, zen: [0.05, 0.17, 0.42], mil: [0.3, 0.45, 0.66], hor: [1.2, 0.86, 0.56], anti: [0.66, 0.68, 0.76], lueur: [1.5, 0.98, 0.5], sol: [3.3, 2.3, 1.35], ambH: [0.34, 0.4, 0.54], ambB: [0.3, 0.26, 0.28], voile: [1.3, 0.98, 0.7], nuage: [0.54, 10, 1.0, 1.2], haut: [0.55, 0.7, 0.45, 0], reg: [3.6, 1.3, 11, 0] },
};
export const cielJour = nom => (THREE, renderer, dir) => peindre(THREE, renderer, dir.clone().normalize(), JOURS[nom]);
export const cielDore = (THREE, renderer, dir) => peindre(THREE, renderer, dir.clone().normalize(), JOUR);
export const cielSoir = nom => (THREE, renderer, dir) => { const c = CREPUSCULES[nom].ciel, h = Math.hypot(dir.x, dir.z) || 1, k = Math.sqrt(1 - c.y * c.y) / h; return peindre(THREE, renderer, dir.clone().set(dir.x * k, c.y, dir.z * k), c); }; // dans le ciel, le soleil est plus bas que la lumiere qui fait les ombres
export const cielEtoile = (THREE, renderer, dir) => peindre(THREE, renderer, dir.clone().normalize(), NUIT);
export function tirerCrepuscule(voulu) {
  const noms = Object.keys(CREPUSCULES); let n = voulu; if (!CREPUSCULES[n]) { let av = ''; try { av = localStorage.getItem('dow-ciel') || ''; } catch (e) { /* navigation privee */ } const l = noms.filter(k => k !== av); n = l[Math.random() * l.length | 0]; try { localStorage.setItem('dow-ciel', n); } catch (e) { /* navigation privee */ } }
  return { ...CREPUSCULES[n].mode, crepuscule: n, hdr: 'soir-' + n, ciel: cielSoir(n) };
}
