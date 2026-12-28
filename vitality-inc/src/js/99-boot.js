/* Demaraj: kreye kòf la, louvri l (modpas, kòd sekou, anprent), fèmen poukont li */
'use strict';

/* ---- Fèmen otomatik ---- */
let IDLE_T = null; let HID_AT = 0;
function armIdle() { clearTimeout(IDLE_T); if (DB) IDLE_T = setTimeout(lockNow, (DB.settings.lockMin || 5) * 60000); }
['click', 'keydown', 'touchstart', 'scroll'].forEach((ev) => document.addEventListener(ev, armIdle, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) HID_AT = Date.now(); else if (DB && HID_AT && Date.now() - HID_AT > (DB.settings.lockMin || 5) * 60000) lockNow(); });
function lockNow() { DB = null; RAW = null; HEAD = null; CHAT = []; FILTER = null; BOOKC = HQ; STATE = { page: 'dash', param: null }; CLOUD.token = ''; CLOUD.ask = false; clearTimeout(IDLE_T); clearTimeout(CLOUD.timer); $$('.ov').forEach((o) => o.remove()); const p = $('#print'); if (p) p.remove(); const t = $('#toast'); if (t) t.remove(); if (MAJ.ready && !SAVE_BAD) { lockBox('<p>Nouvo vèsyon an ap louvri…</p>'); SAVING.then(() => (SAVE_BAD ? showOpen() : majApi().updateRestart())); return; } showOpen(); }
const showLock = lockNow;

/* ---- Esè: 5, apre sa 1 → 15 minit ---- */
const TRY_KEY = 'vitality-inc-ese';
const tries = () => { try { return JSON.parse(lsGet(TRY_KEY)) || { n: 0, until: 0 }; } catch (_e) { return { n: 0, until: 0 }; } };
function tryWait() { const w = Math.min(tries().until - Date.now(), 15 * 60000); return w > 0 ? Math.ceil(w / 60000) : 0; }
function tryBad() { const t = tries(); t.n++; if (t.n >= 5) t.until = Date.now() + Math.min(15, Math.pow(2, t.n - 5)) * 60000; lsSet(TRY_KEY, JSON.stringify(t)); return t.n >= 5 ? 'Twòp esè. Tann ' + tryWait() + ' minit.' : 'Modpas la pa bon.' + (t.n >= 3 ? ' Rete ' + (5 - t.n) + ' esè.' : ''); }

/* ---- Anprent: telefòn nan sere kle done yo, dwèt la sèl ki louvri l ---- */
const FINGER_ID = 'pwopriyete';
function fingerState() { try { return NB() && NB().fingerState ? JSON.parse(NB().fingerState()) : { lecteur: 'non', compte: '' }; } catch (_e) { return { lecteur: 'non', compte: '' }; } }
function fingerOff() { try { if (NB() && NB().fingerClear) NB().fingerClear(); } catch (_e) { /* */ } }
function fingerOn() { if (fingerState().lecteur === 'vide') { toast('Pa gen anprent nan telefòn nan. Ajoute youn nan paramèt telefòn nan.', true); return; } NB().fingerEnable(FINGER_ID, bytesB64(RAW), 'Antre ak anprent', 'Mete dwèt ou pou aktive l', 'Anile'); }
window.onVitalityAnprent = async (o) => {
  const msg = { annule: '', bloque: 'Twòp esè ak anprent. Ekri modpas ou.', change: 'Gen yon dwèt ki ajoute oswa retire nan telefòn nan. Ekri modpas ou, epi aktive anprent lan ankò.', absent: 'Anprent pa disponib. Ekri modpas ou.', retire: 'Anprent lan retire. Ekri modpas ou.', erreur: 'Anprent lan pa mache. Ekri modpas ou.' }[o.rezilta];
  if (o.etap === 'enable') { if (o.rezilta === 'ok') toast('Anprent lan aktive'); else if (msg) toast(msg, true); if (DB) render(); return; }
  if (DB) return; if (o.rezilta !== 'ok') { if (msg) lockErr(msg); if (o.rezilta !== 'annule' && o.rezilta !== 'bloque') { const b = $('#lk-f'); if (b && !fingerState().compte) b.remove(); } return; }
  try { await enter(readVault(rawLoad()), b64Bytes(o.mo)); } catch (_e) { fingerOff(); lockErr('Anprent lan pa louvri done yo ankò. Ekri modpas ou.'); }
};

/* ---- Ekran yo ---- */
function lockBox(inner) { $('#app').innerHTML = '<div class="lock"><div class="lock-box">' + markSvg(62) + '<h1>VITALITY <span>INC.</span></h1>' + inner + '</div></div>'; }
function lockErr(m) { const e = $('#lk-err'); if (e) { e.textContent = m; e.classList.remove('hide'); } }
const ERR = '<div id="lk-err" class="err hide" role="alert"></div>';
const pwIn = (id, label, ac) => '<label class="f"><span>' + label + '</span><input class="in" id="' + id + '" type="password" autocomplete="' + (ac || 'off') + '"></label>';
function lockForm(fn) { $('#lk').addEventListener('submit', async (ev) => { ev.preventDefault(); const b = $('button[type=submit]', ev.target); if (b.disabled) return; b.disabled = true; const t = b.textContent; b.textContent = 'Yon ti moman…'; try { await fn(); } catch (e) { lockErr(e.message || String(e)); } if (b.isConnected) { b.disabled = false; b.textContent = t; } }); }

async function enter(v, raw) {
  const db = await openVault(v, raw); DB = migrateDb(db); RAW = raw; HEAD = v.head; lsSet(TRY_KEY, null); STATE = { page: 'dash', param: null }; armIdle(); render(); cloudSoon(400); remind(); setTimeout(autoBackup, 4000);
}
function showOpen() {
  const v = readVault(rawLoad()); if (!v) { if (rawLoad()) return showBroken(); return showWelcome(); }
  const f = !!fingerState().compte;
  lockBox('<form id="lk">' + ERR + pwIn('p1', 'Modpas', 'current-password') + '<button class="btn pri" type="submit">Louvri</button></form>' + (f ? '<button class="btn" id="lk-f">' + ic('finger') + 'Antre ak anprent</button>' : '') + '<button class="lnk" id="lk-r">Mwen bliye modpas la</button>');
  lockForm(async () => { const w = tryWait(); if (w) throw new Error('Twòp esè. Tann ' + w + ' minit.'); const k = await vaultKey(v, $('#p1').value); if (!k) { $('#p1').value = ''; throw new Error(tryBad()); } await enter(v, k); });
  const ask = () => NB().fingerUnlock('VITALITY INC.', 'Mete dwèt ou pou louvri', 'Modpas'); if (f) { $('#lk-f').addEventListener('click', ask); if (!document.hidden) setTimeout(() => { if (!DB && $('#lk-f')) ask(); }, 350); }
  $('#lk-r').addEventListener('click', () => showRecover(v));
}
function showRecover(v) {
  lockBox('<form id="lk"><p>Ekri kòd sekou 20 lèt ak chif ou te sere a, epi chwazi yon nouvo modpas.</p>' + ERR + '<label class="f"><span>Kòd sekou</span><input class="in code" id="rc" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"></label>' + pwIn('p1', 'Nouvo modpas', 'new-password') + pwIn('p2', 'Repete l', 'new-password') + '<button class="btn pri" type="submit">Chanje modpas la</button></form><button class="lnk" id="lk-b">Tounen</button>');
  $('#lk-b').addEventListener('click', showOpen);
  lockForm(async () => { const w = tryWait(); if (w) throw new Error('Twòp esè. Tann ' + w + ' minit.'); if (cleanRecovery($('#rc').value).length !== 20) throw new Error('Kòd sekou a gen 20 lèt ak chif.'); const p = newPwd(); const k = await vaultKey(v, $('#rc').value); if (!k) { tryBad(); throw new Error('Kòd sekou a pa bon.'); } await enter({ ...v, head: v.head }, k); await setPassword(p); toast('Modpas la chanje'); });
}
function newPwd() { const p = $('#p1').value; const w = weakPassword(p); if (w) throw new Error(w); if (p !== $('#p2').value) throw new Error('2 modpas yo pa menm.'); return p; }
function showBroken() {
  lockBox('<p>Fichye done yo pa ka li. Pa enstale aplikasyon an ankò. Retabli dènye sovgad ou.</p>' + ERR + '<label class="btn pri">Chwazi yon sovgad<input type="file" id="rs" hidden></label>'); bindRestore();
}
function showWelcome() {
  const old = oldDb();
  lockBox('<p>Matris la, sèvis li yo ak MUSO yo, chak ak pwòp kontabilite li.</p>' + ERR + '<button class="btn pri" id="w-new">' + (old ? 'Kontinye ak done mwen yo' : 'Kòmanse') + '</button><label class="btn">Mwen gen yon sovgad<input type="file" id="rs" hidden></label><button class="btn" id="w-net">Mwen gen done anliy</button>');
  $('#w-new').addEventListener('click', () => (old && old.pin ? showOldPin(old) : showCreate(old))); $('#w-net').addEventListener('click', showJoin); bindRestore();
}
function showOldPin(old) {
  lockBox('<form id="lk"><p>Ekri kòd PIN ansyen vèsyon an yon dènye fwa.</p>' + ERR + pwIn('p1', 'Kòd PIN') + '<button class="btn pri" type="submit">Kontinye</button></form><button class="lnk" id="lk-b">Tounen</button>');
  $('#lk-b').addEventListener('click', showWelcome); lockForm(async () => { const w = tryWait(); if (w) throw new Error('Tann ' + w + ' minit.'); if (await hashPin($('#p1').value.trim()) !== old.pin) { tryBad(); throw new Error('Kòd la pa bon.'); } showCreate(old); });
}
function bindRestore() {
  $('#rs').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const text = await readFileText(f); if (majFile(text)) return; const p = parseBackup(text); if (p.db) { showCreate(p.db); return; } showRestore(p.v); } catch (er) { lockErr(er.message); } });
}
/* Yon sovgad oswa yon kopi anliy: li gen pwòp modpas li deja */
function showRestore(v, cloud) {
  lockBox('<form id="lk"><p>' + (cloud ? 'Done yo jwenn. ' : 'Sovgad la bon. ') + 'Ekri modpas VITALITY INC. ou te genyen an, oswa kòd sekou a.</p>' + ERR + pwIn('p1', 'Modpas', 'current-password') + '<button class="btn pri" type="submit">Louvri</button></form><button class="lnk" id="lk-b">Tounen</button>');
  $('#lk-b').addEventListener('click', showWelcome); lockForm(async () => { const w = tryWait(); if (w) throw new Error('Twòp esè. Tann ' + w + ' minit.'); const k = await vaultKey(v, $('#p1').value); if (!k) throw new Error(tryBad()); await openVault(v, k); await enter(v, k); if (cloud) DB.cloud = cloud; save(true); await SAVING; if (cloud) cloudSoon(300); });
}
function showCreate(db) {
  lockBox('<form id="lk"><p>Chwazi yon modpas. Se li ki fèmen tout done yo.</p>' + ERR + pwIn('p1', 'Modpas (8 karaktè oswa plis)', 'new-password') + pwIn('p2', 'Repete l', 'new-password') + '<button class="btn pri" type="submit">Kontinye</button></form><button class="lnk" id="lk-b">Tounen</button>');
  $('#lk-b').addEventListener('click', showWelcome);
  lockForm(async () => { const first = db ? migrateDb(clone(db)) : newDb(); if (!db && PRIVATE_DEFAULTS) { Object.assign(first.settings.vsm.contact, PRIVATE_DEFAULTS.vsm || {}); first.settings.vsm.lastApp = PRIVATE_DEFAULTS.lastApp || ''; }
    const n = await newVault(newPwd()); showCode(n.code, async () => {
    rawSave(await sealVault(n.head, n.raw, first)); await openVault(readVault(rawLoad()), n.raw); lsSet(OLD_DB_KEY, null); await enter(readVault(rawLoad()), n.raw); }); });
}
/* Kòd sekou a montre yon sèl fwa: moun nan dwe reekri 4 dènye karaktè yo */
function showCode(code, next) {
  lockBox('<form id="lk"><p>Men <b>kòd sekou</b> ou. Si ou bliye modpas la, se li sèl ki ka louvri done yo. Ekri l sou papye, sere l yon kote ki an sekirite.</p><div class="rcode">' + code.split('-').map((x) => '<span>' + x + '</span>').join('') + '</div><button class="lnk" type="button" id="cp">Kopye kòd la</button>' + ERR + '<label class="f"><span>Ekri 4 dènye karaktè yo pou konfime</span><input class="in code" id="cc" maxlength="4" autocomplete="off" autocapitalize="characters"></label><button class="btn pri" type="submit">Mwen ekri l, kontinye</button></form>');
  $('#cp').addEventListener('click', () => { copyText(code); $('#cp').textContent = 'Kopye'; }); lockForm(async () => { if (cleanRecovery($('#cc').value) !== code.slice(-4)) throw new Error('4 karaktè yo pa bon. Gade kòd ou ekri a.'); await next(); });
}
function showJoin() {
  lockBox('<form id="lk"><p>' + (ownFirebase() ? 'Mete menm imèl ak modpas Firebase ou te mete sou lòt aparèy la.' : 'Kole menm firebaseConfig la, epi antre ak kont Firebase prive w.') + '</p>' + ERR + cloudFields(null) + '<button class="btn pri" type="submit">Chèche done yo</button></form><button class="lnk" id="lk-b">Tounen</button>');
  $('#lk-b').addEventListener('click', showWelcome); lockForm(async () => { const x = formVals($('#lk')); const c = parseFirebase(x.cfg); c.email = x.em; await cloudLogin(c, x.cp); const h = await cloudHead(c); if (!h) throw new Error('Pa gen done anliy sou kont sa a.'); const v = await cloudRead(c, h); c.rev = h.rev; c.dirty = false; c.last = new Date().toISOString(); showRestore(v, c); });
}

/* ---- Chanje modpas / kòd sekou ---- */
async function setPassword(p) { HEAD = Object.assign({}, HEAD, { pw: await lockKey(RAW, p, HEAD.iter) }); save(); await SAVING; if (SAVE_BAD) throw new Error(SAVE_BAD); }
function changePassword() {
  modal({ title: 'Chanje modpas la', ok: 'Chanje l', body: pwIn('o1', 'Modpas kounye a', 'current-password') + '<div style="height:12px"></div>' + pwIn('p1', 'Nouvo modpas (8 karaktè oswa plis)', 'new-password') + '<div style="height:12px"></div>' + pwIn('p2', 'Repete l', 'new-password') + '<p class="muted" style="margin-bottom:0">Kòd sekou a pa chanje. Ansyen sovgad yo toujou louvri ak ansyen modpas la.</p>', onOk: (ov, close) => {
    const b = $('[data-ok]', ov); b.disabled = true; (async () => { const w = tryWait(); if (w) throw new Error('Tann ' + w + ' minit.'); if (!(await openKey(HEAD.pw, $('#o1').value, HEAD.iter))) throw new Error(tryBad()); await setPassword(newPwd()); lsSet(TRY_KEY, null); toast('Modpas la chanje'); close(); })().catch((e) => { b.disabled = false; modalErr(ov, e.message); }); return false;
  } });
}
function newRecovery() {
  askText('Nouvo kòd sekou', 'Ansyen kòd la p ap mache ankò sou nouvo done yo. Ekri modpas ou pou kontinye.', 'Kontinye', async (pw) => {
    const w = tryWait(); if (w) throw new Error('Tann ' + w + ' minit.'); if (!(await openKey(HEAD.pw, pw, HEAD.iter))) throw new Error(tryBad()); lsSet(TRY_KEY, null); const code = newRecoveryCode(); const rc = await lockKey(RAW, cleanRecovery(code), HEAD.iter);
    showCode(code, async () => { HEAD = Object.assign({}, HEAD, { rc }); save(); await SAVING; if (SAVE_BAD) throw new Error(SAVE_BAD); render(); toast('Nouvo kòd sekou a anrejistre'); });
  });
}
window.addEventListener('unhandledrejection', (e) => { console.error('[VITALITY]', e.reason); if (DB) toast((e.reason && e.reason.message) || 'Gen yon erè', true); });

/* Bouton « tounen » Android la: '1' si nou jere l isit la, '' pou soti nan aplikasyon an */
window.onVitalityBack = () => {
  const o = $$('.ov').pop(); if (o) { const x = $('.x', o); if (x) x.click(); return '1'; }
  const sd = $('#side'); if (sd && sd.classList.contains('open')) { sd.classList.remove('open'); return '1'; }
  if (!DB) { const b = $('#lk-b'); if (b) { b.click(); return '1'; } return ''; }
  if (STATE.page === 'dash') return ''; go({ client: 'clients', ticket: 'support', svc: 'services' }[STATE.page] || 'dash'); return '1';
};
function boot() { showOpen(); majStarted(); }
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
