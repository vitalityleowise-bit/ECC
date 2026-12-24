/* Dokiman PDF: nou li menm HTML ki sèvi pou enprime a, epi nou fè yon vrè PDF ak jsPDF.
   Non ak pwopriyete fichye a pa janm di VITALITY INC. lè se yon dokiman pou yon MUSO. */
'use strict';

const PDF_COL = { navy: [14, 42, 80], gold: [143, 112, 22], ink: [20, 33, 57], mute: [95, 105, 122], line: [224, 228, 235], soft: [246, 247, 249] };
const pdfText = (s) => String(s || '').replace(/[\u00A0\u202F\u2009]/g, ' ').replace(/−/g, '-').replace(/→/g, '-').replace(/↔/g, '/').replace(/≤/g, 'jiska ').replace(/[✓⚠]/g, '').replace(/\s+/g, ' ').trim();
/* Tèks yon eleman, ak vrè liy nouvo pou <br> ak blòk */
function pdfLines(el) {
  const c = el.cloneNode(true); c.querySelectorAll('br').forEach((b) => b.replaceWith('\n')); c.querySelectorAll('div,p,b[data-b],small').forEach((b) => b.append('\n'));
  return c.textContent.split('\n').map(pdfText).filter(Boolean);
}
function makePdf(html, meta) {
  const root = document.createElement('div'); root.innerHTML = html; const doc = root.querySelector('.doc') || root;
  const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }); const W = 210; const M = 15; let y = M;
  pdf.setProperties({ title: meta.title, author: meta.author, creator: meta.author, subject: '' });
  const font = (size, bold, col) => { pdf.setFont('helvetica', bold ? 'bold' : 'normal'); pdf.setFontSize(size); pdf.setTextColor(...(col || PDF_COL.ink)); };
  const room = (h) => { if (y + h > 280) { pdf.addPage(); y = M; } };
  const para = (t, size, bold, col, opt) => { font(size, bold, col); const l = pdf.splitTextToSize(t, (opt && opt.w) || W - 2 * M); const lh = size * 0.42; l.forEach((s) => { room(lh); pdf.text(s, (opt && opt.x) || M, y + lh * 0.75, opt && opt.align ? { align: opt.align } : undefined); y += lh; }); };
  const head = (h) => {
    const img = h.querySelector('img'); const co = h.querySelector('.co'); const ttl = h.querySelector('.ttl'); let x = M;
    if (img && /^data:image/.test(img.getAttribute('src'))) { try { pdf.addImage(img.getAttribute('src'), 'PNG', M, y, 20, 20 * (meta.ratio || 1), undefined, 'FAST'); x += 25; } catch (_e) { /* san logo */ } }
    const y0 = y; const name = pdfText(co.querySelector('div > b').textContent); font(14, true, PDF_COL.navy); pdf.splitTextToSize(name, 88).forEach((s) => { pdf.text(s, x, y + 5); y += 6; });
    font(9, false, PDF_COL.mute); pdfLines(co.querySelector('small')).forEach((s) => { pdf.text(s, x, y + 4); y += 4.2; }); const yl = y; y = y0;
    font(17, true, PDF_COL.gold); pdf.splitTextToSize(pdfText(ttl.querySelector('h1').textContent), 78).forEach((s) => { pdf.text(s, W - M, y + 6, { align: 'right' }); y += 7; });
    pdfLines(ttl.querySelector('div')).forEach((s, i) => { font(9.5, i === 0, i ? PDF_COL.mute : PDF_COL.ink); pdf.text(s, W - M, y + 3.5, { align: 'right' }); y += 4.6; });
    y = Math.max(y, yl, y0 + (x > M ? 21 : 0)) + 2; pdf.setDrawColor(...PDF_COL.navy); pdf.setLineWidth(0.8); pdf.line(M, y, W - M, y); y += 7;
  };
  const boxes = (e) => {
    const cells = Array.from(e.children); const w = (W - 2 * M - 5 * (cells.length - 1)) / cells.length;
    const txt = cells.map((c) => { const k = c.cloneNode(true); const b = k.querySelector('b'); const t = b ? pdfText(b.textContent) : ''; if (b) b.remove(); font(10); return { t, l: pdfLines(k).flatMap((s) => pdf.splitTextToSize(s, w - 8)) }; });
    const h = Math.max(...txt.map((t) => 10 + t.l.length * 4.6)); room(h);
    txt.forEach((t, i) => { const x = M + i * (w + 5); pdf.setFillColor(...PDF_COL.soft); pdf.roundedRect(x, y, w, h, 2, 2, 'F'); font(8, true, PDF_COL.mute); pdf.text(t.t, x + 4, y + 5.5); t.l.forEach((s, j) => { font(10, j === 0); pdf.text(s, x + 4, y + 10.5 + j * 4.6); }); }); y += h + 6;
  };
  const tableOf = (tb) => {
    const tot = tb.classList.contains('tot') && !tb.style.width; const rows = (sel) => Array.from(tb.querySelectorAll(sel)).map((tr) => Array.from(tr.children).map((c) => ({ content: pdfText(c.textContent), colSpan: c.colSpan || 1, styles: { halign: c.classList.contains('r') ? 'right' : 'left', fontStyle: tr.classList.contains('g') || tr.classList.contains('grp') || /800/.test(tr.style.fontWeight) || c.closest('tfoot') || (c.children.length === 1 && c.firstElementChild.tagName === 'B' && pdfText(c.firstElementChild.textContent) === pdfText(c.textContent)) ? 'bold' : 'normal', fillColor: tr.classList.contains('grp') ? [237, 241, 247] : false, textColor: tr.classList.contains('g') ? PDF_COL.navy : PDF_COL.ink, fontSize: tr.classList.contains('g') ? 12 : 9.5 } })));
    const body = rows('tbody tr, tfoot tr').filter((r) => r.length); if (!body.length) return;
    pdf.autoTable({ startY: y, margin: { left: tot ? W - M - 88 : M, right: M, top: M, bottom: 16 }, tableWidth: tot ? 88 : 'auto', head: rows('thead tr'), body, theme: 'plain', styles: { font: 'helvetica', cellPadding: tot ? 1.6 : 2.2, lineColor: PDF_COL.line, lineWidth: tot ? 0 : { bottom: 0.2 }, overflow: 'linebreak' }, headStyles: { fillColor: PDF_COL.navy, textColor: 255, fontSize: 8.5, fontStyle: 'bold' } });
    y = pdf.lastAutoTable.finalY + 5;
  };
  const walk = (el) => Array.from(el.children).forEach((e) => {
    const c = e.classList;
    if (c.contains('doc-h')) head(e); else if (c.contains('to')) boxes(e); else if (e.tagName === 'TABLE') tableOf(e);
    else if (e.querySelector('.stamp') || c.contains('stamp')) { const s = pdfText((e.querySelector('.stamp') || e).textContent); const bad = /ANILE/.test(s); room(14); font(13, true, bad ? [179, 38, 30] : [31, 95, 173]); const w = pdf.getTextWidth(s) + 10; pdf.setDrawColor(...(bad ? [179, 38, 30] : [31, 95, 173])); pdf.setLineWidth(0.7); pdf.roundedRect(W - M - w, y + 1, w, 9, 1.5, 1.5); pdf.text(s, W - M - w / 2, y + 7.2, { align: 'center' }); y += 15; }
    else if (c.contains('sig')) { room(28); y += 18; const l = Array.from(e.children); l.forEach((d, i) => { const x = i ? W - M - 70 : M; pdf.setDrawColor(60); pdf.setLineWidth(0.3); pdf.line(x, y, x + 70, y); font(9, false, PDF_COL.mute); pdf.text(pdfText(d.textContent), x + 35, y + 4.5, { align: 'center' }); }); y += 10; }
    else if (c.contains('foot')) { y += 4; room(12); pdf.setDrawColor(...PDF_COL.line); pdf.setLineWidth(0.3); pdf.line(M, y, W - M, y); y += 3; para(pdfText(e.textContent), 8.5, false, PDF_COL.mute, { x: W / 2, align: 'center' }); }
    else if (/^H\d$/.test(e.tagName)) { room(14); y += 2; para(pdfText(e.textContent), 11.5, true, PDF_COL.navy); y += 2; }
    else if (e.tagName === 'P') { pdfLines(e).forEach((s) => para(s, 10)); y += 3; }
    else walk(e);
  });
  walk(doc);
  const n = pdf.getNumberOfPages(); if (n > 1) for (let i = 1; i <= n; i++) { pdf.setPage(i); font(8, false, PDF_COL.mute); pdf.text(i + ' / ' + n, W - M, 290, { align: 'right' }); }
  return pdf;
}
