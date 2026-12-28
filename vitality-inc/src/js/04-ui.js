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
  help: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2.5" y="13" width="5" height="7" rx="1.6"/><rect x="16.5" y="13" width="5" height="7" rx="1.6"/><path d="M19 20c0 1.4-2 2-5 2"/>',
  doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h5"/>',
  co: '<path d="M4 21V5l8-3v19M12 8l8 3v10M2 21h20M7.5 8h1M7.5 12h1M7.5 16h1M15.5 14h1M15.5 17.5h1"/>',
  ask: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 12z"/><path d="M9 11h7M9 14.5h4"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5L15.5 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  wa: '<path d="M4 20l1.2-4A8 8 0 1 1 8.2 19z"/><path d="M9 9c0 3.5 2.5 6 6 6l.8-1.6-2-1-1 .8c-1-.4-1.6-1-2-2l.8-1-1-2z"/>',
  link: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17.5 18z"/>',
  finger: '<path d="M6 11a6 6 0 0 1 12 0v2.5M9 19c-.7-2-1-4.5-1-8a4 4 0 0 1 8 0c0 3.5-.2 6-1 8.5M12 11c0 4-.2 7-1 10M4 15c.3-1.2.3-2.5.3-4"/>',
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
  return '<div class="brand">' + markSvg(38, true)+ '<div><b>' + esc(DB.settings.company) + '</b><small>JESYON · KONTABILITE</small></div></div>' +
    '<nav class="nav"><div class="nav-h"><i style="background:#fff"></i>' + esc(DB.settings.company) + '</div>' +
    it('dash', 'dash', 'Tablo bò jeneral') + it('ask', 'ask', 'Asistan') + it('services', 'svc', 'Sèvis yo') + it('cash', 'book', 'Kontabilite INC', null, HQ) + it('company', 'co', 'Enkòporasyon') +
    DB.services.filter((s) => s.active !== false).map((s) => '<div class="nav-h"><i style="background:' + s.color + '"></i>' + esc(s.name) + '</div>' +
      (s.type === 'muso' ? it('vsm', 'chart', 'Apèsi') + it('clients', 'muso', 'MUSO ki adere yo') + it('invoices', 'inv', 'Fakti') + it('payments', 'pay', 'Peman resevwa') + it('affiliates', 'aff', 'Afilyasyon') + it('support', 'help', 'Sipò MUSO')
        : it('svc', 'chart', 'Apèsi', s.code)) + it('cash', 'book', 'Kontabilite ' + (s.short || s.code), null, s.code)).join('') +
    '<div class="nav-h">Sistèm</div>' + it('settings', 'cog', 'Paramèt ak sovgad') + '</nav>' +
    '<div class="side-foot">Vèsyon ' + APP_VERSION + '<br>' + backupHint() + '<button data-act="lock">Fèmen aplikasyon an</button></div>';
}
/* Ba anlè paj kontabilite yo: chwazi antite a + rapò a */
function accBar() {
  const ents = [[HQ, DB.settings.company]].concat(DB.services.map((s) => [s.code, s.name]));
  return '<div class="row mb" style="gap:8px"><span class="muted" style="font-weight:700;font-size:12px">LIV KONTAB:</span>' + ents.map(([c, n]) => '<button class="btn sm' + (c === BOOKC ? ' pri' : '') + '" data-go="' + STATE.page + '" data-book="' + c + '">' + esc(n) + '</button>').join('') + '</div>' +
    '<div class="tabs">' + ACC_PAGES.map(([id, , l]) => '<button data-go="' + id + '" data-book="' + BOOKC + '" class="' + (STATE.page === id ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
}
/* Anba ekran telefòn nan: 5 kote moun plis ale */
function tabBar() {
  const at = STATE.page; const on = { dash: ['dash'], clients: ['clients', 'client', 'vsm', 'invoices', 'payments', 'affiliates', 'support', 'ticket'], cash: ACC_PAGES.map((x) => x[0]), ask: ['ask'] };
  const b = (id, icon, label) => '<button data-go="' + id + '" class="' + (on[id].includes(at) ? 'on' : '') + '">' + ic(icon) + '<span>' + label + '</span></button>';
  return '<nav class="tabbar">' + b('dash', 'dash', 'Akèy') + b('clients', 'muso', 'MUSO') + b('cash', 'book', 'Kontab') + b('ask', 'ask', 'Asistan') + '<button data-act="menu">' + ic('menu') + '<span>Tout</span></button></nav>';
}
function backupHint() {
  if (!DB.lastBackup) return '<span class="due">Ou poko janm fè sovgad</span>';
  const days = Math.floor((Date.now() - Date.parse(DB.lastBackup)) / 864e5);
  return days > 7 ? '<span class="due">Dènye sovgad: ' + days + ' jou</span>' : 'Dènye sovgad: ' + (days ? days + ' jou' : 'jodi a');
}

function go(page, param) { STATE = { page, param: param == null ? null : param }; render(); window.scrollTo(0, 0); }
function render() {
  const p = PAGES[STATE.page] || PAGES.dash;
  const app = $('#app');
  app.innerHTML = '<div class="app"><aside class="side" id="side">' + navHtml() + '</aside><main class="main"><header class="top"><div><div class="crumb">' + esc(p.crumb ? p.crumb() : '') + '</div><h1>' + esc(p.title()) + '</h1></div><div class="sp"></div><div class="row" id="top-act"></div></header><section class="page" id="page"></section></main>' + tabBar() + '</div>';
  try { p.render($('#page'), $('#top-act')); } catch (e) { $('#page').innerHTML = '<div class="err">Erè: ' + esc(e.message) + '</div>'; console.error('[VITALITY]', e); }
  $$('.tabs .on').forEach((t) => { t.parentNode.scrollLeft = t.offsetLeft - (t.parentNode.clientWidth - t.offsetWidth) / 2; });
  if (!$('#top-act').children.length) $('#top-act').remove();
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
    try { if (o.onOk(ov, close) !== false) close(); } catch (e) { modalErr(ov, e.message || String(e)); }
  });
  if (o.onRender) o.onRender(ov, close);
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches) return { el: ov, close }; // telefòn: klavye a pa dwe kache fòm nan
  const first = ov.querySelector('input:not([type=hidden]),select,textarea'); if (first) setTimeout(() => { if (!ov.contains(document.activeElement)) first.focus(); }, 30);
  return { el: ov, close };
}
function modalErr(ov, msg) {
  let d = ov.querySelector('.err'); if (!d) { d = document.createElement('div'); d.className = 'err'; d.setAttribute('role', 'alert'); ov.querySelector('.modal-b').prepend(d); }
  d.textContent = msg; ov.querySelector('.modal').scrollTop = 0;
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
  return '<div class="tw"><table class="t' + (cols.length > 3 && !o.keep ? ' stack' : '') + '"><thead><tr>' + cols.map((c) => '<th' + (c.r ? ' class="r"' : '') + '>' + esc(c.h) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map((r, i) => '<tr' + (o.click ? ' class="click" data-i="' + i + '"' : '') + (r._cls ? ' class="' + r._cls + '"' : '') + '>' + cols.map((c) => '<td' + (c.r ? ' class="r num"' : '') + (c.h ? ' data-l="' + esc(c.h) + '"' : '') + '><span>' + (c.f ? c.f(r) : esc(r[c.k])) + '</span></td>').join('') + '</tr>').join('') +
    '</tbody>' + (o.foot ? '<tfoot><tr>' + o.foot.map((x, i) => '<td' + (cols[i] && cols[i].r ? ' class="r num"' : '') + (cols[i] && cols[i].h && x ? ' data-l="' + esc(cols[i].h) + '"' : '') + '>' + x + '</td>').join('') + '</tr></tfoot>' : '') + '</table></div>';
}
function bindRows(root, rows, fn) { $$('tr.click', root).forEach((tr) => tr.addEventListener('click', (e) => { if (e.target.closest('button,a')) return; fn(rows[Number(tr.dataset.i)]); })); }

/* ---- Dokiman: PDF pou pataje, oswa enpresyon ---- */
const pdfFile = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9.-]+/g, '-').replace(/^-|-$/g, '') + '.pdf';
function printDoc(html, name, author) {
  const file = pdfFile(name || 'Dokiman'); const who = author || DB.settings.company;
  const give = () => {
    try {
      const pdf = makePdf(html, { title: name || 'Dokiman', author: who, ratio: 0.958 });
      if (NB()) { const r = String(NB().savePdf(file, bytesB64(pdf.output('arraybuffer')))); if (r.startsWith('ERR:')) throw new Error(r.slice(4)); toast('PDF la anrejistre: ' + r); } else download(file, pdf.output('blob'));
    } catch (e) { toast('PDF la pa ka fèt: ' + e.message, true); }
  };
  if (NB()) { give(); return; }
  const m = modal({ title: name || 'Dokiman', foot: false, body: '<div class="grid g2"><button class="btn pri big" data-p="pdf">' + ic('dl') + 'Telechaje PDF la</button><button class="btn big" data-p="pr">' + ic('print') + 'Enprime</button></div>' });
  $('[data-p=pdf]', m.el).addEventListener('click', () => { m.close(); give(); });
  $('[data-p=pr]', m.el).addEventListener('click', () => {
    m.close(); let p = $('#print'); if (!p) { p = document.createElement('div'); p.id = 'print'; document.body.appendChild(p); }
    // Tit paj la antre nan PDF navigatè a fè: li dwe tit dokiman an, pa non konpayi manman an
    const t = document.title; p.innerHTML = html; document.title = name || 'Dokiman'; setTimeout(() => { window.print(); document.title = t; }, 60);
  });
}
/* Antèt: yon dokiman yon sèvis montre sèlman non ak kontak sèvis la */
function docHead(title, sub, opts) {
  const s = DB.settings; const bc = opts && (opts.vsm ? 'VSM' : opts.book); const sv = bc && bc !== HQ ? service(DB, bc) : null;
  const logo = sv ? (bc === 'VSM' ? EMBEDDED_LOGO : '') : EMBEDDED_INC;
  const name = sv ? sv.name : s.company; const k = sv ? (bc === 'VSM' ? s.vsm.contact : {}) : s;
  return '<div class="doc-h"><div class="co">' + (logo ? '<img src="' + logo + '">' : '<div class="brand-mark" style="width:56px;height:56px;font-size:24px">' + esc(name.charAt(0)) + '</div>') +
    '<div><b>' + esc(name) + '</b><small>' + [k.address, k.phone && 'Tel / WhatsApp: ' + k.phone, k.email, !sv && s.nif && 'NIF: ' + s.nif].filter(Boolean).map(esc).join('<br>') + '</small></div></div>' +
    '<div class="ttl"><h1>' + esc(title) + '</h1><div>' + (sub || '') + '</div></div></div>';
}
/* Logo INC. la, desine (assets/marks.js) */
function markSvg(size, dark) { return '<span class="mark" style="width:' + size + 'px;height:' + size + 'px">' + (dark ? MARK_DARK : MARK_LIGHT) + '</span>'; }

/* ---- WhatsApp ak lyen deyò ---- */
function openUrl(u) { if (NB() && NB().openUrl) NB().openUrl(u); else window.open(u, '_blank', 'noopener'); }
function waNumber(p) { const d = String(p || '').replace(/\D/g, ''); return d.length === 8 ? '509' + d : d.length >= 10 ? d : ''; }
function sendWa(c, text) {
  const n = waNumber(c.phone); if (!n) { toast('Mete nimewo WhatsApp ' + c.name + ' anvan (8 chif).', true); return; }
  openUrl('https://wa.me/' + n + '?text=' + encodeURIComponent(text));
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
