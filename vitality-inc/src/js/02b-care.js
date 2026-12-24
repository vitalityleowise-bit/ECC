/* Sipò MUSO yo, dosye enkòporasyon, lis "Pou fè", kontwòl sovgad yon MUSO.
   San DOM: teste ak node. */
'use strict';

/* ---- Tikè sipò ---- */
const TICKET_KIND = { koneksyon: 'Koneksyon / modpas', done: 'Done ki pa kòrèk', sovgad: 'Sovgad / retabli', mizajou: 'Mizajou', notif: 'Notifikasyon', entenet: 'Entènèt / sèvè', fomasyon: 'Fòmasyon / kesyon', lot: 'Lòt' };
const TICKET_ST = { louvri: 'Louvri', travay: 'Ap travay sou li', rezoud: 'Rezoud' };
function ticket(db, id) { return db.vsm.tickets.find((t) => t.id === id); }
function addTicket(db, d) {
  if (!client(db, d.clientId)) throw new Error('Chwazi MUSO a');
  if (!d.title || !String(d.title).trim()) throw new Error('Ekri pwoblèm nan');
  const t = { id: uid(), no: nextSeq(db, 'SI', 'S-', 4), clientId: d.clientId, date: isDate(d.date) ? d.date : today(), title: String(d.title).trim(), kind: TICKET_KIND[d.kind] ? d.kind : 'lot', urgent: !!d.urgent, who: d.who || '', status: 'louvri', closed: '', log: [] };
  if (d.detail) t.log.push({ date: t.date, txt: String(d.detail).trim() });
  db.vsm.tickets.push(t); return t;
}
function noteTicket(db, id, d) {
  const t = ticket(db, id); if (!t) throw new Error('Tikè a pa jwenn');
  const txt = String(d.txt || '').trim(); const st = TICKET_ST[d.status] ? d.status : t.status;
  if (st === 'rezoud' && t.status !== 'rezoud' && !txt) throw new Error('Ekri sa ki te rezoud pwoblèm nan: sa ap sèvi pwochen fwa');
  if (!txt && st === t.status) throw new Error('Ekri yon nòt oswa chanje estati a');
  const date = isDate(d.date) ? d.date : today();
  t.log.push({ date, txt, st: st !== t.status ? st : '' }); t.status = st; t.closed = st === 'rezoud' ? date : ''; return t;
}

/* ---- Dosye teknik yon MUSO (pa janm yon modpas) ---- */
function cleanUrl(u) {
  let s = String(u || '').trim(); if (!s) return ''; if (!/^[a-z]+:/i.test(s)) s = 'https://' + s;
  let x; try { x = new URL(s); } catch (_e) { throw new Error('Lyen an pa bon: ' + u); }
  if (x.protocol !== 'https:') throw new Error('Lyen an dwe kòmanse ak https://'); if (x.username || x.password) throw new Error('Pa mete modpas nan lyen an'); return x.href;
}
function setTech(db, cid, d) {
  const c = client(db, cid); if (!c) throw new Error('MUSO a pa jwenn');
  if (d.access === 'wi' && !String(d.accessBy || '').trim()) throw new Error('Ekri kiyès nan MUSO a ki bay pèmisyon an');
  c.tech = { url: cleanUrl(d.url), console: cleanUrl(d.console), version: String(d.version || '').trim(), devices: String(d.devices || '').trim(), account: String(d.account || '').trim(), access: d.access === 'wi' ? 'wi' : 'non', accessBy: d.access === 'wi' ? String(d.accessBy).trim() : '', accessDate: d.access === 'wi' ? (isDate(d.accessDate) ? d.accessDate : today()) : '' };
  return c;
}
/* a < b ? (4.3.10 pi nèf pase 4.3.9) */
function olderVersion(a, b) {
  const x = String(a).split('.').map(Number); const y = String(b).split('.').map(Number); if (x.concat(y).some((n) => !Number.isInteger(n))) return false;
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || 0; const q = y[i] || 0; if (p !== q) return p < q; } return false;
}

/* ---- Kontwole sovgad yon MUSO voye: li sèlman, anyen pa anrejistre ---- */
const MUSO_TABLES = { cotisations: 'Kotizasyon', amendes_paid: 'Amand ki peye', prets: 'Prè', paiements: 'Ranbousman', absences: 'Prezans', depenses: 'Depans', transferts: 'Transfè', dons: 'Don', inscriptions: 'Enskripsyon' };
const MUSO_SUM = { cotisations: (r) => Number(r.verte || 0) + Number(r.rouge || 0), amendes_paid: (r) => Number(r.montant), prets: (r) => Number(r.capital), depenses: (r) => Number(r.montant), transferts: (r) => Number(r.montant), dons: (r) => Number(r.montant) };
function musoDay(s) { let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); if (m) s = m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0'); m = /^\d{4}-\d{2}-\d{2}/.exec(String(s)); return m && isDate(m[0]) ? m[0] : ''; }
function checkMusoFile(text, day) {
  let o; try { o = JSON.parse(String(text).replace(/^\uFEFF/, '')); } catch (_e) { throw new Error('Fichye a pa ka li.'); }
  if (o && o.kind === 'mizajou') throw new Error('Fichye sa a se yon mizajou, se pa yon sovgad.');
  const d = o && (o.data || o); if (!d || !Array.isArray(d.members)) throw new Error('Fichye sa a se pa yon sovgad sistèm MUSO.');
  const bad = []; const codes = new Set(); const names = new Map();
  d.members.forEach((m, i) => {
    if (!m.code) { bad.push('Manm nimewo ' + (i + 1) + ' nan lis la pa gen kòd.'); return; }
    if (codes.has(m.code)) bad.push('Kòd ' + m.code + ' parèt de fwa.'); codes.add(m.code);
    const n = [m.prenom, m.nom].filter(Boolean).join(' ').trim().toLowerCase(); if (!n) { bad.push(m.code + ': non an manke.'); return; }
    if (names.has(n)) bad.push('Menm non sou ' + names.get(n) + ' ak ' + m.code + '.'); names.set(n, m.code);
  });
  const rows = [['Manm yo', d.members.length, 0, 0]];
  Object.keys(MUSO_TABLES).forEach((k) => {
    const l = Array.isArray(d[k]) ? d[k] : null; if (!l) return; let who = 0; let amt = 0; let dt = 0; const seen = new Map(); let twin = 0; let sum = 0;
    l.forEach((r) => {
      const c = r.code || r.code_membre; if (c && !codes.has(c)) who++;
      if (MUSO_SUM[k]) { const v = MUSO_SUM[k](r); if (!isFinite(v) || v < 0) amt++; else sum += v; }
      if (r.date !== undefined) { const x = musoDay(r.date); if (!x || x > day) dt++; }
      if (MUSO_SUM[k]) { const key = JSON.stringify([c, r.date, r.montant, r.verte, r.rouge, r.capital]); if (seen.has(key)) twin++; seen.set(key, 1); }
    });
    const N = MUSO_TABLES[k];
    if (who) bad.push(N + ': ' + who + ' liy pou yon manm ki pa nan lis la.'); if (amt) bad.push(N + ': ' + amt + ' montan ki pa posib.');
    if (dt) bad.push(N + ': ' + dt + ' dat ki manke oswa ki poko rive.'); if (twin) bad.push(N + ': ' + twin + ' liy ki sanble yon lòt (menm manm, menm dat, menm montan). Mande si se yon doub.');
    rows.push([N, l.length, MUSO_SUM[k] ? r2(sum) : 0, MUSO_SUM[k] ? 1 : 0]);
  });
  return { version: o.version || '', date: String(o.exported_at || '').slice(0, 10), bad, rows };
}

/* ---- Dosye enkòporasyon an ---- */
const COMPANY_STEPS = [
  ['non', 'Verifye non an lib', 'Mande Ministè Komès ak Endistri (MCI) si pa gen lòt konpayi ki gen non an.'],
  ['fom', 'Chwazi fòm konpayi a', 'Ak yon notè, yon avoka oswa yon kontab: biznis endividyèl oswa sosyete anonim (S.A.). Se fòm nan ki di konbyen moun ak kapital ou bezwen.'],
  ['estati', 'Ekri ak siyen estati yo', 'Papye ki di non an, adrès la, kisa konpayi a fè, kiyès ki mèt li ak kijan li dirije.'],
  ['nif', 'Pran NIF konpayi a', 'Nan Direksyon Jeneral Enpo (DGI). NIF konpayi a pa menm ak NIF pa w.'],
  ['mci', 'Anrejistre konpayi a', 'Nan MCI. Pou yon S.A., otorizasyon fonksyònman an pibliye nan jounal Le Moniteur.'],
  ['patant', 'Peye patant lan', 'Chak ane. Mete dat li fini an nan « Papye konpayi a » pou aplikasyon an fè w sonje.'],
  ['bank', 'Louvri yon kont bank', 'Nan non konpayi a, pou lajan konpayi a pa melanje ak lajan pa w.'],
  ['kontab', 'Chwazi yon kontab', 'Pou deklarasyon enpo yo. Ba li Jounal, Balans ak Bilan ki soti nan aplikasyon sa a.'],
  ['mak', 'Pwoteje non ak logo a', 'Mande MCI kijan pou depoze mak la.'],
];
const STEP_ST = { non: 'Poko', kous: 'Ap fèt', fini: 'Fini' };
function addPaper(db, d) {
  if (!d.name || !String(d.name).trim()) throw new Error('Mete non papye a');
  if (d.exp && d.from && d.exp < d.from) throw new Error('Dat li fini an anvan dat li te fèt la');
  const p = { id: d.id || uid(), name: String(d.name).trim(), no: d.no || '', from: d.from || '', exp: d.exp || '', place: d.place || '', note: d.note || '', svc: d.svc || HQ };
  const l = db.company.papers; const i = l.findIndex((x) => x.id === p.id); if (i >= 0) l[i] = p; else l.push(p); return p;
}

/* ---- Lis "Pou fè": sa ki mande atansyon jodi a ---- */
function todo(db, day) {
  const out = []; const add = (level, icon, title, sub, page, param, wa) => out.push({ level, icon, title, sub, page, param: param || null, wa: wa || '' });
  const open = db.vsm.invoices.filter((i) => i.status === 'ouvè' || i.status === 'pasyèl');
  const by = {}; open.filter((i) => i.due < day).forEach((i) => { (by[i.clientId] = by[i.clientId] || []).push(i); });
  Object.keys(by).forEach((cid) => { const c = client(db, cid); const l = by[cid]; const old = l.reduce((m, i) => (i.due < m ? i.due : m), day); add(3, 'inv', c.name + ' an reta', l.length + ' fakti, ' + daysBetween(old, day) + ' jou', 'client', cid, 'reta'); });
  db.vsm.tickets.filter((t) => t.status !== 'rezoud').forEach((t) => add(t.urgent ? 3 : 2, 'help', t.title, (client(db, t.clientId) || {}).name + ', tikè ' + t.no, 'ticket', t.id));
  const per = day.slice(0, 7); const miss = db.vsm.clients.filter((c) => c.status === 'aktif' && c.startDate <= monthEnd(per) && !db.vsm.invoices.some((i) => i.clientId === c.id && i.kind === 'monthly' && i.period === per && i.status !== 'anile')).length;
  if (miss) add(2, 'inv', 'Fakti antretyen ' + monthLabel(per), miss + ' MUSO poko genyen l', 'vsm');
  const com = db.vsm.commissions.filter((k) => k.status === 'pou peye'); if (com.length) add(com.some((k) => k.dueDate < day) ? 3 : 1, 'aff', 'Komisyon afilye pou peye', com.length + ' komisyon', 'affiliates');
  db.vsm.clients.filter((c) => c.follow && c.follow <= day && c.status !== 'sispann').forEach((c) => add(2, 'phone', 'Rele ' + c.name, 'Dat ou te chwazi: ' + c.follow.split('-').reverse().join('/'), 'client', c.id, 'rele'));
  db.company.papers.filter((p) => p.exp && daysBetween(day, p.exp) <= 30).forEach((p) => { const n = daysBetween(day, p.exp); add(n < 0 ? 3 : 2, 'doc', p.name, n < 0 ? 'Li fini depi ' + -n + ' jou' : n === 0 ? 'Li fini jodi a' : 'L ap fini nan ' + n + ' jou', 'company'); });
  const last = vset(db).lastApp; if (last) db.vsm.clients.filter((c) => c.status === 'aktif' && c.tech && c.tech.version && olderVersion(c.tech.version, last)).forEach((c) => add(1, 'dl', c.name + ' bezwen mizajou', 'Li gen ' + c.tech.version + ', dènye a se ' + last, 'client', c.id));
  const bk = db.lastBackup ? daysBetween(db.lastBackup.slice(0, 10), day) : -1; const some = countAll(db) > 0;
  if (some && (bk < 0 || bk >= 7)) add(bk < 0 || bk >= 30 ? 2 : 1, 'dl', 'Fè yon sovgad', bk < 0 ? 'Ou poko janm fè youn' : 'Dènye a gen ' + bk + ' jou', 'settings');
  return out.sort((a, b) => b.level - a.level);
}
function countAll(db) { return Object.values(db.books).reduce((t, b) => t + b.entries.length, 0) + db.vsm.clients.length; }
function daysBetween(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }

/* Rapèl telefòn nan: pou chak jou kap vini ki pote yon bagay nouvo (12 dat maksimòm).
   Tèks la pa bay ni non ni montan: ekran bloke a ka montre l. */
function reminders(db, day, hour) {
  const m = {}; const put = (d, k) => { if (d > day && daysBetween(day, d) <= 120) { m[d] = m[d] || {}; m[d][k] = (m[d][k] || 0) + 1; } };
  db.vsm.invoices.filter((i) => i.status === 'ouvè' || i.status === 'pasyèl').forEach((i) => put(addDays(i.due, 1), 'fakti ki an reta'));
  db.vsm.commissions.filter((k) => k.status === 'pou peye').forEach((k) => put(k.dueDate, 'komisyon pou peye'));
  db.vsm.clients.filter((c) => c.follow && c.status !== 'sispann').forEach((c) => put(c.follow, 'moun pou rele'));
  db.company.papers.filter((p) => p.exp).forEach((p) => { put(addDays(p.exp, -30), 'papye ki pral fini'); put(addDays(p.exp, -7), 'papye ki pral fini'); });
  if (db.vsm.clients.some((c) => c.status === 'aktif')) { let y = Number(day.slice(0, 4)); let n = Number(day.slice(5, 7)); for (let i = 0; i < 3; i++) { n++; if (n > 12) { n = 1; y++; } put(y + '-' + String(n).padStart(2, '0') + '-01', 'fakti antretyen pou fè'); } }
  return Object.keys(m).sort().slice(0, 12).map((d) => ({ at: new Date(d + 'T' + String(hour == null ? 8 : hour).padStart(2, '0') + ':00:00').getTime(), date: d, title: 'Pou fè jodi a', body: Object.keys(m[d]).map((k) => m[d][k] + ' ' + k).join(', ') + '.' }));
}
