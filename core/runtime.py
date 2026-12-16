"""In-process bridge between the agent half and the REST backend.

``PluginContext.call_mcp`` is only available on the ``ctx`` passed to
``register(ctx)``. The gateway mounts ``dashboard/plugin_api.py`` in the same
process, so this module holds the registered context for the backend to use.
Phase 0 must prove this bridge against a live MCP server.
"""

from __future__ import annotations

from typing import Any

from .errors import MailboxError
from .service import MailboxService

_ctx: Any = None
_ledger: Any = None


def set_context(ctx: Any) -> None:
    """Store the plugin context created by ``register(ctx)``."""
    global _ctx
    _ctx = ctx


def clear_context() -> None:
    """Clear the stored context (used by tests and plugin teardown)."""
    global _ctx, _ledger
    _ctx = None
    _ledger = None


def has_context() -> bool:
    return _ctx is not None


def get_service() -> MailboxService:
    """Return a service backed by the registered plugin context."""
    if _ctx is None or not hasattr(_ctx, "call_mcp"):
        raise RuntimeError(
            "Mailbox plugin context is not initialized; enable the mailbox plugin "
            "and restart/reload the gateway."
        )
    global _ledger
    if _ledger is None:
        from .idempotency import SendLedger, default_ledger_path

        _ledger = SendLedger(path=default_ledger_path())
    return MailboxService(_ctx.call_mcp, ledger=_ledger)


def get_llm() -> Any:
    """Return Hermes' host-owned plugin LLM facade (``ctx.llm``)."""
    if _ctx is None:
        raise RuntimeError(
            "Mailbox plugin context is not initialized; enable the mailbox plugin "
            "and restart/reload the gateway."
        )
    llm = getattr(_ctx, "llm", None)
    if llm is None:
        raise MailboxError(
            "llm_unavailable",
            "Hermes AI is not available in this Hermes build.",
            status_code=503,
        )
    return llm


def summarize_message(account_id: str, message_id: str) -> dict[str, Any]:
    """Fetch one message and summarize it with Hermes AI."""
    from .ai import summarize_mail_message

    return summarize_mail_message(get_service(), get_llm(), account_id, message_id)


def draft_reply(
    account_id: str,
    message_id: str,
    *,
    intent: str,
    tone: str,
    length: str,
    instruction: str = "",
) -> dict[str, Any]:
    """Fetch one message and draft a reply with Hermes AI."""
    from .ai import draft_reply_for_message

    return draft_reply_for_message(
        get_service(),
        get_llm(),
        account_id,
        message_id,
        intent=intent,
        tone=tone,
        length=length,
        instruction=instruction,
    )


def improve_draft(text: str, *, action: str, tone: str = "") -> dict[str, Any]:
    """Rewrite/shorten/expand/retone an existing draft with Hermes AI."""
    from .ai import improve_draft_text

    return improve_draft_text(get_llm(), text, action=action, tone=tone)


def summarize_thread(account_id: str, thread_id: str) -> dict[str, Any]:
    """Fetch a conversation and summarize it with Hermes AI."""
    from .ai import summarize_thread_for_conversation

    return summarize_thread_for_conversation(get_service(), get_llm(), account_id, thread_id)


def smart_compose(prompt: str, *, tone: str = "professional", length: str = "standard") -> dict[str, Any]:
    """Draft a new email from a short user instruction with Hermes AI."""
    from .ai import smart_compose as _smart_compose

    return _smart_compose(get_llm(), prompt, tone=tone, length=length)


def suggest_search(account_id: str, prompt: str) -> dict[str, Any]:
    """Turn a natural-language request into Mailbox search filters with Hermes AI."""
    from .ai import suggest_search_filters

    service = get_service()
    folders = service.list_folders(account_id)
    return suggest_search_filters(get_llm(), prompt, folders)


def digest(account_id: str, folder_id: str | None = None) -> dict[str, Any]:
    """Summarize unread messages in a folder with Hermes AI."""
    from .ai import summarize_inbox

    service = get_service()
    page = service.list_messages(
        account_id,
        folder_id=folder_id or None,
        limit=25,
        status="unread",
    )
    messages = page.get("messages") or []
    folder_name = ""
    if folder_id:
        for folder in service.list_folders(account_id):
            if folder.get("id") == folder_id:
                folder_name = str(folder.get("name") or "")
                break
    return summarize_inbox(get_llm(), messages, folder_name)


def translate_message(account_id: str, message_id: str, target_language: str) -> dict[str, Any]:
    """Translate a message body with Hermes AI."""
    from .ai import translate_message_for_conversation

    return translate_message_for_conversation(
        get_service(),
        get_llm(),
        account_id,
        message_id,
        target_language,
    )


def quick_replies(account_id: str, message_id: str) -> dict[str, Any]:
    """Suggest short replies for a message with Hermes AI."""
    from .ai import quick_replies_for_message

    return quick_replies_for_message(get_service(), get_llm(), account_id, message_id)


def subject_lines(text: str) -> dict[str, Any]:
    """Suggest subject lines for a draft body with Hermes AI."""
    from .ai import suggest_subject_lines

    return suggest_subject_lines(get_llm(), text)
