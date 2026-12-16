# Phase 9 — Reliability / Hardening

**Status:** Complete — cross-restart send idempotency, recipient autocomplete, and
Open in Zoho fallbacks.

## Backend delivered

- **Persistent send ledger** (`core/idempotency.py`, `core/runtime.py`):
  - The gateway runtime now backs `SendLedger` with
    `$HERMES_HOME/plugin-data/mailbox/send-ledger.json` (mode `0600`, parent directory
    `0700`) instead of process memory alone.
  - Writes are atomic (`mkstemp` + `fsync` + `os.replace`) so a gateway crash cannot leave
    a half-written ledger.
  - Entries expire after 24 hours and the ledger is capped at 1,000 entries.
  - A send left `in_progress` when the gateway restarts becomes `uncertain`, which blocks
    an accidental retry and tells the user to check Sent.
  - Definite failures are cleared and can be retried with the same key.
  - A corrupt or unwritable ledger degrades safely: sends still work, and ledger failures
    are logged rather than surfaced as send errors.
- **Recipient autocomplete** (`core/service.py`):
  - `list_contacts(account_id)` indexes up to 50 recent messages from Inbox and Sent,
    extracts senders and To/Cc recipients with `email.utils.getaddresses`, de-duplicates
    by address, ranks by frequency, and returns at most 50 contacts.
  - The account's own address is excluded, and Sent messages contribute recipients rather
    than the account itself as a sender.
  - Results are cached per account for five minutes; one unavailable folder does not
    block the other.
  - New read-only REST route: `GET /contacts?accountId=me`.
- **Regional webmail URLs** (`core/normalize.py`):
  - Account DTOs now include `webmailBase`, derived from Zoho's `incomingServerName`
    (`pop.mail.zoho.in` → `https://mail.zoho.in`) or country code, with
    `https://mail.zoho.com` as the safe fallback.

## Desktop UI delivered

- **Recipient typeahead** (`ComposeSheet.tsx`, `useMailbox.ts`):
  - Contacts load during startup and account switches without blocking the mailbox.
  - To/Cc/Bcc inputs show a monochrome Husain-styled listbox after typing, matching on
    name or email, excluding already-added recipients, and limiting to six suggestions.
  - Supports mouse selection plus Arrow Up/Down, Enter to pick, and Escape to dismiss.
  - Uses `role="combobox"` / `role="listbox"` semantics and keeps the input focused while
    selecting.
- **Open in Zoho fallback** (`MailboxView.tsx`, `useMailbox.ts`):
  - The reader footnote, truncated-body warning, and oversized-attachment error each offer
    **Open in Zoho**.
  - Opens `{webmailBase}/zm/#mail/folder/{folderId}/p/{messageId}` through
    `ctx.os.openExternal`, with a clear inline error if the host cannot open a browser.

## Verification

- Python tests: **140 pass** (new ledger persistence/replay tests, contact ranking/cache
  tests, webmail-base tests, and the `/contacts` route test).
- Desktop tests: **41 pass** (new suggestion filtering, webmail URL, contacts REST, and
  fallback rendering tests).
- `npm run typecheck` — passed.
- `npm run build:promote` — passed; bundle is **291,174 bytes** with only
  `@hermes/plugin-sdk`, `react`, and `react/jsx-runtime` as externals.
- `hermes plugins validate .` and `hermes plugins doctor . --ci` — passed for mailbox
  `0.8.0` with 5 tools and 0 hooks.
- Gateway restarted; desktop mirror MD5 matches the workspace bundle:
  `4f8155243587c1d3c04a2c5f7d8256f1`.
- Live read-only checks after restart:
  - `GET /api/plugins/mailbox/health` → 200, context ready.
  - `GET /api/plugins/mailbox/accounts` → 200 with
    `webmailBase: https://mail.zoho.in`.
  - `GET /api/plugins/mailbox/contacts?accountId=me` → 200 with ranked recent contacts
    and the account's own address excluded.
- No mail was sent and no Zoho mailbox state was changed during verification.
