/* =========================================================================
   Amendes : le détail par motif, et les mois où elles ne sont pas calculées
   Une amende (cotisation en retard, retard, absence) n'est comptée que pour un mois dont la réunion est valide :
   feuille de présence faite et quorum atteint (02-calc.js). Sans cela le total reste à 0 : on le dit au trésorier.
   ========================================================================= */
/* Ce qui reste à payer, par motif. Les paiements couvrent d'abord la cotisation, puis les retards, puis les absences. */
function fineParts(s) {
  let paid = num(s.amendesPaid); const left = (v) => { const p = Math.min(paid, v); paid = round2(paid - p); return round2(v - p); };
  const cot = left(s.amendeRetard); const ret = left(num(s.retards) * num(RULES.amende_retard_reunion)); const abs = left(s.absentDates.length * num(RULES.amende_absence));
  return { cot, ret, abs };
}
function fineRows(s) {
  const p = fineParts(s);
  return [p.cot && [L2('Cotisation en retard', 'Kotizasyon an reta'), p.cot], p.ret && [L2('Retard à la réunion', 'Reta nan reyinyon'), p.ret], p.abs && [L2('Absence à la réunion', 'Absans nan reyinyon'), p.abs]].filter(Boolean);
}
function fineDetail(s) { return fineRows(s).map((x) => '<span>' + x[0] + ' <i>' + fmt(x[1]) + '</i></span>').join(''); }

/* Mois passés qui ne comptent pas : { key, iso, why: 'sheet' (pas de feuille) | 'quorum' } */
function fineGaps() {
  const none = SETTINGS.nomeet || []; const held = new Map(); heldMeetingDates().forEach((d) => held.set(monthKey(d), d)); const out = []; const start = parseD(RULES.mutuelle_start); const t0 = today();
  for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= t0; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const key = monthKey(d); const meet = lastThursday(d.getFullYear(), d.getMonth()); if (meet >= t0 || validMeetingMonth(key) || none.includes(key)) continue;
    out.push({ key, iso: toISO(held.get(key) || meet), why: held.has(key) ? 'quorum' : 'sheet' });
  }
  return out;
}
function fineBanner() {
  if (!canEdit()) return ''; const g = fineGaps(); if (!g.length) return '';
  return '<div class="banner orange"><span class="bt">' + L2('Amendes non calculées : ', 'Amand ki pa kalkile: ') + g.length + L2(' mois', ' mwa') + '</span><span>' + L2('Il manque la feuille de présence ou le quorum.', 'Lis prezans lan oswa kowòm nan manke.') + '</span><div class="right"><button class="btn btn-sm" data-act="fineGaps">' + L2('Voir les mois', 'Wè mwa yo') + '</button></div></div>';
}
ACTIONS.fineGaps = () => {
  const g = fineGaps(); if (!canEdit() || !g.length) return;
  openModal({
    title: L2('Amendes non calculées', 'Amand ki pa kalkile'), noCancel: true, noFocus: true,
    body: '<p style="margin-top:0">' + L2('Pour ces mois, personne n’a d’amende. Faites la feuille de présence : les amendes de cotisation, de retard et d’absence se calculent aussitôt.', 'Pou mwa sa yo, pèsonn pa gen amand. Fè lis prezans lan: amand kotizasyon, reta ak absans yo ap kalkile touswit.') + '</p>' +
      g.map((x) => '<div class="fr"><div><b>' + monthLabel(x.key) + '</b><small>' + (x.why === 'quorum' ? L2('réunion sans quorum', 'reyinyon san kowòm') : L2('pas de feuille de présence', 'pa gen lis prezans')) + '</small></div><div class="btns" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="btn btn-sm btn-accent" data-act="fineSheet" data-id="' + x.iso + '">' + L2('Feuille', 'Fè lis la') + '</button>' +
        (isAdmin() && x.why === 'sheet' ? '<button type="button" class="btn btn-sm" data-act="fineNoMeet" data-id="' + x.key + '">' + L2('Pas de réunion', 'Pa t gen reyinyon') + '</button>' : '') + '</div></div>').join(''),
  });
};
ACTIONS.fineSheet = (iso) => { closeModal(); ACTIONS.attendanceSheet(iso); };
ACTIONS.fineNoMeet = (key) => { if (!isAdmin()) return; SETTINGS.nomeet = [...new Set((SETTINGS.nomeet || []).concat(key))]; saveSettings(); closeModal(); render(); ACTIONS.fineGaps(); };
