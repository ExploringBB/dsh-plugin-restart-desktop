<p align="center"><a href="README.md">简体中文</a> | <b>English</b></p>

# dsh-plugin-restart-desktop

Adds a **「重启Desktop」** button to the DSH Desktop sidebar: a circular icon button injected into the sidebar **settings row** (beside the Settings gear, bottom-left), modeled on the `dsh-niao-quick-open` "hard restart" button. Clicking it (after a confirmation dialog) triggers an **orderly restart of DSH Desktop** via the desktop main process's `desktopActions.requestRestart()` (Electron `app.relaunch()`).

## Features

- Button lives **inside the sidebar settings foot row** — always inside the visible bottom area, never pushed out of view by the `sidebar.footer.action` stack (which overflows with multiple occupants such as `cordis-panel`, `community-market`).
- Icon-only 28×28 button with a hover tooltip; hover turns red as a danger-action hint.
- **Texts are bound to the DSH language system** (Settings → General → Language): the plugin registers `zh` / `en` dictionaries, so the tooltip, confirmation dialog, wait overlay and error messages follow the active language, **updating immediately on switch** (via `locale.subscribe`, no restart needed).
- Click opens a **double-confirmation dialog**, then shows a "restarting…" wait overlay. The host defers `requestRestart()` by one macrotask so the RPC response flushes before the relaunch tears down the host tree.
- The button is re-injected idempotently by a `MutationObserver` (rAF-batched) plus a 20s fallback poll, so React re-renders and rail↔wide sidebar toggles are handled automatically. In the collapsed 56px rail it is skipped (only the gear fits) and reappears when the sidebar expands — same as `dsh-niao-quick-open`.
- Only effective in the **desktop** profile (`desktopActions` is provided by the desktop main process); on a headless `web` profile the host answers `{ ok: false }` and the client shows a graceful error dialog.
- All styling uses `--dsw-alias-*` theme tokens, so light/dark themes are handled automatically.

## Install (desktop profile)

1. Add this directory to the desktop profile's `dependencies` and `dsh.profile.bundles`:

   ```jsonc
   // ~/.dsh/profiles/desktop/package.json
   "dependencies": { "dsh-plugin-restart-desktop": "file:F:/path/to/dsh-plugin-restart-desktop" },
   "dsh": { "profile": { "bundles": [ "@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-plugin-restart-desktop" ] } }
   ```

2. Run `pnpm install` in the profile directory.
3. Restart DSH Desktop.

## Architecture

A single DSH plugin package declaring:

- `dsh.bundle.patch` → `cordis.patch.yml` (assembled as a bundle by the profile);
- `dsh.client` → browser half `lib/client.js` (injected via `window.__DSH_BOOT__`);
- `main` → host half `lib/index.js`.

### Host (`lib/index.js` + `lib/typert.host.js`)

`RestartDesktopService extends TypertRemoteService` registers the Cordis service `restartDesktop`; the `./typert` `TYPERT` manifest lets `@deepseek-ai/dsh-typert-loader` register it automatically as a client-callable Remote:

- `restart()` — reads the optional `desktopActions` service, defers `requestRestart()` by one macrotask, returns `{ ok: true }`; returns `{ ok: false, error }` when unavailable.

### Client (`lib/client.js`)

- Mounts the `restartDesktop` Remote;
- **No `sidebar.footer.action` slot registration** (that seat stacks under Settings and gets clipped out of view with several occupants);
- Instead injects the button into the `sidebar.settings` row via DOM (multi-level anchor fallback: `[data-slot="sidebar.settings"]` → `[class*="settingsArea"]` → settings-trigger parent), absolutely positioned at `right: 44px` (clear of `dsh-niao-quick-open`'s button at `right: 8px`);
- **Locale integration**: `locale.register("restartDesktop", { zh, en })` registers the bilingual dictionaries, `locale.bind("restartDesktop")` binds a translate function that reads the active locale at call time, and `locale.subscribe()` refreshes the button tooltip immediately on language switch;
- Confirmation dialog + reboot wait layer styled with `--dsw-alias-*` theme tokens.

## License

MIT. See [LICENSE](LICENSE). Chinese docs: [README.md](README.md).
