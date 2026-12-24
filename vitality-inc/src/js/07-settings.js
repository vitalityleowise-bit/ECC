/* Paramèt, sèvis, sekirite, sovgad */
'use strict';

const MONTH_OPTS = MONTHS.map((m, i) => [i + 1, m.charAt(0).toUpperCase() + m.slice(1)]);

PAGES.settings = {
  title: () => 'Paramèt ak sovgad', crumb: () => DB.settings.company,
  render(el) {
    const tab = PAGES.settings.tab || 'co'; const s = DB.settings; const v = s.vsm;
    const T = [['co', 'Konpayi'], ['vsm', 'Sèvis MUSO'], ['px', 'Pri MUSO'], ['af', 'Pwomosyon ak afilyasyon'], ['sec', 'Sekirite ak sovgad'], ['net', 'Anliy ak mizajou']];
    let body = '';
    if (tab === 'co') {
      body = '<div class="card"><div class="card-b"><div class="fg">' + [
        { k: 'company', label: 'Non konpayi manman an', val: s.company, req: 1 }, { k: 'slogan', label: 'Eslogan', val: s.slogan },
        { k: 'phone', label: 'Telefòn / WhatsApp', val: s.phone }, { k: 'email', label: 'Imèl', val: s.email },
        { k: 'address', label: 'Adrès', val: s.address, full: 1 }, { k: 'nif', label: 'NIF', val: s.nif },
        { k: 'currency', label: 'Lajan', val: s.currency },
        { k: 'fyStartMonth', label: 'Ane fiskal la kòmanse nan mwa', type: 'select', opts: MONTH_OPTS, val: s.fyStartMonth, help: 'Ayiti: oktòb (1e oktòb → 30 septanm)' },
        { k: 'tcaOn', label: 'TCA', type: 'check', val: s.tca.on, text: 'Mete TCA sou fakti yo' }, { k: 'tcaRate', label: 'To TCA (%)', type: 'number', val: s.tca.rate },
      ].map(fieldHtml).join('') + '</div><div class="row mt"><button class="btn pri" id="sv">Anrejistre</button></div><p class="muted">Enfòmasyon sa yo parèt sèlman sou rapò ' + esc(s.company) + '. MUSO yo pa janm wè yo.</p></div></div>';
    } else if (tab === 'vsm') {
      body = '<div class="card"><div class="card-h"><h3>Sa MUSO yo wè sou fakti, resi ak mesaj yo</h3></div><div class="card-b"><div class="fg">' + [
        { k: 'phone', label: 'Telefòn / WhatsApp', val: v.contact.phone }, { k: 'email', label: 'Imèl', val: v.contact.email, help: 'Mete yon imèl ki pa di non konpayi manman an' }, { k: 'address', label: 'Adrès', val: v.contact.address, full: 1 },
        { k: 'lastApp', label: 'Dènye vèsyon sistèm MUSO a', val: v.lastApp, ph: '4.3.9', help: 'Pou wè ki MUSO ki bezwen mizajou' },
      ].map(fieldHtml).join('') + '</div><div class="row mt"><button class="btn pri" id="svc">Anrejistre</button></div></div></div>';
    } else if (tab === 'px') {
      body = '<div class="card"><div class="tw"><table class="t"><thead><tr><th>Plan</th><th class="r">Maksimòm manm</th><th class="r">Enstalasyon</th><th class="r">Antretyen / mwa</th></tr></thead><tbody>' +
        v.plans.map((p, i) => '<tr><td><input class="in" data-p="' + i + '" data-f="name" value="' + esc(p.name) + '"></td><td class="r"><input class="in" type="number" style="width:110px" data-p="' + i + '" data-f="max" value="' + p.max + '"' + (i === v.plans.length - 1 ? ' disabled title="Dènye plan an: pa gen limit"' : '') + '></td><td class="r"><input class="in" type="number" style="width:130px" data-p="' + i + '" data-f="install" value="' + p.install + '"></td><td class="r"><input class="in" type="number" style="width:130px" data-p="' + i + '" data-f="monthly" value="' + p.monthly + '"></td></tr>').join('') +
        '</tbody></table></div><div class="card-b"><label class="row" style="font-weight:600"><input type="checkbox" id="fmf"' + (v.firstMonthFree ? ' checked' : '') + '> Premye mwa antretyen gratis pou chak nouvo MUSO</label><div class="row mt"><button class="btn pri" id="svp">Anrejistre pri yo</button></div><p class="muted">Nouvo pri yo aplike sou nouvo fakti yo sèlman. Fakti ki deja fèt yo pa chanje.</p></div></div>';
    } else if (tab === 'af') {
      body = '<div class="grid g2"><div class="card"><div class="card-h"><h3>Pwomosyon sou enstalasyon</h3></div><div class="card-b"><div class="fg">' + [
        { k: 'on', label: 'Aktif', type: 'check', val: v.promo.on, text: 'Aplike pwomosyon an otomatikman' }, { k: 'label', label: 'Non', val: v.promo.label },
        { k: 'pct', label: 'Rabè (%)', type: 'number', val: v.promo.pct }, { k: 'from', label: 'Depi', type: 'date', val: v.promo.from }, { k: 'to', label: 'Jiska', type: 'date', val: v.promo.to },
      ].map(fieldHtml).join('') + '</div><div class="row mt"><button class="btn pri" id="svpr">Anrejistre</button></div></div></div>' +
        '<div class="card"><div class="card-h"><h3>Règ afilyasyon</h3></div><div class="card-b"><div class="fg" id="afg">' + [
          { k: 'rate1', label: 'To nòmal (%)', type: 'number', val: v.aff.rate1 }, { k: 'rate2', label: 'To siperyè (%)', type: 'number', val: v.aff.rate2 },
          { k: 'from', label: 'To siperyè apati MUSO #', type: 'number', val: v.aff.from, help: 'Nan menm ane sivil la' }, { k: 'payDays', label: 'Peye nan (jou)', type: 'number', val: v.aff.payDays },
        ].map(fieldHtml).join('') + '</div><div class="row mt"><button class="btn pri" id="svaf">Anrejistre</button></div><p class="muted">Komisyon an kalkile sou enstalasyon an (apre rabè, san TCA), lè MUSO a fin peye. Pa gen komisyon sou antretyen ni refè kont.</p></div></div></div>';
    } else if (tab === 'net') {
      const c = DB.cloud;
      body = c && c.refresh ? '<div class="card"><div class="card-h"><h3>Anliy</h3><div class="sp"></div><span class="tag" id="cl-state"></span></div><div class="card-b"><div class="kv"><span>Pwojè Firebase</span><b>' + esc(c.projectId) + '</b></div><div class="kv"><span>Kont</span><b>' + esc(c.email) + '</b></div><div class="kv"><span>Dènye fwa</span><b>' + (c.last ? new Date(c.last).toLocaleString('fr-FR') : '—') + '</b></div>' +
        '<p>Done yo chifre anvan yo soti nan aparèy la. Google pa ka li yo. Sou yon lòt aparèy, enstale aplikasyon an, chwazi « Mwen gen done anliy » epi antre ak menm kont sa a.</p><div class="row"><button class="btn pri" id="cl-now">Voye / pran kounye a</button><button class="btn" id="cl-off">Dekonekte aparèy sa a</button></div></div></div>' : cloudSetup(c);
      body = majCard() + body + majPanel();
    } else {
      const fs = fingerState(); const L = [[1, '1 minit'], [2, '2 minit'], [5, '5 minit'], [15, '15 minit']]; const H = [[-1, 'Pa fè m sonje'], [6, '6è maten'], [7, '7è maten'], [8, '8è maten'], [9, '9è maten'], [18, '6è aswè']];
      body = '<div class="grid g2"><div class="card"><div class="card-h"><h3>Sovgad</h3></div><div class="card-b"><p style="margin:0 0 12px;line-height:1.6">Fichye sovgad la chifre: san modpas ou oswa kòd sekou a, pèsonn pa ka louvri l. <b>Fè youn chak semèn</b> epi mete l deyò aparèy sa a (Google Drive, kle USB).</p><p class="muted">' + backupHint() + (NB() ? '. Gen yon kopi otomatik tou chak jou nan dosye « ' + esc(NB().dataFolder()) + ' ».' : '') + '</p><div class="row"><button class="btn pri" id="bk">' + ic('dl') + 'Fè yon sovgad</button><label class="btn">Retabli yon sovgad<input type="file" id="rs" hidden></label></div></div></div>' +
        '<div class="card"><div class="card-h"><h3>Modpas ak anprent</h3></div><div class="card-b"><div class="row"><button class="btn" id="pw">' + ic('lock') + 'Chanje modpas la</button><button class="btn" id="rc">Nouvo kòd sekou</button></div>' + (fs.lecteur === 'non' ? '' : '<div class="row mt"><button class="btn" id="fg">' + ic('finger') + (fs.compte ? 'Retire anprent lan' : 'Antre ak anprent') + '</button></div>') +
        '<div class="fg mt">' + fieldHtml({ k: 'lockMin', label: 'Fèmen poukont li apre', type: 'select', opts: L, val: s.lockMin }) + (NB() ? fieldHtml({ k: 'alarmHour', label: 'Rapèl « Pou fè » sou aparèy la', type: 'select', opts: H, val: s.alarmHour }) : '') + '</div></div></div></div>' +
        '<div class="card mt"><div class="card-h"><h3 style="color:var(--red)">Rekòmanse a zewo</h3></div><div class="card-b"><p class="muted" style="margin-top:0">Efase tout done yo, egzanp apre yon tès. Fè yon sovgad anvan.' + (DB.cloud ? ' Kopi ki anliy lan ap efase tou.' : '') + '</p><button class="btn danger" id="wipe">Efase tout done yo</button></div></div>';
    }
    el.innerHTML = '<div class="tabs">' + T.map(([k, l]) => '<button data-t="' + k + '" class="' + (k === tab ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' + body;
    $$('[data-t]', el).forEach((b) => b.addEventListener('click', () => { PAGES.settings.tab = b.dataset.t; render(); }));
    const on = (id, fn) => { const b = $('#' + id, el); if (b) b.addEventListener('click', () => { try { tx(fn); toast('Anrejistre'); render(); } catch (e) { toast(e.message, true); } }); };
    on('sv', () => { const x = formVals(el); if (!x.company) throw new Error('Mete non konpayi a'); Object.assign(s, { company: x.company, slogan: x.slogan, phone: x.phone, email: x.email, address: x.address, nif: x.nif, currency: x.currency || 'HTG', fyStartMonth: Number(x.fyStartMonth) }); s.tca = { on: !!x.tcaOn, rate: Number(x.tcaRate) || 0 }; FILTER = null; });
    on('svp', () => { $$('[data-p]', el).forEach((i) => { const p = v.plans[Number(i.dataset.p)]; const f = i.dataset.f; p[f] = f === 'name' ? i.value : Number(i.value) || 0; }); v.plans[v.plans.length - 1].max = 0; v.firstMonthFree = $('#fmf', el).checked; for (let i = 1; i < v.plans.length - 1; i++) if (v.plans[i].max <= v.plans[i - 1].max) throw new Error('Maksimòm manm yo dwe monte de plan an plan'); });
    on('svpr', () => { const x = formVals($('.grid .card', el)); v.promo = { on: !!x.on, label: x.label || 'Pwomosyon', pct: Number(x.pct) || 0, from: x.from, to: x.to }; });
    on('svaf', () => { const x = formVals($('#afg', el)); v.aff = { rate1: Number(x.rate1) || 0, rate2: Number(x.rate2) || 0, from: Number(x.from) || 3, payDays: Number(x.payDays) || 7 }; });
    on('svc', () => { const x = formVals(el); const inc = askPlain(DB.settings.company).replace(/ /g, ''); if (inc && askPlain(x.email).replace(/ /g, '').includes(inc)) throw new Error('Imèl sa a di non ' + DB.settings.company + '. MUSO yo pa dwe wè l.'); if (x.lastApp && !/^\d+(\.\d+)+$/.test(x.lastApp)) throw new Error('Vèsyon an dwe sanble 4.3.9'); v.contact = { phone: x.phone, email: x.email, address: x.address }; v.lastApp = x.lastApp; });
    const act = (id, fn) => { const b = $('#' + id, el); if (b) b.addEventListener('click', fn); };
    act('bk', exportBackup); act('pw', changePassword); act('rc', newRecovery); act('fg', () => (fingerState().compte ? (fingerOff(), toast('Anprent lan retire'), render()) : fingerOn()));
    ['lockMin', 'alarmHour'].forEach((k) => { const i = $('[data-k=' + k + ']', el); if (i) i.addEventListener('change', () => { tx(() => { s[k] = Number(i.value); }); armIdle(); toast('Anrejistre'); }); });
    const rs = $('#rs', el); if (rs) rs.addEventListener('change', () => { if (rs.files[0]) importBackup(rs.files[0]); rs.value = ''; });
    act('wipe', () => openForm({ title: 'Efase tout done yo', note: 'Sa pa ka defèt. Tape <b>EFASE</b> pou konfime.', fields: [{ k: 'w', label: 'Konfimasyon', req: 1, full: 1 }], submit: (x) => { if (x.w !== 'EFASE') throw new Error('Tape EFASE an majiskil'); const c = DB.cloud; DB = newDb(); if (c) DB.cloud = c; FILTER = null; CHAT = []; }, done: () => go('dash'), msg: 'Tout done yo efase' }));
    act('cl-now', () => { cloudPaint(); majCheck(true).then(() => { if (DB && STATE.page === 'settings' && !$('.ov')) render(); }); cloudSync().then(() => { if (DB) { cloudPaint(); toast(cloudState(), !!DB.cloud.err); } }); });
    act('cl-off', () => confirmBox('Dekonekte aparèy sa a?', 'Done yo rete sou aparèy sa a ak anliy. Yo p ap mete tèt yo ajou ankò ant yo de a.', 'Dekonekte', () => { delete DB.cloud; CLOUD.token = ''; save(true); render(); }));
    if (tab === 'net') { cloudPaint(); bindCloudSetup(el); bindMaj(el); }
  },
};

/* ---- Konekte ak Firebase prive a ---- */
const ownFirebase = () => (PRIVATE_DEFAULTS || {}).firebase || null;
function cloudFields(c) {
  // Pwojè prive a deja nan aplikasyon an: rete imèl ak modpas sèlman
  const own = ownFirebase(); const mine = own && (!c || !c.projectId || c.projectId === own.projectId); if (mine) c = Object.assign({}, c, own);
  return '<div class="fg">' + (mine ? '<textarea data-k="cfg" hidden>apiKey: "' + esc(own.apiKey) + '", projectId: "' + esc(own.projectId) + '"</textarea>' : '') + (mine ? '' : fieldHtml({ k: 'cfg', label: 'Tèks firebaseConfig la', type: 'textarea', full: 1, ph: 'const firebaseConfig = { apiKey: "…", projectId: "…" }', val: c && c.projectId ? 'apiKey: "' + c.apiKey + '", projectId: "' + c.projectId + '"' : '' })) + fieldHtml({ k: 'em', label: 'Imèl kont Firebase la', type: 'email', val: (c || {}).email }) + fieldHtml({ k: 'cp', label: 'Modpas kont Firebase la', type: 'password' }) + '</div>';
}
function cloudSetup(c) {
  const step = (n, t) => '<li><span class="n">' + n + '</span><span class="tx">' + t + '</span></li>';
  if (ownFirebase()) return '<div class="card mb"><div class="card-h"><h3>Mete done yo anliy</h3></div><div class="card-b"><p style="margin-top:0;line-height:1.6">Pou w gen menm done yo sou telefòn ou ak sou òdinatè w. Mete imèl ak modpas ou te kreye nan pwojè Firebase <b>' + esc(ownFirebase().projectId) + '</b> a.</p>' + cloudFields(c) + '<div class="row mt"><button class="btn pri" id="cl-on">Konekte</button></div></div></div>';
  return '<div class="card mb"><div class="card-h"><h3>Mete done yo anliy</h3></div><div class="card-b"><p style="margin-top:0;line-height:1.6">Pou w gen menm done yo sou telefòn ou ak sou òdinatè w. Se yon <b>lòt</b> pwojè Firebase, pou ou sèl. Pa sèvi ak pwojè yon MUSO. Fè etap sa yo yon sèl fwa:</p><ol class="cl-steps">' +
    step(1, 'Louvri <button class="lnk" data-url="https://console.firebase.google.com/">console.firebase.google.com</button> ak Gmail prive w, epi « Create a project ». Pa bezwen Google Analytics.') + step(2, '« Build », « Authentication », « Get started », epi aktive « Email/Password ». Nan « Users », « Add user »: mete yon imèl ak yon bon modpas.') + step(3, 'Nan « Authentication », « Settings », « User actions »: retire « Enable create (sign-up) ».') +
    step(4, '« Build », « Firestore Database », « Create database », « Production mode ». Nan « Rules », efase tout bagay, kole règ sa yo, epi « Publish ». <button class="btn sm" id="cp-rules">Kopye règ yo</button>') + step(5, 'Nan paramèt pwojè a, « Your apps », peze &lt;/&gt;, bay yon non, epi kopye blòk firebaseConfig la. Kole l isit la.') + '</ol>' + cloudFields(c) + '<div class="row mt"><button class="btn pri" id="cl-on">Konekte</button></div></div></div>';
}
function bindCloudSetup(el) {
  $$('[data-url]', el).forEach((b) => b.addEventListener('click', () => openUrl(b.dataset.url)));
  const cp = $('#cp-rules', el); if (cp) cp.addEventListener('click', () => { copyText(CLOUD_RULES); toast('Règ yo kopye'); });
  const on = $('#cl-on', el); if (on) on.addEventListener('click', async () => {
    on.disabled = true; on.textContent = 'Ap konekte…';
    try { const x = formVals(el); const c = parseFirebase(x.cfg); c.email = x.em; await cloudLogin(c, x.cp); if (!DB) return; c.dirty = true; c.rev = 0; DB.cloud = c; save(true); await cloudSync(); if (DB) render(); } catch (e) { on.disabled = false; on.textContent = 'Konekte'; toast(e.message, true); }
  });
}
function copyText(t) {
  const old = () => { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).catch(old); else old();
}
