// Couleur de la nitro selon la peinture de la voiture : jaune -> jaune, orange -> orange, bleu -> cyan, vert -> emeraude, noir -> violet [jet, bords] en hexadecimal
const ORIGINE = { ferrari: 0xc8141c, g_koenig: 0xff6a1a, g_centenario: 0xffb400, g_svj: 0x7a2cf0, g_goblin: 0x2ec83a, g_r8: 0xff6a10, g_corvette: 0xd01a14, g_mustang: 0x123fa8, etron: 0x2a2f36, s_g: 0x101214, k004: 0xb3121a, k025: 0xa9bccb, k040: 0x14161a, k039: 0x0b3fa8, k011: 0x0b7a4b, k049: 0x2f8fd0, k050: 0x4a1d8a, k038: 0xe9e8e4, k002_02: 0xd89a12, k051: 0xa8481c, k006: 0xb08a4e, audis4: 0xc9a227, peugeot405: 0xb9bdc0, civic: 0xc01a1a, mercedes: 0x16181b, corolla: 0x8a9298, carrapide: 0xffc21a, carrapide_mini: 0xffc21a, carrapide2: 0x1450b4, taxisn: 0xffc21a, police: 0x14306e,
  r_proto: 0xf2f1ec, r_proto2: 0xf0420a, r_pick: 0xc8141e, r_pick2: 0x067a3e, r_camion: 0xf5b400, r_camion2: 0x0a3f86, r_fauve: 0x7a1a10, r_rat: 0xc98a30, r_belier: 0x0a3f86, b_buggy: 0x2f7d7a, b_405: 0x8a4a2a, b_mercedes: 0x5b5a52, b_taxi: 0xffc21a, ndiaga: 0xf2f1ec, b_ndiaga: 0xf2f1ec, clando: 0x8a9298 };
const FIXES = { carrapide: 'car', carrapide_mini: 'car', b_carrapide: 'car', carrapide2: 'car' }; // jaune au coeur, bleu aux bords : ses deux couleurs
const T = { jaune: [0xffc814, 0xff8a0a], car: [0xffc814, 0x2f8bff], emeraude: [0x14f07a, 0xf2ff3a], rouge: [0xff2414, 0xff9a1c], turquoise: [0x12e6cf, 0x8dfff0], orange: [0xff6a0a, 0xffd21a], citron: [0xe2ff1a, 0x4be84a], vert: [0x16f05c, 0xa6ff9a], magenta: [0xff2fb0, 0x8a3bff], bleu: [0x1f7bff, 0x8fdcff], violet: [0x9a35ff, 0xff4fd0], cyan: [0x18d2ff, 0x2b5bff] };
export function nitroDe(id = '', peinture = null) {
  if (peinture == null && FIXES[id]) return T[FIXES[id]];
  const c = peinture ?? ORIGINE[id.replace(/^x(?=\d)/, 'k')] ?? 0x7d868c, r = (c >> 16 & 255) / 255, v = (c >> 8 & 255) / 255, b = (c & 255) / 255, M = Math.max(r, v, b), m = Math.min(r, v, b), d = M - m;
  if (d < 0.16 * Math.max(M, 0.3)) return M > 0.8 ? T.bleu : M < 0.32 ? T.violet : T.cyan;
  let h = 60 * (M === r ? (v - b) / d : M === v ? 2 + (b - r) / d : 4 + (r - v) / d); if (h < 0) h += 360;
  return h < 15 || h > 335 ? T.rouge : h < 38 ? T.orange : h < 70 ? T.jaune : h < 172 ? T.emeraude : h < 262 ? T.cyan : T.magenta; // meme famille que la carrosserie, bords plus vifs
}
