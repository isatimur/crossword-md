// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/crossword-md/scripts/crossword-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'crossword-md.mjs');
const ENGINE = path.join(root, 'skills', 'crossword-md', 'scripts', 'crossword-md.mjs');
const ex = (name) => path.join(root, 'examples', name);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'crossword-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const good = { title: 'T', words: [{ word: 'ROSE', clue: 'a' }, { word: 'TULIPS', clue: 'b' }, { word: 'LILAC', clue: 'c' }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /--seed/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', ex('book-club.json')]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', words: ['A B', 'CD', 'EF'], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /6 problems/);
  assert.match(bad.stderr, /has a space/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(good))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints warnings to stderr and still exits 0', () => {
  const r = run(['validate', write('stuck.json', { ...good, words: [...good.words, { word: 'QQQ', clue: 'x' }] })]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: could not place 1 word: QQQ/);
});

test('render writes the HTML file; theme, paper and seed flags apply', () => {
  const out = path.join(tmp, 'out', 'puzzle.html');
  const r = run(['render', ex('book-club.json'), '--theme', 'retro', '--paper', 'letter', '--seed', '7', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /crossword, 13 of 13 words placed/);
  assert.match(r.stdout, /seed 7, theme retro, paper US Letter, 2 pages/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-retro /);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  const again = path.join(tmp, 'out', 'again.html');
  run(['render', ex('book-club.json'), '--theme', 'retro', '--paper', 'letter', '--seed', '7', '--out', again]);
  assert.equal(fs.readFileSync(again, 'utf8'), html, 'the same seed gives the same file');
});

test('render of a word search reports the grid; "answers": false reports one page', () => {
  const r = run(['render', write('one.json', { title: 'T', mode: 'wordsearch', words: ['ROSE', 'TULIP', 'LILAC'], answers: false }), '--out', path.join(tmp, 'one.html')]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /wordsearch, 3 of 3 words placed, grid 10x10/);
  assert.match(r.stdout, /1 page\n/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', good);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('every example renders from the CLI', () => {
  for (const f of fs.readdirSync(path.join(root, 'examples')).filter((x) => x.endsWith('.json'))) {
    const r = run(['render', ex(f), '--out', path.join(tmp, `${f}.html`)]);
    assert.equal(r.status, 0, `${f}: ${r.stderr}`);
  }
});

test('preview renders the chosen themes, or three by default', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', ex('book-club.json'), '--themes', 'gazette,minimal', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  assert.equal(run(['preview', ex('kids-animals.json'), '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  assert.equal(run(['preview', ex('kids-animals.json'), '--themes', 'all', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 5);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', ex('book-club.json'), '--theme', 'neon']).status, 2);
  assert.equal(run(['render', ex('book-club.json'), '--paper']).status, 2);
  assert.equal(run(['render', ex('book-club.json'), '--seed', 'abc']).status, 2);
  assert.equal(run(['preview', ex('book-club.json'), '--themes', 'gazette,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
