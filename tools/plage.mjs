// node tools/plage.mjs : trace le circuit de plage (VDN, Cambérène, Yoff BCEAO, puis le sable) et mesure la plage.
// Ecrit plage-circuit.js : le circuit (format de circuits.js) et window.PLAGE (trait de cote, fond de plage, axe roulant),
// lu par plage.js. A relancer si data.js change ; relancer ensuite tools/largeurs.mjs.
import fs from 'fs'; import vm from 'vm';
const w = {}; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync('data.js', 'utf8'), w);
const D = w.MAP_DATA, KZ = 110540, KX = 111320 * Math.cos(D.origin[0] * Math.PI / 180), inv = (x, z) => [D.origin[0] - z / KZ, D.origin[1] + x / KX].map(v => v.toFixed(4)).join(', ');
const LARG = [11, 11, 10, 9.5, 9, 8, 7.5, 5.5, 5, 4, 7], TROT = [0, 2.5, 3, 3, 2.5, 2, 2, 1, 1, 0, 0], PAS = 4;
// ---- repere de la plage : u le long du rivage (vers l'est), v vers la terre
const X0 = -2130, X1 = 560, cote = []; for (let i = 0; i < D.coast.length; i += 2) cote.push([D.coast[i], D.coast[i + 1]]);
const zCote = x => { for (let i = 1; i < cote.length; i++) { const [ax, az] = cote[i - 1], [bx, bz] = cote[i]; if (az < -10000 && az > -11400 && (ax - x) * (bx - x) <= 0 && ax !== bx) return az + (bz - az) * (x - ax) / (bx - ax); } return NaN; };
const O = [X0, zCote(X0)], F = [X1, zCote(X1)], LU = Math.hypot(F[0] - O[0], F[1] - O[1]), e = [(F[0] - O[0]) / LU, (F[1] - O[1]) / LU], n = [-e[1], e[0]]; // n : vers le sud, la terre
const uv = (x, z) => [(x - O[0]) * e[0] + (z - O[1]) * e[1], (x - O[0]) * n[0] + (z - O[1]) * n[1]], xz = (u, v) => [O[0] + e[0] * u + n[0] * v, O[1] + e[1] * u + n[1] * v];
const N = Math.floor(LU / PAS) + 1, cuv = cote.filter(p => p[0] > X0 - 900 && p[0] < X1 + 900 && p[1] < -9900 && p[1] > -11600).map(p => uv(...p)).sort((a, b) => a[0] - b[0]);
const interp = (t, u) => { for (let i = 1; i < t.length; i++) if (u <= t[i][0]) { const a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); } return t.at(-1)[1]; };
const flou = (a, r) => a.map((_, i) => { let s = 0, p = 0; for (let k = -r; k <= r; k++) { const j = Math.min(a.length - 1, Math.max(0, i + k)), q = r + 1 - Math.abs(k); s += a[j] * q; p += q; } return s / p; });
const vc = flou(Array.from({ length: N }, (_, i) => interp(cuv, i * PAS)), 10); // les angles du trait de cote OSM, arrondis sur 40 m
// ---- fond de plage : premier obstacle vers la terre (rue + trottoir, ou batiment)
const seg = [], pt = [];
for (const [t, , , l, f, mw, ms] of D.roads) { let x = 0, z = 0, p = null; for (let i = 0; i < f.length; i += 2) { x += f[i]; z += f[i + 1]; if (p && x > X0 - 200 && x < X1 + 200 && z < -10100 && z > -11200) seg.push([...p, x, z, Math.max(12, mw ? mw / 10 : l ? l * 3.3 + 1 : LARG[t]) / 2 + (ms ? ms / 10 : TROT[t])]); p = [x, z]; } }
for (const b of D.buildings) { const f = b[2]; let x = 0, z = 0, q = []; for (let i = 0; i < f.length; i += 2) { x += f[i]; z += f[i + 1]; q.push([x, z]); } if (q[0][0] < X0 - 200 || q[0][0] > X1 + 200 || q[0][1] > -10100 || q[0][1] < -11200) continue; q.forEach((a, i) => { const c = q[(i + 1) % q.length], m = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2) || 1; for (let k = 0; k < m; k++) pt.push([a[0] + (c[0] - a[0]) * k / m, a[1] + (c[1] - a[1]) * k / m]); }); }
const casier = new Map(), kc = (x, z) => Math.floor(x / 20) * 1e5 + Math.floor(z / 20); for (const p of pt) { const k = kc(...p); if (!casier.has(k)) casier.set(k, []); casier.get(k).push(p); }
const dBat = (x, z) => { let d = 30; for (const a of [-20, 0, 20]) for (const b of [-20, 0, 20]) for (const p of casier.get(kc(x + a, z + b)) || []) d = Math.min(d, Math.hypot(p[0] - x, p[1] - z)); return d; };
const dSeg = (x, z, [ax, az, bx, bz, r]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) - r; };
const libre = []; for (let i = 0; i < N; i++) { let d = 12; for (; d < 170; d += 2) { const [x, z] = xz(i * PAS, vc[i] + d); if (seg.some(s => dSeg(x, z, s) < 2) || dBat(x, z) < 5) break; } libre.push(d); }
const fond = flou(libre.map((_, i) => Math.min(...libre.slice(Math.max(0, i - 5), i + 6))), 5);
// ---- axe roulant : points de passage [x, distance a l'eau, demi-largeur], courbe de Catmull-Rom
const ici = (x, d) => { const z = zCote(x); return [x + n[0] * d, z + n[1] * d]; };
const ENTREE = [[-1970, -10186], [-1972, -10247]], P = [[-1972, -10247, 6.5], [-1973, -10270, 7], [-1968.5, -10292, 7.5], [-1954, -10310, 8.5], [-1930, -10320.5, 9]];
for (const [x, d, l] of [[-1860, 21, 9], [-1760, 12, 9], [-1650, 24, 9.5], [-1540, 32, 9], [-1430, 18, 9.5], [-1300, 8.5, 10], [-1170, 9, 10], [-1040, 24, 9.5], [-920, 36, 9.5], [-800, 26, 10], [-660, 9.5, 10.5], [-520, 8.5, 10.5], [-390, 20, 10], [-270, 36, 9.5], [-150, 34, 9.5], [-30, 17, 10], [100, 9, 10.5], [220, 15, 10]]) P.push([...ici(x, d), l]);
P.push([335, -10925, 9.5], [385, -10911, 9], [411, -10879, 8.5], [402, -10847, 8], [373, -10823, 7.5], [333, -10798.4, 7]);
const SORTIE = [298, -10783], S = [];
{ const Q = [[...ENTREE[0], 6], ...P, [...SORTIE, 6]]; for (let i = 1; i < Q.length - 2; i++) { const [a, b, c, d] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]], m = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1); const T = (p, q) => Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1])) || 1e-3, t1 = T(a, b), t2 = t1 + T(b, c), t3 = t2 + T(c, d);
  for (let k = 0; k < m; k++) { const t = t1 + (t2 - t1) * k / m, L = (p, q, u, v) => p.map((_, j) => p[j] * (v - t) / (v - u) + q[j] * (t - u) / (v - u)), A1 = L(a, b, 0, t1), A2 = L(b, c, t1, t2), A3 = L(c, d, t2, t3); S.push(L(L(A1, A2, 0, t2), L(A2, A3, t1, t3), t1, t2)); } } S.push([...P.at(-1)]); }
const axe = []; { let s = 0, but = 0; S.forEach((p, i) => { if (i) s += Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1]); if (s >= but) { axe.push(p); but += PAS; } }); axe.push(S.at(-1)); }
// ---- rues : la VDN vers l'ouest, la bretelle, la contre-allee, puis Yoff BCEAO
const RUES = [[298, -10783], [-60, -10653], [-162, -10621], [-761, -10493], [-847, -10467], [-950, -10410], [-968, -10408], [-980, -10404], [-1089, -10327], [-1097, -10332], [-1107, -10326], [-1106, -10317], [-1113, -10299], [-1139, -10253], [-1279, -9959], [-1299, -9910], [-1306, -9899], [-1313, -9894], [-1320, -9893], [-1414, -9895], [-1527, -9897], [-1748, -9902], [-1960, -9906], [-1962, -9939], [-1963, -9977], [-1964, -10026], [-1966, -10077], [-1967, -10106], [-1970, -10186]];
{ const noeuds = new Set(); for (const [, , , , f] of D.roads) { let x = 0, z = 0; for (let i = 0; i < f.length; i += 2) { x += f[i]; z += f[i + 1]; noeuds.add(x + ',' + z); } } const faux = RUES.filter(p => !noeuds.has(p.join())); if (faux.length) throw new Error('points absents de data.js : ' + faux.join(' ; ')); }
// depart sur la VDN, 100 m apres le retour du sable
const DEP = (() => { const [a, b] = RUES, L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 130 / L; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; })();
const pts = [DEP, ...RUES.slice(1), ...axe.filter((_, i) => i % 2 === 0 || i === axe.length - 1).map(p => [p[0], p[1]]), RUES[0], DEP];
// ---- mesures
const long = l => l.reduce((s, p, i) => i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0), total = long(pts), sable = long(axe);
let rMin = 1e9, ou = 0, eau = 1e9, terre = 1e9; axe.forEach((p, i) => { const a = axe[i - 4], b = axe[i + 4]; if (a && b) { const h1 = Math.atan2(p[0] - a[0], p[1] - a[1]), h2 = Math.atan2(b[0] - p[0], b[1] - p[1]), t = Math.abs(((h2 - h1) % 6.28319 + 9.42478) % 6.28319 - 3.14159), r = 16 / Math.max(t, 1e-4); if (r < rMin) { rMin = r; ou = p; } }
  const [u, v] = uv(p[0], p[1]), k = Math.round(u / PAS), d = v - vc[k]; if (i > 14 && i < axe.length - 40) { eau = Math.min(eau, d - p[2]); terre = Math.min(terre, fond[k] - d - p[2]); } });
let bat = 1e9; for (const p of axe) bat = Math.min(bat, dBat(p[0], p[1]) - p[2]);
const tri = [...fond].sort((a, b) => a - b);
console.log(`plage : ${(LU / 1000).toFixed(2)} km de rivage, de ${inv(...O)} a ${inv(...F)} ; largeur libre min ${tri[0].toFixed(0)}, mediane ${tri[N >> 1].toFixed(0)}, max ${tri.at(-1).toFixed(0)} m`);
console.log(`tour : ${(total / 1000).toFixed(2)} km dont ${(sable / 1000).toFixed(2)} km de sable (${(100 * sable / total).toFixed(0)} %) ; rayon mini sur sable ${rMin.toFixed(0)} m vers ${ou[0].toFixed(0)}, ${ou[1].toFixed(0)}`);
console.log(`bord de piste : ${eau.toFixed(1)} m du trait de cote au plus pres (negatif = dans l'eau peu profonde), ${terre.toFixed(1)} m du fond de plage, ${bat.toFixed(1)} m du premier batiment`);
const r1 = v => Math.round(v * 10) / 10, c = { id: 'plage', nom: 'La plage de Yoff', tours: 2, texte: 'La VDN à fond, les rues de Yoff, puis deux kilomètres et demi de sable au ras des vagues.', km: +(total / 1000).toFixed(1), pts: pts.flatMap(p => [r1(p[0]), r1(p[1])]) };
const plage = { o: O.map(r1), e: e.map(v => +v.toFixed(6)), pas: PAS, cote: vc.map(r1), fond: fond.map(r1), axe: axe.flatMap(p => [r1(p[0]), r1(p[1]), r1(p[2])]) };
fs.writeFileSync('plage-circuit.js', `// Généré par tools/plage.mjs : ne pas modifier à la main\n(window.CIRCUITS ||= []).push(${JSON.stringify(c)});\nwindow.PLAGE=${JSON.stringify(plage)};\n`);
