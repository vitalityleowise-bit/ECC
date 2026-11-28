/* JOYAGRI — Guide d'utilisation intégré (adapté au rôle de la personne connectée). */
(function (root) {
  'use strict';
  const J = root.J;
  const U = J.ui;
  const A = J.app;
  const { h, icon } = U;

  const steps = (arr) => h('ol', { class: 'gsteps' }, arr.map((x) => h('li', null, x)));
  const tip = (t) => h('div', { class: 'gtip' }, icon('help'), h('span', null, t));
  const sec = (ic, title, sub, body, open) => h('details', { class: 'gsec', open: open ? 'open' : null },
    h('summary', null, h('span', { class: 'gic' }, icon(ic)), h('span', { class: 'gtt' }, h('b', null, title), h('small', null, sub)), icon('back', 'gch')), h('div', { class: 'gbody' }, body));

  A.screens.guide = () => {
    const u = A.user;
    const owner = J.isOwner(u);
    const s = J.db.settings;
    /* ---------- Liste de démarrage (statut réel) ---------- */
    const checks = [
      ['Informations de l’entreprise (nom, adresse, téléphone, NIF)', !!(s.address && s.phone && s.nif), 'parametres'],
      ['Compte du propriétaire créé', J.db.users.some((x) => x.role === 'owner'), 'utilisateurs'],
      ['Catalogue : produits de crème glacée (prix de gros et de détail)', J.db.products.length > 0, 'catalogue'],
      ['Catalogue : services agricoles (unité, prix, coût)', J.db.services.length > 0, 'catalogue?tab=service'],
      ['Points de service (si plusieurs lieux de vente)', J.db.points.length > 1, 'points'],
      ['Vendeurs (si le propriétaire ne vend pas seul)', J.db.users.some((x) => x.role === 'seller'), 'utilisateurs'],
      ["Bilan d'ouverture validé (biens, stock, argent, dettes)", !!J.db.opening.done, 'compta?tab=ouverture'],
      ['Imprimante réglée (PT-210 : Paramètres → Préréglage PT-210)', s.printMode === 'escpos', 'parametres'],
      ['Première sauvegarde exportée', !!J.db.lastExport, 'sauvegarde'],
    ];
    const done = checks.filter((c) => c[1]).length;
    const start = owner ? h('div', { class: 'card gstart' }, h('h2', null, 'Mise en route', h('span', { class: 'tag ' + (done === checks.length ? '' : 'blue') }, `${done} / ${checks.length}`)),
      h('div', { class: 'gprog' }, h('i', { style: { width: `${Math.round((done / checks.length) * 100)}%` } })),
      h('div', { class: 'list' }, checks.map(([t, ok, r]) => h('a', { class: 'item gchk' + (ok ? ' ok' : ''), href: '#/' + r }, h('span', { class: 'ck' }, icon(ok ? 'check' : 'plus')), h('div', { class: 'main' }, h('b', null, t)), icon('back', 'flip'))))) : null;

    const sales = [
      sec('cart', 'Faire une vente', 'Fiche de vente, client, gros ou détail', [
        steps(['Touchez « Nouvelle vente » (ou le bouton rond du bas sur téléphone).', 'Choisissez le client, ou laissez « Client de passage » pour une vente rapide payée tout de suite.',
          'Touchez les produits (onglet Crème glacée) ou les services (onglet Services agricoles). Pour un service : quantité, date, lieu et coût engagé.',
          'Le prix de GROS s’applique tout seul à un client grossiste ou dès la quantité minimale. La raison est affichée sur la ligne.',
          'Choisissez « Payé en entier », « Partiel » ou « Tout à crédit », puis le mode : Cash, MonCash, NatCash, Virement, Chèque.',
          'En cash, tapez le montant reçu : la monnaie à rendre s’affiche.', 'Touchez « Valider » : la fiche est numérotée, le stock baisse et la comptabilité se fait toute seule.']),
        tip('Le crédit et le paiement partiel demandent un client enregistré (pas « client de passage »).')], true),
      sec('gift', 'Bonus et réductions', 'Unités offertes, remises en % ou en gourdes', [
        h('p', null, h('b', null, 'Bonus (bonis) : '), 'sur une ligne, touchez « Bonus » et indiquez les unités offertes. Le client les reçoit gratuitement : elles sortent du stock, ne sont pas facturées, et leur coût est suivi en charge (compte 6234).'),
        h('p', null, h('b', null, 'Réduction : '), 'sur une ligne ou sur toute la fiche, en % ou en gourdes. Un vendeur est limité au maximum fixé dans Paramètres.')]),
      sec('print', 'Imprimer et partager la fiche', 'PT-210, facture A5/A4, WhatsApp', [
        steps(['Allumez la PT-210 et associez-la en Bluetooth au téléphone (code 0000 ou 1234).', 'Installez l’application gratuite RawBT (Play Store), choisissez la PT-210 et le papier 58 mm.',
          'Dans JOYAGRI : Paramètres → « Préréglage PT-210 », puis « Test ESC/POS ».', 'Après une vente, touchez « Imprimer » : le ticket sort sur la PT-210.']),
        h('p', null, 'Vous pouvez aussi imprimer une facture A5 ou A4, envoyer la fiche par WhatsApp (texte) ou partager une image de la fiche.')]),
      sec('clock', 'Crédits clients', 'Encaisser plus tard, rappels WhatsApp', [
        steps(['Ouvrez « Crédits clients » : chaque client avec le montant dû et depuis combien de jours.', 'Touchez un client puis « Encaisser » sur la fiche concernée (tout, moitié ou un autre montant).', '« Rappel WhatsApp » prépare un message poli avec le détail des montants.'])]),
      sec('cash', 'Ma caisse', 'Ouverture, clôture, écart', [
        steps(['Le matin : « Ma caisse » → comptez l’argent présent → « Ouvrir la caisse ».', 'Pendant la journée, les ventes et encaissements en cash s’ajoutent tout seuls.', 'Le soir : comptez les billets et pièces → l’application calcule l’écart → « Fermer la caisse ».']),
        tip('Chaque vendeur a sa propre caisse. MonCash, NatCash, virements et chèques ne passent pas par la caisse.')]),
    ];
    const manage = [
      sec('pin', 'Points de service et stock', 'Un stock par lieu de vente, transferts, ruptures', [
        steps(['« Points de service » → « Nouveau point » (ex. Point Marché).', 'Les achats arrivent dans un point (souvent le principal).', '« Approvisionner » ou « Transfert » déplace la marchandise d’un point à l’autre (sans écriture comptable).',
          'Chaque vendeur vend depuis le stock de SON point. Le propriétaire voit tous les points : rouge = rupture, orange = stock bas.', 'Inventaire : Stock → Inventaire → choisissez le point → saisissez les quantités comptées → les écarts passent en comptabilité.'])]),
      sec('truck', 'Achats et frais de transport', 'Le stock monte, le transport va en charge', [
        steps(['« Achats & fournisseurs » → « Nouvel achat » : fournisseur, produits, quantités, coûts.', 'Payé, partiel ou à crédit chez le fournisseur ; photo de la pièce justificative.',
          'Frais de transport : saisissez le montant et qui l’a payé. Il est passé en CHARGE (6241 Transport) et n’augmente PAS la valeur du stock.']),
        tip('Le coût moyen des glaces reste le prix du fournisseur : vos marges ne sont pas faussées par le transport.')]),
      sec('users', 'Équipe, vendeurs et commissions', 'Fiche complète, rôles, commission', [
        steps(['« Équipe & vendeurs » → « Nouveau vendeur » : identité, CIN/NIF, poste, date d’embauche, point de service, salaire, commission, contact d’urgence.',
          'Donnez-lui un nom d’utilisateur et un mot de passe. Il se connecte avec son propre compte : son nom est imprimé sur ses fiches.',
          'Tant qu’il n’y a pas de vendeur, le propriétaire vend avec son propre compte.', 'Commission : le montant dû du mois s’affiche sur sa carte ; « Payer la commission » l’enregistre en charge (6412).']),
        U.table(['Rôle', 'Ce qu’il peut faire'], [
          ['Administrateur', 'Tout, plus les écritures de correction et le plan comptable. C’est l’installateur / le comptable.'],
          ['Propriétaire', 'Voit et gère tout : ventes de tous les vendeurs, stock de tous les points, achats, comptabilité, équipe. Annule les fiches.'],
          ['Vendeur', 'Vente, ses fiches, clients, crédits, son stock, sa caisse. Ne voit pas la comptabilité, n’annule rien, ne supprime rien.']].map(([a, b]) => h('tr', null, U.td(h('b', null, a)), U.td(b))))]),
      sec('book', 'Comptabilité', 'Bilan, balance, état des résultats, amortissements', [
        h('p', null, 'Tout est automatique : chaque vente, encaissement, achat, dépense, perte et amortissement crée son écriture équilibrée (Débit = Crédit).'),
        U.table(['Onglet', 'À quoi il sert'], [
          ['Vue d’ensemble', 'Actifs, passifs, capitaux propres, résultat, trésorerie en un coup d’œil.'], ['Actifs / Passifs / Capitaux propres', 'Le détail de chaque partie du bilan.'],
          ['Bilan', 'Actifs à gauche, passifs et capitaux propres à droite, à une date.'], ['Balance de vérification', 'Soldes de tous les comptes ; Débit = Crédit.'],
          ['État des résultats', 'Revenus − coût des ventes − charges − amortissements = résultat net ; par activité.'], ['Revenus & dépenses', 'Revenus calculés automatiquement ; saisie et liste des dépenses.'],
          ['Amortissements', 'Registre des biens, tableau d’amortissement linéaire, achat ou sortie d’un bien.']].map(([a, b]) => h('tr', null, U.td(h('b', null, a)), U.td(b)))),
        tip('Une fiche annulée ne compte plus nulle part (revenus, caisse, stock), mais reste visible avec la mention ANNULÉE.'),
        h('p', null, h('b', null, 'Commencer : '), 'Comptabilité → Outils → « Bilan d’ouverture » : biens déjà achetés (installation solaire, congélateurs, glacières…), stock de départ, argent en caisse/banque/MonCash, dettes et créances. Le capital est calculé tout seul.')]),
      sec('save', 'Sauvegarde', 'Ne rien perdre', [
        steps(['Une copie automatique est faite chaque jour sur l’appareil (14 jours gardés).', 'Chaque semaine : « Sauvegarde » → « Exporter une sauvegarde » et gardez le fichier sur une clé USB ou par e-mail.', 'Pour passer du téléphone au PC : exportez sur l’un, « Importer un fichier » sur l’autre.'])]),
    ];
    const faq = sec('help', 'Questions fréquentes', 'Mot de passe, erreurs, annulation', [
      h('p', null, h('b', null, 'Mot de passe oublié ? '), 'Le propriétaire (ou l’administrateur) en donne un nouveau dans « Équipe & vendeurs ». L’ancien n’est jamais demandé.'),
      h('p', null, h('b', null, 'Erreur sur une fiche ? '), 'Le propriétaire l’annule avec un motif (la fiche reste dans l’historique), puis on refait la bonne.'),
      h('p', null, h('b', null, 'Erreur dans la comptabilité ? '), 'L’administrateur passe une « Écriture de correction » (Comptabilité → Journal). Elle doit être équilibrée et elle est tracée.'),
      h('p', null, h('b', null, 'Après 5 mots de passe faux ? '), 'L’écran se bloque 30 secondes pour protéger le compte.')]);
    return h('div', null, A.title('Guide d’utilisation', h('span', { class: 'tag ' + ({ admin: 'blue', owner: 'gold', seller: '' }[u.role]) }, 'Vous êtes : ' + (J.ROLE_LABEL[u.role] || u.role))),
      h('div', { class: 'ghero' }, h('img', { src: A.logo(), alt: '' }), h('div', null, h('b', null, `Bienvenue dans ${s.name}`), h('p', null, owner ? 'Suivez la mise en route, puis ouvrez chaque rubrique : tout est expliqué étape par étape.' : 'Voici tout ce qu’il faut savoir pour vendre, encaisser et tenir votre caisse.'))),
      start, h('h3', { class: 'sect' }, 'La vente'), h('div', { class: 'gwrap' }, sales),
      owner ? [h('h3', { class: 'sect' }, 'La gestion'), h('div', { class: 'gwrap' }, manage)] : null,
      h('h3', { class: 'sect' }, 'Aide'), h('div', { class: 'gwrap' }, faq));
  };
})(window);
