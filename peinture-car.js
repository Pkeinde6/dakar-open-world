// Peinture a la main des cars rapides : bandeau "Transport en commun", losanges, chevrons, fleurs, lettrage du front.
// Une seule image, projetee sur la caisse (flancs, avant, arriere) ; vitres, joints et pneus gardent leur couleur. Aucun maillage en plus.
//   peindreCar(THREE, MODELS.carrapide)   propulseurs(THREE, mesh, id) : reacteurs de nitro en haut des grosses voitures
const L = 2048, HF = 704, Z0 = 2.9, Y0 = 0.4, Y1 = 2.4; // flancs : z -2.9..2.9, y 0.4..2.4 ; dessous, avant et arriere sur 1024 chacun (x -1.15..1.15)
const C = { r: '#d3261c', j: '#ffd12e', b: '#f7f3e6', v: '#168a45', c: '#49b7e8', n: '#15161a', o: '#f07a1c', m: '#0a2a8c', or: '#f0b429' };
const ton = (h, k) => { const n = parseInt(h.slice(1), 16), f = i => { const v = n >> i & 255; return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }; return `rgb(${f(16)},${f(8)},${f(0)})`; };
function dessiner() {
  const cv = document.createElement('canvas'); cv.width = L; cv.height = HF * 2; const g = cv.getContext('2d'); let gr = 11; const al = () => (gr = (gr * 16807) % 2147483647) / 2147483647;
  const main = v => v + (al() - 0.5) * 3; // main levee : les coins ne tombent jamais tout a fait juste
  // email : chaque facette va du clair au profond ; filet d'or a double trait autour
  const email = (c, x0, y0, x1, y1) => { if (c[0] !== '#') return c; const d = g.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.35, y1); d.addColorStop(0, ton(c, 0.3)); d.addColorStop(0.42, c); d.addColorStop(1, ton(c, -0.42)); return d; };
  const poly = (p, c, bord = C.or, e = 4) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](main(x), main(y))); g.closePath(); g.fillStyle = email(c, x0, y0, x1, y1); g.fill(); if (bord) { g.lineWidth = e + 2.5; g.strokeStyle = '#7a4a06'; g.stroke(); g.lineWidth = e; g.strokeStyle = bord === C.or ? email(C.or, x0, y0, x1, y1) : bord; g.stroke(); } };
  const volute = (x, y, r, s, v = 1) => { g.lineCap = 'round'; for (const [c, w] of [['#6b3f04', r * 0.17], ['#f0b429', r * 0.11], ['#fff0b8', r * 0.035]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let a = 0; a <= 5.4; a += 0.18) { const q = r * (1 - a / 6.4); g[a ? 'lineTo' : 'moveTo'](x + s * (Math.cos(a) * q - r), y + v * Math.sin(a) * q); } g.stroke(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * r * 0.5, y - v * r * 0.9, x + s * r * 1.5, y - v * r * 0.55); g.stroke(); } }; // arabesque doree
  const rond = (x, y, r, c, bord) => { const d = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); d.addColorStop(0, ton(c, 0.75)); d.addColorStop(0.4, c); d.addColorStop(1, ton(c, -0.45)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = d; g.fill(); /* cabochon */ if (bord) { g.lineWidth = Math.max(2, r * 0.14); g.strokeStyle = bord; g.stroke(); } };
  const losange = (x, y, w, h, cs) => cs.forEach((c, i) => { const k = 1 - i / cs.length; poly([[x - w * k, y], [x, y - h * k], [x + w * k, y], [x, y + h * k]], c, i ? null : C.or); });
  const quartiers = (x, y, w, h, a, b, c, d) => { poly([[x - w, y], [x, y - h], [x, y]], a); poly([[x, y - h], [x + w, y], [x, y]], b); poly([[x + w, y], [x, y + h], [x, y]], c); poly([[x, y + h], [x - w, y], [x, y]], d); };
  const fleur = (x, y, r, a, b, n = 8) => { for (let i = 0; i < n; i++) { const t = i / n * 6.283; g.save(); g.translate(x + Math.cos(t) * r * 0.6, y + Math.sin(t) * r * 0.6); g.rotate(t); g.beginPath(); g.ellipse(0, 0, r * 0.42, r * 0.22, 0, 0, 7); g.fillStyle = i % 2 ? a : C.b; g.fill(); g.restore(); } rond(x, y, r * 0.3, b, C.n); };
  const etoile = (x, y, r, c) => { const p = []; for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.62832, k = i % 2 ? r * 0.42 : r; p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } poly(p, c, C.n, 2); };
  const dents = (x0, x1, y, h, cs, w = 34) => { let i = 0; for (let x = x0; x < x1 - 1; x += w, i++) poly([[x, y], [x + w, y], [x + w / 2, y + h]], cs[i % cs.length], null); };
  const barres = (x0, x1, y, h, cs, w = 40, inc = 14) => { let i = 0; for (let x = x0; x < x1; x += w, i++) poly([[x, y + h], [x + inc, y], [x + inc + w, y], [x + w, y + h]], cs[i % cs.length], null); };
  const mot = (t, x, y, h, larg, c, ombre = C.n) => { g.save(); g.font = `900 ${h}px "Arial Black",Archivo,Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const k = Math.min(1.25, larg / g.measureText(t).width); g.translate(x, y); g.scale(k, 1); g.lineJoin = 'round'; if (ombre) { g.fillStyle = ombre; g.fillText(t, h * 0.07, h * 0.07); } g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); };
  const X = z => (z + Z0) / (2 * Z0) * L, Y = y => (Y1 - y) / (Y1 - Y0) * HF; // metres -> pixels des flancs
  // ---- flancs
  dents(0, L, Y(2.36), 26, [C.r, C.v, C.b], 30); barres(0, L, Y(2.27), 12, [C.m, C.b], 26, 6); mot('SUBA AMUL PASS', X(0.1), Y(2.13), 44, 640, C.r, C.b); // centre : les reacteurs du haut cachent l'arriere des deux cotes
  
  for (const z of [-1.05, 1.25]) fleur(X(z), Y(2.13), 26, C.r, C.j); for (const z of [-1.55, 1.75]) etoile(X(z), Y(2.13), 24, C.v);
  barres(0, L, Y(1.445), 10, [C.r, C.b, C.v, C.b, C.m, C.b], 22, 5); mot('TRANSPORT EN COMMUN', X(-0.35), Y(1.335), 50, 1120, C.n, null); etoile(X(-2.45), Y(1.335), 24, C.r); etoile(X(1.5), Y(1.335), 22, C.r); mot('25 PLACES', X(1.98), Y(1.335), 30, 150, C.r, null);
  { const h0 = Y(1.235), h1 = Y(0.46), h = h1 - h0, m = (h0 + h1) / 2; barres(0, L, h0, 22, [C.j, C.r, C.b, C.v], 34, 16);
    const xc = X(0.08); // grand panneau entre les roues
    poly([[xc - 330, m + 8], [xc - 180, h0 + 36], [xc + 180, h0 + 36], [xc + 330, m + 8], [xc + 180, h1 - 30], [xc - 180, h1 - 30]], C.m, C.j, 8);
    quartiers(xc, m + 6, 118, h * 0.36, C.r, C.j, C.v, C.c); losange(xc, m + 6, 52, h * 0.16, [C.n, C.o, C.b]); for (const s of [-1, 1]) { fleur(xc + s * 186, m + 6, 46, C.o, C.j); for (let i = 0; i < 3; i++) poly([[xc + s * (244 + i * 26), m - 46 + i * 12 + 6], [xc + s * (262 + i * 26), m + 6], [xc + s * (244 + i * 26), m + 58 - i * 12], [xc + s * (232 + i * 26), m + 6]], [C.r, C.b, C.j][i], null); etoile(xc + s * 118, h0 + 60, 19, C.j); etoile(xc + s * 118, h1 - 54, 19, C.j); }
    barres(xc - 330, xc + 330, h1 - 20, 20, [C.r, C.j], 30, 12);
    for (const s of [-1, 1]) { volute(xc + s * 120, m - 74, 30, s, 1); volute(xc + s * 120, m + 86, 30, s, -1); volute(xc + s * 306, h0 + 62, 24, s, 1); volute(xc + s * 306, h1 - 52, 24, s, -1); } rond(xc, m + 6, 19, C.r, C.or);
    for (const [z, s] of [[-2.42, 1], [2.45, -1]]) { const x = X(z); quartiers(x, m, 74, h * 0.34, C.j, C.r, C.b, C.v); losange(x, m, 30, h * 0.14, [C.n, C.c]); for (let i = 0; i < 3; i++) poly([[x + s * (96 + i * 30), h0 + 34], [x + s * (122 + i * 30), h0 + 34], [x + s * (104 + i * 30), h0 + 92], [x + s * (82 + i * 30), h0 + 92]], [C.r, C.b, C.v][i], null); }
    for (const z of [-1.44, 1.6]) { const x = X(z); for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + (i + 0.5) / 9), r0 = 212, r1 = 262; poly([[x + Math.cos(a - 0.12) * r0, m + 150 + Math.sin(a - 0.12) * r0], [x + Math.cos(a) * r1, m + 150 + Math.sin(a) * r1], [x + Math.cos(a + 0.12) * r0, m + 150 + Math.sin(a + 0.12) * r0]], [C.j, C.b, C.r][i % 3], null); } } }
  // ---- avant (a gauche) et arriere (a droite), 1024 x 704 chacun
  const face = (ox, arr) => { const x = v => ox + (v + 1.15) / 2.3 * 1024, y = v => HF + Y(v), c = x(0); g.save(); g.beginPath(); g.rect(ox, HF, 1024, HF); g.clip();
    dents(ox, ox + 1024, y(2.38), 26, [C.r, C.v, C.b], 34); mot(arr ? 'BA BENEEN YOON' : 'DAKAR', c, y(2.22), 62, arr ? 640 : 420, C.r, C.b); for (const s of [-1, 1]) fleur(c + s * (arr ? 390 : 300), y(2.2), 34, C.v, C.j);
    if (!arr) { barres(ox, ox + 1024, y(1.46), 14, [C.r, C.j, C.v], 34, 8); mot('ALHAMDOULILLAH', c, y(1.33), 50, 400, C.r, C.j); for (const s of [-1, 1]) { fleur(c + s * 330, y(1.09), 56, C.o, C.j); for (let i = 0; i < 4; i++) poly([[c + s * (60 + i * 46), y(1.2)], [c + s * (84 + i * 46), y(1.2)], [c + s * (72 + i * 46), y(0.98)]], [C.j, C.r, C.b, C.v][i], null); quartiers(c + s * 360, y(0.72), 84, 60, C.r, C.j, C.v, C.b); } losange(c, y(1.09), 44, 40, [C.b, C.r, C.j]); barres(ox, ox + 1024, y(0.56), 26, [C.r, C.b, C.m, C.j], 44, 18); }
    else { barres(ox, ox + 1024, y(1.44), 12, [C.r, C.b, C.v, C.b], 30, 8); mot('DALAL AK JÀMM', c, y(1.335), 52, 760, C.r, null); barres(ox, ox + 1024, y(1.235), 24, [C.j, C.r, C.b, C.v], 40, 16); for (const s of [-1, 1]) { quartiers(c + s * 210, y(0.86), 150, 110, C.r, C.j, C.v, C.c); losange(c + s * 210, y(0.86), 66, 50, [C.n, C.o, C.b]); fleur(c + s * 420, y(1.03), 44, C.o, C.j); etoile(c + s * 420, y(0.72), 30, C.b); } for (const s of [-1, 1]) { volute(c + s * 40, y(1.05), 34, s, 1); volute(c + s * 40, y(0.72), 30, s, -1); rond(c + s * 210, y(0.86), 17, C.r, C.or); } fleur(c, y(1.05), 48, C.r, C.j); etoile(c, y(0.74), 38, C.j); }
    g.restore(); }; face(0, false); face(1024, true);
  // coups de pinceau, eclats et soleil : la peinture n'est jamais lisse
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.globalAlpha = 0.05 + al() * 0.16; g.beginPath(); g.ellipse(al() * L, al() * HF * 2, 1 + al() * 5, 0.6 + al() * 1.4, al() * 0.4, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.05 + al() * 0.08; g.fillStyle = al() < 0.5 ? '#fff' : '#2a1a0c'; g.fillRect(al() * L, al() * HF * 2, 20 + al() * 110, 1 + al() * 2.5); }
  return cv;
}
let image = null; const faits = new WeakSet();
// Chaque peinture est rangee sous une cle ; la matiere garde la cle dans userData.peintPar, que clone() et copy() recopient (onBeforeCompile, lui, se perd).
// reposer(racine) : repeint les matieres copiees apres coup (vernis, couleur du garage, exemplaire du joueur). Rien ne se passe si tout est deja peint.
export const PEINTRES = new Map();
export function reposer(racine) { racine?.traverse(o => { const m = o.isMesh && o.material, k = m && m.userData && m.userData.peintPar; if (!k || faits.has(m)) return; const f = PEINTRES.get(k); if (f) { faits.add(m); f(m); } }); }
export function peindreCar(THREE, modele) {
  if (!modele) return; if (!image) { image = new THREE.CanvasTexture(dessiner()); image.colorSpace = THREE.SRGBColorSpace; image.anisotropy = 8; } const uni = { value: image };
  // la petite voiture lit la meme peinture, agrandie a la taille du car
  const mini = /mini/.test(modele.userData.model || modele.userData.nomPeint || ''), nom = mini ? 'car-mini' : 'car', ech = mini ? 'vec3(1.43,1.47,1.54)' : 'vec3(1.)';
  if (!PEINTRES.has(nom)) PEINTRES.set(nom, m => { const av = m.onBeforeCompile, cle = m.customProgramCacheKey();
    m.onBeforeCompile = function (s, r) { av.call(this, s, r); if (s.vertexShader.includes('vCarN;')) return; /* deja peint : une matiere copiee puis repeinte */ s.uniforms.tCar = uni; s.vertexShader = 'varying vec3 vCar,vCarN;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vCar=position*${ech};vCarN=normal;`);
      s.fragmentShader = 'uniform sampler2D tCar;varying vec3 vCar,vCarN;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 cp=vCar,cn=normalize(vCarN),k0=diffuseColor.rgb; float M=max(k0.r,max(k0.g,k0.b)),mn=min(k0.r,min(k0.g,k0.b)),sat=(M-mn)/max(M,.001),fl=step(abs(cn.z),abs(cn.x)); vec2 w=vec2(-1.);
        float hy=(cp.y-${Y0})/${(Y1 - Y0).toFixed(1)};
        if(abs(cn.y)<.8&&hy>0.&&hy<1.){ if(fl>.5&&abs(cp.x)>.72&&cn.x*cp.x>0.) w=vec2((cp.x>0.?-cp.z:cp.z)/${2 * Z0}+.5,.5+hy*.5); else if(fl<.5&&abs(cp.z)>1.9&&cn.z*cp.z>0.) w=vec2((cp.z>0.?cp.x:-cp.x)/4.6+(cp.z>0.?.25:.75),hy*.5); }
        vec4 pe=texture2D(tCar,w); float blanc=step(.45,M)*(1.-smoothstep(.1,.22,sat))*step(1.2,cp.y)*step(cp.y,1.46), ok=w.x<0.?0.:max(smoothstep(.45,.65,sat)*step(.02,M),blanc);
        diffuseColor.rgb=mix(k0,pe.rgb*mix(vec3(1.),diffuse,.75),pe.a*ok); float gl=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb=max(vec3(0.),mix(vec3(gl),diffuseColor.rgb,1.+.1*smoothstep(.12,.4,sat))); float bl=step(max(k0.r,k0.g),k0.b)*smoothstep(.3,.6,sat)*(1.-pe.a*ok), jn=smoothstep(.25,.5,k0.r)*smoothstep(.15,.3,k0.g)*step(k0.b,.2)*(1.-pe.a*ok); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.055,.42)*(.7+M*1.6),bl*.75); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.6,.03)*(.55+.5*M),jn*.7); }`); };
    m.customProgramCacheKey = () => cle + '|' + nom + '-peint'; m.needsUpdate = true; });
  modele.traverse(o => { if (o.isMesh && !o.material.transparent && /^Material$|jaune|bleu|pieces_mates/.test(o.material.name || '')) o.material.userData.peintPar = nom; }); reposer(modele);
}
// ---- propulseurs du haut : [demi-ecart, hauteur, recul depuis l'arriere, taille, teinte, bande]
export const HAUTS = { carrapide: [0.98, 2.46, 0.02, 1, 0xf2b01e, 0x123a9a], b_carrapide: [1.02, 2.92, 0.1, 1.08, 0xf2b01e, 0x123a9a], ndiaga: [1.0, 2.42, 0.02, 1.05, 0xf1eee6, 0x168a45], b_ndiaga: [1.04, 2.88, 0.1, 1.12, 0xf1eee6, 0x168a45], r_camion: [1.0, 3.2, 0.1, 1.12, 0xf5b400, 0x16181b], r_camion2: [1.0, 3.2, 0.1, 1.12, 0x0a3f86, 0xf4f1ea], r_belier: [1.0, 3.2, 0.1, 1.12, 0x5a3420, 0xc8261c] };
// ---- pots lateraux des taxis, au ras du bas de caisse : [demi-ecart, hauteur, sortie z, longueur, taille du jet, teinte, damier]
export const COTES = { taxisn: [0.93, 0.27, -0.62, 1.15, 0.62, 0x15161a, 0xffc21a], b_taxi: [1.2, 0.46, -0.6, 1.2, 0.72, 0xa8432a, 0xf1e7cf] };
// ou sortent les jets en plus des pots d'origine : { e : demi-ecart, h : hauteur, av : metres devant l'arriere, k : taille } ; null si la voiture n'en a pas
const lus = new Map(); export function sortiesDe(id, len = 4.4) { if (lus.has(id)) return lus.get(id); const h = HAUTS[id], c = COTES[id], r = h ? { e: h[0], h: h[1], av: 0, k: 1.5 } : c ? { e: c[0], h: c[1], av: len / 2 - 0.08 + c[2], k: c[4] } : null; lus.set(id, r); return r; }
let mPots = null, mBraise = null; const potsDe = new Map();
function pots(THREE, id, fondre) { // carenage plat a deux tubes superposes : ouies devant, damier peint, coupe en biseau derriere. Tout est fondu en deux maillages
  const [X, Y, Z, L, , c1, c2] = COTES[id], P = [], B = [], K = new THREE.Color(), V = (x, y) => new THREE.Vector2(x, y);
  const mettre = (g, c) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); K.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) K.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); P.push(g); };
  for (const s of [-1, 1]) { const T = g => g.translate(s * X, Y, Z);
    const f = new THREE.Shape(); f.moveTo(0.1, -0.095); f.lineTo(L - 0.3, -0.095); f.quadraticCurveTo(L - 0.05, -0.08, L, 0.01); f.lineTo(L - 0.16, 0.085); f.lineTo(0.18, 0.085); f.closePath(); // profil : z vers l'avant, y ; nez effile
    const car = new THREE.ExtrudeGeometry(f, { depth: 0.09, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.022, bevelSegments: 3 }); mettre(T(car.rotateY(-Math.PI / 2).translate(0.045, 0, 0)), c1);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) mettre(T(new THREE.BoxGeometry(0.006, 0.042, 0.042).translate(s * 0.069, -0.036 + k * 0.042, 0.24 + i * 0.042)), (i + k) % 2 ? c2 : 0x111214);
    for (let i = 0; i < 4; i++) mettre(T(new THREE.BoxGeometry(0.008, 0.075, 0.018).rotateX(0.5).translate(s * 0.069, -0.004, L - 0.42 + i * 0.06)), 0x050506);
    for (const y of [-0.045, 0.048]) { const t = new THREE.LatheGeometry([V(0.03, -0.02), V(0.034, -0.1), V(0.042, -0.1), V(0.042, 0.1), V(0.037, 0.2)], 18).rotateX(Math.PI / 2); const p = t.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < -0.05) p.setZ(i, p.getZ(i) + p.getX(i) * s * 0.9 - 0.02); t.computeVertexNormals(); mettre(T(t.translate(0, y, 0)), 0xd9dadd); mettre(T(new THREE.TorusGeometry(0.043, 0.006, 6, 18).translate(0, y, 0.05)), 0x6f6a72); B.push(T(new THREE.CircleGeometry(0.032, 14).rotateY(Math.PI).translate(0, y, 0.02)).toNonIndexed()); }
    for (const z of [0.3, L - 0.3]) mettre(T(new THREE.BoxGeometry(0.16, 0.03, 0.05).translate(-s * 0.09, 0.05, z)), 0x2a2b2e); }
  return [fondre(P), fondre(B)];
}
let G = null, mats = null; const peintures = new Map();
function geometries(THREE, fondre) { // un vrai petit reacteur : levre chromee, cone d'entree, carenage galbe, tuyere en petales, pylone profile
  const V = l => l.map(([r, z]) => new THREE.Vector2(r, z)), tour = (l, n = 28) => new THREE.LatheGeometry(V(l), n).rotateX(Math.PI / 2); // y du profil -> z, l'avant est +z
  const petales = []; for (let i = 0; i < 12; i++) { const g = new THREE.BoxGeometry(0.088, 0.014, 0.3).rotateX(-0.2).translate(0, 0.176, -0.1).rotateZ(i / 12 * Math.PI * 2); petales.push(g); }
  const aubes = []; for (let i = 0; i < 14; i++) aubes.push(new THREE.BoxGeometry(0.026, 0.15, 0.012).rotateY(0.6).translate(0, 0.115, 1.6).rotateZ(i / 14 * Math.PI * 2));
  const pylone = s => { const f = new THREE.Shape(); f.moveTo(0.3, 0); f.lineTo(1.4, 0); f.lineTo(1.25, -0.34); f.lineTo(0.42, -0.34); f.closePath(); const g = new THREE.ExtrudeGeometry(f, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); return g.rotateY(-Math.PI / 2).translate(0.045, -0.12, 0).rotateZ(-s * 0.55); };
  return { carene: tour([[0.2, 0.05], [0.232, 0.3], [0.248, 0.7], [0.25, 1.1], [0.243, 1.5], [0.232, 1.7]]), bande: tour([[0.2555, 0.98], [0.257, 1.0], [0.2565, 1.22], [0.2545, 1.24]]), filet: tour([[0.2505, 0.52], [0.2525, 0.54], [0.2525, 0.6], [0.2505, 0.62]]), levre: new THREE.TorusGeometry(0.218, 0.03, 10, 30).translate(0, 0, 1.71),
    fond: new THREE.CircleGeometry(0.21, 24).translate(0, 0, 1.56), cone: new THREE.ConeGeometry(0.075, 0.2, 16).rotateX(Math.PI / 2).translate(0, 0, 1.66), aubes: fondre(aubes), petales: fondre(petales), gorge: tour([[0.15, -0.12], [0.17, 0.06], [0.14, 0.3]]), braise: new THREE.CircleGeometry(0.135, 20).rotateY(Math.PI).translate(0, 0, 0.12), anneau: new THREE.TorusGeometry(0.178, 0.013, 8, 26).translate(0, 0, 0.03), pg: pylone(1), pd: pylone(-1) };
}
export function propulseurs(THREE, mesh, id = mesh.userData.model, fondre = globalThis.__fondre) {
  const h = HAUTS[id]; if (!h && !COTES[id] || !fondre) return; let p = mesh.userData.propulseurs; if (p) { p.visible = true; return; }
  if (!h) { let g = potsDe.get(id); if (!g) potsDe.set(id, g = pots(THREE, id, fondre)); mPots ||= new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.32 }); mBraise ||= new THREE.MeshStandardMaterial({ color: 0x2a1208, emissive: 0xff7a22, emissiveIntensity: 1.1 });
    p = new THREE.Group(); g.forEach((q, i) => { const o = new THREE.Mesh(q, i ? mBraise : mPots); o.userData.deNitro = true; o.castShadow = !i; p.add(o); }); mesh.userData.propulseurs = p; mesh.add(p); return; }
  if (!G) { G = geometries(THREE, fondre); const M = o => new THREE.MeshStandardMaterial(o); mats = { chrome: M({ color: 0xd9dadd, metalness: 0.95, roughness: 0.16 }), titane: M({ color: 0x6f6a72, metalness: 0.9, roughness: 0.34 }), noir: M({ color: 0x111214, metalness: 0.5, roughness: 0.55, side: THREE.DoubleSide }), braise: M({ color: 0x2a1208, emissive: 0xff7a22, emissiveIntensity: 1.1 }) }; }
  const peint = c => { let m = peintures.get(c); if (!m) peintures.set(c, m = new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.15, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12 })); return m; }, A = peint(h[4]), B = peint(h[5]);
  p = new THREE.Group(); const lz = mesh.userData.cfg?.len || 6; for (const s of [-1, 1]) { const g = new THREE.Group();
    for (const [k, m] of [['carene', A], ['bande', B], ['filet', B], ['levre', mats.chrome], ['fond', mats.noir], ['cone', mats.chrome], ['aubes', mats.titane], ['petales', mats.titane], ['gorge', mats.noir], ['braise', mats.braise], ['anneau', mats.chrome], [s > 0 ? 'pg' : 'pd', B]]) { const o = new THREE.Mesh(G[k], m); o.castShadow = k === 'carene'; o.userData.deNitro = true; g.add(o); }
    g.scale.setScalar(h[3]); g.position.set(s * h[0], h[1], -lz / 2 + h[2]); p.add(g); }
  mesh.userData.propulseurs = p; mesh.add(p);
}
