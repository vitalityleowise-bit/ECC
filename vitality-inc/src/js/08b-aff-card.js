/* Kat afilye: yon imaj ak non moun nan ak kòd li, pou WhatsApp oswa enprime. Li di non sèvis la sèlman. */
'use strict';

const CARD_FONT = "'Plus Jakarta Sans',sans-serif";
function cardPhone(p) {
  const d = waNumber(p);
  return d.length === 11 && d.startsWith('509') ? '+509 ' + d.slice(3, 7) + ' ' + d.slice(7) : String(p || '');
}
function loadImg(src) {
  return new Promise((ok) => {
    if (!src) { ok(null); return; }
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src;
  });
}
/* Ekri yon liy; si li twò long, li vin pi piti pou l antre nan « max » */
function cardText(g, t, x, y, size, weight, color, max, right) {
  let s = size;
  g.font = weight + ' ' + s + 'px ' + CARD_FONT;
  while (max && s > 26 && g.measureText(t).width > max) { s -= 2; g.font = weight + ' ' + s + 'px ' + CARD_FONT; }
  g.fillStyle = color; g.textAlign = right ? 'right' : 'left'; g.fillText(t, x, y);
}
function cardBox(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath(); g.fill();
}
async function affCardCanvas(a) {
  try { await Promise.all([600, 800].map((w) => document.fonts.load(w + ' 40px ' + CARD_FONT, 'Kòd'))); } catch (_e) { /* polis sistèm nan */ }
  const W = 1600; const H = 960; const R = W - 90;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#0E2A50'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#C9A227'; g.fillRect(0, H - 22, W, 22);
  const logo = await loadImg(EMBEDDED_LOGO); let x = 90;
  if (logo) {
    const w = 100; const h = w * logo.height / logo.width;
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(166, 166, 76, 0, Math.PI * 2); g.fill();
    g.drawImage(logo, 166 - w / 2, 164 - h / 2, w, h); x = 276;
  }
  cardText(g, vsmName(), x, 160, 50, 800, '#FFFFFF', R - x);
  cardText(g, 'Aplikasyon pou jere MUSO ou, sou telefòn ak PC', x, 212, 32, 600, '#C3CFE4', R - x);
  cardText(g, 'Afilye', 90, 386, 34, 600, '#C3CFE4');
  cardText(g, a.name, 90, 466, 76, 800, '#FFFFFF', W - 180);
  g.font = '800 104px ' + CARD_FONT; const cw = Math.max(400, g.measureText(a.code).width + 96);
  g.fillStyle = '#C9A227'; cardBox(g, 90, 640, cw, 210, 34);
  cardText(g, 'Kòd afilye', 138, 700, 32, 800, '#0E2A50');
  cardText(g, a.code, 138, 806, 104, 800, '#0E2A50');
  const tel = cardPhone(vset(DB).contact.phone);
  cardText(g, 'Bay kòd sa a lè w ap ekri nou', R, tel ? 768 : 830, 34, 600, '#C3CFE4', 0, true);
  if (tel) cardText(g, tel, R, 830, 54, 800, '#FFFFFF', 0, true);
  return c;
}
async function showAffCard(a) {
  const url = (await affCardCanvas(a)).toDataURL('image/png'); if (!DB) return;
  modal({
    title: 'Kat afilye ' + a.code, ok: NB() ? 'Voye kat la' : 'Telechaje kat la',
    body: '<img class="aff-kat" src="' + url + '" alt="Kat afilye ' + esc(a.name) + ', kòd ' + esc(a.code) + '"><p class="muted" style="margin:12px 0 0">Voye kat la bay ' + esc(a.name) + ' sou WhatsApp, oswa enprime l. MUSO li voye yo dwe bay kòd <b>' + esc(a.code) + '</b> depi premye kontak la.</p>',
    onOk: () => {
      if (!giveFile('Kat-afilye-' + a.code + '.png', b64Bytes(url.split(',')[1]), 'image/png')) throw new Error('Kat la pa rive soti. Eseye ankò.');
      return false;
    },
  });
}
