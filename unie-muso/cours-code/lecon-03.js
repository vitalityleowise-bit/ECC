// Leçon 03 (module M0) — Le navigateur et ses outils (F12). Données fictives uniquement.
const L = (s) => s.replace(/^\n/, '').replace(/\n$/, '').split('\n');

const CARTE = L(`
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Carte de membre</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>MUSO Lespwa</h1>
  <h2>Marie Joseph</h2>
  <p>Code : M001</p>
  <p>Épargne : 6 000 HTG</p>
</body>
</html>
`);

module.exports = {
  num: '03',
  title: 'Le navigateur et ses outils (F12)',
  scenes: [
    { kind: 'title', chap: 'Introduction', title: 'Voir sous le capot', sub: 'Leçon 03 · Le navigateur et ses outils (F12)', steps: [
      { say: "Bonjour, et bienvenue dans la leçon trois." },
      { say: "Vous utilisez un navigateur tous les jours, pour WhatsApp Web, pour Facebook, pour chercher sur Google. Mais savez-vous ce qu'il fait vraiment ?" },
      { say: "Aujourd'hui, vous allez découvrir que le navigateur cache une boîte à outils complète pour les programmeurs. On l'ouvre avec une seule touche : F12." },
      { say: "À la fin de cette leçon, vous saurez inspecter n'importe quelle page, utiliser la console, et voir votre site comme sur un téléphone." },
    ] },

    { kind: 'slide', chap: 'Le navigateur', title: 'Le navigateur : un traducteur', bullets: [
      ['Il reçoit', 'des fichiers texte : .html, .css, .js, et des images'],
      ['Il lit', 'le HTML (structure), le CSS (style), le JavaScript (action)'],
      ['Il dessine', 'la page que vous voyez à l’écran'],
      ['Les principaux', 'Chrome, Edge, Firefox, Safari — gratuits'],
    ], steps: [
      { b: 1, say: "Le navigateur est un traducteur. Il reçoit des fichiers texte : du HTML, du CSS, du JavaScript, et des images." },
      { b: 2, say: "Il lit le HTML pour connaître la structure, le CSS pour le style, et le JavaScript pour les actions. Vous reconnaissez la maison de la leçon sur le HTML : les murs, la peinture, l'électricité." },
      { b: 3, say: "Puis il dessine la page à l'écran, en une fraction de seconde." },
      { b: 4, say: "Les principaux navigateurs sont Chrome, Edge, Firefox et Safari. Dans ce cours, nous utilisons Chrome, mais Edge a exactement les mêmes outils." },
    ] },

    { kind: 'slide', chap: 'Le navigateur', title: 'Lire une adresse web (URL)', bullets: [
      ['https://', 'le protocole : la connexion est chiffrée (cadenas)'],
      ['muso-exemple.ht', 'le domaine : le nom du serveur'],
      ['/membres/carte.html', 'le chemin : le fichier sur le serveur'],
      ['127.0.0.1:5500', 'votre propre ordinateur (Live Server)'],
      ['file:///C:/…', 'un fichier ouvert directement depuis le disque'],
    ], steps: [
      { b: 0, say: "Regardons une adresse web, qu'on appelle aussi une URL. Prenons un site imaginaire : h t t p s, deux points, barre, barre, muso tiret exemple point h t, barre membres, barre carte point HTML." },
      { b: 1, say: "Le début, h t t p s, c'est le protocole. Le s veut dire sécurisé : les données voyagent chiffrées. Le navigateur affiche un petit cadenas." },
      { b: 2, say: "Ensuite vient le domaine, c'est-à-dire le nom du serveur, l'ordinateur qui héberge le site." },
      { b: 3, say: "Puis le chemin, exactement comme dans la leçon un : des dossiers, puis le fichier. Sur le web, on utilise toujours la barre oblique normale." },
      { b: 4, say: "Avec Live Server, l'adresse est cent vingt-sept point zéro point zéro point un. Cette adresse spéciale veut dire : mon propre ordinateur. Cinq mille cinq cents, c'est le port, comme un numéro de porte." },
      { b: 5, say: "Et si vous double-cliquez sur un fichier HTML, l'adresse commence par file. La page vient alors directement du disque, sans serveur." },
    ] },

    { kind: 'slide', chap: 'Les outils F12', title: 'Ouvrir les outils de développement', bullets: [
      ['F12', 'ouvre et ferme les outils'],
      ['Ctrl+Maj+I', 'même chose (utile si F12 ne marche pas)'],
      ['Clic droit → Inspecter', 'ouvre directement sur l’élément cliqué'],
      ['Ctrl+Maj+J', 'ouvre directement la Console'],
    ], steps: [
      { b: 1, say: "Ouvrez n'importe quelle page dans Chrome, et appuyez sur F12. Un panneau s'ouvre : ce sont les outils de développement." },
      { b: 2, say: "Sur certains ordinateurs portables, F12 règle le son. Dans ce cas, utilisez Contrôle, Majuscule, I. Ou appuyez sur la touche F n en même temps que F12." },
      { b: 3, say: "La méthode préférée des programmeurs : un clic droit sur un élément de la page, puis Inspecter. Les outils s'ouvrent directement sur cet élément." },
      { b: 4, say: "Et Contrôle, Majuscule, J ouvre directement la console. Nous allons l'utiliser beaucoup." },
    ] },

    { kind: 'slide', chap: 'Les outils F12', title: 'Les quatre onglets essentiels', bullets: [
      ['Éléments', 'le HTML et le CSS de la page, modifiables en direct'],
      ['Console', 'les messages, les erreurs, et une calculatrice JavaScript'],
      ['Réseau', 'tous les fichiers téléchargés, et ceux qui manquent'],
      ['Application', 'les données gardées par le site (localStorage…)'],
    ], steps: [
      { b: 1, say: "Les outils ont plusieurs onglets. Le premier, Éléments, montre le HTML et le CSS de la page. Vous pouvez même les modifier en direct." },
      { b: 2, say: "La Console affiche les messages et les erreurs. C'est le premier endroit à regarder quand quelque chose ne marche pas." },
      { b: 3, say: "L'onglet Réseau liste tous les fichiers que la page a téléchargés. S'il en manque un, il apparaît en rouge." },
      { b: 4, say: "Et l'onglet Application montre les données que le site garde dans le navigateur. Nous l'utiliserons dans le module quatre, pour enregistrer les membres." },
    ] },

    { kind: 'code', chap: 'Éléments', title: 'Inspecter un élément', file: 'Éléments (F12)', page: 'index.html', code: CARTE, steps: [
      { n: 14, say: "Voici la carte de membre d'une membre imaginaire, Marie Joseph. À gauche, l'onglet Éléments montre son HTML." },
      { n: 14, hl: [9], say: "Faites un clic droit sur le grand titre, puis Inspecter. La ligne h1 est surlignée dans les outils. Quand vous passez la souris sur une ligne, l'élément correspondant s'éclaire dans la page." },
      { n: 14, hl: [9, 10, 11, 12], say: "C'est le meilleur moyen de comprendre comment une page est construite, même un site que vous n'avez pas écrit." },
      { n: 14, hl: [12], preview: CARTE.join('\n').replace('6 000 HTG', '600 000 HTG'), say: "Double-cliquez sur un texte dans les outils, et changez-le. Par exemple, remplacez six mille par six cent mille. La page change aussitôt !" },
      { n: 14, hl: [12], say: "Mais attention : cette modification est seulement sur votre écran. Rechargez la page avec F5, et tout revient comme avant. Le vrai fichier n'a pas changé." },
      { n: 14, say: "Leçon importante : une capture d'écran d'une page web n'est pas une preuve. N'importe qui peut modifier un montant avec F12. Pour une MUSO, seuls les vrais registres comptent." },
    ] },

    { kind: 'code', chap: 'Console', title: 'La console : une calculatrice', file: 'Console', page: 'index.html', noPreview: true, empty: 'Console ouverte : Ctrl+Maj+J', code: [], console: [], steps: [
      { console: [['in', '> 2 + 2'], ['', '4']], say: "Ouvrez la console avec Contrôle, Majuscule, J. Cliquez à côté du chevron, et tapez deux plus deux, puis Entrée. La console répond quatre." },
      { console: [['in', '> 2 + 2'], ['', '4'], ['in', '> 500 * 12'], ['', '6000']], chl: [3, 4], say: "Une cotisation de cinq cents gourdes pendant douze mois ? Tapez cinq cents, étoile, douze. L'étoile veut dire multiplier. Résultat : six mille." },
      { console: [['in', '> 2 + 2'], ['', '4'], ['in', '> 500 * 12'], ['', '6000'], ['in', '> 6000 / 4'], ['', '1500']], chl: [5, 6], say: "La barre oblique veut dire diviser. Six mille divisé par quatre trimestres : mille cinq cents." },
      { console: [['in', '> "Bonjour " + "Marie"'], ['', "'Bonjour Marie'"], ['in', '> console.log("MUSO Lespwa")'], ['', 'MUSO Lespwa']], chl: [3, 4], say: "Entre guillemets, on écrit du texte. Et console point log affiche un message. Vous écrirez des centaines de console point log pour vérifier votre code." },
      { console: [['in', '> console.log("MUSO Lespwa")'], ['', 'MUSO Lespwa'], ['', '(Ctrl+L : effacer la console)']], say: "Vous venez d'écrire vos premières lignes de JavaScript ! Pour effacer la console, faites Contrôle L. Nous étudierons tout cela en détail dans le module trois." },
    ] },

    { kind: 'code', chap: 'Console', title: 'Lire une erreur dans la console', page: 'index.html', code: CARTE, preview: CARTE.join('\n').replace('<link rel="stylesheet" href="style.css">', ''), console: [
      ['err', '✖ GET http://127.0.0.1:5500/style.css 404 (Not Found)'],
    ], steps: [
      { n: 14, hl: [6], say: "Cette carte devrait avoir des couleurs. Elle utilise un fichier style point C S S. Mais la page reste toute blanche. Que se passe-t-il ?" },
      { n: 14, hl: [6], chl: [1], say: "Ouvrez la console. Une ligne rouge : quatre cent quatre, Not Found. Cela veut dire : fichier introuvable. Le navigateur a cherché style point C S S, et ne l'a pas trouvé." },
      { n: 14, hl: [6], chl: [1], say: "Les causes habituelles : le fichier n'existe pas, il est dans un autre dossier, ou son nom est différent. Par exemple Style avec un S majuscule, ou style point C S S point t x t." },
      { n: 14, hl: [6], say: "Vous voyez ? Grâce à la leçon un sur les noms de fichiers, et à la console, vous trouvez le problème en dix secondes, au lieu de chercher pendant une heure." },
    ] },

    { kind: 'code', chap: 'Éléments', title: 'Essayer du CSS en direct', file: 'Styles (F12)', page: 'index.html', code: L(`
h1 {
  color: darkblue;
  text-align: center;
}
`), preview: CARTE.join('\n').replace('<link rel="stylesheet" href="style.css">', '<style>h1{color:darkblue;text-align:center}</style>'), steps: [
      { n: 0, preview: CARTE.join('\n'), say: "Dans l'onglet Éléments, sélectionnez le titre h1. À droite, ou en dessous, le panneau Styles montre le CSS appliqué à cet élément." },
      { n: 2, hl: [2], preview: CARTE.join('\n').replace('<link rel="stylesheet" href="style.css">', '<style>h1{color:darkblue}</style>'), say: "Cliquez dans le panneau Styles, et ajoutez une propriété : color, deux points, darkblue. Le titre devient bleu foncé, immédiatement." },
      { n: 4, hl: [3], say: "Ajoutez text-align, deux points, center. Le titre se centre." },
      { n: 4, say: "Les programmeurs testent toujours leurs idées de style ici d'abord. Quand le résultat plaît, ils recopient les bonnes lignes dans leur fichier point C S S. Sinon, rien n'est enregistré : F5, et tout redevient comme avant." },
    ] },

    { kind: 'slide', chap: 'Console', title: 'Console : couleurs et sécurité', bullets: [
      ['Rouge', 'erreur : quelque chose ne fonctionne pas'],
      ['Jaune', 'avertissement : ça marche, mais attention'],
      ['Blanc / gris', 'messages normaux (console.log)'],
      ['DANGER', 'ne collez jamais dans la console un code envoyé par un inconnu'],
    ], steps: [
      { b: 1, say: "Dans la console, les couleurs ont un sens. Le rouge, c'est une erreur : quelque chose ne fonctionne pas, il faut corriger." },
      { b: 2, say: "Le jaune, c'est un avertissement : la page marche, mais quelque chose pourrait poser problème plus tard." },
      { b: 3, say: "Le blanc ou le gris, ce sont des messages normaux, comme ceux de console point log." },
      { b: 4, say: "Et une règle de sécurité très importante : ne collez jamais dans la console un code envoyé par un inconnu, même s'il promet un cadeau ou de l'argent. Ce code peut voler votre compte. Chrome affiche d'ailleurs un avertissement à ce sujet." },
      { b: 4, say: "La console est un outil puissant. Utilisez-la seulement avec du code que vous comprenez." },
    ] },

    { kind: 'slide', chap: 'Réseau', title: 'L’onglet Réseau', bullets: [
      ['Recharger', 'ouvrez Réseau, puis F5 pour tout voir'],
      ['200', 'OK : le fichier est arrivé'],
      ['404', 'introuvable : vérifiez le nom et le dossier'],
      ['Taille et temps', 'une page lente ? cherchez le gros fichier'],
      ['Désactiver le cache', 'case à cocher : toujours la version la plus récente'],
    ], steps: [
      { b: 1, say: "Dans l'onglet Réseau, rechargez la page avec F5. Chaque fichier téléchargé apparaît sur une ligne." },
      { b: 2, say: "Le code deux cents veut dire : tout va bien, le fichier est arrivé." },
      { b: 3, say: "Le code quatre cent quatre, en rouge, veut dire : fichier introuvable. C'est le même problème que dans la console." },
      { b: 4, say: "Vous voyez aussi la taille de chaque fichier, et le temps de chargement. Si une page est lente, cherchez une photo trop lourde. Sur les réseaux mobiles en Haïti, chaque kilo-octet compte." },
      { b: 5, say: "Enfin, cochez Désactiver le cache. Ainsi, quand les outils sont ouverts, le navigateur prend toujours la version la plus récente de vos fichiers." },
    ] },

    { kind: 'slide', chap: 'Application', title: 'L’onglet Application : la mémoire du site', bullets: [
      ['Stockage local', 'les données qu’un site garde dans VOTRE navigateur'],
      ['Cookies', 'petits fichiers de connexion, de préférences'],
      ['Effacer', 'Stockage → « Effacer les données du site »'],
      ['Attention', 'effacer = perdre les données non sauvegardées ailleurs'],
    ], steps: [
      { b: 1, say: "Dernier onglet : Application. Dans Stockage local, vous voyez les données qu'un site garde dans votre navigateur. Une application de MUSO hors ligne peut y garder la liste des membres." },
      { b: 2, say: "Les cookies sont de petites informations, par exemple pour rester connecté à un site." },
      { b: 3, say: "Le bouton Effacer les données du site remet le site à zéro, comme au premier jour. Utile pour tester." },
      { b: 4, say: "Mais attention : si ces données n'existent nulle part ailleurs, elles sont perdues pour toujours. Nous verrons dans les modules suivants comment les sauvegarder correctement." },
    ] },

    { kind: 'slide', chap: 'Téléphone', title: 'Voir la page comme sur un téléphone', bullets: [
      ['Ctrl+Maj+M', 'active le mode appareil mobile'],
      ['Choisir un modèle', 'en haut : Galaxy, iPhone… ou une taille libre'],
      ['Réseau lent', 'Limitation : « 3G » pour tester une mauvaise connexion'],
      ['Pourquoi', 'la plupart des membres utilisent un téléphone'],
    ], steps: [
      { b: 1, say: "Dans les outils, appuyez sur Contrôle, Majuscule, M. La page se réduit à la taille d'un téléphone." },
      { b: 2, say: "En haut, vous pouvez choisir un modèle de téléphone, ou régler une largeur libre." },
      { b: 3, say: "Dans l'onglet Réseau, le menu de limitation simule une connexion lente, comme la 3G. Vous voyez votre site comme un membre qui a peu de réseau." },
      { b: 4, say: "C'est essentiel : la plupart des utilisateurs d'une application de MUSO l'ouvrent sur un téléphone. Une page doit toujours être testée en mode mobile." },
    ] },

    { kind: 'slide', chap: 'Astuces', title: 'Les raccourcis du navigateur', bullets: [
      ['F5', 'recharger la page'],
      ['Ctrl+F5', 'recharger en ignorant le cache (rechargement forcé)'],
      ['Ctrl+U', 'voir le code source de la page'],
      ['Ctrl+Maj+N', 'fenêtre de navigation privée : un navigateur « neuf »'],
      ['Ctrl+ +  / Ctrl+ -', 'zoomer et dézoomer'],
    ], steps: [
      { b: 1, say: "Quelques raccourcis du navigateur. F5 recharge la page." },
      { b: 2, say: "Contrôle F5 force le rechargement complet. Utilisez-le quand vous avez modifié votre code, mais que le navigateur affiche encore l'ancienne version." },
      { b: 3, say: "Contrôle U affiche le code source de la page, tel que le serveur l'a envoyé." },
      { b: 4, say: "Contrôle, Majuscule, N ouvre une fenêtre de navigation privée. C'est comme un navigateur tout neuf, sans historique ni données. Pratique pour tester une page de connexion." },
      { b: 5, say: "Et Contrôle plus, Contrôle moins, pour zoomer et dézoomer. Contrôle zéro remet la taille normale." },
    ] },

    { kind: 'slide', chap: 'Résumé', title: 'Ce que vous avez appris', bullets: [
      ['URL', 'protocole, domaine, chemin · 127.0.0.1 = mon ordinateur'],
      ['F12', 'ou Ctrl+Maj+I, ou clic droit → Inspecter'],
      ['Éléments', 'comprendre une page · les changements sont temporaires'],
      ['Console', 'calculatrice, console.log, erreurs en rouge'],
      ['Réseau et mobile', '200 / 404 · Ctrl+Maj+M · cache désactivé'],
    ], steps: [
      { b: 1, say: "Résumons. Une URL contient un protocole, un domaine et un chemin. Et cent vingt-sept point zéro point zéro point un, c'est votre ordinateur." },
      { b: 2, say: "F12 ouvre les outils de développement. Ou Contrôle, Majuscule, I, ou bien un clic droit, puis Inspecter." },
      { b: 3, say: "L'onglet Éléments montre le HTML. Vos changements y sont temporaires : une capture d'écran n'est pas une preuve." },
      { b: 4, say: "La console calcule, affiche vos messages, et montre les erreurs en rouge." },
      { b: 5, say: "L'onglet Réseau montre les fichiers, avec les codes deux cents et quatre cent quatre. Et le mode mobile montre votre page comme sur un téléphone." },
    ] },

    { kind: 'title', chap: 'Prochaine leçon', title: 'Bravo !', sub: 'Prochaine leçon · 04 · Apprendre seul : lire une erreur, chercher, demander', steps: [
      { say: "Bravo ! Vous voyez maintenant le web avec les yeux d'un programmeur." },
      { say: "Faites les exercices de la fiche. Le défi vous demande de jouer au détective avec la console." },
      { say: "Et si quelque chose bloque, la fiche Ça ne marche pas est là pour vous aider." },
      { say: "Dans la prochaine leçon, la dernière du module zéro, vous apprendrez la compétence la plus importante de tout programmeur : se débrouiller seul face à une erreur. À très bientôt !" },
    ] },
  ],
};
