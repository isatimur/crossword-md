---
name: crossword-md
description: Turn a list of words and clues into a printable crossword or word search, with an answer key, as one HTML file on A4 or US Letter. Use when the user wants a crossword, a word search, a puzzle for a class, a party, a wedding, a book club or kids, or gives a word list and asks for a puzzle to print.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/crossword-md/
  repository: https://github.com/isatimur/crossword-md
---

# crossword-md

Turn the user's words (and clues) into one puzzle. The engine builds the grid, numbers it, and writes one HTML file: page 1 is the puzzle, page 2 is the answer key. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/crossword-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/crossword-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/crossword-md.mjs` runs the same engine. Without a clone, `npx github:isatimur/crossword-md <command>` works too.

Below, `ENGINE` stands for the full path to `scripts/crossword-md.mjs`.

## Rules

- **Never invent facts.** Write clues only from what the user gave you or from plain common knowledge. If the user supplied only words, you may write simple clues; show them for approval. Never invent facts about real people.
- **Keep the user's words.** Do not drop or swap a word without saying so.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- Write the puzzle in the user's language. Set `lang` (for example `ru`, `ar`). Arabic, Hebrew, Persian and Urdu read right to left.
- An answer is one word, letters only: no spaces, digits or hyphens. Write "New York" as `NEWYORK` and tell the user.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: crossword or word search, the words, a clue for each word (crossword only), a title, and who it is for. Ask for paper only if the user cares (default A4; `letter` for US).

If the user says "no questions", take the defaults: `gazette` for crosswords, `crayon` for kids, A4, seed 1, answer key on. Say which defaults you took.

### 2. Write the JSON

Write `puzzle.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "mode": "crossword",
  "title": "Garden Crossword",
  "kicker": "Allotment club",
  "words": [
    { "word": "ROSE", "clue": "A thorny flower" },
    { "word": "TULIPS", "clue": "Spring bulbs" },
    { "word": "LILAC", "clue": "Purple shrub that smells sweet" }
  ],
  "seed": 1,
  "theme": "gazette",
  "paper": "a4"
}
```

For a word search use `"mode": "wordsearch"`, plain words (clues are ignored), and optionally `size` and `directions`.

### 3. Validate

```bash
node "ENGINE" validate puzzle.json
```

Fix every error and run it again. Read the warnings. One matters most: `could not place N words`. Those words share no letters with the rest, or the word search grid is too small. Fix it by changing a word, raising `size`, allowing more `directions`, or trying another `--seed`. Do not hand over a puzzle that silently drops words; tell the user which words were left out if you cannot fix it.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview puzzle.json --out puzzle-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows. `--themes a,b,c` or `--themes all` choose other themes.

### 5. Render and open

```bash
node "ENGINE" render puzzle.json --theme gazette --paper a4 --out puzzle.html
```

The command prints how many words it placed, the grid size and the seed. Open `puzzle.html`. To print: margins "None", "Background graphics" on, scale 100%. Page 1 is the puzzle; page 2 is the answer key.

`node "ENGINE" pdf puzzle.html --out puzzle.pdf` writes a PDF when Playwright is installed. If it is not, tell the user to print from the browser instead.

If the user wants a different layout, render again with `--seed 2` (any whole number).

## Report back

Tell the user the output path, the mode, the theme, the paper, how many words were placed, and any warnings. Remind them that page 2 is the answer key. Keep it short.

## Troubleshooting

- **A word is missing from the crossword.** It could not cross any other word. Change it, add a word that shares letters, or try another seed.
- **Text looks small.** The puzzle has many clues. The page shrinks the grid first, then the text, to fit. Use fewer words or two puzzles.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **Arabic letters are not joined.** Each letter sits alone in its cell. That is normal for a grid.

## Related skills

When the job grows past crossword-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/crossword-md.

- `wordsearch-md`, when the word list suits a word search: `/plugin install wordsearch-md@artifacts`
- `sudoku-md`, when the puzzle book needs sudoku too: `/plugin install sudoku-md@artifacts`
- `quiz-md`, when the clues work as quiz questions: `/plugin install quiz-md@artifacts`
