'use strict';
/* Assemble UNIE-MUSO.html : un seul fichier autonome (CSS + JS + logo embarqués). */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const src = path.join(root, 'src');
const out = path.join(root, 'dist');
fs.mkdirSync(out, { recursive: true });

const css = fs.readFileSync(path.join(src, 'styles.css'), 'utf8');
const jsFiles = fs.readdirSync(path.join(src, 'js')).filter((f) => f.endsWith('.js')).sort();
/* Tous les fichiers partagent le même espace : deux fonctions de même nom, et la seconde remplace la première sans rien dire. */
const seen = {};
jsFiles.forEach((f) => fs.readFileSync(path.join(src, 'js', f), 'utf8').split('\n').forEach((line) => {
  const m = /^(?:async )?function\*? ([\w$]+)|^(ACTIONS\.\w+) =(?!=)/.exec(line); if (!m) return; const name = m[1] || m[2];
  if (seen[name]) { console.error('Construction arrêtée : « ' + name + ' » existe dans ' + seen[name] + ' et dans ' + f + '.'); process.exit(1); }
  seen[name] = f;
}));
const logoPath = path.join(root, 'assets', 'logo.jpg');
const logo = fs.existsSync(logoPath) ? 'data:image/jpeg;base64,' + fs.readFileSync(logoPath).toString('base64') : '';

// Données réelles des membres : fichier privé, jamais versionné (voir .gitignore)
// Version pour le lien Internet (iPhone) : voir « web » plus bas
const web = process.argv.includes('--web');
function adminId() {
  const f = path.join(src, 'private', 'login.json'); if (!fs.existsSync(f)) return '';
  const login = JSON.parse(fs.readFileSync(f, 'utf8')); if (login.hash) return login.hash; // repris par recover-private.js
  const id = String(login.admin || '').toLowerCase().replace(/\s/g, '');
  return id ? require('crypto').createHash('sha256').update('MUSO|id|' + id, 'utf8').digest('hex') : '';
}
const seedPath = path.join(src, 'private', 'seed.json');
function readPrivate(name) { if (web && name !== 'firebase.json') return null; const f = path.join(src, 'private', name); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; }
// Sécurité : par défaut, AUCUNE donnée de membre dans les fichiers distribués (APK, .exe, HTML) ;
// les données viennent du serveur après connexion. Copie privée avec données : UNIE_WITH_DATA=1 node build.js
const withData = process.env.UNIE_WITH_DATA === '1';
// Version pour le lien Internet (iPhone) : n'importe qui peut ouvrir la page, donc aucun réglage de la mutuelle
// (numéro de compte, noms, compte de gestion) dans le fichier ; tout vient du serveur après connexion.
const privateSeed = withData && fs.existsSync(seedPath) ? JSON.parse(fs.readFileSync(seedPath, 'utf8')) : null;
if (!privateSeed) console.log('Build sans données de membres (distribuable).');
// Jamais de mot de passe de membre dans le fichier installé : seul le trésorier les donne (et en ligne)
if (privateSeed) { const d = privateSeed.data || privateSeed; (d.members || []).forEach((m) => { m.portal_password = ''; delete m.uid; }); }

const js = ['/* UNIE-MUSO — application autonome hors ligne */', 'const EMBEDDED_LOGO = ' + JSON.stringify(logo) + ';',
  'const PRIVATE_SEED = ' + JSON.stringify(privateSeed) + ';',
  // Règles et paramètres de la mutuelle repris de la dernière sauvegarde du trésorier (fichiers privés)
  'const PRIVATE_RULES = ' + JSON.stringify(readPrivate('rules.json')) + ';',
  'const PRIVATE_SETTINGS = ' + JSON.stringify(readPrivate('settings.json')) + ';',
  'const PRIVATE_USERS = ' + (web ? "{ admin: { pwd: crypto.randomUUID(), role: 'admin', fullname: 'Trésorier', position: 'Trésorier' } }" : JSON.stringify(readPrivate('users.json'))) + ';',
  // Configuration du projet Firebase (fichier privé) : active la version en ligne
  // Identifiant du trésorier : seulement son empreinte SHA-256, jamais le texte
  'const PRIVATE_ADMIN_ID = ' + JSON.stringify(adminId()) + ';',
  'const PRIVATE_FIREBASE = ' + JSON.stringify(readPrivate('firebase.json')) + ';']
  .concat(jsFiles.map((f) => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(src, 'js', f), 'utf8')))
  .join('\n');
// Le JS est enveloppé pour isoler la portée tout en gardant les fonctions globales utilisées par les attributs onclick
// Police Plus Jakarta Sans (licence OFL) embarquée en base64
const fontDir = path.join(root, 'assets', 'fonts');
const fonts = [400, 600, 700, 800].map((w) => {
  const f = path.join(fontDir, 'plus-jakarta-sans-latin-' + w + '-normal.woff2');
  return fs.existsSync(f) ? "@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:" + w + ";font-display:swap;src:url(data:font/woff2;base64," + fs.readFileSync(f).toString('base64') + ") format('woff2');}" : '';
}).join('\n');
// jsPDF (MIT) : les PDF se font sur l'appareil, avec ou sans version en ligne
const script = (f) => '<script>' + fs.readFileSync(f, 'utf8').replace(/<\/script/gi, '<\\/script').replace(/\/\/# sourceMappingURL=.*$/gm, '') + '</script>';
const pdf = ['jspdf.umd.min.js', 'jspdf.plugin.autotable.min.js'].map((f) => script(path.join(root, 'vendor', 'jspdf', f))).join('\n');
// Kit Firebase (Apache-2.0) embarqué : l'application démarre même sans Internet
const vendorDir = path.join(root, 'vendor', 'firebase');
const vendor = readPrivate('firebase.json') ? ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js']
  .map((f) => script(path.join(vendorDir, f))).join('\n') : '';
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8')
  .split('__VENDOR__').join(vendor + '\n' + pdf)
  .split('__HEAD__').join(web ? '\n<link rel="manifest" href="manifest.webmanifest">' : '')
  .split('__FONTS__').join(fonts)
  .split('__CSS__').join(css)
  .split('__LOGO__').join(logo)
  .split('__JS__').join(js.replace(/<\/script/gi, '<\\/script'));

if (web) {
  // Dossier prêt pour Firebase Hosting (release/, hors de Git)
  const dir = path.join(root, 'release', 'web'); const pub = path.join(dir, 'public');
  fs.mkdirSync(pub, { recursive: true });
  fs.writeFileSync(path.join(pub, 'index.html'), html);
  ['sw.js', 'manifest.webmanifest'].forEach((f) => fs.copyFileSync(path.join(src, 'web', f), path.join(pub, f)));
  ['logo-192.png', 'logo-512.png'].forEach((f) => fs.copyFileSync(path.join(root, 'assets', f), path.join(pub, f)));
  fs.copyFileSync(path.join(src, 'web', 'firebase.json'), path.join(dir, 'firebase.json'));
  fs.writeFileSync(path.join(dir, '.firebaserc'), JSON.stringify({ projects: { default: readPrivate('firebase.json').projectId } }));
  fs.writeFileSync(path.join(dir, 'METE-LYEN-AN.bat'), fs.readFileSync(path.join(root, 'windows', 'METE-LYEN-AN.bat'), 'utf8').replace(/\r?\n/g, '\r\n'));
  console.log('Lien Internet : release/web (' + Math.round(html.length / 1024) + ' Ko)');
  process.exit(0);
}
const file = path.join(out, 'UNIE-MUSO.html');
fs.writeFileSync(file, html);
console.log('UNIE-MUSO.html : ' + Math.round(html.length / 1024) + ' Ko (' + jsFiles.length + ' modules)');
