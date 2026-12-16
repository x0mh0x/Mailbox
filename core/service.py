"""Mailbox service over Hermes' native MCP client.

All Zoho access goes through the five ZohoMCP meta-tools on the configured
``zoho-mail`` server. Phase 3 adds compose, drafts, reply, forward, and
idempotent send operations on top of the Phase 2 read/action service.
"""

from __future__ import annotations

import json
import re
import time
from email.utils import getaddresses
from datetime import datetime, timezone
from typing import Any, Callable

from .attachments import (
    decode_base64_content,
    encode_base64_content,
    validate_local_upload_path,
    write_attachment_file,
)
from .contracts import (
    ALLOWED_MAIL_TOOLS,
    ALLOWED_PHASE0_TOOLS,
    CORE_MAIL_GROUPS,
    MAIL_SERVICE_NAME,
    MCP_SERVER_NAME,
    TOOL_EXECUTE,
    TOOL_GET_FEATURES,
    TOOL_GET_SCHEMA,
    TOOL_LIST_PRODUCTS,
    TOOL_LIST_TOOLS,
    TOOL_MAIL_APPLY_FLAG,
    TOOL_MAIL_APPLY_LABELS,
    TOOL_MAIL_ARCHIVE_MAILS,
    TOOL_MAIL_BUILD_ADDRESS_SEARCH_QUERY,
    TOOL_MAIL_BUILD_ATTACHMENT_SEARCH_QUERY,
    TOOL_MAIL_BUILD_CONTENT_SEARCH_QUERY,
    TOOL_MAIL_BUILD_META_SEARCH_QUERY,
    TOOL_MAIL_CLEAR_FLAG,
    TOOL_MAIL_COMBINE_SEARCH_QUERIES,
    TOOL_MAIL_CREATE_LABEL,
    TOOL_MAIL_FORWARD_MAIL,
    TOOL_MAIL_GET_ATTACHMENT,
    TOOL_MAIL_GET_CONVERSATION_INFO,
    TOOL_MAIL_GET_CONVERSATION_MAILS,
    TOOL_MAIL_GET_MAIL,
    TOOL_MAIL_GET_MAIL_HTML,
    TOOL_MAIL_GET_MAIL_PLAIN_CONTENT,
    TOOL_MAIL_LIST_ACCOUNTS,
    TOOL_MAIL_LIST_ATTACHMENTS,
    TOOL_MAIL_LIST_LABELS,
    TOOL_MAIL_LIST_FOLDERS,
    TOOL_MAIL_LIST_MAILS,
    TOOL_MAIL_MARK_READ,
    TOOL_MAIL_MARK_THREADS_READ,
    TOOL_MAIL_REMOVE_LABELS,
    TOOL_MAIL_MARK_THREAD_UNREAD,
    TOOL_MAIL_MARK_UNREAD,
    TOOL_MAIL_MOVE_MAILS,
    TOOL_MAIL_RESTORE_FROM_TRASH,
    TOOL_MAIL_REPLY_TO_MAIL,
    TOOL_MAIL_SAVE_MAIL_DRAFT,
    TOOL_MAIL_SEARCH_ADVANCED,
    TOOL_MAIL_SEND_MAIL,
    TOOL_MAIL_UNARCHIVE_MAILS,
    TOOL_MAIL_UPLOAD_ATTACHMENT,
)
from .compose import (
    build_compose_body,
    validate_compose_payload,
    validate_idempotency_key,
)
from .errors import MailboxError, map_mcp_error
from .idempotency import SEND_LEDGER, SendLedger
from .normalize import (
    decode_search_cursor,
    normalize_accounts,
    normalize_attachment_content,
    normalize_attachment_list,
    normalize_conversation_info,
    normalize_conversation_mails,
    display_name_from_email,
    normalize_folders,
    normalize_labels,
    normalize_message_detail,
    normalize_message_list,
    normalize_message_summary,
    normalize_search_results,
    normalize_upload_response,
    unwrap_execute_payload,
)
from .sanitize import sanitize_html_with_meta, strip_html

McpCall = Callable[..., dict[str, Any]]

_TOOL_NAME_RE = re.compile(r"^Zoho[A-Za-z0-9]+_[A-Za-z0-9_]+$")
_EMAIL_ADDR_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
_FOLDER_CACHE_TTL_SECONDS = 30.0
_CONTACTS_CACHE_TTL_SECONDS = 300.0
_DEFINITE_SEND_FAILURES = frozenset(
    {
        "reauth_required",
        "mcp_unavailable",
        "mcp_not_allowed",
        "zoho_error",
        "invalid_from_address",
        "invalid_recipient",
        "missing_from_address",
        "missing_recipient",
        "missing_subject",
        "empty_content",
        "invalid_content_type",
        "invalid_idempotency_key",
        "missing_idempotency_key",
    }
)


def _extract_tool_names(value: Any) -> list[str]:
    """Recursively collect Zoho tool names from a listTools response."""
    names: set[str] = set()

    def walk(node: Any) -> None:
        if isinstance(node, dict):
            for key, child in node.items():
                if key in ("name", "tool_name", "toolName") and isinstance(child, str):
                    if _TOOL_NAME_RE.match(child):
                        names.add(child)
                walk(child)
        elif isinstance(node, list):
            for child in node:
                walk(child)
        elif isinstance(node, str):
            stripped = node.strip()
            if stripped.startswith(("{", "[")):
                try:
                    walk(json.loads(stripped))
                    return
                except (ValueError, TypeError):
                    pass
            if _TOOL_NAME_RE.match(stripped):
                names.add(stripped)

    walk(value)
    return sorted(names)


_MONTH_ABBR = (
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
)


def _format_search_date(value: str, *, field: str) -> str:
    """Convert an ISO ``YYYY-MM-DD`` date into Zoho's ``dd-MMM-yyyy`` format."""
    text = str(value or "").strip()
    try:
        parsed = datetime.strptime(text, "%Y-%m-%d")
    except ValueError:
        raise MailboxError(
            "invalid_search_date",
            f"{field} must be a date in YYYY-MM-DD format.",
            status_code=400,
        ) from None
    return f"{parsed.day:02d}-{_MONTH_ABBR[parsed.month - 1]}-{parsed.year:04d}"


def _today_search_date() -> str:
    today = datetime.now(timezone.utc)
    return f"{today.day:02d}-{_MONTH_ABBR[today.month - 1]}-{today.year:04d}"


def _describe_search(filters: dict[str, Any]) -> str:
    parts: list[str] = []
    text = str(filters.get("text") or "").strip()
    if text:
        parts.append(f'subject or body contains "{text}"')
    sender = str(filters.get("from") or "").strip()
    if sender:
        parts.append(f'from "{sender}"')
    date_from = str(filters.get("date_from") or "").strip()
    date_to = str(filters.get("date_to") or "").strip()
    if date_from or date_to:
        parts.append(f"between {date_from or 'the beginning'} and {date_to or 'today'}")
    if filters.get("folder_id"):
        parts.append("in the selected folder")
    status = str(filters.get("status") or "").strip().lower()
    if status in {"read", "unread"}:
        parts.append(status)
    if filters.get("has_attachment"):
        parts.append("with attachments")
    return "Emails " + ", ".join(parts) if parts else "Email search"



class MailboxService:
    """Phase 2 Mailbox service over Hermes' native MCP client."""

    def __init__(
        self,
        call_mcp: McpCall,
        server_name: str = MCP_SERVER_NAME,
        *,
        ledger: SendLedger | None = None,
    ) -> None:
        self._call_mcp = call_mcp
        self._server_name = server_name
        self._folder_cache: dict[str, tuple[float, list[dict[str, Any]]]] = {}
        self._contacts_cache: dict[str, tuple[float, list[dict[str, Any]]]] = {}
        self._ledger = ledger or SEND_LEDGER

    @property
    def server_name(self) -> str:
        return self._server_name

    def call_tool(
        self,
        tool: str,
        arguments: dict[str, Any] | None = None,
        *,
        timeout: float = 30.0,
        allow_truncated: bool = False,
    ) -> dict[str, Any]:
        """Call one allowlisted ZohoMCP meta-tool."""
        if tool not in ALLOWED_PHASE0_TOOLS:
            raise ValueError(f"Tool {tool!r} is not allowed")
        result = self._call_mcp(
            self._server_name,
            tool,
            dict(arguments or {}),
            timeout=timeout,
        )
        if not isinstance(result, dict):
            raise TypeError(
                f"ctx.call_mcp returned {type(result).__name__}, expected dict"
            )
        if not result.get("ok"):
            raise map_mcp_error(result.get("error") or "MCP call failed")
        if result.get("truncated") and not allow_truncated:
            raise MailboxError(
                "result_truncated",
                "Zoho response exceeded the MCP size limit.",
                status_code=502,
            )
        return result

    def execute_mail_tool(
        self,
        tool_name: str,
        arguments: dict[str, Any] | None = None,
        *,
        service_name: str = MAIL_SERVICE_NAME,
        allow_truncated: bool = False,
    ) -> Any:
        """Execute a ZohoMail tool through ZohoMCP_executeTool."""
        if tool_name not in ALLOWED_MAIL_TOOLS:
            raise ValueError(
                f"Mail tool {tool_name!r} is not allowed"
            )
        envelope = self.call_tool(
            TOOL_EXECUTE,
            {
                "body": {
                    "service_name": service_name,
                    "tool_name": tool_name,
                    "arguments": dict(arguments or {}),
                }
            },
            allow_truncated=allow_truncated,
        )
        payload = envelope.get("result")
        if payload is None:
            payload = envelope.get("structuredContent")
        return unwrap_execute_payload_safe(payload)

    def list_products(self) -> dict[str, Any]:
        return self.call_tool(TOOL_LIST_PRODUCTS, {})

    def get_features(self, service_name: str = MAIL_SERVICE_NAME) -> dict[str, Any]:
        return self.call_tool(
            TOOL_GET_FEATURES,
            {"query_params": {"service_name": service_name}},
        )

    def list_tools(
        self,
        service_name: str = MAIL_SERVICE_NAME,
        *,
        groups: list[str] | None = None,
        page: int = 1,
        page_size: int = 500,
    ) -> dict[str, Any]:
        query: dict[str, Any] = {
            "service_name": service_name,
            "page": page,
            "page_size": page_size,
        }
        if groups:
            query["groups"] = list(groups)
        return self.call_tool(TOOL_LIST_TOOLS, {"query_params": query})

    def get_schema(
        self,
        tool_names: list[str],
        service_name: str = MAIL_SERVICE_NAME,
    ) -> dict[str, Any]:
        if not tool_names:
            raise ValueError("tool_names must not be empty")
        return self.call_tool(
            TOOL_GET_SCHEMA,
            {
                "query_params": {
                    "service_name": service_name,
                    "tool_names": list(tool_names),
                }
            },
        )

    def list_accounts(self) -> list[dict[str, Any]]:
        data = self.execute_mail_tool(TOOL_MAIL_LIST_ACCOUNTS, {})
        return normalize_accounts(data)

    def list_folders(
        self,
        account_id: str = "me",
        *,
        refresh: bool = False,
    ) -> list[dict[str, Any]]:
        now = time.monotonic()
        cached = self._folder_cache.get(account_id)
        if not refresh and cached and now - cached[0] < _FOLDER_CACHE_TTL_SECONDS:
            return list(cached[1])
        data = self.execute_mail_tool(
            TOOL_MAIL_LIST_FOLDERS,
            {"path_variables": {"accountId": account_id}},
        )
        folders = normalize_folders(data)
        self._folder_cache[account_id] = (now, folders)
        return list(folders)

    def list_messages(
        self,
        account_id: str,
        *,
        folder_id: str | None = None,
        limit: int = 20,
        page_token: str | None = None,
        status: str | None = None,
    ) -> dict[str, Any]:
        safe_limit = max(1, min(int(limit), 100))
        query: dict[str, Any] = {"limit": safe_limit}
        if folder_id:
            query["folderId"] = folder_id
        if page_token:
            query["pageToken"] = page_token
        if status in {"read", "unread"}:
            query["status"] = status
        data = self.execute_mail_tool(
            TOOL_MAIL_LIST_MAILS,
            {
                "path_variables": {"accountId": account_id},
                "query_params": query,
            },
        )
        return normalize_message_list(data)

    def get_message(
        self,
        account_id: str,
        message_id: str,
        *,
        load_images: bool = False,
    ) -> dict[str, Any]:
        meta_raw = self.execute_mail_tool(
            TOOL_MAIL_GET_MAIL,
            {
                "path_variables": {
                    "accountId": account_id,
                    "messageId": message_id,
                }
            },
        )
        meta = normalize_message_summary(meta_raw)
        body_truncated = False
        html_raw = ""
        try:
            html_data = self.execute_mail_tool(
                TOOL_MAIL_GET_MAIL_HTML,
                {
                    "path_variables": {
                        "accountId": account_id,
                        "messageId": message_id,
                    }
                },
            )
            if isinstance(html_data, dict):
                html_raw = str(html_data.get("htmlContent") or "")
        except MailboxError as exc:
            if exc.code == "result_truncated":
                body_truncated = True
            else:
                html_raw = ""

        if html_raw:
            safe_html, blocked_images = sanitize_html_with_meta(
                html_raw,
                allow_images=load_images,
            )
            plain_text = strip_html(html_raw)
            return normalize_message_detail(
                meta,
                body_html=safe_html,
                body_text=plain_text,
                body_mode="html",
                body_truncated=body_truncated,
                blocked_image_count=blocked_images,
                images_loaded=load_images,
            )

        plain_raw = ""
        try:
            plain_data = self.execute_mail_tool(
                TOOL_MAIL_GET_MAIL_PLAIN_CONTENT,
                {
                    "path_variables": {
                        "accountId": account_id,
                        "messageId": message_id,
                    }
                },
            )
            if isinstance(plain_data, dict):
                plain_raw = str(plain_data.get("plainContent") or "")
        except MailboxError as exc:
            if exc.code == "result_truncated":
                body_truncated = True
            else:
                raise

        return normalize_message_detail(
            meta,
            body_html="",
            body_text=plain_raw,
            body_mode="text",
            body_truncated=body_truncated,
            blocked_image_count=0,
            images_loaded=load_images,
        )

    def set_read_state(
        self,
        account_id: str,
        message_ids: list[str],
        *,
        read: bool,
    ) -> Any:
        tool = TOOL_MAIL_MARK_READ if read else TOOL_MAIL_MARK_UNREAD
        return self.execute_mail_tool(
            tool,
            {
                "path_variables": {"accountId": account_id},
                "body": {"messageIds": list(message_ids)},
            },
        )

    def archive_messages(
        self,
        account_id: str,
        message_ids: list[str],
        *,
        archive: bool,
    ) -> Any:
        tool = TOOL_MAIL_ARCHIVE_MAILS if archive else TOOL_MAIL_UNARCHIVE_MAILS
        return self.execute_mail_tool(
            tool,
            {
                "path_variables": {"accountId": account_id},
                "body": {"messageIds": list(message_ids)},
            },
        )

    def _trash_folder(self, account_id: str) -> dict[str, Any]:
        for folder in self.list_folders(account_id):
            if folder["type"].lower() == "trash" or folder["name"].lower() == "trash":
                return folder
        raise MailboxError(
            "trash_folder_missing",
            "Could not find the Trash folder in this Zoho account.",
            status_code=404,
        )

    def move_to_trash(self, account_id: str, message_ids: list[str]) -> Any:
        trash = self._trash_folder(account_id)
        return self.execute_mail_tool(
            TOOL_MAIL_MOVE_MAILS,
            {
                "path_variables": {"accountId": account_id},
                "body": {
                    "destinationFolderId": trash["id"],
                    "messageIds": list(message_ids),
                },
            },
        )

    def restore_from_trash(self, account_id: str, message_ids: list[str]) -> Any:
        return self.execute_mail_tool(
            TOOL_MAIL_RESTORE_FROM_TRASH,
            {
                "path_variables": {"accountId": account_id},
                "body": {"messageIds": list(message_ids)},
            },
        )

    def _send_with_ledger(
        self,
        idempotency_key: str,
        tool_name: str,
        arguments: dict[str, Any],
    ) -> dict[str, Any]:
        state, cached = self._ledger.begin(idempotency_key)
        if state == "sent":
            return {
                "result": cached,
                "idempotencyKey": idempotency_key,
                "replayed": True,
            }
        try:
            result = self.execute_mail_tool(tool_name, arguments)
        except MailboxError as exc:
            if exc.code in _DEFINITE_SEND_FAILURES:
                self._ledger.fail(idempotency_key)
                raise
            self._ledger.uncertain(idempotency_key, exc.message)
            raise MailboxError(
                "send_outcome_uncertain",
                "The send may have reached Zoho. Check Sent before trying again.",
                status_code=504,
            ) from exc
        self._ledger.complete(idempotency_key, result)
        return {
            "result": result,
            "idempotencyKey": idempotency_key,
            "replayed": False,
        }

    def save_draft(self, account_id: str, payload: dict[str, Any]) -> dict[str, Any]:
        validated = validate_compose_payload(payload, mode="draft")
        body = build_compose_body(validated, include_draft_id=True)
        result = self.execute_mail_tool(
            TOOL_MAIL_SAVE_MAIL_DRAFT,
            {
                "path_variables": {"accountId": account_id},
                "body": body,
            },
        )
        if isinstance(result, dict):
            draft_id = result.get("draftId") or result.get("messageId")
            normalized: dict[str, Any] = {"result": result}
            if draft_id:
                normalized["draftId"] = str(draft_id)
            return normalized
        return {"result": result}

    def send_mail(
        self,
        account_id: str,
        payload: dict[str, Any],
        idempotency_key: str,
    ) -> dict[str, Any]:
        key = validate_idempotency_key(idempotency_key)
        validated = validate_compose_payload(payload, mode="send")
        body = build_compose_body(validated, idempotency_key=key)
        result = self._send_with_ledger(
            key,
            TOOL_MAIL_SEND_MAIL,
            {
                "path_variables": {"accountId": account_id},
                "body": body,
            },
        )
        draft_id = str(validated.get("draftId") or "").strip()
        if draft_id and not result.get("replayed"):
            try:
                self.move_to_trash(account_id, [draft_id])
            except MailboxError:
                pass
        return result

    def reply_to_message(
        self,
        account_id: str,
        message_id: str,
        payload: dict[str, Any],
        idempotency_key: str,
    ) -> dict[str, Any]:
        key = validate_idempotency_key(idempotency_key)
        validated = validate_compose_payload(payload, mode="reply")
        body = build_compose_body(
            validated,
            include_original=True,
            idempotency_key=key,
        )
        return self._send_with_ledger(
            key,
            TOOL_MAIL_REPLY_TO_MAIL,
            {
                "path_variables": {
                    "accountId": account_id,
                    "messageId": message_id,
                },
                "body": body,
            },
        )

    def forward_message(
        self,
        account_id: str,
        message_id: str,
        payload: dict[str, Any],
        idempotency_key: str,
    ) -> dict[str, Any]:
        key = validate_idempotency_key(idempotency_key)
        validated = validate_compose_payload(payload, mode="forward")
        body = build_compose_body(
            validated,
            include_original=True,
            idempotency_key=key,
        )
        return self._send_with_ledger(
            key,
            TOOL_MAIL_FORWARD_MAIL,
            {
                "path_variables": {
                    "accountId": account_id,
                    "messageId": message_id,
                },
                "body": body,
            },
        )


    def list_contacts(self, account_id: str) -> list[dict[str, Any]]:
        """Return recent recipients and senders for recipient autocomplete.

        This is a bounded, read-only index built from the Inbox and Sent
        folders. It is intentionally kept out of the agent tool surface.
        """
        cached = self._contacts_cache.get(account_id)
        now = time.monotonic()
        if cached and now - cached[0] < _CONTACTS_CACHE_TTL_SECONDS:
            return list(cached[1])

        own_email = ""
        try:
            accounts = self.list_accounts()
        except MailboxError:
            accounts = []
        for account in accounts:
            if account.get("accountId") == account_id or (
                account_id == "me" and account.get("isPrimary")
            ):
                own_email = str(account.get("email") or "").strip().lower()
                break

        contacts_index: dict[str, dict[str, Any]] = {}
        folders = self.list_folders(account_id)
        selected_folders: list[tuple[str, bool]] = []
        for folder in folders:
            key = f"{folder.get('type') or ''} {folder.get('name') or ''}".lower()
            is_inbox = "inbox" in key
            is_sent = "sent" in key
            if (is_inbox or is_sent) and folder.get("id"):
                if all(existing_id != folder["id"] for existing_id, _ in selected_folders):
                    selected_folders.append((folder["id"], is_sent and not is_inbox))
        for folder_id, sent_only in selected_folders[:2]:
            try:
                page = self.list_messages(account_id, folder_id=folder_id, limit=50)
            except MailboxError:
                # Autocomplete is non-critical; one unavailable folder should not
                # prevent the other folder or cached contacts from being useful.
                continue
            messages = page.get("messages") or []
            for message in messages:
                candidates: list[tuple[str, str]] = []
                if not sent_only:
                    sender_email = str(message.get("senderEmail") or "").strip()
                    if sender_email:
                        parsed_sender = getaddresses([sender_email])
                        sender_name = str(message.get("senderName") or "").strip()
                        if parsed_sender:
                            for parsed_name, parsed_address in parsed_sender:
                                candidates.append((sender_name or parsed_name, parsed_address))
                        else:
                            candidates.append((sender_name, sender_email))
                for field in ("toAddress", "ccAddress"):
                    raw = str(message.get(field) or "")
                    if raw:
                        candidates.extend(getaddresses([raw]))
                for display, raw_address in candidates:
                    address = str(raw_address or "").strip().strip("<>")
                    if "@" not in address or address.lower() == own_email:
                        continue
                    lowered = address.lower()
                    contact = contacts_index.setdefault(
                        lowered,
                        {"email": address, "name": "", "count": 0},
                    )
                    contact["count"] = int(contact["count"]) + 1
                    display = str(display or "").strip().strip('"')
                    if display and not contact["name"]:
                        contact["name"] = display
        contacts: list[dict[str, Any]] = []
        for contact in contacts_index.values():
            name = str(contact["name"] or "").strip()
            if not name or name.lower() == str(contact["email"]).lower():
                name = display_name_from_email(contact["email"])
            contacts.append(
                {
                    "email": str(contact["email"]),
                    "name": name,
                    "count": int(contact["count"]),
                }
            )
        contacts.sort(
            key=lambda item: (
                -int(item["count"]),
                str(item["name"]).lower(),
                str(item["email"]).lower(),
            )
        )
        result = contacts[:50]
        self._contacts_cache[account_id] = (now, result)
        return list(result)

    def _builder_query(
        self,
        tool_name: str,
        account_id: str,
        query_params: dict[str, Any],
    ) -> str:
        data = self.execute_mail_tool(
            tool_name,
            {
                "path_variables": {"accountId": account_id},
                "query_params": dict(query_params),
            },
        )
        if isinstance(data, dict):
            query = data.get("query")
            if isinstance(query, str) and query.strip():
                return query.strip()
        raise MailboxError(
            "search_builder_failed",
            "Zoho did not return a search query.",
            status_code=502,
        )

    def build_search_query(
        self,
        account_id: str,
        filters: dict[str, Any],
    ) -> str:
        """Build and combine a Zoho advanced-search query from UI filters."""
        queries: list[str] = []
        text = str(filters.get("text") or "").strip()
        if text:
            queries.append(
                self._builder_query(
                    TOOL_MAIL_BUILD_CONTENT_SEARCH_QUERY,
                    account_id,
                    {"subject": text, "emailcontent": text, "operator": "OR"},
                )
            )
        sender = str(filters.get("from") or "").strip()
        if sender:
            queries.append(
                self._builder_query(
                    TOOL_MAIL_BUILD_ADDRESS_SEARCH_QUERY,
                    account_id,
                    {"from": sender, "operator": "AND"},
                )
            )
        date_from = str(filters.get("date_from") or "").strip()
        date_to = str(filters.get("date_to") or "").strip()
        if date_from or date_to:
            start = (
                _format_search_date(date_from, field="dateFrom")
                if date_from
                else "01-Jan-2000"
            )
            end = (
                _format_search_date(date_to, field="dateTo")
                if date_to
                else _today_search_date()
            )
            queries.append(
                self._builder_query(
                    TOOL_MAIL_BUILD_META_SEARCH_QUERY,
                    account_id,
                    {"between": f"{start},{end}", "operator": "AND"},
                )
            )
        folder_id = str(filters.get("folder_id") or "").strip()
        if folder_id:
            queries.append(
                self._builder_query(
                    TOOL_MAIL_BUILD_META_SEARCH_QUERY,
                    account_id,
                    {"folderid": folder_id, "operator": "AND"},
                )
            )
        status = str(filters.get("status") or "").strip().lower()
        if status == "unread":
            queries.append(
                self._builder_query(
                    TOOL_MAIL_BUILD_META_SEARCH_QUERY,
                    account_id,
                    {"unread": True, "operator": "AND"},
                )
            )
        elif status == "read":
            # Zoho's meta builder only exposes an unread boolean. The verified
            # live query syntax for read messages is STATUS=( 1 ).
            queries.append("STATUS=( 1 )")
        elif status not in {"", "any"}:
            raise MailboxError(
                "invalid_search_status",
                "status must be 'read' or 'unread'.",
                status_code=400,
            )
        if filters.get("has_attachment"):
            queries.append(
                self._builder_query(
                    TOOL_MAIL_BUILD_ATTACHMENT_SEARCH_QUERY,
                    account_id,
                    {"hasattach": True, "operator": "AND"},
                )
            )
        if not queries:
            return ""
        combined = queries[0]
        for query in queries[1:]:
            data = self.execute_mail_tool(
                TOOL_MAIL_COMBINE_SEARCH_QUERIES,
                {
                    "path_variables": {"accountId": account_id},
                    "query_params": {
                        "query1": combined,
                        "query2": query,
                        "operator": "AND",
                    },
                },
            )
            if isinstance(data, dict):
                merged = data.get("query")
                if isinstance(merged, str) and merged.strip():
                    combined = merged.strip()
                    continue
            raise MailboxError(
                "search_builder_failed",
                "Zoho did not combine the search query.",
                status_code=502,
            )
        return combined

    def search_messages(
        self,
        account_id: str,
        filters: dict[str, Any],
        *,
        limit: int = 20,
        page_token: str | None = None,
        user_query: str | None = None,
    ) -> dict[str, Any]:
        safe_limit = max(1, min(int(limit), 25))
        query = self.build_search_query(account_id, filters)
        if not query:
            raise MailboxError(
                "empty_search",
                "Add a search term or filter to search.",
                status_code=400,
            )
        cursor = decode_search_cursor(page_token)
        query_params: dict[str, Any] = {
            "mcpquery": query,
            "userQuery": (
                str(user_query or "").strip()
                or _describe_search(filters)
                or query
            ),
            "limit": safe_limit,
        }
        query_params.update(cursor)
        data = self.execute_mail_tool(
            TOOL_MAIL_SEARCH_ADVANCED,
            {
                "path_variables": {"accountId": account_id},
                "query_params": query_params,
            },
        )
        return normalize_search_results(data)

    def get_conversation(self, account_id: str, thread_id: str) -> dict[str, Any]:
        thread = str(thread_id or "").strip()
        if not thread:
            raise MailboxError(
                "invalid_thread_id",
                "A conversation thread id is required.",
                status_code=400,
            )
        info_data = self.execute_mail_tool(
            TOOL_MAIL_GET_CONVERSATION_INFO,
            {"path_variables": {"accountId": account_id, "threadId": thread}},
        )
        info = normalize_conversation_info(info_data, thread)
        mails_data = self.execute_mail_tool(
            TOOL_MAIL_GET_CONVERSATION_MAILS,
            {
                "path_variables": {"accountId": account_id, "threadId": thread},
                "query_params": {"limit": 50},
            },
        )
        page = normalize_conversation_mails(mails_data, thread)
        return {
            "threadId": thread,
            "info": info,
            "messages": page["messages"],
            "nextPageToken": page["nextPageToken"],
        }

    def set_thread_read_state(
        self,
        account_id: str,
        thread_ids: list[str],
        *,
        read: bool,
    ) -> Any:
        ids = [str(item).strip() for item in thread_ids if str(item).strip()]
        if not ids:
            raise MailboxError(
                "invalid_thread_ids",
                "threadIds must be a non-empty list of thread ids.",
                status_code=400,
            )
        if read:
            tool = TOOL_MAIL_MARK_THREADS_READ
            account_key = "accountIdToMarkThread"
            mode = "markAsRead"
        else:
            tool = TOOL_MAIL_MARK_THREAD_UNREAD
            account_key = "accountIdToMarkThreadUnread"
            mode = "markAsUnread"
        return self.execute_mail_tool(
            tool,
            {
                "path_variables": {account_key: account_id},
                "body": {"mode": mode, "threadId": ids},
            },
        )

    def list_attachments(self, account_id: str, message_id: str) -> list[dict[str, Any]]:
        data = self.execute_mail_tool(
            TOOL_MAIL_LIST_ATTACHMENTS,
            {
                "path_variables": {
                    "accountId": account_id,
                    "messageId": message_id,
                }
            },
        )
        return normalize_attachment_list(data)

    def download_attachment(
        self,
        account_id: str,
        message_id: str,
        attachment_id: str,
    ) -> dict[str, Any]:
        try:
            data = self.execute_mail_tool(
                TOOL_MAIL_GET_ATTACHMENT,
                {
                    "path_variables": {
                        "accountId": account_id,
                        "messageId": message_id,
                        "attachmentId": attachment_id,
                    },
                    "headers": {"Accept": "application/json"},
                },
            )
        except MailboxError as exc:
            if exc.code == "result_truncated":
                raise MailboxError(
                    "attachment_too_large",
                    "This attachment exceeds the MCP download limit (about 48 KB).",
                    status_code=413,
                ) from exc
            raise
        content = normalize_attachment_content(data)
        raw = decode_base64_content(content["content"])
        return {
            "fileName": content["fileName"],
            "size": len(raw),
            "bytes": raw,
        }

    def save_attachment(
        self,
        account_id: str,
        message_id: str,
        attachment_id: str,
        destination: str,
    ) -> dict[str, Any]:
        downloaded = self.download_attachment(account_id, message_id, attachment_id)
        written = write_attachment_file(destination, downloaded["bytes"])
        return {
            "path": str(written),
            "fileName": downloaded["fileName"],
            "size": downloaded["size"],
        }

    def upload_attachment(self, account_id: str, source_path: str) -> dict[str, Any]:
        file_name, data = validate_local_upload_path(source_path)
        encoded = encode_base64_content(data)
        response = self.execute_mail_tool(
            TOOL_MAIL_UPLOAD_ATTACHMENT,
            {
                "path_variables": {"accountId": account_id},
                "body": {
                    "attachments": [
                        {"fileName": file_name, "content": encoded},
                    ]
                },
            },
        )
        uploaded = normalize_upload_response(response)
        if not uploaded:
            raise MailboxError(
                "upload_failed",
                "Zoho did not return attachment upload metadata.",
                status_code=502,
            )
        first = uploaded[0]
        return {
            "fileName": first["fileName"] or file_name,
            "size": first["size"] or len(data),
            "reference": first["reference"],
        }


    def list_labels(self, account_id: str = "me") -> list[dict[str, Any]]:
        data = self.execute_mail_tool(
            TOOL_MAIL_LIST_LABELS,
            {"path_variables": {"accountId": account_id}},
        )
        return normalize_labels(data)

    def create_label(
        self,
        account_id: str,
        name: str,
        color: str | None = None,
    ) -> dict[str, Any]:
        label_name = str(name or "").strip()
        if not label_name:
            raise MailboxError(
                "invalid_label_name",
                "Label name is required.",
                status_code=400,
            )
        if len(label_name) > 200:
            raise MailboxError(
                "invalid_label_name",
                "Label name must be 200 characters or fewer.",
                status_code=400,
            )
        body: dict[str, Any] = {"labelName": label_name}
        if color and str(color).strip():
            body["labelColor"] = str(color).strip()[:32]
        data = self.execute_mail_tool(
            TOOL_MAIL_CREATE_LABEL,
            {"path_variables": {"accountId": account_id}, "body": body},
        )
        labels = normalize_labels(data)
        if labels:
            return labels[0]
        if isinstance(data, dict) and (data.get("labelId") or data.get("id")):
            return {
                "id": str(data.get("labelId") or data.get("id")),
                "name": str(data.get("labelName") or label_name),
                "color": str(data.get("labelColor") or color or ""),
            }
        for label in self.list_labels(account_id):
            if label["name"].lower() == label_name.lower():
                return label
        return {"id": "", "name": label_name, "color": str(color or "")}

    def apply_labels(
        self,
        account_id: str,
        message_ids: list[str],
        label_ids: list[str],
        *,
        remove: bool = False,
    ) -> Any:
        ids = [str(item).strip() for item in message_ids if str(item).strip()]
        labels = [str(item).strip() for item in label_ids if str(item).strip()]
        if not ids:
            raise MailboxError(
                "invalid_message_ids",
                "Select at least one message.",
                status_code=400,
            )
        if not labels:
            raise MailboxError(
                "invalid_label_ids",
                "Select at least one label.",
                status_code=400,
            )
        if len(ids) > 250 or len(labels) > 100:
            raise MailboxError(
                "too_many_items",
                "Too many messages or labels for one request.",
                status_code=400,
            )
        tool = TOOL_MAIL_REMOVE_LABELS if remove else TOOL_MAIL_APPLY_LABELS
        return self.execute_mail_tool(
            tool,
            {
                "path_variables": {"accountId": account_id},
                "body": {"messageIds": ids, "labelIds": labels},
            },
        )

    def apply_flag(self, account_id: str, message_ids: list[str], flag_id: str) -> Any:
        ids = [str(item).strip() for item in message_ids if str(item).strip()]
        if not ids:
            raise MailboxError(
                "invalid_message_ids",
                "Select at least one message.",
                status_code=400,
            )
        value = str(flag_id or "").strip().lower()
        if value in {"", "0", "none"}:
            return self.execute_mail_tool(
                TOOL_MAIL_CLEAR_FLAG,
                {
                    "path_variables": {"accountId": account_id},
                    "body": {"messageIds": ids},
                },
            )
        if value not in {"1", "2", "3"}:
            raise MailboxError(
                "invalid_flag",
                "flagId must be 0, 1, 2, or 3.",
                status_code=400,
            )
        return self.execute_mail_tool(
            TOOL_MAIL_APPLY_FLAG,
            {
                "path_variables": {"accountId": account_id},
                "body": {"flagId": int(value), "messageIds": ids},
            },
        )

    def move_messages(
        self,
        account_id: str,
        message_ids: list[str],
        destination_folder_id: str,
    ) -> Any:
        ids = [str(item).strip() for item in message_ids if str(item).strip()]
        destination = str(destination_folder_id or "").strip()
        if not ids:
            raise MailboxError(
                "invalid_message_ids",
                "Select at least one message.",
                status_code=400,
            )
        if not destination:
            raise MailboxError(
                "invalid_folder_id",
                "Choose a destination folder.",
                status_code=400,
            )
        return self.execute_mail_tool(
            TOOL_MAIL_MOVE_MAILS,
            {
                "path_variables": {"accountId": account_id},
                "body": {
                    "destinationFolderId": destination,
                    "messageIds": ids,
                },
            },
        )

    def get_draft(self, account_id: str, message_id: str) -> dict[str, Any]:
        detail = self.get_message(account_id, message_id)

        def recipients(value: object) -> list[str]:
            return list(dict.fromkeys(_EMAIL_ADDR_RE.findall(str(value or ""))))

        body_html = str(detail.get("bodyHtml") or "")
        body_text = str(detail.get("bodyText") or "")
        is_html = detail.get("bodyMode") == "html" and bool(body_html)
        attachments: list[dict[str, Any]] = []
        try:
            attachments = [
                {"id": item["id"], "name": item["name"], "size": item["size"]}
                for item in self.list_attachments(account_id, message_id)
            ]
        except MailboxError:
            attachments = []
        return {
            "draftId": str(detail.get("draftId") or message_id),
            "messageId": message_id,
            "to": recipients(detail.get("toAddress")),
            "cc": recipients(detail.get("ccAddress")),
            "bcc": recipients(detail.get("bccAddress")),
            "subject": str(detail.get("subject") or ""),
            "content": body_html if is_html else body_text,
            "contentType": "html" if is_html else "plaintext",
            "bodyTruncated": bool(detail.get("bodyTruncated")),
            "attachments": attachments,
        }

    def discover(
        self,
        *,
        groups: list[str] | None = None,
        filter_text: str = "",
        schema_tools: list[str] | None = None,
    ) -> dict[str, Any]:
        """Run a bounded Zoho MCP discovery workflow and return compact results."""
        selected_groups = list(groups) if groups else list(CORE_MAIL_GROUPS)
        products = self.list_products()
        features = self.get_features(MAIL_SERVICE_NAME)
        names: set[str] = set()
        any_ok = True
        any_truncated = False
        for group in selected_groups:
            response = self.list_tools(MAIL_SERVICE_NAME, groups=[group])
            any_ok = any_ok and bool(response.get("ok"))
            any_truncated = any_truncated or bool(response.get("truncated"))
            names.update(_extract_tool_names(response))
        tool_names = sorted(names)
        if filter_text:
            needle = filter_text.lower()
            tool_names = [name for name in tool_names if needle in name.lower()]
        result: dict[str, Any] = {
            "ok": bool(products.get("ok")) and bool(features.get("ok")) and any_ok,
            "server": self._server_name,
            "service_name": MAIL_SERVICE_NAME,
            "groups": selected_groups,
            "truncated": any_truncated,
            "tool_count": len(tool_names),
            "tool_names": tool_names,
        }
        if schema_tools:
            result["schemas"] = self.get_schema(list(schema_tools))
        return result

    def probe(self, account_id: str = "me") -> dict[str, Any]:
        """Read accounts and folders through ZohoMCP_executeTool."""
        accounts = self.list_accounts()
        folders = self.list_folders(account_id, refresh=True)
        return {
            "ok": True,
            "server": self._server_name,
            "service_name": MAIL_SERVICE_NAME,
            "account_id": account_id,
            "accounts": accounts,
            "folders": folders,
        }


def unwrap_execute_payload_safe(payload: Any) -> Any:
    """Parse the result JSON string, then unwrap the Zoho execute envelope."""
    if isinstance(payload, str):
        try:
            payload = json.loads(payload)
        except (ValueError, TypeError):
            return payload
    return unwrap_execute_payload(payload)
