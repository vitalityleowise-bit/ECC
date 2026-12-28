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
function dueDetailBody(s) {
  const row = (a, b, c) => '<div' + (c ? ' class="' + c + '"' : '') + '><span>' + a + '</span><i>' + b + '</i></div>';
  const sec = (ti, rows, tot, v) => '<h4 class="sh">' + ti + '</h4><div class="lin dd">' + rows.join('') + (tot ? row(tot, fmt(v), 'ddt') : '') + '</div>';
  const fines = fineList(s); const cots = cotList(s);
  return '<p class="nt" style="margin-top:0">' + s.member.code + ' · ' + L2('avant le ', 'anvan ') + dayMonth(nextMeeting()) + '</p>' +
    sec(L2('Cotisations', 'Kotizasyon'), cots.map((x) => row(cap1(monthLabel(monthKey(x.d))) + '<small>' + (!x.left ? L2('payée', 'peye') : (x.paid ? L2('versé ', 'li bay ') + fmt(x.paid) + L2(' sur ', ' sou ') + fmt(COT()) + ', ' : '') + (x.next ? L2('à payer', 'pou peye') : L2('en retard', 'an reta'))) + '</small>', x.left ? fmt(x.left) : ic('check'), x.left ? (x.next ? '' : 'dl8') : 'dok')),
      L2('Reste des cotisations', 'Kotizasyon ki rete'), s.reste + s.cotMois) +
    (fines.length ? sec(L2('Amendes', 'Amand'), fines.map((x) => row(x[1], fmt(x[3]))).concat(s.amendesPaid ? row(L2('Déjà payé', 'Li peye deja'), '− ' + fmt(s.amendesPaid)) : []), L2('Reste des amendes', 'Amand ki rete'), s.amendesDues) : '') +
    (s.loanDues.length ? sec(L2('Prêt', 'Prè'), s.loanDues.map((r) => row(cap1(monthLabel(monthKey(r.due))) + (r.cap ? '' : '<small>' + L2('intérêt seulement', 'enterè sèlman') + '</small>'), fmt(r.du))), L2('Reste du prêt à verser', 'Prè pou peye kounye a'), s.loanSum) : '') +
    '<div class="lin dd">' + row(L2('Total à verser', 'Total pou peye'), money(s.totalAVerser), 'ddx') + '</div>';
}
function cap1(x) { x = String(x); return x.charAt(0).toUpperCase() + x.slice(1); }
/* Un simple membre n'ouvre que son propre détail */
ACTIONS.dueDetail = (code) => {
  const m = getMember(code); if (!m || (code !== mySelfCode() && !canSee('membres'))) return; const s = dueNow(code);
  openModal({ title: memberName(m), noFocus: true, body: dueDetailBody(s),
    footLeft: STATE.param !== code && canSee('membres') ? '<button type="button" class="btn" data-act="dueOpen" data-id="' + esc(code) + '">' + L2('Ouvrir sa fiche', 'Louvri fich li') + '</button>' : '' });
};
ACTIONS.dueOpen = (code) => { closeModal(); ACTIONS.openMember(code); };
function detailBtn(code) { return '<button type="button" class="btn no-print" data-act="dueDetail" data-id="' + esc(code) + '">' + L2('Voir tous les détails', 'Gade tout detay yo') + '</button>'; }
