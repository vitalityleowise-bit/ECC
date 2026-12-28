// Complément A (module M0, à voir avant la leçon 03) — Comment fonctionne le web : le vocabulaire.
// Données fictives uniquement. Adresse IP d'exemple : plage réservée à la documentation (203.0.113.x).

module.exports = {
  num: 'A',
  title: 'Comment fonctionne le web : les mots à connaître',
  scenes: [
    { kind: 'title', chap: 'Introduction', title: 'Les mots du web', sub: 'Complément A · Comment fonctionne le web', steps: [
      { say: "Bonjour ! Cette vidéo est un complément spécial. Vous m'avez dit que vous partez de zéro, et c'est très bien. Alors aujourd'hui, nous allons expliquer, mot par mot, le vocabulaire du web." },
      { say: "Internet, serveur, adresse IP, DNS, URL, HTTP, hébergement : vous allez entendre ces mots partout. Ils font peur, mais ils sont simples quand on les compare à la vie de tous les jours." },
      { say: "Prenez une feuille, ou ouvrez votre fichier notes. À chaque mot, notez sa définition avec vos propres mots. Allons-y !" },
    ] },

    { kind: 'slide', chap: 'Internet et le Web', title: 'Internet et le Web : deux choses différentes', bullets: [
      ['Internet', 'le réseau mondial : câbles, fibre, Wi-Fi, antennes, satellites'],
      ['Le Web', 'les pages et les sites, reliés par des liens, vus dans un navigateur'],
      ['Autres services', 'WhatsApp, e-mail, appels vidéo utilisent Internet… sans être le Web'],
    ], note: 'Image : Internet, ce sont les routes du pays. Le Web, ce sont les tap-taps qui transportent des pages. WhatsApp et l’e-mail sont d’autres véhicules sur les mêmes routes.', steps: [
      { b: 0, say: "Premier piège : beaucoup de gens pensent qu'Internet et le Web, c'est la même chose. Ce n'est pas vrai." },
      { b: 1, say: "Internet, c'est le réseau. Des millions d'ordinateurs et de téléphones reliés entre eux, dans le monde entier, par des câbles, de la fibre, du Wi-Fi, des antennes et des satellites." },
      { b: 2, say: "Le Web, c'est l'ensemble des pages et des sites, reliés entre eux par des liens, que l'on regarde avec un navigateur. Le Web a été inventé en mille neuf cent quatre-vingt-neuf, par Tim Berners-Lee." },
      { b: 3, say: "Et il y a d'autres services qui utilisent Internet, mais qui ne sont pas le Web : WhatsApp, l'e-mail, les appels vidéo." },
      { b: 3, say: "Retenez cette image : Internet, ce sont les routes du pays. Le Web, ce sont les tap-taps qui transportent des pages sur ces routes. WhatsApp et l'e-mail sont d'autres véhicules, sur les mêmes routes." },
    ] },

    { kind: 'flow', chap: 'Client et serveur', title: 'Le client et le serveur', boxes: [
      ['1', 'Le client', 'votre téléphone ou ordinateur, avec son navigateur'],
      ['2', 'La requête', '« Envoie-moi la page d’accueil »'],
      ['3', 'Le serveur', 'un ordinateur allumé jour et nuit, qui garde le site'],
      ['4', 'La réponse', '« Voici les fichiers HTML, CSS, JS et images »'],
    ], note: 'Image : au restaurant, vous êtes le CLIENT. Vous passez commande (la requête). Le SERVEUR va en cuisine et vous rapporte le plat (la réponse). Vous ne voyez jamais la cuisine.', steps: [
      { b: 0, say: "Sur le web, il y a toujours deux acteurs : le client et le serveur." },
      { b: 1, say: "Le client, c'est vous. Plus exactement, c'est votre navigateur, sur votre téléphone ou votre ordinateur. C'est lui qui demande." },
      { b: 2, say: "Il envoie une demande. En informatique, une demande s'appelle une requête. Par exemple : envoie-moi la page d'accueil." },
      { b: 3, say: "Le serveur, c'est un ordinateur, souvent très loin, allumé jour et nuit. Il garde les fichiers du site, et il les envoie à ceux qui les demandent." },
      { b: 4, say: "Il renvoie une réponse : voici les fichiers HTML, C S S, JavaScript, et les images. Le navigateur les reçoit, et dessine la page." },
      { b: 4, say: "Pensez au restaurant. Vous êtes le client, vous passez commande. Le serveur va en cuisine, et vous rapporte le plat. Vous ne voyez jamais la cuisine. Sur le web, c'est exactement pareil." },
    ] },

    { kind: 'slide', chap: 'Adresse IP et DNS', title: 'L’adresse IP : le numéro de chaque appareil', bullets: [
      ['Adresse IP', 'le numéro unique d’un appareil sur Internet'],
      ['Exemple', '203.0.113.25 (quatre nombres séparés par des points)'],
      ['IP', 'Internet Protocol : « protocole d’Internet »'],
      ['127.0.0.1', 'adresse spéciale : « mon propre ordinateur »'],
    ], steps: [
      { b: 1, say: "Pour se trouver sur Internet, chaque appareil a un numéro unique. On l'appelle l'adresse IP." },
      { b: 2, say: "Elle ressemble à ceci : quatre nombres séparés par des points. Par exemple, deux cent trois, point zéro, point cent treize, point vingt-cinq." },
      { b: 3, say: "I P, ce sont les initiales de Internet Protocol, en anglais. En français : le protocole d'Internet. Un protocole, c'est simplement un ensemble de règles pour communiquer." },
      { b: 4, say: "Vous connaissez déjà une adresse IP ! Cent vingt-sept point zéro point zéro point un, celle de Live Server. C'est l'adresse spéciale qui veut dire : mon propre ordinateur." },
    ] },

    { kind: 'flow', chap: 'Adresse IP et DNS', title: 'Le DNS : l’annuaire d’Internet', boxes: [
      ['1', 'Vous tapez', 'muso-exemple.ht'],
      ['2', 'Le DNS cherche', 'dans son grand annuaire'],
      ['3', 'Il répond', '203.0.113.25'],
      ['4', 'Le navigateur', 'contacte ce numéro'],
    ], note: 'Image : vous ne retenez pas les numéros de téléphone. Vous cherchez « Maman » dans vos contacts, et le téléphone compose le numéro. Le DNS fait la même chose pour les sites.', steps: [
      { b: 0, say: "Mais personne ne retient des numéros comme deux cent trois point zéro point cent treize point vingt-cinq ! C'est pour ça qu'il existe le DNS." },
      { b: 1, say: "Vous tapez un nom facile à retenir, par exemple muso tiret exemple point h t, un site imaginaire." },
      { b: 2, say: "Le DNS cherche ce nom dans un immense annuaire. D N S, ce sont les initiales de Domain Name System : le système des noms de domaine." },
      { b: 3, say: "Il trouve le numéro, c'est-à-dire l'adresse IP du serveur, et le donne au navigateur." },
      { b: 4, say: "Le navigateur peut alors contacter le bon serveur." },
      { b: 4, say: "C'est exactement comme les contacts de votre téléphone. Vous ne retenez pas le numéro de maman. Vous cherchez Maman, et le téléphone compose le numéro pour vous. Le DNS, c'est le répertoire de contacts d'Internet." },
    ] },

    { kind: 'url', chap: 'L’URL', title: 'L’URL : l’adresse complète d’une page', ufs: 36, parts: [
      ['https://', '#2A9D8F', 'Protocole', 'la règle de communication · https = sécurisé'],
      ['www.', '#6C63FF', 'Sous-domaine', 'une partie du site, souvent « www »'],
      ['muso-exemple', '#E76F51', 'Nom de domaine', 'le nom choisi et réservé pour le site'],
      ['.ht', '#43A047', 'Extension', 'le type ou le pays : .com, .org, .ht (Haïti)'],
      ['/membres/carte.html', '#B5838D', 'Chemin', 'le dossier et la page sur le serveur'],
      ['?code=M001', '#5C6B80', 'Paramètre', 'une information en plus envoyée au serveur'],
    ], steps: [
      { b: 0, say: "Maintenant, découpons une adresse web complète. On l'appelle une URL. U R L veut dire Uniform Resource Locator : l'adresse unique d'une ressource, c'est-à-dire d'une page, d'une image, ou d'un fichier." },
      { b: 1, say: "Au début, le protocole : h t t p s. C'est la règle de communication entre le navigateur et le serveur. Le s veut dire sécurisé." },
      { b: 2, say: "Ensuite, le sous-domaine, souvent w w w, pour World Wide Web. Il est facultatif : beaucoup de sites marchent sans lui." },
      { b: 3, say: "Puis le nom de domaine, le nom choisi pour le site. Ici, muso tiret exemple. C'est ce nom que le DNS transforme en adresse IP." },
      { b: 4, say: "Puis l'extension du domaine. Point com pour une entreprise, point org pour une organisation, et point h t pour Haïti. Attention, ce n'est pas la même chose que l'extension d'un fichier, comme point HTML." },
      { b: 5, say: "Ensuite, le chemin : les dossiers, puis le fichier, sur le serveur. Exactement comme les chemins que vous avez appris dans la leçon un, mais avec des barres obliques normales." },
      { b: 6, say: "Enfin, après le point d'interrogation, un paramètre : une information en plus. Ici, code égal M zéro zéro un, pour afficher la carte d'un membre précis." },
      { b: 6, say: "Une URL, c'est comme une adresse postale : le pays, la ville, la rue, la maison, puis la chambre. Chaque partie précise un peu plus où aller." },
    ] },

    { kind: 'slide', chap: 'HTTP et HTTPS', title: 'HTTP et HTTPS : la langue du web', bullets: [
      ['HTTP', 'HyperText Transfer Protocol : la langue navigateur ↔ serveur'],
      ['HTTPS', 'la même langue, mais chiffrée : le cadenas 🔒'],
      ['GET', 'demander une page (lire)'],
      ['POST', 'envoyer des données (un formulaire)'],
    ], note: 'Image : HTTP, c’est une carte postale : tous ceux qui la tiennent peuvent la lire. HTTPS, c’est une lettre dans une enveloppe scellée. Ne tapez JAMAIS un mot de passe sur une page sans cadenas.', steps: [
      { b: 1, say: "H T T P veut dire HyperText Transfer Protocol. En français : le protocole de transfert d'hypertexte. Retenez simplement : c'est la langue commune que le navigateur et le serveur utilisent pour se parler." },
      { b: 2, say: "H T T P S, c'est la même langue, mais chiffrée, c'est-à-dire codée. Personne entre vous et le serveur ne peut lire ce qui passe. Le navigateur affiche alors un petit cadenas." },
      { b: 3, say: "Il existe plusieurs sortes de requêtes. La plus courante s'appelle GET, qui veut dire obtenir : demander une page, pour la lire." },
      { b: 4, say: "Une autre s'appelle POST, qui veut dire envoyer : par exemple, quand vous validez un formulaire d'inscription." },
      { b: 4, say: "Retenez l'image : H T T P, c'est une carte postale, tout le monde peut la lire en chemin. H T T P S, c'est une lettre dans une enveloppe scellée. Règle de sécurité : ne tapez jamais un mot de passe, ou un code de carte, sur une page sans cadenas." },
    ] },

    { kind: 'slide', chap: 'Les codes du serveur', title: 'Les codes de réponse du serveur', bullets: [
      ['200 · OK', 'la page est trouvée et envoyée — « Votre plat est servi »'],
      ['301 · Déplacée', 'la page a une nouvelle adresse — « Le magasin a déménagé »'],
      ['404 · Introuvable', 'la page n’existe pas — « Ce plat n’est pas au menu »'],
      ['500 · Erreur serveur', 'le serveur a un problème — « La cuisine est en panne »'],
    ], steps: [
      { b: 0, say: "À chaque requête, le serveur répond avec un code, un nombre à trois chiffres. Vous les verrez dans l'onglet Réseau des outils F12, dans la leçon trois." },
      { b: 1, say: "Deux cents veut dire OK. La page est trouvée, et envoyée. Au restaurant : votre plat est servi." },
      { b: 2, say: "Trois cent un veut dire : la page a déménagé. Le navigateur suit automatiquement la nouvelle adresse." },
      { b: 3, say: "Quatre cent quatre, le plus célèbre, veut dire : introuvable. La page demandée n'existe pas. Ce plat n'est pas au menu. Souvent, c'est une faute dans le nom du fichier, ou dans le chemin." },
      { b: 4, say: "Et cinq cents veut dire : erreur du serveur. La cuisine est en panne. Ce n'est pas la faute du visiteur, c'est le serveur qui a un problème." },
      { b: 4, say: "Petite astuce : les codes qui commencent par quatre, c'est souvent la faute de la demande. Ceux qui commencent par cinq, c'est la faute du serveur." },
    ] },

    { kind: 'slide', chap: 'Domaine et hébergement', title: 'Nom de domaine, hébergement, site web', bullets: [
      ['Nom de domaine', 'l’adresse du site, louée chaque année · = l’adresse de la maison'],
      ['Hébergement', 'l’espace sur un serveur, en ligne jour et nuit · = le terrain'],
      ['Site web', 'les fichiers : HTML, CSS, JS, images · = la maison elle-même'],
      ['Exemples', 'GitHub Pages, Netlify (gratuits) · un .com coûte ~10 à 20 $ US / an'],
    ], steps: [
      { b: 0, say: "Pour qu'un site soit en ligne, il faut trois choses. Prenons l'image d'une maison." },
      { b: 1, say: "Le nom de domaine, c'est l'adresse de la maison. On le loue chaque année, auprès d'une entreprise qu'on appelle un registraire." },
      { b: 2, say: "L'hébergement, c'est le terrain où l'on construit. C'est un espace sur un serveur, allumé jour et nuit, où l'on dépose les fichiers du site. Héberger veut dire : accueillir." },
      { b: 3, say: "Et le site web lui-même, c'est la maison : vos fichiers HTML, C S S, JavaScript, et vos images. C'est ça que vous allez apprendre à construire." },
      { b: 4, say: "Il existe des hébergements gratuits, comme GitHub Pages ou Netlify. Nous publierons votre site plus tard dans la formation. Un nom de domaine point com coûte en général entre dix et vingt dollars américains par an." },
    ] },

    { kind: 'slide', chap: 'Statique et dynamique', title: 'Site statique et site dynamique', bullets: [
      ['Site statique', 'des fichiers déjà prêts : tout le monde voit la même chose'],
      ['Exemples', 'site vitrine d’une MUSO, d’un restaurant, d’un événement'],
      ['Site dynamique', 'pages construites à la demande, souvent avec une base de données'],
      ['Exemples', 'Facebook, banque en ligne, application de gestion de MUSO'],
    ], note: 'Image : un site statique, c’est un menu imprimé, le même pour chaque client. Un site dynamique, c’est le tableau des plats du jour, réécrit chaque matin.', steps: [
      { b: 1, say: "Il existe deux grandes familles de sites. Le site statique est fait de fichiers déjà prêts. Tout le monde voit exactement la même chose." },
      { b: 2, say: "Par exemple, le site vitrine d'une MUSO, avec sa présentation, ses horaires de réunion et son contact." },
      { b: 3, say: "Le site dynamique construit les pages à la demande, souvent à partir d'une base de données. Une base de données, c'est un grand classeur où l'on range des informations de façon organisée. Chaque personne voit un contenu différent." },
      { b: 4, say: "Par exemple, Facebook, une banque en ligne, ou une application de gestion de MUSO, où chaque membre voit son propre solde." },
      { b: 4, say: "Nous commencerons par des sites statiques. Puis, avec JavaScript et Firebase, vous apprendrez à faire des applications dynamiques." },
    ] },

    { kind: 'slide', chap: 'Front-end et back-end', title: 'Front-end et back-end', bullets: [
      ['Front-end', 'côté client : tout ce que le visiteur voit et touche'],
      ['Langages', 'HTML, CSS, JavaScript'],
      ['Back-end', 'côté serveur : comptes, mots de passe, base de données'],
      ['Langages', 'Node.js, Python, PHP, SQL… (plus tard : Firebase)'],
    ], note: 'Image : le front-end, c’est la salle du restaurant (tables, décor, menu). Le back-end, c’est la cuisine : le client ne la voit pas, mais tout s’y prépare.', steps: [
      { b: 1, say: "Dernier couple de mots, très utilisé dans les offres d'emploi. Front-end veut dire : la partie de devant. C'est le côté client, tout ce que le visiteur voit et touche : les textes, les couleurs, les boutons." },
      { b: 2, say: "Le front-end utilise trois langages : HTML pour la structure, C S S pour l'apparence, et JavaScript pour le comportement." },
      { b: 3, say: "Back-end veut dire : la partie de derrière. C'est le côté serveur, ce qui se passe en coulisses : les comptes, les mots de passe, la base de données, les paiements." },
      { b: 4, say: "Il utilise d'autres langages, comme Node point J S, Python ou PHP. Dans le module sept, vous utiliserez Firebase, un service de Google qui fait une grande partie du back-end pour vous." },
      { b: 4, say: "Encore le restaurant : le front-end, c'est la salle, avec les tables et le décor. Le back-end, c'est la cuisine. Le client ne la voit pas, mais tout s'y prépare." },
    ] },

    { kind: 'flow', chap: 'Tout ensemble', title: 'Que se passe-t-il quand vous tapez une adresse ?', boxes: [
      ['1', 'Vous tapez', 'muso-exemple.ht dans le navigateur'],
      ['2', 'Le DNS', 'traduit le nom en adresse IP'],
      ['3', 'La requête', 'HTTPS part vers le serveur'],
      ['4', 'Le serveur', 'répond 200 et envoie les fichiers'],
      ['5', 'Le navigateur', 'lit le HTML, le CSS, le JS et dessine la page'],
    ], note: 'Tout ce trajet prend en général moins d’une seconde, même si le serveur est sur un autre continent.', steps: [
      { b: 0, say: "Mettons maintenant tous ces mots ensemble. Que se passe-t-il quand vous tapez une adresse ?" },
      { b: 1, say: "Un : vous tapez muso tiret exemple point h t dans la barre d'adresse du navigateur, puis Entrée." },
      { b: 2, say: "Deux : le DNS traduit ce nom en adresse IP, le numéro du serveur." },
      { b: 3, say: "Trois : le navigateur, qui est le client, envoie une requête en H T T P S vers ce serveur. Une requête GET, pour demander la page." },
      { b: 4, say: "Quatre : le serveur répond avec le code deux cents, et envoie les fichiers : HTML, C S S, JavaScript et images." },
      { b: 5, say: "Cinq : le navigateur lit ces fichiers, et dessine la page à l'écran." },
      { b: 5, say: "Et tout ce voyage prend en général moins d'une seconde, même si le serveur se trouve sur un autre continent !" },
    ] },

    { kind: 'slide', chap: 'Résumé', title: 'Le vocabulaire à retenir', bullets: [
      ['Internet / Web', 'le réseau / les pages reliées par des liens'],
      ['Client / Serveur', 'celui qui demande / celui qui garde et envoie'],
      ['IP / DNS', 'le numéro d’un appareil / l’annuaire nom → numéro'],
      ['URL / HTTP(S)', 'l’adresse complète / la langue (sécurisée) du web'],
      ['Hébergement', 'l’espace sur un serveur où le site est en ligne'],
      ['Front / Back', 'ce que l’on voit / ce qui se passe en coulisses'],
    ], steps: [
      { b: 1, say: "Résumons. Internet, c'est le réseau. Le Web, ce sont les pages reliées par des liens." },
      { b: 2, say: "Le client demande. Le serveur garde le site, et l'envoie." },
      { b: 3, say: "L'adresse IP est le numéro d'un appareil. Le DNS est l'annuaire qui transforme un nom en numéro." },
      { b: 4, say: "L'URL est l'adresse complète d'une page. H T T P est la langue du web, et H T T P S sa version sécurisée, avec le cadenas." },
      { b: 5, say: "L'hébergement, c'est l'espace sur un serveur où le site est en ligne." },
      { b: 6, say: "Et le front-end, c'est ce que l'on voit. Le back-end, ce qui se passe en coulisses." },
    ] },

    { kind: 'title', chap: 'La suite', title: 'Bravo !', sub: 'Ensuite · Leçon 03 · Le navigateur et ses outils (F12)', steps: [
      { say: "Bravo ! Vous connaissez maintenant les mots de base du web. Vous les reconnaîtrez dans toutes les prochaines leçons." },
      { say: "Ouvrez votre lexique : chaque mot de cette vidéo y est expliqué, avec une phrase en créole. Faites aussi les exercices de la fiche, surtout le jeu des définitions." },
      { say: "Ensuite, regardez la leçon trois. Vous verrez de vos propres yeux les requêtes, les codes deux cents et quatre cent quatre, dans les outils du navigateur. À tout de suite !" },
    ] },
  ],
};
