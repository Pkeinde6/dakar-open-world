// Les voitures du joueur : lesquelles il a, combien coutent les autres. L'argent vient des missions, des courses, des clients et des lieux decouverts.
const PRIX = { audis4: 0, clando: 0, taxisn: 25000, carrapide_mini: 40000, carrapide: 60000, ndiaga: 75000, s_g: 90000, etron: 260000, ferrari: 450000 };
export function creerBoutique({ cfg, argent, payer, change = () => { } }) {
  const lire = () => { try { return JSON.parse(localStorage.getItem('dow-garage')) || []; } catch { return []; } }, moi = new Set(lire());
  const kmh = (id) => ((cfg[id]?.vcourse || cfg[id]?.vmax || 50) * 3.6);
  const GRATUIT = true; // pour le moment toutes les voitures sont offertes ; false : les prix reviennent
  const prix = (id) => GRATUIT ? 0 : PRIX[id] ?? Math.max(35000, Math.round((kmh(id) / 317) ** 3 * 380000 / 5000) * 5000);
  const a = (id) => prix(id) === 0 || moi.has(id);
  return { prix, a, manque: (id) => Math.max(0, prix(id) - argent()),
    acheter(id) { if (a(id)) return true; if (argent() < prix(id)) return false; payer(prix(id)); moi.add(id); try { localStorage.setItem('dow-garage', JSON.stringify([...moi])); } catch { } change(id); return true; } };
}
