# Phase 1 — Scaffold + Husain Design Foundation

**Status:** Complete — static shell renders in Obsidian Dark and Alabaster Light.

## Delivered

- `desktop-src/` TypeScript/TSX project with strict typecheck, deterministic esbuild pipeline, and Node test harness.
- Single-file ESM desktop bundle at `desktop/plugin.js`; external imports limited to:
  `@hermes/plugin-sdk`, `react`, `react/jsx-runtime`.
- Husain Obsidian Dark / Alabaster Light tokens and plugin-scoped stylesheet under `.mb-root`.
- Inline calligraphic Husain mark generated from `assets/logo-mark.svg`; `fill: currentColor` and 24px clear space in the brand tile.
- Tactile theme pill (64×36 track, 26px thumb, 28px travel, current-mode sun/moon glyph), persisted under `localStorage['husain-theme']` with `husain:themechange`.
- Primitives: `BrandMark`, `ThemeSwitch`, `BentoCard` (rAF pointer sheen), `Button`, `TextInput`, `TextArea`, `SegmentedControl`, inline `Icon` set.
- Static Mailbox shell:
  - top bar with search, theme switch, refresh, Compose;
  - navigation card with brand tile, account card, folders, labels, status;
  - message list with All/Unread segmented control and static messages;
  - reading pane with subject, metadata, body, quote, attachments;
  - static compose sheet opened by Compose / palette command (saving and sending deliberately disabled until Phase 3).
- Hermes registration:
  - route `/mailbox`;
  - sidebar row `Mailbox` with codicon `mail`;
  - palette commands `Open Mailbox` and `Compose email`.

## Verification

- `npm run typecheck` — passed.
- `npm test` — 12 tests pass (6 suites).
  - Exact Husain token/radii/typography checks.
  - WCAG 2.1 AA contrast checks for ink, accent, and mineral status pairs in both polarities.
  - Stylesheet scoping and banned-styling checks.
  - Brand mark clear space, theme pill geometry, primitive rendering, theme persistence/events, plugin registration, shell both polarities, static compose sheet.
- `npm run build:promote` — passed; `desktop/plugin.js` is 48,110 bytes and imports only the allowed externals.
- `hermes plugins validate .` — passed, including desktop surface lint.
- `hermes plugins doctor . --ci` — passed: 1 tool registered, 0 hooks.

## Screenshots reviewed

- `screenshots/mailbox-desktop-dark.png`
- `screenshots/mailbox-desktop-light.png`
- `screenshots/mailbox-mobile-dark.png`
- `screenshots/mailbox-mobile-light.png`
- `screenshots/mailbox-compose-dark.png`
- `screenshots/mailbox-compose-light.png`

Review notes: desktop three-column Bento composition is balanced; light and dark polarities both clear AA contrast; brand mark flips correctly; mobile layout collapses cleanly with no clipped message rows; compose sheet reads clearly in both modes.

## Notes for Phase 2

- The shell currently uses static sample data in `desktop-src/src/views/sampleData.ts`.
- Phase 2 replaces sample data with `/api/plugins/mailbox/*` calls backed by the Phase 0 Zoho MCP service, adds real loading/empty/error/re-auth states, and wires message reads.
