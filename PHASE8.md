# Phase 8 — Additional AI Features

**Status:** Complete — smart compose, natural-language search, inbox digest, translation,
quick replies, and subject-line suggestions.

All features use Hermes' host-owned `ctx.llm` facade, require an explicit user action, treat
email content as untrusted data, and never send mail automatically.

## Backend delivered

- `core/ai.py`:
  - `smart_compose` — writes a subject + body from a short prompt with tone (professional /
    friendly / direct) and length (short / standard / detailed); returns structured JSON.
  - `suggest_search_filters` — converts a natural-language request into Mailbox search filters
    (`text`, `from`, `dateFrom`, `dateTo`, `folderId`, `status`, `hasAttachment`) using the
    provided folder list and today's date; drops unknown folder ids, invalid dates, and invalid
    statuses.
  - `summarize_inbox` — builds a digest from up to 25 unread messages (sender, subject, date,
    snippet) with `tldr`, `highlights`, `actionItems`, and `dates`.
  - `translate_text` / `translate_message_for_conversation` — translates the plain-text body of
    a message into a validated target language.
  - `suggest_quick_replies` / `quick_replies_for_message` — suggests three short reply options.
  - `suggest_subject_lines` — suggests three concise subject lines from a draft body.
- `core/runtime.py`: `smart_compose`, `suggest_search`, `digest`, `translate_message`,
  `quick_replies`, `subject_lines`.
- REST routes:
  - `POST /ai/compose`
  - `POST /ai/search-filters`
  - `POST /ai/digest`
  - `POST /messages/{message_id}/translate`
  - `POST /messages/{message_id}/quick-replies`
  - `POST /ai/subject-lines`

## Desktop UI delivered

- **Smart compose** (New message mode): a prompt field, tone/length selectors, and Generate
  button; writes a subject (when blank) and body into the compose editor for review/editing.
- **Natural-language search** (Advanced search panel): a describe-your-search field with an
  **AI search** button. Applies the returned filters, runs the existing server search, and shows
  the AI explanation in the search summary.
- **Inbox digest** (message list header): a **Digest** button summarizing unread messages in the
  current folder, shown in a card above the list with TL;DR, highlights, action items, dates,
  dismiss, loading, and error/retry states.
- **Translate** (reader AI tools row): opens a translate panel with a target-language selector;
  shows the translated body with loading/error/retry states. Original message stays untouched.
- **Quick replies** (reader AI tools row): generates three suggestion chips; clicking one opens
  Reply compose prefilled with that text.
- **Subject suggestions** (compose Subject field): a **Suggest** button generates three subject
  chips; clicking one fills the Subject field.

## Verification

- Python tests: **129 pass** (added AI feature tests and route tests).
- Desktop UI tests: **38 pass** (added UI and API client tests for all six features).
- `npm run typecheck` — passed.
- `npm run build:promote` — passed; bundle is 282,310 bytes with only allowed externals.
- `hermes plugins validate .` and `hermes plugins doctor . --ci` — passed.
- Live checks through the gateway after restart:
  - `POST /ai/compose` → 200 subject + body from the active Hermes model.
  - `POST /ai/search-filters` → 200 structured filters + explanation.
  - `POST /messages/{id}/translate` → 200 French translation.
  - `POST /messages/{id}/quick-replies` → 200 three reply suggestions.
  - `POST /ai/subject-lines` → 200 three subject suggestions.
  - `POST /ai/digest` → 400 `no_unread` because the inbox currently has no unread messages
    (unit/route tests cover the populated digest path).
- No mail was sent and no Zoho mailbox state was changed during verification.
