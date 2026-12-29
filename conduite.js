// Physique des voitures : roues detachees de la caisse, chocs entre boites orientees, suspension.
// Rien ici ne connait la ville : game.js fournit positions et vitesses.
import * as THREE from 'three';

// ---------------- Roues ----------------
// Les modeles fondent leurs roues dans la caisse. On les retrouve par leur forme : un morceau rond, pose au sol, a chaque coin.
export function separerRoues(groupe, connues = null) { // connues : boites exactes des quatre roues, quand le modele les donne
  const corps = groupe.children.filter(m => m.isMesh), morceaux = [];
  for (const m of corps) {
    const g = m.geometry, p = g.attributes.position, idx = g.index; if (!idx) continue;
    const pere = new Int32Array(p.count).fill(-1), lieu = new Map();
    const racine = (i) => { while (pere[i] !== i) { pere[i] = pere[pere[i]]; i = pere[i]; } return i; };
    const noeud = (i) => { if (pere[i] >= 0) return i; const k = Math.round(p.getX(i) * 700) + ',' + Math.round(p.getY(i) * 700) + ',' + Math.round(p.getZ(i) * 700), j = lieu.get(k); if (j === undefined) { lieu.set(k, i); pere[i] = i; } else pere[i] = j; return i; };
    const tris = []; for (let t = 0; t < idx.count; t += 3) { const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2); if (Math.max(p.getY(a), p.getY(b), p.getY(c)) > 1.15) continue; noeud(a); noeud(b); noeud(c); const ra = racine(a), rb = racine(b); pere[rb] = ra; pere[racine(c)] = racine(ra); tris.push(t); }
    const par = new Map();
    for (const t of tris) { const r = racine(idx.getX(t)); let e = par.get(r); if (!e) par.set(r, e = { m, tris: [], b: [9, -9, 9, -9, 9, -9] }); e.tris.push(t); for (let k = 0; k < 3; k++) { const i = idx.getX(t + k), x = p.getX(i), y = p.getY(i), z = p.getZ(i), b = e.b; if (x < b[0]) b[0] = x; if (x > b[1]) b[1] = x; if (y < b[2]) b[2] = y; if (y > b[3]) b[3] = y; if (z < b[4]) b[4] = z; if (z > b[5]) b[5] = z; } }
    for (const e of par.values()) morceaux.push(e);
  }
  const coins = [null, null, null, null], coin = (x, z) => (x > 0 ? 1 : 0) + (z > 0 ? 2 : 0);
  if (connues) for (const b of connues) coins[coin((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2)] = { x: (b.min.x + b.max.x) / 2, y: (b.min.y + b.max.y) / 2, z: (b.min.z + b.max.z) / 2, r: (b.max.y - b.min.y) / 2, x0: b.min.x, x1: b.max.x };
  else for (const e of morceaux) { const [x0, x1, y0, y1, z0, z1] = e.b, dy = y1 - y0, dz = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; if (y0 > 0.07 || dy < 0.42 || dy > 1.12 || Math.abs(dy - dz) > dy * 0.12 || x1 - x0 > 0.6 || Math.abs(x) < 0.35 || Math.abs(z) < 0.5) continue; const k = coin(x, z); if (!coins[k] || dy > coins[k].r * 2) coins[k] = { x, y: (y0 + y1) / 2, z, r: dy / 2, x0, x1 }; }
  for (let k = 0; k < 4; k++) if (!coins[k] && coins[k ^ 1]) { const o = coins[k ^ 1]; coins[k] = { ...o, x: -o.x, x0: -o.x1, x1: -o.x0 }; }
  if (coins.some(c => !c)) return false;
  const pris = coins.map(() => new Map()), retires = new Map();
  for (const e of morceaux) {
    const [x0, x1, y0, y1, z0, z1] = e.b, k = coin((x0 + x1) / 2, (z0 + z1) / 2), c = coins[k], m = c.r * 1.03;
    if (y1 > c.y + m || y0 < c.y - m || z0 < c.z - m || z1 > c.z + m || x0 < c.x0 - 0.1 || x1 > c.x1 + 0.1) continue;
    (pris[k].get(e.m) || pris[k].set(e.m, []).get(e.m)).push(...e.tris); let s = retires.get(e.m); if (!s) retires.set(e.m, s = new Set()); for (const t of e.tris) s.add(t);
  }
  pris.forEach((parM, k) => {
    const c = coins[k], roue = new THREE.Group(); roue.position.set(c.x, c.y, c.z); roue.rotation.order = 'YXZ'; roue.userData.roue = { r: c.r, av: c.z > 0 };
    for (const [m, tris] of parM) {
      const g0 = m.geometry, vu = new Map(), ix = [], src = [], g = new THREE.BufferGeometry(); for (const t of tris) for (let j = 0; j < 3; j++) { const i = g0.index.getX(t + j); let n = vu.get(i); if (n === undefined) { n = src.length; vu.set(i, n); src.push(i); } ix.push(n); }
      for (const [nom, a] of Object.entries(g0.attributes)) { const d = new Float32Array(src.length * a.itemSize); src.forEach((i, n) => { for (let q = 0; q < a.itemSize; q++) d[n * a.itemSize + q] = a.getComponent(i, q); }); g.setAttribute(nom, new THREE.BufferAttribute(d, a.itemSize)); }
      g.setIndex(ix); g.translate(-c.x, -c.y, -c.z); const me = new THREE.Mesh(g, m.material); me.castShadow = true; me.userData.deRoue = true; roue.add(me);
    }
    groupe.add(roue);
  });
  for (const [m, s] of retires) { const o = m.geometry.index, ix = []; for (let t = 0; t < o.count; t += 3) if (!s.has(t)) ix.push(o.getX(t), o.getX(t + 1), o.getX(t + 2)); if (ix.length) m.geometry.setIndex(ix); else groupe.remove(m); }
  return true;
}
const parVoiture = new WeakMap();
function pieces(mesh) { let e = parVoiture.get(mesh); if (!e) { e = { roues: mesh.children.filter(c => c.userData.roue), corps: null, tangage: 0, vt: 0, roulis: 0, vr: 0, saut: 0, vs: 0 }; parVoiture.set(mesh, e); } return e; }
// v : vitesse avant (m/s), braque : angle des roues avant (rad), bloque : roues arriere bloquees
export function rouler(mesh, dt, v, braque = 0, bloque = false) {
  for (const r of pieces(mesh).roues) { const u = r.userData.roue; if (!(bloque && !u.av)) r.rotation.x = (r.rotation.x + v / u.r * dt) % 6.2832; if (u.av) r.rotation.y += (braque - r.rotation.y) * Math.min(1, dt * 14); }
}
// Chaque roue suit le sol sous elle : hauteur(x, z) du terrain, enfonce : profondeur dans le sable. En l'air, les roues pendent.
export function poserRoues(mesh, dt, hauteur, enfonce = 0.015, enAir = false) {
  const e = pieces(mesh); if (!e.roues.length) return; const h = mesh.rotation.y, s = Math.sin(h), c = Math.cos(h), sp = Math.sin(mesh.rotation.x), cp = Math.cos(mesh.rotation.x), P = mesh.position, k = Math.min(1, dt * 26); let g = 0, d = 0, ng = 0, nd = 0, voie = 1.4;
  for (const r of e.roues) { const u = r.userData.roue, y0 = u.y0 ??= r.position.y, wx = r.position.x, wz = r.position.z; let y = y0 - 0.15;
    if (!enAir) { const sol = hauteur(P.x + wz * cp * s + wx * c, P.z + wz * cp * c - wx * s); y = sol == null ? y0 : Math.max(y0 - 0.2, Math.min(y0 + 0.17, (sol - enfonce + u.r - P.y + wz * sp) / cp)); }
    r.position.y += (y - r.position.y) * k; if (wx > 0) { g += r.position.y - y0; ng++; } else { d += r.position.y - y0; nd++; } voie = Math.abs(wx) * 2; }
  e.devers = ng && nd ? Math.max(-0.12, Math.min(0.12, (g / ng - d / nd) / voie)) : 0; e.haut = (g + d) / (ng + nd || 1);
}
// suspension : la caisse plonge au freinage, se couche en virage, rebondit apres un choc ou une bosse
export function suspendre(mesh, dt, accelAvant, accelCote, coup = 0) {
  const e = pieces(mesh); if (!e.corps) e.corps = mesh.children.filter(c => !c.userData.roue && c !== mesh.userData.proxy);
  const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n, ct = Math.max(-0.075, Math.min(0.085, -accelAvant * 0.0034)), rm = (e.rm ??= ((q) => q && q.w > 2.3 ? 0.05 : 0.105)(mesh.userData.cfg)), cr = Math.max(-rm, Math.min(rm, accelCote * 0.0034 * rm / 0.105)) + (e.devers || 0); e.vs -= coup;
  for (let i = 0; i < n; i++) { e.vt += ((ct - e.tangage) * 150 - e.vt * 13) * h; e.tangage += e.vt * h; e.vr += ((cr - e.roulis) * 130 - e.vr * 11) * h; e.roulis += e.vr * h; e.vs += (-e.saut * 210 - e.vs * 13) * h; e.saut = Math.max(-0.09, Math.min(0.12, e.saut + e.vs * h)); }
  { const k = mesh.userData.caisse ??= { t: 0, r: 0, y: 0 }; k.t = e.tangage; k.r = e.roulis; k.y = e.saut + (e.haut || 0) * 0.7 + 0.35 * (1 - Math.cos(e.tangage)); } // les feux suivent la caisse
  for (const c of e.corps) { c.rotation.x = e.tangage; c.rotation.z = e.roulis; c.position.y = (c.userData.y0 ??= c.position.y) + e.saut + (e.haut || 0) * 0.7 + 0.35 * (1 - Math.cos(e.tangage)); }
}

// coup recu : la caisse pique et se couche du cote du choc, puis revient. avant, cote : composantes du coup dans l'axe de la voiture
export function secouer(mesh, avant, cote) { const e = pieces(mesh), k = (v, m) => Math.max(-m, Math.min(m, v)); e.vt += k(avant * 0.075, 1.5); e.vr += k(cote * 0.095, 1.7); e.vs -= Math.min(0.9, Math.hypot(avant, cote) * 0.04); }

// ---------------- Chocs ----------------
// a, b : { x, z, h, vx, vz, w, m, L, l } ; avant = (sin h, cos h). Renvoie le point et la force, et modifie les deux.
const coinsDe = (o) => { const s = Math.sin(o.h), c = Math.cos(o.h), L = o.L / 2, l = o.l / 2; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [o.x + s * L * i + c * l * j, o.z + c * L * i - s * l * j]); };
export function choquer(a, b, rebond = null) {
  const dx = b.x - a.x, dz = b.z - a.z, R = (Math.hypot(a.L, a.l) + Math.hypot(b.L, b.l)) / 2; if (dx * dx + dz * dz > R * R) return null;
  let pen = 1e9, nx = 0, nz = 0; const A = coinsDe(a), B = coinsDe(b);
  for (const h of [a.h, a.h + Math.PI / 2, b.h, b.h + Math.PI / 2]) {
    const ux = Math.sin(h), uz = Math.cos(h); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const [x, z] of A) { const d = x * ux + z * uz; if (d < a0) a0 = d; if (d > a1) a1 = d; } for (const [x, z] of B) { const d = x * ux + z * uz; if (d < b0) b0 = d; if (d > b1) b1 = d; }
    const r = Math.min(a1 - b0, b1 - a0); if (r <= 0) return null; if (r < pen) { pen = r; const s = dx * ux + dz * uz < 0 ? -1 : 1; nx = ux * s; nz = uz * s; }
  }
  // point de contact : coins de l'une dans l'autre, sinon milieu
  const dans = (q, o) => { const s = Math.sin(o.h), c = Math.cos(o.h), x = q[0] - o.x, z = q[1] - o.z; return Math.abs(x * s + z * c) < o.L / 2 + 0.05 && Math.abs(x * c - z * s) < o.l / 2 + 0.05; };
  const P = [...A.filter(q => dans(q, b)), ...B.filter(q => dans(q, a))], px = P.length ? P.reduce((s, q) => s + q[0], 0) / P.length : (a.x + b.x) / 2, pz = P.length ? P.reduce((s, q) => s + q[1], 0) / P.length : (a.z + b.z) / 2;
  const ia = 1 / a.m, ib = 1 / b.m, Ia = 12 / (a.m * (a.L * a.L + a.l * a.l)), Ib = 12 / (b.m * (b.L * b.L + b.l * b.l));
  a.x -= nx * pen * ia / (ia + ib); a.z -= nz * pen * ia / (ia + ib); b.x += nx * pen * ib / (ia + ib); b.z += nz * pen * ib / (ia + ib);
  // rotation autour de y : vitesse au point = v + w * (rz, -rx)
  const ax = px - a.x, az = pz - a.z, bx = px - b.x, bz = pz - b.z, rvx = b.vx + b.w * bz - a.vx - a.w * az, rvz = b.vz - b.w * bx - a.vz + a.w * ax, vn = rvx * nx + rvz * nz; if (vn >= 0) return { force: 0, px, pz, nx, nz };
  if (rebond === null) rebond = Math.max(0.06, 0.38 + vn * 0.022); // tole : elle rebondit au frolement, elle s'ecrase et colle a grande vitesse
  const ca = az * nx - ax * nz, cb = bz * nx - bx * nz, j = -(1 + rebond) * vn / (ia + ib + ca * ca * Ia + cb * cb * Ib);
  const tx = rvx - vn * nx, tz = rvz - vn * nz, vt = Math.hypot(tx, tz) || 1, jt = Math.min(0.35 * j, vt / (ia + ib) * 0.6), ix = j * nx - jt * tx / vt, iz = j * nz - jt * tz / vt; // frottement tole contre tole
  a.vx -= ix * ia; a.vz -= iz * ia; a.w -= (az * ix - ax * iz) * Ia; b.vx += ix * ib; b.vz += iz * ib; b.w += (bz * ix - bx * iz) * Ib;
  a.w = Math.max(-5, Math.min(5, a.w)); b.w = Math.max(-7, Math.min(7, b.w));
  return { force: -vn, px, pz, nx, nz };
}
// voiture sans controle : les pneus freinent fort en travers, peu dans l'axe
export function deriver(o, dt) {
  const s = Math.sin(o.h), c = Math.cos(o.h); let vf = o.vx * s + o.vz * c, vr = o.vx * c - o.vz * s; const f = (v, a) => Math.sign(v) * Math.max(0, Math.abs(v) - a * dt);
  vf = f(vf, 4.5); vr = f(vr, 9.5); o.w *= Math.exp(-1.7 * dt); o.vx = s * vf + c * vr; o.vz = c * vf - s * vr; o.x += o.vx * dt; o.z += o.vz * dt; o.h += o.w * dt; return vf;
}
export const masse = (cfg) => Math.max(0.7, cfg.len * cfg.w * (cfg.len > 5.5 ? 0.24 : 0.16));

// ---- L'avant tourne d'abord, l'arriere suit. o = { x, z, h } (centre et cap), e = empattement.
const ecartA = (a, b) => { let d = (b - a) % 6.283185; if (d > 3.141593) d -= 6.283185; if (d < -3.141593) d += 6.283185; return d; };
// l'essieu avant est pose en (fx, fz) ; l'essieu arriere est tire derriere lui, sans jamais glisser de cote. Renvoie l'angle des roues avant.
export function tirer(o, fx, fz, e, dt) {
  if (o.arx === undefined || Math.hypot(fx - o.arx, fz - o.arz) > e * 2.5) { o.arx = fx - Math.sin(o.h) * e; o.arz = fz - Math.cos(o.h) * e; o.avx = fx; o.avz = fz; }
  const mx = fx - o.avx, mz = fz - o.avz, dx = fx - o.arx, dz = fz - o.arz, h = Math.atan2(dx, dz); o.avx = fx; o.avz = fz; o.h = h; o.arx = fx - Math.sin(h) * e; o.arz = fz - Math.cos(h) * e; o.x = fx - Math.sin(h) * e / 2; o.z = fz - Math.cos(h) * e / 2;
  const but = Math.hypot(mx, mz) > 0.5 * dt ? Math.max(-0.6, Math.min(0.6, ecartA(h, Math.atan2(mx, mz)))) : o.braq || 0; return o.braq = (o.braq || 0) + (but - (o.braq || 0)) * Math.min(1, dt * 12);
}
// conduit vers un point : les roues avant braquent vers (bx, bz), pas plus de 37 degres et pas d'un coup, puis la voiture roule de v * dt
export function conduireVers(o, bx, bz, v, e, dt) {
  let s = Math.sin(o.h), c = Math.cos(o.h); const fx = o.x + s * e / 2, fz = o.z + c * e / 2, rx = o.x - s * e / 2, rz = o.z - c * e / 2, d = Math.hypot(bx - fx, bz - fz);
  const but = d > 0.3 ? Math.max(-0.65, Math.min(0.65, ecartA(o.h, Math.atan2(bx - fx, bz - fz)))) : 0, pas = Math.min(1, v / 2) * 2.6 * dt; o.braq = (o.braq || 0) + Math.max(-pas, Math.min(pas, but - (o.braq || 0)));
  const a = o.h + o.braq, nx = fx + Math.sin(a) * v * dt, nz = fz + Math.cos(a) * v * dt; o.h = Math.atan2(nx - rx, nz - rz); s = Math.sin(o.h); c = Math.cos(o.h); o.x = nx - s * e / 2; o.z = nz - c * e / 2; return d;
}
