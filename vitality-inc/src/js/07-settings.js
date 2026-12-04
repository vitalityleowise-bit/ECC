/* Paramèt, sèvis, sekirite, sovgad */
'use strict';

const MONTH_OPTS = MONTHS.map((m, i) => [i + 1, m.charAt(0).toUpperCase() + m.slice(1)]);

PAGES.settings = {
  title: () => 'Paramèt ak sovgad', crumb: () => DB.settings.company,
  render(el) {
    const tab = PAGES.settings.tab || 'co'; const s = DB.settings; const v = s.vsm;
    const T = [['co', 'Konpayi'], ['px', 'Pri MUSO'], ['af', 'Pwomosyon ak afilyasyon'], ['sec', 'Sekirite ak sovgad']];
    let body = '';
    if (tab === 'co') {
      body = '<div class="card"><div class="card-b"><div class="fg">' + [
        { k: 'company', label: 'Non konpayi manman an', val: s.company, req: 1 }, { k: 'slogan', label: 'Eslogan', val: s.slogan },
        { k: 'phone', label: 'Telefòn / WhatsApp', val: s.phone }, { k: 'email', label: 'Imèl', val: s.email },
        { k: 'address', label: 'Adrès', val: s.address, full: 1 }, { k: 'nif', label: 'NIF', val: s.nif },
        { k: 'currency', label: 'Lajan', val: s.currency },
        { k: 'fyStartMonth', label: 'Ane fiskal la kòmanse nan mwa', type: 'select', opts: MONTH_OPTS, val: s.fyStartMonth, help: 'Ayiti: oktòb (1e oktòb → 30 septanm)' },
        { k: 'tcaOn', label: 'TCA', type: 'check', val: s.tca.on, text: 'Mete TCA sou fakti yo' }, { k: 'tcaRate', label: 'To TCA (%)', type: 'number', val: s.tca.rate },
      ].map(fieldHtml).join('') + '</div><div class="row mt"><button class="btn pri" id="sv">Anrejistre</button></div><p class="muted">Enfòmasyon sa yo parèt sou fakti, resi ak rapò yo.</p></div></div>';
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
    } else {
      body = '<div class="grid g2"><div class="card"><div class="card-h"><h3>Sovgad</h3></div><div class="card-b"><p style="margin:0 0 12px;line-height:1.6">Tout done yo rete sou aparèy sa a sèlman. <b>Fè yon sovgad chak semèn</b> epi mete l sou yon kle USB, Google Drive oswa voye l ba ou sou WhatsApp.</p><p class="muted">' + backupHint() + '</p><div class="row"><button class="btn pri" id="bk">' + ic('dl') + 'Telechaje sovgad la</button><label class="btn">Retabli yon sovgad<input type="file" id="rs" accept=".vitality,.json" hidden></label></div></div></div>' +
        '<div class="card"><div class="card-h"><h3>Kòd PIN</h3></div><div class="card-b"><p class="muted" style="margin-top:0">Aplikasyon an fèmen poukont li apre 15 minit san itilize.</p><button class="btn" id="pin">' + ic('lock') + 'Chanje kòd PIN nan</button></div></div></div>' +
        '<div class="card mt" style="border-color:#F0C9C6"><div class="card-h"><h3 style="color:var(--red)">Zòn danje</h3></div><div class="card-b"><p class="muted" style="margin-top:0">Efase tout done yo pou rekòmanse a zewo (egzanp apre yon tès). Fè yon sovgad anvan.</p><button class="btn danger" id="wipe">Efase tout done yo</button></div></div>';
    }
    el.innerHTML = '<div class="tabs">' + T.map(([k, l]) => '<button data-t="' + k + '" class="' + (k === tab ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' + body;
    $$('[data-t]', el).forEach((b) => b.addEventListener('click', () => { PAGES.settings.tab = b.dataset.t; render(); }));
    const on = (id, fn) => { const b = $('#' + id, el); if (b) b.addEventListener('click', () => { try { tx(fn); toast('Anrejistre'); render(); } catch (e) { toast(e.message, true); } }); };
    on('sv', () => { const x = formVals(el); if (!x.company) throw new Error('Mete non konpayi a'); Object.assign(s, { company: x.company, slogan: x.slogan, phone: x.phone, email: x.email, address: x.address, nif: x.nif, currency: x.currency || 'HTG', fyStartMonth: Number(x.fyStartMonth) }); s.tca = { on: !!x.tcaOn, rate: Number(x.tcaRate) || 0 }; FILTER = null; });
    on('svp', () => { $$('[data-p]', el).forEach((i) => { const p = v.plans[Number(i.dataset.p)]; const f = i.dataset.f; p[f] = f === 'name' ? i.value : Number(i.value) || 0; }); v.plans[v.plans.length - 1].max = 0; v.firstMonthFree = $('#fmf', el).checked; for (let i = 1; i < v.plans.length - 1; i++) if (v.plans[i].max <= v.plans[i - 1].max) throw new Error('Maksimòm manm yo dwe monte de plan an plan'); });
    on('svpr', () => { const x = formVals($('.grid .card', el)); v.promo = { on: !!x.on, label: x.label || 'Pwomosyon', pct: Number(x.pct) || 0, from: x.from, to: x.to }; });
    on('svaf', () => { const x = formVals($('#afg', el)); v.aff = { rate1: Number(x.rate1) || 0, rate2: Number(x.rate2) || 0, from: Number(x.from) || 3, payDays: Number(x.payDays) || 7 }; });
    const bk = $('#bk', el); if (bk) bk.addEventListener('click', () => { exportBackup(); render(); });
    const rs = $('#rs', el); if (rs) rs.addEventListener('change', () => { if (rs.files[0]) importBackup(rs.files[0]); });
    const pin = $('#pin', el); if (pin) pin.addEventListener('click', () => showLock(true));
    const wipe = $('#wipe', el); if (wipe) wipe.addEventListener('click', () => openForm({ title: 'Efase tout done yo', note: 'Sa pa ka defèt. Tape <b>EFASE</b> pou konfime.', fields: [{ k: 'w', label: 'Konfimasyon', req: 1, full: 1 }], submit: (x) => { if (x.w !== 'EFASE') throw new Error('Tape EFASE an majiskil'); const pinH = DB.pin; DB = newDb(); DB.pin = pinH; }, done: () => go('dash'), msg: 'Tout done yo efase' }));
  },
};

