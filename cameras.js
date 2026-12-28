// Cameras de conduite, reglees comme dans les jeux de course : proches, basses, champ modere.
// Distance mesuree derriere le pare-chocs ; la camera est tenue par un ressort (elle traine quand on accelere,
// rattrape quand on freine) et regarde dans le virage, au lieu d'etre soudee a la voiture.
export const VUES = ['Poursuite', 'Poursuite large', 'Capot', 'Pare-chocs'];
const R = [{ d: 3.35, h: 1.62, vise: 0.92, loin: 15, fov: 47, plus: 9 }, { d: 5.4, h: 2.35, vise: 1.0, loin: 18, fov: 46, plus: 9 }];
export function creerCameras({ THREE, camera, surfaceY }) {
  const lim = (v, a, b) => Math.min(b, Math.max(a, v)), ecart = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const e = { cap: 0, recul: 0, vr: 0, roulis: 0, vf: 0, acc: 0, y: 0, pente: 0, regard: 0, nit: 0, choc: 0, on: false, x: 1e9, z: 1e9, vue: -1, h: 0 }, cible = new THREE.Vector3(); let haut = 0, gros = 0;
  function maj(dt, { joueur: p, vf, vue, nitro, secousse }) {
    if (e.mesh !== p.mesh) { e.mesh = p.mesh; p.mesh.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(p.mesh); haut = lim((p.mesh.userData.size?.y ?? b.max.y - p.mesh.position.y) - 1.35, 0, 2.1); gros = haut > 0.75 ? 1 : 0; } // fourgon, car rapide : plus haut, plus loin
    const len = p.cfg.len, sp = Math.abs(vf), y = p.y || 0, fx = Math.sin(p.h), fz = Math.cos(p.h), ex = Math.exp;
    if (Math.hypot(p.x - e.x, p.z - e.z) > 25 || e.vue !== vue) { e.cap = p.h; e.recul = e.vr = e.roulis = e.acc = e.regard = 0; e.y = y; e.vf = vf; e.h = p.h; e.sec = true; }
    e.x = p.x; e.z = p.z; e.vue = vue; dt = Math.max(dt, 1e-3);
    e.acc += (lim((vf - e.vf) / dt, -28, 18) - e.acc) * (1 - ex(-dt * 6)); e.vf = vf;
    const lacet = ecart(e.h, p.h) / dt; e.h = p.h; e.regard += (lim(lacet * 0.2, -0.24, 0.24) - e.regard) * (1 - ex(-dt * 3.5));
    // nitro : la voiture s'arrache, la camera reste sur place, le champ s'ouvre d'un coup puis se pose
    if (nitro && !e.on) e.choc = 1; e.on = !!nitro; e.nit += ((nitro ? 1 : 0) - e.nit) * (1 - ex(-dt * (nitro ? 7 : 2.6))); e.choc = Math.max(0, e.choc - dt * 1.9);
    // pente devant la voiture : la camera plonge avec la route au lieu de fixer l'horizon
    const pt = lim((surfaceY(p.x + fx * 7, p.z + fz * 7, y) - y) / 7, -0.14, 0.14); e.pente += (pt - e.pente) * (1 - ex(-dt * 5));
    e.y += (y - e.y) * (1 - ex(-dt * 14));
    let fov;
    if (vue >= 2) { // capot, pare-chocs : fixees a la caisse
      const av = gros ? len * 0.5 + 0.12 : vue === 2 ? len * 0.12 : len * 0.52, ht = vue === 2 ? (gros ? 1.15 + haut * 0.5 : 1.28 + haut * 0.8) : gros ? 0.85 : 0.62;
      camera.position.set(p.x + fx * av, y + ht + e.pente * av, p.z + fz * av); const c = p.h + e.regard * 0.5;
      cible.set(p.x + Math.sin(c) * (av + 20), y + ht - (vue === 2 ? 0.95 : 0.15) + e.pente * (av + 20), p.z + Math.cos(c) * (av + 20)); fov = 54 + Math.min(9, sp * 0.14) + e.nit * 12 + e.choc * e.choc * 6;
    } else {
      const r = R[vue];
      // derive : la camera suit a moitie la trajectoire, on voit le flanc de la voiture quand elle glisse
      const v = Math.hypot(p.vx || 0, p.vz || 0), glisse = v > 7 && vf > 0 ? lim(ecart(p.h, Math.atan2(p.vx, p.vz)), -0.6, 0.6) : 0, but = p.h + glisse * 0.55;
      e.cap += ecart(e.cap, but) * (1 - ex(-dt * (5.2 + Math.min(4, sp * 0.06))));
      const vise = Math.min(0.75, sp * 0.011) + e.nit * 0.35 + e.choc * e.choc * 1.7 + lim(e.acc * 0.035, -0.55, 0.45), k = 52, f = 11.5; // ressort presque critique
      e.vr += ((vise - e.recul) * k - e.vr * f) * dt; e.recul = lim(e.recul + e.vr * dt, -0.8, 2.3);
      const d = len / 2 + r.d + haut * (gros ? 2.3 : 1.5) + e.recul, cx = Math.sin(e.cap), cz = Math.cos(e.cap), // nitro : la camera recule et monte, la route reste visible par-dessus la voiture
        px = p.x - cx * d, pz = p.z - cz * d;
      const ht = r.h + haut * (gros ? 1.75 : 0.85) + e.nit * 0.42, sol = surfaceY(px, pz, e.y); camera.position.set(px, Math.max(e.y - e.pente * d * 0.8 + ht, sol + 0.7), pz);
      const c = p.h + e.regard; cible.set(p.x + Math.sin(c) * r.loin, e.y + r.vise + haut * (gros ? 0.35 : 0.6) + e.pente * r.loin, p.z + Math.cos(c) * r.loin); fov = r.fov + Math.min(r.plus, sp * 0.13) + e.nit * 13 + e.choc * e.choc * 9;
    }
    if (secousse > 0) { camera.position.x += (Math.random() - 0.5) * secousse * 0.5; camera.position.y += (Math.random() - 0.5) * secousse * 0.4; }
    camera.fov = e.sec ? fov : camera.fov + (fov - camera.fov) * (1 - ex(-dt * (3 + 6 * e.nit))); e.sec = false; camera.updateProjectionMatrix(); camera.lookAt(cible);
    e.roulis += (lim(-lacet * sp * 0.0011, -0.045, 0.045) - e.roulis) * (1 - ex(-dt * 4)); camera.rotateZ(e.roulis);
  }
  return { maj, etat: e };
}
