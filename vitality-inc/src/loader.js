/* Mizajou nan navigatè (vèsyon PC lejè a): menm prensip ak Updater.java ak electron/updater.js.
   Yon paj ki siyen ranplase paj sa a; siyati a verifye lè l rive AK chak fwa l louvri. Apre 3 demaraj rate, orijinal la tounen. */
(function () {
  'use strict';
  var V = '__VERSION__'; var KEY = '__MAJ_KEY__'; var K = 'vitality-inc-maj'; var SHELL = 1;
  if (window.VitalityNative) return;
  function read() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (_e) { return {}; } }
  function write(s) { localStorage.setItem(K, JSON.stringify(s)); }
  function cmp(a, b) { var x = String(a).split('.').map(Number); var y = String(b).split('.').map(Number); for (var i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0) ? -1 : 1; return 0; }
  function bytes(b64) { var s = atob(b64); var o = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; }
  /* Siyati DER → 64 oktè, fòma WebCrypto mande */
  function raw(der) {
    var o = new Uint8Array(64); var p = 2;
    [0, 32].forEach(function (at) { var n = der[p + 1]; var v = der.slice(p + 2, p + 2 + n); while (v.length > 32 && v[0] === 0) v = v.slice(1); if (v.length > 32) throw new Error('signature'); o.set(v, at + 32 - v.length); p += 2 + n; }); return o;
  }
  async function open(p) {
    if (!/^\d{1,4}(\.\d{1,4}){1,3}$/.test(String(p.v))) throw new Error('version');
    if (!(Number(p.coque) <= SHELL)) throw new Error('coque');
    if (!window.DecompressionStream || !crypto.subtle) throw new Error('navigate');
    var html = new Uint8Array(await new Response(new Blob([bytes(p.data)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    var hex = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', html))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    var k = await crypto.subtle.importKey('spki', bytes(KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); var sig; try { sig = raw(bytes(p.sig)); } catch (_e) { throw new Error('signature'); }
    if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, sig, new TextEncoder().encode('VITALITY-INC-MAJ|' + p.v + '|' + p.coque + '|' + hex)))) throw new Error('signature');
    return new TextDecoder().decode(html);
  }
  window.VitalityMaj = {
    updateState: function () { var s = read(); return JSON.stringify({ coque: SHELL, prete: s.v || '', refus: s.refus || '' }); },
    updateCheck: async function (v, coque, sig, data) { try { await open({ v: v, coque: coque, sig: sig, data: data }); return 'ok'; } catch (e) { return 'ERR:' + e.message; } },
    updateInstall: async function (v, coque, sig, data) {
      try { await open({ v: v, coque: coque, sig: sig, data: data }); var s = read(); if (cmp(v, V) <= 0 || (s.v && cmp(v, s.v) <= 0)) return 'ERR:ancienne'; if (s.refus === v) return 'ERR:refus'; write({ v: v, coque: coque, sig: sig, data: data, n: 0, refus: s.refus || '' }); return 'ok'; } catch (e) { return 'ERR:' + e.message; }
    },
    updateCurrent: function () { var s = read(); return s.v === V ? JSON.stringify({ v: s.v, coque: s.coque, sig: s.sig, data: s.data }) : ''; },
    updateOk: function () { var s = read(); if (s.n) { s.n = 0; write(s); } },
    updateRestart: function () { location.reload(); },
  };
  if (window.vitalityMajLa) return; // nou deja nan nouvo paj la
  var s = read(); if (!s.v) return;
  if (cmp(s.v, V) <= 0) { localStorage.removeItem(K); return; }
  if (s.n >= 3) { write({ refus: s.v }); return; }
  s.n = (s.n || 0) + 1; write(s);
  document.write('<plaintext style="display:none">'); // rès paj orijinal la pa kouri
  open(s).then(function (html) { window.vitalityMajLa = true; document.open(); document.write(html); document.close(); }, function () { write({ refus: s.refus || '' }); location.reload(); });
})();
