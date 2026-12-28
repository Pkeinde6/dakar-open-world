// Tissu vivant, commun a tous les drapeaux et voiles : attache en x = 0, plis qui courent vers le bord libre, rafales, retombee quand le vent faiblit.
// tissu(p, L, t, ph) : position deplacee ; tissuN(...) : normale du pli, pour que la lumiere suive le mouvement. L = longueur de la toile.
export const TISSU = `
  vec3 tissu(vec3 p, float L, float t, float ph) {
    float k = clamp(p.x / L, 0., 1.), q = p.y / L, A = pow(k, .85) * L, g = .5 + .5 * sin(t * .83 + ph) * sin(t * .37 + ph * 1.7 + 1.), F = .5 + .5 * g, w = t * 7.2 + 1.6 * sin(t * .61 + ph);
    p.z += A * (.17 * sin(k * 5.4 - w + q * 1.7 + ph) + .12 * F * sin(k * 10.3 - w * 1.63 - q * 3.4 + ph * 2.) + .045 * sin(k * 21. - w * 2.7 + q * 8.) + .15 * sin(t * .9 + ph));
    p.z += .05 * L * (1. - F) * sin((k * 1.3 - q * 2.4) * 8. + ph) * k;
    p.y -= A * k * (.05 + .34 * (1. - F)) - A * .035 * sin(k * 6. - w * .9 + ph);
    p.x -= A * k * (.05 + .2 * (1. - F)) - A * .025 * sin(k * 8. - w * 1.9);
    return p; }
  vec3 tissuN(vec3 p, float L, float t, float ph) { float e = L * .03; vec3 a = tissu(p, L, t, ph); return normalize(cross(tissu(p + vec3(e, 0., 0.), L, t, ph) - a, tissu(p + vec3(0., e, 0.), L, t, ph) - a)); }
`;
// a contre-jour le soleil traverse la toile
export const TRAVERSE = `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
    reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * max(dot(-normal, directionalLights[0].direction), 0.) * .13;
  #endif`;
