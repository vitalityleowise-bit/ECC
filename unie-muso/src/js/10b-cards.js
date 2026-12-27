/* =========================================================================
   Téléphone : un tableau trop large devient une liste de fiches.
   Ici on marque seulement les cellules (titre, montant, détails) ; la mise en
   page est dans styles.css, à l'écran et sous 700 px. L'impression ne change pas.
   ========================================================================= */
const CARD_TITLE = ['Membre', 'Bénéficiaire', 'Donateur / bénéficiaire', 'Libellé', 'Intitulé', 'Désignation', 'Nom complet', 'Échéance'];
const CARD_VALUE = ['Total à verser', 'Somme max', 'Mensualité', 'Reste', 'Total', 'Montant', 'Solde', 'Versé'];
/* Ces mots n'apprennent rien à côté de leur valeur : ils ne sont pas répétés sur chaque fiche */
const CARD_PLAIN = ['Date', 'Mode', 'Statut', 'Type', 'Total', 'Montant'];
const CARD_COLS = 5; // à partir de 5 colonnes, un téléphone coupe le tableau
function cardTables(root) {
  if (!root) return;
  markCards(root);
  // Deuxième passage une fois la page en place (et traduite) : un petit tableau peut aussi dépasser l'écran
  if (window.innerWidth <= 700) requestAnimationFrame(() => markCards(root));
}
function markCards(root) {
  root.querySelectorAll('table.tbl').forEach((tb) => {
    if (tb.classList.contains('k') || tb.closest('.dmr') || tb.querySelector('td[rowspan]')) return;
    const heads = [...tb.querySelectorAll('thead th')].map((h) => { if (h.dataset.h === undefined) h.dataset.h = h.textContent.trim(); return h.dataset.h; });
    const box = tb.parentNode; if (heads.length < CARD_COLS && !(window.innerWidth <= 700 && box.scrollWidth > box.clientWidth + 1)) return;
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
  document.querySelectorAll('#content .tabs').forEach((bar) => {
    const edge = () => { bar.classList.toggle('mo-r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4); bar.classList.toggle('mo-l', bar.scrollLeft > 4); };
    const on = bar.querySelector('.on'); if (on) bar.scrollLeft = Math.max(0, on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2);
    bar.addEventListener('scroll', edge, { passive: true }); edge();
  });
}
