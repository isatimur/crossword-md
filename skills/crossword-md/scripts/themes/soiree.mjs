// Soiree: an invitation-card puzzle for weddings and parties. White card, midnight ink,
// gold hairlines, a double frame, Cormorant caps and a script flourish.

import { highlightCss } from './util.mjs';

const INK = '#1d2742';
const GOLD = '#a8843f';
const GOLD_SOFT = '#d9c28f';
// Two gold hairlines with a diamond between them, as an inline SVG (aspect 10:1).
const ORNAMENT = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 10'%3E%3Cpath d='M2 5H41M59 5H98' stroke='%23a8843f' stroke-width='.3'/%3E%3Cpath d='M50 1.5L54 5L50 8.5L46 5Z' fill='%23a8843f'/%3E%3Cpath d='M42.5 5L44 3.8L45.5 5L44 6.2ZM54.5 5L56 3.8L57.5 5L56 6.2Z' fill='%23d9c28f'/%3E%3C/svg%3E`;

export default {
  id: 'soiree',
  label: 'Soiree',
  mood: 'Wedding and party elegant: gold hairlines, midnight ink, a script flourish.',
  fonts: [
    'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,500',
    'Jost:wght@400;500;600',
    'Pinyon+Script',
  ],
  css: `
.theme-soiree{background:#fffefd;color:${INK};font-family:"Cormorant Garamond","Garamond","Noto Naskh Arabic","Noto Serif Hebrew",serif;font-size:calc(var(--k)*var(--scale,1)*10.6pt);font-weight:500}
.theme-soiree::before{content:"";position:absolute;inset:calc(var(--k)*6mm);border:calc(var(--k)*.35mm) solid ${GOLD};pointer-events:none}
.theme-soiree::after{content:"";position:absolute;inset:calc(var(--k)*8mm);border:calc(var(--k)*.15mm) solid ${GOLD_SOFT};pointer-events:none}
.theme-soiree .head{text-align:center;padding-top:calc(var(--k)*3mm);padding-bottom:calc(var(--k)*6mm)}
.theme-soiree .head::after{content:"";display:block;width:calc(var(--k)*52mm);height:calc(var(--k)*5.2mm);margin:calc(var(--k)*3mm) auto 0;background:url("${ORNAMENT}") center/100% 100% no-repeat}
.theme-soiree .kicker{font-family:"Pinyon Script","Cormorant Garamond",cursive;font-weight:400;font-size:2.3em;line-height:1.1;color:${GOLD};margin-bottom:calc(var(--k)*.6mm)}
.theme-soiree .kicker.tag{font-size:2em}
.theme-soiree .title{font-family:"Cormorant Garamond","Garamond",serif;font-weight:500;font-size:2.7em;line-height:1.08;letter-spacing:.14em;text-transform:uppercase}
.theme-soiree .intro{margin-top:calc(var(--k)*2.4mm);font-style:italic;font-size:1.1em;color:#4a5370}
.theme-soiree .board{margin-top:auto;margin-bottom:auto}
.theme-soiree .grid{padding:calc(var(--k)*1.2mm);background:#fff;box-shadow:0 0 0 calc(var(--k)*.3mm) ${GOLD},0 0 0 calc(var(--k)*1.2mm) #fffefd,0 0 0 calc(var(--k)*1.5mm) ${GOLD_SOFT}}
.theme-soiree.mode-crossword .grid{padding:0;box-shadow:none}
.theme-soiree .cell.let{background:#fff;box-shadow:inset 0 0 0 calc(var(--k)*.2mm) ${GOLD}}
.theme-soiree .cell.blk{background:transparent}
.theme-soiree .cell .num{font-family:"Jost","Helvetica Neue",sans-serif;font-weight:500;color:${GOLD};font-size:max(calc(var(--c)*.25),5pt)}
.theme-soiree .cell .ch{font-weight:600;font-size:calc(var(--c)*.64)}
.theme-soiree.mode-wordsearch .cell .ch{font-weight:500;font-size:calc(var(--c)*.62)}
.theme-soiree.kind-answers .cell:not(.blk):not(.hit) .ch{opacity:.3}
.theme-soiree.kind-answers .cell.hit .ch{font-weight:700}
.theme-soiree .clues h2,.theme-soiree .list h2{font-family:"Jost","Helvetica Neue",sans-serif;font-weight:500;font-size:.78em;letter-spacing:.42em;text-transform:uppercase;text-align:center;color:${GOLD};padding-bottom:calc(var(--k)*1.6mm);margin-bottom:calc(var(--k)*2.6mm);background:linear-gradient(${GOLD_SOFT},${GOLD_SOFT}) 50% 100%/calc(var(--k)*18mm) .2mm no-repeat}
.theme-soiree .clues li{line-height:1.22}
.theme-soiree .clues .n{font-family:"Jost","Helvetica Neue",sans-serif;font-weight:500;font-size:.78em;color:${GOLD};padding-top:.28em}
.theme-soiree .clues .len{font-family:"Jost","Helvetica Neue",sans-serif;font-size:.72em;color:#7b839c}
.theme-soiree .clues .w{font-family:"Jost","Helvetica Neue",sans-serif;font-weight:500;font-size:.9em;letter-spacing:.16em}
.theme-soiree .words{text-align:center;font-weight:600;font-size:1.22em;letter-spacing:.2em;text-transform:uppercase;row-gap:.45em}
.theme-soiree .foot{text-align:center;font-family:"Pinyon Script","Cormorant Garamond",cursive;font-size:1.9em;line-height:1.1;color:${GOLD};margin-bottom:calc(var(--k)*2mm)}
${highlightCss('soiree', [GOLD, '#c47c8a', '#7f9c86', '#6a79b0', '#c9a24a', '#b0707c'], { opacity: 0.4 })}
`,
};
