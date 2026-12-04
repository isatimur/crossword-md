// Gazette: the Saturday newspaper puzzle. Black ink on white, a ruled masthead,
// Playfair headline, PT Serif clues, hatched blocks.

import { highlightCss } from './util.mjs';

const INK = '#111111';
const RED = '#b3141f';
// Unused squares are hatched, not solid black. A free-form grid leaves more than half
// its squares unused, and solid black there swamps the page (and the printer's ink).
const HATCH = '#b9b6ae';

export default {
  id: 'gazette',
  label: 'Gazette',
  mood: 'Newspaper classic: ruled masthead, hatched blocks, serif clues. Crisp on any printer.',
  fonts: [
    'Playfair+Display:ital,wght@0,700;0,900;1,700',
    'PT+Serif:ital,wght@0,400;0,700;1,400',
    'PT+Sans+Narrow:wght@400;700',
  ],
  css: `
.theme-gazette{background:#fff;color:${INK};font-family:"PT Serif","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif}
.theme-gazette .head{text-align:center;border-top:calc(var(--k)*1.3mm) solid ${INK};padding-top:calc(var(--k)*1.6mm);padding-bottom:calc(var(--k)*3.6mm);border-bottom:calc(var(--k)*1.2mm) double ${INK}}
.theme-gazette .kicker{font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-weight:700;font-size:.92em;letter-spacing:.3em;text-transform:uppercase;padding:calc(var(--k)*.9mm) 0 calc(var(--k)*1.4mm);margin-bottom:calc(var(--k)*2.4mm);border-bottom:.2mm solid ${INK}}
.theme-gazette .kicker.tag{color:${RED}}
.theme-gazette .title{font-family:"Playfair Display","Didot",Georgia,"PT Serif",serif;font-weight:900;font-size:3.3em;line-height:1.02;letter-spacing:-.005em;word-spacing:.14em;text-transform:uppercase}
.theme-gazette .intro{margin-top:calc(var(--k)*2.2mm);font-style:italic;font-size:1.04em}
.theme-gazette .board{margin-top:auto;margin-bottom:auto}
.theme-gazette .grid{box-shadow:0 0 0 calc(var(--k)*.7mm) ${INK}}
.theme-gazette .cell.let{background:#fff;box-shadow:inset 0 0 0 calc(var(--k)*.17mm) ${INK}}
.theme-gazette .cell.blk{background:#fff repeating-linear-gradient(135deg,transparent 0 calc(var(--k)*1mm),${HATCH} calc(var(--k)*1mm) calc(var(--k)*1.16mm))}
.theme-gazette .cell .num{font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-weight:700}
.theme-gazette .cell .ch{font-weight:700}
.theme-gazette .mode-wordsearch .cell .ch,.theme-gazette.mode-wordsearch .cell .ch{font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-weight:700;font-size:calc(var(--c)*.64)}
.theme-gazette.mode-wordsearch .grid{padding:calc(var(--k)*2mm);box-shadow:0 0 0 calc(var(--k)*.25mm) ${INK},0 0 0 calc(var(--k)*1.2mm) #fff,0 0 0 calc(var(--k)*1.7mm) ${INK}}
.theme-gazette.kind-answers .cell:not(.blk):not(.hit) .ch{opacity:.28}
.theme-gazette .clues h2,.theme-gazette .list h2{font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-weight:700;font-size:1.08em;letter-spacing:.28em;text-transform:uppercase;padding-bottom:calc(var(--k)*1.2mm);margin-bottom:calc(var(--k)*2mm);border-bottom:.5mm solid ${INK}}
.theme-gazette .list h2{text-align:center}
.theme-gazette .clues .n{font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-weight:700;font-size:1.04em}
.theme-gazette .clues .len{font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-size:.92em;color:#555}
.theme-gazette .clues .w{font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-weight:700;font-size:1.08em}
.theme-gazette .words{text-align:center;font-family:"PT Sans Narrow","Arial Narrow",sans-serif;font-weight:700;font-size:1.22em;letter-spacing:.2em;text-transform:uppercase;row-gap:.5em}
.theme-gazette .foot{text-align:center;font-style:italic;font-size:.88em;padding-top:calc(var(--k)*2mm);border-top:.2mm solid ${INK}}
${highlightCss('gazette', [RED, '#1f3a8a', '#0d6b45', '#b36b00', '#6b2a8a', '#087f8c'], { opacity: 0.34 })}
`,
};
