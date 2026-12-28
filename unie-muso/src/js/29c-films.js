/* =========================================================================
   Les autres films de bienvenue : lanternes, arbre de l'épargne, tap-tap. Même durée et même fin que la baie
   (29-welcome-film.js) : tout s'ouvre à 4 s, le logo se pose en haut, le nom dessous, la scène reste en bas.
   ========================================================================= */
const INK = '#0B1B38';
function skyFill(g, W, H, hy, stops) { const q = g.createLinearGradient(0, 0, 0, hy); stops.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(0, 0, W, H); }
function glowAt(g, x, y, R, rgb, a, mode) { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); q.addColorStop(.35, 'rgba(' + rgb + ',' + a * .4 + ')'); q.addColorStop(1, 'rgba(' + rgb + ',0)'); g.globalCompositeOperation = mode || 'screen'; g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over'; }
/* Bandes de cinéma et ouverture au noir, pour tous les films */
function filmFrame(g, W, H, t) { const bar = H * .085 * (1 - easeIO(span01(t, 4, 5))); g.fillStyle = '#050C1A'; if (bar > .5) { g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar); } const n = 1 - span01(t, 0, .6); if (n > 0) { g.globalAlpha = n; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
/* L'anneau de lumière et le disque qui devient le logo */
function filmDisc(g, pl, cx, t, col, k) {
  const b = span01(t, 4.05, 5.5); if (b > 0 && b < 1) { g.globalAlpha = (1 - b) * .6; g.strokeStyle = col; for (let i = 0; i < 2; i++) { g.lineWidth = 2.5 - i; g.beginPath(); g.arc(cx, pl.sy, pl.r * (1 + easeOut(clamp01(b * (1.1 - i * .25))) * (3.2 + i)), 0, 7); g.stroke(); } g.globalAlpha = 1; }
  if (k > 0) { g.globalAlpha = Math.min(1, k * 1.4); g.fillStyle = col; g.beginPath(); g.arc(cx, pl.sy, pl.r * (.3 + .7 * easeOut(k)), 0, 7); g.fill(); g.globalAlpha = 1; }
}
/* Une rangée de membres : x(i), sol(x), h = taille, up = bras levés 0..1, join = mains jointes 0..1 */
function folkRow(g, list, h, up, join, rim) {
  const hand = (i, s) => { const p = list[i]; const b = list[i + s]; const ok = b && Math.abs(b.x - p.x) < h * .75; const low = [p.x + s * (.1 * p.h) + p.dir * Math.sin(p.w + (s > 0 ? 0 : Math.PI)) * .15 * p.amp * p.h, p.y - .43 * p.h]; const jx = ok ? (p.x + b.x) / 2 : p.x + s * (.13 + .09 * up) * p.h; const mh = ok ? (p.h + b.h) / 2 : p.h; const jy = p.y - (.43 + .67 * up) * mh; return [low[0] + (jx - low[0]) * join, low[1] + (jy - low[1]) * join]; };
  [[rim, -1.4], [INK, 0]].forEach(([c, d]) => { g.fillStyle = g.strokeStyle = c; list.forEach((p, i) => drawFolk(g, p.f, p.x, p.y + d, p.h, p.w, p.amp, [hand(i, -1), hand(i, 1)].map((m) => [m[0], m[1] + d]), p.dir)); });
}

/* ---------- Les lanternes ---------- */
const LAMP = { pic: null, heart: null };
/* Points d'un cœur, à distance égale */
function heartPoints(n) { if (LAMP.heart) return LAMP.heart; const P = []; for (let i = 0; i <= 600; i++) { const u = i / 600 * Math.PI * 2; P.push([16 * Math.pow(Math.sin(u), 3), -(13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u))]); } const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let j = 0; LAMP.heart = [...Array(n).keys()].map((k) => { while (D[j] < D[600] * k / n) j++; return P[j]; }); return LAMP.heart; }
function lampPic() {
  if (LAMP.pic) return LAMP.pic; const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); glowAt(g, 80, 80, 80, '255,150,60', .62, 'source-over');
  const q = g.createLinearGradient(0, 50, 0, 112); q.addColorStop(0, '#E8720F'); q.addColorStop(.55, '#FFB04D'); q.addColorStop(1, '#FFF0C0'); g.fillStyle = q; g.beginPath(); g.moveTo(66, 108); g.quadraticCurveTo(54, 78, 60, 58); g.quadraticCurveTo(80, 44, 100, 58); g.quadraticCurveTo(106, 78, 94, 108); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(150,60,0,.35)'; g.lineWidth = 1.4; [72, 80, 88].forEach((x) => { g.beginPath(); g.moveTo(x, 107); g.quadraticCurveTo(x + (x - 80) * .7, 78, x + (x - 80) * .35, 52); g.stroke(); }); g.fillStyle = '#7A3300'; g.fillRect(67, 107, 26, 3); return (LAMP.pic = c);
}
function drawLamps(g, W, H, t) {
  const pl = filmPlace(W, H); const cx = W / 2; const land = W > H; const cam = (1 - easeIO(span01(t, 0, 3.2))) * H * .16; const hy = H * .69 + cam * .5; const lit = easeIO(span01(t, 1, 4));
  skyFill(g, W, H, hy, [[0, '#050E26'], [.45, '#0E2148'], [.8, '#1E3868'], [1, '#3B4F7E']]);
  for (let i = 0; i < 130; i++) { g.globalAlpha = (.3 + .7 * dice(i + 50)) * (.65 + .35 * Math.sin(t * 2 + i * 1.7)); g.fillStyle = '#fff'; g.beginPath(); g.arc(dice(i) * W, dice(i + 300) * hy * .92 + cam * .1 - 8, .5 + dice(i + 90) * 1.1, 0, 7); g.fill(); } g.globalAlpha = 1;
  glowAt(g, cx, hy, Math.min(Math.max(W * .6, H * .36), H * .6), '255,140,66', .24 * lit);
  // Les mornes et la ville qui s'allume
  [['#23406F', .12, .02, 2.2], ['#172F5A', .1, .14, 5.1]].forEach(([c, a, op, s], i) => { g.fillStyle = c; drawRidge(g, W, hy + i * H * .025, H * a * (land ? 1.3 : 1), s, op, 0); });
  g.fillStyle = '#122650'; g.fillRect(0, hy + H * .024, W, H);
  const nb = land ? 34 : 22; for (let i = 0; i < nb; i++) { const row = i % 3; const s = H * (.018 + row * .006); const x = (dice(i + 700) * 1.1 - .05) * W; const y = hy + H * (.03 + row * .026 + .012 * Math.sin(x / W * 6)) + cam * .1; const w = s * (1.2 + dice(i + 710) * .7); g.fillStyle = ['#1B3463', '#152B55', '#102247'][row]; g.fillRect(x - w / 2, y - s, w, s * 1.6); g.beginPath(); g.moveTo(x - w * .62, y - s); g.lineTo(x, y - s * 1.75); g.lineTo(x + w * .62, y - s); g.fill(); const on = span01(t, .5 + dice(i + 720) * 2, .8 + dice(i + 720) * 2); if (on > 0) { g.globalAlpha = on * (.8 + .2 * Math.sin(t * 3 + i)); g.fillStyle = '#FFC46B'; const k = s * .3; g.fillRect(x - w * .26, y - s * .6, k, k * 1.25); if (dice(i + 730) > .4) g.fillRect(x + w * .1, y - s * .6, k, k * 1.25); g.globalAlpha = 1; } }
  // La lumière des lanternes derrière les membres
  glowAt(g, cx, pl.ground + cam * .55 - H * .05, Math.min(Math.max(W * .6, H * .2), H * .42), '255,150,80', .12 + .2 * lit);
  // Rivage et membres
  const gy = (x) => pl.ground + cam * .55 + Math.pow((x - cx) / W, 2) * H * .06; const shore = (c, d) => { g.fillStyle = c; g.beginPath(); g.moveTo(-5, H + 5); for (let x = -5; x <= W + 5; x += 8) g.lineTo(x, gy(x) + d); g.lineTo(W + 5, H + 5); g.fill(); };
  shore('#C9783A', -1.3); shore('#091630', 0);
  const n = land ? 9 : 7; const ph = Math.min(H * .15, W * .27, 160); const gap = Math.min(ph * .46, W * .93 / n); const up = easeIO(span01(t, .7, 1.7)); const drop = i => 1.7 + Math.abs(i - (n - 1) / 2) * .1;
  const row = FILM_FOLK.slice(0, n).map((f, i) => { const x = cx + (i - (n - 1) / 2) * gap; return { f, x, y: gy(x) + 1.5, h: ph * f.h, w: 0, amp: 0, dir: i < n / 2 ? 1 : -1 }; });
  // Bras levés vers la lanterne, puis tendus vers le ciel
  [['#F0995A', -1.4], [INK, 0]].forEach(([c, d]) => { g.fillStyle = g.strokeStyle = c; row.forEach((p, i) => { const o = easeOut(span01(t, drop(i), drop(i) + .6)); const hx = (.07 + .13 * o) * p.h; const hyy = p.y + d - (.5 + .6 * up) * p.h; drawFolk(g, p.f, p.x, p.y + d, p.h, 0, 0, [[p.x - hx, hyy], [p.x + hx, hyy]], p.dir); }); });
  // Lanternes : elles montent, dessinent un cœur, puis se rejoignent
  const pic = lampPic(); const total = 45; const hs = Math.min(W * .37, H * .2) / 16; const hcy = H * .37;
  const put = (x, y, s, a) => { if (a <= .01) return; g.globalAlpha = a; g.drawImage(pic, x - s / 2, y - s / 2, s, s); };
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1; const v = H * (.035 + .02 * dice(i + 810)); const y0 = hy - H * .02 + dice(i + 820) * H * .05; const born = 1 + dice(i + 830) * 3; const run = Math.max(0, t - born); const y = y0 - run * v * 1.6; const x = cx + side * W * ((land ? .22 : .3) + dice(i + 840) * (land ? .28 : .19)) + Math.sin(t * .7 + i) * 6; put(x, y, H * (.032 + .03 * dice(i + 850)), Math.min(1, run * 1.5) * clamp01((y + 20) / (H * .1)) * .85); }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < total; i++) {
    const own = i < n; const born = own ? drop(i) : 1.1 + dice(i + 900) * 1.5; const run = Math.max(0, t - born); if (!own && !run) continue;
    const sx = own ? row[i].x : dice(i + 910) * W; const sy = own ? row[i].y - (.5 + .6 * up) * row[i].h - H * .018 : hy; const fx = sx + Math.sin(t * 1.1 + i) * 5 * Math.min(1, run); const fy = sy - Math.pow(run, 1.35) * H * .115;
    const [ux, uy] = heartPoints(total)[(i * 7) % total]; const tx = cx + ux * hs; const ty = hcy + uy * hs; const m = easeIO(span01(t, 2.3 + dice(i + 920) * .25, 3.3 + dice(i + 930) * .2)); const j = Math.pow(span01(t, 3.8, 4.35), 2);
    let x = fx + (tx - fx) * m; let y = fy + (ty - fy) * m; x += (cx - x) * j; y += (pl.sy - y) * j; put(x, y, H * (own ? .075 : .06) * (1 - .22 * m) * (1 - .8 * j), (own ? up : Math.min(1, run * 3)) * (1 - span01(t, 4.3, 4.45)));
  }
  g.globalAlpha = 1; const k = span01(t, 4, 4.5); if (k > 0) glowAt(g, cx, pl.sy, pl.r * (1.7 + 1.2 * easeOut(k)), '255,150,70', .7 * k); filmDisc(g, pl, cx, t, '#FFE2B0', k); filmFrame(g, W, H, t);
}

/* ---------- L'arbre de l'épargne ---------- */
const TREE = { parts: null, leaves: null };
const LEAF = ['#E8650A', '#F28A2E', '#FFB554', '#C24E00', '#2F6FC4', '#1A4A8F', '#5E95DC'];
function growTree() {
  if (TREE.parts) return; const P = []; const F = []; let id = 0;
  const go = (x, y, a, len, w, deep, t0) => { const n = ++id; const bend = (dice(n + 5) - .5) * .35; const x2 = x + Math.cos(a) * len; const y2 = y + Math.sin(a) * len; const mx = x + Math.cos(a + bend) * len * .55; const my = y + Math.sin(a + bend) * len * .55; const t1 = t0 + .13 + len * .55; P.push([x, y, mx, my, x2, y2, w, t0, t1]);
    if (deep <= 3) for (let i = 0; i < (deep ? 3 : 9); i++) { const r = (deep ? .05 : .085) * Math.sqrt(dice(n * 7 + i)); const q = dice(n * 11 + i) * 6.28; F.push([x2 + Math.cos(q) * r * 1.3, y2 + Math.sin(q) * r, dice(n * 13 + i) * 3.14, .017 + dice(n * 17 + i) * .014, LEAF[Math.floor(dice(n * 19 + i) * LEAF.length)], t1]); }
    if (!deep) return; const k = deep > 4 ? 3 : 2; for (let i = 0; i < k; i++) { const sp = k === 3 ? (i - 1) * .72 : (i ? .42 : -.42); let na = a + sp + (dice(n * 3 + i) - .5) * .3; na = Math.max(-Math.PI + .12, Math.min(-.12, na)); go(x2, y2, na, len * (.7 + dice(n * 5 + i) * .13), w * .66, deep - 1, t1 - .04); } };
  go(0, 0, -Math.PI / 2, .3, .075, 5, 0); const top = Math.min(...F.map((f) => f[1])); const end = Math.max(...F.map((f) => f[5]));
  TREE.parts = P.map((p) => [...p.slice(0, 7).map((v) => v / -top), p[7] / end, p[8] / end]); TREE.leaves = F.map((f) => [f[0] / -top, f[1] / -top, f[2], f[3] / -top, f[4], f[5] / end]).sort((a, b) => dice(a[0] * 99) - dice(b[0] * 99));
}
function coin(g, x, y, r, turn) { const w = Math.max(.12, Math.abs(Math.cos(turn))); g.fillStyle = '#C26A12'; g.beginPath(); g.ellipse(x + r * .1, y, r * w, r, 0, 0, 7); g.fill(); g.fillStyle = '#FFC24D'; g.beginPath(); g.ellipse(x, y, r * w, r, 0, 0, 7); g.fill(); g.strokeStyle = '#E08E1F'; g.lineWidth = r * .13; g.beginPath(); g.ellipse(x, y, r * w * .7, r * .7, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(x - r * w * .3, y - r * .35, r * w * .16, r * .26, .5, 0, 7); g.fill(); }
function drawTree(g, W, H, t) {
  growTree(); const pl = filmPlace(W, H); const cx = W / 2; const land = W > H; const back = easeIO(span01(t, 2.7, 4.2)); const S = (land ? 1.7 : 2.15) - (land ? .7 : 1.15) * back; const gr = pl.ground; const base = gr + (1 - back) * H * .035; const day = span01(t, 0, 3); const Y = (y) => base + (y - gr) * S; const X = (x) => cx + (x - cx) * S;
  skyFill(g, W, H, gr, [[0, mixCol('#7FA6DC', '#8FBAF0', day)], [.4, mixCol('#D9DDE8', '#DCE9FA', day)], [.74, mixCol('#F3CDA6', '#FBEBDB', day)], [1, mixCol('#EE9C5B', '#FFC88F', day)]]);
  glowAt(g, cx, Y(gr - H * .06), Math.max(W, H * .6), '255,190,110', .5, 'source-over');
  // Collines au loin
  [['#AFC2E2', .1, 0, 1.2, .985], ['#7D9ACB', .07, .1, 3.4, 1]].forEach(([c, a, op, s, d]) => { g.fillStyle = c; drawRidge(g, W, Y(gr * d) + 6, H * a * S * (land ? 1.4 : 1), s, op, 0); });
  // Sol
  const gy = (x) => gr + Math.pow((x - cx) / W, 2) * H * .05; const land2 = (c, d) => { g.fillStyle = c; g.beginPath(); g.moveTo(-5, H + 5); for (let x = -5; x <= W + 5; x += 8) g.lineTo(x, Y(gy(cx + (x - cx) / S)) + d); g.lineTo(W + 5, H + 5); g.fill(); }; land2('#FFB066', -1.6); const q = g.createLinearGradient(0, gr, 0, H); q.addColorStop(0, '#16305E'); q.addColorStop(1, '#081429'); land2(q, 0);
  // La pièce tombe et entre dans la terre
  const fall = span01(t, .25, .95); const TH = H * (land ? .33 : .255); if (fall < 1) coin(g, cx + Math.sin(fall * 5) * 7, -20 + (Y(gr) + 20) * fall * fall, H * .024, t * 9);
  const pop = span01(t, .92, 1.7); if (pop > 0 && pop < 1) { g.globalAlpha = 1 - pop; for (let i = 0; i < 14; i++) { const a = -Math.PI * (.08 + .84 * i / 13); const d = easeOut(pop) * H * .075 * (.6 + dice(i + 40)); g.fillStyle = i % 2 ? '#FFC24D' : '#E8650A'; g.beginPath(); g.arc(cx + Math.cos(a) * d, Y(gr) + Math.sin(a) * d + pop * pop * 22, 2.4, 0, 7); g.fill(); } g.globalAlpha = 1; }
  // L'arbre
  const grow = easeOut(span01(t, .95, 3.1)) * 1.02; const u = TH * S; const by = Y(gr) + 3; const wind = (y) => Math.sin(t * 1.1 + y * 3) * .006 * -y; g.lineCap = 'round'; g.strokeStyle = '#13264A';
  TREE.parts.forEach(([x, y, mx, my, x2, y2, w, a, b]) => { const p = span01(grow, a, b); if (!p) return; const v = 1 - p; const ex = v * v * x + 2 * v * p * mx + p * p * x2; const ey = v * v * y + 2 * v * p * my + p * p * y2; const qx = x + (mx - x) * p; const qy = y + (my - y) * p; g.lineWidth = Math.max(.8, w * u * (.35 + .65 * Math.min(1, grow * 1.1))); g.beginPath(); g.moveTo(cx + (x + wind(y)) * u, by + y * u); g.quadraticCurveTo(cx + (qx + wind(qy)) * u, by + qy * u, cx + (ex + wind(ey)) * u, by + ey * u); g.stroke(); });
  if (grow > .1) { g.fillStyle = '#13264A'; g.beginPath(); g.moveTo(cx - .085 * u * grow, by + 2); g.quadraticCurveTo(cx - .03 * u, by - .02 * u, cx - .03 * u * grow, by - .1 * u * grow); g.lineTo(cx + .03 * u * grow, by - .1 * u * grow); g.quadraticCurveTo(cx + .03 * u, by - .02 * u, cx + .085 * u * grow, by + 2); g.fill(); }
  TREE.leaves.forEach(([x, y, r, s, c, a], i) => { const p = easeOut(span01(grow, a - .04, a + .06)) * span01(t, 1.3, 1.5); if (!p) return; const z = s * u * p; g.fillStyle = c; g.beginPath(); g.ellipse(cx + (x + wind(y) * 1.4) * u, by + y * u + Math.sin(t * 2 + i) * .5, z * 1.25, z * .72, r + Math.sin(t * 1.6 + i) * .12, 0, 7); g.fill(); });
  // Les fruits de l'épargne
  TREE.leaves.filter((_f, i) => i % Math.floor(TREE.leaves.length / 11) === 0).slice(0, 11).forEach(([x, y], i) => { const p = easeOut(span01(t, 2.9 + i * .06, 3.3 + i * .06)); if (p) coin(g, cx + (x + wind(y)) * u, by + (y + .035) * u, .032 * u * p, Math.sin(t * 1.3 + i) * .7); });
  // Quelques feuilles s'envolent
  for (let i = 0; i < 9; i++) { const L = (t * .12 + dice(i + 60)) % 1; if (t < 3) break; const x = cx + (dice(i + 61) - .5) * u * 1.3 + Math.sin(L * 9 + i) * 14 + L * 40; const y = by - u * (.75 - L * .75); g.globalAlpha = Math.min(1, (1 - L) * 4, L * 6, t - 3); g.fillStyle = LEAF[i % LEAF.length]; g.beginPath(); g.ellipse(x, y, 4.4, 2.4, L * 11 + i, 0, 7); g.fill(); } g.globalAlpha = 1;
  // Les membres viennent sous l'arbre
  const n = land ? 8 : 6; const ph = H * (land ? .17 : .118); const gap = Math.min(ph * .47, W * .9 / (n + 1)); const row = []; for (let i = 0; i < n; i++) { const s = i < n / 2 ? -1 : 1; const rank = s < 0 ? n / 2 - 1 - i : i - n / 2; const e = span01(t, 2 + rank * .12, 3.7 + rank * .12); const go = 1 - Math.pow(1 - e, 1.7); const f = FILM_FOLK[(i + 1) % FILM_FOLK.length]; const far = W * .62; const x = cx + s * (gap * (rank + .85)) + s * far * (1 - go); row.push({ f, x: X(x), y: Y(gy(x)) + 1.5, h: ph * f.h * S, w: Math.PI * far * go / (.37 * ph * f.h), amp: e >= 1 ? 0 : Math.min(1, (1 - e) * 5), dir: -s }); }
  const jn = easeIO(span01(t, 3.6, 4.1)); const up = easeIO(span01(t, 4, 4.8)); folkRow(g, row, ph * S * 1.0, up, jn, '#FFB878');
  // De la lumière monte de l'arbre jusqu'au logo
  for (let i = 0; i < 26; i++) { const p = span01(t, 3.35 + dice(i + 71) * .5, 4.15 + dice(i + 72) * .4); if (p <= 0 || p >= 1) continue; const e = easeIO(p); const x0 = cx + (dice(i + 73) - .5) * u; const y0 = by - u * (.55 + .4 * dice(i + 74)); g.globalAlpha = Math.sin(Math.PI * p); g.fillStyle = i % 3 ? '#FFC24D' : '#fff'; g.beginPath(); g.arc(x0 + (cx - x0) * e + Math.sin(p * 6 + i) * 12, y0 + (pl.sy - y0) * e, 3, 0, 7); g.fill(); } g.globalAlpha = 1;
  const k = span01(t, 4, 4.5); if (k > 0) glowAt(g, cx, pl.sy, pl.r * 2.8, '255,228,190', .8 * k); filmDisc(g, pl, cx, t, '#FFF1D6', k); filmFrame(g, W, H, t);
}

/* ---------- Le tap-tap ---------- */
function boxR(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/* Dessin sur 200 x 120, roues au sol à y = 0, avant vers la droite */
function drawBus(g, t, wheel, wave, name) {
  const R = (x, y, w, h, c, r) => { g.fillStyle = c; if (r) { boxR(g, x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); }; const C = { n: '#1A3A6B', o: '#E8650A', y: '#FFC24D', r: '#C62828', s: '#5EA0E6', w: '#FFFFFF' };
  g.fillStyle = 'rgba(6,16,38,.35)'; g.beginPath(); g.ellipse(0, 1.5, 104, 5, 0, 0, 7); g.fill();
  const jog = wheel.move * Math.sin(t * 17) * .8; g.save(); g.translate(0, jog);
  // Bagages sur le toit
  R(-84, -111, 26, 13, '#8A4B1E', 3); R(-82, -107, 22, 2, '#C98645'); R(-54, -115, 19, 17, C.r, 4); R(-54, -108, 19, 3, C.y); g.fillStyle = '#C98645'; g.beginPath(); g.ellipse(-18, -102, 14, 9, 0, Math.PI, 0); g.fill(); [[-26, '#E8650A'], [-18, '#FFC24D'], [-10, '#E8650A'], [-22, '#C62828'], [-14, '#FFC24D']].forEach(([x, c], i) => { g.fillStyle = c; g.beginPath(); g.arc(x, i > 2 ? -114 : -110, 4.6, 0, 7); g.fill(); }); R(4, -110, 22, 12, C.s, 5); R(13.5, -110, 3, 12, C.n);
  // Caisse
  R(-98, -86, 142, 66, C.o, 5); R(-98, -52, 142, 3, C.y); R(-98, -26, 142, 6, C.n); g.fillStyle = C.s; g.fillRect(-98, -49, 142, 23);
  // Fenêtres avec les membres
  for (let i = 0; i < 4; i++) { const x = -92 + i * 33.5; R(x, -83, 30, 30, C.w, 9); g.save(); boxR(g, x + 1.8, -81.2, 26.4, 27, 7.5); g.clip(); R(x, -83, 30, 32, '#FFE2B4'); const cx = x + 15; const f = FILM_FOLK[[0, 1, 5, 4][i]]; const b = Math.sin(t * 6 + i * 2) * .7 * (wheel.move + wave * .6); g.fillStyle = g.strokeStyle = '#14284F'; g.save(); g.translate(0, b); drawFolk(g, f, cx - 3.5, 23 + (f.h - 1) * 40, 104, 0, 0, [[cx - 18, -40], [cx + 11, -40]], 1); g.restore(); g.restore(); }
  if (wave > 0) [0, 1, 2, 3].forEach((i) => { const x = -92 + i * 33.5 + 23.2; const a = Math.sin(t * 7 + i * 1.4) * .2; g.save(); g.translate(x, -55); g.rotate(a - .03); g.strokeStyle = '#14284F'; g.fillStyle = '#14284F'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -17 * wave); g.stroke(); g.beginPath(); g.arc(0, -18.5 * wave, 3, 0, 7); g.fill(); g.restore(); });
  // Toit et frise
  R(-103, -97, 152, 12, C.n, 5); for (let i = 0; i < 19; i++) { g.fillStyle = [C.y, C.w, C.r][i % 3]; g.beginPath(); g.arc(-98.5 + i * 8, -85.5, 4, 0, Math.PI); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.w; g.font = "800 8.6px 'Plus Jakarta Sans',sans-serif"; g.fillText(name, -27, -91.2);
  // Peinture : proverbe entre deux soleils, losanges
  g.fillStyle = C.n; g.font = "800 9.6px 'Plus Jakarta Sans',sans-serif"; g.fillText('Men anpil, chay pa lou', -27, -37);
  [-88, 34].forEach((x) => { g.fillStyle = C.y; for (let i = 0; i < 10; i++) { g.save(); g.translate(x, -37.5); g.rotate(i * .628); g.beginPath(); g.moveTo(-1.8, -5); g.lineTo(0, -9.6); g.lineTo(1.8, -5); g.fill(); g.restore(); } g.fillStyle = C.r; g.beginPath(); g.arc(x, -37.5, 4.8, 0, 7); g.fill(); g.fillStyle = C.w; g.beginPath(); g.arc(x, -37.5, 1.9, 0, 7); g.fill(); });
  for (let i = 0; i < 17; i++) { g.fillStyle = i % 2 ? C.y : C.w; g.save(); g.translate(-93 + i * 8.3, -23); g.rotate(.785); g.fillRect(-1.7, -1.7, 3.4, 3.4); g.restore(); }
  // Cabine
  g.fillStyle = C.r; g.beginPath(); g.moveTo(44, -20); g.lineTo(44, -88); g.lineTo(62, -88); g.quadraticCurveTo(67, -88, 69, -82); g.lineTo(77, -55); g.lineTo(94, -50); g.quadraticCurveTo(99, -48, 99, -42); g.lineTo(99, -20); g.closePath(); g.fill();
  g.fillStyle = '#DCEBFD'; g.beginPath(); g.moveTo(49, -56); g.lineTo(49, -80); g.lineTo(60, -80); g.quadraticCurveTo(63, -80, 64, -77); g.lineTo(71, -56); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = g.strokeStyle = '#14284F'; drawFolk(g, FILM_FOLK[5], 56, 24, 100, 0, 0, [[69, -52], [66, -50]], 1); g.restore();
  R(44, -52, 34, 3, C.y); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; boxR(g, 48, -47, 24, 23, 3); g.stroke(); g.fillStyle = C.y; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 3 : 7; g.lineTo(60 + Math.cos(a) * r, -35 + Math.sin(a) * r); } g.closePath(); g.fill();
  R(92, -43, 7.5, 9, '#FFF2C4', 3); R(90, -25, 14, 6, '#C8D3E6', 2.5); R(-104, -25, 8, 6, '#C8D3E6', 2.5); R(-98, -20, 197, 4, '#0E2148'); g.restore();
  // Roues
  [-62, 74].forEach((x) => { g.fillStyle = '#0B1730'; g.beginPath(); g.arc(x, -13, 14, 0, 7); g.fill(); g.save(); g.translate(x, -13); g.rotate(wheel.a); g.fillStyle = C.y; g.beginPath(); g.arc(0, 0, 7.6, 0, 7); g.fill(); g.fillStyle = C.r; for (let i = 0; i < 5; i++) { g.rotate(1.2566); g.beginPath(); g.ellipse(0, -4.6, 1.5, 2.7, 0, 0, 7); g.fill(); } g.fillStyle = C.w; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill(); g.restore(); });
}
function drawTaptap(g, W, H, t) {
  const pl = filmPlace(W, H); const cx = W / 2; const land = W > H; const day = easeIO(span01(t, 0, 3.4)); const run = t < 3.3 ? 1 - Math.pow(1 - t / 3.3, 2.1) : 1; const bw = Math.min(W * .9, H * (land ? .62 : .5)); const s = bw / 206; const far = bw * 4.6; const off = far * run; const hy = H * .6; const road = pl.ground + H * .012;
  skyFill(g, W, H, hy, [[0, mixCol('#2E66B8', '#3E86DA', day)], [.5, mixCol('#8FB6E8', '#A3CDF6', day)], [.85, mixCol('#FBD9B4', '#E9F3FD', day)], [1, mixCol('#FFC183', '#FFF1D8', day)]]);
  // Soleil : il arrive avec le tap-tap et prend la place du logo
  const up = easeIO(span01(t, .3, 4)); const sy = hy * .8 + (pl.sy - hy * .8) * up; glowAt(g, cx, sy, Math.max(W, H * .55) * .8, '255,224,160', .7); g.fillStyle = '#FFE9B8'; g.beginPath(); g.arc(cx, sy, pl.r * (.6 + .4 * up), 0, 7); g.fill(); const b = span01(t, 4.05, 5.5); if (b > 0 && b < 1) filmDisc(g, pl, cx, t, '#FFF0CC', 0);
  for (let i = 0; i < 5; i++) { const w = (land ? .2 : .42) * W * (.6 + dice(i + 7) * .6); const x = ((dice(i + 21) * 1.5 * W - off * .03 - t * 4) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * .25; const y = hy * [.1, .24, .72, .82, .9][i]; g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); for (let j = 0; j < 5; j++) { const u = j / 4 - .5; g.moveTo(x + u * w, y); g.ellipse(x + u * w * .8, y - (j % 2) * w * .025, w * (.3 - Math.abs(u) * .18), w * .045 * (1 - Math.abs(u) * .8), 0, 0, 7); } g.fill(); }
  // Mornes, mer et maisons peintes qui défilent
  [['#A9C0E6', .12, 1.4, .05], ['#6F8FC6', .085, 4.1, .1]].forEach(([c, a, sd, k]) => { g.fillStyle = c; drawRidge(g, W, hy + 1, H * a * (land ? 1.4 : 1), sd + off * k / W * 2, -.6, 0); });
  let q = g.createLinearGradient(0, hy, 0, road); q.addColorStop(0, '#8DBBEC'); q.addColorStop(.5, '#3B78C2'); q.addColorStop(1, '#2A5C9F'); g.fillStyle = q; g.fillRect(0, hy, W, road - hy); g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 30; i++) { const y = hy + 3 + dice(i + 400) * H * .06; g.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.6 + i)); g.fillRect((dice(i + 500) * W * 1.2 - off * .12 % W + W * 2) % (W * 1.2) - 20, y, 8 + dice(i + 600) * 16, 1.2); } g.globalAlpha = 1;
  const gnd = road - H * .055; g.fillStyle = '#F2C48D'; g.fillRect(0, gnd, W, H); g.fillStyle = '#E5AC6C'; g.fillRect(0, gnd, W, 2);
  const step = H * .15; const wide = step * 12; for (let i = 0; i < 12; i++) { const x = (((i * step + dice(i + 30) * step * .3 - off * .38) % wide) + wide) % wide - step; if (x > W + step) continue; if (i % 3 === 2) { g.fillStyle = g.strokeStyle = '#1D3B6E'; drawPalm(g, x, gnd + 5, H * .19, .08, t); continue; } const w = step * .66; const h = H * (.055 + .02 * dice(i + 31)); const c = [['#F6A04D', '#C24E00'], ['#7FB0EA', '#1A3A6B'], ['#FFF4E2', '#C62828'], ['#FFD27A', '#1A3A6B']][i % 4]; g.fillStyle = c[0]; g.fillRect(x, gnd - h + 4, w, h); g.fillStyle = c[1]; g.beginPath(); g.moveTo(x - w * .1, gnd - h + 5); g.lineTo(x + w * .5, gnd - h * 1.6); g.lineTo(x + w * 1.1, gnd - h + 5); g.fill(); g.fillRect(x + w * .4, gnd - h * .55 + 4, w * .2, h * .55); g.fillRect(x + w * .12, gnd - h * .62 + 4, w * .17, h * .26); g.fillRect(x + w * .71, gnd - h * .62 + 4, w * .17, h * .26); }
  // Route
  g.fillStyle = '#21365F'; g.fillRect(0, road - H * .018, W, H); q = g.createLinearGradient(0, road + H * .02, 0, H); q.addColorStop(0, 'rgba(8,20,41,0)'); q.addColorStop(.5, '#0A1833'); q.addColorStop(1, '#081429'); g.fillStyle = q; g.fillRect(0, road, W, H - road); g.fillStyle = '#FFC24D'; for (let i = -1; i < W / 56 + 2; i++) g.fillRect(i * 56 - (off % 56), road + H * .027, 30, 3.2);
  // Le tap-tap entre par la gauche, puis reste au milieu pendant que le décor défile
  const enter = easeOut(span01(t, .15, 1.5)); const x = cx - (1 - enter) * (W / 2 + bw * .6); const move = t < 3.3 ? clamp01((1 - run) * 4) : 0; const nod = t > 3.1 ? Math.sin((t - 3.1) * 11) * Math.exp(-(t - 3.1) * 3.6) * .016 : 0;
  if (move > .05) for (let i = 0; i < 9; i++) { const L = (t * 1.6 + i / 9) % 1; g.globalAlpha = (1 - L) * .4 * move; g.fillStyle = '#F4D3AA'; g.beginPath(); g.arc(x - bw * .5 - L * bw * .4, road - 4 - L * 16 - dice(i) * 6, 4 + L * 15, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.save(); g.translate(x, road + H * .006); g.rotate(nod); g.scale(s, s); drawBus(g, t, { a: (off + x) / (14 * s), move }, easeOut(span01(t, 3.5, 4.1)), musoName()); g.restore();
  // Papillotes de fête quand il s'arrête
  if (t > 3.7) for (let i = 0; i < 46; i++) { const a = -Math.PI * (.12 + .76 * dice(i + 210)); const v = H * (.32 + .3 * dice(i + 220)); const T = t - 3.7 - dice(i + 230) * .25; if (T <= 0 || T > 4.5) continue; const dr = 1 - Math.exp(-T * 1.7); const px = cx + Math.cos(a) * v * dr * (land ? 1.2 : .75) + Math.sin(T * 3 + i) * 6; const py = road - bw * .5 + Math.sin(a) * v * dr + T * T * H * .035; g.globalAlpha = clamp01((3.4 - T) * .9); g.fillStyle = ['#E8650A', '#FFC24D', '#1A3A6B', '#C62828', '#fff'][i % 5]; g.save(); g.translate(px, py); g.rotate(T * 5 + i); g.fillRect(-3.4, -1.7 * Math.abs(Math.cos(T * 6 + i)) - .4, 6.8, 3.4 * Math.abs(Math.cos(T * 6 + i)) + .8); g.restore(); } g.globalAlpha = 1;
  filmFrame(g, W, H, t);
}
const FILMS = { baie: { draw: drawFilm }, lanternes: { draw: drawLamps, nuit: true }, arbre: { draw: drawTree }, taptap: { draw: drawTaptap } };
