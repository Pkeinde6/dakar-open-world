// Le nom de la voiture en vraies lettres 3D, posees sur le sol du garage derriere elle.
//   const m = creerMotVolume({ THREE, scene }) ; m.ecrire('Ferrari') ; m.placer(gauche, droite, haut, z) en metres ; m.monter(0..1)
import { LETTRES, CAP, ESPACE } from './lettres.js?v=1';

const formes = new Map(), PROF = 0.34;
function forme(THREE, c) {
  let f = formes.get(c); if (f) return f; const [, d] = LETTRES[c], S = new THREE.ShapePath();
  for (const [, op, a] of d.matchAll(/([MLQZ])([-\d,]*)/g)) { const n = a.split(',').map(v => v / CAP); if (op === 'M') S.moveTo(n[0], n[1]); else if (op === 'L') S.lineTo(n[0], n[1]); else if (op === 'Q') S.quadraticCurveTo(n[0], n[1], n[2], n[3]); }
  f = S.toShapes(false); if (f.some(s => !s.holes.length) && f.length > 1 && aire(THREE, f) < 0) f = S.toShapes(true); formes.set(c, f); return f;
}
const aire = (THREE, f) => f.reduce((s, q) => s + THREE.ShapeUtils.area(q.getPoints(4)), 0);

export function creerMotVolume({ THREE, scene }) {
  const G = new THREE.Group(), face = new THREE.MeshPhysicalMaterial({ color: 0xd42c10, roughness: 0.34, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0xe8391a, emissiveIntensity: 0.34 }), flanc = new THREE.MeshPhysicalMaterial({ color: 0x6d1206, roughness: 0.42, metalness: 0.25, clearcoat: 0.6, emissive: 0x3a0802, emissiveIntensity: 0.5 });
  G.visible = false; scene.add(G); let vu = null, larg = 1, sy = 1, monte = 1;
  const vider = () => { for (const m of G.children) m.geometry.dispose(); G.clear(); };
  function ecrire(t) {
    t = String(t).toLocaleUpperCase('fr'); if (t === vu) return; vu = t; vider(); let x = 0;
    for (const c of t) { const L = LETTRES[c]; if (!L) { x += ESPACE / CAP; continue; }
      const g = new THREE.ExtrudeGeometry(forme(THREE, c), { depth: PROF - 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.007, bevelOffset: -0.007, bevelSegments: 2, curveSegments: 5 }), m = new THREE.Mesh(g, [face, flanc]); m.position.x = x; G.add(m); x += L[0] / CAP; }
    larg = x || 1; G.visible = !!G.children.length;
  }
  const appliquer = () => { G.scale.y = Math.max(0.001, sy * monte); };
  return { ecrire, G, get mot() { return vu; }, monter(v) { monte = v; appliquer(); },
    placer(g, d, h, z) { G.position.set(g, 0, z - PROF); G.scale.x = (d - g) / larg; G.scale.z = 1; sy = h; appliquer(); },
    liberer() { vider(); face.dispose(); flanc.dispose(); scene.remove(G); } };
}
