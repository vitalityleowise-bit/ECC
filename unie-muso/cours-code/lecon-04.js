// Leçon 04 (module M0) — Apprendre seul : lire une erreur, chercher, demander. Données fictives uniquement.
const L = (s) => s.replace(/^\n/, '').replace(/\n$/, '').split('\n');
const PAGE = '<h2>Cotisations</h2><p>Le total s’affiche dans la console (F12).</p>';

module.exports = {
  num: '04',
  title: 'Apprendre seul : lire une erreur, chercher, demander',
  scenes: [
    { kind: 'title', chap: 'Introduction', title: 'L’erreur est votre amie', sub: 'Leçon 04 · Lire une erreur, chercher, demander', steps: [
      { say: "Bonjour, et bienvenue dans la leçon quatre, la dernière du module zéro." },
      { say: "Je vais vous dire un secret : les programmeurs professionnels font des erreurs toute la journée. Ce qui les rend professionnels, ce n'est pas d'éviter les erreurs. C'est de savoir les corriger." },
      { say: "Aujourd'hui, vous allez apprendre la compétence la plus importante de toute la formation : vous débrouiller seul face à une erreur." },
      { say: "À la fin de cette leçon, vous saurez lire un message d'erreur, trouver la ligne fautive, chercher une solution, et poser une bonne question." },
    ] },

    { kind: 'slide', chap: 'L’état d’esprit', title: 'Changer de regard sur l’erreur', bullets: [
      ['Normal', 'une erreur n’est pas un échec : c’est une information'],
      ['Précis', 'l’ordinateur dit QUOI, et souvent OÙ'],
      ['Patience', 'respirer, lire, ne pas tout changer d’un coup'],
      ['Progrès', 'chaque erreur corrigée, vous ne la referez presque plus'],
    ], steps: [
      { b: 1, say: "D'abord, changeons de regard. Un message d'erreur n'est pas un échec, et ce n'est pas l'ordinateur qui se moque de vous. C'est une information, un indice." },
      { b: 2, say: "L'ordinateur est très précis. Il vous dit quel est le problème, et souvent à quelle ligne il se trouve." },
      { b: 3, say: "Face à une erreur, la pire réaction est de tout changer au hasard. Respirez, et lisez le message en entier." },
      { b: 4, say: "Et chaque erreur que vous corrigez vous-même, vous ne la referez presque plus jamais. C'est comme ça que l'on progresse." },
    ] },

    { kind: 'slide', chap: 'Lire une erreur', title: 'L’anatomie d’un message d’erreur', bullets: [
      ['Uncaught', 'personne n’a « attrapé » l’erreur : le programme s’arrête'],
      ['ReferenceError', 'le TYPE d’erreur'],
      ['totl is not defined', 'le MESSAGE : ce qui ne va pas'],
      ['app.js:4', 'l’ENDROIT : le fichier et la ligne'],
    ], steps: [
      { b: 0, say: "Prenons un vrai message d'erreur, comme vous en verrez dans la console : Uncaught ReferenceError, totl is not defined, app point J S, deux points, quatre." },
      { b: 1, say: "Uncaught veut dire : personne n'a attrapé cette erreur. Le programme s'arrête à cet endroit." },
      { b: 2, say: "ReferenceError, c'est le type d'erreur. Ici, une erreur de référence : le programme parle de quelque chose qu'il ne connaît pas." },
      { b: 3, say: "Totl is not defined, c'est le message. Les messages sont en anglais : is not defined veut dire n'est pas défini. Le programme ne connaît pas totl." },
      { b: 4, say: "Et app point J S, deux points, quatre, c'est l'endroit : le fichier app point J S, ligne quatre. Dans la console, vous pouvez cliquer dessus pour aller directement à la ligne." },
    ] },

    { kind: 'code', chap: 'Lire une erreur', title: 'Exemple 1 : une faute de frappe', file: 'app.js', page: 'index.html', preview: PAGE, code: L(`
// Total des cotisations (données fictives)
const cotisation = 500;
const total = cotisation * 12;
console.log(totl);
`), console: [['err', '✖ Uncaught ReferenceError: totl is not defined\n    at app.js:4']], steps: [
      { n: 4, chl: [1], say: "Voici un petit programme. Il calcule le total des cotisations sur douze mois, et veut l'afficher. Mais la console montre une erreur rouge." },
      { n: 4, hl: [4], chl: [1], say: "Le message nous envoie à la ligne quatre. Regardons-la : console point log de totl." },
      { n: 4, hl: [3, 4], chl: [1], say: "Comparons avec la ligne trois. La variable s'appelle total, avec un a. À la ligne quatre, il manque le a. C'est une simple faute de frappe." },
      { n: 4, hl: [4], code: L(`
// Total des cotisations (données fictives)
const cotisation = 500;
const total = cotisation * 12;
console.log(total);
`), console: [['', '6000']], say: "On corrige : total, avec un a. On enregistre. Et la console affiche six mille. Problème résolu en trente secondes, simplement en lisant le message." },
      { n: 4, say: "Retenez : les fautes de frappe sont la première cause d'erreur, même chez les experts. Un ordinateur ne devine jamais ce que vous vouliez dire." },
    ] },

    { kind: 'code', chap: 'Lire une erreur', title: 'Exemple 2 : une parenthèse oubliée', file: 'app.js', page: 'index.html', preview: PAGE, code: L(`
// Amende de retard (données fictives)
const amende = 25;
const retards = 3;
console.log(amende * retards;
`), console: [['err', '✖ Uncaught SyntaxError: missing ) after argument list\n    at app.js:4']], steps: [
      { n: 4, chl: [1], say: "Deuxième exemple. Le programme calcule une amende de retard. La console affiche : SyntaxError, missing parenthèse after argument list." },
      { n: 4, chl: [1], say: "Une SyntaxError, c'est une erreur de grammaire. Le code est mal écrit, comme une phrase sans point. Missing veut dire : il manque." },
      { n: 4, hl: [4], chl: [1], say: "Il manque une parenthèse fermante, ligne quatre. Comptez les parenthèses : une ouvrante après log, mais aucune fermante." },
      { n: 4, hl: [4], code: L(`
// Amende de retard (données fictives)
const amende = 25;
const retards = 3;
console.log(amende * retards);
`), console: [['', '75']], say: "On ajoute la parenthèse, on enregistre, et la console affiche soixante-quinze. VS Code aide aussi : quand vous placez le curseur sur une parenthèse, il colore sa partenaire." },
      { n: 4, say: "Attention : pour une erreur de syntaxe, la ligne indiquée est parfois la ligne suivante. Si la ligne semble correcte, regardez aussi juste au-dessus." },
    ] },

    { kind: 'code', chap: 'Lire une erreur', title: 'Exemple 3 : l’erreur silencieuse', file: 'index.html', code: L(`
<h1>MUSO Lespwa</h1>
<p>Réunion le <strong>samedi</p>
<p>Cotisation : 500 HTG</p>
<p>Amende : 25 HTG</p>
`), steps: [
      { n: 4, say: "Troisième exemple, le plus piégeux. En HTML, il n'y a souvent aucun message d'erreur. Le navigateur essaie de se débrouiller, et la page s'affiche de travers." },
      { n: 4, hl: [2], say: "Regardez à droite : tout le texte est en gras après le mot samedi. Pourquoi ? La balise strong a été ouverte, mais jamais fermée." },
      { n: 4, hl: [2], say: "Pour trouver ce genre de problème, faites un clic droit sur le texte bizarre, puis Inspecter. L'onglet Éléments montre où le navigateur a placé les balises." },
      { n: 4, hl: [2], code: L(`
<h1>MUSO Lespwa</h1>
<p>Réunion le <strong>samedi</strong></p>
<p>Cotisation : 500 HTG</p>
<p>Amende : 25 HTG</p>
`), say: "On ferme la balise strong, et tout rentre dans l'ordre. Pas de message rouge, mais la même méthode : observer, localiser, corriger." },
    ] },

    { kind: 'slide', chap: 'Lire une erreur', title: 'Avant de chercher : les 5 vérifications rapides', bullets: [
      ['Enregistré ?', 'un point blanc sur l’onglet = pas enregistré (Ctrl+S)'],
      ['Bon fichier ?', 'modifiez-vous le fichier que le navigateur affiche ?'],
      ['Majuscules ?', 'Total et total sont deux noms différents'],
      ['Paires ?', 'chaque ( { [ " < a sa partenaire fermante'],
      ['Rechargé ?', 'Ctrl+F5 pour éviter l’ancienne version en cache'],
    ], steps: [
      { b: 0, say: "Avant même de chercher sur internet, faites ces cinq vérifications rapides. Elles règlent plus de la moitié des problèmes des débutants." },
      { b: 1, say: "Un : le fichier est-il enregistré ? Un point blanc sur l'onglet de VS Code veut dire non. Contrôle S." },
      { b: 2, say: "Deux : modifiez-vous le bon fichier ? Il arrive souvent d'avoir deux copies de index point HTML, et de modifier celle que le navigateur n'affiche pas. Regardez le chemin." },
      { b: 3, say: "Trois : les majuscules. Pour le JavaScript, Total avec un T majuscule et total en minuscules, ce sont deux noms complètement différents." },
      { b: 4, say: "Quatre : les paires. Chaque parenthèse, accolade, crochet, guillemet ou balise ouverte doit être fermée." },
      { b: 5, say: "Cinq : le navigateur montre-t-il la dernière version ? Faites Contrôle F5 pour forcer le rechargement." },
    ] },

    { kind: 'code', chap: 'Lire une erreur', title: 'Exemple 4 : un élément introuvable', file: 'app.js', page: 'index.html', preview: '<h2>Cotisations</h2><p id="total">Total : …</p>', code: L(`
// Afficher le total dans la page (données fictives)
const total = 6000;
const zone = document.getElementById("Total");
zone.textContent = "Total : " + total + " HTG";
`), console: [['err', "✖ Uncaught TypeError: Cannot set properties of null\n    (setting 'textContent') at app.js:4"]], steps: [
      { n: 4, chl: [1], say: "Un dernier exemple, que vous rencontrerez souvent. TypeError, Cannot set properties of null. En français : impossible de modifier quelque chose qui est null, c'est-à-dire vide, inexistant." },
      { n: 4, hl: [4], chl: [1], say: "L'erreur est signalée ligne quatre. Mais la ligne quatre est correcte ! Le problème vient d'avant : la variable zone est vide." },
      { n: 4, hl: [3], chl: [1], say: "Ligne trois, on cherche l'élément dont l'identifiant est Total, avec un T majuscule. Mais dans la page, l'identifiant est total, en minuscules. Le navigateur ne trouve rien, et renvoie null." },
      { n: 4, hl: [3], code: L(`
// Afficher le total dans la page (données fictives)
const total = 6000;
const zone = document.getElementById("total");
zone.textContent = "Total : " + total + " HTG";
`), preview: '<h2>Cotisations</h2><p id="total">Total : 6000 HTG</p>', console: [], say: "On corrige la majuscule, et le total s'affiche dans la page. Leçon à retenir : la ligne signalée est l'endroit où le programme a planté, pas toujours l'endroit où se trouve la faute. Remontez le fil." },
    ] },

    { kind: 'slide', chap: 'La méthode', title: 'La méthode en 5 étapes', bullets: [
      ['1. Lire', 'le message en entier, le type, le fichier, la ligne'],
      ['2. Localiser', 'aller à la ligne, comparer avec ce qui marchait'],
      ['3. Isoler', 'un seul changement à la fois, puis Ctrl+S et tester'],
      ['4. Chercher', 'copier le message exact sur internet'],
      ['5. Demander', 'avec le code, le message et ce que vous avez essayé'],
    ], steps: [
      { b: 0, say: "Voici la méthode à appliquer à chaque fois. Cinq étapes, toujours dans cet ordre." },
      { b: 1, say: "Un : lire. Lisez le message en entier. Le type d'erreur, le message, le fichier et la ligne." },
      { b: 2, say: "Deux : localiser. Allez à la ligne indiquée. Comparez avec le code de la vidéo, ou avec la dernière version qui marchait." },
      { b: 3, say: "Trois : isoler. Faites un seul changement à la fois, enregistrez, et testez. Si vous changez cinq choses en même temps, vous ne saurez jamais laquelle a réglé le problème." },
      { b: 4, say: "Quatre : chercher. Copiez le message d'erreur exact, et cherchez-le sur internet." },
      { b: 5, say: "Cinq : demander. Si vous êtes encore bloqué après quinze à vingt minutes, demandez de l'aide. Mais une bonne demande, comme nous allons le voir." },
    ] },

    { kind: 'slide', chap: 'Chercher', title: 'Bien chercher sur internet', bullets: [
      ['Copier le message', 'sans vos noms de variables : « is not defined javascript »'],
      ['Ajouter le langage', 'javascript, html, css'],
      ['Sources sûres', 'MDN (developer.mozilla.org), Stack Overflow'],
      ['Vérifier la date', 'préférer les réponses récentes'],
      ['Comprendre', 'ne jamais coller un code sans le comprendre'],
    ], steps: [
      { b: 1, say: "Pour chercher, copiez le message d'erreur, mais retirez ce qui vous est propre, comme le nom de votre variable. Gardez : is not defined." },
      { b: 2, say: "Ajoutez le nom du langage : javascript, HTML ou C S S. Les résultats seront beaucoup plus précis." },
      { b: 3, say: "Les sources les plus sûres sont MDN, la documentation de Mozilla, qui existe en français, et Stack Overflow, un site de questions et réponses entre programmeurs." },
      { b: 4, say: "Regardez la date des réponses. Le web change vite : une réponse de dix ans peut être dépassée." },
      { b: 5, say: "Et surtout, ne collez jamais un code trouvé sur internet sans le comprendre. Lisez-le ligne par ligne. Sinon, vous ne pourrez pas le corriger le jour où il cassera." },
    ] },

    { kind: 'slide', chap: 'Chercher', title: 'Utiliser une IA comme un professeur', bullets: [
      ['Bien', 'demander une EXPLICATION de l’erreur'],
      ['Bien', 'demander un indice avant la solution'],
      ['Mal', 'faire écrire tout l’exercice à votre place'],
      ['Toujours', 'tester et vérifier : une IA peut se tromper'],
      ['Jamais', 'partager mots de passe, clés, vraies données de membres'],
    ], steps: [
      { b: 0, say: "Les assistants d'intelligence artificielle, comme Claude, peuvent beaucoup vous aider. Mais il faut bien les utiliser." },
      { b: 1, say: "La bonne façon : demander d'expliquer l'erreur. Pourquoi ce message ? Qu'est-ce qu'il veut dire ?" },
      { b: 2, say: "Mieux encore : demandez un indice avant la solution. Vous chercherez un peu, et vous retiendrez beaucoup mieux." },
      { b: 3, say: "La mauvaise façon : faire écrire tout l'exercice. Vous aurez la réponse, mais pas la compétence. Et le jour de l'examen, vous serez seul." },
      { b: 4, say: "Une IA peut se tromper. Testez toujours ce qu'elle propose." },
      { b: 5, say: "Et ne partagez jamais un mot de passe, une clé secrète, ou les vraies données des membres d'une MUSO. Utilisez toujours des exemples fictifs." },
    ] },

    { kind: 'slide', chap: 'Demander', title: 'Poser une bonne question', bullets: [
      ['Ce que je veux', '« Afficher le total des cotisations »'],
      ['Ce que j’ai fait', 'le code (copié en texte, pas en photo floue)'],
      ['Ce qui se passe', 'le message d’erreur EXACT, copié'],
      ['Ce que j’ai essayé', '« J’ai vérifié la ligne 4, cherché is not defined »'],
      ['Capture d’écran', 'Windows+Maj+S : une zone précise de l’écran'],
    ], steps: [
      { b: 0, say: "Quand vous demandez de l'aide, à moi, à un ami, ou sur un forum, une bonne question contient quatre parties." },
      { b: 1, say: "Un : ce que vous voulez faire. Par exemple : je veux afficher le total des cotisations." },
      { b: 2, say: "Deux : ce que vous avez fait. Copiez votre code en texte. Une photo floue de l'écran prise avec le téléphone est très difficile à lire." },
      { b: 3, say: "Trois : ce qui se passe. Copiez le message d'erreur exact. Ne dites pas seulement : ça ne marche pas." },
      { b: 4, say: "Quatre : ce que vous avez déjà essayé. Cela montre votre travail, et évite qu'on vous propose ce que vous avez déjà fait." },
      { b: 5, say: "Pour une capture d'écran propre, appuyez sur Windows, Majuscule, S, et sélectionnez seulement la zone utile. L'image est copiée : collez-la avec Contrôle V." },
    ] },

    { kind: 'tree', chap: 'Votre carnet', title: 'Tenir un journal des erreurs', root: 'C:\\Users\\Eleve\\Desktop\\formation-code', items: [
      [0, 'd', 'formation-code'],
      [1, 'd', 'm0-bien-demarrer'],
      [2, 'f', 'notes.txt'],
      [1, 'f', 'journal-erreurs.txt'],
      [1, 'f', 'CARNET-DE-PROGRESSION.xlsx'],
    ], steps: [
      { n: 5, hl: [4], path: 'C:\\Users\\Eleve\\Desktop\\formation-code\\journal-erreurs.txt', say: "Dernier conseil de professionnel : tenez un journal des erreurs. Créez un fichier journal tiret erreurs point t x t, dans votre dossier formation tiret code." },
      { n: 5, hl: [4], note: 'Date · Message · Cause · Solution', say: "Pour chaque erreur qui vous a bloqué, notez quatre choses : la date, le message, la cause, et la solution." },
      { n: 5, hl: [4], note: '2026-12-02 · totl is not defined · faute de frappe · écrire « total »', say: "Par exemple : deux décembre, totl is not defined, faute de frappe, il fallait écrire total. La prochaine fois, vous chercherez d'abord dans votre journal." },
      { n: 5, hl: [5], say: "Et n'oubliez pas votre carnet de progression : notez vos séances, et envoyez-le-moi au début de chaque séance." },
    ] },

    { kind: 'slide', chap: 'Résumé', title: 'Ce que vous avez appris', bullets: [
      ['État d’esprit', 'une erreur est une information, pas un échec'],
      ['Message', 'type · message · fichier:ligne'],
      ['Méthode', 'lire, localiser, isoler, chercher, demander'],
      ['Chercher', 'message exact + langage · MDN · comprendre avant de coller'],
      ['Demander', 'objectif, code, erreur exacte, ce que j’ai essayé'],
    ], steps: [
      { b: 1, say: "Résumons. Une erreur est une information, pas un échec." },
      { b: 2, say: "Un message d'erreur contient un type, un message, et un endroit : le fichier et la ligne." },
      { b: 3, say: "La méthode en cinq étapes : lire, localiser, isoler, chercher, demander." },
      { b: 4, say: "Pour chercher : le message exact, le nom du langage, des sources sûres comme MDN. Et toujours comprendre avant de coller." },
      { b: 5, say: "Pour demander : votre objectif, votre code, l'erreur exacte, et ce que vous avez déjà essayé." },
    ] },

    { kind: 'title', chap: 'Fin du module M0', title: 'Module M0 terminé !', sub: 'Prochaine étape · Quiz M0 (/20), puis module M1 · HTML', steps: [
      { say: "Félicitations ! Vous avez terminé les quatre leçons du module zéro, Bien démarrer." },
      { say: "Faites les exercices de cette fiche. Le défi vous propose de corriger un petit programme plein d'erreurs, en jouant au détective." },
      { say: "Ensuite, passez le quiz du module zéro, noté sur vingt. Avec douze sur vingt ou plus, vous validez le module. Sinon, pas de souci : vous révisez, et vous repassez le rattrapage." },
      { say: "Puis nous attaquerons le module un : le HTML. Vous avez déjà vu un avant-goût avec la carte de membre. Bon courage, et à très bientôt !" },
    ] },
  ],
};
