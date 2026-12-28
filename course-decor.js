// Bord de piste du mode course : circuit urbain moderne. Murets de béton à bandes de couleur et ruban LED, panneaux,
// oriflammes, drapeaux du Sénégal, bornes lumineuses, portiques d'éclairage. Aucun personnage, aucune marque.
// creerDecor(ctx) -> { groupe, maj(dt, joueur, temps), liberer() }
// Le tracé est découpé en « sites ». Un site n'est posé que lorsque le joueur s'en approche (collisions et relief
// n'existent qu'autour de lui) ; les sites proches remplissent 6 InstancedMesh fixes, donc 6 appels de dessin au
// maximum (hors ombres) quelle que soit la longueur du circuit.

const MARGE = 1.25;                        // distance libre au bord de la chaussée (m)
const RESERVE = 18;                        // points de 4 m laissés vides avant et après les lignes de départ et d'arrivée
const RAYON = [230, 280, 320];             // distance de disparition (m) selon la qualité
const MAXI = { barriere: 150, panneau: 64, oriflamme: 48, drapeau: 30, borne: 80, portique: 5 }; // qualité 0
const ECHELLE = [1, 1.6, 2.3];
const VERT = 0x007d3e, JAUNE = 0xeab000, ROUGE = 0xc00d18, BLANC = 0xffffff, BETON = 0xaeb2b6, GRAPHITE = 0x262b33, FROID = 0xbfe4ff;
const COULEURS = [VERT, JAUNE, ROUGE];

import { TISSU } from './tissu.js?v=2';
export function creerDecor(ctx) {
  const { THREE, scene, canvasTex, piste, ligne, arrivee, circuit, surfaceY, collide, eau } = ctx;
  const { P, n, boucle, at } = piste, q = Math.max(0, Math.min(2, ctx.qualite | 0)), R = RAYON[q], PORTEE = R + 30;
  const groupe = new THREE.Group(); groupe.name = 'decor-course';

  // hasard reproductible : le même circuit a toujours le même décor
  let graine = 7; for (const c of String(circuit?.id)) graine = (graine * 31 + c.charCodeAt(0)) >>> 0;
  const hasard = () => { graine = (graine + 0x6d2b79f5) >>> 0; let t = graine; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const entre = (a, b) => a + hasard() * (b - a), choix = l => l[Math.floor(hasard() * l.length)];
  const ecart = (a, b) => { const d = b - a; return Math.atan2(Math.sin(d), Math.cos(d)); };
  const mod = i => ((i % n) + n) % n;

  // ---------------- Géométries ----------------
  // morceau : [géométrie, couleur, teinte (1 = couleur de l'instance), rôle du sommet dans le shader, lumière propre]
  function fusion(morceaux) {
    const pos = [], nor = [], col = [], uv = [], role = [], idx = [], c = new THREE.Color();
    for (const [g, hex, t = 0, p = 0, lum = 0] of morceaux) {
      const b = pos.length / 3, a = g.attributes; c.set(hex);
      for (let i = 0; i < a.position.count; i++) {
        pos.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); nor.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
        if (g.userData.texte) uv.push(a.uv.getX(i), a.uv.getY(i)); else uv.push(0.5, 2); // v = 2 : zone blanche de la texture
        col.push(c.r, c.g, c.b); role.push(p, t, lum);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); else for (let i = 0; i < a.position.count; i++) idx.push(b + i);
      g.dispose();
    }
    const r = new THREE.BufferGeometry(), f = (nom, l, k) => r.setAttribute(nom, new THREE.Float32BufferAttribute(l, k));
    f('position', pos, 3); f('normal', nor, 3); f('color', col, 3); f('uv', uv, 2); f('aRole', role, 3); r.setIndex(idx); return r;
  }
  const tube = (r1, r2, h, s, y, ouvert = true) => new THREE.CylinderGeometry(r1, r2, h, s, 1, ouvert).translate(0, y, 0);
  const boite = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const tri = l => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); g.computeVertexNormals(); return g; };
  function etoile(cx, cy, r, z) { // deux faces
    const e = [], pt = k => { const d = k % 2 ? r * 0.382 : r, a = Math.PI / 2 + k * Math.PI / 5; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; };
    for (const s of [-z, z]) for (let k = 0; k < 10; k++) { const [x1, y1] = pt(s > 0 ? k : k + 1), [x2, y2] = pt(s > 0 ? k + 1 : k); e.push(cx, cy, s, x1, y1, s, x2, y2, s); }
    return tri(e);
  }
  const quad = (a, b, c, d) => tri([...a, ...b, ...c, ...a, ...c, ...d]);

  const GEO = {
    barriere() { // muret de béton, 2,4 m, face à la piste côté +z ; rôle 1 : ruban LED
      const L = 1.19, F = [[0.3, 0], [0.3, 0.1], [0.13, 0.36], [0.09, 0.84], [-0.09, 0.84], [-0.13, 0.36], [-0.3, 0.1], [-0.3, 0]], l = [], z = (y, e) => 0.13 - (y - 0.36) / 12 + e;
      for (let i = 0; i < 7; i++) { const [z1, y1] = F[i], [z2, y2] = F[i + 1]; l.push([quad([-L, y1, z1], [L, y1, z1], [L, y2, z2], [-L, y2, z2]), i === 0 ? GRAPHITE : BETON]); }
      for (const s of [-1, 1]) { const t = []; for (let i = 1; i < 7; i++) { const a = F[0], b = F[i], c = F[i + 1]; for (const [Z, y] of s > 0 ? [a, c, b] : [a, b, c]) t.push(s * L, y, Z); } l.push([tri(t), BETON]); }
      const bande = (x1, x2, x3, x4, c, t) => l.push([quad([x1, 0.42, z(0.42, 0.012)], [x2, 0.42, z(0.42, 0.012)], [x3, 0.72, z(0.72, 0.012)], [x4, 0.72, z(0.72, 0.012)]), c, t, 0, 0.03]);
      bande(-L, 0.35, 0.55, -L, BLANC, 1); bande(0.35, 0.62, 0.82, 0.55, GRAPHITE, 0); bande(0.62, L, L, 0.82, 0xdfe2e4, 0);
      l.push([boite(2.4, 0.05, 0.05, 0, 0.81, 0.105), BLANC, 1, 1, 2.4]); return fusion(l);
    },
    panneau() { // panneau de 2,3 m sur deux montants fins, posé derrière un muret
      const f = new THREE.PlaneGeometry(2.3, 1).translate(0, 1.5, 0.035); f.userData.texte = 1; const l = [[f, 0xd8d8d8, 0, 0, 0.05], [boite(2.34, 1.04, 0.05, 0, 1.5, 0), GRAPHITE]];
      for (const s of [-1, 1]) l.push([boite(0.05, 1.05, 0.05, s * 0.95, 0.5, 0), GRAPHITE]); return fusion(l);
    },
    oriflamme() { // voile courbe de 3,9 m sur mât souple ; rôle 1 : toile
      const N = 12, x0 = y => 0.42 * Math.pow(Math.max(0, (y - 2.3) / 1.6), 2), larg = y => 0.78 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (y - 2.4) / 1.52), 2))), l = [];
      const voile = (y1, y2, c, t, nb) => { const T = []; for (let i = 0; i < nb; i++) { const a = y1 + (y2 - y1) * i / nb, b = y1 + (y2 - y1) * (i + 1) / nb, A = x0(a), B = x0(b), la = larg(a), lb = larg(b), M = 6; for (let j = 0; j < M; j++) { const u = j / M, v = (j + 1) / M, p = A + la * u, q = A + la * v, r = B + lb * v, s = B + lb * u; T.push(p, a, 0, q, a, 0, r, b, 0, p, a, 0, r, b, 0, s, b, 0); } } l.push([tri(T), c, t, 1, 0.05]); };
      voile(0.75, 1.15, GRAPHITE, 0, 1); voile(1.15, 1.32, BLANC, 0, 1); voile(1.32, 3.9, BLANC, 1, N);
      for (let i = 0; i < 4; i++) { const a = i ? 1.6 + i * 0.575 : 0, b = 1.6 + (i + 1) * 0.575, A = x0(a), B = x0(b); l.push([quad([A - 0.035, a, 0.01], [A + 0.005, a, 0.01], [B + 0.005, b, 0.01], [B - 0.035, b, 0.01]), 0xe9ecef]); }
      l.push([tube(0.2, 0.26, 0.1, 8, 0.05, false), GRAPHITE]); return fusion(l);
    },
    drapeau() { // Sénégal : bandes verticales verte, jaune, rouge, étoile verte au centre. rôle 1 : toile
      const l = [[tube(0.014, 0.022, 2.05, 6, 1.025), 0xeef0f2]];
      COULEURS.forEach((c, i) => l.push([new THREE.PlaneGeometry(0.36, 0.72, 7, 6).translate(0.19 + i * 0.36, 1.66, 0), c, 0, 1, 0.05]));
      l.push([etoile(0.55, 1.65, 0.17, 0.014), VERT, 0, 1, 0.05]); return fusion(l);
    },
    borne() { // borne lumineuse ; rôle 1 : anneau LED
      return fusion([[tube(0.075, 0.095, 0.78, 8, 0.39), GRAPHITE], [tube(0.078, 0.078, 0.12, 8, 0.84), BLANC, 1, 1, 2.6], [tube(0.02, 0.078, 0.05, 8, 0.925, false), GRAPHITE], [tube(0.09, 0.09, 0.05, 8, 0.5), BLANC]]);
    },
    portique() { // éclairage. aInst.y = largeur. rôle 2 : étiré sur la largeur ; ±3 : attaché au bord ; 10 + f : placé à la fraction f
      const l = [], GRIS = 0xdfe3e7;
      for (const s of [-1, 1]) {
        l.push([boite(0.26, 7.5, 0.34, 0, 3.75, 0), GRIS, 0, 3 * s], [boite(0.7, 0.35, 0.8, 0, 0.175, 0), GRAPHITE, 0, 3 * s]);
        for (const z of [-0.18, 0.18]) l.push([boite(0.07, 5.2, 0.03, 0, 3.6, z), FROID, 0, 3 * s, 2.2]);
      }
      for (const [y, z] of [[6.65, -0.22], [6.65, 0.22], [7.35, -0.22], [7.35, 0.22]]) l.push([boite(1, 0.08, 0.08, 0, y, z), GRIS, 0, 2]);
      const N = 12; for (let i = 0; i < N; i++) for (const z of [-0.22, 0.22]) { const a = i / N - 0.5, b = (i + 1) / N - 0.5, [y1, y2] = i % 2 ? [7.33, 6.67] : [6.67, 7.33], e = 0.0035, v = [[a - e, y1, z], [a + e, y1, z], [b + e, y2, z], [b - e, y2, z]]; l.push([quad(...v), GRIS, 0, 2], [quad(...v.reverse()), GRIS, 0, 2]); }
      for (const z of [-0.24, 0.24]) l.push([boite(0.98, 0.05, 0.04, 0, 6.58, z), FROID, 0, 2, 2.4]);
      COULEURS.forEach((c, i) => l.push([boite(1 / 9, 0.62, 0.56, (i - 1) / 9, 7, 0), c, 0, 2, 0.35]));
      l.push([etoile(0, 6.99, 0.25, 0.3), VERT, 0, 0, 0.35]);
      for (const f of [-0.42, -0.32, -0.22, 0.22, 0.32, 0.42]) { // projecteurs des deux côtés
        l.push([boite(0.52, 0.3, 0.3, 0, 7.6, 0), GRAPHITE, 0, 10 + f]);
        for (const z of [-0.156, 0.156]) l.push([new THREE.PlaneGeometry(0.44, 0.22).rotateY(z < 0 ? Math.PI : 0).translate(0, 7.6, z), 0xf4faff, 0, 10 + f, 3.5]);
      }
      return fusion(l);
    }
  };

  // ---------------- Matériaux ----------------
  const uT = { value: 0 }, uR = { value: R };
  const DEPLACE = {
    drapeau: 'float ph = aInst.x * 6.283; if (aRole.x > .5) { transformed = tissu(transformed - vec3(0., 1.66, 0.), 1.1, uT, ph) + vec3(0., 1.66, 0.); }',
    oriflamme: 'float ph = aInst.x * 6.283; if (aRole.x > .5) { float d0 = max(0., (transformed.y - 2.3) / 1.6); d0 *= .42 * d0; vec3 o = vec3(d0, 2.4, 0.); transformed = tissu(transformed - o, .85, uT, ph) + o; }',
    // défilement du ruban LED : position le long de la rangée, force (aInst.z)
    barriere: 'vLed = vec3(aRole.x, (aInst.x + position.x * aInst.y) / 9.6, aInst.z);',
    borne: 'vLed = vec3(aRole.x, aInst.x / 9.6, aInst.z);',
    portique: 'if (aRole.x > 5.) transformed.x += (aRole.x - 10.) * aInst.y; else if (abs(aRole.x) > 2.5) transformed.x += sign(aRole.x) * aInst.y * .5; else if (aRole.x > 1.5) transformed.x *= aInst.y;'
  };
  function materiau(genre, opt) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, side: THREE.FrontSide, ...opt }), led = genre === 'barriere' || genre === 'borne';
    m.onBeforeCompile = sh => {
      sh.uniforms.uT = uT; sh.uniforms.uR = uR; const v = led ? 'varying vec3 vLed;' : '';
      sh.vertexShader = `attribute vec3 aRole; attribute vec4 aInst; uniform float uT, uR; varying float vLum; ${v}\n${opt === DEUX ? TISSU : ''}` + sh.vertexShader
        .replace('#include <color_vertex>', 'vLum = aRole.z; vColor = color * mix(vec3(1.), instanceColor, aRole.y);')
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${genre === 'drapeau' ? 'if (aRole.x > .5) objectNormal = tissuN(position - vec3(0., 1.66, 0.), 1.1, uT, aInst.x * 6.283);' : genre === 'oriflamme' ? 'if (aRole.x > .5) { float d1 = max(0., (position.y - 2.3) / 1.6); objectNormal = tissuN(position - vec3(.42 * d1 * d1, 2.4, 0.), .85, uT, aInst.x * 6.283); }' : ''}`)
        .replace('#include <begin_vertex>', `vec3 transformed = position; float loin = distance(instanceMatrix[3].xyz, cameraPosition);
          ${DEPLACE[genre] || ''}
          transformed *= 1. - smoothstep(uR - 35., uR, loin);`)
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv.y = uv.y > 1.5 ? .985 : (uv.y + floor(aInst.x * 5.999)) * .109375;\n#endif');
      sh.fragmentShader = `varying float vLum; ${v} ${led ? 'uniform float uT;' : ''}\n` + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
        float lum = vLum; ${led ? `if (vLed.x > .5) { float f = fract(vLed.y - uT * 1.4); lum *= vLed.z > .5 ? .3 + smoothstep(.3, .9, f) * (1. - smoothstep(.92, 1., f)) : .45; }` : ''}
        totalEmissiveRadiance += diffuseColor.rgb * lum;`);
    };
    if (opt === DEUX) { const base = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { base(sh, r); // toile : a contre-jour le soleil traverse, la couleur s'allume et les plis restent plus sombres
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), so = directionalLights[0].direction, vu = normalize(vViewPosition); fn *= sign(dot(fn, vu) + 1e-4);
          float tr = max(dot(-fn, so), 0.) * (.5 + .9 * pow(max(dot(-vu, so), 0.), 2.)) * (1. - vLum); reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * diffuseColor.rgb * tr * 1.5 * RECIPROCAL_PI; }
        #endif`); }; }
    m.customProgramCacheKey = () => 'decor-course-' + genre; return m;
  }
  const texte = canvasTex(512, 2048, (g, w, h) => { // 6 panneaux de 224 px en bas (4 textes, virage a gauche, virage a droite), bande blanche en haut
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    [['ALLEZ !', '#00a35a', '#ffffff', '#008a4b'], ['DAKAR', '#1b2028', '#ffcf1a', '#2a313c'], ['TERANGA', '#e5202b', '#ffffff', '#c7151f'], ['SÉNÉGAL', '#f5f7f9', '#00914f', '#e3e7eb']].forEach(([t, f, c, d], i) => {
      const H = 224, y = h - (i + 1) * H, biais = (x, l, k) => { g.fillStyle = k; g.beginPath(); g.moveTo(x, y + H); g.lineTo(x + 90, y); g.lineTo(x + 90 + l, y); g.lineTo(x + l, y + H); g.fill(); };
      g.save(); g.beginPath(); g.rect(0, y, w, H); g.clip(); g.fillStyle = f; g.fillRect(0, y, w, H); biais(300, 90, d); biais(420, 200, d);
      ['#00a35a', '#ffcf1a', '#e5202b'].forEach((k, j) => { g.fillStyle = k; g.fillRect(40 + j * 48, y + H - 44, 48, 12); });
      g.fillStyle = c; g.font = 'italic 700 120px Oswald, "Arial Narrow", Impact, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, 36, y + H * 0.45, w - 80); g.restore();
    });
    for (const [i, sens] of [[4, -1], [5, 1]]) { // annonce de virage serre : chevrons blancs sur rouge, pointes vers le virage
      const H = 224, y = h - (i + 1) * H; g.fillStyle = '#e5202b'; g.fillRect(0, y, w, H); g.fillStyle = '#ffffff'; g.fillRect(0, y, w, 10); g.fillRect(0, y + H - 10, w, 10);
      for (let k = 0; k < 3; k++) { const cx = w / 2 + (k - 1) * 150, p = 50, e = 34; g.beginPath(); g.moveTo(cx + sens * p, y + H / 2); g.lineTo(cx - sens * (p - 10), y + 26); g.lineTo(cx - sens * (p - 10 - e), y + 26); g.lineTo(cx + sens * (p + e), y + H / 2); g.lineTo(cx - sens * (p - 10 - e), y + H - 26); g.lineTo(cx - sens * (p - 10), y + H - 26); g.closePath(); g.fill(); }
    }
  }, false);
  const DEUX = { side: THREE.DoubleSide };
  const MAT = { barriere: { roughness: 0.75 }, panneau: { map: texte, roughness: 0.5 }, oriflamme: DEUX, drapeau: DEUX, borne: {}, portique: { roughness: 0.4 } };
  const OMBRE = { barriere: 1, panneau: 1, borne: 2 }; // qualité à partir de laquelle l'objet porte une ombre
  const GENRES = Object.keys(MAT), lots = {};
  for (const k of GENRES) {
    const max = Math.round(MAXI[k] * ECHELLE[q]), geo = GEO[k](), m = new THREE.InstancedMesh(geo, materiau(k, MAT[k]), max);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
    const inst = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); geo.setAttribute('aInst', inst);
    m.name = k; m.count = 0; m.visible = false; m.castShadow = q >= (OMBRE[k] || 9); m.receiveShadow = q > 0; m.boundingSphere = new THREE.Sphere();
    m.matrixAutoUpdate = false; groupe.add(m); lots[k] = { m, inst, max, n: 0 };
  }

  // ---------------- Tracé : distance à la piste, ponts, objets déjà posés ----------------
  const CASE = 32, cases = new Map(), cle = (a, b) => (a + 4096) * 8192 + b + 4096;
  for (let i = 0; i < n; i++) { const c = cle(Math.floor(P[i].x / CASE), Math.floor(P[i].z / CASE)), l = cases.get(c); if (l) l.push(i); else cases.set(c, [i]); }
  function surPiste(x, z, r) { // vrai si le disque touche la zone libre d'un tronçon quelconque du tracé
    const gx = Math.floor(x / CASE), gz = Math.floor(z / CASE);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const l = cases.get(cle(gx + a, gz + b)); if (!l) continue;
      for (const i of l) {
        const p = P[i], s = at(i + 1), dx = s.x - p.x, dz = s.z - p.z, t = Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1)));
        const d = Math.max(p.hw, s.hw) + MARGE + r, ex = x - p.x - dx * t, ez = z - p.z - dz * t; if (ex * ex + ez * ez < d * d) return true;
      }
    }
    return false;
  }
  const solNu = (x, z) => surfaceY(x, z, -1000); // relief seul : aucun tablier de pont n'est à portée de y0
  function pont(x, z) { const s = solNu(x, z); for (let y = 1.5; y < 16; y += 4) if (Math.abs(surfaceY(x, z, y) - s) > 0.01) return true; return false; }
  const ponts = new Int8Array(n), surPont = i => { i = mod(Math.round(i)); if (!ponts[i]) ponts[i] = pont(P[i].x, P[i].z) ? 2 : 1; return ponts[i] === 2; };

  // virages : même détection que decorPiste, pour contourner ses panneaux à chevrons
  const virages = [], panneaux = new Map();
  for (let i = 6; i < n - 6; i++) {
    const t = ecart(at(i - 4).h, at(i + 4).h), f = k => Math.abs(ecart(at(i + k - 4).h, at(i + k + 4).h)); if (Math.abs(t) < 0.75 || f(-1) > Math.abs(t) || f(1) >= Math.abs(t)) continue;
    const s = t > 0 ? 1 : -1, r = at(i - 7).h + Math.PI, l = []; // s : côté extérieur, 1 = droite
    for (const k of [-1, 1, 3]) { const p = at(i + k), o = (p.hw + 1.4) * s; l.push([p.x - Math.cos(p.h) * o, p.z + Math.sin(p.h) * o, Math.cos(r), -Math.sin(r)]); }
    virages.push({ i, s, t: Math.abs(t) }); panneaux.set(i, l); i += 6;
  }
  function gene(x, z, r, site) { // panneaux à chevrons et pieds de portique
    for (const l of site.pan) for (const [px, pz, dx, dz] of l) { const t = Math.max(-1.6, Math.min(1.6, (x - px) * dx + (z - pz) * dz)); if (Math.hypot(x - px - dx * t, z - pz - dz * t) < r + 0.1) return true; }
    for (const [px, pz, pr] of site.pris) if (Math.hypot(x - px, z - pz) < r + pr) return true;
    return false;
  }

  // ---------------- Sites ----------------
  const sites = [], proche = (i, d) => { let e = Math.abs(i - ligne); if (boucle) e = Math.min(e, n - e); return e < d || (!boucle && Math.abs(i - arrivee) < d); };
  const ajoute = (i, type, o) => { if (!boucle && (i < 0 || i >= n)) return; const p = at(i); sites.push({ i: mod(i), type, x: p.x, z: p.z, pose: false, actif: false, d2: 0, pan: [], pris: [], ...o }); };
  for (const v of virages) if (!proche(v.i, RESERVE - 9)) ajoute(v.i, 'virage', { s: v.s, serre: v.t > 1.05 });
  for (const v of virages) if (v.t > 1.05 && !proche(v.i - 30, RESERVE)) ajoute(v.i - 30, 'annonce', { s: v.s }); // virage serre : panneaux 120 m et 70 m avant
  { // entre les virages : tronçons de murets et d'oriflammes, un portique d'éclairage de temps en temps
    const occupe = new Uint8Array(n); for (const v of virages) for (let k = -18; k <= 18; k++) occupe[mod(v.i + k)] = 1;
    // au pied d'un lieu célèbre : une haie d'honneur de drapeaux et une arche juste avant
    for (const [x, z] of circuit?.forts || []) {
      let b = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (d < bd) { bd = d; b = i; } }
      ajoute(b, 'honneur', {}); for (let k = -26; k <= 20; k++) occupe[mod(b + k)] = 1;
    }
    let droite = 4, portique = 30;
    for (let i = 0; i < n; i++) {
      portique--; droite--; if (occupe[i] || proche(i, RESERVE + 9)) continue;
      if (portique <= 0 && droite < 14) { ajoute(i, 'portique', {}); portique = Math.round(entre(75, 115)); droite = 13; }
      else if (droite <= 0) { ajoute(i, 'droite', {}); droite = Math.round(entre(24, 36)); if (portique < 13) portique = 13; }
    }
  }
  for (const s of sites) for (const [i, l] of panneaux) { let e = Math.abs(i - s.i); if (boucle) e = Math.min(e, n - e); if (e < 24) s.pan.push(l); }

  // ---------------- Pose d'un site ----------------
  const O = new THREE.Object3D(), C = new THREE.Color();
  function point(i, lat) { // point du tracé (index décimal) ; lat != 0 : à |lat| m du bord de la chaussée, à droite si lat > 0
    const k = Math.floor(i), t = i - k, a = at(k), b = at(k + 1), h = a.h + ecart(a.h, b.h) * t, hw = a.hw + (b.hw - a.hw) * t, o = lat ? lat + Math.sign(lat) * hw : 0;
    return { x: a.x + (b.x - a.x) * t - Math.cos(h) * o, z: a.z + (b.z - a.z) * t + Math.sin(h) * o, h, hw };
  }
  function longer(a, b, lat, pas, f) { // un appel tous les `pas` mètres le long de la ligne décalée
    let px, pz, reste = pas, total = 0;
    for (let i = a; i <= b; i += 0.05) {
      const p = point(i, lat); if (i > a) { const d = Math.hypot(p.x - px, p.z - pz); reste += Math.min(1, d); total += d; }
      // cap réel de la ligne décalée : dans un virage il diffère un peu de celui du tracé
      if (reste >= pas) { reste -= pas; const u = point(i - 0.12, lat), v = point(i + 0.12, lat); f(i, p.x, p.z, Math.hypot(v.x - u.x, v.z - u.z) > 0.2 ? Math.atan2(v.x - u.x, v.z - u.z) : p.h, total); }
      px = p.x; pz = p.z;
    }
  }
  // objets déjà posés, par cases de 4 m : deux virages voisins ne se marchent pas dessus
  const poses = new Map(), casePose = v => Math.floor(v / 4);
  function voisin(site, x, z, r) {
    const gx = casePose(x), gz = casePose(z);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = poses.get(cle(gx + a, gz + b)); if (l) for (const o of l) if (o.site !== site && Math.hypot(o.x - x, o.z - z) < r + 1.3) return true; }
    return false;
  }
  const dedans = i => boucle || (i >= 0 && i <= n - 1);
  function libre(site, i, x, z, r) { return dedans(i) && !proche(i, RESERVE) && !surPont(i) && !surPiste(x, z, r) && !gene(x, z, r, site) && !voisin(site, x, z, r) && !(eau && eau(x, z)) && !pont(x, z) && !collide(x, z, r, solNu(x, z)); }
  const libreLong = (site, i, x, z, h, demi, r) => { const c = Math.sin(h) * demi, d = Math.cos(h) * demi; return libre(site, i, x, z, r) && libre(site, i, x + c, z + d, r) && libre(site, i, x - c, z - d, r); };
  function poser(site, k, x, z, dy, ry, s, hex, inst, r, pieds) { // pieds : deux appuis au bord de la rue, pour ce qui la traverse
    const y = solNu(x, z); O.position.set(x, y + dy, z); O.rotation.set(0, ry, 0); if (typeof s === 'number') O.scale.setScalar(s); else O.scale.set(...s); O.updateMatrix(); C.set(hex);
    const l = site.lots[k] ||= { mat: [], col: [], inst: [], n: 0 };
    site.objets.push({ k, i: l.n, cx: x, cz: z, x1: pieds ? pieds[0] : x, z1: pieds ? pieds[1] : z, deux: !!pieds, x2: pieds ? pieds[2] : 0, z2: pieds ? pieds[3] : 0, y, r });
    if (!pieds) { const c = cle(casePose(x), casePose(z)), v = poses.get(c), o = { site, x, z }; if (v) v.push(o); else poses.set(c, [o]); }
    l.mat.push(...O.matrix.elements); l.col.push(C.r, C.g, C.b); l.inst.push(...inst); l.n++;
  }
  const vers = (h, s) => h + s * Math.PI / 2; // orientation d'un objet posé du côté s et tourné vers la piste
  const face = (h, s) => s > 0 ? h + Math.PI : h; // toile face aux pilotes, qui s'étend à l'opposé de la chaussée
  function murets(site, a, b, s, lat, teintes, led, panneaux) { // rangée continue ; panneaux(k) : faut-il un panneau derrière le k-ième
    let k = 0;
    longer(a, b, s * lat, 2.4, (i, x, z, h, d) => {
      const j = k++; if (!libreLong(site, i, x, z, h, 0.95, 0.27)) return;
      poser(site, 'barriere', x, z, 0, vers(h, s), 1, teintes[Math.floor(j / 2) % teintes.length], [d, -s, led, 0], 0.27);
      if (!panneaux || !panneaux(j)) return; const p = point(i, s * (lat + 0.42)); if (libreLong(site, i, p.x, p.z, h, 1.05, 0.05)) poser(site, 'panneau', p.x, p.z, 0, vers(h, s), 1, BLANC, [(Math.floor(j / 3) % 4 + 0.5) / 6, 0, 0, 0], 0.1);
    });
  }
  function oriflammes(site, a, b, s, lat, pas) {
    let k = 0; longer(a, b, s * lat, pas, (i, x, z, h) => { if (libre(site, i, x, z, 0.25)) poser(site, 'oriflamme', x, z, 0, face(h, s) + entre(-0.12, 0.12), 1, COULEURS[k++ % 3], [hasard(), 0, 0, 0], 0.25); });
  }
  function bornes(site, a, b, s, teinte, led) {
    longer(a, b, s * 1.5, 4, (i, x, z, h, d) => { if (libre(site, i, x, z, 0.1)) poser(site, 'borne', x, z, 0, 0, 1, teinte, [d, 0, led, 0], 0.1); });
  }
  function drapeau(site, i, s) {
    for (const l of [3.2, 4.2, 2.6]) { const { x, z, h } = point(i, s * l); if (!libre(site, i, x, z, 0.2)) continue; poser(site, 'drapeau', x, z, 0, face(h, s), 3.1, BLANC, [hasard(), 0, 0, 0], 0.2); return; }
  }
  const POSE = {
    virage(site) { // extérieur : murets et ruban LED qui défile ; intérieur : bornes
      const { i, s, serre } = site, led = serre ? ROUGE : JAUNE;
      murets(site, i - 9, i + 10, s, 2.05, serre ? [ROUGE, ROUGE, BLANC] : [JAUNE, GRAPHITE], 1, serre ? k => k > 2 && k % 9 < 7 : null);
      if (!serre) oriflammes(site, i - 7, i + 8, s, 3, 7);
      bornes(site, i - 5, i + 6, -s, led, 1); if (serre) for (const k of [-10, 11]) drapeau(site, i + k, s);
    },
    droite(site) {
      const { i } = site, s = hasard() < 0.5 ? 1 : -1, m = Math.round(entre(5, 8)), c = choix(COULEURS);
      murets(site, i - m, i + m, s, 1.6, [c, BLANC], 0, k => k > 3 && k % 12 > 5); oriflammes(site, i - m, i - m + 6, s, 2.6, 5.5);
      if (hasard() < 0.55) murets(site, i - m, i + m, -s, 1.6, [choix(COULEURS), BLANC], 0, null); else { bornes(site, i - m, i + m, -s, FROID, 0); oriflammes(site, i - 3, i + 3, -s, 2.4, 6); }
      if (hasard() < 0.4) drapeau(site, i + m + 1, s);
    },
    annonce(site) { // panneau rouge à chevrons face aux pilotes, du côté extérieur du virage qui arrive
      const { i, s } = site;
      for (const k of [0, 12]) for (const lat of [2.2, 3.2, 4.4]) {
        const j = i + k, { x, z, h } = point(j, s * lat); if (!libre(site, j, x, z, 0.35)) continue;
        const rx = -Math.cos(h), rz = Math.sin(h), nx = -Math.sin(h) - s * rx * 0.35, nz = -Math.cos(h) - s * rz * 0.35; // dos à la course, tourné un peu vers la chaussée
        poser(site, 'panneau', x, z, 0, Math.atan2(nx, nz), 1.4, BLANC, [(s > 0 ? 4.5 : 5.5) / 6, 0, 0, 0], 0.35); break;
      }
    },
    honneur(site) {
      const { i } = site; POSE.portique(site, i - 20);
      for (const s of [1, -1]) {
        murets(site, i - 15, i + 15, s, 1.6, [VERT, JAUNE, ROUGE], 1, null);
        longer(i - 14, i + 14, s * 2.7, 12, (j, x, z, h) => { if (libre(site, j, x, z, 0.2)) poser(site, 'drapeau', x, z, 0, face(h, s), 3.1, BLANC, [hasard(), 0, 0, 0], 0.2); });
      }
    },
    portique(site, ou = site.i) { // d'un trottoir à l'autre
      for (const k of [0, 2, -2, 4, -4]) {
        const i = ou + k, { x, z, h, hw } = point(i, 0), r = 0.45, w = hw + MARGE + r + 0.1, dx = -Math.cos(h) * w, dz = Math.sin(h) * w, pieds = [x - dx, z - dz, x + dx, z + dz];
        if (!libre(site, i, pieds[0], pieds[1], r) || !libre(site, i, pieds[2], pieds[3], r)) continue;
        poser(site, 'portique', x, z, 0, h + Math.PI, 1, BLANC, [hasard(), w * 2, 0, 0], r, pieds); site.pris.push([pieds[0], pieds[1], 0.5], [pieds[2], pieds[3], 0.5]);
        for (const s of [1, -1]) murets(site, i - 3, i + 3, s, 1.6, [s > 0 ? VERT : JAUNE, BLANC], 0, null); return;
      }
    }
  };
  function pose(site) {
    site.pose = true; site.lots = {}; site.objets = []; POSE[site.type](site);
    for (const k in site.lots) { const l = site.lots[k]; l.mat = new Float32Array(l.mat); l.col = new Float32Array(l.col); l.inst = new Float32Array(l.inst); }
  }
  // Un quartier peut être chargé après la pose : les objets sont revérifiés peu à peu, retirés d'un bâtiment, recalés au sol
  function verifie(site, o) {
    const l = site.lots[o.k].mat, m = o.i * 16; if (l[m + 15] === 0) return false;
    if (collide(o.x1, o.z1, o.r * 0.8, o.y) || (o.deux && collide(o.x2, o.z2, o.r * 0.8, o.y))) { for (let k = 0; k < 16; k++) l[m + k] = 0; return true; }
    const y = solNu(o.cx, o.cz); if (Math.abs(y - o.y) < 0.02) return false; l[m + 13] += y - o.y; o.y = y; return true;
  }

  // ---------------- Mise à jour ----------------
  const actifs = [], parDistance = (a, b) => a.d2 - b.d2;
  let attente = 0, sale = false, vs = 0, vo = 0, libere = false;
  function remplir() { // copie les sites proches, du plus près au plus loin, dans les InstancedMesh
    actifs.sort(parDistance); for (const k of GENRES) lots[k].n = 0;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const s of actifs) {
      if (!s.pose) continue;
      for (const k of GENRES) {
        const a = s.lots[k], L = lots[k]; if (!a) continue; const nb = Math.min(a.n, L.max - L.n), M = L.m.instanceMatrix.array, T = L.m.instanceColor.array, I = L.inst.array;
        for (let i = 0, d = L.n * 16; i < nb * 16; i++) M[d + i] = a.mat[i]; for (let i = 0, d = L.n * 3; i < nb * 3; i++) T[d + i] = a.col[i]; for (let i = 0, d = L.n * 4; i < nb * 4; i++) I[d + i] = a.inst[i];
        L.n += nb;
      }
      const y = s.objets.length ? s.objets[0].y : 0; x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); z0 = Math.min(z0, s.z); z1 = Math.max(z1, s.z); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (const k of GENRES) {
      const { m, inst, n: nb } = lots[k]; m.count = nb; m.visible = nb > 0; if (!nb) continue; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = inst.needsUpdate = true;
      m.boundingSphere.center.set((x0 + x1) / 2, (y0 + y1) / 2 + 3, (z0 + z1) / 2); m.boundingSphere.radius = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 60;
    }
    sale = false;
  }
  function maj(dt, joueur) { // le troisième argument (temps de course) ne sert pas : l'animation continue pendant le compte à rebours
    if (libere) return; uT.value = (uT.value + Math.min(dt || 0, 0.1)) % 3600;
    if (--attente <= 0) {
      attente = 8; let change = false;
      for (const s of sites) {
        const dx = s.x - joueur.x, dz = s.z - joueur.z; s.d2 = dx * dx + dz * dz; const l = s.actif ? PORTEE + 25 : PORTEE, a = s.d2 < l * l;
        if (a !== s.actif) { s.actif = a; change = true; }
      }
      if (change) { actifs.length = 0; for (const s of sites) if (s.actif) actifs.push(s); sale = true; }
      if (sale) remplir();
    }
    let p = null; for (const s of actifs) if (!s.pose && (!p || s.d2 < p.d2)) p = s; // un seul site posé par image
    if (p) { pose(p); sale = true; return; }
    for (let k = 0; k < 10 && actifs.length; k++) { // puis dix objets revérifiés par image
      if (vs >= actifs.length) vs = 0; const s = actifs[vs]; if (vo >= s.objets.length) { vs++; vo = 0; continue; }
      if (verifie(s, s.objets[vo++])) sale = true;
    }
  }
  function liberer() {
    if (libere) return; libere = true; groupe.removeFromParent();
    for (const k of GENRES) { const { m } = lots[k]; m.geometry.dispose(); m.material.dispose(); m.dispose(); }
    texte.dispose(); groupe.clear(); sites.length = actifs.length = 0; cases.clear(); poses.clear();
  }
  scene.add(groupe);
  return { groupe, maj, liberer };
}
