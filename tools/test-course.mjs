// Teste une course dans un vrai Chrome sans fenêtre, sans dépendance (Node >= 22) :
//   node tools/test-course.mjs <circuit> [--duree 45] [--captures 3,15,40] [--sortie dossier] [--chargement 240]
//   node tools/test-course.mjs --simple    teste la page normale (sans course) : chargement, erreurs, fps
// Durée et captures sont en secondes de course. Code de sortie : 0 = OK, 1 = échec, 2 = le test n'a pas pu tourner.
import fs from 'fs'; import os from 'os'; import path from 'path'; import net from 'net'; import vm from 'vm';
import { spawn, spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), PORT = 8791;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BLOCAGE = 8, HORS_PISTE = 60, AVANCE = 3, RECUL = 5; // s, m, m, m

// ---------------- Arguments ----------------
// --serveur http://localhost:8797 : utilise un serveur déjà lancé au lieu d'en démarrer un ; --depuis 2000 : part à 2000 m
// du départ (DOW.aller) ; --params "heure=soir" : paramètres d'URL en plus ; --fin 1 : s'arrête à cette part de la course
const args = process.argv.slice(2), opt = { duree: '45', captures: '3,15,40', sortie: path.join(os.tmpdir(), 'dow-test-course'), chargement: '240', serveur: '', depuis: '0', params: '', fin: '1' };
let id = null, simple = false, sonde = false; // --sonde : cherche les obstacles fixes sur toute la piste, sans courir
const usage = m => { console.error(m + '\nUsage : node tools/test-course.mjs <circuit>|--simple [--duree 45] [--captures 3,15,40] [--sortie dossier] [--chargement 240]'); process.exit(2); };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--simple') simple = true;
  else if (a === '--sonde') sonde = true;
  else if (a.startsWith('--')) { const k = a.slice(2); if (!(k in opt) || args[i + 1] === undefined) usage('Option inconnue ou sans valeur : ' + a); opt[k] = args[++i]; }
  else id = a;
}
const BASE = opt.serveur ? opt.serveur.replace(/\/?$/, '/') : `http://localhost:${PORT}/`;
const duree = +opt.duree, chargement = +opt.chargement, captures = opt.captures.split(',').filter(Boolean).map(Number).sort((a, b) => a - b);
if (!(duree > 0) || !(chargement > 0) || captures.some(Number.isNaN)) usage('Nombre invalide');
let longueur = 1000; // m, toute la course
if (!simple) {
  const w = {}; w.window = w; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'circuits.js'), 'utf8'), w);
  const c = w.CIRCUITS.find(c => c.id === id); if (!c) usage(`Circuit inconnu : ${id} (${w.CIRCUITS.map(c => c.id).join(', ')})`);
  longueur = c.km * 1000 * (c.tours || 1);
}

// ---------------- Processus : on n'arrête que ceux lancés ici ----------------
const sleep = ms => new Promise(r => setTimeout(r, ms));
let server = null, chrome = null, profil = null, ws = null, propre = false;
function nettoyer() {
  if (propre) return; propre = true;
  try { ws?.close(); } catch { }
  for (const p of [chrome, server]) if (p?.pid && p.exitCode === null) { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }); else p.kill('SIGKILL'); }
  if (profil) try { fs.rmSync(profil, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) { console.warn('Profil temporaire non effacé : ' + profil + ' (' + e.code + ')'); }
}
process.on('exit', nettoyer);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(s, () => process.exit(2));
const LIMITE = chargement + duree * 3 + 90;
setTimeout(() => { console.error(`\nVERDICT : FAIL - délai global de ${LIMITE} s dépassé`); process.exit(2); }, LIMITE * 1000).unref();

// ---------------- CDP ----------------
let seq = 0; const attente = new Map(), exceptions = [], erreurs = new Map(); let plantee = null;
const noter = t => { t = t.replace(/\s+/g, ' ').slice(0, 300); erreurs.set(t, (erreurs.get(t) || 0) + 1); };
function cdp(method, params = {}, ms = 60000) {
  return new Promise((ok, ko) => {
    if (plantee) return ko(new Error(plantee));
    const n = ++seq, t = setTimeout(() => { attente.delete(n); ko(new Error(`${method} sans réponse après ${ms / 1000} s`)); }, ms);
    attente.set(n, { ok: v => { clearTimeout(t); ok(v); }, ko: e => { clearTimeout(t); ko(e); } });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
}
const perdue = m => { plantee ||= m; for (const a of attente.values()) a.ko(new Error(plantee)); attente.clear(); };
function recu(m) {
  if (m.id) { const a = attente.get(m.id); attente.delete(m.id); if (a) m.error ? a.ko(new Error(m.error.message)) : a.ok(m.result); return; }
  const p = m.params;
  if (m.method === 'Runtime.exceptionThrown') { const d = p.exceptionDetails; exceptions.push((d.exception?.description || d.exception?.value || d.text) + (d.url ? ` (${d.url}:${d.lineNumber + 1})` : '')); }
  else if (m.method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert')) noter('console : ' + p.args.map(a => a.value ?? a.description ?? a.type).join(' '));
  else if (m.method === 'Log.entryAdded' && p.entry.level === 'error') noter(`${p.entry.source} : ${p.entry.text} ${p.entry.url || ''}`);
  else if (m.method === 'Inspector.targetCrashed') perdue('la page a planté (mémoire ?)');
}
async function js(expression, ms) {
  const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, ms);
  if (r.exceptionDetails) throw new Error('évaluation : ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}
async function capture(nom) {
  const f = path.join(opt.sortie, nom + '.png'), r = await cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(f, Buffer.from(r.data, 'base64')); console.log('  capture ' + f);
}

async function lancer() {
  if (!opt.serveur) await new Promise((ok, ko) => { const s = net.connect(PORT, '127.0.0.1'); s.on('connect', () => { s.destroy(); ko(new Error(`le port ${PORT} est déjà pris`)); }); s.on('error', ok); });
  if (!opt.serveur) server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) }, stdio: ['ignore', 'ignore', 'inherit'] });
  for (let i = 0; ; i++) { try { if ((await fetch(`${BASE}index.html`)).ok) break; } catch { } if (i > 50 || server && server.exitCode !== null) throw new Error('server.mjs ne répond pas'); await sleep(200); }
  profil = fs.mkdtempSync(path.join(os.tmpdir(), 'dow-chrome-'));
  chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profil, '--window-size=1280,720', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist',
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-component-update', '--disable-background-networking', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
  chrome.on('error', e => perdue('Chrome : ' + e.message));
  const fport = path.join(profil, 'DevToolsActivePort'); let port;
  for (let i = 0; ; i++) { try { port = fs.readFileSync(fport, 'utf8').split('\n')[0].trim(); if (port) break; } catch { } if (i > 150 || chrome.exitCode !== null) throw new Error('Chrome ne démarre pas'); await sleep(200); }
  let page; for (let i = 0; !page; i++) { page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); if (!page) { if (i > 50) throw new Error('aucun onglet'); await sleep(200); } }
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(new Error('WebSocket CDP refusé')); });
  ws.onmessage = e => recu(JSON.parse(e.data)); ws.onclose = () => perdue('connexion à Chrome perdue');
  for (const d of ['Page', 'Runtime', 'Log', 'Inspector']) await cdp(d + '.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: sonde ? 480 : 1280, height: sonde ? 270 : 720, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{let n=0,pire=0,t0=performance.now(),d=t0;const L=[];const f=()=>{const t=performance.now();n++;pire=Math.max(pire,t-d);L.push(t-d);d=t;requestAnimationFrame(f)};requestAnimationFrame(f);
    window.__fps=()=>{const t=performance.now(),r={n,s:(t-t0)/1000,pire:Math.round(Math.max(pire,t-d)),ms:L.splice(0).map(v=>Math.round(v*10)/10)};n=0;pire=0;t0=t;return r}})()` });
}

// ---------------- Test ----------------
const echecs = new Map(), echec = (cle, texte) => { if (!echecs.has(cle)) { echecs.set(cle, texte); console.log('  ! ' + texte); } };
const images = { n: 0, s: 0, pire: 0, ms: [] };
const mediane = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const fps = async () => { const r = await js('__fps()'); images.n += r.n; images.s += r.s; images.pire = Math.max(images.pire, r.pire); images.ms.push(...r.ms); return `${(r.n / r.s).toFixed(1).padStart(5)} fps (méd. ${mediane(r.ms)} ms, pire ${r.pire} ms)`; };
const suivi = new Map(); // nom -> { max, t } : meilleur progrès (m) et l'instant de course où il a augmenté
function suivre(nom, progres, t) {
  if (!Number.isFinite(progres)) return echec('nan ' + nom, `${nom} : progres invalide (${progres})`);
  const m = progres * longueur, s = suivi.get(nom); if (!s) return void suivi.set(nom, { max: m, ref: m, t });
  if (m < s.max - RECUL) echec('recul ' + nom, `${nom} recule de ${Math.round(s.max - m)} m à ${t.toFixed(1)} s`);
  s.max = Math.max(s.max, m);
  if (s.max >= s.ref + AVANCE || progres >= 0.999) { s.ref = s.max; s.t = t; }
  else if (t - s.t >= BLOCAGE) echec('blocage ' + nom, `${nom} n'avance plus depuis ${s.t.toFixed(1)} s (à ${(progres * 100).toFixed(1)} %)`);
}

async function pageSimple() {
  await js(`document.getElementById('start')?.click()`); await sleep(500); await js(`document.getElementById('storygo')?.click()`);
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', code: 'ArrowUp', key: 'ArrowUp' }); await js('__fps()');
  const t0 = Date.now(), reste = [...captures];
  for (let prochain = 2; (Date.now() - t0) / 1000 < duree;) {
    await sleep(200); const t = (Date.now() - t0) / 1000;
    if (reste[0] <= t) await capture(`page-${reste.shift()}s`);
    if (t >= prochain) { prochain = t + 2; const p = await js('DOW.player && [DOW.player.x, DOW.player.z, DOW.player.v].map(v => Math.round(v))'); console.log(`${t.toFixed(1).padStart(6)} s  ${await fps()}  joueur ${JSON.stringify(p)}`); }
  }
}

async function course() {
  const lire = () => js('window.DOW.course === undefined ? "absent" : window.DOW.course');
  let c, t0 = Date.now();
  for (; ; await sleep(200)) {
    c = await lire(); if (c === 'absent') return echec('interface', "DOW.course n'existe pas dans la page");
    if (c?.etat === 'course') break;
    if (Date.now() - t0 > 60000) { await capture(id + '-pas-de-depart'); return echec('depart', `course non partie 60 s après le chargement (état : ${c?.etat ?? 'null'})`); }
  }
  console.log(`Départ ${((Date.now() - t0) / 1000).toFixed(1)} s après le chargement, ${c.sur} voitures`); await js('__fps()');
  if (+opt.depuis > 0) { const i = await js(`DOW.aller(${+opt.depuis})`); console.log(`Placé à ${+opt.depuis} m (point ${i})`); await sleep(300); }
  const reste = captures.filter(t => t <= duree); let prochain = 0, temps = -1, vu = Date.now(), nb = 0, avant = null;
  const ici = () => js('[DOW.player.x, DOW.player.z, performance.now()]');
  for (t0 = Date.now(); ; await sleep(200)) {
    c = await lire(); const mur = (Date.now() - t0) / 1000;
    if (!c || c === 'absent') { echec('fin', 'la course a disparu en cours de route'); break; }
    if (c.etat === 'course') {
      const [x, z, tp] = await ici(), m = Math.round(c.progres * longueur);
      if (avant) { const dt = (tp - avant.tp) / 1000, d = Math.hypot(x - avant.x, z - avant.z);
        if (dt > 0 && d / dt > 130 && d > 15) console.log(`  >> replacé (saut de ${Math.round(d)} m) vers ${m} m, de [${Math.round(avant.x)}, ${Math.round(avant.z)}] à [${Math.round(x)}, ${Math.round(z)}]`);
        else if (avant.v - c.vitesse >= 30 && dt < 0.8) console.log(`  >> choc ? ${avant.v} -> ${c.vitesse} km/h à ${m} m [${Math.round(x)}, ${Math.round(z)}]`); }
      avant = { x, z, tp, v: c.vitesse };
      if (c.progres >= +opt.fin) { console.log(`Arrêt demandé à ${(c.progres * 100).toFixed(1)} %`); await capture(`${id}-fin-partielle`); break; }
      if (c.temps > temps) { temps = c.temps; vu = Date.now(); } else if (Date.now() - vu > BLOCAGE * 1000) { echec('chrono', `chrono figé à ${temps} s`); break; }
      suivre('joueur', c.progres, c.temps); for (const a of c.adversaires) suivre(a.nom, a.progres, c.temps);
      if (!Number.isFinite(c.horsPiste)) echec('piste', `horsPiste invalide (${c.horsPiste})`); else if (c.horsPiste > HORS_PISTE) echec('piste', `joueur à ${Math.round(c.horsPiste)} m de la piste à ${c.temps.toFixed(1)} s`);
    }
    if (mur >= prochain || c.etat === 'fini') {
      prochain = mur + 2; nb++;
      const adv = c.adversaires.map(a => `${a.nom} ${(a.progres * 100).toFixed(1)}%/${Math.round(a.vitesse)}`).join(', ');
      console.log(`${c.temps.toFixed(1).padStart(6)} s  ${c.etat}  P${c.position}/${c.sur}  ${(c.progres * 100).toFixed(1)}%  ${Math.round(c.vitesse)} km/h  écart ${Math.round(c.horsPiste)} m  ${await fps()}  | ${adv}`);
    }
    if (reste[0] <= c.temps) await capture(`${id}-${reste.shift()}s`);
    if (c.etat === 'fini') { await capture(id + '-arrivee'); break; }
    if (c.temps >= duree) break;
    if (mur > duree * 3 + 20) { echec('lenteur', `seulement ${c.temps.toFixed(1)} s de course en ${Math.round(mur)} s réelles`); break; }
  }
  if (echecs.size) await capture(id + '-echec');
}

// --sonde : charge la ville le long du trace (DOW.voir) et liste les obstacles fixes (colliders) qui mordent sur la chaussee
async function sonder() {
  for (let t0 = Date.now(); !(await js('!!(window.DOW && DOW.brut)')); await sleep(250)) if (Date.now() - t0 > 60000) return echec('sonde', 'pas de course');
  let r = await js(`(async () => {
    const k = DOW.brut, piste = k.piste, P = piste.P, n = P.length, vus = new Set(), out = [], pres = new Set();
    const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
    const dans = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    for (let i = 0; i < n; i += 25) {
      const p = P[i]; DOW.voir(p.x, p.z); // vérifié tout de suite : la boucle du jeu recharge la ville autour du joueur toutes les 0,5 s
      for (const cols of DOW.colliders.values()) for (const c of cols) {
        if (vus.has(c)) continue;
        for (let j = i - 30; j < i + 30; j++) { if (!piste.boucle && (j < 0 || j >= n)) continue; const q = piste.at(j), m = q.hw;
          if (q.x + m + 5 > c.minx && q.x - m - 5 < c.maxx && q.z + m + 5 > c.minz && q.z - m - 5 < c.maxz) pres.add(c);
          if (q.x + m < c.minx || q.x - m > c.maxx || q.z + m < c.minz || q.z - m > c.maxz) continue;
          if (c.top !== undefined && (q.y || 0) > c.top - 0.5) continue;
          let touche = null;
          for (const f of [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9]) { const x = q.x - Math.cos(q.h) * m * f, z = q.z + Math.sin(q.h) * m * f; let d = 1e9; for (let e = 0; e < c.pts.length; e++) { const a = c.pts[e], b = c.pts[(e + 1) % c.pts.length]; d = Math.min(d, seg(x, z, a[0], a[1], b[0], b[1])); } if (dans(x, z, c.pts) || d < 0.6) { touche = f; break; } }
          if (touche !== null) { vus.add(c); out.push({ m: j * 4, f: touche, x: Math.round(c.minx + c.maxx) / 2, z: Math.round(c.minz + c.maxz) / 2, tx: Math.round(c.maxx - c.minx), tz: Math.round(c.maxz - c.minz), n: c.pts.length, top: c.top, hw: q.hw }); break; }
        }
      }
      await new Promise(r => setTimeout(r, 40)); /* laisse le navigateur rendre la memoire des blocs jetes */
    }
    out.pres = pres.size; return { pres: pres.size, out: out.sort((a, b) => a.m - b.m) };
  })()`, 600000);
  console.log(`Obstacles proches de la piste (moins de 5 m du bord) : ${r.pres}`); r = r.out;
  console.log(`Obstacles sur la chaussée : ${r.length}`);
  for (const o of r) console.log(`  ${String(o.m).padStart(5)} m  côté ${o.f > 0 ? '+' : ''}${o.f}  centre [${o.x}, ${o.z}]  taille ${o.tx}x${o.tz} m  ${o.n} sommets${o.top !== undefined ? ' haut ' + o.top : ''}  demi-largeur ${o.hw}`);
  if (r.length) echec('obstacles', r.length + ' obstacle(s) sur la piste');
}

let code = 2;
try {
  fs.mkdirSync(opt.sortie, { recursive: true });
  await lancer();
  const url = BASE + (simple ? (opt.params ? '?' + opt.params : '') : `?course=${encodeURIComponent(id)}&pilote=auto&debug=1` + (opt.params ? '&' + opt.params : '')); console.log(url);
  const t0 = Date.now(); await cdp('Page.navigate', { url });
  for (; ;) { // la page peut se figer pendant qu'elle construit la ville : on patiente
    const pret = await js('!!window.DOW', chargement * 1000); if (pret) break;
    if (Date.now() - t0 > chargement * 1000) { await capture((id || 'page') + '-chargement'); echec('chargement', `page pas prête après ${chargement} s : ` + await js(`document.getElementById('loadtxt')?.textContent`)); break; }
    await sleep(250);
  }
  if (!echecs.size) {
    console.log(`Chargement ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    console.log('GPU : ' + await js(`(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'inconnu'})()`));
    await (simple ? pageSimple() : sonde ? sonder() : course());
    const m = await cdp('Runtime.getHeapUsage'); console.log(`Mémoire JS ${Math.round(m.usedSize / 1048576)} Mo`);
  }
  code = 0;
} catch (e) { if (plantee) echec('plantage', plantee); else if (/sans réponse/.test(e.message)) echec('figee', 'page figée : ' + e.message); else console.error('Erreur du test : ' + e.message); }
if (images.s) console.log(`Moyenne ${(images.n / images.s).toFixed(1)} fps, médiane ${mediane(images.ms)} ms par image, pire image ${images.pire} ms`);
console.log(`Exceptions : ${exceptions.length}`); for (const e of new Set(exceptions)) console.log('  ' + e);
console.log(`Erreurs console : ${erreurs.size}`); for (const [t, n] of erreurs) console.log(`  ${n > 1 ? n + 'x ' : ''}${t}`);
if (exceptions.length) echecs.set('exceptions', exceptions.length + ' exception(s)');
if (echecs.size) code = 1;
console.log('VERDICT : ' + (code === 0 ? 'OK' : 'FAIL' + (echecs.size ? ' - ' + [...echecs.values()].join(' ; ') : ' - le test n\'a pas pu aller au bout')));
process.exit(code);
