// Seulement pour l'essai dans le simulateur (codemagic.yaml, jeu-web-sim) : dit dans le journal ou en est le jeu, puis lance la ville.
(() => {
  const T = performance.now(), toiles = [], creer = document.createElement, dit = (...a) => { const l = ['ESSAI', Math.round((performance.now() - T) / 100) / 10, ...a].join(' '); fetch('http://127.0.0.1:8123/', { method: 'POST', mode: 'no-cors', body: l }).catch(() => { }); };
  for (const n of ['error', 'warn']) { const f = console[n]; console[n] = (...a) => { f.apply(console, a); dit('CONSOLE', n, a.map(x => x && x.stack || String(x)).join(' ').slice(0, 300)); }; }
  document.createElement = function (n, ...a) { const e = creer.call(this, n, ...a); if (/^canvas$/i.test(n)) toiles.push(new WeakRef(e)); return e; };
  addEventListener('error', e => dit('ERREUR', e.message, e.filename, e.lineno)); addEventListener('unhandledrejection', e => dit('REJET', String(e.reason && e.reason.stack || e.reason).slice(0, 400)));
  addEventListener('webglcontextlost', () => dit('WEBGL PERDU'), true); dit('DEPART', navigator.userAgent, 'secours', window.DOW_SECOURS, localStorage.getItem('dow-essais'));
  // le Mac de l'essai n'a pas de carte son : le vrai son y fait tomber le processus graphique. On garde un son muet.
  class Muet extends OfflineAudioContext { constructor() { super(2, 128, 44100); } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); } } window.AudioContext = window.webkitAudioContext = Muet; HTMLMediaElement.prototype.play = () => Promise.resolve();
  // 0 = version par etapes, 1 = construction d'un seul bloc comme avant (version 6), 2 = mode allege
  let K = 0; try { const x = new XMLHttpRequest(); x.open('GET', 'http://127.0.0.1:8123/', false); x.send(); K = +x.responseText; } catch (e) { dit('sans numero', e); } dit('VARIANTE', K); window.DOW_SECOURS = K === 2;
  const poser = Storage.prototype.setItem; Storage.prototype.setItem = function (c, v) { if (!/^dow-(essais|secours)$/.test(c)) poser.call(this, c, v); };
  const plusTard = window.setTimeout; if (K === 1) window.setTimeout = (f, d, ...a) => d === 40 ? (queueMicrotask(f), 0) : plusTard(f, d, ...a);
  const fin = window.DOW_ETAPE; window.DOW_ETAPE = n => { fin?.(n); dit('ETAPE', n); };
  let ville = 0; setInterval(() => { const n = document.getElementById('loadpct'), t = document.getElementById('loadtxt'); let m = 0, k = 0; for (const r of toiles) { const c = r.deref(); if (c) { m += c.width * c.height * 4 / 1e6; k++; } }
    dit(n && n.offsetParent ? n.textContent + ' ' + (t ? t.textContent : '') : 'ecran de jeu', 'toiles', k, Math.round(m) + ' Mo');
    const clic = x => { const b = [...document.querySelectorAll('button,a')].find(e => e.offsetParent && e.innerText.includes(x)); if (b) { b.click(); dit('CLIC', x); } return !!b; };
    if (!ville && clic('Rouler en ville')) ville = 1; else if (ville === 1 && clic('Commencer')) ville = 2; }, 1000);
})();
