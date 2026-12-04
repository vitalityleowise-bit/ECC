'use strict';
/* Asanble VITALITY-INC.html: yon sèl fichye otonòm (CSS + JS + polis + logo). node vitality-inc/build.js */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const src = path.join(root, 'src');
const out = path.join(root, 'dist');
fs.mkdirSync(out, { recursive: true });

const css = fs.readFileSync(path.join(src, 'styles.css'), 'utf8');
const jsFiles = fs.readdirSync(path.join(src, 'js')).filter((f) => f.endsWith('.js')).sort();
// Logo VITALITY SERVICE MUSO: fichye prive (pa nan depo a). San li, fakti yo montre yon "V".
const logoPath = path.join(root, 'private', 'logo-vsm.png');
const logo = fs.existsSync(logoPath) ? 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64') : '';
const js = ['/* VITALITY INC. — aplikasyon otonòm */', 'const EMBEDDED_LOGO = ' + JSON.stringify(logo) + ';']
  .concat(jsFiles.map((f) => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(src, 'js', f), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*$/gm, '')))
  .join('\n');
// Polis Plus Jakarta Sans (lisans OFL), menm jan ak UNIE-MUSO
const fontDir = path.join(root, '..', 'unie-muso', 'assets', 'fonts');
const fonts = [400, 600, 700, 800].map((w) => {
  const f = path.join(fontDir, 'plus-jakarta-sans-latin-' + w + '-normal.woff2');
  return fs.existsSync(f) ? "@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:" + w + ';font-display:swap;src:url(data:font/woff2;base64,' + fs.readFileSync(f).toString('base64') + ") format('woff2');}" : '';
}).join('\n');
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8')
  .split('__FONTS__').join(fonts)
  .split('__CSS__').join(css)
  .split('__JS__').join(js.replace(/<\/script/gi, '<\\/script'));
const file = path.join(out, 'VITALITY-INC.html');
fs.writeFileSync(file, html);
console.log('VITALITY-INC.html: ' + Math.round(html.length / 1024) + ' Ko (' + jsFiles.length + ' modil)');
