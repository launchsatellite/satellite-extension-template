# AGENTS.md

Rules for every agent building a Satellite extension from this starter. People follow the same rules ([CONTRIBUTING.md](CONTRIBUTING.md)). This file loads every session, so it stays short.

## Read first, only as far as the task needs

1. [README.md](README.md), how the extension builds, runs in Satellite and releases.
2. [GUIDE.md](GUIDE.md), how a view looks native, treats data as text and keeps its state.
3. [EXTENSIONS.md](https://github.com/launchsatellite/satellite/blob/main/EXTENSIONS.md), the contract Satellite holds a view to.
4. `types/satellite.d.ts`, the `satellite` object a view gets.

## Map

| Path | What |
| --- | --- |
| `satellite-extension.json` | the manifest Satellite reads before running anything |
| `icon.png` | the extension's icon, a 256 pixel square PNG the build copies beside the manifest |
| `index.html`, `src/` | the view, its page, its code and its styles |
| `types/satellite.d.ts` | the view API, apiVersion 1 |
| `dev/` | the browser mock of Satellite's runtime and stylesheet, used by `npm run dev` only |
| `test/` | the manifest's schema and its test |
| `.github/` | CI, the release workflow and the pull request template |

## Commands

```sh
npm ci            # install
npm run dev       # the view in a browser with the mock
npm run build     # dist/, the whole extension
npm run check     # format, typecheck, tests and build, as CI runs it
```

## Rules

- **A view is a sandboxed page.** An opaque origin with no network and no browser storage, no `eval`, no inline scripts, nothing from a CDN. Everything ships in `dist/`.
- **Data is text.** Anything from the store, the project, a person or a helper is drawn with `textContent`, never as HTML.
- **Look native.** Colour from the tokens and the `.sat-` parts only, never a raw colour, and check light and dark.
- **State lives in `satellite.store`**, per project unless it truly spans projects, read defensively.
- **The manifest stays strict.** Only the fields the contract names, ids and paths as it states them. `npm test` checks it.
- **A helper is the person's decision.** Add one only when they ask, explain the command they will approve, speak stdio only, open a loopback port only for an OAuth redirect while signing in, and keep tokens in the system keychain.
- **Dependencies.** Latest stable versions checked with `npm view`, exact pins, and a runtime library only when it pays for its size.
- **Tests only where they pay**, for parsing, the store's file shape and logic a quick run would miss. Prove the rest in a browser and in Satellite.

## The loop

1. Branch from an up-to-date `main`, one short branch per change, conventional commits like `feat(notes): ...` or `fix(view): ...`.
2. Build it, run it with `npm run dev`, then in Satellite through Add from a folder.
3. `npm run check` green, then open a pull request from the template. A person reviews and merges it.
4. Releases are a person's call. Never push a tag, publish a release or push to `main`.

## Writing

Every word, from docs to commits and the view's own copy, is concise and friendly. No colons in prose, every text starts with a capital, and the repo describes only its current state. No secrets, personal data or home-folder paths anywhere, and never credit an AI tool as an author.
