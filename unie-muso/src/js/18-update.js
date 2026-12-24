/* =========================================================================
   Mises à jour automatiques de l'application, sans réinstaller l'APK ni le programme Windows.
   1. L'éditeur prépare un fichier signé (make-update.js). 2. Le trésorier l'essaie sur son appareil, puis l'envoie
   à tous (Firestore : maj/info + morceaux). 3. Chaque appareil le reçoit, la partie native vérifie la signature,
   et la nouvelle page s'ouvre seule. Personne, même avec le mot de passe du trésorier, ne peut envoyer une page non signée.
   ========================================================================= */
const UPDATE = { info: null, ready: '', busy: false, hidden: 0, unsub: null };
const UPDATE_PART = 700000;
function newerVersion(a, b) { const x = String(a).split('.').map(Number); const y = String(b).split('.').map(Number); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; }
function canUpdate() { return !!(window.UnieNative && UnieNative.updateInstall); }
function updateState() { try { return JSON.parse(UnieNative.updateState()); } catch (_e) { return { coque: 0, apk: '', prete: '', refus: '' }; } }
const UPDATE_ERR = {
  signature: ['Ce fichier n’est pas une vraie mise à jour UNIE-MUSO.', 'Fichye sa a se pa yon vrè mizajou UNIE-MUSO.'],
  coque: ['Cette version demande une nouvelle installation (APK ou Windows).', 'Vèsyon sa a mande yon nouvo enstalasyon (APK oswa Windows).'],
  ancienne: ['Cet appareil a déjà cette version, ou une plus récente.', 'Aparèy sa a gen vèsyon sa a deja, oswa youn ki pi nouvo.'],
  refus: ['Cette version n’a pas démarré sur cet appareil. Demandez une version corrigée.', 'Vèsyon sa a pa t rive louvri sou aparèy sa a. Mande yon vèsyon ki korije.'],
};
function updateErr(r) { const k = String(r).replace('ERR:', ''); return L2(...(UPDATE_ERR[k] || ['La mise à jour n’a pas pu être enregistrée.', 'Mizajou a pa rive anrejistre.'])); }

/* ---------- Tous les appareils : réception ---------- */
function watchUpdates() {
  if (UPDATE.unsub) { UPDATE.unsub(); UPDATE.unsub = null; }
  UPDATE.unsub = ONLINE.fs.collection('maj').doc('info').onSnapshot((d) => { if (d.exists && !d.metadata.fromCache) { UPDATE.info = d.data(); fetchUpdate(); if (STATE.page === 'parametres' && !document.getElementById('modal')) render(); } }, () => {});
  ONLINE.unsub.push(() => { if (UPDATE.unsub) { UPDATE.unsub(); UPDATE.unsub = null; } });
}
async function fetchUpdate() {
  const f = UPDATE.info; if (!f || UPDATE.busy || !(canUpdate() || webUpdates()) || !newerVersion(f.v, APP_VERSION)) return;
  const s = canUpdate() ? updateState() : await webState(); if (s.refus === f.v) return;
  if (s.prete && !newerVersion(f.v, s.prete)) { updateReady(s.prete); return; }
  if (f.coque > s.coque) { UPDATE.shell = true; return; }
  UPDATE.busy = true;
  try {
    let gz = ''; for (let i = 0; i < f.n; i++) { const d = await ONLINE.fs.collection('maj').doc(f.v + '_' + i).get({ source: 'server' }); if (!d.exists) throw new Error('morceau'); gz += d.data().data; }
    const r = canUpdate() ? UnieNative.updateInstall(f.v, f.coque, f.sig, gz) : await webInstall(f, gz);
    if (r === 'ok') updateReady(f.v); else console.warn('[UNIE-MUSO] mise à jour refusée', r);
  } catch (e) { console.warn('[UNIE-MUSO] mise à jour reportée', e && e.message); setTimeout(() => { if (ONLINE.who) fetchUpdate(); }, 120000); } finally { UPDATE.busy = false; }
}
function updateReady(v) { UPDATE.ready = v; if (SESSION && !document.getElementById('modal')) showNotice(); }
/* Rien d'ouvert ni d'écrit en cours, et rien à envoyer : la page peut se rouvrir sans gêner personne */
function updateQuiet() {
  if (document.getElementById('modal') || document.querySelector('.welcome') || SLIP.img || SLIP.m) return false;
  if ([...document.querySelectorAll('#content input[type=text],#content input:not([type]),#content textarea')].some((e) => e.value !== e.defaultValue)) return false;
  return !ONLINE.pushing && !(SESSION && ONLINE.who && pendingCount(true));
}
function applyUpdate() { if (!UPDATE.ready) return; if (!canUpdate()) { window.location.reload(); return; } persistNative(); UnieNative.updateRestart(); }
/* Retour dans l'application après cinq minutes : la version prête s'ouvre toute seule */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { UPDATE.hidden = Date.now(); return; }
  if (UPDATE.ready && Date.now() - UPDATE.hidden > 300000 && updateQuiet()) applyUpdate();
});
function updateNotice() {
  return UPDATE.ready && !HIDDEN.has('maj' + UPDATE.ready) ? [{ k: 'maj' + UPDATE.ready, ti: L2('Nouvelle version prête', 'Nouvo vèsyon an pare'), tx: L2('Touchez pour l’ouvrir maintenant. Sinon, elle s’ouvrira seule la prochaine fois.', 'Peze pou w louvri l kounye a. Sinon, l ap louvri poukont li pwochen fwa.'), open: applyUpdate }] : [];
}
/* Après l'ouverture d'une nouvelle version */
function updateStarted() {
  if (canUpdate()) try { UnieNative.updateOk(); } catch (_e) { /* */ }
  webStart();
  const k = 'uniemuso-version'; const old = store.raw(k); if (old === APP_VERSION) return; store.rawSet(k, APP_VERSION);
  if (old && newerVersion(APP_VERSION, old)) setTimeout(() => toast(L2('Application mise à jour : version ', 'Aplikasyon an mizajou: vèsyon ') + APP_VERSION, 'ok'), 1200);
}

/* ---------- Fichier de mise à jour (trésorier) ---------- */
function updateFile(text) {
  let p; try { p = JSON.parse(text); } catch (_e) { return false; } if (!p || p.kind !== 'mizajou') return false;
  if (!canUpdate()) { toast(L2('Ouvrez ce fichier dans l’application Android ou Windows.', 'Louvri fichye sa a nan aplikasyon Android oswa Windows la.'), 'err'); return true; }
  const bad = UnieNative.updateCheck(p.version, p.coque, p.sig, p.data); if (bad !== 'ok') { toast(updateErr(bad), 'err'); return true; }
  if (p.version === APP_VERSION && isAdmin()) { UPDATE.pack = { v: p.version, coque: p.coque, sig: p.sig, data: p.data }; ACTIONS.majAsk(); return true; }
  openModal({
    title: L2('Mise à jour ', 'Mizajou ') + p.version, noCancel: true, noFocus: true,
    body: '<p>' + L2('Vous avez la version ', 'Ou gen vèsyon ') + '<b>' + APP_VERSION + '</b>.</p>' + (p.note ? '<p data-raw>' + esc(L2(p.note.fr || '', p.note.kr || p.note.fr || '')) + '</p>' : '') +
      '<p class="nt">' + (isAdmin() ? L2('Elle s’ouvre d’abord sur votre appareil. Vérifiez-la, puis envoyez-la à tout le monde.', 'L ap louvri sou aparèy pa w anvan. Gade si l mache byen, epi voye l bay tout moun.') : L2('Vos données restent sur cet appareil.', 'Done ou yo ap rete sou aparèy la.')) + '</p>' +
      '<button type="button" class="btn btn-accent gwo" data-act="majHere">' + L2('Ouvrir la nouvelle version', 'Louvri nouvo vèsyon an') + '</button>',
  });
  UPDATE.file = p; return true;
}
ACTIONS.majPick = () => pickFile('', (f) => { const r = new FileReader(); r.onload = () => { if (!updateFile(String(r.result))) toast(updateErr('signature'), 'err'); }; r.readAsText(f); });
ACTIONS.majHere = () => {
  const p = UPDATE.file; if (!p) return; const r = UnieNative.updateInstall(p.version, p.coque, p.sig, p.data); closeModal();
  if (r !== 'ok' && !(r === 'ERR:ancienne' && updateState().prete === p.version)) { toast(updateErr(r), 'err'); return; }
  UPDATE.ready = p.version; applyUpdate();
};
/* Version en service ici, pas encore envoyée : on la propose au trésorier */
function updateToSend() { return canUpdate() && isAdmin() && ONLINE.who && (UPDATE.pack || updateState().prete === APP_VERSION) && newerVersion(APP_VERSION, UPDATE.info ? UPDATE.info.v : '0'); }
ACTIONS.majAsk = () => openModal({
  title: L2('Envoyer la version ', 'Voye vèsyon ') + APP_VERSION, noCancel: true, noFocus: true,
  body: '<p>' + L2('Elle marche bien sur votre appareil ? Tous les téléphones et PC la recevront seuls, avec Internet.', 'Èske li mache byen sou aparèy pa w? Tout telefòn ak PC yo ap resevwa l poukont yo, lè yo gen Entènèt.') + '</p><button type="button" class="btn btn-accent gwo" data-act="majSend">' + L2('Envoyer à tout le monde', 'Voye l bay tout moun') + '</button><button type="button" class="btn gwo" data-close>' + L2('Pas encore', 'Poko') + '</button>',
});
ACTIONS.majSend = async (_i, el) => {
  if (!isAdmin() || !ONLINE.who) { toast(L2('Connectez-vous d’abord avec Internet.', 'Konekte ak Entènèt anvan.'), 'err'); return; }
  let p = UPDATE.pack; if (!p) try { p = JSON.parse(UnieNative.updateCurrent()); } catch (_e) { p = null; } if (!p || p.v !== APP_VERSION) { toast(updateErr(''), 'err'); return; }
  el.disabled = true; el.textContent = L2('Envoi…', 'L ap ale…'); const col = ONLINE.fs.collection('maj'); const n = Math.ceil(p.data.length / UPDATE_PART);
  try {
    for (let i = 0; i < n; i++) await withTimeout(col.doc(p.v + '_' + i).set({ v: p.v, i, data: p.data.slice(i * UPDATE_PART, (i + 1) * UPDATE_PART) }), 90000);
    await withTimeout(col.doc('info').set({ v: p.v, coque: p.coque, sig: p.sig, n, at: firebase.firestore.FieldValue.serverTimestamp() }), 30000);
    const old = await col.get(); await Promise.all(old.docs.filter((d) => d.id !== 'info' && d.data().v !== p.v).map((d) => d.ref.delete()));
    closeModal(); render(); toast(L2('Version envoyée. Chaque appareil la prendra seul.', 'Vèsyon an ale. Chak aparèy ap pran l poukont li.'), 'ok');
  } catch (e) { el.disabled = false; el.textContent = L2('Réessayer', 'Eseye ankò'); toast(/permission-denied/.test(e.code || '') ? L2('Publiez d’abord les nouvelles règles dans Firebase.', 'Pibliye nouvo règ yo nan Firebase anvan.') : errText(e), 'err'); }
};
/* Paramètres > En ligne */
function updatePanel() {
  if (!canUpdate()) return ''; const f = UPDATE.info; const s = updateToSend(); const kv = (a, b) => '<div class="kr2"><span>' + a + '</span><b>' + b + '</b></div>';
  return '<section class="panel pad maj"><h2>' + L2('Mises à jour', 'Mizajou') + '</h2><div class="kt">' + kv(L2('Cet appareil', 'Aparèy sa a'), APP_VERSION) + kv(L2('Envoyée à tout le monde', 'Vèsyon tout moun resevwa'), f ? esc(f.v) : L2('aucune', 'poko genyen')) + '</div>' +
    (s ? '<button class="btn btn-accent gwo" data-act="majAsk">' + L2('Envoyer la version ', 'Voye vèsyon ') + APP_VERSION + L2(' à tout le monde', ' bay tout moun') + '</button>' : '') +
    '<button class="btn gwo" data-act="majPick">' + L2('Ouvrir un fichier de mise à jour', 'Louvri yon fichye mizajou') + '</button><p class="nt">' + L2('« Dernière connexion des membres » montre la version de chacun.', '« Dènye fwa manm yo konekte » montre vèsyon chak moun.') + '</p></section>';
}
