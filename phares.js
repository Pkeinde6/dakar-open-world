// Lumières des voitures en course : feux de jour, feux arrière, stop, recul, halos et nappes au sol.
//   const phares = creerPhares({ THREE, scene, qualite, renderer });  une fois, après le chargement des modèles
//   phares.equiper(mesh, idModele);                             une fois par voiture (facultatif : maj() le fait au besoin)
//   phares.maj(liste, camera, nuit, sombre);                    à chaque image ; liste = [{ mesh, frein, nitro, recul }], nuit de 0 à 1,
//                                                               sombre de 0 à 1 : tunnel ou passage couvert (les phares s'allument en 0,3 s)
// Un seul appel de dessin pour toutes les voitures, tampons fixes, aucune allocation par image.
// Voiture : origine au sol, avant vers +z, taille dans userData.size (comme normalize() de game.js).

// Optiques relevées à l'œil sur les modèles : [x, y, demi-largeur, demi-hauteur] en mètres, côté droit ; le z est cherché sur la tôle.
// Un modèle absent de la table est analysé (noms de matières, rouge de la texture, puis boîte englobante).
export const OPTIQUES = {
  ferrari: { ar: [0.67, 0.87, 0.06, 0.06] }, etron: { av: [0.66, 0.64, 0.17, 0.025], ar: [0.58, 0.82, 0.17, 0.03] }, audis4: { av: [0.6, 0.61, 0.09, 0.05], ar: [0.63, 0.72, 0.1, 0.08] },
  civic: { av: [0.55, 0.6, 0.18, 0.045], ar: [0.57, 0.76, 0.19, 0.06] }, corolla: { av: [0.5, 0.7, 0.15, 0.045] }, mercedes: { av: [0.52, 0.72, 0.09, 0.07], ar: [0.48, 0.73, 0.12, 0.04] },
  r_fauve: { av: [0.585, 0.71, 0.18, 0.08], ar: [0.54, 0.76, 0.23, 0.05] }, r_rat: { av: [0.71, 0.955, 0.13, 0.04], ar: [0.74, 0.98, 0.045, 0.12] }, r_belier: { av: [0.92, 1.3, 0.17, 0.055], ar: [0.98, 1.24, 0.15, 0.05] },
  r_proto: { av: [0.53, 0.935, 0.14, 0.025], ar: [0.52, 1.04, 0.1, 0.03] }, r_proto2: { av: [0.53, 0.935, 0.14, 0.025], ar: [0.52, 1.04, 0.1, 0.03] }, r_pick: { av: [0.71, 0.955, 0.13, 0.04], ar: [0.74, 0.98, 0.045, 0.12] }, r_pick2: { av: [0.71, 0.955, 0.13, 0.04], ar: [0.74, 0.98, 0.045, 0.12] }, r_camion: { av: [0.92, 1.3, 0.17, 0.055], ar: [0.98, 1.24, 0.15, 0.05] }, r_camion2: { av: [0.92, 1.3, 0.17, 0.055], ar: [0.98, 1.24, 0.15, 0.05] },
  carrapide: { av: [0.55, 0.77, 0.14, 0.11], ar: [0.67, 0.9, 0.06, 0.1] }, police: { av: [0.53, 0.65, 0.17, 0.05], ar: [0.59, 0.61, 0.2, 0.04] }, clando: { av: [0.56, 0.78, 0.1, 0.05], ar: [0.66, 0.88, 0.05, 0.14] },
  taxisn: { av: [0.52, 0.8, 0.12, 0.03], ar: [0.46, 0.69, 0.1, 0.05] }, ndiaga: { av: [0.51, 0.96, 0.08, 0.08] }, carrapide2: { av: [0.65, 0.9, 0.1, 0.1] }, busddd: { av: [0.84, 1.0, 0.14, 0.1], ar: [0.92, 0.9, 0.08, 0.1] },
};

// ---------------- Trouver les optiques ----------------
const pixels = new WeakMap();
// couleur d'une texture en un point (128 x 128, lue une seule fois) ; renvoie null si l'image n'est pas lisible
export function lireTexture(map) {
  const im = map && map.image; if (!im || !im.width) return null; if (pixels.has(im)) return pixels.get(im); let r = null;
  try { const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data;
    r = (u, v, o) => { const x = Math.min(N - 1, (u - Math.floor(u)) * N | 0), y = Math.min(N - 1, (v - Math.floor(v)) * N | 0), i = (y * N + x) * 4; o[0] = d[i] / 255; o[1] = d[i + 1] / 255; o[2] = d[i + 2] / 255; return o; }; } catch (e) { r = null; }
  pixels.set(im, r); return r;
}
const NOM_AV = /head_?light|phare|projector|yellow_?light|lamp|glass_light|lights?1?$|_light\b|emiss|lights_and/i, NOM_AR = /tail|rear|red_?light|brake|stop|feu|glass_red|lamp|glass_light|lights?1?$|_light\b|emiss|lights_and/i, PAS = /^int|interior|leather|gauge|inner/i;
export function trouverOptiques(THREE, mesh, id = mesh.userData.model) {
  if (mesh.userData.optiques) return mesh.userData.optiques;
  const T = mesh.userData.size || new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3()), W = T.x / 2, H = T.y, L = T.z / 2, corps = [];
  for (const m of mesh.children) if (m.isMesh && m.geometry.index && !m.userData.deRoue && m.geometry.attributes.uv) corps.push(m);
  // surface la plus avancée (s = 1) ou la plus reculée (s = -1) autour d'un point de face
  const surface = (x, y, s, r) => { let z = -9; for (const m of corps) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(Math.abs(p.getX(i)) - x) < r && Math.abs(p.getY(i) - y) < r && p.getZ(i) * s > z) z = p.getZ(i) * s; } return z > L * 0.5 ? z : z > -9 && r < 0.5 ? surface(x, y, s, r * 1.7) : L; };
  const table = OPTIQUES[id];
  const chercher = (s, nom, rouge) => {
    const t = table && (s > 0 ? table.av : table.ar); if (t) { const Z = []; for (const m of corps) if (nom.test(m.material.name || '') && !PAS.test(m.material.name)) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) * s > L * 0.6 && Math.abs(Math.abs(p.getX(i)) - t[0]) < t[2] + 0.04 && Math.abs(p.getY(i) - t[1]) < t[3] + 0.05) Z.push(p.getZ(i) * s); } Z.sort((a, b) => a - b);
      return { x: t[0], y: t[1], l: t[2], h: t[3], z: (Z.length > 5 ? Z[Z.length * 0.4 | 0] : surface(t[0] + t[2] * 0.7, t[1], s, 0.07) - 0.03) * s }; }
    const X = [], Y = [], Z = []; const c = [0, 0, 0];
    const dans = (x, y, z) => z * s > L * 0.7 && x > W * 0.3 && y > H * 0.22 && y < H * 0.68;
    for (const m of corps) { if (!nom.test(m.material.name || '') || PAS.test(m.material.name)) continue; const p = m.geometry.attributes.position, ix = m.geometry.index;
      for (let k = 0; k < ix.count; k++) { const i = ix.getX(k), x = Math.abs(p.getX(i)), y = p.getY(i); if (dans(x, y, p.getZ(i))) { X.push(x); Y.push(y); Z.push(p.getZ(i) * s); } } }
    if (X.length < 12 && rouge) for (const m of corps) { const lit = lireTexture(m.material.map), k0 = m.material.color; if (!lit && !(k0 && k0.r > 0.25 && k0.g < 0.08 && k0.b < 0.08)) continue; const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv, ix = m.geometry.index;
      for (let k = 0; k < ix.count; k += 3) { const a = ix.getX(k), b = ix.getX(k + 1), d = ix.getX(k + 2), x = (Math.abs(p.getX(a)) + Math.abs(p.getX(b)) + Math.abs(p.getX(d))) / 3, y = (p.getY(a) + p.getY(b) + p.getY(d)) / 3; if (!dans(x, y, (p.getZ(a) + p.getZ(b) + p.getZ(d)) / 3)) continue;
        if (lit) { lit((uv.getX(a) + uv.getX(b) + uv.getX(d)) / 3, (uv.getY(a) + uv.getY(b) + uv.getY(d)) / 3, c); if (c[0] < 0.35 || c[1] > c[0] * 0.45 || c[2] > c[0] * 0.5) continue; } X.push(x); Y.push(y); } }
    if (X.length >= 6) { X.sort((a, b) => a - b); Y.sort((a, b) => a - b); const q = (A, f) => A[Math.min(A.length - 1, A.length * f | 0)], x0 = q(X, 0.1), x1 = q(X, 0.9), y0 = q(Y, 0.1), y1 = q(Y, 0.9), x = (x0 + x1) / 2, y = (y0 + y1) / 2; return { x, y, l: Math.min(0.24, Math.max(0.07, (x1 - x0) / 2)), h: Math.min(0.12, Math.max(0.03, (y1 - y0) / 2)), z: (Z.length ? (Z.sort((a, b) => a - b), q(Z, 0.4)) : surface(x, y, s, 0.12)) * s }; }
    const x = W * 0.7, y = Math.min(H * 0.42, 0.85); return { x, y, l: 0.12, h: 0.05, z: surface(x, y, s, 0.12) * s };
  };
  const av = chercher(1, NOM_AV, false), ar = chercher(-1, NOM_AR, true), y3 = Math.min(H * 0.9, 1.9);
  return mesh.userData.optiques = { av, ar, haut: { y: y3, z: -surface(0.05, y3, -1, 0.14) }, W, H, L };
}

// ---------------- Dessin ----------------
const MAX_V = 24, PAR = 8; // voitures suivies, éléments par voiture
export function creerPhares({ THREE, scene, qualite = 0, renderer = null }) {
  const N = MAX_V * PAR, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = {}; for (const [n, k] of [['aP', 3], ['aN', 3], ['aC', 3], ['aT', 4]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); A[n] = a; }
  const { aP, aN, aC, aT } = A, U = { uPix: { value: 0.001 }, uBrume: { value: 0 }, uT: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    // aT : demi-largeur, demi-hauteur, genre (0 optique, 1 faisceau au sol, 2 tache au sol), rayon du halo ou longueur
    vertexShader: `uniform float uPix, uBrume, uT; attribute vec3 aP, aN, aC; attribute vec4 aT; varying vec3 vC; varying vec4 vF; varying vec2 vQ;
      void main() {
        vec3 cam = cameraPosition - modelMatrix[3].xyz, V = cam - aP; float D = length(V); V /= D; vC = aC; vF = aT; vec4 mv;
        if (aT.z < .5) {
          float f = dot(aN, V), px = D * uPix, voile = smoothstep(-.02, .4, f);
          vec2 e = vec2(aT.x * mix(.25, 1., clamp(f, 0., 1.)), aT.y); vF.xy = max(e, vec2(px * 1.1)); vF.w = aT.w + D * .006;
          float R = max(vF.x, vF.y) + vF.w; vQ = position.xy * R; // l'optique, son halo, et rien de plus : peu de pixels
          vC *= voile * (1. + 1.4 * pow(clamp(f, 0., 1.), 30.)) * (1. + .12 * sin(uT * 23. + aP.x * 3.) * smoothstep(25., 90., D)) * min(1., e.x / vF.x + .35);
          mv = modelViewMatrix * vec4(aP + V * min(.12, D * .02), 1.); mv.xy += vQ;
          gl_Position = projectionMatrix * mv;
        } else {
          vec3 d = normalize(cross(vec3(0., 1., 0.), aN)); vQ = position.xy; float t = aT.z < 1.5 ? position.y * .5 + .5 : position.y;
          vec3 p = aP + aN * t * aT.w + d * position.x * aT.x; mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
          vec4 h = projectionMatrix * modelViewMatrix * vec4(mix(p, cam, clamp(.12 / max(cam.y - p.y, .24), 0., .4)), 1.); gl_Position.z = h.z / max(h.w, .01) * gl_Position.w; // devant le goudron, sans clignoter
        }
        float b = -mv.z * uBrume; vC *= exp(-b * b * .55);
      }`,
    fragmentShader: `varying vec3 vC; varying vec4 vF; varying vec2 vQ;
      void main() { vec3 c;
        if (vF.z < .5) {
          float r = min(vF.x, vF.y) * .8; vec2 q = abs(vQ) - vF.xy + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r, a = max(fwidth(d), .004);
          float coeur = 1. - smoothstep(-a, a, d), h = clamp(1. - max(d, 0.) / vF.w, 0., 1.); float k = max(vC.r, max(vC.g, vC.b));
          c = mix(vC, vec3(k), .55 * coeur * smoothstep(.0, -r, d)) * coeur + vC * (h * h * h * h * .24 + pow(h, 12.) * .5) * (1. - coeur);
        } else if (vF.z < 1.5) { // faisceau de croisement : deux lobes qui s'ouvrent, coupure douce au loin
          float y = vQ.y * .5 + .5, l = mix(.2, .8, y), x = vQ.x; vec2 s = vec2(x - .22 * (1. - y * .6), x + .22 * (1. - y * .6)) / l;
          float k = exp(-s.x * s.x * 3.2) + exp(-s.y * s.y * 3.2); k *= smoothstep(0., .09, y) * pow(1. - y, 1.35) * smoothstep(1., .72, abs(x)); c = vC * k;
        } else { float r = clamp(1. - length(vQ), 0., 1.); c = vC * r * r; }
        if (max(c.r, max(c.g, c.b)) < .002) discard; gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const lum = new THREE.Mesh(g, mat); lum.frustumCulled = false; lum.renderOrder = 5; lum.name = 'phares'; scene.add(lum);
  const S = new WeakMap(), taille = new THREE.Vector2(); let tunnel = 0, n = 0, t0 = performance.now(), ox = 0, oy = 0, oz = 0;
  const etat = (m) => { let e = S.get(m); if (!e) { S.set(m, e = { o: trouverOptiques(THREE, m), frein: 0, recul: 0, nitro: 0, allume: 1 }); m.traverse(k => { if (k.isPoints && k.userData.isBar) k.visible = false; }); } return e; };
  // m : matrice monde ; (x, y, z) local ; s : sens du regard (+1 avant) ; couleur, puis genre
  let caisse = null; function poser(m, x, y, z, s, r, v, b, l, h, genre, w) {
    if (n >= N) return; if (genre === 0 && caisse) { const cr = Math.cos(caisse.r), sr = Math.sin(caisse.r), ct = Math.cos(caisse.t), st = Math.sin(caisse.t), X = x * cr - y * sr, Y = x * sr + y * cr; x = X; y = Y * ct - z * st + caisse.y; z = Y * st + z * ct; }
    const i = n * 3, j = n * 4, P = aP.array, D = aN.array, C = aC.array, F = aT.array;
    P[i] = m[0] * x + m[4] * y + m[8] * z + m[12] - ox; P[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13] - oy; P[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14] - oz;
    D[i] = m[8] * s; D[i + 1] = m[9] * s; D[i + 2] = m[10] * s; C[i] = r; C[i + 1] = v; C[i + 2] = b; F[j] = l; F[j + 1] = h; F[j + 2] = genre; F[j + 3] = w; n++;
  }
  function maj(liste, camera, nuit = 0, sombre = 0) {
    const t = performance.now(), dt = Math.min(0.1, (t - t0) / 1000); t0 = t; n = 0; tunnel += (Math.min(1, Math.max(0, sombre)) - tunnel) * Math.min(1, dt * 6); nuit = Math.max(+nuit, tunnel * 0.9); U.uT.value = t / 1000 % 1000;
    const E = camera.matrixWorld.elements; ox = E[12]; oy = E[13]; oz = E[14]; lum.position.set(ox, oy, oz); lum.updateMatrixWorld();
    if (renderer) renderer.getDrawingBufferSize(taille); else taille.y = 720; U.uPix.value = 2 / (taille.y * camera.projectionMatrix.elements[5]);
    U.uBrume.value = scene.fog && scene.fog.density || 0;
    for (let q = 0; q < liste.length; q++) {
      const v = liste[q], c = v.mesh; if (!c || !c.visible) continue; caisse = c.userData.caisse || null; const e = etat(c), o = e.o, m = c.matrixWorld.elements, dx = m[12] - ox, dz = m[14] - oz; if (dx * dx + dz * dz > 250000) continue;
      const k = Math.min(1, dt * 28), l = v.allume ?? 1; e.frein += ((v.frein ? 1 : 0) - e.frein) * k; e.recul += ((v.recul ? 1 : 0) - e.recul) * k; e.nitro += ((v.nitro ? 1 : 0) - e.nitro) * Math.min(1, dt * 9);
      const a = o.av, r = o.ar, F = e.frein, jour = 1 - nuit, av = (1.15 + nuit * 1.5) * l, ar = (0.42 + nuit * 0.45 + F * 2.6) * l, hAv = (0.16 + nuit * 0.5) * (v.halo ?? 1), hAr = 0.1 + nuit * 0.22 + F * (0.2 + nuit * 0.12), fin = Math.min(r.h, 0.03 + r.h * F);
      if (l > 0) for (let s = -1; s < 2; s += 2) {
        poser(m, s * a.x, a.y, a.z + 0.02, 1, av, av * 0.95, av * 0.84, a.l, Math.min(a.h, 0.028 + 0.03 * nuit), 0, hAv);
        poser(m, s * r.x, r.y, r.z - 0.02, -1, ar, ar * 0.035, ar * 0.02, r.l, fin, 0, hAr);
      }
      if (F > 0.03) poser(m, 0, o.haut.y, o.haut.z - 0.02, -1, F * 2, F * 0.07, F * 0.04, 0.16, 0.012, 0, 0.12);
      if (e.recul > 0.03) for (let s = -1; s < 2; s += 2) poser(m, s * (r.x - r.l * 0.5), r.y - r.h * 0.9, r.z - 0.03, -1, e.recul * 1.3, e.recul * 1.25, e.recul * 1.1, 0.05, 0.03, 0, 0.12);
      if (nuit > 0.03 && l > 0) { const f = nuit * l * (v.nappe ?? 1); if (f > 0) poser(m, 0, 0.05, o.L * 0.96, 1, 0.25 * f, 0.215 * f, 0.155 * f, 3.4, 0, 1, qualite > 0 ? 26 : 22); }
      const rs = (nuit * 0.05 + F * (0.04 + nuit * 0.2)) * l * (1 - e.nitro * 0.8), bl = e.nitro * (0.06 + nuit * 0.2); if (rs + bl > 0.015) poser(m, 0, 0.05, -o.L - 0.9, -1, rs + bl, rs * 0.06 + bl * 0.16, rs * 0.04 + bl * 0.8, o.W * 1.5, 0, 2, 1.9);
    }
    g.instanceCount = n; lum.visible = n > 0; if (!n) return;
    for (const a of [aP, aN, aC, aT]) a.needsUpdate = true;
  }
  return { equiper(m, id) { if (id) m.userData.model ??= id; etat(m); return m; }, maj, objet: lum, liberer() { scene.remove(lum); g.dispose(); mat.dispose(); } };
}
