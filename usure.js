// La ville vecue : taches, fissures, rustines et sable sur les rues, coulures et peinture ecaillee sur les murs, feuillage
// poussiereux, sachets et papiers souleves par le vent et par les voitures.
import { fissures } from './sols.js?v=1';
import { tableNids, NID_GLSL, ETAT_GLSL } from './nids.js?v=6';
const apres = (src, nom, code) => src.replace(`#include <${nom}>`, `#include <${nom}>\n${code}`);
const avant = (src, nom, code) => src.replace(`#include <${nom}>`, `${code}\n#include <${nom}>`);

// Bruit raccordable 256 x 256. R : nuages, G : taches moyennes, B : fissures, A : grain fin.
function bruit(THREE) {
  const N = 256, d = new Uint8Array(N * N * 4), T = {}, G = (p, k) => (T[p + '_' + k] ||= Float32Array.from({ length: p * p }, Math.random));
  const val = (x, y, p, k) => { const g = G(p, k), u = x / N * p, v = y / N * p, i = u | 0, j = v | 0, i2 = (i + 1) % p, j2 = (j + 1) % p; let f = u - i, h = v - j; f *= f * (3 - 2 * f); h *= h * (3 - 2 * h); return (g[j * p + i] * (1 - f) + g[j * p + i2] * f) * (1 - h) + (g[j2 * p + i] * (1 - f) + g[j2 * p + i2] * f) * h; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = (y * N + x) * 4, r1 = Math.abs(val(x, y, 7, 3) * 0.6 + val(x, y, 19, 4) * 0.28 + val(x, y, 53, 5) * 0.12 - 0.5), r2 = Math.abs(val(x, y, 13, 6) * 0.62 + val(x, y, 37, 7) * 0.38 - 0.5);
    d[o] = 255 * (val(x, y, 4, 0) * 0.5 + val(x, y, 9, 0) * 0.3 + val(x, y, 21, 0) * 0.2); d[o + 1] = 255 * (val(x, y, 14, 1) * 0.5 + val(x, y, 31, 1) * 0.32 + val(x, y, 70, 1) * 0.18);
    d[o + 2] = 255 * Math.max(0, 1 - Math.min(r1 / 0.013, r2 / 0.008)); d[o + 3] = 255 * (val(x, y, 128, 2) * 0.55 + Math.random() * 0.45);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export function creerUsure({ THREE, canvasTex, surfaceY, sunDir, detail = false }) { const SOL = detail ? (a) => a : () => '', uFis = detail ? { value: fissures(THREE) } : null; // detail : fissures fines, dalles de trottoir, bordures ecaillees
  const sombre = { value: 0 };
  const U = { value: bruit(THREE) }, uNid = { value: tableNids(THREE) }, jour = { value: 1 }, nuit = { value: 0 }, tps = { value: 0 }, pluie = { value: 0 }, ondes = { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) }; let iOnde = 0;
  function chainer(mat, nom, code, fin = null, lueur = null) {
    if (!mat || mat.userData.usure) return; const ancien = mat.onBeforeCompile, cle = mat.customProgramCacheKey(); mat.userData.usure = nom;
    mat.onBeforeCompile = function (sh, r) {
      ancien.call(this, sh, r); sh.uniforms.uUs = U; sh.uniforms.uNid = uNid; sh.uniforms.uTps = tps; sh.uniforms.uSombre = sombre; sh.uniforms.uPluie = pluie; sh.uniforms.uOnde = ondes; if (uFis) sh.uniforms.uFis = uFis; if (nom === 'route') { sh.uniforms.uRu = uRu; sh.uniforms.uRr = uRr; }
      sh.vertexShader = 'uniform sampler2D uNid; varying vec3 vUs, vUsN; varying vec2 vEt;\n' + ETAT_GLSL + apres(sh.vertexShader, 'project_vertex', `{ vec4 q = vec4(transformed, 1.); vec3 n = normal; float sl = clamp(length(normal) * 2. - 1., 0., 1.); // la longueur de la normale porte la salete de l'immeuble
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; n = mat3(instanceMatrix) * n; { float hs = fract(sin(dot(floor(instanceMatrix[3].xz), vec2(12.9898, 78.233))) * 43758.5); sl = hs < .46 ? .0 : hs < .76 ? .4 : 1.; }
        #endif
        vUs = (modelMatrix * q).xyz; vUsN = mat3(modelMatrix) * n; vEt = vec2(etatRue(vUs.xz), sl); }`);
      let f = apres(sh.fragmentShader, 'color_fragment', code); if (fin) f = avant(f, 'normal_fragment_maps', fin); if (lueur) { sh.uniforms.uJour = jour; f = 'uniform float uJour;\n' + avant(f, 'lights_physical_fragment', lueur); }
      sh.uniforms.uNuit = nuit; if (nom !== 'marquage') f = avant(f, 'opaque_fragment', LAMPES);
      sh.fragmentShader = SOL('uniform sampler2D uFis;\n') + (nom === 'route' ? 'uniform sampler2D uRu, uRr;\n' : '') + 'uniform float uNuit, uTps, uPluie, uSombre; uniform vec4 uOnde[8]; uniform sampler2D uUs, uNid; varying vec3 vUs, vUsN; varying vec2 vEt; \n#define US_SABLE mix(vec3(.56, .43, .29), vec3(.25, .245, .238), uSombre)\n' + f;
    };
    mat.customProgramCacheKey = () => `${cle}|us-${nom}`; mat.needsUpdate = true;
  }
  const charge = n => { const t = new THREE.TextureLoader().load(`textures/cite_${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return { value: t }; }, uRu = charge('route_usee'), uRr = charge('route_rep');
  const LAMPES = `if (uNuit > 0.) { float lY = max(vUs.y, 0.), lU = abs(normalize(vUsN).y), lB = texture2D(uUs, vUs.xz / 74.).r; float lL = lU > .6 ? .1 * step(lY, 2.) + .02 : (.42 * exp(-lY * .17) + .035) * mix(.45, 1.5, smoothstep(.38, .62, lB)); outgoingLight += diffuseColor.rgb * vec3(1., .6, .3) * lL * uNuit; }`;
  // paves de beton : rangs decales, joints de sable, paves manquants, bande rouge ; vColor porte la direction de la rue
  const pave = `vec2 pavN = vec2(0.); if (vColor.r > 5.) { vec2 dp = normalize(vColor.rg - 10.), q0 = vec2(dot(vUs.xz, dp), dot(vUs.xz, vec2(-dp.y, dp.x))), q = q0 / vec2(.3, .16); q.x += .5 * mod(floor(q.y), 2.); vec2 ce = mod(floor(q), 512.), f = fract(q), bo = min(f, 1. - f) * vec2(.3, .16); float h = fract(sin(dot(ce, vec2(12.9898, 78.233))) * 43758.5), h2 = fract(h * 91.7), net = 1. - smoothstep(.25, .9, max(fwidth(q0.x), fwidth(q0.y)) / .16);
      vec4 a = texture2D(uUs, vUs.xz / 23.), b = texture2D(uUs, vUs.zx / 6.1), c = texture2D(uUs, vUs.xz / .9); float jo = (1. - smoothstep(.006, .017, min(bo.x, bo.y))) * net, rouge = vColor.b > .5 ? step(.5, fract(q0.x / 4.8)) : 0.;
      vec3 co = mix(vec3(.30, .295, .28), vec3(.33, .15, .105), rouge) * mix(1., mix(.72, 1.2, h), net) * mix(.8, 1.12, a.g) * mix(.85, 1.1, c.a); co = mix(co, co * vec3(.5, .48, .46), smoothstep(.55, .72, b.g) * .6);
      float manque = step(.984, h2) * net * step(.45, a.r); co = mix(co, vec3(.2, .15, .1), manque * .85); co = mix(co, US_SABLE * mix(.55, .8, c.a), max(jo * .85, smoothstep(.5, .72, a.r * .5 + b.r * .5) * .55)); co *= 1. - .3 * jo; pavN = (step(vec2(.5), f) * 2. - 1.) * (1. - smoothstep(vec2(.006), vec2(.03), bo)) * .55 * net; pavN += (vec2(h, h2) - .5) * .16 * net; pavN = dp * pavN.x + vec2(-dp.y, dp.x) * pavN.y; diffuseColor.rgb = co * mix(1., .55, uPluie); }`;
  const route = NID_GLSL + pave + `float usP = 0., flaque = 0., trou = 0., paroi = 0., creux = 0.; vec2 onde = vec2(0.), fisN = vec2(0.); float roul = 0.; ${SOL('if (vColor.g > 50. && vColor.r < 5.) diffuseColor.rgb = diffuseColor.rgb / vColor.rgb * vColor.r * vec3(1.58, 1.56, 1.47);')} { /* d abord : sinon la poussiere melangee ensuite vire au rouge */ vec4 a = texture2D(uUs, vUs.xz / 61.), b = texture2D(uUs, vUs.zx / 14.3), c = texture2D(uUs, vUs.xz / 3.7); float pres = 1. - smoothstep(25., 95., length(cameraPosition - vUs));
    float E = vEt.x, vieux = smoothstep(.42, .62, a.r) * E; diffuseColor.rgb *= mix(.86, mix(.8, 1.16, a.g), .3 + .7 * E) * mix(1., .84, vieux * b.g);
    diffuseColor.rgb *= 1. - b.b * .55 * smoothstep(.4, .58, a.r) * pres * E; // fissures la ou l'enrobe est vieux
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.5, .49, .5), smoothstep(.64, .74, b.r) * .55 * (.2 + .8 * E)); // gras et gomme
    diffuseColor.rgb *= mix(1., .82 + .36 * c.a, pres);
    usP = smoothstep(.47, .72, a.g * .5 + b.r * .5) * (.08 + .92 * E); diffuseColor.rgb = mix(diffuseColor.rgb, ${detail ? 'vec3(.36, .345, .32)' : 'US_SABLE'} * mix(.8, 1.1, c.a), usP * .27);
    vec4 e = texture2D(uUs, vUs.zx / 27. + .37); float crev = smoothstep(.3, .8, e.b + (c.a - .5) * .16) * smoothstep(.47, .56, a.r * .5 + b.g * .5) * (1. - smoothstep(28., 75., length(cameraPosition - vUs))) * smoothstep(.15, .6, E);
    diffuseColor.rgb *= 1. - .6 * crev; paroi = crev * .5; // crevasses
    ${SOL(`if (vColor.g > 50. && vColor.r < 5.) {  // la couleur porte la place en travers de la rue : enrobe grise par le soleil, poussiere
      float lar = 2. * (vColor.g - 100.), nv = max(1., floor(lar / 3.3 + .5)), lv = lar / nv, pv = fract((vColor.b - 100. + lar * .5) / lv); roul = (1. - smoothstep(.1, .5, abs(abs(pv - .5) * lv - .82))) * mix(.55, 1., a.g);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.355, .345, .325) * mix(.6, .95, c.a), (.12 + .3 * smoothstep(.4, .7, a.g * .5 + b.r * .5)) * (1. - .75 * roul)); diffuseColor.rgb *= 1. - .2 * roul; } // les roues polissent et chassent la poussiere`)}
    ${SOL(`{ float dF = length(cameraPosition - vUs), pF = 1. - smoothstep(26., 62., dF); if (pF > 0. && vColor.r < 5.) { vec4 fz = texture2D(uFis, vUs.xz / 11.7), f2 = texture2D(uFis, vUs.zx / 19.3 + .41); // longues fissures, et plaques craquelees la ou l'enrobe est fatigue
      float zone = smoothstep(.54, .66, b.r * .6 + a.g * .4) * smoothstep(.2, .7, E), fi = max(max(fz.r * smoothstep(.36, .5, a.g), f2.r * .7 * smoothstep(.5, .62, b.g)) * mix(.6, 1., E), fz.g * zone * .6); diffuseColor.rgb *= mix(1., .9, zone * pF); diffuseColor.rgb *= 1. - .6 * fi * pF * mix(.18, 1., E);
      diffuseColor.rgb = mix(diffuseColor.rgb, US_SABLE * .5, smoothstep(.05, .3, fi) * (1. - fi) * .3 * E * pF * c.a); fisN = (fz.ba - .5) * (1. - smoothstep(14., 34., dF)) * mix(.5, 1., E); // le relief s'efface avant la couleur
      float gr = step(.8, c.a * .6 + texture2D(uUs, vUs.zx / .83).a * .5) * smoothstep(1.7, 1.02, nidQ) * step(.96, nidQ) * (1. - nidE); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .29, .24), gr * .8 * pF); diffuseColor.rgb *= 1. - .45 * smoothstep(.9, .99, nidQ) * (1. - smoothstep(1., 1.09, nidQ)) * pF; } } // gravats, et levre cassee du trou`)}
    if (nidQ < 2.) { float fond = 1. - smoothstep(.8, .92, nidQ), bord = smoothstep(.78, .94, nidQ) * (1. - smoothstep(.98, 1.3, nidQ));
      diffuseColor.rgb *= 1. - .5 * smoothstep(.35, .8, b.b + e.b) * (1. - smoothstep(1., 1.9, nidQ)); // l'enrobe se fend autour
      flaque = nidE * (1. - smoothstep(.72, .76, nidQ)); trou = fond;
      vec3 vo = normalize(vUs - cameraPosition); float qF = nidQ; // profondeur vue de biais : on lit le fond la ou le regard le touche, la paroi du fond apparait, le bord proche cache le reste
      if (nidE < .5 && fond > 0.) { vec2 pa = vo.xz / max(.2, -vo.y) * .13 * fond; qF = nidQ + dot(pa, nidD) / nidR; c = texture2D(uUs, (vUs.xz + pa) / 1.9); creux = fond * smoothstep(.02, .3, nidQ - qF); }
      if (flaque > .01) { vec4 r1 = texture2D(uUs, vUs.xz / 1.9 + uTps * vec2(.031, .017)), r2 = texture2D(uUs, vUs.zx / 1.3 - uTps * vec2(.023, .029)); onde = (vec2(r1.g, r2.g) - .5) * .16; // rides du vent, puis ronds laisses par les roues
        for (int i = 0; i < 8; i++) { vec2 dO = vUs.xz - uOnde[i].xy; float lO = length(dO), ag = uTps - uOnde[i].z; if (ag < 2.4 && lO < 5.) onde += dO / (lO + .05) * cos(lO * 11. - ag * 21.) * exp(-abs(lO - ag * 1.9) * 1.7) * (1. - ag / 2.4) * uOnde[i].w; } }
      vec3 terre = mix(vec3(.17, .145, .115), vec3(.36, .31, .25), c.a * .7 + c.g * .4 - .1) * mix(.42, 1., smoothstep(.0, .75, .95 - qF)) * mix(1., 1.5, fond * smoothstep(.8, 1.02, qF) * (1. - nidE)) * (1. - .55 * creux); // gravier et laterite au fond
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(1.35, .36, nidE), mix(bord * .7, 1. - smoothstep(.95, 1.4, nidQ), nidE)); // enrobe casse, ou aureole mouillee
      diffuseColor.rgb = mix(diffuseColor.rgb, terre * mix(.8, .5, nidE), fond);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.045, .042, .034), vec3(.12, .1, .07), smoothstep(.5, .74, nidQ)), flaque); // eau trouble, plus claire au bord
      if (flaque > .01 && uNuit < .5) { vec2 pc = vUs.xz * .62 + onde * .8; float k1 = texture2D(uUs, pc + uTps * vec2(.021, .013)).g, k2 = texture2D(uUs, pc.yx * 1.13 - uTps * vec2(.017, .024)).g; float ca = pow(1. - min(1., abs(k1 - k2) * 7.), 5.); diffuseColor.rgb += vec3(.3, .27, .19) * ca * smoothstep(.34, .7, nidQ) * flaque * smoothstep(14., 4., length(cameraPosition - vUs)); } // lumiere au fond, la ou l'eau est mince
      paroi = max(paroi, smoothstep(.55, .85, nidQ) * (1. - smoothstep(.88, .98, nidQ)) * (1. - flaque)); }
    if (uSombre > .5 && trou < .5) { // enrobe de la version Godot : plaques arrachees, rapiecages, grain ; casse par des zones pour que la trame ne se voie pas
      float dR = length(cameraPosition - vUs), pR = 1. - smoothstep(35., 120., dR); vec2 pr = mat2(.94, .34, -.34, .94) * vUs.xz; vec3 u1 = texture2D(uRu, pr / 9.3).rgb, u2 = texture2D(uRr, pr / 15.7 + .23).rgb;
      float zu = smoothstep(.44, .56, texture2D(uUs, vUs.zx / 71. + .17).g), zr = smoothstep(.42, .52, texture2D(uUs, vUs.xz / 83. + .61).r); vec3 m1 = mix(vec3(.5, .5, .431), u1, zu), m2 = mix(vec3(.5, .5, .431), u2, zr);
      float k1 = clamp(m1.b / .431, .4, 1.8), k2 = clamp(m2.b / .431, .25, 1.7); diffuseColor.rgb *= pow(k1, 1.7) * pow(k2, 1.8) * mix(.86, 1.14, c.a); fisN += ((m1.rg - .5) * 3. + (m2.rg - .5) * 2.4) * pR; }
    if (uSombre > .5 && trou < .5) { vec2 dq = (texture2D(uUs, vUs.xz / 9.).rg - .5) * 1.6; vec4 g1 = texture2D(uUs, (vUs.xz + dq) / 53. + .13), g2 = texture2D(uUs, (vUs.zx + dq) / 17.3 + .29); float n1 = g1.g * .55 + g2.r * .45, fl = smoothstep(.572, .584, n1), hum = smoothstep(.50, .575, n1), sec = smoothstep(.5, .36, n1); // flaques nettes, enrobe humide autour, le reste seche au soleil
      diffuseColor.rgb *= mix(vec3(1.), vec3(1.12, 1.08, 1.0), sec) * mix(1., .42, hum); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.022, .021, .021), fl * .9); usP *= 1. - hum; vec4 w1 = texture2D(uUs, vUs.xz / 1.7 + uTps * vec2(.021, .013)); onde += (w1.rg - .5) * .03 * fl; flaque = max(flaque, max(fl, .16 + hum * .3)); }
    if (uPluie > .01) { float film = (.42 + .5 * smoothstep(.4, .6, b.r * .6 + a.g * .4)) * (1. - trou) * uPluie; diffuseColor.rgb *= 1. - .78 * uPluie; usP *= 1. - .8 * uPluie; // averse : un film d'eau sur toute la chaussee, plus epais dans les creux
      vec4 g1 = texture2D(uUs, vUs.xz / 1.1 + uTps * vec2(.21, .37)), g2 = texture2D(uUs, vUs.zx / .9 - uTps * vec2(.33, .19)); onde += (vec2(g1.g, g2.g) - .5) * .11 * pres * uPluie; flaque = max(flaque, film); } }`;
  const bosses = `${SOL('if (fisN != vec2(0.)) normal = normalize(normal + mat3(viewMatrix) * vec3(fisN.x, 0., fisN.y) * .45 * (1. - flaque)); ')}if (vColor.r > 5.) normal = normalize(normal + mat3(viewMatrix) * vec3(pavN.x, 0., pavN.y)); if (nidQ < 1.4 || paroi > 0. || flaque > 0.) { vec3 haut = normalize(mat3(viewMatrix) * vec3(0., 1., 0.)); normal = normalize(mix(normal, normalize(haut + mat3(viewMatrix) * vec3(onde.x, 0., onde.y) * .5), flaque)); normal = normalize(normal - mat3(viewMatrix) * vec3(nidD.x, 0., nidD.y) * paroi * 1.1 * step(nidQ, 1.4));
      roughnessFactor = mix(mix(roughnessFactor, .42, nidE * (1. - smoothstep(.76, 1.15, nidQ))), .05, flaque); }`; // l'eau est lisse et plate, les parois prennent la lumiere
  const marquage = NID_GLSL + `if (nidQ < .93) discard; ${SOL('if (texture2D(uFis, vUs.xz / 11.7).r * vEt.x > .42) discard; diffuseColor.rgb *= mix(1., .62, smoothstep(.5, .72, texture2D(uUs, vUs.xz / 5.7).g) * (.3 + .7 * vEt.x)); ')}{ vec4 c = texture2D(uUs, vUs.xz / 3.1), a = texture2D(uUs, vUs.zx / 17.); if (c.g * .6 + a.g * .4 > .9 - .29 * vEt.x) discard; diffuseColor.rgb *= mix(1., mix(.72, 1., a.r), .3 + .7 * vEt.x); if (uSombre > .5) { vec4 q = texture2D(uUs, vUs.xz / 1.3), q2 = texture2D(uUs, vUs.zx / 7.3 + .2); if (q.a * .45 + q.g * .2 + q2.g * .35 > .62 + .0 * a.g) discard; diffuseColor.rgb *= mix(vec3(.50, .49, .46), vec3(.92, .90, .84), smoothstep(.35, .6, c.a * .5 + q2.r * .5)); } }`; // peinture mangee
  const trottoir = `${SOL(`vec2 dalN = vec2(0.); bool dalle = false;
    #if defined(USE_COLOR) && defined(USE_MAP)
    dalle = vColor.g > 3. && vColor.r < 5.;
    if (dalle) { // dalles de beton coule : la teinte, les fissures et le niveau changent a chaque dalle
    vec2 p = vMapUv * 3.75, cel = vec2(1.9, 1.5), id = floor(p / cel), q = p - id * cel, bo = min(q, cel - q); float w = max(fwidth(p.x), fwidth(p.y)), h = fract(sin(dot(mod(id, 512.), vec2(12.9898, 78.233))) * 43758.5), h2 = fract(h * 91.7), net = 1. - smoothstep(.03, .2, w), jo = (1. - smoothstep(.007, .02 + w, min(bo.x, bo.y))) * net;
    vec4 a = texture2D(uUs, vUs.xz / 11.), c = texture2D(uUs, vUs.xz / 1.3), fz = textureGrad(uFis, p / 6.1 + vec2(h, h2), dFdx(p) / 6.1, dFdy(p) / 6.1); float casse = step(.86, h2), fi = max(fz.r * step(.42, h2), fz.g * casse) * net;
    vec3 co = vec3(.33, .315, .285) * mix(.78, 1.14, h) * mix(.84, 1.1, a.g) * mix(.86, 1.1, c.a); co *= 1. - .62 * jo; co *= 1. - .66 * fi; co *= 1. - .34 * smoothstep(.56, .7, a.b * .4 + c.r * .6) - .22 * smoothstep(.55, .75, texture2D(uUs, vUs.zx / 4.3).r); // taches de gras et d'eau
    co = mix(co, US_SABLE * mix(.55, .8, c.a), max((1. - smoothstep(.015, .07 + .1 * a.g, min(bo.x, bo.y))) * .75 * net, .62 * smoothstep(.46, .66, a.r * .6 + c.g * .4))); co = mix(co, US_SABLE * .45, casse * fz.g * .6 * net); // sable dans les joints, en voile, et dans les dalles cassees
    dalN = (fz.ba - .5) * step(.42, h2) * net * 1.3 + (vec2(h, h2) - .5) * mix(.1, .26, casse) * net; diffuseColor.rgb = co * mix(1., .55, uPluie); }
    #endif
    `)}
#ifdef USE_COLOR
  if (vColor.r > 5.) { float s = (vColor.r - 10.) / 2.6, f = fwidth(s) + .012, t = fract(s), k = smoothstep(.5 - f, .5 + f, t) * (1. - smoothstep(1. - f, 1., t)); diffuseColor.rgb *= vec3(.55 / vColor.r, 1., 1.) * mix(vec3(1.32, 1.32, 1.28), vec3(1.02, .56, .62), k); }
#endif
  { vec4 a = texture2D(uUs, vUs.xz / 23.), b = texture2D(uUs, vUs.zx / 6.1), c = texture2D(uUs, vUs.xz / 1.9); float pres = 1. - smoothstep(20., 70., length(cameraPosition - vUs));
    float E = vEt.x; diffuseColor.rgb *= mix(1., mix(.62, 1.05, smoothstep(.3, .68, a.g)), .2 + .8 * E); diffuseColor.rgb *= 1. - b.b * .6 * pres * E;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.42, .39, .36), smoothstep(.6, .72, b.g) * .6 * (.15 + .85 * E)); // taches sombres
    float s = smoothstep(.4, .62, a.r * .62 + b.g * .38 + (c.a - .5) * .12); diffuseColor.rgb = mix(diffuseColor.rgb, US_SABLE * mix(.82, 1.12, c.a) * mix(.9, 1.06, b.r), s * (.1 + .72 * E));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.7, .69, .65), step(.93, c.a) * step(.55, b.r) * .5 * pres * E); }
#if defined(USE_COLOR) && defined(USE_MAP)
  if (vColor.b > 15.) { vec2 p = vMapUv * 3.75, cel = vec2(1.6, .8), q0 = p / cel; q0.x += .5 * mod(floor(q0.y), 2.); vec2 id = floor(q0), q = fract(q0) * cel, bo = min(q, cel - q); float w = max(fwidth(p.x), fwidth(p.y)), h = fract(sin(dot(mod(id, 512.), vec2(12.9898, 78.233))) * 43758.5), net = 1. - smoothstep(.06, .4, w), jo = (1. - smoothstep(.006, .016 + w, min(bo.x, bo.y))) * net;
    vec4 a = texture2D(uUs, vUs.xz / 13.), c = texture2D(uUs, vUs.zx / 2.3); vec3 co = vec3(.52, .475, .385) * mix(1., mix(.84, 1.08, h), net) * mix(.86, 1.06, a.g) * mix(.92, 1.05, c.a); co *= 1. - .5 * jo; co *= 1. - .22 * smoothstep(.56, .72, a.b * .5 + c.r * .5);
    float gb = 1. - smoothstep(.02, .06, w);
    if (vColor.b > 25.) { vec2 cb = vec2(.23, .095), v0 = p / cb; v0.x += .5 * mod(floor(v0.y), 2.); vec2 ib = floor(v0), vb = fract(v0) * cb, eb = min(vb, cb - vb); float hb = fract(sin(dot(mod(ib, 512.), vec2(39.346, 11.135))) * 43758.5), jb = (1. - smoothstep(.003, .008 + w, min(eb.x, eb.y))) * gb; // briques orangees dans le sens de la rue
      vec3 br = mix(vec3(.46, .185, .085), vec3(.60, .30, .16), mix(.5, hb, gb)) * mix(.8, 1.08, a.g) * mix(.88, 1.06, c.a); br *= 1. - .5 * jb; float ho = fract(sin(floor(p.x / .55) * 78.233) * 43758.5); vec3 bo2 = ho < .45 ? vec3(.52, .47, .38) : ho < .75 ? vec3(.24, .15, .10) : vec3(.42, .22, .12); bo2 *= 1. - .5 * (1. - smoothstep(.006, .02 + w, min(fract(p.x / .55), 1. - fract(p.x / .55)) * .55)); float fb = 1. - smoothstep(.92 - w, .92 + w, p.y); co = mix(br, bo2, fb * step(.42, p.y)); if (p.y < .42) co = vec3(.50, .465, .39) * mix(.88, 1.05, a.g); }
    else { float b1 = smoothstep(.52 - w, .52 + w, p.y) * (1. - smoothstep(.86 - w, .86 + w, p.y)), k = step(.5, fract(p.x / 2.4)), pl = mix(1., .78 + .3 * step(.5, fract(p.x / .09)), gb); co = mix(co, mix(vec3(.70, .40, .07), vec3(.60, .22, .06), k) * pl * mix(.85, 1.05, c.a), b1); }
    co = mix(co, US_SABLE * .8, .28 * smoothstep(.5, .7, a.r * .6 + c.g * .4) * vEt.x); diffuseColor.rgb = co * mix(1., .55, uPluie); }
#endif`;
  // objets poses dans la rue : couleur passee, taches, bois et tole piques, sable sur le dessus et au pied, mouille sous la pluie
  const objet = `{ vec3 n = normalize(vUsN), w = abs(n); vec2 p = w.y > .6 ? vUs.xz : w.x > w.z ? vUs.zy : vUs.xy; vec4 a = texture2D(uUs, p / 5.3), b = texture2D(uUs, p.yx / 1.13), c = texture2D(uUs, p / .41); float y = max(vUs.y, 0.), g = dot(diffuseColor.rgb, vec3(.3, .59, .11));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(g), .16 + .16 * a.r) * mix(.8, 1.07, a.g) * mix(.84, 1.08, c.a);
      diffuseColor.rgb *= mix(vec3(1.), vec3(.52, .45, .38), smoothstep(.52, .74, b.g) * .5); diffuseColor.rgb *= 1. - b.b * .35;
      diffuseColor.rgb = mix(diffuseColor.rgb, US_SABLE * mix(.75, 1.05, c.a), smoothstep(.42, .68, b.r * .5 + a.g * .5) * (n.y > .5 ? .42 : .12));
      diffuseColor.rgb = mix(diffuseColor.rgb, US_SABLE * .85, (1. - smoothstep(.02, .45, y + (b.g - .5) * .35)) * .5); diffuseColor.rgb *= 1. - .3 * uPluie; }`;
  const mur = (k) => `{ vec3 n = normalize(vUsN); if (abs(n.y) < .6) { float S = vEt.y, x = dot(vUs.xz, normalize(vec2(n.z, -n.x) + 1e-4)), y = max(vUs.y, 0.);
      vec4 a = texture2D(uUs, vec2(x, y) / 27.), b = texture2D(uUs, vec2(x / 3.1, y / 34.)), c = texture2D(uUs, vec2(x, y) / 5.3); float g = dot(diffuseColor.rgb, vec3(.3, .59, .11));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(g), .12 * S) * mix(.97, mix(.66, .98, a.r), .15 + .85 * S); // peinture passee par le soleil
      diffuseColor.rgb *= mix(vec3(1.), vec3(.55, .51, .46), smoothstep(.5, .78, b.g) * smoothstep(.36, .62, a.g) * (.08 + .92 * S) * ${(0.85 * k).toFixed(2)}); // coulures noires
      float ec = smoothstep(.635, .665, c.g * .5 + a.g * .5 + .12 * exp(-y * .45)) * smoothstep(.42, .6, a.r + .25 * exp(-y * .4)); vec3 ciment = vec3(.4, .385, .36) * mix(.8, 1.12, c.a); // enduit a nu
      diffuseColor.rgb = mix(diffuseColor.rgb, ciment, ec * S * ${(0.62 * k).toFixed(2)}); diffuseColor.rgb *= 1. - c.b * .4 * smoothstep(.45, .6, a.r) * S * ${k.toFixed(2)};
      float pied = 1. - smoothstep(.15, 1.25, y + (c.g - .5) * 1.3 + (b.r - .5) * .9); diffuseColor.rgb = mix(diffuseColor.rgb, US_SABLE * mix(.7, .95, c.a), pied * (.1 + .52 * S));
      diffuseColor.rgb *= 1. - .3 * exp(-y * 3.2); diffuseColor.rgb *= mix(1., mix(.46, .84, smoothstep(0., 18., y)), uSombre); // rue encaissee : le bas des facades recoit moins de ciel
    } else if (n.y > .6) { vec4 a = texture2D(uUs, vUs.xz / 9.); diffuseColor.rgb = mix(diffuseColor.rgb * mix(.72, 1.02, a.g), US_SABLE, smoothstep(.45, .7, a.r) * .45); } }`;
  const planN = SOL('if (dalle) { vec3 hD = normalize(mat3(viewMatrix) * vec3(0., 1., 0.)); normal = normalize(mix(normal, hD, .9) + mat3(viewMatrix) * vec3(dalN.x, 0., dalN.y)); }'); // les joints des paves scannes n'ont rien a faire sur une dalle
  const beton = `{ vec3 bn = normalize(vUsN); vec2 bp = abs(bn.y) > .6 ? vUs.xz : vec2(dot(vUs.xz, normalize(vec2(bn.z, -bn.x) + 1e-4)), vUs.y); vec4 a = texture2D(uUs, bp / 7.7), c = texture2D(uUs, bp.yx / 1.3); float E = vEt.x; diffuseColor.rgb *= mix(1., mix(.66, 1.04, smoothstep(.3, .65, a.g)), .2 + .8 * E); // bordures : peinture mangee, gomme, sable
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .32, .3) * mix(.8, 1.15, c.a), smoothstep(.54, .62, c.g * .6 + a.r * .4) * .78 * (.1 + .9 * E));
      diffuseColor.rgb = mix(diffuseColor.rgb, US_SABLE, smoothstep(.45, .68, a.r) * .4 * (.1 + .9 * E));
      ${SOL('{ vec4 d = texture2D(uUs, bp / .9), g = texture2D(uUs, bp.yx / 3.1); float ec = smoothstep(.5, .55, d.g * .55 + g.g * .45); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .345, .32) * mix(.8, 1.15, c.a), ec * .85 * (.35 + .65 * E)); if (abs(bn.y) < .5) diffuseColor.rgb *= mix(.45, 1., smoothstep(-.02, .12, vUs.y - .16)); }')} }`; // ecailles franches, pied noirci
  const sol = `if (uSombre > .5) { vec2 ce = vec2(2.4, 1.2), q0 = vUs.xz / ce; q0.x += .5 * mod(floor(q0.y), 2.); vec2 id = floor(q0), q = fract(q0) * ce, bo = min(q, ce - q); float w = max(fwidth(vUs.x), fwidth(vUs.z)), net = 1. - smoothstep(.08, .5, w), h = fract(sin(dot(mod(id, 512.), vec2(12.9898, 78.233))) * 43758.5), jo = (1. - smoothstep(.008, .02 + w, min(bo.x, bo.y))) * net; vec4 a = texture2D(uUs, vUs.xz / 17.), c = texture2D(uUs, vUs.zx / 2.1);
      diffuseColor.rgb = vec3(.235, .222, .20) * mix(1., mix(.82, 1.12, h), net) * mix(.8, 1.1, a.g) * mix(.88, 1.06, c.a) * (1. - .55 * jo) * (1. - .35 * smoothstep(.55, .7, a.r)); } // grandes dalles partout : plus de sable en ville
    else { vec4 a = texture2D(uUs, vUs.xz / 43.), b = texture2D(uUs, vUs.zx / 5.9); float pres = 1. - smoothstep(15., 60., length(cameraPosition - vUs)); diffuseColor.rgb *= vec3(1.5, 1.34, 1.1) * mix(.82, 1.12, a.g) * mix(.93, 1.05, b.g); // sable ocre, lisible aussi au crepuscule
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.38, .31, .22), smoothstep(.56, .74, a.r * .6 + b.r * .4) * .45);
      diffuseColor.rgb = mix(diffuseColor.rgb, b.r > .5 ? vec3(.68, .68, .66) : vec3(.12, .13, .15), step(.95, b.a) * smoothstep(.5, .6, a.r) * .7 * pres); }`; // debris fins
  const feuille = `{ vec4 a = texture2D(uUs, vUs.xz / 9. + vUs.y * .11); float g = dot(diffuseColor.rgb, vec3(.3, .59, .11)), h = clamp(normalize(vUsN).y * .5 + .5, 0., 1.);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(g) * vec3(1.15, 1.02, .78), .3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .32, .22), (.1 + .24 * h) * smoothstep(.3, .7, a.g)); diffuseColor.rgb *= mix(.8, 1.1, a.r); }`;
  const vitre = `roughnessFactor = mix(roughnessFactor, .34, fVitre * smoothstep(.4, .75, texture2D(uUs, vec2(vUs.x + vUs.z, vUs.y) / 8.).g)); diffuseColor.rgb = mix(diffuseColor.rgb, US_SABLE * .7, fVitre * .1);`;
  // le ciel dans les vitres : degrade et nuages lus le long du rayon reflechi, chaque vitre un peu de travers
  const reflet = `{ vec3 V = normalize(cameraPosition - vUs), N = normalize(vUsN); vec2 cv = floor(vec2(vUs.x + vUs.z, vUs.y) / vec2(1.7, 3.1)); N.xz += (fract(sin(cv.x * 12.9 + cv.y * 78.2) * vec2(437.5, 917.3)) - .5) * .07; vec3 R = reflect(-V, normalize(N)); float h = max(R.y, .0);
    vec3 ciel = mix(vec3(.72, .77, .82), vec3(.2, .36, .62), pow(h, .55)); float nu = texture2D(uUs, R.xz / (h + .35) * .16 + .3).r; ciel = mix(ciel, vec3(.95), smoothstep(.5, .68, nu) * smoothstep(.02, .2, h)); ciel = mix(vec3(.3, .27, .23), ciel, smoothstep(-.02, .05, R.y));
    totalEmissiveRadiance += ciel * fVitre * uJour * (.16 + .7 * pow(1. - abs(dot(V, normalize(N))), 2.5)); }`; // vitres poussiereuses

  // ---- decalques de chaussee : une planche, un maillage par quartier
  const planche = canvasTex(1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512); const R = (a, b) => a + Math.random() * (b - a), case_ = (k, f) => { g.save(); g.beginPath(); g.rect((k % 4) * 256, (k >> 2) * 256, 256, 256); g.clip(); g.translate((k % 4) * 256, (k >> 2) * 256); f(); g.restore(); };
    const grain = (n, c, m = 12) => { for (let i = 0; i < n; i++) { g.fillStyle = c(); g.fillRect(R(m, 256 - m), R(m, 256 - m), R(1, 3), R(1, 3)); } };
    const contour = (m, j) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 10, s = t | 0, u = (t - s) * (256 - 2 * m) + m, e = m + R(-j, j), f = 256 - m + R(-j, j); const [x, y] = [[u, e], [f, u], [256 - u, f], [e, 256 - u]][s % 4]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
    case_(0, () => { contour(18, 5); g.fillStyle = detail ? 'rgba(40,40,41,.62)' : 'rgba(28,28,30,.82)'; g.fill(); g.lineWidth = detail ? 4 : 7; g.strokeStyle = detail ? 'rgba(18,18,19,.7)' : 'rgba(12,12,13,.9)'; g.stroke(); grain(900, () => `rgba(120,118,114,${R(0.05, 0.3)})`, 24); }); // rustine
    case_(1, () => { g.strokeStyle = 'rgba(10,10,11,.85)'; const f = (x, y, a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < l; i++) { a += R(-0.5, 0.5); x += Math.cos(a) * 11; y += Math.sin(a) * 11; g.lineTo(x, y); if (w > 1.2 && Math.random() < 0.3) { g.stroke(); f(x, y, a + R(0.7, 1.4) * (Math.random() < 0.5 ? 1 : -1), l * 0.5, w * 0.6); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); } } g.stroke(); }; f(20, 128, 0, 20, 3.4); f(128, 20, 1.5, 18, 2.6); }); // fissures
    case_(2, () => { for (let i = 0; i < 26; i++) { const r = R(12, 62), x = 128 + R(-45, 45), y = 128 + R(-45, 45), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(12,11,12,.24)'); q.addColorStop(1, 'rgba(12,11,12,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); } }); // huile
    case_(3, () => { g.fillStyle = '#4a4744'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1b1a1a'; g.stroke(); g.strokeStyle = '#2b2928'; g.lineWidth = 6; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(128 + i * 20, 128 - Math.sqrt(8800 - i * i * 400)); g.lineTo(128 + i * 20, 128 + Math.sqrt(8800 - i * i * 400)); g.stroke(); } grain(500, () => 'rgba(150,120,82,.35)', 40); }); // plaque d'egout
    case_(4, () => { for (const x of [70, 186]) { const q = g.createLinearGradient(x - 22, 0, x + 22, 0); q.addColorStop(0, 'rgba(8,8,9,0)'); q.addColorStop(0.3, 'rgba(8,8,9,.6)'); q.addColorStop(0.7, 'rgba(8,8,9,.55)'); q.addColorStop(1, 'rgba(8,8,9,0)'); g.fillStyle = q; g.fillRect(x - 22, 0, 44, 256); } g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.25, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }); // freinage
    case_(5, () => { for (let i = 0; i < 1500; i++) { const a = R(0, 6.28), r = Math.pow(Math.random(), 0.6) * 115; g.fillStyle = detail ? `rgba(${R(172, 200) | 0},${R(150, 172) | 0},${R(120, 140) | 0},${R(0.08, 0.3)})` : `rgba(${R(165, 200) | 0},${R(130, 156) | 0},${R(88, 112) | 0},${R(0.1, 0.4)})`; const s = R(2, 9) * (1 - r / 140); g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.75, s, s, 0, 0, 7); g.fill(); } }); // sable repandu
    case_(6, () => { contour(40, 14); g.fillStyle = 'rgba(66,60,54,.95)'; g.fill(); g.lineWidth = 12; g.strokeStyle = 'rgba(20,19,19,.8)'; g.stroke(); grain(700, () => pick2(['rgba(170,140,100,.6)', 'rgba(110,104,96,.7)', 'rgba(30,28,27,.6)']), 50); }); // nid-de-poule
    case_(7, () => { for (let i = 0; i < 46; i++) { g.save(); g.translate(R(24, 232), R(24, 232)); g.rotate(R(0, 6.28)); g.fillStyle = pick2(['#d8d6cf', '#b9b4a6', '#1d2230', '#8a3a30', '#2f5d86', '#c9a552', '#6f7a6a']); g.globalAlpha = R(0.6, 0.95); g.beginPath(); const s = R(3, 11); g.moveTo(-s, -s * 0.6); g.lineTo(s * 0.7, -s); g.lineTo(s, s * 0.5); g.lineTo(-s * 0.4, s); g.closePath(); g.fill(); g.restore(); } }); // detritus ecrases
    function pick2(a) { return a[(Math.random() * a.length) | 0]; }
  }, false);
  const decalMat = new THREE.MeshStandardMaterial({ map: planche, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });

  function decalques(L) { // L : [x, y, z, cap, largeur, longueur, type]
    if (!L.length) return null; const p = new Float32Array(L.length * 12), n = new Float32Array(L.length * 12), u = new Float32Array(L.length * 8), ix = new Uint16Array(L.length * 6); let v = 0;
    for (const [x, y, z, h, w, l, t] of L) { const s = Math.sin(h), c = Math.cos(h), U0 = (t % 4) / 4 + 0.003, V0 = 1 - ((t >> 2) + 1) / 2 + 0.006, k = v * 4;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const q = (k + i) * 3; p[q] = x - c * a * w / 2 + s * b * l / 2; p[q + 1] = y; p[q + 2] = z + s * a * w / 2 + c * b * l / 2; n[q + 1] = 1; u[(k + i) * 2] = U0 + (a + 1) / 2 * 0.244; u[(k + i) * 2 + 1] = V0 + (b + 1) / 2 * 0.488; });
      ix.set(detail ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2], v * 6); v++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    const m = new THREE.Mesh(g, decalMat); m.receiveShadow = true; m.renderOrder = 1; return m;
  }

  // ---- ombres portees des immeubles : chaque emprise est etiree au sol a l'oppose du soleil, dans le shader. Le pochoir evite
  // qu'elles se cumulent. Un appel par quartier, sans carte d'ombre.
  const ombreMat = new THREE.MeshBasicMaterial({ color: 0x0d1218, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  ombreMat.onBeforeCompile = (sh) => { sh.uniforms.uSol = { value: sunDir }; sh.vertexShader = 'attribute float aH; uniform vec3 uSol;\n' + apres(sh.vertexShader, 'begin_vertex', 'transformed.xz -= uSol.xz / max(uSol.y, .3) * aH;'); };
  function ombres(L) { // L : [[contour, hauteur]]
    const pos = [], hh = [], ix = [];
    for (const [pts, h] of L) { const n = pts.length, b = pos.length / 3; for (const [x, z] of pts) { pos.push(x, 0.335, z, x, 0.335, z); hh.push(0, h); }
      for (let i = 0; i < n; i++) { const a = b + i * 2, c = b + ((i + 1) % n) * 2; ix.push(a, a + 1, c, a + 1, c + 1, c); }
      try { for (const t of THREE.ShapeUtils.triangulateShape(pts.map(q => new THREE.Vector2(q[0], q[1])), [])) ix.push(b + t[0] * 2 + 1, b + t[1] * 2 + 1, b + t[2] * 2 + 1); } catch (e) { /* contour croise */ } }
    if (!ix.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(hh, 1)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 70;
    const m = new THREE.Mesh(g, ombreMat); m.renderOrder = 3; return m;
  }

  // ---- doublures d'ombre : le simple volume de chaque immeuble, invisible a l'ecran, dessine seulement dans la carte d'ombre (faces arriere,
  // un peu rentrees : les facades eclairees ne se font pas d'ombre a elles-memes)
  const volumeMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, shadowSide: THREE.BackSide });
  function volumes(L, dy = () => 0) {
    const pos = [], ix = []; for (const [p0, h] of L) { let A = 0, X = 0, Z = 0; const n = p0.length; for (let i = 0; i < n; i++) { const a = p0[i], b = p0[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; X += a[0] / n; Z += a[1] / n; }
      const p = (A > 0 ? p0 : [...p0].reverse()).map(([x, z]) => { const d = Math.hypot(x - X, z - Z) || 1, k = Math.max(0.5, 1 - 0.35 / d); return [X + (x - X) * k, Z + (z - Z) * k]; }), b = pos.length / 3; for (const [x, z] of p) pos.push(x, 0, z, x, h + dy(X, Z, x, z), z);
      for (let i = 0; i < n; i++) { const a = b + i * 2, c = b + ((i + 1) % n) * 2; ix.push(a, a + 1, c, a + 1, c + 1, c); }
      try { for (const t of THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), [])) { ix.push(b + t[0] * 2 + 1, b + t[2] * 2 + 1, b + t[1] * 2 + 1, b + t[0] * 2, b + t[1] * 2, b + t[2] * 2); } } catch (e) { /* contour croise */ } }
    if (!ix.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeBoundingSphere(); const m = new THREE.Mesh(g, volumeMat); m.castShadow = true; m.renderOrder = -5; return m;
  }

  // ---- sachets, papiers et cartons : posés pres des bordures, souleves par le vent et le souffle des voitures
  const N = 90, geo = new THREE.PlaneGeometry(1, 1, 3, 3).rotateX(-Math.PI / 2); { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, (Math.random() - 0.35) * 0.42); geo.computeVertexNormals(); }
  const volMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.75 }), vol = new THREE.InstancedMesh(geo, volMat, N); vol.frustumCulled = false; vol.castShadow = false;
  const TEINTES = [0xe9e7e0, 0xe9e7e0, 0x20242b, 0x20242b, 0x5f9ec2, 0xc9b48b, 0xa08457, 0xc05040, 0x7fae7a], P = Array.from({ length: N }, (_, i) => { vol.setColorAt(i, new THREE.Color(TEINTES[i % TEINTES.length]).multiplyScalar(0.7 + Math.random() * 0.3)); return { x: 1e9, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: Math.random() * 6, b: 0, wa: 0, wb: 0, sol: 0, s: 0.1 + Math.random() * 0.17, leger: i % 9 < 5 ? 1 : 0.55, t: 0 }; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), O = new THREE.Vector3(), S = new THREE.Vector3(); let quota = 0;
  return {
    mats: { decalMat },
    appliquer({ route: r = [], trottoir: t = [], murs = [], facades = [], verre = [], beton: b = [], sol: g = [], objets = [], feuilles = [], marques = [] }) {
      for (const m of marques) chainer(m, 'marquage', marquage);
      for (const m of r) chainer(m, 'route', route, 'roughnessFactor = mix(roughnessFactor, 1., usP * .8);' + SOL(' roughnessFactor *= 1. - .22 * roul;'), bosses); for (const m of t) chainer(m, 'trottoir', trottoir, null, planN || null); for (const m of facades) chainer(m, 'facade', mur(1), vitre, reflet);
      for (const m of murs) chainer(m, 'mur', mur(0.8)); for (const m of objets) chainer(m, 'objet', objet, 'roughnessFactor = mix(roughnessFactor, .3, uPluie * .7);'); for (const m of verre) chainer(m, 'verre', mur(0.3)); for (const m of b) chainer(m, 'beton', beton); for (const m of g) chainer(m, 'sol', sol); for (const m of feuilles) chainer(m, 'feuille', feuille);
    },
    sombre, decalques, ombres, volumes, ombreMat, vol, jour, nuit, pluie,
    onde(x, z, t, f) { iOnde = (iOnde + 1) % 8; ondes.value[iOnde].set(x, z, t, f); },
    // place(joueur) rend [x, z] au bord d'une rue proche ; souffles : voitures { x, z, vx, vz }
    maj(dt, temps, joueur, place, souffles) { tps.value = temps;
      if (dt <= 0) return; quota = Math.min(3, quota + dt * 20); const vent = 0.7 + 0.6 * Math.sin(temps * 0.31) + 0.4 * Math.sin(temps * 0.83), vX = 1.7 * vent, vZ = 0.9 * vent;
      for (let i = 0; i < N; i++) { const p = P[i];
        if (Math.hypot(p.x - joueur.x, p.z - joueur.z) > 85) { if (quota < 1) { M.makeScale(0, 0, 0); vol.setMatrixAt(i, M); continue; } quota--; const q = place(); if (!q) continue; p.x = q[0]; p.z = q[1]; p.sol = surfaceY(p.x, p.z, joueur.y || 0) + 0.04; p.y = p.sol; p.vx = p.vy = p.vz = p.wa = p.wb = 0; p.t = Math.random() * 6; }
        for (const c of souffles) { const dx = p.x - c.x, dz = p.z - c.z, d2 = dx * dx + dz * dz; if (d2 > 20) continue; const v = Math.hypot(c.vx, c.vz); if (v < 7) continue; const d = Math.sqrt(d2) + 0.4, k = Math.min(1, v / 45) * p.leger * dt * 60 / d; p.vx += (c.vx / v * 2.6 + dx / d * 1.4) * k * 0.5; p.vz += (c.vz / v * 2.6 + dz / d * 1.4) * k * 0.5; p.vy += 1.5 * k; p.wa += (Math.random() - 0.5) * 9 * k; p.wb += (Math.random() - 0.5) * 9 * k; }
        const bas = p.y <= p.sol + 0.01; if (bas && (p.t -= dt) < 0) { p.t = 2 + Math.random() * 9; if (vent > 1) { p.vy += 1.1 * p.leger * vent; p.wa += (Math.random() - 0.5) * 6; } }
        if (!bas || Math.abs(p.vy) + Math.abs(p.vx) + Math.abs(p.vz) > 0.05) { const f = Math.exp(-(bas ? 5 : 0.9) * dt); if (!bas) { p.vx += (vX * p.leger - p.vx) * dt * 1.1; p.vz += (vZ * p.leger - p.vz) * dt * 1.1; } else { p.vx *= f; p.vz *= f; }
          p.vy = Math.max(-1.5 * (1.6 - p.leger), Math.min(6, p.vy - (3.4 - 1.8 * p.leger) * dt)) + (bas ? 0 : Math.sin(temps * 3 + i) * 0.7 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.wa * dt; p.b += p.wb * dt; p.wa *= f; p.wb *= f; if (p.y < p.sol) { p.y = p.sol; p.vy = 0; p.b *= 0.6; } }
        vol.setMatrixAt(i, M.compose(O.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.b, p.a, p.b * 0.7)), S.setScalar(p.s))); }
      vol.instanceMatrix.needsUpdate = true;
    },
  };
}
