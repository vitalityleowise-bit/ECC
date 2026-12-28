/* =========================================================================
   Le détail d'un membre : son nom, chaque cotisation mois par mois, chaque amende, ce qui est déjà payé, son prêt.
   Aucun calcul nouveau : mêmes chiffres que dueNow (10-design.js). Le total est celui de « Total à verser ».
   ========================================================================= */
/* Chaque amende une par une : [clé, texte, date, montant] */
function fineList(s) {
  const day = (d) => dayMonth(d);
  return s.cotMonths.filter((x) => x.late).map((x) => ['cot', L2('Cotisation en retard, ', 'Kotizasyon an reta, ') + monthNames([x.meet]), x.meet, num(RULES.amende_cot_retard)])
    .concat(s.attendance.filter((a) => !a.motive && ((a.type === 'retard' && a.valid) || a.type === 'absence')).map((a) => (a.type === 'absence' ? ['abs', L2('Absence, réunion du ', 'Absans, reyinyon ') + day(a.date), a.date, num(RULES.amende_absence)] : ['ret', L2('Retard, réunion du ', 'Reta, reyinyon ') + day(a.date), a.date, num(RULES.amende_retard_reunion)])))
    .filter((x) => x[3]).sort((a, b) => a[2] - b[2]);
}
/* Chaque mois de cotisation, jusqu'à la prochaine réunion. Les versements couvrent les plus anciens d'abord. */
function cotList(s) {
  const start = parseD(RULES.mutuelle_start); const n = monthsDue() + (s.member.statut === 'Inactif' ? 0 : 1);
  return Array.from({ length: n }, (_, i) => { const paid = round2(Math.min(COT(), Math.max(0, s.total - i * COT()))); return { d: new Date(start.getFullYear(), start.getMonth() + i, 1), paid, left: round2(COT() - paid), next: i === monthsDue() }; });
}
/* Les amendes d'un membre qui en a déjà payé une partie : le compte entier, puis ce qui est payé (« 200 − 114 »), jamais un reste sans explication */
function finePaidText(s) { return s.amendesDues && s.amendesPaid ? fmt(s.amendeRetard + s.amendeAbs) + ' − ' + fmt(s.amendesPaid) + L2(' déjà payé', ' ki peye deja') : ''; }
/* Le contenu, une seule fois pour l'écran et pour l'image : [titre, lignes [texte, petit texte, montant, genre], texte du reste, reste] */
function dueSections(s) {
  const fines = fineList(s); const out = [[L2('Cotisations', 'Kotizasyon'), cotList(s).map((x) => [cap1(monthLabel(monthKey(x.d))),
    !x.left ? L2('payée', 'peye') : (x.paid ? L2('versé ', 'li bay ') + fmt(x.paid) + L2(' sur ', ' sou ') + fmt(COT()) + ', ' : '') + (x.next ? L2('à payer', 'pou peye') : L2('en retard', 'an reta')),
    x.left ? fmt(x.left) : '', !x.left ? 'dok' : x.next ? '' : 'dl8']), L2('Reste des cotisations', 'Kotizasyon ki rete'), s.reste + s.cotMois]];
  if (fines.length) out.push([L2('Amendes', 'Amand'), fines.map((x) => [x[1], '', fmt(x[3]), '']).concat(s.amendesPaid ? [[L2('Déjà payé', 'Li peye deja'), '', '− ' + fmt(s.amendesPaid), '']] : []), L2('Reste des amendes', 'Amand ki rete'), s.amendesDues]);
  if (s.loanDues.length) out.push([L2('Prêt', 'Prè'), s.loanDues.map((r) => [cap1(monthLabel(monthKey(r.due))), r.cap ? '' : L2('intérêt seulement', 'enterè sèlman'), fmt(r.du), '']), L2('Reste du prêt à verser', 'Prè pou peye kounye a'), s.loanSum]);
  return out;
}
function dueDetailBody(s) {
  const row = (a, b, c) => '<div' + (c ? ' class="' + c + '"' : '') + '><span>' + a + '</span><i>' + b + '</i></div>';
  return '<p class="nt" style="margin-top:0">' + s.member.code + ' · ' + L2('avant le ', 'anvan ') + dayMonth(nextMeeting()) + '</p>' +
    dueSections(s).map((x) => '<h4 class="sh">' + x[0] + '</h4><div class="lin dd">' + x[1].map((r) => row(r[0] + (r[1] ? '<small>' + r[1] + '</small>' : ''), r[3] === 'dok' ? ic('check') : r[2], r[3])).join('') + row(x[2], fmt(x[3]), 'ddt') + '</div>').join('') +
    '<div class="lin dd">' + row(L2('Total à verser', 'Total pou peye'), money(s.totalAVerser), 'ddx') + '</div>';
}
function cap1(x) { x = String(x); return x.charAt(0).toUpperCase() + x.slice(1); }
/* Un simple membre n'ouvre que son propre détail */
ACTIONS.dueDetail = (code) => {
  const m = getMember(code); if (!m || (code !== mySelfCode() && !canSee('membres'))) return; const s = dueNow(code);
  openModal({ title: memberName(m), noFocus: true,
    body: '<button type="button" class="btn btn-accent gwo" data-act="dueImage" data-id="' + esc(code) + '" style="margin-bottom:12px">' + ic('up') + L2('Envoyer en image', 'Voye an imaj') + '</button>' + dueDetailBody(s),
    footLeft: STATE.param !== code && canSee('membres') ? '<button type="button" class="btn" data-act="dueOpen" data-id="' + esc(code) + '">' + L2('Ouvrir sa fiche', 'Louvri fich li') + '</button>' : '' });
};
ACTIONS.dueOpen = (code) => { closeModal(); ACTIONS.openMember(code); };
function detailBtn(code) { return '<button type="button" class="btn no-print" data-act="dueDetail" data-id="' + esc(code) + '">' + L2('Voir tous les détails', 'Gade tout detay yo') + '</button>'; }

/* ---------- Le détail en image, pour l'envoyer à la personne (WhatsApp…) ---------- */
let DUE_IMG = null; // { file, url, text }
async function dueCanvas(s) {
  const W = 1080; const M = 64; const F = "'Plus Jakarta Sans', Arial, sans-serif"; const NAVY2 = '#1A3A6B'; const INK = '#1B2433'; const SOFT = '#55617A';
  try { await Promise.all(['400', '600', '700'].map((w) => document.fonts.load(w + ' 34px ' + "'Plus Jakarta Sans'"))); } catch (_e) { /* police du téléphone */ }
  const src = SETTINGS.logo || (typeof EMBEDDED_LOGO !== 'undefined' ? EMBEDDED_LOGO : ''); const logo = src && await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  const S = dueSections(s); const ok = (r) => r[3] === 'dok'; const rowH = (r) => (ok(r) ? 62 : r[1] ? 92 : 68); // mois payé : une seule ligne, pour tenir sur un écran
  const H = 316 + S.reduce((h, x) => h + 88 + x[1].reduce((a, r) => a + rowH(r), 0) + 72, 0) + 24 + 132 + 96;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const tx = (v, x, y, size, w, col, right, max) => { let z = size; g.textAlign = right ? 'right' : 'left'; g.fillStyle = col; do { g.font = w + ' ' + z + 'px ' + F; z -= 2; } while (max && g.measureText(v).width > max && z > 20); g.fillText(v, x, y); };
  const line = (y) => { g.fillStyle = '#E3E9F2'; g.fillRect(M, y, W - 2 * M, 2); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = NAVY2; g.fillRect(0, 0, W, 132); g.fillStyle = '#E8650A'; g.fillRect(0, 132, W, 6); g.textBaseline = 'alphabetic';
  if (logo) { g.fillStyle = '#fff'; g.beginPath(); g.arc(M + 44, 66, 48, 0, 7); g.fill(); const k = 66 / Math.max(logo.width, logo.height); g.drawImage(logo, M + 44 - logo.width * k / 2, 66 - logo.height * k / 2, logo.width * k, logo.height * k); }
  const hx = logo ? M + 116 : M; tx(musoName(), hx, 62, 38, '700', '#fff', false, W - hx - M); tx(L2('Situation au ', 'Sitiyasyon ') + fmtD(today()), hx, 104, 28, '400', '#DCE6F5');
  tx(memberName(s.member), M, 216, 46, '700', INK, false, W - 2 * M); tx(s.member.code + ' · ' + L2('à verser avant le ', 'pou peye anvan ') + dayMonth(nextMeeting()), M, 264, 30, '400', SOFT); let y = 292;
  S.forEach((x) => {
    y += 60; tx(x[0], M, y, 36, '700', NAVY2); y += 28;
    x[1].forEach((r) => {
      const h = rowH(r); const mid = y + h / 2; const red = r[3] === 'dl8' ? '#B3261E' : ''; tx(r[0], M, r[1] && !ok(r) ? y + 42 : mid + 11, 32, '400', INK, false, 660); if (ok(r)) tx(r[1], W - M - 56, mid + 10, 28, '400', SOFT, true); else if (r[1]) tx(r[1], M, y + 76, 26, '400', red || SOFT);
      if (ok(r)) { g.strokeStyle = NAVY2; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(W - M - 36, mid); g.lineTo(W - M - 24, mid + 12); g.lineTo(W - M - 2, mid - 12); g.stroke(); } else tx(r[2], W - M, mid + 11, 34, '600', red || INK, true);
      y += h; line(y - 2);
    });
    tx(x[2], M, y + 46, 32, '700', INK); tx(fmt(x[3]), W - M, y + 46, 34, '700', INK, true); y += 72;
  });
  y += 24; g.fillStyle = '#EDF1F8'; g.beginPath(); if (g.roundRect) g.roundRect(M - 16, y, W - 2 * M + 32, 116, 24); else g.rect(M - 16, y, W - 2 * M + 32, 116); g.fill();
  tx(L2('Total à verser', 'Total pou peye'), M + 14, y + 72, 38, '700', INK); tx(money(s.totalAVerser), W - M - 14, y + 74, 46, '700', NAVY2, true, 560); y += 132;
  tx(L2('L’argent de la cotisation et l’argent des amendes sont séparés.', 'Kòb kotizasyon ak kòb amand separe.'), M, y + 46, 26, '400', SOFT, false, W - 2 * M);
  return c;
}
const canImage = () => hasNative() && !!UnieNative.shareImage;
const isDroid = () => hasNative() && UnieNative.getPlatform && UnieNative.getPlatform() === 'android';
ACTIONS.dueImage = async (code) => {
  const m = getMember(code); if (!m || (code !== mySelfCode() && !canSee('membres'))) return; const s = dueNow(code); let c;
  try { c = await dueCanvas(s); DUE_IMG = { w: c.width, h: c.height, url: c.toDataURL('image/png'), file: docFile(code), text: memberName(m) + L2(' : total à verser ', ': total pou peye ') + money(s.totalAVerser) + L2(' avant le ', ' anvan ') + dayMonth(nextMeeting()) + '.' }; } catch (e) { console.error('[UNIE-MUSO] image', e); toast(L2('L’image n’a pas pu être créée.', 'Imaj la pa rive fèt.'), 'err'); return; }
  const old = isDroid() && !canImage(); // l'application Android de tout le monde (4.3.9) n'envoie pas d'image : une capture d'écran, ou un PDF
  const b = (cls, act, icon, txt) => '<button type="button" class="btn ' + cls + ' gwo" data-act="' + act + '" style="margin-bottom:10px">' + ic(icon) + txt + '</button>';
  openModal({
    title: L2('Envoyer en image', 'Voye an imaj'), noCancel: true, noFocus: true,
    body: (old ? b('btn-accent', 'dueFull', 'scan', L2('Plein écran pour la capture', 'Plen ekran pou foto a')) + '<p class="nt" style="margin-top:0">' + L2('Faites une capture d’écran, puis envoyez-la par WhatsApp. Touchez l’image pour revenir.', 'Pran yon foto ekran, epi voye l sou WhatsApp. Peze imaj la pou w tounen.') + '</p>' + b('', 'dueSend', 'up', L2('Envoyer en PDF', 'Voye an PDF')) :
      b('btn-accent', 'dueSend', 'up', isPhone() ? L2('Envoyer', 'Voye') : L2('Enregistrer l’image', 'Sove imaj la'))) +
      '<p class="nt" style="margin-top:0">' + L2('Seulement pour ', 'Sèlman pou ') + esc(firstLast(code)) + '.</p>' +
      '<img class="dimg" alt="' + esc(DUE_IMG.text) + '" src="' + DUE_IMG.url + '">',
  });
};
/* Tout le détail sur un seul écran, sans rien autour. Dans #modal : le bouton « retour » du téléphone le ferme aussi. */
ACTIONS.dueFull = () => {
  const m = document.getElementById('modal'); if (!m || !DUE_IMG) return; const e = document.createElement('div'); e.className = 'dfull';
  e.innerHTML = '<img alt="' + esc(DUE_IMG.text) + '" src="' + DUE_IMG.url + '">'; e.addEventListener('click', (x) => { x.stopPropagation(); e.remove(); }); m.appendChild(e);
};
function isPhone() { return canImage() || !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] })); }
ACTIONS.dueSend = () => {
  const d = DUE_IMG; if (!d) return; const b64 = d.url.split(',')[1];
  if (canImage()) { const r = String(UnieNative.shareImage(d.file + '.png', b64, d.text) || ''); if (r !== 'ok') toast(L2('L’envoi n’a pas marché.', 'Voye a pa mache.'), 'err'); return; }
  if (isDroid()) {
    const mm = [100, 100 * d.h / d.w]; const D = new window.jspdf.jsPDF({ unit: 'mm', format: mm, compress: true }); D.addImage(d.url, 'PNG', 0, 0, mm[0], mm[1], 'dt', 'FAST');
    const r = UnieNative.savePdf ? String(UnieNative.savePdf(d.file + '.pdf', D.output('datauristring').split(',')[1]) || '') : 'ERR'; if (!r || /^ERR/.test(r)) toast(L2('L’envoi n’a pas marché.', 'Voye a pa mache.'), 'err'); return;
  }
  const blob = dataUrlToBlob(d.url); const f = new File([blob], d.file + '.png', { type: 'image/png' });
  if (isPhone()) { navigator.share({ files: [f], text: d.text }).catch((e) => { if (e.name !== 'AbortError') toast(L2('Touchez encore une fois.', 'Peze yon lòt fwa.'), 'warn'); }); return; }
  downloadData(d.url, d.file + '.png'); toast(L2('Image enregistrée.', 'Imaj la sove.'), 'ok');
};
