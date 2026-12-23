/* =========================================================================
   Lien Internet (iPhone, iPad, ordinateur) : la même application, ouverte dans Safari ou Chrome.
   Elle s'ouvre sans Internet (sw.js) et reçoit les mises à jour signées comme les téléphones Android.
   ========================================================================= */
const WEB_KEY = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAExVTHvHHnJo6kS+KAoBcBDAHR8KS3r//gXhT3r1gST6d8ZCc275b/tb+Jvlc6W37F7TFGw/0Mc8qTvlYkTHDxQA=='; const WEB_CACHE = 'unie-muso-1';
function isApple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function isWeb() { return !window.UnieNative && window.isSecureContext && /^https?:$/.test(window.location.protocol) && 'serviceWorker' in navigator && 'caches' in window; }
function webUpdates() { return isWeb() && !!navigator.serviceWorker.controller && 'DecompressionStream' in window; }
async function webMeta(change) {
  const c = await caches.open(WEB_CACHE); const r = await c.match('maj-info'); const m = Object.assign({ v: '', shell: APP_VERSION, essais: 0, refus: '' }, r ? await r.json() : {});
  if (change) { Object.assign(m, change); await c.put('maj-info', new Response(JSON.stringify(m))); } return m;
}
async function webState() { try { const m = await webMeta(); return { coque: 99, prete: m.v, refus: m.refus }; } catch (_e) { return { coque: 0, prete: '', refus: '' }; } }
const webBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
/* Signature DER → r et s de 32 octets, comme le demande le navigateur */
function webSig(der) { const out = new Uint8Array(64); let p = der[1] & 128 ? 3 : 2; for (let k = 0; k < 2; k++) { const n = der[p + 1]; let x = der.slice(p + 2, p + 2 + n); if (x.length > 32) x = x.slice(x.length - 32); out.set(x, 32 * k + 32 - x.length); p += 2 + n; } return out; }
async function webInstall(f, gz) {
  try {
    const html = new Uint8Array(await new Response(new Blob([webBytes(gz)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', html))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const key = await crypto.subtle.importKey('spki', webBytes(WEB_KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, webSig(webBytes(f.sig)), new TextEncoder().encode('UNIE-MUSO-MAJ|' + f.v + '|' + f.coque + '|' + hash))) return 'ERR:signature';
    const c = await caches.open(WEB_CACHE); await c.put('maj-page', new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } })); await webMeta({ v: f.v, essais: 0 }); return 'ok';
  } catch (e) { return 'ERR:' + (e && e.message); }
}
function webStart() {
  if (!isWeb() || window.UNIE_NO_ONLINE) return;
  if (!document.querySelector('link[rel=manifest]')) document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest">');
  navigator.serviceWorker.register('sw.js').catch(() => {}); if (navigator.serviceWorker.controller) webMeta({ essais: 0 }).catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
/* iPhone, dans Safari : comment la garder comme une application */
function webInstallHint() {
  const f = document.getElementById('lg-form'); if (!f || !isWeb() || !isApple() || navigator.standalone) return;
  f.insertAdjacentHTML('beforeend', '<div class="asm wi iph">' + ic('phone') + '<span><b>' + L2('Mettez-la sur votre écran', 'Mete l sou ekran ou') + '</b><br>' + L2('1. Dans Safari, touchez Partager (le carré avec une flèche).<br>2. Choisissez « Sur l’écran d’accueil ».<br>3. Ouvrez UNIE-MUSO depuis votre écran, puis connectez-vous.', '1. Nan Safari, peze Pataje (kare ak flèch la).<br>2. Chwazi « Sou ekran dakèy la » (Sur l’écran d’accueil).<br>3. Louvri UNIE-MUSO sou ekran ou, epi konekte.') + '</span></div>');
}
