// Missions en ville. Chaque mission est une suite d'etapes dans les vrais lieux de Dakar ; le jeu fournit la position, la police, le repere et l'affichage.
const L = { plateau: [14.6683, -17.4318, 'Place de l’Indépendance'], medina: [14.6815, -17.4490, 'la Médina'], corniche: [14.6905, -17.4690, 'la Corniche Ouest'], monument: [14.7205, -17.4930, 'le Monument de la Renaissance'], almadies: [14.7440, -17.5130, 'les Almadies'], yoff: [14.7560, -17.4680, 'Yoff'], parcelles: [14.7610, -17.4370, 'les Parcelles Assainies'], pikine: [14.7549, -17.3960, 'Pikine'] };
// etapes : aller (temps en secondes par km, degats permis), semer (la police a perdu le joueur), voler (prendre une autre voiture)
export const MISSIONS = [
  { id: 'client', nom: 'Le client pressé', depart: 'plateau', gain: 15000, texte: 'Il doit être à la Médina avant la fermeture.', dit: ['Client', 'Vite chauffeur, à la Médina, je suis en retard !'], etapes: [{ aller: 'medina', rythme: 75 }] },
  { id: 'thieb', nom: 'Le thiéboudiène', depart: 'medina', gain: 20000, texte: 'Livre le plat sans le renverser : pas plus de deux petits chocs.', dit: ['Tata', 'Doucement hein ! Si tu renverses, tu payes.'], etapes: [{ aller: 'corniche', degats: 18 }] },
  { id: 'cousin', nom: 'La voiture du cousin', depart: 'yoff', gain: 40000, texte: 'Descends, prends une autre voiture, et ramène-la aux Parcelles.', dit: ['Ton cousin', 'J’ai besoin d’une voiture ce soir. Débrouille-toi.'], etapes: [{ voler: true }, { aller: 'parcelles' }] },
  { id: 'corniche', nom: 'La Corniche au chrono', depart: 'corniche', gain: 30000, texte: 'De la Corniche au Monument, puis aux Almadies, contre la montre.', dit: ['Organisateur', 'Le chrono part maintenant. Montre ce que tu sais faire.'], etapes: [{ aller: 'monument', rythme: 48 }, { aller: 'almadies', rythme: 48 }] },
  { id: 'police', nom: 'Semer la police', depart: 'medina', gain: 35000, texte: 'Trois étoiles d’un coup. Disparais.', dit: ['Radio police', 'À toutes les unités, véhicule suspect à la Médina.'], etapes: [{ semer: 3 }] },
  { id: 'mariage', nom: 'Le cortège du mariage', depart: 'almadies', gain: 45000, texte: 'Les mariés sont à bord. Aucun vrai choc jusqu’au Monument.', dit: ['La mariée', 'Fais attention à ma robe et à la voiture, s’il te plaît.'], etapes: [{ aller: 'monument', degats: 8 }] },
  { id: 'colis', nom: 'Le colis de Pikine', depart: 'parcelles', gain: 60000, texte: 'La police connaît déjà ta plaque. Livre, puis disparais.', dit: ['Inconnu', 'Ne regarde pas dans le sac. Roule jusqu’à Pikine.'], etapes: [{ aller: 'pikine', police: 2 }, { semer: 2 }] },
  { id: 'tour', nom: 'Le grand tour de Dakar', depart: 'almadies', gain: 90000, texte: 'Yoff, les Parcelles, Pikine : trois arrêts, un seul chrono.', dit: ['Organisateur', 'Personne n’a encore fini ce tour à temps. À toi.'], etapes: [{ aller: 'yoff', rythme: 46 }, { aller: 'parcelles', rythme: 46 }, { aller: 'pikine', rythme: 46 }] },
];

// jeu : { joueur(), aPied(), lieu(la, lo) -> {x, z}, distance(x, z) m par la route, repere(p | null), police(n), recherche(), dire(qui, quoi), grand(texte), gagner(n), afficher(o), partir(la, lo), modele() }
export function creerMissions(jeu) {
  const faites = new Set((() => { try { return JSON.parse(localStorage.getItem('dow-missions')) || []; } catch { return []; } })()); let M = null, ratee = null;
  function etape(i) { M.i = i; const e = M.m.etapes[i]; M.t = 0; M.vu = false; M.reste = null; if (e.police) jeu.police(e.police); if (e.semer) { jeu.police(e.semer); M.but = null; jeu.repere(null); }
    if (e.voler) { M.modele = jeu.voiture(); M.but = null; jeu.repere(null); }
    if (e.aller) { const [la, lo, nom] = L[e.aller], p = jeu.lieu(la, lo); M.but = { ...p, nom }; jeu.repere(p); M.hp = jeu.joueur().hp; if (e.rythme) M.reste = Math.round(25 + jeu.distance(p.x, p.z) / 1000 * e.rythme); } }
  function lancer(m) { ratee = null; M = null; const [la, lo] = L[m.depart]; jeu.partir(la, lo, m.nom); M = { m, i: 0 }; etape(0); jeu.dire(...m.dit); }
  function rater(raison) { if (!M) return; ratee = { m: M.m, raison }; M = null; jeu.repere(null); }
  function reussir() { const m = M.m, neuf = !faites.has(m.id), g = neuf ? m.gain : Math.round(m.gain / 2000) * 1000; M = null; jeu.repere(null); faites.add(m.id); try { localStorage.setItem('dow-missions', JSON.stringify([...faites])); } catch { } jeu.gagner(g, m.nom); }
  function maj(dt, perdu) {
    if (!M) return false; if (perdu) { rater(perdu); return false; } const e = M.m.etapes[M.i], J = jeu.joueur(), suite = () => M.i + 1 < M.m.etapes.length ? etape(M.i + 1) : reussir(); M.t += dt;
    if (M.reste !== null && (M.reste -= dt) <= 0) { rater('Trop tard'); return false; }
    if (e.aller) { if (e.degats && M.hp - J.hp > e.degats) { rater('Trop de chocs'); return false; } const d = Math.hypot(M.but.x - J.x, M.but.z - J.z), v = Math.hypot(J.vx, J.vz); jeu.afficher({ titre: M.m.nom, court: d < 60 ? 'Arrête-toi dans le cercle jaune' : `Va à ${M.but.nom}`.replace('à le ', 'au ').replace('à les ', 'aux '), metres: d, reste: M.reste }); if (d < 15 && v < 4 && !jeu.aPied()) suite(); }
    else if (e.semer) { const n = jeu.recherche(); if (n) M.vu = true; jeu.afficher({ titre: M.m.nom, court: 'Sème la police', reste: M.reste }); if (M.vu && !n) suite(); }
    else if (e.voler) { jeu.afficher({ titre: M.m.nom, court: jeu.aPied() ? 'Approche-toi d’une voiture arrêtée' : 'Descends de ta voiture', reste: M.reste }); if (!jeu.aPied() && jeu.voiture() !== M.modele) suite(); }
    return true;
  }
  return { liste: MISSIONS, lancer, maj, faite: (id) => faites.has(id), lieu: (m) => L[m.depart], abandonner() { M = null; ratee = null; jeu.repere(null); }, get enCours() { return M; }, get ratee() { return ratee; }, reprendre() { const m = ratee ? ratee.m : M && M.m; if (m) lancer(m); }, oublier() { ratee = null; } };
}
