// Milans noirs qui planent au-dessus de Dakar, goelands pres de la mer. Un seul dessin, tout le mouvement est dans le shader.
import * as THREE from 'three';
export function creerOiseaux({ scene, n = 14 }) {
  const p = [], tri = (...v) => p.push(...v); for (const s of [1, -1]) { tri(0, 0, -.16, s * .55, .05, -.2, 0, 0, .14, s * .55, .05, -.2, s * .5, .04, .1, 0, 0, .14, s * .55, .05, -.2, s * 1.05, .02, .06, s * .5, .04, .1); } // ailes
  tri(-.07, 0, -.1, .07, 0, -.1, 0, 0, -.42, -.07, 0, -.1, 0, 0, .3, .07, 0, -.1, 0, 0, .2, -.17, 0, .56, .17, 0, .56); // corps, tete, queue
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(n * 4).map(() => Math.random()), 4)); g.instanceCount = n;
  const U = { t: { value: 0 }, c: { value: new THREE.Vector3() }, k: { value: 1 }, mer: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, fog: false, vertexShader: `attribute vec4 aR;uniform float t,mer;uniform vec3 c;varying float d;varying vec3 col;
    void main(){ float w=(.16+.12*aR.x)*(aR.y>.5?1.:-1.),a=aR.z*6.283+t*w,r=9.+26.*aR.w; vec3 o=vec3((aR.x-.5)*150.,17.+aR.y*22.+sin(t*.3+aR.z*9.)*2.,(aR.z-.5)*150.); o.xz+=floor((c.xz-o.xz)/150.+.5)*150.;
      float bat=smoothstep(.55,.9,sin(t*.5+aR.w*20.))*sin(t*11.+aR.x*9.); vec3 q=position; q.y+=abs(q.x)*(.16+.55*bat); float s=w>0.?1.:-1.,roul=.38*s; q=vec3(q.x*cos(roul)-q.y*sin(roul),q.x*sin(roul)+q.y*cos(roul),q.z)*1.25;
      vec2 av=vec2(-sin(a),cos(a))*s,la=vec2(-av.y,av.x); o.xz+=vec2(cos(a),sin(a))*r+q.x*la-q.z*av; o.y+=q.y; col=mix(vec3(.13,.09,.06),vec3(.86,.87,.88),step(aR.x,mer)); vec4 v=viewMatrix*vec4(o,1.); d=-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: 'uniform float k;varying float d;varying vec3 col;void main(){ gl_FragColor=vec4(col*k,smoothstep(170.,90.,d)); }' })); m.frustumCulled = false; scene.add(m);
  return { maj(temps, j, nuit, mer, k) { m.visible = !nuit; U.t.value = temps % 5000; U.c.value.set(j.x, 0, j.z); U.mer.value += ((mer ? 0.75 : 0.1) - U.mer.value) * 0.01; U.k.value = k; } };
}
