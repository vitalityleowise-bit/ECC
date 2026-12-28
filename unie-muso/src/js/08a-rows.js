/* =========================================================================
   Enregistrement ligne par ligne
   Chaque cotisation, paiement, pointage… est une fiche séparée sur le serveur, avec
   qui l'a saisie et quand. Plusieurs personnes peuvent donc écrire en même temps :
   seules les fiches modifiées sont envoyées, jamais la liste entière.
   Ici : identité des fiches, comparaison avec le serveur, application de ce qui arrive.
   ========================================================================= */
const STATE4_KEY = 'uniemuso-sync-v4';
const PUB_KEY = 'uniemuso-pub-v1';
/* Lecture selon la personne — c : comité, m : simple membre
   'all' = tout, 'mine' = ses propres fiches, 'pub' = fiches ouvertes à tous, null = rien.
   Le trésorier et les personnes autorisées à modifier lisent tout. Les mêmes droits sont imposés par le serveur
   (firebase/firestore.rules). plan = la présidente et le secrétaire peuvent aussi écrire. */
const ROW_TABLES = {
  members: { c: 'mine', m: 'mine', fields: true, ignore: ['portal_password', 'lang', '_ann'], label: 'membre' },
  annuaire: { c: 'all', m: 'pub', auto: true },
  cfg: { c: 'all', m: 'all', cfg: true },
  notes: { c: 'all', m: null },
  cotisations: { c: 'all', m: 'mine', arr: true, label: 'cotisation' },
  amendes_paid: { c: 'all', m: 'mine', arr: true, label: 'amende' },
  inscriptions: { c: 'all', m: 'mine', arr: true, label: 'inscription' },
  prets: { c: 'all', m: 'mine', arr: true, ignore: ['payments', 'status', 'total_interets', 'nom_membre', 'id'], label: 'prêt' },
  paiements: { c: 'all', m: 'mine', label: 'remboursement' },
  absences: { c: 'all', m: 'mine', arr: true, plan: true, label: 'pointage' },
  reunions: { c: 'all', m: 'pub', arr: true, plan: true, fields: true, label: 'réunion' },
  depenses: { c: 'all', m: null, arr: true, label: 'dépense' },
  transferts: { c: 'all', m: null, arr: true, label: 'transfert' },
  dons: { c: 'all', m: null, arr: true, label: 'don' },
  resume: { c: 'all', m: 'all', auto: true },
};
const ROW_NAMES = Object.keys(ROW_TABLES);
const ARR_TABLES = ROW_NAMES.filter((t2) => ROW_TABLES[t2].arr);
const LOCAL_SETTINGS = ['notif_asked', 'lang', 'report_notes', 'resume_text'];

/* ---------- Comparaison ---------- */
/* Texte identique quel que soit l'ordre des champs (le serveur les renvoie triés) */
function stable(v) {
  if (v === null || v === undefined) return 'null';
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (typeof v === 'object') return '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
function hash2(s) {
  let a = 5381; let b = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = ((a << 5) + a + c) | 0; b = Math.imul(b ^ c, 16777619); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
function rowKeys(t2, d) { const ig = ROW_TABLES[t2].ignore || []; return Object.keys(d).filter((k) => k[0] !== '_' && !ig.includes(k) && d[k] !== undefined); }
/* Empreinte d'une fiche : par champ pour les fiches membres et réunions, sinon globale */
function rowHash(t2, d) {
  const keys = rowKeys(t2, d);
  if (ROW_TABLES[t2].fields) { const o = {}; keys.forEach((k) => { o[k] = hash2(stable(d[k])); }); return o; }
  const o = {}; keys.forEach((k) => { o[k] = d[k]; }); return hash2(stable(o));
}
function sameHash(a, b) {
  if (a === undefined || b === undefined) return a === b;
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  return Object.keys(a).every((k) => a[k] === b[k]);
}

/* ---------- Identité des fiches ---------- */
function rowAuthor() { return (SESSION && (mySelfCode() || SESSION.id)) || ''; }
/* Fiches d'avant cette version : numéro calculé à partir du contenu, donc le même sur tous les appareils */
function stampOldRows(db) {
  ARR_TABLES.forEach((t2) => {
    const n = {}; const used = new Set((db[t2] || []).map((r) => r._id).filter(Boolean));
    (db[t2] || []).forEach((r, i) => {
      if (r._id) return;
      let id;
      if (t2 === 'absences') id = 'ab-' + toISO(r.date) + '-' + r.code;
      else if (t2 === 'reunions') id = 're-' + toISO(r.date) + '-' + (r.type || 'ordinaire');
      else { const c = {}; Object.keys(r).forEach((k) => { if (k[0] !== '_' && k !== 'payments') c[k] = r[k]; }); id = 'h' + hash2(stable(c)); }
      n[id] = (n[id] || 0) + 1; let k = n[id]; let full = k > 1 ? id + '-' + k : id;
      while (used.has(full)) { k++; full = id + '-' + k; }
      n[id] = k; used.add(full); r._id = full; r._o = i;
    });
  });
  fixPayments(db);
  return db;
}
/* Un remboursement est reconnu par son numéro de mensualité : une valeur absente ou répétée (vieux fichier) est corrigée */
function fixPayments(db) {
  (db.prets || []).forEach((p) => {
    // Une fiche de dépôt ne paie qu'une seule fois la mensualité, même acceptée sur deux appareils en même temps
    const fi = new Set(); if (p.payments) p.payments = p.payments.filter((x) => !x.fi || (!fi.has(x.fi) && fi.add(x.fi)));
    const l = p.payments || []; const seen = new Set();
    l.forEach((x) => { if (x.n !== undefined && x.n !== '' && isFinite(+x.n) && !seen.has(+x.n)) seen.add(+x.n); else x.n = null; });
    l.forEach((x) => { if (x.n === null) { let n = 1; while (seen.has(n)) n++; x.n = n; seen.add(n); } });
  });
}
/* Fiches créées dans l'application (à chaque enregistrement) : numéro unique, auteur, heure */
function stampNewRows() {
  if (!DB) return; fixPayments(DB);
  ARR_TABLES.forEach((t2) => {
    const list = DB[t2] || []; if (list.every((r) => r._id)) return;
    const used = new Set(list.map((r) => r._id).filter(Boolean));
    list.forEach((r) => {
      if (r._id) return;
      let id = 'n' + uid() + Math.random().toString(36).slice(2, 6);
      if (t2 === 'absences') { const x = 'ab-' + toISO(r.date) + '-' + r.code; if (!used.has(x)) id = x; }
      if (t2 === 'reunions') { const x = 're-' + toISO(r.date) + '-' + (r.type || 'ordinaire'); if (!used.has(x)) id = x; }
      used.add(id); r._id = id; r._by = rowAuthor(); r._at = new Date().toISOString();
    });
  });
}
/* « Saisi par … le … » : affiché dans la fenêtre de modification */
function whoWhen(r) {
  if (!r || !r._at) return '';
  return '<div class="muted" style="margin-top:10px;font-size:11.5px">Saisi par ' + esc(USERS[r._by] ? USERS[r._by].fullname : nameOf(r._by)) + ' le ' + esc(fmtDT(r._at).replace(' ', ' à ')) + '.</div>';
}
/* Ordre commun à tous les appareils : anciennes fiches d'abord, puis par heure de saisie */
function rowOrder(a, b) {
  const x = a._at || ''; const y = b._at || '';
  if (x !== y) return x < y ? -1 : 1;
  const p = a._o === undefined ? 1e9 : a._o; const q = b._o === undefined ? 1e9 : b._o;
  return p - q || (a._id < b._id ? -1 : a._id > b._id ? 1 : 0);
}

/* ---------- État de la synchronisation (sur cet appareil) ----------
   base : ce que le serveur a déjà ; del : suppressions à envoyer ; at : jusqu'où la lecture est faite */
function freshState(old) {
  const s = { v: 4, scope: '', base: {}, del: {}, at: {}, col: {}, orph: {}, got: {}, pendingPwd: (old && old.pendingPwd) || {} };
  const p = old && (old.pwds !== undefined ? old.pwds : (old.arrays || {}).__pwds); if (p != null) s.pwds = p;
  return s;
}
function legacyState() { try { return JSON.parse(store.raw(SYNC_KEY) || 'null'); } catch (_e) { return null; } }
function syncState() {
  if (!ONLINE.state) {
    try { ONLINE.state = JSON.parse(store.raw(STATE4_KEY) || 'null'); } catch (_e) { ONLINE.state = null; }
    if (!ONLINE.state) ONLINE.state = freshState(legacyState());
    healState(ONLINE.state);
  }
  return ONLINE.state;
}
function saveSyncState() { return store.set(STATE4_KEY, syncState()); }
/* Une fiche connue du serveur mais absente ici sans avoir été supprimée (stockage plein, copie ancienne) :
   on la redemande au serveur. Elle n'est jamais effacée chez les autres. */
function healState(st) {
  if (!st.scope) return;
  ROW_NAMES.forEach((t2) => {
    if (NEVER_DEL.includes(t2)) delete st.del[t2]; const base = st.base[t2]; if (!base) return;
    const have = new Set(rawRows(t2, st).map((r) => r.id)); const del = st.del[t2] || {};
    Object.keys(base).forEach((id) => { if (!have.has(id) && !del[id]) { delete base[id]; st.at[t2] = 0; } });
  });
}

/* ---------- Résumés publiés (lus par les simples membres) ---------- */
let PUB = null;
function pub() { if (!PUB) PUB = store.get(PUB_KEY, { rows: {} }); return PUB; }
function savePub() { return store.set(PUB_KEY, pub()); }
/* Un simple membre n'a que ses propres fiches : dates de réunion et résumés viennent du résumé publié */
function pubInfos() {
  if (!SESSION || currentRole() !== 'membre') return null;
  return pub().rows._infos || (syncState().scope ? { held: [], valid: [], sheet: [], months: [], last: '' } : null);
}

/* ---------- Fiches de cet appareil ---------- */
function isBlankMember(m) { return !m.nom && !m.prenom && !m.telephone && !m.uid && !m.photo && !m.is_comite; }
function annuaireOf(m) {
  return { code: m.code, nom: m.nom || '', prenom: m.prenom || '', statut: m.statut || 'Actif', date_adhesion: m.date_adhesion || '', is_comite: !!m.is_comite, comite_poste: m.comite_poste || '' };
}
function settingsShared() { const s = clone(SETTINGS); LOCAL_SETTINGS.forEach((k) => delete s[k]); return s; }
/* Un membre sans code bloque l'envoi et des pages entières. Il est retiré de la liste (copie gardée) ; s'il est connu
   du serveur, healState le redemande ; s'il n'existe que sur cet appareil, il reçoit un code. */
const LOST_KEY = 'uniemuso-fich-san-kod';
function fixMemberCodes(d) {
  const bad = (m) => !m || !m.code || (/^[A-Za-z0-9]{20}$/.test(m.code) && !m.nom);
  const lost = d.members.filter(bad); if (!lost.length) return;
  d.members = d.members.filter((m) => !bad(m)); store.set(LOST_KEY, lost.concat(store.get(LOST_KEY, [])).slice(0, 20));
  let base = {}; try { base = (JSON.parse(store.raw(STATE4_KEY) || '{}').base || {}).members || {}; } catch (_e) { /* */ }
  const have = new Set(d.members.map((m) => m.code)); const gone = Object.keys(base).filter((c) => !have.has(c));
  const real = lost.filter((m) => m && m.nom && !d.members.some((x) => x.nom === m.nom && x.prenom === m.prenom));
  if (gone.length && !(gone.length === 1 && real.length === 1)) return;
  real.forEach((m) => {
    let n = d.members.reduce((mx, x) => Math.max(mx, parseInt(String(x.code).replace(/\D/g, ''), 10) || 0), 0); m.code = gone[0] || 'M' + String(++n).padStart(3, '0'); d.members.push(m);
  });
}
function rawRows(t2, st) {
  const base = (st.base && st.base[t2]) || {};
  if (t2 === 'members') return DB.members.filter((m) => m.code && !m._ann && (!isBlankMember(m) || base[m.code])).map((m) => ({ id: m.code, d: m, code: m.code, pub: false }));
  if (t2 === 'annuaire') return DB.members.filter((m) => m.code && (!isBlankMember(m) || base[m.code])).map((m) => ({ id: m.code, d: annuaireOf(m), code: m.code, pub: !!m.is_comite }));
  if (t2 === 'cfg') return [['rules', RULES], ['grille', GRILLE], ['docs', DOCS], ['settings', settingsShared()]].map((x) => ({ id: x[0], d: x[1], code: '', pub: false }));
  if (t2 === 'notes') {
    const out = [];
    [['rn', 'report_notes'], ['rt', 'resume_text']].forEach(([p, k]) => { const o = SETTINGS[k] || {}; Object.keys(o).forEach((mo) => { const id = p + '-' + mo; if (o[mo] || base[id]) out.push({ id, d: { x: o[mo] || '' }, code: '', pub: false }); }); });
    return out;
  }
  if (t2 === 'resume') return Object.keys(pub().rows).map((id) => ({ id, d: pub().rows[id], code: '', pub: true }));
  if (t2 === 'paiements') {
    const out = [];
    DB.prets.forEach((p) => (p.payments || []).forEach((x) => out.push({ id: p._id + '~' + x.n, d: Object.assign({}, x, { pret: p._id }), code: p.code_membre, pub: false })));
    Object.keys(st.orph || {}).forEach((id) => out.push({ id, d: st.orph[id], code: '', pub: false }));
    return out;
  }
  return (DB[t2] || []).filter((r) => r._id).map((r) => ({ id: r._id, d: r, code: r.code || r.code_membre || '', pub: t2 === 'reunions' && r.type !== 'comite' }));
}
function localRows(t2) { return rawRows(t2, syncState()); }

/* ---------- Droits ---------- */
function myOnline() { return ONLINE.me || null; }
function isFull() { const m = myOnline(); return !!m && (m.role === 'admin' || m.role === 'editeur'); }
function readMode(t2) { const m = myOnline(); if (!m) return null; if (isFull()) return 'all'; return ROW_TABLES[t2][m.role === 'comite' ? 'c' : 'm']; }
function mayWrite(t2) { const m = myOnline(); return !!m && (isFull() || !!(ROW_TABLES[t2].plan && m.plan)); }
function mayWriteRow(t2, id) { return mayWrite(t2) && (t2 !== 'cfg' || ONLINE.me.role === 'admin' || id === 'rules'); }
function scopeKey() { return isFull() ? 'full' : ONLINE.me.role + ':' + ONLINE.me.code; }

/* ---------- Ce qui reste à envoyer ---------- */
function rowDirty(t2, r, b) { return b === undefined || !sameHash(rowHash(t2, r.d), b); }
function dirtyRows(t2) {
  const st = syncState(); const base = st.base[t2] || {};
  return localRows(t2).filter((r) => mayWriteRow(t2, r.id) && rowDirty(t2, r, base[r.id]));
}
/* Suppressions : notées au moment où la personne supprime, jamais devinées plus tard */
/* Aucun écran ne supprime un membre. Un membre absent d'ici (mémoire abîmée) n'est donc jamais une suppression : il est redemandé. */
const NEVER_DEL = ['members', 'annuaire'];
function refetchMembers(ids) {
  if (!ids.length || !ONLINE.who || !isFull()) return; const me = ONLINE.me;
  Promise.all(ids.map((id) => rowCol('members').doc(id).get({ source: 'server' }))).then((l) => receive(() => (ONLINE.me === me ? applyRows('members', l.filter((d) => d.exists).map(rowDoc), {}) : false))).catch(() => {});
}
/* Document ajouté à la main sur le site Firebase : sans heure d'écriture, ou numéro automatique sans nom. Ce n'est pas une fiche. */
function isForeignRow(t2, x) { return !x.at || (!x.del && (!Object.keys(x.d).length || (t2 === 'reunions' && !x.d.date))) || (t2 === 'members' && /^[A-Za-z0-9]{20}$/.test(x.id) && !x.d.nom); }
function noteDeletes() {
  const st = syncState(); if (!st.scope || st.scope !== scopeKey()) return;
  ROW_NAMES.forEach((t2) => {
    const base = st.base[t2]; if (!base || !mayWrite(t2)) return;
    if (NEVER_DEL.includes(t2)) {
      delete st.del[t2]; const here = new Set(DB.members.map((m) => m.code)); const gone = Object.keys(base).filter((id) => !here.has(id)); gone.forEach((id) => delete base[id]);
      if (t2 === 'members' && gone.length) { st.at.members = 0; refetchMembers(gone); } return;
    }
    const have = new Set(localRows(t2).map((r) => r.id)); const del = st.del[t2] = st.del[t2] || {};
    Object.keys(base).forEach((id) => { if (!have.has(id)) del[id] = 1; });
    Object.keys(del).forEach((id) => { if (have.has(id)) delete del[id]; });
  });
  Object.keys(COLLAB).forEach((arr) => {
    const col = COLLAB[arr].col; const base = st.col[col]; if (!base) return;
    const have = new Set((DB[arr] || []).map((it) => String(recKey(arr, it)))); const del = st.del['c:' + col] = st.del['c:' + col] || {};
    Object.keys(base).forEach((id) => { if (!have.has(id)) del[id] = 1; });
    Object.keys(del).forEach((id) => { if (have.has(id)) delete del[id]; });
  });
}
function collabDirty(arr) {
  const st = syncState(); const base = st.col[COLLAB[arr].col] || {};
  return (DB[arr] || []).filter((it) => { const b = base[recKey(arr, it)]; return b === undefined || stable(collabBody(b)) !== stable(collabBody(it)); });
}
/* Le numéro affiché et le lien vers le prêt sont recalculés sur chaque appareil */
function collabBody(it) { const o = Object.assign({}, it); delete o.id; delete o.pret_id; if (!('statut' in it) || !('code_membre' in it)) o.id = it.id; return o; }
function pendingCount(noAuto) {
  const st = syncState(); let n = 0;
  if (!ONLINE.me || !st.scope) return 0;
  ROW_NAMES.forEach((t2) => { if (!mayWrite(t2) || (noAuto && ROW_TABLES[t2].auto)) return; n += dirtyRows(t2).length + Object.keys(st.del[t2] || {}).length; });
  Object.keys(COLLAB).forEach((arr) => { n += collabDirty(arr).length + Object.keys(st.del['c:' + COLLAB[arr].col] || {}).length; });
  return n;
}
/* Changements faits ici dans une partie que ce compte n'a pas le droit de modifier : jamais passés sous silence */
function refusedCount() {
  const st = syncState(); if (!ONLINE.me || !st.scope || st.scope !== scopeKey()) return 0; let n = 0;
  ARR_TABLES.concat(['paiements']).forEach((t2) => {
    if (mayWrite(t2) || !readMode(t2)) return; const base = st.base[t2] || {};
    n += localRows(t2).filter((r) => rowDirty(t2, r, base[r.id])).length;
  });
  return n;
}

/* ---------- Application de ce qui arrive du serveur ----------
   opt.full : liste complète (ce qui n'y est pas n'existe plus) ; opt.first : première réception (le serveur a raison) ;
   opt.union : garder les fiches de cet appareil que le serveur ne connaît pas encore */
/* Prochain code libre sur cet appareil après « code » */
function memberCodeAfter(code) {
  let n = +String(code).replace(/\D/g, '') || 0; let c;
  do { c = 'M' + String(++n).padStart(3, '0'); } while (getMember(c)); return c;
}
/* Nouveau membre dont le code vient d'être pris ailleurs : son code change, avec ses fiches pas encore envoyées */
function renumberMember(m, code) {
  const st = syncState(); const old = m.code; m.code = code;
  ARR_TABLES.forEach((t2) => (DB[t2] || []).forEach((x) => { if ((st.base[t2] || {})[x._id]) return; if (x.code === old) x.code = code; if (x.code_membre === old) x.code_membre = code; if (x.rep === old) x.rep = code; }));
  if (st.pendingPwd && st.pendingPwd[old]) { delete st.pendingPwd[old]; st.pendingPwd[code] = true; }
  toast('Le code ' + old + ' venait d’être donné à un autre membre : ' + memberName(m) + ' reçoit le code ' + code + '.', 'warn');
}
function applyRows(t2, docs, opt) {
  opt = opt || {};
  const spec = ROW_TABLES[t2]; const st = syncState();
  const base = st.base[t2] = st.base[t2] || {}; const dels = st.del[t2] = st.del[t2] || {};
  const loc = new Map(localRows(t2).map((r) => [r.id, r]));
  const wr = !opt.first && mayWrite(t2); const put = new Map(); const drop = new Set();
  docs = docs.filter((x) => !isForeignRow(t2, x));
  docs.forEach((x) => {
    const L = loc.get(x.id); const b = base[x.id];
    // Membre marqué supprimé par une ancienne version : il est gardé, et une personne autorisée le renvoie
    if (x.del && t2 === 'members' && (L || x.d.nom)) { delete dels[x.id]; delete base[x.id]; if (!L) put.set(x.id, x.d); return; }
    if (x.del) {
      delete dels[x.id]; delete base[x.id];
      if (!L) return;
      if (!(wr && mayWriteRow(t2, x.id) && rowDirty(t2, L, b))) { drop.add(x.id); return; }
      // Modifiée ici pendant qu'une autre personne la supprimait : elle est gardée et renvoyée, et on le dit
      if (!ROW_TABLES[t2].auto) toast('Une ligne que vous venez de modifier a été supprimée par une autre personne : votre version est gardée. Vérifiez ensemble laquelle est bonne.', 'warn');
      return;
    }
    const h = rowHash(t2, x.d); base[x.id] = h;
    // Fiche membre incomplète sur le serveur : ce qui manque est gardé d'ici, puis renvoyé (base ne le connaît pas)
    if (t2 === 'members' && L) { const keep = {}; rowKeys(t2, L.d).forEach((k) => { if (x.d[k] === undefined) keep[k] = L.d[k]; }); if (Object.keys(keep).length) x = Object.assign({}, x, { d: Object.assign(keep, x.d) }); }
    if (!L) { if (wr && dels[x.id]) return; delete dels[x.id]; put.set(x.id, x.d); return; }
    const lh = rowHash(t2, L.d); if (sameHash(lh, h) && sameHash(h, lh)) return;
    // Deux personnes ont inscrit un nouveau membre au même moment : celui d'ici prend le code suivant
    if (wr && t2 === 'members' && b === undefined && (L.d.nom !== x.d.nom || L.d.prenom !== x.d.prenom)) {
      const ids = new Set(docs.map((y) => y.id)); let c = x.id; do c = memberCodeAfter(c); while (ids.has(c));
      renumberMember(L.d, c); base[x.id] = h; put.set(x.id, x.d); return;
    }
    if (wr && mayWriteRow(t2, x.id) && (b === undefined || !sameHash(lh, b))) {
      // Même fiche modifiée des deux côtés : champ par champ si possible, sinon la version d'ici est envoyée ensuite
      if (spec.fields) { const m = Object.assign({}, x.d); Object.keys(lh).forEach((k) => { if (!b || lh[k] !== b[k]) m[k] = L.d[k]; }); put.set(x.id, m); }
      return;
    }
    put.set(x.id, x.d);
  });
  if (opt.full) {
    const ids = new Set(docs.map((x) => x.id));
    loc.forEach((L, id) => {
      if (ids.has(id)) return; const b = base[id]; delete base[id];
      if (opt.first ? opt.union : (wr && rowDirty(t2, L, b))) return;
      drop.add(id);
    });
    Object.keys(base).forEach((id) => { if (!ids.has(id)) delete base[id]; });
  }
  if (!put.size && !drop.size) return false;
  setRows(t2, put, drop, opt);
  return true;
}
function setRows(t2, put, drop, opt) {
  const st = syncState();
  if (t2 === 'cfg') {
    // Une configuration n'est jamais effacée
    if (put.has('rules')) { RULES = migrateRules(put.get('rules')); store.set(KEYS.rules, RULES); }
    if (put.has('grille')) { GRILLE = migrateGrille(put.get('grille')); store.set(KEYS.grille, GRILLE); }
    if (put.has('docs')) { DOCS = put.get('docs'); store.set(KEYS.docs, DOCS); }
    if (put.has('settings')) { const keep = {}; LOCAL_SETTINGS.forEach((k) => { if (SETTINGS[k] !== undefined) keep[k] = SETTINGS[k]; }); SETTINGS = Object.assign(clone(DEFAULT_SETTINGS), put.get('settings'), keep); store.set(KEYS.settings, SETTINGS); }
    return;
  }
  if (t2 === 'notes') {
    const f = (id) => [id.slice(0, 2) === 'rn' ? 'report_notes' : 'resume_text', id.slice(3)];
    put.forEach((d, id) => { const [k, mo] = f(id); SETTINGS[k] = Object.assign({}, SETTINGS[k], { [mo]: d.x }); });
    drop.forEach((id) => { const [k, mo] = f(id); if (SETTINGS[k]) delete SETTINGS[k][mo]; });
    store.set(KEYS.settings, SETTINGS); return;
  }
  if (t2 === 'resume') { put.forEach((d, id) => { pub().rows[id] = d; }); drop.forEach((id) => delete pub().rows[id]); savePub(); return; }
  if (t2 === 'annuaire') {
    if (isFull()) return; // calculé à partir des fiches complètes
    drop.forEach((id) => { const m = getMember(id); if (m && m._ann) DB.members = DB.members.filter((x) => x !== m); });
    put.forEach((d, id) => { const m = getMember(id); if (!m) DB.members.push(Object.assign(seedMember(id, '', ''), d, { _ann: true })); else if (m._ann) Object.assign(m, d); });
    return;
  }
  if (t2 === 'members') {
    drop.forEach((id) => { DB.members = DB.members.filter((m) => m.code !== id); });
    put.forEach((d, id) => {
      const i = DB.members.findIndex((m) => m.code === id); const old = i >= 0 ? DB.members[i] : {};
      const n = Object.assign({}, d, { code: id, portal_password: old.portal_password || '' }); if (old.lang) n.lang = old.lang;
      if (i >= 0) DB.members[i] = n; else DB.members.push(n);
    });
    normalizeDB(DB); return;
  }
  if (t2 === 'paiements') {
    drop.forEach((id) => { delete st.orph[id]; const [pid, n] = id.split('~'); const p = DB.prets.find((x) => x._id === pid); if (p) p.payments = (p.payments || []).filter((x) => +x.n !== +n); });
    put.forEach((d, id) => { st.orph[id] = d; });
    linkLoans(); return;
  }
  const sel = keepSelection(t2);
  const old = new Map((DB[t2] || []).map((r) => [r._id, r]));
  let list = (DB[t2] || []).filter((r) => !drop.has(r._id));
  list = list.map((r) => { if (!put.has(r._id)) return r; const n = Object.assign({}, put.get(r._id), { _id: r._id }); if (t2 === 'prets') n.payments = r.payments || []; return n; });
  put.forEach((d, id) => { if (!old.has(id)) list.push(Object.assign({}, d, { _id: id }, t2 === 'prets' ? { payments: [] } : {})); });
  if (t2 !== 'absences' && t2 !== 'reunions') list.sort(rowOrder);
  DB[t2] = list; sel();
  if (t2 === 'prets') linkLoans();
  if (t2 === 'cotisations' && !opt.first) warnDoubles([...put.keys()].filter((id) => !old.has(id)));
}
/* Les cases cochées dans une liste suivent leurs lignes, même si une ligne arrive d'un autre appareil */
function keepSelection(t2) {
  const kind = t2 === 'cotisations' ? 'cot' : t2 === 'amendes_paid' ? 'am' : ''; const s = kind && STATE.sel && STATE.sel[kind];
  if (!s || !s.size) return () => {};
  const ids = new Set([...s].map((i) => DB[t2][i] && DB[t2][i]._id));
  return () => { s.clear(); DB[t2].forEach((r, i) => { if (ids.has(r._id)) s.add(i); }); };
}
/* Rattache les remboursements à leur prêt, recalcule l'état et évite deux prêts avec le même numéro */
function linkLoans() {
  const st = syncState();
  Object.keys(st.orph).forEach((id) => {
    const d = st.orph[id]; const p = DB.prets.find((x) => x._id === d.pret); if (!p) return;
    const x = Object.assign({}, d); delete x.pret;
    p.payments = (p.payments || []).filter((y) => +y.n !== +x.n).concat([x]).sort((a, b) => a.n - b.n); delete st.orph[id];
  });
  renumber(DB.prets.slice().sort(rowOrder), (p) => p._id);
  DB.prets.forEach(refreshLoanStatus); linkDemandes();
}
function linkDemandes() { (DB.demandes_pret || []).forEach((d) => { if (!d.pret_key) return; const p = DB.prets.find((x) => x._id === d.pret_key); if (p) d.pret_id = p.id; }); }
function renumber(list, key) {
  const by = {}; let max = list.reduce((m, x) => Math.max(m, +x.id || 0), 0);
  list.forEach((x) => { if (by[x.id] && by[x.id] !== key(x)) x.id = ++max; by[x.id] = key(x); });
}

/* ---------- Cotisations saisies deux fois ---------- */
function sameMonthCots(code, date, exceptId) { const k = monthKey(date); return DB.cotisations.filter((c) => c.code === code && monthKey(c.date) === k && c._id !== exceptId); }
/* Deux personnes ont saisi le même versement : même membre, même mois, même montant, auteurs différents */
function isDouble(c) {
  if (!c._by) return false;
  return sameMonthCots(c.code, c.date, c._id).some((x) => x._by && x._by !== c._by && num(x.verte) === num(c.verte) && num(x.rouge) === num(c.rouge));
}
function warnDoubles(ids) {
  if (!isFull()) return;
  const l = DB.cotisations.filter((c) => ids.includes(c._id) && isDouble(c)); if (!l.length) return;
  const c = l[0]; toast('Attention : ' + nameOf(c.code) + ' a deux cotisations identiques pour ' + monthLabel(monthKey(c.date)).toLowerCase() + ', saisies par deux personnes. Vérifiez dans Cotisations.' + (l.length > 1 ? ' (+ ' + (l.length - 1) + ')' : ''), 'warn');
}

/* ---------- Fusion des messages, annonces, demandes ----------
   b : dernière version connue du serveur, l : ici, r : serveur maintenant */
function merge3(b, l, r) {
  const sb = stable(b); const sl = stable(l); const sr = stable(r);
  if (sl === sb || sl === sr) return r; if (sr === sb) return l;
  const isNums = (x) => x.length && x.every((y) => typeof y === 'number');
  if (Array.isArray(l) && Array.isArray(r) && !isNums(l) && !isNums(r)) {
    const B = new Set((Array.isArray(b) ? b : []).map(stable)); const L = new Set(l.map(stable)); const R = new Set(r.map(stable));
    return r.filter((x) => !(B.has(stable(x)) && !L.has(stable(x)))).concat(l.filter((x) => !R.has(stable(x)) && !B.has(stable(x))));
  }
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (obj(l) && obj(r)) {
    const out = {}; const B = obj(b) ? b : {};
    new Set(Object.keys(l).concat(Object.keys(r))).forEach((k) => {
      if (!(k in l)) { if (!(k in B) || stable(B[k]) !== stable(r[k])) out[k] = r[k]; return; }
      if (!(k in r)) { if (!(k in B) || stable(B[k]) !== stable(l[k])) out[k] = l[k]; return; }
      out[k] = merge3(B[k], l[k], r[k]);
    });
    return out;
  }
  return l;
}

/* ---------- Écran occupé : une fenêtre ouverte garde ses données tant qu'elle n'est pas fermée ---------- */
function uiBusy() {
  if (document.getElementById('modal') || document.querySelector('.welcome')) return true;
  const a = document.activeElement;
  return !!(a && a.closest && a.closest('#content') && a.tagName === 'TEXTAREA' && a.value);
}
