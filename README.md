# Quarter Flip

A virtual quarter for your phone. Tap the coin, it tumbles, it lands. Nothing is
stored — no history, no tallies, no accounts, no network calls after load.

## Fairness

The outcome comes from `crypto.getRandomValues`, not `Math.random`. Each flip
pulls one byte (uniform over 0–255) and reads its low bit. Because 128 of those
256 values are even and 128 are odd, the split is exactly 50/50 with no modulo
bias. The animation is decided *after* the result, so the visuals can never
influence — or misreport — the outcome.

`npm test` covers this: an exhaustive check across all 256 byte values, a
200,000-flip run held to within 5 sigma of fair, and a lag-1 independence check.

## Add it to your iPhone home screen

1. Open the URL in Safari.
2. Tap the Share button, then **Add to Home Screen**.

It launches full-screen with its own icon, and works offline once loaded.

## Local development

```
npx serve .
npm test
```

No build step and no dependencies — it is plain HTML, CSS, and one script.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Markup, plus both coin faces as inline SVG |
| `styles.css` | All styling; light and dark themes via `prefers-color-scheme` |
| `app.js` | Flip logic and animation; also loads in Node for the tests |
| `test/` | Node's built-in test runner — fairness, rotation, asset integrity |
| `tools/make_icons.py` | Regenerates the app icons (`npm run icons`) |

## Deploying

Static site, no build step. Two hosts are live and both redeploy on every push
to `main`:

- **Vercel** — https://quarterflip.vercel.app (project `quarterflip`, linked to
  this repo). `vercel.json` sets the manifest content type and icon caching.
- **GitHub Pages** — https://b-w-s-projects.github.io/quarterflip/, published by
  `.github/workflows/pages.yml`, which runs `npm test` before it deploys.

## License

MIT
