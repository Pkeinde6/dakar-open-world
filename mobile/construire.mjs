// Rassemble le jeu dans build/www, avec les bibliotheques en local, pour l'application iPhone (Capacitor).
//   node mobile/construire.mjs                 apres « npm install » dans mobile/
//   node mobile/construire.mjs --sans-biblio   garde les bibliotheques en ligne : pour essayer sur le PC
import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '..'), W = path.join(R, 'build/www'), enLigne = process.argv.includes('--sans-biblio');
fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W, { recursive: true });
for (const f of fs.readdirSync(R)) if (/\.(js|css)$|^relief\.bin\.gz$/.test(f) && !/^(cle-google|_)/.test(f)) fs.copyFileSync(path.join(R, f), path.join(W, f));
for (const d of ['models', 'textures', 'images', 'sons']) fs.cpSync(path.join(R, d), path.join(W, d), { recursive: true });
let h = fs.readFileSync(path.join(R, 'index.html'), 'utf8').replace(/^<script src="cle-google\.js".*\n/m, ''), g = fs.readFileSync(path.join(R, 'game.js'), 'utf8');
if (!enLigne) {
  const N = path.join(R, 'mobile/node_modules'), V = path.join(W, 'vendor'); fs.cpSync(path.join(N, 'three/build'), path.join(V, 'three/build'), { recursive: true }); fs.cpSync(path.join(N, 'three/examples/jsm'), path.join(V, 'three/examples/jsm'), { recursive: true }); fs.cpSync(path.join(N, '3d-tiles-renderer/src'), path.join(V, '3d-tiles-renderer/src'), { recursive: true });
  const local = s => s.replaceAll('https://cdn.jsdelivr.net/npm/three@0.160.0/', './vendor/three/').replaceAll('https://cdn.jsdelivr.net/npm/3d-tiles-renderer@0.3.39/', './vendor/3d-tiles-renderer/'); h = local(h); g = local(g);
  if (/cdn\.jsdelivr/.test(h + g)) throw new Error('une bibliotheque est encore chargee en ligne');
}
fs.writeFileSync(path.join(W, 'index.html'), h); fs.writeFileSync(path.join(W, 'game.js'), g);
let n = 0, t = 0; const v = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) v(p); else { n++; t += fs.statSync(p).size; } } }; v(W); console.log(`build/www : ${n} fichiers, ${(t / 1e6).toFixed(0)} Mo`);
