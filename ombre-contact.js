// Ombre de contact sous les voitures quand la carte d'ombre est coupee (qualite « Bas », telephone) : une tache douce par voiture, un seul appel de dessin.
//   const o = creerOmbres({ THREE, scene }) ; o.maj(joueur, listes, x, z, force)   listes : tableaux d'objets { mesh }
export function creerOmbres({ THREE, scene, max = 40 }) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d'), im = g.createImageData(64, 128), li = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const u = Math.abs(x - 31.5) / 32, v = Math.abs(y - 63.5) / 64, a = (1 - li(0.52, 1, u)) * (1 - li(0.7, 1, v)); im.data[(y * 64 + x) * 4 + 3] = 255 * a; }
  g.putImageData(im, 0, 0); const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: 0x07090c, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, max), O = new THREE.Object3D(); m.frustumCulled = false; m.count = 0; m.renderOrder = 2; scene.add(m); O.rotation.order = 'YXZ'; let n = 0;
  const poser = (o, x, z, d2) => { const q = o.mesh; if (!q || !q.visible || n >= max) return; const p = q.position; if ((p.x - x) ** 2 + (p.z - z) ** 2 > d2) return; const c = o.cfg || q.userData.cfg, L = c?.len || 4.4, l = c?.w || 1.8;
    O.position.set(p.x, p.y + 0.035, p.z); O.rotation.set(q.rotation.x, q.rotation.y, 0); O.scale.set(l * 1.34, 1, L * 1.14); O.updateMatrix(); m.setMatrixAt(n++, O.matrix); };
  return { objet: m, maj(joueur, listes, x, z, force = 1) { n = 0; if (joueur && !(joueur.air > 0.15)) poser(joueur, x, z, 1e9); for (const l of listes) if (l) for (const o of l) poser(o, x, z, 8100); m.count = n; mat.opacity = 0.72 * force; if (n) m.instanceMatrix.needsUpdate = true; } };
}
