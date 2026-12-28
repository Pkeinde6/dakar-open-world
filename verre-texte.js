// Chiffres nets : blanc plein et ombre courte, lisibles sur ciel clair comme sur goudron. const v = chiffresVerre(element) ; v('128')
export function chiffresVerre(hote) { hote.classList.add('cv'); let vu = null; return (t) => { t = String(t); if (t !== vu) { vu = t; hote.textContent = t; } }; }
