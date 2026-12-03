// Render a puzzle document to one self-contained HTML file.
// Page 1 is the puzzle, page 2 is the answer key. @page matches the paper, and a small
// inline script shrinks the text and then the grid until each page fits (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { labelsFor } from './labels.mjs';
import { layoutCrossword, layoutWordSearch, DEFAULT_DIRECTIONS } from './layout.mjs';
import { entryOf } from './validate.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d8d3;display:flex;flex-direction:column;align-items:center;gap:32px;padding:32px 16px}
.sheet{--c:calc(var(--cell)*var(--gs,1));position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  padding:calc(var(--k)*13mm);font-size:calc(var(--k)*var(--scale,1)*9.6pt);line-height:1.32;overflow-wrap:anywhere;
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 14px 36px rgba(0,0,0,.16)}
.head{flex:none;position:relative;margin-bottom:calc(var(--k)*4mm)}
.head .kicker,.head .intro{display:block}
.board{flex:none;margin:auto;position:relative;max-width:100%}
.grid{display:grid;position:relative;grid-template-columns:repeat(var(--cols),var(--c));grid-auto-rows:var(--c);width:max-content}
.cell{position:relative;display:flex;align-items:center;justify-content:center;z-index:1}
.cell .ch{font-style:normal;font-weight:inherit;font-size:calc(var(--c)*.58);line-height:1}
.cell .num{position:absolute;inset-block-start:calc(var(--c)*.06);inset-inline-start:calc(var(--c)*.1);font-style:normal;font-size:max(calc(var(--c)*.27),5.2pt);line-height:1;font-variant-numeric:lining-nums}
.mode-crossword .cell .ch{padding-top:calc(var(--c)*.1)}
.hl{position:absolute;inset:0;width:100%;height:100%;z-index:2;overflow:visible;pointer-events:none}
.hl line{stroke-linecap:round;fill:none}
.clues{flex:0 1 auto;min-height:0;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;column-gap:calc(var(--k)*9mm);align-content:start;margin-top:calc(var(--k)*5mm)}
.clues h2,.list h2{font-size:1em}
.clues ul{list-style:none}
.clues li{display:flex;gap:.55em;align-items:baseline;break-inside:avoid}
.clues li+li{margin-top:.28em}
.clues .n{flex:none;min-width:1.7em;text-align:end}
.clues .len{white-space:nowrap}
.clues .w{letter-spacing:.06em}
.list{flex:0 1 auto;min-height:0;overflow:hidden;margin-top:calc(var(--k)*5mm)}
.words{list-style:none;display:grid;grid-template-columns:repeat(var(--lc),1fr);column-gap:calc(var(--k)*6mm);row-gap:.35em}
.foot{flex:none;margin-top:calc(var(--k)*4mm)}
.pv{display:flex;flex-direction:column;align-items:center;gap:12px}
.pv .frame{overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.08),0 10px 28px rgba(0,0,0,.16)}
.pv .zoom{transform:scale(var(--s));transform-origin:0 0;width:var(--w);height:var(--h)}
.pv .sheet{box-shadow:none}
.pv figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.pv figcaption span{color:#5f6368;font-weight:400}
body.previews{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:40px}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block}
  .sheet{box-shadow:none;height:calc(var(--h) - .4mm);break-after:page}
  .sheet:last-of-type{break-after:auto}
}`;

// The engine sets the largest grid cell that fits the width. This script shrinks the grid
// until the clues fit, and only then shrinks the clue text (never below 80%). It runs again
// after web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function over(s){var b=s.querySelector('.fitbox');return (b&&b.scrollHeight>b.clientHeight+4)||s.scrollHeight>s.clientHeight+1;}
function r(x){return Math.round(x*100)/100;}
function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(s){var ok=false,ts=1,tg=1,gmin=Number(s.getAttribute('data-gmin'))||0.7;
for(var t=1;t>=0.79&&!ok;t=r(t-0.04)){for(var g=1;g>=gmin-0.001;g=r(g-0.02)){s.style.setProperty('--scale',String(t));s.style.setProperty('--gs',String(g));if(!over(s)){ok=true;ts=t;tg=g;break;}}}
if(!ok){ts=0.8;tg=gmin;s.style.setProperty('--scale',String(ts));s.style.setProperty('--gs',String(tg));bad++;}
else if(ts===1&&tg===1){for(var u=1.04;u<=1.12;u=r(u+0.04)){s.style.setProperty('--scale',String(u));if(over(s))break;ts=u;}s.style.setProperty('--scale',String(ts));}
s.setAttribute('data-scale',String(ts));s.setAttribute('data-gs',String(tg));});
document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** Build the layout for a document. A seed given here beats the one in the document. */
export function buildLayout(doc, { seed } = {}) {
  const mode = doc.mode || 'crossword';
  const entries = (doc.words || []).map(entryOf);
  const opts = { seed: seed ?? doc.seed ?? 1, lang: doc.lang || 'en' };
  if (mode === 'wordsearch') return { mode, ...layoutWordSearch(entries, { ...opts, size: doc.size, directions: doc.directions || DEFAULT_DIRECTIONS }) };
  return { mode, ...layoutCrossword(entries, opts) };
}

// ------------------------------------------------------------------ sizing

const CELL_MAX = { crossword: 13, wordsearch: 13 };
export const CELL_MIN = 5.2;

/**
 * The largest cell the page width and a sane grid height allow, in mm. The page script
 * shrinks the grid from here until the clues fit, but never below CELL_MIN (when the
 * largest cell is already smaller, the grid keeps it).
 */
function cellSize(layout, paper) {
  const k = paper.w / 210;
  const w = paper.w - 26 * k;
  const h = paper.h - 26 * k;
  const rows = layout.mode === 'crossword' ? layout.rows : layout.size;
  const cols = layout.mode === 'crossword' ? layout.cols : layout.size;
  const cell = Math.min(w / cols, (h * 0.62) / rows, CELL_MAX[layout.mode] * k);
  const gmin = Math.min(1, Math.max(0.5, (CELL_MIN * k) / cell));
  return { cell, gmin };
}

// ------------------------------------------------------------------- parts

function headHtml(doc, labels, kind) {
  const kicker = kind === 'answers' ? `<p class="kicker tag" dir="auto">${esc(labels.answers)}</p>` : doc.kicker ? `<p class="kicker" dir="auto">${esc(doc.kicker)}</p>` : '';
  const intro = kind === 'puzzle' && doc.intro ? `<p class="intro" dir="auto">${esc(doc.intro)}</p>` : '';
  return `<header class="head">${kicker}<h1 class="title" dir="auto">${esc(doc.title)}</h1>${intro}</header>`;
}

function crosswordGrid(layout, reveal) {
  const cells = layout.cells
    .flat()
    .map((c) => {
      if (!c) return '<div class="cell blk"></div>';
      return `<div class="cell let">${c.num ? `<i class="num">${c.num}</i>` : ''}${reveal ? `<b class="ch">${esc(c.ch)}</b>` : ''}</div>`;
    })
    .join('');
  return `<div class="board"><div class="grid" style="--cols:${layout.cols}">${cells}</div></div>`;
}

function wordSearchGrid(layout, reveal, rtl) {
  const hit = new Set();
  for (const p of layout.placed) for (let i = 0; i < p.len; i++) hit.add(`${p.r + p.dr * i},${p.c + p.dc * i}`);
  const cells = layout.grid
    .map((row, r) => row.map((ch, c) => `<div class="cell${reveal && hit.has(`${r},${c}`) ? ' hit' : ''}"><b class="ch">${esc(ch)}</b></div>`).join(''))
    .join('');
  let overlay = '';
  if (reveal) {
    const n = layout.size;
    const x = (c) => (rtl ? n - c - 0.5 : c + 0.5);
    const lines = layout.placed
      .map((p, i) => `<line class="hl${i % 6}" x1="${x(p.c)}" y1="${p.r + 0.5}" x2="${x(p.c + p.dc * (p.len - 1))}" y2="${p.r + p.dr * (p.len - 1) + 0.5}"/>`)
      .join('');
    overlay = `<svg class="hl" viewBox="0 0 ${n} ${n}" aria-hidden="true">${lines}</svg>`;
  }
  return `<div class="board"><div class="grid" style="--cols:${layout.size}">${overlay}${cells}</div></div>`;
}

function clueLists(layout, labels, reveal) {
  const item = (c) =>
    reveal
      ? `<li><span class="n">${c.num}</span><span class="t w" dir="auto">${esc(c.word)}</span></li>`
      : `<li><span class="n">${c.num}</span><span class="t" dir="auto">${esc(c.clue)} <span class="len">(${c.len})</span></span></li>`;
  const col = (name, list) => (list.length ? `<section class="col"><h2>${esc(name)}</h2><ul>${list.map(item).join('')}</ul></section>` : '<section class="col"></section>');
  return `<div class="clues fitbox">${col(labels.across, layout.across)}${col(labels.down, layout.down)}</div>`;
}

function wordList(layout, labels, paper) {
  const n = layout.placed.length;
  const lc = n > 30 ? 5 : n > 14 || paper.w < 150 ? 4 : 3;
  return `<section class="list fitbox"><h2>${esc(labels.words)}</h2><ul class="words" style="--lc:${lc}">${layout.placed.map((p) => `<li dir="auto">${esc(p.word)}</li>`).join('')}</ul></section>`;
}

function sheet(doc, theme, paper, layout, labels, kind, { cell, gmin }) {
  const k = (paper.w / 210).toFixed(4);
  const reveal = kind === 'answers';
  const rtl = langDir(doc.lang || 'en') === 'rtl';
  const grid = layout.mode === 'wordsearch' ? wordSearchGrid(layout, reveal, rtl) : crosswordGrid(layout, reveal);
  const below = layout.mode === 'wordsearch' ? wordList(layout, labels, paper) : clueLists(layout, labels, reveal);
  const foot = doc.footer ? `<footer class="foot" dir="auto">${esc(doc.footer)}</footer>` : '';
  return `<section class="sheet theme-${theme.id} mode-${layout.mode} kind-${kind}" data-kind="${kind}" data-gmin="${gmin.toFixed(3)}" style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${k};--cell:${cell.toFixed(3)}mm">
${headHtml(doc, labels, kind)}
${grid}
${below}
${foot}
</section>`;
}

function sheetsFor(doc, theme, paper, layout, { onlyPuzzle = false } = {}) {
  const labels = labelsFor(doc.lang || 'en', doc.labels);
  const size = cellSize(layout, paper);
  const out = [sheet(doc, theme, paper, layout, labels, 'puzzle', size)];
  if (!onlyPuzzle && doc.answers !== false) out.push(sheet(doc, theme, paper, layout, labels, 'answers', size));
  return out;
}

function page({ doc, themes, paper, body, webfonts, bodyClass = '' }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready puzzle: the puzzle page, then the answer key. */
export function renderDocument(doc, { theme, paper, webfonts = true, seed } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const layout = buildLayout(doc, { seed });
  return page({ doc, themes: [t], paper: p, body: sheetsFor(doc, t, p, layout).join('\n'), webfonts });
}

/** The three themes the preview shows by default, by puzzle type. */
export const PREVIEW_DEFAULTS = {
  crossword: ['gazette', 'soiree', 'minimal'],
  wordsearch: ['crayon', 'retro', 'minimal'],
};

/** Render the puzzle page in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes, paper, webfonts = true, seed } = {}) {
  const list = (themes || PREVIEW_DEFAULTS[doc.mode || 'crossword']).map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const layout = buildLayout(doc, { seed });
  const scale = 0.42;
  const body = list
    .map(
      (t) => `<figure class="pv" style="--s:${scale};--w:${p.w}mm;--h:${p.h}mm"><div class="frame" style="width:calc(${p.w}mm*${scale});height:calc(${p.h}mm*${scale})"><div class="zoom">${sheetsFor(doc, t, p, layout, { onlyPuzzle: true })[0]}</div></div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`,
    )
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts, bodyClass: 'previews' });
}
