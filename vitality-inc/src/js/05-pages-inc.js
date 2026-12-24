/* Paj VITALITY INC.: tablo bò konsolide, rubrik sèvis, kontabilite (yon liv pa antite) */
'use strict';

let FILTER = null;
function fy() { return fiscalYear(today(), DB.settings.fyStartMonth); }
function filt() { if (!FILTER) { const f = fy(); FILTER = { from: f.from, to: f.to }; } return FILTER; }
function ents() { return [{ code: HQ, name: DB.settings.company, short: 'INC', color: '#0E2A50' }].concat(DB.services); }

/* Ba peryòd: Mwa sa a / Ane fiskal / Ane sivil / Tout / dat lib */
function periodBar(extra) {
  const f = filt(); const t = today(); const fyr = fy();
  const pre = [['m', 'Mwa sa a', t.slice(0, 7) + '-01', monthEnd(t.slice(0, 7))], ['fy', 'Ane fiskal ' + fyr.label, fyr.from, fyr.to], ['y', 'Ane ' + t.slice(0, 4), t.slice(0, 4) + '-01-01', t.slice(0, 4) + '-12-31'], ['all', 'Tout', '', '']];
  const cur = pre.find((p) => p[2] === f.from && p[3] === f.to);
  return '<div class="filters" id="pbar"><label>Peryòd<select class="in" data-pre>' + pre.map((p) => '<option value="' + p[0] + '"' + (cur && cur[0] === p[0] ? ' selected' : '') + '>' + esc(p[1]) + '</option>').join('') + '<option value="c"' + (cur ? '' : ' selected') + '>Lòt dat…</option></select></label>' +
    '<label>Depi<input class="in" type="date" data-from value="' + f.from + '"></label><label>Rive<input class="in" type="date" data-to value="' + f.to + '"></label>' + (extra || '') + '</div>';
}
function bindPeriod(root) {
  const bar = $('#pbar', root); if (!bar) return;
  const pre = { m: () => [today().slice(0, 7) + '-01', monthEnd(today().slice(0, 7))], fy: () => [fy().from, fy().to], y: () => [today().slice(0, 4) + '-01-01', today().slice(0, 4) + '-12-31'], all: () => ['', ''] };
  $('[data-pre]', bar).addEventListener('change', (e) => { if (pre[e.target.value]) { [FILTER.from, FILTER.to] = pre[e.target.value](); render(); } });
  $('[data-from]', bar).addEventListener('change', (e) => { FILTER.from = e.target.value; render(); });
  $('[data-to]', bar).addEventListener('change', (e) => { FILTER.to = e.target.value; render(); });
}
function periodText() { const f = filt(); return (f.from ? dfmt(f.from) : 'kòmansman') + ' → ' + (f.to ? dfmt(f.to) : dfmt(today())); }
function bookTitle() { return entityName(DB, BOOKC); }
function printReport(title, inner) {
  printDoc('<div class="doc">' + docHead(title, esc(bookTitle()) + '<br>' + esc(periodText()), { book: BOOKC }) + inner + '<div class="foot">' + esc(bookTitle()) + ' · Rapò fèt ' + dfmt(today()) + '</div></div>', title + ' ' + bookTitle(), bookTitle());
}
function kpi(l, v, s, cls) { return '<div class="card kpi ' + (cls || '') + '"><div class="l">' + esc(l) + '</div><div class="v num">' + v + '</div><div class="s">' + s + '</div></div>'; }

/* ================= TABLO BÒ JENERAL (konsolide) ================= */
PAGES.dash = {
  title: () => 'Tablo bò jeneral', crumb: () => DB.settings.company + ' · ane fiskal ' + fy().label,
  render(el, top) {
    top.innerHTML = '<button class="btn" data-q="ic">' + ic('svc') + 'INC ↔ sèvis</button><button class="btn pri" data-q="pay">' + ic('pay') + 'Resevwa peman MUSO</button>';
    const f = fy(); const E = ents(); const H = DB.books[HQ];
    const st = E.map((x) => ({ x, is: incomeStatement(DB.books[x.code], { from: f.from, to: f.to }).totals, cash: cashTotal(DB.books[x.code]) }));
    const hq = st[0]; const svcs = st.slice(1);
    const contrib = r2(DB.services.reduce((t, s) => t + balance(H, s.incAcct, { from: f.from, to: f.to }), 0));
    const keys = monthKeys(12); const series = keys.map((k) => ({ m: k, by: {} }));
    E.slice(1).forEach((s) => { const mr = monthlyRevenue(DB.books[s.code], keys); series.forEach((r) => { r.by[s.code] = mr[r.m]; }); });
    const groupCash = r2(st.reduce((t, x) => t + x.cash, 0));
    el.innerHTML = (H.entries.length || DB.services.some((s) => DB.books[s.code].entries.length) ? '' : welcome()) +
      majCard() + todoCard() + affCard() + '<div class="grid g4 mb">' +
      kpi('Lajan ' + DB.settings.company, money(hq.cash), 'Kès, MonCash, NatCash, bank INC', 'gold') +
      kpi('Kontribisyon sèvis yo', money(contrib), 'Revni INC ' + f.label + ': ' + money(hq.is.rev)) +
      kpi('Rezilta INC ' + f.label, money(hq.is.res), 'Revni − chaj INC', hq.is.res < 0 ? 'red' : 'blue') +
      kpi('Lajan tout gwoup la', money(groupCash), 'INC + ' + DB.services.length + ' sèvis') + '</div>' +
      '<div class="section-t">Sèvis yo · ' + f.label + '<span style="flex:1"></span><a data-go="services" style="text-transform:none;letter-spacing:0">Jere sèvis yo →</a></div>' +
      '<div class="grid g3 mb">' + svcs.map(({ x, is, cash }) => '<div class="card" style="border-top:4px solid ' + x.color + '"><div class="card-h"><h3>' + esc(x.name) + '</h3></div><div class="card-b">' +
        [['Revni', money(is.rev)], ['Chaj', money(is.exp)], ['Rezilta', '<b style="color:' + (is.res < 0 ? 'var(--red)' : 'var(--navy)') + '">' + money(is.res) + '</b>'], ['Lajan disponib', money(cash)], ['Voye bay INC', money(balance(H, x.incAcct, { from: f.from, to: f.to }))]].map(([k, v]) => '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line-soft)"><span class="muted">' + k + '</span><span class="num">' + v + '</span></div>').join('') +
        '<div class="row mt"><button class="btn sm" data-go="' + (x.type === 'muso' ? 'vsm' : 'svc') + '"' + (x.type === 'muso' ? '' : ' data-param="' + x.code + '"') + '>Ouvri</button><button class="btn sm" data-go="cash" data-book="' + x.code + '">Kontabilite</button></div></div></div>').join('') +
      '<div class="card add-svc" style="border-style:dashed;display:grid;place-items:center;min-height:200px"><button class="btn gold" data-q="add">' + ic('plus') + 'Ajoute yon sèvis</button></div></div>' +
      '<div class="grid g2"><div class="card"><div class="card-h"><h3>Revni sèvis yo pa mwa</h3><div class="sp"></div><span class="muted">12 dènye mwa</span></div><div class="card-b">' + barChart(series, DB.services) + '</div></div>' +
      '<div class="card"><div class="card-h"><h3>Kote lajan an ye</h3></div>' + table([{ h: 'Antite', f: (r) => svcTag(r.x.code) + ' ' + esc(r.x.name) }].concat(TREASURY.map((n) => ({ h: METHODS[n], r: 1, f: (r) => money(balance(DB.books[r.x.code], n), false) }))).concat([{ h: 'Total', r: 1, f: (r) => '<b>' + money(r.cash, false) + '</b>' }]), st, { foot: ['Tout gwoup la'].concat(TREASURY.map((n) => money(st.reduce((t, r) => t + balance(DB.books[r.x.code], n), 0), false))).concat([money(groupCash, false)]) }) + '</div></div>';
    const Q = { ic: () => formInterco(), pay: () => formPayment(), add: () => formService(), set: () => { PAGES.settings.tab = 'vsm'; go('settings'); }, cap: () => { BOOKC = HQ; formOwner('in'); }, cl: () => formClient() };
    bindTodo(el);
    $$('[data-q]', el.parentNode.parentNode).forEach((b) => b.addEventListener('click', () => Q[b.dataset.q]()));
  },
};
function welcome() {
  return '<div class="card mb" style="border-color:#EEDDA6;background:linear-gradient(120deg,#FFFDF6,#FBF5E3)"><div class="card-b"><h3 style="margin:0 0 6px">Byenvini nan ' + esc(DB.settings.company) + '</h3><p style="margin:0 0 12px;color:var(--ink-2);line-height:1.6">' + esc(DB.settings.company) + ' se konpayi manman an, ak pwòp kontabilite pa l. Chak sèvis (tankou VITALITY SERVICE MUSO) gen pwòp kontabilite pa l tou, epi li voye kontribisyon bay INC. Pou kòmanse:</p><div class="row"><button class="btn" data-q="set">1 · Enfòmasyon ak pri</button><button class="btn" data-q="cap">2 · Lajan depa INC</button><button class="btn gold" data-q="cl">3 · Premye MUSO</button></div></div></div>';
}

/* ================= RUBRIK SÈVIS YO ================= */
PAGES.services = {
  title: () => 'Sèvis yo', crumb: () => DB.settings.company,
  render(el, top) {
    top.innerHTML = '<button class="btn" data-a="ic">INC ↔ sèvis</button><button class="btn pri" data-a="add">' + ic('plus') + 'Ajoute yon sèvis</button>';
    const f = fy(); const H = DB.books[HQ];
    el.innerHTML = '<div class="note blue mb">Chak sèvis se yon biznis anndan ' + esc(DB.settings.company) + ', ak <b>pwòp kontabilite separe li</b>. Lè yon sèvis voye lajan bay INC (<b>kontribisyon</b>), sa parèt kòm chaj nan sèvis la epi kòm revni nan INC. INC ka prete lajan bay yon sèvis tou (<b>avans</b>).</div><div class="card">' +
      table([{ h: 'Kòd', f: (s) => svcTag(s.code) }, { h: 'Sèvis', f: (s) => '<b>' + esc(s.name) + '</b><div class="muted" style="font-size:12px">' + esc(SVC_TYPES[s.type]) + '</div>' },
        { h: 'Revni ' + f.label, r: 1, f: (s) => money(incomeStatement(DB.books[s.code], f).totals.rev, false) }, { h: 'Rezilta', r: 1, f: (s) => money(incomeStatement(DB.books[s.code], f).totals.res, false) },
        { h: 'Lajan', r: 1, f: (s) => money(cashTotal(DB.books[s.code]), false) }, { h: 'Voye bay INC', r: 1, f: (s) => money(balance(H, s.incAcct, f), false) }, { h: 'Avans pou ranbouse', r: 1, f: (s) => money(balance(DB.books[s.code], '4551'), false) },
        { h: '', f: (s) => '<button class="btn sm" data-ed="' + s.code + '">Modifye</button>' }], DB.services, { click: 1, empty: 'Pa gen sèvis ankò' }) + '</div>';
    bindRows(el, DB.services, (s) => go(s.type === 'muso' ? 'vsm' : 'svc', s.type === 'muso' ? null : s.code));
    $$('[data-ed]', el).forEach((b) => b.addEventListener('click', () => formService(service(DB, b.dataset.ed))));
    const A = { add: () => formService(), ic: () => formInterco() };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};
function formService(sv) {
  const isNew = !sv; sv = sv || {};
  openForm({ title: isNew ? 'Nouvo sèvis ' + DB.settings.company : sv.name, note: isNew ? 'Egzanp: fòmasyon, sèvis enfòmatik, vant materyèl… Sèvis la ap gen pwòp kontabilite li, epi INC ap gen yon kont revni pou kontribisyon li.' : '', fields: [
    { k: 'name', label: 'Non sèvis la', val: sv.name, req: 1, full: 1 }, { k: 'short', label: 'Non kout', val: sv.short },
    { k: 'code', label: 'Kòd (2 a 5 lèt)', val: sv.code, req: isNew, ph: 'Egz: FOR' },
    { k: 'type', label: 'Kalite', type: 'select', opts: Object.entries(SVC_TYPES), val: sv.type || 'jeneral', full: 1 },
    { k: 'color', label: 'Koulè', type: 'color', val: sv.color || '#5A6B8C' },
  ], onRender(ov) { if (!isNew) { $('[data-k=code]', ov).disabled = true; $('[data-k=type]', ov).disabled = true; } },
  submit: (x) => {
    if (!isNew) { Object.assign(sv, { name: x.name, short: x.short || x.name, color: x.color }); const a = account(DB.books[HQ], sv.incAcct); if (a) a.name = 'Kontribisyon — ' + x.name; return sv; }
    return addService(DB, x);
  }, msg: (s) => 'Sèvis ' + s.name + ' anrejistre' });
}
function formInterco(svc) {
  openForm({ title: 'Operasyon ant INC ak yon sèvis', note: '<b>Kontribisyon</b>: sèvis la voye lajan bay INC (sous revni INC).<br><b>Avans</b>: INC mete lajan nan sèvis la.<br><b>Ranbousman</b>: sèvis la remèt avans lan. Toude liv kontab yo ap mete ajou ansanm.', fields: [
    { k: 'kind', label: 'Operasyon', type: 'select', opts: [['contribution', 'Kontribisyon sèvis → INC'], ['advance', 'Avans INC → sèvis'], ['repay', 'Ranbousman avans sèvis → INC']], val: 'contribution', full: 1 },
    { k: 'svc', label: 'Sèvis', type: 'select', opts: DB.services.map((s) => [s.code, s.name]), val: svc || (DB.services[0] || {}).code },
    { k: 'amount', label: 'Montan', type: 'number', req: 1, min: 0 },
    { k: 'svcMethod', label: 'Kont lajan sèvis la', type: 'select', opts: treasuryOpts(), val: '5121' },
    { k: 'incMethod', label: 'Kont lajan INC', type: 'select', opts: treasuryOpts(), val: '512' },
    { k: 'date', label: 'Dat', type: 'date', val: today(), req: 1 },
    { k: 'label', label: 'Nòt (egz: kontribisyon desanm)' },
  ], submit: (v) => interco(DB, v), msg: (r) => 'Anrejistre nan 2 liv yo (' + r.ref + ')' });
}

/* ================= KONTABILITE: ANTRE AK SOTI ================= */
function formExpense() {
  openForm({ title: 'Nouvo depans · ' + bookTitle(), fields: [
    { k: 'date', label: 'Dat', type: 'date', val: today(), req: 1 },
    { k: 'amount', label: 'Montan', type: 'number', req: 1, min: 0 },
    { k: 'acct', label: 'Kalite depans', type: 'select', opts: acctOpts(['C']).filter(([n]) => n !== '6588' && n !== '6221'), val: '626' },
    { k: 'method', label: 'Lajan an soti nan', type: 'select', opts: treasuryOpts(), val: '5121' },
    { k: 'ref', label: 'Referans / resi', ph: 'Nimewo resi, founisè…' },
    { k: 'label', label: 'Deskripsyon', req: 1, ph: 'Egz: Kat entènèt' },
  ], submit: (v) => recordExpense(BK(), v), msg: 'Depans lan anrejistre' });
}
function formIncome() {
  const isMuso = BOOKC !== HQ && (service(DB, BOOKC) || {}).type === 'muso';
  const excl = ['709', '7061', '7062', '7063'].concat(DB.services.map((s) => s.incAcct));
  openForm({ title: 'Lòt revni · ' + bookTitle(), note: isMuso ? 'Pou fakti MUSO yo, sèvi ak <b>Fakti</b> ak <b>Peman</b>. Fòm sa a se pou lòt revni.' : BOOKC === HQ ? 'Kontribisyon sèvis yo anrejistre ak bouton <b>INC ↔ sèvis</b>.' : '', fields: [
    { k: 'date', label: 'Dat', type: 'date', val: today(), req: 1 },
    { k: 'amount', label: 'Montan', type: 'number', req: 1, min: 0 },
    { k: 'acct', label: 'Kalite revni', type: 'select', opts: acctOpts(['R']).filter(([n]) => !excl.includes(n)), val: BOOKC === HQ ? '708' : isMuso ? '7068' : '706' },
    { k: 'method', label: 'Lajan an antre nan', type: 'select', opts: treasuryOpts(), val: '5121' },
    { k: 'ref', label: 'Referans' },
    { k: 'label', label: 'Deskripsyon', req: 1 },
  ], submit: (v) => recordIncome(BK(), v), msg: 'Revni an anrejistre' });
}
function formOwner(dir) {
  const hq = BOOKC === HQ;
  openForm({ title: (dir === 'in' ? 'Apò kapital · ' : 'Retrè · ') + bookTitle(), note: hq ? (dir === 'in' ? 'Lajan depa ki deja nan kès yo, oswa lajan pwopriyetè a mete nan konpayi a.' : 'Lajan pwopriyetè a pran pou tèt li. Se pa yon depans.') : 'Pou lajan ki soti nan INC, pito sèvi ak <b>Avans INC → sèvis</b> (bouton INC ↔ sèvis).', fields: [
    { k: 'date', label: 'Dat', type: 'date', val: today(), req: 1 },
    { k: 'amount', label: 'Montan', type: 'number', req: 1, min: 0 },
    { k: 'method', label: 'Kont', type: 'select', opts: treasuryOpts(), val: '531' },
    { k: 'acct', label: 'Kont kapital', type: 'select', opts: (hq ? [['108', '108 · Kont eksplwatan']] : []).concat([['101', '101 · Kapital / dotasyon']]), val: hq ? '108' : '101' },
    { k: 'label', label: 'Deskripsyon', full: 1, val: dir === 'in' ? 'Apò kapital' : 'Retrè' },
  ], submit: (v) => ownerMove(BK(), Object.assign(v, { dir })), msg: 'Anrejistre' });
}
function formTransfer() {
  openForm({ title: 'Vireman ant kont · ' + bookTitle(), note: 'Egz: ou retire lajan MonCash an kach, oswa ou depoze kach labank.', fields: [
    { k: 'date', label: 'Dat', type: 'date', val: today(), req: 1 },
    { k: 'amount', label: 'Montan ki rive', type: 'number', req: 1, min: 0 },
    { k: 'from', label: 'Soti nan', type: 'select', opts: treasuryOpts(), val: '5121' },
    { k: 'to', label: 'Ale nan', type: 'select', opts: treasuryOpts(), val: '531' },
    { k: 'fee', label: 'Frè (si genyen)', type: 'number', min: 0, val: 0 },
    { k: 'label', label: 'Deskripsyon' },
  ], submit: (v) => transfer(BK(), v), msg: 'Vireman an anrejistre' });
}
function ownerChoice() {
  const m = modal({ title: 'Apò oswa retrè?', foot: false, body: '<div class="grid g2"><button class="btn pri" data-o="in" style="padding:16px;justify-content:center">Mete lajan</button><button class="btn" data-o="out" style="padding:16px;justify-content:center">Retire lajan</button></div>' });
  $$('[data-o]', m.el).forEach((b) => b.addEventListener('click', () => { m.close(); formOwner(b.dataset.o); }));
}
const accCrumb = () => 'Kontabilite · ' + bookTitle();
PAGES.cash = {
  title: () => 'Antre ak soti', crumb: accCrumb,
  render(el, top) {
    const bk = BK();
    top.innerHTML = '<button class="btn hide-m" data-a="ic">INC ↔ sèvis</button><button class="btn" data-a="tr">Vireman</button><button class="btn" data-a="own">Apò / retrè</button><button class="btn" data-a="inc">' + ic('plus') + 'Revni</button><button class="btn pri" data-a="exp">' + ic('plus') + 'Depans</button>';
    const f = filt(); const rows = [];
    eachLine(bk, f, (l, e) => { if (TREASURY.includes(l.acct)) rows.push({ e, l }); });
    rows.sort((a, b) => (a.e.date > b.e.date ? -1 : a.e.date < b.e.date ? 1 : a.e.no > b.e.no ? -1 : 1));
    const tin = r2(rows.reduce((t, x) => t + x.l.d, 0)); const tout = r2(rows.reduce((t, x) => t + x.l.c, 0));
    el.innerHTML = accBar() + '<div class="grid g4 mb">' + TREASURY.map((n) => kpi(acctName(bk, n), money(balance(bk, n)), 'Sòld jodi a', n === '531' ? 'gold' : '')).join('') + '</div>' +
      periodBar('<label>&nbsp;<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button></label>') +
      '<div class="card">' + table([
        { h: 'Dat', f: (x) => dfmt(x.e.date) }, { h: 'Operasyon', f: (x) => esc(x.e.label) + (x.e.ref ? ' <span class="muted">· ' + esc(x.e.ref) + '</span>' : '') + (x.e.journal === 'IN' ? ' <span class="tag part">INC ↔ sèvis</span>' : '') },
        { h: 'Kont', f: (x) => esc(METHODS[x.l.acct]) },
        { h: 'Antre', r: 1, f: (x) => (x.l.d ? money(x.l.d, false) : '') }, { h: 'Soti', r: 1, f: (x) => (x.l.c ? money(x.l.c, false) : '') },
      ], rows, { empty: 'Pa gen mouvman lajan nan peryòd sa a', foot: ['Total', '', '', money(tin, false), money(tout, false)], click: 1 }) + '</div>';
    bindPeriod(el); bindRows(el, rows, (x) => showEntry(x.e));
    const A = { exp: formExpense, inc: formIncome, own: ownerChoice, tr: formTransfer, ic: () => formInterco(BOOKC === HQ ? null : BOOKC), csv: () => csv('antre-soti-' + BOOKC, [['Dat', 'No', 'Operasyon', 'Kont', 'Antre', 'Soti']].concat(rows.map((x) => [x.e.date, x.e.no, x.e.label, METHODS[x.l.acct], x.l.d || '', x.l.c || '']))) };
    $$('[data-a]', document).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};

/* ================= JOUNAL ================= */
function showEntry(e, bk) {
  bk = bk || BK();
  const rev = e.reversedBy && bk.entries.find((x) => x.id === e.reversedBy);
  const m = modal({ title: 'Ekriti ' + e.no, wide: 1, foot: '<button class="btn" data-x>Fèmen</button>' + (!e.reversedBy && !e.reverses ? '<button class="btn danger" data-rev>Anile ekriti a (kontrepase)</button>' : ''),
    body: '<div class="row mb" style="gap:18px"><span><b>Liv:</b> ' + esc(entityName(DB, bk.code)) + '</span><span><b>Dat:</b> ' + dlong(e.date) + '</span><span><b>Jounal:</b> ' + esc(JOURNALS[e.journal] || e.journal) + '</span>' + (e.ref ? '<span><b>Ref:</b> ' + esc(e.ref) + '</span>' : '') + '</div><p style="margin:0 0 12px"><b>' + esc(e.label) + '</b></p>' +
      (rev ? '<div class="note mb">Ekriti sa a anile pa ' + esc(rev.no) + ' (' + dfmt(rev.date) + ').</div>' : '') + (e.twin ? '<div class="note blue mb">Operasyon ant antite: gen yon ekriti jimo nan liv ' + esc(entityName(DB, e.twin.book)) + '. Si w anile youn, lòt la anile tou.</div>' : '') +
      table([{ h: 'Kont', f: (l) => '<b>' + esc(l.acct) + '</b> ' + esc(acctName(bk, l.acct)) }, { h: 'Tyè', f: (l) => esc(l.who) }, { h: 'Debi', r: 1, f: (l) => (l.d ? money(l.d, false) : '') }, { h: 'Kredi', r: 1, f: (l) => (l.c ? money(l.c, false) : '') }], e.lines,
        { foot: ['Total', '', money(e.lines.reduce((t, l) => t + l.d, 0), false), money(e.lines.reduce((t, l) => t + l.c, 0), false)] }) });
  const b = $('[data-rev]', m.el);
  if (b) b.addEventListener('click', () => {
    if (e.src && ['invoice', 'payment', 'commission', 'compay'].includes(e.src.type)) { toast('Ekriti sa a soti nan modil MUSO a: anile l nan Fakti oswa Peman.', true); return; }
    m.close(); confirmBox('Anile ekriti ' + e.no + '?', 'Yon nouvo ekriti ap fèt pou anile l. Anyen pa efase: istwa a rete klè pou kontab la.', 'Wi, anile', () => {
      try { tx(() => { reverse(bk, e.id, today()); if (e.twin) reverse(DB.books[e.twin.book], e.twin.id, today()); }); toast('Ekriti a anile'); render(); } catch (er) { toast(er.message, true); }
    });
  });
}
function formManualEntry() {
  const row = () => '<tr><td><select class="in" data-l="acct">' + acctOpts(null, 1).map(([v, l]) => '<option value="' + v + '">' + esc(l) + '</option>').join('') + '</select></td><td><input class="in" type="number" step="any" data-l="d" placeholder="Debi"></td><td><input class="in" type="number" step="any" data-l="c" placeholder="Kredi"></td></tr>';
  modal({ title: 'Ekriti manyèl · ' + bookTitle(), wide: 1, ok: 'Anrejistre ekriti a',
    body: '<div class="note blue mb">Pou kontab la: amòtisman, salè, korije yon erè, rapò a nouvo… Total debi dwe egal total kredi.</div><div class="fg mb">' +
      fieldHtml({ k: 'date', label: 'Dat', type: 'date', val: today(), req: 1 }) + fieldHtml({ k: 'journal', label: 'Jounal', type: 'select', opts: Object.entries(JOURNALS).filter(([k]) => k !== 'IN'), val: 'OD' }) +
      fieldHtml({ k: 'label', label: 'Libèle', full: 1, req: 1 }) + fieldHtml({ k: 'ref', label: 'Referans' }) + '</div>' +
      '<table class="t lines-t"><thead><tr><th style="width:56%">Kont</th><th>Debi</th><th>Kredi</th></tr></thead><tbody id="ml">' + row() + row() + '</tbody></table><div class="row mt"><button class="btn sm" id="ml-add">+ Liy</button><div style="flex:1"></div><b id="ml-sum" class="num"></b></div>',
    onRender(ov) {
      const upd = () => { let d = 0; let c = 0; $$('#ml tr', ov).forEach((tr) => { d += Number($('[data-l=d]', tr).value) || 0; c += Number($('[data-l=c]', tr).value) || 0; }); const s = $('#ml-sum', ov); const ok = r2(d) === r2(c) && d; s.textContent = 'Debi ' + money(d, false) + ' · Kredi ' + money(c, false) + (ok ? ' ✓' : ' · diferans ' + money(d - c, false)); s.style.color = ok ? 'var(--blue)' : 'var(--red)'; };
      ov.addEventListener('input', upd); upd();
      $('#ml-add', ov).addEventListener('click', () => { $('#ml', ov).insertAdjacentHTML('beforeend', row()); });
    },
    onOk(ov) {
      const v = formVals($('.fg', ov));
      const lines = $$('#ml tr', ov).map((tr) => ({ acct: $('[data-l=acct]', tr).value, d: Number($('[data-l=d]', tr).value) || 0, c: Number($('[data-l=c]', tr).value) || 0 })).filter((l) => l.acct && (l.d || l.c));
      tx(() => post(BK(), { date: v.date, journal: v.journal, label: v.label, ref: v.ref, src: { type: 'manual' }, lines }));
      toast('Ekriti a anrejistre'); render();
    } });
}
PAGES.journal = {
  title: () => 'Jounal', crumb: accCrumb,
  render(el, top) {
    const bk = BK();
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn" data-a="pr">' + ic('print') + 'Enprime</button><button class="btn pri" data-a="new">' + ic('plus') + 'Ekriti manyèl</button>';
    const f = filt(); const q = (PAGES.journal.q || '').toLowerCase(); const jn = PAGES.journal.j || '';
    const list = bk.entries.filter((e) => (!f.from || e.date >= f.from) && (!f.to || e.date <= f.to) && (!jn || e.journal === jn) && (!q || (e.label + ' ' + e.no + ' ' + e.ref).toLowerCase().includes(q)))
      .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : a.no > b.no ? -1 : 1));
    el.innerHTML = accBar() + periodBar('<label>Jounal<select class="in" id="jn"><option value="">Tout</option>' + Object.entries(JOURNALS).map(([k, l]) => '<option value="' + k + '"' + (k === jn ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></label><label>Chèche<input class="in search" id="jq" value="' + esc(PAGES.journal.q || '') + '" placeholder="Libèle, nimewo…"></label>') +
      '<div class="card">' + table([{ h: 'No', f: (e) => '<span class="pill">' + esc(e.no) + '</span>' }, { h: 'Dat', f: (e) => dfmt(e.date) }, { h: 'Jnl', k: 'journal' },
        { h: 'Libèle', f: (e) => esc(e.label) + (e.reversedBy ? ' <span class="tag void">anile</span>' : '') }, { h: 'Kont', f: (e) => e.lines.map((l) => l.acct).join(' · ') }, { h: 'Montan', r: 1, f: (e) => money(e.lines.reduce((t, l) => t + l.d, 0), false) }],
      list, { click: 1, empty: 'Pa gen ekriti nan peryòd sa a' }) + '</div>';
    bindPeriod(el); bindRows(el, list, (e) => showEntry(e));
    $('#jn').addEventListener('change', (e) => { PAGES.journal.j = e.target.value; render(); });
    $('#jq').addEventListener('change', (e) => { PAGES.journal.q = e.target.value; render(); });
    const rows = []; list.slice().reverse().forEach((e) => e.lines.forEach((l) => rows.push([e.date, e.no, e.journal, e.label, e.ref, l.acct, acctName(bk, l.acct), l.who, l.d || '', l.c || ''])));
    const A = {
      new: formManualEntry,
      csv: () => csv('jounal-' + BOOKC, [['Dat', 'No', 'Jounal', 'Libele', 'Ref', 'Kont', 'Non kont', 'Tye', 'Debi', 'Kredi']].concat(rows)),
      pr: () => printReport('JOUNAL', '<table><thead><tr><th>Dat</th><th>No</th><th>Kont</th><th>Libèle</th><th class="r">Debi</th><th class="r">Kredi</th></tr></thead><tbody>' + rows.map((r) => '<tr><td>' + dfmt(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[5]) + '</td><td>' + esc(r[3]) + '</td><td class="r">' + (r[8] ? money(r[8], false) : '') + '</td><td class="r">' + (r[9] ? money(r[9], false) : '') + '</td></tr>').join('') + '</tbody></table>'),
    };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};

/* ================= GRAN LIV ================= */
PAGES.ledger = {
  title: () => 'Gran liv', crumb: accCrumb,
  render(el, top) {
    const bk = BK();
    let no = STATE.param || PAGES.ledger.acct || '531'; if (!account(bk, no)) no = '531'; PAGES.ledger.acct = no;
    const f = filt(); const lg = ledger(bk, no, f);
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn" data-a="pr">' + ic('print') + 'Enprime</button>';
    el.innerHTML = accBar() + periodBar('<label>Kont<select class="in" id="lga">' + acctOpts().map(([v, l]) => '<option value="' + v + '"' + (v === no ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></label>') +
      '<div class="card">' + table([{ h: 'Dat', f: (r) => (r.date ? dfmt(r.date) : '') }, { h: 'No', f: (r) => (r.no ? '<span class="pill">' + esc(r.no) + '</span>' : '') }, { h: 'Libèle', f: (r) => esc(r.label) + (r.who ? ' <span class="muted">· ' + esc(r.who) + '</span>' : '') },
        { h: 'Debi', r: 1, f: (r) => (r.d ? money(r.d, false) : '') }, { h: 'Kredi', r: 1, f: (r) => (r.c ? money(r.c, false) : '') }, { h: 'Sòld', r: 1, f: (r) => '<b>' + money(r.bal, false) + '</b>' }],
      [{ label: 'Sòld louvèti', bal: lg.open, _cls: 'sub' }].concat(lg.rows), { foot: ['', '', 'Sòld fèmti', money(lg.rows.reduce((t, r) => t + r.d, 0), false), money(lg.rows.reduce((t, r) => t + r.c, 0), false), money(lg.close, false)] }) + '</div>';
    bindPeriod(el);
    $('#lga').addEventListener('change', (e) => { PAGES.ledger.acct = e.target.value; STATE.param = e.target.value; render(); });
    const A = {
      csv: () => csv('gran-liv-' + BOOKC + '-' + no, [['Dat', 'No', 'Libele', 'Debi', 'Kredi', 'Sold'], ['', '', 'Sold louveti', '', '', lg.open]].concat(lg.rows.map((r) => [r.date, r.no, r.label, r.d || '', r.c || '', r.bal]))),
      pr: () => printReport('GRAN LIV · ' + no + ' ' + acctName(bk, no), '<table><thead><tr><th>Dat</th><th>No</th><th>Libèle</th><th class="r">Debi</th><th class="r">Kredi</th><th class="r">Sòld</th></tr></thead><tbody><tr><td></td><td></td><td>Sòld louvèti</td><td></td><td></td><td class="r">' + money(lg.open, false) + '</td></tr>' + lg.rows.map((r) => '<tr><td>' + dfmt(r.date) + '</td><td>' + esc(r.no) + '</td><td>' + esc(r.label) + '</td><td class="r">' + (r.d ? money(r.d, false) : '') + '</td><td class="r">' + (r.c ? money(r.c, false) : '') + '</td><td class="r">' + money(r.bal, false) + '</td></tr>').join('') + '</tbody></table>'),
    };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};

/* ================= BALANS ================= */
PAGES.trial = {
  title: () => 'Balans', crumb: accCrumb,
  render(el, top) {
    const tb = trialBalance(BK(), filt());
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn" data-a="pr">' + ic('print') + 'Enprime</button>';
    const cols = [{ h: 'Kont', f: (r) => '<b>' + esc(r.no) + '</b>' }, { h: 'Non', f: (r) => esc(r.name) }, { h: 'Total debi', r: 1, f: (r) => money(r.d, false) }, { h: 'Total kredi', r: 1, f: (r) => money(r.c, false) }, { h: 'Sòld debi', r: 1, f: (r) => (r.sd ? money(r.sd, false) : '') }, { h: 'Sòld kredi', r: 1, f: (r) => (r.sc ? money(r.sc, false) : '') }];
    const ok = r2(tb.tot.d) === r2(tb.tot.c);
    el.innerHTML = accBar() + periodBar() + (tb.rows.length ? '<div class="note ' + (ok ? 'blue' : '') + ' mb">' + (ok ? '✓ Balans lan ekilibre: total debi = total kredi.' : 'Atansyon: balans lan pa ekilibre.') + '</div>' : '') +
      '<div class="card">' + table(cols, tb.rows, { click: 1, empty: 'Pa gen mouvman', foot: ['Total', '', money(tb.tot.d, false), money(tb.tot.c, false), money(tb.tot.sd, false), money(tb.tot.sc, false)] }) + '</div>';
    bindPeriod(el); bindRows(el, tb.rows, (r) => go('ledger', r.no));
    const A = {
      csv: () => csv('balans-' + BOOKC, [['Kont', 'Non', 'Debi', 'Kredi', 'Sold debi', 'Sold kredi']].concat(tb.rows.map((r) => [r.no, r.name, r.d, r.c, r.sd, r.sc]))),
      pr: () => printReport('BALANS', '<table><thead><tr><th>Kont</th><th>Non</th><th class="r">Debi</th><th class="r">Kredi</th><th class="r">Sòld D</th><th class="r">Sòld K</th></tr></thead><tbody>' + tb.rows.map((r) => '<tr><td>' + r.no + '</td><td>' + esc(r.name) + '</td><td class="r">' + money(r.d, false) + '</td><td class="r">' + money(r.c, false) + '</td><td class="r">' + (r.sd ? money(r.sd, false) : '') + '</td><td class="r">' + (r.sc ? money(r.sc, false) : '') + '</td></tr>').join('') + '<tr style="font-weight:800"><td></td><td>Total</td><td class="r">' + money(tb.tot.d, false) + '</td><td class="r">' + money(tb.tot.c, false) + '</td><td class="r">' + money(tb.tot.sd, false) + '</td><td class="r">' + money(tb.tot.sc, false) + '</td></tr></tbody></table>'),
    };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};

/* ================= KONT REZILTA ================= */
PAGES.pnl = {
  title: () => 'Kont rezilta', crumb: accCrumb,
  render(el, top) {
    const is = incomeStatement(BK(), filt()); const T = is.totals;
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn" data-a="pr">' + ic('print') + 'Enprime</button>';
    const line = (x) => '<tr class="click" data-no="' + x.no + '"><td><b>' + x.no + '</b> ' + esc(x.name) + '</td><td class="r num">' + money(x.amt, false) + '</td></tr>';
    const body = '<tr class="grp"><td colspan="2">Revni</td></tr>' + (is.rev.map(line).join('') || '<tr><td class="muted" colspan="2">—</td></tr>') + '<tr style="font-weight:800;background:#FAFBFC"><td>Total revni</td><td class="r num">' + money(T.rev, false) + '</td></tr>' +
      '<tr class="grp"><td colspan="2">Chaj</td></tr>' + (is.exp.map(line).join('') || '<tr><td class="muted" colspan="2">—</td></tr>') + '<tr style="font-weight:800;background:#FAFBFC"><td>Total chaj</td><td class="r num">' + money(T.exp, false) + '</td></tr>' +
      '<tr style="font-weight:800;font-size:15px"><td>REZILTA (benefis / pèt)</td><td class="r num" style="color:' + (T.res < 0 ? 'var(--red)' : 'var(--navy)') + '">' + money(T.res, false) + '</td></tr><tr class="sub"><td>Maj</td><td class="r num">' + (T.rev ? T.margin + ' %' : '—') + '</td></tr>';
    el.innerHTML = accBar() + periodBar() + '<div class="grid g3 mb">' + kpi('Revni', money(T.rev), periodText()) + kpi('Chaj', money(T.exp), bookTitle()) + kpi('Rezilta', money(T.res), T.rev ? 'Maj ' + T.margin + ' %' : '', T.res < 0 ? 'red' : 'gold') + '</div>' +
      '<div class="card"><div class="tw"><table class="t"><thead><tr><th>Kont</th><th class="r">Montan</th></tr></thead><tbody>' + body + '</tbody></table></div></div>' +
      (BOOKC === HQ ? '<p class="muted mt">Kont 758x yo se kontribisyon chak sèvis: se sous revni ' + esc(DB.settings.company) + '.</p>' : account(BK(), '709') ? '<p class="muted mt">Kont 709 (rabè) parèt an negatif: se sa pwomosyon yo koute.</p>' : '');
    bindPeriod(el);
    $$('tr[data-no]', el).forEach((tr) => tr.addEventListener('click', () => go('ledger', tr.dataset.no)));
    const A = {
      csv: () => csv('kont-rezilta-' + BOOKC, [['Kont', 'Non', 'Montan']].concat(is.rev.concat(is.exp).map((x) => [x.no, x.name, x.amt])).concat([['', 'REZILTA', T.res]])),
      pr: () => printReport('KONT REZILTA', '<table><thead><tr><th>Kont</th><th class="r">Montan</th></tr></thead><tbody>' + body + '</tbody></table>'),
    };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};

/* ================= BILAN ================= */
PAGES.bs = {
  title: () => 'Bilan', crumb: accCrumb,
  render(el, top) {
    const to = PAGES.bs.to || today(); const bs = balanceSheet(BK(), { to });
    top.innerHTML = '<button class="btn" data-a="pr">' + ic('print') + 'Enprime</button>';
    const side = (title, rows, extra, total) => '<div class="card"><div class="card-h"><h3>' + title + '</h3></div><div class="tw"><table class="t"><tbody>' + rows.map((r) => '<tr class="click" data-no="' + r.no + '"><td><b>' + r.no + '</b> ' + esc(r.name) + '</td><td class="r num">' + money(r.amt, false) + '</td></tr>').join('') + (extra || '') + '</tbody><tfoot><tr><td>Total</td><td class="r num">' + money(total, false) + '</td></tr></tfoot></table></div></div>';
    const left = side('AKTIF · sa li genyen', bs.assets, '', bs.tA);
    const right = side('PASIF · kapital ak dèt', bs.equity.concat(bs.liabilities), '<tr><td><b>Rezilta</b> ki poko afekte</td><td class="r num" style="color:' + (bs.result < 0 ? 'var(--red)' : 'inherit') + '">' + money(bs.result, false) + '</td></tr>', r2(bs.tP + bs.tK));
    el.innerHTML = accBar() + '<div class="filters"><label>Nan dat<input class="in" type="date" id="bsd" value="' + to + '"></label></div><div class="note ' + (bs.ok ? 'blue' : '') + ' mb">' + (bs.ok ? '✓ Bilan an ekilibre: Aktif = Pasif.' : 'Atansyon: bilan an pa ekilibre.') + '</div><div class="grid g2">' + left + right + '</div>';
    $('#bsd').addEventListener('change', (e) => { PAGES.bs.to = e.target.value; render(); });
    $$('tr[data-no]', el).forEach((tr) => tr.addEventListener('click', () => go('ledger', tr.dataset.no)));
    $('[data-a]', top).addEventListener('click', () => printDoc('<div class="doc">' + docHead('BILAN', esc(bookTitle()) + '<br>Nan dat ' + dfmt(to), { book: BOOKC }) + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">' + left + right + '</div><div class="foot">' + esc(bookTitle()) + '</div></div>', 'BILAN ' + bookTitle() + ' ' + to, bookTitle()));
  },
};

/* ================= PLAN KONTAB ================= */
PAGES.accounts = {
  title: () => 'Plan kontab', crumb: accCrumb,
  render(el, top) {
    const bk = BK();
    top.innerHTML = '<button class="btn pri" data-a="new">' + ic('plus') + 'Nouvo kont</button>';
    const T = { A: 'Aktif', P: 'Pasif (dèt)', K: 'Kapital', C: 'Chaj', R: 'Revni' };
    const used = new Set(); bk.entries.forEach((e) => e.lines.forEach((l) => used.add(l.acct)));
    const rows = bk.accounts.slice().sort((a, b) => (a.no < b.no ? -1 : 1));
    el.innerHTML = accBar() + '<div class="card">' + table([{ h: 'Nimewo', f: (a) => '<b>' + a.no + '</b>' }, { h: 'Non', f: (a) => esc(a.name) }, { h: 'Kalite', f: (a) => T[a.type] }, { h: 'Sòld', r: 1, f: (a) => (used.has(a.no) ? money(balance(bk, a.no), false) : '<span class="muted">—</span>') }, { h: '', f: () => '<button class="btn sm">Modifye</button>' }], rows, { click: 1 }) + '</div>';
    bindRows(el, rows, (a) => openForm({ title: 'Kont ' + a.no, fields: [{ k: 'name', label: 'Non kont lan', val: a.name, req: 1, full: 1 }], after: '<p class="muted">Nimewo ak kalite kont lan pa chanje pou pwoteje ekriti ki deja fèt yo.</p>', submit: (v) => { a.name = v.name; }, msg: 'Kont lan modifye' }));
    $('[data-a]', top).addEventListener('click', () => openForm({ title: 'Nouvo kont · ' + bookTitle(), note: 'Klas 1 kapital · 2 imobilizasyon · 4 tyè · 5 trezori · 6 chaj · 7 revni', fields: [
      { k: 'no', label: 'Nimewo', req: 1, ph: 'Egz: 6252' }, { k: 'type', label: 'Kalite', type: 'select', opts: Object.entries(T), val: 'C' }, { k: 'name', label: 'Non', req: 1, full: 1 }],
    submit: (v) => { if (!/^\d{2,8}$/.test(v.no)) throw new Error('Nimewo a dwe gen sèlman chif'); if (account(bk, v.no)) throw new Error('Kont sa a egziste deja'); bk.accounts.push({ no: v.no, name: v.name, type: v.type }); }, msg: 'Kont lan ajoute' }));
  },
};

/* ================= APÈSI YON SÈVIS JENERAL ================= */
PAGES.svc = {
  title: () => (service(DB, STATE.param) || {}).name || 'Sèvis', crumb: () => 'Sèvis ' + DB.settings.company,
  render(el, top) {
    const s = service(DB, STATE.param); if (!s) { go('services'); return; }
    const bk = DB.books[s.code];
    top.innerHTML = '<button class="btn" data-a="ic">Voye bay INC</button><button class="btn" data-a="exp">' + ic('plus') + 'Depans</button><button class="btn pri" data-a="inc">' + ic('plus') + 'Revni</button>';
    const f = filt(); const T = incomeStatement(bk, f).totals;
    const rows = []; eachLine(bk, f, (l, e) => { const a = account(bk, l.acct); if (a && (a.type === 'R' || a.type === 'C')) rows.push({ e, l, a }); });
    rows.reverse();
    el.innerHTML = periodBar() + '<div class="grid g4 mb">' + kpi('Revni', money(T.rev), periodText(), 'gold') + kpi('Chaj', money(T.exp), '') + kpi('Rezilta', money(T.res), T.rev ? 'Maj ' + T.margin + ' %' : '', T.res < 0 ? 'red' : 'blue') + kpi('Lajan disponib', money(cashTotal(bk)), 'Avans INC: ' + money(balance(bk, '4551'))) + '</div>' +
      '<div class="card">' + table([{ h: 'Dat', f: (x) => dfmt(x.e.date) }, { h: 'Operasyon', f: (x) => esc(x.e.label) }, { h: 'Kont', f: (x) => esc(x.a.no + ' ' + x.a.name) }, { h: 'Revni', r: 1, f: (x) => (x.a.type === 'R' ? money(x.l.c - x.l.d, false) : '') }, { h: 'Chaj', r: 1, f: (x) => (x.a.type === 'C' ? money(x.l.d - x.l.c, false) : '') }], rows, { click: 1, empty: 'Pa gen operasyon pou sèvis sa a ankò', emptySub: ' Anrejistre premye revni oswa depans li.' }) + '</div>';
    bindPeriod(el); bindRows(el, rows, (x) => showEntry(x.e, bk));
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => { BOOKC = s.code; ({ inc: formIncome, exp: formExpense, ic: () => formInterco(s.code) })[b.dataset.a](); }));
  },
};
