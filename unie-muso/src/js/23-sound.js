/* =========================================================================
   Son des notifications : une petite mélodie faite pour l'application (aucun son d'une autre marque).
   Elle est calculée ici, sans fichier à télécharger ; make-sound.js écrit la même dans l'application Android,
   qui la joue aussi quand l'application est fermée.
   ========================================================================= */
/* Quatre notes de cloche, puis deux en écho : aiguës et nettes pour un petit haut-parleur */
function chimeWave(rate) {
  const N = [[0, 1046.5, 0.8], [0.12, 1568, 0.85], [0.24, 1318.5, 0.85], [0.4, 2093, 1], [0.9, 1568, 0.6], [1.04, 2093, 0.75]]; const P = [[1, 1, 5], [2, 0.42, 7], [3, 0.16, 10], [5.4, 0.07, 22]];
  const o = new Float32Array(Math.round(rate * 1.9)); let top = 0;
  N.forEach(([at, f, g]) => { for (let i = Math.round(at * rate); i < o.length; i++) { const x = i / rate - at; let v = 0; P.forEach(([k, a, d]) => { v += a * Math.exp(-d * x) * Math.sin(2 * Math.PI * f * k * x); }); o[i] += g * v * Math.min(1, x / 0.004); } });
  for (let i = 0; i < o.length; i++) { o[i] = Math.tanh(o[i] * 1.5) * Math.min(1, (o.length - i) / (rate * 0.15)); top = Math.max(top, Math.abs(o[i])); }
  for (let i = 0; i < o.length; i++) o[i] *= 0.95 / top;
  return o;
}
const SOUND_KEY = 'uniemuso-son'; const CHIME = { ctx: null, buf: null, at: 0, seen: new Set() };
function soundOn() { return store.raw(SOUND_KEY) !== 'non'; }
/* Android récent : le téléphone joue le son, au volume des notifications */
function nativeSound() { return !!(window.UnieNative && UnieNative.playSound); }
/* Un navigateur n'autorise le son qu'après un premier toucher */
function chimeUnlock() {
  if (nativeSound()) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { if (!CHIME.ctx) CHIME.ctx = new C(); else if (!isApple()) return; if (CHIME.ctx.state !== 'running') CHIME.ctx.resume().then(() => { if (!isApple() && Date.now() - CHIME.at > 3000) CHIME.ctx.suspend(); }).catch(() => {}); } catch (_e) { /* sans son */ }
}
['click', 'keydown'].forEach((e) => document.addEventListener(e, chimeUnlock, true));
function playChime(force) {
  if (!force && (!soundOn() || Date.now() - CHIME.at < 4000)) return;
  if (nativeSound()) { CHIME.at = Date.now(); try { UnieNative.playSound(); } catch (_e) { /* */ } return; }
  const c = CHIME.ctx; if (!c) return; CHIME.at = Date.now();
  c.resume().then(() => {
    if (!CHIME.buf) { const w = chimeWave(c.sampleRate); CHIME.buf = c.createBuffer(1, w.length, c.sampleRate); CHIME.buf.getChannelData(0).set(w); }
    const s = c.createBufferSource(); s.buffer = CHIME.buf; s.connect(c.destination); s.onended = () => { if (!isApple() && Date.now() - CHIME.at > 1800) c.suspend(); }; s.start();
  }).catch(() => {});
}
/* Une bannière sonne une seule fois, pas à chaque page ouverte */
function chimeFor(list) { const fresh = list.some((a) => !CHIME.seen.has(a.k)); list.forEach((a) => CHIME.seen.add(a.k)); if (fresh) playChime(); }

/* Réglage */
function soundRow() { return SESSION ? '<div class="lis anr"><button data-act="soundSet">' + ic('bell') + L2('Son des notifications', 'Son notifikasyon yo') + '<em>' + (nativeSound() ? '' : soundOn() ? L2('Activé', 'Aktive') : L2('Désactivé', 'Pa aktive')) + '</em>' + ic('ch') + '</button></div>' : ''; }
ACTIONS.soundSet = () => openModal({
  title: L2('Son des notifications', 'Son notifikasyon yo'), noCancel: true, noFocus: true,
  body: '<button type="button" class="btn btn-accent gwo" data-act="soundTry">' + L2('Écouter le son', 'Tande son an') + '</button><p class="nt">' + (nativeSound() ? L2('Si vous n’entendez rien, montez le volume des notifications et enlevez le mode silencieux du téléphone.', 'Si ou pa tande l, monte volim notifikasyon yo epi retire telefòn nan sou silans.') : L2('Si vous n’entendez rien, montez le volume et enlevez le mode silencieux.', 'Si ou pa tande l, monte volim nan epi retire aparèy la sou silans.')) + '</p>' +
    (nativeSound() ? '<button type="button" class="btn gwo" data-act="watchPhone" data-id="notif">' + L2('Réglages du téléphone', 'Reglaj telefòn nan') + '</button>' : '<button type="button" class="btn gwo" data-act="soundFlip">' + (soundOn() ? L2('Désactiver le son', 'Dezaktive son an') : L2('Activer le son', 'Aktive son an')) + '</button>'),
});
ACTIONS.soundTry = () => { chimeUnlock(); playChime(true); };
ACTIONS.soundFlip = () => { store.rawSet(SOUND_KEY, soundOn() ? 'non' : 'wi'); closeModal(); render(); if (soundOn()) playChime(true); };
