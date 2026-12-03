# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `crossword-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the page.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Crossword layout: seeded greedy placement with crossings, numbering, Across and Down clues, and a report of words it could not place.
- Word search: seeded letter fill, configurable directions, answer key with highlighted words.
- Print-ready HTML for A4 and US Letter: page 1 is the puzzle, page 2 is the answer key.
- Five themes: `gazette`, `crayon`, `soiree`, `retro` and `minimal`.
- Right-to-left pages and grids for Arabic, Hebrew, Persian and Urdu; Cyrillic, Greek and kana words. Built-in labels for ten languages. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/crossword-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/crossword-md/releases/tag/v0.1.0
