// Arbres de Dakar : neem, flamboyant, palmier eventail (Corniche) et cocotier.
// Tronc ramifie + feuillage en cartes decoupees, normales gonflees autour de la couronne pour une lumiere douce.
// Vent en trois etages (tronc, branche, feuille) et souffle des voitures qui passent. Deux appels de dessin par espece.

export function creerArbres({ THREE, mergeGeometries, renderer, qualite = 0 }) {
  let graine = 7; const R = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }, entre = (a, b) => a + R() * (b - a);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), HAUT = V(0, 1, 0);
  const U = { temps: { value: 0 }, souffle: { value: new THREE.Vector4(0, 0, 0, 0) } }; // souffle : x, z, force, rayon

  // ---- textures decoupees (alpha) ----
  const toile = (w, h, dessin) => { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const feuille = (g, x, y, a, L, l, coul) => { g.save(); g.translate(x, y); g.rotate(a); const d = g.createLinearGradient(0, -l, 0, l); d.addColorStop(0, coul[0]); d.addColorStop(0.5, coul[1]); d.addColorStop(1, coul[0]); g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.45, -l, L, 0); g.quadraticCurveTo(L * 0.45, l, 0, 0); g.fill(); g.restore(); };
  // fond de la meme teinte que les feuilles, alpha presque nul : pas de lisere clair au loin
  const fond = (g, w, h, c) => { g.fillStyle = c; g.globalAlpha = 0.012; g.fillRect(0, 0, w, h); g.globalAlpha = 1; };
  const rameaux = (teintes, bois) => toile(512, 512, (g, w, h) => {
    fond(g, w, h, teintes[0][0]);
    for (let b = 0; b < 15; b++) {
      const a0 = b / 15 * Math.PI * 2 + entre(-0.2, 0.2), L = entre(120, 215); let x = w / 2, y = h / 2, a = a0;
      for (let s = 0; s < 11; s++) {
        const nx = x + Math.cos(a) * L / 11, ny = y + Math.sin(a) * L / 11; g.strokeStyle = bois; g.lineWidth = 3.2 - s * 0.22; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        for (const c of [-1, 1]) feuille(g, nx, ny, a + c * entre(0.55, 1.15), entre(26, 44), entre(6, 10), teintes[(R() * teintes.length) | 0]);
        x = nx; y = ny; a += entre(-0.16, 0.16);
      }
      feuille(g, x, y, a, 42, 9, teintes[0]);
    }
  });
  const palme = (teintes) => toile(128, 512, (g, w, h) => { // tige le long de v, folioles de chaque cote
    fond(g, w, h, teintes[0][0]);
    for (let i = 0; i < 46; i++) { const t = i / 46, y = h - 14 - t * (h - 34), L = (w / 2) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)), 0.6); for (const c of [-1, 1]) { const b = entre(0.5, 0.78); feuille(g, w / 2, y + entre(-2, 2), c > 0 ? -b : Math.PI + b, L * entre(0.98, 1.2), 4.1, teintes[(R() * teintes.length) | 0]); } }
    g.strokeStyle = teintes[0][1]; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 8); g.stroke();
  });
  const eventail = (teintes) => toile(256, 256, (g, w, h) => { fond(g, w, h, teintes[0][0]); for (let i = 0; i < 23; i++) { const a = -Math.PI / 2 + (i / 22 - 0.5) * 4.1 + entre(-0.02, 0.02), L = entre(120, 150) * (1 - 0.16 * Math.abs(i / 11 - 1)), t = teintes[(R() * teintes.length) | 0]; // coeur plisse, puis doigts separes et fourchus
      g.fillStyle = t[1]; g.beginPath(); g.moveTo(w / 2, h * 0.6); for (const c of [-1, 1]) g.lineTo(w / 2 + Math.cos(a + c * 0.093) * L * 0.5, h * 0.6 + Math.sin(a + c * 0.093) * L * 0.5); g.fill(); g.strokeStyle = t[0]; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h * 0.6); g.lineTo(w / 2 + Math.cos(a) * L * 0.5, h * 0.6 + Math.sin(a) * L * 0.5); g.stroke();
      const x = w / 2 + Math.cos(a) * L * 0.36, y = h * 0.6 + Math.sin(a) * L * 0.36; for (const c of [-1, 1]) feuille(g, x, y, a + c * 0.045, L * 0.64, 5.4, t); } });
  const VERTS = [['#33521f', '#54762e'], ['#3d5f26', '#668a38'], ['#2b471d', '#48692a'], ['#4c6b2a', '#7d9a42']];
  const FLAMMES = [['#3d5f26', '#668a38'], ['#c4260c', '#f24a16'], ['#46692a', '#6f9440'], ['#d83210', '#ff6420']];
  const PALMES = [['#40602b', '#6f8f43'], ['#4c6b30', '#83a04e'], ['#385427', '#5f7f3a']];

  // ---- geometrie ---- attribut aV : (poids de branche, poids de feuille, phase)
  const paquet = () => ({ pos: [], nor: [], uv: [], col: [], av: [], idx: [] });
  const geo = (p) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(p.av, 3)); g.setIndex(p.idx); return g; };
  // tube effile le long d'une ligne de points
  function tube(p, pts, r0, r1, n, teinte, poids = () => 0, phase = 0) {
    const base = p.pos.length / 3, m = pts.length; let long = 0;
    for (let i = 0; i < m; i++) {
      const d = (i < m - 1 ? pts[i + 1].clone().sub(pts[i]) : pts[i].clone().sub(pts[i - 1])).normalize(), a = Math.abs(d.y) > 0.95 ? V(1, 0, 0) : HAUT, u = a.clone().cross(d).normalize(), w = d.clone().cross(u), k = i / (m - 1), r = r0 + (r1 - r0) * k; if (i) long += pts[i].distanceTo(pts[i - 1]);
      for (let j = 0; j <= n; j++) { const t = j / n * Math.PI * 2, v = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t)); p.pos.push(pts[i].x + v.x * r, pts[i].y + v.y * r, pts[i].z + v.z * r); p.nor.push(v.x, v.y, v.z); p.uv.push(j / n * 2, long * 0.5); const c = teinte(pts[i].y, k); p.col.push(c, c, c); p.av.push(poids(k), 0, phase); }
    }
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = base + i * (n + 1) + j, b = a + n + 1; p.idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // carte de feuillage : quad oriente au hasard, normale tiree vers l'exterieur de la couronne
  function carte(p, c, centre, rayon, taille, phase, poids) {
    const n = V(entre(-1, 1), entre(-0.35, 1), entre(-1, 1)).normalize(), u = n.clone().cross(Math.abs(n.y) > 0.9 ? V(1, 0, 0) : HAUT).normalize(), w = u.clone().cross(n), a = entre(0, 6.28), ca = Math.cos(a), sa = Math.sin(a), b = p.pos.length / 3;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = (i * ca - j * sa) * taille, y = (i * sa + j * ca) * taille, q = c.clone().addScaledVector(u, x).addScaledVector(w, y), o = q.clone().sub(centre).divide(rayon), l = o.length();
      p.pos.push(q.x, q.y, q.z); o.y += 0.25; o.normalize(); p.nor.push(o.x, o.y, o.z); p.uv.push((i + 1) / 2, (j + 1) / 2);
      const s = Math.min(1.12, 0.34 + 0.52 * Math.min(1, l * l) + 0.3 * Math.max(0, (q.y - centre.y) / rayon.y)); p.col.push(s, s, s); p.av.push(poids, 1, phase); // coeur et dessous de la couronne a l'ombre
    }
    p.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  function feuillu({ H, etale, plat, cartes, taille, tronc }) {
    const bois = paquet(), fl = paquet(), branches = [], n = 6, fourche = V(entre(-0.2, 0.2), H * 0.42, entre(-0.2, 0.2)), ec = (y) => 0.75 + 0.25 * Math.min(1, y / 3);
    tube(bois, [V(0, -0.2, 0), V(0.05, 0.35, 0), V(entre(-0.1, 0.1), H * 0.22, entre(-0.1, 0.1)), fourche], tronc * 1.35, tronc * 0.72, 7, ec);
    const centre = V(0, H * 0.72, 0), rayon = V(etale, H * 0.3 * plat, etale);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + entre(-0.35, 0.35), k = entre(0.5, 0.78), bout = V(Math.cos(a) * etale * k, centre.y + entre(-0.1, 0.45) * rayon.y, Math.sin(a) * etale * k), mil = fourche.clone().lerp(bout, 0.5); mil.y += 0.35; const ph = R(); branches.push([bout, ph]); tube(bois, [fourche, mil, bout], tronc * 0.5, 0.05, 5, () => 0.8, (t) => t * 0.6, ph); }
    branches.push([V(0, centre.y + rayon.y * 0.55, 0), R()]);
    for (let i = 0; i < cartes; i++) { const [b, ph] = branches[i % branches.length], q = b.clone().add(V(entre(-1, 1), entre(-0.75, 0.75), entre(-1, 1)).multiply(V(etale * 0.46, rayon.y * 0.75, etale * 0.46))); const o = q.clone().sub(centre).divide(rayon); if (o.length() > 1) q.copy(centre).add(o.normalize().multiply(rayon)); carte(fl, q, centre, rayon, taille * entre(0.8, 1.2), ph, 0.6 + 0.4 * o.length()); }
    return { bois: geo(bois), feuilles: geo(fl) };
  }
  function palmier({ H, courbe, palmes, longueur, largeur, eventails, seches }) {
    const bois = paquet(), fl = paquet(), pts = []; for (let i = 0; i <= 7; i++) { const t = i / 7; pts.push(V(courbe * t * t, H * t - 0.15, 0)); }
    tube(bois, pts, eventails ? 0.27 : 0.23, eventails ? 0.21 : 0.13, 8, (y) => 0.86 + 0.16 * Math.sin(y * 13)); const tete = pts[7];
    const N = palmes + seches;
    for (let i = 0; i < N; i++) {
      const sec = i >= palmes, a = i * 2.39996 + entre(-0.15, 0.15), k = sec ? 1 : i / palmes, lever = sec ? entre(-1.35, -1.05) : 1.15 - k * 1.5, ph = R(), d = V(Math.cos(a), 0, Math.sin(a)), cote = V(-d.z, 0, d.x), S = 6, L = longueur * (sec ? 0.6 : eventails ? entre(0.42, 1.12) : entre(0.86, 1.1)), teinte = sec ? 0.62 : 0.72 + 0.4 * (1 - k); let q = tete.clone(), ang = lever; const b = fl.pos.length / 3;
      if (eventails) { // petiole puis eventail plisse
        const bout = q.clone().addScaledVector(d, Math.cos(lever) * L * 0.55).add(V(0, Math.sin(lever) * L * 0.55, 0)); tube(bois, [q, bout], 0.03, 0.02, 3, () => 0.7, (t) => t, ph);
        const f = d.clone().multiplyScalar(Math.cos(lever - 0.45)).add(V(0, Math.sin(lever - 0.45), 0)), nn = cote.clone().cross(f).normalize(); if (nn.y < 0) nn.negate();
        for (const [x, y] of [[-1, 0.8], [0, 0.8], [1, 0.8], [-1, -1.2], [0, -1.2], [1, -1.2]]) { const w = largeur, r = bout.clone().addScaledVector(cote, x * w).addScaledVector(f, -y * w * 0.9 + 0.3).addScaledVector(nn, -Math.abs(x) * w * 0.32); fl.pos.push(r.x, r.y, r.z); const o = r.clone().sub(tete); o.y += 0.6; o.normalize(); fl.nor.push(o.x, o.y, o.z); fl.uv.push((x + 1) / 2, y > 0 ? 0 : 1); if (sec) fl.col.push(1.15, 0.72, 0.5); else fl.col.push(teinte, teinte, teinte); fl.av.push(sec ? 0.4 : 1, y > 0 ? 0.3 : 1, ph); }
        fl.idx.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); continue;
      }
      for (let s = 0; s <= S; s++) { // palme retombante, pliee en V
        const t = s / S, dir = d.clone().multiplyScalar(Math.cos(ang)).add(V(0, Math.sin(ang), 0)), nn = cote.clone().cross(dir); if (nn.y < 0) nn.negate(); const w = largeur * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t + 0.15)));
        for (const c of [-1, 0, 1]) { const r = q.clone().addScaledVector(cote, c * w).addScaledVector(nn, -Math.abs(c) * w * 0.5); fl.pos.push(r.x, r.y, r.z); const o = nn.clone().addScaledVector(cote, c * 0.5).normalize(); fl.nor.push(o.x, o.y, o.z); fl.uv.push((c + 1) / 2, t); if (sec) fl.col.push(1.1, 0.7, 0.48); else fl.col.push(teinte, teinte, teinte); fl.av.push(t * (sec ? 0.4 : 1.2), Math.abs(c) * t, ph); }
        q = q.clone().addScaledVector(dir, L / S); ang -= (sec ? 0.05 : 0.2 + t * 0.12);
      }
      for (let s = 0; s < S; s++) for (const c of [0, 1]) { const a0 = b + s * 3 + c; fl.idx.push(a0, a0 + 1, a0 + 3, a0 + 1, a0 + 4, a0 + 3); }
    }
    return { bois: geo(bois), feuilles: geo(fl) };
  }

  // ---- materiaux ----
  const chute = (y0, ht) => `float hA = clamp((position.y - ${y0.toFixed(2)}) / ${ht.toFixed(2)}, 0., 1.5);`;
  function vent(mat, H, souple) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uVent = U.temps; sh.uniforms.uSouffle = U.souffle;
      sh.vertexShader = 'uniform float uVent; uniform vec4 uSouffle; attribute vec3 aV;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 iP = vec3(0.); mat3 iR = mat3(1.);
          #ifdef USE_INSTANCING
            iP = instanceMatrix[3].xyz; iR = mat3(instanceMatrix);
          #endif
          ${chute(0, H)}
          float ph = dot(iP.xz, vec2(.071, .043)), raf = .55 + .45 * sin(uVent * .43 - dot(iP.xz, vec2(.021, .013))) * sin(uVent * .17 + ph); // rafales qui traversent la rue
          vec2 dv = vec2(.86, .5) * hA * hA * ${souple.toFixed(2)} * raf * (.55 + .45 * sin(uVent * 1.15 + ph * 6.));
          vec2 loin = iP.xz - uSouffle.xy; float ds = length(loin); // une voiture rapide couche le feuillage au passage
          dv += loin / max(ds, .5) * hA * uSouffle.z * smoothstep(uSouffle.w, 1.5, ds) * (.7 + .3 * sin(uVent * 17. + ph));
          float bp = aV.z * 6.283 + ph; vec3 d = vec3(dv.x, 0., dv.y);
          d += aV.x * raf * vec3(.11 * sin(uVent * 1.9 + bp), .13 * sin(uVent * 2.3 + bp * 1.7), .11 * cos(uVent * 1.6 + bp));
          d += aV.y * (.35 + raf) * .035 * vec3(sin(uVent * 7.3 + position.y * 3. + bp * 3.), sin(uVent * 8.9 + position.x * 4.), cos(uVent * 6.7 + position.z * 3.));
          transformed += (d * iR) / max(dot(iR[0], iR[0]), .01);
        }`);
    };
    mat.customProgramCacheKey = () => `arbre${H}|${souple}`; return mat;
  }
  const ecorce = toile(128, 256, (g, w, h) => { g.fillStyle = '#8a7660'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '45,34,24' : '190,170,145'},${entre(0.05, 0.22)})`; g.fillRect(R() * w, R() * h, entre(1, 3), entre(8, 40)); } }); ecorce.wrapS = ecorce.wrapT = THREE.RepeatWrapping;
  const stipe = toile(64, 128, (g, w, h) => { g.fillStyle = '#93836d'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 9) { g.fillStyle = 'rgba(48,38,28,.5)'; g.fillRect(0, y, w, 2.5); g.fillStyle = 'rgba(225,210,185,.25)'; g.fillRect(0, y + 3, w, 2); } }); stipe.wrapS = stipe.wrapT = THREE.RepeatWrapping;
  const matBois = (map, H, s) => vent(new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95 }), H, s);
  const matFeuille = (map, H, s) => { const m = vent(new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.72, side: THREE.DoubleSide, alphaTest: 0.38, envMapIntensity: 0.7 }), H, s); m.alphaToCoverage = qualite === 0; m.forceSinglePass = true; return m; };

  const especes = {};
  const espece = (nom, g, texB, texF, H, s, ombre) => { g.feuilles.computeBoundingSphere(); g.bois.computeBoundingSphere(); especes[nom] = { ...g, matBois: matBois(texB, H, s), matFeuilles: matFeuille(texF, H, s), H, ombre }; };
  const vert = rameaux(VERTS, '#4a3a28');
  espece('neem', feuillu({ H: 7.4, etale: 3.5, plat: 1.05, cartes: 84, taille: 0.98, tronc: 0.24 }), ecorce, vert, 7.4, 0.16, 3.6);
  espece('neem2', feuillu({ H: 6, etale: 2.7, plat: 1.25, cartes: 62, taille: 0.9, tronc: 0.19 }), ecorce, vert, 6, 0.18, 2.8);
  espece('flamboyant', feuillu({ H: 6.2, etale: 4.4, plat: 0.62, cartes: 84, taille: 0.98, tronc: 0.26 }), ecorce, rameaux(FLAMMES, '#5a4632'), 6.2, 0.14, 4.4);
  espece('baobab', feuillu({ H: 9.5, etale: 5.6, plat: 0.75, cartes: 96, taille: 0.86, tronc: 1.15 }), ecorce, vert, 9.5, 0.03, 5.2);
  espece('buisson', feuillu({ H: 1.5, etale: 0.95, plat: 1.5, cartes: 26, taille: 0.55, tronc: 0.05 }), ecorce, vert, 1.5, 0.12, 1);
  espece('cocotier', palmier({ H: 9.2, courbe: 1.5, palmes: 22, longueur: 4, largeur: 0.74, seches: 4 }), stipe, palme(PALMES), 9.2, 0.42, 3.2);
  espece('palmier', palmier({ H: 7.4, courbe: 0.15, palmes: 32, longueur: 2.5, largeur: 0.98, eventails: true, seches: 11 }), stipe, eventail(PALMES), 7.2, 0.2, 2);

  // plantes basses des jardins : une seule piece, sans tronc
  function touffe({ L, H, P, cartes, taille, boite }) { const fl = paquet(), centre = V(0, H * 0.42, 0), rayon = V(L / 2, H * 0.62, P / 2);
    for (let i = 0; i < cartes; i++) { const q = V(entre(-1, 1), entre(-1, 1), entre(-1, 1)); if (boite) { const k = (R() * 3) | 0; if (k < 2 || R() < 0.75) q.setComponent([1, 2, 0][k], (R() < 0.5 && k ? -1 : 1) * 0.86); } else q.normalize().multiplyScalar(entre(0.45, 0.9)); q.multiply(V(L / 2 - taille * 0.45, H / 2 - taille * 0.35, P / 2 - taille * 0.35)); q.y = Math.max(taille * 0.3, q.y + H / 2); carte(fl, q, centre, rayon, taille * entre(0.8, 1.15), R(), 0.3); } fl.col = fl.col.map(c => 0.55 + c * 0.75); return { bois: null, feuilles: geo(fl) }; }
  for (const [n, d, H, k, o] of [['manguier', 'neem', 7.4, 0.08, 4.2], ['ficus', 'neem2', 6.4, 0.09, 3.2], ['nebeday', 'neem2', 6.2, 0.26, 2.2], ['papayer', 'cocotier', 4.4, 0.14, 1.2], ['cailcedrat', 'neem', 11, 0.1, 4.8], ['badamier', 'neem2', 7.2, 0.14, 3.4], ['filao', 'neem', 11, 0.3, 2.4]]) espece(n, { bois: especes[d].bois.clone(), feuilles: especes[d].feuilles.clone() }, ecorce, vert, H, k, o); // dessin provisoire, remplace par charger()
  const petite = (nom, g, tex, H, s) => { g.feuilles.computeBoundingSphere(); g.feuilles.userData.partage = true; especes[nom] = { ...g, matFeuilles: matFeuille(tex, H, s), H, ombre: 1 }; };
  const V1 = ['#33521f', '#54762e'], V2 = ['#3d5f26', '#668a38'];
  petite('haie', touffe({ L: 1.75, H: 0.85, P: 0.75, cartes: 40, taille: 0.3, boite: true }), vert, 1.4, 0.03);
  petite('massif', touffe({ L: 1.7, H: 0.42, P: 1.1, cartes: 22, taille: 0.27 }), rameaux([V1, ['#c81f1f', '#f2553a'], ['#e8a413', '#ffd23f'], V2, ['#e9e4dc', '#ffffff'], ['#c2185b', '#f06292']], '#4a3a28'), 1, 0.06);
  petite('bougain', touffe({ L: 2, H: 1.7, P: 1.9, cartes: 44, taille: 0.4 }), rameaux([V1, ['#a3126b', '#e0309a'], ['#b5177a', '#ee4fb0'], V2, ['#8e0f5c', '#d1248c']], '#4a3a28'), 1.7, 0.12);
  petite('bougain2', touffe({ L: 1.9, H: 1.5, P: 1.8, cartes: 40, taille: 0.4 }), rameaux([V1, ['#d8480c', '#ff8a2b'], V2, ['#e06a10', '#ffab45'], ['#c43a10', '#f5702a']], '#4a3a28'), 1.6, 0.12);
  petite('laurier', touffe({ L: 1.7, H: 2, P: 1.7, cartes: 40, taille: 0.42 }), rameaux([V1, ['#e58aa6', '#ffc4d4'], V2, V1, ['#f3ece6', '#ffffff']], '#4a3a28'), 2, 0.14);

  // ombre douce au pied (les ombres portees sont coupees au niveau Bas)
  const ombreTex = toile(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(18,16,20,.62)'); r.addColorStop(0.55, 'rgba(18,16,20,.4)'); r.addColorStop(1, 'rgba(18,16,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${entre(0.1, 0.4)})`; g.beginPath(); g.arc(R() * 128, R() * 128, entre(2, 6), 0, 7); g.fill(); } });
  const ombreMat = new THREE.MeshBasicMaterial({ map: ombreTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true }), ombreGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  for (const e of Object.values(especes)) for (const g of [e.bois, e.feuilles]) if (g) g.userData.partage = true; ombreGeo.userData.partage = true;

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(0, 0, 0), S = V(1, 1, 1);
  // liste : [x, z, y?]. Le tronc et la couronne partagent la meme matrice.
  for (const [n, d, H, s] of [['poftan', 'laurier', 2, 0.1], ['pot_bougain', 'bougain', 1.4, 0.1], ['pot_orange', 'bougain2', 1.3, 0.1], ['pot_laurier', 'laurier', 1.6, 0.1], ['pot_fleurs', 'massif', 0.7, 0.06], ['pot_vert', 'laurier', 1.6, 0.1]]) { const e = especes[d]; especes[n] = { feuilles: e.feuilles.clone(), matFeuilles: matFeuille(e.matFeuilles.map, H, s), H, ombre: 0.6 }; } // plantes en pot et poftan
  // de loin : tronc simplifie (sommets regroupes par cases), petites plantes cachees. Tri refait tous les 12 m parcourus.
  const LOTS = [], PRES = 55, PETIT = 130, legers = new WeakMap(); let trix = 1e9, triz = 1e9;
  function leger(g, c = 0.42) { if (legers.has(g)) return legers.get(g); const p = g.attributes.position, m = new Map(), rep = new Uint32Array(p.count), ix = [], q = new THREE.BufferGeometry();
    for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) / c) + '|' + Math.round(p.getY(i) / (c * 2.4)) + '|' + Math.round(p.getZ(i) / c); if (!m.has(k)) m.set(k, i); rep[i] = m.get(k); }
    const vus = new Set(), t = g.index; for (let i = 0; i < t.count; i += 3) { const a = rep[t.getX(i)], b = rep[t.getX(i + 1)], d = rep[t.getX(i + 2)]; if (a === b || b === d || a === d) continue; const k = [a, b, d].sort((u, v) => u - v).join(); if (vus.has(k)) continue; vus.add(k); ix.push(a, b, d); }
    for (const [n, a] of Object.entries(g.attributes)) q.setAttribute(n, a); q.setIndex(ix.length > 30 ? ix : g.index); q.userData.partage = true; q.boundingSphere = g.boundingSphere; legers.set(g, q); return q; }
  function trier(L, x, z) { const { n, mat, cou, b, bl, f, o, petit } = L, R = petit ? PETIT : PRES, B = f.instanceMatrix.array, C = f.instanceColor.array; let i = 0, j = 0;
    for (let k = 0; k < n; k++) { const a = k * 16, d = Math.hypot(mat[a + 12] - x, mat[a + 14] - z) < R, S = mat.subarray(a, a + 16); if (petit) { if (!d) continue; B.set(S, i * 16); C.set(cou.subarray(k * 3, k * 3 + 3), i * 3); if (b) b.instanceMatrix.array.set(S, i * 16); i++; } else if (d) b.instanceMatrix.array.set(S, i++ * 16); else bl.instanceMatrix.array.set(S, j++ * 16); }
    if (petit) { f.count = i; f.visible = i > 0; f.instanceMatrix.needsUpdate = f.instanceColor.needsUpdate = true; if (o) o.visible = i > 0; } if (b) { b.count = i; b.visible = i > 0; b.instanceMatrix.needsUpdate = true; } if (bl) { bl.count = j; bl.visible = j > 0; bl.instanceMatrix.needsUpdate = true; } }
  function planter(groupe, nom, liste, { ombre = true, solDir = null } = {}) {
    if (!liste.length) return; const e = especes[nom], n = liste.length, b = e.bois && new THREE.InstancedMesh(e.bois, e.matBois, n), f = new THREE.InstancedMesh(e.feuilles, e.matFeuilles, n), o = ombre && qualite === 0 ? new THREE.InstancedMesh(ombreGeo, ombreMat, n) : null, c = new THREE.Color();
    liste.forEach(([x, z, y = 0, cap], i) => { const s = cap !== undefined ? 0.95 + Math.random() * 0.1 : 0.82 + Math.random() * 0.42; if (cap !== undefined) E.set(0, cap, 0); else E.set((Math.random() - 0.5) * 0.07, Math.random() * 6.28, (Math.random() - 0.5) * 0.07); M.compose(P.set(x, y, z), Q.setFromEuler(E), S.set(s, s * (0.94 + Math.random() * 0.14), s)); if (b) b.setMatrixAt(i, M); f.setMatrixAt(i, M); f.setColorAt(i, c.setHSL(0.13 + Math.random() * 0.05, 0.18, 0.84 + Math.random() * 0.14));
      if (o) { const r = e.ombre * s * 1.15, d = solDir ? Math.min(1.1, 0.35 / Math.max(0.25, solDir.y)) * e.H * 0.45 : 0; M.compose(P.set(x - (solDir ? solDir.x * d : 0), y + 0.29, z - (solDir ? solDir.z * d : 0)), Q.identity(), S.set(r, 1, r)); o.setMatrixAt(i, M); } });
    if (b) b.castShadow = true; f.castShadow = !!b; f.receiveShadow = false; for (const m of [b, f]) if (m) { m.computeBoundingSphere(); m.boundingSphere.radius += 2; groupe.add(m); } { const petit = e.H <= 2.6; if (petit || b) { let bl = null; if (!petit) { bl = new THREE.InstancedMesh(leger(e.bois), e.matBois, n); bl.boundingSphere = b.boundingSphere; groupe.add(bl); } const L = { n, mat: f.instanceMatrix.array.slice(), cou: f.instanceColor.array.slice(), b, bl, f, o, petit, groupe, vu: false }; LOTS.push(L); trier(L, trix, triz); } } if (o) { o.computeBoundingSphere(); o.renderOrder = 2; groupe.add(o); }
  }
  // arbres modelises dans Blender : meme vent, memes noms ; sans le fichier, les anciens restent
  async function charger(loader, url, base = 'textures/') {
    try { const tl = new THREE.TextureLoader(), lire = async (n, rep) => { const t = await tl.loadAsync(base + n); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
      const [g, F, E1, S1] = await Promise.all([loader.loadAsync(url), lire('feuilles.webp?v=4'), lire('ecorce.webp?v=1', 1), lire('stipe.webp?v=1', 1)]);
      g.scene.traverse(o => { if (!o.isMesh) return; const m = /^(.+)_(bois|feuilles)$/.exec(o.name), e = m && especes[m[1]]; if (!e) return; const q = o.geometry; q.setAttribute('color', q.attributes._teinte); q.setAttribute('aV', q.attributes._av); q.deleteAttribute('_teinte'); q.deleteAttribute('_av'); q.userData.partage = true; q.computeBoundingSphere();
        const M = m[2] === 'bois' ? (e.matBois ||= matBois(E1, e.H, 0.1)) : e.matFeuilles; e[m[2]] = q; M.map = m[2] === 'feuilles' ? F : /cocotier|palmier/.test(m[1]) ? S1 : E1; if (m[2] === 'bois') { M.bumpMap = M.map; M.bumpScale = 3; } M.needsUpdate = true; }); // relief de l'ecorce
    } catch (e) { console.warn('arbres Blender absents', e); } }
  return { planter, charger, especes, feuillages: Object.values(especes).map(e => e.matFeuilles),
    maj(temps, x, z, vitesse) { if (Math.hypot(x - trix, z - triz) > 12) { trix = x; triz = z; for (let i = LOTS.length; i--;) { const L = LOTS[i]; if (L.groupe.parent) L.vu = true; else if (L.vu) { LOTS.splice(i, 1); continue; } const c = L.f.boundingSphere, d = Math.hypot(c.center.x - x, c.center.z - z) - c.radius, loin = d > (L.petit ? PETIT : PRES) + 15; if (loin && L.loin) continue; L.loin = loin; trier(L, x, z); } } U.temps.value = temps; U.souffle.value.set(x, z, Math.min(1.1, Math.max(0, vitesse - 14) * 0.022), 11); } };
}
