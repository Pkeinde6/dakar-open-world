// Depart et arrivee : portique en treillis avec ecran et rampe de feux, damier et places de grille peints au sol,
// balises de virage. Textures dessinees ici, materiaux partages, environ 8 appels de dessin.
export function creerDepart({ THREE, canvasTex, surfaceY }) {
  const ENCRE = '#141414', CRAIE = '#F4F2EC', SIGNAL = '#E8391A', PAPIER = '#F7F6F3';
  const acier = new THREE.MeshStandardMaterial({ color: 0x3a444b, roughness: 0.45, metalness: 0.7 }), sombre = new THREE.MeshStandardMaterial({ color: 0x14181b, roughness: 0.6, metalness: 0.2 }), beton = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.9 });
  const peinture = o => new THREE.MeshStandardMaterial({ roughness: 0.62, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, ...o });
  // usure : la gomme et la poussiere mangent la peinture
  const user = (g, w, h, n) => { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 14); } g.globalCompositeOperation = 'source-over'; };
  const damierTex = canvasTex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const c = h / 4; for (let i = 0; i < w / c; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) & 1 ? CRAIE : '#15191b'; g.fillRect(i * c, j * c, c, c); } user(g, w, h, 900); }, false);
  const placeTex = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = CRAIE; g.fillRect(8, 8, w - 16, 14); g.fillRect(8, 8, 14, 150); g.fillRect(w - 22, 8, 14, 150); user(g, w, h, 500); }, false);
  const damierMat = peinture({ map: damierTex }), placeMat = peinture({ map: placeTex });
  const lampeGeo = new THREE.CircleGeometry(0.17, 20), caisse = new THREE.BoxGeometry(0.52, 1.02, 0.22), visiere = new THREE.CylinderGeometry(0.2, 0.2, 0.18, 16, 1, true, 0, Math.PI).rotateX(Math.PI / 2);
  // bande de peinture posee sur la route : suit le devers et les ponts
  function bande(p, demi, long, avant, mat, dec = 0) {
    const nx = 8, geo = new THREE.PlaneGeometry(demi * 2, long, nx, 1).rotateX(-Math.PI / 2), a = geo.attributes.position, s = Math.sin(p.h), c = Math.cos(p.h);
    for (let i = 0; i < a.count; i++) { const l = -a.getX(i) + dec, d = -a.getZ(i) + avant, x = p.x + s * d - c * l, z = p.z + c * d + s * l; a.setXYZ(i, x, surfaceY(x, z, p.y) + 0.035, z); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.renderOrder = 2; return m;
  }
  function treillis(L, axe, g, x, y, z) { // quatre longerons et des diagonales, fusionnes en une instance
    const t = 0.7, b = [], n = Math.max(2, Math.round(L / 1.1)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), S = new THREE.Vector3(), O = new THREE.Vector3();
    const barre = (A, B, r) => { v.subVectors(B, A); const l = v.length(); Q.setFromUnitVectors(U, v.divideScalar(l)); b.push(M.clone().compose(O.addVectors(A, B).multiplyScalar(0.5), Q, S.set(r, l, r))); };
    const pt = (d, i) => { const u = (i & 1 ? 1 : -1) * t / 2, w = (i & 2 ? 1 : -1) * t / 2; return axe === 'x' ? new THREE.Vector3(d - L / 2, u, w) : new THREE.Vector3(u, d, w); };
    for (let i = 0; i < 4; i++) barre(pt(0, i), pt(L, i), 0.07);
    for (let k = 0; k < n; k++) { const d0 = L * k / n, d1 = L * (k + 1) / n; for (const [i, j] of [[0, 1], [2, 3], [0, 2], [1, 3]]) barre(pt(d0, k & 1 ? i : j), pt(d1, k & 1 ? j : i), 0.035); }
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), acier, b.length); b.forEach((q, i) => m.setMatrixAt(i, q)); m.computeBoundingSphere(); m.position.set(x, y, z); m.castShadow = true; g.add(m);
  }
  // ecran geant : fond noir, texte qui se tape tout seul, lettres en degrade du jeu. scene : liste de [petite ligne, grand texte]
  const HE = 2.75; let instant = 0;
  function ecran(L, scenes) {
    const w = 2048, h = Math.round(w * HE / L), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    let quoi = 0, debut = 0, vu = ''; const deg = g.createLinearGradient(0, h * 0.28, 0, h * 0.95); deg.addColorStop(0, '#FF4A12'); deg.addColorStop(0.65, '#FF6A24'); deg.addColorStop(1, '#FFB27A');
    const peindre = (petit, grand, curseur, plein) => { g.fillStyle = plein || '#0B0B0D'; g.fillRect(0, 0, w, h); const m = h * 0.13;
      if (!plein) { g.fillStyle = 'rgba(255,255,255,.035)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 1, h); }
      g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = `600 ${h * 0.125}px "JetBrains Mono", Consolas, "SF Mono", Menlo, monospace`; const p = petit.slice(0, 60); g.fillStyle = plein ? 'rgba(255,255,255,.9)' : '#9CA3A8'; g.fillText(p, m, h * 0.2); const lp = g.measureText(p).width; if (curseur === 1) { g.fillStyle = '#FF5A1F'; g.fillRect(m + lp + 8, h * 0.09, h * 0.07, h * 0.13); }
      let c = h * 0.66; const police = () => { g.font = `${c}px Anton, Impact, "Arial Narrow", sans-serif`; }; police(); const total = scenes[quoi][1].toLocaleUpperCase('fr'); while (g.measureText(total).width > w - m * 2.6 && c > 40) { c *= 0.95; police(); }
      g.fillStyle = plein ? '#FFFFFF' : deg; const T = grand.toLocaleUpperCase('fr'), y = h * 0.93 - (h * 0.66 - c) * 0.35; g.fillText(T, m, y); if (curseur === 2) { g.fillStyle = plein ? '#FFFFFF' : '#F4F2EC'; g.fillRect(m + g.measureText(T).width + h * 0.05, y - c * 0.83, h * 0.055, c * 0.84); }
      t.needsUpdate = true; };
    const maj = () => { const n = performance.now(); if (n - instant < 0) return; if (!debut) debut = n; const s = scenes[quoi], a = (n - debut) / 1000, np = Math.min(s[0].length, Math.floor(a * 34)), t2 = s[0].length / 34 + 0.12, ng = Math.max(0, Math.min(s[1].length, Math.floor((a - t2) * 22))), cur = np < s[0].length ? 1 : ng < s[1].length || a % 0.9 < 0.5 ? 2 : 0, cle = quoi + '|' + np + '|' + ng + '|' + cur;
      if (cle !== vu) { vu = cle; peindre(s[0].slice(0, np), s[1].slice(0, ng), cur, s[2]); } if (s[3] && ng === s[1].length && a > t2 + s[1].length / 22 + s[3]) { quoi = (quoi + 1) % scenes.length; while (!scenes[quoi][3]) quoi = (quoi + 1) % scenes.length; debut = n; } };
    peindre('', '', 1); return { t, maj, montrer(i) { if (i < scenes.length && i !== quoi) { quoi = i; debut = performance.now(); if (scenes[i][2]) debut -= 9e3; } } };
  }
  function portique(p, scenes, groupe, feux) {
    const g = new THREE.Group(), ecart = p.hw + 3.9, L = ecart * 2, H = 6.6, y0 = p.y || 0;
    for (const s of [-1, 1]) { treillis(H + 0.35, 'y', g, s * ecart, 0, 0); const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 2.2), beton); b.position.set(s * ecart, 0.27, 0); b.castShadow = true; g.add(b); }
    treillis(L, 'x', g, 0, H, 0);
    const E = ecran(L - 1.4, scenes), mat = new THREE.MeshBasicMaterial({ map: E.t, toneMapped: false }), yE = H + 0.85;
    for (const r of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L - 1.4, HE), mat); m.position.set(0, yE, r ? -0.56 : 0.56); m.rotation.y = r; m.onBeforeRender = E.maj; g.add(m); }
    const dos = new THREE.Mesh(new THREE.BoxGeometry(L - 1.16, HE + 0.24, 1.04), sombre); dos.position.set(0, yE, 0); dos.castShadow = true; g.add(dos);
    let lampes = null;
    if (feux) { // cinq boites a deux feux, face a la grille
      const n = 5, bo = new THREE.InstancedMesh(caisse, sombre, n), M = new THREE.Matrix4(); lampes = new THREE.InstancedMesh(lampeGeo, new THREE.MeshBasicMaterial({ toneMapped: false }), n * 2); const vi = new THREE.InstancedMesh(visiere, sombre, n * 2), T = new THREE.Matrix4().makeRotationY(Math.PI);
      for (let i = 0; i < n; i++) { const x = (i - 2) * 0.78; bo.setMatrixAt(i, M.makeTranslation(x, H - 1.3, 0)); for (let j = 0; j < 2; j++) { lampes.setMatrixAt(i * 2 + j, M.copy(T).setPosition(-x, H - 1.07 - j * 0.46, -0.125)); vi.setMatrixAt(i * 2 + j, M.makeTranslation(-x, H - 1.07 - j * 0.46, -0.2)); } }
      lampes.setColorAt(0, new THREE.Color(0)); bo.castShadow = true; g.add(bo, lampes, vi);
    }
    g.position.set(p.x, y0, p.z); g.rotation.y = p.h; groupe.add(g); return { lampes, E };
  }
  const ROUGE = new THREE.Color(3.2, 0.12, 0.06), VERT = new THREE.Color(0.1, 2.6, 0.5), ETEINT = new THREE.Color(0.03, 0.018, 0.016);
  // balises de virage : fond bleu, chevrons blancs, comme les vraies balises J4
  const balTex = [1, -1].map(s => canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#F4F2EC'; g.fillRect(0, 0, w, h); g.fillStyle = '#123f73'; g.fillRect(8, 8, w - 16, h - 16); g.strokeStyle = '#F4F2EC'; g.lineWidth = 26; g.lineJoin = 'miter';
    for (let k = 0; k < 3; k++) { const x = 100 + k * 156; g.beginPath(); g.moveTo(x - s * 26, 22); g.lineTo(x + s * 26, h / 2); g.lineTo(x - s * 26, h - 22); g.stroke(); } }, false));
  const balMat = balTex.map(t => new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12, roughness: 0.45, side: THREE.DoubleSide })), balGeo = new THREE.PlaneGeometry(2.6, 0.81).translate(0, 1.15, 0);
  return {
    poser({ circuit, piste, ligne, arrivee, places, groupe }) {
      const D = piste.at(ligne), km = `${String(circuit.km).replace('.', ',')} km`, detail = circuit.tours ? `${circuit.tours} tours de ${km}` : km, mobiles = [];
      const { lampes, E } = portique(D, [['> prochaine course', circuit.nom, null, 2.2], ['> distance', detail, null, 1.8], ['> pilotes', '6 au départ', null, 1.8], ['> feux allumés', 'Prêts ?', null, 0], ['> c’est parti', 'Partez !', '#0A8A4A', 0]], groupe, true); groupe.add(bande(D, D.hw - 0.15, 1.8, 0, damierMat));
      for (const q of places) groupe.add(bande({ x: q.x, z: q.z, h: q.h, y: D.y }, 1.35, 5.4, -0.1, placeMat));
      if (!piste.boucle) { const A = piste.at(arrivee); portique(A, [['> ' + circuit.nom.toLocaleLowerCase('fr'), 'Arrivée', null, 2.6], ['> dernier effort', 'Plein gaz', null, 1.6]], groupe, false); groupe.add(bande(A, A.hw - 0.15, 2.4, 0, damierMat)); }
      let dernier = -1;
      const feux = n => { if (n === dernier) return; dernier = n; if (n) E.montrer(n === 'vert' ? 4 : 3); for (let i = 0; i < 10; i++) lampes.setColorAt(i, n === 'vert' ? VERT : (i >> 1) < n ? ROUGE : ETEINT); lampes.instanceColor.needsUpdate = true; };
      feux(0); return { feux, mobiles };
    },
    balises(liste, k, groupe) { if (!liste.length) return; const m = new THREE.InstancedMesh(balGeo, balMat[k], liste.length), M = new THREE.Matrix4(); liste.forEach(([x, z, r, y = 0], i) => m.setMatrixAt(i, M.makeRotationY(r).setPosition(x, y, z))); m.computeBoundingSphere(); m.castShadow = true; groupe.add(m); },
  };
}
