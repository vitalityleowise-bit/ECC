/* =========================================================================
   Démarrage
   ========================================================================= */
document.addEventListener('submit', (e) => { if (!e.target.closest('#modal') && e.target.id !== 'lg-form') e.preventDefault(); });
function boot() {
  loadAll();
  restoreFromNative();
  if (!store.raw(KEYS.db)) { saveDB(); }
  try {
    const s = JSON.parse(store.raw(KEYS.session) || 'null');
    if (s && ((s.type === 'user' && USERS[s.id]) || (s.type === 'member' && getMember(s.code) && getMember(s.code).statut !== 'Inactif'))) SESSION = s;
  } catch (_e) { /* session ignorée */ }
  // Empreinte activée pour ce compte : elle (ou le mot de passe) ouvre l'application à chaque démarrage
  // La session gardée est effacée tout de suite : si l'empreinte est retirée ensuite, redémarrer ne doit pas ouvrir le compte
  if (SESSION && fingerLocks(SESSION)) { SESSION = null; try { localStorage.removeItem(KEYS.session); } catch (_e) { /* */ } }
  if (SESSION) STATE.page = currentRole() === 'membre' || currentRole() === 'comite' ? 'moncompte' : 'dashboard';
  render(); lockBoot();
  if (SESSION && typeof goOnline === 'function') goOnline();
  updateStarted();
  checkPendingImports();
  setInterval(checkAlarms, 30000); checkAlarms();
  // Une autre fenêtre ou l'application native a modifié les données
  window.addEventListener('storage', (e) => { if (e.key === KEYS.db) { loadAll(); ONLINE.state = null; PUB = null; if (!document.getElementById('modal')) render(); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
