// Ajoute seulement dans l'application iPhone, avant le jeu.
// 1. qualite « Bas » des la premiere seconde : ni grands tampons d'ecran ni carte d'ombres pour rien
// 2. garde-fou : iOS ferme la page quand elle prend trop de memoire et l'application la rouvre aussitot ; apres deux essais rates, on s'arrete et on dit ou
(() => {
  const lire = c => { try { return JSON.parse(localStorage.getItem(c)); } catch (e) { return null; } }, ecrire = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) { /* stockage plein */ } };
  if (localStorage.getItem('dow-quality') === null) ecrire('dow-quality', 0);
  const C = 'dow-essais', av = lire(C), rate = !!av && Date.now() - (av.v || 0) < 20000, e = { n: rate ? (av.fini ? 0 : av.n) + 1 : 0, v: Date.now(), ou: 'debut', fini: false }; // v : dernier signe de vie, remis a zero quand on quitte l'application normalement
  if (e.n >= 2) {
    ecrire(C, { ...av, v: 0 });
    document.addEventListener('DOMContentLoaded', () => {
      const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#10212b;color:#f4efe6;font:17px/1.45 -apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:14px';
      const p = t => { const x = document.createElement('p'); x.style.margin = 0; x.textContent = t; d.append(x); }; p('Le jeu s\'est arrêté deux fois de suite sur cet iPhone.'); p('Arrêt à : ' + av.ou + ' (version 6, mode allégé)'); p('Ferme les autres applications, puis réessaie.');
      const b = document.createElement('button'); b.textContent = 'Réessayer'; b.style.cssText = 'font:600 17px -apple-system,sans-serif;padding:12px 26px;border:0;border-radius:10px;background:#e8391a;color:#fff'; b.onclick = () => location.reload(); d.append(b); document.body.append(d);
    });
    window.DOW_ARRET = true; return;
  }
  ecrire(C, e); window.DOW_SECOURS = !!rate || lire('dow-secours') === 1; if (rate) ecrire('dow-secours', 1); // deja ferme une fois : version encore plus legere, gardee pour les prochains lancements
  const note = () => { if (document.hidden) return; e.v = Date.now(); if (!e.fini) { const n = document.getElementById('loadpct'), t = document.getElementById('loadtxt'), b = document.getElementById('start'); e.ou = b && b.offsetParent ? 'accueil' : n && n.offsetParent ? `${n.textContent.trim()} ${t ? t.textContent : ''}` : 'en jeu'; } ecrire(C, e); };
  const quitter = () => { e.v = 0; ecrire(C, e); }; setInterval(note, 1000); setTimeout(() => { e.fini = true; }, 90000); addEventListener('pagehide', quitter); document.addEventListener('visibilitychange', () => document.hidden ? quitter() : note());
})();
