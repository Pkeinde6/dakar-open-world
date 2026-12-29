// Moteur et nitro du joueur, synthetises (aucun fichier). Chaque explosion de cylindre est dessinee dans un tampon, a trois
// regimes ; en jeu on fond l'un dans l'autre et on change la vitesse de lecture. L'ordre d'allumage donne le timbre.
//   const m = creerMoteur(actx, sortie); m.type('ferrari') ; m.maj(dt, { v, vmax, gaz, nitro, course, tunnel }) ; m.regime, m.rapport
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lisse = (v, a, b) => { const t = borne((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// feu : instants d'allumage sur un cycle (2 tours) ; banc : force de chaque explosion ; res : resonances de l'echappement (Hz, force, amortissement s)
const reg = (n) => Array.from({ length: n }, (_, i) => i / n);
const TYPES = {
  // V8 a vilebrequin en croix : 8 explosions par cycle, mais un cote tape plus fort que l'autre, d'ou le galop au ralenti
  v8: { feu: reg(8), banc: [1.05, .42, .95, 1.1, .38, .92, .45, .5], res: [[72, 1, .024], [165, 1, .014], [430, .95, .0075], [880, .62, .0042], [1700, .22, .002]], tours: [650, 6000], sature: 2.7, grave: .9, rapports: 6, claque: .24 },
  // moteur electrique : aucune explosion, une note grave et tendue qui monte d'un trait, sans changement de rapport
  elec: { feu: reg(20), banc: reg(20).map(() => 1), res: [[95, .5, .03], [240, 1, .022], [520, .9, .016], [980, .55, .01], [1500, .25, .006]], tours: [700, 5200], sature: 1.3, grave: .7, rapports: 1, elec: 1 },
  // six en ligne : 6 explosions regulieres, rond en bas, metallique en haut
  i6: { feu: reg(6), banc: [1, .97, .99, .96, 1, .98], res: [[118, .85, .019], [285, 1, .011], [640, .75, .006], [1350, .5, .0034], [2300, .24, .0018]], tours: [820, 7400], sature: 2.0, grave: .55, rapports: 6, turbo: 1 },
  sport: { feu: reg(8), banc: [1, .93, .98, .9, 1, .95, .92, .97], res: [[125, .75, .016], [310, 1, .009], [720, .75, .005], [1650, .42, .0026], [3100, .2, .0014]], tours: [950, 8600], sature: 2.1, grave: .5, rapports: 7 },
  gt: { feu: reg(10), banc: [1, .8, .96, .84, .92, 1, .82, .95, .86, .9], res: [[105, .8, .018], [260, 1, .01], [610, .7, .006], [1400, .4, .003], [2700, .2, .0016]], tours: [900, 8200], sature: 2.3, grave: .6, rapports: 7 },
  rallye: { feu: [0, .115, .25, .39, .5, .615, .75, .89], banc: [1, .55, .92, 1.08, .5, .9, .62, .6], res: [[78, 1, .024], [190, 1, .013], [430, .6, .007], [1050, .34, .0035], [2300, .16, .0018]], tours: [850, 6800], sature: 2.8, grave: .9, rapports: 6 },
  berline: { feu: reg(4), banc: [1, .86, .95, .9], res: [[115, .9, .019], [240, .8, .012], [520, .4, .006], [1250, .16, .003]], tours: [850, 6300], sature: 1.5, grave: .55, rapports: 5 },
  diesel: { feu: reg(4), banc: [1, .82, .97, .78], res: [[62, 1, .03], [140, .9, .017], [420, .45, .005], [1900, .3, .0016]], tours: [680, 3600], sature: 1.7, grave: .9, rapports: 5, claque: .5 },
};
const typeDe = (id = '') => /etron|tesla|elec/i.test(id) ? 'elec' : /ferrari|^g_|lambo|mclaren|bolide|sport/i.test(id) ? 'sport' : /^r_|rapide|ndiaga|buggy|camion|truck|pick/i.test(id) ? 'v8' : /bus|tata/i.test(id) ? 'diesel' : 'i6'; // supercars aigues, grosses equipees en V8, le reste en six en ligne

function boucleMoteur(actx, T, tpm) {
  const sr = 32000, C = sr * 120 / tpm, cycles = Math.max(8, Math.round(1.6 * sr / C)), n = Math.round(C * cycles), b = actx.createBuffer(1, n, sr), d = b.getChannelData(0), forme = Math.sqrt(tpm / 4200);
  for (let c = 0; c < cycles; c++) T.feu.forEach((f, k) => {
    const i0 = Math.round((c + f + (Math.random() - .5) * .004) * C), a = T.banc[k] * (.92 + Math.random() * .16);
    for (const [hz, g, am] of T.res) { const w = 6.28318 * hz / sr, L = Math.ceil(am * sr * 5), ph = hz * .013; for (let i = 0; i < L; i++) d[(i0 + i) % n] += a * g * Math.min(1, i / 5) * Math.exp(-i / (am * sr)) * Math.sin(i * w + ph); }
    const S = Math.ceil(sr * .006); for (let i = 0; i < S; i++) d[(i0 + i) % n] += a * (T.claque || .16) * Math.exp(-i / (S * .22)) * (Math.random() * 2 - 1) * forme; // souffle de l'explosion
  });
  let m = 0; for (let i = 0; i < n; i++) m += d[i] / n; let e = 0; for (let i = 0; i < n; i++) { d[i] = Math.tanh((d[i] - m) * T.sature * .55); e += d[i] * d[i]; }
  const k = .26 / Math.sqrt(e / n); for (let i = 0; i < n; i++) d[i] *= k; return b;
}

// ---- vraies boucles de moteur (sons/, licences dans sons/LICENCES.txt) : trois couches grave, moyenne, haute, fondues selon le regime.
// f : note dominante de la boucle (Hz)
const REELS = [['moteur0', 43], ['moteur2', 64], ['moteur5', 76]], note = (tpm, T) => Math.max(36, tpm / 120 * T.feu.length / 3); // les enregistrements suivent la synthese : un tiers du rythme des explosions
const equipee = (id = '') => /^[rb]_|rapide|ndiaga|taxi/i.test(id); // voitures equipees : plus grave, plus plein
const lireSon = (actx, n) => fetch(`sons/${n}.wav`).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(b => actx.decodeAudioData(b));
const NIT = 1.2; // niveau du grondement de nitro
export function creerMoteur(actx, sortie, { reel = false } = {}) {
  const G = (v) => { const g = actx.createGain(); g.gain.value = v; return g; }, F = (t, f, q = .7, gdb) => { const b = actx.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; if (gdb !== undefined) b.gain.value = gdb; return b; };
  const lier = (...l) => { for (let i = 1; i < l.length; i++) l[i - 1].connect(l[i]); return l[l.length - 1]; }, vers = (p, v, c = .03) => p.setTargetAtTime(v, actx.currentTime, c);
  const comp = actx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .16;
  const general = G(.52), bus = G(1); const fin = G(1), plafond = actx.createWaveShaper(); { const c = new Float32Array(4097); for (let i = 0; i < 4097; i++) c[i] = .92 * Math.tanh((i / 2048 - 1) * 4 / .92); plafond.curve = c; } // plafond doux a 0,92 : jamais de saturation dure
  const demi = G(.25); lier(bus, comp, general, fin, demi, plafond, sortie); const nbus = G(1); nbus.connect(fin); // la nitro passe a cote du compresseur : elle ressort au-dessus du moteur
  const bl = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate); { const d = bl.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const bruit = (vit = 1) => { const s = actx.createBufferSource(); s.buffer = bl; s.loop = true; s.playbackRate.value = vit; s.start(0, Math.random() * 2); return s; };
  // moteur : 3 boucles -> filtre de charge -> caisse -> volume ; admission et turbine a part
  const charge = F('lowpass', 900, .8), corps = F('peaking', 170, .9, 4), mord = F('peaking', 2400, .8, 0), vol = G(0), sat = actx.createWaveShaper(), pousse = G(1), duc = G(1), hp = F('peaking', 320, .8, 0); { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; c[i] = Math.tanh(1.9 * x) / Math.tanh(1.9); } sat.curve = c; } lier(charge, pousse, sat, corps, hp, mord, vol, duc, bus); // saturation douce, puis corps entre 150 et 600 Hz : il s'entend sur un telephone
  let equipe = false, sub = null; const medium = F('highpass', 330, .7), presence = F('peaking', 950, .7, 7), mG = G(1.5); lier(medium, presence, mG, sat); // synthese filtree : le medium qui s'entend sur un telephone
  const admF = F('bandpass', 500, 1.4), admG = G(0); lier(bruit(.9), admF, admG, bus);
  const siff = actx.createOscillator(), siffG = G(0); siff.type = 'triangle'; siff.start(); lier(siff, siffG, bus);
  // nitro : reacteur = grondement + souffle + brulure, qui battent ensemble
  const nG = G(0), batt = G(1), lfo = actx.createOscillator(), lfoG = G(.16); lfo.frequency.value = 31; lfo.start(); lier(lfo, lfoG, batt.gain);
  const nA = F('lowpass', 190, 1), nAg = G(1.9), nB = F('bandpass', 420, .7), nBg = G(1.1), nC = F('bandpass', 1300, .6), nCg = G(.26), src = bruit(1), src2 = bruit(.62);
  lier(src2, nA, nAg, batt); lier(src, nB, nBg, batt); lier(src, nC, nCg, batt); lier(batt, nG, nbus);
  let couches = [], T = TYPES.sport, nom = '', cache = {}, regime = 0, rapport = 1, coupe = 0, gazL = 0, nit = 0, nav = false, tNit = 0, pop = 0, v0 = 0, v0gaz = 0;
  const souffle = (dur, type, f0, f1, q, g, att = .004, ou = bus, dans = 0) => { const s = actx.createBufferSource(), f = F(type, f0, q), a = G(0), t = actx.currentTime + dans; s.buffer = bl; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + att); a.gain.exponentialRampToValueAtTime(.0008, t + dur); lier(s, f, a, ou); s.start(t, Math.random()); s.stop(t + dur + .02); };
  const coup = (f0, f1, dur, g, ou = bus) => { const o = actx.createOscillator(), a = G(0), t = actx.currentTime; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .7); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0008, t + dur); lier(o, a, ou); o.start(t); o.stop(t + dur + .02); };
  const turbo = () => { for (let i = 0; i < 6; i++) souffle(.042, 'bandpass', 2100 - i * 190, 1100 - i * 90, 1.6, .34 - i * .045, .004, nbus, .02 + i * .052 + i * i * .003); }; // lacher des gaz : la turbine bat contre le papillon
  const petarade = (g = 1) => { if (T.elec) return; souffle(.09, 'bandpass', 900, 260, .9, .55 * g, .001); coup(140, 55, .1, .4 * g); };
  let sonsReels = null, demande = '', pneus = null, pneuL = 0;
  if (reel) Promise.all([...REELS.map(([n]) => lireSon(actx, n)), lireSon(actx, 'pneus')]).then(l => { const p = l.pop(); sonsReels = l; const s = actx.createBufferSource(), g = G(0); s.buffer = p; s.loop = true; s.start(); lier(s, F('lowpass', 5200, .6), g, bus); pneus = { s, g }; nom = ''; type(demande); }).catch(e => console.warn('sons du moteur : retour a la synthese', e.message)); // tant qu'ils ne sont pas la, la synthese joue
  function type(id) {
    demande = id; const t = typeDe(id), eq = equipee(id); if (t === nom && eq === equipe) return; equipe = eq; nom = t; T = TYPES[t]; const [a, b] = T.tours;
    const syn = cache[t] ||= [a + (b - a) * .14, a + (b - a) * .45, a + (b - a) * .85].map(r => ({ r, b: boucleMoteur(actx, T, r) })), l = sonsReels && !T.elec ? [...sonsReels.map((b, i) => ({ r: 0, f: REELS[i][1], b })), ...syn] : syn;
    for (const c of couches) { vers(c.g.gain, 0, .05); c.s.stop(actx.currentTime + .4); }
    couches = l.map(({ r, b, f }) => { const s = actx.createBufferSource(), g = G(0); s.buffer = b; s.loop = true; s.start(); lier(s, g, sonsReels && !f ? medium : charge); return { s, g, r, f }; });
    if (sub) { vers(sub.g.gain, 0, .05); sub.s.stop(actx.currentTime + .4); sub = null; } if (sonsReels && equipe) { const s = actx.createBufferSource(), g = G(0); s.buffer = sonsReels[0]; s.loop = true; s.start(); lier(s, F('lowpass', 420, .8), g, pousse); sub = { s, g }; }
    pousse.gain.value = equipe ? 1.5 : 1; hp.gain.value = equipe ? 6 : 2; corps.gain.value = 3 + 5 * T.grave; corps.frequency.value = T.grave > .7 ? 95 : 170; rapport = 1;
  }
  const seuil = (k) => ((k / T.rapports) ** .82); // vitesse (part de vmax) ou l'on quitte le rapport k
  function maj(dt, e) {
    if (!couches.length) type(e.id || ''); const v = Math.abs(e.v || 0), x = v / Math.max(20, e.vmax || 60), gaz = e.gaz ? 1 : 0;
    // boite : on monte au rupteur, on redescend plus bas (pas de va-et-vient)
    coupe = Math.max(0, coupe - dt);
    if (coupe <= 0) { if (rapport < T.rapports && x > seuil(rapport) * .985 && gaz) { rapport++; coupe = .11; if (gazL > .5) petarade(.55); } else if (rapport > 1 && x < seuil(rapport - 1) * .8) { rapport--; coupe = .13; } }
    const haut = seuil(rapport), but = v < 1.2 ? (e.ligne && gaz ? .62 + .1 * Math.sin(actx.currentTime * 9) : gaz * .16) : borne(.2 + .8 * x / haut, .05, 1.04) - (coupe > 0 ? .16 : 0) + (e.glisse || 0) * .06;
    regime += (but - regime) * (1 - Math.exp(-(coupe > 0 ? 22 : v < 1.2 ? 7 : 14) * dt)); gazL += (gaz - gazL) * (1 - Math.exp(-(gaz ? 16 : 9) * dt));
    const tpm = (T.tours[0] + (T.tours[1] - T.tours[0]) * regime) * (1 + nit * .035), k = borne(regime);
    const p = [1 - lisse(k, .2, .42), lisse(k, .2, .42) * (1 - lisse(k, .58, .82)), lisse(k, .58, .82)];
    couches.forEach((c, i) => { c.s.playbackRate.setTargetAtTime(c.f ? note(tpm, T) / c.f : tpm / c.r, actx.currentTime, .012); vers(c.g.gain, Math.sqrt(p[i % 3]) * (c.f || !sonsReels ? 1 : .35 + .65 * gazL), .03); });
    if (sub) { vers(sub.g.gain, .45 + .35 * gazL, .05); sub.s.playbackRate.setTargetAtTime(note(tpm, T) / 2 / 43, actx.currentTime, .02); } vers(duc.gain, 1 + .12 * nit, .06); vers(mG.gain, (nom === 'v8' ? 2.5 : nom === 'elec' ? 0.85 : nom === 'sport' ? 1.1 : 1.2) * (1 + .3 * nit), .05);
    if (pneus) { pneuL += (borne((e.pneus || 0)) - pneuL) * (1 - Math.exp(-10 * dt)); vers(pneus.g.gain, e.muet ? 0 : pneuL * .2, .04); pneus.s.playbackRate.setTargetAtTime(.88 + .16 * borne(v / 45), actx.currentTime, .08); }
    vers(charge.frequency, 380 + 900 * k + gazL * (1400 + 6200 * k * k) + nit * 1500, .04); vers(mord.gain, -4 + 9 * gazL * k, .05);
    vers(vol.gain, (.16 + .2 * k + gazL * (.16 + .3 * k)) * (coupe > 0 ? .45 : 1) * (e.muet ? 0 : 1) * (sonsReels ? .8 : 1), .025);
    vers(admF.frequency, 260 + 1500 * k, .04); vers(admG.gain, e.muet || T.elec ? 0 : gazL * (.02 + .13 * k * k), .04);
    vers(siff.frequency, 2200 + 6400 * k, .06); vers(siffG.gain, e.muet || sonsReels ? 0 : gazL * k * k * .006, .08);
    // lever de pied a haut regime : le melange brule dans la ligne
    if (!gaz && v0gaz && k > .4 && !e.muet && T.turbo) turbo(); v0gaz = gaz;
    if (!gaz && gazL > .06 && k > .45) { pop -= dt; if (pop <= 0) { petarade((.35 + Math.random() * .5) * k * (sonsReels ? .45 : 1)); pop = .05 + Math.random() * .13; } } else pop = .04;
    // nitro
    const on = !!e.nitro && !e.muet; tNit += dt;
    // depart en trois temps : claque seche, montee, puis grondement tenu
    if (on && !nav) { tNit = 0; coup(150, 38, .5, .95, nbus); souffle(.2, 'bandpass', 1300, 700, .45, 6.5, .001, nbus); souffle(.34, 'lowpass', 2100, 260, .7, 1.1, .002, nbus); souffle(.85, 'bandpass', 380, 1350, 1, 1.5, .3, nbus, .06); }
    if (!on && nav) { souffle(.5, 'lowpass', 1300, 200, .7, .8, .01, nbus); for (let i = 0; i < 5; i++) souffle(.045, 'bandpass', 1500 - i * 150, 800, 2, .3 - i * .04, .002, nbus, .06 + i * .055); }
    nav = on; nit += ((on ? 1 : 0) - nit) * (1 - Math.exp(-(on ? 9 : 7) * dt)); const mont = borne(tNit / 1.4);
    vers(nG.gain, NIT * nit * (.8 + .2 * mont), .03); vers(nB.frequency, 480 + 260 * mont + 80 * k, .08); vers(nC.frequency, 950 + 350 * mont, .1); lfo.frequency.value = 27 + 11 * mont;
    v0 = v; return regime;
  }
  // choc de carrosserie : coup sourd, tole qui se froisse, puis debris. Meme sortie que la nitro, sinon le moteur le couvre
  function choc(force) { const f = Math.min(1, Math.max(0, (force - 4) / 16)), g = .35 + .65 * f; coup(120 + 30 * f, 34, .22 + .2 * f, 1.05 * g, nbus); souffle(.09 + .08 * f, 'bandpass', 1500, 620, .5, 5.5 * g, .001, nbus); souffle(.2 + .22 * f, 'lowpass', 3400, 320, .7, 1.1 * g, .002, nbus);
    for (let i = 0; i < 2 + 5 * f; i++) souffle(.03 + Math.random() * .04, 'bandpass', 2300 + Math.random() * 2600, 1700, 5, (.5 + Math.random() * .6) * g, .001, nbus, .07 + i * (.035 + Math.random() * .04)); }
  return { type, maj, choc, get regime() { return borne(regime); }, get rapport() { return rapport; }, get reel() { return !!sonsReels; }, sortie: bus };
}
