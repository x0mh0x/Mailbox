"""Normalize Zoho MCP responses into stable Mailbox DTOs."""

from __future__ import annotations

import base64
import html
import json
import re
from datetime import datetime, timezone
from typing import Any

from .errors import MailboxError
from .sanitize import collapse_whitespace, strip_html

_EMAIL_RE = re.compile(r"<([^<>@\s]+@[^<>@\s]+)>")


def unwrap_execute_payload(payload: Any) -> Any:
    """Unwrap ZohoMCP_executeTool's HTTP-like envelope.

    Live shape:
      {"headers": {...}, "status": "200 OK",
       "data": {"requestId": "...", "status": {"code": 200, ...}, "data": ...}}
    """
    if isinstance(payload, str):
        try:
            payload = json.loads(payload)
        except (ValueError, TypeError):
            return payload
    if not isinstance(payload, dict):
        return payload

    outer_status = payload.get("status")
    if isinstance(outer_status, str):
        match = re.match(r"^\s*(\d{3})", outer_status)
        if match and int(match.group(1)) >= 400:
            raise MailboxError(
                "zoho_error",
                f"Zoho Mail returned HTTP {match.group(1)}.",
                status_code=502,
            )

    inner = payload.get("data") if isinstance(payload.get("data"), dict) else None
    if inner is not None and isinstance(inner.get("status"), dict):
        status = inner["status"]
        code = status.get("code")
        if isinstance(code, int) and code >= 400:
            description = str(status.get("description") or "Zoho request failed")
            raise MailboxError("zoho_error", description, status_code=502)
        if "data" in inner:
            return inner["data"]

    if isinstance(payload.get("status"), dict):
        status = payload["status"]
        code = status.get("code")
        if isinstance(code, int) and code >= 400:
            raise MailboxError(
                "zoho_error",
                str(status.get("description") or "Zoho request failed"),
                status_code=502,
            )

    return payload


def display_name_from_email(raw: object) -> str:
    value = str(raw or "").strip()
    if not value:
        return "Unknown sender"
    match = _EMAIL_RE.search(value)
    if match:
        prefix = value[: match.start()].strip().strip('"')
        if prefix:
            return prefix
        address = match.group(1)
    else:
        address = value
    if "@" not in address:
        return value
    local = address.split("@", 1)[0]
    words = [part for part in re.split(r"[._+-]+", local) if part]
    if not words:
        return address
    return " ".join(word[:1].upper() + word[1:] for word in words)


def parse_epoch_ms(raw: object) -> int:
    if isinstance(raw, (int, float)):
        value = float(raw)
        return int(value * 1000 if value < 10_000_000_000 else value)
    text = str(raw or "").strip()
    if text.isdigit():
        value = int(text)
        return value * 1000 if value < 10_000_000_000 else value
    if text:
        try:
            parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
            if parsed.tzinfo is None:
                parsed = parsed.replace(tzinfo=timezone.utc)
            return int(parsed.timestamp() * 1000)
        except ValueError:
            pass
    return 0


def _as_bool_flag(raw: object) -> bool:
    if isinstance(raw, bool):
        return raw
    return str(raw or "").strip().lower() in {"1", "true", "yes"}


_ZOHO_WEBMAIL_BY_COUNTRY = {
    "us": "https://mail.zoho.com",
    "eu": "https://mail.zoho.eu",
    "in": "https://mail.zoho.in",
    "au": "https://mail.zoho.com.au",
    "jp": "https://mail.zoho.jp",
    "ca": "https://mail.zohocloud.ca",
    "cn": "https://mail.zoho.com.cn",
    "ae": "https://mail.zoho.ae",
    "sa": "https://mail.zoho.sa",
}


def _webmail_base(raw: dict[str, Any]) -> str:
    """Derive the regional Zoho webmail origin from account metadata."""
    for key in ("webmailUrl", "webMailUrl", "mailboxUrl"):
        candidate = str(raw.get(key) or "").strip().rstrip("/")
        if candidate.startswith(("https://", "http://")) and "zoho" in candidate.lower():
            return candidate

    server = str(raw.get("incomingServerName") or "").strip().lower().rstrip(".")
    for prefix in ("pop.", "imap."):
        if server.startswith(prefix):
            server = server[len(prefix) :]
            break
    if server:
        if server.startswith("mail.") and "zoho" in server:
            return f"https://{server}"
        if ".zoho." in f".{server}" or server.endswith((".zoho.com", ".zohocloud.ca")):
            return f"https://mail.{server}"

    country = str(
        raw.get("countryCode") or raw.get("country") or raw.get("countryName") or ""
    ).strip().lower()
    return _ZOHO_WEBMAIL_BY_COUNTRY.get(country, "https://mail.zoho.com")


def normalize_accounts(data: Any) -> list[dict[str, Any]]:
    if not isinstance(data, dict):
        return []
    accounts: list[dict[str, Any]] = []
    seen: set[str] = set()

    def add(raw: Any, primary: bool) -> None:
        if not isinstance(raw, dict):
            return
        account_id = str(raw.get("accountId") or "me")
        if account_id in seen:
            return
        seen.add(account_id)
        email = str(
            raw.get("emailAddress")
            or raw.get("primaryEmailAddress")
            or raw.get("mailboxAddress")
            or raw.get("sendMailAddress")
            or ""
        )
        name = str(raw.get("displayName") or "").strip()
        if not name:
            name = " ".join(
                part for part in (str(raw.get("firstName") or "").strip(), str(raw.get("lastName") or "").strip()) if part
            )
        accounts.append(
            {
                "accountId": account_id,
                "email": email,
                "displayName": name or email or "Zoho Mail",
                "isPrimary": bool(raw.get("isDefaultAccount")) or primary,
                "accountType": str(raw.get("accountType") or ""),
                "webmailBase": _webmail_base(raw),
            }
        )

    add(data.get("primaryAccount"), True)
    extra = data.get("accounts")
    if isinstance(extra, list):
        for item in extra:
            add(item, False)
    return accounts


def _folder_icon(folder_type: str, name: str) -> str:
    key = f"{folder_type} {name}".lower()
    if "inbox" in key:
        return "inbox"
    if "draft" in key:
        return "draft"
    if "sent" in key:
        return "send"
    if "archive" in key:
        return "archive"
    if "spam" in key or "junk" in key:
        return "spam"
    if "trash" in key or "deleted" in key:
        return "trash"
    return "folder"


_FOLDER_PRIORITY = {
    "inbox": 0,
    "draft": 1,
    "send": 2,
    "archive": 3,
    "spam": 4,
    "trash": 5,
    "folder": 6,
}


def normalize_folders(data: Any) -> list[dict[str, Any]]:
    if isinstance(data, dict):
        raw_folders = data.get("folders")
    elif isinstance(data, list):
        raw_folders = data
    else:
        raw_folders = []
    folders: list[dict[str, Any]] = []
    for raw in raw_folders or []:
        if not isinstance(raw, dict):
            continue
        folder_id = str(raw.get("folderId") or "")
        if not folder_id:
            continue
        name = str(raw.get("folderName") or "Folder")
        folder_type = str(raw.get("folderType") or name)
        icon = _folder_icon(folder_type, name)
        folders.append(
            {
                "id": folder_id,
                "name": name,
                "type": folder_type,
                "path": str(raw.get("path") or ""),
                "archived": _as_bool_flag(raw.get("isArchived")),
                "icon": icon,
                "priority": _FOLDER_PRIORITY.get(icon, 99),
            }
        )
    folders.sort(key=lambda item: (item["priority"], item["name"].lower()))
    for item in folders:
        item.pop("priority", None)
    return folders


def _normalize_label_ids(raw: object) -> list[str]:
    if isinstance(raw, list):
        return [str(item).strip() for item in raw if str(item).strip()]
    text = str(raw or "").strip()
    if not text or text == "0":
        return []
    return [part.strip() for part in text.split(",") if part.strip()]


def normalize_message_summary(raw: Any) -> dict[str, Any]:
    if not isinstance(raw, dict):
        raw = {}
    sender_email = str(raw.get("fromAddress") or raw.get("sender") or "")
    return {
        "id": str(raw.get("messageId") or ""),
        "threadId": str(raw.get("threadId") or ""),
        "draftId": str(raw.get("draftId") or ""),
        "folderId": str(raw.get("folderId") or ""),
        "subject": html.unescape(str(raw.get("subject") or "(No subject)")),
        "snippet": collapse_whitespace(strip_html(raw.get("summary") or "")),
        "senderName": display_name_from_email(sender_email),
        "senderEmail": sender_email,
        "toAddress": html.unescape(str(raw.get("toAddress") or "")),
        "ccAddress": html.unescape(str(raw.get("ccAddress") or "")),
        "bccAddress": html.unescape(str(raw.get("bccAddress") or "")),
        "receivedAt": parse_epoch_ms(raw.get("receivedTime") or raw.get("sentDateInGMT")),
        "unread": str(raw.get("status") if raw.get("status") is not None else "1").strip() == "0",
        "hasAttachment": _as_bool_flag(raw.get("hasAttachment")),
        "hasInline": _as_bool_flag(raw.get("hasInline")),
        "size": int(str(raw.get("size") or "0")) if str(raw.get("size") or "").isdigit() else 0,
        "priority": str(raw.get("priority") or ""),
        "flagId": str(raw.get("flagId") or "0"),
        "labelIds": _normalize_label_ids(raw.get("labelId") or raw.get("labelIds")),
    }


def normalize_message_list(data: Any) -> dict[str, Any]:
    raw_messages: list[Any] = []
    token = ""
    if isinstance(data, dict):
        if isinstance(data.get("messages"), list):
            raw_messages = data["messages"]
        token = str(data.get("nextPageToken") or "")
    messages = [normalize_message_summary(item) for item in raw_messages]
    messages = [item for item in messages if item["id"]]
    return {"messages": messages, "nextPageToken": token or None}


def normalize_message_detail(
    meta: dict[str, Any],
    *,
    body_html: str = "",
    body_text: str = "",
    body_mode: str = "text",
    body_truncated: bool = False,
    blocked_image_count: int = 0,
    images_loaded: bool = False,
) -> dict[str, Any]:
    return {
        **meta,
        "bodyHtml": body_html,
        "bodyText": body_text,
        "bodyMode": body_mode,
        "bodyTruncated": body_truncated,
        "blockedImageCount": blocked_image_count,
        "imagesLoaded": images_loaded,
    }


def normalize_attachment_list(data: Any) -> list[dict[str, Any]]:
    """Normalize ``ZohoMail_list_mail_attachments`` metadata."""
    raw_items: list[Any] = []
    if isinstance(data, list):
        raw_items = data
    elif isinstance(data, dict):
        message = data.get("message")
        if isinstance(message, dict) and isinstance(message.get("attachments"), list):
            raw_items = message["attachments"]
        elif isinstance(data.get("attachments"), list):
            raw_items = data["attachments"]
    attachments: list[dict[str, Any]] = []
    for raw in raw_items:
        if not isinstance(raw, dict):
            continue
        attachment_id = str(raw.get("attachmentId") or raw.get("id") or "").strip()
        if not attachment_id:
            continue
        name = str(
            raw.get("attachmentName")
            or raw.get("fileName")
            or raw.get("name")
            or "attachment"
        )
        size_raw = raw.get("attachmentSize", raw.get("size", 0))
        try:
            size = int(str(size_raw))
        except (TypeError, ValueError):
            size = 0
        attachments.append(
            {
                "id": attachment_id,
                "name": name,
                "size": max(0, size),
                "inline": _as_bool_flag(raw.get("isInline") or raw.get("inline")),
            }
        )
    return attachments


def normalize_attachment_content(data: Any) -> dict[str, Any]:
    """Normalize the JSON attachment download response."""
    if not isinstance(data, dict):
        return {"fileName": "attachment", "size": 0, "content": ""}
    name = str(data.get("fileName") or data.get("attachmentName") or "attachment")
    content = data.get("content")
    if content is None:
        content = data.get("attachmentContent") or ""
    try:
        declared_size = int(str(data.get("size", data.get("attachmentSize", 0)) or 0))
    except (TypeError, ValueError):
        declared_size = 0
    return {"fileName": name, "size": max(0, declared_size), "content": str(content or "")}


_UPLOAD_REF_KEYS = (
    "attachmentName",
    "attachmentPath",
    "attachmentSize",
    "fileId",
    "storeName",
)


def normalize_upload_response(data: Any) -> list[dict[str, Any]]:
    """Normalize ``ZohoMail_upload_mail_attachment`` into compose references."""
    raw_items: list[Any] = []
    if isinstance(data, list):
        raw_items = data
    elif isinstance(data, dict):
        for key in ("attachments", "uploadedAttachments", "files", "items"):
            value = data.get(key)
            if isinstance(value, list):
                raw_items = value
                break
        if not raw_items:
            message = data.get("message")
            if isinstance(message, dict) and isinstance(message.get("attachments"), list):
                raw_items = message["attachments"]
        if not raw_items and any(data.get(key) for key in _UPLOAD_REF_KEYS):
            raw_items = [data]
    normalized: list[dict[str, Any]] = []
    for raw in raw_items:
        if not isinstance(raw, dict):
            continue
        ref: dict[str, Any] = {}
        for key in _UPLOAD_REF_KEYS:
            value = raw.get(key)
            if value is None:
                continue
            if key == "attachmentSize":
                try:
                    ref[key] = int(str(value))
                except (TypeError, ValueError):
                    continue
            else:
                text = str(value).strip()
                if text:
                    ref[key] = text
        file_name = str(
            raw.get("attachmentName")
            or raw.get("fileName")
            or raw.get("name")
            or ""
        ).strip()
        if file_name and "attachmentName" not in ref:
            ref["attachmentName"] = file_name
        if not ref:
            continue
        try:
            size = int(str(raw.get("attachmentSize", raw.get("size", 0)) or 0))
        except (TypeError, ValueError):
            size = 0
        normalized.append(
            {
                "fileName": file_name or "attachment",
                "size": max(0, size),
                "reference": ref,
            }
        )
    return normalized


def normalize_conversation_info(data: Any, thread_id: str) -> dict[str, Any]:
    if not isinstance(data, dict):
        data = {}
    try:
        count = int(str(data.get("threadCount") or 0))
    except (TypeError, ValueError):
        count = 0
    try:
        unread_count = int(str(data.get("threadUnreadCount") or 0))
    except (TypeError, ValueError):
        unread_count = 0
    unread = (
        _as_bool_flag(data.get("entireThreadUnread"))
        or unread_count > 0
        or str(data.get("threadStatus") or "") == "0"
    )
    has_attachment = _as_bool_flag(
        data.get("threadHasAttachment") or data.get("entireThreadHasAttachment")
    )
    flagged = _as_bool_flag(
        data.get("entireThreadFlagged")
        or data.get("threadImportantFlag")
        or data.get("threadInfoFlag")
        or data.get("threadFollowUpFlag")
    )
    return {
        "threadId": str(thread_id),
        "subject": html.unescape(str(data.get("threadSubject") or "")),
        "summary": collapse_whitespace(strip_html(data.get("threadSummary") or "")),
        "count": max(0, count),
        "unreadCount": max(0, unread_count),
        "unread": unread,
        "hasAttachment": has_attachment,
        "sender": str(data.get("threadSender") or ""),
        "senderAddress": str(data.get("threadSenderAddress") or ""),
        "flagged": flagged,
    }


def normalize_conversation_mails(data: Any, thread_id: str = "") -> dict[str, Any]:
    page = normalize_message_list(data)
    if thread_id:
        for message in page["messages"]:
            if not message.get("threadId"):
                message["threadId"] = thread_id
    return page


def normalize_search_summary(raw: Any) -> dict[str, Any]:
    if not isinstance(raw, dict):
        raw = {}
    sender_email = str(raw.get("fromAddress") or raw.get("from") or raw.get("sender") or "")
    received_label = str(raw.get("receivedtime") or raw.get("receivedTimeLabel") or "")
    status = raw.get("status")
    unread = str(status).strip() == "0" if status is not None else False
    try:
        size = int(str(raw.get("size") or "0"))
    except (TypeError, ValueError):
        size = 0
    return {
        "id": str(raw.get("messageId") or ""),
        "threadId": str(raw.get("threadId") or raw.get("threadid") or ""),
        "folderId": str(raw.get("folderId") or raw.get("folderid") or ""),
        "folderName": str(raw.get("folderName") or raw.get("foldername") or ""),
        "subject": html.unescape(str(raw.get("subject") or "(No subject)")),
        "snippet": collapse_whitespace(strip_html(raw.get("summary") or "")),
        "senderName": display_name_from_email(sender_email),
        "senderEmail": sender_email,
        "toAddress": html.unescape(str(raw.get("toAddress") or raw.get("to") or "")),
        "ccAddress": html.unescape(str(raw.get("ccAddress") or raw.get("cc") or "")),
        "receivedAt": parse_epoch_ms(raw.get("receivedTime") or raw.get("sentDateInGMT")),
        "receivedLabel": received_label,
        "unread": unread,
        "hasAttachment": _as_bool_flag(raw.get("hasAttachment")),
        "hasInline": _as_bool_flag(raw.get("hasInline")),
        "size": max(0, size),
        "priority": str(raw.get("priority") or ""),
        "flagId": str(raw.get("flag") or raw.get("flagId") or "0"),
        "labelIds": _normalize_label_ids(raw.get("labelId") or raw.get("labelIds")),
    }


def encode_search_cursor(cursor: dict[str, Any]) -> str:
    payload = {
        "lastIndexedTime": str(cursor.get("lastIndexedTime") or ""),
        "lastMessageId": str(cursor.get("lastMessageId") or ""),
    }
    raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


def decode_search_cursor(token: object) -> dict[str, str]:
    text = str(token or "").strip()
    if not text:
        return {}
    padded = text + "=" * (-len(text) % 4)
    try:
        decoded = base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8")
        data = json.loads(decoded)
    except (ValueError, TypeError):
        raise MailboxError(
            "invalid_page_token",
            "The search page token is invalid.",
            status_code=400,
        ) from None
    if not isinstance(data, dict):
        raise MailboxError(
            "invalid_page_token",
            "The search page token is invalid.",
            status_code=400,
        )
    last_time = str(data.get("lastIndexedTime") or "")
    last_id = str(data.get("lastMessageId") or "")
    if not last_time or not last_id:
        raise MailboxError(
            "invalid_page_token",
            "The search page token is incomplete.",
            status_code=400,
        )
    return {"lastIndexedTime": last_time, "lastMessageId": last_id}


def normalize_search_results(data: Any) -> dict[str, Any]:
    """Normalize ``ZohoMail_search_mail_advanced`` results and pagination."""
    raw_items: list[Any] = []
    direct_token = ""
    if isinstance(data, list):
        raw_items = data
    elif isinstance(data, dict):
        for key in ("messages", "results", "mails"):
            if isinstance(data.get(key), list):
                raw_items = data[key]
                break
        if isinstance(data.get("data"), list):
            raw_items = data["data"]
        direct_token = str(data.get("nextPageToken") or "")
    messages: list[dict[str, Any]] = []
    cursor: dict[str, Any] | None = None
    for item in raw_items:
        if not isinstance(item, dict):
            continue
        if item.get("messageId"):
            message = normalize_search_summary(item)
            if message["id"]:
                messages.append(message)
        elif any(
            key in item
            for key in ("lastIndexedTime", "lastMessageId", "hasMoreResults")
        ):
            cursor = item
    next_token = direct_token or None
    if not next_token and cursor is not None and _as_bool_flag(cursor.get("hasMoreResults")):
        if cursor.get("lastIndexedTime") and cursor.get("lastMessageId"):
            next_token = encode_search_cursor(cursor)
    return {"messages": messages, "nextPageToken": next_token}


def normalize_labels(data: Any) -> list[dict[str, Any]]:
    """Normalize ``ZohoMail_list_labels`` / ``ZohoMail_create_label`` output."""
    raw_items: list[Any] = []
    if isinstance(data, list):
        raw_items = data
    elif isinstance(data, dict):
        if isinstance(data.get("labels"), list):
            raw_items = data["labels"]
        elif isinstance(data.get("label"), dict):
            raw_items = [data["label"]]
        elif data.get("labelId") or data.get("id"):
            raw_items = [data]
    labels: list[dict[str, Any]] = []
    for raw in raw_items:
        if not isinstance(raw, dict):
            continue
        label_id = str(raw.get("labelId") or raw.get("id") or "").strip()
        name = str(raw.get("labelName") or raw.get("name") or "").strip()
        if not label_id or not name:
            continue
        labels.append(
            {
                "id": label_id,
                "name": name,
                "color": str(raw.get("labelColor") or raw.get("color") or "").strip(),
            }
        )
    labels.sort(key=lambda item: item["name"].lower())
    return labels
