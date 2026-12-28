// Stations-service de Dakar : positions reelles (OpenStreetMap, ODbL), modele et enseignes inventes.
// Un modele = une geometrie (couleurs par sommet, aL = [lumiere la nuit, brillance]) et une planche d'enseignes partagee.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const STATIONS_SN = [[931,-371],[1425,-113],[99,514],[274,-5170],[-2927,-8467],[5506,-11021],[-1807,-6445],[-1757,-7128],[-763,-3170],[-2783,-2930],[-1355,-6434],[20237,-3860],[-1775,-4531],[1158,-9516],[1271,-9583],[-1310,-1492],[26986,-5302],[-1596,-4714],[12293,-8652],[10490,-8804],[-2475,-3715],[5790,-11178],[3141,-10991],[31212,-7265],[5316,-10425],[-7696,-8107],[5824,-10120],[8670,-11653],[-595,-7998],[1384,-7931],[22983,-3102],[-3487,-5011],[-365,-3060],[75,-6053],[-1735,-3538],[-3302,-6412],[27256,-14506],[13270,-11443],[-6954,-8810],[-6603,-9000],[27709,-5543],[-2953,-3136],[-5168,-6376],[-5056,-5460],[-5137,-5350],[-500,-8565],[6133,-12617],[79,-1265],[-2926,-3000],[-800,-3307],[4987,-11813],[-159,303],[-2852,-7532],[-1934,-5835],[290,-619],[-1612,-2669],[-1825,-3066],[-1858,-3025],[-2942,-3088],[-1697,-3498],[78,-1378],[17576,-5260],[1227,-3715],[-2820,-7607],[10015,-8633],[1778,-10311],[3074,-8441],[4424,-8574],[12,-1336],[1490,-8290],[260,-1826],[-543,-753],[-7911,-8531],[-7908,-8628],[-2144,-994],[-298,-6291],[23070,-1721],[23102,-1665],[11462,-13657],[242,-7241],[4194,-8352],[4788,-8073],[9576,-8617],[-2010,-8337],[7512,-10471],[13028,-10940],[13007,-11080],[-6578,-9068],[2245,-8302],[6701,-8475],[9532,-11022],[1419,-6508],[9297,-8583],[8406,-8439],[15362,-6349],[331,-2602],[-3358,-8033],[-1210,-3745],[22872,-11062],[-1171,-3422],[-1288,-3750],[-1559,-1779],[-978,-1672],[-930,-888],[19213,-12184],[22320,-9831],[22530,-10190],[20779,-7918],[19688,-4105],[26892,-5204],[24243,-3396],[30461,-6905],[26755,-5075],[28209,-15093],[29114,-15681],[27980,-14985],[-3662,-7027],[16132,-15984],[19823,-14156],[-3154,-3401],[-810,-5653],[19674,-6488],[-1350,-2578],[-754,-3864],[-2065,-997],[-613,-754],[13831,-7795],[14868,-6709],[14406,-7008],[15261,-6437],[4763,-10905],[-3318,-3398],[-460,-3113],[3317,-8518],[4416,-8145],[-819,-9797],[12526,-12478],[-3814,-3742],[467,1209],[-3262,-7855],[-2855,-9196],[-7301,-8671],[28794,-5009],[28041,-5664],[270,708],[-1740,-1937],[7690,-10653],[9990,-12935],[1086,-5994],[1031,-6018],[-772,-3565],[-543,-9669],[16766,-9238],[-1375,-4978]];
export const EMPRISE = [25, 23]; // largeur le long de la rue, profondeur
const LIVREES = [
  { nom: 'TERANGA', a: '#1f5fae', b: '#e2571b', c: '#ffffff' },
  { nom: 'BAOBAB', a: '#0f7a4c', b: '#f0b72a', c: '#ffffff' },
  { nom: 'CAP ÉNERGIE', a: '#c22b26', b: '#23282d', c: '#ffffff' },
];
const TW = 1024, TH = 512, NL = LIVREES.length;
function planche(g) {
  LIVREES.forEach((l, n) => { g.save(); g.translate(0, n * TH); g.fillStyle = '#fff'; g.fillRect(0, 0, TW, TH);
    const txt = (t, x, y, c, p, m, al = 'left') => { g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; let k = p; do { g.font = `700 ${k}px "Barlow Condensed","Segoe UI",Arial,sans-serif`; k -= 2; } while (g.measureText(t).width > m && k > 10); g.fillText(t, x, y); };
    const goutte = (x, y, r) => { g.fillStyle = l.b; g.beginPath(); g.moveTo(x, y - r * 1.25); g.bezierCurveTo(x + r * 1.3, y - r * 0.1, x + r * 0.9, y + r, x, y + r); g.bezierCurveTo(x - r * 0.9, y + r, x - r * 1.3, y - r * 0.1, x, y - r * 1.25); g.fill(); g.fillStyle = l.c; g.beginPath(); g.arc(x - r * 0.1, y + r * 0.3, r * 0.36, 0, 7); g.fill(); };
    // bandeau de l'auvent
    g.fillStyle = '#f6f6f3'; g.fillRect(0, 0, TW, 72); g.fillStyle = l.a; g.beginPath(); g.moveTo(430, 0); g.lineTo(TW, 0); g.lineTo(TW, 72); g.lineTo(392, 72); g.fill(); g.fillStyle = l.b; g.beginPath(); g.moveTo(404, 0); g.lineTo(430, 0); g.lineTo(392, 72); g.lineTo(366, 72); g.fill(); g.fillRect(0, 66, 370, 6); goutte(52, 37, 21); txt(l.nom, 92, 38, l.a, 58, 260); 
    // bandeau de la boutique
    g.fillStyle = l.a; g.fillRect(0, 76, 700, 64); g.fillStyle = l.b; g.fillRect(0, 134, 700, 6); txt('Boutique · Café · Lavage', 350, 106, '#fff', 46, 640, 'center');
    // vitrine
    const d = g.createLinearGradient(0, 144, 0, 344); d.addColorStop(0, '#d9d2c0'); d.addColorStop(1, '#6f695d'); g.fillStyle = d; g.fillRect(0, 144, 700, 200);
    for (let r = 0; r < 4; r++) { let a = 10; while (a < 440) { const w = 7 + Math.random() * 12, h = 16 + Math.random() * 14; g.fillStyle = ['#c23b2e', '#e0a92e', '#2f6fa8', '#efe9da', '#3f8f5c', '#7a4a24'][Math.random() * 6 | 0]; g.fillRect(a, 144 + 46 + r * 44 - h, w, h); a += w + 1; } g.fillStyle = '#8d8778'; g.fillRect(6, 144 + 46 + r * 44, 440, 4); }
    g.fillStyle = '#3f4346'; g.fillRect(560, 156, 110, 60); g.fillStyle = '#c8b089'; g.fillRect(548, 270, 140, 74);
    g.fillStyle = '#23282b'; for (const x of [0, 150, 300, 448, 540, 692]) g.fillRect(x, 144, 8, 200); g.fillRect(0, 144, 700, 7); g.fillRect(0, 334, 700, 10); g.fillStyle = l.b; g.fillRect(452, 236, 86, 7);
    // totem : logo, prix en francs CFA
    g.fillStyle = l.a; g.fillRect(720, 80, 120, 400); g.fillStyle = '#f6f6f3'; g.fillRect(720, 80, 120, 150); goutte(780, 140, 32); txt(l.nom, 780, 206, l.a, 34, 108, 'center');
    [['Super', '990'], ['Gasoil', '755'], ['Ouvert', '24h/24']].forEach(([t, v], k) => { txt(t, 728, 254 + k * 68, '#fff', 24, 100); g.fillStyle = '#0c0e10'; g.fillRect(728, 268 + k * 68, 104, 34); txt(v, 780, 286 + k * 68, k < 2 ? '#ff5a3c' : '#7fe3a0', 34, 96, 'center'); }); g.fillStyle = l.b; g.fillRect(720, 468, 120, 12);
    // pompe : ecran, volume, prix, pistolets
    g.fillStyle = '#e9eaea'; g.fillRect(860, 80, 150, 300); g.fillStyle = l.a; g.fillRect(860, 80, 150, 46); txt(l.nom, 935, 104, '#fff', 30, 130, 'center'); g.fillStyle = '#6f7478'; g.fillRect(874, 136, 122, 84); for (const [y, v] of [[146, '14 266'], [178, '14,40']]) { g.fillStyle = '#a9c4c9'; g.fillRect(890, y, 92, 26); txt(v, 978, y + 14, '#1b2428', 24, 84, 'right'); }
    g.fillStyle = '#0f9a5a'; g.fillRect(876, 232, 52, 18); g.fillStyle = '#23282d'; g.fillRect(942, 232, 52, 18); txt('SUPER', 902, 242, '#fff', 16, 48, 'center'); txt('GASOIL', 968, 242, '#fff', 16, 48, 'center'); g.fillStyle = '#2a2d30'; for (const x of [878, 950]) { g.fillRect(x, 262, 42, 62); g.fillStyle = '#111'; g.fillRect(x + 12, 270, 16, 44); g.fillStyle = '#2a2d30'; } g.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 6; k++) g.fillRect(872, 336 + k * 7, 126, 3);
    g.fillStyle = '#fff'; g.fillRect(900, 420, 120, 90); g.restore(); });
}
const zone = (n, x, y, w, h) => [x / TW, 1 - (n * TH + y + h) / (TH * NL), (x + w) / TW, 1 - (n * TH + y) / (TH * NL)];
function modele(n) {
  const l = LIVREES[n], G = [], BLANC = zone(n, 930, 440, 40, 40);
  const pose = (g, coul, { lum = 0, bri = 0, uv = null } = {}) => { if (g.index) g = g.toNonIndexed(); const N = g.attributes.position.count, c = new THREE.Color(coul), col = new Float32Array(N * 3), a = new Float32Array(N * 2), U = g.attributes.uv; const z = uv || BLANC;
    for (let i = 0; i < N; i++) { col.set([c.r, c.g, c.b], i * 3); a.set([lum, bri], i * 2); const u = U ? U.getX(i) : 0.5, v = U ? U.getY(i) : 0.5; U.setXY(i, z[0] + (z[2] - z[0]) * u, z[1] + (z[3] - z[1]) * v); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aL', new THREE.BufferAttribute(a, 2)); G.push(g); return g; };
  const boite = (w, h, d, x, y, z, c, o) => pose(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c, o);
  const plan = (w, h, x, y, z, ry, uv, o = {}) => pose(new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y + h / 2, z), 0xffffff, { uv, ...o });
  const tube = (r, h, x, y, z, c, o, s = 10) => pose(new THREE.CylinderGeometry(r, r, h, s).translate(x, y + h / 2, z), c, o);
  const [W, D] = EMPRISE;
  { const s = new THREE.BoxGeometry(W, 0.14, D, 14, 1, 12).translate(0, 0.0, 0), g = pose(s, 0xa9a49a), p = g.attributes.position, a = g.attributes.aL; for (let i = 0; i < p.count; i++) a.setX(i, 0.34 * Math.exp(-((p.getX(i) / 7) ** 2 + ((p.getZ(i) - 2) / 4.6) ** 2))); } // dalle, eclairee sous l'auvent
  // auvent
  const ay = 4.9, az = 2; boite(15, 0.95, 8.6, 0, ay, az, 0xf1f1ee, { bri: 0.3 }); const F = zone(n, 0, 0, TW, 72), f2 = zone(n, 0, 0, 588, 72);
  plan(15, 0.95, 0, ay, az + 4.32, 0, F, { lum: 1, bri: 0.7 }); plan(15, 0.95, 0, ay, az - 4.32, Math.PI, F, { lum: 1, bri: 0.7 }); plan(8.6, 0.95, 7.52, ay, az, Math.PI / 2, f2, { lum: 1, bri: 0.7 }); plan(8.6, 0.95, -7.52, ay, az, -Math.PI / 2, f2, { lum: 1, bri: 0.7 });
  for (const x of [-4.6, 0, 4.6]) for (const z of [-2.1, 2.1]) boite(1.3, 0.05, 0.6, x, ay - 0.05, az + z, 0xfffaf0, { lum: 1.6 });
  for (const x of [-4.6, 4.6]) for (const z of [-0.0]) { boite(0.36, ay, 0.36, x, 0, az + z, 0xeeeeea, { bri: 0.4 }); boite(0.4, 1.1, 0.4, x, 0.2, az + z, l.b, { bri: 0.4 }); }
  // ilots et pompes
  const P = zone(n, 860, 80, 150, 300);
  for (const x of [-4.6, 4.6]) { boite(1.25, 0.2, 5.4, x, 0.06, az, 0xd9d5cb); for (const s of [-1, 1]) { boite(1.27, 0.14, 0.5, x, 0.1, az + s * 2.46, s > 0 ? 0xc23b2e : 0xe9b428); pose(new THREE.TorusGeometry(0.42, 0.055, 6, 14, Math.PI).translate(x, 0.62, az + s * 2.45), 0xe9b428, { bri: 0.5 }); for (const k of [-1, 1]) tube(0.055, 0.6, x + k * 0.42, 0.06, az + s * 2.45, 0xe9b428, { bri: 0.5 }, 7); }
    for (const z of [-1.2, 1.2]) { pose(new RoundedBoxGeometry(0.62, 1.62, 0.86, 2, 0.06).translate(x, 1.06, az + z), 0xe6e7e7, { bri: 0.5 }); boite(0.66, 0.24, 0.9, x, 1.8, az + z, l.a, { bri: 0.5, lum: 0.4 }); for (const s of [-1, 1]) plan(0.8, 1.55, x + s * 0.318, 0.28, az + z, s * Math.PI / 2, P, { bri: 0.6, lum: 0.45 });
      for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0.3, 1.7, 0.5], [0.42, 1.0, 0.62], [0.42, 0.42, 0.55], [0.4, 0.55, 0.3], [0.36, 0.95, 0.18]].map(([a, b, d]) => new THREE.Vector3(x + s * a, b, az + z + d * Math.sign(z)))); pose(new THREE.TubeGeometry(c, 14, 0.022, 5), 0x141414, { bri: 0.3 }); } } }
  // boutique
  const bz = -8.4; boite(13, 3.7, 5, 0, 0.06, bz, 0xeeebe3); boite(13.3, 0.18, 5.3, 0, 3.76, bz, 0xd8d4ca); plan(13.02, 1.0, 0, 2.72, bz + 2.53, 0, zone(n, 0, 76, 700, 64), { lum: 1, bri: 0.5 }); plan(12.2, 2.55, 0, 0.12, bz + 2.515, 0, zone(n, 0, 144, 700, 200), { lum: 0.9, bri: 1 }); boite(13, 0.08, 1.3, 0, 2.66, bz + 3.1, 0xf2f2ef); boite(13.02, 0.5, 5.02, 0, 0.06, bz, l.a);
  boite(0.9, 0.66, 0.36, 5.4, 4, bz + 1, 0xd9d9d5); tube(0.55, 1.3, -5, 3.94, bz - 1, 0x23282b, {}, 14); // climatiseur, citerne sur le toit
  // casier a gaz, glaciere, bacs, gonfleur
  boite(1.7, 1.5, 0.6, -5.3, 0.07, bz + 3.0, 0x4b5053); for (let k = 0; k < 4; k++) tube(0.17, 0.52, -5.95 + k * 0.43, 0.75, bz + 3.36, k % 2 ? 0x2f6fa8 : 0xd8702a, { bri: 0.4 }, 9); boite(1.1, 0.95, 0.7, 5.2, 0.07, bz + 3.0, 0xe9ecee, { bri: 0.5 }); boite(1.12, 0.2, 0.72, 5.2, 0.6, bz + 3.0, l.b, { bri: 0.4 });
  for (const x of [-7.4, 7.4]) tube(0.24, 0.85, x, 0.07, 4.6, 0x2f6b4a, {}, 9); boite(0.45, 1.35, 0.35, 10.6, 0.07, -3.4, 0xd33a2c, { bri: 0.5 });
  // totem des prix
  const tx = W / 2 - 1.6, tz = D / 2 - 1.5, T = zone(n, 720, 80, 120, 400); boite(1.62, 6.4, 0.34, tx, 0.06, tz, 0xe9e9e6, { bri: 0.4 }); for (const s of [0, Math.PI]) plan(1.62, 5.4, tx, 1.05, tz + (s ? -0.175 : 0.175), s, T, { lum: 1.1, bri: 0.6 }); boite(2.1, 0.3, 1, tx, 0.06, tz, 0xc9c4b8);
  const g = mergeGeometries(G); g.computeBoundingSphere(); g.userData.partage = true; return g;
}
export const nuitStation = { value: 0 };
let GEO = null, MAT = null;
export function preparer(canvasTex) {
  const t = canvasTex(TW, TH * NL, planche, false); document.fonts?.load('700 40px "Barlow Condensed"').then((f) => { if (f.length) { planche(t.image.getContext('2d')); t.needsUpdate = true; } }).catch(() => { });
  MAT = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.8 });
  MAT.onBeforeCompile = (sh) => { sh.uniforms.uSn = nuitStation;
    sh.vertexShader = 'attribute vec2 aL; varying vec2 vSL; varying vec3 vSP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSL = aL; vSP = position;');
    sh.fragmentShader = `uniform float uSn; varying vec2 vSL; varying vec3 vSP;
float snh(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.77); }
float snn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(snh(i), snh(i + vec2(1, 0)), f.x), mix(snh(i + vec2(0, 1)), snh(i + vec2(1, 1)), f.x), f.y); }\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float sol = 1. - smoothstep(.07, .12, vSP.y), n = snn(vSP.xz * .7) * .6 + snn(vSP.xz * 3.1) * .4, huile = smoothstep(.62, .8, snn(vSP.xz * 1.3 + 9.)) * exp(-pow((abs(vSP.x) - 2.4) / 1.6, 2.)) + smoothstep(.7, .85, snn(vSP.xz * .9 + 40.)) * .4;
        vec2 j = abs(fract(vSP.xz / 3.2) - .5); float jt = smoothstep(.488, .497, max(j.x, j.y)); vec3 dalle = diffuseColor.rgb * (.78 + .34 * n) * (1. - .5 * huile) * (1. - .4 * jt); // dalle : taches d'huile, joints
        float mur = (1. - sol) * (1. - vSL.y), pied = mur * smoothstep(1.3, 0., vSP.y) * .3; vec3 c = mix(diffuseColor.rgb * (1. - .12 * mur * snn(vec2((vSP.x + vSP.z) * 3., vSP.y * .4))), vec3(.42, .31, .2), pied); diffuseColor.rgb = mix(c, dalle, sol * step(vSL.y, .01));
        diffuseColor.rgb *= mix(1., .62, step(vSP.y, 4.88) * step(4.7, vSP.y) * step(vSL.x, .5)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .12, vSL.y);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vSL.x * uSn * vec3(1., .95, .86);'); };
  MAT.customProgramCacheKey = () => 'stations-dakar'; return MAT;
}
// liste : [{ x, z, rot, n }] -> un InstancedMesh par livree
export function poser(group, liste, ombres) {
  GEO ||= LIVREES.map((_, n) => modele(n)); const o = new THREE.Object3D();
  LIVREES.forEach((_, n) => { const L = liste.filter(s => s.n === n); if (!L.length) return; const im = new THREE.InstancedMesh(GEO[n], MAT, L.length); L.forEach((s, i) => { o.position.set(s.x, 0, s.z); o.rotation.y = s.rot; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.computeBoundingSphere(); im.castShadow = ombres; im.receiveShadow = true; group.add(im); });
}
// obstacles pour les voitures : boutique, deux ilots, totem [cx, cz, demi-largeur, demi-profondeur]
export const OBSTACLES = [[0, -8.4, 6.5, 2.5], [-4.6, 2, 0.65, 2.8], [4.6, 2, 0.65, 2.8], [EMPRISE[0] / 2 - 1.6, EMPRISE[1] / 2 - 1.5, 0.9, 0.3]];
