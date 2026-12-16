# Phase 5 — Optional Follow-ups (Search, Conversations, Attachments, Rich Text)

**Status:** Implemented and verified against the live Zoho MCP schemas; backend and desktop tests green.

All four optional follow-ups were built together using the defaults:

1. **Search** — simple search plus advanced filters.
2. **Thread / conversation view** — collapsible Conversation panel in the reader.
3. **Attachments** — metadata + native save-dialog download; upload while composing (10 MB cap; executable/script extensions blocked).
4. **Rich-text compose** — formatting toolbar and plain-text/HTML toggle.

## Live Zoho MCP contract captured on 2026-12-16

Schemas were read from the live `zoho-mail` server through `ZohoMCP_getSchema`, and read-only calls confirmed the response shapes.

### Search

- Builders return `{ "query": "..." }`:
  - `ZohoMail_build_content_search_query` — subject + body with `operator: "OR"` returns
    `(SUBJECT=( term ) || CONTENT=( term ))`.
  - `ZohoMail_build_address_search_query` — `from` filter.
  - `ZohoMail_build_meta_search_query` — `folderid`, `unread`, `between` (inclusive
    `dd-MMM-yyyy,dd-MMM-yyyy`; converts to `RECEIVEDTIME=( ... )`).
  - `ZohoMail_build_attachment_search_query` — `hasattach`.
  - `ZohoMail_combine_search_queries` — merges two queries with `AND`.
- The meta builder only exposes an unread boolean. For read messages the verified live query is
  `STATUS=( 1 )` (unread is `STATUS=( 0 )` via the builder).
- `ZohoMail_search_mail_advanced` requires `mcpquery` and `userQuery`; limit is 1–25.
  - Live result items use `messageId`, `subject`, `summary`, `from`, `to`, `receivedtime`
    (display label), `foldername`, `folderid`, `priority`, `flag`.
  - The final array item is a cursor: `{ lastIndexedTime, hasMoreResults, lastMessageId }`.
  - The plugin encodes that cursor as an opaque base64url `pageToken` and decodes it for the
    next page.

### Conversations / threads

- `ZohoMail_get_conversation_info` returns `threadSubject`, `threadSummary`, `threadCount`,
  `threadUnreadCount`, `entireThreadUnread`, `threadStatus`, `threadHasAttachment`,
  `threadSender`, `threadSenderAddress`, flags.
- `ZohoMail_get_conversation_mails` returns `{ messages: [...] }` with normal message summary
  fields (including `threadId`).
- `ZohoMail_markThreadsAsRead` uses `path_variables.accountIdToMarkThread`, `mode: "markAsRead"`,
  `threadId: [...]`.
- `ZohoMail_markThreadUnread` uses `path_variables.accountIdToMarkThreadUnread`,
  `mode: "markAsUnread"`, `threadId: [...]`.
- `threadId` is present on `ZohoMail_list_mails` / `ZohoMail_get_mail` for messages that belong
  to a thread (single, unthreaded messages omit it).

### Attachments

- `ZohoMail_list_mail_attachments` returns
  `{ message: { messageId, attachments: [{ attachmentId, attachmentName, attachmentSize }] } }`.
- `ZohoMail_get_mail_attachment` with `headers.Accept: "application/json"` returns
  `{ fileName, size, content }` where `content` is base64.
- `ZohoMail_upload_mail_attachment` accepts
  `body.attachments: [{ fileName, content: base64 }]` and returns uploaded metadata used by
  compose (`storeName`, `attachmentPath`, `attachmentName`, `attachmentSize`, `fileId`).
- `ZohoMail_send_mail` / `save_mail_draft` accept `attachments: [...]` with those uploaded fields.

## Backend delivered

- `core/contracts.py` — new tool constants and narrowly scoped `OPTIONAL_SEARCH_TOOLS`,
  `OPTIONAL_CONVERSATION_TOOLS`, `OPTIONAL_ATTACHMENT_TOOLS`; all included in
  `ALLOWED_MAIL_TOOLS`. Agent-facing tools remain the same five read-only tools.
- `core/service.py` — `build_search_query`, `search_messages`, `get_conversation`,
  `set_thread_read_state`, `list_attachments`, `download_attachment`, `save_attachment`,
  `upload_attachment`.
- `core/attachments.py` — 10 MB per-file cap, 10-attachment cap, blocked executable/script
  extensions, safe file-name handling, base64 validation, save-path validation (absolute path,
  parent must exist, refuses `~/.hermes`).
- `core/compose.py` — validates uploaded attachment references and forwards them in draft/send/
  reply/forward bodies.
- `core/normalize.py` — search result/cursor normalization, conversation info, attachment list,
  attachment content, upload metadata, `threadId` on message summaries.
- REST routes:
  - `GET /search`
  - `GET /conversations/{thread_id}`
  - `POST /threads/read-state`
  - `GET /messages/{message_id}/attachments`
  - `POST /messages/{message_id}/attachments/{attachment_id}/save`
  - `POST /attachments/upload`
- `/health` now reports `phase: 5`.

## Desktop UI delivered

- **Search**: topbar quick search (Enter or search button) plus an expandable Advanced search
  panel with From, Subject or body, Date from/to, Folder (All folders default, Current folder,
  or a specific folder), Status (Any/Unread/Read), and Has attachment. Search results show the
  active filter summary, result count, folder tags, server pagination via Load more, and a Clear
  search action.
- **Conversation panel**: appears in the reader when the selected message has a `threadId`.
  Collapsible, loads thread info and messages on demand, highlights the current message, lets
  the user jump between thread messages, and offers thread-level Mark thread read / unread.
- **Attachments**:
  - Incoming: metadata loads when a message has attachments; Save opens the Hermes native save
    dialog (`ctx.os.pickSavePath`) and writes through the backend, keeping bytes off the renderer.
  - Outgoing: Attach file opens the native picker (`ctx.os.pickOpenPath`), uploads through the
    backend, lists attached files with size and remove control, includes them in the review
    confirmation and in draft/send/reply/forward payloads.
- **Rich-text compose**: toolbar with Bold, Italic, Underline, Bulleted list, Numbered list,
  Quote, Link (inline URL row), and Clear formatting; plain-text/HTML toggle converts the body
  between formats. Pasted content is kept plain.
- All new UI uses the existing Husain tokens and plugin-scoped CSS; dark/light polarities and
  WCAG AA contrast tests remain green.

## Verification

- Python tests: **60 pass** (includes search builders/combining/pagination, conversation info/
  messages/thread actions, attachment list/download/upload, size/type/save-path guards, compose
  attachment references, and new route validation).
- Desktop UI tests: **23 pass** (includes advanced search rendering, active search states,
  collapsible conversation panel and thread actions, attachment reader/compose controls,
  rich-text toolbar, and API client mappings for the new routes).
- `npm run typecheck` — passed.
- `npm run build:promote` — passed; bundle is 194,574 bytes with only allowed externals.
- `node --check desktop/plugin.js` — passed.
- `hermes plugins validate .` — passed.
- `hermes plugins doctor . --ci` — passed: 5 read-only agent tools, 0 hooks.
- Live MCP schema inspection and read-only calls were run directly against `zoho-mail` for
  search builders, advanced search, conversations, and attachment list/download. No mail was
  sent and no live attachment upload was performed during testing.

## Remote images

Remote images stay blocked by default. When a message contains blocked images, the reader shows
a banner with a **Load images** action. Choosing it refetches that message with
`loadImages=true`; the sanitizer then keeps only safe `https://` / `http://` image sources with
`loading="lazy"`, `referrerpolicy="no-referrer"`, and `decoding="async"`, while scripts, event
handlers, styles, `javascript:`, and `data:` sources remain stripped. Images are never loaded
automatically.

## Known limit

`ctx.call_mcp` truncates results at ~64 KB. Because attachment download returns base64 JSON,
incoming attachments larger than roughly 48 KB cannot be fully downloaded through the MCP
bridge. The plugin maps that truncation to a clear `attachment_too_large` (413) error instead of
writing a corrupt file. Outgoing attachments are capped at 10 MB per file; actual upload limits
also depend on the Zoho account/MCP gateway.
