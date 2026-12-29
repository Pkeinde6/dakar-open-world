// Serveur du mode en ligne de Dakar Open World : relie les joueurs d'un meme salon. Aucune bibliotheque, aucune donnee gardee.
//   node en-ligne/serveur.mjs            puis ws://localhost:8787
// Un joueur dit bonjour avec son pseudo, puis envoie sa position dix fois par seconde ; le serveur la donne aux autres du salon.
import http from 'node:http'; import crypto from 'node:crypto';
const PLACES = 16, TOTAL = 300, TAILLE = 600, DEBIT = 25; // joueurs par salon, au total, octets par message, messages par seconde
const salons = new Map(), modeles = /^[a-z0-9_]{1,24}$/i, nombre = (v, m) => Number.isFinite(v) && Math.abs(v) <= m; let total = 0, suivant = 1;
export const propre = (t) => String(t ?? '').normalize('NFC').replace(/[^\p{L}\d _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);

function trame(texte) { const d = Buffer.from(texte), n = d.length, e = n < 126 ? Buffer.from([0x81, n]) : Buffer.from([0x81, 126, n >> 8, n & 255]); return Buffer.concat([e, d]); }
export function brancher(serveur) {
  serveur.on('upgrade', (req, s) => {
    const cle = req.headers['sec-websocket-key']; if (!cle || !/websocket/i.test(req.headers.upgrade || '') || total >= TOTAL) return s.end('HTTP/1.1 503 Service Unavailable\r\n\r\n');
    s.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${crypto.createHash('sha1').update(cle + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`);
    s.setNoDelay(true); total++; const j = { s, id: suivant++, salon: null, vu: Date.now(), jetons: DEBIT, t: Date.now(), etat: null }; let tampon = Buffer.alloc(0), fini = false;
    j.dire = (o) => { if (!fini && s.writable && s.writableLength < 65536) s.write(typeof o === 'string' ? trame(o) : Buffer.isBuffer(o) ? o : trame(JSON.stringify(o))); };
    j.partir = () => { if (fini) return; fini = true; total--; quitter(j); s.destroy(); };
    s.on('data', (d) => {
      tampon = tampon.length ? Buffer.concat([tampon, d]) : d; if (tampon.length > 8192) return j.partir();
      while (tampon.length >= 2) {
        const op = tampon[0] & 15, entier = tampon[0] & 128, masque = tampon[1] & 128; let n = tampon[1] & 127, o = 2; if (!masque || !entier) return j.partir(); if (n === 127) return j.partir(); if (n === 126) { if (tampon.length < 4) return; n = tampon.readUInt16BE(2); o = 4; }
        if (n > TAILLE) return j.partir(); if (tampon.length < o + 4 + n) return; const m = tampon.subarray(o, o + 4), c = Buffer.from(tampon.subarray(o + 4, o + 4 + n)); for (let i = 0; i < n; i++) c[i] ^= m[i & 3]; tampon = tampon.subarray(o + 4 + n);
        if (op === 8) return j.partir(); if (op === 9) { s.write(Buffer.concat([Buffer.from([0x8A, n]), c])); continue; } if (op !== 1) continue;
        const t = Date.now(); j.jetons = Math.min(DEBIT, j.jetons + (t - j.t) / 1000 * DEBIT); j.t = j.vu = t; if (--j.jetons < 0) continue; let q; try { q = JSON.parse(c); } catch { return j.partir(); } if (!q || typeof q !== 'object') return j.partir(); traiter(j, q);
      }
    });
    s.on('close', j.partir); s.on('error', j.partir); s.on('end', j.partir);
  });
}
function quitter(j) { const S = j.salon; if (!S) return; j.salon = null; S.joueurs.delete(j); for (const a of S.joueurs) a.dire({ t: 'part', id: j.id }); if (!S.joueurs.size) salons.delete(S.cle); }
const carte = (j) => ({ id: j.id, nom: j.nom, v: j.v, c: j.c, e: j.etat });
function traiter(j, q) {
  if (q.t === 'salut') { if (j.salon) return; let nom = propre(q.nom); if (nom.length < 2) return j.dire({ t: 'refus', r: 'pseudo' }); const code = String(q.salon ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    let S = null; if (code) { S = salons.get('#' + code); if (S && S.joueurs.size >= PLACES) return j.dire({ t: 'refus', r: 'plein' }); if (!S) S = { cle: '#' + code, joueurs: new Set() }; } else { for (let i = 1; !S; i++) { const o = salons.get('dakar' + i); if (!o) S = { cle: 'dakar' + i, joueurs: new Set() }; else if (o.joueurs.size < PLACES) S = o; } } salons.set(S.cle, S);
    const pris = new Set([...S.joueurs].map((a) => a.nom.toLowerCase())); if (pris.has(nom.toLowerCase())) { let i = 2; while (pris.has(`${nom.slice(0, 11)} ${i}`.toLowerCase())) i++; nom = `${nom.slice(0, 11)} ${i}`; }
    j.nom = nom; voiture(j, q); j.salon = S; j.dire({ t: 'bienvenue', id: j.id, nom, salon: code, autres: [...S.joueurs].map(carte) }); S.joueurs.add(j); const m = JSON.stringify({ t: 'arrive', ...carte(j) }); for (const a of S.joueurs) if (a !== j) a.dire(m); return; }
  if (!j.salon) return;
  if (q.t === 'e') { const e = q.e; if (!Array.isArray(e) || e.length !== 6 || !nombre(e[0], 3e5) || !nombre(e[1], 500) || !nombre(e[2], 3e5) || !nombre(e[3], 1e4) || !nombre(e[4], 200) || !nombre(e[5], 7)) return; j.etat = e; j.neuf = true; }
  else if (q.t === 'voiture') { voiture(j, q); autres(j, { t: 'voiture', id: j.id, v: j.v, c: j.c }); }
  else if (q.t === 'mot' && Number.isInteger(q.n) && q.n >= 0 && q.n < 8) { const t = Date.now(); if (t - (j.mot || 0) < 1500) return; j.mot = t; autres(j, { t: 'mot', id: j.id, n: q.n }); }
}
function voiture(j, q) { j.v = modeles.test(q.v) ? q.v : 'ferrari'; j.c = Number.isInteger(q.c) && q.c >= 0 && q.c <= 0xffffff ? q.c : null; }
function autres(j, o) { const m = JSON.stringify(o); for (const a of j.salon.joueurs) if (a !== j) a.dire(m); }
// dix fois par seconde, les positions qui ont change, en un seul message par salon
setInterval(() => { for (const S of salons.values()) { const L = []; for (const j of S.joueurs) if (j.neuf) { j.neuf = false; L.push([j.id, ...j.etat]); } if (!L.length) continue; const m = trame(JSON.stringify({ t: 'p', l: L })); for (const j of S.joueurs) if (S.joueurs.size > 1) j.dire(m); } }, 100).unref();
setInterval(() => { const t = Date.now(); for (const S of salons.values()) for (const j of [...S.joueurs]) if (t - j.vu > 45000) j.partir(); }, 5000).unref();
export const compte = () => [...salons.values()].reduce((n, S) => n + S.joueurs.size, 0);

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').slice(-2).join('/'))) {
  const h = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); r.end(JSON.stringify({ jeu: 'Dakar Open World', joueurs: compte() })); });
  brancher(h); h.listen(+process.env.PORT || 8787, () => console.log('mode en ligne pret'));
}
