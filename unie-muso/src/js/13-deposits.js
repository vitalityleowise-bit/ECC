/* =========================================================================
   Espèces et dépôts : ce que le trésorier reçoit en espèces, puis dépose à la banque.
   Le comité voit chaque dépôt, avec la fiche, et dit s'il est bon.
   ========================================================================= */
/* Membres du comité qui vérifient un dépôt : tous, sauf la personne qui l'a fait */
function depositCheckers(by) { return comiteMembers().filter((m) => m.code !== by); }
function depositBad(d) { return Object.keys(d.vu || {}).some((c) => !d.vu[c].ok); }
/* Espèces pas encore déposées, par membre et par date. Le total est toujours celui du compte Caisse. */
function cashInHand() {
  const G = new Map();
  const add = (r, code, a) => { if (r.mode !== CASH || r.dep || !(a > 0)) return; const d = fmtD(r.date); const k = code + '|' + d; if (!G.has(k)) G.set(k, { k, c: code, d, a: 0, rows: [] }); const g = G.get(k); g.a = round2(g.a + a); g.rows.push(r); };
  DB.cotisations.forEach((r) => add(r, r.code, num(r.verte) + num(r.rouge))); DB.amendes_paid.forEach((r) => add(r, r.code, num(r.montant)));
  (DB.inscriptions || []).forEach((r) => add(r, r.code || r.code_membre || '', num(r.montant))); DB.prets.forEach((p) => (p.payments || []).forEach((r) => add(r, p.code_membre, num(r.montant))));
  let list = [...G.values()].sort((a, b) => parseD(a.d) - parseD(b.d) || a.c.localeCompare(b.c));
  // Dépôts notés avant cette page, sans lien avec les paiements : ils couvrent les plus anciens
  let old = sum(DB.transferts.filter((x) => x.sens === 'depot' && !x.dep), (x) => x.montant);
  while (list.length && round2(old - list[0].a) >= 0) old = round2(old - list.shift().a);
  const tot = round2(treasury().caisse); const rest = round2(tot - sum(list, (x) => x.a)); if (rest) list = list.concat({ k: 'res', c: '', d: '', a: rest, rows: [] });
  return { list, tot };
}
const cashName = (x) => (x.k === 'res' || !x.c ? (x.a < 0 ? L2('Espèces dépensées ou déjà déposées', 'Kach ki depanse oswa ki depoze deja') : L2('Autres espèces en caisse', 'Lòt kach ki te rete')) : firstLast(x.c));
function depositBadge(d) {
  const list = Object.keys(d.vu || {}); const n = list.filter((c) => d.vu[c].ok).length; const N = depositCheckers(d.by).length;
  if (d.st === 'anile') return '<span class="badge">' + L2('Annulé', 'Anile') + '</span>';
  if (depositBad(d)) return '<span class="badge b-red">' + L2('Problème', 'Pwoblèm') + '</span>';
  return n >= N && N ? '<span class="badge b-ok">' + L2('Vérifié', 'Verifye') + '</span>' : '<span class="badge b-orange">' + n + L2(' sur ', ' sou ') + N + L2(' vérifié', ' verifye') + '</span>';
}
/* Pastille du menu : dépôts que je dois regarder, ou problèmes signalés */
function depositCount() {
  const c = mySelfCode(); const isCheck = SESSION.type === 'member' && currentRole() !== 'membre';
  return (DB.depots || []).filter((d) => d.st !== 'anile' && ((isCheck && d.by !== c && !(d.vu || {})[c]) || (canEdit() && depositBad(d)))).length;
}
function daysAgo(d) { const n = daysBetween(parseD(d), today()); return n <= 0 ? L2('aujourd’hui', 'jodi a') : L2('depuis ' + n + (n > 1 ? ' jours' : ' jour'), 'depi ' + n + ' jou'); }
const cashLines = (list) => list.map((x) => '<div><span>' + esc(cashName(x)) + (x.d ? '<small>' + dayMonth(x.d) + '</small>' : '') + '</span><i>' + fmt(x.a) + '</i></div>').join('');

PAGES.kach = function () {
  const ed = canEdit(); const { list, tot } = cashInHand(); if (ed && STATE.param === 'depo') return depositForm(list);
  const first = list.find((x) => x.d); const deps = (DB.depots || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return '<div class="ph1"><h1>' + t('kach') + '</h1></div><section class="pv-tile pay"><span>' + L2('Espèces chez le trésorier', 'Kach ki nan men trezorye a') + '</span><b>' + money(tot) + '</b>' +
    (tot ? (first ? '<p class="nt kjr">' + L2('Reçu le ', 'Li resevwa l ') + dayMonth(first.d) + ', ' + daysAgo(first.d) + '</p>' : '') + '<div class="lin">' + cashLines(list.slice(0, 6)) + '</div>' + (list.length > 6 ? '<details class="lin-more"><summary>' + L2('Voir les ', 'Wè ') + (list.length - 6) + L2(' autres', ' lòt yo') + '</summary><div class="lin">' + cashLines(list.slice(6)) + '</div></details>' : '') + (ed && tot > 0 ? '<button class="btn btn-accent gwo" data-act="depStart">' + ic('scan') + L2('Déposer et scanner la fiche', 'Depoze l epi eskane fich la') + '</button>' : '')
      : '<p class="nt kjr">' + L2('Tout est à la banque.', 'Tout kòb la labank.') + '</p>') +
    (ed && payInfo().cash ? '<button class="btn gwo" data-act="cashNew">' + L2('Noter un paiement en espèces', 'Anrejistre yon peman kach') + '</button>' : '') + '</section>' +
    '<section class="panel pad"><h2>' + L2('Dépôts à la banque', 'Depo ki fèt labank') + '</h2>' + (deps.map((d) => '<button class="fr" data-act="depOpen" data-id="' + esc(d.id) + '">' + slipThumb(d) + '<div><b>' + money(d.a) + '</b><small>' + dayMonth(d.ds) + ', ' + new Set((d.items || []).filter((x) => x.c).map((x) => x.c)).size + L2(' membre(s)', ' manm') + '</small></div>' + depositBadge(d) + '</button>').join('') || '<p class="nt">' + L2('Aucun dépôt.', 'Poko gen depo.') + '</p>') + '</section>';
};

/* ---------- 1. Paiement en espèces ---------- */
let CASHPAY = null;
ACTIONS.cashNew = () => {
  if (!canEdit()) return; CASHPAY = { code: '', a: 0, k: ['ret', 'ama', 'kot', 'pre'], mo: 'cash' };
  openModal({
    title: L2('Paiement en espèces', 'Peman kach'), noCancel: true, noFocus: true,
    body: '<div class="field"><label for="cp-m">' + L2('Quel membre ?', 'Ki manm ki peye?') + '</label><select id="cp-m"><option value="">' + L2('Choisir', 'Chwazi') + '</option>' + DB.members.filter((m) => m.statut !== 'Inactif' && !isBlankMember(m)).sort(sortByCode).map((m) => '<option value="' + m.code + '">' + m.code + ' ' + esc(properName(m)) + '</option>').join('') + '</select></div>' +
      '<div class="field mtf"><label for="cp-a">' + L2('Combien a-t-il donné ? (HTG)', 'Konbyen kòb li bay? (HTG)') + '</label><input id="cp-a" class="mtx" inputmode="numeric" autocomplete="off"></div>' +
      '<div class="field mtf"><label for="cp-d">' + t('date') + '</label><input id="cp-d" type="date" value="' + toISO(today()) + '" max="' + toISO(today()) + '"></div><div id="cp-s"></div>' +
      '<button type="button" class="btn btn-accent gwo" data-act="cashSave" disabled>' + L2('Enregistrer', 'Anrejistre') + '</button>',
  });
};
function cashReview(rebuild) {
  const box = byId('cp-s'); const b = document.querySelector('#modal [data-act=cashSave]'); if (!box) return;
  if (!CASHPAY.code || !CASHPAY.a) { box.innerHTML = ''; b.disabled = true; return; }
  if (rebuild) box.innerHTML = splitHTML(CASHPAY); b.disabled = !splitCheck();
}
document.addEventListener('change', (e) => {
  if (e.target.id === 'cp-m') { CASHPAY.code = e.target.value; if (CASHPAY.code) { CASHPAY.a = dueNow(CASHPAY.code).totalAVerser || COT(); byId('cp-a').value = fmt(CASHPAY.a); } cashReview(true); }
  if (e.target.id === 'cp-a') e.target.value = CASHPAY.a ? fmt(CASHPAY.a) : '';
});
document.addEventListener('input', (e) => { if (e.target.id === 'cp-a') { CASHPAY.a = readAmount(e.target.value); cashReview(true); } else if (e.target.closest && e.target.closest('#cp-s')) cashReview(false); });
ACTIONS.cashSave = () => {
  if (!canEdit() || !splitCheck()) return; const d = parseD(byId('cp-d').value); if (!d || d > today()) { toast(L2('Date invalide.', 'Dat la pa bon.'), 'err'); return; }
  const a = CASHPAY.a; bookPayment(CASHPAY.code, fmtD(d), SPLIT.p, CASH, 'k' + uid() + Math.random().toString(36).slice(2, 6)); saveDB(); closeModal(); render(); toast(L2('Espèces notées : ', 'Kach la anrejistre: ') + money(a), 'ok');
};

/* ---------- 2. Dépôt à la banque ---------- */
const newDeposit = () => ({ dep: true, mo: 'bank', off: {}, ds: toISO(today()) });
ACTIONS.depStart = () => { if (!canEdit()) return; SLIP = newDeposit(); go('kach', 'depo'); };
function depositForm(list) {
  if (!SLIP.dep) SLIP = newDeposit(); SLIP.rows = list.filter((x) => x.k === 'res' || !SLIP.off[x.k]); SLIP.a = round2(sum(SLIP.rows, (x) => x.a));
  return '<button class="btn btn-link kbk" data-go="kach">← ' + t('kach') + '</button><div class="ph1"><h1>' + L2('Déposer les espèces', 'Depoze kach la') + '</h1></div><section class="panel pad"><h2>' + L2('Quel argent déposez-vous ?', 'Ki kòb w ap depoze?') + '</h2>' +
    list.map((x) => (x.k === 'res' ? '<div class="chk"><span>' + cashName(x) + '</span><b>' + fmt(x.a) + '</b></div>' : '<label class="chk"><input type="checkbox" data-change="depRow" data-id="' + esc(x.k) + '"' + (SLIP.off[x.k] ? '' : ' checked') + '><span>' + esc(cashName(x)) + '<small>' + dayMonth(x.d) + '</small></span><b>' + fmt(x.a) + '</b></label>')).join('') +
    '<div class="tot"><span>' + L2('Total à déposer', 'Total pou depoze') + '</span><b>' + money(SLIP.a) + '</b></div>' + slipPhoto() + slipFields() +
    '<div class="field mtf" id="dep-why"' + (SLIP.m && SLIP.m < SLIP.a ? '' : ' hidden') + '><label for="dep-note">' + L2('Pourquoi il manque de l’argent ?', 'Poukisa kòb la pa konplè?') + '</label><textarea id="dep-note" rows="2" maxlength="200">' + esc(SLIP.note || '') + '</textarea></div>' +
    '<button class="btn btn-accent gwo" data-act="depSave"' + (SLIP.a > 0 && SLIP.img ? '' : ' disabled') + '>' + L2('Enregistrer et prévenir le comité', 'Anrejistre epi avèti komite a') + '</button></section>';
}
ACTIONS.depRow = (id, el) => keepScroll(() => { SLIP.off[id] = !el.checked; });
ACTIONS.depSave = () => {
  if (!canEdit()) return; const ds = slipCheck(); if (!ds) return; const note = (SLIP.note || '').trim(); const a = SLIP.m;
  if (a > SLIP.a) { toast(L2('Le dépôt dépasse les espèces notées. Notez d’abord le paiement qui manque.', 'Depo a plis pase kach ki anrejistre a. Anrejistre peman ki manke a anvan.'), 'err'); return; }
  if (a < SLIP.a && !note) { byId('dep-note').focus(); toast(L2('Écrivez pourquoi il manque de l’argent.', 'Ekri poukisa kòb la pa konplè.'), 'err'); return; }
  const id = 'd' + uid() + Math.random().toString(36).slice(2, 6); const by = rowAuthor(); const at = nowISO();
  SLIP.rows.forEach((x) => x.rows.forEach((r) => { r.dep = id; }));
  DB.transferts.push({ _id: 'tr-' + id, _by: by, _at: new Date().toISOString(), date: ds, montant: a, sens: 'depot', ref: String(SLIP.fo).trim(), dep: id });
  DB.depots = DB.depots || []; DB.depots.push({ id, by, at, ds, a, du: SLIP.a, fo: String(SLIP.fo).trim(), mo: 'bank', items: SLIP.rows.map((x) => ({ c: x.c, d: x.d, a: x.a })), img: SLIP.img, org: SLIP.org || '', th: SLIP.th || '', note: a < SLIP.a ? note : '', st: 'ok', seen: [], vu: {} });
  saveDB(); SLIP = {}; go('kach'); toast(L2('Dépôt enregistré. Le comité reçoit la notification et la fiche.', 'Depo a anrejistre. Komite a ap resevwa notifikasyon an ak fich la.'), 'ok');
};

/* ---------- 3. Vérification par le comité ---------- */
const PROBLEMS = { montan: ['le montant n’est pas bon', 'montan an pa bon'], foto: ['la photo n’est pas claire', 'foto a pa klè'], kont: ['l’argent n’est pas sur le compte', 'kòb la pa sou kont lan'] };
ACTIONS.depOpen = (id) => {
  const d = (DB.depots || []).find((x) => x.id === id); if (!d || !canSee('kach')) return; OPENED = d; const me = SESSION.type === 'member' ? SESSION.code : ''; const role = currentRole();
  if (me && !(d.seen || []).includes(me)) { d.seen = (d.seen || []).concat(me); saveDB(); }
  const vu = d.vu || {}; const check = me && role !== 'membre' && d.by !== me && d.st !== 'anile' && !vu[me];
  openModal({
    title: L2('Dépôt du ', 'Depo ') + dayMonth(d.ds), noCancel: true, noFocus: true,
    body: (d.st === 'anile' ? '<p class="asm no">' + ic('warn') + '<span>' + L2('Dépôt annulé. L’argent est de nouveau en caisse.', 'Depo sa a anile. Kòb la tounen nan kès la.') + '</span></p>' : '') + '<div class="slip">' + slipImg(d.img, L2('Fiche de dépôt', 'Fich depo')) + '</div>' + originalBtn(d) +
      '<div class="kt">' + slipLines(d) + infoLine(L2('Déposé par', 'Moun ki depoze l'), esc(USERS[d.by] ? USERS[d.by].fullname : firstLast(d.by))) + '</div><h4 class="sh">' + L2('Espèces reçues', 'Kach li te resevwa') + '</h4><div class="lin kli">' + cashLines((d.items || []).map((x) => Object.assign({ k: x.c ? '' : 'res' }, x))) + '<div class="ktl"><span>Total</span><i>' + fmt(d.du) + '</i></div></div>' +
      (d.a === d.du ? '<p class="mtd">' + okText(L2('Le dépôt est égal aux espèces reçues', 'Depo a menm ak kach li te resevwa a')) + '</p>' : '<p class="mtd">' + badText(L2('Il manque ', 'Li manke ') + money(d.du - d.a) + '. ') + L2('Le trésorier dit : ', 'Trezorye a di: ') + '« ' + esc(d.note) + ' »</p>') +
      (Object.keys(vu).length ? '<div class="kvu">' + Object.keys(vu).sort().map((c) => '<p>' + (vu[c].ok ? okText(esc(firstLast(c)) + L2(' a vérifié', ' verifye l')) : badText(esc(firstLast(c)) + ' : ' + esc(L2(...(PROBLEMS[vu[c].rz] || ['problème', 'pwoblèm']))))) + '</p>').join('') + '</div>' : '') +
      (check ? '<div class="two" id="dp-b"><button type="button" class="btn gwo" data-act="depBad">' + L2('Il y a un problème', 'Gen yon pwoblèm') + '</button><button type="button" class="btn btn-primary gwo" data-act="depGood">' + L2('C’est bon', 'Li bon') + '</button></div>' : '') +
      (canEdit() && d.st !== 'anile' && (depositBad(d) || !Object.keys(vu).length) ? '<button type="button" class="btn gwo" data-act="depCancel">' + L2('Annuler ce dépôt et le refaire', 'Anile depo sa a pou refè l') + '</button>' : ''),
  });
};
function depositVote(v) {
  const me = SESSION.type === 'member' && SESSION.code; const d = (DB.depots || []).find((x) => OPENED && x.id === OPENED.id); if (!me || !d || d.by === me || (d.vu || {})[me] || d.st === 'anile') { closeModal(); return; }
  d.vu = Object.assign({}, d.vu, { [me]: Object.assign({ at: nowISO() }, v) }); saveDB(); closeModal(); render(); toast(v.ok ? L2('Merci, votre vérification est notée.', 'Mèsi, verifikasyon ou an anrejistre.') : L2('Le trésorier verra le problème.', 'Trezorye a ap wè pwoblèm nan.'), 'ok');
}
ACTIONS.depGood = () => depositVote({ ok: true });
ACTIONS.depBad = () => { const b = byId('dp-b'); b.className = ''; b.innerHTML = '<p class="nt">' + L2('Quel problème ?', 'Ki pwoblèm?') + '</p>' + Object.keys(PROBLEMS).map((k) => '<button type="button" class="btn gwo" data-act="depWhy" data-id="' + k + '">' + L2(...PROBLEMS[k]).replace(/^./, (c) => c.toUpperCase()) + '</button>').join(''); };
ACTIONS.depWhy = (k) => depositVote({ ok: false, rz: k });
ACTIONS.depCancel = () => {
  const d = (DB.depots || []).find((x) => OPENED && x.id === OPENED.id); if (!canEdit() || !d || d.st === 'anile') return; const free = (r) => { if (r.dep === d.id) delete r.dep; };
  DB.cotisations.forEach(free); DB.amendes_paid.forEach(free); (DB.inscriptions || []).forEach(free); DB.prets.forEach((p) => (p.payments || []).forEach(free)); DB.transferts = DB.transferts.filter((x) => x.dep !== d.id);
  d.st = 'anile'; d.seen = []; saveDB(); closeModal(); render(); toast(L2('Dépôt annulé. Le comité est prévenu.', 'Depo a anile. Komite a ap konnen sa.'), 'ok');
};
