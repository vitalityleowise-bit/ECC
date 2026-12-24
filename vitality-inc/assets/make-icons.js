'use strict';
/* Fè tout imaj logo a (PNG, ikòn Android, .ico Windows) ak Chromium: node assets/make-icons.js */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { svg } = require('./marks.js');

const root = path.join(__dirname, '..');
const NAVY = '#081A33';
const font = [600, 800].map((w) => '@font-face{font-family:P;font-weight:' + w + ';src:url(data:font/woff2;base64,' + fs.readFileSync(path.join(root, '..', 'unie-muso', 'assets', 'fonts', 'plus-jakarta-sans-latin-' + w + '-normal.woff2')).toString('base64') + ')}').join('');
const save = (f, b) => { const x = path.join(root, f); fs.mkdirSync(path.dirname(x), { recursive: true }); fs.writeFileSync(x, b); };

(async () => {
  const browser = await chromium.launch();
  const shot = async (w, h, body) => { const pg = await browser.newPage({ viewport: { width: w, height: h } }); await pg.setContent('<style>' + font + '*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;font-family:P}svg{display:block;width:100%;height:100%}</style>' + body); await pg.waitForTimeout(150); const b = await pg.screenshot({ omitBackground: true }); await pg.close(); return b; };
  const icon = (s, mode, pct, bg, r) => shot(s, s, '<div style="width:100%;height:100%;display:grid;place-items:center;' + (bg ? 'background:' + bg + ';' : '') + (r ? 'border-radius:' + r + '%' : '') + '"><div style="width:' + pct + '%;height:' + pct + '%">' + svg(mode) + '</div></div>');
  save('assets/logo-inc.png', await icon(400, 'light', 100));
  const word = (dark) => '<div style="display:flex;align-items:center;justify-content:center;gap:70px;height:100%;' + (dark ? 'background:' + NAVY : 'background:#fff') + '"><div style="width:400px;height:400px">' + svg(dark ? 'dark' : 'light') + '</div><div><b style="display:block;font-size:200px;line-height:1;font-weight:800;color:' + (dark ? '#fff' : '#0E2A50') + '">VITALITY</b><i style="display:block;font-style:normal;font-weight:600;font-size:96px;letter-spacing:40px;margin-top:34px;color:' + (dark ? '#E3C15A' : '#8F7016') + '">INC.</i></div></div>';
  save('release/logo/VITALITY-INC-logo-blan.png', await shot(1700, 640, word(false)));
  save('release/logo/VITALITY-INC-logo-nwa.png', await shot(1700, 640, word(true)));
  save('release/logo/VITALITY-INC-mak-transparan.png', await icon(1024, 'light', 92));
  save('release/logo/VITALITY-INC-foto-pwofil.png', await icon(1024, 'dark', 54, NAVY));
  const res = 'android/app/src/main/res/';
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    save(res + 'mipmap-' + d + '/ic_launcher.png', await icon(48 * k, 'dark', 62, NAVY, 22));
    save(res + 'mipmap-' + d + '/ic_launcher_fg.png', await icon(108 * k, 'dark', 40));
    save(res + 'mipmap-' + d + '/ic_launcher_mono.png', await icon(108 * k, 'flat', 40));
  }
  save(res + 'drawable/ic_notif.png', await icon(96, 'flat', 88));
  const sizes = [16, 24, 32, 48, 64, 128, 256]; const imgs = []; for (const s of sizes) imgs.push(await icon(s, 'dark', s < 40 ? 78 : 64, NAVY, 20));
  const head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4); let off = head.length;
  imgs.forEach((b, i) => { const o = 6 + 16 * i; head[o] = sizes[i] % 256; head[o + 1] = sizes[i] % 256; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(off, o + 12); off += b.length; });
  save('electron/icon.ico', Buffer.concat([head].concat(imgs)));
  await browser.close(); console.log('Logo ak ikòn fèt');
})();
