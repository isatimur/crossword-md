// Minimal: a modern, quiet page. IBM Plex, hairlines, black blocks, one electric blue.

import { highlightCss } from './util.mjs';

const INK = '#0c0d10';
const BLUE = '#1f3cff';
const MUTE = '#6a6e78';

export default {
  id: 'minimal',
  label: 'Minimal',
  mood: 'Modern and quiet: IBM Plex, hairlines, black blocks, one electric blue.',
  fonts: ['IBM+Plex+Sans:wght@400;500;600', 'IBM+Plex+Mono:wght@400;500'],
  css: `
.theme-minimal{background:#fff;color:${INK};font-family:"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew",sans-serif}
.theme-minimal .head{padding-bottom:calc(var(--k)*5mm);margin-bottom:calc(var(--k)*3mm);border-bottom:calc(var(--k)*.3mm) solid ${INK}}
.theme-minimal .kicker{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:.8em;letter-spacing:.14em;text-transform:uppercase;color:${BLUE};margin-bottom:calc(var(--k)*2.4mm)}
.theme-minimal .title{font-weight:600;font-size:3em;line-height:1.02;letter-spacing:-.03em}
.theme-minimal .intro{margin-top:calc(var(--k)*2.6mm);color:${MUTE};font-size:1.04em;max-width:34em}
.theme-minimal .board{margin-top:auto;margin-bottom:auto}
.theme-minimal .grid{box-shadow:0 0 0 calc(var(--k)*.45mm) ${INK}}
.theme-minimal .cell.let{background:#fff;box-shadow:inset 0 0 0 calc(var(--k)*.15mm) ${INK}}
.theme-minimal .cell.blk{background:#e8eaf0}
.theme-minimal .cell .num{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;color:${BLUE}}
.theme-minimal .cell .ch{font-weight:500;font-size:calc(var(--c)*.56)}
.theme-minimal.mode-wordsearch .cell .ch{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:calc(var(--c)*.52)}
.theme-minimal.kind-answers .cell:not(.blk):not(.hit) .ch{opacity:.3}
.theme-minimal.kind-answers .cell.hit .ch{font-weight:600}
.theme-minimal .clues h2,.theme-minimal .list h2{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:.8em;letter-spacing:.16em;text-transform:uppercase;padding-bottom:calc(var(--k)*1.4mm);margin-bottom:calc(var(--k)*2.2mm);border-bottom:calc(var(--k)*.2mm) solid ${INK}}
.theme-minimal .clues li{line-height:1.34}
.theme-minimal .clues .n{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:.88em;color:${BLUE};padding-top:.08em}
.theme-minimal .clues .len{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.82em;color:${MUTE}}
.theme-minimal .clues .w{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:.94em}
.theme-minimal .words{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:1.04em;letter-spacing:.1em;text-transform:uppercase}
.theme-minimal .foot{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.78em;letter-spacing:.1em;text-transform:uppercase;color:${MUTE};padding-top:calc(var(--k)*2.2mm);border-top:calc(var(--k)*.2mm) solid ${INK}}
${highlightCss('minimal', [BLUE, '#ff3d71', '#00a86b', '#ff9f0a', '#7c4dff', '#00b8d9'], { opacity: 0.32 })}
`,
};
