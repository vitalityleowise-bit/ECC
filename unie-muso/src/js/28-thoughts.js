/* =========================================================================
   Pensée du matin : une par jour, la même pour tous, écrite pour l'application (aucune citation d'auteur).
   Un thème par jour de la semaine, dix textes par thème : 70 jours sans répétition.
   Le téléphone garde les prochaines en alarme : rien ne passe par Internet.
   ========================================================================= */
const THOUGHT_KEY = 'uniemuso-panse';
const THOUGHTS = [
  // Dimanche : paix et gratitude
  [['Anvan ou panse ak sa ki manke w, konte sa ou genyen deja. Kè ki di mèsi dòmi pi byen.', 'Avant de penser à ce qui vous manque, comptez ce que vous avez. Un cœur qui dit merci dort mieux.'],
    ['Repo se pa parès. Se konsa kò a ak lespri a pran fòs pou demen.', 'Se reposer n’est pas de la paresse. C’est ainsi que le corps et l’esprit prennent des forces pour demain.'],
    ['Lapè lakay ou pi bèl pase nenpòt mèb. Pran swen l chak jou.', 'La paix chez vous est plus belle que n’importe quel meuble. Prenez-en soin chaque jour.'],
    ['Jodi a, pran yon ti moman an silans. Pafwa, se la repons lan ye.', 'Aujourd’hui, prenez un moment de silence. Parfois, la réponse est là.'],
    ['Padone pa vle di bliye. Li vle di ou deside mete chay la atè.', 'Pardonner ne veut pas dire oublier. C’est décider de poser le fardeau.'],
    ['Yon jou san traka se yon gwo kado. Si ou genyen l jodi a, pwofite l.', 'Une journée sans souci est un grand cadeau. Si vous l’avez aujourd’hui, profitez-en.'],
    ['Pa konpare lavi w ak lavi lòt moun. Chak jaden donnen nan sezon pa l.', 'Ne comparez pas votre vie à celle des autres. Chaque jardin donne à sa saison.'],
    ['Di yon moun mèsi jodi a, menm pou yon ti bagay. Sa ka chanje tout jounen l.', 'Dites merci à quelqu’un aujourd’hui, même pour peu. Cela peut changer toute sa journée.'],
    ['Sa ou pa ka chanje, aprann viv ak li. Sa ou ka chanje, kòmanse jodi a.', 'Ce que vous ne pouvez pas changer, apprenez à vivre avec. Ce que vous pouvez changer, commencez-le aujourd’hui.'],
    ['Semèn nan fini, ou toujou kanpe. Se deja yon viktwa.', 'La semaine est finie et vous êtes toujours debout. C’est déjà une victoire.']],
  // Lundi : courage
  [['Ou pa bezwen wè tout wout la. Fè premye pa a sèlman.', 'Pas besoin de voir toute la route. Faites seulement le premier pas.'],
    ['Piti piti, zwazo fè nich li. Sa ou fè jodi a konte.', 'Petit à petit, l’oiseau fait son nid. Ce que vous faites aujourd’hui compte.'],
    ['Tonbe pa vle di fini. Moun ki leve ankò deja aprann yon bagay.', 'Tomber ne veut pas dire que c’est fini. Celui qui se relève a déjà appris quelque chose.'],
    ['Pa tann ou pare nèt pou kòmanse. Se nan fè, ou vin pare.', 'N’attendez pas d’être tout à fait prêt pour commencer. C’est en faisant qu’on le devient.'],
    ['Kouraj se pa lè ou pa pè. Se lè ou pè, epi ou avanse kanmenm.', 'Le courage n’est pas l’absence de peur. C’est avancer même quand on a peur.'],
    ['Jou difisil yo pase tou. Pran souf ou, epi kontinye.', 'Les jours difficiles passent aussi. Reprenez votre souffle, puis continuez.'],
    ['Yon ti efò chak jou pi fò pase yon gwo efò yon sèl fwa.', 'Un petit effort chaque jour vaut plus qu’un grand effort une seule fois.'],
    ['Pa kite yon sèl move jounen fè w kwè lavi w pa bon.', 'Ne laissez pas une seule mauvaise journée vous faire croire que votre vie est mauvaise.'],
    ['Mande èd pa fè w piti. Moun ki mande jwenn chemen pi vit.', 'Demander de l’aide ne vous diminue pas. Celui qui demande trouve plus vite son chemin.'],
    ['Nouvo semèn, nouvo chans. Kite erè yè yo dèyè, pran leson yo avè w.', 'Nouvelle semaine, nouvelle chance. Laissez les erreurs d’hier derrière vous et emportez les leçons.']],
  // Mardi : amour
  [['Lanmou grandi nan ti bagay yo: yon bonjou, yon mesaj, yon « ou manje deja? ».', 'L’amour grandit dans les petites choses : un bonjour, un message, un « tu as mangé ? ».'],
    ['Koute moun ou renmen an san w pa prepare repons ou. Se yon gwo prèv lanmou.', 'Écoutez la personne que vous aimez sans préparer votre réponse. C’est une grande preuve d’amour.'],
    ['Lanmou san respè se tankou kay san fondasyon. Premye gwo van an ap jete l.', 'L’amour sans respect est une maison sans fondation. Le premier grand vent la renverse.'],
    ['Di moun ou renmen yo sa jodi a. Pa kwè yo toujou konnen.', 'Dites aujourd’hui à ceux que vous aimez que vous les aimez. Ne croyez pas qu’ils le savent toujours.'],
    ['Lè gen kont, pwoblèm nan se advèsè a, se pa moun ki devan w lan.', 'Dans une dispute, l’adversaire est le problème, pas la personne en face de vous.'],
    ['Renmen tèt ou tou. Ou pa ka bay dlo nan yon krich ki vid.', 'Aimez-vous aussi. On ne peut pas donner de l’eau avec une cruche vide.'],
    ['Yon eskiz ki soti nan kè a ka louvri yon pòt ki te fèmen depi lontan.', 'Une excuse qui vient du cœur peut ouvrir une porte fermée depuis longtemps.'],
    ['Vrè lanmou pa mande w sispann grandi. Li grandi avè w.', 'Le vrai amour ne vous demande pas d’arrêter de grandir. Il grandit avec vous.'],
    ['Pasyans se yon jan pou di « mwen renmen w » san pale.', 'La patience est une façon de dire « je t’aime » sans parler.'],
    ['Lanmou ki dire se de moun ki chwazi menm bagay la chak maten.', 'L’amour qui dure, ce sont deux personnes qui refont le même choix chaque matin.']],
  // Mercredi : sagesse
  [['Anvan ou reponn lè ou fache, konte jiska dis. Mo ki soti pa tounen.', 'Avant de répondre en colère, comptez jusqu’à dix. Une parole sortie ne revient pas.'],
    ['Moun ki poze kesyon pa sòt. Se konsa li sispann inyoran.', 'Celui qui pose des questions n’est pas bête. C’est ainsi qu’il cesse d’ignorer.'],
    ['Pawòl ou se siyati w. Pwomèt mwens, kenbe plis.', 'Votre parole est votre signature. Promettez moins, tenez davantage.'],
    ['Pa kouri dèyè tout bagay. Chwazi sa ki enpòtan, epi fè l byen.', 'Ne courez pas après tout. Choisissez ce qui est important et faites-le bien.'],
    ['Yon bon konsèy ka soti nan bouch yon timoun. Pa gade bouch la, tande pawòl la.', 'Un bon conseil peut venir d’un enfant. Ne regardez pas qui parle, écoutez ce qui est dit.'],
    ['Yon manti kout fè yon wout long. Verite a senplifye lavi.', 'Un petit mensonge allonge la route. La vérité simplifie la vie.'],
    ['Pran tan pou w deside, men lè ou fin deside, mache.', 'Prenez le temps de décider, mais une fois décidé, avancez.'],
    ['Pa pran konsèy nan men moun ki pa vle wè w avanse.', 'Ne prenez pas conseil auprès de ceux qui ne veulent pas vous voir avancer.'],
    ['Sa ou aprann, pataje l. Konesans pa diminye lè ou bay li.', 'Partagez ce que vous apprenez. Le savoir ne diminue pas quand on le donne.'],
    ['Aprann di « non » ak respè. Chak « non » ki jis pwoteje yon « wi » ki enpòtan.', 'Apprenez à dire « non » avec respect. Chaque « non » juste protège un « oui » important.']],
  // Jeudi : famille et amitié
  [['Rele yon moun ou pa pale ak li depi lontan. Yon ti apèl ka geri yon gwo distans.', 'Appelez quelqu’un à qui vous n’avez pas parlé depuis longtemps. Un petit appel guérit une grande distance.'],
    ['Men anpil, chay pa lou. Pa pote tout bagay poukont ou.', 'Avec plusieurs mains, la charge est légère. Ne portez pas tout tout seul.'],
    ['Timoun yo aprann nan sa ou fè plis pase nan sa ou di.', 'Les enfants apprennent de ce que vous faites plus que de ce que vous dites.'],
    ['Yon bon zanmi di w laverite, epi li rete bò kote w apre.', 'Un bon ami vous dit la vérité, puis il reste à côté de vous.'],
    ['Pase yon ti tan ak granmoun yo. Istwa yo se yon richès ki pa ekri.', 'Passez un moment avec les anciens. Leurs histoires sont une richesse qui n’est pas écrite.'],
    ['Fanmi se pa san sèlman. Se moun ki la lè lapli ap tonbe tou.', 'La famille, ce n’est pas seulement le sang. Ce sont aussi ceux qui sont là quand il pleut.'],
    ['Kontan pou siksè yon zanmi. Limyè pa l pa etenn pa w.', 'Réjouissez-vous du succès d’un ami. Sa lumière n’éteint pas la vôtre.'],
    ['Manje ansanm, menm yon ti kal, gen plis gou pase yon gwo pla poukont ou.', 'Un petit repas partagé a plus de goût qu’un grand plat mangé seul.'],
    ['Si ou gen yon pwoblèm ak yon moun, pale avè l, pa pale de li.', 'Si vous avez un problème avec quelqu’un, parlez avec lui, pas de lui.'],
    ['Yon vwazen ki ede w jodi a vo plis pase dis pwomès pou demen.', 'Un voisin qui vous aide aujourd’hui vaut plus que dix promesses pour demain.']],
  // Vendredi : amour et couple
  [['Fè yon ti sipriz pou moun ou renmen an jodi a. Li pa bezwen koute lajan.', 'Faites une petite surprise à la personne que vous aimez aujourd’hui. Elle n’a pas besoin de coûter de l’argent.'],
    ['Nan yon koup, pèsonn pa genyen yon kont. Swa nou de a genyen, swa nou de a pèdi.', 'Dans un couple, personne ne gagne une dispute. On gagne à deux ou on perd à deux.'],
    ['Pale de lajan ansanm san wont. Koup ki planifye ansanm fè mwens kont.', 'Parlez d’argent ensemble sans honte. Les couples qui planifient ensemble se disputent moins.'],
    ['Lanmou pa dwe fè w pè. Kote ki gen lanmou, dwe gen sekirite tou.', 'L’amour ne doit pas vous faire peur. Là où il y a de l’amour, il doit aussi y avoir de la sécurité.'],
    ['Gade sa moun nan fè byen anvan ou gade sa li manke.', 'Regardez ce que l’autre fait bien avant de regarder ce qui lui manque.'],
    ['Si w ap viv poukont ou, ou pa mwatye yon moun. Ou konplè deja.', 'Si vous vivez seul, vous n’êtes pas une moitié. Vous êtes déjà complet.'],
    ['Yon konpliman onèt ka klere yon jounen antye. Bay youn jodi a.', 'Un compliment sincère peut éclairer toute une journée. Offrez-en un aujourd’hui.'],
    ['Mete telefòn nan sou kote aswè a. Moun ki devan w lan merite je w.', 'Posez le téléphone ce soir. La personne devant vous mérite votre regard.'],
    ['Konfyans bati dousman, li ka kraze vit. Pwoteje l chak jou.', 'La confiance se construit lentement et peut se briser vite. Protégez-la chaque jour.'],
    ['Bèl pawòl fè kè kontan, men se bon zak ki fè kè poze.', 'Les belles paroles réjouissent le cœur, mais ce sont les bons actes qui l’apaisent.']],
  // Samedi : argent, épargne et solidarité
  [['Mete yon ti kòb sou kote anvan ou depanse, pa apre.', 'Mettez un peu d’argent de côté avant de dépenser, pas après.'],
    ['Epay se yon kado ou voye bay tèt ou pou demen.', 'L’épargne est un cadeau que vous vous envoyez pour demain.'],
    ['Anvan ou achte, mande tèt ou: « èske mwen bezwen l, oswa mwen anvi l? »', 'Avant d’acheter, demandez-vous : « en ai-je besoin ou en ai-je envie ? »'],
    ['Prete pou yon pwojè ki ka rapòte, pa pou fè lòt moun wè w.', 'Empruntez pour un projet qui peut rapporter, pas pour vous faire voir.'],
    ['Lè nou mete ansanm, yon ti kotizasyon vin yon gwo sipò.', 'Quand on s’unit, une petite cotisation devient un grand soutien.'],
    ['Ekri depans ou yo pandan yon semèn. W ap sezi wè kote lajan an pase.', 'Notez vos dépenses pendant une semaine. Vous serez surpris de voir où passe l’argent.'],
    ['Peye sa ou dwe a lè. Bon non w se yon kapital tou.', 'Payez à temps ce que vous devez. Votre bon nom est aussi un capital.'],
    ['Pa pè kòmanse piti. Gwo pye mango a te yon grenn tou.', 'N’ayez pas peur de commencer petit. Le grand manguier était une graine, lui aussi.'],
    ['Yon imprevi pa avèti. Yon ti rezèv ka sove w yon jou.', 'Un imprévu ne prévient pas. Une petite réserve peut vous sauver un jour.'],
    ['Aprann timoun yo sere yon ti kòb. Se yon eritaj ki pa janm fini.', 'Apprenez aux enfants à mettre un peu d’argent de côté. C’est un héritage qui ne s’épuise pas.']],
];
function thoughtFor(d) {
  const day = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 4; const l = THOUGHTS[d.getDay()];
  const x = l[Math.floor(day / 7) % l.length]; return L2(x[1], x[0]);
}
/* Réglage gardé sur ce téléphone : heure (6 à 9), ou 0 = arrêtée */
function thoughtHour() { const h = store.get(THOUGHT_KEY, 7); return [0, 6, 7, 8, 9].includes(h) ? h : 7; }
function thoughtAlarms(n) {
  const h = thoughtHour(); const out = []; if (!h || !SESSION) return out; const now = new Date();
  for (let i = 0; out.length < n && i <= n; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, 0); if (at.getTime() <= now.getTime()) continue;
    out.push({ at: at.getTime(), title: L2('Pensée du matin', 'Panse maten an'), body: thoughtFor(at) });
  }
  return out;
}
/* Le téléphone garde 12 alarmes : les réunions passent d'abord (7 au plus), les pensées prennent les places qui restent */
const ALARM_MAX = 12;
function alarmList(meet) { const l = meet.slice().sort((a, b) => a.at - b.at).slice(0, 7); return l.concat(thoughtAlarms(ALARM_MAX - l.length)); }
function thoughtTile() { return thoughtHour() ? '<div class="pv-tile panse"><span>' + L2('Pensée du jour', 'Panse jodi a') + '</span><p>' + esc(thoughtFor(today())) + '</p></div>' : ''; }
function thoughtRow() {
  if (!SESSION) return ''; const h = thoughtHour();
  return '<div class="lis anr"><button data-act="thoughtOpen">' + ic('msg') + L2('Pensée du matin', 'Panse maten an') + '<em>' + (h ? hourText(h, 0) : L2('Arrêtée', 'Fèmen')) + '</em>' + ic('ch') + '</button></div>';
}
ACTIONS.thoughtOpen = () => {
  const h = thoughtHour(); const phone = !!(window.UnieNative && UnieNative.scheduleAlarms);
  openModal({
    title: L2('Pensée du matin', 'Panse maten an'), noCancel: true, noFocus: true,
    body: '<div class="ans"><p>' + (phone ? L2('Une courte pensée chaque matin, même sans Internet. À quelle heure ?', 'Yon ti panse chak maten, menm san Entènèt. A kilè?') : L2('Une courte pensée chaque jour dans « Mon compte ».', 'Yon ti panse chak jou nan « Kont mwen ».')) + '</p>' +
      (phone ? [6, 7, 8, 9] : [7]).map((x) => '<button type="button" class="btn gwo' + (x === h ? ' btn-primary' : '') + '" aria-pressed="' + (x === h) + '" data-act="thoughtSet" data-id="' + x + '">' + (phone ? hourText(x, 0) : L2('Afficher', 'Montre l')) + '</button>').join('') +
      '<button type="button" class="btn gwo' + (h ? '' : ' btn-primary') + '" aria-pressed="' + !h + '" data-act="thoughtSet" data-id="0">' + L2('Ne pas recevoir', 'Mwen pa vle resevwa l') + '</button></div>',
  });
};
ACTIONS.thoughtSet = (id) => { store.set(THOUGHT_KEY, +id); scheduleNativeAlarms(); closeModal(); render(); toast(+id ? L2('C’est réglé.', 'Li regle.') : L2('Pensée du matin arrêtée sur ce téléphone.', 'Panse maten an fèmen sou telefòn sa a.'), 'ok'); };
