/* =========================================================================
   Protection des accès : essais limités, mots de passe trop faciles refusés,
   et mot de passe « admin » d'origine refusé sur un appareil qui a reçu des données du serveur.
   ========================================================================= */
const TRY_KEY = 'uniemuso-ese'; const TRY_MAX = 5; const TRY_WAIT = 60000;
/* Le compteur reste sur l'appareil : fermer l'application ne le remet pas à zéro. Attente : 1, 2, 4, 8 puis 15 minutes. */
function tryWait() { const o = store.get(TRY_KEY, {}); const ms = (o.until || 0) - Date.now(); return ms > 0 ? Math.min(Math.ceil(ms / 1000), 900) : 0; }
function tryBad() {
  const o = store.get(TRY_KEY, {}); o.n = (o.n || 0) + 1;
  if (o.n % TRY_MAX === 0) o.until = Date.now() + Math.min(900000, TRY_WAIT * 2 ** (o.n / TRY_MAX - 1));
  store.set(TRY_KEY, o);
}
function tryClear() { store.set(TRY_KEY, {}); }
function tryMsg(s) { const m = Math.ceil(s / 60); return s > 90 ? L2('Trop d’essais. Attendez ' + m + ' minutes.', 'Ou eseye twòp fwa. Tann ' + m + ' minit.') : L2('Trop d’essais. Attendez ' + s + ' secondes.', 'Ou eseye twòp fwa. Tann ' + s + ' segonn.'); }
/* « admin » ne sert qu'à la première installation, sur un appareil vide ou jamais mis en ligne */
function firstPwdClosed(key) { return key === 'admin' && USERS.admin.pwd === 'admin' && !!(syncState().scope || legacyState()); }
/* Raison du refus, ou '' si le mot de passe est assez solide */
function pwdWeak(p, m) {
  const v = String(p || '').toLowerCase(); const flat = (s) => String(s || '').toLowerCase().trim();
  if (v.length < 6) return L2('Mot de passe trop court : 6 caractères au minimum.', 'Modpas la twò kout: mete omwen 6 karaktè.');
  const easy = /^(.)\1+$/.test(v) || '01234567890'.includes(v) || '09876543210'.includes(v) || ['azerty', 'qwerty', 'password', 'modpas', 'motdepasse', 'uniemuso', 'unie-muso', 'admin1', 'admin123'].includes(v);
  if (easy || (m && [m.code, m.nom, m.prenom, String(m.telephone || '').replace(/\D/g, '')].some((x) => flat(x) && flat(x) === v))) return L2('Mot de passe trop facile à deviner (code, nom, téléphone ou suite de chiffres).', 'Modpas sa a twò fasil pou devine (kòd, non, telefòn oswa chif ki suiv).');
  return '';
}
/* Vrai si le changement est accepté ; un mot de passe déjà en place ne bloque pas les autres corrections */
function pwdAccept(p, old, m) { if (!p || p === old) return true; const why = pwdWeak(p, m); if (why) toast(why, 'err'); return !why; }
