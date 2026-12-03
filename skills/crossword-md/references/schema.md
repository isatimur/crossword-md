# Puzzle JSON

One puzzle is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 80 characters | The headline. |
| `words` | yes | list | 3 to 50 (crossword), 3 to 60 (word search) | The answers. See below. |
| `mode` | no | `crossword` or `wordsearch` | | Default `crossword`. |
| `kicker` | no | text | 60 characters | A short label above the title. |
| `intro` | no | text | 200 characters | How to play, under the title. |
| `footer` | no | text | 100 characters | One line at the foot of each page. |
| `seed` | no | whole number | 0 to 4294967295 | Default 1. Changes the layout. Same words and seed, same puzzle. |
| `size` | no | whole number | 8 to 30 | Word search only. The grid is size by size. Default: sized from the words. |
| `directions` | no | list | | Word search only. Default `["right","down","down-right"]`. |
| `answers` | no | true or false | | Default true. Print the answer key as page 2. |
| `labels` | no | object | 40 characters each | Override `across`, `down`, `answers`, `words`. |
| `theme` | no | `gazette`, `crayon`, `soiree`, `retro` or `minimal` | | Default `gazette`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page and the grid right to left. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## Words

Each entry is `{ "word": "OTTER", "clue": "Swims on its back" }`. In a word search, a plain string also works: `"OTTER"`.

- Letters only. No spaces, digits, hyphens or apostrophes. Write `NEWYORK`, not `New York`.
- 2 to 20 letters in a crossword, 2 to 24 in a word search (and no longer than `size`).
- No repeats. Case does not matter; the engine upper-cases each word in the page language.
- A crossword needs a `clue` of up to 140 characters for every word. A word search ignores clues.
- Accented Latin, Cyrillic, Greek, Hebrew, Arabic and kana work. Scripts with combining marks (Devanagari, Thai) do not.

## Crossword layout

The engine places the longest words first and adds each next word where it crosses the most letters. It tries 300 seeded layouts and keeps the tightest. Words that cross nothing are reported as `could not place`; the rest of the puzzle still renders.

## Word search directions

`right`, `down`, `down-right`, `up-right`, `left`, `up`, `up-left`, `down-left`. Easy for children: `["right","down"]`. All eight: hard. `right` follows the reading direction, so on a right-to-left page it points left. Filler letters come from the same alphabet as the words.

## Labels

The engine prints four phrases: Across, Down, Answer key and Find these words. They are built in for `en`, `ru`, `uk`, `de`, `es`, `fr`, `pt`, `it`, `ar` and `he`. For other languages, set `labels`:

```json
{ "labels": { "across": "Yatay", "down": "Dikey", "answers": "Cevaplar", "words": "Bu kelimeleri bul" } }
```

## Example

```json
{
  "mode": "wordsearch",
  "title": "Animal Word Search",
  "intro": "Can you find all twelve animals?",
  "words": ["OTTER", "PANDA", "TIGER", "ZEBRA"],
  "directions": ["right", "down", "down-right"],
  "seed": 3,
  "theme": "crayon",
  "paper": "a4"
}
```
