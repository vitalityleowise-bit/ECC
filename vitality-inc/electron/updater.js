'use strict';
/* Mise à jour de la page sans réinstaller le programme (même principe que Updater.java sur Android) :
   signature ECDSA P-256 vérifiée à l'arrivée et à chaque démarrage, retour à la page d'origine après trois démarrages ratés. */
const { app } = require('electron');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SHELL = 1;
const MAX = 30 * 1024 * 1024;
const PUBLIC_KEY = crypto.createPublicKey({ key: Buffer.from('MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEMhNkwphbUHYruhnf1rTEo8cTXb1Nu7ixYIShJJ5S7CGa1+ikYH/SKl8QgJPWrtgvCje34lTAVwSSzjG/e+y0Vg==', 'base64'), format: 'der', type: 'spki' });
const file = () => path.join(app.getPath('userData'), 'maj-page.bin');
const memoFile = () => path.join(app.getPath('userData'), 'maj.json');
let page = null;
let head = null;

function memo(change) {
  let m = { essais: 0, refus: '' };
  try { m = Object.assign(m, JSON.parse(fs.readFileSync(memoFile(), 'utf8'))); } catch (_e) { /* première fois */ }
  if (change) { Object.assign(m, change); fs.writeFileSync(memoFile(), JSON.stringify(m)); }
  return m;
}
function compare(a, b) {
  const x = a.split('.').map(Number); const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0) ? -1 : 1;
  return 0;
}
function signed(v, coque, html, sig) {
  const hex = crypto.createHash('sha256').update(html).digest('hex');
  return crypto.verify('sha256', Buffer.from('VITALITY-INC-MAJ|' + v + '|' + coque + '|' + hex), PUBLIC_KEY, Buffer.from(String(sig), 'base64'));
}
function drop() { page = null; head = null; try { fs.unlinkSync(file()); } catch (_e) { /* */ } }
function pick() {
  page = null; head = null; if (!fs.existsSync(file())) return;
  try {
    const all = fs.readFileSync(file()); const cut = all.indexOf(10); const h = JSON.parse(all.subarray(0, cut).toString('utf8')); const html = all.subarray(cut + 1);
    if (compare(h.v, app.getVersion()) <= 0 || h.coque > SHELL || !signed(h.v, h.coque, html, h.sig)) { drop(); return; }
    const m = memo(); if (m.essais >= 3) { drop(); memo({ refus: h.v, essais: 0 }); return; }
    memo({ essais: m.essais + 1 }); page = html; head = h;
  } catch (_e) { drop(); }
}
function open(v, coque, sig, gz) {
  if (!/^\d{1,4}(\.\d{1,4}){1,3}$/.test(String(v))) throw new Error('version');
  if (!(Number(coque) <= SHELL)) throw new Error('coque');
  const html = zlib.gunzipSync(Buffer.from(String(gz), 'base64'), { maxOutputLength: MAX });
  if (!signed(v, coque, html, sig)) throw new Error('signature');
  return html;
}
function check(v, coque, sig, gz) { try { open(v, coque, sig, gz); return 'ok'; } catch (e) { return 'ERR:' + e.message; } }
function install(v, coque, sig, gz) {
  try {
    const html = open(v, coque, sig, gz);
    if (compare(v, app.getVersion()) <= 0 || (head && compare(v, head.v) <= 0)) return 'ERR:ancienne';
    if (memo().refus === v) return 'ERR:refus';
    fs.writeFileSync(file() + '.tmp', Buffer.concat([Buffer.from(JSON.stringify({ v, coque, sig }) + '\n'), html])); fs.renameSync(file() + '.tmp', file());
    memo({ essais: 0 }); return 'ok';
  } catch (e) { return 'ERR:' + e.message; }
}
function state() {
  let prete = ''; try { const all = fs.readFileSync(file()); prete = JSON.parse(all.subarray(0, all.indexOf(10)).toString('utf8')).v; } catch (_e) { /* */ }
  return JSON.stringify({ coque: SHELL, apk: app.getVersion(), prete, refus: memo().refus });
}
function current() { return page ? JSON.stringify(Object.assign({}, head, { data: zlib.gzipSync(page).toString('base64') })) : ''; }

module.exports = { page: () => page, pick, ok: () => memo({ essais: 0 }), check, install, state, current };
