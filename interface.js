import { CREDITS, SONS, LICENCES } from './credits.js?v=3';
import { chiffresVerre } from './verre-texte.js?v=2';
import { creerBarreFeu } from './barre-feu.js?v=2';
import { motSVG, cadreMot, dessinerMot, policePrete } from './grand-mot.js?v=2';
// Interface du jeu. Styles dans interface.css, squelette dans index.html. Tout le texte passe par textContent.
//   creerChargement()                 ouverture : l'affiche DAKAR prend sa couleur avec la progression, puis devient l'accueil
//   creerUI({ circuits, voitures, cote, record, demarrer, fermer, garage, peintures })   menu, course, résultats
//   creerHUD({ eau, rues })           compteur, carte ronde, ville, aide des commandes
//   creerTactile({ keys, reveil })    commandes au doigt
// dessinerCarte(ctx, o) est exportée seule pour qui veut dessiner la carte ailleurs.

const SVG = 'http://www.w3.org/2000/svg', $ = (id) => document.getElementById(id);
const HEURES = [['jour', 'Jour'], ['soir', 'Fin de journée'], ['nuit', 'Nuit'], ['pluie', 'Pluie'], ['harmattan', 'Harmattan'], ['orage', 'Orage']];
const NIVEAUX = [['facile', 'Facile'], ['normal', 'Normal'], ['difficile', 'Difficile']];
// le grand mot derriere la voiture ou le trace ; sans entree ici, le mot le plus long du nom
const MOTS = { ferrari: 'Ferrari', etron: 'e-tron', k025: 'Ngor', k004: 'Gorée', k040: 'Ouakam', k039: 'Kayar', k050: 'Soumbé', k049: 'Saly', k011: 'Yoff', k002_02: 'Sicap', k038: 'Fann', k051: 'Mermoz', k006: 'Lompoul', s_g: 'Gros 4x4', audis4: 'Audi S4', civic: 'Civic', mercedes: 'Mercedes', peugeot405: 'Peugeot', corolla: 'Corolla', carrapide: 'Car rapide', carrapide_mini: 'Petit car', r_proto: 'Proto', r_pick: 'Pick-up', r_camion: 'Camion', r_proto2: 'Almadies', r_pick2: 'Sahel', r_camion2: 'Fleuve', r_fauve: 'Fauve', r_rat: 'Rat', r_belier: 'Bélier', b_buggy: 'Buggy', b_carrapide: 'Blindé', b_405: '405', b_mercedes: 'Ferraille', b_taxi: 'Rouillé', b_ndiaga: 'Guerre',
  plateau: 'Plateau', medina: 'Médina', corniche: 'Corniche', nord: 'Almadies', traversee: 'Traversée', tour: 'Le tour', plage: 'Yoff' };
const motDe = (o) => MOTS[o.id] || String(o.nom).split(/[\s,]+/).reduce((a, b) => b.length > a.length ? b : a, '');
const PEINTURES = [
  { id: 'craie', nom: 'Blanc nacré', couleur: 0xf4f1ea }, { id: 'encre', nom: 'Bleu encre', couleur: 0x0a2a5c }, { id: 'ocean', nom: 'Bleu océan', couleur: 0x0072d6 }, { id: 'baobab', nom: 'Vert baobab', couleur: 0x0b7a46 },
  { id: 'taxi', nom: 'Jaune taxi', couleur: 0xffb800 }, { id: 'balise', nom: 'Orange balise', couleur: 0xff5a06 }, { id: 'laterite', nom: 'Rouge bissap', couleur: 0xb80a2c },
];

function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function svg(tag, attrs, parent, txt) { const e = document.createElementNS(SVG, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (txt != null) e.textContent = txt; if (parent) parent.appendChild(e); return e; }
function bouton(cls, txt, clic) { const b = el('button', cls, txt); b.type = 'button'; if (clic) b.onclick = clic; return b; }
// N'écrit dans la page que si la valeur affichée change : ces fonctions sont appelées à chaque image.
function ecrire(e, v) { if (e._v !== v) { e._v = v; e.textContent = v; } }
function classe(e, nom, on) { on = !!on; const k = '_c' + nom; if (e[k] !== on) { e[k] = on; e.classList.toggle(nom, on); } }
function attr(e, nom, v) { const k = '_a' + nom; if (e[k] !== v) { e[k] = v; e.setAttribute(nom, v); } }
const chevron = (sens) => { const s = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); svg('path', { d: sens < 0 ? 'M15.5 3 6.5 12l9 9' : 'M8.5 3l9 9-9 9', fill: 'none', stroke: 'currentColor', 'stroke-width': 3.4 }, s); return s; };

const borne = (v, a, b) => v < a ? a : v > b ? b : v;
const suffixe = (n) => n === 1 ? 're' : 'e';
function duree(s, vide = 'Aucun') {
  if (s == null || !isFinite(s)) return vide;
  const d = Math.floor(Math.max(0, s) * 10 + 1e-6), m = Math.floor(d / 600), r = d % 600;
  return `${m}:${String(Math.floor(r / 10)).padStart(2, '0')},${r % 10}`;
}
const virgule = (n) => n.toFixed(1).replace('.', ',').replace(',0', '');
const distance = (m) => m == null || !isFinite(m) ? '' : m >= 995 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${Math.round(Math.max(0, m) / 10) * 10} m`;
const trajet = (c) => c.tours > 1 ? `${c.tours} tours de ${virgule(c.km)} km` : c.tours === 1 ? `1 tour de ${virgule(c.km)} km` : `Aller simple, ${virgule(c.km)} km`;
const ecart = (s, tete) => s == null || !isFinite(s) ? '' : Math.abs(s) < 0.05 ? (tete ? 'en tête' : '') : `${s > 0 ? '+' : '−'}${Math.abs(s).toFixed(1).replace('.', ',')}`;
const estTactile = () => document.body.classList.contains('touch');
const majModal = () => document.body.classList.toggle('modal', !!document.querySelector('.menu.ouvert,.res.ouvert'));

// ================================================================ Ouverture
let ouvrirAide = null; // donnee par creerHUD : l'accueil montre les commandes lui aussi
export function creerChargement(racine = $('loading')) {
  const txt = $('loadtxt'), pct = $('loadpct'); let vu = -1, attente = null, garage = null, repos = 0; document.body.classList.add('accueil');
  function progres(p, texte) { p = borne(p, 0, 1); if (texte) { const t = texte.replace(/^Chargement (des |de la |du )/, ''); ecrire(txt, t[0].toUpperCase() + t.slice(1)); } const n = Math.round(p * 100); if (n <= vu) return; vu = n; racine.style.setProperty('--p', n); ecrire(pct, `${n} %`); racine.setAttribute('aria-valuenow', n); }
  // Entrée lance le bouton principal même si le focus a quitté les boutons (clic dans le décor)
  addEventListener('keydown', (e) => {
    if (e.repeat || racine.hidden || !racine.classList.contains('pret') || racine.classList.contains('parti') || $('aide')?.classList.contains('ouvert')) return; const f = document.activeElement, b = [...racine.querySelectorAll('button')].filter((x) => !x.hidden), i = b.indexOf(f);
    if (e.code === 'Enter' && i < 0) { e.preventDefault(); e.stopImmediatePropagation(); b[0].click(); } else if (/^Arrow/.test(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); b[(i + (/Left|Up/.test(e.code) ? -1 : 1) + b.length) % b.length].focus(); }
  }, true);
  return {
    progres,
    // courses, ville : actions des deux boutons ; garage : prepare sous l'affiche, puis au repos tant qu'elle le couvre
    pret({ courses, ville, garage: g } = {}) {
      garage = g || garage; progres(1); racine.classList.add('pret'); racine.removeAttribute('role'); const c = $('startrace'), v = $('start'), a = $('startaide');
      if (!courses) c.hidden = true; else c.onclick = () => { partir(); courses(); }; v.onclick = () => { partir(); ville && ville(); }; a.onclick = () => ouvrirAide && ouvrirAide(true);
      clearTimeout(repos); repos = setTimeout(() => garage && garage.dormir(true), 2500); (courses ? c : v).focus({ preventScroll: true });
    },
    partir, get visible() { return !racine.hidden; },
    retour(o) { clearTimeout(attente); racine.hidden = false; document.body.classList.add('accueil'); racine.classList.remove('parti'); this.pret(o); },
  };
  function partir(net) { clearTimeout(repos); if (garage) garage.dormir(false); document.body.classList.remove('accueil'); racine.classList.add('parti'); clearTimeout(attente); if (net) racine.hidden = true; else attente = setTimeout(() => { racine.hidden = true; }, 450); }
}

// ================================================================ Tracés
function dedans(x, z, p) { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; }
function faiseurDePlans(circuits, cote) {
  let mer = '', inverse = false;
  if (cote && cote.length > 5) { // l'eau, une seule fois, en mètres ; chaque plan la réutilise avec sa propre échelle
    for (let i = 0; i < cote.length; i += 2) mer += `${i ? 'L' : 'M'}${Math.round(cote[i])} ${Math.round(cote[i + 1])}`; mer += 'Z';
    let n = 0, t = 0; for (const c of circuits) for (let i = 0; i < c.pts.length; i += 40) { t++; if (dedans(c.pts[i], c.pts[i + 1], cote)) n++; } inverse = n > t / 2;
    const d = svg('svg', { width: 0, height: 0, style: 'position:absolute', 'aria-hidden': 'true' }, document.body); svg('path', { id: 'ui-mer', d: inverse ? `M-90000-90000H90000V90000H-90000Z${mer}` : mer, 'fill-rule': 'evenodd' }, svg('defs', {}, d));
  }
  return (c, W = 360, H = 200, marge = 30, moi = null) => {
    const p = c.pts; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); }
    const k = Math.min((W - 2 * marge) / (x1 - x0), (H - 2 * marge) / (z1 - z0)), ox = W / 2 - (x0 + x1) / 2 * k, oz = H / 2 - (z0 + z1) / 2 * k;
    let d = '', lx = 1e9, lz = 1e9; for (let i = 0; i < p.length; i += 2) { const x = p[i] * k + ox, z = p[i + 1] * k + oz; if (Math.hypot(x - lx, z - lz) < 1.2 && i < p.length - 2) continue; d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${z.toFixed(1)}`; lx = x; lz = z; }
    if (c.tours) d += 'Z'; const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet', overflow: 'visible', 'aria-hidden': 'true' });
    if (mer) svg('use', { href: '#ui-mer', class: 'eau', transform: `translate(${ox.toFixed(2)} ${oz.toFixed(2)}) scale(${k.toFixed(6)})` }, s);
    svg('path', { d, class: 'gaine' }, s); svg('path', { d, class: 'trace', pathLength: 100 }, s);
    const b = (i, cls) => svg('circle', { cx: (p[i] * k + ox).toFixed(1), cy: (p[i + 1] * k + oz).toFixed(1), r: 7, class: cls }, s); if (!c.tours) b(p.length - 2, 'bout bout-fin'); b(0, 'bout');
    if (moi) svg('circle', { cx: (moi.x * k + ox).toFixed(1), cy: (moi.z * k + oz).toFixed(1), r: 8.5, class: 'moi' }, s); return s;
  };
}

// ================================================================ Menu, course, résultats
export function creerUI({ circuits, voitures, cote, record, demarrer, fermer, garage = null, peintures = PEINTURES }) {
  const ETAPES = ['voiture', 'circuit', 'depart'], plan = faiseurDePlans(circuits, cote);
  const etat = { voiture: voitures[0] && voitures[0].id, circuit: circuits[0] && circuits[0].id, niveau: 'normal', heure: 'jour', peinture: null };
  try { const s = JSON.parse(localStorage.getItem('dow-choix')); if (s) for (const k in etat) if (s[k] != null) etat[k] = s[k]; } catch (e) { }
  const garder = () => { try { localStorage.setItem('dow-choix', JSON.stringify(etat)); } catch (e) { } };
  const voiture = () => voitures.find((v) => v.id === etat.voiture) || voitures[0], circuit = () => circuits.find((c) => c.id === etat.circuit) || circuits[0];
  let etape = 'voiture';

  const menu = el('div', 'menu'); menu.tabIndex = -1; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Préparer une course');
  // --- scène
  const scene = el('div', 'scene'), g = bouton('pas pas-g', null, () => changer(-1)), d = bouton('pas pas-d', null, () => changer(1)); g.setAttribute('aria-label', 'Voiture précédente'); d.setAttribute('aria-label', 'Voiture suivante'); g.append(chevron(-1)); d.append(chevron(1));
  scene.append(g, d); let glisse = null;
  scene.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; glisse = e.clientX; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove', (e) => { if (glisse === null) return; if (garage) garage.tourner(e.clientX - glisse); glisse = e.clientX; });
  for (const ev of ['pointerup', 'pointercancel']) scene.addEventListener(ev, () => { glisse = null; });
  const sortie = bouton('fermer', 'Rouler en ville', quitter);
  // --- la route des trois étapes
  const route = el('div', 'route-pas'); route.setAttribute('role', 'group'); route.setAttribute('aria-label', 'Étapes');
  const jalons = ETAPES.map((e, i) => { const b = bouton('', null, () => aller(e)); b.append(el('span', '', ['Voiture', 'Circuit', 'Départ'][i])); route.append(b); return b; });
  const fiche = el('div', 'fiche');

  // --- 1. voiture
  const vV = el('div', 'volet v-voiture'), nomV = el('h2'), sousV = el('p', 'sous'), tetV = el('div'); nomV.setAttribute('aria-live', 'polite'); tetV.append(nomV, sousV);
  const extremes = {}, donnees = (v) => { // jauges utiles : seulement ce qui vient des données ou de la physique du jeu
    const vm = v.vmaxKmh, ms = vm / 3.6, r = [['vitesse', 'Vitesse', vm, `${Math.round(vm)} km/h`]];
    let t = v.zeroCent; if (t == null && vm > 104) { const a = 14 * (ms / 60 + 0.5); t = -ms / a * Math.log(1 - 27.78 / ms); } // 0 à 100 de updatePlayer, sans nitro
    r.push(['accel', 'Accélération', t == null ? -99 : -t, null]); // les secondes du jeu sont trop courtes pour être montrées : note sur 10
    if (v.tenue != null) r.push(['tenue', 'Tenue de route', v.tenue, `${Math.round(v.tenue * 10)} sur 10`]);
    const m = v.poids ?? (v.len && v.w ? v.len * v.w * (v.len > 5.5 ? 240 : 160) : null); if (m != null) r.push(['poids', 'Poids', m, m >= 1000 ? `${virgule(m / 1000)} t` : `${Math.round(m)} kg`]);
    return r; };
  for (const v of voitures) for (const [k, , n] of donnees(v)) { if (n === -99) continue; const e = extremes[k] || (extremes[k] = [n, n]); e[0] = Math.min(e[0], n); e[1] = Math.max(e[1], n); }
  const jauges = el('dl', 'jauges'), lignes = new Map();
  for (const [k, nom] of donnees(voitures.reduce((a, v) => donnees(v).length > donnees(a).length ? v : a, voitures[0]))) { const b = el('div', 'jauge'), dt = el('dt', '', nom), val = el('b'), dd = el('dd'), i = el('i'); dt.append(val); dd.append(i); b.append(dt, dd); jauges.append(b); lignes.set(k, { b, val, i }); }
  const blocP = el('div'), nomP = el('p', 'nom-peinture'), nomPb = el('b'), pastilles = el('div', 'peintures'); nomP.append('Peinture : ', nomPb); pastilles.setAttribute('role', 'radiogroup'); pastilles.setAttribute('aria-label', 'Peinture');
  const teintes = [{ id: null, nom: 'd’origine', couleur: null }, ...peintures.slice(0, 8)].map((p) => { const b = bouton('peinture', null, () => peindre(p.id, true)), i = el('i', p.id ? '' : 'origine'); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', p.id ? p.nom : 'Peinture d’origine'); if (p.id) i.style.background = '#' + p.couleur.toString(16).padStart(6, '0'); b.append(i); pastilles.append(b); return { p, b }; });
  blocP.append(nomP, pastilles); const regl = el('div', 'reglages'), actV = el('div', 'actions'); regl.append(jauges, blocP); actV.append(bouton('btn btn-un', 'Choisir le circuit', () => aller('circuit'))); const bande = el('div', 'bande'); bande.setAttribute('role', 'radiogroup'); bande.setAttribute('aria-label', 'Voiture');
  const vignettes = voitures.map((v) => { const b = bouton('', null, () => { const s = voitures.indexOf(v) - voitures.indexOf(voiture()); if (s) { etat.voiture = v.id; montrerVoiture(Math.sign(s)); } }), cv = el('canvas'); cv.width = 260; cv.height = 150; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', v.nom); b.title = v.nom; b.append(cv); bande.append(b); return { v, b, cv, fait: false }; });
  function placerBande() { requestAnimationFrame(() => { const o = vignettes.find((q) => q.v === voiture()); if (o) bande.scrollLeft = o.b.offsetLeft - bande.clientWidth / 2 + o.b.offsetWidth / 2; }); }
  function photographier() { if (garage && garage.vignette) for (const o of vignettes) if (!o.fait) { o.fait = true; garage.vignette(o.v.id, o.cv); } }
  bande.addEventListener('wheel', (e) => { if (e.deltaY) { bande.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  vV.append(tetV, bande, actV, regl);

  // --- 2. circuit : la liste a gauche, le trace en grand devant le nom du quartier
  const vC = el('div', 'volet v-circuit'), cartes = el('div', 'cartes'), vue = el('div', 'grand-plan'), motC = motSVG('Dakar'), traceC = el('div', 'trace-c'), pied = el('div', 'pied'), dit = el('div', 'dit'), texteC = el('p'), infoC = el('p', 'info'), longC = el('b'), recC = el('span'), actC = el('div', 'actions'); cartes.setAttribute('role', 'radiogroup'); cartes.setAttribute('aria-label', 'Circuit'); vue.append(motC, traceC); infoC.append(longC, recC); dit.append(infoC, texteC);
  const choixC = circuits.map((c) => { const b = bouton('carte', null, () => choisirCircuit(c.id)); b.setAttribute('role', 'radio'); b.append(el('strong', '', c.nom), el('span', 'meta', `${virgule(c.km)} km`)); b.ondblclick = () => aller('depart'); cartes.append(b); return { c, b }; });
  actC.append(bouton('btn btn-deux', 'Retour', () => aller('voiture')), bouton('btn btn-un', 'Choisir ce circuit', () => aller('depart'))); pied.append(dit, actC); vC.append(cartes, vue, pied);
  function tracer() { const w = traceC.clientWidth, h = traceC.clientHeight; if (w < 9 || h < 9) return; const c = circuit(); motC.ecrire(motDe(c)); const q = cadreMot(motDe(c), vue.clientWidth, vue.clientHeight); motC.style.width = `${q.l}px`; motC.style.height = `${q.h}px`; traceC.replaceChildren(plan(c, w, h, Math.min(w, h) * 0.12)); }

  // --- 3. départ
  const vD = el('div', 'volet v-depart'), recap = el('div', 'recap'), tetD = el('div'), nomD = el('h2'), sousD = el('p', 'sous'), blocN = el('div', 'niveau'), rad = el('div', 'niveaux'), actD = el('div', 'actions'), grp = el('div', 'groupe');
  rad.setAttribute('role', 'radiogroup'); rad.setAttribute('aria-label', 'Niveau des adversaires'); const choixN = NIVEAUX.map(([id, nom]) => { const b = bouton('', nom, () => choisirNiveau(id)); b.setAttribute('role', 'radio'); rad.append(b); return { id, b }; });
  tetD.append(nomD, sousD); recap.append(tetD); blocN.append(el('p', '', 'Niveau des adversaires'), rad); const blocH = el('div', 'niveau'), radH = el('div', 'niveaux'); radH.setAttribute('role', 'radiogroup'); radH.setAttribute('aria-label', 'Moment de la journée'); const choixH = HEURES.map(([id, nom]) => { const b = bouton('', nom, () => choisirHeure(id)); b.setAttribute('role', 'radio'); radH.append(b); return { id, b }; }); blocH.append(el('p', '', 'Moment de la journée'), radH); const touches = el('p', 'touches', 'Flèches pour conduire, Maj pour la nitro, Espace pour le frein à main');
  grp.append(bouton('btn btn-deux', 'Retour', () => aller('circuit')), bouton('btn btn-un', 'Démarrer la course', lancer)); actD.append(touches, grp); vD.append(recap, blocH, blocN, actD);
  fiche.append(vV, vC, vD); menu.append(scene, sortie, route, fiche);

  const radio = (liste, on, focus) => { for (const o of liste) { const s = on(o); o.b.setAttribute('aria-checked', s); o.b.tabIndex = s ? 0 : -1; if (s && focus) o.b.focus(); } };
  function montrerVoiture(sens) {
    const v = voiture(); etat.voiture = v.id; radio(vignettes, (o) => o.v === v, bande.contains(document.activeElement)); placerBande(); photographier(); ecrire(nomV, v.nom.replace(/-/g, '-\u2060')); /* « e-tron » ne se coupe pas au tiret */ ecrire(sousV, v.classe === 'desert' ? 'Machine du désert' : v.classe === 'rallye' ? 'Véhicule de rallye' : 'Voiture de route');
    const ds = new Map(donnees(v).map((x) => [x[0], x])); for (const [k, l] of lignes) { const x = ds.get(k); l.b.style.visibility = x ? '' : 'hidden'; if (!x) continue; const [a, z] = extremes[k] || [0, 1], n = x[2] === -99 ? 0 : z > a ? (x[2] - a) / (z - a) : 1; ecrire(l.val, x[3] ?? `${Math.round(1 + 9 * n)} sur 10`); l.i.style.transform = `scaleX(${(x[2] === -99 ? 0.1 : 0.2 + 0.8 * n).toFixed(3)})`; }
    if (garage) garage.montrer(v.id, sens); cadrer(); const ok = !garage || !garage.peignable || garage.peignable(v.id); for (const t of teintes) t.b.disabled = !ok && t.p.id !== null; blocP.style.display = ok ? '' : 'none'; if (menuOuvert()) garder();
  }
  function changer(pas) { const i = voitures.indexOf(voiture()); etat.voiture = voitures[(i + pas + voitures.length) % voitures.length].id; montrerVoiture(pas); }
  function peindre(id, focus) { const t = teintes.find((q) => q.p.id === id) || teintes[0]; etat.peinture = t.p.id; radio(teintes, (o) => o === t, focus && pastilles.contains(document.activeElement)); ecrire(nomPb, t.p.nom.toLowerCase()); if (garage) garage.peindre(t.p.id === null ? null : peintures === PEINTURES ? t.p.couleur : t.p.id); if (menuOuvert()) garder(); }
  function choisirCircuit(id, focus) { if (!circuits.some((c) => c.id === id)) id = circuits[0].id; etat.circuit = id; radio(choixC, (o) => o.c.id === id, focus); const o = choixC.find((q) => q.c.id === id); if (focus) o.b.scrollIntoView({ block: 'nearest' }); ecrire(texteC, o.c.texte || ''); ecrire(longC, trajet(o.c)); { const t = record ? record(id) : null; ecrire(recC, t == null ? '' : `Record ${duree(t)}`); } if (etape === 'circuit') tracer(); if (menuOuvert()) garder(); }
  function choisirHeure(id, focus) { if (!HEURES.some((n) => n[0] === id)) id = 'jour'; etat.heure = id; radio(choixH, (o) => o.id === id, focus); if (menuOuvert()) garder(); }
  function choisirNiveau(id, focus) { if (!NIVEAUX.some((n) => n[0] === id)) id = 'normal'; etat.niveau = id; radio(choixN, (o) => o.id === id, focus); if (menuOuvert()) garder(); }
  // La voiture se pose juste au-dessus du volet, devant le mot : tout se mesure sur la page, a toutes les tailles
  let fondVu = '';
  function cadrer() {
    if (!menuOuvert()) return; if (etape === 'circuit') { tracer(); return; } if (!garage) return; const W = innerWidth, H = innerHeight, v = etape === 'depart' ? vD : vV, r = v.getBoundingClientRect(), m = r.left, y0 = route.getBoundingClientRect().bottom + H * 0.022, solY = r.top - H * 0.045, mot = motDe(etape === 'depart' ? circuit() : voiture());
    if (r.width < 9) return; const h = Math.max(40, solY - H * 0.06 - y0), l = Math.min(r.width, h * 3.4); garage.cadrer({ x: 0.5, sol: solY / H, largeur: Math.min(0.62, Math.min(r.width, h * 2.2) / W), haut: Math.max(0.12, (h * 0.8 + H * 0.06) / H) });
    const cle = [mot, W, H, y0 | 0, h | 0].join(); if (cle === fondVu) return; const neuf = !fondVu.startsWith(mot + ','); fondVu = cle; garage.fond((g, w, hh, k) => { const c = cadreMot(mot, l, h); dessinerMot(g, mot, (W - c.l) / 2 * k, (y0 + (h - c.h) * 0.6) * k, c.l * k, c.h * k); }, neuf);
  }
  policePrete.then(() => { fondVu = ''; cadrer(); });
  function aller(e) {
    const avant = ETAPES.indexOf(etape), i = ETAPES.indexOf(e); etape = e; menu.dataset.etape = e; if (e === 'voiture') placerBande(); 
    jalons.forEach((b, k) => { classe(b, 'fait', k < i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    if (garage) garage.dormir(e === 'circuit'); if (e === 'circuit') { choisirCircuit(etat.circuit); choixC.find((o) => o.c.id === etat.circuit).b.scrollIntoView({ block: 'nearest' }); }
    if (e === 'depart') { const c = circuit(); ecrire(nomD, c.nom); ecrire(sousD, `${voiture().nom}, ${trajet(c).toLowerCase()}`); }
    if (i !== avant) { const v = [vV, vC, vD][i]; v.classList.remove('monte'); void v.offsetWidth; v.classList.add('monte'); }
    cadrer(); menu.focus({ preventScroll: true });
  }
  if (window.ResizeObserver) new ResizeObserver(cadrer).observe(scene); addEventListener('resize', cadrer);
  const menuOuvert = () => menu.classList.contains('ouvert');
  function ouvrirMenu(defauts) { // { voiture, circuit, niveau, peinture, etape }
    fermerResultats(); menu.classList.add('ouvert'); fondVu = ''; majModal(); const q = defauts || {}; for (const k in etat) if (q[k] !== undefined) etat[k] = q[k];
    montrerVoiture(0); peindre(etat.peinture); choisirCircuit(etat.circuit); choisirNiveau(etat.niveau); choisirHeure(etat.heure); aller(q.etape || (q.circuit ? 'circuit' : 'voiture'));
  }
  function fermerMenu() { if (menuOuvert()) { if (garage) garage.dormir(false); menu.classList.remove('ouvert'); majModal(); } }
  function quitter() { fermerMenu(); if (fermer) fermer(); }
  function lancer() { garder(); fermerMenu(); const p = peintures.find((q) => q.id === etat.peinture); demarrer({ circuit: circuit().id, voiture: voiture().id, niveau: etat.niveau, heure: etat.heure, peinture: p ? p.couleur : null }); }
  const suite = () => etape === 'depart' ? lancer() : aller(ETAPES[ETAPES.indexOf(etape) + 1]);
  function flecheMenu(code) {
    const h = code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : 0, v = code === 'ArrowUp' ? -1 : code === 'ArrowDown' ? 1 : 0;
    if (etape === 'voiture') { if (h) return changer(h); if (blocP.style.visibility === 'hidden') return; const i = teintes.findIndex((t) => t.p.id === etat.peinture); peindre(teintes[(i + v + teintes.length) % teintes.length].p.id, true); return; }
    if (etape === 'circuit') { const j = choixC.findIndex((o) => o.c.id === etat.circuit) + (h || v); if (j >= 0 && j < choixC.length) choisirCircuit(choixC[j].c.id, true); return; }
    const surH = radH.contains(document.activeElement); if (v) { const o = v < 0 ? choixH.find((q) => q.id === etat.heure) : choixN.find((q) => q.id === etat.niveau); o.b.focus(); return; } // haut et bas passent d'une ligne a l'autre
    const L = surH ? HEURES : NIVEAUX, i = L.findIndex((q) => q[0] === (surH ? etat.heure : etat.niveau)); (surH ? choisirHeure : choisirNiveau)(L[borne(i + h, 0, L.length - 1)][0], true);
  }

  // --- résultats
  const res = el('div', 'res'); res.tabIndex = -1; res.setAttribute('role', 'dialog'); res.setAttribute('aria-modal', 'true'); res.setAttribute('aria-label', 'Résultats de la course'); let actions = null;
  const resOuvert = () => res.classList.contains('ouvert');
  function fermerResultats() { if (resOuvert()) { res.classList.remove('ouvert'); actions = null; majModal(); } }
  function agir(nom) { const f = actions && actions[nom]; fermerResultats(); if (f) f(); }
  function resultats(r) {
    fermerMenu(); hud(null); feux(null); actions = { rejouer: r.rejouer, menu: r.menu, ville: r.ville }; const c = circuits.find((o) => o.id === r.circuit || o.nom === r.circuit), f = el('div', 'res-f'), h = el('h2'), titre = r.position == null ? 'Arrivée' : r.position === 1 ? 'Victoire' : `${r.position}${suffixe(r.position)} place`, sousR = el('p', 'sous');
    h.setAttribute('aria-label', titre); h.append(motSVG(titre)); sousR.append(el('b', '', c ? c.nom : r.circuit || ''), el('span', '', r.position == null ? '' : `${r.sur} voitures au départ`)); f.append(h, sousR); if (r.record) f.append(el('p', 'nouveau', 'Nouveau record'));
    const b = el('div', 'bilan'), un = (n, v, cls) => { const q = el('div', cls); q.append(el('span', '', n), el('b', 'chiffres', v)); b.append(q); }; un('Ton temps', duree(r.temps, 'Non classé')); if (r.gain != null) un('Gain', `+${Math.round(r.gain).toLocaleString('fr-FR')} FCFA`, 'plus');
    const ol = el('ol', 'chiffres'), l = r.classement || []; l.forEach((o, i) => { const li = el('li', o.joueur ? 'moi' : ''); li.append(el('span', '', i + 1), el('span', '', o.nom), el('span', '', i && l[0].temps != null && o.temps != null ? `+${(o.temps - l[0].temps).toFixed(1).replace('.', ',')}` : duree(o.temps, 'Abandon'))); ol.append(li); });
    const bs = el('div', 'boutons'); bs.append(bouton('btn btn-un', 'Rejouer', () => agir('rejouer')), bouton('btn btn-deux', 'Autre circuit', () => agir('menu')), bouton('btn btn-deux', 'Rouler en ville', () => agir('ville')));
    f.append(b, ol, bs); res.replaceChildren(f); res.classList.add('ouvert'); f.scrollTop = 0; majModal(); res.focus({ preventScroll: true }); // le focus va au panneau : Espace (frein à main) ne déclenche rien
  }

  // --- clavier : en capture, avant le jeu. Les keyup restent libres.
  addEventListener('keydown', (e) => {
    const m = menuOuvert(), r = resOuvert(); if (!m && !r) return; e.stopImmediatePropagation(); if (e.ctrlKey || e.altKey || e.metaKey) return;
    const code = e.code || e.key, f = document.activeElement, boite = m ? menu : res, surBouton = f && f.tagName === 'BUTTON' && boite.contains(f) && f.getAttribute('role') !== 'radio';
    if (code === 'Escape') { e.preventDefault(); if (e.repeat) return; if (r) agir('ville'); else if (etape === 'voiture') quitter(); else aller(ETAPES[ETAPES.indexOf(etape) - 1]); return; }
    if (code === 'Enter' || code === 'NumpadEnter') { e.preventDefault(); if (e.repeat) return; if (surBouton) f.click(); else if (m) suite(); else agir('rejouer'); return; }
    if (code === 'Space' && e.repeat) return e.preventDefault();
    if (code.startsWith('Arrow')) { e.preventDefault(); if (m) return flecheMenu(code); const b = [...res.querySelectorAll('button')], i = b.indexOf(f), pas = code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : 1; b[i < 0 ? 0 : (i + pas + b.length) % b.length].focus(); return; }
    if (code === 'Tab') { const b = [...boite.querySelectorAll('button')].filter((x) => x.tabIndex >= 0 && !x.disabled && x.offsetParent !== null && getComputedStyle(x).visibility !== 'hidden'), i = b.indexOf(f); e.preventDefault(); if (b.length) b[i < 0 ? (e.shiftKey ? b.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
  }, true);

  // --- écran de course
  const rang = el('div', 'hud course rang'), rn = el('div', 'rang-n'), rB = el('b'), rN = el('span'), verreRang = chiffresVerre(rN), rS = el('sup'), rSur = el('span'), ol = el('ol'); rB.append(rN); { const c = el('span', 'rang-s'); c.append(rS, rSur); rn.append(rB, c); } rang.append(rn, ol);
  const chr = el('div', 'hud course chrono'), cT = el('b'), cP = el('p'), cR = el('small'); chr.append(cT, cP, cR);
  const avis = el('div', 'hud avis'); avis.setAttribute('role', 'status'); const lg = Array.from({ length: 4 }, () => { const li = el('li'), c = [el('span'), el('span'), el('span')]; li.append(...c); ol.append(li); return { li, c }; });
  let visible = false, posAvant = 0, devant = '', dernier = 0, finAvis = 0, texteA = '', typeA = '';
  function annoncer(texte, type = '', s = 1.8) { texteA = texte; typeA = type; finAvis = performance.now() + s * 1000; montrerAvis(''); clearTimeout(avis._t); avis._t = setTimeout(() => montrerAvis(avis._force || ''), s * 1000 + 30); }
  function montrerAvis(force) { avis._force = force; const t = force || (performance.now() < finAvis ? texteA : ''), k = force ? (/sens|circuit|détruit/i.test(force) ? 'alerte' : '') : typeA; if (t) ecrire(avis, t); classe(avis, 'ouvert', t); classe(avis, 'alerte', t && k === 'alerte'); classe(avis, 'gain', t && k === 'gain'); }
  function hud(s) { // { position, sur, tour, tours, temps, restantM, classement, message } ou null
    const on = !!s; if (on !== visible) { visible = on; document.body.classList.toggle('crs-course', on); posAvant = 0; if (!on) montrerAvis(''); } if (!on) return;
    verreRang(s.position); ecrire(rS, suffixe(s.position)); ecrire(rSur, `sur ${s.sur}`); ecrire(cT, duree(s.temps || 0));
    ecrire(cP, s.tours > 1 ? `Tour ${borne(s.tour || 1, 1, s.tours)} sur ${s.tours}` : ''); ecrire(cR, s.restantM != null ? `reste ${distance(s.restantM)}` : '');
    if (posAvant && s.position < posAvant && s.temps > 3 && devant && s.temps - dernier > 2.5) { dernier = s.temps; annoncer(s.position === 1 ? 'Tu prends la tête' : `Tu passes ${devant}`, 'gain'); } if (s.position > posAvant && /^Tu (prends|passes)/.test(texteA)) { finAvis = 0; montrerAvis(avis._force || ''); } /* repasse derriere : le message ne vaut plus */ if (s.temps < dernier) dernier = 0; posAvant = s.position;
    montrerAvis(s.message ? (estTactile() ? s.message.replace(/ ?: ?appuie sur R\b/, ', ouvre la pause puis Remettre sur la route') : s.message) : '');
    const l = s.classement; if (!l || l === ol._l) return; ol._l = l; // le classement n'est réécrit que quand le jeu en donne un nouveau
    let moi = 0; for (let i = 0; i < l.length; i++) if (l[i].joueur) { moi = i; break; } devant = moi ? l[moi - 1].nom : ''; const nb = Math.min(4, l.length), deb = borne(moi - 1, 0, l.length - nb);
    for (let i = 0; i < 4; i++) { const { li, c } = lg[i], o = i < nb ? l[deb + i] : null; li.hidden = !o; if (!o) continue; ecrire(c[0], String(deb + i + 1)); ecrire(c[1], o.nom); ecrire(c[2], o.joueur ? '' : ecart(o.ecartS)); classe(li, 'moi', o.joueur); }
  }
  // Les vrais feux sont sur le portique, au-dessus de la route. Ici, un simple chiffre en haut de l'écran.
  const feu = el('div', 'hud feux'), fB = el('b'); feu.append(fB); feu.setAttribute('role', 'status'); let feuN = null, minuteur = 0;
  function feux(n) { if (n === undefined) n = null; if (n === feuN) return; feuN = n; clearTimeout(minuteur); classe(feu, 'ouvert', n !== null); classe(document.body, 'decompte', n !== null); if (n !== null) ecrire(fB, n === 0 ? 'Partez' : String(n)); classe(feu, 'vert', n === 0); if (n === 0) minuteur = setTimeout(() => { classe(feu, 'ouvert', false); classe(document.body, 'decompte', false); }, 900); }

  document.body.append(rang, chr, avis, feu, menu, res);
  return { plan, duree, distance, ouvrirMenu, fermerMenu, menuOuvert, hud, feux, resultats, fermerResultats, annoncer, brancherGarage(o) { garage = o; if (menuOuvert()) { montrerVoiture(0); peindre(etat.peinture); cadrer(); } else if (o) { o.montrer(voiture().id, 0); peindre(etat.peinture); } }, get choix() { return { ...etat }; }, get etape() { return menuOuvert() ? etape : null; } };
}

// ================================================================ Carte ronde
const plans = new WeakMap(); // tracé d'un circuit -> Path2D
function cheminDe(piste) { let p = plans.get(piste); if (p) return p; p = new Path2D(); const P = piste.P; for (let i = 0; i < P.length; i += 3) i ? p.lineTo(P[i].x, P[i].z) : p.moveTo(P[i].x, P[i].z); if (piste.boucle) p.closePath(); else p.lineTo(P[P.length - 1].x, P[P.length - 1].z); plans.set(piste, p); return p; }
// o : { x, z, h, v } joueur, eau: Path2D, rues: Path2D, piste: { P, boucle }, arrivee: {x,z,h}, adversaires: [{x,z}], route: { path }, but: [x,z], police: [{x,z}], lieux: [{x,z,vu}], alerte }
// S : côté du canevas en pixels. Le haut de la carte est l'avant de la voiture.
export function dessinerCarte(g, o) {
  const VIF = '#FF5130';
  const W = g.canvas.width, S = g.canvas.height, R = W / 2, u = S / 200, rayon = 170 + Math.min(280, Math.abs(o.v || 0) * 5.4), k = S * 0.68 / rayon, cy = S * 0.7, a = Math.PI + o.h, c = Math.cos(a), s = Math.sin(a), b = 14 * u;
  const cadre = (d) => { g.beginPath(); g.roundRect(d, d, W - 2 * d, S - 2 * d, b); };
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, S); g.save(); cadre(1); g.clip(); // en course : le trace seul, sans fond ni rues
  g.transform(k * c, k * s, -k * s, k * c, R - (o.x * c - o.z * s) * k, cy - (o.x * s + o.z * c) * k); g.lineCap = g.lineJoin = 'round';
  if (o.eau && !o.piste) { g.fillStyle = 'rgba(70,130,170,.34)'; g.fill(o.eau); }
  if (o.rues && !o.piste) { for (const [t, l] of [['rgba(8,10,12,.5)', 6.4], ['rgba(255,255,255,.92)', 2.6]]) { g.strokeStyle = t; g.lineWidth = l * u / k; g.stroke(o.rues); } }
  if (o.piste) { const p = cheminDe(o.piste); for (const [t, l] of [['rgba(8,10,12,.8)', 16], ['#fff', 7.5]]) { g.strokeStyle = t; g.lineWidth = l * u / k; g.stroke(p); } }
  else if (o.route) { const p = o.route.path; for (const [t, l] of [['rgba(8,14,18,.85)', 10], [VIF, 6]]) { g.strokeStyle = t; g.lineWidth = l * u / k; g.beginPath(); for (let i = 0; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); if (o.but) g.lineTo(o.but[0], o.but[1]); g.stroke(); } }
  const f = o.arrivee; if (f) { // arrivee : damier en travers de la piste
    const x = Math.cos(f.h), z = -Math.sin(f.h), l = 11 * u / k, n = 6; g.lineCap = 'butt'; for (let e = 0; e < 2; e++) for (let i = 0; i < n; i++) { const p0 = -l + 2 * l * i / n, p1 = p0 + 2 * l / n, d = (e - 0.5) * 5 * u / k, X = f.x + Math.sin(f.h) * d, Z = f.z + Math.cos(f.h) * d; g.strokeStyle = (i + e) & 1 ? '#0c141b' : '#fff'; g.lineWidth = 5 * u / k; g.beginPath(); g.moveTo(X + x * p0, Z + z * p0); g.lineTo(X + x * p1, Z + z * p1); g.stroke(); } }
  g.restore();
  const point = (x, z, r, t, bord, tenir) => { const dx = x - o.x, dz = z - o.z, m = (r + (o.piste ? 16 : 4)) * u; let X = R + (dx * c - dz * s) * k, Y = cy + (dx * s + dz * c) * k; if (X < m || X > W - m || Y < m || Y > S - m) { if (!tenir) return; X = Math.min(W - m, Math.max(m, X)); Y = Math.min(S - m, Math.max(m, Y)); } g.beginPath(); g.arc(X, Y, r * u, 0, 7); g.fillStyle = t; g.fill(); g.lineWidth = 2.4 * u; g.strokeStyle = bord; g.stroke(); };
  if (o.lieux) for (const p of o.lieux) point(p.x, p.z, 3.4, p.vu ? 'rgba(255,255,255,.45)' : VIF, '#0c141b', false);
  if (o.but && !o.piste) point(o.but[0], o.but[1], 6, VIF, '#fff', true);
  if (o.adversaires) for (const p of o.adversaires) point(p.x, p.z, 5.4, '#fff', '#0c141b', true);
  if (o.police) for (const p of o.police) point(p.x, p.z, 5.4, '#4F8CFF', '#fff', true);
  g.save(); g.translate(R, cy); g.scale(u, u); g.beginPath(); g.moveTo(0, -15); g.lineTo(11, 11); g.lineTo(0, 5); g.lineTo(-11, 11); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#0c141b'; g.stroke(); g.fillStyle = VIF; g.fill(); g.restore();
  if (o.alerte) { cadre(1); g.lineWidth = 5 * u; g.strokeStyle = '#E32A1B'; g.stroke(); }
}

// ================================================================ Compteur, ville, aide
const arc = (r, a0, a1) => { const p = (a) => { const t = a * Math.PI / 180; return `${(Math.cos(t) * r).toFixed(2)} ${(Math.sin(t) * r).toFixed(2)}`; }; return `M${p(a0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`; };
const AIDE = [
  ['Conduire', [['ArrowUp', 'Flèches', 'accélérer, freiner, tourner'], ['ShiftLeft', 'Maj', 'nitro'], ['Space', 'Espace', 'frein à main'], ['KeyR', 'R', 'revenir sur la route'], ['KeyH', 'H', 'klaxon']]],
  ['Voir', [['KeyC', 'C', 'changer de caméra'], ['KeyM', 'M', 'grande carte'], ['KeyN', 'N', 'heure du jour'], ['KeyK', 'K', 'vue Google 3D'], ['KeyP', 'P', 'qualité de l’image']]],
  ['Jouer', [['KeyX', 'X', 'courses'], ['KeyT', 'T', 'service de taxi'], ['KeyJ', 'J', 'avancer un long trajet'], ['KeyV', 'V', 'changer de voiture'], ['KeyY', 'Y', 'radio']]],
  ['À pied', [['KeyE', 'E', 'sortir, monter, prendre une voiture'], ['ArrowUp', 'Flèches', 'marcher'], ['ShiftLeft', 'Maj', 'courir']]],
  ['Pirater', [['KeyL', 'L', 'un feu'], ['KeyF', 'F', 'un véhicule'], ['KeyG', 'G', 'tout le quartier']]],
  ['Aller à', [['Digit1', '1', 'Dakar'], ['Digit2', '2', 'Diourbel'], ['Digit3', '3', 'Touba']]],
];
function listeCredits() { // titre, auteur, lien et licence de chaque modele telecharge
  const d = el('details', 'credits'), l = el('ul'), lien = (t, u) => { const a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; return a; }; d.append(el('summary', '', 'Crédits des modèles 3D et des sons'));
  for (const [titre, auteur, page, lic] of [...CREDITS, ...SONS]) { const li = el('li'); li.append(lien(titre, page), `, ${auteur}, `, lien(...LICENCES[lic]), ', modifié'); l.append(li); } d.append(l); return d;
}
export function creerHUD({ eau = null, rues = null, regimes = 6 } = {}) {
  // --- cadran : régime (grand arc), caisse à gauche, nitro à droite, vitesse, rapport
  const cad = $('cadran'); cad.setAttribute('viewBox', '-100 -100 200 200'); cad.textContent = '';
  svg('circle', { r: 97, class: 'fond' }, cad); const NS = 30, segs = [];
  for (let i = 0; i < NS; i++) { const a0 = 135 + 270 * i / NS, z = i / NS; segs.push(svg('path', { d: arc(84, a0 + 1.3, a0 + 270 / NS - 1.3), class: 'seg' + (z >= 0.86 ? ' rouge' : z >= 0.7 ? ' chaud' : '') }, cad)); }
  for (let i = 0; i <= 9; i++) { const a = (135 + 30 * i) * Math.PI / 180, x = Math.cos(a), y = Math.sin(a); svg('path', { d: `M${(x * 72).toFixed(1)} ${(y * 72).toFixed(1)}L${(x * 67).toFixed(1)} ${(y * 67).toFixed(1)}`, class: 'grad' }, cad); }
  const jauge = (d, cls) => { svg('path', { d, class: 'piste', 'stroke-width': 5 }, cad); return svg('path', { d, class: cls, pathLength: 100, 'stroke-dasharray': '100 200', 'stroke-dashoffset': 100 }, cad); }; let segN = -1;
  const aNit = jauge(arc(60, 135, 405), 'nitro'), aCai = jauge('M-26 83H26', 'caisse');
  const tV = svg('text', { class: 'v', y: 17 }, cad, '0'); svg('text', { class: 'u', y: 36 }, cad, 'km/h'); const tR = svg('text', { class: 'r', y: 70 }, cad, '1');
  const piles = [-1, 0, 1].map((i) => svg('rect', { x: i * 16 - 6, y: -44, width: 12, height: 5, rx: 1.5, class: 'pile' }, cad)); let rap = 0, plein = true;
  let nitQ = -1; const barN = el('div', 'hud'); barN.id = 'barnitro'; barN.setAttribute('aria-hidden', 'true'); {
    const vit = el('div', 'nv-v'), n = el('span'), u = el('small', '', 'km/h'); vit.append(n, u); barN.append(vit); barN._v = chiffresVerre(n); barN._f = creerBarreFeu(barN); barN.append(el('i', 'nv-etat')); // vitesse, reserve de nitro, puis un filet orange seulement si la voiture est abimee
    document.body.append(barN); }
  function compteur(v, vmax, nitro, boost, caisse, batterie = 0) { // v et vmax en m/s, nitro 0..1, caisse 0..100, batterie 0..3. Renvoie true au moment où la nitro se remplit
    const av = Math.abs(v), pas = Math.max(5, vmax / regimes); while (rap < regimes - 1 && av > (rap + 1) * pas + 0.6) rap++; while (rap > 0 && av < rap * pas - 1.4) rap--;
    const r = borne(rap ? 0.42 + 0.58 * (av - rap * pas) / pas : 0.12 + 0.88 * av / pas, 0.08, 1); { const n = Math.round(r * NS); if (n !== segN) { for (let i = 0; i < NS; i++) if ((i < n) !== (i < segN)) segs[i].classList.toggle('on', i < n); segN = n; } } classe(cad, 'haut', r > 0.87); attr(aNit, 'stroke-dashoffset', Math.round(100 - nitro * 100)); attr(aCai, 'stroke-dashoffset', Math.round(100 - borne(caisse, 0, 100)));
    classe(cad, 'boost', boost); classe(cad, 'abime', caisse < 40); ecrire(tV, String(Math.round(av * 3.6))); ecrire(tR, v < -0.5 ? 'R' : String(rap + 1)); for (let i = 0; i < 3; i++) classe(piles[i], 'on', batterie >= i + 1);
    { const q = Math.round(nitro * 100); barN._v(Math.round(av * 3.6)); classe(barN, 'abime', caisse < 40); if (caisse < 40) barN.lastChild.style.width = `${Math.max(4, Math.round(caisse))}%`; barN._f.maj(nitro, !!boost); if (q !== nitQ) { nitQ = q; document.body.style.setProperty('--n', q); } classe(barN, 'on', !!boost); classe(barN, 'plein', q >= 100); classe(document.body, 'nitro-on', !!boost); }
    const p = nitro > 0.995, neuf = p && !plein; if (p) plein = true; else if (nitro < 0.6) plein = false; return neuf;
  }
  // --- carte
  const cv = $('minimap'), g = cv.getContext('2d'); let eauP = null, ruesP = null, rx = 1e9, rz = 1e9, css = 0;
  if (eau) { eauP = new Path2D(); eau.forEach(([x, z], i) => i ? eauP.lineTo(x, z) : eauP.moveTo(x, z)); eauP.closePath(); }
  const mesurer = () => { css = cv.clientHeight || css || 196; const n = Math.round(css * Math.min(2, devicePixelRatio || 1) * (css < 160 ? 1.5 : 1)), l = Math.round(n * (cv.clientWidth || css * 1.3) / css); if (cv.height !== n || cv.width !== l) { cv.width = l; cv.height = n; } }; addEventListener('resize', mesurer); mesurer();
  function carte(o) { if (!css) mesurer(); if (rues && Math.hypot(o.x - rx, o.z - rz) > 140) { rx = o.x; rz = o.z; ruesP = rues(rx, rz, 760); } o.eau = eauP; o.rues = ruesP; dessinerCarte(g, o); }
  // --- ville
  const et = $('stars'); for (let i = 0; i < 5; i++) svg('path', { d: 'M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z' }, svg('svg', { viewBox: '0 0 24 24' }, et)); et.hidden = true;
  function recherche(n, fuite) { if (et._n !== n) { et._n = n; et.hidden = !n; [...et.children].forEach((s, i) => s.classList.toggle('on', i < n)); et.setAttribute('aria-label', `Recherché, ${n} sur 5`); } classe(et, 'flash', fuite); }
  const mCourt = el('span', 'court'), mDist = el('span', 'dist chiffres'); $('mission').append(mDist, mCourt);
  // mission : l'objectif s'ecrit 4 s quand il change, puis il ne reste que la distance ; la phrase complete est dans la pause
  let courtVu = null, tCourt = 0, infos = {};
  function mission({ titre = '', avance = '', but = '', court = but, metres = null, reste = null, aide = '' }) {
    infos = { titre, avance, but, reste, aide }; if (court !== courtVu) { courtVu = court; ecrire(mCourt, court); mCourt.classList.add('vu'); clearTimeout(tCourt); tCourt = setTimeout(() => mCourt.classList.remove('vu'), 4000); }
    ecrire(mDist, metres === null ? '' : distance(metres)); classe(mDist, 'retard', reste !== null && reste <= 0);
  }
  const ho = $('clock'), hT = el('div'), hP = el('span', '', 'Heure de pointe'); ho.append(hT, hP);
  const heure = (min, pointe) => { ecrire(hT, `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(Math.floor(min % 60)).padStart(2, '0')}`); hP.hidden = !pointe; };
  const argent = (n) => ecrire($('money'), `${Math.round(n).toLocaleString('fr-FR')} FCFA`), adresse = (rue, quartier) => { ecrire($('street'), rue); ecrire($('district'), quartier); }, itineraire = (m) => ecrire($('topinfo'), m == null ? '' : `Itinéraire ${distance(m)}`);
  // --- aide : la touche I. Les lettres affichées sont celles du clavier de la personne.
  const ai = el('div'); ai.id = 'aide'; ai.setAttribute('role', 'dialog'); ai.setAttribute('aria-label', 'Commandes'); const bo = el('div'), cols = el('div', 'cols'); const kbds = [];
  for (const [t, l] of AIDE) { const s = el('section'), dl = el('dl'); for (const [code, nom, quoi] of l) { const dt = el('dt'), k = el('kbd', '', nom); if (/^(Key|Digit)/.test(code)) kbds.push([k, code]); dt.append(k); dl.append(dt, el('dd', '', quoi)); } s.append(el('h3', '', t), dl); cols.append(s); }
  const tA = el('h2'); tA.setAttribute('aria-label', 'Commandes'); tA.append(motSVG('Commandes')); bo.append(tA, cols, el('p', 'source', 'Carte : contributeurs OpenStreetMap. Relief : Copernicus DEM GLO-30, DLR et Airbus, fourni par l’Union européenne et l’ESA. Modèles 3D sous licence CC BY 4.0, modifiés : Monument de la Renaissance et Car rapide par gamehubgamehubsenegal, cheval par abhayexe, matériel de pêche par FrodoUndead (Sketchfab).'), listeCredits(), bouton('btn btn-un', 'Fermer', () => aide(false))); ai.append(bo); ai.onclick = (e) => { if (e.target === ai) aide(false); }; document.body.append(ai);
  const ra = $('rappel'), rk = el('kbd', '', 'I'); if (ra) { ra.append(rk, 'toutes les commandes'); kbds.push([rk, 'KeyI']); setTimeout(() => ra.classList.add('efface'), 45000); }
  if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then((m) => { for (const [k, c] of kbds) { const v = m.get(c); if (v && /^Key/.test(c)) k.textContent = v.toUpperCase(); } }).catch(() => { });
  let avantAide = null; ouvrirAide = aide;
  function aide(on = !ai.classList.contains('ouvert')) { if (on) classe(ai, 'sombre', ($('loading') || {}).hidden !== false); if (on) avantAide = document.activeElement; ai.classList.toggle('ouvert', on); if (on) { ai.scrollTop = 0; bo.querySelector('button').focus({ preventScroll: true }); } else { document.activeElement?.blur(); if (avantAide && avantAide.closest?.('#loading,.pause')) avantAide.focus({ preventScroll: true }); avantAide = null; } }
  addEventListener('keydown', (e) => { const o = ai.classList.contains('ouvert'); if (o) { if (e.code === 'KeyI' || e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); aide(false); } else if (e.code === 'Tab') e.preventDefault(); return; } if (e.code === 'KeyI' && !e.repeat && !e.ctrlKey && !e.metaKey && !document.body.classList.contains('modal') && ($('loading') || {}).hidden !== false) aide(true); }, true);
  return { compteur, carte, recherche, mission, get infos() { return infos; }, heure, argent, adresse, itineraire, aide };
}

// ================================================================ Tactile
export function creerTactile({ keys, reveil, actif = () => true }) {
  document.body.classList.add('touch'); const pad = el('div'); pad.id = 'touchpad'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Commandes au doigt');
  const icone = (vb, ...D) => { const s = svg('svg', { viewBox: vb, 'aria-hidden': 'true' }); for (const [d, plein, ep] of D) svg('path', { d, fill: plein ? 'currentColor' : 'none', stroke: plein ? 'none' : 'currentColor', 'stroke-width': ep || 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s); return s; };
  const avec = (ic, mot) => { const f = document.createDocumentFragment(); f.append(ic, el('span', 'mot', mot)); return f; };
  const GAZ = icone('0 0 32 44', ['M9 3h14a4 4 0 0 1 4 4.300l-1.600 28A5 5 0 0 1 20.400 40h-8.800a5 5 0 0 1-5-4.700L5 7.300A4 4 0 0 1 9 3z'], ['M11.500 11h9M11.800 17.500h8.400M12.100 24h7.800M12.400 30.500h7.200']), FREIN = icone('0 0 40 32', ['M7 4h26a4 4 0 0 1 4 4.400l-1.400 14a5 5 0 0 1-5 4.600H9.400a5 5 0 0 1-5-4.600L3 8.400A4 4 0 0 1 7 4z'], ['M12 10.500v10M20 10.500v10M28 10.500v10']);
  const FLAMME = icone('0 0 32 40', ['M17.500 1.500c1.500 7.200 10.500 11 10.500 21.500 0 8.500-5.600 14.500-12 14.500S4 32 4 24.500C4 19 7 16 8.500 12.500c1.800 1.600 2.600 3.300 2.800 5.300C15.500 14.500 18 8.500 17.500 1.500zM16.300 21c-3.600 3-5 5.400-5 8.300 0 3 2.100 5 4.800 5s4.800-2 4.800-5.200c0-2.900-2-5-4.600-8.100z', 1]);
  for (const [id, quoi, code, nom] of [['tl', chevron(-1), 'ArrowLeft', 'Gauche'], ['tr', chevron(1), 'ArrowRight', 'Droite'], ['tb', avec(FREIN, 'Frein'), 'ArrowDown', 'Frein'], ['tg', avec(GAZ, 'Gaz'), 'ArrowUp', 'Gaz'], ['tn', avec(FLAMME, 'Nitro'), 'ShiftLeft', 'Nitro']]) {
    const b = bouton('tb'); b.id = id; b.append(quoi); if (nom) b.setAttribute('aria-label', nom); pad.append(b);
    const on = (v) => (e) => { e.preventDefault(); keys[code] = v; b.classList.toggle('on', v); if (v && reveil) reveil(); }; b.addEventListener('pointerdown', on(true)); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, on(false)); b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  // toucher l'ecran hors des boutons : nitro. La couche passe sous les boutons et la pause ; 12 px de marge morte autour d'eux
  const zone = el('div'), doigts = new Set(); zone.id = 'zonenitro'; zone.setAttribute('aria-hidden', 'true');
  const pres = (x, y) => [...document.querySelectorAll('.tb,#btpause,#action')].some((b) => { const r = b.getBoundingClientRect(); return r.width && x > r.left - 12 && x < r.right + 12 && y > r.top - 12 && y < r.bottom + 12; });
  zone.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!actif() || pres(e.clientX, e.clientY)) return; doigts.add(e.pointerId); try { zone.setPointerCapture(e.pointerId); } catch (_) { } keys.ShiftLeft = true; if (reveil) reveil(); });
  const lever = (e) => { if (doigts.delete(e.pointerId) && !doigts.size && !$('tn').classList.contains('on')) keys.ShiftLeft = false; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, lever); zone.addEventListener('contextmenu', (e) => e.preventDefault());
  document.body.append(zone, pad); return pad;
}
