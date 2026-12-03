// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme, paper and mode;
//   2. a seeded property test with random hostile text (replay with the seed).
// Words must be letters only, so validation stops markup there; the clue, title, kicker,
// intro, footer, lang and labels are the free-text doors.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument, renderPreview } from '../skills/crossword-md/scripts/lib/render.mjs';
import { validate } from '../skills/crossword-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/crossword-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/crossword-md/scripts/lib/papers.mjs';
import { rng } from '../skills/crossword-md/scripts/lib/layout.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const FIELDS = ['title', 'kicker', 'intro', 'footer'];
const WORDS = ['ROSE', 'TULIP', 'LILAC', 'PEONY'];
const crossword = (clue) => ({ title: 'T', words: WORDS.map((word) => ({ word, clue })) });
const wordsearch = () => ({ title: 'T', mode: 'wordsearch', words: WORDS });

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|object|embed|a)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b\s+[^>]*on[a-z]+=/i, `${label}: injected <b> handler`);
  assert.doesNotMatch(html, /<svg\b[^>]*\sonload/i, `${label}: injected svg`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every text field, theme, paper and mode are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of FIELDS) {
      for (const base of [crossword('A clue'), wordsearch()]) {
        const doc = { ...base, [field]: attack };
        for (const theme of THEME_IDS) {
          for (const paper of PAPER_IDS) assertSafe(renderDocument(doc, { theme, paper }), `${field}/${theme}/${paper}: ${attack}`);
        }
      }
    }
  }
});

test('attack strings in clues and labels are escaped', () => {
  for (const attack of ATTACKS) {
    for (const theme of THEME_IDS) {
      assertSafe(renderDocument(crossword(attack), { theme }), `clue/${theme}: ${attack}`);
      assertSafe(renderDocument({ ...crossword('c'), labels: { across: attack, down: attack, answers: attack, words: attack } }, { theme }), `labels/${theme}: ${attack}`);
      assertSafe(renderDocument({ ...wordsearch(), labels: { words: attack, answers: attack } }, { theme }), `labels/${theme}: ${attack}`);
    }
  }
});

test('words with markup are rejected by validation before they can render', () => {
  for (const attack of ATTACKS) {
    const { errors } = validate({ title: 'T', words: [{ word: attack, clue: 'c' }, ...WORDS.map((word) => ({ word, clue: 'c' }))] });
    assert.ok(errors.some((e) => /letters only/.test(e)), attack);
  }
});

test('even when a word slips past validation, it is escaped', () => {
  const doc = { title: 'T', mode: 'wordsearch', words: ['<b>ONE', 'TWO"X', 'THR&EE'], size: 12 };
  assertSafe(renderDocument(doc), 'word');
  assertSafe(renderDocument({ title: 'T', words: ['<img src=x onerror=alert(1)>', 'TWO', 'THREE'].map((word) => ({ word, clue: 'c' })) }), 'word crossword');
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderDocument(crossword('c'), {});
  assert.doesNotMatch(html, /onload/);
  const evil = renderDocument({ ...crossword('c'), lang: 'en" onload="alert(1)' });
  assert.match(evil, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(evil, 'lang');
  assert.ok(validate({ ...crossword('c'), lang: 'en" onload="alert(1)' }).errors.some((e) => /"lang"/.test(e)));
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ ...crossword(ATTACKS[1]), title: ATTACKS[0], kicker: ATTACKS[2], footer: ATTACKS[3], intro: ATTACKS[4] }, { themes: THEME_IDS }), 'preview');
});

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 250;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(10),
      kicker: text(6),
      intro: text(12),
      footer: text(8),
      mode: i % 2 ? 'wordsearch' : 'crossword',
      words: WORDS.map((word) => ({ word, clue: text(14) })),
      labels: { across: text(4), words: text(4) },
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderDocument(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
