# JSON Viewer

An open-source Chrome extension that renders raw JSON pages as a clean,
collapsible, searchable tree. Activates on JSON responses and stays out of the
way everywhere else.

## Features

- Collapsible, syntax-highlighted tree with lazy rendering for large payloads.
- Clickable `http(s)` links (toggleable).
- Color swatches for hex values (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`).
- Search (`/` or `Ctrl/Cmd+F`) with match navigation.
- Expand / collapse all, copy any value, and a Raw / Formatted toggle.
- Item and key counts, light / dark / auto themes.
- Auto-detects `application/json` and `*+json`; optional `text/plain` sniffing.
- Handles JSONP wrappers and XSSI prefixes.
- Non-destructive: non-JSON pages are left untouched.

## Getting started

It's not on the Chrome Web Store, so install it as an unpacked extension
either from a prebuilt release or by building it yourself.

### Option 1 - Download a prebuilt release

1. Grab the latest `json-viewer-v*.zip` from the Releases.
2. Unzip it.
3. Open `chrome://extensions`.
4. Enable **Developer mode**.
5. Click **Load unpacked** and select the unzipped folder.

### Option 2 - Build it yourself

```bash
bun install
bun run build
```

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the **`dist/`** folder.

Either way, open any JSON URL or the included `sample.json` to try it. For
`file://` JSON, enable **Allow access to file URLs** on the extension's details
page.

## Settings

Quick toggles live in the toolbar popup; the **Options** page has the rest:
auto-format, theme, URL linkifying, `text/plain` detection, initial expand
depth, and max auto-format size. Settings sync via `chrome.storage.sync`.

## Contributing

Contributions are welcome. Fork it and open a pull request; issues for bugs and
ideas are appreciated too.

```bash
bun run dev       # Vite dev server (popup / options pages)
bun run build     # produce dist/
bun run test      # unit tests (run `bun run build` first for the smoke test)
bun run icons     # regenerate public/icons/
```

## Tech stack

React 19, Tailwind CSS v4, Vite, and lucide-react
