// Ajoute seulement dans l'application iPhone, avant le jeu.
// 1. qualite « Bas » des la premiere seconde : ni grands tampons d'ecran ni carte d'ombres pour rien
// 2. garde-fou : iOS ferme la page quand elle prend trop de memoire et l'application la rouvre aussitot ; apres deux essais rates, on s'arrete et on dit ou
(() => {
  const lire = c => { try { return JSON.parse(localStorage.getItem(c)); } catch (e) { return null; } }, ecrire = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) { /* stockage plein */ } };
  if (localStorage.getItem('dow-quality') === null) ecrire('dow-quality', 0);
  // iPhone 11, XR et plus petits (4 Go de memoire ou moins) : version legere des le premier lancement
  const H = Math.max(screen.width, screen.height), PETIT = H <= 812 || H === 896 && devicePixelRatio === 2;
  const C = 'dow-essais', av = lire(C), rate = !!av && Date.now() - (av.v || 0) < (av.pret ? 20000 : 180000), e = { n: rate ? (av.fini ? 0 : av.n) + 1 : 0, v: Date.now(), ou: 'debut', fini: false, pret: false }; // v : dernier signe de vie, remis a zero quand on quitte l'application normalement
  const panneau = L => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#10212b;color:#f4efe6;font:17px/1.45 -apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:14px';
    for (const t of L) { const x = document.createElement('p'); x.style.margin = 0; x.textContent = t; d.append(x); }
    const b = document.createElement('button'); b.textContent = 'Réessayer'; b.style.cssText = 'font:600 17px -apple-system,sans-serif;padding:12px 26px;border:0;border-radius:10px;background:#e8391a;color:#fff'; b.onclick = () => location.reload(); d.append(b); document.body.append(d); };
  if (e.n >= 2) {
    ecrire(C, { ...av, v: 0 }); window.DOW_ARRET = true;
    document.addEventListener('DOMContentLoaded', () => panneau(['Le jeu s\'est arrêté deux fois de suite sur cet iPhone.', 'Arrêt à : ' + av.ou + ' (version 7, mode allégé)', 'Envoie une capture de cet écran.'])); return;
  }
  // une erreur pendant le chargement : on la montre au lieu de laisser l'ecran fige
  window.DOW_ERREUR = x => { e.v = 0; e.fige = true; ecrire(C, e); panneau(['Le jeu n\'a pas pu démarrer.', 'Étape : ' + e.ou + ' (version 7)', String(x && x.message || x).slice(0, 200), String(x && x.stack || '').split('\n').slice(0, 2).join(' ').slice(0, 200)]); };
  window.DOW_ETAPE = nom => { e.ou = nom; e.v = Date.now(); ecrire(C, e); };
  ecrire(C, e); window.DOW_SECOURS = !!rate || PETIT || lire('dow-secours') === 1; if (rate) ecrire('dow-secours', 1); // deja ferme une fois : version encore plus legere, gardee pour les prochains lancements
  const note = () => { if (document.hidden || e.fige || coupe) return; e.v = Date.now(); if (!e.fini) { const n = document.getElementById('loadpct'), t = document.getElementById('loadtxt'), b = document.getElementById('start'); if (b && b.offsetParent) e.pret = true; e.ou = b && b.offsetParent ? 'accueil' : n && n.offsetParent ? `${n.textContent.trim()} ${t ? t.textContent : ''}` : 'en jeu'; } ecrire(C, e); };
  // premier lancement : l'iPhone prepare tous les dessins, c'est long et l'ecran parait fige ; ensuite il les garde
  if (lire('dow-deja') !== 1) document.addEventListener('DOMContentLoaded', () => { const d = document.createElement('div'); d.id = 'dow-patience'; d.textContent = 'Premier lancement : 1 à 3 minutes. L\'écran peut rester figé, ne ferme pas le jeu.'; d.style.cssText = 'position:fixed;left:0;right:0;bottom:max(6px,env(safe-area-inset-bottom));z-index:9999;text-align:center;pointer-events:none;font:600 13px -apple-system,sans-serif;color:#10212b'; document.body.append(d);
    const k = setInterval(() => { if (e.pret || e.fige) { clearInterval(k); d.remove(); if (e.pret) ecrire('dow-deja', 1); } }, 500); });
  // iOS coupe l'image quand un seul appel graphique attend plus de 15 s. Le jeu prepare 70 programmes d'un coup, puis les attend tous dans un appel :
  // ici chaque programme est attendu a sa creation, puis a son premier dessin. Meme travail, mais aucune attente longue.
  { const P = WebGL2RenderingContext.prototype, lier = P.linkProgram, prendre = P.useProgram, vus = new WeakSet(); let neuf = false;
    P.linkProgram = function (p) { lier.call(this, p); this.getProgramParameter(p, 35714); };
    P.useProgram = function (p) { prendre.call(this, p); if (p && !vus.has(p)) { vus.add(p); neuf = true; } };
    for (const n of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const f = P[n]; P[n] = function (...a) { f.apply(this, a); if (neuf) { neuf = false; this.getError(); } }; } }
  // image coupee quand meme : on relance en mode allege au lieu de rester fige ; deux fois de suite, le garde-fou s'arrete et dit ou
  let coupe = false;
  addEventListener('webglcontextlost', () => { if (coupe || e.fige) return; note(); coupe = true; e.ou += ', image coupée';
    if (document.hidden) { e.v = 0; ecrire(C, e); document.addEventListener('visibilitychange', () => location.reload(), { once: true }); } else { e.v = Date.now(); ecrire(C, e); location.reload(); } }, true);
  const quitter = () => { if (coupe) return; e.v = 0; ecrire(C, e); }; setInterval(note, 1000); setTimeout(() => { e.fini = true; }, 90000); addEventListener('pagehide', quitter); document.addEventListener('visibilitychange', () => document.hidden ? quitter() : note());
})();
