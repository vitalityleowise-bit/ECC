/* =========================================================================
   Notifications qui reviennent jusqu'à ce que la personne les lise :
   prêt approuvé, réunion prévue / changée / annulée, dépôt à la banque, fiche acceptée ou refusée, rappels.
   Les annonces automatiques gardent leurs chiffres (pre, reu) : chacun les lit dans sa langue.
   ========================================================================= */
const upFirst = (s) => String(s).replace(/^./, (c) => c.toUpperCase());
/* « 17:00 » → « 17 h » / « 5è » */
function clockText(v) { const p = String(v || '').split(':').map(Number); return Number.isFinite(p[0]) && v ? hourText(p[0], p[1] || 0) : ''; }
/* Annonce telle que cette personne la lit. Une copie : les données ne changent pas. */
function noticeView(a) {
  const me = SESSION && SESSION.type === 'member' ? SESSION.code : ''; const team = L2('Comité', 'Komite a');
  if (a.pre) {
    const x = a.pre; const q = money(x.m) + (x.d ? L2(' sur ' + x.d + ' mois', ' sou ' + x.d + ' mwa') : ''); const nom = x.nom || firstLast(x.code);
    return Object.assign({}, a, { by_name: L2('Comité de crédit', 'Komite kredi a') }, me && me === x.code
      ? { titre: L2('Votre demande de prêt est approuvée', 'Demann prè ou a apwouve'), texte: L2('Le comité a approuvé ' + q + ' pour vous. Parlez au trésorier pour la suite.', 'Komite a apwouve prè ou a: ' + q + '. Pale ak trezorye a pou rès la.') }
      : { titre: L2('Prêt approuvé pour ', 'Prè apwouve pou ') + nom, texte: L2('Le comité a approuvé un prêt pour ' + nom + ' : ' + q + '.', 'Komite a apwouve yon prè pou ' + nom + ': ' + q + '.') });
  }
  if (a.reu) {
    const x = a.reu; const when = upFirst(longDate(parseD(x.d))) + (x.h ? ', ' + clockText(x.h) : '') + (x.l ? ', ' + x.l : '') + '.';
    const old = x.o && x.o !== x.d ? L2(' Avant : ', ' Anvan: ') + longDate(parseD(x.o)) + '.' : '';
    return Object.assign({}, a, { by_name: team, titre: x.s === 'odj' ? L2('Ordre du jour de la réunion', 'Lòd di jou reyinyon an') : x.s === 'anile' ? L2('Réunion annulée', 'Reyinyon anile') : x.s === 'chanje' ? L2('Réunion modifiée', 'Reyinyon an chanje') : L2('Nouvelle réunion', 'Nouvo reyinyon'), texte: (x.s === 'anile' ? L2('Elle n’aura pas lieu : ', 'Li p ap fèt ankò: ') : '') + when + old + (x.j && x.s !== 'odj' ? L2(' L’ordre du jour est joint.', ' Lòd di jou a ladan l.') : '') });
  }
  return a;
}
function noticesSorted() { return (DB.annonces || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(noticeView); }
/* Le numéro vient du contenu : deux appareils qui enregistrent la même chose ne font qu'une annonce */
function postNotice(id, rec) {
  id = String(id).replace(/[^A-Za-z0-9_-]/g, '_'); DB.annonces = DB.annonces || []; if (DB.annonces.some((a) => a.id === id)) return;
  const me = myAuthor(); const a = Object.assign({ id, by_code: me.code, date: nowISO(), seen: [] }, rec);
  const keep = FORCE_LANG; const ses = SESSION; FORCE_LANG = 'fr'; SESSION = null; let v; try { v = noticeView(a); } finally { FORCE_LANG = keep; SESSION = ses; }
  DB.annonces.push(Object.assign(a, { by_name: v.by_name, titre: v.titre, texte: v.texte }));
}
/* Prêt approuvé : tout le monde le sait ; une décision changée remplace l'ancienne annonce */
function noticeLoan(key, x) {
  const id = 'pre-' + key + '-' + (x ? x.m + '-' + x.d : ''); DB.annonces = (DB.annonces || []).filter((a) => !(a.pre && a.pre.k === key && (!x || a.id !== id.replace(/[^A-Za-z0-9_-]/g, '_'))));
  if (x) postNotice(id, { pre: { k: key, code: x.code, nom: firstLast(x.code), m: num(x.m), d: num(x.d) } });
}
function noticeDecision(d) { noticeLoan('d-' + recKey('demandes_pret', d), d.statut === 'Approuvée' && num(d.montant_approuve) > 0 ? { code: d.code_membre, m: num(d.montant_approuve), d: num(d.duree_approuvee) } : null); }
/* Réunion ajoutée, changée ou annulée (les réunions du comité ne regardent que le comité) */
/* Empreinte du contenu : la même avant et après l'envoi du fichier sur le serveur */
function agendaKey(o) { const v = String((o && o.data) || ''); return !v ? '' : isFileRef(v) ? v.slice(5).split('#')[0].split('-').pop() : hash2(v); }
const meetingKey = (r) => (r ? [fmtD(r.date), r.heure || '', r.lieu || ''].join('|') : '');
function noticeMeeting(before, after) {
  const r = after || before; if (!r || r.type === 'comite') return;
  const same = !!before && meetingKey(before) === meetingKey(after); const j = after ? agendaKey(after.odj) : ''; if (same && (!j || j === agendaKey(before.odj))) return;
  const d = parseD(r.date); if (!d || d < today()) return; const s = !after ? 'anile' : same ? 'odj' : before ? 'chanje' : 'nouvo'; const iso = toISO(d); const old = before ? toISO(before.date) : '';
  DB.annonces = (DB.annonces || []).filter((a) => !(a.reu && a.reu.t === (r.type || 'ordinaire') && (toISO(a.reu.d) === iso || toISO(a.reu.d) === old)));
  postNotice('reu-' + iso + '-' + (r.type || 'ordinaire') + '-' + s + '-' + hash2(meetingKey(r) + (same ? j : '') + nowISO().slice(0, 13)), { reu: { d: fmtD(r.date), h: r.heure || '', l: r.lieu || '', t: r.type || 'ordinaire', s, j: j ? 1 : 0, o: before && after ? fmtD(before.date) : '' } });
}
/* L'ordre du jour se trouve là où la personne regarde : annonce, messages, profil, prochaine réunion */
function noticeAgenda(a) {
  if (!a.reu || a.reu.s === 'anile') return ''; const r = (DB.reunions || []).find((x) => x.odj && fmtD(x.date) === a.reu.d && (x.type || 'ordinaire') === a.reu.t);
  return r ? '<div class="odb">' + odjButton(r) + '</div>' : '';
}
function nextAgenda() {
  const m = currentMember(); const team = isAdmin() || !!(m && m.is_comite);
  return (DB.reunions || []).filter((r) => r.odj && parseD(r.date) >= today() && (r.type !== 'comite' || team)).sort((a, b) => parseD(a.date) - parseD(b.date))[0] || null;
}
function agendaTile(r) { return r ? '<div class="pv-tile odt"><div><span>' + (r.type === 'comite' ? L2('Réunion du comité', 'Reyinyon komite a') : r.type === 'extraordinaire' ? L2('Assemblée extraordinaire', 'Asanble estraòdinè') : L2('Prochaine réunion', 'Pwochen reyinyon')) + '</span><b>' + esc(longDate(parseD(r.date))) + (r.heure ? ', ' + clockText(r.heure) : '') + '</b></div>' + odjButton(r) + '</div>' : ''; }

/* ---------- Rappels de réunion ---------- */
const REMIND_DAYS = [7, 3, 1, 0];
/* Prochaines réunions : celle du mois et celles que le comité a programmées */
function comingMeetings() {
  const out = {}; const add = (d, h) => { if (d && d >= today()) out[toISO(d)] = { d, h: h || SETTINGS.meeting_hour }; };
  add(nextMeeting()); (DB.reunions || []).filter((r) => r.type !== 'comite').forEach((r) => add(parseD(r.date), r.heure));
  return Object.keys(out).sort().map((k) => out[k]);
}
function remindTitle(x, n) { const h = clockText(x.h); return n === 0 ? L2('Réunion aujourd’hui à ', 'Reyinyon jodi a, ') + h : n === 1 ? L2('Réunion demain à ', 'Reyinyon demen, ') + h : L2('Réunion dans ', 'Reyinyon nan ') + n + L2(' jours', ' jou'); }
/* Les données du membre sont-elles toutes arrivées ? Sinon aucun montant n'est annoncé. */
function dataReady() { return !(ONLINE.who && ['members', 'cotisations', 'amendes_paid', 'prets', 'absences'].some((t2) => readMode(t2) && !ONLINE.ready[t2])); }
/* Ce que la personne connectée doit payer à cette réunion (cotisations, amendes, prêt). 0 : rien, ou pas un membre. */
function dueAt(x) { const m = currentMember(); return m && m.statut !== 'Inactif' && dataReady() && monthKey(x.d) === monthKey(nextMeeting()) ? dueNow(m.code).totalAVerser : 0; }
/* « alarm » : écrit d'avance pour le téléphone, donc avec le jour du calcul */
function remindText(x, alarm) {
  const due = dueAt(x); const when = longDate(x.d) + ', ' + clockText(x.h); if (!due) return upFirst(when) + L2('. Nous vous attendons.', '. N ap tann ou.');
  return L2('Vous devez ', 'Ou dwe ') + money(due) + L2('. Payez avant la réunion ou pendant la réunion : ', '. Peye anvan reyinyon an oswa nan reyinyon an: ') + when + '.' + (alarm ? L2(' (Calculé le ', ' (Kalkile ') + dayMonth(today()) + ')' : '');
}
/* Alarmes du téléphone : elles sonnent même si l'application est fermée */
function reminderAlarms() {
  return comingMeetings().slice(0, 4).flatMap((x) => REMIND_DAYS.map((n) => ({ at: new Date(x.d.getFullYear(), x.d.getMonth(), x.d.getDate() - n, n ? 9 : 8, 0).getTime(), title: musoName() + ' — ' + remindTitle(x, n), body: remindText(x, true) }))).filter((a) => a.at > Date.now());
}
function reminderPanel() {
  const x = comingMeetings()[0]; if (!x) return '';
  return '<section class="panel pad rpl"><h2>' + t('next_meeting') + '</h2><b>' + esc(upFirst(longDate(x.d))) + ', ' + clockText(x.h) + '</b><p class="nt">' + L2('L’application vous rappelle la réunion et ce que vous devez payer :', 'Aplikasyon an ap raple w reyinyon an ak sa ou dwe peye:') + '</p><ul>' +
    REMIND_DAYS.map((n) => '<li>' + dayMonth(new Date(x.d.getFullYear(), x.d.getMonth(), x.d.getDate() - n)) + '<span>' + (n === 0 ? L2('le jour même', 'jou a menm') : n === 1 ? L2('la veille', 'yon jou anvan') : n + L2(' jours avant', ' jou anvan')) + '</span></li>').join('') + '</ul></section>';
}

/* ---------- Bannière ---------- */
const NOTICE_KEY = 'uniemuso-li'; const HIDDEN = new Set();
function readNotices() { return store.get(NOTICE_KEY, []); }
function noticeRead(k) { const l = readNotices(); if (!l.includes(k)) store.rawSet(NOTICE_KEY, JSON.stringify(l.concat(k).slice(-200))); }
/* « Vous êtes à jour » : même règle que la carte bleue ; une fois par mois, et après chaque cotisation enregistrée */
function upToDateNotice(m) {
  if (!m || m.statut === 'Inactif' || !cotsOf(m.code).length) return null;
  if (!dataReady()) return null;
  const s = dueNow(m.code); if (!isUpToDate(s)) return null;
  return {
    k: 'ajou' + monthKey(today()) + '-' + cotsOf(m.code).length, ti: L2('Vous êtes à jour dans la mutuelle', 'Ou ajou nan mityèl la'),
    tx: s.totalAVerser > 0 ? L2('Vous n’avez aucun retard. Prochain paiement : ', 'Ou pa gen anyen an reta. Pwochen peman: ') + money(s.totalAVerser) + L2(' avant le ', ' anvan ') + dayMonth(nextMeeting()) + '.' : L2('Vous avez payé tout ce que vous deviez. Merci !', 'Ou peye tout sa ou te dwe. Mèsi!'),
  };
}
/* Tout ce que cette personne n'a pas encore lu */
function pendingNotices() {
  if (!SESSION || SESSION.type !== 'member') return []; const me = SESSION.code; const out = []; const read = readNotices(); const page = STATE.page;
  const own = (k, ti, tx, open) => { const kk = me + '|' + k; if (!read.includes(kk)) out.push({ k: kk, ti, tx, open: () => { noticeRead(kk); open(); } }); };
  // À partir de 7 jours avant : un rappel à chaque étape (7, 3, 1, 0), même si l'application est ouverte un autre jour
  comingMeetings().forEach((x) => {
    const n = daysBetween(today(), x.d); const step = REMIND_DAYS.filter((d) => d >= n).pop(); if (step === undefined) return;
    own('rap' + toISO(x.d) + step, remindTitle(x, n), remindText(x), () => go(dueAt(x) ? 'moncompte' : 'mesannonces'));
  });
  if (canSee('kach')) (DB.depots || []).filter((d) => d.by !== me && !(d.seen || []).includes(me)).reverse().forEach((d) => out.push({
    k: d.id + d.st, ti: d.st === 'anile' ? L2('Dépôt annulé', 'Depo anile') : L2('Le trésorier a déposé l’argent', 'Trezorye a depoze kòb la'),
    tx: money(d.a) + ', ' + dayMonth(d.ds) + (d.st === 'anile' ? '.' : d.a < d.du ? L2('. Il manque ', '. Li manke ') + money(d.du - d.a) + '.' : L2('. Touchez pour voir la fiche.', '. Peze pou wè fich la.')), open: () => { go('kach'); ACTIONS.depOpen(d.id); },
  }));
  // Réunion du comité : pas d'annonce publique, seuls ses membres sont prévenus de l'ordre du jour
  const mb = currentMember(); if (mb && mb.is_comite) (DB.reunions || []).forEach((r) => { if (r.type === 'comite' && r.odj && r.par !== me && parseD(r.date) >= today()) own('odj' + toISO(r.date) + agendaKey(r.odj), L2('Ordre du jour du comité', 'Lòd di jou komite a'), upFirst(longDate(parseD(r.date))) + '. ' + L2('Touchez pour le lire.', 'Peze pou li l.'), () => ACTIONS.odjOpen(DB.reunions.indexOf(r))); });
  const old = Date.now() - 30 * 864e5;
  (DB.fiches || []).filter((f) => f.code === me && f.st !== 'tann' && Date.parse(f.dat || f.date) > old).reverse().forEach((f) => own(f.id + f.st, f.st === 'ok' ? L2('Votre fiche est acceptée', 'Fich ou a aksepte') : L2('Votre fiche est refusée', 'Fich ou a refize'), money(f.a) + (f.st === 'ok' ? '.' : ' : ' + slipReason(f) + '.'), () => { go('voyefich'); ACTIONS.slipOpen(f.id); }));
  if (page !== 'mesannonces') (DB.annonces || []).filter((a) => !(a.seen || []).includes(me)).sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(noticeView).forEach((a) => { const tx = String(a.texte || ''); out.push({ k: a.id, ti: a.titre, tx: tx.length > 110 ? tx.slice(0, 107).replace(/\s\S*$/, '') + '…' : tx, open: () => go('mesannonces') }); });
  const ok = upToDateNotice(mb); if (ok) own(ok.k, ok.ti, ok.tx, () => go('mescotisations'));
  return out.filter((y) => !HIDDEN.has(y.k));
}
function showNotice() {
  const o = document.getElementById('pnt'); if (o) o.remove(); let list = []; try { list = pendingNotices(); } catch (e) { console.error('[UNIE-MUSO] notification', e); }
  list = updateNotice().concat(list, backupNotice()); const a = list[0]; if (!a) return; const more = list.length - 1;
  const d = document.createElement('div'); d.id = 'pnt'; d.setAttribute('role', 'status');
  d.innerHTML = logoImg('') + '<button type="button" class="pnb"><small>' + esc(musoName()) + (more ? ' · ' + L2('encore ' + more, 'gen ' + more + ' lòt') : '') + '</small><b data-raw>' + esc(a.ti) + '</b><span data-raw>' + esc(a.tx) + '</span></button><button type="button" class="pnx" aria-label="' + L2('Fermer', 'Fèmen') + '">×</button>';
  // En haut de la page : l'annonce prend sa place et pousse le reste. Elle ne flotte que si la page est déjà descendue.
  const c = document.getElementById('content'); if (c && window.scrollY < 80) { d.className = 'in'; c.prepend(d); } else document.body.append(d);
  chimeFor(list);
  d.onclick = (e) => { const b = e.target.closest('.pnb'); if (!b && !e.target.closest('.pnx')) return; HIDDEN.add(a.k); d.remove(); if (b) a.open(); else { if (a.later) a.later(); showNotice(); } };
}
/* Chaque fois que l'application revient à l'écran, ce qui n'est pas lu revient aussi */
let HID_AT = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) { HID_AT = Date.now(); return; } if (Date.now() - HID_AT > 60000) HIDDEN.clear(); if (SESSION) showNotice(); });
