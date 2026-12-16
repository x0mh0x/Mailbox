# Phase 0 — Fresh Zoho Mail MCP Integration Proof

**Status:** Complete — live read-only proof passed.

## Verified live setup

- Zoho MCP server local Hermes key: `zoho-mail`
- Transport: HTTP, OAuth 2.0
- Service name: `ZohoMail`
- Gateway meta-tools (5): `ZohoMCP_listProducts`, `ZohoMCP_getFeatures`, `ZohoMCP_listTools`, `ZohoMCP_getSchema`, `ZohoMCP_executeTool`
- Live catalog: 495 ZohoMail tools across 43 feature groups. This includes broad domain/org/admin tools, so the plugin must expose only an explicit allowlist.
- Truncation finding: listing all 495 tools in one `ctx.call_mcp` call exceeds the ~64 KB result cap. Discovery therefore queries the four core groups one at a time (Accounts, Folders, Messages, Message Actions) and parses `structuredContent`/`result` safely.
- Live mail groups inspected: Accounts (19 tools), Folders (13), Messages (20), Message Actions (18).
- `mailbox` plugin installed by symlink and enabled; MCP allowlist set to `["zoho-mail"]`.

## Live tool contract captured

### Accounts

- `ZohoMail_list_accounts` — no required fields; `query_params`: `fields`
- `ZohoMail_get_account` — discovered in Accounts group

### Folders

- `ZohoMail_list_folders` — required `path_variables.accountId`; `query_params`: `accountType`, `fields`
- `ZohoMail_get_folder` — discovered in Folders group

### Messages

- `ZohoMail_list_mails` — required `path_variables.accountId`; `query_params`: `accountType`, `fields`, `flagId`, `folderId`, `hasAttachment`, `hasInlineImage`, `includeSent`, `isArchive`, `isFlagged`, `isResponded`, `isThreaded`, `labelId`, `limit`, `pageToken`, `sortBy`, `sortOrder`, `start`, `status`
- `ZohoMail_get_mail` — required `path_variables.accountId`, `path_variables.messageId`; `query_params`: `accountType`, `fields`
- `ZohoMail_get_mail_html` — discovered in Messages group
- `ZohoMail_get_mail_plain_content` — discovered in Messages group
- `ZohoMail_save_mail_draft` — required `path_variables.accountId`; `query_params`: `accountType`; `body` includes `fromAddress`, `toAddress`, `ccAddress`, `bccAddress`, `subject`, `content`, `contentType`, `attachments`, `draftId`, `applicationMessageId`, `includeSignature`, scheduling fields, and others. No body-level required field declared in schema.
- `ZohoMail_send_mail` — required `path_variables.accountId`, `body.fromAddress`; description requires at least one of `toAddress`, `ccAddress`, or `bccAddress`; `query_params`: `accountType`; remaining body fields match compose fields.

### Message actions (recorded for later phases)

- `ZohoMail_mark_mails_as_read`
- `ZohoMail_mark_mails_as_unread`
- `ZohoMail_move_mails`
- `ZohoMail_archive_mails`
- `ZohoMail_unarchive_mails`
- `ZohoMail_restore_mails_from_trash`

### Attachments (recorded for later phases)

- `ZohoMail_list_mail_attachments`
- `ZohoMail_get_mail_attachment`
- `ZohoMail_upload_mail_attachment`

## Proof executed

1. `hermes mcp test zoho-mail` connected with OAuth and listed the five gateway meta-tools.
2. `mailbox_probe` was called in a fresh Hermes chat session and returned `ok: true`, `server: zoho-mail`, `service_name: ZohoMail`.
3. Discovery through `ctx.call_mcp` returned the live ZohoMail catalog.
4. `ZohoMail_list_accounts` and `ZohoMail_list_folders` were executed through `ZohoMCP_executeTool` via the plugin agent tool.
5. The plugin REST backend was called with a fresh one-use native-http gateway session per request:
   - `GET /api/plugins/mailbox/health` → 200, `context_ready: true`
   - `GET /api/plugins/mailbox/probe?accountId=me` → 200, `ok: true`, `accounts_ok: true`, `folders_ok: true`
   - `GET /api/plugins/mailbox/discover?filter=list_accounts` → 200, `ok: true`, `tool_names: ["ZohoMail_list_accounts"]`, `truncated: false`
6. Live read result: 1 primary account and 9 folders: Inbox, Drafts, Templates, Snoozed, Sent, Spam, Trash, Outbox, Archive.

## Phase 0 safety boundary

- The service rejects every mail tool not in `ALLOWED_MAIL_TOOLS` (read-only set).
- `WRITE_MAIL_TOOLS` are recorded in `core/contracts.py` but not executable in Phase 0.
- No send, delete, move, archive, or account-changing calls were made.
- No credentials, OAuth tokens, or MCP URL are stored in the plugin or workspace.

## Local checks

- `python3 -m unittest discover -s tests -v` — 7 tests pass.
- `hermes plugins validate .` — passed.
- `hermes plugins doctor . --ci` — passed: 1 tool registered, 0 hooks.
