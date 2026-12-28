// Le grand mot des affiches : Anton etiree en hauteur, degrade orange-rouge qui s'efface vers le bas.
//   motSVG('Yoff')                     element SVG etire au cadre que lui donne le CSS
//   cadreMot('Yoff', larg, haut)       { l, h } : taille juste pour un mot court ou long, sans l'ecraser
//   dessinerMot(g, 'Yoff', x, y, l, h) meme mot, dans un canevas (le fond du garage)
export const TONS = [[0, '#E8391A', 1], [0.38, '#F2602F', 1], [0.68, '#F79A78', 1], [0.97, '#F7AA8C', 0]];
export const POLICE = '400px Anton,Impact,"Arial Narrow",sans-serif';
export const policePrete = Promise.all([document.fonts.load('400px Anton', 'DAKARÉ'), document.fonts.load('800 40px Archivo')]).catch(() => { });
const ctx = document.createElement('canvas').getContext('2d'), NS = 'http://www.w3.org/2000/svg', vus = new Map(); let serie = 0;
policePrete.then(() => vus.clear());
const haute = (t) => String(t).toLocaleUpperCase('fr');
function mesurer(t) { let m = vus.get(t); if (m) return m; ctx.font = POLICE; const a = ctx.measureText(t), cap = ctx.measureText('H').actualBoundingBoxAscent || 344; m = { g: a.actualBoundingBoxLeft, l: Math.max(1, a.actualBoundingBoxLeft + a.actualBoundingBoxRight), cap }; vus.set(t, m); return m; }
// l'affiche etire de 1,3 ; un mot long va jusqu'a 1,9, puis perd de la hauteur
export function cadreMot(texte, larg, haut) { const m = mesurer(haute(texte)), r = m.l / m.cap; let h = haut, l = h * r / 1.3; if (l > larg) { l = larg; h = Math.min(haut, l * 1.9 / r); } return { l, h }; }
export function dessinerMot(g, texte, x, y, l, h) {
  const t = haute(texte), m = mesurer(t), d = g.createLinearGradient(0, -1.18 * m.cap, 0, 0.19 * m.cap); for (const [p, c, a] of TONS) d.addColorStop(p, a ? c : 'rgba(247,170,140,0)');
  g.save(); g.translate(x, y + h); g.scale(l / m.l, h / m.cap); g.font = POLICE; g.fillStyle = d; g.fillText(t, m.g, 0); g.restore();
}
export function motSVG(texte) {
  const s = document.createElementNS(NS, 'svg'), un = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; }, id = 'mot' + ++serie; s.setAttribute('class', 'mot'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
  const d = un('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0 }, s); for (const [p, c, a] of TONS) un('stop', { offset: p, 'stop-color': c, 'stop-opacity': a }, d);
  const t = un('text', { fill: `url(#${id})`, y: 0 }, s); let vu = null;
  s.ecrire = (v) => { vu = v; const o = /^(\d+)(er|e)(?= )(.*)$/.exec(v); let m;
    if (o) { // « 2e place » : le e reste petit, en exposant
      const a = mesurer(o[1]), r = haute(o[3].trim()), b = mesurer(r), K = 0.44; ctx.font = POLICE; const e = ctx.measureText(o[2]).width * K, x1 = a.l + 10, x2 = x1 + e + 62; m = { g: a.g, l: x2 + b.l, cap: a.cap }; t.textContent = '';
      un('tspan', { x: a.g, y: 0 }, t).textContent = o[1]; const ex = un('tspan', { x: x1, y: -m.cap * 0.56 }, t); ex.style.fontSize = 400 * K + 'px'; ex.textContent = o[2]; un('tspan', { x: x2 + b.g, y: 0 }, t).textContent = r;
    } else { const h = haute(v); m = mesurer(h); t.textContent = h; }
    t.setAttribute('x', m.g); d.setAttribute('y1', -1.18 * m.cap); d.setAttribute('y2', 0.19 * m.cap); s.setAttribute('viewBox', `0 ${-m.cap} ${m.l} ${m.cap}`); return s; };
  policePrete.then(() => { if (vu != null) s.ecrire(vu); }); return s.ecrire(texte);
}
