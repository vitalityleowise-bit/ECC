/* =========================================================================
   Présentation : icônes, carte du membre (recto verso), « Mon profil », liste des membres
   ========================================================================= */
/* Texte court dans les deux langues */
const L2 = (fr, kr) => (currentLang() === 'kr' ? kr : fr);
const ic = (n) => '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
const MENU_ICONS = { dashboard: 'home', membres: 'users', cotisations: 'book', fiches: 'up', kach: 'safe', previsions: 'trend', reunions: 'cal', prets: 'loan', demandes: 'hist', grille: 'gauge', depenses: 'out', dons: 'gift', stats: 'chart', moncompte: 'home', asistan: 'msg', voyefich: 'up', mesannonces: 'mega', monresume: 'chart', rapobilan: 'doc', meligibilite: 'gauge', monpret: 'loan', mesdemandes: 'hist', mescotisations: 'book', messages: 'msg', caisse: 'safe', banque: 'bank', plancomptable: 'book', journal: 'doc', balance: 'doc', bilan: 'doc', resultats: 'trend', rapport: 'chart', statuts: 'doc', reglement: 'doc', sauvegarde: 'cloud', modepaye: 'bank', parametres: 'gear' };
const POSTE_KR = { 'Secrétaire': 'Sekretè', 'Président': 'Prezidan', 'Présidente': 'Prezidan', 'Vice-présidente': 'Vis-prezidan', 'Vice-président': 'Vis-prezidan', 'Trésorier': 'Trezorye', 'Trésorière': 'Trezorye', 'Conseillère': 'Konseye', 'Conseiller': 'Konseye', 'Responsable cotisation': 'Responsab kotizasyon' };
function posteName(p) { return L2(p || 'Comité', POSTE_KR[p] || p || 'Komite'); }
/* « Prénom Nom » écrit normalement (les noms sont gardés en capitales dans la fiche) */
function properName(m) { const n = String(m.nom || ''); return [m.prenom, n.charAt(0) + n.slice(1).toLocaleLowerCase('fr').replace(/[- ]./g, (x) => x.toUpperCase())].filter(Boolean).join(' ') || memberName(m); }
function firstLast(code) { const m = getMember(code); return m ? properName(m) : code; }
/* « 27 décembre » */
function dayMonth(d) { d = parseD(d); return d ? d.getDate() + ' ' + L2(MOIS, MWA)[d.getMonth()] : ''; }
/* Garde la position de l'écran pendant un réaffichage */
function keepScroll(fn) { const y = window.scrollY; if (fn) fn(); render(); window.scrollTo(0, y); }

/* Situation du membre à la prochaine réunion : une cotisation versée d'avance n'est plus demandée,
   et le prêt compte tous les versements non payés qui tombent avant ou le jour de cette réunion (loanDues, loanSum) */
function dueNow(code) {
  const s = Object.assign({}, memberStats(code));
  s.cotMois = Math.max(0, s.cotMois - Math.max(0, s.total - s.attendu));
  const meet = nextMeeting(); s.loanDues = s.loan ? loanSchedule(s.loan).filter((r) => !r.payment && r.due <= meet) : [];
  s.loanSum = round2(sum(s.loanDues, (r) => r.du));
  s.totalAVerser = round2(s.reste + s.amendesDues + s.cotMois + s.loanSum);
  return s;
}
/* Ce que le membre doit payer : [clé, texte, montant] */
function dueLines(s) {
  const mois = nextMeeting().getMonth();
  return [
    s.reste ? ['ret', L2('Cotisation en retard, ', 'Kotizasyon an reta, ') + lateMonthNames(s.reste), s.reste] : 0,
    s.amendesDues ? ['ama', L2('Amendes', 'Amand'), s.amendesDues] : 0,
    s.cotMois ? ['kot', L2('Cotisation, ' + MOIS[mois], 'Kotizasyon ' + MWA[mois]), s.cotMois] : 0,
    s.loanSum ? ['pre', s.loanDues.length > 1 ? L2('Prêt, ', 'Prè, ') + (s.loanDues.length > 3 ? s.loanDues.length + L2(' versements', ' vèsman') : monthNames(s.loanDues.map((r) => r.due))) : L2('Prêt, versement ', 'Prè, vèsman ') + s.loanDues[0].n + L2(' sur ', ' sou ') + s.loan.duree, s.loanSum] : 0,
  ].filter(Boolean);
}

/* ---------- Carte du membre ----------
   Bleue quand tout est payé, rouge quand le membre est en retard ; le verso donne ses informations. */
const CARD_RIBBON = (() => {
  const f = (n) => n.toFixed(1);
  const lines = (A, B, n, c) => '<path class="' + c + '" d="' + [...Array(n)].map((_, i) => {
    const u = i / (n - 1); const m = (k) => f(A[k] + (B[k] - A[k]) * u);
    return 'M' + m(0) + ' ' + m(1) + 'C' + m(2) + ' ' + m(3) + ' ' + m(4) + ' ' + m(5) + ' ' + m(6) + ' ' + m(7);
  }).join('') + '"/>';
  return '<svg class="rib" viewBox="0 0 366 252" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    lines([-10, 236, 120, 120, 190, 330, 380, 150], [-10, 196, 150, 250, 230, 120, 380, 60], 34, 'r1') +
    lines([90, -10, 190, 70, 250, -40, 380, 60], [130, -10, 220, 10, 300, 60, 380, -6], 20, 'r1') +
    lines([-10, 250, 140, 190, 240, 290, 380, 176], [-10, 246, 146, 196, 240, 270, 380, 168], 5, 'r2') + '</svg>';
})();
function profilePhoto(m, cls) { return '<div class="' + cls + '">' + (m.photo ? '<img alt="Photo de ' + esc(memberName(m)) + '" src="' + esc(m.photo) + '">' : '<span>' + esc(initials(m)) + '</span>') + '</div>'; }
/* Rien en retard : ni cotisation, ni amende, ni versement de prêt */
function isUpToDate(s) { return !(s.reste + s.amendesDues) && !s.loanDues.some((r) => r.due < today()); }
function memberCard(m, s) {
  const ok = isUpToDate(s); const cls = ok ? 'is-ok' : 'is-late'; const mine = SESSION.type === 'member' && SESSION.code === m.code;
  const nb = monthsDue(); const paid = COT() ? Math.floor(s.total / COT() + 1e-9) : 0;
  const since = parseD(m.date_adhesion); const y = fiscalRange(today()).from.getFullYear();
  const flip = '<button class="kv" data-act="cardFlip" aria-label="' + L2('Retourner la carte', 'Vire kat la') + '">' + ic('vire') + '</button>';
  const info = [
    [L2('Téléphone', 'Telefòn'), m.telephone], [L2('Adresse', 'Adrès'), m.adresse], [L2('Date de naissance', 'Dat nesans'), m.date_naissance], [L2('Profession', 'Pwofesyon'), m.profession],
    [L2('Mois payés', 'Mwa peye'), paid + L2(' sur ', ' sou ') + Math.max(nb, paid)], [L2('Réunions', 'Reyinyon'), s.presents + L2(' sur ', ' sou ') + s.meetings.length],
  ];
  const face = !STATE.cardBack;
  return '<div class="kf' + (face ? '' : ' do') + '"><div class="kf-in">' +
    '<div class="pv-card km ' + cls + '"' + (face ? '' : ' inert') + '>' + CARD_RIBBON + profilePhoto(m, 'kph') +
      '<div class="kr"><span class="pv-logo">' + logoImg('') + '</span><b>' + esc(musoName()) + '<small>' + L2('Carte de membre', 'Kat manm') + '</small></b></div>' +
      '<div class="kn' + (properName(m).length > 24 ? ' lg' : '') + '"><b>' + esc(properName(m)) + '</b><span>' + m.code + (m.is_comite ? ', ' + esc(posteName(m.comite_poste)) : '') + '</span></div>' +
      '<div class="ke"><span>' + L2('Épargne, Caisse Verte', 'Epay, Kès Vèt') + '</span><div><b data-v="' + fmt(s.verte) + '">' + (STATE.hideAmount ? '•• •••' : fmt(s.verte)) + '</b><i>HTG</i>' +
        '<button class="kj" data-act="cardHide" aria-pressed="' + !!STATE.hideAmount + '" aria-label="' + L2('Cacher ou montrer le montant', 'Kache oswa montre montan an') + '">' + ic(STATE.hideAmount ? 'eyeoff' : 'eye') + '</button></div></div>' +
      '<div class="ks"><span class="st">' + ic(ok ? 'check' : 'warn') + (ok ? L2('À jour', 'A jou') : L2('Doit ', 'Dwe ') + money(s.totalAVerser)) + '</span>' +
        (ok && since ? '<span>' + L2('Membre depuis ', 'Manm depi ') + L2(MOIS, MWA)[since.getMonth()] + ' ' + since.getFullYear() + '</span>' : '') + '</div>' + flip + '</div>' +
    '<div class="pv-card km bak ' + cls + '"' + (face ? ' inert' : '') + '>' + CARD_RIBBON +
      '<div class="kn"><b>' + esc(memberName(m)) + '</b><span>' + m.code + ', ' + L2('exercice ', 'egzèsis ') + y + '-' + (y + 1) + '</span></div>' +
      '<dl>' + info.map((x) => '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1] || '—') + '</dd></div>').join('') + '</dl>' +
      (mine && (typeof canChangeMyPhoto === 'function' && canChangeMyPhoto()) ? '<button class="kfo" data-act="myPhoto">' + ic('cam') + L2('Changer ma photo', 'Chanje foto mwen') + '</button>' : '') + flip + '</div>' +
    '</div></div>';
}
ACTIONS.cardFlip = () => {
  STATE.cardBack = !STATE.cardBack;
  const k = document.querySelector('.kf'); k.classList.toggle('do', STATE.cardBack);
  const c = k.querySelectorAll('.pv-card'); c[0].inert = STATE.cardBack; c[1].inert = !STATE.cardBack;
  c[+STATE.cardBack].querySelector('.kv').focus({ preventScroll: true });
};
ACTIONS.cardHide = (_i, el) => {
  STATE.hideAmount = !STATE.hideAmount; const b = el.parentNode.querySelector('b');
  b.textContent = STATE.hideAmount ? '•• •••' : b.dataset.v; el.innerHTML = ic(STATE.hideAmount ? 'eyeoff' : 'eye'); el.setAttribute('aria-pressed', STATE.hideAmount);
};
/* La fiche d'un membre n'est écrite que par les personnes autorisées (règles du serveur) */
function canChangeMyPhoto() { return canEdit(); }
ACTIONS.myPhoto = () => pickFile('image/*', (f) => readImage(f, 360, 0.82).then((d) => { const m = myMember(); if (!m || !canChangeMyPhoto()) return; m.photo = d; STATE.cardBack = false; saveDB(); render(); }).catch((e) => toast(e.message, 'err')));

/* ---------- Mon profil ---------- */
PAGES.moncompte = function () {
  const m = myMember(); if (!m) return '';
  const s = dueNow(m.code); const lines = dueLines(s);
  const slips = (DB.fiches || []).filter((x) => x.code === m.code).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const wait = slips.filter((x) => x.st === 'tann'); const sent = wait.flatMap((x) => x.k || []);
  const due = lines.filter((x) => !sent.includes(x[0])); const tot = sum(due, (x) => x[2]); const last = slips[slips.length - 1];
  const ag = nextAgenda();
  const toGrade = m.is_comite ? DB.demandes_pret.filter((d) => d.statut === 'En attente' && d.code_membre !== m.code) : [];
  const link = (id) => '<button data-go="' + id + '">' + ic(MENU_ICONS[id]) + '<span>' + t(id) + '</span>' + ic('ch') + '</button>';
  return loanBanner(m.code) + '<section class="pv-card-wrap">' + memberCard(m, s) +
    (last && last.st === 'non' ? '<div class="avi">' + ic('warn') + '<span>' + L2('Votre fiche de ', 'Yo refize fich ') + money(last.a) + L2(' a été refusée : ', ' ou a: ') + esc(slipReason(last)) + '</span></div>' : '') +
    '<div class="pv-tile pay kout"><div class="kt1"><div><span>' + (tot ? L2('À payer avant le ', 'Pou peye anvan ') + dayMonth(nextMeeting()) : wait.length ? L2('Fiche envoyée', 'Fich ou a voye deja') : L2('Rien à payer', 'Ou pa dwe anyen')) + '</span><b>' + money(tot || sum(wait, (x) => x.a)) + '</b></div>' +
      (canSee('voyefich') ? '<button class="btn btn-accent" data-go="voyefich">' + ic('up') + L2('Envoyer ma fiche', 'Voye fich mwen') + '</button>' : '') + '</div>' +
      (lines.length > 1 || sent.length || (lines[0] && lines[0][0] !== 'kot') ? '<div class="kt3">' + lines.map((x) => '<span>' + x[1] + ' ' + (sent.includes(x[0]) ? slipBadge('tann') : '<i>' + fmt(x[2]) + '</i>') + '</span>').join('') + '</div>' : '') + (s.amendesDues && !sent.includes('ama') ? '<div class="kt3 fnd"><b>' + L2('Détail des amendes', 'Detay amand yo') + '</b>' + fineDetail(s) + (finePaidText(s) ? '<span>' + finePaidText(s) + '</span>' : '') + '</div>' : '') + '<div style="margin-top:10px">' + detailBtn(m.code) + '</div></div>' +
    (ag && fmtD(ag.date) === fmtD(nextMeeting()) && ag.type !== 'comite' ? '' : '<div class="pv-tile"><span>' + t('next_meeting') + '</span><b>' + esc(longDate(nextMeeting())) + ', ' + meetingTimeText() + '</b></div>') + agendaTile(ag) +
    (toGrade.length ? '<section class="panel pad"><h2>' + L2('Demandes de prêt à noter', 'Demann prè pou bay nòt') + '</h2>' + toGrade.map((d) => {
      const n = d.evaluation && d.evaluation.notes_comite ? d.evaluation.notes_comite[m.code] : undefined;
      return '<div class="fr"><div><b>' + esc(firstLast(d.code_membre)) + '</b><small>#' + d.id + ', ' + money(d.montant_demande) + '</small></div><button class="btn btn-sm' + (n === undefined ? ' btn-accent' : '') + '" data-act="demEval" data-id="' + d.id + '">' +
        (n === undefined ? L2('Donner ma note', 'Bay nòt mwen') : fmt(n) + '/' + GRILLE.pts_comite) + '</button></div>';
    }).join('') + '</section>' : '') +
    thoughtTile() + '<div class="kpis k2">' + kpi(L2('Caisse Verte', 'Kès Vèt'), fmt(s.verte) + ' <small>HTG</small>', L2('mon épargne', 'epay mwen'), 'navy') + kpi(L2('Caisse Rouge', 'Kès Wouj'), fmt(s.rouge) + ' <small>HTG</small>', L2('solidarité', 'solidarite'), 'red') + '</div>' +
    '<div class="lis">' + ['asistan', 'mescotisations', 'monpret', 'meligibilite', 'mesannonces', 'monresume'].map(link).join('') +
      '<button data-act="docOpen" data-id="mwen">' + ic('doc') + '<span>' + L2('Ma fiche de membre (PDF)', 'Fich manm mwen (PDF)') + '</span>' + ic('ch') + '</button></div>' + fingerprintRow() + watchRow() + thoughtRow() + soundRow() + lockRow() + '</section>' +
    '<div class="pv-card-wrap">' + memberMeetingsPanel(m) + panel('Présences aux réunions', attendanceSummary(s)) + memberCommPanel(m) + '</div>';
};
/* « 17 h » / « 5è » */
function hourText(h, m) { return L2(h + ' h' + (m ? ' ' + pad(m) : ''), (h === 12 ? 'midi' : h === 0 ? 'minwi' : h === 1 || h === 13 ? 'inè' : (h > 12 ? h - 12 : h) + 'è') + (m ? ' ' + pad(m) : '') + (h < 12 ? ' nan maten' : '')); }
function meetingTimeText() { const h = meetingHour(); return hourText(h.h, h.m); }

/* ---------- Liste des membres : tous / à jour / en retard ---------- */
PAGES.membres = function () {
  if (STATE.param) {
    const m = getMember(STATE.param);
    return (m && canEdit() ? '<div class="ph1 pf no-print"><button class="btn btn-primary" data-act="docMember" data-id="' + esc(m.code) + '">' + ic('doc') + L2('Imprimer sa fiche', 'Enprime fich li') + '</button></div>' : '') +
      (m ? '<div class="kwr">' + memberCard(m, dueNow(m.code)) + '</div>' : '') + memberSheet(STATE.param);
  }
  const q = (STATE.q || '').toLowerCase(); const filter = STATE.memberFilter || 'tout';
  const all = DB.members.filter((m) => !isBlankMember(m) || canEdit()).slice().sort(sortByCode).map((m) => dueNow(m.code));
  const owes = (s) => s.member.statut !== 'Inactif' && !isUpToDate(s); const late = all.filter(owes).length;
  const list = all.filter((s) => (filter === 'tout' || (filter === 'reta') === owes(s)) && (!q || (s.member.code + ' ' + memberName(s.member) + ' ' + (s.member.telephone || '')).toLowerCase().includes(q)));
  return '<div class="ph1"><h1>' + t('membres') + '</h1>' + (canEdit() ? '<button class="btn btn-primary" data-act="newMember">' + L2('Nouveau membre', 'Nouvo manm') + '</button>' : '') + '</div>' +
    '<button class="btn pfb" data-act="docMembers">' + ic('doc') + L2('Imprimer les fiches', 'Enprime fich manm yo') + '</button>' +
    '<div class="opt tr">' + [['tout', L2('Tous', 'Tout'), all.length], ['ajou', L2('À jour', 'A jou'), all.length - late], ['reta', L2('En retard', 'An reta'), late]].map((x) =>
      '<button class="btn' + (filter === x[0] ? ' btn-primary' : '') + '" aria-pressed="' + (filter === x[0]) + '" data-act="memberFilter" data-id="' + x[0] + '">' + x[1] + ' <b>' + x[2] + '</b></button>').join('') + '</div>' +
    '<section class="panel pad"><input class="rch" type="search" aria-label="' + L2('Chercher un membre', 'Chèche yon manm') + '" placeholder="' + L2('Chercher un membre', 'Chèche yon manm') + '" value="' + esc(STATE.q || '') + '" data-change="searchMember">' +
    (list.map((s) => '<button class="fr mm" data-act="openMember" data-id="' + s.member.code + '">' + avatar(s.member) + '<div><b>' + esc(memberName(s.member)) + '</b><small>' + s.member.code + (s.member.is_comite ? ', ' + esc(posteName(s.member.comite_poste)) : '') + (s.member.statut === 'Inactif' ? ', ' + L2('inactif', 'pa aktif') : '') + '</small></div>' +
      '<span class="rt">' + (owes(s) ? '<span class="badge b-red">' + L2('Doit ', 'Dwe ') + fmt(s.totalAVerser) + '</span>' : '<span class="badge b-ok">' + L2('À jour', 'A jou') + '</span>') + '<small>' + L2('Épargne ', 'Epay ') + fmt(s.verte) + '</small></span></button>').join('') ||
      '<p class="nt">' + L2('Aucun membre trouvé.', 'Nou pa jwenn pyès manm.') + '</p>') + '</section>' + attendanceRegister();
};
ACTIONS.memberFilter = (id) => keepScroll(() => { STATE.memberFilter = id; });
ACTIONS.openMember = (code) => { STATE.cardBack = false; STATE.page = 'membres'; STATE.param = code; render(); window.scrollTo(0, 0); };
