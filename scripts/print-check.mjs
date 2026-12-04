// Prove the print layout: render every example in every theme on every paper (A4 and US Letter),
// print each to PDF in Chromium, and require one page for the puzzle and one for the answer key,
// with clue text and grid cells that stay readable.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderDocument } from '../skills/crossword-md/scripts/lib/render.mjs';
import { validate } from '../skills/crossword-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/crossword-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/crossword-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Page 1 is the puzzle, page 2 the answer key (one page when "answers" is false).
const expectedPages = (doc) => (doc.answers === false ? 1 : 2);
// Below this the fit script has shrunk the clue text too far to read.
const MIN_SCALE = 0.8;
// Below this a grid cell is too small to write in, in millimetres on A4 (scaled by paper width).
const MIN_CELL_MM = 5.2;
// At most this share of grid squares may be solid dark (black blocks).
const MAX_DARK = 0.2;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${path.basename(file, '.json')}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderDocument(doc, { theme, paper }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const fit = await page.evaluate(() => {
        const sheets = [...document.querySelectorAll('.sheet')];
        const k = Number(getComputedStyle(sheets[0]).getPropertyValue('--k'));
        const cell = Number(sheets[0].style.getPropertyValue('--cell').replace('mm', ''));
        // Share of grid squares drawn solid dark: a page of black blocks swamps the puzzle and the printer.
        const squares = [...document.querySelectorAll('.sheet .cell')];
        const dark = squares.filter((c) => {
          const m = getComputedStyle(c).backgroundColor.match(/[\d.]+/g);
          if (!m) return false;
          const [r, g, b, a = 1] = m.map(Number);
          return Number(a) > 0.5 && (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.35;
        });
        return {
          dark: squares.length ? dark.length / squares.length : 0,
          fit: document.documentElement.dataset.fit,
          scale: Math.min(...sheets.map((s) => Number(s.dataset.scale || 0))),
          cellMm: Math.min(...sheets.map((s) => cell * Number(s.dataset.gs || 0))) / k,
          sheets: sheets.length,
        };
      });
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const ok = pages === expectedPages(doc) && fit.sheets === pages && fit.fit === 'ok' && fit.scale >= MIN_SCALE && fit.cellMm >= MIN_CELL_MM - 0.05 && fit.dark <= MAX_DARK;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'}, fit=${fit.fit}, text=${fit.scale}, cell=${fit.cellMm.toFixed(1)}mm, dark=${Math.round(fit.dark * 100)}%`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on the expected pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
