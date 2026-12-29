// Version telephone : volant, pedales, levier P R N D, petits boutons, regard au doigt, accueil dans le garage, choix du lieu, reglages.
// La carte de Dakar et le style des affiches ne changent pas ; seule la facon de conduire et de se deplacer dans les menus est propre au telephone.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const bt = (c, x, f, nom) => { const b = el('button', c, x); b.type = 'button'; if (f) b.onclick = f; if (nom) b.setAttribute('aria-label', nom); return b; };
const borne = (v, a, b) => v < a ? a : v > b ? b : v, $ = (id) => document.getElementById(id);
const lire = (c, d) => { try { const v = localStorage.getItem(c); return v == null ? d : JSON.parse(v); } catch { return d; } }, ecrire = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch { } };
const svg = (vb, corps) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); s.innerHTML = corps; return s; };
const trait = (d, plein) => svg('0 0 24 24', `<path d="${d}" fill="${plein ? 'currentColor' : 'none'}" stroke="${plein ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
const VOLANT = `<circle cx="100" cy="100" r="86" fill="none" stroke="#0b0c0e" stroke-width="25"/><circle cx="100" cy="100" r="86" fill="none" stroke="#26282c" stroke-width="20"/><circle cx="100" cy="100" r="92.5" fill="none" stroke="#5a5e65" stroke-width="1.5"/><circle cx="100" cy="100" r="79" fill="none" stroke="#3a3d42" stroke-width="1.5" stroke-dasharray="2 4"/>
<path d="M22 92h50c8 0 12-8 28-8s20 8 28 8h50v17h-44c-12 0-14 10-20 20l-5 52H91l-5-52c-6-10-8-20-20-20H22z" fill="#1c1e21" stroke="#4a4d53" stroke-width="1.5"/><circle cx="100" cy="103" r="21" fill="#141518" stroke="#5a5e65" stroke-width="1.5"/><path d="M92 92l18 11-18 11 5-11z" fill="#E8391A"/><path d="M93 4.500h14v19H93z" fill="#E8391A"/>`;
const ICONES = {
  klaxon: 'M4 10v4h4l7 5V5L8 10H4zM18 9c1.5 1.7 1.5 4.3 0 6M20.5 6.500c3 3.2 3 7.8 0 11', phares: 'M10 5c-5 0-7 3.5-7 7s2 7 7 7c1.5-4 1.5-10 0-14zM14 7l7-1M14.5 12H21M14 17l7 1',
  vue: 'M4 7h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM15 11l6-3.500v9L15 13', radio: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z', main: 'M12 7v6M12 16.500v.2M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM3 6.500a11 11 0 0 0 0 11M21 6.500a11 11 0 0 1 0 11',
};

export const reglages = { direction: lire('dow-direction', 'volant'), fps: lire('dow-fps', false), pseudo: lire('dow-pseudo', ''), boite: lire('dow-boite', 'auto'), sensible: lire('dow-sensible', 'normale'), conduite: lire('dow-conduite', 'normale'), taille: lire('dow-taille', 'normale') };
export function regler(c, v) { reglages[c] = v; ecrire('dow-' + c, v); document.body.classList.toggle('fleches', reglages.direction === 'fleches'); document.body.classList.toggle('voir-fps', !!reglages.fps); document.body.classList.toggle('levier', reglages.boite === 'levier'); document.body.dataset.taille = reglages.taille; }

// ---------------- Conduite
// volant : { dir -1..1 (droite positive), boite 'P' 'R' 'N' 'D', mx, my : manche a pied }
export function creerConduite({ keys, volant, reveil, actif, enCourse, aPied, regarder, actions }) {
  document.body.classList.add('touch'); regler('direction', reglages.direction); const pad = el('div'); pad.id = 'touchpad'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Commandes au doigt');
  const presser = (b, on, off) => { const fin = (e) => { if (!b.classList.contains('on')) return; b.classList.remove('on'); off && off(e); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (reveil) reveil(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch { } on && on(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, fin); b.addEventListener('contextmenu', (e) => e.preventDefault()); return b; };
  const touche = (id, code, nom, ...contenu) => { const b = bt('tb', null, null, nom); b.id = id; b.append(...contenu); pad.append(b); return presser(b, () => { keys[code] = true; }, () => { keys[code] = false; }); };
  // volant : le doigt le fait tourner autour de son centre ; lache, il revient tout droit
  const roue = el('div', 'roue'); roue.id = 'volant'; roue.setAttribute('role', 'slider'); roue.setAttribute('aria-label', 'Volant'); const dessin = svg('0 0 200 200', VOLANT); roue.append(dessin); pad.append(roue);
  let doigt = null, a0 = 0, tour = 0, anime = 0; const BUTEE = 140;
  const angle = (e) => { const r = roue.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return Math.hypot(x, y) < r.width * 0.1 ? null : Math.atan2(y, x) * 57.2958; };
  const poser = () => { volant.dir = Math.sign(tour) * Math.min(1, Math.max(0, Math.abs(tour) - 3) / 105) ** 1.15; dessin.style.transform = `rotate(${tour.toFixed(1)}deg)`; };
  const revenir = () => { cancelAnimationFrame(anime); let t = performance.now(); const pas = (n) => { const k = Math.exp(-(n - t) / 75); t = n; tour *= k; if (Math.abs(tour) < 0.6) tour = 0; poser(); if (tour && doigt === null) anime = requestAnimationFrame(pas); }; anime = requestAnimationFrame(pas); };
  roue.addEventListener('pointerdown', (e) => { e.preventDefault(); if (reveil) reveil(); if (doigt !== null) return; cancelAnimationFrame(anime); doigt = e.pointerId; a0 = angle(e); try { roue.setPointerCapture(e.pointerId); } catch { } });
  roue.addEventListener('pointermove', (e) => { if (e.pointerId !== doigt) return; const a = angle(e); if (a === null) return; if (a0 !== null) { let d = a - a0; d -= Math.round(d / 360) * 360; tour = borne(tour + d, -BUTEE, BUTEE); poser(); } a0 = a; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) roue.addEventListener(n, (e) => { if (e.pointerId === doigt) { doigt = null; revenir(); } });
  touche('tl', 'ArrowLeft', 'Gauche', trait('M15 4l-8 8 8 8')); touche('tr', 'ArrowRight', 'Droite', trait('M9 4l8 8-8 8'));
  const metal = (l, h, n) => { let s = `<rect x="1.5" y="1.5" width="${l - 3}" height="${h - 3}" rx="9" fill="url(#mt)" stroke="#0b0c0e" stroke-width="3"/><defs><linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e5e8"/><stop offset=".5" stop-color="#aeb2b8"/><stop offset="1" stop-color="#868a91"/></linearGradient></defs>`; for (let i = 0; i < n; i++) s += `<rect x="${l * 0.18}" y="${h * (i + 1) / (n + 1) - 3.5}" width="${l * 0.64}" height="7" rx="3.5" fill="#1b1d20"/>`; return svg(`0 0 ${l} ${h}`, s); };
  touche('tg', 'ArrowUp', 'Accélérer', metal(66, 124, 6)); touche('tb', 'ArrowDown', 'Freiner', metal(86, 84, 3));
  touche('tn', 'ShiftLeft', 'Nitro', svg('0 0 32 40', '<path d="M17.5 1.500c1.5 7.2 10.5 11 10.5 21.5 0 8.5-5.6 14.5-12 14.500S4 32 4 24.500C4 19 7 16 8.5 12.500c1.8 1.6 2.6 3.3 2.8 5.300C15.5 14.5 18 8.5 17.5 1.500zM16.3 21c-3.6 3-5 5.4-5 8.3 0 3 2.1 5 4.8 5s4.8-2 4.8-5.200c0-2.9-2-5-4.6-8.100z" fill="currentColor"/>'));
  touche('tf', 'Space', 'Frein à main', trait(ICONES.main));
  // levier
  const levier = el('div'), crans = {}; levier.id = 'levier'; levier.setAttribute('role', 'radiogroup'); levier.setAttribute('aria-label', 'Boîte de vitesses');
  const passer = (v) => { volant.boite = v; for (const k in crans) { crans[k].setAttribute('aria-checked', k === v); } };
  for (const [k, nom] of [['P', 'Parking'], ['R', 'Marche arrière'], ['N', 'Point mort'], ['D', 'Marche avant']]) { const b = crans[k] = bt('cran', k, null, nom); b.setAttribute('role', 'radio'); presser(b, () => passer(k)); levier.append(b); } passer('D'); pad.append(levier);
  const petits = el('div'); petits.id = 'petits'; pad.append(petits);
  for (const [k, nom] of [['klaxon', 'Klaxon'], ['phares', 'Phares'], ['vue', 'Changer de vue'], ['radio', 'Radio']]) { const b = bt('petit', null, null, nom); b.append(trait(ICONES[k])); presser(b, () => actions[k](b)); petits.append(b); }
  // a pied : un manche a la place du volant
  const manche = el('div'), tete = el('i'); manche.id = 'manche'; manche.append(tete); pad.append(manche); let dm = null;
  const bouger = (e) => { const r = manche.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * 0.72), y = (e.clientY - r.top - R) / (R * 0.72); const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } volant.mx = n < 0.16 ? 0 : x; volant.my = n < 0.16 ? 0 : -y; tete.style.transform = `translate(${x * R * 0.55}px,${y * R * 0.55}px)`; };
  manche.addEventListener('pointerdown', (e) => { e.preventDefault(); if (reveil) reveil(); dm = e.pointerId; try { manche.setPointerCapture(dm); } catch { } bouger(e); }); manche.addEventListener('pointermove', (e) => { if (e.pointerId === dm) bouger(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) manche.addEventListener(n, (e) => { if (e.pointerId !== dm) return; dm = null; volant.mx = volant.my = 0; tete.style.transform = ''; });
  // le reste de l'ecran : en ville on regarde autour de soi, en course c'est la nitro
  const zone = el('div'), doigts = new Map(); zone.id = 'zonenitro'; zone.setAttribute('aria-hidden', 'true');
  zone.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!actif()) return; if (reveil) reveil(); const c = enCourse(); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, c }); try { zone.setPointerCapture(e.pointerId); } catch { } if (c) keys.ShiftLeft = true; });
  zone.addEventListener('pointermove', (e) => { const d = doigts.get(e.pointerId); if (!d || d.c) return; regarder(e.clientX - d.x, e.clientY - d.y); d.x = e.clientX; d.y = e.clientY; });
  const lever = (e) => { const d = doigts.get(e.pointerId); if (!d) return; doigts.delete(e.pointerId); if (d.c && ![...doigts.values()].some((q) => q.c) && !$('tn').classList.contains('on')) keys.ShiftLeft = false; };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, lever); zone.addEventListener('contextmenu', (e) => e.preventDefault());
  document.body.append(zone, pad);
  function lacher() { for (const b of pad.querySelectorAll('.on')) b.classList.remove('on'); for (const c of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'Space']) keys[c] = false; doigts.clear(); doigt = dm = null; tour = 0; poser(); volant.mx = volant.my = 0; }
  return { passer, lacher };
}

// ---------------- Images par seconde
// Mesure chaque seconde ; si le telephone ne suit pas, le jeu retire des voitures et des passants, puis rapproche la brume, puis affine moins l'image. Il les rend des que ca respire.
export function creerMesure({ appliquer, nettete }) {
  const boite = el('div'); boite.id = 'fps'; document.body.append(boite); regler('fps', reglages.fps); const M = { fps: 0, ms: 0, pire: 0, niveau: 0, secondes: 0, sous30: 0, saccades: 0 }; let t0 = 0, n = 0, avant = 0, pire = 0, lent = 0, large = 0, attente = 4, plafond = 0;
  M.image = (neutre) => { const t = performance.now(), d = t - avant; avant = t; if (neutre || d > 1500) { t0 = t; n = pire = 0; attente = Math.max(attente, 2); return; } n++; if (d > pire) pire = d; if (d > 100) M.saccades++; if (t - t0 < 1000) return;
    M.ms = (t - t0) / n; M.fps = Math.round(1000 / M.ms); M.pire = Math.round(pire); t0 = t; n = pire = 0; M.secondes++; if (M.fps < 30) M.sous30++; if (reglages.fps) boite.textContent = `${M.fps} images/s`;
    if (attente > 0) { attente--; return; } // apres un chargement ou un changement, on laisse passer
    if (M.fps < 27) { large = 0; if (++lent >= 3 && M.niveau < 4 && nettete() <= 1.01) { lent = 0; M.niveau++; plafond = 40; attente = 3; appliquer(M.niveau); } }
    else { lent = 0; if (plafond > 0) plafond--; if (M.fps >= 42 && M.niveau > 0 && !plafond) { if (++large >= 12) { large = 0; M.niveau--; attente = 3; appliquer(M.niveau); } } else large = 0; } };
  return M;
}

// ---------------- Accueil dans le garage, lieux, reglages
export const LIEUX = [['Plateau', 14.6683, -17.4318, 'Place de l’Indépendance'], ['Médina', 14.6815, -17.4490, 'Rues serrées, garages'], ['Corniche Ouest', 14.6905, -17.4690, 'La route de la mer'], ['Monument de la Renaissance', 14.7205, -17.4930, 'Ouakam et les Mamelles'], ['Almadies', 14.7440, -17.5130, 'La pointe de l’Afrique'], ['Yoff', 14.7560, -17.4680, 'Le village et la plage'], ['Parcelles Assainies', 14.7610, -17.4370, 'Le grand quartier'], ['Pikine', 14.7549, -17.3960, 'La banlieue'], ['Diourbel', 14.6555, -16.2316, 'Le Baol'], ['Touba', 14.8611, -15.8757, 'La ville sainte']];
export function creerAccueil({ menu, fermerMenu, choix, courses, partir, dessinerLieu, argent, enLigne, enJeu, reprendre, qualite, son, missions, fmt }) {
  const barre = el('div', 'hub'), qui = el('div', 'qui'), nom = bt('pseudo', '', () => ouvrirReglages()), sous = el('span', 'argent'); qui.append(nom, sous);
  const col = el('div', 'colonne'); const rouler = bt('btn btn-un', 'Rouler en ville', () => { if (libre()) ouvrirLieux(); }), libre = () => !document.body.classList.contains('a-acheter'); col.append(rouler, bt('btn btn-blanc', 'Missions', () => ouvrirMissions()), bt('btn btn-blanc', 'Courses', courses), bt('btn btn-blanc', 'Jouer en ligne', () => ouvrirLigne()));
  const roueD = bt('rond-r', null, () => ouvrirReglages(), 'Réglages'); roueD.append(trait('M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM9 14.500a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z')); barre.append(qui, col, roueD); menu.append(barre);
  const feuille = (titre, cls) => { const f = el('div', 'feuille ' + cls), t = el('div', 'f-tete'), c = el('div', 'f-corps'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', titre); t.append(el('h2', '', titre), bt('f-fermer', 'Retour', () => fermer(f))); f.append(t, c); document.body.append(f); return { f, c }; };
  const ouvrir = (o) => { o.f.classList.add('ouverte'); document.body.classList.add('en-feuille'); }, fermer = (f) => { f.classList.remove('ouverte'); if (!document.querySelector('.feuille.ouverte')) document.body.classList.remove('en-feuille'); document.activeElement?.blur(); rafraichir(); };
  const rafraichir = () => { nom.textContent = reglages.pseudo || 'Choisir un pseudo'; sous.textContent = argent(); };
  // lieux
  const L = feuille('Où veux-tu rouler ?', 'f-lieux'), cartes = [];
  for (const [n, la, lo, d] of LIEUX) { const b = bt('lieu', null, () => { fermer(L.f); const c = choix(); fermerMenu(); partir({ la, lo, nom: n, ...c }); }), cv = el('canvas'); cv.width = 320; cv.height = 200; b.append(cv, el('b', '', n), el('span', '', d)); L.c.append(b); cartes.push({ cv, la, lo, fait: false }); }
  function ouvrirLieux() { ouvrir(L); L.c.scrollLeft = 0; let i = 0; const un = () => { const o = cartes[i++]; if (!o) return; if (!o.fait) { o.fait = true; dessinerLieu(o.cv, o.la, o.lo); } setTimeout(un, 0); }; un(); }
  // reglages
  const R = feuille('Réglages', 'f-reglages'); const rang = (t, options, lu, f) => { const r = el('div', 'rang-r'), g = el('div', 'options'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', t); const maj = () => { for (const b of g.children) b.setAttribute('aria-checked', b.dataset.v === String(lu())); }; for (const [v, n] of options) { const b = bt('', n, () => { f(v); maj(); }); b.dataset.v = String(v); b.setAttribute('role', 'radio'); g.append(b); } r.append(el('b', '', t), g); R.c.append(r); maj(); };
  const champ = () => { const i = el('input'); i.type = 'text'; i.maxLength = 14; i.placeholder = 'Ton pseudo'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Pseudo'); i.oninput = () => { i.value = propre(i.value); regler('pseudo', i.value.trim()); }; for (const n of ['keydown', 'keyup']) i.addEventListener(n, (e) => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); }); return i; };
  { const r = el('div', 'rang-r'), i = champ(); r.append(el('b', '', 'Pseudo'), i); R.c.append(r); R.pseudo = i; }
  const choixR = (t, c, l) => rang(t, l, () => reglages[c], (v) => regler(c, v));
  choixR('Direction', 'direction', [['volant', 'Volant'], ['fleches', 'Flèches']]); choixR('Boîte de vitesses', 'boite', [['auto', 'Automatique'], ['levier', 'Levier P R N D']]); choixR('Sensibilité du volant', 'sensible', [['douce', 'Douce'], ['normale', 'Normale'], ['vive', 'Vive']]); choixR('Conduite', 'conduite', [['stable', 'Stable'], ['normale', 'Normale'], ['glisse', 'Dérapage']]); choixR('Taille des commandes', 'taille', [['petite', 'Petite'], ['normale', 'Normale'], ['grande', 'Grande']]); rang('Image', [[0, 'Rapide'], [1, 'Équilibrée'], [2, 'Belle']], qualite.lire, qualite.changer);
  rang('Images par seconde', [[true, 'Montrer'], [false, 'Cacher']], () => reglages.fps, (v) => regler('fps', v)); rang('Son', [[true, 'Activé'], [false, 'Coupé']], son.lire, son.changer);
  function ouvrirReglages() { R.pseudo.value = reglages.pseudo; ouvrir(R); }
  // en ligne
  const E = feuille('Jouer en ligne', 'f-ligne'), pE = champ(), code = el('input'), etat = el('p', 'etat-l'); code.type = 'text'; code.maxLength = 6; code.placeholder = 'Code, par exemple DKR221'; code.autocomplete = 'off'; code.setAttribute('aria-label', 'Code du salon'); code.oninput = () => { code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); }; for (const n of ['keydown', 'keyup']) code.addEventListener(n, (e) => e.stopPropagation());
  const entrer = async (salon) => { if (!/[\p{L}\d]{2}/u.test(reglages.pseudo)) { etat.textContent = 'Écris d’abord ton pseudo, deux lettres au moins.'; pE.focus(); return; } etat.textContent = 'Connexion…'; const err = await enLigne.entrer(salon, choix()); if (err) { etat.textContent = err; return; } etat.textContent = ''; fermer(E.f); if (enJeu()) reprendre(); else ouvrirLieux(); };
  const b1 = el('div', 'bloc-l'), b2 = el('div', 'bloc-l'), b3 = el('div', 'bloc-l'); b1.append(el('b', '', 'Ton pseudo'), pE); b2.append(el('b', '', 'Avec tout le monde'), bt('btn btn-un', 'Entrer dans Dakar', () => entrer(''))); b3.append(el('b', '', 'Entre amis'), code, bt('btn btn-deux', 'Entrer dans le salon', () => { if (code.value.length < 3) { etat.textContent = 'Le code du salon fait 3 à 6 caractères. Donne le même à tes amis.'; return; } entrer(code.value); })); E.c.append(b1, b2, b3, etat);
  function ouvrirLigne() { pE.value = reglages.pseudo; etat.textContent = ''; ouvrir(E); }
  // missions
  const Q = feuille('Missions', 'f-missions'); function ouvrirMissions() { Q.c.replaceChildren(...missions.liste.map((m) => { const b = bt('mission-l', null, () => { fermer(Q.f); missions.lancer(m); }), g = el('div'); g.append(el('b', '', m.nom), el('span', '', m.texte)); b.append(g, el('i', missions.faite(m.id) ? 'faite' : '', missions.faite(m.id) ? 'Réussie' : fmt(m.gain))); return b; })); ouvrir(Q); Q.c.scrollTop = 0; }
  rafraichir(); return { ouvrirMissions, choisie: () => libre() ? choix() : null, rafraichir, ouvrirReglages, ouvrirLigne, ouvrirLieux };
}
export const propre = (t) => t.replace(/[^\p{L}\d _.-]/gu, '').replace(/\s+/g, ' ').slice(0, 14);

// ---------------- Grande carte au doigt : un doigt la deplace, deux l'agrandissent, un appui pose un point ; la fiche du bas propose d'y aller
export function creerCarteDoigt({ canevas, boite, vue, dessiner, monde, viser, aller, fermer, centrer }) {
  const P = new Map(); let bouge = false, pt = null; const fiche = el('div', 'fiche-carte'), titre = el('b'), iti = bt('btn btn-deux', 'Itinéraire', () => { viser(pt); fermer(); }), y = bt('btn btn-un', 'M’y emmener', () => aller(pt)); fiche.append(titre, iti, y); fiche.hidden = true;
  const outils = el('div', 'outils-carte'); for (const [t, n, f] of [['+', 'Agrandir', () => zoom(1.5)], ['−', 'Réduire', () => zoom(1 / 1.5)]]) outils.append(bt('', t, f, n)); const moi = bt('', null, () => { centrer(); fiche.hidden = true; pt = null; dessiner(); }, 'Ma position'); moi.append(trait('M12 3l7 17-7-4-7 4z', true)); outils.append(moi); const x = bt('f-fermer', 'Fermer', fermer); boite.append(outils, fiche, x);
  function zoom(k, cx = innerWidth / 2, cy = innerHeight / 2) { const r = devicePixelRatio, dx = (cx - innerWidth / 2) * r, dy = (cy - innerHeight / 2) * r, s = borne(vue.s * k, 0.0015, 1.5); vue.x += dx / vue.s - dx / s; vue.z += dy / vue.s - dy / s; vue.s = s; dessiner(); }
  canevas.style.touchAction = 'none';
  canevas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; e.preventDefault(); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) bouge = false; try { canevas.setPointerCapture(e.pointerId); } catch { } });
  canevas.addEventListener('pointermove', (e) => { const p = P.get(e.pointerId); if (!p) return; const r = devicePixelRatio; if (P.size === 1) { const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (!bouge && Math.hypot(dx, dy) < 7) return; bouge = true; vue.x -= dx * r / vue.s; vue.z -= dy * r / vue.s; p[0] = e.clientX; p[1] = e.clientY; dessiner(); return; }
    bouge = true; const q = [...P.entries()].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(p[0] - q[0], p[1] - q[1]), d1 = Math.hypot(e.clientX - q[0], e.clientY - q[1]); p[0] = e.clientX; p[1] = e.clientY; if (d0 > 10 && d1 > 10) zoom(d1 / d0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); });
  for (const n of ['pointerup', 'pointercancel']) canevas.addEventListener(n, (e) => { if (!P.delete(e.pointerId) || bouge || n === 'pointercancel') return; const r = devicePixelRatio; pt = [vue.x + (e.clientX - innerWidth / 2) * r / vue.s, vue.z + (e.clientY - innerHeight / 2) * r / vue.s]; titre.textContent = monde(pt); fiche.hidden = false; api.point = pt; dessiner(); });
  const api = { point: null, ouvrir() { pt = api.point = null; fiche.hidden = true; } }; return api;
}
