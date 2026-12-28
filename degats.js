// Tole froissee : creux au point de choc, peinture arrachee autour. Marche pour la voiture du joueur et pour les autres.
//   froisser(THREE, mesh, x, z, force)   x, z : point de choc dans le monde ; force : vitesse d'impact en m/s
//   reparer(mesh)                        rend sa forme d'origine a une voiture qui retourne dans la reserve
const MAX = 260000; // au-dela, copier la geometrie couterait trop cher
export function reparer(mesh) {
  const l = mesh.userData.froisse; if (!l) return; for (const [o, g] of l) { o.geometry.dispose(); o.geometry = g; } mesh.userData.froisse = null;
}
export function froisser(THREE, mesh, x, z, force, propre = false) {
  if (!mesh || force < 3) return false;
  mesh.updateMatrixWorld(); const S = mesh.userData.size || { x: 1.8, z: 4.4 }, P = mesh.worldToLocal(new THREE.Vector3(x, 0, z)), lx = S.x / 2, lz = S.z / 2;
  P.x = Math.max(-lx, Math.min(lx, P.x)); P.z = Math.max(-lz, Math.min(lz, P.z)); P.y = 0.62;
  // la tole rentre vers le centre, surtout par la face la plus proche
  const kx = Math.abs(P.x) / lx, kz = Math.abs(P.z) / lz, bout = kz > kx, D = new THREE.Vector3(bout ? -P.x * 0.18 : -Math.sign(P.x), -0.22, bout ? -Math.sign(P.z) : -P.z * 0.08).normalize();
  const R = Math.min(1.45, 0.75 + force * 0.035), amp = Math.min(0.34, 0.035 + force * 0.0165), Q = new THREE.Vector3(), I = new THREE.Matrix4(); let touche = false;
  mesh.traverse(o => {
    if (!o.isMesh || o.userData.deRoue || o.userData.deNitro || o.isInstancedMesh || o === mesh.userData.proxy || o.material.isShaderMaterial) return; let g = o.geometry, p = g.attributes.position; if (!p || p.isInterleavedBufferAttribute || p.count > MAX) return;
    I.copy(o.matrixWorld).invert().multiply(mesh.matrixWorld); const c = P.clone().applyMatrix4(I), d = D.clone().transformDirection(I);
    if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.center.distanceTo(c) > g.boundingSphere.radius + R * 1.4) return;
    if (!propre && !(mesh.userData.froisse ||= new Map()).has(o)) { mesh.userData.froisse.set(o, g); g = o.geometry = g.clone(); p = g.attributes.position; }
    let us = g.attributes.aDeg; if (!us) g.setAttribute('aDeg', us = new THREE.BufferAttribute(new Float32Array(p.count), 1));
    const n = g.attributes.normal; let i0 = 1e9, i1 = -1; const T = p.array, pas = p.itemSize, R2 = (R * 1.4) ** 2, brut = !p.normalized && T instanceof Float32Array; // lecture directe : la Ferrari a 350 000 sommets
    for (let i = 0; i < p.count; i++) {
      const k0 = i * pas, px = brut ? T[k0] : p.getX(i), ax = px - c.x; if (ax * ax > R2) continue; const pz = brut ? T[k0 + 2] : p.getZ(i), az = pz - c.z; if (az * az > R2) continue; const py = brut ? T[k0 + 1] : p.getY(i), ay = (py - c.y) * 0.8, r2 = ax * ax + ay * ay + az * az; if (r2 > R2) continue; const r = Math.sqrt(r2);
      const u = us.getX(i), w = r < R ? (1 - r / R) ** 1.4 : 0; us.setX(i, Math.min(1, u + (1 - r / (R * 1.4)) * Math.min(1, 0.25 + force * 0.05))); if (i < i0) i0 = i; if (i > i1) i1 = i; if (!w) continue;
      // plis : memes valeurs pour deux sommets confondus, la caisse ne s'ouvre pas aux coutures
      const pli = Math.sin(px * 11.3 + pz * 7.1) * Math.sin(py * 13.7 - pz * 9.2 + px * 3.1), f = amp * w * (1 - 0.72 * u) * (0.82 + 0.38 * pli);
      p.setXYZ(i, px + d.x * f, py + d.y * f, pz + d.z * f);
      if (n) { Q.set(n.getX(i), n.getY(i), n.getZ(i)); const s = amp * 1.4 / R / (r || 1), k = Q.dot(d); Q.x += ax * s * k + Math.sin(py * 17 + pz * 12) * w * 0.34; Q.y += ay * s * k + Math.sin(px * 15 - pz * 10) * w * 0.34; Q.z += az * s * k + Math.sin(px * 13 + py * 16) * w * 0.34; Q.normalize(); n.setXYZ(i, Q.x, Q.y, Q.z); }
    }
    if (i1 < 0) return; touche = true; for (const a of [p, n, us]) if (a) { if (a.addUpdateRange) { a.clearUpdateRanges(); a.addUpdateRange(i0 * a.itemSize, (i1 - i0 + 1) * a.itemSize); } a.needsUpdate = true; }
  });
  return touche;
}
