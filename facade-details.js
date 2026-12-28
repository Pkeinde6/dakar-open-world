// Ce qui fait vivre une facade : garde-corps en fer ou en claustra, consoles, linge, compteurs, climatiseurs, pots. Une seule planche
// et un seul maillage par quartier, pose sur B.deco ; le tout s'efface en grain fin avant la distance ou il est coupe.
import * as THREE from 'three';
const N = 1024, FIN = 128; // au-dela de FIN metres, plus rien n'est dessine
// case : [x, y, largeur, hauteur] dans la planche
export const CASES = { fer: [0, 0, 256, 256], volute: [256, 0, 256, 256], claustra: [512, 0, 256, 256], croix: [768, 0, 256, 256],
  tshirt: [0, 256, 128, 192], pantalon: [128, 256, 128, 192], boubou: [256, 256, 128, 192], robe: [384, 256, 128, 192], drap: [512, 256, 128, 192], pagne: [640, 256, 128, 192], chemise: [768, 256, 128, 192], serviette: [896, 256, 128, 192],
  plante: [0, 448, 192, 256], palme: [192, 448, 192, 256], console: [384, 448, 128, 128], clim: [512, 448, 192, 128], compteur: [704, 448, 96, 128], parabole: [800, 448, 128, 128], feston: [0, 720, 128, 64], ampoule: [128, 720, 64, 96] };

export function planche(canvasTex) {
  return canvasTex(N, N, (g) => {
    g.clearRect(0, 0, N, N); const dans = (n, f) => { const [x, y, w, h] = CASES[n]; g.save(); g.beginPath(); g.rect(x + 1, y, w - 2, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); };
    const trait = (l, c = '#fff') => { g.lineWidth = l; g.strokeStyle = c; }, seg = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }, rond = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
    const lisses = () => { trait(16); seg(0, 10, 256, 10); trait(11); seg(0, 244, 256, 244); };
    dans('fer', () => { lisses(); trait(9); for (let x = 16; x < 256; x += 32) seg(x, 0, x, 250); trait(8); rond(128, 128, 38); seg(0, 60, 256, 60); });
    dans('volute', () => { lisses(); trait(9); for (let x = 0; x <= 256; x += 64) seg(x, 0, x, 250); trait(8); for (const x of [32, 96, 160, 224]) { g.beginPath(); for (let a = 0; a < 9; a += 0.3) g.lineTo(x + Math.cos(a) * (4 + a * 2.2), 96 + Math.sin(a) * (4 + a * 2.2)); g.stroke(); g.beginPath(); for (let a = 0; a < 9; a += 0.3) g.lineTo(x - Math.cos(a) * (4 + a * 2.2), 170 - Math.sin(a) * (4 + a * 2.2)); g.stroke(); } });
    dans('croix', () => { lisses(); trait(9); for (let x = 0; x <= 256; x += 128) seg(x, 0, x, 250); trait(8); for (const x of [0, 128]) { seg(x, 18, x + 128, 238); seg(x + 128, 18, x, 238); } rond(64, 128, 24); rond(192, 128, 24); });
    dans('claustra', () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'destination-out'; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { const a = x * 64 + 32, b = y * 72 + 62; g.beginPath(); g.moveTo(a, b - 27); g.quadraticCurveTo(a + 4, b - 4, a + 25, b); g.quadraticCurveTo(a + 4, b + 4, a, b + 27); g.quadraticCurveTo(a - 4, b + 4, a - 25, b); g.quadraticCurveTo(a - 4, b - 4, a, b - 27); g.fill(); g.beginPath(); g.arc(a, b, 13, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(120,112,100,.35)'; for (let x = 0; x < 4; x++) g.fillRect(x * 64, 24, 2, 216); });
    // linge : blanc ombre, teinte par la couleur du sommet
    const poly = (p, c = '#f6f6f6') => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const plis = (w, h) => { g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 9; i++) { const x = Math.random() * w, q = g.createLinearGradient(x - 9, 0, x + 9, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, 'rgba(0,0,0,.2)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - 9, 0, 18, h); } g.globalCompositeOperation = 'source-over'; };
    const motif = (w, h, c) => { g.globalCompositeOperation = 'source-atop'; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = c[(x + y) % c.length]; g.beginPath(); g.arc(x * 24 + (y % 2) * 12, y * 25 + 10, 8, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; };
    dans('tshirt', (w, h) => { poly([[38, 2], [90, 2], [126, 40], [108, 66], [96, 54], [96, 176], [32, 176], [32, 54], [20, 66], [2, 40]]); plis(w, h); });
    dans('chemise', (w, h) => { poly([[38, 2], [90, 2], [126, 80], [106, 92], [96, 60], [96, 186], [32, 186], [32, 60], [22, 92], [2, 80]]); plis(w, h); trait(2, 'rgba(0,0,0,.4)'); seg(64, 4, 64, 184); });
    dans('pantalon', (w, h) => { poly([[24, 2], [104, 2], [114, 190], [74, 190], [64, 60], [54, 190], [14, 190]]); plis(w, h); });
    dans('boubou', (w, h) => { poly([[44, 2], [84, 2], [126, 28], [122, 110], [104, 108], [112, 190], [16, 190], [24, 108], [6, 110], [2, 28]]); plis(w, h); trait(4, 'rgba(230,190,90,.9)'); seg(64, 4, 64, 80); g.strokeRect(46, 40, 36, 34); });
    dans('robe', (w, h) => { poly([[44, 2], [84, 2], [118, 40], [100, 58], [92, 50], [122, 190], [6, 190], [36, 50], [28, 58], [10, 40]]); motif(w, h, ['#f1c232', '#7fb2ff', '#ffffff']); plis(w, h); });
    dans('drap', (w, h) => { poly([[0, 0], [128, 0], [128, 178], [90, 186], [40, 180], [0, 188]]); plis(w, h); });
    dans('pagne', (w, h) => { poly([[4, 0], [124, 0], [124, 184], [4, 186]]); motif(w, h, ['#ffd45a', '#2b2b2b', '#ffffff']); plis(w, h); });
    dans('serviette', (w, h) => { poly([[24, 0], [104, 0], [104, 150], [24, 152]]); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(24, 120, 80, 10); plis(w, h); });
    const pot = (w, c) => { poly([[w / 2 - 38, 178], [w / 2 + 38, 178], [w / 2 + 28, 254], [w / 2 - 28, 254]], c); poly([[w / 2 - 43, 170], [w / 2 + 43, 170], [w / 2 + 43, 186], [w / 2 - 43, 186]], c); };
    const feuille = (x, y, a, l, e, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(e, -l * 0.5, 0, -l); g.quadraticCurveTo(-e, -l * 0.5, 0, 0); g.fill(); g.restore(); };
    dans('plante', (w) => { pot(w, '#a8522f'); for (let i = 0; i < 26; i++) feuille(w / 2 + (Math.random() - 0.5) * 34, 176, (Math.random() - 0.5) * 2, 90 + Math.random() * 75, 17, ['#2f6b2c', '#47863a', '#1f4f24', '#6a9a45'][i % 4]); });
    dans('palme', (w) => { pot(w, '#d8d2c4'); for (let i = 0; i < 17; i++) { const a = (i - 8) * 0.17; feuille(w / 2, 176, a, 165 - Math.abs(a) * 30, 9, i % 2 ? '#3a7434' : '#5c9440'); } });
    dans('console', () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 0); g.lineTo(128, 26); g.quadraticCurveTo(50, 40, 34, 128); g.lineTo(0, 128); g.closePath(); g.fill(); });
    dans('clim', (w, h) => { g.fillStyle = '#d9d8d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2d2e'; g.beginPath(); g.arc(70, 64, 50, 0, 7); g.fill(); trait(3, '#b9b9b4'); for (let r = 12; r < 50; r += 12) rond(70, 64, r); seg(20, 64, 120, 64); seg(70, 14, 70, 114); trait(3, '#a5a49e'); for (let y = 20; y < 110; y += 12) seg(138, y, 182, y); });
    dans('compteur', (w, h) => { g.fillStyle = '#cfccc2'; g.fillRect(6, 4, w - 12, h - 8); g.fillStyle = '#23282b'; g.fillRect(24, 22, w - 48, 34); trait(3, '#8d8a80'); g.strokeRect(12, 10, w - 24, h - 20); });
    dans('feston', () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 26); for (const x of [32, 96]) { g.beginPath(); g.ellipse(x, 24, 31, 34, 0, 0, Math.PI); g.fill(); } });
    dans('ampoule', () => { trait(4, '#2a2a2a'); seg(32, 0, 32, 44); g.fillStyle = '#3a3a3a'; g.fillRect(24, 40, 16, 14); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(32, 70, 20, 0, 7); g.fill(); });
    dans('parabole', () => { g.fillStyle = '#d4d2cb'; g.beginPath(); g.ellipse(64, 60, 56, 58, 0, 0, 7); g.fill(); trait(4, '#8e8c86'); g.beginPath(); g.ellipse(64, 60, 54, 56, 0, 0, 7); g.stroke(); trait(5, '#5d5c58'); seg(64, 124, 64, 60); g.fillStyle = '#3a3a38'; g.fillRect(56, 50, 16, 20); });
  }, false);
}
export function matiere(canvasTex) {
  const m = new THREE.MeshStandardMaterial({ map: planche(canvasTex), vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.86, metalness: 0 });
  m.onBeforeCompile = (sh) => { sh.vertexShader = 'varying float vDl;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvDl = -mvPosition.z;');
    sh.fragmentShader = 'varying float vDl;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n{ float k = smoothstep(${(FIN * 0.68).toFixed(1)}, ${FIN.toFixed(1)}, vDl); if (k > 0. && fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584)))) < k) discard; }`); };
  m.customProgramCacheKey = () => 'facade-details'; return m;
}
export const porteeDetails = FIN + 4;
// un rectangle de la planche : coin bas gauche, vecteur horizontal, vecteur vertical, normale, couleur
export function carte(D, n, [x, y, z], [ax, ay, az], [bx, by, bz], [nx, ny, nz], c, part = 1) {
  const [X, Y, W, H] = CASES[n], u0 = (X + 1.5) / N, u1 = (X + 1.5 + (W - 3) * part) / N, v1 = 1 - (Y + 1) / N, v0 = 1 - (Y + H - 1) / N;
  for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { D.pos.push(x + ax * i + bx * j, y + ay * i + by * j, z + az * i + bz * j); D.nor.push(nx, ny, nz); D.uv.push(i ? u1 : u0, j ? v1 : v0); D.col.push(c.r, c.g, c.b); }
}
