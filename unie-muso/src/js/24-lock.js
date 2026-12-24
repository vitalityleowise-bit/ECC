/* =========================================================================
   Fermeture automatique : après quelques minutes sans toucher l'application, elle demande le mot de passe
   ou l'empreinte. La session reste ouverte derrière l'écran : les envois et les notifications continuent,
   et un formulaire commencé n'est pas perdu.
   ========================================================================= */
const LOCK = { on: false, at: Date.now(), kept: 0, bad: 0, until: 0 };
const LOCK_KEY = 'uniemuso-femen'; const LOCK_SEEN = 'uniemuso-denye-touche'; const LOCK_MIN = 'uniemuso-femen-apre'; const LOCK_CHOICES = [2, 5, 15, 30];
function lockMinutes() { const n = +store.raw(LOCK_MIN); return LOCK_CHOICES.includes(n) ? n : 5; }
function lockTouch() {
  if (LOCK.on || !SESSION) return; const now = Date.now(); if (lockDue(now)) { lockShow(); return; }
  LOCK.at = now; if (now - LOCK.kept > 10000) { LOCK.kept = now; store.rawSet(LOCK_SEEN, String(now)); }
}
/* Heure reculée sur le téléphone : on ferme aussi */
function lockDue(now) { const d = now - LOCK.at; return d >= lockMinutes() * 60000 || d < -60000; }
function lockCheck() { if (SESSION && !LOCK.on && lockDue(Date.now())) lockShow(); else if (!SESSION && LOCK.on) lockHide(); }
function lockHide() { LOCK.on = false; LOCK.bad = 0; LOCK.at = LOCK.kept = Date.now(); store.rawSet(LOCK_KEY, ''); store.rawSet(LOCK_SEEN, String(LOCK.at)); document.body.classList.remove('femen'); const e = document.getElementById('femen'); if (e) e.remove(); }
function lockShow() {
  if (!SESSION || document.getElementById('femen')) return; LOCK.on = true; store.rawSet(LOCK_KEY, '1'); if (document.activeElement) document.activeElement.blur();
  const m = currentMember(); const f = fingerState(); const byFinger = f.lecteur === 'ok' && fingerLocks(SESSION);
  const d = document.createElement('div'); d.id = 'femen'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', L2('Application fermée', 'Aplikasyon an fèmen'));
  d.innerHTML = '<form class="fmf" novalidate>' + logoImg('fml') + (m ? avatar(m) : '') + '<h2>' + esc(currentName()) + '</h2><p>' + L2('Vous étiez absent un moment. Entrez à nouveau.', 'Gen yon ti tan ou pa la. Antre ankò.') + '</p>' +
    (byFinger ? '<button type="button" class="btn btn-accent gwo" data-lk="anp">' + ic('anp') + L2('Entrer avec l’empreinte', 'Antre ak anprent') + '</button>' : '') +
    '<label for="lk-pwd">' + t('login_pwd') + '</label><div class="pwd-row"><input id="lk-pwd" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off"><button type="button" class="btn" data-lk="show">' + t('show') + '</button></div>' +
    '<div class="login-error" id="lk-err" role="alert"></div><button type="submit" class="btn ' + (byFinger ? '' : 'btn-primary ') + 'gwo">' + L2('Entrer', 'Antre') + '</button><button type="button" class="btn btn-link" data-lk="out">' + L2('Ce n’est pas moi : changer de compte', 'Se pa mwen: chanje kont') + '</button></form>';
  document.body.append(d); document.body.classList.add('femen');
  d.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); lockTry(document.getElementById('lk-pwd').value); });
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lk]'); if (!b) return; const p = document.getElementById('lk-pwd');
    if (b.dataset.lk === 'show') p.type = p.type === 'password' ? 'text' : 'password';
    else if (b.dataset.lk === 'anp') ACTIONS.fingerGo();
    else { closeModal(); logout(); lockHide(); }
  });
  if (byFinger && !document.hidden) setTimeout(() => { if (LOCK.on) ACTIONS.fingerGo(); }, 300); else if (!byFinger && !matchMedia('(pointer:coarse)').matches) document.getElementById('lk-pwd').focus();
}
function lockSay(x) { const e = document.getElementById('lk-err'); if (e) e.textContent = x; }
function lockOpen() { lockHide(); if (SESSION && !document.getElementById('modal') && !uiBusy()) render(); }
function lockTry(pwd) {
  const wait = Math.ceil((LOCK.until - Date.now()) / 1000); if (wait > 0) { lockSay(L2('Trop d’essais. Attendez ' + wait + ' secondes.', 'Ou eseye twòp fwa. Tann ' + wait + ' segonn.')); return; }
  const good = fingerSecret(); if (good && pwd === good) { lockOpen(); return; }
  LOCK.bad++; if (LOCK.bad % 5 === 0) LOCK.until = Date.now() + 60000; const p = document.getElementById('lk-pwd'); if (p) p.value = '';
  lockSay(L2('Mot de passe incorrect. S’il a été changé, touchez « changer de compte », puis connectez-vous.', 'Modpas la pa bon. Si yo te chanje l, peze « chanje kont », epi konekte.'));
}
/* Réponse du lecteur d'empreinte pendant la fermeture */
function lockFinger(r) {
  if (r.rezilta === 'annule') return;
  if (r.rezilta === 'ok' && r.compte === fingerWho() && r.mo && r.mo === fingerSecret()) { lockOpen(); return; }
  lockSay(r.rezilta === 'change' ? FINGER_CHANGED() : r.rezilta === 'bloque' ? FINGER_BLOCKED() : L2('L’empreinte n’a pas marché. Entrez votre mot de passe.', 'Anprent la pa mache. Ekri modpas ou.'));
}
function lockBoot() {
  if (!SESSION) { store.rawSet(LOCK_KEY, ''); return; }
  const at = +store.raw(LOCK_SEEN); if (at) LOCK.at = LOCK.kept = at; if (store.raw(LOCK_KEY) === '1' || lockDue(Date.now())) lockShow(); else lockTouch();
}
['pointerdown', 'keydown', 'wheel', 'touchmove', 'input'].forEach((e) => document.addEventListener(e, lockTouch, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden) lockCheck(); else if (SESSION && !LOCK.on) store.rawSet(LOCK_SEEN, String(LOCK.at)); });
setInterval(lockCheck, 5000);

/* Réglage : la durée, sur cet appareil */
function lockRow() { return SESSION ? '<div class="lis anr"><button data-act="lockSet">' + ic('anp') + L2('Fermer toute seule', 'Fèmen poukont li') + '<em>' + lockMinutes() + ' min</em>' + ic('ch') + '</button></div>' : ''; }
ACTIONS.lockSet = () => openModal({
  title: L2('Fermer toute seule', 'Fèmen poukont li'), noCancel: true, noFocus: true,
  body: '<p>' + L2('Si vous ne touchez pas l’application, elle demande votre mot de passe ou votre empreinte après :', 'Si ou pa touche aplikasyon an, l ap mande modpas ou oswa anprent ou apre:') + '</p>' + LOCK_CHOICES.map((n) => '<button type="button" class="btn gwo' + (n === lockMinutes() ? ' btn-accent' : '') + '" data-act="lockPick" data-id="' + n + '">' + n + L2(' minutes', ' minit') + '</button>').join('') +
    '<p class="nt">' + L2('Les notifications continuent d’arriver.', 'Notifikasyon yo ap kontinye rive.') + '</p>',
});
ACTIONS.lockPick = (n) => { store.rawSet(LOCK_MIN, String(n)); closeModal(); render(); };
