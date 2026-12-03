// Engine tests: validation, layout, rendering, direction, labels, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, WORD_COUNT, SIZE } from '../skills/crossword-md/scripts/lib/validate.mjs';
import { renderDocument, renderPreview, buildLayout } from '../skills/crossword-md/scripts/lib/render.mjs';
import { layoutCrossword, layoutWordSearch, DIRECTION_IDS, DIRECTIONS, fillPool } from '../skills/crossword-md/scripts/lib/layout.mjs';
import { textDir, langDir, esc } from '../skills/crossword-md/scripts/lib/text.mjs';
import { labelsFor } from '../skills/crossword-md/scripts/lib/labels.mjs';
import { PAPERS, PAPER_IDS } from '../skills/crossword-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/crossword-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const cw = {
  title: 'Garden',
  words: [
    { word: 'ROSE', clue: 'A thorny flower' },
    { word: 'TULIP', clue: 'Spring bulb' },
    { word: 'LILAC', clue: 'Purple shrub' },
    { word: 'PEONY', clue: 'Big pink bloom' },
    { word: 'DAISY', clue: 'Lawn weed with a white petal ring' },
  ],
};
const ws = { title: 'Fruit', mode: 'wordsearch', words: ['APPLE', 'PEAR', 'PLUM', 'GRAPE'] };

test('there are at least five examples, and every one is valid without warnings about placement', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) {
    const { errors, warnings } = validate(load(f));
    assert.deepEqual(errors, [], f);
    assert.deepEqual(warnings.filter((w) => /could not place/.test(w)), [], f);
  }
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(cw), { errors: [], warnings: [] });
  assert.match(validate({ words: cw.words }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"words" is required/);
  assert.match(validate({ ...cw, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...cw, title: 'x'.repeat(LIMITS.title + 1) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...cw, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...cw, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...cw, mode: 'sudoku' }).errors.join(), /"mode" is "sudoku"/);
  assert.match(validate({ ...cw, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...cw, footer: 5 }).errors.join(), /"footer" must be text/);
  assert.match(validate({ ...cw, seed: 1.5 }).errors.join(), /"seed"/);
  assert.match(validate({ ...cw, answers: 'yes' }).errors.join(), /"answers"/);
  assert.match(validate({ ...cw, labels: { across: 'A', up: 'B' } }).errors.join(), /unknown label "up"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: words must be letters only, with a fix in the message', () => {
  const bad = (word) => validate({ ...cw, words: [...cw.words, { word, clue: 'x' }] }).errors.join();
  assert.match(bad('NEW YORK'), /has a space; write a multi-word answer as one word/);
  assert.match(bad('R2D2'), /has a digit/);
  assert.match(bad("DON'T"), /has punctuation/);
  assert.match(bad('Ice-cream'), /has punctuation/);
  assert.match(bad('A'), /has one letter/);
  assert.match(bad('ROSE'), /repeats words\[0\]/);
  assert.match(bad('rose'), /repeats words\[0\]/);
  assert.match(bad('X'.repeat(21)), /at most 20/);
  assert.deepEqual(validate({ ...cw, words: [...cw.words, { word: 'Café', clue: 'A coffee place' }, { word: 'ЗАЯЦ', clue: 'x' }] }).errors, []);
});

test('validate: a crossword needs clues; a word search ignores them', () => {
  assert.match(validate({ ...cw, words: [...cw.words, { word: 'ASTER' }] }).errors.join(), /"ASTER" needs a "clue"/);
  assert.match(validate({ ...cw, words: [...cw.words, { word: 'ASTER', clue: 'x'.repeat(141) }] }).errors.join(), /clue for "ASTER" has 141 characters/);
  assert.deepEqual(validate(ws), { errors: [], warnings: [] });
  assert.match(validate({ ...ws, words: [{ word: 'APPLE', clue: 'red' }, 'PEAR', 'PLUM'] }).warnings.join(), /ignored/);
  assert.match(validate({ ...cw, words: [{ word: 'ROSE', clue: 'x' }] }).errors.join(), /needs at least 3/);
});

test('validate: too many words warns, far too many fails', () => {
  const many = (n) => Array.from({ length: n }, (_, i) => ({ word: 'W' + String.fromCharCode(65 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26)), clue: 'c' }));
  const warn = validate({ ...cw, words: many(WORD_COUNT.crossword.warn + 1) }, { layout: false });
  assert.match(warn.warnings.join(), /crowded page/);
  assert.deepEqual(warn.errors, []);
  assert.match(validate({ ...cw, words: many(WORD_COUNT.crossword.max + 1) }, { layout: false }).errors.join(), /the limit is 50/);
});

test('validate: word search size and directions', () => {
  assert.match(validate({ ...ws, size: 7 }).errors.join(), /"size" must be a whole number from 8 to 30/);
  assert.match(validate({ ...ws, size: SIZE.max + 1 }).errors.join(), /"size"/);
  assert.match(validate({ ...ws, directions: [] }).errors.join(), /"directions" must be a list/);
  assert.match(validate({ ...ws, directions: ['north'] }).errors.join(), /"north"/);
  assert.match(validate({ ...ws, directions: ['right', 'right'] }).errors.join(), /twice/);
  assert.match(validate({ ...ws, words: ['EXTRAORDINARY', 'PEAR', 'PLUM'], size: 10 }).errors.join(), /does not fit "size": 10/);
  assert.match(validate({ ...cw, size: 12 }).warnings.join(), /only applies to word searches/);
});

test('validate: words that cannot cross are reported as a warning, with the fix', () => {
  const r = validate({ title: 'T', words: [{ word: 'ROSE', clue: 'a' }, { word: 'TULIPS', clue: 'b' }, { word: 'ZZZZ', clue: 'c' }] });
  assert.deepEqual(r.errors, []);
  assert.match(r.warnings.join(), /could not place 1 word: ZZZZ.*another "seed"/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/crossword-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/crossword-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/crossword-md.schema.json to skills/crossword-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.mode.enum, ['crossword', 'wordsearch']);
  assert.deepEqual(schema.properties.directions.items.enum, DIRECTION_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const k of ['title', 'kicker', 'intro', 'footer']) assert.equal(schema.properties[k].maxLength, LIMITS[k], k);
  assert.equal(schema.properties.words.items.oneOf[1].properties.clue.maxLength, LIMITS.clue);
  assert.equal(schema.properties.words.maxItems, WORD_COUNT.wordsearch.max);
  assert.equal(schema.properties.size.minimum, SIZE.min);
  assert.equal(schema.properties.size.maximum, SIZE.max);
});

// ------------------------------------------------------------------ layout

/** Every run of two or more letters in the grid must be a placed word. */
function runs(cells) {
  const found = [];
  const rows = cells.length;
  const cols = cells[0].length;
  for (let r = 0; r < rows; r++) {
    let run = '';
    for (let c = 0; c <= cols; c++) {
      const cell = c < cols ? cells[r][c] : null;
      if (cell) run += cell.ch;
      else {
        if (run.length > 1) found.push(run);
        run = '';
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    let run = '';
    for (let r = 0; r <= rows; r++) {
      const cell = r < rows ? cells[r][c] : null;
      if (cell) run += cell.ch;
      else {
        if (run.length > 1) found.push(run);
        run = '';
      }
    }
  }
  return found.sort();
}

test('crossword layout: every word is placed, crosses, and no stray runs appear', () => {
  for (const f of examples.filter((x) => load(x).mode !== 'wordsearch')) {
    const doc = load(f);
    const l = layoutCrossword(doc.words, { seed: doc.seed ?? 1, lang: doc.lang });
    assert.equal(l.unplaced.length, 0, f);
    const placed = [...l.across, ...l.down];
    assert.equal(placed.length, doc.words.length, f);
    assert.deepEqual(runs(l.cells), placed.map((p) => p.word).sort(), `${f}: the letter runs equal the placed words`);
    for (const p of placed) {
      for (let i = 0; i < p.len; i++) {
        const cell = p.dir === 'across' ? l.cells[p.r][p.c + i] : l.cells[p.r + i][p.c];
        assert.equal(cell.ch, [...p.word][i]);
      }
    }
    // Numbers run in reading order and are unique.
    const nums = [];
    l.cells.flat().forEach((c) => c && c.num && nums.push(c.num));
    assert.deepEqual(nums, nums.map((_, i) => i + 1), `${f}: numbering`);
    for (const p of placed) assert.equal(l.cells[p.r][p.c].num, p.num);
  }
});

test('crossword layout: same seed, same puzzle; another seed, another layout', () => {
  const doc = load('book-club.json');
  const a = JSON.stringify(layoutCrossword(doc.words, { seed: 9 }));
  assert.equal(JSON.stringify(layoutCrossword(doc.words, { seed: 9 })), a);
  const others = [1, 2, 3, 4, 5].map((s) => JSON.stringify(layoutCrossword(doc.words, { seed: s })));
  assert.ok(new Set(others).size > 1, 'seeds change the layout');
});

test('crossword layout reports words it could not place, and still places the rest', () => {
  const l = layoutCrossword([{ word: 'ROSE', clue: 'a' }, { word: 'TULIPS', clue: 'b' }, { word: 'QQQ', clue: 'c' }], { seed: 1 });
  assert.deepEqual(l.unplaced.map((u) => u.word), ['QQQ']);
  assert.equal(l.across.length + l.down.length, 2);
});

test('word search layout: words read where the layout says, only in the allowed directions', () => {
  for (const f of examples.filter((x) => load(x).mode === 'wordsearch')) {
    const doc = load(f);
    const dirs = doc.directions || ['right', 'down', 'down-right'];
    const l = layoutWordSearch(doc.words.map((w) => (typeof w === 'string' ? { word: w } : w)), { seed: doc.seed ?? 1, lang: doc.lang, size: doc.size, directions: dirs });
    assert.equal(l.unplaced.length, 0, f);
    assert.equal(l.placed.length, doc.words.length, f);
    const allowed = dirs.map((d) => DIRECTIONS[d].join());
    for (const p of l.placed) {
      assert.ok(allowed.includes(`${p.dr},${p.dc}`), `${f}: ${p.word} runs in an allowed direction`);
      const read = [...Array(p.len)].map((_, i) => l.grid[p.r + p.dr * i][p.c + p.dc * i]).join('');
      assert.equal(read, p.word, f);
    }
    assert.ok(l.grid.every((row) => row.length === l.size && row.every((ch) => ch)), `${f}: no empty cells`);
    assert.deepEqual(JSON.stringify(layoutWordSearch(doc.words.map((w) => (typeof w === 'string' ? { word: w } : w)), { seed: doc.seed ?? 1, lang: doc.lang, size: doc.size, directions: dirs })), JSON.stringify(l), `${f}: deterministic`);
  }
});

test('word search fill uses the alphabet of the words: Cyrillic stays Cyrillic', () => {
  const doc = load('russian-forest.json');
  const l = layoutWordSearch(doc.words, { seed: 1, lang: 'ru' });
  assert.ok(l.grid.flat().every((ch) => /\p{Script=Cyrillic}/u.test(ch)));
  assert.ok(fillPool([[...'ARTE']]).every((ch) => /[A-Z]/.test(ch)));
});

test('word search reports words that do not fit', () => {
  const l = layoutWordSearch([{ word: 'ABCDEFGHIJKL' }, { word: 'ABCDEFGHIJKM' }], { seed: 1, size: 8 });
  assert.equal(l.unplaced.length, 2);
});

test('word search: unplaced words reach validate as a warning', () => {
  // Twelve 8-letter words in an 8 by 8 grid that only allows "right": eight rows hold eight words.
  const doc = { title: 'T', mode: 'wordsearch', size: 8, directions: ['right'], words: Array.from({ length: 12 }, (_, i) => `ABCDEFG${String.fromCharCode(65 + i)}`) };
  const r = validate(doc);
  assert.deepEqual(r.errors, []);
  assert.match(r.warnings.join(), /could not place \d+ words?/);
});

// ------------------------------------------------------------------ render

test('render: puzzle then answer key, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      for (const doc of [cw, ws]) {
        const html = renderDocument(doc, { theme, paper });
        const p = PAPERS[paper];
        assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
        assert.equal((html.match(/<section class="sheet /g) || []).length, 2);
        assert.match(html, /data-kind="puzzle"/);
        assert.match(html, /data-kind="answers"/);
        assert.match(html, new RegExp(`theme-${theme}`));
        assert.match(html, /data-fit="pending"/);
        assert.match(html, new RegExp(`<title>${doc.title}</title>`));
      }
    }
  }
});

test('render: "answers": false prints one page; the puzzle page never shows the solution', () => {
  const one = renderDocument({ ...cw, answers: false });
  assert.equal((one.match(/<section class="sheet /g) || []).length, 1);
  const puzzle = renderDocument(cw).split('data-kind="answers"')[0];
  assert.doesNotMatch(puzzle, /class="ch"/, 'no letters in the crossword puzzle grid');
  assert.match(renderDocument(cw), /class="ch"/);
});

test('render: crossword has numbered cells, clues, lengths; word search has a list and highlight lines', () => {
  const c = renderDocument(cw);
  assert.match(c, /<h2>Across<\/h2>/);
  assert.match(c, /<h2>Down<\/h2>/);
  assert.match(c, /<i class="num">1<\/i>/);
  assert.match(c, /\(5\)/);
  assert.match(c, /<h2>Answer key|class="kicker tag" dir="auto">Answer key/);
  const w = renderDocument(ws);
  assert.match(w, /<h2>Find these words<\/h2>/);
  assert.equal((w.match(/<line class="hl\d"/g) || []).length, 4);
  assert.equal((renderDocument(ws, { seed: 5 }).match(/class="cell"/g) || []).length > 0, true);
});

test('render: options override the document; unknown theme throws; webfonts can be off', () => {
  assert.match(renderDocument({ ...cw, theme: 'retro' }), /theme-retro/);
  assert.match(renderDocument({ ...cw, theme: 'retro' }, { theme: 'minimal' }), /class="sheet theme-minimal /);
  assert.throws(() => renderDocument(cw, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderDocument(cw, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderDocument(cw, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderDocument(cw), /fonts\.googleapis/);
});

test('render: a seed option changes the layout and is deterministic', () => {
  const doc = load('book-club.json');
  assert.equal(renderDocument(doc, { seed: 3, webfonts: false }), renderDocument(doc, { seed: 3, webfonts: false }));
  const set = new Set([1, 2, 3, 4].map((s) => renderDocument(doc, { seed: s, webfonts: false })));
  assert.ok(set.size > 1);
  assert.equal(buildLayout(doc, { seed: 7 }).seed, 7);
});

test('preview: three themes by default (by puzzle type), or the ones asked for', () => {
  const count = (html) => (html.match(/<figure class="pv"/g) || []).length;
  assert.equal(count(renderPreview(cw)), 3);
  assert.match(renderPreview(cw), /gazette <span>/);
  assert.match(renderPreview(ws), /crayon <span>/);
  assert.equal(count(renderPreview(cw, { themes: THEME_IDS })), THEME_IDS.length);
  assert.equal(count(renderPreview(cw, { themes: ['retro'] })), 1);
  assert.equal((renderPreview(cw).match(/data-kind="answers"/g) || []).length, 0, 'previews show the puzzle page only');
});

test('right-to-left, Cyrillic and other scripts', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = load('arabic-fruit.json');
  assert.deepEqual(validate(ar).errors, []);
  const arHtml = renderDocument(ar);
  assert.match(arHtml, /<html lang="ar" dir="rtl"/);
  assert.match(arHtml, /ابحث عن الفواكه/);
  assert.match(arHtml, /<h2>ابحث عن هذه الكلمات<\/h2>/, 'built-in Arabic labels');
  const ru = renderDocument(load('russian-forest.json'));
  assert.match(ru, /<html lang="ru" dir="ltr"/);
  assert.match(ru, /<h2>Найдите слова<\/h2>/);
  assert.match(ru, /МЕДВЕДЬ/);
  const jp = { title: '言葉探し', mode: 'wordsearch', words: ['さくら', 'ねこ', 'うみ', 'そら'], lang: 'ja' };
  assert.deepEqual(validate(jp).errors, []);
  assert.match(renderDocument(jp), /さくら/);
  // An Arabic crossword also lays out, reading right to left.
  const arCw = { title: 'كلمات', lang: 'ar', words: [{ word: 'قمر', clue: 'ينير الليل' }, { word: 'نجم', clue: 'نقطة مضيئة' }, { word: 'شمس', clue: 'نجمنا' }] };
  assert.deepEqual(validate(arCw).errors, []);
  assert.match(renderDocument(arCw), /dir="rtl"/);
});

test('words in a right-to-left script without a matching "lang" get a warning', () => {
  const w = validate({ title: 'T', mode: 'wordsearch', words: ['تفاح', 'موز', 'عنب'] }).warnings.join();
  assert.match(w, /set "lang" to "ar"/);
});

test('labels: built in for ten languages, with overrides', () => {
  assert.equal(labelsFor('en').across, 'Across');
  assert.equal(labelsFor('ru-RU').down, 'По вертикали');
  assert.equal(labelsFor('xx').answers, 'Answer key');
  assert.equal(labelsFor('de', { answers: 'Lösung' }).answers, 'Lösung');
  assert.equal(esc('<b>'), '&lt;b&gt;');
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
