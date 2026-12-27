/* =========================================================================
   Un tableau trop large pour l'écran devient une liste de fiches.
   Ici on marque les cellules (titre, montant, détails) et on choisit la
   présentation ; la mise en page est dans styles.css, à l'écran seulement.
   L'impression ne change pas.
   ========================================================================= */
const CARD_TITLE = ['Membre', 'Bénéficiaire', 'Donateur / bénéficiaire', 'Libellé', 'Intitulé', 'Désignation', 'Nom complet', 'Échéance'];
const CARD_VALUE = ['Total à verser', 'Somme max', 'Mensualité', 'Reste', 'Total', 'Montant', 'Solde', 'Versé'];
/* Ces mots n'apprennent rien à côté de leur valeur : ils ne sont pas répétés sur chaque fiche */
const CARD_PLAIN = ['Date', 'Mode', 'Statut', 'Type', 'Total', 'Montant'];
const CARD_COLS = 5; // à partir de 5 colonnes, toujours des fiches sur téléphone
function cardTables(root) {
  if (!root) return;
  nameFields(root); markCards(root); fitTables(root);
  // Deuxième passage une fois la page en place (et traduite)
  requestAnimationFrame(() => fitTables(root));
}
/* Aucun montant ne doit sortir de l'écran : on serre le tableau, puis on lui donne toute la largeur, puis on passe en fiches */
function fitTables(root) {
  const phone = window.innerWidth <= 700;
  root.querySelectorAll('table.tbl').forEach((tb) => tb.classList.remove('kk', 'cx')); root.querySelectorAll('.grid-2-1[data-fit]').forEach((g) => { g.classList.remove('one'); delete g.dataset.fit; });
  root.querySelectorAll('table.tbl').forEach((tb) => {
    const box = tb.parentNode; if (!box.clientWidth) return;
    const grid = tb.closest('.grid-2-1'); const over = () => box.scrollWidth > box.clientWidth + 1;
    const canCard = () => { if (!tb.classList.contains('k')) markOne(tb); return tb.classList.contains('k'); };
    if (phone) { if ((tb.classList.contains('k') || over()) && canCard()) tb.classList.add('kk'); return; }
    if (!over()) return;
    tb.classList.add('cx'); if (!over()) return;
    if (grid && !grid.classList.contains('one')) { grid.classList.add('one'); grid.dataset.fit = '1'; if (!over()) return; }
    if (canCard()) tb.classList.add('kk');
  });
}
{ let wait = 0; window.addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { const c = document.getElementById('content'); if (c) fitTables(c); }, 150); }); }
/* Un champ sans étiquette reliée : le lecteur d'écran doit quand même dire à quoi il sert */
function nameFields(root) {
  root.querySelectorAll('select,textarea,input:not([type=hidden]):not([type=file])').forEach((f) => {
    if (f.hasAttribute('aria-label') || (f.labels && f.labels.length)) return;
    const near = f.closest('.field') && f.closest('.field').querySelector('label'); const prev = f.previousElementSibling || f.previousSibling;
    const cell = f.closest('td'); const head = cell && cell.closest('table').tHead && cell.closest('table').tHead.rows[0].cells[cell.cellIndex];
    const txt = (near && near.textContent) || (head && head.textContent) || f.placeholder || (f.type === 'date' && prev && prev.textContent) || (f.tagName === 'SELECT' && f.options[0] && f.options[0].text) || (prev && prev.textContent) || L2('À remplir', 'Pou ranpli');
    f.setAttribute('aria-label', txt.trim().slice(0, 80));
  });
}
function markCards(root) {
  root.querySelectorAll('table.tbl').forEach((tb) => { if (tb.querySelectorAll('thead th').length >= CARD_COLS) markOne(tb); });
}
function markOne(tb) {
  if (tb.classList.contains('k') || tb.closest('.dmr') || tb.querySelector('td[rowspan]')) return;
  const heads = [...tb.querySelectorAll('thead th')].map((h) => { if (h.dataset.h === undefined) h.dataset.h = h.textContent.trim(); return h.dataset.h; });
  if (!heads.length) return;
  const pick = (names) => { const n = names.find((x) => heads.includes(x)); return n ? heads.indexOf(n) : -1; };
  let ti = pick(CARD_TITLE); if (ti < 0) ti = heads.findIndex(Boolean); const vi = pick(CARD_VALUE);
  tb.classList.add('k');
  tb.querySelectorAll('tbody tr, tfoot tr').forEach((tr) => {
    const foot = tr.parentNode.tagName === 'TFOOT'; let col = 0, titled = false;
    [...tr.cells].forEach((td) => {
      const i = col, span = td.colSpan; col += span; const txt = td.textContent.trim(); const check = td.querySelector('input[type=checkbox]');
      if (td.classList.contains('act')) { if (!td.children.length) td.classList.add('k-z'); return; }
      const label = CARD_PLAIN.includes(heads[i]) ? '' : currentLang() === 'kr' ? krText(heads[i] || '') : heads[i] || '';
      if (check && !heads[i]) td.classList.add('k-c');
      else if (!foot && span >= heads.length - 1) td.classList.add('k-f');
      else if (foot ? !titled && txt : i === ti) { td.classList.add('k-t'); titled = true; }
      else if (!txt && !check && !td.querySelector('button,select,input,img')) td.classList.add('k-z');
      else if (i === vi) { td.classList.add('k-v'); td.dataset.l = label; }
      else { td.classList.add('k-o'); td.dataset.l = label; }
    });
    cardMenu(tr);
  });
}
/* Plusieurs boutons sur une ligne : rangés derrière « ⋯ » pour garder une liste courte */
function cardMenu(tr) {
  const act = tr.querySelector('td.act'); if (!act || act.querySelectorAll('button').length < 2) return;
  const td = document.createElement('td'); td.className = 'k-m';
  td.innerHTML = '<button type="button" aria-expanded="false" aria-label="' + L2('Actions', 'Sa w ka fè') + '"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg></button>'; tr.append(td); tr.classList.add('k-has');
  td.firstChild.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); td.firstChild.setAttribute('aria-expanded', tr.classList.toggle('op')); });
}

/* Les onglets défilent sur téléphone : l'onglet ouvert reste toujours visible, et le bord s'estompe s'il y en a d'autres */
function showTab() {
  // Sur ordinateur, la page ouverte reste visible dans le menu
  const nav = document.querySelector('.sb-link.active'); let bar0 = nav && nav.parentElement; while (bar0 && !/auto|scroll/.test(getComputedStyle(bar0).overflowY)) bar0 = bar0.parentElement;
  if (bar0 && bar0 !== document.documentElement && bar0 !== document.body) { const r = nav.getBoundingClientRect(), q = bar0.getBoundingClientRect(); if (r.bottom > q.bottom || r.top < q.top) bar0.scrollTop += r.top - q.top - q.height / 2; }
  document.querySelectorAll('#content .tabs').forEach((bar) => {
    const edge = () => { bar.classList.toggle('mo-r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4); bar.classList.toggle('mo-l', bar.scrollLeft > 4); };
    const on = bar.querySelector('.on'); if (on) bar.scrollLeft = Math.max(0, on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2);
    bar.addEventListener('scroll', edge, { passive: true }); edge();
  });
}
