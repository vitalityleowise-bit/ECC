"""Programme de formation (100 leçons) : génère programme.html et CARNET-DE-PROGRESSION.xlsx."""
import html
import os

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = os.path.dirname(os.path.abspath(__file__))

MODULES = [
    ('M0', 'Bien démarrer', 'Débutant', [
        'L’ordinateur, les fichiers et les dossiers', 'Installer et maîtriser VS Code', 'Le navigateur et ses outils (F12)',
        'Apprendre seul : lire une erreur, chercher, demander']),
    ('M1', 'HTML : la structure', 'Débutant', [
        'Balises et structure d’une page ✓', 'Textes, titres, listes', 'Tableaux en détail (fusion, en-têtes)', 'Images, liens, médias',
        'Formulaires complets', 'Structure sémantique (header, main, section…)', 'Accessibilité de base', 'Projet : le site vitrine d’une MUSO']),
    ('M2', 'CSS : la présentation', 'Débutant', [
        'Sélecteurs et première feuille de style', 'Couleurs, polices, unités', 'Le modèle de boîte (marges, bordures)', 'Flexbox : aligner les éléments',
        'Grid : les mises en page', 'Responsive : téléphone et ordinateur', 'Variables CSS et thèmes (clair/sombre)', 'Boutons, cartes, badges',
        'Tableaux et formulaires élégants', 'Transitions et animations', 'Impression : @media print, reçus', 'Projet : la carte de membre en couleur']),
    ('M3', 'JavaScript : les bases', 'Débutant', [
        'Premier programme, la console', 'Variables et constantes', 'Nombres et calculs (attention à l’argent)', 'Textes (chaînes)',
        'Conditions : if, else', 'Boucles : for, while', 'Fonctions', 'Tableaux (listes de données)', 'Objets (un membre, un prêt)',
        'Méthodes de tableaux : map, filter, reduce', 'Dates et mois', 'Erreurs et débogage', 'Bonnes pratiques et code propre',
        'Projet : calculer les cotisations d’une MUSO']),
    ('M4', 'JavaScript dans la page', 'Intermédiaire', [
        'Le DOM : lire et modifier la page', 'Événements : clics, saisie', 'Formulaires et validation', 'Afficher une liste dynamique',
        'Enregistrer dans le navigateur (localStorage)', 'JSON : sauvegarder et importer', 'Asynchrone : promesses, async/await',
        'Appeler une API avec fetch', 'Organiser le code en fichiers', 'Projet : mini-application des membres']),
    ('M5', 'La logique d’une MUSO (algorithmes)', 'Intermédiaire', [
        'Modéliser les données d’une MUSO', 'Cotisations et retards', 'Amendes automatiques (présence, quorum)', 'Intérêt fixe et dégressif',
        'Échéancier de prêt', 'Soldes et caisses', 'Journal, balance, bilan', 'Statistiques et graphiques', 'Trier, filtrer, rechercher',
        'Projet : module de prêts complet']),
    ('M6', 'Les outils du professionnel', 'Intermédiaire', [
        'Le terminal (ligne de commande)', 'Git : l’historique du code', 'GitHub : sauvegarder et partager', 'Node.js et npm',
        'Qualité : ESLint et Prettier', 'Tests automatiques', 'Débogage avancé', 'Sécurité de base : mots de passe, XSS']),
    ('M7', 'Firebase : l’application en ligne', 'Avancé', [
        'Créer et comprendre un projet Firebase', 'Authentification (comptes, mots de passe)', 'Firestore : collections et documents',
        'Lire et écrire en temps réel', 'Règles de sécurité', 'Hors ligne et synchronisation', 'Storage : fichiers et mises à jour',
        'Hosting : publier l’application', 'Cloud Functions', 'Notifications (FCM) et coûts (plan Blaze)']),
    ('M8', 'Applications téléphone et ordinateur', 'Avancé', [
        'Application web installable (PWA)', 'Android : WebView et APK', 'Signer et publier un APK', 'Windows : Electron',
        'Imprimer : reçus et livrets', 'Notifications système', 'Mises à jour automatiques', 'Projet : l’application d’une nouvelle MUSO']),
    ('M9', 'Niveau avancé', 'Avancé', [
        'Architecture d’une application', 'Performance (grandes MUSO)', 'Sécurité avancée', 'Accessibilité avancée', 'TypeScript : introduction',
        'React : introduction', 'API REST et serveurs', 'Bases de données SQL : introduction', 'Déploiement et sauvegardes',
        'Maintenance et support client']),
    ('M10', 'Projet final', 'Avancé', [
        'Cahier des charges du projet', 'Conception et maquette', 'Développement (1/2)', 'Développement (2/2)', 'Tests, sécurité, mise en ligne',
        'Présentation et soutenance']),
]
EXAMS = {'M0': 'Quiz', 'M1': 'Examen 1', 'M2': 'Examen 2', 'M3': 'Examen 3 · Certificat Débutant', 'M4': 'Examen 4', 'M5': 'Examen 5',
         'M6': 'Examen 6 · Certificat Intermédiaire', 'M7': 'Examen 7', 'M8': 'Examen 8', 'M9': 'Examen 9', 'M10': 'Examen final · Certificat Avancé'}

rows = []
n = 0
for code, name, lvl, lessons in MODULES:
    for t in lessons:
        n += 1
        rows.append((n, code, name, lvl, t.replace(' ✓', ''), t.endswith('✓')))
assert n == 100, n

# ---------- HTML ----------
e = html.escape
LV = {'Débutant': '#2E7D5B', 'Intermédiaire': '#B8862A', 'Avancé': '#13294B'}
cards = []
k = 0
for code, name, lvl, lessons in MODULES:
    items = []
    for t in lessons:
        k += 1
        done = t.endswith('✓')
        items.append(f'<li class="{"ok" if done else ""}"><b>{k:02d}</b>{e(t.replace(" ✓", ""))}{" <i>fait</i>" if done else ""}</li>')
    cards.append(f'''<div class="mod"><div class="mh"><span class="mc">{code}</span><div><div class="mn">{e(name)}</div>
<div class="ml" style="color:{LV[lvl]}">{lvl} · {len(lessons)} leçons</div></div><span class="ex">{e(EXAMS[code])}</span></div><ol>{''.join(items)}</ol></div>''')

page1, page2 = cards[:5], cards[5:]
head = '''<div class="hd"><img src="../adezyon/logo.png" alt=""><div><div class="bn">PROGRAMME DE FORMATION</div><div class="bs">Développeur d’applications web et mobiles · de zéro à avancé</div></div>
<div class="rt"><div class="ttl">100 LEÇONS</div><div class="ref">11 modules · 11 examens · 3 certificats</div></div></div>'''
doc = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Programme</title>
<link rel="stylesheet" href="../adezyon/fonts-local.css"><link rel="stylesheet" href="../adezyon/common.css"><style>
.cols{{columns:2;column-gap:18px;margin-top:18px}}
.mod{{break-inside:avoid;border:1.5px solid var(--pale2);border-radius:12px;padding:10px 12px 6px;margin-bottom:12px}}
.mh{{display:flex;align-items:center;gap:9px;margin-bottom:6px}}
.mc{{background:var(--navy);color:var(--gold2);font:800 11px var(--body);border-radius:7px;padding:4px 7px}}
.mn{{font:800 12.5px var(--disp)}}.ml{{font:700 9.5px var(--body)}}
.ex{{margin-left:auto;font:800 8.5px var(--body);color:var(--goldd);background:#FFF1CC;border-radius:10px;padding:3px 7px;text-align:right;max-width:120px}}
ol{{list-style:none}}
li{{display:flex;gap:7px;font:600 10px/1.35 var(--body);margin-bottom:3.5px;color:var(--navy)}}
li b{{color:var(--sub);font-weight:800;width:18px;flex:none}}
li.ok{{color:#2E7D5B}} li i{{font-style:normal;font:800 8.5px var(--body);background:#DDF2E7;color:#2E7D5B;border-radius:8px;padding:1px 6px;margin-left:4px}}
.intro{{font:600 11.5px/1.55 var(--body);color:var(--sub);margin-top:18px}}
.intro b{{color:var(--navy)}}
.g3{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}}
.bx{{background:var(--pale);border-radius:12px;padding:12px 14px}}
.bx h3{{font:800 13px var(--disp);margin-bottom:6px}}
.bx p,.bx li{{font:600 10.5px/1.5 var(--body);color:var(--sub)}}
.bx ul{{padding-left:14px}}
.lv{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}}
.lvc{{border-radius:12px;padding:12px 14px;color:#fff}}
.lvc .a{{font:800 15px var(--disp)}} .lvc .b{{font:600 10.5px/1.45 var(--body);opacity:.92;margin-top:4px}}
table.sc{{margin-top:10px}} table.sc td{{height:24px;font:600 10.5px var(--body)}} table.sc td:first-child{{width:110px}}
</style></head><body>
<section class="page">{head}
<p class="intro">Une vraie formation, du <b>niveau zéro</b> jusqu’au <b>niveau avancé</b> : savoir créer seul une application comme UNIE-MUSO, avec sa base de données en ligne, ses versions téléphone et ordinateur, et la vendre à des clients. Chaque leçon contient une <b>vidéo de 10 à 15 minutes</b>, les <b>fichiers d’exemple</b>, des <b>exercices</b> en trois niveaux, leur <b>correction</b>, et une fiche <b>« Ça ne marche pas ? »</b> avec les erreurs les plus fréquentes et comment les corriger.</p>
<div class="cols">{''.join(page1)}</div>
<div class="ft"><span>Programme de formation · 100 leçons</span><span>Page 1 / 3</span></div></section>
<section class="page">{head.replace('Développeur d’applications web et mobiles · de zéro à avancé', 'Suite du programme')}
<div class="cols" style="margin-top:22px">{''.join(page2)}</div>
<div class="ft"><span>Programme de formation · 100 leçons</span><span>Page 2 / 3</span></div></section>
<section class="page">{head.replace('Développeur d’applications web et mobiles · de zéro à avancé', 'Examens, notes et certificats')}
<div class="sec"><div class="sh"><span class="n">1</span><h2>Comment se passe chaque examen</h2></div>
<div class="g3">
<div class="bx"><h3>1. Je vous donne l’examen</h3><p>À la fin de chaque module : des questions de cours (QCM, vrai/faux, expliquer un code) et un exercice pratique à coder.</p></div>
<div class="bx"><h3>2. Vous me l’envoyez</h3><p>Vos réponses et vos fichiers, sans regarder la correction. Durée conseillée : 1 à 2 heures. Vous pouvez utiliser MDN, comme un vrai développeur.</p></div>
<div class="bx"><h3>3. Je corrige et je note</h3><p>Une note sur 20, ce qui est juste, ce qui est faux, pourquoi, et comment le corriger. Si besoin, un exercice de rattrapage.</p></div>
</div></div>
<div class="sec"><div class="sh"><span class="n">2</span><h2>Barème</h2></div>
<table class="sc"><tr><th>Note sur 20</th><th>Mention</th><th>Suite</th></tr>
<tr><td>16 à 20</td><td>Très bien</td><td>Module validé, on passe au suivant</td></tr>
<tr><td>12 à 15,5</td><td>Bien</td><td>Module validé, avec 1 ou 2 points à revoir</td></tr>
<tr><td>10 à 11,5</td><td>Passable</td><td>Validé, mais exercices de renforcement conseillés</td></tr>
<tr><td>moins de 10</td><td>À reprendre</td><td>On revoit les leçons difficiles, puis un nouvel examen (rattrapage)</td></tr></table></div>
<div class="sec"><div class="sh"><span class="n">3</span><h2>Trois certificats</h2></div>
<div class="lv">
<div class="lvc" style="background:#2E7D5B"><div class="a">Certificat Débutant</div><div class="b">Modules 0 à 3 · HTML, CSS, JavaScript de base · moyenne d’au moins 12/20</div></div>
<div class="lvc" style="background:#B8862A"><div class="a">Certificat Intermédiaire</div><div class="b">Modules 4 à 6 · applications interactives, logique MUSO, outils pro · au moins 12/20</div></div>
<div class="lvc" style="background:#13294B"><div class="a">Certificat Avancé</div><div class="b">Modules 7 à 10 · Firebase, téléphone, ordinateur, projet final · au moins 12/20</div></div>
</div>
<p class="intro" style="margin-top:10px">Le certificat porte votre nom, vos notes par module et la mention. C’est un <b>certificat de fin de formation</b> qui prouve votre travail et vos projets ; ce n’est pas un diplôme d’État.</p></div>
<div class="sec"><div class="sh"><span class="n">4</span><h2>Projets et règles</h2></div>
<div class="g3">
<div class="bx"><h3>4 projets notés</h3><p>Site vitrine d’une MUSO (M1), carte de membre (M2), module de prêts (M5), application d’une nouvelle MUSO (M8), plus un projet final libre que je vous donnerai comme un client.</p></div>
<div class="bx"><h3>Votre rythme</h3><ul><li>30 à 60 minutes par jour</li><li>Environ 2 à 3 leçons par semaine</li><li>Formation complète : 9 à 12 mois</li></ul></div>
<div class="bx"><h3>Carnet de progression</h3><p>Je ne garde pas la mémoire d’une session à l’autre : au début de chaque séance, envoyez-moi le fichier <b>CARNET-DE-PROGRESSION.xlsx</b> à jour. Je reprends exactement où vous êtes.</p></div>
</div></div>
<div class="ft"><span>Programme de formation · 100 leçons</span><span>Page 3 / 3</span></div></section>
</body></html>'''
open(os.path.join(OUT, 'programme.html'), 'w').write(doc)

# ---------- Excel ----------
NAVY, GOLD = '13294B', 'D4A73A'
H = Font(bold=True, color='FFFFFF'); HF = PatternFill('solid', fgColor=NAVY)
thin = Side(style='thin', color='C8D3E6'); B = Border(left=thin, right=thin, top=thin, bottom=thin)
wb = Workbook()
ws = wb.active; ws.title = 'Leçons'
ws['A1'] = 'CARNET DE PROGRESSION — Formation développeur (100 leçons)'; ws['A1'].font = Font(bold=True, size=15, color=NAVY)
ws['A2'] = 'Mettez à jour ce fichier après chaque leçon, et envoyez-le au début de chaque séance.'; ws['A2'].font = Font(italic=True, color='4A5D80')
hd = ['N°', 'Module', 'Niveau', 'Leçon', 'Statut', 'Date', 'Exercices réussis (0-3)', 'Difficultés / questions']
wd = [6, 30, 14, 46, 14, 13, 20, 44]
for i, h in enumerate(hd):
    c = ws.cell(row=4, column=i + 1, value=h); c.font = H; c.fill = HF; c.border = B; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    ws.column_dimensions[chr(65 + i)].width = wd[i]
for r, (num, code, name, lvl, t, done) in enumerate(rows, start=5):
    vals = [num, f'{code} · {name}', lvl, t, 'Terminée' if done else 'À faire', None, None, None]
    for i, v in enumerate(vals):
        c = ws.cell(row=r, column=i + 1, value=v); c.border = B
        if i >= 4: c.fill = PatternFill('solid', fgColor='FFFDF3')
dv = DataValidation(type='list', formula1='"À faire,En cours,Terminée,À revoir"', allow_blank=True); ws.add_data_validation(dv); dv.add('E5:E104')
dv2 = DataValidation(type='whole', operator='between', formula1='0', formula2='3', allow_blank=True); ws.add_data_validation(dv2); dv2.add('G5:G104')
ws.freeze_panes = 'A5'
ws['J4'] = 'Leçons terminées'; ws['J4'].font = Font(bold=True, color=NAVY)
ws['J5'] = '=COUNTIF(E5:E104,"Terminée")&" / 100"'; ws['J5'].font = Font(bold=True, size=14, color=NAVY)
ws.column_dimensions['J'].width = 20

ex = wb.create_sheet('Examens')
hd2 = ['Module', 'Examen', 'Date', 'Note /20', 'Mention', 'Points à revoir']
wd2 = [36, 34, 13, 11, 16, 50]
for i, h in enumerate(hd2):
    c = ex.cell(row=1, column=i + 1, value=h); c.font = H; c.fill = HF; c.border = B
    ex.column_dimensions[chr(65 + i)].width = wd2[i]
for r, (code, name, lvl, _) in enumerate(MODULES, start=2):
    for i, v in enumerate([f'{code} · {name}', EXAMS[code], None, None, None, None]):
        c = ex.cell(row=r, column=i + 1, value=v); c.border = B
    ex[f'E{r}'] = f'=IF(D{r}="","",IF(D{r}>=16,"Très bien",IF(D{r}>=12,"Bien",IF(D{r}>=10,"Passable","À reprendre"))))'
ex['A14'] = 'Moyenne Débutant (M0-M3)'; ex['D14'] = '=IFERROR(AVERAGE(D2:D5),"")'
ex['A15'] = 'Moyenne Intermédiaire (M4-M6)'; ex['D15'] = '=IFERROR(AVERAGE(D6:D8),"")'
ex['A16'] = 'Moyenne Avancé (M7-M10)'; ex['D16'] = '=IFERROR(AVERAGE(D9:D12),"")'
for r in (14, 15, 16):
    ex[f'A{r}'].font = Font(bold=True, color=NAVY); ex[f'D{r}'].number_format = '0.0'
wb['Leçons'].sheet_properties.tabColor = NAVY; ex.sheet_properties.tabColor = GOLD
wb.save(os.path.join(OUT, 'CARNET-DE-PROGRESSION.xlsx'))
print('ok', n)
