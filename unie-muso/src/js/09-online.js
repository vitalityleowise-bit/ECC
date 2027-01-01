/* =========================================================================
   Version en ligne (Firebase) : synchronisation automatique dès qu'Internet est là.
   - L'application reste 100 % utilisable hors ligne (copie locale) ;
   - chaque fiche (cotisation, paiement, pointage, message…) est envoyée séparément :
     plusieurs personnes peuvent écrire en même temps sans rien perdre (voir 08a-rows.js) ;
   - chacun ne reçoit que ce qu'il a le droit de voir : un simple membre, ses propres fiches et le résumé ;
   - « En ligne » s'affiche seulement quand le serveur a confirmé tous les changements.
   ========================================================================= */
const FB_CONF = typeof PRIVATE_FIREBASE !== 'undefined' && PRIVATE_FIREBASE ? PRIVATE_FIREBASE : null;
const ONLINE = { app: null, auth: null, fs: null, status: 'off', detail: '', unsub: [], lastSync: null, pushing: false, retry: null, who: '', me: null, ready: {} };
const SYNC_KEY = 'uniemuso-sync-v1'; // état des versions 3.x (lu une seule fois, au passage à la version 4)
const SERVER_FORMAT = 4;
const SHARED_ARRAYS = ['members', 'cotisations', 'amendes_paid', 'depenses', 'prets', 'absences', 'transferts', 'reunions', 'dons', 'inscriptions'];
const SHARED_CFG = ['cfg_rules', 'cfg_grille', 'cfg_settings', 'cfg_docs'];
const COLLAB = {
  messages: { col: 'messages', own: 'from_code' },
  suggestions: { col: 'suggestions', own: 'from_code' },
  annonces: { col: 'annonces', own: null },
  demandes_pret: { col: 'demandes', own: 'code_membre' },
  // Fiches de dépôt : chacun voit les siennes, les personnes autorisées voient tout. Dépôts : comité seulement.
  fiches: { col: 'fiches', own: 'code', all: 'editeur', img: true },
  depots: { col: 'depots', own: null, all: 'comite', img: true },
};
/* Lecture d'une collection : 'all', 'mine' ou '' (rien) */
function collabRead(arr, me) {
  const c = COLLAB[arr]; const r = me.role; if (!c.all) return r === 'membre' && c.own ? 'mine' : 'all';
  const ok = c.all === 'editeur' ? r === 'admin' || r === 'editeur' : r !== 'membre'; return ok ? 'all' : c.own ? 'mine' : '';
}

/* ---------- Utilitaires ---------- */
function fbEmail(id) { return String(id).toLowerCase().replace(/[^a-z0-9]/g, '') + '@uniemuso.app'; }
/* Membres : un compte en ligne PAR mot de passe (m005-<empreinte>@uniemuso.app).
   Firebase n'accepte de changer un mot de passe qu'avec l'ANCIEN : ici on n'en a jamais besoin.
   Nouveau mot de passe = nouveau compte ; l'ancien perd son rôle, donc tout accès aux données. */
async function pwdTag(code, pwd) {
  const txt = 'UNIE-MUSO|' + String(code).toUpperCase() + '|' + pwd;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
    return Array.from(new Uint8Array(buf)).slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (_e) { return hashStr(txt).replace(/[^a-z0-9]/g, ''); }
}
async function memberEmail(code, pwd) { return String(code).toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + (await pwdTag(code, pwd)) + '@uniemuso.app'; }
function isUserId(id) { return Object.keys(USERS).some((k) => k.toLowerCase() === String(id).toLowerCase()); }
async function loginEmail(id, pwd) { return isUserId(id) ? fbEmail(id) : memberEmail(id, pwd); }
function fbPwd(p) { return 'UM#' + String(p) + '#2026'; }
function hashStr(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + '.' + s.length; }
function plain(o) { return JSON.parse(JSON.stringify(o === undefined ? null : o)); }
function onlineAvailable() { return !!(FB_CONF && !window.UNIE_NO_ONLINE && window.firebase && typeof firebase.initializeApp === 'function'); }
function isOnlineComite() { const r = currentRole(); return r === 'admin' || r === 'editeur' || r === 'comite'; }
function setOnlineStatus(st, detail) {
  ONLINE.status = st; ONLINE.detail = detail || '';
  const el = document.getElementById('net-status'); if (el) el.outerHTML = netStatusHTML();
}
function serverNow() { return firebase.firestore.FieldValue.serverTimestamp(); }
/* Sans Internet réel, un envoi Firebase n'aboutit ni n'échoue : après ce délai, on le dit et on réessaie.
   Renvoyer la même fiche est sans danger (elle garde son numéro). */
function withTimeout(p, ms) {
  let h; const stop = new Promise((_ok, ko) => { h = setTimeout(() => { const e = new Error('Pas de réponse du serveur'); e.code = 'unavailable'; ko(e); }, ms || 25000); });
  return Promise.race([p, stop]).finally(() => clearTimeout(h));
}
/* État affiché = la vérité : « En ligne » seulement si plus rien n'attend sur cet appareil */
function settleStatus() {
  if (!ONLINE.who || !ONLINE.me) return;
  const n = ONLINE.pend = pendingCount(true);
  if (!navigator.onLine) { setOnlineStatus('off', offText()); return; }
  if (ONLINE.failed) return;
  const x = refusedCount();
  if (x) { setOnlineStatus('err', x + ' changement(s) fait(s) sur cet appareil ne sont pas autorisés pour votre compte : ils n’ont PAS été envoyés. Demandez au trésorier de les saisir.'); return; }
  if (n) { setOnlineStatus('sync', n + ' changement(s) pas encore reçu(s) par le serveur. Gardez l’application ouverte.'); return; }
  setOnlineStatus('ok', 'En ligne : tout est enregistré sur le serveur.'); watchSoon();
}
function offText() {
  const n = ONLINE.pend = asMe(() => pendingCount(true), 0);
  return n ? 'Hors ligne : ' + n + ' changement(s) gardé(s) sur cet appareil, envoyés au retour d’Internet.' : 'Hors ligne : vos changements sont gardés et seront envoyés au retour d’Internet.';
}
function netStatusHTML() {
  if (!onlineAvailable()) return '<span id="net-status"></span>';
  const S = { off: ['○', 'Hors ligne', 'b-grey'], connecting: ['⟳', 'Connexion…', 'b-orange'], sync: ['⟳', 'Envoi…', 'b-orange'], ok: ['●', 'En ligne', 'b-green'], err: ['!', 'Problème en ligne', 'b-red'] }[ONLINE.status] || ['○', 'Hors ligne', 'b-grey'];
  const n = ONLINE.status === 'ok' ? 0 : ONLINE.pend || 0;
  return '<button id="net-status" class="badge ' + S[2] + ' net-status' + (ONLINE.status === 'ok' ? ' ok' : '') + '" aria-label="' + esc(S[1]) + '" data-act="netInfo" title="' + esc(ONLINE.detail || S[1]) + '">' + S[0] + '<span class="nst"> ' + S[1] + '</span>' + (n ? ' · ' + n + ' à envoyer' : '') + '</button>';
}
/* Mot de passe refusé en ligne (changé par le trésorier) : on demande le nouveau, une seule fois */
function maybeAskPwd() {
  clearTimeout(ONLINE.askTimer);
  if (!ONLINE.badPwd || !SESSION) return;
  if (document.getElementById('modal') || document.querySelector('.welcome')) { ONLINE.askTimer = setTimeout(maybeAskPwd, 2500); return; }
  askNewPassword();
}
function askNewPassword() {
  if (!SESSION) return;
  const id = SESSION.type === 'member' ? SESSION.code : SESSION.id;
  let tries = 0;
  openModal({
    title: 'Mot de passe', submit: 'Valider',
    body: '<p style="margin:0 0 12px">' + (SESSION.type === 'user' ? 'Entrez le mot de passe du compte trésorier en ligne : le même que sur l’autre appareil (PC ou téléphone) où il marche. Il deviendra aussi celui de cet appareil.' : 'Entrez le mot de passe que le trésorier vous a donné pour continuer en ligne. Vos données restent sur ce téléphone.') + '</p>' +
      field('Mot de passe', '<div style="display:flex;gap:6px"><input name="np" id="np" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" required style="flex:1;min-width:0">' +
        '<button type="button" class="btn" onclick="var i=document.getElementById(\'np\');i.type=i.type===\'password\'?\'text\':\'password\';this.textContent=i.type===\'password\'?\'Voir\':\'Cacher\'">Voir</button></div>') +
      '<div id="np-msg" class="muted" style="font-size:12.5px;margin-top:6px"></div>',
    onSubmit: (v) => {
      const pwd = (v.np || '').trim(); const msg = document.getElementById('np-msg');
      if (!pwd) { msg.textContent = 'Entrez le mot de passe.'; return false; }
      msg.textContent = 'Vérification…'; initOnline();
      loginEmail(id, pwd).then((em) => ONLINE.auth.signInWithEmailAndPassword(em, fbPwd(pwd))).then(() => {
        if (SESSION.type === 'member') { const m = getMember(SESSION.code); if (m) { m.portal_password = pwd; store.set(KEYS.db, DB); } }
        else if (USERS[SESSION.id]) { USERS[SESSION.id].pwd = pwd; saveUsers(); }
        ONLINE.badPwd = false; closeModal(); toast('Mot de passe mis à jour. Connexion en ligne…', 'ok'); goOnline(true);
      }).catch((e) => {
        const c = (e && e.code) || '';
        if (/too-many-requests/.test(c)) { ONLINE.blockedUntil = Date.now() + 30 * 60000; closeModal(); setOnlineStatus('err', errText(e)); return; }
        if (/network|unavailable/.test(c)) { msg.textContent = 'Pas d’Internet pour le moment. Réessayez quand la connexion revient.'; return; }
        tries++;
        if (tries >= 3) { closeModal(); toast('Mot de passe toujours refusé. Demandez le bon mot de passe au trésorier, puis touchez « ! Problème en ligne » en haut de l’écran.', 'err'); return; }
        msg.textContent = 'Mot de passe incorrect (' + tries + ' / 3). Vérifiez avec le trésorier.';
      });
      return false;
    },
  });
}
ACTIONS.netInfo = () => {
  if (ONLINE.badPwd && SESSION) { askNewPassword(); return; }
  pushNow();
  const last = ONLINE.lastSync ? ' Dernière synchronisation : ' + fmtDT(new Date(ONLINE.lastSync).toISOString()) + '.' : '';
  toast((ONLINE.detail || { off: 'Hors ligne : vos changements sont gardés et seront envoyés au retour d’Internet.', ok: 'En ligne : tout est enregistré sur le serveur.' }[ONLINE.status] || '') + last, ONLINE.status === 'err' ? 'err' : 'ok');
  if (isAdmin()) { STATE.ptab = 'enligne'; go('parametres'); }
};

/* ---------- Connexion ---------- */
function initOnline() {
  if (!onlineAvailable() || ONLINE.app) return !!ONLINE.app;
  const conf = Object.assign({}, FB_CONF, window.UNIE_EMULATOR ? { projectId: window.UNIE_EMULATOR.projectId || FB_CONF.projectId } : {});
  ONLINE.app = firebase.initializeApp(conf);
  ONLINE.auth = firebase.auth();
  ONLINE.fs = firebase.firestore();
  if (window.UNIE_EMULATOR) {
    ONLINE.auth.useEmulator(window.UNIE_EMULATOR.auth);
    ONLINE.fs.useEmulator(window.UNIE_EMULATOR.host, window.UNIE_EMULATOR.port);
  }
  // Pas de session Firebase persistante : l'application se reconnecte avec le compte déjà ouvert
  ONLINE.auth.setPersistence(firebase.auth.Auth.Persistence.NONE).catch(() => {});
  return true;
}
async function sessionCredentials() {
  if (!SESSION) return null;
  if (SESSION.type === 'user') { const u = USERS[SESSION.id]; return u ? { email: fbEmail(SESSION.id), pwd: u.pwd } : null; }
  const m = getMember(SESSION.code); return m && m.portal_password ? { email: await memberEmail(m.code, m.portal_password), pwd: m.portal_password } : null;
}
function errText(e) {
  const c = (e && e.code) || '';
  if (/permission-denied/.test(c)) return 'Accès refusé par le serveur (règles de sécurité non installées, ou compte en ligne pas encore créé par le trésorier).';
  if (/invalid-credential|wrong-password|invalid-login|user-not-found/.test(c)) {
    if (SESSION && SESSION.type === 'member') return 'Mot de passe refusé en ligne : touchez « ! Problème en ligne » en haut de l’écran et entrez le mot de passe donné par le trésorier.';
    return 'Le mot de passe du trésorier sur cet appareil n’est pas celui du compte trésorier en ligne (créé sur l’autre appareil). Touchez « ! Problème en ligne » et entrez le mot de passe du trésorier de l’autre appareil.';
  }
  if (/too-many-requests/.test(c)) return 'Firebase bloque cet appareil pour un moment : trop d’essais avec un mauvais mot de passe. N’essayez plus pendant 30 minutes ; l’application réessaiera seule. Ensuite, touchez « ! Problème en ligne » et entrez le NOUVEAU mot de passe.';
  if (/network|unavailable|deadline/.test(c)) return 'Connexion Internet instable : nouvel essai automatique dans 20 secondes (' + c + ').';
  return ((e && e.message) || String(e)) + (c ? ' (' + c + ')' : '');
}
/* Membre connecté mais sans accès (son mot de passe a été changé ou effacé par le trésorier) :
   on lui demande le mot de passe actuel, comme pour un mot de passe refusé */
function accessRemoved() {
  stopListeners(); ONLINE.who = ''; ONLINE.me = null;
  if (ONLINE.auth) ONLINE.auth.signOut().catch(() => {});
  ONLINE.badPwd = true; watchStop();
  setOnlineStatus('err', 'Votre mot de passe a été changé par le trésorier : touchez « ! Problème en ligne » et entrez le nouveau.');
  maybeAskPwd();
}
/* Qui est connecté, d'après le SERVEUR (rôle écrit par le trésorier) */
async function loadMe(user) {
  if (user.email === fbEmail('admin')) { const u = USERS.admin || {}; return { role: 'admin', code: u.member_code || 'admin', uid: user.uid, plan: true }; }
  const d = await withTimeout(ONLINE.fs.collection('roles').doc(user.uid).get({ source: 'server' }));
  if (!d.exists) return null;
  const r = d.data(); return { role: r.role === 'editeur' || r.role === 'comite' ? r.role : 'membre', code: r.code, uid: user.uid, plan: !!r.plan };
}
function stop4(msg) { const e = new Error(msg); e.code = 'uniemuso/wait'; return e; }
/* Le serveur est-il au format de cette version ? Seul le trésorier fait le passage, une seule fois. */
async function checkServer() {
  let d;
  try { d = await withTimeout(ONLINE.fs.collection('meta').doc('schema').get({ source: 'server' })); } catch (e) {
    if (/permission-denied/.test(e.code || '')) throw stop4(ONLINE.me.role === 'admin' ? 'Les nouvelles règles de sécurité ne sont pas encore installées dans Firebase (Firestore > Règles). Vos données restent sur cet appareil.' : 'Le trésorier n’a pas encore terminé la mise à jour en ligne. Vos données restent sur cet appareil.');
    throw e;
  }
  const v = d.exists ? d.data().v : 0;
  if (v > SERVER_FORMAT) throw stop4('Une version plus récente de l’application est obligatoire. Demandez-la au trésorier.');
  if (v === SERVER_FORMAT) return;
  if (ONLINE.me.role !== 'admin') throw stop4('Le trésorier doit ouvrir la nouvelle version une fois avec Internet. Vos données restent sur cet appareil.');
  await migrateServer();
}
async function goOnline(manual) {
  clearTimeout(ONLINE.retry);
  if (manual !== true && ONLINE.blockedUntil && Date.now() < ONLINE.blockedUntil) return;
  if (manual !== true && ONLINE.badPwd) return; // mot de passe refusé : on attend une nouvelle connexion de la personne
  if (!SESSION || !onlineAvailable()) { setOnlineStatus('off'); return; }
  if (!navigator.onLine) { setOnlineStatus('off', offText()); return; }
  initOnline();
  const cred = await sessionCredentials();
  if (!cred) { setOnlineStatus('err', 'Pas de mot de passe pour ce compte.'); return; }
  // Sécurité : jamais en ligne avec le mot de passe admin par défaut
  if (SESSION.type === 'user' && SESSION.id === 'admin' && USERS.admin.pwd === 'admin') {
    setOnlineStatus('err', 'Changez d’abord le mot de passe d’origine du trésorier (Paramètres > Comptes de gestion) : il est trop facile à deviner pour aller en ligne.'); return;
  }
  if (ONLINE.starting) return; // une connexion est déjà en cours
  ONLINE.starting = true; ONLINE.failed = false;
  if (!ONLINE.who) setOnlineStatus('connecting');
  try {
    const cur = ONLINE.auth.currentUser;
    if (!cur || cur.email !== cred.email) {
      ONLINE.who = ''; ONLINE.me = null; stopListeners();
      try { await ONLINE.auth.signInWithEmailAndPassword(cred.email, fbPwd(cred.pwd)); } catch (e) {
        // Première connexion du trésorier : son compte en ligne est créé automatiquement
        if (SESSION && SESSION.type === 'user' && SESSION.id === 'admin' && /user-not-found|invalid-credential|invalid-login/.test(e.code || '')) {
          try { await ONLINE.auth.createUserWithEmailAndPassword(cred.email, fbPwd(cred.pwd)); } catch (e2) {
            // Le compte trésorier existe déjà (créé sur un autre appareil) : le mot de passe de CET appareil est différent
            if (/email-already-in-use/.test(e2.code || '')) { const e3 = new Error('admin password differs'); e3.code = 'auth/invalid-credential'; throw e3; }
            throw e2;
          }
        } else throw e;
      }
    }
    if (!SESSION) { goOffline(); return; }
    if (ONLINE.who !== cred.email) {
      stopListeners(); ONLINE.me = await loadMe(ONLINE.auth.currentUser);
      if (!ONLINE.me) { accessRemoved(); return; }
      await checkServer();
      await openScope();
      ONLINE.who = cred.email; startListeners();
    }
    await pushAll();
    ONLINE.lastSync = Date.now();
    settleStatus();
    touchSeen(true);
    processPendingPwds(false); autoRoles();
  } catch (e) { onlineFailed(e); } finally { ONLINE.starting = false; }
}
/* Échec : le message dit la vérité et l'application réessaie seule quand c'est un problème de réseau */
function onlineFailed(e) {
  const c = (e && e.code) || ''; ONLINE.failed = true;
  if (ONLINE.me) { try { ONLINE.pend = pendingCount(true); } catch (_e) { /* */ } }
  if (!navigator.onLine) { ONLINE.failed = false; setOnlineStatus('off', offText()); return; }
  setOnlineStatus('err', c === 'uniemuso/wait' ? e.message : errText(e) + (ONLINE.pend ? ' ' + ONLINE.pend + ' changement(s) restent à envoyer.' : ''));
  clearTimeout(ONLINE.retry);
  // Nouvel essai automatique SEULEMENT pour un problème de réseau. Un mauvais mot de passe essayé
  // encore et encore fait bloquer l'appareil (et toute la connexion partagée) par Firebase.
  if (/too-many-requests/.test(c)) { ONLINE.blockedUntil = Date.now() + 30 * 60000; ONLINE.retry = setTimeout(goOnline, 30 * 60000); }
  else if (/invalid-credential|wrong-password|invalid-login|user-not-found|user-disabled/.test(c)) { ONLINE.badPwd = true; maybeAskPwd(); }
  else if (/permission-denied/.test(c)) recheckAccess();
  else ONLINE.retry = setTimeout(goOnline, c === 'uniemuso/wait' ? 60000 : 20000);
}
/* Accès refusé en cours de route : mot de passe changé, ou rôle modifié par le trésorier ? */
function recheckAccess() {
  if (!ONLINE.auth || !ONLINE.auth.currentUser || !SESSION) return;
  clearTimeout(ONLINE.recheck);
  ONLINE.recheck = setTimeout(() => {
    if (!ONLINE.auth.currentUser) return;
    loadMe(ONLINE.auth.currentUser).then((m) => {
      if (!m) { accessRemoved(); return; }
      ONLINE.who = ''; ONLINE.denies = (ONLINE.denies || 0) + 1; ONLINE.retry = setTimeout(goOnline, Math.min(600000, 8000 * Math.pow(2, ONLINE.denies - 1)));
    }).catch(() => { ONLINE.retry = setTimeout(goOnline, 20000); });
  }, 1500);
}
function goOffline() { stopListeners(); clearTimeout(ONLINE.retry); clearTimeout(ONLINE.pushTimer); ONLINE.who = ''; ONLINE.me = null; ONLINE.failed = false; ONLINE.pend = 0; if (ONLINE.auth) ONLINE.auth.signOut().catch(() => {}); setOnlineStatus('off'); }
window.addEventListener('online', () => { if (SESSION) goOnline(); });
// Retour dans l'application (téléphone sorti de veille, autre appli fermée) : nouvel essai immédiat
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { ONLINE.hiddenAt = Date.now(); return; }
  if (!SESSION) return;
  if (ONLINE.status === 'err') { goOnline(); return; }
  touchSeen(false);
  // Après un passage en arrière-plan (téléphone en veille, autre appli), Android ralentit la connexion :
  // on la rouvre tout de suite pour recevoir annonces et messages sans attendre
  if (ONLINE.who && ONLINE.fs && ONLINE.hiddenAt && Date.now() - ONLINE.hiddenAt > 20000) {
    ONLINE.hiddenAt = 0;
    ONLINE.fs.disableNetwork().then(() => ONLINE.fs.enableNetwork()).catch(() => {});
  }
});
window.addEventListener('offline', () => setOnlineStatus('off', offText()));

/* ---------- Mots de passe des membres entre les appareils du trésorier ----------
   Document secrets/pwds : lisible et modifiable UNIQUEMENT par le trésorier (règles Firestore). */
function pwdMap() { const o = {}; (DB.members || []).forEach((m) => { if (m.portal_password) o[m.code] = m.portal_password; }); return o; }
/* Première réception sur cet appareil : on FUSIONNE (le serveur gagne en cas de différence,
   les mots de passe connus seulement ici sont gardés et seront envoyés). Jamais de liste vide envoyée. */
function mergeSecretsFirst(map) {
  const st = syncState(); let changed = false;
  DB.members.forEach((m) => { if (map[m.code] !== undefined && m.portal_password !== map[m.code]) { m.portal_password = map[m.code]; changed = true; } });
  st.pwds = hashStr(JSON.stringify(map)); saveSyncState();
  if (changed) { store.set(KEYS.db, DB); afterRemoteChange(); }
  if (hashStr(JSON.stringify(pwdMap())) !== st.pwds) setTimeout(schedulePush, 500); // envoyer l'union
}
async function pushSecrets() {
  if (!isAdmin() || !ONLINE.me || ONLINE.me.role !== 'admin') return;
  const st = syncState(); const ref = ONLINE.fs.collection('secrets').doc('pwds');
  try {
    if (st.pwds == null) {
      const d = await ref.get({ source: 'server' });
      if (d.exists) { mergeSecretsFirst((d.data() || {}).map || {}); return; }
      if (!Object.keys(pwdMap()).length) return; // rien à partager : ne jamais créer une liste vide
    }
    const map = pwdMap(); const h = hashStr(JSON.stringify(map));
    if (h === st.pwds) return;
    // Garde-fou : une liste vide ne remplace jamais celle du serveur
    if (!Object.keys(map).length) { const d = await ref.get({ source: 'server' }); if (d.exists) { mergeSecretsFirst((d.data() || {}).map || {}); return; } }
    await ref.set({ map, updated_at: Date.now() }); st.pwds = h; saveSyncState();
  } catch (_e) { /* règles pas encore publiées, ou hors ligne : réessayé au prochain envoi */ }
}
function onRemoteSecrets(d) {
  if (!d.exists || !isAdmin()) return;
  const st = syncState(); const map = (d.data() || {}).map || {}; const h = hashStr(JSON.stringify(map));
  if (h === st.pwds) return;
  if (st.pwds == null) { mergeSecretsFirst(map); return; }
  // Changements faits ici et pas encore envoyés : ils gagnent (pushSecrets les enverra)
  if (hashStr(JSON.stringify(pwdMap())) !== st.pwds) return;
  let changed = false;
  DB.members.forEach((m) => { const p = map[m.code] || ''; if (m.portal_password !== p) { m.portal_password = p; changed = true; } });
  st.pwds = h; saveSyncState();
  if (changed) { store.set(KEYS.db, DB); afterRemoteChange(); }
}
/* ---------- Première réception et passage à la version 4 ---------- */
/* Attend la fermeture d'une fenêtre de saisie avant de remplacer des données */
function noModal() { return new Promise((ok) => { const f = () => (document.getElementById('modal') ? setTimeout(f, 400) : ok()); f(); }); }
/* Compte à utiliser hors ligne : le dernier rôle donné par le serveur sur cet appareil */
function asMe(fn, none) {
  if (ONLINE.me) return fn();
  const st = syncState(); if (!SESSION || !st.scope) return none;
  const code = mySelfCode(); const role = currentRole();
  if (st.me && (st.me.role === 'admin' ? SESSION.id === 'admin' : st.me.code === code)) ONLINE.me = st.me;
  else if (st.scope === 'full' && (role === 'admin' || role === 'editeur')) ONLINE.me = { role, code: code || SESSION.id, plan: true };
  else return none;
  try { return fn(); } finally { ONLINE.me = null; }
}
/* Lignes trouvées seulement sur cet appareil : les envoyer, ou non. Fenêtre fermée sans choisir = on les garde. */
const TABLE_LABELS = { members: 'Membre', cotisations: 'Cotisation', amendes_paid: 'Amende', inscriptions: 'Frais d’inscription', prets: 'Prêt', paiements: 'Remboursement', absences: 'Présence', reunions: 'Réunion', depenses: 'Dépense', transferts: 'Transfert', dons: 'Don' };
function askAlone(list) {
  if (hasNative()) try { UnieNative.saveFile('sauvegardes/avant-version-4.unimiso', JSON.stringify(UnieNative.splitCopy ? withoutPasswords(buildBackup('complet')) : buildBackup('complet'))); } catch (_e) { /* */ }
  const line = ({ t2, d }) => { const p = t2 === 'paiements' && DB.prets.find((x) => x._id === d.pret); const code = d.code || d.code_membre || (p && p.code_membre) || '';
    const v = num(d.montant) || num(d.capital) || num(d.verte) + num(d.rouge);
    return '<li>' + esc([TABLE_LABELS[t2] || t2, d.date, code && nameOf(code), d.desc || d.description || ''].filter(Boolean).join(' · ')) + (v ? ' · <b class="num">' + money(v) + '</b>' : '') + '</li>'; };
  return noModal().then(() => new Promise((done) => {
    let keep = true;
    const el = openModal({
      title: 'Lignes à vérifier', wide: true, submit: 'Les envoyer au serveur', noCancel: true, onSubmit: () => {},
      footLeft: '<button type="button" class="btn btn-danger" data-drop>Ne pas les garder</button>',
      body: '<p style="margin-top:0"><b>' + list.length + ' ligne(s)</b> existent sur cet appareil mais pas sur le serveur. Soit elles n’ont jamais été envoyées, soit une autre personne les a supprimées ou modifiées. Vérifiez avec le carnet :</p><ul style="max-height:40vh;overflow:auto;padding-left:18px">' + list.slice(0, 200).map(line).join('') + '</ul>',
    });
    el.querySelector('[data-drop]').onclick = () => { keep = false; el.remove(); };
    const f = () => (el.isConnected ? setTimeout(f, 200) : done(keep)); f();
  }));
}
function rowCol(t2) { return ONLINE.fs.collection('data').doc(t2).collection('rows'); }
function rowQuery(t2, since) {
  const mode = readMode(t2); const q = rowCol(t2);
  if (mode === 'mine') return q.where('code', '==', ONLINE.me.code);
  if (mode === 'pub') return q.where('pub', '==', true);
  return since ? q.where('at', '>', firebase.firestore.Timestamp.fromMillis(since)) : q;
}
function collabQuery(arr) {
  const conf = COLLAB[arr]; const q = ONLINE.fs.collection(conf.col);
  return collabRead(arr, ONLINE.me) === 'mine' ? q.where(conf.own, '==', ONLINE.me.code) : q;
}
function rowDoc(d) { const v = d.data(); return { id: d.id, d: v.d || {}, del: !!v.del, at: v.at && v.at.toMillis ? v.at.toMillis() : 0 }; }
function legacyValue(name) {
  const v = name === 'cfg_rules' ? RULES : name === 'cfg_grille' ? GRILLE : name === 'cfg_docs' ? DOCS
    : name === 'cfg_settings' ? (() => { const s = clone(SETTINGS); delete s.notif_asked; delete s.lang; return s; })() : DB[name] || [];
  return JSON.stringify(v, (k, x) => (k[0] === '_' || k === 'editor_codes' || (name === 'members' && k === 'portal_password') ? undefined : x));
}
/* Ancienne version : cette liste avait-elle des changements jamais envoyés ? */
function legacyDirty(name, lg) { return hashStr(legacyValue(name)) !== lg.arrays[name]; }
function sameAsSeed(name) { const f = (l) => stable((l || []).map((x) => { const o = {}; Object.keys(x).forEach((k) => { if (k[0] !== '_') o[k] = x[k]; }); return o; })); return f(DB[name]) === f(normalizeDB(clone(SEED_DATA))[name]); }
/* Ouvre les données de la personne connectée. Changement de personne ou de rôle : tout est repris du serveur,
   et ce que cette personne n'a pas le droit de voir est effacé de l'appareil. */
async function openScope() {
  const st = syncState(); const key = scopeKey(); const week = 7 * 86400000;
  if (st.scope === key) {
    if (Date.now() - (st.fullAt || 0) > week) { st.at = {}; st.fullAt = Date.now(); } // relecture complète une fois par semaine
    st.me = ONLINE.me; saveSyncState(); return;
  }
  if (st.scope && key !== 'full') {
    // Des saisies d'une autre personne attendent encore : on ne les efface jamais
    const me = ONLINE.me; let n = 0; const mineNow = st.me && st.me.code === me.code;
    ONLINE.me = st.scope === 'full' ? Object.assign({}, st.me, { role: 'editeur' }) : st.me;
    try { ROW_NAMES.forEach((t2) => { if (mayWrite(t2) && !ROW_TABLES[t2].auto) n += dirtyRows(t2).length + Object.keys(st.del[t2] || {}).length; }); if (!mineNow) Object.keys(COLLAB).forEach((a) => { n += collabDirty(a).length; }); } finally { ONLINE.me = me; }
    if (n) throw stop4('Cet appareil garde ' + n + ' changement(s) de ' + (st.me.role === 'admin' ? 'l’administrateur' : nameOf(st.me.code)) + ' pas encore envoyé(s). Cette personne doit d’abord se connecter ici avec Internet.');
  }
  await firstSync(key);
}
async function firstSync(key) {
  setOnlineStatus('sync', 'Réception des données…');
  const me = ONLINE.me; const tabs = ROW_NAMES.filter((t2) => readMode(t2)); const arrs = Object.keys(COLLAB).filter((a) => collabRead(a, ONLINE.me)); const src = { source: 'server' };
  const rows = await withTimeout(Promise.all(tabs.map((t2) => rowQuery(t2, 0).get(src))), 90000);
  const cols = await withTimeout(Promise.all(arrs.map((a) => collabQuery(a).get(src))), 60000);
  await noModal(); if (ONLINE.me !== me) throw stop4('Connexion interrompue.');
  const old = syncState(); const lg = legacyState(); const full = isFull(); const mineNow = !old.me || old.me.code === me.code;
  // Fiches de cet appareil que le serveur n'a jamais reçues : gardées, puis envoyées (personnes autorisées seulement)
  const unsent = {}; const union = {};
  tabs.forEach((t2) => {
    const name = t2 === 'paiements' ? 'prets' : t2;
    unsent[t2] = new Set(full && old.scope ? localRows(t2).filter((r) => !(old.base[t2] || {})[r.id]).map((r) => r.id) : []);
    union[t2] = full && !old.scope && old.force !== 'replace' && (old.force === 'union' || ROW_TABLES[t2].auto || t2 === 'notes'
      || (lg && lg.arrays && lg.arrays[name] !== undefined ? legacyDirty(name, lg) : !sameAsSeed(name)));
  });
  // Les versions 3.x notaient parfois « envoyé » pour des saisies que le serveur n'a jamais reçues : on ne s'y fie pas.
  // Les lignes présentes seulement ici sont montrées à la personne, qui décide.
  if (full && SESSION && lg && !old.scope && old.force !== 'replace' && old.force !== 'union') {
    const alone = [];
    tabs.forEach((t2, i) => {
      if (!ROW_TABLES[t2].arr && t2 !== 'paiements' && t2 !== 'members') return;
      const ids = new Set(rows[i].docs.map((d) => d.id)); const l = sameAsSeed(t2 === 'paiements' ? 'prets' : t2) ? [] : localRows(t2).filter((r) => !ids.has(r.id));
      union[t2] = l.length > 0; l.forEach((r) => alone.push({ t2, d: r.d }));
    });
    if (alone.length && !(await askAlone(alone))) tabs.forEach((t2) => { if (ROW_TABLES[t2].arr || t2 === 'paiements' || t2 === 'members') union[t2] = false; });
    if (ONLINE.me !== me) throw stop4('Connexion interrompue.');
  }
  const keepCol = {};
  arrs.forEach((a) => {
    const known = old.scope ? old.col[COLLAB[a].col] || {} : ((lg && lg.recs) || {})[COLLAB[a].col] || {}; const own = COLLAB[a].own;
    keepCol[a] = old.force === 'replace' || !mineNow ? [] : (DB[a] || []).filter((it) => known[recKey(a, it)] === undefined && (me.role !== 'membre' ? full || a === 'annonces' || (own && it[own] === me.code) : own && it[own] === me.code));
  });
  const st = freshState(old.scope ? old : lg || old); if (me.role !== 'admin') { st.pendingPwd = {}; delete st.pwds; }
  st.scope = key; st.me = me; st.fullAt = Date.now(); ONLINE.state = st;
  tabs.forEach((t2, i) => {
    const docs = rows[i].docs.map(rowDoc); let extra = [];
    if (unsent[t2].size) extra = localRows(t2).filter((r) => unsent[t2].has(r.id) && !docs.some((x) => x.id === r.id));
    applyRows(t2, docs, { full: true, first: true, union: union[t2] });
    if (extra.length) setRows(t2, new Map(extra.map((r) => [r.id, r.d])), new Set(), { first: true });
    st.at[t2] = docs.reduce((m, x) => Math.max(m, x.at), 0);
  });
  ROW_NAMES.filter((t2) => !tabs.includes(t2)).forEach((t2) => { if (ROW_TABLES[t2].arr) DB[t2] = []; if (t2 === 'notes') { delete SETTINGS.report_notes; delete SETTINGS.resume_text; store.set(KEYS.settings, SETTINGS); } });
  if (!full || Object.keys(st.base.members || {}).length) DB.members = DB.members.filter((m) => m._ann || (full ? !isBlankMember(m) : st.base.members[m.code]));
  const mine = me.role === 'admin' ? null : me.code; if (mine) DB.members.forEach((m) => { if (m.code !== mine) m.portal_password = ''; });
  arrs.forEach((a, i) => {
    const conf = COLLAB[a]; const b = st.col[conf.col] = {}; const out = [];
    cols[i].docs.forEach((d) => { b[d.id] = d.data(); out.push(clone(d.data())); });
    keepCol[a].forEach((it) => { if (!b[recKey(a, it)]) out.push(it); });
    if (a === 'demandes_pret') fixDemandeIds(out); st.got[conf.col] = true; DB[a] = out;
  });
  Object.keys(COLLAB).filter((a) => !arrs.includes(a)).forEach((a) => { DB[a] = []; });
  linkLoans(); resetCalc();
  if (!store.set(KEYS.db, DB)) throw stop4('Mémoire de l’appareil pleine : libérez de la place puis réessayez.');
  store.rawSet(SAVED_AT_KEY, new Date().toISOString()); saveSyncState();
  try { localStorage.removeItem(SYNC_KEY); } catch (_e) { /* */ }
  if (!full) { purgeOldCopies(); clearFileCache(); }
  schedulePersist(); if (SESSION) afterRemoteChange();
}
/* Téléphone d'un simple membre : les anciennes copies du jour contenaient les données de tout le monde */
function purgeOldCopies() {
  if (!hasNative()) return;
  try {
    Object.keys(localStorage).filter((k) => /^uniemuso-daily-\d{4}-\d\d-\d\d$/.test(k)).forEach((k) => {
      if (k.slice(15) !== toISO(today())) UnieNative.saveFile('sauvegardes/uniemuso-backup-' + k.slice(15) + '.unimiso', '{"app":"UNIE-MUSO","note":"copie vidée"}');
      localStorage.removeItem(k);
    });
  } catch (_e) { /* */ }
}
/* Passage du serveur à l'enregistrement fiche par fiche (trésorier, une seule fois).
   L'ancienne copie (collection « db ») reste sur le serveur, lisible par le trésorier seulement.
   Interrompu au milieu, le passage recommence sans créer de double : le numéro d'une ancienne fiche vient de son contenu. */
async function migrateServer() {
  setOnlineStatus('sync', 'Passage à la nouvelle organisation des données… gardez l’application ouverte.');
  const snap = await withTimeout(ONLINE.fs.collection('db').get({ source: 'server' }), 90000);
  await noModal();
  if (hasNative()) try { UnieNative.saveFile('sauvegardes/avant-version-4.unimiso', JSON.stringify(UnieNative.splitCopy ? withoutPasswords(buildBackup('complet')) : buildBackup('complet'))); } catch (_e) { /* */ }
  const docs = {}; snap.forEach((d) => { docs[d.id] = d.data(); });
  const lg = legacyState() || { arrays: {}, changedAt: {} };
  const here = {}; ARR_TABLES.forEach((t2) => { here[t2] = SESSION && legacyState() && !sameAsSeed(t2) ? DB[t2] || [] : []; });
  SHARED_ARRAYS.concat(SHARED_CFG).forEach((name) => {
    const meta = docs[name]; if (!meta) return; let s = '';
    for (let i = 0; i < meta.parts; i++) { const p = docs[name + '__' + i]; if (!p) throw stop4('Données incomplètes sur le serveur (' + name + ') : réessayez avec une meilleure connexion.'); s += p.data; }
    if (hashStr(s) !== meta.hash) throw stop4('Données incomplètes sur le serveur (' + name + ') : réessayez dans un instant.');
    // Changement fait ici, jamais envoyé et plus récent : il est gardé
    if (lg.arrays[name] !== undefined && legacyDirty(name, lg) && ((lg.changedAt || {})[name] || 0) > (meta.updated_at || 0)) return;
    const v = JSON.parse(s);
    if (name === 'cfg_rules') RULES = migrateRules(v); else if (name === 'cfg_grille') GRILLE = migrateGrille(v); else if (name === 'cfg_docs') DOCS = v;
    else if (name === 'cfg_settings') SETTINGS = Object.assign(clone(DEFAULT_SETTINGS), v, { lang: SETTINGS.lang, notif_asked: SETTINGS.notif_asked });
    else if (name === 'members') { const pw = pwdMap(); DB.members = v.map((m) => Object.assign({}, m, { portal_password: pw[m.code] || m.portal_password || '' })); } else DB[name] = Array.isArray(v) ? v : [];
  });
  normalizeDB(DB);
  // Lignes de cet appareil que le serveur n'a pas (voir askAlone)
  const alone = [];
  ARR_TABLES.forEach((t2) => {
    const by = new Map((DB[t2] || []).map((r) => [r._id, r]));
    here[t2].forEach((r) => {
      const x = by.get(r._id); if (!x) { alone.push({ t2, d: r, add: () => DB[t2].push(r) }); return; }
      if (t2 === 'prets' && x !== r) (r.payments || []).forEach((y) => { if (!x.payments.some((z) => +z.n === +y.n)) alone.push({ t2: 'paiements', d: Object.assign({ pret: r._id, code: r.code_membre }, y), add: () => x.payments.push(y) }); });
    });
  });
  if (alone.length && await askAlone(alone)) alone.forEach((x) => x.add());
  if (!ONLINE.me) throw stop4('Connexion interrompue.');
  SETTINGS.editor_codes = editorCodes(); linkLoans(); resetCalc();
  store.set(KEYS.db, DB); store.set(KEYS.settings, SETTINGS); store.set(KEYS.rules, RULES); store.set(KEYS.grille, GRILLE); store.set(KEYS.docs, DOCS);
  const st = freshState(lg); st.scope = 'migration'; st.me = ONLINE.me; ONLINE.state = st;
  await liftFiles('depenses'); await liftFiles('reunions');
  computeResumes();
  await pushRows(true);
  await syncRolesOnly(true);
  await withTimeout(ONLINE.fs.collection('meta').doc('schema').set({ v: SERVER_FORMAT, at: serverNow(), by: ONLINE.me.code }));
  st.scope = ''; st.force = 'union'; saveSyncState();
}
/* Import d'une sauvegarde ou réinitialisation : la synchronisation repart de zéro. Ce qui est sur le serveur n'est jamais effacé.
   union = les fiches du fichier absentes du serveur seront ajoutées */
function restartSync(mode) {
  if (!onlineAvailable()) return;
  const old = syncState(); if (!old.scope && !old.force && !legacyState()) { old.force = mode; saveSyncState(); return; }
  const st = freshState(old); st.force = mode; if (old.me) st.me = old.me; ONLINE.state = st; saveSyncState();
  try { localStorage.removeItem(SYNC_KEY); } catch (_e) { /* */ }
  stopListeners(); INBOX.length = 0; ONLINE.who = ''; setTimeout(() => { if (SESSION) goOnline(); }, 300);
}

/* ---------- Envoi (cet appareil → serveur) ---------- */
/* Appelé à chaque enregistrement */
function schedulePush() {
  asMe(noteDeletes); saveSyncState();
  if (!ONLINE.who) { if (ONLINE.status === 'off' && onlineAvailable()) setOnlineStatus('off', offText()); return; }
  if (navigator.onLine && !ONLINE.failed) { ONLINE.pend = 0; setOnlineStatus('sync', L2('C’est enregistré sur cet appareil. L’envoi part tout seul quand vous arrêtez de saisir. Touchez ici pour envoyer maintenant.', 'Li anrejistre sou aparèy sa a. L ap voye pou kont li lè ou sispann ekri. Peze la pou voye kounya.')); } else settleStatus();
  // Messages, annonces, demandes, fiches d'un membre : quelqu'un attend, envoi tout de suite. Le reste : groupé après la saisie.
  if (Object.keys(COLLAB).some((a) => !(isFull() && (a === 'fiches' || a === 'depots')) && collabDirty(a).length)) pushSoon(); else pushQuiet();
}
/* Envoi groupé : attend que l'écran ne soit plus touché */
function pushQuiet() {
  clearTimeout(ONLINE.pushTimer); ONLINE.waiting = true;
  ONLINE.pushTimer = setTimeout(() => (QUIET.left() > 0 ? pushQuiet() : pushSoon(1)), Math.max(800, QUIET.left()));
}
function pushNow() { if (ONLINE.waiting && ONLINE.who && navigator.onLine) pushSoon(1); }
function pushSoon(ms) {
  clearTimeout(ONLINE.pushTimer); ONLINE.waiting = true;
  ONLINE.pushTimer = setTimeout(() => { ONLINE.waiting = false; if (ONLINE.who && navigator.onLine) pushAll().then(() => { ONLINE.lastSync = Date.now(); settleStatus(); }).catch(onlineFailed); }, ms || 800);
}
async function pushAll() {
  if (!ONLINE.who) return;
  // Un envoi est déjà en cours : on le refait juste après
  if (ONLINE.pushing) { ONLINE.pushAgain = true; return; }
  ONLINE.pushing = true; const me = ONLINE.me;
  // Messages, annonces, suggestions, demandes d'abord (petits, attendus tout de suite), puis les fiches
  try {
    // Un envoi refusé dans une partie n'empêche pas les autres parties de partir
    let refused = null;
    for (const f of [pushCollab, pushRows, pushSecrets]) if (ONLINE.me === me) try { await f(); } catch (e) { if (!/permission-denied|invalid-argument/.test(e.code || '')) throw e; refused = refused || e; }
    if (refused) throw refused;
  } catch (e) { if (ONLINE.me === me) { ONLINE.pushAgain = false; throw e; } return; } finally { ONLINE.pushing = false; }
  ONLINE.failed = false; ONLINE.denies = 0;
  if (ONLINE.pushAgain && ONLINE.who) { ONLINE.pushAgain = false; await pushAll(); return; }
  schedulePublish(); autoRoles();
}
function rowData(t2, d) {
  const o = {}; const no = t2 === 'members' ? ['portal_password', 'lang', '_ann'] : t2 === 'prets' ? ['payments'] : [];
  Object.keys(d).forEach((k) => { if (k !== '_id' && !no.includes(k) && d[k] !== undefined) o[k] = d[k]; });
  return plain(o);
}
async function pushRows(bulk) {
  const st = syncState(); let work = []; let denied = null; const refus = new Set();
  for (const t2 of ROW_NAMES) {
    if (!mayWrite(t2)) continue;
    await liftFiles(t2);
    const base = st.base[t2] = st.base[t2] || {};
    if (t2 === 'members' && !bulk) for (const r of dirtyRows(t2)) if (base[r.id] === undefined) try { await pushNewMember(st, r); } catch (e) { if (!/permission-denied|invalid-argument/.test(e.code || '')) throw e; denied = e; refus.add(r.id); }
    dirtyRows(t2).forEach((r) => {
      if (refus.has(r.id) && t2 === 'members') return; const b = base[r.id]; const h = rowHash(t2, r.d); let d = rowData(t2, r.d); const part = !!(ROW_TABLES[t2].fields && b);
      if (part) { const c = {}; Object.keys(h).forEach((k) => { if (h[k] !== b[k]) c[k] = d[k]; }); d = c; if (t2 === 'members') d.code = r.id; else if (t2 === 'reunions') d.date = r.d.date; }
      work.push({ t2, id: r.id, h, part, v: { d, code: r.code, pub: r.pub, del: false } });
    });
    Object.keys(st.del[t2] || {}).forEach((id) => work.push({ t2, id, part: true, del: true, v: { del: true } }));
  }
  const commit = async (list) => {
    const batch = ONLINE.fs.batch();
    list.forEach((w) => batch.set(rowCol(w.t2).doc(w.id), Object.assign({ by: ONLINE.me.code, at: serverNow() }, w.v), w.part ? { merge: true } : {}));
    await withTimeout(batch.commit(), 40000);
    if (ONLINE.state !== st) return;
    list.forEach((w) => { if (w.del) { delete st.base[w.t2][w.id]; delete st.del[w.t2][w.id]; } else st.base[w.t2][w.id] = w.part ? Object.assign({}, st.base[w.t2][w.id], w.h) : w.h; });
    saveSyncState();
  };
  while (work.length) {
    let n = 0; let size = 0;
    while (n < work.length && n < 150 && (n === 0 || size < 1500000)) { size += JSON.stringify(work[n].v).length; n++; }
    const list = work.slice(0, n); work = work.slice(n);
    try { await commit(list); } catch (e) {
      if (!/permission-denied|invalid-argument/.test(e.code || '')) throw e;
      // Une seule fiche refusée ne doit pas bloquer les autres
      if (list.length === 1) denied = e; else for (const w of list) try { await commit([w]); } catch (e2) { if (!/permission-denied|invalid-argument/.test(e2.code || '')) throw e2; denied = e2; }
    }
  }
  if (denied) throw denied;
}
/* Nouveau membre : si une autre personne vient de prendre le même code, celui-ci reçoit le code suivant */
async function pushNewMember(st, r) {
  const ref = rowCol('members').doc(r.id); const v = rowData('members', r.d); const h = rowHash('members', r.d);
  const res = await withTimeout(ONLINE.fs.runTransaction(async (tx) => {
    const d = await tx.get(ref);
    if (d.exists && !d.data().del) { const o = d.data().d || {}; return o.nom === v.nom && o.prenom === v.prenom ? 'same' : 'taken'; }
    tx.set(ref, { d: v, code: r.id, pub: false, del: false, by: ONLINE.me.code, at: serverNow() }); return 'ok';
  }), 40000);
  if (res === 'ok') { st.base.members[r.id] = h; saveSyncState(); return; }
  if (res === 'same') { st.base.members[r.id] = {}; return; } // même personne : fusion champ par champ
  const m = r.d; let code = r.id;
  while (m.code === r.id) { // la réception a pu le renuméroter entre-temps
    code = memberCodeAfter(code); const d = await withTimeout(rowCol('members').doc(code).get({ source: 'server' }));
    if (!d.exists && m.code === r.id) { renumberMember(m, code); saveDB(); afterRemoteChange(); }
  }
  await pushNewMember(st, { id: m.code, d: m });
}
function recKey(arr, item) {
  if (arr === 'demandes_pret') { if (!item.key) item.key = 'd' + item.id + '-' + item.code_membre; return item.key; }
  return item.id;
}
/* Messages, annonces, suggestions, demandes : chacun ajoute sa part (réponse, « lu », note), sans effacer celle des autres */
async function pushCollab() {
  const st = syncState(); const me = ONLINE.me; const comite = me.role !== 'membre'; let denied = null;
  for (const arr of Object.keys(COLLAB)) {
    if (!collabRead(arr, me)) continue;
    const conf = COLLAB[arr]; const base = st.col[conf.col] = st.col[conf.col] || {}; const col = ONLINE.fs.collection(conf.col);
    for (const item of collabDirty(arr)) {
      if (conf.img) try { await liftImages(arr, item); } catch (e) { if (/permission-denied/.test(e.code || '')) { denied = e; continue; } throw e; }
      const k = String(recKey(arr, item)); const ref = col.doc(k); const b = base[k]; const sent = plain(item); let now; let lost = null;
      try {
        if (arr === 'annonces' && b && !comite) {
          await withTimeout(ref.update({ seen: firebase.firestore.FieldValue.arrayUnion(me.code) })); now = sent;
        } else if (!b) {
          try { await withTimeout(ref.set(sent)); now = sent; } catch (e) {
            // Déjà reçu par le serveur lors d'un envoi précédent dont la réponse s'est perdue ?
            if (!/permission-denied/.test(e.code || '')) throw e;
            const d = await withTimeout(ref.get()); if (!d.exists) throw e; now = d.data();
          }
        } else {
          const run = () => withTimeout(ONLINE.fs.runTransaction(async (tx) => {
            const d = await tx.get(ref); if (!d.exists) return null;
            if (arr === 'fiches' && b.st === 'tann' && d.data().st !== 'tann') { lost = d.data(); return lost; } // déjà décidée sur un autre appareil
            const m = plain(merge3(b, sent, d.data())); tx.set(ref, m); return m;
          }), 40000);
          // Refus possible si une autre personne a écrit entre la lecture et l'envoi : on relit et on recommence
          for (let i = 0; ; i++) try { now = await run(); break; } catch (e) {
            if (i >= 5 || !/permission-denied|aborted|failed-precondition/.test(e.code || '')) throw e;
            await new Promise((r) => setTimeout(r, 150 * (i + 1) + Math.random() * 400));
          }
        }
      } catch (e) { if (/permission-denied/.test(e.code || '')) { denied = e; continue; } if (/not-found/.test(e.code || '')) now = null; else throw e; }
      if (ONLINE.state !== st) return;
      if (lost) slipLost(sent, lost);
      const i = (DB[arr] || []).findIndex((x) => String(recKey(arr, x)) === k);
      if (!now) { delete base[k]; if (i >= 0) DB[arr].splice(i, 1); } // supprimé par le comité entre-temps
      else {
        base[k] = now;
        if (i >= 0) {
          // Même objet mis à jour : une fenêtre ouverte dessus reste valable
          const it = DB[arr][i]; const id = it.id; const v = clone(stable(plain(it)) === stable(sent) || lost ? now : merge3(sent, plain(it), now));
          Object.keys(it).forEach((x) => { if (!(x in v)) delete it[x]; }); Object.assign(it, v, { id });
        }
      }
      store.set(KEYS.db, DB); saveSyncState();
    }
    const del = st.del['c:' + conf.col] || {};
    for (const k of Object.keys(del)) {
      if (isFull() || (comite && arr === 'annonces')) await withTimeout(col.doc(k).delete());
      delete del[k]; delete base[k]; saveSyncState();
    }
  }
  if (denied) throw denied;
}

/* ---------- Réception (serveur → cet appareil) ---------- */
function stopListeners() { ONLINE.unsub.forEach((u) => { try { u(); } catch (_e) { /* */ } }); ONLINE.unsub = []; ONLINE.ready = {}; INBOX.length = 0; }
function afterRemoteChange() {
  resetCalc(); if (!SESSION) return; watchSoon();
  if (document.getElementById('modal') || document.querySelector('.welcome')) { ONLINE.pendingRender = true; return; }
  const typing = document.activeElement && document.activeElement.id === 'ask-i'; render(); if (typing) { const i = document.getElementById('ask-i'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
}
/* Ce qui arrive est appliqué par paquets, et jamais pendant qu'une fenêtre de saisie est ouverte */
const INBOX = [];
function receive(fn) { INBOX.push(fn); if (!ONLINE.inTimer) ONLINE.inTimer = setTimeout(() => { ONLINE.inTimer = 0; drainInbox(); }, 60); }
function drainInbox() {
  if (!INBOX.length || uiBusy() || !ONLINE.me || QUIET.left() > QUIET.ms - 1200) return; // écran touché à l'instant : on attend un peu
  let changed = false; INBOX.splice(0).forEach((f) => { try { if (f()) changed = true; } catch (e) { console.error('[UNIE-MUSO] réception', e); } });
  if (changed) {
    const me = mySelfCode(); if (me && ONLINE.prefLang && getMember(me)) getMember(me).lang = ONLINE.prefLang; // la langue choisie reste la sienne
    if (!store.set(KEYS.db, DB)) return; // stockage plein : l'état n'avance pas, rien ne sera pris pour une suppression
    store.rawSet(SAVED_AT_KEY, new Date().toISOString()); schedulePersist(); afterRemoteChange();
  }
  saveSyncState(); ONLINE.lastSync = Date.now();
  if (!ONLINE.pushing) settleStatus();
  if (ONLINE.who && pendingCount(false)) pushQuiet(); else schedulePublish();
}
setInterval(drainInbox, 700);
function listenTable(t2, fail) {
  const mode = readMode(t2); if (!mode) return; const st = syncState(); const me = ONLINE.me;
  const since = mode === 'all' && st.at[t2] ? Math.max(1, st.at[t2] - 300000) : 0; // 5 minutes de recouvrement
  ONLINE.unsub.push(rowQuery(t2, since).onSnapshot({ includeMetadataChanges: true }, (snap) => {
    if (snap.metadata.fromCache && !snap.docChanges().length) return;
    if (mode !== 'all') {
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return; const docs = snap.docs.map(rowDoc);
      receive(() => { if (ONLINE.me !== me) return false; ONLINE.ready[t2] = true; return applyRows(t2, docs, { full: true }); }); return;
    }
    const docs = snap.docChanges({ includeMetadataChanges: true }).filter((c) => c.type !== 'removed' && !c.doc.metadata.hasPendingWrites).map((c) => rowDoc(c.doc)).filter((x) => x.at);
    const live = !snap.metadata.fromCache;
    receive(() => {
      if (ONLINE.me !== me) return false; if (live) ONLINE.ready[t2] = true;
      const ch = docs.length ? applyRows(t2, docs, {}) : false;
      syncState().at[t2] = docs.reduce((m, x) => Math.max(m, x.at), syncState().at[t2] || 0); return ch;
    });
  }, fail));
}
function onRemoteCollab(arr, docs) {
  const conf = COLLAB[arr]; const st = syncState(); const base = st.col[conf.col] = st.col[conf.col] || {}; const del = st.del['c:' + conf.col] || {};
  const firstSeen = !!st.got[conf.col]; st.got[conf.col] = true;
  const local = DB[arr] || []; const byKey = new Map(local.map((it) => [String(recKey(arr, it)), it])); const out = []; const seen = new Set();
  docs.forEach(({ id, v }) => {
    seen.add(id); const L = byKey.get(id); const b = base[id]; base[id] = v;
    if (!L) { if (!del[id]) out.push(clone(v)); return; }
    const dirty = b !== undefined && stable(collabBody(L)) !== stable(collabBody(b));
    out.push(dirty ? merge3(b, L, v) : clone(v));
  });
  local.forEach((it) => { const k = String(recKey(arr, it)); if (!seen.has(k) && base[k] === undefined) out.push(it); }); // créé ici, pas encore envoyé
  Object.keys(base).forEach((k) => { if (!seen.has(k)) { delete base[k]; delete del[k]; } });
  if (arr === 'demandes_pret') fixDemandeIds(out);
  if (stable(out) === stable(local)) return false;
  if (firstSeen) notifyRemoteChanges(arr, local, out); // appareil neuf : pas de notification pour tout l'historique
  DB[arr] = out; if (arr === 'demandes_pret') linkDemandes(); return true;
}

/* ---------- Notifications système (téléphone, PC) pour ce qui arrive du serveur ---------- */
function shortTxt(x, n) { x = String(x || '').replace(/\s+/g, ' ').trim(); return x.length > (n || 90) ? x.slice(0, (n || 90) - 1) + '…' : x; }
function notifyRemoteChanges(arr, before, after) {
  if (!SESSION || SETTINGS.notif_online === false) return;
  const me = mySelfCode(); const comite = isOnlineComite();
  const idOf = (it) => String(recKey(arr, it));
  const old = {}; before.forEach((it) => { old[idOf(it)] = it; });
  const list = []; const MU = musoName();
  after.forEach((it) => {
    const prev = old[idOf(it)];
    // Le membre dont le prêt est approuvé reçoit déjà la décision sur sa demande
    if (arr === 'annonces' && !prev && it.by_code !== me && !(it.pre && it.pre.code === me)) { const v = noticeView(it); list.push([MU + ' — ' + L2('Annonce du comité', 'Anons komite a'), (v.titre ? v.titre + ' : ' : '') + shortTxt(v.texte)]); }
    if (arr === 'messages') {
      // Compte de gestion : le message écrit depuis le compte personnel de la même personne s'annonce aussi
      if (!prev && comite && (it.from_code !== me || SESSION.type === 'user')) list.push([MU + ' — Message de ' + (it.from_name || it.from_code), (it.sujet ? it.sujet + ' : ' : '') + shortTxt(it.texte)]);
      const r0 = prev ? (prev.replies || []).length : 0; const r = it.replies || [];
      if (prev && r.length > r0) {
        const last = r[r.length - 1];
        if (last && last.by_code !== me && (it.from_code === me || comite)) list.push([MU + ' — Réponse de ' + (last.by_name || 'du comité'), (it.sujet ? it.sujet + ' : ' : '') + shortTxt(last.texte)]);
      }
    }
    if (arr === 'suggestions') {
      if (!prev && comite && it.from_code !== me) list.push([MU + ' — Nouvelle suggestion', shortTxt(it.texte)]);
      if (prev && !prev.reponse && it.reponse && it.from_code === me) list.push([MU + ' — Réponse à votre suggestion', shortTxt(it.reponse)]);
    }
    if (arr === 'fiches') {
      if (!prev && it.st === 'tann' && it.code !== me && canEdit()) list.push([MU + ' — ' + L2('Fiche à vérifier', 'Fich pou verifye'), firstLast(it.code) + ' : ' + money(it.a)]);
      if (prev && prev.st !== it.st && it.code === me) list.push([MU + ' — ' + (it.st === 'ok' ? L2('Votre fiche est acceptée', 'Fich ou a aksepte') : L2('Votre fiche est refusée', 'Fich ou a refize')), money(it.a) + (it.st === 'non' ? ' : ' + slipReason(it) : '')]);
    }
    if (arr === 'depots') {
      if ((!prev || prev.st !== it.st) && it.by !== me) list.push([MU + ' — ' + (it.st === 'anile' ? L2('Dépôt annulé', 'Depo anile') : L2('Le trésorier a déposé l’argent', 'Trezorye a depoze kòb la')), money(it.a) + (it.a < it.du ? L2('. Il manque ', '. Li manke ') + money(it.du - it.a) : '')]);
      if (prev && !depositBad(prev) && depositBad(it) && canEdit()) list.push([MU + ' — ' + L2('Problème sur un dépôt', 'Pwoblèm sou yon depo'), money(it.a)]);
    }
    if (arr === 'demandes_pret') {
      if (!prev && comite && it.code_membre !== me) list.push([MU + ' — Nouvelle demande de prêt', (it.nom_membre || nameOf(it.code_membre)) + (it.montant_demande ? ' : ' + money(it.montant_demande) : '')]);
      if (prev && prev.statut !== it.statut && it.code_membre === me && it.statut !== 'En attente') list.push([MU + ' — Votre demande de prêt', it.statut + (it.statut === 'Approuvée' && it.montant_approuve ? ' : ' + money(it.montant_approuve) : '')]);
    }
  });
  if (list.length > 3) notify(musoName(), list.length + ' nouveautés : ' + list.slice(0, 3).map((x) => x[0].replace(MU + ' — ', '')).join(', ') + '…');
  else list.forEach((x) => notify(x[0], x[1]));
}
/* Deux demandes créées hors ligne peuvent avoir le même numéro : la plus récente est renumérotée */
function fixDemandeIds(list) {
  const byId = {};
  list.sort((a, b) => (+a.id - +b.id) || String(a.key).localeCompare(String(b.key)));
  let max = list.reduce((m, d) => Math.max(m, +d.id || 0), 0);
  list.forEach((d) => { if (byId[d.id] && byId[d.id] !== d.key) { d.id = ++max; } byId[d.id] = d.key; });
}
function startListeners() {
  const fs = ONLINE.fs; const me = ONLINE.me; let failedOnce = false;
  const fail = (e) => { if (failedOnce || ONLINE.me !== me) return; failedOnce = true; stopListeners(); ONLINE.who = ''; onlineFailed(e); };
  ROW_NAMES.forEach((t2) => listenTable(t2, fail));
  if (me.role === 'admin') ONLINE.unsub.push(fs.collection('secrets').doc('pwds').onSnapshot((d) => { if (!d.metadata.fromCache) onRemoteSecrets(d); }, () => {}));
  else {
    // Mot de passe retiré, ou rôle changé par le trésorier : pris en compte tout de suite
    ONLINE.unsub.push(fs.collection('roles').doc(me.uid).onSnapshot({ includeMetadataChanges: true }, (d) => {
      if (d.metadata.fromCache || ONLINE.me !== me) return;
      if (!d.exists) { accessRemoved(); return; }
      const r = d.data(); const role = r.role === 'editeur' || r.role === 'comite' ? r.role : 'membre';
      if (role !== me.role || !!r.plan !== me.plan) { stopListeners(); ONLINE.who = ''; setTimeout(goOnline, 200); }
    }, () => {}));
  }
  Object.keys(COLLAB).filter((a) => collabRead(a, ONLINE.me)).forEach((arr) => {
    ONLINE.unsub.push(collabQuery(arr).onSnapshot({ includeMetadataChanges: true }, (snap) => {
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      const docs = snap.docs.map((d) => ({ id: d.id, v: d.data() }));
      receive(() => (ONLINE.me === me ? onRemoteCollab(arr, docs) : false));
    }, fail));
  });
  watchUpdates();
  const code = mySelfCode();
  if (code) ONLINE.unsub.push(fs.collection('prefs').doc(code).onSnapshot((d) => {
    const p = d.exists ? d.data() : null; const m = getMember(code);
    if (p && p.lang) ONLINE.prefLang = p.lang;
    if (p && p.lang && m && m.lang !== p.lang) { m.lang = p.lang; store.set(KEYS.db, DB); afterRemoteChange(); }
  }, () => {}));
}

/* ---------- Résumé publié pour les membres ----------
   Un simple membre n'a pas les comptes des autres sur son téléphone : le résumé du mois, sans aucun nom,
   et les dates des réunions valides sont calculés par l'appareil d'une personne autorisée. */
function computeResumes() {
  const rows = pub().rows; let ch = false;
  const put = (id, d) => { d = plain(d); if (!rows[id] || rowHash('resume', rows[id]) !== rowHash('resume', d)) { rows[id] = d; ch = true; } };
  FORCE_LANG = 'fr'; // même texte quel que soit l'appareil qui le calcule
  try { fastCalc(() => {
    const months = activityMonths().filter((k) => k <= monthKey(today()));
    months.slice(-18).forEach((k) => { try { put(k, resumeRow(k)); } catch (e) { console.error('[UNIE-MUSO] résumé ' + k, e); } });
    const iso = (l) => l.map(toISO); const held = heldMeetingDates();
    put('_infos', { held: iso(held), valid: iso(meetingDates()), fine: iso(fineMeetings()), sheet: iso(held.filter(sheetExists)), months: months.slice(-18), last: lastReportMonth() });
  }); } finally { FORCE_LANG = ''; resetCalc(); }
  if (ch) savePub(); return ch;
}
function schedulePublish() { if (!isFull()) return; clearTimeout(ONLINE.pubTimer); ONLINE.pubTimer = setTimeout(publishResumes, 3000); }
function publishResumes() {
  if (!ONLINE.who || !isFull() || ONLINE.pushing || INBOX.length) return;
  if (QUIET.left() > 0) { schedulePublish(); return; }
  const src = ROW_NAMES.filter((t2) => t2 !== 'resume' && t2 !== 'annuaire');
  if (src.concat('resume').some((t2) => !ONLINE.ready[t2]) || pendingCount(true)) return; // seulement avec des données complètes
  const st = syncState(); const key = hash2(src.map((t2) => stable(st.base[t2] || {})).join('|') + toISO(today()) + APP_VERSION);
  if (st.pubKey === key) return;
  st.pubKey = key; const ch = computeResumes(); saveSyncState(); if (ch) pushQuiet();
}

/* Dernière connexion (vue par le trésorier) : au plus une écriture toutes les 10 minutes */
function touchSeen(force) {
  const me = mySelfCode(); if (!ONLINE.who || !me || (SESSION.type === 'user' && SESSION.id === 'admin')) return;
  if (!force && ONLINE.seenAt && Date.now() - ONLINE.seenAt < 600000) return;
  ONLINE.seenAt = Date.now();
  const plat = (typeof nativePlatform === 'function' && nativePlatform()) || (/iPhone|iPad/.test(navigator.userAgent) ? 'iphone' : /Android/.test(navigator.userAgent) ? 'android' : 'navigateur');
  ONLINE.fs.collection('prefs').doc(me).set({ last_seen: Date.now(), app: plat, ver: APP_VERSION }, { merge: true }).catch(() => {});
}
function pushPref(lang) {
  const me = mySelfCode(); if (!ONLINE.who || !me) return;
  ONLINE.fs.collection('prefs').doc(me).set({ lang }, { merge: true }).catch(() => {});
}

/* ---------- Comptes en ligne (trésorier) ---------- */
function onlineRoleFor(m) {
  if (editorCodes().includes(m.code)) return 'editeur';
  return m.is_comite ? 'comite' : 'membre';
}
/* plan : la présidente et le secrétaire programment les réunions et pointent les présences */
function roleDocFor(m) { return { code: m.code, role: onlineRoleFor(m), plan: !!planPoste(m), nom: memberName(m) }; }
/* Compte en ligne d'un membre pour son mot de passe ACTUEL : créé s'il n'existe pas, rôle posé,
   ancien compte (ancien mot de passe) privé de rôle donc de tout accès */
async function ensureMemberAccount(auth2, m) {
  const email = await memberEmail(m.code, m.portal_password); let uid; let created = false;
  try { const c = await auth2.createUserWithEmailAndPassword(email, fbPwd(m.portal_password)); uid = c.user.uid; created = true; }
  catch (e) {
    if (!/email-already-in-use/.test(e.code || '')) throw e;
    const c = await auth2.signInWithEmailAndPassword(email, fbPwd(m.portal_password)); uid = c.user.uid; // même mot de passe : toujours accepté
  }
  await auth2.signOut().catch(() => {});
  await ONLINE.fs.collection('roles').doc(uid).set(roleDocFor(m));
  if (m.uid && m.uid !== uid) await ONLINE.fs.collection('roles').doc(m.uid).delete().catch(() => {});
  m.uid = uid;
  return created;
}
async function removeMemberAccess(m) {
  if (m.uid) await ONLINE.fs.collection('roles').doc(m.uid).delete().catch(() => {});
  m.uid = '';
}
/* Tous les membres : compte pour le mot de passe actuel ; sans mot de passe ou inactif = aucun accès */
async function syncMemberAccounts(onProgress) {
  if (!isAdmin() || !ONLINE.who) throw new Error('Connectez-vous en ligne avec le compte du trésorier.');
  const auth2 = secondaryAuth();
  await auth2.setPersistence(firebase.auth.Auth.Persistence.NONE).catch(() => {});
  const res = { crees: 0, maj: 0, erreurs: [] };
  for (const m of DB.members.slice().sort(sortByCode)) {
    if (onProgress) onProgress(m.code);
    try {
      if (m.statut === 'Inactif' || !m.portal_password) { await removeMemberAccess(m); continue; }
      if (await ensureMemberAccount(auth2, m)) res.crees++; else res.maj++;
      const st2 = pwdMemory(); if (st2.pendingPwd) delete st2.pendingPwd[m.code];
    } catch (e) {
      await auth2.signOut().catch(() => {});
      if (/too-many-requests/.test(e.code || '')) { res.erreurs.push('Firebase demande d’attendre un peu. Recliquez dans 30 minutes : les comptes déjà faits ne sont pas refaits.'); break; }
      res.erreurs.push(m.code + ' : ' + errText(e));
    }
  }
  saveSyncState(); saveDB(); schedulePush();
  return res;
}
/* Rôles sur le serveur : mis à jour tout seuls dès qu'un poste, un statut ou une autorisation change */
async function syncRolesOnly(strict) {
  if (!ONLINE.me || ONLINE.me.role !== 'admin') return;
  for (const m of DB.members) {
    if (!m.uid) continue; const ref = ONLINE.fs.collection('roles').doc(m.uid);
    try { await withTimeout(m.statut === 'Inactif' ? ref.delete() : ref.set(roleDocFor(m))); } catch (e) { if (strict) throw e; return; }
  }
  const st = syncState(); st.rolesKey = rolesKey(); saveSyncState();
}
function rolesKey() { return hash2(stable(DB.members.filter((m) => m.uid).map((m) => [m.uid, m.statut, roleDocFor(m)]))); }
function autoRoles() { if (ONLINE.who && ONLINE.me && ONLINE.me.role === 'admin' && syncState().rolesKey !== rolesKey()) syncRolesOnly(); }
/* ---------- Mots de passe des membres : appliqués en ligne automatiquement ---------- */
function pwdMemory() { const st = syncState(); st.pendingPwd = st.pendingPwd || {}; return st; }
function secondaryAuth() {
  const sec = firebase.apps.find((a) => a.name === 'comptes') || firebase.initializeApp(Object.assign({}, FB_CONF, window.UNIE_EMULATOR ? { projectId: window.UNIE_EMULATOR.projectId } : {}), 'comptes');
  const auth2 = sec.auth(); if (window.UNIE_EMULATOR && !auth2._unieEmu) { auth2.useEmulator(window.UNIE_EMULATOR.auth); auth2._unieEmu = true; }
  return auth2;
}
/* Le trésorier donne, change ou efface le mot de passe d'un membre : le compte en ligne suit tout seul */
function memberPasswordChanged(code, _oldPwd, _newPwd) {
  if (!isAdmin()) return;
  const st = pwdMemory(); st.pendingPwd[code] = true; saveSyncState();
  if (!ONLINE.who) { toast('Mot de passe enregistré. Le compte en ligne de ' + code + ' sera prêt tout seul dès le retour d’Internet.', 'ok'); return; }
  processPendingPwds(true);
}
async function processPendingPwds(verbose) {
  if (!isAdmin() || !ONLINE.who || ONLINE.pwdBusy) return;
  const st = pwdMemory(); const codes = Object.keys(st.pendingPwd);
  if (!codes.length) return;
  ONLINE.pwdBusy = true; const auth2 = secondaryAuth(); const done = []; const removed = []; let problem = '';
  try {
    for (const code of codes) {
      const m = getMember(code);
      try {
        if (!m) { delete st.pendingPwd[code]; continue; }
        if (m.statut === 'Inactif' || !m.portal_password) { await removeMemberAccess(m); removed.push(code); }
        else { await ensureMemberAccount(auth2, m); done.push(code); }
        delete st.pendingPwd[code];
      } catch (e) {
        await auth2.signOut().catch(() => {});
        const c = e.code || '';
        if (/network|unavailable/.test(c)) break; // au prochain retour en ligne
        if (/too-many-requests/.test(c)) { problem = 'Firebase demande d’attendre un peu : les comptes restants seront faits automatiquement plus tard.'; break; }
        problem = code + ' : ' + errText(e);
      }
    }
  } finally { ONLINE.pwdBusy = false; saveSyncState(); }
  if (done.length || removed.length) saveDB();
  if (done.length) toast('Compte(s) en ligne prêt(s) : ' + done.join(', ') + '.', 'ok');
  else if (removed.length && verbose) toast('Accès en ligne retiré : ' + (removed.length > 3 ? removed.length + ' membres' : removed.join(', ')) + '.', 'ok');
  if (problem) toast(problem, 'err');
}

/* ---------- Connexion sur un appareil sans données (lien en ligne, iPhone) ---------- */
async function onlineFirstLogin(id, pwd) {
  if (!onlineAvailable() || !navigator.onLine) return false;
  initOnline();
  ONLINE.loginMsg = '';
  try { await ONLINE.auth.signInWithEmailAndPassword(await loginEmail(id, pwd), fbPwd(pwd)); } catch (e) {
    if (/network|too-many-requests/.test(e.code || '')) ONLINE.loginMsg = errText(e); return false;
  }
  // Télécharge les données de cette personne puis ouvre la session locale
  try {
    ONLINE.me = await loadMe(ONLINE.auth.currentUser); if (!ONLINE.me) return false;
    await checkServer(); await openScope(); return true;
  } catch (e) { ONLINE.loginMsg = e.code === 'uniemuso/wait' ? e.message : errText(e); return false; } finally { ONLINE.me = null; }
}

/* ---------- Paramètres > En ligne ---------- */
function weakPasswords() { return DB.members.filter((m) => m.statut !== 'Inactif' && m.portal_password && pwdWeak(m.portal_password, m)); }
/* Mot de passe admin changé : aussi sur son compte en ligne */
async function changeAdminOnlinePassword(newPwd) {
  if (!ONLINE.who || !ONLINE.auth.currentUser || SESSION.id !== 'admin') return false;
  try { await ONLINE.auth.currentUser.updatePassword(fbPwd(newPwd)); return true; } catch (_e) { return false; }
}
function onlineSettingsHTML() {
  if (!FB_CONF) return '<section class="panel"><div class="panel-body">Version en ligne non configurée dans ce fichier.</div></section>';
  const weak = weakPasswords();
  const warn = (USERS.admin && USERS.admin.pwd === 'admin' ? '<div class="banner import"><span><b>Mot de passe d’origine du trésorier.</b> Changez-le dans « Comptes de gestion » avant d’aller en ligne.</span></div>' : '') +
    (weak.length ? '<div class="banner import"><span><b>' + weak.length + ' membre(s) avec un mot de passe facile à deviner</b> : ' + esc(weak.map((m) => m.code).join(', ')) + '. Donnez à chacun un mot de passe personnel (onglet « Accès portail des membres »), puis cliquez « Créer / mettre à jour les comptes ».</span></div>' : '');
  const withUid = DB.members.filter((m) => m.uid).length; const actifs = DB.members.filter((m) => m.statut !== 'Inactif' && m.portal_password).length;
  const pending = asMe(() => pendingCount(true), 0);
  return warn + '<section class="panel"><div class="panel-head"><h2>Version en ligne</h2><div class="right">' + netStatusHTML().replace('id="net-status"', '') + '</div></div><div class="panel-body">' +
    '<dl class="dl"><dt>Projet</dt><dd class="num">' + esc(FB_CONF.projectId) + '</dd>' +
    '<dt>Dernière synchronisation</dt><dd>' + (ONLINE.lastSync ? esc(fmtDT(new Date(ONLINE.lastSync).toISOString())) : '—') + '</dd>' +
    '<dt>À envoyer</dt><dd>' + (pending ? pending + ' changement(s) sur cet appareil' : 'rien') + '</dd>' +
    '<dt>Comptes en ligne</dt><dd>' + withUid + ' / ' + actifs + ' membres actifs</dd></dl>' +
    (ONLINE.detail && ONLINE.status === 'err' ? '<div class="banner import" style="margin:12px 0 0"><span>' + esc(ONLINE.detail) + '</span></div>' : '') +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' +
      '<button class="btn btn-primary" data-act="onlineNow">Synchroniser maintenant</button>' +
      '<button class="btn btn-accent" data-act="onlineAccounts">Créer / mettre à jour les comptes des membres</button>' +
      '<button class="btn" data-act="onlineSeen">Dernière connexion des membres</button></div>' +
    '<div class="muted" style="margin-top:12px;font-size:12px">Chaque membre se connecte avec son code (ex. M004) et le mot de passe du portail. Après avoir changé un mot de passe, un poste au comité ou la personne autorisée à modifier, cliquez « Créer / mettre à jour les comptes ».</div>' +
    '</div></section>';
}
ACTIONS.onlineSeen = () => {
  if (!ONLINE.who) { toast('Connectez-vous d’abord en ligne (Internet + compte du trésorier).', 'err'); return; }
  ONLINE.fs.collection('prefs').get().then((snap) => {
    const seen = {}; snap.forEach((d) => { seen[d.id] = d.data(); });
    const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'à l’instant' : m < 60 ? 'il y a ' + m + ' min' : m < 1440 ? 'il y a ' + Math.round(m / 60) + ' h' : 'il y a ' + Math.round(m / 1440) + ' jour(s)'; };
    const app = { android: 'Téléphone Android', windows: 'PC Windows', iphone: 'iPhone', navigateur: 'Navigateur' };
    const list = DB.members.filter((m) => m.statut !== 'Inactif').map((m) => ({ m, s: seen[m.code] && seen[m.code].last_seen ? seen[m.code] : null }))
      .sort((a, b) => ((b.s && b.s.last_seen) || 0) - ((a.s && a.s.last_seen) || 0) || sortByCode(a.m, b.m));
    const n24 = list.filter((x) => x.s && Date.now() - x.s.last_seen < 86400000).length; const never = list.filter((x) => !x.s).length;
    openModal({ title: 'Dernière connexion des membres', wide: true, submit: null,
      body: '<div class="muted" style="margin-bottom:10px">' + n24 + ' membre(s) connecté(s) ces dernières 24 h · ' + never + ' jamais connecté(s) en ligne. Mis à jour à chaque ouverture de l’application avec Internet.</div>' +
        table(['Code', 'Membre', 'Dernière connexion', 'Appareil'], list.map((x) => '<tr><td class="code">' + x.m.code + '</td><td>' + esc(memberName(x.m)) + '</td><td>' +
          (x.s ? esc(fmtDT(new Date(x.s.last_seen).toISOString())) + ' <span class="muted">(' + ago(x.s.last_seen) + ')</span>' : '<span class="badge b-grey">jamais</span>') + '</td><td>' + (x.s ? esc(app[x.s.app] || x.s.app || '') + (x.s.ver ? ' <span class="num muted">' + esc(x.s.ver) + '</span>' : '') : '') + '</td></tr>')) });
  }).catch((e) => toast(errText(e), 'err'));
};
ACTIONS.onlineNow = () => { ONLINE.badPwd = false; goOnline(true).then(() => render()); };
ACTIONS.onlineAccounts = () => {
  if (!ONLINE.who) { toast('Connectez-vous d’abord en ligne (Internet + compte du trésorier).', 'err'); goOnline(); return; }
  toast('Création des comptes en ligne… gardez l’application ouverte.', 'warn');
  syncMemberAccounts((c) => setOnlineStatus('sync', 'Comptes : ' + c)).then((r) => {
    settleStatus();
    toast(r.crees + ' compte(s) créé(s), ' + r.maj + ' mis à jour' + (r.erreurs.length ? ' — ' + r.erreurs.length + ' erreur(s) : ' + r.erreurs.join(' ; ') : '.'), r.erreurs.length ? 'err' : 'ok');
    render();
  }).catch((e) => toast(errText(e), 'err'));
};
