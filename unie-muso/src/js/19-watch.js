/* =========================================================================
   Nouvelles quand l'application est fermée (Android) : la page dit à WatchJob.java quoi lire sur le serveur,
   ce que cette personne connaît déjà, et les phrases à afficher dans sa langue. Android vérifie toutes les
   15 minutes environ, pas la nuit. Rien ne passe par un autre service, et personne ne paie rien.
   ========================================================================= */
const WATCH = { t: 0, on: false };
function canWatch() { return !!(window.UnieNative && UnieNative.watchSet); }
/* Même valeur en texte que Watch.java pour un champ « a.b » */
function watchValue(o, path) {
  const v = path.split('.').reduce((x, k) => (x === null || x === undefined ? undefined : x[k]), o);
  return Array.isArray(v) ? String(v.length) : v === null || v === undefined || typeof v === 'object' ? '' : String(v);
}
function watchKey(col, arr, it, sig) { return [col + '/' + recKey(arr, it)].concat((sig || []).map((p) => watchValue(it, p))).join('|'); }
function watchConfig(token) {
  const me = mySelfCode() || ''; const role = ONLINE.me.role; const q = []; const d = []; const vu = [];
  const seen = (col, arr, sig) => (DB[arr] || []).forEach((x) => vu.push(watchKey(col, arr, x, sig)));
  const query = (col, arr, f, op, v, sig, sote, r, opsyon) => { q.push({ c: col, f, op, v, siy: sig, sote, r, opsyon, max: 20 }); seen(col, arr, sig); };
  const meet = '{reu.d|d}, {reu.h|h}. {reu.l}';
  // Annonces des deux derniers jours : prêt approuvé, réunion, message du comité
  query('annonces', 'annonces', 'date', 'GREATER_THAN', '@2j', [], me ? { by_code: me, 'pre.code': '!' } : undefined, [
    { si: { 'pre.code': me || '-' }, ti: L2('Votre demande de prêt est approuvée', 'Demann prè ou a apwouve'), tx: '{pre.m|m}. ' + L2('Parlez au trésorier pour la suite.', 'Pale ak trezorye a pou rès la.') },
    { si: { 'pre.code': '*', 'pre.d': '*' }, ti: L2('Prêt approuvé pour {pre.nom}', 'Prè apwouve pou {pre.nom}'), tx: L2('{pre.m|m} sur {pre.d} mois.', '{pre.m|m} sou {pre.d} mwa.') },
    { si: { 'pre.code': '*' }, ti: L2('Prêt approuvé pour {pre.nom}', 'Prè apwouve pou {pre.nom}'), tx: '{pre.m|m}.' },
    { si: { 'reu.s': 'odj' }, ti: L2('Ordre du jour de la réunion', 'Lòd di jou reyinyon an'), tx: meet }, { si: { 'reu.s': 'anile' }, ti: L2('Réunion annulée', 'Reyinyon anile'), tx: meet }, { si: { 'reu.s': 'chanje' }, ti: L2('Réunion modifiée', 'Reyinyon an chanje'), tx: meet },
    { si: { 'reu.d': '*' }, ti: L2('Nouvelle réunion', 'Nouvo reyinyon'), tx: meet }, { ti: '{titre}', tx: '{texte}' },
  ]);
  if (role !== 'membre') {
    query('depots', 'depots', 'date', 'GREATER_THAN', '@2j', ['st'], me ? { by: me } : undefined, [{ si: { st: 'anile' }, ti: L2('Dépôt annulé', 'Depo anile'), tx: '{a|m}' }, { ti: L2('Le trésorier a déposé l’argent', 'Trezorye a depoze kòb la'), tx: '{a|m}. ' + L2('Ouvrez l’application pour voir la fiche.', 'Louvri aplikasyon an pou wè fich la.') }], true);
    if (canSee('messages')) query('messages', 'messages', 'date', 'GREATER_THAN', '@2j', [], me ? { from_code: me } : undefined, [{ ti: L2('Message de {from_name}', 'Mesaj {from_name} voye'), tx: '{sujet}' }], true);
    if (canSee('demandes')) query('demandes', 'demandes_pret', 'statut', 'EQUAL', 'En attente', [], me ? { code_membre: me } : undefined, [{ ti: L2('Nouvelle demande de prêt', 'Nouvo demann prè'), tx: '{nom_membre}, {montant_demande|m}' }], true);
  }
  if (role === 'admin' || role === 'editeur') query('fiches', 'fiches', 'st', 'EQUAL', 'tann', ['st'], me ? { code: me } : undefined, [{ ti: L2('Nouvelle fiche à vérifier', 'Nouvo fich pou verifye'), tx: '{code}, {a|m}' }], true);
  // Mes fiches, demandes et messages encore sans réponse : lus un par un, donc presque rien à lire
  const old = Date.now() - 45 * 864e5; const doc = (col, arr, it, sig, r) => { const k = watchKey(col, arr, it, sig); if (d.length < 12) { d.push({ p: col + '/' + recKey(arr, it), siy: sig, r }); vu.push(k); } };
  if (me) {
    (DB.fiches || []).filter((x) => x.code === me && x.st === 'tann').forEach((x) => doc('fiches', 'fiches', x, ['st'], [{ si: { st: 'ok' }, ti: L2('Votre fiche est acceptée', 'Fich ou a aksepte'), tx: '{a|m}' }, { si: { st: 'non' }, ti: L2('Votre fiche est refusée', 'Fich ou a refize'), tx: L2('Ouvrez l’application pour voir pourquoi.', 'Louvri aplikasyon an pou wè poukisa.') }, {}]));
    (DB.demandes_pret || []).filter((x) => x.code_membre === me && x.statut === 'En attente').forEach((x) => doc('demandes', 'demandes_pret', x, ['statut'], [{ si: { statut: 'Refusée' }, ti: L2('Réponse à votre demande de prêt', 'Repons sou demann prè ou a'), tx: L2('Ouvrez l’application pour la lire.', 'Louvri aplikasyon an pou w li l.') }, {}]));
    (DB.messages || []).filter((x) => x.from_code === me && Date.parse(x.date) > old).slice(-4).forEach((x) => doc('messages', 'messages', x, ['replies'], [{ si: { replies: '*' }, ti: L2('Le comité a répondu à votre message', 'Komite a reponn mesaj ou a'), tx: '{sujet}' }, {}]));
  }
  return { ki: fingerWho(), non: musoName(), rt: token, kle: FB_CONF.apiKey, pwoje: ONLINE.app.options.projectId, nwit: [22, 6], mwa: L2(MOIS, MWA), le: [...Array(24)].map((_, h) => hourText(h, 0)), q, d, vu };
}
/* Seulement application à l'écran et à jour : ce qui arrive écran éteint doit encore être annoncé par Android */
function watchSync() {
  if (!canWatch() || !ONLINE.who || !ONLINE.me || !SESSION || ONLINE.status !== 'ok' || INBOX.length) return; const u = ONLINE.auth.currentUser; if (!u || !u.refreshToken) return;
  try { WATCH.on = UnieNative.watchSet(JSON.stringify(watchConfig(u.refreshToken))); } catch (e) { console.warn('[UNIE-MUSO] nouvelles', e && e.message); }
}
function watchSoon() { if (!canWatch() || document.hidden) return; clearTimeout(WATCH.t); WATCH.t = setTimeout(() => { if (!document.hidden) watchSync(); }, 2500); }
function watchStop() { clearTimeout(WATCH.t); if (canWatch()) try { UnieNative.watchClear(); } catch (_e) { /* */ } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(WATCH.t); } else watchSoon(); });

/* ---------- Réglage (profil et paramètres) ---------- */
function watchInfo() { try { return JSON.parse(UnieNative.watchState()); } catch (_e) { return {}; } }
function watchRow() {
  if (!canWatch() || !SESSION) return ''; const s = watchInfo();
  return '<div class="lis anr"><button data-act="watchOpen">' + ic('bell') + L2('Notifications', 'Notifikasyon') + '<em>' + (!s.pemisyon ? L2('Bloquées', 'Bloke') : s.aktif ? L2('Activées', 'Aktive') : L2('En attente d’Internet', 'Ap tann Entènèt')) + '</em>' + ic('ch') + '</button></div>';
}
ACTIONS.watchOpen = () => {
  const s = watchInfo(); const li = (x) => '<li>' + x + '</li>';
  openModal({
    title: L2('Notifications', 'Notifikasyon'), noCancel: true, noFocus: true,
    body: '<div class="ans">' + (s.pemisyon ? '<p class="asm wi">' + ic('check') + '<span>' + (s.dat ? L2('Dernière vérification : ', 'Dènye fwa li tcheke: ') + esc(fmtDT(new Date(s.dat).toISOString())) : L2('Le téléphone vérifie tout seul quand l’application est fermée.', 'Telefòn nan tcheke poukont li lè aplikasyon an fèmen.')) + '</span></p>'
      : '<p class="asm no">' + ic('warn') + '<span>' + L2('Le téléphone bloque les notifications de l’application.', 'Telefòn nan bloke notifikasyon aplikasyon an.') + '</span></p><button type="button" class="btn btn-accent gwo" data-act="watchPhone" data-id="notif">' + L2('Autoriser les notifications', 'Otorize notifikasyon yo') + '</button>') +
      '<ul>' + li(L2('Annonces, réunions, prêts approuvés et réponses à vos fiches.', 'Anons, reyinyon, prè ki apwouve ak repons sou fich ou.')) + li(L2('Elles arrivent 15 minutes après, ou plus tard, avec Internet. Rien entre 22 h et 6 h.', 'Yo rive apre 15 minit konsa, oswa pita, ak Entènèt. Anyen ant 10è diswa ak 6è nan maten.')) + '</ul>' +
      (s.pemisyon && !s.batri ? '<p class="nt">' + L2('Si elles n’arrivent pas : ouvrez la liste, cherchez « ', 'Si yo pa rive: louvri lis la, chèche « ') + 'UNIE-MUSO' + L2(' », puis choisissez « Ne pas optimiser ».', ' », epi chwazi « Pa optimize ».') + '</p><button type="button" class="btn gwo" data-act="watchPhone" data-id="batri">' + L2('Réglage de la batterie', 'Reglaj batri a') + '</button>' : '') + '</div>',
  });
};
ACTIONS.watchPhone = (id) => { closeModal(); if (!UnieNative.openSettings(id)) toast(L2('Ouvrez les paramètres du téléphone, puis Applications.', 'Louvri paramèt telefòn nan, epi Aplikasyon.'), 'warn'); };
