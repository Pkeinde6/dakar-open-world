// Tenue de route en course : le bord de piste retient la voiture, et une aide legere garde le cap. Aucun gaz ni frein automatique.
//   bordPiste(j, p, dt, f)   j = { x, z, h, vx, vz } modifie sur place ; p = point de piste { x, z, h, hw, bord, sable }. Renvoie l'ecart au bord (m), ou null si trop loin
//   aideCap(h, cap, braque, v)   radians par seconde a ajouter au cap
// repere : cap h -> avant (sin h, cos h) ; ecart lateral l -> x = p.x - cos(h) * l, z = p.z + sin(h) * l
const borne = (v, a, b) => Math.min(b, Math.max(a, v)), ecartCap = (a, b) => { let d = (b - a) % 6.283185307; if (d > Math.PI) d -= 6.283185307; if (d < -Math.PI) d += 6.283185307; return d; };
export const ADHERENCE = 39; // m/s2 de cote en course (32 en ville)
export function bordPiste(j, p, dt) {
  const s = Math.sin(p.h), c = Math.cos(p.h), l = -(j.x - p.x) * c + (j.z - p.z) * s, sg = Math.sign(l) || 1, lim = p.sable ? 2.5 : 0.7, ex = Math.abs(l) - (p.bord || p.hw);
  if (ex > 8) return null; if (ex < -1.2) return ex; // loin de la piste : on ne tire pas la voiture ; au milieu : rien
  const nx = -c * sg, nz = s * sg, f = borne((ex + 1.2) / (1.2 + lim), 0, 1), vo = j.vx * nx + j.vz * nz, v = Math.hypot(j.vx, j.vz);
  if (vo > 0) { const q = vo * (1 - Math.exp(-12 * f * dt)); j.vx -= nx * q; j.vz -= nz * q; }
  if (ex > 0 && v > 3 && vo > -1.5) { j.vx -= nx * 7 * f * dt; j.vz -= nz * 7 * f * dt; }
  { const av = j.vx * s + j.vz * c >= 0 ? p.h : p.h + Math.PI, e = ecartCap(j.h, av), dehors = Math.sin(j.h) * nx + Math.cos(j.h) * nz; if (v > 4 && dehors > 0 && Math.abs(e) < 1.4) j.h += e * Math.min(1, 5 * f * dt); }
  if (ex > lim) { const d = Math.min(ex - lim, Math.min(7, 1.5 + v * 0.25) * dt), w = j.vx * nx + j.vz * nz; j.x -= nx * d; j.z -= nz * d; if (w > 0) { j.vx -= nx * w; j.vz -= nz * w; } const k = Math.exp(-0.35 * dt); j.vx *= k; j.vz *= k; } // glissiere
  return ex;
}
export function aideCap(h, cap, braque, v) {
  const e = ecartCap(h, cap); if (v < 8 || Math.abs(e) > 0.9 || braque && Math.sign(braque) !== Math.sign(e)) return 0;
  return borne(e, -0.4, 0.4) * (braque ? 1.1 : 0.7);
}
