/* Estoraj (kòf chifre), sovgad, fòma */
'use strict';

const VAULT_KEY = 'vitality-inc-kof';
const OLD_DB_KEY = 'vitality-inc-db'; // vèsyon 1.0: done yo te an klè
let DB = null;
let HEAD = null; // tèt kòf la
let RAW = null; // kle done yo, sèlman pandan aplikasyon an louvri

const NB = () => window.VitalityNative || null;
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (_e) { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (_e) { return false; } };

function rawLoad() { return (NB() ? NB().loadData() : lsGet(VAULT_KEY)) || ''; }
function rawSave(text) {
  if (!NB()) { if (!lsSet(VAULT_KEY, text)) throw new Error('memwa a plen'); return; }
  const r = String(NB().saveData(text)); if (r.startsWith('ERR:')) throw new Error(r.slice(4));
}

/* Chak anrejistreman pran yon foto done yo touswit; ekriti a fèt youn apre lòt. */
let SAVING = Promise.resolve(); let SAVE_NO = 0; let SAVE_BAD = '';
function save(fromCloud) {
  if (!DB || !RAW) return false;
  if (!fromCloud && DB.cloud) DB.cloud.dirty = true;
  const snap = JSON.parse(JSON.stringify(DB)); const head = HEAD; const raw = RAW; const no = ++SAVE_NO;
  SAVING = SAVING.then(async () => {
    if (no < SAVE_NO && HEAD === head) return; // yon foto pi nèf ap tann deja
    try { rawSave(await sealVault(head, raw, snap)); SAVE_BAD = ''; } catch (e) { SAVE_BAD = e.message || 'erè'; toast('Done yo PA anrejistre: ' + SAVE_BAD + '. Fè yon sovgad kounye a.', true); }
  });
  if (!fromCloud) cloudSoon();
  clearTimeout(REMIND_T); REMIND_T = setTimeout(remind, 1500);
  return true;
}
let REMIND_T = null;
function remind() { if (DB && NB() && NB().scheduleAlarms) try { NB().scheduleAlarms(JSON.stringify(DB.settings.alarmHour < 0 ? [] : reminders(DB, today(), DB.settings.alarmHour))); } catch (_e) { /* san rapèl */ } }
/* Fè yon operasyon: si li echwe, anyen pa chanje (nou remete kopi a) */
function tx(fn) {
  const snap = JSON.stringify(DB);
  try { const r = fn(DB); save(); return r; } catch (e) { DB = JSON.parse(snap); throw e; }
}

/* PIN vèsyon 1.0 la (sèlman pou louvri ansyen done yo yon dènye fwa) */
async function hashPin(pin) {
  const b = await crypto.subtle.digest('SHA-256', textBytes('vitality-inc:' + pin));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}
function oldDb() { try { const d = JSON.parse(lsGet(OLD_DB_KEY) || 'null'); return d && d.v === 2 && d.books ? d : null; } catch (_e) { return null; } }

/* ---- Sovgad: menm kòf chifre a ---- */
function shared(db) { const o = clone(db); delete o.cloud; delete o.pin; return o; }
async function backupText() { return sealVault(HEAD, RAW, shared(DB)); }
function download(name, content, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: type || 'application/octet-stream' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/* Yon fichye pou moun nan: pataj sou telefòn, dosye sou Windows, telechajman nan navigatè */
function giveFile(name, content, type) {
  if (NB()) { const r = String(NB().shareFile(name, bytesB64(content instanceof Uint8Array ? content : textBytes(content)), type || 'application/octet-stream')); if (r.startsWith('ERR:')) toast(r.slice(4), true); return !r.startsWith('ERR:'); }
  download(name, content, type); return true;
}
async function exportBackup() {
  const text = await backupText();
  if (!giveFile('VITALITY-INC-sovgad-' + today() + '.vitality', text)) return;
  DB.lastBackup = new Date().toISOString(); save(true);
  toast('Sovgad la pare. Mete l yon kote ki an sekirite, deyò aparèy sa a.'); render();
}
/* Yon kopi otomatik chak jou nan dosye Documents (7 dènye jou yo) */
async function autoBackup() {
  if (!NB() || !NB().saveBackup || !DB || DB.autoBackup === today()) return;
  const r = String(NB().saveBackup('otomatik-' + ((new Date().getDay() + 6) % 7 + 1) + '.vitality', await backupText()));
  if (!r.startsWith('ERR:') && DB) { DB.autoBackup = today(); save(true); }
}
function readFileText(file) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(new Error('Fichye a pa ka li')); r.readAsText(file); }); }
/* Yon sovgad: { v } si li chifre, { db } si se vèsyon 1.0 an klè */
function parseBackup(text) {
  const v = readVault(text); if (v) return { v };
  let d = null; try { d = JSON.parse(text); } catch (_e) { /* pa JSON */ }
  if (d && d.v === 2 && d.books && d.books.INC && Array.isArray(d.books.INC.entries) && d.settings) return { db: d };
  throw new Error('Fichye sa a se pa yon sovgad VITALITY INC.');
}
function countEntries(db) { return Object.values(db.books || {}).reduce((t, b) => t + (b.entries || []).length, 0); }
async function importBackup(file) {
  try {
    const text = await readFileText(file); if (majFile(text)) return; const p = parseBackup(text); let db = p.db || null;
    if (p.v && p.v.head.id === HEAD.id) { try { db = await openVault(p.v, RAW); } catch (_e) { /* lòt kle */ } }
    if (db) { askReplace(db); return; }
    askText('Louvri sovgad la', 'Sovgad sa a fèt ak yon lòt modpas. Ekri modpas ou te genyen lè sa a, oswa kòd sekou li.', 'Louvri', async (pw) => {
      const k = await vaultKey(p.v, pw); if (!k) throw new Error('Modpas la pa bon pou sovgad sa a.'); askReplace(await openVault(p.v, k));
    });
  } catch (e) { toast(e.message || 'Fichye a pa bon', true); }
}
function askReplace(db) {
  confirmBox('Ranplase tout done yo?', 'Sovgad la gen ' + countEntries(db) + ' ekriti ak ' + ((db.vsm || {}).clients || []).length + ' MUSO. Done ki nan aplikasyon an kounye a (' + countEntries(DB) + ' ekriti, ' + DB.vsm.clients.length + ' MUSO) ap disparèt.', 'Wi, ranplase', () => {
    const cloud = DB.cloud; DB = migrateDb(db); if (cloud) DB.cloud = cloud; save(); toast('Sovgad la retabli.'); go('dash');
  });
}
/* Ti fennèt ki mande yon mo sekrè */
function askText(title, text, ok, fn) {
  modal({ title, body: '<p style="margin:0 0 12px;line-height:1.55">' + esc(text) + '</p><input class="in" style="width:100%" type="password" autocomplete="off" data-k="s">', ok, onOk: (ov, close) => {
    const b = $('[data-ok]', ov); b.disabled = true;
    fn($('[data-k=s]', ov).value).then(close, (e) => { b.disabled = false; modalErr(ov, e.message); }); return false;
  } });
}
function csv(name, rows) {
  const s = rows.map((r) => r.map((v) => { let x = v == null ? '' : String(v); if (/^[=+\-@\t]/.test(x) && isNaN(Number(x))) x = "'" + x; return /[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(';')).join('\r\n');
  giveFile(name + '.csv', '\uFEFF' + s, 'text/csv');
}

/* ---- Fòma ---- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function money(n, cur) {
  const v = r2(n); const neg = v < 0; const a = Math.abs(v);
  const s = a.toFixed(a % 1 ? 2 : 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return (neg ? '−' : '') + s + (cur === false ? '' : ' ' + (DB ? DB.settings.currency : 'HTG'));
}
function dfmt(s) { if (!s) return ''; const [y, m, d] = s.split('-'); return d + '/' + m + '/' + y; }
function dlong(s) { if (!s) return ''; return Number(s.slice(8, 10)) + ' ' + MONTHS[Number(s.slice(5, 7)) - 1] + ' ' + s.slice(0, 4); }
