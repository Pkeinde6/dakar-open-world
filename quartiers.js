// Quel type de maison dans quel quartier. Niveau de vie : appreciation generale, pas une statistique par quartier.
// genres : parcelles (kit-parcelles), carrelee, villa (moderne, mur de cloture), immeuble (moderne), simple (facade actuelle du jeu), brut (parpaing, inacheve). Poids relatifs.
export const NIVEAUX = {
  centre:    { parcelles: 10, carrelee: 14, villa: 0,  immeuble: 34, simple: 42, brut: 0,  h: [4, 12],  sable: 0,   soin: .75, commerce: .85 },
  aise:      { parcelles: 5,  carrelee: 12, villa: 42, immeuble: 26, simple: 15, brut: 0,  h: [2, 5],   sable: .1,  soin: .95, commerce: .12 },
  moyensup:  { parcelles: 18, carrelee: 26, villa: 18, immeuble: 20, simple: 18, brut: 0,  h: [2, 5],   sable: .12, soin: .8,  commerce: .3 },
  moyen:     { parcelles: 36, carrelee: 30, villa: 4,  immeuble: 9,  simple: 18, brut: 3,  h: [2, 5],   sable: .25, soin: .6,  commerce: .4 },
  populaire: { parcelles: 50, carrelee: 20, villa: 0,  immeuble: 3,  simple: 17, brut: 10, h: [2, 4.6], sable: .55, soin: .4,  commerce: .6 },
  medina:    { parcelles: 44, carrelee: 24, villa: 0,  immeuble: 7,  simple: 20, brut: 5,  h: [2, 6],   sable: .2,  soin: .4,  commerce: .7 },
  village:   { parcelles: 48, carrelee: 16, villa: 0,  immeuble: 2,  simple: 22, brut: 12, h: [1, 3.6], sable: .7,  soin: .4,  commerce: .45 },
  banlieue:  { parcelles: 42, carrelee: 12, villa: 0,  immeuble: 1,  simple: 23, brut: 22, h: [1, 3.8], sable: .8,  soin: .25, commerce: .55 },
};
// nom exact dans data.js (places), niveau, rayon en metres. Les villages traditionnels (Ngor, Yoff, Ouakam) restent populaires au milieu de quartiers aises.
const Q = [
  ['Dakar-Plateau', 'centre', 1500], ['Rebeuss', 'medina', 600], ['Medina', 'medina', 1100], ['Gueule Tapée', 'medina', 650], ['Fass Delorme', 'medina', 550], ['Colobane', 'medina', 700], ['Gibraltar', 'medina', 500], ['Fann Hock', 'moyensup', 450],
  ['HLM Fass', 'moyen', 450], ['Point E', 'aise', 650], ['Fann Résidence', 'aise', 750], ['Fann', 'aise', 500], ['Fann Mermoz', 'aise', 500], ['Mermoz', 'aise', 750], ['Sacré Coeur', 'moyensup', 850], ['Almadies', 'aise', 1700], ['Mamelles', 'aise', 900],
  ['Ngor', 'village', 420], ['Ouakam', 'village', 750], ['Yoff', 'village', 1000], ['Cambérène', 'village', 600], ['Cite Avion', 'moyen', 400], ['Gouye Sor', 'moyen', 400],
  ['Zone B', 'moyensup', 400], ['Amitié', 'moyensup', 550], ['Amitié 2', 'moyensup', 400], ['Bopp', 'moyen', 450], ['Ouagou Niayes', 'moyen', 450], ['Grand-Dakar', 'populaire', 500], ['Biscuiterie', 'moyen', 450], ['HLM', 'moyen', 600], ['HLM 5', 'moyen', 450], ['HLM 6', 'moyen', 450], ['HLM Nimzatt', 'populaire', 400],
  ['Liberté', 'moyen', 700], ['Sicap-Liberté', 'moyensup', 700], ['Dieuppeul-Derklé', 'moyen', 600], ['Castor', 'moyen', 550], ['Derklé', 'moyen', 450], ['Khar Yalla', 'populaire', 450], ['Grand Yoff', 'populaire', 850], ['Arafat', 'populaire', 500], ['Cité Millionnaire', 'moyen', 400], ['HLM Grand Yoff', 'moyen', 500],
  ['Sud Foire', 'moyensup', 700], ['Keur Damel', 'moyensup', 600], ['Village Grand Médine', 'populaire', 450], ["Patte d'Oie", 'moyen', 700], ['Hann Maristes 1', 'moyensup', 700], ['Hann Bel-Air', 'moyen', 900], ['Hann Marinas', 'moyen', 500], ['Bel Air', 'populaire', 600], ['Dalifort', 'populaire', 700], ['Gorée', 'village', 500],
  ['Parcelles Assainies', 'populaire', 1900], ['Touba Ndar Fall JUS', 'populaire', 450], ['Golf Sud(Cité Aliou SOW)', 'moyen', 800], ['Pikine Ouest', 'banlieue', 1500], ['Pikine', 'banlieue', 3300], ['Djida Thiaroye Kaw', 'banlieue', 1300], ['Guédiawaye', 'populaire', 2600], ['Thiaroye', 'banlieue', 2500], ['Yeumbeul', 'banlieue', 2500], ['Keur Massar', 'banlieue', 3000], ['Malika', 'banlieue', 2000],
];
let Z = [];
export function preparer(places) { Z = Q.map(([n, k, r]) => { const p = places.find(q => (q.name ?? q[0]) === n); return p && { n, k, r, x: p.x ?? p[2], z: p.z ?? p[3] }; }).filter(Boolean); return Q.length - Z.length; }
// le quartier le plus proche par rapport a son rayon ; null hors de Dakar (garder styleAt)
export function quartier(x, z) { let b = null, m = 1.25; for (const a of Z) { const d = Math.hypot(a.x - x, a.z - z) / a.r; if (d < m) { m = d; b = a; } } return b; }
// alea : tirage 0..1 propre a la maison ; etages : nombre d'etages ; large : longueur de facade sur rue (m) ; surface au sol (m2)
export function genre(x, z, alea, { etages = 2, large = 9, surface = 150 } = {}) {
  const q = quartier(x, z); if (!q) return null; const w = { ...NIVEAUX[q.k] }, G = ['parcelles', 'carrelee', 'villa', 'immeuble', 'simple', 'brut'];
  if (etages > 3 || large < 9 || surface < 110) w.villa = 0; if (etages < 3 || large < 8) w.immeuble = 0; if (etages > 6) { w.parcelles = w.carrelee = w.brut = 0; } if (large < 5.5) { w.carrelee = w.immeuble = 0; w.simple += 20; }
  let t = G.reduce((s, g) => s + w[g], 0) * alea; for (const g of G) if ((t -= w[g]) < 0) return g; return 'simple';
}
// couleurs : mur (teinte les carreaux du haut) et accent (carreaux du bas, fers, portes)
export const TEINTES = {
  carrelee: { mur: [0xfae6c2, 0xf6efe2, 0xe9d9c4, 0xdfe8ea, 0xf2dcc8, 0xe4e6d4], accent: [0x7a3a20, 0x5b3a2a, 0x21563f, 0x1f4a78, 0x8a5a2c, 0x6b2430], motif: ['', '_b'] }, // motif bleu (_b) avec l'accent bleu ou gris
  moderne: { mur: [0xf7f5ee, 0xf3efe6, 0xe9e4d8, 0xdcd8cf, 0xefe6d6], accent: [0x3a3d42] },
};
