# Architecture

A static Svelte 5 site built with Vite and Tailwind CSS, in plain JavaScript with JSDoc types. There is
no backend. Everything the learner does stays in `localStorage`.

## Layers

| Folder | Role |
| --- | --- |
| `src/lib/vietnamese/` | `engine.js` turns the raw keys of one word into Vietnamese text. `matcher.js` tells whether typed keys can still reach a target word, and which key comes next |
| `src/lib/typing/` | `session.js` follows one exercise key by key and keeps the statistics. `key-policy.js` decides which key events the exercise takes from the browser. `typable-text.js` cleans up pasted text. `summary.js` adds up a run |
| `src/lib/keyboard/` | `layout.js` holds the 104-key board, the finger of each key and the stroke of each character. The colours, printed marks and hand shapes are beside it |
| `src/lib/lessons/` | the curriculum and the passages |
| `src/lib/storage/` | settings and progress. `app.svelte.js` is the state the views share |
| `src/lib/run.js`, `src/lib/router.js` | what a link starts, and the hash routes |
| `src/components/`, `src/views/` | the interface |

Modules in `src/lib/` do not touch the DOM, except for `localStorage` in `src/lib/storage/`.

## From a key press to the screen

1. `Practice.svelte` listens for `keydown` on `window`, only while it is on screen.
2. Keys typed in a field or an open menu, and Space or Enter on a focused button, are left alone. Esc leaves.
3. `looksLikeIme` catches the output of a system input method. The learner sees a warning and the key
   does not count.
4. `belongsToExercise` decides whether the browser may act on the key. Reload, the developer tools and tab
   switching always stay with the browser.
5. `session.handleKey` accepts or refuses the key. A literal drill also checks the place: numpad drills take
   the numpad only, and the others take the main keys. A refused key changes nothing but the error count.
6. The view draws the new `session.state()`: the text, the next key, its finger and the statistics.

## Rules worth knowing

- Marks may be typed after the vowel or at the end of a word, in any order that gives the target. Old and
  new tone placement (`hòa`, `hoà`) are both right.
- Speed counts five target characters as one word. The clock runs from the first accepted key to the
  latest one, and pauses between the parts of a lesson.
- Lessons whose keys depend on the method have ids that start with `vni-` or `telex-`. Progress is kept
  per method for every lesson, and a run with a skipped part is not recorded.
- The best run is the one with the highest speed times accuracy.

## Stored data

Each entry holds JSON. Values that are missing or broken fall back to the defaults. Settings and progress are
read again before each write, and when another tab changes them, so open tabs do not erase each other's changes.
An exercise keeps the method it was started with.

| Key | Content |
| --- | --- |
| `go10ngon:settings` | method, theme, finger colours, keyboard variant |
| `go10ngon:progress` | per method: the best run and number of runs of each lesson, and the lesson opened last |
| `go10ngon:custom-text` | the learner's own text |

## Tests and deployment

Unit tests sit beside the modules. The tests in `tests/e2e/` type real lessons in Chromium against the
production build, and scan every view with axe in both themes.

`.github/workflows/deploy.yml` runs lint, the unit tests, the browser tests and the build on every pull
request and every push to `main`. A push to `main` that passes is deployed to GitHub Pages. The site is
served from `/go10ngon/`, the `base` in `vite.config.js`.
