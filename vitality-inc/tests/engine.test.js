'use strict';
/* Tès motè kontab ak modil Service MUSO: node vitality-inc/tests/engine.test.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

function load() {
  const dir = path.join(__dirname, '..', 'src', 'js');
  const ctx = { console, Date, Math, JSON, URL };
  vm.createContext(ctx);
  ['00-config.js', '01-ledger.js', '02-muso.js', '02b-care.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8') + '\n;globalThis.__x = 1;', ctx, { filename: f }));
  vm.runInContext('globalThis.API = { newDb, addService, post, reverse, balance, trialBalance, ledger, incomeStatement, balanceSheet, fiscalYear, planFor, addClient, addAffiliate, affCode, installInvoice, createInvoice, monthlyRun, recordPayment, cancelPayment, cancelInvoice, payCommission, recordExpense, recordIncome, ownerMove, transfer, interco, cashTotal, dueOn, clientDue, migrateDb, updateClient, addTicket, noteTicket, setTech, olderVersion, checkMusoFile, addPaper, todo, reminders, affiliate, client };', ctx);
  return ctx.API;
}

let pass = 0; let fail = 0;
function test(name, fn) {
  try { fn(load()); pass++; console.log('  ✓ ' + name); } catch (e) { fail++; console.log('  ✗ ' + name + '\n    ' + e.message); }
}

console.log('VITALITY INC. — motè');

test('ekriti ki pa balanse refize', (A) => {
  const db = A.newDb();
  assert.throws(() => A.post(db.books.INC, { date: '2026-12-01', label: 'x', lines: [{ acct: '531', d: 100 }, { acct: '108', c: 90 }] }), /balanse/);
  assert.throws(() => A.post(db.books.INC, { date: '2026-12-01', label: 'x', lines: [{ acct: '999', d: 100 }, { acct: '108', c: 100 }] }), /egziste/);
  assert.strictEqual(db.books.INC.entries.length, 0);
});

test('ane fiskal Ayiti (oktòb → septanm)', (A) => {
  const fy = A.fiscalYear('2026-12-04', 10);
  assert.strictEqual(fy.from, '2026-10-01'); assert.strictEqual(fy.to, '2027-09-30'); assert.strictEqual(fy.label, '2026-2027');
  assert.strictEqual(A.fiscalYear('2026-09-30', 10).from, '2025-10-01');
  assert.strictEqual(A.fiscalYear('2026-02-10', 1).to, '2026-12-31');
});

test('plan dapre kantite manm', (A) => {
  const db = A.newDb();
  assert.strictEqual(A.planFor(db, 40).id, 'ESA'); assert.strictEqual(A.planFor(db, 50).id, 'ESA');
  assert.strictEqual(A.planFor(db, 51).id, 'STA'); assert.strictEqual(A.planFor(db, 100).id, 'AVA'); assert.strictEqual(A.planFor(db, 180).id, 'PRE');
});

test('enstalasyon ak Kado Nwèl, peman, komisyon 10 % epi 15 % nan 3yèm MUSO', (A) => {
  const db = A.newDb();
  const af = A.addAffiliate(db, { name: 'Afilye Tès' });
  const names = [['MUSO A', 40], ['MUSO B', 60], ['MUSO C', 90]];
  const cs = names.map(([n, m]) => A.addClient(db, { name: n, members: m, affId: af.id, startDate: '2026-12-02' }));
  const invs = cs.map((c) => A.installInvoice(db, c.id, '2026-12-05'));
  assert.strictEqual(invs[0].gross, 20000); assert.strictEqual(invs[0].discount, 5000); assert.strictEqual(invs[0].net, 15000);
  assert.strictEqual(invs[1].net, 20625); assert.strictEqual(invs[2].net, 26250);
  // peman an 2 fwa: komisyon an kreye sèlman lè tout fin peye
  A.recordPayment(db, { invoiceId: invs[0].id, amount: 5000, method: '5121', date: '2026-12-06' });
  assert.strictEqual(db.vsm.commissions.length, 0);
  assert.throws(() => A.recordPayment(db, { invoiceId: invs[0].id, amount: 20000, method: '531', date: '2026-12-06' }), /depase/);
  A.recordPayment(db, { invoiceId: invs[0].id, amount: 10000, method: '531', date: '2026-12-07' });
  A.recordPayment(db, { invoiceId: invs[1].id, amount: 20625, method: '5121', date: '2026-12-08' });
  A.recordPayment(db, { invoiceId: invs[2].id, amount: 26250, method: '5122', date: '2026-12-09' });
  const k = db.vsm.commissions;
  assert.strictEqual(JSON.stringify(k.map((x) => x.rate)), '[10,10,15]');
  assert.strictEqual(JSON.stringify(k.map((x) => x.amount)), '[1500,2063,3938]');
  assert.strictEqual(A.balance(db.books.VSM, '4671'), 7501);
  A.payCommission(db, k[0].id, { method: '5121', date: '2026-12-14' });
  assert.strictEqual(A.balance(db.books.VSM, '4671'), 6001);
  assert.strictEqual(A.balance(db.books.VSM, '411'), 0);
  assert.strictEqual(A.balance(db.books.VSM, '5121'), 5000 + 20625 - 1500);
  const is = A.incomeStatement(db.books.VSM, {});
  assert.strictEqual(is.totals.rev, 61875); // 82 500 brit - 20 625 rabè
  assert.strictEqual(is.totals.exp, 7501);
  const bs = A.balanceSheet(db.books.VSM, {});
  assert.ok(bs.ok, 'bilan an pa balanse');
  const tb = A.trialBalance(db.books.VSM, {});
  assert.strictEqual(tb.tot.d, tb.tot.c);
});

test('MUSO kliyan ki rekòmande: 1 mwa gratis, aplike sou pwochen fakti antretyen', (A) => {
  const db = A.newDb();
  db.settings.vsm.firstMonthFree = false;
  const old = A.addClient(db, { name: 'MUSO Ansyen', members: 30, startDate: '2026-10-01' });
  const afm = A.addAffiliate(db, { name: 'MUSO Ansyen', type: 'muso', clientId: old.id });
  const nw = A.addClient(db, { name: 'MUSO Nouvo', members: 30, affId: afm.id, startDate: '2026-12-01' });
  const inv = A.installInvoice(db, nw.id, '2027-01-05');
  assert.strictEqual(inv.discount, 0); // pwomosyon an fini
  A.recordPayment(db, { invoiceId: inv.id, amount: inv.net, method: '531', date: '2027-01-06' });
  assert.strictEqual(old.freeMonths, 1);
  assert.strictEqual(A.balance(db.books.VSM, '6221'), 0);
  const made = A.monthlyRun(db, '2027-01', '2027-01-31');
  assert.strictEqual(made.length, 2);
  const mOld = made.find((i) => i.clientId === old.id);
  assert.strictEqual(mOld.net, 0); assert.strictEqual(mOld.status, 'peye'); assert.strictEqual(old.freeMonths, 0);
  assert.strictEqual(made.find((i) => i.clientId === nw.id).net, 1500);
  assert.strictEqual(A.monthlyRun(db, '2027-01', '2027-01-31').length, 0, 'pa double fakti');
  assert.ok(A.balanceSheet(db.books.VSM, {}).ok);
});

test('premye mwa gratis + anile fakti remèt mwa a', (A) => {
  const db = A.newDb();
  const c = A.addClient(db, { name: 'MUSO X', members: 80, startDate: '2026-12-01' });
  assert.strictEqual(c.freeMonths, 1);
  const [m1] = A.monthlyRun(db, '2026-12', '2026-12-31');
  assert.strictEqual(m1.net, 0);
  A.cancelInvoice(db, m1.id, '2026-12-31');
  assert.strictEqual(c.freeMonths, 1);
  const [m2] = A.monthlyRun(db, '2026-12', '2026-12-31');
  assert.strictEqual(m2.net, 0);
  const [m3] = A.monthlyRun(db, '2027-01', '2027-01-31');
  assert.strictEqual(m3.net, 3000);
  assert.strictEqual(A.balance(db.books.VSM, '7062'), 6000); // pri nòmal
  assert.strictEqual(A.balance(db.books.VSM, '709'), -3000); // mwa gratis la
});

test('anile peman anile komisyon an tou', (A) => {
  const db = A.newDb();
  const af = A.addAffiliate(db, { name: 'Z' });
  const c = A.addClient(db, { name: 'MUSO Z', members: 20, affId: af.id });
  const inv = A.installInvoice(db, c.id, '2026-12-10');
  const p = A.recordPayment(db, { invoiceId: inv.id, amount: inv.net, method: '531', date: '2026-12-10' });
  assert.strictEqual(A.balance(db.books.VSM, '4671'), 1500);
  A.cancelPayment(db, p.id, '2026-12-11');
  assert.strictEqual(A.balance(db.books.VSM, '4671'), 0); assert.strictEqual(A.balance(db.books.VSM, '531'), 0);
  assert.strictEqual(inv.status, 'ouvè'); assert.strictEqual(A.dueOn(db, inv), 15000);
  assert.throws(() => A.reverse(db.books.VSM, p.entryId), /deja/);
});

test('depans, revni, apò, vireman ak frè nan liv INC', (A) => {
  const db = A.newDb(); const H = db.books.INC;
  A.ownerMove(H, { date: '2026-12-01', amount: 50000, method: '512', dir: 'in' });
  A.transfer(H, { date: '2026-12-02', from: '512', to: '5121', amount: 10000, fee: 150 });
  A.recordExpense(H, { date: '2026-12-03', acct: '613', amount: 8000, method: '512', label: 'Lwaye biwo' });
  assert.strictEqual(A.balance(H, '512'), 50000 - 10150 - 8000);
  const is = A.incomeStatement(H, { from: '2026-12-01', to: '2026-12-31' });
  assert.strictEqual(is.totals.res, -8150);
  assert.ok(A.balanceSheet(H, {}).ok);
  const lg = A.ledger(H, '512', { from: '2026-12-03' });
  assert.strictEqual(lg.open, 39850); assert.strictEqual(lg.close, 31850);
  assert.strictEqual(db.books.VSM.entries.length, 0, 'liv sèvis la pa touche');
});

test('liv separe: avans INC → sèvis, kontribisyon sèvis → INC, ranbousman', (A) => {
  const db = A.newDb(); const H = db.books.INC; const V = db.books.VSM;
  A.ownerMove(H, { date: '2026-12-01', amount: 40000, method: '512', dir: 'in' });
  A.interco(db, { kind: 'advance', svc: 'VSM', amount: 10000, svcMethod: '5121', incMethod: '512', date: '2026-12-02' });
  assert.strictEqual(A.balance(H, '4511'), 10000); assert.strictEqual(A.balance(V, '4551'), 10000); assert.strictEqual(A.balance(V, '5121'), 10000);
  A.recordIncome(V, { date: '2026-12-03', acct: '7068', amount: 6000, method: '5121', label: 'Fòmasyon' });
  A.interco(db, { kind: 'contribution', svc: 'VSM', amount: 5000, svcMethod: '5121', incMethod: '512', date: '2026-12-20' });
  const s = db.services[0];
  assert.strictEqual(A.balance(H, s.incAcct), 5000, 'INC wè kontribisyon an kòm revni');
  assert.strictEqual(A.incomeStatement(H, {}).totals.rev, 5000);
  assert.strictEqual(A.incomeStatement(V, {}).totals.res, 1000);
  assert.throws(() => A.interco(db, { kind: 'repay', svc: 'VSM', amount: 20000, svcMethod: '5121', incMethod: '512', date: '2026-12-21' }), /dwe/);
  A.interco(db, { kind: 'repay', svc: 'VSM', amount: 4000, svcMethod: '5121', incMethod: '512', date: '2026-12-21' });
  assert.strictEqual(A.balance(V, '4551'), 6000); assert.strictEqual(A.cashTotal(V), 7000);
  assert.ok(A.balanceSheet(H, {}).ok); assert.ok(A.balanceSheet(V, {}).ok);
  assert.strictEqual(A.cashTotal(H), 40000 - 10000 + 5000 + 4000);
});

test('nouvo sèvis jwenn pwòp liv li ak kont revni nan INC', (A) => {
  const db = A.newDb();
  const s = A.addService(db, { name: 'VITALITY Fòmasyon', code: 'for', type: 'jeneral' });
  assert.strictEqual(s.code, 'FOR'); assert.ok(db.books.FOR); assert.ok(db.books.FOR.accounts.some((a) => a.no === '706'));
  assert.ok(!db.books.FOR.accounts.some((a) => a.no === '411'), 'sèvis jeneral pa gen kont MUSO');
  assert.notStrictEqual(s.incAcct, db.services[0].incAcct);
  assert.throws(() => A.addService(db, { name: 'X', code: 'FOR' }), /deja/);
  assert.throws(() => A.addService(db, { name: 'X', code: 'INC' }), /deja/);
});

test('TCA lè li aktive', (A) => {
  const db = A.newDb(); db.settings.tca.on = true;
  const c = A.addClient(db, { name: 'MUSO T', members: 10 });
  const inv = A.createInvoice(db, { clientId: c.id, date: '2027-02-01', kind: 'refe', items: [{ label: 'Refè kont', price: 10000 }] });
  assert.strictEqual(inv.net, 11000); assert.strictEqual(A.balance(db.books.VSM, '4457'), 1000); assert.strictEqual(A.balance(db.books.VSM, '7063'), 10000);
});

test('tikè sipò: solisyon obligatwa pou rezoud', (A) => {
  const db = A.newDb(); const c = A.addClient(db, { name: 'MUSO T', members: 10 }); const t = A.addTicket(db, { clientId: c.id, title: 'Pa ka konekte', kind: 'koneksyon', date: '2026-12-01' });
  assert.strictEqual(t.no, 'S-0001'); assert.throws(() => A.noteTicket(db, t.id, { status: 'rezoud' }), /rezoud/);
  A.noteTicket(db, t.id, { status: 'rezoud', txt: 'Nouvo modpas', date: '2026-12-02' }); assert.strictEqual(t.closed, '2026-12-02'); assert.throws(() => A.addTicket(db, { title: 'x' }), /MUSO/);
});
test('dosye teknik: https sèlman, pa gen modpas nan lyen, pèmisyon gen yon non', (A) => {
  const db = A.newDb(); const c = A.addClient(db, { name: 'MUSO T', members: 10 });
  assert.throws(() => A.setTech(db, c.id, { url: 'javascript:alert(1)' }), /https/); assert.throws(() => A.setTech(db, c.id, { url: 'https://a:b@x.app' }), /modpas/); assert.throws(() => A.setTech(db, c.id, { url: 'x.web.app', access: 'wi' }), /pèmisyon/);
  A.setTech(db, c.id, { url: 'x.web.app', access: 'wi', accessBy: 'Trezorye', version: '4.3.9' }); assert.strictEqual(c.tech.url, 'https://x.web.app/');
  assert.ok(A.olderVersion('4.3.9', '4.3.10')); assert.ok(!A.olderVersion('4.3.10', '4.3.9')); assert.ok(!A.olderVersion('4.3.9', '4.3.9')); assert.ok(!A.olderVersion('abc', '4.3.9'));
});
test('lis pou fè ak rapèl: reta, tikè, papye, moun pou rele', (A) => {
  const db = A.newDb(); assert.strictEqual(A.todo(db, '2026-12-20').length, 0);
  const c = A.addClient(db, { name: 'MUSO T', members: 10, follow: '2027-01-05', startDate: '2026-11-01', freeMonths: 0 }); A.installInvoice(db, c.id, '2026-11-20'); A.addPaper(db, { name: 'Patant', exp: '2027-01-10' }); A.addTicket(db, { clientId: c.id, title: 'Ijans', urgent: true, date: '2026-12-19' });
  const l = A.todo(db, '2026-12-20'); assert.deepStrictEqual(Array.from(l, (x) => x.level).join(), '3,3,2,2,2'); assert.ok(l.some((x) => /15 jou/.test(x.sub)));
  const r = A.reminders(db, '2026-12-20', 8); assert.ok(r.length <= 12 && r.length > 3); assert.ok(r.every((x) => !/MUSO T|HTG|\d{4}/.test(x.body))); assert.ok(r.some((x) => x.date === '2027-01-05' && /rele/.test(x.body)));
});
test('kontwòl sovgad yon MUSO jwenn erè yo san li pa chanje anyen', (A) => {
  const o = { app: 'X', version: '4.3.9', exported_at: '2026-12-20T10:00:00Z', data: { members: [{ code: 'M001', nom: 'A', prenom: 'B' }, { code: 'M001', nom: 'C' }, { nom: 'D' }], cotisations: [{ code: 'M001', date: '26/11/2026', verte: 1000, rouge: 50 }, { code: 'M001', date: '26/11/2026', verte: 1000, rouge: 50 }, { code: 'M099', date: '', verte: -5 }], prets: [] } };
  const r = A.checkMusoFile(JSON.stringify(o), '2026-12-24'); assert.strictEqual(r.rows[1][2], 2100); assert.strictEqual(r.bad.length, 6, Array.from(r.bad).join('|'));
  assert.throws(() => A.checkMusoFile('{"kind":"mizajou"}', '2026-12-24'), /mizajou/); assert.throws(() => A.checkMusoFile('abc', '2026-12-24'), /li/);
});
test('done vèsyon 1.0 pase nan 2.0: anyen pa pèdi, telefòn fakti yo swiv', (A) => {
  const db = A.newDb(); const c = A.addClient(db, { name: 'MUSO T', members: 10 }); A.installInvoice(db, c.id, '2026-12-01'); const o = JSON.parse(JSON.stringify(db)); delete o.company; delete o.vsm.tickets; delete o.settings.vsm.contact; delete o.settings.lockMin; o.settings.phone = '4000 0000'; o.pin = 'x';
  const m = A.migrateDb(o); assert.strictEqual(m.books.VSM.entries.length, 1); assert.strictEqual(m.settings.vsm.contact.phone, '4000 0000'); assert.ok(m.vsm.tickets && m.company.papers && m.settings.lockMin === 5 && !('pin' in m)); assert.throws(() => A.migrateDb({}), /VITALITY/);
});
test('yon MUSO pa ka touche yon mwa gratis pou tèt li', (A) => {
  const db = A.newDb(); const c = A.addClient(db, { name: 'MUSO T', members: 10, freeMonths: 0 }); const a = A.addAffiliate(db, { name: 'MUSO T', type: 'muso', clientId: c.id }); c.affId = a.id;
  const i = A.installInvoice(db, c.id, '2027-02-01'); A.recordPayment(db, { invoiceId: i.id, amount: i.net, method: '531', date: '2027-02-02' }); assert.strictEqual(db.vsm.commissions.length, 0); assert.strictEqual(c.freeMonths, 0);
});
test('kòd afilye: toujou gen chif, pa gen 2 menm kòd', (A) => {
  const db = A.newDb(); const add = (name, code) => A.addAffiliate(db, { name, code }).code;
  assert.strictEqual(add('ZOE Ana Bèl'), 'ZAB-001'); assert.strictEqual(add('Zak Abel Bo', ' zab '), 'ZAB-002'); assert.strictEqual(add('Éva Jean-Baptiste'), 'EJB-001');
  assert.strictEqual(add('X', 'vip 7'), 'VIP-7'); assert.throws(() => add('Y', 'ZAB-001'), /deja/); assert.throws(() => add('Y', 'a!'), /12 lèt/); assert.strictEqual(add('123'), 'AF-001');
  const old = db.vsm.affiliates[0]; old.code = 'ZAB'; assert.strictEqual(A.affCode(db, 'ZAB', old), 'ZAB-001'); assert.strictEqual(A.affCode(db, '', old), 'ZAB');
});

console.log('\n' + pass + ' pase, ' + fail + ' echwe');
process.exit(fail ? 1 : 0);
