/* =========================================================================
   Fichiers lourds (reçus scannés, ordres du jour) : envoyés à part sur le serveur,
   téléchargés seulement quand on les ouvre. Ils ne remplissent plus la mémoire des téléphones.
   Tant que le serveur n'a pas confirmé, le fichier reste dans la fiche : rien ne se perd hors ligne.
   ========================================================================= */
const FILE_PART = 700000; // caractères par morceau (un document Firestore ne dépasse pas 1 Mo)
const FILE_MEM = {};
function isFileRef(v) { return typeof v === 'string' && v.startsWith('file:'); }
function fileRefSize(v) { return +(String(v).split('#')[1] || 0); }
function fileSizeKo(v) { return Math.round((isFileRef(v) ? fileRefSize(v) : String(v || '').length) * 0.75 / 1024); }
/* Copie locale dans IndexedDB (grande capacité), facultative */
function fileDb() {
  if (FILE_MEM.__db) return FILE_MEM.__db;
  FILE_MEM.__db = new Promise((ok) => {
    try {
      const r = indexedDB.open('uniemuso-fichiers', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('f');
      r.onsuccess = () => ok(r.result); r.onerror = () => ok(null);
    } catch (_e) { ok(null); }
  });
  return FILE_MEM.__db;
}
async function fileCache(ref, data) {
  const db = await fileDb(); if (!db) return null;
  return new Promise((ok) => {
    try {
      const s = db.transaction('f', data === undefined ? 'readonly' : 'readwrite').objectStore('f');
      const r = data === undefined ? s.get(ref) : s.put(data, ref); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null);
    } catch (_e) { ok(null); }
  });
}
async function clearFileCache() { const db = await fileDb(); if (db) try { db.transaction('f', 'readwrite').objectStore('f').clear(); } catch (_e) { /* */ } }
/* Contenu d'un fichier : dans la fiche, sur l'appareil, ou sur le serveur */
async function fileData(v) {
  if (!isFileRef(v)) return v || '';
  const c = await fileCache(v); if (c) return c;
  if (!ONLINE.who || !ONLINE.fs) throw new Error('Ce fichier est sur le serveur : connectez-vous à Internet pour l’ouvrir.');
  const id = v.slice(5).split('#')[0]; const col = ONLINE.fs.collection('files');
  const get = async (i) => { const d = await withTimeout(col.doc(id + '__' + i).get()); if (!d.exists) throw new Error('Fichier introuvable sur le serveur.'); return d.data(); };
  const first = await get(0); let s = first.data;
  for (let i = 1; i < first.n; i++) s += (await get(i)).data;
  fileCache(v, s); return s;
}
async function uploadFile(rowId, code, isPub, data) {
  const id = String(rowId).replace(/[^A-Za-z0-9_-]/g, '_') + '-' + hash2(data); const n = Math.ceil(data.length / FILE_PART);
  for (let i = 0; i < n; i++) {
    await withTimeout(ONLINE.fs.collection('files').doc(id + '__' + i).set({ data: data.slice(i * FILE_PART, (i + 1) * FILE_PART), n, pub: !!isPub, code: code || '', by: ONLINE.me.code, at: serverNow() }), 90000);
  }
  const ref = 'file:' + id + '#' + data.length; await fileCache(ref, data); return ref;
}
/* Avant l'envoi d'une fiche : son fichier part d'abord, puis la fiche garde seulement sa référence */
async function liftFiles(t2) {
  if (t2 !== 'depenses' && t2 !== 'reunions') return;
  let done = false;
  for (const r of (DB[t2] || []).slice()) {
    const cur = t2 === 'depenses' ? r.recu : r.odj && r.odj.data;
    if (typeof cur !== 'string' || !cur.startsWith('data:')) continue;
    const ref = await uploadFile(r._id, '', t2 === 'reunions' && r.type !== 'comite', cur);
    const now = (DB[t2] || []).find((x) => x._id === r._id); if (!now) continue; // supprimée pendant l'envoi
    if (t2 === 'depenses') { if (now.recu === cur) { now.recu = ref; done = true; } } else if (now.odj && now.odj.data === cur) { now.odj = Object.assign({}, now.odj, { data: ref }); done = true; }
  }
  if (done) store.set(KEYS.db, DB);
}
/* Photos des fiches et des dépôts : envoyées avant la fiche. Vrai si tout est prêt à partir. */
async function liftImages(arr, item) {
  for (const k of ['img', 'org']) {
    const cur = item[k]; if (typeof cur !== 'string' || !cur.startsWith('data:')) continue;
    const ref = await uploadFile(arr + '-' + item.id + '-' + k, arr === 'fiches' ? item.code : '', false, cur); if (item[k] === cur) item[k] = ref;
    store.set(KEYS.db, DB);
  }
}
/* Fenêtre avec une image chargée au besoin */
function openImage(title, alt, v) {
  openModal({ title, wide: true, body: '<div id="img-box" class="muted">Chargement…</div>' });
  fileData(v).then((d) => { const b = document.getElementById('img-box'); if (b) b.innerHTML = '<img alt="' + esc(alt) + '" style="max-width:100%;border:1px solid var(--line)" src="' + esc(d) + '">'; })
    .catch((e) => { const b = document.getElementById('img-box'); if (b) b.textContent = e.message; });
}
