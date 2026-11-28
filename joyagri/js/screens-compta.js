/* JOYAGRI — rapports, comptabilité (ouverture, journal, grand livre, balance, bilan, résultat,
 * immobilisations & amortissements, trésorerie, plan comptable), paramètres, utilisateurs, sauvegarde. */
(function (root) {
  'use strict';
  const J = root.J;
  const U = J.ui;
  const A = J.app;
  const { h, icon } = U;
  const accName = (code) => (J.db.accounts.find((a) => a.code === code) || { name: '?' }).name;

  /* ---------- Sélecteur de période ---------- */
  A.period = (onchange, initial) => {
    const today = J.today();
    let kind = initial || 'mois';
    const st = { from: today, to: today };
    const custom = h('div', { class: 'row' });
    const fFrom = h('input', { type: 'date', class: 'inp sm', style: { width: 'auto', marginTop: 0 } });
    const fTo = h('input', { type: 'date', class: 'inp sm', style: { width: 'auto', marginTop: 0 } });
    const compute = () => {
      if (kind === 'jour') { st.from = today; st.to = today; }
      if (kind === 'semaine') { st.from = J.startOfWeek(today); st.to = today; }
      if (kind === 'mois') { st.from = today.slice(0, 8) + '01'; st.to = today; }
      if (kind === 'annee') { st.from = today.slice(0, 5) + '01-01'; st.to = today; }
      if (kind === 'tout') { st.from = null; st.to = null; }
      if (kind === 'perso') { st.from = fFrom.value || null; st.to = fTo.value || null; }
      custom.style.display = kind === 'perso' ? '' : 'none';
      onchange(st);
    };
    fFrom.value = today.slice(0, 8) + '01'; fTo.value = today;
    fFrom.onchange = compute; fTo.onchange = compute;
    custom.append(h('span', { class: 'small muted' }, 'du'), fFrom, h('span', { class: 'small muted' }, 'au'), fTo);
    const seg = U.seg([['jour', 'Jour'], ['semaine', 'Semaine'], ['mois', 'Mois'], ['annee', 'Année'], ['tout', 'Tout'], ['perso', 'Dates…']], kind, (v) => { kind = v; compute(); });
    const el = h('div', { class: 'row', style: { marginBottom: '12px' } }, seg, custom);
    el.start = compute;
    el.label = () => (st.from ? `du ${J.fmtDate(st.from)} au ${J.fmtDate(st.to)}` : 'depuis le début');
    return el;
  };

  /* ================= RAPPORTS ================= */
  A.screens.rapports = () => {
    const box = h('div');
    const filt = { pointId: '', sellerId: '' };
    let last = null;
    const fbar = h('div', { class: 'row', style: { marginBottom: '12px' } },
      J.db.points.length > 1 ? h('select', { class: 'inp sm', style: { width: 'auto', marginTop: 0 }, onchange: (e) => { filt.pointId = e.target.value; if (last) render(last); } }, [h('option', { value: '' }, 'Tous les points')].concat(J.db.points.map((x) => h('option', { value: x.id }, x.name)))) : null,
      h('select', { class: 'inp sm', style: { width: 'auto', marginTop: 0 }, onchange: (e) => { filt.sellerId = e.target.value; if (last) render(last); } }, [h('option', { value: '' }, 'Tous les vendeurs')].concat(J.db.users.map((u) => h('option', { value: u.id }, u.name)))));
    const render = (st) => {
      last = st;
      box.innerHTML = '';
      const o = { pointId: filt.pointId || null, sellerId: filt.sellerId || null };
      const r = J.salesReport(st.from, st.to, o);
      const rec = J.receivables().reduce((a, x) => a + x.amount, 0);
      box.append(
        h('div', { class: 'grid g4' }, U.kpi('Chiffre d’affaires', J.fmt(r.total), `${r.count} fiche(s) ${per.label()}`), U.kpi('Marge brute', J.fmt(r.margin), r.total ? `${Math.round((r.margin / r.total) * 100)} % du CA` : '', 'gold'),
          U.kpi('Encaissé', J.fmt(r.collected), 'ventes + crédits', 'blue'), U.kpi('Réductions accordées', J.fmt(r.disc), `créances totales ${J.fmt(rec)}`, 'red')),
        h('div', { class: 'grid g2 stack', style: { marginTop: '12px' } },
          h('div', { class: 'card' }, h('h2', null, 'Par activité'), A.donut([{ l: 'Services agricoles', v: r.act.S, c: A.COLORS.S }, { l: 'Crème glacée — gros', v: r.act.G, c: A.COLORS.G }, { l: 'Crème glacée — détail', v: r.act.D, c: A.COLORS.D }]),
            U.table(['Activité', { t: 'Ventes', n: 1 }], [['Services agricoles', r.act.S], ['Crème glacée — gros', r.act.G], ['Crème glacée — détail', r.act.D]].map(([l, v]) => h('tr', null, U.td(l), U.td(J.fmt(v), 1))))),
          h('div', { class: 'card' }, h('h2', null, 'Ventes par jour'), (() => {
            const days = Object.keys(r.byDay).sort();
            if (!days.length) return h('p', { class: 'muted' }, 'Aucune vente sur la période.');
            const from = st.from || days[0]; const to = st.to || days[days.length - 1];
            const n = Math.min(31, J.daysBetween(from, to) + 1);
            return A.bars(r.byDay, J.addDays(to, -(n - 1)), n);
          })())),
        h('div', { class: 'card', style: { marginTop: '12px' } }, h('h2', null, 'Par produit / service — meilleurs en premier', h('button', { class: 'btn sm light', onclick: () => U.download('ventes-par-produit.csv', U.csv([['Produit / service', 'Type', 'Quantité', 'Unité', 'Ventes HTG', 'Coût HTG', 'Marge HTG']].concat(r.items.map((i) => [i.name, i.kind === 'service' ? 'Service' : 'Crème glacée', J.fmtQty(i.qty), i.unit, J.fromC(i.amount), J.fromC(i.cost), J.fromC(i.margin)]))), 'text/csv') }, icon('download'), 'CSV')),
          r.items.length ? U.table(['#', 'Produit / service', { t: 'Quantité', n: 1 }, { t: 'Ventes', n: 1 }, { t: 'Coût', n: 1 }, { t: 'Marge', n: 1 }, { t: 'Marge %', n: 1 }],
            r.items.map((i, k) => h('tr', null, U.td(k < 3 ? h('span', { class: 'tag gold' }, icon('star'), k + 1) : k + 1), U.td([h('b', null, i.name), ' ', i.kind === 'service' ? h('span', { class: 'tag gold' }, 'Service') : null]), U.td(`${J.fmtQty(i.qty)} ${i.unit || ''}`, 1),
              U.td(J.fmt(i.amount, ''), 1), U.td(J.fmt(i.cost, ''), 1), U.td(h('b', { class: i.margin < 0 ? 'red' : 'green' }, J.fmt(i.margin, '')), 1), U.td(i.amount ? Math.round((i.margin / i.amount) * 100) + ' %' : '—', 1))))
            : h('p', { class: 'muted' }, 'Aucune vente.')),
        h('div', { class: 'grid g2 stack', style: { marginTop: '12px' } },
          h('div', { class: 'card' }, h('h2', null, 'Par client'), r.byClient.length ? A.hbars(r.byClient.slice(0, 10)) : h('p', { class: 'muted' }, '—')),
          h('div', { class: 'card' }, h('h2', null, 'Par vendeur'), r.bySeller.length ? A.hbars(r.bySeller, 'blue') : h('p', { class: 'muted' }, '—'))),
        J.db.points.length > 1 ? h('div', { class: 'card', style: { marginTop: '12px' } }, h('h2', null, 'Par point de service'),
          A.hbars(J.db.points.map((x) => ({ name: x.name, amount: J.salesReport(st.from, st.to, { pointId: x.id, sellerId: o.sellerId }).total })).sort((a2, b2) => b2.amount - a2.amount))) : null,
        r.bonus ? h('p', { class: 'small muted' }, `Bonus offerts aux clients sur la période : coût ${J.fmt(r.bonus)}.`) : null);
    };
    const per = A.period(render);
    setTimeout(per.start, 0);
    return h('div', null, A.title('Rapports'), per, fbar, box);
  };

  /* ================= SYSTÈME COMPTABLE ================= */
  const TABS = [
    ['apercu', 'Vue d’ensemble', 'home'], ['actifs', 'Actifs', 'box'], ['passifs', 'Passifs', 'truck'], ['capitaux', 'Capitaux propres', 'bank'],
    ['bilan', 'Bilan', 'book'], ['balance', 'Balance de vérification', 'check'], ['resultat', 'État des résultats', 'chart'],
    ['revdep', 'Revenus & dépenses', 'wallet'], ['immo', 'Amortissements', 'refresh'],
  ];
  const TOOLS = [['ouverture', "Bilan d'ouverture"], ['journal', 'Journal'], ['grandlivre', 'Grand livre'], ['tresorerie', 'Trésorerie'], ['plan', 'Plan comptable']];
  A.screens.compta = () => {
    let tab = A.param('tab') || (J.db.opening.done ? 'apercu' : 'ouverture');
    const box = h('div');
    const tabsEl = h('div', { class: 'ctabs', role: 'tablist' });
    const toolsEl = h('div', { class: 'ctools' });
    const draw = () => {
      tabsEl.innerHTML = ''; toolsEl.innerHTML = '';
      TABS.forEach(([v, t, ic]) => tabsEl.appendChild(h('button', { class: v === tab ? 'on' : '', role: 'tab', 'aria-selected': v === tab ? 'true' : 'false', onclick: () => { tab = v; draw(); } }, icon(ic), t)));
      toolsEl.appendChild(h('span', { class: 'small muted' }, 'Outils :'));
      TOOLS.forEach(([v, t]) => toolsEl.appendChild(h('button', { class: 'linkbtn' + (v === tab ? ' on' : ''), onclick: () => { tab = v; draw(); } }, t)));
      box.innerHTML = '';
      box.appendChild((C[tab] || C.apercu)(draw, (v) => { tab = v; draw(); }));
    };
    draw();
    const tb = J.trialBalance(J.db.entries, J.db.accounts);
    return h('div', null, A.title('Comptabilité', tb.balanced ? h('span', { class: 'tag' }, icon('check'), 'Débit = Crédit') : h('span', { class: 'tag red' }, 'Balance déséquilibrée !')),
      tabsEl, toolsEl, box);
  };
  const C = {};

  /* ---------- Outils d'état financier ---------- */
  const fiscalStart = () => J.today().slice(0, 4) + '-01-01';
  /** Situation à une date : soldes par compte, résultat de l'exercice, classement Actifs / Passifs / Capitaux propres. */
  const situation = (to) => {
    const tb = J.trialBalance(J.db.entries, J.db.accounts, null, to);
    const is = J.incomeStatement(J.db.entries, J.db.accounts, null, to);
    const sol = (code) => (tb.rows.find((r) => r.code === code) || { solde: 0 }).solde;
    const name = (code) => accName(code);
    const used = new Set();
    const take = (code) => { used.add(code); return sol(code); };
    const immo = J.ASSET_CATEGORIES.map((c) => ({ l: c.label, code: c.acc, brut: take(c.acc), am: -take(c.dep) })).filter((x) => x.brut || x.am);
    const stock = [{ l: name('37'), code: '37', v: take('37') }].filter((x) => x.v);
    const rec = take('411');
    const creances = rec > 0 ? [{ l: 'Clients — créances', code: '411', v: rec }] : [];
    const treso = ['531', '512', '5141', '5142'].map((c) => ({ l: name(c), code: c, v: take(c) })).filter((x) => x.v);
    const dettesLT = [{ l: name('164'), code: '164', v: -take('164') }].filter((x) => x.v);
    const dettesCT = [{ l: 'Fournisseurs', code: '401', v: -take('401') }, { l: 'Personnel — salaires à payer', code: '421', v: -take('421') }].filter((x) => x.v);
    if (rec < 0) dettesCT.push({ l: 'Avances reçues des clients', code: '411', v: -rec });
    const cap = [{ l: 'Capital — apport du propriétaire', code: '101', v: -take('101') }, { l: "Compte de l'exploitant (apports / retraits)", code: '108', v: -take('108') }].filter((x) => x.v);
    // tout autre compte de bilan non prévu
    tb.rows.filter((r) => !used.has(r.code) && r.solde && (r.type === 'A' || r.type === 'P' || r.type === 'K')).forEach((r) => {
      if (r.type === 'A') creances.push({ l: r.name, code: r.code, v: r.solde });
      else if (r.type === 'P') dettesCT.push({ l: r.name, code: r.code, v: -r.solde });
      else cap.push({ l: r.name, code: r.code, v: -r.solde });
    });
    const sum = (arr, k) => arr.reduce((a, x) => a + (k ? x[k] : x.v), 0);
    const immoNet = immo.reduce((a, x) => a + x.brut - x.am, 0);
    const actifCirc = sum(stock) + sum(creances);
    const totalActifs = immoNet + actifCirc + sum(treso);
    const totalPassifs = sum(dettesLT) + sum(dettesCT);
    const totalCap = sum(cap) + is.result;
    return { tb, is, immo, immoNet, stock, creances, actifCirc, treso, totalTreso: sum(treso), dettesLT, dettesCT, totalPassifs, cap, totalCap, totalActifs, result: is.result, ok: totalActifs === totalPassifs + totalCap };
  };
  /** Présentation « état financier » : en-tête entreprise, sections, sous-totaux, totaux soulignés, impression A4. */
  const stmt = (title, period, rows, extra) => {
    const s = J.db.settings;
    const body = h('table', { class: 'stmt-t' }, h('tbody', null, rows.filter(Boolean).map((r) => {
      if (r.t === 'h') return h('tr', { class: 'sh' }, h('td', { colspan: 2 }, r.l));
      if (r.t === 'sub') return h('tr', { class: 'sub' }, h('td', null, r.l), h('td', { class: 'n' }, J.fmt(r.v, '')));
      if (r.t === 'tot') return h('tr', { class: 'tot' + (r.neg ? ' neg' : '') }, h('td', null, r.l), h('td', { class: 'n' }, J.fmt(r.v)));
      if (r.t === 'sp') return h('tr', { class: 'sp' }, h('td', { colspan: 2 }));
      return h('tr', { class: 'ln' }, h('td', null, r.code ? h('span', { class: 'code' }, r.code) : null, r.l, r.note ? h('small', null, r.note) : null), h('td', { class: 'n' + (r.v < 0 ? ' red' : '') }, J.fmt(r.v, '')));
    })));
    const doc = h('div', { class: 'stmt' },
      h('div', { class: 'stmt-h' }, h('img', { src: A.logo(), alt: '' }), h('div', null, h('div', { class: 'co' }, s.name), h('div', { class: 'small muted' }, [s.address, s.nif && 'NIF ' + s.nif].filter(Boolean).join(' · '))),
        h('div', { class: 'ttl' }, h('b', null, title), h('div', { class: 'small muted' }, period), h('div', { class: 'small muted' }, 'Montants en gourdes (HTG)'))),
      body, extra || null);
    const printBtn = h('button', { class: 'btn sm light', onclick: () => J.print.printHTML(`<div class="stmt print">${doc.innerHTML}</div>`, 'A4') }, icon('print'), 'Imprimer');
    return h('div', { class: 'card stmt-card' }, h('div', { class: 'row end', style: { marginBottom: '8px' } }, printBtn), doc);
  };
  const lines = (arr) => arr.map((x) => ({ l: x.l, code: x.code, v: x.v }));
  const dateBar = (onchange, label) => {
    const inp = h('input', { type: 'date', class: 'inp sm', value: J.today(), style: { width: 'auto', marginTop: 0 }, onchange: (e) => onchange(e.target.value || J.today()) });
    return h('div', { class: 'row', style: { marginBottom: '12px' } }, h('span', { class: 'small muted' }, label || 'Situation au'), inp);
  };

  /* ----- Vue d'ensemble ----- */
  C.apercu = (redraw, goTab) => {
    const st = situation(J.today());
    const y0 = fiscalStart();
    const isY = J.incomeStatement(J.db.entries, J.db.accounts, y0, J.today());
    const m0 = J.today().slice(0, 8) + '01';
    const isM = J.incomeStatement(J.db.entries, J.db.accounts, m0, J.today());
    const max = Math.max(1, st.totalActifs, st.totalPassifs + Math.max(0, st.totalCap));
    const bar = (l, v, c) => h('div', { class: 'eqbar' }, h('div', { class: 'small muted' }, l), h('div', { class: 'eqtrack' }, h('i', { class: c, style: { width: `${Math.max(1, Math.abs(v) / max * 100)}%` } })), h('b', { class: 'num' }, J.fmt(v)));
    const todo = [];
    if (!J.db.opening.done) todo.push(h('button', { class: 'alert', onclick: () => goTab('ouverture') }, icon('alert'), "Le bilan d'ouverture n'est pas encore saisi."));
    const lastFull = J.monthKey(new Date(Date.UTC(+J.today().slice(0, 4), +J.today().slice(5, 7) - 2, 15)).toISOString());
    if (J.db.assets.length && (!J.db.depPostedUntil || J.db.depPostedUntil < lastFull)) todo.push(h('button', { class: 'alert', onclick: () => goTab('immo') }, icon('clock'), 'Des amortissements mensuels restent à passer.'));
    const card = (l, v, sub, cls, t) => h('button', { class: 'kpi kbtn ' + (cls || ''), onclick: () => goTab(t) }, h('div', { class: 'l' }, l), h('div', { class: 'v' }, J.fmt(v)), h('div', { class: 's' }, sub));
    return h('div', null,
      h('div', { class: 'grid g4' }, card('Total des actifs', st.totalActifs, 'ce que l’entreprise possède', '', 'actifs'), card('Total des passifs', st.totalPassifs, 'ce que l’entreprise doit', 'red', 'passifs'),
        card('Capitaux propres', st.totalCap, 'part du propriétaire', 'gold', 'capitaux'), card('Résultat de l’exercice', isY.result, isY.result >= 0 ? `bénéfice depuis le ${J.fmtDate(y0)}` : `perte depuis le ${J.fmtDate(y0)}`, 'blue', 'resultat')),
      todo.length ? h('div', { class: 'list', style: { marginTop: '12px' } }, todo) : null,
      h('div', { class: 'grid g2 stack', style: { marginTop: '12px' } },
        h('div', { class: 'card' }, h('h2', null, 'Équation du bilan', st.ok ? h('span', { class: 'tag' }, icon('check'), 'Équilibrée') : h('span', { class: 'tag red' }, 'Écart')),
          bar('Actifs', st.totalActifs, 'c1'), bar('Passifs', st.totalPassifs, 'c3'), bar('Capitaux propres', st.totalCap, 'c2'),
          h('p', { class: 'small muted', style: { marginBottom: 0 } }, 'Actifs = Passifs + Capitaux propres')),
        h('div', { class: 'card' }, h('h2', null, 'Ce mois-ci'),
          h('div', { class: 'grid g3' }, U.kpi('Revenus', J.fmt(isM.revenue), 'calculés automatiquement'), U.kpi('Charges', J.fmt(isM.expenses), 'dépenses + coûts', 'red'), U.kpi('Résultat', J.fmt(isM.result), null, isM.result >= 0 ? 'gold' : 'red')),
          h('div', { class: 'row', style: { marginTop: '12px' } }, h('button', { class: 'btn soft', onclick: () => A.expenseForm(redraw) }, icon('plus'), 'Nouvelle dépense'), h('button', { class: 'btn light', onclick: () => goTab('revdep') }, 'Voir revenus & dépenses')))),
      h('div', { class: 'grid g3', style: { marginTop: '12px' } },
        h('div', { class: 'card' }, h('h2', null, 'Trésorerie'), st.treso.length ? st.treso.map((x) => h('div', { class: 'kv' }, h('span', null, x.l), h('b', null, J.fmt(x.v)))) : h('p', { class: 'muted' }, '—'), h('div', { class: 'kv tot' }, h('span', null, 'Total'), h('b', null, J.fmt(st.totalTreso)))),
        h('div', { class: 'card' }, h('h2', null, 'Clients et fournisseurs'), h('div', { class: 'kv' }, h('span', null, 'Clients nous doivent'), h('b', null, J.fmt(Math.max(0, st.tb.rows.filter((r) => r.code === '411').reduce((a, r) => a + r.solde, 0))))),
          h('div', { class: 'kv' }, h('span', null, 'Nous devons aux fournisseurs'), h('b', null, J.fmt(-st.tb.rows.filter((r) => r.code === '401').reduce((a, r) => a + r.solde, 0))))),
        h('div', { class: 'card' }, h('h2', null, 'Immobilisations'), h('div', { class: 'kv' }, h('span', null, 'Valeur d’achat'), h('b', null, J.fmt(st.immo.reduce((a, x) => a + x.brut, 0)))),
          h('div', { class: 'kv' }, h('span', null, 'Amortissements cumulés'), h('b', null, J.fmt(st.immo.reduce((a, x) => a + x.am, 0)))), h('div', { class: 'kv tot' }, h('span', null, 'Valeur nette'), h('b', null, J.fmt(st.immoNet))))));
  };

  /* ----- Actifs ----- */
  C.actifs = () => {
    const box = h('div');
    const draw = (to) => {
      const st = situation(to);
      box.innerHTML = '';
      box.appendChild(stmt('ACTIFS', `au ${J.fmtDate(to)}`, [
        { t: 'h', l: 'Actifs immobilisés' },
        ...st.immo.map((x) => ({ l: x.l, code: x.code, v: x.brut - x.am, note: ` brut ${J.fmt(x.brut, '')} − amort. ${J.fmt(x.am, '')}` })),
        { t: 'sub', l: 'Total actifs immobilisés (nets)', v: st.immoNet },
        { t: 'h', l: 'Actifs circulants' }, ...lines(st.stock), ...lines(st.creances),
        { t: 'sub', l: 'Total actifs circulants', v: st.actifCirc },
        { t: 'h', l: 'Trésorerie' }, ...lines(st.treso), { t: 'sub', l: 'Total trésorerie', v: st.totalTreso },
        { t: 'tot', l: 'TOTAL DES ACTIFS', v: st.totalActifs },
      ]));
    };
    draw(J.today());
    return h('div', null, dateBar(draw), box);
  };
  /* ----- Passifs ----- */
  C.passifs = () => {
    const box = h('div');
    const draw = (to) => {
      const st = situation(to);
      box.innerHTML = '';
      box.appendChild(stmt('PASSIFS', `au ${J.fmtDate(to)}`, [
        { t: 'h', l: 'Dettes à long terme' }, ...lines(st.dettesLT), { t: 'sub', l: 'Total dettes à long terme', v: st.dettesLT.reduce((a, x) => a + x.v, 0) },
        { t: 'h', l: 'Dettes à court terme' }, ...lines(st.dettesCT), { t: 'sub', l: 'Total dettes à court terme', v: st.dettesCT.reduce((a, x) => a + x.v, 0) },
        { t: 'tot', l: 'TOTAL DES PASSIFS', v: st.totalPassifs },
      ]));
    };
    draw(J.today());
    return h('div', null, dateBar(draw), box);
  };
  /* ----- Capitaux propres ----- */
  C.capitaux = (redraw, goTab) => {
    const box = h('div');
    const draw = (to) => {
      const st = situation(to);
      box.innerHTML = '';
      box.appendChild(stmt('CAPITAUX PROPRES', `au ${J.fmtDate(to)}`, [
        { t: 'h', l: 'Apports et retraits' }, ...lines(st.cap),
        { t: 'h', l: 'Résultat' }, { l: st.result >= 0 ? 'Bénéfice accumulé' : 'Perte accumulée', code: '12', v: st.result },
        { t: 'tot', l: 'TOTAL DES CAPITAUX PROPRES', v: st.totalCap },
      ], h('div', { class: 'row', style: { marginTop: '14px' } }, h('button', { class: 'btn sm light', onclick: () => goTab('tresorerie') }, icon('plus'), 'Apport ou retrait du propriétaire'))));
    };
    draw(J.today());
    return h('div', null, dateBar(draw), box);
  };

  /* ----- Bilan d'ouverture ----- */
  C.ouverture = (redraw) => {
    const o = J.db.opening;
    if (o.done) {
      const e = J.db.entries.find((x) => x.id === o.entryId);
      return h('div', null, h('div', { class: 'alert green' }, icon('check'), h('span', null, `Bilan d'ouverture validé le ${J.fmtDate(o.validatedAt)} par ${o.by}, date de départ du système : `, h('b', null, J.fmtDate(o.date)), '. Capital (apport du propriétaire) : ', h('b', null, J.fmt(o.capital)))),
        h('div', { class: 'card', style: { marginTop: '12px' } }, h('h2', null, 'Écriture à-nouveaux'), entryTable(e)));
    }
    const st = A.openingDraft || (A.openingDraft = { date: J.today().slice(0, 8) + '01', assets: [], stock: {}, cash: 0, bank: 0, moncash: 0, natcash: 0, clientDebts: [], supplierDebts: [], loans: 0 });
    const wrap = h('div');
    const summary = h('div');
    const calc = () => {
      const assets = st.assets.reduce((a, x) => a + x.cost - (x.accumulated || 0), 0);
      const stock = Object.keys(st.stock).reduce((a, k) => a + Math.round((st.stock[k].qty || 0) * (st.stock[k].unitCost || 0)), 0);
      const treso = st.cash + st.bank + st.moncash + st.natcash;
      const rec = st.clientDebts.reduce((a, d) => a + d.amount, 0);
      const pay = st.supplierDebts.reduce((a, d) => a + d.amount, 0);
      const cap = assets + stock + treso + rec - pay - st.loans;
      summary.innerHTML = '';
      summary.appendChild(h('div', { class: 'card', style: { position: 'sticky', bottom: 'calc(var(--nav-h) + 6px)', zIndex: 4, marginTop: '12px', borderColor: 'var(--a)' } },
        h('div', { class: 'grid g4' }, U.kpi('Immobilisations nettes', J.fmt(assets)), U.kpi('Stock + trésorerie', J.fmt(stock + treso), null, 'blue'), U.kpi('Créances − dettes', J.fmt(rec - pay - st.loans), null, 'red'), U.kpi('Capital (calculé)', J.fmt(cap), 'actif − dettes', 'gold')),
        h('div', { class: 'row end', style: { marginTop: '10px' } }, h('button', { class: 'btn xl gold', onclick: U.safe(validate) }, icon('check'), "Valider le bilan d'ouverture"))));
    };
    const money = (label, key) => U.field(label, 'money', st[key], { oninput: (e) => { st[key] = J.toC(e.target.value); calc(); } });
    const drawAll = () => {
      wrap.innerHTML = '';
      const d = U.field('Date de départ du système', 'date', st.date, { onchange: (e) => { st.date = e.target.value; drawAll(); } });
      wrap.appendChild(h('div', { class: 'card' }, h('h2', null, '1. Date de départ'), h('p', { class: 'muted small' }, 'Tout ce qui est saisi ici est la situation de l’entreprise à cette date. Les ventes commencent après.'), d));
      // Immobilisations
      const at = h('div', { class: 'list' });
      st.assets.forEach((a, i) => {
        const cat = J.ASSET_CATEGORIES.find((c) => c.acc === a.acc);
        const auto = J.accumulatedBefore({ cost: a.cost, residual: a.residual, lifeMonths: a.lifeMonths, depStart: (a.serviceDate || a.date || st.date).slice(0, 7) }, st.date.slice(0, 7));
        at.appendChild(h('div', { class: 'item', onclick: () => assetDialog(a, (x) => { Object.assign(a, x); drawAll(); }, st.date) }, h('span', { class: 'avatar' }, icon(a.acc === '2181' ? 'sun' : a.acc === '2185' || a.acc === '2186' ? 'snow' : a.acc === '2154' ? 'tractor' : 'box')),
          h('div', { class: 'main' }, h('b', null, `${a.name}${a.qty > 1 ? ' × ' + a.qty : ''}`), h('small', null, `${cat.label} · acheté le ${J.fmtDate(a.date)} · ${a.lifeMonths / 12} an(s) · amort. déjà fait ${J.fmt(a.accumulated != null ? a.accumulated : auto)}`)),
          h('div', { class: 'side-v' }, J.fmt(a.cost), h('div', { class: 'small muted' }, 'VNC ' + J.fmt(a.cost - (a.accumulated != null ? a.accumulated : auto)))),
          h('button', { class: 'iconbtn', onclick: (e) => { e.stopPropagation(); st.assets.splice(i, 1); drawAll(); } }, icon('trash'))));
        if (a.accumulated == null) a.accumulated = auto;
      });
      wrap.appendChild(h('div', { class: 'card' }, h('h2', null, '2. Ce que l’entreprise possède déjà (immobilisations)', h('button', { class: 'btn sm gold', onclick: () => assetDialog(null, (x) => { st.assets.push(x); drawAll(); }, st.date) }, icon('plus'), 'Ajouter un bien')),
        h('p', { class: 'muted small' }, 'Installation solaire (panneaux, batteries, onduleur), congélateurs, glacières, balance, téléphone, imprimante, mobilier, transport… Les amortissements déjà faits avant la date de départ sont calculés automatiquement (linéaire), vous pouvez les corriger.'),
        st.assets.length ? at : h('p', { class: 'muted' }, 'Aucun bien saisi.')));
      // Stock
      const prods = J.db.products.filter((p) => p.active !== false);
      wrap.appendChild(h('div', { class: 'card' }, h('h2', null, '3. Stock de départ (crème glacée)'),
        prods.length ? U.table(['Produit', { t: 'Quantité', n: 1 }, { t: 'Coût unitaire', n: 1 }, { t: 'Valeur', n: 1 }], prods.map((p) => {
          const s = st.stock[p.id] || (st.stock[p.id] = { qty: 0, unitCost: p.buyPrice || 0 });
          const val = h('span');
          const upd = () => { val.textContent = J.fmt(Math.round(s.qty * s.unitCost), ''); calc(); };
          upd();
          return h('tr', null, U.td(J.productLabel(p)), h('td', { class: 'n' }, h('input', { class: 'inp sm', inputmode: 'decimal', value: s.qty || '', style: { width: '90px', marginLeft: 'auto' }, oninput: (e) => { s.qty = J.parseNum(e.target.value); upd(); } })),
            h('td', { class: 'n' }, h('input', { class: 'inp sm', inputmode: 'decimal', value: J.fmt(s.unitCost, '').replace(/ /g, ' '), style: { width: '110px', marginLeft: 'auto' }, oninput: (e) => { s.unitCost = J.toC(e.target.value); upd(); } })), U.td(val, 1));
        })) : h('div', { class: 'alert' }, icon('alert'), h('span', null, 'Ajoutez d’abord les produits au ', h('a', { href: '#/catalogue' }, 'catalogue'), ' pour saisir le stock de départ.'))));
      // Trésorerie
      wrap.appendChild(h('div', { class: 'card' }, h('h2', null, '4. Argent disponible'), h('div', { class: 'grid g4' }, money('En caisse (cash)', 'cash'), money('En banque', 'bank'), money('Sur MonCash', 'moncash'), money('Sur NatCash', 'natcash'))));
      // Créances et dettes
      const debts = (title, list, kind) => {
        const lst = h('div', { class: 'list' });
        list.forEach((d, i) => {
          const who = kind === 'client' ? J.byId('clients', d.clientId) : J.byId('suppliers', d.supplierId);
          lst.appendChild(h('div', { class: 'item' }, h('div', { class: 'main' }, h('b', null, who ? who.name : '?')), h('b', null, J.fmt(d.amount)), h('button', { class: 'iconbtn', onclick: () => { list.splice(i, 1); drawAll(); } }, icon('trash'))));
        });
        const add = () => {
          const pick = (p) => {
            const f = U.field('Montant', 'money', '');
            U.modal(`${kind === 'client' ? 'Ce que doit' : 'Ce que l’entreprise doit à'} ${p.name}`, f, [{ label: 'Ajouter', icon: 'check', click: () => { list.push(kind === 'client' ? { clientId: p.id, amount: f.get() } : { supplierId: p.id, amount: f.get() }); drawAll(); } }]);
          };
          if (kind === 'client') A.pickClient((c) => { if (c) pick(c); else U.toast('Choisissez un client enregistré.', 'err'); });
          else {
            const sel = U.field('Fournisseur', 'select', '', { options: J.db.suppliers.map((s) => [s.id, s.name]) });
            U.modal('Dette fournisseur', h('div', null, sel, h('button', { class: 'btn sm light', onclick: () => A.supplierForm(null, () => { drawAll(); }) }, icon('plus'), 'Nouveau fournisseur')),
              [{ label: 'Continuer', click: () => { const s = J.byId('suppliers', sel.get()); if (!s) throw new Error('Choisissez un fournisseur.'); pick(s); } }]);
          }
        };
        return h('div', { class: 'card' }, h('h2', null, title, h('button', { class: 'btn sm light', onclick: add }, icon('plus'), 'Ajouter')), list.length ? lst : h('p', { class: 'muted small' }, 'Aucun.'));
      };
      wrap.appendChild(h('div', { class: 'grid g2 stack' }, debts('5. Argent que des clients doivent déjà', st.clientDebts, 'client'), debts('6. Dettes envers les fournisseurs', st.supplierDebts, 'fournisseur')));
      wrap.appendChild(h('div', { class: 'card' }, h('h2', null, '7. Prêts et emprunts'), money('Total des emprunts à rembourser', 'loans'),
        h('p', { class: 'muted small' }, 'Le capital (apport du propriétaire) est calculé automatiquement : ce que l’entreprise possède − ce qu’elle doit. Ainsi le bilan est toujours équilibré.')));
      calc();
    };
    const validate = async () => {
      const stock = Object.keys(st.stock).filter((k) => st.stock[k].qty > 0).map((k) => ({ productId: k, qty: st.stock[k].qty, unitCost: st.stock[k].unitCost }));
      if (!(await U.confirm("Valider le bilan d'ouverture ?", 'Une fois validé, il ne pourra plus être modifié (les corrections se feront par écritures). Vérifiez bien les montants.', 'Valider'))) return;
      const e = J.saveOpening({ date: st.date, assets: st.assets, stock, cash: st.cash, bank: st.bank, moncash: st.moncash, natcash: st.natcash, clientDebts: st.clientDebts, supplierDebts: st.supplierDebts, loans: st.loans }, A.user);
      A.openingDraft = null;
      U.toast(`Bilan d'ouverture validé. Capital : ${J.fmt(e.capital)}.`, 'ok');
      redraw();
    };
    drawAll();
    return h('div', null, wrap, summary);
  };

  /** Fiche d'un bien (ouverture ou achat) avec aperçu du tableau d'amortissement. */
  const assetDialog = (a, cb, openingDate, purchase) => {
    a = Object.assign({ acc: '2181', qty: 1, residual: 0, date: openingDate || J.today() }, a || {});
    const cat0 = J.ASSET_CATEGORIES.find((c) => c.acc === a.acc);
    if (!a.lifeMonths) a.lifeMonths = cat0.life;
    let mode = 'cash';
    let payStatus = 'full';
    const f = {
      name: U.field('Désignation', 'text', a.name, { placeholder: 'ex. 6 panneaux 400 W + 4 batteries + onduleur' }),
      cat: U.field('Catégorie', 'select', a.acc, { options: J.ASSET_CATEGORIES.map((c) => [c.acc, `${c.label} (${c.acc})`]) }),
      qty: U.field('Quantité', 'qty', a.qty), cost: U.field('Coût total d’achat', 'money', a.cost),
      date: U.field("Date d'achat", 'date', a.date), sdate: U.field('Mise en service', 'date', a.serviceDate || a.date, { hint: 'début de l’amortissement' }),
      years: U.field('Durée de vie (années)', 'qty', J.fmtQty(a.lifeMonths / 12)), res: U.field('Valeur résiduelle', 'money', a.residual, { hint: 'souvent 0' }),
      act: U.field('Activité', 'select', a.act || 'C', { options: [['C', 'Commun'], ['GL', 'Crème glacée'], ['S', 'Services agricoles']] }),
    };
    const acc = !purchase ? U.field('Amortissements déjà faits avant la date de départ', 'money', a.accumulated, { hint: 'calculé automatiquement' }) : null;
    let accTouched = false;
    if (acc) acc.input.addEventListener('input', () => { accTouched = true; });
    const prev = h('div');
    const read = () => ({ name: f.name.get(), acc: f.cat.get(), qty: f.qty.get() || 1, cost: f.cost.get(), date: f.date.get(), serviceDate: f.sdate.get() || f.date.get(), lifeMonths: Math.round(f.years.get() * 12), residual: f.res.get(), act: f.act.get() });
    const upd = () => {
      const x = read();
      prev.innerHTML = '';
      if (!(x.cost > 0 && x.lifeMonths > 0)) return;
      const tmp = Object.assign({}, x, { depStart: x.serviceDate.slice(0, 7) });
      if (acc && !accTouched) acc.input.value = J.fmt(J.accumulatedBefore(tmp, (openingDate || J.today()).slice(0, 7)), '').replace(/ /g, ' ');
      const rows = J.depSchedule(tmp);
      prev.appendChild(h('div', null, h('p', { class: 'small' }, 'Dotation : ', h('b', null, J.fmt(J.monthlyDep(tmp)) + ' / mois'), ' · ', h('b', null, J.fmt(J.monthlyDep(tmp) * 12) + ' / an'), ` · taux ${(100 / (x.lifeMonths / 12)).toFixed(1).replace('.', ',')} %`),
        U.table(['Année', { t: 'Mois', n: 1 }, { t: 'Dotation', n: 1 }, { t: 'Cumul', n: 1 }, { t: 'Valeur nette', n: 1 }], rows.map((r) => h('tr', null, U.td(r.year), U.td(r.months, 1), U.td(J.fmt(r.dot, ''), 1), U.td(J.fmt(r.cum, ''), 1), U.td(J.fmt(r.vnc, ''), 1))))));
    };
    f.cat.input.addEventListener('change', () => { const c = J.ASSET_CATEGORIES.find((k) => k.acc === f.cat.get()); f.years.input.value = J.fmtQty(c.life / 12); upd(); });
    [f.cost, f.date, f.sdate, f.years, f.res].forEach((x) => x.input.addEventListener('input', upd));
    f.date.input.addEventListener('change', () => { if (!f.sdate.input.value || f.sdate.input.value < f.date.input.value) f.sdate.input.value = f.date.input.value; upd(); });
    const payBox = h('div');
    const paid = U.field('Montant payé maintenant', 'money', '');
    const drawPay = () => {
      payBox.innerHTML = '';
      if (!purchase) return;
      payBox.append(h('label', { class: 'f' }, 'Paiement'), U.seg([['full', 'Payé'], ['partial', 'Partiel'], ['credit', 'À crédit']], payStatus, (v) => { payStatus = v; drawPay(); }, true));
      if (payStatus !== 'credit') payBox.append(h('div', { style: { height: '8px' } }), U.seg(J.PAY_MODES.map((m) => [m.id, m.label]), mode, (v) => { mode = v; }, true));
      if (payStatus === 'partial') payBox.append(paid);
    };
    drawPay();
    setTimeout(upd, 0);
    U.modal(purchase ? 'Achat d’un équipement (immobilisation)' : 'Bien déjà possédé', h('div', null, f.name, h('div', { class: 'grid g2' }, f.cat, f.qty), h('div', { class: 'grid g2' }, f.cost, f.act),
      h('div', { class: 'grid g2' }, f.date, f.sdate), h('div', { class: 'grid g2' }, f.years, f.res), acc, payBox,
      h('h3', { style: { fontSize: '15px', margin: '10px 0 6px', color: 'var(--p)' } }, "Tableau d'amortissement linéaire"), prev),
    [{ label: 'Annuler', cls: 'light' }, { label: 'Enregistrer', icon: 'check', cls: 'gold', click: () => {
      const x = read();
      if (!x.name || !(x.cost > 0) || !(x.lifeMonths > 0)) throw new Error('Désignation, coût et durée de vie obligatoires.');
      if (x.residual >= x.cost) throw new Error('La valeur résiduelle doit être inférieure au coût.');
      if (acc) x.accumulated = acc.get();
      if (purchase) x.pay = { mode: payStatus === 'credit' ? 'credit' : mode, paid: payStatus === 'full' ? x.cost : payStatus === 'credit' ? 0 : paid.get() };
      cb(x);
    } }], { wide: true, sticky: true });
  };

  /* ----- Immobilisations & amortissements ----- */
  C.immo = (redraw) => {
    const list = J.db.assets;
    const active = list.filter((a) => !a.disposedMonth);
    const brut = active.reduce((s, a) => s + a.cost, 0);
    const cum = active.reduce((s, a) => s + (a.accumulated || 0) + (a.depPosted || 0), 0);
    const yearDot = active.reduce((s, a) => s + J.monthlyDep(a) * 12, 0);
    const until = J.db.depPostedUntil;
    const thisMonth = J.monthKey();
    const lastFull = J.monthKey(new Date(Date.UTC(+thisMonth.slice(0, 4), +thisMonth.slice(5, 7) - 2, 15)).toISOString());
    const late = until && until < lastFull;
    const monthIn = h('input', { type: 'month', class: 'inp sm', value: until && until >= lastFull ? thisMonth : lastFull, style: { width: 'auto', marginTop: 0 } });
    const post = U.safe(async () => {
      const m = monthIn.value;
      if (!m) throw new Error('Choisissez le mois.');
      if (!(await U.confirm('Passer les amortissements ?', `Une écriture par mois sera passée (681 Dotations / 28xx Amortissements) jusqu'à ${m.slice(5)}/${m.slice(0, 4)} inclus.`, 'Passer les écritures'))) return;
      const n = J.postDepreciation(m, A.user);
      U.toast(n ? `${n} écriture(s) d'amortissement passée(s).` : 'Rien à amortir pour cette période.', 'ok'); redraw();
    });
    const buy = () => assetDialog(null, (x) => { J.addAsset(x, x.pay.mode, A.user, x.pay.paid); U.toast('Équipement enregistré.', 'ok'); redraw(); }, null, true);
    const dispose = (a) => {
      let mode = 'cash';
      const d = U.field('Date de sortie', 'date', J.today());
      const p = U.field('Prix de vente (0 si jeté / hors service)', 'money', '');
      const r = U.field('Motif', 'text', '', { placeholder: 'ex. vendu, en panne, volé…' });
      U.modal(`Sortie du bien — ${a.name}`, h('div', null, h('p', null, `Valeur nette actuelle : `, h('b', null, J.fmt(J.assetNBV(a))), '. Les amortissements jusqu’au mois de sortie seront passés automatiquement.'),
        h('div', { class: 'grid g2' }, d, p), r, h('label', { class: 'f' }, 'Prix encaissé en'), U.seg(J.PAY_MODES.map((m) => [m.id, m.label]).concat([['credit', 'À crédit']]), mode, (v) => { mode = v; }, true)),
      [{ label: 'Annuler', cls: 'light' }, { label: 'Sortir le bien', cls: 'danger', click: () => {
        const res = J.disposeAsset(a.id, { date: d.get(), price: p.get(), mode, reason: r.get() }, A.user);
        U.toast(res.gain >= 0 ? `Sortie enregistrée. Plus-value : ${J.fmt(res.gain)}.` : `Sortie enregistrée. Moins-value : ${J.fmt(-res.gain)}.`, 'ok'); redraw();
      } }]);
    };
    const detail = (a) => {
      const rows = J.depSchedule(a);
      const done = (a.accumulated || 0) + (a.depPosted || 0);
      U.modal(a.name, h('div', null,
        h('p', { class: 'muted' }, `${(J.ASSET_CATEGORIES.find((c) => c.acc === a.acc) || {}).label} · compte ${a.acc} / ${a.dep} · acheté le ${J.fmtDate(a.date)} · mise en service ${J.fmtDate(a.serviceDate || a.date)}`),
        h('div', { class: 'grid g4' }, U.kpi('Coût', J.fmt(a.cost)), U.kpi('Amorti', J.fmt(done), `${Math.round((done / Math.max(1, J.depBase(a))) * 100)} %`, 'gold'), U.kpi('Valeur nette', J.fmt(a.cost - done), null, 'blue'), U.kpi('Dotation', J.fmt(J.monthlyDep(a)), `par mois · ${a.lifeMonths / 12} an(s)`)),
        a.disposal ? h('div', { class: 'alert', style: { marginTop: '10px' } }, icon('alert'), `Sorti le ${J.fmtDate(a.disposal.date)} — prix ${J.fmt(a.disposal.price)}, VNC ${J.fmt(a.disposal.nbv)}, ${a.disposal.gain >= 0 ? 'plus' : 'moins'}-value ${J.fmt(Math.abs(a.disposal.gain))}. ${a.disposal.reason}`) : null,
        h('h3', { style: { fontSize: '15px', margin: '14px 0 6px', color: 'var(--p)' } }, "Tableau d'amortissement linéaire"),
        U.table(['Année', { t: 'Mois', n: 1 }, { t: 'Dotation', n: 1 }, { t: 'Cumul', n: 1 }, { t: 'Valeur nette', n: 1 }], rows.map((r) => h('tr', null, U.td(r.year), U.td(r.months, 1), U.td(J.fmt(r.dot, ''), 1), U.td(J.fmt(r.cum, ''), 1), U.td(J.fmt(r.vnc, ''), 1))))),
      [a.disposedMonth ? null : { label: 'Vendre / mettre au rebut', icon: 'x', cls: 'light', click: () => dispose(a) },
        { label: 'Imprimer', icon: 'print', keep: true, click: () => J.print.printHTML(h('div', { class: 'invoice' }, h('h2', null, `Tableau d'amortissement — ${a.name}`), h('p', null, `Coût ${J.fmt(a.cost)} · durée ${a.lifeMonths / 12} an(s) · mise en service ${J.fmtDate(a.serviceDate || a.date)} · linéaire`),
          h('table', null, h('thead', null, h('tr', null, ['Année', 'Mois', 'Dotation', 'Cumul', 'Valeur nette'].map((x) => h('th', null, x)))), h('tbody', null, rows.map((r) => h('tr', null, [r.year, r.months, J.fmt(r.dot), J.fmt(r.cum), J.fmt(r.vnc)].map((x) => h('td', null, x))))))).outerHTML, 'A4') }].filter(Boolean), { wide: true });
    };
    return h('div', null,
      h('div', { class: 'grid g4' }, U.kpi('Valeur d’achat', J.fmt(brut), `${active.length} bien(s) en service`), U.kpi('Amortissements cumulés', J.fmt(cum), null, 'gold'), U.kpi('Valeur nette comptable', J.fmt(brut - cum), null, 'blue'), U.kpi('Dotation annuelle', J.fmt(yearDot), 'linéaire', 'red')),
      h('div', { class: 'card', style: { marginTop: '12px' } }, h('h2', null, 'Amortissements mensuels'),
        h('p', { class: 'muted small' }, until ? `Amortissements passés jusqu'à ${until.slice(5)}/${until.slice(0, 4)}.` : 'Aucun amortissement passé pour le moment.'),
        late ? h('div', { class: 'alert', style: { marginBottom: '10px' } }, icon('clock'), 'Des mois ne sont pas encore amortis.') : null,
        h('div', { class: 'row' }, h('span', null, "Passer jusqu'au mois"), monthIn, h('button', { class: 'btn gold', onclick: post, disabled: !list.length }, icon('check'), 'Passer les amortissements'))),
      h('div', { class: 'card' }, h('h2', null, 'Registre des immobilisations', h('button', { class: 'btn sm gold', onclick: buy }, icon('plus'), 'Achat d’un équipement')),
        list.length ? U.table(['Bien', 'Catégorie', 'Mise en service', { t: 'Durée', n: 1 }, { t: 'Coût', n: 1 }, { t: 'Dotation / mois', n: 1 }, { t: 'Cumul', n: 1 }, { t: 'VNC', n: 1 }, ''],
          list.map((a) => {
            const done = (a.accumulated || 0) + (a.depPosted || 0);
            const pctDone = Math.round((done / Math.max(1, J.depBase(a))) * 100);
            return h('tr', { class: 'click', onclick: () => detail(a) }, U.td(h('b', null, a.name + (a.qty > 1 ? ` × ${J.fmtQty(a.qty)}` : ''))), U.td((J.ASSET_CATEGORIES.find((c) => c.acc === a.acc) || {}).label), U.td(J.fmtDate(a.serviceDate || a.date)),
              U.td(`${J.fmtQty(a.lifeMonths / 12)} an(s)`, 1), U.td(J.fmt(a.cost, ''), 1), U.td(J.fmt(J.monthlyDep(a), ''), 1), U.td(J.fmt(done, ''), 1), U.td(h('b', null, J.fmt(a.cost - done, '')), 1),
              U.td(a.disposedMonth ? h('span', { class: 'tag grey' }, 'Sorti') : pctDone >= 100 ? h('span', { class: 'tag gold' }, 'Totalement amorti') : h('span', { class: 'tag' }, pctDone + ' %')));
          })) : U.empty('sun', 'Aucun bien. Ajoutez-les dans le bilan d’ouverture ou avec « Achat d’un équipement ».')),
      h('p', { class: 'small muted' }, 'Méthode : amortissement linéaire mensuel à partir du mois de mise en service. Dotation = (coût − valeur résiduelle) ÷ durée en mois ; le dernier mois corrige l’arrondi pour finir exactement à la valeur résiduelle. Durées proposées (à valider) : solaire 10 ans, congélateurs 5 ans, glacières 3 ans, matériel agricole 8 ans, transport 5 ans, informatique 3 ans, mobilier 5 ans.'));
  };

  /* ----- Journal, grand livre, balance ----- */
  const entryTable = (e) => U.table(['Compte', 'Libellé', { t: 'Débit', n: 1 }, { t: 'Crédit', n: 1 }], e.lines.map((l) => h('tr', null, U.td(h('b', null, l.account)), U.td(accName(l.account)), U.td(l.debit ? J.fmt(l.debit, '') : '', 1), U.td(l.credit ? J.fmt(l.credit, '') : '', 1))),
    h('tr', null, h('td', null, 'Total'), h('td'), U.td(J.fmt(e.lines.reduce((a, l) => a + l.debit, 0), ''), 1), U.td(J.fmt(e.lines.reduce((a, l) => a + l.credit, 0), ''), 1)));
  /** Écriture de correction : réservée à l'administrateur, doit être équilibrée. */
  A.manualEntryForm = (done) => {
    const lines = [{ account: '', debit: 0, credit: 0 }, { account: '', debit: 0, credit: 0 }];
    const d = U.field('Date', 'date', J.today()); const lab = U.field('Motif de la correction', 'text', '', { placeholder: 'ex. erreur de compte sur la dépense du 12/11' });
    const body = h('div'); const tot = h('div');
    const opts = [['', '— compte —']].concat(J.db.accounts.map((a) => [a.code, `${a.code} — ${a.name}`]));
    const draw = () => {
      body.innerHTML = '';
      lines.forEach((l, i) => body.appendChild(h('div', { class: 'mline' },
        h('select', { class: 'inp sm', onchange: (e) => { l.account = e.target.value; } }, opts.map(([v, t]) => h('option', { value: v, selected: v === l.account ? 'selected' : null }, t))),
        h('input', { class: 'inp sm', inputmode: 'decimal', placeholder: 'Débit', value: l.debit ? J.fmt(l.debit, '').replace(/\u00a0/g, ' ') : '', oninput: (e) => { l.debit = J.toC(e.target.value); upd(); } }),
        h('input', { class: 'inp sm', inputmode: 'decimal', placeholder: 'Crédit', value: l.credit ? J.fmt(l.credit, '').replace(/\u00a0/g, ' ') : '', oninput: (e) => { l.credit = J.toC(e.target.value); upd(); } }),
        lines.length > 2 ? h('button', { class: 'iconbtn', onclick: () => { lines.splice(i, 1); draw(); } }, icon('trash')) : h('span'))));
      upd();
    };
    const upd = () => {
      const dd = lines.reduce((a, l) => a + (l.debit || 0), 0); const cc = lines.reduce((a, l) => a + (l.credit || 0), 0);
      tot.innerHTML = '';
      tot.appendChild(h('div', { class: 'alert ' + (dd === cc && dd ? 'green' : 'red') }, icon(dd === cc && dd ? 'check' : 'alert'), `Débit ${J.fmt(dd)} · Crédit ${J.fmt(cc)}${dd !== cc ? ' — écart ' + J.fmt(dd - cc) : ' — équilibrée'}`));
    };
    draw();
    U.modal('Écriture de correction', h('div', null, h('div', { class: 'grid g2 stack' }, d, lab), h('div', { class: 'mline head' }, h('span', null, 'Compte'), h('span', null, 'Débit'), h('span', null, 'Crédit'), h('span')), body,
      h('button', { class: 'btn sm light', style: { margin: '8px 0' }, onclick: () => { lines.push({ account: '', debit: 0, credit: 0 }); draw(); } }, icon('plus'), 'Ligne'), tot,
      h('p', { class: 'small muted' }, 'Réservé à l’administrateur. L’écriture est tracée dans le journal des actions et ne peut pas être enregistrée si elle n’est pas équilibrée.')),
    [{ label: 'Annuler', cls: 'light' }, { label: 'Enregistrer', icon: 'check', cls: 'gold', click: () => {
      const ls = lines.filter((l) => l.account && (l.debit || l.credit));
      J.manualEntry(d.get(), lab.get(), ls, A.user);
      U.toast('Écriture de correction enregistrée.', 'ok'); if (done) done();
    } }], { wide: true, sticky: true });
  };
  C.journal = (redraw) => {
    const box = h('div');
    const per = A.period((st) => {
      box.innerHTML = '';
      const rows = J.live(J.db.entries).filter((e) => J.inRange(e.date, st.from, st.to)).sort((a, b) => (a.date + a.createdAt).localeCompare(b.date + b.createdAt));
      const td = rows.reduce((a, e) => a + e.lines.reduce((x, l) => x + l.debit, 0), 0);
      box.append(h('div', { class: 'row between', style: { marginBottom: '10px' } }, h('span', { class: 'muted' }, `${rows.length} écriture(s) · total ${J.fmt(td)}`),
        h('button', { class: 'btn sm light', onclick: () => U.download('journal.csv', U.csv([['Date', 'Libellé', 'Compte', 'Intitulé', 'Débit', 'Crédit']].concat(...rows.map((e) => e.lines.map((l) => [J.fmtDate(e.date), e.label, l.account, accName(l.account), J.fromC(l.debit), J.fromC(l.credit)])))), 'text/csv') }, icon('download'), 'CSV')));
      rows.slice().reverse().slice(0, 200).forEach((e) => box.appendChild(h('div', { class: 'card' }, h('h2', null, h('span', null, `${J.fmtDate(e.date)} — ${e.label}`)), entryTable(e))));
    });
    setTimeout(per.start, 0);
    return h('div', null, J.isAdmin(A.user) ? h('div', { class: 'row end', style: { marginBottom: '8px' } }, h('button', { class: 'btn soft', onclick: () => A.manualEntryForm(() => per.start()) }, icon('edit'), 'Écriture de correction')) : null, per, box);
  };
  C.grandlivre = () => {
    const box = h('div');
    let acc = '531';
    let st = { from: null, to: null };
    const draw = () => {
      box.innerHTML = '';
      const L = J.ledger(J.db.entries, acc, st.from, st.to);
      box.appendChild(h('div', { class: 'card' }, h('h2', null, `${acc} — ${accName(acc)}`, h('span', { class: 'tag' }, 'Solde ' + J.fmt(L.end))),
        U.table(['Date', 'Libellé', { t: 'Débit', n: 1 }, { t: 'Crédit', n: 1 }, { t: 'Solde', n: 1 }],
          [st.from ? h('tr', null, U.td(J.fmtDate(st.from)), U.td(h('i', null, 'Solde antérieur')), h('td'), h('td'), U.td(J.fmt(L.before, ''), 1)) : null].concat(L.rows.map((r) => h('tr', null, U.td(J.fmtDate(r.date)), U.td(r.label), U.td(r.debit ? J.fmt(r.debit, '') : '', 1), U.td(r.credit ? J.fmt(r.credit, '') : '', 1), U.td(h('b', null, J.fmt(r.solde, '')), 1)))))));
    };
    const used = new Set(); J.live(J.db.entries).forEach((e) => e.lines.forEach((l) => used.add(l.account)));
    const sel = U.field('Compte', 'select', acc, { options: J.db.accounts.filter((a) => used.has(a.code)).map((a) => [a.code, `${a.code} — ${a.name}`]), onchange: (e) => { acc = e.target.value; draw(); } });
    const per = A.period((s) => { st = s; draw(); }, 'tout');
    setTimeout(per.start, 0);
    return h('div', null, h('div', { style: { maxWidth: '520px' } }, sel), per, box);
  };
  /* ----- Balance de vérification ----- */
  C.balance = () => {
    const box = h('div');
    const per = A.period((st) => {
      box.innerHTML = '';
      const tb = J.trialBalance(J.db.entries, J.db.accounts, st.from, st.to);
      const sd = tb.rows.reduce((a, r) => a + Math.max(0, r.solde), 0);
      const sc = tb.rows.reduce((a, r) => a + Math.max(0, -r.solde), 0);
      const s = J.db.settings;
      const doc = h('div', { class: 'stmt' },
        h('div', { class: 'stmt-h' }, h('img', { src: A.logo(), alt: '' }), h('div', null, h('div', { class: 'co' }, s.name), h('div', { class: 'small muted' }, s.address || '')),
          h('div', { class: 'ttl' }, h('b', null, 'BALANCE DE VÉRIFICATION'), h('div', { class: 'small muted' }, per.label()), tb.balanced ? h('span', { class: 'tag' }, icon('check'), 'Débit = Crédit') : h('span', { class: 'tag red' }, 'Déséquilibre'))),
        U.table(['Compte', 'Intitulé', { t: 'Mouvement débit', n: 1 }, { t: 'Mouvement crédit', n: 1 }, { t: 'Solde débiteur', n: 1 }, { t: 'Solde créditeur', n: 1 }],
          tb.rows.map((r) => h('tr', null, U.td(h('b', null, r.code)), U.td(r.name), U.td(J.fmt(r.debit, ''), 1), U.td(J.fmt(r.credit, ''), 1), U.td(r.solde > 0 ? J.fmt(r.solde, '') : '', 1), U.td(r.solde < 0 ? J.fmt(-r.solde, '') : '', 1))),
          h('tr', null, h('td', null, 'TOTAUX'), h('td'), U.td(J.fmt(tb.totalDebit, ''), 1), U.td(J.fmt(tb.totalCredit, ''), 1), U.td(J.fmt(sd, ''), 1), U.td(J.fmt(sc, ''), 1))));
      box.appendChild(h('div', { class: 'card stmt-card' }, h('div', { class: 'row end', style: { marginBottom: '8px' } },
        h('button', { class: 'btn sm light', onclick: () => U.download('balance-de-verification.csv', U.csv([['Compte', 'Intitulé', 'Débit', 'Crédit', 'Solde débiteur', 'Solde créditeur']].concat(tb.rows.map((r) => [r.code, r.name, J.fromC(r.debit), J.fromC(r.credit), r.solde > 0 ? J.fromC(r.solde) : '', r.solde < 0 ? J.fromC(-r.solde) : '']))), 'text/csv') }, icon('download'), 'CSV'),
        h('button', { class: 'btn sm light', onclick: () => J.print.printHTML(`<div class="stmt print">${doc.innerHTML}</div>`, 'A4') }, icon('print'), 'Imprimer')), doc));
    }, 'tout');
    setTimeout(per.start, 0);
    return h('div', null, per, box);
  };

  /* ----- Bilan ----- */
  C.bilan = () => {
    const box = h('div');
    const draw = (to) => {
      const st = situation(to);
      box.innerHTML = '';
      const s = J.db.settings;
      const side = (title, rows) => h('div', { class: 'bcol' }, h('div', { class: 'bhead' }, title), h('table', { class: 'stmt-t' }, h('tbody', null, rows.filter(Boolean).map((r) => {
        if (r.t === 'h') return h('tr', { class: 'sh' }, h('td', { colspan: 2 }, r.l));
        if (r.t === 'sub') return h('tr', { class: 'sub' }, h('td', null, r.l), h('td', { class: 'n' }, J.fmt(r.v, '')));
        if (r.t === 'tot') return h('tr', { class: 'tot' }, h('td', null, r.l), h('td', { class: 'n' }, J.fmt(r.v)));
        return h('tr', { class: 'ln' }, h('td', null, r.l), h('td', { class: 'n' + (r.v < 0 ? ' red' : '') }, J.fmt(r.v, '')));
      }))));
      const actif = side('ACTIFS', [
        { t: 'h', l: 'Actifs immobilisés' }, ...st.immo.map((x) => ({ l: x.l, v: x.brut - x.am })), { t: 'sub', l: 'Total immobilisé', v: st.immoNet },
        { t: 'h', l: 'Actifs circulants' }, ...lines(st.stock), ...lines(st.creances), { t: 'sub', l: 'Total circulant', v: st.actifCirc },
        { t: 'h', l: 'Trésorerie' }, ...lines(st.treso), { t: 'sub', l: 'Total trésorerie', v: st.totalTreso },
        { t: 'tot', l: 'TOTAL ACTIFS', v: st.totalActifs }]);
      const passif = side('PASSIFS ET CAPITAUX PROPRES', [
        { t: 'h', l: 'Capitaux propres' }, ...lines(st.cap), { l: st.result >= 0 ? 'Résultat (bénéfice)' : 'Résultat (perte)', v: st.result }, { t: 'sub', l: 'Total capitaux propres', v: st.totalCap },
        { t: 'h', l: 'Dettes à long terme' }, ...lines(st.dettesLT), { t: 'sub', l: 'Total long terme', v: st.dettesLT.reduce((a, x) => a + x.v, 0) },
        { t: 'h', l: 'Dettes à court terme' }, ...lines(st.dettesCT), { t: 'sub', l: 'Total court terme', v: st.dettesCT.reduce((a, x) => a + x.v, 0) },
        { t: 'tot', l: 'TOTAL PASSIFS + CAPITAUX', v: st.totalPassifs + st.totalCap }]);
      const doc = h('div', { class: 'stmt' },
        h('div', { class: 'stmt-h' }, h('img', { src: A.logo(), alt: '' }), h('div', null, h('div', { class: 'co' }, s.name), h('div', { class: 'small muted' }, [s.address, s.nif && 'NIF ' + s.nif].filter(Boolean).join(' · '))),
          h('div', { class: 'ttl' }, h('b', null, 'BILAN'), h('div', { class: 'small muted' }, `au ${J.fmtDate(to)}`), st.ok ? h('span', { class: 'tag' }, icon('check'), 'Actifs = Passifs + Capitaux') : h('span', { class: 'tag red' }, 'Écart ' + J.fmt(st.totalActifs - st.totalPassifs - st.totalCap)))),
        h('div', { class: 'bilan2' }, actif, passif));
      box.appendChild(h('div', { class: 'card stmt-card' }, h('div', { class: 'row end', style: { marginBottom: '8px' } }, h('button', { class: 'btn sm light', onclick: () => J.print.printHTML(`<div class="stmt print">${doc.innerHTML}</div>`, 'A4') }, icon('print'), 'Imprimer')), doc));
    };
    draw(J.today());
    return h('div', null, dateBar(draw, 'Bilan au'), box);
  };

  /* ----- État des résultats ----- */
  C.resultat = () => {
    const box = h('div');
    const per = A.period((st) => {
      box.innerHTML = '';
      const is = J.incomeStatement(J.db.entries, J.db.accounts, st.from, st.to);
      const v = (code) => is.rows.filter((r) => r.code === code).reduce((a, r) => a + (code[0] === '7' ? -r.solde : r.solde), 0);
      const used = (code) => is.rows.some((r) => r.code === code && r.solde);
      const rev = ['7061', '7071', '7072'].map((c) => ({ l: accName(c), code: c, v: v(c) }));
      const ca = rev.reduce((a, x) => a + x.v, 0);
      const cogs = v('6071');
      const charges = is.rows.filter((r) => r.type === 'C' && !['6071', '681', '675'].includes(r.code) && r.solde).map((r) => ({ l: r.name, code: r.code, v: r.solde }));
      const tch = charges.reduce((a, x) => a + x.v, 0);
      const dot = v('681');
      const rex = ca - cogs - tch - dot;
      const autresP = is.rows.filter((r) => r.type === 'R' && !['7061', '7071', '7072'].includes(r.code) && r.solde).map((r) => ({ l: r.name, code: r.code, v: -r.solde }));
      const autresC = used('675') ? [{ l: accName('675'), code: '675', v: v('675') }] : [];
      const net = rex + autresP.reduce((a, x) => a + x.v, 0) - autresC.reduce((a, x) => a + x.v, 0);
      box.appendChild(stmt('ÉTAT DES RÉSULTATS', per.label(), [
        { t: 'h', l: 'Revenus (calculés automatiquement à partir des ventes)' }, ...rev, { t: 'sub', l: "Chiffre d'affaires", v: ca },
        { l: 'Coût d’achat des glaces vendues', code: '6071', v: -cogs }, { t: 'sub', l: 'MARGE BRUTE', v: ca - cogs },
        { t: 'h', l: 'Charges d’exploitation (dépenses)' }, ...charges.map((x) => Object.assign(x, { v: -x.v })), { t: 'sub', l: 'Total des charges d’exploitation', v: -tch },
        { t: 'h', l: 'Amortissements' }, { l: 'Dotations aux amortissements', code: '681', v: -dot },
        { t: 'sub', l: "RÉSULTAT D'EXPLOITATION", v: rex },
        autresP.length || autresC.length ? { t: 'h', l: 'Autres produits et charges' } : null, ...autresP, ...autresC.map((x) => Object.assign(x, { v: -x.v })),
        { t: 'tot', l: net >= 0 ? 'RÉSULTAT NET — BÉNÉFICE' : 'RÉSULTAT NET — PERTE', v: net, neg: net < 0 },
      ]));
      const acts = ['S', 'GL', 'C'];
      const g = is.glMargin;
      box.appendChild(h('div', { class: 'grid g2 stack', style: { marginTop: '12px' } },
        h('div', { class: 'card' }, h('h2', null, 'Résultat par activité'), U.table(['', { t: 'Services agricoles', n: 1 }, { t: 'Crème glacée', n: 1 }, { t: 'Commun', n: 1 }],
          [['Revenus', 'rev'], ['Charges', 'exp'], ['Résultat', 'result']].map(([l, k]) => h('tr', null, U.td(h('b', null, l)), acts.map((a) => U.td(h(k === 'result' ? 'b' : 'span', { class: k === 'result' && is.byAct[a][k] < 0 ? 'red' : '' }, J.fmt(is.byAct[a][k], '')), 1)))))),
        h('div', { class: 'card' }, h('h2', null, 'Marge crème glacée : gros / détail'), U.table(['', { t: 'Ventes', n: 1 }, { t: 'Coût', n: 1 }, { t: 'Marge', n: 1 }, { t: 'Taux', n: 1 }],
          [['Gros', g.gros], ['Détail', g.detail]].map(([l, x]) => h('tr', null, U.td(l), U.td(J.fmt(x.rev, ''), 1), U.td(J.fmt(x.cost, ''), 1), U.td(h('b', null, J.fmt(x.rev - x.cost, '')), 1), U.td(x.rev ? Math.round(((x.rev - x.cost) / x.rev) * 100) + ' %' : '—', 1)))))));
    });
    setTimeout(per.start, 0);
    return h('div', null, per, box);
  };

  /* ----- Revenus & dépenses ----- */
  C.revdep = (redraw) => {
    const box = h('div');
    let cur = { from: null, to: null };
    const per = A.period((st) => {
      cur = st;
      box.innerHTML = '';
      const is = J.incomeStatement(J.db.entries, J.db.accounts, st.from, st.to);
      const r = J.salesReport(st.from, st.to);
      const exps = J.db.expenses.filter((e) => J.inRange(e.date, st.from, st.to));
      const byCat = {};
      exps.forEach((e) => { const c = J.EXPENSE_CATEGORIES.find((x) => x.id === e.category); const k = c ? c.label : e.category; byCat[k] = (byCat[k] || 0) + e.amount; });
      const totExp = exps.reduce((a, e) => a + e.amount, 0);
      const autoCh = [['6071', 'Coût d’achat des glaces vendues'], ['681', 'Amortissements'], ['6587', 'Pertes de stock (fonte, coupures…)'], ['6588', 'Manquants de caisse']]
        .map(([c, l]) => ({ l, v: is.rows.filter((x) => x.code === c).reduce((a, x) => a + x.solde, 0) })).filter((x) => x.v);
      box.append(
        h('div', { class: 'grid g4' }, U.kpi('Revenus', J.fmt(is.revenue), `${r.count} fiche(s) — automatique`), U.kpi('Dépenses saisies', J.fmt(totExp), `${exps.length} dépense(s)`, 'red'),
          U.kpi('Autres charges', J.fmt(autoCh.reduce((a, x) => a + x.v, 0)), 'calculées automatiquement', 'gold'), U.kpi('Résultat', J.fmt(is.result), is.result >= 0 ? 'bénéfice' : 'perte', is.result >= 0 ? 'blue' : 'red')),
        h('div', { class: 'grid g2 stack', style: { marginTop: '12px' } },
          h('div', { class: 'card' }, h('h2', null, 'Revenus', h('span', { class: 'tag blue' }, 'automatique')),
            h('p', { class: 'small muted' }, 'Calculés à partir des fiches de vente validées. Les fiches annulées ne comptent pas.'),
            A.hbars([{ name: 'Services agricoles', amount: r.act.S }, { name: 'Crème glacée — gros', amount: r.act.G }, { name: 'Crème glacée — détail', amount: r.act.D }]),
            is.rows.filter((x) => x.type === 'R' && !['7061', '7071', '7072'].includes(x.code) && x.solde).map((x) => h('div', { class: 'kv' }, h('span', null, x.name), h('b', null, J.fmt(-x.solde)))),
            h('div', { class: 'kv tot' }, h('span', null, 'Total des revenus'), h('b', null, J.fmt(is.revenue)))),
          h('div', { class: 'card' }, h('h2', null, 'Dépenses', h('button', { class: 'btn sm soft', onclick: () => A.expenseForm(() => per.start()) }, icon('plus'), 'Nouvelle dépense')),
            Object.keys(byCat).length ? A.hbars(Object.entries(byCat).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount)) : h('p', { class: 'muted' }, 'Aucune dépense sur la période.'),
            autoCh.length ? h('div', { style: { marginTop: '10px' } }, h('div', { class: 'small muted', style: { marginBottom: '4px' } }, 'Charges calculées automatiquement'), autoCh.map((x) => h('div', { class: 'kv' }, h('span', null, x.l), h('b', null, J.fmt(x.v))))) : null,
            h('div', { class: 'kv tot' }, h('span', null, 'Total des charges'), h('b', null, J.fmt(is.expenses))))),
        h('div', { class: 'card', style: { marginTop: '12px' } }, h('h2', null, 'Liste des dépenses'),
          exps.length ? U.table(['Date', 'Catégorie', 'Description', 'Payée par', { t: 'Montant', n: 1 }], exps.slice().reverse().map((e) => {
            const c = J.EXPENSE_CATEGORIES.find((x) => x.id === e.category);
            return h('tr', null, U.td(J.fmtDate(e.date)), U.td(c ? c.label : e.category), U.td(e.description || ''), U.td(J.payLabel(e.mode)), U.td(J.fmt(e.amount, ''), 1));
          }), h('tr', null, h('td', null, 'Total'), h('td'), h('td'), h('td'), U.td(J.fmt(totExp), 1))) : h('p', { class: 'muted' }, '—')));
    });
    setTimeout(per.start, 0);
    return h('div', null, per, box);
  };

  /* ----- Trésorerie ----- */
  C.tresorerie = (redraw) => {
    const tb = J.trialBalance(J.db.entries, J.db.accounts);
    const sol = (c) => (tb.rows.find((r) => r.code === c) || { solde: 0 }).solde;
    const form = (kind) => {
      let m1 = 'cash'; let m2 = 'virement';
      const a = U.field('Montant', 'money', ''); const d = U.field('Date', 'date', J.today()); const l = U.field('Libellé', 'text', '');
      const titles = { apport: 'Apport du propriétaire', retrait: 'Retrait du propriétaire', transfert: 'Transfert entre comptes' };
      U.modal(titles[kind], h('div', null, h('div', { class: 'grid g2' }, a, d), l, h('label', { class: 'f' }, kind === 'transfert' ? 'De' : 'Compte'), U.seg(J.PAY_MODES.filter((x) => x.id !== 'cheque').map((x) => [x.id, x.label]), m1, (v) => { m1 = v; }, true),
        kind === 'transfert' ? [h('label', { class: 'f', style: { marginTop: '10px' } }, 'Vers'), U.seg(J.PAY_MODES.filter((x) => x.id !== 'cheque').map((x) => [x.id, x.label]), m2, (v) => { m2 = v; }, true)] : null),
      [{ label: 'Annuler', cls: 'light' }, { label: 'Enregistrer', icon: 'check', click: () => { J.treasuryMove(kind, a.get(), m1, m2, l.get(), d.get(), A.user); U.toast('Mouvement enregistré.', 'ok'); redraw(); } }]);
    };
    return h('div', null, h('div', { class: 'grid g4' }, U.kpi('Caisse', J.fmt(sol('531'))), U.kpi('Banque', J.fmt(sol('512')), null, 'blue'), U.kpi('MonCash', J.fmt(sol('5141')), null, 'red'), U.kpi('NatCash', J.fmt(sol('5142')), null, 'gold')),
      h('div', { class: 'row', style: { marginTop: '12px' } }, h('button', { class: 'btn light', onclick: () => form('apport') }, icon('plus'), 'Apport du propriétaire'), h('button', { class: 'btn light', onclick: () => form('retrait') }, icon('minus'), 'Retrait du propriétaire'), h('button', { class: 'btn light', onclick: () => form('transfert') }, icon('refresh'), 'Transfert (ex. caisse → banque)')));
  };

  /* ----- Plan comptable ----- */
  C.plan = (redraw) => {
    const T = { A: 'Actif', P: 'Passif', K: 'Capitaux', C: 'Charge', R: 'Produit' };
    const edit = (a) => {
      const isNew = !a;
      a = a || { type: 'C' };
      const c = U.field('Numéro de compte', 'text', a.code); const n = U.field('Intitulé', 'text', a.name); const t = U.field('Nature', 'select', a.type, { options: Object.entries(T) });
      if (!isNew) c.input.disabled = true;
      U.modal(isNew ? 'Nouveau compte' : 'Modifier le compte', h('div', null, c, n, t), [{ label: 'Annuler', cls: 'light' }, { label: 'Enregistrer', icon: 'check', click: () => {
        if (isNew) { if (!/^\d{2,8}$/.test(c.get())) throw new Error('Numéro invalide.'); if (J.db.accounts.some((x) => x.code === c.get())) throw new Error('Ce compte existe déjà.'); J.db.accounts.push({ code: c.get(), name: n.get(), type: t.get() }); J.db.accounts.sort((x, y) => x.code.localeCompare(y.code)); } else Object.assign(a, { name: n.get(), type: t.get() });
        J.save(); redraw();
      } }]);
    };
    return h('div', { class: 'card' }, h('h2', null, 'Plan comptable proposé — à valider', J.isAdmin(A.user) ? h('button', { class: 'btn sm gold', onclick: () => edit() }, icon('plus'), 'Compte') : h('span', { class: 'tag grey' }, 'Modifiable par l’administrateur')),
      h('p', { class: 'small muted' }, 'Inspiré du plan comptable général. Produits séparés par activité : 7061 services agricoles, 7071 glace en gros, 7072 glace au détail. Stock suivi en inventaire permanent (coût moyen pondéré).'),
      U.table(['N°', 'Intitulé', 'Nature'], J.db.accounts.map((a) => h('tr', { class: J.isAdmin(A.user) ? 'click' : '', onclick: J.isAdmin(A.user) ? () => edit(a) : null }, U.td(h('b', null, a.code)), U.td(a.name), U.td(h('span', { class: 'tag ' + ({ A: 'blue', P: 'red', K: 'gold', C: 'red', R: '' }[a.type]) }, T[a.type] + (a.contra ? ' (amort.)' : '')))))));
  };

  /* ================= PARAMÈTRES ================= */
  A.screens.parametres = () => {
    const s = J.db.settings;
    const f = {
      name: U.field('Nom commercial', 'text', s.name), slogan: U.field('Slogan', 'text', s.slogan), owner: U.field('Propriétaire', 'text', s.owner), phone: U.field('Téléphone(s)', 'tel', s.phone),
      address: U.field('Adresse', 'text', s.address), nif: U.field('NIF', 'text', s.nif), ninu: U.field('NINU', 'text', s.ninu), rc: U.field("N° d'immatriculation", 'text', s.rc),
      footer: U.field('Texte en bas de la fiche', 'text', s.footer), prefix: U.field('Préfixe des fiches', 'text', s.slipPrefix), next: U.field('Prochain numéro de fiche', 'number', s.nextSlipNo),
      rate: U.field('Taux du dollar (HTG pour 1 USD)', 'number', s.usdRate ? J.fmtQty(s.usdRate / 100) : ''), width: U.field('Largeur du papier', 'select', s.ticketWidth, { options: [[58, '58 mm'], [80, '80 mm']] }),
      mode: U.field("Mode d'impression", 'select', s.printMode, { options: [['escpos', 'Imprimante thermique Bluetooth ESC/POS (via RawBT)'], ['browser', 'Impression du système (PC / Android)']] }),
      model: U.field("Modèle d'imprimante", 'text', s.printerModel),
      acc: U.field('Accents sur le ticket thermique', 'select', s.escposAccents, { options: [['ascii', 'Sans accents (sûr : é → e)'], ['cp858', 'Avec accents (page PC858, si l’imprimante le supporte)']] }),
      maxd: U.field('Réduction maximale du vendeur (%)', 'number', s.sellerMaxDiscountPct), days: U.field('Délai de crédit par défaut (jours)', 'number', s.creditDefaultDays),
      loyal: U.field('1 point fidélité tous les', 'money', s.loyaltyPer),
    };
    const chk = (label, key) => { const el = h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!s[key] }), label); el.key = key; return el; };
    const pchecks = [chk('Imprimer le logo sur le ticket thermique', 'escposLogo'), chk('Couper le papier (imprimante 80 mm avec massicot)', 'escposCut')];
    const checks = [chk('Activer le dollar US (USD)', 'usdEnabled'), chk('Autoriser la vente sans stock (déconseillé)', 'allowNegativeStock'), chk('Le vendeur peut déclarer les pertes', 'sellerCanDeclareLoss'), chk('Programme de fidélité (points)', 'loyaltyEnabled')];
    const logoImg = h('img', { src: A.logo(), style: { width: '90px', height: '90px', borderRadius: '50%', border: '1px solid var(--ligne)' } });
    const save = U.safe(() => {
      Object.assign(s, { name: f.name.get(), slogan: f.slogan.get(), owner: f.owner.get(), phone: f.phone.get(), address: f.address.get(), nif: f.nif.get(), ninu: f.ninu.get(), rc: f.rc.get(), footer: f.footer.get(), slipPrefix: f.prefix.get() || 'F',
        nextSlipNo: Math.max(1, Math.round(f.next.get())), usdRate: J.toC(f.rate.input.value), ticketWidth: Number(f.width.get()), printMode: f.mode.get(), printerModel: f.model.get(), escposAccents: f.acc.get(), sellerMaxDiscountPct: f.maxd.get(), creditDefaultDays: Math.round(f.days.get()) || 15, loyaltyPer: f.loyal.get() || 100000 });
      checks.concat(pchecks).forEach((c) => { s[c.key] = c.querySelector('input').checked; });
      J.save(); U.toast('Paramètres enregistrés.', 'ok'); A.render();
    });
    const demoSale = () => ({ no: J.nextSlipNo(), date: J.nowISO(), type: 'vente', status: 'valide', sellerName: A.user.name, client: { name: 'Client de passage' }, lines: [{ kind: 'product', name: 'Test d’impression — Vanille', unit: 'cornet', qty: 2, unitPrice: 5000, priceType: 'detail', gross: 10000, disc: 0, total: 10000 }], gross: 10000, totalDisc: 0, total: 10000, payments: [{ amount: 10000, mode: 'cash', atSale: true, date: J.nowISO() }] });
    const themeCard = h('div', { class: 'card' }, h('h2', null, 'Apparence — choisissez votre modèle'),
      h('p', { class: 'muted small' }, 'Touchez un modèle : il s’applique tout de suite sur cet appareil et sur les tickets / factures.'),
      h('div', { class: 'themes three' }, A.THEMES.map((t) => h('button', { class: 'tcard' + ((s.theme || 'ciel') === t.id ? ' on' : ''), 'data-theme': t.id, onclick: () => { s.theme = t.id; J.save(); U.toast(`Modèle « ${t.name} » appliqué.`, 'ok'); A.render(); } },
        h('div', { class: 'mini' }, h('div', { class: 'mt' }, h('i'), h('b')),
          s.menuTop ? h('div', { class: 'mh' }, h('span', { class: 'on' }), h('span'), h('span'), h('span')) : null,
          h('div', { class: 'mb' }, s.menuTop ? null : h('div', { class: 'ms' }, h('span', { class: 'on' }), h('span'), h('span'), h('span'), h('span')),
            h('div', { class: 'mc' }, h('div'), h('div'), h('div', { class: 'cta' }), h('div'), h('div')))),
        h('div', { class: 'tx' }, h('b', null, t.name, (s.theme || 'ciel') === t.id ? ' ✓' : ''), h('small', null, t.desc), h('div', { class: 'sw' }, t.sw.map((c) => h('i', { style: { background: c } }))))))),
      h('div', { class: 'row', style: { marginTop: '14px' } }, h('span', { class: 'small muted' }, 'Menu sur ordinateur :'),
        U.seg([['side', 'À gauche'], ['top', 'En haut']], s.menuTop ? 'top' : 'side', (v) => { s.menuTop = v === 'top'; J.save(); A.render(); })));
    return h('div', null, A.title('Paramètres', h('button', { class: 'btn gold', onclick: save }, icon('save'), 'Enregistrer')),
      themeCard,
      h('div', { class: 'card' }, h('h2', null, 'Entreprise'), h('div', { class: 'row', style: { gap: '16px', alignItems: 'center', marginBottom: '12px' } }, logoImg,
        h('div', { class: 'row' }, h('button', { class: 'btn sm light', onclick: async () => { const d = await U.pickImage(600); if (d) { s.logo = d; logoImg.src = d; J.save(); } } }, icon('image'), 'Changer le logo'), s.logo ? h('button', { class: 'btn sm ghost', onclick: () => { s.logo = null; J.save(); A.render(); } }, 'Logo d’origine') : null)),
        h('div', { class: 'grid g2 stack' }, f.name, f.slogan, f.owner, f.phone), f.address, h('div', { class: 'grid g3 stack' }, f.nif, f.ninu, f.rc)),
      h('div', { class: 'card' }, h('h2', null, 'Fiche de vente et impression', h('button', { class: 'btn sm gold', onclick: () => {
        Object.assign(s, { printerModel: 'PT-210', ticketWidth: 58, printMode: 'escpos', escposAccents: 'ascii', escposLogo: true, escposCut: false });
        J.save(); U.toast('Réglages PT-210 appliqués (58 mm, Bluetooth, ESC/POS).', 'ok'); A.render();
      } }, icon('print'), 'Préréglage PT-210')), f.footer, h('div', { class: 'grid g2 stack' }, f.prefix, f.next, f.width, f.mode, f.model, f.acc), pchecks,
        h('div', { class: 'row' }, h('button', { class: 'btn sm light', onclick: () => J.print.printHTML(J.print.ticketHTML(demoSale()), Number(f.width.get())) }, icon('print'), 'Test ticket'), h('button', { class: 'btn sm light', onclick: U.safe(() => J.print.sendEscpos(demoSale())) }, icon('print'), 'Test ESC/POS')),
        h('div', { class: 'alert green', style: { marginTop: '10px' } }, icon('print'), h('span', null, h('b', null, 'PT-210 sur Android : '), '1) Allumez l’imprimante (bouton rond). 2) Réglages du téléphone → Bluetooth → associez « PT-210 » (code 0000 ou 1234). 3) Installez l’application gratuite « RawBT » (Play Store), choisissez l’imprimante PT-210 et le mode 58 mm. 4) Dans JOYAGRI, touchez « Imprimer » sur la fiche : RawBT imprime le ticket.'))),
      h('div', { class: 'card' }, h('h2', null, 'Règles de vente'), h('div', { class: 'grid g2 stack' }, f.maxd, f.days, f.rate, f.loyal), checks),
      h('div', { class: 'row end' }, h('button', { class: 'btn light', onclick: () => U.download('profil-entreprise.json', JSON.stringify({ profile: true, settings: Object.assign({}, s, { nextSlipNo: undefined }) }, null, 2), 'application/json') }, icon('download'), 'Exporter le profil'), h('button', { class: 'btn gold', onclick: save }, icon('save'), 'Enregistrer')));
  };

  /* ================= UTILISATEURS ================= */
  A.screens.utilisateurs = () => {
    const me = A.user;
    const canEdit = (u) => J.isAdmin(me) || u.role !== 'admin';
    const ROLE_INFO = {
      seller: 'Vend, encaisse, voit son stock et sa caisse. Ne voit pas la comptabilité, n’annule pas de fiche, ne supprime rien.',
      owner: 'Voit et gère tout : ventes de tous les vendeurs, stock de tous les points, achats, comptabilité, équipe.',
      admin: 'Installe et corrige le système : tout ce que fait le propriétaire + écritures de correction et plan comptable.',
    };
    /** Fiche complète d'une personne (vendeur, propriétaire ou administrateur). */
    const form = (u, role) => {
      const isNew = !u;
      u = u || {};
      let r = u.role || role || 'seller';
      const f = {
        name: U.field('Nom complet (imprimé sur les fiches)', 'text', u.name), phone: U.field('Téléphone', 'tel', u.phone),
        address: U.field('Adresse', 'text', u.address), idnum: U.field('N° CIN / NIF', 'text', u.idnum),
        birth: U.field('Date de naissance', 'date', u.birth), hired: U.field("Date d'embauche", 'date', u.hired || (isNew ? J.today() : '')),
        job: U.field('Poste', 'text', u.job || (r === 'seller' ? 'Vendeur / vendeuse' : '')),
        point: U.field('Point de service', 'select', u.pointId || J.mainPoint().id, { options: J.db.points.filter((x) => x.active !== false).map((x) => [x.id, x.name]) }),
        salary: U.field('Salaire mensuel', 'money', u.salary), comm: U.field('Commission sur ses ventes (%)', 'number', u.commissionPct || ''),
        emName: U.field("Personne à contacter en cas d'urgence", 'text', u.emName), emPhone: U.field('Téléphone (urgence)', 'tel', u.emPhone),
        note: U.field('Notes', 'textarea', u.note), login: U.field("Nom d'utilisateur", 'text', u.login),
        pw: U.field(isNew ? 'Mot de passe' : 'Nouveau mot de passe (laisser vide pour ne pas changer)', 'password', ''),
      };
      f.login.input.autocapitalize = 'none'; f.pw.input.autocomplete = 'new-password';
      if (!isNew) f.login.input.disabled = true;
      const info = h('p', { class: 'small muted' }, ROLE_INFO[r]);
      const roles = [['seller', 'Vendeur'], ['owner', 'Propriétaire']].concat(J.isAdmin(me) ? [['admin', 'Administrateur']] : []);
      const seg = U.seg(roles, r, (v) => { r = v; info.textContent = ROLE_INFO[v]; }, true);
      const section = (t, ...kids) => h('div', { class: 'fsec' }, h('div', { class: 'fsec-t' }, t), kids);
      U.modal(isNew ? (r === 'seller' ? 'Nouveau vendeur' : r === 'owner' ? 'Compte du propriétaire' : 'Nouvel administrateur') : `Fiche — ${u.name}`, h('div', null,
        section('Identité', f.name, h('div', { class: 'grid g2 stack' }, f.phone, f.idnum), f.address, h('div', { class: 'grid g2 stack' }, f.birth, f.emName), f.emPhone),
        section('Poste', h('div', { class: 'grid g2 stack' }, f.job, f.hired), f.point, h('div', { class: 'grid g2 stack' }, f.salary, f.comm)),
        section('Accès', h('label', { class: 'f' }, 'Rôle'), seg, info, h('div', { class: 'grid g2 stack' }, f.login, f.pw),
          !isNew ? h('p', { class: 'small muted' }, 'L’ancien mot de passe n’est jamais demandé pour en donner un nouveau.') : null),
        section('Notes', f.note)),
      [{ label: 'Annuler', cls: 'light' }, { label: 'Enregistrer', icon: 'check', cls: 'gold', click: () => {
        if (!f.name.get()) throw new Error('Le nom est obligatoire.');
        const data = { name: f.name.get(), phone: f.phone.get(), address: f.address.get(), idnum: f.idnum.get(), birth: f.birth.get(), hired: f.hired.get(), job: f.job.get(),
          pointId: f.point.get(), salary: f.salary.get(), commissionPct: J.parseNum(f.comm.input.value) || 0, emName: f.emName.get(), emPhone: f.emPhone.get(), note: f.note.get() };
        if (isNew) {
          J.createUser(data.name, f.login.get(), r, f.pw.input.value, data);
          J.audit(me, `${J.ROLE_LABEL[r]} ajouté`, data.name);
          if (r === 'owner' && !J.db.settings.owner) J.db.settings.owner = data.name;
        } else {
          const managers = J.db.users.filter((x) => (x.role === 'owner' || x.role === 'admin') && x.active);
          if (u.role !== 'seller' && r === 'seller' && managers.length < 2) throw new Error('Il faut garder au moins un propriétaire ou administrateur actif.');
          Object.assign(u, data, { role: r });
          if (f.pw.input.value) { J.setPassword(u.id, f.pw.input.value); J.audit(me, 'Mot de passe changé', u.name); }
          J.audit(me, 'Fiche modifiée', u.name);
        }
        J.save(); U.toast('Enregistré.', 'ok'); A.render();
      } }], { wide: true, sticky: true });
    };
    const toggle = (u) => {
      if (u.id === me.id) { U.toast('Vous ne pouvez pas désactiver votre propre compte.', 'err'); return; }
      u.active = !u.active; J.audit(me, u.active ? 'Compte réactivé' : 'Compte désactivé', u.name); J.save(); A.render();
    };
    const month = J.monthKey(); const m0 = month + '-01'; const today = J.today();
    const payCommission = (u, due) => {
      let mode = 'cash';
      const amt = U.field('Montant', 'money', due);
      U.modal(`Payer la commission — ${u.name}`, h('div', null, h('p', null, `Commission de ${J.fmtQty(u.commissionPct)} % sur les ventes de ${month.slice(5)}/${month.slice(0, 4)}.`), amt,
        U.seg(J.PAY_MODES.map((x) => [x.id, x.label]), mode, (v) => { mode = v; }, true), h('p', { class: 'small muted' }, 'Enregistrée en charge (compte 6412 Primes et commissions).')),
      [{ label: 'Annuler', cls: 'light' }, { label: 'Payer', icon: 'check', cls: 'gold', click: () => {
        J.addExpense({ category: 'commissions', amount: amt.get(), mode, sellerId: u.id, period: month, description: `Commission ${u.name} ${month.slice(5)}/${month.slice(0, 4)}` }, me);
        U.toast('Commission payée.', 'ok'); A.render();
      } }]);
    };
    const card = (u) => {
      const ms = J.salesReport(m0, today, { sellerId: u.id }); const ds = J.salesReport(today, today, { sellerId: u.id });
      const comm = J.sellerCommission(u, m0, today); const paid = J.commissionsPaid(u, month); const due = Math.max(0, comm - paid);
      const cash = J.currentCash(u);
      const rc = { admin: 'blue', owner: 'gold', seller: '' }[u.role];
      return h('div', { class: 'card person' + (u.active ? '' : ' off') },
        h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, h('span', { class: 'avatar big ' + (u.role !== 'seller' ? 'gold' : '') }, U.initials(u.name)),
          h('div', { style: { flex: 1, minWidth: 0 } }, h('b', { class: 'pname' }, u.name), h('div', { class: 'small muted' }, [u.job, '@' + u.login, u.phone].filter(Boolean).join(' · ')),
            h('div', { class: 'small muted' }, [J.pointName(u.pointId || J.mainPoint().id), u.hired ? 'depuis le ' + J.fmtDate(u.hired) : ''].filter(Boolean).join(' · '))),
          h('div', { class: 'col-end' }, h('span', { class: 'tag ' + rc }, J.ROLE_LABEL[u.role] || u.role), cash ? h('span', { class: 'tag blue' }, 'Caisse ouverte') : null)),
        h('div', { class: 'pstats' }, h('div', null, h('small', null, "Aujourd'hui"), h('b', null, J.fmt(ds.total)), h('small', null, `${ds.count} fiche(s)`)),
          h('div', null, h('small', null, 'Ce mois'), h('b', null, J.fmt(ms.total)), h('small', null, `${ms.count} fiche(s)`)),
          u.commissionPct ? h('div', null, h('small', null, `Commission ${J.fmtQty(u.commissionPct)} %`), h('b', null, J.fmt(due)), h('small', null, paid ? `déjà payé ${J.fmt(paid)}` : 'à payer ce mois'))
            : h('div', null, h('small', null, 'Salaire'), h('b', null, u.salary ? J.fmt(u.salary) : '—'), h('small', null, 'par mois'))),
        h('div', { class: 'row', style: { marginTop: '10px' } },
          canEdit(u) ? h('button', { class: 'btn sm light', onclick: () => form(u) }, icon('edit'), 'Fiche') : null,
          canEdit(u) ? h('button', { class: 'btn sm light', onclick: () => form(u) }, icon('lock'), 'Mot de passe') : null,
          due > 0 ? h('button', { class: 'btn sm soft', onclick: () => payCommission(u, due) }, icon('cash'), 'Payer la commission') : null,
          h('span', { class: 'spacer' }), u.active ? null : h('span', { class: 'tag grey' }, 'Désactivé'),
          u.id !== me.id && canEdit(u) ? h('button', { class: 'btn sm ghost', onclick: () => toggle(u) }, u.active ? 'Désactiver' : 'Réactiver') : null));
    };
    const group = (title, list, empty) => [h('h3', { class: 'sect' }, `${title} (${list.length})`), list.length ? h('div', { class: 'grid g2 stack' }, list.map(card)) : empty];
    const owners = J.db.users.filter((u) => u.role === 'owner');
    const admins = J.db.users.filter((u) => u.role === 'admin');
    const sellers = J.db.users.filter((u) => u.role === 'seller');
    return h('div', null, A.title('Équipe & vendeurs',
      !owners.length ? h('button', { class: 'btn light', onclick: () => form(null, 'owner') }, icon('plus'), 'Compte du propriétaire') : null,
      h('button', { class: 'btn gold', onclick: () => form(null, 'seller') }, icon('plus'), 'Nouveau vendeur')),
      h('div', { class: 'alert blue-a' }, icon('help'), h('span', null, 'Tant qu’il n’y a pas de vendeur, le propriétaire vend avec son propre compte. Chaque vendeur se connecte avec son nom d’utilisateur : son nom est imprimé sur ses fiches et il ne voit que la vente, son stock et sa caisse.')),
      group('Propriétaire', owners, h('div', { class: 'card' }, U.empty('user', 'Créez le compte du propriétaire : il verra tout ce que font les vendeurs.', h('button', { class: 'btn soft', onclick: () => form(null, 'owner') }, icon('plus'), 'Créer le compte du propriétaire')))),
      group('Vendeurs', sellers, h('div', { class: 'card' }, U.empty('users', 'Aucun vendeur pour le moment.', h('button', { class: 'btn soft', onclick: () => form(null, 'seller') }, icon('plus'), 'Ajouter un vendeur')))),
      J.isAdmin(me) || admins.length ? group('Administrateur', admins, null) : null,
      h('div', { class: 'card', style: { marginTop: '14px' } }, h('h2', null, 'Journal des actions'), U.table(['Date', 'Personne', 'Action', 'Détail'], J.db.audit.slice().reverse().slice(0, 80).map((x) => h('tr', null, U.td(J.fmtDateTime(x.date)), U.td(x.user), U.td(x.action), U.td(x.detail))))));
  };

  /* ================= SAUVEGARDE ================= */
  A.screens.sauvegarde = () => {
    const owner = J.isOwner(A.user);
    const autos = h('div', { class: 'list' }, h('p', { class: 'muted' }, 'Chargement…'));
    J.listAutoBackups().then((keys) => {
      autos.innerHTML = '';
      if (!keys.length) autos.appendChild(h('p', { class: 'muted' }, 'Aucune sauvegarde automatique pour le moment.'));
      keys.forEach((k) => autos.appendChild(h('div', { class: 'item' }, h('span', { class: 'avatar' }, icon('save')), h('div', { class: 'main' }, h('b', null, 'Sauvegarde du ' + J.fmtDate(k.slice(7)))),
        owner ? h('button', { class: 'btn sm light', onclick: U.safe(async () => {
          if (!(await U.confirm('Revenir à cette sauvegarde ?', `Les données reviendront à l'état du ${J.fmtDate(k.slice(7))}. Exportez d'abord une sauvegarde actuelle si nécessaire.`, 'Restaurer', 'danger'))) return;
          await J.replaceDB(JSON.parse(await J.getAutoBackup(k))); A.user = null; A.render();
        }) }, 'Restaurer') : null)));
    });
    const last = J.db.lastExport;
    const old = !last || J.daysBetween(J.dayKey(last), J.today()) > 7;
    return h('div', null, A.title('Sauvegarde'),
      old ? h('div', { class: 'alert', style: { marginBottom: '12px' } }, icon('alert'), last ? `Dernière sauvegarde exportée le ${J.fmtDate(last)} : pensez à en faire une nouvelle.` : 'Aucune sauvegarde exportée pour le moment.') : null,
      h('div', { class: 'grid g2 stack' },
        h('div', { class: 'card' }, h('h2', null, 'Exporter'), h('p', { class: 'muted small' }, 'Crée un fichier avec toutes les données (fiches, clients, stock, comptabilité). Gardez-le sur une clé USB, sur le PC ou envoyez-le-vous par e-mail.'),
          h('button', { class: 'btn xl gold block', onclick: A.exportBackup }, icon('download'), 'Exporter une sauvegarde'),
          h('button', { class: 'btn light block', style: { marginTop: '8px' }, onclick: () => U.download('fiches-de-vente.csv', U.csv([['N°', 'Date', 'Client', 'Vendeur', 'Total HTG', 'Payé HTG', 'Reste HTG', 'Statut']].concat(J.db.sales.filter((s) => s.type === 'vente').map((s) => [s.no, J.fmtDateTime(s.date), s.client.name, s.sellerName, J.fromC(s.total), J.fromC(J.salePaid(s)), J.fromC(J.saleRest(s)), J.PAY_STATUS_LABEL[J.payStatus(s)]]))), 'text/csv') }, icon('download'), 'Exporter les fiches (Excel / CSV)')),
        owner ? h('div', { class: 'card' }, h('h2', null, 'Restaurer'), h('p', { class: 'muted small' }, 'Remplace les données de cet appareil par celles d’un fichier de sauvegarde (par exemple pour passer du téléphone au PC).'),
          h('button', { class: 'btn xl light block', onclick: A.importFile }, icon('upload'), 'Importer un fichier')) : null),
      h('div', { class: 'card', style: { marginTop: '12px' } }, h('h2', null, 'Sauvegardes automatiques (14 derniers jours)'), h('p', { class: 'muted small' }, root.JoyNative ? 'Une copie est aussi écrite chaque jour dans Documents/JOYAGRI.' : 'Une copie est gardée chaque jour sur cet appareil. Sur la version Windows / Android, une copie est aussi écrite dans Documents/JOYAGRI.'), autos),
      owner && !J.db.sales.length && J.loadDemo ? h('div', { class: 'card', style: { marginTop: '12px' } }, h('h2', null, 'Données d’exemple'), h('p', { class: 'muted small' }, 'Pour s’entraîner seulement : ajoute des produits, services, clients et ventes fictifs. À ne pas utiliser sur l’appareil de production.'),
        h('button', { class: 'btn light', onclick: U.safe(async () => { if (await U.confirm('Charger des données d’exemple ?', 'Des données fictives seront ajoutées.', 'Charger')) { J.loadDemo(A.user); U.toast('Données d’exemple chargées.', 'ok'); A.go('accueil'); } }) }, 'Charger les données d’exemple')) : null);
  };
})(window);
