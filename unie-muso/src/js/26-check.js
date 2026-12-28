/* =========================================================================
   Contrôle des données : lecture seule. Vérifie les fiches de cet appareil, puis les compare une à une avec le serveur.
   Rien n'est corrigé ici : la personne voit ce qui ne va pas et décide.
   ========================================================================= */
const CHECK = { busy: false, res: null };
const CHECK_MONEY = { cotisations: (r) => num(r.verte) + num(r.rouge), amendes_paid: (r) => num(r.montant), depenses: (r) => num(r.montant), prets: (r) => num(r.capital), paiements: (r) => num(r.montant), transferts: (r) => num(r.montant), dons: (r) => num(r.montant) };
const CHECK_NAMES = { members: ['Membres', 'Manm yo'], cotisations: ['Cotisations', 'Kotizasyon'], amendes_paid: ['Amendes payées', 'Amand ki peye'], prets: ['Prêts', 'Prè'], paiements: ['Remboursements', 'Ranbousman'], absences: ['Présences', 'Prezans'], depenses: ['Dépenses', 'Depans'], transferts: ['Transferts', 'Transfè'], dons: ['Dons', 'Don'], inscriptions: ['Inscriptions', 'Enskripsyon'] };
const checkName = (t2) => L2(...CHECK_NAMES[t2]);
function checkLocal() {
  const bad = []; const say = (fr, kr) => bad.push(L2(fr, kr)); const codes = new Set(); const names = {};
  DB.members.forEach((m) => {
    if (!m.code) say('Un membre sans code.', 'Yon manm san kòd.'); else if (codes.has(m.code)) say('Le code ' + m.code + ' est donné deux fois.', 'Kòd ' + m.code + ' parèt de fwa.');
    codes.add(m.code); if (!isBlankMember(m) && !m.nom) say(m.code + ' : le nom manque.', m.code + ': non an manke.');
    const n = memberName(m).toLowerCase(); if (m.nom && names[n]) say(memberName(m) + ' existe sous deux codes : ' + names[n] + ' et ' + m.code + '.', memberName(m) + ' gen de kòd: ' + names[n] + ' ak ' + m.code + '.'); names[n] = m.code;
  });
  Object.keys(CHECK_NAMES).forEach((t2) => {
    if (t2 === 'members') return; const ids = new Set(); let who = 0; let sum0 = 0; let day = 0; let twice = 0;
    localRows(t2).forEach((r) => {
      if (ids.has(r.id)) twice++; ids.add(r.id); if (r.code && !codes.has(r.code)) who++;
      const f = CHECK_MONEY[t2]; if (f) { const v = f(r.d); if (!isFinite(v) || v < 0) sum0++; }
      if (r.d.date !== undefined) { const d = parseD(r.d.date); if (!d || isNaN(d) || daysBetween(today(), d) > 0) day++; }
    });
    const N = checkName(t2);
    if (who) say(N + ' : ' + who + ' ligne(s) pour un membre inconnu.', N + ': ' + who + ' liy pou yon manm ki pa nan lis la.');
    if (sum0) say(N + ' : ' + sum0 + ' montant(s) impossible(s).', N + ': ' + sum0 + ' montan ki pa posib.');
    if (day) say(N + ' : ' + day + ' date(s) absente(s) ou future(s).', N + ': ' + day + ' dat ki manke oswa ki poko rive.');
    if (twice) say(N + ' : ' + twice + ' ligne(s) en double.', N + ': ' + twice + ' liy ki parèt de fwa.');
  });
  const off = buildJournal().filter((e) => Math.abs(sum(e.lines, (l) => num(l.d)) - sum(e.lines, (l) => num(l.c))) > 0.01).length;
  if (off) say(off + ' écriture(s) comptable(s) non équilibrée(s).', off + ' ekriti kontab ki pa balanse.');
  return bad;
}
async function compareServer() {
  const bad = []; const rows = []; const src = { source: 'server' };
  for (const t2 of Object.keys(CHECK_NAMES)) {
    const snap = await withTimeout(rowCol(t2).get(src), 60000); const all = snap.docs.map(rowDoc); const N = checkName(t2);
    const odd = all.filter((x) => isForeignRow(t2, x)).length; const S = new Map(all.filter((x) => !x.del && !isForeignRow(t2, x)).map((x) => [x.id, x.d])); const H = new Map(localRows(t2).map((r) => [r.id, r.d]));
    const miss = [...S.keys()].filter((id) => !H.has(id)).length; const extra = [...H.keys()].filter((id) => !S.has(id)).length;
    const diff = [...H.keys()].filter((id) => S.has(id) && !(sameHash(rowHash(t2, H.get(id)), rowHash(t2, S.get(id))) && sameHash(rowHash(t2, S.get(id)), rowHash(t2, H.get(id))))).length;
    const f = CHECK_MONEY[t2]; const a = f ? round2(sum([...H.values()], f)) : 0; const b = f ? round2(sum([...S.values()], f)) : 0;
    if (odd) bad.push(L2(N + ' : ' + odd + ' document(s) ajouté(s) hors de l’application sur le site Firebase. Ils sont ignorés.', N + ': ' + odd + ' dokiman ki pa soti nan aplikasyon an, sou sit Firebase la. Aplikasyon an pa pran yo.'));
    if (miss || extra || diff) bad.push(L2(N + ' : ' + miss + ' absente(s) d’ici, ' + extra + ' absente(s) du serveur, ' + diff + ' différente(s).', N + ': ' + miss + ' manke isit, ' + extra + ' manke sou sèvè a, ' + diff + ' pa menm.'));
    rows.push({ N, here: H.size, srv: S.size, a, b, f: !!f, ok: !miss && !extra && !diff });
  }
  return { bad, rows };
}
function checkKept() { return store.get(LOST_KEY, []).filter(Boolean); }
function checkHTML() {
  const r = CHECK.res; if (!r) return '';
  const all = r.local.concat(r.srv ? r.srv.bad : []); const cell = (n, v, f) => n + (f ? '<br><small>' + fmt(v) + '</small>' : '');
  return '<p class="asm ' + (all.length ? 'no' : 'wi') + '" role="status">' + ic(all.length ? 'warn' : 'check') + '<span>' + (all.length ? L2(all.length + ' point(s) à regarder', all.length + ' bagay pou gade') : r.srv ? L2('Tout est bon : cet appareil et le serveur sont identiques.', 'Tout bon: aparèy sa a ak sèvè a gen menm done.') : L2('Cet appareil est bon. Le serveur n’a pas été vérifié (pas d’Internet).', 'Aparèy sa a bon. Sèvè a poko verifye (pa gen Entènèt).')) + '</span></p>' +
    (all.length ? '<ul>' + all.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
    (r.srv ? table(['', [L2('Ici', 'Isit'), 'n'], [L2('Serveur', 'Sèvè'), 'n']], r.srv.rows.map((x) => '<tr><td>' + (x.ok ? '' : '⚠ ') + x.N + '</td><td class="n">' + cell(x.here, x.a, x.f) + '</td><td class="n">' + cell(x.srv, x.b, x.f) + '</td></tr>')) : '') +
    '<p class="muted">' + L2('Vérifié le ', 'Verifye ') + esc(fmtDT(r.at)) + '</p>';
}
/* Copie d'une fiche retirée : seulement les champs présents, jamais leur contenu privé */
function checkKeptHTML() {
  const l = checkKept(); if (!l.length) return '';
  return '<details><summary>' + L2('Fiches retirées par la réparation : ', 'Fich reparasyon an te retire: ') + l.length + '</summary><ul>' + l.map((m) => { const k = Object.keys(m).filter((x) => m[x] !== '' && m[x] !== undefined && typeof m[x] !== 'boolean' && x !== 'portal_password'); return '<li>' + L2('Champs remplis : ', 'Sa ki te ladan l: ') + (esc(k.join(', ')) || L2('rien', 'anyen')) + '</li>'; }).join('') + '</ul></details>';
}
function checkPanel() {
  if (!canEdit()) return '';
  return panel(L2('Contrôle des données', 'Kontwòl done yo'), '<p style="margin-top:0">' + L2('Vérifie chaque membre et chaque montant, puis compare avec le serveur. Rien n’est modifié.', 'Li verifye chak manm ak chak montan, epi li konpare ak sèvè a. Li pa chanje anyen.') + '</p><button class="btn btn-accent" data-act="checkRun"' + (CHECK.busy ? ' disabled' : '') + '>' + (CHECK.busy ? L2('Vérification…', 'M ap verifye…') : L2('Vérifier maintenant', 'Verifye kounye a')) + '</button>' + checkHTML() + checkKeptHTML());
}
ACTIONS.checkRun = async () => {
  if (CHECK.busy || !canEdit()) return; CHECK.busy = true; render(); const res = { at: new Date().toISOString(), local: [], srv: null };
  try { res.local = checkLocal(); if (ONLINE.who && navigator.onLine && isFull()) res.srv = await compareServer(); } catch (e) { console.error('[UNIE-MUSO] contrôle', e); res.local.push(L2('La vérification du serveur n’a pas abouti. Réessayez avec Internet.', 'Verifikasyon sèvè a pa fini. Eseye ankò ak Entènèt.')); }
  CHECK.busy = false; CHECK.res = res; if (STATE.page === 'sauvegarde') render();
};
