/* =========================================================================
   Documents à imprimer : rapport, résultats, bilan, balance, fiche d'un membre.
   Le PDF est fait sur l'appareil, sans Internet (jsPDF), avec les mêmes fonctions que les pages.
   ========================================================================= */
const DOC_ALL = ['rez', 'res', 'bil', 'bal'];
function docPeriod() { const p = STATE.period || {}; const f = fiscalRange(today()); return p.from || p.to ? p : { from: toISO(f.from), to: toISO(today()) }; }
const periodSpan = (p) => L2('Du ', 'Soti ') + fmtD(p.from) + L2(' au ', ' rive ') + fmtD(p.to || today());
function balanceTable(p) {
  const keep = STATE.period; STATE.period = p; const d = document.createElement('div');
  try { d.innerHTML = PAGES.balance(); } finally { STATE.period = keep; } return d.querySelector('.tbl-wrap').outerHTML;
}
const DOC_KINDS = {
  rez: { name: () => L2('Résumé du rapport mensuel', 'Rezime rapò mansyèl la'), sub: () => monthLabel(STATE.mrmonth || lastReportMonth()), html: () => resumeBody(memberResume(STATE.mrmonth || lastReportMonth()), false) },
  res: { name: () => L2('État des résultats', 'Eta rezilta'), sub: periodSpan, html: (p) => resultatsHTML(p.from, p.to) },
  bil: { name: () => 'Bilan', sub: (p) => L2('Au ', 'Jiska ') + fmtD(p.to || today()), html: (p) => bilanHTML(p.to) },
  bal: { name: () => L2('Balance de vérification', 'Balans verifikasyon'), sub: periodSpan, html: balanceTable },
};
const ATT_NAMES = { present: ['présent', 'la'], retard: ['en retard', 'an reta'], represente: ['représenté', 'reprezante'], absence: ['absent', 'absan'] };
/* Fiche complète d'un membre */
function memberDoc(code) {
  const m = getMember(code); const s = dueNow(code); const l = s.loan || activeLoan(code); const lt = l && loanTotals(l);
  const N = (k) => '<td class="n">' + fmt(k) + '</td>'; const line = (k, v) => '<tr><th>' + k + '</th><td>' + (v === '' || v === null || v === undefined ? '—' : v) + '</td></tr>'; const kv = (r) => '<table class="kvt"><tbody>' + r.join('') + '</tbody></table>';
  const head = (...a) => '<thead><tr>' + a.map((x) => '<th' + (Array.isArray(x) ? ' class="n">' + x[0] : '>' + x) + '</th>').join('') + '</tr></thead>';
  const cots = s.cots.slice().sort((a, b) => parseD(a.date) - parseD(b.date));
  return (m.photo ? '<img class="fot" alt="" src="' + esc(m.photo) + '">' : '') + '<h3>' + L2('Informations personnelles', 'Enfòmasyon pèsonèl') + '</h3>' +
    kv([line(L2('Nom', 'Non'), esc(memberName(m))), line(L2('Code', 'Kòd'), esc(m.code)), line(L2('Statut', 'Estati'), m.statut === 'Inactif' ? L2('Inactif', 'Pa aktif') : L2('Actif', 'Aktif')), line(L2('Poste', 'Pòs'), esc(m.is_comite ? posteName(m.comite_poste) : L2('Membre', 'Manm'))), line(L2('Membre depuis', 'Manm depi'), esc(m.date_adhesion)),
      line(L2('Téléphone', 'Telefòn'), esc(m.telephone)), line(L2('Adresse', 'Adrès'), esc(m.adresse)), line('Email', esc(m.email)), line(L2('Date de naissance', 'Dat nesans'), esc(m.date_naissance)), line(L2('Profession', 'Pwofesyon'), esc(m.profession)), line('NIF', esc(m.nif))]) +
    '<h3>' + L2('Situation', 'Sitiyasyon') + '</h3>' +
    kv([line(L2('Épargne, Caisse Verte', 'Epay, Kès Vèt'), money(s.verte)), line(L2('Caisse Rouge', 'Kès Wouj'), money(s.rouge)), line(L2('Cotisation en retard', 'Kotizasyon an reta'), money(s.reste)), line(L2('Amendes à payer', 'Amand pou peye'), money(s.amendesDues) + (s.amendesDues ? ' (' + fineRows(s).map((x) => x[0].toLowerCase() + ' ' + fmt(x[1])).join(', ') + ')' : '')), line(L2('Réunions', 'Reyinyon'), s.presents + L2(' sur ', ' sou ') + s.meetings.length + (s.retards ? ', ' + s.retards + L2(' en retard', ' an reta') : ''))]) +
    '<h3>' + L2('Cotisations payées', 'Kotizasyon ki peye') + '</h3>' + (cots.length ? '<table class="tbl">' + head(L2('Date', 'Dat'), [L2('Verte', 'Vèt')], [L2('Rouge', 'Wouj')], ['Total'], L2('Mode', 'Fason')) + '<tbody>' + cots.map((c) => '<tr><td>' + esc(c.date) + '</td>' + N(c.verte) + N(c.rouge) + N(num(c.verte) + num(c.rouge)) + '<td>' + esc(c.mode) + '</td></tr>').join('') + '</tbody><tfoot><tr><td>Total</td>' + N(s.verte) + N(s.rouge) + N(s.total) + '<td></td></tr></tfoot></table>' : '<p>' + L2('Aucune cotisation.', 'Poko gen kotizasyon.') + '</p>') +
    '<h3>' + L2('Prêt en cours', 'Prè an kou') + '</h3>' + (l ? kv([line(L2('Montant prêté', 'Kòb li prete'), money(l.capital)), line(L2('Date', 'Dat'), esc(l.date)), line(L2('Durée', 'Dire'), l.duree + L2(' mois', ' mwa') + ', ' + String(l.taux).replace('.', ',') + ' %'), line(L2('Remboursé', 'Ranbouse'), money(lt.rembourse)), line(L2('Reste à rembourser', 'Rete pou ranbouse'), money(lt.reste))]) +
      '<table class="tbl">' + head('N°', L2('À payer le', 'Pou peye'), [L2('Capital', 'Kapital')], [L2('Intérêt', 'Enterè')], ['Total'], L2('Payé le', 'Peye')) + '<tbody>' + lt.rows.map((r) => '<tr><td>' + r.n + '</td><td>' + fmtD(r.due) + '</td>' + N(r.cap) + N(r.int) + N(r.cap + r.int) + '<td>' + (r.payment ? esc(r.payment.date) : '') + '</td></tr>').join('') + '</tbody></table>' : '<p>' + L2('Aucun prêt en cours.', 'Pa gen prè an kou.') + '</p>') +
    (s.attendance.length ? '<h3>' + L2('Présences', 'Prezans') + '</h3><p>' + s.attendance.map((a) => fmtD(a.date).slice(0, 5) + ' ' + L2(...(ATT_NAMES[a.type] || [a.type, a.type])) + (a.motive ? L2(' (motivé)', ' (motive)') : repName(s.member.code, a.date) ? ' ' + esc(repName(s.member.code, a.date)) : '')).join(' · ') + '</p>' : '');
}
/* Documents demandés → pages ; « m:M001 » = fiche du membre M001 */
function docPages(ids) {
  const p = docPeriod();
  return ids.map((id) => {
    const code = id.startsWith('m:') && id.slice(2); const k = DOC_KINDS[id]; const e = document.createElement('section'); e.className = 'paj';
    e.dataset.t = code ? L2('Fiche de membre', 'Fich manm') : k.name(); e.dataset.s = code ? code + ', ' + nameOf(code) : k.sub(p); e.innerHTML = code ? memberDoc(code) : k.html(p); if (!code) e.dataset.sig = '1';
    return toCreole(e);
  });
}
const pdfText = (s) => String(s).replace(/[\u202f\u00a0\u2009]/g, ' ').replace(/[✅❌⚠️]/gu, '').replace(/−/g, '-').replace(/→/g, '-').replace(/\s+/g, ' ').trim();
function makePDF(ids) {
  const D = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }); const W = 210; const M = 15; const NAVY = [26, 58, 107]; const heads = []; let first = true;
  fastCalc(() => docPages(ids)).forEach((s) => {
    if (!first) D.addPage(); first = false; const p0 = D.getNumberOfPages(); let y = 34; const fit = (h) => { if (y + h > 280) { D.addPage(); y = 34; } };
    const pic = s.querySelector('img.fot'); if (pic) try { D.addImage(pic.src, /^data:image\/png/.test(pic.src) ? 'PNG' : 'JPEG', W - M - 32, y, 32, 32, undefined, 'FAST'); } catch (_e) { /* photo illisible */ }
    s.querySelectorAll('h2,h3,h4,p,table,.banner,.empty').forEach((n) => {
      if (n.parentElement.closest('table,.banner')) return; const x = pdfText(n.textContent); if (!x) return;
      if (n.tagName === 'TABLE') {
        const kv = n.classList.contains('kvt'); const dense = n.rows.length > 32; if (kv) fit(n.rows.length * 6.6); const near = pic && y < 68 && D.getNumberOfPages() === p0;
        D.autoTable({
          html: n, startY: y, margin: { left: M, right: near ? M + 38 : M, top: 34, bottom: 20 }, theme: kv ? 'plain' : 'grid', showFoot: 'lastPage',
          styles: { font: 'helvetica', fontSize: kv ? 10 : dense ? 8 : 9, cellPadding: kv ? 1.3 : dense ? 1.05 : 1.7, textColor: [34, 42, 56], lineColor: [205, 216, 235], lineWidth: kv ? 0 : 0.15, overflow: 'linebreak' },
          headStyles: kv ? {} : { fillColor: NAVY, textColor: 255, fontStyle: 'bold' }, footStyles: { fillColor: [227, 236, 250], textColor: NAVY, fontStyle: 'bold' }, columnStyles: kv ? { 0: { cellWidth: 52, textColor: [74, 85, 101] } } : {},
          didParseCell(c) {
            const el = c.cell.raw; c.cell.text = [pdfText(c.cell.text.join(' '))]; if (el && el.classList && el.classList.contains('n')) c.cell.styles.halign = 'right'; if (kv && c.column.index === 1) c.cell.styles.fontStyle = 'bold';
            if (el && el.colSpan >= 3 && c.section === 'body') Object.assign(c.cell.styles, { fillColor: [238, 243, 251], textColor: NAVY, fontStyle: 'bold' });
          },
        });
        y = D.lastAutoTable.finalY + 6; return;
      }
      const h = /^H/.test(n.tagName); D.setFont('helvetica', h ? 'bold' : 'normal').setFontSize(h ? 12 : 10); D.setTextColor(...(h ? NAVY : [34, 42, 56])); const lines = D.splitTextToSize(x, W - 2 * M - 3);
      if (h) { const nx = n.nextElementSibling; fit(nx && nx.classList.contains('kvt') ? 12 + nx.rows.length * 6.6 : 22); y += 2; }
      lines.forEach((l) => { fit(5); D.text(l, M, y + 3.5); y += h ? 6 : 5; }); y += h ? 1 : 2.5;
    });
    if (s.dataset.sig) {
      fit(30); y += 18; D.setDrawColor(90, 103, 128).setLineWidth(0.3).line(M, y, M + 65, y).line(W - M - 65, y, W - M, y); D.setFont('helvetica', 'normal').setFontSize(10).setTextColor(74, 85, 101);
      D.text([pdfText(SETTINGS.sign_presidente), L2('Présidente', 'Prezidan')].filter(Boolean), M, y + 5); D.text([pdfText(SETTINGS.sign_tresorier), L2('Trésorier', 'Trezorye')].filter(Boolean), W - M - 65, y + 5);
    }
    for (let i = p0; i <= D.getNumberOfPages(); i++) heads[i] = [s.dataset.t, s.dataset.s];
  });
  const logo = SETTINGS.logo || (typeof EMBEDDED_LOGO !== 'undefined' ? EMBEDDED_LOGO : ''); const T = D.getNumberOfPages();
  for (let i = 1; i <= T; i++) {
    D.setPage(i); if (logo) try { D.addImage(logo, /^data:image\/png/.test(logo) ? 'PNG' : 'JPEG', M, 9, 16, 16, 'lg', 'FAST'); } catch (_e) { /* */ }
    D.setTextColor(...NAVY).setFont('helvetica', 'bold').setFontSize(14).text(pdfText(musoName()), M + 20, 16); D.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(74, 85, 101).text(pdfText([L2('Mutuelle de solidarité', 'Mityèl solidarite'), SETTINGS.muso_lieu].filter(Boolean).join(', ')), M + 20, 21.5);
    D.setFont('helvetica', 'bold').setFontSize(12).setTextColor(...NAVY).text(pdfText(heads[i][0]), W - M, 16, { align: 'right' }); D.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(74, 85, 101).text(pdfText(heads[i][1]), W - M, 21.5, { align: 'right' });
    D.setDrawColor(232, 101, 10).setLineWidth(0.7).line(M, 28, W - M, 28); D.setFontSize(8.5).text(L2('Imprimé le ', 'Enprime ') + fmtD(today()), M, 289).text(L2('Page ', 'Paj ') + i + L2(' sur ', ' sou ') + T, W - M, 289, { align: 'right' });
  }
  return D;
}
function savePDF(ids, name) {
  let D; try { D = makePDF(ids); } catch (e) { console.error('[UNIE-MUSO] PDF', e); toast(L2('Le PDF n’a pas pu être créé.', 'PDF la pa rive fèt.'), 'err'); return; }
  const file = name + '.pdf';
  if (window.UnieNative && UnieNative.savePdf) {
    try { const r = UnieNative.savePdf(file, D.output('datauristring').split(',')[1]); toast(r ? L2('PDF enregistré.', 'PDF la sove.') : L2('Enregistrement impossible.', 'Sove a pa mache.'), r ? 'ok' : 'err'); return; } catch (_e) { /* repli */ }
  }
  // iPhone : la feuille de partage permet d'enregistrer, d'imprimer ou d'envoyer le PDF
  if (isApple() && navigator.canShare) { const f = new File([D.output('blob')], file, { type: 'application/pdf' }); if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch((e) => { if (e.name !== 'AbortError') toast(L2('Touchez encore une fois pour ouvrir le PDF.', 'Peze yon lòt fwa pou louvri PDF la.'), 'warn'); }); return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(D.output('blob')); a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast(L2('PDF enregistré.', 'PDF la sove.'), 'ok');
}
let DOC_OPEN = null;
function showDocs(ids, title, name) {
  DOC_OPEN = { ids, name };
  openModal({
    title, wide: true, noCancel: true, noFocus: true, body: '<button type="button" class="btn btn-accent gwo pdfb" data-act="docSave">' + ic('dl') + L2('Télécharger le PDF', 'Telechaje PDF la') + '</button><div class="pajs"></div>',
    onOpen: (el) => { const box = el.querySelector('.pajs'); docPages(ids).forEach((e) => { e.insertAdjacentHTML('afterbegin', '<header><b>' + esc(e.dataset.t) + '</b><small>' + esc(e.dataset.s) + '</small></header>'); box.appendChild(e); }); },
  });
}
ACTIONS.docSave = () => savePDF(DOC_OPEN.ids, DOC_OPEN.name);
function docFile(n) { return musoName().replace(/[^\w-]+/g, '-') + '-' + n + '-' + toISO(today()); }
/* Un simple membre : le résumé et sa propre fiche, rien d'autre */
ACTIONS.docOpen = (id) => {
  if (currentRole() === 'membre' && !['rez', 'mwen'].includes(id)) { toast(L2('Réservé au comité.', 'Se pou komite a sèlman.'), 'err'); return; }
  if (id === 'tou') showDocs(DOC_ALL, L2('Tous les rapports', 'Tout rapò yo'), docFile('rapo-konple'));
  else if (id === 'kont') showDocs(['res', 'bil', 'bal'], L2('Résultats, bilan et balance', 'Rezilta, bilan ak balans'), docFile('rezilta-bilan-balans'));
  else if (id === 'mwen') { const m = myMember(); if (m) showDocs(['m:' + m.code], L2('Ma fiche', 'Fich mwen'), 'Fich-' + m.code + '-' + toISO(today())); } else showDocs([id], DOC_KINDS[id].name(), docFile({ rez: 'rezime', res: 'eta-rezilta', bil: 'bilan', bal: 'balans' }[id]));
};
PAGES.rapobilan = function () {
  const about = { rez: ['Ce qui s’est passé pendant le mois', 'Sa k te pase nan mwa a'], res: ['Ce qui est entré, ce qui est sorti', 'Kòb ki antre, kòb ki soti'], bil: ['Ce que la mutuelle possède et doit', 'Sa mityèl la genyen ak sa li dwe'], bal: ['Le solde de tous les comptes', 'Sòld tout kont yo'] };
  const li = (id, n, d) => '<button class="fr dkl" data-act="docOpen" data-id="' + id + '">' + ic('doc') + '<div><b>' + esc(n) + '</b><small>' + esc(d) + '</small></div>' + ic('ch') + '</button>';
  return '<div class="ph1"><h1>' + t('rapobilan') + '</h1></div><section class="panel pad">' + DOC_ALL.map((k) => li(k, DOC_KINDS[k].name(), L2(...about[k]))).join('') + '<button class="btn btn-accent gwo" style="margin-top:14px" data-act="docOpen" data-id="tou">' + L2('Tout dans un seul PDF', 'Tout nan yon sèl PDF') + '</button></section>' +
    (myMember() ? '<section class="panel pad">' + li('mwen', L2('Ma fiche de membre', 'Fich manm mwen'), L2('Mes informations, cotisations et prêt', 'Enfòmasyon mwen, kotizasyon ak prè')) + '</section>' : '');
};
const pdfBtn = (id) => '<button class="btn btn-primary" data-act="docOpen" data-id="' + id + '">' + L2('Imprimer / PDF', 'Enprime / PDF') + '</button>';
/* Fiches des membres : une seule ou toutes */
ACTIONS.docMember = (code) => {
  if (!canEdit()) return;
  if (code === 'tou') showDocs(DB.members.filter((m) => !isBlankMember(m)).sort(sortByCode).map((m) => 'm:' + m.code), L2('Fiches de tous les membres', 'Fich tout manm yo'), docFile('fich-tout-manm')); else showDocs(['m:' + code], nameOf(code), 'Fich-' + code + '-' + toISO(today()));
};
ACTIONS.docMembers = () => {
  if (!canEdit()) return; const list = DB.members.filter((m) => !isBlankMember(m)).sort(sortByCode);
  openModal({
    title: L2('Imprimer les fiches', 'Enprime fich manm yo'), noCancel: true, noFocus: true,
    body: '<button type="button" class="btn btn-accent gwo" data-act="docMember" data-id="tou">' + L2('Tous les membres', 'Tout manm yo') + ' (' + list.length + ')</button><p class="nt">' + L2('Ou choisissez un seul membre :', 'Oswa chwazi yon sèl manm:') + '</p>' + list.map((m) => '<button type="button" class="fr mm" data-act="docMember" data-id="' + m.code + '">' + avatar(m) + '<div><b>' + esc(memberName(m)) + '</b><small>' + m.code + '</small></div>' + ic('ch') + '</button>').join(''),
  });
};
