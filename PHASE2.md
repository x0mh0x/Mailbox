# Phase 2 — Read-Only Mailbox MVP

**Status:** Complete — live Zoho Mail reads work through the Hermes plugin backend and desktop client.

## Backend delivered

- Zoho `executeTool` HTTP-like envelope parsing and DTO normalization:
  - accounts (`ZohoMail_list_accounts`)
  - folders (`ZohoMail_list_folders`)
  - message summaries (`ZohoMail_list_mails`) with pagination and read/unread status
  - message detail (`ZohoMail_get_mail`, `ZohoMail_get_mail_html`, plain-text fallback)
- Conservative HTML sanitizer in `core/sanitize.py`:
  - allowlisted structural tags only
  - strips scripts, styles, forms, iframes, SVGs, event handlers, and images
  - allows only `http:`, `https:`, and `mailto:` links
  - returns plain text for snippets and fallback
  - reports blocked remote images
- Phase 2 message actions:
  - mark read / mark unread (`ZohoMail_mark_mails_as_read`, `ZohoMail_mark_mails_as_unread`)
  - archive / unarchive (`ZohoMail_archive_mails`, `ZohoMail_unarchive_mails`)
  - move to Trash (`ZohoMail_move_mails` using the account's Trash folder id)
  - restore from Trash (`ZohoMail_restore_mails_from_trash`)
- Stable error mapping for `reauth_required`, `mcp_unavailable`, `mcp_not_allowed`, `timeout`, `zoho_error`, and `result_truncated`.
- REST routes under `/api/plugins/mailbox`:
  - `GET /accounts`
  - `GET /folders`
  - `GET /messages`
  - `GET /messages/{message_id}`
  - `POST /messages/read-state`
  - `POST /messages/archive`
  - `POST /messages/trash`
  - `POST /messages/restore`
- Agent tools registered and declared in `plugin.yaml`:
  - `mailbox_status`
  - `mailbox_list_folders`
  - `mailbox_list_messages`
  - `mailbox_get_message`
  - `mailbox_probe` (diagnostic retained)

## Desktop UI delivered

- Typed REST client in `desktop-src/src/api/client.ts` with error normalization.
- `useMailbox` data hook:
  - account/folder bootstrap
  - paginated message loading and "Load more"
  - unread filter and local loaded-mail search
  - message detail loading
  - refresh and 30-second polling fallback
  - read/unread, archive/unarchive, trash/restore actions
- Live `MailboxView` with Husain dark/light styling:
  - loading skeletons
  - empty states for empty folders, unread filter, and missing accounts/folders
  - reconnect banner for OAuth failures
  - error banners with retry
  - sanitized HTML reader and plain-text fallback
  - truncation and blocked-image notices
  - action error banner with dismiss
- Compose remains a clearly labeled preview with saving/sending disabled until Phase 3.

## Verification

### Live read-only proof

- `GET /api/plugins/mailbox/health` → 200, `phase: 2`, `context_ready: true`
- `GET /api/plugins/mailbox/accounts` → 200, 1 account
- `GET /api/plugins/mailbox/folders` → 200, 9 folders:
  Inbox, Drafts, Sent, Archive, Spam, Trash, Outbox, Snoozed, Templates
- `GET /api/plugins/mailbox/messages` → 200, real messages returned with `nextPageToken`
- `GET /api/plugins/mailbox/messages/{id}` → 200:
  - `bodyMode: html`
  - sanitized HTML body returned
  - plain-text fallback returned
  - `bodyTruncated: false`
  - 2 remote images blocked
- Fresh Hermes session called `mailbox_list_folders` and returned the live folder names.

### Automated

- Python backend/service/route tests: **24 pass**.
- Desktop UI tests: **15 pass** (7 suites), including live-state rendering, loading/empty/reauth/fallback states, API client mapping, error normalization, theme, and Husain guardrails.
- `npm run typecheck` — passed.
- `npm run build:promote` — passed; `desktop/plugin.js` is 71,241 bytes with only the allowed externals.
- `node --check desktop/plugin.js` — passed.
- `hermes plugins validate .` — passed, including desktop surface lint.
- `hermes plugins doctor . --ci` — passed: 5 tools registered, 0 hooks.

## Safety notes

- Live verification was read-only. No real message was marked read/unread, archived, trashed, or restored during verification; those actions are covered by unit tests with mocked MCP responses and require explicit user action in the UI.
- The Zoho MCP server rejects delete-tool schema requests with "Delete tools are disabled on this server", so permanent deletion is not reachable.
- Send, draft, reply, forward, and attachment upload remain blocked by the code allowlist until Phase 3.

## Next

Phase 3 wires compose, save draft, reply, forward, send confirmation, and idempotency against the live Zoho tools.
