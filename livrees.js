// Dessins et matiere des carrosseries (images faites par Blender puis livrees.py) : models/livrees/<id>.webp et <id>_n.webp.
// Le dessin passe par emissiveMap (emission noire) : la couleur de peinture choisie au garage reste libre dessous.
export const HABILLEES = ['k025', 'k040', 'k039', 'k011', 'k051', 'k006'], COURSE = ['g_centenario', 'g_svj', 'g_r8', 'g_corvette', 'g_mustang', 'g_goblin'];
export async function chargerLivrees(THREE, MODELS, desert = false) {
  const L = new THREE.TextureLoader().setPath('models/livrees/'), t = (n, srgb) => L.loadAsync(n + '.webp').then(x => { x.flipY = false; x.anisotropy = 8; if (srgb) x.colorSpace = THREE.SRGBColorSpace; return x; });
  // supercars Godot : planche de course posee a plat (deuxieme jeu de coordonnees), sans relief propre
  const plat = new THREE.DataTexture(new Uint8Array([128, 128, 204, 255]), 1, 1); plat.channel = 1; plat.needsUpdate = true;
  await Promise.all(COURSE.map(async id => { const mo = MODELS[id]; if (!mo) return; try { const d = await t(id, true); d.channel = 1;
    mo.traverse(o => { if (o.isMesh && o.userData.body && o.geometry.attributes.uv1) { const m = o.material = o.material.clone(); m.emissiveMap = d; m.emissive.setRGB(0, 0, 0); m.normalMap = plat; m.needsUpdate = true; } });
  } catch (e) { console.warn('livree', id, e); } }));
  await Promise.all(HABILLEES.map(async id => { const mo = MODELS[id]; if (!mo) return; try {
    const [d, n] = await Promise.all([t(id + (desert ? '_d' : ''), true), t(id + '_n')]);
    mo.traverse(o => { if (o.isMesh && o.userData.body && o.geometry.attributes.uv) { const m = o.material = o.material.clone(); m.emissiveMap = d; m.emissive.setRGB(0, 0, 0); m.normalMap = n; m.needsUpdate = true; } });
  } catch (e) { console.warn('livree', id, e); } }));
}
// a appeler dans onBeforeCompile, apres les autres retouches : sans dessin, rien ne change
export function poserLivree(sh) {
  sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    #ifdef USE_EMISSIVEMAP
    { vec4 lvT = texture2D(emissiveMap, vEmissiveMapUv); float lvK = texture2D(normalMap, vNormalMapUv).b, lvF = saturate(dot(normalize(vNormal), normalize(vViewPosition)));
      diffuseColor.rgb = mix(diffuseColor.rgb * mix(.5, 1.22, lvF), lvT.rgb * mix(.8, 1.05, lvF), lvT.a) * lvK * 1.25; }
    #endif`).replace('#include <normal_fragment_maps>', `
    #ifdef USE_EMISSIVEMAP
    { vec2 lvN = texture2D(normalMap, vNormalMapUv).xy * 2. - 1.; normal = normalize(tbn * vec3(lvN * 1.5, sqrt(max(.05, 1. - dot(lvN, lvN))))); }
    #else
    #include <normal_fragment_maps>
    #endif`);
}
