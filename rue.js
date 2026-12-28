// Mobilier de rue : panneaux, abribus, corbeilles, bacs et potelets. Un seul maillage et une seule matiere par quartier.
//   const rue = creerRue({ THREE, canvasTex }) ; rue.poser([[type, x, y, z, cap], ...]) rend un Mesh, ou null
export const TYPES = ['pieton', 'stop', 'cinquante', 'arret', 'abribus', 'corbeille', 'bac', 'potelet'];

export function creerRue({ THREE, canvasTex }) {
  // planche 4 x 2 : 0 passage pieton, 1 stop, 2 limite 50, 3 arret de bus, 4 plan de ligne, 7 blanc
  const planche = canvasTex(1024, 512, (g) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 512); const en = (k, f) => { g.save(); g.translate((k % 4) * 256, (k >> 2) * 256); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); f(); g.restore(); };
    en(0, () => { g.fillStyle = '#1550a8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f4f6f8'; g.lineWidth = 7; g.strokeRect(9, 9, 238, 238); g.fillStyle = '#f8f9fa'; g.beginPath(); g.moveTo(128, 34); g.lineTo(226, 216); g.lineTo(30, 216); g.closePath(); g.fill();
      g.fillStyle = '#15181c'; g.strokeStyle = '#15181c'; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(130, 92, 11, 0, 7); g.fill(); const t = (w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
      t(17, [129, 113], [124, 146]); t(10, [124, 146], [142, 168], [149, 196]); t(10, [124, 146], [112, 172], [96, 195]); t(8, [129, 113], [149, 132], [158, 144]); t(8, [129, 113], [108, 126], [102, 144]); for (let i = 0; i < 5; i++) g.fillRect(60 + i * 30, 203, 17, 8); });
    en(1, () => { g.fillStyle = '#c4161c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); for (let i = 0; i < 9; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(128 + Math.cos(a) * 117, 128 + Math.sin(a) * 117); } g.stroke(); g.fillStyle = '#fff'; g.font = '700 82px Archivo, Arial Narrow, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 128, 134); });
    en(2, () => { g.fillStyle = '#c4161c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fafafa'; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.fill(); g.fillStyle = '#15181c'; g.font = '700 118px Archivo, Arial Narrow, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('50', 128, 137); });
    en(3, () => { g.fillStyle = '#1550a8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(40, 58, 176, 124, 16); g.fill(); g.fillStyle = '#1550a8'; for (let i = 0; i < 3; i++) g.fillRect(56 + i * 50, 76, 42, 44); g.fillRect(52, 140, 152, 7); g.fillStyle = '#fff'; for (const x of [84, 172]) { g.beginPath(); g.arc(x, 184, 17, 0, 7); g.fill(); g.fillStyle = '#1550a8'; g.beginPath(); g.arc(x, 184, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; } });
    en(4, () => { g.fillStyle = '#eef1f3'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#0a6b3c'; g.fillRect(0, 0, 256, 44); g.fillStyle = '#fff'; g.font = '600 26px Archivo, Arial'; g.fillText('Plan des lignes', 14, 31); const L = ['#c4161c', '#1550a8', '#e2a400', '#0a6b3c']; g.lineWidth = 6; L.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.moveTo(14, 82 + i * 36); g.lineTo(84 + i * 12, 70 + i * 40); g.lineTo(160 - i * 8, 120 + i * 20); g.lineTo(242, 76 + i * 44); g.stroke(); }); });
  });
  const mat = new THREE.MeshStandardMaterial({ map: planche, vertexColors: true, roughness: 0.55, metalness: 0.05 });

  // ---- gabarits : triangles sans index, position / normale / uv / couleur
  const GRIS = 0x8b9196, SOMBRE = 0x2b3036, c = new THREE.Color();
  function gabarit(M) { const p = [], n = [], u = [], k = [];
    for (const [g0, hex, img = 7] of M) { const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes; c.set(hex);
      for (let i = 0; i < a.position.count; i++) { p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); const U = img === 7 ? 0.5 : a.uv.getX(i), V = img === 7 ? 0.5 : a.uv.getY(i); u.push((img % 4 + 0.01 + U * 0.98) / 4, 1 - ((img >> 2) + 1 - 0.01 - V * 0.98) / 2); k.push(c.r, c.g, c.b); } }
    return { p, n, u, k, nb: p.length / 3 }; }
  const B = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), T = (r1, r2, h, s, x, y, z) => new THREE.CylinderGeometry(r1, r2, h, s).translate(x, y, z);
  const mat_ = (h = 2.7) => [T(0.032, 0.032, h + 0.4, 6, 0, h / 2 - 0.2, 0), GRIS], face = (g, y, img) => [g.translate(0, y, 0.05), 0xffffff, img], dos = (g, y) => [g.rotateY(Math.PI).translate(0, y, 0.035), 0x9aa0a5];
  const VERT = 0x14663f, VITRE = 0x7f9aa6;
  const G = {
    pieton: gabarit([mat_(), face(new THREE.PlaneGeometry(0.66, 0.66), 2.38, 0), dos(new THREE.PlaneGeometry(0.66, 0.66), 2.38)]),
    stop: gabarit([mat_(), face(new THREE.CircleGeometry(0.4, 8, Math.PI / 8), 2.35, 1), dos(new THREE.CircleGeometry(0.4, 8, Math.PI / 8), 2.35)]),
    cinquante: gabarit([mat_(), face(new THREE.CircleGeometry(0.36, 20), 2.38, 2), dos(new THREE.CircleGeometry(0.36, 20), 2.38)]),
    arret: gabarit([mat_(2.9), face(new THREE.PlaneGeometry(0.5, 0.5), 2.62, 3), dos(new THREE.PlaneGeometry(0.5, 0.5), 2.62)]),
    abribus: gabarit([[B(4.1, 0.1, 1.75, 0, 2.52, 0.05), SOMBRE], [B(4.14, 0.16, 0.05, 0, 2.5, 0.94), 0xe9ecee], ...[[-1.9, -0.65], [1.9, -0.65], [-1.9, 0.6], [1.9, 0.6]].map(([x, z]) => [B(0.08, 2.9, 0.08, x, 1.05, z), SOMBRE]),
      ...[-1.25, 0, 1.25].map(x => [B(1.18, 1.75, 0.03, x, 1.4, -0.66), VITRE]), [B(3.8, 0.06, 0.05, 0, 0.5, -0.66), SOMBRE], [B(0.03, 1.75, 1.1, -1.9, 1.4, -0.03), VITRE], [B(2.3, 0.07, 0.4, -0.45, 0.48, -0.36), 0xa9723f], [B(0.07, 0.5, 0.34, -1.4, 0.22, -0.36), SOMBRE], [B(0.07, 0.5, 0.34, 0.5, 0.22, -0.36), SOMBRE],
      [B(0.95, 1.35, 0.06, 1.25, 1.45, -0.6), SOMBRE], [new THREE.PlaneGeometry(0.85, 1.25).translate(1.25, 1.45, -0.565), 0xffffff, 4]]),
    corbeille: gabarit([[T(0.22, 0.18, 0.62, 12, 0, 0.56, 0), VERT], [T(0.235, 0.235, 0.05, 12, 0, 0.88, 0), 0xc9ced2], [T(0.17, 0.17, 0.02, 10, 0, 0.9, 0), 0x0c0e10], [T(0.05, 0.05, 0.5, 6, 0, 0.1, 0), SOMBRE]]),
    bac: gabarit([[B(0.56, 0.85, 0.62, 0, 0.55, 0), 0x1f5a3c], [B(0.62, 0.07, 0.72, 0, 1.0, 0.02), 0x173f2b], [B(0.5, 0.05, 0.06, 0, 0.98, -0.38), 0x173f2b], [T(0.1, 0.1, 0.07, 8, 0, 0, 0).rotateZ(Math.PI / 2).translate(-0.27, 0.1, -0.28), 0x111315], [T(0.1, 0.1, 0.07, 8, 0, 0, 0).rotateZ(Math.PI / 2).translate(0.27, 0.1, -0.28), 0x111315]]),
    potelet: gabarit([[T(0.045, 0.05, 1.15, 8, 0, 0.38, 0), SOMBRE], [T(0.052, 0.052, 0.1, 8, 0, 0.82, 0), 0xf1f3f4], [T(0.012, 0.05, 0.05, 8, 0, 0.98, 0), SOMBRE]]),
  };
  function poser(L, ombre = false) {
    let N = 0; for (const o of L) N += G[o[0]].nb; if (!N) return null; const p = new Float32Array(N * 3), n = new Float32Array(N * 3), u = new Float32Array(N * 2), k = new Float32Array(N * 3); let v = 0;
    for (const [t, x, y, z, h] of L) { const g = G[t], s = Math.sin(h), co = Math.cos(h); u.set(g.u, v * 2); k.set(g.k, v * 3);
      for (let i = 0; i < g.nb; i++, v++) { const a = i * 3, b = v * 3, X = g.p[a], Z = g.p[a + 2], A = g.n[a], C = g.n[a + 2]; p[b] = x + co * X + s * Z; p[b + 1] = y + g.p[a + 1]; p[b + 2] = z - s * X + co * Z; n[b] = co * A + s * C; n[b + 1] = g.n[a + 1]; n[b + 2] = -s * A + co * C; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(k, 3));
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = ombre; m.name = 'mobilier'; return m;
  }
  return { poser, mat };
}
