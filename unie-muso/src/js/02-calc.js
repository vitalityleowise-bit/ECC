/* =========================================================================
   Calculs métier : membres, prévisions, prêts, grille, trésorerie, comptabilité
   ========================================================================= */
const COT = () => num(RULES.cot_verte) + num(RULES.cot_rouge);
const BANK = 'Banque CAP-AIDER';
const CASH = 'Liquidité';
function isBank(mode) { return mode !== CASH; }

/* Dates de réunion « réelles » : jours où au moins une cotisation ou une absence a été saisie */
/* Cache des calculs de réunions (vidé à chaque enregistrement et à chaque affichage) */
let CALC = {};
function resetCalc() { CALC = {}; DATES.clear(); }
/* Pendant un affichage, les données ne changent pas : le journal, les présences et les cotisations par membre
   ne sont calculés qu'une fois (CALC_ON). En dehors, tout est relu dans DB, donc jamais de résultat périmé. */
let CALC_ON = 0;
function fastCalc(fn) { if (!CALC_ON) resetCalc(); CALC_ON++; try { return fn(); } finally { CALC_ON--; } }
function attIndex() {
  if (CALC.att) return CALC.att; const rec = new Map(); const sheet = new Set();
  DB.absences.forEach((a) => { const k = fmtD(a.date); if (a.type) sheet.add(k); if (!rec.has(a.code + '|' + k)) rec.set(a.code + '|' + k, a); });
  CALC.att = { rec, sheet }; return CALC.att;
}
function cotsOf(code) {
  if (!CALC_ON) return DB.cotisations.filter((c) => c.code === code);
  if (!CALC.cots) { CALC.cots = new Map(); DB.cotisations.forEach((c) => { const l = CALC.cots.get(c.code); if (l) l.push(c); else CALC.cots.set(c.code, [c]); }); }
  return CALC.cots.get(code) || [];
}
/* Réunions tenues : cotisations le dernier jeudi, feuille de présence saisie, ou réunion programmée passée avec feuille */
function heldMeetingDates() {
  if (CALC.held) return CALC.held;
  const inf = pubInfos(); if (inf) { CALC.held = (inf.held || []).map(parseD); return CALC.held; }
  const set = new Set();
  DB.cotisations.forEach((c) => { const d = parseD(c.date); if (d && d.getTime() === lastThursdayOf(d).getTime()) set.add(fmtD(d)); });
  DB.absences.forEach((a) => set.add(fmtD(a.date)));
  (DB.reunions || []).forEach((r) => { if (r.type !== 'comite' && sheetExists(r.date)) set.add(fmtD(r.date)); });
  CALC.held = [...set].map(parseD).filter((d) => d && d <= today()).sort((a, b) => a - b);
  return CALC.held;
}
/* Réunions VALIDES : tenues ET avec le quorum (50 % + 1 des membres actifs, représentés compris).
   Sans quorum, la réunion ne compte pas pour le rapport ni pour la note : ses opérations passent au mois suivant. */
function meetingDates() {
  if (CALC.valid) return CALC.valid;
  const inf = pubInfos(); if (inf) { CALC.valid = (inf.valid || []).map(parseD); return CALC.valid; }
  CALC.valid = heldMeetingDates().filter((d) => quorumInfo(d).reached);
  return CALC.valid;
}
/* Réunions qui donnent des amendes : les réunions valides, et celles où des membres sont venus sans atteindre le quorum
   (feuille de présence faite). Personne n'est venu, ou pas de feuille : pas de réunion, donc pas d'amende. */
/* La règle « sans quorum » vaut à partir de la réunion de novembre 2026 (décision de la présidente et du trésorier) :
   les mois d'avant gardent leurs montants, rien n'est recalculé dans le passé. */
const NO_QUORUM_FROM = '2026-11';
function fineMeetings() {
  if (CALC.fine) return CALC.fine;
  const inf = pubInfos(); if (inf) { CALC.fine = (inf.fine || inf.valid || []).map(parseD); return CALC.fine; }
  CALC.fine = heldMeetingDates().filter((d) => { const q = quorumInfo(d); return q.reached || (monthKey(d) >= NO_QUORUM_FROM && q.sheet && q.pres > 0); });
  return CALC.fine;
}
function fineMeetingMonth(key) { return fineMeetings().some((d) => monthKey(d) === key); }
function membersActiveAt(date) {
  return DB.members.filter((m) => m.statut !== 'Inactif' && (!parseD(m.date_adhesion) || parseD(m.date_adhesion) <= date));
}
function reunionInfo(date) { const k = fmtD(date); return (DB.reunions || []).find((r) => fmtD(r.date) === k && r.type !== 'comite') || null; }
function sheetExists(date) { const inf = pubInfos(); if (inf) return (inf.sheet || []).includes(toISO(date)); const k = fmtD(date); if (CALC_ON) return attIndex().sheet.has(k); return DB.absences.some((a) => fmtD(a.date) === k && a.type); }
function quorumInfo(date) {
  const k = 'q' + fmtD(date); if (CALC[k]) return CALC[k];
  const mem = membersActiveAt(date); const N = mem.length; const req = Math.floor(N / 2) + 1;
  const pres = mem.filter((m) => attendanceType(m.code, date) !== 'absence').length;
  const info = reunionInfo(date); const forced = info && info.quorum && info.quorum !== 'auto' ? info.quorum === 'oui' : null;
  CALC[k] = { N, req, pres, reached: forced === null ? pres >= req : forced, forced: forced !== null, sheet: sheetExists(date) };
  return CALC[k];
}
/* Le mois a-t-il eu une réunion valide ? */
function validMonths() { const l = meetingDates(); if (CALC.months) return CALC.months; CALC.months = new Set(l.map((d) => monthKey(d))); return CALC.months; }
function validMeetingMonth(key) { return validMonths().has(key); }
/* Pointage d'une réunion : présent | retard | represente | absence.
   Saisie manuelle (feuille de présence) prioritaire ; sinon présent si une cotisation est enregistrée ce jour-là. */
const ATT_TYPES = [
  { v: 'present', l: 'Présent' }, { v: 'retard', l: 'Retard' }, { v: 'represente', l: 'Représenté (ayant droit)' }, { v: 'absence', l: 'Absent' },
];
function attendanceRecord(code, date) {
  const k = fmtD(date); if (CALC_ON) return attIndex().rec.get(code + '|' + k) || null;
  return DB.absences.find((a) => a.code === code && fmtD(a.date) === k) || null;
}
/* Absence ou retard motivé (case cochée sur la feuille) : pas d'amende. Le motif écrit seul ne suffit pas. */
function isMotive(code, date) { const r = attendanceRecord(code, date); return !!(r && r.motive && (r.type === 'absence' || r.type === 'retard')); }
/* Qui représentait ce membre : un autre membre (son code), ou une personne qui n'est pas membre, famille par exemple
   (REP_OTHER ; son nom s'écrit dans le motif) */
const REP_OTHER = 'x';
function repName(code, date) {
  const r = attendanceRecord(code, date); if (!r || r.type !== 'represente' || !r.rep) return '';
  if (r.rep === REP_OTHER) return L2('par une personne qui n’est pas membre', 'pa yon moun ki pa manm') + (r.reason ? L2(' : ', ': ') + r.reason : '');
  return L2('par ', 'pa ') + firstLast(r.rep);
}
function attendanceType(code, date, cots) {
  const rec = attendanceRecord(code, date);
  if (rec) return rec.type || 'absence';
  // Une feuille de présence existe : seul le pointage compte (on peut cotiser sans être présent)
  if (sheetExists(date)) return 'absence';
  // Sans feuille (anciennes réunions) : présence estimée d'après la cotisation du jour
  const k = fmtD(date);
  return (cots || cotsOf(code)).some((c) => c.code === code && fmtD(c.date) === k) ? 'present' : 'absence';
}
function memberStart(m) {
  const d = parseD(m.date_adhesion);
  const s = parseD(RULES.mutuelle_start);
  return d && d > s ? d : s;
}

/* Mois de cotisation dus, du démarrage jusqu'à la dernière réunion passée. Un mois sans réunion ou sans quorum est dû
   comme les autres : il se paie le mois suivant. Le mois de la prochaine réunion est compté à part (cotMois). */
function monthsDue(asOf) {
  const start = parseD(RULES.mutuelle_start); const at = asOf ? parseD(asOf) : null; const past = at && at < today();
  const end = past ? at : nextMeeting(); const n = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  return Math.max(0, n + (past && lastThursday(end.getFullYear(), end.getMonth()) <= end ? 1 : 0));
}
/* Les mois qui manquent : « novembre », « octobre et novembre », ou « 5 mois ». Les paiements couvrent les plus anciens d'abord. */
function lateMonthNames(reste) {
  const k = COT() ? Math.ceil(reste / COT() - 1e-9) : 0; if (k < 1) return ''; if (k > 3) return k + L2(' mois', ' mwa');
  const start = parseD(RULES.mutuelle_start); const n = monthsDue();
  return monthNames(Array.from({ length: k }, (_, i) => new Date(start.getFullYear(), start.getMonth() + n - k + i, 1)));
}
function monthNames(dates) { const l = dates.map((d) => L2(MOIS, MWA)[d.getMonth()]); return l.length > 1 ? l.slice(0, -1).join(', ') + L2(' et ', ' ak ') + l[l.length - 1] : l[0] || ''; }

function memberStats(code, asOf) {
  const m = getMember(code) || { code };
  const limit = asOf ? parseD(asOf) : null;
  const inRange = (x) => !limit || parseD(x.date) <= limit;
  const cots = cotsOf(code).filter(inRange);
  const verte = sum(cots, (c) => c.verte);
  const rouge = sum(cots, (c) => c.rouge);
  const total = verte + rouge;
  const attendu = monthsDue(asOf) * COT();
  const reste = Math.max(0, attendu - total);
  const moisRetard = COT() ? Math.floor(reste / COT() + 1e-9) : 0;
  let statut = 'À jour';
  if (reste > 0) statut = moisRetard >= 1 ? 'En retard — ' + moisRetard + ' mois' : 'Partiel';
  // Amende de 50 HTG par cotisation mensuelle versée après la réunion (règlement chap. II art. 5)
  const cotMonths = cotMonthsStatus(code, asOf);
  const nbCotRetard = cotMonths.filter((x) => x.late).length;
  const amendeRetard = nbCotRetard * num(RULES.amende_cot_retard);

  // Présences : réunions tenues depuis l'adhésion. Sans quorum, l'absent paie ; celui qui est venu ne paie rien, même en retard
  const start = parseD(m.date_adhesion);
  const valid = new Set(meetingDates().map(fmtD));
  const meetings = fineMeetings().filter((d) => (!start || d >= start) && (!limit || d <= limit));
  const attendance = meetings.map((d) => ({ date: d, type: attendanceType(code, d, cots), valid: valid.has(fmtD(d)), motive: isMotive(code, d) }));
  const absentDates = attendance.filter((a) => a.type === 'absence').map((a) => a.date);
  const presents = meetings.length - absentDates.length;
  const retards = attendance.filter((a) => a.type === 'retard' && a.valid).length;
  const absFined = attendance.filter((a) => a.type === 'absence' && !a.motive).length; const retFined = attendance.filter((a) => a.type === 'retard' && a.valid && !a.motive).length;
  const amendeAbs = absFined * num(RULES.amende_absence) + retFined * num(RULES.amende_retard_reunion);

  const amendesPaid = sum(DB.amendes_paid.filter((a) => a.code === code && inRange(a)), (a) => a.montant);
  const amendesDues = Math.max(0, amendeRetard + amendeAbs - amendesPaid);
  const loan = activeLoan(code);
  const cotMois = m.statut === 'Inactif' ? 0 : COT();
  return {
    member: m, cots, verte, rouge, total, attendu, reste, moisRetard, statut, amendeRetard, nbCotRetard, cotMonths,
    meetings, attendance, absentDates, presents, retards, absFined, retFined, amendeAbs, amendesPaid, amendesDues, loan, cotMois,
  };
}

/* ---------- Prêts ---------- */
/* Échéancier : intérêts 1,5 % dégressifs calculés sur le tableau d'amortissement standard
   (40 000 / 8 mois → 600, 525, 450 … 75 = 2 700 HTG).
   Mois de grâce (règle de l'ancienne application, appliquée aux prêts en cours) : la durée reste la même,
   le 1er mois ne paie que l'intérêt, et le capital est réparti sur les mois restants ; les intérêts ne changent pas.
   Gourdes entières (décision du trésorier, 01/01/2027) : chaque versement PAS ENCORE PAYÉ est arrondi à la gourde
   au-dessus (6 139,29 → 6 140). Ce qui est ajouté diminue le dernier versement. Un versement déjà payé ne change jamais. */
function upG(v) { return Math.ceil(round2(v) - 0.001); }
function loanSchedule(p) {
  const rows = []; const n = Math.max(1, num(p.duree)); const t = num(p.taux) / 100; const cap = num(p.capital);
  const start = parseD(p.date) || today();
  const due = (i) => lastThursday(start.getFullYear(), start.getMonth() + i);
  const grace = !!p.grace && n > 1;
  const nbCap = grace ? n - 1 : n;
  const mc = round2(cap / nbCap); const pays = p.payments || [];
  let rest = cap;
  for (let i = 0; i < n; i++) {
    let int = round2(cap * (1 - i / n) * t); const pay = pays.find((x) => +x.n === i + 1);
    let c;
    if (grace && i === 0) c = 0;
    else if (i === n - 1) c = round2(rest);
    else c = mc;
    if (pay) { // payé : ce qui est écrit, à une gourde près (versement arrondi), sinon le calcul d'origine
      if (Math.abs(num(pay.cap) - c) <= 1) c = num(pay.cap); if (Math.abs(num(pay.int) - int) <= 1) int = num(pay.int);
    } else if (grace && i === 0) int = upG(int);
    else if (i === n - 1) int = round2(upG(c + int) - c);
    else { const tot = upG(c + int); int = upG(int); c = tot - int; }
    rows.push({ n: i + 1, due: due(i + 1), cap: c, int, grace: grace && i === 0 });
    rest = round2(rest - c);
  }
  const pct = num(RULES.penalite_pret_pct) / 100; const pctInt = num(RULES.penalite_interet_pct) / 100; // décision du trésorier : 3 % sur le capital, 0 % sur l'intérêt
  const t0 = today();
  rows.forEach((r) => {
    r.total = round2(r.cap + r.int);
    r.payment = (p.payments || []).find((x) => +x.n === r.n) || null;
    r.late = !r.payment && r.due < t0;
    r.monthsLate = r.late ? Math.max(1, (t0.getFullYear() - r.due.getFullYear()) * 12 + t0.getMonth() - r.due.getMonth()) : 0;
    r.penMonths = r.late ? meetMonthsLate(r.due, t0) : 0;
    r.pen = upG((r.cap * pct + r.int * pctInt) * r.penMonths);
    r.du = round2(r.total + r.pen);
  });
  return rows;
}
/* Mois de retard qui comptent pour une pénalité : seulement ceux dont la réunion a eu lieu, avec le quorum.
   Sans réunion le versement reste dû, mais sans pénalité (même règle que les amendes). */
function meetMonthsLate(due, to) {
  let n = 0; for (let i = 0; i < Math.max(1, monthDiff(due, to)); i++) if (validMeetingMonth(monthKey(new Date(due.getFullYear(), due.getMonth() + i, 1)))) n++;
  return n;
}
function loanTotals(p) {
  const rows = loanSchedule(p);
  const interets = sum(rows, (r) => r.int);
  const paid = p.payments || [];
  const rembourse = sum(paid, (x) => x.montant);
  const capRemb = sum(paid, (x) => x.cap);
  const intRemb = sum(paid, (x) => x.int);
  const penRemb = sum(paid, (x) => x.pen);
  const resteCap = Math.max(0, num(p.capital) - capRemb);
  const reste = Math.max(0, num(p.capital) + interets - capRemb - intRemb);
  const nbPaid = rows.filter((r) => r.payment).length;
  return { rows, interets, rembourse, capRemb, intRemb, penRemb, resteCap, reste, nbPaid, nb: rows.length, retard: rows.filter((r) => r.late).length };
}
function activeLoan(code) { return DB.prets.find((p) => p.code_membre === code && p.status !== 'Remboursé') || null; }
function nextInstallment(p) { return loanSchedule(p).find((r) => !r.payment) || null; }
function refreshLoanStatus(p) {
  const t = loanTotals(p);
  p.total_interets = t.interets;
  p.status = t.nbPaid >= t.nb ? 'Remboursé' : 'en cours';
}
function nextLoanId() { return DB.prets.reduce((mx, p) => Math.max(mx, +p.id || 0), 0) + 1; }

/* ---------- Grille d'évaluation de crédit (document officiel UNIE-MUSO) ---------- */
function monthDiff(a, b) { a = parseD(a); b = parseD(b); return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); }
function seuilFor(score) {
  const s = Math.round(score);
  return GRILLE.seuils.find((x) => s >= x.min && s <= x.max) || (s > 100 ? GRILLE.seuils[GRILLE.seuils.length - 1] : GRILLE.seuils[0]);
}
/* Nouveau membre (décision du trésorier, 01/01/2027) : il complète la grille comme les autres. Les réunions et les mois
   d'avant son inscription comptent comme manqués dans sa NOTE ; il ne paie aucune amende pour eux.
   old = une demande déjà décidée avant cette règle garde sa note. */
/* Rubrique 1 : 5 dernières rencontres */
function gridPresence(code, asOf, old) {
  const s = memberStats(code, asOf); const start = old ? null : parseD(s.member.date_adhesion); const lim = asOf ? parseD(asOf) : null;
  const before = start ? meetingDates().filter((d) => d < start && (!lim || d <= lim)).map((d) => ({ date: d, type: attendanceType(code, d, s.cots), valid: true, avant: true })) : [];
  const last = before.concat(s.attendance.filter((a) => a.valid)).slice(-num(GRILLE.nb_reunions));
  const ded = { present: 0, represente: num(GRILLE.ded_represente), retard: num(GRILLE.ded_retard), absence: num(GRILLE.ded_absence) };
  const lost = sum(last, (a) => ded[a.type] || 0);
  return { pts: Math.max(0, num(GRILLE.pts_presence) - lost), max: num(GRILLE.pts_presence), detail: last };
}
/* Pour chaque mois depuis le démarrage (à partir du mois d'adhésion) : la cotisation était-elle à jour à la réunion ?
   Tous les membres doivent cotiser depuis avril : le cumul attendu au mois n est n × cotisation mensuelle. */
function cotMonthsStatus(code, asOf, all) {
  const m = getMember(code) || {}; const t0 = asOf ? parseD(asOf) : today();
  const start = parseD(RULES.mutuelle_start); const adh = parseD(m.date_adhesion);
  const adhMonth = adh ? new Date(adh.getFullYear(), adh.getMonth(), 1) : null;
  const cots = cotsOf(code).map((c) => ({ t: +parseD(c.date), v: num(c.verte) + num(c.rouge) }));
  // Seuls les mois où des membres se sont réunis comptent, avec ou sans quorum (ex. : pas de réunion en juillet 2026)
  const held = new Set(fineMeetings().map((d) => monthKey(d)));
  const out = []; let idx = 0;
  for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= t0; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const meet = lastThursday(d.getFullYear(), d.getMonth());
    idx++;
    // Le mois n'est « en retard » qu'une fois la réunion passée (le jour même, on peut encore payer)
    if (meet >= t0) break;
    const avant = !!adhMonth && meet < adhMonth;
    if (avant && !all) continue;
    if (!held.has(monthKey(meet))) continue;
    const paid = cots.reduce((s, c) => (c.t <= +meet ? s + c.v : s), 0);
    out.push({ key: monthKey(d), meet, idx, paid, late: paid + 0.01 < idx * COT(), avant, valid: validMeetingMonth(monthKey(meet)) });
  }
  return out;
}
/* Rubrique 2 : cotisations des 5 derniers mois (un mois est en retard si le cumul versé à la réunion est inférieur au cumul attendu) */
function gridCotisation(code, asOf, old) {
  const recent = cotMonthsStatus(code, asOf, !old).filter((x) => x.valid).slice(-num(GRILLE.nb_mois_cot));
  const nbLate = recent.filter((x) => x.late).length;
  return { pts: Math.max(0, num(GRILLE.pts_cotisation) - nbLate * num(GRILLE.ded_cot_mois)), max: num(GRILLE.pts_cotisation), nbLate, detail: recent };
}
/* Rubrique 3 : 3 derniers prêts, retards sur les 5 derniers mois (sans prêt antérieur : note pleine) */
function gridCredits(code, asOf) {
  const t0 = asOf ? parseD(asOf) : today();
  const from = new Date(t0.getFullYear(), t0.getMonth() - num(GRILLE.nb_mois_credit), t0.getDate());
  const loans = DB.prets.filter((p) => p.code_membre === code && parseD(p.date) <= t0).sort((a, b) => parseD(b.date) - parseD(a.date)).slice(0, num(GRILLE.nb_credits));
  const per = num(GRILLE.pts_credit);
  const credits = [];
  for (let i = 0; i < num(GRILLE.nb_credits); i++) {
    const p = loans[i];
    if (!p) { credits.push({ pts: per, max: per, loan: null, monthsLate: 0 }); continue; }
    let late = 0;
    loanSchedule(p).forEach((r) => {
      if (r.due < from || r.due > t0) return;
      if (r.payment) late += Math.max(0, monthDiff(r.due, r.payment.date) + (parseD(r.payment.date) > r.due && monthDiff(r.due, r.payment.date) === 0 ? 0 : 0));
      else late += Math.max(1, monthDiff(r.due, t0));
    });
    credits.push({ pts: Math.max(0, per - late * num(GRILLE.ded_credit_mois)), max: per, loan: p, monthsLate: late });
  }
  return { pts: sum(credits, (c) => c.pts), max: per * num(GRILLE.nb_credits), credits };
}
/* Score automatique (rubriques 1 à 3) ; la rubrique 4 vient des notes du comité */
function creditScore(code, asOf, old) {
  const s = memberStats(code, asOf);
  const pres = gridPresence(code, asOf, old), cot = gridCotisation(code, asOf, old), cred = gridCredits(code, asOf);
  const auto = pres.pts + cot.pts + cred.pts;
  const autoMax = pres.max + cot.max + cred.max;
  const base = s.verte; // cotisations Caisse Verte à jour
  const best = seuilFor(auto + num(GRILLE.pts_comite));
  return { auto, autoMax, pres, cot, cred, base, stats: s, hasLoan: !!s.loan,
    bestSeuil: best, bestMax: best.eligible ? Math.round(base * num(best.mult)) : 0 };
}
/* Évaluation complète d'une demande : automatique + moyenne des notes des membres du comité */
function comiteMembers() { return DB.members.filter((m) => m.is_comite && m.statut !== 'Inactif').sort(sortByCode); }
function evaluateDemande(d) {
  const ev = d.evaluation || {}; const wait = d.statut === 'En attente';
  const sc = creditScore(d.code_membre, d.date_demande, !wait && ev.gr !== 2);
  // Grille en attente, enregistrée avant la règle des nouveaux membres : une note restée automatique suit la nouvelle règle
  const o = wait && ev.gr !== 2 ? creditScore(d.code_membre, d.date_demande, true) : null;
  const note = (k, now, was) => (ev[k] !== undefined && ev[k] !== null && ev[k] !== '' && !(o && num(ev[k]) === was) ? num(ev[k]) : now);
  const pres = note('presence', sc.pres.pts, o && o.pres.pts); const cot = note('cotisation', sc.cot.pts, o && o.cot.pts);
  const cred = Array.isArray(ev.credits) && ev.credits.length ? sum(ev.credits) : sc.cred.pts;
  // Le demandeur ne note jamais sa propre demande, même s'il est membre du comité
  const graders = comiteMembers().filter((m) => m.code !== d.code_membre).map((m) => m.code);
  const notes = Object.keys(ev.notes_comite || {}).filter((k) => k !== d.code_membre).map((k) => ({ code: k, note: ev.notes_comite[k] })).filter((n) => n.note !== '' && n.note !== null && n.note !== undefined);
  const appreciation = notes.length ? round2(sum(notes, (n) => n.note) / notes.length) : null;
  const total = round2(pres + cot + cred + (appreciation || 0));
  const seuil = appreciation === null ? null : seuilFor(total);
  const montant = seuil ? (seuil.eligible ? Math.round(sc.base * num(seuil.mult)) : 0) : null;
  return { sc, pres, cot, cred, notes, appreciation, total, seuil, montant, complete: appreciation !== null, nbComite: graders.length, graders };
}

/* ---------- Comptabilité : plan comptable et journal ---------- */
/* Plan comptable UNIE-MUSO — repris du classeur du trésorier (feuille PLAN_COMPTABLE).
   Caisse Verte = passif (épargne due aux membres) ; Caisse Rouge = capital de solidarité ;
   produits en classe 7, charges en classe 6 ; le surplus de l'exercice (5040) = produits − charges. */
const ACCOUNT_CLASSES = {
  1: 'Classe 1 — Trésorerie (actif)', 2: 'Classe 2 — Créances (actif)', 3: 'Classe 3 — Passif', 4: 'Classe 4 — Liaison',
  5: 'Classe 5 — Capitaux propres', 7: 'Classe 7 — Produits', 6: 'Classe 6 — Charges',
};
const CLASS_ORDER = [1, 2, 3, 4, 5, 7, 6];
const ACCOUNTS = {
  1010: 'Encaisse', 1020: 'Banque — CAP-AIDER', 1030: 'Capital social — CAP-AIDER',
  2010: 'Prêts aux membres', 2020: 'Intérêts à recevoir', 2030: 'Pénalités à recevoir',
  3010: 'CAISSE VERTE', 3020: 'Fonds extérieurs reçus',
  4010: 'Membres — comptes courants', 4020: 'Fournisseurs',
  get 5010() { return 'Capital social ' + musoName(); }, 5020: 'CAISSE ROUGE (capital solidarité)', 5030: 'Réserves accumulées', 5040: 'Surplus de l’exercice',
  7010: 'Frais d’inscription', 7020: 'Intérêts sur prêts accordés', 7030: 'Intérêts CAP-AIDER', 7040: 'Pénalités et amendes',
  7050: 'Dons et subventions', 7060: 'Autres produits', 7070: 'Vente de livret',
  6010: 'Secours versés (Caisse Rouge)', 6020: 'Frais administratifs', 6030: 'Frais bancaires CAP-AIDER', 6040: 'Autres charges',
  6050: 'Réunion du comité', 6060: 'Dons accordés',
};
const ACCOUNT_USAGE = {
  1010: 'Argent liquide en main', 1020: 'Compte bancaire à la CAP-AIDER', 1030: 'Parts / actions à la CAP-AIDER',
  2010: 'Capital accordé non remboursé', 2020: 'Intérêts courus non encaissés', 2030: 'Pénalités dues non encaissées',
  3010: 'Cumul cotisations vertes (2 000 HTG / membre)', 3020: 'Prêts, dons, subventions reçus de l’extérieur',
  4010: 'Mouvements temporaires (trop-perçu, avances)', 4020: 'Dettes envers fournisseurs',
  5010: 'Capital constitutif de la mutuelle', 5020: 'Capital de solidarité (cotisations rouges)', 5030: 'Bénéfices des exercices passés', 5040: 'Bénéfice ou déficit en cours (calculé)',
  7010: '1 000 HTG par nouveau membre', 7020: 'Intérêts sur crédits aux membres', 7030: 'Intérêts sur capital social CAP-AIDER', 7040: 'Pénalités de retard, amendes de cotisation, d’absence et de retard',
  7050: 'Fonds extérieurs gratuits', 7060: 'Produits divers', 7070: 'Livret perdu ou rempli',
  6010: 'Aide aux membres : maladie, mariage, urgence', 6020: 'Fournitures, réunions, impression', 6030: 'Commissions et frais bancaires', 6040: 'Charges diverses',
  6050: 'Frais des réunions du comité', 6060: 'Dons et subventions faits par la mutuelle (ajout)',
};
const DEP_CATS = [
  { label: 'Frais administratifs', acc: 6020 },
  { label: 'Frais bancaires CAP-AIDER', acc: 6030 },
  { label: 'Réunion du comité', acc: 6050 },
  { label: 'Secours maladie/mariage/urgence', acc: 6010 },
  { label: 'Autres', acc: 6040 },
];
const DEP_ALIASES = { 'Frais de réunion': 6050, 'Autres charges': 6040 };
function depAccount(cat) { const c = DEP_CATS.find((x) => x.label === cat); return c ? c.acc : (DEP_ALIASES[cat] || 6040); }
/* Amendes : compte et ligne de l'état des résultats selon le motif */
function amendeAccount(motif) { return /carnet|livret/.test(motif || '') ? 7070 : 7040; }
function amendeTag(motif) {
  if (motif === 'cotisation') return 'amende_cot';
  if (motif === 'absence' || motif === 'retard_reunion') return 'amende_abs';
  if (/carnet|livret/.test(motif || '')) return 'livret';
  return 'amende';
}
function cashAcc(mode) { return isBank(mode) ? 1020 : 1010; }
function accClass(acc) { return +String(acc)[0]; }
function isActifClass(c) { return c === 1 || c === 2; }

function buildJournal() { if (!CALC_ON) return makeJournal(); if (!CALC.journal) CALC.journal = makeJournal(); return CALC.journal; }
function makeJournal() {
  const E = [];
  const add = (date, piece, lib, lines, src) => E.push({ seq: E.length, date: parseD(date), piece, lib, lines: lines.filter((l) => num(l.d) || num(l.c)), src });
  DB.cotisations.forEach((c, i) => {
    const v = num(c.verte), r = num(c.rouge);
    add(c.date, 'COT-' + (i + 1), 'Cotisation ' + c.code + ' — ' + nameOf(c.code), [
      { acc: cashAcc(c.mode), d: v + r }, { acc: 3010, c: v }, { acc: 5020, c: r }], 'cot');
  });
  DB.amendes_paid.forEach((a, i) => add(a.date, 'AM-' + (i + 1), (amendeTag(a.motif) === 'livret' ? 'Vente de livret ' : 'Amende ') + (a.code || '') + (a.code ? ' — ' + nameOf(a.code) : ''),
    [{ acc: cashAcc(a.mode || BANK), d: a.montant }, { acc: amendeAccount(a.motif), c: a.montant, tag: amendeTag(a.motif) }], 'am'));
  (DB.inscriptions || []).forEach((x, i) => add(x.date, 'INS-' + (i + 1), 'Frais d’inscription ' + x.code + ' — ' + nameOf(x.code),
    [{ acc: cashAcc(x.mode || BANK), d: x.montant }, { acc: 7010, c: x.montant }], 'ins'));
  DB.depenses.forEach((d, i) => {
    // Dépense payée en caisse après un retrait à CAP-AIDER : le retrait est passé en écriture le même jour
    if (d.retrait) add(d.date, 'RET-' + (d.piece || i + 1), 'Retrait CAP-AIDER pour la dépense ' + (d.piece || ''), [{ acc: 1010, d: d.montant }, { acc: 1020, c: d.montant }], 'trf');
    add(d.date, d.piece || 'DEP-' + (i + 1), 'Dépense — ' + (d.beneficiaire || d.categorie),
      [{ acc: depAccount(d.categorie), d: d.montant }, { acc: d.retrait ? 1010 : cashAcc(d.mode || BANK), c: d.montant }], 'dep');
  });
  DB.prets.forEach((p) => {
    add(p.date, 'PRET-' + p.id, 'Décaissement prêt ' + p.code_membre + ' — ' + nameOf(p.code_membre),
      [{ acc: 2010, d: p.capital }, { acc: cashAcc(p.mode || BANK), c: p.capital }], 'pret');
    (p.payments || []).forEach((x) => add(x.date, 'RMB-' + p.id + '-' + x.n, 'Remboursement prêt #' + p.id + ' éch. ' + x.n + ' — ' + p.code_membre, [
      { acc: cashAcc(x.mode), d: x.montant }, { acc: 2010, c: x.cap }, { acc: 7020, c: x.int }, { acc: 7040, c: x.pen, tag: 'penalite' }], 'rmb'));
  });
  (DB.dons || []).forEach((d, i) => {
    const recu = d.sens !== 'accorde';
    add(d.date, 'DON-' + (i + 1), (d.nature || 'Don') + (recu ? ' reçu de ' : ' accordé à ') + (d.tiers || d.donateur || ''),
      recu ? [{ acc: cashAcc(d.mode || BANK), d: d.montant }, { acc: 7050, c: d.montant }] : [{ acc: 6060, d: d.montant }, { acc: cashAcc(d.mode || BANK), c: d.montant }], 'don');
  });
  DB.transferts.forEach((t, i) => {
    // Parts sociales achetées à la CAP-AIDER, et intérêts versés par la CAP-AIDER
    if (t.sens === 'parts_capaider') { add(t.date, 'CAP-' + (i + 1), 'Capital social — parts CAP-AIDER', [{ acc: 1030, d: t.montant }, { acc: 1020, c: t.montant }], 'trf'); return; }
    if (t.sens === 'interets_capaider') { add(t.date, 'ICAP-' + (i + 1), 'Intérêts reçus de la CAP-AIDER', [{ acc: 1020, d: t.montant }, { acc: 7030, c: t.montant }], 'trf'); return; }
    const toBank = t.sens !== 'retrait';
    add(t.date, 'TRF-' + (i + 1), toBank ? 'Dépôt de la caisse à la banque' : 'Retrait de la banque vers la caisse',
      toBank ? [{ acc: 1020, d: t.montant }, { acc: 1010, c: t.montant }] : [{ acc: 1010, d: t.montant }, { acc: 1020, c: t.montant }], 'trf');
  });
  // Même jour : ordre de saisie (ex. le retrait CAP-AIDER avant la dépense qu'il finance)
  E.sort((a, b) => (a.date - b.date) || (a.seq - b.seq));
  return E;
}
/* Soldes par compte jusqu'à une date (incluse), mouvements sur une période */
function balances(journal, from, to) {
  const f = from ? parseD(from) : null; const t = to ? parseD(to) : null;
  const B = {};
  journal.forEach((e) => {
    if (t && e.date > t) return;
    const inPeriod = !f || e.date >= f;
    e.lines.forEach((l) => {
      const b = B[l.acc] || (B[l.acc] = { acc: l.acc, d: 0, c: 0, pd: 0, pc: 0 });
      b.d += num(l.d); b.c += num(l.c);
      if (inPeriod) { b.pd += num(l.d); b.pc += num(l.c); }
    });
  });
  return B;
}
function solde(B, acc) { const b = B[acc]; return b ? b.d - b.c : 0; }
function financials(from, to) {
  const J = buildJournal(); const B = balances(J, from, to);
  const accs = Object.keys(B).map(Number);
  const produits = accs.filter((a) => accClass(a) === 7).map((a) => ({ acc: a, v: B[a].pc - B[a].pd, cum: B[a].c - B[a].d }));
  const charges = accs.filter((a) => accClass(a) === 6).map((a) => ({ acc: a, v: B[a].pd - B[a].pc, cum: B[a].d - B[a].c }));
  const totP = sum(produits, (x) => x.v), totC = sum(charges, (x) => x.v);
  const totPcum = sum(produits, (x) => x.cum), totCcum = sum(charges, (x) => x.cum);
  // Bilan au format du trésorier : comptes affichés même à zéro
  const actif = [1010, 1020, 1030, 2010, 2020, 2030].map((a) => ({ acc: a, v: solde(B, a) }));
  const passif = [3010, 3020].concat(accs.filter((a) => accClass(a) === 4)).map((a) => ({ acc: a, v: -solde(B, a) }));
  const capitaux = [5010, 5020, 5030].map((a) => ({ acc: a, v: -solde(B, a) })).concat([{ acc: 5040, v: totPcum - totCcum }]);
  produits.sort((a, b) => a.acc - b.acc); charges.sort((a, b) => a.acc - b.acc);
  // Détail de l'état des résultats (lignes du classeur du trésorier)
  const f = from ? parseD(from) : null; const tt = to ? parseD(to) : null; const tag = {};
  J.forEach((e) => { if ((f && e.date < f) || (tt && e.date > tt)) return; e.lines.forEach((l) => { if (l.tag) tag[l.tag] = (tag[l.tag] || 0) + num(l.c) - num(l.d); }); });
  const P = (a) => { const x = produits.find((y) => y.acc === a); return x ? x.v : 0; };
  const Cg = (a) => { const x = charges.find((y) => y.acc === a); return x ? x.v : 0; };
  const lignesProduits = [
    { l: 'Frais d’inscription', acc: 7010, v: P(7010) }, { l: 'Intérêts sur prêts accordés', acc: 7020, v: P(7020) },
    { l: 'Intérêts CAP-AIDER', acc: 7030, v: P(7030) }, { l: 'Pénalités', acc: 7040, v: tag.penalite || 0 },
    { l: 'Dons et subventions', acc: 7050, v: P(7050) }, { l: 'Amende / cotisation', acc: 7040, v: tag.amende_cot || 0 },
    { l: 'Amende de retard et absence', acc: 7040, v: tag.amende_abs || 0 },
  ].concat(tag.amende ? [{ l: 'Amendes (motif non précisé)', acc: 7040, v: tag.amende }] : [])
    .concat([{ l: 'Vente de livret', acc: 7070, v: P(7070) }, { l: 'Autres produits', acc: 7060, v: P(7060) }]);
  const lignesCharges = [
    { l: 'Secours versés (Caisse Rouge)', acc: 6010, v: Cg(6010) }, { l: 'Frais administratifs', acc: 6020, v: Cg(6020) },
    { l: 'Frais bancaires CAP-AIDER', acc: 6030, v: Cg(6030) }, { l: 'Réunion du comité', acc: 6050, v: Cg(6050) },
  ].concat(Cg(6060) ? [{ l: 'Dons accordés', acc: 6060, v: Cg(6060) }] : []).concat([{ l: 'Autres charges', acc: 6040, v: Cg(6040) }]);
  return { J, B, produits, charges, totP, totC, resultat: totP - totC, resultatCum: totPcum - totCcum, actif, passif, capitaux, lignesProduits, lignesCharges,
    totActif: sum(actif, (x) => x.v), totPassif: sum(passif, (x) => x.v) + sum(capitaux, (x) => x.v) };
}

/* ---------- Trésorerie et fonds ---------- */
/* Actif total à une date, sans le détail des fonds (courbe du tableau de bord) */
function actifAt(asOf) { const B = balances(buildJournal(), null, asOf); return solde(B, 1010) + solde(B, 1020) + solde(B, 1030) + solde(B, 2010); }
function treasury(asOf) {
  const B = balances(buildJournal(), null, asOf);
  const t = asOf ? parseD(asOf) : null; const ok = (x) => !t || parseD(x.date) <= t;
  const caisse = solde(B, 1010), banque = solde(B, 1020), prets = solde(B, 2010), parts = solde(B, 1030);
  const verteCot = sum(DB.cotisations.filter(ok), (c) => c.verte);
  const rougeCot = sum(DB.cotisations.filter(ok), (c) => c.rouge);
  const deps = DB.depenses.filter(ok);
  const depRouge = sum(deps.filter((d) => (d.caisse || (depAccount(d.categorie) === 6010 ? 'Caisse Rouge' : 'Caisse Verte')) === 'Caisse Rouge'), (d) => d.montant);
  const depVerte = sum(deps, (d) => d.montant) - depRouge;
  // Produits de la mutuelle (statuts art. 25.1 : vont en Caisse Verte), moins les dons accordés
  const produitsVerte = -[7010, 7020, 7030, 7040, 7050, 7060, 7070].reduce((t2, a) => t2 + solde(B, a), 0) - solde(B, 6060);
  // Caisse Verte (statuts art. 25.1) : cotisations vertes + amendes, intérêts, pénalités, frais d'inscription
  const verteFonds = verteCot + produitsVerte - depVerte;
  const rougeFonds = rougeCot - depRouge;
  return { caisse, banque, prets, parts, actif: caisse + banque + parts + prets, verteFonds, verteDispo: verteFonds - prets, rougeFonds, verteCot, rougeCot, depRouge, depVerte };
}
function monthsRange(fromKey, toKey) {
  const out = []; let [y, m] = fromKey.split('-').map(Number); const [ty, tm] = toKey.split('-').map(Number);
  while (y < ty || (y === ty && m <= tm)) { out.push(y + '-' + pad(m)); m++; if (m > 12) { m = 1; y++; } }
  return out;
}
function activityMonths() {
  const start = monthKey(RULES.mutuelle_start);
  const dates = [].concat(DB.cotisations, DB.depenses, DB.prets, DB.amendes_paid).map((x) => monthKey(x.date)).filter(Boolean).sort();
  const end = [monthKey(today()), dates[dates.length - 1] || start].sort().pop();
  return monthsRange(start < (dates[0] || start) ? start : (dates[0] || start), end);
}
function endOfMonth(key) { const [y, m] = key.split('-').map(Number); return new Date(y, m, 0); }
function monthlyStats() {
  return activityMonths().map((k) => {
    const inM = (x) => monthKey(x.date) === k;
    const cots = DB.cotisations.filter(inM);
    const prets = DB.prets.filter(inM);
    const rmb = []; DB.prets.forEach((p) => (p.payments || []).forEach((x) => { if (monthKey(x.date) === k) rmb.push(x); }));
    return {
      key: k, verte: sum(cots, (c) => c.verte), rouge: sum(cots, (c) => c.rouge), nbCot: cots.length,
      amendes: sum(DB.amendes_paid.filter(inM), (a) => a.montant), depenses: sum(DB.depenses.filter(inM), (d) => d.montant),
      prets: sum(prets, (p) => p.capital), remb: sum(rmb, (x) => x.montant), interets: sum(rmb, (x) => x.int),
    };
  });
}

/* ---------- Demandes ---------- */
function nextDemandeId() { return DB.demandes_pret.reduce((mx, d) => Math.max(mx, +d.id || 0), 0) + 1; }
function createLoanFromDemande(d) {
  // Numéro de fiche tiré de la demande : deux personnes qui cliquent en même temps ne créent qu'un seul prêt
  const key = 'pr-' + recKey('demandes_pret', d); const ex = DB.prets.find((x) => x._id === key);
  if (ex) { d.pret_id = ex.id; d.pret_key = key; return ex; }
  const p = {
    _id: key, _by: rowAuthor(), _at: new Date().toISOString(), id: nextLoanId(), code_membre: d.code_membre, nom_membre: nameOf(d.code_membre), date: d.date_decision || fmtD(today()),
    capital: num(d.montant_approuve), duree: num(d.duree_approuvee) || 8, taux: 1.5, grace: !!d.grace_approuve, mode: d.mode_remise || BANK,
    total_interets: 0, status: 'en cours', payments: [],
  };
  refreshLoanStatus(p);
  DB.prets.push(p); d.pret_id = p.id; d.pret_key = key;
  return p;
}
