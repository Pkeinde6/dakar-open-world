// Tunnel de Soumbedioune (Corniche Ouest) : deux tubes de 296 m, trace OpenStreetMap 108176214 et 108176242.
// Rampes a ciel ouvert de 88 m, partie couverte de 120 m sous la rue qui traverse.
const FOND = 5.6, RAMPE = 88, LONG = 296, W = 11, PLAFOND = -0.75, A0 = [-1870.73, -785.06], LA = 0.4, LB = -11.4;
const U = (() => { const x = -220, z = -198, l = Math.hypot(x, z); return [x / l, z / l]; })(), N = [-U[1], U[0]]; // N : vers la gauche negative = cote terre
const lisse = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const fond = s => -FOND * lisse(Math.min(s, LONG - s) / RAMPE);
const pt = (s, l) => [A0[0] + U[0] * s + N[0] * l, A0[1] + U[1] * s + N[1] * l];
const rep = (x, z) => { const dx = x - A0[0], dz = z - A0[1]; return [dx * U[0] + dz * U[1], dx * N[0] + dz * N[1]]; };
export function creuser(roads) { // avant la grille des segments : redecoupe les deux tubes et leur donne leur profil
  for (const r of roads) {
    if (r.t !== 1 || Math.abs(r.len - LONG) > 8) continue; const a = rep(...r.pts[0]), b = rep(...r.pts[r.pts.length - 1]);
    const sens = b[0] > a[0], d = sens ? a : b, f = sens ? b : a; if (Math.abs(d[0]) > 14 || Math.abs(f[0] - LONG) > 14 || Math.abs(d[1]) > 16) continue;
    const l = d[1] > -5.6 ? LA : LB, L = [], ys = [], n = 24; for (let i = 0; i <= n; i++) { const s = d[0] + (f[0] - d[0]) * i / n; L.push(i === 0 ? pt(...d) : i === n ? pt(...f) : pt(s, l)); ys.push(i === 0 || i === n ? 0 : fond(s)); }
    if (!sens) { L.reverse(); ys.reverse(); }
    r.pts = L; r.cum = [0]; for (let i = 1; i <= n; i++) r.cum.push(r.cum[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); r.len = r.cum[n]; r.w = W; r.side = 0; r.tun = { y: Float32Array.from(ys), l };
  }
}
export const dansTunnel = (x, z, y) => { if (y > -2.5) return 0; const [s] = rep(x, z), m = 7; return lisse((s - RAMPE) / m) * lisse((LONG - RAMPE - s) / m); };
export const couvert = (a, b) => [a, b].every(q => { const [s] = rep(q[0], q[1]); return s > 85 && s < LONG - 85; });
const MUR = 0.3, EXT = LA + W / 2, INT = LB - W / 2, M0 = LA - W / 2, M1 = LB + W / 2, DEB = 13;
const colliders = []; { // garde-corps vus de la rue ; dans la fosse, c'est la chaussee qui retient les voitures
  const boite = (s0, s1, l0, l1) => { const p = [pt(s0, l0), pt(s1, l0), pt(s1, l1), pt(s0, l1)], x = p.map(q => q[0]), z = p.map(q => q[1]); colliders.push({ pts: p, top: 0.95, minx: Math.min(...x), maxx: Math.max(...x), minz: Math.min(...z), maxz: Math.max(...z), c: pt((s0 + s1) / 2, (l0 + l1) / 2) }); };
  for (const [a, b] of [[DEB, RAMPE], [LONG - RAMPE, LONG - DEB]]) for (let s = a; s < b - 1; s += 25) { const e = Math.min(b, s + 25); boite(s, e, EXT, EXT + MUR); boite(s, e, INT - MUR, INT); boite(s, e, M1, M0); }
}
export const colsTunnel = (gx, gz, cellOf) => colliders.filter(c => cellOf(c.c[0]) === gx && cellOf(c.c[1]) === gz);
export function percer(THREE, mats) { // y compris l'ombre des immeubles, posee a plat au niveau de la rue
  // le sol s'efface au-dessus des rampes
  for (const m of mats) { if (!m) continue; const av = m.onBeforeCompile, cle = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) { av.call(this, sh, r);
      sh.vertexShader = 'varying vec2 vTun;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vTun = (modelMatrix * vec4(transformed, 1.)).xz;');
      sh.fragmentShader = 'varying vec2 vTun;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { vec2 d = vTun - vec2(${A0[0].toFixed(2)}, ${A0[1].toFixed(2)}); float s = dot(d, vec2(${U[0].toFixed(6)}, ${U[1].toFixed(6)})), l = dot(d, vec2(${N[0].toFixed(6)}, ${N[1].toFixed(6)}));
          if (l < ${EXT.toFixed(2)} && l > ${INT.toFixed(2)} && ((s > ${DEB.toFixed(1)} && s < ${RAMPE.toFixed(1)}) || (s > ${(LONG - RAMPE).toFixed(1)} && s < ${(LONG - DEB).toFixed(1)}))) discard; }`); };
    m.customProgramCacheKey = () => cle + '|tun'; m.needsUpdate = true; }
}
export function creerTunnel({ THREE, scene, beton, canvasTex, sun, hemi }) {
  const G = new THREE.Group(), B = { p: [], n: [], u: [], c: [] };
  const quad = (a, b, c, d, n, col, uv) => { for (const [v, k] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { B.p.push(...v); B.n.push(...n); B.u.push(...uv[k]); B.c.push(col.r, col.g, col.b); } };
  const P = (s, l, y) => { const [x, z] = pt(s, l); return [x, y, z]; }, gris = new THREE.Color(0xb9b2a6), clair = new THREE.Color(0xd6d0c4), rouge = new THREE.Color(0xa83a32), blanc = new THREE.Color(0xe9e5da);
  // face verticale le long de la route, tournee vers +l (sg 1) ou -l (sg -1)
  const paroi = (s0, s1, l, y0, y1, sg, col) => { const n = [N[0] * sg, 0, N[1] * sg], q = [P(s0, l, y0(s0)), P(s1, l, y0(s1)), P(s1, l, y1), P(s0, l, y1)], uv = [[s0 / 5, 0], [s1 / 5, 0], [s1 / 5, .8], [s0 / 5, .8]]; sg > 0 ? quad(q[3], q[2], q[1], q[0], n, col, [uv[3], uv[2], uv[1], uv[0]]) : quad(q[0], q[1], q[2], q[3], n, col, uv); };
  const plat = (s0, s1, l0, l1, y, col) => quad(P(s0, l0, y), P(s0, l1, y), P(s1, l1, y), P(s1, l0, y), [0, 1, 0], col, [[s0 / 5, 0], [s0 / 5, .1], [s1 / 5, .1], [s1 / 5, 0]]);
  const bout = (s, l0, l1, y0, y1, sg, col) => { const n = [U[0] * sg, 0, U[1] * sg], q = [P(s, l0, y0), P(s, l1, y0), P(s, l1, y1), P(s, l0, y1)], uv = [[l0 / 5, 0], [l1 / 5, 0], [l1 / 5, .4], [l0 / 5, .4]]; sg > 0 ? quad(q[3], q[2], q[1], q[0], n, col, [uv[3], uv[2], uv[1], uv[0]]) : quad(q[0], q[1], q[2], q[3], n, col, uv); };
  const bas = s => fond(s), zero = () => 0;
  for (const [a, b] of [[DEB, RAMPE], [LONG - RAMPE, LONG - DEB]]) {
    for (let s = a; s < b - 0.1; s += 5) { const e = Math.min(b, s + 5), tour = Math.round(s / 5) & 1 ? rouge : blanc;
      paroi(s, e, EXT, bas, 0.95, -1, gris); paroi(s, e, EXT + MUR, zero, 0.95, 1, clair); plat(s, e, EXT, EXT + MUR, 0.95, tour);
      paroi(s, e, INT, bas, 0.95, 1, gris); paroi(s, e, INT - MUR, zero, 0.95, -1, clair); plat(s, e, INT - MUR, INT, 0.95, tour);
      paroi(s, e, M0, bas, 0.95, 1, gris); paroi(s, e, M1, bas, 0.95, -1, gris); plat(s, e, M1, M0, 0.95, tour); }
    for (const [l0, l1] of [[EXT, EXT + MUR], [INT - MUR, INT], [M1, M0]]) { bout(a, l0, l1, 0, 0.95, -1, blanc); bout(b, l0, l1, 0, 0.95, 1, blanc); }
  }
  for (const [s, sg] of [[RAMPE, -1], [LONG - RAMPE, 1]]) { bout(s, INT, EXT, PLAFOND, 1.25, sg, clair); bout(s - sg * 0.4, INT, EXT, 0, 1.25, -sg, clair); plat(Math.min(s, s - sg * 0.4), Math.max(s, s - sg * 0.4), INT, EXT, 1.25, blanc); }
  const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', B.p, 3], ['normal', B.n, 3], ['uv', B.u, 2], ['color', B.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93, side: THREE.DoubleSide }); // beton banche : joints, trous de banche, coulures verticales, sable au pied
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec3 vB, vBn;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vB = transformed; vBn = normal;');
    sh.fragmentShader = `varying vec3 vB, vBn;
      float th(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float tn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(th(i), th(i + vec2(1, 0)), f.x), mix(th(i + vec2(0, 1)), th(i + 1.), f.x), f.y); }\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float s = dot(vB.xz - vec2(${A0[0].toFixed(2)}, ${A0[1].toFixed(2)}), vec2(${U[0].toFixed(5)}, ${U[1].toFixed(5)})), y = vB.y; vec2 q = vec2(s, y); float g = tn(q * .35) * .55 + tn(q * 1.7) * .3 + tn(q * 7.) * .15;
        diffuseColor.rgb *= .62 + g * .7; if (abs(vBn.y) < .5) {
          vec2 w = fwidth(q) + .012; float j = max(smoothstep(w.x, 0., abs(mod(s, 3.) - 1.5)), smoothstep(w.y, 0., abs(mod(y + .4, 1.45) - .72))); diffuseColor.rgb *= 1. - .38 * j;
          vec2 t = vec2(mod(s, 1.5) - .75, mod(y + .4, 1.45) - .36); diffuseColor.rgb *= 1. - .5 * smoothstep(.05, .03, length(t));
          float c = smoothstep(.5, .8, tn(vec2(s * 1.3, y * .14 + 3.))) * smoothstep(-5.5, .6, y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .11, .095), c * .6); } }`); }; const murs = new THREE.Mesh(g, mat); murs.receiveShadow = true; G.add(murs);
  // interieur : eclaire par ses plafonniers, independant du soleil
  const I = { p: [], a: [] }, tube = (c) => { const l0 = c - W / 2, l1 = c + W / 2; for (const [s, e] of [[85.5, RAMPE], [LONG - RAMPE, LONG - 85.5]]) for (const i of [0, 1, 2, 0, 2, 3]) { const [S, l] = [[s, l0], [s, l1], [e, l1], [e, l0]][i]; I.p.push(...P(S, l, fond(S) + 0.29)); I.a.push(S, l - c, 0.3, 0); } for (let s = RAMPE; s < LONG - RAMPE; s += 4) { const e = Math.min(LONG - RAMPE, s + 4);
    const f = (q, k) => { for (const i of [0, 1, 2, 0, 2, 3]) { const [S, l, y] = q[i]; I.p.push(...P(S, l, y)); I.a.push(S, l - c, y - fond(S), k); } }, h = 0.3;
    f([[s, l0, fond(s) + h], [s, l1, fond(s) + h], [e, l1, fond(e) + h], [e, l0, fond(e) + h]], 0); f([[s, l0, PLAFOND], [e, l0, PLAFOND], [e, l1, PLAFOND], [s, l1, PLAFOND]], 2);
    f([[s, l0, fond(s)], [e, l0, fond(e)], [e, l0, PLAFOND], [s, l0, PLAFOND]], 1); f([[s, l1, fond(s)], [s, l1, PLAFOND], [e, l1, PLAFOND], [e, l1, fond(e)]], 1); } };
  tube(LA); tube(LB);
  const gi = new THREE.BufferGeometry(); gi.setAttribute('position', new THREE.Float32BufferAttribute(I.p, 3)); gi.setAttribute('aT', new THREE.Float32BufferAttribute(I.a, 4));
  const uJ = { value: new THREE.Vector4(0, 0, 0, 0) }, uJ2 = { value: new THREE.Vector3() }, uSm = { value: 0 }, uJour = { value: 1 };
  const dedans = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uJ, uJ2, uJour }, vertexShader: 'attribute vec4 aT; varying vec4 vT; varying vec3 vP; void main() { vT = aT; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec4 vT; varying vec3 vP; uniform vec4 uJ; uniform vec3 uJ2; uniform float uJour;
      float h(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float fb(vec2 p) { return n(p) * .5 + n(p * 2.1) * .27 + n(p * 4.7) * .15 + n(p * 11.) * .08; }
      void main() {
        float s = vT.x, l = vT.y, y = vT.z, k = vT.w; vec3 c; float brut = fb(vec2(s * .6, l + y * 1.3)), pas = 7.5;
        float ds = mod(s, pas) - pas * .5, id = floor(s / pas), panne = step(.9, h(vec2(id, step(0., l)))), tremble = 1. - panne * .85;
        // tubes jaunes de part et d'autre du plafond ; un sur dix est en panne
        float lum = 0.; for (int i = -1; i <= 1; i++) { float d = ds - float(i) * pas; float hh = 4.7 - y; float q = 1. / (1. + (d * d * .5 + hh * hh) * .32); lum += q * (k > 1.5 ? .35 : 1.); }
        lum *= .85 + .15 * (1. - panne);
        if (k < .5) { c = vec3(.1, .098, .095) * (.65 + brut * .7); float tr = exp(-pow((abs(l) - 1.) * 1.7, 2.)); c *= 1. - tr * .3; c = mix(c, vec3(.3, .25, .18), smoothstep(3.1, 4., abs(l)) * smoothstep(.35, .7, brut) * .8);
          float ligne = smoothstep(.09, .06, abs(abs(l) - 3.55)) + smoothstep(.09, .06, abs(l)) * step(mod(s, 13.), 3.); c = mix(c, vec3(.62, .6, .55), clamp(ligne, 0., 1.) * smoothstep(.2, .45, brut)); }
        else if (k < 1.5) { c = mix(vec3(.36, .33, .29), vec3(.5, .48, .43), step(1., y) * step(y, 3.)); c *= .6 + brut * .75; float jt = smoothstep(.03, .0, abs(mod(s, 6.) - 3.)); c *= 1. - jt * .5;
          float coul = smoothstep(.52, .75, n(vec2(s * 1.1, y * .12))) * smoothstep(0., 4.5, y); c = mix(c, vec3(.13, .115, .09), coul * .75); c = mix(c, vec3(.08, .075, .07), smoothstep(1.1, .1, y) * .75);
          float b = floor(mod(s, 2.) ) ; if (y > .3 && y < .55) c = mix(b > .5 ? vec3(.5, .08, .06) : vec3(.6), c, .35 + brut * .3); }
        else { c = vec3(.3, .28, .25) * (.5 + brut * .7); }
        vec3 lampe = vec3(1., .74, .42); vec3 o = c * lampe * lum * 2.1 + c * .05;
        if (k > 1.5) { float t = smoothstep(.16, .1, abs(abs(l) - 2.3)) * smoothstep(1.05, .95, abs(ds)); o = mix(o, vec3(5.2, 3.7, 2.) * tremble, t); }
        // la lumiere du jour entre par les deux bouts
        float bord = max(0., min(s - ${RAMPE.toFixed(1)}, ${(LONG - RAMPE).toFixed(1)} - s)); o += c * vec3(1.15, 1.1, 1.) * uJour * 1.9 * exp(-bord * .16) * (k > 1.5 ? .45 : 1.);
        // phares de la voiture
        vec2 dj = vP.xz - uJ.xy; float av = dot(dj, uJ.zw), co = abs(dot(dj, vec2(-uJ.w, uJ.z))); o += c * vec3(1., .95, .85) * uJ2.x * smoothstep(1.5, 5., av) * exp(-av * .05) * smoothstep(av * .34 + 1.5, av * .12, co) * smoothstep(3.4, .4, y) * 3.;
        gl_FragColor = vec4(o, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mi = new THREE.Mesh(gi, dedans); G.add(mi);
  // eblouissement vu de l'interieur
  const lueurs = []; for (const s of [RAMPE - 0.6, LONG - RAMPE + 0.6]) for (const c of [LA, LB]) { const y0 = fond(s) + 0.2, y1 = PLAFOND, gg = new THREE.PlaneGeometry(W, y1 - y0), m = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.22), transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide })); const [x, z] = pt(s, c); m.position.set(x, (y0 + y1) / 2, z); m.rotation.y = Math.atan2(U[0], U[1]); m.renderOrder = 5; m.visible = false; G.add(m); lueurs.push(m); }
  // panneau d'entree
  const panneau = canvasTex(1024, 128, (x, w, h) => { x.fillStyle = '#14507a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f1efe6'; x.lineWidth = 7; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = '#f1efe6'; x.font = '600 62px Saira, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Tunnel de Soumbédioune', w / 2, h / 2 + 4); });
  for (const [s, c, sg] of [[RAMPE - 0.12, LA, -1], [LONG - RAMPE + 0.12, LB, 1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 0.82), new THREE.MeshStandardMaterial({ map: panneau, roughness: .6 })); const [x, z] = pt(s, c); m.position.set(x, 0.42, z); m.rotation.y = Math.atan2(U[0] * sg, U[1] * sg); G.add(m); }
  scene.add(G);
  let base = null;
  function maj(p, nuit) { // ce qui est sous terre ne recoit plus le soleil
    const [s] = rep(p.x, p.z), loin = Math.abs(s - LONG / 2) > 900 || Math.abs(rep(p.x, p.z)[1]) > 900; G.visible = !loin; const k = loin ? 0 : dansTunnel(p.x, p.z, p.y || 0);
    uJour.value = nuit ? 0.04 : 1; uJ.value.set(p.x, p.z, Math.sin(p.h), Math.cos(p.h)); uJ2.value.x = k;
    if (k > 0) { if (!base) base = { s: sun.intensity, h: hemi.intensity, e: scene.environmentIntensity, c: hemi.color.clone() }; const bat = 0.75 + 0.5 * Math.pow(0.5 + 0.5 * Math.cos((s / 7.5 - .5) * Math.PI * 2), 3);
      sun.intensity = base.s * (1 - k); hemi.intensity = base.h + (0.62 * bat - base.h) * k; scene.environmentIntensity = base.e * (1 - 0.86 * k); hemi.color.copy(base.c).lerp(new THREE.Color(0xffbe78), k); }
    else if (base) { sun.intensity = base.s; hemi.intensity = base.h; scene.environmentIntensity = base.e; hemi.color.copy(base.c); base = null; }
    for (const m of lueurs) { const d = Math.hypot(m.position.x - p.x, m.position.z - p.z), o = nuit ? 0 : k * Math.min(0.8, Math.max(0, (d - 10) / 55)); m.visible = o > 0.01; m.material.opacity = o; }
    return k;
  }
  return { maj, groupe: G };
}
