/* Estoraj lokal, sovgad, PIN, fòma */
'use strict';

const DB_KEY = 'vitality-inc-db';
let DB = null;

function loadDb() {
  try { const raw = localStorage.getItem(DB_KEY); DB = raw ? migrateDb(JSON.parse(raw)) : newDb(); } catch (_e) { DB = newDb(); }
  return DB;
}
function save() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); } catch (_e) { toast('Pa ka anrejistre: memwa a plen. Fè yon sovgad.', true); return false; }
  return true;
}
/* Fè yon operasyon: si li echwe, anyen pa chanje (nou remete kopi a) */
function tx(fn) {
  const snap = JSON.stringify(DB);
  try { const r = fn(DB); save(); return r; } catch (e) { DB = JSON.parse(snap); throw e; }
}

/* ---- PIN ---- */
async function hashPin(pin) {
  const s = 'vitality-inc:' + pin;
  try {
    if (window.crypto && crypto.subtle) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
    }
  } catch (_e) { /* pa gen crypto.subtle */ }
  let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 'f' + (h >>> 0).toString(16);
}

/* ---- Sovgad ---- */
function download(name, content, type) {
  const blob = new Blob([content], { type: type || 'application/octet-stream' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function exportBackup() {
  DB.lastBackup = new Date().toISOString(); save();
  download('VITALITY-INC-sovgad-' + today() + '.vitality', JSON.stringify(DB, null, 1), 'application/json');
  toast('Sovgad la telechaje. Mete l yon kote ki an sekirite.');
}
function importBackup(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (!d || !Array.isArray(d.entries) || !d.settings) throw new Error('Fichye a pa yon sovgad VITALITY INC.');
      confirmBox('Ranplase tout done yo?', 'Done ki nan aplikasyon an kounya ap ranplase pa sovgad la (' + (d.entries.length) + ' ekriti). Fè yon sovgad anvan si w pa sèten.', 'Wi, ranplase', () => {
        DB = migrateDb(d); save(); toast('Sovgad la retabli.'); go('dash');
      });
    } catch (e) { toast(e.message || 'Fichye a pa bon', true); }
  };
  rd.readAsText(file);
}
function csv(name, rows) {
  const s = rows.map((r) => r.map((v) => { const x = v == null ? '' : String(v); return /[;"\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(';')).join('\r\n');
  download(name + '.csv', '﻿' + s, 'text/csv;charset=utf-8');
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
