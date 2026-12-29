// Maisons montees piece par piece : modules Blender de 3 m sur 3,1 m (tools : dakar-course-outils/blender-maisons).
// Pres du joueur, chaque piece est une instance detaillee ; au loin, tout le quartier est un seul maillage de pieces simples.
// Les deux se remplacent maison par maison, a la meme distance (uKit : position du dernier tri, rayon).
import * as THREE from 'three';
const G = 3, Z = 3.1, RAYON = 52, PAS = 6;
const EXTRA = new Set(['citerne', 'linge_toit', 'edicule', 'parabole', 'toit_tole', 'fers_attente', 'climatiseur', 'linge', 'bout_balcon']), OUBLI = new Set(['linge', 'bout_balcon', 'climatiseur', 'parabole', 'linge_toit', 'fers_attente']); // rien au loin
const COUL = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const ACCENTS = [0x7a3b22, 0x1f5a4c, 0x2b3f66, 0xa23a22, 0x23495c, 0x4a2a20, 0x2c5b46, 0x6b6a64, 0x8a5a1e];
const BETON = [900 / 2048, 1 - 300 / 2048];

const NEUF = new Set(['carrelee', 'villa', 'immeuble']);
// carrelees et modernes : une composition par maison, les memes colonnes a chaque etage
function neuve(o, murs, face, et, R, poser) {
  const car = o.genre === 'carrelee', b = o.motif || '', haut = o.genre === 'immeuble', parti = R(), toit = car ? 'car_acrotere' : R() < 0.45 ? 'mod_toit' : 'mod_bandeau'; let boutiques = 0;
  for (const m of murs) {
    const n = Math.max(1, Math.round(m.L / G)), w = m.L / n, sx = w / G, fin = sx < 0.55, c0 = car ? 'car_plein' : 'mod_plein', dos = !m.rue, porte = m === face ? Math.min(n - 1, Math.floor(R() * n)) : -1, bord = R() < 0.5 ? 0 : n - 1;
    const col = Array.from({ length: n }, (_, i) => { if (car) return i === porte ? 'car_claustra' + b : (parti < 0.35 ? i % 2 === porte % 2 : parti < 0.75) ? 'car_balcon' + b : 'car_fenetre'; if (n > 2 && i === bord) return parti < 0.5 ? 'mod_lames' : 'mod_fenetre'; return parti < 0.35 ? 'mod_baie' : parti < 0.65 ? 'mod_cadre' : i % 2 ? 'mod_baie' : 'mod_fenetre'; });
    for (let e = 0; e < et; e++) { const rang = []; for (let i = 0; i < n; i++) { const k = i * w, place = (d) => m.libre(k + 0.2, d) && m.libre(k + w - 0.2, d); let q;
      if (dos || fin) q = dos && !fin && e && R() < 0.2 && m.libre(k + w / 2, 0.6) && !o.voisin(m.x + m.rx * (k + w / 2) + m.nx * 1.5, m.z + m.rz * (k + w / 2) + m.nz * 1.5) ? (car ? 'fenetre' : 'mod_fenetre') : car && dos ? (e ? 'mur_plein' : 'mur_plein_rdc') : car ? (e ? 'car_plein' : 'car_plein_rdc') : c0;
      else if (!e) { const r = R(); q = i === porte ? (car ? 'car_entree' + b : 'mod_entree') : o.commerce && boutiques < 3 && place(1.3) && r < 0.7 ? (boutiques++, car ? ['devanture', 'couture', 'coiffure', 'quincaillerie'][Math.floor(R() * 4)] : 'mod_vitrine') : r > 0.72 ? (car ? 'car_garage' : 'mod_garage') : car ? 'car_fenetre_rdc' : r > 0.45 ? 'mod_pierre' : haut ? 'mod_vitrine' : 'mod_fenetre'; if (q.includes('entree') && !place(1.1)) q = car ? 'car_garage' : 'mod_garage'; }
      else { q = col[i]; if (/balcon|baie|cadre/.test(q) && !place(1.3)) q = car ? 'car_fenetre' : 'mod_fenetre'; }
      rang.push(q); poser(m, q, k, e * Z, sx); if (e && car && !dos && !fin && !q.startsWith('car_balcon')) poser(m, 'car_bandeau' + b, k, e * Z, sx); }
      rang.forEach((q, i) => { if (q !== 'mod_cadre') return; if (rang[i - 1] !== q) poser(m, 'mod_joue', i * w + 0.12, e * Z, 1); if (rang[i + 1] !== q) poser(m, 'mod_joue', (i + 1) * w - 0.12, e * Z, 1); }); }
    for (let i = 0; i < n; i++) poser(m, dos ? (car ? 'acrotere' : 'mod_bandeau') : toit, i * w, et * Z, sx);
  }
}

export function creerKit({ relief, nuit, pluie, sombre = { value: 0 } }) {
  const P = new Map(), MAT = [], LOIN = [], DE = new Map(), uKit = { value: new THREE.Vector4(1e9, 1e9, RAYON, 0) }, quartiers = new Map(), lots = [], FIN = 170; let pret = false, dx = 1e9, dz = 1e9, sale = true;
  const groupe = new THREE.Group(), IM = new Map();

  function matieres(src, k) {
    const faire = (pres) => { const m = src.clone(); m.vertexColors = true; m.metalness = 0; m.metalnessMap = null; m.defines = { ...m.defines, SANS_RELIEF: 1 }; // hauteurs deja absolues
      m.onBeforeCompile = (sh) => { sh.uniforms.uKit = uKit; sh.uniforms.uNuit = nuit; sh.uniforms.uPluie = pluie; sh.uniforms.uSombre = sombre;
        sh.vertexShader = (pres ? 'attribute vec3 iMur, iFer; attribute float iGraine;' : 'attribute vec3 centre;') + ' uniform vec4 uKit; varying float vGr;\n' + sh.vertexShader.replace('#include <color_vertex>', pres ? 'vColor = vec4(color.rgb * (color.a > .75 ? iMur : color.a > .25 ? iFer : vec3(1.)), 1.); vGr = iGraine;' : 'vColor.rgb = color.rgb; vGr = centre.z;');
        if (!pres) sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nif (distance(centre.xy, uKit.xy) < uKit.z) gl_Position = vec4(2., 2., 2., 1.); // remplacee par ses pieces detaillees');
        if (pres) sh.vertexShader = 'varying vec4 vSol;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSol = vec4((instanceMatrix * vec4(position, 1.)).xyz, position.y); vSol.xz = mod(vSol.xz, 512.);');
        sh.fragmentShader = (pres ? 'varying vec4 vSol; float hK(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 43.7); } float bruitK(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hK(i), hK(i + vec2(1., 0.)), f.x), mix(hK(i + vec2(0., 1.)), hK(i + 1.), f.x), f.y); }\n' : '') + 'uniform float uNuit, uPluie, uSombre; varying float vGr;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a = 1.; diffuseColor.rgb *= 1. - .3 * uPluie; diffuseColor.rgb *= mix(1., ' + (pres ? 'mix(.5, .84, smoothstep(0., 18., vSol.y))' : '.66') + ', uSombre);' + (pres ? `
          { vec2 q = vec2(vSol.x + vSol.z, vSol.y); float gr = bruitK(q * vec2(.55, .4)) * .6 + bruitK(q * vec2(2.3, .5)) * .4; // taches larges et coulures : aucune facade parfaitement unie
            diffuseColor.rgb *= mix(.9, 1.05, gr); if (vGr > 32.) { float pied = exp(-max(vSol.w, 0.) * 2.2); diffuseColor.rgb *= 1. - .34 * pied; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34, .25, .16), pied * smoothstep(.3, .8, gr) * .45); } }` : ''))
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          if (uNuit > .5) { vec2 px = vMapUv * 2048.; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .66, .38) * .16; // lueur des lampadaires, puis // vitres et boutiques eclairees
            ${k ? 'bool vit = (px.x > 1536. && px.y > 512. && px.y < 1024.) || (px.x > 512. && px.x < 1024. && px.y > 1152. && px.y < 1664.), bou = px.x > 384. && px.x < 896. && px.y > 1664., ens = px.x > 768. && px.x < 896. && px.y > 512. && px.y < 640.;' : 'bool vit = px.x > 640. && px.x < 1024. && px.y > 640. && px.y < 1152., bou = (px.x < 768. && px.y > 1280. && px.y < 1920.) || (px.x > 1408. && px.x < 1664. && px.y > 1408.) || (px.x > 1664. && px.y > 1664.), ens = (px.x > 1024. && px.x < 1664. && px.y > 896. && px.y < 1056.) || (px.x > 1024. && px.x < 1664. && px.y > 1280. && px.y < 1408.) || (px.x < 640. && px.y > 1920.) || (px.x > 640. && px.x < 1024. && px.y > 1152. && px.y < 1280.);'}
            if (vit && fract(vGr * 7.13) < .45) totalEmissiveRadiance += vec3(1., .72, .38) * (.25 + diffuseColor.rgb * 1.6) * (.6 + .5 * fract(vGr * 3.7)); if (bou) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.5, 1.25, .9) * 1.6; if (ens) totalEmissiveRadiance += diffuseColor.rgb * .9; }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, roughnessFactor * .45, uPluie);'); };
      m.customProgramCacheKey = () => 'kit' + pres + k; return m; };
    MAT[k] = faire(true); LOIN[k] = faire(false);
  }
  async function charger(loader, urls) { // chaque kit garde sa planche ; la couleur utile (rgb, a : mur 1, fer .5, fixe 0) est dans color_1
    for (const [k, url] of urls.entries()) try { const g = await loader.loadAsync(url); let src = null; g.scene.updateMatrixWorld(true);
      g.scene.traverse(o => { if (!o.isMesh || o.material.name.startsWith('verre')) return; src ||= o.material; const n = P.has(o.name) || o.parent.isMesh || !/_\d+$/.test(o.name) ? o.name : o.parent.name || o.name, q = o.geometry; if (q.attributes.color_1) q.setAttribute('color', q.attributes.color_1); P.set(n, q); DE.set(n, k); }); if (!src) throw new Error('vide'); src.map.anisotropy = 4; matieres(src, k);
      for (const [n, geo] of P) { if (n.endsWith('_loin') || IM.has(n)) continue; const i = new THREE.BufferGeometry(); i.setIndex(geo.index); for (const a of ['position', 'normal', 'uv', 'color']) i.setAttribute(a, geo.attributes[a]); IM.set(n, { geo: i, k, max: 0, mesh: null }); }
      pret = true; } catch (e) { console.warn('kit absent', url, e); }
  }

  // --- une maison : { x, z, y, mur, fer, g, T: [module, x, y, z, ax, az, sx] } ; ax, az : direction du mur
  function maison(liste, pts, h, o) { // o : { R, mur, commerce, chantier, rue(x, z), chaussee(x, z), voisin(x, z) }
    if (!pret || pts.length < 3 || pts.length > 9) return null; const R = o.R, et = Math.max(1, Math.round(h / Z)); if (et > 6) return null;
    let A = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; } if (Math.abs(A) < 50) return null; const sg = A > 0 ? 1 : -1;
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length, yc = relief.h(cx, cz), y = Math.max(yc - 0.5, Math.min(yc, ...pts.map(p => relief.h(p[0], p[1])))) + 0.1, T = []; // sur le coin le plus bas : jamais de vide sous un mur
    const murs = pts.map((p, i) => { const q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 0.01, ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, nx = uz * sg, nz = -ux * sg, rx = nz, rz = -nx, s = rx * ux + rz * uz > 0 ? p : q, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; return { L, nx, nz, rx, rz, x: s[0], z: s[1], rue: L > 2.5 && o.rue(mx + nx * 1.3, mz + nz * 1.3), libre: (k, d) => !o.chaussee(s[0] + rx * k + nx * d, s[1] + rz * k + nz * d) }; });
    const rues = murs.filter(m => m.rue); if (!rues.length) return null; const face = rues.reduce((a, m) => m.L > a.L ? m : a), brut = et > 1 && !NEUF.has(o.genre) && R() < o.chantier, ajour = R() < 0.35, claustra = R() < 0.45, style = R(); let boutiques = 0;
    const poser = (m, n, k, dy, sx, d = 0) => T.push([n, m.x + m.rx * k + m.nx * d, y + dy, m.z + m.rz * k + m.nz * d, m.rx, m.rz, sx]);
    if (NEUF.has(o.genre)) neuve(o, murs, face, et, R, poser); else for (const m of murs) {
      const n = Math.max(1, Math.round(m.L / G)), w = m.L / n, sx = w / G, porte = m === face ? Math.floor(R() * n) : -1, colonnes = Array.from({ length: n }, (_, i) => { const r = R(); return i === porte && claustra ? 'claustra' : r < (style < 0.5 ? 0.55 : 0.2) ? (style < 0.3 ? 'balcon_claustra' : 'balcon_fer') : 'fenetre'; });
      for (let e = 0; e < et; e++) { let avant = null; for (let i = 0; i < n; i++) { let q; const k = i * w, haut = brut && e === et - 1;
        if (sx < 0.55) q = haut ? 'parpaing_plein' : e ? 'mur_plein' : 'mur_plein_rdc';
        else if (!m.rue) q = haut ? (R() < 0.2 ? 'parpaing_fenetre' : 'parpaing_plein') : e ? (R() < 0.18 && m.libre(k + w / 2, 0.6) && !o.voisin(m.x + m.rx * (k + w / 2) + m.nx * 1.5, m.z + m.rz * (k + w / 2) + m.nz * 1.5) ? 'fenetre' : 'mur_plein') : 'mur_plein_rdc';
        else if (haut) q = R() < 0.6 ? 'parpaing_fenetre' : 'parpaing_plein';
        else if (e === 0) { const r = R(), place = m.libre(k + w * 0.2, 1.5) && m.libre(k + w * 0.8, 1.5); q = i === porte ? 'entree' : o.commerce && place && r < 0.62 && boutiques < 3 ? (boutiques++, ['devanture', 'couture', 'coiffure', 'quincaillerie'][Math.floor(R() * 4)]) : r > 0.84 ? 'garage' : r > 0.74 ? 'mur_plein_rdc' : 'fenetre_rdc'; }
        else { q = colonnes[i]; if (q.startsWith('balcon') && !(m.libre(k + 0.2, 1.4) && m.libre(k + w - 0.2, 1.4))) q = 'fenetre'; if (q === 'fenetre' && R() < 0.12) q = 'mur_plein'; }
        poser(m, q, k, e * Z, sx);
        if (e && !q.startsWith('balcon') && !haut && m.rue) poser(m, 'bandeau', k, e * Z, sx);
        if (q === 'balcon_fer') { if (avant !== q) poser(m, 'bout_balcon', k + 0.02, e * Z, 1); } else if (avant === 'balcon_fer') poser(m, 'bout_balcon', k - 0.02, e * Z, 1); if (q === 'balcon_fer' && i === n - 1) poser(m, 'bout_balcon', k + w - 0.02, e * Z, 1);
        if (q.startsWith('balcon') && R() < 0.4) poser(m, 'linge', k, e * Z, sx); if (q === 'fenetre' && m.rue && R() < 0.25) poser(m, 'climatiseur', k + w / 2, e * Z + 0.25, 1);
        avant = q; } }
      for (let i = 0; i < n; i++) if (!brut) poser(m, ajour && m.rue && sx > 0.6 ? 'acrotere_ajoure' : 'acrotere', i * w, et * Z, sx); else if (m.rue) poser(m, 'fers_attente', i * w + 0.2, et * Z, 1);
    }
    const ht = et * Z, dedans = (k, d) => { const x = face.x + face.rx * k - face.nx * d, z = face.z + face.rz * k - face.nz * d; let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [e, f] = pts[j]; if (b > z !== f > z && x < (e - a) * (z - b) / (f - b) + a) c = !c; } return c; };
    { let k = 0.9; const f = (n, l, d, p) => { if (R() < p && k + l < face.L - 0.3 && dedans(k + l / 2, d + 1.2)) { poser(face, n, k + (n === 'citerne' || n === 'parabole' ? l / 2 : 0), ht, 1, n === 'citerne' ? -1.2 : n === 'parabole' ? -0.7 : -0.1); k += l + 0.4; } }; const riche = o.genre === 'villa' || o.genre === 'immeuble'; f('citerne', 1.4, 0.6, riche ? 0.25 : 0.55); if (!riche) f('linge_toit', 3, 0.4, 0.5); f('parabole', 1, 0.6, 0.35); f(riche || R() < 0.5 ? 'edicule' : 'toit_tole', 3, 2.4, 0.4); }
    const M = { ge: o.genre || 'parcelles', et, face: [face.x + face.rx * face.L / 2, face.z + face.rz * face.L / 2, face.nx, face.nz, face.L, y], x: cx, z: cz, mur: COUL(o.mur), fer: COUL(o.fer ?? ACCENTS[Math.floor(R() * ACCENTS.length)]), g: R(), T, toit: pts, yt: y + ht, r: Math.max(...pts.map(p => Math.hypot(p[0] - cx, p[1] - cz))) }; liste.push(M); return M;
  }

  // --- le quartier vu de loin : un seul maillage
  function* fermer(cle, liste, group) {
    if (!pret || !liste.length) return; quartiers.set(cle, liste); sale = true; for (let k = 0; k < LOIN.length; k++) if (LOIN[k]) yield* lointain(k, liste, group);
  }
  function* lointain(kk, liste, group) {
    let nv = 0, ni = 0; const de = (n) => OUBLI.has(n) || DE.get(n) !== kk ? null : P.get(n + '_loin') || P.get(n);
    for (const M of liste) { for (const t of M.T) { const g = de(t[0]); if (g) { nv += g.attributes.position.count; ni += g.index.count; } } if (!kk) { nv += M.toit.length; ni += (M.toit.length - 2) * 3; } } if (!ni) return;
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 4), cen = new Float32Array(nv * 3), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0, c = 0;
    for (const M of liste) {
      for (const [n, x, y, z, ax, az, sx] of M.T) { const g = de(n); if (!g) continue; const p = g.attributes.position, m = g.attributes.normal, u = g.attributes.uv, q = g.attributes.color, nx = -az, nz = ax, b = v; // vers la rue
        for (let i = 0; i < p.count; i++, v++) { const a = p.getX(i) * sx, d = p.getZ(i); pos[v * 3] = x + ax * a + nx * d; pos[v * 3 + 1] = y + p.getY(i); pos[v * 3 + 2] = z + az * a + nz * d; const e = m.getX(i), f = m.getZ(i); nor[v * 3] = 127 * (ax * e + nx * f); nor[v * 3 + 1] = 127 * m.getY(i); nor[v * 3 + 2] = 127 * (az * e + nz * f); uv[v * 2] = u.getX(i); uv[v * 2 + 1] = u.getY(i);
          const w = q.getW(i), t = w > 0.75 ? M.mur : w > 0.25 ? M.fer : null; col[v * 4] = q.getX(i) * (t ? t[0] : 1); col[v * 4 + 1] = q.getY(i) * (t ? t[1] : 1); col[v * 4 + 2] = q.getZ(i) * (t ? t[2] : 1); col[v * 4 + 3] = 1; cen[v * 3] = M.x; cen[v * 3 + 1] = M.z; cen[v * 3 + 2] = M.g; }
        for (let i = 0; i < g.index.count; i++) ix[k++] = b + g.index.getX(i); }
      if (!kk) { M.v0 = v; // la terrasse reste toujours dessinee : centre tres loin
      for (const p of M.toit) { pos[v * 3] = p[0]; pos[v * 3 + 1] = M.yt; pos[v * 3 + 2] = p[1]; nor[v * 3 + 1] = 127; uv[v * 2] = BETON[0]; uv[v * 2 + 1] = 1 - BETON[1]; col.set([0.9, 0.87, 0.82, 1], v * 4); cen[v * 3] = 1e8; v++; }
      for (const t of THREE.ShapeUtils.triangulateShape(M.toit.map(p => new THREE.Vector2(p[0], p[1])), [])) { const [a, b, d] = t.map(i => M.toit[i]), s = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); ix[k++] = M.v0 + t[0]; ix[k++] = M.v0 + t[s > 0 ? 2 : 1]; ix[k++] = M.v0 + t[s > 0 ? 1 : 2]; } }
      if (++c % 8 === 0) yield;
    }
    // les grandes surfaces d'abord : au-dela de FIN metres on ne dessine que celles-la (les petites font moins de deux pixels)
    let gros = 0; { const tri = ix.slice(0, k), petits = []; let w = 0; for (let i = 0; i < k; i += 3) { const a = tri[i] * 3, b = tri[i + 1] * 3, d = tri[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[d] - pos[a], vy = pos[d + 1] - pos[a + 1], vz = pos[d + 2] - pos[a + 2];
      if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) > 0.5) { ix[w++] = tri[i]; ix[w++] = tri[i + 1]; ix[w++] = tri[i + 2]; } else petits.push(i); } gros = w; for (const i of petits) { ix[w++] = tri[i]; ix[w++] = tri[i + 1]; ix[w++] = tri[i + 2]; } }
    yield; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('centre', new THREE.BufferAttribute(cen, 3)); g.setIndex(new THREE.BufferAttribute(ix.subarray(0, k), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 60; // le tri des objets ajoute deja le relief
    const m = new THREE.Mesh(g, LOIN[kk]); m.name = 'kit-loin'; group.add(m); { let r = 0, x = 0, z = 0; for (const M of liste) { x += M.x / liste.length; z += M.z / liste.length; } for (const M of liste) r = Math.max(r, Math.hypot(M.x - x, M.z - z) + M.r); lots.push({ m, g, x, z, r, gros, tout: k }); } sale = true;
  }

  // --- pres du joueur
  const compte = new Map();
  function maj(x, z) {
    if (!pret || (!sale && Math.hypot(x - dx, z - dz) < PAS)) return; dx = x; dz = z; sale = false; uKit.value.set(x, z, RAYON, 0); const pres = []; compte.clear();
    for (let i = lots.length; i--;) { const l = lots[i]; if (l.m.parent.parent) l.vu = true; else if (l.vu) { lots.splice(i, 1); continue; } l.g.setDrawRange(0, Math.hypot(l.x - x, l.z - z) - l.r > FIN ? l.gros : l.tout); }
    for (const L of quartiers.values()) for (const M of L) if (Math.hypot(M.x - x, M.z - z) < RAYON) { pres.push(M); for (const t of M.T) compte.set(t[0], (compte.get(t[0]) || 0) + 1); }
    for (const [n, I] of IM) { const c = compte.get(n) || 0; if (c > I.max) { if (I.mesh) { groupe.remove(I.mesh); I.mesh.dispose(); } I.max = Math.ceil(c * 1.4) + 8; for (const [a, t] of [['iMur', 3], ['iFer', 3], ['iGraine', 1]]) { const b = new THREE.InstancedBufferAttribute(new Float32Array(I.max * t), t); b.setUsage(THREE.DynamicDrawUsage); I.geo.setAttribute(a, b); } I.mesh = new THREE.InstancedMesh(I.geo, MAT[I.k], I.max); I.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I.mesh.frustumCulled = false; I.mesh.name = 'kit-' + n; groupe.add(I.mesh); } if (I.mesh) { I.mesh.count = 0; I.mesh.visible = c > 0; } }
    for (const M of pres) for (const [n, X, Y, Q, ax, az, sx] of M.T) { const I = IM.get(n); if (!I) continue; const i = I.mesh.count++, a = I.mesh.instanceMatrix.array, o = i * 16; a[o] = ax * sx; a[o + 1] = 0; a[o + 2] = az * sx; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = 1; a[o + 6] = 0; a[o + 7] = 0; a[o + 8] = -az; a[o + 9] = 0; a[o + 10] = ax; a[o + 11] = 0; a[o + 12] = X; a[o + 13] = Y; a[o + 14] = Q; a[o + 15] = 1; I.geo.attributes.iMur.array.set(M.mur, i * 3); I.geo.attributes.iFer.array.set(M.fer, i * 3); I.geo.attributes.iGraine.array[i] = (M.g + i * 0.137) % 1 + (Y - M.face[5] < 1 ? 64 : 0); }
    for (const I of IM.values()) if (I.mesh && I.mesh.count) { I.mesh.instanceMatrix.needsUpdate = true; for (const a of ['iMur', 'iFer', 'iGraine']) I.geo.attributes[a].needsUpdate = true; }
  }
  return { charger, maison, fermer, maj, groupe, oublier(cle) { if (quartiers.delete(cle)) sale = true; }, get pret() { return pret; }, toutes: () => [...quartiers.values()].flat(), get bilan() { let t = 0, d = 0; for (const I of IM.values()) if (I.mesh && I.mesh.count) { t += I.mesh.count * I.geo.index.count / 3; d++; } return { quartiers: quartiers.size, maisons: [...quartiers.values()].reduce((a, l) => a + l.length, 0), trianglesPres: t, dessins: d }; } };
}
