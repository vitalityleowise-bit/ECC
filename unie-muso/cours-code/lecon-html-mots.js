// Complément B (module M1, avec la vidéo des leçons 05-06) — Les mots du HTML expliqués. Données fictives.
const L = (s) => s.replace(/^\n/, '').replace(/\n$/, '').split('\n');

module.exports = {
  num: 'B',
  title: 'Les mots du HTML expliqués',
  scenes: [
    { kind: 'title', chap: 'Introduction', title: 'Les mots du HTML', sub: 'Complément B · Balise, élément, attribut…', steps: [
      { say: "Bonjour ! Dans la vidéo sur la structure d'une page, vous avez vu beaucoup de nouveaux mots : balise, élément, attribut, head, body. Aujourd'hui, on prend le temps de les expliquer un par un, très simplement." },
      { say: "Si un mot de la première vidéo HTML vous a semblé flou, cette vidéo est faite pour vous. Et après, revoyez la première : vous la comprendrez beaucoup mieux." },
    ] },

    { kind: 'url', chap: 'Le nom HTML', title: 'HTML : HyperText Markup Language', ufs: 46, parts: [
      ['HyperText', '#2A9D8F', 'HyperText', 'du texte avec des LIENS vers d’autres pages : ce qui relie le Web'],
      [' Markup', '#6C63FF', 'Markup = balisage', 'on ENTOURE le contenu d’étiquettes pour dire ce qu’il est'],
      [' Language', '#E76F51', 'Language = langage', 'des RÈGLES que tous les navigateurs comprennent'],
    ], note: 'Le HTML n’est PAS un langage de programmation : il ne calcule rien et ne prend pas de décision. Il DÉCRIT le contenu : ceci est un titre, ceci est une liste.', steps: [
      { b: 0, say: "D'abord, que veut dire HTML ? Ce sont les initiales de trois mots anglais : HyperText Markup Language." },
      { b: 1, say: "HyperText, c'est du texte qui contient des liens vers d'autres pages. On clique, et on va ailleurs. Ce sont ces liens qui relient tout le Web." },
      { b: 2, say: "Markup veut dire balisage. Baliser, c'est entourer le contenu avec des étiquettes, pour dire ce qu'il est." },
      { b: 3, say: "Et Language veut dire langage : un ensemble de règles, que tous les navigateurs du monde comprennent." },
      { b: 3, say: "Attention : le HTML n'est pas un langage de programmation. Il ne fait pas de calculs, et ne prend pas de décisions. Il décrit seulement le contenu : ceci est un titre, ceci est un paragraphe, ceci est une liste. Les calculs, ce sera le travail du JavaScript." },
    ] },

    { kind: 'slide', chap: 'La balise', title: 'La balise : une étiquette sur un carton', bullets: [
      ['Balise', 'un mot entre les signes < et >  :  <p>'],
      ['Balise ouvrante', '<p>  : « ici commence un paragraphe »'],
      ['Balise fermante', '</p>  : même nom, avec une barre / devant'],
    ], note: 'Image : quand on déménage, on écrit « Cuisine », « Chambre », « Fragile » sur les cartons. Les porteurs savent quoi faire. Les balises sont ces étiquettes pour le navigateur.', steps: [
      { b: 1, say: "Le mot le plus important du HTML, c'est la balise. Une balise, c'est un mot placé entre le signe plus petit que, et le signe plus grand que. Par exemple, p, entre ces deux signes." },
      { b: 2, say: "La balise ouvrante dit : ici commence quelque chose. Par exemple, ici commence un paragraphe." },
      { b: 3, say: "La balise fermante dit : ici, ça se termine. Elle a le même nom, avec une barre oblique devant." },
      { b: 3, say: "Pensez à un déménagement. On écrit Cuisine, Chambre, ou Fragile sur les cartons. Les porteurs savent alors quoi faire de chaque carton. Les balises sont ces étiquettes, pour le navigateur." },
    ] },

    { kind: 'url', chap: 'L’élément', title: 'Anatomie d’un élément HTML', ufs: 44, parts: [
      ['<p class="intro">', '#2A9D8F', 'Balise ouvrante', 'le nom de la balise entre < > (+ des attributs)'],
      ['Bonjour la MUSO', '#E9A23B', 'Contenu', 'ce que le visiteur voit'],
      ['</p>', '#E76F51', 'Balise fermante', 'même nom, avec une / devant'],
    ], note: 'ÉLÉMENT = balise ouvrante + contenu + balise fermante. Image : un sandwich. Le pain du dessus et le pain du dessous tiennent la garniture. Sans le pain du dessous, tout tombe.', steps: [
      { b: 0, say: "Maintenant, une différence importante entre deux mots : la balise, et l'élément." },
      { b: 1, say: "Voici d'abord la balise ouvrante. Elle contient le nom, p, et parfois des informations en plus, comme ici class égal intro. Nous allons en parler juste après." },
      { b: 2, say: "Au milieu, le contenu : Bonjour la MUSO. C'est ce que le visiteur voit à l'écran." },
      { b: 3, say: "Et à la fin, la balise fermante." },
      { b: 3, say: "Le tout ensemble, balise ouvrante, contenu, et balise fermante, s'appelle un élément. Pensez à un sandwich : le pain du dessus et le pain du dessous tiennent la garniture. Sans le pain du dessous, tout tombe. C'est pareil avec une balise fermante oubliée." },
    ] },

    { kind: 'code', chap: 'L’attribut', title: 'L’attribut : une information en plus', code: L(`
<html lang="fr">
<p class="intro">Bonjour la MUSO</p>
<a href="contact.html">Nous contacter</a>
<img src="logo.png" alt="Logo de la MUSO">
`), steps: [
      { n: 4, say: "Un attribut, c'est une information en plus, placée dans la balise ouvrante. Il s'écrit toujours de la même façon : un nom, le signe égal, puis une valeur entre guillemets." },
      { n: 4, hl: [1], say: "Ligne un : l'attribut lang, avec la valeur f r. Il dit au navigateur que la page est en français." },
      { n: 4, hl: [2], say: "Ligne deux : l'attribut class, avec la valeur intro. Il donne un nom au paragraphe, pour pouvoir le décorer plus tard avec le C S S." },
      { n: 4, hl: [3], say: "Ligne trois : l'attribut href, sur un lien. Il dit où le lien doit aller. Ici, vers la page contact point HTML." },
      { n: 4, hl: [4], say: "Ligne quatre : l'image a deux attributs. src, pour source, dit quel fichier afficher. Et alt, pour alternative, décrit l'image avec des mots, pour les personnes aveugles, ou si l'image ne se charge pas." },
      { n: 4, say: "Retenez la forme : nom, égal, valeur entre guillemets. Comme sur une fiche d'inscription : Nom égal Marie, Code égal M zéro zéro un." },
    ] },

    { kind: 'code', chap: 'Les éléments vides', title: 'Les éléments vides : br, hr, img, meta', code: L(`
<p>Adresse :<br>
12, rue des Fleurs<br>
Jacmel, Haïti</p>
<hr>
<p>Merci de votre visite.</p>
`), steps: [
      { n: 5, say: "Presque toutes les balises vont par deux. Mais certaines sont seules : elles n'ont pas de contenu, et pas de balise fermante. On les appelle des éléments vides." },
      { n: 5, hl: [1, 2, 3], say: "La balise b r fait un retour à la ligne, à l'intérieur d'un même paragraphe. Parfait pour une adresse, ou un poème. B R vient de l'anglais break : casser la ligne." },
      { n: 5, hl: [4], say: "La balise h r trace une ligne de séparation horizontale, entre deux thèmes. H R vient de horizontal rule : règle horizontale." },
      { n: 5, say: "Les balises image, et meta, que vous connaissez, sont aussi des éléments vides. Attention : n'utilisez pas une pile de b r pour faire de l'espace. L'espace, ce sera le travail du C S S." },
    ] },

    { kind: 'slide', chap: 'Les règles', title: 'Les 5 règles d’écriture du HTML', bullets: [
      ['1. Fermer', 'chaque balise qui s’ouvre : <p>…</p>'],
      ['2. Minuscules', '<p> plutôt que <P> : c’est la norme'],
      ['3. Guillemets', 'autour des valeurs : lang="fr"'],
      ['4. Éléments vides', '<br> <hr> <img> <meta> : pas de fermeture'],
      ['5. Ordre inverse', '<p><strong>…</strong></p>  et jamais  </p></strong>'],
    ], note: 'Image : des boîtes rangées les unes dans les autres. On ferme la petite boîte AVANT de fermer la grande.', steps: [
      { b: 1, say: "Voici les cinq règles d'écriture. Une : fermez chaque balise qui s'ouvre. Un oubli peut transformer toute la suite de la page." },
      { b: 2, say: "Deux : écrivez les balises en minuscules. Les majuscules marchent aussi, mais la minuscule est la norme des professionnels." },
      { b: 3, say: "Trois : mettez toujours les valeurs des attributs entre guillemets." },
      { b: 4, say: "Quatre : connaissez les éléments vides, qui n'ont pas de fermeture." },
      { b: 5, say: "Cinq, très important : fermez dans l'ordre inverse de l'ouverture. Si vous ouvrez p, puis strong, vous fermez d'abord strong, puis p. Les balises ne doivent jamais se croiser." },
      { b: 5, say: "Pensez à des boîtes rangées les unes dans les autres : on ferme la petite boîte avant de fermer la grande." },
    ] },

    { kind: 'tree', chap: 'L’arbre HTML', title: 'Les éléments s’emboîtent : l’arbre HTML', root: 'Arbre de la page (DOM)', items: [
      [0, 'd', '<html>', 'grand-parent'],
      [1, 'd', '<head>', 'parent'],
      [2, 'f', '<title>', 'enfant'],
      [2, 'f', '<meta>', 'enfant'],
      [1, 'd', '<body>', 'parent'],
      [2, 'f', '<h1>', 'enfant'],
      [2, 'f', '<p>', 'enfant'],
      [2, 'd', '<ul>', 'enfant… et parent'],
      [3, 'f', '<li>', 'enfant'],
      [3, 'f', '<li>', 'enfant'],
    ], steps: [
      { n: 10, note: 'Comme les dossiers de la leçon 01 : les éléments se rangent les uns dans les autres.', say: "Les éléments se rangent les uns dans les autres, exactement comme les dossiers de la leçon un. Cela forme un arbre." },
      { n: 10, hl: [1], note: 'PARENT : l’élément qui en contient un autre.', say: "Tout en haut, l'élément html contient toute la page. On dit que c'est le parent, ou même le grand-parent, de tous les autres." },
      { n: 10, hl: [5, 6, 7, 8], note: 'ENFANT : l’élément contenu dans un autre.', say: "L'élément body contient h1, p et u l. On dit que h1, p et u l sont ses enfants." },
      { n: 10, hl: [6, 7, 8], note: 'FRÈRES : les enfants du même parent.', say: "Et h1, p et u l, qui ont le même parent, sont des frères." },
      { n: 10, hl: [8, 9, 10], note: 'Un élément peut être enfant ET parent à la fois.', say: "Remarquez : u l est l'enfant de body, mais aussi le parent des deux l i. Comme dans une famille, on peut être enfant et parent en même temps." },
      { n: 10, say: "Le navigateur appelle cet arbre le DOM. Vous l'avez déjà vu : c'est ce que montre l'onglet Éléments, quand vous appuyez sur F12. Nous l'utiliserons beaucoup avec le JavaScript." },
    ] },

    { kind: 'slide', chap: 'head et body', title: 'head et body : l’étiquette et le contenu du colis', bullets: [
      ['<head>', 'l’en-tête : infos pour le navigateur et Google · invisible'],
      ['<body>', 'le corps : tout le contenu visible · 95 % de votre code'],
    ], note: 'Image : un colis par la poste. L’étiquette collée dessus (nom, adresse, « fragile ») sert au transporteur : c’est le <head>. Ce qu’il y a dans le carton, c’est le <body>.', steps: [
      { b: 1, say: "Toute page a deux grandes parties. Le head, qui veut dire la tête, ou l'en-tête. Il contient les informations pour le navigateur et pour les moteurs de recherche comme Google. Le visiteur ne le voit pas dans la page." },
      { b: 2, say: "Le body, qui veut dire le corps. Il contient tout ce que le visiteur voit : titres, paragraphes, images, listes, formulaires. C'est là que vous écrirez presque tout votre code." },
      { b: 2, say: "Imaginez un colis envoyé par la poste. L'étiquette collée dessus, avec le nom, l'adresse, et le mot fragile, sert au transporteur : c'est le head. Ce qu'il y a dans le carton, et que le destinataire découvre en l'ouvrant, c'est le body." },
    ] },

    { kind: 'slide', chap: 'head et body', title: 'Pourquoi chaque ligne du head compte', bullets: [
      ['Sans charset UTF-8', '« Miragoâne » s’affiche « MiragoÃ¢ne » : accents cassés'],
      ['Sans viewport', 'sur téléphone, la page est minuscule'],
      ['Sans title', 'l’onglet montre le nom du fichier ; Google ne sait pas nommer la page'],
      ['Sans lang="fr"', 'la lecture vocale prend un accent anglais, la traduction se trompe'],
    ], steps: [
      { b: 0, say: "Chaque ligne du head a un rôle. Regardons ce qui arrive si on l'oublie." },
      { b: 1, say: "Sans meta charset U T F huit, les accents se cassent. Miragoâne peut devenir des symboles bizarres. U T F huit, c'est l'encodage : la table qui dit à l'ordinateur comment écrire chaque lettre, y compris é, è, à et ç." },
      { b: 2, say: "Sans meta viewport, la page s'affiche en tout petit sur un téléphone, comme un ordinateur vu de loin. Viewport veut dire : la fenêtre d'affichage." },
      { b: 3, say: "Sans title, l'onglet du navigateur affiche le nom du fichier, et Google ne sait pas comment appeler votre page." },
      { b: 4, say: "Et sans lang égal f r, le lecteur d'écran des personnes aveugles lit le français avec un accent anglais, et le traducteur automatique se trompe." },
    ] },

    { kind: 'code', chap: 'Mettre en valeur', title: 'strong et em : important ou accentué', code: L(`
<p><strong>Attention :</strong> la réunion commence à 9 h.</p>
<p>Je t'ai dit <em>samedi</em>, pas dimanche.</p>
`), steps: [
      { n: 2, hl: [1], say: "La balise strong veut dire : fort, important. Elle signale un texte important ou urgent. Le navigateur l'affiche en gras." },
      { n: 2, hl: [2], say: "La balise e m veut dire emphase, c'est-à-dire accent. On insiste sur un mot, comme quand la voix monte en parlant. Le navigateur l'affiche en italique." },
      { n: 2, say: "Il existe aussi b et i, qui mettent en gras et en italique. Mais ils changent seulement l'apparence, sans donner de sens. Préférez strong et e m. Le gras purement décoratif se fera avec le C S S." },
      { n: 2, say: "Une image : strong, c'est le panneau rouge Danger. E m, c'est la voix qui monte sur un mot quand on raconte une histoire." },
    ] },

    { kind: 'code', chap: 'Les listes', title: 'ul, ol, li : que veulent dire ces lettres ?', code: L(`
<h2>À apporter à la réunion</h2>
<ul>
  <li>Le carnet de cotisation</li>
  <li>Un stylo</li>
</ul>
<h2>Ordre du jour</h2>
<ol>
  <li>Prière</li>
  <li>Cotisations</li>
  <li>Demandes de prêt</li>
</ol>
`), steps: [
      { n: 5, hl: [2, 5], say: "U L vient de l'anglais unordered list : liste non ordonnée. C'est une liste à puces, quand l'ordre n'a pas d'importance. Comme la liste du marché : peu importe si on achète le riz avant l'huile." },
      { n: 5, hl: [3, 4], say: "Chaque élément de la liste est dans une balise l i, pour list item : élément de liste." },
      { n: 11, hl: [7, 11], say: "O L vient de ordered list : liste ordonnée. Le navigateur numérote tout seul. On l'utilise quand l'ordre compte : des étapes, un classement, un ordre du jour." },
      { n: 11, say: "Comme une recette : si vous mettez le riz avant d'avoir cuit les pois, le plat est raté. L'ordre compte, donc on utilise o l." },
    ] },

    { kind: 'code', chap: 'Les commentaires', title: 'Le commentaire : une note pour le programmeur', code: L(`
<!-- En-tête du site -->
<h1>MUSO Lespwa</h1>
<!-- À faire : ajouter le logo -->
<h2>Nos activités</h2>
`), steps: [
      { n: 4, hl: [1, 3], say: "Un commentaire s'écrit entre plus petit que, point d'exclamation, deux tirets, et deux tirets, plus grand que. C'est une note pour le programmeur : le navigateur ne l'affiche pas." },
      { n: 4, say: "On s'en sert pour expliquer une partie du code, laisser un rappel, ou désactiver une ligne. Le raccourci dans VS Code, c'est Contrôle barre oblique." },
      { n: 4, hl: [3], say: "Attention : tout le monde peut lire vos commentaires, avec Contrôle U, ou F12. N'y mettez jamais un mot de passe, ni une information privée." },
    ] },

    { kind: 'slide', chap: 'Résumé', title: 'Le vocabulaire du HTML à retenir', bullets: [
      ['Balise / Élément', '<p> ou </p>  /  ouvrante + contenu + fermante'],
      ['Attribut', 'information en plus : nom="valeur"'],
      ['Élément vide', 'sans contenu ni fermeture : <br> <hr> <img> <meta>'],
      ['Parent / Enfant', 'celui qui contient / celui qui est contenu (arbre, DOM)'],
      ['head / body', 'infos invisibles / contenu visible'],
      ['strong / em · ul / ol / li', 'important / accentué · puces / numéros / élément'],
    ], steps: [
      { b: 1, say: "Résumons. Une balise, c'est l'étiquette entre plus petit que et plus grand que. Un élément, c'est la balise ouvrante, le contenu et la balise fermante." },
      { b: 2, say: "Un attribut est une information en plus : nom, égal, valeur entre guillemets." },
      { b: 3, say: "Un élément vide n'a ni contenu, ni fermeture." },
      { b: 4, say: "Les éléments forment un arbre, avec des parents et des enfants. Le navigateur l'appelle le DOM." },
      { b: 5, say: "Le head contient les informations invisibles, et le body le contenu visible." },
      { b: 6, say: "Strong signale l'important, e m l'accent. U L fait une liste à puces, O L une liste numérotée, et l i un élément de liste." },
    ] },

    { kind: 'title', chap: 'La suite', title: 'Bravo !', sub: 'Revoyez la vidéo « HTML : la structure d’une page »', steps: [
      { say: "Bravo ! Vous connaissez maintenant le vocabulaire du HTML, avec le sens de chaque mot." },
      { say: "Revoyez la première vidéo sur le HTML : vous comprendrez chaque mot. Puis faites les exercices de la fiche, et gardez votre lexique ouvert à côté de vous." },
      { say: "Rappelez-vous : il n'y a pas de question bête. Si un mot n'est pas clair, notez-le, et demandez-moi. À très bientôt !" },
    ] },
  ],
};
