"""Mailbox REST backend for Hermes Desktop.

Mounted at /api/plugins/mailbox/*. All Zoho access runs through the plugin's
in-process MailboxService and Hermes' native MCP client.
"""

from __future__ import annotations

import asyncio
import re
import sys
import threading
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

router = APIRouter()

PLUGIN_ROOT = Path(__file__).resolve().parents[1]
_MESSAGE_ID_RE = re.compile(r"^[A-Za-z0-9._:-]{1,240}$")
_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


async def _to_thread_daemon(fn: Any) -> Any:
    """Run a blocking service call on a daemon thread without asyncio's shared executor."""
    loop = asyncio.get_running_loop()
    future: asyncio.Future[Any] = loop.create_future()

    def runner() -> None:
        try:
            value = fn()
        except BaseException as exc:
            try:
                loop.call_soon_threadsafe(future.set_exception, exc)
            except RuntimeError:
                pass
        else:
            try:
                loop.call_soon_threadsafe(future.set_result, value)
            except RuntimeError:
                pass

    threading.Thread(target=runner, name="mailbox-service-call", daemon=True).start()
    return await future


def _find_runtime() -> Any | None:
    """Locate the in-process core.runtime module loaded by the agent half."""
    try:
        from hermes_plugins.mailbox.core import runtime  # type: ignore

        return runtime
    except Exception:
        pass

    init_path = (PLUGIN_ROOT / "__init__.py").resolve()
    for module in list(sys.modules.values()):
        module_file = getattr(module, "__file__", None)
        if not module_file:
            continue
        try:
            if Path(module_file).resolve() != init_path:
                continue
        except OSError:
            continue
        try:
            return __import__(
                f"{module.__name__}.core.runtime",
                fromlist=["get_service"],
            )
        except Exception:
            continue
    return None


def _context_unavailable() -> JSONResponse:
    return JSONResponse(
        status_code=503,
        content={
            "ok": False,
            "error": {
                "code": "mailbox_context_unavailable",
                "message": (
                    "Enable the mailbox plugin in Hermes and reload the gateway "
                    "so PluginContext.call_mcp is available."
                ),
            },
        },
    )


def _bad_request(code: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=400,
        content={"ok": False, "error": {"code": code, "message": message}},
    )


def _error_response(exc: Exception) -> JSONResponse:
    code = str(getattr(exc, "code", "") or "unexpected_error")
    message = str(getattr(exc, "message", "") or str(exc) or "Mailbox request failed")
    status = getattr(exc, "status_code", 502)
    try:
        status_code = int(status)
    except (TypeError, ValueError):
        status_code = 502
    return JSONResponse(
        status_code=status_code,
        content={"ok": False, "error": {"code": code, "message": message}},
    )


async def _service_call(
    method: str,
    *args: Any,
    key: str | None = None,
    **kwargs: Any,
) -> JSONResponse:
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()

    def run() -> Any:
        service = runtime.get_service()
        return getattr(service, method)(*args, **kwargs)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)

    content: dict[str, Any] = {"ok": True}
    if key is not None:
        content[key] = result
    elif isinstance(result, dict):
        content.update(result)
    else:
        content["result"] = result
    return JSONResponse(status_code=200, content=content)


def _message_ids(body: dict[str, Any]) -> list[str] | None:
    raw = body.get("messageIds")
    if not isinstance(raw, list) or not raw:
        return None
    ids = [str(item).strip() for item in raw if str(item).strip()]
    if not ids or len(ids) > 100:
        return None
    if any(not _MESSAGE_ID_RE.match(item) for item in ids):
        return None
    return ids


def _label_ids(body: dict[str, Any]) -> list[str] | None:
    raw = body.get("labelIds")
    if not isinstance(raw, list) or not raw:
        return None
    ids = [str(item).strip() for item in raw if str(item).strip()]
    if not ids or len(ids) > 100:
        return None
    if any(not _MESSAGE_ID_RE.match(item) for item in ids):
        return None
    return ids


def _thread_ids(body: dict[str, Any]) -> list[str] | None:
    raw = body.get("threadIds")
    if not isinstance(raw, list) or not raw:
        return None
    ids = [str(item).strip() for item in raw if str(item).strip()]
    if not ids or len(ids) > 100:
        return None
    if any(not _MESSAGE_ID_RE.match(item) for item in ids):
        return None
    return ids


@router.get("/health")
async def health() -> dict[str, Any]:
    runtime = _find_runtime()
    return {
        "ok": True,
        "plugin": "mailbox",
        "phase": 5,
        "context_ready": bool(runtime and runtime.has_context()),
    }


@router.get("/probe")
async def probe(accountId: str = "me") -> JSONResponse:
    return await _service_call("probe", accountId)


@router.get("/discover")
async def discover(filter: str = "", groups: str = "") -> JSONResponse:
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    selected_groups = [g.strip() for g in groups.split(",") if g.strip()] or None

    def run() -> Any:
        return runtime.get_service().discover(
            groups=selected_groups,
            filter_text=filter,
        )

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    return JSONResponse(status_code=200, content=result)


@router.get("/accounts")
async def accounts() -> JSONResponse:
    return await _service_call("list_accounts", key="accounts")


@router.get("/folders")
async def folders(accountId: str = "me", refresh: bool = False) -> JSONResponse:
    return await _service_call(
        "list_folders",
        accountId,
        refresh=refresh,
        key="folders",
    )


@router.get("/contacts")
async def contacts(accountId: str = "me") -> JSONResponse:
    return await _service_call("list_contacts", accountId, key="contacts")


@router.post("/messages/read-state")
async def read_state(body: dict[str, Any]) -> JSONResponse:
    ids = _message_ids(body)
    if ids is None:
        return _bad_request("invalid_message_ids", "messageIds must be a non-empty list of valid ids.")
    read = body.get("read")
    if not isinstance(read, bool):
        return _bad_request("invalid_read", "read must be a boolean.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call(
        "set_read_state",
        account_id,
        ids,
        read=read,
    )


@router.post("/messages/archive")
async def archive(body: dict[str, Any]) -> JSONResponse:
    ids = _message_ids(body)
    if ids is None:
        return _bad_request("invalid_message_ids", "messageIds must be a non-empty list of valid ids.")
    archive_flag = body.get("archive")
    if not isinstance(archive_flag, bool):
        return _bad_request("invalid_archive", "archive must be a boolean.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call(
        "archive_messages",
        account_id,
        ids,
        archive=archive_flag,
    )


@router.post("/messages/trash")
async def trash(body: dict[str, Any]) -> JSONResponse:
    ids = _message_ids(body)
    if ids is None:
        return _bad_request("invalid_message_ids", "messageIds must be a non-empty list of valid ids.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call("move_to_trash", account_id, ids)


@router.post("/messages/restore")
async def restore(body: dict[str, Any]) -> JSONResponse:
    ids = _message_ids(body)
    if ids is None:
        return _bad_request("invalid_message_ids", "messageIds must be a non-empty list of valid ids.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call("restore_from_trash", account_id, ids)


@router.post("/drafts")
async def save_draft(body: dict[str, Any]) -> JSONResponse:
    account_id = str(body.get("accountId") or "me")
    return await _service_call("save_draft", account_id, body)


@router.post("/messages/send")
async def send_mail(body: dict[str, Any]) -> JSONResponse:
    account_id = str(body.get("accountId") or "me")
    idempotency_key = str(body.get("idempotencyKey") or "")
    return await _service_call("send_mail", account_id, body, idempotency_key)


@router.post("/messages/{message_id}/reply")
async def reply_to_message(message_id: str, body: dict[str, Any]) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    account_id = str(body.get("accountId") or "me")
    idempotency_key = str(body.get("idempotencyKey") or "")
    return await _service_call(
        "reply_to_message",
        account_id,
        message_id,
        body,
        idempotency_key,
    )


@router.post("/messages/{message_id}/forward")
async def forward_message(message_id: str, body: dict[str, Any]) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    account_id = str(body.get("accountId") or "me")
    idempotency_key = str(body.get("idempotencyKey") or "")
    return await _service_call(
        "forward_message",
        account_id,
        message_id,
        body,
        idempotency_key,
    )


@router.get("/messages")
async def messages(
    accountId: str = "me",
    folderId: str | None = None,
    limit: int = 20,
    pageToken: str | None = None,
    status: str | None = None,
) -> JSONResponse:
    if status not in (None, "read", "unread"):
        return _bad_request("invalid_status", "status must be 'read' or 'unread'.")
    return await _service_call(
        "list_messages",
        accountId,
        folder_id=folderId or None,
        limit=limit,
        page_token=pageToken or None,
        status=status,
    )


@router.get("/messages/{message_id}")
async def message_detail(
    message_id: str,
    accountId: str = "me",
    loadImages: bool = False,
) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    return await _service_call(
        "get_message",
        accountId,
        message_id,
        load_images=loadImages,
        key="message",
    )


@router.get("/search")
async def search_messages(
    accountId: str = "me",
    text: str = "",
    from_: str = Query("", alias="from"),
    dateFrom: str = "",
    dateTo: str = "",
    folderId: str | None = None,
    status: str = "",
    hasAttachment: bool = False,
    limit: int = 20,
    pageToken: str | None = None,
    userQuery: str | None = None,
) -> JSONResponse:
    status_value = status.strip().lower()
    if status_value not in ("", "any", "read", "unread"):
        return _bad_request("invalid_status", "status must be 'read' or 'unread'.")
    for label, value in (("dateFrom", dateFrom), ("dateTo", dateTo)):
        if value and not _DATE_RE.match(value):
            return _bad_request("invalid_search_date", f"{label} must be YYYY-MM-DD.")
    if dateFrom and dateTo and dateFrom > dateTo:
        return _bad_request("invalid_search_date", "dateFrom must not be after dateTo.")
    if folderId and not _MESSAGE_ID_RE.match(folderId):
        return _bad_request("invalid_folder_id", "Invalid folder id.")
    if limit < 1 or limit > 25:
        return _bad_request("invalid_limit", "limit must be between 1 and 25.")
    if pageToken and len(pageToken) > 2000:
        return _bad_request("invalid_page_token", "The search page token is invalid.")
    filters = {
        "text": text.strip(),
        "from": from_.strip(),
        "date_from": dateFrom.strip(),
        "date_to": dateTo.strip(),
        "folder_id": (folderId or "").strip(),
        "status": "" if status_value == "any" else status_value,
        "has_attachment": bool(hasAttachment),
    }
    return await _service_call(
        "search_messages",
        accountId,
        filters,
        limit=limit,
        page_token=pageToken or None,
        user_query=userQuery or None,
    )


@router.get("/conversations/{thread_id}")
async def conversation_detail(thread_id: str, accountId: str = "me") -> JSONResponse:
    if not _MESSAGE_ID_RE.match(thread_id):
        return _bad_request("invalid_thread_id", "Invalid thread id.")
    return await _service_call("get_conversation", accountId, thread_id)


@router.post("/threads/read-state")
async def thread_read_state(body: dict[str, Any]) -> JSONResponse:
    ids = _thread_ids(body)
    if ids is None:
        return _bad_request("invalid_thread_ids", "threadIds must be a non-empty list of valid ids.")
    read = body.get("read")
    if not isinstance(read, bool):
        return _bad_request("invalid_read", "read must be a boolean.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call("set_thread_read_state", account_id, ids, read=read)


@router.get("/messages/{message_id}/attachments")
async def message_attachments(message_id: str, accountId: str = "me") -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    return await _service_call("list_attachments", accountId, message_id, key="attachments")


@router.post("/messages/{message_id}/attachments/{attachment_id}/save")
async def save_attachment(
    message_id: str,
    attachment_id: str,
    body: dict[str, Any],
) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    if not _MESSAGE_ID_RE.match(attachment_id):
        return _bad_request("invalid_attachment_id", "Invalid attachment id.")
    path = body.get("path")
    if not isinstance(path, str) or not path.strip():
        return _bad_request("invalid_save_path", "path must be a non-empty string.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call(
        "save_attachment",
        account_id,
        message_id,
        attachment_id,
        path.strip(),
    )


@router.post("/attachments/upload")
async def upload_attachment(body: dict[str, Any]) -> JSONResponse:
    path = body.get("path")
    if not isinstance(path, str) or not path.strip():
        return _bad_request("invalid_attachment_path", "path must be a non-empty string.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call(
        "upload_attachment",
        account_id,
        path.strip(),
        key="attachment",
    )


@router.post("/messages/{message_id}/summarize")
async def summarize_message(message_id: str, body: dict[str, Any]) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    account_id = str(body.get("accountId") or "me")

    def run() -> Any:
        return runtime.summarize_message(account_id, message_id)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/messages/{message_id}/reply-draft")
async def reply_draft(message_id: str, body: dict[str, Any]) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    account_id = str(body.get("accountId") or "me")
    intent = str(body.get("intent") or "agree")
    tone = str(body.get("tone") or "professional")
    length = str(body.get("length") or "standard")
    instruction = str(body.get("instruction") or "")

    def run() -> Any:
        return runtime.draft_reply(
            account_id,
            message_id,
            intent=intent,
            tone=tone,
            length=length,
            instruction=instruction,
        )

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/ai/improve-draft")
async def improve_draft(body: dict[str, Any]) -> JSONResponse:
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    text = body.get("text")
    if not isinstance(text, str) or not text.strip():
        return _bad_request("empty_content", "Write a message before using AI improve.")
    action = str(body.get("action") or "rewrite")
    tone = str(body.get("tone") or "")

    def run() -> Any:
        return runtime.improve_draft(text, action=action, tone=tone)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/conversations/{thread_id}/summarize")
async def summarize_thread(thread_id: str, body: dict[str, Any]) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(thread_id):
        return _bad_request("invalid_thread_id", "Invalid thread id.")
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    account_id = str(body.get("accountId") or "me")

    def run() -> Any:
        return runtime.summarize_thread(account_id, thread_id)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.get("/labels")
async def labels(accountId: str = "me") -> JSONResponse:
    return await _service_call("list_labels", accountId, key="labels")


@router.post("/labels")
async def create_label(body: dict[str, Any]) -> JSONResponse:
    name = body.get("name")
    if not isinstance(name, str) or not name.strip():
        return _bad_request("invalid_label_name", "name must be a non-empty string.")
    color = body.get("color")
    account_id = str(body.get("accountId") or "me")
    return await _service_call(
        "create_label",
        account_id,
        name.strip(),
        color.strip() if isinstance(color, str) and color.strip() else None,
        key="label",
    )


@router.post("/messages/labels")
async def message_labels(body: dict[str, Any]) -> JSONResponse:
    ids = _message_ids(body)
    if ids is None:
        return _bad_request("invalid_message_ids", "messageIds must be a non-empty list of valid ids.")
    label_ids = _label_ids(body)
    if label_ids is None:
        return _bad_request("invalid_label_ids", "labelIds must be a non-empty list of valid ids.")
    action = str(body.get("action") or "").strip().lower()
    if action not in ("apply", "remove"):
        return _bad_request("invalid_action", "action must be 'apply' or 'remove'.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call(
        "apply_labels",
        account_id,
        ids,
        label_ids,
        remove=(action == "remove"),
    )


@router.post("/messages/flag")
async def message_flag(body: dict[str, Any]) -> JSONResponse:
    ids = _message_ids(body)
    if ids is None:
        return _bad_request("invalid_message_ids", "messageIds must be a non-empty list of valid ids.")
    flag_id = str(body.get("flagId") if body.get("flagId") is not None else "0").strip()
    if flag_id not in ("0", "1", "2", "3"):
        return _bad_request("invalid_flag", "flagId must be 0, 1, 2, or 3.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call("apply_flag", account_id, ids, flag_id)


@router.post("/messages/move")
async def message_move(body: dict[str, Any]) -> JSONResponse:
    ids = _message_ids(body)
    if ids is None:
        return _bad_request("invalid_message_ids", "messageIds must be a non-empty list of valid ids.")
    folder_id = str(body.get("folderId") or "").strip()
    if not folder_id or not _MESSAGE_ID_RE.match(folder_id):
        return _bad_request("invalid_folder_id", "folderId must be a valid folder id.")
    account_id = str(body.get("accountId") or "me")
    return await _service_call("move_messages", account_id, ids, folder_id)


@router.get("/drafts/{message_id}")
async def draft_detail(message_id: str, accountId: str = "me") -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    return await _service_call("get_draft", accountId, message_id, key="draft")


@router.post("/ai/compose")
async def ai_compose(body: dict[str, Any]) -> JSONResponse:
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    prompt = body.get("prompt")
    if not isinstance(prompt, str) or not prompt.strip():
        return _bad_request("empty_prompt", "Describe the email you want to write.")
    tone = str(body.get("tone") or "professional")
    length = str(body.get("length") or "standard")

    def run() -> Any:
        return runtime.smart_compose(prompt, tone=tone, length=length)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/ai/search-filters")
async def ai_search_filters(body: dict[str, Any]) -> JSONResponse:
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    prompt = body.get("prompt")
    if not isinstance(prompt, str) or not prompt.strip():
        return _bad_request("empty_prompt", "Describe the emails you want to find.")
    account_id = str(body.get("accountId") or "me")

    def run() -> Any:
        return runtime.suggest_search(account_id, prompt)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/ai/digest")
async def ai_digest(body: dict[str, Any]) -> JSONResponse:
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    account_id = str(body.get("accountId") or "me")
    folder_id = body.get("folderId")
    folder = folder_id.strip() if isinstance(folder_id, str) and folder_id.strip() else None
    if folder and not _MESSAGE_ID_RE.match(folder):
        return _bad_request("invalid_folder_id", "Invalid folder id.")

    def run() -> Any:
        return runtime.digest(account_id, folder)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/messages/{message_id}/translate")
async def translate_message(message_id: str, body: dict[str, Any]) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    language = body.get("targetLanguage")
    if not isinstance(language, str) or not language.strip():
        return _bad_request("invalid_language", "targetLanguage must be a non-empty string.")
    account_id = str(body.get("accountId") or "me")

    def run() -> Any:
        return runtime.translate_message(account_id, message_id, language.strip())

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/messages/{message_id}/quick-replies")
async def quick_replies(message_id: str, body: dict[str, Any]) -> JSONResponse:
    if not _MESSAGE_ID_RE.match(message_id):
        return _bad_request("invalid_message_id", "Invalid message id.")
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    account_id = str(body.get("accountId") or "me")

    def run() -> Any:
        return runtime.quick_replies(account_id, message_id)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})


@router.post("/ai/subject-lines")
async def ai_subject_lines(body: dict[str, Any]) -> JSONResponse:
    runtime = _find_runtime()
    if runtime is None or not runtime.has_context():
        return _context_unavailable()
    text = body.get("text")
    if not isinstance(text, str) or not text.strip():
        return _bad_request("empty_content", "Write a message before suggesting subject lines.")

    def run() -> Any:
        return runtime.subject_lines(text)

    try:
        result = await _to_thread_daemon(run)
    except Exception as exc:
        return _error_response(exc)
    if isinstance(result, dict):
        return JSONResponse(status_code=200, content={"ok": True, **result})
    return JSONResponse(status_code=200, content={"ok": True, "result": result})
