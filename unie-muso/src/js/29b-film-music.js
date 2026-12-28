/* =========================================================================
   La musique du film de bienvenue : une mélodie composée pour UNIE-MUSO, jouée par l'appareil lui-même
   (aucun fichier, aucun droit à payer). Une croche dure 0,4 s, pour que l'accord s'ouvre à 4 s,
   quand les bras se lèvent. Le soir et la nuit, elle est plus grave et plus douce.
   ========================================================================= */
const MUSIC_KEY = 'uniemuso-mizik'; const FILM_SND = { ctx: null, now: null };
/* Accords : début, fin, force, notes (Hz) */
const FILM_PADS = [
  [0, 1.7, .5, [123.47, 185, 293.66, 440]], [1.6, 3.3, .6, [98, 146.83, 246.94, 440]], [3.2, 4.05, .7, [110, 164.81, 277.18, 329.63]],
  [4, 5.7, 1, [73.42, 146.83, 220, 369.99, 440]], [5.6, 6.5, .8, [98, 146.83, 246.94, 440]], [6.4, 10, .8, [73.42, 146.83, 220, 369.99, 659.26]],
];
/* Mélodie : instant, note, force */
const FILM_NOTES = [
  [.8, 369.99, .5], [1.2, 440, .55], [1.6, 493.88, .6], [2, 587.33, .65], [2.4, 493.88, .55], [2.8, 440, .55], [3.2, 554.37, .7], [3.6, 659.26, .8],
  [4, 739.99, 1], [4, 293.66, .7], [4.4, 880, .75], [4.8, 739.99, .7], [5.2, 659.26, .6], [5.6, 587.33, .65], [6, 493.88, .55], [6.4, 587.33, .7], [6.4, 369.99, .45], [6.8, 880, .5], [7.2, 1174.66, .4],
];
/* Choix de la personne ; sinon, comme le son des notifications */
function musicOn() { const v = store.raw(MUSIC_KEY); return v ? v === 'wi' : soundOn(); }
/* Prépare tous les sons à partir de l'instant « from » du film ; rend le bouton de volume */
function filmMusic(c, key, from) {
  const low = key === 'nuit' ? Math.pow(2, -4 / 12) : key === 'soir' ? Math.pow(2, -2 / 12) : 1; const t0 = c.currentTime + .06 - from; const out = c.createGain(); out.gain.value = key === 'nuit' ? .62 : .8; const lim = c.createDynamicsCompressor(); out.connect(lim); lim.connect(c.destination);
  const n = Math.round(c.sampleRate * 1.7); const room = c.createBuffer(1, n, c.sampleRate); const rd = room.getChannelData(0); for (let i = 0; i < n; i++) rd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); const echo = c.createConvolver(); echo.buffer = room; const send = c.createGain(); send.gain.value = .2; send.connect(echo); echo.connect(out);
  const ring = (f, type, at, dur, peak, attack, to, det) => { if (at < from - .02) return; const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.value = f * low; o.detune.value = det || 0; const a = t0 + at; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(peak, a + attack); g.gain.exponentialRampToValueAtTime(.0001, a + dur); o.connect(g); to.forEach((x) => g.connect(x)); o.start(a); o.stop(a + dur + .05); };
  // Nappe : douce, elle s'éclaire quand le soleil monte
  const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.setValueAtTime(520, c.currentTime); soft.frequency.linearRampToValueAtTime(1500, t0 + Math.max(4.4, from + .1)); soft.frequency.linearRampToValueAtTime(700, t0 + 10); soft.connect(out); soft.connect(send);
  FILM_PADS.forEach(([a, b, v, L]) => { if (b < from + .3) return; const s = Math.max(a, from); L.forEach((f) => [-5, 5].forEach((d) => { const o = c.createOscillator(); const g = c.createGain(); o.type = 'triangle'; o.frequency.value = f * low; o.detune.value = d; const at = t0 + s; const p = .032 * v; const up = Math.min(.55, (b - s) / 2); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(p, at + up); g.gain.setValueAtTime(p, t0 + Math.max(s + up, b - (b > 9 ? 2.6 : .2))); g.gain.linearRampToValueAtTime(0, t0 + b + .5); o.connect(g); g.connect(soft); o.start(at); o.stop(t0 + b + .55); })); });
  // Notes : lame de bois, avec une cloche sur l'accord d'ouverture
  FILM_NOTES.forEach(([at, f, v]) => { ring(f, 'sine', at, 1.5, .15 * v, .006, [out, send]); ring(f * 4, 'sine', at, .16, .035 * v, .003, [out]); if (at >= 4) ring(f * 2, 'sine', at, 1.1, .03 * v, .01, [out, send]); });
  // La mer : un souffle qui va et vient
  const sn = c.sampleRate * 2; const sb = c.createBuffer(1, sn, c.sampleRate); const sd = sb.getChannelData(0); let y = 0; for (let i = 0; i < sn; i++) { y += (Math.random() * 2 - 1 - y) * .08; sd[i] = y; }
  const sea = c.createBufferSource(); sea.buffer = sb; sea.loop = true; const sg = c.createGain(); [[0, 0], [1.1, .2], [2.8, .05], [4.4, .22], [6.4, .05], [7.8, .14], [10.4, 0]].forEach(([a, v], i) => { const at = Math.max(c.currentTime, t0 + a); if (i) sg.gain.linearRampToValueAtTime(v, at); else sg.gain.setValueAtTime(v, at); }); sea.connect(sg); sg.connect(out); sea.start(); sea.stop(t0 + 10.5);
  return out;
}
/* iPhone : le son doit être permis pendant le toucher, sur la page de connexion */
function musicUnlock() { if (!isApple() || !musicOn() || !document.getElementById('lg-form')) return; const c = musicCtx(); if (c && c.state !== 'running') c.resume().catch(() => {}); }
['click', 'keydown'].forEach((e) => document.addEventListener(e, musicUnlock, true));
function musicCtx() { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { if (!FILM_SND.ctx) FILM_SND.ctx = new C(); } catch (_e) { return null; } return FILM_SND.ctx; }
/* « where » donne l'instant du film au moment où le son démarre vraiment */
function musicStart(key, where) {
  if (!musicOn()) return; const c = musicCtx(); if (!c) return; const my = FILM_SND.now = { out: null, at: Date.now() };
  c.resume().then(() => { if (FILM_SND.now !== my || Date.now() - my.at > 1500) return; my.out = filmMusic(c, key, where()); my.end = setTimeout(() => { if (FILM_SND.now === my) musicStop(0); }, 11500); }).catch(() => { /* sans son */ });
}
function musicStop(sec) {
  const m = FILM_SND.now; const c = FILM_SND.ctx; FILM_SND.now = null; if (!c) return; if (m) clearTimeout(m.end);
  if (m && m.out) { const g = m.out.gain; g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(0, c.currentTime + sec); }
  setTimeout(() => { if (!FILM_SND.now && FILM_SND.ctx === c) { FILM_SND.ctx = null; c.close().catch(() => {}); } }, sec * 1000 + 120);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && FILM_SND.now) musicStop(.1); });
function musicIcon() { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>' + (musicOn() ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>' : '<path d="m16 9.8 4.6 4.6M20.6 9.8 16 14.4"/>') + '</svg>'; }
function musicLabel() { return musicOn() ? L2('Couper la musique', 'Koupe mizik la') : L2('Mettre la musique', 'Mete mizik la'); }
