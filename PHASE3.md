# Phase 3 — Compose, Drafts, Reply, Forward, Guarded Send

**Status:** Complete — approved live test email sent and verified in Zoho Sent; idempotent replay confirmed no duplicate.

## Backend delivered

- Compose payload validation and Zoho body construction in `core/compose.py`:
  - recipient parsing and validation (comma/semicolon lists, `Name <email>` support)
  - sender, subject, content, and content-type validation
  - plaintext and HTML body support
  - signature and include-original-content flags
  - draft id support
- Service methods:
  - `save_draft` → `ZohoMail_save_mail_draft`
  - `send_mail` → `ZohoMail_send_mail`
  - `reply_to_message` → `ZohoMail_reply_to_mail`
  - `forward_message` → `ZohoMail_forward_mail`
- Idempotency and duplicate-send protection in `core/idempotency.py`:
  - every send/reply/forward requires an `idempotencyKey`
  - key is sent to Zoho as `applicationMessageId`
  - duplicate request after success returns the cached result with `replayed: true` and does not call MCP again
  - concurrent request with the same key gets `send_in_progress` (409)
  - ambiguous failures (timeout/truncated/unknown) mark the key uncertain and block retries until the user checks Sent
  - definite failures (auth, validation, unavailable MCP, Zoho 4xx) clear the key so a corrected retry is safe
- REST routes:
  - `POST /drafts`
  - `POST /messages/send`
  - `POST /messages/{message_id}/reply`
  - `POST /messages/{message_id}/forward`
- Agent tools remain read-only; no send/draft tool was added to the model-facing agent surface.
- Attachment upload remains blocked.

## Desktop UI delivered

- Full `ComposeSheet` supporting three modes:
  - new message
  - reply (prefilled recipient, `Re:` subject, include-original toggle)
  - forward (`Fwd:` subject, include-original toggle)
- Recipient chip fields for To/Cc/Bcc with add/remove, Enter/comma/semicolon commit, validation, and inline errors.
- Subject, plaintext/HTML body format, Zoho signature toggle, and include-original-message toggle.
- Save draft with success/error status.
- Review-before-send confirmation card showing From, To, Cc/Bcc, Subject, Format, Signature, and body preview.
- Stable idempotency key per compose content; the key regenerates only when the content changes.
- Send/reply/forward errors shown inline; uncertain-send outcomes surface the backend warning to check Sent.
- Reply and Forward toolbar buttons in the reader are enabled when a message is selected.
- Successful send/draft operations refresh folders and the current folder list.

## Verification

### Automated

- Python service/route tests: **33 pass**.
  - includes draft body construction, send body construction, reply/forward fields, duplicate-send cache replay, concurrent-send rejection, uncertain-send retry blocking, definite-failure retry, validation errors, and route wiring.
- Desktop UI tests: **17 pass** (7 suites).
  - includes compose rendering, reply/forward prefill, compose intent opening from `MailboxView`, API client compose methods, error normalization, and all prior Husain checks.
- `npm run typecheck` — passed.
- `npm run build:promote` — passed; `desktop/plugin.js` is 95,273 bytes with only the allowed externals.
- `node --check desktop/plugin.js` — passed.
- `hermes plugins validate .` — passed.
- `hermes plugins doctor . --ci` — passed: 5 read-only agent tools, 0 hooks.
- Live approved send/replay/Sent verification — passed.
- Screenshots refreshed and reviewed.

### Safe live validation (no mail sent or saved)

- `GET /api/plugins/mailbox/health` → 200, `phase: 3`, `context_ready: true`
- `POST /messages/send` missing recipient → 400 `missing_recipient`
- `POST /messages/send` missing idempotency key → 400 `missing_idempotency_key`
- `POST /drafts` invalid content type → 400 `invalid_content_type`

## Live send verification (complete)

The user approved sending one test email to `recipient@example.com` and re-authorized Zoho Mail with the required send scope.

- First send:
  - `POST /api/plugins/mailbox/messages/send` → 200, `ok: true`
  - `idempotencyKey: mailbox-live-test-20261216-003`
  - `replayed: false`
- Replay of the same request:
  - 200, `ok: true`
  - `replayed: true`
- Sent-folder verification:
  - Sent folder found
  - 7 recent messages checked
  - **exactly 1 message** matched the test subject
  - recipient matched `recipient@example.com`
- The earlier blocked attempt (`INVALID_OAUTHSCOPE`) was confirmed not present in Sent.

This satisfies the Phase 3 exit criterion: one approved live send, verified in Zoho Sent, with no duplicate on replay.

## Notes

- The idempotency ledger is process-local (gateway lifetime), which covers UI retries and concurrent requests. A durable cross-restart ledger can be added later if required.
- Compose uses a plain textarea for HTML source in HTML mode; a rich-text editor is a later polish item.
- Attachments are not part of Phase 3.
