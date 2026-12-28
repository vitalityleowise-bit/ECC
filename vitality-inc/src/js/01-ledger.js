/* VITALITY INC. — motè kontab (ekriti doub).
   Chak antite (INC ak chak sèvis) gen pwòp LIV kontab li: plan kontab, ekriti, nimewotaj.
   San okenn DOM: teste ak node. */
'use strict';

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function r2(x) { return Math.round((Number(x) || 0) * 100) / 100; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function isDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)); }
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function addDays(s, n) { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function monthEnd(period) { return new Date(Date.UTC(Number(period.slice(0, 4)), Number(period.slice(5, 7)), 0)).toISOString().slice(0, 10); }

function newBook(code, type) {
  const list = BASE_ACCOUNTS.concat(code === HQ ? HQ_ACCOUNTS : SVC_ACCOUNTS).concat(type === 'muso' ? MUSO_ACCOUNTS : []);
  const accounts = [];
  list.forEach(([no, name, t]) => { const i = accounts.findIndex((a) => a.no === no); if (i >= 0) accounts[i] = { no, name, type: t }; else accounts.push({ no, name, type: t }); });
  return { code, accounts, entries: [], seq: {} };
}

function newDb() {
  const db = {
    v: 2, created: today(), settings: clone(DEFAULT_SETTINGS), services: [],
    books: { [HQ]: newBook(HQ) }, vsm: { clients: [], invoices: [], payments: [], affiliates: [], commissions: [], tickets: [] }, company: { steps: {}, papers: [] }, seq: {},
  };
  DEFAULT_SERVICES.forEach((s) => addService(db, s));
  return db;
}

/* Rubrik "Sèvis yo": chak nouvo sèvis jwenn pwòp liv kontab li, epi INC jwenn yon kont revni pou kontribisyon li. */
function addService(db, d) {
  const code = String(d.code || '').toUpperCase().trim();
  if (!/^[A-Z]{2,5}$/.test(code)) throw new Error('Kòd sèvis la dwe gen 2 a 5 lèt');
  if (code === HQ || db.services.some((s) => s.code === code)) throw new Error('Kòd sa a deja itilize');
  if (!d.name || !String(d.name).trim()) throw new Error('Mete non sèvis la');
  const type = d.type === 'muso' ? 'muso' : 'jeneral';
  const hq = db.books[HQ]; let n = 7581; while (account(hq, String(n))) n++;
  hq.accounts.push({ no: String(n), name: 'Kontribisyon — ' + String(d.name).trim(), type: 'R' });
  const s = { code, name: String(d.name).trim(), short: d.short || d.name, color: d.color || '#5A6B8C', type, incAcct: String(n), created: d.created || today(), active: true };
  db.services.push(s);
  db.books[code] = newBook(code, type);
  return s;
}

function migrateDb(db) {
  if (!db || db.v !== 2 || !db.books || !db.books[HQ]) throw new Error('Done sa yo pa done VITALITY INC.');
  const fresh = newDb(); const old = (db.settings || {}).vsm || {};
  db.settings = Object.assign(clone(fresh.settings), db.settings || {});
  db.settings.vsm = Object.assign(clone(fresh.settings.vsm), db.settings.vsm || {});
  // Vèsyon 1.0 te gen yon sèl telefòn pou tout bagay: se li ki te sou fakti MUSO yo
  if (!old.contact) db.settings.vsm.contact.phone = db.settings.phone || '';
  db.settings.tca = Object.assign(clone(fresh.settings.tca), db.settings.tca || {});
  db.vsm = Object.assign(fresh.vsm, db.vsm || {});
  db.company = Object.assign(fresh.company, db.company || {});
  db.seq = db.seq || {}; delete db.pin;
  return db;
}

function nextSeq(o, key, prefix, pad) {
  o.seq[key] = (o.seq[key] || 0) + 1;
  return prefix + String(o.seq[key]).padStart(pad || 4, '0');
}

function account(bk, no) { return bk.accounts.find((a) => a.no === String(no)); }
function acctName(bk, no) { const a = account(bk, no); return a ? a.name : '?'; }
function service(db, code) { return db.services.find((s) => s.code === code); }
function entityName(db, code) { return code === HQ ? db.settings.company : (service(db, code) || {}).name || code; }

/* Ane fiskal ki genyen yon dat (Ayiti: oktòb → septanm) */
function fiscalYear(date, startMonth) {
  const sm = startMonth || 1;
  const y = Number(date.slice(0, 4)); const m = Number(date.slice(5, 7));
  const y0 = m >= sm ? y : y - 1;
  const from = y0 + '-' + String(sm).padStart(2, '0') + '-01';
  const toD = new Date(Date.UTC(y0 + 1, sm - 1, 1)); toD.setUTCDate(0);
  return { from, to: toD.toISOString().slice(0, 10), label: sm === 1 ? String(y0) : y0 + '-' + (y0 + 1) };
}

/* Anrejistre yon ekriti nan yon liv. Li dwe balanse (total debi = total kredi). */
function post(bk, e) {
  if (!isDate(e.date)) throw new Error('Dat la pa bon');
  if (!e.label || !String(e.label).trim()) throw new Error('Mete yon libèle');
  const lines = (e.lines || []).map((l) => ({ acct: String(l.acct), d: r2(l.d), c: r2(l.c), who: l.who || '' })).filter((l) => l.d !== 0 || l.c !== 0);
  if (lines.length < 2) throw new Error('Yon ekriti bezwen omwen 2 liy');
  let td = 0; let tc = 0;
  lines.forEach((l) => {
    if (!account(bk, l.acct)) throw new Error('Kont ' + l.acct + ' pa egziste nan liv sa a');
    if (l.d < 0 || l.c < 0) throw new Error('Pa mete montan negatif');
    if (l.d && l.c) throw new Error('Yon liy se swa debi swa kredi');
    td += l.d; tc += l.c;
  });
  if (r2(td) !== r2(tc)) throw new Error('Ekriti a pa balanse: debi ' + r2(td) + ' ≠ kredi ' + r2(tc));
  const entry = { id: uid(), no: nextSeq(bk, 'EC', bk.code + '-', 5), date: e.date, journal: e.journal || 'OD', label: String(e.label).trim(), ref: e.ref || '', src: e.src || null, lines, at: new Date().toISOString() };
  bk.entries.push(entry);
  return entry;
}

/* Kontrepase: yon ekriti ki anile yon lòt (pa janm efase) */
function reverse(bk, entryId, date, why) {
  const e = bk.entries.find((x) => x.id === entryId);
  if (!e) throw new Error('Ekriti a pa egziste');
  if (e.reversedBy) throw new Error('Ekriti sa a deja anile');
  const r = post(bk, { date: date || e.date, journal: e.journal, label: 'ANILASYON ' + e.no + ' — ' + (why || e.label), ref: e.ref, src: { type: 'reverse', id: e.id }, lines: e.lines.map((l) => ({ acct: l.acct, d: l.c, c: l.d, who: l.who })) });
  e.reversedBy = r.id; r.reverses = e.id;
  return r;
}

function eachLine(bk, o, fn) {
  o = o || {};
  bk.entries.forEach((e) => {
    if ((o.from && e.date < o.from) || (o.to && e.date > o.to)) return;
    e.lines.forEach((l) => { if (o.acct && l.acct !== o.acct) return; fn(l, e); });
  });
}
function sign(type) { return type === 'A' || type === 'C' ? 1 : -1; }

/* Sòld yon kont (nan bon sans li: aktif/chaj = D-K, lòt yo = K-D) */
function balance(bk, no, o) {
  const a = account(bk, no); let d = 0; let c = 0;
  eachLine(bk, Object.assign({}, o, { acct: String(no) }), (l) => { d += l.d; c += l.c; });
  return r2(sign(a ? a.type : 'A') * (d - c));
}
function cashTotal(bk) { return r2(TREASURY.reduce((t, n) => t + balance(bk, n), 0)); }

function trialBalance(bk, o) {
  const m = {};
  eachLine(bk, o, (l) => { const x = m[l.acct] || (m[l.acct] = { d: 0, c: 0 }); x.d += l.d; x.c += l.c; });
  const rows = Object.keys(m).sort().map((no) => {
    const x = m[no]; const s = r2(x.d - x.c);
    return { no, name: acctName(bk, no), d: r2(x.d), c: r2(x.c), sd: s > 0 ? s : 0, sc: s < 0 ? -s : 0 };
  });
  const tot = rows.reduce((t, r) => ({ d: r2(t.d + r.d), c: r2(t.c + r.c), sd: r2(t.sd + r.sd), sc: r2(t.sc + r.sc) }), { d: 0, c: 0, sd: 0, sc: 0 });
  return { rows, tot };
}

/* Gran liv yon kont, ak sòld louvèti ak sòld k ap kouri */
function ledger(bk, no, o) {
  o = o || {};
  const a = account(bk, no); const sg = sign(a ? a.type : 'A');
  let open = 0;
  if (o.from) eachLine(bk, { to: addDays(o.from, -1), acct: String(no) }, (l) => { open += sg * (l.d - l.c); });
  let run = r2(open); const list = [];
  eachLine(bk, Object.assign({}, o, { acct: String(no) }), (l, e) => list.push({ l, e }));
  list.sort((x, y) => (x.e.date < y.e.date ? -1 : x.e.date > y.e.date ? 1 : x.e.no < y.e.no ? -1 : 1));
  const rows = list.map(({ l, e }) => { run = r2(run + sg * (l.d - l.c)); return { date: e.date, no: e.no, label: e.label, ref: e.ref, who: l.who, d: l.d, c: l.c, bal: run, entryId: e.id }; });
  return { open: r2(open), rows, close: run };
}

/* Kont rezilta yon liv */
function incomeStatement(bk, o) {
  const acc = {};
  eachLine(bk, o, (l) => {
    const a = account(bk, l.acct); if (!a || (a.type !== 'R' && a.type !== 'C')) return;
    const x = acc[l.acct] || (acc[l.acct] = { no: l.acct, name: a.name, type: a.type, amt: 0 });
    x.amt = r2(x.amt + sign(a.type) * (l.d - l.c));
  });
  const list = Object.values(acc).sort((p, q) => (p.no < q.no ? -1 : 1));
  const rev = list.filter((x) => x.type === 'R'); const exp = list.filter((x) => x.type === 'C');
  const R = r2(rev.reduce((t, x) => t + x.amt, 0)); const C = r2(exp.reduce((t, x) => t + x.amt, 0));
  return { rev, exp, totals: { rev: R, exp: C, res: r2(R - C), margin: R ? Math.round(((R - C) / R) * 1000) / 10 : 0 } };
}

/* Bilan yon liv nan yon dat */
function balanceSheet(bk, o) {
  o = o || {};
  const tb = {};
  eachLine(bk, { to: o.to }, (l) => { tb[l.acct] = (tb[l.acct] || 0) + l.d - l.c; });
  const out = { A: [], P: [], K: [] }; let res = 0;
  Object.keys(tb).sort().forEach((no) => {
    const a = account(bk, no); if (!a) return; const raw = r2(tb[no]);
    if (a.type === 'R' || a.type === 'C') { res += -raw; return; }
    if (raw) out[a.type].push({ no, name: a.name, amt: r2(sign(a.type) * raw) });
  });
  res = r2(res);
  const tA = r2(out.A.reduce((t, x) => t + x.amt, 0));
  const tP = r2(out.P.reduce((t, x) => t + x.amt, 0));
  const tK = r2(out.K.reduce((t, x) => t + x.amt, 0) + res);
  return { assets: out.A, liabilities: out.P, equity: out.K, result: res, tA, tP, tK, ok: r2(tA - tP - tK) === 0 };
}

/* Revni pa mwa (pou tablo yo) */
function monthKeys(months, endDate) {
  const keys = []; const d = new Date((endDate || today()).slice(0, 7) + '-01T12:00:00');
  for (let i = months - 1; i >= 0; i--) { const x = new Date(d); x.setMonth(x.getMonth() - i); keys.push(x.toISOString().slice(0, 7)); }
  return keys;
}
function monthlyRevenue(bk, keys) {
  const res = {}; keys.forEach((k) => { res[k] = 0; });
  eachLine(bk, { from: keys[0] + '-01' }, (l, e) => { const a = account(bk, l.acct); const k = e.date.slice(0, 7); if (a && a.type === 'R' && k in res) res[k] = r2(res[k] + l.c - l.d); });
  return res;
}

/* ---- Operasyon trezori (nan nenpòt liv) ---- */
function needCash(m) { if (!TREASURY.includes(String(m))) throw new Error('Chwazi kont lajan an (kach, MonCash, NatCash, bank)'); }
function recordExpense(bk, d) {
  const a = account(bk, d.acct); if (!a || (a.type !== 'C' && a.type !== 'A')) throw new Error('Chwazi kalite depans lan'); needCash(d.method);
  return post(bk, { date: d.date, journal: 'AC', label: d.label || a.name, ref: d.ref, src: { type: 'expense' }, lines: [{ acct: String(d.acct), d: d.amount, who: d.who }, { acct: String(d.method), c: d.amount, who: d.who }] });
}
function recordIncome(bk, d) {
  const a = account(bk, d.acct); if (!a || a.type !== 'R') throw new Error('Chwazi kalite revni an'); needCash(d.method);
  return post(bk, { date: d.date, journal: 'TR', label: d.label || a.name, ref: d.ref, src: { type: 'income' }, lines: [{ acct: String(d.method), d: d.amount, who: d.who }, { acct: String(d.acct), c: d.amount, who: d.who }] });
}
function ownerMove(bk, d) {
  needCash(d.method); const inn = d.dir === 'in'; const eq = d.acct || (account(bk, '108') ? '108' : '101');
  return post(bk, { date: d.date, journal: 'TR', label: d.label || (inn ? 'Apò kapital' : 'Retrè'), ref: d.ref, src: { type: 'owner' }, lines: [{ acct: inn ? String(d.method) : eq, d: d.amount }, { acct: inn ? eq : String(d.method), c: d.amount }] });
}
function transfer(bk, d) {
  if (!TREASURY.includes(String(d.from)) || !TREASURY.includes(String(d.to)) || d.from === d.to) throw new Error('Chwazi 2 kont diferan');
  const fee = r2(d.fee);
  const lines = [{ acct: String(d.to), d: d.amount }, { acct: String(d.from), c: r2(Number(d.amount) + fee) }];
  if (fee) lines.push({ acct: '627', d: fee });
  return post(bk, { date: d.date, journal: 'TR', label: d.label || 'Vireman ' + METHODS[d.from] + ' → ' + METHODS[d.to], ref: d.ref, src: { type: 'transfer' }, lines });
}

/* ---- Ant antite: sèvis ↔ VITALITY INC. (2 liv chanje ansanm) ----
   contribution: sèvis la voye lajan bay INC → chaj nan sèvis la, revni nan INC (kont 758x sèvis la).
   advance: INC prete / mete lajan nan sèvis la → kreyans nan INC (4511), dèt nan sèvis la (4551).
   repay: sèvis la ranbouse avans lan. */
function interco(db, d) {
  const s = service(db, d.svc); if (!s) throw new Error('Chwazi sèvis la');
  const amount = r2(d.amount); if (!(amount > 0)) throw new Error('Mete montan an');
  needCash(d.svcMethod); needCash(d.incMethod);
  const date = isDate(d.date) ? d.date : today(); const sb = db.books[s.code]; const hb = db.books[HQ];
  const ref = d.ref || nextSeq(db, 'IN', 'IN-', 4);
  const L = { contribution: ['Kontribisyon ' + s.name + ' → ' + db.settings.company, '6588', s.incAcct],
    advance: ['Avans ' + db.settings.company + ' → ' + s.name, null, null], repay: ['Ranbousman avans ' + s.name + ' → ' + db.settings.company, null, null] }[d.kind];
  if (!L) throw new Error('Chwazi kalite operasyon an');
  const label = d.label ? L[0] + ' · ' + d.label : L[0];
  if (d.kind === 'repay') { const owed = balance(sb, '4551'); if (amount > owed) throw new Error('Sèvis la dwe sèlman ' + owed + ' sou avans yo'); }
  if (d.kind !== 'advance' && amount > balance(sb, d.svcMethod)) throw new Error('Pa gen ase lajan nan ' + METHODS[d.svcMethod] + ' sèvis la');
  let se; let he;
  if (d.kind === 'contribution') {
    se = post(sb, { date, journal: 'IN', label, ref, src: { type: 'interco' }, lines: [{ acct: '6588', d: amount, who: HQ }, { acct: String(d.svcMethod), c: amount, who: HQ }] });
    he = post(hb, { date, journal: 'IN', label, ref, src: { type: 'interco' }, lines: [{ acct: String(d.incMethod), d: amount, who: s.code }, { acct: s.incAcct, c: amount, who: s.code }] });
  } else if (d.kind === 'advance') {
    he = post(hb, { date, journal: 'IN', label, ref, src: { type: 'interco' }, lines: [{ acct: '4511', d: amount, who: s.code }, { acct: String(d.incMethod), c: amount, who: s.code }] });
    se = post(sb, { date, journal: 'IN', label, ref, src: { type: 'interco' }, lines: [{ acct: String(d.svcMethod), d: amount, who: HQ }, { acct: '4551', c: amount, who: HQ }] });
  } else {
    se = post(sb, { date, journal: 'IN', label, ref, src: { type: 'interco' }, lines: [{ acct: '4551', d: amount, who: HQ }, { acct: String(d.svcMethod), c: amount, who: HQ }] });
    he = post(hb, { date, journal: 'IN', label, ref, src: { type: 'interco' }, lines: [{ acct: String(d.incMethod), d: amount, who: s.code }, { acct: '4511', c: amount, who: s.code }] });
  }
  se.twin = { book: HQ, id: he.id }; he.twin = { book: s.code, id: se.id };
  return { se, he, ref };
}
