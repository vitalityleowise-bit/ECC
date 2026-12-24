/* Anliy: yon kopi kòf chifre a sou Firebase prive pwopriyetè a. Google wè sèlman chif, pa done yo.
   Yon sèl moun, plizyè aparèy. Si 2 aparèy chanje ansanm, aplikasyon an mande kiyès pou kenbe. */
'use strict';

const CLOUD_PART = 700000;
const CLOUD = { busy: false, timer: null, ask: false, token: '', until: 0 };
/* Tèks ki sou sit Firebase la (firebaseConfig) → { apiKey, projectId } */
function parseFirebase(text) {
  const g = (k) => { const m = new RegExp('["\']?' + k + '["\']?\\s*:\\s*["\']([^"\']+)["\']').exec(String(text)); return m ? m[1].trim() : ''; };
  const c = { apiKey: g('apiKey'), projectId: g('projectId') };
  if (!/^[\w-]{20,}$/.test(c.apiKey) || !/^[a-z0-9-]{4,40}$/.test(c.projectId)) throw new Error('Mwen pa jwenn apiKey ak projectId nan tèks sa a. Kopye tout blòk firebaseConfig la.');
  return c;
}
async function cloudFetch(url, opt) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 30000); let r;
  try { r = await fetch(url, Object.assign({ signal: ctl.signal, cache: 'no-store', credentials: 'omit' }, opt)); } catch (_e) { throw Object.assign(new Error('Pa gen Entènèt'), { offline: true }); } finally { clearTimeout(t); }
  const j = await r.json().catch(() => ({})); if (r.ok) return j; const e = j.error || (Array.isArray(j) && j[0] && j[0].error) || {}; throw Object.assign(new Error(e.message || 'Erè ' + r.status), { http: r.status, code: e.message || '', st: e.status || '' });
}
const authUrl = (c, p) => (c.authHost || 'https://identitytoolkit.googleapis.com') + '/v1/accounts:' + p + '?key=' + encodeURIComponent(c.apiKey);
const tokenUrl = (c) => (c.tokenHost || 'https://securetoken.googleapis.com') + '/v1/token?key=' + encodeURIComponent(c.apiKey);
const docRoot = (c) => 'projects/' + c.projectId + '/databases/(default)/documents';
const storeUrl = (c, p) => (c.storeHost || 'https://firestore.googleapis.com') + '/v1/' + docRoot(c) + p;
const docName = (c, id) => docRoot(c) + '/vitality/' + c.uid + '/kopi/' + id;

async function cloudLogin(c, password) {
  try { const j = await cloudFetch(authUrl(c, 'signInWithPassword'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: c.email, password, returnSecureToken: true }) }); c.uid = j.localId; c.refresh = j.refreshToken; CLOUD.token = j.idToken; CLOUD.until = Date.now() + (Number(j.expiresIn) - 120) * 1000; return c; } catch (e) {
    if (e.offline) throw e; const m = e.code || '';
    throw new Error(/INVALID|NOT_FOUND|MISSING/.test(m) ? 'Imèl oswa modpas Firebase la pa bon.' : /TOO_MANY/.test(m) ? 'Twòp esè. Tann kèk minit.' : /CONFIGURATION|OPERATION/.test(m) ? 'Aktive « Email/Password » nan Authentication sou sit Firebase la.' : 'Firebase refize: ' + m);
  }
}
async function cloudToken(c) {
  if (CLOUD.token && Date.now() < CLOUD.until) return CLOUD.token;
  try { const j = await cloudFetch(tokenUrl(c), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(c.refresh) }); c.refresh = j.refresh_token || c.refresh; CLOUD.token = j.id_token; CLOUD.until = Date.now() + (Number(j.expires_in) - 120) * 1000; return CLOUD.token; } catch (e) { if (e.offline) throw e; throw Object.assign(new Error('Koneksyon anliy lan fini. Konekte ankò nan Paramèt.'), { relog: true }); }
}
const cloudHdr = async (c) => ({ Authorization: 'Bearer ' + await cloudToken(c), 'Content-Type': 'application/json' });
/* { rev, parts, at, upd } oswa null si sèvè a vid */
async function cloudHead(c) {
  try { const j = await cloudFetch(storeUrl(c, '/vitality/' + c.uid + '/kopi/tet'), { headers: await cloudHdr(c) }); const f = j.fields || {}; return { rev: Number(f.rev.integerValue), parts: Number(f.parts.integerValue), at: f.at.stringValue, dev: (f.dev || {}).stringValue || '', wid: (f.wid || {}).stringValue || '', upd: j.updateTime }; } catch (e) { if (e.http === 404) return null; if (e.http === 403) throw new Error('Règ Firebase yo pa bon. Kole règ ki nan Paramèt yo.'); throw e; }
}
async function cloudRead(c, h) {
  const names = []; for (let i = 0; i < h.parts; i++) names.push(docName(c, 'p' + i));
  const j = await cloudFetch(storeUrl(c, ':batchGet'), { method: 'POST', headers: await cloudHdr(c), body: JSON.stringify({ documents: names }) });
  const m = {}; j.forEach((x) => { if (x.found) m[x.found.name.split('/').pop()] = x.found.fields; });
  let s = ''; for (let i = 0; i < h.parts; i++) { const f = m['p' + i]; if (!f || Number(f.rev.integerValue) !== h.rev) throw new Error('Kopi anliy lan ap chanje. Eseye ankò.'); s += f.t.stringValue; }
  const v = readVault(s); if (!v) throw new Error('Kopi anliy lan pa ka li.'); return v;
}
/* Tout pati yo ekri ansanm, epi sèlman si pèsonn pa t ekri anvan nou */
async function cloudWrite(c, text, h, dev, wid) {
  const rev = (h ? h.rev : 0) + 1; const parts = []; for (let i = 0; i < text.length; i += CLOUD_PART) parts.push(text.slice(i, i + CLOUD_PART));
  const w = parts.map((t, i) => ({ update: { name: docName(c, 'p' + i), fields: { rev: { integerValue: String(rev) }, t: { stringValue: t } } } }));
  for (let i = parts.length; h && i < h.parts; i++) w.push({ delete: docName(c, 'p' + i) });
  w.push({ update: { name: docName(c, 'tet'), fields: { rev: { integerValue: String(rev) }, parts: { integerValue: String(parts.length) }, at: { stringValue: new Date().toISOString() }, dev: { stringValue: dev }, wid: { stringValue: wid || '' } } }, currentDocument: h ? { updateTime: h.upd } : { exists: false } });
  await cloudFetch(storeUrl(c, ':commit'), { method: 'POST', headers: await cloudHdr(c), body: JSON.stringify({ writes: w }) }); return rev;
}
const deviceName = () => { const u = navigator.userAgent; return /Android/.test(u) ? 'telefòn' : /Windows/.test(u) ? 'òdinatè' : 'navigatè'; };

function cloudSoon(ms) { clearTimeout(CLOUD.timer); if (DB && DB.cloud) CLOUD.timer = setTimeout(cloudSync, ms == null ? 3000 : ms); }
async function cloudSync() {
  const c = DB && DB.cloud; if (!c || !c.refresh || CLOUD.busy || CLOUD.ask) return; CLOUD.busy = true;
  // DB ka ranplase pandan n ap tann (operasyon ki echwe, aplikasyon ki fèmen): toujou reli DB.cloud
  const now = () => (DB && DB.cloud && DB.cloud.uid === c.uid && DB.cloud.projectId === c.projectId ? DB.cloud : null);
  try {
    const h = await cloudHead(c); let k = now(); if (!k) return;
    if (h && h.rev !== k.rev && h.wid && h.wid === k.sent) { k.rev = h.rev; save(true); } // se nou menm ki te voye l, men repons lan te pèdi
    if (h && h.rev !== k.rev) {
      const v = await cloudRead(c, h); k = now(); if (!k) return;
      if (k.dirty) cloudConflict(v, h); else if ($('.ov')) cloudSoon(5000); else await cloudTake(v, h, true); // yon fòm louvri: tann li fini
    } else if (k.dirty || !h) {
      k.sent = uid(); const mine = k.sent; save(true); await SAVING; if (!now()) return;
      const before = JSON.stringify(shared(DB)); const rev = await cloudWrite(c, await sealVault(HEAD, RAW, shared(DB)), h, deviceName(), mine); k = now(); if (!k) return;
      k.rev = rev; k.last = new Date().toISOString(); if (JSON.stringify(shared(DB)) === before) k.dirty = false; else cloudSoon(); save(true);
    } else k.last = new Date().toISOString();
    if (now()) { now().err = ''; majCheck(); }
  } catch (e) { const k = now(); if (k) { if (['FAILED_PRECONDITION', 'ABORTED', 'ALREADY_EXISTS'].includes(e.st)) cloudSoon(1500); else { k.err = e.message; if (e.relog) k.refresh = ''; if (!e.offline) cloudSoon(120000); } } } finally { CLOUD.busy = false; if (DB) cloudPaint(); }
}
/* Pran kopi ki anliy lan sou aparèy sa a */
async function cloudTake(v, h, auto) {
  let db; let raw = RAW;
  try { db = await openVault(v, raw); } catch (_e) { cloudOtherKey(v, h); return; }
  if (!DB) return; if (auto && DB.cloud.dirty) { cloudConflict(v, h); return; }
  const c = DB.cloud; DB = migrateDb(db); c.rev = h.rev; c.last = new Date().toISOString(); c.dirty = false; DB.cloud = c; HEAD = v.head; save(true);
  if (!$('.ov')) render(); toast('Done ki te anliy yo antre.');
}
function cloudOtherKey(v, h) {
  if (CLOUD.ask) return; CLOUD.ask = true;
  const m = modal({ title: 'Yon lòt kòf anliy', body: '<p style="margin:0 0 12px;line-height:1.55">Done ki anliy yo te fèt ak yon lòt modpas. Pou w pran yo sou aparèy sa a, ekri modpas sa a. Done ki sou aparèy sa a ap ranplase.</p><input class="in" type="password" data-k="s" style="width:100%">', ok: 'Pran done anliy yo', onOk: (ov, close) => {
    vaultKey(v, $('[data-k=s]', ov).value).then(async (k) => { if (!k) throw new Error('Modpas la pa bon.'); if (typeof fingerOff === 'function') fingerOff(); RAW = k; HEAD = v.head; await cloudTake(v, h); CLOUD.ask = false; close(); }).catch((e) => modalErr(ov, e.message)); return false;
  } });
  $$('[data-x]', m.el).forEach((b) => b.addEventListener('click', () => { CLOUD.ask = false; if (DB && DB.cloud) DB.cloud.err = 'Gen yon lòt kòf anliy'; }));
}
function cloudConflict(v, h) {
  if (CLOUD.ask) return; CLOUD.ask = true;
  const when = (s) => { const d = new Date(s); return dfmt(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const m = modal({ title: '2 aparèy chanje ansanm', foot: '<button class="btn" data-k2="me">Kenbe sa ki isit la</button><button class="btn pri" data-k2="net">Pran sa ki anliy</button>', body: '<p style="margin:0;line-height:1.6">Ou te travay sou aparèy sa a san Entènèt, epi yon lòt aparèy (' + esc(h.dev || '?') + ') te voye chanjman ' + when(h.at) + '. Chwazi kiyès pou kenbe. Lòt kopi a ap sere nan yon sovgad pou w pa pèdi anyen.</p>' });
  $('.x', m.el).remove();
  $$('[data-k2]', m.el).forEach((b) => b.addEventListener('click', async () => {
    if (!DB) { CLOUD.ask = false; m.close(); return; } b.disabled = true;
    try {
      const net = b.dataset.k2 === 'net'; const name = 'VITALITY-INC-anvan-chwa-' + today() + '.vitality';
      if (!giveFile(name, net ? await backupText() : JSON.stringify(v))) throw new Error('Sovgad la pa fèt, anyen pa chanje.');
      m.close(); CLOUD.ask = false; if (net) await cloudTake(v, h); else { DB.cloud.rev = h.rev; save(); }
      cloudSoon(300);
    } catch (e) { b.disabled = false; modalErr(m.el, e.message); }
  }));
}
function cloudState() {
  const c = DB.cloud; if (!c) return 'Pa anliy';
  if (c.err) return c.err; if (c.dirty) return 'Chanjman ap tann pou yo ale'; return c.last ? 'Tout done yo anliy' : 'Ap konekte…';
}
function cloudPaint() { const e = $('#cl-state'); if (e && DB) { e.textContent = cloudState(); e.className = 'tag ' + (DB.cloud && (DB.cloud.err || DB.cloud.dirty) ? 'open' : 'paid'); } }
const CLOUD_RULES = ["rules_version = '2';", 'service cloud.firestore {', '  match /databases/{db}/documents {', '    match /vitality/{uid}/kopi/{pati} {', '      allow read, write: if request.auth != null && request.auth.uid == uid;', '    }', '  }', '}'].join('\n');
window.addEventListener('online', () => cloudSoon(500));
document.addEventListener('visibilitychange', () => { if (!document.hidden) cloudSoon(800); });
setInterval(() => { if (!document.hidden) cloudSoon(0); }, 180000);
