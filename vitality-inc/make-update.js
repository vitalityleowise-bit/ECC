'use strict';
/* Prepare fichye mizajou ki siyen an apati dist/VITALITY-INC.html (apre node build.js).
   Kle prive a (private/maj-prive.pem) pa janm nan Git. node make-update.js "sa ki chanje"
   COQUE: vèsyon minimòm pati natif la (Updater.java, electron/updater.js) paj sa a bezwen. */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const COQUE = 1;
const root = __dirname;
const html = fs.readFileSync(process.env.UPDATE_HTML || path.join(root, 'dist', 'VITALITY-INC.html'));
const version = (html.toString('utf8').match(/const APP_VERSION = '([\d.]+)'/) || [])[1];
if (!version) throw new Error('Vèsyon an pa jwenn');
const key = crypto.createPrivateKey(fs.readFileSync(path.join(root, 'private', 'maj-prive.pem')));
const pub = crypto.createPublicKey(key).export({ format: 'der', type: 'spki' }).toString('base64');
if (pub !== fs.readFileSync(path.join(root, 'maj-piblik.txt'), 'utf8').trim()) throw new Error('Kle prive a pa mache ak maj-piblik.txt');
const hash = crypto.createHash('sha256').update(html).digest('hex');
const sig = crypto.sign('sha256', Buffer.from('VITALITY-INC-MAJ|' + version + '|' + COQUE + '|' + hash), key).toString('base64');
const out = path.join(process.env.UPDATE_OUT || path.join(root, 'release'), 'MIZAJOU-VITALITY-INC-' + version + '.vitality');
fs.writeFileSync(out, JSON.stringify({ app: 'VITALITY-INC', kind: 'mizajou', v: version, coque: COQUE, sig, note: process.argv[2] || '', data: zlib.gzipSync(html, { level: 9 }).toString('base64') }));
console.log(out + ': ' + Math.round(fs.statSync(out).size / 1024) + ' Ko');
