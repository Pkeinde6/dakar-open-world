// Immeubles modernes : fenetres en creux calculees dans le shader (cadre, vitre, rideau, volet, climatiseur) et vitrines.
// Une facade porte son style dans son u : u = 16 * style + metres / 14. style 0 = surface unie (toits, bandeaux, balcons).
import * as THREE from 'three';

export const STYLE = { logement: 1, moderne: 2, bureau: 3, brut: 4 };

// volume : ombres portees par le vrai soleil de l'ambiance dans les creux et sous les avancees. uv.y porte 8 * (profondeur en dm + 16 * dernier plancher)
export function facades(bldMat, { soleil = null } = {}) { const V = soleil ? (a) => a : () => ''; // ce qui n'existe que dans la version avec volume
  bldMat.map = null; bldMat.emissiveMap = null; bldMat.roughness = 0.88; bldMat.normalScale.setScalar(soleil ? 0.6 : 0.25);
  bldMat.onBeforeCompile = (sh) => { if (soleil) sh.uniforms.uSol = { value: soleil };
    sh.vertexShader = 'flat varying vec3 vCf; varying vec3 vWP; varying vec3 vWN; varying vec2 vF;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vWP = (modelMatrix * vec4(position, 1.)).xyz; vWN = normal; vF = uv; vCf = color.rgb;`);
    sh.fragmentShader = `${V('uniform vec3 uSol; ')}flat varying vec3 vCf; varying vec3 vWP; varying vec3 vWN; varying vec2 vF;
float bh(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.77); }
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
float bte(vec2 q, vec2 a, vec2 b, vec2 w){ vec2 m = smoothstep(a - w, a + w, q) * (1. - smoothstep(b - w, b + w, q)); return m.x * m.y; } // rectangle adouci
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float fVitre = 0., fLum = 0.; vec3 fTeinte = vec3(1.); vec3 fN = normalize(vWN); float fUp = fN.y;
      if (fUp > .5 && vWP.y > 3.5) {
        float n = bn(vWP.xz * .35) * .6 + bn(vWP.xz * 2.1) * .4; diffuseColor.rgb = mix(vec3(.46,.45,.43), vec3(.62,.61,.58), n);
      } else if (vF.x > 8.) {
        float st = floor(vF.x / 16.); vec2 p = vec2((vF.x - 16. * st) * 14., ${soleil ? 'mod(vF.y, 8.)' : 'vF.y'} * 12.4), w = max(fwidth(p) * .75, vec2(.006)); ${V('float bal = floor(st / 8.); st -= 8. * bal; float kO = floor(vF.y / 8.), plO = floor(kO / 16.);')}
        float larg = st < 1.5 ? 3.2 : st < 2.5 ? 4. : st < 3.5 ? 1.75 : 3.4; vec2 cel = vec2(larg, 3.1), id = floor(p / cel), q = p - id * cel; vec3 mur = diffuseColor.rgb;
        float bat = bh(vCf.rg * 917. + vCf.b * 311.); if (st < 2.5 && bat > .62) { vec3 socle = bat > .93 ? vec3(.30, .045, .04) : bat > .86 ? vec3(.55, .22, .07) : bat > .8 ? vec3(.12, .2, .24) : bat > .74 ? vec3(.62, .42, .13) : mur * vec3(.62, .55, .5); float hs = bat > .8 ? 6.2 : 1.05; mur = mix(mur, socle, 1. - smoothstep(hs - w.y, hs + w.y, p.y)); } // soubassement ou deux premiers niveaux d'une autre couleur
        float r = bh(id + st * 17. + floor(vColor.rg * 60. + .5)), r2 = bh(id.yx * 1.7 + 5. + st);
        // ouverture : bas-gauche, haut-droite, en metres dans la travee
        vec2 a, b; float prof = .24;
        if (st < 1.5) { a = vec2(.85, .95); b = vec2(2.35, 2.4); if (r > .86) { a = vec2(1.05, .12); b = vec2(2.15, 2.4); } }
        else if (st < 2.5) { a = vec2(.45, .35); b = vec2(3.55, 2.62); prof = .34; if (r > .8) a.x = 1.9; }
        else if (st < 3.5) { a = vec2(.16, .82); b = vec2(1.59, 2.78); prof = .3; }
        else { a = vec2(1., .95); b = vec2(2.3, 2.35); }
        ${V('bool sortie = bal > .5 && mod(id.x, 2.) < .5 && id.y > .5 && id.y < plO + .5; if (sortie) { if (st > 1.5 && st < 2.5) { a = vec2(.7, .12); b = vec2(3.3, 2.5); } else { a = vec2(larg * .5 - .8, .12); b = vec2(larg * .5 + .8, 2.42); } } // porte-fenetre sur le balcon')}
        float porte = step(id.y, .5) * step(bh(id * 2.7 + st + bat * 9.), .36) * (step(st, 1.5) + step(3.5, st)); if (porte > .5) { a = vec2(1., .17); b = vec2(2.2, 2.34); prof = .16; } // porte metallique sur la rue
        vec3 V = cameraPosition - vWP, T = vec3(fN.z, 0., -fN.x); float sens = sign(dFdx(p.x) * dot(dFdx(vWP), T) + dFdy(p.x) * dot(dFdy(vWP), T) + 1e-9), vn = max(dot(V, fN), .02);
        vec2 dv = vec2(dot(V, T) * sens, V.y) / vn; dv = clamp(dv, -4., 4.);
        float trou = bte(q, a, b, w); vec2 g = q - dv * prof, gi = q - dv * (prof + .3); // plan de la vitre, plan du rideau
        float verre = bte(g, a, b, w);
        ${V(`vec3 so = vec3(dot(uSol, T) * sens, uSol.y, dot(uSol, fN)); float face = smoothstep(.0, .18, so.z); vec2 av = so.xy / max(so.z, .1); // pente de l'ombre portee sur ce mur`)}
        // mur : joints creux, usure legere, coulures sous les appuis
        float salB = clamp(length(vWN) * 2. - 1., 0., 1.); // salete de l'immeuble, portee par la longueur de la normale
        vec2 fw = fwidth(p); bool pres = dot(V, V) < 16900.; if (pres) {
        float usure = bn(vec2(p.x * .5, p.y * .12) + st) * .1 + bn(p * 2.3) * .05; mur *= 1. - usure * (.35 + .65 * salB);
        { float loinU = clamp(1.4 - length(V) / 90., 0., 1.), rep = smoothstep(.56, .6, bn(p * vec2(.21, .17) + st * 9. + r2 * .02)); mur = mix(mur, mur * vec3(.9, .885, .86), rep * .8 * salB); // reprises de peinture
          float cou = bn(vec2(p.x * 3.1, p.y * .16 + st)) * bn(vec2(p.x * 9.7, p.y * .35)); mur *= 1. - smoothstep(.34, .62, cou) * .26 * (.12 + .88 * salB); // coulures de pluie
          float pied = vWP.y + bn(vec2(p.x * .9, 3.)) * .5; mur = mix(mur, vec3(.40, .285, .185) * (.75 + .35 * bn(p * 5.)), smoothstep(1.55, .05, pied) * (.1 + .45 * salB)); // laterite au pied du mur
          float fi = abs(bn(p * vec2(1.1, .8) + 31.) - .5); mur *= 1. - (1. - smoothstep(.0, .012, fi)) * step(.6, bn(p * .19 + 7.)) * .34 * loinU * salB; } // fissures, de pres seulement
        }
        ${V(`{ float lo = length(V), gl = clamp(1.25 - lo / 28., 0., 1.); if (gl > 0.) mur *= 1. + ((bn(p * 27.) - .5) * .2 + (bn(p * 71.) - .5) * .16) * gl; // grain de l'enduit, de pres
          float bas = vWP.y + bn(vec2(p.x * 1.3, 8.)) * .7; mur = mix(mur, vec3(.31, .235, .165), smoothstep(1.25, .1, bas) * .3 * (.4 + .6 * salB)); }`)}
        float coul = smoothstep(1., 0., (a.y - q.y) / 1.) * step(q.y, a.y) * bte(q, vec2(a.x, -1.), vec2(b.x, 9.), vec2(.12)); mur *= 1. - coul * .14 * bn(vec2(p.x * 7., 1.));
        if (st > 3.5) { vec2 j = vec2(p.x + .2 * mod(floor(p.y / .2), 2.), p.y) / vec2(.4, .2), jf = abs(fract(j) - .5), jw = fwidth(j); float jt = max(smoothstep(.5 - .04 - jw.x, .5, jf.x), smoothstep(.5 - .07 - jw.y, .5, jf.y)); mur *= mix(1. - jt * .28, .93, clamp(max(jw.x, jw.y) * 2., 0., 1.)); }
        if (st > 1.5 && st < 2.5) mur = mix(mur, r2 > .72 ? vec3(.2, .105, .055) * (.8 + .3 * bn(vec2(p.x * 26., p.y * 1.5))) : mur * .97, bte(q, vec2(-1., .35), vec2(a.x - .12, 2.62), w) * step(.5, a.x)); // panneau de bois
        if (id.y < .5 && bat > .3 && bat < .62 && st != 2.) { vec2 cq = p / .3, cf = abs(fract(cq) - .5), cw = fwidth(cq); float j = max(smoothstep(.47 - cw.x, .5, cf.x), smoothstep(.47 - cw.y, .5, cf.y)); vec3 ca = bat < .4 ? vec3(.62, .6, .54) : bat < .48 ? vec3(.17, .33, .42) : bat < .55 ? vec3(.2, .38, .27) : vec3(.5, .24, .15); ca *= .86 + .2 * bh(floor(cq)); ca = mix(ca, vec3(.6, .58, .53), clamp(j, 0., 1.) * .55 * clamp(1.3 - max(cw.x, cw.y) * 3., 0., 1.)); mur = mix(mur, ca * (1. - .2 * salB), 1. - smoothstep(1.08 - w.y, 1.08 + w.y, p.y)); } // soubassement carrele
        if (porte > .5) mur = mix(mur, vec3(.5, .48, .44), bte(q, vec2(.78, -.1), vec2(2.42, .17), w)); // marche
        // encadrement clair autour de l'ouverture
        float cadreM = bte(q, a - .09, b + .09, w) - trou; mur = mix(mur, mix(mur, vec3(.82, .8, .76), .7), clamp(cadreM, 0., 1.) * step(st, 1.5));
        ${V(`if (porte < .5 && !sortie && (st < 1.5 || st > 3.5)) { float ap = bte(q, vec2(a.x - .15, a.y - .11), vec2(b.x + .15, a.y), w), os = clamp(.14 * av.y, .05, .4); // appui en saillie et son ombre
          mur *= 1. - mix(.26, .5, face) * bte(q, vec2(a.x - .15 - .14 * av.x * face, a.y - .11 - mix(.12, os, face)), vec2(b.x + .15 - .14 * av.x * face, a.y - .09), w + .015); mur = mix(mur, vec3(.8, .78, .73), ap * .85); }`)}
        vec3 col = mur; if (trou > .002) {
        // interieur : vitre sombre, rideau clair, reflet laisse a la carte d'environnement
        vec3 alu = st < 1.5 ? (r2 > .5 ? vec3(.78, .78, .76) : vec3(.11, .08, .06)) : vec3(.045, .05, .055);
        float haut = clamp((b.y - g.y) / .9, 0., 1.); vec3 dedans = mix(vec3(.20, .255, .31), vec3(.075, .1, .125), haut) * (.7 + .6 * r2);
        float ouvr = .16 + .8 * r, rx = (gi.x - a.x) / (b.x - a.x); float rid = step(rx, ouvr * .5) + step(1. - ouvr * .5, rx); rid = clamp(rid, 0., 1.) * step(.3, r2) * step(st, 2.5);
        dedans = mix(dedans, mix(vec3(.62, .58, .5), vec3(.42, .3, .2), step(.8, r)) * (.72 + .28 * sin(gi.x * 34. + r * 9.)) * .55, rid * .85);
        float volet = st < 1.5 && r2 > .78 ? 1. : 0.; if (volet > .5) { float l = fract(g.y / .07), lw = fw.y / .07; dedans = (r > .5 ? vec3(.12, .2, .24) : vec3(.33, .25, .17)) * mix(.55 + .6 * l, .85, clamp(lw * 1.6, 0., 1.)); }
        if (porte > .5) { volet = 1.; rid = 0.; float k = bh(id * 7.1 + bat * 31.); dedans = k < .24 ? vec3(.07, .2, .4) : k < .45 ? vec3(.08, .27, .17) : k < .64 ? vec3(.36, .1, .06) : k < .82 ? vec3(.3, .32, .33) : vec3(.42, .27, .1); float n = abs(fract(g.x / .15) - .5), nw = fw.x / .15; dedans *= mix(.78 + .4 * smoothstep(.1, .3, n), 1., clamp(nw * 1.6, 0., 1.)); dedans *= 1. - .35 * bte(g, vec2(a.x + .1, 1.12), vec2(b.x - .1, 1.18), w); dedans = mix(dedans, vec3(.34, .2, .11), smoothstep(.55, .75, bn(p * vec2(3.1, 1.7))) * .5 * salB + .3 * smoothstep(.55, .17, g.y)); }
        float mx = (a.x + b.x) * .5, bord = 1. - bte(g, a + .055, b - .055, w); bord = max(bord, (1. - smoothstep(.022, .022 + w.x, abs(g.x - mx))) * step(st, 2.5)); if (st > 1.5 && st < 2.5) bord = max(bord, 1. - smoothstep(.022, .022 + w.y, abs(g.y - 2.05)));
        vec3 fond = mix(dedans, alu, bord); float ombreH = smoothstep(0., prof * 1.5, b.y - g.y); fond *= mix(.35, 1., ombreH);
        vec3 tableau = mur * (g.y > b.y ? .3 : g.y < a.y ? .95 : .55); // dessous, appui, joues
        // garde-corps ou grille devant les fenetres de logement
        ${V(`{ vec2 e = g + av * prof; float jour = bte(e, a, b, w + .035); fond *= mix(1., .34, (1. - jour) * face) * mix(.42, 1., smoothstep(.0, .5, b.y - g.y)); tableau = mur * (g.y > b.y ? .22 : g.y < a.y ? mix(.62, 1.05, jour * face) : (g.x < a.x) == (so.x > 0.) ? .4 : mix(.55, .92, face)); } // ombre du linteau et du cote`)}
        col = mix(tableau, fond, verre);
        if (porte < .5 && st < 1.5 && r > .55 && r < .8) { vec2 z = q; float bx = abs(fract(z.x / .13) - .5) * .13, ba = max(1. - smoothstep(.45, .5, fw.x / .13), .0); float barre = (smoothstep(.053, .058, bx)) * bte(z, a, vec2(b.x, b.y), w); col = mix(col, vec3(.03), barre * .85 * ba); }
        col = mix(mur, col, trou);
        fVitre = trou * verre * (1. - bord) * (1. - volet) * (1. - rid * .35); { float o = bh(id * 3.1 + st + floor(vColor.rg * 41.)), t = bh(id * 5.3 + 2.), hp = clamp((g.y - a.y) / (b.y - a.y), 0., 1.); vec3 lu = t < .62 ? vec3(1., .62, .3) : t < .84 ? vec3(1., .8, .55) : t < .94 ? vec3(.72, .86, 1.) : vec3(.35, .55, 1.); fTeinte = lu * (.35 + .65 * smoothstep(.1, 1., hp)) * (.55 + .45 * bn(gi * vec2(3., 1.7) + id * 7.)) * mix(1., .55, rid); fLum = trou * verre * (1. - bord) * (1. - volet) * step(.66, o) * (.35 + .65 * bh(id.yx + 9.)); }
        }
        if (${soleil ? 'false && ' : ''}st > .5 && st < 1.5 && r2 < .2 && r < .86) { vec2 ca = vec2(b.x + .12, 1.02); float cl = bte(q, ca, ca + vec2(.62, .42), w); vec2 cc = (q - ca - vec2(.22, .21)); col = mix(col, mix(vec3(.72, .72, .7), vec3(.09), 1. - smoothstep(.13, .15, length(cc))), cl); col *= 1. - .35 * bte(q, ca - vec2(-.04, .3), ca + vec2(.6, 0.), vec2(.05)); } // climatiseur et son ombre
        ${V(`{ float k = floor(vF.y / 8.), pl = floor(k / 16.), pr = (k - 16. * pl) * .1; if (k > .5) { float n = floor(p.y / 3.1) + 1., d = n * 3.1 - .1 - p.y; if (n <= pl && d > 0. && (bal < .5 || bal > 1.5 || (mod(id.x, 2.) < .5 && q.x + av.x * -.1 > .2 && q.x < larg - .2))) { // plancher en avancee : son ombre, et l'occlusion juste dessous
          float bas = pr * av.y; col *= 1. - .52 * face * (1. - smoothstep(bas - .05 - w.y, bas + .05 + w.y, d)); col *= 1. - .34 * exp(-d * 2.6); } } }`)}
        diffuseColor.rgb = col;
        diffuseColor.rgb *= mix(.7, 1., smoothstep(-.1, 1.9, vWP.y));
      } else if (abs(fN.y) < .5) { float a = vWP.x * fN.z - vWP.z * fN.x, c = bn(vec2(a * 5., vWP.y * .5)) * bn(vec2(a * 17., vWP.y * .9)); diffuseColor.rgb *= .86 + .2 * bn(vec2(a, vWP.y) * 1.7) - .3 * smoothstep(.3, .6, c); } // balcons et bandeaux : coulures`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(max(roughnessFactor, .72), .16, fVitre);')
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\nmetalnessFactor = fVitre * .1; { vec3 Vw = normalize(vWP - cameraPosition); float ry = clamp(Vw.y * 2.2 + .5, 0., 1.), nu = bn(vWP.xz * .05 + Vw.xy * 6.)${V(', fr = pow(1. - min(1., abs(dot(Vw, normalize(vWN)))), 4.)')}; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .55 + mix(vec3(.012, .016, .018), vec3(.055, .085, .12), ry) * (.6 + .8 * nu)${V(' + vec3(.16, .2, .25) * fr')}, fVitre); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, normalize((viewMatrix * vec4(fN, 0.)).xyz) * (gl_FrontFacing ? 1. : 1.), max(fVitre, ' + (soleil ? '.12' : '.5') + ')));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= fLum * fTeinte;');
  };
  bldMat.customProgramCacheKey = () => 'facades-modernes' + (soleil ? '-volume' : ''); bldMat.needsUpdate = true;
}

// ---- relief reel ---- balcons filants, brise-soleil, casquette ; un seul parti par immeuble, comme dans la rue.
// strip et addBox viennent de game.js ; out = cote exterieur du contour
const LINGE = [0xf2efe6, 0x2f6fa8, 0xc23b2e, 0xe0a92e, 0x3f8f5c, 0xdad2c2, 0x7a3f7d, 0x223a5c];
export function partiDe(h, style, t, interdit) { // le type de balcon d'un immeuble, jamais celui du voisin
  if (h < 5) return 'nu'; const p = style === STYLE.bureau ? (t < 0.55 ? 'brise' : 'filant') : style === STYLE.moderne ? (t < 0.6 ? 'filant' : 'nu') : style === STYLE.brut ? 'nu' : t < 0.45 ? 'filant' : t < 0.8 ? 'loggia' : 'nu';
  return p !== interdit ? p : p === 'nu' ? (style === STYLE.logement ? 'loggia' : 'filant') : p === 'loggia' ? 'filant' : 'nu';
}
export function habillerImmeuble(B, pts, h, couleur, style, { strip, addBox, commerce, y0: base = 0, muret = 0.9, profondeur = 0, sens = 0, parti: impose = null, plancher = null }) {
  if (pts.length > 14 && !sens) return; let aire = 0; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length]; aire += a * d - c * b; }
  const out = sens || (aire > 0 ? -1 : 1), faces = out > 0 ? 'ltb' : 'rtb', etages = Math.round(h / 3.1), clair = new THREE.Color(couleur).lerp(new THREE.Color(0xf6f2ea), 0.6).getHex(), t = Math.random();
  let parti = etages < 2 ? 'nu' : style === STYLE.bureau ? (t < 0.55 ? 'brise' : 'filant') : style === STYLE.moderne ? (t < 0.6 ? 'filant' : 'nu') : style === STYLE.brut ? 'nu' : t < 0.45 ? 'filant' : t < 0.8 ? 'loggia' : 'nu';
  if (impose) parti = impose;
  const garde = style === STYLE.moderne ? 0x39444a : Math.random() < 0.35 ? [0xbe6607, 0x2f5f78, 0x7a2f2a, 0x4c6b4f][Math.random() * 4 | 0] : clair, prof = profondeur || 0.45 + Math.random() * 0.2;
  pts.forEach(([ax, az], i) => {
    const [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az); if (L < 1.2) return; const mini = plancher ? plancher(i) : 0; if (mini < 0) return; const ux = (bx - ax) / L, uz = (bz - az) / L;
    strip(B, ax, az, bx, bz, -out * 0.12, 0.12, h + muret, h, clair, out > 0 ? 'rt' : 'lt'); strip(B, ax, az, bx, bz, out * 0.1, 0.1, h + muret + 0.06, h + muret - 0.12, clair, faces); // acrotere et couvertine
    if (commerce && L > 3.5) strip(B, ax, az, bx, bz, out * 0.55, 0.55, 3.22, 3.06, clair, faces); // auvent beton au-dessus des vitrines
    const linge = (y, d, long) => { if (style !== STYLE.logement || y > 13 || Math.random() > 0.4) return; for (let k = 0, m = 0.6 + Math.random() * 3; k < 4 && m < long - 1.2; k++) { const l = 0.45 + Math.random() * 0.6, x0 = ax + ux * m, z0 = az + uz * m; strip(B, x0, z0, x0 + ux * l, z0 + uz * l, out * d, 0.012, y + 1.0, y + 0.2 + Math.random() * 0.35, LINGE[Math.random() * LINGE.length | 0], 'lrt'); m += l + 0.12 + Math.random() * 1.6; } }; // linge qui seche au balcon
    if (L < 4.2) return; const max = Math.min(etages, 14);
    for (let f = 1; f < max; f++) { const y = f * 3.1; if (y < Math.max(base, mini) + 0.2 || y > h - 0.2) continue;
      if (parti === 'filant') { strip(B, ax, az, bx, bz, out * prof, prof, y + 0.1, y - 0.1, clair, faces); strip(B, ax, az, bx, bz, out * (prof * 2 - 0.05), 0.05, y + 0.98, y + 0.1, garde, 'lrt'); linge(y, prof * 2 + 0.03, L); }
      else if (parti === 'brise') strip(B, ax, az, bx, bz, out * 0.22, 0.22, y + 0.08, y - 0.1, clair, faces);
      else if (parti === 'loggia') { const n = Math.max(1, Math.floor(L / 6.4)), w = 2.9; for (let k = 0; k < n; k++) { const m = (k + 0.5) * L / n - w / 2, x0 = ax + ux * m, z0 = az + uz * m, x1 = x0 + ux * w, z1 = z0 + uz * w; strip(B, x0, z0, x1, z1, out * 0.5, 0.5, y + 0.1, y - 0.1, clair, faces); strip(B, x0, z0, x1, z1, out * 0.97, 0.04, y + 1, y + 0.1, garde, 'lrt'); for (const [e, g] of [[x0, z0], [x1, z1]]) strip(B, e, g, e + uz * -out * -0.96, g + ux * out * 0.96, 0, 0.03, y + 1, y + 0.1, garde, 'lr'); } }
      else if (f < 7 && parti === 'nu') strip(B, ax, az, bx, bz, out * 0.05, 0.05, y + 0.08, y - 0.08, clair, faces);
    }
    if (parti === 'brise' && L > 6 && !base && !mini) { const r = Math.atan2(ux, uz), n = Math.min(26, Math.floor(L / 1.75)); for (let k = 0; k <= n; k++) { const d = Math.min(L - 0.1, k * 1.75), x = ax + ux * d - uz * out * 0.24, z = az + uz * d + ux * out * 0.24; addBox(B, x, 3.1, z, 0.46, Math.max(0.5, h - 3.1), 0.13, r, clair); } }
  });
  return parti;
}
