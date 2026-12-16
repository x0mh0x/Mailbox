# Mailbox setup

Mailbox is an in-Hermes email client and a small set of read-only agent tools. It talks to
Zoho Mail only through **your own Zoho Mail MCP server**, using Hermes' native MCP client.
The plugin does not ship credentials, OAuth tokens, or a Zoho MCP endpoint.

## 1. Prerequisites

- Hermes Agent **v1.0.4 or newer** (with Hermes Desktop for the mailbox UI).
- A Zoho Mail account.
- A Zoho MCP server with the Zoho Mail service enabled.
- A configured Hermes model if you want the optional AI actions.

## 2. Create your Zoho Mail MCP server

1. Sign in to the Zoho MCP portal at <https://mcp.zoho.com>.
2. Create a new MCP server (for example, **Mailbox**).
3. Add the **Zoho Mail** product/service to that server.
4. Enable the ZohoMail tools listed in [Required ZohoMail tools](#required-zohomail-tools)
   below. If the portal lets you select whole feature groups, the groups used by Mailbox are
   Accounts, Folders, Messages, Message Actions, Search, Conversations, Attachments, Labels,
   and Flags.
5. Copy the server's Streamable HTTP endpoint. It looks like:

   ```text
   https://<your-zoho-mcp-server>/mcp/<your-private-server-id>/message
   ```

   **Treat this URL like a password.** The server id in the path is specific to your
   connection. Do not paste it into a repository, issue, chat log, or screenshot.

Mailbox never connects to that URL directly. Hermes stores the endpoint and handles OAuth.

## 3. Add and authenticate the MCP server in Hermes

Use the local server key **`zoho-mail`** exactly. Mailbox looks up that key.

```bash
hermes mcp add zoho-mail --url "https://<your-zoho-mcp-server>/mcp/<your-private-server-id>/message" --auth oauth
hermes mcp login zoho-mail --flow browser
hermes mcp test zoho-mail
```

If this machine has no browser, use the device flow instead:

```bash
hermes mcp login zoho-mail --flow device
```

`hermes mcp test zoho-mail` should report the five ZohoMCP gateway meta-tools:

- `ZohoMCP_listProducts`
- `ZohoMCP_getFeatures`
- `ZohoMCP_listTools`
- `ZohoMCP_getSchema`
- `ZohoMCP_executeTool`

The OAuth token stays in Hermes. It is never stored by Mailbox.

## 4. Install and enable Mailbox

After the plugin is listed in the Hermes catalog:

```bash
hermes plugins install mailbox --enable
```

Or install directly from the public repository:

```bash
hermes plugins install x0mh0x/Mailbox --enable
```

If you installed without `--enable`, run:

```bash
hermes plugins enable mailbox --no-allow-tool-override
```

## 5. Grant Mailbox access to your Zoho MCP server

Hermes denies MCP access to plugins by default. Grant only the `zoho-mail` server:

```bash
hermes config set plugins.entries.mailbox.mcp_allowlist '["zoho-mail"]'
```

Wildcards are not supported. The value must match the server key you used in step 3.

## 6. Restart the gateway and enable the desktop half

```bash
hermes gateway restart
```

In Hermes Desktop, open **Capabilities → Plugins → Mailbox** and enable the desktop UI.
Then open **Mailbox** from the sidebar or command palette.

## 7. Verify the connection

1. Ask Hermes in chat:

   ```text
   Use mailbox_status to show my Zoho Mail folders.
   ```

   The five agent-facing tools are read-only: `mailbox_probe`, `mailbox_status`,
   `mailbox_list_folders`, `mailbox_list_messages`, and `mailbox_get_message`.

2. Open Mailbox in Hermes Desktop. Your folders and messages should load. Opening an
   unread message marks it read; sending requires an explicit review-and-confirm step.

If you see `reauth_required`, run:

```bash
hermes mcp login zoho-mail
hermes gateway restart
```

## Required ZohoMail tools

Mailbox enforces its own allowlist in code, but the Zoho MCP server must expose the
operations it uses. The five ZohoMCP gateway meta-tools above are standard for Zoho MCP.
The ZohoMail operations are:

```text
ZohoMail_list_accounts
ZohoMail_get_account
ZohoMail_list_folders
ZohoMail_get_folder
ZohoMail_list_mails
ZohoMail_get_mail
ZohoMail_get_mail_html
ZohoMail_get_mail_plain_content
ZohoMail_search_mail_advanced
ZohoMail_build_content_search_query
ZohoMail_build_address_search_query
ZohoMail_build_meta_search_query
ZohoMail_build_attachment_search_query
ZohoMail_combine_search_queries
ZohoMail_list_conversations
ZohoMail_get_conversation_info
ZohoMail_get_conversation_mails
ZohoMail_markThreadsAsRead
ZohoMail_markThreadUnread
ZohoMail_list_labels
ZohoMail_create_label
ZohoMail_apply_mail_labels
ZohoMail_remove_mail_labels
ZohoMail_apply_mail_flag
ZohoMail_clear_mail_flag
ZohoMail_list_mail_attachments
ZohoMail_get_mail_attachment
ZohoMail_upload_mail_attachment
ZohoMail_save_mail_draft
ZohoMail_send_mail
ZohoMail_reply_to_mail
ZohoMail_forward_mail
ZohoMail_mark_mails_as_read
ZohoMail_mark_mails_as_unread
ZohoMail_archive_mails
ZohoMail_unarchive_mails
ZohoMail_move_mails
ZohoMail_restore_mails_from_trash
```

If the Zoho MCP portal has no per-tool picker, enable the whole Zoho Mail service. The
plugin still rejects every operation outside this list.

## Optional AI setup

AI actions use Hermes' own model facade (`ctx.llm`) and run only when you click an AI
button in Mailbox. Configure a model in Hermes first. No model API key is stored in
Mailbox. Summaries, reply drafts, translations, smart compose, and search suggestions send
the relevant email or draft text to the model provider configured in Hermes.

## Updating and removing

Catalog installs update through Hermes:

```bash
hermes plugins update mailbox
```

Direct GitHub installs can be reinstalled from the repository:

```bash
hermes plugins install x0mh0x/Mailbox --force --enable
```

To remove Mailbox:

```bash
hermes plugins remove mailbox
hermes mcp logout zoho-mail
hermes mcp remove zoho-mail
```

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `mcp_not_allowed` / permission error naming `mcp_allowlist` | Run the `hermes config set plugins.entries.mailbox.mcp_allowlist '["zoho-mail"]'` command in step 5, then restart the gateway. |
| `reauth_required` or `oauth_scope_missing` | Run `hermes mcp login zoho-mail`, approve the Zoho consent screen, and restart the gateway. |
| Zoho says a tool is missing | Add the Zoho Mail operation from the list above to your Zoho MCP server, then run `hermes mcp test zoho-mail`. |
| Mailbox says the context is unavailable | Make sure the plugin is enabled, then restart the gateway: `hermes gateway restart`. |
| Remote images do not show | This is intentional. Click **Load images** in the message reader. |
| An attachment cannot be downloaded | Zoho MCP responses are capped at roughly 48 KB. Use **Open in Zoho** in the message reader. |
| The desktop tab is missing | Enable the desktop half under **Capabilities → Plugins → Mailbox**, then reopen Hermes Desktop. |

## Privacy and security boundary

- **No direct Zoho network client.** Mailbox does not implement REST, SMTP, IMAP, or OAuth.
  Every email operation goes through Hermes' MCP client and your `zoho-mail` grant.
- **No secrets in the plugin.** No API keys, OAuth tokens, or private MCP URLs are stored in
  this repository or in plugin state.
- **Read-only agent tools.** Only the five read-only `mailbox_*` tools are registered for
  the model. Compose, send, labels, flags, moves, and other mutations are reachable only
  from the desktop REST backend after explicit user actions.
- **Sending is guarded.** Sending requires a review-and-confirm dialog and an idempotency
  key. A local ledger under `$HERMES_HOME/plugin-data/mailbox/send-ledger.json` (24-hour
  TTL, 1,000-entry cap) prevents duplicate sends across retries and gateway restarts.
- **Remote images are blocked by default.** The user can load them explicitly. The HTML
  sanitizer strips scripts, event handlers, and active content.
- **No telemetry.** Mailbox makes no analytics or usage-reporting calls.
