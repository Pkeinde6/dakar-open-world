import { sortiesDe } from './peinture-car.js?v=7';
// L'air devient visible : rayons du soleil a travers immeubles et arbres, et air chaud qui tremble derriere la nitro.
// Tout part de l'image deja rendue (aucun second rendu de la ville). Les rayons sont calcules en petit (1/5) puis ajoutes.
//   const air = creerAir({ THREE, renderer, camera, sunDir, relief }) ; air.dessiner(image, { nuit, nitro, joueur, temps, actif })
export function creerAir({ THREE, renderer, camera, sunDir, relief, calme = false }) {
  const plein = new THREE.PlaneGeometry(2, 2), ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), taille = new THREE.Vector2(), P = new THREE.Vector3(), F = new THREE.Vector3();
  const base = { depthTest: false, depthWrite: false, toneMapped: false };
  // ---- rayons : seul le ciel tres clair autour du soleil eclaire ; ce qui passe devant coupe le faisceau
  const mR = new THREE.ShaderMaterial({ ...base, uniforms: { t: { value: null }, s: { value: new THREE.Vector2() }, a: { value: 1 } }, vertexShader: VS, fragmentShader: `uniform sampler2D t;uniform vec2 s;uniform float a;varying vec2 u;
    void main(){ vec2 d=(s-u)*.92/14.; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),w=1.,o=0.; vec2 p=u+d*j;
      for(int i=0;i<14;i++){ vec2 q=(p-s)*vec2(a,1.); float l=dot(texture2D(t,clamp(p,.002,.998)).rgb,vec3(.3,.55,.15)); o+=smoothstep(.86,1.,l)*exp(-dot(q,q)*9.)*w; w*=.95; p+=d; }
      gl_FragColor=vec4(vec3(o/14.),1.); }` });
  const mC = new THREE.ShaderMaterial({ ...base, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, uniforms: { t: { value: rt.texture }, k: { value: 0 }, c: { value: new THREE.Color(1, 0.76, 0.46) }, p: { value: new THREE.Vector2() } }, vertexShader: VS,
    fragmentShader: `uniform sampler2D t;uniform float k;uniform vec3 c;uniform vec2 p;varying vec2 u;void main(){ float o=(texture2D(t,u).r*2.+texture2D(t,u+p).r+texture2D(t,u-p).r+texture2D(t,u+vec2(p.x,-p.y)).r+texture2D(t,u-vec2(p.x,-p.y)).r)/6.; gl_FragColor=vec4(c*min(.22,o*k),1.); }` });
  const sR = new THREE.Scene(), qR = new THREE.Mesh(plein, mR), sC = new THREE.Scene(), qC = new THREE.Mesh(plein, mC); qR.frustumCulled = qC.frustumCulled = false; sR.add(qR); sC.add(qC);
  // ---- air chaud : l'image derriere les pots est relue de travers, sans rien ajouter
  const mH = new THREE.ShaderMaterial({ ...base, transparent: true, uniforms: { t: { value: null }, f: { value: 0 }, g: { value: 1 }, x: { value: 0 }, o: { value: P } }, vertexShader: `uniform vec3 o;uniform float g;varying vec2 q;varying vec4 e;void main(){ q=position.xy; vec4 m=viewMatrix*vec4(o,1.); m.xy+=q*vec2(1.9,1.3)*g; gl_Position=projectionMatrix*m; e=gl_Position; }`,
    fragmentShader: `uniform sampler2D t;uniform float f,x;varying vec2 q;varying vec4 e;
      float h(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5);} float b(vec2 v){vec2 i=floor(v),k=fract(v);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+1.),k.x),k.y);}
      void main(){ float d=length(q); if(d>1.)discard; float a=smoothstep(1.,.25,d)*f; vec2 u=e.xy/e.w*.5+.5,v=vec2(q.x*4.,q.y*5.-x*7.); vec2 n=vec2(b(v)+.5*b(v*2.3+7.),b(v+31.)+.5*b(v*2.1+13.))-.75; gl_FragColor=vec4(texture2D(t,u+n*vec2(.015,.022)*a/max(.5,e.w*.17)).rgb,min(1.,smoothstep(0.,.2,a))); }` });
  const sH = new THREE.Scene(), qH = new THREE.Mesh(plein, mH); qH.frustumCulled = false; sH.add(qH);
  let k = 0, chaud = 0;
  return { force: () => k, couper: false, dessiner(image, { nuit, nitro, coup = 0, autres = [], joueur: j, temps, dt, actif = true }) {
    if (!image || this.couper) return; const ac = renderer.autoClear, cible = renderer.getRenderTarget(); renderer.autoClear = false;
    chaud += ((nitro || 0) - chaud) * (1 - Math.exp(-dt * (nitro > chaud ? 9 : 2.2))); // l'air reste chaud un instant apres la nitro
    // toutes les voitures qui poussent tordent l'air derriere elles ; au declenchement une onde plus large passe
    if (actif && !calme) { mH.uniforms.t.value = image; mH.uniforms.x.value = temps; const poser = (v, f, c) => { if (f < 0.03 || !v?.cfg) return; const h = sortiesDe(v.model, v.cfg.len), cote = h && h.av > 0; for (let i = 0; i < (cote ? 3 : h ? 2 : 1); i++) { const s = Math.sin(v.h), k = Math.cos(v.h), r = v.cfg.len / 2 + (cote && i ? 0.55 - h.av : 0.75), e = cote && i ? (i * 2 - 3) * (h.e + 0.12) : 0, y = i ? h.h + (cote ? 0.12 : 0) : 0.72; P.set(v.x - s * r + k * e, (v.y || 0) + y, v.z - k * r - s * e); // au toit pour les cars, le long des roues pour les taxis
      P.y += relief.actif ? relief.h(P.x, P.z) : 0; mH.uniforms.f.value = f * (1 + c * 1.4); mH.uniforms.g.value = (1 + c * 0.55) * (cote && i ? 0.5 : 1); renderer.render(sH, camera); } };
      for (const n of autres) if (n.j) { n.air = (n.air || 0) + (n.fx.force() - (n.air || 0)) * (1 - Math.exp(-dt * (n.fx.force() > (n.air || 0) ? 9 : 2.2))); poser(n.j, n.air, n.fx.impact()); } }
    camera.getWorldDirection(F); let but = 0; const face = F.dot(sunDir);
    if (!nuit && face > 0.05) { const s = mR.uniforms.s.value, v = F.copy(sunDir).multiplyScalar(500).add(camera.position).project(camera); s.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); const hors = Math.max(-s.x, s.x - 1, -s.y, s.y - 1, 0); but = Math.max(0, 1 - hors * 1.5) * Math.min(1, (face - 0.05) * 3); }
    k += (but - k) * Math.min(1, dt * 5); if (k > 0.03 && but > 0) { renderer.getDrawingBufferSize(taille); const w = Math.max(2, taille.x / 5 | 0), h = Math.max(2, taille.y / 5 | 0); if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); mC.uniforms.p.value.set(0.8 / w, 0.8 / h); }
      mR.uniforms.t.value = image; mR.uniforms.a.value = taille.x / taille.y; renderer.setRenderTarget(rt); renderer.render(sR, ortho); renderer.setRenderTarget(cible); mC.uniforms.k.value = k * 0.5; renderer.render(sC, ortho); }
    renderer.autoClear = ac;
  } };
}
