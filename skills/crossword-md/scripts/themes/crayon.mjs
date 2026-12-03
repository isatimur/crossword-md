// Crayon: a kids' activity page. Round tiles in bright colours, a gradient headline,
// a dashed frame, word chips. Fredoka for the shapes, Nunito for everything else.

import { highlightCss } from './util.mjs';

const INK = '#23305a';
const TILES = ['#ffd6e0', '#ffe9b0', '#c9f0e4', '#cfe3ff', '#e6d9ff'];
const EDGES = ['#ff4d85', '#ffb100', '#16b58c', '#3a86ff', '#8a5cf6'];

const tiles = TILES.map((c, i) => `.theme-crayon.mode-wordsearch .cell:nth-child(5n+${i + 1}){background:${c}}`).join('\n');
const edges = EDGES.map((c, i) => `.theme-crayon.mode-crossword .cell.let:nth-child(5n+${i + 1}){box-shadow:inset 0 0 0 calc(var(--k)*.7mm) ${c}}`).join('\n');
const chips = EDGES.map((c, i) => `.theme-crayon .words li:nth-child(5n+${i + 1}){border-color:${c};background:${TILES[i]}}`).join('\n');

export default {
  id: 'crayon',
  label: 'Crayon',
  mood: 'Kids activity page: bright round tiles, a rainbow headline, a dashed frame.',
  fonts: ['Fredoka:wght@500;600;700', 'Nunito:wght@600;700;800;900'],
  css: `
.theme-crayon{background:#f4faff;color:${INK};font-family:"Nunito","Trebuchet MS","Noto Sans Arabic","Noto Sans Hebrew",sans-serif;font-weight:700}
.theme-crayon::before{content:"";position:absolute;inset:calc(var(--k)*5mm);border:calc(var(--k)*1.1mm) dashed #ff8fb1;border-radius:calc(var(--k)*9mm);pointer-events:none}
.theme-crayon::after{content:"";position:absolute;inset-inline:0;bottom:0;height:calc(var(--k)*3.2mm);background:linear-gradient(90deg,#ff4d85 0 20%,#ffb100 0 40%,#16b58c 0 60%,#3a86ff 0 80%,#8a5cf6 0)}
.theme-crayon .head{text-align:center;padding-top:calc(var(--k)*2mm)}
.theme-crayon .kicker{display:inline-block;background:#ffd23f;color:${INK};font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:1.05em;padding:.28em 1em .22em;border-radius:99em;transform:rotate(-2deg);margin-bottom:calc(var(--k)*2.2mm);box-shadow:0 calc(var(--k)*.6mm) 0 #e0a800}
.theme-crayon .kicker.tag{background:#16b58c;color:#fff;box-shadow:0 calc(var(--k)*.6mm) 0 #0c8a69}
.theme-crayon .title{font-family:"Fredoka","Nunito","Trebuchet MS",sans-serif;font-weight:700;font-size:3.5em;line-height:1.06;background:linear-gradient(90deg,#ff4d85,#ff8a1f 24%,#ffb300 40%,#2fc98e 62%,#3a86ff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;padding:.04em .1em .1em}
.theme-crayon .intro{margin-top:calc(var(--k)*1mm);font-weight:700;font-size:1.12em}
.theme-crayon .board{padding:calc(var(--k)*1.6mm)}
.theme-crayon .grid{gap:calc(var(--k)*.9mm)}
.theme-crayon .cell{border-radius:calc(var(--c)*.2)}
.theme-crayon .cell .ch{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:calc(var(--c)*.6)}
.theme-crayon.mode-crossword .cell.let{background:#fff}
.theme-crayon.mode-crossword .cell .num{color:${INK};font-family:"Nunito",sans-serif;font-weight:900}
${tiles}
${edges}
.theme-crayon.kind-answers .cell:not(.blk):not(.hit) .ch{opacity:.4}
.theme-crayon .clues h2,.theme-crayon .list h2{display:inline-block;font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:1.28em;padding:.1em .8em .05em;margin-bottom:calc(var(--k)*2.4mm);border-radius:99em;background:#3a86ff;color:#fff}
.theme-crayon .clues .col+.col h2{background:#ff4d85}
.theme-crayon .list{text-align:center}
.theme-crayon .list h2{background:#ff9a1f}
.theme-crayon .clues li{font-weight:700}
.theme-crayon .clues .n{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;color:#3a86ff}
.theme-crayon .clues .col+.col .n{color:#ff4d85}
.theme-crayon .clues .len{color:#7d88b0;font-weight:700}
.theme-crayon .words{gap:calc(var(--k)*2mm);justify-items:center}
.theme-crayon .words li{width:100%;font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:1.22em;letter-spacing:.06em;padding:.12em .3em;border:calc(var(--k)*.6mm) solid ${EDGES[0]};border-radius:99em;background:#fff;text-align:center}
${chips}
.theme-crayon .foot{text-align:center;font-weight:800;font-size:.95em;margin-bottom:calc(var(--k)*4mm)}
${highlightCss('crayon', ['#ff4d85', '#ffb100', '#16b58c', '#3a86ff', '#8a5cf6', '#ff7a1a'], { opacity: 0.5, width: 0.8 })}
`,
};
