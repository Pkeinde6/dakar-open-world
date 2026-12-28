// Pluie de nuit : gouttes filees selon le vrai mouvement (chute, vent, vitesse de la camera) et bruit d'averse.
// La route mouillee est faite par usure.js (uniforme uPluie) et reflets.js ; la brume lumineuse par les halos des lampadaires.
//   const pluie = creerPluie({ THREE, scene, camera }) ; pluie.maj(dt, { actif, temps, sol, audio })
export function creerPluie({ THREE, scene, camera, calme = false }) {
  const N = calme ? 260 : 900, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]);
  g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(N * 4).map(() => Math.random()), 4)); g.instanceCount = N;
  const U = { t: { value: 0 }, cam: { value: new THREE.Vector3() }, k: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR;uniform float t,k;uniform vec3 cam;varying float a;varying vec2 q;
      void main(){ vec3 b=vec3(30.,15.,30.),v=vec3(1.6,-15.-4.*aR.w,.7),c=cameraPosition; vec3 p=aR.xyz*b+v*t; p=c+mod(p-c,b)-b*.5; p.y+=3.;
        vec3 e=p-(v-cam*.8)*.032; vec3 A=(viewMatrix*vec4(p,1.)).xyz,B=(viewMatrix*vec4(e,1.)).xyz; q=position.xy; a=0.; gl_Position=vec4(0.,0.,2.,1.); if(A.z>-1.2||B.z>-1.2)return;
        vec2 d=A.xy/-A.z-B.xy/-B.z; d=length(d)>1e-5?normalize(d):vec2(0.,1.); vec3 m=mix(A,B,position.y); m.xy+=vec2(-d.y,d.x)*position.x*max(.006,-m.z*.0013); gl_Position=projectionMatrix*vec4(m,1.);
        a=k*smoothstep(1.2,3.5,-A.z)*smoothstep(17.,9.,length(A))*(.5+.5*aR.w); }`,
    fragmentShader: 'varying float a;varying vec2 q;void main(){ float f=a*.46*(1.-q.x*q.x)*sin(3.1416*q.y); gl_FragColor=vec4(vec3(.74,.82,.95)*f,1.); }' });
  // impacts : chaque goutte qui touche le sol fait jaillir une petite couronne, un quart de seconde
  const NI = calme ? 0 : 420, gi = new THREE.InstancedBufferGeometry(); gi.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); gi.setIndex([0, 1, 2, 1, 3, 2]); gi.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(NI * 3).map(() => Math.random()), 3)); gi.instanceCount = NI;
  U.sol = { value: 0 }; const mi = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aR;uniform float t,k,sol;varying float a,u;varying vec2 q;
      void main(){ float c=t/.26+aR.z*7.,n=floor(c); u=fract(c); vec2 b=vec2(26.),o=fract(aR.xy+vec2(.7548,.5698)*n)*b,p=cameraPosition.xz+mod(o-cameraPosition.xz,b)-b*.5; vec4 v=viewMatrix*vec4(p.x,sol+.02,p.y,1.); q=position.xy; float d=-v.z; v.xy+=q*vec2(.035+.05*u,.02+.055*sin(3.14*u)); a=k*smoothstep(2.,4.,d)*smoothstep(13.,8.,d)*(1.-u); gl_Position=a<.01?vec4(0.,0.,2.,1.):projectionMatrix*v; }`,
    fragmentShader: 'varying float a,u;varying vec2 q;void main(){ float x=abs(q.x),f=exp(-q.y*4.)*smoothstep(1.,.2,x)*.8+exp(-pow((x-.25-.5*q.y)*7.,2.))*smoothstep(1.,.4,q.y); gl_FragColor=vec4(vec3(.8,.84,.92)*f*a*.5,1.); }' });
  const imp = new THREE.Mesh(gi, mi); imp.frustumCulled = false; imp.renderOrder = 6; imp.visible = false; scene.add(imp);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 9; m.visible = false; scene.add(m); const av = new THREE.Vector3(), v = new THREE.Vector3(); let son = null;
  function bruit(ac) { const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l += (w - l) * 0.45; d[i] = l * 0.8 + (Math.random() < 0.0009 ? w * 0.9 : 0); } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = b; s.loop = true; s.loopEnd = 3 - 4000 / ac.sampleRate; f.type = 'highpass'; f.frequency.value = 700; k.gain.value = 0; s.connect(f).connect(k).connect(ac.destination); s.start(); return k.gain; }
  return { maj(dt, { actif, temps, sol, audio, muet }) {
    U.k.value += ((actif ? 1 : 0) - U.k.value) * Math.min(1, dt * 2); m.visible = imp.visible = U.k.value > 0.02; U.sol.value = sol; if (actif && audio && !son) son = bruit(audio); if (son) son.value = muet ? 0 : 0.05 * U.k.value; if (!m.visible) { av.copy(camera.position); return; }
    U.t.value = temps % 600; v.copy(camera.position).sub(av).divideScalar(Math.max(dt, 1e-3)); av.copy(camera.position); if (v.length() > 160) v.set(0, 0, 0); U.cam.value.lerp(v, 0.4); } };
}
