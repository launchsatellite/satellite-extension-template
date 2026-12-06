# Satellite extension template

The starter for Satellite extensions. It holds a working rail view in TypeScript, quick notes for the selected project kept in `satellite.store`, drawn with Satellite's own tokens and parts so it looks native in every theme. Fork the idea, keep the shape, ship your own view.

An extension is a folder with `satellite-extension.json` and one or more pages. Satellite serves the folder at the extension's own address, `extension://<id>/`, shows each page in a sandboxed frame with an opaque origin and no network, and hands it the project, the theme and a small store. [EXTENSIONS.md](https://github.com/launchsatellite/satellite/blob/main/EXTENSIONS.md) is the full contract, and [GUIDE.md](GUIDE.md) is how to build one well.

## Start

Press **Use this template** on GitHub to make your own repository, then clone it. Install with Node 24, the version in `.nvmrc`.

```sh
npm ci
```

Make it yours in `satellite-extension.json`. Give it an `id` as a lowercase dotted name you own, such as `acme.issues`, a `name`, a `description` and its views. Each view is `rail` for a tab in the rail or `tab` for a tab beside your sessions.

Replace `icon.png` with your own, a square PNG of 256 by 256 pixels, at most 100 KiB, filling the whole square on a ground of its own, since Satellite rounds its corners and shows one image in light and dark. It is the extension's face in Settings and on launchsatellite.com. Keep it at the top beside the manifest, where the build copies it from. The one here is Satellite's default look, which an extension wears without an icon.

## Build in a browser

```sh
npm run dev
```

Vite serves the view with hot reload. In the browser a small mock stands in for Satellite's `/_satellite/view.js` and `/_satellite/theme.css`, with two made-up projects, a store in `localStorage` and a bar at the bottom left that switches light and dark and picks the project, or none. It is an approximation, so the real look and behaviour are the ones Satellite gives the view. The mock can use `localStorage` because it runs in a normal tab, while a real view runs on an opaque origin where `localStorage`, IndexedDB and cookies throw, so keep everything in `satellite.store`.

## Build

```sh
npm run build
```

`dist/` then holds the page, its assets with relative paths and `satellite-extension.json`, which is the whole extension. `npm run check` runs the format check, the typecheck, the tests and the build, as CI does.

## Run it in Satellite

1. Build once.
2. In Satellite open **Settings**, then **Extensions**, and choose **Add from a folder**. Pick this repository's `dist/` folder.
3. Its rail view shows as a tab after Workspace.

The reload loop is build, then **Reload** on the extension's row in Settings or **Reload this view** in the command menu. Satellite reads the manifest again at every load.

## Release

Set the new `version` in `satellite-extension.json`, merge it, then tag that commit on `main` with the same version and push the tag.

```sh
git tag v0.1.0
git push origin v0.1.0
```

The release workflow refuses a tag that differs from the manifest, runs the check, zips `dist/` as `extension.zip` with the manifest at its root, attests the archive with GitHub's build provenance on a runner GitHub hosts and drafts a release with it. Satellite refuses an archive this workflow didn't attest on that tag, so a file attached by hand never installs. The archive holds regular files and folders only, at most 2000 entries, 20 MiB per file and 100 MiB in all. Read the draft and publish it. Turn on immutable releases in the repository's settings, so a published archive never changes.

## Install from GitHub

In Satellite open **Settings**, then **Extensions**, choose **Add from GitHub** and enter `owner/repo`, plus a tag when you want one other than the latest. Satellite downloads `extension.zip` through your own `gh`, refuses it unless this repository's own workflow attested it on that tag, then installs it pinned to its SHA-256. While Settings shows Extensions, Satellite checks for a newer release at most once an hour, shows it as **Update to** its version and installs it only when you press it. An update of an extension with a helper turns it off until you approve its command again.

## Get listed

Add the topic `satellite-extension` to your repository on GitHub, in **About** on its main page. The extensions page of launchsatellite.com lists every public repository with that topic that isn't a fork or archived, has a valid `satellite-extension.json` on its default branch and a latest release holding `extension.zip`, with its icon, name, description and stars. It refreshes about once an hour.

## Working with agents

[AGENTS.md](AGENTS.md) holds the rules a coding agent follows here, and `CLAUDE.md` points Claude Code to them. [CONTRIBUTING.md](CONTRIBUTING.md) is how changes land in this template.

## Licence

The template itself is MIT, [LICENSE](LICENSE). An extension made from it is yours, so pick its own licence. Where your extension keeps parts of the starter, keep the starter's MIT copyright and permission notice with them, in the repository and in what you ship.
