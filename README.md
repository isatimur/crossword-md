# crossword-md

[![CI](https://github.com/isatimur/crossword-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/crossword-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/crossword-md)](https://github.com/isatimur/crossword-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0e1531)](https://isatimur.github.io/crossword-md/)

Turn a list of words and clues into printable crosswords and word searches.

![A book club crossword in the gazette theme](site/shots/book-club.jpg)

crossword-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/crossword-md/

## What it does

- Lays out a crossword itself: seeded, with crossings, numbered, with Across and Down clues. It names any word it could not place.
- Makes word searches: seeded letter fill, the directions you choose, a highlighted answer key.
- Prints the puzzle on page 1 and the answer key on page 2, on A4 or US Letter.
- Ships five themes, each with its own type and layout.
- Works with Cyrillic, Greek, accented Latin, kana, and right-to-left scripts. Escapes all user text.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/crossword-md
/plugin install crossword-md@crossword-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/crossword-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/crossword-md render puzzle.json --out puzzle.html
```

## Ask your agent

> Make a crossword for our book club about The Lantern Keeper's Daughter. Thirteen words, spoilers are fine.

The skill will:

1. Ask for the words and clues it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and report any word it cannot place.
4. Show three themes side by side, so you can pick one.
5. Render the page and open it for you to print.

## Themes

| | | |
| --- | --- | --- |
| ![Gazette](site/shots/book-club.jpg) **gazette**: newspaper classic | ![Crayon](site/shots/kids-animals.jpg) **crayon**: kids, bright tiles | ![Soiree](site/shots/wedding-trivia.jpg) **soiree**: weddings and parties |
| ![Retro](site/shots/holiday-party.jpg) **retro**: puzzle magazine | ![Minimal](site/shots/science-vocab.jpg) **minimal**: modern and quiet | |

More in [skills/crossword-md/references/themes.md](skills/crossword-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/crossword-md.mjs <command>`.

```text
crossword-md validate <puzzle.json>
crossword-md render   <puzzle.json> [--theme gazette|crayon|soiree|retro|minimal] [--paper a4|letter] [--seed n] [--out puzzle.html]
crossword-md preview  <puzzle.json> [--themes a,b,c|all] [--out previews.html]
crossword-md pdf      <puzzle.html> [--out puzzle.pdf]    # only when Playwright is installed
crossword-md themes
```

The input format is in [skills/crossword-md/references/schema.md](skills/crossword-md/references/schema.md) and [schema/crossword-md.schema.json](schema/crossword-md.schema.json). The examples in [examples/](examples/) are fictional: kids animals, a wedding quiz, class science, a holiday party, a book club, and word searches in Russian and Arabic.

Right-to-left puzzles flip the page and the grid. Letters sit alone in each cell, so Arabic letters are not joined. Scripts that stack combining marks, such as Devanagari and Thai, are not supported.

## Develop

```bash
npm test             # engine, layout, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on two pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
