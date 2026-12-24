/* Mizajou san reenstale: yon ti fichye siyen, pwopriyetè a eseye l, epi voye l sou lòt aparèy li yo (menm kont anliy lan).
   Pati natif la (oswa loader.js nan navigatè) verifye siyati a: menm yon moun ki gen kont Firebase la pa ka voye yon lòt paj. */
'use strict';

const MAJ = { info: null, ready: '', at: 0, busy: false, pack: null };
function majApi() { const n = NB(); return n ? (n.updateInstall ? n : null) : window.VitalityMaj || null; }
function majState() { try { return JSON.parse(majApi().updateState()); } catch (_e) { return { coque: 0, prete: '', refus: '' }; } }
function newer(a, b) { const x = String(a).split('.').map(Number); const y = String(b).split('.').map(Number); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; }
const MAJ_ERR = { signature: 'Fichye sa a se pa yon vrè mizajou VITALITY INC.', coque: 'Vèsyon sa a mande yon nouvo enstalasyon.', ancienne: 'Aparèy sa a gen vèsyon sa a deja, oswa youn ki pi nouvo.', refus: 'Vèsyon sa a pa t rive louvri sou aparèy sa a.', navigate: 'Navigatè sa a twò ansyen. Mete Chrome oswa Edge ajou.' };
const majErr = (r) => MAJ_ERR[String(r).replace('ERR:', '')] || 'Mizajou a pa rive anrejistre.';

/* ---- Anliy: dokiman « maj » + moso yo, bò kote kopi done yo ---- */
async function majInfo(c) {
  try { const f = (await cloudFetch(storeUrl(c, '/vitality/' + c.uid + '/kopi/maj'), { headers: await cloudHdr(c) })).fields; return { v: f.v.stringValue, coque: Number(f.coque.integerValue), sig: f.sig.stringValue, n: Number(f.n.integerValue) }; } catch (e) { if (e.http === 404) return null; throw e; }
}
async function majCheck(force) {
  const c = DB && DB.cloud; if (!c || !c.refresh || !majApi() || MAJ.busy || (!force && Date.now() - MAJ.at < 900000)) return; MAJ.busy = true;
  try {
    const f = await majInfo(c); MAJ.info = f; MAJ.at = Date.now(); if (!f || !newer(f.v, APP_VERSION)) return;
    const s = majState(); if (s.refus === f.v || f.coque > s.coque) return;
    if (s.prete && !newer(f.v, s.prete)) { majReady(s.prete); return; }
    let data = ''; for (let i = 0; i < f.n; i++) { const p = (await cloudFetch(storeUrl(c, '/vitality/' + c.uid + '/kopi/maj' + i), { headers: await cloudHdr(c) })).fields; if (p.v.stringValue !== f.v) throw new Error('moso'); data += p.t.stringValue; }
    const r = await majApi().updateInstall(f.v, f.coque, f.sig, data); if (r === 'ok') majReady(f.v); else console.warn('[VITALITY] mizajou refize', r);
  } catch (e) { MAJ.at = 0; console.warn('[VITALITY] mizajou ap tann', e.message); } finally { MAJ.busy = false; }
}
async function majSend() {
  const c = DB.cloud; let p = null; try { p = JSON.parse(majApi().updateCurrent()); } catch (_e) { /* */ } if (!p || p.v !== APP_VERSION) p = MAJ.pack; if (!p || p.v !== APP_VERSION) throw new Error(majErr(''));
  const old = await majInfo(c); const parts = []; for (let i = 0; i < p.data.length; i += CLOUD_PART) parts.push(p.data.slice(i, i + CLOUD_PART));
  const w = parts.map((t, i) => ({ update: { name: docName(c, 'maj' + i), fields: { v: { stringValue: p.v }, t: { stringValue: t } } } }));
  for (let i = parts.length; old && i < old.n; i++) w.push({ delete: docName(c, 'maj' + i) });
  const info = { v: p.v, coque: p.coque, sig: p.sig, n: parts.length };
  w.push({ update: { name: docName(c, 'maj'), fields: { v: { stringValue: info.v }, coque: { integerValue: String(info.coque) }, sig: { stringValue: info.sig }, n: { integerValue: String(info.n) } } } });
  await cloudFetch(storeUrl(c, ':commit'), { method: 'POST', headers: await cloudHdr(c), body: JSON.stringify({ writes: w }) }); MAJ.info = info; MAJ.at = Date.now();
}
/* Vèsyon ki louvri isit la vin de yon mizajou, epi lòt aparèy yo poko genyen l */
function majToSend() { return !!(majApi() && DB.cloud && DB.cloud.refresh && MAJ.at && (majState().prete === APP_VERSION || (MAJ.pack && MAJ.pack.v === APP_VERSION)) && newer(APP_VERSION, MAJ.info ? MAJ.info.v : '0')); }

/* ---- Louvri nouvo vèsyon an ---- */
function majReady(v) { const nouvo = MAJ.ready !== v; MAJ.ready = v; if (nouvo && DB && ['dash', 'settings'].includes(STATE.page) && !$('.ov') && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) render(); }
function majOpen() { SAVING.then(() => { if (SAVE_BAD) { toast('Done yo poko anrejistre: ' + SAVE_BAD, true); return; } majApi().updateRestart(); }); }
function majFile(text) {
  let p = null; try { p = JSON.parse(text); } catch (_e) { /* */ } if (!p || p.kind !== 'mizajou') return false;
  (async () => {
    if (!majApi()) { toast('Enstale dènye aplikasyon an anvan (APK oswa Windows).', true); return; }
    const bad = await majApi().updateCheck(p.v, p.coque, p.sig, p.data); if (bad !== 'ok') { toast(majErr(bad), true); return; }
    if (p.v === APP_VERSION) { MAJ.pack = p; toast('Ou gen vèsyon sa a deja.'); if (DB) render(); return; }
    modal({ title: 'Mizajou ' + p.v, ok: 'Louvri nouvo vèsyon an', body: '<p style="margin-top:0">Ou gen vèsyon <b>' + APP_VERSION + '</b>.</p>' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') + '<p class="muted" style="margin-bottom:0">Done ou yo ap rete. Aplikasyon an ap fèmen epi louvri ankò: antre ak menm modpas la.</p>', onOk: (ov, close) => {
      const b = $('[data-ok]', ov); b.disabled = true;
      (async () => { const r = await majApi().updateInstall(p.v, p.coque, p.sig, p.data); if (r !== 'ok' && !(r === 'ERR:ancienne' && majState().prete === p.v)) throw new Error(majErr(r)); MAJ.ready = p.v; close(); majOpen(); })().catch((e) => { b.disabled = false; modalErr(ov, e.message); }); return false;
    } });
  })(); return true;
}

/* ---- Ekran yo ---- */
function majCard() {
  if (MAJ.ready) return '<div class="card maj-card mb"><span class="tx"><b>Nouvo vèsyon ' + esc(MAJ.ready) + ' pare</b><small>L ap louvri poukont li pwochen fwa. Ou ka louvri l kounye a tou.</small></span><button class="btn pri" data-maj="open">Louvri l</button></div>';
  if (majToSend()) return '<div class="card maj-card mb"><span class="tx"><b>Vèsyon ' + APP_VERSION + ' mache byen?</b><small>Voye l sou lòt aparèy ou yo. Y ap pran l poukont yo ak Entènèt.</small></span><button class="btn pri" data-maj="send">Voye l</button></div>';
  return '';
}
function majPanel() {
  if (!majApi()) return '<div class="card mt"><div class="card-h"><h3>Mizajou</h3></div><div class="card-b"><p style="margin:0">Vèsyon ' + APP_VERSION + '. Enstale dènye aplikasyon an pou mizajou yo ka fèt poukont yo.</p></div></div>';
  return '<div class="card mt"><div class="card-h"><h3>Mizajou</h3></div><div class="card-b"><div class="kv"><span>Aparèy sa a</span><b>' + APP_VERSION + '</b></div>' + (DB.cloud ? '<div class="kv"><span>Vèsyon ki anliy</span><b>' + (MAJ.info ? esc(MAJ.info.v) : 'poko genyen') + '</b></div>' : '') +
    '<p>Lè ou resevwa yon fichye MIZAJOU, louvri l isit la. Eseye l, epi voye l sou lòt aparèy ou yo.</p><label class="btn">Louvri yon fichye mizajou<input type="file" id="maj-f" hidden></label></div></div>';
}
function bindMaj(el) {
  $$('[data-maj]', el).forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.maj === 'open') { majOpen(); return; } b.disabled = true; b.textContent = 'L ap ale…';
    majSend().then(() => { toast('Vèsyon ' + APP_VERSION + ' ale. Lòt aparèy yo ap pran l poukont yo.'); if (DB) render(); }, (e) => { b.disabled = false; b.textContent = 'Eseye ankò'; toast(e.message, true); });
  }));
  const f = $('#maj-f', el); if (f) f.addEventListener('change', async () => { const x = f.files[0]; f.value = ''; if (x && !majFile(await readFileText(x))) toast(MAJ_ERR.signature, true); });
}
/* Paj la demare byen: di sa bay pati natif la */
function majStarted() {
  if (!majApi()) return; try { majApi().updateOk(); } catch (_e) { /* */ }
  if (majState().prete === APP_VERSION && lsGet('vitality-inc-vesyon') !== APP_VERSION) { lsSet('vitality-inc-vesyon', APP_VERSION); toast('Aplikasyon an mizajou: vèsyon ' + APP_VERSION); }
}
