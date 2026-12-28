/* =========================================================================
   Amendes : le détail par motif, et les mois où elles ne sont pas calculées
   Une amende (cotisation en retard, absence) est comptée quand la feuille de présence est faite et que des membres
   sont venus, même sans quorum (fineMeetings, 02-calc.js). Sans cela le total reste à 0 : on le dit au trésorier.
   ========================================================================= */
/* Ce qui reste à payer, par motif. Les paiements couvrent d'abord la cotisation, puis les retards, puis les absences. */
function fineParts(s) {
  let paid = num(s.amendesPaid); const left = (v) => { const p = Math.min(paid, v); paid = round2(paid - p); return round2(v - p); };
  const cot = left(s.amendeRetard); const ret = left(num(s.retFined) * num(RULES.amende_retard_reunion)); const abs = left(s.absFined * num(RULES.amende_absence));
  return { cot, ret, abs };
}
/* full : les montants entiers, avant de retirer ce qui est payé */
function fineRows(s, full) {
  const p = fineParts(full ? Object.assign({}, s, { amendesPaid: 0 }) : s);
  return [p.cot && [L2('Cotisation en retard', 'Kotizasyon an reta'), p.cot], p.ret && [L2('Retard à la réunion', 'Reta nan reyinyon'), p.ret], p.abs && [L2('Absence à la réunion', 'Absans nan reyinyon'), p.abs]].filter(Boolean);
}
/* Sommes possibles pour payer des amendes : une amende se paie en entier (50, 100, 150…), jamais un morceau.
   Seule exception : une amende déjà payée en partie, dont le reste se paie d'un coup. */
function fineSteps(s) {
  const n = (k, v) => Array(k).fill(num(v)); let paid = num(s.amendesPaid); let t2 = 0;
  return n(s.nbCotRetard, RULES.amende_cot_retard).concat(n(s.retFined, RULES.amende_retard_reunion), n(s.absFined, RULES.amende_absence))
    .map((v) => { const x = Math.min(paid, v); paid = round2(paid - x); return round2(v - x); }).filter((v) => v > 0).map((v) => (t2 = round2(t2 + v)));
}
/* La plus petite part commune aux amendes de réunion et de cotisation (25 pour 50, 25, 50) ; 0 si on ne peut pas le dire */
function fineUnit() {
  const l = [RULES.amende_cot_retard, RULES.amende_retard_reunion, RULES.amende_absence].map(num).filter((x) => x > 0); const g = (a, b) => (b ? g(b, a % b) : a);
  return l.length && l.every(Number.isInteger) ? l.reduce(g) : 0;
}
const FINE_WHOLE = ['absence', 'retard_reunion', 'cotisation'];
/* Nouvelle amende saisie à la main : payée en entier (multiple de la plus petite amende), ou le reste exact d'une ancienne */
function fineAmountBad(d) {
  const u = fineUnit(); const v = round2(num(d.montant)); if (!u || !FINE_WHOLE.includes(d.motif) || v % u === 0 || fineSteps(memberStats(d.code)).includes(v)) return '';
  return L2('Une amende se paie en entier : ', 'Yon amand peye nèt: ') + [1, 2, 4, 6].map((k) => fmt(u * k)).join(', ') + '…';
}
/* Paiement d'amende déjà enregistré qui paraît bizarre : l'application le signale seulement. Elle ne modifie JAMAIS une ligne
   de comptabilité déjà passée ; le trésorier la change à la main si le comité le décide. */
function fineOdd(a) {
  const x = (DB.fiches || []).find((y) => y.id + '-a' === a._id && y.st === 'ok' && Array.isArray(y.k)); if (x && !x.k.includes('ama')) return L2('le membre n’avait pas choisi l’amende', 'manm nan pa t chwazi amand lan');
  const u = fineUnit(); return u && FINE_WHOLE.concat('autre', '').includes(a.motif || '') && round2(num(a.montant)) % u ? L2('ce n’est pas une amende entière', 'se pa yon amand antye') : '';
}
function fineDetail(s) { return fineRows(s, finePaidText(s)).map((x) => '<span>' + x[0] + ' <i>' + fmt(x[1]) + '</i></span>').join(''); }

/* Mois passés qui ne comptent pas : { key, iso, why: 'sheet' (pas de feuille) | 'quorum' } */
function fineGaps() {
  const none = SETTINGS.nomeet || []; const held = new Map(); heldMeetingDates().forEach((d) => held.set(monthKey(d), d)); const out = []; const start = parseD(RULES.mutuelle_start); const t0 = today();
  for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= t0; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const key = monthKey(d); const meet = lastThursday(d.getFullYear(), d.getMonth()); if (meet >= t0 || fineMeetingMonth(key) || none.includes(key)) continue;
    // Ancien mois sans quorum, feuille faite : rien à faire, il reste sans amende
    if (key < NO_QUORUM_FROM && held.has(key)) { const q = quorumInfo(held.get(key)); if (q.sheet && q.pres > 0) continue; }
    out.push({ key, iso: toISO(held.get(key) || meet), why: held.has(key) ? 'quorum' : 'sheet' });
  }
  return out;
}
function fineBanner() {
  if (!canEdit()) return ''; const g = fineGaps(); if (!g.length) return '';
  return '<div class="banner orange"><span class="bt">' + L2('Amendes non calculées : ', 'Amand ki pa kalkile: ') + g.length + L2(' mois', ' mwa') + '</span><span>' + L2('Il manque la feuille de présence.', 'Lis prezans lan manke.') + '</span><div class="right"><button class="btn btn-sm" data-act="fineGaps">' + L2('Voir les mois', 'Wè mwa yo') + '</button></div></div>';
}
ACTIONS.fineGaps = () => {
  const g = fineGaps(); if (!canEdit() || !g.length) return;
  openModal({
    title: L2('Amendes non calculées', 'Amand ki pa kalkile'), noCancel: true, noFocus: true,
    body: '<p style="margin-top:0">' + L2('Pour ces mois, personne n’a d’amende. Si des membres sont venus, même peu nombreux, faites la feuille et cochez-les : les autres paient l’amende d’absence (sauf si c’est motivé), et ceux qui n’avaient pas cotisé paient l’amende de cotisation. Sinon, touchez « Pas de réunion ».', 'Pou mwa sa yo, pèsonn pa gen amand. Si gen manm ki te vini, menm si yo pa t anpil, fè lis la epi make yo: lòt yo ap peye amand absans (sòf si yo motive l), epi moun ki pa t kotize yo ap peye amand kotizasyon. Si pa t gen reyinyon, peze « Pa t gen reyinyon ».') + '</p>' +
      g.map((x) => '<div class="fr"><div><b>' + monthLabel(x.key) + '</b><small>' + (x.why === 'quorum' ? L2('personne n’est marqué présent', 'pa gen moun ki make la') : L2('pas de feuille de présence', 'pa gen lis prezans')) + '</small></div><div class="btns" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="btn btn-sm btn-accent" data-act="fineSheet" data-id="' + x.iso + '">' + L2('Feuille', 'Fè lis la') + '</button>' +
        (isAdmin() ? '<button type="button" class="btn btn-sm" data-act="fineNoMeet" data-id="' + x.key + '">' + L2('Pas de réunion', 'Pa t gen reyinyon') + '</button>' : '') + '</div></div>').join(''),
  });
};
ACTIONS.fineSheet = (iso) => { closeModal(); ACTIONS.attendanceSheet(iso); };
ACTIONS.fineNoMeet = (key) => { if (!isAdmin()) return; SETTINGS.nomeet = [...new Set((SETTINGS.nomeet || []).concat(key))]; saveSettings(); closeModal(); render(); ACTIONS.fineGaps(); };
