'use strict';
/* Imaj piblisite VITALITY SERVICE MUSO pou janvye 2027 (1080 x 1920, estati WhatsApp ak TikTok).
     node make-new-year.js dosye-polis dosye-soti
   dosye-polis: node_modules ki gen @fontsource/outfit, figtree ak caveat. Nimewo WhatsApp la nan private/whatsapp.txt. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const [, , fonts, out] = process.argv;
const phoneFile = path.join(__dirname, '..', 'private', 'whatsapp.txt');
const phone = fs.existsSync(phoneFile) ? fs.readFileSync(phoneFile, 'utf8').trim() : '+509 0000 0000';
const nb = (s) => s.replace(/(\d) (?=\d)/g, '$1\u00a0').replace(/ HTG/g, '\u00a0HTG');
const face = (f, w) => `@font-face{font-family:${f};font-weight:${w};src:url(file://${path.resolve(fonts)}/@fontsource/${f.toLowerCase()}/files/${f.toLowerCase()}-latin-${w}-normal.woff2)}`;
const pt = (a, r, c) => [c + r * Math.cos(a), c + r * Math.sin(a)];
const arc = (a0, a1, r, w, col, c) => { const [x0, y0] = pt(a0, r, c); const [x1, y1] = pt(a1, r, c); return `<path d="M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; };
/* Yon moun nan logo a: tèt deyò, zepòl k ap gade sant wonn nan. d = distans soti nan sant la, k = gwosè */
const person = (a, c, d, k, body, head) => { const [hx, hy] = pt(a, d + 63 * k, c); const [bx, by] = pt(a, d, c); return `<circle cx="${hx}" cy="${hy}" r="${21 * k}" fill="${head}"/><path transform="translate(${bx} ${by}) rotate(${a * 180 / Math.PI + 90}) scale(${k})" d="M-42 0C-52 0-53-9-46-17C-34-31-18-39 0-39C18-39 34-31 46-17C53-9 52 0 42 0Z" fill="${body}"/>`; };
const logo = `<svg viewBox="0 0 420 420" width="84" height="84"><circle cx="210" cy="210" r="210" fill="#fff"/>${['#14315C', '#1F4E8C', '#14315C', '#1F4E8C', '#14315C'].map((b, i) => person(-Math.PI / 2 + i * Math.PI * .4, 210, 61, 1, b, i ? '#14315C' : '#D9A634')).join('')}</svg>`;
const check = '<svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="23" fill="url(#gv)"/><path d="M14 24l6 6 12-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const css = [['Outfit', 700], ['Outfit', 800], ['Figtree', 500], ['Figtree', 600], ['Figtree', 700], ['Figtree', 800], ['Caveat', 700]].map((x) => face(...x)).join('') + `
*{box-sizing:border-box;margin:0;padding:0}body{width:1080px;height:1920px;overflow:hidden;position:relative;color:#fff;font:500 36px/1.35 Figtree;background:#06082B}
.bg{position:absolute;inset:0}.pg{position:absolute;left:84px;right:84px;top:200px}
.tag{display:flex;align-items:center;gap:18px;font:600 28px/1.6 Figtree;color:#C4A9FF}.tag:before{content:"";width:52px;height:6px;border-radius:3px;background:linear-gradient(90deg,#4B72FF,#9A5BFF)}
h1{font:800 106px/1.02 Outfit;letter-spacing:-.015em;margin-top:20px}em{font-style:normal;color:#C4A9FF}.sub{color:#C9CBEF;margin-top:26px;text-wrap:balance}
.ft{position:absolute;left:84px;right:84px;top:1585px;display:flex;align-items:center;justify-content:space-between}.ft .n{display:flex;align-items:center;gap:20px}.ft b{display:block;font:800 32px/1.1 Figtree;letter-spacing:.02em}.ft i{display:block;margin-top:5px;font:600 18px/1.6 Figtree;letter-spacing:.2em;color:#C4A9FF}
.wa{background:#fff;color:#1B1464;border-radius:48px;padding:13px 34px 12px;text-align:right;font:600 20px/1.35 Figtree}.wa strong{display:block;font:800 37px/1.15 Outfit;letter-spacing:-.01em}
.ring{display:block;margin:44px auto 0}.price{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:44px}.price div{border:1.5px solid rgba(180,175,255,.32);background:rgba(70,75,190,.24);border-radius:26px;padding:24px 32px 26px;font:600 27px/1.35 Figtree;color:#C9CBEF}.price b{display:block;font:800 50px/1.2 Outfit;color:#fff}.price small{font:600 27px Figtree;color:#C9CBEF}
.paper{position:relative;background:#fff;color:#1B1464;margin:56px 0 0;padding:44px 48px 40px 76px;transform:rotate(-1.6deg);box-shadow:0 34px 70px rgba(0,0,0,.4);background-image:linear-gradient(90deg,transparent 48px,#C4A9FF 48px,#C4A9FF 52px,transparent 52px),repeating-linear-gradient(#fff 0 106px,#D6DAF6 106px 108px);background-position:0 0,0 14px}
.paper p{display:flex;gap:24px;align-items:center;height:108px;font:700 64px/1 Caveat}.paper svg{flex:none;width:52px;height:52px;margin-top:2px}
.note{margin-top:64px;font:600 42px/1.35 Figtree;text-wrap:balance}.note+.sub{margin-top:18px;font-size:34px}.hand{font:700 62px/1.1 Caveat;color:#C4A9FF;text-align:center;margin-top:36px}`;
const blob = (x, y, r, c, a) => `radial-gradient(circle ${r}px at ${x}px ${y}px,rgba(${c},${a}),rgba(${c},${a * .45}) 45%,rgba(${c},0))`;
const page = (bg, body) => `<!doctype html><meta charset="utf-8"><style>${css}</style><body><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gv" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4B72FF"/><stop offset="1" stop-color="#9A3CFF"/></linearGradient></defs></svg><div class="bg" style="background:${bg}"></div><div class="pg">${body}</div><div class="ft"><div class="n">${logo}<div><b>VITALITY</b><i>SERVICE MUSO</i></div></div><div class="wa">Ekri nou sou WhatsApp<strong>${nb(phone)}</strong></div></div>`;
const B = '47,84,226'; const V = '122,48,222';

const MONTHS = ['Jan', 'Fev', 'Mas', 'Avr', 'Me', 'Jen', 'Jiy', 'Out', 'Sep', 'Okt', 'Nov', 'Des'];
const yearRing = () => { const c = 360; const st = Math.PI / 6; return `<svg class="ring" width="690" height="690" viewBox="0 0 720 720"><defs><linearGradient id="on" gradientUnits="userSpaceOnUse" x1="360" y1="0" x2="560" y2="140"><stop stop-color="#fff"/><stop offset="1" stop-color="#D9C8FF"/></linearGradient></defs>${MONTHS.map((m, i) => { const a = -Math.PI / 2 + i * st; const [x, y] = pt(a + st / 2, 262, c); return arc(a + .085, a + st - .085, 326, 46, i ? 'rgba(255,255,255,.2)' : 'url(#on)', c) + `<text x="${x}" y="${y + 11}" text-anchor="middle" font-family="Figtree" font-weight="700" font-size="31" fill="#fff" opacity="${i ? .66 : 1}">${m}</text>`; }).join('')}<text x="360" y="378" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="164" letter-spacing="-3" fill="#fff">2027</text><text x="360" y="438" text-anchor="middle" font-family="Figtree" font-weight="600" font-size="33" fill="#D5D3FF">12 mwa, tout kont yo klè</text></svg>`; };
const circle = () => { const c = 400; const n = 12; return `<svg class="ring" style="margin-top:36px" width="800" height="800" viewBox="0 0 800 800">${Array.from({ length: n }, (_, i) => person(-Math.PI / 2 + i * 2 * Math.PI / n, c, 268, 1.42, i % 2 ? '#8FA9FF' : '#fff', i ? (i % 2 ? '#8FA9FF' : '#fff') : '#F2BE4B')).join('')}<text x="400" y="358" text-anchor="middle" font-family="Figtree" font-weight="600" font-size="38" fill="#D5D3FF">1ye janvye</text><text x="400" y="486" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="136" letter-spacing="-2" fill="#fff">2027</text></svg>`; };

const IMAGES = {
  'VS-MUSO-07-nouvo-ane': page([blob(180, 480, 760, B, .85), blob(960, 1120, 800, V, .85)].join(), `<div class="tag">Janvye 2027</div><h1>Nouvo ane,<br><em>nouvo jesyon.</em></h1>${yearRing()}<div class="price"><div>Enstalasyon apati<b>${nb('20 000')} <small>HTG</small></b></div><div>Antretyen apati<b>${nb('1 500')} <small>HTG pa mwa</small></b></div></div>`),
  'VS-MUSO-10-rezolisyon-2027': page([blob(940, 380, 760, V, .85), blob(160, 1300, 780, B, .8)].join(), `<div class="tag">Rezolisyon 2027</div><h1>Sa MUSO nou<br><em>pral chanje.</em></h1><div class="paper">${['Pa gen kaye ki pèdi ankò', 'Chak manm wè kont pa l', 'Enterè prè yo kalkile san erè', 'Rapò a pare anvan reyinyon an', 'Reyinyon yo fini pi bonè'].map((x) => `<p>${check}${x}</p>`).join('')}</div><div class="note">Yon sèl aplikasyon ede nou fè tout sa, sou telefòn ak PC.</div><div class="sub">${nb('Kont 2026 yo pa an lòd? Nou refè yo depi kòmansman: 7 500 a 20 000 HTG anplis.')}</div>`),
  'VS-MUSO-11-bon-ane': page([blob(540, 900, 900, V, .8), blob(100, 260, 700, B, .8), blob(1000, 1500, 560, B, .55)].join(), `<div class="tag">Pou tout MUSO, mityèl ak kès solidarite</div><h1>Bòn ane,<br><em>bòn fèt Endepandans!</em></h1>${circle()}<div class="hand">Men anpil, chay pa lou.</div>`),
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [name, html] of Object.entries(IMAGES)) {
    const f = path.join(path.resolve(out), '_' + name + '.html'); fs.writeFileSync(f, html); await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const r = await p.evaluate(() => ({ bottom: Math.round(document.querySelector('.pg').getBoundingClientRect().bottom), wide: [...document.querySelectorAll('h1,.paper p,.price div')].filter((e) => e.scrollWidth > e.clientWidth + 1).length, fonts: [...document.fonts].filter((x) => x.status === 'error').length }));
    console.log(name, JSON.stringify(r)); await p.screenshot({ path: path.join(out, name + '.png') }); fs.unlinkSync(f);
  }
  await b.close();
})();
