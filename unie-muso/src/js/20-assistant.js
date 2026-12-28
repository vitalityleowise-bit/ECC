/* =========================================================================
   Assistant : répond aux questions sur la mutuelle avec les données déjà dans l'appareil.
   Aucun service extérieur : la question ne sort pas du téléphone, et il marche sans Internet.
   Il ne montre jamais plus que les pages auxquelles la personne a droit.
   ========================================================================= */
/* Idée → mots qui la disent, en créole et en français, sans accents (les petites fautes sont acceptées) */
const ASK_WORDS = {
  kijan: 'kijan kouman comment koman', konbyen: 'konbyen combien konben kantite montant montan', kile: 'kile quand', kiyes: 'kiyes kimoun qui', kote: 'kote ou',
  dwe: 'dwe dwem dois doit devoir det dette dettes redwe', peye: 'peye paye payer peyem verse vese paiement peman reglement', rete: 'rete reste restant', reta: 'reta retard late',
  epay: 'epay epagne epargne ekonomi economie economies sere ekonomize', gen: 'gen genyen gnyn ai avoir', kot: 'kotizasyon cotisation cotisations kotize cotiser kotizasyonm', amand: 'amand amann amende amendes penalite penalites',
  pre: 'pre pret prets emprunt emprunte prete emprunter kredi credit', vesman: 'vesman mensualite mensualites versement echeance ranbouse rembourser remboursement', mande: 'mande demander demande demann demandes',
  ka: 'ka kapab peux puis possible posib elijib eligible eligibilite kalifye kalifikasyon', reyinyon: 'lod ordre odj odidijou agenda reyinyon reunion reunions rankont rencontre rencontres asanble assemblee', anons: 'anons annonce annonces nouvel nouvelle nouvelles notifikasyon',
  fich: 'fich fiche fiches depo depot depots bodwo bordereau resi recu', voye: 'voye envoyer envoye envoi eskane scanner', kont: 'kont compte nimewo numero bank banque labank capaider', rapo: 'rapo rapport rezime resume bilan balans balance',
  kes: 'kes caisse fon fonds', lajan: 'lajan argent kob', kach: 'kach cash especes liquide', mityel: 'mityel mutuelle muso total', prezans: 'prezans presence presences absans absence absences absan absent', modpas: 'modpas motdepasse password kod code pin',
  anprent: 'anprent empreinte dwet doigt', lang: 'lang langue kreyol creole franse francais', enprime: 'enprime imprimer pdf telechaje telecharger', foto: 'foto photo', mizajou: 'mizajou misajour vesyon version update', manm: 'manm membre membres moun gens',
  regleman: 'regleman reglement statuts estati lwa regle reg atik article', komite: 'komite comite trezorye tresorier prezidan president presidente sekrete secretaire responsab responsable', mesaj: 'mesaj message ekri ecrire sijesyon suggestion',
  bonjou: 'bonjou bonjour bonswa bonsoir salut alo hello', mesi: 'mesi merci', verifye: 'verifye verifier validasyon valider aksepte accepte refize refuse', not: 'not note grid grille', limit: 'limit dat date avan',
};
const ASK_SKIP = new Set('mwen m yon un une le la les de des du a an ak nan pou sou eske est ce que ki kisa sa se il elle je mon ma mes ou w li yo nou nap map mw c pa l en et epi tou avec dans par on ap te t gn pi plis si vle veux'.split(' '));
const askPlain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/mot de passe/g, 'motdepasse').replace(/mise a jour|mete a jou/g, 'mizajou').replace(/(\d)[ .,](?=\d{3}\b)/g, '$1').replace(/[^a-z0-9]+/g, ' ').replace(/\bki moun\b/g, 'kiyes').replace(/\bki (jan|le)\b/g, 'ki$1').trim();
/* Une lettre en trop, en moins, changée ou inversée */
function askNear(a, b) {
  if (a === b) return true; const x = a.length; const y = b.length; if (Math.min(x, y) < 5 || Math.abs(x - y) > 1 || a[0] !== b[0]) return false;
  let i = 0; while (i < x && i < y && a[i] === b[i]) i++; let j = 0; while (j < x - i && j < y - i && a[x - 1 - j] === b[y - 1 - j]) j++;
  return Math.max(x, y) - i - j <= 1 || (x === y && x - i - j === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
}
const ASK_LIST = Object.keys(ASK_WORDS).map((k) => [k, ASK_WORDS[k].split(' ')]);
function askIdeas(q) {
  const out = new Set(); const words = askPlain(q).split(' ');
  words.forEach((w) => { let hit = ASK_LIST.filter((x) => x[1].includes(w)); if (!hit.length && !ASK_SKIP.has(w)) hit = ASK_LIST.filter((x) => x[1].some((y) => askNear(w, y))).slice(0, 1); hit.forEach((x) => out.add(x[0])); });
  return out;
}

/* ---------- Réponses ---------- */
const askGo = (id, fr, kr) => (canSee(id) ? '<button class="btn btn-sm" data-act="askGo" data-id="' + id + '">' + (fr ? L2(fr, kr) : t(id)) + '</button>' : '');
const askRows = (l) => '<div class="kli">' + l.map((x) => '<div' + (x[2] ? ' class="ktl"' : '') + '><span>' + x[0] + '</span><i>' + x[1] + '</i></div>').join('') + '</div>';
const askP = (fr, kr) => '<p>' + L2(fr, kr === undefined ? fr : kr) + '</p>';
const askMonths = (n) => n + L2(' mois', ' mwa');
const ASK_NOACC = () => askP('Ce compte n’est pas lié à un membre. Connectez-vous avec un code membre pour vos propres comptes.', 'Kont sa a pa mache ak yon manm. Konekte ak kòd manm ou pou w wè kont pa w.');
function askLoanPlan(q) {
  const n = (askPlain(q).match(/\d+/g) || []).map(Number); const cap = n.find((x) => x >= 500); if (!cap) return '';
  const said = /(\d+) ?(mwa|mois)/.exec(askPlain(q)); const dur = Math.min(24, Math.max(1, said ? +said[1] : n.find((x) => x > 0 && x <= 24) || 8));
  const rows = loanSchedule({ capital: cap, duree: dur, taux: 1.5, date: fmtD(today()), payments: [] }); const int = sum(rows, (r) => r.int);
  return askP('Pour ' + money(cap) + ' sur ' + askMonths(dur) + ', à 1,5 % par mois :', 'Pou ' + money(cap) + ' sou ' + askMonths(dur) + ', ak enterè 1,5 % pa mwa:') +
    askRows([[L2('Premier versement', 'Premye vèsman'), fmt(rows[0].total)], [L2('Dernier versement', 'Dènye vèsman'), fmt(rows[rows.length - 1].total)], [L2('Intérêts', 'Enterè'), fmt(int)], [L2('Total à rembourser', 'Total pou ranbouse'), fmt(cap + int), 1]]) + askP('C’est un calcul. Le comité décide.', 'Se yon kalkil sèlman. Se komite a ki deside.');
}
/* [nom, idées obligatoires (« a|b » = l'une ou l'autre), idées en plus, réponse, droit] ; la plus précise gagne */
const ASK = [
  ['bonjou', ['bonjou'], '', () => askP('Bonjour. Que voulez-vous savoir ?', 'Bonjou. Kisa ou vle konnen?')],
  ['mesi', ['mesi'], '', () => askP('Avec plaisir.', 'Pa gen pwoblèm.')],
  ['dwe', ['dwe|peye'], 'konbyen rete kot gen', (m) => {
    if (!m) return ASK_NOACC(); const s = dueNow(m.code); const l = dueLines(s); if (!l.length) return askP('Vous ne devez rien aujourd’hui.', 'Ou pa dwe anyen jodi a.');
    return askP('À payer avant le ' + dayMonth(nextMeeting()) + ' :', 'Men sa pou w peye anvan ' + dayMonth(nextMeeting()) + ':') + askRows(l.map((x) => [x[1], fmt(x[2])]).concat([['Total', money(sum(l, (x) => x[2])), 1]])) + askGo('voyefich', 'Envoyer ma fiche', 'Voye fich mwen');
  }],
  ['epay', ['epay'], 'konbyen gen kes', (m) => { if (!m) return ASK_NOACC(); const s = memberStats(m.code); return askRows([[L2('Caisse Verte, votre épargne', 'Kès Vèt, epay ou'), fmt(s.verte)], [L2('Caisse Rouge, solidarité', 'Kès Wouj, solidarite'), fmt(s.rouge)], [L2('Total versé', 'Total ou bay'), money(s.total), 1]]) + askGo('mescotisations'); }],
  ['epay2', ['lajan', 'gen'], 'konbyen', (m) => ASK.find((x) => x[0] === 'epay')[3](m)],
  ['kot', ['kot'], 'konbyen gen', (m) => {
    if (!m) return ASK_NOACC(); const s = memberStats(m.code); const last = s.cots.slice().sort((a, b) => parseD(b.date) - parseD(a.date))[0]; const paid = COT() ? Math.floor(s.total / COT() + 1e-9) : 0;
    return askP('La cotisation est de ' + money(COT()) + ' par mois : ' + fmt(RULES.cot_verte) + ' en Caisse Verte et ' + fmt(RULES.cot_rouge) + ' en Caisse Rouge.', 'Kotizasyon an se ' + money(COT()) + ' pa mwa: ' + fmt(RULES.cot_verte) + ' nan Kès Vèt ak ' + fmt(RULES.cot_rouge) + ' nan Kès Wouj.') +
      askRows([[L2('Mois payés', 'Mwa ou peye'), paid], [L2('En retard', 'An reta'), s.reste ? money(s.reste) : L2('rien', 'anyen')]].concat(last ? [[L2('Dernier versement', 'Dènye fwa ou peye'), dayMonth(last.date) + ', ' + fmt(num(last.verte) + num(last.rouge))]] : [])) + askGo('mescotisations');
  }],
  ['reta', ['reta'], 'kot konbyen gen', (m) => { if (!m) return ASK_NOACC(); const s = memberStats(m.code); return s.reste ? askP('Oui. Il manque ' + money(s.reste) + ' de cotisation, soit ' + askMonths(s.moisRetard) + '.', 'Wi. Ou manke ' + money(s.reste) + ' nan kotizasyon, sa fè ' + askMonths(s.moisRetard) + '.') : askP('Non, vos cotisations sont à jour.', 'Non, kotizasyon ou yo a jou.'); }],
  ['amand', ['amand'], 'dwe konbyen peye reta prezans gen', (m) => {
    const R = askRows([[L2('Absence à une réunion', 'Absans nan reyinyon'), fmt(RULES.amende_absence)], [L2('Retard à une réunion', 'Reta nan reyinyon'), fmt(RULES.amende_retard_reunion)], [L2('Cotisation en retard', 'Kotizasyon an reta'), fmt(RULES.amende_cot_retard)], [L2('Prêt en retard, par mois', 'Prè an reta, pa mwa'), fmt(RULES.penalite_pret_pct) + ' %']]);
    if (!m) return R; const s = memberStats(m.code); return (s.amendesDues ? askP('Vous devez ' + money(s.amendesDues) + ' d’amendes.', 'Ou dwe ' + money(s.amendesDues) + ' amand.') + askRows(fineRows(s).map((x) => [x[0], fmt(x[1])])) : askP('Vous n’avez pas d’amende à payer.', 'Ou pa gen amand pou peye.')) + askP('Les montants :', 'Men montan yo:') + R;
  }],
  ['vesman', ['vesman'], 'pre kile dwe rete limit peye konbyen', (m) => {
    if (!m) return ASK_NOACC(); const p = activeLoan(m.code); if (!p) return askP('Vous n’avez pas de prêt en cours.', 'Ou pa gen prè an kou.') + askGo('meligibilite');
    const r = nextInstallment(p); const T = loanTotals(p); const l = dueNow(m.code).loanDues; return (r && r.late ? askP('<b>Ce versement est en retard.</b>', '<b>Vèsman sa a an reta.</b>') : '') +
      askRows((l.length > 1 ? l.map((x) => [L2('Versement ', 'Vèsman ') + x.n + ', ' + monthNames([x.due]), money(x.du)]).concat([[L2('À payer avant le ', 'Pou peye anvan ') + dayMonth(nextMeeting()), money(sum(l, (x) => x.du)), 1]]) : r ? [[L2('Prochain versement, ', 'Pwochen vèsman, ') + r.n + L2(' sur ', ' sou ') + T.nb, money(r.du)], [L2('Date limite', 'Dat limit'), dayMonth(r.due)]] : []).concat([[L2('Reste à rembourser', 'Sa ki rete pou ranbouse'), money(T.reste), 1]])) + askGo('monpret');
  }],
  ['vesman2', ['pre', 'kile|dwe|rete|limit|peye'], 'konbyen gen', (m) => ASK.find((x) => x[0] === 'vesman')[3](m)],
  ['kapre', ['pre', 'ka|konbyen|gen'], 'mande not', (m, q) => {
    const plan = askLoanPlan(q); if (plan) return plan + askGo('meligibilite'); if (!m) return ASK_NOACC(); const c = creditScore(m.code); if (c.hasLoan) return askP('Vous avez déjà un prêt en cours. Une nouvelle demande est possible après le remboursement complet.', 'Ou gen yon prè an kou deja. W ap ka fè yon lòt demann lè w fin ranbouse l.') + askGo('monpret');
    return (c.bestSeuil.eligible ? askP('Vous pouvez demander jusqu’à <b>' + money(c.bestMax) + '</b>, si le comité vous donne sa meilleure note.', 'Ou ka mande jiska <b>' + money(c.bestMax) + '</b>, si komite a ba ou pi bon nòt li.') : askP('Votre note est trop basse pour un prêt aujourd’hui.', 'Nòt ou twò ba pou yon prè jodi a.')) +
      askRows([[L2('Votre note, avant celle du comité', 'Nòt ou, anvan nòt komite a'), fmt(c.auto) + ' / ' + c.autoMax]]) + askGo('meligibilite', 'Voir ma note', 'Wè nòt mwen') + askGo('mesdemandes', 'Faire une demande', 'Fè yon demann');
  }],
  ['prem', ['pre'], '', (m, q) => askLoanPlan(q) || (m && activeLoan(m.code) ? ASK.find((x) => x[0] === 'vesman')[3](m) : ASK.find((x) => x[0] === 'kapre')[3](m, q))],
  ['manpre', ['pre', 'kijan|mande'], '', (m) => (m && DB.demandes_pret.some((d) => d.code_membre === m.code && d.statut === 'En attente') ? askP('Votre demande est envoyée. Le comité l’étudie ; vous serez averti.', 'Demann ou a ale. Komite a ap gade l; w ap jwenn yon notifikasyon.') : askP('Ouvrez « Mes demandes de prêt », touchez « Faire une nouvelle demande », puis écrivez le montant et la raison. Le comité donne une note, puis vous recevez la réponse.', 'Louvri « Demann prè mwen yo », peze « Fè yon nouvo demann », epi ekri montan an ak rezon an. Komite a bay nòt, epi w ap resevwa repons lan.')) + askGo('mesdemandes')],
  ['reyinyon', ['reyinyon'], 'kile kote anons limit', () => {
    const x = comingMeetings()[0]; if (!x) return askP('Aucune réunion prévue.', 'Pa gen reyinyon ki pwograme.'); const r = reunionInfo(x.d); const n = daysBetween(today(), x.d);
    return askP('<b>' + esc(upFirst(longDate(x.d))) + ', ' + clockText(x.h) + '</b>' + (r && r.lieu ? ', ' + esc(r.lieu) : '') + '. ' + (n === 0 ? L2('C’est aujourd’hui.', 'Se jodi a.') : n === 1 ? L2('C’est demain.', 'Se demen.') : L2('Dans ' + n + ' jours.', 'Nan ' + n + ' jou.'))) + (nextAgenda() ? '<p>' + odjButton(nextAgenda()) + '</p>' : '') + askGo('mesannonces');
  }],
  ['prezans', ['prezans'], 'konbyen gen reyinyon', (m) => { if (!m) return ASK_NOACC(); const s = memberStats(m.code); return askRows([[L2('Réunions où vous étiez', 'Reyinyon ou te la'), s.presents + L2(' sur ', ' sou ') + s.meetings.length], [L2('Absences', 'Absans'), s.absentDates.length]].concat(s.absentDates.slice(-3).map((d) => [L2('Absent le', 'Ou pa t la'), dayMonth(d)]))); }],
  ['anons', ['anons'], '', () => { const a = noticesSorted()[0]; return a ? askP('<b data-raw>' + esc(a.titre) + '</b><br><span data-raw>' + esc(a.texte) + '</span>') + askGo('mesannonces', 'Toutes les annonces', 'Tout anons yo') : askP('Aucune annonce.', 'Pa gen anons.'); }],
  ['fich', ['fich'], 'verifye kote', (m) => {
    if (!m) return ASK_NOACC(); const x = (DB.fiches || []).filter((f) => f.code === m.code).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]; if (!x) return ASK.find((y) => y[0] === 'voye')[3](m);
    return askP('Votre dernière fiche, ' + money(x.a) + ' : ', 'Dènye fich ou, ' + money(x.a) + ': ') + '<p>' + slipBadge(x.st) + (x.st === 'non' ? ' ' + esc(slipReason(x)) : '') + '</p>' + askGo('voyefich');
  }],
  ['voye', ['fich', 'kijan|voye'], 'kont', () => askP('1. Ouvrez « Envoyer ma fiche ».<br>2. Cochez ce que vous avez payé.<br>3. Prenez la photo : l’application la redresse.<br>4. Écrivez le montant et le numéro de compte qui sont sur la fiche.<br>5. Vérifiez les 2 signatures, puis envoyez.', '1. Louvri « Voye fich mwen ».<br>2. Make sa ou te peye a.<br>3. Pran foto a: aplikasyon an ap drese l.<br>4. Ekri montan ak nimewo kont ki sou fich la.<br>5. Gade si 2 siyati yo la, epi voye l.') + askGo('voyefich')],
  ['kont', ['kont'], 'kijan peye konbyen fich mityel', () => { const p = payInfo(); return (p.kont ? askRows([[L2('Numéro de compte', 'Nimewo kont'), esc(p.kont)], [L2('Nom du compte', 'Non kont lan'), esc(p.nonk)]]) : askP('Le trésorier n’a pas encore écrit le numéro de compte.', 'Trezorye a poko ekri nimewo kont lan.')) + (p.num ? askRows([['MonCash / NatCash', esc(p.num)]]) : ''); }],
  ['rapo', ['rapo'], 'mityel kes kote', () => askP('Le résumé du mois montre l’argent de la mutuelle, les dépenses et les prêts, sans aucun nom.', 'Rezime mwa a montre lajan mityèl la, depans yo ak prè yo, san okenn non.') + askGo('monresume') + askGo('rapobilan') + askGo('rapport')],
  ['kes', ['kes|mityel', 'konbyen|gen|lajan'], 'mityel lajan gen', () => {
    if (!canEdit()) return ASK.find((x) => x[0] === 'rapo')[3](); const T = treasury(); return askRows([[L2('À la banque', 'Labank'), fmt(T.banque)], [L2('En espèces', 'Kach nan men'), fmt(T.caisse)], [L2('Prêté aux membres', 'Nan prè'), fmt(T.prets)], [L2('Parts sociales', 'Pati sosyal'), fmt(T.parts)], ['Total', money(T.actif), 1]]) + askGo('dashboard');
  }],
  ['pdf', ['enprime'], 'fich rapo', (m) => (m ? askP('Voici votre fiche de membre.', 'Men fich manm ou.') + '<button class="btn btn-sm" data-act="docOpen" data-id="mwen">' + L2('Ma fiche (PDF)', 'Fich mwen (PDF)') + '</button>' : '') + askGo('monresume') + askGo('rapport')],
  ['modpas', ['modpas'], 'kijan', () => askP('Le trésorier donne et change les mots de passe. Demandez-lui un nouveau. Ne donnez votre mot de passe à personne.', 'Se trezorye a ki bay modpas e ki chanje yo. Mande l yon nouvo. Pa bay pèsonn modpas ou.')],
  ['anprent', ['anprent'], 'kijan', () => askP('Ouvrez « Mon profil », touchez « Entrer avec l’empreinte », puis posez le doigt une fois. Il faut un téléphone Android avec un lecteur.', 'Louvri « Pwofil mwen », peze « Antre ak anprent », epi mete dwèt ou yon fwa. Fòk se yon telefòn Android ki gen lektè.') + askGo('moncompte')],
  ['lang', ['lang'], 'kijan', () => askP('Touchez FR ou KR en haut de l’écran.', 'Peze FR oswa KR anlè ekran an.')],
  ['foto', ['foto'], 'kijan', () => askP('Demandez à une personne autorisée à modifier de changer votre photo.', 'Mande yon moun ki gen dwa modifye chanje foto ou.')],
  ['mizajou', ['mizajou'], 'kijan', () => askP('Vous avez la version ' + APP_VERSION + '. Les nouvelles arrivent toutes seules avec Internet.', 'Ou gen vèsyon ' + APP_VERSION + '. Nouvo vèsyon yo rive poukont yo ak Entènèt.')],
  ['komite', ['komite'], 'kiyes', () => { const l = comiteMembers(); return l.length ? askRows(l.map((x) => [esc(properName(x)), esc(posteName(x.comite_poste))])) : askP('Demandez au trésorier.', 'Mande trezorye a.'); }],
  ['mesaj', ['mesaj'], 'komite kijan voye', () => askP('Touchez le bouton Messages, en bas à droite, pour écrire au comité.', 'Peze bouton Mesaj la, anba adwat, pou w ekri komite a.')],
  ['amabs', ['prezans', 'peye|amand|dwe'], 'konbyen reyinyon', (m) => ASK.find((x) => x[0] === 'amand')[3](m)],
  ['sekre', ['kiyes', 'reta|dwe|pre|peye'], 'manm gen kot', () => askP('Seules les personnes autorisées voient les comptes des autres membres.', 'Se moun ki otorize yo sèlman ki ka wè kont lòt manm yo.')],
  // Personnes autorisées à modifier et trésorier
  ['kireta', ['kiyes|manm', 'reta|dwe|peye'], 'kot konbyen', () => {
    const l = DB.members.filter((x) => x.statut !== 'Inactif' && !isBlankMember(x)).map((x) => dueNow(x.code)).filter((s) => !isUpToDate(s)).sort((a, b) => b.totalAVerser - a.totalAVerser);
    return l.length ? askP(l.length + ' membre(s) doivent de l’argent :', l.length + ' manm dwe lajan:') + askRows(l.slice(0, 10).map((s) => [esc(properName(s.member)), fmt(s.totalAVerser)]).concat([['Total', money(sum(l, (s) => s.totalAVerser)), 1]])) + askGo('membres') : askP('Tous les membres sont à jour.', 'Tout manm yo a jou.');
  }, canEdit],
  ['vfich', ['fich', 'verifye|konbyen|gen'], '', () => { const l = (DB.fiches || []).filter((x) => x.st === 'tann' && x.code !== mySelfCode()); return l.length ? askP(l.length + ' fiche(s) à vérifier :', l.length + ' fich pou verifye:') + askRows(l.slice(0, 10).map((x) => [esc(firstLast(x.code)), fmt(x.a)])) + askGo('fiches') : askP('Aucune fiche à vérifier.', 'Pa gen fich pou verifye.'); }, canEdit],
  ['kach', ['kach'], 'konbyen gen kes', () => askRows([[L2('Espèces en main', 'Kach nan men'), money(cashInHand().tot), 1]]) + askGo('kach'), canEdit],
  ['prean', ['pre', 'kiyes|manm|mityel'], 'konbyen gen reta', () => { const l = DB.prets.filter((p) => p.status !== 'Remboursé'); return l.length ? askRows(l.slice(0, 12).map((p) => { const T = loanTotals(p); return [esc(firstLast(p.code_membre)) + (T.retard ? ' <span class="badge b-red">' + L2('en retard', 'an reta') + '</span>' : ''), fmt(T.reste)]; }).concat([[L2('Reste à rembourser', 'Rete pou ranbouse'), money(sum(l, (p) => loanTotals(p).reste)), 1]])) + askGo('prets') : askP('Aucun prêt en cours.', 'Pa gen prè an kou.'); }, canEdit],
  ['nbmanm', ['manm', 'konbyen'], 'gen mityel', () => askP(DB.members.filter((x) => x.statut !== 'Inactif' && !isBlankMember(x)).length + ' membres actifs.', DB.members.filter((x) => x.statut !== 'Inactif' && !isBlankMember(x)).length + ' manm aktif.') + askGo('membres'), canEdit],
];
/* Recherche dans les statuts et le règlement, pour ceux qui peuvent les ouvrir */
function askDocs(q) {
  const w = askPlain(q).split(' ').filter((x) => x.length > 3 && !ASK_SKIP.has(x) && !['kisa', 'regleman', 'reglement', 'statuts', 'article', 'atik', 'konsenan', 'kijan', 'comment', 'pral', 'moun', 'genyen', 'manm', 'membre', 'konbyen', 'combien', 'kiyes'].includes(x)).map((x) => x.slice(0, 6)); if (!w.length) return '';
  let best = null;
  ['reglement', 'statuts'].filter(canSee).forEach((id) => { let head = ''; ((DOCS[id] || {}).blocks || []).forEach((b) => { if (b.t === 'art' || b.t === 'chap') { head = b.x; return; } const s = askPlain(head + ' ' + b.x); const n = w.filter((x) => s.includes(x)).length + w.filter((x) => askPlain(b.x).includes(x)).length / 10; if (n >= Math.min(2, w.length) && (!best || n > best.n)) best = { n, id, head, x: b.x }; }); });
  return best ? '<p data-raw><b>' + esc(best.head) + '</b><br>' + esc(best.x.length > 420 ? best.x.slice(0, 417) + '…' : best.x) + '</p>' + askGo(best.id) : '';
}
/* Le règlement seulement si la question en parle, ou si rien d'autre ne répond */
function askAnswer(q) {
  const I = askIdeas(q); const m = currentMember() || (SESSION.type === 'user' ? getMember((USERS[SESSION.id] || {}).member_code) : null) || null;
  if (I.has('regleman')) { const d = askDocs(q); if (d) return d; }
  let best = null; ASK.forEach((x, i) => { if (x[4] && !x[4]()) return; const need = []; x[1].forEach((g) => need.push(g.split('|').find((k) => I.has(k) && !need.includes(k)))); if (need.some((k) => !k)) return; const s = new Set(need).size * 3 + x[2].split(' ').filter((k) => k && I.has(k) && !need.includes(k)).length + (x[4] ? 0.5 : 0) - i / 1000; if (!best || s > best.s) best = { s, x }; });
  if (best) return best.x[3](m, q);
  return askLoanPlan(/\d{3}/.test(q) && I.has('vesman') ? q : '') || askDocs(q) || askP('Je n’ai pas compris. Je connais seulement la mutuelle.', 'Mwen pa konprann. Se zafè mityèl la sèlman mwen konnen.') +
    (SESSION.type === 'member' ? '<button class="btn btn-sm" data-act="askSend" data-id="' + esc(q) + '">' + L2('Envoyer cette question au comité', 'Voye kesyon sa a bay komite a') + '</button>' : '') + askChips();
}

/* ---------- Page ---------- */
const askList = () => (canEdit() ? [['Qui est en retard ?', 'Ki moun ki an reta?'], ['Combien d’argent a la mutuelle ?', 'Konbyen kòb mityèl la genyen?'], ['Combien de fiches à vérifier ?', 'Konbyen fich pou verifye?']] : [])
  .concat([['Combien je dois ?', 'Konbyen m dwe?'], ['Quand est la prochaine réunion ?', 'Kilè pwochen reyinyon an?'], ['Combien puis-je emprunter ?', 'Konbyen m ka prete?'], ['Combien j’ai épargné ?', 'Konbyen epay mwen genyen?'], ['Comment envoyer ma fiche ?', 'Kijan pou m voye fich mwen?'], ['Si je prends 20 000 sur 8 mois ?', 'Si m prete 20 000 sou 8 mwa?']]);
function askChips() { return '<div class="akc">' + askList().map((x) => '<button type="button" class="btn btn-sm" data-act="askSay">' + L2(...x) + '</button>').join('') + '</div>'; }
PAGES.asistan = function () {
  const who = SESSION.type + (SESSION.code || SESSION.id); if (!STATE.ask || STATE.ask.who !== who) STATE.ask = { who, l: [] }; const l = STATE.ask.l;
  return '<div class="ph1"><h1>' + t('asistan') + '</h1></div><section class="panel pad ask"><p class="nt">' + L2('Vos questions restent sur cet appareil. Il marche sans Internet.', 'Kesyon ou yo rete sou aparèy sa a. Li mache san Entènèt.') + '</p>' + (l.length ? '' : '<p class="akx">' + L2('Écrivez votre question en bas, ou touchez un exemple :', 'Ekri kesyon ou anba a, oswa peze yon egzanp:') + '</p>' + askChips()) +
    '<div class="akl" role="log" aria-live="polite">' + l.map((x) => '<div class="akq" data-raw>' + esc(x.q) + '</div><div class="aka">' + x.a + '</div>').join('') + '</div>' +
    '<form class="akf" id="ask-f"><input id="ask-i" autocomplete="off" maxlength="200" value="' + esc(STATE.ask.d || '') + '" enterkeyhint="send" aria-label="' + L2('Votre question', 'Kesyon ou') + '" placeholder="' + L2('Écrivez votre question', 'Ekri kesyon ou') + '"><button class="btn btn-accent" aria-label="' + L2('Demander', 'Mande') + '">' + ic('ch') + '</button></form></section>';
};
function askSay(q) {
  q = String(q || '').trim(); if (!q || !STATE.ask) return; let a; try { a = fastCalc(() => askAnswer(q)); } catch (e) { console.error('[UNIE-MUSO] assistant', e); a = askP('Je ne peux pas répondre à cette question maintenant.', 'Mwen pa ka reponn kesyon sa a kounye a.'); }
  STATE.ask.l = STATE.ask.l.concat({ q, a }).slice(-20); STATE.ask.d = ''; render(); const e = document.querySelectorAll('.akq'); if (e.length) e[e.length - 1].scrollIntoView({ block: 'start' });
}
document.addEventListener('submit', (e) => { if (e.target.id === 'ask-f') { e.preventDefault(); askSay(document.getElementById('ask-i').value); } });
document.addEventListener('input', (e) => { if (e.target.id === 'ask-i' && STATE.ask) STATE.ask.d = e.target.value; });
ACTIONS.askSay = (_i, el) => askSay(el.textContent);
ACTIONS.askGo = (id) => go(id);
/* Seule question qui quitte l'appareil : celle que la personne choisit d'envoyer. La réponse arrive dans ses messages. */
ACTIONS.askSend = (q, el) => {
  if (SESSION.type !== 'member' || !q) return; const a = myAuthor(); DB.messages = DB.messages || [];
  DB.messages.push({ id: uid(), from_code: a.code, from_name: a.name, date: nowISO(), sujet: L2('Question', 'Kesyon'), texte: q, replies: [] }); saveDB();
  const x = STATE.ask.l.find((y) => y.q === q); if (x) x.a = askP('Question envoyée au comité. Sa réponse arrivera dans « Mon profil ».', 'Kesyon an ale bay komite a. Repons lan ap rive nan « Pwofil mwen ».'); el.disabled = true; render();
};
