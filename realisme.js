// Dakar Open World — passe de realisme, posee par-dessus le moteur (Three.js 0.160).
//   const realisme = appliquerRealisme(ctx);                   une fois, apres loadAll() et avant le premier rendu
//   realisme.maj(dt, { player, time, night, autres, boost });  a chaque image, juste avant le rendu
//   realisme.regler({ sable: 0.8 });                           0 = ville propre, 1 = ville reprise par le desert (uniform, immediat)
//   realisme.habiller(objet, { taille });                      vehicule fabrique ailleurs : salissure, ombre, feux
// Rien n'est modifie tant que la fonction n'est pas appelee. Aucune passe plein ecran, aucune allocation par image.
// ctx.qualite : 0 = GPU integre, 1 = moyen, 2 = haut. ctx.sable : 0 a 1, 0 par defaut.
// ctx optionnels : feuillages / tissus (materiaux traverses par le soleil), murs (autres materiaux de batiments a ensabler),
// hauteurSol (goudron au-dessus de l'origine des voitures : 0.02, surfaceY() les pose sur la chaussee ; 0.2 si elles restent a 0
// alors que la rue est plus haute), sans (effets a couper : rue, marquage, sol, murs, feuilles, brume, etalonnage, voitures, ombres, feux,
// poussiere, traces, flammes).

import { poserLivree } from './livrees.js?v=1';
import { UREF } from './reflets.js?v=12';
const SABLE = 'vec3(.56,.37,.21)';

// Accroche du GLSL apres un #include du shader standard ; l'include reste en place, donc les accroches se cumulent.
const apres = (src, nom, code) => src.replace(`#include <${nom}>`, `#include <${nom}>\n${code}`);
const avant = (src, nom, code) => src.replace(`#include <${nom}>`, `${code}\n#include <${nom}>`);

const vus = new WeakSet();
// Chaine un onBeforeCompile derriere celui du materiau. La cle de programme garde l'ancienne : sans cela deux materiaux aux
// accroches differentes partageraient le meme programme. clone() est suivi, car Material.copy oublie onBeforeCompile.
function chainer(mat, nom, accroche) {
  if (vus.has(mat)) return; vus.add(mat);
  const ancien = mat.onBeforeCompile, cle = mat.customProgramCacheKey();
  mat.onBeforeCompile = function (sh, r) { ancien.call(this, sh, r); accroche(sh); };
  mat.customProgramCacheKey = () => `${cle}|rls-${nom}`;
  mat.clone = function () { const m = Object.getPrototypeOf(this).clone.call(this); chainer(m, nom, accroche); return m; };
  mat.needsUpdate = true;
}

// Bruit de valeur raccordable, 128 x 128. R : grandes taches, G : taches moyennes, B : fissures, A : grain.
function textureBruit(THREE) {
  const N = 128, d = new Uint8Array(N * N * 4), grilles = {};
  const g = (p, k) => (grilles[p + '_' + k] ||= Float32Array.from({ length: p * p }, Math.random));
  const val = (x, y, p, k) => { const G = g(p, k), u = x / N * p, v = y / N * p, i = u | 0, j = v | 0; let f = u - i, h = v - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h);
    const a = G[j * p + i], b = G[j * p + (i + 1) % p], c = G[((j + 1) % p) * p + i], e = G[((j + 1) % p) * p + (i + 1) % p]; return (a + (b - a) * f) * (1 - h) + (c + (e - c) * f) * h; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const p = (y * N + x) * 4, crete = 1 - Math.abs(val(x, y, 6, 2) * .65 + val(x, y, 17, 3) * .35 - .5) * 2;
    d[p] = 255 * (val(x, y, 4, 0) * .6 + val(x, y, 9, 0) * .4); d[p + 1] = 255 * (val(x, y, 11, 1) * .6 + val(x, y, 27, 1) * .4);
    d[p + 2] = 255 * Math.max(0, (crete - .93) / .07); d[p + 3] = 255 * val(x, y, 64, 4);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true; return t;
}

import { relever } from './relief.js?v=9';
export function appliquerRealisme(ctx) {
  const { THREE, renderer, scene, sun, sunDir, qualite = 0, roadMat, sideMat, bldMat, markMat, ground, MODELS = {} } = ctx;
  const SOL = ctx.hauteurSol ?? 0.02, effets = [], sans = new Set(ctx.sans || []);
  const actif = (nom) => { if (sans.has(nom)) return false; effets.push(nom); return true; };
  const U = {
    bruit: { value: textureBruit(THREE) }, chaud: { value: 0 }, temps: { value: 0 }, brume: { value: 0 }, ombre: { value: new THREE.Vector3() },
    forces: { value: new THREE.Vector2() }, ecran: { value: 600 }, sable: { value: Math.min(1, Math.max(0, ctx.sable || 0)) }, nuit: { value: new THREE.Vector2() },
  };

  // ---- 1 bruit, 2 relief, 3 rugosite : la rue perd sa repetition, les marquages s'usent. Avec `sable`, des langues de sable
  // recouvrent le goudron (rides de vent dans la normale, voile qui file au ras du sol) sans jamais l'effacer tout a fait.
  // ---- 7 reflet : au loin et par forte chaleur le goudron renvoie l'horizon, comme une flaque.
  const varyingMonde = (sh) => { sh.uniforms.uRlsBruit = U.bruit; sh.uniforms.uRlsSable = U.sable; sh.uniforms.uRlsTemps = U.temps;
    sh.vertexShader = 'varying vec3 vRls;\n' + apres(sh.vertexShader, 'project_vertex', `#ifdef USE_INSTANCING
      vRls = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
    #else
      vRls = (modelMatrix * vec4(transformed, 1.)).xyz;
    #endif`); };
  const TETE = `uniform sampler2D uRlsBruit; uniform float uRlsSable, uRlsTemps; varying vec3 vRls;
    float rlsCouv(vec4 n) { return uRlsSable <= 0. ? 0. : smoothstep(0., .13, n.r * .5 + n.g * .5 - mix(.8, .41, uRlsSable)); }
    vec3 rlsRides(vec2 w, float g, float force) { float p = dot(w, vec2(23.6, 15.2)) + g * 22.; // une ride tous les 22 cm, effacee des qu'elle devient plus fine que quelques pixels
      return vec3(.84, 0., .54) * cos(p) * force * (1. - smoothstep(.5, 1.7, fwidth(p))); }\n`;
  const RELIEF = 'if (rlsC > .01) normal = normalize(mix(normal, normalize(mat3(viewMatrix) * vec3(0., 1., 0.)), rlsC * .7) + mat3(viewMatrix) * rlsRides(vRls.xz, rlsN.g, .2 * rlsC * smoothstep(.3, .62, rlsN.a * .4 + rlsN.r * .6)));';
  const accrocheRue = (route) => (sh) => {
    varyingMonde(sh); sh.uniforms.uRlsChaud = U.chaud;
    let f = sh.fragmentShader;
    f = apres(f, 'color_fragment', `vec4 rlsN = texture2D(uRlsBruit, vRls.xz / 53.);
      float rlsC = rlsCouv(rlsN), rlsH = smoothstep(.6, .82, rlsN.r);
      diffuseColor.rgb *= mix(.88, 1.08, rlsN.r) * (1. - rlsH * .12);
      ${route ? 'diffuseColor.rgb *= mix(vec3(.47, .48, .5), vec3(.85), uRlsSable); // le jeu eclaircit ce goudron scanne : enrobe sombre et net sans sable' : ''}
      ${qualite > 0 ? 'vec4 rlsF = texture2D(uRlsBruit, vRls.zx / 11.); diffuseColor.rgb *= (1. - rlsF.b * .3 * smoothstep(.35, .6, rlsN.g)) * mix(.95, 1.05, rlsF.a);' : ''}
      if (uRlsSable > 0.) {
        float rlsV = texture2D(uRlsBruit, vec2(dot(vRls.xz, vec2(.84, .54)) / 60. - uRlsTemps * .09, dot(vRls.xz, vec2(-.54, .84)) / 7.)).g; // voile pousse par le vent
        diffuseColor.rgb = mix(diffuseColor.rgb, ${SABLE} * .8, uRlsSable * (.22 + .55 * smoothstep(.52, .8, rlsV)));
        diffuseColor.rgb = mix(diffuseColor.rgb, ${SABLE} * mix(.8, 1.15, rlsN.g), rlsC);
      }`);
    f = apres(f, 'roughnessmap_fragment', `roughnessFactor = mix(clamp(roughnessFactor * ${route ? '.72' : '.88'} - rlsH * .16, .34, 1.), 1., max(rlsC, uRlsSable * .5));`);
    // grain du goudron adouci : la normale scannee, a pleine force, fait gresiller le reflet du soleil
    f = apres(f, 'normal_fragment_maps', 'normal = normalize(mix(normal, normalize(mat3(viewMatrix) * vec3(0., 1., 0.)), .55));\n' + RELIEF);
    if (route) f = avant(f, 'opaque_fragment', `#ifdef USE_FOG
      { vec3 rlsW = cameraPosition - vRls; float rlsD = length(rlsW), rlsG = rlsW.y / rlsD + .004 * sin(rlsD * .21 + uRlsTemps * 2.6) * sin(vRls.x * .9 + uRlsTemps * 3.7);
        outgoingLight = mix(outgoingLight, fogColor * 1.12, (1. - smoothstep(.008, .03, rlsG)) * uRlsChaud * .7 * (1. - rlsC)); }
      #endif`);
    sh.fragmentShader = 'uniform float uRlsChaud;\n' + TETE + f;
  };
  if (actif('rue')) { if (roadMat) chainer(roadMat, 'route' + qualite, accrocheRue(true)); if (sideMat) chainer(sideMat, 'trottoir' + qualite, accrocheRue(false)); }
  if (markMat && actif('marquage')) chainer(markMat, 'marquage', (sh) => {
    varyingMonde(sh);
    sh.fragmentShader = TETE + apres(sh.fragmentShader, 'color_fragment', `vec4 rlsN = texture2D(uRlsBruit, vRls.xz / 7.);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .26, .25), smoothstep(.5, .75, rlsN.g * .7 + rlsN.a * .3) * mix(.22, .85, uRlsSable));
      if (uRlsSable > 0.) { vec4 n = texture2D(uRlsBruit, vRls.xz / 53.); diffuseColor.rgb = mix(mix(diffuseColor.rgb, ${SABLE} * .8, uRlsSable * .4), ${SABLE} * mix(.8, 1.15, n.g), rlsCouv(n)); }`);
  });
  if (ground && actif('sol')) chainer(ground.material, 'sol', (sh) => {
    varyingMonde(sh);
    sh.fragmentShader = TETE + apres(apres(sh.fragmentShader, 'color_fragment', `vec4 rlsN = vec4(.5); float rlsC = 0.;
      if (uRlsSable > 0.) { rlsN = texture2D(uRlsBruit, vRls.xz / 53.); rlsC = uRlsSable;
        diffuseColor.rgb = mix(diffuseColor.rgb, ${SABLE} * mix(.78, 1.18, rlsN.g) * (.75 + .5 * dot(diffuseColor.rgb, vec3(.5))), rlsC * .8); }`), 'normal_fragment_maps', RELIEF);
  });

  // ---- 4 occlusion : le bas des murs s'assombrit la ou le ciel ne l'eclaire plus ; avec `sable`, congere au pied et salissure.
  if (actif('murs')) for (const m of [bldMat, ...(ctx.murs || [])]) if (m) chainer(m, 'mur', (sh) => {
    varyingMonde(sh);
    sh.fragmentShader = TETE + apres(sh.fragmentShader, 'color_fragment', `float rlsY = max(vRls.y, 0.); diffuseColor.rgb *= 1. - .42 * exp(-rlsY * 1.5);
      if (uRlsSable > 0.) { vec4 n = texture2D(uRlsBruit, vec2(vRls.x + vRls.z, rlsY * .25) / 31.);
        float crasse = smoothstep(.35, .75, n.g) * (.35 + .5 * exp(-rlsY * .12)); // coulures et poussiere collee
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.62, .46, .32) + vec3(.05, .03, .015), uRlsSable * min(1., crasse + .25));
        diffuseColor.rgb = mix(diffuseColor.rgb, ${SABLE} * mix(.8, 1.1, n.a), uRlsSable * (1. - smoothstep(0., .22, rlsY - n.r * n.r * 3.6))); }`);
  });

  // ---- 6 transluscence : la lumiere du soleil traverse les feuilles et les toiles vues a contre-jour.
  const translucide = (k) => (sh) => { sh.fragmentShader = apres(sh.fragmentShader, 'lights_fragment_end', `#if NUM_DIR_LIGHTS > 0
      { float rlsT = max(dot(-normal, directionalLights[0].direction), 0.) * (.45 + .55 * pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.), 3.));
        reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vec3(1.1, 1.05, .7) * rlsT * ${k} * RECIPROCAL_PI; }
      #endif`); };
  if ((ctx.feuillages || ctx.tissus) && actif('feuilles')) { for (const m of ctx.feuillages || []) chainer(m, 'feuille', translucide('.9')); for (const m of ctx.tissus || []) chainer(m, 'tissu', translucide('.75')); }

  // ---- 10 brume : elle se teinte de soleil quand on regarde vers lui. Commun a tous les materiaux eclaires, sans uniform.
  const C = THREE.ShaderChunk;
  if (actif('brume') && !C.fog_fragment.includes('rlsFogS')) {
    C.fog_fragment = C.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `vec3 rlsFogC = fogColor;
	#if ( defined( STANDARD ) || defined( LAMBERT ) ) && NUM_DIR_LIGHTS > 0
		float rlsFogS = max( dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ), 0. ); rlsFogS *= rlsFogS; rlsFogS *= rlsFogS;
		rlsFogC += fogColor * directionalLights[ 0 ].color / max( 1., directionalLights[ 0 ].color.r * .8 ) * vec3( .3, .22, .13 ) * rlsFogS;
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, rlsFogC, fogFactor );`);
  }
  // ---- 12 image : au niveau 0 le jeu saute la passe d'etalonnage ; elle est faite ici, dans le tone mapping ACES deja paye.
  if (qualite === 0 && actif('etalonnage') && !C.tonemapping_pars_fragment.includes('rlsL')) {
    C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(/(vec3 ACESFilmicToneMapping\([\s\S]*?)return saturate\( color \);/, `$1color = saturate( color );
	float rlsL = dot( color, vec3( .2126, .7152, .0722 ) ); color = saturate( mix( vec3( rlsL ), color, 1.12 ) * vec3( 1.02, 1., .97 ) );
	return mix( color, color * color * ( 3. - 2. * color ), .14 );`);
  }

  // ---- 9 contour de Fresnel et 3 rugosite sur les vehicules : poussiere au bas de caisse et sur les dessus, contour pris au soleil.
  // Avec `sable` : rouille, eclats de peinture jusqu'au metal, plus de vernis.
  // Peinture (`verni`) : reflet net du ciel par-dessus la couleur, suivant Fresnel. Au niveau 0 c'est une seule lecture de plus de la
  // carte d'environnement, sur les pixels de carrosserie ; aux niveaux 1 et 2 le vernis de MeshPhysicalMaterial s'en charge.
  const accrocheCaisse = (peinture) => (sh) => {
    sh.uniforms.uRlsBruit = U.bruit; sh.uniforms.uRlsSable = U.sable; sh.uniforms.uRlsNuit = U.nuit;
    sh.vertexShader = 'attribute float aDeg; varying float vDeg; varying vec3 vRlsO, vRlsN;\n' + apres(sh.vertexShader, 'begin_vertex', 'vRlsO = position; vRlsN = normal; vDeg = aDeg;');
    let f = apres(sh.fragmentShader, 'color_fragment', `vec4 rlsB = texture2D(uRlsBruit, (vRlsO.zy + vec2(vRlsO.x, vRlsO.x * .6)) * .14);
      float rlsP = (1. - smoothstep(.15, .95, vRlsO.y)) * mix(.35, 1., rlsB.g) * .75 * uRlsSable * 0., rlsK = 0., rlsE = 0.;
      if (uRlsSable > 9.) {
        float n = rlsB.r * .35 + rlsB.g * .5 + rlsB.a * .15; rlsK = uRlsSable * smoothstep(.5, .6, n); rlsE = uRlsSable * smoothstep(.455, .48, n) * (1. - smoothstep(.5, .525, n));
        diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .8, uRlsSable), mix(vec3(.17, .055, .02), vec3(.33, .13, .045), rlsB.a), rlsK * .85); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.32, .3, .28), rlsE * .7);
        rlsP = max(rlsP, uRlsSable * smoothstep(.55, 1., normalize(vRlsN).y) * mix(.25, .8, rlsB.g));
      }
      diffuseColor.rgb = mix(diffuseColor.rgb, ${SABLE} * .85, rlsP);
      float dgP = 0., dgM = 0.; if (vDeg > .02) { vec4 dA = texture2D(uRlsBruit, (vRlsO.zy + vRlsO.x) * vec2(.9, 2.6)), dB = texture2D(uRlsBruit, (vRlsO.zy * .7 + vRlsO.x * .5) * 1.1); float dn = dA.g * .55 + dB.r * .45; // apret gris, puis tole nue la ou le coup est le plus fort
        dgP = smoothstep(.0, .09, vDeg * .62 - dn + .06); dgM = smoothstep(.0, .07, vDeg * .52 - dn - .02); float salet = vDeg * (.25 + .35 * dB.g);
        diffuseColor.rgb = mix(diffuseColor.rgb * (1. - salet), vec3(.2, .195, .185), dgP * .9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .41, .4) * (.6 + .5 * dA.b), dgM); }`);
    f = apres(f, 'roughnessmap_fragment', `roughnessFactor = mix(mix(max(${peinture ? 'min(roughnessFactor, .3)' : 'roughnessFactor'}, uRlsSable * 0.), .92, rlsK), .95, rlsP); roughnessFactor = mix(roughnessFactor, .38, rlsE * (1. - rlsP)); roughnessFactor = mix(mix(roughnessFactor, .8, max(dgP, vDeg * .35)), .42, dgM);`);
    if (peinture === 'metal') { f = apres(f, 'metalnessmap_fragment', `{ float mM = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), mS = (mM - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / max(mM, .02), mP = smoothstep(.015, .09, mM) * mix(.42, .72, smoothstep(.15, .55, mS)); metalnessFactor = max(metalnessFactor, mP); }`); f = apres(f, 'roughnessmap_fragment', 'roughnessFactor = min(roughnessFactor, mix(.45, .17, smoothstep(.015, .09, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)))));'); }
    f = apres(f, 'metalnessmap_fragment', 'metalnessFactor = mix(metalnessFactor, .75, rlsE) * (1. - max(rlsP, rlsK * .8)); metalnessFactor = mix(metalnessFactor * (1. - dgP), .85, dgM);');
    f = apres(f, 'lights_physical_fragment', '#ifdef USE_CLEARCOAT\n material.clearcoat *= (1. - max(dgP, vDeg * .5)) * (1. - rlsP);\n#endif');
    if (peinture) { Object.assign(sh.uniforms, UREF); f = avant(f, 'opaque_fragment', `{ vec3 cI = normalize(-vViewPosition); // paillettes dans le vernis, puis la vraie rue lue dans l'image precedente le long du rayon reflechi
      #if NUM_DIR_LIGHTS > 0
      { float px = length(fwidth(vRlsO)); if (px < .05) { float e = exp2(ceil(log2(max(px * 1.5, .004)))); vec3 ce = floor(vRlsO / e), al = fract(sin(vec3(dot(ce, vec3(127.1, 311.7, 74.7)), dot(ce, vec3(269.5, 183.3, 246.1)), dot(ce, vec3(113.5, 271.9, 124.6)))) * 43758.5453) - .5;
        float ec = pow(saturate(dot(normalize(normal + al * .75), normalize(directionalLights[0].direction - cI))), 110.) * step(.3, al.x) * (1. - smoothstep(.025, .05, px)); outgoingLight += directionalLights[0].color * mix(vec3(.5), diffuseColor.rgb * 2.2, .55) * ec * ${peinture === 'metal' ? '.09' : '.1 * (1. - smoothstep(.6, .9, metalnessFactor))'} * smoothstep(.02, .25, dot(reflectedLight.directDiffuse, vec3(.6))) * (1. - rlsP); } }
      #endif
      if (uRfC > .5) { vec3 cR = reflect(cI, normal); float cF = .05 + .8 * pow(1. - saturate(dot(normal, -cI)), 3.8); if (cR.z < .25) { vec3 cS = vec3(0.); float cW = 0.;
        for (int i = 0; i < 4; i++) { float k = (float(i) + .5) / 4.; vec4 q = uRfP * vec4(-vViewPosition + cR * mix(5., 70., k * k), 1.); vec2 u = q.xy / q.w * .5 + .5; float w = smoothstep(0., .08, u.x) * smoothstep(1., .92, u.x) * smoothstep(0., .1, u.y) * smoothstep(1., .92, u.y) * step(0., q.w); vec3 s = texture2D(uRfT, u).rgb; cS += s * s * w; cW += w; }
        if (cW > .01) outgoingLight = mix(outgoingLight, cS / cW * mix(vec3(1.), diffuseColor.rgb * 2., .25) + outgoingLight * .3, cF * .75 * (cW / 4.) * smoothstep(.25, -.1, cR.z) * (1. - rlsP)); } } }`); }
    f = avant(f, 'opaque_fragment', `{ float oB = mix(.38, 1., smoothstep(.12, .85, vRlsO.y)), oN = normalize(vRlsN).y; outgoingLight *= mix(oB, 1., smoothstep(-.1, .6, oN)) * mix(.55, 1., smoothstep(-.9, .05, oN));
      if (uRlsNuit.x > 0.) { vec3 nL = vec3(1., .7, .44); float haut = max(oN, 0.), fil = pow(max(0., cos(vRlsO.z * .85 - uRlsNuit.y)), 26.), bat = .72 + .28 * cos(uRlsNuit.y);
        outgoingLight += uRlsNuit.x * nL * (diffuseColor.rgb * (.13 + .42 * haut) * bat * mix(.5, 1., oB) + (.02 + .3 * diffuseColor.rgb) * fil * smoothstep(.1, .9, haut) * 1.3 + .05 * fil * smoothstep(.2, .7, vRlsO.y)); } }
      #ifdef USE_FOG
      { vec3 rlsV = normalize(vViewPosition);
        #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV ) && ! defined( USE_CLEARCOAT )
          ${peinture ? 'outgoingLight += getIBLRadiance(rlsV, normal, .06) * (.05 + .95 * pow(1. - saturate(dot(normal, rlsV)), 5.)) * .85 * (1. - rlsP) * (1. - uRlsSable);' : ''}
        #endif
        float rlsR = 1. - saturate(dot(normal, rlsV)); rlsR *= rlsR; outgoingLight += fogColor * rlsR * rlsR * mix(.05, .3, uRlsSable);
        #if NUM_DIR_LIGHTS > 0
          outgoingLight += directionalLights[0].color * (diffuseColor.rgb * .6 + .06) * rlsR * smoothstep(-.3, .9, dot(-rlsV, directionalLights[0].direction)) * smoothstep(-.35, .4, dot(normal, directionalLights[0].direction)) * mix(.4, .8, uRlsSable);
        #endif
      }
      #endif`);
    sh.fragmentShader = (peinture ? 'uniform sampler2D uRfT; uniform mat4 uRfP; uniform float uRfC;\n' : '') + 'uniform sampler2D uRlsBruit; uniform float uRlsSable; uniform vec2 uRlsNuit; varying float vDeg; varying vec3 vRlsO, vRlsN;\n' + f; if (peinture) poserLivree(sh);
  };
  const lum = (c) => c.r * .3 + c.g * .6 + c.b * .1;
  const aire = (g) => { const p = g.attributes.position.array; let s = 0; for (let i = 0; i + 8 < p.length; i += 9) { const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2]; s += Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx); } return s; };
  // Le vernis des niveaux 1 et 2 demande un MeshPhysicalMaterial : copie des seuls champs standard.
  const verni = (m) => { if (!m.isMeshPhysicalMaterial) { const p = new THREE.MeshPhysicalMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(p, m); p.defines = { STANDARD: '', PHYSICAL: '' }; m = p; } m.clearcoat = 1; m.clearcoatRoughness = 0.06; return m; };
  function vernirModele(modele, metal = true) {
    const mailles = modele.children.filter(o => o.isMesh);
    let caisse = mailles.filter(o => o.userData.body);
    if (!caisse.length) { let max = 0, sel = null; for (const o of mailles) { const m = o.material; if (m.transparent || /tire|tyre|interior|pneu/i.test(m.name) || (!m.map && lum(m.color) < 0.04)) continue; const a = aire(o.geometry); if (a > max) { max = a; sel = o; } } if (sel) caisse = [sel]; }
    for (const o of mailles) {
      let m = o.material; const n = m.name || '', peinte = caisse.includes(o);
      // KHR_transmission fait redessiner toute la scene opaque dans une cible a part des qu'une telle vitre est visible : simple transparence a la place
      const trans = m.transmission > 0; if (trans) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, 0.45); m.depthWrite = false; m.needsUpdate = true; }
      if (peinte) { if (qualite > 0) m = o.material = verni(m); m.roughness = Math.min(m.roughness, m.map ? 0.45 : 0.3); }
      else if (/glass|vitre|verre|parebrise|window/i.test(n) && !/light|detail|projector|tail|interior/i.test(n)) { m.color.setRGB(0.03, 0.04, 0.045); m.roughness = 0.05; m.metalness = 0; m.envMapIntensity = 1.5; if (m.transparent) m.opacity = Math.max(m.opacity, 0.45); }
      else if (/chrome|mirror|whitemetal|wheelmetal|^metal_gray/i.test(n) && !m.map) { if (lum(m.color) < 0.35) m.color.setRGB(0.55, 0.55, 0.56); m.metalness = 1; m.roughness = 0.18; }
      if (!m.transparent) { if (peinte) m.envMapIntensity = Math.max(m.envMapIntensity ?? 1, metal ? 2.1 : 1.2); chainer(m, peinte ? metal ? 'peintmetal' : 'peinture' : 'caisse', accrocheCaisse(peinte && (metal ? 'metal' : true))); }
    }
  }

  // ---- 5 ombre portee : un seul rectangle par voiture, calcule dans le shader. Ombre de contact partout ; au niveau 0
  // (pas de shadow map) s'ajoute la boite de la voiture projetee dans la direction du soleil, plus floue en s'eloignant.
  // Profondeur prise sur un plan un peu plus haut le long du meme rayon : l'ombre reste devant le goudron et les marquages.
  const DEVANT = 'vec4 devant(vec3 w, float dh) { vec4 c = projectionMatrix * viewMatrix * vec4(w, 1.); float k = clamp(dh / max(cameraPosition.y - w.y, dh * 2.), 0., .5); vec4 e = projectionMatrix * viewMatrix * vec4(mix(w, cameraPosition, k), 1.); c.z = e.z / max(e.w, .01) * c.w; return c; }\n';
  const matOmbre = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    uniforms: { uS: U.ombre, uF: U.forces, uBrume: U.brume },
    vertexShader: DEVANT + `uniform vec3 uS; attribute vec3 aT; varying vec2 vP; varying vec2 vS; varying vec2 vD; varying float vZ;
      void main() { mat3 M = mat3(modelMatrix); vS = (transpose(M) * uS).xz * aT.y; vD = aT.xz * .5;
        vP = mix(min(vS, 0.) - vD - .5, max(vS, 0.) + vD + .5, position.xz * .5 + .5);
        vec4 w = modelMatrix * vec4(vP.x, position.y, vP.y, 1.); gl_Position = devant(w.xyz, .18); vZ = distance(w.xyz, cameraPosition); }`,
    fragmentShader: `uniform vec2 uF; uniform float uBrume; varying vec2 vP; varying vec2 vS; varying vec2 vD; varying float vZ;
      void main() { vec2 q = abs(vP) - vD * vec2(.86, .93) + .22; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .22;
        float a = uF.x * (1. - smoothstep(-.32, .34, d)), L = length(vS);
        if (uF.y > 0. && L > .05) { vec2 s = vS / L, n = vec2(-s.y, s.x), D = vD * .9, lo = min(vS, 0.) - D, hi = max(vS, 0.) + D;
          float loin = clamp(dot(vP, s) / (L + D.y), 0., 1.), flou = mix(.1, .8, loin);
          float m = min(min(min(vP.x - lo.x, hi.x - vP.x), min(vP.y - lo.y, hi.y - vP.y)), D.x * abs(n.x) + D.y * abs(n.y) - abs(dot(vP, n)));
          a = 1. - (1. - a) * (1. - uF.y * smoothstep(0., flou, m) * (1. - .45 * loin)); }
        vec2 r = abs(abs(vP) - vec2(vD.x - .13, vD.y * .62)); // l'ecrasement noir sous chaque pneu, plus la caisse tout pres du sol
        float pneu = (1. - smoothstep(.06, .24, r.x)) * (1. - smoothstep(.08, .42, r.y)), caisse = 1. - smoothstep(-.5, .04, max(abs(vP.x) - vD.x * .92, abs(vP.y) - vD.y * .94));
        a = 1. - (1. - a) * (1. - .93 * pneu) * (1. - .66 * caisse); float b = vZ * uBrume; a *= exp(-b * b); if (a < .004) discard; gl_FragColor = vec4(.02, .015, .01, a); }`,
  });
  relever(matOmbre); // la recherche de relief.habiller passe par traverse(), muet ici : sans cet appel l'ombre restait a l'altitude zero, sous la rue
  // traverse() muet : le jeu parcourt les voitures pour les cabosser, les repeindre ou cloner leurs geometries, et ne doit pas toucher a l'ombre
  class Ombre extends THREE.Mesh { traverse() { } }
  function ombrer(modele, T) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, SOL, -1, -1, SOL, 1, 1, SOL, 1, 1, SOL, -1], 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute([T.x, T.y, T.z, T.x, T.y, T.z, T.x, T.y, T.z, T.x, T.y, T.z], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), T.z / 2 + T.y * 2.6 + 1); const o = new Ombre(g, matOmbre); o.renderOrder = 2; modele.add(o);
  }

  // ---- 11 lumieres : phares et feux qui rayonnent la nuit, 4 points par voiture en un seul appel, invisibles le jour.
  const SORTIE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  const matFeux = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uE: U.ecran, uBrume: U.brume },
    vertexShader: `uniform float uE, uBrume; varying vec3 vC; void main() { vec4 w = modelMatrix * vec4(position, 1.), v = viewMatrix * w; float av = sign(position.z);
      float f = dot(normalize(mat3(modelMatrix) * vec3(0., 0., av)), normalize(cameraPosition - w.xyz)), b = -v.z * uBrume;
      vC = (av > 0. ? vec3(1.7, 1.45, 1.05) : vec3(1.1, .05, .02)) * smoothstep(-.05, .5, f) * exp(-b * b);
      gl_Position = projectionMatrix * v; gl_PointSize = clamp((av > 0. ? 1.1 : .6) * uE * projectionMatrix[1][1] * .5 / max(-v.z, .5), 3., 110.); }`,
    fragmentShader: `varying vec3 vC; void main() { float d = 1. - min(length(gl_PointCoord - .5) * 2., 1.); d *= d; gl_FragColor = vec4(vC * (d * .35 + d * d * d * 1.3), 1.); ${SORTIE} }`,
  });
  matFeux.visible = false;
  function eclairer(modele, T) {
    const g = new THREE.BufferGeometry(), x = T.x * .36, y = Math.min(T.y * .45, .85), z = T.z / 2 + .06;
    g.setAttribute('position', new THREE.Float32BufferAttribute([x, y, z, -x, y, z, x, y + .1, -z, -x, y + .1, -z], 3));
    const o = new THREE.Points(g, matFeux); o.renderOrder = 4; o.userData.isBar = true; modele.add(o); // isBar : setLOD() le garde allume au loin
  }
  const FAIRE = { voitures: actif('voitures'), ombres: actif('ombres'), feux: actif('feux') };
  for (const nom of Object.keys(MODELS)) {
    const mo = MODELS[nom], T = mo && mo.userData.size; if (!T || mo.userData.rls) continue; mo.userData.rls = true;
    if (FAIRE.voitures) vernirModele(mo, !/^b_|charrette|tricycle/.test(nom)); // les epaves du desert restent mates if (FAIRE.ombres) ombrer(mo, T); if (FAIRE.feux) eclairer(mo, T);
  }
  // vehicule qui ne vient pas de MODELS (origine au sol, avant vers +z) : salissure sur ses materiaux standard, ombre, feux
  function habiller(o, { taille, salir = true, ombre = true, feux = false } = {}) {
    if (o.userData.rls) return o; o.userData.rls = true;
    if (salir && FAIRE.voitures) o.traverse(m => { if (m.isMesh) for (const x of [].concat(m.material)) if (x.isMeshStandardMaterial && !x.transparent) chainer(x, m.userData.body ? 'peinture' : 'caisse', accrocheCaisse(!!m.userData.body)); });
    const T = taille || new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()); if (ombre && FAIRE.ombres) ombrer(o, T); if (feux && FAIRE.feux) eclairer(o, T); return o;
  }

  // ---- Poussiere, traces de pneus et flammes : un objet chacun, tampons fixes, mouvement calcule dans le shader.
  // Positions relatives a une ancre proche : a 170 km de l'origine (Touba) les flottants 32 bits tremblent.
  const NP = [110, 200, 320][qualite], NT = [260, 520, 900][qualite], T0 = -999;
  const gp = new THREE.BufferGeometry(), pPos = new Float32Array(NP * 3), pVit = new Float32Array(NP * 3), pVie = new Float32Array(NP * 3).fill(T0);
  const aPos = new THREE.BufferAttribute(pPos, 3), aVit = new THREE.BufferAttribute(pVit, 3), aVie = new THREE.BufferAttribute(pVie, 3);
  gp.setAttribute('position', aPos); gp.setAttribute('aV', aVit); gp.setAttribute('aL', aVie);
  const poussiere = new THREE.Points(gp, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: U.temps, uE: U.ecran, uC: { value: new THREE.Color() }, uK: U.sable },
    vertexShader: `uniform float uT, uE; attribute vec3 aV, aL; varying float vA, vG; void main() { float t = uT - aL.x, k = t / aL.y;
      if (k < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; vA = 0.; return; }
      vec3 p = position + aV * (1. - exp(-t * 1.6)) / 1.6; p.y += t * .35; vec4 v = modelViewMatrix * vec4(p, 1.); vG = fract(aL.x * 7.13 + aL.z * 3.7);
      gl_Position = projectionMatrix * v; gl_PointSize = min(aL.z * (.5 + 2.4 * sqrt(k)) * uE * projectionMatrix[1][1] * .5 / max(-v.z, .5), ${[170, 260, 380][qualite]}.);
      vA = min(k * 7., 1.) * (1. - k) * (1. - k) * smoothstep(1.5, 5., -v.z); }`,
    fragmentShader: `uniform vec3 uC; uniform float uK; varying float vA, vG; void main() { vec2 q = gl_PointCoord - .5; float r = length(q) * 2.; if (r > 1.) discard;
      float d = 1. - r, bosse = .75 + .25 * sin(q.x * 11. + vG * 40.) * sin(q.y * 13. + vG * 70.); // volute : bord dechire, dessus plus clair
      gl_FragColor = vec4(uC * mix(1.18, .72, gl_PointCoord.y), smoothstep(0., .7, d * bosse) * vA * mix(.32, .62, uK)); ${SORTIE} }`,
  })); poussiere.frustumCulled = false; poussiere.renderOrder = 5; poussiere.visible = false; const COUL = poussiere.material.uniforms.uC.value, BLANC = new THREE.Color(1, 1, 1);
  if (actif('poussiere')) scene.add(poussiere);

  const gt = new THREE.BufferGeometry(), tPos = new Float32Array(NT * 12), tInf = new Float32Array(NT * 12).fill(T0), idx = new Uint16Array(NT * 6);
  for (let i = 0; i < NT; i++) { const a = i * 4; idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], i * 6); }
  const aTp = new THREE.BufferAttribute(tPos, 3), aTi = new THREE.BufferAttribute(tInf, 3); gt.setAttribute('position', aTp); gt.setAttribute('aI', aTi); gt.setIndex(new THREE.BufferAttribute(idx, 1));
  const DUREE = [25, 45, 70][qualite];
  const traces = new THREE.Mesh(gt, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3.5, polygonOffsetUnits: -3.5, uniforms: { uT: U.temps, uBrume: U.brume, uK: U.sable },
    vertexShader: DEVANT + 'uniform float uT, uBrume; attribute vec3 aI; varying float vA, vU; void main() { vec4 w = modelMatrix * vec4(position, 1.); gl_Position = devant(w.xyz, .1); float b = distance(w.xyz, cameraPosition) * uBrume; vA = aI.y * clamp(1. - (uT - aI.x) / ' + DUREE + '., 0., 1.) * exp(-b * b); vU = aI.z; }',
    fragmentShader: 'uniform float uK; varying float vA, vU; void main() { float a = vA * smoothstep(0., .3, vU) * smoothstep(1., .7, vU); if (a < .004) discard; gl_FragColor = vec4(mix(vec3(.02, .019, .018), vec3(.16, .085, .04), uK), a * mix(.5, 1., uK)); }',
  })); traces.frustumCulled = false; traces.renderOrder = 1.5; traces.visible = false; const TRACER = actif('traces'); if (TRACER) scene.add(traces);

  // ---- 11 emissif : flammes orange aux echappements du joueur, 2 x 9 points additifs, sous nitro ; avec `sable`, aussi a l'acceleration.
  const NF = 9, fPos = [], gf = new THREE.BufferGeometry(); for (const s of [-1, 1]) for (let i = 0; i < NF; i++) fPos.push(s, i / (NF - 1), Math.random());
  gf.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
  const flammes = new THREE.Points(gf, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.temps, uE: U.ecran, uF: { value: 0 }, uD: { value: new THREE.Vector3() } },
    vertexShader: `uniform float uT, uE, uF; uniform vec3 uD; varying vec2 vK; void main() { float k = position.y, a = sin(uT * 41. + position.z * 50. + k * 5.), b = sin(uT * 57. + position.z * 90.);
      vec4 v = modelViewMatrix * vec4(position.x * uD.x + a * .07 * k, uD.y + k * .28 * uF + b * .06 * k, -uD.z - k * 1.7 * uF * (.8 + .2 * b), 1.); vK = vec2(k, uF * (.75 + .25 * a));
      gl_Position = projectionMatrix * v; gl_PointSize = min(mix(.34, .62, k) * (.5 + .5 * uF) * uE * projectionMatrix[1][1] * .5 / max(-v.z, .5), 160.); }`,
    fragmentShader: `varying vec2 vK; void main() { float d = 1. - min(length(gl_PointCoord - .5) * 2., 1.); vec3 c = mix(vec3(2.6, 1.5, .55), vec3(1.5, .28, .03), smoothstep(0., .7, vK.x)); gl_FragColor = vec4(c * d * d * (1. - vK.x * .85) * vK.y, 1.); ${SORTIE} }`,
  })); flammes.frustumCulled = false; flammes.renderOrder = 6; flammes.visible = false; flammes.rotation.order = 'YXZ'; const BRULER = actif('flammes'); if (BRULER) scene.add(flammes);

  const ancre = { x: 1e9, z: 1e9 };
  let ip = 0, it = 0, finTraces = T0, finPoussiere = T0, vJoueur = 0, feu = 0;
  const suivis = []; const nouveau = () => ({ debit: 0, vAvant: 0, frein: 0, pose: false, lx: 0, lz: 0, lA: 0, bord: new Float32Array(8) });
  for (let i = 0; i < 9; i++) suivis.push(nouveau()); // le joueur et au plus huit autres
  function reancrer(x, z) { ancre.x = x; ancre.z = z; poussiere.position.set(x, 0, z); traces.position.set(x, 0, z); pVie.fill(T0); tInf.fill(T0); aVie.needsUpdate = aTi.needsUpdate = true; for (const s of suivis) s.pose = false; }
  function grain(x, y, z, vx, vy, vz, taille, vie) {
    const k = ip * 3; ip = (ip + 1) % NP; pPos[k] = x - ancre.x; pPos[k + 1] = y; pPos[k + 2] = z - ancre.z; pVit[k] = vx; pVit[k + 1] = vy; pVit[k + 2] = vz; pVie[k] = U.temps.value; pVie[k + 1] = vie; pVie[k + 2] = taille;
    aPos.needsUpdate = aVit.needsUpdate = aVie.needsUpdate = true; finPoussiere = Math.max(finPoussiere, U.temps.value + vie); poussiere.visible = true;
  }
  function sommet(k, x, y, z, a, u) { const p = k * 3; tPos[p] = x; tPos[p + 1] = y; tPos[p + 2] = z; tInf[p] = U.temps.value; tInf[p + 1] = a; tInf[p + 2] = u; }
  // un vehicule { x, y, z, h, vx, vz } ou { x, y, z, h, v } : panache derriere les roues arriere, traces quand il glisse, freine ou roule dans le sable
  function suivre(s, p, dt, part) {
    const K = U.sable.value, fx = Math.sin(p.h), fz = Math.cos(p.h), vx = p.vx ?? fx * (p.v || 0), vz = p.vz ?? fz * (p.v || 0), vf = vx * fx + vz * fz, vr = vz * fx - vx * fz, v = Math.hypot(vx, vz), y = (p.y || 0) + SOL;
    const dec = (s.vAvant - v) / dt; s.vAvant = v; s.frein += ((dec > 0 && dec < 70 && vf > 0 ? dec : 0) - s.frein) * Math.min(1, dt * 10);
    const glisse = v > 4 ? Math.min(1, Math.max((Math.abs(vr) - 1.6) / 4, (s.frein - 15) / 8, 0)) : 0;
    const cfg = p.cfg, demi = (cfg && cfg.w || 1.8) * 0.41, arr = (cfg && cfg.len || 4.4) * 0.3, rx = -fz, rz = fx;
    s.debit = Math.min(3, s.debit + dt * part * (v > 5 ? Math.min((v - 5) / 25, 1) * (0.5 + K * 1.5) * [9, 20, 34][qualite] + glisse * [9, 22, 40][qualite] : 0));
    while (s.debit >= 1) { s.debit--; const c = Math.random() < 0.5 ? demi : -demi, a = Math.random() - 0.5;
      grain(p.x - fx * arr + rx * c, y + 0.15, p.z - fz * arr + rz * c, vx * 0.2 + rx * (a * 2 + c * K), 0.4 + Math.random() * (0.8 + K * 1.6), vz * 0.2 + rz * (a * 2 + c * K), 0.55 + glisse * 0.4 + K * 0.55 + Math.random() * 0.4, 0.9 + glisse * 0.6 + K * 1.1 + Math.random() * 0.5); }
    const marque = Math.max(glisse > 0.02 ? 0.25 + glisse * 0.45 : 0, K > 0.05 && v > 1 ? K * 0.42 : 0);
    if (!TRACER || !marque) { s.pose = false; return; }
    const cx = p.x - fx * arr - ancre.x, cz = p.z - fz * arr - ancre.z, ex = cx - s.lx, ez = cz - s.lz, d = Math.hypot(ex, ez);
    if (s.pose && d < (glisse > 0.02 ? 0.45 : 1.6)) return;
    const nx = d > 0.01 ? -ez / d : rx, nz = d > 0.01 ? ex / d : rz, relie = s.pose && d < 8, B = s.bord;
    for (let r = 0; r < 2; r++) { // largeur de pneu perpendiculaire au deplacement, pas a la voiture
      const c = r ? demi : -demi, wx = cx + rx * c, wz = cz + rz * c, b = r * 4, gx = wx - nx * 0.12, gz = wz - nz * 0.12, hx = wx + nx * 0.12, hz = wz + nz * 0.12;
      if (relie) { const k = it * 4; it = (it + 1) % NT; sommet(k, B[b], y, B[b + 1], s.lA, 0); sommet(k + 1, B[b + 2], y, B[b + 3], s.lA, 1); sommet(k + 2, gx, y, gz, marque, 0); sommet(k + 3, hx, y, hz, marque, 1); }
      B[b] = gx; B[b + 1] = gz; B[b + 2] = hx; B[b + 3] = hz;
    }
    if (relie) { aTp.needsUpdate = aTi.needsUpdate = true; traces.visible = true; finTraces = U.temps.value + DUREE; }
    s.lx = cx; s.lz = cz; s.lA = marque; s.pose = true;
  }

  function maj(dt, etat) {
    const p = etat.player, nuit = etat.night ? 1 : 0, t = U.temps.value += dt;
    // soleil : longueur d'ombre par metre de hauteur, plafonnee a 2,6 m (golden hour a 9 degres : 6,3 en vrai)
    const h = Math.hypot(sunDir.x, sunDir.z) || 1, l = Math.min(h / Math.max(sunDir.y, 0.1), 2.6);
    U.ombre.value.set(-sunDir.x / h * l, 0, -sunDir.z / h * l);
    const carte = renderer.shadowMap.enabled && renderer.shadowMap.autoUpdate && sun.castShadow; U.forces.value.set(nuit ? 0.7 : carte ? 0.8 : 0.88, carte || nuit ? 0 : 0.66);
    if (nuit || carte) U.ombre.value.set(0, 0, 0);
    { const v = p ? Math.hypot(p.vx || 0, p.vz || 0) : 0; U.nuit.value.x = nuit; U.nuit.value.y = (U.nuit.value.y + v * dt / 12 * Math.PI) % (Math.PI * 200); }
    U.chaud.value = nuit ? 0 : Math.min(1, Math.max(0, (sunDir.y - 0.1) / 0.6)); U.brume.value = scene.fog ? scene.fog.density : 0;
    U.ecran.value = renderer.domElement.height; matFeux.visible = !!nuit;
    COUL.copy(sun.color).lerp(BLANC, 0.55).multiplyScalar(nuit ? 0.05 : 1); { const k = U.sable.value; COUL.r *= 0.8 + k * 0.05; COUL.g *= 0.76 - k * 0.08; COUL.b *= 0.7 - k * 0.18; }
    if (poussiere.visible && t > finPoussiere) poussiere.visible = false; if (traces.visible && t > finTraces) traces.visible = false;
    if (!p || !(dt > 0)) return;
    if (Math.abs(p.x - ancre.x) + Math.abs(p.z - ancre.z) > 1500) reancrer(p.x, p.z);

    suivre(suivis[0], p, dt, 1);
    const autres = etat.autres, n = autres ? Math.min(autres.length, 8) : 0;
    for (let i = 0; i < n; i++) { const a = autres[i], d = Math.abs(a.x - p.x) + Math.abs(a.z - p.z); if (d < 120) suivre(suivis[i + 1], a, dt, 0.7); else suivis[i + 1].pose = false; }

    const v = Math.hypot(p.vx, p.vz), acc = (v - vJoueur) / dt; vJoueur = v; // l'echappement flambe sous nitro, et crache a l'acceleration dans le desert
    feu += ((etat.boost ? 1 : U.sable.value > 0 && acc > 3 && acc < 60 ? 0.55 : 0) - feu) * Math.min(1, dt * (etat.boost ? 12 : 5));
    flammes.visible = BRULER && feu > 0.04;
    if (flammes.visible) { const c = p.cfg, D = flammes.material.uniforms; D.uF.value = feu; D.uD.value.set((c && c.w || 1.8) * 0.26, 0.42 + SOL, (c && c.len || 4.4) / 2); flammes.position.set(p.x, p.y || 0, p.z); flammes.rotation.y = p.h; }
  }
  function regler({ sable } = {}) { if (sable != null) U.sable.value = Math.min(1, Math.max(0, +sable || 0)); return U.sable.value; }
  return { maj, regler, habiller, actif: true, effets };
}
