/* =========================================================================
   Copie hors du téléphone, une fois par semaine (compte du trésorier) : l'application prépare le fichier,
   le trésorier choisit où l'envoyer. Rien ne part tout seul : l'application n'a aucun accès au compte Google.
   Le fichier contient les chiffres et les fiches des membres, sans mot de passe ni photo (elles restent sur le serveur).
   ========================================================================= */
const BACKUP_DAYS = 7; const BACKUP_LATER = 'uniemuso-sovgad-pita';
function backupAge() { const d = parseD(SETTINGS.bk || ''); return d ? daysBetween(d, today()) : null; }
function backupNotice() {
  if (!SESSION || !isAdmin() || !ONLINE.who || !ONLINE.ready.cfg || !DB.members.some((m) => !isBlankMember(m))) return [];
  const n = backupAge(); if ((n !== null && n < BACKUP_DAYS) || HIDDEN.has('sovgad' + (SETTINGS.bk || '')) || store.raw(BACKUP_LATER) === toISO(today())) return [];
  return [{
    k: 'sovgad' + (SETTINGS.bk || ''), ti: L2('Sauvegarde de la semaine', 'Sovgad semèn nan'), open: ACTIONS.backupAsk, later: () => store.rawSet(BACKUP_LATER, toISO(today())),
    tx: (n === null ? '' : L2('La dernière date de ' + n + ' jours. ', 'Dènye a gen ' + n + ' jou. ')) + L2('Touchez pour envoyer une copie hors de cet appareil.', 'Peze pou voye yon kopi deyò aparèy sa a.'),
  }];
}
function backupBody(sent) {
  const pc = hasNative() && nativePlatform() !== 'android'; const b = (act, txt, main) => '<button type="button" class="btn ' + (main ? 'btn-accent ' : '') + 'gwo" data-act="' + act + '">' + txt + '</button>';
  if (sent) return '<p><b>' + L2('Le fichier est-il bien dans votre Google Drive ?', 'Èske fichye a byen rive nan Google Drive ou?') + '</b></p>' + b('backupDone', L2('Oui, il y est', 'Wi, li la'), true) + b('backupSend', L2('L’envoyer encore', 'Voye l ankò'));
  return '<p>' + DB.members.filter((m) => !isBlankMember(m)).length + L2(' membres, ', ' manm, ') + DB.cotisations.length + L2(' cotisations, ', ' kotizasyon, ') + DB.prets.length + L2(' prêts.', ' prè.') + '</p>' +
    '<p>' + (pc ? L2('Le dossier s’ouvre avec le fichier : copiez-le dans votre Google Drive ou sur une clé USB.', 'Dosye a ap louvri ak fichye a: kopye l nan Google Drive ou, oswa sou yon kle USB.') : L2('Choisissez Google Drive (votre compte) dans la liste.', 'Chwazi Google Drive (kont pa w) nan lis la.')) + '</p>' +
    '<p class="nt">' + L2('Gardez ce fichier pour vous : il contient les informations des membres. Il ne contient ni mot de passe ni photo de fiche.', 'Kenbe fichye sa a pou ou: li gen enfòmasyon manm yo. Li pa gen ni modpas ni foto fich.') + '</p>' + b('backupSend', L2('Envoyer la sauvegarde', 'Voye sovgad la'), true);
}
function backupModal(sent) { openModal({ title: L2('Sauvegarde de la semaine', 'Sovgad semèn nan'), noCancel: true, noFocus: true, body: backupBody(sent) }); }
ACTIONS.backupAsk = () => { if (isAdmin()) backupModal(false); };
ACTIONS.backupSend = () => {
  if (!isAdmin()) return;
  const name = backupName('unimiso', 'complet'); const json = JSON.stringify(withoutPasswords(buildBackup('complet')));
  const file = !hasNative() && navigator.canShare ? new File([json], name, { type: 'application/octet-stream' }) : null;
  try {
    if (hasNative() && UnieNative.shareFile) { const r = UnieNative.shareFile(name, json); if (/^ERR/.test(String(r || ''))) throw new Error(r); }
    else if (file && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(() => {}); else download(name, json, 'application/octet-stream');
  } catch (e) { toast(L2('Enregistrement impossible : ', 'Sove a pa mache: ') + e.message, 'err'); return; }
  backupModal(true);
};
ACTIONS.backupDone = () => { if (!isAdmin()) return; SETTINGS.bk = fmtD(today()); saveSettings(); closeModal(); toast(L2('C’est noté. Prochain rappel dans 7 jours.', 'Mwen note sa. Pwochen rapèl la nan 7 jou.'), 'ok'); render(); };
function backupPanel() {
  if (!isAdmin()) return ''; const n = backupAge();
  return panel(L2('Copie de la semaine', 'Kopi semèn nan'), '<p style="margin-top:0">' + (n === null ? L2('Aucune copie envoyée pour le moment.', 'Poko gen kopi ki voye.') : L2('Dernière copie : ', 'Dènye kopi: ') + '<b>' + esc(SETTINGS.bk) + '</b>') + '</p><p class="muted">' + L2('L’application vous le rappelle chaque semaine.', 'Aplikasyon an ap raple w chak semèn.') + '</p><button class="btn btn-accent" data-act="backupAsk">' + L2('Envoyer maintenant', 'Voye l kounye a') + '</button>');
}
