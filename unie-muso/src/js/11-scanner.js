/* =========================================================================
   Scanner de fiche : tout se fait sur l'appareil, sans Internet.
   La photo est recadrée sur le papier, redressée, puis nettoyée (ombres et couleur du papier retirées).
   Rien n'est jamais ajouté sur la fiche ; la photo d'origine est gardée à côté.
   ========================================================================= */
const SCAN = {}; // src : photo, q : 4 coins, w : fiche redressée, mode, rot, done(img, org)
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }
function scanLoad(file) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file); const im = new Image();
    im.onload = () => { const k = Math.min(1, 2600 / Math.max(im.width, im.height)); const c = newCanvas(im.width * k, im.height * k); c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); };
    im.onerror = () => { URL.revokeObjectURL(u); no(new Error(L2('Cette photo ne s’ouvre pas. Essayez une autre.', 'Foto sa a pa ka louvri. Eseye yon lòt.'))); };
    im.src = u;
  });
}
/* Trouve le papier : la plus grande zone claire, puis ses 4 coins */
function scanFind(src) {
  const k = 240 / Math.max(src.width, src.height); const w = Math.round(src.width * k); const h = Math.round(src.height * k);
  const c = newCanvas(w, h); const x = c.getContext('2d'); x.drawImage(src, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; const n = w * h; const g = new Uint8Array(n); const H = new Float64Array(256);
  for (let i = 0; i < n; i++) { g[i] = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); H[g[i]]++; }
  // Seuil d'Otsu : sépare le clair du foncé
  let S = 0; let b = 0; let sb = 0; let best = 0; let th = 128;
  for (let i = 0; i < 256; i++) S += i * H[i];
  for (let i = 0; i < 256; i++) { b += H[i]; if (!b || b === n) continue; sb += i * H[i]; const m = sb / b - (S - sb) / (n - b); const v = b * (n - b) * m * m; if (v > best) { best = v; th = i; } }
  let mask = new Uint8Array(n); for (let i = 0; i < n; i++) mask[i] = g[i] > th ? 1 : 0;
  const grow = (a, v, r) => {
    for (let q = 0; q < r; q++) {
      const o = a.slice();
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = y * w + X; if ((X && a[i - 1] === v) || (X < w - 1 && a[i + 1] === v) || (y && a[i - w] === v) || (y < h - 1 && a[i + w] === v)) o[i] = v; }
      a = o;
    }
    return a;
  };
  mask = grow(grow(mask, 1, 5), 0, 7);
  const lab = new Int32Array(n); const st = []; let id = 0; let bi = 0; let bn = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i] || lab[i]) continue;
    id++; let q = 0; st.push(i); lab[i] = id;
    while (st.length) { const j = st.pop(); const X = j % w; q++; for (const z of [X ? j - 1 : -1, X < w - 1 ? j + 1 : -1, j - w, j + w]) if (z >= 0 && z < n && mask[z] && !lab[z]) { lab[z] = id; st.push(z); } }
    if (q > bn) { bn = q; bi = id; }
  }
  const full = [[0, 0], [src.width, 0], [src.width, src.height], [0, src.height]]; if (bn < n * 0.12) return full;
  const P = [];
  for (let y = 0; y < h; y++) { let a = -1; let z = -1; for (let X = 0; X < w; X++) if (lab[y * w + X] === bi) { if (a < 0) a = X; z = X; } if (a >= 0) P.push([a, y], [z + 1, y], [a, y + 1], [z + 1, y + 1]); }
  P.sort((a, c2) => a[0] - c2[0] || a[1] - c2[1]);
  const cross = (o, a, c2) => (a[0] - o[0]) * (c2[1] - o[1]) - (a[1] - o[1]) * (c2[0] - o[0]);
  const half = (A) => { const r = []; for (const p of A) { while (r.length > 1 && cross(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; };
  let U = half(P).concat(half(P.slice().reverse()));
  // Retire les plus petits côtés jusqu'à 4, en prolongeant leurs voisins
  const meet = (a, c2, c3, e) => { const D = (a[0] - c2[0]) * (c3[1] - e[1]) - (a[1] - c2[1]) * (c3[0] - e[0]); if (Math.abs(D) < 1e-6) return null; const p = a[0] * c2[1] - a[1] * c2[0]; const q = c3[0] * e[1] - c3[1] * e[0]; return [(p * (c3[0] - e[0]) - (a[0] - c2[0]) * q) / D, (p * (c3[1] - e[1]) - (a[1] - c2[1]) * q) / D]; };
  while (U.length > 4) {
    let at = -1; let ba = 1e9; let bp = null; const N = U.length;
    for (let i = 0; i < N; i++) {
      const a = U[(i + N - 1) % N]; const p = U[i]; const q = U[(i + 1) % N]; const e = U[(i + 2) % N]; const r = meet(a, p, q, e); if (!r) continue;
      const area = Math.abs(cross(p, q, r)) / 2; const out = r[0] < -w * 0.06 || r[0] > w * 1.06 || r[1] < -h * 0.06 || r[1] > h * 1.06;
      if (cross(p, q, r) <= 0 && area < ba && !out) { ba = area; at = i; bp = r; }
    }
    if (at < 0) { let mi = 0; let ma = 1e9; for (let i = 0; i < N; i++) { const ar = Math.abs(cross(U[(i + N - 1) % N], U[i], U[(i + 1) % N])); if (ar < ma) { ma = ar; mi = i; } } U.splice(mi, 1); } else { U[at] = bp; U.splice((at + 1) % N, 1); }
  }
  if (U.length < 4) return full;
  const cx = sum(U, (p) => p[0]) / 4; const cy = sum(U, (p) => p[1]) / 4;
  U.sort((a, c2) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(c2[1] - cy, c2[0] - cx));
  let s = 0; U.forEach((p, i) => { if (p[0] + p[1] < U[s][0] + U[s][1]) s = i; }); U = U.slice(s).concat(U.slice(0, s));
  return U.map((p) => [Math.max(0, Math.min(src.width, p[0] / k)), Math.max(0, Math.min(src.height, p[1] / k))]);
}
/* Redresse la fiche (perspective) */
function scanWarp(src, q) {
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let W = Math.max(D(q[0], q[1]), D(q[3], q[2])); let H = Math.max(D(q[0], q[3]), D(q[1], q[2]));
  const k = Math.min(1.5, 1200 / Math.max(W, H)); W = Math.max(40, Math.round(W * k)); H = Math.max(40, Math.round(H * k));
  const [a, b, c, d] = q; const dx1 = b[0] - c[0]; const dx2 = d[0] - c[0]; const sx = a[0] - b[0] + c[0] - d[0]; const dy1 = b[1] - c[1]; const dy2 = d[1] - c[1]; const sy = a[1] - b[1] + c[1] - d[1];
  const E = dx1 * dy2 - dx2 * dy1 || 1e-9; const g = (sx * dy2 - dx2 * sy) / E; const h = (dx1 * sy - sx * dy1) / E;
  const A = b[0] - a[0] + g * b[0]; const B = d[0] - a[0] + h * d[0]; const F = b[1] - a[1] + g * b[1]; const G = d[1] - a[1] + h * d[1];
  const s = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, src.width, src.height).data;
  const o = newCanvas(W, H); const x = o.getContext('2d', { willReadFrequently: true }); const I = x.createImageData(W, H); const O = I.data; const sw = src.width; const sh = src.height;
  for (let y = 0, i = 0; y < H; y++) for (let X = 0; X < W; X++, i += 4) {
    const u = (X + 0.5) / W; const v = (y + 0.5) / H; const z = g * u + h * v + 1;
    const px = Math.max(0, Math.min(sw - 1.001, (A * u + B * v + a[0]) / z - 0.5)); const py = Math.max(0, Math.min(sh - 1.001, (F * u + G * v + a[1]) / z - 0.5));
    const x0 = px | 0; const y0 = py | 0; const fx = px - x0; const fy = py - y0; const j = (y0 * sw + x0) * 4; const e = x0 < sw - 1 ? 4 : 0; const r = y0 < sh - 1 ? sw * 4 : 0;
    for (let c2 = 0; c2 < 3; c2++) O[i + c2] = (s[j + c2] * (1 - fx) + s[j + e + c2] * fx) * (1 - fy) + (s[j + r + c2] * (1 - fx) + s[j + r + e + c2] * fx) * fy;
    O[i + 3] = 255;
  }
  x.putImageData(I, 0, 0); return o;
}
/* Retire les ombres et la couleur du papier ; l'encre devient plus foncée */
function scanClean(src, mode) {
  const W = src.width; const H = src.height; const o = newCanvas(W, H); const x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0); if (mode === 'org') return o;
  const I = x.getImageData(0, 0, W, H); const d = I.data; const T = Math.max(16, Math.round(Math.max(W, H) / 36)); const gw = Math.ceil(W / T); const gh = Math.ceil(H / T);
  let G = [0, 1, 2].map(() => new Float32Array(gw * gh));
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const P = [[], [], []];
    for (let y = gy * T; y < Math.min(H, gy * T + T); y += 2) for (let X = gx * T; X < Math.min(W, gx * T + T); X += 2) { const i = (y * W + X) * 4; P[0].push(d[i]); P[1].push(d[i + 1]); P[2].push(d[i + 2]); }
    P.forEach((p, c) => { p.sort((a, b) => a - b); G[c][gy * gw + gx] = p[Math.floor(p.length * 0.8)] || 1; });
  }
  // Une case noire (titre) prend la lumière de ses voisines
  for (let r = 0; r < 2; r++) G = G.map((g) => {
    const o2 = new Float32Array(g.length);
    for (let y = 0; y < gh; y++) for (let X = 0; X < gw; X++) {
      const v = []; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = X + i; const b = y + j; if (a >= 0 && b >= 0 && a < gw && b < gh) v.push(g[b * gw + a]); }
      v.sort((a, b) => a - b); o2[y * gw + X] = r ? v.reduce((a, b) => a + b) / v.length : Math.max(g[y * gw + X], v[Math.floor(v.length * 0.7)]);
    }
    return o2;
  });
  for (let y = 0; y < H; y++) {
    const fy = Math.max(0, Math.min(gh - 1.001, (y + 0.5) / T - 0.5)); const y0 = fy | 0; const ty = fy - y0; const y1 = Math.min(gh - 1, y0 + 1);
    for (let X = 0; X < W; X++) {
      const fx = Math.max(0, Math.min(gw - 1.001, (X + 0.5) / T - 0.5)); const x0 = fx | 0; const tx = fx - x0; const x1 = Math.min(gw - 1, x0 + 1); const i = (y * W + X) * 4; const v = [0, 0, 0];
      for (let c = 0; c < 3; c++) { const g = G[c]; const bg = (g[y0 * gw + x0] * (1 - tx) + g[y0 * gw + x1] * tx) * (1 - ty) + (g[y1 * gw + x0] * (1 - tx) + g[y1 * gw + x1] * tx) * ty; v[c] = d[i + c] / Math.max(30, bg); }
      // Encre bleue pâle : le canal le plus foncé la montre mieux que la lumière totale
      const l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; const mn = Math.min(v[0], v[1], v[2]); const k = mn * 0.8 + l * 0.2;
      const z = Math.max(0, Math.min(1, (k - 0.36) / 0.565)); const n = Math.pow(z, 1.9); const nn = n > 0.9 ? 1 - (1 - n) * 0.5 : n;
      if (mode === 'nb') d[i] = d[i + 1] = d[i + 2] = 255 * Math.pow(nn, 1.3);
      else { const sp = (1 - nn) * 4; for (let c = 0; c < 3; c++) d[i + c] = 255 * Math.max(0, Math.min(1, nn + (v[c] - mn) * sp)); }
    }
  }
  x.putImageData(I, 0, 0); return o;
}
function scanTurn(w) {
  for (let i = 0; i < (SCAN.rot || 0); i++) { const o = newCanvas(w.height, w.width); const x = o.getContext('2d', { willReadFrequently: true }); x.translate(o.width, 0); x.rotate(Math.PI / 2); x.drawImage(w, 0, 0); w = o; }
  return w;
}
function scanMake() { SCAN.w = scanTurn(scanWarp(SCAN.src, SCAN.q)); }
function scanResult() {
  SCAN.out = scanClean(SCAN.w, SCAN.mode).toDataURL('image/jpeg', 0.72);
  const modes = [['kl', L2('Clair', 'Klè')], ['nb', L2('Noir et blanc', 'Nwa ak blan')], ['org', L2('Sans retouche', 'San retouch')]];
  openModal({
    title: L2('Votre fiche scannée', 'Fich ou a eskane'), noCancel: true, noFocus: true,
    body: '<div class="scv"><img alt="' + L2('Fiche scannée', 'Fich eskane') + '" src="' + SCAN.out + '"></div>' +
      '<div class="opt sm3">' + modes.map((m) => '<button type="button" class="btn' + (SCAN.mode === m[0] ? ' btn-primary' : '') + '" aria-pressed="' + (SCAN.mode === m[0]) + '" data-act="scanMode" data-id="' + m[0] + '">' + m[1] + '</button>').join('') + '</div>' +
      '<div class="two" style="margin-top:8px"><button type="button" class="btn" data-act="scanCorners">' + ic('scan') + L2('Régler les coins', 'Ranje kwen yo') + '</button><button type="button" class="btn" data-act="scanRotate">' + ic('vire') + L2('Tourner', 'Vire foto a') + '</button></div>' +
      '<button type="button" class="btn btn-accent gwo" data-act="scanUse">' + ic('check') + L2('Utiliser cette image', 'Sèvi ak imaj sa a') + '</button>',
  });
}
function scanCorners() {
  const s = newCanvas(SCAN.src.width, SCAN.src.height); s.getContext('2d').drawImage(SCAN.src, 0, 0); const q = SCAN.q.map((p) => p.slice()); const W = s.width; const H = s.height;
  openModal({
    title: L2('Placez les 4 points', 'Mete 4 pwen yo'), noCancel: true, noFocus: true,
    body: '<p class="nt" style="margin-top:0">' + L2('Glissez chaque point sur un coin de la fiche.', 'Trennen chak pwen sou yon kwen fich la.') + '</p>' +
      '<div class="scc" style="aspect-ratio:' + W + '/' + H + ';width:min(100%,calc(56vh*' + (W / H).toFixed(4) + '))"><img alt="" src="' + s.toDataURL('image/jpeg', 0.8) + '"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><path/></svg>' +
      q.map((p, i) => '<button type="button" class="pw" data-i="' + i + '" aria-label="' + L2('Coin ', 'Kwen ') + (i + 1) + '"></button>').join('') + '</div>' +
      '<button type="button" class="btn btn-accent gwo" data-act="scanStraight">' + L2('Redresser la fiche', 'Drese fich la') + '</button>',
    onOpen: (el) => {
      SCAN.t = q; const box = el.querySelector('.scc'); const path = box.querySelector('path'); const pts = [...box.querySelectorAll('.pw')];
      const draw = () => { path.setAttribute('d', 'M' + q.map((p) => p.join(' ')).join('L') + 'Z'); pts.forEach((b, i) => { b.style.left = q[i][0] / W * 100 + '%'; b.style.top = q[i][1] / H * 100 + '%'; }); };
      const lim = (v, m) => Math.max(0, Math.min(m, v)); draw();
      pts.forEach((b, i) => {
        b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); b.on = 1; e.preventDefault(); };
        b.onpointermove = (e) => { if (!b.on) return; const r = box.getBoundingClientRect(); q[i] = [lim((e.clientX - r.left) / r.width * W, W), lim((e.clientY - r.top) / r.height * H, H)]; draw(); };
        b.onpointerup = b.onpointercancel = () => { b.on = 0; };
        b.onkeydown = (e) => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); q[i] = [lim(q[i][0] + m[0] * W / 100, W), lim(q[i][1] + m[1] * H / 100, H)]; draw(); } };
      });
    },
  });
}
ACTIONS.scanMode = (m) => { SCAN.mode = m; scanResult(); };
ACTIONS.scanCorners = () => scanCorners();
ACTIONS.scanStraight = () => { SCAN.q = SCAN.t; SCAN.rot = 0; scanMake(); scanResult(); };
ACTIONS.scanRotate = () => { SCAN.rot = ((SCAN.rot || 0) + 1) % 4; scanMake(); scanResult(); };
ACTIONS.scanUse = () => {
  const k = Math.min(1, 900 / Math.max(SCAN.src.width, SCAN.src.height)); const o = newCanvas(SCAN.src.width * k, SCAN.src.height * k); o.getContext('2d').drawImage(SCAN.src, 0, 0, o.width, o.height);
  const img = SCAN.out; const org = o.toDataURL('image/jpeg', 0.55); const done = SCAN.done;
  ['src', 'w', 'out', 'done'].forEach((x) => { delete SCAN[x]; }); closeModal(); if (done) done(img, org);
};
function scanStart(canvas, done) { Object.assign(SCAN, { src: canvas, q: scanFind(canvas), mode: 'kl', rot: 0, done }); scanMake(); scanResult(); }
/* Prendre ou choisir une photo, puis la scanner ; done reçoit la fiche nettoyée et la photo d'origine */
function scanPick(done) { pickFile('image/*', (f) => scanLoad(f).then((c) => scanStart(c, done)).catch((e) => toast(e.message, 'err'))); }
