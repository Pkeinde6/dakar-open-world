// Le heros a pied : un vrai corps articule. Mouvements captures (Microsoft Rocketbox, MIT), tenue d apres "CyberPunk Character" d Aleksei Presnyakov (CC BY 4.0).
//   const heros = await creerHeros({ THREE, scene, loader, ombres }) ; heros.maj(p, dt, capRegard) a chaque image ; heros.cacher()
//   p : { x, y, z, h, vit, mode, t, haut, ech } comme dans gens.js
//   heros.gestes(G) avant maj : { arme, vise, bas, site, recul, recharge, dir } ; bas : accroupi ; site : hauteur du regard ; recharge : 0..1 ou -1 ; dir : cap du deplacement
const TOMBE = 6, LEVE = 7, DUREE = { chute: 0.9, leve: 2.7 };
const PAS = [['cool', 1.04, 1.323], ['marche_vite', 1.49, 1.589], ['trot', 2.40, 1.842], ['course', 5.82, 3.491]]; // nom, vitesse naturelle, longueur du cycle
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), ecart = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export async function creerHeros({ THREE, scene, loader, ombres = true }) {
  const g = await loader.loadAsync('models/heros/heros.glb?v=2'), corps = g.scene, racine = new THREE.Group(); racine.name = 'heros'; racine.rotation.order = 'YXZ'; racine.visible = false; racine.add(corps); scene.add(racine);
  corps.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = ombres; o.receiveShadow = true; const m = o.material; if (m.map) m.map.anisotropy = 8; if (m.normalMap) m.normalScale.setScalar(m.name === 'visage' ? 0.8 : 1); m.envMapIntensity = 1.25; });
  // ombre douce sous les pieds
  const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), d = k.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, 'rgba(0,0,0,.62)'); d.addColorStop(0.5, 'rgba(0,0,0,.30)'); d.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = d; k.fillRect(0, 0, 64, 64);
  const tache = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); tache.renderOrder = 2; scene.add(tache); tache.visible = false;
  const mixer = new THREE.AnimationMixer(corps), A = {}, but = {}; for (const a of g.animations) { const x = mixer.clipAction(a); x.play(); x.setEffectiveWeight(0); x.poids = 0; A[a.name] = x; but[a.name] = 0; }
  const os = (n) => corps.getObjectByName(n) || corps.getObjectByName(n.replace(/ /g, '_')), tete = os('Bip01 Head'), cou = os('Bip01 Neck'), Q = new THREE.Quaternion(), P = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  let phase = 0, vs = 0, va = 0, h0 = null, tourne = 0, appui = 0, repos = 0, regard = 0, neuf = true;
  // ---- mains, jambes et arme
  const V3 = THREE.Vector3, v = [...Array(12)].map(() => new V3()), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), B = {}; for (const c of 'LR') for (const n of ['UpperArm', 'Forearm', 'Hand', 'Doigts', 'Doigts2', 'Thigh', 'Calf', 'Foot', 'Toe0']) B[c + n] = os(`Bip01 ${c} ${n}`);
  const bassin = os('Bip01 Pelvis'), dos = ['Spine', 'Spine1', 'Spine2'].map(n => os('Bip01 ' + n)), base = (F, N, sortie) => { v[10].copy(N).addScaledVector(F, -N.dot(F)).normalize(); v[11].crossVectors(v[10], F); return sortie.setFromRotationMatrix(m4.makeBasis(v[11], v[10], F)); };
  const main = {}; { let sk; corps.traverse(o => { if (o.isSkinnedMesh && o.skeleton.bones.includes(B.LHand)) sk ||= o; }); for (const [c, s] of [['L', 1], ['R', -1]]) { // reperes de la main au repos : doigts vers le bas, paume vers la cuisse
    const i = sk.skeleton.bones.indexOf(B[c + 'Hand']), r = new THREE.Quaternion(), p = new V3(), e = new V3(); m4.copy(sk.skeleton.boneInverses[i]).invert().decompose(p, r, e); const F = new V3(-0.02 * s, -0.15, 0.06).normalize(), N = new V3(-s, 0, 0), b = base(F, N, new THREE.Quaternion()); main[c] = { corr: b.clone().invert().multiply(r), axe: new V3().crossVectors(F, N).normalize().applyQuaternion(r.clone().invert()), d: B[c + 'Doigts']?.quaternion.clone(), d2: B[c + 'Doigts2']?.quaternion.clone() }; } }
  const monde = (o, r) => { o.parent.getWorldQuaternion(P); o.quaternion.copy(P.invert().multiply(r)); o.updateMatrixWorld(true); };
  const viser = (o, bout, cible) => { o.getWorldPosition(v[0]); bout.getWorldPosition(v[1]); v[1].sub(v[0]).normalize(); v[2].copy(cible).sub(v[0]).normalize(); q1.setFromUnitVectors(v[1], v[2]); o.getWorldQuaternion(q2); monde(o, q1.multiply(q2)); };
  function membre(a, b, c, cible, pole) { // deux os : la cible au bout, le coude ou le genou vers le pole
    const A0 = a.getWorldPosition(v[3]), B0 = b.getWorldPosition(v[4]), C0 = c.getWorldPosition(v[5]), l1 = A0.distanceTo(B0), l2 = B0.distanceTo(C0); v[6].copy(cible).sub(A0); const l = lim(v[6].length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.995); v[6].normalize(); const cs = lim((l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), -1, 1);
    v[7].copy(pole).addScaledVector(v[6], -pole.dot(v[6])).normalize(); v[8].copy(A0).addScaledVector(v[6], l1 * cs).addScaledVector(v[7], l1 * Math.sqrt(1 - cs * cs)); v[9].copy(A0).addScaledVector(v[6], l); const fin = v[9].clone(); viser(a, b, v[8].clone()); viser(b, c, fin); }
  const poserMain = (c, F, N) => { const b = base(F, N, new THREE.Quaternion()); monde(B[c + 'Hand'], b.multiply(main[c].corr)); }, fermer = (c, a) => { for (const [n, d, k] of [['Doigts', 'd', 1], ['Doigts2', 'd2', 1.15]]) { const o = B[c + n]; if (o) { o.quaternion.copy(main[c][d]); o.quaternion.premultiply(q1.setFromAxisAngle(n === 'Doigts' ? main[c].axe : v[0].copy(main[c].axe).applyQuaternion(q2.copy(main[c].d).invert()), a * k)); o.updateMatrixWorld(true); } } };
  let arme = null, chargeur = null, bout = null; const armeP = new V3(), armeQ = new THREE.Quaternion(), G = { arme: false, vise: 0, bas: 0, site: 0, recul: 0, recharge: -1, dir: null }, K = { arme: 0, vise: 0, bas: 0, hanche: 0, pas: 1 };
  loader.loadAsync('models/heros/fusil.glb?v=2').then(f => { arme = new THREE.Group(); arme.add(f.scene); arme.traverse(o => { if (o.isMesh) { o.castShadow = ombres; o.frustumCulled = false; if (o.material.name === 'lueur') o.material.emissiveIntensity = 1.4; } if (o.name === 'chargeur') chargeur = o; }); bout = new THREE.Object3D(); bout.position.set(0, 0.052, 0.60); arme.add(bout); arme.visible = false; scene.add(arme); }).catch(e => console.warn('fusil', e));
  const duree = (n) => A[n].getClip().duration;
  const pivoter = (o, axe, a) => { if (!o) return; o.parent.getWorldQuaternion(P); Q.setFromAxisAngle(axe, a); const I = P.clone().invert(); o.quaternion.premultiply(P).premultiply(Q).premultiply(I); o.updateMatrixWorld(true); };
  const gestes = (g) => Object.assign(G, g);
  function maj(p, dt, cap) {
    const lie = (n, b, f) => { K[n] += (b - K[n]) * (1 - Math.exp(-dt * f)); if (Math.abs(K[n] - b) < 0.002) K[n] = b; };
    if (neuf) { h0 = p.h; vs = p.vit; va = p.vit; tourne = appui = 0; }
    dt = Math.max(dt, 1e-4); const w = lim(ecart(h0, p.h) / dt, -8, 8); h0 = p.h; tourne += (w - tourne) * (1 - Math.exp(-dt * 8)); vs += (p.vit - vs) * (1 - Math.exp(-dt * 10)); const acc = lim((p.vit - va) / dt, -14, 9); va = p.vit; appui += (acc - appui) * (1 - Math.exp(-dt * 7));
    for (const n in but) but[n] = 0; const sol = p.mode >= TOMBE; let vif = 12;
    if (sol) { const n = p.mode === LEVE ? 'leve' : 'chute'; but[n] = 1; A[n].time = Math.min(p.t / DUREE[n], 1) * (duree(n) - 1e-3); vif = 22; }
    else {
      const v = Math.max(vs, Math.min(Math.abs(tourne) * 0.22, 0.9)), D = G.dir === null || p.mode >= TOMBE ? 0 : ecart(p.h, G.dir), ar = Math.abs(D) > 1.75; K.pas = ar ? -1 : 1; lie('hanche', vs > 0.2 ? (ar ? ecart(Math.PI, D) : D) : 0, 9); const marche = lim((v - 0.05) / 0.55, 0, 1); let i = 0; while (i < PAS.length - 2 && v > PAS[i + 1][1]) i++; const u = lim((v - PAS[i][1]) / (PAS[i + 1][1] - PAS[i][1]), 0, 1), e = u * u * (3 - 2 * u);
      but[PAS[i][0]] = marche * (1 - e); but[PAS[i + 1][0]] = marche * e; phase = (phase + 1 + K.pas * v * dt / ((PAS[i][2] * (1 - e) + PAS[i + 1][2] * e) * (p.ech || 1) * (1 - 0.18 * K.bas))) % 1;
      repos = marche > 0 ? 0 : repos + dt; const cyc = repos % 19; const r = lim(Math.min(cyc - 13, 18 - cyc) / 0.8, 0, 1); but.repos = (1 - marche) * (1 - r); but.regard = (1 - marche) * r; // de temps en temps il regarde autour de lui
      for (const q of PAS) A[q[0]].time = phase * (duree(q[0]) - 1e-3); A.repos.time = (A.repos.time + dt) % duree('repos'); A.regard.time = r > 0 ? lim(cyc - 13, 0, duree('regard') - 1e-3) : 0;
    }
    let S = 0; const f = neuf ? 1 : 1 - Math.exp(-dt * vif); for (const n in A) { const a = A[n]; a.poids += (but[n] - a.poids) * f; if (a.poids < 0.002) a.poids = 0; S += a.poids; } for (const n in A) A[n].setEffectiveWeight(A[n].poids / (S || 1)); mixer.update(0); neuf = false; lie('arme', G.arme && !sol ? 1 : 0, 10); lie('vise', G.arme && !sol ? G.vise : 0, 13); lie('bas', sol ? 0 : G.bas, 9);
    let y = p.y; if (p.mode === TOMBE && p.t < 0.58) y += (p.haut || 0) * 4 * (p.t / 0.58) * (1 - p.t / 0.58);
    racine.position.set(p.x, y, p.z); racine.scale.setScalar(p.ech || 1); racine.rotation.set(sol ? 0 : lim(appui * 0.012, -0.12, 0.10) + 0.10 * lim((vs - 4) / 3, 0, 1), p.h + K.hanche, sol ? 0 : lim(-tourne * vs * 0.016, -0.20, 0.20)); racine.visible = true; racine.updateMatrixWorld(true);
    if (!sol) postures(p, dt);
    const veut = sol || cap === undefined || but.regard > 0.5 || K.arme > 0.5 ? 0 : lim(ecart(p.h, cap), -0.95, 0.95) * (vs > 3 ? 0.35 : 0.8); regard += (veut - regard) * (1 - Math.exp(-dt * 5)); if (Math.abs(regard) > 0.01) { pivoter(cou, Y, regard * 0.4); pivoter(tete, Y, regard * 0.6); }
    tache.position.set(p.x, p.y + 0.03, p.z); tache.rotation.y = p.h; tache.visible = true;
  }
  const av = new V3(), ga = new V3(), ty = new V3(0, 1, 0), tir = new V3(), dr = new V3(), ha = new V3(), PG = new V3(), PQ = new THREE.Quaternion(), T = new V3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const reperer = (d, s) => { dr.crossVectors(ty, d).normalize(); ha.crossVectors(d, dr); return s.setFromRotationMatrix(m4.makeBasis(dr, ha, d)); }; // +x gauche, +y haut, +z canon
  function postures(p, dt) {
    const h = p.h, e = p.ech || 1; av.set(Math.sin(h), 0, Math.cos(h)); ga.set(Math.cos(h), 0, -Math.sin(h)); // devant lui, a sa gauche
    const arret = 1 - lim(vs / 0.5, 0, 1), appuye = Math.max(K.bas, K.vise * 0.35);
    if (appuye > 0.01) { // les pieds restent ou la marche les met, le bassin descend
      const pieds = {}; for (const c of 'LR') { const o = B[c + 'Foot'], s = c === 'L' ? 1 : -1, q = o.getWorldPosition(new V3()); q.addScaledVector(av, s * (0.20 * K.bas + 0.10 * K.vise * (1 - K.bas)) * arret).addScaledVector(ga, s * 0.05 * appuye * arret); if (s < 0) q.y += 0.07 * K.bas * arret; pieds[c] = { q, r: o.getWorldQuaternion(new THREE.Quaternion()) }; }
      bassin.getWorldPosition(T); T.y -= (0.36 * K.bas + 0.035 * K.vise * (1 - K.bas)) * e; T.addScaledVector(av, -0.06 * K.bas); bassin.parent.worldToLocal(T); bassin.position.copy(T); bassin.updateMatrixWorld(true);
      for (const c of 'LR') { const s = c === 'L' ? 1 : -1, d = pieds[c]; membre(B[c + 'Thigh'], B[c + 'Calf'], B[c + 'Foot'], d.q, PG.copy(av).addScaledVector(ga, s * 0.22)); if (s < 0 && arret > 0 && K.bas > 0) d.r.premultiply(q1.setFromAxisAngle(ga, 0.45 * K.bas * arret)); monde(B[c + 'Foot'], d.r); }
    }
    // le haut du corps reste face au regard quand les hanches suivent le pas ; en visee, epaule gauche devant
    const tourneDos = -K.hanche - 0.42 * K.vise - 0.12 * K.arme * (1 - K.vise), penche = 0.30 * K.bas * (1 - 0.4 * K.vise) + 0.07 * K.vise - G.site * 0.45 * K.vise; for (const o of dos) { if (Math.abs(tourneDos) > 0.004) pivoter(o, ty, tourneDos / 3); if (Math.abs(penche) > 0.004) pivoter(o, ga, penche / 3); }
    for (const c of 'LR') fermer(c, 0.30 + 0.25 * lim(vs / 5, 0, 1));
    if (K.arme < 0.01 || !arme) { if (arme) arme.visible = false; return; }
    if (cou) { pivoter(cou, ty, -tourneDos * 0.5); pivoter(tete, ty, -tourneDos * 0.5); if (K.vise > 0.01) { pivoter(tete, ga, -penche * 0.6 + 0.10 * K.vise); pivoter(tete, av, -0.16 * K.vise); } else if (K.bas > 0.01) pivoter(tete, ga, -penche * 0.7); }
    // arme : en travers du buste, ou a l epaule droite
    dos[2].getWorldPosition(T); const respire = Math.sin(performance.now() * 0.0016) * 0.004;
    PG.copy(T).addScaledVector(av, 0.27).addScaledVector(ga, -0.13).addScaledVector(ty, -0.17 + respire); tir.copy(av).multiplyScalar(0.62).addScaledVector(ga, 0.60).addScaledVector(ty, -0.42 + 0.10 * lim(vs / 6, 0, 1)).normalize(); reperer(tir, PQ);
    const cs = Math.cos(G.site); tir.copy(av).multiplyScalar(cs).addScaledVector(ty, Math.sin(G.site) + G.recul * 0.05).normalize(); reperer(tir, qb); const EP = v[0].copy(T).addScaledVector(ga, -0.125).addScaledVector(av, 0.06).addScaledVector(ty, 0.165 + respire).addScaledVector(tir, 0.275 - 0.035 * G.recul);
    PG.lerp(EP, K.vise); PQ.slerp(qb, K.vise);
    const R = G.recharge, cl = R < 0 ? 0 : Math.min(1, R / 0.15, (1 - R) / 0.15); if (cl > 0) { PQ.multiply(qa.setFromAxisAngle(v[1].set(0, 0, 1), 0.55 * cl)); PQ.multiply(qa.setFromAxisAngle(v[1].set(1, 0, 0), -0.22 * cl)); PG.addScaledVector(ty, -0.03 * cl); }
    arme.position.copy(PG); arme.quaternion.copy(PQ); arme.visible = K.arme > 0.35; arme.updateMatrixWorld(true);
    const pt = (x, y, z) => new V3(x, y, z).applyQuaternion(PQ).add(PG), di = (x, y, z) => new V3(x, y, z).applyQuaternion(PQ).normalize();
    // rechargement : la main gauche va au chargeur, a la ceinture, revient, puis reprend l avant
    const avant = pt(0.050, -0.020, 0.235), charge = pt(0.045, -0.10, 0.125), cein = bassin.getWorldPosition(new V3()).addScaledVector(ga, 0.20).addScaledVector(av, 0.10).addScaledVector(ty, 0.06), g = avant.clone(); let boite = 1, dep = 0;
    if (R >= 0) { const seg = (a, b) => { const u = lim((R - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }; g.lerp(charge, seg(0.05, 0.22)); g.lerp(cein, seg(0.27, 0.45)); g.lerp(charge, seg(0.52, 0.72)); g.lerp(avant, seg(0.80, 0.97)); dep = seg(0.27, 0.45) * (1 - seg(0.52, 0.72)); boite = R > 0.44 && R < 0.52 ? 0 : 1; }
    if (chargeur) { chargeur.visible = !!boite; chargeur.position.copy(dep > 0 ? v[1].copy(g).sub(charge).applyQuaternion(qa.copy(PQ).invert()) : v[1].set(0, 0, 0)); }
    const k = K.arme, dn = pt(-0.030, -0.030, -0.085); // poignet droit derriere la poignee
    for (const [c, cible, F, N, pole, s] of [['R', dn, di(0.18, -0.30, 0.93), di(1, 0.05, -0.15), PG.clone().copy(ty).multiplyScalar(-1).addScaledVector(ga, -0.75).addScaledVector(av, -0.2), -1], ['L', g, di(-0.62, 0.20, 0.72), di(-0.15, 0.95, 0.1), new V3().copy(ty).multiplyScalar(-1).addScaledVector(ga, 0.45), 1]]) {
      if (k < 1) { B[c + 'Hand'].getWorldPosition(v[1]); cible.lerp(v[1], 1 - k); } membre(B[c + 'UpperArm'], B[c + 'Forearm'], B[c + 'Hand'], cible, pole); if (k > 0.5) { poserMain(c, F, N); fermer(c, s < 0 ? 1.15 : R >= 0 && dep > 0 ? 0.9 : 1.0); } }
  }
  const canon = (s) => bout && arme.visible ? bout.getWorldPosition(s) : null;
  function cacher() { racine.visible = tache.visible = false; if (arme) arme.visible = false; neuf = true; K.arme = K.vise = K.bas = 0; }
  return { maj, cacher, gestes, canon, K, G, racine, A, get phase() { return phase; } };
}
