// Drapeaux du Senegal qui flottent : le tissu ondule dans le shader (vent), rien a calculer par image. Mat blanc a boule doree.
import * as THREE from 'three';
import { TISSU, TRAVERSE } from './tissu.js?v=2';
export function creerDrapeaux(canvasTex) {
  const uT = { value: 0 }, tex = canvasTex(192, 128, g => { ['#00853f', '#fdef42', '#e31b23'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 64, 0, 64, 128); }); g.fillStyle = '#00853f'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 21, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(96 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); g.fillStyle = 'rgba(0,0,0,.1)'; for (const y of [0, 124]) g.fillRect(0, y, 192, 4); }, false);
  const toile = new THREE.PlaneGeometry(1, 0.66, 26, 9).translate(0.5, -0.33, 0), mat = new THREE.MeshStandardMaterial({ map: tex, color: 0xc4c4c4, side: THREE.DoubleSide, roughness: 0.85 }), matMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.4, metalness: 0.4 });
  mat.onBeforeCompile = sh => { sh.uniforms.uTv = uT; sh.vertexShader = 'uniform float uTv;\n' + TISSU + sh.vertexShader
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #ifdef USE_INSTANCING
      float ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .4;
      #else
      float ph = modelMatrix[3].x * .7 + modelMatrix[3].z * .4;
      #endif
      objectNormal = tissuN(position, 1., uTv, ph);`)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = tissu(position, 1., uTv, ph);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', TRAVERSE); };
  mat.customProgramCacheKey = () => 'drapeau-tissu';
  const gMat = new THREE.CylinderGeometry(0.045, 0.07, 1, 7).translate(0, 0.5, 0), boule = new THREE.SphereGeometry(0.13, 10, 8), or = new THREE.MeshStandardMaterial({ color: 0xd0a23c, metalness: 0.8, roughness: 0.3 }), VENT = 0.6; for (const g of [toile, gMat, boule]) g.userData.partage = true;
  return {
    maj(t) { uT.value = t; },
    un(x, z, h, l) { const m = new THREE.Mesh(toile, mat); m.position.set(x, h + 0.5, z); m.scale.set(l, l, l); m.rotation.y = VENT; return m; },
    planter(scene, L) { if (!L.length) return; const o = new THREE.Object3D(), A = new THREE.InstancedMesh(toile, mat, L.length), B = new THREE.InstancedMesh(gMat, matMat, L.length), C = new THREE.InstancedMesh(boule, or, L.length); L.forEach(([x, z, h, l], i) => { o.rotation.set(0, VENT, 0); o.position.set(x, h - 0.15, z); o.scale.setScalar(l); o.updateMatrix(); A.setMatrixAt(i, o.matrix); o.rotation.y = 0; o.position.y = 0; o.scale.set(1, h, 1); o.updateMatrix(); B.setMatrixAt(i, o.matrix); o.position.y = h + 0.05; o.scale.setScalar(1); o.updateMatrix(); C.setMatrixAt(i, o.matrix); }); for (const m of [A, B, C]) { m.frustumCulled = false; scene.add(m); } A.castShadow = true; },
  };
}
