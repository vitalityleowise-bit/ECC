/* =========================================================================
   Créole : les pages de gestion sont écrites en français ; ces listes traduisent chaque mot affiché.
   Rien n'est changé dans les données : seule la page affichée (ou le PDF) est traduite.
   ========================================================================= */
const KR_WORDS = {
  'Membres actifs': 'Manm aktif', 'Caisse Verte': 'Kès Vèt', 'Caisse Rouge': 'Kès Wouj', 'Banque CAP-AIDER': 'Bank CAP-AIDER', 'Prêts en cours': 'Prè an kou', 'Dépenses': 'Depans', 'solidarité': 'solidarite',
  'mon épargne': 'epay mwen', 'aucune liquidité en main': 'pa gen kach nan men', 'reste à rembourser': 'rete pou ranbouse', 'Évolution de l’actif': 'Kijan kòb la ap grandi',
  'encaisse + banque + prêts, fin de mois': 'kès, bank ak prè, chak fen mwa', 'À suivre': 'Sa pou w swiv', 'Point': 'Pwen', 'Nb': 'Kantite', 'Membres en retard de cotisation': 'Manm an reta',
  'Demandes de prêt en attente': 'Demann prè k ap tann', 'Mensualités de prêt en retard': 'Vèsman prè an reta', 'Fonds (statuts art. 25)': 'Lajan an', '— prêtée': 'nan prè', '— disponible': 'disponib',
  'Activité récente': 'Dènye aktivite', 'Date': 'Dat', 'Pièce': 'Pyès', 'Libellé': 'Sa ki fèt', 'Montant': 'Montan', 'Verte': 'Vèt', 'Rouge': 'Wouj', 'Mode': 'Fason', 'Reste dû': 'Rete pou peye', 'À jour': 'A jou',
  'Capital': 'Kapital', 'Remboursé': 'Ranbouse', 'Reste à rembourser': 'Rete pou ranbouse', 'aucun retard': 'pa gen reta', 'Échéancier': 'Dat vèsman yo', 'Gestion': 'Jesyon', 'Encaisse': 'Lajan kach',
  'Banque — CAP-AIDER': 'Bank CAP-AIDER', 'Capital social — CAP-AIDER': 'Pati sosyal CAP-AIDER', 'Prêts aux membres': 'Prè bay manm yo', 'Intérêts à recevoir': 'Enterè pou resevwa',
  'Pénalités à recevoir': 'Penalite pou resevwa', 'CAISSE VERTE': 'KÈS VÈT', 'Fonds extérieurs reçus': 'Lajan ki soti deyò', 'Membres — comptes courants': 'Manm, kont kouran', 'Fournisseurs': 'Founisè',
  'Capital social UNIE-MUSO': 'Kapital sosyal UNIE-MUSO', 'CAISSE ROUGE (capital solidarité)': 'KÈS WOUJ (solidarite)', 'Réserves accumulées': 'Rezèv', 'Surplus de l’exercice': 'Sipli egzèsis la',
  'Frais d’inscription': 'Frè enskripsyon', 'Intérêts sur prêts accordés': 'Enterè sou prè', 'Intérêts CAP-AIDER': 'Enterè CAP-AIDER', 'Pénalités et amendes': 'Penalite ak amand', 'Pénalités': 'Penalite',
  'Dons et subventions': 'Don ak sibvansyon', 'Autres produits': 'Lòt antre', 'Vente de livret': 'Vant kanè', 'Secours versés (Caisse Rouge)': 'Sekou bay (Kès Wouj)', 'Frais administratifs': 'Frè administratif',
  'Frais bancaires CAP-AIDER': 'Frè bank CAP-AIDER', 'Autres charges': 'Lòt depans', 'Réunion du comité': 'Reyinyon komite a', 'Dons accordés': 'Don nou bay', 'Amende / cotisation': 'Amand kotizasyon',
  'Amende de retard et absence': 'Amand reta ak absans', 'Classe 1 — Trésorerie (actif)': 'Klas 1, Trezori (aktif)', 'Classe 2 — Créances (actif)': 'Klas 2, Lajan moun dwe nou (aktif)',
  'Classe 3 — Passif': 'Klas 3, Pasif', 'Classe 4 — Liaison': 'Klas 4, Lyezon', 'Classe 5 — Capitaux propres': 'Klas 5, Kapital pwòp', 'Classe 7 — Produits': 'Klas 7, Antre', 'Classe 6 — Charges': 'Klas 6, Depans',
  'Actif': 'Aktif', 'Passif + capitaux propres': 'Pasif ak kapital pwòp', 'Actif — trésorerie': 'Aktif, trezori', 'Actif — créances': 'Aktif, lajan moun dwe nou', 'Passif': 'Pasif', 'Capitaux propres': 'Kapital pwòp',
  'TOTAL ACTIF': 'TOTAL AKTIF', 'TOTAL PASSIF + CAPITAUX': 'TOTAL PASIF AK KAPITAL', 'État des résultats': 'Eta rezilta', 'Produits': 'Antre', 'Charges': 'Depans', 'TOTAL PRODUITS': 'TOTAL ANTRE',
  'TOTAL CHARGES': 'TOTAL DEPANS', 'SURPLUS / DÉFICIT DE L’EXERCICE': 'SIPLI OSWA PÈT EGZÈSIS LA', 'Compte': 'Kont', 'Désignation': 'Non kont lan', 'Intitulé': 'Non kont lan', 'Débit période': 'Debi peryòd',
  'Crédit période': 'Kredi peryòd', 'Solde débiteur cumulé': 'Sòld debitè', 'Solde créditeur cumulé': 'Sòld kreditè', 'TOTAUX — ✅ BALANCE ÉQUILIBRÉE': 'TOTAL, balans lan ekilibre',
  '✅ BILAN ÉQUILIBRÉ — ACTIF = PASSIF + CAPITAUX PROPRES': 'Bilan an ekilibre: aktif = pasif + kapital pwòp', 'Balance de vérification': 'Balans verifikasyon', 'Comptabilité': 'Kontablite', 'Code': 'Kòd',
  'Total actif': 'Total aktif', 'Passif et capitaux propres': 'Pasif ak kapital pwòp', 'Total passif': 'Total pasif', 'Produits du mois': 'Antre mwa a', 'Charges du mois': 'Depans mwa a',
  'Aucune charge': 'Pa gen depans', 'SURPLUS / DÉFICIT': 'SIPLI OSWA PÈT', 'Aucun produit': 'Pa gen antre', 'Téléphone': 'Telefòn', 'Adresse': 'Adrès', 'Date de naissance': 'Dat nesans', 'Profession': 'Pwofesyon',
  'Portail membre': 'Aksè manm nan', 'aucun mot de passe': 'pa gen modpas', 'mot de passe défini': 'modpas la la', 'Historique des cotisations': 'Istorik kotizasyon', 'Versé': 'Li bay', 'Amendes dues': 'Amand li dwe',
  'Grille (auto)': 'Grid kredi', 'Présences': 'Prezans', 'Reste': 'Rete', 'Mensualités': 'Vèsman', 'Voir l’échéancier': 'Wè dat vèsman yo', 'Prêt en cours': 'Prè an kou', 'Aucun prêt en cours.': 'Pa gen prè an kou.',
  'Résumé du rapport mensuel': 'Rezime rapò mansyèl la', 'Résumé du rapport': 'Rezime rapò a', 'Plein écran': 'Gran ekran', 'Rapport complet': 'Rapò konplè',
  'Présenté par le trésorier, signé par la présidente': 'Trezorye a prezante l, prezidan an siyen l', 'Présenté par': 'Moun ki prezante l', 'Trésorier': 'Trezorye', 'Présidente': 'Prezidan', 'Président': 'Prezidan',
  'Secrétaire': 'Sekretè', 'Copier pour WhatsApp': 'Kopye pou WhatsApp', 'Modifier le texte': 'Chanje tèks la', '← Liste': '← Lis', 'Comité': 'Komite',
  'Modèle en 9 sections, prêt à imprimer ou enregistrer en PDF': '9 pati, pare pou enprime oswa sove an PDF', 'RAPPORT MENSUEL': 'RAPÒ MANSYÈL', '1. Résumé': '1. Rezime', 'Cotisations du mois': 'Kotizasyon mwa a',
  'Actif total': 'Total aktif', 'fin de mois': 'fen mwa a', 'Résultat du mois': 'Rezilta mwa a', '3. État des résultats du mois': '3. Eta rezilta mwa a', '4. Cotisations collectées': '4. Kotizasyon ki peye',
  'Membre': 'Manm', 'Membres': 'Manm yo', 'Membre absent': 'Manm ki absan', 'Motif': 'Rezon', 'non motivée': 'san rezon', '5. Présences et absences': '5. Prezans ak absans', 'Aucun absent.': 'Pa gen absan.',
  '6. Amendes et pénalités': '6. Amand ak penalite', 'Aucune donnée pour le moment.': 'Pa gen anyen pou kounya.', '7. Crédit': '7. Prè', '8. Situation par membre': '8. Sitiyasyon chak manm',
  'Prêt (reste)': 'Prè (rete)', '9. Conclusion et recommandations': '9. Konklizyon ak rekòmandasyon', 'Des demandes de prêt attendent l’évaluation du comité.': 'Gen demann prè k ap tann komite a etidye yo.',
  'Situation saine : continuer le suivi régulier des cotisations et des remboursements.': 'Sitiyasyon an bon: kontinye swiv kotizasyon ak ranbousman yo.',
  'Remarques du trésorier (imprimées sous les recommandations)': 'Remak trezorye a (y ap enprime anba rekòmandasyon yo)', 'Demandes du mois :': 'Demann nan mwa a:', 'Demandé': 'Mande', 'en évaluation': 'ap etidye',
  'En cours': 'An kou', 'En attente': 'Ap tann', 'Approuvée': 'Apwouve', 'En retard': 'An reta', 'Note': 'Nòt', 'Statut': 'Desizyon', 'Date de décision': 'Dat desizyon an',
  'Montant approuvé (HTG)': 'Montan ki apwouve (HTG)', 'Durée (mois)': 'Konbyen mwa', 'Règlement : 24 mois maximum.': 'Règleman: 24 mwa pou pi plis.', 'Mois de grâce': 'Mwa gras', 'Accordé': 'Bay li',
  'Membres du comité présents': 'Manm komite ki te la', 'Commentaire': 'Kòmantè', 'Rejetée': 'Refize', 'Décision': 'Desizyon', 'Grille': 'Griy', 'Créer le prêt →': 'Kreye prè a →', 'Nouvelle demande': 'Nouvo demann',
  'Grille vierge': 'Griy vid', 'Nouveau': 'Nouvo', 'Tous les statuts': 'Tout demann yo', 'Décision enregistrée.': 'Desizyon an anrejistre.', '· grille': '· nòt', '· somme grille': '· griy la bay',
  'Grille officielle : rubriques 1 à 3 calculées automatiquement (80 pts), rubrique 4 = moyenne des notes des membres du comité (20 pts). La décision finale revient au comité.': 'Aplikasyon an kalkile 80 pwen, komite a bay 20 pwen. Se komite a ki pran desizyon final la.',
  'Liquidité': 'Kach',
};
const KR_PATTERNS = [
[/^dont prêtée : /,'nan prè: '],[/ pièce\(s\)$/,' pyès'],[/ versement\(s\) · /,' vèsman · '],[/ mensualités$/,' vèsman'],[/^Prêt #(\d+) du /,'Prè #$1, '],[/^Cotisation /,'Kotizasyon '],[/ mois · /,' mwa · '],[/ annonce\(s\) du comité$/,' anons komite a'],[/^· adhésion /,'· manm depi '],[/^En retard — (\d+) mois$/,'An reta, $1 mwa'],[/^attendu /,'li te dwe bay '],[/^payées /,'peye '],[/^\+ appréciation du comité \//,'+ nòt komite a /'],[/ réunions$/,' reyinyon'],[/^(\d+) absence\(s\) · (\d+) retard\(s\)$/,'$1 absans · $2 reta'],[/ · Présent$/,' · la'],[/ · Retard$/,' · an reta'],[/ · Représenté$/,' · reprezante'],[/ · Absent$/,' · absan'],[/^Résumé du rapport( mensuel)? — /,'Rezime rapò mansyèl la, '],[/^Amende cotisation : /,'Amand kotizasyon: '],[/^établi le /,'fèt '],[/^(\d+) versements$/,'$1 vèsman'],[/^2\. Bilan au /,'2. Bilan nan dat '],[/^Au (\S+), la mutuelle dispose de (.+) à la banque CAP-AIDER(?: et (.+) en caisse)?, et de (.+) de prêts en cours auprès des membres\. La Caisse Verte s’élève à (.+) et la Caisse Rouge à (.+)\.$/,(_,d,b,k,p,v,r)=>'Nan dat '+d+', mityèl la gen '+b+' nan bank CAP-AIDER'+(k?', '+k+' kach nan kès la':'')+', ak '+p+' nan prè bay manm yo. Kès Vèt la se '+v+', Kès Wouj la se '+r+'.'],[/^Réunion du (.+) : (\d+) présent\(s\) sur (\d+)(?:, dont (\d+) en retard)?\.$/,(_,d,a,b,c)=>'Reyinyon '+d+': '+a+' manm la sou '+b+(c?', '+c+' te an reta':'')+'.'],[/^Aucune réunion enregistrée pour ce mois \(prévue le (.+)\)\.$/,'Pa gen reyinyon ki anrejistre pou mwa sa a (dat ki prevwa: $1).'],[/^Prêts octroyés ce mois : (\d+) \((.+?)\) · remboursements reçus : (.+?) dont (.+?) d’intérêts\.$/,'Prè nou bay nan mwa a: $1 ($2) · ranbousman nou resevwa: $3, ladan l $4 enterè.'],[/^(\d+) membre\(s\) ne sont pas à jour de leurs cotisations \(total (.+)\) : rappel individuel avant la prochaine réunion\.$/,'Raple chak manm ki an reta yo ($1 manm, total $2) anvan pwochen reyinyon an.'],[/^(\d+) absence\(s\) non motivée\(s\) à la réunion du (\S+) : amendes de (.+) à percevoir\.$/,'$1 absans san rezon nan reyinyon $2: pran amand $3 yo.'],[/^(\d+) prêt\(s\) avec mensualités en retard : appliquer la pénalité de (.+) % et suivre avec le comité de crédit\.$/,'$1 prè gen vèsman an reta: aplike penalite $2 % la epi swiv yo ak komite kredi a.'],[/^Déposer la liquidité en caisse \((.+)\) sur le compte CAP-AIDER\.$/,'Depoze kach ki nan kès la ($1) sou kont CAP-AIDER la.'],[/^Pénalité de retard, prêt #/,'Penalite reta, prè #'],[/^Décision du comité — demande #/,'Desizyon komite a, demann #'],[/^(.+) demande$/,'$1 mande'],[/^(\d+)\/100 — Excellent$/,'$1/100, ekselan'],[/^([\d\s]+) · (\d+) mois$/,'$1 · $2 mwa'],[/^liquidité : /,'kach nan men: ']
];

function krWord(x) { return KR_WORDS[x] || x; }
const joinKr = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ak ' + a[a.length - 1]);
function krText(s) {
  const x = s.trim(); if (!x) return s; let y = KR_WORDS[x]; if (y === undefined) { y = x; KR_PATTERNS.forEach(([a, b]) => { y = y.replace(a, b); }); }
  return y === x ? s : s.replace(x, () => y);
}
/* Traduit les textes d'un bloc déjà construit. Les zones de saisie et les textes écrits par les membres (data-raw) ne changent pas. */
function toCreole(el) {
  if (currentLang() !== 'kr') return el;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const list = [];
  while (w.nextNode()) list.push(w.currentNode);
  list.forEach((n) => { const p = n.parentElement; if (p && p.closest('textarea,style,script,[data-raw]')) return; const y = krText(n.nodeValue); if (y !== n.nodeValue) n.nodeValue = y; });
  return el;
}
new MutationObserver((L) => L.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) toCreole(n); }))).observe(document.getElementById('root'), { childList: true });
new MutationObserver((L) => L.forEach((m) => m.addedNodes.forEach((n) => { if (n.id === 'modal') toCreole(n); }))).observe(document.body, { childList: true });

/* ---------- Résumé du rapport en créole : mêmes comptes, mêmes chiffres ---------- */
function resumeBlocksKr(r) {
  /* eslint-disable */
  const c=r.ctx,T=c.T,F=c.F,mwa=monthLabel(r.key).toLowerCase(),fen=fmtD(c.to),B=[],H=h=>B.push({h}),P=p=>B.push({p}),nz=a=>a.filter(x=>x.v),kont=x=>krWord(accLabel(x.acc))+' ('+x.acc+'): '+money(x.v),lin=x=>krWord(x.l)+' ('+x.acc+'): '+money(x.v),la=c.att.length-c.absents.length;
  H('1. Sitiyasyon jeneral');
  if(c.carried&&c.carried.length)P('Rapò sa a gen ladan l tou operasyon '+joinKr(c.carried.map(k=>monthLabel(k).toLowerCase()))+'. Pa t gen reyinyon valab nan mwa sa yo (pa gen reyinyon oswa pa gen kowòm), kidonk yo pase nan rapò sa a, jan règleman an mande l.');
  P('Nan dat '+fen+', '+musoName()+' gen '+c.actifs.length+' manm aktif sou '+DB.members.filter(x=>!isBlankMember(x)).length+' ki enskri. '+(c.heldMeeting?'Nan reyinyon '+longDate(c.meet)+' la, '+la+' manm sou '+c.att.length+' te la, sa fè '+pct(la,c.att.length)+' %. '+(c.absents.length?c.absents.length+' manm te absan.':'Pa t gen okenn absan.')+(c.retards.length?' '+c.retards.length+' manm te rive an reta.':''):'Pa gen reyinyon ki anrejistre pou mwa '+mwa+(parseD(c.meet)>today()?' (li prevwa pou ':' (li te prevwa pou ')+longDate(c.meet)+').'));
  H('2. Sa mityèl la genyen (bilan nan dat '+fen+')');
  P('Total aktif la se '+money(F.totActif)+'. Men sa ki ladan l: '+joinKr(nz(F.actif).map(kont))+'. '+(T.caisse?'Gen '+money(T.caisse)+' kach nan kès la: fòk yo depoze l nan CAP-AIDER. ':'Tout lajan mityèl la depoze nan bank CAP-AIDER. ')+'Prè bay manm yo se '+pct(T.prets,F.totActif)+' % aktif la.');
  const pv=a=>(F.passif.concat(F.capitaux).find(x=>x.acc===a)||{v:0}).v,ek=F.totActif-F.totPassif;
  P('Nan pasif la, epay manm yo nan Kès Vèt (kont 3010) se '+money(pv(3010))+(pv(3020)?', epi lajan ki soti deyò (kont 3020) se '+money(pv(3020)):'')+'. Kapital pwòp mityèl la se '+money(sum(F.capitaux,x=>x.v))+': Kès Wouj, ki pou solidarite (kont 5020), '+money(pv(5020))+(pv(5010)?'; kapital sosyal (kont 5010), '+money(pv(5010)):'')+(pv(5030)?'; rezèv (kont 5030), '+money(pv(5030)):'')+'; '+(pv(5040)<0?'pèt':'sipli')+' egzèsis la (kont 5040), '+money(Math.abs(pv(5040)))+'. '+(Math.abs(ek)<.01?'Bilan an ekilibre: '+money(F.totActif)+' nan aktif la ak nan pasif la.':'Atansyon: bilan an gen yon diferans '+money(ek)+'.'));
  B.push({table:'bilan'});
  H('3. Rezilta mwa a ('+mwa+')');
  const pr=nz(F.lignesProduits),ch=nz(F.lignesCharges);
  P('Kòb ki antre nan mwa a se '+money(F.totP)+(pr.length?': '+joinKr(pr.map(lin)):'')+'. Depans yo se '+money(F.totC)+(ch.length?': '+joinKr(ch.map(lin)):' (pa gen depans nan mwa sa a)')+'. Mwa a fini ak yon '+(F.resultat>=0?'sipli':'pèt')+' '+money(Math.abs(F.resultat))+'. Depi mityèl la kòmanse, rezilta total la se '+(F.resultatCum<0?'yon pèt ':'')+money(Math.abs(F.resultatCum))+'.');
  B.push({table:'resultat'});
  H('4. Kotizasyon');
  const at=c.actifs.length*COT(),df=c.totCot-c.prevCot;
  P('Nou resevwa '+money(c.totCot)+' nan '+c.cots.length+' vèsman (Kès Vèt '+money(sum(c.cots,x=>x.verte))+', Kès Wouj '+money(sum(c.cots,x=>x.rouge))+'). Sa se '+pct(c.totCot,at)+' % kotizasyon nou te dwe resevwa nan mwa a ('+money(at)+' pou '+c.actifs.length+' manm aktif). '+(c.prevCot?'Konpare ak '+monthLabel(c.prevKey).toLowerCase()+' ('+money(c.prevCot)+'), '+(df?'kotizasyon yo '+(df>0?'monte':'desann')+' '+pct(Math.abs(df),c.prevCot)+' %. ':'kotizasyon yo pa chanje. '):'')+(c.am.length?'Nou resevwa '+c.am.length+' amand nan mwa a, pou '+money(sum(c.am,x=>x.montant))+'.':'Nou pa resevwa okenn amand nan mwa a.'));
  H('5. Prè');
  const st=x=>c.demM.filter(d=>d.statut===x).length;
  P((c.pretsM.length?'Nou bay '+c.pretsM.length+' prè nan mwa a, pou '+money(sum(c.pretsM,x=>x.capital))+'. ':'Nou pa bay okenn nouvo prè nan mwa a. ')+(c.enCours.length?'Nan fen mwa a, gen '+c.enCours.length+' prè an kou. Kapital ki rete pou ranbouse a se '+money(T.prets)+' (kont 2010), epi ak enterè yo sa fè '+money(sum(c.enCours,x=>loanTotals(x).reste))+'. ':'Pa gen prè an kou nan fen mwa a. ')+(c.dues.length?'Sou '+c.dues.length+' vèsman ki te pou peye nan mwa a, '+c.dues.filter(x=>x.payment).length+' peye. ':'')+(c.rmb.length?'Ranbousman nou resevwa yo se '+money(sum(c.rmb,x=>x.montant))+', ladan l '+money(sum(c.rmb,x=>x.int))+' enterè. ':'Nou pa resevwa ranbousman nan mwa a. ')+(c.lateLoans.length?c.lateLoans.length+' prè gen vèsman an reta. ':'Pa gen prè ki an reta. ')+(c.demM.length?'Gen '+c.demM.length+' demann prè ki fèt nan mwa a ('+st('Approuvée')+' apwouve, '+st('En attente')+' ap tann).':''));
  H('6. Lajan mityèl la');
  P('Kès Vèt la se '+money(T.verteFonds)+'. '+money(T.prets)+' ladan l nan prè bay manm yo, epi '+money(T.verteDispo)+' disponib pou nouvo prè. Kès Wouj la (solidarite) se '+money(T.rougeFonds)+'. Dapre règleman an, yon èd solidarite pa ka depase 15 % kès sa a, sa vle di '+money(T.rougeFonds*.15)+' kounya.');
  H('7. Sa pou nou swiv');
  const ad=sum(c.situ,x=>x.amendesDues);
  P((c.enRetard.length?c.enRetard.length+' manm an reta nan kotizasyon yo, pou yon total '+money(sum(c.enRetard,x=>x.reste))+'. ':'Tout manm aktif yo a jou nan kotizasyon yo. ')+(ad?'Amand ki rete pou peye yo fè '+money(ad)+'.':'Pa gen amand ki rete pou peye.'));
  H('8. Konklizyon ak rekòmandasyon');
  const R=[];if(c.enRetard.length)R.push('Raple chak manm ki an reta yo ('+c.enRetard.length+' manm, total '+money(sum(c.enRetard,x=>x.reste))+') anvan pwochen reyinyon an.');
  if(c.absents.length)R.push(c.absents.length+' manm pa t vin nan reyinyon '+fmtD(c.meet)+' la: pran yon amand '+money(RULES.amende_absence)+' pou chak absans ki pa gen rezon.');
  if(c.lateLoans.length)R.push(c.lateLoans.length+' prè gen vèsman an reta: aplike penalite '+RULES.penalite_pret_pct+' % la epi swiv yo ak komite kredi a.');
  if(T.caisse>0)R.push('Depoze kach ki nan kès la ('+money(T.caisse)+') sou kont CAP-AIDER la.');
  if(DB.demandes_pret.some(d=>d.statut==='En attente'))R.push('Gen demann prè k ap tann komite a etidye yo.');
  if(!R.length)R.push('Sitiyasyon an bon: kontinye swiv kotizasyon ak ranbousman yo.');
  R.forEach((x,i)=>P((i+1)+'. '+x));
  /* eslint-enable */
  return B;
}
