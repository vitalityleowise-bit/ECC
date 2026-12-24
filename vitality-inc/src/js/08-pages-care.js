/* Pou fè, sipò MUSO yo, dosye teknik, relve kont, enkòporasyon */
'use strict';

/* ================= POU FÈ ================= */
/* Chemen dirèk sou paj Akèy la: afilye yo ak komisyon pou peye */
function affCard() {
  const due = DB.vsm.commissions.filter((k) => k.status === 'pou peye'); const n = DB.vsm.affiliates.length;
  return '<button class="card aff-card mb" data-go="affiliates">' + ic('aff') + '<span class="tx"><b>Afilyasyon</b><small>' + (n ? n + ' afilye · ' + (due.length ? 'komisyon pou peye: ' + money(due.reduce((t, k) => t + k.amount, 0)) : 'pa gen komisyon pou peye') : 'Ajoute moun ki ka voye MUSO ba ou') + '</small></span><span aria-hidden="true">→</span></button>';
}
function todoCard() {
  const l = todo(DB, today()); if (!l.length) return countAll(DB) ? '<div class="note blue mb todo-ok">' + ic('check') + 'Tout bagay ajou. Pa gen anyen pou fè jodi a.</div>' : '';
  const show = PAGES.dash.all ? l : l.slice(0, 5);
  return '<div class="card mb"><div class="card-h"><h3>Pou fè</h3><span class="count' + (l[0].level === 3 ? ' hot' : '') + '">' + l.length + '</span></div><ul class="todo">' + show.map((x, i) =>
    '<li class="lv' + x.level + '"><button class="todo-m" data-todo="' + i + '">' + ic(x.icon) + '<span><b>' + esc(x.title) + '</b><small>' + esc(x.sub) + '</small></span></button>' + (x.wa ? '<button class="btn sm" data-todo-wa="' + i + '" aria-label="Voye yon mesaj WhatsApp bay ' + esc((client(DB, x.param) || {}).name) + '">' + ic('wa') + '<span class="hide-m">WhatsApp</span></button>' : '') + '</li>').join('') + '</ul>' +
    (l.length > 5 ? '<button class="more" data-todo-all>' + (PAGES.dash.all ? 'Montre mwens' : 'Wè ' + (l.length - 5) + ' lòt yo') + '</button>' : '') + '</div>';
}
function bindTodo(el) {
  bindMaj(el);
  const l = todo(DB, today());
  $$('[data-todo]', el).forEach((b) => b.addEventListener('click', () => { const x = l[Number(b.dataset.todo)]; if (x.page === 'settings') PAGES.settings.tab = 'sec'; go(x.page, x.param); }));
  $$('[data-todo-wa]', el).forEach((b) => b.addEventListener('click', () => { const x = l[Number(b.dataset.todoWa)]; const c = client(DB, x.param); sendWa(c, x.wa === 'reta' ? waLate(c) : waHello(c)); }));
  const m = $('[data-todo-all]', el); if (m) m.addEventListener('click', () => { PAGES.dash.all = !PAGES.dash.all; render(); });
}

/* ================= MESAJ WHATSAPP (toujou nan non sèvis la) ================= */
const waSign = () => '\n\n' + vsmName() + (vset(DB).contact.phone ? '\n' + vset(DB).contact.phone : '');
const waWho = (c) => 'Bonjou' + (c.contact ? ' ' + c.contact.split(/[,(]/)[0].trim() : '') + ',';
function waHello(c) { return waWho(c) + '\n\nKijan nou ye? M ap pran nouvèl ' + c.name + '. Di m si nou bezwen èd oswa si nou gen kesyon sou sistèm nan.' + waSign(); }
function waInvoice(i) { const c = client(DB, i.clientId); const d = dueOn(DB, i); return waWho(c) + '\n\nMen fakti ' + i.no + ' pou ' + c.name + ': ' + KIND_LABEL[i.kind] + (i.period ? ' ' + monthLabel(i.period) : '') + '.\nTotal: ' + money(i.net) + (d > 0 ? '\nRete pou peye: ' + money(d) + '\nDat limit: ' + dfmt(i.due) + '\n\nLè nou peye, mete nimewo fakti a kòm referans.' : '\nFakti a peye. Mèsi!') + waSign(); }
function waLate(c) { const l = DB.vsm.invoices.filter((i) => i.clientId === c.id && dueOn(DB, i) > 0 && i.due < today()); return waWho(c) + '\n\nN ap fè nou sonje ' + c.name + ' gen ' + (l.length > 1 ? 'fakti sa yo' : 'fakti sa a') + ' ki poko peye:\n' + l.map((i) => '- ' + i.no + (i.period ? ' (' + monthLabel(i.period) + ')' : '') + ': ' + money(dueOn(DB, i)) + ', limit ' + dfmt(i.due)).join('\n') + '\n\nTotal: ' + money(l.reduce((t, i) => t + dueOn(DB, i), 0)) + '\n\nSi nou deja peye, voye resi a ban nou. Mèsi.' + waSign(); }
function waChoice(c) {
  const late = DB.vsm.invoices.some((i) => i.clientId === c.id && dueOn(DB, i) > 0 && i.due < today());
  const m = modal({ title: 'Mesaj pou ' + c.name, foot: false, body: '<div class="grid" style="gap:10px"><button class="btn big" data-w="h">Pran nouvèl li</button>' + (late ? '<button class="btn big" data-w="l">Fè l sonje fakti an reta yo</button>' : '') + '</div><p class="muted" style="margin-bottom:0">WhatsApp ap louvri ak mesaj la. Ou ka chanje l anvan ou voye l.</p>' });
  $$('[data-w]', m.el).forEach((b) => b.addEventListener('click', () => { m.close(); sendWa(c, b.dataset.w === 'l' ? waLate(c) : waHello(c)); }));
}

/* ================= RELVE KONT YON MUSO ================= */
function statementRows(c) {
  const l = DB.vsm.invoices.filter((i) => i.clientId === c.id && i.status !== 'anile' && i.net > 0).map((i) => ({ d: i.date, t: KIND_LABEL[i.kind] + (i.period ? ' ' + monthLabel(i.period) : '') + ' (' + i.no + ')', a: i.net, b: 0 }))
    .concat(DB.vsm.payments.filter((p) => p.clientId === c.id && !p.cancelled).map((p) => ({ d: p.date, t: 'Peman ' + METHODS[p.method] + ' (' + p.no + ')', a: 0, b: p.amount }))).sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : y.a - x.a));
  let s = 0; l.forEach((x) => { s = r2(s + x.a - x.b); x.s = s; }); return l;
}
function printStatement(c) {
  const l = statementRows(c); if (!l.length) { toast('MUSO sa a poko gen ni fakti ni peman.', true); return; }
  printDoc('<div class="doc">' + docHead('RELVE KONT', 'Nan dat ' + dfmt(today()), { vsm: 1 }) + '<div class="to"><div><b>MUSO</b>' + esc(c.name) + '<br>' + esc([c.commune, c.phone].filter(Boolean).join(' · ')) + '<br>Kòd kliyan: ' + esc(c.code) + '</div><div><b>Plan</b>' + esc((planById(DB, c.planId) || {}).name || '') + ' (' + c.members + ' manm)</div></div>' +
    '<table><thead><tr><th>Dat</th><th>Operasyon</th><th class="r">Fakti</th><th class="r">Peman</th><th class="r">Rete</th></tr></thead><tbody>' + l.map((x) => '<tr><td>' + dfmt(x.d) + '</td><td>' + esc(x.t) + '</td><td class="r">' + (x.a ? money(x.a, false) : '') + '</td><td class="r">' + (x.b ? money(x.b, false) : '') + '</td><td class="r">' + money(x.s, false) + '</td></tr>').join('') + '</tbody></table>' +
    '<table class="tot"><tr class="g"><td>Rete pou peye</td><td class="r">' + money(clientDue(DB, c.id)) + '</td></tr></table><div class="foot">' + esc(vsmName()) + (vset(DB).contact.phone ? ' · WhatsApp: ' + esc(vset(DB).contact.phone) : '') + '</div></div>', 'Releve ' + c.code + ' ' + c.name, vsmName());
}

/* ================= DOSYE TEKNIK + SIPÒ SOU PAJ YON MUSO ================= */
function clientCare(c) {
  const t = c.tech || {}; const last = vset(DB).lastApp; const old = t.version && last && olderVersion(t.version, last);
  const line = (k, v) => '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>'; const ts = DB.vsm.tickets.filter((x) => x.clientId === c.id);
  return '<div class="grid g2 mb"><div class="card"><div class="card-h"><h3>Kont MUSO a</h3><div class="sp"></div><button class="btn sm" data-c="tech">Modifye</button></div><div class="card-b">' +
    line('Vèsyon aplikasyon an', t.version ? esc(t.version) + (old ? ' <span class="tag late">dènye a se ' + esc(last) + '</span>' : '') : '—') + line('Aparèy yo', esc(t.devices || '—')) + line('Kont sipò pa w', esc(t.account || '—')) +
    line('Pèmisyon pou antre', t.access === 'wi' ? 'Wi, ' + esc(t.accessBy) + ', ' + dfmt(t.accessDate) : 'Non') +
    '<div class="row mt">' + (t.url ? '<button class="btn pri" data-c="open">' + ic('link') + 'Louvri kont MUSO a</button>' : '') + (t.console ? '<button class="btn" data-c="cons">' + ic('cloud') + 'Sèvè li</button>' : '') + '<label class="btn">' + ic('check') + 'Kontwole yon sovgad<input type="file" data-c-file hidden></label></div>' +
    '<p class="muted" style="margin:12px 0 0">' + (t.url ? 'Kont lan louvri nan navigatè a. Antre ak kont sipò pa w. Modpas yo pa janm ekri isit la.' : 'Chak MUSO gen pwòp sèvè pa l. Mete lyen aplikasyon li a pou w ka louvri l depi isit la.') + '</p></div></div>' +
    '<div class="card"><div class="card-h"><h3>Sipò</h3><div class="sp"></div><button class="btn sm" data-c="tk">' + ic('plus') + 'Nouvo pwoblèm</button></div>' + ticketTable(ts, true) + '</div></div>';
}
function bindClientCare(el, c) {
  const t = c.tech || {}; const enter = (u) => { if (t.access === 'wi') { openUrl(u); return; } confirmBox('Ou poko gen pèmisyon', 'Dosye a di ' + c.name + ' poko bay pèmisyon pou w antre nan kont li. Mande responsab la anvan, epi ekri non li nan dosye a.', 'Louvri kanmenm', () => openUrl(u)); };
  const A = { tech: () => formTech(c), open: () => enter(t.url), cons: () => enter(t.console), tk: () => formTicket(c.id) };
  $$('[data-c]', el).forEach((b) => b.addEventListener('click', () => A[b.dataset.c]()));
  const f = $('[data-c-file]', el); f.addEventListener('change', () => { if (f.files[0]) showCheck(f.files[0], c.name); f.value = ''; });
  bindTickets(el, DB.vsm.tickets.filter((x) => x.clientId === c.id));
}
function formTech(c) {
  const t = c.tech || {};
  openForm({ title: 'Kont ' + c.name, note: '<b>Pa ekri okenn modpas isit la.</b> Kenbe yo nan tèt ou oswa nan yon lòt aplikasyon modpas.', fields: [
    { k: 'url', label: 'Lyen aplikasyon MUSO a', val: t.url, full: 1, ph: 'https://…web.app', help: 'Adrès kote MUSO a louvri sistèm li sou Entènèt' },
    { k: 'console', label: 'Lyen sèvè li (Firebase)', val: t.console, full: 1, ph: 'https://console.firebase.google.com/project/…' },
    { k: 'version', label: 'Vèsyon aplikasyon an', val: t.version, ph: vset(DB).lastApp || '4.3.9' }, { k: 'devices', label: 'Aparèy yo', val: t.devices, ph: '12 Android, 2 iPhone, 1 PC' },
    { k: 'account', label: 'Non kont sipò pa w la', val: t.account, full: 1, help: 'Non pou antre a sèlman' },
    { k: 'access', label: 'MUSO a dakò pou w antre', type: 'select', opts: [['non', 'Non'], ['wi', 'Wi']], val: t.access || 'non' }, { k: 'accessBy', label: 'Kiyès ki bay pèmisyon an', val: t.accessBy }, { k: 'accessDate', label: 'Dat pèmisyon an', type: 'date', val: t.accessDate },
  ], submit: (v) => setTech(DB, c.id, v), msg: 'Dosye a anrejistre' });
}
async function showCheck(file, name) {
  try {
    const r = checkMusoFile(await readFileText(file), today());
    modal({ title: 'Kontwòl sovgad' + (name ? ' ' + name : ''), wide: 1, foot: '<button class="btn" data-x>Fèmen</button>',
      body: '<div class="note ' + (r.bad.length ? '' : 'blue') + ' mb">' + (r.bad.length ? r.bad.length + ' bagay pou gade' : 'Mwen pa jwenn okenn erè nan sovgad sa a.') + '</div>' + (r.bad.length ? '<ul class="bad">' + r.bad.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
        table([{ h: 'Lis', f: (x) => esc(x[0]) }, { h: 'Liy', r: 1, f: (x) => String(x[1]) }, { h: 'Total', r: 1, f: (x) => (x[3] ? money(x[2], false) : '') }], r.rows) +
        '<p class="muted">Vèsyon ' + esc(r.version || '?') + (r.date ? ', sovgad ' + dfmt(r.date) : '') + '. Fichye a li sou aparèy sa a sèlman. Anyen ladan l pa anrejistre isit la, epi anyen pa chanje kay MUSO a.</p>' });
  } catch (e) { toast(e.message, true); }
}

/* ================= TIKÈ SIPÒ ================= */
const tkTag = (t) => (t.status === 'rezoud' ? '<span class="tag paid">Rezoud</span>' : '<span class="tag ' + (t.urgent ? 'late' : t.status === 'travay' ? 'part' : 'open') + '">' + (t.urgent ? 'Ijan · ' : '') + TICKET_ST[t.status] + '</span>');
function ticketTable(l, small) {
  const rows = l.slice().sort((a, b) => (a.status === 'rezoud') - (b.status === 'rezoud') || (a.date < b.date ? 1 : -1));
  return table((small ? [] : [{ h: 'No', f: (t) => '<span class="pill">' + esc(t.no) + '</span>' }, { h: 'MUSO', f: (t) => esc(client(DB, t.clientId).name) }]).concat([{ h: 'Pwoblèm', f: (t) => '<b>' + esc(t.title) + '</b><div class="muted" style="font-size:12px">' + esc(TICKET_KIND[t.kind]) + '</div>' }, { h: 'Dat', f: (t) => dfmt(t.date) }, { h: 'Estati', f: tkTag }]), rows, { click: 1, empty: small ? 'Pa gen pwoblèm' : 'Pa gen pwoblèm ki anrejistre' });
}
function bindTickets(el, l) {
  const rows = l.slice().sort((a, b) => (a.status === 'rezoud') - (b.status === 'rezoud') || (a.date < b.date ? 1 : -1));
  const t = $$('table', el).pop(); if (t && rows.length) bindRows(t, rows, (x) => go('ticket', x.id));
}
function formTicket(cid) {
  if (!DB.vsm.clients.length) { toast('Ajoute yon MUSO anvan.', true); return; }
  openForm({ title: 'Nouvo pwoblèm', fields: [
    { k: 'clientId', label: 'MUSO', type: 'select', opts: clientOpts(), val: cid || '', req: 1, full: 1 }, { k: 'title', label: 'Pwoblèm nan', req: 1, full: 1, ph: 'Egz: yon manm pa ka konekte' },
    { k: 'kind', label: 'Kalite', type: 'select', opts: Object.entries(TICKET_KIND), val: 'koneksyon' }, { k: 'who', label: 'Kiyès ki rele', ph: 'Trezorye a' },
    { k: 'date', label: 'Dat', type: 'date', val: today() }, { k: 'urgent', label: 'Ijans', type: 'check', text: 'Li ijan' }, { k: 'detail', label: 'Detay', type: 'textarea', full: 1 },
  ], submit: (v) => addTicket(DB, v), done: (t) => go('ticket', t.id), msg: (t) => 'Tikè ' + t.no + ' louvri' });
}
PAGES.support = {
  title: () => 'Sipò MUSO', crumb: () => 'VITALITY SERVICE MUSO',
  render(el, top) {
    top.innerHTML = '<label class="btn">' + ic('check') + 'Kontwole yon sovgad<input type="file" id="ck" hidden></label><button class="btn pri" data-a="new">' + ic('plus') + 'Nouvo pwoblèm</button>';
    const l = DB.vsm.tickets; const open = l.filter((t) => t.status !== 'rezoud'); const st = PAGES.support.st || 'op'; const show = st === 'op' ? open : l;
    const done = l.filter((t) => t.status === 'rezoud'); const avg = done.length ? Math.round(done.reduce((s, t) => s + daysBetween(t.date, t.closed), 0) / done.length * 10) / 10 : null; const last = vset(DB).lastApp;
    const late = DB.vsm.clients.filter((c) => c.status === 'aktif' && last && c.tech && c.tech.version && olderVersion(c.tech.version, last)).length;
    el.innerHTML = '<div class="grid g3 mb">' + kpi('Pwoblèm ki louvri', String(open.length), open.filter((t) => t.urgent).length + ' ijan', open.some((t) => t.urgent) ? 'red' : 'gold') + kpi('Tan pou rezoud', avg == null ? '—' : avg + ' jou', done.length + ' rezoud', 'blue') + kpi('MUSO ki bezwen mizajou', last ? String(late) : '—', last ? 'Dènye vèsyon: ' + esc(last) : 'Mete dènye vèsyon an nan Paramèt') + '</div>' +
      '<div class="tabs"><button data-t="op" class="' + (st === 'op' ? 'on' : '') + '">Louvri (' + open.length + ')</button><button data-t="all" class="' + (st === 'all' ? 'on' : '') + '">Tout (' + l.length + ')</button></div><div class="card">' + ticketTable(show) + '</div>' +
      '<div class="note blue mt">Ou pa konnen kijan pou rezoud yon pwoblèm? <a data-go="ask" href="#">Mande Asistan an</a>. Li konnen sistèm MUSO a epi li mache san Entènèt.</div>';
    bindTickets(el, show); $$('[data-t]', el).forEach((b) => b.addEventListener('click', () => { PAGES.support.st = b.dataset.t; render(); }));
    $('[data-a=new]', top).addEventListener('click', () => formTicket()); $('#ck').addEventListener('change', (e) => { if (e.target.files[0]) showCheck(e.target.files[0]); e.target.value = ''; });
  },
};
PAGES.ticket = {
  title: () => (ticket(DB, STATE.param) || {}).title || 'Tikè', crumb: () => { const t = ticket(DB, STATE.param); return t ? 'Sipò · ' + t.no + ' · ' + client(DB, t.clientId).name : 'Sipò'; },
  render(el, top) {
    const t = ticket(DB, STATE.param); if (!t) { go('support'); return; } const c = client(DB, t.clientId);
    top.innerHTML = '<button class="btn" data-a="cl">Dosye MUSO a</button><button class="btn pri" data-a="add">Ekri sa w fè</button>';
    const tip = askGuide(t.title + ' ' + t.log.map((x) => x.txt).join(' '), t.kind); const same = DB.vsm.tickets.filter((x) => x.id !== t.id && x.kind === t.kind && x.status === 'rezoud').slice(-3).reverse();
    el.innerHTML = '<div class="grid g2"><div class="card"><div class="card-h"><h3>Istwa</h3><div class="sp"></div>' + tkTag(t) + '</div><ol class="log">' + (t.log.map((x) => '<li><time>' + dfmt(x.date) + (x.st ? ' · ' + TICKET_ST[x.st] : '') + '</time>' + (x.txt ? '<p>' + esc(x.txt) + '</p>' : '') + '</li>').join('') || '<li><p class="muted">Poko gen anyen ki ekri.</p></li>') + '</ol>' + (t.who ? '<p class="muted" style="padding:0 18px 14px;margin:0">Moun ki rele a: ' + esc(t.who) + '</p>' : '') + '</div>' +
      '<div><div class="card mb"><div class="card-h"><h3>Kijan pou rezoud li</h3></div><div class="card-b guide">' + (tip || '<p style="margin:0">Mwen pa gen yon repons prè pou sa. <a href="#" data-go="ask">Mande Asistan an</a> ak lòt mo.</p>') + '</div></div>' +
      (same.length ? '<div class="card"><div class="card-h"><h3>Menm kalite pwoblèm, deja rezoud</h3></div><ol class="log">' + same.map((x) => '<li><time>' + esc(x.no + ' · ' + x.title) + '</time><p>' + esc((x.log.slice().reverse().find((y) => y.st === 'rezoud') || {}).txt || '') + '</p></li>').join('') + '</ol></div>' : '') + '</div></div>';
    $('[data-a=cl]', top).addEventListener('click', () => go('client', c.id));
    $('[data-a=add]', top).addEventListener('click', () => openForm({ title: 'Tikè ' + t.no, fields: [{ k: 'txt', label: 'Sa w fè, sa w jwenn', type: 'textarea', full: 1 }, { k: 'status', label: 'Estati', type: 'select', opts: Object.entries(TICKET_ST), val: t.status === 'louvri' ? 'travay' : t.status }, { k: 'date', label: 'Dat', type: 'date', val: today() }], submit: (v) => noteTicket(DB, t.id, v), msg: 'Anrejistre' }));
  },
};

/* ================= ENKÒPORASYON ================= */
PAGES.company = {
  title: () => 'Enkòporasyon', crumb: () => DB.settings.company,
  render(el, top) {
    const S = DB.company.steps; const st = (k) => (S[k] || {}).st || 'non'; const done = COMPANY_STEPS.filter(([k]) => st(k) === 'fini').length; const P = DB.company.papers.slice().sort((a, b) => ((a.exp || '9') < (b.exp || '9') ? -1 : 1));
    top.innerHTML = '<button class="btn pri" data-a="pap">' + ic('plus') + 'Ajoute yon papye</button>';
    const exp = (p) => { if (!p.exp) return '<span class="muted">Pa gen dat fen</span>'; const n = daysBetween(today(), p.exp); return dfmt(p.exp) + ' <span class="tag ' + (n < 0 ? 'late' : n <= 30 ? 'open' : 'paid') + '">' + (n < 0 ? 'fini' : n + ' jou') + '</span>'; };
    el.innerHTML = '<div class="card mb"><div class="card-h"><h3>Etap pou konpayi a legal</h3><div class="sp"></div><b class="num">' + done + ' / ' + COMPANY_STEPS.length + '</b></div><div class="prog"><i style="width:' + Math.round(100 * done / COMPANY_STEPS.length) + '%"></i></div><ul class="steps">' +
      COMPANY_STEPS.map(([k, n, x], i) => '<li class="' + st(k) + '"><button data-step="' + k + '"><span class="n">' + (st(k) === 'fini' ? ic('check') : i + 1) + '</span><span class="tx"><b>' + esc(n) + '</b><small>' + esc((S[k] || {}).note || x) + '</small></span><span class="tag ' + ({ non: '', kous: 'part', fini: 'paid' })[st(k)] + '">' + STEP_ST[st(k)] + '</span></button></li>').join('') + '</ul></div>' +
      '<div class="card mb" id="papers"><div class="card-h"><h3>Papye konpayi a</h3></div>' + table([{ h: 'Papye', f: (p) => '<b>' + esc(p.name) + '</b>' + (p.svc !== HQ ? ' ' + svcTag(p.svc) : '') }, { h: 'Nimewo', k: 'no' }, { h: 'Fini', f: exp }, { h: 'Kote li ye', k: 'place' }], P, { click: 1, empty: 'Pa gen papye ankò', emptySub: ' Mete NIF, patant, otorizasyon, kontra. Aplikasyon an ap fè w sonje anvan yo fini.' }) + '</div>' +
      '<div class="card"><div class="card-h"><h3>Kisa « Inc. » vle di</h3></div><div class="card-b read"><p>« Inc. » se mo peyi ki pale angle yo mete dèyè non yon konpayi ki <b>enkòpore</b>. Sa vle di lalwa rekonèt konpayi a kòm yon « moun » apa: li gen pwòp non li, pwòp NIF li, pwòp kont bank li.</p><p><b>Sa sa chanje:</b> si konpayi a dwe lajan, an prensip se byen konpayi a ki reponn, pa kay ou ni lajan pèsonèl ou. Konpayi a kontinye menm si moun ki dirije l yo chanje.</p><p>An Ayiti, fòm ki pi sanble ak sa a se <b>sosyete anonim (S.A.)</b>. Anvan w itilize « Inc. » sou papye ofisyèl, mande notè a ki non legal konpayi a dwe pote.</p><p class="muted">Règ yo ak pri yo ka chanje. Verifye chak etap ak MCI, DGI, yon notè oswa yon kontab.</p></div></div>';
    $$('[data-step]', el).forEach((b) => b.addEventListener('click', () => { const s = COMPANY_STEPS.find((x) => x[0] === b.dataset.step); const v0 = S[s[0]] || {}; openForm({ title: s[1], note: esc(s[2]), fields: [{ k: 'st', label: 'Estati', type: 'select', opts: Object.entries(STEP_ST), val: v0.st || 'non' }, { k: 'date', label: 'Dat', type: 'date', val: v0.date || '' }, { k: 'note', label: 'Nòt', type: 'textarea', val: v0.note, full: 1, ph: 'Moun ou te wè, pri, sa ki manke…' }], submit: (v) => { DB.company.steps[s[0]] = v; }, msg: 'Anrejistre' }); }));
    bindRows($('#papers', el), P, formPaper); $('[data-a=pap]', top).addEventListener('click', () => formPaper());
  },
};
function formPaper(p) {
  const isNew = !p; p = p || {};
  const m = openForm({ title: isNew ? 'Nouvo papye' : p.name, fields: [
    { k: 'name', label: 'Non papye a', val: p.name, req: 1, full: 1, ph: 'Egz: Patant 2026-2027' }, { k: 'no', label: 'Nimewo', val: p.no }, { k: 'svc', label: 'Pou kiyès', type: 'select', opts: ents().map((e) => [e.code, e.name]), val: p.svc || HQ },
    { k: 'from', label: 'Dat li fèt', type: 'date', val: p.from }, { k: 'exp', label: 'Dat li fini', type: 'date', val: p.exp, help: 'Aplikasyon an ap fè w sonje 30 jou anvan' }, { k: 'place', label: 'Kote papye a ye', val: p.place, full: 1, ph: 'Egz: bwat nwa nan biwo a' }, { k: 'note', label: 'Nòt', type: 'textarea', val: p.note, full: 1 },
  ], submit: (v) => addPaper(DB, Object.assign(v, { id: p.id })), msg: 'Papye a anrejistre' });
  if (!isNew) { const b = document.createElement('button'); b.className = 'btn danger'; b.textContent = 'Retire papye a'; b.addEventListener('click', () => { m.close(); confirmBox('Retire « ' + p.name + ' »?', 'Fich la ap efase nan aplikasyon an. Vrè papye a pa konsène.', 'Wi, retire', () => { tx(() => { DB.company.papers = DB.company.papers.filter((x) => x.id !== p.id); }); toast('Papye a retire'); render(); }); }); $('.modal-f', m.el).prepend(b); }
}
