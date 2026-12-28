// Sensation de vitesse : etincelles, poussiere qui file, flou sur les bords, trainees des feux.
// Principe commun : chaque trait est la trace laissee pendant le temps de pose d'une camera (position
// moins mouvement relatif), donc sa longueur et son sens viennent du vrai mouvement, pas d'un dessin plaque.
export function creerVitesse({ THREE, renderer, scene, camera, calme = false }) {
  const U = { t: { value: 0 }, cam: { value: new THREE.Vector3() }, px: { value: 0.001 }, k: { value: 0 }, sol: { value: 0 }, n: { value: 0 } };
  const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); return g; };
  const ruban = `vec4 trait(vec3 a,vec3 b,float w){ // quad entre deux points, toujours face a la camera
    vec3 p=(viewMatrix*vec4(a,1.)).xyz,q=(viewMatrix*vec4(b,1.)).xyz; if(q.z>-.15)q=mix(p,q,clamp((-.15-p.z)/min(-.0001,p.z-q.z)*-1.,0.,1.));
    vec3 m=mix(p,q,position.y); vec2 d=p.xy/max(.1,-p.z)-q.xy/max(.1,-q.z); d=length(d)>1e-5?normalize(d):vec2(0.,1.);
    m.xy+=vec2(-d.y,d.x)*position.x*max(w,-m.z*px); return projectionMatrix*vec4(m,1.); }`;
  const melange = { transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

  // ---- etincelles : metal chauffe a blanc qui refroidit, retombe et rebondit une fois
  const N = 260, gE = quad(), aO = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aV = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aS = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  for (let i = 0; i < N; i++) aO.setW(i, -99); aO.usage = aV.usage = aS.usage = THREE.DynamicDrawUsage; gE.setAttribute('aO', aO); gE.setAttribute('aV', aV); gE.setAttribute('aS', aS); gE.instanceCount = N;
  const mE = new THREE.ShaderMaterial({ ...melange, uniforms: U, vertexShader: `attribute vec4 aO,aV;attribute float aS;uniform float t,px;uniform vec3 cam;varying float vA,vY,vX;${ruban}
    vec3 ou(float s){ float e=(1.-exp(-.9*s))/.9; vec3 p=vec3(aO.x+aV.x*e,0.,aO.z+aV.z*e); float h=max(0.,aO.y-aS),g=9.8,i=(aV.y+sqrt(aV.y*aV.y+2.*g*h))/g;
      if(s<i)p.y=aO.y+aV.y*s-.5*g*s*s; else{ float r=s-i,u=.36*(g*i-aV.y); p.y=aS+max(0.,u*r-.5*g*r*r); } p.y=max(p.y,aS+.012); return p; }
    void main(){ float s=t-aO.w; vA=s/aV.w; vY=position.y; vX=position.x; if(s<0.||vA>1.){gl_Position=vec4(0.,0.,2.,1.);return;}
      float pose=min(s,.034); gl_Position=trait(ou(s),ou(s-pose)+cam*pose,.011*(1.-vA*.6)); }`,
  fragmentShader: `varying float vA,vY,vX;void main(){ float a=(1.-smoothstep(.55,1.,vA))*(1.-vY*vY)*(1.-vX*vX*.55);
      vec3 c=mix(vec3(1.,.95,.78),mix(vec3(1.,.55,.12),vec3(.75,.12,.02),smoothstep(.45,1.,vA)),smoothstep(.02,.42,vA+vY*.25)); gl_FragColor=vec4(c*a*1.35,a*.55);
      #include <colorspace_fragment>
    }` }), etin = new THREE.Mesh(gE, mE); etin.frustumCulled = false; etin.renderOrder = 8; etin.visible = false; scene.add(etin);
  let iE = 0, finE = 0, modif = false;
  // gerbe : point, sol, vitesse du vehicule, direction de projection, nombre, force
  function etincelles(x, y, z, sol, vx, vz, dx, dz, n, force = 8) {
    const t = U.t.value; for (let i = 0; i < n; i++) {
      iE = (iE + 1) % N; const r = Math.random(), f = force * (0.25 + 0.95 * r * r), a = (Math.random() - 0.5) * 1.5, c = Math.cos(a), s = Math.sin(a), garde = 0.35 + Math.random() * 0.4, vie = 0.22 + Math.random() * Math.random() * 1.1;
      aO.setXYZW(iE, x + (Math.random() - 0.5) * 0.25, y + (Math.random() - 0.5) * 0.15, z + (Math.random() - 0.5) * 0.25, t - Math.random() * 0.02);
      aV.setXYZW(iE, vx * garde + (dx * c - dz * s) * f, 0.4 + Math.random() * f * 0.45, vz * garde + (dx * s + dz * c) * f, vie); aS.setX(iE, sol + 0.01); finE = Math.max(finE, t + vie);
    } modif = etin.visible = true;
  }
  // ---- debris d'un choc : verre, plastique noir, tole a la couleur de la voiture, metal nu, fragments encore rouges. Ils tournent, retombent, rebondissent.
  const ND = 320, gD = new THREE.InstancedBufferGeometry(); gD.setAttribute('position', new THREE.Float32BufferAttribute([-1, -0.6, 0, 1, -0.8, 0.12, 0.2, 1, -0.08, -1, -0.6, 0, 0.2, 1, -0.08, -0.9, 0.5, 0.1], 3)); const dO = new THREE.InstancedBufferAttribute(new Float32Array(ND * 4), 4), dV = new THREE.InstancedBufferAttribute(new Float32Array(ND * 4), 4), dK = new THREE.InstancedBufferAttribute(new Float32Array(ND * 4), 4), dC = new THREE.InstancedBufferAttribute(new Float32Array(ND * 4), 4); for (let i = 0; i < ND; i++) dO.setW(i, -99); for (const [n, a] of [['aO', dO], ['aV', dV], ['aK', dK], ['aC', dC]]) { a.usage = THREE.DynamicDrawUsage; gD.setAttribute(n, a); } gD.instanceCount = ND;
  const debris = new THREE.Mesh(gD, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: U.t }, vertexShader: `attribute vec4 aO,aV,aK,aC;uniform float t;varying vec3 N,P,C;varying float k,ch;
    void main(){ float s=t-aO.w,vie=4.5+aK.z*3.; k=aK.x; C=aC.rgb; ch=k>3.5?exp(-s*1.7):0.; if(s<0.||s>vie){gl_Position=vec4(0.,0.,2.,1.);return;} float h=max(.02,aO.y-aV.w),g=9.8,i=(aV.y+sqrt(aV.y*aV.y+2.*g*h))/g,e=(1.-exp(-1.3*s))/1.3; vec3 p=vec3(aO.x+aV.x*e,0.,aO.z+aV.z*e); float r=s-i,u=.3*(g*i-aV.y),r2=2.*u/g; p.y=s<i?aO.y+aV.y*s-.5*g*s*s:aV.w+.03+max(0.,u*min(r,r2)-.5*g*min(r,r2)*min(r,r2));
      float a=(min(s,i+r2))*(7.+aK.w*16.)+aK.w*6.,b=a*.7+aK.z*5.; vec3 q=position*aK.y*vec3(1.,aC.w,1.); q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz; q.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xz; N=vec3(sin(b)*cos(a),sin(a),cos(b)*cos(a)); P=p+q; q*=1.-smoothstep(vie-.4,vie,s); gl_Position=projectionMatrix*viewMatrix*vec4(p+q,1.); }`,
  fragmentShader: `varying vec3 N,P,C;varying float k,ch;void main(){ vec3 n=normalize(N),e=normalize(cameraPosition-P); if(dot(n,e)<0.)n=-n; vec3 L=normalize(vec3(.45,.75,.3)); float d=.35+.65*max(0.,dot(n,L)),s=pow(max(0.,dot(n,normalize(L+e))),40.);
      vec3 c=k<.5?vec3(.62,.7,.72)*(.7+.9*d)+s*5.:C*d+s*(k<1.5?.35:k<2.5?1.2:2.2); c+=vec3(2.6,.55,.06)*ch*ch+vec3(1.,.8,.4)*pow(ch,6.); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` })); debris.frustumCulled = false; debris.visible = false; scene.add(debris); let iD = 0, finD = 0; const teinte = new THREE.Color(0xb01018), tC = new THREE.Color();
  function eparpiller(x, y, z, force, autre = null) {
    if (force < 3) return; const t = U.t.value, energie = Math.min(1, force * force / 420), n = Math.round(5 + 105 * energie), plaques = Math.min(7, Math.round(energie * 9)), R = Math.random;
    for (let i = 0; i < n; i++) {
      iD = (iD + 1) % ND; const grande = i < plaques, q = grande ? (i % 3 === 0 ? 0.4 : 0.6) : R(), sorte = q < 0.26 ? 0 : q < 0.5 ? 1 : q < 0.76 ? 2 : q < 0.92 || force < 9 ? 3 : 4, gerbe = force > 9 && i % 3 === 0 ? 1 : 0, a = R() * 6.283, f = (0.6 + R() * 1.6) * Math.min(5.5, 1.4 + force * 0.32) * (sorte === 2 ? 0.75 : 1);
      if (sorte === 1) tC.setRGB(0.018, 0.018, 0.02); else if (sorte === 2) { tC.copy(autre && i & 1 ? autre : teinte).multiplyScalar(0.8 + R() * 0.4); } else if (sorte === 3) tC.setRGB(0.36, 0.36, 0.37).multiplyScalar(0.6 + R() * 0.7); else tC.setRGB(0.1, 0.07, 0.06);
      dO.setXYZW(iD, x + (R() - 0.5) * 0.7, y + R() * 0.35, z + (R() - 0.5) * 0.7, t); dV.setXYZW(iD, rel.x * 0.45 + Math.cos(a) * f, 1.4 + R() * Math.min(5, force * 0.5) + gerbe * (1.2 + R() * 2.2), rel.z * 0.45 + Math.sin(a) * f, U.sol.value + 0.02);
      dK.setXYZW(iD, sorte, grande ? 0.2 + R() * 0.2 : sorte === 0 ? 0.02 + R() * 0.04 : sorte === 4 ? 0.02 + R() * 0.03 : (sorte === 2 && R() < 0.22 ? 0.15 + R() * 0.12 : 0.035 + R() * R() * 0.12), R(), R()); dC.setXYZW(iD, tC.r, tC.g, tC.b, grande ? 0.35 + R() * 0.4 : sorte === 0 ? 1 : 0.3 + R() * 0.9);
    } for (const a of [dO, dV, dK, dC]) a.needsUpdate = true; finD = t + 8; debris.visible = true;
  }
  // ---- feu et fumee : boules animees, blanches puis orange puis suie. Une gerbe sur un gros choc, un filet continu quand le moteur brule.
  const NF = 64, gF = new THREE.InstancedBufferGeometry(); gF.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); gF.setIndex([0, 1, 2, 1, 3, 2]); const fO = new THREE.InstancedBufferAttribute(new Float32Array(NF * 4), 4), fV = new THREE.InstancedBufferAttribute(new Float32Array(NF * 4), 4), fS = new THREE.InstancedBufferAttribute(new Float32Array(NF * 3), 3); for (let i = 0; i < NF; i++) fO.setW(i, -99); for (const [n, a] of [['aO', fO], ['aV', fV], ['aS', fS]]) { a.usage = THREE.DynamicDrawUsage; gF.setAttribute(n, a); } gF.instanceCount = NF;
  const brasier = new THREE.Mesh(gF, new THREE.ShaderMaterial({ ...melange, uniforms: { t: U.t }, vertexShader: `attribute vec4 aO,aV;attribute vec3 aS;uniform float t;varying vec2 q;varying float A,g,m;
    void main(){ float s=t-aO.w; A=s/aV.w; g=aS.y; m=aS.z; q=position.xy; if(s<0.||A>1.){gl_Position=vec4(0.,0.,2.,1.);return;} float e=(1.-exp(-2.2*s))/2.2; vec4 v=viewMatrix*vec4(aO.xyz+aV.xyz*e+vec3(0.,.55*s*s,0.),1.); float r=aS.x*(.45+1.5*sqrt(A))*mix(1.,1.5,m*A),a=g*6.28+s*(g-.5)*2.; v.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*q*r; v.z+=.25; gl_Position=projectionMatrix*v; }`,
  fragmentShader: `uniform float t;varying vec2 q;varying float A,g,m; float h(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5);} float b(vec2 v){vec2 i=floor(v),k=fract(v);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+1.),k.x),k.y);}
    void main(){ float d=length(q),n=b(q*2.1+g*31.+vec2(0.,-t*1.6))*.62+b(q*4.7-g*17.+vec2(0.,-t*2.7))*.38, f=1.-smoothstep(.12,.98,d+(n-.5)*.75); if(f<.01)discard; float T=(1.-A*mix(1.15,2.6,m))*(.55+n*.75)*f*1.5; // temperature
      vec3 c=mix(vec3(.7,.05,.01),vec3(1.,.36,.04),smoothstep(.15,.5,T)); c=mix(c,vec3(1.,.88,.5),smoothstep(.55,1.05,T)); float chaud=smoothstep(.06,.34,T), suie=f*(1.-A)*(1.-A)*mix(.22,.5,m)*smoothstep(.02,.2,A); gl_FragColor=vec4(c*chaud*f*2.1+vec3(.035,.032,.03)*suie,max(suie,chaud*f*.35));
      #include <colorspace_fragment>
    }` })); brasier.frustumCulled = false; brasier.renderOrder = 8; brasier.visible = false; scene.add(brasier); let iF = 0, finF = 0;
  function feu(x, y, z, vx, vz, n = 1, taille = 0.5, fumee = 0.4) { const t = U.t.value, R = Math.random; for (let i = 0; i < n; i++) { iF = (iF + 1) % NF; const a = R() * 6.283, f = R() * taille * 3.2, vie = 0.35 + R() * 0.5 + fumee * 0.7; fO.setXYZW(iF, x + (R() - 0.5) * taille * 0.7, y + (R() - 0.3) * taille * 0.5, z + (R() - 0.5) * taille * 0.7, t - R() * 0.03); fV.setXYZW(iF, vx + Math.cos(a) * f, 0.6 + R() * 1.8 * taille, vz + Math.sin(a) * f, vie); fS.setXYZ(iF, taille * (0.55 + R() * 0.7), R(), R() < fumee ? 1 : 0); finF = Math.max(finF, t + vie); } fO.needsUpdate = fV.needsUpdate = fS.needsUpdate = true; brasier.visible = true; }
  // ---- vent : filets d'air qui longent la caisse, se pincent derriere elle et ondulent ; ils apparaissent vers 110 km/h
  const NV = 20, SV = 14, gV = new THREE.InstancedBufferGeometry(), vP = [], vI = []; for (let i = 0; i <= SV; i++) { vP.push(-1, i / SV, 0, 1, i / SV, 0); if (i < SV) { const e = i * 2; vI.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } } gV.setAttribute('position', new THREE.Float32BufferAttribute(vP, 3)); gV.setIndex(vI); gV.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(NV * 4).map(() => Math.random()), 4)); gV.instanceCount = NV;
  const vent = new THREE.Mesh(gV, new THREE.ShaderMaterial({ ...melange, uniforms: { t: U.t, k: { value: 0 }, cy: { value: 0 }, O: { value: new THREE.Vector3() }, D: { value: new THREE.Vector2() }, T: { value: new THREE.Vector3(1, 2, 1.3) } }, vertexShader: `attribute vec4 aR;uniform float k,cy;uniform vec3 O,T;uniform vec2 D;varying vec2 q;varying float al;
    vec3 ou(float u,float id){ float haut=step(.62,aR.x),sd=mod(id,2.)*2.-1.,z=mix(T.y*1.02,-T.y-3.4,u),ar=smoothstep(-T.y*.75,-T.y-3.,z),av=smoothstep(T.y*1.05,T.y*.55,z),on=sin(z*.9+cy*5.+id*2.4)*ar*.05;
      float x=haut>.5?sd*(.62+.3*aR.y)*T.x:sd*(T.x*mix(.72,1.05,av)+.05+aR.y*.1-ar*T.x*.42)+on, y=haut>.5?mix(.62,T.z+.07,smoothstep(T.y*.8,T.y*.05,z))-ar*.55+on*.6:.32+aR.z*.62+ar*.12+on*.5; return O+vec3(D.y*x+D.x*z,y,-D.x*x+D.y*z); }
    void main(){ float id=float(gl_InstanceID); if(id<1.5){ float s=id*2.-1.,u=position.y; q=position.xy; vec3 a=O+vec3(D.y*s*T.x*.84,T.z*.66+.05*sin(cy*7.+u*5.)*u,-D.x*s*T.x*.84)-vec3(D.x,0.,D.y)*(T.y*.9+u*4.6),b=a-vec3(D.x,0.,D.y)*.3; vec3 A=(viewMatrix*vec4(a,1.)).xyz,B=(viewMatrix*vec4(b,1.)).xyz; if(A.z>-.6){gl_Position=vec4(0.,0.,2.,1.);return;} vec2 d=normalize(B.xy/-B.z-A.xy/-A.z+vec2(1e-5)); A.xy+=vec2(-d.y,d.x)*q.x*(.02+.075*u); al=smoothstep(.35,1.,k)*.62*(1.-u)*(.75+.25*sin(cy*23.+u*9.)); q.y=.35+.3*u; gl_Position=projectionMatrix*vec4(A,1.); return; } float tete=fract(cy*(.7+aR.w*.5)+aR.y*7.)*1.5-.25,lg=.2+aR.w*.2,u=clamp(tete-lg*(1.-position.y),0.,1.); q=position.xy; vec3 a=ou(u,id),b=ou(min(1.,u+.02),id); vec3 A=(viewMatrix*vec4(a,1.)).xyz,B=(viewMatrix*vec4(b,1.)).xyz; if(A.z>-.6||k<.02){gl_Position=vec4(0.,0.,2.,1.);return;} vec2 d=B.xy/-B.z-A.xy/-A.z; d=length(d)>1e-5?normalize(d):vec2(0.,1.);
      A.xy+=vec2(-d.y,d.x)*q.x*max(.011,.0016*-A.z); al=k*.75*smoothstep(0.,.06,u)*(1.-smoothstep(.72,1.,u))*step(.001,tete)*mix(.45,1.,aR.z); gl_Position=projectionMatrix*vec4(A,1.); }`,
  fragmentShader: `varying vec2 q;varying float al;void main(){ float a=al*(1.-q.x*q.x)*sin(3.1416*pow(q.y,1.6))*.5; gl_FragColor=vec4(vec3(.95,.98,1.)*a,a*.55); }` })); vent.frustumCulled = false; vent.renderOrder = 7; vent.visible = false; scene.add(vent);
  // ---- eclair bref au point de contact
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d'), dg = c2.createRadialGradient(32, 32, 0, 32, 32, 32); dg.addColorStop(0, '#fff'); dg.addColorStop(0.18, 'rgba(255,214,150,.9)'); dg.addColorStop(0.5, 'rgba(255,140,50,.22)'); dg.addColorStop(1, 'rgba(255,110,20,0)'); c2.fillStyle = dg; c2.fillRect(0, 0, 64, 64);
  const lueur = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true })); lueur.visible = false; lueur.renderOrder = 9; scene.add(lueur); let tL = 0, fL = 1;
  const avant = new THREE.Vector3(), rel = new THREE.Vector3();
  function eclair(x, y, z, force, autre = null) { eparpiller(x, y, z, force, autre); } // pas d'explosion : seulement ce que le choc arrache

  // ---- poussiere et sable fin en suspension : defile autour de la camera
  const NP = 150, gP = quad(), aR = new Float32Array(NP * 3).map(() => Math.random()); gP.setAttribute('aR', new THREE.InstancedBufferAttribute(aR, 3)); gP.instanceCount = NP;
  const mP = new THREE.ShaderMaterial({ ...melange, uniforms: U, vertexShader: `attribute vec3 aR;uniform float t,px,k,sol;uniform vec3 cam;varying float vA,vY,vX;${ruban}
    void main(){ vec3 b=vec3(34.,1.05,44.),c=vec3(cameraPosition.x,sol,cameraPosition.z); vec3 p=vec3(c.x+mod(aR.x*b.x-c.x,b.x)-b.x*.5,sol+.06+aR.y*aR.y*b.y,c.z+mod(aR.z*b.z-c.z,b.z)-b.z*.5);
      vec3 v=(viewMatrix*vec4(p,1.)).xyz; float d=-v.z; vA=smoothstep(4.,9.,d)*(1.-smoothstep(15.,22.,length(v)))*smoothstep(.9,3.2,abs(v.x))*k; vY=position.y; vX=position.x;
      gl_Position=vA<.01?vec4(0.,0.,2.,1.):trait(p,p+cam*.026,.006); }`,
  fragmentShader: `varying float vA,vY,vX;void main(){ float a=vA*.32*sin(3.1416*vY)*(1.-vX*vX); gl_FragColor=vec4(vec3(1.,.95,.86)*a,a*.7);
      #include <colorspace_fragment>
    }` }), poudre = new THREE.Mesh(gP, mP); poudre.frustumCulled = false; poudre.renderOrder = 7; poudre.visible = false; scene.add(poudre);

  // ---- flou d'objectif sur les bords : le centre et la voiture restent nets
  const scF = new THREE.Scene(), camF = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), zF = new THREE.Vector2(), taille = new THREE.Vector2(); let ft = null;
  const mF = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, toneMapped: false, side: THREE.DoubleSide, uniforms: { t: { value: null }, tp: U.t, asp: { value: 1.6 }, r0: { value: .5 }, k: { value: 0 }, n: U.n, cA: { value: new THREE.Color(0xff3a12) }, cB: { value: new THREE.Color(0xffb020) }, c: { value: new THREE.Vector2(0, 0.06) } },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D t;uniform float k,n,tp,asp,r0;uniform vec2 c;uniform vec3 cA,cB;varying vec2 p;void main(){ vec2 q=p-c; float d=length(q*vec2(1.,.9)),a=smoothstep(r0,max(1.1,r0+.45),d); vec2 u=p*.5+.5,s=-q*.5*mix(.12,.19,n)*k*a;
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 o=vec3(0.); for(int i=0;i<10;i++){ float f=(float(i)+j)/10.; o+=texture2D(t,u+s*f*(1.+.0)).rgb; } o/=10.;
      vec3 bo=mix(cB,cA,smoothstep(-.75,.75,p.x))*n*.2*pow(smoothstep(.55,1.45,length(p*vec2(1.,.92)+vec2(0.,.12))),1.3)*smoothstep(.55,-.7,p.y); gl_FragColor=vec4((o*(1.-.1*n*a)+bo)*(1.-.16*a*k),min(1.,a*4.)*min(1.,k*2.5)); }` });
  { const pos = [], idx = [], n = 32; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c), Math.abs(s)); pos.push(c * 0.42, s * 0.42 + 0.06, 0, c * q, s * q, 0); if (i < n) { const e = i * 2; idx.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, mF); m.frustumCulled = false; scF.add(m); }
  let r0 = 0.5; const coin = new THREE.Vector3();
  function flou(copie = null) { // a appeler juste apres le rendu de l'image
    const k = U.k.value; if (calme || k < 0.05) return; renderer.getDrawingBufferSize(taille);
    if (copie) mF.uniforms.t.value = copie; else if (!ft || ft.image.width !== taille.x || ft.image.height !== taille.y) { ft?.dispose(); ft = new THREE.FramebufferTexture(taille.x, taille.y); ft.minFilter = ft.magFilter = THREE.LinearFilter; mF.uniforms.t.value = ft; }
    mF.uniforms.k.value = k; mF.uniforms.r0.value = r0; mF.uniforms.asp.value = taille.x / taille.y; if (!copie) renderer.copyFramebufferToTexture(zF, ft); const a = renderer.autoClear; renderer.autoClear = false; renderer.render(scF, camF); renderer.autoClear = a;
  }
  // ---- vibration de la camera : haute frequence, quelques milliemes de radian
  function vibrer(cam, t) { if (calme) return; const k = U.k.value; if (k < 0.05) return; const a = 0.0016 * k * k + 0.0006 * k; cam.rotateX((Math.sin(t * 71) + Math.sin(t * 113.7) * 0.6) * a); cam.rotateY((Math.sin(t * 59.3 + 2) + Math.sin(t * 97.1)) * a * 0.6); }

  function maj(dt, { temps, vitesse, nitro, sol, actif, voiture }) {
    U.t.value = temps; U.sol.value = sol; U.px.value = 0.62 * Math.tan(camera.fov * Math.PI / 360) * 2 / renderer.domElement.height;
    rel.copy(camera.position).sub(avant).divideScalar(Math.max(dt, 1e-3)); avant.copy(camera.position); if (rel.length() > 160) rel.set(0, 0, 0); U.cam.value.lerp(rel, 0.4);
    const but = actif ? Math.min(1, Math.max(0, (vitesse - 22) / 42) * 0.78 + (nitro ? 0.24 : 0)) : 0; U.n.value += ((nitro && actif ? 1 : 0) - U.n.value) * Math.min(1, dt * 7); U.k.value += (but - U.k.value) * Math.min(1, dt * 4);
    poudre.visible = !calme && U.k.value > 0.08; if (modif) { aO.needsUpdate = aV.needsUpdate = aS.needsUpdate = true; modif = false; } if (etin.visible && temps > finE) etin.visible = false; if (debris.visible && temps > finD) debris.visible = false; if (brasier.visible && temps > finF) brasier.visible = false;
    { const kv = !calme && actif && voiture ? Math.min(1, Math.max(0, (vitesse - 30) / 22)) * (nitro ? 1 : 0.7) : 0, V = vent.material.uniforms; V.k.value += (kv - V.k.value) * Math.min(1, dt * 3); vent.visible = V.k.value > 0.03 && !!voiture; if (vent.visible) { V.cy.value += dt * (0.5 + vitesse * 0.022); V.O.value.set(voiture.x, voiture.y, voiture.z); V.D.value.set(Math.sin(voiture.h), Math.cos(voiture.h)); V.T.value.set(voiture.w / 2, voiture.len / 2, voiture.toit || 1.3); } }
    if (voiture && dt > 0) { // rayon net : le coin arriere haut et le coin bas de la voiture, tels que la camera les voit
      const s = Math.sin(voiture.h), c = Math.cos(voiture.h); let m = 0.5; camera.updateMatrixWorld(); for (const l of [-1, 1]) for (const y of [0, voiture.toit || 1.3]) { coin.set(voiture.x - s * voiture.len / 2 + c * l * voiture.w / 2, voiture.y + y, voiture.z - c * voiture.len / 2 - s * l * voiture.w / 2).project(camera); if (coin.z < 1) m = Math.max(m, Math.hypot(coin.x, (coin.y - 0.06) * 0.9) + 0.04); } r0 += (Math.min(0.95, m) - r0) * Math.min(1, dt * 8); }
    if (tL > 0) { tL -= dt; const q = Math.max(0, tL / 0.13); lueur.scale.setScalar(fL * (1.3 - 0.4 * q)); lueur.material.opacity = q * q; if (tL <= 0) lueur.visible = false; }
   
  }
  return { feu, peinture: (c) => teinte.set(c), nitroCouleurs: (a, b) => { mF.uniforms.cA.value.set(a); mF.uniforms.cB.value.set(b); }, maj, etincelles, eclair, flou, vibrer, force: () => U.k.value };
}
