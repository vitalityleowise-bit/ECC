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

/* ---------- Identifiant du trésorier ----------
   Le compte s'appelle toujours « admin » à l'intérieur (rôles, empreinte, serveur) ; à l'écran, seul l'identifiant choisi est accepté.
   SHA-256 calculé ici : le même résultat partout, même là où le navigateur ne fournit pas crypto.subtle. */
function sha256(txt) {
  const rot = (x, n) => (x >>> n) | (x << (32 - n)); const K = []; const H = []; const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let n = 2; K.length < 64; n++) { let prime = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { prime = false; break; } if (prime) { if (H.length < 8) H.push(frac(Math.sqrt(n))); K.push(frac(Math.cbrt(n))); } }
  const b = [...new TextEncoder().encode(txt)]; const bits = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(bits / 2 ** (8 * i)) & 255);
  for (let p = 0; p < b.length; p += 64) {
    const w = []; for (let i = 0; i < 64; i++) { if (i < 16) w[i] = (b[p + i * 4] << 24) | (b[p + i * 4 + 1] << 16) | (b[p + i * 4 + 2] << 8) | b[p + i * 4 + 3]; else { const x = w[i - 15]; const y = w[i - 2]; w[i] = (w[i - 16] + (rot(x, 7) ^ rot(x, 18) ^ (x >>> 3)) + w[i - 7] + (rot(y, 17) ^ rot(y, 19) ^ (y >>> 10))) | 0; } }
    let [a, c, d, e, f, g, h, k] = H;
    for (let i = 0; i < 64; i++) { const t1 = (k + (rot(f, 6) ^ rot(f, 11) ^ rot(f, 25)) + ((f & g) ^ (~f & h)) + K[i] + w[i]) | 0; const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0; }
    [a, c, d, e, f, g, h, k].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
const ADMIN_ID = typeof PRIVATE_ADMIN_ID === 'string' ? PRIVATE_ADMIN_ID : '';
/* Ce que la personne a tapé -> compte réel ; null si « admin » n'est plus accepté */
function loginName(typed) {
  if (!ADMIN_ID) return typed; const v = typed.toLowerCase().replace(/\s/g, '');
  if (sha256('MUSO|id|' + v) === ADMIN_ID) return 'admin'; return v === 'admin' ? null : typed;
}
function accountLabel(id) { return id === 'admin' && ADMIN_ID ? L2('Compte du trésorier', 'Kont trezorye a') : id; }
