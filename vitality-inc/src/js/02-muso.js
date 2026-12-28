/* VITALITY SERVICE MUSO — kliyan, fakti, peman, afilyasyon. Chak operasyon kreye ekriti kontab li otomatikman. */
'use strict';

const VSM = 'VSM';
function vb(db) { return db.books[VSM]; }

function vset(db) { return db.settings.vsm; }
function planById(db, id) { return vset(db).plans.find((p) => p.id === id); }
function planFor(db, members) {
  const n = Number(members) || 0; const ps = vset(db).plans;
  return ps.find((p) => p.max && n <= p.max) || ps[ps.length - 1];
}
function promoFor(db, date) {
  const p = vset(db).promo;
  return p && p.on && Number(p.pct) > 0 && (!p.from || date >= p.from) && (!p.to || date <= p.to) ? p : null;
}
function client(db, id) { return db.vsm.clients.find((c) => c.id === id); }
function affiliate(db, id) { return db.vsm.affiliates.find((a) => a.id === id); }
function invoice(db, id) { return db.vsm.invoices.find((i) => i.id === id); }

function addClient(db, d) {
  if (!d.name || !String(d.name).trim()) throw new Error('Mete non MUSO a');
  const members = Number(d.members) || 0;
  const c = {
    id: uid(), code: nextSeq(db, 'CL', 'M-', 3), name: String(d.name).trim(), commune: d.commune || '', phone: d.phone || '',
    contact: d.contact || '', members, planId: d.planId || planFor(db, members).id, status: d.status || 'aktif',
    startDate: isDate(d.startDate) ? d.startDate : today(), affId: d.affId || '', notes: d.notes || '', follow: isDate(d.follow) ? d.follow : '',
    freeMonths: d.freeMonths != null ? Number(d.freeMonths) : (vset(db).firstMonthFree ? 1 : 0),
  };
  db.vsm.clients.push(c);
  return c;
}
function updateClient(db, id, d) {
  const c = client(db, id); if (!c) throw new Error('Kliyan pa jwenn');
  ['name', 'commune', 'phone', 'contact', 'status', 'startDate', 'notes', 'affId', 'planId', 'follow'].forEach((k) => { if (d[k] != null) c[k] = d[k]; });
  if (d.members != null) c.members = Number(d.members) || 0;
  if (d.freeMonths != null) c.freeMonths = Number(d.freeMonths) || 0;
  return c;
}

/* Kòd afilye: toujou gen chif. Vid = premye lèt chak non + nimewo (LKD-001); lèt sèlman = nou ajoute nimewo a */
const codeText = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
function affCode(db, raw, self, name) {
  const taken = (c) => db.vsm.affiliates.find((a) => a.code === c && a !== self);
  let c = codeText(raw).replace(/\s+/g, '-');
  if (!c && self) return self.code;
  if (!c) c = codeText(name).split(/[^A-Z0-9]+/).filter(Boolean).map((w) => w[0]).join('').replace(/[0-9]/g, '').slice(0, 5) || 'AF';
  if (!/^[A-Z0-9][A-Z0-9-]{0,11}$/.test(c)) throw new Error('Kòd la dwe gen 12 lèt oswa chif pou pi plis');
  if (!/[0-9]/.test(c)) {
    const base = c.replace(/-+$/, '').slice(0, 8); let n = 1;
    while (taken(base + '-' + String(n).padStart(3, '0'))) n++;
    return base + '-' + String(n).padStart(3, '0');
  }
  const other = taken(c);
  if (other) throw new Error('Kòd ' + c + ' se pou ' + other.name + ' deja. Chwazi yon lòt chif.');
  return c;
}
function addAffiliate(db, d) {
  if (!d.name || !String(d.name).trim()) throw new Error('Mete non afilye a');
  const code = affCode(db, d.code, null, d.name);
  const a = {
    id: uid(), code, name: String(d.name).trim(), phone: d.phone || '', commune: d.commune || '',
    payTo: d.payTo || '', type: d.type === 'muso' ? 'muso' : 'moun', clientId: d.type === 'muso' ? d.clientId || '' : '',
    date: isDate(d.date) ? d.date : today(), notes: d.notes || '',
  };
  if (a.type === 'muso' && !client(db, a.clientId)) throw new Error('Chwazi MUSO kliyan an');
  db.vsm.affiliates.push(a);
  return a;
}

/* Fakti: D 411 (sa kliyan dwe) + D 709 (rabè) / K 706x (pri nòmal) + K 4457 (TCA) */
function createInvoice(db, d) {
  const c = client(db, d.clientId); if (!c) throw new Error('Chwazi kliyan an');
  const date = isDate(d.date) ? d.date : today();
  const kind = KIND_ACCT[d.kind] ? d.kind : 'other';
  const items = (d.items || []).map((it) => ({ label: String(it.label || KIND_LABEL[kind]), qty: Number(it.qty) || 1, price: r2(it.price) })).filter((it) => it.price > 0);
  if (!items.length) throw new Error('Fakti a pa gen montan');
  const gross = r2(items.reduce((t, it) => t + it.qty * it.price, 0));
  const pct = Math.min(100, Math.max(0, Number(d.discountPct) || 0));
  const discount = r2(gross * pct / 100);
  const ht = r2(gross - discount);
  const tca = db.settings.tca.on ? r2(ht * Number(db.settings.tca.rate) / 100) : 0;
  const net = r2(ht + tca);
  const no = nextSeq(db, 'FA' + date.slice(0, 4), 'F-' + date.slice(0, 4) + '-', 4);
  const lines = [{ acct: '411', d: net, who: c.code }];
  if (discount) lines.push({ acct: '709', d: discount, who: c.code });
  lines.push({ acct: KIND_ACCT[kind], c: gross, who: c.code });
  if (tca) lines.push({ acct: '4457', c: tca, who: c.code });
  const inv = {
    id: uid(), no, date, due: isDate(d.due) ? d.due : addDays(date, 15), clientId: c.id, kind, period: d.period || '',
    items, gross, pct, discount, discLabel: discount ? (d.discountLabel || 'Rabè') : '', ht, tca, net, status: 'ouvè', freeMonth: !!d.freeMonth,
  };
  if (net === 0 && discount === 0) throw new Error('Montan an se 0');
  const e = post(vb(db), { date, journal: 'VT', label: KIND_LABEL[kind] + ' — ' + c.name + (inv.period ? ' (' + inv.period + ')' : ''), ref: no, src: { type: 'invoice', id: inv.id }, lines: net ? lines : lines.filter((l) => l.acct !== '411') });
  inv.entryId = e.id;
  db.vsm.invoices.push(inv);
  return inv;
}

/* Fakti enstalasyon dapre plan an, ak pwomosyon an otomatikman */
function installInvoice(db, clientId, date, opt) {
  const c = client(db, clientId); if (!c) throw new Error('Kliyan pa jwenn');
  if (db.vsm.invoices.some((i) => i.clientId === c.id && i.kind === 'install' && i.status !== 'anile')) throw new Error('MUSO sa a deja gen fakti enstalasyon');
  const p = planById(db, c.planId) || planFor(db, c.members);
  const pr = opt && opt.noPromo ? null : promoFor(db, date);
  return createInvoice(db, {
    clientId, date, kind: 'install', items: [{ label: 'Enstalasyon sistèm MUSO — plan ' + p.name, qty: 1, price: p.install }],
    discountPct: pr ? pr.pct : 0, discountLabel: pr ? pr.label + ' -' + pr.pct + ' %' : '',
  });
}

/* Fakti antretyen pou tout MUSO aktif nan yon mwa (YYYY-MM). Mwa gratis yo aplike otomatikman. */
function monthlyRun(db, period, date) {
  if (!/^\d{4}-\d{2}$/.test(period)) throw new Error('Mwa a pa bon');
  const end = monthEnd(period);
  const made = [];
  db.vsm.clients.forEach((c) => {
    if (c.status !== 'aktif' || c.startDate > end) return;
    if (db.vsm.invoices.some((i) => i.clientId === c.id && i.kind === 'monthly' && i.period === period && i.status !== 'anile')) return;
    const p = planById(db, c.planId) || planFor(db, c.members);
    const free = c.freeMonths > 0;
    const inv = createInvoice(db, {
      clientId: c.id, date: date || today(), kind: 'monthly', period, freeMonth: free,
      items: [{ label: 'Antretyen sistèm MUSO — ' + monthLabel(period) + ' (plan ' + p.name + ')', qty: 1, price: p.monthly }],
      discountPct: free ? 100 : 0, discountLabel: free ? 'Mwa gratis' : '',
    });
    if (free) { c.freeMonths -= 1; inv.status = 'peye'; }
    made.push(inv);
  });
  return made;
}
const MONTHS = ['janvye', 'fevriye', 'mas', 'avril', 'me', 'jen', 'jiyè', 'out', 'septanm', 'oktòb', 'novanm', 'desanm'];
function monthLabel(p) { return MONTHS[Number(p.slice(5, 7)) - 1] + ' ' + p.slice(0, 4); }

function paidOn(db, invId) { return r2(db.vsm.payments.filter((p) => p.invoiceId === invId && !p.cancelled).reduce((t, p) => t + p.amount, 0)); }
function dueOn(db, inv) { return inv.status === 'anile' ? 0 : r2(inv.net - paidOn(db, inv.id)); }
function refreshStatus(db, inv) {
  if (inv.status === 'anile') return inv.status;
  const paid = paidOn(db, inv.id);
  inv.status = paid >= inv.net ? 'peye' : paid > 0 ? 'pasyèl' : 'ouvè';
  return inv.status;
}

/* Peman: D trezori / K 411. Lè enstalasyon an fin peye, komisyon afilye a kreye. */
function recordPayment(db, d) {
  const inv = invoice(db, d.invoiceId); if (!inv) throw new Error('Chwazi fakti a');
  if (inv.status === 'anile') throw new Error('Fakti sa a anile');
  const amount = r2(d.amount); const due = dueOn(db, inv);
  if (!(amount > 0)) throw new Error('Mete montan an');
  if (amount > due) throw new Error('Montan an depase sa ki rete pou peye (' + due + ')');
  if (!TREASURY.includes(String(d.method))) throw new Error('Chwazi kijan li peye');
  const date = isDate(d.date) ? d.date : today();
  const c = client(db, inv.clientId);
  const no = nextSeq(db, 'RE' + date.slice(0, 4), 'R-' + date.slice(0, 4) + '-', 4);
  const e = post(vb(db), { date, journal: 'TR', label: 'Peman ' + inv.no + ' — ' + c.name, ref: no, src: { type: 'payment' }, lines: [
    { acct: String(d.method), d: amount, who: c.code }, { acct: '411', c: amount, who: c.code }] });
  const p = { id: uid(), no, date, invoiceId: inv.id, clientId: c.id, amount, method: String(d.method), ref: d.ref || '', entryId: e.id };
  db.vsm.payments.push(p);
  refreshStatus(db, inv);
  if (inv.status === 'peye' && inv.kind === 'install') p.commission = accrueCommission(db, inv, date);
  return p;
}

function cancelPayment(db, payId, date) {
  const p = db.vsm.payments.find((x) => x.id === payId); if (!p || p.cancelled) throw new Error('Peman pa jwenn');
  const inv = invoice(db, p.invoiceId);
  const com = db.vsm.commissions.find((k) => k.invoiceId === inv.id && !k.cancelled);
  if (com && com.status === 'peye' && com.reward === 'cash') throw new Error('Komisyon afilye a deja peye: anile l anvan');
  reverse(vb(db), p.entryId, date || today(), 'peman anile');
  p.cancelled = true;
  if (com) cancelCommission(db, com, date);
  refreshStatus(db, inv);
}

/* Anile yon fakti (sèlman si pa gen peman). Ekriti a kontrepase, li pa efase. */
function cancelInvoice(db, invId, date, why) {
  const inv = invoice(db, invId); if (!inv) throw new Error('Fakti pa jwenn');
  if (inv.status === 'anile') throw new Error('Fakti a deja anile');
  if (paidOn(db, inv.id) > 0) throw new Error('Fakti a gen peman: anile peman yo anvan');
  reverse(vb(db), inv.entryId, date || today(), why || 'fakti anile');
  inv.status = 'anile'; inv.cancelWhy = why || '';
  if (inv.freeMonth) { const c = client(db, inv.clientId); if (c) c.freeMonths += 1; }
}

/* Komisyon: 10 %, 15 % apati 3yèm MUSO nan menm ane a. Si afilye a se yon MUSO kliyan: 1 mwa gratis. */
function accrueCommission(db, inv, date) {
  const c = client(db, inv.clientId); if (!c || !c.affId) return null;
  if (db.vsm.commissions.some((k) => k.invoiceId === inv.id && !k.cancelled)) return null;
  const a = affiliate(db, c.affId); if (!a || a.clientId === c.id) return null;
  const st = vset(db).aff; const year = date.slice(0, 4);
  const k = { id: uid(), affId: a.id, clientId: c.id, invoiceId: inv.id, date, base: inv.ht };
  if (a.type === 'muso') {
    const rc = client(db, a.clientId);
    Object.assign(k, { reward: 'month', rate: 0, amount: 0, rank: 0, status: 'aplike', dueDate: date });
    if (rc) rc.freeMonths = (rc.freeMonths || 0) + 1;
  } else {
    const rank = db.vsm.commissions.filter((x) => x.affId === a.id && x.reward === 'cash' && !x.cancelled && x.date.slice(0, 4) === year).length + 1;
    const rate = rank >= Number(st.from) ? Number(st.rate2) : Number(st.rate1);
    const amount = Math.round(inv.ht * rate / 100);
    const e = post(vb(db), { date, journal: 'OD', label: 'Komisyon ' + a.code + ' — ' + c.name + ' (' + rate + ' %)', ref: inv.no, src: { type: 'commission', id: k.id }, lines: [
      { acct: '6221', d: amount, who: a.code }, { acct: '4671', c: amount, who: a.code }] });
    Object.assign(k, { reward: 'cash', rate, rank, amount, status: 'pou peye', dueDate: addDays(date, Number(st.payDays) || 7), entryId: e.id });
  }
  db.vsm.commissions.push(k);
  return k;
}

function cancelCommission(db, k, date) {
  if (k.reward === 'cash' && k.entryId) reverse(vb(db), k.entryId, date || today(), 'komisyon anile');
  if (k.reward === 'month') { const a = affiliate(db, k.affId); const rc = a && client(db, a.clientId); if (rc && rc.freeMonths > 0) rc.freeMonths -= 1; }
  k.cancelled = true; k.status = 'anile';
}

function payCommission(db, comId, d) {
  const k = db.vsm.commissions.find((x) => x.id === comId); if (!k) throw new Error('Komisyon pa jwenn');
  if (k.reward !== 'cash' || k.status !== 'pou peye') throw new Error('Komisyon sa a pa gen pou peye');
  if (!TREASURY.includes(String(d.method))) throw new Error('Chwazi kijan w peye');
  const date = isDate(d.date) ? d.date : today(); const a = affiliate(db, k.affId);
  const e = post(vb(db), { date, journal: 'TR', label: 'Peman komisyon ' + a.code + ' — ' + a.name, ref: d.ref || '', src: { type: 'compay', id: k.id }, lines: [
    { acct: '4671', d: k.amount, who: a.code }, { acct: String(d.method), c: k.amount, who: a.code }] });
  Object.assign(k, { status: 'peye', paidDate: date, payEntryId: e.id, method: String(d.method) });
  return k;
}

function clientDue(db, cid) { return r2(db.vsm.invoices.filter((i) => i.clientId === cid).reduce((t, i) => t + dueOn(db, i), 0)); }

