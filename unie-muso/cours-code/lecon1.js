// Leçon 1 — HTML : la structure d'une page. Données fictives uniquement.
const L = (s) => s.replace(/^\n/, '').replace(/\n$/, '').split('\n');

module.exports = {
  num: 1,
  title: 'HTML : la structure d’une page',
  scenes: [
    { kind: 'title', chap: 'Introduction', title: 'Apprendre à coder', sub: 'Leçon 1 · HTML : la structure d’une page', steps: [
      { say: "Bonjour, et bienvenue dans votre première leçon de programmation." },
      { say: "Dans ce cours, vous allez apprendre à créer des applications, comme votre application de gestion de MUSO." },
      { say: "Aujourd'hui, nous commençons par la base de tout site et de toute application web : le HTML." },
      { say: "À la fin de cette leçon, vous aurez créé vous-même la carte de membre d'une MUSO. Allons-y !" },
    ] },

    { kind: 'slide', chap: 'Les trois langages', title: 'Une page web, c’est comme une maison', bullets: [
      ['HTML', 'les murs : la structure et le contenu'],
      ['CSS', 'la peinture : les couleurs, la taille, la disposition'],
      ['JavaScript', 'l’électricité : les calculs et les boutons qui réagissent'],
      ['Votre application MUSO', 'utilise les trois, exactement comme ça'],
    ], steps: [
      { b: 0, say: "Pour comprendre, imaginez qu'une page web est une maison." },
      { b: 1, say: "Le HTML, ce sont les murs. Il dit ce qu'il y a dans la page : un titre, un paragraphe, un tableau, un bouton." },
      { b: 2, say: "Le CSS, c'est la peinture et la décoration. Il dit de quelle couleur, de quelle taille, et à quel endroit chaque chose apparaît." },
      { b: 3, say: "Et le JavaScript, c'est l'électricité. C'est lui qui fait les calculs, et qui fait réagir les boutons quand on clique." },
      { b: 4, say: "Votre application de MUSO utilise ces trois langages. La carte de membre, le tableau des cotisations, le calcul des amendes : tout est fait avec eux." },
      { b: 4, say: "Aujourd'hui, on construit les murs. Donc, le HTML." },
    ] },

    { kind: 'slide', chap: 'Les outils', title: 'Les outils à installer (gratuits)', bullets: [
      ['Visual Studio Code', 'l’éditeur pour écrire le code · code.visualstudio.com'],
      ['Google Chrome', 'le navigateur pour voir le résultat'],
      ['Live Server', 'une extension de VS Code : la page se recharge toute seule'],
      ['Sur le téléphone', 'l’application Acode, pour pratiquer partout'],
    ], steps: [
      { b: 0, say: "Pour coder, il vous faut deux outils gratuits sur votre ordinateur." },
      { b: 1, say: "Le premier, c'est Visual Studio Code. C'est l'éditeur où vous écrivez le code. Vous le téléchargez sur le site code point visual studio point com." },
      { b: 2, say: "Le deuxième, c'est un navigateur, comme Google Chrome. C'est là que vous voyez le résultat de votre code." },
      { b: 3, say: "Dans Visual Studio Code, installez aussi l'extension Live Server. Avec elle, la page se met à jour toute seule chaque fois que vous enregistrez." },
      { b: 4, say: "Et si vous êtes loin de l'ordinateur, l'application Acode, sur Android, vous permet de pratiquer sur le téléphone." },
    ] },

    { kind: 'slide', chap: 'Les outils', title: 'Votre premier fichier', bullets: [
      ['1', 'Créez un dossier « cours-html » sur le bureau'],
      ['2', 'Dans VS Code : Fichier → Ouvrir le dossier'],
      ['3', 'Nouveau fichier : index.html'],
      ['4', 'Clic droit → Open with Live Server'],
    ], steps: [
      { b: 1, say: "Maintenant, préparons votre espace de travail. Créez un dossier appelé cours tiret HTML, sur votre bureau." },
      { b: 2, say: "Ouvrez Visual Studio Code, puis cliquez sur Fichier, et Ouvrir le dossier. Choisissez votre dossier cours HTML." },
      { b: 3, say: "Créez un nouveau fichier, et appelez-le index point HTML. L'extension point HTML est très importante : elle dit à l'ordinateur que c'est une page web." },
      { b: 4, say: "Enfin, faites un clic droit dans le fichier, et choisissez Open with Live Server. Votre page s'ouvre dans le navigateur." },
    ] },

    { kind: 'code', chap: 'Les balises', title: 'Une balise, c’est une étiquette', code: L(`
<p>Bonjour la MUSO !</p>
`), steps: [
      { n: 0, say: "Le HTML fonctionne avec des balises. Une balise, c'est comme une étiquette que l'on colle autour d'un texte, pour dire ce que c'est." },
      { n: 1, hl: [1], say: "Regardez cette ligne. On écrit le signe plus petit que, la lettre p, puis le signe plus grand que. C'est la balise ouvrante." },
      { n: 1, hl: [1], say: "Le p veut dire paragraphe. Ensuite vient le texte : Bonjour la MUSO." },
      { n: 1, hl: [1], say: "Et à la fin, on ferme avec la même balise, mais avec une barre oblique devant le p. C'est la balise fermante." },
      { n: 1, hl: [1], say: "Le tout, la balise ouvrante, le texte et la balise fermante, s'appelle un élément. Et à droite, vous voyez le résultat : le navigateur affiche seulement le texte." },
      { n: 1, say: "Retenez bien cette règle : presque toute balise qui s'ouvre doit se fermer." },
    ] },

    { kind: 'code', chap: 'La structure', title: 'La structure de base d’une page', code: L(`
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <title>Ma MUSO</title>
  </head>
  <body>
    <h1>Bienvenue à la MUSO Espoir</h1>
    <p>Ensemble, on avance.</p>
  </body>
</html>
`), steps: [
      { n: 0, say: "Chaque page HTML a toujours la même structure de base. Construisons-la ligne par ligne." },
      { n: 1, hl: [1], say: "La première ligne, doctype HTML, dit au navigateur : attention, ceci est une page HTML moderne." },
      { n: 2, hl: [2], say: "Ensuite, la balise HTML ouvre toute la page. L'attribut lang égal f r indique que la page est en français." },
      { n: 3, hl: [3], say: "La balise head, c'est la tête de la page. Elle contient des informations que l'on ne voit pas directement dans la page." },
      { n: 4, hl: [4], say: "La balise meta charset égal U T F 8 permet d'afficher correctement les accents, comme le é ou le è." },
      { n: 5, hl: [5], say: "La balise title donne le titre qui apparaît dans l'onglet du navigateur. Ici : Ma MUSO." },
      { n: 6, hl: [6], say: "Puis on ferme la tête." },
      { n: 7, hl: [7], say: "La balise body, c'est le corps de la page. Tout ce que l'utilisateur voit se trouve ici." },
      { n: 9, hl: [8, 9], say: "Dans le corps, on met un grand titre avec h1, et un paragraphe avec p. Regardez à droite : ils apparaissent." },
      { n: 11, hl: [10, 11], say: "Enfin, on ferme le corps, puis on ferme la page." },
      { n: 11, say: "Remarquez les espaces au début des lignes. On les appelle l'indentation. Ils ne changent rien au résultat, mais ils rendent le code beaucoup plus facile à lire." },
    ] },

    { kind: 'code', chap: 'Titres et paragraphes', title: 'Les titres : de h1 à h6', code: L(`
<h1>MUSO Espoir</h1>
<h2>Les caisses</h2>
<p>Chaque membre cotise chaque mois.</p>
<h3>Caisse verte</h3>
<p>C'est l'épargne du membre.</p>
<h3>Caisse rouge</h3>
<p>C'est la caisse de solidarité.</p>
`), steps: [
      { n: 1, hl: [1], say: "Pour les titres, le HTML a six niveaux, de h1 à h6. Le h1 est le titre principal, le plus important." },
      { n: 2, hl: [2], say: "Le h2 est un sous-titre. Ici : Les caisses." },
      { n: 3, hl: [3], say: "Sous un titre, on écrit le texte dans des paragraphes, avec la balise p." },
      { n: 5, hl: [4, 5], say: "Le h3 est un titre encore plus petit, pour une sous-partie. Ici, la caisse verte, avec son paragraphe." },
      { n: 7, hl: [6, 7], say: "Et la même chose pour la caisse rouge." },
      { n: 7, say: "Un conseil important : utilisez un seul h1 par page, et respectez l'ordre des niveaux, comme dans un cahier bien organisé." },
    ] },

    { kind: 'code', chap: 'Les listes', title: 'Les listes : ul et ol', code: L(`
<h2>Nos caisses</h2>
<ul>
  <li>Caisse verte : épargne</li>
  <li>Caisse rouge : solidarité</li>
  <li>Caisse des prêts</li>
</ul>
<h2>Ordre du jour</h2>
<ol>
  <li>Prière</li>
  <li>Cotisations</li>
  <li>Demandes de prêt</li>
</ol>
`), steps: [
      { n: 1, say: "Pour faire une liste, il y a deux types de listes." },
      { n: 6, hl: [2, 6], say: "La balise u l crée une liste à puces, c'est-à-dire avec des petits points. U L veut dire liste non ordonnée." },
      { n: 6, hl: [3, 4, 5], say: "Chaque élément de la liste est dans une balise l i. Ici, nos trois caisses." },
      { n: 12, hl: [8, 12], say: "La balise o l crée une liste numérotée. O L veut dire liste ordonnée. Parfait pour l'ordre du jour d'une réunion." },
      { n: 12, hl: [9, 10, 11], say: "Regardez à droite : le navigateur numérote tout seul, un, deux, trois. Si vous ajoutez un point, la numérotation se met à jour automatiquement." },
    ] },

    { kind: 'code', chap: 'Les tableaux', title: 'Les tableaux : les cotisations d’un membre', code: L(`
<table border="1">
  <tr>
    <th>Mois</th>
    <th>Caisse verte</th>
    <th>Caisse rouge</th>
  </tr>
  <tr>
    <td>Janvier</td>
    <td>500 HTG</td>
    <td>50 HTG</td>
  </tr>
  <tr>
    <td>Février</td>
    <td>500 HTG</td>
    <td>50 HTG</td>
  </tr>
</table>
`), steps: [
      { n: 0, say: "Les tableaux sont très importants pour une MUSO : cotisations, prêts, amendes, tout se présente en tableau." },
      { n: 1, hl: [1], say: "Un tableau commence avec la balise table. L'attribut border égal un ajoute des bordures, pour bien voir les cases." },
      { n: 6, hl: [2, 6], say: "Chaque ligne du tableau est dans une balise t r, qui veut dire table row, c'est-à-dire ligne du tableau." },
      { n: 6, hl: [3, 4, 5], say: "Dans la première ligne, on utilise t h pour les cases d'en-tête. Le texte est en gras et centré. Ici : Mois, caisse verte, caisse rouge." },
      { n: 11, hl: [8, 9, 10], say: "Pour les lignes suivantes, on utilise t d, pour les cases normales. Janvier, cinq cents gourdes, et cinquante gourdes." },
      { n: 17, hl: [12, 13, 14, 15, 16], say: "On ajoute une nouvelle ligne pour février, de la même façon." },
      { n: 17, hl: [17], say: "Et on ferme le tableau. Regardez à droite : c'est exactement comme une page du carnet de cotisation, mais sur l'écran." },
      { n: 17, say: "Retenez : table pour le tableau, t r pour chaque ligne, t h pour les titres de colonnes, et t d pour chaque case." },
    ] },

    { kind: 'code', chap: 'Images et liens', title: 'Images, liens et commentaires', code: L(`
<img src="logo.png" alt="Logo de la MUSO" width="120">
<p>Écrivez-nous sur
  <a href="https://wa.me/50900000000">WhatsApp</a>
</p>
<!-- Un commentaire : le navigateur ne l'affiche pas -->
<p>Fin de la page.</p>
`), steps: [
      { n: 1, hl: [1], say: "Pour afficher une image, on utilise la balise i m g. Elle n'a pas de balise fermante, car elle ne contient pas de texte." },
      { n: 1, hl: [1], say: "Elle a des attributs. Un attribut, c'est une information en plus, écrite dans la balise : un nom, le signe égal, et une valeur entre guillemets." },
      { n: 1, hl: [1], say: "L'attribut s r c donne le nom du fichier de l'image. L'attribut alt décrit l'image, si elle ne s'affiche pas. Et width donne sa largeur." },
      { n: 4, hl: [3], say: "Pour créer un lien, on utilise la balise a. L'attribut h r e f donne l'adresse où le lien envoie. Ici, vers WhatsApp." },
      { n: 4, hl: [2, 3, 4], say: "Remarquez que le lien est à l'intérieur du paragraphe. On peut mettre des balises les unes dans les autres. On dit qu'elles sont imbriquées." },
      { n: 6, hl: [5], say: "Et voici un commentaire. Il commence par plus petit que, point d'exclamation, et deux tirets. Le navigateur ne l'affiche pas." },
      { n: 6, hl: [5], say: "Les commentaires servent à laisser des notes pour vous, ou pour les autres programmeurs. C'est une très bonne habitude." },
    ] },

    { kind: 'code', chap: 'Les formulaires', title: 'Les formulaires : inscrire un membre', code: L(`
<h2>Nouveau membre</h2>
<form>
  <label>Nom complet</label>
  <input type="text" placeholder="Ex. : Marie Joseph">
  <label>Téléphone</label>
  <input type="tel" placeholder="+509 ...">
  <label>Date d'entrée</label>
  <input type="date">
  <button>Enregistrer</button>
</form>
`), steps: [
      { n: 1, say: "Dans votre application, quand le trésorier ajoute un membre, il remplit un formulaire. Voyons comment on le construit." },
      { n: 10, hl: [2, 10], say: "Un formulaire est dans une balise form." },
      { n: 10, hl: [3], say: "La balise label est l'étiquette du champ. Elle dit à l'utilisateur ce qu'il doit écrire." },
      { n: 10, hl: [4], say: "La balise input crée une case où l'on peut écrire. Le type text, c'est pour du texte. Et placeholder affiche un exemple en gris." },
      { n: 10, hl: [6], say: "Le type tel est fait pour un numéro de téléphone. Sur le téléphone, il ouvre directement le clavier des chiffres." },
      { n: 10, hl: [8], say: "Le type date affiche un calendrier pour choisir la date. Pas besoin de le programmer : le navigateur le fait pour vous." },
      { n: 10, hl: [9], say: "Enfin, la balise button crée un bouton. Pour l'instant, il ne fait rien. Dans la leçon sur le JavaScript, nous lui apprendrons à enregistrer le membre." },
    ] },

    { kind: 'code', chap: 'Exercice', title: 'Exercice : la carte de membre', code: L(`
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Carte de membre</title>
</head>
<body>
  <h1>MUSO Espoir</h1>
  <h2>Carte de membre</h2>
  <p><strong>Nom :</strong> Marie Joseph</p>
  <p><strong>Code :</strong> M001</p>
  <p><strong>Statut :</strong> À jour</p>
  <h3>Cotisations</h3>
  <table border="1">
    <tr><th>Mois</th><th>Montant</th></tr>
    <tr><td>Janvier</td><td>500 HTG</td></tr>
    <tr><td>Février</td><td>500 HTG</td></tr>
  </table>
  <button>Voir mes prêts</button>
</body>
</html>
`), steps: [
      { n: 0, say: "C'est le moment de tout mettre ensemble. Nous allons créer la carte de membre de Marie Joseph, une membre imaginaire." },
      { n: 7, hl: [1, 2, 3, 4, 5, 6, 7], say: "On commence par la structure de base, que vous connaissez maintenant : doctype, HTML, head avec le charset et le titre, puis body." },
      { n: 9, hl: [8, 9], say: "Le nom de la MUSO en titre principal, et Carte de membre en sous-titre." },
      { n: 12, hl: [10, 11, 12], say: "Puis trois paragraphes pour le nom, le code et le statut. La balise strong met un mot en gras, pour le mettre en valeur." },
      { n: 18, hl: [13, 14, 15, 16, 17, 18], say: "Ensuite, le tableau des cotisations. Ici, j'ai écrit chaque ligne du tableau sur une seule ligne de code. C'est aussi correct, et plus court." },
      { n: 21, hl: [19, 20, 21], say: "Et pour finir, un bouton, puis on ferme le corps et la page." },
      { n: 21, say: "Regardez le résultat à droite. Ce n'est pas encore très joli, mais toute la structure est là. Dans la prochaine leçon, avec le CSS, nous la rendrons belle, avec des couleurs, comme la carte de votre application." },
      { n: 21, say: "Votre exercice : mettez la vidéo en pause, et recopiez ce code dans votre fichier index point HTML. Ne copiez-collez pas : tapez-le vous-même, c'est comme ça que l'on apprend." },
      { n: 21, say: "Ensuite, changez le nom du membre, ajoutez le mois de mars dans le tableau, et ajoutez une ligne pour la caisse rouge." },
    ] },

    { kind: 'slide', chap: 'Résumé', title: 'Ce que vous avez appris', bullets: [
      ['Structure', '<!DOCTYPE html>, html, head, body'],
      ['Textes', 'h1 à h6, p, strong'],
      ['Listes', 'ul, ol, li'],
      ['Tableaux', 'table, tr, th, td'],
      ['Autres', 'img, a, commentaires, form, label, input, button'],
    ], steps: [
      { b: 1, say: "Faisons le résumé. Vous connaissez la structure de base de toute page : doctype, HTML, head et body." },
      { b: 2, say: "Vous savez écrire des titres, de h1 à h6, des paragraphes avec p, et du texte en gras avec strong." },
      { b: 3, say: "Vous savez faire des listes à puces avec u l, et des listes numérotées avec o l." },
      { b: 4, say: "Vous savez construire un tableau avec table, t r, t h et t d." },
      { b: 5, say: "Et vous savez ajouter des images, des liens, des commentaires, et un formulaire avec des champs et un bouton." },
    ] },

    { kind: 'title', chap: 'Prochaine leçon', title: 'Bravo !', sub: 'Prochaine leçon · CSS : rendre la carte de membre belle', steps: [
      { say: "Bravo ! Vous venez de faire le premier pas pour devenir programmeur." },
      { say: "Pratiquez trente minutes par jour, même quand c'est difficile. La régularité est plus importante que la vitesse." },
      { say: "Si une ligne de code vous bloque, envoyez-la-moi, et je vous l'explique." },
      { say: "Dans la prochaine leçon, nous apprendrons le CSS, pour donner des couleurs et une belle forme à la carte de membre. À très bientôt !" },
    ] },
  ],
};
