// node tools/relief-carte.mjs sortie.json : cote et rues du jeu (en metres), lues ensuite par tools/relief.py
import vm from 'vm'; import fs from 'fs';
globalThis.window = globalThis; for (const f of ['data.js', 'circuits.js', 'plage-circuit.js', 'largeurs.js']) vm.runInThisContext(fs.readFileSync(f, 'utf8'));
const D = window.MAP_DATA, LG = window.LARGEURS, W = [11, 11, 10, 9.5, 9, 8, 7.5, 5.5, 5, 4, 7], rues = [];
D.roads.forEach(([t, ni, ow, lanes, flat, mw], di) => { const p = []; let x = 0, z = 0; for (let i = 0; i < flat.length; i += 2) { x += flat[i]; z += flat[i + 1]; const n = LG.n[`${Math.round(x * 10)},${Math.round(z * 10)}`]; p.push(+(x + (n ? n[0] : 0)).toFixed(1), +(z + (n ? n[1] : 0)).toFixed(1)); } if (p[0] < 9000) rues.push([LG.w[di] || (mw ? mw / 10 : W[t]), t, p]); });
fs.writeFileSync(process.argv[2], JSON.stringify({ origine: D.origin, cote: D.coast, rues, circuits: window.CIRCUITS.map(c => ({ id: c.id, pts: LG.pts[c.id] || c.pts })) })); console.log(rues.length, 'rues', D.coast.length / 2, 'points de cote');
