/* =========================================================================
   Entrer avec l'empreinte (Android)
   Le mot de passe est chiffré par une clé d'Android Keystore que seul le doigt débloque (Fingerprint.java).
   Ici : le bouton, les messages, et le mot de passe comme solution de secours. Un seul compte par téléphone.
   ========================================================================= */
const FINGER = { auto: true, pwd: false, other: false, msg: '', seen: '' };
function fingerState() { try { return window.UnieNative && UnieNative.fingerState ? JSON.parse(UnieNative.fingerState()) : { lecteur: 'non', compte: '' }; } catch (_e) { return { lecteur: 'non', compte: '' }; } }
function fingerWho() { return SESSION ? (SESSION.type === 'user' ? 'user:' + SESSION.id : 'member:' + SESSION.code) : ''; }
function fingerSecret() { if (!SESSION) return ''; if (SESSION.type === 'user') return (USERS[SESSION.id] || {}).pwd || ''; return (getMember(SESSION.code) || {}).portal_password || ''; }
function fingerMember(who) { const id = who.slice(who.indexOf(':') + 1); return who.startsWith('user:') ? getMember((USERS[id] || {}).member_code) : getMember(id); }
function fingerName(who) { const id = who.slice(who.indexOf(':') + 1); const m = fingerMember(who); return who.startsWith('user:') ? (USERS[id] || {}).fullname || id : m ? memberName(m) : id; }
function fingerOn() { const s = fingerState(); return !!s.compte && s.compte === fingerWho(); }
function fingerCall(fn, args) { try { UnieNative[fn](...args); } catch (e) { console.error('[UNIE-MUSO] empreinte', e); toast(L2('L’empreinte ne marche pas sur ce téléphone.', 'Anprent la pa mache sou telefòn sa a.'), 'err'); } }
function fingerRemove() { try { UnieNative.fingerClear(); } catch (_e) { /* */ } }
/* Au démarrage : si l'empreinte est activée pour ce compte, c'est elle (ou le mot de passe) qui ouvre l'application */
function fingerLocks(s) { const st = fingerState(); return !!st.compte && st.compte === (s.type === 'user' ? 'user:' + s.id : 'member:' + s.code); }

/* ---------- Écran de connexion ---------- */
function fingerLogin() {
  const f = document.getElementById('lg-form'); const s = fingerState(); if (!f) return;
  if (s.compte && !FINGER.pwd) {
    const m = fingerMember(s.compte); f.querySelectorAll(':scope > *:not(.lang-switch)').forEach((x) => x.remove()); f.classList.add('anf');
    f.insertAdjacentHTML('beforeend', '<div class="anh">' + (m ? avatar(m) : '') + '<div><span>' + L2('Bonjour', 'Bonjou') + '</span><b>' + esc(fingerName(s.compte)) + '</b></div></div>' +
      '<button type="button" class="anb" data-act="fingerGo">' + ic('anp') + '<b>' + L2('Entrer avec l’empreinte', 'Antre ak anprent') + '</b></button><button type="button" class="btn gwo" data-act="fingerPwd">' + L2('Utiliser le mot de passe', 'Sèvi ak modpas') + '</button><button type="button" class="btn btn-link" data-act="fingerOther">' + L2('Ce n’est pas moi', 'Se pa mwen') + '</button><p class="nt" id="anp-st" role="status"></p>');
    if (FINGER.auto && s.lecteur === 'ok') { FINGER.auto = false; setTimeout(() => { if (!SESSION && document.querySelector('.anb')) ACTIONS.fingerGo(); }, 400); }
    return;
  }
  if (s.compte && !FINGER.other) { const id = s.compte.slice(s.compte.indexOf(':') + 1); document.getElementById('lg-id').value = id === 'admin' && ADMIN_ID ? '' : id; }
  if (FINGER.msg) f.querySelector('label').insertAdjacentHTML('beforebegin', '<p class="asm no" role="alert">' + ic('warn') + '<span>' + esc(FINGER.msg) + '</span></p>');
  if (s.compte && s.lecteur === 'ok') f.insertAdjacentHTML('beforeend', '<button type="button" class="btn gwo" data-act="fingerBack">' + ic('anp') + L2('Utiliser l’empreinte', 'Sèvi ak anprent') + '</button>');
}
function fingerToPassword(msg) { FINGER.pwd = true; FINGER.msg = msg || ''; if (!SESSION) { renderLogin(); const p = document.getElementById(document.getElementById('lg-id').value ? 'lg-pwd' : 'lg-id'); if (p) p.focus(); } }
ACTIONS.fingerPwd = () => { FINGER.other = false; fingerToPassword(''); };
ACTIONS.fingerOther = () => { FINGER.other = true; fingerToPassword(''); };
ACTIONS.fingerBack = () => { FINGER.pwd = FINGER.other = false; FINGER.msg = ''; renderLogin(); ACTIONS.fingerGo(); };
ACTIONS.fingerGo = () => fingerCall('fingerUnlock', [musoName(), L2('Posez le doigt pour entrer', 'Mete dwèt ou pou w antre'), L2('Mot de passe', 'Modpas')]);

/* ---------- Réponse d'Android ---------- */
const FINGER_CHANGED = () => L2('Une empreinte a été ajoutée ou retirée sur ce téléphone. Entrez votre mot de passe, puis réactivez l’empreinte.', 'Gen yon anprent ki ajoute oswa ki retire sou telefòn sa a. Ekri modpas ou, epi aktive anprent la ankò.');
const FINGER_BLOCKED = () => L2('Trop d’essais. Entrez votre mot de passe.', 'Ou eseye twòp fwa. Ekri modpas ou.');
window.onUnieAnprent = (r) => {
  if (r.etap === 'enable') {
    const x = { ok: ['Empreinte activée. La prochaine fois, un seul contact du doigt suffit.', 'Anprent la aktive. Pwochen fwa, yon sèl touch dwèt ap ase.'], annule: ['Empreinte non activée. Le mot de passe marche toujours.', 'Anprent la pa aktive. Modpas la toujou mache.'], bloque: ['Trop d’essais. Attendez un peu, puis recommencez.', 'Ou eseye twòp fwa. Tann yon ti moman, epi rekòmanse.'], absent: ['Ajoutez d’abord une empreinte dans les paramètres du téléphone.', 'Ajoute yon anprent nan paramèt telefòn nan dabò.'] }[r.rezilta] || ['L’empreinte n’a pas pu être activée.', 'Anprent la pa rive aktive.'];
    FINGER.seen = ''; if (SESSION && !document.getElementById('modal')) render(); toast(L2(...x), r.rezilta === 'ok' ? 'ok' : 'err'); return;
  }
  if (LOCK.on) { lockFinger(r); return; }
  if (SESSION) return;
  if (r.rezilta === 'annule') { const e = document.getElementById('anp-st'); if (e) e.textContent = ''; return; }
  if (r.rezilta !== 'ok') { fingerToPassword(r.rezilta === 'change' ? FINGER_CHANGED() : r.rezilta === 'bloque' ? FINGER_BLOCKED() : r.rezilta === 'absent' ? L2('Le lecteur d’empreinte n’est pas disponible. Entrez votre mot de passe.', 'Lektè anprent la pa disponib. Ekri modpas ou.') : L2('L’empreinte n’a pas marché. Entrez votre mot de passe.', 'Anprent la pa mache. Ekri modpas ou.')); return; }
  const id = r.compte.slice(r.compte.indexOf(':') + 1); FINGER.skip = true;
  tryLogin(id, r.mo, (msg, net) => {
    FINGER.skip = false; if (net) { fingerToPassword(msg); return; } // pas d'Internet : on garde l'empreinte
    fingerRemove(); fingerToPassword(L2('Votre mot de passe a changé, ou le compte n’est plus actif. Entrez le mot de passe actuel.', 'Modpas ou chanje, oswa kont lan pa aktif ankò. Ekri modpas ou genyen kounye a.'));
  }, (msg) => { const e = document.getElementById('anp-st'); if (e) e.textContent = msg; });
};
/* Mot de passe changé pendant que la personne est connectée : l'empreinte est retirée */
function fingerWatch() {
  if (!SESSION || !(window.UnieNative && UnieNative.fingerMatches)) return; const who = fingerWho(); const pw = fingerSecret(); if (!pw || FINGER.seen === who + '\n' + pw) return;
  FINGER.seen = who + '\n' + pw; if (!fingerOn()) return; let same = true; try { same = UnieNative.fingerMatches(who, pw); } catch (_e) { /* */ }
  if (!same) { fingerRemove(); toast(L2('Mot de passe changé : l’empreinte est désactivée. Réactivez-la dans « Mon profil ».', 'Modpas la chanje: anprent la dezaktive. Aktive l ankò nan « Pwofil mwen ».'), 'warn'); }
}

/* ---------- Activer, désactiver ---------- */
function fingerprintRow() {
  const s = fingerState(); if (s.lecteur === 'non' || !SESSION) return '';
  return '<div class="lis anr"><button data-act="fingerSet">' + ic('anp') + L2('Entrer avec l’empreinte', 'Antre ak anprent') + '<em>' + (fingerOn() ? L2('Activé', 'Aktive') : L2('Désactivé', 'Pa aktive')) + '</em>' + ic('ch') + '</button></div>';
}
ACTIONS.fingerSet = () => {
  const s = fingerState(); if (s.lecteur === 'non' || !SESSION) return; const on = fingerOn(); const li = (x) => '<li>' + x + '</li>';
  openModal({
    title: L2('Entrer avec l’empreinte', 'Antre ak anprent'), noCancel: true, noFocus: true,
    body: '<div class="ans"><div class="ani">' + ic('anp') + '</div>' + (on ? '<p class="asm wi">' + ic('check') + '<span>' + L2('Activé sur ce téléphone pour votre compte.', 'Li aktive sou telefòn sa a pou kont ou.') + '</span></p>' : s.lecteur === 'vide' ? '<p class="asm no">' + ic('warn') + '<span>' + L2('Aucune empreinte dans ce téléphone. Ajoutez-en une dans ses paramètres, puis revenez ici.', 'Pa gen anprent nan telefòn sa a. Ajoute youn nan paramèt telefòn nan, epi tounen isit la.') + '</span></p>' : '<p>' + L2('Posez le doigt une seule fois pour l’activer. Après, un seul contact ouvre votre compte.', 'Mete dwèt ou yon sèl fwa pou w aktive l. Apre sa, yon sèl touch ap louvri kont ou.') + '</p>') +
      '<ul>' + li(L2('Votre mot de passe est chiffré dans le téléphone. Seule l’empreinte peut l’ouvrir.', 'Modpas ou chifre nan telefòn nan. Se anprent lan sèl ki ka louvri l.')) + li(L2('L’application ne voit pas et ne garde pas votre empreinte.', 'Aplikasyon an pa wè anprent ou e li pa sere l.')) + li(L2('Votre mot de passe marche toujours.', 'Modpas ou toujou mache.')) + '</ul>' +
      (on ? '' : '<p class="asm no">' + ic('warn') + '<span>' + L2('Toute personne qui a son empreinte dans ce téléphone pourra ouvrir votre compte. Si vous partagez le téléphone, gardez le mot de passe.', 'Tout moun ki gen anprent yo nan telefòn sa a ap ka louvri kont ou. Si nou plizyè k ap sèvi ak telefòn nan, kite modpas la.') + '</span></p>') +
      (!on && s.compte ? '<p class="nt">' + L2('L’empreinte ouvre déjà le compte de ', 'Anprent la louvri kont ') + '<b>' + esc(fingerName(s.compte)) + '</b>' + L2('. Votre compte prendra sa place.', ' deja. Kont ou ap pran plas li.') + '</p>' : '') +
      (on ? '<button type="button" class="btn gwo" data-act="fingerDrop">' + L2('Désactiver l’empreinte', 'Dezaktive anprent la') + '</button>' : (s.lecteur === 'ok' ? '<button type="button" class="btn btn-accent gwo" data-act="fingerAdd">' + ic('anp') + L2('Activer', 'Aktive') + '</button>' : '') + '<button type="button" class="btn btn-link" data-close>' + L2('Garder le mot de passe', 'Kite modpas la') + '</button>') + '</div>',
  });
};
ACTIONS.fingerAdd = () => {
  const pw = fingerSecret(); closeModal(); if (!pw) { toast(L2('Déconnectez-vous, puis entrez votre mot de passe une fois.', 'Dekonekte, epi ekri modpas ou yon fwa.'), 'err'); return; }
  fingerCall('fingerEnable', [fingerWho(), pw, musoName(), L2('Posez le doigt pour activer', 'Mete dwèt ou pou w aktive l'), L2('Annuler', 'Anile')]);
};
ACTIONS.fingerDrop = () => { fingerRemove(); closeModal(); render(); toast(L2('Empreinte désactivée. Utilisez le mot de passe.', 'Anprent la dezaktive. Sèvi ak modpas ou.'), 'ok'); };
/* Après une connexion par mot de passe : proposée une seule fois à chaque personne */
function fingerAfterLogin() {
  const byFinger = FINGER.skip; FINGER.skip = false; FINGER.pwd = FINGER.other = false; FINGER.msg = ''; const s = fingerState(); const who = fingerWho(); const key = 'uniemuso-anprent-' + who;
  if (byFinger || s.lecteur !== 'ok' || s.compte || store.raw(key)) return;
  const wait = setInterval(() => { if (fingerWho() !== who) { clearInterval(wait); return; } if (document.getElementById('modal') || document.querySelector('.welcome')) return; clearInterval(wait); store.rawSet(key, '1'); ACTIONS.fingerSet(); }, 700);
}
