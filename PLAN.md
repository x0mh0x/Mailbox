# Mailbox — Hermes Agent Plugin Implementation Plan

**Status:** Draft for approval  
**Plugin id:** `mailbox`  
**Surfaces:** Hermes Desktop / Webapp UI + Hermes Agent tools  
**Email backend:** Zoho Mail MCP only (configured fresh in Phase 0)  
**Design system:** Husain — Obsidian & Alabaster Monochrome Bento (`husain-design-system` v1.1.0)

> **Assumption:** “create an email within Hermes Agent” means an in-Hermes **Mailbox / email client** — browse mail, read messages, and compose/send through Zoho MCP. If you only want a single compose form, the same architecture applies, but Phases 2 and 3 can be reduced.

---

## 1. Goal

Ship one installable Hermes plugin that:

1. Adds a **Mailbox** destination inside Hermes Desktop/Webapp, rendered in the Husain design system.
2. Lets the user read, search, reply, forward, and send email through the user’s **Zoho Mail MCP** connection.
3. Lets the Hermes chat agent use the same mailbox safely through a small set of agent tools.
4. Never stores Zoho credentials, never talks to Zoho outside Hermes’ native MCP client, and never sends mail without an explicit user action/confirmation.

### Success criteria

- A user can open **Mailbox** from the sidebar or command palette and see folders and messages from Zoho.
- A user can open a message with HTML safely rendered in both Obsidian Dark and Alabaster Light.
- A user can compose a new email, save a draft, and send after a confirmation step that shows recipients, sender, subject, and attachments.
- A fresh Hermes chat session can call the mailbox agent tools to inspect folders and messages.
- `hermes plugins validate .` and `hermes plugins doctor . --ci` pass; desktop bundle checks and UI tests pass.
- Husain design-system verification passes: exact tokens, AA contrast, no banned styling, dual-polarity theme switch, correct brand mark clear space.

---

## 2. Starting point — clean slate

- `<repo-root>` is a new project with no plugin scaffold yet.
- No assumptions are carried over from previous config entries, token files, caches, plugin labels, or server aliases. All of those are treated as irrelevant to this build.
- Phase 0 established the real Zoho Mail MCP endpoint, OAuth flow, gateway meta-tools, and exact ZohoMail tool contract from the live server.
- Hermes’ plugin architecture is the integration target: a unified package with `plugin.yaml`, `__init__.py`, `dashboard/plugin_api.py`, and `desktop/plugin.js`, built from TypeScript/TSX with an esbuild pipeline.
- Hermes plugin mechanics and build contracts will be derived from the current Hermes plugin documentation/API and the Husain design-system skill, not from prior artifacts.
- **Phase 0 live result:** the configured `zoho-mail` server is a Zoho MCP gateway exposing five meta-tools (`ZohoMCP_listProducts`, `getFeatures`, `listTools`, `getSchema`, `executeTool`). The ZohoMail service exposes 495 tools across 43 feature groups; only the curated allowlist in `core/contracts.py` is executable. Live accounts/folders reads, grouped discovery, and the REST backend bridge passed. See `PHASE0.md`.

---

## 3. Scope

### MVP — “Inbox, Reader, Compose”

- Account discovery and account selector (primary account by default).
- Folder list (Inbox, Sent, Drafts, Archive, Trash, Spam, plus other folders returned by Zoho).
- Paginated message list with unread/read filtering, refresh, and basic search.
- Message reader with sanitized HTML and plain-text fallback.
- Mark read/unread; archive/unarchive; move to Trash/restore.
- Compose new message, save draft, and send with confirmation.
- Reply and forward.
- Agent tools for status, folders, message list, and message detail (read-only in the first release).
- Full Husain dark/light UI with loading, empty, error, re-auth, and success states.

### Phase 2 — after the core loop is proven

- Attachments: list metadata, upload to compose, download safely, inline-image handling.
- Labels and label filters; create/update folders and labels.
- Multi-select bulk actions.
- Conversation/thread view.
- Scheduled send and signatures.
- Advanced search query builder.
- Offline cache and desktop notifications for new mail.
- Optional AI actions in the UI: “Summarize thread”, “Draft reply”, “Extract action items” via the Hermes agent.

### Explicit non-goals for MVP

- No direct Zoho REST/SMTP/IMAP client and no custom OAuth client in the plugin. All email operations go through Hermes’ native MCP client.
- No raw MCP passthrough endpoint from the browser.
- No permanent delete (`clear_mails_from_trash`), account deletion/configuration, folder sharing, external-account management, or organization administration.
- No autonomous sending from hooks, cron jobs, or background agents.
- No modification of Hermes core or Electron app code; this is a plugin only.
- No purple/violet/indigo accents, neon borders, glow halos, decorative grid/mesh backgrounds, or gradient headline text.

---

## 4. Architecture

### 4.1 High-level flow

```
Hermes Desktop / Webapp
  └─ desktop/plugin.js  (React UI, Husain Bento, route /mailbox)
  │    └─ ctx.rest('/api/plugins/mailbox/...')
  ▼
Hermes gateway process
  └─ dashboard/plugin_api.py  (thin Mailbox REST adapter)
       └─ Mailbox MCP bridge
            └─ PluginContext.call_mcp("<configured-zoho-mail-server>", <tool>, <args>)
                 └─ Hermes native MCP client / OAuth / trust gates
                      └─ Zoho Mail MCP server

Hermes Agent chat
  └─ Python plugin tools in __init__.py
       └─ same Mailbox service / MCP bridge
```

### 4.2 Package layout

```text
<repo-root>/
├── PLAN.md
├── README.md
├── plugin.yaml                 # Hermes agent half: id, version, provided tools
├── __init__.py                 # register(ctx): agent tools + shared service bridge
├── mailbox/
│   ├── service.py              # typed mailbox operations over ctx.call_mcp
│   ├── mcp_contracts.py        # exact Zoho tool names + argument builders
│   ├── sanitize.py             # HTML sanitizer / URL policy / size guards
│   ├── errors.py               # stable error codes (auth, timeout, truncated, etc.)
│   └── models.py               # normalized account/folder/message/compose DTOs
├── dashboard/
│   ├── manifest.json           # { "name": "mailbox", "api": "plugin_api.py" }
│   └── plugin_api.py           # FastAPI router mounted at /api/plugins/mailbox/
├── desktop/
│   └── plugin.js               # built, single-file ESM desktop plugin
├── desktop-src/
│   ├── package.json
│   ├── tsconfig.json
│   ├── build.mjs               # typecheck → esbuild → contract checks → promote
│   ├── src/
│   │   ├── plugin.tsx          # register route, sidebar nav, palette commands
│   │   ├── api/                # ctx.rest client, query hooks, DTO types
│   │   ├── design/             # Husain tokens, stylesheet, BrandMark, icons
│   │   ├── components/         # BentoCard, ThemeSwitch, MessageRow, ComposeSheet...
│   │   ├── state/              # theme, selected account/folder/message, compose draft
│   │   └── views/              # MailboxShell, Inbox, Reader, Compose
│   └── test/                   # render + design-system + API contract tests
├── assets/
│   └── logo-mark.svg           # source art for the inline حسين mark
└── tests/
    ├── test_service.py         # mocks ctx.call_mcp; asserts exact tool + args
    ├── test_routes.py          # FastAPI TestClient route tests
    └── test_contracts.py       # allowlist, sanitization, send idempotency
```

### 4.3 Hermes registration

- `plugin.yaml`: `manifest_version: 2`, `name: mailbox`, version, description, author `Husain`, license, tags, and `provides_tools`.
- `__init__.py` `register(ctx)`:
  - Creates the Mailbox service around `ctx.call_mcp`.
  - Registers agent tools (below).
  - Makes the service available to `dashboard/plugin_api.py` in the same gateway process.
- `desktop-src/src/plugin.tsx` registers:
  - `SIDEBAR_NAV_AREA`: label `Mailbox`, path `/mailbox`, a valid codicon such as `mail`.
  - `ROUTES_AREA`: `/mailbox` → `<MailboxShell ctx={ctx} />`.
  - `PALETTE_AREA` commands: **Open Mailbox**, **Compose email**.
- The desktop half ships opt-in in Hermes (Capabilities → Plugins toggle), while the Python half is enabled with `hermes plugins enable mailbox --no-allow-tool-override`. Both gates are documented in the README.

### 4.4 MCP integration contract

All calls use a per-plugin MCP grant. The allowlist value must exactly match the real server name configured in Phase 0:

```yaml
plugins:
  entries:
    mailbox:
      mcp_allowlist:
        - <configured-zoho-mail-server>   # exact name from Hermes MCP settings
```

No wildcard, no direct token access, no separate MCP connection. The backend maps fixed routes to fixed Zoho operations and rejects anything outside its code-level allowlist.

The live `zoho-mail` server is a Zoho MCP gateway. Mail operations are invoked through `ZohoMCP_executeTool` with `service_name: "ZohoMail"`, the exact ZohoMail tool name, and its argument object; discovery and schemas use the five `ZohoMCP_*` meta-tools. The exact names and shapes captured in Phase 0 are recorded in `core/contracts.py` and `PHASE0.md`.

| UI / agent action | Plugin route / tool | Zoho MCP operation to verify in Phase 0 | Kind |
|---|---|---|---|
| Load accounts | `GET /accounts` | List mail accounts | Read |
| Load folders | `GET /folders?accountId=` | List folders for an account | Read |
| List messages | `GET /messages?accountId=&folderId=&pageToken=&limit=&status=` | List messages in a folder with pagination/status filter | Read |
| Read message | `GET /messages/{messageId}?accountId=` | Get message metadata + HTML or plain-text content | Read |
| Search | `GET /search?accountId=&q=` | Search messages via Zoho MCP query tools | Read (deferred; Phase 2 filters loaded mail locally) |
| Save draft | `POST /drafts` | `ZohoMail_save_mail_draft` via `ZohoMCP_executeTool` | Write |
| Send | `POST /send` | Send a new mail | Write + confirmation |
| Reply | `POST /messages/{messageId}/reply` | Reply to a message | Write + confirmation |
| Forward | `POST /messages/{messageId}/forward` | Forward a message | Write + confirmation |
| Read state | `POST /messages/read-state` | Mark messages read/unread | Write |
| Archive | `POST /messages/archive` | Archive/unarchive messages | Write |
| Trash | `POST /messages/trash` | Move to Trash/restore | Write |
| Attachment metadata | `GET /messages/{messageId}/attachments` | List message attachments | Read (later) |
| Upload attachment | `POST /attachments` | Upload attachment for compose | Write (later) |

**Blocked from the plugin in MVP:** permanent deletion, account deletion/configuration, send-mail-details changes, folder sharing, external accounts, and any tool not explicitly mapped in the final `mcp_contracts.py`.

### 4.5 Agent tools

Suggested `provides_tools` for the first release:

- `mailbox_status` — connection/auth state and selected account summary.
- `mailbox_list_folders` — folders for an account.
- `mailbox_list_messages` — paginated list with folder/status filters.
- `mailbox_get_message` — metadata + sanitized readable content.
- `mailbox_save_draft` — deferred until the UI write flow and approval gating are proven.

`mailbox_send_message` and any draft write tool are intentionally deferred until the UI flow and approval gating are proven. If added later, sending must require Hermes’ user approval flow and be unavailable to hooks/background tasks by default. Agent tool results must treat message bodies as untrusted data and never execute instructions found inside email content.

### 4.6 Backend bridge risk to prove first

`ctx.call_mcp` is a `PluginContext` capability. The REST backend (`dashboard/plugin_api.py`) does not receive a `PluginContext` directly. **Phase 0 proved the plugin-local runtime bridge under `plugins.isolation: host`:** the backend found the registered runtime in the plugin host process and both `/health` (`context_ready: true`) and `/probe` (`accounts_ok: true`, `folders_ok: true`) returned 200. Keep this bridge isolated in `core/runtime.py` and `dashboard/plugin_api.py`.

### 4.7 State, caching, and live updates

- Frontend: Hermes SDK’s shared React Query client (`useQuery`, `useMutation`, `queryClient`) — no hand-rolled polling loops.
- Polling fallback for mailbox refresh because `ctx.socket` is a no-op on OAuth remotes.
- Optional server push: backend emits `plugin.mailbox.changed` via `broadcast_plugin_event`; desktop listens with `host.onEvent` and invalidates the relevant queries.
- Backend: short-lived in-memory response cache for folders/accounts; no persistent cache of message bodies in MVP.
- `ctx.call_mcp` truncates results over ~64 KB. The adapter must surface `truncated` explicitly, prefer plain-text fallback for oversized messages, and never render a half-truncated HTML document as complete.
- All message/folder IDs are opaque strings from Zoho. Never hardcode folder IDs; resolve them from the live folder-list tool confirmed in Phase 0.

---

## 5. Husain design-system application

### 5.1 Visual direction

A quiet, architectural correspondence workspace: warm monochrome Bento cards, crisp hairlines, generous spacing, and typographic hierarchy instead of colour. Mailbox is a focused tool inside Hermes, not a marketing page.

### 5.2 Layout

**Desktop (≥ 1100px):** three-column Bento composition with 14px gutter.

1. **Navigation card (≈ 240px)**
   - Brand tile with inline `حسين` mark, 84px inside a 132px tile, ≥ 24px clear space; label `Mailbox`.
   - Solid accent **Compose** button.
   - Account selector (JetBrains Mono account metadata).
   - Folder list and labels.
   - Connection/auth status footer with mineral status dot.

2. **Message list card (≈ 360px)**
   - Search field, segmented control `All / Unread`, refresh.
   - Recessed message rows with sender, subject, snippet, time, unread indicator, attachment badge.
   - Selected row uses `--bg-tile-hover` and a neutral hairline, not a colour stripe.
   - Skeleton rows, empty-folder state, error/re-auth banner.

3. **Reading pane (flex)**
   - Header: subject in Plus Jakarta Sans, sender/recipient metadata, timestamp, Reply / Forward / Archive / Trash / Mark unread actions.
   - Body inside a dedicated reading surface with 16px card radius; sanitized HTML rendered in a sandboxed iframe; remote images blocked by default.
   - Attachment strip (later).

**Narrow / mobile (< 1024px, 640px breakpoint):** single-column list ↔ reader navigation, folders in a sheet/drawer, compose as a full-height sheet, 20px outer radius and 12px gutter.

### 5.3 Tokens and typography

Use plugin-scoped variables under `.mb-root` — never mutate `:root` or Hermes core DOM.

- Canvas: `#080808` Obsidian / `#ECEAE3` Alabaster.
- Surfaces: `#131314` / `#F7F6F2`; elevated `#1C1C1C` / `#FFFFFF`; tile `#1E1E20` / `#EFECE5`.
- Ink: `#F5F4EF` / `#141413` primary; `#AEACA4` / `#52504A` secondary; `#918F88` / `#646159` tertiary.
- Accent: `#EDEAE1` on dark / `#1C1C1B` on light, with inverse on-solid ink.
- Mineral status only for meaning: success `#6BBF8E` / `#1D663E`, warning `#E0B46A` / `#855510`, danger `#E58079` / `#A32E27`, info `#8FA8C8` / `#2A4F7A`.
- Radii: 24px outer, 20px mobile, 16px nested card, 14px tile, 12px controls, 8px badges, 9999px pills.
- Fonts: Plus Jakarta Sans (display), Inter (UI/body), JetBrains Mono (metadata, counts, timestamps).
- Borders: 1px `--border-default`; subtle inset top highlight for cards; optional rAF-throttled pointer sheen on non-media cards only.

### 5.4 Theme switch and brand

- Implement the tactile pill switch specified by the Husain design system:
  - 64×36 track in `--bg-tile`, hairline border, inset shadow.
  - 26px round thumb in `--accent-solid` with `--accent-on-solid` glyph, sliding 28px.
  - Thumb left with sun glyph in Alabaster; thumb right with moon glyph in Obsidian.
  - Glyph shows the **current** mode, not the target.
- Persist polarity under `localStorage['husain-theme']`, set `data-theme` on `.mb-root`, and dispatch `husain:themechange` with `{ detail: { theme } }`.
- Inline the Husain logo path as a JS constant in the built bundle (no runtime asset imports); `fill: currentColor`, color `#F5F4EF` in dark and `#141413` in light. Keep `assets/logo-mark.svg` as the source record.
- Copy rules: English LTR, brand name exactly **Husain**, `حسين` only as the visual mark.

### 5.5 Production states

- **Loading:** Bento skeleton for folder list, message rows, and reading pane.
- **Empty:** “You’re caught up” for zero-message folders; structured empty reader state before a message is selected.
- **Errors:** mineral danger banner with retry; separate `needs_reauth` banner explaining the Zoho MCP sign-in action.
- **Compose validation:** inline field errors with `role="alert"`; invalid recipient chips remain editable.
- **Send confirmation:** dialog summarizing From, To/Cc/Bcc, subject, and attachments; `Send` disabled while pending; no optimistic “sent” state.
- **Success:** neutral/sage toast with “View in Sent” action.
- **Motion:** 150/240ms ease-out; honor `prefers-reduced-motion: reduce`.

---

## 6. Security, privacy, and trust

- **Least privilege in code:** the Zoho server currently exposes broad scopes (including delete and account changes). The plugin must expose only the fixed MVP operations listed above.
- **No raw MCP proxy:** REST routes accept validated DTOs, never arbitrary tool names/arguments.
- **Send safety:** server-generated idempotency key (`applicationMessageId` / `messageId`), single-flight send lock, no automatic retry after an uncertain timeout, and explicit UI confirmation.
- **HTML safety:** server-side allowlist sanitizer; render in a sandboxed iframe without `allow-scripts` or `allow-same-origin`; block `javascript:`/`data:` links; open external links only through `ctx.os.openExternal` after user click; remote images off by default with a per-message “Load images” opt-in.
- **Untrusted email content:** treat bodies, subjects, and headers as data. Never feed email text into privileged agent decisions or shell/tool calls without explicit validation.
- **Secrets:** OAuth tokens remain owned by Hermes MCP. No tokens in frontend state, plugin storage, logs, or API responses.
- **Retention:** no persistent email cache in MVP; only non-sensitive UI preferences (theme, selected account, list density) in `ctx.storage` / `localStorage`.
- **Observability:** structured logs with message IDs redacted/hashed where appropriate; never log bodies or credentials.

---

## 7. Delivery plan

### Phase 0 — Fresh MCP discovery and integration proof (complete)

- **Complete.** Clean configuration, OAuth, live catalog capture, exact schema capture, agent-tool read proof, and REST backend read proof all passed.
- `hermes mcp test zoho-mail` connected and discovered the five ZohoMCP gateway tools.
- `mailbox_probe` executed through `ctx.call_mcp` in a fresh Hermes session.
- `/api/plugins/mailbox/probe?accountId=me` returned 200 with `accounts_ok: true` and `folders_ok: true`.
- Live catalog: 495 ZohoMail tools across 43 groups; only the read-only allowlist is executable. Grouped discovery avoids the ~64 KB `ctx.call_mcp` truncation cap.
- No send/delete/move/account-changing calls were made.
- See `PHASE0.md` for captured names, schemas, and proof evidence.
### Phase 1 — Scaffold + design foundation (complete)

- **Complete.** Strict TypeScript/TSX project, deterministic esbuild pipeline, single-file ESM bundle at `desktop/plugin.js`; imports limited to `@hermes/plugin-sdk`, `react`, `react/jsx-runtime`.
- Husain tokens/stylesheet, inline `BrandMark`, tactile `ThemeSwitch`, `BentoCard`, `Button`, `TextInput`, `TextArea`, `SegmentedControl`, and inline `Icon` set implemented.
- `/mailbox` route, sidebar row (`mail`), and palette commands (`Open Mailbox`, `Compose email`) registered.
- Static three-column shell plus compose sheet render in Obsidian Dark and Alabaster Light.
- Verification: 12 tests pass, `npm run typecheck` passes, `npm run build:promote` passes, `hermes plugins validate .` and `hermes plugins doctor . --ci` pass; six screenshots reviewed. See `PHASE1.md`.

### Phase 2 — Read-only Mailbox MVP (complete)

- **Complete.** Accounts/folders bootstrap, inbox/sent/drafts list, pagination, read/unread filter, live message reader with sanitized HTML and plain-text fallback.
- Loading skeletons, empty states, error/re-auth banners with retry, refresh and 30-second polling fallback.
- Mark read/unread, archive/unarchive, trash/restore actions wired through the backend (unit-tested; live verification remained read-only).
- Agent tools: `mailbox_status`, `mailbox_list_folders`, `mailbox_list_messages`, `mailbox_get_message`.
- **Verified live:** 1 account, 9 folders, real message list with pagination, sanitized message detail, REST backend and agent-tool paths. 24 Python tests and 15 UI tests pass; Hermes validate/doctor pass with 5 tools. See `PHASE2.md`.

### Phase 3 — Compose, drafts, reply, forward, send (complete)

- **Implemented.** Compose sheet with To/Cc/Bcc recipient chips, subject, plaintext/HTML body format, signature toggle, include-original toggle, validation, and review-before-send confirmation.
- Save draft, reply, forward, send confirmation, process-local idempotency ledger, duplicate/concurrent/uncertain-send protection, and folder refresh.
- Agent tools remain read-only; no send or draft tool is exposed to the model-facing agent surface.
- **Automated verification:** 33 Python tests and 17 UI tests pass; typecheck, bundle checks, Hermes validate/doctor pass; safe live validation checks pass.
- **Exit verified:** after enabling the Zoho send scope and re-authorizing, one approved test email was sent to `recipient@example.com`; the idempotent replay returned `replayed: true`; Zoho Sent contained exactly one matching message. See `PHASE3.md`.

### Phase 4 — Polish, verification, install (implementation + verification complete; user toggle pending)

- **Implemented.** Focus trap and focus restoration in compose, initial focus by mode, confirmation focus handling, dialog ARIA, reader aria labels, semantic listitem wrappers, reduced-motion and responsive checks, mobile compose viewport fix.
- AA contrast, banned-style scan, exact-copy/brand checks, and eight dark/light desktop/mobile/compose screenshots reviewed.
- 33 Python tests, 18 UI tests, typecheck, bundle checks, `hermes plugins validate .`, and `hermes plugins doctor . --ci` all pass.
- Desktop half reconciled to `~/.hermes/desktop-plugins/mailbox/plugin.js` with matching MD5.
- **Remaining manual step:** launch Hermes Desktop in the normal session and enable **Capabilities → Plugins → Mailbox** (desktop halves are opt-in per machine). A real Hermes Desktop render caught that the stylesheet was not mounted by the plugin runtime; fixed by rendering a plugin-scoped `<style>` element in `MailboxView` and covered by a regression test. See `PHASE4.md`.

### Phase 5 — Post-MVP (optional)

Attachments, labels/folders management, bulk actions, threads, scheduled send, offline cache, notifications, advanced search, and optional Hermes AI actions.

---

## 8. Test and verification plan

### Automated

- Python:
  - Service tests mock `ctx.call_mcp` and assert the exact Zoho tool and argument shape for every operation.
  - Route tests with FastAPI `TestClient`; no skipped tests.
  - Security tests: unlisted tool rejected, raw passthrough absent, HTML sanitizer strips scripts/event handlers, URL policy blocks dangerous schemes, send idempotency/lock works.
- Desktop:
  - `tsc --noEmit`.
  - Node test suite for route/nav/palette registration, API client mapping, compose validation, send confirmation.
  - Husain design-system tests: exact palette/radii/typography, WCAG AA contrast ≥ 4.5:1, zero banned styling, scoped CSS (no `:root`/`body` leaks), brand clear space, theme persistence and `husain:themechange`, `ThemeSwitch` state.
  - Bundle contract: allowed externals only, no dynamic import/eval/raw fetch/`window.hermesDesktop`, `node --check`.
- Hermes gates:
  - `hermes plugins validate .`
  - `hermes plugins doctor . --ci`
  - `hermes plugins show mailbox` after enabling.

### Visual

- Headless Chromium screenshots of the real CSS/token constants at desktop and mobile widths, in Obsidian Dark and Alabaster Light, for:
  - inbox with messages; empty inbox; message reader; compose sheet; send confirmation; error/re-auth banner; loading skeletons.
- Inspect screenshots for readable contrast, correct card elevation, neutral focus/selection states, and zero colour leakage.

### End-to-end

- Symlink the dev folder to `$HERMES_HOME/plugins/mailbox` (folder name must equal `mailbox`).
- `hermes plugins enable mailbox --no-allow-tool-override`; confirm `plugins.enabled` and verify backend route mounting.
- Toggle the desktop half on in **Capabilities → Plugins** (package desktop halves ship off by default; this is separate from the Python enable gate).
- In a fresh Hermes chat session, call `mailbox_list_folders` and report a field.
- In Hermes Desktop: open Mailbox, load folders, read a message, send a test message to a user-owned address (with explicit approval), and confirm it in Zoho Sent.
- Restore any temporary preferences or test data.

---

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| REST backend cannot reach `ctx.call_mcp` in the current Hermes isolation mode | Phase 0 spike before UI; use plugin-local in-process service bridge; if blocked, use an in-process dispatcher over the plugin’s registered tools; never bypass native MCP. |
| Zoho MCP server name/endpoint/schema is unknown at project start | Treat Phase 0 as a clean discovery step: configure the real server from scratch, record live schemas in `mcp_contracts.py`, and verify with a live read before coding UI. |
| Large email HTML exceeds `ctx.call_mcp` 64 KB cap | Surface `truncated`; prefer plain-text fallback; show explicit “open in Zoho” path; never render partial HTML as complete. |
| Zoho HTML contains active content or trackers | Server-side allowlist sanitizer + sandboxed iframe + blocked remote images by default + safe external-link handling. |
| Duplicate send on timeout/retry | Client-generated idempotency key, backend send lock, no automatic retry on uncertain outcomes, confirmation step. |
| Zoho server has broader scopes than MVP needs | Code-level tool allowlist, block destructive/admin tools, document optional narrower Zoho scopes for later. |
| Desktop half appears missing after install | Check both gates: Python `plugins.enabled` and renderer **Capabilities → Plugins** toggle; for unified packages verify the `desktop-plugins/mailbox` mirror is current. |
| Theme or brand drift from Husain system | Token module + automated design-system tests + both-theme screenshots; no hardcoded colors in components. |

---

## 10. Decisions needed before implementation

1. **Send scope:** Should the first usable version allow live sending, or stay read-only until the send flow is verified? **Recommended:** read-only first, then enable send behind confirmation.
2. **Account scope:** Primary Zoho account only, or every account returned by `ZohoMail_list_accounts`? **Recommended:** expose all returned accounts with explicit selector and account-scoped requests.
3. **Agent autonomy:** May the chat agent send email, or only read/search? **Recommended:** no autonomous sending; read-only tools, with UI confirmation for send.
4. **Attachments:** Required in MVP or a later phase? **Recommended:** later phase because upload/download and the 64 KB MCP result cap need separate design.
5. **Theme behaviour:** Use the plugin’s own Husain polarity switch or mirror Hermes Desktop’s current theme automatically? **Recommended:** own switch, initialized from the host preference and persisted under `husain-theme`.

---

## 11. First implementation slice after approval

1. Configure the real Zoho Mail MCP server from scratch, record its live schema, and run the Phase 0 read-only integration spike.
2. Scaffold the `mailbox` plugin and the TypeScript/esbuild Husain design foundation.
3. Build the static `/mailbox` shell in both polarities with sidebar nav + palette registration.
4. Wire accounts → folders → message list → reader against Zoho MCP.
5. Add compose/draft/send with confirmation and end-to-end verification.

---

## 12. Phase 5 — Optional follow-ups (complete)

The approved optional follow-ups were built together using the defaults:

- **Search**: topbar quick search + advanced filters (From, Subject/body, date range, folder,
  unread/read, has attachment). Searches all folders by default, with current-folder/specific-folder
  scoping and server-side pagination. Built from the live Zoho search builder tools and
  `ZohoMail_search_mail_advanced`.
- **Threads**: collapsible Conversation panel in the reader, loaded on demand via
  `ZohoMail_get_conversation_info` + `ZohoMail_get_conversation_mails`, with thread read/unread
  actions only.
- **Attachments**: incoming metadata + native save-dialog download; outgoing upload while
  composing; 10 MB per-file cap; executable/script extensions blocked.
- **Rich-text compose**: bold, italic, underline, bulleted/numbered list, quote, link, clear
  formatting, and plain-text/HTML toggle.

See `PHASE5.md` for the verified live MCP contract, implementation details, and test results.
