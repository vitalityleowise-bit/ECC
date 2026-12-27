/* =========================================================================
   Le petit film après la connexion : le jour se lève sur la baie, les membres arrivent, se prennent la main
   et lèvent les bras ; le soleil devient le logo, puis le nom apparaît. Tout est dessiné ici (aucune vidéo),
   donc rien à télécharger et le film marche sans Internet. Les couleurs suivent l'heure de l'appareil.
   ========================================================================= */
/* pick : vide = un film différent chaque jour ; ou baie, lanternes, arbre, taptap (voir 29c-films.js) */
const FILM = { end: 6.2, calm: 16, raf: 0, pick: '' };
function filmOfDay(d) { const x = d || new Date(); const L = Object.keys(FILMS); return L[Math.floor(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5) % L.length]; }
/* de = ciel au début, a = ciel à la fin (haut, milieu, bas, horizon) ; et = étoiles ; nuit = texte blanc */
const FILM_SKY = {
  matin: { de: ['#0A1836', '#152B55', '#2C4577', '#6B5670'], a: ['#4F88D0', '#A6C7EF', '#F6E3D6', '#FFB46B'], mi: .46, bas: .82, et: [1, 0], sol: '#FFE2B0', lueur: '255,176,92', nuit: false },
  jour: { de: ['#0A1836', '#152B55', '#2C4577', '#6B5670'], a: ['#3479CF', '#8FC1F2', '#DDEDFB', '#FFF0D2'], mi: .5, bas: .86, et: [1, 0], sol: '#FFF3CF', lueur: '255,226,160', nuit: false },
  soir: { de: ['#4B86CF', '#A5C6EA', '#FFE0B5', '#FFC983'], a: ['#0D2350', '#243E73', '#7E4A4C', '#FF8A3D'], mi: .55, bas: .9, et: [0, .5], sol: '#FFD9A0', lueur: '255,140,66', nuit: true },
  nuit: { de: ['#1B3B73', '#3F5F9A', '#C98A6A', '#F0925A'], a: ['#060F26', '#0F2148', '#1C3666', '#3A5C96'], mi: .5, bas: .86, et: [.2, 1], sol: '#FFF7E6', lueur: '176,200,240', nuit: true },
};
const FILM_FOLK = [
  { h: .93, hat: 'chapo' }, { h: .9, robe: true, hat: 'mouchwa' }, { h: 1, hat: '' }, { h: .66, robe: true, hat: 'ti' },
  { h: .96, robe: true, hat: 'choublak' }, { h: 1.02, hat: 'kaskèt' }, { h: .9, robe: true, hat: 'mouchwa' }, { h: .97, hat: 'chapo' }, { h: .92, robe: true, hat: 'choublak' },
];
function filmHour(d) { const h = (d || new Date()).getHours(); return h >= 4 && h < 10 ? 'matin' : h >= 10 && h < 17 ? 'jour' : h >= 17 && h < 20 ? 'soir' : 'nuit'; }
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const span01 = (t, a, b) => clamp01((t - a) / (b - a));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIO = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mixCol(a, b, k) { const x = rgbOf(a); const y = rgbOf(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',') + ')'; }
/* Hasard toujours pareil : le même dessin à chaque image */
function dice(n) { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

/* ---------- Un membre, en ombre. x,y = pieds ; h = taille ; pas = marche ; g,d = mains (points) ---------- */
function drawFolk(g, f, x, y, h, walk, amp, hands, dir) {
  const bob = Math.abs(Math.cos(walk)) * .014 * amp * h; const Y = (k) => y - k * h - bob; const lw = (k) => { g.lineWidth = k * h; };
  g.lineCap = 'round'; g.lineJoin = 'round';
  [0, Math.PI].forEach((o) => {
    const s = Math.sin(walk + o) * .4 * amp; const lift = Math.max(0, Math.cos(walk + o)) * .07 * amp; const spread = (o ? -1 : 1) * .035 * (1 - amp) * h;
    const hx = x + spread * .6; const kx = hx + dir * Math.sin(s + .16 * amp) * .24 * h; const ky = Y(.47) + Math.cos(s) * .23 * h; const fx = x + spread + dir * Math.sin(s) * .46 * h; const fy = y - lift * h;
    lw(f.robe ? .058 : .078); g.beginPath(); g.moveTo(hx, Y(.47)); g.lineTo(kx, ky); g.lineTo(fx, fy - .02 * h); g.stroke();
    lw(.045); g.beginPath(); g.moveTo(fx - dir * .012 * h, fy - .012 * h); g.lineTo(fx + dir * .05 * h, fy - .01 * h); g.stroke();
  });
  g.beginPath();
  if (f.robe) {
    const w = Math.sin(walk * 2) * .012 * amp * h;
    g.moveTo(x - .085 * h, Y(.8)); g.quadraticCurveTo(x, Y(.835), x + .085 * h, Y(.8)); g.quadraticCurveTo(x + .055 * h, Y(.62), x + .075 * h, Y(.56));
    g.quadraticCurveTo(x + .13 * h, Y(.38), x + .145 * h + w, Y(.24)); g.quadraticCurveTo(x, Y(.21), x - .145 * h + w, Y(.24)); g.quadraticCurveTo(x - .13 * h, Y(.38), x - .075 * h, Y(.56)); g.quadraticCurveTo(x - .055 * h, Y(.62), x - .085 * h, Y(.8));
  } else {
    g.moveTo(x - .105 * h, Y(.8)); g.quadraticCurveTo(x, Y(.84), x + .105 * h, Y(.8)); g.quadraticCurveTo(x + .1 * h, Y(.6), x + .085 * h, Y(.44)); g.lineTo(x - .085 * h, Y(.44)); g.quadraticCurveTo(x - .1 * h, Y(.6), x - .105 * h, Y(.8));
  }
  g.closePath(); g.fill();
  hands.forEach((m, i) => {
    const s = i ? 1 : -1; const sx = x + s * (f.robe ? .075 : .092) * h; const sy = Y(.785); const ex = (sx + m[0]) / 2 + s * .035 * h; const ey = (sy + m[1]) / 2 + .03 * h;
    lw(.05); g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, m[0], m[1]); g.stroke(); g.beginPath(); g.arc(m[0], m[1], .03 * h, 0, 7); g.fill();
  });
  lw(.055); g.beginPath(); g.moveTo(x, Y(.8)); g.lineTo(x, Y(.87)); g.stroke();
  const cx = x + dir * .008 * h * amp; const cy = Y(.915); g.beginPath(); g.ellipse(cx, cy, .058 * h, .07 * h, 0, 0, 7); g.fill();
  g.beginPath();
  if (f.hat === 'chapo') { g.ellipse(cx, cy - .035 * h, .135 * h, .02 * h, 0, 0, 7); g.moveTo(cx - .062 * h, cy - .04 * h); g.quadraticCurveTo(cx - .055 * h, cy - .11 * h, cx, cy - .1 * h); g.quadraticCurveTo(cx + .055 * h, cy - .11 * h, cx + .062 * h, cy - .04 * h); }
  if (f.hat === 'kaskèt') { g.ellipse(cx, cy - .035 * h, .064 * h, .05 * h, 0, Math.PI, 0); g.ellipse(cx + dir * .06 * h, cy - .035 * h, .05 * h, .012 * h, 0, 0, 7); }
  if (f.hat === 'mouchwa') { g.ellipse(cx, cy - .035 * h, .07 * h, .058 * h, 0, 0, 7); g.moveTo(cx - dir * .05 * h, cy - .05 * h); g.ellipse(cx - dir * .075 * h, cy - .055 * h, .034 * h, .02 * h, dir * .6, 0, 7); }
  if (f.hat === 'choublak') { g.ellipse(cx, cy - .015 * h, .068 * h, .07 * h, 0, 0, 7); g.moveTo(cx + .03 * h, cy - .09 * h); g.arc(cx, cy - .09 * h, .036 * h, 0, 7); }
  if (f.hat === 'ti') { g.ellipse(cx - .068 * h, cy - .035 * h, .036 * h, .036 * h, 0, 0, 7); g.ellipse(cx + .068 * h, cy - .035 * h, .036 * h, .036 * h, 0, 0, 7); }
  g.fill();
}
function drawPalm(g, x, y, h, lean, t) {
  const sway = Math.sin(t * .9 + x) * .012 * h; const tx = x + lean * h + sway; const ty = y - h;
  g.beginPath(); g.moveTo(x - .034 * h, y); g.quadraticCurveTo(x + lean * h * .15 - .012 * h, y - h * .55, tx - .011 * h, ty); g.lineTo(tx + .011 * h, ty); g.quadraticCurveTo(x + lean * h * .15 + .02 * h, y - h * .55, x + .03 * h, y); g.fill();
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (-.06 + 1.12 * (i / 8) + (dice(i) - .5) * .05) + Math.sin(t * 1.1 + i) * .025; const L = h * (.36 + .07 * dice(i + 3)); const ex = tx + Math.cos(a) * L; const ey = ty + Math.sin(a) * L * .62 + L * .34; const mx = tx + Math.cos(a) * L * .55; const my = ty + Math.sin(a) * L * .85 - L * .06;
    g.lineWidth = .011 * h; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); g.lineWidth = .0085 * h; g.beginPath();
    for (let j = 2; j < 19; j++) { const u = j / 19; const v = 1 - u; const px = v * v * tx + 2 * v * u * mx + u * u * ex; const py = v * v * ty + 2 * v * u * my + u * u * ey; const dx = v * (mx - tx) + u * (ex - mx); const dy = v * (my - ty) + u * (ey - my); const d = Math.hypot(dx, dy) || 1; const l = L * .27 * Math.sin(Math.PI * (.14 + u * .8)); [1, -1].forEach((s) => { const qx = (dx / d) * .62 - (dy / d) * .62 * s; const qy = (dy / d) * .62 + (dx / d) * .62 * s; g.moveTo(px, py); g.quadraticCurveTo(px + qx * l * .6, py + qy * l * .6, px + qx * l * .95, py + qy * l * .95 + l * .34); }); }
    g.stroke();
  }
  g.beginPath(); [-1, 0, 1].forEach((i) => { g.moveTo(tx + i * .024 * h + .02 * h, ty + .025 * h); g.arc(tx + i * .024 * h, ty + .025 * h, .02 * h, 0, 7); }); g.fill();
}
/* Une chaîne de montagnes : les bords montent, le milieu s'ouvre sur la mer */
function drawRidge(g, W, y, amp, seed, open, off) {
  g.beginPath(); g.moveTo(-20, y + 3);
  for (let x = -20; x <= W + 20; x += 4) { const u = (x + off) / W; const d = Math.abs(u - .5) * 2; const k = Math.pow(clamp01((d - open) / (1 - open)), .8); const n = .55 + .25 * Math.sin(u * 7.3 + seed) + .13 * Math.sin(u * 17.1 + seed * 2.3) + .05 * Math.sin(u * 41 + seed * 5) + .025 * Math.sin(u * 83 + seed); g.lineTo(x, y - amp * k * n); }
  g.lineTo(W + 20, y + 3); g.closePath(); g.fill();
}

/* ---------- Une image du film, à l'instant t (secondes) ---------- */
function filmPlace(W, H) { const r = Math.round(Math.min(H * .098, W * .2, 78)); return { hy: H * .635, sy: Math.max(r + 14, H * .2), r, ground: H * .845 }; }
function drawFilm(g, W, H, t, key, o) {
  o = o || {}; const P = FILM_SKY[key]; const k = o.still ? 0 : easeIO(span01(t, .5, 4)); const pl = filmPlace(W, H); const cam = o.still ? 0 : (1 - easeIO(span01(t, 0, 3.6))) * H; const col = (i) => mixCol(P.de[i], P.a[i], k); const cx = W / 2;
  const hy = pl.hy + cam * .2; const land = W > H;
  // Ciel
  let q = g.createLinearGradient(0, 0, 0, hy); q.addColorStop(0, col(0)); q.addColorStop(P.mi, col(1)); q.addColorStop(P.bas, col(2)); q.addColorStop(1, col(3)); g.fillStyle = q; g.fillRect(0, 0, W, hy + 2);
  const et = P.et[0] + (P.et[1] - P.et[0]) * k;
  if (et > .02) for (let i = 0; i < 110; i++) { const x = dice(i) * W; const y = dice(i + 300) * hy * .9 + cam * .06 - 10; g.globalAlpha = et * (.35 + .65 * dice(i + 50)) * (.7 + .3 * Math.sin(t * 2 + i * 1.7)) * (1 - y / hy * .8); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, .5 + dice(i + 90) * 1.1, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // Astre : il monte (ou descend le soir) jusqu'à la place du logo
  const up = easeIO(span01(t, .7, 4)); const from = key === 'soir' ? -pl.r : hy + pl.r * 1.4; const sy = from + (pl.sy - from) * up; const sr = pl.r * (.62 + .38 * up);
  if (!o.still) {
    const R = Math.max(W, H) * (.34 + .34 * up); g.globalCompositeOperation = 'screen'; q = g.createRadialGradient(cx, sy, sr * .5, cx, sy, R); q.addColorStop(0, 'rgba(' + P.lueur + ',.8)'); q.addColorStop(.22, 'rgba(' + P.lueur + ',.38)'); q.addColorStop(.55, 'rgba(' + P.lueur + ',.1)'); q.addColorStop(1, 'rgba(' + P.lueur + ',0)'); g.fillStyle = q; g.fillRect(0, 0, W, hy + 2); g.globalCompositeOperation = 'source-over';
    // Lumière qui s'ouvre quand les bras se lèvent
    const b = span01(t, 4.05, 5.5); if (b > 0 && b < 1) { g.globalAlpha = (1 - b) * .6; g.strokeStyle = P.sol; for (let i = 0; i < 2; i++) { g.lineWidth = 2.5 - i; g.beginPath(); g.arc(cx, sy, sr * (1 + easeOut(clamp01(b * (1.1 - i * .25))) * (3.2 + i)), 0, 7); g.stroke(); } g.globalAlpha = 1; }
    g.fillStyle = P.sol; g.beginPath(); g.arc(cx, sy, sr, 0, 7); g.fill();
  }
  // Nuages : fins, éclairés par dessous
  for (let i = 0; i < 6; i++) {
    const w = (land ? .2 : .42) * W * (.6 + dice(i + 7) * .7); const x = ((dice(i + 20) * 1.4 - .2) * W + t * (3 + i)) % (W * 1.4) - W * .2; const y = hy * (.34 + .6 * dice(i + 31)) + cam * (.08 + .02 * i); const h = w * .045;
    q = g.createLinearGradient(0, y - h, 0, y + h); const c = key === 'nuit' ? '150,175,220' : '255,255,255'; q.addColorStop(0, 'rgba(' + c + ',' + (.1 + .34 * k) * (P.nuit ? .35 : 1) + ')'); q.addColorStop(1, 'rgba(' + P.lueur + ',' + (.12 + .3 * k) + ')'); g.fillStyle = q; g.beginPath();
    for (let j = 0; j < 5; j++) { const u = j / 4 - .5; g.moveTo(x + u * w, y); g.ellipse(x + u * w * .8, y - (j % 2) * h * .5, w * (.3 - Math.abs(u) * .18), h * (1 - Math.abs(u) * .9), 0, 0, 7); } g.fill();
  }
  // Montagnes de la baie
  const sd = P.nuit ? .55 : 1; [['#7F97C2', .13, .12, 1.4, .05], ['#46649A', .115, .3, 4.1, .1], ['#254577', .085, .5, 7.7, .16]].forEach(([c, a, op, s, f], i) => { g.fillStyle = mixCol(['#22365F', '#182C55', '#11234A'][i], c, k * sd * (P.nuit ? .5 : 1)); drawRidge(g, W, hy, H * a * (land ? 1.35 : 1), s, op, cam * f * .1); });
  // Mer
  q = g.createLinearGradient(0, hy, 0, H); q.addColorStop(0, mixCol(P.de[3], P.a[3], k)); q.addColorStop(.06, mixCol('#2B4270', P.nuit ? '#33507F' : '#8DB4E2', k)); q.addColorStop(.42, mixCol('#122850', P.nuit ? '#152C58' : '#2F64A8', k)); q.addColorStop(1, '#0C1E40'); g.fillStyle = q; g.fillRect(0, hy, W, H - hy);
  g.lineCap = 'round'; const sea = pl.ground - pl.hy;
  for (let i = 0; i < 90; i++) { const u = Math.pow(dice(i + 400), 1.5); const y = hy + 3 + u * sea; const near = i < 46; const wide = near ? (W * .03 + u * W * .16) : W * .55; const x = cx + (dice(i + 500) - .5) * 2 * wide + Math.sin(t * 1.3 + i) * (1 + u * 5); const l = (4 + u * 26) * (.5 + dice(i + 600)); const a = (near ? .75 * (o.still ? .12 : up) : .16) * (.45 + .55 * Math.sin(t * 2.4 + i * 2.1)); if (a <= .02) continue; g.globalAlpha = a; g.strokeStyle = near ? P.sol : '#CFE0F8'; g.lineWidth = .8 + u * 1.8; g.beginPath(); g.moveTo(x - l / 2, y); g.lineTo(x + l / 2, y); g.stroke(); }
  g.globalAlpha = 1;
  // Voiliers
  [[.17, .055, 1, 5], [.8, .02, .6, -3]].forEach(([u, v, s, sp]) => { const x = u * W + t * sp; const y = hy + v * H; const h = H * .042 * s; const tilt = Math.sin(t * 1.2 + u * 9) * .05; g.save(); g.translate(x, y); g.rotate(tilt); g.fillStyle = mixCol('#5C6F96', P.nuit ? '#B9C8E6' : '#FFFFFF', k); g.beginPath(); g.moveTo(0, -h); g.quadraticCurveTo(h * .52, -h * .4, h * .46, -h * .16); g.lineTo(0, -h * .16); g.closePath(); g.moveTo(-h * .05, -h * .88); g.quadraticCurveTo(-h * .3, -h * .4, -h * .36, -h * .16); g.lineTo(-h * .05, -h * .16); g.closePath(); g.fill(); g.fillStyle = '#10254B'; g.beginPath(); g.moveTo(-h * .48, -h * .1); g.lineTo(h * .54, -h * .1); g.quadraticCurveTo(h * .4, h * .1, h * .2, h * .1); g.lineTo(-h * .28, h * .1); g.closePath(); g.fill(); g.restore(); });
  // Oiseaux
  if (key !== 'nuit' && !o.still && H > 620) { g.strokeStyle = mixCol('#8FA6CF', P.nuit ? '#0F2450' : '#1A3A6B', k); g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const x = W * (-.1 + t * .045) + i * 17 - (i % 2) * 6; const y = hy * .84 + Math.abs(i - 2) * 7 + cam * .1 - t * 2; const f = Math.sin(t * 7 + i * .8) * 3.4; g.beginPath(); g.moveTo(x - 7, y - f); g.quadraticCurveTo(x - 3, y - 2, x, y); g.quadraticCurveTo(x + 3, y - 2, x + 7, y - f); g.stroke(); } }
  // Rivage
  const gy = (x) => pl.ground + cam * .34 + Math.pow((x - cx) / W, 2) * H * .06 * (land ? .8 : 1) - Math.sin(x / W * 5 + 1) * H * .004; const dark = '#0B1B38'; const rim = o.still ? '#2C4577' : mixCol('#2C4577', key === 'nuit' ? '#8FB0E6' : '#FFB878', up);
  const shore = (d) => { g.beginPath(); g.moveTo(-5, H + 5); for (let x = -5; x <= W + 5; x += 6) g.lineTo(x, gy(x) + d); g.lineTo(W + 5, H + 5); g.closePath(); g.fill(); };
  g.fillStyle = rim; shore(-1.4); q = g.createLinearGradient(0, pl.ground, 0, H); q.addColorStop(0, '#132B55'); q.addColorStop(.35, dark); q.addColorStop(1, '#081429'); g.fillStyle = q; shore(0);
  const ph = Math.min(H * .165, W * .29, 170);
  const palm = (dx, dy) => { if (o.still && W < 600) return; drawPalm(g, (land ? .09 : -.02) * W + dx, gy(0) + 8 + dy, H * (land ? .5 : H < 620 ? .23 : .3), land ? .07 : .2, t); drawPalm(g, (land ? .925 : 1.03) * W + dx, gy(W) + 10 + dy, H * (land ? .42 : H < 620 ? .2 : .26), land ? -.09 : -.24, t); };
  g.fillStyle = g.strokeStyle = rim; palm(0, -1.2); g.fillStyle = g.strokeStyle = dark; palm(0, 0);
  if (o.still) return;
  // Les membres : chacun marche vers sa place, puis les mains se joignent et se lèvent
  const n = land ? 9 : 7; const gap = Math.min(ph * .43, W * .92 / n); const L = FILM_FOLK.slice(0, n); const joined = easeIO(span01(t, 3.35, 3.95)); const raised = easeIO(span01(t, 3.95, 4.75));
  const pos = L.map((f, i) => { const s = i < (n - 1) / 2 ? -1 : i > (n - 1) / 2 ? 1 : (n % 4 === 3 ? -1 : 1); const X = cx + (i - (n - 1) / 2) * gap; const rank = Math.abs(i - (n - 1) / 2); const far = W / 2 + gap * 1.5; const e = span01(t, .5 + rank * .13, 2.95 + rank * .13); const go = 1 - Math.pow(1 - e, 1.7); const x = X + s * far * (1 - go); return { f, x, dir: -s, h: ph * f.h, dist: far * go, amp: e >= 1 ? 0 : Math.min(1, (1 - e) * 5, 1), y: gy(x) + 1.5 }; });
  const lift = raised * (1 + Math.sin(Math.max(0, t - 4.75) * 1.5) * .015);
  const handAt = (i, s) => {
    const p = pos[i]; const b = pos[i + s]; const w = Math.PI * p.dist / (.37 * p.h); const sw = [p.x + s * .1 * p.h + p.dir * Math.sin(w + (s > 0 ? 0 : Math.PI)) * .15 * p.amp * p.h, p.y - .43 * p.h];
    const lo = b ? p.y - .43 * (p.h + b.h) / 2 : sw[1]; const hi = b ? p.y - 1.1 * (p.h + b.h) / 2 : p.y - 1.1 * p.h; const jx = b ? (p.x + b.x) / 2 : p.x + s * (.12 + .1 * raised) * p.h; const jy = lo + (hi - lo) * lift;
    return [sw[0] + (jx - sw[0]) * joined, sw[1] + (jy - sw[1]) * joined];
  };
  const folk = (d) => pos.forEach((p, i) => drawFolk(g, p.f, p.x, p.y + d, p.h, Math.PI * p.dist / (.37 * p.h), p.amp, [handAt(i, -1), handAt(i, 1)].map((m) => [m[0], m[1] + d]), p.dir));
  g.fillStyle = g.strokeStyle = rim; folk(-1.5); g.fillStyle = g.strokeStyle = dark; folk(0);
  // Bandes de cinéma, qui s'ouvrent à la fin
  const bar = H * .085 * (1 - easeIO(span01(t, 4, 5))); if (bar > .5) { g.fillStyle = '#050C1A'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar); }
  const noir = 1 - span01(t, 0, .6); if (noir > 0) { g.globalAlpha = noir; g.fillStyle = '#050C1A'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
function fitCanvas(cv, q) { const W = cv.clientWidth; const H = cv.clientHeight; const w = Math.round(W * q); const h = Math.round(H * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); return [g, W, H]; }

/* Page de connexion : la même baie, avant le lever du jour */
function loginScene() { const cv = document.getElementById('lg-bay'); if (!cv || !cv.clientWidth) return; const [g, W, H] = fitCanvas(cv, Math.min(2, window.devicePixelRatio || 1)); g.clearRect(0, 0, W, H); drawFilm(g, W, H, 1, 'matin', { still: true }); }
window.addEventListener('resize', loginScene);

/* ---------- Le film ---------- */
function showWelcome() {
  const old = document.getElementById('welcome'); if (old) old.remove(); cancelAnimationFrame(FILM.raf); if (FILM_SND.now) musicStop(0);
  const key = filmHour(); const which = FILM.pick || filmOfDay(); const film = FILMS[which]; const nuit = which === 'baie' ? FILM_SKY[key].nuit : !!film.nuit; const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; const name = String(currentName());
  const el = document.createElement('div'); el.id = 'welcome'; el.className = 'welcome film' + (nuit ? ' nuit' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', L2('Bienvenue ', 'Byenvini ') + name);
  let n = 0; const word = (w) => '<span class="fw">' + [...w].map((c) => '<i style="--i:' + (n++) + '">' + esc(c) + '</i>').join('') + '</span>';
  el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="film-t">' + logoImg('welcome-logo') + '<div class="welcome-hello">' + L2('Bienvenue', 'Byenvini') + '</div>' +
    '<div class="welcome-name' + (name.length > 22 ? ' lg' : '') + '" data-raw aria-label="' + esc(name) + '"><span aria-hidden="true">' + name.split(' ').map(word).join(' ') + '</span></div>' +
    '<div class="welcome-meet">' + t('next_meeting') + '<b>' + esc(longDate(nextMeeting())) + ', ' + esc(SETTINGS.meeting_hour) + '</b></div></div>' +
    '<button class="btn film-go" data-close-welcome>' + L2('Entrer', 'Antre') + '</button><button class="film-skip" data-skip>' + L2('Passer', 'Sote') + '</button>' + (still ? '' : '<button class="film-snd" aria-label="' + musicLabel() + '">' + musicIcon() + '</button>');
  document.body.appendChild(el);
  const close = el.querySelector('[data-close-welcome]'); close.disabled = true; const cv = el.querySelector('canvas'); let q = Math.min(2, window.devicePixelRatio || 1); let at = still ? FILM.end : 0; let last = 0; let slow = 0;
  const place = () => { const pl = filmPlace(el.clientWidth, el.clientHeight); el.style.setProperty('--sy', pl.sy + 'px'); el.style.setProperty('--sr', pl.r + 'px'); };
  // Fin du film : le bouton « Entrer » devient le bouton actif du clavier
  const fin = () => { if (el.classList.contains('f2')) return; el.classList.add('f1', 'f2'); el.querySelector('[data-skip]').disabled = true; close.disabled = false; close.focus({ preventScroll: true }); };
  const paint = () => { const [g, W, H] = fitCanvas(cv, q); film.draw(g, W, H, at, key); if (at >= 4) el.classList.add('f1'); if (at >= FILM.end) fin(); };
  const tick = (now) => {
    if (!el.isConnected) return; const dt = last ? (now - last) / 1000 : 0; last = now; at += Math.min(dt, .05);
    // Téléphone lent : moins de points à dessiner, le film reste fluide
    if (dt > .03 && dt < .5 && ++slow > 10 && q > 1) { q = Math.max(1, q - .5); slow = 0; }
    paint(); if (at < FILM.calm && !still) FILM.raf = requestAnimationFrame(tick);
  };
  const skip = () => { if (at < FILM.end) { at = FILM.end; fin(); musicStop(1); } };
  const sizer = () => { if (!el.isConnected) { window.removeEventListener('resize', sizer); return; } place(); paint(); }; window.addEventListener('resize', sizer);
  el.filmAt = (x) => { cancelAnimationFrame(FILM.raf); at = x; paint(); };
  place(); if (!still) { FILM.raf = requestAnimationFrame(tick); musicStart(key, () => at); }
  // Couper ou remettre la musique : le choix est gardé sur l'appareil
  const snd = el.querySelector('.film-snd'); if (snd) snd.addEventListener('click', () => { const on = !musicOn(); store.rawSet(MUSIC_KEY, on ? 'wi' : 'non'); snd.innerHTML = musicIcon(); snd.setAttribute('aria-label', musicLabel()); if (on) musicStart(key, () => (at < FILM.end ? at : 4)); else musicStop(.25); });
  el.addEventListener('click', (e) => { if (!e.target.closest('[data-close-welcome],.film-snd')) skip(); });
  el.tabIndex = -1; el.focus({ preventScroll: true }); paint();
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape' || ((e.key === 'Enter' || e.key === ' ') && e.target === el)) { e.preventDefault(); if (at < FILM.end) skip(); else close.click(); } });
  // Le film reste sur sa dernière image jusqu'à ce que la personne touche « Entrer »
  close.addEventListener('click', () => {
    musicStop(.8); el.classList.add('out'); setTimeout(() => { cancelAnimationFrame(FILM.raf); el.remove(); }, 420);
    setTimeout(drainInbox, 440);
    if (typeof ONLINE !== 'undefined' && ONLINE.pendingRender) { ONLINE.pendingRender = false; setTimeout(render, 430); }
  }, { once: true });
}
