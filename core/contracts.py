"""Phase 0 MCP contract constants for the live Zoho MCP gateway.

Verified against the live ``zoho-mail`` server on 2026-12-15:

* The server exposes five ZohoMCP meta-tools.
* Zoho Mail tools are discovered through:
      listProducts -> getFeatures -> listTools -> getSchema -> executeTool
* The mail service name is ``ZohoMail``.
* Exact mail tool names and argument shapes are recorded below from the live
  ``ZohoMCP_listTools`` and ``ZohoMCP_getSchema`` responses.
"""

from __future__ import annotations

# Local Hermes server key. Must match mcp_servers.zoho-mail and
# plugins.entries.mailbox.mcp_allowlist.
MCP_SERVER_NAME = "zoho-mail"

# Verified live on 2026-12-15 from `hermes mcp test zoho-mail`.
TOOL_LIST_PRODUCTS = "ZohoMCP_listProducts"
TOOL_GET_FEATURES = "ZohoMCP_getFeatures"
TOOL_LIST_TOOLS = "ZohoMCP_listTools"
TOOL_GET_SCHEMA = "ZohoMCP_getSchema"
TOOL_EXECUTE = "ZohoMCP_executeTool"

ALLOWED_PHASE0_TOOLS = frozenset(
    {
        TOOL_LIST_PRODUCTS,
        TOOL_GET_FEATURES,
        TOOL_LIST_TOOLS,
        TOOL_GET_SCHEMA,
        TOOL_EXECUTE,
    }
)

MAIL_SERVICE_NAME = "ZohoMail"

# Core mail groups used for bounded discovery (keeps each listTools response under
# the ~64 KB ctx.call_mcp result cap).
CORE_MAIL_GROUPS = ("Accounts", "Folders", "Messages", "Message Actions")

# Exact ZohoMail tool names verified from live ZohoMCP_listTools.
TOOL_MAIL_LIST_ACCOUNTS = "ZohoMail_list_accounts"
TOOL_MAIL_GET_ACCOUNT = "ZohoMail_get_account"
TOOL_MAIL_LIST_FOLDERS = "ZohoMail_list_folders"
TOOL_MAIL_GET_FOLDER = "ZohoMail_get_folder"
TOOL_MAIL_LIST_MAILS = "ZohoMail_list_mails"
TOOL_MAIL_GET_MAIL = "ZohoMail_get_mail"
TOOL_MAIL_GET_MAIL_HTML = "ZohoMail_get_mail_html"
TOOL_MAIL_GET_MAIL_PLAIN_CONTENT = "ZohoMail_get_mail_plain_content"
TOOL_MAIL_SAVE_MAIL_DRAFT = "ZohoMail_save_mail_draft"
TOOL_MAIL_SEND_MAIL = "ZohoMail_send_mail"
TOOL_MAIL_REPLY_TO_MAIL = "ZohoMail_reply_to_mail"
TOOL_MAIL_FORWARD_MAIL = "ZohoMail_forward_mail"
TOOL_MAIL_MARK_READ = "ZohoMail_mark_mails_as_read"
TOOL_MAIL_MARK_UNREAD = "ZohoMail_mark_mails_as_unread"
TOOL_MAIL_MOVE_MAILS = "ZohoMail_move_mails"
TOOL_MAIL_ARCHIVE_MAILS = "ZohoMail_archive_mails"
TOOL_MAIL_UNARCHIVE_MAILS = "ZohoMail_unarchive_mails"
TOOL_MAIL_RESTORE_FROM_TRASH = "ZohoMail_restore_mails_from_trash"
TOOL_MAIL_LIST_ATTACHMENTS = "ZohoMail_list_mail_attachments"
TOOL_MAIL_GET_ATTACHMENT = "ZohoMail_get_mail_attachment"
TOOL_MAIL_UPLOAD_ATTACHMENT = "ZohoMail_upload_mail_attachment"

# Optional follow-up (Phase 5) tools, verified live on 2026-12-16.
TOOL_MAIL_SEARCH_ADVANCED = "ZohoMail_search_mail_advanced"
TOOL_MAIL_BUILD_CONTENT_SEARCH_QUERY = "ZohoMail_build_content_search_query"
TOOL_MAIL_BUILD_ADDRESS_SEARCH_QUERY = "ZohoMail_build_address_search_query"
TOOL_MAIL_BUILD_META_SEARCH_QUERY = "ZohoMail_build_meta_search_query"
TOOL_MAIL_BUILD_ATTACHMENT_SEARCH_QUERY = "ZohoMail_build_attachment_search_query"
TOOL_MAIL_COMBINE_SEARCH_QUERIES = "ZohoMail_combine_search_queries"
TOOL_MAIL_LIST_CONVERSATIONS = "ZohoMail_list_conversations"
TOOL_MAIL_GET_CONVERSATION_INFO = "ZohoMail_get_conversation_info"
TOOL_MAIL_GET_CONVERSATION_MAILS = "ZohoMail_get_conversation_mails"
TOOL_MAIL_MARK_THREADS_READ = "ZohoMail_markThreadsAsRead"
TOOL_MAIL_MARK_THREAD_UNREAD = "ZohoMail_markThreadUnread"
TOOL_MAIL_LIST_LABELS = "ZohoMail_list_labels"
TOOL_MAIL_CREATE_LABEL = "ZohoMail_create_label"
TOOL_MAIL_APPLY_LABELS = "ZohoMail_apply_mail_labels"
TOOL_MAIL_REMOVE_LABELS = "ZohoMail_remove_mail_labels"
TOOL_MAIL_APPLY_FLAG = "ZohoMail_apply_mail_flag"
TOOL_MAIL_CLEAR_FLAG = "ZohoMail_clear_mail_flag"

# Read-only mail tools available in Phase 0/Phase 2.
READ_MAIL_TOOLS = frozenset(
    {
        TOOL_MAIL_LIST_ACCOUNTS,
        TOOL_MAIL_GET_ACCOUNT,
        TOOL_MAIL_LIST_FOLDERS,
        TOOL_MAIL_GET_FOLDER,
        TOOL_MAIL_LIST_MAILS,
        TOOL_MAIL_GET_MAIL,
        TOOL_MAIL_GET_MAIL_HTML,
        TOOL_MAIL_GET_MAIL_PLAIN_CONTENT,
        TOOL_MAIL_LIST_ATTACHMENTS,
        TOOL_MAIL_GET_ATTACHMENT,
    }
)

# Non-destructive Phase 2 message actions.
PHASE2_ACTION_TOOLS = frozenset(
    {
        TOOL_MAIL_MARK_READ,
        TOOL_MAIL_MARK_UNREAD,
        TOOL_MAIL_ARCHIVE_MAILS,
        TOOL_MAIL_UNARCHIVE_MAILS,
        TOOL_MAIL_MOVE_MAILS,
        TOOL_MAIL_RESTORE_FROM_TRASH,
    }
)

# Phase 3 compose/draft/reply/forward/send tools. These are exposed only to
# the desktop REST backend; the agent tools remain read-only.
PHASE3_MAIL_TOOLS = frozenset(
    {
        TOOL_MAIL_SAVE_MAIL_DRAFT,
        TOOL_MAIL_SEND_MAIL,
        TOOL_MAIL_REPLY_TO_MAIL,
        TOOL_MAIL_FORWARD_MAIL,
    }
)

# Optional follow-up (Phase 5): search, conversations/threads, and attachment
# upload. Listing/downloading attachments is already part of READ_MAIL_TOOLS.
OPTIONAL_SEARCH_TOOLS = frozenset(
    {
        TOOL_MAIL_SEARCH_ADVANCED,
        TOOL_MAIL_BUILD_CONTENT_SEARCH_QUERY,
        TOOL_MAIL_BUILD_ADDRESS_SEARCH_QUERY,
        TOOL_MAIL_BUILD_META_SEARCH_QUERY,
        TOOL_MAIL_BUILD_ATTACHMENT_SEARCH_QUERY,
        TOOL_MAIL_COMBINE_SEARCH_QUERIES,
    }
)

OPTIONAL_CONVERSATION_TOOLS = frozenset(
    {
        TOOL_MAIL_LIST_CONVERSATIONS,
        TOOL_MAIL_GET_CONVERSATION_INFO,
        TOOL_MAIL_GET_CONVERSATION_MAILS,
        TOOL_MAIL_MARK_THREADS_READ,
        TOOL_MAIL_MARK_THREAD_UNREAD,
    }
)

OPTIONAL_ATTACHMENT_TOOLS = frozenset({TOOL_MAIL_UPLOAD_ATTACHMENT})

OPTIONAL_MAIL_TOOLS = (
    OPTIONAL_SEARCH_TOOLS | OPTIONAL_CONVERSATION_TOOLS | OPTIONAL_ATTACHMENT_TOOLS
)

# Phase 7 inbox fundamentals: labels, flags, and move-to-folder. These are
# backend-only mutations; the agent-facing tools stay read-only.
PHASE7_MAIL_TOOLS = frozenset(
    {
        TOOL_MAIL_LIST_LABELS,
        TOOL_MAIL_CREATE_LABEL,
        TOOL_MAIL_APPLY_LABELS,
        TOOL_MAIL_REMOVE_LABELS,
        TOOL_MAIL_APPLY_FLAG,
        TOOL_MAIL_CLEAR_FLAG,
    }
)

# Tools the plugin may execute. Agent-facing tools remain read-only; these
# extra tools are only reachable through the desktop REST backend.
ALLOWED_MAIL_TOOLS = (
    READ_MAIL_TOOLS
    | PHASE2_ACTION_TOOLS
    | PHASE3_MAIL_TOOLS
    | OPTIONAL_MAIL_TOOLS
    | PHASE7_MAIL_TOOLS
)

# Future write tools not yet enabled.
WRITE_MAIL_TOOLS = frozenset()
