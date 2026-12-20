# FretBoarder

A small web app that shows a scale or mode on the neck of a stringed instrument: guitar, lap steel, bass or ukulele. Built first for lap steel practice. Tap a note to hear it.

- Any tonic, 14 scales and modes, notes or intervals (or both)
- Instrument tunings, left-handed mode, wood and note color settings
- Desktop and mobile, portrait and landscape; installable as a PWA, works offline
- English or French, following the browser language
- Preferences are kept in the browser (localStorage)

![Desktop: lap steel in Open D, D major pentatonic](docs/images/desktop.jpg)

<img src="docs/images/mobile.jpg" alt="Mobile, portrait: vertical neck" width="300"> <img src="docs/images/mobile-tunings.jpg" alt="Mobile: tunings with their open-string notes" width="300">

## Development

Requires Node (LTS, see `.nvmrc`) and Yarn 4 through Corepack.

```sh
corepack enable
yarn install
yarn start        # dev server on http://localhost:4200
```

| Command                    | What it does                                       |
| -------------------------- | -------------------------------------------------- |
| `yarn verify`              | Type-check, lint and tests: run before every merge |
| `yarn test` / `test:watch` | Unit and render tests (Vitest, jsdom)              |
| `yarn typecheck`           | TypeScript, app and tests                          |
| `yarn lint`                | ESLint                                             |
| `yarn build`               | Production build in `dist/`                        |
| `yarn preview`             | Serves the production build                        |
| `yarn gen:pwa`             | Regenerates the PWA icons from `src/pwa/icon.svg`  |

## Architecture

React 19 + TypeScript, built with Vite. Sound with Tone.js.

- `src/config/` — pure data: notes, modes and intervals, tunings, neck geometry per instrument, UI wording (one dictionary per language)
- `src/lib/` — pure, tested logic: notes of a string, scales, intervals, neck geometry, labels
- `src/contexts/appContext.tsx` — global state (instrument, tuning, tonic, mode, display) and derived values
- `src/components/` — `Desktop/` and `Mobile/` app frames, `Viewer/` draws the neck (SVG) and the notes
- `src/pwa/` — manifest, service worker registration and update flow
- `docs/specs/` — specs of the larger features

Tests sit next to the code (`*.test.ts`); `src/App.test.tsx` renders the whole app.

## Release

Commits follow [Conventional Commits](https://www.conventionalcommits.org/). Pull requests are squash-merged, and their title becomes the commit message. On every push to `main`, the CI runs `yarn verify` and `yarn build`, then [semantic-release](https://semantic-release.gitbook.io/) bumps the version (`feat:` minor, `fix:` patch), updates `CHANGELOG.md`, publishes a GitHub release and merges `main` into `release`.

## License

MIT
