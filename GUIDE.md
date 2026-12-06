# Building a good extension

How to make a view that feels like part of Satellite, keeps people's data safe and stays fast. [EXTENSIONS.md](https://github.com/launchsatellite/satellite/blob/main/EXTENSIONS.md) is the contract, this is the craft.

## Look native

Load Satellite's stylesheet and runtime first, by absolute path, the way `index.html` does. Satellite serves both at every extension's address, so they always match the running app.

```html
<link rel="stylesheet" href="/_satellite/theme.css" vite-ignore />
<script src="/_satellite/view.js" vite-ignore></script>
```

- **Tokens.** Colour comes only from the app tokens, `var(--fg)`, `var(--fg2)`, `var(--dim)`, `var(--line)`, `var(--sel)` and the rest, never a hex value. They change live with every theme, curated ones included, and `html[data-theme]` says `light` or `dark` when a choice needs it. Code that needs a value reads `satellite.theme().tokens` and listens with `satellite.onTheme`.
- **Parts.** Reach for `.sat-button` with `.sat-primary`, `.sat-ghost`, `.sat-danger` and `.sat-small`, `.sat-input`, `.sat-textarea`, `.sat-row` with `.is-selected`, `.sat-checkbox`, `.sat-chip` with `.is-on`, `.sat-menu` with `.sat-menu-item` and `.sat-divider`, `.sat-pixel` with `.is-idle`, `.is-working`, `.is-ready`, `.is-done` or `.is-needs-you`, and the text styles `.sat-heading`, `.sat-label`, `.sat-dim`, `.sat-mono` and `.sat-empty` before writing your own. Your own CSS handles layout and stays on the same tokens.
- **Fonts.** `--font-sans`, `--font-display`, `--font-mono` and `--font-pixel` are Satellite's four families. Funnel Sans at 13px is the body, Geist Mono is for paths, branches and code.
- **Colour means state.** Satellite keeps colour for state, so a view draws in greys and lets `--signal`, `--volt`, `--lilac` and `--working` mean what they mean in the app.
- **Fit the rail.** A rail view is 300 to 440px wide. Text that can run long wraps or ends in an ellipsis, and nothing scrolls sideways.

## Data is text

Everything a view shows that came from a file, a project, a person or a helper goes in as text. Use `textContent`, never `innerHTML`, `insertAdjacentHTML` or `document.write`. A framework is fine as long as it escapes by default and you never reach for its raw HTML door. The starter's notes show it, `<b>` typed into a note stays the characters `<b>`.

Satellite already stops a view from reaching the network or the machine, and treating data as text keeps one hostile note from rewriting your own view.

## State in the store

- **`satellite.store`** keeps your extension's files, per project by default or shared with `{ shared: true }`. Names are plain file names ending in `.md`, `.json` or `.txt`, a file holds at most 1 MiB, and an extension at most 50 MiB and 1000 files.
- **Per project first.** Data about the work belongs to its project, so it follows the project and goes to the Trash with it. Shared is for settings and things that truly span projects.
- **Read defensively.** A file can be edited by hand or by an agent, so parse it, keep what is valid and drop the rest, as `parseNotes` does.
- **Calls keep their order.** Satellite runs an extension's store calls one at a time in the order they are made, so a read after a write sees it, and a write it received finishes even when the view closes.
- **Listen for changes.** `satellite.store.onChange` fires when a file changes outside the view. Reload there only while nothing typed is unsaved, so the person's next save wins.
- **Flush on hide.** A view that saves after a pause returns that save's promise from `satellite.onHide`. Satellite calls it when the view hides, closes or reloads and when Satellite quits, and waits for it, up to one second, so the last words typed are kept. Name the project in that save, as the starter does with `{ project }`.
- **Follow the project.** `satellite.onContext` fires when the selection changes. With no project selected a per-project call fails with `no-project`, so show a short sentence instead.
- **No forms.** A view's frame has no `allow-forms`, so a `<form>` submit is blocked. Wire a button's click and Enter in the field yourself.
- **Keep nothing elsewhere.** A view runs on an opaque origin, so it has no cookies, `localStorage`, IndexedDB or cache storage. The store is the one place a view keeps anything, and it is a folder the person can open.

## Small and quick

- A view loads each time it is shown, so first paint counts. Prefer the platform and small libraries, and check `npm run build`'s sizes as you go.
- Bundle everything. A view has no network, so a script or font from a CDN never arrives.
- Bound what grows, a list, a history or a retry, so a big project never stalls the view.

## Accessible

- Use real elements, `button`, `input`, `label` and lists, so keyboard and screen readers work for free.
- Every control has a name, its text or an `aria-label`, and every icon-only button has a tooltip.
- Keep focus where the person was when the view redraws, as the starter does when a note is ticked.
- Tell people what happened in a `role="status"` line, and say what to do next when something fails.
- Check both grounds. The tokens hold their contrast, your own mixes of them must too.

## When to write a helper

A view can't reach the web or the machine. When an extension truly needs that, such as issues from a service or a simulator on the machine, it brings a helper, a program Satellite runs only after the person approves its exact command.

- **Only when the view alone can't.** Copying text and opening a link already work through `satellite.copy`, within a few seconds of a press in the view, and `satellite.open`, which shows Satellite's link dialog. Agents act on services through MCP.
- **Stdio only.** The helper speaks JSON lines on stdin and stdout, at most 1 MiB a line, and opens no port, so nothing else on the machine can reach it. The one exception is the short-lived loopback listener of an OAuth sign-in below, open only until its redirect arrives.
- **No secrets in the view.** The helper holds tokens and calls the service, and sends the view only what it shows.
- **Sign in safely.** Open the system browser for OAuth with PKCE and a loopback redirect the helper serves only for that one sign-in, or ask the person to run a login command in Satellite's Terminal tab. Keep the token in the system keychain, never in the store, a file or the environment. Satellite holds no credentials.
- **Expect to be asked again.** Every update from GitHub turns an extension with a helper off until the person approves it again, since the code its command runs changed. An extension added from a folder asks again only when its command changes.

The helper's manifest fields and messages are in [EXTENSIONS.md](https://github.com/launchsatellite/satellite/blob/main/EXTENSIONS.md).
