// Mode en ligne : les autres joueurs du salon roulent dans la meme ville, avec leur pseudo au-dessus de leur voiture.
//   const enLigne = creerEnLigne({ THREE, scene, camera, joueur, creerVoiture, oublier, rouler, dire });
//   await enLigne.entrer('', { voiture, teinte });   '' : salon public ; renvoie un message si ca n'a pas marche
//   enLigne.maj(dt);                                 a chaque image
// Seules les positions voyagent (dix fois par seconde) ; entre deux, la voiture est placee 150 ms en arriere, sur le trajet recu : elle glisse sans a-coups.
export const SERVEUR = ''; // adresse wss:// du serveur, une fois qu'il est heberge
export const MOTS = ['Salam !', 'Suis-moi', 'On fait la course ?', 'Attends-moi', 'Bien joué', 'Désolé', 'Merci', 'À plus'];
export function creerEnLigne({ THREE, scene, camera, joueur, creerVoiture, oublier, rouler, dire, versSol }) {
  const L = new Map(), RETARD = 150; let ws = null, moi = 0, salon = null, tE = 0, voulu = null, essais = 0, minuteur = 0, dernier = '', envoi = 0;
  const u = new URLSearchParams(location.search).get('serveur'), adresse = () => u && /^wss?:\/\//.test(u) ? u : location.port ? `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/en-ligne` : SERVEUR;
  const etiquette = (nom) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 20; s.ecrire = (a, b) => { const g = c.getContext('2d'); g.clearRect(0, 0, 512, 128); g.textAlign = 'center'; g.lineJoin = 'round'; for (const [x, y, f, k] of [[a, 104, '800 46px Archivo,sans-serif', '#fff'], [b, 48, '800 40px Archivo,sans-serif', '#FF8A66']]) if (x) { g.font = f; g.lineWidth = 9; g.strokeStyle = 'rgba(12,12,14,.85)'; g.strokeText(x, 256, y, 500); g.fillStyle = k; g.fillText(x, 256, y, 500); } t.needsUpdate = true; }; s.ecrire(nom); return s; };
  function habiller(a) { if (a.mesh) oublier(a.mesh); a.mesh = creerVoiture(a.v, a.c); a.cfg = a.mesh.userData.cfg; a.mesh.visible = false; a.haut = (a.mesh.userData.size?.y || 1.5) + 1; }
  function arriver(q) { if (L.has(q.id)) return; const a = { id: q.id, nom: q.nom, v: q.v, c: q.c, h: [], x: 0, y: 0, z: 0, cap: 0, vx: 0, vz: 0, vit: 0, mot: 0, etiq: etiquette(q.nom) }; habiller(a); scene.add(a.etiq); a.etiq.visible = false; L.set(q.id, a); if (q.e) noter(a, q.e); }
  function partir(id) { const a = L.get(id); if (!a) return; oublier(a.mesh); scene.remove(a.etiq); a.etiq.material.map.dispose(); a.etiq.material.dispose(); L.delete(id); }
  function noter(a, e) { a.h.push([performance.now(), ...e]); if (a.h.length > 12) a.h.shift(); }
  function recevoir(q) {
    if (q.t === 'p') { for (const [id, ...e] of q.l) { const a = L.get(id); if (a) noter(a, e); } } else if (q.t === 'arrive') { arriver(q); dire(`${q.nom} arrive`); } else if (q.t === 'part') { const a = L.get(q.id); if (a) dire(`${a.nom} s’en va`); partir(q.id); }
    else if (q.t === 'voiture') { const a = L.get(q.id); if (a) { a.v = q.v; a.c = q.c; habiller(a); } } else if (q.t === 'mot') { const a = L.get(q.id); if (a && MOTS[q.n]) { a.etiq.ecrire(a.nom, MOTS[q.n]); a.mot = 5; } }
  }
  function entrer(code, o) { // une seule tentative ; les reprises apres une coupure se font toutes seules
    quitter(); const A = adresse(); if (!A) return Promise.resolve('Le serveur en ligne n’est pas encore ouvert.'); voulu = { code, ...o }; return new Promise((fin) => {
      let rendu = false; const rendre = (x) => { if (rendu) return; rendu = true; clearTimeout(garde); fin(x); }, garde = setTimeout(() => { rendre('Le serveur met trop de temps à répondre. Réessaie dans une minute.'); quitter(); }, 60000); let w; try { w = new WebSocket(A); } catch { voulu = null; return rendre('Adresse du serveur invalide.'); } ws = w;
      w.onopen = () => w.send(JSON.stringify({ t: 'salut', nom: o.pseudo, salon: code, v: o.voiture, c: o.teinte ?? null }));
      w.onmessage = (m) => { let q; try { q = JSON.parse(m.data); } catch { return; } if (q.t === 'refus') { voulu = null; w.close(); return rendre(q.r === 'plein' ? 'Ce salon est plein (16 joueurs).' : 'Ce pseudo ne convient pas.'); } if (q.t === 'bienvenue') { moi = q.id; salon = { code: q.salon, nom: q.nom }; dernier = ''; essais = 0; for (const a of q.autres) arriver(a); document.body.classList.add('en-ligne'); return rendre(null); } if (salon) recevoir(q); };
      w.onclose = () => { if (ws !== w) return; ws = null; const la = !!salon; vider(); if (!rendu) { voulu = null; return rendre('Serveur injoignable. Vérifie ta connexion.'); } if (la && voulu) reprendre(); };
    });
  }
  function reprendre() { if (++essais > 6) { voulu = null; dire('Connexion perdue'); return; } dire('Connexion perdue, on réessaie'); clearTimeout(minuteur); const v = voulu; minuteur = setTimeout(async () => { if (voulu !== v) return; const n = essais, e = await entrer(v.code, v); if (e) { essais = n; voulu = v; reprendre(); } else dire('De retour en ligne'); }, 1500 * essais); }
  function vider() { for (const id of [...L.keys()]) partir(id); salon = null; moi = 0; document.body.classList.remove('en-ligne'); }
  function quitter() { clearTimeout(minuteur); voulu = null; const w = ws; ws = null; if (w) { w.onclose = null; try { w.close(); } catch { } } vider(); }
  const ecart = (a, b) => { let d = (b - a) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
  function envoyer() { if (!salon || !ws || ws.readyState !== 1) return; const p = joueur(), r = (v, n) => Math.round(v * n) / n, e = [r(p.x, 100), r(p.y || 0, 100), r(p.z, 100), r(p.h % (Math.PI * 2), 1000), r(p.v, 10), r(p.d || 0, 100)], t = JSON.stringify(e); if (t === dernier && performance.now() - envoi < 10000) return; dernier = t; envoi = performance.now(); ws.send(`{"t":"e","e":${t}}`); }
  function maj(dt) {
    if (!salon) return; if ((tE -= dt) < 0) { tE = 0.1; envoyer(); } const t = performance.now() - RETARD, C = camera.position;
    for (const a of L.values()) {
      const h = a.h; if (!h.length) continue; let i = h.length - 1; while (i > 0 && h[i][0] > t) i--; const p = h[i], q = h[i + 1]; let x, y, z, c, v, d;
      if (q && p[0] <= t) { const k = (t - p[0]) / Math.max(1, q[0] - p[0]); x = p[1] + (q[1] - p[1]) * k; y = p[2] + (q[2] - p[2]) * k; z = p[3] + (q[3] - p[3]) * k; c = p[4] + ecart(p[4], q[4]) * k; v = p[5] + (q[5] - p[5]) * k; d = q[6]; if (Math.hypot(q[1] - p[1], q[3] - p[3]) > 60) { x = q[1]; y = q[2]; z = q[3]; c = q[4]; } }
      else { const s = Math.min(0.35, Math.max(0, (t - p[0]) / 1000)); [, x, y, z, c, v, d] = p; x += Math.sin(c) * v * s; z += Math.cos(c) * v * s; } // paquet en retard : on prolonge un instant
      a.vit = v; a.vx = Math.sin(c) * v; a.vz = Math.cos(c) * v; a.x = x; a.y = y; a.z = z; a.cap = c; const D = Math.hypot(x - C.x, z - C.z), pres = D < 700; a.mesh.visible = pres; a.etiq.visible = D < 260; if (!pres) continue;
      a.mesh.position.set(x, versSol(x, z, y), z); a.mesh.rotation.y = c; rouler(a.mesh, dt, v, d * 0.5, D); if (a.mot > 0 && (a.mot -= dt) <= 0) a.etiq.ecrire(a.nom);
      if (a.etiq.visible) { const e = Math.max(2.6, D * 0.17); a.etiq.scale.set(e, e / 4, 1); a.etiq.position.set(x, a.mesh.position.y + a.haut + e * 0.06, z); }
    }
  }
  setInterval(() => { if (salon && ws?.readyState === 1 && performance.now() - envoi > 15000) { dernier = ''; envoyer(); } }, 5000); // en pause aussi, on reste dans le salon
  return { entrer, quitter, maj, get salon() { return salon; }, get autres() { return L; }, mot(n) { if (salon && ws?.readyState === 1) ws.send(JSON.stringify({ t: 'mot', n })); }, voiture(v, c) { if (voulu) { voulu.voiture = v; voulu.teinte = c; } if (salon && ws?.readyState === 1) ws.send(JSON.stringify({ t: 'voiture', v, c: c ?? null })); } };
}
