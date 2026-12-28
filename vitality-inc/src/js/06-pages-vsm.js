/* Paj VITALITY SERVICE MUSO */
'use strict';

const CL_STATUS = { prospect: 'Pwospè', aktif: 'Aktif', sispann: 'Sispann' };
function planOpts() { return vset(DB).plans.map((p) => [p.id, p.name + ' (' + (p.max ? '≤ ' + p.max : '> ' + vset(DB).plans[vset(DB).plans.length - 2].max) + ' manm)']); }
function clientOpts(filter) { return [['', '— Chwazi MUSO a —']].concat(DB.vsm.clients.filter(filter || (() => true)).map((c) => [c.id, c.code + ' · ' + c.name])); }
function affOpts() { return [['', 'Okenn (MUSO a vin pou kont li)']].concat(DB.vsm.affiliates.map((a) => [a.id, a.code + ' · ' + a.name + (a.type === 'muso' ? ' (MUSO kliyan)' : '')])); }
function clTag(c) { return '<span class="tag ' + (c.status === 'aktif' ? 'paid' : c.status === 'prospect' ? 'part' : 'void') + '">' + CL_STATUS[c.status] + '</span>'; }

function vsmName() { return (service(DB, VSM) || {}).name || 'VITALITY SERVICE MUSO'; }

/* ================= APÈSI SÈVIS LA ================= */
PAGES.vsm = {
  title: () => 'VITALITY SERVICE MUSO', crumb: () => 'Apèsi sèvis la · ane fiskal ' + fy().label,
  render(el, top) {
    top.innerHTML = '<button class="btn hide-m" data-a="acc">Kontabilite</button><button class="btn hide-m" data-a="ic">Voye bay INC</button><button class="btn" data-a="mon">Fakti antretyen mwa a</button><button class="btn pri" data-a="cl">' + ic('plus') + 'Nouvo MUSO</button>';
    const f = fy(); const is = incomeStatement(vb(DB), { from: f.from, to: f.to }).totals;
    const cl = DB.vsm.clients; const act = cl.filter((c) => c.status === 'aktif');
    const mrr = act.reduce((t, c) => t + ((planById(DB, c.planId) || {}).monthly || 0), 0);
    const open = DB.vsm.invoices.filter((i) => i.status === 'ouvè' || i.status === 'pasyèl');
    const late = open.filter((i) => i.due < today());
    const comDue = DB.vsm.commissions.filter((k) => k.status === 'pou peye');
    const byPlan = vset(DB).plans.map((p) => ({ p, n: act.filter((c) => c.planId === p.id).length }));
    const per = today().slice(0, 7); const monthDone = act.filter((c) => DB.vsm.invoices.some((i) => i.clientId === c.id && i.kind === 'monthly' && i.period === per && i.status !== 'anile')).length;
    el.innerHTML = '<div class="grid g4 mb">' + kpi('MUSO aktif', String(act.length), cl.filter((c) => c.status === 'prospect').length + ' pwospè', 'gold') + kpi('Revni ' + f.label, money(is.rev), 'Rezilta: ' + money(is.res) + ' · Lajan: ' + money(cashTotal(vb(DB)))) +
      kpi('Antretyen chak mwa', money(mrr), monthDone + '/' + act.length + ' fakti ' + monthLabel(per), 'blue') + kpi('Pou resevwa', money(open.reduce((t, i) => t + dueOn(DB, i), 0)), late.length + ' fakti an reta', late.length ? 'red' : '') + '</div>' +
      (act.length && monthDone < act.length ? '<div class="note mb">' + (act.length - monthDone) + ' MUSO poko gen fakti antretyen pou ' + monthLabel(per) + '. <a href="#" data-a2="mon">Fè yo kounya →</a></div>' : '') +
      '<div class="grid g2 mb"><div class="card"><div class="card-h"><h3>Fakti an reta</h3><div class="sp"></div><a data-go="invoices">Tout fakti →</a></div>' +
      table([{ h: 'Fakti', f: (i) => '<span class="pill">' + esc(i.no) + '</span>' }, { h: 'MUSO', f: (i) => esc(client(DB, i.clientId).name) }, { h: 'Echeyans', f: (i) => dfmt(i.due) }, { h: 'Rete', r: 1, f: (i) => money(dueOn(DB, i), false) }], late, { empty: 'Okenn fakti an reta', click: 1 }) + '</div>' +
      '<div class="card"><div class="card-h"><h3>MUSO aktif pa plan</h3></div><div class="card-b">' + byPlan.map((x) => '<div class="bar-line"><b>' + esc(x.p.name) + '</b><div class="bar"><i style="width:' + Math.round(100 * x.n / Math.max(1, act.length)) + '%;background:var(--gold)"></i></div><span class="num" style="text-align:right">' + x.n + ' MUSO</span></div>').join('') +
      '<div class="note blue mt">Komisyon afilye pou peye: <b>' + money(comDue.reduce((t, k) => t + k.amount, 0)) + '</b> (' + comDue.length + ') · <a data-go="affiliates">Wè yo →</a></div></div></div></div>';
    bindRows(el, late, (i) => showInvoice(i));
    const A = { cl: () => formClient(), mon: formMonthly, ic: () => formInterco(VSM), acc: () => { BOOKC = VSM; go('cash'); } };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
    $$('[data-a2]', el).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); formMonthly(); }));
  },
};

/* ================= KLIYAN ================= */
function formClient(c) {
  const isNew = !c; c = c || {};
  openForm({ title: isNew ? 'Nouvo MUSO ki adere' : 'Modifye ' + c.name, fields: [
    { k: 'name', label: 'Non MUSO a', val: c.name, req: 1, full: 1 },
    { k: 'members', label: 'Kantite manm', type: 'number', val: c.members, min: 0, help: 'Plan an chwazi otomatikman' },
    { k: 'planId', label: 'Plan', type: 'select', opts: [['', 'Otomatik dapre manm yo']].concat(planOpts()), val: isNew ? '' : c.planId },
    { k: 'commune', label: 'Komin / zòn', val: c.commune },
    { k: 'phone', label: 'Telefòn', val: c.phone },
    { k: 'contact', label: 'Moun kontak (prezidan, trezorye…)', val: c.contact, full: 1 },
    { k: 'status', label: 'Estati', type: 'select', opts: Object.entries(CL_STATUS), val: c.status || 'aktif' },
    { k: 'startDate', label: 'Dat kòmansman antretyen', type: 'date', val: c.startDate || today() },
    { k: 'affId', label: 'Kòd afilye ki voye l', type: 'select', opts: affOpts(), val: c.affId || '', full: 1, help: 'Kòd la dwe bay depi premye kontak la' },
    { k: 'freeMonths', label: 'Mwa gratis ki rete', type: 'number', min: 0, val: isNew ? (vset(DB).firstMonthFree ? 1 : 0) : c.freeMonths, help: 'Premye mwa gratis + rekòmandasyon' },
    { k: 'follow', label: 'Dat pou rele l', type: 'date', val: c.follow || '', help: 'Aplikasyon an ap fè w sonje' },
    { k: 'notes', label: 'Nòt', type: 'textarea', val: c.notes, full: 1 },
  ], submit: (v) => {
    if (!v.planId) v.planId = planFor(DB, v.members).id;
    if (isNew) { const n = addClient(DB, v); STATE.param = n.id; return n; }
    return updateClient(DB, c.id, v);
  }, done: (r) => (isNew ? afterNewClient(r) : render()), msg: isNew ? 'MUSO a ajoute' : 'Modifye' });
}
function afterNewClient(c) {
  go('client', c.id);
  if (c.status === 'prospect') return;
  confirmBox('Fè fakti enstalasyon an?', 'Plan ' + planById(DB, c.planId).name + ': ' + money(planById(DB, c.planId).install) + (promoFor(DB, today()) ? ', ak ' + promoFor(DB, today()).label + ' -' + promoFor(DB, today()).pct + ' %' : '') + '.', 'Wi, fè fakti a', () => {
    try { const inv = tx(() => installInvoice(DB, c.id, today())); render(); showInvoice(inv); } catch (e) { toast(e.message, true); }
  });
}
PAGES.clients = {
  title: () => 'MUSO ki adere yo', crumb: () => 'VITALITY SERVICE MUSO',
  render(el, top) {
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn pri" data-a="new">' + ic('plus') + 'Nouvo MUSO</button>';
    const q = (PAGES.clients.q || '').toLowerCase(); const st = PAGES.clients.st || '';
    const rows = DB.vsm.clients.filter((c) => (!st || c.status === st) && (!q || (c.name + ' ' + c.code + ' ' + c.commune + ' ' + c.contact).toLowerCase().includes(q)));
    el.innerHTML = '<div class="filters"><label>Chèche<input class="in search" id="cq" value="' + esc(PAGES.clients.q || '') + '" placeholder="Non, kòd, komin…"></label><label>Estati<select class="in" id="cs"><option value="">Tout</option>' + Object.entries(CL_STATUS).map(([k, l]) => '<option value="' + k + '"' + (k === st ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label></div>' +
      '<div class="card">' + table([{ h: 'Kòd', f: (c) => '<span class="pill">' + esc(c.code) + '</span>' }, { h: 'MUSO', f: (c) => '<b>' + esc(c.name) + '</b><div class="muted" style="font-size:12px">' + esc([c.commune, c.contact].filter(Boolean).join(' · ')) + '</div>' },
        { h: 'Manm', r: 1, k: 'members' }, { h: 'Plan', f: (c) => esc((planById(DB, c.planId) || {}).name || '') }, { h: 'Estati', f: clTag }, { h: 'Afilye', f: (c) => esc((affiliate(DB, c.affId) || {}).code || '') }, { h: 'Dwe', r: 1, f: (c) => { const d = clientDue(DB, c.id); return d ? '<b>' + money(d, false) + '</b>' : '<span class="muted">0</span>'; } }],
      rows, { click: 1, empty: 'Pa gen MUSO ki adere ankò', emptySub: ' Klike "Nouvo MUSO" pou ajoute premye a.' }) + '</div>';
    bindRows(el, rows, (c) => go('client', c.id));
    $('#cq').addEventListener('change', (e) => { PAGES.clients.q = e.target.value; render(); });
    $('#cs').addEventListener('change', (e) => { PAGES.clients.st = e.target.value; render(); });
    const A = { new: () => formClient(), csv: () => csv('muso-kliyan', [['Kod', 'Non', 'Komin', 'Kontak', 'Telefon', 'Manm', 'Plan', 'Estati', 'Afilye', 'Dwe']].concat(DB.vsm.clients.map((c) => [c.code, c.name, c.commune, c.contact, c.phone, c.members, (planById(DB, c.planId) || {}).name, c.status, (affiliate(DB, c.affId) || {}).code || '', clientDue(DB, c.id)]))) };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};
PAGES.client = {
  title: () => (client(DB, STATE.param) || {}).name || 'MUSO', crumb: () => 'MUSO ki adere · ' + ((client(DB, STATE.param) || {}).code || ''),
  render(el, top) {
    const c = client(DB, STATE.param); if (!c) { go('clients'); return; }
    const p = planById(DB, c.planId) || {};
    const invs = DB.vsm.invoices.filter((i) => i.clientId === c.id).sort((a, b) => (a.date < b.date ? 1 : -1));
    const pays = DB.vsm.payments.filter((x) => x.clientId === c.id && !x.cancelled);
    const hasInstall = invs.some((i) => i.kind === 'install' && i.status !== 'anile');
    top.innerHTML = '<button class="btn" data-a="edit">Modifye</button><button class="btn" data-a="wa">' + ic('wa') + 'WhatsApp</button><button class="btn" data-a="rel">' + ic('doc') + 'Relve</button><button class="btn" data-a="inv">' + ic('inv') + 'Fakti</button><button class="btn pri" data-a="pay">' + ic('pay') + 'Peman</button>';
    const aff = affiliate(DB, c.affId); const asAff = DB.vsm.affiliates.find((a) => a.type === 'muso' && a.clientId === c.id);
    el.innerHTML = '<div class="grid g4 mb">' + kpi('Plan', esc(p.name || '—'), c.members + ' manm · ' + money(p.monthly || 0) + '/mwa', 'gold') + kpi('Total fakti', money(invs.filter((i) => i.status !== 'anile').reduce((t, i) => t + i.net, 0)), invs.length + ' fakti') + kpi('Total peye', money(pays.reduce((t, x) => t + x.amount, 0)), pays.length + ' peman', 'blue') + kpi('Rete pou peye', money(clientDue(DB, c.id)), c.freeMonths ? c.freeMonths + ' mwa gratis ki rete' : 'Pa gen mwa gratis', clientDue(DB, c.id) ? 'red' : '') + '</div>' +
      '<div class="grid g2 mb"><div class="card"><div class="card-h"><h3>Enfòmasyon</h3><div class="sp"></div>' + clTag(c) + '</div><div class="card-b" style="line-height:1.9">' +
      [['Kòd', c.code], ['Komin', c.commune], ['Kontak', c.contact], ['Telefòn', c.phone], ['Kòmansman', dlong(c.startDate)], ['Pou rele', c.follow ? dlong(c.follow) : ''], ['Afilye', aff ? aff.code + ' · ' + aff.name : '—']].map(([k, v]) => '<div><span class="muted" style="display:inline-block;width:110px">' + k + '</span><b>' + esc(v || '—') + '</b></div>').join('') + (c.notes ? '<div class="note mt">' + esc(c.notes) + '</div>' : '') + '</div></div>' +
      '<div class="card"><div class="card-h"><h3>Rekòmandasyon</h3></div><div class="card-b">' + (asAff ? '<p style="margin:0 0 8px">Kòd MUSO sa a: <span class="pill" style="font-size:14px">' + esc(asAff.code) + '</span></p><p class="muted" style="margin:0">Chak MUSO li voye ki peye enstalasyon an = 1 mwa antretyen gratis.</p><button class="btn sm mt" id="aff-kat">Kat afilye</button>' : '<p class="muted" style="margin:0 0 10px">MUSO sa a poko gen kòd rekòmandasyon. Ba l youn pou l ka voye lòt MUSO epi jwenn mwa gratis.</p><button class="btn gold" id="mk-aff">Kreye kòd rekòmandasyon</button>') +
      (!hasInstall ? '<div class="note mt">Pa gen fakti enstalasyon. <a href="#" id="mk-inst">Fè l kounya →</a></div>' : '') + '</div></div></div>' +
      '<div class="card mb" id="cl-inv"><div class="card-h"><h3>Fakti</h3></div>' + table([{ h: 'No', f: (i) => '<span class="pill">' + esc(i.no) + '</span>' }, { h: 'Dat', f: (i) => dfmt(i.date) }, { h: 'Kalite', f: (i) => esc(KIND_LABEL[i.kind]) + (i.period ? ' · ' + monthLabel(i.period) : '') }, { h: 'Montan', r: 1, f: (i) => money(i.net, false) }, { h: 'Rete', r: 1, f: (i) => money(dueOn(DB, i), false) }, { h: 'Estati', f: invTag }], invs, { click: 1, empty: 'Pa gen fakti' }) + '</div>';
    el.insertAdjacentHTML('beforeend', clientCare(c)); bindClientCare(el, c);
    bindRows($('#cl-inv', el), invs, showInvoice);
    const A = { edit: () => formClient(c), wa: () => waChoice(c), rel: () => printStatement(c), inv: () => formInvoice(c.id), pay: () => formPayment(c.id) };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
    const kt = $('#aff-kat'); if (kt) kt.addEventListener('click', () => showAffCard(asAff));
    const ma = $('#mk-aff'); if (ma) ma.addEventListener('click', () => { try { const a = tx(() => addAffiliate(DB, { name: c.name, type: 'muso', clientId: c.id, phone: c.phone, commune: c.commune })); toast('Kòd ' + a.code + ' kreye'); render(); } catch (e) { toast(e.message, true); } });
    const mi = $('#mk-inst'); if (mi) mi.addEventListener('click', (e) => { e.preventDefault(); try { const inv = tx(() => installInvoice(DB, c.id, today())); render(); showInvoice(inv); } catch (er) { toast(er.message, true); } });
  },
};

/* ================= FAKTI ================= */
function formInvoice(clientId) {
  const pr = promoFor(DB, today());
  modal({ title: 'Nouvo fakti', wide: 1, ok: 'Kreye fakti a',
    body: '<div class="fg">' + fieldHtml({ k: 'clientId', label: 'MUSO', type: 'select', opts: clientOpts((c) => c.status !== 'sispann'), val: clientId || '', req: 1 }) +
      fieldHtml({ k: 'kind', label: 'Kalite', type: 'select', opts: Object.entries(KIND_LABEL), val: 'install' }) + fieldHtml({ k: 'date', label: 'Dat', type: 'date', val: today() }) + fieldHtml({ k: 'period', label: 'Mwa (pou antretyen)', type: 'month', val: today().slice(0, 7) }) +
      fieldHtml({ k: 'label', label: 'Deskripsyon', full: 1 }) + fieldHtml({ k: 'price', label: 'Pri', type: 'number', min: 0 }) + fieldHtml({ k: 'qty', label: 'Kantite', type: 'number', val: 1, min: 1 }) +
      fieldHtml({ k: 'discountPct', label: 'Rabè (%)', type: 'number', val: 0, min: 0 }) + fieldHtml({ k: 'discountLabel', label: 'Rezon rabè a', ph: 'Egz: Kado Nwèl' }) + '</div><div class="sum" id="isum"></div>' +
      (pr ? '<p class="muted">' + esc(pr.label) + ' -' + pr.pct + ' % aktif jiska ' + dfmt(pr.to) + ' (sou enstalasyon).</p>' : ''),
    onRender(ov) {
      const g = (k) => $('[data-k=' + k + ']', ov);
      const fill = () => {
        const c = client(DB, g('clientId').value); const p = c ? planById(DB, c.planId) : null; const k = g('kind').value;
        if (p && k === 'install') { g('price').value = p.install; g('label').value = 'Enstalasyon sistèm MUSO — plan ' + p.name; g('discountPct').value = pr ? pr.pct : 0; g('discountLabel').value = pr ? pr.label + ' -' + pr.pct + ' %' : ''; }
        else if (p && k === 'monthly') { g('price').value = p.monthly; g('label').value = 'Antretyen sistèm MUSO — ' + monthLabel(g('period').value || today().slice(0, 7)) + ' (plan ' + p.name + ')'; g('discountPct').value = 0; g('discountLabel').value = ''; }
        else if (k === 'refe') { g('price').value = 7500; g('label').value = 'Refè kont MUSO (done ansyen yo)'; g('discountPct').value = 0; g('discountLabel').value = ''; }
        else if (k === 'other') { g('price').value = ''; g('label').value = ''; g('discountPct').value = 0; }
        sum();
      };
      const sum = () => { const gross = (Number(g('price').value) || 0) * (Number(g('qty').value) || 1); const d = r2(gross * (Number(g('discountPct').value) || 0) / 100); const ht = gross - d; const t = DB.settings.tca.on ? r2(ht * DB.settings.tca.rate / 100) : 0;
        $('#isum', ov).innerHTML = '<span>Pri nòmal</span><b class="num">' + money(gross) + '</b>' + (d ? '<span>Rabè</span><b class="num">−' + money(d) + '</b>' : '') + (t ? '<span>TCA ' + DB.settings.tca.rate + ' %</span><b class="num">' + money(t) + '</b>' : '') + '<span class="big">Total</span><b class="big num">' + money(ht + t) + '</b>'; };
      ['clientId', 'kind', 'period'].forEach((k) => g(k).addEventListener('change', fill)); ov.addEventListener('input', sum); fill();
    },
    onOk(ov) {
      const v = formVals(ov);
      if (v.kind === 'monthly' && DB.vsm.invoices.some((i) => i.clientId === v.clientId && i.kind === 'monthly' && i.period === v.period && i.status !== 'anile')) throw new Error('MUSO sa a deja gen fakti antretyen pou ' + monthLabel(v.period));
      if (v.kind === 'install' && DB.vsm.invoices.some((i) => i.clientId === v.clientId && i.kind === 'install' && i.status !== 'anile')) throw new Error('MUSO sa a deja gen fakti enstalasyon');
      const inv = tx(() => createInvoice(DB, { clientId: v.clientId, date: v.date, kind: v.kind, period: v.kind === 'monthly' ? v.period : '', items: [{ label: v.label, qty: v.qty, price: v.price }], discountPct: v.discountPct, discountLabel: v.discountLabel }));
      render(); setTimeout(() => showInvoice(inv), 50);
    } });
}
function formMonthly() {
  const per = today().slice(0, 7);
  openForm({ title: 'Fakti antretyen pou tout MUSO aktif', note: 'Yon fakti ap fèt pou chak MUSO aktif ki poko genyen pou mwa a. Mwa gratis yo (premye mwa, rekòmandasyon) aplike otomatikman.', fields: [
    { k: 'period', label: 'Mwa', type: 'month', val: per, req: 1 }, { k: 'date', label: 'Dat fakti yo', type: 'date', val: today(), req: 1 }],
  submit: (v) => monthlyRun(DB, v.period, v.date), msg: (r) => (r.length ? r.length + ' fakti kreye (' + r.filter((i) => i.freeMonth).length + ' gratis)' : 'Tout MUSO yo te deja gen fakti pou mwa sa a') });
}
function showInvoice(inv) {
  const c = client(DB, inv.clientId); const pays = DB.vsm.payments.filter((x) => x.invoiceId === inv.id && !x.cancelled);
  const com = DB.vsm.commissions.find((k) => k.invoiceId === inv.id && !k.cancelled);
  const m = modal({ title: 'Fakti ' + inv.no, wide: 1, foot: '<button class="btn" data-x>Fèmen</button>' + (inv.status !== 'anile' && !pays.length ? '<button class="btn danger" data-b="void">Anile fakti a</button>' : '') + '<button class="btn" data-b="wa">' + ic('wa') + 'Mesaj WhatsApp</button><button class="btn" data-b="print">' + ic('print') + 'PDF / enprime</button>' + (dueOn(DB, inv) > 0 ? '<button class="btn pri" data-b="pay">Resevwa peman</button>' : ''),
    body: '<div class="row mb" style="justify-content:space-between"><div><b style="font-size:16px">' + esc(c.name) + '</b><div class="muted">' + esc(c.code) + ' · ' + esc(KIND_LABEL[inv.kind]) + (inv.period ? ' · ' + monthLabel(inv.period) : '') + '</div></div>' + invTag(inv) + '</div>' +
      table([{ h: 'Deskripsyon', k: 'label' }, { h: 'Kantite', r: 1, k: 'qty' }, { h: 'Pri', r: 1, f: (i) => money(i.price, false) }, { h: 'Total', r: 1, f: (i) => money(i.qty * i.price, false) }], inv.items) +
      '<div class="sum"><span>Pri nòmal</span><b class="num">' + money(inv.gross) + '</b>' + (inv.discount ? '<span>' + esc(inv.discLabel) + '</span><b class="num">−' + money(inv.discount) + '</b>' : '') + (inv.tca ? '<span>TCA</span><b class="num">' + money(inv.tca) + '</b>' : '') + '<span class="big">Total</span><b class="big num">' + money(inv.net) + '</b><span>Deja peye</span><b class="num">' + money(paidOn(DB, inv.id)) + '</b><span>Rete</span><b class="num">' + money(dueOn(DB, inv)) + '</b></div>' +
      (pays.length ? '<h4 style="margin:18px 0 6px">Peman</h4>' + table([{ h: 'Resi', f: (x) => '<span class="pill">' + esc(x.no) + '</span>' }, { h: 'Dat', f: (x) => dfmt(x.date) }, { h: 'Kijan', f: (x) => METHODS[x.method] + (x.ref ? ' · ' + esc(x.ref) : '') }, { h: 'Montan', r: 1, f: (x) => money(x.amount, false) }, { h: '', f: () => '<button class="btn sm">Resi</button>' }], pays, { click: 1 }) : '') +
      (com ? '<div class="note blue mt">Afilyasyon: ' + (com.reward === 'month' ? '1 mwa gratis bay ' + esc(affiliate(DB, com.affId).name) : 'komisyon ' + com.rate + ' % = <b>' + money(com.amount) + '</b> pou ' + esc(affiliate(DB, com.affId).code) + ' (' + com.status + ')') + '</div>' : (c.affId && inv.kind === 'install' && inv.status !== 'peye' ? '<div class="note mt">Komisyon afilye a ap kreye otomatikman lè fakti a fin peye.</div>' : '')) +
      (inv.status === 'anile' ? '<div class="note mt">Fakti sa a anile' + (inv.cancelWhy ? ': ' + esc(inv.cancelWhy) : '') + '.</div>' : '') });
  bindRows(m.el, pays, (x) => printReceipt(x));
  const B = {
    print: () => printInvoice(inv), wa: () => sendWa(c, waInvoice(inv)), pay: () => { m.close(); formPayment(c.id, inv.id); },
    void: () => { m.close(); openForm({ title: 'Anile fakti ' + inv.no, note: 'Fakti a ap rete nan lis la ak mak "Anile". Kontabilite a ap kontrepase l.', fields: [{ k: 'why', label: 'Rezon', full: 1, req: 1 }], submit: (v) => cancelInvoice(DB, inv.id, today(), v.why), msg: 'Fakti a anile' }); },
  };
  $$('[data-b]', m.el).forEach((b) => b.addEventListener('click', () => B[b.dataset.b]()));
}
function printInvoice(inv) {
  const c = client(DB, inv.clientId); const paid = paidOn(DB, inv.id);
  printDoc('<div class="doc">' + docHead('FAKTI', '<b>' + esc(inv.no) + '</b><br>Dat: ' + dfmt(inv.date) + '<br>Echeyans: ' + dfmt(inv.due), { vsm: 1 }) +
    '<div class="to"><div><b>Fakti pou</b>' + esc(c.name) + '<br>' + esc([c.contact, c.commune, c.phone].filter(Boolean).join(' · ')) + '<br>Kòd kliyan: ' + esc(c.code) + '</div><div><b>Detay</b>' + esc(KIND_LABEL[inv.kind]) + (inv.period ? ' · ' + monthLabel(inv.period) : '') + '<br>Plan: ' + esc((planById(DB, c.planId) || {}).name || '') + ' (' + c.members + ' manm)</div></div>' +
    '<table><thead><tr><th>Deskripsyon</th><th class="r">Kantite</th><th class="r">Pri</th><th class="r">Total</th></tr></thead><tbody>' + inv.items.map((i) => '<tr><td>' + esc(i.label) + '</td><td class="r">' + i.qty + '</td><td class="r">' + money(i.price) + '</td><td class="r">' + money(i.qty * i.price) + '</td></tr>').join('') + '</tbody></table>' +
    '<table class="tot"><tr><td>Pri nòmal</td><td class="r">' + money(inv.gross) + '</td></tr>' + (inv.discount ? '<tr><td>' + esc(inv.discLabel) + '</td><td class="r">−' + money(inv.discount) + '</td></tr>' : '') + (inv.tca ? '<tr><td>TCA ' + DB.settings.tca.rate + ' %</td><td class="r">' + money(inv.tca) + '</td></tr>' : '') +
    '<tr class="g"><td>TOTAL</td><td class="r">' + money(inv.net) + '</td></tr>' + (paid ? '<tr><td>Deja peye</td><td class="r">' + money(paid) + '</td></tr><tr><td><b>Rete pou peye</b></td><td class="r"><b>' + money(dueOn(DB, inv)) + '</b></td></tr>' : '') + '</table>' +
    (inv.status === 'peye' ? '<p style="text-align:right;margin-top:16px"><span class="stamp">PEYE</span></p>' : inv.status === 'anile' ? '<p style="text-align:right;margin-top:16px"><span class="stamp" style="border-color:#B3261E;color:#B3261E">ANILE</span></p>' : '<p style="margin-top:18px"><b>Kijan pou peye:</b> MonCash, NatCash, kach oswa vireman bank. Mete nimewo fakti a (' + esc(inv.no) + ') kòm referans.</p>') +
    '<div class="foot">Mèsi paske nou fè VITALITY SERVICE MUSO konfyans.' + (vset(DB).contact.phone ? ' · WhatsApp: ' + esc(vset(DB).contact.phone) : '') + '</div></div>', 'Fakti ' + inv.no + ' ' + c.name, vsmName());
}
PAGES.invoices = {
  title: () => 'Fakti', crumb: () => 'VITALITY SERVICE MUSO',
  render(el, top) {
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn" data-a="mon">Antretyen mwa a</button><button class="btn pri" data-a="new">' + ic('plus') + 'Nouvo fakti</button>';
    const f = filt(); const st = PAGES.invoices.st || ''; const q = (PAGES.invoices.q || '').toLowerCase();
    const rows = DB.vsm.invoices.filter((i) => (!f.from || i.date >= f.from) && (!f.to || i.date <= f.to) && (!q || (i.no + ' ' + client(DB, i.clientId).name).toLowerCase().includes(q)) &&
      (!st || (st === 'reta' ? (i.status === 'ouvè' || i.status === 'pasyèl') && i.due < today() : st === 'dwe' ? i.status === 'ouvè' || i.status === 'pasyèl' : i.status === st))).sort((a, b) => (a.no < b.no ? 1 : -1));
    const live = rows.filter((i) => i.status !== 'anile');
    el.innerHTML = periodBar('<label>Estati<select class="in" id="ist">' + [['', 'Tout'], ['dwe', 'Pou peye'], ['reta', 'An reta'], ['peye', 'Peye'], ['anile', 'Anile']].map(([k, l]) => '<option value="' + k + '"' + (k === st ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label><label>Chèche<input class="in search" id="iq" value="' + esc(PAGES.invoices.q || '') + '" placeholder="Nimewo, MUSO…"></label>') +
      '<div class="card">' + table([{ h: 'No', f: (i) => '<span class="pill">' + esc(i.no) + '</span>' }, { h: 'Dat', f: (i) => dfmt(i.date) }, { h: 'MUSO', f: (i) => esc(client(DB, i.clientId).name) }, { h: 'Kalite', f: (i) => esc(KIND_LABEL[i.kind]) + (i.period ? ' · ' + monthLabel(i.period) : '') },
        { h: 'Rabè', r: 1, f: (i) => (i.discount ? money(i.discount, false) : '') }, { h: 'Total', r: 1, f: (i) => money(i.net, false) }, { h: 'Rete', r: 1, f: (i) => money(dueOn(DB, i), false) }, { h: 'Estati', f: invTag }], rows,
      { click: 1, empty: 'Pa gen fakti nan peryòd sa a', foot: ['Total', '', '', '', money(live.reduce((t, i) => t + i.discount, 0), false), money(live.reduce((t, i) => t + i.net, 0), false), money(live.reduce((t, i) => t + dueOn(DB, i), 0), false), ''] }) + '</div>';
    bindPeriod(el); bindRows(el, rows, showInvoice);
    $('#ist').addEventListener('change', (e) => { PAGES.invoices.st = e.target.value; render(); });
    $('#iq').addEventListener('change', (e) => { PAGES.invoices.q = e.target.value; render(); });
    const A = { new: () => formInvoice(), mon: formMonthly, csv: () => csv('fakti', [['No', 'Dat', 'Echeyans', 'MUSO', 'Kalite', 'Mwa', 'Pri nomal', 'Rabe', 'TCA', 'Total', 'Peye', 'Rete', 'Estati']].concat(rows.map((i) => [i.no, i.date, i.due, client(DB, i.clientId).name, KIND_LABEL[i.kind], i.period, i.gross, i.discount, i.tca, i.net, paidOn(DB, i.id), dueOn(DB, i), i.status]))) };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};

/* ================= PEMAN ================= */
function formPayment(clientId, invoiceId) {
  const open = DB.vsm.invoices.filter((i) => (i.status === 'ouvè' || i.status === 'pasyèl') && (!clientId || i.clientId === clientId));
  if (!open.length) { toast(clientId ? 'MUSO sa a pa gen fakti pou peye' : 'Pa gen fakti pou peye. Fè yon fakti anvan.', true); return; }
  openForm({ title: 'Resevwa yon peman', fields: [
    { k: 'invoiceId', label: 'Fakti', type: 'select', full: 1, opts: open.map((i) => [i.id, i.no + ' · ' + client(DB, i.clientId).name + ' · rete ' + money(dueOn(DB, i))]), val: invoiceId || open[0].id },
    { k: 'amount', label: 'Montan resevwa', type: 'number', req: 1, min: 0 },
    { k: 'method', label: 'Kijan li peye', type: 'select', opts: treasuryOpts(), val: '5121' },
    { k: 'date', label: 'Dat', type: 'date', val: today(), req: 1 },
    { k: 'ref', label: 'Referans (ID tranzaksyon MonCash…)' },
  ], onRender(ov) { const s = $('[data-k=invoiceId]', ov); const a = $('[data-k=amount]', ov); const f = () => { a.value = dueOn(DB, invoice(DB, s.value)); }; s.addEventListener('change', f); f(); },
  submit: (v) => recordPayment(DB, v), done: (p) => { render(); afterPayment(p); }, msg: 'Peman an anrejistre' });
}
function afterPayment(p) {
  const k = p.commission;
  modal({ title: 'Peman anrejistre ✓', foot: '<button class="btn" data-x>Fèmen</button><button class="btn pri" id="rc">' + ic('print') + 'Enprime resi a</button>',
    body: '<p style="margin:0 0 8px">Resi <b>' + esc(p.no) + '</b> · ' + money(p.amount) + ' · ' + METHODS[p.method] + '</p>' + (k ? '<div class="note blue">' + (k.reward === 'month' ? 'MUSO ki te rekòmande l la resevwa <b>1 mwa gratis</b>.' : 'Komisyon afilye ' + esc(affiliate(DB, k.affId).code) + ': <b>' + money(k.amount) + '</b> (' + k.rate + ' %) pou peye anvan ' + dfmt(k.dueDate) + '.') + '</div>' : ''),
    onRender: (ov, close) => $('#rc', ov).addEventListener('click', () => { close(); printReceipt(p); }) });
}
function printReceipt(p) {
  const inv = invoice(DB, p.invoiceId); const c = client(DB, p.clientId);
  printDoc('<div class="doc">' + docHead('RESI', '<b>' + esc(p.no) + '</b><br>Dat: ' + dfmt(p.date), { vsm: 1 }) +
    '<div class="to"><div><b>Resevwa nan men</b>' + esc(c.name) + '<br>' + esc([c.contact, c.commune].filter(Boolean).join(' · ')) + '</div><div><b>Pou fakti</b>' + esc(inv.no) + ' · ' + esc(KIND_LABEL[inv.kind]) + (inv.period ? ' · ' + monthLabel(inv.period) : '') + '</div></div>' +
    '<table class="tot" style="width:100%"><tr class="g"><td>Montan resevwa</td><td class="r">' + money(p.amount) + '</td></tr><tr><td>Mwayen peman</td><td class="r">' + METHODS[p.method] + (p.ref ? ' · ' + esc(p.ref) : '') + '</td></tr><tr><td>Total fakti a</td><td class="r">' + money(inv.net) + '</td></tr><tr><td>Rete pou peye</td><td class="r">' + money(dueOn(DB, inv)) + '</td></tr></table>' +
    '<div class="sig"><div>Pou VITALITY SERVICE MUSO</div><div>Pou MUSO a</div></div><div class="foot">Mèsi!' + (vset(DB).contact.phone ? ' · WhatsApp: ' + esc(vset(DB).contact.phone) : '') + '</div></div>', 'Resi ' + p.no + ' ' + c.name, vsmName());
}
PAGES.payments = {
  title: () => 'Peman resevwa', crumb: () => 'VITALITY SERVICE MUSO',
  render(el, top) {
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn pri" data-a="new">' + ic('plus') + 'Resevwa peman</button>';
    const f = filt(); const rows = DB.vsm.payments.filter((p) => !p.cancelled && (!f.from || p.date >= f.from) && (!f.to || p.date <= f.to)).sort((a, b) => (a.no < b.no ? 1 : -1));
    const by = TREASURY.map((n) => [n, r2(rows.filter((p) => p.method === n).reduce((t, p) => t + p.amount, 0))]);
    el.innerHTML = periodBar() + '<div class="grid g4 mb">' + by.map(([n, v]) => kpi(METHODS[n], money(v), rows.filter((p) => p.method === n).length + ' peman')).join('') + '</div>' +
      '<div class="card">' + table([{ h: 'Resi', f: (p) => '<span class="pill">' + esc(p.no) + '</span>' }, { h: 'Dat', f: (p) => dfmt(p.date) }, { h: 'MUSO', f: (p) => esc(client(DB, p.clientId).name) }, { h: 'Fakti', f: (p) => esc(invoice(DB, p.invoiceId).no) }, { h: 'Kijan', f: (p) => METHODS[p.method] + (p.ref ? ' <span class="muted">· ' + esc(p.ref) + '</span>' : '') }, { h: 'Montan', r: 1, f: (p) => money(p.amount, false) }, { h: '', f: () => '<button class="btn sm" data-r>Resi</button> <button class="btn sm danger" data-c>Anile</button>' }],
      rows, { empty: 'Pa gen peman nan peryòd sa a', foot: ['Total', '', '', '', '', money(rows.reduce((t, p) => t + p.amount, 0), false), ''] }) + '</div>';
    bindPeriod(el);
    $$('tbody tr', el).forEach((tr, i) => {
      const r = $('[data-r]', tr); if (r) r.addEventListener('click', () => printReceipt(rows[i]));
      const c = $('[data-c]', tr); if (c) c.addEventListener('click', () => confirmBox('Anile peman ' + rows[i].no + '?', 'Peman an ap kontrepase nan kontabilite a. Si li te kreye yon komisyon afilye, komisyon an ap anile tou.', 'Wi, anile', () => { try { tx(() => cancelPayment(DB, rows[i].id, today())); toast('Peman an anile'); render(); } catch (e) { toast(e.message, true); } }));
    });
    const A = { new: () => formPayment(), csv: () => csv('peman', [['Resi', 'Dat', 'MUSO', 'Fakti', 'Kijan', 'Ref', 'Montan']].concat(rows.map((p) => [p.no, p.date, client(DB, p.clientId).name, invoice(DB, p.invoiceId).no, METHODS[p.method], p.ref, p.amount]))) };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};

/* ================= AFILYASYON ================= */
function formAffiliate(a) {
  const isNew = !a; a = a || {};
  openForm({ title: isNew ? 'Nouvo afilye' : 'Afilye ' + a.code, fields: [
    { k: 'name', label: 'Non konplè', val: a.name, req: 1, full: 1 },
    { k: 'code', label: 'Kòd afilye', val: a.code, ph: 'LKD-001', help: 'Si w kite l vid, aplikasyon an pran premye lèt chak non epi li ajoute yon nimewo.' },
    { k: 'type', label: 'Kalite', type: 'select', opts: [['moun', 'Moun (touche lajan)'], ['muso', 'MUSO kliyan (touche mwa gratis)']], val: a.type || 'moun' },
    { k: 'clientId', label: 'Si se MUSO kliyan: kiyès', type: 'select', opts: clientOpts(), val: a.clientId || '' },
    { k: 'phone', label: 'Telefòn / WhatsApp', val: a.phone },
    { k: 'payTo', label: 'Kote pou peye l', val: a.payTo, ph: 'MonCash 3xxx…' },
    { k: 'commune', label: 'Komin', val: a.commune },
    { k: 'date', label: 'Dat enskripsyon', type: 'date', val: a.date || today() },
    { k: 'notes', label: 'Nòt', type: 'textarea', val: a.notes, full: 1 },
  ], submit: (v) => { if (isNew) return addAffiliate(DB, v); if (v.type === 'muso' && !client(DB, v.clientId)) throw new Error('Chwazi MUSO kliyan an'); Object.assign(a, v, { code: affCode(DB, v.code, a), clientId: v.type === 'muso' ? v.clientId : '' }); return a; }, done: (r) => { if (isNew) PAGES.affiliates.tab = 'aff'; render(); if (isNew) showAffCard(r); }, msg: (r) => (isNew ? 'Afilye ' + r.code + ' kreye' : 'Modifye') });
}
PAGES.affiliates = {
  title: () => 'Afilyasyon', crumb: () => 'VITALITY SERVICE MUSO · ' + vset(DB).aff.rate1 + ' % / ' + vset(DB).aff.rate2 + ' % apati ' + vset(DB).aff.from + 'yèm MUSO',
  render(el, top) {
    top.innerHTML = '<button class="btn" data-a="csv">' + ic('dl') + 'CSV</button><button class="btn pri" data-a="new">' + ic('plus') + 'Nouvo afilye</button>';
    const ks = DB.vsm.commissions.filter((k) => !k.cancelled);
    const due = ks.filter((k) => k.status === 'pou peye'); const tab = PAGES.affiliates.tab || (due.length ? 'com' : 'aff'); const yr = today().slice(0, 4);
    const tabs = '<div class="tabs"><button data-t="com" class="' + (tab === 'com' ? 'on' : '') + '">Komisyon (' + due.length + ' pou peye)</button><button data-t="aff" class="' + (tab === 'aff' ? 'on' : '') + '">Afilye yo (' + DB.vsm.affiliates.length + ')</button></div>';
    let body;
    if (tab === 'aff') {
      const rows = DB.vsm.affiliates;
      body = '<div class="card">' + table([{ h: 'Kòd', f: (a) => '<span class="pill">' + esc(a.code) + '</span>' }, { h: 'Non', f: (a) => '<b>' + esc(a.name) + '</b>' + (a.type === 'muso' ? ' <span class="tag part">MUSO kliyan</span>' : '') }, { h: 'Telefòn', k: 'phone' },
        { h: 'MUSO voye', r: 1, f: (a) => DB.vsm.clients.filter((c) => c.affId === a.id).length }, { h: yr, r: 1, f: (a) => ks.filter((k) => k.affId === a.id && k.date.slice(0, 4) === yr).length }, { h: 'Touche', r: 1, f: (a) => (a.type === 'muso' ? ks.filter((k) => k.affId === a.id).length + ' mwa' : money(ks.filter((k) => k.affId === a.id && k.status === 'peye').reduce((t, k) => t + k.amount, 0), false)) }, { h: 'Pou peye', r: 1, f: (a) => money(due.filter((k) => k.affId === a.id).reduce((t, k) => t + k.amount, 0), false) }, { h: 'Kat', f: (a) => '<button class="btn sm pri" data-kat="' + a.id + '">Kat afilye</button>' }],
      rows, { click: 1, empty: 'Pa gen afilye ankò', emptySub: ' Peze « Nouvo afilye »: aplikasyon an ap ba l yon kòd ak yon kat.' }) + '</div>';
    } else {
      const rows = ks.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
      body = '<div class="grid g3 mb">' + kpi('Pou peye', money(due.reduce((t, k) => t + k.amount, 0)), due.filter((k) => k.dueDate < today()).length + ' depase 7 jou', due.length ? 'red' : '') + kpi('Peye ' + yr, money(ks.filter((k) => k.status === 'peye' && (k.paidDate || '').slice(0, 4) === yr).reduce((t, k) => t + k.amount, 0)), 'Kach, MonCash, NatCash', 'blue') + kpi('Mwa gratis bay', String(ks.filter((k) => k.reward === 'month').length), 'MUSO kliyan ki rekòmande', 'gold') + '</div>' +
        '<div class="card">' + table([{ h: 'Dat', f: (k) => dfmt(k.date) }, { h: 'Afilye', f: (k) => esc(affiliate(DB, k.affId).code + ' · ' + affiliate(DB, k.affId).name) }, { h: 'MUSO ki adere', f: (k) => esc(client(DB, k.clientId).name) }, { h: 'Baz', r: 1, f: (k) => money(k.base, false) }, { h: 'To', r: 1, f: (k) => (k.reward === 'month' ? '—' : k.rate + ' %' + (k.rank ? ' <span class="muted">(#' + k.rank + ')</span>' : '')) },
          { h: 'Komisyon', r: 1, f: (k) => (k.reward === 'month' ? '1 mwa gratis' : '<b>' + money(k.amount, false) + '</b>') }, { h: 'Estati', f: (k) => (k.status === 'peye' ? '<span class="tag paid">Peye ' + dfmt(k.paidDate) + '</span>' : k.status === 'aplike' ? '<span class="tag paid">Aplike</span>' : '<span class="tag ' + (k.dueDate < today() ? 'late' : 'open') + '">Pou ' + dfmt(k.dueDate) + '</span> <button class="btn sm pri" data-pay="' + k.id + '">Peye</button>') }],
        rows, { empty: 'Pa gen komisyon ankò', emptySub: ' Komisyon an kreye otomatikman lè yon MUSO ki gen kòd afilye fin peye enstalasyon an.' }) + '</div>';
    }
    el.innerHTML = tabs + body;
    $$('[data-t]', el).forEach((b) => b.addEventListener('click', () => { PAGES.affiliates.tab = b.dataset.t; render(); }));
    if (tab === 'aff') bindRows(el, DB.vsm.affiliates, formAffiliate);
    $$('[data-kat]', el).forEach((b) => b.addEventListener('click', () => showAffCard(affiliate(DB, b.dataset.kat))));
    $$('[data-pay]', el).forEach((b) => b.addEventListener('click', () => {
      const k = DB.vsm.commissions.find((x) => x.id === b.dataset.pay); const a = affiliate(DB, k.affId);
      openForm({ title: 'Peye komisyon ' + a.code, note: money(k.amount) + ' pou ' + esc(a.name) + (a.payTo ? ' · ' + esc(a.payTo) : ''), fields: [{ k: 'method', label: 'Kijan', type: 'select', opts: treasuryOpts(), val: '5121' }, { k: 'date', label: 'Dat', type: 'date', val: today() }, { k: 'ref', label: 'Referans tranzaksyon' }],
        submit: (v) => payCommission(DB, k.id, v), msg: 'Komisyon an peye' });
    }));
    const A = { new: () => formAffiliate(), csv: () => csv('komisyon', [['Dat', 'Afilye', 'Non', 'MUSO', 'Baz', 'To', 'Komisyon', 'Rekonpans', 'Estati', 'Peye le']].concat(ks.map((k) => [k.date, affiliate(DB, k.affId).code, affiliate(DB, k.affId).name, client(DB, k.clientId).name, k.base, k.rate, k.amount, k.reward, k.status, k.paidDate || '']))) };
    $$('[data-a]', top).forEach((b) => b.addEventListener('click', () => A[b.dataset.a]()));
  },
};
