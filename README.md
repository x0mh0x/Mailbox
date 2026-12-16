# Mailbox — Hermes Agent Plugin

An in-Hermes mailbox for **Zoho Mail**, built with the Husain Obsidian & Alabaster
Monochrome Bento design system. Mailbox combines a desktop email client with five
read-only agent tools and connects to Zoho only through **your own Zoho Mail MCP server**
and Hermes' native MCP client.

![Mailbox in Obsidian Dark](screenshots/mailbox-desktop-dark.png)

## Features

- **Inbox and reader** — folders, unread filtering, pagination, search, thread view,
  sanitized HTML, plain-text fallback, blocked remote images with opt-in loading, and an
  **Open in Zoho** fallback for truncated messages or oversized attachments.
- **Compose and send** — drafts, reply, forward, To/Cc/Bcc recipient chips, rich-text or
  plain-text bodies, attachments, signatures, review-before-send confirmation, and
  idempotency that survives gateway restarts.
- **Inbox organization** — read/unread, archive, trash/restore, move to folder, flags,
  and labels. Opening an unread message marks it read automatically.
- **Recipient autocomplete** — recent senders and recipients ranked from Inbox and Sent.
- **Hermes AI actions** — summarize an email or thread, draft a reply, improve a draft,
  smart compose, suggest subject lines, natural-language search filters, inbox digest,
  translation, and quick replies. Every AI action is user-triggered.
- **Agent tools** — `mailbox_probe`, `mailbox_status`, `mailbox_list_folders`,
  `mailbox_list_messages`, and `mailbox_get_message` are read-only. Mutation operations
  remain backend-only and are never exposed to the model.
- **Husain design system** — Obsidian Dark and Alabaster Light polarities, tactile theme
  switch, monochrome Bento surfaces, WCAG AA contrast, responsive desktop/mobile layouts,
  and reduced-motion support.

## Screenshots

| Obsidian Dark | Alabaster Light |
| --- | --- |
| ![Desktop dark](screenshots/mailbox-desktop-dark.png) | ![Desktop light](screenshots/mailbox-desktop-light.png) |
| ![Compose dark](screenshots/mailbox-compose-dark.png) | ![Compose light](screenshots/mailbox-compose-light.png) |

Additional mobile screenshots are in [`screenshots/`](screenshots/).

## Requirements

- Hermes Agent **v1.0.4 or newer**
- Hermes Desktop for the Mailbox UI
- A Zoho Mail account
- A Zoho MCP server with Zoho Mail enabled and authenticated through Hermes
- A Hermes model configuration for the optional AI actions

## Quick start

### 1. Connect your own Zoho Mail MCP server

Create a Zoho Mail MCP server in the [Zoho MCP portal](https://mcp.zoho.com), copy its
private Streamable HTTP endpoint, and add it to Hermes under the exact key `zoho-mail`:

```bash
hermes mcp add zoho-mail --url "https://<your-zoho-mcp-server>/mcp/<your-private-server-id>/message" --auth oauth
hermes mcp login zoho-mail --flow browser
hermes mcp test zoho-mail
```

Treat that endpoint like a password. It is not included in this repository.

### 2. Install Mailbox

From the Hermes plugin catalog after listing:

```bash
hermes plugins install mailbox --enable
```

Or directly from GitHub:

```bash
hermes plugins install x0mh0x/Mailbox --enable
```

### 3. Grant the plugin access to your MCP server

```bash
hermes config set plugins.entries.mailbox.mcp_allowlist '["zoho-mail"]'
hermes gateway restart
```

### 4. Enable the desktop half

In Hermes Desktop, open **Capabilities → Plugins → Mailbox** and enable it. Then open
**Mailbox** from the sidebar or command palette.

For the complete Zoho MCP setup, the exact required ZohoMail tools, verification steps,
updating, and troubleshooting, see **[SETUP.md](SETUP.md)**.

## Privacy, security, and disclosures

- **No credentials in the plugin.** Mailbox stores no Zoho credentials, OAuth tokens, API
  keys, or private MCP endpoint URLs. Hermes owns the MCP connection and OAuth token.
- **No direct Zoho client.** All email operations use `ctx.call_mcp` through Hermes' MCP
  client. There is no custom Zoho REST, SMTP, IMAP, or OAuth implementation in the plugin.
- **Third-party data flow.** Email metadata, message content, attachment data, and draft
  text are read from Zoho through your MCP server. Optional AI actions send the relevant
  email or draft text to the model provider configured in Hermes.
- **Mutations require user action.** The five agent tools are read-only. Opening an unread
  message marks it read. Sending requires a review-and-confirm dialog. Archive, trash,
  restore, move, label, flag, draft, reply, forward, and send operations are exposed only
  through the desktop REST backend. Permanent deletion is not implemented.
- **Local plugin state.** A send-idempotency ledger is stored at
  `$HERMES_HOME/plugin-data/mailbox/send-ledger.json` for up to 24 hours, capped at 1,000
  entries, to prevent duplicate sends across retries and restarts. It contains no
  credentials or message bodies.
- **Remote images and HTML.** Remote images are blocked by default and load only when the
  user clicks **Load images**. The server-side sanitizer strips scripts, event handlers,
  and active content. External links and **Open in Zoho** use the desktop SDK.
- **Attachments.** Uploads and saves use the OS file picker through the plugin SDK.
  Zoho MCP responses are capped at roughly 48 KB; larger downloads are directed to Zoho.
- **AI safety.** Every AI feature is explicitly user-triggered. Email content is treated
  as untrusted data in prompts. AI requests go through Hermes' `ctx.llm` facade, so the
  plugin never sees model API keys.
- **No telemetry, self-updaters, or background shell processes.** Mailbox does not report
  usage, replace its own files, or spawn shell commands.

## Development

```bash
# Python tests
python3 -m pip install -r requirements-dev.txt
python3 -m unittest discover -s tests

# Desktop UI checks and build
cd desktop-src
npm ci
npm run typecheck
npm test
npm run build:promote
```

The committed desktop bundle is [`desktop/plugin.js`](desktop/plugin.js). It imports only
`@hermes/plugin-sdk`, `react`, and `react/jsx-runtime`.

Run the same Hermes validation used by catalog admission:

```bash
hermes plugins validate . --install-deps
hermes plugins doctor . --ci
```

## Project structure

```text
plugin.yaml                 Hermes plugin manifest
__init__.py                 read-only agent tools and context bridge
core/                       Zoho MCP service, normalization, sanitizer, AI, ledger
dashboard/                  FastAPI routes under /api/plugins/mailbox/
desktop/plugin.js           built Hermes Desktop bundle
desktop-src/                TypeScript/React source, esbuild pipeline, tests
assets/                     Husain brand asset
screenshots/                dark/light desktop, mobile, and compose previews
tests/                      Python unit and route tests
SETUP.md                    end-user Zoho MCP and plugin setup
PLAN.md                     implementation plan
PHASE0.md–PHASE9.md         phase history and verification notes
```

## Phase history

- [PHASE0.md](PHASE0.md) — live Zoho MCP integration proof
- [PHASE1.md](PHASE1.md) — Husain design foundation
- [PHASE2.md](PHASE2.md) — live read-only Mailbox MVP
- [PHASE3.md](PHASE3.md) — compose, drafts, reply, forward, guarded send
- [PHASE4.md](PHASE4.md) — accessibility and verification
- [PHASE5.md](PHASE5.md) — search, conversations, attachments, rich text
- [PHASE6.md](PHASE6.md) — AI summarize, reply draft, improve, thread summary
- [PHASE7.md](PHASE7.md) — labels, flags, folder moves, draft resume, shortcuts
- [PHASE8.md](PHASE8.md) — smart compose, AI search, digest, translate, quick replies
- [PHASE9.md](PHASE9.md) — persistent send idempotency, autocomplete, Open in Zoho

Current plugin version: **0.8.0**.
