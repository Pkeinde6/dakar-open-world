// Reflets sur la chaussee : on relit l'image precedente le long du rayon reflechi (6 lectures, sans second rendu).
// Le jour, un voile satine au loin ; la nuit, un bitume humide ou s'etirent feux, vitrines et lampadaires.
//   const r = creerReflets({ THREE, renderer, camera }); r.poser(mat); r.maj(nuit); r.copier() apres le rendu, avant les effets d'ecran
export const UREF = { uRfT: { value: null }, uRfP: { value: null }, uRfK: { value: null }, uRfC: { value: 0 } }; // partages avec la peinture des voitures (realisme.js)
export function creerReflets({ THREE, renderer, camera }) {
  const vide = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); vide.needsUpdate = true;
  UREF.uRfT.value = vide; UREF.uRfP.value = new THREE.Matrix4(); UREF.uRfK.value = new THREE.Vector2(0, 0); const U = UREF, taille = new THREE.Vector2(), zero = new THREE.Vector2(); let ft = null, actif = true, pret = false;
  const CODE = `if (flaque > .01) { vec3 fV = normalize(vUs - cameraPosition), fR = normalize(vec3(fV.x + onde.x, abs(fV.y) + .02, fV.z + onde.y)); float fF = mix(.06, .30, uSombre * smoothstep(.5, .9, flaque)) + .94 * pow(1. - fR.y, 3.2), nu = smoothstep(.46, .64, texture2D(uUs, fR.xz / (fR.y + .3) * .13 + vUs.xz * .0006).r); vec3 ciel = mix(mix(vec3(.5, .62, .78), vec3(.1, .24, .55), smoothstep(0., .5, fR.y)), vec3(.86, .87, .9), nu * .8); ciel = mix(ciel, mix(vec3(.80, .81, .80), vec3(.40, .45, .52), smoothstep(.05, .75, fR.y)) * mix(.86, 1.1, nu), uSombre * .92); // 2133 : ciel pale et voile
        outgoingLight = mix(outgoingLight, ciel * mix(1., .035, uNuit), min(1., flaque * 1.25) * min(fF, 1.) * .9); }
      float rfX = max(uRfK.x, flaque * .7); if (rfX > .001) { vec3 rP = -vViewPosition, rI = normalize(rP), rN = normalize(vNormal); if (dot(rI, rN) > 0.) rN = -rN;
      vec4 rA = texture2D(uUs, vUs.xz / 19.), rB = texture2D(uUs, vUs.zx / 2.3); rN = normalize(rN + mat3(viewMatrix) * vec3(rB.a - .5, 0., rB.g - .5) * mix(.03, .012, uRfK.y) * (1. - .85 * flaque) + mat3(viewMatrix) * vec3(onde.x, 0., onde.y) * .3);
      float rC = clamp(-dot(rI, rN), 0., 1.), rF = .03 + .97 * pow(1. - rC, 5.), rM = mix(.35 + .65 * smoothstep(.45, .6, rA.r), .5 + .5 * smoothstep(.36, .56, rA.g), uRfK.y), rD = length(rP); rM = mix(rM * (1. - trou * .8), 1., flaque);
      if (rF * rM > .02) { vec3 rR = reflect(rI, rN), rS = vec3(0.); float rW = .0001, rJ = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        for (int i = 0; i < 6; i++) { float k = (float(i) + .2 + rJ * .6) / 6., d = rD * mix(.35, 5.5, k * k) + 1.5; vec4 c = uRfP * vec4(rP + rR * d, 1.); vec2 u = c.xy / c.w * .5 + .5; float w = smoothstep(0., .04, u.x) * smoothstep(1., .96, u.x) * smoothstep(1.02, .97, u.y) * step(.0, c.w); vec3 s = texture2D(uRfT, u).rgb; rS += s * s * w; rW += 1.; }
        rS /= rW; float rL = dot(rS, vec3(.3, .59, .11)); rS *= mix(1., 1. + 1.6 * smoothstep(.12, .6, rL), uRfK.y); outgoingLight = mix(outgoingLight, mix(rS, outgoingLight + rS, uRfK.y * .55), clamp(rF * rM * rfX, 0., .92)); } }\n`;
  function poser(mat) { const ancien = mat.onBeforeCompile, cle = mat.customProgramCacheKey(); mat.onBeforeCompile = function (sh, r) { ancien.call(this, sh, r); Object.assign(sh.uniforms, U);
      sh.fragmentShader = 'uniform sampler2D uRfT; uniform mat4 uRfP; uniform vec2 uRfK;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', CODE + '#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => cle + '|reflets'; mat.needsUpdate = true; }
  function maj(nuit, satin) { U.uRfP.value.copy(camera.projectionMatrix); U.uRfK.value.set(actif && pret ? (nuit ? 1 : satin ? 0.8 : 0.26) : 0, nuit ? 1 : 0); U.uRfC.value = actif && pret ? 1 : 0; }
  function copier() { if (!actif) return null; renderer.getDrawingBufferSize(taille); if (!ft || ft.image.width !== taille.x || ft.image.height !== taille.y) { ft?.dispose(); ft = new THREE.FramebufferTexture(taille.x, taille.y); ft.minFilter = ft.magFilter = THREE.LinearFilter; U.uRfT.value = ft; } renderer.copyFramebufferToTexture(zero, ft); pret = true; return ft; }
  return { poser, maj, copier, regler(v) { actif = v; if (!v) pret = false; }, get actif() { return actif; } };
}
// Halos des lampadaires : un point lumineux face a la camera, visible seulement la nuit
export function matiereHalo(THREE) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: { uB: { value: 0 } },
    vertexShader: `uniform float uB;varying vec2 q;varying float a;void main(){ q=position.xy; vec4 m=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,7.7,2.2,1.); float d=-m.z; m.xy+=q*(1.5+d*.012)*(1.+uB*1.9); m.z+=.6; a=smoothstep(420.,120.,d)*smoothstep(2.,9.,d); gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float uB;varying vec2 q;varying float a;void main(){ float d=length(q); if(d>1.)discard; float c=exp(-d*d*70.)*1.4+exp(-d*9.)*.55+exp(-d*3.6)*.13*(1.-d); c=mix(c,exp(-d*d*320.)*1.4+exp(-d*13.)*.5+exp(-d*2.6)*.3*(1.-d)*(1.-d),uB); gl_FragColor=vec4(mix(vec3(1.,.55,.2),vec3(1.,.93,.78),exp(-d*11.))*c*a,1.); }` });
}
