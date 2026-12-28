// Bolides du mode course : Dakar du désert. Un buggy modélisé ici, et un atelier qui blinde les voitures du jeu.
// creerBolides({ THREE, mergeGeometries, MODELS, CAR_CFG }) ajoute les modèles ; avant : +z, droite : -x, sol : y = 0.
export const BOLIDES = [
  { id: 'b_buggy', nom: 'Buggy des dunes', classe: 'bolide', len: 4.3, w: 2.3, vmax: 74 },
  { id: 'b_carrapide', nom: 'Car rapide blindé', classe: 'bolide', base: 'carrapide', len: 6.2, w: 2.5, vmax: 78, leve: 0.42, roue: 0.62, sale: 0.35, pare: 'soc', toit: 'bidons', moteur: 'avant' },
  { id: 'b_405', nom: '405 du désert', classe: 'bolide', base: 'peugeot405', len: 4.6, w: 1.9, vmax: 72, leve: 0.34, roue: 0.5, sale: 0.8, teinte: 0x8a4a2a, pare: 'pointes', toit: 'phares', moteur: 'capot' },
  { id: 'b_mercedes', nom: 'Mercedes de ferraille', classe: 'bolide', base: 'mercedes', len: 4.7, w: 1.9, vmax: 73, leve: 0.34, roue: 0.5, sale: 0.8, teinte: 0x5b5a52, pare: 'soc', toit: 'roue', moteur: 'capot' },
  { id: 'b_taxi', nom: 'Taxi rouillé', classe: 'bolide', base: 'taxisn', len: 4.5, w: 1.9, vmax: 70, leve: 0.32, roue: 0.48, sale: 0.2, pare: 'pointes', toit: 'bidons', moteur: 'capot' },
  { id: 'b_ndiaga', nom: 'Ndiaga de guerre', classe: 'bolide', base: 'ndiaga', len: 7.3, w: 2.6, vmax: 74, leve: 0.45, roue: 0.68, sale: 0.12, pare: 'soc', toit: 'tambours', moteur: 'avant' },
];
export function creerBolides({ THREE, mergeGeometries, MODELS, CAR_CFG }) {
  const hasard = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  // tôle : taches de rouille, coulures et rayures ; multiplie la couleur des sommets
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c2 = cv.getContext('2d'); c2.fillStyle = '#d8d2c8'; c2.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) { const r = 3 + hasard() * 22; c2.globalAlpha = 0.05 + hasard() * 0.16; c2.fillStyle = ['#8a5a3c', '#a56a42', '#4a3a30', '#efdcb8'][hasard() * 4 | 0]; c2.beginPath(); c2.ellipse(hasard() * 256, hasard() * 256, r, r * (0.4 + hasard()), hasard() * 3, 0, 7); c2.fill(); }
  for (let i = 0; i < 160; i++) { c2.globalAlpha = 0.25; c2.strokeStyle = hasard() < 0.5 ? '#f2ead9' : '#2c1d14'; c2.beginPath(); const x = hasard() * 256, y = hasard() * 256; c2.moveTo(x, y); c2.lineTo(x + (hasard() - 0.5) * 50, y + (hasard() - 0.3) * 40); c2.stroke(); }
  const tole = new THREE.CanvasTexture(cv); tole.wrapS = tole.wrapT = THREE.RepeatWrapping; tole.colorSpace = THREE.SRGBColorSpace;
  const mTole = new THREE.MeshStandardMaterial({ map: tole, vertexColors: true, roughness: 0.62, metalness: 0.45, bumpMap: tole, bumpScale: 1.2 });
  const mFeu = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffb45a, emissiveIntensity: 2.2, roughness: 0.3 }), mStop = new THREE.MeshStandardMaterial({ color: 0x5a0a06, emissive: 0xff2a12, emissiveIntensity: 1.8 });
  const ROUILLE = 0xb98058, FER = 0x918b82, NOIR = 0x1c1a19, CHROME = 0xc9c5bd, SABLE = 0xb98a55, ROUGE = 0xa8241a, VERT = 0x1f7a45, JAUNE = 0xe3b22c;
  // établi : on empile des formes, on les fond en un seul maillage par matière
  function etabli() {
    const L = { tole: [], feu: [], stop: [] }, roues = [];
    const mettre = (g, coul, p, r = [0, 0, 0], quoi = 'tole') => {
      g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, k = new THREE.Color(coul), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1))); L[quoi].push(g);
    };
    const o = {
      boite: (x, y, z, c, p, r) => mettre(new THREE.BoxGeometry(x, y, z), c, p, r), cyl: (a, b, h, c, p, r, n = 10) => mettre(new THREE.CylinderGeometry(a, b, h, n), c, p, r),
      tube: (A, B, e, c, n = 6) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), d = b.clone().sub(a), l = d.length(), g = new THREE.CylinderGeometry(e, e, l, n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); mettre(g, c, a.add(b).multiplyScalar(0.5).toArray()); },
      pointe: (A, B, e, c = FER) => { const a = new THREE.Vector3(...A), b = new THREE.Vector3(...B), d = b.clone().sub(a), l = d.length(), g = new THREE.ConeGeometry(e, l, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); mettre(g, c, a.add(b).multiplyScalar(0.5).toArray()); },
      phare: (x, y, z, r = 0.13, arr) => { mettre(new THREE.CylinderGeometry(r * 1.15, r * 0.8, 0.14, 12), NOIR, [x, y, z - (arr ? -0.05 : 0.05)], [Math.PI / 2 * (arr ? -1 : 1), 0, 0]); mettre(new THREE.CircleGeometry(r, 12), 0xffffff, [x, y, z + (arr ? -0.04 : 0.04)], [0, arr ? Math.PI : 0, 0], arr ? 'stop' : 'feu'); },
      roue: (x, z, r, l) => { // pneu à crampons, jante, moyeu à pointe
        const s = Math.sign(x), R = [0, 0, Math.PI / 2], reste = L.tole; L.tole = []; o.cyl(r, r, l * 0.8, NOIR, [x, r, z], R, 18); o.cyl(r * 0.93, r * 0.93, l, 0x24211f, [x, r, z], R, 18);
        for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; for (const k of [-1, 1]) o.boite(l * 0.46, 0.09, 0.1, 0x15130f, [x + k * l * 0.24, r + Math.cos(a + k * 0.11) * r, z + Math.sin(a + k * 0.11) * r], [a + k * 0.11, 0, 0]); }
        o.cyl(r * 0.56, r * 0.56, l * 1.03, ROUILLE, [x, r, z], R, 10); o.cyl(r * 0.4, r * 0.4, l * 1.05, NOIR, [x, r, z], R, 10); o.pointe([x + s * l * 0.5, r, z], [x + s * (l * 0.5 + 0.22), r, z], 0.07, CHROME);
        const g = mergeGeometries(L.tole); g.translate(-x, -r, -z); L.tole = reste; const me = new THREE.Mesh(g, mTole), G = new THREE.Group(); me.castShadow = true; me.userData.deRoue = true; G.add(me); G.position.set(x, r, z); G.rotation.order = 'YXZ'; G.userData.roue = { r, av: z > 0 }; roues.push(G);
      },
      moteur: (y, z, e = 1) => { // V8 apparent, prises d'air et compresseur
        o.boite(0.62 * e, 0.34 * e, 0.86 * e, FER, [0, y, z]); for (const s of [-1, 1]) o.boite(0.2 * e, 0.18 * e, 0.84 * e, ROUGE, [s * 0.33 * e, y + 0.2 * e, z], [0, 0, -s * 0.7]);
        o.boite(0.36 * e, 0.26 * e, 0.62 * e, CHROME, [0, y + 0.36 * e, z]); for (const k of [-0.18, 0.18]) o.cyl(0.15 * e, 0.12 * e, 0.22 * e, CHROME, [0, y + 0.6 * e, z + k * e]); o.cyl(0.13 * e, 0.13 * e, 0.06, NOIR, [0, y + 0.3 * e, z + 0.46 * e], [Math.PI / 2, 0, 0]);
      },
      pots: (w, y, z, n = 4, dir = -1) => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const zz = z + i * 0.17, a = [s * w * 0.72, y, zz], b = [s * w, y - 0.03, zz + dir * 0.12], c = [s * (w + 0.1), y + 0.42, zz + dir * 0.32]; o.tube(a, b, 0.05, CHROME); o.tube(b, c, 0.055, CHROME, 8); } },
      drapeau: (x, y, z, h = 1.7) => { o.tube([x, y, z], [x, y + h, z - 0.12], 0.02, FER); const lar = 0.24; [VERT, JAUNE, ROUGE].forEach((c, i) => { const g = new THREE.PlaneGeometry(lar, 0.44, 2, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = i * lar + p.getX(k) + lar / 2; p.setZ(k, Math.sin(u * 8) * 0.07 + u * 0.05); p.setY(k, p.getY(k) + (i === 2 && p.getX(k) > 0 ? (k % 2 ? 0.07 : -0.05) : 0) - u * 0.1); } g.computeVertexNormals(); const g2 = g.clone(); const ix = g2.index.array; for (let k = 0; k < ix.length; k += 3) [ix[k], ix[k + 1]] = [ix[k + 1], ix[k]]; g2.computeVertexNormals(); for (const q of [g, g2]) mettre(q, c, [x, y + h - 0.24, z - 0.12 - lar / 2 - i * lar], [0, Math.PI / 2, 0]); }); },
      soc: (w, y, z, h = 0.62) => { // étrave soudée, dents devant
        for (const s of [-1, 1]) { o.boite(w * 0.62, h, 0.07, ROUILLE, [s * w * 0.27, y, z + 0.1], [-0.28, s * 0.55, 0]); o.boite(w * 0.6, 0.08, 0.1, FER, [s * w * 0.27, y + h * 0.42, z + 0.03], [0, s * 0.55, 0]); for (let i = 0; i < 4; i++) { const x = s * (0.1 + i * w * 0.14), zz = z + 0.36 - i * w * 0.086; o.pointe([x, y - h * 0.32, zz - 0.05], [x + s * 0.04, y - h * 0.38, zz + 0.32], 0.06); } o.tube([s * w * 0.3, y, z], [s * w * 0.3, y, z - 0.6], 0.05, FER); }
      },
      pointes: (w, y, z) => { for (const k of [0, 0.26]) o.tube([-w * 0.5, y + k, z], [w * 0.5, y + k, z], 0.055, FER, 8); for (const x of [-0.42, -0.14, 0.14, 0.42]) { o.tube([x * w, y - 0.05, z], [x * w, y + 0.34, z], 0.04, FER); o.pointe([x * w, y + 0.1, z + 0.03], [x * w, y + 0.06, z + 0.42], 0.06); } },
      grille: (x, y, z, L, h) => { for (let i = 0; i <= 5; i++) o.tube([x, y - h / 2, z - L / 2 + i * L / 5], [x, y + h / 2, z - L / 2 + i * L / 5], 0.018, FER, 5); for (const k of [-1, 1]) o.tube([x, y + k * h / 2, z - L / 2], [x, y + k * h / 2, z + L / 2], 0.025, FER, 5); },
      fin: () => { const g = new THREE.Group(); for (const [k, m] of [['tole', mTole], ['feu', mFeu], ['stop', mStop]]) if (L[k].length) { const me = new THREE.Mesh(mergeGeometries(L[k]), m); me.castShadow = me.receiveShadow = true; g.add(me); } g.add(...roues); return g; },
    }; return o;
  }
  function buggy() {
    const o = etabli(), T = 0.045, zav = 1.35, zar = -1.2;
    for (const s of [-1, 1]) { o.roue(s * 0.95, zar, 0.58, 0.5); o.roue(s * 0.9, zav, 0.46, 0.3); o.tube([s * 0.3, 0.55, zav], [s * 0.85, 0.46, zav], 0.05, FER); o.tube([s * 0.3, 0.62, zar], [s * 0.8, 0.58, zar], 0.07, FER); o.tube([s * 0.34, 1.0, zav - 0.1], [s * 0.72, 0.55, zav], 0.05, ROUGE, 8); o.tube([s * 0.4, 1.2, zar + 0.2], [s * 0.7, 0.65, zar], 0.06, ROUGE, 8);
      // cage
      o.tube([s * 0.55, 0.45, 0.75], [s * 0.55, 0.5, -0.75], T, ROUILLE); o.tube([s * 0.55, 0.9, 0.7], [s * 0.5, 1.62, 0.12], T, ROUILLE); o.tube([s * 0.5, 1.62, 0.12], [s * 0.5, 1.66, -0.5], T, ROUILLE); o.tube([s * 0.5, 1.66, -0.5], [s * 0.42, 0.85, -1.75], T, ROUILLE); o.tube([s * 0.5, 1.66, -0.5], [s * 0.55, 0.5, -0.6], T, ROUILLE); o.tube([s * 0.55, 0.9, 0.7], [s * 0.26, 0.7, 1.75], T, ROUILLE); o.tube([s * 0.55, 0.5, 0.75], [s * 0.26, 0.45, 1.75], T, ROUILLE); o.tube([s * 0.55, 0.95, -0.55], [s * 0.55, 0.9, 0.7], T, ROUILLE);
      o.boite(0.05, 0.42, 1.15, 0x2f7d7a, [s * 0.6, 0.68, 0.05], [0, 0, s * 0.06]); o.boite(0.06, 0.14, 0.5, SABLE, [s * 0.62, 0.8, -0.1]); o.phare(s * 0.28, 0.86, 1.72, 0.15); o.phare(s * 0.45, 0.8, -1.86, 0.08, true);
      o.boite(0.34, 0.05, 0.8, ROUILLE, [s * 0.95, 1.22, zar], [0.08, 0, 0]); }
    o.tube([-0.5, 1.62, 0.12], [0.5, 1.62, 0.12], T, ROUILLE); o.tube([-0.5, 1.66, -0.5], [0.5, 1.66, -0.5], T, ROUILLE); o.tube([-0.5, 1.64, 0.1], [0.5, 1.66, -0.5], T, ROUILLE);
    o.boite(1.05, 0.08, 1.7, FER, [0, 0.45, -0.05]); o.boite(0.86, 0.4, 0.95, 0x2f7d7a, [0, 0.72, 1.2], [0.16, 0, 0]); o.boite(0.3, 0.03, 0.9, SABLE, [0, 0.94, 1.18], [0.16, 0, 0]); o.boite(0.66, 0.3, 0.08, NOIR, [0, 0.66, 1.72]); for (let i = 0; i < 5; i++) o.boite(0.04, 0.32, 0.1, CHROME, [-0.24 + i * 0.12, 0.66, 1.74]);
    // pilote : combinaison, casque, lunettes, chèche rouge
    o.boite(0.5, 0.75, 0.14, NOIR, [0, 0.95, -0.42], [-0.18, 0, 0]); o.boite(0.42, 0.5, 0.26, 0x6b5238, [0, 1.0, -0.22], [-0.1, 0, 0]); for (const s of [-1, 1]) o.tube([s * 0.24, 1.15, -0.2], [s * 0.14, 0.98, 0.28], 0.06, 0x6b5238); o.cyl(0.16, 0.16, 0.24, ROUGE, [0, 1.36, -0.22], undefined, 12); o.cyl(0.08, 0.17, 0.12, 0x6b4a2a, [0, 1.52, -0.22], undefined, 12); o.boite(0.24, 0.08, 0.06, NOIR, [0, 1.41, -0.06]); o.boite(0.12, 0.34, 0.05, ROUGE, [0.08, 1.2, -0.42], [0.5, 0, 0.1]); o.cyl(0.17, 0.17, 0.03, NOIR, [0, 1.0, 0.3], [1.1, 0, 0], 12);
    o.moteur(0.82, -1.2, 1.05); o.pots(0.5, 0.95, -1.35, 4); o.cyl(0.2, 0.2, 0.95, ROUGE, [0, 0.78, -1.9], [0, 0, Math.PI / 2], 14); for (const x of [-0.3, 0.3]) o.cyl(0.21, 0.21, 0.05, FER, [x, 0.78, -1.9], [0, 0, Math.PI / 2], 14);
    o.pointes(1.5, 0.42, 1.95); o.drapeau(-0.5, 1.5, -0.55, 1.5); for (const x of [-0.3, 0, 0.3]) o.phare(x, 1.76, 0.12, 0.1); return o.fin();
  }
  // voiture du jeu -> bolide : caisse salie et surélevée, roues à crampons, armure soudée
  function blinder(b) {
    const src = MODELS[b.base]; if (!src) return null; const g = new THREE.Group(), caisse = src.clone(true), sz = (src.userData.size || new THREE.Vector3(b.w, 1.5, b.len)).clone(), mats = new Map();
    caisse.traverse(m => { if (!m.isMesh) return; const f = k => { if (mats.has(k)) return mats.get(k); const n = k.clone(); if (k.onBeforeCompile) n.onBeforeCompile = k.onBeforeCompile;
        if (n.color && !n.transparent) { n.color.lerp(new THREE.Color(m.userData.body && b.teinte ? b.teinte : 0x9a6a42), m.userData.body && b.teinte ? 0.92 : b.sale * 0.55); if (m.userData.body && b.teinte) n.map = tole; n.roughness = Math.max(n.roughness ?? 0.7, 0.68); n.metalness = Math.min(n.metalness ?? 0, 0.35); }
        mats.set(k, n); return n; }; m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material); });
    for (const c of [...caisse.children]) if (c.userData.roue) caisse.remove(c);
    caisse.position.y += b.leve; g.add(caisse);
    const o = etabli(), w = sz.x, h = sz.y + b.leve, L = sz.z, av = L / 2, zR = L * 0.3, y0 = b.leve;
    for (const s of [-1, 1]) {
      o.roue(s * (w / 2 - 0.02), -zR, b.roue * 1.08, 0.42); o.roue(s * (w / 2 - 0.05), zR, b.roue, 0.34); for (const z of [-zR, zR]) o.boite(0.4, 0.05, b.roue * 1.9, ROUILLE, [s * (w / 2 + 0.03), b.roue * 2.12, z], [0, 0, -s * 0.12]);
      for (let i = 0; i < 3; i++) { const z = -zR * 0.42 + i * zR * 0.42; o.boite(0.05, 0.34 + hasard() * 0.1, zR * 0.4, [ROUILLE, FER, SABLE][i], [s * (w / 2 + 0.05), y0 + 0.5, z], [(hasard() - 0.5) * 0.14, 0, -s * 0.08]); o.pointe([s * (w / 2 + 0.07), y0 + 0.5, z], [s * (w / 2 + 0.36), y0 + 0.46, z], 0.05); }
      o.grille(s * (w / 2 + 0.03), y0 + sz.y * 0.68, -L * 0.04, L * 0.42, sz.y * 0.26); o.phare(s * w * 0.36, y0 + 0.62, av + 0.1, 0.15); o.phare(s * w * 0.38, y0 + 0.7, -av - 0.06, 0.08, true); o.tube([s * w * 0.44, y0 + 0.35, -av], [s * w * 0.44, h * 0.98, -av - 0.02], 0.045, FER);
    }
    o.boite(w * 0.9, 0.3, 0.06, ROUILLE, [0, y0 + 0.36, -av - 0.06]); o.tube([-w * 0.44, h * 0.98, -av], [w * 0.44, h * 0.98, -av], 0.045, FER);
    if (b.pare === 'soc') o.soc(w * 1.08, y0 + 0.26, av + 0.12); else o.pointes(w * 1.02, y0 + 0.2, av + 0.22);
    if (b.moteur === 'capot') { o.moteur(y0 + sz.y * 0.62, av - L * 0.17, 0.85); o.pots(w * 0.5, y0 + 0.55, av - L * 0.26, 4); } else { o.boite(w * 0.56, 0.42, 0.34, FER, [0, y0 + 0.78, av + 0.12]); o.pots(w * 0.53, y0 + 0.62, av - L * 0.24, 4); for (const s of [-1, 1]) { o.cyl(0.1, 0.1, h * 0.62, CHROME, [s * (w / 2 + 0.12), h * 0.72, -av + 0.35]); o.cyl(0.13, 0.1, 0.2, NOIR, [s * (w / 2 + 0.12), h * 1.05, -av + 0.35]); } }
    // toit : galerie et chargement
    const lt = L * (sz.y > 1.9 ? 0.72 : 0.3), zt = sz.y > 1.9 ? -L * 0.04 : -L * 0.08, yt = h + 0.05; for (const s of [-1, 1]) o.tube([s * w * 0.38, yt, zt - lt / 2], [s * w * 0.38, yt, zt + lt / 2], 0.035, FER); for (let i = 0; i <= 3; i++) o.tube([-w * 0.38, yt, zt - lt / 2 + i * lt / 3], [w * 0.38, yt, zt - lt / 2 + i * lt / 3], 0.03, FER);
    const bidon = (x, z, c) => { o.cyl(0.24, 0.24, 0.66, c, [x, yt + 0.27, z], [Math.PI / 2, 0, 0], 14); for (const k of [-0.2, 0.2]) o.cyl(0.25, 0.25, 0.04, FER, [x, yt + 0.27, z + k], [Math.PI / 2, 0, 0], 14); };
    if (b.toit === 'bidons') [[-0.24, VERT], [0.02, JAUNE], [0.28, ROUGE]].forEach(([x, c], i) => { bidon(x * w, zt - lt * 0.2, c); if (sz.y > 1.9 && i !== 1) bidon(x * w, zt - lt * 0.2 - 0.75, c); });
    if (b.toit === 'phares' || sz.y > 1.9) for (const x of [-0.3, -0.1, 0.1, 0.3]) o.phare(x * w, yt + 0.13, zt + lt / 2, 0.13);
    if (b.toit === 'roue') { o.cyl(0.42, 0.42, 0.2, NOIR, [0, yt + 0.13, zt], undefined, 16); o.cyl(0.22, 0.22, 0.22, ROUILLE, [0, yt + 0.13, zt], undefined, 12); }
    if (b.toit === 'tambours') for (const [x, z, c] of [[-0.22, 0.3, ROUGE], [0.2, 0.32, VERT], [0, -0.1, JAUNE], [-0.24, -0.4, VERT], [0.24, -0.42, ROUGE]]) { o.cyl(0.3, 0.2, 0.7, c, [x * w, yt + 0.36, zt + z * lt * 0.6], undefined, 14); o.cyl(0.31, 0.31, 0.05, 0xe8d8b8, [x * w, yt + 0.72, zt + z * lt * 0.6], undefined, 14); }
    o.drapeau(-w * 0.42, h * 0.9, -av + 0.15, 1.6); g.add(...o.fin().children); return g;
  }
  for (const b of BOLIDES) {
    let m = null; try { m = b.base ? blinder(b) : buggy(); } catch (e) { console.error('bolide', b.id, e); } if (!m) continue;
    m.userData.size = new THREE.Vector3(b.w, b.base ? (MODELS[b.base].userData.size?.y || 1.5) + b.leve : 1.7, b.len); MODELS[b.id] = m; CAR_CFG[b.id] = { len: b.len, w: b.w, label: b.nom, vmax: b.vmax, bolide: true };
  }
}
