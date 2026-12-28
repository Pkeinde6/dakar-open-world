// Sons du mode course a Dakar (moteurs, pneus, vent de vitesse, ressac, echo du tunnel), entierement synthetises (Web Audio, aucun fichier).
// Le moteur du joueur, les chocs, les bips du depart, la radio et le jingle d'arrivee sont deja dans game.js : ici, le reste.
// creerSons(actx, sortie) -> { maj(dt, etat), stop() } ; etat null = hors course (silence).
// L'ordre du tableau etat.adversaires doit rester le meme d'une image a l'autre (il sert d'identite aux voix).
const NIV = { moteur: 0.6, turbine: 0.035, petarade: 0.5, pneu: 0.8, vent: 0.34, sable: 0.1, terre: 0.45, tole: 0.16, nitro: 0, tambour: 0.4, mer: 0.3, echo: 0.55, signal: 0.16, sortie: 0.42 };
const num = (v, d = 0) => Number.isFinite(v) ? v : d;
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, num(v, a)));
const lisse = (v, a, b) => { const t = borne((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---- Matieres sonores, calculees une fois ----
function normer(canaux, rms = 0.25) {
  for (const d of canaux) {
    let s = 0; for (const v of d) s += v * v;
    const k = rms / Math.sqrt(s / d.length || 1); for (let i = 0; i < d.length; i++) d[i] = Math.max(-1, Math.min(1, d[i] * k));
  }
}
function tamponBruit(actx) {
  const b = actx.createBuffer(1, Math.floor(actx.sampleRate * 2.3), actx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  normer([d]); return b;
}
function tamponGravier(actx) { // petits chocs irreguliers : cailloux sous les pneus et contre la caisse
  const sr = 22050, n = Math.floor(sr * 1.9), b = actx.createBuffer(1, n, sr), d = b.getChannelData(0);
  for (let k = 0; k < 420; k++) {
    const i0 = Math.floor(Math.random() * n), a = 0.15 + Math.random() ** 3, L = 60 + Math.random() * 380, w = 0.1 + Math.random() * 0.5;
    for (let i = 0; i < L * 4; i++) d[(i0 + i) % n] += a * Math.exp(-i / L) * (Math.sin(i * w) * 0.5 + (Math.random() * 2 - 1) * 0.6);
  }
  normer([d], 0.2); return b;
}
const F0V8 = 20; // cycles moteur par seconde dans le tampon (2400 tr/min) ; la vitesse de lecture donne le regime
function tamponV8(actx) { // huit explosions par cycle, bancs inegaux (L R L L R L R R) : c'est ce qui donne le gargouillis d'un V8
  const sr = 22050, C = Math.round(sr / F0V8), n = C * 26, b = actx.createBuffer(1, n, sr), d = b.getChannelData(0), banc = [1, 0.5, 0.95, 1.1, 0.45, 0.9, 0.6, 0.5];
  for (let c = 0; c < 26; c++) for (let k = 0; k < 8; k++) {
    const i0 = Math.round((c + k / 8 + (Math.random() - 0.5) * 0.012) * C), a = banc[k] * (0.82 + Math.random() * 0.36), w = 6.2832 * (banc[k] > 0.7 ? 105 : 140) / sr;
    for (let i = 0; i < 900; i++) d[(i0 + i + n) % n] += a * Math.exp(-i / 170) * (Math.sin(i * w) + 0.45 * Math.sin(i * w * 2.7 + 1) + (Math.random() * 2 - 1) * 0.3 * Math.exp(-i / 90));
  }
  for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * 1.8); // echappement libre : ca sature
  let m = 0; for (const v of d) m += v / n; for (let i = 0; i < n; i++) d[i] -= m;
  normer([d], 0.3); return b;
}

// ---- Montage : un nombre fixe de noeuds, crees une seule fois ----
function monter(actx, sortie) {
  const noeuds = [], sources = [];
  const N = n => (noeuds.push(n), n);
  const gain = v => { const g = N(actx.createGain()); g.gain.value = v; return g; };
  const filtre = (type, f, Q = 0.7) => { const b = N(actx.createBiquadFilter()); b.type = type; b.frequency.value = f; b.Q.value = Q; return b; };
  const osc = (type, f) => { const o = N(actx.createOscillator()); o.type = type; o.frequency.value = f; o.start(); sources.push(o); return o; };
  const boucle = (tampon, vitesse = 1) => { const s = N(actx.createBufferSource()); s.buffer = tampon; s.loop = true; s.playbackRate.value = vitesse; s.start(0, Math.random() * tampon.duration); sources.push(s); return s; };
  const panneau = p => { if (!actx.createStereoPanner) return gain(1); const n = N(actx.createStereoPanner()); n.pan.value = p; return n; };
  const chaine = (...l) => { for (let i = 1; i < l.length; i++) l[i - 1].connect(l[i]); return l[l.length - 1]; };

  // tout -> compresseur -> niveau general -> ecreteur doux (jamais plus de 0,7) -> veille -> sortie
  const mix = gain(1), comp = N(actx.createDynamicsCompressor()), general = gain(NIV.sortie), doux = N(actx.createWaveShaper()), veille = gain(0);
  comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
  doux.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1, a = Math.abs(x); return Math.sign(x) * (a < 0.4 ? a : 0.4 + 0.3 * Math.tanh((a - 0.4) / 0.3)); });
  chaine(mix, comp, general, doux, veille, sortie);

  const bruit = tamponBruit(actx), b1 = boucle(bruit), b2 = boucle(bruit, 0.83);
  const v8 = tamponV8(actx), moteurs = [0, 1, 2].map(() => {
    const src = boucle(v8, 0.35), f = filtre('lowpass', 500, 1.1), g = gain(0), pan = panneau(0), turbo = osc('sawtooth', 300), turboG = gain(0), popF = filtre('lowpass', 1100, 2), popG = gain(0);
    chaine(src, f, g, pan, mix); chaine(turbo, turboG, g); chaine(b2, popF, popG, pan); // turbine = sifflement du compresseur sur le capot
    return { src, f, g, pan, turbo, turboG, popF, popG, id: -1, libre: 0, rapport: 0, d: 0, rap: 0, v: 0, pop: 0 };
  });
  // pneus : deux resonances etroites dans le bruit + une note qui tremble
  const pneuG = gain(0), pneuA = filtre('bandpass', 950, 14), pneuB = filtre('bandpass', 1450, 18), pneuO = osc('sawtooth', 820), pneuOG = gain(0.07), trem = osc('sine', 23), tremG = gain(38);
  chaine(b1, pneuA, pneuG); chaine(b1, pneuB, pneuG); chaine(pneuO, pneuOG, pneuG, mix); chaine(trem, tremG, pneuO.frequency);
  // vent de vitesse (souffle large), sable qui crisse, ressac au bord de l'ocean
  const ventF = filtre('bandpass', 400, 0.6), ventG = gain(0), merF = filtre('lowpass', 700, 0.4), merG = gain(0), sableF = filtre('highpass', 4200, 0.7), sableG = gain(0);
  chaine(b2, ventF, ventG, mix); chaine(b1, merF, merG, mix); chaine(b2, sableF, sableG, mix);
  // hors piste : grondement + gravier
  const terreF = filtre('lowpass', 130, 1), terreG = gain(0), gravS = boucle(tamponGravier(actx)), gravF = filtre('bandpass', 1300, 0.5), gravG = gain(0);
  chaine(b1, terreF, terreG, mix); chaine(gravS, gravF, gravG, mix);
  const nitroF = filtre('bandpass', 2600, 1.1), nitroG = gain(0); chaine(b1, nitroF, nitroG, mix);
  // tunnel : les bruits reviennent sur les murs
  const echo = N(actx.createDelay(0.5)), echoF = filtre('lowpass', 1500, 0.5), echoR = gain(0.52), echoG = gain(0); echo.delayTime.value = 0.085; chaine(mix, echoG, echo, echoF, comp); chaine(echoF, echoR, echo);
  // sabar : un gros fut, deux peaux, une baguette, rejoues par automation
  const peau = (f, p, type = 'sine') => { const o = osc(type, f), g = gain(0), pan = panneau(p); chaine(o, g, pan, mix); return { o, g, f }; };
  const grave = peau(68, 0), main = [peau(128, -0.4, 'triangle'), peau(164, 0.4, 'triangle')], bagF = filtre('bandpass', 1500, 1), bagG = gain(0); chaine(b2, bagF, bagG, mix);
  // tole : partiels inharmoniques, les aigus s'eteignent plus vite que les graves
  const toleB = gain(0), toleH = gain(0), tole = [187, 431, 659, 1130, 1763, 2891].map((f, i) => { const o = osc(i < 3 ? 'square' : 'triangle', f); chaine(o, i < 3 ? toleB : toleH); return { o, f }; });
  chaine(toleB, filtre('bandpass', 700, 0.4), mix); chaine(toleH, mix);
  const signalO = osc('triangle', 600), signalG = gain(0); chaine(signalO, signalG, mix);
  return { noeuds, sources, veille, moteurs, pneuG, pneuA, pneuB, pneuO, ventF, ventG, merF, merG, echoG, sableG, terreG, gravS, gravG, nitroF, nitroG, grave, main, bagG, tole, toleB, toleH, signalO, signalG };
}

export function creerSons(actx, sortie) {
  if (!actx) return { maj() { }, stop() { } };
  let m = null, fini = false, tPrec = -1, cumul = 0, s = null;
  const raz = () => { s = { etat: null, t: 0, total: 0, frappe: 0, nFrappe: 0, v: null, x: 0, z: 0, tole: 9, advV: [], place: null, placeVue: null, placeT: 0, signalT: 9 }; if (m) for (const v of m.moteurs) { v.id = -1; v.libre = 0; } };
  raz();
  const vers = (p, v, t, tau) => p.setTargetAtTime(num(v), t, tau);
  const coup = (g, t, vol, duree) => { vers(g.gain, vol, t, 0.0015); vers(g.gain, 0, t + 0.007, duree); };
  const peau = (p, t, vol, duree) => { vers(p.o.frequency, p.f * 1.7, t, 0.001); vers(p.o.frequency, p.f, t + 0.006, 0.018); coup(p.g, t, vol, duree); };
  const annuler = t => { for (const p of [m.grave, ...m.main]) { p.g.gain.cancelScheduledValues(t); p.o.frequency.cancelScheduledValues(t); } m.bagG.gain.cancelScheduledValues(t); };

  function moteurs(t, dt, e, j) {
    const adv = e.adversaires || [], dist = i => Math.hypot(num(adv[i].x, 1e6) - j.x, num(adv[i].z, 1e6) - j.z);
    const suivi = i => m.moteurs.some(v => v.id === i);
    // les 3 plus proches ; une voix deja prise garde 8 m d'avance pour ne pas changer sans arret
    const choisis = adv.map((_, i) => i).sort((a, b) => dist(a) - (suivi(a) ? 8 : 0) - dist(b) + (suivi(b) ? 8 : 0)).slice(0, 3);
    for (const v of m.moteurs) {
      if (v.id >= 0 && !choisis.includes(v.id)) { v.id = -1; v.libre = 0.15; } // se taire avant de changer de voiture
      if (v.id < 0) {
        vers(v.g.gain, 0, t, 0.03); if ((v.libre -= dt) > 0) continue;
        const i = choisis.find(k => !suivi(k)); if (i === undefined) continue; v.id = i; v.d = dist(i); v.rap = 0; v.v = num(adv[i].v); v.rapport = Math.min(5, Math.floor(Math.abs(v.v) / 14));
      }
      const a = adv[v.id], d = dist(v.id), vit = Math.abs(num(a.v)), rr = (d - v.d) / dt; v.d = d;
      if (Math.abs(rr) < 130) v.rap += (rr - v.rap) * Math.min(1, dt / 0.08); // vitesse d'eloignement ; un saut (touche R) est ignore
      let passe = false; if (vit > (v.rapport + 1) * 14 + 1 && v.rapport < 5) { v.rapport++; passe = true; } else if (vit < v.rapport * 14 - 2 && v.rapport > 0) v.rapport--;
      const acc = (vit - v.v) / dt; v.v = vit;
      const tours = borne((vit - v.rapport * 14) / 14, 0, 1.15), doppler = 343 / (343 + borne(v.rap * 2, -110, 110)); // effet double, plus lisible en jeu
      const f0 = (7 + tours * 27 + v.rapport * 2.6) * (0.9 + (v.id % 5) * 0.05) * doppler, loin = 1 / (1 + (d / 11) ** 1.5) * (1 - lisse(d, 110, 170)); // f0 : cycles par seconde, 7 = ralenti a 840 tr/min
      vers(v.src.playbackRate, f0 / F0V8, t, 0.035); vers(v.turbo.frequency, f0 * 29, t, 0.035); vers(v.turboG.gain, NIV.turbine * borne(vit / 30), t, 0.08);
      vers(v.f.frequency, (420 + tours * 1500 + vit * 14) / (1 + d / 60), t, 0.05);
      vers(v.g.gain, NIV.moteur * (0.45 + 0.55 * borne(vit / 25)) * loin, t, 0.05);
      // petarades d'echappement : au passage de rapport et quand le pilote leve le pied
      if ((v.pop -= dt) <= 0 && (passe || (acc < -5 && Math.random() < dt * 9))) {
        const n = 1 + Math.floor(Math.random() * 3); let q = t + 0.01; v.pop = 0.35;
        for (let i = 0; i < n; i++) { vers(v.popF.frequency, 600 + Math.random() * 1300, q, 0.001); coup(v.popG, q, NIV.petarade * (0.6 + Math.random() * 0.6) * loin, 0.014 + Math.random() * 0.02); q += 0.05 + Math.random() * 0.06; }
      }
      const cote = (-(a.x - j.x) * Math.cos(j.h) + (a.z - j.z) * Math.sin(j.h)) / Math.max(d, 6); // droite de la voiture = (-cos h, sin h)
      if (v.pan.pan) vers(v.pan.pan, borne(cote * 0.85, -0.85, 0.85), t, 0.05);
    }
  }
  function tambours(t, e) {
    if (e.etat === 'fini') { // sabar a l'arrivee, apres le jingle du jeu ; plus lourde et plus lente si on a perdu
      const gagne = num(e.position, 9) <= 3; if (s.etat !== 'fini') { s.nFrappe = 0; s.frappe = t + 0.75; } if (s.frappe < t) s.frappe = t + 0.02;
      while (s.frappe < t + 0.1) {
        const i = s.nFrappe++, p = i % 16, q = s.frappe, vol = NIV.tambour * (gagne ? 0.9 : 0.6) * (1 - lisse(i, 72, 104)); s.frappe += gagne ? 0.115 : 0.155; if (vol <= 0) continue;
        if ('X..X..X...X.X...'[p] === 'X') peau(m.grave, q, vol, 0.15);
        if ('1.11.11.1.11.111'[p] === '1') peau(m.main[p % 2], q, vol * (p % 4 ? 0.36 : 0.55), 0.055);
        if ((gagne ? '....x..x....x.xx' : '....x.......x...')[p] === 'x') coup(m.bagG, q, vol * 0.55, 0.02);
      }
    }
  }
  // chocs : pas d'evenement dans l'etat, on les lit dans les a-coups de vitesse (freins et nitro restent sous 40 m/s2)
  function chocs(t, dt, e, j, v) {
    s.tole += dt; const adv = e.adversaires || [], saut = Math.hypot(j.x - s.x, j.z - s.z) > v * dt + 4 || s.v === null, seuil = Math.max(1.5, 65 * dt);
    let force = saut ? 0 : Math.abs(v - s.v) > seuil ? Math.abs(v - s.v) : 0;
    adv.forEach((a, i) => { const av = num(a.v), dv = Math.abs(av - num(s.advV[i], av)); if (!saut && dv > seuil && Math.hypot(num(a.x, 1e6) - j.x, num(a.z, 1e6) - j.z) < 7) force = Math.max(force, dv); s.advV[i] = av; });
    s.v = v; s.x = j.x; s.z = j.z; if (!force || s.tole < 0.16) return; s.tole = 0;
    const k = borne(force / 14, 0.25, 1), q = t + 0.005, base = 0.8 + Math.random() * 0.5; for (const p of m.tole) vers(p.o.frequency, p.f * base * (0.97 + Math.random() * 0.06), q, 0.001);
    coup(m.toleB, q, NIV.tole * k, 0.06 + 0.1 * k); coup(m.toleH, q, NIV.tole * 0.8 * k, 0.03 + 0.05 * k);
  }
  function signal(t, dt, e) { // place gagnee : quinte qui monte ; perdue : tierce grave qui descend
    s.signalT += dt; const p = e.position; if (e.etat !== 'course' || !Number.isFinite(p)) { s.place = s.placeVue = Number.isFinite(p) ? p : null; return; }
    if (p !== s.placeVue) { s.placeVue = p; s.placeT = 0; } else s.placeT += dt;
    if (s.place === null) s.place = p;
    if (p === s.place || s.placeT < 0.25 || s.signalT < 0.9) return; // attend une place tenue, sinon un coude a coude sonnerait sans arret
    const mieux = p < s.place, [f1, f2] = mieux ? [587, 880] : [330, 262], q = t + 0.01; s.place = p; s.signalT = 0;
    vers(m.signalO.frequency, f1, q, 0.001); coup(m.signalG, q, NIV.signal, 0.045); vers(m.signalO.frequency, f2, q + 0.11, 0.001); coup(m.signalG, q + 0.11, NIV.signal, mieux ? 0.09 : 0.07);
  }

  function maj(dt, e) {
    if (fini || actx.state === 'closed') return;
    cumul += Math.max(0, num(dt)); const t = actx.currentTime;
    if (t === tPrec) return; // contexte suspendu (ou meme bloc audio) : ne rien empiler
    dt = borne(cumul, 0.001, 0.25); cumul = 0; tPrec = t;
    if (!e) { if (m && s.etat) { m.veille.gain.cancelScheduledValues(t); vers(m.veille.gain, 0, t, 0.06); annuler(t); for (const g of [m.bagG, m.signalG, m.grave.g, m.main[0].g, m.main[1].g, m.toleB, m.toleH, ...m.moteurs.map(v => v.popG)]) vers(g.gain, 0, t, 0.02); raz(); } return; }
    if (!m) m = monter(actx, sortie || actx.destination);
    if (e.etat === 'compte' && s.etat && s.etat !== 'compte') raz(); // nouvelle course sans repasser par null
    const J = e.joueur || {}, j = { x: num(J.x), z: num(J.z), h: num(J.h) }, v = Math.abs(num(e.vitesse)), change = e.etat !== s.etat;
    s.t = change ? 0 : s.t + dt; s.total += dt;
    // homme mort : si le jeu cesse d'appeler maj (onglet cache, pause), tout s'eteint seul au bout de 0,8 s
    m.veille.gain.cancelScheduledValues(t); vers(m.veille.gain, 1, t, 0.05); vers(m.veille.gain, 0, t + 0.8, 0.15);

    moteurs(t, dt, e, j); tambours(t, e); signal(t, dt, e); chocs(t, dt, e, j, v);
    const terre = Math.max(lisse(num(e.horsPiste), 0.3, 3), e.sable ? 0.6 : 0), glisse = lisse(num(e.derapage), 0.12, 0.8) * lisse(v, 2, 8), regime = borne(e.regime);
    vers(m.pneuG.gain, NIV.pneu * glisse * (1 - 0.75 * terre), t, glisse > 0 ? 0.04 : 0.07); // sur la terre, ca gratte mais ne crie pas
    const cri = 760 + 230 * glisse + v * 3; vers(m.pneuA.frequency, cri * 1.12, t, 0.06); vers(m.pneuB.frequency, cri * 1.75, t, 0.06); vers(m.pneuO.frequency, cri, t, 0.06);
    const u = s.total, rafale = borne(0.5 + 0.32 * Math.sin(u * 0.41) + 0.24 * Math.sin(u * 0.97 + 2) + 0.14 * Math.sin(u * 2.3 + 1)), souffle = lisse(v, 14, 62);
    vers(m.ventG.gain, NIV.vent * (0.03 + 0.05 * rafale + 0.85 * souffle), t, 0.12); vers(m.ventF.frequency, 240 + 160 * rafale + 700 * souffle, t, 0.12);
    // une vague toutes les 7 s : elle monte vite, puis se retire en crissant
    const c = (u % 7) / 7, vague = c < 0.22 ? lisse(c, 0, 0.22) : (1 - lisse(c, 0.22, 0.85)) ** 1.4, mer = borne(e.mer);
    vers(m.merG.gain, NIV.mer * mer * (0.3 + 0.7 * vague), t, 0.15); vers(m.merF.frequency, 420 + 1300 * vague, t, 0.15); vers(m.echoG.gain, e.tunnel ? NIV.echo : 0, t, 0.08);
    vers(m.sableG.gain, NIV.sable * (0.5 * souffle + 1.4 * terre * lisse(v, 2, 15)), t, 0.1);
    const roule = terre * lisse(v, 0.8, 14); vers(m.terreG.gain, NIV.terre * 1.5 * roule, t, 0.06); vers(m.gravG.gain, NIV.terre * 0.55 * roule, t, 0.05); vers(m.gravS.playbackRate, 0.55 + borne(v / 45) * 0.8, t, 0.1);
    vers(m.nitroG.gain, e.nitro ? NIV.nitro : 0, t, e.nitro ? 0.05 : 0.12); vers(m.nitroF.frequency, 1700 + 1900 * regime, t, 0.1);

    s.etat = e.etat;
  }
  function stop() {
    if (fini) return; fini = true; if (!m) return; const r = m; m = null;
    const lacher = () => { for (const n of r.noeuds) try { n.disconnect(); } catch (err) { } };
    if (actx.state === 'closed') return lacher();
    const t = actx.currentTime; r.veille.gain.cancelScheduledValues(t); r.veille.gain.setTargetAtTime(0, t, 0.02); // fondu court, puis arret et liberation
    r.sources[0].onended = lacher; for (const o of r.sources) o.stop(t + 0.25);
  }
  return { maj, stop };
}
