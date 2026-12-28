// Averse de nuit : plafond de nuages bas et dechires, eclaire par-dessous par la ville ; ni lune ni etoiles
export function cielPluie(THREE) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, P = 256, tab = Float32Array.from({ length: P * P }, Math.random);
  const v = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, k = y - j; f = f * f * (3 - 2 * f); k = k * k * (3 - 2 * k); const a = i & 255, b = (i + 1) & 255, q = (j & 255) * P, r = ((j + 1) & 255) * P; return (tab[q + a] * (1 - f) + tab[q + b] * f) * (1 - k) + (tab[r + a] * (1 - f) + tab[r + b] * f) * k; };
  const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, sombre = [15, 17, 23], clair = [66, 66, 72], ville = [128, 90, 58];
  for (let y = 0; y < H; y++) { const h = Math.max(0, 1 - y / (H / 2)), sol = y > H / 2, r = 1 / (h + 0.13); // plafond plat vu en perspective : les nuages se serrent vers l'horizon
    for (let x = 0; x < W; x++) { const a = x / W * 6.2832, X = Math.cos(a) * r * 2.3 + 90, Z = Math.sin(a) * r * 2.3 + 90, o = (y * W + x) * 4; const w = v(X * 0.7 + 40, Z * 0.7) * 1.6; let n = v(X + w, Z + w) * 0.5 + v(X * 2.1 + w, Z * 2.1) * 0.27 + v(X * 4.3, Z * 4.3 + w) * 0.15 + v(X * 8.7, Z * 8.7) * 0.08;
      const m = lisse(0.3, 0.72, n), bord = lisse(0.42, 0.52, n) * (1 - lisse(0.52, 0.66, n)), rue = Math.exp(-h * 3.4) * (0.62 + 0.38 * Math.sin(a + 0.9)), voile = Math.exp(-h * 14);
      for (let k = 0; k < 3; k++) { let q = sombre[k] + (clair[k] - sombre[k]) * (m * 0.62 + bord * 0.3); q += ville[k] * rue * (0.22 + 0.5 * m); q += (ville[k] * 0.62 - q) * voile * 0.6; d[o + k] = (sol ? [17, 16, 17][k] : q) + (Math.random() - 0.5) * 3; } d[o + 3] = 255; } }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
