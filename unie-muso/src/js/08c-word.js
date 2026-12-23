/* =========================================================================
   Ordre du jour préparé dans Word (.docx) : lu directement dans l'application,
   sans Word et sans Internet. Un .docx est un zip ; le texte est dans word/document.xml.
   Le fichier vient d'une autre personne : tout le texte est échappé, rien n'y est exécuté.
   ========================================================================= */
const WORD_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const WORD_MAX = 12000000; // taille maximale d'une partie décompressée
function wordEntries(u) {
  const v = new DataView(u.buffer, u.byteOffset, u.byteLength); let e = u.length - 22; const out = {}; const dec = new TextDecoder();
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip');
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n > 0 && v.getUint32(p, true) === 0x02014b50; n--) {
    const nl = v.getUint16(p + 28, true);
    out[dec.decode(u.subarray(p + 46, p + 46 + nl))] = { how: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) };
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
async function wordPart(u, list, name) {
  const f = list[name]; if (!f) return null;
  const v = new DataView(u.buffer, u.byteOffset, u.byteLength); const from = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true);
  const raw = u.subarray(from, from + f.size); if (!f.how) return raw;
  const rd = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(); const bits = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > WORD_MAX) { rd.cancel(); throw new Error('size'); } bits.push(value); }
  return new Uint8Array(await new Blob(bits).arrayBuffer());
}
const wKids = (n, name) => (n ? [...n.children].filter((x) => x.localName === name) : []);
const wKid = (n, ...path) => path.reduce((x, k) => wKids(x, k)[0], n);
const wAttr = (n, name) => { const a = n && [...n.attributes].find((x) => x.localName === name); return a ? a.value : ''; };
const wOn = (n) => !!n && !/^(0|false|none|off)$/.test(wAttr(n, 'val'));
function wordNumber(n, fmt2) {
  if (/Letter$/.test(fmt2)) { const s = String.fromCharCode(97 + ((n - 1) % 26)).repeat(Math.floor((n - 1) / 26) + 1); return fmt2 === 'upperLetter' ? s.toUpperCase() : s; }
  if (/Roman$/.test(fmt2)) { let s = ''; [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].forEach(([k, r]) => { while (n >= k) { s += r; n -= k; } }); return fmt2 === 'upperRoman' ? s.toUpperCase() : s; }
  return String(n);
}
async function wordHTML(dataUrl) {
  const u = new Uint8Array(await dataUrlToBlob(dataUrl).arrayBuffer()); const list = wordEntries(u);
  const xml = async (name) => { const b = await wordPart(u, list, name); return b ? new DOMParser().parseFromString(new TextDecoder().decode(b), 'application/xml').documentElement : null; };
  const relsOf = async (name) => { const o = {}; wKids(await xml('word/_rels/' + name + '.rels'), 'Relationship').forEach((r) => { o[wAttr(r, 'Id')] = wAttr(r, 'Target').replace(/^\/?word\//, ''); }); return o; };
  const doc = await xml('word/document.xml'); const body = wKid(doc, 'body'); if (!body) throw new Error('doc');
  const styles = {}; wKids(await xml('word/styles.xml'), 'style').forEach((s) => { styles[wAttr(s, 'styleId')] = { name: wAttr(wKid(s, 'name'), 'val').toLowerCase(), up: wAttr(wKid(s, 'basedOn'), 'val'), num: wKid(s, 'pPr', 'numPr'), b: wKid(s, 'rPr', 'b'), jc: wKid(s, 'pPr', 'jc') }; });
  const styled = (id, k) => { for (let i = 0; id && styles[id] && i < 9; i++, id = styles[id].up) if (styles[id][k]) return styles[id][k]; return null; };
  const nx = await xml('word/numbering.xml'); const abs = {}; const nums = {}; const count = {};
  wKids(nx, 'abstractNum').forEach((a) => { abs[wAttr(a, 'abstractNumId')] = wKids(a, 'lvl').map((l) => ({ f: wAttr(wKid(l, 'numFmt'), 'val') || 'decimal', t: wAttr(wKid(l, 'lvlText'), 'val'), s: +(wAttr(wKid(l, 'start'), 'val') || 1) })); });
  wKids(nx, 'num').forEach((x) => { nums[wAttr(x, 'numId')] = { a: wAttr(wKid(x, 'abstractNumId'), 'val'), own: wKids(x, 'lvlOverride').some((o) => wKid(o, 'startOverride')) ? 'n' + wAttr(x, 'numId') : '' }; });
  const pics = {}; let rels = {};
  const marker = (np) => {
    const num = nums[wAttr(wKid(np, 'numId'), 'val')]; const L = num && abs[num.a]; const lv = +(wAttr(wKid(np, 'ilvl'), 'val') || 0); if (!L || !L[lv]) return null;
    const c = count[num.own || num.a] = count[num.own || num.a] || []; c[lv] = c[lv] === undefined ? L[lv].s : c[lv] + 1; c.length = lv + 1;
    return { lv, m: L[lv].f === 'bullet' ? '•' : L[lv].f === 'none' ? '' : L[lv].t.replace(/%(\d)/g, (_x, d) => wordNumber(c[d - 1] === undefined ? (L[d - 1] || L[lv]).s : c[d - 1], (L[d - 1] || L[lv]).f)) };
  };
  const inline = (n, bold, after) => [...n.children].map((x) => {
    const k = x.localName;
    if (k === 'r') {
      const p = wKid(x, 'rPr'); if (wOn(wKid(p, 'vanish'))) return '';
      let s = inline(x, bold, after); if (!s) return '';
      const b = wKid(p, 'b'); if (b ? wOn(b) : bold) s = '<b>' + s + '</b>'; if (wOn(wKid(p, 'i'))) s = '<i>' + s + '</i>'; if (wOn(wKid(p, 'u'))) s = '<u>' + s + '</u>';
      return s;
    }
    if (k === 't') return esc(x.textContent);
    if (k === 'tab') return '&emsp;'; if (k === 'br' || k === 'cr') return '<br>'; if (k === 'noBreakHyphen') return '-';
    if (k === 'blip') { const src = pics[rels[wAttr(x, 'embed')]]; return src ? '<img alt="" src="' + src + '">' : ''; }
    if (k === 'txbxContent') { after.push(blocks(x)); return ''; }
    if (/^(del|moveFrom|instrText|delText|Fallback|pPr|rPr)$/.test(k)) return '';
    return inline(x, bold, after);
  }).join('');
  const para = (p) => {
    const pr = wKid(p, 'pPr'); const st = wAttr(wKid(pr, 'pStyle'), 'val'); const name = (styles[st] || {}).name || ''; const after = []; const jc = wAttr(wKid(pr, 'jc') || styled(st, 'jc'), 'val');
    const s = inline(p, wOn(styled(st, 'b')), after); const np = wKid(pr, 'numPr') || styled(st, 'num'); const m = np && s ? marker(np) : null;
    const cls = name === 'title' ? 'wt' : /^heading [1-9]/.test(name) ? 'wh' : ''; const al = jc === 'center' ? 'center' : /^(right|end)$/.test(jc) ? 'right' : '';
    return '<div class="wp ' + cls + (m ? ' wl' : '') + '"' + (al || m ? ' style="' + (al ? 'text-align:' + al + ';' : '') + (m ? 'margin-left:' + Math.min(m.lv, 5) * 20 + 'px' : '') + '"' : '') + '>' + (m ? '<span>' + esc(m.m) + '</span><div>' + s + '</div>' : s) + '</div>' + after.join('');
  };
  const blocks = (n) => [...n.children].map((x) => {
    if (x.localName === 'p') return para(x);
    if (x.localName === 'tbl') return '<div class="wtb"><table>' + wKids(x, 'tr').map((r) => '<tr>' + wKids(r, 'tc').map((c) => { const pr = wKid(c, 'tcPr'); const vm = wKid(pr, 'vMerge'); const span = parseInt(wAttr(wKid(pr, 'gridSpan'), 'val'), 10); return '<td' + (span > 1 ? ' colspan="' + span + '"' : '') + '>' + (vm && wAttr(vm, 'val') !== 'restart' ? '' : blocks(c)) + '</td>'; }).join('') + '</tr>').join('') + '</table></div>';
    return /^(sdt|sdtContent|customXml|ins)$/.test(x.localName) ? blocks(x) : '';
  }).join('');
  const show = async (node, name) => {
    rels = await relsOf(name);
    for (const f of Object.values(rels)) {
      const ty = (f.match(/\.(png|jpe?g|gif|webp)$/i) || [])[1]; if (!ty || pics[f]) continue;
      const b = await wordPart(u, list, 'word/' + f); if (b) pics[f] = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(new Blob([b], { type: 'image/' + ty.toLowerCase().replace('jpg', 'jpeg') })); });
    }
    return blocks(node);
  };
  // En-tête de la feuille (logo et nom de la mutuelle)
  const docRels = await relsOf('document.xml'); const sect = [...body.getElementsByTagName('*')].filter((x) => x.localName === 'headerReference'); const first = [...body.getElementsByTagName('*')].some((x) => x.localName === 'titlePg' && wOn(x)) ? 'first' : 'default'; const hr = sect.find((x) => wAttr(x, 'type') === first);
  const hn = hr && docRels[wAttr(hr, 'id')]; const head = hn && await xml('word/' + hn);
  return '<div class="wd" data-raw>' + (head ? await show(head, hn) : '') + await show(body, 'document.xml') + '</div>';
}
/* Nature réelle du fichier choisi, d'après son contenu : le nom ou le téléphone peuvent se tromper */
async function agendaKind(f) {
  const u = new Uint8Array(await f.arrayBuffer()); const h = [...u.subarray(0, 4)].map((x) => x.toString(16).padStart(2, '0')).join('');
  if (h === '25504446') return 'application/pdf';
  if (h === 'd0cf11e0') return 'doc';
  if (h === '504b0304') try { if (wordEntries(u)['word/document.xml']) return WORD_TYPE; } catch (_e) { /* pas un document Word */ }
  return '';
}
let WORD_OPEN = null;
function openWord(title, name, v) {
  WORD_OPEN = { title, name, data: '' };
  const phone = !!(window.UnieNative && UnieNative.savePdf);
  openModal({ title, wide: true, noFocus: true, body: '<div class="wbtn"><button type="button" class="btn btn-accent" data-act="wordPrint">' + L2('Imprimer / PDF', 'Enprime / PDF') + '</button>' + (phone ? '' : '<button type="button" class="btn" data-act="wordSave">' + L2('Télécharger le fichier Word', 'Telechaje fichye Word la') + '</button>') + '</div><div id="word-box" class="muted">' + L2('Chargement…', 'L ap louvri…') + '</div>' });
  const me = WORD_OPEN; const put = (h, bad) => { const b = document.getElementById('word-box'); if (b && WORD_OPEN === me) { b.className = bad ? 'muted' : ''; b.innerHTML = h; } };
  fileData(v).then((d) => { me.data = d; return wordHTML(d).then((h) => put(h), (e) => { console.warn('[UNIE-MUSO] Word', e); put(L2('Ce document ne peut pas être affiché ici. ', 'Dokiman sa a pa ka parèt isit la. ') + (phone ? L2('Demandez le PDF au secrétaire.', 'Mande sekretè a PDF la.') : L2('Téléchargez le fichier Word.', 'Telechaje fichye Word la.')), true); }); }).catch((e) => put(esc(e.message), true));
}
ACTIONS.wordPrint = () => { const b = document.querySelector('#word-box .wd'); if (b) printHTML(WORD_OPEN.title, b.outerHTML); };
ACTIONS.wordSave = () => { if (WORD_OPEN && WORD_OPEN.data) downloadData(WORD_OPEN.data, WORD_OPEN.name || 'ordre-du-jour.docx'); };
function downloadData(data, name) {
  const url = URL.createObjectURL(dataUrlToBlob(data)); const a = document.createElement('a'); a.href = url; a.download = name; a.target = '_blank';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
