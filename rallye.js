// Vehicules de rallye-raid pour la piste de plage : prototype, pick-up et camion. Tout est modelise ici, livrees inventees, aucune marque.
// creerRallye({ THREE, mergeGeometries, toCreasedNormals, MODELS, CAR_CFG }) ajoute les modeles. Avant : +z, sol : y = 0, roues reperees par userData.roue.
import { TISSU, TRAVERSE } from './tissu.js?v=2';
import { textureLivree, uvLivree } from './peinture-voitures.js?v=5';
export const RALLYE = [
  { id: 'r_proto', nom: 'Proto des dunes', classe: 'rallye', len: 4.35, w: 2.3, haut: 1.86, vmax: 76, no: '07', tons: ['#0B5FA8', '#F2F1EC', '#FF4A12'] },
  { id: 'r_pick', nom: 'Pick-up raid', classe: 'rallye', len: 4.75, w: 2.3, haut: 1.94, vmax: 73, no: '21', tons: ['#E9E8E3', '#C8141E', '#10212B'] },
  { id: 'r_camion', nom: 'Camion raid', classe: 'rallye', len: 6.9, w: 2.55, haut: 3.2, vmax: 64, no: '54', tons: ['#F5B400', '#10212B', '#F2F1EC'] },
  { id: 'r_proto2', nom: 'Proto des Almadies', classe: 'rallye', de: 'r_proto', len: 4.35, w: 2.3, haut: 1.86, vmax: 75, no: '33', tons: ['#F0420A', '#10212B', '#F2F1EC'] },
  { id: 'r_pick2', nom: 'Pick-up du Sahel', classe: 'rallye', de: 'r_pick', len: 4.75, w: 2.3, haut: 1.94, vmax: 73, no: '12', tons: ['#067A3E', '#F2F1EC', '#FFC21A'] },
  { id: 'r_camion2', nom: 'Camion du fleuve', classe: 'rallye', de: 'r_camion', len: 6.9, w: 2.55, haut: 3.2, vmax: 64, no: '68', tons: ['#0A3F86', '#F2F1EC', '#FFC21A'] },
  // les bricolees du desert : tole nue, rouille, pointes et moteurs a l'air. Dessins originaux.
  { id: 'r_fauve', nom: 'Fauve du Ferlo', classe: 'desert', rouille: 0.35, len: 4.9, w: 2.08, haut: 1.5, vmax: 84, no: '13', tons: ['#17181A', '#26282B', '#7A1A10'] },
  { id: 'r_rat', nom: 'Rat des sables', classe: 'desert', de: 'r_pick', rouille: 1, len: 4.95, w: 2.36, haut: 2.05, vmax: 74, no: '66', tons: ['#8A4A24', '#5E3520', '#C9B48A'] },
  { id: 'r_belier', nom: 'Bélier du Sahel', classe: 'desert', de: 'r_camion', rouille: 1, len: 7.3, w: 2.6, haut: 3.2, vmax: 66, no: '99', tons: ['#6B2A1C', '#3A2A22', '#8D7A58'] },
];

export function creerRallye({ THREE, mergeGeometries, toCreasedNormals, MODELS, CAR_CFG }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mNoir = new THREE.MeshStandardMaterial({ color: 0x17191a, roughness: 0.82, metalness: 0.05, name: 'plastique' });
  const mPneu = new THREE.MeshStandardMaterial({ color: 0x1b1a18, roughness: 0.95, name: 'pneu' });
  const mMetal = new THREE.MeshStandardMaterial({ color: 0x8d9294, roughness: 0.38, metalness: 0.85, name: 'metal' });
  const mJante = new THREE.MeshStandardMaterial({ color: 0x2b2f31, roughness: 0.42, metalness: 0.7, name: 'jante' });
  const mVerre = new THREE.MeshStandardMaterial({ color: 0x0c1417, roughness: 0.07, metalness: 0.1, name: 'vitre', envMapIntensity: 1.5 });
  const mPhare = new THREE.MeshStandardMaterial({ color: 0xf6f3e8, emissive: 0xfff1cf, emissiveIntensity: 0.9, roughness: 0.15, name: 'optique' });
  const mStop = new THREE.MeshStandardMaterial({ color: 0x6b0d08, emissive: 0xff2412, emissiveIntensity: 0.7, roughness: 0.3, name: 'feu' });
  const mRoue = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.15, side: THREE.DoubleSide, name: 'roue' }); // une roue = un seul appel de dessin
  let graine = 11; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;

  function numero(b) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const g = cv.getContext('2d'); g.fillStyle = '#F4F2EC'; g.fillRect(0, 0, 256, 192); g.fillStyle = b.tons[2] === '#F4F2EC' ? b.tons[0] : b.tons[2]; g.fillRect(0, 160, 256, 32);
    g.fillStyle = '#10212B'; g.font = '800 150px Anton, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.no, 128, 88);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, name: 'numero' });
  }

  function atelier(b) {
    const lots = new Map(), roues = [], mPeint = new THREE.MeshStandardMaterial({ map: textureLivree(THREE, b.id), roughness: b.rouille ? 0.62 : 0.26, metalness: b.rouille ? 0.42 : 0.3, name: 'peinture' }), mNo = numero(b);
    const poser = (mat, g, m) => { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!lots.has(mat)) lots.set(mat, []); lots.get(mat).push(g); };
    const M = (p, r = [0, 0, 0], e = [1, 1, 1]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...e));
    const o = {
      mPeint, mNo,
      boite: (mat, x, y, z, p, r) => poser(mat, new THREE.BoxGeometry(x, y, z), M(p, r)),
      cyl: (mat, r1, r2, h, p, r, n = 14) => poser(mat, new THREE.CylinderGeometry(r1, r2, h, n), M(p, r)),
      tube: (mat, A, B, e, n = 8) => { const a = V(...A), c = V(...B), d = c.clone().sub(a), l = d.length(); poser(mat, new THREE.CylinderGeometry(e, e, l, n), new THREE.Matrix4().compose(a.add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); },
      // coque : sections le long de z, demi-profil [x, y] du bas vers l'axe, l'autre cote est le miroir
      coque: (mat, sections, pli = 0.55) => {
        const P = [], q = (a, c, d, e) => P.push(a, c, d, a, d, e), n = sections[0].p.length, S = [...sections].sort((a, c) => a.z - c.z);
        for (const s of [1, -1]) {
          const pt = (k, j) => V(S[k].p[j][0] * s, S[k].p[j][1], S[k].p[j][2] ?? S[k].z);
          for (let k = 0; k < S.length - 1; k++) for (let j = 0; j < n - 1; j++) { const a = pt(k, j), c = pt(k, j + 1), d = pt(k + 1, j + 1), e = pt(k + 1, j); s > 0 ? q(a, c, d, e) : q(a, e, d, c); }
          for (const [k, sens] of [[0, 1], [S.length - 1, -1]]) for (let j = 0; j < n - 1; j++) { const a = pt(k, j), c = pt(k, j + 1), m0 = V(0, a.y, a.z), m1 = V(0, c.y, c.z); sens * s > 0 ? q(a, m0, m1, c) : q(a, c, m1, m0); }
        }
        const f = [], uv = []; for (let i = 0; i < P.length; i += 3) { const [a, c, d] = [P[i], P[i + 1], P[i + 2]]; if (c.clone().sub(a).cross(d.clone().sub(a)).lengthSq() < 1e-10) continue; f.push(a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z); }
        for (let i = 0; i < f.length; i += 3) uv.push(0, 0); let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(f, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g = toCreasedNormals(g, pli); poser(mat, g);
      },
      // aile : arche epaisse au-dessus de la roue, profil [z, y] extrude vers l'exterieur
      aile: (mat, z, r, hub, xi, xe, av = 0.2, ar = 0.2, haut = 0.16, coupe = 0.12) => { for (const s of [-1, 1]) {
          const R = r + 0.09, sh = new THREE.Shape(); const bv = R * 0.3, ba = R * coupe, cv = Math.sqrt(R * R - bv * bv), ca = Math.sqrt(R * R - ba * ba); sh.moveTo(-ca - ar * 0.9, hub + ba); sh.lineTo(-R - ar * 0.7, hub + R * 0.62); sh.quadraticCurveTo(-R * 0.72, hub + R + haut, -R * 0.2, hub + R + haut); sh.lineTo(R * 0.3, hub + R + haut * 0.92); sh.quadraticCurveTo(R * 0.9, hub + R + haut * 0.7, R + av * 0.9, hub + R * 0.62); sh.lineTo(R + av * 0.8, hub + bv); sh.lineTo(cv, hub + bv); sh.absarc(0, hub, R, Math.asin(bv / R), Math.PI - Math.asin(ba / R), false); sh.closePath();
          let g = new THREE.ExtrudeGeometry(sh, { depth: xe - xi - 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 14 }); g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) p.setXYZ(i, s * (xi + 0.04 + p.getZ(i)), p.getY(i), z + p.getX(i)); if (s > 0) for (let i = 0; i < p.count; i += 3) { const t = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...t); }
          g = toCreasedNormals(g, 0.6); poser(mat, g); } },
      roue: (x, z, r, l, double) => { // pneu a crampons, jante a batons, moyeu
        const garde = new Map(lots); lots.clear(); const s = Math.sign(x), R = [0, 0, Math.PI / 2];
        const prof = [[r * 0.6, -l / 2], [r * 0.86, -l / 2], [r * 0.955, -l * 0.42], [r * 0.975, -l * 0.2], [r * 0.975, l * 0.2], [r * 0.955, l * 0.42], [r * 0.86, l / 2], [r * 0.6, l / 2]].map(p => new THREE.Vector2(...p)); poser(mPneu, new THREE.LatheGeometry(prof, 28), M([0, 0, 0], R));
        const n = Math.round(r * 38); for (let i = 0; i < n; i++) for (const k of [-1, 1]) { const a = (i + (k > 0 ? 0.5 : 0)) / n * Math.PI * 2; o.boite(mPneu, l * 0.4, r * 0.07, r * 0.13, [k * l * 0.25, Math.cos(a) * r * 0.975, Math.sin(a) * r * 0.975], [a, k * 0.25, 0]); o.boite(mPneu, l * 0.06, r * 0.2, r * 0.08, [k * l * 0.49, Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86], [a, 0, 0]); }
        const e = s * l * (double ? 0.1 : 0.3); poser(mJante, new THREE.CylinderGeometry(r * 0.6, r * 0.6, l * 0.98, 24, 1, true), M([0, 0, 0], R)); mJante.side = THREE.DoubleSide; poser(mMetal, new THREE.TorusGeometry(r * 0.585, r * 0.028, 6, 28), M([s * l * 0.49, 0, 0], [0, Math.PI / 2, 0]));
        o.cyl(mNoir, r * 0.58, r * 0.58, 0.03, [e - s * 0.06, 0, 0], R, 24); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; o.boite(mJante, 0.05, r * 0.42, r * 0.13, [e, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36], [a, 0, 0]); } o.cyl(mMetal, r * 0.13, r * 0.16, 0.1, [e + s * 0.03, 0, 0], R, 12);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; o.cyl(mMetal, r * 0.022, r * 0.022, 0.07, [e + s * 0.05, Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2], R, 6); }
        const G = new THREE.Group(); const T = []; for (const [m, L] of lots) for (const q of L) { const c = m === mMetal ? new THREE.Color(0xa9adae) : m.color, a = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); T.push(q); } const me = new THREE.Mesh(mergeGeometries(T), mRoue); me.castShadow = me.receiveShadow = true; G.add(me); lots.clear(); for (const [k, v] of garde) lots.set(k, v);
        G.position.set(x, r, z); G.rotation.order = 'YXZ'; G.userData.roue = { r, av: z > 0 }; roues.push(G);
      },
      panneau: (l, h, p, r) => poser(mNo, new THREE.PlaneGeometry(l, h), M(p, r)),
      projecteur: (x, y, z, r) => { o.cyl(mNoir, r * 1.12, r * 0.85, 0.11, [x, y, z - 0.05], [Math.PI / 2, 0, 0], 18); poser(mPhare, new THREE.CircleGeometry(r, 20), M([x, y, z + 0.008])); poser(mMetal, new THREE.TorusGeometry(r * 1.05, 0.012, 6, 20), M([x, y, z + 0.008])); },
      rampe: (l, y, z, n) => { o.boite(mNoir, l, 0.09, 0.09, [0, y, z]); for (let i = 0; i < n; i++) o.boite(mPhare, l / n * 0.82, 0.055, 0.02, [(i + 0.5) / n * l - l / 2, y, z + 0.046]); },
      suspension: (z, hub, xe) => { for (const s of [-1, 1]) { o.tube(mMetal, [s * 0.32, hub + 0.04, z + 0.2], [s * xe, hub - 0.05, z], 0.035); o.tube(mMetal, [s * 0.32, hub + 0.04, z - 0.2], [s * xe, hub - 0.05, z], 0.035); o.tube(mMetal, [s * 0.4, hub + 0.62, z + 0.08], [s * (xe - 0.08), hub, z + 0.05], 0.05); } o.tube(mNoir, [-xe, hub, z], [xe, hub, z], 0.05); },
      // calandre arriere : grille, deux ventilateurs de radiateur dans leur virole
      arriere: ({ z, y, l, h, r }) => { const R = [Math.PI / 2, 0, 0]; o.boite(mNoir, l, h, 0.05, [0, y, z]); for (let i = 0; i < 13; i++) o.boite(mJante, 0.012, h * 0.94, 0.02, [(i / 12 - 0.5) * l * 0.96, y, z - 0.028]);
        for (const s of [-1, 1]) { const x = s * l * 0.22; o.cyl(mNoir, r, r, 0.03, [x, y, z - 0.035], R, 26); poser(mMetal, new THREE.TorusGeometry(r, 0.013, 6, 28), M([x, y, z - 0.052])); o.cyl(mMetal, r * 0.26, r * 0.26, 0.03, [x, y, z - 0.056], R, 14); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; o.boite(mJante, r * 0.3, r * 0.66, 0.008, [x + Math.sin(a) * r * 0.58, y + Math.cos(a) * r * 0.58, z - 0.056], [0, 0.45, -a]); } } },
      pot: (x, y, z, r) => { const R = [Math.PI / 2, 0, 0]; mMetal.side = THREE.DoubleSide; poser(mMetal, new THREE.CylinderGeometry(r, r * 0.94, 0.26, 20, 1, true), M([x, y, z], R)); poser(mMetal, new THREE.TorusGeometry(r, 0.007, 6, 22), M([x, y, z - 0.13])); poser(mNoir, new THREE.CircleGeometry(r * 0.92, 18), M([x, y, z - 0.07], [0, Math.PI, 0])); },
      bavette: (x, z, y, h) => { for (const s of [-1, 1]) o.boite(mNoir, 0.4, h, 0.018, [s * x, y, z], [0.12, 0, 0]); },
      fin: () => { const g = new THREE.Group();
        for (const [m, L] of lots) { const G = mergeGeometries(L); if (m === mPeint) uvLivree(b.id, G);
          const me = new THREE.Mesh(G, m); me.castShadow = m !== mPhare && m !== mStop && m !== mNo; me.receiveShadow = m !== mPhare && m !== mStop; g.add(me); }
        g.add(...roues); return g; },
      tour: (mat, g, p) => poser(mat, g, M(p, [Math.PI / 2, 0, 0])),
    }; return o;
  }

  function habitacle(o, { z0, z1, zt0, zt1, y0, y1, xb, xt }) { // vitrages d'un bloc, toit peint par-dessus, montants noirs
    const p = (x, y) => [[x, y0], [x, y0]]; void p;
    const bas = (z, x) => ({ z, p: [[x, y0], [x * 0.98, y0 + 0.02], [x * 0.5, y0 + 0.03], [0, y0 + 0.03]] }), haut = (z, x, y) => ({ z, p: [[xb, y0], [x, y - 0.03], [x * 0.55, y], [0, y + 0.01]] });
    o.coque(mVerre, [bas(z1, xb * 0.9), haut(zt1, xt, y1), haut((zt0 + zt1) / 2, xt + 0.02, y1 + 0.02), haut(zt0, xt - 0.02, y1 - 0.02), bas(z0, xb * 0.9)], 0.35);
    o.coque(o.mPeint, [{ z: zt1 + 0.05, p: [[xt + 0.02, y1 - 0.06], [xt + 0.02, y1 - 0.01], [xt * 0.55, y1 + 0.025], [0, y1 + 0.035]] }, { z: (zt0 + zt1) / 2, p: [[xt + 0.04, y1 - 0.05], [xt + 0.04, y1 + 0.02], [xt * 0.55, y1 + 0.055], [0, y1 + 0.065]] }, { z: zt0 - 0.05, p: [[xt, y1 - 0.09], [xt, y1 - 0.02], [xt * 0.55, y1 + 0.005], [0, y1 + 0.015]] }], 0.5);
    for (const s of [-1, 1]) { o.tube(o.mPeint, [s * xb * 0.93, y0, z1 + 0.01], [s * (xt + 0.01), y1 - 0.02, zt1], 0.038); o.tube(o.mPeint, [s * (xb + 0.005), y0, (zt0 + zt1) / 2 - 0.05], [s * (xt + 0.03), y1, (zt0 + zt1) / 2 - 0.05], 0.04); o.tube(o.mPeint, [s * xb * 0.93, y0, z0 - 0.01], [s * xt, y1 - 0.03, zt0], 0.045); }
  }
  const sec = (z, x, bas, mil, ep, cap, axe) => ({ z, p: [[x * 0.86, bas], [x, bas + 0.1], [x * 1.01, mil], [x * 0.95, ep], [x * 0.55, cap], [0, axe ?? cap + 0.02]] });

  function proto(b) {
    const o = atelier(b), P = o.mPeint, r = 0.47, zav = 1.42, zar = -1.36, xr = 0.93;
    for (const s of [-1, 1]) { o.roue(s * xr, zav, r, 0.33); o.roue(s * xr, zar, r, 0.33); }
    o.suspension(zav, r, 0.8); o.suspension(zar, r, 0.8);
    // caisse : museau plongeant, taille serree derriere les roues avant, hanches larges
    o.coque(P, [sec(2.14, 0.62, 0.56, 0.74, 0.86, 0.9), sec(1.98, 0.72, 0.5, 0.78, 0.98, 1.03), sec(1.45, 0.74, 0.46, 0.82, 1.09, 1.14), sec(0.8, 0.8, 0.42, 0.78, 1.12, 1.18), sec(0.45, 0.96, 0.4, 0.7, 1.05, 1.17), sec(-0.35, 0.98, 0.4, 0.72, 1.08, 1.18), sec(-0.85, 0.82, 0.44, 0.8, 1.14, 1.24), sec(-1.4, 0.72, 0.52, 0.86, 1.16, 1.27), sec(-1.95, 0.64, 0.66, 0.92, 1.12, 1.2)]);
    o.aile(P, zav, r, r + 0.05, 0.6, 1.13, 0.16, 0.18, 0.12); o.aile(P, zar, r, r + 0.05, 0.6, 1.13, 0.18, 0.2, 0.15, 0.46);
    habitacle(o, { z1: 0.98, z0: -0.95, zt1: 0.3, zt0: -0.5, y0: 1.1, y1: 1.72, xb: 0.8, xt: 0.58 });
    // prise d'air de toit, capot moteur ajoure, becquet
    o.coque(P, [{ z: 0.12, p: [[0.2, 1.72], [0.2, 1.9], [0.12, 1.94], [0, 1.95]] }, { z: -0.6, p: [[0.2, 1.62], [0.2, 1.84], [0.12, 1.88], [0, 1.89]] }, { z: -1.7, p: [[0.12, 1.22], [0.12, 1.28], [0.08, 1.3], [0, 1.3]] }]); o.boite(mNoir, 0.34, 0.16, 0.02, [0, 1.83, 0.132]);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) o.boite(mNoir, 0.34, 0.02, 0.07, [s * 0.42, 1.25, -1.0 - i * 0.13], [-0.35, 0, s * -0.12]);
    o.boite(P, 1.62, 0.035, 0.34, [0, 1.52, -1.98], [0.14, 0, 0]); for (const s of [-1, 1]) { o.boite(P, 0.03, 0.2, 0.4, [s * 0.82, 1.5, -1.98]); o.boite(mNoir, 0.04, 0.36, 0.14, [s * 0.4, 1.34, -1.92], [0.2, 0, 0]); }
    // face avant : bouclier, ski, feux longue portee
    o.boite(mMetal, 1.0, 0.035, 0.62, [0, 0.46, 1.98], [-0.5, 0, 0]); o.boite(mNoir, 1.3, 0.24, 0.16, [0, 0.7, 2.08]); for (let i = 0; i < 7; i++) o.boite(mMetal, 0.018, 0.05, 0.02, [-0.27 + i * 0.09, 0.6, 2.166]);
    for (const s of [-1, 1]) { o.boite(mNoir, 0.36, 0.15, 0.1, [s * 0.52, 0.92, 2.04], [-0.3, s * 0.3, 0]); o.boite(mPhare, 0.3, 0.05, 0.02, [s * 0.53, 0.935, 2.1], [-0.3, s * 0.3, 0]); o.projecteur(s * 0.13, 0.76, 2.2, 0.075); o.projecteur(s * 0.32, 0.76, 2.19, 0.075);
      o.boite(mNoir, 0.02, 0.36, 0.5, [s * 0.985, 0.62, 0.05]); o.boite(mNoir, 0.1, 0.1, 1.5, [s * 0.92, 0.4, 0.05]); o.boite(mNoir, 0.16, 0.12, 0.09, [s * 1.0, 1.24, 0.72]); o.tube(mNoir, [s * 0.8, 1.12, 0.7], [s * 0.98, 1.2, 0.72], 0.02);
      o.boite(mStop, 0.2, 0.05, 0.02, [s * 0.52, 1.04, -1.985]); o.boite(mStop, 0.05, 0.16, 0.02, [s * 0.62, 0.96, -1.98]); o.panneau(0.54, 0.4, [s * 1.0, 0.84, -0.12], [0, s * Math.PI / 2, 0]); }
    o.arriere({ z: -1.97, y: 0.82, l: 1.2, h: 0.36, r: 0.15 }); o.panneau(0.36, 0.2, [0, 1.09, -1.995], [0, Math.PI, 0]);
    for (const s of [-1, 1]) { o.pot(s * 0.1, 0.585, -2.02, 0.058); o.tube(mNoir, [s * 0.56, 0.5, -2.07], [s * 0.56, 1.0, -2.05], 0.028); o.tube(mNoir, [s * 0.56, 0.98, -2.05], [s * 0.4, 1.2, -1.8], 0.026); o.tube(mNoir, [s * 0.56, 0.52, -2.07], [s * 0.36, 0.5, -1.5], 0.026); o.tube(mNoir, [s * 0.56, 0.5, -2.07], [s * 0.2, 0.42, -2.0], 0.024); } o.tube(mNoir, [-0.57, 0.5, -2.07], [0.57, 0.5, -2.07], 0.03);
    o.bavette(0.92, zav - r - 0.24, 0.42, 0.44); o.bavette(0.92, zar - r - 0.2, 0.62, 0.22); o.panneau(0.5, 0.36, [0, 1.8, -0.15], [-Math.PI / 2, 0, 0]);
    o.tube(mNoir, [0.42, 1.76, -0.4], [0.46, 2.5, -0.62], 0.008, 5); o.boite(mNoir, 1.25, 0.3, 2.6, [0, 0.52, 0]); return o.fin();
  }

  function pick(b) {
    const o = atelier(b), P = o.mPeint, r = 0.47, zav = 1.5, zar = -1.45, xr = 0.93;
    for (const s of [-1, 1]) { o.roue(s * xr, zav, r, 0.33); o.roue(s * xr, zar, r, 0.33); }
    o.suspension(zav, r, 0.8); o.suspension(zar, r, 0.8);
    o.coque(P, [sec(2.26, 0.72, 0.6, 0.82, 1.0, 1.04), sec(2.16, 0.78, 0.54, 0.84, 1.08, 1.14), sec(1.5, 0.76, 0.5, 0.84, 1.13, 1.21), sec(0.95, 0.82, 0.46, 0.8, 1.14, 1.24), sec(0.7, 0.95, 0.44, 0.78, 1.14, 1.22), sec(-0.55, 0.95, 0.44, 0.78, 1.14, 1.2), sec(-0.8, 0.9, 0.48, 0.82, 1.14, 1.17), sec(-1.5, 0.78, 0.54, 0.86, 1.16, 1.18), sec(-2.2, 0.82, 0.68, 0.9, 1.14, 1.15)]);
    o.aile(P, zav, r, r + 0.06, 0.66, 1.13, 0.18, 0.18, 0.1); o.aile(P, zar, r, r + 0.06, 0.66, 1.13, 0.18, 0.2, 0.1, 0.46);
    habitacle(o, { z1: 0.98, z0: -0.72, zt1: 0.32, zt0: -0.55, y0: 1.15, y1: 1.8, xb: 0.84, xt: 0.64 });
    // benne : arceau, deux roues de secours couchees, bache
    o.coque(P, [{ z: -0.75, p: [[0.7, 1.12], [0.64, 1.66], [0.4, 1.72], [0, 1.73]] }, { z: -1.3, p: [[0.76, 1.14], [0.7, 1.4], [0.42, 1.45], [0, 1.46]] }, { z: -2.12, p: [[0.78, 1.12], [0.76, 1.2], [0.44, 1.23], [0, 1.24]] }]);
    for (const s of [-1, 1]) { o.tube(mNoir, [s * 0.7, 1.12, -0.82], [s * 0.6, 1.82, -0.72], 0.04); o.tube(mNoir, [s * 0.6, 1.8, -0.74], [s * 0.72, 1.22, -2.05], 0.035); } o.tube(mNoir, [-0.6, 1.82, -0.72], [0.6, 1.82, -0.72], 0.04);
    for (let i = 0; i < 4; i++) o.boite(mNoir, 0.9, 0.02, 0.09, [0, 1.5 - i * 0.055, -1.24 - i * 0.2], [-0.4, 0, 0]);
    o.boite(P, 1.5, 0.035, 0.26, [0, 1.36, -2.14], [0.16, 0, 0]); for (const s of [-1, 1]) o.boite(mNoir, 0.04, 0.2, 0.12, [s * 0.5, 1.25, -2.12]);
    // calandre large, ski, feux
    o.boite(mNoir, 1.12, 0.26, 0.08, [0, 0.9, 2.24]); for (let i = 0; i < 4; i++) o.boite(mMetal, 1.02, 0.014, 0.02, [0, 0.82 + i * 0.055, 2.288]); o.boite(mNoir, 1.4, 0.16, 0.18, [0, 0.66, 2.24]); o.boite(mMetal, 1.05, 0.035, 0.6, [0, 0.5, 2.1], [-0.52, 0, 0]);
    for (const s of [-1, 1]) { o.boite(mNoir, 0.34, 0.19, 0.12, [s * 0.7, 0.94, 2.22], [0, s * 0.3, 0]); o.boite(mPhare, 0.27, 0.085, 0.02, [s * 0.71, 0.955, 2.285], [0, s * 0.3, 0]); o.projecteur(s * 0.2, 0.69, 2.36, 0.075); o.projecteur(s * 0.42, 0.69, 2.35, 0.075);
      o.boite(mNoir, 0.1, 0.1, 1.55, [s * 0.92, 0.43, 0.05]); o.boite(mNoir, 0.17, 0.13, 0.1, [s * 1.0, 1.28, 0.75]); o.tube(mNoir, [s * 0.84, 1.17, 0.74], [s * 0.98, 1.24, 0.75], 0.02); o.boite(mStop, 0.09, 0.24, 0.03, [s * 0.74, 0.98, -2.21]); o.panneau(0.56, 0.42, [s * 0.972, 0.88, 0.02], [0, s * Math.PI / 2, 0]); o.boite(mNoir, 0.02, 0.03, 0.14, [s * 0.965, 1.08, -0.36]); }
    o.boite(mNoir, 1.3, 0.16, 0.12, [0, 0.66, -2.22]); o.arriere({ z: -2.2, y: 0.93, l: 1.24, h: 0.34, r: 0.14 }); o.panneau(0.34, 0.18, [0, 1.19, -2.235], [0, Math.PI, 0]); for (const s of [-1, 1]) { o.pot(s * 0.42, 0.56, -2.24, 0.055); o.tube(mNoir, [s * 0.6, 0.52, -2.31], [s * 0.6, 1.02, -2.29], 0.028); o.tube(mNoir, [s * 0.6, 0.53, -2.31], [s * 0.4, 0.5, -1.7], 0.026); } o.tube(mNoir, [-0.61, 0.52, -2.31], [0.61, 0.52, -2.31], 0.03); o.tube(mNoir, [-0.61, 1.01, -2.29], [0.61, 1.01, -2.29], 0.024);
    o.coque(P, [{ z: 0.2, p: [[0.16, 1.8], [0.16, 1.93], [0.1, 1.96], [0, 1.965]] }, { z: -0.5, p: [[0.16, 1.76], [0.16, 1.86], [0.1, 1.88], [0, 1.885]] }]); o.boite(mNoir, 0.27, 0.1, 0.02, [0, 1.88, 0.212]);
    o.tube(mNoir, [0.78, 1.2, 1.12], [0.72, 1.84, 0.4], 0.035); o.cyl(mNoir, 0.06, 0.05, 0.12, [0.72, 1.88, 0.4]); // prise d'air haute
    o.bavette(0.92, zav - r - 0.24, 0.42, 0.44); o.bavette(0.92, zar - r - 0.2, 0.62, 0.22); o.panneau(0.46, 0.34, [0, 1.262, 1.45], [-Math.PI / 2 + 0.05, 0, 0]);
    o.tube(mNoir, [-0.5, 1.84, -0.45], [-0.54, 2.6, -0.66], 0.008, 5); o.boite(mNoir, 1.3, 0.3, 2.8, [0, 0.56, 0]); EXTRAS[b.id]?.(o); return o.fin();
  }

  // ---- pieces communes aux bricolees du desert
  const mFer = new THREE.MeshStandardMaterial({ color: 0x5a4a40, roughness: 0.66, metalness: 0.7, name: 'ferraille' }), mRouge = new THREE.MeshStandardMaterial({ color: 0x8c1a10, roughness: 0.5, metalness: 0.3, name: 'rouge' });
  const pointe = (o, x, y, z, l, r = [Math.PI / 2, 0, 0]) => o.cyl(mMetal, 0, 0.045, l, [x, y, z], r, 6);
  function soufflante(o, y, z, e = 1) { // compresseur qui sort du capot, trois bouches rouges
    o.boite(mFer, 0.62 * e, 0.1, 0.72 * e, [0, y, z]); o.boite(mMetal, 0.36 * e, 0.17 * e, 0.6 * e, [0, y + 0.12 * e, z]); for (let i = 0; i < 7; i++) o.boite(mFer, 0.38 * e, 0.012, 0.03, [0, y + 0.21 * e, z - 0.24 * e + i * 0.08 * e]);
    o.boite(mNoir, 0.46 * e, 0.15 * e, 0.36 * e, [0, y + 0.29 * e, z + 0.02]); for (const k of [-1, 0, 1]) { o.cyl(mMetal, 0.066 * e, 0.066 * e, 0.05, [k * 0.145 * e, y + 0.3 * e, z + 0.21 * e], [Math.PI / 2, 0, 0], 14); o.cyl(mRouge, 0.052 * e, 0.052 * e, 0.056, [k * 0.145 * e, y + 0.3 * e, z + 0.212 * e], [Math.PI / 2, 0, 0], 14); }
    o.cyl(mMetal, 0.085 * e, 0.085 * e, 0.05, [0, y + 0.09 * e, z + 0.37 * e], [Math.PI / 2, 0, 0], 16); o.cyl(mMetal, 0.06 * e, 0.06 * e, 0.05, [0.02, y - 0.08 * e, z + 0.37 * e], [Math.PI / 2, 0, 0], 14); for (const s of [-1, 1]) o.boite(mNoir, 0.012, 0.2 * e, 0.045, [s * 0.075 * e, y + 0.005, z + 0.37 * e]);
  }
  function etrave(o, z, y, l, h) { // lames de charrue soudees en fleche
    for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const x = s * (0.08 + i * l / 12.5), zz = z - Math.abs(x) * 0.42; o.boite(mFer, l / 14, h, 0.05, [x, y, zz], [-0.28, s * 0.4, 0]); pointe(o, x, y - h * 0.42, zz + 0.2, 0.32); } o.tube(mFer, [s * 0.06, y + h * 0.42, z - 0.12], [s * l * 0.5, y + h * 0.42, z - l * 0.22 - 0.1], 0.04); o.tube(mFer, [s * 0.3, y, z - 0.3], [s * 0.4, y + 0.1, z - 0.95], 0.05); }
  }
  function fauve(b) {
    const o = atelier(b), P = o.mPeint, r = 0.37, R = 0.42, zav = 1.52, zar = -1.42, xr = 0.86;
    for (const s of [-1, 1]) { o.roue(s * xr, zav, r, 0.3); o.roue(s * (xr + 0.02), zar, R, 0.38); }
    o.suspension(zav, r, 0.74); o.suspension(zar, R, 0.74);
    // coupe a long capot, taille marquee, arriere fuyant
    o.coque(P, [sec(2.42, 0.78, 0.44, 0.6, 0.76, 0.79), sec(2.3, 0.86, 0.36, 0.6, 0.85, 0.89), sec(1.98, 0.72, 0.34, 0.6, 0.89, 0.93), sec(1.1, 0.72, 0.32, 0.6, 0.92, 0.97), sec(0.85, 0.94, 0.28, 0.6, 0.93, 0.98), sec(-0.2, 0.95, 0.28, 0.6, 0.94, 0.97), sec(-0.86, 0.97, 0.28, 0.66, 0.97, 1.0), sec(-0.98, 0.7, 0.32, 0.66, 0.98, 1.01), sec(-1.88, 0.7, 0.36, 0.66, 0.96, 0.99), sec(-2.12, 0.9, 0.42, 0.68, 0.94, 0.97), sec(-2.36, 0.86, 0.5, 0.7, 0.9, 0.92)]);
    o.aile(P, zav, r, r + 0.03, 0.56, 1.0, 0.1, 0.12, 0.05); o.aile(P, zar, R, R + 0.03, 0.56, 1.04, 0.12, 0.14, 0.07, 0.3);
    habitacle(o, { z1: 0.5, z0: -1.75, zt1: -0.18, zt0: -0.82, y0: 0.95, y1: 1.4, xb: 0.8, xt: 0.6 });
    soufflante(o, 0.98, 1.2);
    for (let i = 0; i < 6; i++) o.boite(mNoir, 1.12 - i * 0.05, 0.022, 0.11, [0, 1.36 - i * 0.062, -0.98 - i * 0.15], [-0.35, 0, 0]); // persiennes de lunette
    o.boite(P, 1.66, 0.04, 0.3, [0, 1.2, -2.2], [0.1, 0, 0]); for (const s of [-1, 1]) o.boite(P, 0.05, 0.26, 0.24, [s * 0.74, 1.07, -2.18], [0.12, 0, 0]);
    // nez : calandre noire, quatre phares ronds, pare-buffle et pointes
    o.boite(mNoir, 1.42, 0.24, 0.08, [0, 0.7, 2.42]); for (let i = 0; i < 15; i++) o.boite(mFer, 0.014, 0.2, 0.02, [(i / 14 - 0.5) * 0.74, 0.7, 2.468]); o.boite(mFer, 1.6, 0.13, 0.12, [0, 0.48, 2.44]);
    for (const s of [-1, 1]) { o.projecteur(s * 0.49, 0.71, 2.475, 0.085); o.projecteur(s * 0.68, 0.71, 2.465, 0.085); o.tube(mFer, [s * 0.44, 0.38, 2.52], [s * 0.44, 0.92, 2.55], 0.032); o.tube(mFer, [s * 0.44, 0.92, 2.55], [s * 0.8, 0.5, 2.46], 0.028); for (const k of [0.2, 0.62, 0.78]) pointe(o, s * k, 0.48, 2.6, 0.22);
      // quatre collecteurs par cote, puis un gros pot le long du bas de caisse
      for (let i = 0; i < 4; i++) o.tube(mMetal, [s * 0.68, 0.76, 0.98 - i * 0.12], [s * 1.02, 0.36, 0.66 - i * 0.12], 0.034); o.tube(mMetal, [s * 1.0, 0.33, 0.72], [s * 1.0, 0.33, -0.78], 0.07, 14); o.tube(mNoir, [s * 1.0, 0.33, -0.76], [s * 1.0, 0.33, -0.8], 0.06, 14); for (const z of [0.2, -0.45]) o.boite(mFer, 0.05, 0.16, 0.05, [s * 0.98, 0.38, z]);
      o.boite(mStop, 0.46, 0.1, 0.03, [s * 0.54, 0.76, -2.375]); for (const k of [0.36, 0.54, 0.72]) o.boite(mNoir, 0.014, 0.12, 0.04, [s * k, 0.76, -2.378]); o.boite(mNoir, 0.15, 0.1, 0.07, [s * 0.98, 1.02, 0.42]); o.tube(mNoir, [s * 0.86, 0.97, 0.42], [s * 0.96, 1.0, 0.42], 0.016); o.panneau(0.42, 0.32, [s * 0.976, 0.66, -0.32], [0, s * Math.PI / 2, 0]);
      for (let i = 0; i < 3; i++) o.tube(mFer, [s * 0.86, 0.98, 0.28 - i * 0.26], [s * 0.64, 1.35, 0.02 - i * 0.24], 0.014); // barreaux de vitre
      o.cyl(mFer, 0.17, 0.17, 0.86, [s * 0.42, 1.12, -1.92], [0, 0, Math.PI / 2], 16); for (const k of [-0.22, 0.22]) o.cyl(mNoir, 0.178, 0.178, 0.04, [s * 0.42 + k, 1.12, -1.92], [0, 0, Math.PI / 2], 16); }
    o.boite(mNoir, 1.6, 0.26, 0.05, [0, 0.76, -2.35]); o.boite(mFer, 1.7, 0.13, 0.12, [0, 0.52, -2.38]); for (const s of [-1, 1]) o.pot(s * 0.3, 0.4, -2.38, 0.05); o.panneau(0.3, 0.16, [0, 0.76, -2.39], [0, Math.PI, 0]);
    o.rampe(0.9, 1.47, -0.16, 4); o.boite(mNoir, 1.4, 0.26, 3.2, [0, 0.42, 0]); return o.fin();
  }
  const EXTRAS = {
    r_rat: (o) => { etrave(o, 2.82, 0.62, 1.7, 0.5); soufflante(o, 1.24, 1.35, 1.1);
      for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) o.tube(mMetal, [s * 0.62, 1.1, 1.6 - i * 0.2], [s * 1.06, 1.3 + i * 0.02, 1.35 - i * 0.22], 0.036); for (let i = 0; i < 4; i++) { o.tube(mFer, [s * 0.92, 1.18, 0.86 - i * 0.36], [s * 0.7, 1.78, 0.42 - i * 0.28], 0.016); pointe(o, s * 1.02, 0.84, 0.5 - i * 0.34, 0.2, [0, 0, -s * Math.PI / 2]); } o.cyl(mFer, 0.24, 0.24, 0.72, [s * 0.42, 1.44, -1.62], [0, 0, 0], 18); for (const y of [1.24, 1.62]) o.cyl(mNoir, 0.25, 0.25, 0.04, [s * 0.42, y, -1.62], [0, 0, 0], 18); }
      o.rampe(1.25, 1.99, 0.2, 5); for (let i = 0; i < 5; i++) o.tube(mFer, [-0.6, 1.94, 0.1 - i * 0.18], [0.6, 1.94, 0.1 - i * 0.18], 0.018); o.cyl(mPneu, 0.4, 0.4, 0.24, [0, 2.0, -0.3], [0, 0, 0], 22); o.cyl(mJante, 0.22, 0.22, 0.25, [0, 2.0, -0.3], [0, 0, 0], 16); },
    r_belier: (o) => { etrave(o, 3.98, 0.86, 2.5, 0.86);
      for (const s of [-1, 1]) { o.tube(mMetal, [s * 1.24, 1.5, 1.04], [s * 1.24, 3.5, 1.04], 0.1, 14); o.tube(mNoir, [s * 1.24, 3.48, 1.04], [s * 1.24, 3.51, 1.04], 0.09, 14); o.boite(mFer, 0.05, 0.62, 1.5, [s * 1.27, 1.14, 0.35]); for (let i = 0; i < 9; i++) pointe(o, s * 1.33, 1.5, 0.7 - i * 0.48, 0.26, [0, 0, -s * Math.PI / 2]); for (let i = 0; i < 5; i++) { o.tube(mFer, [s * (0.16 + i * 0.2), 2.06, 3.34], [s * (0.15 + i * 0.18), 2.76, 3.12], 0.018); pointe(o, s * 1.0, 3.26, 0.6 - i * 0.9, 0.36, [0, 0, 0]); } }
      for (let i = 0; i < 4; i++) o.boite(mFer, 0.9, 0.7, 0.03, [(i % 2 ? 1 : -1) * 0.5, 1.9 + (i >> 1) * 0.72, -3.4], [0, 0, (i - 1.5) * 0.05]); },
  };

  function camion(b) {
    const o = atelier(b), P = o.mPeint, r = 0.64, zav = 2.05, zar = -1.75, xr = 1.03, poser2 = o.tour;
    for (const s of [-1, 1]) { o.roue(s * xr, zav, r, 0.42, true); o.roue(s * xr, zar, r, 0.42, true); }
    o.suspension(zav, r, 0.86); o.suspension(zar, r, 0.86); for (const s of [-1, 1]) { o.boite(mNoir, 0.12, 0.26, 6.2, [s * 0.42, 0.98, -0.1]); o.cyl(mMetal, 0.27, 0.27, 1.1, [s * 0.98, 0.95, 0.35], [Math.PI / 2, 0, 0], 20); o.boite(mNoir, 0.5, 0.05, 1.2, [s * 0.98, 1.24, 0.35]); }
    // cabine avancee : face presque droite, pare-brise en haut, angles arrondis
    const c = (z, x, y0, y1) => ({ z, p: [[x * 0.97, y0], [x, y0 + 0.12], [x, (y0 + y1) / 2], [x * 0.96, y1 - 0.12], [x * 0.8, y1], [0, y1 + 0.03]] });
    o.coque(P, [c(3.36, 1.02, 0.98, 2.02), c(3.28, 1.18, 0.94, 2.06), c(2.9, 1.23, 1.18, 2.08), c(2.2, 1.23, 1.42, 2.08), c(1.25, 1.22, 1.2, 2.08), c(1.16, 1.16, 1.2, 2.04)]);
    const h = (z, x, y1) => ({ z, p: [[x, 2.02], [x * 0.97, 2.4], [x * 0.93, y1 - 0.1], [x * 0.76, y1], [0, y1 + 0.02]] });
    o.coque(mVerre, [{ z: 3.3, p: [[1.06, 2.0], [1.05, 2.02], [1.0, 2.04], [0.8, 2.05], [0, 2.06]] }, h(3.1, 1.13, 2.72), h(2.4, 1.16, 2.8), h(2.02, 1.16, 2.8)], 0.4);
    o.coque(P, [h(2.02, 1.18, 2.84), h(1.18, 1.16, 2.84)]); o.coque(P, [{ z: 3.16, p: [[1.08, 2.7], [1.06, 2.78], [0.86, 2.82], [0, 2.84]] }, { z: 2.4, p: [[1.12, 2.76], [1.1, 2.86], [0.9, 2.92], [0, 2.94]] }, { z: 1.18, p: [[1.1, 2.74], [1.08, 2.84], [0.88, 2.9], [0, 2.92]] }]);
    for (const s of [-1, 1]) { o.tube(P, [s * 1.08, 2.03, 3.27], [s * 1.05, 2.76, 3.08], 0.05); o.boite(P, 0.03, 0.74, 0.1, [s * 1.14, 2.4, 2.98]); }
    // calandre, pare-chocs, optiques
    o.boite(mNoir, 1.55, 0.5, 0.06, [0, 1.7, 3.36]); for (let i = 0; i < 5; i++) o.boite(mMetal, 1.45, 0.02, 0.03, [0, 1.52 + i * 0.09, 3.4]); o.boite(mNoir, 2.3, 0.34, 0.3, [0, 0.98, 3.3]); o.boite(mMetal, 1.4, 0.04, 0.5, [0, 0.78, 3.2], [-0.6, 0, 0]);
    for (const s of [-1, 1]) { o.boite(mNoir, 0.42, 0.2, 0.08, [s * 0.92, 1.3, 3.34], [0, s * 0.16, 0]); o.boite(mPhare, 0.34, 0.11, 0.02, [s * 0.92, 1.3, 3.39], [0, s * 0.16, 0]); o.projecteur(s * 0.3, 1.0, 3.47, 0.1); o.projecteur(s * 0.58, 1.0, 3.47, 0.1); o.projecteur(s * 0.3, 1.33, 3.41, 0.09);
      o.boite(mNoir, 0.12, 0.42, 0.2, [s * 1.36, 2.34, 2.98]); o.tube(mNoir, [s * 1.14, 2.6, 2.95], [s * 1.34, 2.5, 2.98], 0.022); o.tube(mNoir, [s * 1.14, 2.16, 2.95], [s * 1.34, 2.2, 2.98], 0.022); o.panneau(0.74, 0.55, [s * 1.236, 1.74, 1.72], [0, s * Math.PI / 2, 0]); o.boite(mNoir, 0.02, 0.04, 0.18, [s * 1.235, 1.98, 1.38]); }
    o.rampe(1.7, 2.885, 2.98, 6);
    o.aile(mNoir, zav, r, r + 0.05, 0.86, 1.27, 0.12, 0.12, 0.06); o.aile(mNoir, zar, r, r + 0.05, 0.86, 1.27, 0.12, 0.12, 0.06);
    // caisse : panneaux peints en bas, bache tendue sur arceaux
    const k = (z, x, y1) => ({ z, p: [[x, 1.38], [x, 1.5], [x, 2.1], [x * 0.99, y1 - 0.18], [x * 0.88, y1], [0, y1 + 0.05]] }), S = []; for (let i = 0; i <= 8; i++) { const z = 0.86 - i * 0.525, creux = i % 2 ? 0.035 : 0; S.push(k(z, 1.22 - creux * 0.7, 3.12 - creux)); } o.coque(P, S, 0.45);
    for (let i = 0; i <= 4; i++) { const z = 0.86 - i * 1.05; for (const s of [-1, 1]) o.boite(mNoir, 0.02, 1.5, 0.035, [s * 1.225, 2.16, z]); } for (const s of [-1, 1]) { o.boite(mNoir, 0.03, 0.09, 4.24, [s * 1.225, 1.44, -1.24]); o.panneau(0.9, 0.66, [s * 1.224, 2.2, -0.2], [0, s * Math.PI / 2, 0]); o.boite(mStop, 0.3, 0.1, 0.03, [s * 0.98, 1.24, -3.38]); }
    o.boite(mNoir, 2.4, 0.16, 0.14, [0, 1.12, -3.34]); // arriere : deux portes, roue de secours sous sangles, numero, barres de feux
    for (const s of [-1, 1]) { o.boite(P, 1.1, 1.52, 0.03, [s * 0.565, 2.24, -3.355]); o.boite(mMetal, 0.03, 1.42, 0.03, [s * 0.09, 2.24, -3.385]); for (const y of [1.7, 2.75]) o.boite(mNoir, 0.12, 0.07, 0.04, [s * 1.08, y, -3.375]); o.boite(mStop, 0.07, 0.3, 0.03, [s * 1.13, 2.9, -3.375]); o.boite(mNoir, 0.36, 0.15, 0.05, [s * 0.98, 1.24, -3.36]); }
    { const cx = -0.46, cy = 2.0, R = r * 0.94; poser2(mPneu, new THREE.LatheGeometry([[R * 0.6, -0.17], [R * 0.86, -0.17], [R * 0.97, -0.11], [R, 0], [R * 0.97, 0.11], [R * 0.86, 0.17], [R * 0.6, 0.17]].map(q => new THREE.Vector2(...q)), 28), [cx, cy, -3.55]); o.cyl(mJante, R * 0.6, R * 0.6, 0.24, [cx, cy, -3.53], [Math.PI / 2, 0, 0], 22); o.cyl(mMetal, R * 0.18, R * 0.18, 0.3, [cx, cy, -3.54], [Math.PI / 2, 0, 0], 10); for (const a of [0.5, -0.5]) o.tube(mNoir, [cx - Math.cos(a) * R, cy - Math.sin(a) * R, -3.73], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, -3.73], 0.022); }
    o.panneau(0.62, 0.46, [0.62, 2.5, -3.375], [0, Math.PI, 0]); o.cyl(mMetal, 0.09, 0.09, 1.7, [-1.1, 2.1, 1.02]); o.cyl(mMetal, 0.09, 0.09, 1.7, [1.1, 2.1, 1.02]);
    o.bavette(1.03, zar - r - 0.16, 0.66, 0.66); o.boite(mNoir, 1.5, 0.4, 5.6, [0, 1.15, 0]); EXTRAS[b.id]?.(o); return o.fin();
  }
  const FORMES = { r_fauve: fauve, r_proto: proto, r_pick: pick, r_camion: camion };
  for (const b of RALLYE) {
    try { const m = FORMES[b.de || b.id](b); m.userData.size = V(b.w, b.haut, b.len); MODELS[b.id] = m; CAR_CFG[b.id] = { len: b.len, w: b.w, label: b.nom, vmax: b.vmax, rallye: true }; } catch (e) { console.error('rallye', b.id, e); }
  }
}

// Arche de depart gonflable : boudin d'un seul tenant, sangles, manche a air. `piste` : largeur a franchir en metres.
export function creerArche({ THREE, largeur = 16, titre = 'Départ', detail = 'Plage de Yoff', haut = 6.2 }) {
  const g = new THREE.Group(), jeter = [], garde = o => (jeter.push(o), o), R = 0.82, L = largeur / 2 + R;
  const pts = [[-L - 0.5, 0], [-L - 0.28, haut * 0.42], [-L + 0.5, haut * 0.86], [-L + 2.1, haut], [0, haut + 0.12], [L - 2.1, haut], [L - 0.5, haut * 0.86], [L + 0.28, haut * 0.42], [L + 0.5, 0]].map(p => new THREE.Vector3(p[0], p[1], 0));
  const courbe = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), N = 88, C = 20, geo = garde(new THREE.TubeGeometry(courbe, N, R, C, false)), p = geo.attributes.position, uv = geo.attributes.uv, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { courbe.getPointAt(i / N, c); const couture = 1 - 0.055 * Math.exp(-(((i % 8) - 0) ** 2) / 0.5) - 0.055 * Math.exp(-(((i % 8) - 8) ** 2) / 0.5); for (let j = 0; j <= C; j++) { const k = i * (C + 1) + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(couture); v.z *= 1.12; p.setXYZ(k, c.x + v.x, Math.max(0.02, c.y + v.y), v.z); } }
  geo.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 256; const q = cv.getContext('2d'); q.fillStyle = '#E9501B'; q.fillRect(0, 0, 2048, 256); // u : le long du boudin
  for (const x of [0, 1888]) { q.fillStyle = '#F4F2EC'; q.fillRect(x, 0, 160, 256); q.fillStyle = '#10212B'; q.fillRect(x ? x - 26 : 160, 0, 26, 256); }
  for (let i = 0; i < 700; i++) { const b = Math.random() < 0.5, d = Math.random() ** 2 * 330; q.fillStyle = `rgba(190,152,102,${0.1 + Math.random() * 0.25})`; q.beginPath(); q.arc(b ? d : 2048 - d, Math.random() * 256, 1 + Math.random() * 6, 0, 7); q.fill(); }
  for (let i = 0; i <= N; i += 8) { q.fillStyle = 'rgba(30,14,8,.35)'; q.fillRect(i / N * 2048 - 2, 0, 4, 256); }
  const t = garde(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const mat = garde(new THREE.MeshStandardMaterial({ map: t, roughness: 0.46, metalness: 0, side: THREE.DoubleSide })), tube = new THREE.Mesh(geo, mat); tube.castShadow = tube.receiveShadow = true; g.add(tube);
  // banderoles cousues sur les deux faces
  const l = Math.max(5, largeur - 5), bv = document.createElement('canvas'); bv.width = 1536; bv.height = 160; const w = bv.getContext('2d'); w.fillStyle = '#F4F2EC'; w.fillRect(0, 0, 1536, 160); w.fillStyle = '#10212B'; w.textBaseline = 'middle'; w.font = '800 118px Anton, "Arial Narrow", sans-serif'; w.fillText(titre, 44, 86); const dx = w.measureText(titre).width + 90; w.font = '500 72px Anton, "Arial Narrow", sans-serif'; w.fillText(detail, dx, 90, 1536 - dx - 40);
  const bt = garde(new THREE.CanvasTexture(bv)); bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 8; const bm = garde(new THREE.MeshStandardMaterial({ map: bt, roughness: 0.7 })), bg = garde(new THREE.PlaneGeometry(l, l * 160 / 1536, 24, 4)), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i) / l * 2, y = bp.getY(i); bp.setZ(i, -0.13 * y * y - 0.03 * x * x); } bg.computeVertexNormals();
  for (const s of [1, -1]) { const m = new THREE.Mesh(bg, bm); m.position.set(0, haut + 0.1, s * (R * 1.12 + 0.03)); m.rotation.y = s > 0 ? 0 : Math.PI; g.add(m); }
  // sangles, lests et drapeaux verticaux
  const noir = garde(new THREE.MeshStandardMaterial({ color: 0x1c2022, roughness: 0.85 })), cordes = [], U = new THREE.Vector3(0, 1, 0); for (const s of [-1, 1]) for (const z of [-1, 1]) cordes.push([[s * (L + 0.1), haut * 0.6, z * 0.7], [s * (L + 1.9), 0, z * 3.4]]);
  const cg = garde(new THREE.CylinderGeometry(0.022, 0.022, 1, 5)), ci = new THREE.InstancedMesh(cg, noir, cordes.length), sg = garde(new THREE.BoxGeometry(0.55, 0.32, 0.55)), si = new THREE.InstancedMesh(sg, noir, cordes.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(); cordes.forEach(([A, B], i) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), d = b.clone().sub(a), h = d.length(); ci.setMatrixAt(i, M.compose(a.clone().add(b).multiplyScalar(0.5), Q.setFromUnitVectors(U, d.normalize()), new THREE.Vector3(1, h, 1))); si.setMatrixAt(i, M.compose(b.setY(0.12), Q.identity(), new THREE.Vector3(1, 1, 1))); }); g.add(ci, si);
  const UT = { value: 0 }, tons = [0xe9501b, 0xf4f2ec, 0x1f6f8b, 0xffc629], fl = garde(new THREE.PlaneGeometry(0.95, 3.7, 9, 18)), fp = fl.attributes.position; for (let i = 0; i < fp.count; i++) { const y = fp.getY(i) / 3.7 + 0.5, x = fp.getX(i) + 0.475; fp.setXYZ(i, x * (y > 0.82 ? 1 - (y - 0.82) * 3.4 : 1), fp.getY(i) + 1.85, 0); } fl.computeVertexNormals();
  const fm = garde(new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide })); fm.onBeforeCompile = s => { s.uniforms.uT = UT; s.vertexShader = 'uniform float uT;\n' + TISSU + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n float ph = instanceMatrix[3].z + instanceMatrix[3].x; vec3 oF = vec3(0., 2., 0.); objectNormal = tissuN(position - oF, 1., uT, ph);').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = tissu(position - oF, 1., uT, ph) + oF;'); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', TRAVERSE); };
  const nf = 12, drap = new THREE.InstancedMesh(fl, fm, nf), mats = new THREE.InstancedMesh(garde(new THREE.CylinderGeometry(0.02, 0.035, 4.6, 6)), noir, nf), col = new THREE.Color(); for (let i = 0; i < nf; i++) { const s = i & 1 ? 1 : -1, z = 5 + (i >> 1) * 5.5, x = s * (L + 1.1); drap.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0.75, z), Q.setFromAxisAngle(U, s > 0 ? 0.5 : -0.1), new THREE.Vector3(1, 1, 1))); drap.setColorAt(i, col.setHex(tons[(i >> 1) % 4])); mats.setMatrixAt(i, M.compose(new THREE.Vector3(x, 2.3, z), Q.identity(), new THREE.Vector3(1, 1, 1))); } drap.castShadow = true; drap.frustumCulled = mats.frustumCulled = false; g.add(drap, mats);
  return { objet: g, maj: (dt, vent = 1) => { UT.value += dt * vent; }, liberer: () => { g.removeFromParent(); ci.dispose(); si.dispose(); drap.dispose(); mats.dispose(); for (const x of jeter) x.dispose(); } };
}
