/* =========================================================================
   Pages : graphiques, tableau de bord, membres, cotisations, prévisions
   ========================================================================= */
const PAGES = {};
const C = { navy: '#1A3A6B', orange: '#E8650A', green: '#1F5FA8', red: '#C62828', grey: '#9AA4B2' };

/* ---------- Graphiques SVG (sans dépendance) ---------- */
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
function shortNum(v) { return v >= 1e6 ? round2(v / 1e6) + ' M' : v >= 1000 ? Math.round(v / 1000) + ' k' : String(Math.round(v)); }
/* Sur téléphone, le dessin est fait à la taille de l'écran : les textes gardent leur vraie grandeur */
function chartSize(h) { const small = window.innerWidth <= 860; return { small, W: small ? Math.max(280, window.innerWidth - 58) : 720, H: small ? 220 : h }; }
/* Un mois sur deux ou trois quand la place manque, le dernier toujours écrit */
function monthTicks(n, room, w) { const step = Math.max(1, Math.ceil((n * w) / room)); return (i) => (n - 1 - i) % step === 0; }
/* series: [{label,color,values[]}] ; stacked ou groupé */
function barChart(labels, series, opts) {
  opts = opts || {};
  const { W, H } = chartSize(opts.h || 240), L = 46, R = 10, T = 12, B = 30;
  const n = labels.length; if (!n) return '<div class="empty">Aucune donnée.</div>';
  const totals = labels.map((_, i) => opts.stacked ? sum(series, (s) => s.values[i]) : Math.max(...series.map((s) => num(s.values[i]))));
  const max = niceMax(Math.max(1, ...totals));
  const iw = W - L - R, ih = H - T - B, slot = iw / n;
  const bw = opts.stacked ? Math.min(46, slot * 0.6) : Math.min(22, (slot * 0.75) / series.length);
  let g = ''; const tick = monthTicks(n, iw, 50);
  for (let k = 0; k <= 4; k++) {
    const y = T + ih - (ih * k) / 4;
    g += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 6) + '" y="' + (y + 3) + '" text-anchor="end">' + shortNum((max * k) / 4) + '</text>';
  }
  labels.forEach((lab, i) => {
    const cx = L + slot * i + slot / 2;
    if (opts.stacked) {
      let acc = 0;
      series.forEach((s) => {
        const v = num(s.values[i]); if (!v) return;
        const h = (v / max) * ih; const y = T + ih - acc - h; acc += h;
        g += '<rect x="' + (cx - bw / 2) + '" y="' + y + '" width="' + bw + '" height="' + Math.max(0.5, h) + '" fill="' + s.color + '"><title>' + esc(lab + ' — ' + s.label + ' : ' + money(v)) + '</title></rect>';
      });
    } else {
      series.forEach((s, j) => {
        const v = num(s.values[i]); const h = (v / max) * ih;
        const x = cx - (bw * series.length) / 2 + j * bw;
        g += '<rect x="' + x + '" y="' + (T + ih - h) + '" width="' + (bw - 2) + '" height="' + Math.max(v ? 0.5 : 0, h) + '" fill="' + s.color + '"><title>' + esc(lab + ' — ' + s.label + ' : ' + money(v)) + '</title></rect>';
      });
    }
    if (tick(i)) g += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(lab) + '</text>';
  });
  g += '<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ih) + '" y2="' + (T + ih) + '"/>';
  const legend = '<div class="legend">' + series.map((s) => '<span><i style="background:' + s.color + '"></i>' + esc(s.label) + '</span>').join('') + '</div>';
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.title || 'Graphique') + '">' + g + '</svg>' + legend;
}
function lineChart(labels, values, opts) {
  opts = opts || {};
  const { W, H } = chartSize(opts.h || 260), L = 46, R = 16, T = 30, B = 28;
  if (!labels.length) return '<div class="empty">Aucune donnée.</div>';
  const lo = Math.min(0, ...values), hi = niceMax(Math.max(1, ...values));
  const iw = W - L - R, ih = H - T - B;
  const x = (i) => L + (labels.length === 1 ? iw / 2 : (iw * i) / (labels.length - 1));
  const y = (v) => T + ih - ((v - lo) / (hi - lo)) * ih;
  let g = '<defs><linearGradient id="lcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F6FC4" stop-opacity=".3"/><stop offset="1" stop-color="#2F6FC4" stop-opacity=".02"/></linearGradient></defs>';
  for (let k = 0; k <= 4; k++) { const v = lo + ((hi - lo) * k) / 4; g += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 3) + '" text-anchor="end">' + shortNum(v) + '</text>'; }
  const pts = values.map((v, i) => x(i) + ',' + y(v)).join(' ');
  g += '<polygon points="' + x(0) + ',' + y(Math.max(lo, 0)) + ' ' + pts + ' ' + x(values.length - 1) + ',' + y(Math.max(lo, 0)) + '" fill="url(#lcg)"/>';
  g += '<polyline points="' + pts + '" fill="none" stroke="' + C.navy + '" stroke-width="2.5" stroke-linejoin="round"/>';
  const last = values.length - 1;
  values.forEach((v, i) => { g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="' + (i === last ? 5 : 3) + '" fill="' + (i === last ? C.orange : '#fff') + '" stroke="' + (i === last ? '#fff' : C.navy) + '" stroke-width="1.5"><title>' + esc(labels[i] + ' : ' + money(v)) + '</title></circle>'; });
  // Le dernier montant est écrit en clair : c'est lui qu'on cherche
  g += '<text class="now" x="' + (W - R + 6) + '" y="' + Math.max(16, y(values[last]) - 12) + '" text-anchor="end">' + esc(money(values[last])) + '</text>';
  const tick = monthTicks(labels.length, iw, 56);
  labels.forEach((l, i) => { if (tick(i)) g += '<text x="' + (i === last ? W - R + 6 : x(i)) + '" y="' + (H - 8) + '" text-anchor="' + (i === last && last ? 'end' : 'middle') + '">' + esc(l) + '</text>'; });
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.title || 'Évolution') + '">' + g + '</svg>';
}

/* ---------- Tableau de bord ---------- */
ACTIONS.todoLate = () => { STATE.memberFilter = 'reta'; go('membres'); };
/* Ce qui demande une action aujourd'hui, avant tous les chiffres : seulement les points qui comptent au moins un cas */
function todoPanel(late, loans, pending) {
  const slips = canSee('fiches') ? (DB.fiches || []).filter((f) => f.st === 'tann').length : 0;
  const fines = DB.members.filter((m) => m.statut !== 'Inactif' && memberStats(m.code).amendesDues > 0).length;
  const n = (x, one, many) => (x > 1 ? many : one);
  const list = [
    [late, 'previsions', n(late, L2('membre en retard de cotisation', 'manm an reta sou kotizasyon'), L2('membres en retard de cotisation', 'manm an reta sou kotizasyon')), 1],
    [loans, 'prets', n(loans, L2('versement de prêt en retard', 'vèsman prè an reta'), L2('versements de prêt en retard', 'vèsman prè an reta')), 1],
    [slips, 'fiches', n(slips, L2('fiche à vérifier', 'fich pou verifye'), L2('fiches à vérifier', 'fich pou verifye'))],
    [pending, 'demandes', n(pending, L2('demande de prêt en attente', 'demann prè k ap tann'), L2('demandes de prêt en attente', 'demann prè k ap tann'))],
    [fines, 'membres', n(fines, L2('membre avec une amende à payer', 'manm ki gen amand pou peye'), L2('membres avec une amende à payer', 'manm ki gen amand pou peye'))],
  ].filter((x) => x[0]);
  return '<section class="panel todo"><div class="panel-head"><h2>' + L2('À suivre', 'Sa pou w swiv') + '</h2></div>' + (list.length ? '<div class="todo-l">' + list.map((x) =>
    '<button ' + (x[1] === 'membres' ? 'data-act="todoLate"' : 'data-go="' + x[1] + '"') + (x[3] ? ' class="u"' : '') + '><b>' + x[0] + '</b><span>' + x[2] + '</span>' + ic('ch') + '</button>').join('') + '</div>' :
    '<p class="todo-0">' + ic('check') + L2('Rien en retard, rien en attente.', 'Pa gen anyen an reta, pa gen anyen k ap tann.') + '</p>') + '</section>';
}
PAGES.dashboard = function () {
  const T = treasury();
  const actifs = DB.members.filter((m) => m.statut !== 'Inactif').length;
  const enCours = DB.prets.filter((p) => p.status !== 'Remboursé');
  const resteP = sum(enCours, (p) => loanTotals(p).reste);
  const dep = sum(DB.depenses, (d) => d.montant);
  const months = activityMonths();
  const evo = months.map((k) => actifAt(endOfMonth(k)));
  const recent = buildJournal().slice(-10).reverse();
  const late = DB.members.filter((m) => m.statut !== 'Inactif').map((m) => memberStats(m.code)).filter((s) => s.reste > 0);
  const pending = DB.demandes_pret.filter((d) => d.statut === 'En attente');
  const unnamed = DB.members.filter((m) => !m.nom).length;
  return meetingBanner() + fineBanner() +
    (unnamed ? '<div class="banner soft"><span class="bt">' + unnamed + ' membre(s) sans nom.</span><span>Importez votre sauvegarde ou complétez les fiches dans « Membres ».</span><div class="right"><button class="btn btn-sm" data-go="membres">Ouvrir Membres</button></div></div>' : '') +
    pageHead('Gestion', t('dashboard'), 'Situation au ' + esc(fmtD(today())) + ' · exercice ' + esc(fiscalLabel())) +
    todoPanel(late.length, sum(enCours, (p) => loanTotals(p).retard), pending.length) +
    '<div class="kpis">' +
      kpi('Membres actifs', actifs + ' <small>/ ' + DB.members.length + '</small>', '', 'navy') +
      kpi('Caisse Verte', fmt(T.verteFonds) + ' <small>HTG</small>', 'dont prêtée : ' + fmt(T.prets), 'green') +
      kpi('Caisse Rouge', fmt(T.rougeFonds) + ' <small>HTG</small>', 'solidarité', 'red') +
      kpi('Banque CAP-AIDER', fmt(T.banque) + ' <small>HTG</small>', T.caisse ? 'liquidité : ' + fmt(T.caisse) : 'aucune liquidité en main', 'navy', T.banque < 0 ? 'neg' : '') +
      kpi('Prêts en cours', enCours.length + ' <small>· ' + fmt(resteP) + ' HTG</small>', 'reste à rembourser', 'orange') +
      kpi('Dépenses', fmt(dep) + ' <small>HTG</small>', DB.depenses.length + ' pièce(s)', '') +
    '</div>' +
    '<div class="grid-2-1">' +
      panel('Évolution de l’actif', lineChart(months.map((k) => monthLabel(k, true)), evo, { title: 'Actif total par mois' }), { meta: 'encaisse + banque + prêts, fin de mois' }) +
      panel('Fonds (statuts art. 25)', '<dl class="dl">' +
          '<dt>Caisse Verte</dt><dd class="num">' + money(T.verteFonds) + '</dd>' +
          '<dt>— prêtée</dt><dd class="num">' + money(T.prets) + '</dd>' +
          '<dt>— disponible</dt><dd class="num">' + money(T.verteDispo) + '</dd>' +
          '<dt>Caisse Rouge</dt><dd class="num">' + money(T.rougeFonds) + '</dd></dl>') +
    '</div>' +
    panel('Activité récente', table(['Date', 'Pièce', 'Libellé', ['Montant', 'n']], recent.map((e) =>
      '<tr><td class="num">' + fmtD(e.date) + '</td><td class="code">' + esc(e.piece) + '</td><td>' + esc(e.lib) + '</td><td class="n">' + fmt(sum(e.lines, (l) => l.d)) + '</td></tr>')), { flush: true });
};
/* Exercice de la mutuelle : 1er avril → 31 mars (jour/mois de début repris des Paramètres) */
function fiscalRange(d) {
  const ref = parseD(RULES.fiscal_start) || new Date(2026, 3, 1); d = parseD(d) || today();
  let y = d.getFullYear();
  if (d < new Date(y, ref.getMonth(), ref.getDate())) y--;
  const from = new Date(y, ref.getMonth(), ref.getDate());
  return { from, to: new Date(y + 1, ref.getMonth(), ref.getDate() - 1) };
}
function fiscalLabel(d) {
  const r = fiscalRange(d);
  return r.from.getDate() + ' ' + MOIS[r.from.getMonth()] + ' ' + r.from.getFullYear() + ' → ' + r.to.getDate() + ' ' + MOIS[r.to.getMonth()] + ' ' + r.to.getFullYear();
}

/* ---------- Membres ---------- */
ACTIONS.searchMember = (_id, el) => { STATE.q = el.value; render(); };
function memberSheet(code) {
  const m = getMember(code); if (!m) return '<div class="empty">Membre introuvable.</div>';
  const s = memberStats(code); const sc = creditScore(code);
  const loan = s.loan; const lt = loan ? loanTotals(loan) : null;
  return pageHead('Membres', memberName(m), '<span class="code">' + m.code + '</span> · adhésion ' + esc(m.date_adhesion || '—'),
    '<button class="btn" data-go="membres">← Liste</button>' + (canEdit() ? '<button class="btn btn-primary" data-act="editMember" data-id="' + code + '">' + t('edit') + '</button>' : '')) +
    '<div class="grid-2-1"><div>' +
      '<section class="panel"><div class="panel-head"><h2>Coordonnées</h2><span>' + statusBadge(m.statut) + '</span></div>' +
        '<div class="panel-body"><dl class="dl">' +
          '<dt>Téléphone</dt><dd>' + esc(m.telephone || '—') + '</dd><dt>Email</dt><dd>' + esc(m.email || '—') + '</dd>' +
          '<dt>Adresse</dt><dd>' + esc(m.adresse || '—') + '</dd><dt>NIF</dt><dd class="num">' + esc(m.nif || '—') + '</dd>' +
          '<dt>Date de naissance</dt><dd>' + esc(m.date_naissance || '—') + '</dd><dt>Profession</dt><dd>' + esc(m.profession || '—') + '</dd>' +
          '<dt>Portail membre</dt><dd>' + (m.portal_password ? 'mot de passe défini' : '<span class="muted">aucun mot de passe</span>') + '</dd></dl></div></section>' +
      panel('Historique des cotisations', table(['Date', ['Verte', 'n'], ['Rouge', 'n'], ['Total', 'n'], 'Mode'], s.cots.slice().sort((a, b) => parseD(b.date) - parseD(a.date)).map((c) =>
        '<tr><td class="num">' + esc(c.date) + '</td><td class="n">' + fmt(c.verte) + '</td><td class="n">' + fmt(c.rouge) + '</td><td class="n">' + fmt(num(c.verte) + num(c.rouge)) + '</td><td>' + esc(c.mode) + '</td></tr>'),
        '<tr><td>Total</td><td class="n">' + fmt(s.verte) + '</td><td class="n">' + fmt(s.rouge) + '</td><td class="n">' + fmt(s.total) + '</td><td></td></tr>'), { flush: true }) +
    '</div><div>' + duePanel(m) +
      '<div class="kpis" style="grid-template-columns:1fr 1fr">' + kpi('Versé', fmt(s.total), 'attendu ' + fmt(s.attendu), 'green') + kpi('Reste dû', fmt(s.reste), s.statut, s.reste ? 'red' : 'green') +
        kpi('Amendes dues', fmt(s.amendesDues), (finePaidText(s) || 'payées ' + fmt(s.amendesPaid)) + '<div class="kt3 fnd">' + fineDetail(s) + '</div>' + cotLateDetail(s), 'orange') + kpi('Grille (auto)', fmt(sc.auto) + ' <small>/' + sc.autoMax + '</small>', '+ appréciation du comité /' + GRILLE.pts_comite, 'navy') + '</div>' +
      panel('Présences', attendanceSummary(s)) +
      panel('Prêt en cours', loan ? '<dl class="dl"><dt>Capital</dt><dd class="num">' + money(loan.capital) + '</dd><dt>Remboursé</dt><dd class="num">' + money(lt.rembourse) + '</dd>' +
        '<dt>Reste</dt><dd class="num">' + money(lt.reste) + '</dd><dt>Mensualités</dt><dd class="num">' + lt.nbPaid + ' / ' + lt.nb + '</dd></dl>' +
        '<div style="margin-top:10px"><button class="btn btn-sm" data-act="openLoan" data-id="' + loan.id + '">Voir l’échéancier</button></div>' : '<span class="muted">Aucun prêt en cours.</span>') +
    '</div></div>';
}
/* Fiche du membre : le total à verser et tout ce qu'il contient : cotisations, amendes par motif, prêt mois par mois */
function duePanel(m) {
  const s = dueNow(m.code); if (!s.totalAVerser) return '';
  const rows = dueLines(s).flatMap((x) => (x[0] === 'pre' && s.loanDues.length > 1 ? s.loanDues.map((r) => [L2('Prêt, ', 'Prè, ') + monthNames([r.due]) + (r.cap ? '' : L2(' (intérêt)', ' (enterè)')), r.du]) : x[0] === 'ama' ? fineRows(s, finePaidText(s)).map((r) => [L2('Amende : ', 'Amand: ') + r[0].toLowerCase(), r[1]]).concat(finePaidText(s) ? [[L2('Amendes déjà payées', 'Amand ki peye deja'), -s.amendesPaid]] : []) : [[x[1], x[2]]]));
  return panel(L2('Total à verser avant le ', 'Total pou peye anvan ') + dayMonth(nextMeeting()), '<p class="ddn"><b data-raw>' + esc(memberName(m)) + '</b> <span class="code">' + m.code + '</span></p><div class="lin">' + rows.map((x) => '<div><span>' + x[0] + '</span><i>' + (x[1] < 0 ? '− ' + fmt(-x[1]) : fmt(x[1])) + '</i></div>').join('') + '<div class="ktl"><span>Total</span><i>' + money(s.totalAVerser) + '</i></div></div><div style="margin-top:10px">' + detailBtn(m.code) + '</div>');
}
function cotLateDetail(s) {
  const late = (s.cotMonths || []).filter((x) => x.late);
  return late.length ? '<div class="muted" style="font-size:11.5px;margin-top:4px">Amende cotisation : ' + late.length + ' × ' + fmt(RULES.amende_cot_retard) + ' = ' + money(late.length * num(RULES.amende_cot_retard)) + ' (' + late.map((x) => monthLabel(x.key, true)).join(', ') + ')</div>' : '';
}
function attendanceSummary(s) {
  const lbl = { present: 'Présent', retard: 'Retard', represente: 'Représenté', absence: 'Absent' };
  const cls = { present: 'b-green', retard: 'b-orange', represente: 'b-navy', absence: 'b-red' };
  return '<div class="num" style="font-size:16px;font-weight:600">' + s.presents + ' / ' + s.meetings.length + ' réunions</div>' +
    '<div class="muted" style="margin:4px 0 8px">' + s.absentDates.length + ' absence(s) · ' + s.retards + ' retard(s)</div>' + (s.attendance.some((a) => a.motive) ? '<div class="muted" style="margin:-4px 0 8px">' + L2('Motivé : pas d’amende.', 'Motive: pa gen amand.') + '</div>' : '') +
    (s.attendance.length ? '<div style="display:flex;flex-wrap:wrap;gap:4px">' + s.attendance.slice().reverse().map((a) =>
      '<span class="badge ' + cls[a.type] + '" title="' + lbl[a.type] + '">' + fmtD(a.date).slice(0, 5) + ' · ' + lbl[a.type] + '</span>' + (a.motive ? '<span class="badge b-grey">' + L2('motivé', 'motive') + '</span>' : '') + (repName(s.member.code, a.date) ? '<span class="muted" data-raw>' + esc(repName(s.member.code, a.date)) + '</span>' : '')).join('') + '</div>' : '<span class="muted">Aucune réunion enregistrée.</span>');
}
function memberForm(m) {
  const isNew = !m; m = m || { code: nextMemberCode(), statut: 'Actif', can_see_documents: true };
  return '<div class="form-grid">' +
    '<div class="full" style="display:flex;gap:12px;align-items:center"><span id="ph-prev">' + avatar(m) + '</span>' +
      '<div><button type="button" class="btn btn-sm" data-act="pickPhoto">Choisir une photo</button> ' +
      (m.photo ? '<button type="button" class="btn btn-sm btn-danger" data-act="clearPhoto">Retirer</button>' : '') +
      '<div class="hint muted" style="font-size:11px;margin-top:4px">JPG ou PNG, 2 Mo max — réduite automatiquement.</div></div>' +
      '<input type="hidden" name="photo" value="' + esc(m.photo || '') + '"></div>' +
    field('Code', input('code', m.code, isNew ? 'required' : 'readonly')) +
    field('Statut', select('statut', ['Actif', 'Inactif'], m.statut)) +
    field('Nom', input('nom', m.nom, 'required')) + field('Prénom', input('prenom', m.prenom)) +
    field('Téléphone', input('telephone', m.telephone, 'type="tel"')) + field('Email', input('email', m.email, 'type="email"')) +
    field('Adresse', input('adresse', m.adresse), 'full') +
    field('NIF', input('nif', m.nif)) + field('Date d’adhésion', input('date_adhesion', toISO(m.date_adhesion), 'type="date"')) +
    field('Date de naissance', input('date_naissance', toISO(m.date_naissance), 'type="date"')) + field('Profession', input('profession', m.profession)) +
    field('Mot de passe du portail', input('portal_password', m.portal_password || '', 'autocapitalize="off" autocorrect="off"'), '', 'Le membre se connecte avec son code (' + esc(m.code) + ') et ce mot de passe.') +
    field('Documents', '<label class="check"><input type="checkbox" name="can_see_documents"' + (m.can_see_documents ? ' checked' : '') + '> Peut voir Statuts et Règlement</label>') +
    '</div>';
}
function nextMemberCode() { const n = DB.members.reduce((mx, m) => Math.max(mx, parseInt(String(m.code).replace(/\D/g, ''), 10) || 0), 0) + 1; return 'M' + String(n).padStart(3, '0'); }
function openMemberEdit(code) {
  const m = code ? getMember(code) : null;
  openModal({
    title: m ? 'Modifier — ' + m.code : 'Nouveau membre', body: memberForm(m), submit: t('save'), wide: true,
    onSubmit: (d) => {
      if (!d.nom.trim()) { toast('Le nom est obligatoire.', 'err'); return false; }
      const code2 = (d.code || '').trim().toUpperCase();
      if (!m && getMember(code2)) { toast('Ce code existe déjà.', 'err'); return false; }
      const target = m || Object.assign(clone(seedMember(code2, '', '')), { portal_password: '' });
      const oldPwd = target.portal_password; if (!pwdAccept(d.portal_password, oldPwd, Object.assign({}, target, { nom: d.nom, prenom: d.prenom, telephone: d.telephone }))) return false;
      Object.assign(target, {
        nom: d.nom.trim().toUpperCase(), prenom: d.prenom.trim(), statut: d.statut, telephone: d.telephone.trim(), email: d.email.trim(),
        adresse: d.adresse.trim(), nif: d.nif.trim(), date_adhesion: fmtD(d.date_adhesion), date_naissance: fmtD(d.date_naissance),
        profession: d.profession.trim(), portal_password: d.portal_password, can_see_documents: d.can_see_documents, photo: d.photo,
      });
      if (!m) DB.members.push(target);
      if (saveDB()) toast('Fiche enregistrée.', 'ok');
      DB.prets.forEach((p) => { if (p.code_membre === target.code) p.nom_membre = memberName(target); });
      if (m && oldPwd !== target.portal_password && typeof memberPasswordChanged === 'function') memberPasswordChanged(target.code, oldPwd, target.portal_password);
      render();
    },
  });
}
ACTIONS.editMember = (code) => openMemberEdit(code);
ACTIONS.newMember = () => openMemberEdit(null);
ACTIONS.pickPhoto = () => pickFile('image/*', (f) => {
  if (f.size > 2 * 1024 * 1024) { toast('Photo trop lourde (2 Mo maximum).', 'err'); return; }
  readImage(f, 360, 0.82).then((data) => {
    const form = document.querySelector('#modal form'); if (!form) return;
    form.querySelector('[name=photo]').value = data;
    document.getElementById('ph-prev').innerHTML = '<span class="avatar"><img alt="" src="' + data + '"></span>';
  }).catch((e) => toast(e.message, 'err'));
});
ACTIONS.clearPhoto = (_i, el) => { const form = el.closest('form'); form.querySelector('[name=photo]').value = ''; document.getElementById('ph-prev').innerHTML = '<span class="avatar">—</span>'; el.remove(); };

/* ---------- Cotisations ---------- */
PAGES.cotisations = function () {
  const f = STATE.filt || {};
  let list = DB.cotisations.map((c, i) => Object.assign({ i }, c));
  if (f.code) list = list.filter((c) => c.code === f.code);
  if (f.month) list = list.filter((c) => monthKey(c.date) === f.month);
  list.sort((a, b) => (parseD(b.date) - parseD(a.date)) || a.code.localeCompare(b.code));
  const months = [...new Set(DB.cotisations.map((c) => monthKey(c.date)))].sort().reverse();
  const sel = selSet('cot');
  const rows = list.map((c) => '<tr' + (sel.has(c.i) ? ' class="row-sel"' : '') + '>' + (canEdit() ? '<td class="c"><input type="checkbox" aria-label="Sélectionner" data-change="selToggle" data-id="cot:' + c.i + '"' + (sel.has(c.i) ? ' checked' : '') + '></td>' : '') + '<td class="num">' + esc(c.date) + '</td><td><span class="code">' + c.code + '</span> ' + esc(nameOf(c.code)) + (isDouble(c) ? ' <span class="badge b-orange" title="Même membre, même mois, même montant, saisi par deux personnes">à vérifier : double ?</span>' : '') + '</td>' +
    '<td class="n">' + fmt(c.verte) + '</td><td class="n">' + fmt(c.rouge) + '</td><td class="n">' + fmt(num(c.verte) + num(c.rouge)) + '</td><td>' + esc(c.mode) + '</td>' +
    '<td class="act"><button class="btn btn-sm" data-act="cotReceipt" data-id="' + c.i + '">Reçu</button>' +
    (canEdit() ? '<button class="btn btn-sm" data-act="cotEdit" data-id="' + c.i + '">' + t('edit') + '</button><button class="btn btn-sm btn-danger" data-act="cotDel" data-id="' + c.i + '">' + t('del') + '</button>' : '') + '</td></tr>');
  return pageHead('Gestion', t('cotisations'), list.length + ' cotisation(s) · ' + money(sum(list, (c) => num(c.verte) + num(c.rouge))),
    canEdit() ? '<button class="btn" data-act="amendeNew">Encaisser une amende</button><button class="btn btn-primary" data-act="cotNew">Nouvelle cotisation</button>' : '') +
    '<section class="panel"><div class="toolbar">' +
      '<select data-change="cotFilterCode"><option value="">Tous les membres</option>' + memberOptions().map((o) => '<option value="' + o.v + '"' + (f.code === o.v ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') + '</select>' +
      '<select data-change="cotFilterMonth"><option value="">Tous les mois</option>' + months.map((k) => '<option value="' + k + '"' + (f.month === k ? ' selected' : '') + '>' + monthLabel(k) + '</option>').join('') + '</select>' +
      modeSummary(list) + '</div>' + (canEdit() ? bulkBar('cot', list.map((c) => c.i)) : '') +
      table((canEdit() ? [['', 'c']] : []).concat(['Date', 'Membre', ['Verte', 'n'], ['Rouge', 'n'], ['Total', 'n'], 'Mode', '']), rows,
      '<tr>' + (canEdit() ? '<td></td>' : '') + '<td colspan="2">Total</td><td class="n">' + fmt(sum(list, (c) => c.verte)) + '</td><td class="n">' + fmt(sum(list, (c) => c.rouge)) + '</td><td class="n">' + fmt(sum(list, (c) => num(c.verte) + num(c.rouge))) + '</td><td colspan="2"></td></tr>') + '</section>' +
    amendesPanel() + inscriptionsPanel();
};
ACTIONS.cotFilterCode = (_i, el) => { STATE.filt = Object.assign({}, STATE.filt, { code: el.value }); render(); };
ACTIONS.cotFilterMonth = (_i, el) => { STATE.filt = Object.assign({}, STATE.filt, { month: el.value }); render(); };
function cotForm(c) {
  c = c || { date: fmtD(nextMeetingOrToday()), verte: RULES.cot_verte, rouge: RULES.cot_rouge, mode: BANK };
  return '<div class="form-grid">' + field(t('member'), select('code', memberOptions(true), c.code), 'full') +
    field(t('date'), input('date', toISO(c.date), 'type="date" required')) + field('Mode', select('mode', [BANK, CASH], c.mode)) +
    field('Caisse Verte (HTG)', input('verte', c.verte, 'type="number" min="0" step="any" inputmode="decimal"')) +
    field('Caisse Rouge (HTG)', input('rouge', c.rouge, 'type="number" min="0" step="any" inputmode="decimal"')) + '</div>';
}
function nextMeetingOrToday() { const d = lastThursdayOf(today()); return d <= today() && daysBetween(d, today()) < 7 ? d : today(); }
/* Ajoute une fiche, ou remplace la fiche « id » en gardant son numéro et son auteur */
function putRow(arr, id, rec) {
  DB[arr] = DB[arr] || [];
  if (!id) { DB[arr].push(rec); return true; }
  const i = DB[arr].findIndex((x) => x._id === id);
  if (i < 0) { toast('Cette ligne vient d’être supprimée par une autre personne.', 'err'); render(); return false; }
  Object.keys(DB[arr][i]).forEach((k) => { if (k[0] === '_') rec[k] = DB[arr][i][k]; });
  DB[arr][i] = rec; return true;
}
function saveCot(d, id, sure) {
  if (!d.code || !d.date) { toast('Membre et date obligatoires.', 'err'); return false; }
  if (num(d.verte) + num(d.rouge) <= 0) { toast('Le montant doit être supérieur à zéro.', 'err'); return false; }
  const rec = { date: fmtD(d.date), code: d.code, verte: num(d.verte), rouge: num(d.rouge), mode: d.mode };
  // Déjà une cotisation ce mois-ci pour ce membre : on demande confirmation (un arriéré se paie parfois en deux fois)
  const deja = sameMonthCots(rec.code, rec.date, id); const old = id && DB.cotisations.find((c) => c._id === id);
  if (!sure && deja.length && !(old && old.code === rec.code && monthKey(old.date) === monthKey(rec.date))) {
    openModal({
      title: 'Cotisation déjà saisie ?', submit: 'Oui, enregistrer quand même',
      body: '<p style="margin-top:0"><b>' + esc(nameOf(rec.code)) + '</b> a déjà ' + (deja.length > 1 ? deja.length + ' cotisations' : 'une cotisation') + ' pour <b>' + esc(monthLabel(monthKey(rec.date)).toLowerCase()) + '</b> :</p>' +
        deja.map((c) => '<div class="banner soft" style="margin:0 0 6px"><span>' + esc(c.date) + ' · <b class="num">' + money(num(c.verte) + num(c.rouge)) + '</b> · ' + esc(c.mode) + '</span>' + whoWhen(c).replace('margin-top:10px;', '') + '</div>').join('') +
        '<p style="margin-bottom:0">Enregistrer en plus <b class="num">' + money(rec.verte + rec.rouge) + '</b> du ' + esc(rec.date) + ' ?</p>',
      onSubmit: () => { saveCot(d, id, true); },
    });
    return false;
  }
  if (old && old.dep) { rec.dep = old.dep; rec.mode = CASH; } // déjà déposé à la banque : le lien reste
  if (!putRow('cotisations', id, rec)) return true;
  if (saveDB()) toast('Cotisation enregistrée.', 'ok');
  render();
}
ACTIONS.cotNew = () => openModal({ title: 'Nouvelle cotisation', body: cotForm(), submit: t('save'), onSubmit: (d) => saveCot(d) });
ACTIONS.cotEdit = (i) => { const c = DB.cotisations[+i]; openModal({ title: 'Modifier la cotisation', body: cotForm(c) + whoWhen(c), submit: t('save'), onSubmit: (d) => saveCot(d, c._id) }); };
ACTIONS.cotDel = (i) => { const c = DB.cotisations[+i]; confirmBox('Supprimer la cotisation', 'Supprimer la cotisation de <b>' + esc(nameOf(c.code)) + '</b> du ' + esc(c.date) + ' (' + money(num(c.verte) + num(c.rouge)) + ') ?', () => { DB.cotisations.splice(+i, 1); selSet('cot').clear(); saveDB(); toast('Cotisation supprimée.', 'ok'); render(); }, t('del')); };
ACTIONS.cotReceipt = (i) => {
  const c = DB.cotisations[+i];
  openModal({
    title: 'Reçu de cotisation', footLeft: '<button type="button" class="btn" onclick="printReceipt()">' + t('print') + '</button>',
    body: '<div id="receipt" class="report" style="padding:18px"><div class="report-head">' + logoImg() + '<div><div class="t1">' + esc(musoName()) + '</div><div class="t2">Reçu de cotisation · ' + esc(SETTINGS.muso_lieu || '') + '</div></div>' +
      '<div class="t3"><div class="num">N° COT-' + (+i + 1) + '</div><div>' + esc(c.date) + '</div></div></div>' +
      '<dl class="dl" style="margin-top:12px"><dt>Membre</dt><dd><span class="code">' + c.code + '</span> ' + esc(nameOf(c.code)) + '</dd>' +
      '<dt>Caisse Verte</dt><dd class="num">' + money(c.verte) + '</dd><dt>Caisse Rouge</dt><dd class="num">' + money(c.rouge) + '</dd>' +
      '<dt>Total</dt><dd class="num"><b>' + money(num(c.verte) + num(c.rouge)) + '</b></dd><dt>Mode</dt><dd>' + esc(c.mode) + '</dd></dl>' +
      '<div class="sig"><div>Le membre</div><div>Le trésorier</div></div></div>',
  });
};
window.printReceipt = function () { printHTML('Reçu ' + musoName(), document.getElementById('receipt').outerHTML); };
ACTIONS.amendeNew = (code) => openModal({
  title: 'Encaisser une amende', submit: t('save'),
  body: '<div class="form-grid">' + field(t('member'), select('code', memberOptions(true), code), 'full') +
    field('Motif', select('motif', AMENDE_TYPES.map((a) => ({ v: a.v, l: a.l + (a.key ? ' — ' + fmt(RULES[a.key]) + ' HTG' : '') })), 'absence')) +
    field(t('date'), input('date', toISO(today()), 'type="date"')) +
    field(t('amount') + ' (HTG)', input('montant', RULES.amende_absence, 'type="number" min="0" step="any"')) +
    field('Mode', select('mode', [BANK, CASH], BANK)) + '</div>',
  onOpen: (el) => {
    const f = el.querySelector('form');
    f.motif.addEventListener('change', () => { const a = AMENDE_TYPES.find((x) => x.v === f.motif.value); if (a && a.key) f.montant.value = RULES[a.key]; });
  },
  onSubmit: (d) => {
    if (num(d.montant) <= 0) { toast('Montant invalide.', 'err'); return false; }
    const bad = fineAmountBad(d); if (bad) { toast(bad, 'err'); return false; }
    DB.amendes_paid.push({ date: fmtD(d.date), code: d.code, montant: num(d.montant), motif: d.motif, mode: d.mode });
    saveDB(); toast('Amende enregistrée.', 'ok'); render();
  },
});
/* Feuille de présence d'une réunion : présent / retard / représenté / absent */
/* Toutes les réunions possibles (dernier jeudi de chaque mois) depuis le démarrage, les plus récentes d'abord */
function pastMeetingOptions() {
  const out = []; const start = parseD(RULES.mutuelle_start); const held = new Set(heldMeetingDates().map(fmtD));
  for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= today(); d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const m = lastThursday(d.getFullYear(), d.getMonth());
    if (m <= today()) out.push({ v: toISO(m), l: longDate(m) + (held.has(fmtD(m)) ? '' : ' — aucune saisie') });
  }
  return out.reverse();
}
/* « Représenté par » : un membre présent (ou en retard) représente une seule personne. at(code) : le pointage, reps : [membre, représentant].
   Rend la première erreur : { code, tx }. old : feuilles d'avant cette liste, où le nom peut manquer. */
function repError(at, reps, old) {
  const seen = new Map();
  for (const [code, rep] of reps) {
    if (!rep) { if (old(code)) continue; return { code, tx: L2('Choisissez qui représente ', 'Chwazi moun ki reprezante ') + firstLast(code) + '.' }; }
    if (rep === REP_OTHER) continue;
    if (!['present', 'retard'].includes(at(rep))) return { code, tx: firstLast(rep) + L2(' n’est pas marqué présent. Il faut être là pour représenter ', ' pa make la. Fòk moun nan la pou l reprezante ') + firstLast(code) + '.' };
    if (seen.has(rep)) return { code, tx: firstLast(rep) + L2(' représente déjà ', ' deja reprezante ') + firstLast(seen.get(rep)) + L2('. Une seule personne par membre.', '. Yon sèl moun pou chak manm.') };
    seen.set(rep, code);
  }
  return null;
}
ACTIONS.attendanceSheet = (iso) => {
  const d = parseD(iso) || (lastThursdayOf(today()) <= today() ? lastThursdayOf(today()) : lastThursday(today().getFullYear(), today().getMonth() - 1));
  const optsFor = (date) => { const o = pastMeetingOptions(); if (!o.some((x) => x.v === toISO(date))) o.unshift({ v: toISO(date), l: longDate(date) }); return o; };
  const bodyFor = (date) => '<div class="field" style="max-width:320px;margin-bottom:12px"><label>Réunion</label>' + select('date', optsFor(date), toISO(date)) + '</div>' +
    '<div class="att-all"><button type="button" class="btn" data-all="present">Tous présents</button><span>puis touchez seulement les autres</span></div>' +
    '<div class="att">' + DB.members.filter((m) => m.statut !== 'Inactif').sort(sortByCode).map((m) => {
      const rec = attendanceRecord(m.code, date); const type = attendanceType(m.code, date); const why = rec ? rec.reason || '' : '';
      return '<div class="att-r"><div class="att-n"><b data-raw>' + esc(memberName(m)) + '</b><small>' + m.code + '</small></div>' +
        '<div class="att-s" role="radiogroup" aria-label="' + esc(memberName(m)) + '">' + ATT_TYPES.map((x) => '<label class="a-' + x.v + '"><input type="radio" name="att_' + m.code + '" value="' + x.v + '"' + (x.v === type ? ' checked' : '') + '><span>' + x.l.replace(/ \(.*/, '') + '</span></label>').join('') + '</div>' +
        '<select class="att-p" data-raw name="rep_' + m.code + '" aria-label="' + L2('Représenté par', 'Moun ki reprezante l') + '"><option value="">' + L2('Représenté par…', 'Ki moun ki reprezante l?') + '</option>' +
          DB.members.filter((x) => x.statut !== 'Inactif' && x.code !== m.code && !isBlankMember(x)).sort(sortByCode).concat({ code: REP_OTHER }).map((x) => '<option value="' + x.code + '"' + (rec && rec.type === 'represente' && rec.rep === x.code ? ' selected' : '') + '>' + (x.code === REP_OTHER ? L2('Famille ou autre (pas membre)', 'Fanmi oswa lòt moun (pa manm)') : esc(properName(x))) + '</option>').join('') + '</select>' +
        '<label class="att-m"><input type="checkbox" name="mot_' + m.code + '"' + (rec && rec.motive ? ' checked' : '') + '><span>' + L2('Motivé, pas d’amende', 'Motive, pa gen amand') + '</span></label>' +
        input('reason_' + m.code, why, 'class="att-w" placeholder="' + L2('Motif (facultatif)', 'Rezon (si ou vle)') + '" aria-label="' + L2('Motif', 'Rezon') + '"' + (why ? ' data-full="1"' : '')) + '</div>';
    }).join('') + '</div>';
  openModal({
    title: 'Feuille de présence', wide: true, submit: t('save'), body: '<div id="att-body">' + bodyFor(d) + '</div>' +
      '<div class="banner soft" id="att-quorum" style="margin:10px 0 0"></div>' +
      '<div class="muted" style="margin-top:8px">Le pointage fait foi : un membre peut cotiser sans être présent. Présent, retard et représenté comptent pour le quorum (50 % + 1). Amendes : absence ' + money(RULES.amende_absence) + ', retard ' + money(RULES.amende_retard_reunion) + ', représenté : aucune.</div><div class="muted" style="margin-top:4px">' + L2('Absence ou retard motivé avant la réunion : cochez « Motivé », la personne ne paie pas cette amende. L’amende de cotisation reste due.', 'Si moun nan te motive absans li oswa reta li anvan reyinyon an, make « Motive »: li p ap peye amand sa a. Amand kotizasyon an rete.') + '</div>',
    onOpen: (el) => {
      const quorumLive = () => {
        const N = el.querySelectorAll('.att-r').length; const on = [...el.querySelectorAll('.att input[type=radio]:checked')];
        const req = Math.floor(N / 2) + 1; const pres = on.filter((s) => s.value !== 'absence').length;
        el.querySelector('#att-quorum').innerHTML = '<span class="bt">' + pres + L2(' présent(s) sur ', ' moun la sou ') + N + '</span><span>' + L2('quorum : ', 'kowòm: ') + req + ' (50 % + 1)</span>' +
          '<span class="badge ' + (pres >= req ? 'b-green">' + L2('Quorum atteint', 'Gen kowòm') : 'b-red">' + L2('Pas de quorum', 'Pa gen kowòm')) + '</span>';
      };
      // Seuls les membres présents qui ne représentent encore personne peuvent être choisis
      const repsLive = () => {
        el.querySelectorAll('.att-p').forEach((s) => { const w = el.querySelector('[name=reason_' + s.name.slice(4) + ']'); const o = s.value === REP_OTHER && el.querySelector('input[name=att_' + s.name.slice(4) + '][value=represente]').checked; w.placeholder = o ? L2('Nom de cette personne', 'Non moun sa a') : L2('Motif (facultatif)', 'Rezon (si ou vle)'); });
        const at = (c) => (el.querySelector('input[name=att_' + c + ']:checked') || {}).value; const L = [...el.querySelectorAll('.att-p')].filter((s) => at(s.name.slice(4)) === 'represente');
        L.forEach((s) => [...s.options].forEach((o) => { o.disabled = !!o.value && o.value !== REP_OTHER && !o.selected && (!['present', 'retard'].includes(at(o.value)) || L.some((z) => z !== s && z.value === o.value)); }));
      };
      const rebind = () => {
        el.querySelector('[name=date]').addEventListener('change', (e) => { const nd = parseD(e.target.value); if (nd) { el.querySelector('#att-body').innerHTML = bodyFor(nd); toCreole(el.querySelector('#att-body')); rebind(); } });
        el.querySelectorAll('.att input[type=radio]').forEach((s) => s.addEventListener('change', () => { quorumLive(); repsLive(); }));
        el.querySelectorAll('.att-p').forEach((s) => s.addEventListener('change', repsLive));
        el.querySelector('[data-all]').addEventListener('click', () => { el.querySelectorAll('.att input[value=present]').forEach((s) => { s.checked = true; }); quorumLive(); repsLive(); });
        quorumLive(); repsLive();
      };
      rebind();
    },
    onSubmit: (v) => {
      const date = fmtD(v.date); if (!date) { toast('Date invalide.', 'err'); return false; }
      const D = parseD(date); const reps = DB.members.filter((m) => v['att_' + m.code] === 'represente').map((m) => [m.code, v['rep_' + m.code] || '']);
      const bad = repError((c) => v['att_' + c], reps, (c) => { const r = attendanceRecord(c, D); return !!r && r.type === 'represente' && !r.rep; });
      if (bad) { toast(bad.tx, 'err'); const s = document.querySelector('#modal [name=rep_' + bad.code + ']'); if (s) { s.focus(); s.scrollIntoView({ block: 'center' }); } return false; }
      const first = new Map(); DB.absences.forEach((a) => { if (fmtD(a.date) === date && !first.has(a.code)) first.set(a.code, a); });
      DB.absences = DB.absences.filter((a) => fmtD(a.date) !== date || first.get(a.code) === a);
      DB.members.filter((m) => m.statut !== 'Inactif').forEach((m) => {
        // Feuille complète : le pointage fait foi (un membre peut cotiser sans être présent)
        const p = { code: m.code, date, reason: (v['reason_' + m.code] || '').trim(), type: v['att_' + m.code] }; if (!p.type) return; p.motive = !!v['mot_' + m.code] && (p.type === 'absence' || p.type === 'retard'); p.rep = p.type === 'represente' ? v['rep_' + m.code] || '' : '';
        if (first.has(m.code)) Object.assign(first.get(m.code), p); else DB.absences.push(p);
      });
      saveDB(); const q = quorumInfo(parseD(date));
      toast('Feuille du ' + date + ' enregistrée : ' + q.pres + ' présent(s) sur ' + q.N + ' — ' + (q.reached ? 'quorum atteint.' : 'PAS DE QUORUM (' + q.req + ' requis).' + (q.pres ? L2(' Les absents sans motif paient l’amende.', ' Moun ki absan san rezon ap peye amand.') : L2(' Personne n’est venu : pas d’amende.', ' Pèsonn pa t vini: pa gen amand.'))), q.reached ? 'ok' : 'warn'); render();
    },
  });
};
ACTIONS.amendeDel = (i) => confirmBox('Supprimer l’amende', 'Supprimer cette amende ?', () => { DB.amendes_paid.splice(+i, 1); selSet('am').clear(); saveDB(); render(); }, t('del'));

/* ---------- Prévisions (prochaine réunion) ---------- */
PAGES.previsions = function () {
  const d = nextMeeting();
  const rows = []; const tot = { verse: 0, reste: 0, ar: 0, re: 0, ab: 0, pret: 0, cot: 0, all: 0 };
  DB.members.filter((m) => m.statut !== 'Inactif').sort(sortByCode).forEach((m) => {
    const s = dueNow(m.code); const pret = s.loanSum;
    const sub = (x) => (x ? '<small class="muted" style="display:block;white-space:nowrap">' + x + '</small>' : '');
    // Les amendes déjà payées sont déduites d'abord de la cotisation, puis des retards, puis des absences
    const f = fineParts(s); const ar = f.cot; const re = f.ret; const ab = f.abs;
    tot.verse += s.total; tot.reste += s.reste; tot.ar += ar; tot.re += re; tot.ab += ab; tot.pret += pret; tot.cot += s.cotMois; tot.all += s.totalAVerser;
    rows.push('<tr class="clickable" data-act="dueDetail" data-id="' + m.code + '"><td class="code">' + m.code + '</td><td>' + esc(memberName(m)) + '</td>' +
      '<td class="n">' + fmt(s.total) + '</td><td class="n">' + fmt(s.reste) + sub(lateMonthNames(s.reste)) + '</td><td>' + statusBadge(s.statut) + '</td>' +
      '<td class="n">' + fmt(ar) + '</td><td class="n">' + fmt(re) + '</td><td class="n">' + fmt(ab) + ' <span class="muted">(' + s.absFined + ')</span></td><td class="n">' + fmt(pret) + sub(s.loanDues.length > 3 ? s.loanDues.length + L2(' versements', ' vèsman') : monthNames(s.loanDues.map((r) => r.due))) + '</td>' +
      '<td class="n">' + fmt(s.cotMois) + '</td><td class="n"><b>' + fmt(s.totalAVerser) + '</b></td></tr>');
  });
  return meetingBanner() + fineBanner() + pageHead('Gestion', t('previsions'), 'Réunion du ' + esc(longDate(d)) + ' · attendu à jour : ' + monthsDue() + ' × ' + fmt(COT()) + ' = ' + money(monthsDue() * COT()),
    (canEdit() ? '<button class="btn" data-act="attendanceSheet">Feuille de présence</button>' : '') + '<button class="btn" onclick="window.print()">' + t('print') + '</button>') +
    '<section class="panel">' + table(['Code', 'Membre', ['Versé', 'n'], ['Reste dû', 'n'], 'Statut', ['Amende retard cot.', 'n'], ['Amende retard réunion', 'n'], ['Amende absences', 'n'], ['Remb. prêt', 'n'], ['Cotisation du mois', 'n'], ['Total à verser', 'n']], rows,
      '<tr><td colspan="2">Totaux</td><td class="n">' + fmt(tot.verse) + '</td><td class="n">' + fmt(tot.reste) + '</td><td></td><td class="n">' + fmt(tot.ar) + '</td><td class="n">' + fmt(tot.re) + '</td><td class="n">' + fmt(tot.ab) + '</td><td class="n">' + fmt(tot.pret) + '</td><td class="n">' + fmt(tot.cot) + '</td><td class="n">' + fmt(tot.all) + '</td></tr>') +
    '<div class="section-note">Règlement interne : ' + money(RULES.amende_cot_retard) + ' par cotisation mensuelle versée en retard · ' + money(RULES.amende_absence) + ' par absence non motivée · ' + money(RULES.amende_retard_reunion) + ' par retard à la réunion (montants modifiables dans Paramètres). Les amendes déjà encaissées sont déduites.</div><div class="section-note">' + L2('Les mois se comptent tout seuls. Un mois non payé s’ajoute au total du mois suivant, avec le versement du prêt. Pas de réunion du tout : pas d’amende. Réunion sans quorum : les absents et ceux qui n’avaient pas cotisé paient l’amende.', 'Mwa yo konte poukont yo. Yon mwa ki pa peye ajoute nan total pwochen mwa a, ansanm ak vèsman prè a. Pa t gen reyinyon ditou: pa gen amand. Reyinyon san kowòm: moun ki pa t la ak moun ki pa t kotize peye amand.') + '</div></section>';
};

/* ---------- Correction du mode de paiement (Banque CAP-AIDER / Liquidité) ---------- */
/* Sélection par liste : 'cot' (cotisations) ou 'am' (amendes) ; indices dans DB */
function selSet(kind) { STATE.sel = STATE.sel || {}; STATE.sel[kind] = STATE.sel[kind] || new Set(); return STATE.sel[kind]; }
function selArray(kind) { return kind === 'cot' ? DB.cotisations : DB.amendes_paid; }
function modeSummary(list) {
  const bank = list.filter((x) => isBank(x.mode || BANK)).length;
  return '<span class="muted" style="margin-left:auto">' + bank + ' en banque · ' + (list.length - bank) + ' en liquidité</span>';
}
function bulkBar(kind, visible) {
  const sel = selSet(kind); const n = sel.size;
  return '<div class="toolbar no-print" style="background:' + (n ? 'var(--orange-050)' : '#FAFBFC') + '">' +
    '<button class="btn btn-sm" data-act="selAll" data-id="' + kind + ':' + visible.join(',') + '">Tout cocher (' + visible.length + ')</button>' +
    '<button class="btn btn-sm" data-act="selNone" data-id="' + kind + '"' + (n ? '' : ' disabled') + '>Tout décocher</button>' +
    '<span class="muted">' + (n ? '<b style="color:var(--ink)">' + n + ' sélectionnée(s)</b> — changer le mode :' : 'Cochez des lignes pour changer leur mode de paiement en une fois.') + '</span>' +
    (n ? '<button class="btn btn-sm btn-primary" data-act="selMode" data-id="' + kind + ':' + BANK + '">Banque CAP-AIDER</button>' +
      '<button class="btn btn-sm btn-accent" data-act="selMode" data-id="' + kind + ':' + CASH + '">Liquidité</button>' : '') + '</div>';
}
ACTIONS.selToggle = (key, el) => {
  const [kind, i] = key.split(':'); const s = selSet(kind);
  if (el.checked) s.add(+i); else s.delete(+i);
  render();
};
ACTIONS.selAll = (key) => { const [kind, ids] = key.split(':'); const s = selSet(kind); (ids ? ids.split(',') : []).forEach((i) => s.add(+i)); render(); };
ACTIONS.selNone = (kind) => { selSet(kind).clear(); render(); };
ACTIONS.selMode = (key) => {
  const kind = key.slice(0, key.indexOf(':')); const mode = key.slice(key.indexOf(':') + 1);
  const s = selSet(kind); const arr = selArray(kind);
  const items = [...s].map((i) => arr[i]).filter((x) => x && !x.dep); // les espèces déjà déposées gardent leur dépôt
  if (!items.length) { toast(L2('Ces lignes font partie d’un dépôt : annulez d’abord le dépôt.', 'Liy sa yo nan yon depo: anile depo a anvan.'), 'err'); return; }
  const total = sum(items, (x) => kind === 'cot' ? num(x.verte) + num(x.rouge) : x.montant);
  confirmBox('Changer le mode de paiement', items.length + ' ' + (kind === 'cot' ? 'cotisation(s)' : 'amende(s)') + ' pour <b class="num">' + money(total) + '</b> passeront en <b>' + esc(mode) + '</b>.<br><span class="muted">Le journal, la caisse et la banque seront recalculés.</span>', () => {
    items.forEach((x) => { x.mode = mode; });
    s.clear(); saveDB(); toast(items.length + ' ligne(s) passée(s) en ' + mode + '.', 'ok'); render();
  });
};
function amendesPanel() {
  const sel = selSet('am'); const af = STATE.afilt || {};
  const months = [...new Set(DB.amendes_paid.map((a) => monthKey(a.date)))].sort().reverse();
  let list = DB.amendes_paid.map((a, i) => Object.assign({ i, odd: canEdit() ? fineOdd(a) : '' }, a)); const odd = list.filter((a) => a.odd).length;
  if (af.month) list = list.filter((a) => monthKey(a.date) === af.month);
  if (af.code) list = list.filter((a) => a.code === af.code);
  if (af.motif) list = list.filter((a) => (af.motif === '?' ? a.odd : (a.motif || 'autre') === af.motif));
  list.sort((a, b) => parseD(b.date) - parseD(a.date));
  const motif = (v) => (AMENDE_TYPES.find((x) => x.v === v) || { l: '—' }).l;
  const rows = list.map((a) => '<tr' + (sel.has(a.i) ? ' class="row-sel"' : '') + '>' + (canEdit() ? '<td class="c"><input type="checkbox" aria-label="Sélectionner" data-change="selToggle" data-id="am:' + a.i + '"' + (sel.has(a.i) ? ' checked' : '') + '></td>' : '') +
    '<td class="num">' + esc(a.date) + '</td><td><span class="code">' + a.code + '</span> ' + esc(nameOf(a.code)) + '</td><td>' + esc(motif(a.motif)) + (a.odd ? ' <span class="badge b-orange">' + L2('à vérifier', 'pou verifye') + '</span><small class="muted" style="display:block">' + a.odd + '</small>' : '') + '</td>' +
    '<td class="n">' + fmt(a.montant) + '</td><td>' + esc(a.mode || BANK) + (a.mode ? '' : ' <span class="muted">(par défaut)</span>') + '</td><td class="act">' +
    (canEdit() ? '<button class="btn btn-sm" data-act="amendeEdit" data-id="' + a.i + '">' + t('edit') + '</button><button class="btn btn-sm btn-danger" data-act="amendeDel" data-id="' + a.i + '">' + t('del') + '</button>' : '') + '</td></tr>');
  return '<section class="panel"><div class="panel-head"><h2>Amendes encaissées</h2><span class="meta">' + list.length + ' · ' + money(sum(list, (a) => a.montant)) + '</span></div>' +
    (odd ? '<div class="section-note">' + odd + L2(' paiement(s) à vérifier par le comité. L’application ne les change pas.', ' peman pou komite a verifye. Aplikasyon an pa chanje yo.') + '</div>' : '') +
    '<div class="toolbar"><select data-change="amFilter" data-id="month"><option value="">Tous les mois</option>' + months.map((k) => '<option value="' + k + '"' + (af.month === k ? ' selected' : '') + '>' + monthLabel(k) + '</option>').join('') + '</select>' +
    '<select data-change="amFilter" data-id="code"><option value="">Tous les membres</option>' + memberOptions().map((o) => '<option value="' + o.v + '"' + (af.code === o.v ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') + '</select>' +
    '<select data-change="amFilter" data-id="motif"><option value="">Tous les motifs</option>' + (odd || af.motif === '?' ? '<option value="?"' + (af.motif === '?' ? ' selected' : '') + '>' + L2('À vérifier', 'Pou verifye') + '</option>' : '') + AMENDE_TYPES.map((x) => '<option value="' + x.v + '"' + (af.motif === x.v ? ' selected' : '') + '>' + esc(x.l) + '</option>').join('') + '</select>' +
    modeSummary(list) + '</div>' +
    (canEdit() ? bulkBar('am', list.map((a) => a.i)) : '') +
    table((canEdit() ? [['', 'c']] : []).concat(['Date', 'Membre', 'Motif', ['Montant', 'n'], 'Mode', '']), rows,
      '<tr>' + (canEdit() ? '<td></td>' : '') + '<td colspan="3">Total</td><td class="n">' + fmt(sum(list, (a) => a.montant)) + '</td><td colspan="2"></td></tr>') + '</section>';
}
ACTIONS.amFilter = (key, el) => { STATE.afilt = Object.assign({}, STATE.afilt, { [key]: el.value }); selSet('am').clear(); render(); };
ACTIONS.amendeEdit = (i) => {
  const a = DB.amendes_paid[+i];
  openModal({
    title: 'Modifier l’amende', submit: t('save'),
    body: '<div class="form-grid">' + field(t('member'), select('code', memberOptions(), a.code), 'full') +
      field('Motif', select('motif', AMENDE_TYPES.map((x) => ({ v: x.v, l: x.l })), a.motif || 'autre')) + field(t('date'), input('date', toISO(a.date), 'type="date"')) +
      field(t('amount') + ' (HTG)', input('montant', a.montant, 'type="number" min="0" step="any"')) + field('Mode', select('mode', [BANK, CASH], a.mode || BANK)) + '</div>' + whoWhen(a),
    onSubmit: (d) => {
      if (num(d.montant) <= 0) { toast('Montant invalide.', 'err'); return false; }
      Object.assign(a, { code: d.code, motif: d.motif, date: fmtD(d.date), montant: num(d.montant), mode: d.mode });
      saveDB(); toast('Amende modifiée.', 'ok'); render();
    },
  });
};

/* Registre des présences : membres × réunions tenues ; un clic sur une date ouvre la feuille pour la corriger */
function attendanceRegister() {
  const meets = heldMeetingDates();
  const L = { present: ['P', 'b-green', 'Présent'], retard: ['R', 'b-orange', 'Retard'], represente: ['Rp', 'b-navy', 'Représenté'], absence: ['A', 'b-red', 'Absent'] };
  const head = '<tr><th>Membre</th>' + meets.map((d) => '<th class="c">' + (canEdit() ? '<button class="btn btn-sm" data-act="attendanceSheet" data-id="' + toISO(d) + '" title="Corriger la feuille du ' + esc(longDate(d)) + '">' + fmtD(d).slice(0, 5) + '</button>' : fmtD(d).slice(0, 5)) + '</th>').join('') + '<th class="n">Prés.</th></tr>';
  const rows = DB.members.filter((m) => m.statut !== 'Inactif').sort(sortByCode).map((m) => {
    const adh = parseD(m.date_adhesion); let pres = 0, tot = 0;
    const cells = meets.map((d) => {
      if (adh && d < adh) return '<td class="c muted">·</td>';
      const ty = attendanceType(m.code, d); tot++; if (ty !== 'absence') pres++;
      const rec = attendanceRecord(m.code, d);
      return '<td class="c"><span class="badge ' + L[ty][1] + '" title="' + L[ty][2] + (repName(m.code, d) ? ' ' + esc(repName(m.code, d)) : '') + (rec && rec.reason ? ' — ' + esc(rec.reason) : '') + '">' + L[ty][0] + (isMotive(m.code, d) ? '·m' : '') + '</span></td>';
    }).join('');
    return '<tr><td><span class="code">' + m.code + '</span> ' + esc(memberName(m)) + '</td>' + cells + '<td class="n num">' + pres + '/' + tot + '</td></tr>';
  }).join('') + '<tr><td><b>Quorum</b></td>' + meets.map((d) => { const q = quorumInfo(d);
    return '<td class="c"><span class="badge ' + (q.reached ? 'b-green' : 'b-red') + '" title="' + q.pres + ' présents / ' + q.req + ' requis' + (q.sheet ? '' : ' (présence estimée, pas de feuille)') + '">' + q.pres + '/' + q.req + '</span></td>'; }).join('') + '<td></td></tr>';
  return '<section class="panel"><div class="panel-head"><h2>Registre des présences</h2><span class="meta">P présent · R retard · Rp représenté · A absent</span><span class="meta">' + L2('m motivé, sans amende', 'm motive, san amand') + '</span>' +
    (canEdit() ? '<div class="right"><button class="btn btn-sm btn-primary" data-act="attendanceSheet">Pointer une réunion</button></div>' : '') + '</div>' +
    (meets.length ? '<div class="tbl-wrap"><table class="tbl"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty">Aucune réunion enregistrée.</div>') +
    '<div class="section-note">Cliquez sur une date pour faire ou corriger la feuille de présence. Le pointage fait foi ; pour les anciennes réunions sans feuille, la présence est estimée d’après les cotisations du jour. Ligne Quorum : présents / requis. Voir aussi l’onglet <button class="btn-link" data-go="reunions">Réunions et quorum</button>.</div></section>';
}

/* ---------- Frais d'inscription (compte 7010, non remboursables) ---------- */
function inscriptionsPanel() {
  const list = (DB.inscriptions || []).map((x, i) => Object.assign({ i }, x)).sort((x, y) => parseD(y.date) - parseD(x.date));
  const sans = DB.members.filter((m) => !(DB.inscriptions || []).some((x) => x.code === m.code));
  return '<section class="panel"><div class="panel-head"><h2>Frais d’inscription</h2><span class="meta">' + list.length + ' · ' + money(sum(list, (x) => x.montant)) + (sans.length ? ' · non payés : ' + esc(sans.map((m) => m.code).join(', ')) : '') + '</span>' +
    (canEdit() ? '<div class="right"><button class="btn btn-sm btn-primary" data-act="insNew">Encaisser des frais d’inscription</button></div>' : '') + '</div>' +
    table(['Date', 'Membre', ['Montant', 'n'], 'Mode', ''], list.map((x) => '<tr><td class="num">' + esc(x.date) + '</td><td><span class="code">' + x.code + '</span> ' + esc(nameOf(x.code)) + '</td><td class="n">' + fmt(x.montant) + '</td><td>' + esc(x.mode || BANK) + '</td>' +
      '<td class="act">' + (canEdit() ? '<button class="btn btn-sm btn-danger" data-act="insDel" data-id="' + x.i + '">' + t('del') + '</button>' : '') + '</td></tr>'),
      '<tr><td colspan="2">Total</td><td class="n">' + fmt(sum(list, (x) => x.montant)) + '</td><td colspan="2"></td></tr>') + '</section>';
}
ACTIONS.insNew = (code) => openModal({
  title: 'Frais d’inscription', submit: t('save'),
  body: '<div class="form-grid">' + field(t('member'), select('code', memberOptions(), code || ''), 'full') + field(t('date'), input('date', toISO(today()), 'type="date"')) +
    field(t('amount') + ' (HTG)', input('montant', RULES.frais_inscription, 'type="number" min="0" step="any"')) + field('Mode', select('mode', [BANK, CASH], BANK)) + '</div>',
  onSubmit: (v) => {
    if (num(v.montant) <= 0) { toast('Montant invalide.', 'err'); return false; }
    DB.inscriptions = DB.inscriptions || []; DB.inscriptions.push({ date: fmtD(v.date), code: v.code, montant: num(v.montant), mode: v.mode });
    saveDB(); toast('Frais d’inscription enregistrés (compte 7010).', 'ok'); render();
  },
});
ACTIONS.insDel = (i) => confirmBox('Supprimer', 'Supprimer ces frais d’inscription de ' + money(DB.inscriptions[+i].montant) + ' ?', () => { DB.inscriptions.splice(+i, 1); saveDB(); render(); }, t('del'));
