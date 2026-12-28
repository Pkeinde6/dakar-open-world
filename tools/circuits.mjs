// Trace les circuits du mode course sur les vraies rues : node tools/circuits.mjs -> circuits.js
// Les rues sont "fermées" pour la course : contresens possible mais évité. Chaque point de passage est accroché à la rue
// voisine qui donne le trajet le plus court, donc sans demi-tour. xz : mètres du jeu (monuments.js, game.js), accroché à
// moins de 45 m, toutes rues. depart : ligne de départ d'une boucle, il faut 100 m de ligne droite avant et après.
// Relancer ensuite tools/largeurs.mjs (rues élargies, façades reculées).
import fs from 'fs'; import vm from 'vm';
const DEFS = [
  { id: 'renaissance', nom: 'Les deux Mamelles', quartier: 'Ouakam et les Mamelles', difficulte: 'Moyen', tours: 2, texte: "Sous le Monument de la Renaissance, au pied du phare, puis la mosquée de la Divinité face à la mer.",
    xz: [[-5740, -5640], [-5945, -5990], [-6260, -6180], [-6460, -6100], [-6340, -5820], [-6150, -5530], [-6100, -5170], [-5790, -5120], [-5470, -5215], [-5240, -5300], [-5290, -5400], [-5450, -5520], [-5590, -5510]], depart: [-5705, -5580], lieux: ['renaissance', 'phare', 'divinite'] },
  { id: 'plateau', nom: 'Grand Prix du Plateau', quartier: 'Plateau', difficulte: 'Difficile', tours: 2, texte: "La place de l'Indépendance, la gare, Sandaga et la cathédrale, au milieu des immeubles.",
    xz: [[846, -240], [756, -515], [610, -525], [400, -565], [268, -480], [283, -120], [300, 250], [325, 478], [200, 432], [215, 620], [400, 800], [620, 790], [700, 570], [800, 290]], depart: [846, -250], lieux: ['gare', 'sandaga', 'cathedrale', 'independance'] },
  { id: 'medina', nom: 'Tour de la Médina', quartier: 'Médina', difficulte: 'Difficile', tours: 2, texte: "Le boulevard du Centenaire à fond, les petites rues de la Médina, puis la Grande Mosquée.",
    xz: [[-705, -715], [-546, -589], [-380, -575], [-35, -665], [-620, -1900], [-1000, -1300]], depart: [-240, -960], lieux: ['mosquee'] },
  { id: 'obelisque', nom: "L'Obélisque et Massalikoul", quartier: 'Colobane et Fass', difficulte: 'Moyen', tours: 2, texte: "La grande mosquée Massalikoul Djinane, la place de l'Obélisque et le canal de Fass.",
    xz: [[-790, -3250], [-815, -2700], [-900, -2575], [-1200, -2100], [-1460, -1640], [-1800, -1970], [-1960, -2230], [-1700, -2500], [-1300, -2920], [-1040, -3140], [-1130, -3400], [-1130, -3680], [-900, -3590]], depart: [-783, -3330], lieux: ['obelisque', 'massalikoul'] },
  { id: 'soumbedioune', nom: 'Soumbédioune', quartier: 'Fann et Gueule Tapée', difficulte: 'Moyen', tours: 2, texte: "La baie des pirogues, le tunnel de la Corniche, la Porte du Millénaire et Gueule Tapée.",
    xz: [[-2450, -1415], [-2050, -1540], [-1750, -1640], [-1620, -1770], [-1480, -1660], [-1600, -1310], [-1708, -1080], [-1960, -864], [-2236, -1066], [-2512, -864], [-2900, -852], [-3093, -1224]], depart: [-2850, -1415], lieux: ['porte', 'peche'] },
  { id: 'est', nom: 'La Corniche Est', quartier: 'Plateau et cap Manuel', difficulte: 'Difficile', tours: 1, texte: "Le port, les falaises de la Corniche Est, l'épingle du cap Manuel et le retour par la place Sowéto.",
    xz: [[1250, -265], [1900, -150], [1500, 130], [1200, 230], [900, 500], [860, 800], [700, 1020], [530, 1130], [580, 1230], [670, 1310], [590, 1370], [510, 1390], [400, 1110], [285, 790], [500, 820], [640, 730], [800, 290], [846, -240], [900, -350]], depart: [1120, -300], lieux: ['kermel', 'independance'] },
  { id: 'corniche', nom: 'La Corniche Ouest', quartier: 'Fann, Mermoz, Ouakam', difficulte: 'Facile', tours: 0, texte: "De la Porte du Millénaire au Monument de la Renaissance, tout droit face à l'océan.",
    xz: [[-2700, -850], [-3093, -1224], [-5250, -5000], [-5590, -5240], [-5945, -5990], [-6460, -6215]], lieux: ['porte', 'divinite', 'renaissance'] },
];
// lieux célèbres habillés de drapeaux par course-decor.js (circuit.forts : point du tracé le plus proche)
const LIEUX = { renaissance: [-5919, -5764], phare: [-6661, -5945], divinite: [-5431, -5060], gare: [715, -619], sandaga: [224, 5], cathedrale: [257, 509], independance: [860, 60], mosquee: [-506, -486], obelisque: [-889, -2686], massalikoul: [-940, -3428], porte: [-2790, -1560], peche: [-2120, -940], kermel: [1196, -53] };
const w = {}; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync('data.js', 'utf8'), w);
const D = w.MAP_DATA, [LAT0, LON0] = D.origin, KZ = 110540, KX = 111320 * Math.cos(LAT0 * Math.PI / 180);
const inv = (x, z) => [LAT0 - z / KZ, LON0 + x / KX];
const SPEED = [30, 23, 16, 14, 12, 8, 8, 5, 6, 7, 14];
const key = (x, z) => Math.round(x) * 1000003 + Math.round(z), pos = new Map(), adj = new Map();
for (const [t, , ow, , f] of D.roads) {
  if (!(t <= 6 || t === 10)) continue; let x = 0, z = 0, p = null, pk;
  for (let i = 0; i < f.length; i += 2) {
    x += f[i]; z += f[i + 1]; const k = key(x, z); if (!pos.has(k)) { pos.set(k, [x, z]); adj.set(k, []); }
    if (p) { const d = Math.hypot(x - p[0], z - p[1]) / (SPEED[t] / 10); adj.get(pk).push([k, d]); adj.get(k).push([pk, ow ? d * 4 : d]); }
    p = [x, z]; pk = k;
  }
}
// time to every vertex; states are directed edges so an about-turn (> 130°) can be priced (150 s) and never chosen by accident
function search(starts, goals) {
  const best = new Map(), came = new Map(), heap = []; const left = new Set(goals), out = new Map();
  const push = it => { heap.push(it); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let i = 0; ;) { let a = 2 * i + 1, m = i; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (a + 1 < heap.length && heap[a + 1][0] < heap[m][0]) m = a + 1; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (const [e, c] of starts) { best.set(e, c); push([c, e]); }
  while (heap.length && left.size) {
    const [c, e] = pop(); if (c > best.get(e)) continue; const [a, b] = e.split('>').map(Number);
    if (left.has(b)) { left.delete(b); } if (goals.has(b) && !out.has(e)) out.set(e, c);
    const pa = pos.get(a), pb = pos.get(b);
    for (const [n, d] of adj.get(b)) {
      const pn = pos.get(n); let turn = 0; if (a !== b) { const u = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]), v = Math.atan2(pn[0] - pb[0], pn[1] - pb[1]); turn = Math.abs(((v - u) % 6.28319 + 9.42478) % 6.28319 - 3.14159); }
      const nc = c + d + (turn > 2.2 ? 1500 : turn * 25), ne = b + '>' + n; if (nc < (best.get(ne) ?? 1e18)) { best.set(ne, nc); came.set(ne, e); push([nc, ne]); }
    }
  }
  return { out, came };
}
const near = ([x, z]) => { // rues qui passent près du point : leurs deux bouts, un long tronçon droit n'a pas de noeud au milieu
  for (const r of [12, 25, 45]) { const c = new Set(); for (const [k, l] of adj) { const a = pos.get(k); for (const [n] of l) { const b = pos.get(n), dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < r) { c.add(k); c.add(n); } } } if (c.size) return c; }
  throw new Error('aucune rue près de ' + x + ', ' + z); };
function trace(c) {
  const closed = c.tours > 0, W = c.xz.map(near); let bestAll = null;
  const starts = closed ? [...W[0]].filter((_, i, a) => i % Math.ceil(a.length / 6) === 0) : [null];
  for (const s of starts) {
    let front = new Map(); for (const k of s ? [s] : W[0]) front.set(k + '>' + k, 0); const hist = [];
    for (const goals of [...W.slice(1), ...(closed ? [new Set([s])] : [])]) { const r = search(front, goals); hist.push(r.came); front = r.out; if (!front.size) break; }
    if (!front.size) continue; const [e, cost] = [...front].sort((a, b) => a[1] - b[1])[0];
    if (bestAll && cost >= bestAll.cost) continue;
    const path = []; let q = e; for (let i = hist.length - 1; i >= 0; i--) { const stop = i ? null : 1; while (hist[i].has(q)) { path.push(+q.split('>')[1]); q = hist[i].get(q); if (path.length > 9000) throw new Error('boucle ' + c.id); } if (stop) path.push(+q.split('>')[1]); }
    bestAll = { cost, path: path.reverse().filter((k, i, a) => k !== a[i - 1]) };
  }
  return bestAll.path.map(k => pos.get(k));
}
function depuis(p, d) { // boucle recommencée à la ligne de départ
  if (!d) return p; let b = null; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, t = Math.max(0, Math.min(1, ((d[0] - ax) * dx + (d[1] - az) * dz) / (dx * dx + dz * dz || 1))), q = [ax + dx * t, az + dz * t], e = Math.hypot(q[0] - d[0], q[1] - d[1]); if (!b || e < b.e) b = { e, i, q }; }
  return [b.q, ...p.slice(b.i), ...p.slice(1, b.i), b.q];
}
const out = []; let bad = 0;
for (const c of DEFS) {
  const p = depuis(trace(c), c.depart); let len = 0, demi = [];
  for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  const q = []; for (let i = 1, carry = 0; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = carry; for (; d < L; d += 4) q.push([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]); carry = d - L; }
  for (let i = 12; i < q.length - 12; i++) { const h = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), t = Math.abs(((h(q[i], q[i + 12]) - h(q[i - 12], q[i])) % 6.28319 + 9.42478) % 6.28319 - 3.14159); if (t > 2.5 && (!demi.length || i - demi[demi.length - 1] > 30)) demi.push(i); }
  console.log(`${c.id} : ${(len / 1000).toFixed(1)} km${c.tours ? ' x ' + c.tours : ''}, ${p.length} points, demi-tours : ${demi.map(i => q[i].map(Math.round)).join(' ; ') || 'aucun'}`); bad += demi.length;
  const forts = c.lieux.map(l => q.reduce((m, p) => Math.hypot(p[0] - LIEUX[l][0], p[1] - LIEUX[l][1]) < Math.hypot(m[0] - LIEUX[l][0], m[1] - LIEUX[l][1]) ? p : m).map(Math.round));
  out.push({ id: c.id, nom: c.nom, quartier: c.quartier, difficulte: c.difficulte, tours: c.tours, texte: c.texte, km: +(len / 1000).toFixed(1), forts, pts: p.flat().map(Math.round) });
}
fs.writeFileSync(process.env.SORTIE || 'circuits.js', '// Généré par tools/circuits.mjs — ne pas modifier à la main\nwindow.CIRCUITS=' + JSON.stringify(out) + ';\n');
process.exitCode = bad ? 1 : 0;
