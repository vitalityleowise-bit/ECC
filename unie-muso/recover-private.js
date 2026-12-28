'use strict';
/* Reprend les réglages privés (src/private/) depuis une version déjà distribuée : fichier .unimiso, APK ou HTML.
     node recover-private.js fichier
   Rien n'est affiché de leur contenu. Un fichier qui existe déjà n'est jamais remplacé. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');

function readHtml(file) {
  const raw = fs.readFileSync(file);
  if (raw[0] === 0x50 && raw[1] === 0x4b) return execFileSync('unzip', ['-p', file, 'assets/UNIE-MUSO.html'], { maxBuffer: 64 * 1024 * 1024, cwd: os.tmpdir() }).toString('utf8');
  const text = raw.toString('utf8');
  return text.trimStart().startsWith('{') ? zlib.gunzipSync(Buffer.from(JSON.parse(text).data, 'base64')).toString('utf8') : text;
}
function recover(file, out) {
  const html = readHtml(path.resolve(file));
  const version = (html.match(/const APP_VERSION = '([\d.]+)'/) || [])[1];
  if (!version) throw new Error('Ce fichier ne contient pas UNIE-MUSO.');
  const value = (name) => { const m = html.match(new RegExp('^const PRIVATE_' + name + ' = (.*);$', 'm')); return m ? JSON.parse(m[1]) : null; };
  const hash = value('ADMIN_ID');
  const found = { 'firebase.json': value('FIREBASE'), 'settings.json': value('SETTINGS'), 'rules.json': value('RULES'), 'users.json': value('USERS'), 'login.json': hash ? { hash } : null };
  fs.mkdirSync(out, { recursive: true, mode: 0o700 });
  const report = Object.entries(found).map(([name, data]) => {
    const f = path.join(out, name);
    if (!data) return name + ' : absent';
    if (fs.existsSync(f)) return name + ' : déjà là, gardé';
    fs.writeFileSync(f, JSON.stringify(data, null, 2), { mode: 0o600 });
    return name + ' : repris';
  });
  return { version, report };
}
module.exports = { recover };
if (require.main === module) {
  if (!process.argv[2]) { console.error('Usage : node recover-private.js fichier'); process.exit(1); }
  const r = recover(process.argv[2], path.join(__dirname, 'src', 'private'));
  console.log('Version ' + r.version + '\n' + r.report.join('\n'));
}
