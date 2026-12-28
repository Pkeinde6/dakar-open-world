// Barre de nitro : une pilule allongee, dans les couleurs de la nitro de la voiture.
// Quand la nitro est lancee, elle se consume comme un feu : le bout droit recule en braise, des flammes montent du bord,
// la partie brulee reste en cendre sombre qui rougeoie puis s'eteint. Quand elle se recharge, elle se remplit calmement.
//   const barre = creerBarreFeu(parent);   ajoute un canevas
//   barre.maj(q, brule);                   q de 0 a 1 ; appelee par le jeu a chaque image, donc arretee avec lui
// Tout est prepare d'avance (images, degrades, tableaux) : rien n'est cree pendant la course. Les lueurs s'eteignent
// bien avant le bord du canevas : aucun trait droit ne trahit le rectangle.
const HAUT = 72, EP = 18, BAS = 14, PX = 16, N = 36; // hauteur du canevas, epaisseur de la pilule, marge du bas, marge des cotes, etincelles
const reduit = matchMedia('(prefers-reduced-motion: reduce)');
const rvb = (h) => { h = h.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return isNaN(n) ? [255, 36, 20] : [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mel = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const FEU_R = [255, 46, 8], FEU_O = [255, 150, 28], FEU_J = [255, 226, 120], BLANC = [255, 252, 238];

export function creerBarreFeu(parent) {
  const cv = document.createElement('canvas'); cv.className = 'nv';
  // le canevas deborde de la boite de PX de chaque cote et monte au-dessus d'elle : place pour les flammes et les lueurs
  cv.style.cssText = `display:block;width:calc(100% + ${2 * PX}px);height:${HAUT}px;margin:-25px -${PX}px -${BAS - 5}px;filter:none`;
  parent.append(cv); const g = cv.getContext('2d');
  const fond = toile(8, 8), plein = toile(8, 8), halo = toile(8, 8), lueur = toile(64, 64), flamme = toile(40, 96), bruit = new Float32Array(256);
  for (let i = 0; i < 256; i++) bruit[i] = Math.random();
  const B = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return bruit[i & 255] * (1 - u) + bruit[(i + 1) & 255] * u; };
  const X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), V = new Float32Array(N), D = new Float32Array(N); let suiv = 0;
  let W = 0, L = 0, dpr = 1, sale = true, dA = '', dB = '', braise = '#fff', ambre = '#f80', rouge = '#f20', cendreC = '#555', chaud = null, vu = -1, chaleur = 0, avant = 0, n = 0, lu = 0, reserve = 0, eclat = 0, avantQ = 0;
  const Y0 = HAUT - BAS - EP, M = Y0 + EP / 2, R = EP / 2;
  function pilule(q, x, l) { q.beginPath(); q.arc(x + R, Y0 + R, R, Math.PI / 2, Math.PI * 1.5); q.arc(x + Math.max(l, EP) - R, Y0 + R, R, -Math.PI / 2, Math.PI / 2); q.closePath(); }
  function preparer() { // couleurs de la nitro de la voiture, puis les images de fond, de plein et de halo a la taille du canevas
    const s = getComputedStyle(document.body), a = s.getPropertyValue('--nitro-a') || '#ff2414', b = s.getPropertyValue('--nitro-b') || '#ff9a1c'; if (a === dA && b === dB && !sale) return; dA = a; dB = b; sale = false; vu = -1;
    const A = rvb(a), C = rvb(b), fa = mel(A, FEU_R, 0.7), fo = mel(C, FEU_O, 0.75); // la flamme garde la teinte de la voiture, tiree vers le feu
    braise = css(mel(FEU_J, BLANC, 0.5)); ambre = css(fo); rouge = css(fa); cendreC = 'rgb(92,84,78)';
    const w = Math.round(W * dpr), h = Math.round(HAUT * dpr);
    // fond : ombre douce sous la pilule, puis la cendre (charbon avec quelques grains), un liseré clair
    for (const c of [fond, plein, halo]) { c.width = w; c.height = h; }
    let q = fond.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, W, HAUT);
    q.save(); q.shadowColor = 'rgba(0,0,0,.55)'; q.shadowBlur = 6; q.shadowOffsetY = 1.5; pilule(q, PX, L); q.fillStyle = '#141110'; q.fill(); q.restore();
    pilule(q, PX, L); q.save(); q.clip(); let d = q.createLinearGradient(0, Y0, 0, Y0 + EP); d.addColorStop(0, '#3a322d'); d.addColorStop(0.45, '#1b1715'); d.addColorStop(1, '#0b0909'); q.fillStyle = d; q.fillRect(PX, Y0, L, EP);
    for (let i = 0; i < L * 0.55; i++) { const k = Math.random(); q.fillStyle = k > 0.94 ? 'rgba(150,64,30,.5)' : k > 0.5 ? 'rgba(120,112,104,.2)' : 'rgba(0,0,0,.35)'; const z = 0.8 + Math.random() * 1.4; q.fillRect(PX + Math.random() * L, Y0 + 2 + Math.random() * (EP - 4), z, z); }
    q.restore(); pilule(q, PX, L); q.lineWidth = 1.25; q.strokeStyle = 'rgba(255,255,255,.42)'; q.stroke();
    // plein : la reserve, degrade de la teinte de la voiture, un reflet en haut, un liseré blanc
    q = plein.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, W, HAUT); pilule(q, PX, L); q.save(); q.clip();
    d = q.createLinearGradient(PX, 0, PX + L, 0); d.addColorStop(0, css(mel(C, A, 0.15))); d.addColorStop(0.6, css(mel(C, A, 0.6))); d.addColorStop(1, css(A)); q.fillStyle = d; q.fillRect(PX, Y0, L, EP);
    d = q.createLinearGradient(0, Y0, 0, Y0 + EP); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(0.38, 'rgba(255,255,255,.06)'); d.addColorStop(0.62, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.28)'); q.fillStyle = d; q.fillRect(PX, Y0, L, EP);
    q.restore(); pilule(q, PX, L); q.lineWidth = 1.5; q.strokeStyle = 'rgba(255,255,255,.9)'; q.stroke();
    // halo de la barre pleine : flou court, il s'eteint bien avant les bords du canevas
    q = halo.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, W, HAUT); q.shadowColor = css(mel(A, C, 0.35)); q.shadowBlur = 7; q.strokeStyle = css(mel(A, C, 0.35), 0.9); q.lineWidth = 2.5; pilule(q, PX, L); q.stroke();
    // lueur ronde : blanc au coeur, teinte du feu, transparente au bord
    q = lueur.getContext('2d'); q.clearRect(0, 0, 64, 64); d = q.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, css(BLANC)); d.addColorStop(0.2, css(FEU_J, 0.9)); d.addColorStop(0.5, css(fo, 0.45)); d.addColorStop(1, css(fa, 0)); q.fillStyle = d; q.fillRect(0, 0, 64, 64);
    // langue de flamme : rouge dehors, orange, jaune pale au coeur
    q = flamme.getContext('2d'); q.clearRect(0, 0, 40, 96);
    for (const [k, c, al] of [[1, fa, 0.7], [0.72, fo, 0.85], [0.4, mel(FEU_J, BLANC, 0.15), 0.85]]) {
      const b0 = 94, hh = 90 * k, ww = 17 * k; d = q.createLinearGradient(0, b0, 0, b0 - hh); d.addColorStop(0, css(c, al)); d.addColorStop(0.5, css(c, al * 0.75)); d.addColorStop(1, css(c, 0)); q.fillStyle = d;
      q.beginPath(); q.moveTo(20, b0 - hh); q.bezierCurveTo(20 + ww * 0.25, b0 - hh * 0.62, 20 + ww, b0 - hh * 0.42, 20 + ww * 0.8, b0 - hh * 0.14); q.quadraticCurveTo(20 + ww * 0.6, b0, 20, b0); q.quadraticCurveTo(20 - ww * 0.6, b0, 20 - ww * 0.8, b0 - hh * 0.14); q.bezierCurveTo(20 - ww, b0 - hh * 0.42, 20 - ww * 0.25, b0 - hh * 0.62, 20, b0 - hh); q.fill();
    }
    // braises derriere le bord : orange vif qui tombe au rouge sombre puis a rien, sur 34 px
    chaud = g.createLinearGradient(0, 0, 34, 0); chaud.addColorStop(0, css(FEU_J, 0.95)); chaud.addColorStop(0.18, css(fo, 0.8)); chaud.addColorStop(0.55, css(fa, 0.35)); chaud.addColorStop(1, css(fa, 0));
  }
  function mesurer() { const w = cv.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (!w || (w === W && d === dpr)) return; W = w; L = Math.max(EP, W - 2 * PX); dpr = d; cv.width = Math.round(W * d); cv.height = Math.round(HAUT * d); sale = true; }
  function lancer(x, y) { const i = suiv = (suiv + 1) % N; X[i] = x; Y[i] = y; VX[i] = 6 + Math.random() * 30; VY[i] = -16 - Math.random() * 38; D[i] = 0.35 + Math.random() * 0.6; V[i] = D[i]; }
  function bord(x, ch, t, q) { // le bord du plein : arrondi au repos, ronge et mouvant quand il brule
    g.beginPath(); g.moveTo(0, Y0 - 2);
    for (let i = 0; i <= 12; i++) { const u = i / 12, c = 2 * u - 1, rond = -R * (1 - Math.sqrt(Math.max(0, 1 - c * c))), dent = (B(i * 0.9 + t * 8) - 0.5) * 12 + (B(i * 2.3 - t * 15) - 0.5) * 6; g.lineTo(x + (q > 0.995 ? 0 : rond * (1 - ch)) + dent * ch, Y0 + u * EP); }
    g.lineTo(0, Y0 + EP + 2); g.closePath();
  }
  function maj(q, brule) {
    q = q < 0 ? 0 : q > 1 ? 1 : q; const t = performance.now() / 1000, dt = Math.min(0.05, t - avant); avant = t; n++;
    if (!L || n % 120 === 1 || (brule && !lu)) { mesurer(); preparer(); } lu = brule; if (!L) return; const calme = reduit.matches;
    chaleur += ((brule && q > 0.002 ? 1 : 0) - chaleur) * Math.min(1, dt * (brule ? 12 : 3)); if (chaleur < 0.01) chaleur = 0;
    if (q >= 0.995 && avantQ < 0.995 && !brule) eclat = 1; avantQ = q; eclat = Math.max(0, eclat - dt * 1.6); // pleine : un eclair blanc qui s'efface
    const pleineRepos = q >= 0.995 && !brule;
    if (calme ? Math.abs(q - vu) < 0.004 && brule === reserve : !chaleur && !eclat && Math.abs(q - vu) < 0.002 && (pleineRepos ? n % 2 : n % 4)) return; vu = q; reserve = brule; // au repos, peu d'images suffisent
    const l = q * L, ch = calme ? 0 : chaleur, x = PX + l;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height);
    if (pleineRepos) { g.globalAlpha = calme ? 0.7 : 0.5 + 0.35 * Math.sin(t * 3); g.drawImage(halo, 0, 0); g.globalAlpha = 1; }
    g.drawImage(fond, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (l > 0.5) {
      g.save(); bord(x, ch, t, q); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(plein, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      pilule(g, PX, L); g.clip(); g.globalCompositeOperation = 'lighter';
      if (!calme) for (let i = 0; i < 2; i++) { const p = (t * (0.06 + ch * 0.4) + i / 2) % 1; g.globalAlpha = (0.16 + ch * 0.25) * Math.sin(p * Math.PI); g.drawImage(lueur, PX + p * l - 36, M - 12 + Math.sin(t * 1.3 + i * 2) * 2, 72, 24); }
      if (ch) { const w = 70 + B(t * 9) * 26; g.globalAlpha = ch * 0.85; g.drawImage(lueur, x - w * 0.8, M - 16, w, 32); g.globalAlpha = ch; g.drawImage(lueur, x - 16, M - 13, 26, 26); }
      else if (q < 0.995) { g.globalAlpha = 0.35 + 0.15 * Math.sin(t * 2.2); g.drawImage(lueur, x - 16, M - 9, 18, 18); } // recharge : le bord luit doucement
      if (eclat) { g.globalAlpha = eclat * 0.8; g.drawImage(lueur, PX - 20 + (1 - eclat) * (L + 20), M - 18, 60, 36); }
      g.restore();
    }
    if (ch && q < 0.999) { // derriere le bord, la cendre encore chaude qui rougeoie et s'eteint
      g.save(); pilule(g, PX, L); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = ch * (0.85 + 0.15 * B(t * 13)); g.translate(x - 2, 0); g.fillStyle = chaud; g.fillRect(0, Y0, 34, EP); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < 16; i++) { const e = i / 16, c = B(i * 7.1 + t * 5) * (1 - e); g.globalAlpha = ch * (0.3 + 0.7 * c) * (1 - e * 0.7); g.fillStyle = c > 0.4 ? ambre : c > 0.22 ? rouge : cendreC; const s = 1.3 + bruit[i] * 1.8; g.fillRect(x + 2 + e * 46 + bruit[i + 20] * 5, Y0 + 2 + bruit[i + 40] * (EP - 5), s, s); }
      g.restore();
    }
    if (ch && l > 1) { // flammes qui montent du bord et lechent le plein restant
      g.globalCompositeOperation = 'lighter';
      { const w = 46 + B(t * 7) * 14; g.globalAlpha = ch * 0.55; g.drawImage(lueur, x - w * 0.75, Y0 - 16, w, 40); } // une lueur au-dessus du bord lie les flammes
      for (let i = 0; i < 8; i++) {
        const e = i / 7, k = B(i * 3.7 + t * (6 + i % 3)), px = x + 2 - e * e * Math.min(l, 64) + (k - 0.5) * 7, h = Math.min(42, (40 - e * 22) * (0.6 + k * 0.6)), w = (21 - e * 7) * (0.8 + k * 0.4), pb = Y0 + EP * 0.8 + e * 2; if (px < PX + 4) continue;
        g.globalAlpha = ch * (0.95 - e * 0.5); g.setTransform(dpr, 0, dpr * -(0.12 + (B(i + t * 5) - 0.5) * 0.6), dpr, dpr * px, dpr * pb); g.drawImage(flamme, -w / 2, -h, w, h);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); if (brule && Math.random() < dt * 30) lancer(x + (Math.random() - 0.5) * 8, Y0 + Math.random() * EP * 0.6); g.globalCompositeOperation = 'source-over';
    }
    if (!calme) for (let i = 0; i < N; i++) { // etincelles : jaune, puis orange, puis cendre grise
      if (V[i] <= 0) continue; V[i] -= dt; VY[i] -= 10 * dt; VX[i] *= 1 - dt * 1.6; X[i] += VX[i] * dt + (B(i + t * 4) - 0.5) * 0.6; Y[i] += VY[i] * dt; const k = V[i] / D[i]; if (k <= 0 || Y[i] < 3) { V[i] = 0; continue; }
      g.globalAlpha = Math.min(1, k * 1.8); g.fillStyle = k > 0.62 ? braise : k > 0.3 ? ambre : cendreC; const s = 1 + k * 1.4; g.fillRect(X[i], Y[i], s, s);
    }
    g.globalAlpha = 1;
  }
  return { maj, canevas: cv };
}
