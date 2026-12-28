/* =========================================================================
   Fiches de dépôt des membres
   Le membre envoie la photo de sa fiche (ou du message MonCash / NatCash) ; une personne autorisée la compare
   à la photo, répartit l'argent, puis accepte ou refuse. Chaque fiche est un document séparé sur le serveur.
   ========================================================================= */
const PAY_METHODS = { bank: ['Dépôt à la banque', 'Depo labank'], moncash: ['MonCash', 'MonCash'], natcash: ['NatCash', 'NatCash'], cash: ['Espèces', 'Kach'] };
/* Moyens de paiement choisis par la mutuelle ; le numéro de compte n'est jamais écrit dans le code public */
function payInfo() {
  const priv = typeof PRIVATE_SETTINGS !== 'undefined' && PRIVATE_SETTINGS ? PRIVATE_SETTINGS.pay : null;
  const p = Object.assign({ bank: true, cash: true, moncash: false, natcash: false, num: '', kont: '', nonk: '' }, priv || {}, SETTINGS.pay || {});
  if (!p.nonk) p.nonk = musoName(); return p;
}
function setPay(k, v) { if (!isAdmin()) return; SETTINGS.pay = Object.assign({}, SETTINGS.pay, { [k]: v }); saveSettings(); }
function payMode(mo) { return mo === 'cash' ? CASH : mo === 'bank' ? BANK : PAY_METHODS[mo][0]; }

/* ---------- Petits outils ---------- */
/* « 4 500,00 » ou « 4500 » → 4500 */
function readAmount(v) { return num(String(v || '').trim().replace(/[.,]\d{1,2}$/, '').replace(/\D/g, '')); }
function accDigits(s) { return String(s === null || s === undefined ? '' : s).replace(/\D/g, '').replace(/^0+/, ''); }
/* Sans numéro enregistré par le trésorier, on ne peut pas comparer : le numéro écrit est montré au trésorier */
function accKnown() { return !!accDigits(payInfo().kont); }
function accOk(s) { return !!accDigits(s) && (!accKnown() || accDigits(s) === accDigits(payInfo().kont)); }
const okText = (x) => '<span class="dok">' + ic('check') + x + '</span>';
const badText = (x) => '<span class="bad">' + x + '</span>';
const byId = (id) => document.getElementById(id);

/* ---------- Images : dans la fiche tant qu'elles ne sont pas envoyées, sinon sur le serveur ---------- */
function slipImg(v, alt) {
  if (!v) return '<p class="nt">' + L2('Pas de photo.', 'Pa gen foto.') + '</p>';
  return isFileRef(v) ? '<div class="ldg" data-file="' + esc(v) + '" data-alt="' + esc(alt || '') + '"><i class="tou"></i></div>' : '<img alt="' + esc(alt || '') + '" src="' + esc(v) + '">';
}
function loadImages(root) {
  (root || document).querySelectorAll('.ldg[data-file]').forEach((el) => {
    const v = el.dataset.file; delete el.dataset.file;
    fileData(v).then((d) => { const im = new Image(); im.alt = el.dataset.alt || ''; im.src = d; el.replaceWith(im); })
      .catch((e) => { el.textContent = e.message; el.classList.add('nt'); });
  });
}
function slipThumb(x) { return '<span class="th">' + (x.th ? '<img alt="" src="' + esc(x.th) + '">' : ic('doc')) + '</span>'; }
function makeThumb(data) {
  return new Promise((ok) => {
    const im = new Image(); im.onerror = () => ok('');
    im.onload = () => { const c = newCanvas(120, 80); const k = Math.max(120 / im.width, 80 / im.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 120, 80); x.drawImage(im, (120 - im.width * k) / 2, 0, im.width * k, im.height * k); ok(c.toDataURL('image/jpeg', 0.5)); };
    im.src = data;
  });
}

/* ---------- État d'une fiche ---------- */
function slipBadge(st) {
  const x = { tann: ['b-orange', 'En vérification', 'Ap verifye'], ok: ['b-ok', 'Accepté', 'Aksepte'], non: ['b-red', 'Refusé', 'Refize'] }[st] || ['', st, st];
  return '<span class="badge ' + x[0] + '">' + L2(x[1], x[2]) + '</span>';
}
const REFUSE = {
  foto: ['photo pas claire', 'foto a pa klè'], kont: ['mauvais numéro de compte', 'nimewo kont la pa bon'], siyati: ['signature manquante', 'siyati manke'],
  non: ['le compte n’est pas celui de la mutuelle', 'kont lan pa pou mityèl la'], montan: ['montant différent', 'montan an pa menm'], labank: ['dépôt non trouvé à la banque', 'nou pa jwenn depo a labank'],
};
function slipReason(x) { return REFUSE[x.rz] ? L2(...REFUSE[x.rz]) : x.rz || ''; }
const PART_NAMES = { ama: ['amendes', 'amand'], rou: ['Caisse Rouge', 'Kès Wouj'], vet: ['cotisation', 'kotizasyon'], pre: ['prêt', 'prè'], res: ['avance', 'avans'] };
const KIND_NAMES = { ret: ['cotisation en retard', 'kotizasyon an reta'], ama: ['amendes', 'amand'], kot: ['cotisation', 'kotizasyon'], pre: ['prêt', 'prè'] };
function slipDetail(x) {
  if (x.p) return Object.keys(PART_NAMES).filter((k) => num(x.p[k])).map((k) => L2(...PART_NAMES[k]) + ' ' + fmt(x.p[k])).join(', ');
  return (x.k || []).map((k) => L2(...KIND_NAMES[k])).join(', ') + (x.ds ? ' · ' + x.ds.slice(0, 5) : '');
}
/* Même fiche envoyée deux fois : même transaction MonCash / NatCash, ou même membre, même date et même montant */
function slipTwin(x) {
  return (DB.fiches || []).find((y) => y.id !== x.id && y.st !== 'non' && (x.mo !== 'bank' && y.mo === x.mo ? String(y.fo).trim().toUpperCase() === String(x.fo).trim().toUpperCase() : y.code === x.code && y.a === x.a && y.ds === x.ds));
}

/* ---------- Page du membre : envoyer ma fiche ---------- */
let SLIP = {}; // brouillon : mo, off (cases décochées), img, org, th, fo, m, ds, c1, c2
function slipAmountText() {
  const m = SLIP.m; const a = SLIP.a;
  if (!m) return L2('Écrivez le montant exact de la fiche.', 'Ekri menm montan ki sou fich la.');
  if (SLIP.dep) return m === a ? okText(L2('Égal aux espèces choisies', 'Menm ak kach ou chwazi a')) : m > a ? badText(fmt(m - a) + L2(' HTG de plus que les espèces notées.', ' HTG anplis kach ki anrejistre a.')) : badText(L2('Il manque ', 'Li manke ') + money(a - m) + L2('. Le comité le verra.', '. Komite a ap wè sa.'));
  return m === a ? okText(L2('C’est le total choisi', 'Menm ak total ou chwazi a')) : m > a ? fmt(m - a) + L2(' HTG de plus que le total choisi. Le trésorier va les répartir.', ' HTG anplis sou total ou chwazi a. Trezorye a ap separe yo.')
    : L2('Il manque ', 'Li manke ') + fmt(a - m) + L2(' HTG sur le total choisi.', ' HTG sou total ou chwazi a.');
}
function slipAccText() {
  if (SLIP.mo !== 'bank') return '';
  if (!accDigits(SLIP.fo)) return L2('C’est le numéro dans la case « Folio ».', 'Se nimewo ki nan kare « Folio » a.');
  if (!accKnown()) return '';
  if (accOk(SLIP.fo)) return okText(L2('Le numéro de compte est bon', 'Nimewo kont la bon'));
  return badText(L2('Ce numéro n’est pas bon. Le compte de la mutuelle est ', 'Nimewo sa a pa bon. Kont mityèl la se ') + esc(payInfo().kont) + '. ' + (SLIP.dep ? L2('Si la fiche porte vraiment ce numéro, retournez à la banque tout de suite.', 'Si se li ki sou fich la vre, tounen labank la touswit.') : L2('Si la fiche porte vraiment ce numéro, parlez au trésorier tout de suite.', 'Si se li ki sou fich la vre, pale ak trezorye a touswit.')));
}
/* Champs communs à la fiche d'un membre et au dépôt du trésorier */
function slipFields() {
  const bank = SLIP.mo === 'bank';
  const chk = (k, txt) => '<label class="chk kc"><input type="checkbox" data-change="slipSee" data-id="' + k + '"' + (SLIP[k] ? ' checked' : '') + '><span>' + txt + '</span></label>';
  return '<div class="field mtf"><label for="sl-fo">' + (bank ? L2('Numéro de compte sur la fiche', 'Nimewo kont ki sou fich la') : L2('Numéro de la transaction', 'Nimewo tranzaksyon an')) + '</label><input id="sl-fo" class="mtx" inputmode="' + (bank ? 'numeric' : 'text') + '" autocomplete="off" aria-describedby="sl-fod" value="' + esc(SLIP.fo || '') + '"><p id="sl-fod" class="mtd" role="status">' + slipAccText() + '</p></div>' +
    '<div class="field mtf"><label for="sl-m">' + (bank ? L2('Combien avez-vous déposé ? (HTG)', 'Konbyen kòb ou depoze? (HTG)') : L2('Combien avez-vous envoyé ? (HTG)', 'Konbyen kòb ou voye? (HTG)')) + '</label><input id="sl-m" class="mtx" inputmode="numeric" autocomplete="off" aria-describedby="sl-mtd" value="' + (SLIP.m ? fmt(SLIP.m) : '') + '"><p id="sl-mtd" class="mtd" role="status">' + slipAmountText() + '</p></div>' +
    '<div class="field mtf"><label for="sl-d">' + (bank ? L2('Date sur la fiche', 'Dat ki sou fich la') : L2('Date de l’envoi', 'Dat ou voye l')) + '</label><input id="sl-d" type="date" max="' + toISO(today()) + '" value="' + esc(SLIP.ds || '') + '"></div>' +
    (bank ? chk('c1', L2('Le nom ', 'Non ') + '<b>' + esc(payInfo().nonk) + '</b>' + L2(' est écrit sur la fiche', ' ekri sou fich la')) + chk('c2', L2('Les 2 signatures sont là : la mienne et celle du caissier', '2 siyati yo la: pa m nan ak pa kesye a')) : '');
}
function slipPhoto() {
  const bank = SLIP.mo === 'bank';
  return '<h2>' + (bank ? L2('Photo de la fiche', 'Foto fich la') : L2('Photo du message de confirmation', 'Foto mesaj konfimasyon an')) + '</h2>' +
    (SLIP.img ? '<div class="slip"><img alt="' + L2('Fiche', 'Fich') + '" src="' + SLIP.img + '"></div><button class="btn" data-act="slipPick">' + ic('cam') + L2('Changer la photo', 'Chanje foto a') + '</button>'
      : '<button class="drop" data-act="slipPick">' + ic('cam') + '<b>' + (bank ? L2('Scanner la fiche', 'Eskane fich la') : L2('Prendre la photo', 'Pran foto a')) + '</b><span>' + (bank ? L2('Avec le tampon et les 2 signatures', 'Ak so labank la epi 2 siyati yo') : L2('Le montant et la date doivent être lisibles', 'Montan an ak dat la dwe klè')) + '</span></button>');
}
PAGES.voyefich = function () {
  const m = myMember(); if (!m) return ''; if (SLIP.dep) SLIP = {};
  const s = dueNow(m.code); const mine = (DB.fiches || []).filter((x) => x.code === m.code).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const wait = mine.filter((x) => x.st === 'tann').flatMap((x) => x.k || []); const lines = dueLines(s).filter((x) => !wait.includes(x[0]));
  const P = payInfo(); const ways = ['bank', 'moncash', 'natcash'].filter((x) => P[x]);
  SLIP.off = SLIP.off || {}; if (!ways.includes(SLIP.mo)) SLIP.mo = ways[0]; if (SLIP.ds === undefined) SLIP.ds = toISO(today());
  const on = lines.filter((x) => !SLIP.off[x[0]]); SLIP.k = on.map((x) => x[0]); SLIP.a = sum(on, (x) => x[2]);
  return '<div class="ph1"><h1>' + t('voyefich') + '</h1></div><section class="panel pad">' +
    (lines.length ? '<h2>' + L2('Qu’avez-vous payé ?', 'Kisa ou te peye?') + '</h2>' + lines.map((x) => '<label class="chk"><input type="checkbox" data-change="slipKind" data-id="' + x[0] + '"' + (SLIP.off[x[0]] ? '' : ' checked') + '><span>' + x[1] + '</span><b>' + fmt(x[2]) + '</b></label>').join('') +
      '<div class="tot ch"><span>' + L2('Total choisi', 'Total ou chwazi a') + '</span><b>' + money(SLIP.a) + '</b></div>'
      : '<p class="nt">' + L2('Vous ne devez rien. Vous pouvez quand même envoyer une fiche : ce sera une avance.', 'Ou pa dwe anyen. Ou ka toujou voye yon fich: se ap yon avans.') + '</p>') +
    (ways.length > 1 ? '<h2>' + L2('Comment ?', 'Kijan ou te peye?') + '</h2><div class="opt">' + ways.map((x) => '<button class="btn' + (SLIP.mo === x ? ' btn-primary' : '') + '" aria-pressed="' + (SLIP.mo === x) + '" data-act="slipWay" data-id="' + x + '">' + L2(...PAY_METHODS[x]) + '</button>').join('') + '</div>' : '') +
    (SLIP.mo !== 'bank' && P.num ? '<p class="nt">' + L2('Numéro de la mutuelle : ', 'Nimewo mityèl la: ') + '<b>' + esc(P.num) + '</b></p>' : '') +
    slipPhoto() + slipFields() + '<button class="btn btn-accent gwo" data-act="slipSend"' + (SLIP.img ? '' : ' disabled') + '>' + L2('Envoyer au trésorier', 'Voye bay trezorye a') + '</button></section>' +
    (mine.length ? '<section class="panel pad"><h2>' + L2('Mes fiches', 'Fich mwen voye yo') + '</h2>' + mine.slice(0, 24).map((x) => '<button class="fr" data-act="slipOpen" data-id="' + esc(x.id) + '">' + slipThumb(x) + '<div><b>' + money(x.a) + '</b><small>' + esc(x.st === 'non' ? slipReason(x) : slipDetail(x)) + '</small></div>' + slipBadge(x.st) + '</button>').join('') + '</section>' : '');
};
ACTIONS.slipKind = (id, el) => keepScroll(() => { SLIP.off[id] = !el.checked; });
ACTIONS.slipWay = (id) => keepScroll(() => { SLIP.mo = id; SLIP.fo = ''; });
ACTIONS.slipSee = (id, el) => { SLIP[id] = el.checked; };
ACTIONS.slipPick = () => scanPick((img, org) => makeThumb(img).then((th) => keepScroll(() => { SLIP.img = img; SLIP.org = org; SLIP.th = th; })));
document.addEventListener('input', (e) => {
  if (e.target.id === 'sl-m') { SLIP.m = readAmount(e.target.value); byId('sl-mtd').innerHTML = slipAmountText(); const n = byId('dep-why'); if (n) n.hidden = !(SLIP.m && SLIP.m < SLIP.a); }
  if (e.target.id === 'sl-fo') { SLIP.fo = e.target.value.trim(); byId('sl-fod').innerHTML = slipAccText(); }
  if (e.target.id === 'dep-note') SLIP.note = e.target.value;
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'sl-m') e.target.value = SLIP.m ? fmt(SLIP.m) : '';
  if (e.target.id === 'sl-d') SLIP.ds = e.target.value;
});
/* Contrôles avant l'envoi : renvoie la date, ou false après avoir montré ce qui manque */
function slipCheck() {
  const no = (id, x) => { const el = id && byId(id); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } toast(x, 'err'); return false; };
  const bank = SLIP.mo === 'bank'; const fo = String(SLIP.fo || '').trim();
  if (!SLIP.img) return no('', L2('Ajoutez la photo de la fiche.', 'Mete foto fich la.'));
  if (!fo || (bank && !accDigits(fo))) return no('sl-fo', bank ? L2('Écrivez le numéro de compte de la fiche.', 'Ekri nimewo kont ki sou fich la.') : L2('Écrivez le numéro de la transaction.', 'Ekri nimewo tranzaksyon an.'));
  if (bank && !accOk(fo)) return no('sl-fo', L2('Ce numéro de compte n’est pas bon.', 'Nimewo kont sa a pa bon.'));
  if (!SLIP.m) return no('sl-m', L2('Écrivez le montant déposé.', 'Ekri konbyen kòb ou depoze.'));
  const d = parseD(SLIP.ds); if (!d || d > today()) return no('sl-d', L2('Date invalide.', 'Dat la pa bon.'));
  if (bank && !SLIP.c1) return no('', L2('Le nom ', 'Fòk non ') + payInfo().nonk + L2(' doit être sur la fiche.', ' sou fich la.'));
  if (bank && !SLIP.c2) return no('', L2('Il manque la signature du caissier : cette fiche ne peut pas partir.', 'Si siyati kesye a manke, fich la pa ka ale.'));
  return fmtD(d);
}
ACTIONS.slipSend = () => {
  const m = myMember(); const ds = m && slipCheck(); if (!ds) return;
  const x = { id: 'f' + uid() + Math.random().toString(36).slice(2, 6), code: m.code, k: SLIP.k, a: SLIP.m, du: SLIP.a, mo: SLIP.mo, fo: String(SLIP.fo).trim(), ds, date: nowISO(), img: SLIP.img, org: SLIP.org || '', th: SLIP.th || '', st: 'tann' };
  if (slipTwin(x)) { toast(L2('Cette fiche a déjà été envoyée.', 'Fich sa a deja voye.'), 'err'); return; }
  DB.fiches = DB.fiches || []; DB.fiches.push(x);
  if (!saveDB()) { DB.fiches.pop(); return; }
  SLIP = {}; go('moncompte');
  toast(onlineAvailable() && !navigator.onLine ? L2('Fiche gardée sur ce téléphone. Elle partira au retour d’Internet.', 'Fich la rete sou telefòn sa a. L ap ale lè Entènèt tounen.') : L2('Fiche envoyée au trésorier.', 'Fich la ale jwenn trezorye a.'), 'ok');
};

/* ---------- Répartir l'argent d'une fiche ou d'un paiement en espèces ---------- */
const PARTS = ['ama', 'rou', 'vet', 'pre'];
const partLabel = { ama: () => L2('Amendes', 'Amand'), rou: () => L2('Caisse Rouge', 'Kès Wouj'), vet: () => L2('Cotisation, Caisse Verte', 'Kotizasyon, Kès Vèt'), pre: () => L2('Versement du prêt', 'Vèsman prè'), res: () => L2('Reste, gardé en avance', 'Rès la, yon avans') };
/* Tout ce que le membre doit, mois en cours compris */
function owedParts(code) {
  const s = dueNow(code); const n = monthsDue() + (s.member.statut === 'Inactif' ? 0 : 1);
  return { ama: s.amendesDues, rou: Math.max(0, n * num(RULES.cot_rouge) - s.rouge), vet: Math.max(0, n * num(RULES.cot_verte) - s.verte), pre: s.loanSum, steps: loanSteps(s), fines: fineSteps(s) };
}
/* Sommes possibles pour le prêt : 1er versement dû, 1er + 2e, etc. Un versement est complet ou absent, le plus ancien d'abord. */
function loanSteps(s) { let t2 = 0; return s.loanDues.map((r) => (t2 = round2(t2 + r.du))); }
/* La cotisation et les amendes sont séparées : l'argent de la cotisation ne paie jamais une amende.
   La cotisation choisie passe d'abord, puis les amendes et le prêt SEULEMENT si le membre les a choisis.
   Ce qui dépasse va à la cotisation, et reste une avance sur son compte. */
function splitAmount(x, owed) {
  const s = dueNow(x.code); const has = (k) => (x.k || []).includes(k); const months = (has('ret') ? Math.ceil(s.reste / COT() - 1e-9) : 0) + (has('kot') ? 1 : 0);
  const first = { ama: has('ama') ? owed.ama : 0, rou: Math.min(owed.rou, months * num(RULES.cot_rouge)), vet: Math.min(owed.vet, months * num(RULES.cot_verte)), pre: has('pre') ? owed.pre : 0 };
  const p = { ama: 0, rou: 0, vet: 0, pre: 0 }; let rest = x.a;
  const give = (k, v) => { p[k] = round2(p[k] + v); rest = round2(rest - v); }; const whole = (l, max) => Math.max(0, ...l.filter((v) => v <= max && v <= rest));
  const cot = (want) => ['rou', 'vet'].forEach((k) => give(k, Math.min(rest, Math.max(0, want[k] - p[k]))));
  cot(first); give('ama', whole(owed.fines, first.ama)); give('pre', whole(owed.steps, first.pre)); cot(owed);
  return p;
}
let SPLIT = null; // x, d (dû), p (réparti), ok
function splitHTML(x, hidden) {
  const d = owedParts(x.code); const p = splitAmount(x, d); SPLIT = { x, d, p, ok: false };
  return '<div id="sv"' + (hidden ? ' hidden' : '') + '><h4 class="sh">' + L2('Répartir ', 'Separe ') + money(x.a) + '</h4>' + PARTS.filter((k) => d[k]).map((k) => '<label class="sr"><span>' + partLabel[k]() + '<small>' + L2('doit ', 'li dwe ') + fmt(d[k]) + '</small></span><input data-part="' + k + '" inputmode="numeric" autocomplete="off" value="' + fmt(p[k]) + '"></label>').join('') + '<div class="sr rs" id="sv-r" role="status"></div></div>';
}
function splitCheck() {
  const { x, d } = SPLIT; const p = { ama: 0, rou: 0, vet: 0, pre: 0 };
  document.querySelectorAll('#sv [data-part]').forEach((e) => { p[e.dataset.part] = readAmount(e.value); });
  const r = round2(x.a - sum(PARTS, (k) => p[k])); const left = sum(PARTS, (k) => Math.max(0, d[k] - p[k])); const el = byId('sv-r'); let bad = '';
  if (r < 0) bad = L2('Vous avez réparti ', 'Ou separe ') + money(-r) + L2(' de trop.', ' twòp.');
  else if (p.ama > d.ama) bad = L2('Les amendes dues sont ', 'Amand li dwe yo se ') + money(d.ama) + '.';
  else if (p.ama && !d.fines.includes(p.ama)) bad = L2('Une amende se paie en entier : ', 'Yon amand peye nèt: ') + d.fines.map((v) => money(v)).join(L2(' ou ', ' oswa ')) + L2(', ou 0.', ', oswa 0.');
  else if (p.pre && !d.steps.includes(p.pre)) bad = L2('Le versement du prêt est ', 'Vèsman prè a se ') + d.steps.map((v) => money(v)).join(L2(' ou ', ' oswa ')) + L2(', ou 0.', ', oswa 0.');
  else if (r > 0 && (p.rou < d.rou || p.vet < d.vet)) bad = L2('Il reste ', 'Rete ') + money(r) + L2(' à mettre dans la cotisation.', ' pou mete nan kotizasyon an.');
  const row = (a, b) => '<div><span>' + a + '</span><b>' + b + '</b></div>';
  el.className = 'sr rs' + (bad ? ' bad' : '');
  el.innerHTML = bad ? '<span>' + bad + '</span>' : (r ? row(partLabel.res(), fmt(r)) : '') + (left ? row(L2('Il doit encore', 'Li rete dwe'), fmt(left)) : '') || '<div>' + okText(L2('Tout est réparti', 'Tout kòb la separe')) + '</div>';
  SPLIT.p = Object.assign(p, { res: Math.max(0, r) }); SPLIT.ok = !bad; return SPLIT.ok;
}
/* Écrit les paiements. key rend les numéros de ligne fixes : deux personnes qui acceptent la même fiche
   au même moment écrivent les mêmes lignes, jamais deux fois l'argent. */
function bookPayment(code, date, p, mode, key) {
  const s = dueNow(code); const own = { _by: rowAuthor(), _at: new Date().toISOString() }; const verte = round2(num(p.vet) + num(p.res));
  const put = (arr, id, rec) => { const row = Object.assign({ _id: id }, own, rec); const i = DB[arr].findIndex((x) => x._id === id); if (i < 0) DB[arr].push(row); else DB[arr][i] = row; };
  if (verte || p.rou) put('cotisations', key + '-c', { date, code, verte, rouge: num(p.rou), mode });
  if (p.ama) put('amendes_paid', key + '-a', { date, code, montant: p.ama, motif: 'cotisation', mode });
  const paid = DB.prets.some((x) => x.code_membre === code && (x.payments || []).some((y) => slipPaid(y, key)));
  if (!p.pre || !s.loanDues.length || paid) return;
  // Plusieurs versements d'un coup : le 1er garde le numéro de la fiche, les autres « numéro-n » (jamais deux fois le même)
  const nb = Math.max(1, loanSteps(s).filter((v) => v <= p.pre + 0.01).length);
  s.loanDues.slice(0, nb).forEach((r, i) => s.loan.payments.push({ fi: i ? key + '-' + r.n : key, n: r.n, date, montant: r.du, cap: r.cap, int: r.int, pen: r.pen, mode })); refreshLoanStatus(s.loan);
}
/* Ce versement vient-il de cette fiche ? */
function slipPaid(r, key) { return r.fi === key || String(r.fi || '').startsWith(key + '-'); }

/* Une autre personne a décidé cette fiche avant nous (serveur) : les écritures d'ici suivent sa décision, sans doublon */
function slipLost(x, srv) {
  if (x.st !== 'ok') return; const p = srv.st === 'ok' && srv.p ? srv.p : {};
  if (!num(p.vet) && !num(p.res) && !num(p.rou)) DB.cotisations = DB.cotisations.filter((r) => r._id !== x.id + '-c');
  if (!num(p.ama)) DB.amendes_paid = DB.amendes_paid.filter((r) => r._id !== x.id + '-a');
  if (!num(p.pre)) DB.prets.forEach((l) => { const n = (l.payments || []).length; l.payments = (l.payments || []).filter((r) => !slipPaid(r, x.id)); if (l.payments.length !== n) refreshLoanStatus(l); });
  if (srv.st === 'ok') bookPayment(x.code, x.ds, p, payMode(x.mo), x.id);
  if (srv.dby !== x.dby || srv.dat !== x.dat) toast(L2('Une autre personne a déjà traité la fiche de ', 'Yon lòt moun te trete fich sa a anvan: ') + firstLast(x.code) + L2(' : sa décision est gardée.', '. Se desizyon pa l la ki rete.'), 'err');
}

/* ---------- Page « Fiches à vérifier » ---------- */
PAGES.fiches = function () {
  const all = (DB.fiches || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date))); const wait = all.filter((x) => x.st === 'tann'); const done = all.filter((x) => x.st !== 'tann').reverse();
  const row = (x) => '<button class="fr" data-act="slipOpen" data-id="' + esc(x.id) + '">' + slipThumb(x) + '<div><b>' + esc(firstLast(x.code)) + '</b><small>' + esc(x.st === 'non' ? slipReason(x) : slipDetail(x)) + '</small>' + (x.st === 'tann' ? '' : '<small class="mtl">' + money(x.a) + '</small>') + '</div>' + (x.st === 'tann' ? '<strong>' + fmt(x.a) + '</strong>' : slipBadge(x.st)) + '</button>';
  return '<div class="ph1"><h1>' + t('fiches') + '</h1></div>' +
    (!accKnown() ? '<div class="banner import"><span>' + L2('Le numéro de compte de la mutuelle n’est pas enregistré : l’application ne peut pas le comparer.', 'Nimewo kont mityèl la pa anrejistre: aplikasyon an pa ka konpare l.') + '</span>' + (isAdmin() ? '<div class="right"><button class="btn btn-sm" data-go="modepaye">' + t('modepaye') + '</button></div>' : '') + '</div>' : '') +
    '<section class="panel pad">' + (wait.length ? wait.map(row).join('') : '<p class="nt" style="margin:0">' + L2('Aucune fiche en attente.', 'Pa gen fich k ap tann.') + '</p>') + '</section>' +
    (done.length ? '<section class="panel pad"><h2>' + L2('Déjà traitées', 'Deja trete') + '</h2>' + done.slice(0, 60).map(row).join('') + '</section>' : '');
};
const infoLine = (a, b) => '<div class="kr2"><span>' + a + '</span><b>' + b + '</b></div>';
function slipLines(x) {
  return infoLine(x.mo === 'bank' ? L2('Compte écrit', 'Kont ki ekri') : L2('Transaction', 'Tranzaksyon'), esc(x.fo) + (x.mo === 'bank' && !accOk(x.fo) ? '<small class="bad">' + L2('différent du compte de la mutuelle', 'diferan ak kont mityèl la') + '</small>' : '')) +
    infoLine(L2('Montant écrit', 'Montan ki ekri'), money(x.a)) + infoLine(L2('Date de la fiche', 'Dat fich la'), esc(x.ds || '—'));
}
const originalBtn = (x) => (x.org ? '<button type="button" class="btn btn-sm orj" aria-pressed="false" data-act="slipOrig">' + L2('Voir la photo d’origine', 'Wè foto orijinal la') + '</button>' : '');
let OPENED = null; // fiche ou dépôt affiché
ACTIONS.slipOpen = (id) => {
  const x = (DB.fiches || []).find((y) => y.id === id); if (!x) return; OPENED = x;
  const mine = x.code === mySelfCode(); const decide = canEdit() && x.st === 'tann'; const twin = decide && slipTwin(x);
  openModal({
    title: mine ? L2('Ma fiche', 'Fich mwen') : firstLast(x.code), noCancel: true, noFocus: true,
    body: '<div class="slip">' + slipImg(x.img, L2('Fiche', 'Fich')) + '</div>' + originalBtn(x) + '<div class="kt">' + infoLine(L2('Payé par', 'Li peye ak'), L2(...PAY_METHODS[x.mo])) + slipLines(x) + infoLine(L2('Pour', 'Pou'), esc(slipDetail(x) || '—')) +
      (x.st !== 'tann' ? infoLine(L2('Décision', 'Desizyon'), slipBadge(x.st) + (x.dby ? '<small>' + esc(USERS[x.dby] ? USERS[x.dby].fullname : nameOf(x.dby)) + (x.dat ? ', ' + esc(fmtDT(x.dat)) : '') + '</small>' : '')) : '') + '</div>' +
      (x.st === 'non' ? '<p class="mtd">' + badText(esc(slipReason(x))) + '</p>' : '') +
      (decide && mine ? '<p class="mtd">' + badText(L2('Une autre personne autorisée doit vérifier votre propre fiche.', 'Se yon lòt moun ki gen dwa a ki dwe verifye pwòp fich ou.')) + '</p>' : '') +
      (decide && !mine ? (twin ? '<p class="mtd">' + badText(L2('Attention : une autre fiche a la même date et le même montant, ou le même numéro.', 'Atansyon: gen yon lòt fich ki gen menm dat ak menm montan, oswa menm nimewo.')) + '</p>' : '') +
        (x.mo === 'bank' ? [['n', L2('Je vois le nom ', 'Mwen wè non ') + esc(payInfo().nonk) + L2(' sur la photo', ' sou foto a')], ['k', L2('Je vois le compte ', 'Mwen wè kont ') + esc(payInfo().kont || x.fo) + L2(' sur la photo', ' sou foto a')], ['s', L2('Je vois les 2 signatures sur la photo', 'Mwen wè 2 siyati yo sou foto a')]] : [['k', L2('L’argent est bien arrivé sur le compte ', 'Kòb la rive vre sou kont ') + L2(...PAY_METHODS[x.mo])]])
          .map((c) => '<label class="chk kc"><input type="checkbox" class="sl-see"><span>' + c[1] + '</span></label>').join('') +
        '<div class="field mtf"><label for="sl-ck">' + L2('Quel montant voyez-vous sur la photo ?', 'Ki montan ou wè sou foto a?') + '</label><input id="sl-ck" class="mtx" inputmode="numeric" autocomplete="off" aria-describedby="sl-ckd"><p id="sl-ckd" class="mtd" role="status"></p></div>' + splitHTML(x, true) +
        '<div class="two" id="sl-btn"><button type="button" class="btn gwo" data-act="slipNo">' + L2('Refuser', 'Refize') + '</button><button type="button" class="btn btn-primary gwo" data-act="slipYes" disabled>' + L2('Accepter', 'Aksepte') + '</button></div>' : ''),
    onOpen: () => { if (decide && !mine) slipReview(); },
  });
};
function slipReview() {
  const e = byId('sl-ck'); if (!e || !OPENED) return; const v = readAmount(e.value); const ok = v === OPENED.a; const seen = [...document.querySelectorAll('#modal .sl-see')].every((c) => c.checked);
  byId('sl-ckd').innerHTML = !v ? '' : ok ? okText(L2('Même montant', 'Menm montan')) : String(v).length >= String(OPENED.a).length ? badText(L2('Pas le même montant que le membre. Vérifiez, ou refusez la fiche.', 'Se pa menm montan ak manm nan. Gade ankò, oswa refize fich la.')) : '';
  byId('sv').hidden = !(ok && seen); const good = splitCheck(); const b = document.querySelector('#modal [data-act=slipYes]'); if (b) b.disabled = !(ok && seen && good);
}
document.addEventListener('input', (e) => { if (e.target.id === 'sl-ck' || (e.target.closest && e.target.closest('#sv') && byId('sl-ck'))) slipReview(); });
document.addEventListener('change', (e) => {
  if (e.target.classList && e.target.classList.contains('sl-see')) slipReview();
  if (e.target.id === 'sl-ck' || (e.target.dataset && e.target.dataset.part)) { const v = readAmount(e.target.value); e.target.value = v || e.target.dataset.part ? fmt(v) : ''; }
});
ACTIONS.slipOrig = (_i, el) => {
  const org = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', org); el.textContent = org ? L2('Voir le scan', 'Wè eskan an') : L2('Voir la photo d’origine', 'Wè foto orijinal la');
  const box = document.querySelector('#modal .slip'); box.innerHTML = slipImg(org ? OPENED.org : OPENED.img, L2('Fiche', 'Fich')); loadImages(box);
};
function slipDecide(x, rec) {
  // Une autre personne a pu décider pendant que cette fenêtre était ouverte
  const cur = (DB.fiches || []).find((y) => y.id === x.id);
  if (!cur || cur.st !== 'tann' || !canEdit() || cur.code === mySelfCode()) { closeModal(); toast(L2('Cette fiche a déjà été traitée.', 'Fich sa a trete deja.'), 'err'); render(); return false; }
  Object.assign(cur, rec, { dby: rowAuthor(), dat: nowISO(), th: '' }); return true;
}
ACTIONS.slipYes = () => {
  const x = OPENED; if (!SPLIT || SPLIT.x !== x || !splitCheck()) return; const p = Object.assign({}, SPLIT.p);
  if (!slipDecide(x, { st: 'ok', p })) return;
  bookPayment(x.code, x.ds, p, payMode(x.mo), x.id); saveDB(); closeModal(); render(); toast(L2('Argent réparti et enregistré.', 'Kòb la separe epi anrejistre.'), 'ok');
};
ACTIONS.slipNo = () => {
  const b = byId('sl-btn'); b.className = '';
  b.innerHTML = '<p class="nt">' + L2('Pourquoi ?', 'Poukisa?') + '</p>' + Object.keys(REFUSE).map((k) => '<button type="button" class="btn gwo" data-act="slipWhy" data-id="' + k + '">' + L2(...REFUSE[k]).replace(/^./, (c) => c.toUpperCase()) + '</button>').join('');
};
ACTIONS.slipWhy = (k) => { if (!slipDecide(OPENED, { st: 'non', rz: k })) return; saveDB(); closeModal(); render(); toast(L2('Le membre verra la raison.', 'Manm nan ap wè rezon an.'), 'ok'); };

/* ---------- Moyens de paiement (trésorier) ---------- */
PAGES.modepaye = function () {
  const P = payInfo(); const rows = [['bank', 'La fiche est obligatoire', 'Fich la obligatwa'], ['cash', 'Le trésorier l’enregistre à la réunion', 'Trezorye a anrejistre l nan reyinyon an'], ['moncash', 'Si le comité est d’accord', 'Si komite a dakò'], ['natcash', 'Si le comité est d’accord', 'Si komite a dakò']];
  const txt = (id, l, v, hint, attr) => '<div class="field" style="margin-bottom:14px"><label for="py-' + id + '">' + l + '</label><input id="py-' + id + '" class="mtx" data-change="payText" data-id="' + id + '" value="' + esc(v) + '" ' + (attr || '') + '>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  return '<div class="ph1"><h1>' + t('modepaye') + '</h1></div><section class="panel pad">' +
    txt('kont', L2('Numéro de compte de la mutuelle à la banque', 'Nimewo kont mityèl la labank'), P.kont, L2('L’application compare chaque fiche à ce numéro.', 'Aplikasyon an konpare chak fich ak nimewo sa a.'), 'inputmode="numeric" autocomplete="off"') +
    txt('nonk', L2('Nom du compte', 'Non kont lan'), P.nonk, '', 'autocomplete="off"') + '</section><section class="panel pad">' +
    rows.map((r) => '<label class="chk sw"><span>' + L2(...PAY_METHODS[r[0]]) + '<small>' + L2(r[1], r[2]) + '</small></span><input type="checkbox" role="switch" data-change="paySwitch" data-id="' + r[0] + '"' + (P[r[0]] ? ' checked' : '') + (r[0] === 'bank' ? ' disabled' : '') + '></label>').join('') +
    (P.moncash || P.natcash ? '<div style="margin-top:14px">' + txt('num', L2('Numéro de téléphone de la mutuelle', 'Nimewo telefòn mityèl la'), P.num, '', 'inputmode="tel" autocomplete="off"') + '</div>' : '') + '</section>';
};
ACTIONS.payText = (id, el) => { const v = id === 'kont' ? el.value.replace(/\D/g, '') : el.value.trim(); el.value = v; setPay(id, v); toast(t('save') + ' ✓', 'ok'); };
ACTIONS.paySwitch = (id, el) => keepScroll(() => setPay(id, el.checked));
