"""Mailbox — Hermes Agent plugin.

Registers read-only mailbox tools for the agent and retains the plugin context
for the REST backend.
"""

from __future__ import annotations

import json
from typing import Any

from .core.errors import MailboxError
from .core.runtime import get_service, set_context

_AGENT_BODY_CHAR_LIMIT = 20_000


def _error_payload(exc: Exception) -> dict[str, Any]:
    if isinstance(exc, MailboxError):
        return {"ok": False, "error": exc.to_dict()}
    return {"ok": False, "error": {"code": "unexpected_error", "message": str(exc)}}


def _handle_probe(params: dict[str, Any], **kwargs: Any) -> str:
    del kwargs
    try:
        service = get_service()
        mode = str(params.get("mode") or "probe")
        if mode == "discover":
            groups = params.get("groups") or None
            result = service.discover(
                groups=groups,
                filter_text=str(params.get("filter") or ""),
            )
        else:
            result = service.probe(account_id=str(params.get("accountId") or "me"))
        return json.dumps(result)
    except Exception as exc:
        return json.dumps(_error_payload(exc))


def _handle_status(params: dict[str, Any], **kwargs: Any) -> str:
    del params, kwargs
    try:
        service = get_service()
        accounts = service.list_accounts()
        account_id = accounts[0]["accountId"] if accounts else "me"
        folders = service.list_folders(account_id)
        return json.dumps(
            {
                "ok": True,
                "server": service.server_name,
                "accounts": accounts,
                "folders": folders,
            }
        )
    except Exception as exc:
        return json.dumps(_error_payload(exc))


def _handle_list_folders(params: dict[str, Any], **kwargs: Any) -> str:
    del kwargs
    try:
        service = get_service()
        account_id = str(params.get("accountId") or "me")
        folders = service.list_folders(account_id, refresh=bool(params.get("refresh")))
        return json.dumps(
            {"ok": True, "accountId": account_id, "folders": folders}
        )
    except Exception as exc:
        return json.dumps(_error_payload(exc))


def _handle_list_messages(params: dict[str, Any], **kwargs: Any) -> str:
    del kwargs
    try:
        service = get_service()
        account_id = str(params.get("accountId") or "me")
        folder_id = params.get("folderId")
        status = params.get("status")
        if status not in (None, "read", "unread"):
            raise MailboxError(
                "invalid_status",
                "status must be 'read' or 'unread'.",
                status_code=400,
            )
        try:
            limit = int(params.get("limit") or 20)
        except (TypeError, ValueError):
            limit = 20
        result = service.list_messages(
            account_id,
            folder_id=str(folder_id) if folder_id else None,
            limit=limit,
            page_token=str(params["pageToken"]) if params.get("pageToken") else None,
            status=status,
        )
        return json.dumps({"ok": True, "accountId": account_id, **result})
    except Exception as exc:
        return json.dumps(_error_payload(exc))


def _handle_get_message(params: dict[str, Any], **kwargs: Any) -> str:
    del kwargs
    try:
        service = get_service()
        account_id = str(params.get("accountId") or "me")
        message_id = str(params.get("messageId") or "").strip()
        if not message_id:
            raise MailboxError(
                "missing_message_id",
                "messageId is required.",
                status_code=400,
            )
        message = service.get_message(account_id, message_id)
        body_text = str(message.get("bodyText") or "")
        body_text_truncated = len(body_text) > _AGENT_BODY_CHAR_LIMIT
        if body_text_truncated:
            body_text = body_text[:_AGENT_BODY_CHAR_LIMIT] + "\n… [truncated]"
        message = {**message, "bodyHtml": "", "bodyText": body_text, "bodyTextTruncated": body_text_truncated}
        return json.dumps({"ok": True, "message": message})
    except Exception as exc:
        return json.dumps(_error_payload(exc))


PHASE0_PROBE_SCHEMA = {
    "name": "mailbox_probe",
    "description": (
        "Read-only diagnostic. Runs the Zoho MCP discovery workflow or returns "
        "normalized accounts and folders through Hermes."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "accountId": {
                "type": "string",
                "description": "Zoho account id, or 'me' for the primary account.",
                "default": "me",
            },
            "filter": {
                "type": "string",
                "description": "Optional discovery filter when mode='discover'.",
                "default": "",
            },
            "groups": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Optional ZohoMail feature groups for discovery.",
            },
            "mode": {
                "type": "string",
                "enum": ["probe", "discover"],
                "default": "probe",
            },
        },
        "additionalProperties": False,
    },
}

STATUS_SCHEMA = {
    "name": "mailbox_status",
    "description": "Return Zoho Mail connection status, normalized accounts, and folders.",
    "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
}

LIST_FOLDERS_SCHEMA = {
    "name": "mailbox_list_folders",
    "description": "List folders for a Zoho Mail account.",
    "parameters": {
        "type": "object",
        "properties": {
            "accountId": {
                "type": "string",
                "description": "Zoho account id, or 'me' for the primary account.",
                "default": "me",
            },
            "refresh": {"type": "boolean", "default": False},
        },
        "additionalProperties": False,
    },
}

LIST_MESSAGES_SCHEMA = {
    "name": "mailbox_list_messages",
    "description": (
        "List messages in a Zoho Mail folder with pagination and optional "
        "read/unread filtering. Returns normalized summaries."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "accountId": {"type": "string", "default": "me"},
            "folderId": {
                "type": "string",
                "description": "Folder id from mailbox_list_folders.",
            },
            "limit": {
                "type": "integer",
                "minimum": 1,
                "maximum": 100,
                "default": 20,
            },
            "pageToken": {"type": "string"},
            "status": {"type": "string", "enum": ["read", "unread"]},
        },
        "additionalProperties": False,
    },
}

GET_MESSAGE_SCHEMA = {
    "name": "mailbox_get_message",
    "description": (
        "Read one Zoho Mail message. Returns normalized metadata plus a "
        "sanitized plain-text body for agent use."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "accountId": {"type": "string", "default": "me"},
            "messageId": {
                "type": "string",
                "description": "Message id from mailbox_list_messages.",
            },
        },
        "required": ["messageId"],
        "additionalProperties": False,
    },
}


def register(ctx: Any) -> None:
    """Register the Mailbox agent tools and retain ctx for the REST backend."""
    set_context(ctx)
    ctx.register_tool(
        name="mailbox_probe",
        toolset="mailbox",
        schema=PHASE0_PROBE_SCHEMA,
        handler=_handle_probe,
    )
    ctx.register_tool(
        name="mailbox_status",
        toolset="mailbox",
        schema=STATUS_SCHEMA,
        handler=_handle_status,
    )
    ctx.register_tool(
        name="mailbox_list_folders",
        toolset="mailbox",
        schema=LIST_FOLDERS_SCHEMA,
        handler=_handle_list_folders,
    )
    ctx.register_tool(
        name="mailbox_list_messages",
        toolset="mailbox",
        schema=LIST_MESSAGES_SCHEMA,
        handler=_handle_list_messages,
    )
    ctx.register_tool(
        name="mailbox_get_message",
        toolset="mailbox",
        schema=GET_MESSAGE_SCHEMA,
        handler=_handle_get_message,
    )
