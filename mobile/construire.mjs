// Rassemble le jeu dans build/www, avec les bibliotheques en local, pour l'application iPhone (Capacitor).
//   node mobile/construire.mjs                 apres « npm install » dans mobile/
//   node mobile/construire.mjs --sans-biblio   garde les bibliotheques en ligne : pour essayer sur le PC
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'; import { NodeIO, VertexLayout } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { weld, simplify, prune } from '@gltf-transform/functions'; import draco3d from 'draco3dgltf'; import { MeshoptSimplifier } from 'meshoptimizer';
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
// ---- allegement pour l'iPhone : une page y dispose de peu de memoire, et le jeu etait ferme puis recharge en boucle
const changer = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('passage introuvable ou en double : ' + a); return t.replace(a, () => b); };
const patcher = (f, ...l) => { let t = fs.readFileSync(path.join(W, f), 'utf8'); for (const [a, b] of l) t = changer(t, a, b); fs.writeFileSync(path.join(W, f), t); };
h = changer(h, '<script src="data.js', '<script src="iphone.js"></script>\n<script src="data.js'); fs.copyFileSync(path.join(R, 'mobile/iphone.js'), path.join(W, 'iphone.js'));
h = changer(h, /<script type="module" src="(game\.js[^"]*)"><\/script>/.exec(h)[0], `<script type="module">if (!window.DOW_ARRET) import('./${/src="(game\.js[^"]*)"/.exec(h)[1]}');</script>`);
g = changer(g, "c.width = w; c.height = h; draw(c.getContext('2d'), w, h);", "const k = w * h > 5e5 ? 0.5 : 1; c.width = w * k; c.height = h * k; const x = c.getContext('2d'); if (k < 1) x.scale(k, k); draw(x, w, h);"); // grandes planches dessinees
// les murs et les rues d'un quartier : une fois dans la carte graphique, la copie du jeu ne sert plus (seulement les geometries nees avec le quartier)
g = changer(g, 'enCours = { k, it:', 'enCours = { k, id0: new THREE.BufferGeometry().id, it:');
g = changer(g, 'chunks.set(enCours.k, r.value); figerBloc(enCours.k, r.value);', 'chunks.set(enCours.k, r.value); figerBloc(enCours.k, r.value); liberer(r.value.group, enCours.id0);');
g = changer(g, 'let enCours = null;', `function liberer(G, id0) { G?.traverse(o => { const q = o.geometry; if (!o.isMesh || o.isInstancedMesh || !q || q.id <= id0 || q.userData.partage || !q.attributes.position || q.attributes.position.array.byteLength < 60000) return; if (!q.boundingSphere) q.computeBoundingSphere(); for (const a of [...Object.values(q.attributes), q.index]) if (a && !a.isInterleavedBufferAttribute) a.onUpload(function () { this.array = new this.array.constructor(0); }); }); }
let enCours = null;`);
g = changer(g, 'const MAXI = APPLE ? Math.min(devicePixelRatio, 2)', 'const MAXI = APPLE ? Math.min(devicePixelRatio, 1.5)');
patcher('peinture-car.js', ["cv.width = L; cv.height = HF * 2; const g = cv.getContext('2d');", "cv.width = L / 2; cv.height = HF; const g = cv.getContext('2d'); g.scale(0.5, 0.5);"]);
patcher('pirogues.js', ["c.width = W; c.height = 1024; const g = c.getContext('2d');", "c.width = W / 2; c.height = 512; const g = c.getContext('2d'); g.scale(0.5, 0.5);"]);
patcher('culture.js', ["c.width = w; c.height = h; const g = c.getContext('2d'), t = new", "const k = w * h > 5e5 ? 0.5 : 1; c.width = w * k; c.height = h * k; const g = c.getContext('2d'), t = new"], ['g.setTransform(1, 0, 0, 1, 0, 0);', 'g.setTransform(k, 0, 0, k, 0, 0);']);
patcher('cote.js', ['for (let q = 0; q < T.length; q++) T[q] = 128 + Math.sqrt(D[q]) * (px[q * 4 + 3] > 127 ? -1 : 1);', 'for (let q = 0; q < T.length; q++) T[q] = 128 + Math.sqrt(D[q]) * (px[q * 4 + 3] > 127 ? -1 : 1);\n  c.width = c.height = 1;']);
// neuf blocs de ville autour du joueur au lieu de vingt et un, dans une brume un peu plus dense
g = changer(g, "{ name: 'Bas', pr: 1, shadow: 0, radius: 2,", "{ name: 'Bas', pr: 1, shadow: 0, radius: 1,"); g = changer(g, 'scene.fog.density = m.dens || Q.fog;', 'scene.fog.density = Math.max(m.dens || 0, 0.0042);');
// trois modeles a la fois, un seul decodeur, referme des que tout est lu
g = changer(g, 'loader.setDRACOLoader(draco);', `loader.setDRACOLoader(draco); draco.setWorkerLimit(1);
{ const lire = loader.loadAsync.bind(loader), file = []; let n = 0; const suite = () => { while (n < 3 && file.length) { const [u, r, e] = file.shift(); n++; lire(u).then(r, e).finally(() => { n--; suite(); }); } }; loader.loadAsync = u => new Promise((r, e) => { file.push([u, r, e]); suite(); }); }`);
g = changer(g, 'await chargerVoituresBlender({ THREE, loader, MODELS, CAR_CFG });', 'await chargerVoituresBlender({ THREE, loader, MODELS, CAR_CFG }); draco.dispose();');
// mode de secours (iphone.js) : apres une fermeture par manque de memoire, des voitures proches partagent le meme modele et l'image est moins fine
g = changer(g, 'const names = Object.keys(CAR_CFG), props', `const REMPLACE = window.DOW_SECOURS ? { k040: 'k025', k039: 'k004', k050: 'k025', k049: 'k004', k011: 'k025', k002_02: 'k004', k038: 'k025', k051: 'k004', k006: 'k025', u029: 'u002', u038: 'u002', u005: 'u002', t_x: 't_cx', t_prado: 't_g', s_g: 't_g', audis4: 'u002', etron: 'u002', tricycle: 'clando', t_lam: 'k025' } : {}; Object.assign(window, { DOW_REMPLACE: REMPLACE });
  const names = Object.keys(CAR_CFG).filter(n => !REMPLACE[n]), props`);
g = changer(g, 'draco.dispose();', 'draco.dispose(); for (const [n, m] of Object.entries(window.DOW_REMPLACE)) MODELS[n] ||= MODELS[m];');
g = changer(g, 'APPLE ? Math.min(devicePixelRatio, 1.5)', 'APPLE ? Math.min(devicePixelRatio, window.DOW_SECOURS ? 1 : 1.5)');
g = changer(g, 'if (APPLE) renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));', 'if (APPLE) renderer.setPixelRatio(MAXI);');
// « Construction de la ville » : un seul bloc figeait l'ecran a 88 % ; decoupe en etapes nommees, l'ecran respire entre deux et une erreur s'affiche
g = g.replaceAll('\r\n', '\n'); // sous Windows aussi
{ let k = 0; const etapes = [['creerRallye({ THREE,', 'le rallye'], ['peindreCar(THREE, MODELS.carrapide);', 'les cars rapides'], ['creerBolides({ THREE,', 'les voitures de course'], ['peindreVoitures(THREE, MODELS);', 'la peinture'], ['await chargerVoituresBlender(', 'les modèles'], ['if (cote) habillerRivage(', 'les matières'], ['culture = creerCulture(', 'les monuments'], ['garees = creerGarees(', 'les voitures garées'], ['tunnel = creerTunnel(', 'le tunnel'], ["for (const [f, ok] of [['realisme.js'", 'la lumière'], ['phares = creerPhares(', 'les phares'], ["applyMode();\n  if (lieu.length", 'le ciel'], ['if (lieu.length === 2 && lieu.every', 'les rues'], ['try { garage = creerGarage(', 'le garage'], ['try { installerCourses(', 'les courses'], ['relief.habiller(scene, sky);\n  const direct', 'le relief']];
  g = changer(g, '// ---------------- Boot ----------------', `const etape = (p, nom) => { ouverture.progres(p, 'Construction : ' + nom); window.DOW_ETAPE?.(nom); return new Promise(r => setTimeout(r, 40)); };\n// ---------------- Boot ----------------`);
  for (const [a, nom] of etapes) g = changer(g, a, `await etape(${(0.88 + 0.06 * k++ / etapes.length).toFixed(4)}, '${nom}'); ${a}`); g = changer(g, "  loop();\n})();", "  loop();\n})().catch(e => { console.error('demarrage', e); window.DOW_ERREUR?.(e); });"); }
patcher('peinture-voitures.js', ["cv.width = LA; cv.height = HA; const g = cv.getContext('2d');", "cv.width = LA / 2; cv.height = HA / 2; const g = cv.getContext('2d'); g.scale(0.5, 0.5);"], ['g.setTransform(...M);', 'g.setTransform(...M.map(v => v / 2));']);
const reduire = async (b, max) => { const i = sharp(b), m = await i.metadata(), k = Math.max(m.width, m.height); if (k <= max) return b; const r = i.resize(Math.round(m.width * max / k), Math.round(m.height * max / k)); return m.format === 'png' ? r.png().toBuffer() : m.format === 'webp' ? r.webp({ quality: 88 }).toBuffer() : r.jpeg({ quality: 88 }).toBuffer(); };
async function reduireGlb(f, max) { // memes geometries, images plus petites
  const b = fs.readFileSync(f), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)); if (!j.images?.some(i => i.bufferView !== undefined)) return; const bin = b.subarray(28 + n), im = new Set(j.images.map(i => i.bufferView)), L = []; let o = 0;
  for (const [k, v] of j.bufferViews.entries()) { let d = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); if (im.has(k)) d = await reduire(d, max); v.byteOffset = o; v.byteLength = d.length; const p = (4 - d.length % 4) % 4; L.push(d, Buffer.alloc(p)); o += d.length + p; }
  j.buffers[0].byteLength = o; let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]); const e = Buffer.alloc(20), e2 = Buffer.alloc(8); b.copy(e, 0, 0, 8); e.writeUInt32LE(28 + t.length + o, 8); e.writeUInt32LE(t.length, 12); e.writeUInt32LE(0x4E4F534A, 16); e2.writeUInt32LE(o, 0); e2.writeUInt32LE(0x004E4942, 4); fs.writeFileSync(f, Buffer.concat([e, t, e2, ...L]));
}
// voitures trop detaillees pour un telephone : part des triangles gardee
const io = new NodeIO().setVertexLayout(VertexLayout.SEPARATE).registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() }); await MeshoptSimplifier.ready;
for (const [m, part] of Object.entries({ audis4: 0.3, etron: 0.45 })) { const p = path.join(W, 'models', m + '.glb'), d = await io.read(p); const avant = compter(d); await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: part, error: 0.002 }), prune({ keepAttributes: true, keepLeaves: true })); for (const e of d.getRoot().listExtensionsUsed()) if (e.extensionName === 'KHR_draco_mesh_compression') e.dispose(); await io.write(p, d); console.log(m, avant, '->', compter(d), 'sommets'); }
function compter(d) { let n = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) n += p.getAttribute('POSITION').getCount(); return n; }
for (const f of fs.readdirSync(path.join(W, 'models'))) if (f.endsWith('.glb')) await reduireGlb(path.join(W, 'models', f), /^kit-/.test(f) ? 1024 : 512);
for (const [d, max] of [['textures', 512], ['models/livrees', 512]]) for (const f of fs.readdirSync(path.join(W, d))) if (/\.(webp|jpg|png)$/.test(f)) { const p = path.join(W, d, f); fs.writeFileSync(p, await reduire(fs.readFileSync(p), f === 'feuilles.webp' ? 1280 : /^k.*_[dn]\.webp$/.test(f) ? 256 : max)); }
for (const f of ['car-rapide.webp', 'ouverture-nuit.jpg', 'ouverture-plage.jpg']) { const p = path.join(W, 'images', f); fs.writeFileSync(p, await reduire(fs.readFileSync(p), 1280)); }
fs.writeFileSync(path.join(W, 'index.html'), h); fs.writeFileSync(path.join(W, 'game.js'), g);
let n = 0, t = 0; const v = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) v(p); else { n++; t += fs.statSync(p).size; } } }; v(W); console.log(`build/www : ${n} fichiers, ${(t / 1e6).toFixed(0)} Mo`);
