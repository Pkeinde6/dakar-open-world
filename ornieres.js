// Ornieres creusees en direct dans le sable : deux rubans par voiture, fond tasse et sombre, bourrelet eclaire du cote du soleil.
//   const o = creerOrnieres({ THREE, scene, sunDir }); o.suivre(cle, voiture, { hauteur, surface }, temps); o.maj(temps); o.vider();
export function creerOrnieres({ THREE, scene, sunDir }) {
  const PAR = [110, 46, 46, 46, 46, 46], DEB = []; let N = 0; for (const n of PAR) { DEB.push(N); N += n * 2; } const PAS = 1.4;
  const P = new THREE.BufferAttribute(new Float32Array(N * 12), 3), A = new THREE.BufferAttribute(new Float32Array(N * 16), 4), D = new THREE.BufferAttribute(new Float32Array(N * 8), 2), idx = []; for (let i = 0; i < N; i++) idx.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3);
  for (const a of [P, A, D]) a.setUsage(THREE.DynamicDrawUsage); A.array.fill(-999);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', P); g.setAttribute('aA', A); g.setAttribute('aD', D); g.setIndex(idx); // aA : travers (-1..1), distance, naissance, force ; aD : cote du ruban, dans le monde
  const U = { uT: { value: 0 }, uS: { value: sunDir } }, m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5,
    vertexShader: 'uniform float uT; attribute vec4 aA; attribute vec2 aD; varying vec3 vA; varying vec2 vD; varying float vF; void main(){ vA = aA.xyw; vD = aD; vec4 v = modelViewMatrix * vec4(position, 1.); float age = uT - aA.z; vF = age < 0. || age > 40. ? 0. : (1. - smoothstep(16., 40., age)) * smoothstep(150., 70., -v.z); gl_Position = vF <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * v; }',
    fragmentShader: `uniform vec3 uS; varying vec3 vA; varying vec2 vD; varying float vF; float h(float n){ return fract(sin(n * 91.7) * 43758.5); }
      void main(){ float x = vA.x + (h(floor(vA.y * 3.)) - .5) * .1, a = abs(x), fond = 1. - smoothstep(.42, .58, a), bord = smoothstep(.45, .62, a) * (1. - smoothstep(.72, 1., a));
        float cran = smoothstep(.25, .45, abs(fract(vA.y * 3.2 + a * .9) - .5)); vec2 s = normalize(uS.xz + 1e-5); float l = dot(vD, s) * sign(x); // pente du bourrelet
        float ombre = fond * (.42 + .26 * cran) + bord * max(0., -l) * .4 + fond * smoothstep(.1, .5, l * sign(x) * x + .1) * .12, clair = bord * max(0., l) * .5 + bord * .14;
        float al = max(ombre, clair) * vF * vA.z; if (al < .01) discard; gl_FragColor = vec4(ombre > clair ? vec3(.085, .055, .03) : vec3(.78, .62, .41), al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; o.visible = false; o.name = 'ornieres'; scene.add(o); const E = new Map(); let fin = -1;
  function suivre(cle, v, sol, temps) { const c = cle === 'j' ? 0 : cle + 1; if (c >= PAR.length) return; let e = E.get(c); if (!e) E.set(c, e = { n: 0, s: 0, p: null });
    const fx = Math.sin(v.h), fz = Math.cos(v.h), len = v.cfg?.len || 4.4, x = v.x - fx * len * 0.3, z = v.z - fz * len * 0.3, s = sol.surface(v.x, v.z); if ((s !== 'sec' && s !== 'mouille') || v.air > 0.05) { e.p = null; return; }
    const d = e.p ? Math.hypot(x - e.p.x, z - e.p.z) : 0; if (e.p && d < PAS) return; if (d > 14) e.p = null;
    const demi = (v.cfg?.w || 1.95) * 0.41, q = []; let dx = fx, dz = fz; if (e.p) { dx = (x - e.p.x) / d; dz = (z - e.p.z) / d; } const gl = Math.min(1, Math.abs(dx * fz - dz * fx) * 1.6), lg = 0.36 + gl * 0.42, nx = -dz, nz = dx;
    for (const k of [-1, 1]) { const cx = x - fz * demi * k, cz = z + fx * demi * k; for (const t of [-1, 1]) { const X = cx + nx * lg * t, Z = cz + nz * lg * t, y = sol.hauteur(X, Z); if (y === null) { e.p = null; return; } q.push(X, y + 0.025, Z); } }
    if (e.p) { const f = (s === 'mouille' ? 0.6 : 0.95) * (0.8 + 0.2 * gl); for (let r = 0; r < 2; r++) { const i = DEB[c] + e.n * 2 + r; for (let b = 0; b < 2; b++) for (let t = 0; t < 2; t++) { const w = i * 4 + b * 2 + t, src = b ? q : e.p.q, j = (r * 2 + t) * 3; P.setXYZ(w, src[j], src[j + 1], src[j + 2]); A.setXYZW(w, t * 2 - 1, e.s + b * d, temps, f); D.setXY(w, nx, nz); } } e.n = (e.n + 1) % PAR[c]; P.needsUpdate = A.needsUpdate = D.needsUpdate = true; fin = temps + 40; }
    e.s = (e.s + d) % 1000; e.p = { x, z, q }; }
  return { suivre, objet: o, maj(t) { U.uT.value = t; o.visible = t < fin; }, vider() { for (let i = 2; i < A.array.length; i += 4) A.array[i] = -999; A.needsUpdate = true; E.clear(); fin = -1; o.visible = false; } };
}
