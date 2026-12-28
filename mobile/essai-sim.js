// Seulement pour l'essai dans le simulateur (codemagic.yaml, jeu-web-sim) : dit dans le journal ou en est le jeu, puis lance la ville.
(() => {
  const T = performance.now(), toiles = [], creer = document.createElement, dit = (...a) => { const l = ['ESSAI', Math.round((performance.now() - T) / 100) / 10, ...a].join(' '); fetch('http://127.0.0.1:8123/', { method: 'POST', mode: 'no-cors', body: l }).catch(() => { }); };
  for (const n of ['error', 'warn']) { const f = console[n]; console[n] = (...a) => { f.apply(console, a); dit('CONSOLE', n, a.map(x => x && x.stack || String(x)).join(' ').slice(0, 300)); }; }
  document.createElement = function (n, ...a) { const e = creer.call(this, n, ...a); if (/^canvas$/i.test(n)) toiles.push(new WeakRef(e)); return e; };
  addEventListener('error', e => dit('ERREUR', e.message, e.filename, e.lineno)); addEventListener('unhandledrejection', e => dit('REJET', String(e.reason && e.reason.stack || e.reason).slice(0, 400)));
  addEventListener('webglcontextlost', () => dit('WEBGL PERDU'), true); dit('DEPART', navigator.userAgent, 'secours', window.DOW_SECOURS, localStorage.getItem('dow-essais'));
  // chaque lancement essaie autre chose : 0 = appels graphiques verifies un par un des le depart en ville, 1 = sans lissage, 2 = normal
  const K = +(localStorage.getItem('essai-k') || 0); localStorage.setItem('essai-k', K + 1); dit('VARIANTE', K); const poser = Storage.prototype.setItem; Storage.prototype.setItem = function (c, v) { if (!/^dow-(essais|secours)$/.test(c)) poser.call(this, c, v); }; localStorage.removeItem('dow-essais'); localStorage.removeItem('dow-secours');
  const avoir = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return avoir.call(this, t, K === 1 && o && /webgl/.test(t) ? { ...o, antialias: false } : o); };
  let arme = false, vu = false; const derniers = [], P = WebGL2RenderingContext.prototype, noms = new WeakMap(), src = new WeakMap(), perdu = P.isContextLost, err = P.getError; let prog = null;
  if (K === 0) for (const n of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, n); if (typeof d.value !== 'function' || /^(isContextLost|getError|getExtension|getParameter|constructor)$/.test(n)) continue; const f = d.value, lourd = /^(draw|tex|compressed|bufferData|bufferSub|clear$|blit|readPixels|generateMipmap|compile|link|copy|renderbuffer|framebuffer|bindFramebuffer|invalidate)/.test(n);
    P[n] = function (...a) { const r = f.apply(this, a);
      if (n === 'shaderSource') src.set(a[0], a[1]); else if (n === 'attachShader') noms.set(a[0], (noms.get(a[0]) || '') + '\n' + (src.get(a[1]) || '')); else if (n === 'useProgram') prog = a[0];
      if (!arme || vu) return r; if (lourd) { derniers.push(n + '(' + a.map(x => typeof x === 'number' || typeof x === 'boolean' || x === null ? x : ArrayBuffer.isView(x) ? 'tab' + x.length : x && x.constructor ? x.constructor.name : typeof x).join(',') + ')'); if (derniers.length > 14) derniers.shift(); const e = err.call(this);
        if (perdu.call(this)) { vu = true; const t = noms.get(prog) || ''; dit('FAUTIF', derniers.join(' > ')); dit('PROGRAMME', [...new Set(t.match(/#define (SHADER_\w+ \w+|USE_\w+|\w*NAME \w+)/g) || [])].join(' ').replaceAll('#define ', '').slice(0, 700)); dit('UNIFORMES', [...new Set((t.match(/uniform [^;]+;/g) || []).map(x => x.slice(8, -1)))].slice(-40).join(' | ').slice(0, 900)); }
        else if (e) dit('ERREUR GL', e, derniers[derniers.length - 1]); } return r; }; }
  let ville = 0; setInterval(() => { const n = document.getElementById('loadpct'), t = document.getElementById('loadtxt'); let m = 0, k = 0; for (const r of toiles) { const c = r.deref(); if (c) { m += c.width * c.height * 4 / 1e6; k++; } }
    dit(n && n.offsetParent ? n.textContent + ' ' + (t ? t.textContent : '') : 'ecran de jeu', 'toiles', k, Math.round(m) + ' Mo');
    const clic = x => { const b = [...document.querySelectorAll('button,a')].find(e => e.offsetParent && e.innerText.includes(x)); if (b) { b.click(); dit('CLIC', x); } return !!b; };
    if (!ville && clic('Rouler en ville')) ville = 1; else if (ville === 1 && clic('Commencer')) { ville = 2; arme = true; } }, 1000);
})();
