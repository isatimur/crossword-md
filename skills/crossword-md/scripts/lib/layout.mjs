// Puzzle layout. Deterministic: the same words and seed give the same puzzle.
//   layoutCrossword  greedy placement with crossings, many seeded attempts, best one wins
//   layoutWordSearch seeded placement in the chosen directions, seeded letter fill
// Both report the words they could not place.

/** mulberry32: small, fast, deterministic. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Upper-case a word the way its language does, as an array of letters. */
export function normalizeWord(raw, lang = 'en') {
  const text = String(raw ?? '').normalize('NFC').trim();
  let upper;
  try {
    upper = text.toLocaleUpperCase(lang);
  } catch {
    upper = text.toUpperCase();
  }
  return [...upper.normalize('NFC')];
}

// ---------------------------------------------------------------- crossword

const key = (r, c) => `${r},${c}`;

/** One attempt: place as many words as possible. Returns the placements and the leftovers. */
function attempt(entries, rand) {
  const order = entries
    .map((e) => ({ e, k: e.cells.length + rand() * 3 }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.e);
  const grid = new Map(); // "r,c" -> { ch, across: id, down: id }
  const placed = [];
  const bounds = { r0: 0, r1: 0, c0: 0, c1: 0 };

  const put = (entry, r, c, dir) => {
    const [dr, dc] = dir === 'across' ? [0, 1] : [1, 0];
    entry.cells.forEach((ch, i) => {
      const k = key(r + dr * i, c + dc * i);
      const cell = grid.get(k) || { ch };
      cell[dir] = entry.id;
      grid.set(k, cell);
    });
    const r2 = r + dr * (entry.cells.length - 1);
    const c2 = c + dc * (entry.cells.length - 1);
    if (!placed.length) Object.assign(bounds, { r0: r, r1: r2, c0: c, c1: c2 });
    else Object.assign(bounds, { r0: Math.min(bounds.r0, r), r1: Math.max(bounds.r1, r2), c0: Math.min(bounds.c0, c), c1: Math.max(bounds.c1, c2) });
    placed.push({ entry, r, c, dir });
  };

  // Check one placement. Returns the number of crossings, or -1 when the word does not fit.
  const crossings = (cells, r, c, dir) => {
    const [dr, dc] = dir === 'across' ? [0, 1] : [1, 0];
    if (grid.has(key(r - dr, c - dc)) || grid.has(key(r + dr * cells.length, c + dc * cells.length))) return -1;
    let n = 0;
    for (let i = 0; i < cells.length; i++) {
      const rr = r + dr * i;
      const cc = c + dc * i;
      const there = grid.get(key(rr, cc));
      if (there) {
        if (there.ch !== cells[i] || there[dir] !== undefined) return -1;
        n++;
      } else if (grid.has(key(rr + dc, cc + dr)) || grid.has(key(rr - dc, cc - dr))) return -1;
    }
    return n;
  };

  const first = order[0];
  put(first, 0, 0, 'across');
  let pending = order.slice(1);
  let progress = true;
  while (pending.length && progress) {
    progress = false;
    const next = [];
    for (const entry of pending) {
      let best = null;
      const seen = new Set();
      for (const p of placed) {
        const dir = p.dir === 'across' ? 'down' : 'across';
        for (let j = 0; j < p.entry.cells.length; j++) {
          for (let i = 0; i < entry.cells.length; i++) {
            if (entry.cells[i] !== p.entry.cells[j]) continue;
            const r = p.dir === 'across' ? p.r - i : p.r + j;
            const c = p.dir === 'across' ? p.c + j : p.c - i;
            const id = `${r},${c},${dir}`;
            if (seen.has(id)) continue;
            seen.add(id);
            const n = crossings(entry.cells, r, c, dir);
            if (n < 1) continue;
            const r2 = dir === 'down' ? r + entry.cells.length - 1 : r;
            const c2 = dir === 'across' ? c + entry.cells.length - 1 : c;
            const h = Math.max(bounds.r1, r2) - Math.min(bounds.r0, r) + 1;
            const w = Math.max(bounds.c1, c2) - Math.min(bounds.c0, c) + 1;
            const score = n * 10 - h * w * 0.45 - Math.abs(h - w) * 2 + rand() * 3;
            if (!best || score > best.score) best = { r, c, dir, score };
          }
        }
      }
      if (best) {
        put(entry, best.r, best.c, best.dir);
        progress = true;
      } else next.push(entry);
    }
    pending = next;
  }
  const rows = bounds.r1 - bounds.r0 + 1;
  const cols = bounds.c1 - bounds.c0 + 1;
  let links = 0;
  for (const cell of grid.values()) if (cell.across !== undefined && cell.down !== undefined) links++;
  const quality = placed.length * 1000 + links * 14 - rows * cols * 2 - Math.abs(rows - cols) * 5;
  return { placed, leftover: pending, rows, cols, r0: bounds.r0, c0: bounds.c0, quality };
}

/**
 * Lay out a crossword.
 * entries: [{ word, clue }] with word already validated (letters only).
 * Returns { rows, cols, cells, across, down, unplaced, seed }.
 */
export function layoutCrossword(entries, { seed = 1, lang = 'en', attempts = 300 } = {}) {
  const items = entries.map((e, id) => ({ id, word: e.word, clue: e.clue ?? '', cells: normalizeWord(e.word, lang) }));
  if (!items.length) return { rows: 0, cols: 0, cells: [], across: [], down: [], unplaced: [], seed };
  const rand = rng(seed);
  let best = null;
  for (let i = 0; i < attempts; i++) {
    const a = attempt(items, rand);
    if (!best || a.quality > best.quality) best = a;
    if (!a.leftover.length && i >= attempts / 2 && best.quality === a.quality) break;
  }
  const { rows, cols, r0, c0 } = best;
  const cells = Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));
  const starts = new Map(); // "r,c" -> { across, down }
  for (const p of best.placed) {
    const [dr, dc] = p.dir === 'across' ? [0, 1] : [1, 0];
    const r = p.r - r0;
    const c = p.c - c0;
    p.entry.cells.forEach((ch, i) => {
      cells[r + dr * i][c + dc * i] = { ch, num: 0 };
    });
    const s = starts.get(key(r, c)) || {};
    s[p.dir] = p;
    starts.set(key(r, c), s);
  }
  let n = 0;
  const across = [];
  const down = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const s = starts.get(key(r, c));
      if (!s) continue;
      n++;
      cells[r][c].num = n;
      for (const [dir, list] of [['across', across], ['down', down]]) {
        const p = s[dir];
        if (p) list.push({ num: n, word: p.entry.cells.join(''), clue: p.entry.clue, r, c, len: p.entry.cells.length, dir });
      }
    }
  }
  const unplaced = best.leftover.map((e) => ({ word: e.cells.join(''), clue: e.clue }));
  return { rows, cols, cells, across, down, unplaced, seed };
}

// -------------------------------------------------------------- word search

export const DIRECTIONS = {
  right: [0, 1],
  down: [1, 0],
  'down-right': [1, 1],
  'up-right': [-1, 1],
  left: [0, -1],
  up: [-1, 0],
  'up-left': [-1, -1],
  'down-left': [1, -1],
};
export const DIRECTION_IDS = Object.keys(DIRECTIONS);
export const DEFAULT_DIRECTIONS = ['right', 'down', 'down-right'];

const LATIN_FREQ = 'EEEEEEEEEEEEAAAAAAAAIIIIIIOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';
const BASE = {
  latin: [...LATIN_FREQ],
  cyrillic: [...'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЬЫЭЮЯ'],
  greek: [...'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'],
};
const SCRIPT_TEST = { latin: /\p{Script=Latin}/u, cyrillic: /\p{Script=Cyrillic}/u, greek: /\p{Script=Greek}/u };

/** Letters used to fill empty cells: the words' own letters, plus the alphabet of the main script. */
export function fillPool(words) {
  const all = words.flat();
  const pool = [...all, ...all];
  const counts = {};
  for (const ch of all) for (const [name, re] of Object.entries(SCRIPT_TEST)) if (re.test(ch)) counts[name] = (counts[name] || 0) + 1;
  const main = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  if (main) pool.push(...BASE[main]);
  return pool;
}

/** Default grid size: big enough for the longest word and about 2.4 cells per letter. */
export function autoSize(words) {
  const longest = Math.max(...words.map((w) => w.length));
  const letters = words.reduce((n, w) => n + w.length, 0);
  return Math.min(30, Math.max(10, longest + 2, Math.ceil(Math.sqrt(letters * 2.4))));
}

/** Count how many times a word reads in the grid, in the allowed directions. */
function occurrences(grid, size, cells, dirs) {
  let n = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const [dr, dc] of dirs) {
        let ok = true;
        for (let i = 0; i < cells.length && ok; i++) {
          const rr = r + dr * i;
          const cc = c + dc * i;
          if (rr < 0 || cc < 0 || rr >= size || cc >= size || grid[rr][cc] !== cells[i]) ok = false;
        }
        if (ok) n++;
      }
    }
  }
  return n;
}

/**
 * Lay out a word search.
 * entries: [{ word }] already validated. Returns { size, grid, placed, unplaced, directions, seed }.
 */
export function layoutWordSearch(entries, { seed = 1, lang = 'en', size, directions = DEFAULT_DIRECTIONS } = {}) {
  const items = entries.map((e) => ({ word: e.word, cells: normalizeWord(e.word, lang) }));
  const n = size || autoSize(items.map((i) => i.cells));
  const dirs = directions.map((d) => DIRECTIONS[d]);
  const rand = rng(seed);
  const grid = Array.from({ length: n }, () => Array.from({ length: n }, () => ''));
  const placed = [];
  const unplaced = [];
  const order = items.slice().sort((a, b) => b.cells.length - a.cells.length || (rand() < 0.5 ? -1 : 1));
  for (const item of order) {
    const len = item.cells.length;
    const options = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        for (const [dr, dc] of dirs) {
          const r2 = r + dr * (len - 1);
          const c2 = c + dc * (len - 1);
          if (r2 < 0 || c2 < 0 || r2 >= n || c2 >= n) continue;
          let overlap = 0;
          let ok = true;
          for (let i = 0; i < len && ok; i++) {
            const cur = grid[r + dr * i][c + dc * i];
            if (cur === item.cells[i]) overlap++;
            else if (cur !== '') ok = false;
          }
          if (ok) options.push({ r, c, dr, dc, overlap });
        }
      }
    }
    if (!options.length) {
      unplaced.push({ word: item.cells.join('') });
      continue;
    }
    // Prefer a few crossings, but stay random so the words spread over the grid.
    const pick = shuffle(options, rand).sort((a, b) => Math.min(b.overlap, 1) - Math.min(a.overlap, 1) + (rand() - 0.5) * 1.2)[0];
    item.cells.forEach((ch, i) => {
      grid[pick.r + pick.dr * i][pick.c + pick.dc * i] = ch;
    });
    placed.push({ word: item.cells.join(''), r: pick.r, c: pick.c, dr: pick.dr, dc: pick.dc, len });
  }
  // Fill the rest. Redo the fill when a word shows up by accident.
  const pool = fillPool(items.map((i) => i.cells));
  const fixed = grid.map((row) => row.slice());
  const hasPair = dirs.some(([a, b]) => dirs.some(([x, y]) => x === -a && y === -b));
  let final = grid;
  for (let tries = 0; tries < 24; tries++) {
    final = fixed.map((row) => row.map((ch) => ch || pool[Math.floor(rand() * pool.length)]));
    const clean = placed.every((p) => occurrences(final, n, [...p.word], dirs) <= (hasPair && isPalindrome(p.word) ? 2 : 1));
    if (clean) break;
  }
  placed.sort((a, b) => a.word.localeCompare(b.word, lang));
  return { size: n, grid: final, placed, unplaced, directions, seed };
}

function isPalindrome(word) {
  const a = [...word];
  return a.join('') === a.slice().reverse().join('');
}
