// Leçon 02 (module M0) — Installer et maîtriser VS Code. Données fictives uniquement.
const L = (s) => s.replace(/^\n/, '').replace(/\n$/, '').split('\n');
const DESK = 'C:\\Users\\Eleve\\Desktop';

const PAGE = L(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
</head>
<body>

</body>
</html>
`);

module.exports = {
  num: '02',
  title: 'Installer et maîtriser VS Code',
  scenes: [
    { kind: 'title', chap: 'Introduction', title: 'Votre atelier de code', sub: 'Leçon 02 · Installer et maîtriser VS Code', steps: [
      { say: "Bonjour, et bienvenue dans la leçon deux." },
      { say: "Dans la leçon précédente, vous avez préparé votre dossier de formation. Aujourd'hui, nous installons l'outil principal du programmeur : Visual Studio Code, que tout le monde appelle VS Code." },
      { say: "C'est votre atelier. Vous y passerez des centaines d'heures. Alors, apprenons à bien l'installer, et à l'utiliser comme un professionnel." },
      { say: "À la fin de cette leçon, vous aurez créé votre première page web dans VS Code, et vous la verrez s'afficher toute seule dans le navigateur." },
    ] },

    { kind: 'slide', chap: 'Pourquoi VS Code', title: 'Un éditeur de code, pas un traitement de texte', bullets: [
      ['Word', 'ajoute de la mise en forme cachée : interdit pour le code'],
      ['Bloc-notes', 'fonctionne, mais ne vous aide pas du tout'],
      ['VS Code', 'couleurs, complétion, erreurs, aperçu : gratuit'],
      ['Partout', 'Windows, Mac, Linux, et même dans le navigateur'],
    ], steps: [
      { b: 1, say: "Pourquoi ne pas écrire le code dans Word ? Parce que Word ajoute de la mise en forme cachée, des guillemets spéciaux, des polices. Le navigateur ne comprend pas ça. Word est donc interdit pour le code." },
      { b: 2, say: "Le Bloc-notes, lui, fonctionne. Mais il ne vous aide pas. Pas de couleurs, pas de suggestions, pas d'alerte quand vous faites une faute." },
      { b: 3, say: "VS Code est un éditeur de code. Il colore le code pour le rendre lisible, il complète ce que vous tapez, il signale les erreurs, et il est gratuit." },
      { b: 4, say: "C'est l'éditeur le plus utilisé au monde par les développeurs web. Ce que vous apprenez ici, vous l'utiliserez dans n'importe quelle entreprise." },
    ] },

    { kind: 'slide', chap: 'Installation', title: 'Installer VS Code sur Windows', bullets: [
      ['1. Télécharger', 'code.visualstudio.com → Download for Windows'],
      ['2. Lancer', 'le fichier VSCodeUserSetup…exe téléchargé'],
      ['3. Cocher', '« Ajouter l’action Ouvrir avec Code » (fichiers et dossiers)'],
      ['4. Cocher', '« Ajouter à PATH » (déjà coché en général)'],
      ['5. Terminer', 'Suivant → Installer → Lancer Visual Studio Code'],
    ], steps: [
      { b: 1, say: "Étape un : dans le navigateur, allez sur code point visual studio point com, et cliquez sur le bouton de téléchargement pour Windows. C'est le seul site officiel : ne téléchargez jamais VS Code ailleurs." },
      { b: 2, say: "Étape deux : ouvrez le fichier téléchargé. Il se trouve dans le dossier Téléchargements, et son extension est point E X E. Ici, c'est normal : il vient du site officiel." },
      { b: 3, say: "Étape trois, très utile : sur l'écran des tâches supplémentaires, cochez les deux cases Ajouter l'action Ouvrir avec Code. Ainsi, un clic droit sur un dossier permettra de l'ouvrir directement dans VS Code." },
      { b: 4, say: "Étape quatre : vérifiez que la case Ajouter à PATH est cochée. Nous en aurons besoin plus tard, avec le terminal." },
      { b: 5, say: "Étape cinq : cliquez sur Suivant, puis Installer, et enfin lancez Visual Studio Code. Sur un ordinateur lent, l'installation peut prendre quelques minutes. Soyez patient." },
    ] },

    { kind: 'slide', chap: 'Installation', title: 'Mettre VS Code en français', bullets: [
      ['Extensions', 'icône des 4 carrés à gauche  (Ctrl+Maj+X)'],
      ['Chercher', 'French Language Pack (éditeur : Microsoft)'],
      ['Installer', 'puis cliquer sur « Change Language and Restart »'],
    ], steps: [
      { b: 0, say: "VS Code s'ouvre en anglais. Mettons-le en français." },
      { b: 1, say: "À gauche, cliquez sur l'icône des quatre petits carrés. C'est le magasin des extensions. Le raccourci est Contrôle, Majuscule, X." },
      { b: 2, say: "Dans la barre de recherche, tapez French. Choisissez French Language Pack, publié par Microsoft. Vérifiez toujours l'éditeur d'une extension avant de l'installer." },
      { b: 3, say: "Cliquez sur Installer, puis sur le bouton qui propose de changer la langue et de redémarrer. VS Code revient, en français." },
    ] },

    { kind: 'slide', chap: 'L’interface', title: 'Les cinq zones de VS Code', bullets: [
      ['Barre d’activité', 'à gauche : Explorateur, Recherche, Extensions…'],
      ['Explorateur', 'l’arborescence de votre dossier ouvert'],
      ['Éditeur', 'au centre : vos fichiers, chacun dans un onglet'],
      ['Panneau', 'en bas : Terminal, Problèmes  (Ctrl+ù ou Ctrl+J)'],
      ['Barre d’état', 'tout en bas : ligne, colonne, langage, Go Live'],
    ], steps: [
      { b: 1, say: "Faisons le tour de l'atelier. Tout à gauche, la barre d'activité. Chaque icône ouvre un outil : l'explorateur, la recherche, les extensions." },
      { b: 2, say: "L'explorateur montre l'arborescence du dossier ouvert. Vous retrouvez exactement ce que vous avez appris dans la leçon un : des dossiers, des fichiers, des extensions." },
      { b: 3, say: "Au centre, l'éditeur. Chaque fichier ouvert a son onglet. Un point blanc sur l'onglet veut dire que le fichier n'est pas enregistré." },
      { b: 4, say: "En bas, le panneau, avec le terminal et la liste des problèmes. Il s'ouvre et se ferme avec Contrôle J." },
      { b: 5, say: "Et tout en bas, la barre d'état. Elle indique la ligne et la colonne où se trouve votre curseur, et le langage du fichier. C'est là qu'apparaîtra le bouton Go Live." },
    ] },

    { kind: 'tree', chap: 'Ouvrir un dossier', title: 'Toujours ouvrir un DOSSIER, pas un fichier', root: DESK + '\\formation-code', items: [
      [0, 'd', 'formation-code'],
      [1, 'd', 'm0-bien-demarrer'],
      [1, 'd', 'm1-html'],
      [2, 'd', 'premiere-page'],
      [3, 'f', 'index.html'],
      [1, 'd', 'm2-css'],
      [1, 'd', 'm3-javascript'],
    ], steps: [
      { n: 7, note: 'Fichier → Ouvrir le dossier…  (Ctrl+K puis Ctrl+O)', say: "Voici la règle d'or de VS Code : on ouvre toujours un dossier, jamais un fichier seul. Comme ça, VS Code voit tous les fichiers du projet, et les liens entre eux fonctionnent." },
      { n: 4, hl: [3, 4], path: DESK + '\\formation-code\\m1-html\\premiere-page', note: 'Fichier → Ouvrir le dossier → choisissez premiere-page.', say: "Créez un dossier premiere tiret page, dans m un tiret HTML. Puis, dans VS Code, cliquez sur Fichier, Ouvrir le dossier, et choisissez premiere tiret page." },
      { n: 4, hl: [4], note: 'Si VS Code demande « Faites-vous confiance aux auteurs ? » : oui, c’est votre dossier.', say: "VS Code peut vous demander si vous faites confiance aux auteurs de ce dossier. C'est votre propre dossier : répondez oui." },
      { n: 5, hl: [5], path: DESK + '\\formation-code\\m1-html\\premiere-page\\index.html', note: 'Icône « Nouveau fichier » dans l’explorateur → index.html', say: "Dans l'explorateur de VS Code, cliquez sur l'icône Nouveau fichier, et tapez index point HTML, puis Entrée. Index est le nom de la page d'accueil, par convention." },
      { n: 7, say: "Astuce : grâce à la case cochée pendant l'installation, vous pouvez aussi faire un clic droit sur le dossier, dans Windows, et choisir Ouvrir avec Code." },
    ] },

    { kind: 'code', chap: 'Emmet', title: 'Le point d’exclamation magique', code: PAGE, steps: [
      { n: 0, say: "Votre fichier index point HTML est vide. Dans la leçon sur le HTML, vous avez tapé la structure de base à la main. Voici le secret des professionnels." },
      { n: 0, empty: 'Tapez « ! » puis Tab', say: "Tapez simplement un point d'exclamation. Une petite fenêtre de suggestion apparaît. Appuyez sur la touche Tab, ou sur Entrée." },
      { n: 11, say: "Et voilà ! Toute la structure de la page s'écrit d'un coup. Cet outil intégré à VS Code s'appelle Emmet." },
      { n: 11, hl: [2], code: PAGE.map((l) => l.replace('lang="en"', 'lang="fr"')), say: "Corrigez seulement la langue : remplacez e n par f r, pour dire que la page est en français." },
      { n: 11, hl: [6], code: PAGE.map((l) => l.replace('lang="en"', 'lang="fr"').replace('Document', 'Ma première page')), say: "Et changez le titre de l'onglet : remplacez Document par un vrai titre, par exemple Ma première page." },
      { n: 11, hl: [5], code: PAGE.map((l) => l.replace('lang="en"', 'lang="fr"').replace('Document', 'Ma première page')), say: "Vous voyez une nouvelle ligne, meta viewport. Elle sert à bien afficher la page sur un téléphone. Nous la garderons toujours." },
    ] },

    { kind: 'slide', chap: 'Extensions', title: 'Trois extensions à installer', bullets: [
      ['Live Server', 'Ritwick Dey · la page se recharge à chaque enregistrement'],
      ['Prettier', 'Prettier · range et aligne le code automatiquement'],
      ['French Language Pack', 'Microsoft · déjà fait !'],
      ['Prudence', 'peu d’extensions, éditeur connu, beaucoup de téléchargements'],
    ], steps: [
      { b: 1, say: "Installez maintenant Live Server, de l'auteur Ritwick Dey. Avec lui, la page s'ouvre dans le navigateur et se recharge toute seule chaque fois que vous enregistrez." },
      { b: 2, say: "Installez aussi Prettier. Il range votre code automatiquement : les espaces, l'indentation, les guillemets. Votre code sera toujours propre." },
      { b: 3, say: "Le pack de langue française, vous l'avez déjà." },
      { b: 4, say: "Un conseil de sécurité : une extension a accès à vos fichiers. Installez-en peu, et seulement celles d'un éditeur connu, avec beaucoup de téléchargements." },
    ] },

    { kind: 'code', chap: 'Live Server', title: 'Voir le résultat en direct', code: L(`
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ma première page</title>
</head>
<body>
  <h1>MUSO Lespwa</h1>
  <p>Réunion le samedi à 9 h.</p>
  <p>Cotisation : 500 HTG par mois.</p>
</body>
</html>
`), steps: [
      { n: 8, hl: [8], say: "Placez le curseur entre body ouvrant et body fermant." },
      { n: 9, hl: [9], say: "Tapez h1, puis Tab. Emmet écrit les deux balises pour vous, et place le curseur au milieu. Écrivez MUSO Lespwa, une MUSO imaginaire." },
      { n: 9, hl: [9], note: 'Clic droit → Open with Live Server, ou « Go Live » en bas à droite.', say: "Maintenant, enregistrez avec Contrôle S. Puis cliquez sur Go Live, en bas à droite, ou faites un clic droit, Open with Live Server. Le navigateur s'ouvre et affiche votre page." },
      { n: 10, hl: [10], say: "Ajoutez un paragraphe : p, Tab, Réunion le samedi à neuf heures. Enregistrez. Regardez à droite : la page se met à jour toute seule." },
      { n: 11, hl: [11], say: "Encore un : la cotisation, cinq cents gourdes par mois. Contrôle S. Et la page change aussitôt." },
      { n: 14, say: "Regardez l'adresse dans le navigateur : cent vingt-sept point zéro point zéro point un, deux points, cinq mille cinq cents. C'est votre ordinateur qui joue le rôle d'un serveur web. Nous en reparlerons dans la leçon trois." },
    ] },

    { kind: 'slide', chap: 'Raccourcis', title: 'Les raccourcis du professionnel', bullets: [
      ['Ctrl+S', 'enregistrer (le premier réflexe)'],
      ['Ctrl+/', 'mettre une ligne en commentaire, ou l’enlever'],
      ['Alt+↑ / Alt+↓', 'déplacer la ligne vers le haut ou le bas'],
      ['Maj+Alt+↓', 'dupliquer la ligne'],
      ['Ctrl+D', 'sélectionner le mot suivant identique'],
      ['Ctrl+P', 'ouvrir un fichier par son nom'],
    ], steps: [
      { b: 1, say: "Voici six raccourcis qui font gagner des heures. Contrôle S, vous le connaissez : enregistrer." },
      { b: 2, say: "Contrôle barre oblique met la ligne en commentaire. Le code est désactivé, sans être effacé. Refaites Contrôle barre oblique pour le réactiver." },
      { b: 3, say: "Alt et flèche du haut, ou flèche du bas, déplace toute la ligne. Très pratique pour réorganiser une liste." },
      { b: 4, say: "Majuscule, Alt et flèche du bas duplique la ligne. Parfait pour créer dix lignes de tableau en quelques secondes." },
      { b: 5, say: "Contrôle D sélectionne le mot suivant identique. Vous pouvez alors modifier plusieurs mots à la fois." },
      { b: 6, say: "Et Contrôle P ouvre n'importe quel fichier du projet en tapant une partie de son nom." },
    ] },

    { kind: 'code', chap: 'Raccourcis', title: 'Démonstration : dupliquer et commenter', code: L(`
<h2>Membres</h2>
<ul>
  <li>Marie Joseph</li>
  <li>Jean Baptiste</li>
  <li>Rose Pierre</li>
  <!-- <li>Paul Michel</li> -->
</ul>
`), steps: [
      { n: 3, hl: [3], say: "Exemple : une liste de membres fictifs. Voici la première ligne, Marie Joseph." },
      { n: 5, hl: [4, 5], say: "Au lieu de retaper la ligne, faites Majuscule, Alt, flèche du bas, deux fois. Puis changez seulement les noms : Jean Baptiste, Rose Pierre." },
      { n: 6, hl: [6], say: "Paul Michel a quitté la MUSO, mais on veut garder une trace. Contrôle barre oblique : la ligne devient un commentaire. Elle disparaît de la page, mais reste dans le code." },
      { n: 7, say: "Regardez à droite : seuls trois membres s'affichent. Avec ces raccourcis, vous écrivez plus vite, et vous faites moins de fautes de frappe." },
    ] },

    { kind: 'slide', chap: 'Raccourcis', title: 'Chercher, remplacer, repérer les erreurs', bullets: [
      ['Ctrl+F', 'chercher un mot dans le fichier'],
      ['Ctrl+H', 'remplacer : par exemple 500 HTG → 750 HTG partout'],
      ['Ctrl+Maj+F', 'chercher dans TOUS les fichiers du dossier'],
      ['Soulignement rouge', 'VS Code a vu un problème : survolez-le pour lire'],
      ['Ctrl+Z', 'annuler, même après un mauvais « remplacer tout »'],
    ], steps: [
      { b: 1, say: "Contrôle F cherche un mot dans le fichier ouvert. Tous les endroits trouvés sont surlignés." },
      { b: 2, say: "Contrôle H permet de remplacer. Par exemple, si la cotisation passe de cinq cents à sept cent cinquante gourdes, vous remplacez le montant partout en un seul clic." },
      { b: 3, say: "Contrôle, Majuscule, F cherche dans tous les fichiers du dossier ouvert. C'est une raison de plus pour toujours ouvrir un dossier." },
      { b: 4, say: "Quand un mot est souligné en rouge ou en jaune, VS Code a repéré un problème. Passez la souris dessus pour lire l'explication. Nous apprendrons à lire ces messages dans la leçon quatre." },
      { b: 5, say: "Et si un remplacement a fait une bêtise, pas de panique : Contrôle Z annule tout." },
    ] },

    { kind: 'slide', chap: 'Réglages', title: 'Quatre réglages utiles', bullets: [
      ['Enregistrement auto', 'Fichier → Enregistrement automatique'],
      ['Formater à l’enregistrement', 'Paramètres (Ctrl+,) → « format on save »'],
      ['Retour à la ligne', 'Alt+Z : les longues lignes restent visibles'],
      ['Taille du texte', 'Ctrl+= pour agrandir, Ctrl+- pour réduire'],
    ], steps: [
      { b: 1, say: "Quatre réglages pour travailler confortablement. D'abord, dans le menu Fichier, activez Enregistrement automatique. Vous ne perdrez plus jamais votre travail." },
      { b: 2, say: "Ensuite, ouvrez les paramètres avec Contrôle virgule, cherchez format on save, et cochez la case. Prettier rangera votre code à chaque enregistrement." },
      { b: 3, say: "Alt Z active le retour à la ligne automatique. Les longues lignes ne sortent plus de l'écran." },
      { b: 4, say: "Et si le texte est trop petit pour vos yeux, Contrôle plus agrandit, Contrôle moins réduit. Prenez soin de vos yeux : faites aussi des pauses." },
    ] },

    { kind: 'slide', chap: 'Sur le téléphone', title: 'Pratiquer sur le téléphone : Acode', bullets: [
      ['Acode', 'éditeur de code gratuit pour Android (Play Store)'],
      ['Ouvrir un dossier', 'menu → Ouvrir un dossier → formation-code'],
      ['Aperçu', 'bouton ▶ : voir la page HTML'],
      ['Limite', 'idéal pour réviser ; l’ordinateur reste l’outil principal'],
    ], steps: [
      { b: 1, say: "Loin de l'ordinateur ? Installez Acode, depuis le Play Store. C'est un éditeur de code gratuit pour Android." },
      { b: 2, say: "Comme dans VS Code, ouvrez un dossier, pas un fichier. Créez-y un dossier formation tiret code." },
      { b: 3, say: "Le bouton lecture affiche votre page HTML. Vous pouvez donc pratiquer dans le tap-tap, ou pendant une coupure de courant." },
      { b: 4, say: "Mais attention : le téléphone est parfait pour réviser. Pour les vrais projets, l'ordinateur reste votre outil principal." },
    ] },

    { kind: 'slide', chap: 'Résumé', title: 'Ce que vous avez appris', bullets: [
      ['Installer', 'code.visualstudio.com, « Ouvrir avec Code », langue française'],
      ['Interface', 'barre d’activité, explorateur, éditeur, panneau, barre d’état'],
      ['Règle d’or', 'toujours ouvrir un dossier'],
      ['Emmet', '! + Tab, h1 + Tab, p + Tab'],
      ['Live Server', 'Go Live : la page se recharge toute seule'],
    ], steps: [
      { b: 1, say: "Résumons. Vous avez installé VS Code depuis le site officiel, avec l'action Ouvrir avec Code, et en français." },
      { b: 2, say: "Vous connaissez ses cinq zones : la barre d'activité, l'explorateur, l'éditeur, le panneau et la barre d'état." },
      { b: 3, say: "Vous ouvrez toujours un dossier, jamais un fichier seul." },
      { b: 4, say: "Emmet écrit le code pour vous : point d'exclamation et Tab pour la structure, h1 et Tab pour un titre." },
      { b: 5, say: "Et Live Server affiche votre page en direct, à chaque enregistrement." },
    ] },

    { kind: 'title', chap: 'Prochaine leçon', title: 'Bravo !', sub: 'Prochaine leçon · 03 · Le navigateur et ses outils (F12)', steps: [
      { say: "Bravo ! Votre atelier de programmeur est installé." },
      { say: "Faites maintenant les exercices de la fiche : niveau un, niveau deux, puis le défi. Les corrections sont à la fin." },
      { say: "Si VS Code ou Live Server vous résiste, lisez la fiche Ça ne marche pas. Les problèmes les plus courants y sont expliqués." },
      { say: "Dans la prochaine leçon, nous ouvrirons les outils secrets du navigateur, avec la touche F12. À très bientôt !" },
    ] },
  ],
};
