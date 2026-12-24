// Leçon 01 (module M0) — L'ordinateur, les fichiers et les dossiers. Données fictives uniquement.
// Production : voir LISEZMOI.txt (node make.js lecon-01.js steps → tts.py → frames → ffmpeg).

const BUREAU = // « Bureau » s'appelle réellement Desktop dans le chemin
  'C:\\Users\\Eleve\\Desktop';

module.exports = {
  num: '01',
  title: 'L’ordinateur, les fichiers et les dossiers',
  scenes: [
    { kind: 'title', chap: 'Introduction', title: 'Bien démarrer', sub: 'Leçon 01 · L’ordinateur, les fichiers et les dossiers', steps: [
      { say: "Bonjour, et bienvenue dans la toute première leçon de votre formation de programmeur." },
      { say: "Avant d'écrire du code, il faut savoir où le ranger. Un programmeur passe sa journée à créer des fichiers, à les nommer, et à les retrouver." },
      { say: "Si vous maîtrisez bien vos fichiers et vos dossiers, vous éviterez la moitié des erreurs que font les débutants." },
      { say: "À la fin de cette leçon, vous aurez créé votre propre dossier de travail, bien rangé, pour toute la formation. Allons-y !" },
    ] },

    { kind: 'slide', chap: 'L’ordinateur', title: 'Les quatre parties d’un ordinateur', bullets: [
      ['Le processeur', 'le cerveau : il fait les calculs, très vite'],
      ['La mémoire vive', 'le bureau de travail : rapide, mais s’efface à l’arrêt'],
      ['Le disque', 'l’armoire : il garde vos fichiers, même éteint'],
      ['Le système', 'Windows, Android… : le chef qui organise tout'],
    ], steps: [
      { b: 0, say: "Commençons par comprendre ce qu'il y a dans un ordinateur. Imaginez le bureau d'un trésorier de MUSO." },
      { b: 1, say: "Le processeur, c'est le cerveau. C'est lui qui fait tous les calculs, des millions par seconde." },
      { b: 2, say: "La mémoire vive, c'est la table de travail. On y pose ce qu'on utilise maintenant. Elle est rapide, mais tout s'efface quand on éteint l'ordinateur." },
      { b: 3, say: "Le disque, c'est l'armoire. Il garde vos fichiers, même quand l'ordinateur est éteint. C'est pour ça qu'il faut toujours enregistrer son travail." },
      { b: 4, say: "Et le système, comme Windows sur l'ordinateur ou Android sur le téléphone, c'est le chef. Il organise tout : les programmes, les fichiers, l'écran." },
      { b: 4, say: "Retenez : si vous n'enregistrez pas, votre travail reste sur la table, et il disparaît quand la lumière s'éteint." },
    ] },

    { kind: 'slide', chap: 'Fichiers et dossiers', title: 'Fichier et dossier : la différence', bullets: [
      ['Un fichier', 'un document : une page web, une photo, un tableau'],
      ['Un dossier', 'une chemise cartonnée qui range des fichiers'],
      ['Dans un dossier', 'on peut mettre des fichiers… et d’autres dossiers'],
      ['L’arborescence', 'cet ensemble rangé forme un arbre'],
    ], steps: [
      { b: 1, say: "Un fichier, c'est un document. Une page web, une photo, un tableau des cotisations, une lettre : chacun est un fichier." },
      { b: 2, say: "Un dossier, c'est comme une chemise cartonnée dans l'armoire. Il ne contient pas d'information lui-même : il sert à ranger des fichiers." },
      { b: 3, say: "Et dans un dossier, on peut mettre d'autres dossiers. Une chemise dans une chemise, comme dans un classeur bien organisé." },
      { b: 4, say: "Tous ces dossiers, les uns dans les autres, forment ce qu'on appelle une arborescence. Comme un arbre : un tronc, des branches, puis des feuilles." },
    ] },

    { kind: 'tree', chap: 'Fichiers et dossiers', title: 'L’explorateur de fichiers', root: BUREAU, items: [
      [0, 'd', 'MUSO-Espoir'],
      [1, 'd', 'reunions'],
      [2, 'f', 'reunion-2026-01.txt', '1 Ko'],
      [2, 'f', 'reunion-2026-02.txt', '1 Ko'],
      [1, 'd', 'cotisations'],
      [2, 'f', 'cotisations-2026.xlsx', '12 Ko'],
      [1, 'd', 'photos'],
      [2, 'f', 'assemblee.jpg', '840 Ko'],
      [1, 'f', 'liste-membres.txt', '2 Ko'],
    ], steps: [
      { n: 0, say: "Pour voir vos fichiers sur Windows, on utilise l'explorateur de fichiers. Appuyez sur la touche Windows, et la lettre E, en même temps." },
      { n: 1, hl: [1], note: 'Un dossier = une icône jaune.', say: "Voici le bureau d'un trésorier imaginaire. Il a créé un dossier MUSO Espoir. L'icône jaune montre que c'est un dossier." },
      { n: 4, hl: [2, 3, 4], note: 'Le décalage vers la droite montre ce qui est À L’INTÉRIEUR.', say: "Dedans, il y a un dossier réunions, avec un fichier pour chaque réunion. Regardez le décalage vers la droite : il montre ce qui est à l'intérieur." },
      { n: 6, hl: [5, 6], say: "Un dossier cotisations, avec le tableau de l'année." },
      { n: 8, hl: [7, 8], say: "Un dossier photos, avec la photo de l'assemblée générale." },
      { n: 9, hl: [9], note: 'Chaque fichier a une taille : Ko, Mo, Go.', say: "Et un fichier liste des membres, directement dans le dossier MUSO Espoir. À droite, vous voyez la taille de chaque fichier, en kilo-octets." },
      { n: 9, say: "Quand tout est bien rangé, on retrouve n'importe quel document en quelques secondes. C'est exactement la même chose pour le code." },
    ] },

    { kind: 'slide', chap: 'Les extensions', title: 'L’extension : le nom de famille du fichier', bullets: [
      ['.txt', 'un texte simple (Bloc-notes)'],
      ['.html  .css  .js', 'une page web, son style, son programme'],
      ['.jpg  .png', 'une image'],
      ['.xlsx  .pdf', 'un tableau Excel, un document à imprimer'],
      ['.exe  .apk', 'un programme Windows, une application Android'],
    ], steps: [
      { b: 0, say: "Regardez bien le nom d'un fichier. Après le point, il y a quelques lettres. C'est l'extension." },
      { b: 1, say: "L'extension, c'est comme le nom de famille du fichier. Elle dit à l'ordinateur quel type de fichier c'est. Point t x t, c'est un texte simple." },
      { b: 2, say: "Point HTML, c'est une page web. Point C S S, son style. Et point J S, son programme JavaScript. Ce seront vos meilleurs amis pendant toute la formation." },
      { b: 3, say: "Point J P G et point P N G, ce sont des images." },
      { b: 4, say: "Point X L S X, c'est un tableau Excel, comme votre carnet de progression. Et point P D F, un document prêt à imprimer." },
      { b: 5, say: "Point E X E, c'est un programme Windows, et point A P K, une application Android. Attention : n'ouvrez jamais un fichier point E X E reçu d'un inconnu." },
    ] },

    { kind: 'slide', chap: 'Les extensions', title: 'Afficher les extensions (très important)', bullets: [
      ['Windows 11', 'Affichage → Afficher → Extensions de noms de fichiers'],
      ['Windows 10', 'onglet Affichage → cocher « Extensions de noms de fichiers »'],
      ['Le piège', 'sans ça, « index.html.txt » s’affiche « index.html »'],
    ], steps: [
      { b: 0, say: "Problème : par défaut, Windows cache les extensions. C'est le piège numéro un des débutants. On va le régler tout de suite." },
      { b: 1, say: "Sur Windows onze, ouvrez l'explorateur, cliquez sur Affichage, puis Afficher, puis Extensions de noms de fichiers." },
      { b: 2, say: "Sur Windows dix, cliquez sur l'onglet Affichage, et cochez la case Extensions de noms de fichiers." },
      { b: 3, say: "Pourquoi c'est si important ? Si vous enregistrez une page avec le Bloc-notes, son vrai nom peut être index point HTML point t x t. Et sans les extensions, vous ne le verrez jamais. Votre page ne s'ouvrira pas dans le navigateur, et vous ne comprendrez pas pourquoi." },
    ] },

    { kind: 'tree', chap: 'Le chemin', title: 'Le chemin : l’adresse d’un fichier', root: BUREAU + '\\MUSO-Espoir', items: [
      [0, 'd', 'MUSO-Espoir'],
      [1, 'd', 'reunions'],
      [2, 'f', 'reunion-2026-01.txt'],
      [1, 'd', 'cotisations'],
      [2, 'f', 'cotisations-2026.xlsx'],
    ], steps: [
      { n: 5, say: "Chaque fichier a une adresse, comme une maison. On l'appelle le chemin." },
      { n: 5, hl: [1], path: 'C:\\Users\\Eleve\\Desktop\\MUSO-Espoir', say: "Le chemin commence par le disque, la lettre C. Puis on descend de dossier en dossier : Users, puis le nom de l'utilisateur, ici Élève, puis Desktop, puis MUSO Espoir. Attention : même sur un Windows en français, le vrai nom du dossier Bureau est Desktop." },
      { n: 5, hl: [1, 2, 3], path: 'C:\\Users\\Eleve\\Desktop\\MUSO-Espoir\\reunions\\reunion-2026-01.txt', note: 'Sur Windows, les dossiers sont séparés par une barre « \\ ».', say: "Le chemin du compte rendu de janvier, c'est donc ce qu'on voit ici. Sur Windows, chaque dossier est séparé par une barre oblique inversée." },
      { n: 5, hl: [1, 2, 3], path: '/storage/emulated/0/MUSO-Espoir/reunions/reunion-2026-01.txt', note: 'Sur Android, Mac, Linux et sur le web : barre « / ».', say: "Sur un téléphone Android, sur Mac, et sur internet, on utilise la barre oblique normale. Vous verrez souvent ces chemins dans le code." },
      { n: 5, hl: [1, 2, 3], path: 'C:\\Users\\Eleve\\Desktop\\MUSO-Espoir\\reunions', note: 'Astuce : cliquez dans la barre d’adresse de l’explorateur pour voir et copier le chemin.', say: "Astuce : dans l'explorateur, cliquez dans la barre d'adresse en haut. Le chemin complet apparaît, et vous pouvez le copier." },
    ] },

    { kind: 'slide', chap: 'Bien nommer', title: 'Les règles d’or pour nommer un fichier', bullets: [
      ['Minuscules', 'liste-membres.html  (pas Liste-Membres.HTML)'],
      ['Pas d’espace', 'utilisez le tiret : carte-membre.html'],
      ['Pas d’accent', 'reunion.txt  (pas réunion.txt)'],
      ['Pas de symbole', 'évitez # % & ? / : * " < > |'],
      ['Dates à l’envers', '2026-01-15 : le tri se fait tout seul'],
    ], steps: [
      { b: 0, say: "Sur le web, un mauvais nom de fichier peut casser une page. Voici les cinq règles d'or des programmeurs." },
      { b: 1, say: "Première règle : écrivez en minuscules. Sur un serveur internet, une majuscule et une minuscule, ce n'est pas la même chose." },
      { b: 2, say: "Deuxième règle : pas d'espace. Remplacez l'espace par un tiret. Carte tiret membre point HTML." },
      { b: 3, say: "Troisième règle : pas d'accent. Écrivez réunion sans accent, dans le nom du fichier. Dans le contenu du fichier, les accents sont permis." },
      { b: 4, say: "Quatrième règle : pas de symbole spécial. Windows interdit même certains signes, comme la barre oblique, les deux points, ou le point d'interrogation." },
      { b: 5, say: "Cinquième règle : pour les dates, écrivez l'année, puis le mois, puis le jour. Comme ça, vos fichiers se rangent tout seuls dans l'ordre, du plus ancien au plus récent." },
    ] },

    { kind: 'slide', chap: 'Les gestes de base', title: 'Créer, renommer, copier, déplacer', bullets: [
      ['Créer un dossier', 'clic droit → Nouveau → Dossier  (ou Ctrl+Maj+N)'],
      ['Renommer', 'clic sur le fichier, puis touche F2'],
      ['Copier / coller', 'Ctrl+C puis Ctrl+V : il y a deux exemplaires'],
      ['Couper / coller', 'Ctrl+X puis Ctrl+V : le fichier change de place'],
      ['Supprimer', 'touche Suppr → il part dans la Corbeille'],
    ], steps: [
      { b: 0, say: "Maintenant, les gestes que vous ferez cent fois par jour." },
      { b: 1, say: "Pour créer un dossier : clic droit dans un espace vide, Nouveau, puis Dossier. Ou plus vite : Contrôle, Majuscule, et N, en même temps." },
      { b: 2, say: "Pour renommer : cliquez une fois sur le fichier, puis appuyez sur la touche F2. Tapez le nouveau nom, puis Entrée. Attention à ne pas effacer l'extension." },
      { b: 3, say: "Copier, c'est Contrôle C, puis Contrôle V à l'endroit voulu. Le fichier existe alors en deux exemplaires." },
      { b: 4, say: "Couper, c'est Contrôle X, puis Contrôle V. Cette fois, le fichier change de place : il n'existe plus à l'ancien endroit." },
      { b: 5, say: "Supprimer, c'est la touche Suppr. Le fichier part dans la Corbeille. Vous pouvez encore le récupérer, tant que la Corbeille n'est pas vidée." },
    ] },

    { kind: 'slide', chap: 'Les gestes de base', title: 'Les raccourcis qui sauvent', bullets: [
      ['Ctrl+S', 'enregistrer : le réflexe toutes les deux minutes'],
      ['Ctrl+Z', 'annuler la dernière action'],
      ['Ctrl+Y', 'refaire ce qu’on vient d’annuler'],
      ['Alt+Tab', 'passer d’une fenêtre à l’autre'],
      ['Ctrl+F', 'chercher un mot'],
    ], steps: [
      { b: 1, say: "Voici les raccourcis clavier qui vont vous sauver la vie. Le premier : Contrôle S, pour enregistrer. Prenez l'habitude de le faire toutes les deux minutes." },
      { b: 2, say: "Contrôle Z annule la dernière action. Vous avez supprimé un fichier par erreur, ou effacé une ligne ? Contrôle Z." },
      { b: 3, say: "Contrôle Y refait ce que vous venez d'annuler." },
      { b: 4, say: "Alt Tab permet de passer d'une fenêtre à l'autre. Très pratique pour aller de l'éditeur de code au navigateur." },
      { b: 5, say: "Et Contrôle F permet de chercher un mot, dans une page, un document, ou dans votre code." },
    ] },

    { kind: 'slide', chap: 'Les gestes de base', title: 'Retrouver et ouvrir un fichier', bullets: [
      ['Rechercher', 'case « Rechercher » en haut à droite de l’explorateur'],
      ['Récents', 'Accès rapide / Accueil : les derniers fichiers ouverts'],
      ['Ouvrir avec…', 'clic droit → Ouvrir avec → choisir le programme'],
      ['Sauvegarder', 'copier le dossier sur une clé USB chaque semaine'],
    ], steps: [
      { b: 1, say: "Vous ne retrouvez plus un fichier ? Dans l'explorateur, utilisez la case Rechercher, en haut à droite. Tapez une partie du nom, et Windows cherche dans le dossier ouvert et tous ses sous-dossiers." },
      { b: 2, say: "Vous pouvez aussi regarder dans Accès rapide, ou Accueil sur Windows onze. Les derniers fichiers que vous avez ouverts y apparaissent." },
      { b: 3, say: "Un même fichier peut s'ouvrir avec plusieurs programmes. Faites un clic droit, puis Ouvrir avec. Par exemple, une page point HTML s'ouvre dans le navigateur pour voir le résultat, ou dans l'éditeur de code pour la modifier." },
      { b: 3, say: "C'est très important pour la suite : double-cliquer sur une page web l'affiche, mais ne permet pas de la modifier." },
      { b: 4, say: "Enfin, un ordinateur peut tomber en panne. Une fois par semaine, copiez votre dossier de formation sur une clé USB, ou dans un espace en ligne comme Google Drive. Un programmeur ne perd jamais son travail deux fois." },
    ] },

    { kind: 'tree', chap: 'À vous !', title: 'Votre dossier de formation', root: BUREAU, items: [
      [0, 'd', 'formation-code'],
      [1, 'd', 'm0-bien-demarrer'],
      [2, 'f', 'notes.txt'],
      [1, 'd', 'm1-html'],
      [1, 'd', 'm2-css'],
      [1, 'd', 'm3-javascript'],
      [1, 'f', 'CARNET-DE-PROGRESSION.xlsx'],
    ], steps: [
      { n: 0, say: "C'est à vous ! Nous allons créer le dossier que vous utiliserez pendant toute la formation. Mettez la vidéo en pause après chaque étape." },
      { n: 1, hl: [1], path: 'C:\\Users\\Eleve\\Desktop\\formation-code', say: "Étape un : sur le bureau, créez un dossier nommé formation tiret code. Tout en minuscules, sans espace." },
      { n: 2, hl: [2], say: "Étape deux : entrez dans ce dossier, et créez un sous-dossier m zéro tiret bien tiret démarrer." },
      { n: 3, hl: [3], path: 'C:\\Users\\Eleve\\Desktop\\formation-code\\m0-bien-demarrer\\notes.txt', note: 'Clic droit → Nouveau → Document texte.', say: "Étape trois : dans ce sous-dossier, faites clic droit, Nouveau, Document texte. Nommez-le notes point t x t. Écrivez dedans ce que vous avez appris aujourd'hui, puis Contrôle S." },
      { n: 6, hl: [4, 5, 6], say: "Étape quatre : revenez dans formation tiret code, et créez les dossiers des prochains modules : m un tiret HTML, m deux tiret C S S, et m trois tiret JavaScript." },
      { n: 7, hl: [7], note: 'Un seul endroit pour tout : facile à sauvegarder sur une clé USB.', say: "Étape cinq : déplacez votre carnet de progression dans ce dossier, avec Contrôle X et Contrôle V. Ainsi, toute votre formation est au même endroit, facile à sauvegarder sur une clé USB." },
      { n: 7, say: "Bravo, votre espace de travail est prêt. C'est exactement comme ça que les programmeurs organisent leurs projets." },
    ] },

    { kind: 'slide', chap: 'Sur le téléphone', title: 'Et sur un téléphone Android ?', bullets: [
      ['L’application Fichiers', 'le même principe : dossiers et fichiers'],
      ['Stockage interne', 'Téléchargements, Documents, Images…'],
      ['Les mêmes règles', 'minuscules, tirets, pas d’accent'],
    ], steps: [
      { b: 1, say: "Sur un téléphone Android, c'est le même principe. Ouvrez l'application Fichiers, ou Mes fichiers selon la marque." },
      { b: 2, say: "Dans le stockage interne, vous retrouvez des dossiers comme Téléchargements, Documents ou Images. Ce que vous recevez sur WhatsApp ou par courriel arrive souvent dans Téléchargements." },
      { b: 3, say: "Et les règles de nommage sont exactement les mêmes. Quand vous pratiquerez sur le téléphone avec l'application Acode, rangez vos fichiers dans un dossier formation tiret code." },
    ] },

    { kind: 'slide', chap: 'Résumé', title: 'Ce que vous avez appris', bullets: [
      ['L’ordinateur', 'processeur, mémoire vive, disque, système'],
      ['Fichier / dossier', 'le document / la chemise qui range'],
      ['Extension', '.txt, .html, .css, .js… toujours visibles'],
      ['Chemin', 'C:\\Users\\Eleve\\Desktop\\formation-code'],
      ['Bons noms', 'minuscules, tirets, pas d’accent ni d’espace'],
    ], steps: [
      { b: 1, say: "Faisons le résumé. L'ordinateur a un processeur, une mémoire vive qui s'efface, un disque qui garde tout, et un système qui organise." },
      { b: 2, say: "Un fichier est un document, et un dossier sert à ranger les fichiers." },
      { b: 3, say: "L'extension dit le type du fichier. Vous l'avez rendue visible, et vous ne l'oublierez plus." },
      { b: 4, say: "Le chemin est l'adresse complète d'un fichier, de dossier en dossier." },
      { b: 5, say: "Et un bon nom de fichier est en minuscules, avec des tirets, sans accent ni espace." },
    ] },

    { kind: 'title', chap: 'Prochaine leçon', title: 'Bravo !', sub: 'Prochaine leçon · 02 · Installer et maîtriser VS Code', steps: [
      { say: "Bravo ! Vous venez de poser la première pierre de votre maison de programmeur." },
      { say: "Faites maintenant les exercices de la fiche, dans l'ordre : niveau un, niveau deux, puis le défi. Les corrections sont à la fin." },
      { say: "Si quelque chose ne marche pas, lisez d'abord la fiche Ça ne marche pas. La plupart des problèmes y sont expliqués." },
      { say: "Notez votre séance dans le carnet de progression. Dans la prochaine leçon, nous installerons Visual Studio Code, l'outil principal du programmeur. À très bientôt !" },
    ] },
  ],
};
