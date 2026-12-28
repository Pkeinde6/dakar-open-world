// Voitures garees : de vrais modeles autour du joueur, les silhouettes simplifiees seulement au loin.
const TEINTES = [0xf0eee8, 0xf0eee8, 0xc2c7cb, 0x8d969c, 0x1b1e22, 0x24272b, 0xa3161c, 0x0f4c96, 0x1f6b48, 0xd8902a, 0xb08d57];
export function creerGarees({ THREE, scene, modele, max = 30, portee = 85 }) {
  const lots = [], pieces = [], M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), O = new THREE.Object3D(), NUL = new THREE.Matrix4().makeScale(0, 0, 0), C = new THREE.Color(); let t = 0;
  modele.updateMatrixWorld(true); const inv = modele.matrixWorld.clone().invert(); let gros = null;
  modele.traverse(o => { if (!o.isMesh || o === modele.userData.proxy) return; const mat = o.material.clone(), im = new THREE.InstancedMesh(o.geometry, mat, max); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; im.count = 0; const p = { im, l: new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), n: o.geometry.attributes.position.count }; if (!gros || p.n > gros.n) gros = p; pieces.push(p); scene.add(im); });
  return {
    ajouter(boites, places) { if (places.length) lots.push({ b: boites.filter(Boolean), p: places, v: new Set(), base: null }); },
    maj(dt, j) {
      if ((t -= dt) > 0) return; t = 0.2; const pres = [];
      for (let i = lots.length - 1; i >= 0; i--) { const L = lots[i]; if (!L.b[0]?.parent?.parent) { if (L.vu) lots.splice(i, 1); continue; } L.vu = true; L.p.forEach(([x, z], k) => { const d = (x - j.x) ** 2 + (z - j.z) ** 2; if (d < portee * portee) pres.push([d, L, k]); }); }
      pres.sort((a, b) => a[0] - b[0]); pres.length = Math.min(pres.length, max); const vus = new Map();
      pres.forEach(([, L, k], n) => { const [x, z, h] = L.p[k]; O.position.set(x, 0.12, z); O.rotation.set(0, h, 0); O.updateMatrix(); let s = vus.get(L); if (!s) vus.set(L, s = new Set()); s.add(k);
        for (const p of pieces) p.im.setMatrixAt(n, M2.multiplyMatrices(O.matrix, p.l)); gros.im.setColorAt(n, C.set(TEINTES[Math.abs(Math.round(x * 7 + z * 13)) % TEINTES.length])); });
      for (const p of pieces) { p.im.count = pres.length; p.im.instanceMatrix.needsUpdate = true; } if (gros.im.instanceColor) gros.im.instanceColor.needsUpdate = true;
      for (const L of lots) { const s = vus.get(L) || new Set(); let ch = false; if (!L.base) { L.base = L.b.map(b => L.p.map((_, k) => { b.getMatrixAt(k, M); return M.clone(); })); }
        for (const k of L.v) if (!s.has(k)) { L.b.forEach((b, i) => b.setMatrixAt(k, L.base[i][k])); ch = true; } for (const k of s) if (!L.v.has(k)) { L.b.forEach(b => b.setMatrixAt(k, NUL)); ch = true; } L.v = s; if (ch) for (const b of L.b) b.instanceMatrix.needsUpdate = true; }
    },
  };
}
