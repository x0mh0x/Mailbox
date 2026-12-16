# Phase 7 — Inbox Fundamentals

**Status:** Complete — labels/flags/move-to-folder, draft resume/edit, keyboard shortcuts, and
automatic mark-read-on-open. Multi-select/bulk actions and the mark-read preference toggle were
added and then removed at the user's request to keep the UI uncluttered.

## Live Zoho MCP contract captured on 2026-12-16

Read-only schema/catalog inspection against the live `zoho-mail` server:

- **Labels**
  - `ZohoMail_list_labels` — `path_variables.accountId`; returns `{ labels: [{ labelId, labelName, labelColor }] }`.
  - `ZohoMail_create_label` — `body.labelName` (required), optional `body.labelColor`; max 200 chars.
  - `ZohoMail_apply_mail_labels` / `ZohoMail_remove_mail_labels` — `body.labelIds` (required, max 100)
    plus `messageIds` (max 250) and/or `threadIds`.
- **Flags**
  - `ZohoMail_apply_mail_flag` — `body.flagId` integer `1` (Info), `2` (Important), `3` (Follow-up),
    plus `messageIds`.
  - `ZohoMail_clear_mail_flag` — `body.messageIds`.
- **Move to folder**
  - `ZohoMail_move_mails` — `body.destinationFolderId` + `messageIds`.
- **Drafts**
  - There is no dedicated delete-draft tool; drafts are messages in the Drafts folder.
  - Resuming a draft uses the existing `get_mail` / `get_mail_html` / `get_mail_plain_content` tools
    plus `list_mail_attachments`.
  - Saving an existing draft uses `ZohoMail_save_mail_draft` with `draftId`.
  - Sending a resumed draft uses `ZohoMail_send_mail`; the plugin then moves the original draft
    message to Trash (best effort, once per successful send).
  - Draft attachments are carried with `attachmentsCopy: [{ messageId, attachmentId }]` in
    send/draft bodies.

## Backend delivered

- `core/contracts.py` — Phase 7 tool constants (`list_labels`, `create_label`, `apply_mail_labels`,
  `remove_mail_labels`, `apply_mail_flag`, `clear_mail_flag`) added to `PHASE7_MAIL_TOOLS` and
  `ALLOWED_MAIL_TOOLS`. Agent tools remain the same five read-only tools.
- `core/normalize.py` — `normalize_labels`; message summaries now carry `flagId`, `labelIds`,
  `bccAddress`, and `draftId`; recipient fields are HTML-unescaped.
- `core/compose.py` — validates and forwards `attachmentsCopy`.
- `core/service.py`:
  - `list_labels`, `create_label`, `apply_labels(remove=)`, `apply_flag`, `move_messages`
  - `get_draft` — builds compose-ready state (recipients, subject, body, content type,
    attachments, draftId)
  - `send_mail` — after a successful non-replayed send, moves an associated `draftId` to Trash
- REST routes:
  - `GET /labels`, `POST /labels`
  - `POST /messages/labels` (`action: apply|remove`)
  - `POST /messages/flag` (`flagId: 0|1|2|3`)
  - `POST /messages/move`
  - `GET /drafts/{message_id}`

## Desktop UI delivered

- **Organize panel** — opened from the reader's more-actions button:
  - Move to folder (current folder excluded)
  - Flag (None / Info / Important / Follow-up)
  - Labels with checkboxes, create-label input, and Apply labels
  - Works on the currently selected message
- **Draft resume/edit** — in the Drafts folder, the reader shows an **Edit draft** button.
  Compose opens with recipients, subject, body, content type, attachments, and draft id loaded;
  Save draft updates the existing draft, and sending removes the original draft after success.
- **Keyboard shortcuts** — `j`/`↓`, `k`/`↑`, `r`, `f`, `u`, `e`, `#`, `/`, `?`, `Esc`; ignored
  while typing, while a compose dialog is open, or with modifier keys. A `?` shortcuts dialog and
  topbar keyboard button are included.
- **Mark read on open** — always on. An unread message is marked read as soon as it is selected,
  using the list summary immediately so moving quickly to the next message cannot cancel it.

## Verification

- Python tests: **110 pass** (service and route tests for labels, flags, move, draft detail,
  draft cleanup on send, `attachmentsCopy`, and validation).
- Desktop UI tests: **33 pass** (organize panel, draft resume, keyboard shortcuts, plus API client
  mappings; regression tests confirm no bulk checkboxes/bulk bar or mark-read toggle render).
- `npm run typecheck` — passed.
- `npm run build:promote` — passed; bundle is 258,041 bytes with only allowed externals.
- `hermes plugins validate .` and `hermes plugins doctor . --ci` — passed.
- Live read-only checks after gateway restart:
  - `GET /api/plugins/mailbox/labels` → 200 `{ labels: [] }`
  - `GET /api/plugins/mailbox/drafts/{id}` → 200 with compose-ready draft shape
  - Validation-only requests for invalid flag, folder, label, and label name returned 400 with
    the expected error codes. No live Zoho mutation (label/flag/move/send) was performed during
    verification.
