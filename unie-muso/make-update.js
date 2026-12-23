'use strict';
/* Prépare le fichier de mise à jour signé à partir de dist/UNIE-MUSO.html (après node build.js).
   La clé privée src/private/maj-prive.pem n'est jamais dans Git. Usage :
     node make-update.js "texte français" "tèks kreyòl"
   COQUE : numéro minimal de la partie native (Updater.SHELL, electron/updater.js) dont cette page a besoin. */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const COQUE = 1;
const root = __dirname;
const input = process.env.UPDATE_HTML || path.join(root, 'dist', 'UNIE-MUSO.html');
const html = fs.readFileSync(input);
const version = (html.toString('utf8').match(/const APP_VERSION = '([\d.]+)'/) || [])[1];
if (!version) throw new Error('Version introuvable dans ' + input);
const key = fs.readFileSync(path.join(root, 'src', 'private', 'maj-prive.pem'));
const hash = crypto.createHash('sha256').update(html).digest('hex');
const sig = crypto.sign('sha256', Buffer.from('UNIE-MUSO-MAJ|' + version + '|' + COQUE + '|' + hash), key).toString('base64');
const out = path.join(process.env.UPDATE_OUT || path.join(root, 'release'), 'MIZAJOU-UNIE-MUSO-' + version + '.unimiso');
fs.writeFileSync(out, JSON.stringify({ app: 'UNIE-MUSO', kind: 'mizajou', version, coque: COQUE, sig, note: { fr: process.argv[2] || '', kr: process.argv[3] || '' }, data: zlib.gzipSync(html, { level: 9 }).toString('base64') }));
console.log(out + ' : ' + Math.round(fs.statSync(out).size / 1024) + ' Ko');
