'use strict';
/* Asanble VITALITY-INC.html: yon sèl fichye otonòm (CSS + JS + polis + logo). node vitality-inc/build.js
   --test: ajoute « window.T » pou tès yo epi ekri dist/VITALITY-INC-test.html (pa janm distribye l). */
const fs = require('fs');
const path = require('path');
const { svg } = require('./assets/marks.js');

const root = __dirname;
const src = path.join(root, 'src');
const out = path.join(root, 'dist');
const test = process.argv.includes('--test');
fs.mkdirSync(out, { recursive: true });

const css = fs.readFileSync(path.join(src, 'styles.css'), 'utf8');
const jsFiles = fs.readdirSync(path.join(src, 'js')).filter((f) => f.endsWith('.js')).sort();
// Tout modil yo pataje menm espas la: de non ki menm, dezyèm lan ranplase premye a san di anyen
const seen = {};
jsFiles.forEach((f) => fs.readFileSync(path.join(src, 'js', f), 'utf8').split('\n').forEach((line) => {
  const m = /^(?:async )?function\*? ([\w$]+)|^(?:const|let) ([\w$]+) =/.exec(line); if (!m) return; const name = m[1] || m[2];
  if (seen[name]) { console.error('Konstriksyon kanpe: « ' + name + ' » nan ' + seen[name] + ' ak ' + f); process.exit(1); }
  seen[name] = f;
}));
const png = (f) => (fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : '');
// Fichye prive (pa nan depo a): logo VITALITY SERVICE MUSO ak telefòn ki sou fakti yo
const defaults = path.join(root, 'private', 'defaults.json');
const priv = fs.existsSync(defaults) ? JSON.parse(fs.readFileSync(defaults, 'utf8')) : null;
// Tès yo pa janm dwe rive sou vrè pwojè a
if (test && priv && priv.firebase) priv.firebase = { apiKey: 'AIzaSyFakeFakeFakeFake1234', projectId: 'demo-vit' };
const js = ['/* VITALITY INC. — aplikasyon otonòm */',
  'const EMBEDDED_LOGO = ' + JSON.stringify(png(path.join(root, 'private', 'logo-vsm.png'))) + ';',
  'const EMBEDDED_INC = ' + JSON.stringify(png(path.join(root, 'assets', 'logo-inc.png'))) + ';',
  'const MARK_LIGHT = ' + JSON.stringify(svg('light')) + ';', 'const MARK_DARK = ' + JSON.stringify(svg('dark')) + ';',
  'const PRIVATE_DEFAULTS = ' + JSON.stringify(priv) + ';']
  .concat(jsFiles.map((f) => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(src, 'js', f), 'utf8')))
  .concat(test ? ['window.T = (code) => eval(code);'] : []).join('\n');
// Polis Plus Jakarta Sans (lisans OFL) ak jsPDF (MIT), menm fichye ak UNIE-MUSO
const shared = path.join(root, '..', 'unie-muso');
const fonts = [400, 600, 700, 800].map((w) => {
  const f = path.join(shared, 'assets', 'fonts', 'plus-jakarta-sans-latin-' + w + '-normal.woff2');
  return fs.existsSync(f) ? "@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:" + w + ';font-display:swap;src:url(data:font/woff2;base64,' + fs.readFileSync(f).toString('base64') + ") format('woff2');}" : '';
}).join('\n');
const vendor = ['jspdf.umd.min.js', 'jspdf.plugin.autotable.min.js'].map((f) => '<script>' + fs.readFileSync(path.join(shared, 'vendor', 'jspdf', f), 'utf8').replace(/<\/script/gi, '<\\/script').replace(/\/\/# sourceMappingURL=.*$/gm, '') + '</script>').join('\n');
const version = /APP_VERSION = '([\d.]+)'/.exec(js)[1];
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8')
  .split('__LOADER__').join(fs.readFileSync(path.join(src, 'loader.js'), 'utf8').replace('__VERSION__', version).replace('__MAJ_KEY__', fs.readFileSync(path.join(root, 'maj-piblik.txt'), 'utf8').trim()))
  .split('__VENDOR__').join(vendor)
  .split('__FONTS__').join(fonts)
  .split('__CSS__').join(css)
  .split('__JS__').join(js.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/<\/script/gi, '<\\/script'));
const page = test ? html.replace('connect-src ', 'connect-src http://127.0.0.1:* ') : html;
const name = test ? 'VITALITY-INC-test.html' : 'VITALITY-INC.html';
fs.writeFileSync(path.join(out, name), page);
console.log(name + ': ' + Math.round(html.length / 1024) + ' Ko (' + jsFiles.length + ' modil)');
