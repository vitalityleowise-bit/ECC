/* Kòf la: tout done yo chifre (AES-256-GCM). Kle done yo (K) chwazi o aza;
   modpas la ak kòd sekou a chak louvri yon kopi K. San youn nan de sa yo, pèsonn pa ka li done yo.
   San DOM: teste ak node. */
'use strict';

const VAULT = { app: 'vitality-inc', format: 3, iter: 600000 };
const RECOVERY_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const bytesB64 = (u) => { const a = new Uint8Array(u); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); };
const b64Bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const randBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const textBytes = (s) => new TextEncoder().encode(s);

function newRecoveryCode() { return Array.from(randBytes(20)).map((x) => RECOVERY_ABC[x % 32]).join('').replace(/(.{4})(?=.)/g, '$1-'); }
function cleanRecovery(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

async function wrapKey(secret, salt, iter) {
  const base = await crypto.subtle.importKey('raw', textBytes(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function lockKey(raw, secret, iter) {
  const salt = randBytes(16); const iv = randBytes(12); const k = await wrapKey(secret, salt, iter);
  return { salt: bytesB64(salt), iv: bytesB64(iv), ct: bytesB64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, raw)) };
}
async function openKey(w, secret, iter) {
  const k = await wrapKey(secret, b64Bytes(w.salt), iter);
  try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Bytes(w.iv) }, k, b64Bytes(w.ct))); } catch (_e) { return null; }
}
const dataKey = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

/* head = { id, iter, pw, rc }: pati ki pa chanje chak fwa nou anrejistre */
async function newVault(password) {
  const raw = randBytes(32); const code = newRecoveryCode();
  const head = { id: bytesB64(randBytes(9)), iter: VAULT.iter, pw: await lockKey(raw, password, VAULT.iter), rc: await lockKey(raw, cleanRecovery(code), VAULT.iter) };
  return { head, raw, code };
}
async function sealVault(head, raw, obj) {
  const iv = randBytes(12);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: textBytes(VAULT.app + '|' + head.id) }, await dataKey(raw), textBytes(JSON.stringify(obj)));
  return JSON.stringify({ app: VAULT.app, format: VAULT.format, at: new Date().toISOString(), head, iv: bytesB64(iv), ct: bytesB64(ct) });
}
function readVault(text) {
  let v; try { v = JSON.parse(String(text).replace(/^\uFEFF/, '')); } catch (_e) { return null; }
  return v && v.app === VAULT.app && v.head && v.head.pw && v.iv && v.ct ? v : null;
}
async function openVault(v, raw) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Bytes(v.iv), additionalData: textBytes(VAULT.app + '|' + v.head.id) }, await dataKey(raw), b64Bytes(v.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
/* Modpas la oswa kòd sekou a → K, oswa null */
async function vaultKey(v, secret) {
  const s = String(secret || ''); const it = Math.min(5000000, Number(v.head.iter) || VAULT.iter);
  return (await openKey(v.head.pw, s, it)) || (cleanRecovery(s).length === 20 && v.head.rc ? openKey(v.head.rc, cleanRecovery(s), it) : null);
}

function weakPassword(p) {
  if (p.length < 8) return 'Modpas la dwe gen omwen 8 karaktè.';
  const x = p.toLowerCase();
  if (/^(.)\1+$/.test(x) || '01234567890123456789'.includes(x) || '98765432109876543210'.includes(x) || /^(vitality|password|modpas|qwerty|azerty)[\d!@#. -]*$/.test(x)) return 'Modpas sa a twò fasil pou devine.';
  return '';
}
