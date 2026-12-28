// Ajoute seulement dans l'application iPhone, avant le jeu.
// 1. qualite « Bas » des la premiere seconde : ni grands tampons d'ecran ni carte d'ombres pour rien
// 2. garde-fou : iOS ferme la page quand elle prend trop de memoire et l'application la rouvre aussitot ; apres deux essais rates, on s'arrete et on dit ou
(() => {
  const lire = c => { try { return JSON.parse(localStorage.getItem(c)); } catch (e) { return null; } }, ecrire = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) { /* stockage plein */ } };
  if (localStorage.getItem('dow-quality') === null) ecrire('dow-quality', 0);
  const C = 'dow-essais', av = lire(C), rate = av && !av.fini && Date.now() - av.t < 180000, e = { n: rate ? av.n + 1 : 1, t: Date.now(), ou: 'debut', fini: false };
  if (rate && av.n >= 2) {
    ecrire(C, { ...av, fini: true });
    document.addEventListener('DOMContentLoaded', () => {
      const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#10212b;color:#f4efe6;font:17px/1.45 -apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:14px';
      const p = t => { const x = document.createElement('p'); x.style.margin = 0; x.textContent = t; d.append(x); }; p('Le jeu s\'est arrêté deux fois de suite sur cet iPhone.'); p('Arrêt à : ' + av.ou); p('Ferme les autres applications, puis réessaie.');
      const b = document.createElement('button'); b.textContent = 'Réessayer'; b.style.cssText = 'font:600 17px -apple-system,sans-serif;padding:12px 26px;border:0;border-radius:10px;background:#e8391a;color:#fff'; b.onclick = () => location.reload(); d.append(b); document.body.append(d);
    });
    window.DOW_ARRET = true; return;
  }
  ecrire(C, e);
  const note = () => { if (e.fini) return; const n = document.getElementById('loadpct'), t = document.getElementById('loadtxt'), pret = [...document.querySelectorAll('#start')].some(x => x.offsetParent); e.ou = pret ? 'accueil' : n && n.offsetParent ? `${n.textContent.trim()} ${t ? t.textContent : ''}` : 'en jeu'; ecrire(C, e); };
  const m = setInterval(note, 400); setTimeout(() => { e.fini = true; ecrire(C, e); clearInterval(m); }, 90000);
})();
