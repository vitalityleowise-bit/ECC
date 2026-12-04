/* Koòdone: navigasyon, modal, fòm, tablo, enpresyon, grafik */
'use strict';

const IC = {
  dash: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
  muso: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>',
  inv: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8M9 9h3"/>',
  pay: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  aff: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  cash: '<path d="M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.6 5 3 5 1.3 5 3.2-2.2 3.3-5 3.3-5-1.4-5-3.3"/>',
  book: '<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11M8 8h6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  scale: '<path d="M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0zM8 21h8"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>',
  bs: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h9"/>',
  tree: '<path d="M4 4h6v6H4zM14 14h6v6h-6zM7 10v7h7M14 7h6"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  svc: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};
function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IC[n] || '') + '</svg>'; }

const PAGES = {};
let STATE = { page: 'dash', param: null };
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

let BOOKC = HQ;
function BK() { return DB.books[BOOKC] || DB.books[HQ]; }
const ACC_PAGES = [['cash', 'cash', 'Antre ak soti'], ['journal', 'list', 'Jounal'], ['ledger', 'book', 'Gran liv'], ['trial', 'scale', 'Balans'], ['pnl', 'chart', 'Kont rezilta'], ['bs', 'bs', 'Bilan'], ['accounts', 'tree', 'Plan kontab']];
function navHtml() {
  const isAcc = ACC_PAGES.some((x) => x[0] === STATE.page);
  const it = (id, icon, label, param, book) => {
    const on = book ? isAcc && BOOKC === book : STATE.page === id && (!param || STATE.param === param);
    return '<a data-go="' + id + '"' + (param ? ' data-param="' + esc(param) + '"' : '') + (book ? ' data-book="' + book + '"' : '') + ' class="' + (on ? 'on' : '') + '">' + ic(icon) + '<span>' + esc(label) + '</span></a>';
  };
  return '<div class="brand"><div class="brand-mark">V</div><div><b>' + esc(DB.settings.company) + '</b><small>JESYON · KONTABILITE</small></div></div>' +
    '<nav class="nav"><div class="nav-h"><i style="background:#fff"></i>' + esc(DB.settings.company) + '</div>' +
    it('dash', 'dash', 'Tablo bò jeneral') + it('services', 'svc', 'Sèvis yo') + it('cash', 'book', 'Kontabilite INC', null, HQ) +
    DB.services.filter((s) => s.active !== false).map((s) => '<div class="nav-h"><i style="background:' + s.color + '"></i>' + esc(s.name) + '</div>' +
      (s.type === 'muso' ? it('vsm', 'chart', 'Apèsi') + it('clients', 'muso', 'MUSO ki adere yo') + it('invoices', 'inv', 'Fakti') + it('payments', 'pay', 'Peman resevwa') + it('affiliates', 'aff', 'Afilyasyon')
        : it('svc', 'chart', 'Apèsi', s.code)) + it('cash', 'book', 'Kontabilite ' + (s.short || s.code), null, s.code)).join('') +
    '<div class="nav-h">Sistèm</div>' + it('settings', 'cog', 'Paramèt ak sovgad') + '</nav>' +
    '<div class="side-foot">Vèsyon ' + APP_VERSION + '<br>' + backupHint() + '<button data-act="lock">Fèmen (PIN)</button></div>';
}
/* Ba anlè paj kontabilite yo: chwazi antite a + rapò a */
function accBar() {
  const ents = [[HQ, DB.settings.company]].concat(DB.services.map((s) => [s.code, s.name]));
  return '<div class="row mb" style="gap:8px"><span class="muted" style="font-weight:700;font-size:12px">LIV KONTAB:</span>' + ents.map(([c, n]) => '<button class="btn sm' + (c === BOOKC ? ' pri' : '') + '" data-go="' + STATE.page + '" data-book="' + c + '">' + esc(n) + '</button>').join('') + '</div>' +
    '<div class="tabs">' + ACC_PAGES.map(([id, , l]) => '<button data-go="' + id + '" data-book="' + BOOKC + '" class="' + (STATE.page === id ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
}
function backupHint() {
  if (!DB.lastBackup) return '<span style="color:var(--gold-2)">Ou poko janm fè sovgad</span>';
  const days = Math.floor((Date.now() - Date.parse(DB.lastBackup)) / 864e5);
  return days > 7 ? '<span style="color:var(--gold-2)">Dènye sovgad: ' + days + ' jou</span>' : 'Dènye sovgad: ' + (days ? days + ' jou' : 'jodi a');
}

function go(page, param) { STATE = { page, param: param == null ? null : param }; render(); window.scrollTo(0, 0); }
function render() {
  const p = PAGES[STATE.page] || PAGES.dash;
  const app = $('#app');
  app.innerHTML = '<div class="app"><aside class="side" id="side">' + navHtml() + '</aside><main class="main"><header class="top"><button class="burger" data-act="menu">' + ic('menu') + '</button><div><div class="crumb">' + esc(p.crumb ? p.crumb() : '') + '</div><h1>' + esc(p.title()) + '</h1></div><div class="sp"></div><div class="row" id="top-act"></div></header><section class="page" id="page"></section></main></div>';
  try { p.render($('#page'), $('#top-act')); } catch (e) { $('#page').innerHTML = '<div class="err">Erè: ' + esc(e.message) + '</div>'; console.error(e); }
}
document.addEventListener('click', (ev) => {
  const g = ev.target.closest('[data-go]');
  if (g) { ev.preventDefault(); if (g.dataset.book) BOOKC = g.dataset.book; go(g.dataset.go, g.dataset.param || null); return; }
  const a = ev.target.closest('[data-act]');
  if (a && a.dataset.act === 'menu') { $('#side').classList.toggle('open'); return; }
  if (a && a.dataset.act === 'lock') { showLock(); return; }
  const side = $('#side'); if (side && side.classList.contains('open') && !ev.target.closest('#side')) side.classList.remove('open');
});

/* ---- Toast ---- */
let toastT = null;
function toast(msg, bad) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; t.style.display = 'block';
  clearTimeout(toastT); toastT = setTimeout(() => { t.style.display = 'none'; }, 3200);
}

/* ---- Modal ---- */
function modal(o) {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = '<div class="modal' + (o.wide ? ' wide' : '') + '"><div class="modal-h"><h2>' + esc(o.title) + '</h2><button class="x" data-x>×</button></div><div class="modal-b">' + (o.body || '') + '</div>' +
    (o.foot === false ? '' : '<div class="modal-f">' + (o.foot || '<button class="btn" data-x>Anile</button><button class="btn pri" data-ok>' + esc(o.ok || 'Anrejistre') + '</button>') + '</div>') + '</div>';
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) close(); });
  ov.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  const okBtn = ov.querySelector('[data-ok]');
  if (okBtn && o.onOk) okBtn.addEventListener('click', () => {
    const errEl = ov.querySelector('.err'); if (errEl) errEl.remove();
    try { if (o.onOk(ov, close) !== false) close(); } catch (e) { const d = document.createElement('div'); d.className = 'err'; d.textContent = e.message || String(e); ov.querySelector('.modal-b').prepend(d); ov.querySelector('.modal').scrollTop = 0; }
  });
  if (o.onRender) o.onRender(ov, close);
  const first = ov.querySelector('input:not([type=hidden]),select,textarea'); if (first) setTimeout(() => { if (!ov.contains(document.activeElement)) first.focus(); }, 30);
  return { el: ov, close };
}
function confirmBox(title, text, ok, fn) {
  modal({ title, body: '<p style="margin:0;line-height:1.55">' + esc(text) + '</p>', ok, onOk: () => { fn(); } });
}

/* Fòm jenerik. Chan: {k, label, type, opts:[[v,l]], val, req, help, full, min, step} */
function fieldHtml(f) {
  const v = f.val == null ? '' : f.val;
  let input;
  if (f.type === 'select') input = '<select class="in" data-k="' + f.k + '">' + f.opts.map(([ov, ol]) => '<option value="' + esc(ov) + '"' + (String(ov) === String(v) ? ' selected' : '') + '>' + esc(ol) + '</option>').join('') + '</select>';
  else if (f.type === 'textarea') input = '<textarea class="in" rows="3" data-k="' + f.k + '">' + esc(v) + '</textarea>';
  else if (f.type === 'check') input = '<label class="row" style="font-weight:600"><input type="checkbox" data-k="' + f.k + '"' + (v ? ' checked' : '') + '> ' + esc(f.text || '') + '</label>';
  else if (f.type === 'html') return '<div class="f full">' + f.html + '</div>';
  else input = '<input class="in" data-k="' + f.k + '" type="' + (f.type || 'text') + '" value="' + esc(v) + '"' + (f.step ? ' step="' + f.step + '"' : f.type === 'number' ? ' step="any"' : '') + (f.min != null ? ' min="' + f.min + '"' : '') + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.type === 'number' ? ' inputmode="decimal"' : '') + '>';
  return '<label class="f' + (f.full ? ' full' : '') + '"><span>' + esc(f.label) + (f.req ? ' *' : '') + '</span>' + input + (f.help ? '<small>' + esc(f.help) + '</small>' : '') + '</label>';
}
function formVals(root) {
  const v = {};
  $$('[data-k]', root).forEach((el) => { v[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value.trim(); });
  return v;
}
function openForm(o) {
  return modal({
    title: o.title, wide: o.wide, ok: o.ok,
    body: (o.note ? '<div class="note mb">' + o.note + '</div>' : '') + '<div class="fg">' + o.fields.map(fieldHtml).join('') + '</div>' + (o.after || ''),
    onRender: o.onRender,
    onOk: (ov, close) => {
      const v = formVals(ov);
      o.fields.forEach((f) => { if (f.req && (v[f.k] === '' || v[f.k] == null)) throw new Error('Ranpli: ' + f.label); });
      const r = tx(() => o.submit(v, ov));
      if (o.done) o.done(r); else render();
      if (o.msg) toast(typeof o.msg === 'function' ? o.msg(r) : o.msg);
      return true;
    },
  });
}

/* ---- Lis chwa ---- */
function treasuryOpts() { return TREASURY.map((n) => [n, METHODS[n] + ' (' + n + ')']); }
function acctOpts(types, withEmpty, bk) { return (withEmpty ? [['', '— Chwazi —']] : []).concat((bk || BK()).accounts.filter((a) => !types || types.includes(a.type)).sort((a, b) => (a.no < b.no ? -1 : 1)).map((a) => [a.no, a.no + ' · ' + a.name])); }
function svcTag(code) { const s = service(DB, code); if (code === HQ) return '<span class="tag svc" style="background:#0E2A50">INC</span>'; return s ? '<span class="tag svc" style="background:' + s.color + (isLight(s.color) ? ';color:#142139' : '') + '">' + esc(s.short || s.code) + '</span>' : esc(code); }
function isLight(hex) { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; }

/* ---- Tablo ak rechèch ---- */
function table(cols, rows, o) {
  o = o || {};
  if (!rows.length) return '<div class="empty"><b>' + esc(o.empty || 'Anyen pou kounya') + '</b>' + esc(o.emptySub || '') + '</div>';
  return '<div class="tw"><table class="t"><thead><tr>' + cols.map((c) => '<th' + (c.r ? ' class="r"' : '') + '>' + esc(c.h) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map((r, i) => '<tr' + (o.click ? ' class="click" data-i="' + i + '"' : '') + (r._cls ? ' class="' + r._cls + '"' : '') + '>' + cols.map((c) => '<td' + (c.r ? ' class="r num"' : '') + '>' + (c.f ? c.f(r) : esc(r[c.k])) + '</td>').join('') + '</tr>').join('') +
    '</tbody>' + (o.foot ? '<tfoot><tr>' + o.foot.map((x, i) => '<td' + (cols[i] && cols[i].r ? ' class="r num"' : '') + '>' + x + '</td>').join('') + '</tr></tfoot>' : '') + '</table></div>';
}
function bindRows(root, rows, fn) { $$('tr.click', root).forEach((tr) => tr.addEventListener('click', (e) => { if (e.target.closest('button,a')) return; fn(rows[Number(tr.dataset.i)]); })); }

/* ---- Enpresyon ---- */
function printDoc(html) {
  let p = $('#print'); if (!p) { p = document.createElement('div'); p.id = 'print'; document.body.appendChild(p); }
  p.innerHTML = html; setTimeout(() => window.print(), 60);
}
function docHead(title, sub, opts) {
  const s = DB.settings; const bc = opts && (opts.vsm ? 'VSM' : opts.book); const sv = bc && bc !== HQ ? service(DB, bc) : null;
  const logo = bc === 'VSM' && typeof EMBEDDED_LOGO !== 'undefined' && EMBEDDED_LOGO;
  const name = sv ? sv.name : s.company;
  return '<div class="doc-h"><div class="co">' + (logo ? '<img src="' + EMBEDDED_LOGO + '">' : '<div class="brand-mark" style="width:56px;height:56px;font-size:24px">V</div>') +
    '<div><b>' + esc(name) + '</b><small>' + (sv ? 'Yon sèvis ' + esc(s.company) + '<br>' : '') + [s.address, s.phone && 'Tel / WhatsApp: ' + s.phone, s.email, s.nif && 'NIF: ' + s.nif].filter(Boolean).map(esc).join('<br>') + '</small></div></div>' +
    '<div class="ttl"><h1>' + esc(title) + '</h1><div>' + (sub || '') + '</div></div></div>';
}

/* ---- Grafik ba (revni pa mwa, pa sèvis) ---- */
function barChart(series, svcs) {
  const W = 720; const H = 230; const pad = 46; const n = series.length;
  const max = Math.max(1, ...series.map((x) => svcs.reduce((t, s) => t + Math.max(0, x.by[s.code] || 0), 0)));
  const nice = Math.pow(10, Math.floor(Math.log10(max))); const top = Math.ceil(max / nice) * nice;
  const bw = (W - pad - 10) / n;
  let g = '';
  for (let i = 0; i <= 4; i++) { const y = H - 24 - (H - 40) * i / 4; g += '<line x1="' + pad + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#EEF0F4"/><text x="' + (pad - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#7D8698">' + short(top * i / 4) + '</text>'; }
  series.forEach((x, i) => {
    let y = H - 24; const xx = pad + 6 + i * bw;
    svcs.forEach((s) => { const v = Math.max(0, x.by[s.code] || 0); if (!v) return; const h = (H - 40) * v / top; y -= h; g += '<rect x="' + xx + '" y="' + y + '" width="' + (bw - 10) + '" height="' + h + '" rx="3" fill="' + s.color + '"><title>' + esc(s.name) + ': ' + money(v) + '</title></rect>'; });
    g += '<text x="' + (xx + (bw - 10) / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#7D8698">' + MONTHS[Number(x.m.slice(5)) - 1].slice(0, 3) + '</text>';
  });
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg><div class="legend mt">' + svcs.map((s) => '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>').join('') + '</div>';
}
function short(v) { return v >= 1e6 ? r2(v / 1e6) + ' M' : v >= 1e3 ? r2(v / 1e3) + ' k' : String(r2(v)); }

function invTag(inv) {
  if (inv.status === 'anile') return '<span class="tag void">Anile</span>';
  if (inv.status === 'peye') return '<span class="tag paid">Peye</span>';
  const late = inv.due < today();
  return inv.status === 'pasyèl' ? '<span class="tag ' + (late ? 'late' : 'part') + '">Pasyèl' + (late ? ' · an reta' : '') + '</span>' : '<span class="tag ' + (late ? 'late' : 'open') + '">' + (late ? 'An reta' : 'Pou peye') + '</span>';
}
