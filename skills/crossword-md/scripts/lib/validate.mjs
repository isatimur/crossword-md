// Validate a puzzle document. Zero dependencies: this mirrors schema/crossword-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount, textDir } from './text.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { DIRECTION_IDS, normalizeWord, layoutCrossword, layoutWordSearch, autoSize, DEFAULT_DIRECTIONS } from './layout.mjs';

export const MODES = ['crossword', 'wordsearch'];
export const LIMITS = { title: 80, kicker: 60, intro: 200, footer: 100, clue: 140, label: 40, word: 24 };
export const REQUIRED = ['title', 'words'];
export const SIZE = { min: 8, max: 30 };
export const WORD_COUNT = {
  crossword: { min: 3, warn: 24, max: 50 },
  wordsearch: { min: 3, warn: 24, max: 60 },
};
export const CROSSWORD_MAX_LETTERS = 20;
const FIELDS = ['$schema', 'title', 'kicker', 'intro', 'mode', 'words', 'seed', 'size', 'directions', 'answers', 'footer', 'labels', 'theme', 'paper', 'lang'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

/** Say why a word is not letters only, so the fix is obvious. */
function whyNotLetters(word) {
  if (/\s/u.test(word)) return 'it has a space; write a multi-word answer as one word, for example NEWYORK';
  if (/\p{N}/u.test(word)) return 'it has a digit; spell the number out as letters';
  if (/\p{M}/u.test(word)) return 'it has a combining mark that cannot sit alone in one cell; use precomposed letters';
  return 'it has punctuation; remove hyphens, apostrophes and dots';
}

/** Read one entry of "words" into { word, clue }. Strings are words without a clue. */
export function entryOf(item) {
  if (typeof item === 'string') return { word: item.trim(), clue: '' };
  return { word: typeof item?.word === 'string' ? item.word.trim() : '', clue: typeof item?.clue === 'string' ? item.clue.trim() : '' };
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc, { layout = true } = {}) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.title !== 'string' || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'kicker', 'intro', 'footer', 'theme', 'paper', 'lang', 'mode']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const key of ['title', 'kicker', 'intro', 'footer']) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > LIMITS[key]) {
      errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${LIMITS[key]}`);
    }
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.mode === 'string' && !MODES.includes(doc.mode)) errors.push(`"mode" is "${doc.mode}"; use one of: ${MODES.join(', ')}`);
  const langOk = typeof doc.lang !== 'string' || LANG.test(doc.lang);
  if (!langOk) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.seed !== undefined && !(Number.isInteger(doc.seed) && doc.seed >= 0 && doc.seed <= 4294967295)) errors.push('"seed" must be a whole number from 0 to 4294967295');
  if (doc.answers !== undefined && typeof doc.answers !== 'boolean') errors.push('"answers" must be true or false');
  if (doc.labels !== undefined) {
    if (!doc.labels || typeof doc.labels !== 'object' || Array.isArray(doc.labels)) errors.push(`"labels" must be an object with any of: ${LABEL_KEYS.join(', ')}`);
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > LIMITS.label) errors.push(`label "${k}" must be text of at most ${LIMITS.label} characters`);
      }
    }
  }
  const mode = MODES.includes(doc.mode) ? doc.mode : 'crossword';
  if (mode === 'crossword' && doc.size !== undefined) warnings.push('"size" only applies to word searches; the crossword sizes itself');
  if (mode === 'crossword' && doc.directions !== undefined) warnings.push('"directions" only applies to word searches');
  if (doc.size !== undefined && !(Number.isInteger(doc.size) && doc.size >= SIZE.min && doc.size <= SIZE.max)) errors.push(`"size" must be a whole number from ${SIZE.min} to ${SIZE.max}`);
  let directions = DEFAULT_DIRECTIONS;
  if (doc.directions !== undefined) {
    if (!Array.isArray(doc.directions) || !doc.directions.length) errors.push(`"directions" must be a list with at least one of: ${DIRECTION_IDS.join(', ')}`);
    else {
      const bad = doc.directions.filter((d) => !DIRECTION_IDS.includes(d));
      if (bad.length) errors.push(`"directions" has ${bad.map((d) => JSON.stringify(d)).join(', ')}; use: ${DIRECTION_IDS.join(', ')}`);
      else if (new Set(doc.directions).size !== doc.directions.length) errors.push('"directions" lists the same direction twice');
      else directions = doc.directions;
    }
  }

  // The words.
  const entries = [];
  const count = WORD_COUNT[mode];
  if (!Array.isArray(doc.words)) {
    errors.push('"words" is required and must be a list of { "word", "clue" }');
  } else {
    if (doc.words.length < count.min) errors.push(`"words" has ${doc.words.length} word${doc.words.length === 1 ? '' : 's'}; a ${mode === 'wordsearch' ? 'word search' : 'crossword'} needs at least ${count.min}`);
    if (doc.words.length > count.max) errors.push(`"words" has ${doc.words.length} words; the limit is ${count.max}. Split them into two puzzles.`);
    else if (doc.words.length > count.warn) warnings.push(`"words" has ${doc.words.length} words; more than ${count.warn} makes a crowded page and the text shrinks. Consider two puzzles.`);
    const seen = new Map();
    const lang = langOk && doc.lang ? doc.lang : 'en';
    doc.words.forEach((item, i) => {
      const at = `words[${i}]`;
      if (typeof item !== 'string' && (!item || typeof item !== 'object' || Array.isArray(item))) {
        errors.push(`${at} must be a word or { "word", "clue" }`);
        return;
      }
      if (typeof item === 'object') {
        for (const k of Object.keys(item)) if (!['word', 'clue'].includes(k)) errors.push(`${at}: unknown field "${k}" (allowed: word, clue)`);
        if (item.clue !== undefined && typeof item.clue !== 'string') errors.push(`${at}: "clue" must be text`);
      }
      const { word, clue } = entryOf(item);
      if (!word) {
        errors.push(`${at}: "word" is required`);
        return;
      }
      if (!/^\p{L}+$/u.test(word.normalize('NFC'))) {
        errors.push(`${at}: "${word}" must be letters only; ${whyNotLetters(word)}`);
        return;
      }
      const cells = normalizeWord(word, lang);
      if (cells.length < 2) errors.push(`${at}: "${word}" has one letter; a word needs at least 2`);
      if (cells.length > LIMITS.word) errors.push(`${at}: "${word}" has ${cells.length} letters; the limit is ${LIMITS.word}`);
      else if (mode === 'crossword' && cells.length > CROSSWORD_MAX_LETTERS) errors.push(`${at}: "${word}" has ${cells.length} letters; a crossword word can have at most ${CROSSWORD_MAX_LETTERS}`);
      if (mode === 'wordsearch' && doc.size && cells.length > doc.size) errors.push(`${at}: "${word}" has ${cells.length} letters and does not fit "size": ${doc.size}`);
      const joined = cells.join('');
      if (seen.has(joined)) errors.push(`${at}: "${word}" repeats words[${seen.get(joined)}]`);
      else seen.set(joined, i);
      if (mode === 'crossword' && !clue) errors.push(`${at}: "${word}" needs a "clue"`);
      if (clue && charCount(clue) > LIMITS.clue) errors.push(`${at}: the clue for "${word}" has ${charCount(clue)} characters; the limit is ${LIMITS.clue}`);
      entries.push({ word, clue, joined });
    });
    if (mode === 'wordsearch' && doc.words.some((w) => entryOf(w).clue)) warnings.push('word searches do not print clues; the "clue" fields are ignored');
    if (mode === 'wordsearch' && !doc.size) {
      const sized = entries.filter((e) => e.joined);
      if (sized.length && autoSize(sized.map((e) => [...e.joined])) >= 30 && sized.length > 40) warnings.push('this word search needs the largest grid; the letters get small');
    }
    for (const a of entries) for (const b of entries) {
      if (a !== b && a.joined.length < b.joined.length && b.joined.includes(a.joined)) {
        warnings.push(`"${a.word}" sits inside "${b.word}", so it may be found twice`);
        break;
      }
    }
    const scripts = new Set(entries.flatMap((e) => [...e.joined].map((ch) => (/\p{Script=Latin}/u.test(ch) ? 'Latin' : /\p{Script=Cyrillic}/u.test(ch) ? 'Cyrillic' : /\p{Script=Greek}/u.test(ch) ? 'Greek' : /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(ch) ? 'right-to-left' : 'other'))));
    if (scripts.size > 1) warnings.push(`the words mix scripts (${[...scripts].join(', ')}); a crossword cannot cross them`);
    const rtlWords = entries.some((e) => textDir(e.word) === 'rtl');
    if (rtlWords && !(doc.lang && ['ar', 'he', 'fa', 'ur'].includes(String(doc.lang).split('-')[0].toLowerCase()))) warnings.push('the words are right to left; set "lang" to "ar", "he", "fa" or "ur" so the grid reads right to left');
  }

  // Try the layout: report words that cannot be placed.
  if (layout && !errors.length) {
    const lang = doc.lang || 'en';
    const seed = doc.seed ?? 1;
    if (mode === 'crossword') {
      const l = layoutCrossword(entries, { seed, lang });
      if (l.unplaced.length) warnings.push(`could not place ${l.unplaced.length} word${l.unplaced.length === 1 ? '' : 's'}: ${l.unplaced.map((u) => u.word).join(', ')}. They share no letters with the others. Change a word or try another "seed".`);
    } else {
      const l = layoutWordSearch(entries, { seed, lang, size: doc.size, directions });
      if (l.unplaced.length) warnings.push(`could not place ${l.unplaced.length} word${l.unplaced.length === 1 ? '' : 's'}: ${l.unplaced.map((u) => u.word).join(', ')}. Raise "size" or allow more "directions".`);
    }
  }
  return { errors, warnings };
}
