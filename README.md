# Gõ 10 ngón

A site for learning to touch-type Vietnamese with ten fingers, using VNI or Telex, on an on-screen
full-size keyboard. The interface is in Vietnamese.

Try it: https://tiennm99.github.io/go10ngon/

It turns keystrokes into Vietnamese letters itself, so switch your system input method (Unikey, EVKey,
fcitx, ibus) to English before you start. Lessons run from the home row to whole passages, shortcuts and
the numpad, and you can practise with your own text. Progress stays in your browser.

## Quick start

You need Node.js 24 with npm.

```sh
npm install
npm run dev
```

Then open http://localhost:5190/go10ngon/.

| Command | What it does |
| --- | --- |
| `npm run lint` | ESLint |
| `npm test` | unit tests |
| `npm run test:e2e` | builds the site and runs the browser tests; run `npx playwright install chromium` once first |
| `npm run build` | builds the site into `dist/` |

How the code is organised: [docs/architecture.md](docs/architecture.md).

## Licence

[Apache-2.0](LICENSE)
