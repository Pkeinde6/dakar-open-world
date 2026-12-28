// Interface du mode course : menu, affichage pendant la course, feux de départ, résultats.
// Aucune dépendance. Tout le texte passe par textContent.

const CSS = `
.crs-calque{position:fixed;inset:0;z-index:9;display:none;background:rgba(8,11,15,.98);color:#fff;font:400 14px/1.45 Inter,system-ui,sans-serif;outline:none;text-shadow:none}
.crs-calque.ouvert{display:flex}
.crs-calque *{box-sizing:border-box}
.crs-calque button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.crs-calque button:focus-visible{outline:3px solid #fff;outline-offset:2px}
body.crs-modal #touchpad{display:none!important}

.crs-menu{flex-direction:column}
.crs-tete{flex:none;display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;max-width:1160px;margin:0 auto;padding:14px 24px 10px}
.crs-tete h2{margin:0;font:700 34px/1.1 Oswald,sans-serif}
.crs-fermer{min-height:44px;padding:0 18px;border:1px solid rgba(255,255,255,.3);border-radius:4px;background:none;font-weight:600!important}
.crs-fermer:hover{background:rgba(255,255,255,.1)}
.crs-corps{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}
.crs-grille{display:grid;grid-template-columns:320px minmax(0,1fr);gap:16px 24px;max-width:1160px;margin:0 auto;padding:4px 24px 16px}
.crs-liste{display:flex;flex-direction:column;gap:6px}
.crs-choix{min-height:44px;border:0;border-radius:4px;background:rgba(255,255,255,.07);text-align:left;padding:8px 14px}
.crs-choix:hover{background:rgba(255,255,255,.14)}
.crs-choix b{display:block;font:500 18px/1.25 Oswald,sans-serif}
.crs-choix span{display:block;font-size:13px;color:rgba(255,255,255,.72)}
.crs-choix[aria-checked=true]{background:#f2c230;color:#14110a}
.crs-choix[aria-checked=true] span{color:rgba(20,17,10,.82)}
.crs-liste .crs-choix{flex:1;padding:9px 14px}
.crs-carte{display:block;width:100%;height:min(40vh,340px);min-height:230px;border-radius:6px;background:#141b22}
.crs-fiche{display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 32px;margin-top:12px}
.crs-fiche p{flex:1 1 260px;margin:0;font-size:15px}
.crs-fiche dl{display:flex;gap:26px;margin:0}
.crs-fiche dt{font-size:13px;color:rgba(255,255,255,.7)}
.crs-fiche dd{margin:0;font:500 20px/1.25 Oswald,sans-serif;white-space:nowrap}
.crs-options{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:16px 24px}
.crs-options h3{margin:0 0 8px;font:500 18px/1.2 Oswald,sans-serif}
.crs-voitures{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:6px}
.crs-niveaux{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.crs-niveaux .crs-choix{text-align:center;padding:8px 4px}
.crs-pied{flex:none;border-top:1px solid rgba(255,255,255,.12);padding:12px 24px calc(12px + env(safe-area-inset-bottom))}
.crs-pied>div{display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:1112px;margin:0 auto}
.crs-aide{font-size:13px;color:rgba(255,255,255,.7)}
.crs-calque .crs-principal{margin-left:auto;min-height:52px;padding:0 44px;border:0;border-radius:4px;background:#f2c230;color:#14110a;font:700 22px Oswald,sans-serif}
.crs-calque .crs-principal:hover{background:#ffd552}
body.touch .crs-aide{display:none}
@media (max-width:820px){
  .crs-tete{padding:10px 12px 8px}.crs-tete h2{font-size:26px}
  .crs-grille{grid-template-columns:minmax(0,1fr);gap:14px;padding:2px 12px 16px}
  .crs-liste{display:grid;grid-template-columns:1fr 1fr}
  .crs-liste .crs-choix{padding:8px 10px}
  .crs-liste .crs-choix b{font-size:16px}.crs-liste .crs-choix span{display:none}
  .crs-options{grid-template-columns:minmax(0,1fr)}
  .crs-voitures{grid-template-columns:1fr 1fr}
  .crs-pied{padding:10px 12px calc(10px + env(safe-area-inset-bottom))}
  .crs-aide{display:none}
  .crs-principal{width:100%}
}
@media (max-height:500px){
  .crs-tete{padding-top:6px;padding-bottom:4px}.crs-tete h2{font-size:24px}
  .crs-pied{padding-top:6px;padding-bottom:6px}.crs-calque .crs-principal{min-height:44px}
}

.crs-res{overflow-y:auto;padding:16px;background:rgba(5,8,12,.82)}
.crs-boite{width:100%;max-width:560px;margin:auto;padding:24px 28px;background:#111;border-left:4px solid #f2c230}
.crs-boite h2{margin:0;font:700 40px/1.15 Oswald,sans-serif}
.crs-boite>p{margin:2px 0 0;font-size:15px;color:rgba(255,255,255,.75)}
.crs-chiffres{display:flex;flex-wrap:wrap;gap:8px 36px;margin:16px 0}
.crs-chiffres div>span{display:block;font-size:13px;color:rgba(255,255,255,.7)}
.crs-chiffres b{font:700 28px/1.2 Oswald,sans-serif}
.crs-chiffres .crs-gain b{color:#7fe08a}
.crs-boite .crs-nouveau{margin:14px 0 -4px;color:#f2c230;font:700 20px Oswald,sans-serif}
.crs-table{margin:0 0 20px;padding:0;list-style:none}
.crs-table li{display:flex;gap:12px;padding:6px 10px;font-size:15px;border-top:1px solid rgba(255,255,255,.1)}
.crs-table li>:nth-child(1){width:20px;text-align:right}
.crs-table li>:nth-child(2){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.crs-table li>:nth-child(3){font-variant-numeric:tabular-nums}
.crs-table li.crs-moi{background:#f2c230;color:#14110a;font-weight:600;border-color:transparent;border-radius:4px}
.crs-boutons{display:flex;flex-wrap:wrap;gap:8px}
.crs-boutons button{flex:1 1 150px;min-height:48px;border-radius:4px}
.crs-boutons .crs-principal{padding:0 16px;font-size:20px;min-height:48px}
.crs-boutons .crs-second{border:1px solid rgba(255,255,255,.35);background:none;font-weight:600}
.crs-boutons .crs-second:hover{background:rgba(255,255,255,.1)}
@media (max-width:480px){.crs-boite{padding:18px 16px}.crs-boite h2{font-size:32px}}

.crs-hud{position:fixed;pointer-events:none;color:#fff;font-family:Inter,system-ui,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.9);display:none}
.crs-hud.ouvert{display:block}
.crs-haut{top:14px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.55);border-radius:6px;padding:6px 18px 8px;white-space:nowrap}
.crs-haut.ouvert{display:flex;align-items:center;gap:20px}
.crs-pos{min-width:104px;font:700 24px/1 Oswald,sans-serif}
.crs-pos b{font-size:58px;color:#f2c230}
.crs-temps{width:112px;font:700 34px/1.1 Oswald,sans-serif}
.crs-infos{display:flex;gap:14px;font:600 14px/1.3 Inter,sans-serif}
.crs-reste{min-width:58px}
.crs-class{top:18px;left:22px;width:230px;background:rgba(0,0,0,.55);border-radius:6px;padding:6px}
.crs-class div{display:flex;gap:8px;padding:0 8px;font:600 14px/26px Inter,sans-serif;border-radius:3px}
.crs-class div>:nth-child(1){width:14px;text-align:right}
.crs-class div>:nth-child(2){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.crs-class div>:nth-child(3){font-variant-numeric:tabular-nums}
.crs-class div.crs-moi{background:#f2c230;color:#14110a;text-shadow:none}
.crs-msg{top:112px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.72);border-radius:6px;padding:8px 18px;font:700 20px/1.25 Oswald,sans-serif;text-align:center;max-width:min(420px,86vw);width:max-content;box-sizing:border-box}
.crs-feux{top:26%;left:50%;transform:translateX(-50%);z-index:4;text-align:center}
.crs-feux>div{display:flex;gap:14px;padding:14px 18px;background:#0b0d10;border-radius:10px}
.crs-feux i{width:58px;height:58px;border-radius:50%;background:#2a1213}
.crs-feux i.rouge{background:#ff2b22;box-shadow:0 0 26px rgba(255,43,34,.65)}
.crs-feux.vert i{background:#2fd24f;box-shadow:0 0 26px rgba(47,210,79,.65)}
.crs-feux b{display:block;height:64px;margin-top:8px;font:700 48px/64px Oswald,sans-serif;visibility:hidden}
.crs-feux.vert b{visibility:visible}
body.crs-course #toast{top:164px}
body.touch .crs-haut{top:56px}
body.touch .crs-msg{top:152px}
body.touch .crs-class{top:206px;left:8px;width:180px}
body.touch.crs-course #toast{top:200px}
@media (max-height:500px){
  .crs-haut{padding:3px 12px 4px}.crs-haut.ouvert{gap:12px}
  .crs-pos{min-width:70px;font-size:17px}.crs-pos b{font-size:38px}
  .crs-temps{width:78px;font-size:24px}.crs-infos{font-size:12px;gap:10px}.crs-reste{min-width:48px}
  .crs-msg,body.touch .crs-msg{top:118px;font-size:17px;padding:5px 14px}
  .crs-class{width:170px}.crs-class div{font-size:12px;line-height:20px}
  body.touch .crs-class{width:165px;padding:3px}
  .crs-feux{top:32%}.crs-feux i{width:42px;height:42px}
  body.crs-course #toast,body.touch.crs-course #toast{top:160px}
}
@media (max-height:500px) and (max-width:700px){body.touch .crs-class{top:190px}}
@media (max-width:900px) and (min-height:501px){
  .crs-haut,body.touch .crs-haut{top:192px;left:8px;right:8px;transform:none;padding:4px 14px 5px}
  .crs-haut.ouvert{justify-content:space-between;gap:10px}
  .crs-pos{min-width:84px;font-size:18px}.crs-pos b{font-size:42px}
  .crs-bloc{display:flex;flex-direction:column;align-items:flex-end}
  .crs-temps{width:86px;font-size:26px}.crs-infos{font-size:13px}.crs-reste{min-width:0}
  .crs-class,body.touch .crs-class{top:260px;left:8px;width:176px;padding:4px}
  .crs-class div{font-size:13px;line-height:22px}
  .crs-msg,body.touch .crs-msg{top:344px}
  .crs-feux{top:46%}
  body.crs-course #toast,body.touch.crs-course #toast{top:398px}
}
@media (min-width:701px) and (max-width:900px) and (min-height:501px){
  body.touch .crs-haut{top:206px}body.touch .crs-class{top:274px}body.touch .crs-msg{top:358px}body.touch.crs-course #toast{top:412px}
}
`;

const NIVEAUX = [['facile', 'Facile'], ['normal', 'Normal'], ['difficile', 'Difficile']];
const SVG = 'http://www.w3.org/2000/svg';
const COMPACT = '(max-height:500px),(max-width:900px)';

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}
function svg(tag, attrs, parent) {
  const e = document.createElementNS(SVG, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function bouton(cls, txt, clic) {
  const b = el('button', cls, txt); b.type = 'button'; b.onclick = clic;
  return b;
}
// N'écrit dans le DOM que si la valeur affichée change.
function ecrire(e, v) { if (e._v !== v) { e._v = v; e.textContent = v; } }
function classe(e, nom, on) { on = !!on; const k = '_c_' + nom; if (e[k] !== on) { e[k] = on; e.classList.toggle(nom, on); } }

const rang = (n) => n === 1 ? '1re' : `${n}e`;
function duree(s) {
  if (s == null || !isFinite(s)) return '–';
  const d = Math.floor(Math.max(0, s) * 10 + 1e-6), m = Math.floor(d / 600), r = d % 600;
  return `${m}:${String(Math.floor(r / 10)).padStart(2, '0')}.${r % 10}`;
}
const virgule = (n, dec) => n.toFixed(dec).replace('.', ',');
const kms = (n) => `${virgule(n, 1).replace(',0', '')} km`;
function distance(m) {
  if (m == null || !isFinite(m)) return '';
  m = Math.max(0, m);
  return m >= 995 ? `${virgule(m / 1000, 1)} km` : `${Math.round(m / 10) * 10} m`;
}
function ecart(s, premier) {
  if (s == null || !isFinite(s)) return '';
  if (Math.abs(s) < 0.05) return premier ? 'Tête' : '0.0';
  return `${s > 0 ? '+' : '−'}${Math.abs(s).toFixed(1)}`;
}
function dedans(x, z, p) {
  let r = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r;
  }
  return r;
}

export function creerUI({ circuits, voitures, cote, record, demarrer, fermer }) {
  const style = el('style'); style.textContent = CSS; document.head.appendChild(style);
  const etat = { circuit: circuits[0] && circuits[0].id, voiture: voitures[0] && voitures[0].id, niveau: 'normal' };

  // ---------------- Menu ----------------
  const menu = el('div', 'crs-calque crs-menu');
  menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Choix de la course'); menu.tabIndex = -1;
  const tete = el('div', 'crs-tete'), corps = el('div', 'crs-corps'), grille = el('div', 'crs-grille'), pied = el('div', 'crs-pied');
  tete.append(el('h2', '', 'Courses'), bouton('crs-fermer', 'Fermer', quitter));

  const zones = {}; // nom -> { boite, items: [{ id, b }] }
  function groupe(cle, cls, titre, liste, remplir) {
    const boite = el('div', cls); boite.setAttribute('role', 'radiogroup'); boite.setAttribute('aria-label', titre);
    const items = liste.map((o) => {
      const b = bouton('crs-choix', null, () => choisir(cle, o.id));
      b.setAttribute('role', 'radio'); remplir(b, o); boite.appendChild(b);
      return { id: o.id, b };
    });
    zones[cle] = { boite, items };
    return boite;
  }
  const trajet = (c) => c.tours === 0 ? 'Aller simple' : c.tours === 1 ? '1 tour' : `${c.tours} tours`;
  const liste = groupe('circuit', 'crs-liste', 'Circuit', circuits, (b, c) => b.append(el('b', '', c.nom), el('span', '', `${kms(c.km)} · ${trajet(c)}`)));

  const detail = el('div'), carte = svg('svg', { class: 'crs-carte', role: 'img' });
  const fiche = el('div', 'crs-fiche'), texte = el('p'), dl = el('dl');
  const ligne = (nom) => { const d = el('div'), v = el('dd'); d.append(el('dt', '', nom), v); dl.appendChild(d); return v; };
  const vLong = ligne('Longueur'), vTours = ligne('Tours'), vRecord = ligne('Meilleur temps');
  fiche.append(texte, dl); detail.append(carte, fiche);

  const options = el('div', 'crs-options'), secV = el('div'), secN = el('div');
  secV.append(el('h3', '', 'Voiture'), groupe('voiture', 'crs-voitures', 'Voiture', voitures, (b, v) => b.append(el('b', '', v.nom), el('span', '', [v.classe, v.vmaxKmh ? `${Math.round(v.vmaxKmh)} km/h` : ''].filter(Boolean).join(' · ')))));
  secN.append(el('h3', '', 'Niveau'), groupe('niveau', 'crs-niveaux', 'Niveau', NIVEAUX.map(([id, nom]) => ({ id, nom })), (b, n) => b.append(el('b', '', n.nom))));
  options.append(secV, secN);
  grille.append(liste, detail, options); corps.appendChild(grille);

  const bandeau = el('div'), go = bouton('crs-principal', 'Démarrer', lancer);
  bandeau.append(el('span', 'crs-aide', 'Flèches : choisir. Entrée : démarrer. Échap : fermer.'), go); pied.appendChild(bandeau);
  menu.append(tete, corps, pied);

  const actuel = () => circuits.find((c) => c.id === etat.circuit);
  function choisir(cle, id, focus) {
    const z = zones[cle];
    if (!z.items.some((i) => i.id === id)) return;
    etat[cle] = id;
    for (const i of z.items) {
      const on = i.id === id;
      i.b.setAttribute('aria-checked', on); i.b.tabIndex = on ? 0 : -1;
      if (on && focus) i.b.focus();
    }
    if (cle === 'circuit') montrerCircuit();
  }
  function montrerCircuit() {
    const c = actuel(); if (!c) return;
    texte.textContent = c.texte || '';
    vLong.textContent = c.tours > 1 ? `${c.tours} × ${kms(c.km)}` : kms(c.km);
    vTours.textContent = c.tours === 0 ? 'Aller simple' : c.tours;
    vRecord.textContent = duree(record ? record(c.id) : null);
    carte.setAttribute('aria-label', `Tracé du circuit ${c.nom}`);
    dessiner(c);
  }

  // La mer : le polygone reçu peut décrire l'eau ou la terre. Le tracé est sur la terre, il tranche.
  const coteEstTerre = cote && cote.length > 5 && (() => {
    let n = 0, t = 0;
    for (const c of circuits) for (let i = 0; i < c.pts.length; i += 40) { t++; if (dedans(c.pts[i], c.pts[i + 1], cote)) n++; }
    return n > t / 2;
  })();

  let taille = '';
  function dessiner(c) {
    const W = carte.clientWidth, H = carte.clientHeight;
    if (!W || !H) return;
    taille = `${W}x${H}`;
    carte.setAttribute('viewBox', `0 0 ${W} ${H}`); carte.textContent = '';
    const p = c.pts;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); }
    const k = Math.min((W - 90) / Math.max(1, x1 - x0), (H - 64) / Math.max(1, z1 - z0));
    const X = (x) => W / 2 + (x - (x0 + x1) / 2) * k, Y = (z) => H / 2 + (z - (z0 + z1) / 2) * k;
    const chemin = (a) => { let d = ''; for (let i = 0; i < a.length; i += 2) d += `${i ? 'L' : 'M'}${X(a[i]).toFixed(1)} ${Y(a[i + 1]).toFixed(1)}`; return d; };
    if (cote && cote.length > 5) {
      svg('rect', { width: W, height: H, fill: coteEstTerre ? '#17435c' : '#222a31' }, carte);
      svg('path', { d: chemin(cote) + 'Z', fill: coteEstTerre ? '#222a31' : '#17435c', stroke: '#5d8ca3', 'stroke-width': 1 }, carte);
    }
    const pts = [];
    for (let i = 0; i < p.length; i += 2) pts.push([X(p[i]), Y(p[i + 1])]);
    const boucle = c.tours > 0, d = chemin(p) + (boucle ? 'Z' : '');
    if (boucle) pts.push(pts[0]);
    svg('path', { d, fill: 'none', stroke: '#0a0d10', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, carte);
    svg('path', { d, fill: 'none', stroke: '#f2c230', 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, carte);

    // Flèches de sens, posées à intervalle régulier le long du tracé
    let total = 0; const cumul = [0];
    for (let i = 1; i < pts.length; i++) cumul.push(total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const a = (s) => { let i = 1; while (i < pts.length - 1 && cumul[i] < s) i++; const u = (s - cumul[i - 1]) / (cumul[i] - cumul[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; };
    const fleche = (s, t, fill) => {
      const [ax, ay] = a(Math.max(0, s - 6)), [bx, by] = a(Math.min(total, s + 6)), [mx, my] = a(s);
      svg('path', { d: `M${t} 0L${-t * .7} ${t * .8}L${-t * .3} 0L${-t * .7} ${-t * .8}Z`, fill, stroke: '#0a0d10', 'stroke-width': 1.5, 'stroke-linejoin': 'round', transform: `translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${(Math.atan2(by - ay, bx - ax) * 180 / Math.PI).toFixed(1)})` }, carte);
    };
    const n = Math.max(1, Math.round(total / 130));
    for (let i = 1; i < n; i++) fleche(total * i / n, 8, '#f2c230');
    fleche(Math.min(30, total * .2), 13, '#fff');

    const pris = [];
    const repere = ([x, y], nom, fill) => {
      svg('circle', { cx: x, cy: y, r: 7, fill, stroke: '#0a0d10', 'stroke-width': 3 }, carte);
      const w = nom.length * 8, h = 18;
      let mieux = null;
      for (const [bx, by] of [[x + 14, y - h / 2], [x - 14 - w, y - h / 2], [x - w / 2, y - 14 - h], [x - w / 2, y + 14]]) {
        let cout = bx < 4 || by < 4 || bx + w > W - 4 || by + h > H - 4 ? 1000 : 0;
        for (let s = 0; s <= total; s += 5) { const [qx, qy] = a(s); if (qx > bx - 5 && qx < bx + w + 5 && qy > by - 4 && qy < by + h + 4) cout++; }
        for (const q of pris) if (bx < q[0] + q[2] && bx + w > q[0] && by < q[1] + h && by + h > q[1]) cout += 500;
        if (!mieux || cout < mieux[2]) mieux = [bx, by, cout];
      }
      pris.push([mieux[0], mieux[1], w]);
      svg('text', { x: mieux[0] + w / 2, y: mieux[1] + 14, fill: '#fff', stroke: '#0a0d10', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round', 'text-anchor': 'middle', style: 'font:600 14px Inter,system-ui,sans-serif' }, carte).textContent = nom;
    };
    repere(pts[0], boucle ? 'Départ et arrivée' : 'Départ', '#fff');
    if (!boucle) repere(pts[pts.length - 1], 'Arrivée', '#ff6b4a');
  }
  const redessiner = () => { if (menuOuvert() && taille !== `${carte.clientWidth}x${carte.clientHeight}`) dessiner(actuel()); };
  if (window.ResizeObserver) new ResizeObserver(redessiner).observe(carte); else addEventListener('resize', redessiner);

  const menuOuvert = () => menu.classList.contains('ouvert');
  const majModal = () => document.body.classList.toggle('crs-modal', menuOuvert() || res.classList.contains('ouvert'));
  function ouvrirMenu(defauts) {
    fermerResultats();
    menu.classList.add('ouvert'); majModal();
    for (const cle of ['voiture', 'niveau', 'circuit']) {
      const v = defauts && defauts[cle];
      choisir(cle, zones[cle].items.some((i) => i.id === v) ? v : etat[cle]);
    }
    corps.scrollTop = 0;
    const s = zones.circuit.items.find((i) => i.id === etat.circuit);
    (s ? s.b : menu).focus({ preventScroll: true });
  }
  function fermerMenu() { if (menuOuvert()) { menu.classList.remove('ouvert'); majModal(); } }
  function quitter() { fermerMenu(); if (fermer) fermer(); }
  function lancer() {
    if (!actuel()) return;
    fermerMenu(); demarrer({ circuit: etat.circuit, voiture: etat.voiture, niveau: etat.niveau });
  }

  function flecheMenu(code) {
    const f = document.activeElement;
    let cle = Object.keys(zones).find((k) => zones[k].boite.contains(f));
    const vers = (k) => { const s = zones[k].items.find((i) => i.id === etat[k]); if (s) s.b.focus(); };
    const bouger = (pas) => { const l = zones[cle].items, i = l.findIndex((o) => o.id === etat[cle]) + pas; if (i < 0 || i >= l.length) return false; choisir(cle, l[i].id, true); return true; };
    const v = code === 'ArrowUp' ? -1 : code === 'ArrowDown' ? 1 : 0, h = code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : 0;
    if (f === go) { if (v < 0 || h < 0) vers('niveau'); return; }
    if (!cle) return vers('circuit');
    if (cle === 'circuit') { if (h > 0 || (v && !bouger(v) && v > 0)) vers('voiture'); return; }
    if (h) { if (!bouger(h)) { if (h < 0) vers(cle === 'voiture' ? 'circuit' : 'voiture'); else if (cle === 'voiture') vers('niveau'); else go.focus(); } return; }
    if (cle === 'voiture') vers(v < 0 ? 'circuit' : 'niveau'); else if (v < 0) vers('voiture'); else go.focus();
  }

  // ---------------- Résultats ----------------
  const res = el('div', 'crs-calque crs-res');
  res.setAttribute('role', 'dialog'); res.setAttribute('aria-modal', 'true'); res.setAttribute('aria-label', 'Résultats de la course'); res.tabIndex = -1;
  let actions = null;
  function fermerResultats() { if (res.classList.contains('ouvert')) { res.classList.remove('ouvert'); actions = null; majModal(); } }
  function agir(nom) { const f = actions && actions[nom]; fermerResultats(); if (f) f(); }
  function resultats(r) {
    fermerMenu(); hud(null); feux(null);
    actions = { rejouer: r.rejouer, menu: r.menu, ville: r.ville };
    const c = circuits.find((o) => o.id === r.circuit);
    const boite = el('div', 'crs-boite');
    boite.append(el('h2', '', r.position == null ? 'Course terminée' : r.position === 1 ? 'Victoire' : `${rang(r.position)} place sur ${r.sur}`), el('p', '', c ? c.nom : r.circuit || ''));
    if (r.record) boite.append(el('p', 'crs-nouveau', 'Nouveau record'));
    const ch = el('div', 'crs-chiffres');
    const chiffre = (nom, v, cls) => { const d = el('div', cls); d.append(el('span', '', nom), el('b', '', v)); ch.appendChild(d); };
    chiffre('Votre temps', duree(r.temps));
    if (r.gain != null) chiffre('Gain', `${Math.round(r.gain).toLocaleString('fr-FR')} FCFA`, 'crs-gain');
    const ol = el('ol', 'crs-table');
    (r.classement || []).forEach((o, i) => { const li = el('li', o.joueur ? 'crs-moi' : ''); li.append(el('span', '', i + 1), el('span', '', o.nom), el('span', '', duree(o.temps))); ol.appendChild(li); });
    const bs = el('div', 'crs-boutons');
    bs.append(bouton('crs-principal', 'Rejouer', () => agir('rejouer')), bouton('crs-second', 'Autre circuit', () => agir('menu')), bouton('crs-second', 'Continuer en ville', () => agir('ville')));
    boite.append(ch, ol, bs); res.replaceChildren(boite);
    res.classList.add('ouvert'); res.scrollTop = 0; majModal();
    // Le focus va sur le panneau, pas sur un bouton : la barre d'espace (frein à main) ne doit rien déclencher.
    res.focus({ preventScroll: true });
  }

  // ---------------- Clavier ----------------
  // En capture sur window : passe avant le jeu. Les keyup restent libres pour ne pas bloquer une touche dans le jeu.
  addEventListener('keydown', (e) => {
    const m = menuOuvert(), r = res.classList.contains('ouvert');
    if (!m && !r) return;
    e.stopImmediatePropagation();
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const code = e.code || e.key, f = document.activeElement;
    if (code === 'Escape') { e.preventDefault(); if (!e.repeat) m ? quitter() : agir('ville'); return; }
    if (code === 'Enter' || code === 'NumpadEnter') {
      e.preventDefault(); if (e.repeat) return;
      if (m) { if (f && f.classList.contains('crs-fermer')) quitter(); else lancer(); }
      else if (f && f.tagName === 'BUTTON' && res.contains(f)) f.click(); else agir('rejouer');
      return;
    }
    if (code === 'Space' && e.repeat) { e.preventDefault(); return; }
    if (code.startsWith('Arrow')) {
      e.preventDefault();
      if (m) return flecheMenu(code);
      const b = [...res.querySelectorAll('button')], i = b.indexOf(f), pas = code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : 1;
      b[i < 0 ? 0 : (i + pas + b.length) % b.length].focus();
      return;
    }
    if (code === 'Tab') { // garder le focus dans le panneau
      const b = [...(m ? menu : res).querySelectorAll('button')].filter((x) => x.tabIndex >= 0), i = b.indexOf(f);
      e.preventDefault(); b[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }
  }, true);

  // ---------------- Affichage pendant la course ----------------
  const haut = el('div', 'crs-hud crs-haut'), pos = el('div', 'crs-pos'), posN = el('b'), posS = el('span');
  const bloc = el('div', 'crs-bloc'), temps = el('div', 'crs-temps'), infos = el('div', 'crs-infos'), tour = el('span'), reste = el('span', 'crs-reste');
  pos.append(posN, posS); infos.append(tour, reste); bloc.append(temps, infos); haut.append(pos, bloc);
  const table = el('div', 'crs-hud crs-class'), msg = el('div', 'crs-hud crs-msg'), rangs = [];
  const compact = matchMedia(COMPACT);
  let visible = false;
  function hud(s) {
    const on = !!s;
    if (on !== visible) { visible = on; document.body.classList.toggle('crs-course', on); classe(haut, 'ouvert', on); }
    if (!on) { classe(table, 'ouvert', false); classe(msg, 'ouvert', false); return; }
    ecrire(posN, rang(s.position)); ecrire(posS, ` / ${s.sur}`);
    ecrire(temps, duree(s.temps || 0));
    const t = s.tours > 1 ? `Tour ${Math.min(Math.max(1, s.tour || 1), s.tours)} / ${s.tours}` : '';
    ecrire(tour, t); if (tour._h !== !t) tour.hidden = tour._h = !t;
    ecrire(reste, distance(s.restantM));
    ecrire(msg, s.message || ''); classe(msg, 'ouvert', s.message);

    const l = s.classement || [], nb = Math.min(l.length, compact.matches ? 3 : 8);
    let moi = 0; for (let i = 0; i < l.length; i++) if (l[i].joueur) { moi = i; break; }
    const debut = Math.max(0, Math.min(moi - (nb >> 1), l.length - nb));
    classe(table, 'ouvert', nb > 0);
    while (rangs.length < nb) { const d = el('div'), c = [el('span'), el('span'), el('span')]; d.append(...c); table.appendChild(d); rangs.push({ d, c }); }
    for (let i = 0; i < rangs.length; i++) {
      const { d, c } = rangs[i], cache = i >= nb;
      if (d._h !== cache) { d._h = cache; d.style.display = cache ? 'none' : ''; }
      if (cache) continue;
      const o = l[debut + i];
      ecrire(c[0], String(debut + i + 1)); ecrire(c[1], String(o.nom)); ecrire(c[2], ecart(o.ecartS, debut + i === 0));
      classe(d, 'crs-moi', o.joueur);
    }
  }

  // ---------------- Feux de départ ----------------
  const feu = el('div', 'crs-hud crs-feux'), rampe = el('div'), lampes = [el('i'), el('i'), el('i')];
  rampe.append(...lampes); feu.append(rampe, el('b', '', 'Partez'));
  let feuN = null, minuteur = 0;
  function feux(n) {
    if (n === undefined) n = null;
    if (n === feuN) return;
    feuN = n; clearTimeout(minuteur);
    classe(feu, 'ouvert', n !== null); classe(feu, 'vert', n === 0);
    lampes.forEach((l, i) => classe(l, 'rouge', n > i));
    if (n === 0) minuteur = setTimeout(() => classe(feu, 'ouvert', false), 1000);
  }

  document.body.append(haut, table, msg, feu, menu, res);
  return { ouvrirMenu, fermerMenu, menuOuvert, hud, feux, resultats, fermerResultats };
}
