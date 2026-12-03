// Retro: a 1970s puzzle-magazine page. Slab-serif headline on a plum band with three
// stripes, thick teal grid, mustard labels, a stripe at the foot.

import { highlightCss } from './util.mjs';

const PLUM = '#2b1a33';
const TEAL = '#0e7c86';
const MUSTARD = '#f2a900';
const TOMATO = '#e4572e';
const SKY = '#e7f3f1';

export default {
  id: 'retro',
  label: 'Retro',
  mood: 'Puzzle-magazine nostalgia: slab headline, three stripes, thick teal grid.',
  fonts: ['Alfa+Slab+One', 'Roboto+Slab:wght@400;500;700;800', 'DM+Mono:wght@500'],
  css: `
.theme-retro{background:#fffefa;color:${PLUM};font-family:"Roboto Slab","Rockwell",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew",serif}
.theme-retro::after{content:"";position:absolute;inset-inline:0;bottom:0;height:calc(var(--k)*6mm);background:linear-gradient(${TOMATO} 0 33.3%,${MUSTARD} 0 66.6%,${TEAL} 0)}
.theme-retro .head{margin:calc(var(--k)*-13mm) calc(var(--k)*-13mm) 0;padding:calc(var(--k)*11mm) calc(var(--k)*13mm) calc(var(--k)*9mm);background:${PLUM};text-align:center;position:relative}
.theme-retro .head::after{content:"";position:absolute;inset-inline:0;bottom:0;height:calc(var(--k)*3.6mm);background:linear-gradient(${TOMATO} 0 33.3%,${MUSTARD} 0 66.6%,${TEAL} 0)}
.theme-retro .kicker{display:inline-block;font-family:"DM Mono","Roboto Slab",monospace;font-weight:500;font-size:.88em;letter-spacing:.22em;text-transform:uppercase;color:${PLUM};background:${MUSTARD};padding:.35em 1em .3em;border-radius:99em;margin-bottom:calc(var(--k)*3mm)}
.theme-retro .kicker.tag{background:${TEAL};color:#fff}
.theme-retro .title{font-family:"Alfa Slab One","Roboto Slab",Georgia,serif;font-weight:400;font-size:3.5em;line-height:1.06;color:${MUSTARD};text-shadow:calc(var(--k)*.7mm) calc(var(--k)*.7mm) 0 ${TOMATO};letter-spacing:.01em}
.theme-retro .intro{margin-top:calc(var(--k)*2.6mm);color:#f4e8d6;font-weight:500;font-size:1.04em}
.theme-retro .board{margin-top:auto;margin-bottom:auto;padding:calc(var(--k)*2.2mm);background:${SKY};border:calc(var(--k)*1.1mm) solid ${TEAL};border-radius:calc(var(--k)*2.6mm);box-shadow:calc(var(--k)*1.6mm) calc(var(--k)*1.6mm) 0 ${PLUM}}
.theme-retro .cell.let{background:#fff;box-shadow:inset 0 0 0 calc(var(--k)*.28mm) ${TEAL}}
.theme-retro .cell.blk{background:transparent}
.theme-retro .cell .num{font-family:"DM Mono","Roboto Slab",monospace;font-weight:500;color:${TOMATO}}
.theme-retro .cell .ch{font-family:"Roboto Slab",Georgia,serif;font-weight:800;font-size:calc(var(--c)*.56)}
.theme-retro.mode-wordsearch .cell .ch{font-weight:700;font-size:calc(var(--c)*.56)}
.theme-retro.kind-answers .cell:not(.blk):not(.hit) .ch{opacity:.3}
.theme-retro .clues h2,.theme-retro .list h2{display:inline-block;font-family:"Alfa Slab One","Roboto Slab",serif;font-weight:400;font-size:1.2em;letter-spacing:.06em;text-transform:uppercase;color:${PLUM};background:${MUSTARD};padding:.18em .8em .1em;margin-bottom:calc(var(--k)*2.6mm);border-radius:calc(var(--k)*1.4mm);box-shadow:calc(var(--k)*.7mm) calc(var(--k)*.7mm) 0 ${PLUM}}
.theme-retro .clues .col+.col h2{background:${TEAL};color:#fff}
.theme-retro .clues .n{font-family:"DM Mono","Roboto Slab",monospace;font-weight:500;color:${TOMATO};font-size:1.02em}
.theme-retro .clues li{font-weight:500;line-height:1.28}
.theme-retro .clues .len{font-family:"DM Mono",monospace;font-size:.84em;color:#6b5a72}
.theme-retro .clues .w{font-weight:800;letter-spacing:.08em}
.theme-retro .list{text-align:center}
.theme-retro .words{font-family:"Roboto Slab",serif;font-weight:800;font-size:1.18em;letter-spacing:.14em;text-transform:uppercase}
.theme-retro .words li{border-bottom:calc(var(--k)*.45mm) dotted ${TEAL};padding-bottom:.12em}
.theme-retro .foot{text-align:center;font-family:"DM Mono","Roboto Slab",monospace;font-weight:500;font-size:.84em;letter-spacing:.16em;text-transform:uppercase;margin-bottom:calc(var(--k)*7mm)}
${highlightCss('retro', [TOMATO, TEAL, MUSTARD, '#7a4fa3', '#2f9e5a', '#d4488a'], { opacity: 0.5 })}
`,
};
