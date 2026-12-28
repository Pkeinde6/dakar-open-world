// Voitures de course faites dans Blender (roues separees, peinture cuite). Le modele dessine par le code reste si le fichier manque.
const FICHIERS = { r_proto: 'v_proto', r_pick: 'v_pickup', r_pick2: 'v_4x4', r_camion: 'v_camion' };
export async function chargerVoituresBlender({ THREE, loader, MODELS, CAR_CFG }) {
  await Promise.all(Object.entries(FICHIERS).map(async ([id, f]) => { try {
    const g = await loader.loadAsync(`models/${f}.glb?v=1`), out = new THREE.Group(), box = new THREE.Box3(), roues = []; g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => { if (!o.isMesh) return; const n = /^roue_(\d)/.exec(o.name) || /^roue_(\d)/.exec(o.parent?.name || ''), m = o.material; const nm = m.name.split('.')[0]; if (nm === 'verre') { m.transparent = true; m.depthWrite = false; } if (nm === 'peinture') { m.roughness = 0.34; m.metalness = 0.05; } const q = new THREE.Mesh(o.geometry, m); q.userData.body = nm === 'peinture'; q.castShadow = nm !== 'verre'; q.receiveShadow = true; o.geometry.userData.partage = true; box.expandByObject(o);
      if (n) { const s = /^roue_/.test(o.name) ? o : o.parent, r = new THREE.Group(); r.position.setFromMatrixPosition(s.matrixWorld); r.rotation.order = 'YXZ'; r.userData.roue = { r: s.userData.r || 0.45, av: !!s.userData.av }; r.add(q); roues.push(r); } else out.add(q); });
    for (const r of roues) out.add(r); const t = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()); for (const e of out.children) { e.position.x -= c.x; e.position.z -= c.z; e.position.y -= box.min.y; }
    out.userData.size = t; out.userData.roulante = roues.length === 4; MODELS[id] = out; Object.assign(CAR_CFG[id], { len: +t.z.toFixed(2), w: +t.x.toFixed(2) }); } catch (e) { console.warn('voiture Blender', id, e); } }));
}
