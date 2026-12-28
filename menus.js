// Pause. Styles dans couleurs.css. Tout le texte passe par textContent.
//   ville() : { titre, avance, but } de la mission ; actionsVille() : [[nom, action]] en plus dans la pause en ville
//   creerPause({ enCourse, ville, actionsVille, bilan, pause, reprendre, recommencer, replacer, vue, camera, commandes, courses, quitter })
import { motSVG } from './grand-mot.js?v=2';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
export function creerPause(o) {
  const boite = el('div', 'pause'), f = el('div', 'pause-f'), titre = el('h2'), sous = el('p', 'sous'), but = el('p', 'but'), liste = el('div', 'liste'); titre.setAttribute('aria-label', 'Pause'); titre.append(motSVG('Pause')); boite.tabIndex = -1; boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-modal', 'true'); boite.setAttribute('aria-label', 'Pause');
  const bilan = el('div', 'bilan'); const astuce = el('p', 'astuce', 'Échap pour reprendre'); f.append(titre, sous, but, liste, astuce); boite.append(f, bilan); document.body.append(boite); let ouvert = false;
  const rond = el('button', 'hud'); rond.id = 'btpause'; rond.type = 'button'; rond.setAttribute('aria-label', 'Pause'); rond.append(el('i'), el('i')); rond.onclick = () => { rond.blur(); o.pause(); }; document.body.append(rond);
  function ouvrir() {
    if (ouvert) return; ouvert = true; const c = o.enCourse(); const m = !c && o.ville ? o.ville() : null; sous.textContent = c || (m && m.titre ? m.titre + (m.avance ? `, ${m.avance}` : '') : 'Balade en ville'); but.textContent = m && m.but || ''; but.hidden = !but.textContent; boite.classList.toggle('ville', !c); liste.replaceChildren();
    const doigt = document.body.classList.contains('touch'), vue = () => 'Vue : ' + (o.vue ? o.vue() : 'Poursuite').toLowerCase();
    const choix = c ? [['Reprendre', o.reprendre], ['Recommencer', o.recommencer], ['Remettre sur la route', o.replacer], [vue(), (b) => { o.camera?.(); b.textContent = vue(); }, 'vue'], ['Autre course', o.courses], ['Commandes', o.commandes, 'clavier'], ['Quitter la course', o.quitter, 'quitter']]
      : [['Reprendre', o.reprendre], ['Faire une course', o.courses], [vue(), (b) => { o.camera?.(); b.textContent = vue(); }, 'vue'], ...(o.actionsVille ? o.actionsVille() : []), ['Commandes', o.commandes, 'clavier']];
    for (const [nom, f, cls] of choix) { if (cls === 'clavier' && doigt) continue; const b = el('button', 'ligne' + (cls ? ' ' + cls : ''), nom); b.type = 'button'; b.onclick = () => f(b); liste.append(b); }
    remplir(c && o.bilan ? o.bilan() : null); boite.classList.add('ouvert'); document.body.classList.add('en-pause'); liste.firstChild.focus({ preventScroll: true });
  }
  function remplir(b) { // plan du circuit, place, temps, reste, etat de la voiture
    bilan.replaceChildren(); bilan.style.display = b ? '' : 'none'; if (!b) return; const pl = el('div', 'pl'); if (b.plan) pl.append(b.plan); bilan.append(pl);
    for (const [v, n] of [[b.place, 'Place'], [b.temps, 'Temps'], [b.reste, 'Reste à parcourir']]) { const d = el('div'); d.append(el('b', '', v), el('span', '', n)); bilan.append(d); }
    const d = el('div', 'et'), i = el('i'), u = el('u'); u.style.width = `${b.etat}%`; i.append(u); d.append(el('b', '', `${b.etat} %`), el('span', '', 'État de la voiture'), i); bilan.append(d);
  }
  function fermer() { ouvert = false; boite.classList.remove('ouvert'); document.body.classList.remove('en-pause'); if (document.activeElement) document.activeElement.blur(); }
  addEventListener('keydown', (e) => {
    if (!ouvert || e.code === 'KeyI' || document.getElementById('aide')?.classList.contains('ouvert')) return; e.stopImmediatePropagation(); if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) o.reprendre(); return; }
    const b = [...boite.querySelectorAll('button')], i = b.indexOf(document.activeElement), pas = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, Tab: e.shiftKey ? -1 : 1 }[e.code];
    if (pas) { e.preventDefault(); b[(i + pas + b.length) % b.length].focus(); } else if (e.code === 'Space' && e.repeat) e.preventDefault();
  }, true);
  return { ouvrir, fermer, get ouvert() { return ouvert; } };
}
