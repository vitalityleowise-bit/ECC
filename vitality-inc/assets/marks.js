'use strict';
/* Logo VITALITY INC.: « Blòk la » (pwopriyetè a chwazi l 24 desanm 2026). De fas blòk la fè yon V, kè a an lò.
   Desine sou yon kadriyaj 200 x 200. */
const COLORS = { light: { n: '#0E2A50', b: '#1F5FAD', g: '#C9A227' }, dark: { n: '#FFFFFF', b: '#8FB4E3', g: '#E3C15A' }, flat: { n: '#FFFFFF', b: '#FFFFFF', g: '#FFFFFF' } };
const p = (pts, f) => '<polygon points="' + pts + '" fill="' + f + '"/>';
const shapes = (c) => p('16,58 94,103 94,192 16,147', c.n) + p('184,58 106,103 106,192 184,147', c.b) + p('100,8 172,49.5 100,91 28,49.5', c.g);
const svg = (mode, box) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (box || '0 0 200 200') + '" aria-hidden="true">' + shapes(COLORS[mode || 'light']) + '</svg>';
module.exports = { COLORS, shapes, svg };
